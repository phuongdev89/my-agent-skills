#!/usr/bin/env python3
"""Validate episode_spec.json + story/shots.json schema v2.

Bắt trigger thiếu/sai segment/occurrence/word-boundary, prop coverage,
forbidden substitute, beat registry/density, voice_hash và clearance.
Exit 0 PASS, 1 FAIL, 2 lỗi đầu vào.
"""
import argparse, hashlib, json, math, os, re, sys
from collections import Counter, defaultdict

VERBS={"enter_walk","exit_shadow","point_at","hold_prop","give_take","drop_gravity","write_stroke","react_cry","react_smile","react_shock","time_pass_fade","reveal_pop","camera_punch_in","camera_pan","diagram_draw","label_pop"}
FACT_TIERS={"certain","anecdote","disputed","interpretation"}
nz=lambda x: re.sub(r"[^a-z0-9']","",str(x).lower())
toks=lambda s:[nz(t) for t in re.split(r"\s+",str(s)) if nz(t)]

def load(path):
    with open(path,encoding="utf-8") as f: return json.load(f)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--spec",required=True,help="episode_spec.json")
    ap.add_argument("--shots",help="story/shots.json schema v2 (bỏ qua để chỉ kiểm spec)")
    ap.add_argument("--words",help="timeline/words.json word boundaries thật")
    ap.add_argument("--catalog",help="asset_catalog.json để kiểm asset_id/forbidden")
    ap.add_argument("--voice-file",help="timeline/voice.wav để đối chiếu voice_hash")
    ap.add_argument("--voice-manifest",help="timeline/voice_manifest.json")
    ap.add_argument("--report",help="prefix báo cáo, ghi <prefix>.md và <prefix>.json")
    ap.add_argument("--opening-seconds",type=float,default=90.0)
    a=ap.parse_args()
    errors=[]; warnings=[]; checks=[]
    try:
        spec=load(a.spec); shots_doc=load(a.shots) if a.shots else None
        words=load(a.words) if a.words else []
        catalog=load(a.catalog) if a.catalog else None
        manifest=load(a.voice_manifest) if a.voice_manifest else None
    except Exception as e:
        print(f"ERROR input: {e}",file=sys.stderr); return 2

    # --- spec schema ---
    for k in ["schema_version","episode_id","title_candidates","era_pack","cast","segments","thumbnail_concepts","short_hooks"]:
        if k not in spec: errors.append(f"spec missing {k}")
    if not isinstance(spec.get("era_pack"),dict) or not spec.get("era_pack",{}).get("primary"):
        errors.append("spec era_pack.primary missing")
    seg_by_id={}; seg_index={}
    for i,s in enumerate(spec.get("segments",[]),1):
        sid=s.get("id")
        if not sid: errors.append(f"segment #{i} missing id"); continue
        if sid in seg_by_id: errors.append(f"duplicate segment id {sid}")
        seg_by_id[sid]=s; seg_index[sid]=i
        for k in ["chapter","text","fact_tier","source_refs","pause_after_ms","music","visual_requirements","pronunciation_watch","beat_hints"]:
            if k not in s: errors.append(f"{sid} missing {k}")
        if s.get("fact_tier") not in FACT_TIERS: errors.append(f"{sid} fact_tier invalid: {s.get('fact_tier')}")
        if not s.get("source_refs"): errors.append(f"{sid} source_refs empty")
        pause=s.get("pause_after_ms")
        if not isinstance(pause,(int,float)) or pause<0 or pause>1500: errors.append(f"{sid} pause_after_ms invalid: {pause}")
        if isinstance(s.get("music"),dict) and "mood" not in s["music"]: errors.append(f"{sid} music.mood missing")
        text_toks=toks(s.get("text",""))
        for r in s.get("visual_requirements",[]):
            for k in ["noun","asset_id","required","action","forbidden_substitutes"]:
                if k not in r: errors.append(f"{sid} visual_requirement missing {k}: {r}")
            if r.get("asset_id") in (r.get("forbidden_substitutes") or []):
                errors.append(f"{sid} asset_id {r.get('asset_id')} is its own forbidden substitute")
        for p in s.get("pronunciation_watch",[]):
            for k in ["word","ipa","tts_text","accept_asr"]:
                if k not in p: errors.append(f"{sid} pronunciation_watch missing {k}: {p}")
            if nz(p.get("word","")) not in text_toks: errors.append(f"{sid} pronunciation word '{p.get('word')}' not in text")
        for b in s.get("beat_hints",[]):
            if b.get("verb") not in VERBS: errors.append(f"{sid} beat verb not in registry: {b.get('verb')}")
            occ=b.get("occurrence",1)
            if text_toks.count(nz(b.get("trigger_word","")))<occ:
                errors.append(f"{sid} beat trigger '{b.get('trigger_word')}' occurrence {occ} not in text")
    for c in spec.get("cast",[]):
        if not c.get("id") or not c.get("identity") or not c.get("age_states"):
            errors.append(f"cast entry incomplete: {c}")
    for h in spec.get("short_hooks",[]):
        rng=h.get("segment_range") or []
        if len(rng)!=2 or any(x not in seg_by_id for x in rng):
            errors.append(f"short hook {h.get('id')} segment_range invalid: {rng}")
    checks.append(f"spec segments={len(seg_by_id)} cast={len(spec.get('cast',[]))} short_hooks={len(spec.get('short_hooks',[]))}")

    catalog_ids=set()
    if catalog:
        catalog_ids={x.get("id") for x in catalog.get("assets",[])}
        missing=sorted({r["asset_id"] for s in spec.get("segments",[]) for r in s.get("visual_requirements",[]) if r.get("required")} - catalog_ids)
        if missing: warnings.append(f"required assets not in catalog (asset_audit quyết ngân sách): {missing}")
        checks.append(f"catalog assets={len(catalog_ids)}")

    beats_all=[]
    if shots_doc:
        if shots_doc.get("schema_version")!=2: errors.append("shots schema_version must be 2")
        if shots_doc.get("episode_id") not in (None,spec.get("episode_id")):
            errors.append(f"shots episode_id {shots_doc.get('episode_id')} != spec {spec.get('episode_id')}")
        shots=shots_doc.get("shots") or []
        duration=shots_doc.get("duration")
        if not shots: errors.append("shots empty")
        # voice hash
        declared=shots_doc.get("voice_hash")
        actual=None
        if a.voice_file:
            try: actual=hashlib.sha256(open(a.voice_file,"rb").read()).hexdigest()
            except Exception as e: errors.append(f"cannot hash voice file: {e}")
        elif manifest:
            actual=manifest.get("voice_hash")
        if declared and actual and declared!=actual:
            errors.append(f"voice_hash mismatch: shots={declared} actual={actual}")
        elif declared and actual:
            checks.append("voice_hash matches")
        elif declared:
            warnings.append("voice_hash declared but no voice file/manifest supplied to verify")

        # word boundary index by segment_id or sentence number
        def word_hits(seg_id,sentence,word):
            out=[]
            for w in words:
                if nz(w.get("w",""))!=nz(word): continue
                if w.get("segment_id")==seg_id or (sentence is not None and w.get("sent")==sentence):
                    out.append(w)
            return sorted(out,key=lambda x:x.get("t",0))

        covered=defaultdict(set)  # segment_id -> asset_ids present in shots containing it
        forbidden_by_segment={}
        for sid,s in seg_by_id.items():
            fb=set()
            for r in s.get("visual_requirements",[]): fb.update(r.get("forbidden_substitutes") or [])
            forbidden_by_segment[sid]=fb
        prev_end=None
        for idx,shot in enumerate(shots):
            sid=shot.get("id",f"shot{idx}")
            start,end=shot.get("start"),shot.get("end")
            if not isinstance(start,(int,float)) or not isinstance(end,(int,float)) or end<=start:
                errors.append(f"{sid} invalid start/end {start}/{end}"); continue
            if prev_end is not None and abs(start-prev_end)>0.02:
                errors.append(f"{sid} start {start} not contiguous with previous end {prev_end}")
            prev_end=end
            seg_ids=shot.get("segment_ids") or [f"seg-{n:03d}" for n in shot.get("sentences",[])]
            for x in seg_ids:
                if x not in seg_by_id: errors.append(f"{sid} unknown segment_id {x}")
            args=shot.get("args") or {}
            props=args.get("props") or []
            prop_ids=[]
            for p in props:
                if isinstance(p,dict):
                    if not p.get("asset_id"): errors.append(f"{sid} prop missing asset_id: {p}")
                    else: prop_ids.append(p["asset_id"])
                    if p.get("anchor") not in (None,"bottom-center","grip","center"):
                        errors.append(f"{sid} prop {p.get('asset_id')} anchor invalid: {p.get('anchor')}")
                else:
                    warnings.append(f"{sid} legacy string prop '{p}' — migrate to object")
                    prop_ids.append(str(p))
            for x in seg_ids:
                covered[x].update(prop_ids)
                bad=set(prop_ids)&forbidden_by_segment.get(x,set())
                if bad: errors.append(f"{sid} forbidden substitute(s) for {x}: {sorted(bad)}")
            triggers=args.get("triggers") or {}
            for name,tr in triggers.items():
                seg_id=tr.get("segment_id")
                if seg_id not in seg_ids:
                    errors.append(f"{sid}.{name} segment_id {seg_id} not in shot segments {seg_ids}")
                seg=seg_by_id.get(seg_id,{})
                occ=tr.get("occurrence",1)
                if toks(seg.get("text","")).count(nz(tr.get("word","")))<occ:
                    errors.append(f"{sid}.{name} trigger word '{tr.get('word')}' occurrence {occ} NOT in {seg_id} text (no fallback)")
                t_abs,t_local=tr.get("t_abs"),tr.get("t_local")
                if not isinstance(t_abs,(int,float)) or not isinstance(t_local,(int,float)):
                    errors.append(f"{sid}.{name} missing t_abs/t_local")
                else:
                    if abs(t_local-(t_abs-start))>0.002:
                        errors.append(f"{sid}.{name} t_local inconsistent: {t_local} != {t_abs-start:.3f} (fallback suspected)")
                    if not (-0.001<=t_local<=end-start+0.001):
                        errors.append(f"{sid}.{name} t_local {t_local} outside shot")
                    if words:
                        hits=word_hits(seg_id,tr.get("sentence"),tr.get("word"))
                        if len(hits)<occ:
                            errors.append(f"{sid}.{name} no real word boundary for '{tr.get('word')}' in {seg_id}")
                        elif abs(hits[occ-1].get("t",-999)-t_abs)>0.002:
                            errors.append(f"{sid}.{name} t_abs {t_abs} != word boundary {hits[occ-1].get('t')}")
            for b in args.get("beats") or []:
                if b.get("verb") not in VERBS: errors.append(f"{sid} beat verb not in registry: {b.get('verb')}")
                if b.get("trigger") not in triggers: errors.append(f"{sid} beat trigger missing: {b.get('trigger')}")
                t=b.get("t_abs")
                if t is None and b.get("trigger") in triggers: t=triggers[b["trigger"]].get("t_abs")
                if isinstance(t,(int,float)): beats_all.append((t,sid,b))
                else: errors.append(f"{sid} beat missing t_abs/trigger timing: {b}")
            for cue in shot.get("sfx") or []:
                if cue.get("trigger") not in triggers:
                    errors.append(f"{sid} sfx {cue.get('name')} trigger not declared: {cue.get('trigger')}")
            # clearance declarations
            layout=args.get("layout") or {}
            chars={c.get("id"):c for c in layout.get("characters",[])}
            for c in layout.get("characters",[]):
                if all(k in c for k in ("feet_y","h","collar_top_y")):
                    chin=c["feet_y"]-0.59*c["h"]
                    if c["collar_top_y"] < chin+0.01*c["h"]-0.01:
                        errors.append(f"{sid} {c.get('id')} collar_top_y {c['collar_top_y']} above safe {chin+0.01*c['h']:.1f}")
            for hand in layout.get("hands",[]):
                target=chars.get(hand.get("target"))
                if target and "head_box" in target and "endpoint" in hand and hand.get("layer")!="behind_head":
                    hb=target["head_box"]; ex,ey=hand["endpoint"]; pad=0.04*target.get("h",0)
                    if hb["x_min"]-pad<=ex<=hb["x_max"]+pad and hb["y_min"]-pad<=ey<=hb["y_max"]+pad:
                        errors.append(f"{sid} hand endpoint {hand['endpoint']} intersects expanded head_box of {hand.get('target')}")
            for lab in layout.get("labels",[]):
                if "bottom_y" in lab and "head_top_y" in lab and lab["head_top_y"]-lab["bottom_y"]<24:
                    errors.append(f"{sid} label {lab.get('id')} clearance {lab['head_top_y']-lab['bottom_y']}px <24px")
            for p in layout.get("props",[]):
                if p.get("asset_id")=="magnifier" and "center" in p and "r" in p:
                    cx,cy=p["center"]; r=p["r"]; clear=p.get("clearance_px",18)
                    for tb in layout.get("text_boxes",[]):
                        if cx+r+clear>tb["x_min"] and cx-r-clear<tb["x_max"] and cy+r+clear>tb["y_min"] and cy-r-clear<tb["y_max"]:
                            errors.append(f"{sid} magnifier overlaps text box {tb.get('id')}")
        if duration is not None and prev_end is not None and abs(duration-prev_end)>0.02:
            errors.append(f"duration {duration} != last shot end {prev_end}")
        # prop coverage for segments present in shots
        shot_segments={x for s in shots for x in (s.get("segment_ids") or [])}
        for sid in sorted(shot_segments):
            for r in seg_by_id.get(sid,{}).get("visual_requirements",[]):
                if r.get("required") and r.get("asset_id") not in covered.get(sid,set()):
                    errors.append(f"{sid} required asset '{r.get('asset_id')}' for noun '{r.get('noun')}' not covered by shot props")
        checks.append(f"shots={len(shots)} triggers={sum(len((s.get('args') or {}).get('triggers') or {}) for s in shots)} beats={len(beats_all)}")
        # beat density
        if beats_all and duration:
            beats_all.sort()
            opening=[t for t,_,_ in beats_all if t<=min(a.opening_seconds,duration)]
            if opening:
                avg=min(a.opening_seconds,duration)/max(1,len(opening))
                checks.append(f"opening beats={len(opening)} avg={avg:.2f}s/beat")
                if avg>3.5: errors.append(f"opening beat density {avg:.2f}s/beat >3.5")
            body=[t for t,_,_ in beats_all if t>a.opening_seconds]
            if duration>a.opening_seconds and body:
                avg=(duration-a.opening_seconds)/len(body)
                checks.append(f"body beats={len(body)} avg={avg:.2f}s/beat")
                if avg>5.0: errors.append(f"body beat density {avg:.2f}s/beat >5.0")
            times=[0.0]+[t for t,_,_ in beats_all]+[float(duration)]
            gaps=[(times[i+1]-times[i],times[i]) for i in range(len(times)-1)]
            max_gap=max(gaps) if gaps else (0,0)
            checks.append(f"max beat gap={max_gap[0]:.2f}s at {max_gap[1]:.2f}s")
            if max_gap[0]>12.0: errors.append(f"beat gap {max_gap[0]:.2f}s at {max_gap[1]:.2f}s >12s")
            elif max_gap[0]>3.5: warnings.append(f"beat gap {max_gap[0]:.2f}s at {max_gap[1]:.2f}s — cần chuyển động cảnh thật, idle không tính beat")

    result={"pass":not errors,"episode_id":spec.get("episode_id"),"checks":checks,"warnings":warnings,"errors":errors}
    md=[f"# Validate episode — {spec.get('episode_id')}","",f"**{'PASS' if not errors else 'FAIL'}**",""]
    md+=[f"- OK: {c}" for c in checks]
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
