// actor-track.js — Engine ActorTrack / PoseTrack / HandTarget cho Skill v2.5 (story_action + dialogue_scene).
// Khong import gi: chay duoc trong browser (player/render) va Node (test/validator).
// Toa do logic px (1920x1080 hoac 1080x1920). x,y = chan cham dat, h = chieu cao toi dinh dau,
// facing: 1 = nhin phai, -1 = nhin trai (soldier flip). Thoi gian giay, goc do (deg).
//
// Hinh hoc khop packs/danhnhan/chara.js soldier(): u = h/100, vai (+-12.2u, -54u),
// tay 2 doan 12.5u, dau tam -78u ban kinh 19u, STEP = 17u/buoc, walkPhase = quang_duong/(2*STEP*u).
// Neu chara.js doi cac so nay phai sua GEOMETRY/STEP_U o day (test_actor_track.mjs se bat lech grip).
// soldier() tu goi walkInfo(o) ben trong: drawActor chi can truyen walkMode + walkPhase dung chuan do.

export const STEP_U = 17; // = STEP trong chara.js
export const GEOMETRY = {
  shoulderX: 12.2, shoulderY: -54, armSeg: 12.5, // don vi u = h/100
  headY: -78, headR: 19, hipY: -30,
  bodyHalfW: 24, // nua be ngang than+dau de tinh bbox/blocking
};

// Ban sao POSES cua chara.js (armsAng = [vai trai, khuyu trai, vai phai, khuyu phai],
// 0 = buong thang xuong, + = gio ra ngoai/len). Giu dong bo khi chara.js them/sua pose;
// co the truyen bang pose rieng qua opts.poses de dung thang POSES that trong browser.
export const DEFAULT_POSES = {
  stand: [12, 6, 12, 6], idle: [10, 10, 14, 4], wave: [12, 6, 150, 25], point: [12, 6, 92, 0], pointUp: [12, 6, 150, -5],
  shrug: [55, 85, 55, 85], present: [12, 6, 60, 40], armsUp: [150, 10, 150, 10], cheer: [140, 30, 12, 6], think: [12, 6, 40, 140],
  hips: [45, -95, 45, -95], fist: [20, 120, 20, 120], salute: [12, 6, 120, 150], cower: [130, 120, 130, 120], facepalm: [12, 6, 70, 150],
  hold: [40, 55, 40, 55], carry: [25, 80, 25, 80], guard: [35, 70, 110, 35], thrust: [30, 60, 80, -5], raise: [30, 60, 160, 10],
  shoot: [80, 0, 70, 70], draw: [85, 0, 80, 130], aim: [70, 40, 75, 55], cross: [40, 125, 40, 125], beg: [60, 70, 60, 70], stop: [12, 6, 75, 75],
  march: [12, 6, 12, 6], walk: [12, 6, 12, 6], lunge: [70, 40, 60, 50], push: [75, 55, 70, 55], brace: [60, 70, 40, 80], wide: [20, 10, 20, 10],
  run: [40, 70, 40, 70], kneel: [12, 6, 12, 6], sit: [30, 60, 30, 60], ride: [30, 55, 30, 55], fall: [120, 20, 100, 30],
  scratch: [12, 6, 140, 150], hug: [70, 60, 70, 60], hand: [12, 6, 50, 30],
};
export const POSE_NAMES = Object.keys(DEFAULT_POSES);

// ---------- toan hoc co ban (tu chua, khong phu thuoc core.js de Node import thang duoc)
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const EASING = {
  linear: (k) => clamp(k),
  in: (k) => clamp(k) ** 2,
  out: (k) => 1 - (1 - clamp(k)) ** 2,
  inOut: (k) => (k = clamp(k), k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2),
  sine: (k) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k)),
  outBack: (k) => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; },
};
const easeFn = (e) => (typeof e === 'function' ? e : EASING[e] || EASING.inOut);

// Easing dien xuat 4 nhip: anticipation (lui nguoc huong) -> action -> overshoot (vuot dich) -> settle.
// f(0)=0, f(1)=1; anticipation>0 cho f am o dau, overshoot>0 cho f>1 truoc khi on dinh.
export function poseEase(k, { anticipation = 0.1, overshoot = 0.07 } = {}) {
  k = clamp(k);
  const A = 0.18, B = 0.78; // moc ket thuc anticipation / bat dau settle
  if (k < A) return -anticipation * Math.sin(Math.PI * (k / A)) * (1 - k / A * 0.35);
  if (k < B) return smooth((k - A) / (B - A)) * (1 + overshoot);
  return (1 + overshoot) - overshoot * smooth((k - B) / (1 - B));
}

