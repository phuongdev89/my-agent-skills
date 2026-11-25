---
name: kich-ban-giaosubut
description: Viết kịch bản YouTube tiếng Việt kiểu kênh Giáo Sư Bút - truyện What If kể ngôi "bạn" dạng truyện ngắn tình cảm / sinh tồn ("Sẽ Ra Sao Nếu Bạn Kẹt Dưới Hầm 3 Tháng Với Crush?", "Nếu Trái Đất Chỉ Còn 2 Người?", "Nếu Bạn Nhìn Thấy Thời Gian Sống Còn Lại Của Mọi Người?") dài 12-20 phút, có tên nhân vật Việt, thoại ngắn, bộ đếm NGÀY x/y, mô-típ gài đầu trả cuối; voiceover-ready 1 giọng đọc (file voice tách đoạn bằng | + bản trơn cho phần mềm khác), kế hoạch hình cho bộ dựng người que vẽ bằng code, gói 10 tiêu đề + 3 phương án thumbnail (prompt ảnh AI khoá phong cách + chữ) + mô tả + tag, gợi ý đề tài có quét kênh đối thủ. Dùng khi gọi /kich-ban-giaosubut, nói "viết kịch bản giáo sư bút", "kịch bản kẹt với crush", "kịch bản nếu bạn kiểu truyện", "gợi ý đề tài giáo sư bút", hoặc dán kịch bản đối thủ ngách này để viết bản mới.
---

# Kịch bản kiểu kênh Giáo Sư Bút ("Nếu bạn…" dạng truyện ngắn)

Trao đổi với người dùng bằng **tiếng Việt**. Đã có đề tài thì không hỏi lại: chọn mặc định, ghi một dòng giả định ở đầu câu trả lời rồi làm luôn.

Video do `/lam-video-giaosubut` vẽ hoàn toàn bằng code. Chỉ **thumbnail** cần 1 ảnh AI (prompt nằm trong `05-PACKAGE`).

**Đọc `references/cau-truc.md` trước khi viết.** Gợi ý đề tài dùng `references/de-tai.md`.

## 1. Đầu vào
- **Gọi lệnh mà không ghi gì:** gợi ý 10 đề tài (mục 6). Chỉ ở chế độ này mới hỏi người dùng chọn số.
- **Một tình huống "Nếu bạn…":** viết trọn bài.
- **Kịch bản đối thủ dán vào:** rút khung, nhịp, mô-típ, cách gài – trả. Viết **đề tài khác** hoặc **góc khác hẳn** (nơi kẹt khác, quan hệ khác, biến cố khác). Không dịch, không viết lại từng đoạn, không dùng lại tên nhân vật, bài hát, câu thoại, mô-típ của họ.
- **Phần 2 của truyện đã có:** đọc file 01 và 03 của phần trước trong `projects/`, giữ tên nhân vật, màu áo, mốc ngày, mô-típ; mở bằng 1–2 câu nhắc lại rồi vào biến cố mới.
- **Tuỳ chọn:** độ dài (chuẩn 15 phút ≈ 3.400 chữ; dài 20 phút ≈ 4.500 chữ; ngắn 11 phút ≈ 2.500 chữ), tên kênh + câu chào cuối (đọc `KENH.txt` ở thư mục gốc dạng `TEN_KENH: ...`, `CAU_CHAO: ...`; chưa có thì hỏi 1 lần rồi lưu).

## 2. Nghiên cứu
Truyện là giả tưởng nhưng chi tiết phải thật: cách sinh tồn (lọc khí, nước, khẩu phần), quy trình sơ tán, thông số thiên tai, y tế cơ bản. Có công cụ tìm web thì kiểm 3–5 chi tiết kỹ thuật, ghi nguồn vào 03-HINH (mục Nguồn). Không kiểm được thì viết định tính. Thiên tai / thảm hoạ luôn có câu "Trong câu chuyện giả tưởng này…" khi nhắc lần đầu.

## 3. Đầu ra
Lưu vào `projects/<NN>-<slug>/` trong thư mục đã kết nối (không có thì gửi qua chat). `slug` không dấu, nối gạch ngang.

1. **`01-SCRIPT-<slug>.txt`** — bản đọc liền mạch.
   - Không tiêu đề phần, không markdown, không chú thích, không ghi thời lượng.
   - Thoại trong ngoặc kép. Đoạn văn cách nhau 1 dòng trống. Dòng cuối: số chữ và thời lượng ước tính (≈ 225 chữ/phút).
2. **`02-VOICE-<slug>.txt`** — bản cho tool voice của H2. **Một giọng đọc**, chữ trơn, mỗi đoạn một dòng, cuối đoạn có ` |`, **đoạn cuối không có `|`**:
   ```
   Giả sử bạn bị kẹt dưới một cái kho ba tháng với đúng người mình thích. |
   Nghe cũng lãng mạn đấy chứ. |
   Khoan.
   ```
   - Mỗi đoạn 1–3 câu, tối đa 40 chữ; ngắt ở chỗ đổi hình hoặc đổi người nói. Thoại là đoạn riêng, bỏ ngoặc kép.
   - Tool voice: bật **Auto Split**, ô ký tự **chỉ để `|`** → `1.mp3`, `2.mp3`… Không `#`, không tiêu đề, không dòng trống. UTF-8.
