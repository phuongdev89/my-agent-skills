# Xem trước, xuất bản cuối, kiểm tra

## Xuất
- **Quét lỗi nhanh:** `node render.mjs --project projects/<slug> --check --scale 0.25`. Lệnh liệt kê cảnh lỗi và ảnh AI còn thiếu.
- **Ảnh tổng hợp:** `node render.mjs --project projects/<slug> --sheet --scale 0.4 --at 0.8`. Lệnh vẽ 1 khung mỗi cảnh, lấy ở 80% thời lượng cảnh để nhãn đã hiện đủ.
  - Chỉ vẽ một số cảnh: thêm `--ids s010,s011`.
- **Preview cổng 4:** render thật 60–90 giây đầu ở 1080p (`--from 0 --to 75 --scale 1`), chạy `tools/qa_final.py`, mở contact sheet bằng vision. PASS mới render full.
- **Bản cuối:** chạy nền rồi đọc log định kỳ:
  ```bash
  nohup node render.mjs --project projects/<slug> > projects/<slug>/build/render.log 2>&1 &
  ```
  Log in số khung mỗi giây và thời gian còn lại.
- **Trộn âm:** `python tools/mix_stems.py --project projects/<slug> --kit . --video build/video_silent.mp4 --out out/<tiêu đề>.mp4`, kèm stem report.
- **Tốc độ tham khảo:**
  - Máy cloud 2 nhân, 1080p: khoảng 6–8 khung/giây, tức 3–5 phút xuất cho 1 phút video.
  - Cảnh bản đồ được lưu đệm thành ảnh nên không chậm hơn cảnh khác.
  - 720p nhanh hơn khoảng 2 lần.
  - Máy bàn nhiều nhân: thêm `--workers 4` để nhanh hơn nữa.

## Danh sách kiểm tra (mỗi ảnh tổng hợp)
- [ ] Không có khung "THIẾU MẪU", "THIẾU SHOT", "THIẾU ẢNH" hay chữ đỏ "LOI".
- [ ] Hình khớp câu đọc. Nhãn hiện đúng chữ được đọc.
- [ ] Chữ tiếng Việt đủ dấu, không tràn mép (cách mép ít nhất 6%), không đè lên mặt nhân vật.
- [ ] Mỗi cảnh 1 ý chính, tối đa 3 nhãn.
- [ ] Màu nhân vật đúng như `story/bible.md`. Người dẫn chuyện luôn áo xanh nhạt.
- [ ] Ảnh AI đúng phong cách (viền đen, phẳng, pastel), không có chữ hay logo, không lệch tông giữa các ảnh.
- [ ] Bản đồ đúng vùng, ghim đúng chỗ, có Hoàng Sa và Trường Sa (Việt Nam) khi thấy Biển Đông.
- [ ] Đa dạng: không quá 3 cảnh liền cùng mẫu, trừ chuỗi liệt kê cố ý.
- [ ] Không đoạn gần bất động >1,5 giây; beat mở đầu trung bình 2–3,5s, thân bài 3–5s; idle không tính beat.
- [ ] Validator PASS: trigger đúng segment/occurrence/word boundary, prop đúng danh từ, không forbidden substitute, voice_hash khớp, clearance cổ áo/tay/label/prop đạt.
- [ ] 9:16: chủ thể ở giữa, không có gì quan trọng nằm dưới phụ đề.
- [ ] Âm thanh: lời rõ, nhạc nhỏ, SFX thưa, tổng khoảng −14 LUFS.

## Lỗi thường gặp
- **"THIẾU MẪU xxx":** `tpl` gõ sai tên. Xem danh sách mẫu trong `mau-canh.md`.
- **"THIẾU ẢNH A0xx":** chưa có file trong `projects/<slug>/anh/`. Chạy lại `tools/import_anh.py --dir` hoặc chép ảnh vào, tên file là mã ảnh.
- **Nhãn không hiện:** cụm chữ trong `at` không khớp lời đọc. Mở `timeline/words.json` xem chữ thật, hoặc ghi số giây.
- **Chữ hiện font mặc định, mất dấu:** thiếu gói font. Chạy `npm install` trong `h2-2d-studio`.
- **"Khong nap duoc pack danhnhan":** thiếu `packs/danhnhan`, `packs/doodle` (bản đồ dùng chung) hoặc gói `world-atlas`, `topojson-client`. Chép lại kit rồi `npm install`.
- **"Khong khoi dong duoc player":** `shots.json` hoặc `config.json` sai cú pháp JSON.
- **Video dài hoặc ngắn hơn voice:** `story.duration` phải bằng `end` của cảnh cuối.
- **Voice lệch câu:** xem `timeline/transcript.txt`. Chế độ mỗi đoạn một file: số file voice phải bằng số đoạn trong file 02, tên file có số thứ tự. Nếu tool tạo nhiều file hơn số đoạn, thì Auto Split còn để các dấu `. , ; : ! ?`: chỉ để lại `|` rồi tạo lại. Chế độ file gộp: câu nào lệch thì sửa `start` trong `timeline/lines.json`, hoặc thêm `--whisper small --lang en`.
- **Windows:** đặt đường dẫn có dấu cách trong ngoặc kép. Dùng `python` hoặc `py -3` thay cho `python3`.
