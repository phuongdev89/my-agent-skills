// actor-actions.js — thu vien hanh dong dien xuat cho pack danhnhan (Skill v2.5 story_action/dialogue_scene).
// Moi action tra ve sampler {name, duration, at(t) -> actorState, measure()} — state du x/y/h/facing/pose/
// armsAng/lean/headTilt/look/talk/face/walkMode/walkPhase + prop grip khi co dao cu.
// Ve bang drawActor(g, state, soldier) tu engine/actor-track.js; dao cu ve tai state.prop.grip.
// Chi import engine/actor-track.js (khong import chara.js vi chara keo '/engine/core.js' tuyet doi,
// khong chay duoc trong Node) nen file nay import duoc ca browser lan Node.
import {
  ActorTrack, PoseTrack, handTarget, decorateState, measureMotion,
  clamp, lerp, EASING, poseArms, blendArms, talkAmountAt,
} from '../../engine/actor-track.js';

const pt = (v, d) => (v === undefined ? d : Array.isArray(v) ? v : [v.x, v.y]);
const sampler = (name, duration, at) => ({
  name, duration, at,
  stateAt: at,
  measure: (opts) => measureMotion({ at, duration }, opts),
  sample: (dt = 1 / 24) => { const o = []; for (let t = 0; t <= duration + 1e-9; t += dt) o.push(at(Math.min(t, duration))); return o; },
});

// State nen dung yen tai (x,y) + PoseTrack; cac action tu the dung chung.
function posedSampler(name, o, poseKeys, post) {
  const dur = o.dur ?? o.duration ?? poseKeys[poseKeys.length - 1].t;
  const poses = new PoseTrack(poseKeys, { blend: o.blend ?? 0.4, seed: o.seed ?? 0, poses: o.poses });
  const [x, y] = pt(o.at ?? o.pos, [o.x ?? 960, o.y ?? 950]);
  return sampler(name, dur, (t) => {
    const p = poses.at(t);
    const state = decorateState({
      id: o.id || name, t, x, y, h: o.h ?? 460, scale: 1,
      facing: o.facing ?? 1, flip: (o.facing ?? 1) < 0, preset: o.preset, seed: o.seed ?? 0,
      pose: p.pose, fromPose: p.fromPose, toPose: p.toPose, armsAng: p.armsAng,
      lean: p.lean, headTilt: p.headTilt, look: p.look, talk: p.talk,
      face: o.face ?? p.face, walkMode: null, walkPhase: 0, run: false, moving: false, speed: 0, distance: 0,
    });
    return post ? post(state, t) : state;
  });
}
// Gan IK mot tay toi grip, ghi state.grip/prop va khoa swing de drawActor khong pha diem cam.
function gripHand(state, grip, { side = 'R', kind, bend } = {}) {
  const ik = handTarget(state, grip, { side, bend });
  state.armsAng = ik.armsAng;
  state.grip = ik.grip;
  state.lockArms = true;
  state.prop = { kind: kind || 'prop', grip: ik.grip, side, reachable: ik.reachable, error: ik.error };
  return decorateState(state);
}

// ---------- di chuyen
export function walk_to(o = {}) {
  const from = pt(o.from, [300, 950]), to = pt(o.to, [1200, 950]);
  const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const dur = o.dur ?? o.duration ?? clamp(dist / (o.speed ?? 340), 0.6, 8);
  const track = new ActorTrack({
    id: o.id || 'walk_to', preset: o.preset, h: o.h ?? 460, seed: o.seed ?? 0, poses: o.poses,
    keys: [
      { t: 0, x: from[0], y: from[1], pose: o.run ? 'run' : 'walk', run: !!o.run, look: 0.75, face: o.face || 'neutral', talk: o.talk ?? 0 },
      { t: dur, x: to[0], y: to[1], pose: o.poseEnd || 'stand', lean: o.leanEnd ?? 0, look: o.lookEnd ?? 0.4, face: o.faceEnd || o.face || 'neutral', talk: o.talkEnd ?? o.talk ?? 0, ease: o.ease || 'inOut', blend: o.blend ?? 0.3, anticipation: 0, overshoot: 0.03 },
    ],
  });
  return sampler('walk_to', dur, (t) => track.at(t));
}

