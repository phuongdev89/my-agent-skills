---
name: kich-ban-danh-nhan
metadata:
  version: "2.5.2"
description: Viết kịch bản YouTube TIẾNG ANH về cuộc đời danh nhân thế giới cho khán giả quốc tế (Newton, Curie, Einstein, Leonardo da Vinci, Edison, Tesla, Cleopatra, Alexander, Mozart...) cho video người que vẽ bằng code - video dài 16:9 8-12 phút kể trọn đời theo chặng (mở bằng khoảnh khắc nổi tiếng nhất nhưng hiểu sai nhất, quay về tuổi thơ, sợi chỉ đỏ tính cách, cao trào, mặt tối, di sản) hoặc Short 9:16 60-90 giây một nghịch lý đời người; kỷ luật sự thật 3 tầng chắc chắn/giai thoại/tranh cãi, mọi dữ kiện có nguồn, không bịa câu nói; voiceover-ready 1 giọng (file voice tách | + bản trơn), kế hoạch hình theo chặng tuổi/trang phục, gói 10 tiêu đề + 3 phương án thumbnail + mô tả + tag, gợi ý danh nhân theo nhóm. Dùng khi gọi /kich-ban-danh-nhan, nói "viết kịch bản danh nhân", "kịch bản cuộc đời Newton/Curie/...", "làm video tiểu sử người que", "gợi ý danh nhân", hoặc dán kịch bản đối thủ ngách tiểu sử để viết bản mới.
---

# Kịch bản danh nhân thế giới (người que tiểu sử)

Phiên bản **2.5.2**. Tổng quan: [README.md](README.md). Lịch sử: [CHANGELOG.md](CHANGELOG.md).

Trao đổi với người dùng bằng **tiếng Việt**. Kịch bản, tiêu đề, mô tả, chữ thumbnail và phụ đề mặc định **tiếng Anh** (kênh quốc tế, Phương chốt 23/12/2026); chỉ khi người dùng nói rõ "bản tiếng Việt" mới viết tiếng Việt, giữ nguyên khung, đổi chuẩn độ dài (mục 2).

Định vị kênh là **Visual Wikipedia**: phim kể chuyện cuốn hút nhưng xem xong phải hiểu đủ và biết mặt thật. Hoạt hình 2D diễn họa tình huống/sơ đồ; chân dung thật, người liên quan, tư liệu gốc, bản đồ thật, di tích hôm nay và further reading là bắt buộc theo blueprint v2.5. Kịch bản phải ghi rõ năm, nơi, tuổi nhân vật, trang phục thời đại, đạo cụ biểu tượng và slot tư liệu thật cho từng chặng.

Đọc trước khi viết: `../lam-video-danh-nhan/references/visual-wikipedia-editable-v25.md` (6 nhóm tư liệu + Editable-First — bắt buộc), `references/cau-truc.md` (khung 9 nhịp + giọng), `references/nghien-cuu-va-su-that.md` (kỷ luật dữ kiện — bắt buộc), `references/episode-spec.md` (hợp đồng máy đọc v2 — bắt buộc), `references/tieu-de-thumb.md` trước khi làm file 05, `references/de-tai.md` khi gợi ý đề tài. Ví dụ: `examples/newton/` gồm kịch bản mẫu rút gọn, kế hoạch hình, gói tiêu đề và `episode_spec.json` mở đầu Newton 74s thật.

---

## 1. Đầu vào
- **Luôn chốt mục** (hỏi 1 lần, bỏ câu đã rõ):
  - **Video dài** — 16:9, 8–12 phút, kể trọn đời. Mặc định khi người dùng chỉ nói tên danh nhân.
  - **Short** — 9:16, 60–90 giây, một nghịch lý / một khoảnh khắc của đời người đó.
- **Chỉ có tên danh nhân:** viết trọn, không hỏi thêm. Chọn góc kể mạnh nhất (mục 3), ghi 1 dòng giả định ở đầu câu trả lời.
- **Gọi lệnh không ghi gì:** gợi ý 10 danh nhân theo `references/de-tai.md`, hỏi chọn số.
- **Kịch bản đối thủ dán vào:** rút khung, nhịp, loại dữ kiện; viết **danh nhân khác** hoặc **góc khác hẳn** (chặng đời khác, nghịch lý khác, câu kết khác). Không dịch, không dùng lại câu chữ, so sánh, câu kết của họ.
- Tuỳ chọn: độ dài, góc kể (thiên tài cô độc / kẻ bị coi thường / người đổi luật chơi / mặt tối), tên kênh + câu chào cuối (đọc `KENH.txt` nếu có: `TEN_KENH:`, `CAU_CHAO:`; chưa có thì không bịa, bỏ câu chào kênh).

## 2. Độ dài chuẩn
| Mục | Thời lượng | Tiếng Anh (mặc định) | Tiếng Việt (khi được yêu cầu) |
|---|---|---|---|
| Dài chuẩn | 9–11 phút | ~1.700–2.000 từ (≈185 từ/phút) | ~1.900–2.300 chữ (≈205 chữ/phút) |
| Dài ngắn | 7–8 phút | ~1.350 từ | ~1.500 chữ |
| Short | 60–90 giây | 180–260 từ | 200–300 chữ |