3. **`02-VOICE-TRON-<slug>.txt`** — **cùng lời, cùng chữ** với file 02 nhưng **không có ký tự `|`**: mỗi đoạn 1 dòng, các đoạn văn (đổi cảnh / đổi ngày) cách nhau 1 dòng trống, để dán thẳng vào ElevenLabs, Minimax, CapCut… đọc gộp 1 file.
   - Tự kiểm: bỏ `|` ở file 02 rồi so từng chữ phải khớp file này; file này không còn ký tự `|`.
4. **`03-HINH-<slug>.md`** — kế hoạch hình cho bộ dựng:
   - **Dàn nhân vật:** tên trong truyện → mã bộ dựng (`ban` nam chính hoodie xanh dương · `crush` nữ chính hoodie vàng đuôi ngựa · `bangai` · `banthan` · `me` · `ba` · `ong` · `ba_ngoai` · `em` · `emgai` · `thay` · `cogiao` · `bacsi` · `baoho` · `congan` · `kexau` · `qua1–4`).
   - **Bảng bối cảnh (bắt buộc, bản 1.1):** ≥ 1 nơi mới / 1 phút video (video 15 phút ≥ 12 nơi), ghi theo đoạn: số đoạn → `set` + `gio` (sáng/chiều/đêm) + góc. Chọn trong thư viện `references/thu-vien-canh.md` (30 nơi mới: `sieuthi sieuthi2 taphoa chosang cantin caphe kytucxa nhatro nhaque hanhlangcc santhuong hamxe thangmay xebuyt toatau sanga tauca phongap baibien daohoang rung dongruong bosong congvien phobohoang thuvien hoitruong phongbenh phongthinghiem vutru`) + bộ riêng của kênh: `ham lophocsang truongdem hanhlangdem congviendem phomaiton phongkhach phongngu bep lophoc hem duong benhvien quan`. Mỗi hồi tưởng, tưởng tượng, đoạn "ngày N" mới, đoạn di chuyển → một nơi riêng. Truyện kẹt 1 chỗ thì vẫn chia khu (vd siêu thị: dãy mì, quầy thu ngân, kho, tầng hai, sân thượng, cửa sổ nhìn ra phố) và chèn hồi tưởng / ngoài trời.
   - **Chữ trên hình:** mỗi câu nhãn chỉ 1 lần cả video; ghi kiểu chữ (`vang sticker viettay chimui gachxoa goChu`), xoay vòng.
   - **Mốc biển LED** `NGÀY x/y` theo đoạn (số đoạn trong file 02).
   - **Đồ vật được kể tên** cần nhãn vàng (theo đoạn).
   - **Cảnh đặc biệt:** bản đồ đường đi (điểm, khoảng cách, đoạn kẹt), tin nhắn điện thoại (người gửi + nội dung), giấy viết tay, bong bóng tưởng tượng, đèn pin / nón đèn.
   - **Thoại:** số đoạn → ai nói.
   - **Mô-típ:** tên mô-típ, đoạn gài, các đoạn nhắc lại, đoạn trả.
   - **Kế hoạch nhạc** (`curious lofi mystery emotional tension sad sorrow hope resolve`) và **Tắt nhạc**: số đoạn cần DROP.
   - **Nguồn.**
5. **`05-PACKAGE-<slug>.md`**:
   - **10 tiêu đề** (Viết Hoa Mỗi Chữ, 35–75 ký tự). Công thức: `Sẽ Ra Sao Nếu Bạn [tình huống] Với [người]?` · `Nếu Bạn [năng lực / tình huống]? Điều Gì Sẽ Xảy Ra?` · `Nếu [thế giới đổi], Chỉ Còn [Bạn / Tớ Và Cậu]?` · `[A] Đấu [B]: Ai Mới Là Người Thắng?`. Đánh dấu 1 tiêu đề khuyên dùng.
   - **3 phương án thumbnail**, mỗi phương án gồm:
     - **Prompt ảnh AI** (tiếng Anh) = KHOÁ PHONG CÁCH ẢNH trong `references/thumbnail.md` + mô tả cảnh: ai, ở đâu, tư thế, biểu cảm cực mạnh, vật/biển số phát sáng, nguồn sáng neon; luôn kết bằng "top 25% empty for title, no text".
     - **Chữ:** `dong1` trắng + `dong2` vàng, tổng 2–4 từ, có "?!" / "…" / "!" (vd "KẸT VỚI | CRUSH?!", "CHỈ CÒN | 2 NGƯỜI…", "NGÀY 1 | NGÀY 60").
     - **Biển neon / mũi tên chú thích** nếu có (vd biển đỏ "DÂN SỐ: 2", "48 GIỜ"; mũi tên "BẠN", "CRUSH").
     Ba phương án khác bố cục: hai người đối diện · một người + đám đông / vật lớn · chia đôi trước–sau. Đánh dấu 1 phương án khuyên dùng.
   - **Mô tả YouTube:** 2 câu tóm tắt kết bằng nút thắt; 6–8 mốc chương (điền giây sau khi dựng); câu hỏi bình luận; lời mời đăng ký; hashtag `#neubanla #suseramao #<tênkênh>` + 2 riêng.
   - **20 tag** (< 450 ký tự), **bình luận ghim** dạng hỏi lựa chọn A/B.
   - **Ý tưởng Phần 2** (3 gạch) nếu truyện còn đất.

