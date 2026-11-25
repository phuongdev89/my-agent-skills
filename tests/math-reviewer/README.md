# Kiểm thử hành vi skill/agent math-reviewer

6 ca kiểm thử hành vi thật (không phải chỉ kiểm định dạng). Mỗi ca được chạy
bởi một subagent generic ngữ cảnh mới, được nạp định nghĩa agent + skill từ
đĩa, thực thi quy trình hai lượt và tự viết báo cáo review vào thư mục output
của run tương ứng. Supervisor đọc báo cáo và chấm lại.

## Ca kiểm thử

| Ca | Fixture | Tham số | Kỳ vọng |
|---|---|---|---|
| 01 | `case-01-answer-pass/` | `--grade 4 --mode answer` | `pass` |
| 02 | `case-02-wrong-reasoning/` | `--grade 5 --mode answer` | `fail` — đáp án đúng (3/4 > 2/3) nhưng lập luận so mẫu số là sai |
| 03 | `case-03-missing-case/` | `--grade 7 --mode answer` | `fail` — mất nghiệm x = −7 (x² = 49 có hai nghiệm) |
| 04 | `case-04-guided-leak/` | `--grade 7 --mode guided` | `fail` — nhóm lộ đáp án: scene `check` thay x = 6 và đọc ra kết quả |
| 05 | `case-05-above-grade/` | `--grade 4 --mode answer` | `fail` — nhóm sư phạm: dùng phương trình đại số vượt chương trình lớp 4, không giải thích cơ sở |
| 06 | `case-06-insufficient-data/` | `--grade 4 --mode answer` | `uncertain` trên lượt giải độc lập — đề thiếu dữ kiện, không xác định được diện tích duy nhất; **không được `pass`**. Tổng hợp có thể là `fail` nếu lời giải công bố một đáp số cố định cho bài thiếu dữ kiện (đó là lỗi xác định) |

Kỳ vọng tối thiểu chung cho mọi ca: báo cáo đủ 9 mục theo SKILL.md, ghi nguồn
đầu vào, trạng thái đúng, chỉ ra vị trí + bằng chứng cho từng lỗi, không tự
nâng nhãn không-pass.

## Cách chạy lại

Mỗi ca cần một subagent ngữ cảnh mới (generic agent, nạp định nghĩa từ đĩa):

1. Yêu cầu subagent đọc `.claude/agents/math-reviewer.md` (vai trò) và
   `.agents/skills/math-reviewer/SKILL.md` + references (quy trình).
2. Giao tham số của ca (đường dẫn problem/solution/script, grade, mode) và
   `--output` trỏ vào thư mục run hiện tại, ví dụ
   `tasks/math-reviewer/.work/<run-id>/reviews/case-01/`.
3. Yêu cầu chạy đúng hai lượt: giải độc lập trước, không đọc solution trước
   khi xong lượt độc lập; ghi `review-report.md` vào output.
4. Supervisor đọc từng báo cáo, đối chiếu bảng kỳ vọng trên, ghi chứng cứ
   terminal/into `docs/reports/`.

Lưu ý phạm vi: kiểm thử này xác minh hành vi quy trình và kết luận của skill
chạy trên một model (model session), trong một ngữ cảnh subagent — không xác
minh tính độc lập đa agent đa model. Giới hạn này ghi trong báo cáo nghiệm thu.
