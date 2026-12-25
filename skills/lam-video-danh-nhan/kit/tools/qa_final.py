#!/usr/bin/env python3
"""QA file video final: ffprobe, pixel diff/static, silence, LUFS/TP.

Exit 0 PASS, 1 FAIL, 2 lỗi đầu vào/công cụ. Báo cáo Markdown + JSON.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np

def probe(path):
    r=subprocess.run(["ffprobe","-v","error","-show_entries",
        "stream=codec_type,codec_name,width,height,r_frame_rate,bit_rate,sample_rate,channels",
        "-show_entries","format=duration,bit_rate,size","-of","json",path],capture_output=True,text=True)
    if r.returncode: raise RuntimeError(r.stderr[-800:])
    return json.loads(r.stdout)

def ebur128(path):
    r=subprocess.run(["ffmpeg","-v","info","-i",path,"-af","ebur128=peak=true","-f","null","-"],
                     capture_output=True,text=True).stderr
    i=re.findall(r"I:\s+(-?[\d.]+) LUFS",r); lra=re.findall(r"LRA:\s+(-?[\d.]+) LU",r)
    peak=re.findall(r"Peak:\s+(-?[\d.]+) dBFS",r)
    return {"lufs":float(i[-1]) if i else None,"lra_lu":float(lra[-1]) if lra else None,
            "true_peak_dbtp":float(peak[-1]) if peak else None}

def silences(path,noise="-35dB",d=0.30):
    r=subprocess.run(["ffmpeg","-v","info","-i",path,"-af",f"silencedetect=noise={noise}:d={d}","-f","null","-"],
                     capture_output=True,text=True).stderr
    return [[round(float(a),3),round(float(b),3)] for a,b in
            re.findall(r"silence_start: ([\d.]+).*?silence_end: ([\d.]+)",r,re.S)]

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--video",required=True)
    ap.add_argument("--report",help="prefix báo cáo .md/.json")
    ap.add_argument("--contact-sheet",help="đường dẫn JPG contact sheet 4x4")
    ap.add_argument("--voice-stem",help="voice.wav để đo silence/pause không bị BGM lấp")
    ap.add_argument("--expected-width",type=int,default=1920)
    ap.add_argument("--expected-height",type=int,default=1080)
    ap.add_argument("--min-video-mbps",type=float,default=4.0)
    ap.add_argument("--max-static-s",type=float,default=1.5)
    ap.add_argument("--target-lufs",type=float,default=-14.0)
    ap.add_argument("--lufs-tolerance",type=float,default=0.7)
    ap.add_argument("--max-true-peak",type=float,default=-1.5)
    ap.add_argument("--sample-fps",type=int,default=12)
    a=ap.parse_args()
    if not os.path.exists(a.video):
        print(f"ERROR input: video not found {a.video}",file=sys.stderr); return 2
    try:
        pr=probe(a.video); loud=ebur128(a.video)
    except Exception as e:
        print(f"ERROR tool: {e}",file=sys.stderr); return 2
    v=next((s for s in pr["streams"] if s["codec_type"]=="video"),{})
    au=next((s for s in pr["streams"] if s["codec_type"]=="audio"),{})
    dur=float(pr["format"].get("duration") or 0)
    W,H,FPS=480,270,a.sample_fps
    proc=subprocess.Popen(["ffmpeg","-v","error","-i",a.video,"-vf",f"fps={FPS},scale={W}:{H},format=gray",
                           "-f","rawvideo","-"],stdout=subprocess.PIPE)
    diffs=[]; changed=[]; prev=None
    while True:
        buf=proc.stdout.read(W*H)
        if len(buf)<W*H: break
        fr=np.frombuffer(buf,dtype=np.uint8).astype(np.int16)
        if prev is not None:
            d=np.abs(fr-prev); diffs.append(float(d.mean())); changed.append(float((d>10).mean()*100))
        prev=fr
    proc.wait()
    diffs=np.array(diffs); changed=np.array(changed)
    thr=0.50; static=diffs<thr; longest=cur=longest_end=0
    for i,s in enumerate(static):
        cur=cur+1 if s else 0
        if cur>longest: longest,longest_end=cur,i
    pixel={"sample_fps":FPS,"frame_size":f"{W}x{H}","frames_compared":int(len(diffs)),
           "mean_abs_diff_avg":round(float(diffs.mean()),3) if len(diffs) else None,
           "mean_abs_diff_min":round(float(diffs.min()),3) if len(diffs) else None,
           "changed_pixels_pct_avg":round(float(changed.mean()),2) if len(changed) else None,
           "near_static_threshold_mean_abs_diff":thr,
           "near_static_frames_pct":round(float(static.mean()*100),2) if len(static) else None,
           "longest_near_static_s":round(longest/FPS,2),
           "longest_near_static_ends_at_s":round((longest_end+1)/FPS,2)}
    errors=[]; warnings=[]
    if (v.get("width"),v.get("height"))!=(a.expected_width,a.expected_height):
        errors.append(f"resolution {v.get('width')}x{v.get('height')} != {a.expected_width}x{a.expected_height}")
    vmbps=int(v.get("bit_rate") or 0)/1e6
    if vmbps<a.min_video_mbps: errors.append(f"video bitrate {vmbps:.2f} Mbps < {a.min_video_mbps}")
    if pixel["longest_near_static_s"]>a.max_static_s:
        errors.append(f"longest near-static {pixel['longest_near_static_s']}s > {a.max_static_s}s")
    if loud["lufs"] is None: errors.append("cannot measure LUFS")
    elif abs(loud["lufs"]-a.target_lufs)>a.lufs_tolerance:
        errors.append(f"LUFS {loud['lufs']} outside {a.target_lufs}±{a.lufs_tolerance}")
    if loud["true_peak_dbtp"] is not None and loud["true_peak_dbtp"]>a.max_true_peak:
        errors.append(f"true peak {loud['true_peak_dbtp']} dBTP > {a.max_true_peak}")
    if not au: errors.append("no audio stream")
    sheet=None
    if a.contact_sheet:
        sheet=os.path.abspath(a.contact_sheet); os.makedirs(os.path.dirname(sheet),exist_ok=True)
        fps_expr=f"16/{max(dur,0.1):.3f}"
        r=subprocess.run(["ffmpeg","-y","-v","error","-i",a.video,"-vf",
                          f"fps={fps_expr},scale=480:270,tile=4x4:margin=6:padding=6","-frames:v","1",sheet],
                         capture_output=True,text=True)
        if r.returncode: errors.append(f"contact sheet failed: {r.stderr[-300:]}")
    result={"pass":not errors,"file":os.path.abspath(a.video),"duration_s":round(dur,3),
            "video":{"width":v.get("width"),"height":v.get("height"),"codec":v.get("codec_name"),
                     "fps":v.get("r_frame_rate"),"bitrate_mbps":round(vmbps,2)},
            "audio":{"codec":au.get("codec_name"),"sample_rate":au.get("sample_rate"),"channels":au.get("channels"),
                     "bitrate_kbps":round(int(au.get("bit_rate") or 0)/1000,1)},
            "loudness":loud,"pixel_diff":pixel,
            "silence_final":silences(a.video),
            "silence_voice_stem":silences(a.voice_stem,"-42dB") if a.voice_stem and os.path.exists(a.voice_stem) else None,
            "contact_sheet":sheet,"warnings":warnings,"errors":errors}
    md=[f"# QA final — {os.path.basename(a.video)}","",f"**{'PASS' if not errors else 'FAIL'}**","",
        f"- File: `{result['file']}`",
        f"- Video: {v.get('width')}x{v.get('height')} {v.get('codec_name')} {v.get('r_frame_rate')} {vmbps:.2f} Mbps; duration {dur:.2f}s",
        f"- Audio: {au.get('codec_name')} {au.get('sample_rate')}Hz {au.get('channels')}ch; {loud['lufs']} LUFS, LRA {loud['lra_lu']} LU, TP {loud['true_peak_dbtp']} dBTP",
        f"- Pixel diff @{FPS}fps: mean {pixel['mean_abs_diff_avg']}/255, changed {pixel['changed_pixels_pct_avg']}%, near-static {pixel['near_static_frames_pct']}% frame, longest {pixel['longest_near_static_s']}s (ends ~{pixel['longest_near_static_ends_at_s']}s)",
        f"- Silence final (-35dB): {result['silence_final']}"]
    if sheet: md.append(f"- Contact sheet: `{sheet}`")
    md+=[f"- WARN: {w}" for w in warnings]
    md+=[f"- ERROR: {e}" for e in errors] or ["- Không có lỗi."]
    text="\n".join(md)+"\n"; print(text,end="")
    if a.report:
        os.makedirs(os.path.dirname(os.path.abspath(a.report)),exist_ok=True)
        open(a.report+".md","w",encoding="utf-8").write(text)
        json.dump(result,open(a.report+".json","w",encoding="utf-8"),ensure_ascii=False,indent=2)
    return 0 if not errors else 1

if __name__=="__main__":
    sys.exit(main())
