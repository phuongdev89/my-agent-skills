// gsb.js — phan rieng kenh "Giao Su But": boi canh toi co nguon sang (ham, truong dem, cong vien mua, pho mai ton),
// non den / den pin, bien LED "NGÀY x/y", nhan chu vang, ban do giay, giay ghi chu, dien thoai tin nhan, bong tuong tuong hong,
// thumbnail = anh AI (anh/THUMB.png) + chu 2 mau vien den day kieu kenh.
import { E, clamp, lerp, ease, rng, noise, alpha, shade, radGrad, linGrad, text, measure, registerShot, img } from '/engine/core.js';
import { PAL, FONT, FONT_UI, fx, fy, fs, pop, window01, rrect, oval, line, light, bold, vignette } from './ink.js';
import { nguoi, setRim, RIM, star } from './nguoi.js';
import { set, PROPS, EXTRA } from './sets.js';
import { HOOKS, tpl, camera, bg, drawActor, drawTexts, drawFx, drawHud } from './templates.js';

// ---------------------------------------------------------------- do vat
Object.assign(PROPS, {
  giuongtang(g, x, y, s = 1, o = {}) { const w = 330 * s, h = 520 * s, c = o.mau || '#7d8196', c2 = shade(c, -0.25);
    [0, w].forEach((dx) => rrect(g, x + dx - 9 * s, y - h, 18 * s, h, 6 * s, c));
    [0.08, 0.55].forEach((k) => { const yy = y - h * (1 - k) + 70 * s; rrect(g, x - 4 * s, yy + 24 * s, w + 8 * s, 18 * s, 6 * s, c2); rrect(g, x + 10 * s, yy - 6 * s, w - 20 * s, 34 * s, 14 * s, o.nem || '#5c6688'); rrect(g, x + 16 * s, yy - 22 * s, 70 * s, 22 * s, 10 * s, '#c9cbd8'); });
    for (let i = 0; i < 4; i++) rrect(g, x - 34 * s, y - h * 0.18 - i * 70 * s, 34 * s, 9 * s, 4 * s, c); },
  quattay(g, x, y, s = 1, o = {}) { const t = o.t || 0, R = 95 * s, sp = o.quay === false ? 0 : (o.toc ?? 2.2);
    oval(g, x, y, R + 10 * s, R + 10 * s, '#3b3d4c'); g.save(); g.lineWidth = 6 * s; g.strokeStyle = '#8b8fa3'; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.restore();
    for (let i = 0; i < 4; i++) { const a = t * sp + i * Math.PI / 2; g.save(); g.translate(x, y); g.rotate(a); oval(g, R * 0.45, 0, R * 0.42, R * 0.17, '#9ea3b8'); g.restore(); }
    oval(g, x, y, 14 * s, 14 * s, '#5a5d6e'); line(g, [[x + R, y], [x + R + 110 * s, y]], 8 * s, '#8b8fa3'); oval(g, x + R + 118 * s, y, 11 * s, 11 * s, '#e0503e');
    line(g, [[x, y - R - 8 * s], [x, y - R - 160 * s]], 22 * s, '#565a6b'); },
  dongho_ap(g, x, y, s = 1, o = {}) { const R = 46 * s, k = clamp(o.kim ?? 0.6); rrect(g, x - R * 1.6, y - R * 1.3, R * 3.2, R * 2.6, 8 * s, '#7c8094'); oval(g, x, y, R, R, '#f2f0ea'); g.save(); g.strokeStyle = '#e0503e'; g.lineWidth = 5 * s; g.beginPath(); g.arc(x, y, R * 0.8, Math.PI * 0.75, Math.PI * 1.05); g.stroke(); g.restore();
    const a = Math.PI * (0.75 + 1.5 * (1 - k)); line(g, [[x, y], [x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75]], 4 * s, '#222'); oval(g, x, y, 5 * s, 5 * s, '#222'); line(g, [[x + R * 1.6, y], [x + R * 2.6, y]], 6 * s, '#7c8094'); oval(g, x + R * 2.7, y, 9 * s, 9 * s, '#e0503e'); },
  bodam(g, x, y, s = 1, o = {}) { rrect(g, x - 26 * s, y - 80 * s, 52 * s, 80 * s, 8 * s, '#2b2d36'); line(g, [[x + 14 * s, y - 80 * s], [x + 14 * s, y - 130 * s]], 6 * s, '#2b2d36'); oval(g, x - 8 * s, y - 56 * s, 7 * s, 7 * s, (o.sang ? '#3fd27a' : '#2f6e4a')); if (o.sang) light(g, x - 8 * s, y - 56 * s, 40 * s, '#3fd27a', 0.6); for (let i = 0; i < 3; i++) line(g, [[x - 16 * s, y - 34 * s + i * 9 * s], [x + 16 * s, y - 34 * s + i * 9 * s]], 3 * s, '#4a4d5a'); },
  remvit(g, x, y, s = 1, o = {}) { const w = (o.w || 330) * s, h = (o.h || 620) * s, t = o.t || 0, mo = clamp(o.mo ?? 0);
    line(g, [[x - 20 * s, y - h], [x + w + 20 * s, y - h]], 7 * s, '#9aa0b4');
    g.save(); const ww = w * (1 - mo * 0.7); g.beginPath(); for (let i = 0; i <= 14; i++) { const xx = x + ww * i / 14; g.lineTo(xx, y - h + Math.sin(i * 1.7) * 4 * s); } for (let i = 14; i >= 0; i--) { const xx = x + ww * i / 14 + Math.sin(i * 1.3 + t) * 6 * s; g.lineTo(xx, y + Math.sin(i * 1.7) * 6 * s); } g.closePath(); g.fillStyle = o.mau || '#eef0f6'; g.fill(); g.clip();
    for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const vx = x + 30 * s + i * 55 * s * (1 - mo * 0.7) + (j % 2) * 26 * s, vy = y - h + 40 * s + j * 66 * s; PROPS.vit(g, vx, vy, 0.62 * s); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 1; i < 7; i++) g.fillRect(x + ww * i / 7 - 3 * s, y - h, 6 * s, h); g.restore(); },
  vit(g, x, y, s = 1) { oval(g, x, y, 22 * s, 15 * s, '#f2c23a'); oval(g, x + 14 * s, y - 14 * s, 11 * s, 11 * s, '#f2c23a'); g.fillStyle = '#ef8a2c'; g.beginPath(); g.moveTo(x + 23 * s, y - 15 * s); g.lineTo(x + 33 * s, y - 12 * s); g.lineTo(x + 23 * s, y - 9 * s); g.fill(); oval(g, x + 16 * s, y - 16 * s, 2.4 * s, 2.4 * s, '#222'); },
  thung(g, x, y, s = 1, o = {}) { const w = (o.w || 170) * s, h = (o.h || 120) * s, c = o.mau || '#c99a5a'; rrect(g, x - w / 2, y - h, w, h, 6 * s, c); g.fillStyle = shade(c, -0.12); g.fillRect(x - w / 2, y - h * 0.62, w, h * 0.1); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x - w / 2, y - h, w, h * 0.12); if (o.chu) text(g, o.chu, x, y - h * 0.32, { size: 22 * s, font: FONT_UI, weight: 800, color: shade(c, -0.45) }); },
  bonnuoc(g, x, y, s = 1, o = {}) { rrect(g, x - 85 * s, y - 230 * s, 170 * s, 230 * s, 30 * s, o.mau || '#3e6d78'); rrect(g, x - 85 * s, y - 230 * s, 170 * s, 30 * s, 14 * s, shade(o.mau || '#3e6d78', 0.15)); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x - 70 * s, y - 200 * s, 18 * s, 180 * s); },
  denbao(g, x, y, s = 1, o = {}) { const on = o.tat ? 0 : 1, fl = 0.9 + 0.1 * noise((o.t || 0) * 6, 3); if (on) light(g, x, y - 40 * s, 420 * s * fl, '#ffb45a', 0.55); rrect(g, x - 26 * s, y - 80 * s, 52 * s, 80 * s, 10 * s, '#4a3b2c'); rrect(g, x - 18 * s, y - 70 * s, 36 * s, 56 * s, 8 * s, on ? '#ffe2a0' : '#6a5a48'); line(g, [[x - 14 * s, y - 92 * s], [x, y - 108 * s], [x + 14 * s, y - 92 * s]], 4 * s, '#4a3b2c'); },
  xo(g, x, y, s = 1, o = {}) { g.fillStyle = o.mau || '#b9c0cc'; g.beginPath(); g.moveTo(x - 55 * s, y - 120 * s); g.lineTo(x + 55 * s, y - 120 * s); g.lineTo(x + 42 * s, y); g.lineTo(x - 42 * s, y); g.closePath(); g.fill(); rrect(g, x - 60 * s, y - 132 * s, 120 * s, 16 * s, 6 * s, shade(o.mau || '#b9c0cc', -0.15)); if (o.chu) text(g, o.chu, x, y - 60 * s, { size: 34 * s, font: FONT, weight: 800, color: '#3a3d4a' }); },
  ongthong(g, x, y, s = 1) { rrect(g, x - 18 * s, y - 150 * s, 36 * s, 150 * s, 6 * s, '#8c8f9e'); oval(g, x, y - 160 * s, 110 * s, 34 * s, '#7a6050'); g.fillStyle = '#7a6050'; g.beginPath(); g.ellipse(x, y - 160 * s, 110 * s, 60 * s, 0, Math.PI, 0); g.fill(); oval(g, x - 30 * s, y - 185 * s, 16 * s, 8 * s, 'rgba(255,255,255,0.15)'); },
  giayghi(g, x, y, s = 1, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.03); rrect(g, -110 * s, -150 * s, 220 * s, 280 * s, 4 * s, '#efe6c9'); for (let i = 0; i < 7; i++) line(g, [[-80 * s, -100 * s + i * 34 * s], [80 * s, -100 * s + i * 34 * s]], 3 * s, '#b9ad8a'); g.restore(); },
  cho(g, x, y, s = 1, o = {}) { const t = o.t || 0, br = 1 + Math.sin(t * 2) * 0.03, c = o.mau || '#b07a4a'; oval(g, x, y - 55 * s, 150 * s * br, 60 * s * br, c); oval(g, x + 130 * s, y - 70 * s, 62 * s, 52 * s, c); oval(g, x + 105 * s, y - 108 * s, 22 * s, 38 * s, shade(c, -0.25), -0.5); oval(g, x + 182 * s, y - 62 * s, 22 * s, 16 * s, shade(c, 0.15)); oval(g, x + 198 * s, y - 66 * s, 7 * s, 6 * s, '#222'); line(g, [[x + 120 * s, y - 72 * s], [x + 145 * s, y - 70 * s]], 4 * s, '#222'); oval(g, x - 140 * s, y - 40 * s, 40 * s, 18 * s, c, 0.4);
    if (o.ngu !== false) for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; g.save(); g.globalAlpha = Math.sin(q * Math.PI); text(g, 'z', x + 170 * s + q * 60 * s, y - 130 * s - q * 90 * s, { size: (26 + i * 8) * s, font: FONT, weight: 800, color: '#ffffff' }); g.restore(); } },
  cong(g, x, y, s = 1, o = {}) { const w = (o.w || 900) * s, h = 300 * s; for (let i = 0; i <= 18; i++) line(g, [[x - w / 2 + w * i / 18, y], [x - w / 2 + w * i / 18, y - h]], 9 * s, '#4a4e60'); line(g, [[x - w / 2, y - h * 0.9], [x + w / 2, y - h * 0.9]], 12 * s, '#4a4e60'); line(g, [[x - w / 2, y - h * 0.15], [x + w / 2, y - h * 0.15]], 12 * s, '#4a4e60'); if (o.xich) { g.save(); g.strokeStyle = '#9aa0b0'; g.lineWidth = 6 * s; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x - 60 * s + i * 20 * s, y - h * 0.5 + Math.sin(i) * 6 * s, 12 * s, 7 * s, 0, 0, 7); g.stroke(); } rrect(g, x + 80 * s, y - h * 0.55, 40 * s, 50 * s, 6 * s, '#c9a24a'); g.restore(); } },
  pin(g, x, y, s = 1, o = {}) { const p = clamp(o.p ?? 0.04); rrect(g, x - 70 * s, y - 34 * s, 130 * s, 68 * s, 12 * s, '#f2f2f2'); rrect(g, x - 62 * s, y - 26 * s, 114 * s, 52 * s, 8 * s, '#1a1a22'); rrect(g, x + 62 * s, y - 14 * s, 12 * s, 28 * s, 4 * s, '#f2f2f2'); rrect(g, x - 58 * s, y - 22 * s, Math.max(6 * s, 106 * s * p), 44 * s, 6 * s, p < 0.15 ? '#ff4a3d' : '#3fd27a'); },
  hopsua_gsb(g, x, y, s = 1) { rrect(g, x - 30 * s, y - 70 * s, 60 * s, 70 * s, 6 * s, '#eaeaea'); },
});

