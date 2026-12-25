#!/usr/bin/env python3
"""Render voice từ episode_spec.json và đóng băng voice_hash.

Render theo segment/câu bằng edge-tts WordBoundary thật, áp pause_after_ms,
xuất timeline words/lines/pauses/blocks, SRT, pronunciation report.
ASR: dùng --asr-cmd 'cmd {audio} {out}' nếu có; không có thì báo NOT CHECKED.
Exit 0 OK, 1 ASR bắt buộc nhưng fail, 2 lỗi đầu vào/công cụ.
"""
import argparse, asyncio, hashlib, json, os, re, shlex, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import SR, load_audio, save_wav, write_json, sentences

def srt_time(t):
    ms=int(round(t*1000)); h,ms=divmod(ms,3600000); m,ms=divmod(ms,60000); s,ms=divmod(ms,1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

def trim_info(y,thr=0.004):
    idx=np.where(np.abs(y)>thr)[0]
    if len(idx)==0: return y,0.0
    a=max(0,idx[0]-int(0.03*SR)); b=min(len(y),idx[-1]+int(0.08*SR))
    return y[a:b],a/SR

def tts_text_for(segment):
    text=segment["text"]
    for p in segment.get("pronunciation_watch",[]):
        if p.get("tts_text") and p.get("word"):
            text=re.sub(rf"\b{re.escape(p['word'])}\b",p["tts_text"],text,flags=re.I)
    return text

async def render_one(text,voice,rate,path):
    try:
        import edge_tts
    except Exception as e:
        raise RuntimeError(f"edge_tts chưa cài/không import được: {e}. Cài edge-tts hoặc dùng voice ngoài rồi tạo word boundary riêng.")
    comm=edge_tts.Communicate(text,voice,rate=rate,boundary="WordBoundary")
    audio=b""; bounds=[]
    async for ch in comm.stream():
        if ch["type"]=="audio": audio+=ch["data"]
        elif ch["type"]=="WordBoundary":
            bounds.append({"w":ch["text"],"t":ch["offset"]/1e7,"e":(ch["offset"]+ch["duration"])/1e7})
    if not audio: raise RuntimeError(f"TTS trả audio rỗng cho: {text[:80]}")
    os.makedirs(os.path.dirname(path),exist_ok=True)
    open(path,"wb").write(audio)
    return bounds

async def amain(a):
    try:
        spec=json.load(open(a.spec,encoding="utf-8"))
    except Exception as e:
        print(f"ERROR input: {e}",file=sys.stderr); return 2
    segments=spec.get("segments") or []
    if not segments:
        print("ERROR input: spec.segments empty",file=sys.stderr); return 2
    proj=os.path.abspath(a.project); timeline=os.path.join(proj,"timeline"); sent_dir=os.path.join(proj,"voice_sent")
    os.makedirs(timeline,exist_ok=True); os.makedirs(sent_dir,exist_ok=True)
    units=[]  # (segment, sentence_text, tts_sentence)
    for seg in segments:
        sents=sentences(seg["text"]) or [seg["text"]]
        tts_sents=sentences(tts_text_for(seg)) or sents
        if len(tts_sents)!=len(sents): tts_sents=sents
        for j,(st,tt) in enumerate(zip(sents,tts_sents)):
            units.append((seg,j,len(sents),st,tt))
    results=[]
    for i,(seg,j,n,st,tt) in enumerate(units,1):
        path=os.path.join(sent_dir,f"{i:03d}.mp3")
        try:
            bounds=await render_one(tt,a.voice,a.rate,path)
        except Exception as e:
            print(f"ERROR TTS: {e}",file=sys.stderr); return 2
        results.append((path,bounds)); print(i,seg["id"],st[:64],len(bounds),"words")
    voice=[np.zeros(int(a.lead*SR))]; t=a.lead
    lines=[]; words=[]; pauses=[]; blocks=[]
    seg_start={}
    for i,((seg,j,n,st,tt),(path,bounds)) in enumerate(zip(units,results),1):
        y,off=trim_info(load_audio(path)); L=len(y)/SR
        if j==0: seg_start[seg["id"]]=t
        line={"id":f"L{i:03d}","segment_id":seg["id"],"block":seg["id"],"slot":"NARRATOR","char":"",
              "text":st,"start":round(t,3),"end":round(t+L,3),"drop":bool((seg.get("music") or {}).get("drop_after")),
              "file":os.path.basename(path)}
        lines.append(line)
        for b in bounds:
            w=re.sub(r"^[\"'(]+|[\"'),.!?:;]+$","",b["w"])
            words.append({"w":w,"t":round(t+max(0.0,b["t"]-off),3),"e":round(t+max(0.0,b["e"]-off),3),
                          "sent":i,"segment_id":seg["id"]})
        voice.append(y); t+=L
        last_in_seg=(j==n-1)
        gap=(seg.get("pause_after_ms",300)/1000.0) if last_in_seg else a.sentence_pause
        if i<len(units) and gap>0:
            pauses.append({"after_segment":seg["id"],"after_sentence":i,"text":st,"pause_s":round(gap,3),
                           "emphatic":bool(last_in_seg and 550<=seg.get("pause_after_ms",0)<=750),"at":round(t,3)})
            voice.append(np.zeros(int(gap*SR))); t+=gap
        if last_in_seg:
            blocks.append({"id":seg["id"],"slot":"NARRATOR","char":"","drop":line["drop"],"text":seg["text"],
                           "start":round(seg_start[seg["id"]],3),"end":round(t-gap if i<len(units) else t,3)})
    voice.append(np.zeros(int(a.tail*SR))); t+=a.tail
    voice=np.concatenate(voice)
    voice_path=os.path.join(timeline,"voice.wav"); save_wav(voice_path,voice)
    voice_hash=hashlib.sha256(open(voice_path,"rb").read()).hexdigest()
    spec_hash=hashlib.sha256(json.dumps(spec,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
    write_json(os.path.join(timeline,"lines.json"),lines)
    write_json(os.path.join(timeline,"words.json"),words)
    write_json(os.path.join(timeline,"pauses.json"),pauses)
    write_json(os.path.join(timeline,"blocks.json"),blocks)
    with open(os.path.join(timeline,"transcript.txt"),"w",encoding="utf-8") as f:
        for l in lines: f.write(f"[{l['start']:7.2f} - {l['end']:7.2f}] {l['segment_id']} {l['text']}\n")
    with open(os.path.join(timeline,"voice.srt"),"w",encoding="utf-8") as f:
        for i,l in enumerate(lines,1):
            f.write(f"{i}\n{srt_time(l['start'])} --> {srt_time(l['end'])}\n{l['text']}\n\n")
    # pronunciation / ASR
    watch=[]
    for seg in segments:
        for p in seg.get("pronunciation_watch",[]): watch.append({"segment_id":seg["id"],**p})
    asr_status="NOT_CHECKED"; asr_text=""; asr_error=None
    if a.asr_cmd:
        out=os.path.join(timeline,"asr_transcript.txt")
        cmd=a.asr_cmd.replace("{audio}",shlex.quote(voice_path)).replace("{out}",shlex.quote(out))
        r=subprocess.run(cmd,shell=True,capture_output=True,text=True)
        if r.returncode==0:
            asr_text=open(out,encoding="utf-8").read() if os.path.exists(out) else r.stdout
            asr_status="CHECKED"
        else:
            asr_status="ASR_FAILED"; asr_error=(r.stderr or r.stdout)[-1000:]
    pron=[]
    for p in watch:
        if asr_status=="CHECKED":
            low=asr_text.lower(); ok=any(x.lower() in low for x in ([p["word"]]+p.get("accept_asr",[])))
            pron.append({**p,"status":"PASS" if ok else "FAIL"})
        else:
            pron.append({**p,"status":"NOT_CHECKED"})
    manifest={"episode_id":spec.get("episode_id"),"voice":a.voice,"rate":a.rate,"duration_s":round(t,3),
              "voice_hash":voice_hash,"spec_hash":spec_hash,"segments":len(segments),"sentences":len(units),
              "words":len(words),"asr_status":asr_status,"pronunciation":pron}
    if asr_error: manifest["asr_error"]=asr_error
    write_json(os.path.join(timeline,"voice_manifest.json"),manifest)
    md=["# Pronunciation report","",f"- Voice: `{a.voice}` rate `{a.rate}`",f"- voice_hash: `{voice_hash}`",
        f"- ASR status: **{asr_status}**",""]
    if watch:
        md+=["| segment | word | IPA | tts_text | accept_asr | status |","|---|---|---|---|---|---|"]
        for p in pron:
            md.append(f"| {p['segment_id']} | {p['word']} | {p.get('ipa','')} | {p.get('tts_text','')} | {', '.join(p.get('accept_asr',[]))} | {p['status']} |")
    else:
        md.append("Không có pronunciation_watch trong spec.")
    if asr_status=="NOT_CHECKED":
        md+=["","Chưa kiểm ASR: phải nghe các tên khó trước Voice Freeze; không được ghi PASS."]
    open(os.path.join(timeline,"pronunciation_report.md"),"w",encoding="utf-8").write("\n".join(md)+"\n")
    print(f"duration={t:.2f}s words={len(words)} voice_hash={voice_hash} asr={asr_status}")
    if a.require_asr and asr_status!="CHECKED":
        print("ERROR: --require-asr nhưng ASR chưa CHECKED",file=sys.stderr); return 1
    if any(p["status"]=="FAIL" for p in pron):
        print("ERROR: pronunciation FAIL theo ASR",file=sys.stderr); return 1
    return 0

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--spec",required=True,help="episode_spec.json")
    ap.add_argument("--project",required=True,help="thư mục project, ghi timeline/ + voice_sent/")
    ap.add_argument("--voice",default="en-GB-RyanNeural")
    ap.add_argument("--rate",default="+0%")
    ap.add_argument("--lead",type=float,default=0.35)
    ap.add_argument("--tail",type=float,default=0.90)
    ap.add_argument("--sentence-pause",type=float,default=0.30,help="pause giữa câu trong cùng segment")
    ap.add_argument("--asr-cmd",help="lệnh ASR, dùng {audio} và {out}; stdout/file out là transcript")
    ap.add_argument("--require-asr",action="store_true",help="fail nếu ASR chưa CHECKED")
    a=ap.parse_args()
    return asyncio.run(amain(a))

if __name__=="__main__":
    sys.exit(main())
