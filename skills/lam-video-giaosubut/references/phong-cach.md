# Phong cách hình — kiểu kênh "Giáo Sư Bút" (bộ `giaosubut`)

## Tổng thể
Hoạt hình **2D vector phẳng, điện ảnh, nền tối nhiều**. Người que **đầu cầu đen bóng** (có vệt sáng cong ở đỉnh), **mắt tròn trắng có con ngươi đen + chấm sáng**, lông mày trắng nhỏ, **miệng hồng nhỏ, má hồng**. Thân mảnh, chân dài (đầu ≈ 1/3 chiều cao), **hoodie dài màu** có dây trắng + túi trước, quần tối, giày trắng. **Viền sáng một phía** theo nguồn sáng (cam đèn bão, tím đèn đường, xanh trăng). Bối cảnh vẽ gần như sắc nét, ánh sáng có chủ đích: **nón đèn, đèn pin, quầng đèn bão, tia nắng xiên qua cửa sổ**, bụi lơ lửng, **vignette nặng**. Không phụ đề, không watermark.

## Nhân vật
- "Bạn" (nam chính) luôn `ban` — hoodie **xanh dương đậm `#2f5fe0`** (màu nhận diện). Nữ chính `crush` — hoodie **vàng `#f2b230`**, tóc đuôi ngựa cao buộc chun vàng. Màu áo cố định cả video (ghi trong `story/bible.md`).
- Truyện có tên nhân vật Việt (Nam, Linh, cô Hường…): đặt tên trong `bible.md`, map sang mã nhân vật.
- **Biểu cảm đổi đúng nhịp lời** — kênh này cảm xúc là chính: `nguong` (ngượng, má đỏ) cho khoảnh khắc crush, `lo` (đổ mồ hôi) khi căng, `vui`/`cuoi` khi đùa, `buon`/`khoc` khi xa nhà, `soc`/`ngac` khi biến cố, `lim` khi cạn lời.
- **Thoại:** `talk: true` cho người nói. Nhân vật nói nhìn về nhau (`facing`).
- Cỡ: cảnh trung `h` 0.45–0.5; hai người gần 0.6–0.75; cận mặt dùng mẫu `mat` (đầu chiếm 1/3–1/2 khung).
- Đồ bảo hộ, áo mưa: `baoho`. Người phụ đám đông: `qua1`–`qua4` (màu trầm).

## Bộ đếm và chữ
- **Bộ đếm = biển LED đỏ `NGÀY x/y`** treo cao giữa tường (`texts` kind `led`), chỉ hiện ở cảnh mở mỗi ngày mới và cảnh nhảy thời gian. Không dùng bộ đếm vòng tròn góc trái của What If.
- **Nhãn vàng IN HOA** (`vang`) cạnh đồ vật được nhắc: "DÂY THỪNG", "LƯƠNG KHÔ", "CAN NƯỚC", "CÁI XÔ", "THÔI KỆ!". Tên địa điểm trên tường: `nho` hoặc `setArgs.ten`.
- Câu cảm thán / tiêu đề cảnh: `vang` màu trắng ở trên ("NẶNG NHƯ XI MĂNG").
- Bản đồ đường đi: mẫu `bandogiay` (giấy kem, đường xanh đứt nét, đoạn kẹt đỏ, X đỏ, khoanh vàng).
- Tin nhắn: mẫu `zalo`. Giấy viết tay: `giaynote`. Tưởng tượng/mơ mộng: `texts` kind `nghi` (bong bóng hồng).

## Loại cảnh (tỉ lệ đo từ kênh gốc)
1. `canh` hai người / nhóm trong bối cảnh tối có nguồn sáng — 45%
2. `mat` cận mặt phản ứng — 12%
3. `canh` rộng mở bối cảnh / nhảy thời gian (có LED) — 10%
4. `canh` cận đồ vật hoặc tay (đèn pin, xẻng, tay quay) — 10% (dùng `cam` zoom 1.6–2.2 vào vật)
5. `zalo` / `giaynote` / `bandogiay` — 10%
6. `canh` ngoài trời (mưa đêm, phố khói, công viên) — 8%
7. `canh` có `nghi` (tưởng tượng) / hồi tưởng sáng — 5%

