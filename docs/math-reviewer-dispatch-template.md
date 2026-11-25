# Mẫu giao việc: `dieu-phoi-kich-ban` → agent `math-reviewer`

Mẫu này dành cho skill `dieu-phoi-kich-ban` của project Affiliate để gọi agent
kiểm định toán. Chỉ dán vào skill đó khi được phép sửa project đích; trong
repo này nó là tài liệu bàn giao, không phải tích hợp đã bật.

## 1. Điều kiện gọi

- Đã có ít nhất một trong: đề gốc (`problem`), lời giải (`solution`), kịch bản
  (`script`). Chỉ có đề cũng gọi được — agent sẽ giải độc lập rồi kiểm định.
- Lớp/trình độ và chế độ (`answer`/`guided`) đã xác định từ bước chọn trước
  đó; thiếu thì để agent hỏi người dùng bằng lựa chọn click, không tự mặc định.
- Agent hoạt động ở cả hai kiểu host:
  - Host đăng ký agent (Codex/Claude Code/Zcode sau khi nạp): gọi trực tiếp
    agent `math-reviewer`.
  - Host chưa đăng ký: giao việc cho một subagent generic kèm chỉ dẫn đọc
    `.agents/skills/math-reviewer/SKILL.md` trước khi làm.

## 2. Bước trong luồng `dieu-phoi-kich-ban`

Chèn sau khi có lời giải/kịch bản nháp, TRƯỚC TTS/render/xuất bản:

```text
[..] soạn lời giải + kịch bản
  → GIAO KIỂM ĐỊNH cho math-reviewer (mẫu ở mục 3)
  → pass   : tiếp tục bước sản xuất tiếp theo
  → fail   : sửa theo danh sách lỗi của reviewer → GIAO KIỂM LẠI (revision mới)
  → uncertain / unverified : xử lý nguyên nhân (thiếu dữ kiện / thiếu đầu vào)
             rồi giao kiểm lại. KHÔNG tự đổi nhãn thành pass.
```

Quy tắc cổng: chỉ được tiếp tục sản xuất khi báo cáo kiểm định có trạng thái
`pass`. Báo cáo nằm ở `<task>/review/review-report.md` — đây là tài liệu nội
bộ chứa lời giải đầy đủ, không đưa vào gói cho học sinh ở chế độ `guided`.

## 3. Mẫu prompt giao việc

```markdown
Giao kiểm định toán cho agent math-reviewer (định nghĩa: .claude/agents/math-reviewer.md
hoặc .agents/agents/math-reviewer.toml; quy tắc chuyên môn: .agents/skills/math-reviewer/SKILL.md).

--problem "<task>/input/problem.md"
--solution "<task>/artifacts/solution.md"      # nếu chưa có, bỏ dòng này
--script "<task>/artifacts/script.md"          # nếu chưa có, bỏ dòng này
--grade "<lớp đã chọn, ví dụ 7>"
--mode "guided"                                # hoặc answer
--output "<task>/review/"

Yêu cầu:
1. Chạy đúng hai lượt trong SKILL.md: giải độc lập từ đề gốc trước, không đọc
   solution/script trước khi xong lượt độc lập.
2. Nếu host hỗ trợ subagent: lượt giải độc lập và lượt nghiệm thu do subagent
   ngữ cảnh mới thực hiện; nếu không, ghi rõ giới hạn này vào mục 8 của báo cáo.
3. Ghi review-report.md đủ 9 mục vào --output. Không sửa file đầu vào.
4. Trả về: STATUS (pass/fail/uncertain/unverified) + danh sách lỗi theo vị trí,
   mức độ, bằng chứng, đề xuất sửa.
```

## 4. Xử lý kết quả trong `dieu-phoi-kich-ban`

- **pass**: ghi nhận revision đã kiểm (hash trong báo cáo); mọi thay đổi nội
  dung toán/sư phạm sau đó phải kiểm lại, không tái sử dụng kết quả cũ.
- **fail**: bàn giao danh sách lỗi cho dev/sáng tạo sửa từng vị trí; sửa xong
  gọi lại với tham số như trên; tuyệt đối không dán nhãn pass thủ công.
- **uncertain**: quay lại bước làm rõ đề/brief (thiếu dữ kiện, mâu thuẫn);
  sau khi bổ sung, kiểm lại toàn bộ.
- **unverified**: kiểm tra đầu vào/thư mục output có tồn tại và đủ đọc không;
  lỗi môi trường thì báo người điều phối, không tự chế thay thế kiểm định.

## 5. Điều agent này KHÔNG làm

- Không tự gọi TTS, tạo ảnh, render, xuất bản hay bất kỳ API nào.
- Không sửa lời giải/kịch bản — chỉ đề xuất sửa trong báo cáo.
- Không dùng đồng thuận nhiều model thay cho bằng chứng từng bước.
