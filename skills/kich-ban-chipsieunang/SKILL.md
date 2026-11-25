---
name: kich-ban-chipsieunang
description: Viết kịch bản YouTube tiếng Việt kiểu kênh Chíp Siêu Năng - truyện What If đời thường cảm xúc kể ngôi "bạn" ("Nếu Bạn Thấy Được Ai Đang Thích Mình Thì Sẽ Ra Sao?", "Nếu Bạn Tìm Thấy Bảng Cài Đặt Của Cơ Thể Thì Sẽ Ra Sao?") dài 8-12 phút, mở bằng câu hỏi + tiết lộ có số, bối cảnh đời sống Việt Nam đa dạng và giàu cảm xúc (tuyệt đối không rập khuôn học sinh/mẹ may đồ/cô bán xôi), đoạn "luật" vẽ trên giấy kẻ dòng, lệch hướng, nhận ra tình thân, câu chủ đề kênh; voiceover-ready 1 giọng (file voice tách | + bản trơn), kế hoạch hình, gói 10 tiêu đề + 3 phương án thumbnail (prompt ảnh AI + chữ) + mô tả + tag, gợi ý đề tài có quét kênh đối thủ. Dùng khi gọi /kich-ban-chipsieunang, nói "viết kịch bản chíp siêu năng", "kịch bản nếu bạn thấy được...", "gợi ý đề tài chíp", hoặc dán kịch bản đối thủ ngách này để viết bản mới.
---

# Kịch bản kiểu kênh Chíp Siêu Năng ("Nếu bạn… thì sẽ ra sao?" — đời thường cảm xúc)

Trao đổi bằng **tiếng Việt**.

Video do `/lam-video-chipsieunang` vẽ hoàn toàn bằng code (hỗ trợ cả 2 dạng nhân vật: **Chibi** 2D vector phẳng và **Stickman** người que 2.5D đầu đen bóng; có phụ đề karaoke). Chỉ thumbnail cần 1 ảnh AI.

**Đọc kỹ `references/cau-truc.md` trước khi viết để tuân thủ LUẬT CHỐNG RẬP KHUÔN.** Đề tài: `references/de-tai.md`. Thumbnail: `references/thumbnail.md`.

---

## 1. Bước bắt buộc đầu tiên: Chọn dạng vẽ nhân vật (Chibi hay Stickman)
Khi bắt đầu (gợi ý đề tài hoặc nhận đề tài), **kiểm tra xem người dùng đã chọn dạng vẽ chưa**:
- Nếu **đã chỉ định trong prompt** (ví dụ "vẽ chibi" hoặc "vẽ stickman") → ghi nhận luôn, không hỏi lại.
- Nếu **chưa chỉ định** → **BẮT BUỘC hỏi người dùng chọn 1 trong 2 dạng vẽ**:
  1. **`chibi` — Chibi 2D vector phẳng** (editorial: đầu to dễ thương, da tông ấm, mắt chấm tối giản, mũi cong, miệng hoạt hình biểu cảm, cel-shaded ấm dịu, hoodie cam nhận diện kênh).
  2. **`stickman` — Người que 2.5D** (đầu cầu đen bóng có khối đặc trưng của kênh Chíp Siêu Năng, mắt trắng bầu dục, không vẽ da/mũi/miệng).

---

## 2. Đầu vào
- **Gọi lệnh không ghi gì:** hỏi dạng vẽ (mục 1), gợi ý 10 đề (mục 6), hỏi chọn số.
- **Một năng lực / câu "Nếu bạn…":** hỏi dạng vẽ nếu chưa nêu, rồi viết trọn bài.
- **Kịch bản đối thủ dán vào:** rút khung, nhịp, mô-típ; viết **năng lực khác** hoặc **góc khác hẳn**. Không dịch, không dùng lại nhân vật, câu thoại, chi tiết của họ.
- **Phần 2:** đọc file 01, 03 của phần trước trong `projects/`, giữ nhân vật, luật, câu quen của người thân.
- **Tuỳ chọn:** độ dài (chuẩn 11 phút ≈ 2.250 chữ; ngắn 7–8 phút ≈ 1.500; dài 20 phút ≈ 4.000), tên kênh + câu chủ đề cuối video (đọc `KENH.txt`: `TEN_KENH: ...`, `CAU_CHAO: ...`; chưa có thì hỏi 1 lần, lưu).

## 2. Nghiên cứu
Mỗi bài 1–3 dữ kiện tâm lý học / khoa học thật chen vào nhẹ ("Các nhà tâm lý học có một khái niệm…"). Có công cụ tìm web thì kiểm và ghi nguồn vào 03-HINH. Không kiểm được thì bỏ.

