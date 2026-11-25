// templates.js — mau canh "nbvn". shots.json: { "tpl": "<ten>", "args": {...} }. Moi "at" = giay tinh tu dau canh.
// Mau: canh | mat | vat | the | thanh | duongdi | luat | dem | chu | dienthoai | ketthuc
// Lop phu chung moi mau: texts, hud, fx, cam, shake (xem references/mau-canh.md)
import { E, clamp, lerp, ease, kf, rng, noise, alpha, shade, mix, radGrad, linGrad, registerTemplate, text, measure } from '/engine/core.js';
import { PAL, FONT, FONT_UI, fx, fy, fs, pop, window01, at, fillAll, light, rrect, oval, line, vignette, bold, boldParts, wrap, watermark } from './ink.js';
import { nguoi, poseAt, star, CAST } from './nguoi.js';
import { set, PROPS } from './sets.js';
export const HOOKS = {};

// ---------- may quay: cam = { from: [x, y, zoom], to: [x, y, zoom], at, dur }. Mac dinh day nhe 1.0 -> 1.05.
export function camera(g, lt, info, fn) {
  const c = info.args.cam || {}, d = info.dur;
  const a0 = c.at ?? 0, dd = c.dur ?? (d - a0), k = ease.sine(clamp((lt - a0) / Math.max(0.1, dd)));
  const A = c.from || [0.5, 0.5, 1], B = c.to || (c.from ? c.from : [0.5, 0.5, info.args.push === false ? 1 : 1.05]);
  let z = lerp(A[2] ?? 1, B[2] ?? 1, k), cx = lerp(fx(A[0]), fx(B[0]), k), cy = lerp(fy(A[1]), fy(B[1]), k);
  const hw = E.W / (2 * z), hh = E.H / (2 * z); cx = clamp(cx, hw - 200, E.W - hw + 200); cy = clamp(cy, hh - 150, E.H - hh + 150);
  let dx = 0, dy = 0; for (const s of [].concat(info.args.shake || [])) { const p = (lt - (s.at ?? 0)) / (s.dur ?? 0.45); if (p >= 0 && p < 1) { const amp = (s.amt ?? 1) * 16 * (1 - p); dx += noise(lt * 40, 1) * amp; dy += noise(lt * 40, 5) * amp; } }
  info._cam = { z, cx, cy, dx, dy };
  g.save(); g.translate(E.W / 2, E.H / 2); g.scale(z, z); g.translate(-cx + dx, -cy + dy); fn(); g.restore();
}

// ---------- nen mo (do sau truong anh): ve boi canh 1 lan vao canvas nho, lam mo, phong to -> nhanh va giong kenh
const _bg = new Map();
export function bg(g, kind, setArgs = {}, o = {}) {
  const mo = o.mo ?? 1.1, dim = o.dim ?? 0, key = kind + JSON.stringify(setArgs) + mo + dim + E.W;
  let c = _bg.get(key);
  if (!c) {
    const S = 0.34, pad = 300, w = Math.round((E.W + pad * 2) * S), h = Math.round((E.H + pad * 2) * S);
    const raw = document.createElement('canvas'); raw.width = w; raw.height = h; const q = raw.getContext('2d'); q.scale(S, S); q.translate(pad, pad); set(q, kind, { ...setArgs, t: 0 });
    c = document.createElement('canvas'); c.width = w; c.height = h; const z = c.getContext('2d'); if (mo > 0) z.filter = `blur(${mo}px)`; z.drawImage(raw, 0, 0); z.filter = 'none';
    if (dim) { z.fillStyle = `rgba(20,14,30,${dim})`; z.fillRect(0, 0, w, h); }
    c._pad = pad; _bg.set(key, c); if (_bg.size > 40) _bg.delete(_bg.keys().next().value);
  }
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(c, -c._pad, -c._pad, E.W + c._pad * 2, E.H + c._pad * 2); g.restore();
  return set._anchors?.[kind] || { gy: E.H * (E.vertical ? 0.7 : 0.84) };
}

// ---------- nhan vat: actors = [{ who, x, y, h, pose, poseAt, face, faceAt, look, lookAt, facing, walk|run: {to, at, dur}, hold, ghost, ghostAt, alpha, at, out, z, jump, talk }]
function actorState(a, lt, info, gy) {
  let x = fx(a.x, 0.5), y = a.y !== undefined ? fy(a.y) : gy, moving = false, facing = a.facing ?? 1;
  const mv = a.walk || a.run;
  if (mv && mv.to !== undefined) {
    const s0 = mv.at ?? 0, s1 = s0 + (mv.dur ?? Math.max(0.5, info.dur - s0)), k = clamp((lt - s0) / (s1 - s0));
    const tx = fx(mv.to, 0.5); x = lerp(x, tx, k); if (mv.toY !== undefined) y = lerp(y, fy(mv.toY), k); moving = k > 0 && k < 1; if (a.facing === undefined) facing = tx >= fx(a.x, 0.5) ? 1 : -1;
  }
  if (a.jump) { const j = a.jump, p = (lt - (j.at ?? 0)) / (j.dur ?? 0.5); if (p > 0 && p < 1) y -= Math.sin(p * Math.PI) * fs(j.h, 0.08); }
  return { x, y, moving, facing };
}
export function drawActor(g, a, lt, info, gy) {
  const a0 = a.at ?? 0; if (lt < a0 - 0.001) return null; if (a.out !== undefined && lt > a.out + 0.3) return null;
  const st = actorState(a, lt, info, gy), h = fs(a.h, E.vertical ? 0.32 : 0.48);
  let k = a.at ? clamp((lt - a0) / (a.fadeIn ?? 0.2)) : 1; if (a.out !== undefined) k *= clamp(1 - (lt - a.out) / 0.3);
  const ghost = at(lt, a.ghostAt, a.ghost);
  const o = { who: a.who, outfit: a.outfit, t: lt + (a.seed || 0) * 1.3, seed: a.seed || (a.who || '').length, facing: st.facing, pose: poseAt(lt, a.poseAt, a.pose || 'stand'), face: at(lt, a.faceAt, a.face || 'thuong'), look: at(lt, a.lookAt, a.look), lookY: a.lookY, hold: a.hold, tears: a.tears, sweat: a.sweat, blush: a.blush, mouth: at(lt, a.mouthAt, a.mouth), alpha: (a.alpha ?? 1) * k, ghost, rim: a.rim, noShadow: a.noShadow || a.y !== undefined && a.float };
  if (a.talk === true) o.talk = 0.3 + 0.7 * Math.abs(Math.sin(lt * 15));
  else if (a.talk) { const tk = [].concat(a.talk[0]?.length ? a.talk : [a.talk]); for (const [t0, t1] of tk) if (lt >= t0 && lt <= t1) o.talk = 0.3 + 0.7 * Math.abs(Math.sin(lt * 15)); }
  if (st.moving) { if (a.run) o.run = a.run.speed || 1; else o.walk = (a.walk && a.walk.speed) || 1; }
  const r = nguoi(g, st.x, st.y, h, o); r.who = a.who; return r;
}

