# Quy Chuẩn Prompt Theo Từng Model Video AI (`model-specs.md`)

> Tổng hợp từ tài liệu nội bộ (`LUU_Y_KY_THUAT_KHI_TAO_VIDEO_AI.md`, `MASTER PROMPT v3.0`, quy chuẩn Muse Video v3.1) và capability docs từ `rea-video models`.
> Khi Chủ chọn một model ngoài danh sách dưới đây, chạy `rea-video models <model_id>` và `rea-video models keyframes` để lấy spec mới nhất trước khi viết prompt.

---

## 0. Quy Tắc Vàng Chung Cho First/Last Frame & Character Reference

1. **Star Topology cho Keyframe:** Mọi `First Frame` và `Last Frame` có nhân vật đều phải sinh trực tiếp từ `Master_Face` của KOC trong `profile.json` — KHÔNG nối chuỗi từ frame AI đã sinh ở shot khác (tránh tụt nét mặt).
2. **Độ tương đồng First ↔ Last Frame:** Giữ cùng góc máy, ánh sáng, bối cảnh và tỷ lệ khung hình (`9:16` hoặc theo bản gốc); chỉ thay đổi trạng thái hành động cuối shot. Nếu đầu shot và cuối shot khác phòng hoặc khác hoàn toàn bố cục $\rightarrow$ phải tách thành 2 shot (hard cut), không ép nội suy First→Last.
3. **Không lặp mô tả tĩnh ở chế độ Start/End Frame:** Khi nạp ảnh First Frame (hoặc First + Last Frame) vào video model, ảnh đã khóa ngoại hình/bối cảnh/ánh sáng; prompt video tập trung vào **chuyển động, tương tác vật lý, biến thiên từ First sang Last, camera và âm thanh** — lặp lại quá nhiều tính từ tĩnh sẽ làm video bị đơ chuyển động.
4. **Khai báo tham chiếu kép cho mọi shot có nhân vật:** Mọi shot có người (`has_character: true`) phải cung cấp:
   - `first_frame_prompt` (dùng với `Master_Face` ref)
   - `last_frame_prompt` (dùng với `Master_Face` ref nếu người vẫn trong khung)
   - `video_prompt` ở **2 lớp tương thích**:
     - **(A) First + Last Frame Mode:** nạp `shot_XX_first` + `shot_XX_last` (đã khóa mặt từ `Master_Face`).
     - **(B) Character Reference Mode:** nạp trực tiếp `Master_Face` (`id` + `rel_path` từ `profile.json`) kèm **Actor Lock** theo `MASTER PROMPT v3.0` (`"Animate the exact person shown in the supplied Master Face reference..."`) cho model/UI hỗ trợ ghép ref trực tiếp khi tạo video.

---

## 1. Muse Video (Pipeline Nội Bộ)

- **Đặc điểm:** Hỗ trợ gói tài nguyên hoàn chỉnh (`Master_Face` ref + `First/Last Frame` + đặc tả từng cảnh).
- **Cấu trúc bắt buộc cho mỗi shot trong `video_prompt`:**
  - **Input Refs:** Ghi rõ `Master_Face (<id>: <rel_path>)` + `First Frame (shot_XX_first.png)` + `Last Frame (shot_XX_last.png)`.
  - **Camera Behavior:** Khóa rõ loại máy (ví dụ `STATIC LOCKED CAMERA` nếu có chữ/đo lường, hoặc mô tả 1 chuyển động đơn như `slow subtle push-in`, `handheld subtle drift`).
  - **In-Frame Props Checklist:** Liệt kê rõ các vật thể phải xuất hiện & số lượng/vị trí chính xác.
  - **Action Beats (Motion-First):** Chia nhịp rõ từ `0.0s` đến cuối shot, mô tả vật lý vi mô (giọt nước, khói, ánh sáng phản chiếu, friction) và trạng thái kết thúc khớp `Last Frame`.
  - **Actor Lock (nếu có nhân vật):** Giữ đúng khuôn mặt/tóc/trang phục từ `Master_Face`; nêu rõ tay đeo găng hay tay trần, hướng nhìn (không nhìn thẳng ống kính nếu là DIY/storytelling).
  - **Audio / SFX Cue:** Mô tả âm thanh hành động (Foley) + BGM mood (hoặc ghi rõ `No dialogue, no voiceover`).
  - **Contextual Negative Prompt:** Nêu rõ các vật thể/trạng thái cấm theo ngữ cảnh shot + `no text, no subtitles, no watermark`.

