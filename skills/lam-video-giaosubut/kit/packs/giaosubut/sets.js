// sets.js — boi canh Viet Nam phang pastel (ve sac net, template se lam mo sau). set(g, ten, o) -> M (moc toa do).
// Ten: phongkhach | phongngu | bep | lophoc | hanhlang | santruong | congtruong | hem | chodem | pholongden | bantho | benhvien | duong | phongthi | quan | void | navy | trang
// o: dem (true = ban dem), so (so tren lich xe), bang (chu tren bang), ten (bien hieu), mua (mua), seed
import { E, clamp, lerp, rng, alpha, shade, mix, radGrad, linGrad, text } from '/engine/core.js';
import { PAL, rrect, oval, line, light, FONT, FONT_UI } from './ink.js';
import { star } from './nguoi.js';

const W = () => E.W, H = () => E.H;
const GY = () => E.H * (E.vertical ? 0.7 : 0.84);
const X0 = -260, X1 = () => E.W + 260;
function wall(g, c, top = -200, bot = GY()) { g.fillStyle = c; g.fillRect(X0, top, X1() - X0, bot - top); }
function floor(g, c, c2) { const gy = GY(); g.fillStyle = linGrad(g, 0, gy, 0, E.H + 200, [[0, c], [1, c2 || shade(c, -0.12)]]); g.fillRect(X0, gy, X1() - X0, E.H + 200 - gy); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(X0, gy, X1() - X0, 6); }

