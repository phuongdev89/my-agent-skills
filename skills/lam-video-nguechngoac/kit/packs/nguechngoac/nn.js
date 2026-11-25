// nn.js — phan rieng kenh "Nguech Ngoac": boi canh hoang hon hong-tim (pho nha, bep, thanh pho, ban cong, duong dua, duong xe),
// bang HUD dong ho goc trai, dong ho lon, so do khoa hoc phat sang (tiep suc tin hieu), thuoc roi, vach vang co nhan, the "vien thuoc",
// thumbnail = anh AI + chu 2 dong goc trai (trang + vang) dam, vien den, bong.
import { E, clamp, lerp, ease, rng, noise, alpha, shade, radGrad, linGrad, text, measure, registerShot, img } from '/engine/core.js';
import { PAL, FONT, FONT_UI, fx, fy, fs, pop, rrect, oval, line, light, bold, vignette } from './ink.js';
import { nguoi, setRim, RIM } from './nguoi.js';
import { set, PROPS, EXTRA } from './sets.js';
import { HOOKS, tpl, camera, bg, drawTexts, icon } from './templates.js';

const SKY = ['#7f5f9a', '#d49aa0'];
const sky = (g, c = SKY) => { g.fillStyle = linGrad(g, 0, -200, 0, E.H * 0.8, [[0, c[0]], [1, c[1]]]); g.fillRect(-300, -200, E.W + 600, E.H + 400); };
const ground = (g, gy, c1 = '#4e3a4c', c2 = '#3a2a3a') => { g.fillStyle = linGrad(g, 0, gy, 0, E.H + 200, [[0, c1], [1, c2]]); g.fillRect(-300, gy, E.W + 600, E.H + 200); };
function tree(g, x, gy, s = 1, c = '#2e2232') { line(g, [[x, gy], [x, gy - 260 * s]], 16 * s, c); oval(g, x, gy - 330 * s, 120 * s, 110 * s, c); oval(g, x - 70 * s, gy - 280 * s, 80 * s, 70 * s, c); oval(g, x + 75 * s, gy - 285 * s, 85 * s, 72 * s, c); }
function lamp(g, x, gy, s = 1) { line(g, [[x, gy], [x, gy - 420 * s]], 9 * s, '#2b2230'); line(g, [[x, gy - 420 * s], [x + 60 * s, gy - 420 * s]], 7 * s, '#2b2230'); light(g, x + 60 * s, gy - 410 * s, 180 * s, '#ffe0a8', 0.6); oval(g, x + 60 * s, gy - 410 * s, 12 * s, 8 * s, '#fff2d0');
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x - 200 * s, 0, x + 300 * s, 0, [[0, 'rgba(255,230,190,0)'], [0.5, 'rgba(255,230,190,0.35)'], [1, 'rgba(255,230,190,0)']]); g.fillRect(x - 200 * s, gy - 412 * s, 500 * s, 3 * s); g.restore(); }
function flowerPot(g, x, gy, s = 1) { g.fillStyle = '#b8724a'; g.beginPath(); g.moveTo(x - 34 * s, gy - 60 * s); g.lineTo(x + 34 * s, gy - 60 * s); g.lineTo(x + 26 * s, gy); g.lineTo(x - 26 * s, gy); g.fill(); oval(g, x, gy - 72 * s, 42 * s, 22 * s, '#3f6a46'); [[-18, -88], [0, -96], [18, -86], [-6, -80]].forEach(([dx, dy]) => oval(g, x + dx * s, gy + dy * s, 11 * s, 11 * s, '#e0505e')); }
function house(g, x, gy, w, h, c, o = {}) { rrect(g, x, gy - h, w, h, 2, c); rrect(g, x - 10, gy - h - 16, w + 20, 18, 2, shade(c, -0.12));
  const win = (wx, wy, ww, wh, on) => { rrect(g, wx - 6, wy - 6, ww + 12, wh + 12, 2, shade(c, -0.2)); rrect(g, wx, wy, ww, wh, 2, on ? '#f0b26a' : '#3a2e44'); if (on) { light(g, wx + ww / 2, wy + wh / 2, ww * 1.2, '#ffc27a', 0.35); g.fillStyle = 'rgba(255,240,200,0.25)'; g.fillRect(wx, wy, ww, wh * 0.45); } line(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 5, shade(c, -0.2)); line(g, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 5, shade(c, -0.2)); };
  win(x + w * 0.12, gy - h * 0.82, w * 0.26, h * 0.26, o.on1); win(x + w * 0.62, gy - h * 0.82, w * 0.26, h * 0.26, o.on2);
  rrect(g, x + w * 0.4, gy - h * 0.42, w * 0.2, h * 0.42, 2, '#33263a'); rrect(g, x + w * 0.44, gy - h * 0.38, w * 0.12, h * 0.1, 2, o.on3 ? '#f0b26a' : '#4a3a52'); oval(g, x + w * 0.56, gy - h * 0.2, 4, 4, '#d8b46a');
  win(x + w * 0.08, gy - h * 0.4, w * 0.24, h * 0.28, o.on3); win(x + w * 0.68, gy - h * 0.4, w * 0.24, h * 0.28, o.on1);
  for (let i = 0; i < 3; i++) rrect(g, x + w * 0.34 - i * 10, gy - 14 - i * 14 + 28, w * 0.32 + i * 20, 14, 2, '#5a4658'); }

