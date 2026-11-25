// thumbpro.js — thumbnail "kieu kenh What If dan dau" ban nang cap:
// nen SAC NET co chieu sau + anh sang kich tinh, nhan vat TRUNG CANH dang HANH DONG (khong chi mat to),
// vat ke chuyen to phat sang, chu 2 dong cuc to goc trai, nhan do nho, bo cuc chia o "NGAY 1 / NGAY 8 / NGAY 28".
import { E, alpha, linGrad, radGrad, registerShot, text, measure } from '/engine/core.js';
import { FONT, bold, rrect, oval, light, line } from './ink.js';
import { nguoi } from './nguoi.js';
import { set, PROPS } from './sets.js';
import { thumbText, sparkle } from './thumb.js';

// nen boi canh that, sac net (mo nhe), ve vao khung r = [x, y, w, h], phu mau toi + vignette
export function canvasSet(g, kind, args = {}, r = [0, 0, E.W, E.H], o = {}) {
  const [x, y, w, h] = r; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const c = document.createElement('canvas'), S = 0.5; c.width = E.W * S; c.height = E.H * S; const q = c.getContext('2d'); q.scale(S, S); set(q, kind, args);
  const sc = Math.max(w / E.W, h / E.H) * (o.zoom || 1.08), dw = E.W * sc, dh = E.H * sc;
  g.filter = `blur(${o.blur ?? 2}px) saturate(${o.sat ?? 1.25}) contrast(1.08)`;
  g.drawImage(c, x + (w - dw) / 2 + (o.dx || 0), y + (h - dh) * (o.ay ?? 0.6), dw, dh); g.filter = 'none';
  if (o.tint) { g.fillStyle = alpha(o.tint, o.tintA ?? 0.45); g.fillRect(x, y, w, h); }
  const v = radGrad(g, x + w / 2, y + h * 0.45, Math.min(w, h) * 0.2, Math.max(w, h) * 0.75, [[0, 'rgba(0,0,0,0)'], [1, `rgba(5,3,12,${o.vig ?? 0.7})`]]); g.fillStyle = v; g.fillRect(x, y, w, h);
  g.restore();
}
// tia sang toa tu mot diem
export function rays(g, x, y, color = '#ffd36b', n = 14, len = 1400, a = 0.18) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, w = 0.06 + (i % 3) * 0.03; g.fillStyle = alpha(color, a * (i % 2 ? 0.6 : 1)); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t - w) * len, y + Math.sin(t - w) * len); g.lineTo(x + Math.cos(t + w) * len, y + Math.sin(t + w) * len); g.closePath(); g.fill(); }
  g.restore();
}
// vet sang toc do sau lung (phat sang)
export function trail(g, x, y, len, thick, color = '#7ff5e6', dir = -1, n = 14) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const r1 = ((i * 53) % 17) / 17, r2 = ((i * 29) % 13) / 13, yy = y + (r1 - 0.5) * thick * 2.2, L = len * (0.35 + r2 * 0.65), w = thick * (0.05 + ((i * 7) % 5) * 0.045), x0 = x - dir * thick * 0.2 * r2;
    const gr = g.createLinearGradient(x0, yy, x0 + dir * L, yy); gr.addColorStop(0, alpha('#ffffff', 0.95)); gr.addColorStop(0.15, alpha(color, 0.8)); gr.addColorStop(1, alpha(color, 0));
    g.strokeStyle = gr; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + dir * L, yy); g.stroke(); }
  light(g, x, y, thick * 2.5, color, 0.5); g.restore();
}
// vong song xung kich (tieng no sieu thanh)
export function boom(g, x, y, r, color = '#ffffff') {
  g.save(); for (let i = 0; i < 3; i++) { g.globalAlpha = 0.85 - i * 0.25; g.lineWidth = 16 - i * 4; g.strokeStyle = color; g.beginPath(); g.ellipse(x - i * r * 0.35, y, r * (0.45 + i * 0.12), r * (1 + i * 0.25), 0, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); } g.restore(); light(g, x, y, r * 1.5, '#ffffff', 0.35);
}
// nhan do / mau goc
export function tag(g, s, x, y, o = {}) {
  const size = o.size || 46, w = measure(g, s, size, FONT, 800) + size * 0.9, h = size * 1.45;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.03); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 18; rrect(g, o.align === 'right' ? -w : 0, -h / 2, w, h, size * 0.25, o.bg || '#e8382e'); g.shadowBlur = 0;
  text(g, s, (o.align === 'right' ? -w : 0) + w / 2, size * 0.04, { size, font: FONT, weight: 800, color: o.color || '#fff' }); g.restore();
}
// nhan dau o (kieu "LIFE 1 / LIFE 50")
export function panelLabel(g, s, x, y, color = '#ffffff', size = 64) {
  bold(g, s, x, y, { size, color, stroke: size * 0.16, align: 'center' });
}
// nhan vat trung canh (than tren), phat vien sang
export function hero(g, x, y, h, o = {}) {
  return nguoi(g, x, y, h, { t: 0.4, blinkOff: true, noShadow: true, rimColor: o.rim || '#ffe2b0', ...o });
}
export { sparkle, thumbText, light, line, oval, rrect, bold, PROPS, alpha, linGrad, radGrad, text, E };
export function thumbPro(draw, txt) { registerShot('thumb', { draw(g) { draw(g); }, overlay(g) { if (txt) thumbText(g, txt); } }); }

