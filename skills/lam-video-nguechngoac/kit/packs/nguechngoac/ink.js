// ink.js — bo phong cach "nbvn" (Neu Ban... What If Viet Nam): bang mau pastel Viet, toa do, thoi gian, chu, phu de karaoke.
// Toa do: don vi logic 1920x1080 (doc 1080x1920). x, y trong args: 0..1 = ti le khung, > 1.5 = px.
import { E, clamp, lerp, ease, rng, noise, text, measure, alpha, shade, mix, radGrad, linGrad } from '/engine/core.js';

export const PAL = {
  ink: '#101014', ink2: '#1c1c24', rim: '#f3ece1', white: '#fbf7f0',
  // mau hoodie / do cua dan nhan vat
  cam: '#f07a1e', ngoc: '#17a99a', ngocSang: '#3fd6c4', gach: '#b05a4a', tim: '#b9a3d9', xanh: '#9fc6e6', reu: '#7f9a6c', hong: '#e9a2b4', vang: '#e9c25a', do: '#d9574a', xam: '#a6a8ae', nau: '#9a7a5e', navyAo: '#5f6b84', trang: '#eeeae2', den: '#3a3a44',
  // boi canh
  tuong: '#dacfbf', tuong2: '#cfc3b2', san: '#b8a68f', go: '#8f6a4c', go2: '#6f513b', kinh: '#c9d6e3', tulanh: '#a9c4d8', la: '#6f9a5c', la2: '#4f7a46',
  bang: '#3f5a4b', vangTruong: '#e8cf8f', dem: '#2f2840', dem2: '#3d3352', navy: '#2a2c3e', navy2: '#34374d',
  den1: '#ffcf6b', den2: '#ff9a3c', doTho: '#8e2f2a', doTho2: '#b23a30',
  // nhan / chu
  hl: '#ffc83d', gold: '#ffc83d', red: '#ff5a4e', green: '#3fd27a', blue: '#7cc4ff',
};
export const FONT = '"Baloo 2"';          // tieu de, so, phu de
export const FONT_UI = '"Be Vietnam Pro"'; // nhan, tin nhan

export const fx = (v, d = 0.5) => (v === undefined || v === null ? d * E.W : v <= 1.5 ? v * E.W : v);
export const fy = (v, d = 0.5) => (v === undefined || v === null ? d * E.H : v <= 1.5 ? v * E.H : v);
export const fs = (v, d = 0.3) => (v === undefined || v === null ? d * E.H : v <= 1.5 ? v * E.H : v);
export const pop = (lt, at = 0, dur = 0.35) => (lt < at ? 0 : ease.outBack(clamp((lt - at) / dur)));
export function window01(lt, at, dur, fi = 0.3, fo = 0.3) {
  if (lt < at) return 0; if (dur == null) return clamp((lt - at) / fi);
  return Math.min(clamp((lt - at) / fi), clamp((at + dur - lt) / fo));
}
// gia tri theo moc: [[giay, gia tri], ...]
export function at(lt, list, def) { let v = def; for (const [t, x] of list || []) if (lt >= t) v = x; return v; }
export function fillAll(g, c) { g.fillStyle = c; g.fillRect(-80, -80, E.W + 160, E.H + 160); }
export function light(g, x, y, r, color, a = 0.3) {
  if (!(r > 1)) return; g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = radGrad(g, x, y, 0, r, [[0, alpha(color, a)], [0.4, alpha(color, a * 0.35)], [1, alpha(color, 0)]]);
  g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
export function rrect(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } }
export function oval(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
export function line(g, pts, w, c, cap = 'round') { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(); }
export function vignette(g, a = 0.35) {
  if (!a) return; g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); const R = Math.hypot(E.W, E.H) / 2;
  g.fillStyle = radGrad(g, E.W / 2, E.H / 2, R * 0.5, R, [[0, 'rgba(0,0,0,0)'], [1, `rgba(20,14,30,${a})`]]); g.fillRect(0, 0, E.W, E.H); g.restore();
}

// chu dam vien den (kieu kenh: Baloo 2 ExtraBold IN HOA, vien den, bong nhe)
export function bold(g, str, x, y, o = {}) {
  const size = o.size || 60, sw = o.stroke ?? size * 0.2;
  g.save(); g.globalAlpha *= o.a ?? 1; g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.scale) g.scale(o.scale, o.scale);
  g.font = `800 ${size}px ${o.font || FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${o.spacing ?? 1}px`;
  if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(str, size * 0.03, size * 0.07); }
  if (sw) { g.lineWidth = sw; g.strokeStyle = o.strokeColor || '#15121a'; g.lineJoin = 'round'; g.strokeText(str, 0, 0); }
  g.fillStyle = o.color || PAL.white; g.fillText(str, 0, 0); g.restore();
}
// mot dong nhieu mau: parts = [[chu, mau], ...] can giua tai x
export function boldParts(g, parts, x, y, o = {}) {
  const size = o.size || 60, sp = size * 0.26, ws = parts.map(([s]) => measure(g, s, size, o.font || FONT, 800, o.spacing ?? 1));
  const tot = ws.reduce((p, q) => p + q, 0) + sp * (parts.length - 1); let cx = o.align === 'left' ? x : x - tot / 2;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.translate(-x, -y);
  parts.forEach(([s, c], i) => { bold(g, s, cx, y, { ...o, rot: 0, align: 'left', color: c }); cx += ws[i] + sp; });
  g.restore(); return tot;
}
// tach dong theo do rong
export function wrap(g, str, size, maxW, font = FONT, weight = 800) {
  const words = String(str).split(/\s+/), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (measure(g, t, size, font, weight) > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}

// phu de karaoke: 2-4 chu IN HOA, chu dang doc mau cam (kieu kenh). config: "captions": true
export function karaoke(g, ws, idx, t) {
  const N = E.vertical ? 3 : 4, groups = []; let cur = [];
  ws.forEach((w, i) => { cur.push(i); if (cur.length >= N || (/[,.!?;:…]$/.test(w.w) && cur.length >= 2)) { groups.push(cur); cur = []; } });
  if (cur.length) groups.push(cur);
  const grp = groups.find((gp) => gp.includes(idx)) || groups[groups.length - 1];
  const size = E.vertical ? 66 : 50, y = E.H * (E.vertical ? 0.74 : 0.86);
  const parts = grp.map((i) => [ws[i].w.replace(/[“”"«»]/g, '').toUpperCase(), i === idx ? PAL.hl : PAL.white]);
  const k = clamp((t - ws[grp[0]].t) / 0.12);
  boldParts(g, parts, E.W / 2, y, { size, stroke: size * 0.24, scale: 0.92 + 0.08 * ease.outBack(k) });
}
// ten kenh goc trai duoi (watermark). config: "channel": "TEN KENH"
export function watermark(g) {
  const n = E.cfg.channel; if (!n) return;
  bold(g, String(n).toUpperCase(), E.vertical ? 60 : 36, E.H - (E.vertical ? 120 : 40), { size: E.vertical ? 30 : 22, color: PAL.ngocSang, align: 'left', stroke: 5, shadow: false, a: 0.92 });
}
