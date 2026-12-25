#!/usr/bin/env python3
"""Mix stem voice/BGM/SFX theo chuẩn v2.

BGM integrated -20dB dưới voice, ducking 2-3dB khi voice dày, music drops
từ shots/spec, SFX theo trigger+offset, báo LUFS/TP từng stem trước mux,
final -14 LUFS. Exit 0 OK, 2 lỗi đầu vào/công cụ.
"""
import argparse, glob, json, os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import SR, load_audio, save_wav, run

db=lambda x:10**(x/20)

def loud(y):
    try:
        import pyloudnorm as pyln
        return float(pyln.Meter(SR).integrated_loudness(np.asarray(y,dtype=np.float64)))
    except Exception:
        tmp="/tmp/_mix_stems_loud.wav"; save_wav(tmp,y)
        r=subprocess.run(["ffmpeg","-v","info","-i",tmp,"-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr
        m=re.findall(r"I:\s+(-?[\d.]+) LUFS",r)
        return float(m[-1]) if m else -70.0

def true_peak_db(y):
    try:
        from scipy.signal import resample_poly
        up=resample_poly(np.asarray(y,dtype=np.float64),4,1)
        pk=np.max(np.abs(up)) if len(up) else 0
    except Exception:
        pk=np.max(np.abs(y)) if len(y) else 0
    return float(20*np.log10(pk+1e-12))

def find_beds(kit,project):
    beds={}
    for root in [os.path.join(kit,"audio/music"),os.path.join(project,"audio/music")]:
        for f in glob.glob(os.path.join(root,"bed_*.wav")):
            parts=os.path.basename(f).split("_")
            if len(parts)>1: beds[parts[1]]=f
    return beds

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--project",required=True)
    ap.add_argument("--kit",default=os.path.abspath(os.path.join(os.path.dirname(__file__),"..")),help="thư mục kit chứa audio/")
    ap.add_argument("--shots",help="mặc định <project>/story/shots.json")
    ap.add_argument("--voice",help="mặc định <project>/timeline/voice.wav")
    ap.add_argument("--video",help="video_silent.mp4 để mux final MP4")
    ap.add_argument("--out",help="MP4 final khi có --video; mặc định <project>/out/final.mp4")
    ap.add_argument("--bgm-under-voice-db",type=float,default=20.0)
    ap.add_argument("--duck-db",type=float,default=2.5)
    ap.add_argument("--voice-lufs",type=float,default=-16.0)
    ap.add_argument("--final-lufs",type=float,default=-14.0)
    a=ap.parse_args()
    proj=os.path.abspath(a.project); kit=os.path.abspath(a.kit)
    shots_path=a.shots or os.path.join(proj,"story/shots.json")
    voice_path=a.voice or os.path.join(proj,"timeline/voice.wav")
    try:
        story=json.load(open(shots_path,encoding="utf-8"))
        voice_raw=load_audio(voice_path)
    except Exception as e:
        print(f"ERROR input: {e}",file=sys.stderr); return 2
    dur=float(story.get("duration") or len(voice_raw)/SR); N=int(dur*SR)
    voice=np.pad(voice_raw,(0,max(0,N-len(voice_raw))))[:N].astype(np.float64)
    voice=voice*db(a.voice_lufs-loud(voice))
    for _ in range(3):
        over=np.abs(voice)>0.62
        voice[over]=np.sign(voice[over])*(0.62+0.22*np.tanh((np.abs(voice[over])-0.62)/0.22))
        voice=voice*db(a.voice_lufs-loud(voice))
    # BGM
    beds=find_beds(kit,proj); bgm=np.zeros(N)
    sections=story.get("music_sections") or story.get("music") or []
    for sec in sections:
        bed=sec.get("bed")
        if not bed or bed=="none": continue
        if bed not in beds:
            print(f"ERROR: missing music bed '{bed}' in {kit}/audio/music",file=sys.stderr); return 2
        y=load_audio(beds[bed]).astype(np.float64)
        a0,a1=int(sec["start"]*SR),min(N,int(sec["end"]*SR)); L=max(0,a1-a0)
        if L==0: continue
        seg=np.tile(y,L//len(y)+1)[:L]
        f=min(int(1.6*SR),L//3)
        if f>0:
            seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f)
        bgm[a0:a1]+=seg
    hop=int(0.01*SR); n_hop=max(1,N//hop)
    env=np.sqrt(np.mean(voice[:n_hop*hop].reshape(n_hop,hop)**2,1)+1e-12)
    active=np.clip((env-0.012)/0.05,0,1)
    active_s=np.convolve(active,np.ones(25)/25,"same")
    duck_db_hop=-abs(a.duck_db)*active_s
    duck=np.repeat(db(duck_db_hop),hop); duck=np.pad(duck,(0,N-len(duck)),constant_values=1.0)
    bgm*=duck
    gate=np.ones(N); drops=[]
    for d in story.get("music_drops") or []:
        if isinstance(d,dict): d0,d1=float(d["start"]),float(d["end"]); reason=d.get("reason","")
        else: d0,d1=float(d[0]),float(d[1]); reason=""
        drops.append({"start":d0,"end":d1,"reason":reason})
        i0,i1=max(0,int(d0*SR)),min(N,int(d1*SR)); gate[i0:i1]=0
        f=int(0.18*SR)
        if i0>0: gate[max(0,i0-f):i0]*=np.linspace(1,0,len(gate[max(0,i0-f):i0]))
        if i1<N: gate[i1:i1+f]*=np.linspace(0,1,len(gate[i1:i1+f]))
    bgm*=gate
    if N>int(1.2*SR): bgm[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))
    if np.max(np.abs(bgm))>0:
        bgm=bgm*db((a.voice_lufs-a.bgm_under_voice_db)-loud(bgm))
    # SFX theo trigger
    sfx=np.zeros(N); lib={}
    for root in [os.path.join(kit,"audio/sfx"),os.path.join(proj,"audio/sfx")]:
        for f in glob.glob(os.path.join(root,"*.wav")):
            lib[os.path.splitext(os.path.basename(f))[0]]=f
    cue_log=[]
    for shot in story.get("shots",[]):
        triggers=(shot.get("args") or {}).get("triggers") or {}
        for cue in shot.get("sfx") or []:
            name=cue.get("name")
            f=lib.get(name) or next((v for k,v in lib.items() if k.startswith(str(name))),None)
            if not f:
                print(f"ERROR: missing sfx '{name}'",file=sys.stderr); return 2
            if cue.get("trigger") in triggers:
                t=float(triggers[cue["trigger"]]["t_abs"])+float(cue.get("offset",0))
            elif cue.get("at") is not None:
                t=float(shot.get("start",0))+float(cue["at"])
            else:
                print(f"ERROR: sfx {name} in {shot.get('id')} has no trigger/at",file=sys.stderr); return 2
            y=load_audio(f).astype(np.float64); i0=int(t*SR); L=min(len(y),N-i0)
            if L>0: sfx[i0:i0+L]+=y[:L]*db(cue.get("gain",-8))
            cue_log.append({"t":round(t,3),"name":name,"gain":cue.get("gain",-8),"shot":shot.get("id"),"trigger":cue.get("trigger")})
    stems={"voice":voice,"bgm":bgm,"sfx":sfx}
    build=os.path.join(proj,"build"); os.makedirs(os.path.join(build,"stems"),exist_ok=True)
    report={"gain_staging":f"voice once to {a.voice_lufs} LUFS; bgm after duck/drop once to {a.voice_lufs-a.bgm_under_voice_db} LUFS; no double gain",
            "ducking_db_when_voice_dense":-abs(a.duck_db),
            "ducking_measured":{"mean_duck_db_voice_active":round(float(np.mean(duck_db_hop[active_s>0.8])),2) if np.any(active_s>0.8) else None,
                                "mean_duck_db_pause":round(float(np.mean(duck_db_hop[active_s<0.1])),2) if np.any(active_s<0.1) else None},
            "music_drops":drops,"sfx_cues":cue_log,"stems":{}}
    for name,y in stems.items():
        save_wav(os.path.join(build,"stems",name+".wav"),y)
        report["stems"][name]={"lufs":round(loud(y),2),"true_peak_dbtp":round(true_peak_db(y),2),
                               "peak_dbfs":round(float(20*np.log10(np.max(np.abs(y))+1e-12)),2)}
    report["bgm_under_voice_db"]=round(report["stems"]["voice"]["lufs"]-report["stems"]["bgm"]["lufs"],2)
    mix=voice+bgm+sfx; save_wav(os.path.join(build,"mix_raw.wav"),mix)
    tmp=os.path.join(build,"mix_ln.wav")
    run(["ffmpeg","-y","-v","error","-i",os.path.join(build,"mix_raw.wav"),
         "-af",f"loudnorm=I={a.final_lufs}:TP=-1.5:LRA=11","-ar",str(SR),"-ac","2",tmp])
    r=subprocess.run(["ffmpeg","-v","info","-i",tmp,"-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr
    m=re.findall(r"I:\s+(-?[\d.]+) LUFS",r); cur=float(m[-1]) if m else loud(load_audio(tmp,ch=2)[:,0])
    gain=a.final_lufs-cur; out_wav=os.path.join(build,"mix.wav")
    run(["ffmpeg","-y","-v","error","-i",tmp,"-af",f"volume={gain:.2f}dB,alimiter=limit=0.841:level=false","-ar",str(SR),out_wav])
    os.remove(tmp)
    yf=load_audio(out_wav,ch=2)
    r=subprocess.run(["ffmpeg","-v","info","-i",out_wav,"-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr
    m=re.findall(r"I:\s+(-?[\d.]+) LUFS",r)
    report["final_mix"]={"path":out_wav,"lufs_ebur128":float(m[-1]) if m else None,
                         "true_peak_dbtp":round(max(true_peak_db(yf[:,0]),true_peak_db(yf[:,1])),2),
                         "correction_gain_db":round(gain,2)}
    if a.video:
        out_mp4=os.path.abspath(a.out or os.path.join(proj,"out/final.mp4"))
        os.makedirs(os.path.dirname(out_mp4),exist_ok=True)
        run(["ffmpeg","-y","-v","error","-i",a.video,"-i",out_wav,"-map","0:v","-map","1:a",
             "-c:v","copy","-c:a","aac","-b:a","192k","-shortest",out_mp4])
        report["final_mp4"]=out_mp4
    json.dump(report,open(os.path.join(build,"stem_report.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=2)
    md=["# Stem / LUFS report","",f"- Gain staging: {report['gain_staging']}",
        f"- Ducking measured: voice-dense {report['ducking_measured']['mean_duck_db_voice_active']} dB, pause {report['ducking_measured']['mean_duck_db_pause']} dB",
        f"- BGM under voice: **{report['bgm_under_voice_db']} dB** (target {a.bgm_under_voice_db} ±2)",
        f"- Music drops: {drops}","","| stem | LUFS | true peak dBTP | peak dBFS |","|---|---|---|---|"]
    for n,v in report["stems"].items(): md.append(f"| {n} | {v['lufs']} | {v['true_peak_dbtp']} | {v['peak_dbfs']} |")
    md+=[f"",f"Final mix: **{report['final_mix']['lufs_ebur128']} LUFS**, TP {report['final_mix']['true_peak_dbtp']} dBTP",
         f"SFX cues: {len(cue_log)}"]
    if report.get("final_mp4"): md.append(f"Final MP4: `{report['final_mp4']}`")
    text="\n".join(md)+"\n"; open(os.path.join(build,"stem_report.md"),"w",encoding="utf-8").write(text)
    print(text,end=""); return 0

if __name__=="__main__":
    sys.exit(main())