// Do mo mieng xac dinh (khong random) khi talk=true: nhay theo nhip noi, co khoang nghi.
export function talkAmountAt(t, seed = 0) {
  const gate = Math.sin(t * 2.1 + seed * 1.7) > -0.55 ? 1 : 0.12;
  const k = Math.abs(Math.sin(t * 16 + seed)) * 0.6 + Math.abs(Math.sin(t * 7.3 + seed * 2)) * 0.4;
  return clamp(gate * (0.25 + 0.75 * k));
}

// ---------- pose / armsAng
export function poseArms(pose, poses = DEFAULT_POSES) {
  if (Array.isArray(pose)) return [...pose];
  const p = poses[pose] || DEFAULT_POSES[pose] || DEFAULT_POSES.stand;
  return [...p];
}
export function blendArms(a, b, k) { return a.map((v, i) => lerp(v, b[i] ?? v, k)); }

// PoseTrack: keyframes {t, pose, armsAng?, lean, headTilt, look, talk, face, blend, anticipation, overshoot}
// Chuyen tu the KET THUC dung tai thoi diem key dich (anticipation dien truoc beat/trigger word),
// bat dau som hon `blend` giay. lean/headTilt tinh bang do; lean + = nghien ve huong mat nhin.
export class PoseTrack {
  constructor(keys = [], opts = {}) {
    if (!keys.length) keys = [{ t: 0, pose: 'stand' }];
    this.poses = opts.poses || DEFAULT_POSES;
    this.blend = opts.blend ?? 0.35;
    this.anticipation = opts.anticipation ?? 0.08;
    this.overshoot = opts.overshoot ?? 0.05;
    this.seed = opts.seed ?? 0;
    let prev = { pose: 'stand', lean: 0, headTilt: 0, look: 0, talk: 0, face: 'neutral' };
    this.keys = [...keys].sort((a, b) => a.t - b.t).map((k) => {
      const key = { ...prev, ...k };
      key.arms = k.armsAng ? [...k.armsAng] : poseArms(key.pose, this.poses);
      prev = { pose: key.pose, lean: key.lean, headTilt: key.headTilt, look: key.look, talk: key.talk, face: key.face };
      return key;
    });
    this.duration = this.keys[this.keys.length - 1].t;
  }
  _talkVal(key, t) {
    if (key.talk === true) return talkAmountAt(t, this.seed);
    return clamp(Number(key.talk) || 0);
  }
  _state(key, t, extra = {}) {
    return {
      pose: key.pose, armsAng: [...key.arms], lean: key.lean, headTilt: key.headTilt,
      look: key.look, talk: this._talkVal(key, t), face: key.face, blendK: 1, ...extra,
    };
  }
  at(t) {
    const K = this.keys;
    if (t <= K[0].t) return this._state(K[0], t, { fromPose: K[0].pose, toPose: K[0].pose });
    for (let i = 1; i < K.length; i++) {
      if (t < K[i].t) {
        const a = K[i - 1], b = K[i];
        const blend = Math.min(b.blend ?? this.blend, b.t - a.t);
        const start = b.t - blend;
        if (t < start || blend <= 0) return this._state(a, t, { fromPose: a.pose, toPose: a.pose });
        const raw = (t - start) / blend;
        const k = poseEase(raw, {
          anticipation: b.anticipation ?? this.anticipation,
          overshoot: b.overshoot ?? this.overshoot,
        });
        const dom = raw >= 0.5 ? b : a;
        return {
          pose: dom.pose, fromPose: a.pose, toPose: b.pose, blendK: k, blendRaw: raw,
          armsAng: blendArms(a.arms, b.arms, k),
          lean: lerp(a.lean, b.lean, k), headTilt: lerp(a.headTilt, b.headTilt, k),
          look: lerp(a.look, b.look, k),
          talk: lerp(this._talkVal(a, t), this._talkVal(b, t), clamp(k)),
          face: dom.face,
        };
      }
    }
    const last = K[K.length - 1];
    return this._state(last, t, { fromPose: last.pose, toPose: last.pose });
  }
}