---

## 2. Google Flow (Veo 3.1 / Veo 3.1 Lite)

- **Thời lượng & Cú pháp:** Mỗi clip **4s / 6s / 8s** (khi dùng Reference Images mặc định xuất **8s**). Ngôn ngữ **tiếng Anh**. Khung hình `9:16` hoặc `16:9`.
- **2 chế độ trên Google Flow UI:**
  1. **Frames to Video (`Start Frame` + `End Frame`):**
     - Nạp `shot_XX_first.png` (Start) và `shot_XX_last.png` (End) đã gen từ `Master_Face`.
     - Prompt theo công thức gọn: `[Cinematography] + [Motion/Transition from Start to End] + [Physics/Lighting cues] + [Audio/SFX]`. Không nhồi lại mô tả quần áo/căn phòng quá dài vì 2 frame đã khóa sẵn.
  2. **Ingredients to Video / Multi-Reference (tối đa 3 ảnh `@ref`):**
     - Nạp `@Master_Face` + `@First_Frame` (hoặc `@Product/@Scene`, tối đa 3 ảnh).
     - Dùng câu tự nhiên: `"Using the provided reference images for [Character Name] and the scene setting, create a [shot size, angle] shot of..."` (trên Flow UI có thể chỉ rõ `@ref1`, `@ref2`).
     - Hỗ trợ multi-beat trong 1 clip 8s bằng mốc thời gian `[00:00-00:02] ... [00:02-00:05] ...` kèm `SFX:` và `Ambient noise:`.
- **Lời thoại & Âm thanh:**
  - Nếu có thoại: dùng dấu hai chấm **không ngoặc kép** (`A woman says: ...`). Nếu video câm/ASMR: ghi rõ `SFX: ...` và `Ambient noise: ...`, đồng thời đặt `dialogue, voiceover, subtitles, captions` vào `negativePrompt`.
- **Negative Prompt:** Có ô/trường `negativePrompt` riêng — **chỉ liệt kê danh từ thuần** (`subtitles, captions, on-screen text, watermark, extra fingers, distorted hands`), không viết `no ...` hay `don't ...` trong ô negative.
- **Lưu ý hậu kỳ Google Flow:** Crop bỏ viền watermark nếu bản xuất có viền (theo `LUU_Y_KY_THUAT_KHI_TAO_VIDEO_AI.md`).

---

## 3. Seedance 2.0 / 2.5

- **Thời lượng & Độ dài:** `Seedance 2.0`: **4–15s**; `Seedance 2.5`: tối đa **30s**. Viết tiếng Anh (<1000 từ) hoặc tiếng Trung (<500 chữ).
- **2 chế độ bắt buộc tách biệt:**
  1. **First / Last Frame Mode (`role=first_frame / last_frame`):**
     - **KHÔNG truyền kèm ảnh reference trong cùng lệnh** với `first_frame / last_frame`.
     - Ảnh First/Last phải được cắt đúng tỷ lệ trước và gen từ `Master_Face` trước. Prompt video tả rõ diễn biến, biểu cảm, góc máy (1 loại chuyển động/shot) và âm thanh.
  2. **All-in-One Reference Mode (`@图片1`, `@图片2`, `@视频1`):**
     - Định nghĩa rõ ngay đầu prompt: `@图片1` = `Master_Face` (nên gồm chân dung rõ mặt + toàn thân nếu cần; tránh bảng 3-view), `@图片2` = `First Frame` hoặc bối cảnh/sản phẩm.
     - Ghi mẫu: `"Use the exact woman from @图片1 as the creator..."` (tối đa <=4 nhân vật, đặt ref quan trọng nhất lên đầu).
