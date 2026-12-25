#!/usr/bin/env python3
"""Đối chiếu visual_requirements với asset_catalog.json.

Báo asset có sẵn/thiếu, forbidden substitute trong shots, ngân sách
<=12 asset family mới/tập. Exit 0 PASS, 1 FAIL, 2 lỗi đầu vào.
"""
import argparse, json, os, sys
from collections import defaultdict

def load(p):
    with open(p,encoding="utf-8") as f: return json.load(f)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--spec",required=True)
    ap.add_argument("--catalog",required=True)
    ap.add_argument("--shots",help="shots.json để kiểm forbidden substitute/prop lạ")
    ap.add_argument("--budget",type=int,default=12,help="tối đa asset family mới")
    ap.add_argument("--report",help="prefix báo cáo .md/.json")
    a=ap.parse_args()
    try:
        spec=load(a.spec); catalog=load(a.catalog); shots=load(a.shots) if a.shots else None
    except Exception as e:
        print(f"ERROR input: {e}",file=sys.stderr); return 2
    assets={x["id"]:x for x in catalog.get("assets",[]) if x.get("id")}
    required={}; forbidden=set(); errors=[]; warnings=[]
    for s in spec.get("segments",[]):
        for r in s.get("visual_requirements",[]):
            if r.get("required"): required.setdefault(r.get("asset_id"),[]).append(s.get("id"))
            forbidden.update(r.get("forbidden_substitutes") or [])
            if r.get("asset_id") in (r.get("forbidden_substitutes") or []):
                errors.append(f"{s.get('id')} required asset {r.get('asset_id')} is forbidden substitute")
    present=sorted([x for x in required if x in assets])
    missing=sorted([x for x in required if x not in assets])
    # family mới: ưu tiên family khai trong requirement, không có thì asset_id là family
    fam_by_asset={}
    for s in spec.get("segments",[]):
        for r in s.get("visual_requirements",[]):
            if r.get("asset_id") in missing:
                fam_by_asset[r["asset_id"]]=r.get("family") or r["asset_id"]
    new_families=sorted(set(fam_by_asset.values()))
    if len(new_families)>a.budget:
        errors.append(f"new asset families {len(new_families)} > budget {a.budget}: {new_families}")
    shot_props=set()
    if shots:
        for shot in shots.get("shots",[]):
            for p in (shot.get("args") or {}).get("props",[]):
                shot_props.add(p.get("asset_id") if isinstance(p,dict) else str(p))
        bad=sorted(shot_props & forbidden)
        if bad: errors.append(f"forbidden substitute(s) present in shots: {bad}")
        unknown=sorted(shot_props-set(assets)-set(required))
        if unknown: warnings.append(f"shot props not in catalog/spec: {unknown}")
    if missing:
        warnings.append(f"missing assets need Agent to create + add to catalog: {missing}")
    result={"pass":not errors,"episode_id":spec.get("episode_id"),"required_assets":sorted(required),
            "present":present,"missing":missing,"new_families":new_families,"budget":a.budget,
            "forbidden_substitutes":sorted(forbidden),"shot_props":sorted(shot_props),
            "warnings":warnings,"errors":errors}
    md=[f"# Asset audit — {spec.get('episode_id')}","",f"**{'PASS' if not errors else 'FAIL'}**","",
        f"- Required assets: {len(required)}; có sẵn {len(present)}; thiếu {len(missing)}",
        f"- Asset family mới: {len(new_families)}/{a.budget} {new_families}",
        f"- Có sẵn: {present}",f"- Thiếu: {missing}"]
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
