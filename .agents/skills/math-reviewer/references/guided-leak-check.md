# Checklist soát lộ đáp án (chế độ guided)

Chạy nhóm kiểm này cho **mọi** kịch bản ở chế độ `guided`. Lời giải đầy đủ
trong nội bộ vẫn giải hết — chỉ nội dung **cho học sinh** bị chặn lộ kết quả
cuối và bước quyết định.

## Nguyên tắc

- `guided` là để ngỏ kết quả cuối, **không phải** giải hết rồi che con số cuối.
- Không chỉ bỏ cảnh đáp án sau khi đã đọc nghiệm ở bước trước — lộ ở đâu cũng
  tính lỗi.
- Không loại hết phương án trắc nghiệm sai để còn đúng một phương án.
- Không hoàn tất chứng minh rồi chỉ bỏ câu "điều phải chứng minh".
- Validate schema và kiểm tra cấu trúc **không chứng minh** nội dung không lộ
  đáp án về mặt ý nghĩa; phải đọc nội dung từng mục.

## Bảng rà soát

| Đối tượng | Kiểm tra |
|---|---|
| Lời đọc (`voiceText`) mọi cảnh | Không đọc nghiệm, không đọc kết quả của bước quyết định, không tính hộ bước còn lại |
| Tiêu đề (`title`) các cảnh | Không chứa đáp án hay con số cuối |
| Công thức (`equations`) hiển thị | Không hoàn tất phép tính đến đáp án; không rút gọn đến giá trị cuối |
| Ghi chú (`note`) | Không gợi ý trực tiếp kết quả ("thay x bằng 6" là lộ) |
| Phụ đề / caption | Được sinh từ lời đọc — lời đọc sạch thì phụ đề sạch; nếu phụ đề được viết riêng thì soát riêng |
| Sơ đồ / hình minh họa | Không annotate kết quả; hình không hiển thị trạng thái đã giải |
| Cảnh kiểm tra (`check`) | Chỉ hướng dẫn cách tự kiểm tra **khi người học đã có kết quả**; không thay nghiệm vào phương trình rồi đọc vế bằng nhau ra đáp án |
| Cảnh luyện tập (`practice`) | Giao bước còn lại có ý nghĩa; không gợi ý dẫn thẳng đến đáp án |
| Cảnh kết / lời chúc | Không nhắc lại kết quả; CTA không tiết lộ đáp án |
| Trắc nghiệm | Không đánh dấu/loại trừ đến mức còn đúng một phương án; không đọc phương án đúng |
| Mở đầu / thumbnail / tiêu đề video | Không tiết lộ đáp án hay hình đã giải xong |
| Tài nguyên công khai | File, link trả kèm không chứa lời giải đầy đủ; giải thích kết quả không nằm ở phụ lục "che giấu" |

## Tách nội bộ khỏi gói học sinh

- Lời giải đầy đủ, báo cáo kiểm định và phần duyệt là **tài liệu nội bộ** cho
  người tạo nội dung: không đưa vào video, phụ đề, gallery, gói bàn giao cho
  học sinh, hay bất kỳ endpoint/tài nguyên nào người xem tiếp cận được.
- Khi review gói bàn giao: liệt kê file/nội dung thuộc gói và xác nhận không
  mục nào chứa lời giải đầy đủ hay đáp án cuối ở chế độ `guided`.

## Kết luận

- Phát hiện bất kỳ mục nào lộ kết quả cuối hoặc bước quyết định → lỗi nhóm
  "lộ đáp án", tổng hợp không được là `pass`.
- Ghi rõ từng vị trí lộ: cảnh/vị trí, trích nguyên văn làm bằng chứng, đề xuất
  cách sửa giữ đúng chế độ `guided`.
