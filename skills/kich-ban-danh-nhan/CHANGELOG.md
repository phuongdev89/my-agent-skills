# CHANGELOG — Bộ Skill Danh Nhân

## v2.5.2 (2026-12-25)
### Nạp chuẩn Chibi Lineless Flat 2D Vector Rigging & Tài liệu Bàn giao
- **Hợp nhất chuẩn Chibi Lineless 2D** (lấy cảm hứng từ Tuất Thông Thái, thay thế nhu cầu tách skill `tao-video-chibi-2d` riêng):
  - Thêm tài liệu quy chuẩn đầy đủ [../lam-video-danh-nhan/references/chibi-lineless-2d.md](../lam-video-danh-nhan/references/chibi-lineless-2d.md).
  - Đóng gói 2 template SVG + GSAP mẫu tại `../lam-video-danh-nhan/kit/templates/chibi-lineless/`:
    - `single_character_rig_10s.html`: rig 1 nhân vật chuyên sâu (lineless 2 sắc độ, mắt 2 tầng `<clipPath>` + 2 catchlight, tay 5 ngón 3 thế `hand-open-5`/`hand-point-1`/`hand-fist`, miệng 6 dáng lip-sync, God Rays, nến & particles, callout leader-line).
    - `brawl_4_danh_nhan_20s.html`: tiểu phẩm 4 danh nhân Chibi nét mềm (**Newton, Lincoln, Napoleon, Hitler**), đã chạy `hyperframes check` PASS (`0` lỗi).
- **Nâng cấp Canvas2D Studio (`kit/packs/danhnhan/chara.js` & `ink.js`):**
  - Thêm cờ `lineless: true` (loại bỏ viền đen trên thân/đầu/tóc/mũ/tay/chân và bỏ viền khử răng cưa trong `tube()`).
  - Thêm tay 5 ngón `chibiHands` + `handPose` (`open5`, `point1`, `fist`) tự xoay khớp góc cẳng tay.
  - Thêm `irisColor`, mũi tròn `nose: 'button'`, má ửng hồng `#f08080`, tóc `fluffyWig` & `sideSwept`, mũ `bicorne` (kèm huy hiệu tam sắc Pháp), ria `brush`, áo ve đỏ `lapels`, cầu vai vàng `epaulettes`, `bowtie`, `armband`, `hatBand`, `cravatColor`, `shirtColor`.
  - Thêm 6 preset trong `CAST`: `chibiNewton`, `chibiLincoln`, `chibiNapoleon`, `chibiHitler` (mặc định bật Chibi Lineless + tay 5 ngón) và `napoleon`, `hitler` bản viền truyền thống.
  - Kiểm định: `test_actor_track.mjs` PASS `49/49`; khung render GPU 4 nhân vật Chibi Lineless đã kiểm tra thị giác sạch lỗi.
- **Tài liệu bàn giao đa phiên:**
  - Thêm [README.md](README.md), [CHANGELOG.md](CHANGELOG.md) trong từng thư mục skill và [../lam-video-danh-nhan/QUICKSTART.md](../lam-video-danh-nhan/QUICKSTART.md), cập nhật [../lam-video-danh-nhan/SKILL.md](../lam-video-danh-nhan/SKILL.md) (bao gồm lưu ý tách thư mục dự án HyperFrames Desktop khỏi repo chứa `.agents/agents` để dùng Antigravity không bị chặn).

---

## v2.5.1 (2026-12-24)
### Sửa lỗi Cold-Start Portable, Alpha WebM & Launcher Desktop
- **Sửa 3 lỗi cold-start Windows trong Gate 0 (`bootstrap.py` / `doctor.py` / `render.mjs`):**
  - Đồng bộ đủ dependencies (`topojson-client`, `world-atlas`, `@fontsource/patrick-hand`, `@fontsource/luckiest-guy`, `three`, v.v.) từ `kit/package.json` vào `scripts/package.json`.
  - Sửa `scripts/gate0_common.py` (`local_bin`) ưu tiên `.cmd`/`.exe` trước file không đuôi trên Windows, hết lỗi `OSError: [WinError 193]`.
  - Cập nhật `kit/render.mjs` tự dò `playwright`, `.local/ms-playwright`, `/node_modules/` từ `../.local/`, và sửa import tương đối `../../engine/core.js` trong `kit/packs/danhnhan/{ink,assets,pack,templates}.js`.