// ---------- HandTarget: IK 2 doan vai-khuyu toi diem grip cua dao cu
// state: {x, y, h, facing, lean?, armsAng?}; grip: [gx, gy] | {x, y}; opts: {side:'R'|'L', bend, baseArmsAng}
// bend: +1 khuyu thong xuong (tu nhien), -1 khuyu bat len. Tra armsAng day du 4 goc + diem tay thuc te.
// Cong thuc nguoc cua armPts trong chara.js: huong doan tay = (s*sin(a), cos(a)), s=+1 tay phai/-1 tay trai.
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const normDeg = (d) => ((d + 540) % 360) - 180;

export function shoulderPoint(state, side = 'R') {
  const u = (state.h || 420) / 100, s = side === 'L' ? -1 : 1;
  return transformPoint(state, [s * GEOMETRY.shoulderX * u, GEOMETRY.shoulderY * u]);
}
// diem local (chua flip/lean, goc chan) -> toa do canh. Soldier: translate(x,y) -> scale(flip) -> rotate(rot=lean)
export function transformPoint(state, [lx, ly]) {
  const f = state.facing ?? 1, rot = (state.lean || 0) * D2R;
  const c = Math.cos(rot), sn = Math.sin(rot);
  const rx = lx * c - ly * sn, ry = lx * sn + ly * c;
  return [state.x + f * rx, state.y + ry];
}
function inversePoint(state, [gx, gy]) {
  const f = state.facing ?? 1, rot = (state.lean || 0) * D2R;
  const dx = f * (gx - state.x), dy = gy - state.y; // bo flip
  const c = Math.cos(-rot), sn = Math.sin(-rot);
  return [dx * c - dy * sn, dx * sn + dy * c]; // bo lean
}
// Vi tri ban tay thuc te (toa do canh) tu armsAng — dung de gan dao cu / kiem chung grip.
export function forwardHand(state, side = 'R', armsAng = state.armsAng) {
  const u = (state.h || 420) / 100, s = side === 'L' ? -1 : 1;
  const [sh, el] = side === 'L' ? [armsAng[0], armsAng[1]] : [armsAng[2], armsAng[3]];
  const L = GEOMETRY.armSeg * u;
  const sx = s * GEOMETRY.shoulderX * u, sy = GEOMETRY.shoulderY * u;
  const ex = sx + s * Math.sin(sh * D2R) * L, ey = sy + Math.cos(sh * D2R) * L;
  const hx = ex + s * Math.sin((sh + el) * D2R) * L, hy = ey + Math.cos((sh + el) * D2R) * L;
  return { shoulder: transformPoint(state, [sx, sy]), elbow: transformPoint(state, [ex, ey]), hand: transformPoint(state, [hx, hy]) };
}

export function handTarget(state, grip, opts = {}) {
  if (grip === undefined && state && state.grip !== undefined) { opts = state; grip = state.grip; state = state.state; }
  const side = opts.side || 'R', s = side === 'L' ? -1 : 1;
  const u = (state.h || 420) / 100, L = GEOMETRY.armSeg * u;
  const [gx, gy] = Array.isArray(grip) ? grip : [grip.x, grip.y];
  const [lx, ly] = inversePoint(state, [gx, gy]);
  const sx = s * GEOMETRY.shoulderX * u, sy = GEOMETRY.shoulderY * u;
  let dx = lx - sx, dy = ly - sy;
  const dist = Math.hypot(dx, dy), maxReach = 2 * L;
  const reachable = dist <= maxReach * 0.999;
  const d = clamp(dist, Math.abs(0) + 0.01, maxReach * 0.999);
  if (dist > d) { dx *= d / dist; dy *= d / dist; }
  const aT = Math.atan2(s * dx, dy); // huong vai->grip trong he goc armPts
  const alpha = Math.acos(clamp((L * L + d * d - L * L) / (2 * L * d), -1, 1));
  const bend = opts.bend ?? 1;
  const sh = (aT - bend * alpha) * R2D;
  const ex = sx + s * Math.sin(sh * D2R) * L, ey = sy + Math.cos(sh * D2R) * L;
  const tx = sx + dx, ty = sy + dy; // diem dich da kep trong tam voi
  const a2 = Math.atan2(s * (tx - ex), ty - ey) * R2D;
  const el = normDeg(a2 - sh);
  const base = opts.baseArmsAng || state.armsAng || poseArms(state.pose || 'stand', opts.poses);
  const armsAng = [...base];
  if (side === 'L') { armsAng[0] = sh; armsAng[1] = el; } else { armsAng[2] = sh; armsAng[3] = el; }
  const fwd = forwardHand(state, side, armsAng);
  const error = Math.hypot(fwd.hand[0] - gx, fwd.hand[1] - gy);
  return {
    side, shoulderAng: sh, elbowAng: el, pair: [sh, el], armsAng,
    shoulder: fwd.shoulder, elbow: fwd.elbow, hand: fwd.hand,
    grip: [gx, gy], dist, maxReach, reachable, error,
  };
}

