# Skill v2.5 — Visual Wikipedia + Editable-First

Chốt 2026-12-24 theo định vị của Phương: kênh là **Visual Wikipedia** — một trang Wikipedia tốt được chuyển thể thành phim kể chuyện. Xem xong người xem phải hiểu đủ, biết mặt thật của nhân vật, thấy người liên quan, tư liệu gốc, bản đồ thật, di sản hôm nay và biết đọc tiếp ở đâu. Hoạt hình 2D là lớp diễn họa, không thay thế bằng chứng thật.

## 1. Sáu nhóm tư liệu bắt buộc

Mỗi tập phải có `visual_dossier` trong `episode_spec.json` và kiểm độ phủ trước khi dựng:

1. `hero_real_portrait`: chân dung thật của nhân vật chính, xuất hiện trong 8 giây đầu và quay lại ở kết.
2. `related_people`: người liên quan thật (gia đình, đồng minh, đối thủ, người kế tục), có thẻ tên + vai trò + năm.
3. `historical_photos_or_paintings`: ảnh/tranh/scan văn kiện/clip tài liệu thật theo diễn biến.
4. `real_map`: bản đồ địa lý thật; nhãn là overlay tách lớp, không burn vào base shot.
5. `monuments_legacy`: di tích, tượng đài, bảo tàng, địa danh hôm nay nối lịch sử với hiện tại.
6. `further_reading`: 2–4 nguồn uy tín ở end card + mô tả video; ưu tiên thư viện, bảo tàng, đại học, nhà xuất bản học thuật.

Tập full: đủ 6/6 nhóm, `related_people` tối thiểu 3 người nếu tư liệu cho phép. Pilot 90–100 giây: đủ 6/6 nhóm, `related_people` tối thiểu 2 người. Thiếu nhóm nào phải ghi rõ lý do lịch sử/bản quyền và phương án thay thế; không lặng lẽ bỏ.

## 2. Cầu nối mặt thật ↔ nhân vật vẽ

- Mở đầu: hook 2D ngắn → chân dung thật toàn khung hoặc nửa khung → thẻ tên/năm → chuyển hình theo cùng tư thế/dấu hiệu nhận diện sang nhân vật 2D.
- Dấu hiệu phải khớp: tóc, râu, trang phục, vật cầm tay, tuổi tại thời điểm kể. Không dùng chân dung già cho cảnh trẻ nếu không ghi năm.
- Mỗi chương lớn có thể nhắc lại ảnh thật dạng thẻ nhỏ để người xem không quên mặt thật.
- Ảnh tô màu/phục dựng/AI phải ghi rõ; không giả danh ảnh gốc.

## 3. Phân vai hình ảnh

- **2D Canvas:** tình huống động, hài hước, sơ đồ tư duy/chiến lược, hành động không có tư liệu, parallax/close-up, editorial-paper.
- **Tư liệu thật:** chân dung, người liên quan, tranh/ảnh lịch sử, scan văn kiện, bản đồ, di tích. Hiển thị Ken Burns 2.5D nhẹ, highlight chi tiết đang nói, thẻ tên/năm/credit tinh tế.
- **Overlay tách lớp:** tiêu đề, quote, callout, nhãn bản đồ, credit, caption. Không burn cứng lên `base_shots`.

## 3.1. Multi-Node Evidence Board

Template chính thức: `multi_node_board` (nâng cấp từ `board`). Ảnh thật không mặc định chiếm 100% khung hình như slideshow. Trong một frame 1920×1080 editorial-paper có chiều sâu, chân dung thật là một khung tranh/tờ note ghim cạnh các node khác: người liên quan, mốc năm, mảnh bản đồ thật, scan tài liệu, di tích. Đường chỉ/mũi tên động nối quan hệ; camera/ánh sáng focus node đang được giọng đọc nhắc tới, node xung quanh giữ ngữ cảnh trực quan.

Mỗi node là slot độc lập trong `project.json` với `id`, `kind`, `asset` hoặc `text`, `box` chuẩn hóa, `z`, `focus_at`, `credit`. Node nằm trong `archival/`/`overlays/` và HyperFrames scene riêng, không burn vào `base.mp4`. Người dùng thay riêng ảnh một node, sửa chữ một note, kéo vị trí node trong HyperFrames Studio, hoặc chép đè `archival/<file>` rồi chạy `rebuild.py --shot <id>`.

## 4. Kiến trúc Editable-First 4 tầng

1. **Nguồn sự thật:** thư mục phân lớp + `project.json` + `rebuild.py`.
2. **Mặt tiền sửa chuột:** HyperFrames Studio (`hyperframes/index.html`, `hyperframes/scenes/*.html`).
3. **Interchange:** OTIO/FCPXML cho DaVinci/Premiere; overlay alpha khi cần giữ đúng hình.
4. **CapCut:** Multi-track Pack kéo-thả; CapCut Draft chỉ thử nghiệm khi có draft mẫu từ đúng phiên bản của Phương.

Cấu trúc bundle:

```text
<episode>-editable/
├─ project.json
├─ rebuild.py
├─ shots/          # s01_base.mp4... sạch, không chữ/tư liệu burn cứng
├─ archival/       # file thật + sidecar .json nguồn/rights/credit/crop
├─ overlays/       # quote/title/callout/map labels dạng JSON/SVG/DOM
├─ audio/          # voice segments, voice.wav, bgm.wav, sfx.wav
├─ captions.srt
├─ hyperframes/    # index.html + scenes/*.html
├─ interchange/    # timeline.otio, timeline.fcpxml
└─ exports/
```

