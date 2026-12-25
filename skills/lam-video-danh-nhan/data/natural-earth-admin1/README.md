# Natural Earth Admin-1 — US states (bundled data)

`us-states-simplified.geojson` — bản đồ bang Mỹ thật dùng cho cảnh `real_map` /
`multi_node_board`, đóng gói sẵn trong skill để chạy portable, không cần tải lại.

- **Nguồn:** Natural Earth 1:10m Admin-1 States/Provinces
  (`ne_10m_admin_1_states_provinces`), lọc `adm0_a3 = USA` → 50 bang + DC (51 feature).
  - Trang gốc: https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/
  - File nguồn đã tải: https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
  - SHA-256 file nguồn lúc tải: `22d0e3ad85eb3e27f17cabf8ba2d50e554fbc27a87796ff891d958185da62fb5`
- **License:** Public domain. Điều khoản Natural Earth: mọi phiên bản dữ liệu
  raster + vector đều thuộc public domain, dùng mọi cách kể cả thương mại,
  không cần xin phép, không bắt buộc ghi credit (credit tuỳ chọn:
  "Made with Natural Earth."). Xem `LICENSE.txt` và
  https://www.naturalearthdata.com/about/terms-of-use/
- **Xử lý:** Douglas–Peucker tolerance 0.01°, làm tròn toạ độ 4 chữ số thập phân,
  bỏ đảo/mảnh offshore tí hon (trừ bang nhỏ miền Đông, DC, HI). Chỉ giữ properties:
  `name`, `postal`, `iso_3166_2`, `type_en`, `region`, `latitude`, `longitude`
  (latitude/longitude là điểm đặt nhãn gợi ý của Natural Earth).
- **Kích thước:** 318,826 bytes (~312 KB), 51 feature, ~15.9k điểm.
- **Checksum output:** SHA-256
  `9a4999e6f116230014247986f42e60aa3cc1b6d2a5e4db3230de30b28e23b089`
  (xem `manifest.json` + `SHA256SUMS`; `scripts/doctor.py` kiểm tra tự động).

## Cảnh báo lịch sử

Đây là **ranh giới bang hiện đại**, không phải ranh giới 1861–1865 hay bất kỳ
năm lịch sử nào. Khi vẽ bản đồ thời kỳ cũ (vd Nội chiến Mỹ): tô màu theo bảng
phân loại của tập phim, ghi chú caveat trong sidecar/metadata (West Virginia
tách khỏi Virginia 20/06/1863; lãnh thổ miền Tây khi đó chưa thành bang;
AK/HI chưa thuộc Mỹ). Đủ nét cho khung 1920×1080 editorial, không dùng cho
đo đạc/pháp lý.

## Dựng lại / kiểm tra

```bash
python build_us_states.py --check            # kiểm checksum, không ghi gì
python build_us_states.py                    # tải nguồn (~39 MB) và dựng lại
python build_us_states.py --source <path>    # dựng từ file nguồn đã tải
```

Chạy được Windows/macOS/Linux, chỉ dùng thư viện chuẩn Python 3.