// ---------- do vat dung chung (cung goi tu template 'vat')
export const PROPS = {
  noixoi(g, x, y, s = 1, o = {}) { const t = o.t || 0; rrect(g, x - 110 * s, y - 150 * s, 220 * s, 150 * s, 18 * s, '#b9bec6'); rrect(g, x - 125 * s, y - 165 * s, 250 * s, 26 * s, 12 * s, '#d4d8de'); rrect(g, x - 150 * s, y - 120 * s, 40 * s, 16 * s, 8 * s, '#8a9098'); rrect(g, x + 110 * s, y - 120 * s, 40 * s, 16 * s, 8 * s, '#8a9098'); g.save(); g.globalAlpha = 0.35; for (let k = 0; k < 3; k++) { g.beginPath(); for (let j = 0; j < 10; j++) { const yy = y - 175 * s - j * 18 * s, xx = x + (k - 1) * 50 * s + Math.sin(j * 0.7 + t * 2 + k) * 12 * s; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.lineWidth = 6 * s; g.strokeStyle = '#ffffff'; g.stroke(); } g.restore(); },
  hopxoi(g, x, y, s = 1, o = {}) { const w = (o.w || 200) * s, h = (o.h || 120) * s; rrect(g, x - w / 2, y - h, w, h, 14 * s, '#f6f4ee'); oval(g, x, y - h, w * 0.46, h * 0.35, '#f2c94c'); for (let i = 0; i < 12; i++) oval(g, x + (Math.sin(i * 2.3) * 0.38) * w, y - h - (Math.cos(i * 1.7) * 0.18) * h, 9 * s, 7 * s, i % 3 ? '#8a5a2a' : '#e8873a'); oval(g, x + w * 0.15, y - h * 1.05, w * 0.12, h * 0.1, '#ffffff'); oval(g, x + w * 0.15, y - h * 1.05, w * 0.05, h * 0.05, '#f2b33c'); },
  nhietke(g, x, y, s = 1, o = {}) { rrect(g, x - 26 * s, y - 220 * s, 52 * s, 220 * s, 26 * s, '#f6f1e6'); oval(g, x, y - 10 * s, 40 * s, 40 * s, '#ff5a4e'); rrect(g, x - 11 * s, y - 190 * s, 22 * s, 180 * s, 11 * s, '#ff5a4e'); text(g, String(o.chu ?? '39,5°'), x + 60 * s, y - 120 * s, { size: 64 * s, font: FONT, weight: 800, color: '#ff5a4e', align: 'left' }); light(g, x, y - 100 * s, 180 * s, '#ff5a4e', 0.3); },
  nhan(g, x, y, s = 1, o = {}) { light(g, x, y, 90 * s, '#ffd36b', 0.4); g.lineWidth = 12 * s; g.strokeStyle = '#e8c24a'; g.beginPath(); g.ellipse(x, y, 40 * s, 30 * s, 0, 0, 7); g.stroke(); },
  lothuoc(g, x, y, s = 1) { light(g, x, y - 60 * s, 160 * s, '#ffffff', 0.35); rrect(g, x - 45 * s, y - 120 * s, 90 * s, 120 * s, 16 * s, '#f6f6f2'); rrect(g, x - 50 * s, y - 150 * s, 100 * s, 36 * s, 10 * s, '#e8473b'); rrect(g, x - 35 * s, y - 85 * s, 70 * s, 45 * s, 6 * s, '#cfe3f2'); oval(g, x + 85 * s, y - 15 * s, 18 * s, 12 * s, '#ffffff'); },
  diacau(g, x, y, s = 1, o = {}) { const R = 230 * s, t = o.t || 0; light(g, x, y, R * 1.6, '#4fb3ff', 0.25); oval(g, x, y, R, R, '#2f6fb8'); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); const sh = (t * 30) % (R * 4); [[-0.4, -0.3, 0.45, 0.3], [0.3, 0.1, 0.35, 0.5], [-0.1, 0.5, 0.3, 0.18], [0.55, -0.45, 0.25, 0.2], [-0.75, 0.25, 0.22, 0.3]].forEach(([a, b, c, d]) => { for (const k of [0, -R * 4]) oval(g, x + a * R * 1.4 + sh + k, y + b * R, c * R, d * R, '#5fae5a'); }); oval(g, x + R * 0.35, y - R * 0.35, R * 0.9, R * 0.9, 'rgba(255,255,255,0.08)'); g.restore(); if (o.vong !== false) { const p = o.p ?? ((t * 0.8) % 1); g.save(); g.lineWidth = 10 * s; g.lineCap = 'round'; g.strokeStyle = o.mau || '#3fd6c4'; g.shadowColor = o.mau || '#3fd6c4'; g.shadowBlur = 25 * s; g.beginPath(); g.ellipse(x, y, R * 1.12, R * 0.38, -0.25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke(); g.restore(); const ang = -Math.PI / 2 + Math.PI * 2 * p, ca = Math.cos(-0.25), sa = Math.sin(-0.25), ex = R * 1.12 * Math.cos(ang), ey = R * 0.38 * Math.sin(ang); oval(g, x + ex * ca - ey * sa, y + ex * sa + ey * ca, 14 * s, 14 * s, '#ffffff'); } },
  nui(g, x, y, s = 1, o = {}) { const w = 900 * s; light(g, x + 160 * s, y - 520 * s, 300 * s, '#ffb04a', 0.55); oval(g, x + 160 * s, y - 470 * s, 70 * s, 70 * s, '#ffcf6a'); g.fillStyle = '#5a6f8f'; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - 120 * s, y - 380 * s); g.lineTo(x - 40 * s, y - 300 * s); g.lineTo(x + 60 * s, y - 520 * s); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); g.fillStyle = '#7d8fb0'; g.beginPath(); g.moveTo(x + 60 * s, y - 520 * s); g.lineTo(x + 140 * s, y - 380 * s); g.lineTo(x + 20 * s, y - 420 * s); g.closePath(); g.fill(); rrect(g, x + 45 * s, y - 600 * s, 30 * s, 80 * s, 4 * s, '#c9c3b8'); rrect(g, x + 25 * s, y - 625 * s, 70 * s, 28 * s, 6 * s, '#d9463b'); },
  phaohoa(g, x, y, s = 1, o = {}) { const t = o.t || 0; [[0, 0, '#ffd34d'], [-260, 80, '#ff6a8a'], [240, 60, '#7cd6ff']].forEach(([dx, dy, c], i) => { const p = ((t * 0.7 + i * 0.33) % 1), r = 160 * s * Math.sqrt(p); g.save(); g.globalAlpha = 1 - p; for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283; line(g, [[x + dx * s + Math.cos(a) * r * 0.6, y + dy * s + Math.sin(a) * r * 0.6], [x + dx * s + Math.cos(a) * r, y + dy * s + Math.sin(a) * r]], 5 * s, c); } light(g, x + dx * s, y + dy * s, r * 1.2, c, 0.3); g.restore(); }); },
  maytinh(g, x, y, s = 1, o = {}) { rrect(g, x - 120 * s, y - 330 * s, 240 * s, 330 * s, 22 * s, '#3a3f4a'); rrect(g, x - 100 * s, y - 305 * s, 200 * s, 80 * s, 8 * s, '#c8e6c0'); text(g, String(o.chu ?? '1342177280'), x + 88 * s, y - 263 * s, { size: (String(o.chu ?? '1342177280').length > 9 ? 26 : 40) * s, font: FONT, weight: 800, color: '#2a3a2a', align: 'right' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rrect(g, x - 95 * s + j * 50 * s, y - 205 * s + i * 50 * s, 40 * s, 40 * s, 8 * s, i === 3 && j === 3 ? '#e8873a' : '#5a606c'); },
  banhchung(g, x, y, s = 1) { rrect(g, x - 70 * s, y - 120 * s, 140 * s, 120 * s, 10 * s, '#3f8a46'); line(g, [[x - 70 * s, y - 60 * s], [x + 70 * s, y - 60 * s]], 6 * s, '#e8d29a'); line(g, [[x, y - 120 * s], [x, y]], 6 * s, '#e8d29a'); },
  dao(g, x, y, s = 1) { line(g, [[x, y], [x - 20 * s, y - 200 * s], [x - 90 * s, y - 330 * s]], 9 * s, '#6b4a33'); line(g, [[x - 20 * s, y - 200 * s], [x + 80 * s, y - 320 * s]], 7 * s, '#6b4a33'); const r = rng(3); for (let i = 0; i < 26; i++) { const px = x - 120 * s + r() * 240 * s, py = y - 380 * s + r() * 220 * s; oval(g, px, py, 14 * s, 14 * s, i % 3 ? '#f5a3b8' : '#ff7fa0'); } },
  vettrang(g, x, y, s = 1, o = {}) { const t = o.t || 0; g.save(); for (let i = 0; i < 12; i++) { const yy = y + (i - 6) * 26 * s, len = (900 + i * 60) * s; const gr = g.createLinearGradient(x - len, yy, x, yy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, o.mau || 'rgba(160,255,240,0.9)'); g.strokeStyle = gr; g.lineWidth = (10 - Math.abs(i - 6)) * s; g.beginPath(); g.moveTo(x - len, yy + Math.sin(t * 9 + i) * 4); g.lineTo(x, yy); g.stroke(); } light(g, x, y, 200 * s, '#bffff4', 0.6); g.restore(); },

  // lich xe treo tuong: so ngay to do, tieu de do
  lich(g, x, y, s = 1, o = {}) { const w = 120 * s, h = 150 * s; rrect(g, x - w / 2, y, w, h, 6 * s, '#f6f1e6'); rrect(g, x - w / 2, y, w, h * 0.24, [6 * s, 6 * s, 0, 0], '#d9463b'); for (let i = 0; i < 2; i++) oval(g, x - w * 0.25 + i * w * 0.5, y, 5 * s, 5 * s, '#555'); text(g, String(o.so ?? 18), x, y + h * 0.6, { size: 70 * s, font: FONT, weight: 800, color: '#d9463b' }); text(g, o.thang || 'THÁNG 8', x, y + h * 0.12, { size: 18 * s, font: FONT_UI, weight: 700, color: '#fff' }); },
  tv(g, x, y, s = 1) { rrect(g, x - 110 * s, y - 130 * s, 220 * s, 135 * s, 8 * s, '#2c3038'); rrect(g, x - 100 * s, y - 120 * s, 200 * s, 115 * s, 4 * s, '#4a5566'); line(g, [[x - 20 * s, y + 5 * s], [x + 20 * s, y + 5 * s]], 8 * s, '#2c3038'); },
  tulanh(g, x, y, s = 1) { rrect(g, x - 70 * s, y - 330 * s, 140 * s, 330 * s, 14 * s, PAL.tulanh); line(g, [[x - 70 * s, y - 210 * s], [x + 70 * s, y - 210 * s]], 4 * s, shade(PAL.tulanh, -0.15)); line(g, [[x + 50 * s, y - 280 * s], [x + 50 * s, y - 235 * s]], 7 * s, shade(PAL.tulanh, -0.2)); line(g, [[x + 50 * s, y - 180 * s], [x + 50 * s, y - 120 * s]], 7 * s, shade(PAL.tulanh, -0.2)); },
  cay(g, x, y, s = 1) { rrect(g, x - 34 * s, y - 60 * s, 68 * s, 60 * s, 8 * s, '#b0745a'); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; oval(g, x + Math.cos(a) * 70 * s, y - 70 * s + Math.sin(a) * 90 * s, 16 * s, 58 * s, i % 2 ? PAL.la : PAL.la2, a + Math.PI / 2); } },
  xemay(g, x, y, s = 1, o = {}) { const c = o.mau || '#7a4b3c'; oval(g, x - 70 * s, y - 28 * s, 28 * s, 28 * s, '#26242a'); oval(g, x + 75 * s, y - 28 * s, 28 * s, 28 * s, '#26242a'); oval(g, x - 70 * s, y - 28 * s, 11 * s, 11 * s, '#8b8b90'); oval(g, x + 75 * s, y - 28 * s, 11 * s, 11 * s, '#8b8b90'); g.fillStyle = c; g.beginPath(); g.moveTo(x - 95 * s, y - 50 * s); g.quadraticCurveTo(x - 60 * s, y - 95 * s, x - 10 * s, y - 80 * s); g.lineTo(x + 40 * s, y - 55 * s); g.lineTo(x + 70 * s, y - 60 * s); g.lineTo(x + 60 * s, y - 35 * s); g.lineTo(x - 90 * s, y - 32 * s); g.closePath(); g.fill(); rrect(g, x - 90 * s, y - 100 * s, 85 * s, 20 * s, 9 * s, '#2a2830'); line(g, [[x + 45 * s, y - 60 * s], [x + 70 * s, y - 120 * s], [x + 95 * s, y - 122 * s]], 7 * s, '#3a3a40'); },
  xelan(g, x, y, s = 1) { g.lineWidth = 7 * s; g.strokeStyle = '#6c6f78'; g.beginPath(); g.arc(x, y - 55 * s, 55 * s, 0, Math.PI * 2); g.stroke(); oval(g, x + 70 * s, y - 14 * s, 14 * s, 14 * s, '#3a3a40'); line(g, [[x - 40 * s, y - 70 * s], [x + 60 * s, y - 70 * s], [x + 70 * s, y - 14 * s]], 9 * s, '#6c6f78'); line(g, [[x - 40 * s, y - 70 * s], [x - 50 * s, y - 150 * s], [x - 75 * s, y - 158 * s]], 9 * s, '#6c6f78'); rrect(g, x - 42 * s, y - 84 * s, 100 * s, 16 * s, 4 * s, '#4a6a8a'); },
  mam(g, x, y, s = 1) { oval(g, x, y, 150 * s, 30 * s, '#c79a4a'); const fr = [['#e8463b', -80], ['#f2b33c', -35], ['#7cb35a', 10], ['#e88a3c', 55], ['#f2d34c', 95]]; fr.forEach(([c, dx], i) => oval(g, x + dx * s, y - 28 * s - (i % 2) * 10 * s, 30 * s, 28 * s, c)); },
  banhbo(g, x, y, s = 1, o = {}) { oval(g, x, y, 90 * s, 20 * s, '#f4f4f2'); const n = o.n ?? 7; for (let i = 0; i < n; i++) oval(g, x + (i - (n - 1) / 2) * 22 * s, y - 14 * s - (i % 2) * 10 * s, 20 * s, 15 * s, '#fbf6ea'); },
  nhang(g, x, y, s = 1, o = {}) { rrect(g, x - 45 * s, y - 50 * s, 90 * s, 50 * s, 10 * s, '#b48a3c'); for (let i = -1; i <= 1; i++) { line(g, [[x + i * 10 * s, y - 50 * s], [x + i * 14 * s, y - 210 * s]], 4 * s, '#b0453a'); oval(g, x + i * 14 * s, y - 212 * s, 4 * s, 4 * s, '#ff8a3c'); light(g, x + i * 14 * s, y - 212 * s, 26 * s, '#ff9a3c', 0.5); } const t = o.t || 0; g.save(); g.globalAlpha = 0.25; for (let k = 0; k < 3; k++) { g.beginPath(); for (let j = 0; j < 12; j++) { const yy = y - 215 * s - j * 18 * s, xx = x + Math.sin(j * 0.6 + t * 1.5 + k) * 10 * s * (j / 4); j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.lineWidth = 4 * s; g.strokeStyle = '#efe9e0'; g.stroke(); } g.restore(); },
  nen(g, x, y, s = 1) { rrect(g, x - 14 * s, y - 80 * s, 28 * s, 80 * s, 4 * s, '#d63a30'); oval(g, x, y - 92 * s, 7 * s, 13 * s, '#ffd36b'); light(g, x, y - 92 * s, 60 * s, '#ffb04a', 0.5); },
  longdenSao(g, x, y, s = 1, o = {}) { line(g, [[x, y - 400 * s], [x, y - 55 * s]], 2 * s, '#3a2e2a'); star(g, x, y, 55 * s, o.mau || '#e8473b'); star(g, x, y, 25 * s, '#ffd36b'); light(g, x, y, 130 * s, '#ff9a3c', 0.4); },
  longdenCa(g, x, y, s = 1) { line(g, [[x, y - 400 * s], [x, y - 40 * s]], 2 * s, '#3a2e2a'); oval(g, x, y, 80 * s, 38 * s, '#f08a3a'); g.fillStyle = '#e8663a'; g.beginPath(); g.moveTo(x + 70 * s, y); g.lineTo(x + 120 * s, y - 35 * s); g.lineTo(x + 120 * s, y + 35 * s); g.fill(); oval(g, x - 45 * s, y - 8 * s, 8 * s, 8 * s, '#222'); for (let i = 0; i < 3; i++) g.beginPath(), g.arc(x - 10 * s + i * 22 * s, y, 22 * s, -1, 1), g.lineWidth = 3 * s, g.strokeStyle = '#ffd36b', g.stroke(); light(g, x, y, 140 * s, '#ffb04a', 0.35); },
  longdenTron(g, x, y, s = 1, o = {}) { line(g, [[x, y - 400 * s], [x, y - 40 * s]], 2 * s, '#3a2e2a'); oval(g, x, y, 40 * s, 48 * s, o.mau || '#ffcf4a'); rrect(g, x - 20 * s, y - 52 * s, 40 * s, 10 * s, 3 * s, '#b8452f'); rrect(g, x - 20 * s, y + 42 * s, 40 * s, 10 * s, 3 * s, '#b8452f'); light(g, x, y, 110 * s, '#ffc04a', 0.4); },
  daulan(g, x, y, s = 1, o = {}) { const t = o.t || 0, b = Math.sin(t * 6) * 8 * s; g.save(); g.translate(x, y + b); g.fillStyle = '#e6b23a'; g.beginPath(); g.moveTo(-150 * s, 90 * s); g.lineTo(-260 * s, 160 * s); g.lineTo(-180 * s, 200 * s); g.closePath(); g.fill(); rrect(g, -120 * s, -110 * s, 240 * s, 210 * s, 70 * s, '#f2c94c'); rrect(g, -130 * s, -140 * s, 260 * s, 60 * s, 30 * s, '#d9463b'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-10 * s, -150 * s); g.lineTo(0, -210 * s); g.lineTo(10 * s, -150 * s); g.fill(); [-1, 1].forEach((k) => { oval(g, k * 55 * s, -40 * s, 34 * s, 34 * s, '#fff'); oval(g, k * 55 * s, -40 * s, 18 * s, 18 * s, '#222'); oval(g, k * 125 * s, -10 * s, 30 * s, 48 * s, '#e8473b'); }); oval(g, 0, 15 * s, 22 * s, 20 * s, '#e8473b'); rrect(g, -70 * s, 50 * s, 140 * s, 30 * s, 15 * s, '#fff'); g.restore(); },
  bangDen(g, x, y, s = 1, o = {}) { rrect(g, x - 130 * s, y - 50 * s, 260 * s, 100 * s, 10 * s, o.mau || '#d9463b'); text(g, o.chu || 'CẤP CỨU', x, y, { size: 46 * s, font: FONT, weight: 800, color: '#fff' }); light(g, x, y, 220 * s, o.mau || '#ff5a4e', 0.3); },
  dongho(g, x, y, s = 1, o = {}) { oval(g, x, y, 60 * s, 60 * s, '#f6f1e6'); g.lineWidth = 6 * s; g.strokeStyle = '#5a5047'; g.beginPath(); g.arc(x, y, 60 * s, 0, Math.PI * 2); g.stroke(); const t = o.t || 0, h = o.gio ?? 3, m = o.phut ?? (t * 30) % 60; line(g, [[x, y], [x + Math.sin(h / 12 * Math.PI * 2) * 30 * s, y - Math.cos(h / 12 * Math.PI * 2) * 30 * s]], 6 * s, '#3a332c'); line(g, [[x, y], [x + Math.sin(m / 60 * Math.PI * 2) * 45 * s, y - Math.cos(m / 60 * Math.PI * 2) * 45 * s]], 4 * s, '#3a332c'); },
  quat(g, x, y, s = 1, o = {}) { line(g, [[x, y - 60 * s], [x, y]], 6 * s, '#6c6f78'); const a = (o.t || 0) * 8; for (let i = 0; i < 3; i++) oval(g, x + Math.cos(a + i * 2.1) * 70 * s, y + Math.sin(a + i * 2.1) * 10 * s, 70 * s, 12 * s, '#c9c3b8', 0); oval(g, x, y, 14 * s, 10 * s, '#6c6f78'); },
  trung(g, x, y, s = 1, o = {}) { oval(g, x, y, 70 * s, 26 * s, '#a77a4c'); const n = o.n ?? 6; for (let i = 0; i < n; i++) oval(g, x + (i - (n - 1) / 2) * 20 * s, y - 18 * s - (i % 2) * 10 * s, 13 * s, 17 * s, '#f6ead6'); },
  bong(g, x, y, s = 1) { oval(g, x, y, 34 * s, 34 * s, '#f4f1ea'); star(g, x, y, 13 * s, '#2a2a30'); },
  ghe(g, x, y, s = 1, o = {}) { const c = o.mau || '#5f7a9a'; rrect(g, x - 45 * s, y - 95 * s, 90 * s, 14 * s, 4 * s, c); rrect(g, x - 45 * s, y - 190 * s, 90 * s, 70 * s, 8 * s, c); line(g, [[x - 38 * s, y - 85 * s], [x - 40 * s, y]], 7 * s, shade(c, -0.25)); line(g, [[x + 38 * s, y - 85 * s], [x + 40 * s, y]], 7 * s, shade(c, -0.25)); },
  ban(g, x, y, s = 1, o = {}) { const w = (o.w || 320) * s; rrect(g, x - w / 2, y - 120 * s, w, 20 * s, 4 * s, o.mau || PAL.go); line(g, [[x - w / 2 + 20 * s, y - 100 * s], [x - w / 2 + 20 * s, y]], 10 * s, PAL.go2); line(g, [[x + w / 2 - 20 * s, y - 100 * s], [x + w / 2 - 20 * s, y]], 10 * s, PAL.go2); },
  tim(g, x, y, s = 1, o = {}) { const k = s * (1 + Math.max(0, Math.sin((o.t || 0) * 7)) ** 6 * 0.15); g.fillStyle = o.mau || '#ff4a55'; g.beginPath(); g.moveTo(x, y + 45 * k); g.bezierCurveTo(x - 85 * k, y - 10 * k, x - 35 * k, y - 75 * k, x, y - 25 * k); g.bezierCurveTo(x + 35 * k, y - 75 * k, x + 85 * k, y - 10 * k, x, y + 45 * k); g.fill(); },
  ruoi(g, x, y, s = 1, o = {}) { const t = o.t || 0, fl = o.dong ? 0.6 : Math.sin(t * 60) * 0.5 + 0.5; g.save(); g.globalAlpha *= 0.55; oval(g, x - 9 * s, y - 10 * s, 12 * s, 6 * s * (0.5 + fl), '#dfe8f0', -0.5); oval(g, x + 9 * s, y - 10 * s, 12 * s, 6 * s * (0.5 + fl), '#dfe8f0', 0.5); g.restore(); oval(g, x, y, 9 * s, 7 * s, '#1c1c22'); oval(g, x + 8 * s, y - 2 * s, 5 * s, 5 * s, '#7a2a22'); },
  banco(g, x, y, s = 1, o = {}) { rrect(g, x - 150 * s, y - 100 * s, 300 * s, 200 * s, 8 * s, '#d9a95e'); g.strokeStyle = '#7a4a26'; g.lineWidth = 2 * s; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(x - 130 * s + i * 32.5 * s, y - 85 * s); g.lineTo(x - 130 * s + i * 32.5 * s, y + 85 * s); g.stroke(); } for (let j = 0; j <= 9; j++) { g.beginPath(); g.moveTo(x - 130 * s, y - 85 * s + j * 18.9 * s); g.lineTo(x + 130 * s, y - 85 * s + j * 18.9 * s); g.stroke(); } const P = [[-2, -4, 0], [1, -4, 0], [3, -2, 0], [-1, 3, 1], [2, 4, 1], [0, 2, 1], [-3, 1, 1]]; P.forEach(([a, b, r]) => { oval(g, x + a * 32.5 * s, y + b * 18.9 * s, 13 * s, 13 * s, '#f4e6c8'); g.lineWidth = 3 * s; g.strokeStyle = r ? '#c0392b' : '#222'; g.beginPath(); g.arc(x + a * 32.5 * s, y + b * 18.9 * s, 10 * s, 0, 7); g.stroke(); }); },
  oc(g, x, y, s = 1, o = {}) { const t = o.t || 0, a = (o.quay ?? 0) * t + (o.rot || 0); g.save(); g.translate(x, y); g.rotate(a); rrect(g, -9 * s, 0, 18 * s, 50 * s, 3 * s, '#b8bec8'); for (let i = 0; i < 6; i++) line(g, [[-9 * s, 8 * s + i * 7 * s], [9 * s, 12 * s + i * 7 * s]], 2 * s, '#7c838e'); oval(g, 0, 0, 22 * s, 9 * s, '#d4d9e0'); line(g, [[-10 * s, 0], [10 * s, 0]], 3 * s, '#6c727c'); g.restore(); },
  xedap(g, x, y, s = 1, o = {}) { const c = o.mau || '#e8473b'; g.lineWidth = 6 * s; g.strokeStyle = '#2a2a30'; [-60, 60].forEach((dx) => { g.beginPath(); g.arc(x + dx * s, y - 38 * s, 38 * s, 0, 7); g.stroke(); }); line(g, [[x - 60 * s, y - 38 * s], [x - 10 * s, y - 38 * s], [x + 25 * s, y - 85 * s], [x - 25 * s, y - 85 * s], [x - 60 * s, y - 38 * s]], 7 * s, c); line(g, [[x - 10 * s, y - 38 * s], [x - 32 * s, y - 100 * s]], 7 * s, c); line(g, [[x + 25 * s, y - 85 * s], [x + 60 * s, y - 38 * s]], 7 * s, c); rrect(g, x - 48 * s, y - 108 * s, 32 * s, 10 * s, 4 * s, '#2a2a30'); line(g, [[x + 25 * s, y - 85 * s], [x + 22 * s, y - 112 * s], [x + 40 * s, y - 115 * s]], 6 * s, '#2a2a30'); },
  lancan(g, x, y, s = 1, o = {}) { const w = (o.w || 600) * s, nghieng = o.nghieng || 0; g.save(); g.translate(x, y); g.rotate(nghieng); line(g, [[-w / 2, -90 * s], [w / 2, -90 * s]], 10 * s, o.mau || '#5f7a9a'); line(g, [[-w / 2, -45 * s], [w / 2, -45 * s]], 6 * s, o.mau || '#5f7a9a'); for (let i = 0; i <= 6; i++) line(g, [[-w / 2 + i * w / 6, -90 * s], [-w / 2 + i * w / 6, 0]], 7 * s, shade(o.mau || '#5f7a9a', -0.2)); g.restore(); },
  hopsua(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot ?? (o.t || 0) * (o.quay ?? 0)); rrect(g, -32 * s, -50 * s, 64 * s, 100 * s, 6 * s, '#f4f6f8'); g.fillStyle = '#4f8ad9'; g.fillRect(-32 * s, -5 * s, 64 * s, 40 * s); g.fillStyle = '#e8eef4'; g.beginPath(); g.moveTo(-32 * s, -50 * s); g.lineTo(0, -72 * s); g.lineTo(32 * s, -50 * s); g.fill(); line(g, [[12 * s, -60 * s], [24 * s, -98 * s]], 5 * s, '#e8473b'); text(g, 'SỮA', 0, 15 * s, { size: 22 * s, font: FONT, weight: 800, color: '#fff' }); if (o.giot) { for (let i = 0; i < 4; i++) oval(g, 36 * s + i * 14 * s, -30 * s + i * 10 * s, 6 * s, 8 * s, '#ffffff'); } g.restore(); },
  chen(g, x, y, s = 1, o = {}) { if (o.vo) { const r = [[-60, 0, -0.5], [-15, 6, 0.3], [35, -4, 1.2], [70, 4, -0.9]]; r.forEach(([dx, dy, a]) => { g.save(); g.translate(x + dx * s, y + dy * s); g.rotate(a); g.fillStyle = '#eef2f6'; g.beginPath(); g.moveTo(-22 * s, 0); g.lineTo(18 * s, -8 * s); g.lineTo(10 * s, 10 * s); g.closePath(); g.fill(); g.strokeStyle = '#4f7ab0'; g.lineWidth = 3 * s; g.stroke(); g.restore(); }); return; } g.save(); g.translate(x, y); g.rotate(o.rot ?? (o.t || 0) * (o.quay ?? 0)); g.beginPath(); g.arc(0, -10 * s, 48 * s, 0, Math.PI); g.fillStyle = '#eef2f6'; g.fill(); oval(g, 0, -10 * s, 48 * s, 12 * s, '#f8fafc'); g.strokeStyle = '#4f7ab0'; g.lineWidth = 4 * s; g.beginPath(); g.arc(0, -10 * s, 40 * s, 0.3, Math.PI - 0.3); g.stroke(); g.restore(); },
  giay(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.05); rrect(g, -140 * s, -180 * s, 280 * s, 360 * s, 8 * s, '#f7f2e7'); text(g, o.tieude || 'BÀI KIỂM TRA MÔN TOÁN', 0, -140 * s, { size: 20 * s, font: FONT_UI, weight: 800, color: '#2a2a30' }); for (let i = 0; i < 8; i++) { g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo(-110 * s + j * 18 * s, -90 * s + i * 32 * s + Math.sin(j + i) * 3 * s); g.lineWidth = 3 * s; g.strokeStyle = '#7a7368'; g.stroke(); } if (o.diem !== undefined) { text(g, String(o.diem), 85 * s, -95 * s, { size: 90 * s, font: FONT, weight: 800, color: '#e0362c' }); g.lineWidth = 5 * s; g.strokeStyle = '#e0362c'; g.beginPath(); g.ellipse(85 * s, -92 * s, 55 * s, 48 * s, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); },
};

