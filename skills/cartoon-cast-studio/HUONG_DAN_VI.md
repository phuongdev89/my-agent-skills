# Cartoon Cast Studio: cài đặt và làm video đầu tiên

Bản miễn phí CCS-FREE-1. **Không được đem bán lại.** Nếu bạn phải trả tiền để có file này thì bạn đang bị lừa, hãy đòi lại tiền.

## Trong gói có gì
- 167 nhân vật, mỗi nhân vật 2 góc (nghiêng 3/4 và nghiêng hẳn) và 6 mặt vẽ tay
- Bộ khớp tay chân, bộ nền (phố, cỏ cây, núi, mây), ánh sáng, chữ, bảng và biểu đồ
- Máy soi khớp: tìm tay cong ngược, chân lún đất, tay trượt khỏi đồ vật
- Bộ vẽ để tự tạo nhân vật mới
- 134 luật kể chuyện, chuyển động, máy quay, ánh sáng, chữ và tiếng
- 131 loại sound effect, có file sẵn, kèm luật dùng từng loại

## Nói thật trước khi bạn tải
- **File tiếng có sẵn đủ 131 loại:** 211 file. Phần lớn là tiếng thu miễn phí trên Freesound (CC0, không cần ghi nguồn). Chỉ 32 file tiếng dâng và tiếng căng thẳng của PlayOnLoop là phải ghi nguồn. Đa số loại chỉ có một file, khoảng 30 loại là tiếng gần giống, nên cảnh quan trọng thì bạn bỏ file của mình vào `sfx/<tên>/` trong thư mục phim.
- Không có giọng đọc, không có nhạc, không có phần tự nghe giọng ra chữ.
- Công thức dựng các cảnh lớn trong phim giới thiệu không nằm trong bản này.
- Video đầu tiên của bạn sẽ chưa đẹp ngay. Hãy sửa vài vòng với Claude.

## Máy cần có
| | |
|---|---|
| Máy | Mac, đã chạy thử trên chip M1 Pro. Windows và Linux: viết để chạy được nhưng chưa thử |
| RAM | nên có 16 GB |
| Ổ cứng | khoảng 100 MB cho gói, thêm 1 đến 5 GB trống khi xuất video |
| Claude Code | bản chạy trên máy bạn. Khung chat trên web không có Chrome để xuất video |
| Node | 22 trở lên, nodejs.org |
| Chrome | Google Chrome hoặc Microsoft Edge |
| ffmpeg | Mac: `brew install ffmpeg`. Windows: `winget install ffmpeg` |
| Python 3 | chỉ cần cho phần tiếng và vẽ nhân vật mới: `python3 -m pip install numpy pillow scipy` |

## Cài
1. Giải nén file zip, bạn được thư mục `cartoon-cast-studio`.
2. Chép cả thư mục đó vào thư mục skill của Claude Code:
   - Mac, Linux: `~/.claude/skills/`
   - Windows: `C:\Users\<tên bạn>\.claude\skills\`
3. Mở lại Claude Code.
4. Nói với Claude: **"Dùng skill cartoon-cast-studio, chạy doctor xem máy tôi còn thiếu gì."**

## Video đầu tiên
1. Tạo một thư mục trống, mở Claude Code trong đó.
2. Chép câu này:

> Dùng skill cartoon-cast-studio làm một cảnh 5 giây, ngang: ông vua ôm chồng sách cao quá đầu đi vào, vấp một cái, sách đổ hết. Buổi chiều, nắng từ bên phải, đằng xa là phố cổ. Làm storyboard trước cho tôi duyệt, rồi mới dựng.

3. Đọc storyboard, sửa chỗ nào chưa thích rồi mới cho dựng.
4. Xem ảnh khung hình Claude đưa. Chỉ rõ giây nào sai, sai cái gì.
5. Ưng rồi mới cho xuất video.

Góp ý sao cho Claude sửa đúng: nói đủ bốn phần, **giây nào, cái gì, sai thế nào, muốn thành ra sao**. Sửa xong thì nói thêm: **"Ghi lỗi này lại thành luật, lần sau đọc trước khi làm."** Claude ghi vào `my-rules.md` trong thư mục skill.

Muốn dùng giọng của bạn: thu xong, bỏ `voice.wav` vào thư mục phim, kèm file chữ có thời gian từng từ. Claude sẽ khớp hành động vào đúng từ.

## Hay gặp
- **Chrome not found, ffmpeg not found:** đặt biến môi trường `CHROME` hoặc `FFMPEG` bằng đường dẫn đầy đủ tới file chạy.
- **Xuất chậm hoặc đứng:** đóng bớt ứng dụng nặng, thêm `--jobs 1`. Rồi chạy lại lệnh, nó làm lại từ đầu.
- **no character called ...:** sai tên, xem `cast/CAST.md`.
- **Phim không có tiếng:** xem đã chạy `cues` và `mix` chưa, lúc xuất có `--audio` chưa. `python3 tools/sound.py missing <thư mục phim>` báo file nào còn thiếu.

Quyền dùng: xem `LICENSE.txt`. Video bạn làm ra là của bạn, kiếm tiền thoải mái. Gói này thì không được bán.
