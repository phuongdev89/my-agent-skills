#!/usr/bin/env python3
"""Export a bundle project.json to a HyperFrames project at the bundle root.

Layout written (all at the project root, never in a subfolder):
    <out>/index.html          root composition: base videos, scene hosts,
                              captions, audio tracks
    <out>/hyperframes.json    paths.blocks = "scenes", paths.assets = "assets"
    <out>/scenes/sXX.html     one composition per shot, <div id="root"
                              data-composition-id="scene-sXX">

Hard rules (Skill v2.5, learned on Windows):
  - ZERO "../" anywhere in the generated files. Media paths stay relative to
    the project root ("shots/s01_bg.mp4", "archival/hero.jpg", ...) in both
    index.html and scenes/*.html; HyperFrames resolves them from the root.
  - Absolute paths (POSIX or Windows drive) and "../" in project.json are
    rejected with a clear error instead of being silently copied.
  - GSAP entrances use fromTo with fade_in = max(0, focus_at - 0.55),
    emitted as a literal per node plus data-fade-in for reverse sync.
  - Pins sit fully above their node box (top:-14px) and note/archival text
    has reserved padding, so a pin never covers text.
  - Character alpha video (story_action/dialogue_scene/multi_node_board)
    gets a stable id "<shot>-character-<name>" and explicit
    left/top/width/height.
  - Stable ids everywhere ("<shot>-<node>") so a human edit in HyperFrames
    Studio can be synced back by id + data-* attributes.

Input project.json (bundle schema 2.5; extra fields are ignored):
    {"episode_id": "...", "title": "...",
     "format": {"width": 1920, "height": 1080, "fps": 24, "duration": 97.7},
     "audio": {"voice": "audio/voice.wav", "bgm": "...", "sfx": "...",
               "captions": "captions.srt"},
     "captions": [{"start": 0.35, "end": 2.9, "text": "..."}],   // optional,
               // else parsed from audio.captions SRT when present
     "shots": [{"id": "s01", "title": "...", "start": 0, "duration": 8.8,
                "template": "multi_node_board",   // or "mode":
                // story_action | dialogue_scene | multi_node_board
                "base": "shots/s01_base.mp4",      // or "bg": "shots/s01_bg.mp4"
                "character": {"id": "hero", "asset": "shots/s01_character.webm",
                              "box": [0.04, 0.18, 0.30, 0.78], "focus_at": 0.4},
                "characters": [ ... same shape, for dialogue_scene ... ],
                "nodes": [{"id": "hero", "kind": "archival|note|label|map|character",
                           "asset": "archival/hero.jpg", "text": "NOT A STATUE",
                           "caption": "...", "credit": "...",
                           "box": [x, y, w, h],   // normalized 0..1
                           "z": 2, "focus_at": 3.0, "fit": "cover"}],
                "connectors": [{"from": "hero", "to": "note"}]}]}

Usage:
  python export_hyperframes.py --project <bundle>/project.json [--out <bundle>]
  python export_hyperframes.py --project ... --check     # validate, write nothing
  python export_hyperframes.py --project ... --no-captions
  python export_hyperframes.py --project ... --gsap-src assets/gsap.min.js
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

MODES = ("story_action", "dialogue_scene", "multi_node_board")
GSAP_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"
FADE_LEAD = 0.55


class ExportError(Exception):
    pass


def esc(value):
    return html.escape(str(value), quote=True)


def fmt(seconds):
    return f"{float(seconds):.3f}".rstrip("0").rstrip(".") or "0"


def rel_path(value, where):
    """Validate + normalize a project-relative media path. Rejects ../ and absolute."""
    if not value:
        return ""
    path = str(value).replace("\\", "/").strip()
    if re.match(r"^[A-Za-z]:/", path) or path.startswith("/") or path.startswith("~"):
        raise ExportError(f"{where}: absolute path not allowed in bundle: {value!r}")
    parts = [p for p in path.split("/") if p not in ("", ".")]
    if ".." in parts:
        raise ExportError(f"{where}: '../' path not allowed (HyperFrames root rule): {value!r}")
    return "/".join(parts)


def box_style(box, where):
    """Normalized [x,y,w,h] (or {left,top,width,height} in 0..1 or %) -> CSS %."""
    if isinstance(box, dict):
        vals = [box.get(k) for k in ("left", "top", "width", "height")]
        if any(v is None for v in vals):
            vals = [box.get(k) for k in ("x", "y", "w", "h")]
    else:
        vals = list(box or [])
    if len(vals) != 4 or any(v is None for v in vals):
        raise ExportError(f"{where}: box must be [x, y, w, h] normalized 0..1, got {box!r}")
    nums = []
    for v in vals:
        if isinstance(v, str) and v.endswith("%"):
            nums.append(float(v[:-1]))
        else:
            f = float(v)
            nums.append(f * 100 if f <= 1.5 else f)  # >1.5 means already percent
    x, y, w, h = nums
    return (f"left:{x:.3f}%;top:{y:.3f}%;width:{w:.3f}%;height:{h:.3f}%",
            (x, y, w, h))


def parse_srt(text):
    captions = []
    blocks = re.split(r"\n\s*\n", text.replace("\r\n", "\n").strip())
    for block in blocks:
        lines = [ln for ln in block.split("\n") if ln.strip()]
        timing = next((ln for ln in lines if "-->" in ln), None)
        if not timing:
            continue
        m = re.match(r"(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)", timing)
        if not m:
            continue
        g = [int(v) for v in m.groups()]
        start = g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000
        end = g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000
        body = " ".join(ln for ln in lines if "-->" not in ln and not ln.strip().isdigit())
        if body:
            captions.append({"start": start, "end": end, "text": body})
    return captions


def shot_mode(shot):
    mode = shot.get("mode") or shot.get("template") or ""
    if mode in MODES:
        return mode
    if shot.get("nodes"):
        return "multi_node_board"
    chars = shot.get("characters") or ([shot["character"]] if shot.get("character") else [])
    return "dialogue_scene" if len(chars) >= 2 else "story_action"


def shot_characters(shot):
    chars = list(shot.get("characters") or [])
    if shot.get("character"):
        chars.insert(0, shot["character"])
    for node in shot.get("nodes") or []:
        if node.get("kind") in ("character", "alpha", "character_alpha"):
            chars.append(node)
    seen, out = set(), []
    for i, char in enumerate(chars):
        cid = str(char.get("id") or f"char{i + 1}")
        if cid in seen:
            continue
        seen.add(cid)
        out.append((cid, char))
    return out


SCENE_CSS = """
@font-face{font-family:BundleSans;src:url("assets/fonts/DejaVuSans-Bold.ttf")}
*{box-sizing:border-box}
#root{position:absolute;inset:0;width:__W__px;height:__H__px;overflow:hidden;font-family:BundleSans,Arial,sans-serif}
svg.connectors{position:absolute;inset:0;width:__W__px;height:__H__px;z-index:1}
svg.connectors polyline{fill:none;stroke:#8a3324;stroke-width:6;opacity:.72}
svg.connectors circle{fill:#c93b32}
.node{position:absolute;margin:0;filter:drop-shadow(0 14px 18px rgba(43,30,20,.35))}
.archival,.map{background:#fdf6e0;border:6px solid #392a21;padding:14px 14px 76px}
.archival img,.map img{width:100%;height:100%;display:block}
.archival figcaption,.map figcaption{position:absolute;left:14px;right:14px;bottom:8px;color:#2b2118;font-size:30px;line-height:1.05;text-align:center}
.archival figcaption small,.map figcaption small{display:block;color:#6b5844;font-size:20px;margin-top:4px}
.note,.label{display:flex;align-items:center;justify-content:center;text-align:center;border:5px solid #392a21;padding:34px 18px 18px;font-size:52px;line-height:1.05}
.note{background:#fff3cf;color:#2b2118}
.label{background:#26324d;color:#fff;font-size:42px}
.pin{position:absolute;left:50%;top:-14px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#c93b32;border:4px solid #7d1f18;z-index:5;pointer-events:none}
video.character-alpha{position:absolute;object-fit:contain;pointer-events:none}
.dialogue-card{position:absolute;background:#fdf6e0;border:5px solid #392a21;padding:12px;text-align:center}
.dialogue-card img{width:100%;display:block}
.dialogue-card figcaption{color:#2b2118;font-size:28px;line-height:1.1;margin-top:6px}
""".strip()


def render_scene(shot, fmt_wh, gsap_src):
    width, height = fmt_wh
    sid = str(shot["id"])
    duration = float(shot.get("duration") or 0)
    mode = shot_mode(shot)
    nodes = [n for n in (shot.get("nodes") or [])
             if n.get("kind") not in ("character", "alpha", "character_alpha")]
    characters = shot_characters(shot)

    centers = {}
    for node in nodes:
        _, (x, y, w, h) = box_style(node.get("box"), f"{sid}.{node.get('id')}")
        centers[str(node["id"])] = ((x + w / 2) / 100 * width, (y + h / 2) / 100 * height)

    parts = []
    connectors = shot.get("connectors") or []
    if connectors:
        lines = []
        for conn in connectors:
            a, b = centers.get(str(conn.get("from"))), centers.get(str(conn.get("to")))
            if not a or not b:
                continue
            mid_x = (a[0] + b[0]) / 2
            pts = f"{a[0]:.0f},{a[1]:.0f} {mid_x:.0f},{a[1]:.0f} {mid_x:.0f},{b[1]:.0f} {b[0]:.0f},{b[1]:.0f}"
            lines.append(f'<polyline points="{pts}" />'
                         f'<circle cx="{a[0]:.0f}" cy="{a[1]:.0f}" r="10" />'
                         f'<circle cx="{b[0]:.0f}" cy="{b[1]:.0f}" r="10" />')
        if lines:
            parts.append(f'<svg class="connectors" viewBox="0 0 {width} {height}">'
                         + "".join(lines) + "</svg>")

    # Character alpha layer: below board nodes in multi_node_board so cards can
    # be dragged clear of the face; the hero layer in story/dialogue modes.
    char_z = 1 if mode == "multi_node_board" else 3
    for cid, char in characters:
        asset = rel_path(char.get("asset") or char.get("src"), f"{sid}.character.{cid}")
        if not asset:
            raise ExportError(f"{sid}.character.{cid}: missing asset")
        style, _ = box_style(char.get("box") or [0.04, 0.16, 0.30, 0.80],
                              f"{sid}.character.{cid}")
        focus = float(char.get("focus_at") or 0)
        fade_in = max(0.0, focus - FADE_LEAD)
        parts.append(
            f'<video id="{esc(sid)}-character-{esc(cid)}" class="clip character-alpha" '
            f'data-node-id="character-{esc(cid)}" data-kind="character" '
            f'src="{esc(asset)}" data-start="0" data-duration="{fmt(duration)}" '
            f'data-track-index="2" data-focus-at="{fmt(focus)}" data-fade-in="{fmt(fade_in)}" '
            f'style="{style};z-index:{char_z}" muted playsinline loop></video>'
        )

    for node in nodes:
        nid = str(node["id"])
        kind = str(node.get("kind") or "note")
        style, _ = box_style(node.get("box"), f"{sid}.{nid}")
        z = int(node.get("z") or 2)
        focus = float(node.get("focus_at") or 0)
        fade_in = max(0.0, focus - FADE_LEAD)
        attrs = (f'id="{esc(sid)}-{esc(nid)}" data-node-id="{esc(nid)}" '
                 f'data-kind="{esc(kind)}" data-start="0" '
                 f'data-duration="{fmt(duration)}" data-track-index="1" '
                 f'data-focus-at="{fmt(focus)}" data-fade-in="{fmt(fade_in)}" '
                 f'style="{style};z-index:{z}"')
        pin = '<i class="pin"></i>' if mode == "multi_node_board" else ""
        if kind in ("archival", "map", "photo", "portrait"):
            asset = rel_path(node.get("asset") or node.get("src"), f"{sid}.{nid}")
            if not asset:
                raise ExportError(f"{sid}.{nid}: kind={kind} needs asset")
            caption = esc(node.get("caption") or "")
            credit = esc(node.get("credit") or "")
            fit = esc(node.get("fit") or "cover")
            cls = "map" if kind == "map" else "archival"
            fig = f"<figcaption>{caption}" + (f"<small>{credit}</small>" if credit else "") + "</figcaption>"
            parts.append(
                f'<figure class="clip node {cls}" {attrs}>'
                f'<img src="{esc(asset)}" alt="{caption}" style="object-fit:{fit}">'
                f"{fig}{pin}</figure>"
            )
        elif kind in ("dialogue_card", "portrait_card"):
            asset = rel_path(node.get("asset") or node.get("src"), f"{sid}.{nid}")
            caption = esc(node.get("caption") or node.get("text") or "")
            parts.append(
                f'<figure class="clip dialogue-card" {attrs}>'
                f'<img src="{esc(asset)}" alt="{caption}">'
                f"<figcaption>{caption}</figcaption></figure>"
            )
        else:  # note / label / text
            text = esc(node.get("text") or node.get("caption") or "")
            cls = "label" if kind == "label" else "note"
            parts.append(f'<div class="clip node {cls}" {attrs}><span>{text}</span>{pin}</div>')

    css = SCENE_CSS.replace("__W__", str(width)).replace("__H__", str(height))
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>{esc(sid)} - {esc(shot.get('title') or '')}</title>
<style>
{css}
</style></head><body>
<div id="root" data-composition-id="scene-{esc(sid)}" data-mode="{esc(mode)}" data-start="0" data-duration="{fmt(duration)}" data-width="{width}" data-height="{height}">
{''.join(parts)}
</div>
<script src="{esc(gsap_src)}"></script>
<script>
window.__timelines = window.__timelines || {{}};
const tl = window.gsap ? gsap.timeline({{paused: true}}) : {{fromTo() {{ return this; }}}};
document.querySelectorAll('[data-fade-in]').forEach(el => {{
  const fadeIn = parseFloat(el.dataset.fadeIn || 0);
  tl.fromTo(el, {{opacity: 0, y: 24, scale: 0.97}},
            {{opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power2.out'}}, fadeIn);
}});
window.__timelines['scene-{esc(sid)}'] = tl;
</script>
</body></html>
"""


def render_index(project, shots, captions, gsap_src, show_captions):
    fmt_info = project.get("format") or {}
    width = int(fmt_info.get("width") or 1920)
    height = int(fmt_info.get("height") or 1080)
    duration = float(fmt_info.get("duration")
                     or max((float(s.get("start") or 0) + float(s.get("duration") or 0)
                             for s in shots), default=0))
    episode = str(project.get("episode_id") or "episode")
    title = str(project.get("title") or episode)

    parts = []
    for shot in shots:
        sid = str(shot["id"])
        start = float(shot.get("start") or 0)
        dur = float(shot.get("duration") or 0)
        base = rel_path(shot.get("bg") or shot.get("base") or shot.get("background"),
                        f"{sid}.base")
        if base:
            parts.append(
                f'<video id="base-{esc(sid)}" class="clip" src="{esc(base)}" '
                f'data-start="{fmt(start)}" data-duration="{fmt(dur)}" '
                f'data-track-index="0" muted playsinline></video>'
            )
        parts.append(
            f'<div id="host-{esc(sid)}" class="clip scene-host" '
            f'data-composition-id="scene-{esc(sid)}" '
            f'data-composition-src="scenes/{esc(sid)}.html" '
            f'data-start="{fmt(start)}" data-duration="{fmt(dur)}" '
            f'data-track-index="1"></div>'
        )

    if show_captions:
        for i, cap in enumerate(captions, 1):
            start = float(cap["start"])
            dur = float(cap.get("duration") or (float(cap["end"]) - start))
            parts.append(
                f'<div id="caption-{i:03d}" class="clip caption" data-start="{fmt(start)}" '
                f'data-duration="{fmt(dur)}" data-track-index="3">{esc(cap["text"])}</div>'
            )

    audio = project.get("audio") or {}
    for track, key, volume in ((10, "voice", "1"), (11, "bgm", "0.55"), (12, "sfx", "0.8")):
        src = rel_path(audio.get(key), f"audio.{key}")
        if src:
            parts.append(
                f'<audio id="{key}" src="{esc(src)}" data-start="0" '
                f'data-duration="{fmt(duration)}" data-track-index="{track}" '
                f'data-volume="{volume}"></audio>'
            )

    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>{esc(title)}</title>
<style>
@font-face{{font-family:BundleSans;src:url("assets/fonts/DejaVuSans-Bold.ttf")}}
body{{margin:0;background:#201812}}
#root{{position:relative;width:{width}px;height:{height}px;overflow:hidden;background:#e9dcc0;font-family:BundleSans,Arial,sans-serif}}
video.clip,.scene-host{{position:absolute;inset:0;width:{width}px;height:{height}px;object-fit:cover}}
.caption{{position:absolute;left:12%;right:12%;bottom:34px;z-index:30;text-align:center;color:#fff;font-size:42px;line-height:1.15;text-shadow:0 3px 8px #000,0 0 3px #000}}
</style></head><body>
<div id="root" data-composition-id="{esc(episode)}" data-start="0" data-duration="{fmt(duration)}" data-width="{width}" data-height="{height}">
{''.join(parts)}
</div>
<script src="{esc(gsap_src)}"></script>
<script>
window.__timelines = window.__timelines || {{}};
window.__timelines['{esc(episode)}'] = window.gsap ? gsap.timeline({{paused: true}}) : {{to() {{ return this; }}}};
</script>
</body></html>
"""


def export(project_path, out_dir, gsap_src=GSAP_CDN, show_captions=True, check_only=False):
    project_path = Path(project_path)
    project = json.loads(project_path.read_text(encoding="utf-8"))
    shots = project.get("shots") or []
    if not shots:
        raise ExportError("project.json has no shots[]")
    ids = [str(s.get("id") or "") for s in shots]
    if any(not i for i in ids) or len(set(ids)) != len(ids):
        raise ExportError(f"shot ids must be present and unique, got {ids}")

    fmt_info = project.get("format") or {}
    fmt_wh = (int(fmt_info.get("width") or 1920), int(fmt_info.get("height") or 1080))

    captions = project.get("captions") or []
    if not captions:
        srt_rel = (project.get("audio") or {}).get("captions")
        if srt_rel:
            srt_path = project_path.parent / rel_path(srt_rel, "audio.captions")
            if srt_path.exists():
                captions = parse_srt(srt_path.read_text(encoding="utf-8-sig"))

    files = {}
    files["index.html"] = render_index(project, shots, captions, gsap_src, show_captions)
    files["hyperframes.json"] = json.dumps({
        "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
        "paths": {"blocks": "scenes", "assets": "assets"},
        "media": {"autoProxy": False},
    }, indent=2) + "\n"
    files["open-hyperframes.cmd"] = (
        '@echo off\r\n'
        'setlocal EnableExtensions DisableDelayedExpansion\r\n'
        '\r\n'
        'set "PROJECT_DIR=%~dp0"\r\n'
        'if "%PROJECT_DIR:~-1%"=="\\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"\r\n'
        '\r\n'
        'set "HF_EXE=%LOCALAPPDATA%\\Programs\\HyperFrames\\HyperFrames.exe"\r\n'
        'set "HF_AGENT_CLI=%APPDATA%\\HyperFrames\\agent-cli\\hyperframes.cmd"\r\n'
        '\r\n'
        'if exist "%HF_EXE%" (\r\n'
        '    echo [HyperFrames] Phat hien HyperFrames Desktop. Dang import va mo project...\r\n'
        '    echo [HyperFrames] Thu muc: "%PROJECT_DIR%"\r\n'
        '    if exist "%HF_AGENT_CLI%" (\r\n'
        '        call "%HF_AGENT_CLI%" open "%PROJECT_DIR%"\r\n'
        '        if not errorlevel 1 exit /b 0\r\n'
        '        echo [HyperFrames] CLI noi bo bao loi, thu goi truc tiep HyperFrames Desktop...\r\n'
        '    ) else (\r\n'
        '        where npx >nul 2>nul\r\n'
        '        if not errorlevel 1 (\r\n'
        '            call npx --yes hyperframes open "%PROJECT_DIR%"\r\n'
        '            if not errorlevel 1 exit /b 0\r\n'
        '        )\r\n'
        '    )\r\n'
        '    start "" "%HF_EXE%" "%PROJECT_DIR%"\r\n'
        '    if errorlevel 1 (\r\n'
        '        echo [HyperFrames] Khong the mo HyperFrames Desktop.\r\n'
        '        pause\r\n'
        '        exit /b 1\r\n'
        '    )\r\n'
        '    exit /b 0\r\n'
        ')\r\n'
        '\r\n'
        'echo [HyperFrames] Khong tim thay ban Desktop (%HF_EXE%).\r\n'
        'echo [HyperFrames] Chuyen sang che do Web Studio...\r\n'
        '\r\n'
        'set "LOCAL_HF=%PROJECT_DIR%\\.local\\node_modules\\.bin\\hyperframes.cmd"\r\n'
        'if exist "%LOCAL_HF%" (\r\n'
        '    echo [HyperFrames] Dong cua so nay hoac nhan Ctrl+C de tat Web Studio.\r\n'
        '    call "%LOCAL_HF%" preview "%PROJECT_DIR%" --foreground\r\n'
        '    if errorlevel 1 pause\r\n'
        '    exit /b %errorlevel%\r\n'
        ')\r\n'
        '\r\n'
        'where npx >nul 2>nul\r\n'
        'if errorlevel 1 (\r\n'
        '    echo [LOI] May chua cai HyperFrames Desktop va cung khong co Node.js / npx trong PATH.\r\n'
        '    echo Hay cai HyperFrames Desktop tai: https://hyperframes.studio/studio/download?os=windows\r\n'
        '    pause\r\n'
        '    exit /b 1\r\n'
        ')\r\n'
        '\r\n'
        'echo [HyperFrames] Dong cua so nay hoac nhan Ctrl+C de tat Web Studio.\r\n'
        'call npx --yes hyperframes preview "%PROJECT_DIR%" --foreground\r\n'
        'if errorlevel 1 pause\r\n'
        'exit /b %errorlevel%\r\n'
    )
    for shot in shots:
        files[f"scenes/{shot['id']}.html"] = render_scene(shot, fmt_wh, gsap_src)

    for name, content in files.items():
        if "../" in content or "..\\" in content:
            raise ExportError(f"internal error: generated {name} contains '../'")

    modes = {}
    for shot in shots:
        modes[shot_mode(shot)] = modes.get(shot_mode(shot), 0) + 1
    report = {
        "project": str(project_path),
        "out": str(out_dir),
        "shots": len(shots),
        "modes": modes,
        "captions": len(captions) if show_captions else 0,
        "files": sorted(files),
        "check_only": check_only,
        "warnings": [],
    }
    if Path(out_dir).resolve() != project_path.parent.resolve():
        report["warnings"].append(
            "out dir differs from bundle root: media paths are relative to the "
            "bundle root, so keep index.html at the root or copy media alongside."
        )
    if not check_only:
        out_dir = Path(out_dir)
        (out_dir / "scenes").mkdir(parents=True, exist_ok=True)
        for name, content in files.items():
            target = out_dir / name
            if name.endswith(".cmd"):
                crlf = content.replace("\r\n", "\n").replace("\n", "\r\n")
                target.write_bytes(crlf.encode("utf-8"))
            else:
                target.write_text(content, encoding="utf-8")
    return report


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--project", required=True, help="path to bundle project.json")
    ap.add_argument("--out", help="output root (default: folder containing project.json)")
    ap.add_argument("--check", action="store_true", help="validate only, write nothing")
    ap.add_argument("--no-captions", action="store_true",
                    help="omit caption clips (preview matching a captionless MP4)")
    ap.add_argument("--gsap-src", default=GSAP_CDN,
                    help="GSAP script src (default CDN; use assets/gsap.min.js for offline)")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)

    project_path = Path(args.project)
    out_dir = Path(args.out) if args.out else project_path.parent
    if not args.gsap_src.startswith(("http://", "https://")):
        rel_path(args.gsap_src, "--gsap-src")  # must stay root-relative, no ../
    try:
        report = export(project_path, out_dir, gsap_src=args.gsap_src,
                        show_captions=not args.no_captions, check_only=args.check)
    except (ExportError, OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    if args.json:
        print(json.dumps(report, indent=2, ensure_ascii=False))
    else:
        verb = "Checked" if args.check else "Wrote"
        print(f"{verb} HyperFrames root at {report['out']}: "
              f"{report['shots']} shots {report['modes']}, "
              f"{report['captions']} captions, files: {', '.join(report['files'])}")
        for warning in report["warnings"]:
            print("WARNING: " + warning)
    return 0


if __name__ == "__main__":
    sys.exit(main())