// ---------------------------------------------------------------- boi canh
EXTRA.phohoang = (g, o, M, U) => { const gy = U.GY(), w = E.W; sky(g); oval(g, w * 0.85, E.H * 0.25, 46, 46, '#ffe6c8'); light(g, w * 0.85, E.H * 0.25, 260, '#ffd6b0', 0.35);
  g.fillStyle = '#5c4466'; for (let i = 0; i < 9; i++) g.fillRect(-200 + i * 260, E.H * 0.18 + (i % 3) * 30, 180, gy); // nha xa
  const cols = ['#6d4f63', '#755468', '#68495e']; for (let i = 0; i < 4; i++) house(g, -120 + i * 560, gy - 70, 480, 520, cols[i % 3], { on1: i % 2 === 0, on2: i % 2 === 1, on3: i === 1 || i === 3 });
  for (let i = 0; i < 4; i++) { flowerPot(g, -120 + i * 560 + 80, gy - 70); flowerPot(g, -120 + i * 560 + 400, gy - 70); }
  g.fillStyle = '#5a4458'; g.fillRect(-300, gy - 70, w + 600, 70); line(g, [[-300, gy - 70], [w + 300, gy - 70]], 4, '#7a6078');
  if (o.cay !== false) { tree(g, w * 0.18, gy - 70, 0.9); tree(g, w * 0.92, gy - 70, 1); }
  if (o.den !== false) lamp(g, w * 0.55, gy, 1);
  ground(g, gy, '#4a3848', '#30242e'); line(g, [[-300, gy + 6], [w + 300, gy + 6]], 5, '#6a5466'); };
EXTRA.bephoang = (g, o, M, U) => { const gy = U.GY(), w = E.W; g.fillStyle = '#7a5664'; g.fillRect(-300, -200, w + 600, gy + 200);
  rrect(g, w * 0.55, E.H * 0.16, w * 0.24, E.H * 0.34, 4, '#5e4250'); g.fillStyle = linGrad(g, 0, E.H * 0.17, 0, E.H * 0.5, [[0, '#9a6aa0'], [1, '#e8a088']]); g.fillRect(w * 0.56, E.H * 0.17, w * 0.22, E.H * 0.32); oval(g, w * 0.68, E.H * 0.42, 30, 30, '#ffe8c8'); g.fillStyle = '#5a3c5a'; for (let i = 0; i < 6; i++) g.fillRect(w * 0.56 + i * 70, E.H * 0.36 + (i % 2) * 20, 50, 120); line(g, [[w * 0.67, E.H * 0.17], [w * 0.67, E.H * 0.49]], 8, '#5e4250');
  rrect(g, -100, E.H * 0.1, w * 0.42, E.H * 0.16, 4, '#6a4a58'); rrect(g, -100, gy - 210, w * 0.46, 210, 4, '#6a4a58'); rrect(g, -100, gy - 222, w * 0.48, 16, 3, '#d8cdbd'); rrect(g, w * 0.86, gy - 470, 180, 470, 10, '#ece6e0'); line(g, [[w * 0.86 + 20, gy - 300], [w * 0.86 + 20, gy - 230]], 6, '#bdb5ae');
  oval(g, w * 0.15, gy - 236, 20, 20, '#e8e2dc'); light(g, w * 0.55, E.H * 0.3, 400, '#ffcf9a', 0.18); ground(g, gy, '#5a4050', '#40303c'); };
