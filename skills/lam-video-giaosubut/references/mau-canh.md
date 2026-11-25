# Mẫu cảnh của bộ phong cách `giaosubut`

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
- `who`: `ban` ("bạn" nam chính, hoodie **xanh dương đậm** #2f5fe0 — màu nhận diện kênh), `banxu` (bạn tóc xù), `crush` (nữ chính, hoodie **vàng**, tóc đuôi ngựa cao buộc chun vàng), `bangai` (nữ phụ hoodie tím, tóc dài), `banthan` (bạn thân hoodie cam, tóc xù), `me` (áo len hồng, búi), `ba` (sơ mi xám xanh), `ong`, `ba_ngoai`, `em` (nhỏ), `emgai` (nhỏ, tóc bím), `thay`, `cogiao` (áo dài), `bacsi`, `baoho` (đồ bảo hộ trắng), `congan`, `kexau`, `nguoila`, `qua1`–`qua4` (người phụ áo trầm). `outfit` ghi đè: `{ "mau": "#hex", "toc": "xu|bui|duoi|dai|bim|ngan|hoi", "buoc": "#hex" (màu chun buộc tóc), "quan": "#hex", "giay": "#hex", "kinh": true, "non": "luoitrai|nonla|kepi", "kid": true }`.
- `h`: chiều cao (mặc định 0.48 = cảnh trung rộng). Cảnh 2 người gần: 0.6–0.75. Đám đông xa: 0.25–0.35.
- `pose`: `stand relax wave point pointUp cheer hold holdUp think shrug hips head (ôm đầu) faceH (che mặt) clap (vỗ tay) push (đẩy) reach (với) sad crouch sit jump breath (nín thở, má phồng) lie phone`. `poseAt: [[0, "stand"], [0.8, "clap"]]` chuyển mềm.
- `face` (mắt tròn có con ngươi + chấm sáng, lông mày trắng, miệng hồng nhỏ, má hồng): `thuong to vui (^ ^) cuoi nheo (> <) lim (mí sụp) buon gian soc so nham khoc nghi tuTin ngac met yeu sao chet lo (lo lắng, đổ mồ hôi) nguong (ngượng, nhìn xuống, má đỏ)`. `blush: true` đỏ má hơn. `faceAt` đổi theo giây.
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
`setArgs`: `{ "dem": true }` ban đêm (phòng khách, phòng ngủ, hẻm, đường), `{ "mua": true }` mưa. `mo`: độ mờ nền (mặc định 1.1 — kênh này nền gần như sắc nét; 3–5 khi cận mặt; 8–9 cho cảnh điện thoại). `toi`: 0..0.6 phủ tối nền.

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
import { bg, nguoi, PROPS, drawHud } from '/packs/giaosubut/pack.js';
registerShot('s045', { draw(g, lt, info) { bg(g, 'hem', { dem: true }); nguoi(g, 700, 900, 520, { who: 'ban', pose: 'push', face: 'gian', t: lt }); } });
```
`nguoi(g, x, y, h, o)` nhận đúng các tham số như actor. Thumbnail: `scenes/shots/thumb.js` gọi `thumb({...})` (xem `phong-cach.md`).


## Phần riêng kênh Giáo Sư Bút (gsb.js)

### Ánh sáng viền nhân vật
Nhân vật có **viền sáng một phía** theo nguồn sáng của cảnh (không viền đều quanh người). Mặc định tự chọn theo bối cảnh (hầm: cam đèn bão bên trái; trường đêm: tím nhạt bên trái; công viên đêm: xanh lạnh bên phải). Ghi đè: `"rim": { "mau": "#f3a861", "ben": -1 }` (`ben` -1 = viền bên trái màn hình, 1 = bên phải).

### Bối cảnh mới (`set`)
| Bối cảnh | Mô tả | `setArgs` |
|---|---|---|
| `ham` | hầm trú ẩn bê tông tối: giường tầng sắt, quạt thông gió quay tay + đồng hồ áp, kệ bộ đàm, tờ hướng dẫn, bồn nước, thùng carton, **rèm nhựa in vịt vàng**, đèn bão | `den` (false = không đèn, 0 = đèn tắt), `denX` (0..1), `quay` (false = quạt đứng), `kim` (0..1 kim đồng hồ áp), `bodam` (true = đèn xanh bộ đàm sáng), `rem` (false bỏ rèm), `remMo` (0..1 kéo rèm) |
| `truongdem` | mặt ngoài dãy lớp ban đêm, trời tím có sao, cửa sổ tối, biển tên trên tường, cửa có đèn + nón sáng + bậc thềm | `ten` ("PHÒNG THỰC HÀNH"; `""` = không chữ), `tenX`, `cua` (false bỏ cửa), `cuaX`, `sang` (vài cửa sổ sáng đèn) |
| `hanhlangdem` | hành lang lớp đêm, lan can xanh, cửa lớp | `chuong` (true = chuông đỏ nhấp nháy) |
| `lophocsang` | lớp học ban ngày: 3 cửa sổ lớn có mặt trời + đồi xanh, tia nắng xiên, bảng xanh, đồng hồ, bàn gỗ | `dem` |
| `congviendem` | công viên đêm: hàng cây đen, nền tối, ống thông gió hình nấm | `mua` (mưa), `tro` (lớp tro xám trên đất), `ong` (false bỏ ống), `ongX` |
| `phomaiton` | dãy nhà nhiều màu mái nhọn ban đêm | `khoi` (mảng khói đen trôi trên trời) |
| `giay` | nền giấy kem có vân | — |
| `toiden` | đen tuyền (cho cảnh điện thoại/giấy note) | — |
Bối cảnh cũ (`phongkhach`, `phongngu`, `bep`, `lophoc`, `hem`, `benhvien`, `duong`…) vẫn dùng được.

### Đồ vật mới (`vat`)
`giuongtang` · `quattay` (`quay`, `toc`) · `dongho_ap` (`kim`) · `bodam` (`sang`) · `remvit` (`w`, `h`, `mo`) · `vit` (vịt vàng) · `thung` (`w`, `h`, `mau`, `chu`) · `bonnuoc` · `denbao` (`tat`) · `xo` (`chu`: "TÍ") · `ongthong` · `giayghi`.

### Chữ mới (`texts`)
- `led`: **biển LED đỏ** "NGÀY 2/90" (bộ đếm của kênh, đặt cao giữa tường): `{ "kind": "led", "t": "NGÀY 2/90", "x": 0.5, "y": 0.1 }` hoặc đếm chạy `{ "kind": "led", "from": 8, "to": 9, "het": 90 }` (mẫu chữ `mau_t`: "NGÀY {n}/{het}").
- `vang`: **nhãn IN HOA vàng, bóng mờ, không viền** đặt cạnh đồ vật hoặc trên đầu cảnh ("CÁI XÔ", "DÂY THỪNG", "LƯƠNG KHÔ", "THÔI KỆ!"). `color` đổi màu (trắng cho tiêu đề cảnh như "NẶNG NHƯ XI MĂNG").
- `nho`: chữ trắng nhỏ IN HOA (biển trên tường, nhãn trên bản đồ).
- `nghi`: **bong bóng tưởng tượng màu hồng** có 2 người tí hon + tim bay: `{ "kind": "nghi", "x": 0.68, "y": 0.3, "w": 0.42, "h": 0.3, "cast": ["ban", "crush"], "face": "vui", "tim": true }`.
- `so_lon`: số / chữ vàng to (≈ 5 KM, ×100).

### Hiệu ứng mới (`fx`, vẽ trong máy quay)
- `non`: nón đèn từ trần/đèn tường `{ "kind": "non", "x", "y", "goc": 90, "dai": 0.9, "rong": 40, "mau", "a", "lac" (độ lắc) }`.
- `denpin`: chùm đèn pin hẹp sáng trắng (cùng tham số; `goc` 0 = sang phải, 180 = sang trái).
- `muiten`: mũi tên đứt nét vàng chạy dần + nhãn `{ "kind": "muiten", "tu": [x, y], "den": [x, y], "nhan": "10 BƯỚC ←", "dut": true }`.
- `tro`: tro/bụi xám rơi khắp khung. (`mua`, `bui`, `tim`, `vong`… vẫn dùng.)

### Mẫu cảnh mới
| Mẫu | Dùng cho | Tham số chính |
|---|---|---|
| `bandogiay` | bản đồ vẽ trên giấy kem: đường lớn, điểm có icon, đường đi đứt nét xanh, đoạn kẹt đỏ, nhãn km, dấu X đỏ, vòng khoanh vàng | `diem` [{ `x,y,ten,icon` (`truong cho nha thidau congvien khoa benhvien`), `at` }], `duong` [{ `tu,den,cong,mau,dut,at,dur` }], `ket` { `tu,den,at` } (đoạn kẹt xe đỏ), `km` { `t,x,y,at` }, `xoa` { `x,y,at` }, `khoanh` { `x,y,r,at,nhan` }, `phuong` (đường lớn [[x1,y1,x2,y2]...]) |
| `zalo` | điện thoại cận, tay đen cầm, khung chat có thanh tiêu đề xanh + tên người gửi; hoặc màn khoá chỉ có giờ | `ten` ("Mẹ"), `tin` [{ `t`, `at`, `minh` }], `gio` ("10:12" = màn khoá), `set`, `x`, `tilt` |
| `giaynote` | tờ giấy trắng/kem trên nền tối, chữ viết tay xanh hiện dần (hoá đơn, thư, danh sách) | `dong` ["dòng 1", ...], `at`, `toc` (ký tự/giây), `mau`, `mauChu`, `set` |

### Thumbnail (ảnh AI + chữ code)
`scenes/shots/thumb.js`:
```js
import { thumbGsb } from '/packs/giaosubut/pack.js';
thumbGsb({ anh: 'THUMB', dong1: 'KẸT VỚI', dong2: 'CRUSH?!', y: 0.13, size: 150,
  tags: [{ t: 'DÂN SỐ: 2', x: 0.82, y: 0.42, mau: 'do' }],            // biển neon (do | xanh | hong | vang | lam)
  muiten: [{ t: 'BẠN', x: 0.12, y: 0.3, tox: 0.2, toy: 0.45 }] });   // nhãn trắng + mũi tên vàng chỉ nhân vật
```
- Ảnh nền: `anh/THUMB.png` (ảnh AI người dùng tạo theo prompt trong `05-PACKAGE`, **để trống 25% phía trên** cho chữ). Chưa có ảnh thì code vẽ nền tạm từ bối cảnh + nhân vật để xem bố cục.
- `dong1` trắng + `dong2` vàng `#ffe14a` trên **cùng một dòng ở trên cùng giữa** (`xuong: true` = 2 dòng; `align: 'left'` = lệch trái), viền đen rất dày + bóng đổ. Chữ tối đa 2–4 từ, có "?!" / "…" / "!".
