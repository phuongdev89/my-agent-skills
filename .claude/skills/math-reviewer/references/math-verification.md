# Quy tắc kiểm tra tính đúng của toán

Áp dụng cho lời giải, bản dịch và kịch bản bài giảng toán ở mọi cấp học, cả hai
chế độ `answer` và `guided`. Đây là lượt đánh giá độc lập của reviewer, không
phải hệ chứng minh hình thức.

## Kiểm tra nguồn đề và đầu vào

- Đọc đề gốc nguyên văn: dữ kiện, đơn vị, yêu cầu, hình gốc. Ghi revision/hash
  của từng file đầu vào để kết quả gắn với đúng nội dung đã kiểm.
- Đề có hình cần thiết thì dùng **hình gốc**; không dùng sơ đồ do agent tự dựng
  thay thế. Không suy dữ kiện chỉ từ hình trông có vẻ đúng — hình minh họa
  không chứng minh kết luận.
- Bản dịch phải giữ đầy đủ ý nghĩa toán học: thứ tự câu, số, ký hiệu, điều
  kiện, đơn vị. Không dịch, tóm tắt hay phiên âm làm mất/đổi dữ kiện.
- PDF đề bài cần được trích thành dữ kiện đầy đủ trước khi kiểm; nếu bản chép
  thiếu thì báo `uncertain`, không giải tiếp trên đề thiếu.
- Thiếu dữ kiện quyết định cách kiểm (lớp, chế độ) thì hỏi bằng lựa chọn click
  nếu host hỗ trợ; không hỏi lại dữ liệu đã có trong brief.

## Lượt giải độc lập

Lượt này chỉ nhận: đề gốc, hình gốc, ngôn ngữ, chủ đề/trình độ nếu có.
**Không** nhận đáp án, lời giải, kịch bản có sẵn hay bản dịch do agent viết.

- Ghi đáp án, các bước kèm lý do, điều kiện áp dụng, các trường hợp, phép kiểm
  tra cụ thể và những điểm chưa chắc chắn.
- Thiếu dữ kiện hoặc chưa giải được thì dừng ở `uncertain`; không đoán tiếp để
  có kết quả.
- Có thể chạy phép tính trợ giúp thật (script nhỏ trong thư mục task) và ghi
  kết quả thực tế vào báo cáo. Câu "đã chạy Python" chỉ là bằng chứng khi có
  thực thi và đầu ra thật; không coi lời kể là bằng chứng thực thi.

## Lượt đối chiếu

Nhận: đề gốc, lời giải độc lập, lời giải cần kiểm và kịch bản (nếu có).

- Kiểm **từng bước quan trọng**: suy luận, điều kiện áp dụng định lý/phép biến
  đổi, các trường hợp, đáp án và phép kiểm tra.
- **Đáp án đúng nhưng lập luận sai vẫn phải báo lỗi** ở nhóm tính đúng của toán.
- Đếm trùng/bỏ sót trong bài tổ hợp; nghiệm ngoại lai/mất nghiệm trong phương
  trình; dấu và từng khoảng trong bất phương trình.
- Bản dịch: đối chiếu với đề gốc về ý nghĩa toán học.
- Nội dung giảng: lời đọc có đúng nội dung toán của lời giải không; có đổi dữ
  kiện khi chuyển từ ký hiệu sang lời nói không.

## Kiểm tra theo loại bài

| Loại bài | Kiểm tra cần làm |
|---|---|
| Số học, bài có lời văn | Tính lại hoặc tính ngược; kiểm tra đơn vị và độ hợp lý của kết quả |
| Phương trình / hệ phương trình | Thay nghiệm vào đề gốc; kiểm nghiệm ngoại lai, mất nghiệm và điều kiện xác định |
| Bất phương trình | Kiểm tra dấu, điều kiện và từng khoảng; thử điểm để kiểm chứng, không thay cho chứng minh |
| Hình học / chứng minh | Kiểm tra từng suy luận, định lý dùng có đúng giả thiết không; hình vẽ không chứng minh kết luận |
| Xác suất / tổ hợp | Rà soát đếm trùng/bỏ sót; liệt kê đầy đủ trường hợp nhỏ khi phù hợp để đối chiếu |
| Đạo hàm / tích phân | Kiểm tra miền xác định và thao tác tính ngược phù hợp |

Trước khi đối chiếu, xác nhận lời giải đang kiểm đã đọc đúng cách hiểu đề. Nếu
một cách đọc làm bài trở nên tầm thường và cách đọc khác làm bài có nội dung,
nêu rõ cả hai và kiểm theo cách đọc có lý do thuyết phục hơn; ghi cách hiểu đã
dùng vào báo cáo.

## Bất đồng và đa số phiếu

- Không lấy đa số phiếu hay sự đồng ý giữa nhiều model làm bằng chứng đủ để
  kết luận đúng. Hai model cùng sai vẫn là hai lần sai.
- Khi lời giải độc lập mâu thuẫn với lời giải cần kiểm: đọc lại bằng chứng từng
  bước, chỉ ra bước nào sai và vì sao; nếu không phân định được thì kết luận
  `uncertain` kèm mâu thuẫn cụ thể.
- Reviewer không tự sửa lời giải/kịch bản; chỉ đề xuất sửa. Sửa xong phải được
  kiểm lại.

## Kiểm lại sau sửa

- Khi nội dung toán liên quan được sửa, kiểm lại **phần bị ảnh hưởng** trên
  revision mới của đầu vào.
- Không tái sử dụng kết quả kiểm của revision khác; revision đổi thì trạng
  thái cũ vô hiệu, kể cả khi chỉ sửa một phần.
- Đổi presentation không đổi nội dung toán (ví dụ đổi giọng đọc) không buộc
  kiểm lại phần toán; đổi nội dung giảng thì kiểm lại phần giảng liên quan.

## Trạng thái

| Trạng thái | Khi nào dùng |
|---|---|
| `pass` | Lượt giải độc lập hoàn tất, mọi mục đối chiếu trong phạm vi khai báo đạt, không còn lỗi hay điểm chưa giải quyết |
| `fail` | Có lỗi xác định, kể cả khi lời giải tự ghi là đúng |
| `uncertain` | Chưa giải được, thiếu dữ kiện, còn mâu thuẫn hoặc còn điểm chưa kiểm tra |
| `unverified` | Thiếu đầu vào hoặc môi trường không cho thực hiện kiểm |

`pass` luôn gắn kèm phạm vi và revision. Không nâng nhãn `fail`/`uncertain`/
`unverified` thành `pass` để bỏ chặn sản xuất.
