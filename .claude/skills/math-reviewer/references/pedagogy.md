# Quy tắc sư phạm cho nhóm kết quả sư phạm

Mục tiêu bài giảng: người học hiểu **vì sao** cách giải đúng, biết **khi nào**
dùng, và có thể **tự thực hiện** phần phù hợp trình độ. Không bắt bài đơn giản
phải có đủ mọi hoạt động dưới đây. Nhóm kết quả này không thay thế kiểm tra
tính đúng của toán — hai nhóm độc lập.

## Xác định lớp/trình độ

- Dùng lớp/trình độ **đã được cung cấp** trong brief; không hỏi lại khi thông
  tin đã có.
- Thiếu thông tin quyết định cách giảng: phân tích kiến thức tiên quyết từ đề
  (chủ đề, phép toán, ký hiệu, yêu cầu chứng minh), đề xuất khoảng lớp kèm một
  lý do ngắn, rồi hỏi bằng lựa chọn click nếu host hỗ trợ (ví dụ
  `AskUserQuestion` hoặc `request_user_input_async`); không có công cụ chọn thì
  hỏi bằng văn bản đánh số và chờ.
- Không suy lớp chỉ từ độ lớn con số, tên file hay một từ khóa. Không khẳng
  định bài thuộc chương trình lớp cụ thể chỉ từ suy đoán.
- Kiến thức không thuộc phổ thông thì đưa lựa chọn trình độ tương ứng, không ép
  thành lớp 1–12.

## Bảy nguyên tắc trình bày

1. **Giải thích lý do.** Nêu ý nghĩa và điều kiện của phép biến đổi quan trọng,
   không chỉ đọc lại công thức. Mô tả cách chọn phương pháp; chỉ so sánh cách
   khác khi giúp hiểu cấu trúc bài.
2. **Làm rõ ký hiệu và biểu diễn.** Giải thích biến, đơn vị, quan hệ giữa sơ đồ
   và công thức. Chỉ dùng hình khi giúp hiểu; **không suy ra tính chất chỉ từ
   hình trông có vẻ đúng**. Hình, công thức và lời giảng phải cùng diễn đạt một
   quan hệ toán học.
3. **Phù hợp kiến thức nền.** Thuật ngữ và phương pháp phải theo được với lớp
   đã xác định; nhắc hoặc giải thích kiến thức mới trước khi dùng. **Dùng mẹo
   hay công cụ vượt trình độ làm lời giải chính mà không giải thích cơ sở là
   lỗi sư phạm** — kể cả khi toán đúng.
4. **Gợi ý vừa đủ.** Đi từ nhận diện dữ kiện → chọn hướng → gợi ý bước cụ thể.
   Trong nội dung không tương tác, chọn mức gợi ý theo trình độ dự kiến, không
   giả định người học đã hiểu hoặc làm đúng.
5. **Xử lý hiểu lầm có mục đích.** Lỗi dễ gặp liên quan thì chỉ rõ vì sao sai
   và cách sửa. Không gán lỗi cho người học khi chưa thấy bài làm.
6. **Chừa cơ hội suy nghĩ.** Câu hỏi cụ thể ("Vì sao cần trừ ở cả hai vế?")
   thay vì "Các em hiểu chưa?". Câu hỏi/gợi ý và phần tự làm phải có ý nghĩa
   với bài này, không phải câu trang trí.
7. **Giữ mạch bài rõ.** Mỗi đoạn một ý chính, nối dữ kiện với bước suy luận;
   lời giảng khớp công thức đang hiển thị. Không thêm nội dung không giúp hiểu.

## Hai chế độ giải

| Chế độ | Cách dạy đúng | Phần tự làm |
|---|---|---|
| `answer` | Trình bày đủ bước và lý do, kiểm tra, kết luận đúng yêu cầu đề | Cuối bài phải công bố đáp án |
| `guided` | Chọn gợi ý đủ để người học tiếp tục; giải thích phương pháp, hướng dẫn cách tự kiểm tra | Chừa một bước suy luận hoặc tính toán **có ý nghĩa**, vừa sức; chưa công bố kết quả cuối |

**`guided` không phải giải hết rồi che con số cuối.** Phần người học tự làm
phải được xác định trước; không hoàn tất chứng minh rồi chỉ bỏ câu "điều phải
chứng minh"; không loại hết phương án trắc nghiệm sai để còn đúng một phương án.

Ví dụ minh họa — đề: tìm x biết `2x + 5 = 17`.

**`answer` — chưa đạt:** "Chuyển vế đổi dấu. Đáp án là x bằng sáu." (đọc công
thức, không giải thích vì sao; kiểm tra thay nghiệm bị bỏ)

**`answer` — đạt:** "Thầy trừ năm ở cả hai vế để giữ phương trình tương đương
và đưa phần chứa x đứng riêng. Khi đó, hai nhân x bằng mười hai. Chia cả hai
vế cho hai, ta được x bằng sáu. Thay sáu vào đề, hai nhân sáu cộng năm bằng
mười bảy, nên kết quả thỏa mãn đề bài."

**`guided` — chưa đạt:** "Thầy tính được hai nhân x bằng mười hai, rồi x bằng
sáu. Các em tự viết đáp án nhé." (kết quả đã lộ)

**`guided` — đạt:** "Mục tiêu là đưa x đứng riêng. Để bỏ phần cộng năm, ta cần
thực hiện phép tính nào ở cả hai vế? Sau khi tự rút gọn, các em hãy tìm cách
xử lý hệ số hai của x. Hãy viết giá trị tìm được và thay lại vào đề để kiểm tra
hai vế."

Ghi chú xưng hô: một số project quy định persona giảng cụ thể (ví dụ xưng
"thầy"); reviewer kiểm theo quy ước của project đang review nếu được khai
báo, không áp chéo quy tắc persona giữa các project.

## Checklist nhóm sư phạm

- Người học với lớp đã xác định có đủ kiến thức nền để theo cách giải không?
- Các bước quan trọng có lý do và điều kiện đúng; thuật ngữ/ký hiệu nhất quán?
- Hình, lời đọc và công thức có cùng diễn đạt một quan hệ toán học không?
- Câu hỏi hoặc lỗi thường gặp được chọn có giúp hiểu bài này không?
- Với `answer`: lời giảng đủ bước, có kiểm tra và kết luận đúng yêu cầu chưa?
- Với `guided`: phần tự làm có ý nghĩa, vừa sức, cách tự kiểm tra rõ, chưa lộ
  kết quả cuối chưa? (chi tiết lộ đáp án xem `guided-leak-check.md`)