## 3. Đầu ra
Lưu vào `projects/<NN>-<slug>/` (không có thư mục kết nối thì gửi qua chat).
1. **`01-SCRIPT-<slug>.txt`** — bản đọc liền mạch, không tiêu đề phần, không markdown, không chú thích; thoại trong ngoặc kép; đoạn cách 1 dòng trống; dòng cuối: số chữ, thời lượng (≈ 205 chữ/phút).
2. **`02-VOICE-<slug>.txt`** — cho tool voice H2: chữ trơn, mỗi đoạn 1 dòng kết ` |`, đoạn cuối không `|`; mỗi đoạn 1–3 câu ≤ 40 chữ; thoại là đoạn riêng; không `#`, không dòng trống. Tool: Auto Split, ô ký tự chỉ `|`.
3. **`02-VOICE-TRON-<slug>.txt`** — cùng lời, cùng chữ, **không `|`**, mỗi đoạn 1 dòng, đoạn văn cách 1 dòng trống (ElevenLabs, Minimax, CapCut đọc gộp). Bỏ `|` ở file 02 phải khớp từng chữ.
4. **`03-HINH-<slug>.md`**: 
   - **Dạng nhân vật & Kiểu tóc:** ghi rõ `"charStyle": "chibi"` hoặc `"charStyle": "stickman"`.
   - **Tự động chọn Kiểu tóc (`heroHair`) theo cốt truyện:** Agent tự phân tích thể loại/mood kịch bản để chỉ định `heroHair`:
     * `goku` (Songoku Super Saiyan): Năng lực bá đạo, bứt phá giới hạn, biến hình, trận đấu cao trào.
     * `naruto` (Ninja vàng): Nhiệt huyết, kiên trì không lùi bước, nỗ lực từ số 0.
     * `duoi` (Đuôi ngựa Samurai): Điềm đạm, tập trung sâu, kiếm hiệp, ngầu lãng tử.
     * `xu` (Tóc xù tự nhiên): Đời thường, gia đình, tình bạn chân phương, ấm áp.
     * `daukhat` (Đầu khấc / nấm úp): Meme hài hước, sa ngã dở khóc dở cười, thói quen ngớ ngẩn.
     * `hoi` (Sếp hói 3 cọng): Áp lực cơm áo, stress công sở, kiệt sức, người lớn đau đầu.
     * `caydya` (Mầm cây / cây dừa): Ngây ngô, đáng yêu, vô tư, dễ thương.
     * `afro` (Xù mì tôm / súp lơ): Đầu óc quá tải, rối rắm, overthinking, hỗn loạn.
     * `boluong` (Bổ luống 5-5): Nam thần học đường, lãng tử thập niên 90s, chuyện tình thanh xuân.
   - **Dàn nhân vật:** tên trong truyện → mã: `ban` (hoodie cam nhận diện), `ba`, `me`, `ong`, `ba_ngoai`, `anh`, `chi`, `em`, `banthan`, `crush`, `dongnghiep`, `sep`, `bacsi`, `cogiao`, `thay`, `qua1–4` (chọn linh hoạt theo nhân vật và nghề nghiệp trong truyện).
   - **Bảng bối cảnh** (xem dưới), **hình năng lực** (sợi chỉ `soi` / số cam `socam` / thứ khác — mô tả cách hiện và độ to theo đoạn), **đoạn "luật"** → cảnh giấy kẻ dòng (từng luật 1 cảnh), **câu chốt** → dải đỏ `daido`, thoại (đoạn → ai nói), kế hoạch nhạc (`curious lofi emotional sad sorrow hope resolve mystery`), **Tắt nhạc**, **Nguồn**.
   - **Bảng bối cảnh (bắt buộc, bản 1.1):** ≥ 1 nơi mới / 1 phút video (video 15 phút ≥ 12 nơi), ghi theo đoạn: số đoạn → `set` + `gio` (sáng/chiều/đêm) + góc. Chọn trong thư viện `references/thu-vien-canh.md` (30 nơi mới: `sieuthi sieuthi2 taphoa chosang cantin caphe kytucxa nhatro nhaque hanhlangcc santhuong hamxe thangmay xebuyt toatau sanga tauca phongap baibien daohoang rung dongruong bosong congvien phobohoang thuvien hoitruong phongbenh phongthinghiem vutru`) + bộ riêng của kênh: `hemsang phoxedap lophoc hanhlang demxanh phongkhach bep benhvien giaykedong phongmay`. Khớp bối cảnh chính xác với đời sống nhân vật (nhân viên văn phòng $\rightarrow$ `caphe`, `hanhlangcc`, `thangmay`; shipper $\rightarrow$ `hemsang`, `chosang`, `bosong`; sinh viên $\rightarrow$ `kytucxa`, `nhatro`...). Mỗi hồi tưởng, tưởng tượng, đoạn "ngày N" mới, đoạn di chuyển → một nơi riêng.
   - **Chữ trên hình:** mỗi câu nhãn chỉ 1 lần cả video; ghi kiểu chữ (`vang sticker viettay chimui gachxoa goChu`), xoay vòng.
