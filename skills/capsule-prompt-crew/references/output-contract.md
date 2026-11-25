# Chuẩn Đầu Ra & Schema Giao Tiếp Đội Ngũ (`output-contract.md`)

> Tất cả thành viên trong crew phải tuân thủ đúng cấu trúc file dưới đây để đảm bảo **File Isolation** và **QA Gate** kiểm chứng tự động/bán tự động chính xác.

---

## 1. Phân Quyền Tệp Theo Vai Trò (File Ownership)

> **Quy tắc gọn thư mục cho Chủ:** Ở ngoài cùng `<work_dir>` **CHỈ xuất tối đa 3 tệp (`prompt_image.md`, `prompt_video.md`, `scenes.json`) và 1 ảnh tổng hợp `storyboard_preview.png` (khi chạy bước sinh Storyboard gộp tất cả First/Last trong 1 ảnh)**. Toàn bộ file trung gian, JSON và biên bản nội bộ của đội ngũ **cất hết vào thư mục con `<work_dir>/_work/`**.

| Tệp | Chủ sở hữu (Owner) | Vai trò khác |
|---|---|---|
| `<work_dir>/prompt_image.md` *(Ngoài cùng)* | `Image Prompt Engineer` | Read-only (Chủ dùng tạo Cover + First/Last ảnh) |
| `<work_dir>/prompt_video.md` *(Ngoài cùng)* | `Image Prompt Engineer` | Read-only (Chủ dùng tạo Video các shot) |
| `<work_dir>/scenes.json` *(Ngoài cùng)* | `Image Prompt Engineer` | Read-only (JSON chuẩn xuất khẩu cho tool/pipeline tự động) |
| `<work_dir>/storyboard_preview.png` *(Ngoài cùng, khi chạy Chặng 4)* | Orchestrator (`Muse Image` / `image-generator`) | 1 ảnh Storyboard Grid gộp đủ `2×N` ô `First | Last` để Chủ QA thủ công |
| `<work_dir>/_work/brief.md` | Orchestrator | Read-only |
| `<work_dir>/_work/shot_continuity_plan.json` | `Visual Storyteller` | Read-only |
| `<work_dir>/_work/identity_lock_sheet.md` | `Brand Guardian` | Read-only |
| `<work_dir>/_work/prompts_pack.json`, `<work_dir>/_work/remake_prompts.json` | `Image Prompt Engineer` | Read-only |
| `<work_dir>/_work/qa_report.md` | `Prompt QA Reviewer` | Read-only |

---

## 2. Cấu Trúc `shot_continuity_plan.json` (`Visual Storyteller`)

```json
{
  "source_package": "<path>",
  "total_shots": 12,
  "global_locks": {
    "aspect_ratio": "9:16",
    "resolution": "1080x1920",
    "sun_light_lock": "Soft diffused natural daylight from left garage opening (S1); bright open balcony daylight (S2)",
    "environment_locks": {
      "S1": "Indoor garage with light gray textured concrete floor, gray tool cabinets in background",
      "S2": "Modern apartment balcony with off-white tiles, terracotta wood deck tiles, beige pots, metal railing"
    },
    "camera_style": "High-angle 40-55 deg in S1, 20-35 deg in S2; tripod static or subtle push-in"
  },
  "shots": [
    {
      "shot_id": "Shot 01",
      "index": 1,
      "time": "00:00.000 - 00:01.875",
      "duration_s": 1.88,
      "scene_id": "S1",
      "narrative_role": "hook",
      "has_character": true,
      "character_id": "A",
      "character_state": "wearing brown leather work gloves / bare hands / no cap",
      "first_frame_state": "Exact visual state at start of shot",
      "last_frame_state": "Exact visual state at end of shot (interpolatable from first frame)",
      "first_last_delta": "Single clean transition between start and end",
      "reuse_first_from": null,
      "camera_spec": "High-angle ~45° medium shot, static tripod",
      "lighting_spec": "Natural side daylight from frame left, soft shadows right",
      "props_in_frame": ["3 glass bottles", "claw hammer", "folded gray towel"],
      "audio_sfx_cue": "Crisp glass shattering + hammer impact, upbeat beat entry, no dialogue",
      "safety_flags": []
    }
  ]
}
```

---

## 3. Cấu Trúc `prompts_pack.json` (`Image Prompt Engineer`)

