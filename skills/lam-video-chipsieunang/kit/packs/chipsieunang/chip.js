// chip.js — phan rieng kenh "Chip Sieu Nang": boi canh doi thuong Viet tong am xoa phong sau (dau hem xoi, phong may cua me,
// pho co xe dap, lop hoc nang xien), soi chi do noi nguc, giay ke dong co nguoi ti hon (canh giai thich luat), so cam to,
// dai do chu trang (cau chot), man ket chu giua, thumbnail = anh AI + chu 2 dong hep cao (Anton) trang + vang vien den.
import { E, clamp, lerp, ease, rng, noise, alpha, shade, radGrad, linGrad, text, measure, registerShot, img } from '/engine/core.js';
import { PAL, FONT, FONT_UI, fx, fy, fs, pop, rrect, oval, line, light, bold, vignette } from './ink.js';
import { nguoi, setRim, RIM } from './nguoi.js';
import { set, PROPS, EXTRA } from './sets.js';
import { HOOKS, tpl, camera, bg, drawTexts, drawActor } from './templates.js';

const sun = (g, x, w) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,226,170,0.14)'; for (let i = 0; i < 3; i++) { const xx = x + i * w * 0.18; g.beginPath(); g.moveTo(xx, -100); g.lineTo(xx + w * 0.1, -100); g.lineTo(xx + w * 0.42, E.H); g.lineTo(xx + w * 0.24, E.H); g.fill(); } g.restore(); };
// ---------------------------------------------------------------- boi canh
EXTRA.hemsang = (g, o, M, U) => { // dau hem buoi sang: tuong vang cu, mai hien soc, xe xoi, cay, day dien
  const gy = U.GY(), w = E.W; g.fillStyle = '#d8c7a0'; g.fillRect(-300, -200, w + 600, gy + 200);
  const cols = ['#d9c08a', '#c9b48e', '#e0cba0', '#bfae8a']; for (let i = 0; i < 6; i++) { const x = -150 + i * 380; rrect(g, x, E.H * 0.05, 360, gy, 2, cols[i % 4]); rrect(g, x + 60, E.H * 0.18, 110, 150, 3, '#8a9ab0'); rrect(g, x + 200, E.H * 0.18, 110, 150, 3, '#8a9ab0'); for (let k = 0; k < 6; k++) line(g, [[x + 60 + k * 22, E.H * 0.18], [x + 60 + k * 22, E.H * 0.18 + 150]], 3, '#5a5a62'); }
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#c84a3a' : '#e8e2d6'; g.beginPath(); g.moveTo(-100 + i * 420, gy - 330); g.lineTo(220 + i * 420, gy - 330); g.lineTo(260 + i * 420, gy - 270); g.lineTo(-140 + i * 420, gy - 270); g.fill(); }
  line(g, [[-300, E.H * 0.08], [w + 300, E.H * 0.14]], 3, '#3a3a40'); line(g, [[-300, E.H * 0.11], [w + 300, E.H * 0.1]], 3, '#3a3a40');
  if (o.xoi !== false) { const x = w * (o.xoiX ?? 0.3); rrect(g, x - 120, gy - 150, 240, 150, 8, '#8a6a4a'); PROPS.noixoi(g, x, gy - 150, 0.7, { t: o.t }); }
  PROPS.cay(g, w * 0.9, gy, 1.3); sun(g, w * 0.15, w);
  g.fillStyle = '#b8a888'; g.fillRect(-300, gy, w + 600, E.H); };