5. **`05-PACKAGE-<slug>.md`**:
   - **10 tiêu đề** `Nếu Bạn [điều kỳ lạ] Thì Sẽ Ra Sao? | <Tên kênh>` (Viết Hoa Mỗi Chữ); biến thể `Nếu Bạn [X]… Nhưng [điều kiện]?`. Đánh dấu 1 khuyên dùng.
   - **3 phương án thumbnail**: prompt ảnh AI theo đúng dạng vẽ đã chọn (khoá Chibi hoặc Stickman trong `references/thumbnail.md` + cảnh) + chữ `dong1` trắng / `dong2` vàng có "?" (vd "BIẾT AI | THÍCH MÌNH?"). Ba ý khác nhau: năng lực đang hiện · khoảnh khắc với người thân · con số to.
   - **Mô tả YouTube**: 2 câu tóm tắt; 5–7 mốc chương; câu hỏi bình luận; hashtag. **20 tag**, **bình luận ghim**.

## 4. Quy trình viết
1. Chốt **danh tính & nghề nghiệp của "Bạn" + người thân / điểm tựa cốt lõi (Ba, Mẹ, Ông, Bà, Anh, Chị...) + năng lực nhìn/đếm được một thứ vô hình + con số tiết lộ ở câu 2 + câu/hành động quen của người thân + gài (chi tiết lạ bị bỏ qua) + 4–6 luật + cái mình bỏ sót**.
2. Dàn 9 nhịp theo `cau-truc.md` (tuân thủ Luật Chống Rập Khuôn). Viết file 01 một mạch; đọc lại như người nghe.
3. Cắt file 02, sinh 02-TRON. Viết 03, 05.

## 5. Tự kiểm
- [ ] **Chống lặp khuôn (bắt buộc):** KHÔNG tự động dập khuôn combo "học sinh + sáng thứ hai 6h30 + mẹ ngồi máy may + ăn bánh mì + xe đạp + cô Tư bán xôi". Nhân vật, nghề nghiệp, người thân, bối cảnh mở đầu phải mới mẻ, phù hợp với từng đề tài.
- [ ] Bảng bối cảnh trong 03-HINH ≥ 1 nơi / phút (≥ 8), không đoạn nào quá ~30 giây ở cùng một khung nền; mọi câu nhãn chữ khác nhau.
- [ ] Đúng số chữ; câu 6–12 chữ, nhịp nhanh; ≥ 8 chi tiết đời sống Việt cụ thể; tên nhân vật Việt.
- [ ] Câu 2 có con số + mất mát; có đoạn "luật" 4–6 luật; câu quen của người thân xuất hiện ≥ 2 lần và được hiểu lại; gài ở nhịp 2 được trả ở nhịp 8; kết bằng câu hỏi cá nhân + kêu gọi + câu chủ đề kênh.
- [ ] Số và năm viết bằng chữ; không ký hiệu.
- [ ] File 02 / 02-TRON đúng định dạng, khớp nhau.
- [ ] Không dùng lại năng lực + cốt truyện + câu chữ của kênh khác; không nhắc tên kênh khác.
- [ ] Cuối câu trả lời nói rõ: tool voice H2 → `02-VOICE` (Auto Split chỉ `|`); phần mềm khác → `02-VOICE-TRON` (đọc gộp, bộ dựng chạy `prep_voice --single`). Rồi tạo ảnh thumbnail theo prompt và gọi `/lam-video-chipsieunang`.

## 6. Gợi ý đề tài
10 đề, mỗi đề một dòng: tiêu đề · thứ vô hình nhìn thấy · người thân ở cuối · tiềm năng (1–3 sao theo `de-tai.md`).
Tránh trùng: đọc `DOI-THU-CHIPSIEUNANG.txt` (nếu có) và `projects/`. Có trình duyệt: mở `https://www.youtube.com/@Chipsieunang/videos` (và kênh người dùng đưa), chờ ~5 giây, đọc `window.ytInitialData` (`lockupViewModel` → `metadata.lockupMetadataViewModel.title.content`, `metadataRows[].metadataParts[].text.content`), ghi đè `DOI-THU-CHIPSIEUNANG.txt` kèm ngày. Không có trình duyệt: dùng `de-tai.md`.
