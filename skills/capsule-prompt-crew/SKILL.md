---
name: capsule-prompt-crew
description: "Bước tiếp theo sau capsule-cinema (và rea-video): hỏi chọn model video AI (Muse Video, Google Flow / Veo 3.1, Seedance 2.0/2.5, Kling 3.0/4.0, MiniMax H3...), chọn KOC/nhân vật tham chiếu từ profile.json, sau đó điều phối đội ngũ Multi-Agent tạo đầy đủ bộ prompt cho TẤT CẢ các shot gồm First Frame Prompt, Last Frame Prompt và Video Prompt có sử dụng tham chiếu nhân vật + kiểm định QA độc lập. Kích hoạt khi gõ /capsule-prompt-crew hoặc yêu cầu nấu bộ prompt các shot từ kết quả capsule-cinema."
---

# 🎬 Skill: Đội Ngũ Nấu Prompt Đa Shot Sau Capsule Cinema (`capsule-prompt-crew`)

Skill này là **bước nối tiếp trực tiếp sau `capsule-cinema`** (đặc biệt khi đã có `reference_sheet.json`, `fragments.json`, `storyboard.json` hoặc gói `VIDEO.md` từ `rea-video`). Agent chính đóng vai **Orchestrator (Chỉ huy trưởng Pipeline)** — **KHÔNG làm solo** — mà hỏi chốt model video + nhân vật tham chiếu, rồi điều phối đội ngũ chuyên môn tạo ra **bộ prompt hoàn chỉnh cho 100% các shot** (First Frame + Last Frame + Video Prompt có khóa tham chiếu nhân vật) và chạy QA nghiệm thu trước khi bàn giao.

> ⚡ **KÍCH HOẠT:**
> * Lệnh slash: `/capsule-prompt-crew` (kèm tùy chọn đường dẫn run `capsule-cinema`, thư mục `VIDEO.md`, hoặc task `02_Content_Production/`).
> * Tự nhiên: *"chạy bước tiếp theo của capsule-cinema"*, *"hỏi model và gọi team viết prompt first last frame cho tất cả các shot"*.

---

## 🔒 0. NGUYÊN TẮC BẤT DI BẤT DỊCH

1. **Cấm Host chạy Solo:** Orchestrator chỉ chuẩn bị dữ kiện, hỏi Chủ, tạo `brief.md`, điều phối subagent qua `invoke_subagent` (hoặc `define_subagent` cho QA nếu cần) và nghiệm thu. Toàn bộ việc thiết kế continuity, khóa identity, viết prompt và QA phải do đúng vai chuyên môn thực hiện.
2. **Mỗi lần chỉ chạy tối đa 2 subagent nền song song** (chống lỗi concurrency) và **File Isolation tuyệt đối** (mỗi agent chỉ ghi đúng tệp được giao).
3. **Nạp 2 tầng quy tắc cho mọi subagent (`Mandatory Role Onboarding`):** Mọi lệnh `invoke_subagent` bắt buộc yêu cầu subagent dùng `read_file` đọc (tuyệt đối KHÔNG fix cứng đường dẫn tuyệt đối theo máy cụ thể):
   - Tầng 1: `SKILL.md` chuyên môn của vai trò đó theo đường dẫn thực tế từ danh sách skill trong phiên (ví dụ `<skills_dir>/<role>/SKILL.md`).
   - Tầng 2: `<work_dir>/_work/brief.md` của run hiện tại + `01_Brand_Assets/AI_Character/<KOC>/persona.md` & `profile.json` (nếu có) + [`references/model-specs.md`](references/model-specs.md) + [`references/output-contract.md`](references/output-contract.md) + [`01_Brand_Assets/Guidelines_Prompts/LUU_Y_KY_THUAT_KHI_TAO_VIDEO_AI.md`](../../../01_Brand_Assets/Guidelines_Prompts/LUU_Y_KY_THUAT_KHI_TAO_VIDEO_AI.md) + [`01_Brand_Assets/Guidelines_Prompts/MASTER PROMPT v3.0 — Reference-First Cinematic Image-to-Video.md`](../../../01_Brand_Assets/Guidelines_Prompts/MASTER%20PROMPT%20v3.0%20—%20Reference-First%20Cinematic%20Image-to-Video.md).