Bắt buộc có đủ `1..N` phần tử trong `shots[]`, không thiếu shot nào:

```json
{
  "schema_version": "capsule_prompt_crew.v1",
  "target_model": "<selected_video_model>",
  "koc_name": "<koc_name>",
  "character_refs": [
    {
      "role": "master_face",
      "id": "<master_face_id_from_profile_json>",
      "rel_path": "<master_face_rel_path>",
      "workspace_rel_path": "01_Brand_Assets/AI_Character/<koc_name>/<master_face_rel_path>"
    }
  ],
  "total_shots": "<N>",
  "shots": [
    {
      "shot_id": "Shot 01",
      "index": 1,
      "time": "00:00.000 - 00:01.875",
      "duration_s": 1.88,
      "has_character": true,
      "model_inputs": {
        "character_ref": "<master_face_id> (<master_face_rel_path>)",
        "first_frame_file": "shot_01_first.png",
        "last_frame_file": "shot_01_last.png",
        "mode_recommended": "Frames-to-Video (Start+End) or Ingredients (@Master_Face)"
      },
      "first_frame_prompt": "...",
      "first_frame_negative": "...",
      "last_frame_prompt": "...",
      "last_frame_negative": "...",
      "video_prompt_first_last": "Prompt optimized when First + Last Frames (already locked to character ref) are supplied...",
      "video_prompt_char_ref": "Prompt with explicit Actor Lock + Character Reference syntax for the selected model...",
      "video_negative": "...",
      "audio_sfx_cue": "..."
    }
  ],
  "generation_units": []
}
```

---

## 4. Cấu Trúc Các Tệp Bàn Giao Ngoài Cùng (`prompt_image.md`, `prompt_video.md` & `scenes.json`)

### 4.1. `<work_dir>/prompt_image.md` (Tất Cả Prompt Ảnh: Cover + First/Last Frame)
1. **Header & Kho ảnh KOC gốc + Thứ tự tạo ảnh:** Tra động từ `01_Brand_Assets/AI_Character/<KOC>/profile.json` (liệt kê tên file, `id`, và đường dẫn tương đối trong workspace — **KHÔNG** fix cứng ổ đĩa tuyệt đối), kèm quy trình **First Frame (`shot_XX_first.png`) → Last Frame (`shot_XX_last.png`) → Cover (`cover.png`)**.
2. **Mục `COVER IMAGE PROMPT (9:16)`:**
   - **Dùng ảnh nào tham chiếu (Upload):** `Master_Face` + `Base_Pose` + ảnh thành phẩm cuối (ví dụ `shot_NN_last.png`).
   - **Tạo xong đổi tên thành:** **`cover.png`**.
   - **1 Code block duy nhất:** Đã gộp dòng `Negative: ...` vào ngay cuối trong cùng prompt (chừa Safe Zone Top text-free).
3. **Với MỖI SHOT (`SHOT 01` .. `SHOT N`):**
   - **First Frame (`XXA`):**
     - Ghi rõ **Dùng ảnh nào tham chiếu (Upload)** (ảnh `Master_Face` + `Base_Pose` hoặc scene ref nếu không có người) & **Tạo xong đổi tên thành: `shot_XX_first.png`**.
     - **1 Code block duy nhất** chứa prompt + dòng `Negative: ...` gộp ở cuối.
   - **Last Frame (`XXB`):**
     - Ghi rõ **Dùng ảnh nào tham chiếu (Upload):** **BẮT BUỘC có `shot_XX_first.png` vừa tạo ở bước trước** làm tham chiếu khóa bối cảnh/góc máy/đạo cụ (cùng `Master_Face` / `Base_Pose` nếu có nhân vật để giữ nét mặt không méo) & **Tạo xong đổi tên thành: `shot_XX_last.png`**.
     - **1 Code block duy nhất** bắt đầu bằng chỉ dẫn tham chiếu `shot_XX_first.png` rõ ràng + nội dung end state + dòng `Negative: ...` gộp ở cuối.

