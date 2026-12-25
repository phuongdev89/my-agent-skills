#!/usr/bin/env python3
"""Gate 0 bootstrap for lam-video-danh-nhan: set up the skill-local environment.

Default behaviour is non-destructive and local to the skill folder:
  - creates .venv/ and installs scripts/requirements.txt into it
    (edge-tts, Pillow, numpy, soundfile, scipy; faster-whisper only with
    --with-whisper because it is heavy)
  - copies scripts/package.json to .local/package.json and runs
    `npm install` there (playwright, hyperframes CLI, Fontsource fonts, gsap)
  - installs Playwright Chromium into .local/ms-playwright
  - verifies the bundled Natural Earth Admin-1 data checksum
    (rebuilds/downloads it only if missing or corrupted)

System tools (ffmpeg/ffprobe, Node.js) are NOT touched by default: the exact
install command for this OS is printed instead. Pass --install-system to let
bootstrap run winget (Windows) / brew (macOS) / apt-get (Linux) for the
missing ones. Nothing is ever installed globally via pip/npm.

Usage:
  python scripts/bootstrap.py --dry-run        # print the plan, change nothing
  python scripts/bootstrap.py                  # local setup only
  python scripts/bootstrap.py --install-system # also install ffmpeg/Node if missing
  python scripts/bootstrap.py --with-whisper   # + faster-whisper (ASR, heavy)
  python scripts/bootstrap.py --json           # machine-readable plan/result
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate0_common import (  # noqa: E402
    DATA_DIR, IS_WINDOWS, LOCAL_DIR, OS_NAME, PLAYWRIGHT_BROWSERS,
    SCRIPTS_DIR, SKILL_ROOT, VENV_DIR, local_bin, run_checks,
    system_install_command, venv_python,
)


def _step(sid, title, command, cwd=None, env=None, note=""):
    return {"id": sid, "title": title, "command": command,
            "cwd": str(cwd) if cwd else None, "env": env or {}, "note": note}


def build_plan(args):
    """Return (steps, notes). Pure: reads state, writes nothing."""
    steps, notes = [], []
    checks, _ = run_checks()
    status = {c["id"]: c["status"] for c in checks}

    # --- system tools -------------------------------------------------------
    missing_system = [t for t in ("ffmpeg", "node") if status.get(t) != "ok"]
    if missing_system:
        for tool in missing_system:
            cmd = system_install_command(tool)
            if args.install_system:
                steps.append(_step(
                    f"system-{tool}", f"Install {tool} via system package manager",
                    cmd.split("  #")[0].strip(),
                    note="--install-system was given; may prompt for sudo/UAC",
                ))
            else:
                notes.append(
                    f"{tool} is missing. Bootstrap will not touch the system by "
                    f"default. Install it yourself with:\n    {cmd}\n"
                    f"  or re-run with --install-system."
                )
    if OS_NAME == "Linux" and args.install_system and not args.skip_playwright:
        steps.append(_step(
            "system-playwright-deps",
            "Install Chromium OS libraries (Linux only)",
            "sudo npx --yes playwright@1.56.0 install-deps chromium",
            note="only with --install-system; skip if Chromium already launches",
        ))

    # --- Python venv ---------------------------------------------------------
    if not args.skip_python:
        venv_py = venv_python()
        if not venv_py.exists():
            steps.append(_step(
                "venv", "Create skill-local .venv",
                [sys.executable, "-m", "venv", str(VENV_DIR)],
                note="on Debian/Ubuntu this needs the python3-venv package: "
                     + system_install_command("python"),
            ))
        req_files = [SCRIPTS_DIR / "requirements.txt"]
        if args.with_whisper:
            req_files.append(SCRIPTS_DIR / "requirements-optional.txt")
        pip_cmd = [str(venv_py), "-m", "pip", "install",
                   "--disable-pip-version-check"]
        for req in req_files:
            pip_cmd += ["-r", str(req)]
        steps.append(_step(
            "pip", "Install Python packages into .venv"
                   + (" (+ faster-whisper)" if args.with_whisper else ""),
            pip_cmd,
        ))

    # --- Node local packages --------------------------------------------------
    npm = shutil.which("npm")
    if not args.skip_node:
        if npm or args.install_system:
            steps.append(_step(
                "npm-package-json", "Write .local/package.json from scripts/package.json",
                f"copy {SCRIPTS_DIR / 'package.json'} -> {LOCAL_DIR / 'package.json'}",
                note="internal step, no shell command",
            ))
            steps.append(_step(
                "npm-install",
                "npm install into .local (playwright, hyperframes, fonts, gsap)",
                [npm or "npm", "install", "--prefix", str(LOCAL_DIR),
                 "--no-audit", "--no-fund"],
                note="creates .local/package-lock.json; nothing global",
            ))
        else:
            notes.append("npm not found: skipping Node packages "
                         "(playwright/hyperframes/fonts). Install Node first.")

    # --- Playwright Chromium ---------------------------------------------------
    if not args.skip_playwright and not args.skip_node and (npm or args.install_system):
        pw_bin = local_bin("playwright") or (LOCAL_DIR / "node_modules" / ".bin" /
                                             ("playwright.cmd" if IS_WINDOWS else "playwright"))
        steps.append(_step(
            "playwright-chromium", "Install Playwright Chromium into .local/ms-playwright",
            [str(pw_bin), "install", "chromium"],
            env={"PLAYWRIGHT_BROWSERS_PATH": str(PLAYWRIGHT_BROWSERS)},
        ))

    # --- Natural Earth data ------------------------------------------------------
    if status.get("natural-earth-admin1") != "ok":
        steps.append(_step(
            "natural-earth-data", "Rebuild Natural Earth Admin-1 US states data (download ~39 MB)",
            [sys.executable, str(DATA_DIR / "build_us_states.py")],
        ))
    else:
        notes.append("Natural Earth Admin-1 data present, checksum OK - no download needed.")

    return steps, notes


def execute(steps):
    results = []
    for step in steps:
        print(f"\n>>> [{step['id']}] {step['title']}")
        if step["id"] == "npm-package-json":
            LOCAL_DIR.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(SCRIPTS_DIR / "package.json", LOCAL_DIR / "package.json")
            print(f"    wrote {LOCAL_DIR / 'package.json'}")
            results.append({**step, "returncode": 0})
            continue
        cmd = step["command"]
        print("    " + (cmd if isinstance(cmd, str) else " ".join(cmd)))
        env = {**os.environ, **step["env"]}
        proc = subprocess.run(cmd, shell=isinstance(cmd, str),
                              cwd=step["cwd"] or SKILL_ROOT, env=env)
        results.append({**step, "returncode": proc.returncode})
        if proc.returncode != 0:
            print(f"    FAILED (exit {proc.returncode}); stopping. "
                  "Fix the error above and re-run bootstrap (it is idempotent).")
            break
    return results


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dry-run", action="store_true",
                    help="print the plan and exit without changing anything")
    ap.add_argument("--install-system", action="store_true",
                    help="allow installing missing ffmpeg/Node via winget/brew/apt-get")
    ap.add_argument("--with-whisper", action="store_true",
                    help="also install faster-whisper (heavy, ASR only)")
    ap.add_argument("--skip-python", action="store_true")
    ap.add_argument("--skip-node", action="store_true")
    ap.add_argument("--skip-playwright", action="store_true")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    args = ap.parse_args(argv)

    steps, notes = build_plan(args)

    if args.dry_run:
        if args.json:
            print(json.dumps({"dry_run": True, "os": OS_NAME,
                              "skill_root": str(SKILL_ROOT),
                              "steps": steps, "notes": notes},
                             indent=2, ensure_ascii=False))
        else:
            print(f"Bootstrap plan (dry-run, nothing will change) - {OS_NAME}")
            print(f"Skill folder: {SKILL_ROOT}")
            for i, step in enumerate(steps, 1):
                cmd = step["command"]
                print(f"{i}. [{step['id']}] {step['title']}")
                print("   " + (cmd if isinstance(cmd, str) else " ".join(cmd)))
                if step["env"]:
                    print("   env: " + ", ".join(f"{k}={v}" for k, v in step["env"].items()))
                if step["note"]:
                    print("   note: " + step["note"])
            for note in notes:
                print("NOTE: " + note)
            print("\nRun without --dry-run to execute.")
        return 0

    for note in notes:
        print("NOTE: " + note)
    results = execute(steps)
    failed = [r for r in results if r["returncode"] != 0]

    checks, summary = run_checks()
    if args.json:
        print(json.dumps({"steps": results, "summary": summary, "checks": checks},
                         indent=2, ensure_ascii=False))
    else:
        print("\n--- Gate 0 after bootstrap ---")
        for check in checks:
            mark = {"ok": "OK  ", "missing": "MISS", "warn": "WARN"}[check["status"]]
            print(f"[{mark}] {check['label']}" + (f" - {check['detail']}" if check["detail"] else ""))
        print("\nREADY" if summary["ok"] and not failed else
              "\nNOT READY: missing " + ", ".join(summary["required_missing"]))
    return 0 if summary["ok"] and not failed else 1


if __name__ == "__main__":
    sys.exit(main())
