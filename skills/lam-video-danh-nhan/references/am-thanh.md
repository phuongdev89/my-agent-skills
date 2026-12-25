# Âm thanh (pack danhnhan — thư viện nhạc/SFX kế thừa ngách lịch sử)

Ngách danh nhân dùng chủ yếu: nhạc `somber` (tuổi thơ, mặt tối), `suspense` (bước ngoặt), `medieval`/`ancient` (thời xưa), `victory` rất nhỏ (di sản); SFX đời thường (chuông, lật giấy `page_turn`, mưa, đám đông, tiếng rơi nhỏ cho đạo cụ). SFX quân sự trong bảng dưới chỉ dùng khi chặng đời thật sự có trận đánh. Tắt nhạc ở câu đính chính giai thoại và câu kết.

`tools/mix_stems.py` dựng stem voice/BGM/SFX từ `story/shots.json` schema v2: voice khoảng −16 LUFS, BGM −20±2dB dưới voice, ducking 2–3dB, SFX theo trigger, báo LUFS/TP từng stem trước mux, final −14 LUFS.

Chuẩn v2 đã QA: BGM integrated **−20±2dB dưới voice**, ducking thêm 2–3dB khi voice dày; SFX bám trigger/hình, không lấn lời.

## Nhạc nền (`"music"` trong shots.json)
Các đoạn liền nhau trong `music_sections`: `{start, end, bed, gain_db_under_voice: -20}`. Đặt `config.json` → `"music": {"enabled": true, "gainDb": -20}`.

Nhạc riêng của ngách (tự tạo bằng code, không bản quyền):

| bed | Dùng khi |
|---|---|
| `medieval` | Trung cổ châu Âu, kể chuyện bình thường (đàn gảy + trống khung) |
| `roman` | La Mã, Hy Lạp, cổ đại (kèn trầm + trống khung) |
| `war` | Trận đánh, xung phong, cao trào (trống dồn) |
| `suspense` | Chờ đợi, phục kích, "something is waiting" (nhịp gảy căng) |
| `somber` | Sau trận, cái chết, buồn (pad trầm) |
| `victory` | Chiến thắng, kết có hậu |
| `ancient` | Bí ẩn cổ xưa, mở đầu chậm |

Nhạc chung vẫn dùng được: `curious`, `mystery`, `wonder`, `tension`, `sad`, `dark`, `triumph`, `none`.

- Đổi nhạc ở bước ngoặt: đổi thời kỳ, vào trận cao trào, câu trả lời, phần hậu truyện. Thường 60–150 giây một lần.
- **DROP:** khai `music_drops: [{start,end,reason}]` trong shots (suy từ `music.drop_after` trong spec), fade khoảng 0,18s. 1–3 lần mỗi video.
- Short: 1 bed suốt bài, vẫn −20±2dB dưới voice trừ khi QA nghe chứng minh cần khác.

## Hiệu ứng (`"sfx"` từng cảnh)
`[{"trigger": "<trigger>", "offset": 0.1, "name": "<tên>", "gain": -8, "at": <cache giây từ đầu cảnh>}]`. Trigger là nguồn sự thật; `at` chỉ cache.

Bộ riêng của ngách:

| Tên | Tiếng |
|---|---|
| `horse_neigh`, `horse_snort` | ngựa hí, ngựa khịt mũi |
| `hooves_walk`, `hooves_gallop` | vó ngựa đi bộ / phi (4 giây) |
| `sword_clash`, `sword_draw`, `shield_bash`, `spear_hit` | kiếm chạm, rút kiếm, va khiên, giáo đâm |
| `armor_clank`, `chainmail` | giáp kêu khi bước, giáp lưới xào xạc |
| `arrow_whoosh`, `arrow_thunk`, `arrow_volley` | một mũi tên bay, tên cắm, cả loạt mưa tên (3 giây) |
| `javelin_throw` | lao bay rồi cắm |
| `battle_roar`, `battle_far` | hò hét xung phong gần / trận xa |
| `war_horn`, `horn_roman`, `drum_hit`, `drum_march` | tù và trận, kèn La Mã, trống đánh 1 tiếng, trống hành quân |
| `thunder`, `wind_loop`, `rain_loop`, `mud_step`, `splash` | sấm, gió, mưa, lội bùn, té nước |
| `musket_shot`, `cannon`, `explosion` | súng hoả mai, đại bác, nổ (thời cận đại, thế chiến) |
| `fire_crackle`, `bell_toll`, `coin_drop`, `page_turn` | lửa trại, chuông nhà thờ, tiền rơi, lật giấy (bản đồ, sơ đồ) |

Bộ chung: `whoosh_fast whoosh_mid whoosh_long pop tick ding_soft ting_idea impact_light impact_heavy riser_2s downer heartbeat sting_low crowd_cheer footsteps door_open`...

Quy ước:
- Cảnh có hành động nhìn thấy được thì có tiếng: ngựa xuất hiện → `horse_neigh` hoặc `hooves_*`; lính va nhau → `shield_bash` + `sword_clash`; mưa tên → `arrow_volley`; trời mưa → `rain_loop` (gain −14) suốt đoạn.
- Mở sơ đồ / bản đồ giấy → `page_turn`. Mũi tên đỏ hiện → `whoosh_tiny`. Chữ to hiện → `impact_light`.
- Câu chốt đắt → `sting_low` hoặc DROP nhạc.
- Mức: nền (mưa, gió, trận xa) −14 đến −18; thường −6 đến −10; khoảnh khắc lớn −3 đến −5. Tối đa 2 tiếng chồng nhau, để lời sạch.
- Mật độ: video dài khoảng 1 tiếng mỗi 4–6 giây (đoạn trận dày hơn). Short 1 tiếng mỗi 2–3 giây.

## Kiểm tra
`ffmpeg -i out/<file>.mp4 -af ebur128 -f null -` → khoảng −14 LUFS. Nghe 3–4 đoạn: lời rõ, nhạc không lấn, SFX đúng nhịp hình.
