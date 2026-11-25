// nguoi.js — nhan vat "nbvn": dau cau den bong TO (chibi), vien sang kem quanh than, mat trang, ao hoodie mau, tay chan que den, ban tay tron.
// nguoi(g, x, y, h, o): x,y = diem cham dat giua 2 chan, h = chieu cao (px logic) tu chan toi dinh dau.
// o: who (ten trong CAST) | outfit {ao, mau, toc, kinh, non, mu, kid}, pose, face, look (-1..1 mat nhin trai/phai), lookY, facing (1|-1),
//    t (giay, de tho/chop mat), walk (toc do) | run, hold (vat cam tay), ghost (tang hinh: chi con vien), alpha, rim (false tat vien), noShadow, tears, sweat, blush, mouth
import { E, clamp, lerp, ease, noise, alpha, shade, mix, radGrad } from '/engine/core.js';
import { PAL, oval, line, rrect } from './ink.js';

// ---------- dan nhan vat co dinh (mau do khong doi trong ca kenh)
export const CAST = {
  ban:      { ao: 'hoodie', mau: '#2f5fe0' },                        // "ban" (nam chinh) hoodie xanh duong dam — mau nhan dien kenh
  banxu:    { ao: 'hoodie', mau: '#2f5fe0', toc: 'xu' },
  crush:    { ao: 'hoodie', mau: '#f2b230', toc: 'duoi', buoc: '#f2b230' },   // nu chinh hoodie vang, toc duoi ngua cao
  bangai:   { ao: 'hoodie', mau: '#8b5cf6', toc: 'dai' },             // ban gai thu 2 (tim)
  banthan:  { ao: 'hoodie', mau: '#e8732f', toc: 'xu' },              // ban than (cam)
  me:       { ao: 'cardigan', mau: '#c98fa6', toc: 'bui' },
  ba:       { ao: 'somi', mau: '#7f8fa8', toc: 'ngan' },
  ong:      { ao: 'cardigan', mau: '#8a7f70', kinh: true, toc: 'hoi' },
  ba_ngoai: { ao: 'cardigan', mau: '#8e6f8a', toc: 'bui', kinh: true },
  em:       { ao: 'hoodie', mau: '#3fb6a8', kid: true },
  emgai:    { ao: 'hoodie', mau: '#ef7fa0', kid: true, toc: 'bim' },
  thay:     { ao: 'somi', mau: '#e9e6df', kinh: true, toc: 'ngan' },
  cogiao:   { ao: 'aodai', mau: '#b8c9dc', toc: 'bui', kinh: true },
  bacsi:    { ao: 'blouse', mau: '#f1efe9', kinh: true },
  baoho:    { ao: 'blouse', mau: '#e8e2cf', quan: '#e8e2cf' },          // do bao ho trang
  congan:   { ao: 'somi', mau: '#6f8a5a', non: 'kepi' },
  kexau:    { ao: 'hoodie', mau: '#3c3d48', non: 'luoitrai', nonMau: '#26262e' },
  nguoila:  { ao: 'hoodie', mau: '#8f9aa6' },
  qua1:     { ao: 'hoodie', mau: '#6d6a7e' }, qua2: { ao: 'hoodie', mau: '#5f6f86' }, qua3: { ao: 'hoodie', mau: '#7e6a78' }, qua4: { ao: 'hoodie', mau: '#5f7a6c' },
};

