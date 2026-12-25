# Chuẩn Skill danh nhân v2 — kiến trúc và năm cổng QA

Skill là **bộ Design & Coding Rules + mẫu code tham chiếu + hợp đồng dữ liệu + validator** cho Agent. Không phải phần mềm one-click: cái có sẵn thì dùng lại; cái thiếu thì Agent tự tạo đúng hợp đồng, đưa asset tái sử dụng vào thư viện chung và để validator/QA bắt lỗi.

## Bốn lớp

1. `SKILL.md` — workflow và luật cứng.
2. `references/` — quy tắc thiết kế/code chi tiết.
3. `examples/newton-v2/` — golden example đã QA độc lập PASS.
4. `kit/tools/` — chỉ tự động hóa phần máy móc: voice timing, validator, asset audit, mix stem, QA, render.

## Năm cổng, không nhảy cổng

### 1. Spec/Fact
Đầu vào bắt buộc: `episode_spec.json` + 01/02/02-trơn/03/05. Kiểm schema, nguồn, `fact_tier`, cast/era, thumbnail, Short hooks. Chạy `validate_episode.py` (phần spec) và `asset_audit.py` sơ bộ. Thiếu nguồn/danh từ/asset_id là dừng sửa spec, không code cảnh đoán.

### 2. Voice Freeze
`kit/tools/build_voice.py` render theo segment/câu, áp `pause_after_ms`, xuất word boundary thật, timeline, SRT, pronunciation report và `voice_hash`. Kiểm phát âm bằng ASR nếu có công cụ; nếu chưa kiểm phải ghi **NOT CHECKED**, không bịa PASS. Đóng băng voice trước biên đạo. Đổi một chữ/pause/giọng/tốc độ sau đó = voice mới + hash mới + retime + validate lại.

### 3. Asset/Storyboard
Chạy `asset_audit.py`: đối chiếu `visual_requirements` với `kit/packs/danhnhan/asset_catalog.json`, báo asset có sẵn/thiếu/forbidden substitute. Tối đa **12 asset family mới/tập**; biến thể màu/kích thước không tính family mới. Agent code asset thiếu vào `kit/packs/danhnhan/assets.js` (hoặc module dùng chung phù hợp), cập nhật catalog, render contact sheet asset/nhân vật mới để soi từng ô. Viết `story/shots.json` schema v2, chạy `validate_episode.py`: trigger đúng segment/occurrence/word boundary, prop coverage, beat density, action registry, voice_hash, safe-zone/clearance.

### 4. Preview 60–90 giây
Render thật đoạn mở đầu 60–90 giây (Short: toàn bộ nếu ngắn hơn), không chỉ sheet. Chạy `qa_final.py`: pixel diff/static longest, silence, LUFS/TP, resolution/bitrate; mở contact sheet/frame bằng vision; nghe voice/SFX. **PASS mới code/render full.** FAIL thì sửa spec/asset/cảnh/âm thanh ở cổng tương ứng, không vá bằng zoompan/crop động trên hình tĩnh.

### 5. Full/Publish
Render full 1920×1080, mix stem bằng `mix_stems.py`, QA toàn tập, thumbnail kiểm 168×94 + 320×180, publish package gồm MP4 1080p, SRT, chapters, tags, 2–3 Short hooks. Dừng ở gói publish trừ khi người dùng giao đăng riêng.

## Chuẩn đã chứng minh ở Newton 74s v2

26 beat/74,79s; trigger khớp word boundary thật; pause nhấn 0,70s; BGM −20dB dưới voice, ducking khoảng 2,3dB; final −14,0 LUFS; đoạn gần tĩnh dài nhất 0,25–0,33s theo hai phép đo độc lập. Ba polish bắt buộc áp từ đầu: cổ áo dưới cằm, tay phụ không che mặt, kính lúp/label không đè chữ/tóc.
