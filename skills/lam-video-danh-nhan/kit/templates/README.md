# Scene mode templates (Skill v2.5)

Ba chế độ cảnh, phân bổ mục tiêu theo thời lượng — cấm slide đứng nhún,
cấm `multi_node_board` chiếm 100% video:

| Mode | Tỉ lệ | Vai trò | File mẫu |
|---|---|---|---|
| `story_action` | ~45% | Nhân vật làm chủ khung: đi thật, ngồi đọc/viết, cầm đạo cụ, kéo/đẩy; camera pan/push-in/close-up. Tư liệu thật không đè sân khấu. | `story_action.json` |
| `dialogue_scene` | ~25% | 2–3 nhân vật tương tác trực tiếp (tranh luận, bắt tay, phản ứng đám đông); thẻ chân dung thật nhỏ ở vùng trống an toàn khi giới thiệu. | `dialogue_scene.json` |
| `multi_node_board` | ~30% | Bảng hồ sơ đa node: chân dung thật, người liên quan, bản đồ, scan tài liệu, note ghim + đường nối; focus node theo `focus_at`. | `multi_node_board.json` |

## Cách dùng

1. Mỗi file `<mode>.json` là **một shot object** mẫu để chép vào
   `shots[]` của `project.json` trong bundle. `sample-project.json` gộp cả
   ba mode thành một tập mẫu 30 giây (bài test mẫu chuẩn ~30s).
2. Sinh HyperFrames tại root bundle:

   ```bash
   python kit/tools/export_hyperframes.py --project <bundle>/project.json
   # -> <bundle>/index.html + hyperframes.json + scenes/sXX.html
   ```

3. `sample-hyperframes/` là output mẫu đã sinh sẵn từ `sample-project.json`
   (media là đường dẫn placeholder tương đối, không có file thật) để soi
   cấu trúc HTML/JS mà không cần chạy exporter.

## Hợp đồng shot (tóm tắt, chi tiết trong docstring của exporter)

- `mode` (hoặc `template` cũ): một trong ba mode trên.
- `bg` (ưu tiên) hoặc `base`: video nền sạch `shots/sXX_bg.mp4`, không chữ
  burn cứng. Board mode xuất tách `sXX_bg.mp4` + `sXX_character.webm` alpha
  để kéo dịch nhân vật né tranh/map trong HyperFrames Studio.
- `character` / `characters[]`: `{id, asset, box:[x,y,w,h] chuẩn hoá 0..1,
  focus_at}`. Exporter sinh `<video class="character-alpha">` với id ổn định
  `<shot>-character-<id>` và `left/top/width/height` tường minh.
- `nodes[]`: `{id, kind: archival|map|note|label|dialogue_card, asset|text,
  caption, credit, box, z, focus_at, fit}`. Id DOM ổn định `<shot>-<node>`,
  `data-node-id`/`data-focus-at`/`data-fade-in` để đồng bộ ngược sau khi
  sửa tay trong Studio.
- `connectors[]`: `{from, to}` theo node id, vẽ đường nối elbow dưới node.
- Mọi đường dẫn media **tương đối từ root bundle**, dấu `/`, tuyệt đối cấm
  `../` và đường dẫn tuyệt đối — exporter báo lỗi thay vì sinh file hỏng.
- GSAP entrance: `fromTo` với `fade_in = max(0, focus_at - 0.55)`.
- Pin của board nằm trọn phía trên box (`top:-14px`), chữ note/archival có
  padding dự trữ — pin không bao giờ đè chữ. Layout mặc định
  `graphic_over_face = 0`: đừng đặt node che mặt nhân vật.