### 4.2. `<work_dir>/prompt_video.md` (Tất Cả Prompt Video 1..N Shot — Đã Gộp Negative)
1. **Header & Bảng hướng dẫn nhập model + đặt tên `clip_01.mp4` .. `clip_NN.mp4`** (kèm thời lượng xuất và thời lượng trim hậu kỳ nếu model có độ dài tối thiểu lớn hơn shot gốc).
2. **Với MỖI SHOT (`SHOT 01` .. `SHOT N`):**
   - Tóm tắt timecode & `target_trim_duration_s`.
   - **3A (Frames to Video / Start+End Frame):**
     - Ghi rõ **Dùng ảnh nào tham chiếu (Upload):** `Start Frame = shot_XX_first.png` | `End Frame = shot_XX_last.png` + **Tạo xong đổi tên thành: `clip_XX.mp4`**.
     - **1 Code block duy nhất** gồm prompt 3A + dòng `Negative: ...` gộp ở cuối.
   - **3B (Ingredients / Character Reference `@ref`):**
     - Ghi rõ **Dùng ảnh nào tham chiếu (Upload):** `@Master_Face` + `@Base_Pose` + `@First_Frame = shot_XX_first.png` *(hoặc `@First_Frame + @Last_Frame` nếu shot không người)* + **Tạo xong đổi tên thành: `clip_XX.mp4`**.
     - **1 Code block duy nhất** gồm prompt 3B + dòng `Negative: ...` gộp ở cuối.
   *(Nếu model gộp chung Start/End + Ref trong 1 mode duy nhất như Muse Video thì trình bày gọn mode chuẩn kèm danh sách ref đầy đủ + Negative gộp trong 1 block.)*
3. *(Tùy chọn nếu Chủ chọn gộp cụm)*: **Mục `GENERATION UNITS (G1, G2...)`** ở cuối `prompt_video.md`.

### 4.3. `<work_dir>/scenes.json` (Định Dạng JSON Chuẩn Xuất Cho Tool / Pipeline)

Bắt buộc xuất đồng thời tệp JSON hợp lệ ngoài cùng `<work_dir>/scenes.json` khớp **100% đúng tên trường và cấu trúc** sau (không thêm field thừa ở root hay trong từng phần tử `scenes[]`):

- **`topic`** *(string)*: Tên chủ đề / tóm tắt ngắn gọn bằng tiếng Anh cho toàn bộ video.
- **`sceneCount`** *(integer)*: Tổng số cảnh `N` (phải bằng chính xác `len(scenes)` và khớp `1..N` shot).
- **`scenes`** *(array)*: Mảng gồm đủ `N` đối tượng theo thứ tự `S01` .. `S{N:02d}`, mỗi đối tượng có đúng 6 trường:
  - **`id`**: `"S01"`, `"S02"`, ..., `"SNN"` (khớp `Shot 01` .. `Shot NN`).
  - **`nameVi`**: Tên cảnh ngắn gọn, tự nhiên bằng tiếng Việt.
  - **`startPrompt`**: Prompt tạo First Frame (tiếng Anh, 1 chuỗi văn bản sạch — **không** nhét block `Negative:` dạng danh sách cuối dòng gây lỗi tool đọc JSON; lồng sẵn cụm giữ khung sạch không viền đen như `clean edge-to-edge frame, completely free of black vignettes or dark curved corners`, kèm đầy đủ mô tả chủ thể/nhân vật, góc máy, ánh sáng).
  - **`endPrompt`**: Prompt tạo Last Frame (tiếng Anh, 1 chuỗi văn bản sạch, đồng bộ góc máy/ánh sáng/bối cảnh với `startPrompt` và mô tả trạng thái kết thúc cảnh).
  - **`videoPrompt`**: Prompt tạo Video (tiếng Anh, 1 chuỗi văn bản sạch mô tả chuyển động mượt từ `startPrompt` sang `endPrompt`, camera, ánh sáng và chất lượng điện ảnh).
  - **`durationSeconds`**: Số nguyên/số dương thời lượng cảnh tính bằng giây (ví dụ `5`, `6`, `8` khớp spec model / `fragments.json`).

**Mẫu JSON chuẩn bắt buộc:**