4. **Truy xuất tài sản KOC qua `profile.json` (SSOT — Cấm fix cứng tên file/đường dẫn KOC):** Tuyệt đối không đoán hay hardcode tên file/ID/đường dẫn ảnh KOC vào skill hay kịch bản mẫu. Mọi đường dẫn `Master_Face`, `Base_Poses`, `Backgrounds` phải quét động từ `01_Brand_Assets/AI_Character/<KOC>/profile.json` (`id`, `rel_path`, `caption`), đồng bộ theo đường dẫn tương đối trong workspace.
5. **Đủ 100% số shot & đủ 3 lớp prompt/shot:** Dù video có 4, 12 hay 20 shot, **KHÔNG ĐƯỢC bỏ sót shot nào**; mọi shot đều phải có đủ:
   - `first_frame_prompt` (Prompt ảnh First Frame)
   - `last_frame_prompt` (Prompt ảnh Last Frame)
   - `video_prompt` (Prompt tạo Video đúng cú pháp model đã chọn, có gắn tham chiếu nhân vật + cặp First/Last Frame)
6. **Không tự chạy render video trả phí.** Riêng việc sinh **Ảnh Storyboard Preview đủ toàn bộ First/Last Frame** để Chủ QA thủ công chỉ thực hiện sau khi `qa_report.md` đạt `READY` và được Chủ chọn trong Bước 2 (ưu tiên `image-generator` / model preview tiết kiệm trước khi render full hoặc sang video).

---

## 🔍 BƯỚC 1: TỰ ĐỘNG DÒ ĐẦU VÀO TỪ `capsule-cinema` / `rea-video`

Trước khi hỏi người dùng, tự kiểm tra theo thứ tự ưu tiên:
1. **Đường dẫn user truyền kèm lệnh** (thư mục gói `VIDEO.md`, thư mục task `02_Content_Production/<KOC>/<task>`, hoặc thư mục run `capsule-cinema`).
2. **Gói `VIDEO.md` gần nhất từ `rea-video`:** Tìm trong `.scratch/*rea-video*` hoặc thư mục chứa `VIDEO.md` (cũng kiểm xem bên trong đã có `inputs/reference_sheet.json` chưa).
3. **Run `capsule-cinema` gần nhất (fallback nếu chưa gắn gói `.scratch/`):** Tìm trong `05_Storage/04_Setup/capsule-cinema/output/` hoặc `.agents/skills/capsule-cinema/output/`.

### Chuẩn hóa dữ kiện đầu vào:
- Đọc `inputs/reference_sheet.json` + `inputs/fragments.json` (nếu có) hoặc `storyboard.json`.
- Nếu mới chỉ có thư mục `<pkg_dir>` chứa `VIDEO.md` mà chưa có `inputs/reference_sheet.json`, xuất thẳng vào `<pkg_dir>/inputs/` (KHÔNG xả data run vào `.agents/skills/`):
  ```powershell
  python ".agents/skills/capsule-cinema/scripts/video_package.py" check "<pkg_dir>"
  python ".agents/skills/capsule-cinema/scripts/remake_reference.py" sheet "<pkg_dir>" -o "<pkg_dir>/inputs/reference_sheet.json"
  python ".agents/skills/capsule-cinema/scripts/remake_reference.py" fragments "<pkg_dir>" > "<pkg_dir>/inputs/fragments.json"
  ```
- Nếu hoàn toàn không tìm thấy run `capsule-cinema` lẫn gói `VIDEO.md` và không có `storyboard.json`: dừng và hỏi Chủ cung cấp đường dẫn thư mục run `capsule-cinema` / gói `VIDEO.md` / `storyboard.json` (hoặc gợi ý chạy `/rea-video` trước).
- Đọc `VIDEO.md`, `video/content.md`, `video/cast.md`, `video/sound.md`, `video/rhythm.md` (nếu có) để nắm đủ danh sách `1..N` shot, timecode, camera, âm thanh và đường dẫn ảnh `shots/shot_XXX_first.jpg`, `shots/shot_XXX_last.jpg`, `shots/shot_XXX.jpg`.

