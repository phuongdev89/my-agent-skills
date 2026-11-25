// vn.js — THU VIEN BOI CANH + DO VAT VIET NAM MO RONG (dung chung cho cac goi giaosubut / nguechngoac / chipsieunang)
// Moi boi canh nhan setArgs chung: gio ('sang' | 'chieu' | 'dem'), dem (= gio 'dem'), mua, seed, va tham so rieng (xem references/mau-canh.md).
// Tong mau tu dong theo goi (E.cfg.pack): giaosubut = dem tim dien anh, nguechngoac = mauve hoang hon, chipsieunang = nang am sepia.
import { E, clamp, lerp, rng, noise, alpha, shade, mix, linGrad, radGrad, text } from '/engine/core.js';
import { rrect, oval, line, light, FONT, FONT_UI } from './ink.js';
import { set, PROPS, EXTRA } from './sets.js';
import { HOOKS } from './templates.js';
import { setRim } from './nguoi.js';

const X0 = -300, X1 = () => E.W + 300;
const PROD = ['#e8533f', '#f2b230', '#3a8fd9', '#4fb36b', '#e77fb0', '#f08a2c', '#9b6ad6', '#e9e2cf', '#c94a6a', '#2fb5b0'];
const isDem = (o) => o.dem || o.gio === 'dem';
const gioOf = (o) => (isDem(o) ? 'dem' : o.gio || 'sang');

// ---------------------------------------------------------------- tro giup ve
function band(g, top, bot, c1, c2) { g.fillStyle = linGrad(g, 0, top, 0, bot, [[0, c1], [1, c2 ?? c1]]); g.fillRect(X0, top, X1() - X0, bot - top); }
export function bauTroi(g, gio, top = -200, bot = E.H) {
  const C = { sang: ['#8ec5e8', '#f4e6c8'], chieu: ['#f3a65e', '#f6d7a0'], dem: ['#141a33', '#3b2f5c'] }[gio] || ['#8ec5e8', '#f4e6c8'];
  band(g, top, bot, C[0], C[1]);
  if (gio === 'dem') { const r = rng(11); for (let i = 0; i < 70; i++) oval(g, r() * E.W, r() * E.H * 0.45, 1 + r() * 1.8, 1 + r() * 1.8, alpha('#fff', 0.25 + r() * 0.55)); oval(g, E.W * 0.82, E.H * 0.14, 46, 46, '#f3ecd2'); light(g, E.W * 0.82, E.H * 0.14, 260, '#cfd8ff', 0.25); }
  else if (gio === 'chieu') { light(g, E.W * 0.72, E.H * 0.42, 520, '#ffb45a', 0.5); oval(g, E.W * 0.72, E.H * 0.42, 70, 70, '#ffd98a'); }
  else { light(g, E.W * 0.15, E.H * 0.05, 420, '#fff6d8', 0.35); }
}
function nhaXa(g, base, o = {}) { // dai nha pho xa (silhouette co cua so)
  const r = rng(o.seed || 5), dem = o.dem; let x = X0;
  while (x < X1()) { const w = 140 + r() * 160, h = 120 + r() * (o.cao || 260), c = o.mau || (dem ? ['#2a2846', '#332f52', '#262440'] : ['#c9b6a0', '#b9c4c8', '#d4c0b0'])[Math.floor(r() * 3)];
    rrect(g, x, base - h, w - 10, h + 40, 2, c);
    for (let yy = base - h + 22; yy < base - 30; yy += 44) for (let xx = x + 16; xx < x + w - 40; xx += 40) if (r() > 0.35) rrect(g, xx, yy, 20, 24, 2, dem ? alpha('#ffcf6b', r() > 0.5 ? 0.8 : 0.15) : alpha('#6f8aa0', 0.6));
    x += w; }
}
function denTran(g, y, n, on = true, mau = '#fffef4') { for (let i = 0; i < n; i++) { const x = (E.W / n) * (i + 0.5); rrect(g, x - 110, y, 220, 14, 6, on ? mau : '#4a4d62'); if (on) light(g, x, y + 10, 200, mau, 0.22); } }
function sanGach(g, gy, c1, c2, o = {}) { band(g, gy, E.H + 200, c1, c2); g.strokeStyle = o.ke || 'rgba(0,0,0,0.07)'; g.lineWidth = 3; for (let i = -10; i < 22; i++) { g.beginPath(); g.moveTo(E.W / 2 + (i - 6) * 80, gy); g.lineTo(E.W / 2 + (i - 6) * 240, E.H + 200); g.stroke(); } for (let k = 1; k < 6; k++) { const yy = gy + (E.H - gy) * (k / 6) ** 1.5; line(g, [[X0, yy], [X1(), yy]], 2, o.ke || 'rgba(0,0,0,0.06)'); } }
function cuaSo(g, x, y, w, h, o = {}) { // khung cua so + canh ngoai (pho | dong | bien | rung | mua)
  const k = o.khung || '#8a8ea0'; rrect(g, x - 12, y - 12, w + 24, h + 24, 6, k);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / E.W, h / E.H);
  bauTroi(g, o.gio || 'sang', 0, E.H);
  const v = o.canh || 'pho';
  if (v === 'pho') nhaXa(g, E.H * 0.95, { dem: o.gio === 'dem', seed: 3, cao: 500 });
  else if (v === 'dong') { band(g, E.H * 0.6, E.H, '#7fb05a', '#4f8a3c'); for (let i = 0; i < 8; i++) oval(g, i * 300, E.H * 0.6, 260, 60, '#5d8f48'); }
  else if (v === 'bien') { band(g, E.H * 0.6, E.H, '#2f7fb8', '#1d5a8a'); for (let i = 0; i < 20; i++) line(g, [[(i * 173) % E.W, E.H * (0.65 + (i % 5) * 0.06)], [(i * 173) % E.W + 90, E.H * (0.65 + (i % 5) * 0.06)]], 6, alpha('#fff', 0.4)); }
  else if (v === 'rung') { for (let i = 0; i < 14; i++) { const xx = i * 150, hh = 300 + (i * 97) % 300; g.fillStyle = '#2f5a3c'; g.beginPath(); g.moveTo(xx, E.H); g.lineTo(xx + 80, E.H - hh); g.lineTo(xx + 160, E.H); g.fill(); } }
  if (o.mua) for (let i = 0; i < 80; i++) line(g, [[(i * 97) % E.W, (i * 61) % E.H], [(i * 97) % E.W - 20, (i * 61) % E.H + 70]], 4, alpha('#dfe8ff', 0.45));
  g.restore();
  line(g, [[x + w / 2, y], [x + w / 2, y + h]], 10, k); if (o.ngang !== false) line(g, [[x, y + h / 2], [x + w, y + h / 2]], 8, k);
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(x + w * 0.1, y); g.lineTo(x + w * 0.3, y); g.lineTo(x + w * 0.05, y + h); g.lineTo(x - w * 0.15 + 1, y + h); g.fill();
}
function phuDem(g, a = 0.4) { g.fillStyle = `rgba(16,12,40,${a})`; g.fillRect(X0, -300, X1() - X0, E.H + 600); }
function cay(g, x, gy, s = 1, c = '#3f6b3c') { line(g, [[x, gy], [x, gy - 220 * s]], 18 * s, '#5a3e2c'); oval(g, x, gy - 260 * s, 120 * s, 90 * s, c); oval(g, x - 70 * s, gy - 220 * s, 80 * s, 60 * s, shade(c, -0.1)); oval(g, x + 75 * s, gy - 225 * s, 85 * s, 62 * s, shade(c, 0.08)); }
function dua(g, x, gy, s = 1, nghieng = 0.15) { g.save(); g.translate(x, gy); g.rotate(nghieng); for (let i = 0; i < 12; i++) rrect(g, -12 * s, -i * 40 * s - 40 * s, 24 * s, 42 * s, 8 * s, i % 2 ? '#8a6a48' : '#7a5c3e'); const ty = -500 * s; for (let k = 0; k < 7; k++) { const a = -Math.PI + (k / 6) * Math.PI; g.save(); g.translate(0, ty); g.rotate(a); oval(g, 130 * s, 0, 140 * s, 22 * s, k % 2 ? '#3f8a46' : '#4f9a52'); g.restore(); } oval(g, 0, ty + 10 * s, 18 * s, 18 * s, '#6a4a2a'); g.restore(); }
function tre(g, x, gy, s = 1) { for (let i = 0; i < 5; i++) { const xx = x + i * 22 * s, h = (380 + i * 40) * s; line(g, [[xx, gy], [xx + 30 * s, gy - h]], 9 * s, '#6f9a4a'); for (let k = 1; k < 6; k++) oval(g, xx + 30 * s * (k / 6) + 30 * s, gy - h * (k / 6), 40 * s, 10 * s, '#5f8f3e', -0.4); } }
function cotDien(g, x, gy, s = 1) { line(g, [[x, gy], [x, gy - 520 * s]], 14 * s, '#6a6a72'); line(g, [[x - 60 * s, gy - 480 * s], [x + 60 * s, gy - 480 * s]], 8 * s, '#6a6a72'); }
function day(g, x1, y1, x2, y2, sag = 40, c = '#2a2a30', w = 3) { g.save(); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); g.stroke(); g.restore(); }
function bienHieu(g, x, y, w, h, chu, bg = '#d23a32', fg = '#fff', size = 32) { rrect(g, x - w / 2, y - h / 2, w, h, 8, bg); if (chu) text(g, chu, x, y + 2, { size, font: FONT_UI, weight: 800, color: fg }); }
function kehang(g, x, y, w, h, seed = 1, o = {}) {
  const r = rng(seed), tang = o.tang || 5, c = o.mau || '#d8dbe2';
  rrect(g, x, y - h, w, h, 4, shade(c, -0.25)); rrect(g, x + 8, y - h + 8, w - 16, h - 16, 3, shade(c, -0.45));
  for (let i = 0; i < tang; i++) {
    const sy = y - h + 14 + (i + 1) * ((h - 30) / tang); let px = x + 14;
    while (px < x + w - 30) {
      if (o.loai === 'sach') { const pw = 12 + r() * 14, ph = (h - 30) / tang * (0.6 + r() * 0.3); rrect(g, px, sy - ph, pw, ph, 2, ['#8a3a3a', '#3a5a8a', '#4a7a4a', '#c9a24a', '#6a4a7a', '#d8d0c0'][Math.floor(r() * 6)]); px += pw + 2; continue; }
      if (o.loai === 'nuoc') { const ph = 40 + r() * 20; rrect(g, px, sy - ph, 16, ph, 5, alpha('#9fd3f2', 0.9)); rrect(g, px + 3, sy - ph - 8, 10, 10, 2, '#3a7fd0'); px += 20; continue; }
      if (o.loai === 'mi') { g.fillStyle = PROD[Math.floor(r() * PROD.length)]; g.beginPath(); g.moveTo(px, sy - 46); g.lineTo(px + 30, sy - 46); g.lineTo(px + 26, sy); g.lineTo(px + 4, sy); g.fill(); rrect(g, px - 2, sy - 50, 34, 6, 2, '#f2efe6'); px += 36; continue; }
      if (o.loai === 'goi') { const pw = 50 + r() * 30; rrect(g, px, sy - 40, pw, 40, 14, ['#f2efe6', '#cfe0f2', '#f5d6df', '#e6e0cf'][Math.floor(r() * 4)]); px += pw + 6; continue; }
      const pw = 18 + r() * 34, ph = 30 + r() * ((h - 30) / tang - 44); rrect(g, px, sy - ph, pw, ph, 3, PROD[Math.floor(r() * PROD.length)]); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(px + 3, sy - ph + 4, pw * 0.25, ph - 8); px += pw + 4;
    }
    rrect(g, x + 6, sy, w - 12, 8, 2, c);
  }
  if (o.bien) { rrect(g, x + w / 2 - 110, y - h - 70, 220, 54, 8, o.bienMau || '#d23a32'); text(g, o.bien, x + w / 2, y - h - 43, { size: 30, font: FONT_UI, weight: 800, color: '#fff' }); line(g, [[x + w / 2, y - h - 70], [x + w / 2, y - h - 140]], 3, '#888'); }
}
function thangCuon(g, x, gy, h) { const w = h * 1.2; g.fillStyle = '#5a5f70'; g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w, gy - h); g.lineTo(x + w + 90, gy - h); g.lineTo(x + 90, gy); g.fill(); for (let i = 0; i < 16; i++) { const k = i / 16; line(g, [[x + w * k + 10, gy - h * k], [x + w * k + 80, gy - h * k]], 3, '#7c8294'); } line(g, [[x - 10, gy - 110], [x + w - 10, gy - h - 110]], 16, '#2b2e38'); line(g, [[x + 100, gy - 110], [x + w + 100, gy - h - 110]], 16, '#2b2e38'); }

