# Xem trước, xuất bản cuối, kiểm tra

## Xuất
- **Quét lỗi nhanh:** `node render.mjs --project projects/<slug> --check --scale 0.25`. Lệnh liệt kê cảnh lỗi và ảnh AI còn thiếu.
- **Ảnh tổng hợp:** `node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.8`. Lệnh vẽ 1 khung mỗi cảnh, lấy ở 80% thời lượng cảnh để nhãn đã hiện đủ.
  - Chỉ vẽ một số cảnh: thêm `--ids s010,s011`.
- **Xem trước:** `node render.mjs --project projects/<slug> --from 0 --to 30 --scale 0.5`, ra file `build/preview.mp4` (có voice).
- **Bản cuối + trộn âm:** chạy nền một chuỗi (vẽ → ghép → `tools/mix.py`), không ngồi chờ:
  ```bash
  mkdir -p projects/<slug>/build && nohup node render.mjs --project projects/<slug> --mix > projects/<slug>/build/render.log 2>&1 &
  ```
  Log in số khung mỗi giây và thời gian còn lại; `build/progress.jsonl` ghi tiến độ máy đọc được (`render` → `concat` → `mix` → `done`, hoặc `error`). Khung treo quá 60 giây (`--frame-timeout`) hoặc trang nạp quá 120 giây (`--boot-timeout`) thì luồng đó tự mở lại trình duyệt và làm tiếp đúng khung đó, các luồng khác vẫn chạy; chỉ khi một luồng hỏng 3 lần liên tiếp mới dừng với mã lỗi và dòng `LOI RENDER: ...`. Log ghi rõ đang chờ gì (font, ảnh nền nào).
- **Chỉ trộn lại âm:** `python tools/mix.py --project projects/<slug>`, ra file `out/<tiêu đề>.mp4`.
- **Tốc độ tham khảo:**
  - Máy cloud 2 nhân, 1080p: khoảng 6–8 khung/giây, tức 3–5 phút xuất cho 1 phút video.
  - Cảnh bản đồ được lưu đệm thành ảnh nên không chậm hơn cảnh khác.
  - 720p nhanh hơn khoảng 2 lần.
  - Máy bàn nhiều nhân: thêm `--workers 4` để nhanh hơn nữa.
  - Trong Studio mặc định 3 luồng (biến `H2_RENDER_WORKERS`); đừng tự tăng `--workers` trong Studio: container chỉ có 3 CPU / 6 GB, nhiều luồng hơn chậm hơn và dễ treo. Người dùng bảo xuất lại (lần trước treo / `LOI RENDER`) thì được giảm luồng: thêm `--workers 2` (hoặc `1`) vào cùng lệnh nền trên.

## Danh sách kiểm tra (mỗi ảnh tổng hợp)
- [ ] Không có khung "THIẾU MẪU", "THIẾU SHOT", "THIẾU ẢNH" hay chữ đỏ "LOI".
- [ ] Hình khớp câu đọc. Nhãn hiện đúng chữ được đọc.
- [ ] Chữ tiếng Việt đủ dấu, không tràn mép (cách mép ít nhất 6%), không đè lên mặt nhân vật.
- [ ] Mỗi cảnh 1 ý chính, tối đa 3 nhãn.
- [ ] Màu áo đúng `story/bible.md`: "bạn" hoodie cam, tóc dựng sợi.
- [ ] Phụ đề karaoke đúng chữ, không đè mặt; tên kênh vàng góc trái dưới đúng tên kênh của người dùng (không phải "TÊN KÊNH").
- [ ] Nền xoá phông sâu, tông phim ấm; cảnh giải thích luật dùng giấy kẻ dòng; câu chốt dùng dải đỏ.
- [ ] Thumbnail: ảnh AI đúng khoá phong cách (đầu đen bóng 3D, mắt trắng to, hoodie cam, ánh tím xanh), không chữ trong ảnh; chữ code không đè mặt.
- [ ] Đa dạng: không quá 3 cảnh liền cùng mẫu, trừ chuỗi liệt kê cố ý.
- [ ] Không cảnh nào đứng yên quá 8 giây mà không có gì mới hiện ra.
- [ ] Âm thanh: lời rõ, nhạc nhỏ, SFX thưa, tổng khoảng −14 LUFS.

## Lỗi thường gặp
- **"THIẾU MẪU xxx":** `tpl` gõ sai tên. Xem danh sách mẫu trong `mau-canh.md`.
- **Thumbnail ra nền tạm có dòng "nen tam":** chưa có `projects/<slug>/anh/THUMB.png`. Chép ảnh AI vào (đúng tên) rồi chạy lại `--thumb`.
- **Nhãn không hiện:** cụm chữ trong `at` không khớp lời đọc. Mở `timeline/words.json` xem chữ thật, hoặc ghi số giây.
- **Chữ hiện font mặc định, mất dấu:** thiếu gói font. Chạy `npm install` trong `h2-2d-studio`.
- **"Khong nap duoc pack chipsieunang":** thiếu `packs/chipsieunang`. Chép lại kit của plugin rồi `npm install`.
- **"Khong khoi dong duoc player":** `shots.json` hoặc `config.json` sai cú pháp JSON.
- **Video dài hoặc ngắn hơn voice:** `story.duration` phải bằng `end` của cảnh cuối.
- **Voice lệch câu:** xem `timeline/transcript.txt`. Chế độ mỗi đoạn một file: số file voice phải bằng số đoạn trong file 02, tên file có số thứ tự. Nếu tool tạo nhiều file hơn số đoạn, thì Auto Split còn để các dấu `. , ; : ! ?`: chỉ để lại `|` rồi tạo lại. Chế độ file gộp: câu nào lệch thì sửa `start` trong `timeline/lines.json`, hoặc thêm `--whisper small --lang vi`.
- **Windows:** đặt đường dẫn có dấu cách trong ngoặc kép. Dùng `python` hoặc `py -3` thay cho `python3`.