---

## ❓ BƯỚC 2: HỎI ĐẦU VÀO BẰNG `ask_question` (GỌN, BẤM CHỌN)

> **Quy tắc xưng hô:** Nhận diện danh xưng của Chủ trong phiên hiện tại (mặc định: *Anh / em*) để đặt câu hỏi tự nhiên, súc tích. Thông báo ngắn nguồn run/số shot đã dò được trước khi hỏi.

### Câu hỏi 1 — Chọn Model Video AI (bắt buộc)
Gọi `ask_question`:
- `question`: *"Anh muốn đội ngũ tối ưu bộ prompt (First/Last Frame + Video có tham chiếu nhân vật) cho model video nào?"*
- `options`:
  - `(Recommended) Muse Video` — Pipeline nội bộ; xuất kèm Spec từng shot, Actor Ref từ profile.json, Motion-first & Contextual Negative.
  - `Google Flow (Veo 3.1 / Lite)` — Cảnh 4–8s, xuất đủ chế độ Frames-to-Video (Start + End Frame) & Ingredients (@ref tối đa 3 ảnh), tách negativePrompt.
  - `Seedance 2.0 / 2.5` — Hỗ trợ multi-shot & First/Last Frame (<=15s cho 2.0, <=30s cho 2.5), @图片1 / @视频1, ràng buộc ở cuối prompt.
  - `Kling 3.0 / 4.0` — Hỗ trợ Start/End Frame + Element binding (<=3 chủ thể), giới hạn <=2500 ký tự, negative_prompt riêng.

*(Nếu Chủ chọn `Other` và gõ tên model khác như `MiniMax H3`, `Hailuo 2.3`, `Gemini Omni Flash`, `Wan 3.0`...: chạy ngay `rea-video models <model_id>` để lấy đúng spec của model đó nạp vào `brief.md`.)*

### Câu hỏi 2 — Chọn KOC / Nhân vật tham chiếu (quét động)
Trước khi gọi `ask_question`, chạy lệnh quét động `01_Brand_Assets/AI_Character/` (bỏ qua `_Parked` và `thumbs`), đọc nhanh `persona.md` + `profile.json` của từng thư mục để lấy tên + mô tả 1 dòng.
- `question`: *"Anh dùng KOC / nhân vật tham chiếu nào cho bộ prompt này?"*
- `options`:
  - Liệt kê từng KOC đang active quét được từ `01_Brand_Assets/AI_Character/` theo format `<KOC Name> — <mô tả ngắn từ persona.md> (<N> ảnh trong profile.json)` (tối đa 4–5 lựa chọn phù hợp nhất).
  - `Giữ nhân vật gốc của video tham chiếu (không đổi KOC)`
  - `Tự mô tả nhân vật mới (nhập riêng)`

### Câu hỏi 3 — Chế độ Shot & Hướng kịch bản
Gọi `ask_question`:
- `question`: *"Anh muốn chia prompt và xử lý cốt truyện theo hướng nào?"*
- `options`:
  - `(Recommended) Giữ nguyên nhịp gốc — xuất đủ First/Last Frame + Video Prompt cho TẤT CẢ từng shot (Shot 01..N)`
  - `Vừa xuất đủ từng shot rời, vừa kèm thêm cụm Generation Units (G1, G2...) gộp theo trần giây của model`
  - `Bẻ lái cốt truyện / đổi vật liệu & sản phẩm mới (vẫn xuất đủ mọi shot)`

*(Nếu Chủ chọn bẻ lái hoặc nhân vật mới: hỏi 1 lượt ngắn để Chủ nhập nội dung thay đổi rồi mới chốt `brief.md`.)*

### Câu hỏi 4 — Sinh Ảnh Storyboard Grid (Tất Cả First/Last Trong 1 Ảnh) Để Chủ QA Thủ Công
- `question`: *"Sau khi đội ngũ nấu và QA prompt xong, anh có muốn sinh luôn 1 tấm ảnh Storyboard gộp đủ tất cả các frame First/Last để anh QA thủ công bằng mắt ngay trước khi chốt không?"*
- `options`:
  - `(Recommended) Có — Sinh 1 tấm ảnh Storyboard Grid gộp đủ 2×N frame First|Last (qua Muse Image hoặc Builtin Imagen) để anh QA sửa prompt đúng shot lỗi`
  - `Không — Chỉ xuất bộ prompt (prompt_image.md, prompt_video.md & scenes.json)`

