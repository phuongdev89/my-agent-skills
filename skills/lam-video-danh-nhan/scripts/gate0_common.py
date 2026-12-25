"""Shared Gate 0 checks for lam-video-danh-nhan (portable, cross-agent).

Stdlib only. All paths are derived from this file's location inside the
skill folder, so the skill can be copied anywhere on Windows/macOS/Linux.
No machine-specific absolute paths are ever baked into outputs.
"""
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = SKILL_ROOT / "scripts"
KIT_DIR = SKILL_ROOT / "kit"
DATA_DIR = SKILL_ROOT / "data" / "natural-earth-admin1"
VENV_DIR = SKILL_ROOT / ".venv"
LOCAL_DIR = SKILL_ROOT / ".local"
LOCAL_NODE_MODULES = LOCAL_DIR / "node_modules"
KIT_NODE_MODULES = KIT_DIR / "node_modules"
PLAYWRIGHT_BROWSERS = LOCAL_DIR / "ms-playwright"

OS_NAME = platform.system()  # Windows | Darwin | Linux
IS_WINDOWS = OS_NAME == "Windows"

PYTHON_MIN = (3, 10)
NODE_MIN_MAJOR = 18
# module name -> pip requirement label (core; faster-whisper is optional/heavy)
CORE_PY_PACKAGES = {
    "edge_tts": "edge-tts",
    "PIL": "Pillow",
    "numpy": "numpy",
    "soundfile": "soundfile",
    "scipy": "scipy",
}
OPTIONAL_PY_PACKAGES = {"faster_whisper": "faster-whisper"}
FONT_PACKAGES = [
    "@fontsource/baloo-2",
    "@fontsource/be-vietnam-pro",
    "@fontsource/lora",
    "@fontsource/archivo-black",
]


def venv_python():
    if IS_WINDOWS:
        return VENV_DIR / "Scripts" / "python.exe"
    return VENV_DIR / "bin" / "python"


def local_bin(name):
    """Path to a CLI inside .local/node_modules/.bin (or None)."""
    candidates = []
    if IS_WINDOWS:
        candidates += [LOCAL_NODE_MODULES / ".bin" / (name + ".cmd"),
                       LOCAL_NODE_MODULES / ".bin" / (name + ".exe")]
    candidates.append(LOCAL_NODE_MODULES / ".bin" / name)
    for cand in candidates:
        if cand.exists():
            return cand
    return None


def system_install_command(tool):
    """Human-runnable command to install a system tool on this OS."""
    table = {
        "ffmpeg": {
            "Windows": "winget install --id Gyan.FFmpeg -e",
            "Darwin": "brew install ffmpeg",
            "Linux": "sudo apt-get update && sudo apt-get install -y ffmpeg"
                     "  # Fedora: sudo dnf install ffmpeg | Arch: sudo pacman -S ffmpeg",
        },
        "node": {
            "Windows": "winget install --id OpenJS.NodeJS.LTS -e",
            "Darwin": "brew install node",
            "Linux": "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
                     " && sudo apt-get install -y nodejs"
                     "  # or install Node 20 LTS from https://nodejs.org",
        },
        "python": {
            "Windows": "winget install --id Python.Python.3.12 -e",
            "Darwin": "brew install python@3.12",
            "Linux": "sudo apt-get update && sudo apt-get install -y python3 python3-venv python3-pip",
        },
    }
    return table.get(tool, {}).get(OS_NAME, f"install {tool} for {OS_NAME}")


def _run_version(cmd, timeout=20):
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        out = (proc.stdout or proc.stderr or "").strip().splitlines()
        return out[0].strip() if out else ""
    except Exception:
        return ""


def _check(cid, label, ok, required=True, detail="", fix=""):
    return {
        "id": cid,
        "label": label,
        "status": "ok" if ok else ("missing" if required else "warn"),
        "required": required,
        "detail": detail,
        "fix": "" if ok else fix,
    }


