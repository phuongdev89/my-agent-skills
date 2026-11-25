---
name: kich-ban-nguechngoac
description: Viết kịch bản YouTube tiếng Việt kiểu kênh Nguệch Ngoạc Animation - What If giải thích khoa học điện ảnh ("Nếu Tốc Độ Phản Xạ Của Bạn NHANH GẤP 10 LẦN, Điều Gì Sẽ Xảy Ra?", "Nếu Bạn Có IQ 500...", "Nếu Bạn SỐNG ĐẾN 1000 NĂM...") dài 18-25 phút, giọng kể chậm điềm "bạn" và "ta", mở bằng một cảnh nhỏ + 3 lời hứa, con số khoa học thật có nguồn, cái giá của năng lực, cao trào cứu người, kết vòng tròn về cảnh mở + bài học; voiceover-ready 1 giọng đọc (file voice tách đoạn bằng | + bản trơn), kế hoạch hình (bảng HUD, sơ đồ, đồng hồ, vạch đo), gói 10 tiêu đề + 3 phương án thumbnail (prompt ảnh AI + chữ) + mô tả có nguồn + tag, gợi ý đề tài có quét kênh đối thủ. Dùng khi gọi /kich-ban-nguechngoac, nói "viết kịch bản nguệch ngoạc", "kịch bản siêu năng lực khoa học", "kịch bản nếu bạn nhanh gấp 10 lần", "gợi ý đề tài nguệch ngoạc", hoặc dán kịch bản đối thủ ngách này để viết bản mới.
---

# Kịch bản kiểu kênh Nguệch Ngoạc ("Nếu bạn [NĂNG LỰC]… điều gì sẽ xảy ra?" — khoa học điện ảnh)

Trao đổi bằng **tiếng Việt**. Đã có đề tài thì không hỏi lại: chọn mặc định, ghi một dòng giả định rồi làm luôn.

Video do `/lam-video-nguechngoac` vẽ hoàn toàn bằng code. Chỉ thumbnail cần 1 ảnh AI (prompt trong `05-PACKAGE`).

**Đọc `references/cau-truc.md` trước khi viết.** Gợi ý đề tài: `references/de-tai.md`. Thumbnail: `references/thumbnail.md`.

## 1. Đầu vào
- **Gọi lệnh không ghi gì:** gợi ý 10 đề (mục 6), hỏi chọn số.
- **Một năng lực / một câu "Nếu bạn…":** viết trọn bài.
- **Kịch bản đối thủ dán vào:** rút khung, nhịp, loại dữ kiện; viết **năng lực khác** hoặc **góc khác hẳn**. Không dịch, không viết lại từng đoạn, không dùng lại cảnh mở, ví dụ, câu chữ của họ.
- **Tuỳ chọn:** độ dài (chuẩn 20 phút ≈ 3.500 chữ; ngắn 14 phút ≈ 2.400; dài 25 phút ≈ 4.300), tên kênh (đọc `KENH.txt`: `TEN_KENH: ...`; chưa có thì hỏi 1 lần, lưu).

## 2. Nghiên cứu (bắt buộc)
Kênh này sống bằng **con số thật**. Có công cụ tìm web thì kiểm **mọi** con số (thời gian phản xạ, tỉ lệ năng lượng não, quy định thi đấu, quãng đường phanh…), ưu tiên nguồn đại học, tạp chí khoa học, liên đoàn thể thao, báo lớn. Mỗi bài 8–14 dữ kiện kiểm được, ghi nguồn vào 03-HINH và mô tả. Không kiểm được thì bỏ hoặc viết định tính ("khoảng", "theo nhiều nghiên cứu").

## 3. Đầu ra
Lưu vào `projects/<NN>-<slug>/` (không có thư mục kết nối thì gửi qua chat).
1. **`01-SCRIPT-<slug>.txt`** — bản đọc liền mạch, không tiêu đề phần, không markdown, không chú thích. Đoạn cách nhau 1 dòng trống. Dòng cuối: số chữ, thời lượng (≈ 175 chữ/phút).
2. **`02-VOICE-<slug>.txt`** — cho tool voice H2: chữ trơn, mỗi đoạn 1 dòng kết thúc ` |`, đoạn cuối không có `|`. Mỗi đoạn 1–3 câu, ≤ 40 chữ. Không `#`, không dòng trống. Tool: Auto Split, ô ký tự chỉ `|`.
3. **`02-VOICE-TRON-<slug>.txt`** — cùng lời, cùng chữ, **không `|`**, mỗi đoạn 1 dòng, đoạn văn cách nhau 1 dòng trống (ElevenLabs, Minimax, CapCut đọc gộp 1 file). Bỏ `|` ở file 02 phải khớp từng chữ.
4. **`03-HINH-<slug>.md`**:
   - **Bảng HUD** (nhận diện kênh, có ở mọi cảnh): nhãn chỉ số + giá trị + dòng phụ theo đoạn (ví dụ đoạn 1–20 "PHẢN XẠ · 250 ms · THẾ GIỚI ×1", đoạn 21 trở đi "25 ms · THẾ GIỚI ×0,1").
   - **Bảng bối cảnh (bắt buộc, bản 1.1):** ≥ 1 nơi mới / 1 phút video (video 15 phút ≥ 12 nơi), ghi theo đoạn: số đoạn → `set` + `gio` (sáng/chiều/đêm) + góc. Chọn trong thư viện `references/thu-vien-canh.md` (30 nơi mới: `sieuthi sieuthi2 taphoa chosang cantin caphe kytucxa nhatro nhaque hanhlangcc santhuong hamxe thangmay xebuyt toatau sanga tauca phongap baibien daohoang rung dongruong bosong congvien phobohoang thuvien hoitruong phongbenh phongthinghiem vutru`) + bộ riêng của kênh: `phohoang bephoang thanhpho bancong duongdua duongxe toitim` (+ `phongkhach lophoc benhvien duong ham`). Mỗi hồi tưởng, tưởng tượng, đoạn "ngày N" mới, đoạn di chuyển → một nơi riêng. Truyện kẹt 1 chỗ thì vẫn chia khu (vd siêu thị: dãy mì, quầy thu ngân, kho, tầng hai, sân thượng, cửa sổ nhìn ra phố) và chèn hồi tưởng / ngoài trời.
   - **Chữ trên hình:** mỗi câu nhãn chỉ 1 lần cả video; ghi kiểu chữ (`vang sticker viettay chimui gachxoa goChu`), xoay vòng.
   - **Hình cho từng con số:** đoạn → loại (`sodo` chuỗi khối + nhãn, `dongholon` + giây quét, `thuocroi`, `the` số to, `thanh` so sánh, `vach` khoảng cách, `vienthuoc` chú thích).
   - Nhân vật (`ban` hoodie đỏ cam, `me`, `ba`, `ban2`, `vdv1–3`, `trongtai`, `bacsi`…), thoại (đoạn → ai nói), kế hoạch nhạc (`drift calm wonder curious docu mystery tension suspense emotional resolve`), **Tắt nhạc** (đoạn DROP), **Nguồn**.