```json
{
  "topic": "Golden artisan pancakes, culinary perfection",
  "sceneCount": 3,
  "scenes": [
    {
      "id": "S01",
      "nameVi": "Gourmet pancake mở màn",
      "startPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, A masterfully prepared stack of golden fluffy pancakes on a modern ceramic plate, glistening butter melting on top, gourmet kitchen lighting",
      "endPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, Warm amber maple syrup drizzled lavishly over the stack, gentle steam rising gracefully into the air",
      "videoPrompt": "Rich golden maple syrup cascades down over the warm fluffy pancake stack in slow motion, studio culinary lighting, smooth locked-off camera shot",
      "durationSeconds": 5
    },
    {
      "id": "S02",
      "nameVi": "Rót bột bánh vào chảo nóng",
      "startPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, Shimmering melted butter in a heavy-bottomed gourmet skillet, a stainless steel ladle pouring smooth creamy batter",
      "endPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, Three perfectly round golden pancakes cooking in the skillet, aerated bubbles forming across the surface",
      "videoPrompt": "Smooth creamy batter streams down from ladle forming golden circular discs in sizzling pan, delicate steam rising, locked professional shot",
      "durationSeconds": 5
    },
    {
      "id": "S03",
      "nameVi": "Lật bánh vàng ruộm và thưởng thức",
      "startPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, A chef spatula sliding smoothly under the first pancake, golden-brown caramelized base revealed",
      "endPrompt": "Cinematic wide shot, balanced composition, natural professional lighting, clean edge-to-edge frame, completely free of black vignettes or dark curved corners, The plated stack garnished with fresh organic berries, a fork cutting an appetizing tender bite, ultimate culinary reward",
      "videoPrompt": "Chef spatula flips pancake with effortless fluid flick showing golden toasted crust, slow motion plating with berries and syrup, cinematic quality",
      "durationSeconds": 5
    }
  ]
}
```

### 4.4. `<work_dir>/storyboard_preview.png` (Chặng 4 — Storyboard 1 Ảnh Đủ `2×N` Ô `First | Last`)
1. Sinh **1 tấm ảnh Storyboard Grid duy nhất** (ví dụ `16:9` chia lưới `8 cột × 3 hàng` cho 12 shot = 24 ô dọc `9:16`) bằng `Muse Image` hoặc `image-generator`, nạp ref KOC từ `profile.json`, đánh nhãn rõ từng ô `01F, 01L ... NF, NL`.
2. Chủ mở xem và QA thủ công 1 lượt: có shot lỗi → sửa đồng bộ prompt shot đó trong `prompt_image.md`, `prompt_video.md` và `scenes.json` (không mất công gen lẻ 24 tấm từ đầu).

---

## 5. Cấu Trúc `_work/qa_report.md` (`Prompt QA Reviewer`)

```markdown
# QA Report — <run_name> (<target_model> · <koc_name>)

**VERDICT: READY** | **NEEDS WORK**

| Gate | Tiêu chí | Kết quả | Bằng chứng kiểm tra |
|---|---|---|---|
| 1. Đủ shot + Cover + Gọn 3 file ngoài | Ngoài cùng chỉ có `prompt_image.md`, `prompt_video.md`, `scenes.json`, `_work/`; đủ Cover + 1..N shot | PASS/FAIL | Đủ Cover + N/N shots khớp `reference_sheet.json` và `scenes.json` (`sceneCount == len(scenes) == N`) |
| 2. Đủ trường + Schema JSON chuẩn | Markdown gộp `Negative:` & rõ ref/đổi tên; `scenes.json` parse hợp lệ đúng 6 key/scene (`id`, `nameVi`, `startPrompt`, `endPrompt`, `videoPrompt`, `durationSeconds`) | PASS/FAIL | Không trường rỗng, không lỗi JSON, không fix cứng ổ đĩa |
| 3. Character Ref thật | Đúng ID & `rel_path` tra động từ `profile.json` + Actor Lock | PASS/FAIL | `<master_face_id>` (`<rel_path>`) khớp mọi shot có người |
| 4. First ↔ Last & Ref `shot_XX_first.png` | Mọi Last Frame dùng `shot_XX_first.png` làm ref; góc máy/ánh sáng/vật lý khớp | PASS/FAIL | Ghi chú shot đạt / shot cần sửa |
| 5. Chuẩn cú pháp Model | Đúng giới hạn giây, ký tự, `@ref`, negative format | PASS/FAIL | Kiểm theo `model-specs.md` |
| 6. Anti-Bleed & Safety | Không từ cấm persona, không bẫy góc thấp, không bake chữ | PASS/FAIL | Kiểm tra từng negative |

## Lỗi cần sửa (nếu NEEDS WORK)
- Shot XX: ...
```