// ---------------------------------------------------------------- boi canh
const conc = (g, top, bot, c1, c2) => { g.fillStyle = linGrad(g, 0, top, 0, bot, [[0, c1], [1, c2]]); g.fillRect(-300, top, E.W + 600, bot - top); };
EXTRA.ham = (g, o, M, U) => { // ham tru an: tuong be tong toi, giuong tang, quat tay, ke bo dam, rem vit, thung, bon nuoc
  const gy = U.GY(), w = E.W, h = E.H;
  conc(g, -200, gy, '#3e3f52', '#4d4e62'); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 5; i++) g.fillRect(-300, h * (0.12 + i * 0.17), w + 600, 4);
  g.fillStyle = '#2c2d3c'; g.fillRect(-300, -200, w + 600, h * 0.08 + 200); line(g, [[-300, h * 0.06], [w + 300, h * 0.06]], 16, '#5a5c70');
  conc(g, gy, h + 200, '#34354a', '#26273a');
  PROPS.giuongtang(g, w * 0.03, gy, 0.95, {});
  PROPS.quattay(g, w * 0.33, h * 0.36, 1, { t: o.t, quay: o.quay });
  PROPS.dongho_ap(g, w * 0.33 + 290, h * 0.46, 0.8, { kim: o.kim ?? 0.65 });
  rrect(g, w * 0.5, h * 0.33, 240, 12, 3, '#555869'); PROPS.bodam(g, w * 0.53, h * 0.33, 0.9, { sang: o.bodam });
  g.save(); g.translate(w * 0.6, h * 0.17); g.rotate(0.02); rrect(g, 0, 0, 120, 100, 3, '#cbb98a'); for (let i = 0; i < 5; i++) line(g, [[14, 18 + i * 16], [104, 18 + i * 16]], 3, '#9c8c64'); g.restore();
  PROPS.bonnuoc(g, w * 0.12 + 330, gy, 0.85, {});
  PROPS.thung(g, w * 0.66, gy, 1, {}); PROPS.thung(g, w * 0.66, gy - 120, 0.85, { mau: '#b88a50' });
  if (o.rem !== false) PROPS.remvit(g, w * 0.78, gy + 10, 1, { t: o.t, mo: o.remMo });
  if (o.den !== false) PROPS.denbao(g, o.denX ? w * o.denX : w * 0.58, gy, 0.9, { t: o.t, tat: o.den === 0 });
  M.giuong = [w * 0.12, gy]; M.quat = [w * 0.33, h * 0.36]; M.rem = [w * 0.86, gy];
};
const windowsRow = (g, y, hh, o = {}) => { for (let i = 0; i < 8; i++) { const x = -60 + i * 300; rrect(g, x, y, 170, hh, 4, o.khung || '#e6dcc8'); rrect(g, x + 8, y + 8, 154, hh - 16, 2, o.kinh || '#2b2e48'); line(g, [[x + 85, y + 8], [x + 85, y + hh - 8]], 6, o.khung || '#e6dcc8'); if (o.sang && i % 3 === 1) { light(g, x + 85, y + hh / 2, 160, '#ffd58a', 0.35); rrect(g, x + 8, y + 8, 154, hh - 16, 2, alpha('#ffd58a', 0.6)); } } };
EXTRA.truongdem = (g, o, M, U) => { // mat ngoai truong ban dem: troi tim sao, tuong be, cua so, bien ten, cua co den + bac them
  const gy = U.GY(), w = E.W, h = E.H; U.fillSky(g, ['#1d1838', '#3a2f55']); const r = rng(5); for (let i = 0; i < 60; i++) oval(g, r() * w, r() * h * 0.3, 1 + r() * 2, 1 + r() * 2, alpha('#fff', 0.3 + r() * 0.5));
  g.fillStyle = linGrad(g, 0, h * 0.18, 0, gy, [[0, '#6e5a68'], [1, '#8a7078']]); g.fillRect(-300, h * 0.18, w + 600, gy - h * 0.18);
  windowsRow(g, h * 0.3, h * 0.2, { sang: o.sang });
  if (o.ten !== '') text(g, o.ten || 'PHÒNG THỰC HÀNH', w * (o.tenX ?? 0.62), h * 0.25, { size: 40, font: FONT_UI, weight: 800, color: alpha('#e8dcd8', 0.75) });
  if (o.cua !== false) { const cx = w * (o.cuaX ?? 0.86); rrect(g, cx - 70, gy - 290, 140, 290, 4, '#7a5040'); for (let i = 0; i < 3; i++) rrect(g, cx - 150 - i * 20, gy - 30 + i * 0 - (2 - i) * 28, 300 + i * 40, 28, 2, '#6a6470'); rrect(g, cx - 22, gy - 320, 44, 24, 4, '#efe2c0'); light(g, cx, gy - 300, 360, '#ffd9a0', 0.4); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, gy - 300, 0, gy, [[0, 'rgba(255,220,160,0.28)'], [1, 'rgba(255,220,160,0)']]); g.beginPath(); g.moveTo(cx - 18, gy - 300); g.lineTo(cx + 18, gy - 300); g.lineTo(cx + 190, gy); g.lineTo(cx - 190, gy); g.fill(); g.restore(); }
  conc(g, gy, h + 200, '#3f3a42', '#2a2730'); M.cua = [w * (o.cuaX ?? 0.86), gy];
};
EXTRA.hanhlangdem = (g, o, M, U) => { const gy = U.GY(), w = E.W, h = E.H; U.fillSky(g, ['#1d1838', '#2d2648']); g.fillStyle = '#7a6670'; g.fillRect(-300, h * 0.08, w + 600, gy - h * 0.08); windowsRow(g, h * 0.22, h * 0.22, { kinh: '#2a2c44' }); for (let i = 0; i < 10; i++) { rrect(g, -100 + i * 240, h * 0.48, 90, gy - h * 0.48, 3, '#6a4438'); }
  g.fillStyle = '#3c4a7a'; g.fillRect(-300, gy - 70, w + 600, 8); for (let i = 0; i < 70; i++) g.fillRect(-300 + i * 40, gy - 70, 5, 70); if (o.chuong) { rrect(g, w * 0.48, h * 0.12, 60, 34, 6, '#d24a3a'); light(g, w * 0.5, h * 0.13, 120, '#ff5a4e', 0.5 * (0.5 + 0.5 * Math.sin((o.t || 0) * 12))); }
  conc(g, gy, h + 200, '#4a4450', '#2c2832'); };