// ---------- ActorTrack: duong di + tu the theo keyframes
// keys: {t, x, y, scale, facing, pose, armsAng, lean, headTilt, look, talk, face,
//        walk:'side'|'front'|false, run, ease, path:'linear'|'arc', arcH, blend, anticipation, overshoot}
// Path noi suy theo ease cua key dich; quang duong tich luy do tren duong cong that (bang mau),
// walkPhase = distance/(2*STEP*u) de chan cham dat khong truot (walkMode 'side' cua soldier/walkInfo).
export class ActorTrack {
  constructor(opts = {}) {
    const keys = opts.keys || opts.keyframes || [];
    if (!keys.length) throw new Error('ActorTrack: can it nhat 1 keyframe');
    this.id = opts.id || 'actor';
    this.preset = opts.preset;
    this.baseH = opts.h ?? 420;
    this.seed = opts.seed ?? 0;
    this.opts = opts; // giu lai de drawActor truyen tiep (face/preset/weapon...)
    let prev = { x: 0, y: 0, scale: 1, facing: undefined, pose: 'stand', lean: 0, headTilt: 0, look: 0, talk: 0, face: 'neutral' };
    this.keys = [...keys].sort((a, b) => a.t - b.t).map((k) => {
      const key = { ...prev, ...k };
      prev = { x: key.x, y: key.y, scale: key.scale, facing: key.facing, pose: key.pose, lean: key.lean, headTilt: key.headTilt, look: key.look, talk: key.talk, face: key.face };
      return key;
    });
    // facing mac dinh: theo huong di cua doan ke tiep (hoac doan truoc), cuoi cung 1
    for (let i = 0; i < this.keys.length; i++) {
      if (this.keys[i].facing !== undefined) continue;
      const nxt = this.keys[i + 1], prv = this.keys[i - 1];
      if (nxt && Math.abs(nxt.x - this.keys[i].x) > 1) this.keys[i].facing = Math.sign(nxt.x - this.keys[i].x);
      else if (prv && Math.abs(this.keys[i].x - prv.x) > 1) this.keys[i].facing = Math.sign(this.keys[i].x - prv.x);
      else this.keys[i].facing = prv?.facing ?? 1;
    }
    this.poseTrack = new PoseTrack(this.keys, { poses: opts.poses, blend: opts.blend, anticipation: opts.anticipation, overshoot: opts.overshoot, seed: this.seed });
    this.duration = Math.max(opts.duration ?? 0, this.keys[this.keys.length - 1].t);
    this._buildDistance();
  }
  _segPos(a, b, k) { // k da ease
    const x = lerp(a.x, b.x, k);
    let y = lerp(a.y, b.y, k);
    if (b.path === 'arc' || a.path === 'arc') y -= Math.sin(Math.PI * k) * (b.arcH ?? a.arcH ?? 60);
    return [x, y];
  }
  _buildDistance() {
    this.segments = [];
    let total = 0;
    for (let i = 1; i < this.keys.length; i++) {
      const a = this.keys[i - 1], b = this.keys[i];
      const N = 32, table = [[0, 0]];
      let [px, py] = this._segPos(a, b, 0), acc = 0;
      for (let j = 1; j <= N; j++) {
        const [x, y] = this._segPos(a, b, j / N);
        acc += Math.hypot(x - px, y - py); px = x; py = y;
        table.push([j / N, acc]);
      }
      this.segments.push({ a, b, table, length: acc, startDist: total });
      total += acc;
    }
    this.totalDistance = total;
    const first = this.keys[0], last = this.keys[this.keys.length - 1];
    this.displacement = Math.hypot(last.x - first.x, last.y - first.y);
  }
  _distAt(seg, k) {
    const T = seg.table;
    for (let j = 1; j < T.length; j++) {
      if (k <= T[j][0]) {
        const [k0, d0] = T[j - 1], [k1, d1] = T[j];
        return seg.startDist + lerp(d0, d1, k1 > k0 ? (k - k0) / (k1 - k0) : 0);
      }
    }
    return seg.startDist + seg.length;
  }
  _posAt(t) {
    const K = this.keys;
    if (t <= K[0].t) return { x: K[0].x, y: K[0].y, scale: K[0].scale, facing: K[0].facing, distance: 0, seg: null, rawK: 0, moving: false };
    for (const seg of this.segments) {
      const { a, b } = seg;
      if (t < b.t) {
        const rawK = clamp((t - a.t) / Math.max(1e-6, b.t - a.t));
        const k = easeFn(b.ease)(rawK);
        const [x, y] = this._segPos(a, b, k);
        const facing = a.facing === b.facing ? a.facing : (rawK >= 0.5 ? b.facing : a.facing);
        return {
          x, y, scale: lerp(a.scale, b.scale, k), facing, seg, rawK,
          distance: this._distAt(seg, k),
          moving: seg.length > 2 && rawK > 0 && rawK < 1,
          dx: b.x - a.x, dy: b.y - a.y,
        };
      }
    }
    const last = K[K.length - 1];
    return { x: last.x, y: last.y, scale: last.scale, facing: last.facing, distance: this.totalDistance, seg: null, rawK: 1, moving: false };
  }
  at(t) {
    const p = this._posAt(t);
    const pose = this.poseTrack.at(t);
    const h = this.baseH * p.scale;
    const u = h / 100;
    const segKey = p.seg ? p.seg.b : this.keys[this.keys.length - 1];
    const run = !!(segKey.run || pose.pose === 'run');
    let walkMode = null;
    if (segKey.walk === 'side' || segKey.walk === 'front') walkMode = p.moving || segKey.walk === 'front' ? segKey.walk : null;
    else if (segKey.walk !== false && p.moving) walkMode = Math.abs(p.dx ?? 0) >= Math.abs(p.dy ?? 0) * 0.6 ? 'side' : 'front';
    if (!p.moving && walkMode === 'side') walkMode = null; // dung yen thi khong buoc tai cho
    const walkPhase = p.distance / (2 * STEP_U * u * (run ? 1.5 : 1));
    // toc do tuc thoi (px/s) bang sai phan huu han
    const e = 0.01, pA = this._posAt(Math.max(0, t - e)), pB = this._posAt(t + e);
    const speed = Math.hypot(pB.x - pA.x, pB.y - pA.y) / (Math.min(t, e) + e);
    const state = {
      id: this.id, t, x: p.x, y: p.y, h, scale: p.scale, facing: p.facing, flip: p.facing < 0,
      preset: this.preset, seed: this.seed,
      pose: pose.pose, fromPose: pose.fromPose, toPose: pose.toPose, armsAng: pose.armsAng,
      lean: pose.lean, headTilt: pose.headTilt, look: pose.look, talk: pose.talk, face: pose.face,
      walkMode, walkPhase, run, moving: p.moving, speed,
      distance: p.distance, totalDistance: this.totalDistance,
    };
    return decorateState(state);
  }
  sample(dt = 1 / 24) {
    const out = [];
    for (let t = 0; t <= this.duration + 1e-9; t += dt) out.push(this.at(Math.min(t, this.duration)));
    return out;
  }
}