Quy tắc đường dẫn:

- Mọi đường dẫn trong `project.json`, HTML, OTIO/FCPXML và `rebuild.py` là **đường dẫn tương đối** dùng dấu `/`.
- Không ghi đường dẫn tuyệt đối của máy dựng, không ghi `C:\...`, `/home/...`.
- `rebuild.py` tự tìm thư mục gốc theo vị trí của chính nó; chạy được trên Windows bằng `python rebuild.py`.
- Thay một ảnh trong `archival/` hoặc sửa một quote trong `project.json`/HyperFrames chỉ rebuild shot liên quan rồi concat/mux lại.

Quyền sở hữu sau bàn giao: nếu Phương đã sửa trong HyperFrames Studio, Agent không sinh đè HTML từ `project.json`. Đồng bộ ngược phải đọc ID ổn định + `data-*` + text DOM.

## 5. Tư liệu và bản quyền

Ưu tiên Library of Congress, National Archives, Smithsonian Open Access, Wikimedia Commons (đọc license từng file), Internet Archive/bảo tàng/đại học có rights rõ.

Mỗi tư liệu có sidecar cùng tên `.json`: title, creator, date, source, source_url, rights, rights_url, credit_line, sha256, crop, focal_point. Không rõ rights, có watermark, sai người/năm/địa điểm, ảnh AI giả danh tư liệu thật thì loại.

## 5.1. Ba chế độ cảnh — cấm slide đứng nhún

Không dùng `multi_node_board` cho 100% video. Phân bổ mục tiêu theo thời lượng:

- `story_action` ~45%: nhân vật làm chủ khung hình, side-walk/di chuyển thật, ngồi đọc/viết, cầm đạo cụ tương tác, kéo/đẩy, chiến trường, Quốc hội; camera pan/push-in/close-up tay-mắt; archival không đè sân khấu hành động.
- `dialogue_scene` ~25%: 2–3 nhân vật tương tác trực tiếp (tranh luận, bắt tay, phản ứng đám đông); thẻ chân dung thật nhỏ ở vùng trống an toàn khi giới thiệu.
- `multi_node_board` ~30%: bảng hồ sơ đa node. Xuất tách `sXX_bg.mp4` + `sXX_character.webm` alpha để HyperFrames kéo dịch nhân vật né tranh/map; layout khóa vùng an toàn, mặc định 0 `graphic_over_face`.

Validator phải đo tỉ lệ ba chế độ, quãng đường di chuyển nhân vật, số pose/action khác nhau và near-static. Nhân vật đứng một góc nhún/chỉ tay xuyên suốt là FAIL dù node đẹp.

## 5.2. HyperFrames tại root dự án

`index.html`, `hyperframes.json` (`"media": {"autoProxy": false}` để giữ nền trong suốt cho nhân vật `.webm`), `open-hyperframes.cmd` (click đúp mở HyperFrames Desktop, tự fallback Web Studio nếu chưa cài Desktop) và `scenes/` nằm ngay tại thư mục gốc dự án; không đặt trong thư mục con rồi dùng `../` trèo ra ngoài root. `index.html` dùng `data-composition-id="scene-sXX"`, mỗi `scenes/sXX.html` dùng `id="root"`, mục tiêu `npx hyperframes check` PASS và Lint badge 0. GSAP entrance dùng `fromTo` với `fade_in = max(0, focus_at - 0.55)`. Pin không đè chữ; caption có thể tắt khi preview cần khớp MP4.

## 5.3. Portable Cross-Agent + Gate 0

Bộ skill phải tự chứa trong thư mục skill, không gọi đường dẫn máy dựng hay repo ngoài. Đầu `SKILL.md` có Gate 0: `scripts/doctor.py` kiểm tra và `scripts/bootstrap.py` yêu cầu/hướng dẫn Agent tự cài ffmpeg/ffprobe, Python packages, Node.js, Playwright + Chromium, HyperFrames CLI, edge-tts, font và dữ liệu Natural Earth Admin-1 vào môi trường cục bộ của skill/dự án. Mọi đường dẫn tương đối, chạy Windows/macOS/Linux. Bài test mẫu sau này chỉ khoảng 30 giây trừ khi Phương lệnh khác.

## 6. Mẫu Lincoln Editable Bundle

- Mở phạm vi mẫu lên **90–100 giây**, mục tiêu khoảng 96 giây. Bản 74 giây cũ quá chật để thêm mặt thật, người liên quan, di tích và further reading mà vẫn có nhịp thở.
- Viết bổ sung ngắn, thu voice lại ở rate tự nhiên hơn thay vì ép +10%.
- Phải có: chân dung thật Lincoln sớm; ít nhất 2 người liên quan; scan Emancipation/Gettysburg; bản đồ bang Mỹ thật; Lincoln Memorial hoặc cabin/di tích thật; end card further reading.
- Nghiệm thu bằng thao tác thật: sửa quote trong HyperFrames, chép đè một ảnh archival, trim một shot, thay một voice segment, chạy `python rebuild.py --shot <id>`, kiểm tra mọi đường dẫn tương đối và credit/rights.
