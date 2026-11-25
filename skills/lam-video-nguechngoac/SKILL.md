---
name: lam-video-nguechngoac
description: "Dựng video What If tiếng Việt giải thích khoa học kiểu kênh Nguệch Ngoạc Animation (\"Nếu Tốc Độ Phản Xạ Của Bạn NHANH GẤP 10 LẦN, Điều Gì Sẽ Xảy Ra?\") 100% bằng code từ voice 1 giọng - phong cách Ifverse điện ảnh: dải đen trên dưới, tông hồng tím hoàng hôn, người que đầu đen nhỏ mắt trắng bầu dục viền sáng kem, hoodie đỏ cam, bảng HUD đồng hồ góc trái (PHẢN XẠ 25 ms / THẾ GIỚI x1), sơ đồ khoa học phát sáng có xung tín hiệu, đồng hồ lớn, thước rơi, vạch vàng đo khoảng cách, phố nhà mauve, bếp, thành phố, ban công, đường đua; nhạc ambient nhỏ + SFX tự tạo; thumbnail = ảnh AI + chữ 2 dòng trắng vàng góc trái vẽ bằng code. Dùng khi gọi /lam-video-nguechngoac, nói \"dựng video nguệch ngoạc\", \"dựng video phản xạ / siêu năng lực kiểu khoa học\", \"làm bản xem trước\", \"sửa cảnh s0xx\", \"làm thumbnail\"."
---

# Dựng video kiểu Nguệch Ngoạc (H2 Studio, gói ngách `nguechngoac`)

Nói chuyện với người dùng bằng **tiếng Việt**, ngắn gọn, không dùng thuật ngữ lập trình.

Mọi khung hình do code vẽ (canvas), Chromium chạy ngầm chụp từng khung, ffmpeg ghép video. Video không cần ảnh AI; chỉ thumbnail dùng 1 ảnh AI người dùng tạo.

**Tài nguyên trong skill này:**
- `kit/`: bộ dựng H2 Studio — `render.mjs`, `engine/`, `packs/nguechngoac/` (bộ phong cách), `tools/`, `audio/`, `projects/nguechngoac-mau/` (dự án mẫu).
- `references/cai-dat.md` · `references/phong-cach.md` (**đọc trước khi lên cảnh**) · `references/mau-canh.md` · `references/am-thanh.md` · `references/kiem-tra.md` · `references/dung-bang-card.md`.

## Luật vàng
1. **Giữ nguyên lời đọc.** Mỗi cảnh minh hoạ đúng câu đang đọc.
2. **Dùng mẫu, không viết code từng cảnh.** Mỗi cảnh ghi `tpl` + `args` trong `story/shots.json`.
3. **Mọi con số thành hình:** mili giây → đồng hồ / HUD; chuỗi sinh học → `sodo` có xung chạy; khoảng cách → `vach`; so sánh → `thanh`.
4. **HUD góc trái có ở mọi cảnh**, đổi số đúng lúc người kể nói. Dải đen điện ảnh luôn bật.
5. **Chậm và có chuyển động:** cảnh dài 4–8 giây nhưng luôn có thứ đang chạy (máy quay lia, người đi, kim quét, xung sáng).
6. **3 điểm dừng hỏi người dùng:** lựa chọn ban đầu (gồm nơi dựng bản cuối: card hay cloud) · ảnh tổng hợp 2 phút đầu · bản xem trước 30 giây. Người dùng vắng thì dùng mặc định, ghi rõ giả định, làm tiếp.
7. **Không bao giờ lặp hình (bản 1.1):** đọc `references/thu-vien-canh.md`. Mỗi phút ≥ 1 bối cảnh mới (≥ 8 nơi/video), ≤ 6 cảnh liền cùng nơi (kẹt 1 chỗ thì đổi góc nền `zoom/zx/zy` + chèn cận vật, điện thoại, hồi tưởng), không 2 cảnh liền cùng khung máy, mỗi câu chữ trên hình chỉ 1 lần và xoay vòng kiểu chữ (`vang sticker viettay chimui gachxoa goChu`). Hồi tưởng / tưởng tượng → đổi hẳn sang bối cảnh đó.