- **Nâng cấp `kit/packs/danhnhan/chara.js`:**
  - Thêm preset `frederickDouglass` đồng bộ thẩm mỹ nhân vật v2 cùng `lincolnPresident`.
- **Cập nhật `kit/tools/export_hyperframes.py`:**
  - Mặc định xuất `"media": { "autoProxy": false }` trong `hyperframes.json` để HyperFrames Desktop/Studio giữ nguyên kênh alpha của `sXX_character.webm` (tránh bị transcode thành nền đen).
  - Tự động sinh launcher **`open-hyperframes.cmd`** ở root dự án: click đúp để import & mở bằng HyperFrames Desktop (qua `%APPDATA%\HyperFrames\agent-cli\hyperframes.cmd` / `npx` / `HyperFrames.exe`), tự động chuyển sang Web Studio nếu máy chưa cài Desktop.
- **Đóng gói bản thử 30s Lincoln Editable (`lincoln-test-30s`):**
  - Áp limiter voice `-2.0 dBTP`, bitrate mục tiêu `5500k` trong `rebuild.py`, verified `qa_final.py` PASS (`-13.9 LUFS`, `TP -1.5 dBTP`), `hyperframes check` PASS (`0` lỗi), và kiểm chứng trực quan alpha trong suốt trên HyperFrames Studio.

---

## v2.5.0 (2026-12-24)
### Kiến trúc Visual Wikipedia + Editable-First 4 tầng & Portable Gate 0
- **Định vị Visual Wikipedia (`references/visual-wikipedia-editable-v25.md`):**
  - Bắt buộc đủ 6 nhóm tư liệu (`hero_real_portrait`, `related_people`, `historical_photos_or_paintings`, `real_map`, `monuments_legacy`, `further_reading`) kèm sidecar `.json` bản quyền/nguồn/SHA-256.
  - Template `multi_node_board` nhiều node tương tác (`archival`, `map`, `note`, `label`, `dialogue_card`, `connectors`).
- **Ba chế độ cảnh (cấm slide đứng nhún):** `story_action` (~45%), `dialogue_scene` (~25%), `multi_node_board` (~30%) cùng engine `kit/engine/actor-track.js` + `kit/packs/danhnhan/actor-actions.js` (11 hành động IK khớp bước chân `STEP = 17` và 49 unit test).
- **Editable-First 4 tầng + HyperFrames tại root dự án:** `index.html`, `hyperframes.json`, `scenes/sXX.html` tại root (cấm `../`), đồng bộ ngược theo ID ổn định và `data-*`, kèm `rebuild.py` sửa lẻ từng shot.
- **Portable Cross-Agent Gate 0:** thêm `scripts/doctor.py` và `scripts/bootstrap.py` chạy độc lập trên Windows/macOS/Linux.

---

## v2.0.0 – v2.4.x
- Khởi dựng hệ thống `kich-ban-danh-nhan` + `lam-video-danh-nhan` kế thừa H2 2D Studio (`squire`), chuẩn hóa 5 cổng QA, `build_voice.py` (word boundary + `voice_hash`), `validate_episode.py`, `asset_audit.py`, `mix_stems.py`, `qa_final.py`, nhân vật v2 (`bigEyes`, `blush`, `cravat`, `newtonYoung/Old`, `teslaYoung`, `edison`, `westinghouse`, `lincolnKid/Young/President`), và golden example `newton-v2`.
