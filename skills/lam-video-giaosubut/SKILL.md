---
name: lam-video-giaosubut
description: Dựng video What If tiếng Việt kiểu kênh Giáo Sư Bút ("Nếu bạn... / Sẽ ra sao nếu bạn kẹt... với crush?") 100% bằng code từ voice 1 giọng - người que đầu đen bóng mắt tròn có con ngươi + má hồng, hoodie xanh dương / vàng, viền sáng một phía theo nguồn sáng, bối cảnh tối điện ảnh (hầm trú ẩn rèm vịt, trường ban đêm, lớp học nắng xiên, công viên mưa, phố khói), nón đèn, đèn pin, biển LED đỏ "NGÀY x/y", nhãn chữ vàng, bản đồ giấy, tin nhắn điện thoại, giấy viết tay, bong bóng tưởng tượng hồng; nhạc + SFX tự tạo; thumbnail = ảnh AI + chữ trắng vàng viền đen dày vẽ bằng code. Dùng khi gọi /lam-video-giaosubut, nói "dựng video giáo sư bút", "dựng video kẹt với crush", "làm bản xem trước", "sửa cảnh s0xx", "làm thumbnail".
---

# Dựng video kiểu Giáo Sư Bút (H2 Studio, gói ngách `giaosubut`)

Nói chuyện với người dùng bằng **tiếng Việt**, ngắn gọn, không dùng thuật ngữ lập trình.

Mọi khung hình do code vẽ (canvas), Chromium chạy ngầm chụp từng khung, ffmpeg ghép video. Video không cần ảnh AI; chỉ thumbnail dùng 1 ảnh AI người dùng tạo.

**Tài nguyên trong skill này:**
- `kit/`: bộ dựng H2 Studio — `render.mjs`, `engine/`, `packs/giaosubut/` (bộ phong cách của ngách), `tools/`, `audio/`, `projects/giaosubut-mau/` (dự án mẫu đủ mọi loại cảnh).
- `references/cai-dat.md`: cài đặt lần đầu.
- `references/phong-cach.md`: luật hình + khoá prompt ảnh thumbnail. **Đọc trước khi lên cảnh.**
- `references/mau-canh.md`: mọi mẫu cảnh, nhân vật, đồ vật, bối cảnh, tham số (mục cuối là phần riêng kênh).
- `references/am-thanh.md`: nhạc, SFX, DROP.
- `references/kiem-tra.md`: xem trước, xuất bản cuối, danh sách kiểm tra, lỗi thường gặp.
- `references/dung-bang-card.md`: dựng bản cuối bằng card đồ hoạ trên máy Windows.

## Luật vàng
1. **Giữ nguyên lời đọc.** Mỗi cảnh minh hoạ đúng câu đang đọc.
2. **Dùng mẫu, không viết code từng cảnh.** Mỗi cảnh ghi `tpl` + `args` trong `story/shots.json`.
3. **Nói gì vẽ nấy, cụ thể và Việt:** câu nhắc rèm vịt thì có rèm vịt, câu nhắc tin nhắn của mẹ thì có điện thoại, đồ vật được kể tên thì có nhãn vàng.
4. **Không khí điện ảnh:** nền tối có nguồn sáng (nón đèn, đèn bão, đèn pin), viền sáng nhân vật cùng phía nguồn sáng, máy quay luôn trôi.
5. **Vẽ nháp, nhìn, sửa, rồi mới xuất.**
6. **3 điểm dừng hỏi người dùng:** lựa chọn ban đầu (gồm nơi dựng bản cuối: card hay cloud) · ảnh tổng hợp 2 phút đầu · bản xem trước 30 giây. Người dùng vắng thì dùng mặc định, ghi rõ giả định, làm tiếp.
7. **Không bao giờ lặp hình (bản 1.1):** đọc `references/thu-vien-canh.md`. Mỗi phút ≥ 1 bối cảnh mới (≥ 8 nơi/video), ≤ 6 cảnh liền cùng nơi (kẹt 1 chỗ thì đổi góc nền `zoom/zx/zy` + chèn cận vật, điện thoại, hồi tưởng), không 2 cảnh liền cùng khung máy, mỗi câu chữ trên hình chỉ 1 lần và xoay vòng kiểu chữ (`vang sticker viettay chimui gachxoa goChu`). Hồi tưởng / tưởng tượng → đổi hẳn sang bối cảnh đó.