// ---------- tu the. Don vi = R (ban kinh dau). Goc = giua mep duoi ao (hong). y duong = xuong. x duong = huong nhin (facing).
// a1 = tay phia truoc (+x), a2 = tay phia sau (-x): [khuyuX, khuyuY, tayX, tayY]. l1/l2 = chan: [goiX, goiY, banchanX, banchanY]
const L0 = { l1: [0.24, 0.55, 0.28, 1.1], l2: [-0.24, 0.55, -0.28, 1.1] };
const sym = (e, h) => ({ a1: [e[0], e[1], h[0], h[1]], a2: [-e[0], e[1], -h[0], h[1]] });
export const POSES = {
  stand:   { ...sym([0.66, -0.52], [0.66, -0.08]), ...L0 },
  relax:   { ...sym([0.62, -0.5], [0.52, -0.06]), l1: [0.3, 0.55, 0.4, 1.1], l2: [-0.3, 0.55, -0.4, 1.1] },
  wave:    { a1: [1.0, -1.25, 1.12, -1.85], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 },
  point:   { a1: [1.05, -0.95, 1.6, -1.05], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 },
  pointUp: { a1: [0.95, -1.35, 1.05, -1.95], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 },
  cheer:   { ...sym([0.95, -1.35], [1.1, -1.95]), l1: [0.3, 0.5, 0.36, 1.1], l2: [-0.3, 0.5, -0.36, 1.1] },
  hold:    { ...sym([0.72, -0.5], [0.34, -0.62]), ...L0 },                 // cam vat truoc nguc
  holdUp:  { a1: [0.85, -1.05], a2: [0, 0] , ...L0 },
  think:   { a1: [0.78, -0.62, 0.3, -1.2], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 },
  shrug:   { ...sym([0.95, -0.72], [1.15, -1.12]), ...L0 },
  hips:    { ...sym([1.02, -0.62], [0.58, -0.22]), l1: [0.32, 0.55, 0.42, 1.1], l2: [-0.32, 0.55, -0.42, 1.1] },
  head:    { ...sym([1.05, -1.35], [0.62, -1.95]), ...L0 },                // om dau
  faceH:   { ...sym([0.8, -0.82], [0.38, -1.45]), ...L0 },                 // tay che mat
  clap:    { ...sym([0.78, -0.72], [0.08, -0.95]), ...L0 },                // vo tay
  push:    { ...sym([0.95, -0.72], [1.35, -0.72]), l1: [0.36, 0.5, 0.52, 1.1], l2: [-0.3, 0.6, -0.5, 1.1], lean: 0.18 },
  reach:   { a1: [1.05, -1.15, 1.6, -1.45], a2: [-0.66, -0.52, -0.7, -0.1], ...L0 },
  sad:     { ...sym([0.55, -0.45], [0.36, -0.02]), ...L0, droop: 0.12 },
  crouch:  { ...sym([0.8, -0.3], [0.62, 0.15]), l1: [0.55, 0.15, 0.4, 0.62], l2: [-0.5, 0.15, -0.4, 0.62], sink: 0.48 },
  sit:     { ...sym([0.7, -0.45], [0.75, -0.02]), l1: [0.7, 0.02, 0.72, 0.62], l2: [0.48, 0.02, 0.5, 0.62], sink: 0.48 },
  jump:    { ...sym([1.0, -1.25], [1.1, -1.85]), l1: [0.4, 0.35, 0.3, 0.8], l2: [-0.4, 0.35, -0.3, 0.8], sink: -0.35 },
  breath:  { ...sym([0.66, -0.55], [0.5, -0.2]), ...L0, puff: 1 },          // nin tho: ma phong
  lie:     { ...sym([0.66, -0.52], [0.66, -0.08]), ...L0, lie: true },
  phone:   { a1: [0.62, -0.5, 0.36, -0.85], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 },
};
POSES.holdUp = { a1: [0.85, -1.1, 0.9, -1.7], a2: [-0.66, -0.52, -0.66, -0.08], ...L0 };
const asPose = (p) => (typeof p === 'string' ? (POSES[p] || POSES.stand) : p || POSES.stand);
const lerpArr = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export function blendPose(a, b, k) { a = asPose(a); b = asPose(b); return { ...b, a1: lerpArr(a.a1, b.a1, k), a2: lerpArr(a.a2, b.a2, k), l1: lerpArr(a.l1, b.l1, k), l2: lerpArr(a.l2, b.l2, k), lean: lerp(a.lean || 0, b.lean || 0, k), sink: lerp(a.sink || 0, b.sink || 0, k), droop: lerp(a.droop || 0, b.droop || 0, k), puff: lerp(a.puff || 0, b.puff || 0, k), lie: k > 0.5 ? b.lie : a.lie }; }
// poseAt: [[giay, 'pose'], ...] chuyen mem 0.25s
export function poseAt(lt, list, def = 'stand', blend = 0.25) {
  if (!list || !list.length) return asPose(def);
  let cur = asPose(def);
  for (const [ti, p] of list) if (lt >= ti) cur = blendPose(cur, p, ease.inOut(clamp((lt - ti) / blend)));
  return cur;
}
function walkPose(ph, run) {
  const s = Math.sin(ph), A = run ? 1.5 : 1;
  const leg = (sg) => { const sw = s * sg * 0.32 * A, lift = Math.max(0, Math.sin(ph + (sg > 0 ? 0 : Math.PI))) * 0.22 * A; return [sw * 0.6 + 0.12 * sg * 0.3, 0.55 - lift, sw, 1.1 - lift * 0.9]; };
  const arm = (sg) => { const sw = -s * sg * 0.35 * A; return [0.62 * sg + sw * 0.4, -0.55, 0.6 * sg + sw, -0.1 - Math.abs(sw) * 0.3]; };
  return { a1: arm(1), a2: arm(-1), l1: leg(1), l2: leg(-1), lean: run ? 0.16 : 0.04, bounce: Math.abs(Math.cos(ph)) * (run ? 0.12 : 0.05) };
}