EXTRA.thanhpho = (g, o, M, U) => { const gy = U.GY(), w = E.W; sky(g, ['#6a4c8a', '#e0a090']); oval(g, w * 0.7, E.H * 0.42, 70, 70, '#ffe2c0'); light(g, w * 0.7, E.H * 0.42, 420, '#ffcfa8', 0.4);
  const r = rng(6); g.fillStyle = '#6a4a82'; for (let i = 0; i < 16; i++) { const hh = 180 + r() * 260; g.fillRect(-200 + i * 150, gy - hh, 130, hh); } g.fillStyle = '#4e3666'; for (let i = 0; i < 12; i++) { const hh = 120 + r() * 200; g.fillRect(-150 + i * 200 + 40, gy - hh, 150, hh); }
  ground(g, gy, '#2e2232', '#221824'); if (o.rao !== false) { for (let i = 0; i < 80; i++) line(g, [[-300 + i * 30, gy], [-300 + i * 30, gy - 70]], 4, '#1e1620'); line(g, [[-300, gy - 70], [w + 300, gy - 70]], 6, '#1e1620'); } };
EXTRA.bancong = (g, o, M, U) => { const gy = U.GY(), w = E.W; g.fillStyle = linGrad(g, 0, -200, 0, gy, [[0, '#a8c4e2'], [1, '#e6ece8']]); g.fillRect(-300, -200, w + 600, gy + 200); light(g, w * 0.7, E.H * 0.1, 600, '#fff6e0', 0.4);
  g.fillStyle = '#b8c6dc'; for (let i = 0; i < 10; i++) g.fillRect(-100 + i * 230, gy - 330 - (i % 3) * 60, 160, 400); rrect(g, -300, gy - 170, w + 600, 16, 4, '#f4f4f0'); for (let i = 0; i < 70; i++) rrect(g, -300 + i * 32, gy - 160, 12, 160, 3, '#eceff2');
  if (o.hoa !== false) [0.55, 0.67, 0.79].forEach((k, i) => { const x = w * k; g.fillStyle = '#c8704a'; g.beginPath(); g.moveTo(x - 50, gy - 260); g.lineTo(x + 50, gy - 260); g.lineTo(x + 40, gy - 170); g.lineTo(x - 40, gy - 170); g.fill(); line(g, [[x, gy - 260], [x, gy - 340]], 5, '#4f8a4a'); const c = ['#e85a7a', '#f2a03a', '#9a6ad8'][i]; for (let j = 0; j < 5; j++) oval(g, x - 30 + j * 15, gy - 340 - (j % 2) * 30, 16, 16, c); });
  g.fillStyle = '#c9b8a6'; g.fillRect(-300, gy, w + 600, E.H); };
EXTRA.duongdua = (g, o, M, U) => { const gy = U.GY(), w = E.W; g.fillStyle = '#3a2e4a'; g.fillRect(-300, -200, w + 600, E.H * 0.55 + 200); const r = rng(3); for (let i = 0; i < 900; i++) oval(g, r() * (w + 400) - 200, r() * E.H * 0.5, 4, 5, ['#6a5a8a', '#8a6a7a', '#5a7a9a', '#9a8a6a'][i % 4]);
  g.fillStyle = '#3f7a5a'; g.fillRect(-300, E.H * 0.55, w + 600, E.H * 0.05); g.fillStyle = '#b8503e'; g.fillRect(-300, E.H * 0.6, w + 600, E.H); for (let i = 0; i < 5; i++) line(g, [[-300, E.H * (0.64 + i * 0.075)], [w + 300, E.H * (0.64 + i * 0.075)]], 4, 'rgba(255,255,255,0.7)'); };
