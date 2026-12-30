---
name: rea-video
description: Phân tích và bóc tách ngược cách làm một video tham chiếu (từng shot là thực quay, AI, 3D, 2D, screen recording, motion graphics; lớp phụ đề/nhãn dán/âm thanh; vật liệu thật cần chuẩn bị; và phương án tái tạo/remake). Dùng khi người dùng đưa video mẫu và hỏi video đó làm thế nào, có dùng AI không, dùng asset gì, hoặc muốn làm lại bản tương tự.
---

# rea-video (Wrapper — Checkout từ Repo Gốc)

Skill này chỉ lưu quy tắc điều phối; **toàn bộ mã nguồn, CLI và tài liệu tham chiếu** được lấy trực tiếp từ repo gốc:
- **Repo gốc:** `https://github.com/JuneYaooo/rea-video`

---

## 1. Quy Chuẩn Bắt Buộc Về Thư Mục Phiên Làm Việc (`.scratch/`)

> [!IMPORTANT]
> **QUY TẮC CÔ LẬP DỮ LIỆU & BẢO VỆ MÃ NGUỒN**:
> Tuyệt đối **KHÔNG** lưu video tham chiếu, thư mục `out/ref`, `remake/`, frame trích xuất hoặc script tạm trực tiếp ra thư mục gốc repo (`cwd`). Mọi tài nguyên vào/ra của `rea-video` phải đặt trong thư mục session.

- **Thư mục gốc:** `./.scratch/`
- **Cú pháp đặt tên:** `./.scratch/yyyy-mm-dd_rea-video_công-việc-viết-không-dấu`
  - Ví dụ: `./.scratch/2026-09-22_rea-video_boc-tach-video-tiktok`
- **Cấu trúc phân vùng thư mục con bắt buộc:**
  - `input/`: Chứa video gốc cần phân tích và tài liệu/ảnh tham chiếu.
  - `output/`: Chứa kết quả phân tích (`out/ref`), báo cáo chi tiết, `remake/prompts.json` và bản dựng lại.
  - `scripts/`: Chứa script phụ trợ riêng cho phiên làm việc.
  - `temp/`: Chứa frame trích xuất, audio tách tạm, log VLM/OCR.

---

## 2. Tự động Checkout / Cài đặt từ Repo Gốc

Trước khi thực thi, kiểm tra lệnh `rea-video --help`. Nếu chưa có CLI hoặc chưa có mã nguồn:

1. **Checkout từ repo gốc (vào thư mục setup hoặc `$SESSION_DIR/temp/rea-video`):**
   ```bash
   git config --global --add safe.directory '*'
   git clone --depth 1 https://github.com/JuneYaooo/rea-video "$SESSION_DIR/temp/rea-video"
   ```
   Hoặc cài skill qua Skills CLI:
   ```bash
   npx skills add https://github.com/JuneYaooo/rea-video -g
   ```
2. **Cài đặt phụ thuộc Python** (yêu cầu Python ≥ 3.10 và `ffmpeg`):
   ```bash
   pip install -e "$SESSION_DIR/temp/rea-video[ocr]"
   ```
3. **Kiểm tra lại CLI:** Chạy `rea-video --help` để xác nhận đã sẵn sàng.
4. Đọc `SKILL.md` và `references/` trong bản vừa checkout từ `JuneYaooo/rea-video` để thực hiện phân tích, nhưng **mọi kết quả (`out/ref`, `remake/`, báo cáo) bắt buộc xuất vào `$SESSION_DIR/output/`**.
5. Không gọi các bước sinh video trả phí trước khi người dùng xác nhận.
