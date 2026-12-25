---
name: lam-video-danh-nhan
metadata:
  version: "2.5.2"
description: Dựng video tiểu sử danh nhân thế giới người que (Newton, Curie, Einstein, Leonardo, Edison, Cleopatra...) 100% bằng code từ voice 1 giọng - nhân vật hoạt hình giáo dục da ấm mắt lớn đổi tuổi và trang phục theo từng chặng đời (kidHero, newtonYoung/newtonOld, scholar17, artist, inventor, womanScholar, philosopher, queen, explorer, composer), đạo cụ biểu tượng apple/prism/telescope/book/moon/bulb/coin, bản đồ giấy da, bảng phấn sơ đồ, dòng thời gian; nhạc + SFX tự tạo; video dài 16:9 8-12 phút không phụ đề hoặc Short 9:16 60-90 giây phụ đề 1-3 chữ; thumbnail vẽ bằng code. Dùng khi gọi /lam-video-danh-nhan, nói "dựng video danh nhân", "dựng video Newton/Curie/...", "làm video tiểu sử người que", "làm bản xem trước", "sửa cảnh s0xx", "làm thumbnail".
---

# Dựng video danh nhân người que (pack danhnhan)

Nói chuyện với người dùng bằng **tiếng Việt**, ngắn gọn. Lời đọc, chữ trên hình, phụ đề và thumbnail mặc định **tiếng Anh** (kênh quốc tế); biển năm/địa danh giữ chính tả gốc.

Định vị kênh là **Visual Wikipedia + Editable-First**: Canvas2D diễn họa tình huống động/sơ đồ, đan xen chân dung thật, người liên quan, tư liệu gốc, bản đồ thật, di tích hôm nay và further reading. Sản phẩm bàn giao là bundle phân lớp sửa lẻ được, không chỉ một MP4 đóng kín. Kit kế thừa bộ dựng H2 2D Studio của skill squire, pack đổi tên thành `danhnhan`, thêm preset danh nhân + đạo cụ tiểu sử.

**Tài nguyên trong skill này:**
- `README.md` & `CHANGELOG.md` (tổng quan gói skill, hướng dẫn chuyển giao cho phiên mới, lịch sử thay đổi đến `v2.5.2`); `QUICKSTART.md` (quickstart kỹ thuật tại chỗ).
- `kit/`: `render.mjs`, `engine/`, `packs/danhnhan/` (phong cách + nhân vật + đạo cụ), `packs/doodle/` (bản đồ dùng chung), `tools/`, `audio/`, `projects/newton-mau/` (dự án mẫu Newton đủ loại cảnh + thumbnail mẫu, khớp ví dụ trong `/kich-ban-danh-nhan`).
- `kit/templates/`: mẫu 3 chế độ JSON (`story_action`, `dialogue_scene`, `multi_node_board`) + `chibi-lineless/` (`single_character_rig_10s.html`, `brawl_4_danh_nhan_20s.html` — mẫu SVG + GSAP Chibi Lineless 2D & 4 danh nhân Newton, Lincoln, Napoleon, Hitler).
- `references/visual-wikipedia-editable-v25.md`: blueprint v2.5 — 6 nhóm tư liệu, cầu nối mặt thật ↔ 2D, bundle 4 tầng, đường dẫn tương đối. **Đọc đầu tiên.**
- `references/chibi-lineless-2d.md`: chuẩn thiết kế **Chibi Lineless Flat 2D** (tỷ lệ nét mềm không viền đen, mắt 2 catchlight + mí `<clipPath>`, bàn tay 5 ngón hand-swap, miệng 6 dáng, God Rays/nến/callout tối giản & 4 danh nhân mẫu).
- `references/chuan-v2.md`: kiến trúc Skill + **5 cổng QA bắt buộc**.
- `references/hop-dong-canh.md`: hình học/clearance, 16 action verbs, beat/trigger/âm thanh cứng.
- `references/phong-cach.md`: luật hình của ngách. **Đọc trước khi lên cảnh.**
- `references/mau-canh.md`: mẫu cảnh, preset nhân vật, đạo cụ, thumbnail.
- `references/channel-bible.md`, `references/qa-validator.md`: chuẩn kênh/publish và validator/QA.
- `references/cai-dat.md`, `references/am-thanh.md`, `references/kiem-tra.md`, `references/dung-bang-card.md`: cài đặt, nhạc/SFX, kiểm tra, dựng bằng card.
- `examples/newton-v2/`: golden example 74,79s đã QA PASS (beat sheet, shots v2, contact sheet, code mẫu chú thích).
- `kit/packs/danhnhan/asset_catalog.json` + `assets.js`: thư viện asset đời thường dùng chung; `kit/tools/{build_voice,validate_episode,asset_audit,mix_stems,qa_final}.py`: tool máy móc v2.