## 4. Quy trình viết
1. Chốt **tình huống + nơi kẹt / giới hạn + thời hạn (bộ đếm) + 2 nhân vật chính có tên + mô-típ lặp + biến cố cao trào + câu kết hai vế**.
2. Dàn ý 12 nhịp theo `cau-truc.md`, mỗi nhịp 1–2 dòng.
3. Viết file 01 một mạch. Đọc lại như người nghe: câu dài chặt bớt, số viết bằng chữ, đủ chi tiết Việt, thoại ngắn như nói thật.
4. Cắt đoạn ra file 02, sinh file 02-TRON. Viết 03, rồi 05.

## 5. Tự kiểm trước khi giao
- [ ] Bảng bối cảnh trong 03-HINH ≥ 1 nơi / phút (≥ 8), không đoạn nào quá ~30 giây ở cùng một khung nền; mọi câu nhãn chữ khác nhau.
- [ ] Đúng số chữ theo độ dài; câu trung bình 8–12 chữ; nhiều thoại ngắn (≥ 25 câu thoại cho bản 15 phút).
- [ ] Đủ 12 nhịp; có xin like ở ~15 giây đầu; có bộ đếm "Ngày N"; mô-típ gài ≥ 3 lần và trả ở cuối; ≥ 2 chi tiết hài nhỏ mỗi phút; cao trào có hành động cụ thể (không chỉ cảm xúc).
- [ ] ≥ 6 chi tiết đời sống Việt cụ thể (đồ ăn, trường lớp, Zalo, xe máy, tạp hoá…); tên nhân vật Việt; xưng hô "tớ – cậu" giữa hai bạn trẻ, "con – mẹ".
- [ ] Nhân vật trong chuyện tình cảm ≥ 18 tuổi (nói rõ "hai đứa đều qua mười tám") hoặc chỉ là tình bạn; không cảnh nóng, không máu me.
- [ ] Số viết bằng chữ, năm viết bằng chữ, không viết tắt, không ký hiệu.
- [ ] File 02: mỗi đoạn 1 dòng kết thúc ` |` (trừ đoạn cuối), ≤ 40 chữ, không dòng trống. File 02-TRON khớp từng chữ, không có `|`.
- [ ] Không dùng lại đề tài, cốt truyện, tên nhân vật, bài hát, câu chữ của kênh khác; không nhắc tên kênh khác.
- [ ] Cuối câu trả lời nói rõ bước tiếp: dùng tool voice của H2 → file `02-VOICE` (Auto Split chỉ ký tự `|`, mỗi đoạn 1 file); dùng phần mềm khác → file `02-VOICE-TRON` (đọc gộp 1 file, bộ dựng chạy `prep_voice --single`). Sau đó tạo ảnh thumbnail theo prompt trong 05 và gọi `/lam-video-giaosubut`.

## 6. Gợi ý đề tài
Đưa ra 10 đề, mỗi đề một dòng: tiêu đề · nơi kẹt / giới hạn + thời hạn · cặp nhân vật · mô-típ gợi ý · tiềm năng (1–3 sao theo `de-tai.md`).

**Tránh đề đối thủ và đề đã làm:**
1. Đọc `DOI-THU-GIAOSUBUT.txt` ở thư mục gốc của người dùng (nếu có) và danh sách `projects/`.
2. Có trình duyệt (built-in browser hoặc Claude in Chrome): mở `https://www.youtube.com/@GiaoSuBut/videos` (và kênh khác người dùng đưa), chờ ~5 giây, chạy JavaScript đọc `window.ytInitialData`, gom tiêu đề, lượt xem, ngày đăng từ các phần tử `lockupViewModel` (`metadata.lockupMetadataViewModel.title.content` và `metadataRows[].metadataParts[].text.content`). Ghi đè `DOI-THU-GIAOSUBUT.txt` kèm ngày cập nhật. Đề nào đối thủ bùng view (> 100 nghìn) thì **không làm lại y hệt** mà tìm góc khác cùng "công thức cảm xúc".
3. Không có trình duyệt: dùng kho đề trong `de-tai.md`, báo người dùng một dòng.