EXTRA.congviendem = (g, o, M, U) => { // cong vien dem / mua: troi xanh den, hang cay den, nam ong thong
  const gy = U.GY(), w = E.W, h = E.H; U.fillSky(g, ['#141a2e', '#252c48']);
  const r = rng(8); for (let i = 0; i < 14; i++) { const x = -150 + i * 170 + r() * 60, rr = 90 + r() * 50, ty = gy - 170 - r() * 80; line(g, [[x, gy], [x, ty]], 16, '#0e1222'); oval(g, x, ty - rr * 0.4, rr, rr * 0.9, '#10142a'); oval(g, x + rr * 0.5, ty, rr * 0.7, rr * 0.6, '#10142a'); }
  g.fillStyle = '#1a1e2c'; g.fillRect(-300, gy, w + 600, h); line(g, [[-300, gy + 4], [w + 300, gy + 4]], 4, alpha('#5a6080', 0.5));
  if (o.ong !== false) PROPS.ongthong(g, w * (o.ongX ?? 0.72), gy, 0.9);
  if (o.tro) { g.fillStyle = 'rgba(160,160,170,0.25)'; g.fillRect(-300, gy - 6, w + 600, 14); }
};
EXTRA.phomaiton = (g, o, M, U) => { // pho nha nhieu mau, troi den + mang khoi tro
  const gy = U.GY(), w = E.W, h = E.H; U.fillSky(g, ['#2a2346', '#4a3a5e']);
  const cols = ['#c98a5a', '#6d8fa8', '#a86a7a', '#7aa07a', '#b8a060', '#8a7aa8', '#c07060'], r = rng(3);
  for (let i = 0; i < 10; i++) { const x = -120 + i * 220, hh = 260 + r() * 120, c = cols[i % cols.length]; rrect(g, x, gy - hh, 200, hh, 2, shade(c, -0.25)); g.fillStyle = shade(c, -0.05); g.beginPath(); g.moveTo(x - 14, gy - hh); g.lineTo(x + 100, gy - hh - 70); g.lineTo(x + 214, gy - hh); g.fill(); for (let k = 0; k < 2; k++) rrect(g, x + 30 + k * 90, gy - hh + 60, 50, 60, 3, alpha('#20203a', 0.8)); }
  if (o.khoi) { const t = o.t || 0; g.save(); g.fillStyle = 'rgba(18,16,26,0.92)'; for (let i = 0; i < 9; i++) oval(g, w * (0.55 + i * 0.08) - t * 6, h * (0.12 + Math.sin(i) * 0.06), 160, 120, 'rgba(18,16,26,0.9)'); g.restore(); }
  conc(g, gy, h + 200, '#3a3640', '#25222a'); line(g, [[-300, gy + 70], [w + 300, gy + 70]], 4, alpha('#d8d0c0', 0.4));
};
EXTRA.lophocsang = (g, o, M, U) => { // lop hoc ban ngay kieu kenh: tuong kem, 3 cua so lon co mat troi, bang xanh, dong ho
  const gy = U.GY(), w = E.W, h = E.H; g.fillStyle = '#e6d9c2'; g.fillRect(-300, -200, w + 600, gy + 200); g.fillStyle = '#c9b48f'; g.fillRect(-300, gy - 160, w + 600, 160);
  for (let i = 0; i < 3; i++) { const x = w * (0.02 + i * 0.25), y = h * 0.1, ww = w * 0.2, hh = h * 0.42; rrect(g, x, y, ww, hh, 4, '#f4ecdc'); g.fillStyle = linGrad(g, 0, y, 0, y + hh, [[0, o.dem ? '#232a4a' : '#bfe0ee'], [1, o.dem ? '#3a3a5c' : '#eef3e2']]); g.fillRect(x + 10, y + 10, ww - 20, hh - 20); if (!o.dem) { oval(g, x + ww * 0.55, y + hh * 0.35, 40, 40, '#fff8de'); light(g, x + ww * 0.55, y + hh * 0.35, 200, '#fff3c0', 0.4); } oval(g, x + ww * 0.5, y + hh, ww * 0.6, hh * 0.25, '#7fa66a'); line(g, [[x + ww / 2, y], [x + ww / 2, y + hh]], 8, '#f4ecdc'); line(g, [[x, y + hh * 0.45], [x + ww, y + hh * 0.45]], 8, '#f4ecdc'); }
  rrect(g, w * 0.78, h * 0.14, w * 0.3, h * 0.3, 4, '#3f5a4b'); PROPS.dongho(g, w * 0.72, h * 0.09, 0.5, { gio: 10, phut: 10 });
  if (!o.dem) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,200,0.12)'; for (let i = 0; i < 3; i++) { const x = w * (0.04 + i * 0.25); g.beginPath(); g.moveTo(x, h * 0.12); g.lineTo(x + w * 0.2, h * 0.12); g.lineTo(x + w * 0.38, gy); g.lineTo(x + w * 0.12, gy); g.fill(); } g.restore(); }
  conc(g, gy, h + 200, '#b49a78', '#9a8262'); for (let i = 0; i < 4; i++) { rrect(g, w * (0.08 + i * 0.22), gy - 120, 260, 18, 4, '#9a6a44'); line(g, [[w * (0.08 + i * 0.22) + 20, gy - 102], [w * (0.08 + i * 0.22) + 20, gy]], 8, '#6a4a34'); line(g, [[w * (0.08 + i * 0.22) + 240, gy - 102], [w * (0.08 + i * 0.22) + 240, gy]], 8, '#6a4a34'); }
};
EXTRA.giay = (g) => { g.fillStyle = '#e9dfc6'; g.fillRect(-300, -200, E.W + 600, E.H + 400); const r = rng(11); g.save(); g.globalAlpha = 0.18; for (let i = 0; i < 260; i++) oval(g, r() * E.W, r() * E.H, 6 + r() * 18, 2 + r() * 4, r() > 0.5 ? '#c9b98f' : '#f5ecd6', r() * 3); g.restore(); };
EXTRA.toiden = (g) => { g.fillStyle = '#07070c'; g.fillRect(-300, -200, E.W + 600, E.H + 400); };
EXTRA.mua_xam = (g, o, M, U) => { U.fillSky(g, ['#22263a', '#383c50']); g.fillStyle = '#2a2c36'; g.fillRect(-300, U.GY(), E.W + 600, E.H); };