## 3. Chốt góc kể trước khi viết (1 câu mỗi thứ)
1. **Nghịch lý trung tâm:** điều khán giả tưởng đúng mà sai, hoặc điều không ai ngờ về người này. Ví dụ Newton: "Quả táo không rơi trúng đầu ông, và ông mất 20 năm mới chứng minh được điều quả táo gợi ra."
2. **Sợi chỉ đỏ:** một tính cách / một câu hỏi ám ảnh chạy suốt đời, nhắc lại 3 lần (gài ở tuổi thơ, trả ở cao trào, đảo ở kết). Ví dụ Newton: "Không tin ai, tự kiểm chứng mọi thứ — kể cả ánh sáng."
3. **Khoảnh khắc mở bài = cao trào:** cảnh nổi tiếng nhất của đời người đó, mở giữa cảnh, cuối bài quay lại đúng cảnh đó với hiểu biết mới.
4. **Cái giá:** người này mất gì vì thiên tài / tham vọng của mình (tình thân, sức khoẻ, danh dự, tự do). Không có cái giá thì không có câu chuyện, chỉ có bài giảng.

## 4. Nghiên cứu (bắt buộc, xem references/nghien-cuu-va-su-that.md)
- Lập **bảng niên biểu** trước khi viết: năm — tuổi — nơi — sự kiện — tầng sự thật (chắc chắn / giai thoại / tranh cãi) — nguồn.
- Video dài: 12–20 dữ kiện kiểm được. Short: 5–8.
- Mọi năm, con số, câu trích dẫn phải mở nguồn kiểm. Ưu tiên: bảo tàng, đại học, bách khoa toàn thư có chú thích, thư viện quốc gia, trang chính thức của di tích/tổ chức mang tên nhân vật.
- Giai thoại nổi tiếng (táo rơi trúng đầu, Edison "1% thiên tài", Einstein trượt toán) **không xoá, không kể như thật**: dùng làm móc mở bài rồi đính chính trong bài. Đó là đặc sản của ngách này.
- Câu nói nổi tiếng: chỉ dùng khi truy được nguồn gốc (thư, sách, bài phát biểu). Không truy được thì viết "người ta kể rằng ông từng nói..." hoặc bỏ.
- Ghi link nguồn vào `03-HINH`, mục Nguồn. Không đưa link vào lời đọc.

## 5. Đầu ra
Lưu vào `projects/<NN>-<slug>/` (slug tiếng Anh không dấu, ví dụ `newton-apple`). Không có thư mục kết nối thì gửi qua chat, vẫn đủ 6 đầu ra dưới đây.

1. **`01-SCRIPT-<slug>.txt`** — bản đọc liền mạch, không tiêu đề phần, không markdown, không chú thích. Đoạn cách 1 dòng trống. Dòng cuối: số chữ + thời lượng ước tính.
2. **`02-VOICE-<slug>.txt`** — cho tool voice: chữ trơn, mỗi đoạn 1 dòng kết ` |`, đoạn cuối không `|`, không dòng trống, không `#`. Mỗi đoạn 1–2 câu, ≤ 30 từ, ngắt ở chỗ đổi hình / đổi chặng. Bỏ `|` ghép lại khớp từng chữ file 01. Tool bật Auto Split, ô ký tự chỉ `|`.
3. **`02-VOICE-TRON-<slug>.txt`** — cùng lời, không `|`, mỗi đoạn 1 dòng, đoạn cách 1 dòng trống (ElevenLabs/Minimax/CapCut đọc gộp).
4. **`03-HINH-<slug>.md`** — kế hoạch hình cho `/lam-video-danh-nhan`:
   - **Bảng niên biểu** (năm, tuổi, nơi, sự kiện, tầng sự thật, nguồn).
   - **Các chặng:** khoảng đoạn theo số đoạn file 02, năm, nơi, `bg` + `time` gợi ý, preset nhân vật chính theo tuổi (`kidHero` → `newtonYoung`/`scholar17`/`artist`/`inventor`/`womanScholar`/`philosopher`... → bản già), dấu hiệu nhận diện cố định (tóc, màu áo), đạo cụ biểu tượng của chặng (`apple`, `prism`, `telescope`, `book`, `coin`, `moon`, `bulb`...).
   - **Nhân vật phụ:** vai trò + preset + màu áo cố định (mẹ, thầy, đối thủ, người bảo trợ). Không mô tả mặt người thật.
   - **Cảnh sơ đồ / bản đồ / bảng phấn** cần có: đoạn số mấy, vẽ gì (quỹ đạo, dòng thời gian, so sánh con số).
   - **Nhạc theo phần + mục Tắt nhạc** (1–3 số đoạn, thường là câu đính chính giai thoại và câu kết).
   - **Nguồn** (link đầy đủ).