def _module_present(python_exe, module):
    """True/False/None(unknown) for a module importable by python_exe."""
    if python_exe is None:
        return None
    code = (
        "import importlib.util,sys;"
        f"sys.exit(0 if importlib.util.find_spec({module!r}) else 1)"
    )
    try:
        proc = subprocess.run([str(python_exe), "-c", code],
                              capture_output=True, timeout=30)
        return proc.returncode == 0
    except Exception:
        return None


def find_node_package(name):
    """Return Path of node_modules/<name> in .local first, then kit/."""
    for base in (LOCAL_NODE_MODULES, KIT_NODE_MODULES):
        pkg = base.joinpath(*name.split("/"))
        if (pkg / "package.json").exists():
            return pkg
    return None


def _chromium_candidates():
    roots = []
    env_path = os.environ.get("PLAYWRIGHT_BROWSERS_PATH")
    if env_path:
        roots.append(Path(env_path))
    roots.append(PLAYWRIGHT_BROWSERS)
    home = Path.home()
    if IS_WINDOWS:
        local_app = os.environ.get("LOCALAPPDATA")
        if local_app:
            roots.append(Path(local_app) / "ms-playwright")
    elif OS_NAME == "Darwin":
        roots.append(home / "Library" / "Caches" / "ms-playwright")
    else:
        roots.append(home / ".cache" / "ms-playwright")
    exe_names = {"chrome.exe", "headless_shell.exe", "chrome", "headless_shell",
                 "Chromium", "Google Chrome for Testing"}
    found = []
    for root in roots:
        if not root.is_dir():
            continue
        for child in sorted(root.iterdir()):
            if not child.name.startswith(("chromium", "chromium_headless_shell")):
                continue
            for path in child.rglob("*"):
                if path.is_file() and path.name in exe_names:
                    found.append(path)
                    break
    return found


