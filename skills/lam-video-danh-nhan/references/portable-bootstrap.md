# Portable Gate 0 — bootstrap cross-agent (Skill v2.5)

Bộ skill tự chứa trong thư mục skill: chép nguyên thư mục sang máy/agent khác
(Windows/macOS/Linux) là chạy được, không gọi đường dẫn máy dựng, không repo
ngoài. Mọi đường dẫn sinh ra đều tương đối, dấu `/`.

## Gate 0 — chạy trước mọi việc

```bash
python scripts/doctor.py --check     # chỉ kiểm tra, không ghi gì; exit 1 nếu thiếu đồ bắt buộc
python scripts/bootstrap.py --dry-run  # xem kế hoạch cài, không đổi gì
python scripts/bootstrap.py          # cài cục bộ trong thư mục skill
python scripts/doctor.py --check     # kiểm lại, phải READY mới làm tiếp
```

Trên Windows dùng `python` (hoặc `py -3`), macOS/Linux `python3` nếu `python`
không trỏ Python 3. Cả hai script chỉ dùng thư viện chuẩn, có `--json` cho
agent đọc máy, doctor có `--strict` (cả mục optional cũng tính fail).

## Doctor kiểm tra gì

| Nhóm | Yêu cầu | Ghi chú |
|---|---|---|
| Python | ≥ 3.10 | kèm `.venv` cục bộ (warn nếu chưa tạo) |
| Python packages | edge-tts, Pillow, numpy, soundfile, scipy | kiểm trong `.venv` nếu có, không thì interpreter hiện tại |
| ASR (optional) | faster-whisper | nặng (ctranslate2 + model), chỉ warn; cần cho kiểm word-boundary/phát âm |
| ffmpeg/ffprobe | có trên PATH hoặc `.local/bin` | công cụ hệ thống |
| Node/npm | Node ≥ 18 | công cụ hệ thống |
| Playwright + Chromium | package npm cục bộ + browser | browser ở `.local/ms-playwright` hoặc cache mặc định |
| HyperFrames CLI | `.local/node_modules/.bin/hyperframes` hoặc PATH | cài qua npm cục bộ, không global |
| Fonts | Baloo 2, Be Vietnam Pro, Lora, Archivo Black | Fontsource npm cục bộ (`.local` hoặc `kit/node_modules`), không dựa font hệ thống |
| Dữ liệu bản đồ | `data/natural-earth-admin1/` + checksum SHA-256 khớp `manifest.json` | 51 bang+DC, public domain, xem README trong thư mục data |

Mỗi mục thiếu đều in lệnh sửa cụ thể cho đúng hệ điều hành.

## Bootstrap cài gì, ở đâu

Mặc định **không phá máy**: chỉ ghi vào thư mục skill.

```text
<skill>/
├─ .venv/                  # Python venv cục bộ (requirements.txt)
├─ .local/
│  ├─ package.json         # chép từ scripts/package.json (pin version)
│  ├─ package-lock.json    # npm sinh khi cài
│  ├─ node_modules/        # playwright, hyperframes, @fontsource/*, gsap
│  └─ ms-playwright/       # Chromium (PLAYWRIGHT_BROWSERS_PATH trỏ vào đây)
├─ scripts/                # doctor.py, bootstrap.py, gate0_common.py,
│                          # requirements*.txt, package.json (bản mẫu pin)
└─ data/natural-earth-admin1/  # GeoJSON bang Mỹ + manifest/checksum/license
```

- Python: tạo `.venv`, `pip install -r scripts/requirements.txt`
  (edge-tts, Pillow, numpy, soundfile, scipy — đủ cho voice/mix/audio synth).
  `--with-whisper` thêm faster-whisper. Không cài gì vào Python hệ thống.
- Node: `npm install --prefix .local` — không `npm -g`. Version pin trong
  `scripts/package.json`: playwright 1.56.0 (khớp `kit/package.json`),
  hyperframes 0.10.68, gsap 3.12.5, Fontsource khớp kit.
- Chromium: `playwright install chromium` với
  `PLAYWRIGHT_BROWSERS_PATH=<skill>/.local/ms-playwright`. Linux thiếu thư
  viện OS thì cần `playwright install-deps` (sudo) — bootstrap chỉ chạy khi
  có `--install-system`, còn lại in lệnh cho người dùng tự quyết.