export function enter(o = {}) {
  const stageW = o.stageW ?? 1920;
  const to = pt(o.to, [o.side === 'right' ? stageW * 0.68 : stageW * 0.32, 950]);
  const fromX = o.side === 'right' ? stageW + (o.margin ?? 160) : -(o.margin ?? 160);
  const inner = walk_to({ ...o, from: [fromX, to[1]], to, poseEnd: o.poseEnd || 'present', lookEnd: o.lookEnd ?? 0.2 });
  return sampler('enter', inner.duration, (t) => inner.at(t));
}

// ---------- ngoi doc / viet (tay cam dao cu that bang IK)
export function sit_read(o = {}) {
  const dur = o.dur ?? 4;
  const s = posedSampler('sit_read', { ...o, dur }, [
    { t: 0, pose: 'sit', armsAng: [38, 64, 38, 64], lean: 5, headTilt: 9, look: 0.15, face: o.face || 'calm' },
    { t: dur, pose: 'sit', armsAng: [38, 64, 38, 64], lean: 6, headTilt: 11, look: 0.1, face: o.face || 'calm' },
  ], (state, t) => {
    const u = state.h / 100, f = state.facing;
    // sach truoc nguc-bung; tay phai lat trang theo chu ky (nhac len roi dap xuong mep sach)
    const book = [state.x + f * 17 * u, state.y - 38 * u];
    const cyc = ((t / (o.pageEvery ?? 1.6)) + (o.seed ?? 0) * 0.13) % 1;
    const lift = cyc > 0.78 ? Math.sin(Math.PI * (cyc - 0.78) / 0.22) : 0;
    const gripR = [book[0] + f * (6 - 11 * lift) * u, book[1] - lift * 13 * u];
    gripHand(state, [book[0] - f * 7 * u, book[1] + 1 * u], { side: 'L', kind: 'book' });
    gripHand(state, gripR, { side: 'R', kind: 'book' });
    state.prop = { kind: 'book', grip: book, pageTurn: lift };
    state.grip = gripR;
    return state;
  });
  return s;
}

export function write(o = {}) {
  const dur = o.dur ?? 4;
  const sitting = o.sitting !== false;
  return posedSampler('write', { ...o, dur }, [
    { t: 0, pose: sitting ? 'sit' : 'stand', armsAng: [34, 58, 40, 55], lean: 8, headTilt: 13, look: 0.2, face: o.face || 'determined' },
    { t: dur, pose: sitting ? 'sit' : 'stand', armsAng: [34, 58, 40, 55], lean: 9, headTilt: 14, look: 0.2, face: o.face || 'determined' },
  ], (state, t) => {
    const u = state.h / 100, f = state.facing;
    const paper = pt(o.paper, [state.x + f * 20 * u, state.y - (sitting ? 34 : 40) * u]);
    // but chay doc dong chu: tien ngang roi nhay ve dau dong, nhip doc nho
    const lineT = (t % (o.lineEvery ?? 1.1)) / (o.lineEvery ?? 1.1);
    const pen = [paper[0] + f * lerp(-6, 6, lineT) * u, paper[1] + Math.sin(t * 22) * 0.7 * u + Math.floor(t / (o.lineEvery ?? 1.1)) % 3 * 2.2 * u];
    gripHand(state, [paper[0] - f * 8 * u, paper[1] + 2 * u], { side: 'L', kind: 'paper' });
    gripHand(state, pen, { side: 'R', kind: 'pen' });
    state.prop = { kind: 'pen', grip: pen, paper };
    return state;
  });
}