// ---------- nhan vat ve tay cho thumbnail: tu the dong (chay nuoc rut, soc, khoe, be...), vien sang, mat bieu cam
// p: { x, y (cham dat), R (ban kinh dau), dir (1 phai | -1 trai), lean (rad), mau (ao), rim, bui (toi bui toc me), face: 'tuTin'|'soc'|'met'|'gian'|'vui'|'nham',
//      star ('phai'|'trai'|false), pose: ten | { ra, la, rl, ll } moi chi [goc tren, goc duoi] (do, 0 = thang xuong, + = ve phia truoc) }
const POSE = {
  sprint: { lean: 22, ra: [75, 125], la: [-55, -15], rl: [80, -5], ll: [-40, -105] },
  stand: { lean: 0, ra: [12, 8], la: [-12, -8], rl: [6, 0], ll: [-6, 0] },
  shock: { lean: -6, ra: [150, 190], la: [-150, -190], rl: [10, 0], ll: [-10, 0] },
  smug: { lean: -4, ra: [35, 140], la: [-10, -5], rl: [8, 0], ll: [-8, 0] },
  carry: { lean: 4, ra: [150, 175], la: [-150, -175], rl: [10, 0], ll: [-10, 0] },
  hug: { lean: 8, ra: [55, 110], la: [40, 100], rl: [8, 0], ll: [-8, 0] },
  tired: { lean: 14, ra: [5, 0], la: [-5, 0], rl: [10, 0], ll: [-10, 0] },
  point: { lean: 0, ra: [100, 95], la: [-10, -5], rl: [8, 0], ll: [-8, 0] },
};
const rad = (d) => d * Math.PI / 180;
export function figure(g, p) {
  const R = p.R || 150, dir = p.dir || 1, P = typeof p.pose === 'object' ? p.pose : (POSE[p.pose || 'stand']), lean = rad((p.lean ?? P.lean) || 0) * dir;
  const mau = p.mau || '#17A99A', rim = p.rim || '#ffe6bf', ink = '#0d0d12', W = R * 0.17;
  const ground = p.y, legL = R * (p.leg ?? 1.4), hip = [p.x, ground - legL * 0.98];
  const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const torsoH = R * 1.35, neck = add(hip, rot([0, -torsoH], lean)), head = add(neck, rot([0, -R * 0.92], lean * 0.6));
  const limb = (base, ang, len) => { const [u, l] = ang; const a1 = rad(u) * dir + lean * 0.3, k = add(base, [Math.sin(a1) * len, Math.cos(a1) * len]); const a2 = rad(l) * dir + lean * 0.3, e = add(k, [Math.sin(a2) * len, Math.cos(a2) * len]); return [base, k, e]; };
  const shoulder = (s) => add(neck, rot([s * R * 0.42, R * 0.22], lean)), hipJ = (s) => add(hip, rot([s * R * 0.26, -R * 0.05], lean));
  const arms = [limb(shoulder(-dir), P.la, R * 0.62), limb(shoulder(dir), P.ra, R * 0.62)];
  const legs = [limb(hipJ(-dir), P.ll, legL * 0.5), limb(hipJ(dir), P.rl, legL * 0.5)];
  const stroke = (pts, w, c) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((q) => g.lineTo(...q)); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const torso = () => { g.save(); g.translate(...hip); g.rotate(lean); g.beginPath(); g.moveTo(-R * 0.6, 0); g.lineTo(-R * 0.48, -torsoH); g.quadraticCurveTo(0, -torsoH - R * 0.18, R * 0.48, -torsoH); g.lineTo(R * 0.6, 0); g.quadraticCurveTo(0, R * 0.12, -R * 0.6, 0); g.closePath(); g.restore(); };
  const glow = p.glow; if (glow) light(g, head[0], head[1] + R, R * 4, glow, 0.35);
  // lop vien
  for (const L of [...legs, ...arms]) stroke(L, W + R * 0.1, rim);
  torso(); g.lineWidth = R * 0.1; g.strokeStyle = rim; g.stroke();
  oval(g, head[0], head[1], R + R * 0.05, R + R * 0.05, rim); if (p.bui) oval(g, head[0] - dir * R * 0.15, head[1] - R * 1.0, R * 0.32, R * 0.3, rim);
  // than
  for (const L of legs) { stroke(L, W, ink); oval(g, L[2][0] + dir * R * 0.08, L[2][1], R * 0.2, R * 0.12, ink); }
  for (const L of arms.slice(0, 1)) { stroke(L, W, ink); oval(g, L[2][0], L[2][1], R * 0.16, R * 0.16, ink); }
  torso(); g.fillStyle = mau; g.fill();
  g.save(); g.translate(...hip); g.rotate(lean); line(g, [[-R * 0.12, -torsoH + R * 0.08], [-R * 0.14, -torsoH + R * 0.5]], R * 0.05, '#f6f1e6'); line(g, [[R * 0.12, -torsoH + R * 0.08], [R * 0.14, -torsoH + R * 0.5]], R * 0.05, '#f6f1e6');
  rrect(g, -R * 0.36, -R * 0.55, R * 0.72, R * 0.3, R * 0.1, 'rgba(0,0,0,0.12)'); g.restore();
  for (const L of arms.slice(1)) { stroke(L, W, ink); oval(g, L[2][0], L[2][1], R * 0.16, R * 0.16, ink); }
  // dau
  if (p.bui) oval(g, head[0] - dir * R * 0.15, head[1] - R * 1.0, R * 0.27, R * 0.25, ink);
  const hg = g.createRadialGradient(head[0] - R * 0.35, head[1] - R * 0.4, R * 0.1, head[0], head[1], R); hg.addColorStop(0, '#3a3a44'); hg.addColorStop(0.5, '#121218'); hg.addColorStop(1, '#050507');
  g.fillStyle = hg; g.beginPath(); g.arc(head[0], head[1], R, 0, 7); g.fill();
  oval(g, head[0] - R * 0.4, head[1] - R * 0.5, R * 0.22, R * 0.13, 'rgba(255,255,255,0.22)', -0.6);
  // mat
  const lk = (p.look ?? 0.25) * dir, ey = head[1] + R * 0.02 + (p.lookY || 0) * R * 0.1, W2 = '#fbf7ee';
  [-1, 1].forEach((s) => {
    const ex = head[0] + lk * R * 0.3 + s * R * 0.34, f = p.face || 'tuTin';
    if (f === 'soc') { oval(g, ex, ey, R * 0.2, R * 0.24, W2); oval(g, ex + lk * R * 0.05, ey + R * 0.02, R * 0.08, R * 0.08, ink); }
    else if (f === 'tuTin' || f === 'gian') { g.save(); g.beginPath(); g.ellipse(ex, ey + R * 0.05, R * 0.17, R * 0.15, 0, 0, Math.PI); g.fillStyle = W2; g.fill(); g.restore(); const up = f === 'gian' ? (s * dir > 0 ? -1 : 1) : (s > 0 ? -1 : 0.4); line(g, [[ex - R * 0.2, ey - R * 0.02 + up * R * 0.04], [ex + R * 0.2, ey - R * 0.02 - up * R * 0.04]], R * 0.07, W2); }
    else if (f === 'met') { g.save(); g.beginPath(); g.ellipse(ex, ey + R * 0.06, R * 0.16, R * 0.11, 0, 0, Math.PI); g.fillStyle = W2; g.fill(); g.restore(); line(g, [[ex - R * 0.19, ey + R * 0.04], [ex + R * 0.19, ey + R * 0.04]], R * 0.06, W2); }
    else if (f === 'vui') { g.lineWidth = R * 0.07; g.strokeStyle = W2; g.beginPath(); g.arc(ex, ey + R * 0.08, R * 0.15, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    else { oval(g, ex, ey, R * 0.15, R * 0.18, W2); }
  });
  if (p.face === 'soc') oval(g, head[0] + lk * R * 0.3, head[1] + R * 0.42, R * 0.1, R * 0.13, W2);
  if (p.face === 'vui') { g.lineWidth = R * 0.06; g.strokeStyle = W2; g.beginPath(); g.arc(head[0] + lk * R * 0.3, head[1] + R * 0.3, R * 0.16, 0.2, Math.PI - 0.2); g.stroke(); }
  if (p.sweat) { g.fillStyle = '#9fd4ff'; g.beginPath(); const sx = head[0] + R * 0.75, sy = head[1] - R * 0.45; g.moveTo(sx, sy - R * 0.2); g.quadraticCurveTo(sx + R * 0.13, sy, sx, sy + R * 0.08); g.quadraticCurveTo(sx - R * 0.13, sy, sx, sy - R * 0.2); g.fill(); }
  if (p.star) { const s = p.star === 'trai' ? -1 : 1; sparkle(g, head[0] + lk * R * 0.3 + s * R * 0.34, ey + R * 0.04, R * 0.34); }
  return { head, R, hands: [arms[0][2], arms[1][2]], neck, hip };
}
// mui ten cong phat sang (doi cho)
export function swapArrows(g, cx, cy, r, c1 = '#3fd6c4', c2 = '#ffa53d') {
  const arc = (a0, a1, c, flip) => { g.save(); g.shadowColor = c; g.shadowBlur = 30; g.lineWidth = 22; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, a0, a1, flip); g.stroke();
    const a = a1, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, t = a + (flip ? -Math.PI / 2 : Math.PI / 2); g.fillStyle = c; g.beginPath(); g.moveTo(x + Math.cos(t) * 50, y + Math.sin(t) * 50); g.lineTo(x + Math.cos(t + 2.3) * 40, y + Math.sin(t + 2.3) * 40); g.lineTo(x + Math.cos(t - 2.3) * 40, y + Math.sin(t - 2.3) * 40); g.closePath(); g.fill(); g.restore(); };
  arc(Math.PI * 1.15, Math.PI * 1.85, c1, false); arc(Math.PI * 0.15, Math.PI * 0.85, c2, false);
}