## Bước 1: Nhận đầu vào
Hỏi một lần, bỏ qua câu đã trả lời:
- **Voice** (bắt buộc): **mỗi đoạn một file** (`1.mp3`, `2.mp3`… từ `02-VOICE-<slug>.txt`, Auto Split `|`) kèm file 02 và `03-HINH`; hoặc **một file gộp** (đọc từ `02-VOICE-TRON-<slug>.txt`) kèm file `02-VOICE-TRON` hoặc `01-SCRIPT`.
- **Khung:** 16:9. **Độ phân giải:** 1080p (mặc định) hoặc 720p.
- **Nơi dựng bản cuối:** card đồ hoạ trên máy người dùng hoặc cloud. **Luôn hỏi.** Xem `references/dung-bang-card.md`.
- **Ảnh thumbnail** (ảnh AI theo prompt trong `05-PACKAGE`, có thể đưa sau). **Nhạc:** tự tạo (mặc định) hoặc file riêng. **Tiêu đề video.**

## Bước 2: Cài hoặc kiểm tra studio
Làm theo `references/cai-dat.md`: chép `kit/` thành `h2-2d-studio/` (đã có thì chỉ chép đè `engine/ packs/ tools/ render.mjs player.html package.json`, **không** ghi đè `projects/`), `npm install`, `python tools/doctor.py`, tạo âm thanh lần đầu, tự kiểm bằng `projects/nguechngoac-mau`.

## Bước 3: Dự án và mốc thời gian
```bash
python tools/new_project.py --name <slug> --title "<tiêu đề>" --pack nguechngoac --lang vi --style hoanghon [--resolution 720p]
python tools/prep_voice.py --project projects/<slug> --voice-dir "<thư mục voice>" --lines "<02-VOICE-<slug>.txt>" [--drop 98,99]
# hoặc một file gộp (đọc từ bản 02-VOICE-TRON):
python tools/prep_voice.py --project projects/<slug> --single "<voice.mp3>" --script "<02-VOICE-TRON-<slug>.txt hoặc 01-SCRIPT>" [--whisper small --lang vi]
python tools/draft_shots.py --project projects/<slug> --min 3.2 --max 8
```
Rồi sửa `config.json`: `"bars": "wide"`, `"captions": false`, `"channel": ""`, `"music": {"enabled": true, "gainDb": -17}`, và **`"hud"`** theo năng lực của đề (lấy từ 03-HINH: nhãn, giá trị đầu, dòng phụ). Mở `timeline/transcript.txt` kiểm tra.

## Bước 4: Lên hình
Đọc `references/phong-cach.md`, `references/mau-canh.md` và **`references/thu-vien-canh.md`** (30 bối cảnh, 29 đồ vật, 5 kiểu chữ mới, luật đa dạng), rồi:
1. **Viết `story/bible.md`** từ `03-HINH`: nhân vật + màu áo; bối cảnh theo đoạn; **bảng HUD theo đoạn** (giá trị, dòng phụ); danh sách con số → loại hình (sơ đồ, đồng hồ, vạch, thẻ); kế hoạch nhạc.
   **Bảng bối cảnh** trong `bible.md`: liệt kê ≥ 1 nơi / phút video theo thứ tự xuất hiện (tên `set` + `gio`), mỗi hồi tưởng / tưởng tượng / tin nhắn là một nơi riêng. Thiếu thì bịa thêm nơi hợp lời (đường đi, ngoài trời, góc khác).
2. **Điền `tpl` + `args`** theo lô 30–50 cảnh: bối cảnh, nhân vật, biểu cảm, `args.hud` khi số đổi, `texts` (`vienthuoc`, `vach`, `trang`), `fx` (`toc` khi thế giới chậm, `flash` khi năng lực bật), `in: {"type": "fade"}` khi sang ngày / đổi đoạn.
**Đa dạng (bắt buộc sau mỗi lô):** `python tools/da_dang.py --project projects/<slug>` → đọc báo cáo (số bối cảnh, chuỗi dài nhất, khung trùng, chữ trùng, % chuyển động). Thiếu bối cảnh thì quay lại `story/bible.md` thêm nơi mới (thư viện 30 nơi trong `references/thu-vien-canh.md`, hoặc tự viết `scenes/00_boicanh.js`). Rồi `python tools/da_dang.py --project projects/<slug> --fix` để máy xoay khung (rộng → trung → cận mặt → qua vai → cận 2 người), đổi góc nền trong chuỗi dài, xoá chữ trùng, đổi kiểu chữ; xem lại ảnh tổng hợp. Cảnh muốn giữ nguyên: `"khoa": true` trong `args`.
3. **Xem sau mỗi lô:** `node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.7`. Sửa cảnh lỗi, HUD sai số, chữ đè mặt.
4. **Lô đầu (khoảng 2 phút)** gửi ảnh tổng hợp cho người dùng duyệt.

