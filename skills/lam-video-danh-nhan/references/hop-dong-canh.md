# Hợp đồng cảnh v2 — hình học, beat, trigger, âm thanh

Đây là hợp đồng code cảnh. Template có sẵn dùng trước; cảnh đặc biệt Agent tự code trong `scenes/shots/*.js` bằng asset dùng chung. Không dùng `phraseTime`/`wordTime` fallback cho trigger v2.

## Canvas và tọa độ

- Canvas chuẩn **1920×1080**. Authoring ưu tiên normalized **0..1** cho vị trí/kích thước trong JSON; code canvas dùng pixel suy ra từ normalized.
- `feet_y` mặc định **0,90** (972px ở 1080p) trừ cận cảnh/bán thân có lý do.
- Với chiều cao nhân vật `h` (pixel hoặc normalized cùng hệ): `head_box.x = x ± 0,19h`; đỉnh đầu `head_top_y = feet_y - 0,97h`; `chin_y = feet_y - 0,59h`.
- Cổ áo/cravat/tab mục sư: **`collar_top_y >= chin_y + 0,01h`** (trục y hướng xuống: cổ áo nằm thấp hơn cằm). Không vẽ hai tab trắng chạm miệng/cằm.
- Tay nhân vật phụ không giao `head_box` mở rộng **0,04h** mỗi phía. Tay đỡ/nắm phải chạm `shoulder_anchor` (mặc định `x ± 0,15h`, `feet_y - 0,54h`) hoặc vẽ ở lớp sau đầu; mặt/miệng là vùng cấm che.
- Top label: nếu chồng trục x với nhân vật, **đáy label cao hơn đỉnh đầu ít nhất 24px** ở 1080p. Dùng `topLabelY()`/`bigLabelSafe()` trong `assets.js`, không đặt y cảm tính.
- Prop/kính lúp không đè chữ đang đọc: khai `layout.text_boxes` + tâm/bán kính prop trong shots để validator kiểm clearance; mặc định chừa ≥18px.
- Anchor prop: vật đứng trên mặt phẳng `bottom-center`; vật cầm tay `grip`; vật treo tường/bay/rơi `center`.

## Action registry — đúng 16 verb

`enter_walk`, `exit_shadow`, `point_at`, `hold_prop`, `give_take`, `drop_gravity`, `write_stroke`, `react_cry`, `react_smile`, `react_shock`, `time_pass_fade`, `reveal_pop`, `camera_punch_in`, `camera_pan`, `diagram_draw`, `label_pop`.

Mỗi beat ghi `{verb, actor, target, trigger, desc}`. Verb ngoài registry = validator FAIL. Idle không phải beat.

## Beat và chuyển động

- Mở đầu **2–3,5 giây/beat** tính trung bình cửa sổ mở đầu; thân bài **3–5 giây/beat**. Khoảng trống beat dài phải có chuyển động cảnh thật (đi, rơi, lật trang, camera pan có chủ đích), không lấy idle lấp.
- Không đoạn gần bất động > **1,5 giây**, trừ hold chủ ý ghi rõ trong shots/QA.
- Idle khuếch đại **2–3x** so với bản nhạt: bob khoảng 0,9% chiều cao, sway/gesture/look rõ ở 480×270 sau nén. Cấm zoompan/crop động trên keyframe tĩnh gây jitter; nền/huy hiệu không rung.
- Nhân vật phải tương tác vật thể thật theo narration: bê/đặt/cho-nhận/chỉ/đếm/viết/rơi. Cấm mascot nhún trang trí không liên quan nội dung.

## Trigger

- `story/shots.json` schema v2: `schema_version: 2`, `episode_id`, `voice_hash`, `duration`, `music_sections`, `music_drops`, `shots[]`.
- Mỗi shot: `id`, `segment_ids`, `start`, `end`, `scene_module` hoặc `template`, `args{background, cast, props[{asset_id, anchor, state}], triggers, beats, layout}`, `sfx`.
- Trigger: `{word, segment_id, occurrence, t_abs, t_local}` lấy từ word boundary thật. Label/pose/prop bật trong **±0,25s** quanh trigger. Thiếu/sai segment/occurrence/timing = FAIL, tuyệt đối không fallback về 0/đầu shot.
- SFX gắn `{trigger, offset, name, gain}`; `at` chỉ là cache suy ra, không phải nguồn sự thật.

## Voice và âm thanh

- Pause nhấn sau câu đinh **0,55–0,75s**.
- Voice đóng băng bằng `voice_hash` trước biên đạo.
- BGM integrated **−20 ±2dB dưới voice**; ducking thêm **2–3dB** khi voice dày, mở lại ở pause; music drop ở câu đinh theo spec/shots.
- Báo LUFS/true peak từng stem **trước mux**; mỗi gain chỉ áp một lần. Final **−14 LUFS**, true peak ≤ −1,5 dBTP.
- Xuất 1920×1080, video khoảng 5–8 Mbps cho preview/final mẫu; không giao 540p như final.
