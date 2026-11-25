# Thumbnail kiểu Giáo Sư Bút: ảnh AI + chữ vẽ bằng code

Kênh gốc: ảnh AI **hoạt hình 2D đậm nét viền đen, neon đêm tím–xanh–hồng**, nhân vật đầu đen bóng mắt trắng rất to biểu cảm mạnh, hoodie xanh dương (nam) + hoodie vàng / tím (nữ). Chữ 1–2 dòng **trên cùng**, trắng + vàng, nét cực dày viền đen + bóng. Hay có **biển LED / neon số** ("DÂN SỐ: 2", "48 GIỜ", "48 TỶ", "IQ 138") và **mũi tên chú thích** ("BẠN", "CRUSH").

Ảnh AI tạo **không chữ**; chữ, biển neon, mũi tên do `thumbGsb` trong bộ dựng vẽ (nét, đúng dấu tiếng Việt).

## KHOÁ PHONG CÁCH ẢNH (dán đầu mọi prompt)
```
Bold 2D cartoon illustration for a YouTube thumbnail, thick clean black outlines, cel shading, vivid saturated colors, dramatic neon night lighting in purple, blue and magenta with warm orange accents, glowing rim light on characters. Stickman-style characters: perfectly round glossy pitch-black head with a small white shine, very large white cartoon eyes with black pupils and white sparkles, expressive white eyebrows, small mouth, black slim body and black hands. Main character "Nam" wears a royal blue hoodie with white drawstrings. 16:9, the top 25% of the image is dark empty sky or ceiling for a title. NO text, NO letters, NO watermark, NOT 3D render, NOT realistic, NOT anime human faces, no skin color.
```

## NHÂN VẬT CỐ ĐỊNH
- **Nam (bạn):** pitch-black round head, big white eyes with black pupils, royal blue hoodie, black pants, white sneakers.
- **Linh (nữ chính):** same pitch-black round head and big white eyes with long eyelashes and pink blush, long glossy black hair in a high ponytail with a yellow scrunchie, mustard yellow hoodie.
- **Người phụ:** same black round heads, hoodies purple / orange / white / grey.
Tạo trước 1 ảnh tham chiếu `T00` (Nam + Linh đứng cạnh nhau, nền tím trơn) và luôn đính kèm làm ảnh tham chiếu.

## Bố cục (đổi giữa các tập)
1. **Hai người đối diện:** Nam trái (mắt to sốc, mồ hôi, cầm đèn pin / điện thoại), nữ phải (ngượng, má hồng), vật kể chuyện ở giữa nền (quạt, biển đỏ, cửa sắt). Chữ: "KẸT VỚI | CRUSH?!".
2. **Một người + đám đông / thế giới:** Nam cận phải, đám đông hoặc thành phố đêm ướt mưa bên trái, biển LED đỏ số. Chữ: "CHỈ CÒN | BẠN!".
3. **Chia đôi trước – sau:** đường chéo giữa ảnh, trái "NGÀY 1" (sợ, lạnh), phải "NGÀY 60" (vui, ấm). Chữ: "NGÀY 1 | NGÀY 60".

## Mẫu prompt (sau khoá phong cách)
```
Scene: inside a dim concrete underground bunker at night, bunk beds on the left, a ventilation fan with a hand crank on the wall, a glowing red empty sign plate in the middle, a shower curtain printed with yellow rubber ducks on the right. Nam on the left, close-up from the chest up, shocked face with a sweat drop, holding a glowing flashlight. Linh on the right, shy smile with pink blush, hands together. Purple neon ambient light, warm flashlight beam between them. Top 25% empty dark ceiling.
```

## Chữ (đưa vào `thumbGsb`)
`dong1` trắng 1–2 từ + `dong2` vàng 1–2 từ, kết bằng "?!" / "…" / "!". Biển neon `tags` (đỏ = nguy / đếm ngược, xanh = an toàn / tiền, hồng = tình cảm). Mũi tên `muiten` chỉ "BẠN" khi có nhiều người.