// ---------------------------------------------------------------- BOI CANH
const S = {};
S.sieuthi = (g, o, M, U) => { // sieu thi tang tret: ke hang, bien day hang, quay thu ngan, thang cuon
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#3a3d52' : '#d9ddd6'); band(g, -300, h * 0.1, dem ? '#262838' : '#eef0ec');
  denTran(g, h * 0.04, 6, !dem);
  rrect(g, X0, h * 0.12, X1() - X0, 52, 0, dem ? '#5a2a2e' : '#d23a32'); text(g, o.ten ?? 'SIÊU THỊ', w * (o.tenX ?? 0.5), h * 0.12 + 28, { size: 34, font: FONT_UI, weight: 800, color: dem ? alpha('#ffe0d8', 0.55) : '#fff' });
  const bien = o.bien || ['MÌ GÓI', 'NƯỚC UỐNG', 'BÁNH KẸO'], loai = ['mi', 'nuoc', 'banh'], n = o.n ?? 3;
  for (let i = 0; i < n; i++) kehang(g, w * (0.04 + i * (0.92 / n)), gy - 4, w * (0.92 / n) - 40, h * 0.5, 7 + i * 13 + (o.seed || 0), { bien: o.nobien ? null : bien[i % bien.length], loai: o.loai || loai[i % 3], mau: dem ? '#8a8ea0' : '#d8dbe2' });
  if (o.thang) thangCuon(g, w * (o.thangX ?? 0.62), gy, h * 0.45);
  if (o.quay) { const qx = w * (o.quayX ?? 0.75); rrect(g, qx - 180, gy - 150, 360, 150, 8, '#c94a3a'); rrect(g, qx - 190, gy - 160, 380, 20, 6, '#e2ddd0'); rrect(g, qx + 60, gy - 230, 90, 70, 6, '#2b2e38'); rrect(g, qx + 70, gy - 222, 70, 46, 4, dem ? '#1a1c28' : '#7fd0ff'); }
  sanGach(g, gy, dem ? '#4a4d5e' : '#e6e3da', dem ? '#2c2e3a' : '#cfcbc0');
  if (dem) { phuDem(g, 0.35); rrect(g, w * 0.88, h * 0.19, 70, 24, 4, '#2c8a52'); light(g, w * 0.9, h * 0.2, 90, '#3fd27a', 0.5); }
};
S.sieuthi2 = (g, o, M, U) => { // tang hai sieu thi: nem goi, do gia dung, cua so
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#34364a' : '#e2ddd2'); band(g, -300, h * 0.08, dem ? '#222434' : '#f0ede6');
  rrect(g, X0, h * 0.1, X1() - X0, 44, 0, dem ? '#2c3a5a' : '#3a6aa8'); text(g, o.ten ?? 'ĐỒ GIA DỤNG · NỆM GỐI · ĐỒ CHƠI', w * 0.5, h * 0.1 + 24, { size: 26, font: FONT_UI, weight: 800, color: dem ? alpha('#dfe8ff', 0.55) : '#fff' });
  kehang(g, w * 0.02, gy - 4, w * 0.26, h * 0.46, 31, { loai: 'goi', mau: dem ? '#7c8094' : '#d8dbe2' }); kehang(g, w * 0.72, gy - 4, w * 0.26, h * 0.46, 47, { mau: dem ? '#7c8094' : '#d8dbe2' });
  for (let i = 0; i < 3; i++) rrect(g, w * 0.33 + i * 120, gy - 260 + i * 40, 300, 50, 14, ['#c9d6ec', '#e8c9d2', '#d2e4cf'][i]);
  if (o.cuaso !== false) cuaSo(g, w * (o.cuasoX ?? 0.56) - 140, h * 0.2, 280, 200, { gio: gioOf(o), canh: o.canh || 'pho', mua: o.mua });
  sanGach(g, gy, dem ? '#45475a' : '#d8d2c4', dem ? '#262836' : '#bfb7a6'); if (dem) phuDem(g, 0.35);
};
S.phongap = (g, o, M, U) => { // pho ngap nuoc nau
  set(g, 'duong', { dem: isDem(o), mua: false, xe: false, t: 0 });
  const gy = U.GY(), w = E.W, h = E.H, lv = gy - (o.muc ?? 0.12) * h;
  band(g, lv, h + 200, isDem(o) ? '#3d3428' : '#8a6a45', isDem(o) ? '#241e18' : '#5a4430');
  for (let i = 0; i < 30; i++) line(g, [[(i * 137) % w, lv + 20 + (i * 41) % 200], [(i * 137) % w + 60, lv + 20 + (i * 41) % 200]], 3, alpha('#ffffff', 0.12));
  const r = rng(9); for (let i = 0; i < 5; i++) oval(g, w * (0.1 + i * 0.2) + r() * 60, lv + 8, 50, 14, ['#2b2b2b', '#7a2a2a', '#2a4a7a'][i % 3]);
  if (o.xam) { g.fillStyle = 'rgba(120,120,128,0.5)'; g.fillRect(X0, -300, X1() - X0, h + 600); }
  if (o.nang) light(g, w * 0.8, h * 0.05, h * 0.8, '#ffe6a0', 0.45);
};
S.cantin = (g, o, M, U) => { // can tin truong / cong ty
  const gy = U.GY(), w = E.W, h = E.H;
  band(g, -300, gy, '#f2e2c4'); rrect(g, X0, h * 0.06, X1() - X0, 60, 0, '#2f7a6a'); text(g, o.ten ?? 'CĂN TIN', w * 0.5, h * 0.06 + 32, { size: 40, font: FONT, weight: 800, color: '#fff' });
  rrect(g, w * 0.04, h * 0.2, w * 0.42, h * 0.18, 8, '#3a3a3a'); ['CƠM GÀ 30K', 'BÚN BÒ 35K', 'MÌ LY 15K', 'TRÀ ĐÁ 5K'].forEach((s, i) => text(g, s, w * 0.07, h * 0.24 + i * 36, { size: 28, font: FONT_UI, weight: 700, color: '#f2efe6', align: 'left' }));
  rrect(g, w * 0.05, gy - 200, w * 0.4, 200, 8, '#c8a06a'); for (let i = 0; i < 6; i++) PROPS.mily(g, w * 0.08 + i * 110, gy - 205, 0.9, { mau: PROD[i] });
  for (let i = 0; i < 3; i++) light(g, w * (0.2 + i * 0.3), h * 0.1, 260, '#fff2c8', 0.25);
  for (let i = 0; i < 2; i++) { const x = w * (0.6 + i * 0.22); rrect(g, x - 130, gy - 110, 260, 18, 6, '#e8e2d4'); line(g, [[x - 110, gy - 92], [x - 110, gy]], 8, '#9a9488'); line(g, [[x + 110, gy - 92], [x + 110, gy]], 8, '#9a9488'); }
  sanGach(g, gy, '#d9c9a8', '#bba882'); if (isDem(o)) phuDem(g);
};
S.kytucxa = (g, o, M, U) => { // phong ky tuc xa / phong tro sinh vien: giuong tang, ban hoc, quat tran, cua so
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#3a3a52' : '#cfd8d2', dem ? '#2c2c40' : '#bfc9c2');
  cuaSo(g, w * 0.42, h * 0.16, 360, 300, { gio: gioOf(o), canh: o.canh || 'pho', mua: o.mua });
  PROPS.giuongtang?.(g, w * 0.04, gy, 0.95, { nem: '#4a6a9a' });
  rrect(g, w * 0.66, gy - 150, 420, 22, 4, '#a07850'); line(g, [[w * 0.66 + 20, gy - 128], [w * 0.66 + 20, gy]], 10, '#7a5a3c'); line(g, [[w * 0.66 + 400, gy - 128], [w * 0.66 + 400, gy]], 10, '#7a5a3c');
  PROPS.laptop(g, w * 0.73, gy - 152, 0.9, { sang: dem }); PROPS.denban(g, w * 0.86, gy - 152, 0.9, { sang: dem });
  for (let i = 0; i < 5; i++) rrect(g, w * 0.68 + i * 30, h * 0.34, 24, 90 + (i % 2) * 20, 2, ['#c94a3a', '#3a6aa8', '#4a8a4a', '#d9a03a', '#7a5a9a'][i]); rrect(g, w * 0.66, h * 0.34 + 110, 200, 12, 3, '#8a6a48');
  line(g, [[w * 0.5, -200], [w * 0.5, h * 0.06]], 8, '#666'); oval(g, w * 0.5, h * 0.08, 30, 14, '#888'); for (let i = 0; i < 3; i++) oval(g, w * 0.5 + Math.cos(i * 2.1) * 120, h * 0.08, 110, 12, '#9a9aa4', i * 2.1 * 0.12);
  rrect(g, w * 0.9, h * 0.08, 90, 120, 4, '#e8e0cc'); text(g, o.lich ?? '15', w * 0.9 + 45, h * 0.08 + 75, { size: 46, font: FONT, weight: 800, color: '#c93a2e' });
  sanGach(g, gy, dem ? '#4a4a5c' : '#c9b89a', dem ? '#2c2c3a' : '#a89878');
  if (dem) { phuDem(g, 0.38); light(g, w * 0.86, gy - 230, 300, '#ffd58a', 0.45); }
};
S.nhatro = (g, o, M, U) => { // phong tro nho: nem duoi dat, moc treo do, quat dung, cua so hem
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#3e3a4e' : '#e3d6bf'); for (let i = 0; i < 6; i++) line(g, [[X0, h * (0.15 + i * 0.12)], [X1(), h * (0.15 + i * 0.12) + 4]], 2, 'rgba(0,0,0,0.05)');
  cuaSo(g, w * 0.12, h * 0.2, 300, 260, { gio: gioOf(o), canh: 'pho', mua: o.mua, khung: '#5a6a7a' });
  line(g, [[w * 0.45, h * 0.22], [w * 0.7, h * 0.22]], 6, '#7a6a5a'); ['#3a6aa8', '#c94a3a', '#f2b230'].forEach((c, i) => { const x = w * 0.48 + i * 90; line(g, [[x, h * 0.22], [x, h * 0.25]], 3, '#555'); rrect(g, x - 34, h * 0.25, 68, 110, 10, c); });
  PROPS.nem(g, w * 0.55, gy + 10, 1.2, { mau: '#8a90a8' }); PROPS.quatdung(g, w * 0.85, gy, 1, { t: o.t });
  rrect(g, w * 0.3, gy - 70, 110, 70, 6, '#b8b0a0'); PROPS.mily(g, w * 0.33, gy - 70, 0.6, { mau: '#e8533f' });
  sanGach(g, gy, dem ? '#4a4652' : '#c8b28e', dem ? '#2c2a34' : '#a8926e'); if (dem) { phuDem(g, 0.4); light(g, w * 0.5, h * 0.05, 280, '#fff1c8', 0.3); }
};
S.santhuong = (g, o, M, U) => { // san thuong chung cu: bon inox, day phoi, ang ten, thanh pho xa
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); nhaXa(g, gy - 90, { dem: gio === 'dem', seed: 8, cao: 380 });
  band(g, gy - 110, gy, '#9a9a9e', '#8a8a90'); for (let i = 0; i < 16; i++) line(g, [[X0 + i * 160, gy - 110], [X0 + i * 160, gy]], 4, '#7a7a80');
  PROPS.boninox(g, w * 0.14, gy - 110, 1.1); line(g, [[w * 0.82, gy - 110], [w * 0.82, h * 0.18]], 6, '#555'); for (let i = 0; i < 4; i++) line(g, [[w * 0.82 - 70 + i * 10, h * 0.2 + i * 30], [w * 0.82 + 70 - i * 10, h * 0.2 + i * 30]], 4, '#555');
  day(g, w * 0.32, h * 0.42, w * 0.7, h * 0.42, 30, '#ddd', 3); ['#3a6aa8', '#f2efe6', '#e77fb0', '#4fb36b'].forEach((c, i) => rrect(g, w * 0.36 + i * 80, h * 0.43 + 8, 56, 80, 6, c));
  band(g, gy, h + 200, '#7c7c84', '#5c5c66');
  if (gio === 'dem') phuDem(g, 0.25);
};
S.xebuyt = (g, o, M, U) => { // trong xe buyt: cua so pho troi, ghe xanh, tay vin
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  band(g, -300, gy, '#d8d4c8', '#c4c0b4'); rrect(g, X0, -300, X1() - X0, h * 0.08 + 300, 0, '#bdb8aa');
  for (let i = 0; i < 4; i++) cuaSo(g, w * 0.02 + i * 480, h * 0.14, 420, 260, { gio, canh: o.canh || 'pho', mua: o.mua, khung: '#5a5a62', ngang: false });
  line(g, [[X0, h * 0.1], [X1(), h * 0.1]], 8, '#9a9a9e'); for (let i = 0; i < 9; i++) { const x = i * 240; line(g, [[x, h * 0.1], [x, h * 0.16]], 3, '#888'); oval(g, x, h * 0.17, 14, 18, '#f2b230'); }
  for (let i = 0; i < 4; i++) { const x = w * 0.1 + i * 480; rrect(g, x, gy - 230, 200, 230, 20, '#3a7a9a'); rrect(g, x + 10, gy - 260, 180, 60, 18, '#2f6a88'); }
  band(g, gy, h + 200, '#5a5a62', '#444450'); bienHieu(g, w * 0.5, h * 0.05, 260, 46, o.tuyen ?? 'TUYẾN 08', '#1f6a3a');
};
S.toatau = (g, o, M, U) => { // toa tau Bac Nam: ghe doi dien, cua so canh dong, den tran vang
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  band(g, -300, gy, '#8a5a48', '#6a4436'); band(g, -300, h * 0.1, '#e8e0cc');
  for (let i = 0; i < 3; i++) cuaSo(g, w * 0.08 + i * 620, h * 0.17, 440, 270, { gio, canh: o.canh || 'dong', mua: o.mua, khung: '#3a2e2a' });
  for (let i = 0; i < 5; i++) { const x = (w / 5) * (i + 0.5); rrect(g, x - 60, h * 0.03, 120, 18, 8, '#ffe2a0'); light(g, x, h * 0.05, 180, '#ffd58a', 0.3); }
  for (let i = 0; i < 3; i++) { const x = w * 0.06 + i * 620; rrect(g, x, gy - 260, 120, 260, 16, '#2f4a7a'); rrect(g, x + 340, gy - 260, 120, 260, 16, '#2f4a7a'); rrect(g, x + 150, gy - 120, 160, 16, 4, '#7a5a3c'); }
  band(g, gy, h + 200, '#5a4a40', '#3c3028'); if (gio === 'dem') phuDem(g, 0.35);
};
S.sanga = (g, o, M, U) => { // san ga: duong ray, mai che, bien ten ga, den vang
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); nhaXa(g, h * 0.6, { dem: gio === 'dem', seed: 2, cao: 200 });
  band(g, h * 0.58, h * 0.66, '#5a5a62'); for (let i = 0; i < 40; i++) rrect(g, X0 + i * 70, h * 0.6, 40, 8, 2, '#7a6a5a'); line(g, [[X0, h * 0.61], [X1(), h * 0.61]], 5, '#b0b0b8'); line(g, [[X0, h * 0.645], [X1(), h * 0.645]], 5, '#b0b0b8');
  rrect(g, X0, -300, X1() - X0, h * 0.08 + 300, 0, '#4a4a52'); for (let i = 0; i < 6; i++) { line(g, [[i * 380 + 120, h * 0.08], [i * 380 + 120, gy]], 14, '#3a3a42'); }
  bienHieu(g, w * 0.5, h * 0.2, 380, 70, o.ten ?? 'GA SÀI GÒN', '#1f4a8a', '#fff', 40);
  band(g, h * 0.66, h + 200, '#c9c2b0', '#9a9484'); line(g, [[X0, h * 0.67], [X1(), h * 0.67]], 10, '#f2c94c');
  if (gio === 'dem') { phuDem(g, 0.3); for (let i = 0; i < 5; i++) light(g, i * 420 + 200, h * 0.1, 260, '#ffd58a', 0.35); }
};
S.baibien = (g, o, M, U) => { // bai bien: troi, bien song, cat, dua, mat troi / trang
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); const sea = h * 0.55;
  band(g, sea, gy - 40, gio === 'dem' ? '#1c2f5a' : gio === 'chieu' ? '#d98a5a' : '#2f8fc8', gio === 'dem' ? '#14254a' : '#1f6fa8');
  for (let i = 0; i < 26; i++) line(g, [[(i * 151) % (w + 200) - 100, sea + 20 + (i * 37) % (gy - sea - 80)], [(i * 151) % (w + 200) - 20, sea + 20 + (i * 37) % (gy - sea - 80)]], 4, alpha('#fff', 0.35));
  g.fillStyle = alpha('#fff', 0.7); g.beginPath(); g.moveTo(X0, gy - 40); for (let i = 0; i <= 20; i++) g.lineTo(X0 + (X1() - X0) * i / 20, gy - 40 + Math.sin(i * 1.3) * 12); g.lineTo(X1(), gy - 20); g.lineTo(X0, gy - 20); g.fill();
  band(g, gy - 30, h + 200, '#e8d29a', '#c9ad6a'); if (o.dua !== false) { dua(g, w * 0.9, gy, 1.1, -0.2); dua(g, w * 0.06, gy, 0.9, 0.15); }
  if (o.lua) { PROPS.luatrai(g, w * 0.5, gy + 40, 1, { t: o.t }); }
  if (gio === 'dem') phuDem(g, 0.2);
};
S.daohoang = (g, o, M, U) => { // dao hoang: rung dua day, cat, da, lua trai, bien xa
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); band(g, h * 0.5, h * 0.62, gio === 'dem' ? '#1c2f5a' : '#2f8fc8');
  for (let i = 0; i < 6; i++) oval(g, i * 380, h * 0.62, 260, 80, '#3f7a3c');
  for (let i = 0; i < 7; i++) dua(g, X0 + 80 + i * 330, gy - 30, 0.9 + (i % 3) * 0.12, (i % 2 ? -1 : 1) * 0.12);
  band(g, gy - 30, h + 200, '#d9c08a', '#b89a62'); for (let i = 0; i < 6; i++) oval(g, w * (0.1 + i * 0.17), gy + 30, 60, 26, '#8a8478');
  if (o.lua !== false) PROPS.luatrai(g, w * 0.5, gy + 30, 1, { t: o.t });
  if (gio === 'dem') phuDem(g, 0.3);
};
S.rung = (g, o, M, U) => { // rung thong / rung nhiet doi, suong, ban dem co trang
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); const r = rng(o.seed || 4);
  for (let L = 0; L < 3; L++) { const c = gio === 'dem' ? ['#1a2a30', '#14222a', '#0e1820'][L] : ['#6a8a7a', '#4a6f58', '#2f5a3c'][L]; for (let i = 0; i < 16; i++) { const x = X0 + i * 170 + r() * 80, hh = 300 + L * 120 + r() * 200; g.fillStyle = c; g.beginPath(); g.moveTo(x - 90, gy + 10 - L * 4); g.lineTo(x, gy - hh); g.lineTo(x + 90, gy + 10 - L * 4); g.fill(); } if (L < 2) { g.fillStyle = alpha(gio === 'dem' ? '#8a9ab0' : '#f2f2f2', 0.16); g.fillRect(X0, gy - 260 + L * 60, X1() - X0, 200); } }
  band(g, gy, h + 200, gio === 'dem' ? '#1c2420' : '#4a5a38', gio === 'dem' ? '#10160f' : '#34402a');
  if (o.lua) PROPS.luatrai(g, w * 0.5, gy + 40, 1, { t: o.t });
};
S.thangmay = (g, o, M, U) => { // trong thang may: inox, bang so tang, den tran
  const gy = U.GY(), w = E.W, h = E.H, toi = o.tat;
  band(g, -300, gy, '#9aa0a8', '#7a808a'); for (let i = 0; i < 4; i++) { const x = w * (0.08 + i * 0.24); rrect(g, x, h * 0.08, w * 0.2, gy - h * 0.08, 4, '#a9b0b8'); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 30, h * 0.1, 30, gy - h * 0.12); }
  rrect(g, w * 0.82, h * 0.3, 110, 300, 10, '#3a3e48'); for (let i = 0; i < 10; i++) oval(g, w * 0.82 + 30 + (i % 2) * 50, h * 0.34 + Math.floor(i / 2) * 50, 16, 16, i === (o.tang ?? 7) ? '#ffcf4a' : '#cfd4dc');
  rrect(g, w * 0.43, h * 0.03, 260, 70, 8, '#1a1a22'); text(g, String(o.so ?? '7'), w * 0.43 + 130, h * 0.03 + 38, { size: 54, font: FONT, weight: 800, color: '#ff4a3d' });
  rrect(g, w * 0.3, -200, w * 0.4, 230, 0, toi ? '#33363c' : '#f6f4ec'); if (!toi) light(g, w * 0.5, 0, 500, '#ffffff', 0.3);
  band(g, gy, h + 200, '#5a5e66', '#3c4048'); if (toi) phuDem(g, 0.6);
};
S.caphe = (g, o, M, U) => { // quan ca phe: quay pha che, den treo, cay, cua kinh
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#3a2e2a' : '#e8d6bc', dem ? '#2a201c' : '#d6c0a0'); for (let i = 0; i < 10; i++) line(g, [[X0 + i * 260, -300], [X0 + i * 260, gy]], 6, 'rgba(90,60,40,0.12)');
  cuaSo(g, w * 0.04, h * 0.14, 520, 420, { gio: gioOf(o), canh: 'pho', mua: o.mua, khung: '#2a2a2a' });
  rrect(g, w * 0.55, gy - 200, w * 0.42, 200, 10, '#5a3a2a'); rrect(g, w * 0.54, gy - 214, w * 0.44, 22, 6, '#2a1e18'); PROPS.coc(g, w * 0.62, gy - 214, 1); PROPS.coc(g, w * 0.7, gy - 214, 1, { mau: '#3a6aa8' });
  rrect(g, w * 0.6, h * 0.16, 520, 160, 8, '#1e1e1e'); ['CÀ PHÊ SỮA ĐÁ', 'BẠC XỈU', 'TRÀ ĐÀO'].forEach((s, i) => text(g, s, w * 0.62, h * 0.21 + i * 40, { size: 30, font: FONT_UI, weight: 700, color: '#f6e9c8', align: 'left' }));
  for (let i = 0; i < 3; i++) { const x = w * (0.62 + i * 0.12); line(g, [[x, -200], [x, h * 0.08]], 3, '#222'); g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(x - 40, h * 0.12); g.lineTo(x + 40, h * 0.12); g.lineTo(x + 18, h * 0.08); g.lineTo(x - 18, h * 0.08); g.fill(); light(g, x, h * 0.14, 180, '#ffcf7a', 0.45); }
  PROPS.cay(g, w * 0.48, gy, 1.2); sanGach(g, gy, dem ? '#4a3a32' : '#a9846a', dem ? '#2a201c' : '#8a6a54');
  if (dem) phuDem(g, 0.25);
};
S.nhaque = (g, o, M, U) => { // nha que ong ba: mai ngoi, hien, san gach do, gieng, cay cau, ao
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); cay(g, w * 0.08, gy - 120, 1.4, '#4a7a3c'); for (let i = 0; i < 3; i++) { line(g, [[w * (0.88 + i * 0.05), gy - 100], [w * (0.86 + i * 0.05), h * 0.1]], 10, '#8a8a6a'); for (let k = 0; k < 5; k++) oval(g, w * (0.86 + i * 0.05), h * 0.1, 90, 14, '#4f8a3c', k * 0.6); }
  g.fillStyle = '#9a3a2a'; g.beginPath(); g.moveTo(w * 0.16, h * 0.32); g.lineTo(w * 0.5, h * 0.12); g.lineTo(w * 0.84, h * 0.32); g.fill(); for (let i = 0; i < 12; i++) line(g, [[w * 0.18 + i * 55, h * 0.31], [w * 0.5, h * 0.13]], 2, 'rgba(0,0,0,0.12)');
  rrect(g, w * 0.2, h * 0.32, w * 0.6, gy - h * 0.32 - 100, 0, '#e6d8b8'); for (let i = 0; i < 3; i++) { const x = w * (0.26 + i * 0.18); rrect(g, x, h * 0.42, 150, gy - h * 0.42 - 100, 0, '#6a4a32'); line(g, [[x + 75, h * 0.42], [x + 75, gy - 100]], 4, '#4a3222'); }
  for (let i = 0; i < 6; i++) rrect(g, w * 0.2 + i * (w * 0.12), h * 0.32, 16, gy - h * 0.32 - 100, 0, '#7a5a3c');
  band(g, gy - 100, h + 200, '#b8573e', '#9a4632'); for (let i = 0; i < 30; i++) line(g, [[X0 + i * 90, gy - 100], [X0 + i * 90 - 120, h + 200]], 2, 'rgba(0,0,0,0.08)');
  PROPS.gieng(g, w * 0.86, gy + 20, 1); if (gio === 'dem') phuDem(g, 0.35);
};
S.dongruong = (g, o, M, U) => { // dong lua, duong dat, cot dien, tre, nui xa
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); for (let i = 0; i < 5; i++) { g.fillStyle = gio === 'dem' ? '#2a2a46' : '#7a9ab0'; g.beginPath(); g.moveTo(X0 + i * 520, h * 0.5); g.lineTo(X0 + i * 520 + 280, h * 0.3); g.lineTo(X0 + i * 520 + 560, h * 0.5); g.fill(); }
  band(g, h * 0.5, gy, o.chin ? '#d9b84a' : '#7fb05a', o.chin ? '#c9a03a' : '#5f9a42'); for (let i = 0; i < 60; i++) line(g, [[(i * 71) % (w + 400) - 200, h * 0.52 + (i * 29) % (gy - h * 0.55)], [(i * 71) % (w + 400) - 196, h * 0.5 + (i * 29) % (gy - h * 0.55)]], 3, o.chin ? '#b8902a' : '#4a8a36');
  tre(g, w * 0.03, gy - 40, 1); tre(g, w * 0.83, gy - 60, 1.1); cotDien(g, w * 0.3, h * 0.58, 0.5); cotDien(g, w * 0.62, h * 0.56, 0.45); day(g, w * 0.3, h * 0.58 - 240, w * 0.62, h * 0.56 - 216, 20, '#333', 2);
  band(g, gy - 60, h + 200, '#b8946a', '#8a6a48'); if (gio === 'dem') phuDem(g, 0.3);
};
S.chosang = (g, o, M, U) => { // cho ban ngay: sap hang, du bat, ro rau, gio trai cay
  const gy = U.GY(), w = E.W, h = E.H;
  bauTroi(g, gioOf(o)); nhaXa(g, h * 0.62, { seed: 6, cao: 300 });
  for (let i = 0; i < 4; i++) { const x = w * (0.02 + i * 0.25), c = ['#d23a32', '#2f7fd0', '#f2b230', '#3fa05a'][i]; line(g, [[x + 200, h * 0.3], [x + 200, gy - 120]], 10, '#5a5a5a'); g.fillStyle = c; g.beginPath(); g.moveTo(x, h * 0.36); g.lineTo(x + 200, h * 0.2); g.lineTo(x + 400, h * 0.36); g.fill(); for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(x + k * 80, h * 0.36); g.lineTo(x + 200, h * 0.2); g.lineTo(x + k * 80 + 40, h * 0.36); g.fill(); }
    rrect(g, x + 20, gy - 160, 360, 40, 6, '#a07850'); for (let k = 0; k < 6; k++) oval(g, x + 60 + k * 56, gy - 172, 28, 22, PROD[(i * 3 + k) % PROD.length]); rrect(g, x + 30, gy - 120, 340, 120, 4, '#7a5a3c'); }
  band(g, gy, h + 200, '#b8ac98', '#968a76'); if (isDem(o)) phuDem(g, 0.4);
};
S.bosong = (g, o, M, U) => { // bo song / bo ke: lan can, cau xa co den, mat nuoc phan chieu
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); nhaXa(g, h * 0.46, { dem: gio === 'dem', seed: 12, cao: 320 });
  g.strokeStyle = '#4a4a5a'; g.lineWidth = 14; g.beginPath(); g.moveTo(X0, h * 0.44); g.quadraticCurveTo(w * 0.5, h * 0.3, X1(), h * 0.44); g.stroke(); for (let i = 0; i < 12; i++) { const x = i * 180; line(g, [[x, h * 0.44 - 20], [x, h * 0.5]], 6, '#4a4a5a'); if (gio === 'dem') light(g, x, h * 0.4, 70, '#ffd58a', 0.6); }
  band(g, h * 0.5, gy - 60, gio === 'dem' ? '#1a2240' : '#5a8aa8', gio === 'dem' ? '#121830' : '#3a6a88'); for (let i = 0; i < 24; i++) line(g, [[(i * 133) % w, h * 0.52 + (i * 31) % 200], [(i * 133) % w + 70, h * 0.52 + (i * 31) % 200]], 3, alpha(gio === 'dem' ? '#ffd58a' : '#fff', 0.35));
  band(g, gy - 60, gy, '#7a7a80'); for (let i = 0; i < 30; i++) line(g, [[X0 + i * 90, gy - 140], [X0 + i * 90, gy - 60]], 6, '#3a3a40'); line(g, [[X0, gy - 140], [X1(), gy - 140]], 10, '#3a3a40');
  band(g, gy, h + 200, '#8a8a8e', '#6a6a70');
};
S.phongbenh = (g, o, M, U) => { // phong benh: giuong benh, may do nhip tim, rem xanh, cua so
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#2e3a44' : '#dfe8e4', dem ? '#26303a' : '#cfdcd6'); band(g, gy - 140, gy, dem ? '#2a343e' : '#b8d0c6');
  cuaSo(g, w * 0.62, h * 0.14, 380, 300, { gio: gioOf(o), canh: 'pho', mua: o.mua, khung: '#e8ece8' });
  line(g, [[w * 0.02, h * 0.1], [w * 0.3, h * 0.1]], 6, '#aab'); for (let i = 0; i < 7; i++) rrect(g, w * 0.02 + i * 76, h * 0.1, 70, gy - h * 0.12, 12, i % 2 ? '#8ab8a8' : '#9ac8b8');
  PROPS.giuongbenh(g, w * 0.45, gy, 1.1); PROPS.maydonhip(g, w * 0.3, gy - 200, 1, { t: o.t });
  sanGach(g, gy, dem ? '#3a444c' : '#d2dcd8', dem ? '#242c32' : '#b4c2bc'); if (dem) phuDem(g, 0.3);
};
S.thuvien = (g, o, M, U) => { // thu vien: ke sach cao, ban go, den ban xanh
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#2e2620' : '#c9b08a'); for (let i = 0; i < 5; i++) kehang(g, X0 + 60 + i * 470, gy - 60, 440, h * 0.72, 50 + i, { loai: 'sach', tang: 7, mau: '#6a4a32' });
  rrect(g, w * 0.2, gy - 140, w * 0.6, 26, 6, '#7a5a3c'); for (let i = 0; i < 3; i++) PROPS.denban(g, w * (0.28 + i * 0.22), gy - 140, 0.9, { sang: true, mau: '#2f7a5a' });
  band(g, gy, h + 200, dem ? '#3a2e24' : '#8a6a48', dem ? '#241c16' : '#6a4e34'); if (dem) phuDem(g, 0.3);
};
S.hoitruong = (g, o, M, U) => { // hoi truong / san khau: rem do, den spot, hang ghe khan gia
  const gy = U.GY(), w = E.W, h = E.H;
  band(g, -300, h + 200, '#1a1420'); for (let i = 0; i < 24; i++) { const x = X0 + i * 110; rrect(g, x, -300, 100, gy - 60 + 300, 30, i % 2 ? '#8a1a22' : '#9a2028'); }
  rrect(g, w * 0.15, h * 0.08, w * 0.7, 70, 6, '#c9a24a'); text(g, o.ten ?? 'CHÀO MỪNG NĂM HỌC MỚI', w * 0.5, h * 0.08 + 38, { size: 38, font: FONT_UI, weight: 800, color: '#5a1a12' });
  band(g, gy - 70, gy, '#5a3a2a'); g.save(); g.globalCompositeOperation = 'lighter'; [[0.35, '#fff1c8'], [0.65, '#c8e0ff']].forEach(([k, c]) => { g.fillStyle = linGrad(g, 0, 0, 0, gy, [[0, alpha(c, 0.3)], [1, alpha(c, 0)]]); g.beginPath(); g.moveTo(w * k - 30, -200); g.lineTo(w * k + 30, -200); g.lineTo(w * k + 240, gy); g.lineTo(w * k - 240, gy); g.fill(); }); g.restore();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) oval(g, X0 + 80 + i * 140 + r * 70, h + 40 - r * 60, 52, 52, '#0e0a12');
};
S.congvien = (g, o, M, U) => { // cong vien ban ngay: ho nuoc, ghe da, cay xanh, duong di
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); nhaXa(g, h * 0.5, { dem: gio === 'dem', seed: 15, cao: 240 });
  band(g, h * 0.5, gy, gio === 'dem' ? '#1e2a26' : '#7fb06a', gio === 'dem' ? '#16201c' : '#5f9a52'); oval(g, w * 0.7, h * 0.62, 420, 70, gio === 'dem' ? '#1a2a44' : '#6aa8c8');
  for (let i = 0; i < 5; i++) cay(g, X0 + 120 + i * 520, h * 0.6, 1.1, gio === 'dem' ? '#1e3324' : '#3f7a3c');
  PROPS.ghedabench(g, w * 0.3, gy - 10, 1); band(g, gy - 20, h + 200, '#c9b89a', '#a8977a');
  if (gio === 'dem') { phuDem(g, 0.25); for (let i = 0; i < 3; i++) { const x = w * (0.15 + i * 0.35); line(g, [[x, gy], [x, h * 0.4]], 8, '#333'); light(g, x, h * 0.4, 200, '#ffd58a', 0.5); oval(g, x, h * 0.4, 18, 18, '#ffe6a0'); } }
};
S.phobohoang = (g, o, M, U) => { // thanh pho bo hoang: nha vo kinh, xe bo lai, co moc, troi xam
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); g.fillStyle = 'rgba(140,130,120,0.35)'; g.fillRect(X0, -300, X1() - X0, h + 600);
  const r = rng(21); let x = X0; while (x < X1()) { const bw = 180 + r() * 160, bh = 260 + r() * 360; rrect(g, x, gy - 80 - bh, bw - 14, bh, 2, ['#6a6460', '#5a5652', '#7a726a'][Math.floor(r() * 3)]); for (let yy = gy - 60 - bh; yy < gy - 120; yy += 54) for (let xx = x + 18; xx < x + bw - 50; xx += 46) { rrect(g, xx, yy, 26, 32, 2, r() > 0.3 ? '#2a2a2e' : '#8aa0b0'); if (r() > 0.8) line(g, [[xx, yy], [xx + 26, yy + 32]], 2, '#ccc'); } for (let k = 0; k < 4; k++) oval(g, x + r() * bw, gy - 80 - r() * bh * 0.4, 30, 50, '#4f6a3c'); x += bw; }
  band(g, gy - 80, h + 200, '#6a6662', '#4a4642'); for (let i = 0; i < 40; i++) line(g, [[(i * 97) % w, gy - 70 + (i * 23) % 120], [(i * 97) % w + 6, gy - 90 + (i * 23) % 120]], 4, '#5a7a3c');
  PROPS.xehoi?.(g, w * 0.7, gy + 10, 1, { mau: '#7a3a2a', cu: true }); PROPS.xemay(g, w * 0.25, gy + 20, 1, { mau: '#5a5a5a' });
};
S.tauca = (g, o, M, U) => { // tau ca giua bien: san tau go, cabin, luoi, coc buom, bien rong
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); band(g, h * 0.42, h * 0.62, gio === 'dem' ? '#14254a' : '#2f7fb8', gio === 'dem' ? '#0e1a36' : '#1f5f98'); for (let i = 0; i < 24; i++) line(g, [[(i * 151) % w, h * 0.45 + (i * 23) % 140], [(i * 151) % w + 80, h * 0.45 + (i * 23) % 140]], 4, alpha('#fff', 0.3));
  rrect(g, w * 0.62, h * 0.2, 520, gy - h * 0.2 - 40, 10, '#e8e2d4'); rrect(g, w * 0.66, h * 0.28, 160, 120, 6, gio === 'dem' ? '#ffd58a' : '#7fb8d8'); rrect(g, w * 0.82, h * 0.28, 160, 120, 6, gio === 'dem' ? '#ffd58a' : '#7fb8d8'); rrect(g, w * 0.6, h * 0.17, 560, 40, 8, '#c93a2e');
  line(g, [[w * 0.3, gy - 40], [w * 0.3, -100]], 18, '#6a4a32'); line(g, [[w * 0.3, h * 0.2], [w * 0.55, h * 0.45]], 4, '#555'); line(g, [[w * 0.3, h * 0.2], [w * 0.05, h * 0.45]], 4, '#555');
  g.fillStyle = '#7a5a3c'; g.beginPath(); g.moveTo(X0, gy - 70); g.lineTo(X1(), gy - 70); g.lineTo(X1(), h + 200); g.lineTo(X0, h + 200); g.fill(); for (let i = 0; i < 20; i++) line(g, [[X0, gy - 40 + i * 30], [X1(), gy - 40 + i * 30]], 2, 'rgba(0,0,0,0.15)');
  rrect(g, X0, gy - 110, X1() - X0, 40, 6, '#3a6a9a'); PROPS.luoi(g, w * 0.12, gy - 70, 1);
  if (gio === 'dem') { phuDem(g, 0.25); light(g, w * 0.3, h * 0.15, 200, '#ffd58a', 0.6); }
};
S.hamxe = (g, o, M, U) => { // ham gui xe chung cu: cot be tong, hang xe may, den tuyp
  const gy = U.GY(), w = E.W, h = E.H;
  band(g, -300, gy, '#4a4c52', '#3c3e44'); denTran(g, h * 0.05, 5, !o.tat, '#e8fff4');
  for (let i = 0; i < 4; i++) { const x = X0 + 200 + i * 640; rrect(g, x, -200, 120, gy + 200, 4, '#6a6c72'); rrect(g, x, gy - 160, 120, 60, 0, '#f2c94c'); for (let k = 0; k < 6; k++) line(g, [[x + k * 24, gy - 160], [x + k * 24 + 20, gy - 100]], 10, '#2a2a2a'); }
  for (let i = 0; i < 12; i++) PROPS.xemay(g, X0 + 120 + i * 200, gy - 20, 0.8, { mau: PROD[i % PROD.length] });
  band(g, gy, h + 200, '#5a5c62', '#3c3e44'); line(g, [[X0, gy + 60], [X1(), gy + 60]], 8, '#f2c94c'); if (o.tat) phuDem(g, 0.55);
};
S.taphoa = (g, o, M, U) => { // tiem tap hoa dau hem: ke dua ra via he, bang hieu, tu kem, mai ton
  const gy = U.GY(), w = E.W, h = E.H, gio = gioOf(o);
  bauTroi(g, gio); band(g, -300, gy, gio === 'dem' ? '#3a3448' : '#e8d8b8');
  rrect(g, X0, h * 0.04, X1() - X0, 90, 0, '#2f6fb8'); text(g, o.ten ?? 'TẠP HOÁ CÔ BA', w * 0.5, h * 0.04 + 48, { size: 50, font: FONT, weight: 800, color: '#fff' });
  g.fillStyle = '#9a9aa4'; g.beginPath(); g.moveTo(X0, h * 0.13); g.lineTo(X1(), h * 0.13); g.lineTo(X1(), h * 0.2); g.lineTo(X0, h * 0.2); g.fill(); for (let i = 0; i < 40; i++) line(g, [[X0 + i * 70, h * 0.13], [X0 + i * 70, h * 0.2]], 3, '#7a7a84');
  kehang(g, w * 0.04, gy - 4, w * 0.42, h * 0.55, 77, { mau: '#b8a07a' }); kehang(g, w * 0.5, gy - 4, w * 0.24, h * 0.55, 78, { loai: 'mi', mau: '#b8a07a' });
  rrect(g, w * 0.78, gy - 260, 240, 260, 10, '#f2f2f2'); rrect(g, w * 0.78 + 20, gy - 240, 200, 120, 6, '#bfe0f2'); text(g, 'KEM', w * 0.78 + 120, gy - 80, { size: 40, font: FONT, weight: 800, color: '#d23a32' });
  band(g, gy, h + 200, '#9a948a', '#7a746a'); if (gio === 'dem') { phuDem(g, 0.35); light(g, w * 0.4, h * 0.25, 500, '#fff1c8', 0.35); }
};
S.phongthinghiem = (g, o, M, U) => { // phong thi nghiem: ban thi nghiem, binh ong nghiem, bang trang, tu kinh
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#2a3440' : '#e6eef0'); rrect(g, w * 0.06, h * 0.12, w * 0.4, h * 0.34, 6, '#f8f8f6'); rrect(g, w * 0.06, h * 0.12, w * 0.4, h * 0.34, 6); g.strokeStyle = '#8a9aa4'; g.lineWidth = 8; g.stroke();
  text(g, o.bang ?? 'E = mc²', w * 0.26, h * 0.26, { size: 64, font: '"Patrick Hand"', weight: 400, color: '#2a4a8a' });
  kehang(g, w * 0.6, gy - 180, w * 0.36, h * 0.4, 61, { mau: '#9aaab4', tang: 3 });
  rrect(g, w * 0.05, gy - 170, w * 0.9, 30, 6, '#3a4a52'); for (let i = 0; i < 7; i++) PROPS.binhthinghiem(g, w * 0.1 + i * 240, gy - 170, 0.9, { mau: ['#4fd2a8', '#ff6a8a', '#ffd34d', '#7ab8ff'][i % 4] });
  rrect(g, w * 0.05, gy - 140, w * 0.9, 140, 0, '#5a6a72'); band(g, gy, h + 200, dem ? '#33404a' : '#c8d2d6', dem ? '#202830' : '#a8b4b8'); if (dem) phuDem(g, 0.3);
};
S.vutru = (g, o, M, U) => { // vu tru: sao, tinh van, trai dat / mat trang
  band(g, -300, E.H + 300, '#06061a', '#140a2a'); const r = rng(33); for (let i = 0; i < 260; i++) oval(g, r() * E.W, r() * E.H, 0.6 + r() * 2, 0.6 + r() * 2, alpha('#fff', 0.3 + r() * 0.7));
  light(g, E.W * 0.25, E.H * 0.3, 600, '#9a5ad8', 0.3); light(g, E.W * 0.75, E.H * 0.7, 500, '#3a8ad8', 0.25);
  if (o.traidat !== false) PROPS.diacau(g, E.W * (o.x ?? 0.72), E.H * 0.62, o.s ?? 1.1, { t: 0 });
};
S.hanhlangcc = (g, o, M, U) => { // hanh lang chung cu: day cua can ho, so phong, den tuyp, cuoi hanh lang cua so
  const gy = U.GY(), w = E.W, h = E.H, dem = isDem(o);
  band(g, -300, gy, dem ? '#34384a' : '#d8d2c4'); denTran(g, h * 0.03, 4, !o.tat, '#f6fff4');
  for (let i = 0; i < 5; i++) { const x = X0 + 160 + i * 460; rrect(g, x, gy - 420, 200, 420, 4, '#6a4a3a'); oval(g, x + 170, gy - 210, 10, 10, '#d8c070'); bienHieu(g, x + 100, gy - 460, 100, 40, String((o.tang ?? 12) * 100 + i + 1), '#2a2a2a', '#f2efe6', 26); PROPS.depdi?.(g, x + 100, gy, 1); }
  sanGach(g, gy, dem ? '#4a4c58' : '#c8c0b0', dem ? '#2a2c36' : '#a89e8c'); if (dem) phuDem(g, 0.3);
};
// tong mau theo goi: phu mot lop mau len moi boi canh moi de hop phong cach kenh
function tongMau(g) {
  const p = E.cfg.pack;
  if (p === 'nguechngoac') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(214,170,206,0.55)'; g.fillRect(X0, -300, X1() - X0, E.H + 600); g.restore(); g.fillStyle = 'rgba(120,70,130,0.12)'; g.fillRect(X0, -300, X1() - X0, E.H + 600); }
  else if (p === 'chipsieunang') { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(255,214,170,0.6)'; g.fillRect(X0, -300, X1() - X0, E.H + 600); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,200,130,0.07)'; g.beginPath(); g.moveTo(E.W * (0.1 + i * 0.25), -200); g.lineTo(E.W * (0.2 + i * 0.25), -200); g.lineTo(E.W * (0.05 + i * 0.25), E.H + 200); g.lineTo(E.W * (-0.08 + i * 0.25), E.H + 200); g.fill(); } g.restore(); }
}
// goc may cua boi canh: setArgs.zoom (1.2-1.8) + zx, zy (0..1) = nhin can mot goc khac cua cung dia diem -> doi nen ma khong doi noi
function gocMay(g, o) { if (o && o.zoom && o.zoom !== 1) { const zx = (o.zx ?? 0.5) * E.W, zy = (o.zy ?? 0.45) * E.H; g.translate(zx, zy); g.scale(o.zoom, o.zoom); g.translate(-zx, -zy); } }
for (const k of Object.keys(EXTRA)) { if (S[k]) continue; const f = EXTRA[k]; EXTRA[k] = (g, o, M, U) => { g.save(); gocMay(g, o); f(g, o, M, U); g.restore(); }; }
for (const k of Object.keys(S)) { const f = S[k]; EXTRA[k] = (g, o, M, U) => { g.save(); gocMay(g, o); f(g, o, M, U); tongMau(g); g.restore(); }; }
export const SETS_VN = Object.keys(S);

