#!/usr/bin/env python3
"""Gate 0 doctor for lam-video-danh-nhan: check the portable environment.

Read-only: never installs or writes anything. Windows/macOS/Linux.

Usage:
  python scripts/doctor.py            # human report (same as --check)
  python scripts/doctor.py --check    # explicit check; exit 1 if anything required is missing
  python scripts/doctor.py --json     # machine-readable report
  python scripts/doctor.py --strict   # optional items (faster-whisper, .venv) also fail the check
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate0_common import run_checks  # noqa: E402

ICONS = {"ok": "OK  ", "missing": "MISS", "warn": "WARN"}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true",
                    help="check only (default behaviour); exit 1 when required items are missing")
    ap.add_argument("--json", action="store_true", help="print JSON instead of human report")
    ap.add_argument("--strict", action="store_true",
                    help="treat optional warnings as failures")
    args = ap.parse_args(argv)

    checks, summary = run_checks()
    failed = bool(summary["required_missing"]) or (args.strict and bool(summary["warnings"]))

    if args.json:
        print(json.dumps({"summary": summary, "checks": checks},
                         indent=2, ensure_ascii=False))
    else:
        print(f"Gate 0 doctor - {summary['os']} - skill: {summary['skill_root']}")
        for check in checks:
            line = f"[{ICONS[check['status']]}] {check['label']}"
            if check["detail"]:
                line += f" - {check['detail']}"
            print(line)
            if check["status"] != "ok" and check["fix"]:
                print(f"       fix: {check['fix']}")
        if summary["ok"] and not (args.strict and summary["warnings"]):
            print("\nREADY: all required Gate 0 items are present.")
            if summary["warnings"]:
                print("Optional warnings: " + ", ".join(summary["warnings"]))
        else:
            print("\nNOT READY: missing " + ", ".join(summary["required_missing"] or summary["warnings"]))
            print("Run: python scripts/bootstrap.py   (add --install-system only if you "
                  "want it to install ffmpeg/Node via winget/brew/apt)")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