// ---------- cac boi canh
function windowGrille(g, x, y, w, h, o = {}) {
  const sky = o.dem ? [['#24304e', 0], ['#3c3a5c', 1]] : [['#cfe0ea', 0], ['#efe6d4', 1]];
  rrect(g, x - 14, y - 14, w + 28, h + 28, 6, o.khung || '#b9a6c9');
  g.fillStyle = linGrad(g, 0, y, 0, y + h, sky.map(([c, k]) => [k, c])); g.fillRect(x, y, w, h);
  if (!o.dem) light(g, x + w * 0.5, y + h * 0.4, w * 0.8, '#fff6dc', 0.35);
  g.strokeStyle = o.sat || '#efe6f2'; g.lineWidth = 5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + (w * i) / 6, y); g.lineTo(x + (w * i) / 6, y + h); g.stroke(); }
  for (let j = 0; j < 3; j++) { const yy = y + h * (0.2 + j * 0.3); g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(x + (w * i) / 6, yy); g.quadraticCurveTo(x + (w * (i + 0.5)) / 6, yy - 22, x + (w * (i + 1)) / 6, yy); } g.stroke(); }
  // rem
  g.fillStyle = alpha(o.rem || '#c8b6dc', 0.9); g.fillRect(x - 40, y - 30, 46, h + 60); g.fillRect(x + w - 6, y - 30, 46, h + 60);
}
function frame(g, x, y, w, h, c = '#7a6a5a') { rrect(g, x, y, w, h, 3, c); rrect(g, x + 8, y + 8, w - 16, h - 16, 2, '#d8c9b5'); oval(g, x + w / 2, y + h * 0.45, w * 0.18, w * 0.18, '#6e6458'); rrect(g, x + w * 0.25, y + h * 0.62, w * 0.5, h * 0.3, w * 0.2, '#6e6458'); }
function crowd(g, gy, o = {}) { const r = rng(o.seed || 7), n = o.n || 26; for (let i = 0; i < n; i++) { const x = X0 + (X1() - X0) * (i + r() * 0.6) / n, s = 0.6 + r() * 0.5, R = 46 * s, by = gy - 10 * s - r() * 40; const c = ['#7d7a8c', '#8a7f78', '#6f7f78', '#857a92', '#9a8f84'][i % 5]; rrect(g, x - R * 0.55, by - R * 1.4, R * 1.1, R * 1.4, R * 0.3, c); oval(g, x, by - R * 2.1, R, R, '#17151c'); oval(g, x - R * 0.3, by - R * 2.1, R * 0.13, R * 0.18, alpha('#fff', 0.8)); oval(g, x + R * 0.3, by - R * 2.1, R * 0.13, R * 0.18, alpha('#fff', 0.8)); } }
function bokeh(g, o = {}) { const r = rng(o.seed || 3), n = o.n || 40; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = X0 + r() * (X1() - X0), y = (o.y0 ?? 0) + r() * (o.h ?? E.H * 0.6), rr = 14 + r() * 40, c = (o.cols || ['#ffcf6b', '#ff9a3c', '#ff6a5a'])[i % (o.cols || [1, 2, 3]).length]; g.fillStyle = alpha(c, 0.18 + r() * 0.25); g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } g.restore(); }