// ---------- lao dong / tuong tac dao cu lon
export function hammer(o = {}) {
  const dur = o.dur ?? 3.2, period = o.period ?? 0.8;
  return posedSampler('hammer', { ...o, dur }, [
    { t: 0, pose: 'brace', lean: 6, headTilt: 8, look: 0.5, face: o.face || 'determined' },
    { t: dur, pose: 'brace', lean: 6, headTilt: 8, look: 0.5, face: o.face || 'determined' },
  ], (state, t) => {
    const u = state.h / 100, f = state.facing;
    const anvil = pt(o.anvil ?? o.grip, [state.x + f * 24 * u, state.y - 30 * u]);
    const ph = ((t / period) + (o.seed ?? 0) * 0.07) % 1;
    // nhip dap: nang len (anticipation) -> dap xuong nhanh cham de -> nay/settle
    let k; // 0 = cham de, 1 = gio cao nhat
    if (ph < 0.45) k = EASING.out(ph / 0.45);
    else if (ph < 0.58) k = 1 - EASING.in((ph - 0.45) / 0.13);
    else k = Math.max(0, Math.sin((ph - 0.58) / 0.42 * Math.PI) * 0.12 * (1 - (ph - 0.58) / 0.42));
    const grip = [anvil[0] - f * k * 9 * u, anvil[1] - k * 30 * u];
    state.lean = 6 + (1 - k) * 7; state.headTilt = 8 + (1 - k) * 4;
    gripHand(state, [anvil[0] - f * 7 * u, anvil[1] + 1 * u], { side: 'L', kind: 'workpiece' });
    gripHand(state, grip, { side: 'R', kind: 'hammer' });
    state.weapon = o.weapon || 'hammer';
    state.prop = { kind: 'hammer', grip, anvil, strike: ph >= 0.55 && ph < 0.62, phase: ph, raise: k };
    return decorateState(state);
  });
}

export function pull_map(o = {}) {
  const dur = o.dur ?? 3;
  const [x, y] = pt(o.at ?? o.pos, [o.x ?? 700, o.y ?? 950]);
  const grip0 = pt(o.gripFrom, [x + 65, y - 280]);
  const grip1 = pt(o.gripTo, [grip0[0] + (o.pull ?? 180), grip0[1]]);
  // actor buoc theo 80% quang keo de mep ban do luon trong tam voi tay (IK grip khong bi kep)
  const follow = (grip1[0] - grip0[0]) * 0.95;
  const track = new ActorTrack({
    id: o.id || 'pull_map', preset: o.preset, h: o.h ?? 460, seed: o.seed ?? 0, poses: o.poses,
    keys: [
      { t: 0, x, y, pose: 'brace', lean: -2, headTilt: 4, look: 0.7, face: o.face || 'determined' },
      { t: dur * 0.75, x: x + follow, y, pose: 'brace', lean: -3, headTilt: 4, look: 0.7, ease: 'inOut' },
      { t: dur, x: x + follow, y, pose: 'present', lean: 2, look: 0.3, face: o.faceEnd || 'proud', blend: 0.35 },
    ],
  });
  return sampler('pull_map', dur, (t) => {
    const state = track.at(t);
    const k = EASING.inOut(clamp(t / (dur * 0.75)));
    const edge = [lerp(grip0[0], grip1[0], k), lerp(grip0[1], grip1[1], k)];
    const u = state.h / 100;
    gripHand(state, [edge[0], edge[1] - 8 * u], { side: 'R', kind: 'map' });
    gripHand(state, [edge[0] - 22, edge[1] + 8 * u], { side: 'L', kind: 'map' });
    state.prop = { kind: 'map', grip: edge, unroll: k, gripFrom: grip0, gripTo: grip1 };
    state.grip = edge;
    return state;
  });
}

