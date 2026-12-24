---
name: muse-image
description: Sinh và chỉnh sửa ảnh qua Muse Relay v1; generate JSON, edit multipart, kết quả đồng bộ URL hoặc base64.
---

# Muse Image — Relay v1

## Cấu hình dùng chung

Đọc từng trường theo thứ tự: `<project>/.muse/config.json` → biến môi trường → `.env` ở thư mục chạy hoặc thư mục chứa các skill. Project là thư mục `.git` gần nhất đi ngược từ thư mục chạy; không có `.git` thì dùng thư mục chạy.

- `endpoint`: `MUSE_ENDPOINT_URL`, ví dụ `https://muse-relay.lephuong.org/v1`. Chấp nhận URL host, `/v1`, `/api/v1` hoặc URL chat đầy đủ.
- `api_key`: `MUSE_API_KEY`, key `sk-relay-…` tạo trong Mission Control → API Keys.
- Model riêng: `chat_model`, `image_model`, `video_model` trong config hoặc `MUSE_CHAT_MODEL`, `MUSE_IMAGE_MODEL`, `MUSE_VIDEO_MODEL`. Cờ `--model` ưu tiên cao nhất.
- Biến `MUSEAI_CHAT_*`, `MUSEAI_IMAGE_*`, `MUSEAI_VIDEO_*` được giữ làm dự phòng cho endpoint/key/model và timeout. Timeout mặc định chat/ảnh 360 giây, video 900 giây; video poll mặc định 5 giây.
- Không tự mặc định model `muse-chat/image/video`. Chạy `models` để đọc `GET /v1/models`, chọn slug Muse thực sự có capability chat/image/video phù hợp; danh sách models không tự chứng minh capability.
- Không gửi `X-Account-ID`, không dùng `account_id` hoặc thread muse.ai từ gateway Muse2API cũ.

Dùng `muse_chat.py config set --endpoint https://muse-relay.lephuong.org/v1 --chat-model <slug> --image-model <slug> --video-model <slug>`; key lấy từ biến `MUSE_API_KEY`, không truyền key trực tiếp trong lệnh. `config show` che key. Đảm bảo `.muse/` và `.env` được gitignore trước khi lưu bí mật. Không tự đổi endpoint/key hiện có nếu chưa được yêu cầu.

API reference: https://muse-relay.lephuong.org/v1/openapi.json (Muse Relay API v1, 1.0.0). Dùng thư viện chuẩn Python. Giữ xác minh TLS; nếu chứng chỉ hết hạn, báo lỗi để sửa ở server, không thêm chế độ insecure vào skill.

## Lỗi và nghiệm thu

Prompt 1–4000 ký tự. Chat/ảnh giữ request tối đa 300 giây, có thể trả `504 result_timeout`; không tự gửi lại request tạo nội dung. `429` có `Retry-After`; báo thời gian chờ, không tự retry thao tác tạo. Không áp dụng hướng dẫn phục hồi thread của Muse2API cũ cho Relay. URL kết quả là signed Gateway URL; tải không kèm API key.

Xác nhận output tồn tại, mở và xem ảnh/video trước khi kết luận đạt yêu cầu. Báo endpoint, model, đường dẫn file và sai khác quan sát được; HTTP thành công chưa phải nghiệm thu hình ảnh/video.

## CLI

```powershell
python <skill>/scripts/muse_image.py models
python <skill>/scripts/muse_image.py generate --model <slug> --prompt "Ảnh sản phẩm trên nền trắng" --size 1024x1024 --output output.png
python <skill>/scripts/muse_image.py edit --model <slug> --image source.png --prompt "Đổi áo sang màu xanh, giữ khuôn mặt" --output edited.png
```

`generate`: JSON `POST /v1/images/generations`. `edit`: multipart `POST /v1/images/edits`, một ảnh png/jpg/jpeg/webp tối đa 10 MB. Cả hai đồng bộ, không có cờ async hoặc endpoint poll ảnh trong tài liệu Relay.

`--size`: 1024x1024, 1024x1792, 1792x1024 hoặc 1024x1536; `--n` từ 1–4; `--response-format` là url hoặc b64_json. Lưu toàn bộ data[]; nhiều ảnh thêm hậu tố `_1`, `_2` vào tên output. In `notes` nếu relay chỉ giao được một phần kết quả.

Không gửi mask (Relay luôn trả 400 mask_not_supported), background transparent hoặc ảnh tham chiếu trong generate vì schema không hỗ trợ. Các lệnh extract/try-on/remove/accessory/background cũ đã bỏ: dùng edit một ảnh với prompt khi phù hợp; không giả vờ hỗ trợ ghép nhiều ảnh hoặc mask chính xác. Giữ file gốc, xem ảnh kết quả để xác nhận các chi tiết cần bảo toàn.