// ---------- do vat trong canh: vat = [{ kind, x, y, s, at, out, bay: { to: [x, y], at, dur, arc, ease }, ...tham so rieng }]  (kind: xem PROPS trong sets.js)
function drawProps(g, list, lt) {
  for (const v of list || []) {
    if (lt < (v.at ?? 0)) continue; if (v.out !== undefined && lt > v.out) continue; const fn = PROPS[v.kind]; if (!fn) continue;
    const k = v.pop === false ? 1 : pop(lt, v.at ?? 0, 0.3) || (v.at ? 0 : 1);
    g.save(); let x = fx(v.x, 0.5), y = fy(v.y, 0.8); if (v.bay) { const b = v.bay, q = clamp((lt - (b.at ?? 0)) / (b.dur ?? 1)), k2 = b.ease === 'in' ? q * q : ease.inOut(q); x = lerp(x, fx(b.to[0]), k2); y = lerp(y, fy(b.to[1]), k2) - Math.sin(q * Math.PI) * fs(b.arc ?? 0, 0); } g.translate(x, y); g.scale(v.at ? Math.max(0.01, k) : 1, v.at ? Math.max(0.01, k) : 1); if (v.rot) g.rotate(v.rot); g.translate(-x, -y);
    fn(g, x, y, v.s ?? 1, { ...v, t: lt }); g.restore();
  }
}

// ---------- chu tren hinh: texts = [{ kind: tieude | nhan | lon | tinnhan | bong | goc, t, t2, at, dur, x, y, size, color, rot, who }]
export function drawTexts(g, lt, info, list, ctx = {}) {
  for (const tx of list || []) {
    const a0 = tx.at ?? 0.1, dur = tx.dur ?? (info.dur - a0 - 0.05), a = window01(lt, a0, dur, 0.18, 0.2); if (a <= 0) continue;
    const kind = tx.kind || 'nhan', k = pop(lt, a0, 0.35);
    if (kind === 'tieude') { // cau hoi mo dau: dong 1 trang, dong 2 cam, nghieng nhe
      const x = fx(tx.x, 0.5), y = fy(tx.y, 0.17), size = tx.size || (E.vertical ? 64 : 60);
      bold(g, (tx.t || '').toUpperCase(), x, y, { size, rot: tx.rot ?? -0.03, a, scale: k, color: PAL.white });
      if (tx.t2) bold(g, tx.t2.toUpperCase(), x, y + size * 1.05, { size, rot: tx.rot ?? -0.03, a: a * clamp((lt - a0 - 0.25) / 0.2), scale: pop(lt, a0 + 0.25, 0.35), color: tx.color || PAL.hl });
    } else if (kind === 'nhan') bold(g, tx.t, fx(tx.x, 0.5), fy(tx.y, 0.2), { size: tx.size || 54, color: tx.color || PAL.white, a, scale: k, rot: tx.rot ?? 0 });
    else if (kind === 'lon') { const lines = String(tx.t).split('|'), size = tx.size || (E.vertical ? 96 : 110); lines.forEach((l, i) => bold(g, l, fx(tx.x, 0.5), fy(tx.y, 0.45) + (i - (lines.length - 1) / 2) * size * 1.08, { size, color: i === lines.length - 1 && lines.length > 1 ? (tx.color || PAL.hl) : (tx.color1 || PAL.white), a, scale: pop(lt, a0 + i * 0.2, 0.35), rot: tx.rot ?? -0.02 })); }
    else if (kind === 'so') { // the so tren dau (so ngay con lai): who, t | from+to (fmt 'mmss' | 'hms' | so), mau xanh|cam|do|trang|trong, mauAt [[t, mau]], nhay, dy, size
      const hd = ctx.heads?.[tx.who] || ctx.heads?.first, R = hd ? hd.R : 60;
      const cm = info._cam, wx = (v) => cm ? (v - cm.cx + cm.dx) * cm.z + E.W / 2 : v, wy = (v) => cm ? (v - cm.cy + cm.dy) * cm.z + E.H / 2 : v;
      const size = tx.size || clamp(R * 0.62 * (cm ? cm.z : 1), 28, 76);
      const x = tx.x !== undefined ? fx(tx.x) : (hd ? wx(hd.head[0]) : E.W / 2), y = tx.y !== undefined ? fy(tx.y) : (hd ? wy(hd.head[1] - R) - size * 0.72 - (tx.dy ?? 14) * (cm ? cm.z : 1) : E.H * 0.25);
      let s = tx.t ?? '';
      if (tx.from !== undefined && tx.to !== undefined) { const s0 = tx.soAt ?? a0, p = clamp((lt - s0) / (tx.soDur ?? Math.max(0.3, info.dur - s0 - 0.1))), n = lerp(tx.from, tx.to, tx.ease === 'out' ? ease.out(p) : p);
        if (tx.fmt === 'mmss') { const v = Math.max(0, Math.floor(n)); s = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; } else s = Math.round(n).toLocaleString('vi-VN'); }
      if (tx.tAt) s = at(lt, tx.tAt, s);
      const C = { xanh: '#3fd27a', cam: '#ffa53d', do: '#ff5a4e', trang: '#ffffff', trong: '#cfd2e6', vang: '#ffc83d' }, mk = at(lt, tx.mauAt, tx.mau || 'xanh'), col = C[mk] || mk;
      let aa = a; if (mk === 'do' || tx.nhay) aa *= 0.6 + 0.4 * Math.abs(Math.sin(lt * 5.5));
      g.save(); g.font = `800 ${size}px ${FONT}`; const w = Math.max(size * 1.6, g.measureText(String(s)).width + size * 0.9), hh = size * 1.25;
      g.globalAlpha *= aa; g.translate(x, y); g.scale(k, k);
      g.shadowColor = col; g.shadowBlur = size * 0.7; rrect(g, -w / 2, -hh / 2, w, hh, hh / 2, 'rgba(14,12,24,0.62)'); g.shadowBlur = 0;
      g.lineWidth = Math.max(3, size * 0.09); g.strokeStyle = col; if (mk === 'trong') g.setLineDash([size * 0.25, size * 0.18]); g.beginPath(); g.roundRect(-w / 2, -hh / 2, w, hh, hh / 2); g.stroke(); g.setLineDash([]);
      text(g, String(s), 0, size * 0.04, { size, font: FONT, weight: 800, color: col }); g.restore();
    }
    else if (HOOKS.text && HOOKS.text(g, tx, lt, info, ctx, a, k)) { /* chu bo sung */ }
    else if (kind === 'goc') bold(g, tx.t, fx(tx.x, 0.05), fy(tx.y, 0.08), { size: tx.size || 34, color: tx.color || PAL.hl, align: 'left', a, stroke: 6 });
    else if (kind === 'tinnhan') { const x = fx(tx.x, 0.5), y = fy(tx.y, 0.3), size = tx.size || 38, w = measure(g, tx.t, size, FONT_UI, 700) + size * 1.2; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); rrect(g, -w / 2, -size * 0.85, w, size * 1.7, size * 0.85, tx.mau || '#ffffff'); g.fillStyle = tx.mau || '#ffffff'; g.beginPath(); g.moveTo(-w * 0.3, size * 0.7); g.lineTo(-w * 0.38, size * 1.25); g.lineTo(-w * 0.15, size * 0.75); g.fill(); text(g, tx.t, 0, 0, { size, font: FONT_UI, weight: 700, color: tx.color || '#222' }); g.restore(); }
    else if (kind === 'bong') { // bong thoai canh dau nhan vat (who = ten trong actors)
      const hd = ctx.heads?.[tx.who] || ctx.heads?.first; const R = hd ? hd.R : 60; const x = tx.x !== undefined ? fx(tx.x) : (hd ? hd.head[0] + R * 1.5 : E.W * 0.6), y = tx.y !== undefined ? fy(tx.y) : (hd ? hd.head[1] - R * 1.3 : E.H * 0.3);
      const size = tx.size || 40, w = measure(g, tx.t, size, FONT, 800) + size * 1.1; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); rrect(g, -w / 2, -size * 0.8, w, size * 1.6, size * 0.8, '#fffaf0'); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-w * 0.25, size * 0.6); g.lineTo(-w * 0.42, size * 1.3); g.lineTo(-w * 0.08, size * 0.7); g.fill(); text(g, tx.t, 0, size * 0.05, { size, font: FONT, weight: 800, color: '#222' }); g.restore();
    }
  }
}