// mat kieu "Giao Su But": mat tron trang co con nguoi + cham sang, long may trang nho, mieng hong nho, ma hong.
// face: thuong | to | vui | cuoi | nheo | lim | buon | gian | soc | so | nham | khoc | nghi | tuTin | ngac | met | yeu | sao | chet | lo | nguong
const FACES = {
  thuong: { e: 'pupil', b: 'flat' }, to: { e: 'pupil', big: 1.12, b: 'up' }, vui: { e: 'arc', b: 'up', m: 'smile' }, cuoi: { e: 'arc', b: 'up', m: 'open' },
  nheo: { e: 'squeeze', b: 'flat', m: 'w' }, lim: { e: 'lid', b: 'flat', m: 'flat' }, buon: { e: 'pupil', b: 'sad', m: 'frown', look: [0, 0.35] }, gian: { e: 'pupil', b: 'angry', m: 'flat' },
  soc: { e: 'pupil', big: 1.3, small: 0.55, b: 'high', m: 'o' }, so: { e: 'pupil', big: 1.2, small: 0.6, b: 'sad', m: 'wavy', sweat: true }, nham: { e: 'closed', b: 'flat', m: 'small' },
  khoc: { e: 'closed', b: 'sad', tears: true, m: 'frown' }, nghi: { e: 'pupil', b: 'tilt', look: [0.5, -0.6], m: 'small' }, tuTin: { e: 'lid', b: 'angry', m: 'smirk' },
  ngac: { e: 'pupil', big: 1.3, small: 0.6, b: 'high', m: 'open' }, met: { e: 'lid', b: 'sad', m: 'flat' }, yeu: { e: 'heart', b: 'up', m: 'smile' }, sao: { e: 'star', b: 'up', m: 'open' }, chet: { e: 'x', m: 'flat' },
  lo: { e: 'pupil', b: 'sad', m: 'wavy', sweat: true }, nguong: { e: 'pupil', b: 'sad', m: 'small', look: [0.3, 0.45], blush: 1 },
};
export const FACE_LIST = Object.keys(FACES);
export function face(g, cx, cy, R, o = {}) {
  const F = FACES[o.face] || FACES.thuong, W = o.eyeColor || '#fbfaf7', PINK = '#ff8fa3';
  const lx = F.look ? F.look[0] : (o.look ?? 0), ly = o.lookY ?? (F.look ? F.look[1] : 0);
  const sp = R * 0.34, ex0 = cx + lx * R * 0.2, ey = cy + R * 0.08 + ly * R * 0.06, big = F.big || 1;
  const er = R * 0.2 * big, blink = o.blink && ['pupil', 'lid'].includes(F.e);
  g.save(); g.fillStyle = W; g.strokeStyle = W; g.lineCap = 'round'; g.lineJoin = 'round';
  // ma hong (luon co, nhe)
  const bl = (F.blush ?? 0.55) * (o.blush ? 1.6 : 1);
  [-1, 1].forEach((s) => oval(g, ex0 + s * sp * 1.18, ey + R * 0.3, R * 0.12, R * 0.07, alpha(PINK, 0.38 * bl)));
  [-1, 1].forEach((side) => {
    const x = ex0 + side * sp;
    if (blink || F.e === 'closed') { g.lineWidth = R * 0.06; g.beginPath(); g.moveTo(x - er * 0.9, ey + er * 0.1); g.quadraticCurveTo(x, ey + er * 0.6, x + er * 0.9, ey + er * 0.1); g.stroke(); }
    else switch (F.e) {
      case 'pupil': case 'lid': {
        oval(g, x, ey, er, er * 1.05, W);
        const pr = er * 0.62 * (F.small || 1), px = x + clamp(lx, -1, 1) * er * 0.32, py = ey + clamp(ly, -1, 1) * er * 0.3 + er * 0.06;
        oval(g, px, py, pr, pr, '#121218');
        oval(g, px - pr * 0.38, py - pr * 0.4, pr * 0.36, pr * 0.36, '#ffffff'); oval(g, px + pr * 0.35, py + pr * 0.35, pr * 0.15, pr * 0.15, '#ffffff');
        if (F.e === 'lid') { g.save(); g.fillStyle = '#0d0d12'; g.fillRect(x - er * 1.2, ey - er * 1.3, er * 2.4, er * 1.15); g.restore(); line(g, [[x - er * 1.05, ey - er * 0.15], [x + er * 1.05, ey - er * 0.15]], R * 0.04, W); }
        break; }
      case 'arc': g.lineWidth = R * 0.065; g.beginPath(); g.arc(x, ey + er * 0.55, er * 0.95, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); break;
      case 'squeeze': g.lineWidth = R * 0.065; g.beginPath(); g.moveTo(x + side * er * 0.8, ey - er * 0.7); g.lineTo(x - side * er * 0.7, ey); g.lineTo(x + side * er * 0.8, ey + er * 0.7); g.stroke(); break;
      case 'heart': { const s = er * 1.05; g.fillStyle = '#ff5a7a'; g.beginPath(); g.moveTo(x, ey + s); g.bezierCurveTo(x - s * 1.6, ey - s * 0.2, x - s * 0.6, ey - s * 1.3, x, ey - s * 0.4); g.bezierCurveTo(x + s * 0.6, ey - s * 1.3, x + s * 1.6, ey - s * 0.2, x, ey + s); g.fill(); g.fillStyle = W; break; }
      case 'star': oval(g, x, ey, er, er, W); star(g, x, ey, er * 0.75, '#ffc83d'); break;
      case 'x': g.lineWidth = R * 0.055; g.beginPath(); g.moveTo(x - er * 0.7, ey - er * 0.7); g.lineTo(x + er * 0.7, ey + er * 0.7); g.moveTo(x + er * 0.7, ey - er * 0.7); g.lineTo(x - er * 0.7, ey + er * 0.7); g.stroke(); break;
    }
    // long may
    const b = F.b; if (b && !(o.noBrow)) {
      const by = ey - er * 1.55 - (b === 'high' ? er * 0.35 : 0), w = er * 0.85; let a1 = 0, a2 = 0; // a: do cao dau trong (gan mui) / ngoai
      if (b === 'up') { a1 = -0.1; a2 = -0.1; } if (b === 'sad') { a1 = -0.45; a2 = 0.2; } if (b === 'angry') { a1 = 0.45; a2 = -0.25; } if (b === 'tilt') { a1 = side > 0 ? -0.3 : 0.1; a2 = side > 0 ? 0.1 : -0.1; }
      const xin = x - side * w * 0.9, xout = x + side * w * 0.9;
      line(g, [[xin, by + a1 * er], [x, by - er * 0.12 + (a1 + a2) * er * 0.4], [xout, by + a2 * er]], R * 0.045, W);
    }
  });
  // mieng nho mau hong
  const m = o.mouth || F.m, mx = ex0, my = ey + R * 0.42; g.lineWidth = R * 0.04; g.strokeStyle = PINK; g.fillStyle = PINK;
  if (o.talk > 0.05) { oval(g, mx, my, R * 0.075, R * (0.025 + 0.07 * o.talk), '#e8607a'); }
  else if (m === 'smile') { g.beginPath(); g.moveTo(mx - R * 0.09, my - R * 0.02); g.quadraticCurveTo(mx, my + R * 0.08, mx + R * 0.09, my - R * 0.02); g.stroke(); }
  else if (m === 'open') { g.beginPath(); g.moveTo(mx - R * 0.1, my - R * 0.03); g.quadraticCurveTo(mx, my + R * 0.16, mx + R * 0.1, my - R * 0.03); g.closePath(); g.fillStyle = '#e8607a'; g.fill(); }
  else if (m === 'o') oval(g, mx, my + R * 0.01, R * 0.05, R * 0.065, '#e8607a');
  else if (m === 'flat' || m === 'small') line(g, [[mx - R * (m === 'small' ? 0.04 : 0.07), my], [mx + R * (m === 'small' ? 0.04 : 0.07), my]], R * 0.04, PINK);
  else if (m === 'frown') { g.beginPath(); g.moveTo(mx - R * 0.08, my + R * 0.04); g.quadraticCurveTo(mx, my - R * 0.04, mx + R * 0.08, my + R * 0.04); g.stroke(); }
  else if (m === 'smirk') { g.beginPath(); g.moveTo(mx - R * 0.07, my + R * 0.01); g.quadraticCurveTo(mx + R * 0.03, my + R * 0.04, mx + R * 0.1, my - R * 0.04); g.stroke(); }
  else if (m === 'w') { g.beginPath(); g.moveTo(mx - R * 0.09, my - R * 0.01); g.quadraticCurveTo(mx - R * 0.045, my + R * 0.06, mx, my); g.quadraticCurveTo(mx + R * 0.045, my + R * 0.06, mx + R * 0.09, my - R * 0.01); g.stroke(); }
  else if (m === 'wavy') { g.beginPath(); g.moveTo(mx - R * 0.1, my); for (let i = 1; i <= 4; i++) g.lineTo(mx - R * 0.1 + i * R * 0.05, my + (i % 2 ? -1 : 1) * R * 0.025); g.stroke(); }
  if (F.tears || o.tears) [-1, 1].forEach((s) => oval(g, ex0 + s * sp, ey + R * 0.3 + ((o.t || 0) * 0.4 % 0.3) * R, R * 0.045, R * 0.08, alpha('#9fd3ff', 0.95)));
  if (F.sweat || o.sweat) { g.fillStyle = alpha('#9fd8ff', 0.95); g.beginPath(); const sx = cx + R * 0.66, sy = cy - R * 0.42; g.moveTo(sx, sy - R * 0.16); g.quadraticCurveTo(sx + R * 0.11, sy + R * 0.02, sx, sy + R * 0.06); g.quadraticCurveTo(sx - R * 0.11, sy + R * 0.02, sx, sy - R * 0.16); g.fill(); }
  g.restore();
}