---

## 📋 BƯỚC 3: LẬP `brief.md` & KHỞI TẠO KHÔNG GIAN LÀM VIỆC

Xác định thư mục xuất (`<work_dir>` — **TUYỆT ĐỐI KHÔNG** xả file data vào `.agents/skills/`):
- Nếu đang gắn với một task cụ thể trong `02_Content_Production/<KOC>/<task>/` → đặt `<work_dir> = <task>/01_scripts/prompt_crew_<model_slug>/` (và cập nhật link vào `01_scripts/`).
- Nếu nối tiếp từ gói `.scratch/<pkg_name>/` (hoặc run `capsule-cinema` có `source_package` trong `.scratch/`) → đặt `<work_dir> = <source_package>/prompts_<model_slug>/`.
- Trường hợp không có cả task `02_Content_Production/` lẫn `.scratch/<pkg_name>/` → xuất vào `.scratch/<run_id>/prompts_<model_slug>/`.

Ghi `<work_dir>/_work/brief.md` chứa đầy đủ (cất mọi tệp trung gian vào `<work_dir>/_work/`, để ngoài cùng `<work_dir>/` chỉ còn đúng `prompt_image.md`, `prompt_video.md` và `scenes.json`):
1. Thông tin nguồn (`reference_sheet.json`, `fragments.json`, thư mục `shots/`, tổng số shot `N`, thời lượng, tỷ lệ khung hình).
2. Model đã chọn + toàn bộ luật từ `references/model-specs.md` (và output của `rea-video models <id>` nếu model ngoài).
3. Hồ sơ KOC từ `01_Brand_Assets/AI_Character/<KOC>/persona.md` và danh sách ảnh chuẩn từ `profile.json` (`id`, `rel_path`, `asset_type`, `caption` — đặc biệt khóa `Master_Face` và `Base_Poses`).
4. Yêu cầu thay đổi / bẻ lái của Chủ (nếu có) & chế độ xuất (từng shot hay kèm Generation Units).
5. Quy định đường dẫn output riêng cho từng thành viên trong crew (`File Isolation` theo `references/output-contract.md`).

---

## 👥 BƯỚC 4: GỌI TEAM MULTI-AGENT (`invoke_subagent`)

> **Cấm Host viết hộ prompt.** Điều phối tuần tự theo 3 chặng có kiểm soát Quality Gate:

### Chặng 1 (Tối đa 2 subagent chạy song song): Kiến Trúc Continuity & Khóa Nhận Diện

1. **Subagent A — `Visual Storyteller`** (`TypeName: "Visual Storyteller"`):
   - **Bắt buộc `read_file`:**
     - Tầng 1: `design-visual-storyteller/SKILL.md` *(lấy đúng đường dẫn thực tế từ skill list của phiên)*
     - `<work_dir>/_work/brief.md`
     - `<reference_sheet.json>` + `<fragments.json>`
     - Xem trực tiếp ảnh `storyboard.jpg` và toàn bộ các `shots/shot_XXX.jpg` bằng `read_file` (khi giữ khung hoặc chuyển thể từ video gốc).
   - **Nhiệm vụ & File đầu ra (`<work_dir>/_work/shot_continuity_plan.json`):**
     - Thiết kế **toàn bộ `N` shots (`Shot 01` .. `Shot N`)**, không bỏ sót shot nào.
     - Khóa toàn cục: **Sun/Light Lock** (hướng sáng, bóng đổ, nhiệt màu), **Environment Lock** (chi tiết bất biến từng bối cảnh `S1, S2...`), **Props State** (trạng thái vật liệu trước/sau mỗi cut).
     - Với từng shot ghi rõ: `shot_id`, `time`, `duration_s`, `scene_id`, `has_character` (`true/false`), `character_action_summary`, `first_frame_state`, `last_frame_state`, `first_last_delta` (thay đổi hợp lệ để nội suy không vỡ), `camera_spec`, `lighting_spec`, `reuse_first_from` (nếu có thể dùng chung ảnh với shot trước nhưng vẫn sinh prompt đủ), `audio_sfx_cue`, `safety_flags` (kiểm tra góc thấp/ngắn váy, không gian hẹp).