// ---------------------------------------------------------------- hieu ung bo sung (trong may quay)
// non: nguon sang hinh non. { kind: 'non', x, y, goc (do, 90 = chieu xuong), dai, rong (do), mau, a, at, dur }
// denpin: nhu non nhung hep, sang trang. muiten: { kind: 'muiten', tu: [x, y], den: [x, y], mau, dut, nhan }
// tro: bui tro xam roi. tim_bay: tim hong bay len. hoi: hoi tho.
HOOKS.fx = (g, f, lt, info, ctx, x, y, p) => {
  if (f.kind === 'non' || f.kind === 'denpin') {
    const a0 = f.at ?? 0, k = clamp((lt - a0) / 0.25) * (f.dur ? clamp((a0 + f.dur - lt) / 0.25) : 1); if (k <= 0) return true;
    const ang = ((f.goc ?? 90) + (f.lac ? Math.sin(lt * 1.3) * f.lac : 0)) * Math.PI / 180, L = fs(f.dai, f.kind === 'denpin' ? 0.75 : 0.9), sp = ((f.rong ?? (f.kind === 'denpin' ? 26 : 40)) / 2) * Math.PI / 180, col = f.mau || (f.kind === 'denpin' ? '#fff6e0' : '#ffe2b0');
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * (f.a ?? (f.kind === 'denpin' ? 0.55 : 0.4));
    g.fillStyle = radGrad(g, x, y, 0, L, [[0, alpha(col, 0.9)], [0.6, alpha(col, 0.35)], [1, alpha(col, 0)]]);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - sp) * L, y + Math.sin(ang - sp) * L); g.lineTo(x + Math.cos(ang + sp) * L, y + Math.sin(ang + sp) * L); g.closePath(); g.fill();
    light(g, x, y, 60, col, 0.6); g.restore(); return true;
  }
  if (f.kind === 'muiten') {
    const A = [fx(f.tu[0]), fy(f.tu[1])], B = [fx(f.den[0]), fy(f.den[1])], q = ease.out(clamp((lt - (f.at ?? 0)) / (f.dur ?? 0.8))); if (q <= 0) return true;
    const C = [lerp(A[0], B[0], q), lerp(A[1], B[1], q)], col = f.mau || '#ffc83d';
    g.save(); g.lineWidth = f.day || 7; g.strokeStyle = col; g.lineCap = 'round'; if (f.dut !== false) g.setLineDash([22, 16]); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(C[0], C[1]); g.stroke(); g.setLineDash([]);
    const an = Math.atan2(B[1] - A[1], B[0] - A[0]); g.fillStyle = col; g.beginPath(); g.moveTo(C[0] + Math.cos(an) * 30, C[1] + Math.sin(an) * 30); g.lineTo(C[0] + Math.cos(an + 2.5) * 30, C[1] + Math.sin(an + 2.5) * 30); g.lineTo(C[0] + Math.cos(an - 2.5) * 30, C[1] + Math.sin(an - 2.5) * 30); g.fill(); g.restore();
    if (f.nhan) labelVang(g, f.nhan, (A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 60, 46, col, q); return true;
  }
  if (f.kind === 'tro') { const r = rng(f.seed || 12); g.save(); for (let i = 0; i < (f.n || 90); i++) { const xx = (r() * E.W + Math.sin(lt * 0.7 + i) * 30), yy = (r() * E.H + lt * (40 + r() * 50)) % E.H, rr = 2 + r() * 4; oval(g, xx, yy, rr, rr, alpha('#b9b9c4', 0.5)); } g.restore(); return true; }
  return false;
};