def run_checks(include_optional=True):
    """Return (checks, summary). Never writes anything."""
    checks = []
    bootstrap_hint = "python scripts/bootstrap.py"

    # --- Python -----------------------------------------------------------
    py_ok = sys.version_info >= PYTHON_MIN
    checks.append(_check(
        "python", f"Python >= {PYTHON_MIN[0]}.{PYTHON_MIN[1]}", py_ok,
        detail=f"{platform.python_version()} ({sys.executable})",
        fix=system_install_command("python"),
    ))

    venv_py = venv_python()
    venv_ok = venv_py.exists()
    checks.append(_check(
        "venv", "Local .venv in skill folder", venv_ok, required=False,
        detail=str(VENV_DIR) if venv_ok else "not created yet (bootstrap creates it)",
        fix=bootstrap_hint,
    ))
    probe_python = venv_py if venv_ok else Path(sys.executable)
    probe_label = ".venv" if venv_ok else "current interpreter"

    for module, pip_name in CORE_PY_PACKAGES.items():
        present = _module_present(probe_python, module)
        checks.append(_check(
            f"py-{pip_name}", f"Python package: {pip_name}", present is True,
            detail=f"import {module} via {probe_label}" if present else f"import {module} failed via {probe_label}",
            fix=bootstrap_hint,
        ))
    if include_optional:
        for module, pip_name in OPTIONAL_PY_PACKAGES.items():
            present = _module_present(probe_python, module)
            checks.append(_check(
                f"py-{pip_name}", f"Python package (optional, ASR): {pip_name}",
                present is True, required=False,
                detail="present" if present else "absent; only needed for ASR word-boundary checks",
                fix="python scripts/bootstrap.py --with-whisper",
            ))

    # --- ffmpeg / ffprobe --------------------------------------------------
    for tool in ("ffmpeg", "ffprobe"):
        local = LOCAL_DIR / "bin" / (tool + (".exe" if IS_WINDOWS else ""))
        found = str(local) if local.exists() else shutil.which(tool)
        version = _run_version([found, "-version"]) if found else ""
        checks.append(_check(
            tool, tool, bool(found),
            detail=(version[:60] or found or ""),
            fix=system_install_command("ffmpeg") + "  # then re-run doctor"
                "  (or: python scripts/bootstrap.py --install-system)",
        ))

    # --- Node / npm ---------------------------------------------------------
    node = shutil.which("node")
    node_version = _run_version([node, "--version"]) if node else ""
    match = re.match(r"v(\d+)\.", node_version)
    node_ok = bool(match) and int(match.group(1)) >= NODE_MIN_MAJOR
    checks.append(_check(
        "node", f"Node.js >= {NODE_MIN_MAJOR}", node_ok,
        detail=node_version or "not found on PATH",
        fix=system_install_command("node")
            + "  (or: python scripts/bootstrap.py --install-system)",
    ))
    npm = shutil.which("npm")
    checks.append(_check(
        "npm", "npm", bool(npm),
        detail=_run_version([npm, "--version"]) if npm else "not found on PATH",
        fix=system_install_command("node"),
    ))

    # --- Playwright + Chromium ---------------------------------------------
    pw_pkg = find_node_package("playwright")
    checks.append(_check(
        "playwright", "Playwright (npm, local)", pw_pkg is not None,
        detail=str(pw_pkg) if pw_pkg else "not in .local/node_modules or kit/node_modules",
        fix=bootstrap_hint,
    ))
    chromium = _chromium_candidates()
    checks.append(_check(
        "chromium", "Playwright Chromium browser", bool(chromium),
        detail=str(chromium[0]) if chromium else "no chromium under .local/ms-playwright or default cache",
        fix=bootstrap_hint + "  # installs into .local/ms-playwright",
    ))

    # --- HyperFrames CLI -----------------------------------------------------
    hf_local = local_bin("hyperframes")
    hf_path = shutil.which("hyperframes")
    hf_cmd = str(hf_local) if hf_local else hf_path
    hf_version = _run_version([hf_cmd, "--version"]) if hf_cmd else ""
    checks.append(_check(
        "hyperframes", "HyperFrames CLI (local npm)", bool(hf_cmd),
        detail=(hf_version or hf_cmd or "not in .local/node_modules/.bin or PATH"),
        fix=bootstrap_hint,
    ))

    # --- Fonts ----------------------------------------------------------------
    missing_fonts = []
    for font_pkg in FONT_PACKAGES:
        pkg = find_node_package(font_pkg)
        has_files = bool(pkg) and any((pkg / "files").glob("*.woff2")) if pkg else False
        if not has_files:
            missing_fonts.append(font_pkg)
    checks.append(_check(
        "fonts", "Fonts (Baloo 2, Be Vietnam Pro, Lora, Archivo Black via Fontsource)",
        not missing_fonts,
        detail="all present" if not missing_fonts else "missing: " + ", ".join(missing_fonts),
        fix=bootstrap_hint,
    ))

    # --- Natural Earth Admin-1 data -------------------------------------------
    manifest_path = DATA_DIR / "manifest.json"
    data_ok, data_detail = False, "manifest.json missing"
    if manifest_path.exists():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            out_path = DATA_DIR / manifest.get("output", "us-states-simplified.geojson")
            if out_path.exists():
                digest = hashlib.sha256(out_path.read_bytes()).hexdigest()
                data_ok = digest == manifest.get("output_sha256")
                data_detail = (
                    f"{manifest.get('feature_count')} features, "
                    f"{manifest.get('output_bytes')} bytes, sha256 "
                    + ("match" if data_ok else "MISMATCH")
                )
            else:
                data_detail = f"{out_path.name} missing"
        except Exception as exc:  # corrupted manifest
            data_detail = f"manifest unreadable: {exc}"
    checks.append(_check(
        "natural-earth-admin1", "Natural Earth Admin-1 US states data + checksum",
        data_ok, detail=data_detail,
        fix="python data/natural-earth-admin1/build_us_states.py"
            "  (or: python scripts/bootstrap.py)",
    ))

    required_missing = [c["id"] for c in checks if c["required"] and c["status"] != "ok"]
    warnings = [c["id"] for c in checks if not c["required"] and c["status"] != "ok"]
    summary = {
        "os": OS_NAME,
        "platform": platform.platform(),
        "skill_root": str(SKILL_ROOT),
        "ok": not required_missing,
        "required_missing": required_missing,
        "warnings": warnings,
    }
    return checks, summary