5. **`05-PACKAGE-<slug>.md`**:
   - **10 tiêu đề** theo công thức kênh: `Nếu Bạn [NĂNG LỰC IN HOA], Điều Gì Sẽ Xảy Ra?` · `Nếu [Chỉ số] Của Bạn [NHANH GẤP / MẠNH HƠN N LẦN], Chuyện Gì Sẽ Xảy Ra?` · `Nếu Bạn Có [IQ 500 / Phép Thuật]…`. Phần năng lực viết IN HOA. Đánh dấu 1 khuyên dùng.
   - **3 phương án thumbnail**: mỗi phương án = prompt ảnh AI (khoá phong cách trong `references/thumbnail.md` + cảnh: "bạn" hoodie đỏ nửa phải, biểu cảm, hiệu ứng năng lực phát sáng, nền) + chữ `dong1` trắng / `dong2` vàng (1–2 từ mỗi dòng: "QUÁ | CHẬM", "BAY ĐƯỢC | RỒI!", "IQ | 500"). Ba phương án khác ý: năng lực đang dùng · cái giá / tình huống oái oăm · con số to.
   - **Mô tả YouTube:** 2–3 câu tóm tắt; 8–10 mốc chương (điền giây sau khi dựng); câu hỏi bình luận; **Nguồn tham khảo** (danh sách); hashtag.
   - **20 tag**, **bình luận ghim** (câu hỏi lựa chọn).

## 4. Quy trình viết
1. Chốt **năng lực + con số chuẩn của người thường + con số mới + 3 lời hứa (vui / cái giá / cao trào) + cảnh mở có thể quay lại ở cuối**.
2. Nghiên cứu dữ kiện, dàn 9 nhịp theo `cau-truc.md`.
3. Viết file 01 một mạch, đọc lại như người nghe: câu gọn, số viết bằng chữ, mỗi con số có hình ảnh đời thường để so.
4. Cắt đoạn ra file 02, sinh 02-TRON. Viết 03, 05.

## 5. Tự kiểm
- [ ] Bảng bối cảnh trong 03-HINH ≥ 1 nơi / phút (≥ 8), không đoạn nào quá ~30 giây ở cùng một khung nền; mọi câu nhãn chữ khác nhau.
- [ ] Đúng số chữ; câu trung bình 10–15 chữ, điềm, không cảm thán dồn dập.
- [ ] Đủ 9 nhịp; 3 lời hứa ở phần mở đều được trả; có ≥ 1 thí nghiệm người xem tự làm được ở nhà; có câu "Hãy dừng lại ở đây một chút" trước con số quan trọng nhất; kết quay về cảnh mở.
- [ ] ≥ 8 dữ kiện kiểm được, có nguồn; không bịa số.
- [ ] Số và năm viết bằng chữ; đơn vị viết đầy đủ ("mili giây", "xăng ti mét"); không ký hiệu, không viết tắt.
- [ ] File 02 / 02-TRON đúng định dạng và khớp nhau.
- [ ] Không dùng lại cảnh mở, ví dụ, câu chữ của kênh khác; không nhắc tên kênh khác.
- [ ] Cuối câu trả lời nói rõ: tool voice H2 → `02-VOICE` (Auto Split chỉ `|`, mỗi đoạn 1 file); phần mềm khác → `02-VOICE-TRON` (đọc gộp, bộ dựng chạy `prep_voice --single`). Rồi tạo ảnh thumbnail theo prompt và gọi `/lam-video-nguechngoac`.

## 6. Gợi ý đề tài
10 đề, mỗi đề một dòng: tiêu đề · con số thường → con số mới · lời hứa cao trào · tiềm năng (1–3 sao theo `de-tai.md`).
Tránh trùng: đọc `DOI-THU-NGUECHNGOAC.txt` (nếu có) và `projects/`. Có trình duyệt: mở `https://www.youtube.com/@nguechngoacvn2/videos` (và kênh người dùng đưa), chờ ~5 giây, đọc `window.ytInitialData` (`lockupViewModel` → `metadata.lockupMetadataViewModel.title.content`, `metadataRows[].metadataParts[].text.content`), ghi đè `DOI-THU-NGUECHNGOAC.txt` kèm ngày. Không có trình duyệt: dùng kho đề trong `de-tai.md`.