EXTRA.duongxe = (g, o, M, U) => { const gy = U.GY(), w = E.W; EXTRA.phohoang(g, { ...o, den: false }, M, U); g.fillStyle = '#3a2e3a'; g.fillRect(-300, gy - 30, w + 600, E.H); for (let i = 0; i < 14; i++) rrect(g, -200 + i * 180, gy + 60, 100, 10, 3, '#cfc2b0'); };
EXTRA.toitim = (g) => { g.fillStyle = radGrad(g, E.W / 2, E.H / 2, 50, E.W * 0.8, [[0, '#4a3048'], [1, '#1e141e']]); g.fillRect(-300, -200, E.W + 600, E.H + 400); };

// moi canh: vien sang deu mau kem (kieu Ifverse), canh dem thi vien am
HOOKS.pre = (a) => { setRim(a.rim?.mau || '#f2d6b0', 0); RIM.side = a.rim?.ben ?? 0; };

// ---------------------------------------------------------------- HUD dong ho goc trai (hien moi canh: config.hud hoac args.hud; hud: false de tat)
// hud: { nhan: 'PHẢN XẠ', so: '25 ms' | from/to + donvi, phu: 'THẾ GIỚI ×1', kim: 0..1 }
HOOKS.hud = (g, lt, info, h) => {
  if (!h) return; const x = fx(h.x, 0.022), y = fy(h.y, 0.085), W = 230, H = 84;
  let v = h.so; if (h.from !== undefined) { const p = ease.out(clamp((lt - (h.at ?? 0)) / (h.dur ?? 0.8))); v = Math.round(lerp(h.from, h.to, p)) + (h.donvi ? ' ' + h.donvi : ''); }
  g.save(); const SC = h.co ?? 1.5; g.translate(x, y); g.scale(SC, SC); g.translate(-x, -y); rrect(g, x, y, W, H, 12, 'rgba(20,22,40,0.82)'); g.lineWidth = 2.5; g.strokeStyle = '#4fb8c8'; g.beginPath(); g.roundRect(x, y, W, H, 12); g.stroke();
  const cx = x + 44, cy = y + 48, r = 26; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke(); g.strokeStyle = '#e8584a'; g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.7, 0); g.stroke();
  const k = h.kim ?? 0.3, an = Math.PI * (1 + k); line(g, [[cx, cy], [cx + Math.cos(an) * r * 0.85, cy + Math.sin(an) * r * 0.85]], 4, '#ffffff'); oval(g, cx, cy, 5, 5, '#ffffff');
  text(g, (h.nhan || 'PHẢN XẠ').toUpperCase(), x + 84, y + 24, { size: 15, font: FONT_UI, weight: 800, color: '#5fd0dc', align: 'left' });
  text(g, String(v ?? ''), x + 84, y + 54, { size: 34, font: FONT_UI, weight: 800, color: '#ffffff', align: 'left' });
  if (h.phu) { g.font = `800 15px ${FONT_UI}`; const pw = g.measureText(h.phu).width + 30; rrect(g, x, y + H + 8, Math.max(W, pw), 26, 13, 'rgba(20,22,40,0.82)'); g.lineWidth = 2; g.strokeStyle = '#4fb8c8'; g.beginPath(); g.roundRect(x, y + H + 8, Math.max(W, pw), 26, 13); g.stroke(); text(g, h.phu.toUpperCase(), x + Math.max(W, pw) / 2, y + H + 22, { size: 15, font: FONT_UI, weight: 800, color: '#ffffff' }); }
  g.restore();
};

