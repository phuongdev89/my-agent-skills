# ActorTrack / PoseTrack / HandTarget — diễn xuất nhân vật thật (Skill v2.5)

Engine cho `story_action` (~45%) và `dialogue_scene` (~25%) trong
`visual-wikipedia-editable-v25.md` §5.1: nhân vật di chuyển thật, tương tác đạo cụ
bằng tay, không đứng một góc nhún/chỉ tay. Validator đo bằng `measureMotion()`
+ `checkBlocking()` thay vì nhìn cảm tính.

## File

| File | Vai trò |
|---|---|
| `kit/engine/actor-track.js` | Engine thuần, **không import gì** → chạy cả browser lẫn Node: `ActorTrack`, `PoseTrack`, `handTarget`, `forwardHand`, `drawActor`, `measureMotion`, `checkBlocking`, `separateActors`, `safeZoneFor` |
| `kit/packs/danhnhan/actor-actions.js` | Thư viện 11 action của pack danhnhan, chỉ import `../../engine/actor-track.js` |
| `kit/tools/test_actor_track.mjs` | Test thật: `cd kit && node tools/test_actor_track.mjs` |

`actor-actions.js` cố ý **không** import `chara.js`: `chara.js` kéo
`/engine/core.js` (đường dẫn tuyệt đối của server render) nên không import được
trong Node. Bảng `DEFAULT_POSES` trong `actor-track.js` là bản sao đúng giá trị
`POSES` của `chara.js`; khi `chara.js` thêm/sửa pose phải cập nhật bản sao,
hoặc truyền `opts.poses = POSES` (import thật) khi chạy trong browser.

## Hệ tọa độ và hình học khớp `soldier()`

- Tọa độ logic px (1920×1080 hoặc 1080×1920). `x, y` = chân chạm đất,
  `h` = chiều cao tới đỉnh đầu, `facing`: `1` nhìn phải, `-1` nhìn trái.
- Hình học lấy đúng từ `packs/danhnhan/chara.js`: `u = h/100`, vai
  `(±12.2u, -54u)`, tay 2 đoạn `12.5u`, đầu tâm `-78u` bán kính `19u`,
  `STEP = 17u`/bước. Đổi các số này trong `chara.js` thì sửa `GEOMETRY`/`STEP_U`
  trong `actor-track.js` (test grip sẽ bắt lệch).
- `walkPhase = distance / (2 * STEP * u)` (run: mẫu số ×1.5) — đúng công thức
  `templates.js person()` đang dùng, nên chân chạm đất không trượt.
  `soldier()` tự gọi `walkInfo(o)` bên trong; `drawActor` chỉ truyền
  `walkMode: 'side'|'front'` + `walkPhase`.
- Giới hạn đã biết: ở `walkMode 'side'`, `soldier()` co ngang thân/tay trái
  0.84 nên tay trái vẽ lệch vài px so với `forwardHand`; grip chính xác tuyệt
  đối cho tay phải và cho mọi tay khi không đi ngang. LOD thấp (`h < 70`)
  `soldierLow` bỏ qua `armsAng` — action cầm đạo cụ cần `h >= 70`.

## ActorTrack

```js
import { ActorTrack, drawActor } from '../engine/actor-track.js'; // đường dẫn tùy vị trí file cảnh
import { soldier } from '../packs/danhnhan/chara.js';

const hero = new ActorTrack({
  id: 'lincoln', preset: 'lincolnYoung', h: 460,
  keys: [
    { t: 0,   x: 300,  y: 950, pose: 'walk',  look: 0.75 },
    { t: 2.2, x: 1050, y: 950, pose: 'stand', look: 0.3 },
    { t: 3.0, x: 1050, y: 950, pose: 'point', lean: 6, headTilt: -4, talk: true, face: 'determined' },
  ],
});
const s = hero.at(lt);          // actor state tại thời gian lt (giây trong shot)
drawActor(g, s, soldier);       // tương thích soldier(g, x, y, h, o) hiện có
```

