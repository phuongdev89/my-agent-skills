#!/usr/bin/env python3
"""Create/edit asynchronous videos through Muse Relay v1."""
import argparse
import json
import sys
import time
from pathlib import Path
from urllib.parse import quote
from relay_common import choose_model, download, load_config, multipart, prompt_text, request


def parser():
    root = argparse.ArgumentParser(description=__doc__)
    sub = root.add_subparsers(dest="operation", required=True)
    sub.add_parser("models")
    for operation in ("create", "edit"):
        cmd = sub.add_parser(operation)
        cmd.add_argument("--prompt", required=True)
        cmd.add_argument("--model")
        cmd.add_argument("--seconds", "--duration", dest="seconds", type=int, choices=range(5, 11), default=8)
        cmd.add_argument("--size", choices=("720x1280", "1280x720"), default="720x1280")
        cmd.add_argument("--poll-interval", type=float)
        cmd.add_argument("--output", "-o", required=True, type=Path)
        if operation == "edit":
            cmd.add_argument("--video", required=True, action="append", type=Path)
    status = sub.add_parser("status")
    status.add_argument("task_id")
    status.add_argument("--output", "-o", type=Path)
    return root


def task_status(cfg, task_id):
    return request(cfg, "/videos/generations/" + quote(task_id, safe=""))


def poll_task(cfg, data, interval):
    task_id = data.get("id")
    if not task_id:
        raise ValueError("Response thiếu task id")
    print(f"Task: {task_id}; lấy lại bằng status {task_id}", file=sys.stderr)
    deadline = time.monotonic() + cfg["timeout"]
    while True:
        if data.get("id") != task_id:
            raise ValueError("Response trả sai task id")
        status = data.get("status")
        if status == "done":
            return data["result"]
        if status == "failed":
            raise RuntimeError(f"Task {task_id}: {data.get('error')}")
        if status not in {"queued", "processing"}:
            raise ValueError(f"Trạng thái task không hợp lệ: {status}")
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise RuntimeError(f"Timeout task {task_id}; dùng status để lấy lại, không tạo lại")
        time.sleep(min(interval, remaining))
        data = task_status(cfg, task_id)


def download_result(cfg, result, output):
    urls = result.get("urls") if isinstance(result, dict) else None
    if not isinstance(urls, list) or not urls:
        raise ValueError("Kết quả thiếu result.urls[]")
    for index, url in enumerate(urls, 1):
        target = output if len(urls) == 1 else output.with_name(f"{output.stem}_{index}{output.suffix}")
        download(cfg, url, target)


def main():
    args = parser().parse_args()
    try:
        cfg = load_config("video")
        if args.operation == "models":
            print(json.dumps(request(cfg, "/models"), ensure_ascii=False, indent=2))
        elif args.operation == "status":
            data = task_status(cfg, args.task_id)
            if data.get("id") != args.task_id:
                raise ValueError("Response trả sai task id")
            print(json.dumps(data, ensure_ascii=False, indent=2))
            if data.get("status") == "failed":
                raise RuntimeError(str(data.get("error")))
            if data.get("status") == "done" and args.output:
                download_result(cfg, data.get("result"), args.output)
        else:
            interval = args.poll_interval if args.poll_interval is not None else cfg["poll_interval"]
            if interval <= 0:
                raise ValueError("Poll interval phải lớn hơn 0")
            payload = {"model": choose_model(cfg, args.model), "prompt": prompt_text(args.prompt), "seconds": args.seconds, "size": args.size}
            if args.operation == "create":
                data = request(cfg, "/videos/generations", payload)
            else:
                if len(args.video) > 2:
                    raise ValueError("Tối đa 2 video tham chiếu")
                body, mime = multipart(payload, [("video", p, {".mp4", ".mov", ".webm", ".m4v"}, 50 * 1024 * 1024) for p in args.video])
                data = request(cfg, "/videos/edits", body=body, content_type=mime)
            # Persist queued job before polling so interruption does not lose its ID.
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.with_suffix(args.output.suffix + ".task.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
            download_result(cfg, poll_task(cfg, data, interval), args.output)
        return 0
    except (ValueError, OSError, RuntimeError, KeyError) as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