// Bo sung hinh hoc dan xuat vao state: head/faceBox/bbox/handL/handR (toa do canh).
export function decorateState(state) {
  const u = state.h / 100;
  const headLocal = [(state.headTilt || 0) * 0.35 * u + (state.walkMode === 'side' ? 1.5 * u : 0), GEOMETRY.headY * u];
  const [hx, hy] = transformPoint(state, headLocal);
  const R = GEOMETRY.headR * u;
  state.head = { x: hx, y: hy, r: R };
  state.faceBox = { x: hx - R, y: hy - R, w: 2 * R, h: 2 * R };
  const halfW = GEOMETRY.bodyHalfW * u;
  state.bbox = { x: state.x - halfW, y: state.y - state.h * 0.99, w: 2 * halfW, h: state.h * 0.99 };
  if (state.armsAng) {
    state.handR = forwardHand(state, 'R').hand;
    state.handL = forwardHand(state, 'L').hand;
  }
  return state;
}

// ---------- ve: tuong thich soldier(g, x, y, h, o) hien co
// lean (do, ve huong nhin) -> o.rot; headTilt (do) -> o.lean (dich dau theo u, soldier dung hx=o.lean*u).
// State co grip/lockArms thi tat swing tay khi di de khong pha diem cam dao cu.
export function drawActor(g, state, soldierFn, opts = {}) {
  if (typeof soldierFn !== 'function') throw new Error('drawActor: can truyen soldierFn (soldier tu packs/danhnhan/chara.js)');
  const o = {
    ...(state.drawOpts || {}), ...opts,
    preset: opts.preset ?? state.preset,
    pose: state.pose, armsAng: state.armsAng, look: state.look, talk: state.talk,
    face: opts.face ?? state.face, t: state.t, seed: state.seed,
    flip: state.facing < 0,
    walkMode: state.walkMode || undefined,
    walkPhase: state.walkMode ? state.walkPhase : undefined,
    walk: !!state.walkMode,
    rot: (state.lean || 0) * D2R,
    lean: (state.headTilt || 0) * 0.35,
    noSwing: !!(state.grip || state.lockArms || opts.noSwing),
  };
  if (state.weapon && !o.weapon) o.weapon = state.weapon;
  if (state.weaponAng !== undefined && o.weaponAng === undefined) o.weaponAng = state.weaponAng;
  const r = soldierFn(g, state.x, state.y, state.h, o);
  return r ?? state;
}