Keyframe: `{t, x, y, scale, facing, pose, armsAng, lean, headTilt, look, talk,
face, walk, run, ease, path, arcH, blend, anticipation, overshoot}`.
Trường thiếu kế thừa key trước; `facing` thiếu thì suy từ hướng đi.
`path: 'arc'` + `arcH` cho nhảy/chồm qua. `walk: false` tắt bước chân,
`walk: 'front'` bước tại chỗ; mặc định đang di chuyển ngang → `'side'`,
đứng yên → `walkMode: null` (không bước tại chỗ).

State trả về: `x, y, h, scale, facing, flip, pose, armsAng, lean, headTilt,
look, talk, face, walkMode, walkPhase, moving, speed, distance` (quãng đường
tích lũy tới `t`, đo trên đường cong thật) + hình học dẫn xuất `head`,
`faceBox`, `bbox`, `handL`, `handR` (tọa độ cảnh). `track.totalDistance`,
`track.displacement`, `track.duration`, `track.sample(dt)`.

## PoseTrack + easing diễn xuất

Chuyển tư thế **kết thúc đúng tại thời điểm key đích** (anticipation diễn
trước beat/trigger word), bắt đầu sớm hơn `blend` giây (mặc định 0.35).
`poseEase(k, {anticipation, overshoot})` 4 nhịp: anticipation (lùi ngược
hướng, `f < 0`) → action → overshoot (`f > 1`) → settle về 1.
Blend cả `armsAng` lẫn `lean`/`headTilt` (độ; `lean +` = nghiêng về hướng
nhìn, `headTilt +` = cúi đầu). `talk: true` → độ mở miệng xác định theo thời
gian (`talkAmountAt`, không random — render lặp lại giống hệt).

`drawActor` ánh xạ: `lean → o.rot`, `headTilt → o.lean` (dịch đầu theo `u`,
đúng cách `soldier` dùng `hx = o.lean * u`). State có `grip`/`lockArms` thì
tắt swing tay khi đi (`noSwing`) để không phá điểm cầm đạo cụ.

## HandTarget — IK tay tới điểm grip đạo cụ

```js
import { handTarget } from '../engine/actor-track.js';
const ik = handTarget(state, [gx, gy], { side: 'R' }); // bend: 1 khuỷu thõng (mặc định), -1 khuỷu bắt lên
state.armsAng = ik.armsAng;   // [vaiT, khuỷuT, vaiP, khuỷuP] đầy đủ
// ik.hand / ik.elbow / ik.shoulder: điểm thật; ik.reachable, ik.error (px)
```

IK 2 đoạn vai–khuỷu, là công thức ngược của `armPts` trong `chara.js`, đã tính
cả `facing` (flip) và `lean` (rot) nên tay chạm đúng grip kể cả khi nhân vật
quay trái/nghiêng người. Ngoài tầm với (`dist > 25u`): tay duỗi tối đa về phía
grip, `reachable: false`, `error` = khoảng còn thiếu — validator phải bắt
trường hợp này thay vì để tay hụt đạo cụ lặng lẽ. `forwardHand(state, side)`
cho vị trí tay thực tế để gắn đạo cụ/kiểm chứng.

## Action library (`actor-actions.js`)

Mỗi action trả sampler `{name, duration, at(t), sample(dt), measure()}`;
`at(t)` cho actor state đầy đủ, action cầm đạo cụ có `state.prop = {kind,
grip, ...}` và `state.grip` để cảnh vẽ đạo cụ đúng điểm tay.