// ---------- bo dem goc trai (kieu kenh): hud = { so | from+to (dem), at, dur, fmt: 'mmss'|'so', nhan: '+1 NGÀY' | 'NÍN THỞ', vong: 0..1 | 'auto', mau, het (so ket thuc vong) }
export function drawHud(g, lt, info, h) {
  if (!h) return; const x = fx(h.x, E.vertical ? 0.1 : 0.045), y = fy(h.y, E.vertical ? 0.07 : 0.085), R = E.vertical ? 56 : 44;
  let n = h.so ?? h.to ?? 0; if (h.from !== undefined && h.to !== undefined) n = lerp(h.from, h.to, ease.linear(clamp((lt - (h.at ?? 0)) / (h.dur ?? Math.max(0.5, info.dur * 0.9)))));
  const v = h.vong === undefined || h.vong === 'auto' ? clamp(n / (h.het || 60)) : h.vong;
  const col = h.mau || (v > 0.8 ? '#ff5a4e' : v > 0.55 ? '#ffc23d' : '#3fd27a');
  g.save(); oval(g, x, y, R + 6, R + 6, 'rgba(15,12,20,0.55)'); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(v)); g.stroke(); g.restore();
  const s = h.fmt === 'mmss' ? `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}` : String(Math.round(n));
  text(g, s, x, y + 2, { size: R * (s.length > 3 ? 0.6 : 0.78), font: FONT, weight: 800, color: '#fff' });
  if (h.nhan) bold(g, h.nhan, x - R * 0.4, y + R + 30, { size: E.vertical ? 32 : 26, color: h.nhanMau || PAL.ngocSang, align: 'left', stroke: 6, shadow: false });
}

