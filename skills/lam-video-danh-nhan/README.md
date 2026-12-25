# `lam-video-danh-nhan` — Bộ Skill Danh Nhân (`v2.5.2`)

Bộ skill tự chứa (portable cross-agent) dùng để nghiên cứu, viết kịch bản và dựng video giải thích lịch sử / tiểu sử danh nhân thế giới bằng code (**Visual Wikipedia + Chibi Lineless 2D + Editable-First**), chạy được trên Windows, macOS và Linux.

---

Quickstart kỹ thuật: [QUICKSTART.md](QUICKSTART.md). Lịch sử: [CHANGELOG.md](CHANGELOG.md).

## 1. Cấu trúc gói skill

```text
lam-video-danh-nhan/                         # v2.5.2
├─ SKILL.md
├─ README.md                      # Tổng quan hai skill, đường dẫn tính từ skill này
├─ CHANGELOG.md                   # Lịch sử chung đến v2.5.2
├─ QUICKSTART.md                  # Quickstart kỹ thuật được giữ nguyên
├─ scripts/
├─ data/
├─ examples/
├─ kit/
└─ references/

Skill đi kèm: ../kich-ban-danh-nhan/
```

---

## 2. Nếu bạn là Agent ở cuộc hội thoại mới — Đọc nhanh để làm tiếp ngay

1. **Đọc đúng thứ tự trước khi code:**
   - Định vị & cấu trúc bundle: `references/visual-wikipedia-editable-v25.md`
   - Thẩm mỹ Chibi Lineless 2D + mẫu SVG/GSAP: `references/chibi-lineless-2d.md`
   - Kịch bản & kiểm chứng sự thật: `../kich-ban-danh-nhan/SKILL.md`
   - Quy trình dựng & 5 cổng QA: `SKILL.md` + `references/chuan-v2.md`
2. **Chạy Gate 0 trước mọi thao tác** (trong thư mục ``):
   ```bash
   python scripts/doctor.py --check
   python scripts/bootstrap.py        # chỉ cài cục bộ vào .venv/ và .local/, không đụng hệ thống
   python scripts/doctor.py --check   # bắt buộc READY
   ```
3. **Chạy smoke test xác nhận máy dựng hoạt động:**
   ```bash
   node kit/tools/test_actor_track.mjs
   node kit/render.mjs --project kit/projects/newton-mau --sheet --scale 0.4 --at 0.8
   ```
4. **Quy tắc thời lượng thử nghiệm vs thành phẩm:**
   - **Bản thử / pilot demo:** mặc định **~30 giây** (trừ khi chủ kênh yêu cầu khác).
   - **Tập phát hành YouTube (16:9):** **8–12 phút** (mặc định tiếng Anh, kể trọn đời theo chặng).
   - **Shorts (9:16):** **60–90 giây**, phụ đề 1–3 chữ IN HOA.

---

## 3. Luồng sản xuất chuẩn từ Kịch bản -> Video -> Bàn sửa HyperFrames

### Bước A — Viết kịch bản (`kich-ban-danh-nhan`)
- Kênh mặc định **tiếng Anh** cho khán giả quốc tế; giao tiếp với người dùng bằng **tiếng Việt**.
- Bắt buộc phân tầng sự thật 3 lớp (chắc chắn / giai thoại / tranh cãi), mở bài ở khoảnh khắc nổi tiếng nhưng bị hiểu sai rồi quay lại đính chính ở cao trào.
- Xuất đủ 6 đầu ra: `01-SCRIPT`, `02-VOICE` (tách `|`), `02-VOICE-TRON`, `03-HINH`, `episode_spec.json`, `05-TIEU-DE`.
- Chuẩn **Visual Wikipedia**: đủ 6 nhóm tư liệu (`hero_real_portrait` xuất hiện trong 8s đầu, `related_people`, `historical_photos_or_paintings`, `real_map`, `monuments_legacy`, `further_reading`) kèm sidecar `.json` ghi `rights`, `source_url`, `credit_line`, `sha256`.

