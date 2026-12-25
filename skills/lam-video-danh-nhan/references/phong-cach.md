# Phong cách hình — danh nhân người que (pack `danhnhan`)

## Tổng thể
Hoạt hình vector phẳng, viền nâu đen dày, nhân vật **hoạt hình giáo dục da ấm, mắt lớn** theo chuẩn v2 cuối file (không vẽ mặt người thật — nhận diện bằng tóc, trang phục, đạo cụ), nền mờ sâu kiểu máy ảnh, ánh sáng theo giờ trong ngày (`day/golden/sunset/dusk/night/dawn/storm`). Video dài 16:9 không phụ đề; Short 9:16 phụ đề 1–3 chữ IN HOA trắng viền đen. Không watermark.

Khác ngách quân sự (squire) ở chỗ: trung tâm là **một đời người qua nhiều thời kỳ**, không phải trận đánh. Đội hình đông người (`army`) chỉ dùng khi đời nhân vật thật sự có đám đông (đăng quang, ra trận, biểu tình); mặc định cảnh 1–3 người.

## Nhân vật chính qua các tuổi
- Dấu hiệu nhận diện cố định cả đời, ghi trong `story/bible.md`: kiểu tóc + màu áo chủ đạo. Newton: tóc dài + áo choàng tím trầm; già tóc bạc, áo sẫm hơn nhưng vẫn họ tím.
- Đổi preset theo chặng tuổi, không đổi dấu hiệu: `kidHero` (nhỏ) → preset trẻ (`newtonYoung`, `scholar17`, `artist`, `inventor`, `womanScholar`...) → preset già (`newtonOld`, `inventorOld`, hoặc preset trẻ + `hairColor` bạc + `beard`).
- Tước hiệu/trang phục đúng thời kỳ: chưa phong hiệp sĩ thì không mặc giáp; chưa giàu thì áo vải thô. Sai trang phục theo năm là lỗi khán giả lịch sử bắt ngay.
- Biểu cảm đổi đúng nhịp lời: `think` khi phát hiện, `worried/sad` khi bị bỏ lại/thất bại, `determined` ở bước ngoặt, `smug` chỉ khi lời đọc thật sự nói về kiêu hãnh. `talk: true` cho người đang nói trong cảnh đối thoại.

## Nhân vật phụ
Mỗi người 1 preset + 1 màu áo cố định cả video (mẹ, thầy, đối thủ, người bảo trợ). Đối thủ dùng màu đối lập nhân vật chính (Newton tím — Leibniz đỏ). Đám đông phụ dùng preset trầm, không tranh khung với nhân vật chính.

## Đạo cụ biểu tượng
Mỗi danh nhân 1–2 đạo cụ theo suốt bài, xuất hiện ở mở bài, cao trào và kết với ý nghĩa đổi dần: Newton `apple` (+ `prism`, `moon`), Edison/Tesla `bulb`, Galileo `telescope`, Curie ống nghiệm (thêm prop khi cần), Leonardo `easel`. Đạo cụ vẽ to, rõ, nhận ra trong 1 giây; cảnh `item` cận đạo cụ dùng cho câu đính chính giai thoại.
Đạo cụ sẵn có của pack: `apple prism telescope book moon bulb coin scroll easel lantern chest seal` + toàn bộ đạo cụ quân sự/thường dân kế thừa từ squire (kiếm, khiên, ngựa, lều, xe...).

## Năm, nơi, con số trên hình
- Đổi chặng: biển `signs` ghi "1666 · WOOLSTHORPE" (chính tả gốc, IN HOA) hiện đúng lúc lời đọc nhắc năm; hoặc `title` ngắn cho chặng lớn.
- Con số trong lời đọc phải thành hình: `board` bảng phấn so sánh, `labels` số to, `plan`/`map` cho hành trình và địa lý thật (tên địa danh tiếng Anh/gốc, IN HOA tự động).
- Sơ đồ khoa học (quỹ đạo, lăng kính, dòng thời gian đời người) vẽ bằng `board` + `arrows`/`marks`, hiện từng bước khớp lời đọc, không hiện hết một lúc.

## Nhịp và chuyển cảnh
- Trung vị ~2,4 giây/cảnh video dài, ~1,5 giây Short. Cắt thẳng ≥ 80%; `fade` khi nhảy chặng đời / nhảy nhiều năm; `black` ngắn trước câu kết đảo.
- Máy quay trôi chậm mặc định (`move: in`), cảnh tĩnh tuyệt đối chỉ dùng cho câu đính chính và câu kết.
- Cảnh mở bài và cao trào quay lại: cùng bg, cùng vị trí nhân vật/đạo cụ, khác chi tiết đính chính (biển cấm biến mất, Mặt Trăng xuất hiện).