// ---------------------------------------------------------------- chu bo sung: trang (nhan trang nho) | vach (vach vang co nhan) | vienthuoc (the be bo tron) | tieudecanh
const prevText = HOOKS.text;
HOOKS.text = (g, tx, lt, info, ctx, a, k) => {
  if (tx.kind === 'trang') { g.save(); g.globalAlpha *= a; text(g, String(tx.t), fx(tx.x, 0.5), fy(tx.y, 0.2), { size: tx.size || 30, font: FONT_UI, weight: 700, color: tx.color || '#ffffff' }); g.restore(); return true; }
  if (tx.kind === 'vach') { const q = ease.out(clamp((lt - (tx.at ?? 0.2)) / (tx.dur ?? 0.7))); if (q <= 0) return true; const x1 = fx(tx.x1 ?? 0.05), y1 = fy(tx.y1 ?? 0.92), x2 = fx(tx.x2 ?? 0.95), y2 = fy(tx.y2 ?? 0.88); line(g, [[x1, y1], [lerp(x1, x2, q), lerp(y1, y2, q)]], tx.day || 9, tx.color || '#f2c84a'); if (tx.t && q > 0.8) text(g, tx.t, x2 - 10, y2 - 30, { size: tx.size || 38, font: FONT_UI, weight: 800, color: tx.color || '#f2c84a', align: 'right', a: clamp((q - 0.8) * 5) }); return true; }
  if (tx.kind === 'vienthuoc') { const x = fx(tx.x, 0.2), y = fy(tx.y, 0.3), size = tx.size || 30; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); g.font = `800 ${size}px ${FONT_UI}`; const w = g.measureText(tx.t).width + size * 1.2; rrect(g, -w / 2, -size * 0.8, w, size * 1.6, size * 0.4, tx.bg || '#f2deb0'); text(g, tx.t, 0, 2, { size, font: FONT_UI, weight: 800, color: tx.color || '#3a2a2a' }); g.restore(); return true; }
  return prevText ? prevText(g, tx, lt, info, ctx, a, k) : false;
};