- Dữ liệu Natural Earth: đã đóng gói sẵn; bootstrap chỉ kiểm checksum, thiếu/
  hỏng mới tải nguồn (~39 MB) và dựng lại bằng
  `data/natural-earth-admin1/build_us_states.py`.
- Cờ phụ: `--skip-python`, `--skip-node`, `--skip-playwright`, `--json`.
  Bootstrap idempotent: chạy lại không hỏng, bước lỗi thì dừng và báo rõ.

## Công cụ hệ thống (ffmpeg, Node) — mặc định chỉ hướng dẫn

Bootstrap không tự cài ffmpeg/Node. Doctor/bootstrap in lệnh đúng OS:

| OS | ffmpeg | Node 20 LTS |
|---|---|---|
| Windows | `winget install --id Gyan.FFmpeg -e` | `winget install --id OpenJS.NodeJS.LTS -e` |
| macOS | `brew install ffmpeg` | `brew install node` |
| Linux (Debian/Ubuntu) | `sudo apt-get update && sudo apt-get install -y ffmpeg` | NodeSource `setup_20.x` rồi `sudo apt-get install -y nodejs` (lệnh đầy đủ do doctor in) |

Chỉ khi người dùng/agent chủ động thêm `--install-system` bootstrap mới chạy
winget/brew/apt-get cho phần còn thiếu (có thể hỏi sudo/UAC). Python itself
cũng vậy: doctor in lệnh cài Python 3.12/venv cho từng OS.

## HyperFrames exporter (root dự án)

```bash
python kit/tools/export_hyperframes.py --project <bundle>/project.json
python kit/tools/export_hyperframes.py --project <bundle>/project.json --check       # chỉ validate
python kit/tools/export_hyperframes.py --project <bundle>/project.json --no-captions # preview khớp MP4 không phụ đề
python kit/tools/export_hyperframes.py --project <bundle>/project.json --gsap-src assets/gsap.min.js  # offline
```

Sinh ngay tại root bundle: `index.html`, `hyperframes.json`
(`paths.blocks="scenes"`, `paths.assets="assets"`), `scenes/sXX.html`.
Luật cứng: **0 đường dẫn `../`**, media tương đối từ root
(`shots/...`, `archival/...`, `audio/...`), scene `id="root"` +
`data-composition-id="scene-sXX"`, GSAP `fromTo` với
`fade_in = max(0, focus_at - 0.55)`, pin nằm trọn trên box không đè chữ,
character alpha có id ổn định `<shot>-character-<id>` + left/top/width/height.
Đường dẫn tuyệt đối/`../` trong `project.json` bị báo lỗi, không sinh file hỏng.
Kiểm tra bằng `npx hyperframes check` (CLI cục bộ:
`.local/node_modules/.bin/hyperframes check`) trong thư mục bundle, mục tiêu
Lint badge 0. Mẫu 3 mode: `kit/templates/` (`story_action`,
`dialogue_scene`, `multi_node_board` + sample 30 giây đã sinh sẵn).

Lưu ý quyền sở hữu: nếu người dùng đã sửa tay trong HyperFrames Studio,
**không** chạy exporter đè lên; đồng bộ ngược theo id ổn định + `data-*`.

## Giới hạn đã biết

- Bootstrap cần mạng lần đầu (pip/npm/Chromium ~150 MB). Sau đó chạy offline
  được, trừ edge-tts (dịch vụ online) và GSAP CDN mặc định của exporter
  (dùng `--gsap-src assets/gsap.min.js`, gsap đã có trong `.local`).
- `.venv/` + `.local/` là môi trường sinh ra tại chỗ: không chép theo khi
  đóng gói skill (nặng, dính nền tảng); máy đích chạy lại Gate 0.
- Windows: đường dẫn dài/OneDrive có thể làm npm/playwright chậm hoặc lỗi;
  đặt skill ở thư mục ngắn, ngoài thư mục đồng bộ nếu gặp lỗi.
- faster-whisper + model ASR không nằm trong cài mặc định (nhẹ máy);
  thiếu nó thì ghi ASR NOT CHECKED theo cổng QA, không giả vờ đã kiểm.