// ---------------------------------------------------------------- DO VAT
Object.assign(PROPS, {
  xeday(g, x, y, s = 1, o = {}) { // xe day hang (so tuy chon, banh lech lac)
    const c = o.mau || '#b9c0cc', w = 260 * s, h = 150 * s, t = o.t || 0, lac = o.lac ? Math.sin(t * 9) * 3 * s : 0; g.save(); g.translate(0, lac);
    g.strokeStyle = c; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x - w / 2, y - 60 * s - h); g.lineTo(x + w / 2, y - 60 * s - h); g.lineTo(x + w / 2 - 30 * s, y - 60 * s); g.lineTo(x - w / 2 + 20 * s, y - 60 * s); g.closePath(); g.stroke();
    g.lineWidth = 2.5 * s; for (let i = 1; i < 9; i++) { const k = i / 9; g.beginPath(); g.moveTo(x - w / 2 + w * k, y - 60 * s - h); g.lineTo(x - w / 2 + 20 * s + (w - 50 * s) * k, y - 60 * s); g.stroke(); } for (let j = 1; j < 4; j++) { const k = j / 4; g.beginPath(); g.moveTo(x - w / 2 + 20 * s * k, y - 60 * s - h + h * k); g.lineTo(x + w / 2 - 30 * s * k, y - 60 * s - h + h * k); g.stroke(); }
    if (o.day) { const r = rng(3); for (let i = 0; i < 9; i++) rrect(g, x - w / 2 + 20 * s + (i % 5) * 44 * s, y - 60 * s - h - 30 * s - Math.floor(i / 5) * 34 * s, 38 * s, 50 * s, 4 * s, PROD[Math.floor(r() * PROD.length)]); }
    line(g, [[x + w / 2, y - 60 * s - h], [x + w / 2 + 50 * s, y - 100 * s - h]], 7 * s, c); rrect(g, x + w / 2 + 30 * s, y - 116 * s - h, 30 * s, 26 * s, 6 * s, '#d23a32');
    line(g, [[x - w / 2 + 20 * s, y - 60 * s], [x - w / 2 + 30 * s, y - 20 * s], [x + w / 2 - 40 * s, y - 20 * s], [x + w / 2 - 30 * s, y - 60 * s]], 5 * s, c);
    oval(g, x - w / 2 + 34 * s, y - 10 * s, 13 * s, 13 * s, '#2b2b2b'); g.save(); g.translate(x + w / 2 - 46 * s, y - 10 * s); g.rotate(0.5 + Math.sin(t * 14) * 0.4); oval(g, 0, 0, 13 * s, 8 * s, '#2b2b2b'); g.restore();
    if (o.so !== undefined) { rrect(g, x - 26 * s, y - 60 * s - h * 0.55, 52 * s, 34 * s, 6 * s, '#ffc83d'); text(g, String(o.so), x, y - 60 * s - h * 0.55 + 17 * s, { size: 24 * s, font: FONT, weight: 800, color: '#3a2a10' }); }
    g.restore(); },
  radio(g, x, y, s = 1, o = {}) { rrect(g, x - 90 * s, y - 110 * s, 180 * s, 110 * s, 14 * s, o.mau || '#c9573e'); oval(g, x - 40 * s, y - 52 * s, 30 * s, 30 * s, '#3a2a28'); for (let i = 0; i < 5; i++) line(g, [[x - 62 * s, y - 70 * s + i * 9 * s], [x - 18 * s, y - 70 * s + i * 9 * s]], 2 * s, '#6a4a40'); rrect(g, x + 10 * s, y - 90 * s, 64 * s, 26 * s, 4 * s, '#f2e6b8'); oval(g, x + 42 * s, y - 40 * s, 14 * s, 14 * s, '#2b2b2b'); line(g, [[x + 70 * s, y - 110 * s], [x + 120 * s, y - 210 * s]], 4 * s, '#aaa'); if (o.song) for (let i = 1; i < 4; i++) { const k = ((o.t || 0) * 1.2 + i / 3) % 1; g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#ffd36a'; g.lineWidth = 4 * s; g.beginPath(); g.arc(x + 120 * s, y - 210 * s, (20 + k * 80) * s, -1.2, 0.2); g.stroke(); g.restore(); } },
  cuonhoadon(g, x, y, s = 1, o = {}) { const L = (o.dai || 300) * s; oval(g, x, y - 30 * s, 34 * s, 34 * s, '#f6f3ea'); oval(g, x, y - 30 * s, 10 * s, 10 * s, '#c9c4b4'); g.save(); g.translate(x, y - 6 * s); rrect(g, 0, -10 * s, L, 70 * s, 2 * s, '#fbf8ef'); for (let i = 0; i < 3; i++) line(g, [[14 * s, 22 * s + i * 12 * s], [L - 20 * s, 22 * s + i * 12 * s]], 2 * s, i === 2 ? '#3a6ad0' : '#b9b3a2'); g.restore(); },
  mily(g, x, y, s = 1, o = {}) { const c = o.mau || '#8a5a32'; g.fillStyle = c; g.beginPath(); g.moveTo(x - 34 * s, y - 90 * s); g.lineTo(x + 34 * s, y - 90 * s); g.lineTo(x + 26 * s, y); g.lineTo(x - 26 * s, y); g.fill(); rrect(g, x - 38 * s, y - 98 * s, 76 * s, 12 * s, 3 * s, '#f2efe6'); oval(g, x, y - 50 * s, 18 * s, 12 * s, '#f2d38a'); if (o.khoi) for (let i = 0; i < 3; i++) { const k = ((o.t || 0) * 0.6 + i / 3) % 1; g.save(); g.globalAlpha = (1 - k) * 0.6; line(g, [[x - 14 * s + i * 14 * s, y - 104 * s - k * 60 * s], [x - 8 * s + i * 14 * s, y - 120 * s - k * 60 * s]], 4 * s, '#ffffff'); g.restore(); } },
  bimbim(g, x, y, s = 1, o = {}) { const c = o.mau || '#f08a2c'; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = c; g.beginPath(); g.moveTo(-40 * s, -110 * s); g.lineTo(40 * s, -110 * s); g.lineTo(46 * s, 0); g.lineTo(-46 * s, 0); g.closePath(); g.fill(); oval(g, 0, -55 * s, 20 * s, 14 * s, '#e8533f'); g.restore(); },
  maypd(g, x, y, s = 1, o = {}) { rrect(g, x - 110 * s, y - 130 * s, 220 * s, 120 * s, 12 * s, '#d4a62c'); rrect(g, x - 90 * s, y - 112 * s, 110 * s, 80 * s, 8 * s, '#2b2b2b'); line(g, [[x - 120 * s, y - 140 * s], [x + 120 * s, y - 140 * s]], 10 * s, '#333'); oval(g, x - 80 * s, y - 6 * s, 16 * s, 16 * s, '#222'); oval(g, x + 80 * s, y - 6 * s, 16 * s, 16 * s, '#222'); if (o.chay) for (let i = 0; i < 3; i++) { const k = ((o.t || 0) * 0.5 + i / 3) % 1; g.save(); g.globalAlpha = (1 - k) * 0.5; oval(g, x + 110 * s + k * 80 * s, y - 100 * s - k * 90 * s, (14 + k * 30) * s, (14 + k * 30) * s, '#9aa0aa'); g.restore(); } },
  nem(g, x, y, s = 1, o = {}) { const w = (o.w || 420) * s; rrect(g, x - w / 2, y - 70 * s, w, 70 * s, 18 * s, o.mau || '#8a90a8'); if (o.hoa) { const r = rng(4); for (let i = 0; i < 10; i++) oval(g, x - w / 2 + 30 * s + r() * (w - 60 * s), y - 50 * s + r() * 30 * s, 9 * s, 9 * s, '#f5a3b8'); } rrect(g, x - w / 2 + 14 * s, y - 100 * s, 110 * s, 40 * s, 16 * s, '#eef0f6'); },
  tuonggoi(g, x, y, s = 1, o = {}) { const n = o.n ?? 6; for (let i = 0; i < n; i++) { const row = Math.floor(i / 2), col = i % 2; rrect(g, x - 70 * s + col * 70 * s - (row % 2) * 30 * s, y - 50 * s - row * 44 * s, 90 * s, 46 * s, 18 * s, ['#eef0f6', '#cfe0f2', '#f5d6df'][i % 3]); } },
  cano(g, x, y, s = 1, o = {}) { g.fillStyle = o.mau || '#e8653a'; g.beginPath(); g.moveTo(x - 260 * s, y - 70 * s); g.lineTo(x + 300 * s, y - 70 * s); g.lineTo(x + 230 * s, y); g.lineTo(x - 220 * s, y); g.closePath(); g.fill(); rrect(g, x - 260 * s, y - 84 * s, 560 * s, 18 * s, 8 * s, '#f2efe6'); text(g, o.chu ?? 'CỨU HỘ', x, y - 36 * s, { size: 34 * s, font: FONT_UI, weight: 800, color: '#fff' }); },
  banhkem(g, x, y, s = 1, o = {}) { for (let i = 0; i < 3; i++) { const w = (180 - i * 40) * s; rrect(g, x - w / 2, y - (i + 1) * 40 * s, w, 34 * s, 10 * s, o.mau || '#f5d6df'); rrect(g, x - w / 2, y - (i + 1) * 40 * s, w, 10 * s, 5 * s, '#fff6f0'); } const n = o.nen ?? 1; for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 24 * s; line(g, [[xx, y - 120 * s], [xx, y - 160 * s]], 7 * s, '#b99ad8'); light(g, xx, y - 170 * s, 80 * s, '#ffb45a', 0.6); oval(g, xx, y - 170 * s, 6 * s, 11 * s, '#ffd36a'); } },
  hopqua(g, x, y, s = 1, o = {}) { const c = o.mau || '#d23a32'; rrect(g, x - 70 * s, y - 120 * s, 140 * s, 120 * s, 8 * s, c); rrect(g, x - 80 * s, y - 140 * s, 160 * s, 30 * s, 8 * s, shade(c, 0.1)); rrect(g, x - 12 * s, y - 140 * s, 24 * s, 140 * s, 2 * s, '#ffd34d'); oval(g, x - 26 * s, y - 150 * s, 24 * s, 14 * s, '#ffd34d', -0.4); oval(g, x + 26 * s, y - 150 * s, 24 * s, 14 * s, '#ffd34d', 0.4); },
  nuocngap(g, x, y, s = 1, o = {}) { const t = o.t || 0, w = E.W, lv = y; g.save(); g.fillStyle = alpha(o.mau || '#5a4632', o.a ?? 0.88); g.beginPath(); g.moveTo(-300, lv); for (let i = 0; i <= 40; i++) g.lineTo(-300 + (w + 600) * i / 40, lv + Math.sin(i * 0.9 + t * 2.2) * 6); g.lineTo(w + 300, E.H + 300); g.lineTo(-300, E.H + 300); g.closePath(); g.fill(); for (let i = 0; i < 18; i++) { const xx = ((i * 211 + t * 40) % (w + 200)) - 100, yy = lv + 18 + (i * 53) % Math.max(40, E.H - lv); line(g, [[xx, yy], [xx + 70, yy]], 3, alpha('#ffffff', 0.12)); } line(g, [[-300, lv], [w + 300, lv]], 3, alpha('#ffe6c0', 0.25)); g.restore(); },
  laptop(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); rrect(g, -90 * s, -110 * s, 180 * s, 110 * s, 6 * s, '#3a3e48'); rrect(g, -80 * s, -100 * s, 160 * s, 90 * s, 4 * s, o.sang ? '#8ad0ff' : '#5a7a9a'); if (o.sang) light(g, 0, -55 * s, 200 * s, '#8ad0ff', 0.4); rrect(g, -110 * s, -8 * s, 220 * s, 12 * s, 4 * s, '#8a8e98'); g.restore(); },
  denban(g, x, y, s = 1, o = {}) { line(g, [[x, y], [x, y - 90 * s], [x + 50 * s, y - 140 * s]], 6 * s, o.mau || '#333'); g.fillStyle = o.mau || '#333'; g.beginPath(); g.moveTo(x + 20 * s, y - 150 * s); g.lineTo(x + 90 * s, y - 130 * s); g.lineTo(x + 60 * s, y - 110 * s); g.fill(); oval(g, x, y, 30 * s, 8 * s, o.mau || '#333'); if (o.sang) light(g, x + 70 * s, y - 100 * s, 180 * s, '#ffe2a0', 0.5); },
  quatdung(g, x, y, s = 1, o = {}) { line(g, [[x, y], [x, y - 220 * s]], 10 * s, '#ddd'); oval(g, x, y, 60 * s, 14 * s, '#ccc'); oval(g, x, y - 260 * s, 70 * s, 70 * s, '#e8f0f4'); for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y - 260 * s); g.rotate((o.t || 0) * 10 + i * 2.1); oval(g, 32 * s, 0, 32 * s, 12 * s, '#7ab8d8'); g.restore(); } },
  boninox(g, x, y, s = 1) { rrect(g, x - 140 * s, y - 220 * s, 280 * s, 200 * s, 90 * s, '#c9ccd2'); for (let i = 0; i < 4; i++) line(g, [[x - 130 * s, y - 190 * s + i * 45 * s], [x + 130 * s, y - 190 * s + i * 45 * s]], 3 * s, '#a9acb2'); line(g, [[x - 100 * s, y - 20 * s], [x - 100 * s, y]], 10 * s, '#888'); line(g, [[x + 100 * s, y - 20 * s], [x + 100 * s, y]], 10 * s, '#888'); },
  luatrai(g, x, y, s = 1, o = {}) { const t = o.t || 0; for (let i = 0; i < 4; i++) line(g, [[x - 60 * s, y - 10 * s + i * 4], [x + 60 * s, y - 30 * s + i * 6]], 12 * s, '#5a3a24'); light(g, x, y - 60 * s, 380 * s, '#ff9a3c', 0.55); for (let i = 0; i < 5; i++) { const f = 0.85 + 0.15 * Math.sin(t * 9 + i); g.fillStyle = ['#ff6a2a', '#ffb43c', '#ffe08a'][i % 3]; g.beginPath(); g.moveTo(x - (40 - i * 8) * s, y - 20 * s); g.quadraticCurveTo(x, y - (150 - i * 22) * s * f, x + (40 - i * 8) * s, y - 20 * s); g.fill(); } },
  gieng(g, x, y, s = 1) { oval(g, x, y - 20 * s, 110 * s, 30 * s, '#8a8478'); rrect(g, x - 110 * s, y - 110 * s, 220 * s, 90 * s, 10 * s, '#9a9488'); oval(g, x, y - 110 * s, 110 * s, 26 * s, '#6a6458'); oval(g, x, y - 110 * s, 86 * s, 18 * s, '#1a2a3a'); line(g, [[x - 100 * s, y - 110 * s], [x - 100 * s, y - 260 * s], [x + 100 * s, y - 260 * s], [x + 100 * s, y - 110 * s]], 10 * s, '#6a4a32'); line(g, [[x, y - 260 * s], [x, y - 170 * s]], 3 * s, '#444'); rrect(g, x - 20 * s, y - 175 * s, 40 * s, 36 * s, 4 * s, '#8a6a48'); },
  giuongbenh(g, x, y, s = 1) { rrect(g, x - 260 * s, y - 170 * s, 520 * s, 40 * s, 10 * s, '#e8ecee'); rrect(g, x - 260 * s, y - 210 * s, 520 * s, 50 * s, 16 * s, '#f6f8f8'); rrect(g, x + 150 * s, y - 250 * s, 110 * s, 60 * s, 20 * s, '#ffffff'); line(g, [[x - 250 * s, y - 130 * s], [x - 250 * s, y]], 10 * s, '#9aa4aa'); line(g, [[x + 250 * s, y - 130 * s], [x + 250 * s, y]], 10 * s, '#9aa4aa'); line(g, [[x - 270 * s, y - 280 * s], [x - 270 * s, y - 130 * s]], 10 * s, '#9aa4aa'); },
  maydonhip(g, x, y, s = 1, o = {}) { const t = o.t || 0; line(g, [[x, y + 200 * s], [x, y]], 8 * s, '#888'); rrect(g, x - 110 * s, y - 120 * s, 220 * s, 140 * s, 12 * s, '#2a2e36'); rrect(g, x - 96 * s, y - 106 * s, 192 * s, 110 * s, 6 * s, '#0e1a14'); g.save(); g.beginPath(); g.rect(x - 96 * s, y - 106 * s, 192 * s, 110 * s); g.clip(); g.strokeStyle = o.mau || '#3fd27a'; g.lineWidth = 3 * s; g.beginPath(); for (let i = 0; i <= 60; i++) { const xx = x - 96 * s + i * 3.2 * s, ph = (i / 60 * 3 + t * 1.5) % 1; const yy = y - 50 * s - (ph > 0.45 && ph < 0.5 ? 40 * s : ph > 0.5 && ph < 0.55 ? -20 * s : 0); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); text(g, String(o.so ?? 92), x + 70 * s, y - 86 * s, { size: 22 * s, font: FONT_UI, weight: 800, color: o.mau || '#3fd27a' }); },
  coc(g, x, y, s = 1, o = {}) { rrect(g, x - 26 * s, y - 70 * s, 52 * s, 70 * s, 8 * s, o.mau || '#f2efe6'); oval(g, x, y - 70 * s, 26 * s, 6 * s, '#6a4a32'); line(g, [[x + 4 * s, y - 70 * s], [x + 14 * s, y - 110 * s]], 4 * s, '#d23a32'); },
  balo(g, x, y, s = 1, o = {}) { rrect(g, x - 60 * s, y - 150 * s, 120 * s, 150 * s, 30 * s, o.mau || '#3a5a8a'); rrect(g, x - 44 * s, y - 70 * s, 88 * s, 50 * s, 14 * s, shade(o.mau || '#3a5a8a', -0.15)); line(g, [[x - 30 * s, y - 150 * s], [x, y - 175 * s], [x + 30 * s, y - 150 * s]], 6 * s, '#333'); },
  sach(g, x, y, s = 1, o = {}) { rrect(g, x - 70 * s, y - 24 * s, 140 * s, 24 * s, 4 * s, o.mau || '#c94a3a'); rrect(g, x - 64 * s, y - 20 * s, 128 * s, 6 * s, 2 * s, '#f6f2e6'); },
  ghedabench(g, x, y, s = 1) { rrect(g, x - 160 * s, y - 70 * s, 320 * s, 24 * s, 6 * s, '#8a8a8e'); rrect(g, x - 150 * s, y - 46 * s, 30 * s, 46 * s, 4 * s, '#7a7a7e'); rrect(g, x + 120 * s, y - 46 * s, 30 * s, 46 * s, 4 * s, '#7a7a7e'); },
  luoi(g, x, y, s = 1) { g.save(); g.strokeStyle = '#c9b88a'; g.lineWidth = 2 * s; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(x + i * 16 * s, y); g.lineTo(x + 60 * s + i * 10 * s, y - 120 * s); g.stroke(); g.beginPath(); g.moveTo(x, y - i * 10 * s); g.lineTo(x + 180 * s, y - i * 10 * s); g.stroke(); } g.restore(); oval(g, x + 90 * s, y, 100 * s, 16 * s, '#a89870'); },
  xehoi(g, x, y, s = 1, o = {}) { const c = o.mau || '#3a6aa8'; rrect(g, x - 200 * s, y - 110 * s, 400 * s, 80 * s, 26 * s, c); g.fillStyle = c; g.beginPath(); g.moveTo(x - 120 * s, y - 110 * s); g.lineTo(x - 70 * s, y - 180 * s); g.lineTo(x + 90 * s, y - 180 * s); g.lineTo(x + 140 * s, y - 110 * s); g.fill(); rrect(g, x - 60 * s, y - 168 * s, 70 * s, 52 * s, 6 * s, o.cu ? '#3a3a40' : '#bfe0f2'); rrect(g, x + 20 * s, y - 168 * s, 70 * s, 52 * s, 6 * s, o.cu ? '#3a3a40' : '#bfe0f2'); oval(g, x - 120 * s, y - 30 * s, 36 * s, 36 * s, '#222'); oval(g, x + 120 * s, y - 30 * s, 36 * s, 36 * s, '#222'); if (o.cu) for (let i = 0; i < 6; i++) oval(g, x - 150 * s + i * 60 * s, y - 120 * s, 20 * s, 10 * s, '#7a4a2a'); },
  binhthinghiem(g, x, y, s = 1, o = {}) { const c = o.mau || '#4fd2a8'; g.fillStyle = alpha('#e8f4f8', 0.8); g.beginPath(); g.moveTo(x - 14 * s, y - 120 * s); g.lineTo(x + 14 * s, y - 120 * s); g.lineTo(x + 14 * s, y - 70 * s); g.lineTo(x + 50 * s, y); g.lineTo(x - 50 * s, y); g.lineTo(x - 14 * s, y - 70 * s); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 32 * s, y - 30 * s); g.lineTo(x + 32 * s, y - 30 * s); g.lineTo(x + 50 * s, y); g.lineTo(x - 50 * s, y); g.fill(); light(g, x, y - 20 * s, 80 * s, c, 0.35); },
  oche(g, x, y, s = 1, o = {}) { const c = o.mau || '#2f6fb8'; line(g, [[x, y], [x, y - 200 * s]], 5 * s, '#333'); g.fillStyle = c; g.beginPath(); g.moveTo(x - 130 * s, y - 180 * s); g.quadraticCurveTo(x, y - 300 * s, x + 130 * s, y - 180 * s); g.fill(); },
  xedap2(g, x, y, s = 1, o = {}) { PROPS.xedap?.(g, x, y, s, o); },
  vaitruoc(g, x, y, s = 1, o = {}) { // VAI + DAU NGUOI O TIEN CANH (khung qua vai): dat front:true, x 0.12 hoac 0.88, y 1.12
    const c = o.mau || '#2f5fe0', ben = o.ben ?? (x < E.W / 2 ? -1 : 1); g.save(); g.filter = `blur(${o.mo ?? 6}px)`;
    rrect(g, x - 260 * s, y - 260 * s, 520 * s, 420 * s, 160 * s, c); oval(g, x + ben * -20 * s, y - 420 * s, 200 * s, 200 * s, '#121216'); if (o.toc) oval(g, x + ben * 120 * s, y - 470 * s, 80 * s, 160 * s, '#121216', 0.5 * ben); g.restore(); },
});
export const PROPS_VN = ['xeday', 'radio', 'cuonhoadon', 'mily', 'bimbim', 'maypd', 'nem', 'tuonggoi', 'cano', 'banhkem', 'hopqua', 'nuocngap', 'laptop', 'denban', 'quatdung', 'boninox', 'luatrai', 'gieng', 'giuongbenh', 'maydonhip', 'coc', 'balo', 'sach', 'ghedabench', 'luoi', 'xehoi', 'binhthinghiem', 'oche', 'vaitruoc'];

