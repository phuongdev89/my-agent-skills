---
name: capsule-cinema
description: Plan, generate, revise, assemble, and quality-check local AI short videos with reusable Capsule Cinema recipes. Use when the user asks to make a video, design a storyboard, generate scenes, voiceover, subtitles or BGM, reproduce a reference-video workflow, repair a failed scene, review a release, or create, update, package, install, and reuse a video capsule.
---

# Capsule Cinema (Wrapper — Checkout từ Repo Gốc)

Skill này chỉ lưu quy tắc điều phối; **toàn bộ mã nguồn, script, recipes và capsules** được lấy trực tiếp từ repo gốc:
- **Repo gốc:** `https://github.com/videomd/videomd`

---

## 1. Quy Chuẩn Bắt Buộc Về Thư Mục Phiên Làm Việc (`.scratch/`)

> [!IMPORTANT]
> **QUY TẮC CÔ LẬP DỮ LIỆU & BẢO VỆ MÃ NGUỒN**:
> Tuyệt đối **KHÔNG** lưu storyboard, media sinh ra, `work/`, `edit_plan.json`, script tạm hay file xuất trực tiếp ra thư mục gốc repo (`cwd`). Mọi tài nguyên vào/ra của phiên làm việc phải được cô lập trong `./.scratch/`.

- **Thư mục gốc:** `./.scratch/`
- **Cú pháp đặt tên:** `./.scratch/yyyy-mm-dd_capsule-cinema_công-việc-viết-không-dấu`
  - Ví dụ: `./.scratch/2026-09-22_capsule-cinema_video-review-san-pham`
- **Cấu trúc thư mục con bắt buộc:**
  - `input/`: Chứa brief, ảnh/video tham chiếu, tài liệu nguồn.
  - `output/`: Chứa storyboard, `work/`, video thành phẩm và báo cáo release.
  - `scripts/`: Chứa script phụ trợ riêng cho phiên làm việc.
  - `temp/`: Chứa file trung gian, frame tạm, log debug, hoặc bản checkout runtime tạm nếu không cài global.

---

## 2. Tự động Checkout / Cài đặt từ Repo Gốc

Trước khi thực thi, kiểm tra xem runtime của `capsule-cinema` (`videomd/videomd`) đã có trên máy hay chưa:

1. **Cách 1 — Cài bằng Skills CLI (khuyên dùng nếu muốn dùng lâu dài):**
   ```bash
   npx skills add https://github.com/videomd/videomd -g
   ```
2. **Cách 2 — Checkout trực tiếp mã nguồn từ repo gốc vào thư mục làm việc/runtime:**
   ```bash
   git clone --depth 1 https://github.com/videomd/videomd "$SESSION_DIR/temp/videomd"
   ```
   Sau khi clone, cài phụ thuộc và chạy từ thư mục vừa checkout:
   ```bash
   python3.12 --version
   python3.12 -m pip install -r "$SESSION_DIR/temp/videomd/lib/requirements.txt"
   ```
3. Đọc `SKILL.md` và `references/production-guide.md` trong bản vừa checkout từ `videomd/videomd` để thực hiện đúng quy trình từng giai đoạn (storyboard -> duyệt hướng -> scene mẫu -> batch media -> edit plan -> render -> QA), nhưng **toàn bộ đầu vào/ra vẫn phải ghi vào `$SESSION_DIR/input` và `$SESSION_DIR/output`**.

---

## 3. Bước Tiếp Theo Sau Khi Hoàn Tất

Sau khi `capsule-cinema` hoàn tất kế hoạch/storyboard hoặc gói sản xuất, **luôn gợi ý người dùng chạy tiếp skill `capsule-prompt-crew`** (`/capsule-prompt-crew`) để:
- Chọn model video AI mục tiêu (Muse Video, Google Flow / Veo 3.1, Seedance 2.0/2.5, Kling 3.0/4.0, MiniMax H3...) và KOC/nhân vật tham chiếu từ `profile.json`.
- Điều phối đội ngũ Multi-Agent tạo trọn bộ **First Frame Prompt**, **Last Frame Prompt**, và **Video Prompt** cho từng shot kèm kiểm định QA độc lập.
