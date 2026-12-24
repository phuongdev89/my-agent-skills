---
name: muse-chat
description: Chat văn bản qua Relay Muse4AI (m4a), model từ account discovery; lưu transcript và Idempotency-Key để retry có kiểm soát.
---

# Muse Chat — Muse4AI (m4a)

Áp dụng API tại http://192.168.10.132:55000/v1/openapi.json?transport=m4a. Tài liệu chỉ công bố GET /models và POST /chat/completions, với base /v1 hoặc /api/v1. Query transport=m4a là bộ chọn tài liệu; không tự thêm vào request. Cần workspace Muse4AI đã kết nối và Relay Bearer API key.

## Cấu hình

Endpoint/key dùng chung với image/video, đọc từng trường theo thứ tự:

1. `endpoint`, `api_key` trong `<project>/.muse/config.json`.
2. `MUSE_ENDPOINT_URL`, `MUSE_API_KEY` trong môi trường hoặc `.env`.

Không đọc các trường hoặc biến endpoint/key riêng cho chat.

Với cùng tên biến, môi trường thắng `.env`. Đọc `.env` tại thư mục chạy trước, rồi thư mục chứa các skill. Model: `--model` → config `chat_model` → `MUSE_CHAT_MODEL` → `MUSEAI_CHAT_MODEL`. Không có model thì dừng, không chọn ngẫu nhiên. Chạy `models` để chọn ID từ các account Muse4AI khả dụng. Timeout: `MUSEAI_CHAT_TIMEOUT`, mặc định 360 giây.

```powershell
python <skill>/scripts/muse_chat.py config set --endpoint http://192.168.10.132:55000/v1 --chat-model <model-id>
python <skill>/scripts/muse_chat.py config show
python <skill>/scripts/muse_chat.py models
python <skill>/scripts/muse_chat.py ask --text "Xin chào" --model <model-id>
python <skill>/scripts/muse_chat.py ask --file prompt.txt --topic y-tuong
```

`config set --endpoint` ghi `endpoint` dùng chung. Key lấy từ biến môi trường `MUSE_API_KEY` (có thể chỉ định tên biến qua `--api-key-env`), lưu vào `api_key` dùng chung; không truyền key trực tiếp trong lệnh. config show che key. Đảm bảo `.muse/` và `.env` được gitignore. Không in key ra log/hội thoại.

## Request và kết quả

Gửi `model`, `messages`, `stream:false` tới POST /chat/completions. API hỗ trợ role system/developer/user/assistant, content dạng chuỗi hoặc mảng text; CLI hiện gửi một tin user dạng chuỗi. Tài liệu không đặt giới hạn 4000 ký tự nên CLI chỉ kiểm tra prompt không rỗng. API cũng hỗ trợ SSE khi stream:true; CLI dùng JSON thường.

Không có endpoint conversation trong tài liệu m4a. Không đọc conversation_id/thread cũ, không tạo thread server; mỗi ask là request độc lập. `--new-thread` giữ làm alias tương thích nhưng không đổi hành vi. Muốn hội thoại nhiều lượt cần gửi messages lịch sử qua API; CLI hiện chưa quản lý lịch sử tự động.

Mỗi ask tạo UUID làm header Idempotency-Key hoặc nhận `--idempotency-key` (CLI giới hạn 1–100 ký tự ASCII hiển thị). Lưu endpoint, payload và key trước khi gửi vào `.scratch/muse/<topic>/msg_NN.json`; in key để giữ lại nếu timeout. Chỉ tái sử dụng key với cùng Relay API key và request giống hệt. CLI không tự retry; khi retry dùng lại model, nội dung và Idempotency-Key cũ. Lưu response JSON và reply TXT; `--out` lưu thêm bản TXT. Lỗi/timeout không phải đã có reply. HTTP 429 hiển thị Retry-After nếu có; giữ xác minh TLS khi dùng HTTPS.
