#!/usr/bin/env python3
"""Rebuild Lincoln test-30s Editable Bundle with only Python + ffmpeg.

Examples (Windows or Linux, from any working directory):
  python rebuild.py --check        validate bundle, relative paths, nodes
  python rebuild.py --shot s04     rebuild one shot -> build/segments/s04.mp4
  python rebuild.py --all          rebuild all shots + exports/test-30s-preview.mp4
  python rebuild.py --preview      concat existing segments + mux audio

Edit a quote in overlays/*.txt or replace an image in archival/, then rebuild
only that shot. All paths in project.json are relative to this folder.
Character alpha layers (shots/sXX_character.webm, VP9 yuva420p) are composited
at the left/top/width/height bbox declared in project.json, so they can be
moved in HyperFrames or an NLE without touching the background.
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECT = json.loads((ROOT / "project.json").read_text(encoding="utf-8"))
W = PROJECT["format"]["width"]; H = PROJECT["format"]["height"]; FPS = PROJECT["format"]["fps"]
FONT = "assets/fonts/DejaVuSans-Bold.ttf"

def run(cmd):
    print("+", " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], cwd=ROOT, check=True)

def esc(path):
    return str(path).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")

def drawtext(textfile=None, text=None, size=40, color="0x2b2118",
             x="(w-text_w)/2", y="(h-text_h)/2"):
    src = f"textfile='{esc(textfile)}'" if textfile else f"text='{esc(text or '')}'"
    return (f"drawtext=fontfile='{esc(FONT)}':{src}:fontsize={size}:fontcolor={color}:"
            f"x={x}:y={y}:borderw=1:bordercolor=0x00000022")

def node_filter(idx, node, duration):
    x, y, w, h = [round(v) for v in (node["box"][0]*W, node["box"][1]*H,
                                     node["box"][2]*W, node["box"][3]*H)]
    w -= w % 2; h -= h % 2
    focus = float(node.get("focus_at", 0.5))
    fade_in = max(0.0, focus - 0.55)
    if node["kind"] in ("archival", "map"):
        cap_h = 78 if node.get("caption") else 18
        inner_w, inner_h = w - 28, h - cap_h - 14
        if node.get("fit") == "contain":
            scale = (f"scale={inner_w}:{inner_h}:force_original_aspect_ratio=decrease,"
                     f"pad={inner_w}:{inner_h}:(ow-iw)/2:(oh-ih)/2:color=0xf7ecd2")
        else:
            scale = (f"scale={inner_w}:{inner_h}:force_original_aspect_ratio=increase,"
                     f"crop={inner_w}:{inner_h}")
        chain = (f"[{idx}:v]{scale},pad={w}:{h}:14:14:color=0xfdf6e0,"
                 f"drawbox=x=0:y=0:w={w}:h={h}:color=0x392a21:t=6,"
                 f"drawbox=x={w//2-13}:y=8:w=26:h=26:color=0xc93b32:t=fill")
        if node.get("caption"):
            cap = node["caption"].replace("'", "")
            cred = (node.get("credit") or "").replace("'", "")
            chain += "," + drawtext(text=cap, size=int(max(18, min(30, (w-24)/max(8, len(cap)*0.62)))),
                                    y=f"{h-66}")
            if cred:
                chain += "," + drawtext(text=cred, size=int(max(15, min(20, (w-24)/max(8, len(cred)*0.60)))),
                                        color="0x6b5844", y=f"{h-32}")
    else:
        text = ""
        if node.get("text_file"):
            text = (ROOT / node["text_file"]).read_text(encoding="utf-8").strip()
        else:
            text = node.get("text", "")
        size = int(max(26, min(56, (w - 36) / max(6, len(text) * 0.74), h * 0.42)))
        bg = "0x26324d" if node["kind"] == "label" else "0xfff3cf"
        fg = "0xffffff" if node["kind"] == "label" else "0x2b2118"
        chain = (f"[{idx}:v]scale={w}:{h},format=rgba,"
                 f"drawbox=x=0:y=0:w={w}:h={h}:color={bg}:t=fill,"
                 f"drawbox=x=0:y=0:w={w}:h={h}:color=0x392a21:t=5,"
                 f"drawbox=x={w//2-11}:y=7:w=22:h=22:color=0xc93b32:t=fill,"
                 + drawtext(textfile=node.get("text_file"), text=text, size=size, color=fg))
    label = f"node{idx}"
    chain += (f",fps={FPS},format=rgba,fade=t=in:st={fade_in:.3f}:d=0.45:alpha=1,"
              f"fade=t=out:st={max(fade_in+0.5, duration-0.35):.3f}:d=0.35:alpha=1[{label}]")
    overlay = f"[{{prev}}][{label}]overlay=x={x}:y={y}:format=auto[{{out}}]"
    return chain, overlay

def build_shot(shot):
    duration = float(shot["duration"])
    base = shot.get("base") or shot.get("bg")
    inputs = ["-i", base]
    filters = [f"[0:v]fps={FPS},scale={W}:{H},format=rgba[canvas0]"]
    prev, idx = "canvas0", 1
    char = shot.get("character_alpha")
    if char:
        inputs += ["-c:v", "libvpx-vp9", "-i", char["file"]]
        filters.append(f"[{idx}:v]fps={FPS},format=rgba[char{idx}]")
        filters.append(f"[{prev}][char{idx}]overlay=x={char['left']}:y={char['top']}:format=auto[canvas{idx}]")
        prev = f"canvas{idx}"; idx += 1
    for node in sorted(shot.get("nodes", []), key=lambda n: n.get("z", 2)):
        if node["kind"] in ("archival", "map"):
            inputs += ["-loop", "1", "-framerate", "1", "-t", f"{duration:.3f}", "-i", node["asset"]]
        else:
            inputs += ["-f", "lavfi", "-t", f"{duration:.3f}", "-i", "color=c=black@0.0:s=64x64:r=1"]
        chain, overlay = node_filter(idx, node, duration)
        filters.append(chain)
        filters.append(overlay.format(prev=prev, out=f"canvas{idx}"))
        prev = f"canvas{idx}"; idx += 1
    filters.append(f"[{prev}]format=yuv420p[out]")
    out = f"build/segments/{shot['id']}.mp4"
    (ROOT / "build/segments").mkdir(parents=True, exist_ok=True)
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filters),
         "-map", "[out]", "-t", f"{duration:.3f}", "-an", "-c:v", "libx264",
         "-pix_fmt", "yuv420p", "-b:v", "5500k", "-minrate", "4200k", "-maxrate", "7500k", "-bufsize", "12M",
         "-preset", "medium", "-r", str(FPS), out])
    return out

def build_preview():
    segs = [f"build/segments/{s['id']}.mp4" for s in PROJECT["shots"]]
    for s in segs:
        if not (ROOT / s).exists():
            raise SystemExit(f"missing {s}; run --all first")
    (ROOT / "build").mkdir(exist_ok=True)
    (ROOT / "exports").mkdir(exist_ok=True)
    (ROOT / "build/concat.txt").write_text(
        "".join(f"file '../{s}'\n" for s in segs), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
         "-i", "build/concat.txt", "-c", "copy", "build/video_silent.mp4"])
    a = PROJECT["audio"]
    run(["ffmpeg", "-y", "-v", "error", "-i", "build/video_silent.mp4",
         "-i", a["voice"], "-i", a["bgm"], "-i", a["sfx"],
         "-filter_complex",
         "[1:a][2:a][3:a]amix=inputs=3:normalize=0,"
         "loudnorm=I=-14:TP=-1.5:LRA=11[aout]",
         "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac",
         "-b:a", "192k", "-ar", "48000", "-shortest",
         "exports/test-30s-preview.mp4"])
    print("exports/test-30s-preview.mp4")

def check():
    problems = []
    raw = (ROOT / "project.json").read_text(encoding="utf-8")
    if re.search(r"/home/|C:\\\\|/Users/", raw):
        problems.append("absolute path found in project.json")
    total = 0.0; modes = {}
    for shot in PROJECT["shots"]:
        total += float(shot["duration"])
        modes[shot["mode"]] = modes.get(shot["mode"], 0) + float(shot["duration"])
        for key in ("base", "bg"):
            if shot.get(key) and not (ROOT / shot[key]).exists():
                problems.append(f"{shot['id']}: missing {shot[key]}")
        char = shot.get("character_alpha")
        if char:
            if not (ROOT / char["file"]).exists():
                problems.append(f"{shot['id']}: missing {char['file']}")
            for k in ("left", "top", "width", "height"):
                if k not in char:
                    problems.append(f"{shot['id']}: character_alpha missing {k}")
        for node in shot.get("nodes", []):
            if node.get("asset") and not (ROOT / node["asset"]).exists():
                problems.append(f"{shot['id']}/{node['id']}: missing {node['asset']}")
            if node.get("text_file") and not (ROOT / node["text_file"]).exists():
                problems.append(f"{shot['id']}/{node['id']}: missing {node['text_file']}")
    for key in ("voice", "bgm", "sfx", "captions"):
        p = PROJECT["audio"].get(key)
        if p and not (ROOT / p).exists():
            problems.append(f"missing audio/captions: {p}")
    print(f"duration={total:.3f}s modes=" +
          ", ".join(f"{k}={v:.2f}s ({v/total*100:.1f}%)" for k, v in modes.items()))
    if problems:
        print("CHECK FAIL"); [print(" -", p) for p in problems]; return 1
    print("CHECK PASS: all relative paths resolve, no absolute paths in project.json")
    return 0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--shot")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--audio", action="store_true", help="alias: remux preview audio")
    args = ap.parse_args()
    if args.check:
        return check()
    if args.shot:
        shot = next((s for s in PROJECT["shots"] if s["id"] == args.shot), None)
        if not shot:
            raise SystemExit(f"unknown shot {args.shot}")
        print(build_shot(shot)); return 0
    if args.all:
        for shot in PROJECT["shots"]:
            print(build_shot(shot))
        build_preview(); return 0
    if args.preview or args.audio:
        build_preview(); return 0
    ap.print_help(); return 0

if __name__ == "__main__":
    sys.exit(main())