export function point_board(o = {}) {
  const dur = o.dur ?? 3;
  return posedSampler('point_board', { ...o, dur }, [
    { t: 0, pose: 'stand', lean: 0, look: 0.3, face: o.face || 'neutral' },
    { t: Math.min(0.55, dur * 0.3), pose: 'point', lean: 4, headTilt: -3, look: 0.85, talk: o.talk ?? true, face: o.face || 'smile' },
    { t: dur, pose: 'point', lean: 4, headTilt: -3, look: 0.85, talk: o.talk ?? true, face: o.face || 'smile' },
  ], (state, t) => {
    const u = state.h / 100, f = state.facing;
    const target = pt(o.board ?? o.target, [state.x + f * 30 * u, state.y - 72 * u]);
    // go nhe vao diem chi sau khi da gio tay (nhip tap)
    const tap = t > 0.7 ? Math.max(0, Math.sin((t - 0.7) * 6.5)) * 1.6 * u : 0;
    const grip = [target[0] - f * tap, target[1]];
    gripHand(state, grip, { side: o.side || 'R', kind: 'board' });
    state.prop = { kind: 'board', grip, target };
    return state;
  });
}

// ---------- doi thoai / xa hoi
export function debate(o = {}) {
  const dur = o.dur ?? 4.8, beat = o.beat ?? 0.8;
  const keys = [];
  const cycle = [
    { pose: 'present', lean: 5, headTilt: -2, look: 0.8, face: 'determined' },
    { pose: 'point', lean: 8, headTilt: -4, look: 0.9, face: 'angry' },
    { pose: 'shrug', lean: -2, headTilt: 3, look: 0.6, face: 'smug' },
    { pose: 'fist', lean: 6, headTilt: 2, look: 0.85, face: 'shout' },
  ];
  for (let i = 0, t = 0; t <= dur + 1e-9; i++, t = i * beat) {
    keys.push({ t: Math.min(t, dur), ...cycle[i % cycle.length], talk: true, blend: Math.min(0.42, beat * 0.6) });
  }
  const s = posedSampler('debate', { ...o, dur }, keys, (state, t) => {
    // tien-lui theo nhip tranh luan (khong dung yen mot cho nhun)
    const step = Math.sin(t / beat * Math.PI) ;
    state.x += state.facing * step * (o.stepAmp ?? 26);
    state.y -= Math.abs(Math.sin(t / beat * Math.PI * 0.5)) * 4;
    return decorateState(state);
  });
  return s;
}

export function handshake(o = {}) {
  const dur = o.dur ?? 3;
  const from = pt(o.from, [o.x ?? 700, o.y ?? 950]);
  const partner = pt(o.partner, [from[0] + 330, from[1]]);
  const meet = pt(o.meet, [(from[0] + partner[0]) / 2, Math.min(from[1], partner[1]) - (o.h ?? 460) * 0.42]);
  const walkDur = Math.min(o.walkDur ?? dur * 0.42, dur * 0.8);
  const standX = meet[0] - Math.sign(partner[0] - from[0] || 1) * (o.standOff ?? 95);
  const track = new ActorTrack({
    id: o.id || 'handshake', preset: o.preset, h: o.h ?? 460, seed: o.seed ?? 0, poses: o.poses,
    keys: [
      { t: 0, x: from[0], y: from[1], pose: 'walk', look: 0.7, face: o.face || 'smile' },
      { t: walkDur, x: standX, y: from[1], pose: 'hand', lean: 4, look: 0.7, face: o.face || 'smile', blend: 0.3, anticipation: 0 },
      { t: dur, x: standX, y: from[1], pose: 'hand', lean: 4, look: 0.7, face: o.face || 'smile' },
    ],
  });
  return sampler('handshake', dur, (t) => {
    const state = track.at(t);
    const k = EASING.inOut(clamp((t - walkDur * 0.55) / Math.max(0.2, walkDur * 0.6)));
    const pump = t > walkDur ? Math.sin((t - walkDur) * 7) * 7 * clamp((dur - t) / 0.5) : 0;
    const grip = [lerp(state.handR[0], meet[0], k), lerp(state.handR[1], meet[1] + pump, k)];
    gripHand(state, grip, { side: 'R', kind: 'handshake' });
    state.prop = { kind: 'handshake', grip, meet, partner, pump };
    return state;
  });
}
// Hai nguoi bat tay: tay hai ben gap dung mot diem (kiem chung blocking + grip).
export function handshakePair(o = {}) {
  const y = o.y ?? 950, cx = o.cx ?? 960, gap = o.gap ?? 380;
  const meet = [cx, y - (o.h ?? 460) * 0.42];
  const a = handshake({ ...o, id: o.idA || 'A', from: [cx - gap, y], partner: [cx + gap, y], meet, preset: o.presetA });
  const b = handshake({ ...o, id: o.idB || 'B', from: [cx + gap, y], partner: [cx - gap, y], meet, preset: o.presetB, seed: (o.seed ?? 0) + 3 });
  return { name: 'handshake_pair', duration: a.duration, at: (t) => [a.at(t), b.at(t)], a, b };
}

