# Nguồn gốc quy tắc và phạm vi tiếp nhận

Ngày đối chiếu: **2026-11-05**. Skill này tổng hợp quy tắc từ các nguồn dưới
đây; quy tắc diễn giải và áp dụng riêng của skill là bản chuẩn để chạy, bản
gốc là tham chiếu chuyên môn.

## Nguồn đã đối chiếu (bản local, nhánh `phuong`)

| Repo | Revision (HEAD) | Tệp dùng |
|---|---|---|
| phuongdev89/lemo-opuscar | `f72fd42249ac1fdc4309d55143dec72518e2404c` | `docs/math/math-verification-rules.md`, `docs/math/math-pedagogy-rules.md`, `docs/math/math-video-workflow.md`, `docs/math/voice-text-rules.md`, `docs/math/references/math-pedagogy/SOURCES.md` |
| phuongdev89/OpenMontage | `9312cd891542d31d2241ea497611d1e94db5745f` | `skills/pipelines/math/script-director.md`, `skills/pipelines/math/pedagogy-rules.md`, `skills/pipelines/math/creator-review.md`, `skills/pipelines/math/voice-text-rules.md`, `skills/pipelines/math/device-layout-rules.md` |
| anthropics/claude-plugins-official | nhánh `main` (tải 2026-11-05) | `plugins/math-olympiad/skills/math-olympiad/SKILL.md` |

## Đã tiếp nhận

- Từ lemo-opuscar: hai lượt kiểm chứng (giải độc lập → đối chiếu), yêu cầu hình
  gốc và bản dịch giữ ý nghĩa toán, bảng kiểm tra theo loại bài, "đáp án đúng
  nhưng lập luận sai vẫn là lỗi", bốn trạng thái và định nghĩa, cấm đa số phiếu,
  kiểm lại sau khi sửa nội dung liên quan, tách tài liệu nội bộ chứa đáp án
  khỏi gói học sinh, 7 nguyên tắc sư phạm, hai chế độ `answer`/`guided` kèm ví
  dụ đạt/chưa đạt, checklist rà soát trước khi trả bài.
- Từ OpenMontage: bảng rà soát không lộ đáp án toàn diện (lời đọc, tiêu đề,
  công thức, ghi chú, phụ đề, sơ đồ, cảnh check/practice), `guided` không phải
  "giải hết rồi che con số cuối", thứ tự quy trình trước khi sản xuất, nguyên
  tắc minh họa và `teachingAid` (dưới dạng kiểm tra quan hệ hình–lời giảng).
- Từ math-olympiad: kiểm tra cách hiểu đề trước khi giải, kiểm định đối kháng
  bằng ngữ cảnh mới (fresh-context adversarial verification) thay vì tự kiểm
  chung ngữ cảnh, "đáp án đúng từ lập luận sai là thất bại", dừng ở mức tin cậy
  thấp thay vì khẳng định quá mức (đối ứng với trạng thái `uncertain`).

## Loại trừ một cách chủ ý

- Quy trình render, schema kịch bản, cấu hình provider TTS/API, đường dẫn
  `output/<session>/`, progress server, cache fingerprint của từng repo nguồn —
  thuộc hạ tầng sản xuất riêng của repo đó, không thuộc nhiệm vụ kiểm định.
- Workflow 8–12 solver song song và sinh PDF của math-olympiad — dành cho bài
  thi đấu khó; skill này không mặc định dùng cho bài thường.
- Các mục ghi "sẽ bổ sung" trong tài liệu nguồn (ví dụ audit độc lập trong
  `workflow-director.md` của OpenMontage) **không** được coi là chức năng đã
  triển khai và không được trích dẫn như vậy.
- Persona/xưng hô và tốc độ đọc cụ thể của từng project — reviewer kiểm theo
  quy ước project đang review khi được khai báo, không áp chéo.

## Bản nguồn sư phạm gốc

Bộ PDF/HTML nghiên cứu sư phạm (IES Grades 4–8, EEF KS2–KS3, worked examples)
được repo lemo-opuscar lưu bản cục bộ tại
`docs/math/references/math-pedagogy/` kèm danh mục trong `SOURCES.md` (tải
10/10/2026). Skill này tham chiếu nguyên tắc đã chưng cất từ đó; khi cần lập
luận sâu, đọc bản gốc ở repo nguồn, không sao chép PDF vào skill.