// ---------- hieu ung: fx = [{ kind: flash | dong | toc | bui | sao | tim | mo | vong | hoi | mua | dem, at, dur, x, y, color }]
export function drawFx(g, lt, info, list, ctx = {}) {
  for (const f of list || []) {
    const a0 = f.at ?? 0, d = f.dur ?? 0.6, p = (lt - a0) / d; if (lt < a0) continue;
    const hd = ctx.heads?.[f.who] || ctx.heads?.first, x = f.x !== undefined ? fx(f.x) : hd ? hd.head[0] : E.W / 2, y = f.y !== undefined ? fy(f.y) : hd ? hd.head[1] : E.H / 2;
    if (f.kind === 'bui' || f.kind === 'dong') { const r = rng(f.seed || 3), frozen = f.kind === 'dong'; g.save(); for (let i = 0; i < (f.n || 50); i++) { const px = r() * E.W, py = (r() * E.H + (frozen ? 0 : lt * (8 + r() * 14))) % E.H, rr = 1.5 + r() * 3; oval(g, px + (frozen ? 0 : Math.sin(lt + i) * 6), py, rr, rr, alpha('#ffffff', 0.35 + r() * 0.4)); } g.restore(); }
    else if (f.kind === 'sao' && p < 1.5) { const r = rng(f.seed || 5); for (let i = 0; i < 8; i++) { const a = r() * 6.28, dd = (60 + r() * 120) * ease.out(clamp(p)); g.save(); g.globalAlpha = clamp(1.5 - p); star(g, x + Math.cos(a) * dd, y + Math.sin(a) * dd, 10 + r() * 12, f.color || '#ffd34d'); g.restore(); } }
    else if (f.kind === 'tim') { const r = rng(7); for (let i = 0; i < 6; i++) { const q = ((lt - a0) * 0.6 + i / 6) % 1; g.save(); g.globalAlpha = Math.sin(q * Math.PI) * 0.9; PROPS.tim(g, x + (r() - 0.5) * 200, y - q * 220, 0.25 + r() * 0.2, {}); g.restore(); } }
    else if (f.kind === 'vong' && p < 1.2) { for (let i = 0; i < 3; i++) { const q = clamp(p - i * 0.15); if (q <= 0) continue; g.save(); g.globalAlpha = (1 - q) * 0.8; g.lineWidth = 5; g.strokeStyle = f.color || '#ffffff'; g.beginPath(); g.arc(x, y, (hd ? hd.R : 60) * (1.1 + q * 1.4), 0, 7); g.stroke(); g.restore(); } }
    else if (f.kind === 'toc') { const r = rng(9); g.save(); g.strokeStyle = alpha(f.color || '#ffffff', 0.55); g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const yy = E.H * r(), len = 120 + r() * 260, xx = ((lt * 1800 + r() * E.W) % (E.W + 400)) - 200; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - len * (f.dir ?? 1), yy); g.stroke(); } g.restore(); }
    else if (f.kind === 'hoi' && p < 1) { for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = (1 - p) * 0.7; oval(g, x + (hd ? hd.R : 60) * (0.9 + p * 1.2 + i * 0.25), y + (hd ? hd.R * 0.3 : 20) - i * 10, 18 + p * 30, 12 + p * 20, '#ffffff'); g.restore(); } }
    else if (HOOKS.fx && HOOKS.fx(g, f, lt, info, ctx, x, y, p)) { /* hieu ung bo sung */ }
    else if (f.kind === 'mua') { const r = rng(4); g.save(); g.strokeStyle = 'rgba(220,230,255,0.45)'; g.lineWidth = 2; for (let i = 0; i < 150; i++) { const xx = r() * E.W, yy = (r() * E.H + lt * 1100) % E.H; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 8, yy + 30); g.stroke(); } g.restore(); }
  }
}
function screenFx(g, lt, list) {
  for (const f of list || []) {
    const a0 = f.at ?? 0, d = f.dur ?? 0.5, p = (lt - a0) / d; if (lt < a0) continue;
    g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
    if (f.kind === 'flash' && p < 1) { g.fillStyle = `rgba(255,252,245,${(1 - ease.out(clamp(p))) * (f.a ?? 0.85)})`; g.fillRect(0, 0, E.W, E.H); }
    if (f.kind === 'dong') { g.globalCompositeOperation = 'soft-light'; g.fillStyle = alpha('#6aa8ff', 0.45 * clamp((lt - a0) / 0.25)); g.fillRect(0, 0, E.W, E.H); g.globalCompositeOperation = 'source-over'; g.fillStyle = alpha('#9fc8ff', 0.08); g.fillRect(0, 0, E.W, E.H); }
    if (f.kind === 'mo') { g.fillStyle = `rgba(10,8,18,${clamp(p) * (f.a ?? 0.6)})`; g.fillRect(0, 0, E.W, E.H); }
    if (f.kind === 'dem') { g.fillStyle = `rgba(30,20,60,${f.a ?? 0.35})`; g.fillRect(0, 0, E.W, E.H); }
    g.restore();
  }
}
const SCREEN = ['flash', 'dong', 'mo', 'dem'];
function overlays(g, lt, info, ctx) {
  const a = info.args;
  screenFx(g, lt, (a.fx || []).filter((f) => SCREEN.includes(f.kind)));
  if (a.dong) screenFx(g, lt, [{ kind: 'dong', at: typeof a.dong === 'number' ? a.dong : 0 }]);
  vignette(g, a.vignette ?? 0.42);
  (HOOKS.hud || drawHud)(g, lt, info, a.hud === false ? null : (a.hud || E.cfg.hud));
  drawTexts(g, lt, info, a.texts, ctx);
  if (a.watermark !== false) watermark(g);
  if (HOOKS.overlay) HOOKS.overlay(g, lt, info, ctx);
}
const tpl = (name, draw) => registerTemplate(name, { draw: (g, lt, info) => { if (HOOKS.pre) HOOKS.pre(info.args || {}, lt, info); draw(g, lt, info, info.args || {}); } });
export { tpl };
const GYd = () => E.H * (E.vertical ? 0.7 : 0.84);