export function crowd_react(o = {}) {
  const dur = o.dur ?? 3, seed = o.seed ?? 0;
  const excite = clamp(o.excitement ?? 0.8, 0, 1.5);
  return posedSampler('crowd_react', { ...o, dur }, [
    { t: 0, pose: 'stand', look: 0.2, face: o.face || 'surprised' },
    { t: Math.min(0.5, dur * 0.25), pose: 'armsUp', lean: -3, headTilt: -6, look: 0.3, face: 'joy', talk: true },
    { t: dur, pose: 'cheer', lean: -2, headTilt: -5, look: 0.3, face: 'laugh', talk: true },
  ], (state, t) => {
    const ph = t * (2.1 + excite) + seed * 1.93;
    const jump = Math.abs(Math.sin(ph * Math.PI * 0.5)) ** 1.4;
    state.y -= jump * 34 * excite;
    state.x += Math.sin(ph * 1.7) * 7;
    // hai tay vay lech pha nhau de dam dong khong dong bo may moc
    state.armsAng = blendArms(state.armsAng, poseArms('armsUp'), 0.55);
    state.armsAng[0] += Math.sin(ph * 3.1) * 16 * excite;
    state.armsAng[2] += Math.sin(ph * 3.1 + 1.4) * 16 * excite;
    state.talk = Math.max(state.talk, talkAmountAt(t, seed) * 0.8);
    return decorateState(state);
  });
}

export function vote_raise(o = {}) {
  const dur = o.dur ?? 3, delay = o.delay ?? 0.5;
  const sitting = !!o.sitting;
  return posedSampler('vote_raise', { ...o, dur }, [
    { t: 0, pose: sitting ? 'sit' : 'stand', lean: 1, headTilt: 2, look: 0.4, face: o.face || 'neutral' },
    { t: delay, pose: sitting ? 'sit' : 'stand', lean: 3, headTilt: 4, look: 0.5, face: o.face || 'determined', blend: 0.25, anticipation: 0.16, overshoot: 0.02 },
    { t: Math.min(dur, delay + 0.75), pose: 'raise', armsAng: sitting ? [30, 60, 162, 8] : undefined, lean: -2, headTilt: -7, look: 0.55, face: 'proud', blend: 0.55, anticipation: 0.14, overshoot: 0.1 },
    { t: dur, pose: 'raise', armsAng: sitting ? [30, 60, 162, 8] : undefined, lean: -2, headTilt: -7, look: 0.55, face: 'proud', talk: o.talk ?? 0 },
  ], (state, t) => {
    if (t > delay + 0.75) state.armsAng[2] += Math.sin(t * 3.2 + (o.seed ?? 0)) * 2.5; // giu tay song, khong cung
    return decorateState(state);
  });
}

export const ACTIONS = {
  walk_to, enter, sit_read, write, hammer, pull_map, point_board, debate, handshake, crowd_react, vote_raise,
};
export const ACTION_NAMES = Object.keys(ACTIONS);
export function actionState(name, opts, t) {
  const fn = ACTIONS[name];
  if (!fn) throw new Error(`actionState: khong co action "${name}" (co: ${ACTION_NAMES.join(', ')})`);
  return fn(opts).at(t);
}
