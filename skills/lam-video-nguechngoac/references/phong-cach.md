# Phong cách hình — kiểu kênh "Nguệch Ngoạc Animation" (bộ `nguechngoac`)

## Tổng thể
Hoạt hình **2D phẳng điện ảnh kiểu Ifverse**: **dải đen trên dưới** như phim, tông **hồng – tím hoàng hôn (mauve)**, ánh vàng ấm từ cửa sổ và đèn đường, hạt phim nhẹ. Người que **đầu đen nhỏ** (≈ 1/5 chiều cao), **mắt trắng bầu dục**, gần như không miệng (chỉ cười cong khi vui), **viền sáng kem mỏng đều quanh người**, chân dài quần tối. "Bạn" mặc **hoodie đỏ cam**. Góc trái luôn có **bảng HUD đồng hồ đo** (PHẢN XẠ 25 ms · THẾ GIỚI ×1). Giải thích khoa học bằng **sơ đồ phát sáng trên nền tối tím**, đồng hồ to, vạch vàng đo khoảng cách. Không phụ đề, không watermark.

## Nhân vật
- "Bạn" luôn `ban` (hoodie đỏ cam `#e4552f`). Người khác: `me`, `ba`, `ban2`, `crush`, `em`, `ong`, `vdv1–3`, `trongtai`, `bacsi`, `qua1–4`.
- Thường đứng **một mình trong khung rộng** (cỡ `h` 0.4–0.5), máy quay chậm. Biểu cảm tiết chế: `thuong`, `to`, `vui`, `lim`, `ngac`, `buon`; mạnh (`soc`) chỉ ở cao trào.
- Thoại ít; người nói `talk: true`.

## HUD (nhận diện kênh)
`config.json` → `"hud"` (xem `mau-canh.md`). **Mọi cảnh đều có**, số đổi đúng lúc người kể đọc (25 ms ↔ 250 ms; THẾ GIỚI ×1 → ×0,1 → "×0,1 · CƠ THỂ ×10"). Đề khác thì đổi nhãn: SỨC MẠNH ×1000, TUỔI 247, IQ 500, TỐC ĐỘ BAY 60 km/h…

## Loại cảnh (tỉ lệ đo từ kênh gốc)
1. `canh` một người trong bối cảnh hoàng hôn (phố, bếp, ban công, thành phố) — 40%
2. Sơ đồ khoa học: `sodo`, `dongholon`, `thuocroi`, `the`, `thanh`, `dem` — 25%
3. `canh` hành động có hiệu ứng (`toc`, `vach`, xe, đường đua) — 15%
4. `mat` / cận vật (cốc, điện thoại, đồng hồ) — 10%
5. `canh` nhiều người (bữa cơm, khán đài, bệnh viện) — 10%

## Nhịp và chuyển cảnh
- **Chậm: trung vị ~5,5 giây/cảnh (≈ 11 cảnh/phút)**; sơ đồ được 6–10 giây và **phải có chuyển động trong cảnh** (xung chạy, kim quét, nhân vật đi, máy quay lia).
- Cắt thẳng ≥ 70%; `fade` khi sang ngày mới / đổi đoạn; `zoom` khi đi vào bên trong cơ thể (mắt → não).
- Máy quay luôn trôi rất chậm (1.0 → 1.04), lia ngang theo người đi.

## Màu
Trời `#7f5f9a → #d49aa0`, tường mauve `#6d4f63`, cửa sổ ấm `#f0b26a`, nền sơ đồ `#2a1e2e`, xung tín hiệu xanh ngọc `#5fe0a0`, vạch vàng `#f2c84a`, HUD viền ngọc `#4fb8c8`. Ban ngày: `bancong` xanh nhạt.

## Thumbnail (ảnh AI + chữ code)
Kênh gốc: ảnh AI **hoạt hình 2D đậm nét**, nhân vật hoodie đỏ chiếm nửa phải, **mặt lim dim tự tin** hoặc sốc, hiệu ứng năng lực to (viên đạn có vệt, cổng không gian, não phát sáng, kính vỡ), nền trời đêm tím – thành phố neon hoặc ban ngày rực. Chữ **2 dòng góc trái: trắng / vàng**, siêu đậm, viền đen.
1. Prompt ở `05-PACKAGE` (khoá phong cách dưới). Người dùng tạo ảnh 16:9, lưu `projects/<slug>/anh/THUMB.png`.
2. `scenes/shots/thumb.js` dùng `thumbNn`.
3. `node render.mjs --project projects/<slug> --thumb`.

**KHOÁ PHONG CÁCH ẢNH:**
```
Bold 2D cartoon illustration for a YouTube thumbnail, clean thick black outlines, flat cel shading, vibrant colors, cinematic lighting. Stickman character: perfectly round matte pitch-black head with a thin light rim outline, two white oval eyes (often half-closed, calm and confident), no nose, no mouth or a tiny line, slim black body, wearing a bright red-orange hoodie with white drawstrings. Background: purple dusk sky and neon city skyline (or a bright sunny city), soft glow. The character fills the right half of the frame, the LEFT HALF is open space for a title. 16:9. NO text, NO letters, NO watermark, NOT 3D render, NOT realistic, no skin.
```

## Cấm
Không ảnh chụp, không emoji, không mảng chữ dài. Không cảnh tĩnh quá 8 giây. Không đổi màu áo "bạn". Không máu me (tai nạn chỉ gợi bằng phanh, khói, vạch đo).