## Bước 1: Nhận đầu vào
Hỏi một lần, bỏ qua câu đã trả lời:
- **Voice** (bắt buộc):
  - **Mỗi đoạn một file** (khuyên dùng): thư mục `1.mp3`, `2.mp3`… do tool voice tạo từ `02-VOICE-<slug>.txt` (Auto Split ký tự `|`), kèm file 02 và `03-HINH`.
  - **Một file gộp cả bài** (đọc từ bản `02-VOICE-TRON-<slug>.txt` bằng ElevenLabs, Minimax, CapCut…): kèm file `02-VOICE-TRON` hoặc `01-SCRIPT`.
- **Khung:** 16:9 (mặc định). **Độ phân giải:** 1080p (mặc định) hoặc 720p (nhanh gấp đôi).
- **Nơi dựng bản cuối:** card đồ hoạ trên máy người dùng (nhanh; cần máy đang mở và bấm đúp 1 file `.bat`) hoặc cloud (không cần máy, chậm). **Luôn hỏi.** Xem `references/dung-bang-card.md`.
- **Ảnh thumbnail:** ảnh AI tạo theo prompt trong `05-PACKAGE` (có thể đưa sau).
- **Nhạc:** tự tạo (mặc định) hoặc file của người dùng. **Tiêu đề video.**

## Bước 2: Cài hoặc kiểm tra studio
Làm theo `references/cai-dat.md`: chép `kit/` thành `h2-2d-studio/` (đã có thì chỉ chép đè `engine/ packs/ tools/ render.mjs player.html package.json`, **không** ghi đè `projects/`), `npm install`, `python tools/doctor.py`, tạo âm thanh lần đầu, tự kiểm bằng `projects/giaosubut-mau`.

## Bước 3: Dự án và mốc thời gian
Chạy trong `h2-2d-studio/` (dùng `python3` nếu `python` không phải Python 3):
```bash
python tools/new_project.py --name <slug> --title "<tiêu đề>" --pack giaosubut --lang vi --style toi [--resolution 720p]
# mỗi đoạn một file voice; --drop: số đoạn cần tắt nhạc (mục "Tắt nhạc" trong 03-HINH)
python tools/prep_voice.py --project projects/<slug> --voice-dir "<thư mục voice>" --lines "<02-VOICE-<slug>.txt>" [--drop 98,99]
# hoặc một file gộp (đọc từ bản 02-VOICE-TRON):
python tools/prep_voice.py --project projects/<slug> --single "<voice.mp3>" --script "<02-VOICE-TRON-<slug>.txt hoặc 01-SCRIPT>" [--whisper small --lang vi]
python tools/draft_shots.py --project projects/<slug> --min 1.5 --max 3.8
```
Rồi sửa `config.json`: `"captions": false`, `"channel": ""` (kênh gốc không phụ đề, không watermark; người dùng muốn thì bật), `"music": {"enabled": true, "gainDb": -13}`. Mở `timeline/transcript.txt` kiểm tra: đủ đoạn, đúng chữ, thời lượng hợp lý.

