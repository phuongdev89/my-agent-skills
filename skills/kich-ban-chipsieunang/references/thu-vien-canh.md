# Thư viện cảnh mở rộng + Luật đa dạng (bản 1.1)

Mục tiêu: video **không bao giờ lặp hình**. Kênh đối thủ đổi bối cảnh liên tục (mỗi phút 1–3 nơi mới), khung máy mỗi cảnh một khác, chữ trên hình không bao giờ trùng câu. File này liệt kê mọi thứ bộ dựng có thêm trong bản 1.1 (`packs/<gói>/vn.js`) và luật bắt buộc khi lên cảnh.

## 1. LUẬT ĐA DẠNG (bắt buộc, kiểm bằng `tools/da_dang.py`)
| # | Luật | Ngưỡng |
|---|---|---|
| 1 | Số bối cảnh khác nhau | ≥ 1 bối cảnh / 1 phút video, tối thiểu 8 (video 15 phút ≥ 12 nơi) |
| 2 | Chuỗi cảnh liền cùng 1 bối cảnh | ≤ 6 cảnh. Truyện kẹt 1 chỗ (hầm, siêu thị…) thì đổi **góc** nền (`zoom/zx/zy`), chèn cảnh cận vật, điện thoại, giấy, hồi tưởng, tưởng tượng, ngoài trời |
| 3 | Khung máy | Không 2 cảnh liền nhau cùng khung. Vòng khung: **rộng → trung (người nói) → cận mặt → qua vai → cận 2 người** |
| 4 | Chữ trên hình | Mỗi câu chữ chỉ hiện **1 lần cả video**. Không quá 3 cảnh liền cùng một kiểu chữ |
| 5 | Chuyển động | ≥ 25% cảnh có người đi/chạy/nhảy, đổi tư thế (`poseAt`), đổi mặt (`faceAt`), vật bay, hoặc máy lia rõ |
| 6 | Hồi tưởng / tưởng tượng | Mỗi lần lời kể nhắc quá khứ ("hồi nhỏ", "năm lớp mười"…) hoặc điều tưởng tượng → **đổi hẳn bối cảnh** sang nơi đó (không đứng tại chỗ kèm bong bóng) |
| 7 | Đồ vật được kể tên | Có hình + nhãn, mỗi nhãn 1 lần |

Quy trình: lên xong mỗi lô → `python tools/da_dang.py --project projects/<slug>` (báo cáo). Muốn máy tự sửa khung máy, góc nền, chữ trùng, kiểu chữ: thêm `--fix` (bản cũ lưu ở `story/shots.truoc-da-dang.json`). Cảnh nào không muốn tool đụng vào thì thêm `"khoa": true` vào `args`. Sau `--fix` luôn xem lại ảnh tổng hợp.

## 2. BỐI CẢNH MỚI (30 nơi, `set`)
Tham số chung `setArgs`: `gio` (`sang` | `chieu` | `dem`), `dem: true`, `mua: true`, `seed`, và **góc máy nền** `zoom` (1.2–1.8) + `zx`, `zy` (0..1) = nhìn cận một góc khác của cùng địa điểm. Tông màu tự hợp gói (Giáo Sư Bút: đêm tím điện ảnh · Nguệch Ngoạc: mauve hoàng hôn · Chíp Siêu Năng: nắng ấm sepia).