2. **Subagent B — `Brand Guardian`** (`TypeName: "Brand Guardian"`):
   - **Bắt buộc `read_file`:**
     - Tầng 1: `design-brand-guardian/SKILL.md` *(lấy đúng đường dẫn thực tế từ skill list của phiên)*
     - `<work_dir>/_work/brief.md`
     - `01_Brand_Assets/AI_Character/<KOC>/persona.md` và `profile.json`
     - `01_Brand_Assets/Guidelines_Prompts/LUU_Y_KY_THUAT_KHI_TAO_VIDEO_AI.md`
   - **Nhiệm vụ & File đầu ra (`<work_dir>/_work/identity_lock_sheet.md`):**
     - Chỉ định đích danh ảnh tham chiếu từ `profile.json` (`master_face` ID + `rel_path`, `base_pose` ID + `rel_path`, ảnh phụ nếu có — dùng đường dẫn tương đối trong workspace, không hardcode ổ đĩa).
     - Xuất **Identity Lock Block (EN)** ngắn gọn, sắc nét (ngũ quan, màu tóc/kiểu tóc, trang phục theo từng giai đoạn công việc ví dụ găng tay vs tay trần, cấm phụ kiện lệch brand như mũ/kính nếu `persona.md` cấm).
     - Xuất **Brand Negative Tokens** (chống semantic bleed & biến dạng tay/người) và quy tắc **Star Topology** (mọi keyframe có nhân vật phải neo thẳng từ `Master_Face`, cấm nối chuỗi từ frame AI đã sinh).

*(Chờ cả 2 hoàn thành → Host kiểm tra nhanh `<work_dir>/_work/shot_continuity_plan.json` khớp đủ `N` shots và `<work_dir>/_work/identity_lock_sheet.md` đúng ID trong `profile.json`.)*

---

### Chặng 2 (1 subagent): Kỹ Sư Nấu Toàn Bộ Prompt (`Image Prompt Engineer`)