// ---------------------------------------------------------------- vien sang theo boi canh moi + tong mau theo goi
const RIM_VN = { sieuthi: ['#ffe6c0', -1], sieuthi2: ['#ffe6c0', 1], phongap: ['#c9b6ff', -1], cantin: ['#ffe2a8', -1], kytucxa: ['#ffd58a', 1], nhatro: ['#ffe2a8', -1], santhuong: ['#ffb46a', 1], xebuyt: ['#fff1c8', -1], toatau: ['#ffd58a', -1], sanga: ['#ffd58a', 1], baibien: ['#ffb46a', 1], daohoang: ['#ff9a3c', 1], rung: ['#9fb2e0', 1], thangmay: ['#ffffff', -1], caphe: ['#ffcf7a', 1], nhaque: ['#ffe2a8', -1], dongruong: ['#ffcf7a', 1], chosang: ['#fff1c8', -1], bosong: ['#ffd58a', -1], phongbenh: ['#d8fff0', 1], thuvien: ['#ffe2a0', -1], hoitruong: ['#fff1c8', -1], congvien: ['#fff1c8', -1], phobohoang: ['#e8d8c0', -1], tauca: ['#ffd58a', 1], hamxe: ['#e8fff4', -1], taphoa: ['#fff1c8', -1], phongthinghiem: ['#bff0ff', -1], vutru: ['#b9a6ff', -1], hanhlangcc: ['#f6fff4', -1] };
const prevPre = HOOKS.pre;
HOOKS.pre = (a, lt, info) => { if (prevPre) prevPre(a, lt, info); const d = RIM_VN[a.set]; if (d && !a.rim && E.cfg.pack !== 'nguechngoac') setRim(d[0], d[1]); };