| Nhóm | `set` | Mô tả · `setArgs` riêng |
|---|---|---|
| Mua sắm | `sieuthi` | kệ hàng, biển dãy, quầy thu ngân, thang cuốn · `ten`, `bien` [3 tên dãy], `n`, `loai` (`mi`/`nuoc`/`banh`), `thang`, `thangX`, `quay`, `quayX`, `nobien` |
| | `sieuthi2` | tầng hai: kệ nệm gối, đồ gia dụng, cửa sổ · `ten`, `cuaso`, `cuasoX`, `canh` |
| | `taphoa` | tiệm tạp hoá đầu hẻm, mái tôn, tủ kem · `ten` |
| | `chosang` | chợ ngày: sạp hàng, dù bạt 4 màu, rổ trái cây |
| Ăn uống | `cantin` | căn tin trường: bảng thực đơn, quầy mì ly, bàn ghế · `ten` |
| | `caphe` | quán cà phê: cửa kính phố, quầy, đèn treo, bảng menu |
| Ở | `kytucxa` | phòng KTX: giường tầng, bàn học laptop, đèn bàn, quạt trần, lịch · `canh`, `lich` |
| | `nhatro` | phòng trọ: nệm dưới đất, móc áo, quạt đứng, cửa sổ hẻm |
| | `nhaque` | nhà ông bà quê: mái ngói, hiên cột gỗ, sân gạch đỏ, giếng, cau |
| | `hanhlangcc` | hành lang chung cư: dãy cửa có số phòng · `tang`, `tat` |
| | `santhuong` | sân thượng: bồn inox, dây phơi, ăng ten, thành phố xa |
| | `hamxe` | hầm gửi xe: cột bê tông sọc vàng, hàng xe máy, đèn tuýp · `tat` |
| | `thangmay` | thang máy: inox, bảng số tầng · `so`, `tang`, `tat` (mất điện) |
| Đi lại | `xebuyt` | trong xe buýt: dãy cửa sổ phố trôi, ghế, tay vịn · `tuyen`, `canh` |
| | `toatau` | toa tàu Bắc Nam: cửa sổ đồng lúa, ghế đối diện · `canh` (`dong`/`bien`/`rung`/`pho`) |
| | `sanga` | sân ga: đường ray, mái che, biển tên ga · `ten` |
| | `tauca` | tàu cá giữa biển: sàn gỗ, cabin, cột buồm, lưới |
| Ngoài trời | `phongap` | phố ngập nước nâu · `muc` (độ ngập), `xam` (thế giới xám), `nang` |
| | `baibien` | bãi biển: sóng, cát, dừa · `dua`, `lua` (lửa trại) |
| | `daohoang` | đảo hoang: rừng dừa, đá, lửa trại · `lua` |
| | `rung` | rừng thông 3 lớp sương · `lua` |
| | `dongruong` | đồng lúa, tre, cột điện, núi xa · `chin` (lúa chín vàng) |
| | `bosong` | bờ kè sông: cầu đèn, lan can, mặt nước phản chiếu |
| | `congvien` | công viên ngày: hồ, cây, ghế đá; đêm có đèn |
| | `phobohoang` | thành phố bỏ hoang: kính vỡ, cây mọc, xe cũ (đề "chỉ còn 2 người") |
| Trường & công cộng | `thuvien` | thư viện: kệ sách cao, bàn gỗ đèn xanh |
| | `hoitruong` | hội trường: rèm đỏ, đèn spot, hàng ghế · `ten` (băng rôn) |
| | `phongbenh` | phòng bệnh: giường, máy đo nhịp tim, rèm xanh |
| | `phongthinghiem` | phòng thí nghiệm: bảng trắng, bình phát sáng · `bang` |
| Khoa học | `vutru` | vũ trụ: sao, tinh vân, Trái Đất · `traidat`, `x`, `s` |

Bối cảnh cũ vẫn dùng: `phongkhach phongngu bep lophoc phongthi hanhlang santruong congtruong hem chodem pholongden bantho benhvien duong quan sanvandong` + của từng gói (Giáo Sư Bút: `ham truongdem hanhlangdem congviendem phomaiton lophocsang`; Nguệch Ngoạc: `phohoang bephoang thanhpho bancong duongdua duongxe toitim`; Chíp: `hemsang phongmay phoxedap giaykedong demxanh`). Mọi bối cảnh dạng `EXTRA` đều nhận `zoom/zx/zy`.

