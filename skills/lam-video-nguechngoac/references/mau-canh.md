# Mẫu cảnh của bộ phong cách `nguechngoac`

Mỗi cảnh trong `story/shots.json` ghi `"tpl": "<mẫu>"` và `"args": {...}`. Mọi `at`, `out`, `dur` là **giây tính từ đầu cảnh**. Toạ độ `x`, `y`, `h`: số 0..1 là tỉ lệ khung (x theo chiều ngang, y và h theo chiều cao), số > 1.5 là px logic (khung 1920×1080).

Ví dụ:
```json
{ "id": "s012", "start": 31.2, "end": 33.4, "line": "Mẹ quay lại.", "tpl": "canh", "in": {"type": "cut"},
  "args": { "set": "phongkhach", "actors": [ {"who": "me", "x": 0.6, "face": "nghi", "facing": -1}, {"who": "ban", "x": 0.35, "ghost": true, "face": "nheo"} ],
            "hud": {"from": 28, "to": 30, "nhan": "NÍN THỞ", "het": 40} },
  "sfx": [{"at": 0.1, "name": "whoosh_tiny"}] }
```

## Lớp phủ chung (mọi mẫu)
| Tham số | Ý nghĩa |
|---|---|
| `cam` | máy quay `{ "from": [x, y, zoom], "to": [x, y, zoom], "at", "dur" }`. Mặc định đẩy nhẹ 1.0 → 1.05. `"push": false` để đứng yên. |
| `shake` | rung `{ "at", "amt", "dur" }` hoặc mảng. |
| `texts` | chữ trên hình, xem dưới. |
| `hud` | bộ đếm góc trái trên: `{ "so" }` hoặc `{ "from", "to", "at", "dur" }`, `"nhan": "+1 NGÀY"`, `"fmt": "mmss"` (0:45) hoặc số, `"het"`: số đầy vòng (mặc định 60, vòng tự đổi xanh → vàng → đỏ), `"vong"`: 0..1 nếu muốn tự đặt, `"mau"`. |
| `fx` | hiệu ứng: `flash` (chớp trắng), `dong` (đứng hình: nhuộm lạnh + hạt đứng yên), `mo` (tối dần), `dem` (phủ đêm), `bui` (bụi bay), `sao` (sao toé quanh đầu), `tim` (tim bay), `vong` (vòng lan quanh đầu = nhận ra / nói), `toc` (vệt tốc độ), `hoi` (hơi thở phì ra), `mua`. Mỗi cái có `at`, `dur`, `who` hoặc `x,y`. |
| `dong` | `true` = cả cảnh đứng hình (nhuộm lạnh + bụi treo). |
| `watermark` | `false` để tắt tên kênh góc trái dưới cho riêng cảnh này. |

**`texts`** — `[{ "kind", "t", "at", "dur", "x", "y", "size", "color", "rot" }]`:
- `tieude`: câu hỏi mở đầu, dòng 1 trắng `t`, dòng 2 vàng `t2`, nghiêng nhẹ, ở trên.
- `nhan`: chữ đậm viền đen tại `x,y` (biển hiệu, tên món, "PHÙ!", "HẾT GIỜ").
- `lon`: chữ to giữa khung, `"t": "DÒNG 1|DÒNG 2"` (dòng cuối màu vàng).
- `bong`: bong bóng thoại cạnh đầu nhân vật `who`.
- `tinnhan`: bong bóng tin nhắn trắng tại `x,y`.
- `goc`: chữ nhỏ góc trái (nhãn phụ).
- `so`: **thẻ số phát sáng lơ lửng trên đầu nhân vật** (số ngày còn lại, máu, điểm, cấp độ…). Tự bám đầu của `who` (kể cả khi máy quay zoom), hoặc đặt `x,y` để đứng tự do.
  - `t`: chữ cố định ("15.208", "26 NĂM", "?") **hoặc** `from` + `to` để đếm chạy (`fmt: "mmss"` → 3:59; mặc định số có dấu chấm nghìn), `soAt`/`soDur`, `ease: "out"`.
  - `mau`: `xanh` (an toàn) | `cam` (cảnh báo) | `do` (nguy, tự nhấp nháy) | `trong` (viền đứt, dùng cho "không có số") | `vang` | `trang` | mã màu.
  - Đổi giữa cảnh: `mauAt: [[0, "do"], [0.9, "xanh"]]`, `tAt: [[0, "0:12"], [0.9, "30 NĂM"]]`. `nhay: true` để nhấp nháy kể cả khi không đỏ. `size`, `dy` (khoảng cách trên đầu).
  - Ví dụ: `{ "kind": "so", "who": "me", "t": "15.208", "mau": "xanh", "at": 0.6 }` · `{ "kind": "so", "who": "ba", "from": 239, "to": 236, "fmt": "mmss", "mau": "do" }`.
  - Lưu ý: cùng một `who` chỉ bám được người đầu tiên trong cảnh (hai `nguoila` thì người sau dùng `x,y`). Nhân vật `pose: "lie"` (nằm) thì đặt `x,y` bằng tay vì đầu nằm lệch. Trong mẫu `mat` (mặt to), đặt thẻ sang bên cạnh (`x` 0.2–0.27, `y` 0.3) thay vì trên đỉnh đầu.