| Action | Diễn xuất | Opts chính |
|---|---|---|
| `walk_to` | đi ngang tới điểm, `walkPhase` theo quãng đường, tới nơi chuyển pose | `from, to, dur/speed, run, poseEnd` |
| `enter` | từ ngoài khung bước vào vị trí | `side: 'left'\|'right', to, stageW` |
| `sit_read` | ngồi đọc, hai tay giữ sách, tay phải lật trang theo chu kỳ | `at, dur, pageEvery` |
| `write` | ngồi/đứng viết, bút IK chạy dọc dòng chữ, tay trái giữ giấy | `at, dur, paper, sitting` |
| `hammer` | nhịp đập: giơ lên (anticipation) → đập chạm đe → nảy/settle; `prop.strike` để gắn SFX/tia lửa | `at, anvil, period` |
| `pull_map` | hai tay bám mép bản đồ kéo mở, người bước theo mép | `at, gripFrom, gripTo/pull` |
| `point_board` | chỉ bảng, tay IK tới đúng điểm + gõ nhẹ, miệng nói | `at, board, side` |
| `debate` | tranh luận: present→point→shrug→fist theo beat, tiến-lùi, nói liên tục | `at, facing, beat` |
| `handshake` / `handshakePair` | bước tới bắt tay, bơm tay; bản Pair hai tay gặp đúng một điểm | `from, partner, meet` / `cx, gap` |
| `crowd_react` | đám đông nhảy/vẫy tay lệch pha theo `seed`, hò reo | `at, seed, excitement` |
| `vote_raise` | chờ → giơ tay biểu quyết overshoot → giữ tay sống | `at, delay, sitting` |

Opts chung: `id, preset, h, seed, face, facing, x/y` hoặc `at: [x, y]`.
`actionState(name, opts, t)` lấy state một lần không giữ sampler.

Ví dụ cảnh `dialogue_scene` hai người tranh luận + bắt tay, kiểm blocking:

```js
import { debate, handshakePair } from '../packs/danhnhan/actor-actions.js';
import { checkBlocking, drawActor } from '../engine/actor-track.js';
const a = debate({ id: 'lincoln', at: [620, 950], facing: 1, preset: 'lincolnYoung' });
const b = debate({ id: 'douglas', at: [1300, 950], facing: -1, seed: 5 });
const states = [a.at(lt), b.at(lt)];
const block = checkBlocking(states, { nodes: evidenceNodes }); // node board không đè mặt
states.forEach((s) => drawActor(g, s, soldier));
```

## Blocking nhiều nhân vật

```js
checkBlocking(states, { stage: { w: 1920, h: 1080 }, minDist, nodes, props, facePad })
// -> { ok, violations: [{type, a, b, ...}], safe }
```

- `out_of_safe`: `bbox` nhân vật lòi khỏi safe zone (mặc định lề 5% hai bên,
  6% trên, 9% dưới cho caption; `safeZoneFor(W, H)`).
- `overlap`: hai `bbox` giao nhau (kèm `overlapArea`).
- `too_close`: khoảng cách tâm < `minDist` (mặc định `0.55 × h` trung bình cặp).
- `graphic_over_face`: box của node/prop giao `faceBox` — đúng tiêu chí
  "mặc định 0 `graphic_over_face`" của `multi_node_board` (§5.1); node truyền
  dạng `{id, box: {x, y, w, h}}`.
- `separateActors(states, opts)`: đẩy các actor ra đủ `minDist` theo trục x,
  kẹp trong safe zone, không sửa state gốc.

## Đo chuyển động cho validator

```js
measureMotion(trackOrSamplerOrStates, { dt: 1/24 })
// -> { duration, totalDistance, displacement, displacementRatio, meanSpeed,
//      maxSpeed, movingRatio, nearStaticRatio, poseDiversity, poses,
//      armsRange, armsRangeTotal, lookRange, talkTime, facingChanges, walkCycles }
```

Dùng để chấm §5.1 bằng số: `story_action` phải có `displacement` lớn +
`movingRatio` cao; nhân vật đứng nhún một góc sẽ lộ `displacement ≈ 0`,
`poseDiversity` thấp, `nearStaticRatio` cao → FAIL. Ngưỡng cụ thể do
validator của tập quyết, engine chỉ đo trung thực.

## Test

```bash
cd kit && node tools/test_actor_track.mjs
# PASS 49/49 — walk displacement/walkPhase, pose blend + anticipation/overshoot,
# handTarget chạm grip (kể cả flip+lean), blocking overlap/too_close/
# graphic_over_face/out_of_safe, đủ 11 action, handshakePair hai tay gặp nhau,
# measureMotion, drawActor truyền walkMode/walkPhase cho soldier.
```
