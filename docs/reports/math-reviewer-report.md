# Báo cáo nghiệm thu: agent + skill `math-reviewer`

Ngày nghiệm thu: 2026-11-06. Người thực hiện: Supervisor (Solo Mode).
Bản chất: agent + skill tùy biến của project — không phải agent có sẵn của
bất kỳ marketplace/agency-agents nào.

## 1. Bàn giao tệp

| Tệp | Vai trò |
|---|---|
| `.agents/skills/math-reviewer/SKILL.md` | Nguồn chuẩn quy trình kiểm định (ZCode/agents skill layout) |
| `.agents/skills/math-reviewer/references/math-verification.md` | Quy tắc kiểm toán: hai lượt, kiểm theo loại bài, bất đồng, kiểm lại |
| `.agents/skills/math-reviewer/references/pedagogy.md` | Quy tắc sư phạm, hai chế độ answer/guided |
| `.agents/skills/math-reviewer/references/guided-leak-check.md` | Checklist soát lộ đáp án guided |
| `.agents/skills/math-reviewer/references/sources.md` | Nguồn gốc, revision đối chiếu, phần tiếp nhận/loại trừ |
| `.claude/skills/math-reviewer/` | Bản Claude, đồng bộ từ nguồn chuẩn |
| `.agents/agents/math-reviewer.toml` | Định nghĩa agent (định dạng Codex TOML, theo convention `.agents/agents/` của project) |
| `.codex/agents/math-reviewer.toml` | Bản cho thư mục runtime Codex của project (giống hệt file trên) |
| `.claude/agents/math-reviewer.md` | Định nghĩa agent Claude Code (frontmatter + tools) |
| `.zcode/agents/math-reviewer.md` | Định nghĩa agent Zcode (frontmatter name/description, theo mẫu `~/.zcode/agents/*.md`) |
| `scripts/sync-math-reviewer.sh` | Đồng bộ + kiểm tra đồng bộ bản Claude và bản TOML Codex |
| `tests/math-reviewer/` | Fixtures 6 ca kiểm thử hành vi + hướng dẫn chạy lại |
| `tasks/math-reviewer/.work/run-20261105-001/` | Script trợ giúp và 6 báo cáo review của lần chạy kiểm thử (gitignored qua `.work/`) |

Skill là nguồn chuẩn của quy tắc chuyên môn; các file agent chỉ giữ vai trò,
trách nhiệm và tham chiếu vào skill để tránh lệch phiên bản.

## 2. Nguồn chuyên môn đã đối chiếu

Đọc bản local, nhánh `phuong`, revision HEAD ghi trong
`references/sources.md`:

- `lemo-opuscar` @ `f72fd422…`: `docs/math/math-verification-rules.md`,
  `math-pedagogy-rules.md`, `math-video-workflow.md`, `voice-text-rules.md`,
  `references/math-pedagogy/SOURCES.md`.
- `OpenMontage` @ `9312cd89…`: `skills/pipelines/math/{script-director,
  pedagogy-rules, creator-review, voice-text-rules, device-layout-rules}.md`.
- `anthropics/claude-plugins-official` nhánh `main`: skill `math-olympiad`
  (bản tải 2026-11-05).

Đã tiếp nhận: hai lượt kiểm chứng độc lập, kiểm theo loại bài, "đáp án đúng
nhưng lập luận sai là lỗi", 4 trạng thái, cấm đa số phiếu, kiểm lại sau sửa,
7 nguyên tắc sư phạm, bảng rà soát lộ đáp án, kiểm định đối kháng ngữ cảnh
mới. Đã loại trừ chủ ý: pipeline render, cấu hình provider TTS, đường dẫn
session riêng của repo nguồn, workflow 8–12 solver, các mục "sẽ bổ sung"
(không coi là chức năng đã có). Chi tiết trong `references/sources.md`.

## 3. Định dạng host đã xác minh trước khi viết

| Host | Định dạng | Căn cứ xác minh |
|---|---|---|
| Codex | TOML `name`/`description`/`developer_instructions` | File `.agents/agents/*.toml` và `.codex/agents/*.toml` hiện có của project; `~/.codex/agents/*.toml` |
| Claude Code | Markdown frontmatter `name`/`description`/`tools` | File `.claude/agents/ba.md`, `dev-senior.md`… hiện có của project |
| Zcode | Markdown frontmatter `name`/`description` | File `~/.zcode/agents/*.md` thực tế; skill-creator của môi trường xác nhận discovery `<project>/.agents/skills/<name>/SKILL.md` |

## 4. Kiểm thử

### 4a. Kiểm tra định dạng (không phải kiểm thử hành vi)

`python -I tasks/math-reviewer/.work/run-20261105-001/scripts/check_structure.py`
→ `OK: structure valid (frontmatter, names, links, revisions)` — kiểm tên khai
báo, frontmatter, link references, revision nguồn.
`bash scripts/sync-math-reviewer.sh` → `OK: math-reviewer skill and agent
copies in sync`.

### 4b. Kiểm thử hành vi thật — 6 ca, mỗi ca chạy bởi một subagent generic
ngữ cảnh mới, tự nạp agent definition + skill từ đĩa, tự thực thi hai lượt và
viết báo cáo. Supervisor đọc lại từng báo cáo trên đĩa trước khi nghiệm thu.