## Bước 4: Lên hình
Đọc `references/phong-cach.md`, `references/mau-canh.md` và **`references/thu-vien-canh.md`** (30 bối cảnh, 29 đồ vật, 5 kiểu chữ mới, luật đa dạng), rồi:
1. **Viết `story/bible.md`** từ `03-HINH`: tên nhân vật trong truyện → mã (`ban`, `crush`, `me`, `banthan`…) + màu áo; bối cảnh theo nhịp; mốc biển LED `NGÀY x/y`; đoạn thoại → ai nói; mô-típ lặp (bài hát, câu viết trên cửa…) và cảnh trả lại nó; kế hoạch nhạc.
   **Bảng bối cảnh** trong `bible.md`: liệt kê ≥ 1 nơi / phút video theo thứ tự xuất hiện (tên `set` + `gio`), mỗi hồi tưởng / tưởng tượng / tin nhắn là một nơi riêng. Thiếu thì bịa thêm nơi hợp lời (đường đi, ngoài trời, góc khác).
2. **Điền `tpl` + `args` cho mọi cảnh** trong `story/shots.json`, theo lô 30–50 cảnh. Mỗi cảnh có:
   - `tpl` + `args` cụ thể (bối cảnh, nhân vật, biểu cảm theo lời, đồ vật được nhắc + nhãn `vang`);
   - nguồn sáng: `fx` `non`/`denpin`, hoặc bối cảnh có đèn; `rim` nếu cần đổi phía;
   - `talk` cho người nói khi đoạn là thoại;
   - `texts` `led` ở cảnh mở mỗi mốc ngày;
   - `in: {"type": "fade"}` khi nhảy thời gian, `{"type": "dip"}` khi tắt đèn / sang đêm; `sfx` khi cần.
   Câu > 12 chữ tách 2 cảnh. Mở bối cảnh mới bằng cảnh rộng. Không quá 3 cảnh liền cùng khung hình.
**Đa dạng (bắt buộc sau mỗi lô):** `python tools/da_dang.py --project projects/<slug>` → đọc báo cáo (số bối cảnh, chuỗi dài nhất, khung trùng, chữ trùng, % chuyển động). Thiếu bối cảnh thì quay lại `story/bible.md` thêm nơi mới (thư viện 30 nơi trong `references/thu-vien-canh.md`, hoặc tự viết `scenes/00_boicanh.js`). Rồi `python tools/da_dang.py --project projects/<slug> --fix` để máy xoay khung (rộng → trung → cận mặt → qua vai → cận 2 người), đổi góc nền trong chuỗi dài, xoá chữ trùng, đổi kiểu chữ; xem lại ảnh tổng hợp. Cảnh muốn giữ nguyên: `"khoa": true` trong `args`.
3. **Xem ngay sau mỗi lô:**
   ```bash
   node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.7
   ```
   Mở từng `build/sheets/sheet_XX.jpg`, sửa cảnh lỗi, bố cục chật, chữ đè mặt, cảnh quá sáng/quá tối.
4. **Lô đầu (khoảng 2 phút)** gửi ảnh tổng hợp cho người dùng duyệt hướng hình rồi mới làm tiếp.

## Bước 5: Âm thanh
Đọc `references/am-thanh.md`. Ngách này (đo từ kênh gốc: nhạc thấp hơn giọng ~9–13 dB, SFX vừa):
- **Nhạc:** `emotional` (tình cảm, nhớ nhà, kết), `curious` (mở đầu, đời thường vui), `mystery` (khám phá chỗ trốn), `tension` (biến cố, cứu nạn), `sad` / `sorrow` (khóc, xa cách), `hope` / `resolve` (bước ra ngoài, kết có hậu), `lofi` (sinh hoạt hằng ngày). `config.music.gainDb` −13. DROP ở câu thú nhận / câu đau nhất / câu hỏi cuối.
- **SFX** 1 tiếng mỗi 4–8 giây: `phone_ring`/`phone_vibrate` (báo động, tin nhắn), `whoosh_mid` (đổi bối cảnh), `pop`/`tick` (nhãn vàng, LED), `heartbeat` (khoảnh khắc gần nhau, nguy hiểm), `thud_soft` (cửa sắt, ngã), `impact_light` (câu chốt), `ding_soft` (nhận ra), `downer` (thất vọng), `crowd_cheer` (gặp lại mọi người).
- Nghe thử: `python tools/mix.py --project projects/<slug> --no-video`.

