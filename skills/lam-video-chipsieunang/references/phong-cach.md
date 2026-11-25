# Phong cách hình — kiểu kênh "Chíp Siêu Năng" (bộ `chipsieunang`)

## Tổng thể
Hoạt hình **2D nhưng nhìn như 3D nhẹ (2.5D)**: đầu cầu đen **có khối** (sáng dần lên góc trên, chấm bóng nâu, viền kính trong mờ + **viền cam một phía**), mắt trắng bầu dục nằm thấp, vài **sợi tóc dựng dày**. Hoodie **cam** có đổ bóng, cổ áo xám xanh, tay xám xanh. Bối cảnh đời thường Việt **xoá phông rất sâu**, **nắng xiên**, **tông phim ấm sepia**, hạt phim, vignette. **Phụ đề karaoke IN HOA** giữa dưới (chữ đang đọc màu cam) + **tên kênh vàng** góc trái dưới.

## Nhân vật
- "Bạn" luôn `ban` (hoodie cam `#f08a1e`, tóc dựng). Mẹ `me` (áo len tím nhạt, búi tóc), bạn thân `banthan` (xám xanh), `crush` (hồng nhạt, tóc dài), `cobanxoi` (nón lá)…
- Cận mặt nhiều (`mat`, chiếm 1/2 khung), biểu cảm "cạn lời" `lim` là đặc trưng; `to`/`ngac` khi phát hiện; `vui` (^ ^) khi ấm; `buon`/`nham` khi lặng.
- Cảnh hai người: đứng gần, một người nhìn người kia; năng lực (sợi chỉ, số) nối giữa.

## Loại cảnh (tỉ lệ đo từ kênh gốc)
1. `canh` 1–2 người trong bối cảnh mờ sâu, nắng xiên — 45%
2. `mat` cận mặt — 20%
3. `giaykedong` giải thích luật trên giấy kẻ dòng — 12%
4. `canh` đám đông lớp học / hành lang (nhiều đầu đen, sợi chỉ toả) — 10%
5. `chu` + `daido` câu chốt, `ketchu` màn kết, `socam` số to — 8%
6. `canh` đêm xanh (`demxanh`, nhớ nhà, gọi điện) — 5%

## Nhịp và chuyển cảnh
- **Nhanh: trung vị ~2 giây/cảnh (≈ 28 cảnh/phút)**; cận mặt 1,5–2,5 giây; giấy kẻ dòng 3–5 giây.
- Cắt thẳng ≥ 85%; `fade` khi sang ngày / đi xa; máy quay đẩy chậm 1.0 → 1.08.

## Màu
Tường vàng ấm `#d8c7a0`, phòng hồng gạch `#c9a99a`, nắng `rgba(255,226,170)`, hoodie cam `#f08a1e`, số cam `#ff9a1f`, dải đỏ `#d83a3a`, giấy kẻ dòng `#f2ead6` dòng xanh nhạt lề đỏ, đêm `#1c2440`.

## Thumbnail (ảnh AI + chữ code)
Kênh gốc: ảnh AI 2.5D mềm, hoodie cam nửa phải, ánh tím–xanh + cam, chữ 2 dòng **Anton** trắng/vàng nửa trái. Chi tiết, khoá prompt: xem `kich-ban-chipsieunang/references/thumbnail.md` (đã chép vào `05-PACKAGE`).
1. Ảnh AI 16:9 → `projects/<slug>/anh/THUMB.png`. 2. `scenes/shots/thumb.js` dùng `thumbChip`. 3. `node render.mjs --project projects/<slug> --thumb`.

**KHOÁ PHONG CÁCH ẢNH:**
```
Soft 2.5D cartoon illustration for a YouTube thumbnail, smooth shading with subtle 3D volume, clean dark outlines, warm cinematic lighting with purple-blue ambient and orange glow accents. Stickman character: perfectly round glossy pitch-black head with a soft highlight and orange rim light, two large white oval eyes, no mouth, a few thick black hair strands sticking up, slim black body and dark hands, wearing a bright orange hoodie with white drawstrings and a dark backpack. The character stands in the RIGHT half; the LEFT HALF is calm, slightly darker space for a title. 16:9. NO text, NO letters, NO watermark, not realistic, no human skin, no anime face.
```

## Cấm
Không ảnh chụp, không emoji, không mảng chữ dài (trừ giấy kẻ dòng 1 dòng). Không cảnh tĩnh > 4 giây. Không đổi màu áo "bạn". Watermark luôn là tên kênh người dùng.