3. **Subagent C — `Image Prompt Engineer`** (`TypeName: "Image Prompt Engineer"`):
   - **Bắt buộc `read_file`:**
     - Tầng 1: `design-image-prompt-engineer/SKILL.md` *(lấy đúng đường dẫn thực tế từ skill list của phiên)*
     - `<work_dir>/_work/brief.md`
     - `<work_dir>/_work/shot_continuity_plan.json`
     - `<work_dir>/_work/identity_lock_sheet.md`
     - `.agents/skills/capsule-prompt-crew/references/model-specs.md`
     - `.agents/skills/capsule-prompt-crew/references/output-contract.md`
     - `01_Brand_Assets/Guidelines_Prompts/MASTER PROMPT v3.0 — Reference-First Cinematic Image-to-Video.md`
     - Xem ảnh `shots/shot_XXX_first.jpg` & `shots/shot_XXX_last.jpg` (và `Master_Face` của KOC) bằng `read_file` để bám chuẩn tỷ lệ, bố cục, góc máy thực tế.
   - **Nhiệm vụ & File đầu ra (`<work_dir>/prompt_image.md`, `<work_dir>/prompt_video.md`, `<work_dir>/scenes.json` ở ngoài cùng; và `<work_dir>/_work/prompts_pack.json`, `<work_dir>/_work/remake_prompts.json` trong `_work/`):**
     - Ở ngoài cùng `<work_dir>/` **CHỈ xuất đúng 3 tệp** cho Chủ dùng trực tiếp theo đúng [`references/output-contract.md`](references/output-contract.md):
       1. **`prompt_image.md`** *(Cover `9:16` + First/Last Frame cho 100% `1..N` shot, gộp `Negative:` vào trong prompt, ghi rõ ảnh upload tham chiếu & tên file lưu sau khi tạo)*:
          - **Cover Image Prompt (`9:16`):** Tham chiếu `Master_Face` + `Base_Pose` + ảnh thành phẩm cuối (ví dụ `shot_NN_last.png`), gộp `Negative:` vào cuối prompt, tạo xong đổi tên thành `cover.png`.
          - **`first_frame_prompt`** *(tạo xong đổi tên `shot_XX_first.png`)*: Ghi rõ ảnh tham chiếu upload (`Master_Face` + `Base_Pose` từ `profile.json` nếu có người, hoặc ảnh shot trước làm scene ref nếu không người). Chèn `Negative:` ngay cuối trong cùng code block.
          - **`last_frame_prompt`** *(tạo xong đổi tên `shot_XX_last.png`)*: **BẮT BUỘC yêu cầu dùng chính `shot_XX_first.png` vừa tạo làm ảnh tham chiếu đầu vào** (ghi rõ cả ở mục Upload lẫn câu mở đầu trong prompt!) kèm `Master_Face` nếu còn người trong khung để giữ y nguyên góc máy/ánh sáng/đạo cụ mà không méo mặt; gộp `Negative:` ngay cuối trong cùng code block.
       2. **`prompt_video.md`** *(Video Prompt cho 100% `1..N` shot — gộp `Negative:` vào cuối mỗi prompt, ghi rõ ảnh upload & tên clip lưu `clip_XX.mp4`)*:
          - Xuất đủ các biến thể của model đã chọn (ví dụ **`3A` Frames-to-Video** với `shot_XX_first.png` + `shot_XX_last.png` và **`3B` Ingredients `@ref`** với `@Master_Face` + `@Base_Pose` + `shot_XX_first.png` trên Google Flow Veo 3.1 / Seedance), kèm `SFX:` / `Ambient noise:` và dòng `Negative:` gộp ngay cuối trong cùng code block.
       3. **`scenes.json`** *(Định dạng JSON chuẩn xuất cho tool/pipeline tự động — xem mục `4.3` trong `references/output-contract.md`)*:
          - Xuất JSON hợp lệ gồm đúng 3 key gốc: `topic` (EN), `sceneCount` (`N`), `scenes[]` (`id`: `"S01"`..`"SNN"`, `nameVi`, `startPrompt`, `endPrompt`, `videoPrompt`, `durationSeconds`).
          - `startPrompt` / `endPrompt` / `videoPrompt` viết dạng chuỗi tiếng Anh sạch đồng bộ nội dung với `prompt_image.md` & `prompt_video.md` (không chứa khối `Negative:` rời, ưu tiên tích hợp sẵn cụm giữ khung sạch như `clean edge-to-edge frame, completely free of black vignettes or dark curved corners`).
     - Nếu Chủ chọn chế độ kèm **Generation Units**: thêm mục `generation_units` (`G1, G2...`) ở cuối `prompt_video.md` và `_work/prompts_pack.json`.
     - Lưu `_work/prompts_pack.json` và `_work/remake_prompts.json` trong `_work/` để QA & script tự động sử dụng (tuyệt đối KHÔNG để file trung gian ở ngoài `_work/`).

---

### Chặng 3 (1 subagent QA độc lập): Nghiệm Thu Chéo (`Prompt QA Reviewer`)

