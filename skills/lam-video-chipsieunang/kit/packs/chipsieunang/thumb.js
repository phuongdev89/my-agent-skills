// thumb.js — thumbnail kieu kenh What If dan dau (lam tot hon doi thu Viet): nen toi 1 nguon sang, MAT TO nhan vat chiem nua phai,
// tia sao lap lanh o 1 mat, 1 vat minh hoa phat sang, chu 2 dong ben trai: dong 1 trang ngan, dong 2 vang/do co dau cham.
//   import { thumb } from '/packs/chipsieunang/pack.js';
//   thumb({ set: 'lophoc', tone: 'tim', who: 'ban', face: 'tuTin', star: 'phai', dong1: '500 IQ', dong2: 'ĐỖ HẾT.', mau2: 'vang', vat: [{ kind: 'giay', x: 0.36, y: 0.62, s: 1.1, diem: 10 }], tag: 'PHẦN 2' })
// tone: tim (hoang hon tim-cam, mac dinh) | ngoc (xanh ngoc mau kenh) | xanh (dem lanh) | do (nguy hiem) | vang (am). x: tam mat (0.68). ghost: true (tang hinh). phu: [{ who, x, h, face }] nguoi phu nho phia sau.
import { E, clamp, alpha, shade, radGrad, linGrad, registerShot, text, measure } from '/engine/core.js';
import { PAL, FONT, oval, light, bold, rrect } from './ink.js';
import { nguoi, star } from './nguoi.js';
import { set, PROPS } from './sets.js';