// ---------- canh: boi canh mo + nhan vat sac net + do vat. args: set, setArgs, mo, actors, vat, texts, hud, fx, cam, dong
tpl('canh', (g, lt, info, a) => {
  const ctx = { heads: {} };
  camera(g, lt, info, () => {
    bg(g, a.set || 'phongkhach', a.setArgs || {}, { mo: a.mo, dim: a.toi });
    const gy = a.gy !== undefined ? fy(a.gy) : GYd();
    drawProps(g, (a.vat || []).filter((v) => !v.front), lt);
    const acts = (a.actors || []).slice().sort((p, q) => (p.z || 0) - (q.z || 0));
    for (const ac of acts) { const r = drawActor(g, ac, lt, info, gy); if (r) { ctx.heads[ac.who] = ctx.heads[ac.who] || r; ctx.heads.first = ctx.heads.first || r; } }
    drawProps(g, (a.vat || []).filter((v) => v.front), lt);
    drawFx(g, lt, info, (a.fx || []).filter((f) => !SCREEN.includes(f.kind)), ctx);
    if (a.dong) drawFx(g, lt, info, [{ kind: 'dong', n: 60 }], ctx);
  });
  overlays(g, lt, info, ctx);
});
// ---------- mat: can mat to (dau chiem khung). args: who, face, faceAt, look, lookAt, x, set, setArgs, h, pose, poseAt, hold, tears, sweat, actors (nguoi phu mo phia sau)
tpl('mat', (g, lt, info, a) => {
  const ctx = { heads: {} };
  camera(g, lt, info, () => {
    bg(g, a.set || 'phongkhach', a.setArgs || {}, { mo: a.mo ?? 3, dim: a.toi ?? 0.12 });
    for (const ac of a.actors || []) drawActor(g, { h: 0.5, ...ac }, lt, info, GYd());
    const h = fs(a.h, E.vertical ? 0.85 : 1.15), x = fx(a.x, 0.5), y = fy(a.y, E.vertical ? 1.0 : 1.22);
    const r = nguoi(g, x, y, h, { who: a.who || 'ban', outfit: a.outfit, pose: poseAt(lt, a.poseAt, a.pose || 'stand'), face: at(lt, a.faceAt, a.face || 'thuong'), look: at(lt, a.lookAt, a.look ?? 0), lookY: a.lookY, t: lt, seed: 2, hold: a.hold, tears: a.tears, sweat: a.sweat, blush: a.blush, mouth: at(lt, a.mouthAt, a.mouth), ghost: at(lt, a.ghostAt, a.ghost), noShadow: true, facing: a.facing ?? 1, talk: a.talk ? 0.3 + 0.7 * Math.abs(Math.sin(lt * 15)) : 0 });
    ctx.heads[a.who || 'ban'] = r; ctx.heads.first = r;
    drawFx(g, lt, info, (a.fx || []).filter((f) => !SCREEN.includes(f.kind)), ctx);
  });
  overlays(g, lt, info, ctx);
});
// ---------- vat: can do vat to tren nen mo. args: kind (lich | giay | dienthoai | dongho | tim | banhbo | mam | trung | xelan | longdenSao | daulan ...), s, x, y, set + tham so cua vat
tpl('vat', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'phongkhach', a.setArgs || {}, { mo: a.mo ?? 6, dim: a.toi ?? 0.15 });
    const fn = PROPS[a.kind] || PROPS.lich, k = pop(lt, a.at ?? 0, 0.4) || 1, x = fx(a.x, 0.5), y = fy(a.y, a.kind === 'lich' ? 0.22 : 0.55);
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(g, x, y, a.s ?? 2.4, { ...a, t: lt, so: at(lt, a.soAt, a.so) }); g.restore();
    if (a.xe) { const p = clamp((lt - (a.xe.at ?? 0.5)) / 0.5); if (p > 0) { // xe to lich bay ra
      g.save(); g.translate(x + 200 * p, y + 100 + 300 * p * p); g.rotate(p * 1.2); g.globalAlpha = 1 - p; rrect(g, -140, 0, 280, 260, 8, '#f6f1e6'); g.restore(); } }
  });
  overlays(g, lt, info, {});
});
// ---------- the: the so lieu nen navy (kieu "CHUYỆN NÀY LÀ THẬT"). args: badge, icon, so | from+to, donvi, nhan (dong tren), phu (dong duoi), mau, cmp (dong so sanh)
const ICONS = {
  tim: (g, x, y, s) => PROPS.tim(g, x, y, s * 0.9, { t: 0 }),
  nao: (g, x, y, s) => { oval(g, x, y, 80 * s, 62 * s, '#f2a3b4'); g.strokeStyle = '#d97a90'; g.lineWidth = 6 * s; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(x + i * 34 * s, y, 22 * s, 0.4, 2.8); g.stroke(); } line(g, [[x, y - 60 * s], [x, y + 60 * s]], 5 * s, '#d97a90'); },
  phoi: (g, x, y, s) => { [-1, 1].forEach((k) => { oval(g, x + k * 46 * s, y + 10 * s, 40 * s, 66 * s, '#f2a3b4'); }); line(g, [[x, y - 80 * s], [x, y - 10 * s]], 10 * s, '#e8889c'); },
  dongho: (g, x, y, s) => PROPS.dongho(g, x, y, s * 1.1, { gio: 2, phut: 50 }),
  giot: (g, x, y, s) => { g.fillStyle = '#7cc4ff'; g.beginPath(); g.moveTo(x, y - 70 * s); g.quadraticCurveTo(x + 55 * s, y + 10 * s, x, y + 50 * s); g.quadraticCurveTo(x - 55 * s, y + 10 * s, x, y - 70 * s); g.fill(); },
  tia: (g, x, y, s) => { g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(x + 10 * s, y - 75 * s); g.lineTo(x - 35 * s, y + 8 * s); g.lineTo(x, y + 8 * s); g.lineTo(x - 12 * s, y + 75 * s); g.lineTo(x + 38 * s, y - 12 * s); g.lineTo(x + 4 * s, y - 12 * s); g.closePath(); g.fill(); },
  mat: (g, x, y, s) => { oval(g, x, y, 80 * s, 46 * s, '#f6f1e6'); oval(g, x, y, 32 * s, 32 * s, '#5a8ad0'); oval(g, x, y, 15 * s, 15 * s, '#111'); },
  tai: (g, x, y, s) => { g.lineWidth = 16 * s; g.strokeStyle = '#f2b49a'; g.beginPath(); g.arc(x, y - 10 * s, 45 * s, Math.PI * 1.05, Math.PI * 2.3); g.stroke(); },
  nhiet: (g, x, y, s) => { rrect(g, x - 16 * s, y - 75 * s, 32 * s, 110 * s, 16 * s, '#f6f1e6'); oval(g, x, y + 45 * s, 30 * s, 30 * s, '#ff5a4e'); rrect(g, x - 7 * s, y - 30 * s, 14 * s, 70 * s, 7 * s, '#ff5a4e'); },
  sao: (g, x, y, s) => star(g, x, y, 70 * s, '#ffd34d'),
  lich: (g, x, y, s) => PROPS.lich(g, x, y - 80 * s, s, { so: 1 }),
  tien: (g, x, y, s) => { rrect(g, x - 80 * s, y - 42 * s, 160 * s, 84 * s, 10 * s, '#7fc18a'); oval(g, x, y, 24 * s, 24 * s, '#5aa068'); text(g, 'đ', x, y + 2 * s, { size: 36 * s, font: FONT, weight: 800, color: '#eaf7ea' }); },
  canhbao: (g, x, y, s) => { g.fillStyle = '#ffc23d'; g.beginPath(); g.moveTo(x, y - 70 * s); g.lineTo(x + 75 * s, y + 55 * s); g.lineTo(x - 75 * s, y + 55 * s); g.closePath(); g.fill(); text(g, '!', x, y + 15 * s, { size: 80 * s, font: FONT, weight: 800, color: '#2a2230' }); },
  xe: (g, x, y, s) => PROPS.xemay(g, x, y + 40 * s, s * 0.8, {}),
  co2: (g, x, y, s) => { ICONS.phoi(g, x, y, s); text(g, 'CO₂', x, y + 15 * s, { size: 34 * s, font: FONT, weight: 800, color: '#fff' }); },
  nguoi: (g, x, y, s) => nguoi(g, x, y + 80 * s, 170 * s, { who: 'ban', face: 'to', t: 0, noShadow: true }),
};
export function icon(g, kind, x, y, s = 1) { const f = ICONS[kind]; if (f) f(g, x, y, s); }
tpl('the', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'navy', a.setArgs || {}, { mo: 0 });
    const cx = E.W / 2, top = E.H * (E.vertical ? 0.3 : 0.2);
    if (a.badge !== false) { const b = a.badge || 'CHUYỆN NÀY LÀ THẬT', k = pop(lt, 0.05, 0.35), w = measure(g, b, 40, FONT, 800) + 60; g.save(); g.translate(fx(a.bx, 0.5), top - 30); g.rotate(-0.05); g.scale(k, k); g.lineWidth = 6; g.strokeStyle = PAL.hl; rrect(g, -w / 2, -36, w, 72, 14); g.stroke(); text(g, b, 0, 2, { size: 40, font: FONT, weight: 800, color: PAL.hl }); g.restore(); }
    if (a.icon) { const k = pop(lt, 0.25, 0.4); g.save(); g.translate(cx, E.H * (a.nhan ? 0.43 : 0.4)); g.scale(k, k); icon(g, a.icon, 0, 0, a.iconS ?? 1.1); g.restore(); }
    let n = a.so; if (a.from !== undefined && a.to !== undefined) { const p = ease.out(clamp((lt - (a.soAt ?? 0.4)) / (a.soDur ?? 1.0))); n = lerp(a.from, a.to, p); n = Math.abs(a.to) >= 100 ? Math.round(n).toLocaleString('vi-VN') : (Math.round(n * 10) / 10).toString().replace('.', ','); }
    const ny = a.icon ? E.H * 0.64 : E.H * 0.5;
    if (a.nhan) bold(g, a.nhan, cx, ny - 70, { size: 38, color: '#e9e6f2', stroke: 0, shadow: false, a: clamp((lt - 0.3) / 0.3), font: FONT_UI });
    if (n !== undefined) boldParts(g, [[String(a.pre ?? '') + n, a.mau || PAL.red], ...(a.donvi ? [[a.donvi, '#ffffff']] : [])], cx, ny, { size: a.size || (E.vertical ? 84 : 92), stroke: 0, shadow: false, scale: pop(lt, a.soAt ?? 0.35, 0.35) });
    if (a.phu) bold(g, a.phu, cx, ny + 80, { size: 34, color: a.phuMau || '#d8d4e6', stroke: 0, shadow: false, a: clamp((lt - (a.phuAt ?? 0.9)) / 0.3), font: FONT_UI });
  });
  overlays(g, lt, info, {});
});
// ---------- thanh: so sanh thanh ngang. args: tieude, items [{ nhan, gt, nhanGt, mau, toi (danh dau "ban") }], max, at
tpl('thanh', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'navy', a.setArgs || {}, { mo: 0 });
    if (a.tieude) bold(g, a.tieude, E.W / 2, E.H * 0.18, { size: 46, color: '#fff', stroke: 0, shadow: false, font: FONT_UI });
    const items = a.items || [], max = a.max || Math.max(...items.map((i) => i.gt || 1)), x0 = E.W * (E.vertical ? 0.12 : 0.28), wMax = E.W * (E.vertical ? 0.76 : 0.46);
    items.forEach((it, i) => {
      const y = E.H * (0.36 + i * (0.5 / Math.max(1, items.length))), a0 = (a.at ?? 0.3) + i * 0.45, p = ease.out(clamp((lt - a0) / 0.9)), w = wMax * clamp((it.gt || 0) / max) * p;
      text(g, it.nhan, x0, y - 42, { size: 30, font: FONT_UI, weight: 700, color: '#e6e3f0', align: 'left', a: clamp((lt - a0 + 0.2) / 0.3) });
      rrect(g, x0, y - 16, wMax, 32, 16, 'rgba(255,255,255,0.12)'); rrect(g, x0, y - 16, Math.max(32, w), 32, 16, it.mau || (it.toi ? PAL.ngocSang : '#7cc4ff'));
      if (p > 0.05) text(g, it.nhanGt ?? String(it.gt), x0 + Math.max(32, w) + 18, y, { size: 34, font: FONT, weight: 800, color: '#fff', align: 'left', a: p });
      if (it.toi && p > 0.2) nguoi(g, x0 + Math.max(32, w), y + 125, 140, { who: it.who || 'ban', face: it.face || 'to', t: lt, noShadow: true });
    });
  });
  overlays(g, lt, info, {});
});
// ---------- duongdi: ban do duong di A -> B. args: tu, den, km, at, dur, icon ('benhvien' | 'truong' | 'nha')
tpl('duongdi', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'navy', a.setArgs || {}, { mo: 0 }); g.save(); g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(0, i * 70 + 20); g.lineTo(E.W, i * 70 - 60); g.stroke(); } g.restore();
    const A = [fx(a.ax, 0.2), fy(a.ay, 0.72)], B = [fx(a.bx, 0.8), fy(a.by, 0.3)], C = [lerp(A[0], B[0], 0.55), lerp(A[1], B[1], 0.1)];
    const p = ease.inOut(clamp((lt - (a.at ?? 0.3)) / (a.dur ?? 1.4))), N = 40;
    g.save(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= N * p; i++) { const t = i / N, x = (1 - t) ** 2 * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0], y = (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    oval(g, A[0], A[1], 22, 22, PAL.ngocSang); bold(g, a.tu || 'NHÀ', A[0], A[1] + 50, { size: 34, stroke: 6 });
    if (p > 0.95 || a.hienDen) { const k = pop(lt, (a.at ?? 0.3) + (a.dur ?? 1.4) - 0.05, 0.35); g.save(); g.translate(B[0], B[1]); g.scale(k, k); rrect(g, -30, -30, 60, 60, 10, '#e8473b'); line(g, [[-14, 0], [14, 0]], 9, '#fff', 'butt'); line(g, [[0, -14], [0, 14]], 9, '#fff', 'butt'); g.restore(); bold(g, a.den || 'BỆNH VIỆN', B[0], B[1] + 62, { size: 34, stroke: 6, a: k }); }
    if (a.km) bold(g, a.km, C[0], C[1] + 60, { size: 64, color: PAL.gold, stroke: 8, scale: pop(lt, (a.at ?? 0.3) + 0.6, 0.35) });
  });
  overlays(g, lt, info, {});
});
// ---------- luat: luat cua nang luc, icon quanh nhan vat. args: who, face, items [{ icon, nhan, gach (true = cam) }], tieude
tpl('luat', (g, lt, info, a) => {
  const ctx = { heads: {} };
  camera(g, lt, info, () => {
    bg(g, a.set || 'tim', a.setArgs || {}, { mo: 0 });
    const r = nguoi(g, E.W / 2, E.H * 0.8, fs(a.h, 0.42), { who: a.who || 'ban', face: at(lt, a.faceAt, a.face || 'to'), pose: poseAt(lt, a.poseAt, a.pose || 'stand'), t: lt, look: a.look ?? 0 }); ctx.heads.first = r;
    const items = a.items || [], R0 = E.H * 0.3;
    items.forEach((it, i) => {
      const ang = Math.PI * (1.15 + (items.length === 1 ? 0.35 : i * 0.7 / Math.max(1, items.length - 1))) + (i >= 2 ? 0 : 0), a0 = (a.at ?? 0.3) + i * 0.4, k = pop(lt, a0, 0.4); if (k <= 0) return;
      const pos = [[0.33, 0.33], [0.67, 0.33], [0.3, 0.68], [0.7, 0.68]][i] || [0.5, 0.2]; const x = E.W * pos[0], y = E.H * pos[1];
      g.save(); g.translate(x, y); g.scale(k, k); oval(g, 0, 0, 62, 62, '#f6f1e6'); g.save(); g.scale(0.55, 0.55); icon(g, it.icon || 'sao', 0, 0, 1); g.restore();
      if (it.gach) { g.lineWidth = 9; g.strokeStyle = '#e8473b'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); line(g, [[-40, -40], [40, 40]], 9, '#e8473b'); } g.restore();
      if (it.nhan) bold(g, it.nhan, x, y + 95, { size: 32, stroke: 6, a: k });
    });
  });
  overlays(g, lt, info, ctx);
});
// ---------- dem: dong ho dem nguoc/xuoi lon giua man. args: from, to, at, dur, fmt ('so' | 'mmss'), nhan, mau
tpl('dem', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'navy', a.setArgs || {}, { mo: 0 });
    const p = clamp((lt - (a.at ?? 0)) / (a.dur ?? info.dur)), n = lerp(a.from ?? 3, a.to ?? 0, p), R = E.H * 0.16;
    g.lineWidth = 16; g.strokeStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(E.W / 2, E.H * 0.47, R, 0, 7); g.stroke();
    g.strokeStyle = a.mau || '#ff5a4e'; g.lineCap = 'round'; g.beginPath(); g.arc(E.W / 2, E.H * 0.47, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - (n % 1 || (a.fmt === 'mmss' ? 0 : 0)))); g.stroke();
    const s = a.fmt === 'mmss' ? `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}` : String(Math.ceil(n - 0.001));
    text(g, s, E.W / 2, E.H * 0.47 + 6, { size: R * 0.9, font: FONT, weight: 800, color: '#fff' });
    if (a.nhan) bold(g, a.nhan, E.W / 2, E.H * 0.47 + R + 70, { size: 42, color: PAL.hl, stroke: 6 });
  });
  overlays(g, lt, info, {});
});
// ---------- chu: chu to giua man tren nen (navy hoac boi canh mo). args: dong ("DÒNG 1|DÒNG 2"), set, mau, at
tpl('chu', (g, lt, info, a) => {
  camera(g, lt, info, () => { bg(g, a.set || 'navy', a.setArgs || {}, { mo: a.set ? (a.mo ?? 6) : 0, dim: a.set ? 0.35 : 0 }); });
  overlays(g, lt, { ...info, args: { ...a, texts: [...(a.texts || []), ...(a.dong ? [{ kind: 'lon', t: a.dong, at: a.at ?? 0.1, color: a.mau, y: a.y }] : [])] } }, {});
});
// ---------- dienthoai: dien thoai can canh. args: app ('tiktok' | 'tinnhan' | 'tin' | 'goi'), tieude, luotxem, from, to, tin [{ t, minh (true = tin cua minh) }], ten, set
tpl('dienthoai', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'hanhlang', a.setArgs || {}, { mo: 7, dim: 0.25 });
    const h = E.H * (E.vertical ? 0.6 : 0.8), w = h * 0.5, cx = fx(a.x, 0.5), cy = fy(a.y, 0.55) + Math.sin(lt * 1.4) * 4;
    g.save(); g.translate(cx, cy); g.rotate(a.tilt ?? -0.04);
    rrect(g, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 46, '#17151c'); rrect(g, -w / 2, -h / 2, w, h, 34, '#0e0d12');
    g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 34); g.clip();
    if (a.app === 'tinnhan') { fillRect(g, -w / 2, -h / 2, w, h, '#f2f0ec'); rrect(g, -w / 2, -h / 2, w, 110, 0, '#ffffff'); text(g, a.ten || 'Nhóm Bạn Thân', 0, -h / 2 + 62, { size: 30, font: FONT_UI, weight: 700, color: '#222' });
      (a.tin || []).forEach((m, i) => { const a0 = m.at ?? 0.3 + i * 0.7, k = pop(lt, a0, 0.3); if (k <= 0) return; const tw = Math.min(w * 0.72, measure(g, m.t, 26, FONT_UI, 600) + 44), y = -h / 2 + 160 + i * 92, x = m.minh ? w / 2 - tw - 24 : -w / 2 + 24; g.save(); g.translate(x + tw / 2, y + 30); g.scale(k, k); rrect(g, -tw / 2, -32, tw, 64, 26, m.minh ? '#3d7cf2' : '#ffffff'); text(g, m.t, 0, 0, { size: 26, font: FONT_UI, weight: 600, color: m.minh ? '#fff' : '#222' }); g.restore(); }); }
    else if (a.app === 'goi') { fillRect(g, -w / 2, -h / 2, w, h, '#2a3a2e'); text(g, a.ten || 'Mẹ', 0, -h * 0.2, { size: 48, font: FONT_UI, weight: 700, color: '#fff' }); text(g, 'đang gọi...', 0, -h * 0.12, { size: 26, font: FONT_UI, weight: 600, color: '#cfe' }); oval(g, -w * 0.25, h * 0.32, 44, 44, '#e8473b'); oval(g, w * 0.25, h * 0.32 + Math.sin(lt * 12) * 4, 44, 44, '#3fd27a'); }
    else { // tiktok / tin: khung video + luot xem chay
      fillRect(g, -w / 2, -h / 2, w, h, '#111');
      g.save(); g.translate(-w / 2, -h / 2); g.scale(w / E.W * 1.8, w / E.W * 1.8); g.translate(-E.W * 0.25, E.H * 0.12); set(g, a.trongMay || 'hanhlang', {}); g.restore();
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2, h * 0.2, w, h * 0.3);
      text(g, a.tieude || 'MA TRƯỜNG CẤP 2??', -w / 2 + 24, h * 0.3, { size: 30, font: FONT_UI, weight: 800, color: '#fff', align: 'left' });
      let v = a.luotxem; if (a.from !== undefined) { const p = ease.out(clamp((lt - 0.3) / Math.max(0.5, info.dur - 0.6))); v = Math.round(lerp(a.from, a.to, p)).toLocaleString('vi-VN'); }
      if (v !== undefined) { PROPS.tim(g, w / 2 - 50, h * 0.02, 0.4, {}); text(g, String(v), w / 2 - 50, h * 0.02 + 50, { size: 24, font: FONT_UI, weight: 800, color: '#fff' }); text(g, '▶ ' + v + ' lượt xem', -w / 2 + 24, h * 0.38, { size: 22, font: FONT_UI, weight: 600, color: '#ddd', align: 'left' }); }
    }
    g.restore(); g.restore();
  });
  overlays(g, lt, info, {});
});
function fillRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
// ---------- ketthuc: man ket - cau hoi binh luan + nut like / dang ky. args: hoi ("CÒN BẠN|NẾU..."), cast (nhan vat vay tay), set
tpl('ketthuc', (g, lt, info, a) => {
  camera(g, lt, info, () => {
    bg(g, a.set || 'phongkhach', a.setArgs || {}, { mo: 7, dim: 0.35 });
    const who = a.cast || ['ban']; who.forEach((w, i) => nguoi(g, E.W * (0.5 + (i - (who.length - 1) / 2) * 0.13), E.H * 0.95, E.H * (w === 'ban' ? 0.42 : 0.36), { who: w, pose: lt > 1 + i * 0.2 ? 'wave' : 'stand', face: 'vui', t: lt, seed: i }));
  });
  const lines = String(a.hoi || 'BẠN SẼ LÀM GÌ?').split('|');
  lines.forEach((l, i) => bold(g, l, E.W / 2, E.H * (0.16 + i * 0.1), { size: E.vertical ? 62 : 64, color: i === lines.length - 1 ? PAL.hl : '#fff', scale: pop(lt, 0.15 + i * 0.25, 0.35), rot: -0.02 }));
  const by = E.H * (0.16 + lines.length * 0.1 + 0.05), on1 = lt > 1.4, on2 = lt > 2.2;
  const btn = (x, label, on, col) => { const w = measure(g, label, 36, FONT, 800) + 80; g.save(); rrect(g, x - w / 2, by - 34, w, 68, 34, on ? col : 'rgba(30,26,40,0.85)'); g.restore(); text(g, label, x, by + 2, { size: 34, font: FONT, weight: 800, color: '#fff' }); };
  btn(E.W / 2 - 170, on1 ? 'ĐÃ THÍCH' : 'BẤM LIKE', on1, '#3d6ff2'); btn(E.W / 2 + 170, on2 ? '✓ ĐÃ ĐĂNG KÝ' : 'ĐĂNG KÝ', on2, '#e8473b');
  vignette(g, 0.2); drawTexts(g, lt, info, a.texts); watermark(g);
});

export const TEMPLATE_LIST = ['canh', 'mat', 'vat', 'the', 'thanh', 'duongdi', 'luat', 'dem', 'chu', 'dienthoai', 'ketthuc'];