5. **`episode_spec.json`** — hợp đồng máy đọc theo `references/episode-spec.md`: schema/version, cast/age states, segments với fact tier/source/pause/music/visual requirements dạng object/pronunciation watch/beat hints, thumbnail concepts, Short hooks theo segment range. Không thay các file người đọc; excerpt phải ghi `scope`, không bịa segment chưa có.
6. **`05-TIEU-DE-<slug>.md`** — theo `references/tieu-de-thumb.md`: 10 tiêu đề (★ 2 khuyên dùng), 3 phương án thumbnail (chữ 2–4 từ + bố cục + tham số `thumb()` hoặc prompt ảnh AI nếu chọn), mô tả YouTube có chapters theo chặng đời, 15–25 tag. Short: 5 tiêu đề + mô tả ngắn + hashtag.

## 6. Cách viết (tóm tắt, chi tiết ở cau-truc.md)
1. Mở giữa khoảnh khắc nổi tiếng nhất, chỉ ra chỗ khán giả đang hiểu sai trong 2–3 câu cụt. Hứa sẽ quay lại cảnh này.
2. Quay về tuổi thơ: một cảnh nhỏ cho thấy sợi chỉ đỏ đã có từ bé.
3. 3–5 chặng đời, mỗi chặng: năm + nơi + tuổi (bộ dựng đổi trang phục), một thất bại hoặc cái giá, một bước ngoặt, một câu móc sang chặng sau. Câu hỏi tu từ mỗi 45–70 giây.
4. Ít nhất 1 lần **đánh đổ hiểu lầm phổ biến** bằng dữ kiện có nguồn.
5. Quay lại cảnh mở bài ở cao trào, kể lại bằng hiểu biết mới.
6. Mặt tối / tranh cãi kể thẳng, không tô hồng, không bôi đen: dữ kiện + "sử gia vẫn tranh cãi" khi chưa ngã ngũ.
7. Di sản tới hiện đại: vật, định luật, câu nói, địa danh còn sống hôm nay — quy về đời thường của khán giả quốc tế khi được.
8. Câu kết đảo đối xứng với tiêu đề. Không xin đăng ký kiểu sáo; tối đa 1 câu hỏi bình luận thật sự đáng trả lời.

Giọng tiếng Anh: kể ngôi thứ ba, thì hiện tại khi vào cảnh, câu ngắn 6–14 từ xen câu cụt chốt ý ("No bonk. Just a question."), hài khô nhẹ, so sánh đời thường quốc tế tự nghĩ mới mỗi bài. Không giảng bài, không "in this video we will...", không xin đăng ký, không liệt kê thành tích kiểu Wikipedia.

## 7. Tự kiểm trước khi giao
- [ ] Đúng mục và độ dài; mở bài là cảnh sẽ quay lại ở cao trào; sợi chỉ đỏ nhắc ≥ 3 lần; có câu kết đảo.
- [ ] Mọi năm/con số/câu trích có nguồn trong 03; giai thoại được gọi đúng tên là giai thoại; không bịa người, câu nói, con số.
- [ ] Mỗi câu vẽ được: chặng nào cũng rõ năm, nơi, tuổi, trang phục, đạo cụ.
- [ ] Số viết bằng chữ tiếng Anh trong lời đọc ("twenty years", "sixty times"); năm viết số ("1687") nếu giọng đọc đọc đúng. Tên khó đọc (Woolsthorpe, Principia, Leibniz) ghi cách đọc trong 03-HINH, chỉ viết lại phiên âm trong file voice khi TTS đọc sai.
- [ ] File 02 mỗi đoạn 1 dòng kết ` |` trừ đoạn cuối; ghép lại khớp file 01; file trơn khớp file 02 bỏ `|`.
- [ ] File 05 có 3 thumbnail, chữ không lặp tiêu đề; thumbnail kiểm 168×94 và 320×180.
- [ ] `episode_spec.json` hợp lệ, khớp 01/02/03/05; mọi danh từ cụ thể có asset_id + forbidden substitutes; beat verb thuộc registry 16; trigger word có thật trong segment.
- [ ] Cuối câu trả lời nhắc bước tiếp: gọi `/lam-video-danh-nhan` với `episode_spec.json`; skill video chạy Spec/Fact → Voice Freeze bằng `build_voice.py` (pause/word boundary/voice_hash) trước biên đạo. File 02 Auto Split chỉ là đường dự phòng khi người dùng tự thu voice ngoài.

## 8. Gợi ý đề tài
Theo `references/de-tai.md`: mỗi đề 1 dòng — tên danh nhân · nghịch lý trung tâm 1 câu · khoảnh khắc mở bài · tiềm năng 1–3 sao. Chấm sao: (1) ai cũng từng nghe tên; (2) có hiểu lầm phổ biến để đánh đổ; (3) đời có ít nhất 3 chặng kể thành cảnh được; (4) vẽ được bằng preset/đạo cụ sẵn có hoặc thêm preset rẻ. Quét danh sách `projects/` tránh trùng người đã làm; có trình duyệt thì quét kênh tiểu sử đối thủ học **loại góc** đang ăn khách, không chép đề tài.