4. **Subagent D — `Prompt QA Reviewer`**:
   - Nếu danh sách subagent chưa có `Reality Checker`, dùng `define_subagent` tạo type `PromptQAReviewer` (`EnableWriteTools: false` hoặc chỉ đọc + ghi báo cáo QA) nạp hướng dẫn từ `testing-reality-checker/SKILL.md` *(lấy đúng đường dẫn thực tế từ skill list của phiên)*, hoặc gọi `Prompt Engineer` đọc chéo theo tinh thần Reality Checker (*mặc định NEEDS WORK nếu thiếu bằng chứng*).
   - **Bắt buộc `read_file`:**
     - `testing-reality-checker/SKILL.md`
     - `<work_dir>/_work/brief.md`
     - `<reference_sheet.json>`
     - `<work_dir>/_work/identity_lock_sheet.md`
     - `<work_dir>/prompt_image.md`, `<work_dir>/prompt_video.md`, `<work_dir>/scenes.json`, `<work_dir>/_work/prompts_pack.json`, `<work_dir>/_work/remake_prompts.json`
   - **Kiểm tra 6 cổng bắt buộc (`NO EVIDENCE = FAIL`):**
     1. **Gate 1 — Đủ 100% số shot + Cover + Thư mục ngoài gọn đúng 3 tệp:** Ngoài cùng `<work_dir>/` CHỈ có `prompt_image.md`, `prompt_video.md`, `scenes.json` và thư mục `_work/`. `prompt_image.md` đủ Cover + `1..N` First/Last; `prompt_video.md`, `scenes.json` & `_work/prompts_pack.json` đủ `1..N` shot khớp `reference_sheet.json` & `fragments.json`.
     2. **Gate 2 — Đủ prompt + Gộp Negative + Rõ Tham Chiếu/Đổi Tên + Chuẩn Schema `scenes.json`:** Mọi prompt trong `prompt_image.md` và `prompt_video.md` đều đã gộp `Negative:` vào trong block, ghi rõ dùng ảnh nào tham chiếu & tạo xong đổi tên thành gì (`cover.png`, `shot_XX_first.png`, `shot_XX_last.png`, `clip_XX.mp4`), và không fix cứng đường dẫn tuyệt đối theo máy. Đồng thời `scenes.json` phải parse JSON hợp lệ, có đủ `topic`, `sceneCount == len(scenes) == N`, mỗi phần tử `scenes[]` đủ đúng 6 key `id` (`S01`..`SNN`), `nameVi`, `startPrompt`, `endPrompt`, `videoPrompt`, `durationSeconds` (> 0, không trường rỗng).
     3. **Gate 3 — Tham chiếu nhân vật chuẩn `profile.json`:** Mọi shot `has_character = true` phải trỏ đúng `id` và `rel_path` thật trong `profile.json` ở cả keyframe prompt lẫn `video_prompt` + có Actor Lock rõ ràng; không có đường dẫn bịa.
     4. **Gate 4 — Nhất quán First ↔ Last & Bắt buộc tham chiếu `shot_XX_first.png`:** Mọi `Last Frame` đều bắt buộc yêu cầu dùng chính `shot_XX_first.png` làm tham chiếu; camera, ánh sáng, kích thước đạo cụ khớp nhau; độ lệch First→Last nội suy được; thời lượng khớp `fragments.json`.
     5. **Gate 5 — Chuẩn cú pháp Model đã chọn:** Đúng quy ước của model đã chọn (giới hạn ký tự, negative danh từ thuần, cú pháp `@ref`, cấm lặp tả tĩnh gây đơ ở Start-End mode).
     6. **Gate 6 — Anti-Bleed & Safety:** Không dính token cấm của `persona.md`, không dính bẫy góc hất lên với váy/quần ngắn, không yêu cầu model tự vẽ chữ/watermark vào frame.
   - **Đầu ra (`<work_dir>/_work/qa_report.md`):**
     - Nếu `NEEDS WORK`: liệt kê từng lỗi theo `Shot ID` + cách sửa cụ thể $\rightarrow$ Host chuyển lại `Image Prompt Engineer` vá đúng các shot lỗi rồi QA kiểm lại (tối đa 2 vòng).
     - Chỉ khi QA chốt **`READY`** mới chuyển sang Chặng 4 (hoặc bàn giao nếu Chủ chọn chỉ xuất prompt)!

---

### Chặng 4 (Nếu Chủ Chọn Sinh Storyboard): Sinh 1 Ảnh Storyboard Đủ Toàn Bộ First/Last & Cổng QA Thủ Công (`WAITING_APPROVAL`)

Mục tiêu của chặng này là giúp Chủ **soi đồng loạt toàn bộ các cặp First & Last Frame chỉ trên 1 ảnh Storyboard duy nhất** (tiết kiệm chi phí & thời gian, không gen lẻ toàn bộ từng shot trước khi duyệt prompt):