export const EXTRA = {}; // boi canh bo sung (gsb.js dang ky)
export function set(g, kind = 'phongkhach', o = {}) {
  const gy = GY(), w = W(), h = H(), M = { gy, kind };
  switch (kind) {
    case 'phongkhach': {
      wall(g, o.dem ? '#a99c8f' : PAL.tuong); floor(g, o.dem ? '#8a7b6a' : PAL.san);
      windowGrille(g, w * 0.3, h * 0.12, w * 0.24, h * 0.42, o);
      frame(g, w * 0.6, h * 0.1, 70, 90); frame(g, w * 0.66, h * 0.08, 60, 75, '#8a5a3a');
      PROPS.lich(g, w * 0.72, h * 0.12, 0.7, { so: o.so ?? 18 });
      rrect(g, w * 0.05, gy - 110, w * 0.2, 110, 6, '#8a6a52'); rrect(g, w * 0.05, gy - 110, w * 0.2, 12, 4, '#7a5a44'); PROPS.tv(g, w * 0.15, gy - 110, 1);
      PROPS.cay(g, w * 0.02, gy, 1.2); PROPS.tulanh(g, w * 0.84, gy, 1.05);
      rrect(g, w * 0.4, gy - 70, w * 0.22, 14, 4, PAL.go); line(g, [[w * 0.42, gy - 56], [w * 0.42, gy]], 8, PAL.go2); line(g, [[w * 0.6, gy - 56], [w * 0.6, gy]], 8, PAL.go2);
      if (o.dem) { g.fillStyle = 'rgba(30,20,50,0.35)'; g.fillRect(X0, -200, X1() - X0, h + 400); light(g, w * 0.5, h * 0.05, w * 0.5, '#ffe2a8', 0.35); }
      M.window = [w * 0.42, gy]; M.tv = [w * 0.15, gy]; M.tulanh = [w * 0.84, gy]; M.ban = [w * 0.51, gy]; M.lich = [w * 0.72, h * 0.12]; break;
    }
    case 'phongngu': {
      wall(g, o.dem ? '#4a4566' : '#d6cbd9'); floor(g, o.dem ? '#3c3650' : '#b8a8a0');
      windowGrille(g, w * 0.58, h * 0.12, w * 0.2, h * 0.36, { ...o, khung: '#a6a0b8' });
      rrect(g, w * 0.1, gy - 150, w * 0.42, 120, 18, o.dem ? '#5d6b92' : '#8fb0d8'); rrect(g, w * 0.1, gy - 175, w * 0.1, 50, 18, '#f0ece4'); rrect(g, w * 0.08, gy - 260, 30, 260, 8, '#8a6a52'); rrect(g, w * 0.1, gy - 30, w * 0.42, 30, 6, '#8a6a52');
      rrect(g, w * 0.82, gy - 120, 120, 120, 8, '#8a6a52'); rrect(g, w * 0.84, gy - 210, 18, 90, 4, '#6c6f78'); oval(g, w * 0.845, gy - 220, 50, 28, '#f6e2b0'); if (o.dem) light(g, w * 0.845, gy - 220, 260, '#ffd38a', 0.45);
      if (o.dem) { g.fillStyle = 'rgba(20,15,45,0.25)'; g.fillRect(X0, -200, X1() - X0, h + 400); }
      M.giuong = [w * 0.3, gy - 150]; M.window = [w * 0.68, gy]; break;
    }
    case 'bep': {
      wall(g, '#e2d8c6'); floor(g, '#b9a894');
      for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) rrect(g, w * 0.08 + i * 60, h * 0.34 + j * 46, 56, 42, 2, j % 2 === i % 2 ? '#d7e3e6' : '#e8eef0');
      rrect(g, w * 0.05, gy - 170, w * 0.6, 170, 6, '#8a6a52'); rrect(g, w * 0.05, gy - 182, w * 0.6, 16, 4, '#d9d2c4'); oval(g, w * 0.25, gy - 200, 60, 16, '#3a3a40'); rrect(g, w * 0.21, gy - 260, 80, 60, 10, '#9aa0aa');
      PROPS.tulanh(g, w * 0.8, gy, 1.05); rrect(g, w * 0.3, gy - 70, 340, 14, 4, PAL.go); PROPS.mam(g, w * 0.38, gy - 80, 0.6);
      M.bep = [w * 0.25, gy]; M.ban = [w * 0.38, gy]; break;
    }
    case 'lophoc': case 'phongthi': {
      wall(g, '#d3cfc2'); floor(g, '#b5a894'); g.fillStyle = '#bfb9a8'; g.fillRect(X0, gy - 90, X1() - X0, 90);
      rrect(g, w * 0.22, h * 0.08, w * 0.56, h * 0.36, 8, '#7a5a40'); rrect(g, w * 0.235, h * 0.095, w * 0.53, h * 0.33, 4, PAL.bang);
      const lines = String(o.bang ?? (kind === 'phongthi' ? 'KỲ THI TỐT NGHIỆP THPT' : 'Thứ hai, ngày ...|Điểm danh')).split('|');
      lines.forEach((l, i) => text(g, l, w * 0.26, h * 0.15 + i * 44, { size: 34, font: FONT_UI, weight: 600, color: alpha('#f1efe6', 0.85), align: 'left' }));
      for (let i = 0; i < 2; i++) windowGrille(g, i ? w * 0.86 : w * 0.02, h * 0.12, w * 0.12, h * 0.36, { khung: '#a8b4a0', rem: 'rgba(0,0,0,0)', sat: '#e8ece4' });
      PROPS.quat(g, w * 0.5, -10, 1.2, { t: o.t });
      for (let i = 0; i < 4; i++) { const bx = w * (0.12 + i * 0.26); rrect(g, bx - 110, gy - 40, 220, 16, 4, PAL.go); line(g, [[bx - 95, gy - 24], [bx - 95, gy + 30]], 8, PAL.go2); line(g, [[bx + 95, gy - 24], [bx + 95, gy + 30]], 8, PAL.go2); }
      M.bang = [w * 0.5, gy]; M.ban = [w * 0.38, gy]; break;
    }
    case 'hanhlang': {
      wall(g, PAL.vangTruong); floor(g, '#c9b98f', '#a8996f');
      g.fillStyle = '#d8bf7f'; g.beginPath(); g.moveTo(w * 0.45, h * 0.3); g.lineTo(w * 0.55, h * 0.3); g.lineTo(w * 0.55, gy - 120); g.lineTo(w * 0.45, gy - 120); g.fill();
      light(g, w * 0.5, h * 0.4, h * 0.4, '#fff6dc', 0.5);
      for (let i = 0; i < 4; i++) { const dx = w * (0.06 + i * 0.12), sc = 1 - i * 0.18; rrect(g, dx, gy - 330 * sc, 120 * sc, 330 * sc, 4, '#6f8296'); rrect(g, w - dx - 120 * sc, gy - 330 * sc, 120 * sc, 330 * sc, 4, '#6f8296'); }
      for (let i = 0; i < 3; i++) rrect(g, w * (0.18 + i * 0.12), h * 0.12, 70, 120, 4, '#f3efe2');
      M.cua = [w * 0.12, gy]; break;
    }
    case 'santruong': case 'congtruong': {
      g.fillStyle = linGrad(g, 0, -200, 0, gy, [[0, '#cfe3ee'], [1, '#f2e8d2']]); g.fillRect(X0, -200, X1() - X0, gy + 200); floor(g, '#d2c4a8', '#b9aa8a');
      rrect(g, X0, h * 0.18, X1() - X0, gy - h * 0.18 - 20, 0, PAL.vangTruong); for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) rrect(g, X0 + 60 + i * 140, h * 0.24 + j * 130, 70, 90, 4, '#7c93a8');
      g.fillStyle = '#b5543a'; g.fillRect(X0, h * 0.15, X1() - X0, 30);
      if (kind === 'congtruong') { rrect(g, w * 0.2, h * 0.06, w * 0.6, 90, 8, '#2f5f9a'); text(g, o.ten || 'TRƯỜNG THCS HOA SEN', w * 0.5, h * 0.06 + 45, { size: 52, font: FONT, weight: 800, color: '#fff' }); rrect(g, w * 0.18, h * 0.06, 40, gy - h * 0.06, 4, '#cfc6b4'); rrect(g, w * 0.8, h * 0.06, 40, gy - h * 0.06, 4, '#cfc6b4'); }
      line(g, [[w * 0.86, gy], [w * 0.86, h * 0.05]], 8, '#a8a8ac'); g.fillStyle = '#d9372f'; g.fillRect(w * 0.86, h * 0.05, 120, 80); star(g, w * 0.86 + 60, h * 0.05 + 40, 24, '#ffd34d');
      rrect(g, w * 0.08 - 22, gy - 260, 44, 260, 10, '#7a5a40'); for (let i = 0; i < 7; i++) oval(g, w * 0.08 + (i - 3) * 60, gy - 300 - Math.abs(i - 3) * -12, 90, 70, i % 2 ? '#6e9a54' : '#5e8a48');
      M.cot = [w * 0.86, gy]; break;
    }
    case 'hem': {
      wall(g, o.dem ? '#5e5870' : '#cfc6b8'); floor(g, o.dem ? '#4a4558' : '#a9a294');
      for (let i = 0; i < 6; i++) { const x = X0 + 120 + i * 380; rrect(g, x, h * 0.05, 300, gy - h * 0.05, 4, o.dem ? (i % 2 ? '#6b6580' : '#625d78') : (i % 2 ? '#e2d6c2' : '#d6cdbd')); rrect(g, x + 40, gy - 260, 220, 260, 4, o.dem ? '#4c4860' : '#9a9aa2'); for (let k = 0; k < 9; k++) line(g, [[x + 40, gy - 250 + k * 28], [x + 260, gy - 250 + k * 28]], 3, o.dem ? '#3e3a52' : '#8a8a92'); rrect(g, x + 70, h * 0.14, 160, 110, 4, o.dem ? '#ffcf7a' : '#9fb6c8'); if (o.dem) light(g, x + 150, h * 0.2, 200, '#ffcf7a', 0.25); }
      g.save(); g.strokeStyle = '#2e2a30'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(X0, h * (0.08 + k * 0.03)); g.quadraticCurveTo(w * 0.5, h * (0.16 + k * 0.03), X1(), h * (0.06 + k * 0.03)); g.stroke(); } g.restore();
      PROPS.xemay(g, w * 0.78, gy, 1.1, { mau: '#5b6f8a' }); PROPS.cay(g, w * 0.08, gy, 0.9);
      if (o.dem) { g.fillStyle = 'rgba(25,18,50,0.3)'; g.fillRect(X0, -200, X1() - X0, h + 400); line(g, [[w * 0.3, gy], [w * 0.3, h * 0.12]], 8, '#3a3540'); light(g, w * 0.3, h * 0.14, 420, '#ffcf7a', 0.35); }
      M.xemay = [w * 0.78, gy]; break;
    }
    case 'chodem': case 'pholongden': {
      fillSky(g, ['#231d33', '#3a2f4e']); floor(g, '#3a3244', '#2a2433');
      for (let i = 0; i < 10; i++) { const x = X0 + i * 260; rrect(g, x, h * 0.1 + (i % 3) * 30, 230, gy - h * 0.1, 4, i % 2 ? '#4a3d5c' : '#43385a'); for (let k = 0; k < 6; k++) rrect(g, x + 20 + (k % 3) * 70, h * 0.15 + (i % 3) * 30 + Math.floor(k / 3) * 90, 50, 60, 3, alpha(['#ffcf6b', '#ff9a5a', '#ffd9a0'][(i + k) % 3], 0.5)); rrect(g, x + 10, h * 0.42, 210, 26, 4, ['#d9463b', '#2f7a9a', '#e8a33a', '#7a4ad9'][i % 4]); }
      bokeh(g, { n: 60, h: h * 0.7, seed: 5 });
      if (kind === 'pholongden') { const r = rng(9); for (let i = 0; i < 16; i++) { const x = X0 + 80 + i * 150, y = h * (0.12 + r() * 0.3), k = i % 3; if (k === 0) PROPS.longdenSao(g, x, y, 0.55 + r() * 0.3, { mau: ['#e8473b', '#f2b33c'][i % 2] }); else if (k === 1) PROPS.longdenCa(g, x, y, 0.55 + r() * 0.2); else PROPS.longdenTron(g, x, y, 0.55 + r() * 0.3, { mau: ['#ffcf4a', '#ff8a4a', '#ff6a8a'][i % 3] }); } }
      else { for (let i = 0; i < 6; i++) { const x = X0 + 200 + i * 420; rrect(g, x - 120, gy - 160, 240, 120, 6, '#6a4a3a'); g.fillStyle = ['#d9463b', '#2f8a6a', '#e8a33a'][i % 3]; g.beginPath(); g.moveTo(x - 150, gy - 200); g.lineTo(x + 150, gy - 200); g.lineTo(x + 130, gy - 250); g.lineTo(x - 130, gy - 250); g.fill(); light(g, x, gy - 180, 260, '#ffcf6b', 0.35); } }
      crowd(g, gy + 30, { n: 22, seed: 11 });
      M.pho = [w * 0.5, gy]; break;
    }
    case 'bantho': {
      wall(g, '#7a3a32'); floor(g, '#5a2e28');
      for (let i = 0; i < 2; i++) { rrect(g, w * (0.16 + i * 0.64), h * 0.04, 70, h * 0.6, 4, '#c0392b'); for (let k = 0; k < 6; k++) oval(g, w * (0.16 + i * 0.64) + 35, h * 0.1 + k * 90, 16, 16, '#f2c94c'); }
      rrect(g, w * 0.36, h * 0.06, w * 0.28, h * 0.26, 6, '#5a2a24'); frame(g, w * 0.41, h * 0.09, 120, 150, '#a8803a'); frame(g, w * 0.53, h * 0.09, 120, 150, '#a8803a');
      rrect(g, w * 0.22, gy - 220, w * 0.56, 40, 6, '#8a4a2a'); rrect(g, w * 0.24, gy - 180, w * 0.52, 180, 4, '#6e3a24'); g.fillStyle = '#d9a23a'; g.fillRect(w * 0.24, gy - 180, w * 0.52, 10);
      PROPS.mam(g, w * 0.33, gy - 225, 0.75); PROPS.nhang(g, w * 0.5, gy - 220, 0.9, { t: o.t }); PROPS.banhbo(g, w * 0.66, gy - 225, 0.9, { n: o.banh ?? 7 }); PROPS.nen(g, w * 0.26, gy - 220, 0.9); PROPS.nen(g, w * 0.74, gy - 220, 0.9);
      light(g, w * 0.5, gy - 300, h * 0.6, '#ffb04a', 0.18);
      M.bantho = [w * 0.5, gy - 225]; M.banh = [w * 0.66, gy - 225]; break;
    }
    case 'benhvien': {
      wall(g, '#dfe6e0'); floor(g, '#c2cbc6', '#a9b3ae'); g.fillStyle = '#9fc2b4'; g.fillRect(X0, gy - 120, X1() - X0, 18);
      for (let i = 0; i < 5; i++) { const x = X0 + 200 + i * 520; rrect(g, x, gy - 340, 170, 340, 4, '#a9c0cc'); rrect(g, x + 115, gy - 360 - 0, 20, 20, 3, '#cfd9de'); }
      PROPS.bangDen(g, w * 0.5, h * 0.14, 1, { chu: o.ten || 'CẤP CỨU' });
      for (let i = 0; i < 2; i++) { const x = w * (0.18 + i * 0.6); rrect(g, x - 120, gy - 80, 240, 16, 4, '#6f8a9a'); line(g, [[x - 100, gy - 64], [x - 100, gy]], 7, '#5a6f7c'); line(g, [[x + 100, gy - 64], [x + 100, gy]], 7, '#5a6f7c'); }
      light(g, w * 0.5, -40, h * 0.8, '#ffffff', 0.25); M.cua = [w * 0.5, gy]; break;
    }
    case 'duong': {
      if (o.dem) fillSky(g, ['#1f2340', '#3a3458']); else fillSky(g, ['#bcd6e6', '#f0e4cc']);
      for (let i = 0; i < 9; i++) { const x = X0 + i * 290, hh = h * (0.35 + (i * 37 % 5) * 0.06); rrect(g, x, gy - 120 - hh, 260, hh, 3, o.dem ? ['#3e3a58', '#463f62', '#38354f'][i % 3] : ['#e2c9a8', '#cfd6c2', '#e6d2c8'][i % 3]); for (let k = 0; k < 8; k++) rrect(g, x + 20 + (k % 3) * 80, gy - 100 - hh + 30 + Math.floor(k / 3) * 80, 50, 50, 3, o.dem ? alpha('#ffcf6b', (k + i) % 3 ? 0.65 : 0.15) : '#8aa6ba'); }
      g.fillStyle = o.dem ? '#4a4558' : '#bdb3a2'; g.fillRect(X0, gy - 120, X1() - X0, 50); g.fillStyle = o.dem ? '#2c2a36' : '#6f6e74'; g.fillRect(X0, gy - 70, X1() - X0, h);
      for (let i = 0; i < 12; i++) rrect(g, X0 + i * 220, gy + 30, 110, 10, 3, alpha('#f2efe6', 0.7));
      if (o.xe !== false) { rrect(g, w * 0.55, gy - 250, 520, 220, 26, '#e8b53a'); for (let k = 0; k < 5; k++) rrect(g, w * 0.55 + 30 + k * 95, gy - 225, 80, 80, 6, o.dem ? '#ffe2a0' : '#9fc0d8'); oval(g, w * 0.55 + 110, gy - 30, 40, 40, '#222'); oval(g, w * 0.55 + 410, gy - 30, 40, 40, '#222'); PROPS.xemay(g, w * 0.2, gy + 10, 1, { mau: '#b84a3a' }); PROPS.xemay(g, w * 0.35, gy + 20, 0.95, { mau: '#3a6a9a' }); }
      if (o.dem) { line(g, [[w * 0.1, gy - 120], [w * 0.1, h * 0.1]], 8, '#3a3540'); light(g, w * 0.1, h * 0.12, 380, '#ffcf7a', 0.4); bokeh(g, { n: 30, seed: 4, y0: h * 0.2, h: h * 0.5 }); }
      M.duong = [w * 0.5, gy]; break;
    }
    case 'quan': { // quan nuoc via he
      wall(g, '#d8c9b2'); floor(g, '#b0a28c');
      rrect(g, X0, h * 0.05, X1() - X0, 60, 0, '#2f7a6a'); text(g, o.ten || 'TRÀ ĐÁ – CÀ PHÊ', w * 0.5, h * 0.05 + 30, { size: 40, font: FONT, weight: 800, color: '#fff' });
      for (let i = 0; i < 4; i++) { const x = w * (0.15 + i * 0.24); PROPS.ghe(g, x - 50, gy, 0.7, { mau: '#3a6aa8' }); rrect(g, x - 60, gy - 90, 120, 12, 4, '#3a6aa8'); }
      PROPS.cay(g, w * 0.95, gy, 1.1); M.ban = [w * 0.39, gy]; break;
    }
    case 'sanvandong': {
      g.fillStyle = linGrad(g, 0, -200, 0, h * 0.4, [[0, '#bcd8ea'], [1, '#eef0e6']]); g.fillRect(X0, -200, X1() - X0, h * 0.6);
      for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#a9b0b8' : '#b8bec6'; g.fillRect(X0, h * (0.08 + k * 0.075), X1() - X0, h * 0.075); }
      crowd(g, h * 0.47, { n: 34, seed: 21 });
      g.fillStyle = '#5f7a9a'; g.fillRect(X0, h * 0.47, X1() - X0, 12); for (let i = 0; i < 24; i++) g.fillRect(X0 + i * 110, h * 0.47, 8, h * 0.08);
      g.fillStyle = '#8fbf6a'; g.fillRect(X0, h * 0.55, X1() - X0, h * 0.06);
      g.fillStyle = '#c8553d'; g.fillRect(X0, h * 0.61, X1() - X0, h);
      for (let i = 0; i < 6; i++) { const yy = h * 0.61 + i * (h * 0.4 / 6) * (1 + i * 0.25); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(X0, yy, X1() - X0, 4 + i); }
      for (let i = 0; i < 8; i++) { line(g, [[w * (0.1 + i * 0.11), h * 0.1], [w * (0.1 + i * 0.11), h * 0.04]], 3, '#888'); g.fillStyle = i % 2 ? '#d9372f' : '#ffd34d'; g.fillRect(w * (0.1 + i * 0.11), h * 0.04, 40, 26); }
      M.lancan = [w * 0.5, h * 0.47]; M.duong = [w * 0.5, gy]; break;
    }
    case 'navy': case 'void': {
      fillSky(g, [PAL.navy2, PAL.navy]); const r = rng(2); g.save(); g.globalAlpha = 0.22; for (let i = 0; i < 26; i++) oval(g, r() * w, r() * h, 2 + r() * 3, 2 + r() * 3, '#cfd4ff'); g.restore(); light(g, w * 0.5, h * 0.45, h * 0.7, '#6a6aa8', 0.12); break;
    }
    case 'tim': { fillSky(g, ['#4a3a5e', '#2e2640']); light(g, w * 0.5, h * 0.5, h * 0.7, '#a07ad0', 0.15); break; }
    case 'trang': { fillSky(g, ['#f3eee6', '#e6ded2']); break; }
    default: if (EXTRA[kind]) EXTRA[kind](g, o, M, { wall, floor, fillSky, windowGrille, crowd, bokeh, GY, X0, X1 }); else { wall(g, PAL.tuong); floor(g, PAL.san); }
  }
  if (o.dem && ['bep', 'lophoc', 'phongthi', 'hanhlang', 'benhvien', 'bantho', 'quan', 'santruong', 'congtruong'].includes(kind)) { g.fillStyle = 'rgba(28,20,52,0.38)'; g.fillRect(X0, -200, X1() - X0, h + 400); light(g, w * 0.5, h * 0.08, w * 0.45, '#ffe2a8', 0.3); }
  if (o.mua) { const r = rng(4); g.save(); g.strokeStyle = 'rgba(220,230,255,0.4)'; g.lineWidth = 2; for (let i = 0; i < 140; i++) { const x = r() * w, y = (r() * h + (o.t || 0) * 900) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 30); g.stroke(); } g.restore(); }
  return M;
}
function fillSky(g, cols) { g.fillStyle = linGrad(g, 0, -100, 0, E.H + 100, [[0, cols[0]], [1, cols[1]]]); g.fillRect(X0, -200, X1() - X0, E.H + 400); }