## Gate 0 — Portable bootstrap (chạy trước mọi việc, mọi máy/agent)

Skill tự chứa trong thư mục skill, chạy Windows/macOS/Linux, không đường dẫn máy dựng. Trước khi dựng bất cứ thứ gì:

```bash
python scripts/doctor.py --check      # kiểm tra, không ghi gì; thiếu đồ bắt buộc thì exit 1
python scripts/bootstrap.py --dry-run # xem kế hoạch cài, không đổi gì
python scripts/bootstrap.py           # cài cục bộ: .venv + .local (npm/Chromium/fonts/HyperFrames)
python scripts/doctor.py --check      # phải READY mới làm tiếp
```

Doctor kiểm: Python ≥3.10 + packages (edge-tts/Pillow/numpy/soundfile/scipy; faster-whisper optional), ffmpeg/ffprobe, Node ≥18/npm, Playwright+Chromium, HyperFrames CLI, font Fontsource, dữ liệu Natural Earth Admin-1 + checksum. Bootstrap mặc định chỉ ghi trong thư mục skill (`.venv/`, `.local/`), không cài global, không đụng hệ thống; ffmpeg/Node thiếu thì in lệnh winget/brew/apt cụ thể, chỉ tự cài khi có `--install-system`. Chi tiết + exporter HyperFrames root + giới hạn: `references/portable-bootstrap.md`. Mẫu 3 chế độ cảnh: `kit/templates/`.

## Luật vàng
1. **Giữ nguyên lời đọc.** Mỗi cảnh minh hoạ đúng câu đang đọc, nghĩa đen trước. Giai thoại được đính chính trong lời thì hình phải cho thấy đính chính (táo rơi cạnh đầu + biển cấm), không vẽ phiên bản sai như thật.
2. **Dùng cái có sẵn, tự tạo cái thiếu theo hợp đồng.** Ưu tiên template/asset/catalog; cảnh đặc biệt Agent tự code bằng asset dùng chung. Skill không phải one-click. Mọi cảnh khóa trong `story/shots.json` schema v2 với segment/trigger/beat/prop rõ ràng.
3. **Nhân vật chính nhận diện xuyên suốt đời:** 1 dấu hiệu cố định (tóc dài + màu áo) giữ qua mọi tuổi, chỉ đổi preset theo chặng (`kidHero` → trẻ → già). Nhân vật phụ mỗi người 1 màu áo cố định cả video.
4. **Đổi chặng = đổi hình rõ:** năm + nơi hiện trên biển/bảng, trang phục và nền đổi theo thời đại. Khán giả phải biết đang ở năm nào mà không cần nghe.
5. **Vẽ nháp, nhìn, sửa, rồi mới xuất.** Luôn mở ảnh tổng hợp ra xem, kiểm từng khung có chữ/năm.
6. **Năm cổng QA, không nhảy cổng:** (1) Spec/Fact, (2) Voice Freeze + phát âm + `voice_hash`, (3) Asset/Storyboard + validator, (4) Preview 60–90 giây PASS mới code/render full, (5) Full/Publish. Chi tiết `references/chuan-v2.md`.