1. **Sinh DUY NHẤT 1 ảnh Storyboard Grid (`<work_dir>/storyboard_preview.png`):**
   - Dùng tool tạo ảnh Chủ chọn/hiện khả dụng (`Muse Image` qua `/images/edits` với `size="16:9"` hoặc `image-generator` / Builtin Imagen) truyền vào ảnh tham chiếu KOC từ `profile.json` (`Master_Face` + `Base_Pose`).
   - Dựng 1 prompt lưới sạch gồm đủ **`2 × N` ô dọc `9:16`** xếp gọn từ trái qua phải theo từng cặp `(01F, 01L), (02F, 02L) ... (NF, NL)` (ví dụ `12` shot = `24` ô xếp lưới `8 cột × 3 hàng` trên khung `16:9`), ghi đúng logic hình học/chiều vật thể/có người hay không người của từng ô từ `prompt_image.md`, có nhãn nhỏ gọn (`01F`, `01L`...) ở góc từng ô.
   - Lưu duy nhất ra **`<work_dir>/storyboard_preview.png`** (KHÔNG bắt buộc sinh 24 ảnh lẻ trước khi Chủ QA).
   - *(Lưu ý: chỉ sử dụng `.agents/skills/capsule-prompt-crew/scripts/build_storyboard_sheet.py` nếu Chủ yêu cầu ghép từ bộ ảnh frame lẻ tự sinh sau này).*
2. **Cổng QA Thủ Công Của Chủ (`WAITING_APPROVAL`):**
   - Gửi trực tiếp `<work_dir>/storyboard_preview.png` (kèm `prompt_image.md`, `prompt_video.md`, `scenes.json`) mời Chủ soi kiểm tra từng ô `First | Last`.
   - **Nếu Chủ chỉ ra lỗi ở shot nào:**
     1. Giao lại `Image Prompt Engineer` vá đồng bộ đúng `Shot ID` (và shot liên đới) trên `prompt_image.md`, `prompt_video.md`, `scenes.json`, `_work/`.
     2. Cho `Prompt QA Reviewer` cập nhật `_work/qa_report.md` (chốt `READY`).
     3. Sinh lại tấm `storyboard_preview.png` (nếu Chủ yêu cầu kiểm lại bằng mắt) $\rightarrow$ trình Chủ duyệt.
   - Khi Chủ xác nhận **Đạt (`OK`)**, Chủ mang `prompt_image.md`, `prompt_video.md` & `scenes.json` đi gen bản sản xuất chính thức mà không lo phải làm lại hàng loạt.

---

## 📦 BƯỚC 5: BÀN GIAO CHO CHỦ

Khi `<work_dir>/_work/qa_report.md` đạt **`READY`** (và `storyboard_preview.png` đã được Chủ duyệt nếu chọn sinh Storyboard):
1. In tóm tắt ngắn gọn bằng Tiếng Việt:
   - Model đã tối ưu & KOC tham chiếu (kèm `Master_Face` ID/path).
   - Tổng số shot đã nấu (`N/N`), gồm `prompt_image.md` (Cover + `N` First + `N` Last), `prompt_video.md` (`N` shot đủ các chế độ kèm Negative), `scenes.json` (định dạng JSON chuẩn `topic` / `sceneCount` / `scenes[]`), và `storyboard_preview.png` (gộp đủ `2×N` ô First/Last trong 1 ảnh để QA, nếu đã sinh).
   - Kết quả QA (`READY` / Đã qua QA thủ công của Chủ) & lưu ý kỹ thuật quan trọng khi chạy thực tế trên model đó.
2. Đưa **clickable links (`file:///...`)** tới các tệp ngoài cùng (kèm note hồ sơ nội bộ nằm gọn trong `_work/`):
   - `prompt_image.md`
   - `prompt_video.md`
   - `scenes.json` *(kèm đoạn JSON trong code box nếu Chủ cần copy nhanh)*
   - `storyboard_preview.png` *(nếu đã sinh Storyboard)*
   - `_work/qa_report.md` (biên bản kiểm định)
3. Hỏi gọn bước tiếp theo nếu Chủ muốn: *"Anh muốn sửa thêm shot nào trong Storyboard, hay đưa bộ prompt này đi gen bản chính thức và lưu vào task lịch sản xuất (`02_Content_Production/`)?"*