// ---------- do chuyen dong (validator v2.5: displacement / pose diversity / near-static)
export function measureMotion(track, opts = {}) {
  const dt = opts.dt ?? 1 / 24;
  let states;
  if (Array.isArray(track)) states = track;
  else if (track && typeof track.sample === 'function') states = track.sample(dt);
  else if (track && typeof track.at === 'function') {
    states = [];
    const dur = track.duration ?? opts.duration ?? 0;
    for (let t = 0; t <= dur + 1e-9; t += dt) states.push(track.at(Math.min(t, dur)));
  } else throw new Error('measureMotion: can ActorTrack, sampler {at,duration} hoac mang state');
  if (!states.length) return { duration: 0, totalDistance: 0, displacement: 0, poseDiversity: 0, poses: [] };
  let totalDistance = 0, movingTime = 0, talkTime = 0, facingChanges = 0;
  const poses = new Set();
  const armsMin = [Infinity, Infinity, Infinity, Infinity], armsMax = [-Infinity, -Infinity, -Infinity, -Infinity];
  let lookMin = Infinity, lookMax = -Infinity, maxSpeed = 0;
  for (let i = 0; i < states.length; i++) {
    const s = states[i];
    poses.add(s.pose);
    if (s.armsAng) s.armsAng.forEach((v, j) => { armsMin[j] = Math.min(armsMin[j], v); armsMax[j] = Math.max(armsMax[j], v); });
    lookMin = Math.min(lookMin, s.look ?? 0); lookMax = Math.max(lookMax, s.look ?? 0);
    if ((s.talk ?? 0) > 0.05) talkTime += dt;
    if (i > 0) {
      const p = states[i - 1], d = Math.hypot(s.x - p.x, s.y - p.y);
      totalDistance += d;
      const sp = s.speed ?? d / dt;
      maxSpeed = Math.max(maxSpeed, sp);
      if (sp > (opts.movingSpeed ?? 12)) movingTime += dt;
      if (s.facing !== p.facing) facingChanges++;
    }
  }
  const first = states[0], last = states[states.length - 1];
  const displacement = Math.hypot(last.x - first.x, last.y - first.y);
  const duration = Math.max(0, (last.t ?? 0) - (first.t ?? 0));
  return {
    duration, totalDistance, displacement,
    displacementRatio: totalDistance > 0 ? displacement / totalDistance : 0,
    meanSpeed: duration > 0 ? totalDistance / duration : 0, maxSpeed,
    movingTime, movingRatio: duration > 0 ? movingTime / duration : 0,
    nearStaticRatio: duration > 0 ? 1 - movingTime / duration : 1,
    poseDiversity: poses.size, poses: [...poses],
    armsRange: armsMax.map((v, j) => (Number.isFinite(v) ? v - armsMin[j] : 0)),
    armsRangeTotal: armsMax.reduce((acc, v, j) => acc + (Number.isFinite(v) ? v - armsMin[j] : 0), 0),
    lookRange: Number.isFinite(lookMax) ? lookMax - lookMin : 0,
    talkTime, facingChanges,
    walkCycles: (last.walkPhase ?? 0) - (first.walkPhase ?? 0),
    samples: states.length,
  };
}