- **Multi-shot:** Dùng nhãn `Shot 1 / Shot 2 / Shot 3` hoặc `镜头 1 / 镜头 2`, **KHÔNG ép số giây cứng** trong text prompt multi-shot (dễ gây lỗi thời lượng).
- **Âm thanh & Ràng buộc cuối:** Không có trường `negative_prompt` riêng — viết ràng buộc ở cuối prompt (e.g., `Keep no subtitles, no on-screen text, no watermark, no duplicate person/clones`).

---

## 4. Kling 3.0 / 4.0 (và Turbo)

- **Thời lượng & Độ dài:** `3–15s` (3.0) / tối đa `30s` (4.0). Tổng prompt ≤ **2500 ký tự**; nếu dùng `multi_prompt` (1–6 shots) thì mỗi shot ≤ **512 ký tự**.
- **Tham chiếu & First/Last Frame:**
  - Hỗ trợ **Start Frame + End Frame** (bản chuẩn, *lưu ý: bản Turbo không nhận End Frame và Subject Element*).
  - Hỗ trợ gắn **Element (Subject Reference)** tối đa **3 chủ thể** vào Start Frame; đặt tên cố định cho nhân vật trong suốt prompt (không dùng đại từ mơ hồ), gắn hành động trực tiếp vào tên nhân vật.
- **Cấu trúc:** `Scene → Subject → Camera movement (1 loại/shot) → Action → Audio/Dialogue`.
- **Negative Prompt:** Có trường `negative_prompt` riêng (≤2500 ký tự) — bản Turbo bỏ qua trường này nên cần nhắc ngắn gọn trong prompt chính.

---

## 5. MiniMax H3 / Hailuo

- **Thời lượng & Độ dài:** `4–15s`, tối đa `7000` ký tự, viết tiếng Anh.
- **Cấu trúc 3 trường bắt buộc (không để trống 2 trường âm thanh tránh sinh giọng lạ):**
  - `integrated_multimodal_description`: hình ảnh, hành động, `[Shot 1]`, `[Shot 2] At 00:03.500, the camera cuts to...` (dùng mốc thời điểm tăng dần, không dùng khoảng `a-b`).
  - `overall_soundscape`: 1–4 câu mô tả Foley / môi trường.
  - `non_diegetic_music`: 1–3 câu mô tả nhạc nền (hoặc `N/A`).
- **Quy tắc First/Last vs Reference:**
  - Chế độ First/Last Frame và Subject Reference **không trộn chung**.
  - Ở First/Last Frame: dòng đầu ghi `"For the target video, at 0.00 seconds into the target video, <Picture 1> is fully referenced."` (và `<Picture 2>` tại giây cuối).
  - Ở Subject Reference: dùng `<Subject 1>`, `<Picture N>` (tối đa 9 ảnh, 3 video tổng 15s), có `retention_analysis` (`fully_preserved` cho nhân vật chính).
- **Negative:** KHÔNG dùng trường negative (liệt kê từ cấm có thể kéo vật cấm vào hình) — chỉ mô tả tích cực những gì cần thấy.

---

## 6. Kiểm Tra Bẫy An Toàn & Vật Lý Bắt Buộc (Áp Dụng Mọi Model)

- **Bẫy góc thấp (Low-angle / Upskirt filter):** Nếu KOC mặc váy ngắn hoặc quần short $\rightarrow$ khóa góc máy `eye-level` hoặc `slight high-angle`, cấm góc hất từ dưới lên. Nếu bắt buộc quay góc thấp $\rightarrow$ quần dài/váy dài kín chân.
- **Motion Budget:** Tránh nhồi >2 hành động phức tạp hoặc xoay 360° vào 1 clip dài >5s; ưu tiên chuyển động rõ ràng, dứt khoát.
- **Số lượng ngón tay & Bàn tay:** Shot cầm nắm/thao tác tay phải khóa rõ `all five fingers visible`, `natural hand anatomy`, chọn đúng tool (ví dụ tay chi tiết cần keyframe rất sạch).
- **Không gian & Chữ:** Không ép model video vẽ chữ/subtitles/logo vào khung — chữ phủ bằng hậu kỳ sau khi render.