### Bước B — Dựng tài nguyên & kiểm 5 Cổng (`lam-video-danh-nhan`)
1. **Cổng 1 (Spec/Fact):** kiểm nguồn, `fact_tier`, schema `episode_spec.json`.
2. **Cổng 2 (Voice Freeze):** `build_voice.py` tạo voice + word boundary + `timeline/voice_manifest.json` (`voice_hash`). Sửa chữ sau bước này phải re-freeze.
3. **Cổng 3 (Asset/Storyboard):**
   - Dùng `asset_audit.py` + `validate_episode.py`.
   - Chia đều 3 chế độ cảnh: `story_action` (~45%), `dialogue_scene` (~25%), `multi_node_board` (~30% — cấm để bảng thẻ chiếm 100% video; nhân vật không được đứng nhún một chỗ).
   - Có 2 đường vẽ nhân vật để lựa chọn/kết hợp:
     - **Chibi Lineless SVG + GSAP** trực tiếp trong HyperFrames: bắt đầu từ `kit/templates/chibi-lineless/{single_character_rig_10s.html, brawl_4_danh_nhan_20s.html}` (mắt 2 tầng `<clipPath>` + 2 catchlight, tay 5 ngón 3 thế `hand-open-5`/`hand-point-1`/`hand-fist`, miệng 6 dáng, God Rays, nến, callout leader-line).
     - **Canvas2D Studio (`chara.js` + `ActorTrack`)**: xuất tách `shots/sXX_bg.mp4` + `shots/sXX_character.webm` (VP9 alpha). Có sẵn 4 preset **`chibiNewton`**, **`chibiLincoln`**, **`chibiNapoleon`**, **`chibiHitler`** (bật sẵn `lineless: true`, tay 5 ngón) cùng bộ preset danh nhân cổ điển (`newtonYoung`, `lincolnPresident`, `frederickDouglass`, `teslaYoung`, `edison`, `westinghouse`...).
4. **Cổng 4 (Preview & Editable Bundle):**
   - Xuất HyperFrames ngay tại **root dự án** (`index.html`, `hyperframes.json`, `open-hyperframes.cmd`, `scenes/sXX.html`):
     ```bash
     python kit/tools/export_hyperframes.py --project <bundle>/project.json
     ```
   - Chạy kiểm tra: `npx hyperframes check <bundle>` + `python kit/tools/qa_final.py`.
5. **Cổng 5 (Full / Publish):** mix stem `-14 LUFS` (BGM `-20±2 dB` dưới voice, ducking `2–3 dB`), render full, kiểm thumbnail `168×94` và `320×180`.

---

## 4. Lưu ý vận hành thực tế trên Windows & HyperFrames Desktop

1. **Mở dự án nhanh bằng 1 cú click đúp:**
   - Mọi bundle xuất từ `export_hyperframes.py` đều tạo sẵn **`open-hyperframes.cmd`** ở root dự án.
   - Click đúp tệp này sẽ tự kiểm tra **HyperFrames Desktop**: nếu có app Desktop, nó gọi CLI nội bộ import & mở dự án vào app Desktop; nếu máy chưa cài Desktop, nó tự bật **Web Studio** (`preview --foreground`) trong trình duyệt.
2. **Bảo toàn nền trong suốt nhân vật `.webm`:**
   - `export_hyperframes.py` luôn đặt `"media": { "autoProxy": false }` trong `hyperframes.json`. **Không đổi về `true`**, nếu bật `autoProxy: true` HyperFrames sẽ transcode `.webm` VP9 alpha sang MP4 H.264 làm nền nhân vật bị đen đặc.
3. **Quan trọng — Khi muốn chat với Antigravity ngay trong HyperFrames Desktop:**
   - HyperFrames Desktop chặn không cho agent **Antigravity** chạy nếu thư mục dự án nằm bên trong một repo Git có `.agents/agents/` hoặc tệp không thuộc whitelist trong `.agents/` (lỗi `"Antigravity can't work here: it would run what ...\.agents\agents sets up"`).
   - **Giải pháp chuẩn:** luôn đặt các bundle xuất cho HyperFrames Desktop ở **thư mục độc lập ngoài repo có `.agents/agents`** (ví dụ `D:\HyperFrames_Projects\<ten_du_an>`), hoặc mở một bản sao độc lập trong `~/.hyperframes-studio/` (không dùng junction trỏ vào repo có `.agents/agents`).
4. **Đường dẫn tương đối 100%:**
   - Tuyệt đối không ghi đường dẫn tuyệt đối (`C:\...`, `D:\...`, `/home/...`) hay `../` vào `project.json`, `index.html`, `scenes/*.html`, `rebuild.py` hoặc OTIO/FCPXML.
