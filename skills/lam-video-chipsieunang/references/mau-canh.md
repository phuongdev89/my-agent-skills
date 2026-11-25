# Mẫu cảnh của bộ phong cách `chipsieunang`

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
- `who`: `ban` ("bạn", hoodie **cam** #f08a1e, **tóc dựng 5 sợi** — màu nhận diện kênh), `bankhong` (bạn không tóc), `me` (áo len tím nhạt, búi tóc), `ba`, `banthan` (xám xanh, tóc dựng), `crush` (hồng nhạt, tóc dài), `cobanxoi` (nón lá), `cogiao`, `thay`, `bacsi`, `em`, `nguoila`, `qua1`–`qua4`. Mọi người: đầu cầu đen 2.5D (đổ khối, chấm bóng nâu, viền kính trong + viền cam một phía), mắt trắng bầu dục nằm thấp, tay xám xanh, cổ áo xám xanh.
- `h`: chiều cao (mặc định 0.48 = cảnh trung rộng). Cảnh 2 người gần: 0.6–0.75. Đám đông xa: 0.25–0.35.
- `pose`: `stand relax wave point pointUp cheer hold holdUp think shrug hips head (ôm đầu) faceH (che mặt) clap (vỗ tay) push (đẩy) reach (với) sad crouch sit jump breath (nín thở, má phồng) lie phone`. `poseAt: [[0, "stand"], [0.8, "clap"]]` chuyển mềm.
- `face` (mắt trắng bầu dục): `thuong to vui (^ ^) cuoi nheo (> <) lim (mí phẳng — kiểu "cạn lời" hay dùng nhất) buon gian soc so nham khoc nghi tuTin ngac met yeu sao chet lo nguong`. `faceAt` đổi theo giây.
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
`setArgs`: `{ "dem": true }` ban đêm (phòng khách, phòng ngủ, hẻm, đường), `{ "mua": true }` mưa. `mo`: độ mờ nền (mặc định 4.2 — **xoá phông sâu là chất của kênh**; cận mặt mặc định 6; 9–14 cho cảnh cảm xúc / màn kết). `toi`: 0..0.6 phủ tối nền.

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
import { bg, nguoi, PROPS, drawHud } from '/packs/chipsieunang/pack.js';
registerShot('s045', { draw(g, lt, info) { bg(g, 'hem', { dem: true }); nguoi(g, 700, 900, 520, { who: 'ban', pose: 'push', face: 'gian', t: lt }); } });
```
`nguoi(g, x, y, h, o)` nhận đúng các tham số như actor. Thumbnail: `scenes/shots/thumb.js` gọi `thumb({...})` (xem `phong-cach.md`).


## Phần riêng kênh Chíp Siêu Năng (chip.js)

### Phụ đề, tên kênh, màu
- `config.json`: `"captions": true`, `"captionStyle": "karaoke"` (2–4 chữ IN HOA giữa dưới, chữ đang đọc **màu cam**), `"channel": "<tên kênh người dùng>"` (chữ vàng góc trái dưới), `"style": "phim"` (tông phim ấm, hạt phim; `"dem"` cho đoạn đêm), `"bars": "none"`.
- Cảnh có chữ to giữa khung (`daido`, `ketchu`, `chu`) đặt `"captions": false` ở cấp cảnh.
- Viền sáng: cam ấm bên phải (ban ngày), xanh lạnh khi bối cảnh đêm. Ghi đè `"rim": { "mau", "ben" }`.

### Bối cảnh (`set`)
| Bối cảnh | Mô tả | `setArgs` |
|---|---|---|
| `phongmay` | phòng ngoài: máy may của mẹ, kệ vải nhiều màu, cửa sổ nắng xiên | — |
| `hemsang` | đầu hẻm buổi sáng: tường vàng cũ, mái hiên sọc, dây điện, xe xôi bốc khói, cây | `xoi` (false), `xoiX` |
| `phoxedap` | phố cũ tường vàng, hàng rào sắt, xe đạp dựng, nắng xiên | `xe` (false) |
| `giaykedong` | nền giấy vở kẻ dòng có lề đỏ (cảnh giải thích) | — |
| `demxanh` | đêm xanh: núi xa, ô cửa sổ ấm | — |
Bộ cũ (`lophoc`, `hanhlang`, `hem`, `phongkhach`, `bep`, `benhvien`, `lophocsang`, `truongdem`…) vẫn dùng được; đều được làm mờ sâu.

### Hiệu ứng `soi` (sợi chỉ / dây nối phát sáng)
`{ "kind": "soi", "tu": "me", "den": ["ban", [0.8, 0.5]], "day": 6, "mau": "#ff4a4a", "at": 0.3, "dur": 0.8, "rung": 6 }` — nối ngực người `tu` tới từng người / điểm trong `den`; `day` 1–14 (to dần = tình cảm lớn dần; có thể là mảng theo từng sợi). Dùng cho mọi đề "nhìn thấy mối nối" (tình cảm, nợ, số lần gặp…) và đổi màu theo đề.

### Chữ mới (`texts`)
- `socam`: **số / chữ cam to viền tối** ("2 KM", "15.000Đ", "47 SỢI") đặt trên đầu hoặc cạnh nhân vật.
- `daido`: **dải đỏ ngang khung** chữ trắng IN HOA cho câu chốt: `{ "kind": "daido", "t": "47 sợi —|bỏ sót sợi lớn nhất", "y": 0.45 }` (dùng với mẫu `chu` + `"captions": false`).
- `vang`, `nho`, `nghi`, `led`, `so_lon` của bộ cũ vẫn dùng được.

### Mẫu cảnh mới
| Mẫu | Dùng cho | Tham số chính |
|---|---|---|
| `giaykedong` | **giải thích luật** trên giấy vở kẻ dòng: người tí hon xám (người khác) và cam (bạn), sợi chỉ đỏ nối, nhãn cam viết nghiêng | `nguoi` [{ `id`, `x`, `y`, `mau` (`xam` \| `cam` \| mã), `h`, `at` }], `soi` [{ `tu`, `den`, `day`, `at` }], `nhan` [{ `t`, `x`, `y`, `at`, `mau` }] |
| `ketchu` | màn kết: câu chủ đề kênh trắng giữa nền mờ | `t` ("Một chữ nếu… một cuộc đời khác." — đổi thành câu riêng của kênh người dùng), `t2`, `set` |

### Thumbnail (ảnh AI + chữ code)
```js
import { thumbChip } from '/packs/chipsieunang/pack.js';
thumbChip({ anh: 'THUMB', dong1: 'BIẾT AI', dong2: 'THÍCH MÌNH?', ty: 0.36, size: 170 });
```
- Ảnh nền `anh/THUMB.png` (ảnh AI theo prompt trong `05-PACKAGE`, **để trống nửa trái**). Chưa có thì code vẽ nền tạm.
- Chữ **2 dòng nửa trái, font hẹp cao (Anton)**: dòng 1 trắng, dòng 2 vàng `#ffe02a`, viền đen dày + bóng; thường kết bằng "?".