// ---------------------------------------------------------------- mau canh moi
const ov = (g, lt, info, ctx = {}) => { const a = info.args; vignette(g, a.vignette ?? 0.3); HOOKS.hud(g, lt, info, a.hud === false ? null : (a.hud || E.cfg.hud)); drawTexts(g, lt, info, a.texts, ctx); };
// dongholon: dong ho treo tuong to. args: gio, phut, giay (kim giay), quet { tu, den (giay 0..60), at, dur } (vung quet sang), chu ('250 ms'), set, actors, x, s
tpl('dongholon', (g, lt, info, a) => {
  const ctx = { heads: {} };
  camera(g, lt, info, () => {
    bg(g, a.set || 'bephoang', a.setArgs || {}, { mo: a.mo ?? 2, dim: a.toi ?? 0.1 });
    for (const ac of a.actors || []) { const r = nguoi(g, fx(ac.x), fy(ac.y ?? 0.84), fs(ac.h, 0.42), { who: ac.who, face: ac.face, facing: ac.facing ?? -1, t: lt, pose: ac.pose }); ctx.heads[ac.who] = r; }
    const x = fx(a.x, 0.42), y = fy(a.y, 0.46), R = 300 * (a.s ?? 1);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 30; oval(g, x, y, R + 22, R + 22, '#6a4434'); g.restore(); oval(g, x, y, R, R, '#f2e8d8');
    for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2 - Math.PI / 2, l = i % 5 ? 0.06 : 0.12; line(g, [[x + Math.cos(an) * R * 0.92, y + Math.sin(an) * R * 0.92], [x + Math.cos(an) * R * (0.92 - l), y + Math.sin(an) * R * (0.92 - l)]], i % 5 ? 3 : 7, '#2a2228'); }
    for (let i = 1; i <= 12; i++) { const an = i / 12 * Math.PI * 2 - Math.PI / 2; text(g, String(i), x + Math.cos(an) * R * 0.7, y + Math.sin(an) * R * 0.7, { size: R * 0.13, font: FONT_UI, weight: 600, color: '#2a2228' }); }
    if (a.quet) { const q = clamp((lt - (a.quet.at ?? 0.3)) / (a.quet.dur ?? 1)), s0 = a.quet.tu ?? 0, s1 = lerp(s0, a.quet.den ?? 15, q); g.save(); g.fillStyle = alpha('#f0a040', 0.55); g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.88, s0 / 60 * 6.283 - 1.5708, s1 / 60 * 6.283 - 1.5708); g.closePath(); g.fill(); g.restore(); }
    if (a.chu) text(g, a.chu, x, y + R * 0.35, { size: R * 0.17, font: FONT_UI, weight: 800, color: alpha('#7a6a62', 0.9) });
    const hA = ((a.gio ?? 10) % 12 + (a.phut ?? 10) / 60) / 12 * 6.283 - 1.5708, mA = (a.phut ?? 10) / 60 * 6.283 - 1.5708, sA = ((a.giay ?? 0) + (a.chay ? lt * (a.chay) : 0)) / 60 * 6.283 - 1.5708;
    line(g, [[x, y], [x + Math.cos(hA) * R * 0.48, y + Math.sin(hA) * R * 0.48]], 16, '#2a2228'); line(g, [[x, y], [x + Math.cos(mA) * R * 0.72, y + Math.sin(mA) * R * 0.72]], 10, '#2a2228'); line(g, [[x - Math.cos(sA) * R * 0.15, y - Math.sin(sA) * R * 0.15], [x + Math.cos(sA) * R * 0.8, y + Math.sin(sA) * R * 0.8]], 4, '#d8443a'); oval(g, x, y, 12, 12, '#d8443a');
  });
  ov(g, lt, info, ctx);
});
// sodo: chuoi khoi phat sang noi nhau, xung tin hieu chay doc (tiep suc trong co the, quy trinh). args: nut [{ icon (mat nao tim phoi tai tia giot dongho nguoi ...), x, y, nhan, at }], xung { at, dur, mau }, tieude
tpl('sodo', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'toitim', a.setArgs || {}, { mo: 0 });
    const N = (a.nut || []).map((n) => [fx(n.x), fy(n.y)]);
    for (let i = 0; i < N.length - 1; i++) { line(g, [N[i], N[i + 1]], 10, 'rgba(255,255,255,0.12)'); }
    if (a.xung) { const q = clamp((lt - (a.xung.at ?? 0.5)) / (a.xung.dur ?? 2)) * (N.length - 1), i = Math.min(N.length - 2, Math.floor(q)), f = q - i; const col = a.xung.mau || '#5fe0a0';
      for (let j = 0; j <= i; j++) { const B = j < i ? N[j + 1] : [lerp(N[j][0], N[j + 1][0], f), lerp(N[j][1], N[j + 1][1], f)]; g.save(); g.shadowColor = col; g.shadowBlur = 24; line(g, [N[j], B], 8, col); g.restore(); }
      const P = [lerp(N[i][0], N[i + 1][0], f), lerp(N[i][1], N[i + 1][1], f)]; light(g, P[0], P[1], 120, col, 0.8); oval(g, P[0], P[1], 14, 14, '#ffffff'); }
    (a.nut || []).forEach((n, i) => { const k = pop(lt, n.at ?? 0.1 + i * 0.15, 0.35); if (k <= 0) return; g.save(); g.translate(N[i][0], N[i][1]); g.scale(k, k); oval(g, 0, 0, 92, 92, 'rgba(255,255,255,0.08)'); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); icon(g, n.icon || 'nao', 0, 0, 0.9); g.restore(); if (n.nhan) text(g, n.nhan, N[i][0], N[i][1] + 130, { size: 30, font: FONT_UI, weight: 700, color: '#f2e8f0', a: k }); });
    if (a.tieude) text(g, a.tieude, E.W / 2, E.H * 0.16, { size: 40, font: FONT_UI, weight: 800, color: '#ffffff' });
  });
  ov(g, lt, info, {});
});
// thuocroi: thuoc ke roi giua 2 ngon tay (thi nghiem phan xa). args: roi (cm roi duoc), at, dur, nhan
tpl('thuocroi', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'bephoang', a.setArgs || {}, { mo: 6, dim: 0.25 });
    const q = ease.in(clamp((lt - (a.at ?? 0.6)) / (a.dur ?? 0.5))), d = (a.roi ?? 25) * 18 * q, x = E.W * 0.5, top = E.H * 0.02 + d;
    rrect(g, x - 34, top, 68, 760, 4, '#e8c860'); for (let i = 0; i <= 40; i++) line(g, [[x - 34, top + 18 * i + 20], [x - 34 + (i % 5 ? 16 : 30), top + 18 * i + 20]], 3, '#5a4a2a'); for (let i = 0; i <= 8; i++) text(g, String(40 - i * 5), x + 10, top + 18 * i * 5 + 20, { size: 18, font: FONT_UI, weight: 700, color: '#5a4a2a' });
    const hy = E.H * 0.82; oval(g, x - 70, hy, 70, 44, '#1c1620'); rrect(g, x - 20, hy - 10, 520, 90, 30, '#e4552f'); oval(g, x + 40, hy - 40 + (q >= 1 ? 22 : 0), 26, 50, '#1c1620');
    if (q >= 1 && a.nhan) text(g, a.nhan, x + 180, hy - 200, { size: 46, font: FONT_UI, weight: 800, color: '#f2c84a' });
  });
  ov(g, lt, info, {});
});