// ---------------------------------------------------------------- chu bo sung
function labelVang(g, s, x, y, size, color, a = 1, k = 1) { // nhan IN HOA mau vang, bong mo (khong vien day) kieu kenh
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = size * 0.35; g.shadowOffsetY = size * 0.06; g.fillStyle = color || '#ffc83d'; g.fillText(String(s).toUpperCase(), 0, 0); g.restore();
}
export function led(g, s, x, y, size = 46, a = 1, k = 1) { // bien LED do "NGÀY 2/90"
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); g.font = `800 ${size}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = `${size * 0.08}px`;
  const w = g.measureText(s).width + size * 0.9, h = size * 1.35; rrect(g, -w / 2, -h / 2, w, h, 6, '#1a1214'); g.lineWidth = 3; g.strokeStyle = '#3a2226'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 6); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3b30'; g.shadowBlur = size * 0.6; g.fillStyle = '#ff4a3d'; g.fillText(s, 0, size * 0.04); g.shadowBlur = size * 0.2; g.fillText(s, 0, size * 0.04); g.restore();
}
// texts kind: led | vang | nho | nghi (bong tuong tuong hong co nguoi ti hon) | so_lon
HOOKS.text = (g, tx, lt, info, ctx, a, k) => {
  if (tx.kind === 'led') { let s = tx.t; if (tx.from !== undefined) { const n = Math.round(lerp(tx.from, tx.to, clamp((lt - (tx.at ?? 0)) / (tx.soDur ?? 0.8)))); s = (tx.mau_t || 'NGÀY {n}/{het}').replace('{n}', n).replace('{het}', tx.het ?? 90); } led(g, s, fx(tx.x, 0.5), fy(tx.y, 0.1), tx.size || 46, a, k); return true; }
  if (tx.kind === 'vang') { labelVang(g, tx.t, fx(tx.x, 0.5), fy(tx.y, 0.2), tx.size || 40, tx.color, a, k); return true; }
  if (tx.kind === 'nho') { text(g, String(tx.t).toUpperCase(), fx(tx.x, 0.5), fy(tx.y, 0.2), { size: tx.size || 30, font: FONT, weight: 800, color: alpha(tx.color || '#ffffff', 0.92 * a) }); return true; }
  if (tx.kind === 'nghi') { // bong tuong tuong hong
    const x = fx(tx.x, 0.68), y = fy(tx.y, 0.3), w = fs(tx.w, 0.42) * 1.0, hh = fs(tx.h, 0.3), q = ease.outBack(clamp((lt - (tx.at ?? 0.1)) / 0.4)); if (q <= 0) return true;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(q, q); oval(g, 0, 0, w / 2, hh / 2, '#f6c6d4'); g.save(); g.beginPath(); g.ellipse(0, 0, w / 2, hh / 2, 0, 0, 7); g.clip(); light(g, 0, 0, w * 0.6, '#ffffff', 0.25);
    const cast = tx.cast || ['ban', 'crush']; cast.forEach((c, i) => nguoi(g, (i - (cast.length - 1) / 2) * w * 0.2, hh * 0.32, hh * 0.62, { who: c, face: tx.face || 'vui', facing: i ? -1 : 1, t: lt, noShadow: true, rim: false }));
    if (tx.tim !== false) for (let i = 0; i < 5; i++) { const qq = ((lt * 0.5 + i / 5) % 1); g.globalAlpha = Math.sin(qq * Math.PI); PROPS.tim(g, -w * 0.3 + i * w * 0.15, hh * 0.1 - qq * hh * 0.35, 0.16, {}); }
    g.restore(); g.restore(); oval(g, x - w * 0.42, y + hh * 0.55, 16, 16, '#f6c6d4'); oval(g, x - w * 0.5, y + hh * 0.75, 9, 9, '#f6c6d4'); return true;
  }
  if (tx.kind === 'so_lon') { labelVang(g, tx.t, fx(tx.x, 0.5), fy(tx.y, 0.3), tx.size || 72, tx.color || '#ffc83d', a, k); return true; }
  return false;
};

// moi canh: dat anh sang vien theo args.rim = { mau, ben (-1 trai | 1 phai) } hoac mac dinh theo boi canh
const RIM_SET = { ham: ['#f3a861', -1], truongdem: ['#c9a6e8', -1], hanhlangdem: ['#c9a6e8', -1], congviendem: ['#9fb2e0', 1], phomaiton: ['#c9a6e8', -1], lophocsang: ['#ffe6b0', -1], giay: ['#ffffff', -1] };
HOOKS.pre = (a) => { const d = RIM_SET[a.set] || ['#f3b06a', -1]; setRim(a.rim?.mau || d[0], a.rim?.ben || d[1]); };

// ---------------------------------------------------------------- mau canh moi
const overlays2 = (g, lt, info, ctx) => { const a = info.args; vignette(g, a.vignette ?? 0.42); (HOOKS.hud || drawHud)(g, lt, info, a.hud === false ? null : (a.hud || E.cfg.hud)); drawTexts(g, lt, info, a.texts, ctx); };
// bandogiay: ban do ve tren giay kem. args: diem [{ x, y, ten, icon: truong|cho|nha|thidau|congvien|khoa|benhvien, at }], duong [{ tu: [x,y], den: [x,y], cong (do cong), mau, dut, day, at, dur }], km { t, x, y, at }, xoa { x, y, at } (dau X do), khoanh { x, y, r, at, nhan }, cam
const ICON_MAP = {
  truong: (g, x, y) => { rrect(g, x - 44, y - 34, 88, 56, 4, '#d9a86a'); line(g, [[x - 30, y - 34], [x - 30, y - 90]], 4, '#6a4a34'); g.fillStyle = '#e0503e'; g.beginPath(); g.moveTo(x - 30, y - 90); g.lineTo(x, y - 80); g.lineTo(x - 30, y - 70); g.fill(); },
  cho: (g, x, y) => { rrect(g, x - 30, y - 22, 60, 36, 4, '#f2a3b4'); },
  nha: (g, x, y) => { rrect(g, x - 26, y - 20, 52, 32, 3, '#8fc08a'); },
  khoa: (g, x, y) => { rrect(g, x - 26, y - 20, 52, 32, 3, '#9ad08a'); },
  thidau: (g, x, y) => { rrect(g, x - 54, y - 30, 108, 50, 18, '#8fb6d8'); oval(g, x, y - 30, 54, 16, '#a9c8e2'); },
  congvien: (g, x, y) => { [[-24, 0], [24, 0], [0, -26], [0, 24]].forEach(([dx, dy]) => oval(g, x + dx, y + dy, 26, 26, '#8fc08a')); },
  benhvien: (g, x, y) => { rrect(g, x - 34, y - 34, 68, 68, 8, '#ffffff'); rrect(g, x - 8, y - 24, 16, 48, 2, '#e0503e'); rrect(g, x - 24, y - 8, 48, 16, 2, '#e0503e'); },
};
tpl('bandogiay', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    g.fillStyle = '#e4d8bc'; g.fillRect(-300, -200, E.W + 600, E.H + 400); EXTRA.giay(g);
    for (const r of a.phuong || [[0.05, 0.62, 0.95, 0.32], [0.1, 0.85, 0.75, 0.0]]) line(g, [[fx(r[0]), fy(r[1])], [fx(r[2]), fy(r[3])]], 16, '#b6a888');
    for (const d of a.duong || []) { const A = [fx(d.tu[0]), fy(d.tu[1])], B = [fx(d.den[0]), fy(d.den[1])], C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - fs(d.cong ?? 0.12)], q = ease.inOut(clamp((lt - (d.at ?? 0.3)) / (d.dur ?? 1.2))); if (q <= 0) continue;
      g.save(); g.lineWidth = d.day || 7; g.strokeStyle = d.mau || '#3d5fd0'; g.lineCap = 'round'; if (d.dut !== false) g.setLineDash(d.ket ? [6, 0] : [18, 14]); g.beginPath(); for (let i = 0; i <= 50 * q; i++) { const t = i / 50, xx = (1 - t) ** 2 * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], yy = (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }
    for (const d of a.diem || []) { const k = pop(lt, d.at ?? 0.1, 0.35); if (k <= 0) continue; const x = fx(d.x), y = fy(d.y); g.save(); g.translate(x, y); g.scale(k, k); (ICON_MAP[d.icon] || ICON_MAP.nha)(g, 0, 0); g.restore(); if (d.ten) text(g, d.ten.toUpperCase(), x + (d.tx ?? 0), y + 46, { size: 26, font: FONT_UI, weight: 800, color: '#4a4030', a: k }); }
    if (a.ket) for (const kk of [].concat(a.ket)) { const q = clamp((lt - (kk.at ?? 0.8)) / 0.6); if (q <= 0) continue; g.save(); g.lineWidth = 16; g.strokeStyle = '#e0503e'; g.setLineDash([22, 10]); g.beginPath(); g.moveTo(fx(kk.tu[0]), fy(kk.tu[1])); g.lineTo(lerp(fx(kk.tu[0]), fx(kk.den[0]), q), lerp(fy(kk.tu[1]), fy(kk.den[1]), q)); g.stroke(); g.restore(); }
    if (a.km) labelVang(g, a.km.t, fx(a.km.x, 0.5), fy(a.km.y, 0.2), 56, '#3d5fd0', 1, pop(lt, a.km.at ?? 1, 0.35));
    if (a.xoa) { const q = clamp((lt - (a.xoa.at ?? 1.5)) / 0.3), x = fx(a.xoa.x), y = fy(a.xoa.y), s = 90; if (q > 0) { line(g, [[x - s, y - s], [x - s + 2 * s * q, y - s + 2 * s * q]], 22, '#e0403a'); if (q > 0.5) line(g, [[x + s, y - s], [x + s - 2 * s * (q - 0.5) * 2, y - s + 2 * s * (q - 0.5) * 2]], 22, '#e0403a'); } }
    if (a.khoanh) { const q = clamp((lt - (a.khoanh.at ?? 1)) / 0.6), x = fx(a.khoanh.x), y = fy(a.khoanh.y), R = fs(a.khoanh.r, 0.14); if (q > 0) { g.save(); g.lineWidth = 9; g.strokeStyle = '#ffc83d'; g.shadowColor = '#ffc83d'; g.shadowBlur = 20; g.beginPath(); g.arc(x, y, R, -1.6, -1.6 + q * 6.3); g.stroke(); g.restore(); if (a.khoanh.nhan) labelVang(g, a.khoanh.nhan, x + R * 1.3, y - R * 0.8, 70, '#ffc83d', q); } }
  });
  overlays2(g, lt, info, {});
});
// giaynote: to giay trang/kem tren nen toi, chu viet tay hien dan. args: dong ["Nam & M", ...], at, toc (ky tu/giay), nen (set), mau giay
tpl('giaynote', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'toiden', a.setArgs || {}, { mo: 4, dim: 0.2 });
    const w = E.W * 0.36, h = E.H * 0.82, x = fx(a.x, 0.5), y = fy(a.y, 0.52); g.save(); g.translate(x, y); g.rotate(a.rot ?? 0.015);
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 40; rrect(g, -w / 2, -h / 2, w, h, 3, a.mau || '#f4f1ea'); g.shadowBlur = 0;
    let n = Math.floor((lt - (a.at ?? 0.3)) * (a.toc ?? 18)); (a.dong || []).forEach((l, i) => { if (n <= 0) return; const s = l.slice(0, n); n -= l.length; text(g, s, -w / 2 + 60, -h / 2 + 100 + i * 66, { size: 46, font: '"Patrick Hand", "Be Vietnam Pro"', weight: 400, color: a.mauChu || '#2a3a8a', align: 'left' }); });
    g.restore();
  });
  overlays2(g, lt, info, {});
});
// zalo: dien thoai can canh, tay cam, khung chat co thanh tieu de xanh. args: ten ('Mẹ'), tin [{ t, at, minh }], set, setArgs, gio ('10:12' man khoa), x
tpl('zalo', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'hanhlangdem', a.setArgs || {}, { mo: 9, dim: 0.35 });
    const h = E.H * 0.98, w = h * 0.5, cx = fx(a.x, 0.5), cy = E.H * 0.62 + Math.sin(lt * 1.2) * 5;
    g.save(); g.translate(cx, cy); g.rotate(a.tilt ?? 0.03);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 50; rrect(g, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 52, '#1b1a22'); g.shadowBlur = 0;
    g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 42); g.clip();
    if (a.gio) { g.fillStyle = linGrad(g, 0, -h / 2, 0, h / 2, [[0, '#2a2a6a'], [1, '#6a3a8a']]); g.fillRect(-w / 2, -h / 2, w, h); text(g, a.gio, 0, -h * 0.3, { size: 72, font: FONT_UI, weight: 800, color: '#ffffff' }); }
    else { g.fillStyle = '#f3f4f8'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#2f6fe8'; g.fillRect(-w / 2, -h / 2, w, 120); oval(g, -w / 2 + 60, -h / 2 + 70, 26, 26, '#ffffff'); text(g, a.ten || 'Mẹ', -w / 2 + 100, -h / 2 + 72, { size: 32, font: FONT_UI, weight: 700, color: '#fff', align: 'left' });
      (a.tin || []).forEach((m, i) => { const a0 = m.at ?? 0.3 + i * 0.9, k = pop(lt, a0, 0.3); if (k <= 0) return; const lines = String(m.t).match(/.{1,18}(\s|$)/g) || [m.t], bh = 30 + lines.length * 44, bw = w * 0.74, y = -h / 2 + 160 + (a.tin.slice(0, i).reduce((p, q) => p + 26 + ((String(q.t).match(/.{1,18}(\s|$)/g) || [1]).length) * 44 + 26, 0)), x = m.minh ? w / 2 - bw - 24 : -w / 2 + 24;
        g.save(); g.translate(x + bw / 2, y + bh / 2); g.scale(k, k); rrect(g, -bw / 2, -bh / 2, bw, bh, 18, m.minh ? '#d6e6ff' : '#ffffff'); lines.forEach((l, j) => text(g, l.trim(), -bw / 2 + 26, -bh / 2 + 38 + j * 44, { size: 34, font: FONT_UI, weight: 600, color: '#1d1d24', align: 'left' })); g.restore(); }); }
    g.restore(); g.restore();
    oval(g, cx - w * 0.52, cy + h * 0.38, w * 0.16, w * 0.28, '#0d0d12', 0.5);
  });
  overlays2(g, lt, info, {});
});

// ---------------------------------------------------------------- thumbnail: anh AI (anh/THUMB.png) + chu kieu kenh
// thumbGsb({ dong1: 'KẸT VỚI', dong2: 'CRUSH?!', y: 0.13, size: 150, tags: [{ t: 'DÂN SỐ: 2', x, y, mau: 'do' | 'xanh' | 'hong' }], muiten: [{ t: 'BẠN', x, y, tox, toy }] })
// - dong1 trang + dong2 vang (#ffe14a), cung mot dong o tren cung (hoac 2 dong neu xuong: true), vien den rat day + bong do dam.
const NEON = { do: '#ff3b3b', xanh: '#33ff7a', hong: '#ff4fd8', vang: '#ffd23d', lam: '#4fc3ff' };
export function thumbTitle(g, o) {
  const size = o.size || 150, y = E.H * (o.y ?? 0.13), font = `900 ${size}px ${o.font || FONT}`;
  const parts = [[(o.dong1 || '').toUpperCase(), '#ffffff'], [(o.dong2 || '').toUpperCase(), o.mau2 || '#ffe14a']].filter((p) => p[0]);
  g.save(); g.font = font; if ('letterSpacing' in g) g.letterSpacing = '1px';
  const rows = o.xuong ? parts.map((p) => [p]) : [parts]; const sp = size * 0.28;
  rows.forEach((row, ri) => {
    const ws = row.map(([s]) => g.measureText(s).width), tot = ws.reduce((p, q) => p + q, 0) + sp * (row.length - 1); let sc = Math.min(1, E.W * 0.94 / tot);
    const yy = y + ri * size * 1.02; let x = (o.align === 'left' ? E.W * 0.04 : E.W / 2 - tot * sc / 2);
    row.forEach(([s, c], i) => { g.save(); g.translate(x, yy); g.scale(sc, sc); g.rotate(o.rot ?? 0); g.textAlign = 'left'; g.textBaseline = 'middle';
      g.lineJoin = 'round'; g.strokeStyle = '#0b0b12'; g.lineWidth = size * 0.32; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = size * 0.12; g.shadowOffsetY = size * 0.07; g.strokeText(s, 0, 0); g.shadowColor = 'transparent';
      g.lineWidth = size * 0.2; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); x += (ws[i] + sp) * sc; });
  });
  g.restore();
  for (const t of o.tags || []) neonTag(g, t.t, E.W * t.x, E.H * t.y, t.size || 64, NEON[t.mau] || t.mau || NEON.do);
  for (const m of o.muiten || []) { bold(g, m.t, E.W * m.x, E.H * m.y, { size: m.size || 44, color: '#ffffff', stroke: 10 }); if (m.tox !== undefined) { g.save(); g.strokeStyle = '#ffd23d'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(E.W * m.x, E.H * m.y + 30); g.quadraticCurveTo(E.W * (m.x + m.tox) / 2 - 20, E.H * (m.y + m.toy) / 2, E.W * m.tox, E.H * m.toy); g.stroke(); g.restore(); } }
}
export function neonTag(g, s, x, y, size, col) {
  g.save(); g.font = `800 ${size}px ${FONT}`; const w = g.measureText(s).width + size * 0.9, h = size * 1.3;
  light(g, x, y, size * 3, col, 0.35); rrect(g, x - w / 2, y - h / 2, w, h, 12, 'rgba(10,10,18,0.82)'); g.shadowColor = col; g.shadowBlur = size * 0.6; g.lineWidth = size * 0.09; g.strokeStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y + size * 0.04); g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = 0.35; g.fillText(s, x, y + size * 0.04); g.restore();
}
// thumbGsb(o): anh nen = anh AI o anh/<o.anh || 'THUMB'>.(png|jpg); chua co anh -> nen tam ve bang code (bo canh + nhan vat) de xem bo cuc
export function thumbGsb(o = {}) {
  const id = o.anh || 'THUMB';
  registerShot('thumb', {
    images: [id],
    draw(g) {
      const im = img(id);
      if (im) { const s = Math.max(E.W / im.width, E.H / im.height); g.drawImage(im, (E.W - im.width * s) / 2, (E.H - im.height * s) / 2, im.width * s, im.height * s); }
      else { set(g, o.set || 'ham', { t: 0, ...(o.setArgs || {}) }); g.fillStyle = 'rgba(40,20,90,0.35)'; g.fillRect(0, 0, E.W, E.H); setRim('#b98cff', -1);
        (o.cast || [{ who: 'ban', x: 0.3, face: 'soc' }, { who: 'crush', x: 0.75, face: 'nguong', facing: -1 }]).forEach((c) => nguoi(g, E.W * c.x, E.H * (c.y ?? 1.35), E.H * (c.h ?? 1.25), { who: c.who, face: c.face, facing: c.facing ?? 1, t: 0.3, blinkOff: true, noShadow: true, pose: c.pose, sweat: c.sweat }));
        if (o.goiy !== false) text(g, '(nen tam — dat anh AI vao anh/' + id + '.png)', E.W / 2, E.H * 0.96, { size: 26, font: FONT_UI, weight: 700, color: 'rgba(255,255,255,0.6)' }); }
      if (o.draw) o.draw(g);
    },
    overlay(g) { thumbTitle(g, o); },
  });
}
