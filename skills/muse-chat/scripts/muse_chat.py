#!/usr/bin/env python3
"""Text chat through the Muse4AI (m4a) Relay API."""
import argparse
import json
import os
import sys
import uuid
from relay_common import (choose_model, config_path, load_config, normalize_endpoint,
                          project_root, prompt_text, read_config, request, save_config)


def parser():
    root = argparse.ArgumentParser(description=__doc__)
    sub = root.add_subparsers(dest="operation", required=True)
    config = sub.add_parser("config").add_subparsers(dest="action", required=True)
    config.add_parser("show")
    setting = config.add_parser("set")
    setting.add_argument("--endpoint")
    setting.add_argument("--api-key-env", default="MUSE_API_KEY", help="Tên biến chứa key, không truyền key trên command line")
    for field in ("chat-model",):
        setting.add_argument("--" + field)
    sub.add_parser("models")
    ask = sub.add_parser("ask")
    content = ask.add_mutually_exclusive_group(required=True)
    content.add_argument("--text")
    content.add_argument("--file")
    ask.add_argument("--model")
    ask.add_argument("--idempotency-key", help="Dùng lại cùng key và request khi retry")
    ask.add_argument("--new-thread", action="store_true", help="Alias tương thích: mỗi ask là request độc lập")
    ask.add_argument("--topic", default="chat")
    ask.add_argument("--out")
    ask.add_argument("--timeout", type=int)
    return root


def main():
    args = parser().parse_args()
    try:
        if args.operation == "config" and args.action == "set":
            cfg = read_config()
            if args.endpoint:
                cfg["endpoint"] = normalize_endpoint(args.endpoint)
            if os.getenv(args.api_key_env):
                cfg["api_key"] = os.environ[args.api_key_env]
            for field in ("chat_model",):
                if getattr(args, field):
                    cfg[field] = getattr(args, field)
            save_config(cfg)
            print(f"Đã lưu {config_path()} (key được ẩn)")
            return 0
        cfg = load_config("chat")
        if args.operation == "config":
            print(json.dumps({k: cfg.get(k) for k in ("endpoint", "model")}, ensure_ascii=False, indent=2))
            print(f"Config: {config_path()}; API key: [REDACTED]")
        elif args.operation == "models":
            print(json.dumps(request(cfg, "/models"), ensure_ascii=False, indent=2))
        else:
            from pathlib import Path
            text = prompt_text(Path(args.file).read_text(encoding="utf-8-sig") if args.file else args.text)
            if args.timeout is not None:
                if args.timeout <= 0:
                    raise ValueError("Timeout phải lớn hơn 0")
                cfg["timeout"] = args.timeout
            path = "/chat/completions"
            payload = {"model": choose_model(cfg, args.model), "stream": False, "messages": [{"role": "user", "content": text}]}
            idempotency_key = args.idempotency_key or str(uuid.uuid4())
            if not 1 <= len(idempotency_key) <= 100 or any(ord(c) < 33 or ord(c) > 126 for c in idempotency_key):
                raise ValueError("Idempotency-Key phải có 1–100 ký tự ASCII hiển thị")
            # Save request before sending: timeouts must not cause automatic resubmission.
            directory = project_root() / ".scratch" / "muse" / args.topic
            if not directory.resolve().is_relative_to((project_root() / ".scratch" / "muse").resolve()):
                raise ValueError("Topic phải nằm trong thư mục transcript")
            directory.mkdir(parents=True, exist_ok=True)
            index = 1
            while (directory / f"msg_{index:02d}.json").exists():
                index += 1
            (directory / f"msg_{index:02d}.json").write_text(json.dumps({"endpoint": cfg["endpoint"], "path": path, "idempotency_key": idempotency_key, "payload": payload}, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"Idempotency-Key: {idempotency_key}", file=sys.stderr)
            result = request(cfg, path, payload, idempotency_key=idempotency_key)
            (directory / f"reply_{index:02d}.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
            reply = result["choices"][0]["message"]["content"]
            if not isinstance(reply, str) or not reply.strip():
                raise ValueError("Reply không có nội dung văn bản")
            (directory / f"reply_{index:02d}.txt").write_text(reply, encoding="utf-8")
            if args.out:
                Path(args.out).write_text(reply, encoding="utf-8")
            print(reply)
            print(f"Transcript: {directory.resolve()}")
        return 0
    except (ValueError, OSError, RuntimeError, KeyError, IndexError) as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