// ---------------------------------------------------------------- thumbnail: anh AI + chu 2 dong goc trai
export function thumbNn(o = {}) {
  const id = o.anh || 'THUMB';
  registerShot('thumb', {
    images: [id],
    draw(g) {
      const im = img(id);
      if (im) { const s = Math.max(E.W / im.width, E.H / im.height); g.drawImage(im, (E.W - im.width * s) / 2, (E.H - im.height * s) / 2, im.width * s, im.height * s); }
      else { set(g, o.set || 'thanhpho', { t: 0 }); g.fillStyle = 'rgba(20,10,40,0.35)'; g.fillRect(0, 0, E.W, E.H); setRim('#b9c8ff', 0);
        nguoi(g, E.W * (o.x ?? 0.72), E.H * 1.45, E.H * 1.55, { who: 'ban', face: o.face || 'lim', facing: -1, t: 0.3, noShadow: true, blinkOff: true, pose: o.pose });
        if (o.goiy !== false) text(g, '(nen tam — dat anh AI vao anh/' + id + '.png)', E.W / 2, E.H * 0.96, { size: 26, font: FONT_UI, weight: 700, color: 'rgba(255,255,255,0.6)' }); }
      if (o.draw) o.draw(g);
    },
    overlay(g) {
      const lines = [[(o.dong1 || '').toUpperCase(), '#ffffff'], [(o.dong2 || '').toUpperCase(), o.mau2 || '#ffd93d']].filter((p) => p[0]);
      const size = o.size || 150, x0 = E.W * (o.tx ?? 0.045); let y = E.H * (o.ty ?? 0.2);
      g.save(); if (o.rot) { g.translate(x0, y); g.rotate(o.rot); g.translate(-x0, -y); }
      lines.forEach(([s, c], i) => { g.save(); g.font = `900 ${size}px "Be Vietnam Pro"`; if ('letterSpacing' in g) g.letterSpacing = '-2px'; const m = g.measureText(s).width, sc = Math.min(1, E.W * (o.maxW ?? 0.5) / m); g.translate(x0, y); g.scale(sc, sc); g.textAlign = 'left'; g.textBaseline = 'middle';
        g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = size * 0.15; g.shadowOffsetY = size * 0.06; g.lineJoin = 'round'; g.lineWidth = size * (o.vien ?? 0.14); g.strokeStyle = '#111018'; g.strokeText(s, 0, 0); g.shadowColor = 'transparent'; g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); y += size * 1.0 * (i === 0 ? 1 : 1); });
      g.restore();
    },
  });
}