## Bước 1: Nhận đầu vào
Hỏi **một lần**, bỏ câu đã rõ:
- **Mục:** video dài 16:9 không phụ đề 8–12 phút, hoặc Short 9:16 phụ đề 1–3 chữ IN HOA 60–90 giây.
- **Đầu vào bắt buộc:** `episode_spec.json` + 01/02/02-trơn/03/05 từ `/kich-ban-danh-nhan`. Voice ngoài chỉ là dự phòng và vẫn phải tạo word boundary + `voice_hash` trước biên đạo.
- **Độ phân giải:** 1080p mặc định, 720p nhanh hơn ~2 lần.
- **Nơi dựng bản cuối:** card đồ hoạ máy người dùng hay cloud. Luôn hỏi, xem `references/dung-bang-card.md`.
- **Nhạc:** nhạc tự tạo của pack hoặc file của người dùng; BGM integrated −20±2dB dưới voice, ducking 2–3dB.
- **Tiêu đề:** lấy từ file 05 của kịch bản nếu có.

## Bước 2: Cài hoặc kiểm tra studio
Theo `references/cai-dat.md`:
1. Chép `kit/` vào thư mục làm việc thành `h2-2d-studio/`. Đã có thì chỉ chép đè `engine/ packs/ tools/ audio/*.py render.mjs player.html package.json`, không ghi đè `projects/` của người dùng (trừ `projects/newton-mau`).
2. `npm install`.
3. `python tools/doctor.py`; thiếu nhạc/SFX thì `python audio/build_audio.py`.
4. Tự kiểm bằng `projects/newton-mau`: `node render.mjs --project projects/newton-mau --sheet --scale 0.4 --at 0.8` và `--thumb`, mở ảnh xem nhân vật/đạo cụ có vẽ đúng không trước khi làm dự án thật.

## Bước 3: Dự án, voice, cắt cảnh
```bash
# video dai
python tools/new_project.py --name <slug> --title "<English title>" --pack danhnhan --lang en --style flat
# short
python tools/new_project.py --name <slug> --title "<English title>" --pack danhnhan --lang en --style flat --aspect 9:16 --captions

python tools/build_voice.py --spec projects/<slug>/episode_spec.json --project projects/<slug>
# du phong voice ngoai: prep_voice.py chi dung khi nguoi dung tu thu; sau do van phai khoa voice_hash + word boundary

python tools/draft_shots.py --project projects/<slug> --min 1.4 --max 3.8   # dai
python tools/draft_shots.py --project projects/<slug> --min 0.8 --max 2.6   # short
```
Sau `new_project`: video dài `"captions": false`, Short `true`; `"music": {"enabled": true, "gainDb": -20}`. Cổng Voice Freeze: kiểm `timeline/pronunciation_report.md`; ASR chưa chạy thì ghi NOT CHECKED, nghe mọi tên khó, sửa `tts_text` trong spec rồi render lại trước khi biên đạo. Đóng băng `voice_hash` trong `timeline/voice_manifest.json`.

## Bước 4: Lên hình từng cảnh
Đọc `references/chuan-v2.md`, `references/hop-dong-canh.md`, `references/phong-cach.md`, `references/mau-canh.md`, `episode_spec.json` và file `03-HINH`, rồi chạy Cổng 3 Asset/Storyboard:
1. **Viết `story/bible.md`:** bảng chặng đời (năm, nơi, tuổi, preset nhân vật chính, dấu hiệu nhận diện), nhân vật phụ + màu áo cố định, nền + `time` từng chặng, đạo cụ biểu tượng từng chặng, cảnh sơ đồ/bản đồ cần có, nhạc theo phần + tắt nhạc.
2. **Asset audit trước:** `python tools/asset_audit.py --spec ... --catalog packs/danhnhan/asset_catalog.json`; tối đa 12 asset family mới, code asset thiếu vào thư viện chung + cập nhật catalog + soi contact sheet. **Điền shots schema v2** (`segment_ids`, `scene_module`/`template`, props object, triggers occurrence, beats 16 verbs, layout clearance) theo lô 40–60; template cũ vẫn dùng được khi khai đủ hợp đồng. Tỉ lệ gợi ý: `scene` 40–50%, `close` 15–20%, `item`/`board`/`map`/`plan` 15–20% (sơ đồ và đạo cụ là đặc sản ngách này), `split`/`frame`/`title` phần còn lại. Không quá 3 cảnh liền cùng mẫu cùng khung; đổi cỡ toàn–trung–cận liên tục.
   - Cảnh mở bài và cảnh cao trào quay lại phải **cùng bố cục** (cùng bg, cùng vị trí nhân vật/đạo cụ) để khán giả nhận ra vòng tròn; chỉ đổi chi tiết đính chính.
   - Mỗi lần đổi chặng: biển năm + địa danh (`signs` hoặc `title` ngắn) hiện đúng lúc lời đọc nhắc năm.
   - Con số trong lời đọc phải hiện thành hình: bảng phấn `board`, nhãn `labels`, hoặc sơ đồ — không để số chỉ nằm trong tiếng.