const TONES = { ngoc: ['#0b1d22', '#114a4c', '#3fd6c4'], tim: ['#1c1430', '#4a2a58', '#ff9a5a'], xanh: ['#0c1430', '#1e3a6a', '#7cc4ff'], do: ['#200c12', '#5a1a22', '#ff5a4e'], vang: ['#21160c', '#5a3a1a', '#ffc23d'] };
export function sparkle(g, x, y, r, c = '#ffffff', glowC = '#ffd34d') {
  light(g, x, y, r * 3.2, glowC, 0.55);
  g.save(); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.18 : r; g.lineTo(x + Math.cos(a - Math.PI / 2) * rr, y + Math.sin(a - Math.PI / 2) * rr); } g.closePath(); g.fill(); g.restore();
}
// the so phat sang (so ngay con lai) cho thumbnail: tags: [{ t: '3:59', x: 0.36, y: 0.64, size: 90, mau: 'do' | 'cam' | 'xanh' | 'trong' | '#hex' }]
const TAGC = { xanh: '#3fd27a', cam: '#ffa53d', do: '#ff5a4e', trang: '#ffffff', trong: '#cfd2e6', vang: '#ffc83d' };
export function thumbTag(g, s, x, y, size = 90, mau = 'do') {
  const col = TAGC[mau] || mau; g.save(); g.font = `800 ${size}px ${FONT}`; const w = Math.max(size * 1.6, g.measureText(String(s)).width + size * 0.9), h = size * 1.25;
  light(g, x, y, size * 3, col, 0.45); g.shadowColor = col; g.shadowBlur = size * 0.8; rrect(g, x - w / 2, y - h / 2, w, h, h / 2, 'rgba(14,12,24,0.75)'); g.shadowBlur = 0;
  g.lineWidth = size * 0.1; g.strokeStyle = col; if (mau === 'trong') g.setLineDash([size * 0.25, size * 0.18]); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.stroke(); g.setLineDash([]);
  text(g, String(s), x, y + size * 0.04, { size, font: FONT, weight: 800, color: col }); g.restore();
}
export function thumbText(g, o) {
  const x = E.W * (o.tx ?? 0.05), size1 = o.size1 || 190, size2 = o.size2 || 200, y1 = E.H * (o.ty ?? 0.3);
  const c2 = o.mau2 === 'do' ? '#ff4a3d' : o.mau2 === 'trang' ? '#ffffff' : '#ffc83d';
  const fit = (s, size) => { const m = measure(g, s, size, FONT, 800, 2); const maxW = E.W * (o.maxW ?? 0.5); return m > maxW ? size * maxW / m : size; };
  const s1 = fit(o.dong1 || '', size1), s2 = fit(o.dong2 || '', size2);
  if (o.dong1) bold(g, o.dong1.toUpperCase(), x, y1, { size: s1, align: 'left', color: '#ffffff', stroke: s1 * 0.16, spacing: 2 });
  if (o.dong2) bold(g, o.dong2.toUpperCase(), x, y1 + s1 * 0.5 + s2 * 0.6, { size: s2, align: 'left', color: c2, stroke: s2 * 0.16, spacing: 2 });
  if (o.tag) { const w = measure(g, o.tag, 54, FONT, 800) + 50, ty = E.H * 0.86; rrect(g, x, ty - 38, w, 76, 10, '#e8382e'); text(g, o.tag, x + w / 2, ty + 2, { size: 54, font: FONT, weight: 800, color: '#fff' }); }
}
export function thumb(o = {}) {
  registerShot('thumb', {
    draw(g) {
      const T = TONES[o.tone || 'tim'];
      // nen: boi canh that, toi lai + loang mau
      if (o.set) { const c = document.createElement('canvas'), S = 0.4; c.width = E.W * S; c.height = E.H * S; const q = c.getContext('2d'); q.scale(S, S); set(q, o.set, { ...(o.setArgs || {}), dem: o.setArgs?.dem }); g.save(); g.filter = 'blur(6px)'; g.drawImage(c, -20, -20, E.W + 40, E.H + 40); g.restore(); g.fillStyle = alpha(T[0], 0.62); g.fillRect(0, 0, E.W, E.H); }
      else { g.fillStyle = linGrad(g, 0, 0, E.W, E.H, [[0, T[0]], [1, T[1]]]); g.fillRect(0, 0, E.W, E.H); }
      g.fillStyle = linGrad(g, 0, 0, E.W, 0, [[0, alpha(T[0], 0.85)], [0.45, alpha(T[0], 0.35)], [1, alpha(T[0], 0)]]); g.fillRect(0, 0, E.W, E.H);
      const fxp = E.W * (o.x ?? 0.7);
      light(g, fxp, E.H * 0.42, E.H * 0.85, T[2], 0.45);
      for (const p of o.phu || []) nguoi(g, E.W * p.x, E.H * (p.y ?? 1.0), E.H * (p.h ?? 0.6), { who: p.who, face: p.face || 'soc', look: p.look ?? -0.4, t: 0.4, noShadow: true, rimColor: shade(T[2], 0.3), pose: p.pose, ghost: p.ghost });
      for (const v of o.vat || []) { const fn = PROPS[v.kind]; if (!fn) continue; light(g, E.W * v.x, E.H * v.y, E.H * 0.3 * (v.s || 1), v.glow || T[2], 0.5); fn(g, E.W * v.x, E.H * v.y, (v.s || 1) * 1.6, { ...v, t: 0 }); }
      // mat to
      const h = E.H * (o.h ?? 1.4), y = E.H * (o.y ?? 1.52);
      const r = nguoi(g, fxp, y, h, { who: o.who || 'ban', outfit: o.outfit, face: o.face || 'tuTin', look: o.look ?? -0.3, lookY: o.lookY, t: 0.4, blinkOff: true, noShadow: true, rimColor: o.rim || shade(T[2], 0.45), hold: o.hold, ghost: o.ghost, sweat: o.sweat, tears: o.tears, pose: o.pose });
      if (o.star !== false && !o.ghost) { const R = r.R, side = o.star === 'trai' ? -1 : 1, lk = (o.look ?? -0.3); sparkle(g, r.head[0] + lk * R * 0.28 + side * R * 0.33 + R * 0.04, r.head[1] - R * 0.02, R * 0.32); }
      for (const tg of o.tags || []) thumbTag(g, tg.t, E.W * tg.x, E.H * tg.y, tg.size || 90, tg.mau || 'do');
      if (o.draw) o.draw(g);
    },
    overlay(g) { thumbText(g, o); },
  });
}
