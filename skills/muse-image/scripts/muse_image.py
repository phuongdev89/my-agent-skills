#!/usr/bin/env python3
"""Generate/edit images using the synchronous Muse Relay v1 API."""
import argparse
import base64
import sys
from pathlib import Path
from relay_common import choose_model, download, load_config, multipart, prompt_text, request

SIZES = ("1024x1024", "1024x1792", "1792x1024", "1024x1536")


def parser():
    root = argparse.ArgumentParser(description=__doc__)
    sub = root.add_subparsers(dest="operation", required=True)
    sub.add_parser("models")
    for operation in ("generate", "edit"):
        cmd = sub.add_parser(operation)
        cmd.add_argument("--prompt", required=True)
        cmd.add_argument("--model")
        cmd.add_argument("--size", choices=SIZES, default="1024x1024")
        cmd.add_argument("--response-format", choices=("url", "b64_json"), default="url")
        cmd.add_argument("--n", type=int, choices=range(1, 5), default=1)
        cmd.add_argument("--output", "-o", type=Path, required=True)
        if operation == "edit":
            cmd.add_argument("--image", type=Path, required=True)
    return root


def save_result(cfg, data, output):
    items = data.get("data")
    if not isinstance(items, list) or not items:
        raise ValueError("Response không có ảnh trong data[]")
    for index, item in enumerate(items, 1):
        target = output if len(items) == 1 else output.with_name(f"{output.stem}_{index}{output.suffix}")
        if item.get("b64_json"):
            content = base64.b64decode(item["b64_json"], validate=True)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
            print(f"Đã lưu: {target.resolve()} ({len(content)} bytes)")
        elif item.get("url"):
            download(cfg, item["url"], target)
        else:
            raise ValueError("Ảnh không có url/b64_json")
    if data.get("notes"):
        print(f"Ghi chú relay: {data['notes']}", file=sys.stderr)


def main():
    args = parser().parse_args()
    try:
        cfg = load_config("image")
        if args.operation == "models":
            import json
            print(json.dumps(request(cfg, "/models"), ensure_ascii=False, indent=2))
            return 0
        payload = {"model": choose_model(cfg, args.model), "prompt": prompt_text(args.prompt), "size": args.size, "n": args.n, "response_format": args.response_format}
        if args.operation == "generate":
            data = request(cfg, "/images/generations", payload)
        else:
            body, mime = multipart(payload, [("image", args.image, {".png", ".jpg", ".jpeg", ".webp"}, 10 * 1024 * 1024)])
            data = request(cfg, "/images/edits", body=body, content_type=mime)
        save_result(cfg, data, args.output)
        return 0
    except (ValueError, OSError, RuntimeError) as exc:
        print(f"Lỗi: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