EXTRA.phongmay = (g, o, M, U) => { // phong ngoai co may may cua me, ke vai nhieu mau, cua so nang
  const gy = U.GY(), w = E.W; g.fillStyle = '#c9a99a'; g.fillRect(-300, -200, w + 600, gy + 200);
  rrect(g, w * 0.66, E.H * 0.02, w * 0.3, gy - E.H * 0.02, 4, '#7a5040'); const fab = ['#c8504a', '#d8a050', '#5a7aa0', '#8a6aa0', '#5a8a6a', '#e0c0a0']; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) rrect(g, w * 0.675 + c * 44, E.H * 0.06 + r * 140, 38, 120, 4, fab[(r + c) % 6]);
  rrect(g, w * 0.2, E.H * 0.1, w * 0.18, E.H * 0.3, 3, '#e8dcc8'); g.fillStyle = '#f6eedc'; g.fillRect(w * 0.21, E.H * 0.11, w * 0.16, E.H * 0.28);
  rrect(g, w * 0.32, gy - 230, w * 0.3, 20, 4, '#8a6a52'); rrect(g, w * 0.36, gy - 380, 260, 150, 30, '#efe6d6'); rrect(g, w * 0.36 + 200, gy - 420, 60, 190, 20, '#efe6d6'); rrect(g, w * 0.36 + 20, gy - 300, 180, 30, 8, '#d6c8b4'); line(g, [[w * 0.36 + 230, gy - 230], [w * 0.36 + 230, gy - 200]], 6, '#555'); oval(g, w * 0.36 + 300, gy - 320, 34, 34, '#bfb3a2');
  line(g, [[w * 0.34, gy - 210], [w * 0.34, gy]], 10, '#6a4a3a'); line(g, [[w * 0.6, gy - 210], [w * 0.6, gy]], 10, '#6a4a3a');
  sun(g, w * 0.12, w); g.fillStyle = '#9a7a68'; g.fillRect(-300, gy, w + 600, E.H); };
EXTRA.phoxedap = (g, o, M, U) => { // pho cu tuong vang, hang rao sat, xe dap dung, nang xien
  const gy = U.GY(), w = E.W; g.fillStyle = '#d6c08e'; g.fillRect(-300, -200, w + 600, gy + 200); for (let i = 0; i < 7; i++) { rrect(g, -100 + i * 320, E.H * 0.12, 120, 200, 3, '#8a9ab8'); }
  rrect(g, -300, gy - 230, w + 600, 230, 0, '#c8b080'); for (let i = 0; i < 60; i++) line(g, [[-300 + i * 40, gy - 220], [-300 + i * 40, gy - 40]], 6, '#6a6a72');
  if (o.xe !== false) [0.15, 0.82].forEach((k) => PROPS.xedap(g, w * k, gy - 10, 1.1, { mau: '#5a6a88' })); sun(g, w * 0.4, w); g.fillStyle = '#a89878'; g.fillRect(-300, gy, w + 600, E.H); };