## Nhân vật (`actors` trong `canh`, `mat`)
`{ "who", "x", "y", "h", "facing", "pose", "poseAt", "face", "faceAt", "look", "lookAt", "lookY", "walk"|"run", "jump", "hold", "ghost", "ghostAt", "talk", "tears", "sweat", "blush", "mouth", "at", "out", "alpha", "z", "outfit" }`
- `who`: `ban` ("bạn", hoodie **đỏ cam** #e4552f — màu nhận diện kênh, quần tối), `banxu`, `me` (hoodie vàng đất, búi), `ba` (sơ mi xám xanh), `ban2` (bạn, xanh lá), `crush` (tím, tóc dài), `em` (nhỏ, xanh), `ong`, `trongtai` (đen), `vdv1`–`vdv3` (vận động viên xanh dương / xanh lá / tím), `bacsi`, `nguoila`, `qua1`–`qua4`. Mọi người: đầu đen nhỏ, mắt trắng bầu dục, viền sáng kem đều quanh người, chân dài. `outfit` ghi đè như cũ.
- `h`: chiều cao (mặc định 0.48 = cảnh trung rộng). Cảnh 2 người gần: 0.6–0.75. Đám đông xa: 0.25–0.35.
- `pose`: `stand relax wave point pointUp cheer hold holdUp think shrug hips head (ôm đầu) faceH (che mặt) clap (vỗ tay) push (đẩy) reach (với) sad crouch sit jump breath (nín thở, má phồng) lie phone`. `poseAt: [[0, "stand"], [0.8, "clap"]]` chuyển mềm.
- `face` (kiểu Ifverse: mắt trắng bầu dục, thường không miệng): `thuong to vui cuoi nheo lim buon gian soc so nham khoc nghi tuTin ngac met yeu sao chet lo nguong`. `faceAt` đổi theo giây.
- `look`: -1..1 hướng mắt (mặc định nhìn theo `facing`). `facing`: 1 phải, -1 trái.
- `walk`/`run`: `{ "to": x, "at", "dur", "speed" }`. `jump`: `{ "at", "dur", "h" }`.
- `hold`: vật cầm tay `choi` (chổi lông gà — dùng với `pose: "holdUp"`), `giay` (bài kiểm tra), `dienthoai`, `ly`, `cap`, `banhmi`, `phan`, `sach`, `longden`, `chen`, `hoa`, `dua` (đôi đũa), `co` (lá cờ nhỏ), `nonla`, `gay` (gậy tre của ông bà, dùng với `pose: "hold"`), `thuoc` (lọ thuốc nhỏ).
- `ghost: true` = tàng hình (chỉ còn viền trắng mờ). `ghostAt: [[0, false], [1.2, true]]` để biến mất giữa cảnh.
- `talk: true` = nhép miệng cả cảnh (khi đoạn voice là thoại của người này), hoặc `[[t0, t1], ...]`.

## Đồ vật (`vat` trong `canh`)
`[{ "kind", "x", "y", "s", "at", "out", "front", "rot", "bay", ...tham số riêng }]` — `y` là chân vật. `front: true` vẽ trước nhân vật. `bay: { "to": [x, y], "at", "dur", "arc", "ease": "in" }` cho vật bay (ném, rơi). `quay`: tốc độ xoay (rad/giây) cho `hopsua`, `chen`.
`noixoi` (nồi xôi bốc khói) · `hopxoi` (`w`, `h`: hộp xôi) · `nhietke` (`chu`: "39,5°") · `lothuoc` (lọ thuốc) · `nhan` (nhẫn phát sáng) · `diacau` (Trái Đất, `vong`, `p`: vệt chạy vòng) · `nui` (núi + bình minh) · `phaohoa` · `maytinh` (`chu`) · `banhchung` · `dao` (cành đào) · `vettrang` (vệt sáng tốc độ) · `lich` (`so`, `thang`) · `tv` · `tulanh` · `cay` · `xemay` (`mau`) · `xelan` · `mam` · `banhbo` (`n`) · `nhang` · `nen` · `longdenSao` (`mau`) · `longdenCa` · `longdenTron` (`mau`) · `daulan` · `bangDen` (`chu`, `mau`) · `dongho` (`gio`, `phut`) · `quat` · `trung` (`n`) · `bong` · `ghe` (`mau`) · `ban` (`w`, `mau`) · `tim` · `giay` (`diem`, `tieude`) · `hopsua` (`giot`) · `chen` (`vo`: vỡ) · `ruoi` (con ruồi) · `banco` (bàn cờ tướng) · `oc` (ốc vít, `quay`) · `xedap` (`mau`) · `lancan` (lan can, `w`, `nghieng`).

## Bối cảnh (`set`)
`phongkhach` (cửa sổ song sắt, TV, tủ lạnh, lịch xé) · `phongngu` · `bep` (mâm cơm) · `lophoc` (`bang`: chữ trên bảng, `|` xuống dòng) · `phongthi` · `hanhlang` (hành lang trường vàng) · `santruong` (dãy lớp vàng, cờ, cây) · `congtruong` (`ten`: biển tên trường) · `hem` · `chodem` · `pholongden` (lồng đèn Trung thu) · `bantho` (mâm ngũ quả, nhang, bánh bò; `banh`: số bánh còn lại) · `benhvien` (`ten`: chữ biển đỏ, mặc định "CẤP CỨU") · `sanvandong` (khán đài có khán giả, lan can, đường chạy đỏ — khán đài ở `y` 0.47) · `duong` (`xe: false` bỏ xe) · `quan` (`ten`) · `navy` · `tim` · `trang`.
`setArgs`: `{ "dem": true }` ban đêm (phòng khách, phòng ngủ, hẻm, đường), `{ "mua": true }` mưa. `mo`: độ mờ nền (mặc định 1.1 — nền gần như sắc nét; 3–6 khi cận mặt / cận vật). `toi`: 0..0.6 phủ tối nền.

## Các mẫu
| Mẫu | Dùng cho | Tham số chính |
|---|---|---|
| `canh` | cảnh có bối cảnh + nhân vật (≈ 55%) | `set`, `setArgs`, `mo`, `toi`, `actors`, `vat`, `gy` (đường sàn, mặc định 0.84) |
| `mat` | mặt to phản ứng (≈ 18%) | `who`, `face`/`faceAt`, `look`, `x`, `set`, `h` (1.15), `y` (1.22), `hold`, `ghost`, `tears`, `sweat`, `actors` (người mờ phía sau) |
| `vat` | cận đồ vật | `kind` (tên đồ vật), `s` (2.4), `x`, `y`, `set` nền mờ, `soAt: [[0,17],[0.6,18]]` (lịch đổi số), `xe: {at}` (tờ lịch bay ra) + tham số đồ vật (`diem`, `so`…) |
| `the` | "CHUYỆN NÀY LÀ THẬT" | `badge` (false để ẩn), `icon`, `so` hoặc `from`/`to` (số chạy), `pre`, `donvi`, `nhan` (dòng trên), `phu` (dòng dưới), `mau` |
| `thanh` | so sánh thanh ngang | `tieude`, `items: [{ nhan, gt, nhanGt, mau, toi: true (gắn đầu "bạn") }]`, `max` |
| `duongdi` | quãng đường A → B | `tu`, `den`, `km`, `at`, `dur` |
| `luat` | "LUẬT THẾ NÀY." | `items: [{ icon, nhan, gach }]` (tối đa 4), `face`, + `texts` tiêu đề |
| `dem` | đồng hồ đếm lớn giữa khung | `from`, `to`, `fmt`, `nhan`, `mau` |
| `chu` | câu chủ đề / chữ to | `dong: "DÒNG 1|DÒNG 2"`, `set` (nền mờ) hoặc navy |
| `dienthoai` | màn hình điện thoại | `app`: `tiktok` (`tieude`, `from`/`to` lượt xem, `trongMay`: bối cảnh trong video) · `tinnhan` (`ten`, `tin: [{t, minh, at}]`) · `goi` (`ten`) ; `set` nền |
| `ketthuc` | màn kết kêu gọi | `hoi: "CÒN BẠN?|BẠN SẼ ...?"`, `cast: ["me","ban","em"]`, `set` |

Icon (`the`, `luat`): `tim nao phoi co2 dongho giot tia mat tai nhiet sao lich tien canhbao xe nguoi`.

## Viết cảnh đặc biệt bằng code
Khi mẫu không đủ (ví dụ một cảnh hành động phức tạp), viết `scenes/shots/NN_ten.js`:
```js
import { registerShot } from '/engine/core.js';
import { bg, nguoi, PROPS, drawHud } from '/packs/nguechngoac/pack.js';
registerShot('s045', { draw(g, lt, info) { bg(g, 'hem', { dem: true }); nguoi(g, 700, 900, 520, { who: 'ban', pose: 'push', face: 'gian', t: lt }); } });
```
`nguoi(g, x, y, h, o)` nhận đúng các tham số như actor. Thumbnail: `scenes/shots/thumb.js` gọi `thumb({...})` (xem `phong-cach.md`).


## Phần riêng kênh Nguệch Ngoạc (nn.js)

### Khung điện ảnh, màu, viền
- `config.json`: `"bars": "wide"` (dải đen trên dưới — bắt buộc), `"style": "hoanghon"` (hồng–tím hoàng hôn; `"ngay"` cho đoạn ban ngày sáng).
- Viền sáng **kem đều quanh người** (kiểu Ifverse). Ghi đè: `"rim": { "mau": "#9fd8ff", "ben": 0 }` (`ben` -1/1 = một phía).

### Bảng HUD góc trái (nhận diện kênh — có ở mọi cảnh)
Đặt **một lần** trong `config.json`: `"hud": { "nhan": "PHẢN XẠ", "so": "25 ms", "phu": "THẾ GIỚI ×1", "kim": 0.15 }`. Cảnh nào số đổi thì ghi `args.hud` riêng (ghi đè). `"hud": false` để tắt (màn kết, thumbnail).
- `nhan`: tên chỉ số (PHẢN XẠ, SỨC MẠNH, TUỔI, IQ, TỐC ĐỘ…). `so`: giá trị chữ; hoặc `from` + `to` + `donvi` để đếm chạy (`at`, `dur`). `phu`: viên thuốc dưới bảng ("THẾ GIỚI ×0,1 · CƠ THỂ ×10"). `kim`: 0..1 kim đồng hồ đo. `co`: cỡ bảng (mặc định 1.5).

### Bối cảnh (`set`)
| Bối cảnh | Mô tả | `setArgs` |
|---|---|---|
| `phohoang` | dãy nhà phố tông mauve, cửa sổ vàng ấm, chậu hoa đỏ, cây đen, đèn đường loá, trời tím–hồng có mặt trăng | `cay` (false), `den` (false) |
| `bephoang` | bếp tông mauve: cửa sổ nhìn thành phố hoàng hôn, tủ, kệ, tủ lạnh trắng | — |
| `thanhpho` | đường chân trời tím, mặt trời hồng to, hàng rào đen tiền cảnh | `rao` (false) |
| `bancong` | ban công ban ngày: trời xanh nhạt, lan can trắng, 3 chậu hoa | `hoa` (false) |
| `duongdua` | đường chạy đỏ, cỏ, khán đài đông người | — |
| `duongxe` | phố hoàng hôn + mặt đường có vạch | — |
| `toitim` | nền tối tím cho sơ đồ khoa học | — |
Bối cảnh của bộ cũ (`ham`, `truongdem`, `phongkhach`, `lophoc`, `benhvien`, `duong`…) vẫn dùng được.

### Chữ mới (`texts`)
- `trang`: nhãn chữ trắng nhỏ (chú thích sơ đồ, "0,01 s").
- `vach`: **vạch vàng có nhãn** chạy dần trên mặt đường/sàn: `{ "kind": "vach", "x1": 0.05, "y1": 0.95, "x2": 0.95, "y2": 0.92, "t": "20 m, phanh", "at": 0.3 }`.
- `vienthuoc`: thẻ bo tròn màu kem chữ nâu ("≈ 100 m/giây", "≈ 50 lần / giây").
- Các kiểu `vang`, `nho`, `led`, `nghi`, `so_lon` vẫn dùng được (ít dùng ở kênh này).

### Mẫu cảnh mới
| Mẫu | Dùng cho | Tham số chính |
|---|---|---|
| `dongholon` | đồng hồ treo tường to, vùng quét cam theo giây, chữ mờ giữa mặt ("250 ms") | `quet` { `tu`, `den` (giây 0..60), `at`, `dur` }, `chu`, `gio`, `phut`, `giay`, `chay` (kim giây chạy, giây/giây), `actors`, `set`, `x`, `y`, `s` |
| `sodo` | chuỗi khối tròn phát sáng nối nhau, xung tín hiệu chạy dọc (tiếp sức thần kinh, quy trình, chuỗi nhân quả) | `nut` [{ `icon` (mat nao tim phoi tai tia giot dongho nhiet sao lich tien canhbao nguoi), `x`, `y`, `nhan`, `at` }], `xung` { `at`, `dur`, `mau` }, `tieude` |
| `thuocroi` | thí nghiệm thước rơi giữa hai ngón tay | `roi` (cm), `at`, `dur`, `nhan` |
Các mẫu `the` (thẻ số liệu), `thanh` (so sánh thanh), `dem` (đồng hồ đếm), `luat`, `chu`, `vat`, `mat`, `canh` dùng cho phần còn lại.

### Hiệu ứng hay dùng
`toc` (vệt tốc độ — thế giới chậm / bạn nhanh), `bui`, `vong` (nhận ra), `flash` (năng lực bật), `dong` (thế giới gần như đứng yên), `non` (đèn đường / đèn bàn), `muiten` (đường đi, quỹ đạo).

### Thumbnail (ảnh AI + chữ code)
`scenes/shots/thumb.js`:
```js
import { thumbNn } from '/packs/nguechngoac/pack.js';
thumbNn({ anh: 'THUMB', dong1: 'QUÁ', dong2: 'CHẬM', ty: 0.22, size: 170 });   // rot: -0.06 để nghiêng; mau2 đổi màu dòng 2
```
- Ảnh nền `anh/THUMB.png` (ảnh AI theo prompt trong `05-PACKAGE`, **để trống nửa trái** cho chữ). Chưa có ảnh: code vẽ nền tạm.
- Chữ **2 dòng góc trái**: dòng 1 trắng, dòng 2 vàng `#ffd93d`, font đậm nhất (Be Vietnam Pro 900), viền đen + bóng đổ, mỗi dòng 1–2 từ.
