# `lam-video-danh-nhan` — Studio Dựng Video Danh Nhân (`v2.5.2`)

> Xem bức tranh tổng thể 2 skill (`kich-ban-danh-nhan` -> `lam-video-danh-nhan`) tại [`README.md`](README.md) và lịch sử cập nhật tại [`CHANGELOG.md`](CHANGELOG.md).

## 1. Bắt đầu nhanh trên máy mới (Gate 0)

Chạy ngay từ thư mục `lam-video-danh-nhan/`:

```bash
python scripts/doctor.py --check
python scripts/bootstrap.py
python scripts/doctor.py --check
```

Kiểm tra nhanh bộ dựng trước khi nhận tập mới:

```bash
node kit/tools/test_actor_track.mjs
node kit/render.mjs --project kit/projects/newton-mau --sheet --scale 0.4 --at 0.8
```

## 2. Hai cách dựng nhân vật & cảnh

1. **Chibi Lineless Flat 2D (SVG + GSAP trong HyperFrames):**
   - Dùng khi cần nhân vật đầu tròn má hồng, **lineless hoàn toàn**, mắt 2 tầng `<clipPath>` + 2 catchlight, tay 5 ngón 3 thế (`hand-open-5`, `hand-point-1`, `hand-fist`), miệng 6 dáng lip-sync, God Rays & nến ấm.
   - Đọc `references/chibi-lineless-2d.md` và lấy trực tiếp 2 mẫu ở `kit/templates/chibi-lineless/`:
     - `single_character_rig_10s.html`
     - `brawl_4_danh_nhan_20s.html` (4 danh nhân: Newton, Lincoln, Napoleon, Hitler)
2. **Canvas2D Studio + ActorTrack (`kit/render.mjs` + `chara.js`):**
   - Dùng khi dựng video theo `episode_spec.json` + `story/shots.json` schema v2, hoặc xuất tách nền `shots/sXX_bg.mp4` + nhân vật alpha `shots/sXX_character.webm`.
   - Hỗ trợ đầy đủ cả preset v2 truyền thống lẫn **Chibi Lineless** qua `lineless: true`, `chibiHands: true`, `handPose: 'open5'|'point1'|'fist'` và 4 preset mới: `chibiNewton`, `chibiLincoln`, `chibiNapoleon`, `chibiHitler` (kèm `napoleon`, `hitler`).

## 3. Xuất & Mở HyperFrames Editable Bundle

```bash
python kit/tools/export_hyperframes.py --project <bundle>/project.json
npx hyperframes check <bundle>
```

Mỗi bundle xuất ra gồm ngay tại root:
- `index.html`, `scenes/sXX.html` (không `../`, media tương đối từ root)
- `hyperframes.json` với `"media": { "autoProxy": false }` (giữ nền trong suốt cho `.webm`)
- `open-hyperframes.cmd` (click đúp trên Windows để import & mở bằng HyperFrames Desktop, tự fallback Web Studio nếu chưa cài Desktop)

**Lưu ý khi dùng Antigravity trong HyperFrames Desktop:**
- Không đặt thư mục bundle HyperFrames bên trong một Git repo có `.agents/agents/` (HyperFrames Desktop sẽ chặn Antigravity để tránh tự nạp cấu hình agent ngoài ý muốn). Hãy đặt bundle tại một thư mục riêng như `D:\HyperFrames_Projects\<ten_du_an>` hoặc trực tiếp trong `~/.hyperframes-studio/` (thư mục thật, không dùng junction trỏ vào repo có `.agents/agents`).

## 4. Checklist bàn giao tối thiểu

- [ ] Đủ 6 nhóm Visual Wikipedia (`hero_real_portrait` trong 8s đầu, `related_people`, `historical_photos_or_paintings`, `real_map`, `monuments_legacy`, `further_reading`), có sidecar `.json` nguồn/rights/SHA-256.
- [ ] Ba chế độ cảnh (`story_action`, `dialogue_scene`, `multi_node_board`), không trượt chân, không đứng nhún cố định.
- [ ] `qa_final.py` PASS (`-14 LUFS` ± 1, `TP <= -1.0 dBTP`, near-static thấp) + `npx hyperframes check` PASS (`0` lỗi).
- [ ] Soi contact sheet / snapshot thực tế bằng mắt trước khi bàn giao.