## Nhịp và chuyển cảnh
- **Trung vị ~2,5 giây/cảnh** (đo: 18–24 cảnh/phút). Câu dài tách 2 cảnh. Đoạn đối thoại có thể giữ 1 cảnh 4–6 giây với 2 người nói luân phiên (`talk` theo khoảng thời gian).
- Cắt thẳng ≥ 80%. **Mờ chéo (`dissolve`/`fade`) khi nhảy thời gian** ("Ngày 9.", "Ba tuần sau."), `dip` đen khi tắt đèn ngủ. Không whip, không flash màu mè.
- Máy quay luôn trôi chậm (đẩy 1.0 → 1.08) — kênh gốc không có khung đứng yên. Lia ngang khi nhân vật đi bộ.

## Màu
- Style mặc định `toi` (nền tối, tương phản cao, vignette 0.5). Ban ngày / hồi tưởng: `"style": "pastel"` cho riêng đoạn đó không cần — dùng `lophocsang`, ánh nắng ấm đã đủ sáng.
- Đêm tím `#1d1838–#3a2f55`, tường hầm xám xanh `#3e3f52`, đèn ấm `#ffb45a`, LED đỏ `#ff4a3d`, nhãn vàng `#ffc83d`.

## Thumbnail (ảnh AI + chữ code)
Kênh gốc dùng **ảnh AI hoạt hình đậm nét, neon đêm** — code không vẽ ra độ chi tiết đó. Quy trình:
1. Prompt ảnh AI ở `05-PACKAGE` (khoá phong cách bên dưới). Người dùng tạo ảnh 16:9 (Google Flow / Imagen 4, Midjourney…), lưu thành `projects/<slug>/anh/THUMB.png`.
2. `scenes/shots/thumb.js` dùng `thumbGsb` (xem `mau-canh.md`) vẽ chữ 2 màu viền đen dày + biển neon + mũi tên chú thích.
3. `node render.mjs --project projects/<slug> --thumb` → `out/thumbnail.png`. Làm thêm phương án B (`anh: 'THUMB_B'`).

**KHOÁ PHONG CÁCH ẢNH (dán đầu mọi prompt):**
```
Bold 2D cartoon illustration for a YouTube thumbnail, thick clean black outlines, cel shading, vivid saturated colors, dramatic neon night lighting in purple, blue and magenta with warm orange accents, glowing rim light on characters. Stickman-style characters: perfectly round glossy pitch-black head with a small white shine, very large white cartoon eyes with black pupils and white sparkles, expressive white eyebrows, small mouth, black slim body and black hands. Main character "Nam" wears a royal blue hoodie with white drawstrings. 16:9, the top 25% of the image is dark empty sky or ceiling for a title. NO text, NO letters, NO watermark, NOT 3D render, NOT realistic, NOT anime human faces, no skin color.
```
**NHÂN VẬT CỐ ĐỊNH:** nữ chính "Linh" — same pitch-black round head and big white eyes with long eyelashes, long glossy black hair in a high ponytail with a yellow scrunchie, mustard yellow hoodie, pink blush. Người phụ: same black round heads, different hoodie colors (purple, orange, white).
Tạo 1 ảnh tham chiếu nhân vật `T00` một lần, dùng làm ảnh tham chiếu cho mọi thumbnail để giữ nét.

Luật: 1–2 nhân vật chính chiếm nửa dưới, biểu cảm cực mạnh (mắt to, mồ hôi, miệng há); 1 vật/biển số kể chuyện phát sáng; chữ trên cùng 2–4 từ trắng + vàng có "?!" hoặc "…"; tập liền nhau đổi bố cục (hai người đối diện / một người + đám đông / chia đôi "NGÀY 1 | NGÀY 60").

## Cấm
Không ảnh chụp, không emoji, không mảng chữ dài trên hình (trừ tin nhắn, giấy). Không cảnh tĩnh > 6 giây mà không chuyển động. Không đổi màu áo nhân vật. Không bạo lực máu me. Truyện tình cảm: nhân vật ≥ 18 tuổi hoặc tình bạn trong sáng; không cảnh nóng.