3. **Xem ngay sau mỗi lô:** `node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.8`, mở từng `build/sheets/sheet_XX.jpg`, sửa cảnh lỗi, chữ đè mặt, năm sai.
4. **Validator trước render:** `python tools/validate_episode.py ...`; trigger thiếu/sai, forbidden substitute, verb lạ, voice_hash lệch, clearance sai đều FAIL. Lô đầu gửi ảnh tổng hợp duyệt hướng hình.

## Bước 5: Âm thanh
Theo `references/am-thanh.md` + `hop-dong-canh.md`. Nhạc theo chặng đời; BGM −20±2dB dưới voice, ducking 2–3dB, music drop từ spec/shots, SFX gắn trigger+offset. Mix bằng `python tools/mix_stems.py --project projects/<slug> --kit .` và đọc stem LUFS/TP trước mux; final −14 LUFS.

## Bước 6: Xem trước, xuất bản cuối, giao
1. Quét lỗi: `node render.mjs --project projects/<slug> --check --scale 0.25`.
2. **Cổng Preview 60–90 giây:** render thật `--from 0 --to 75 --scale 1` (chọn trong 60–90s; Short toàn bộ), chạy `qa_final.py`, mở contact sheet/frame bằng vision, nghe voice/SFX. PASS mới code/render full.
3. Bản cuối cloud: chạy nền `node render.mjs --project projects/<slug>`, đọc log báo tiến độ thật, không hứa giờ xong. Card đồ hoạ: theo `references/dung-bang-card.md`.
4. Trộn âm: `python tools/mix_stems.py --project projects/<slug> --kit . --video build/video_silent.mp4 --out out/<tiêu đề>.mp4` ở −14 LUFS, kèm stem report.
5. **Thumbnail (video dài):** lấy phương án trong file 05 (đã có sẵn code `thumb()`), viết `scenes/shots/thumb.js`, chạy `--thumb` → `out/thumbnail.png`. Mở ảnh kiểm: chữ đọc được khi thu nhỏ, không che mặt, đạo cụ nhận ra trong 1 giây, không lặp chữ tiêu đề. Làm 2–3 phương án nếu người dùng muốn chọn.
6. **Cổng Full/Publish theo `references/qa-validator.md` + `channel-bible.md`:** `qa_final.py` toàn tập, contact sheet vision, thumbnail 168×94 + 320×180, publish package MP4 1080p/SRT/chapters/tags/2–3 Short hooks. Dừng ở gói publish, người dùng tự đăng trừ khi có giao riêng.

## Sửa theo góp ý
- Theo mã cảnh (`s045: cho táo rơi chậm lại`): sửa `args` cảnh đó, xem lại `--sheet --ids s045`, dựng lại đoạn bằng `--from/--to`.
- Đổi trang phục/dấu hiệu nhận diện cả chặng: sửa `story/bible.md` rồi sửa đồng loạt cảnh của chặng, kiểm lại sheet của chặng đó.
- Thêm danh nhân thời đại chưa có preset: thêm preset vào `kit/packs/danhnhan/chara.js` bằng body/tóc/màu sẵn có trước; chỉ vẽ body mới khi thật cần, và ghi preset mới vào `references/mau-canh.md`.
- Thumbnail: sửa `thumb.js`, chạy lại `--thumb`.