EXTRA.giaykedong = (g) => { g.fillStyle = '#f2ead6'; g.fillRect(-300, -200, E.W + 600, E.H + 400); for (let i = 0; i < 30; i++) line(g, [[-300, 40 + i * 42], [E.W + 300, 40 + i * 42]], 2, 'rgba(120,150,190,0.28)'); line(g, [[E.W * 0.08, -200], [E.W * 0.08, E.H + 200]], 3, 'rgba(220,90,90,0.5)'); g.fillStyle = radGrad(g, E.W / 2, E.H / 2, E.H * 0.3, E.W * 0.7, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(120,90,50,0.25)']]); g.fillRect(0, 0, E.W, E.H); };
EXTRA.demxanh = (g, o, M, U) => { const gy = U.GY(), w = E.W; g.fillStyle = linGrad(g, 0, -200, 0, gy, [[0, '#1c2440'], [1, '#33406a']]); g.fillRect(-300, -200, w + 600, gy + 200); g.fillStyle = '#4a5478'; g.beginPath(); g.moveTo(w * 0.05, gy); g.lineTo(w * 0.22, gy - 330); g.lineTo(w * 0.4, gy); g.fill(); light(g, w * 0.75, gy - 200, 260, '#ffcf8a', 0.4); rrect(g, w * 0.73, gy - 260, 70, 90, 8, '#f6d690'); g.fillStyle = '#28304e'; g.fillRect(-300, gy, w + 600, E.H); };

// vien sang cam mot phia (phai) moi canh; canh dem vien xanh
HOOKS.pre = (a) => { const night = ['demxanh', 'truongdem', 'congviendem', 'ham'].includes(a.set); setRim(a.rim?.mau || (night ? '#8fb0ff' : '#f2a050'), a.rim?.ben || 1); };

// ---------------------------------------------------------------- hieu ung: soi chi do (noi nguc nguoi -> nguoi)
// fx { kind: 'soi', tu: 'ban' | [x, y], den: ['me', [x, y], ...], day (do day 1..8), mau, at, dur, rung }
const chest = (ctx, k) => { const h = ctx.heads?.[k]; return h ? [h.head[0], h.head[1] + h.R * 1.75] : null; };
const prevFx = HOOKS.fx;
HOOKS.fx = (g, f, lt, info, ctx, x, y, p) => {
  if (f.kind === 'soi') {
    const A = typeof f.tu === 'string' ? chest(ctx, f.tu) : [fx(f.tu[0]), fy(f.tu[1])]; if (!A) return true;
    const q = ease.out(clamp((lt - (f.at ?? 0.2)) / (f.dur ?? 0.8)));
    [].concat(f.den || []).forEach((d, i) => { const B = typeof d === 'string' ? chest(ctx, d) : [fx(d[0]), fy(d[1])]; if (!B) return; const day = [].concat(f.day ?? 3)[i] ?? 3, C = [lerp(A[0], B[0], q), lerp(A[1], B[1], q)], sag = 30 + Math.sin(lt * 2 + i) * (f.rung ?? 6);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(f.mau || '#ff3a3a', 0.35); g.lineWidth = day * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo((A[0] + C[0]) / 2, (A[1] + C[1]) / 2 + sag, C[0], C[1]); g.stroke(); g.restore();
      g.save(); g.strokeStyle = f.mau || '#ff4a4a'; g.lineWidth = day; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo((A[0] + C[0]) / 2, (A[1] + C[1]) / 2 + sag, C[0], C[1]); g.stroke(); g.restore(); });
    return true;
  }
  return prevFx ? prevFx(g, f, lt, info, ctx, x, y, p) : false;
};
// ---------------------------------------------------------------- chu: socam (so/chu cam to, vien toi) | daido (dai do chu trang ngang khung) | kechu (chu trong man ket)
const prevText = HOOKS.text;
HOOKS.text = (g, tx, lt, info, ctx, a, k) => {
  if (tx.kind === 'socam') { bold(g, String(tx.t).toUpperCase(), fx(tx.x, 0.7), fy(tx.y, 0.18), { size: tx.size || 72, color: tx.color || '#ff9a1f', stroke: (tx.size || 72) * 0.16, a, scale: k }); return true; }
  if (tx.kind === 'daido') { const y = fy(tx.y, 0.42), hh = tx.h || 190, q = ease.out(clamp((lt - (tx.at ?? 0.1)) / 0.35)); g.save(); g.globalAlpha *= a; g.fillStyle = linGrad(g, 0, y - hh / 2, 0, y + hh / 2, [[0, '#a8202a'], [0.5, '#d83a3a'], [1, '#a8202a']]); g.fillRect(E.W * (1 - q) / 2, y - hh / 2, E.W * q, hh); g.restore(); String(tx.t).split('|').forEach((l, i, arr) => bold(g, l.toUpperCase(), E.W / 2, y + (i - (arr.length - 1) / 2) * 56, { size: tx.size || 48, color: '#ffffff', stroke: 0, a: a * clamp((q - 0.6) * 3) })); return true; }
  return prevText ? prevText(g, tx, lt, info, ctx, a, k) : false;
};

// ---------------------------------------------------------------- mau canh moi
const ov = (g, lt, info, ctx = {}) => { const a = info.args; vignette(g, a.vignette ?? 0.3); drawTexts(g, lt, info, a.texts, ctx); };
// giaykedong: canh giai thich tren giay vo ke dong, nguoi ti hon (xam = nguoi khac, cam = ban) + soi chi + nhan.
// args: nguoi [{ x, y, mau: 'xam' | 'cam' | '#hex', h, id }], soi [{ tu: id, den: id, day, at }], nhan [{ t, x, y, at, mau }], cam
tpl('giaykedong', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    EXTRA.giaykedong(g);
    const P = {}; (a.nguoi || []).forEach((n, i) => { const k = pop(lt, n.at ?? 0.1 + i * 0.1, 0.3); if (k <= 0) return; const x = fx(n.x), y = fy(n.y ?? 0.62), h = fs(n.h, 0.2), c = n.mau === 'cam' ? '#ff8a1f' : n.mau === 'xam' || !n.mau ? '#8a8494' : n.mau, R = h * 0.22;
      g.save(); g.translate(x, y); g.scale(k, k); rrect(g, -R * 0.6, -h * 0.55, R * 1.2, h * 0.35, R * 0.4, c); line(g, [[-R * 0.3, -h * 0.22], [-R * 0.3, 0]], R * 0.32, c); line(g, [[R * 0.3, -h * 0.22], [R * 0.3, 0]], R * 0.32, c); oval(g, 0, -h * 0.55 - R * 0.9, R, R, c); oval(g, -R * 0.32, -h * 0.55 - R * 0.9, R * 0.16, R * 0.24, '#ffffff'); oval(g, R * 0.32, -h * 0.55 - R * 0.9, R * 0.16, R * 0.24, '#ffffff'); g.restore(); P[n.id ?? i] = [x, y - h * 0.42]; });
    for (const s of a.soi || []) { const A = P[s.tu], B = P[s.den]; if (!A || !B) continue; const q = ease.out(clamp((lt - (s.at ?? 0.5)) / 0.6)); g.save(); g.shadowColor = '#ff3a3a'; g.shadowBlur = 14; line(g, [A, [lerp(A[0], B[0], q), lerp(A[1], B[1], q)]], s.day ?? 4, '#ff4a4a'); g.restore(); }
    for (const n of a.nhan || []) { const k = pop(lt, n.at ?? 0.6, 0.3); if (k <= 0) continue; bold(g, String(n.t).toUpperCase(), fx(n.x, 0.5), fy(n.y, 0.18), { size: n.size || 40, color: n.mau || '#ff8a1f', stroke: 8, scale: k, rot: -0.02 }); }
  });
  ov(g, lt, info, {});
});
// ketchu: man ket chu giua nen mo (cau chu de kenh). args: t ("Một chữ nếu… một cuộc đời khác."), set, t2 (dong nho duoi)
tpl('ketchu', (g, lt, info, a) => {
  camera(g, lt, info, () => { bg(g, a.set || 'phongmay', a.setArgs || {}, { mo: 14, dim: 0.25 }); });
  const k = clamp((lt - 0.2) / 0.8); text(g, a.t || 'Một chữ nếu… một cuộc đời khác.', E.W / 2, E.H * 0.46, { size: 52, font: FONT, weight: 800, color: alpha('#ffffff', k) });
  if (a.t2) text(g, a.t2, E.W / 2, E.H * 0.56, { size: 30, font: FONT_UI, weight: 700, color: alpha('#ffd9a0', k * 0.9) });
  vignette(g, 0.4);
});

