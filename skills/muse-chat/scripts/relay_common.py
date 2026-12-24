"""Muse Relay v1 helpers; bundled with each skill for standalone installation."""
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")


def project_root():
    cwd = Path.cwd().resolve()
    for directory in (cwd, *cwd.parents):
        if (directory / ".git").exists():
            return directory
    return cwd


def config_path():
    return project_root() / ".muse" / "config.json"


def read_config():
    try:
        value = json.loads(config_path().read_text(encoding="utf-8-sig"))
        if not isinstance(value, dict):
            raise ValueError("Config phải là JSON object")
        return value
    except FileNotFoundError:
        return {}


def save_config(value):
    config_path().parent.mkdir(parents=True, exist_ok=True)
    config_path().write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def normalize_endpoint(value):
    value = value.strip().rstrip("/")
    if value.endswith("/chat/completions"):
        value = value[:-len("/chat/completions")]
    parsed = urllib.parse.urlsplit(value)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc or parsed.query or parsed.fragment:
        raise ValueError("Endpoint phải là URL http(s) không có query/fragment")
    return value if value.endswith("/v1") else value + "/v1"


def load_config(kind):
    values = {}
    for path in (Path.cwd() / ".env", Path(__file__).resolve().parents[3] / ".env"):
        if path.is_file():
            for line in path.read_text(encoding="utf-8-sig").splitlines():
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, value = line.split("=", 1)
                    values.setdefault(key.strip(), value.strip().strip("\"'"))
    values.update({k: v for k, v in os.environ.items() if v})
    cfg = read_config()
    prefix = "MUSEAI_" + kind.upper() + "_"
    for field, variable in (("endpoint", "ENDPOINT_URL"), ("api_key", "API_KEY")):
        cfg[field] = cfg.get(field) or values.get("MUSE_" + variable)
    cfg["model"] = cfg.get(kind + "_model") or values.get("MUSE_" + kind.upper() + "_MODEL") or values.get(prefix + "MODEL")
    cfg["timeout"] = int(values.get(prefix + "TIMEOUT", "900" if kind == "video" else "360"))
    cfg["poll_interval"] = float(values.get(prefix + "POLL_INTERVAL", "5"))
    if cfg["timeout"] <= 0 or cfg["poll_interval"] <= 0:
        raise ValueError("Timeout và poll interval phải lớn hơn 0")
    if not cfg.get("endpoint") or not cfg.get("api_key"):
        raise ValueError("Thiếu endpoint/API key: .muse/config.json → MUSE_ENDPOINT_URL/MUSE_API_KEY → .env")
    cfg["endpoint"] = normalize_endpoint(cfg["endpoint"])
    return cfg


def request(cfg, path, payload=None, method=None, body=None, content_type=None, idempotency_key=None):
    headers = {"Authorization": "Bearer " + cfg["api_key"], "Accept": "application/json"}
    if idempotency_key is not None:
        if not 1 <= len(idempotency_key) <= 100 or any(ord(c) < 33 or ord(c) > 126 for c in idempotency_key):
            raise ValueError("Idempotency-Key phải có 1–100 ký tự ASCII hiển thị")
        headers["Idempotency-Key"] = idempotency_key
    if payload is not None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        content_type = "application/json"
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(cfg["endpoint"] + path, data=body, headers=headers, method=method or ("POST" if body is not None else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=cfg["timeout"]) as response:
            value = json.load(response)
    except urllib.error.HTTPError as exc:
        try:
            error = json.loads(exc.read()).get("error", {})
            message = str(error.get("message", "Request failed"))
            code = str(error.get("code", ""))
        except (ValueError, AttributeError):
            message, code = "Response lỗi không phải JSON", ""
        retry = exc.headers.get("Retry-After")
        detail = f"; Retry-After={retry}" if retry else ""
        raise RuntimeError(f"HTTP {exc.code} {code}: {message}{detail}".replace(cfg["api_key"], "[REDACTED]")) from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Không kết nối được Muse Relay: {exc.reason}") from None
    if not isinstance(value, dict):
        raise ValueError("Response phải là JSON object")
    return value


def choose_model(cfg, override=None):
    model = override or cfg.get("model")
    if not model:
        raise ValueError("Chưa chọn model: chạy models rồi dùng --model hoặc lưu chat_model/image_model/video_model")
    return model


def prompt_text(value):
    if not value or not value.strip():
        raise ValueError("Prompt không được rỗng")
    return value


def multipart(fields, files):
    boundary = "----MuseRelay" + os.urandom(16).hex()
    parts = []
    for name, value in fields.items():
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode())
    for name, path, extensions, limit in files:
        path = Path(path)
        if path.suffix.lower() not in extensions or not path.is_file() or path.stat().st_size > limit:
            raise ValueError(f"File không hợp lệ hoặc quá lớn: {path}")
        filename = path.name.replace('"', '_').replace("\r", "_").replace("\n", "_")
        mime = mimetypes.guess_type(filename)[0] or "application/octet-stream"
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; filename="{filename}"\r\nContent-Type: {mime}\r\n\r\n'.encode() + path.read_bytes() + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), "multipart/form-data; boundary=" + boundary


def download(cfg, url, output):
    # Signed Gateway URLs already authorize the download; never forward API keys.
    url = urllib.parse.urljoin(cfg["endpoint"] + "/", url)
    if urllib.parse.urlsplit(url).scheme not in {"http", "https"}:
        raise ValueError("Media URL phải dùng http(s)")
    with urllib.request.urlopen(url, timeout=cfg["timeout"]) as response:
        data = response.read()
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(data)
    print(f"Đã lưu: {output.resolve()} ({len(data)} bytes)")