// ---------------------------------------------------------------- KIEU CHU MOI (de chu tren hinh khong lap mot kieu)
// texts kind: sticker | viettay | chimui | gachxoa | goChu
const STK = { do: ['#e8473b', '#ffffff'], vang: ['#ffc83d', '#2a1a08'], xanh: ['#2f7fd0', '#ffffff'], hong: ['#f27aa8', '#ffffff'], trang: ['#f6f2e8', '#1a1a22'], la: ['#3fa05a', '#ffffff'], cam: ['#f08a2c', '#ffffff'], den: ['#1a1a22', '#ffd34d'] };
const fxv = (v, d) => (v === undefined ? d * E.W : v <= 1.5 ? v * E.W : v), fyv = (v, d) => (v === undefined ? d * E.H : v <= 1.5 ? v * E.H : v);
const prevText = HOOKS.text;
HOOKS.text = (g, tx, lt, info, ctx, a, k) => {
  const x = fxv(tx.x, 0.5), y = fyv(tx.y, 0.2), size = tx.size || 46, a0 = tx.at ?? 0.1;
  if (tx.kind === 'sticker') { const [bg, fg] = STK[tx.mau] || STK.vang; const s = String(tx.t).toUpperCase(); g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(tx.rot ?? -0.04); g.scale(k, k); g.font = `800 ${size}px ${FONT}`; const w = g.measureText(s).width + size * 1.1, h = size * 1.45;
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 14; g.shadowOffsetY = 6; rrect(g, -w / 2, -h / 2, w, h, h / 2, bg); g.shadowColor = 'transparent'; g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(s, 0, size * 0.05); g.restore(); return true; }
  if (tx.kind === 'viettay') { const s = String(tx.t), q = clamp((lt - a0) / 0.6); g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(tx.rot ?? -0.03); g.font = `400 ${size * 1.25}px "Patrick Hand", "Be Vietnam Pro"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = 'rgba(10,8,20,0.85)'; g.strokeText(s, 0, 0); g.fillStyle = tx.color || '#ffffff'; g.fillText(s, 0, 0); const w = g.measureText(s).width;
    g.strokeStyle = tx.gach || '#ffc83d'; g.lineWidth = size * 0.12; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 20 * q; i++) { const xx = -w / 2 + (w * i) / 20, yy = size * 0.75 + Math.sin(i * 1.3) * size * 0.06; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); return true; }
  if (tx.kind === 'chimui') { const x2 = fxv(tx.x2, 0.5), y2 = fyv(tx.y2, 0.5), q = clamp((lt - a0) / 0.5); g.save(); g.globalAlpha *= a; const mx = (x + x2) / 2 + (tx.cong ?? 80), my = (y + y2) / 2 - (tx.cong ?? 80);
    g.strokeStyle = tx.color || '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([]); g.beginPath(); let px = x, py = y + size * 0.6; g.moveTo(px, py); const N = 24; for (let i = 1; i <= N * q; i++) { const t = i / N; px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * x2; py = (1 - t) * (1 - t) * (y + size * 0.6) + 2 * (1 - t) * t * my + t * t * y2; g.lineTo(px, py); } g.stroke();
    if (q >= 1) { const ang = Math.atan2(y2 - my, x2 - mx); g.fillStyle = tx.color || '#ffffff'; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(ang - 0.5) * 30, y2 - Math.sin(ang - 0.5) * 30); g.lineTo(x2 - Math.cos(ang + 0.5) * 30, y2 - Math.sin(ang + 0.5) * 30); g.fill(); }
    g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.25; g.strokeStyle = '#111'; g.strokeText(String(tx.t).toUpperCase(), x, y); g.fillStyle = tx.color || '#ffffff'; g.fillText(String(tx.t).toUpperCase(), x, y); g.restore(); return true; }
  if (tx.kind === 'gachxoa') { const s = String(tx.t).toUpperCase(), q = clamp((lt - (tx.gachAt ?? a0 + 0.5)) / 0.35); g.save(); g.globalAlpha *= a; g.translate(x, y); g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 12; g.fillStyle = tx.color || '#ffffff'; g.fillText(s, 0, 0); g.shadowColor = 'transparent'; const w = g.measureText(s).width; line(g, [[-w / 2 - 10, size * 0.1], [-w / 2 - 10 + (w + 20) * q, -size * 0.05]], size * 0.14, '#e8473b'); g.restore(); return true; }
  if (tx.kind === 'goChu') { const s = String(tx.t), n = Math.floor((lt - a0) * (tx.toc ?? 24)); if (n <= 0) return true; g.save(); g.globalAlpha *= a; g.font = `700 ${size}px ${FONT_UI}`; g.textAlign = tx.align || 'left'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 10; g.fillStyle = tx.color || '#f6f2e8'; g.fillText(s.slice(0, n) + (n < s.length && Math.floor(lt * 4) % 2 ? '▌' : ''), x, y); g.restore(); return true; }
  return prevText ? prevText(g, tx, lt, info, ctx, a, k) : false;
};
