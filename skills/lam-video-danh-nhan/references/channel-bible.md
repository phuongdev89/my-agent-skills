# Channel Bible — kênh danh nhân bền vững

## Nhận diện cố định

- Palette: viền nâu đen `#392a21`, da ấm `#ffd9b3`, giấy kem `#fdf6e0`, đỏ đính chính `#c93b32`, vàng nhấn `#ffd34d`; mỗi nhân vật một màu áo cố định, đối thủ màu đối lập.
- Font: **Be Vietnam Pro 900** cho label/thumbnail/phụ đề; Patrick Hand cho biển năm/địa danh. Không dùng font hệ thống không nhúng cho chữ quan trọng.
- Voice mặc định tiếng Anh: `en-GB-RyanNeural` qua edge-tts, một giọng kể; đổi giọng là quyết định kênh, phải ghi lại và đóng băng hash từng tập.
- Nhân vật v2: mắt lớn lòng trắng/tròng nâu, mũi/má/tai, tóc/trang phục đúng thời đại, dấu hiệu nhận diện giữ qua mọi tuổi. Preset quân sự mặt trắng chỉ cho đám đông xa.

## Cấu trúc series

- Mở bằng khoảnh khắc nổi tiếng nhất nhưng hiểu sai nhất; quay về tuổi thơ; sợi chỉ đỏ tính cách; cao trào quay lại cảnh mở với hiểu biết mới; mặt tối; di sản; câu kết đảo.
- Motif mở–kết vòng tròn: cùng bố cục/đạo cụ ở mở bài và kết, khác chi tiết đính chính.
- Mỗi tập có `episode_spec.json`, asset-gap audit ≤12 family mới, preview 60–90s PASS trước full.

## Thumbnail và Short

- Thumbnail: 1 nhân vật lớn + 1 đạo cụ biểu tượng + 1 ký hiệu đỏ + chữ 2–4 từ, không lặp tiêu đề. Kiểm thật ở **168×94px** và **320×180px**: chữ đọc được, mặt không bị che, đạo cụ nhận ra trong 1 giây.
- Short 9:16: chủ thể trong safe zone giữa khung; chữ/phụ đề tránh vùng UI trên/dưới và hai mép; không để mặt/đạo cụ quan trọng dưới caption. Hook lấy từ `short_hooks.segment_range`, render sau khi voice full đóng băng.

## Publish package

MP4 1080p + thumbnail + SRT + chapters theo segment/chapter + mô tả có nguồn rút gọn + 15–25 tag + **2–3 Short hooks** đã xác định segment range. Kiểm final bằng `qa_final.py`, mở contact sheet bằng vision, nghe đoạn đinh.

## Vận hành tối thiểu

Backlog theo trạng thái: ý tưởng → spec/fact → voice freeze → asset/storyboard → preview → full → publish → analytics. Sau đăng ghi tối thiểu: ngày đăng, CTR thumbnail, retention 30s/50%/cuối, view 7/28 ngày, comment hỏi tiếp, Short nào kéo view về long. Quyết định tập sau dựa trên nghịch lý/retention, không chỉ view thô.