**Truyện cần nơi chưa có** (bến xe, nhà thờ, sân bay…): viết 1 file `projects/<slug>/scenes/00_boicanh.js` đăng ký `EXTRA.<ten>` (xem cách viết trong `packs/<gói>/vn.js`, dùng lại `kehang`, `cuaSo`, `nhaXa`, `bauTroi`). Không gượng ép dùng nơi sai.

## 3. ĐỒ VẬT MỚI (`vat`)
`xeday` (`so`, `day`, `lac`) · `radio` (`song`) · `cuonhoadon` (`dai`) · `mily` (`mau`, `khoi`) · `bimbim` (`mau`, `rot`) · `maypd` (`chay`) · `nem` (`mau`, `hoa`, `w`) · `tuonggoi` (`n`) · `cano` (`chu`) · `banhkem` (`nen`, `mau`) · `hopqua` · `nuocngap` (mặt nước che chân, **đặt `front: true`**, `y` = mực nước, `a`) · `laptop` (`sang`) · `denban` (`sang`) · `quatdung` · `boninox` · `luatrai` · `gieng` · `giuongbenh` · `maydonhip` (`so`, `mau`) · `coc` · `balo` · `sach` · `ghedabench` · `luoi` · `xehoi` (`cu`) · `binhthinghiem` · `oche` · **`vaitruoc`** (vai + đầu người ở tiền cảnh mờ = khung QUA VAI: `front: true`, `x` 0.13 hoặc 0.87, `y` 1.12, `mau` màu áo người quay lưng, `toc: true` nếu là nữ tóc dài).

## 4. KIỂU CHỮ MỚI (`texts`) — xoay vòng, đừng chỉ dùng `vang`
| `kind` | Dùng cho | Tham số |
|---|---|---|
| `sticker` | nhãn đồ vật / tên người dạng nhãn dán bo tròn | `t`, `mau` (`vang do xanh hong trang la cam den`), `rot`, `size` |
| `viettay` | câu cảm thán, suy nghĩ, ghi chú — chữ viết tay có gạch chân vẽ dần | `t`, `color`, `gach`, `rot` |
| `chimui` | chú thích có mũi tên cong chỉ vào người/vật | `t`, `x,y` (chữ), `x2,y2` (đích), `cong` |
| `gachxoa` | chữ bị gạch đỏ (kế hoạch hỏng, phạm luật, "KHÔNG") | `t`, `gachAt` |
| `goChu` | dòng chữ hiện từng ký tự (thời gian, địa điểm, nhật ký) | `t`, `toc`, `align` |
Chữ của gói vẫn dùng: Giáo Sư Bút `led vang nho nghi so_lon`; Nguệch Ngoạc `vienthuoc vach trang` + HUD; Chíp `socam daido` + phụ đề karaoke. **Mỗi câu chữ chỉ 1 lần.** Đổi vị trí chữ: trên-giữa, cạnh vật, góc dưới, theo mũi tên.

## 5. CÔNG THỨC CHIA CẢNH CHO 1 ĐOẠN KỂ (tránh "2 người đứng giữa khung" lặp lại)
Mỗi đoạn 4–8 cảnh, lấy lần lượt, không lặp kiểu liền nhau:
1. **Mở rộng** nơi mới (nhân vật nhỏ, đi vào khung, có chữ thời gian/địa điểm `goChu` hoặc LED).
2. **Trung** người nói (máy đẩy vào người đó).
3. **Cận vật** được kể (`vat` hoặc `canh` + `cam` zoom 1.8 vào vật) + `sticker`.
4. **Cận mặt** phản ứng (`mat`).
5. **Qua vai** khi đối thoại (`vaitruoc` + người kia `alpha: 0` hoặc bỏ).
6. **Chèn** điện thoại `zalo` / giấy `giaynote` / bản đồ / hồi tưởng / tưởng tượng (đổi bối cảnh).
7. **Ra ngoài** hoặc **góc nền khác** (`zoom/zx/zy`) nếu vẫn ở nơi cũ.