export function star(g, x, y, r, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c; g.fill(); }

// ---------- ve
export let LEGK = 1.85; export function setLeg(v) { LEGK = v; }
let _gc = null;
function ghostCanvas() { if (!_gc || _gc.width !== Math.round(E.W * E.PX)) { _gc = document.createElement('canvas'); _gc.width = Math.round(E.W * E.PX); _gc.height = Math.round(E.H * E.PX); } return _gc; }
export function nguoi(g, x, y, h, o = {}) {
  const out = { ...(CAST[o.who] || CAST.ban), ...(o.outfit || {}) };
  if (out.kid) h *= 0.74;
  const LEG = o.leg ?? LEGK, R = h / (4.25 + 0.95 * (LEG - 1)), t = o.t || 0, f = o.facing ?? 1; o = { ...o, _leg: LEG };
  let P = asPose(o.pose);
  if (o.walk || o.run) P = { ...walkPose(t * Math.PI * 2 * (o.run ? 1.6 : 1.0) * (o.run || o.walk || 1), !!o.run), droop: 0 };
  const lie = P.lie;
  const info = { head: [x, y - h + R], R, x, y };
  if (o.ghost) { // tang hinh: chi con vien trang mo
    const gc = ghostCanvas(), q = gc.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, gc.width, gc.height);
    q.setTransform(g.getTransform());
    drawBody(q, x, y, R, P, out, { ...o, rim: false, noShadow: true, flat: '#ffffff', grow: R * 0.07 }, f, t, lie);
    q.globalCompositeOperation = 'destination-out'; drawBody(q, x, y, R, P, out, { ...o, rim: false, noShadow: true, flat: '#000' }, f, t, lie); q.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= (o.alpha ?? 1) * (typeof o.ghost === 'number' ? o.ghost : 0.75); g.drawImage(gc, 0, 0); g.restore();
    if (o.ghostFace !== false) { const hy = y - (lie ? R : (1.1 + (P.sink ? -P.sink : 0)) * R) - (lie ? 0 : 1.85 * R); g.save(); g.globalAlpha *= 0.55 * (o.alpha ?? 1); face(g, x + (lie ? -1.85 * R * f : 0), lie ? y - R : y - 0.95 * R - 2.3 * R, R, { face: o.face, look: o.look ?? 0.25 * f, blink: false, eyeColor: '#ffffff' }); g.restore(); }
    return info;
  }
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  drawBody(g, x, y, R, P, out, o, f, t, lie);
  g.restore();
  // vi tri dau that (cho bong thoai / hieu ung)
  const bounce = (P.bounce || 0) * R, sink = (P.sink || 0) * R;
  info.head = lie ? [x - 1.9 * R * f, y - R * 0.95] : [x + (P.lean || 0) * R * 1.4 * f, y - 0.95 * R * LEG + sink - bounce - 2.3 * R];
  return info;
}

