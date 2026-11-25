---
name: lam-video-chipsieunang
description: Dựng video What If tiếng Việt đời thường cảm xúc kiểu kênh Chíp Siêu Năng ("Nếu Bạn Thấy Được Ai Đang Thích Mình Thì Sẽ Ra Sao?") 100% bằng code từ voice 1 giọng - nhìn như 3D nhẹ (2.5D): người que đầu cầu đen có khối, chấm bóng, viền kính + viền cam, tóc dựng sợi, mắt trắng bầu dục, hoodie cam; bối cảnh Việt xoá phông rất sâu, nắng xiên, tông phim ấm (phòng máy may của mẹ, đầu hẻm xôi, phố xe đạp, lớp học, đêm xanh); sợi chỉ đỏ phát sáng nối ngực, giấy vở kẻ dòng có người tí hon giải thích luật, số cam to, dải đỏ câu chốt, màn kết chữ; phụ đề karaoke IN HOA chữ cam + tên kênh vàng; nhạc + SFX tự tạo; thumbnail = ảnh AI + chữ 2 dòng Anton trắng vàng. Dùng khi gọi /lam-video-chipsieunang, nói "dựng video chíp siêu năng", "dựng video nếu bạn thấy được...", "làm bản xem trước", "sửa cảnh s0xx", "làm thumbnail".
---

# Dựng video kiểu Chíp Siêu Năng (H2 Studio, gói ngách `chipsieunang`)

Nói chuyện với người dùng bằng **tiếng Việt**, ngắn gọn, không dùng thuật ngữ lập trình.

Mọi khung hình do code vẽ (canvas), Chromium chạy ngầm chụp từng khung, ffmpeg ghép video. Video không cần ảnh AI; chỉ thumbnail dùng 1 ảnh AI người dùng tạo.

**Tài nguyên:** `kit/` (bộ dựng, `packs/chipsieunang/`, `projects/chipsieunang-mau/`) · `references/cai-dat.md` · `references/phong-cach.md` (**đọc trước khi lên cảnh**) · `references/mau-canh.md` · `references/am-thanh.md` · `references/kiem-tra.md` · `references/dung-bang-card.md`.

## Luật vàng
1. **Giữ nguyên lời đọc.** Mỗi cảnh minh hoạ đúng câu đang đọc.
2. **Dùng mẫu, không viết code từng cảnh.**
3. **Nhanh và gần:** cảnh ~2 giây, nhiều cận mặt, nền luôn mờ sâu, nắng xiên.
4. **Năng lực luôn nhìn thấy được** (sợi chỉ `soi`, số `socam`…) và to/nhỏ đúng theo lời.
5. **Luật → giấy kẻ dòng; câu chốt → dải đỏ; kết → `ketchu`.**
6. **3 điểm dừng hỏi người dùng:** lựa chọn ban đầu (gồm nơi dựng bản cuối: card hay cloud) · ảnh tổng hợp 2 phút đầu · bản xem trước 30 giây. Người dùng vắng thì dùng mặc định, ghi rõ giả định, làm tiếp.
7. **Không bao giờ lặp hình (bản 1.1):** đọc `references/thu-vien-canh.md`. Mỗi phút ≥ 1 bối cảnh mới (≥ 8 nơi/video), ≤ 6 cảnh liền cùng nơi (kẹt 1 chỗ thì đổi góc nền `zoom/zx/zy` + chèn cận vật, điện thoại, hồi tưởng), không 2 cảnh liền cùng khung máy, mỗi câu chữ trên hình chỉ 1 lần và xoay vòng kiểu chữ (`vang sticker viettay chimui gachxoa goChu`). Hồi tưởng / tưởng tượng → đổi hẳn sang bối cảnh đó.

## Bước 1: Nhận đầu vào
Hỏi một lần, bỏ qua câu đã trả lời:
- **Voice** (bắt buộc): **mỗi đoạn một file** (`1.mp3`… từ `02-VOICE-<slug>.txt`, Auto Split `|`) kèm file 02 và `03-HINH`; hoặc **một file gộp** (đọc từ `02-VOICE-TRON-<slug>.txt`) kèm `02-VOICE-TRON` hoặc `01-SCRIPT`.
- **Tên kênh** cho phụ đề/watermark: đọc `TEN_KENH:` trong `KENH.txt` ở thư mục gốc; chưa có thì hỏi **một lần** rồi ghi vào. **Không bao giờ** để "TÊN KÊNH" hay tên kênh đối thủ. Câu kết `ketchu` lấy từ `CAU_CHAO:` (chưa có thì hỏi hoặc dùng câu trong kịch bản).
- **Khung:** 16:9 (mặc định); 9:16 khi người dùng yêu cầu (phụ đề tự lên cao). **Độ phân giải:** 1080p / 720p.
- **Nơi dựng bản cuối:** card đồ hoạ trên máy người dùng hoặc cloud. **Luôn hỏi.** Xem `references/dung-bang-card.md`.
- **Ảnh thumbnail** (ảnh AI theo prompt trong `05-PACKAGE`). **Nhạc:** tự tạo hoặc file riêng. **Tiêu đề video.**

## Bước 2: Cài hoặc kiểm tra studio
Làm theo `references/cai-dat.md` (chép `kit/` thành `h2-2d-studio/`, đã có thì chỉ chép đè `engine/ packs/ tools/ render.mjs player.html package.json`, **không** ghi đè `projects/`; `npm install`; `python tools/doctor.py`; tạo âm thanh; tự kiểm bằng `projects/chipsieunang-mau`).