// ---------- blocking nhieu nhan vat: safe zone / min distance / graphic_over_face
export function safeZoneFor(W = 1920, H = 1080) {
  // le an toan: hai ben 5%, tren 6% (tieu de), duoi 9% (caption/thanh tien trinh)
  return { x: W * 0.05, y: H * 0.06, w: W * 0.9, h: H * 0.85, W, H };
}
const normBox = (b) => {
  const box = b.box || b;
  if (box.w !== undefined) return { x: box.x, y: box.y, w: box.w, h: box.h };
  return { x: box.x1, y: box.y1, w: box.x2 - box.x1, h: box.y2 - box.y1 };
};
export function boxOverlap(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? { w, h, area: w * h } : null;
}

// states: mang actor state (co bbox/faceBox, thieu thi tu decorate).
// opts: {stage:{w,h}, safe:box, minDist:px (mac dinh 0.55*h trung binh cap), nodes:[{id,box}], props:[{id,box}], facePad}
export function checkBlocking(states, opts = {}) {
  const list = states.map((s) => (s.bbox && s.faceBox ? s : decorateState({ ...s })));
  const safe = opts.safe || safeZoneFor(opts.stage?.w ?? 1920, opts.stage?.h ?? 1080);
  const violations = [];
  for (const s of list) {
    const b = s.bbox, sides = [];
    if (b.x < safe.x) sides.push('left');
    if (b.x + b.w > safe.x + safe.w) sides.push('right');
    if (b.y < safe.y) sides.push('top');
    if (b.y + b.h > safe.y + safe.h) sides.push('bottom');
    if (sides.length) violations.push({ type: 'out_of_safe', a: s.id, sides, bbox: b, safe });
  }
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const A = list[i], B = list[j];
      const dist = Math.hypot(A.x - B.x, A.y - B.y);
      const minDist = opts.minDist ?? 0.55 * ((A.h + B.h) / 2);
      const ov = boxOverlap(A.bbox, B.bbox);
      if (ov) violations.push({ type: 'overlap', a: A.id, b: B.id, overlapArea: ov.area, overlap: ov, distance: dist, minDist });
      else if (dist < minDist) violations.push({ type: 'too_close', a: A.id, b: B.id, distance: dist, minDist });
    }
  }
  const graphics = [...(opts.nodes || []), ...(opts.props || [])];
  const pad = opts.facePad ?? 6;
  for (const s of list) {
    const fb = { x: s.faceBox.x - pad, y: s.faceBox.y - pad, w: s.faceBox.w + 2 * pad, h: s.faceBox.h + 2 * pad };
    for (const gnode of graphics) {
      const ov = boxOverlap(fb, normBox(gnode));
      if (ov) violations.push({ type: 'graphic_over_face', a: s.id, b: gnode.id || gnode.kind || 'graphic', overlapArea: ov.area, overlap: ov, faceBox: s.faceBox });
    }
  }
  return { ok: violations.length === 0, violations, safe, count: list.length };
}

// Day cac actor ra xa nhau theo truc x toi minDist, kep trong safe zone. Khong sua state goc.
export function separateActors(states, opts = {}) {
  const safe = opts.safe || safeZoneFor(opts.stage?.w ?? 1920, opts.stage?.h ?? 1080);
  const out = states.map((s) => ({ ...s }));
  const iterations = opts.iterations ?? 24;
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const A = out[i], B = out[j];
        const minDist = opts.minDist ?? 0.55 * ((A.h + B.h) / 2);
        let dx = B.x - A.x;
        if (Math.abs(dx) < minDist && Math.abs(A.y - B.y) < 0.5 * Math.min(A.h, B.h)) {
          if (dx === 0) dx = 1;
          const push = ((minDist - Math.abs(dx)) / 2) * Math.sign(dx);
          A.x -= push; B.x += push; moved = true;
        }
      }
    }
    for (const s of out) {
      const halfW = GEOMETRY.bodyHalfW * (s.h / 100);
      s.x = clamp(s.x, safe.x + halfW, safe.x + safe.w - halfW);
    }
    if (!moved) break;
  }
  return out.map((s) => decorateState(s));
}