// ---------------------------------------------------------------- thumbnail: anh AI + chu 2 dong hep cao goc trai
export function thumbChip(o = {}) {
  const id = o.anh || 'THUMB';
  registerShot('thumb', {
    images: [id],
    draw(g) {
      const im = img(id);
      if (im) { const s = Math.max(E.W / im.width, E.H / im.height); g.drawImage(im, (E.W - im.width * s) / 2, (E.H - im.height * s) / 2, im.width * s, im.height * s); }
      else { set(g, o.set || 'phoxedap', { t: 0 }); g.fillStyle = 'rgba(30,30,90,0.45)'; g.fillRect(0, 0, E.W, E.H); setRim('#ffb050', 1);
        nguoi(g, E.W * (o.x ?? 0.72), E.H * 1.18, E.H * 1.15, { who: 'ban', face: o.face || 'to', facing: -1, t: 0.3, noShadow: true, blinkOff: true, pose: o.pose });
        if (o.goiy !== false) text(g, '(nen tam — dat anh AI vao anh/' + id + '.png)', E.W / 2, E.H * 0.96, { size: 26, font: FONT_UI, weight: 700, color: 'rgba(255,255,255,0.6)' }); }
      if (o.draw) o.draw(g);
    },
    overlay(g) {
      const L = [[(o.dong1 || '').toUpperCase(), '#ffffff'], [(o.dong2 || '').toUpperCase(), o.mau2 || '#ffe02a']].filter((p) => p[0]);
      const size = o.size || 160, x0 = E.W * (o.tx ?? 0.04); let y = E.H * (o.ty ?? 0.34);
      L.forEach(([s, c]) => { g.save(); g.font = `400 ${size}px "Anton"`; const m = g.measureText(s).width, sc = Math.min(1, E.W * (o.maxW ?? 0.52) / m); g.translate(x0, y); g.scale(sc, sc); g.textAlign = 'left'; g.textBaseline = 'middle';
        g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = size * 0.12; g.shadowOffsetY = size * 0.05; g.lineWidth = size * 0.16; g.strokeStyle = '#0e0d14'; g.strokeText(s, 0, 0); g.shadowColor = 'transparent'; g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); y += size * 1.12; });
    },
  });
}