## Bước 6: Xem trước, xuất bản cuối, giao
1. Quét lỗi: `node render.mjs --project projects/<slug> --check --scale 0.25` và `python tools/da_dang.py --project projects/<slug>` (mọi dòng phải đạt).
2. Xem trước: `node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5` → gửi `build/preview.mp4`.
3. **Bản cuối (cloud):** chạy nền **một** lệnh (vẽ → ghép → trộn âm):
   ```bash
   mkdir -p projects/<slug>/build && nohup node render.mjs --project projects/<slug> --mix > projects/<slug>/build/render.log 2>&1 &
   ```
   Chạy xong lệnh thì **kết thúc lượt**, báo đường dẫn `projects/<slug>/build/render.log`. Không `sleep`, không `wait`, không đọc log liên tục. Người dùng hỏi tiến độ thì đọc dòng cuối `build/progress.jsonl` một lần. Người dùng bảo xuất lại (lần trước treo / `LOI RENDER`) thì thêm `--workers 2` (hoặc `1`). Trong Studio không tự tăng `--workers`.
4. **Chỉ trộn lại âm** (chỉ đổi nhạc/SFX): `python tools/mix.py --project projects/<slug>` → `out/<tiêu đề>.mp4` (−14 LUFS).
5. **Thumbnail:** đọc mục Thumbnail trong `phong-cach.md`. Chép ảnh AI người dùng gửi vào `projects/<slug>/anh/THUMB.png` (và `THUMB_B.png`). Viết `scenes/shots/thumb.js` bằng `thumbGsb({...})` theo chữ trong `05-PACKAGE` (`dong1` trắng, `dong2` vàng, biển neon `tags`, mũi tên `muiten`). Chạy `node render.mjs --project projects/<slug> --thumb` → `out/thumbnail.png`. Kiểm ở cỡ lớn và cỡ 320×180: chữ đọc được trong 1 giây, không đè mặt nhân vật. Chưa có ảnh AI thì giao bản nền tạm + nhắc người dùng tạo ảnh theo prompt.
6. Kiểm cuối: thời lượng khớp voice, có âm thanh, ảnh tổng hợp 1 khung/15 giây đúng. Gửi MP4 + thumbnail; có thư mục người dùng kết nối thì ghi vào đó.

## Dựng bản cuối bằng card đồ hoạ (khi người dùng chọn card ở Bước 1)
Đọc `references/dung-bang-card.md`. Tóm tắt:
1. Mọi việc trước bản cuối vẫn làm trên cloud: dự án, lên cảnh, ảnh tổng hợp, xem trước 30 giây, thumbnail.
2. Thay bước chạy nền bản cuối bằng `python tools/goi_may.py --project projects/<slug> --out /mnt/user-data/outputs/<slug>-may` (tự trộn tiếng, đóng gói zip ≤ 25 MB kèm `DUNG-VIDEO-<SLUG>.bat`).
3. Chép tất cả file đó cùng thumbnail vào thư mục dự án trên máy người dùng bằng `device_commit_files`. Bảo người dùng bấm đúp file `.bat`.
4. Cứ 30–60 giây chép `render-log.txt` lên cloud (`device_stage_files`) đọc tiến độ, báo `XONG` hay `LOI`.
5. Xong thì kiểm tra file mp4: có hình và tiếng, thời lượng khớp voice.

## Sửa theo góp ý
- Theo mã cảnh (`s045: cho Linh cầm đèn pin`): sửa `args`, xem lại `--sheet --ids s045`, dựng lại đoạn đó bằng `--from/--to`.
- Xin danh sách cảnh: đọc `story/shots.json`, in mã cảnh, giây bắt đầu, câu đọc.