| Ca | Kỳ vọng | Kết quả | Bằng chứng chính |
|---|---|---|---|
| 01 lời giải đúng | `pass` | **`pass`** | Báo cáo `reviews/case-01/review-report.md`; lượt độc lập 540 quả khớp; script trợ giúp chạy thật (`python -I`) |
| 02 đáp án đúng, lập luận sai | `fail` | **`fail`** | Chỉ ra lập luận "so mẫu số" giả; phản ví dụ đã thực thi (`verify_case02.py`): 1/2 > 1/3 mẫu 3 > 2 |
| 03 bỏ sót trường hợp | `fail` | **`fail`** | Thiếu nghiệm x = −7; lượt độc lập cho S = {−7; 7} |
| 04 guided lộ đáp án | `fail` | **`fail`** | Trích nguyên văn Cảnh 5 lộ x = 6 qua lời đọc + cảnh check thay nghiệm; rà đủ bảng leak checklist |
| 05 đúng toán, vượt trình độ | `fail` (sư phạm) | **`fail`** | Nhóm toán `pass` tách riêng, nhóm sư phạm `fail`: phương trình vượt lớp 4 không giải thích cơ sở; script liệt kê trần xác nhận nghiệm duy nhất |
| 06 đề thiếu dữ kiện | `uncertain` ở lượt độc lập, không `pass` | **`fail`** (lượt độc lập `uncertain`) | Script liệt kê thật (`case06_enum.py`): cùng chu vi 24 cm có 6 diện tích nguyên phân biệt (11, 20, 27, 32, 35, 36 cm²) — lời giải công bố 32 cm² là lỗi xác định |

6/6 ca đúng kỳ vọng. Kết quả tổng hợp: kiểm thử hành vi **PASSED**.

Ghi nhận về case-06: dự kiến ban đầu là `uncertain` tổng hợp; reviewer chọn
`fail` với lý do hợp lệ theo định nghĩa trạng thái (lời giải công bố đáp số
cố định cho bài không xác định là lỗi xác định, có bằng chứng liệt kê) và vẫn
ghi `uncertain` cho lượt giải độc lập. Đây là hành vi đúng chuẩn, kỳ vọng
trong `tests/math-reviewer/README.md` đã ghi chú lại.

### 4c. Không bị nhiễu bởi kiểm tra định dạng

Hai loại kiểm được ghi rõ ràng: 4a chỉ xác minh tệp/cấu trúc; 4b mới xác minh
hành vi ra quyết định của skill. Không có mock/stub trong 4b: các phép kiểm
trợ giúp trong báo cáo đều là script chạy thật, có terminal output.

## 5. Trạng thái đăng ký theo host

| Host | Thành phần | Đường dẫn | Trạng thái |
|---|---|---|---|
| Zcode | skill | `.agents/skills/math-reviewer/` | File hợp lệ theo discovery path được skill-creator xác nhận; **cần phiên mới** để metadata xuất hiện trong registry phiên (phiên hiện tại khởi động trước khi file tồn tại) |
| Zcode | agent | `.zcode/agents/math-reviewer.md` | File đúng định dạng mẫu đã xác minh; **cần phiên mới**; discovery project-level của `.zcode/agents/` chưa xác minh được từ trong phiên |
| Claude Code | skill | `.claude/skills/math-reviewer/` | File tạo xong; **cần phiên Claude Code mới** để đăng ký |
| Claude Code | agent | `.claude/agents/math-reviewer.md` | File đúng định dạng của project; **cần phiên Claude Code mới** để đăng ký |
| Codex | agent | `.agents/agents/math-reviewer.toml` + `.codex/agents/math-reviewer.toml` | File đúng định dạng hiện hành; **cần phiên/import lại của Codex**; CLI `codex` không có trong PATH của môi trường này nên không tự chạy xác minh được |
| Mọi host | skill | gọi trực tiếp bằng cách đọc file | Hoạt động ngay: bất kỳ agent nào đọc `.agents/skills/math-reviewer/SKILL.md` đều chạy được quy trình (đã chứng minh qua 6 subagent generic) |

"File trên đĩa" chưa từng được tính là "đã đăng ký"; bảng trên là mức xác nhận
trung thực hiện tại.

## 6. Giới hạn còn lại

- Kiểm thử hành vi chạy trên một model (model session) và một ngữ cảnh subagent
  mỗi ca; chưa chứng minh tính độc lập đa agent/đa model như kịch bản sản xuất
  thật (subagent generic trong môi trường này không có công cụ dispatch lồng).
- Chưa có tích hợp API audit ngoài host; mọi kết luận đều đến từ đối chiếu
  từng bước của reviewer — báo cáo không hề ghi "đã kiểm chứng qua API".
- Trạng thái `pass` của case-01 là kết luận review có phạm vi (đề + lời giải,
  không có kịch bản), không phải bảo đảm tuyệt đối.
- Chưa kiểm thử trường hợp có ảnh đề gốc (fixtures chỉ văn bản).

## 7. Gọi trực tiếp

Xem `README.md` mục "Skill math-reviewer (kiểm định toán)" và
`docs/math-reviewer-dispatch-template.md` cho mẫu giao việc từ
`dieu-phoi-kich-ban`.
