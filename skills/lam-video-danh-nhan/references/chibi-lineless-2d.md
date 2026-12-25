# Chuẩn thiết kế Chibi Lineless Flat 2D Vector Rigging

Áp dụng cho cả **cảnh SVG + GSAP dựng thẳng trong HyperFrames** (`kit/templates/chibi-lineless/`) và **nhân vật Canvas2D (`lineless: true` trong `kit/packs/danhnhan/chara.js`)**.

---

## 1. Năm trụ cột thẩm mỹ & rigging

1. **Lineless & Tỷ lệ Chibi nét mềm:**
   - Tuyệt đối **không dùng viền đen (`OUT`)** cho thân, đầu, tay, chân, áo, tóc hoặc mũ.
   - `stroke` chỉ dùng tinh tế cho lông mày, miệng đóng/nhếch, nếp tai hoặc gọng kính.
   - Đường nét dùng đường cong mềm (`Q` curves / `roundRect` bo `rx` lớn), đầu tròn phúng phính kèm **má ửng hồng nhẹ** (`#f08080`, `opacity: 0.28–0.32`) và **đổ bóng 2 sắc độ mềm** bên phải/dưới thân và áo.

2. **Hệ thống Mắt Chibi 2 tầng + Mí trượt `<clipPath>` + Lông mày tách lớp:**
   - Tròng trắng liền khối mềm ở giữa, mống mắt màu + đồng tử tối + **2 điểm sáng trắng (`catchlight`)** lớn-nhỏ.
   - Trong SVG rig: dùng `<clipPath id="eyeMask">` bọc `#pupils` và `#lid-top-l/r`, `#lid-bot-l/r` để chớp mắt (`blinkAt`), nheo nghi ngờ, mở to ngạc nhiên mà không tràn khỏi mắt.
   - Lông mày (`#brow-l`, `#brow-r`) tách layer riêng, màu hơi ấm/sáng hơn tóc đậm để nhướn cao không chìm vào tóc.

3. **Bàn tay 5 ngón mũm mĩm (Hand Swap Library) & Khóa góc khớp:**
   - Luôn vẽ đủ **5 ngón bo tròn** (4 ngón + ngón cái tách rõ) theo 3 thế chuẩn:
     - `hand-open-5` (Canvas2D: `handPose: 'open5'`): Xòe 5 ngón giải thích/vẫy.
     - `hand-point-1` (Canvas2D: `handPose: 'point1'`): Giơ ngón trỏ nhấn mạnh, 3 ngón gập, ngón cái khép ngang.
     - `hand-fist` (Canvas2D: `handPose: 'fist'`): Nắm tay tự tin.
   - **Khóa góc vai + khuỷu:** giữ tổng `shoulder + elbow` trong vùng hợp lý (ví dụ `-45°` đến `-115°` cho tay phải vươn ra ngoài) để cánh tay **không bao giờ gập ngược sau đầu**.

4. **Hệ thống Miệng 6 dáng (Lip-sync Swap):**
   - Trong SVG rig (`#mouth-slot`): đổi dứt khoát (`opacity: 1/0`) giữa `mouth-closed`, `mouth-open-sm`, `mouth-open-lg`, `mouth-o`, `mouth-smirk`, `mouth-smile` khớp timestamp thoại.
   - Trong Canvas2D (`chara.js`): dùng `talk` (`0..1`) + `face` (`calm`, `smile`, `shock`, `smug`, `angry`, `laugh`).

5. **Ánh sáng 3 lớp & Callout Leader-line tối giản:**
   - Bối cảnh 3 lớp (tường/cửa sổ, bàn/giá nến, sàn/thảm), phủ **God Rays** (`linearGradient` `0.05–0.22`), **Candle/Torch Glow** (`radialGradient` nhấp nháy nhẹ) và **hạt bụi trôi (`particles`)**.
   - Nhãn giới thiệu nhân vật dùng `circle` + `polyline` mảnh + chữ thường gọn gàng, **đặt cao thoáng hẳn phía trên đỉnh mũ/tóc**, tuyệt đối không đè tóc hay mặt.

---

## 2. Hai template SVG + GSAP mẫu trong kit

- [kit/templates/chibi-lineless/single_character_rig_10s.html](file:///kit/templates/chibi-lineless/single_character_rig_10s.html): Mẫu 1 nhân vật chuyên sâu 10s (`1920x1080`), đủ `#eyeMask`, `showHand()`, `showMouth()`, `blinkAt()`, God Rays, nến, lọ thuốc phát sáng và callout leader-line.
- [kit/templates/chibi-lineless/brawl_4_danh_nhan_20s.html](file:///kit/templates/chibi-lineless/brawl_4_danh_nhan_20s.html): Mẫu tiểu phẩm 4 danh nhân Chibi nét mềm **Newton, Lincoln, Napoleon, Hitler** (`1920x1080`, 20s):
  - **Isaac Newton**: tóc giả xù trắng/xám, áo choàng tím mận `#633a52` + khăn cổ trắng `#f7f2e8`, táo đỏ.
  - **Abraham Lincoln**: cao gầy, vest đen `#272b36`, nơ bướm, râu quai nón không ria mép, mũ ống cao bo mềm dải đỏ `#632d35`.
  - **Napoleon Bonaparte**: dáng thấp, mũ hai sừng (`bicorne`) kèm huy hiệu tam sắc Pháp, áo xanh hải quân `#203b61`, ve đỏ `#b52836`, cầu vai vàng `#ebc067`, quần trắng, kiếm ngắn.
  - **Adolf Hitler**: tóc rẽ mái lệch `#211c19`, ria bàn chải nhỏ, áo kaki `#706245`, cà vạt đen, băng tay đỏ `#b32929`.

### Luật tránh lỗi `hyperframes check` khi sửa hoặc sinh SVG + GSAP
1. Không đặt CSS `transform` trực tiếp lên phần tử đang được GSAP animate (`tl.set` / `tl.fromTo` hoàn toàn qua GSAP).
2. Không khai báo `font-family` lạ nếu chưa có `@font-face` hoặc `@fontsource` hợp lệ; dùng `system-ui, -apple-system, sans-serif` (hoặc `BundleSans` / Fontsource của kit).
3. Chỉ gán duy nhất `window.__timelines["main"] = tl;` (trùng với `data-composition-id` của `#root`), khởi tạo `gsap.timeline({ paused: true })` và gọi `tl.seek(0)` ở cuối script.
4. Trước khi render final, chạy `npx hyperframes check --snapshots` và mở ảnh kiểm tra tay, lông mày, nhãn callout.

---

## 3. Dùng ngay trong Canvas2D Studio (`chara.js`)

Khi dựng bằng `render.mjs` / `ActorTrack` (nhất là xuất `sXX_character.webm` alpha cho `story_action`, `dialogue_scene`, `multi_node_board`), gọi thẳng 4 preset Chibi Lineless mới hoặc thêm cờ `lineless: true`:

- `chibiNewton`, `chibiLincoln`, `chibiNapoleon`, `chibiHitler` (mặc định bật `lineless: true, chibiHands: true, bigEyes: true, blush: true`, mắt 2 catchlight, không viền đen, tay 5 ngón).
- Có sẵn bản viền truyền thống `napoleon`, `hitler` và tùy chọn lẻ `lineless: true`, `chibiHands: true`, `handPose: 'open5'|'point1'|'fist'`, `irisColor`, `helmet: 'bicorne'`, `mustache: 'brush'`, `hair: 'sideSwept'`.
