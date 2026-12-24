---
name: muse-video
description: Tạo hoặc chỉnh video qua Muse Relay v1; async generations/edits, poll trạng thái và tải toàn bộ result.urls.
---

# Muse Video — Relay v1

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
python <skill>/scripts/muse_video.py models
python <skill>/scripts/muse_video.py create --model <slug> --prompt "Sóng biển lúc hoàng hôn" --seconds 8 --size 1280x720 --output sea.mp4
python <skill>/scripts/muse_video.py edit --model <slug> --video input.mp4 --prompt "Đổi ánh sáng sang hoàng hôn" --output edited.mp4
python <skill>/scripts/muse_video.py status <task-id> --output recovered.mp4
```

Tạo: JSON `POST /v1/videos/generations`. Chỉnh: multipart `POST /v1/videos/edits`, lặp `--video` tối đa 2 lần; mp4/mov/webm/m4v, mỗi file tối đa 50 MB. Schema generate không hỗ trợ ảnh first-frame, nên không có `--image`.

`--seconds` 5–10 (mặc định 8); `--duration` giữ làm alias nhưng gửi trường `seconds`. `--size` 720x1280 hoặc 1280x720. `--poll-interval` phải dương.

Cả hai trả 202 và task id, lưu ngay `<output>.task.json` trước khi poll `GET /v1/videos/generations/{id}`. Trạng thái queued/processing/done/failed. Khi done tải toàn bộ `result.urls[]`, nhiều video thêm hậu tố `_1`, `_2`. Task có thể hết hạn sau 30 phút. Timeout: giữ task ID, dùng status để lấy lại; không tạo task mới. status chỉ kiểm tra một lần; nếu chưa done thì báo đúng trạng thái, chưa có video.
