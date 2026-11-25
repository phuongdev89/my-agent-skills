# Âm thanh

`tools/mix.py` dựng toàn bộ âm thanh từ `story/shots.json`: voice chuẩn khoảng -16 LUFS, nhạc nền thấp hơn voice khoảng 13 dB (không tự hạ khi có lời — đúng cách kênh mẫu làm), SFX theo từng cảnh, rồi chuẩn hóa tổng -14 LUFS (chuẩn YouTube), ghép vào `build/video_silent.mp4` thành `out/<tiêu đề>.mp4`.

## Nhạc nền (`"music"` trong shots.json)
Các đoạn liền nhau `{start, end, bed, gainDb}`. `bed`: `wonder` (kỳ diệu, Am 96 bpm), `curious` (tò mò, Dm 110), `tension` (căng, Am 120), `emotional` (xúc động, F 70), `triumph` (chiến thắng, C 100), `mystery` (bí ẩn, Em 80), `none` (im lặng). Đổi đoạn ở các bước ngoặt: thẻ tiêu đề, phát hiện, nguy hiểm, cao trào, kết, đoạn khoa học — thường mỗi 30–90 giây. Nhạc vào/ra dần 1,2 giây.
- **DROP:** ghi `"notes": "DROP"` vào cảnh cần tắt nhạc (nhịp lựa chọn, nhịp đau nhất ở cao trào). Nhạc tắt/mở êm trong 0,25 giây.
- **To/nhỏ:** `config.music.gainDb` (mặc định -13 so với voice); từng đoạn có `gainDb` riêng. Đổi 2–3 dB mỗi lần.
- **Nhạc riêng của người dùng:** chép vào `projects/<slug>/input/`, đặt `config.json` → `"music": {"enabled": true, "file": "input/<tên>.mp3", "gainDb": -13}` (tự lặp/cắt, cuối giảm dần). Không nhạc: `"music": {"enabled": false}`.
- Nhạc tự tạo bằng code (`audio/music.py`), không bản quyền.

## Hiệu ứng (`"sfx"` từng cảnh)
`[{"at": <giây tính từ đầu cảnh>, "name": "<tên>", "gain": -8}]`. `name` có thể là đường dẫn tới file WAV/MP3 của người dùng trong dự án.
Thư viện (`audio/sfx/`, tự tạo bằng code): `whoosh_fast whoosh_mid whoosh_long whoosh_tiny whoosh_reverse flash_hit slowmo_ring impact_heavy impact_light impact_punch ding_high ding_soft ting_idea pop pop_low tick ui_click type_key typing_2s terminal_blip terminal_typing_24chars riser_2s riser_4s downer heartbeat glitch thud_soft crowd_cheer cash_register phone_ring phone_vibrate`.
- `flash_hit` tự canh điểm nổ trùng khung chớp; tiếng `whoosh_*` tự đặt sớm 0,12 giây.
- Quy ước: `whoosh` khi lia máy/đổi địa điểm; `pop`/`tick` khi đồ họa hiện; `riser_2s` 1–2 giây trước khoảnh khắc lớn rồi `impact_heavy` đúng lúc; `flash_hit`/`slowmo_ring` vào dừng thời gian; `ding_high`/`ting_idea` khi nhận ra/năng lực; `downer` khi thất vọng; `heartbeat` khi căng; `glitch` khi méo/chia đôi.
- Mức: UI nhỏ -12 đến -16, thường -6 đến -10, khoảnh khắc lớn -3 đến -6 (`config.sfx.gainDb` cộng thêm, mặc định -4). Không chồng quá 2 tiếng cùng lúc; để lời thoại sạch.
- Tiếng chưa có trong thư viện: ghi vào log khi trộn; có thể tự tạo thêm trong `audio/synth.py` hoặc dùng file người dùng đưa.

## Kiểm tra
`ffmpeg -i out/<file>.mp4 -af ebur128 -f null -` → Integrated khoảng -14 LUFS; thời lượng khớp video; nghe lại 3–4 đoạn: lời rõ, nhạc không lấn, SFX đúng nhịp.