## Bước 5: Âm thanh
Đọc `references/am-thanh.md`. Ngách này (đo từ kênh gốc: nhạc rất nhỏ, khoảng lặng sâu, SFX nhẹ):
- **Nhạc:** `drift` / `calm` (đời thường, mở đầu), `wonder` / `curious` (khám phá năng lực), `docu` (đoạn khoa học), `mystery` (cô đơn, cái giá), `tension` / `suspense` (cao trào xe – phanh), `emotional` / `resolve` (kết). `config.music.gainDb` −17. DROP ở câu "Hãy dừng lại ở đây một chút" và câu chốt bài học.
- **SFX thưa** (1 tiếng mỗi 6–10 giây): `slowmo_ring` (thế giới chậm lại), `whoosh_mid`, `tick` (HUD đổi số), `ding_soft` (nhận ra), `heartbeat` (căng), `impact_heavy` (va chạm, tiếng choang), `riser_2s` trước cao trào.
- Nghe thử: `python tools/mix.py --project projects/<slug> --no-video`.

## Bước 6: Xem trước, xuất bản cuối, giao
1. Quét lỗi: `node render.mjs --project projects/<slug> --check --scale 0.25` và `python tools/da_dang.py --project projects/<slug>` (mọi dòng phải đạt).
2. Xem trước: `node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5` → gửi `build/preview.mp4`.
3. **Bản cuối (cloud):** chạy nền **một** lệnh (vẽ → ghép → trộn âm):
   ```bash
   mkdir -p projects/<slug>/build && nohup node render.mjs --project projects/<slug> --mix > projects/<slug>/build/render.log 2>&1 &
   ```
   Chạy xong lệnh thì **kết thúc lượt**, báo đường dẫn `projects/<slug>/build/render.log`. Không `sleep`, không `wait`, không đọc log liên tục. Hỏi tiến độ thì đọc dòng cuối `build/progress.jsonl` một lần. Xuất lại sau lỗi thì thêm `--workers 2` (hoặc `1`). Trong Studio không tự tăng `--workers`.
4. **Chỉ trộn lại âm:** `python tools/mix.py --project projects/<slug>`.
5. **Thumbnail:** chép ảnh AI vào `projects/<slug>/anh/THUMB.png` (và `THUMB_B.png`), viết `scenes/shots/thumb.js` bằng `thumbNn({...})` theo chữ trong `05-PACKAGE`, chạy `node render.mjs --project projects/<slug> --thumb`. Kiểm ở cỡ 320×180: đọc được trong 1 giây, chữ không đè nhân vật.
6. Kiểm cuối: thời lượng khớp voice, có tiếng, ảnh tổng hợp 1 khung/15 giây đúng. Gửi MP4 + thumbnail; có thư mục kết nối thì ghi vào đó.

## Dựng bản cuối bằng card đồ hoạ (khi người dùng chọn card ở Bước 1)
Đọc `references/dung-bang-card.md`. Tóm tắt: mọi việc trước bản cuối làm trên cloud; thay bước chạy nền bằng `python tools/goi_may.py --project projects/<slug> --out /mnt/user-data/outputs/<slug>-may`; chép các file ra thư mục dự án trên máy người dùng (`device_commit_files`); người dùng bấm đúp `DUNG-VIDEO-<SLUG>.bat`; cứ 30–60 giây đọc `render-log.txt` (`device_stage_files`); xong thì kiểm mp4.

## Sửa theo góp ý
- Theo mã cảnh (`s045: HUD đổi thành 250 ms`): sửa `args`, xem lại `--sheet --ids s045`, dựng lại đoạn đó bằng `--from/--to`.
- Xin danh sách cảnh: đọc `story/shots.json`, in mã cảnh, giây bắt đầu, câu đọc.
