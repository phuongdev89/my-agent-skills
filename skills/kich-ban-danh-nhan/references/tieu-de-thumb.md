# Tiêu đề, thumbnail, mô tả — danh nhân người que (kênh tiếng Anh)

Tiêu đề, chữ thumbnail, mô tả, tag đều **tiếng Anh**. Trao đổi với người dùng vẫn tiếng Việt.

## Tiêu đề video dài (10 phương án, ★ 2 khuyên dùng)
Công thức ăn khách của ngách tiểu sử tiếng Anh, tự viết mới mỗi bài:
1. **Hiểu lầm + đính chính:** "The Apple Never Fell on Newton's Head. The Truth Is Stranger."
2. **Nghịch lý đời người:** "The Left-Behind Child Who Weighed the Universe" / "She Died Poor. Then She Became Immortal."
3. **Con số + cái giá:** "20 Years to Prove One Falling Apple" / "At 84, He Still Hated a Dead Man"
4. **Câu hỏi:** "Why Did Newton Hide His Greatest Discovery for 20 Years?"
5. **Đối đầu:** "Newton vs Leibniz: The Dirtiest War in Science"
6. **"The Man/Woman Who...":** "The Woman Who Glowed in the Dark" (Curie), "The Man Who Heard Music He Could Not Hear" (Beethoven)

Luật: có tên danh nhân trong tiêu đề (khán giả tìm theo tên), ≤ 60 ký tự phần chính, không hứa điều bài không trả, không giật tít sai sự thật (đính chính giai thoại được phép vì bài thật sự đính chính). Title case kiểu YouTube tiếng Anh. Tập liền nhau đổi công thức.

## Thumbnail (3 phương án)
Mặc định vẽ bằng code qua `thumb()` của pack `danhnhan` (xem mau-canh.md của `/lam-video-danh-nhan`). Công thức: 1 nhân vật bán thân lớn một bên (35–50% khung, đúng preset/trang phục chặng nổi tiếng nhất) + 1 đạo cụ biểu tượng to (quả táo, bóng đèn, lăng kính) + 1 ký hiệu đỏ (biển cấm đè lên giai thoại sai, dấu ? đỏ, mũi tên) + chữ tiếng Anh 2–4 từ IN HOA trắng viền đen góc trên, **không lặp chữ trong tiêu đề**.

Ví dụ Newton:
- A: `newtonYoung` bán thân phải, quả táo to trái có biển cấm đỏ, chữ "IT NEVER HIT HIM!"
- B: `newtonOld` tóc bạc, quả táo + Mặt Trăng hai đầu mũi tên đỏ, chữ "20 YEARS LATER..."
- C: chia đôi trẻ/già, chữ "WHO LIED?"

Mỗi phương án ghi kèm khối code `thumb({...})` đầy đủ trong file 05 để bộ dựng chạy ngay. Thu nhỏ còn đọc được chữ, mặt không bị che, đạo cụ nhận ra trong 1 giây.

Tuỳ chọn ảnh AI (khi người dùng muốn): prompt khoá phong cách người que đầu tròn trắng viền nâu đen, trang phục đúng thời đại, nền mờ sâu, chừa 25% trên cho chữ, NO text. Nhân vật lịch sử vẽ cách điệu, không photorealistic mặt người thật.

## Mô tả YouTube (tiếng Anh)
- 2–3 câu mở: nghịch lý trung tâm + lời hứa của bài, có tên danh nhân và năm sinh–mất.
- Chapters theo chặng đời: `00:00 The apple never hit him` / `01:12 The left-behind child` / ... (giờ ước tính theo tỉ lệ khung, bộ dựng chỉnh lại theo voice thật).
- Mục nguồn rút gọn: 3–5 nguồn chính (bảo tàng/đại học) — tăng uy tín, khán giả ngách này kiểm chứng.
- 1 câu hỏi bình luận khớp câu kết bài.
- Tag 15–25 tiếng Anh: tên danh nhân, "biography", "life of ...", lĩnh vực, nhân vật liên quan, "stickman animation", "history animation".

## Short
5 tiêu đề tiếng Anh ngắn có tên + nghịch lý, mô tả 1–2 câu + 3–5 hashtag (#biography #history #newton...). Phụ đề Short tiếng Anh 1–3 chữ IN HOA. Không thumbnail riêng.