## Thumbnail
1 nhân vật bán thân lớn một bên (đúng preset chặng nổi tiếng nhất) + 1 đạo cụ biểu tượng to + 1 ký hiệu đỏ (biển cấm đè giai thoại sai, dấu ?, mũi tên) + chữ 2–4 từ IN HOA trắng viền đen, không lặp tiêu đề. Vẽ bằng `thumb()` — xem mau-canh.md. Ảnh AI chỉ khi người dùng yêu cầu, khoá phong cách nhân vật v2 da ấm mắt lớn, không photorealistic mặt người thật.

## Cấm
Không ảnh chụp mặt người thật, không emoji, không mảng chữ dài trên hình (trừ biển năm/địa danh, bảng phấn). Không vẽ giai thoại sai như thật (táo trúng đầu) trừ khi có biển cấm/đính chính ngay trong khung. Không đổi màu áo/dấu hiệu nhận diện giữa chừng. Không đoạn gần bất động > 1,5 giây (trừ hold chủ ý ghi rõ); idle không tính là beat. Bạo lực/lưu đày/chết chóc kể bằng hình tượng (cửa đóng, mộ, bóng người rời đi), không máu me.

Chữ thumbnail/phụ đề tiếng Anh, font pack là **Be Vietnam Pro 900** (đậm, rõ, đủ glyph cả tiếng Anh lẫn tiếng Việt khi cần). Biển năm/địa danh và bảng phấn ghi tiếng Anh/chính tả gốc, IN HOA.

## Chuẩn nhân vật v2 — hoạt hình giáo dục (Phương chốt 24/12/2026, học tinh thần Peekaboo Kidz/Dr. Binocs, không sao chép nhân vật của họ)
Nhân vật chính và phụ đều: da ấm `#ffd9b3` (không mặt trắng), mắt lớn oval có lòng trắng + tròng nâu + chấm sáng + mí trên, lông mày dày, mũi nhỏ, má hồng nhẹ, tai hai bên, tay màu da. Thuộc tính preset: `bigEyes, nose, blush, ears, skin, skinShade`. Tóc dài thế kỷ 17 dùng `hair: 'waves'` — sóng dài ngang vai, chia ngôi giữa, có vệt sáng sợi tóc; Newton trẻ nâu sáng `#7a4a2b`, già bạc `#d7dde2`. Trang phục học giả thêm `cravat: true` — khăn cổ trắng, ve áo sẫm, cúc vàng. Nhận diện danh nhân bằng tóc + trang phục + đạo cụ biểu tượng, vẫn không vẽ mặt thật. Preset quân sự kế thừa giữ mặt trắng cũ, chỉ dùng cho đám đông xa.

## Chuẩn Chibi Lineless Flat 2D Vector Rigging (bổ sung chuẩn mở rộng)
Khi dựng phong cách **Chibi Lineless 2D** (lấy cảm hứng từ Tuất Thông Thái — chi tiết tại `references/chibi-lineless-2d.md`):
- **Lineless hoàn toàn** cho thân/mặt/tóc/áo/tay/chân (chỉ giữ nét mảnh cho lông mày, miệng, nếp tai); thân bo mềm, má ửng hồng (`#f08080`, `0.28–0.32`), đổ bóng 2 sắc độ mềm.
- **Mắt 2 tầng** có 2 catchlight trắng + mí trượt `<clipPath>`; **tay 5 ngón mũm mĩm** đủ 3 thế (`open5`/`hand-open-5`, `point1`/`hand-point-1`, `fist`/`hand-fist`) kèm khóa góc vai+khuỷu; **miệng 6 dáng** khớp thoại.
- **Hai đường chạy:** SVG + GSAP trực tiếp trong HyperFrames từ `kit/templates/chibi-lineless/` (`single_character_rig_10s.html`, `brawl_4_danh_nhan_20s.html`) hoặc Canvas2D qua `lineless: true` và 4 preset `chibiNewton`, `chibiLincoln`, `chibiNapoleon`, `chibiHitler` trong `chara.js`.

## Era điện / Tesla (pilot scale 24/12/2026)
Tesla nhận diện bằng tóc đen rẽ giữa vuốt ngược + ria mép + vest đen/cà vạt; Edison tóc sáng rối + vest nâu; Westinghouse râu bạc + vest navy. Tia lửa phân nhánh từ toroid cuộn Tesla, không bao giờ vào tay nhân vật; wizard cầm sét chỉ là icon bị biển cấm khi đính chính. AC vẽ sine wave + mũi tên đảo chiều, DC mũi tên thẳng một chiều; motor cảm ứng có stator coils + rotor quay, không brushes tóe lửa. Lab cuối thế kỷ 19: bàn gỗ, gauge, cáp, kệ chai/sách, bóng đèn sợi đốt; cấm lab hiện đại, xe Tesla, logo hiện đại.