## Bước 3: Dự án và mốc thời gian
```bash
python tools/new_project.py --name <slug> --title "<tiêu đề>" --pack chipsieunang --lang vi --style phim --captions [--resolution 720p]
python tools/prep_voice.py --project projects/<slug> --voice-dir "<thư mục voice>" --lines "<02-VOICE-<slug>.txt>" [--drop 98,99]
# hoặc một file gộp (đọc từ bản 02-VOICE-TRON):
python tools/prep_voice.py --project projects/<slug> --single "<voice.mp3>" --script "<02-VOICE-TRON-<slug>.txt hoặc 01-SCRIPT>" [--whisper small --lang vi]
python tools/draft_shots.py --project projects/<slug> --min 1.2 --max 3
```
Rồi sửa `config.json`: `"captions": true`, `"captionStyle": "karaoke"`, `"bars": "none"`, `"channel": "<tên kênh trong KENH.txt>"`, `"music": {"enabled": true, "gainDb": -17}`. Mở `timeline/transcript.txt` kiểm tra.

## Bước 4: Lên hình
Đọc `references/phong-cach.md`, `references/mau-canh.md` và **`references/thu-vien-canh.md`** (30 bối cảnh, 29 đồ vật, 5 kiểu chữ mới, luật đa dạng), rồi:
1. **Viết `story/bible.md`**: nhân vật (tên truyện → mã + màu áo), bối cảnh theo đoạn, **bảng năng lực** (sợi chỉ / số của từng người theo đoạn: độ dày `day`, màu), các luật (→ cảnh `giaykedong`), câu chốt (→ `daido`), câu quen của người thân, kế hoạch nhạc.
   **Bảng bối cảnh** trong `bible.md`: liệt kê ≥ 1 nơi / phút video theo thứ tự xuất hiện (tên `set` + `gio`), mỗi hồi tưởng / tưởng tượng / tin nhắn là một nơi riêng. Thiếu thì bịa thêm nơi hợp lời (đường đi, ngoài trời, góc khác).
2. **Điền `tpl` + `args`** theo lô 30–50 cảnh: bối cảnh, nhân vật + biểu cảm theo lời, `fx` `soi`, `texts` `socam`, `talk` cho thoại, `"captions": false` cho cảnh `daido`/`ketchu`/`chu`. Câu > 10 chữ tách 2 cảnh. Không quá 3 cảnh liền cùng khung.
**Đa dạng (bắt buộc sau mỗi lô):** `python tools/da_dang.py --project projects/<slug>` → đọc báo cáo (số bối cảnh, chuỗi dài nhất, khung trùng, chữ trùng, % chuyển động). Thiếu bối cảnh thì quay lại `story/bible.md` thêm nơi mới (thư viện 30 nơi trong `references/thu-vien-canh.md`, hoặc tự viết `scenes/00_boicanh.js`). Rồi `python tools/da_dang.py --project projects/<slug> --fix` để máy xoay khung (rộng → trung → cận mặt → qua vai → cận 2 người), đổi góc nền trong chuỗi dài, xoá chữ trùng, đổi kiểu chữ; xem lại ảnh tổng hợp. Cảnh muốn giữ nguyên: `"khoa": true` trong `args`.
3. **Xem sau mỗi lô:** `node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.75`. Sửa chữ đè mặt (phụ đề ở 82% chiều cao — giữ mặt ở trên), sợi chỉ lệch, số sai.
4. **Lô đầu (khoảng 2 phút)** gửi ảnh tổng hợp cho người dùng duyệt.

## Bước 5: Âm thanh
Đọc `references/am-thanh.md`. Ngách này (đo từ kênh gốc: nhạc nhỏ, SFX rõ khi năng lực hiện):
- **Nhạc:** `curious` / `lofi` (đời thường, khám phá), `comedy` (nhờ vả, đoạn hài), `mystery` (lệch hướng), `sad` / `sorrow` (đáy), `emotional` / `hope` (nhận ra, kết). `config.music.gainDb` −17. DROP ở câu nhận ra lớn nhất.
- **SFX** 1 tiếng mỗi 3–6 giây: `ding_soft` / `ting_idea` (năng lực hiện, sợi chỉ sáng), `pop` (số cam, nhãn), `whoosh_tiny` (đổi cảnh nhanh), `heartbeat` (khoảnh khắc với người thích), `downer` (sợi đứt / không có sợi), `phone_ring` (cuộc gọi của mẹ), `typing_2s` (nhắn tin).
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
5. **Thumbnail:** chép ảnh AI vào `projects/<slug>/anh/THUMB.png` (và `THUMB_B.png`), viết `scenes/shots/thumb.js` bằng `thumbChip({...})` theo `05-PACKAGE`, chạy `node render.mjs --project projects/<slug> --thumb`. Kiểm ở cỡ 320×180.
6. Kiểm cuối: thời lượng khớp voice, có tiếng, phụ đề đúng, tên kênh đúng. Gửi MP4 + thumbnail; có thư mục kết nối thì ghi vào đó.

## Dựng bản cuối bằng card đồ hoạ (khi người dùng chọn card ở Bước 1)
Đọc `references/dung-bang-card.md`. Tóm tắt: mọi việc trước bản cuối làm trên cloud; thay bước chạy nền bằng `python tools/goi_may.py --project projects/<slug> --out /mnt/user-data/outputs/<slug>-may`; chép các file ra thư mục dự án trên máy người dùng (`device_commit_files`); người dùng bấm đúp `DUNG-VIDEO-<SLUG>.bat`; cứ 30–60 giây đọc `render-log.txt` (`device_stage_files`); xong thì kiểm mp4.

## Sửa theo góp ý
- Theo mã cảnh (`s045: sợi chỉ của mẹ to hơn`): sửa `args`, xem lại `--sheet --ids s045`, dựng lại đoạn đó bằng `--from/--to`.
- Xin danh sách cảnh: đọc `story/shots.json`, in mã cảnh, giây bắt đầu, câu đọc.