function drawBody(g, x, y, R, P, out, o, f, t, lie) {
  const flat = o.flat, rimOn = o.rim !== false && !flat, grow = o.grow || 0;
  const rimW = Math.max(2, R * 0.075), RC = o.rimColor || RIM.color, LEG = o._leg || LEGK, rs = o.rimSide ?? RIM.side;
  const bounce = (P.bounce || 0) * R, sink = (P.sink || 0) * R, lean = P.lean || 0, droop = P.droop || 0;
  const breath = Math.sin(t * 2.3 + (o.seed || 0)) * R * 0.018;
  if (!o.noShadow && !flat) { g.save(); g.fillStyle = 'rgba(40,25,30,0.22)'; g.beginPath(); g.ellipse(x, y + R * 0.04, R * (lie ? 2.6 : 1.05), R * 0.16, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.save(); g.translate(x, y);
  if (lie) { g.translate(0, -R * 0.6); g.rotate(-Math.PI / 2 * f); g.translate(0, R * 0.2); }
  g.scale(f, 1);
  // he: goc hong = (0, -1.1R + sink - bounce)
  const hipY = -0.95 * R * LEG + sink - bounce, X = (v) => v * R, Y = (v) => hipY + v * R, YA = (v) => hipY + v * R * 1.4, YL = (v) => hipY + v * R * 0.86 * LEG;
  const col = (c) => flat || c, ink = flat || PAL.ink, legW = R * 0.2 + grow * 2, armW = R * 0.15 + grow * 2, PANT = flat || out.quan || '#25263a';
  const lean0 = lean * R * 1.4;
  const shoulder1 = [X(0.46) + lean0 * 0.8, YA(-0.98) + breath], shoulder2 = [X(-0.46) + lean0 * 0.8, YA(-0.98) + breath];
  const headC = [lean0, YA(-1.0) - 0.9 * R + breath * 1.5 + droop * R], hr = R * 0.86 + grow;
  const legs = (rim) => { for (const L of [P.l2, P.l1]) { const hip = [X(L === P.l1 ? 0.22 : -0.22), Y(0)], k = [X(L[0]), YL(L[1])], ft = [X(L[2]), YL(L[3])]; const w = legW, c = rim ? RC : PANT; line(g, [hip, k, ft], w, c); oval(g, ft[0] + R * 0.1, ft[1] - R * 0.04, R * 0.22 + grow, R * 0.1 + grow, rim ? RC : (flat || out.giay || '#ecebf2')); if (!rim && !flat) oval(g, ft[0] + R * 0.1, ft[1] + R * 0.02, R * 0.22, R * 0.035, 'rgba(0,0,0,0.25)'); } };
  const ao = out.ao || 'hoodie', mau = out.mau || PAL.cam;
  const torso = (rim) => {
    const e = 0, c = rim ? RC : col(ao === 'blouse' ? '#f1efe9' : mau);
    const top = YA(-1.1) + breath, bot = Y(0.16), wT = R * 0.5 + grow, wB = R * 0.56 + grow, longC = ao === 'blouse' || ao === 'aodai' ? R * 0.42 : 0;
    g.beginPath(); g.moveTo(lean0 * 0.85 - wT, top - e); g.lineTo(lean0 * 0.85 + wT, top - e); g.quadraticCurveTo(lean0 * 0.4 + wB + R * 0.06, (top + bot) / 2, wB, bot + e + longC); g.lineTo(-wB, bot + e + longC); g.quadraticCurveTo(lean0 * 0.4 - wB - R * 0.06, (top + bot) / 2, lean0 * 0.85 - wT, top - e); g.closePath(); g.fillStyle = c; g.fill();
    if (!rim && !flat) {
      // bong toi duoi ao + duong may
      g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(-wB * 1.2, bot - R * 0.18, wB * 2.4, R * 0.5); g.restore();
      if (ao === 'hoodie') { g.fillStyle = shade(mau, -0.18); g.beginPath(); g.ellipse(lean0 * 0.85 - R * 0.28, top + R * 0.05, R * 0.34, R * 0.22, -0.3, 0, Math.PI * 2); g.fill(); rrect(g, -wB * 0.55, bot - R * 0.62, wB * 1.1, R * 0.3, R * 0.08, shade(mau, -0.1)); line(g, [[lean0 * 0.85 - R * 0.13, top + R * 0.12], [lean0 * 0.75 - R * 0.12, top + R * 0.5]], R * 0.045, '#fbf6ee'); line(g, [[lean0 * 0.85 + R * 0.13, top + R * 0.12], [lean0 * 0.75 + R * 0.12, top + R * 0.42]], R * 0.045, '#fbf6ee'); line(g, [[-wB * 0.6, bot - R * 0.2], [wB * 0.6, bot - R * 0.2]], R * 0.03, shade(mau, -0.12)); }
      if (ao === 'cardigan') { line(g, [[lean0 * 0.85, top + R * 0.05], [0, bot]], R * 0.04, shade(mau, -0.25)); for (let i = 0; i < 3; i++) oval(g, lean0 * 0.6 + R * 0.08, top + R * (0.3 + i * 0.25), R * 0.035, R * 0.035, '#f1e6d2'); }
      if (ao === 'somi') { g.fillStyle = shade(mau, -0.12); g.beginPath(); g.moveTo(lean0 * 0.85 - R * 0.2, top); g.lineTo(lean0 * 0.85, top + R * 0.22); g.lineTo(lean0 * 0.85 + R * 0.2, top); g.fill(); line(g, [[lean0 * 0.85, top + R * 0.22], [0, bot]], R * 0.025, shade(mau, -0.2)); }
      if (ao === 'blouse') { line(g, [[lean0 * 0.85, top + R * 0.05], [0, bot + longC]], R * 0.04, '#cfcac0'); rrect(g, R * 0.12, top + R * 0.35, R * 0.22, R * 0.18, R * 0.04, '#cfd8e2'); }
      if (ao === 'aodai') { line(g, [[lean0 * 0.85 - R * 0.05, top + R * 0.05], [lean0 * 0.85 + R * 0.25, top + R * 0.3]], R * 0.04, shade(mau, -0.2)); }
    }
  };
  const arms = (rim) => {
    for (const [A, sh] of [[P.a2, shoulder2], [P.a1, shoulder1]]) {
      const el = [X(A[0] * 1.08) + lean0 * 0.5, YA(A[1])], hd = [X(A[2] * 1.08) + lean0 * 0.4, YA(A[3])];
      const sleeveC = rim ? RC : col(ao === 'blouse' ? '#f1efe9' : mau), w = armW;
      const cuff = [lerp(el[0], hd[0], 0.72), lerp(el[1], hd[1], 0.72)];
      line(g, [sh, el, cuff], w * 1.55, sleeveC);
      line(g, [cuff, hd], w * 0.75, rim ? RC : ink);
      oval(g, hd[0], hd[1], R * 0.17 + grow, R * 0.17 + grow, rim ? RC : ink);
    }
  };
  const headShape = (rim) => {
    const e = 0;
    if (!rim) hairBack(g, headC, hr, out, ink, t, f);
    if (rim) hairBack(g, headC, hr, out, RC, t, f);
    if (!rim && out.toc === 'bui') oval(g, headC[0] - R * 0.05, headC[1] - hr * 0.98, R * 0.3, R * 0.26, ink);
    if (false && out.toc === 'duoi') line(g, [[headC[0] - hr * 0.85, headC[1] - hr * 0.3], [headC[0] - hr * 1.25, headC[1] + hr * 0.25], [headC[0] - hr * 1.1, headC[1] + hr * 0.65]], R * 0.3, ink);
    if (rim && out.toc === 'bui') oval(g, headC[0] - R * 0.05, headC[1] - hr * 0.98, R * 0.3 + e, R * 0.26 + e, RC);
    oval(g, headC[0], headC[1], hr + e, hr + e, rim ? RC : ink);
    if (!rim && !flat) { // bong (glossy)
      g.save(); g.beginPath(); g.arc(headC[0], headC[1], hr, 0, Math.PI * 2); g.clip();
      g.fillStyle = radGrad(g, headC[0] - hr * 0.35, headC[1] - hr * 0.45, hr * 0.05, hr * 1.25, [[0, 'rgba(255,255,255,0.16)'], [0.45, 'rgba(255,255,255,0.04)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(headC[0] - hr, headC[1] - hr, hr * 2, hr * 2);
      g.globalAlpha = 0.5; g.strokeStyle = '#ffffff'; g.lineWidth = hr * 0.045; g.lineCap = 'round'; g.beginPath(); g.arc(headC[0], headC[1], hr * 0.78, Math.PI * 1.18, Math.PI * 1.42); g.stroke(); g.globalAlpha = 0.25; g.beginPath(); g.arc(headC[0], headC[1], hr * 0.78, Math.PI * 1.47, Math.PI * 1.53); g.stroke(); g.restore();
    }
    if (!rim && out.toc === 'xu') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.32, r0 = hr * 0.92; const bx = headC[0] + Math.cos(a) * r0, by = headC[1] + Math.sin(a) * r0; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * R * 0.25 + R * 0.06, by + Math.sin(a) * R * 0.25, bx + Math.cos(a - 0.4) * R * 0.38, by + Math.sin(a - 0.4) * R * 0.42); g.lineWidth = R * 0.045; g.strokeStyle = ink; g.lineCap = 'round'; g.stroke(); } }
    if (!rim && out.toc === 'hoi') { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.35, bx = headC[0] + Math.cos(a) * hr, by = headC[1] + Math.sin(a) * hr; line(g, [[bx, by], [bx + R * 0.05, by - R * 0.16]], R * 0.03, ink); } }
  };
  const hat = (rim) => {
    if (!out.non) return; const e = rim ? rimW : 0, c = rim ? RC : col(out.nonMau || '#e9c25a');
    if (out.non === 'luoitrai') { g.beginPath(); g.arc(headC[0], headC[1] - hr * 0.2, hr * 1.0 + e, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillStyle = c; g.fill(); oval(g, headC[0] + hr * 0.75, headC[1] - hr * 0.28, hr * 0.62 + e, hr * 0.13 + e, rim ? RC : col(shade(out.nonMau || '#e9c25a', -0.2))); }
    if (out.non === 'nonla') { g.beginPath(); g.moveTo(headC[0] - hr * 1.7 - e, headC[1] - hr * 0.35 + e); g.lineTo(headC[0], headC[1] - hr * 1.65 - e); g.lineTo(headC[0] + hr * 1.7 + e, headC[1] - hr * 0.35 + e); g.closePath(); g.fillStyle = rim ? RC : col('#e8d29a'); g.fill(); }
    if (out.non === 'kepi') { rrect(g, headC[0] - hr * 0.85 - e, headC[1] - hr * 1.15 - e, hr * 1.7 + e * 2, hr * 0.62 + e * 2, hr * 0.15, rim ? RC : col('#5f7a4d')); oval(g, headC[0] + hr * 0.6, headC[1] - hr * 0.52, hr * 0.55 + e, hr * 0.12 + e, rim ? RC : col('#3e5233')); if (!rim) star(g, headC[0], headC[1] - hr * 0.85, hr * 0.14, '#ffd34d'); }
  };
  // vien sang (ve to hon phia sau)
  if (rimOn) { g.save(); g.translate(rs * f * rimW * 1.25, -rimW * 0.55); legs(true); torso(true); arms(true); headShape(true); hat(true); g.restore(); }
  legs(false); torso(false);
  if (o.hold && !flat) holdProp(g, o.hold, P, (v) => X(v * 1.08), YA, lean0, R, t);
  arms(false); headShape(false); hat(false);
  // mat
  if (!flat && !o.noFace) {
    g.save(); g.translate(headC[0], headC[1]); g.scale(f, 1); // lat lai de mat khong bi nguoc
    const lk = (o.look ?? 0.25 * f);
    const blink = o.blinkOff ? false : ((t + (o.seed || 0) * 0.7) % 3.4) > 3.27;
    face(g, 0, 0, hr, { face: o.face, look: lk, lookY: o.lookY, blink, talk: o.talk, tears: o.tears, sweat: o.sweat, blush: o.blush, mouth: o.mouth, t });
    if (out.kinh) { g.strokeStyle = '#f3eee6'; g.lineWidth = hr * 0.055; const kx = lk * hr * 0.2; [-1, 1].forEach((s) => { g.beginPath(); g.roundRect(kx + s * hr * 0.34 - hr * 0.27, hr * 0.08 - hr * 0.24, hr * 0.54, hr * 0.46, hr * 0.14); g.stroke(); }); line(g, [[kx - hr * 0.07, hr * 0.04], [kx + hr * 0.07, hr * 0.04]], hr * 0.045, '#f3eee6'); }
    if (P.puff > 0.3) { oval(g, -hr * 0.62, hr * 0.38, hr * 0.16 * P.puff, hr * 0.12 * P.puff, alpha('#ff8a7a', 0.5)); oval(g, hr * 0.62, hr * 0.38, hr * 0.16 * P.puff, hr * 0.12 * P.puff, alpha('#ff8a7a', 0.5)); }
    g.restore();
  }
  g.restore();
}

// vat cam tay: choi (choi long ga) | giay (bai kiem tra) | dienthoai | ly | cap | banhmi | phan (vien phan) | hoa | sach | longden | chen
function holdProp(g, name, P, X, Y, lean0, R, t) {
  const A = P.a1, hx = X(A[2]) + lean0 * 0.4, hy = Y(A[3]);
  g.save(); g.translate(hx, hy);
  switch (name) {
    case 'gay': g.rotate(0.08); line(g, [[0, -R * 0.15], [R * 0.05, R * 3.1]], R * 0.09, '#a87a46'); line(g, [[0, -R * 0.15], [-R * 0.25, -R * 0.25]], R * 0.09, '#a87a46'); break;
    case 'thuoc': rrect(g, -R * 0.12, -R * 0.38, R * 0.24, R * 0.34, R * 0.05, '#f6f6f2'); rrect(g, -R * 0.13, -R * 0.46, R * 0.26, R * 0.1, R * 0.03, '#e8473b'); break;
    case 'choi': g.rotate(-0.5 + Math.sin(t * 9) * 0.25); line(g, [[0, R * 0.2], [0, -R * 1.2]], R * 0.07, '#7a5232'); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2; oval(g, Math.cos(a) * R * 0.25, -R * 1.3 + Math.sin(a) * R * 0.25, R * 0.12, R * 0.32, i % 2 ? '#a07a52' : '#c49a6a', a + Math.PI / 2); } break;
    case 'giay': g.rotate(-0.08); rrect(g, -R * 0.1, -R * 0.9, R * 0.85, R * 1.05, R * 0.04, '#f6f1e6'); for (let i = 0; i < 5; i++) line(g, [[R * 0.02, -R * (0.62 - i * 0.15)], [R * 0.6, -R * (0.62 - i * 0.15)]], R * 0.025, '#bdb5a6'); g.font = `800 ${R * 0.34}px "Baloo 2"`; g.fillStyle = '#e0362c'; g.textAlign = 'center'; g.fillText(P._score || '3', R * 0.58, -R * 0.62); break;
    case 'dienthoai': g.rotate(-0.15); rrect(g, -R * 0.16, -R * 0.62, R * 0.34, R * 0.6, R * 0.05, '#17151c'); rrect(g, -R * 0.13, -R * 0.58, R * 0.28, R * 0.52, R * 0.03, '#8fc3ff'); break;
    case 'ly': rrect(g, -R * 0.14, -R * 0.42, R * 0.28, R * 0.38, R * 0.05, '#f2ece2'); rrect(g, -R * 0.14, -R * 0.42, R * 0.28, R * 0.1, R * 0.03, '#6b4a33'); break;
    case 'cap': rrect(g, -R * 0.35, -R * 0.15, R * 0.6, R * 0.45, R * 0.08, '#6f7a8a'); line(g, [[-R * 0.2, -R * 0.15], [-R * 0.12, -R * 0.32], [R * 0.08, -R * 0.32], [R * 0.12, -R * 0.15]], R * 0.05, '#4c5562'); break;
    case 'banhmi': g.rotate(-0.4); oval(g, R * 0.15, -R * 0.1, R * 0.45, R * 0.15, '#d9a256'); line(g, [[-R * 0.15, -R * 0.15], [R * 0.4, -R * 0.12]], R * 0.03, '#a8742f'); break;
    case 'phan': line(g, [[0, 0], [R * 0.18, -R * 0.12]], R * 0.07, '#f6f3ea'); break;
    case 'sach': g.rotate(-0.1); rrect(g, -R * 0.4, -R * 0.55, R * 0.6, R * 0.75, R * 0.05, '#4f7ab0'); rrect(g, -R * 0.36, -R * 0.5, R * 0.06, R * 0.65, 1, '#e9e2d0'); break;
    case 'longden': line(g, [[0, 0], [0, -R * 0.9]], R * 0.04, '#6b4a33'); star(g, 0, -R * 1.25, R * 0.42, '#e8473b'); light(g, 0, -R * 1.25, R * 0.9, '#ffb04a', 0.35); break;
    case 'chen': g.beginPath(); g.arc(0, -R * 0.1, R * 0.22, 0, Math.PI); g.fillStyle = '#eef0f2'; g.fill(); oval(g, 0, -R * 0.1, R * 0.22, R * 0.06, '#f8f8f8'); break;
    case 'dua': g.rotate(-0.6); line(g, [[0, 0], [R * 0.9, -R * 0.05]], R * 0.045, '#c9a06a'); line(g, [[0, R * 0.06], [R * 0.9, R * 0.03]], R * 0.045, '#c9a06a'); break;
    case 'co': line(g, [[0, R * 0.1], [0, -R * 0.9]], R * 0.04, '#8a6a4a'); g.fillStyle = '#d9372f'; g.fillRect(0, -R * 0.9, R * 0.6, R * 0.4); star(g, R * 0.3, -R * 0.7, R * 0.11, '#ffd34d'); break;
    case 'nonla': g.rotate(-0.3); g.beginPath(); g.moveTo(-R * 0.6, 0); g.lineTo(0, -R * 0.5); g.lineTo(R * 0.6, 0); g.closePath(); g.fillStyle = '#e8d29a'; g.fill(); break;
    case 'hoa': line(g, [[0, 0], [0, -R * 0.6]], R * 0.04, '#4f7a46'); for (let i = 0; i < 5; i++) { const a = i * 1.256; oval(g, Math.cos(a) * R * 0.12, -R * 0.7 + Math.sin(a) * R * 0.12, R * 0.1, R * 0.1, '#f5a3b8'); } oval(g, 0, -R * 0.7, R * 0.07, R * 0.07, '#ffd34d'); break;
  }
  g.restore();
}
function light(g, x, y, r, c, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, x, y, 0, r, [[0, alpha(c, a)], [1, alpha(c, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }

// ---------- anh sang vien (mac dinh cua canh): side -1 = vien ben trai man hinh, 1 = ben phai
export const RIM = { color: '#f3b06a', side: -1 };
export function setRim(c, side) { if (c) RIM.color = c; if (side) RIM.side = side; }
// toc phia sau dau (ve truoc dau): duoi = toc dai + duoi ngua cao (nu) | dai = toc dai xoa vai | buoi2 = 2 bui
function hairBack(g, c, hr, out, col, t, f) {
  const k = out.toc; if (!k || !['duoi', 'dai', 'bim'].includes(k)) return;
  g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
  if (k === 'dai' || k === 'duoi') { // mang toc sau lung, roi xuong vai
    if (k === 'dai') { g.beginPath(); g.moveTo(c[0] - hr * 0.95, c[1] - hr * 0.1); g.quadraticCurveTo(c[0] - hr * 1.12, c[1] + hr * 1.3, c[0] - hr * 0.6, c[1] + hr * 1.9); g.lineTo(c[0] - hr * 0.1, c[1] + hr * 1.0); g.lineTo(c[0] + hr * 0.3, c[1]); g.closePath(); g.fill(); }
  }
  if (k === 'duoi') { // duoi ngua cao phia sau, dung dua
    const sw = Math.sin(t * 2.2) * 0.12, bx = c[0] - hr * 0.7, by = c[1] - hr * 0.72;
    g.beginPath(); g.moveTo(bx + hr * 0.1, by - hr * 0.12); g.bezierCurveTo(bx - hr * 0.75, by - hr * 0.45, bx - hr * (0.95 + sw), by + hr * 0.8, bx - hr * (0.62 + sw), by + hr * 1.75); g.bezierCurveTo(bx - hr * (0.4 + sw), by + hr * 1.0, bx - hr * 0.25, by + hr * 0.45, bx + hr * 0.25, by + hr * 0.18); g.closePath(); g.fill();
    if (col !== RIM.color && out.buoc) oval(g, bx - hr * 0.02, by - hr * 0.02, hr * 0.17, hr * 0.2, out.buoc);
  }
  if (k === 'bim') { [-1, 1].forEach((s) => { line(g, [[c[0] + s * hr * 0.85, c[1] - hr * 0.2], [c[0] + s * hr * 1.25, c[1] + hr * 0.5], [c[0] + s * hr * 1.15, c[1] + hr * 1.0]], hr * 0.28, col); }); }
  g.restore();
}
