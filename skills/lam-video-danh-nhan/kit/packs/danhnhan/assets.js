// assets.js — thư viện asset đời thường dùng chung của pack danhnhan (Skill v2).
// Trích và tổng quát hóa từ golden example Newton 74s v2. Agent thêm asset thiếu
// vào đây (hoặc module dùng chung phù hợp) + asset_catalog.json, không để asset
// tái sử dụng nằm chết trong project. Tọa độ pixel trên canvas 1920x1080;
// JSON authoring dùng normalized 0..1 rồi nhân với W/H.
import { clamp, lerp, ease, rng, text } from '../../engine/core.js';
import { OUT, shape, rect, ellipse, circ, blob, polyS, line, tube, alpha, FONT_THUMB } from './ink.js';
import { soldier, STEP } from './chara.js';

export const CANVAS = { W: 1920, H: 1080 };
const W = CANVAS.W, H = CANVAS.H;
export const seg = (lt, a, b) => clamp((lt - a) / Math.max(0.001, b - a));
export const popAt = (lt, t, d = 0.32) => lt < t ? 0 : ease.outBack(seg(lt, t, t + d));
export const fadeAt = (lt, t, d = 0.3) => seg(lt, t, t + d);

// ---------- hình học/clearance cứng (hop-dong-canh.md) ----------
export const headBox = (x, feetY, h) => ({ x_min: x - 0.19 * h, x_max: x + 0.19 * h, y_min: feetY - 0.97 * h, y_max: feetY - 0.59 * h });
export const chinY = (feetY, h) => feetY - 0.59 * h;
export const collarTopY = (feetY, h) => chinY(feetY, h) + 0.01 * h; // trục y xuống: thấp hơn cằm
export const shoulderAnchor = (x, feetY, h, side = -1) => [x + side * 0.15 * h, feetY - 0.54 * h];
export function topLabelY(headTopY, size, clearance = 24) {
  // text() neo ở baseline gần tâm chữ; đáy label xấp xỉ y + 0.42*size.
  return headTopY - clearance - size * 0.42;
}
export function bigLabelSafe(g, str, x, y, size, lt, t, color = '#ffffff', head = null) {
  const safeY = head ? Math.min(y, topLabelY(head.feetY - 0.97 * head.h, size, head.clearance ?? 24)) : y;
  return bigLabel(g, str, x, safeY, size, lt, t, color);
}
export function clericalCollarTabs(g, x, feetY, h) {
  // Polish 1: tab trắng bắt đầu tại collarTopY, không chạm miệng/cằm.
  const top = collarTopY(feetY, h), bot = top + h * 0.065, half = h * 0.04;
  polyS(g, [[x - half, top], [x - half * 0.18, top], [x - half * 0.3, bot], [x - half * 1.08, bot]], { fill: '#ffffff', lw: 3.5 });
  polyS(g, [[x + half, top], [x + half * 0.18, top], [x + half * 0.3, bot], [x + half * 1.08, bot]], { fill: '#ffffff', lw: 3.5 });
  return { collar_top_y: top, chin_y: chinY(feetY, h) };
}
export function joinedHandsBehind(g, from, child) {
  // Polish 2: gọi TRƯỚC khi vẽ đứa trẻ; endpoint là shoulder_anchor, lớp sau đầu.
  const end = shoulderAnchor(child.x, child.feetY, child.h, child.side ?? -1);
  tube(g, [from, [(from[0] + end[0]) / 2, Math.max(from[1], end[1]) + 18], end], 26, '#ffd9b3', 5);
  return end;
}
export function magnifierSafeCenter(cx, cy, r, textBoxes = [], clearance = 18) {
  // Polish 3: đẩy kính lúp xuống/trái cho tới khi không giao text box đã khai báo.
  let x = cx, y = cy;
  for (const b of textBoxes) {
    const overlapX = x + r + clearance > b.x_min && x - r - clearance < b.x_max;
    const overlapY = y + r + clearance > b.y_min && y - r - clearance < b.y_max;
    if (overlapX && overlapY) y = b.y_max + r + clearance;
  }
  return [x, y];
}
export function triggerTime(info, name) {
  const tr = info?.args?.triggers?.[name];
  if (!tr) throw new Error(`missing trigger ${name} in ${info?.shot?.id || 'shot'} (no fallback)`);
  return tr.t_local;
}


export function cam(g, lt, dur, fn, o = {}) {
  const k = ease.sine(clamp(lt / dur));
  const z = lerp(o.z0 ?? 1.02, o.z1 ?? 1.09, k);
  const cx = lerp(o.cx0 ?? W / 2, o.cx1 ?? W / 2, k), cy = lerp(o.cy0 ?? H / 2, o.cy1 ?? H / 2, k);
  g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore();
}

export function bigLabel(g, str, x, y, size, lt, t, color = '#ffffff') {
  const k = popAt(lt, t); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(-0.015);
  text(g, str, size * 0.04, size * 0.09, { size, font: FONT_THUMB, weight: 900, color: OUT, stroke: size * 0.22, strokeColor: OUT });
  text(g, str, 0, 0, { size, font: FONT_THUMB, weight: 900, color, stroke: size * 0.16, strokeColor: OUT });
  g.restore();
}
// person with amplified idle: bob ~0.9% of height, sway, animated gesture arm

const ARMS = {
  stand: [12, 6, 12, 6], present: [12, 6, 62, 38], point: [12, 6, 94, 0], pointUp: [12, 6, 150, -5],
  shrug: [58, 82, 58, 82], think: [12, 6, 42, 138], hold: [42, 58, 42, 58], wave: [12, 6, 152, 24],
  cross: [42, 122, 42, 122], reach: [64, 62, 64, 62], armsUp: [148, 12, 148, 12],
  write: [26, 52, 48, 78], cheer: [140, 28, 14, 6], hips: [46, -92, 46, -92],
};
export function person(g, x, y, h, o, lt, seed = 0) {
  const bobY = Math.sin(lt * 2.15 + seed * 1.7) * h * 0.009;
  const sway = Math.sin(lt * 1.35 + seed) * 0.013;
  let arms = o.armsAng || ARMS[o.pose] || ARMS.stand;
  arms = [...arms];
  if (o.gesture) { const k = Math.sin(lt * 2.6 + seed) * 11; arms[2] += k; arms[3] -= k * 0.55; arms[0] += Math.sin(lt * 2.6 + seed + 2) * 5; }
  if (o.writeArm) { arms[2] += Math.sin(lt * 7.5) * 7; arms[3] += Math.cos(lt * 7.5) * 9; }
  const walkPhase = o.travel !== undefined ? Math.abs(o.travel) / (2 * STEP * (h * (o.kid ? 0.78 : 1)) / 100) : undefined;
  g.save(); g.translate(x, y); g.rotate((o.rot || 0) + sway); g.translate(-x, -y);
  const r = soldier(g, x, y + bobY, h, { ...o, armsAng: arms, t: lt + seed * 0.61, seed,
    walkMode: o.travel !== undefined && Math.abs(o.travel) > 2 ? 'side' : undefined, walkPhase });
  g.restore(); return r;
}

export function shadow(g, x, y, w) { ellipse(g, x, y, w, w * 0.16, { fill: 'rgba(30,40,20,0.28)', lw: 0 }); }

export function sky(g, top, mid, bot) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(-200, -200, W + 400, H + 400);
}

export function clouds(g, lt, col = 'rgba(255,250,240,0.92)') {
  const r = rng(7);
  for (let i = 0; i < 5; i++) {
    const bx = r() * W, by = 70 + r() * 190, s = 55 + r() * 70, sp = 14 + r() * 16;
    const x = ((bx + lt * sp) % (W + 420)) - 210;
    blob(g, [[x - s * 1.5, by + s * 0.3], [x - s, by - s * 0.35], [x - s * 0.25, by - s * 0.62], [x + s * 0.6, by - s * 0.4], [x + s * 1.4, by + s * 0.28]], { fill: col, lw: 4 });
  }
}

export function gardenBg(g, lt, o = {}) {
  sky(g, o.top || '#7ec3e8', o.mid || '#cdeef7', '#fdf3d8');
  circ(g, 1680, 150, 62, { fill: '#ffe9a3', lw: 5 });
  clouds(g, lt);
  blob(g, [[-200, 700], [300, 590], [800, 660], [1300, 575], [2120, 680], [2120, 900], [-200, 900]], { fill: o.hill || '#8fbf6a', lw: 5 });
  rect(g, -200, 790, W + 400, 490, { fill: o.grass || '#6fae4e', lw: 0, r: 0 });
  blob(g, [[-200, 815], [500, 765], [1100, 805], [1700, 760], [2120, 810], [2120, 900], [-200, 900]], { fill: o.grass2 || '#7fbc58', lw: 0 });
  // swaying grass tufts + flowers
  const r = rng(31);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 830 + r() * 220, s = 14 + r() * 22, sw = Math.sin(lt * 2.2 + x * 0.05) * 6;
    line(g, [[x, y], [x - 6 + sw, y - s]], { lw: 4, ink: '#4e8a38' });
    line(g, [[x + 7, y], [x + 12 + sw, y - s * 0.8]], { lw: 4, ink: '#5d9c42' });
    if (i % 6 === 0) circ(g, x + 16, y - 8, 7, { fill: ['#f6d35e', '#f2a7c3', '#ffffff'][i % 3], lw: 2.5 });
  }
  // falling leaves
  for (let i = 0; i < 14; i++) {
    const rr = rng(100 + i), x0 = rr() * W, ph = (lt * (0.05 + rr() * 0.04) + rr()) % 1;
    const x = x0 + Math.sin(lt * 1.8 + i * 2.1) * 46, y = ph * 980;
    ellipse(g, x, y, 13, 7, { fill: i % 2 ? '#a8c256' : '#e0a83e', lw: 2.5, rot: lt * 1.6 + i });
  }
}

export function appleTree(g, x, groundY, s, lt, o = {}) {
  // trunk + branch reaching left, canopy blobs swaying
  tube(g, [[x, groundY], [x - s * 0.06, groundY - s * 0.52], [x + s * 0.03, groundY - s * 0.82]], s * 0.13, '#7a4f2c', 6);
  tube(g, [[x, groundY - s * 0.66], [x - s * 0.34, groundY - s * 0.88], [x - s * 0.62, groundY - s * 0.94]], s * 0.055, '#7a4f2c', 5);
  tube(g, [[x, groundY - s * 0.72], [x + s * 0.36, groundY - s * 0.94]], s * 0.05, '#7a4f2c', 5);
  const sw = Math.sin(lt * 1.5) * s * 0.012;
  const blobs = [[-0.52, -1.02, 0.34], [-0.12, -1.18, 0.4], [0.34, -1.08, 0.36], [0.62, -0.88, 0.27], [-0.72, -0.84, 0.25], [0.05, -0.9, 0.34]];
  for (const [dx, dy, rr] of blobs)
    blob(g, [[x + (dx - rr) * s + sw, groundY + dy * s], [x + dx * s + sw, groundY + (dy - rr * 0.95) * s],
             [x + (dx + rr) * s + sw, groundY + dy * s], [x + dx * s + sw, groundY + (dy + rr * 0.8) * s]],
         { fill: o.leaf || '#4e9440', lw: 6 });
  for (const [dx, dy, rr] of blobs.slice(0, 3))
    blob(g, [[x + (dx - rr * 0.6) * s + sw, groundY + (dy - 0.05) * s], [x + dx * s + sw, groundY + (dy - rr * 0.75) * s],
             [x + (dx + rr * 0.55) * s + sw, groundY + (dy - 0.02) * s], [x + dx * s + sw, groundY + (dy + rr * 0.4) * s]],
         { fill: '#63ad4e', lw: 0 });
  // hanging apples swaying (skip the hero apple slot if asked)
  const r = rng(55);
  for (let i = 0; i < 9; i++) {
    const ax = x + (r() - 0.75) * s * 1.25 + sw, ay = groundY - s * (0.78 + r() * 0.34);
    if (o.skip && Math.hypot(ax - o.skip[0], ay - o.skip[1]) < s * 0.3) continue;
    drawApple(g, ax + Math.sin(lt * 2 + i * 1.7) * 7, ay, s * 0.055, Math.sin(lt * 2 + i) * 0.16);
  }
}

export function drawApple(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  blob(g, [[0, -r * 0.72], [r * 0.78, -r * 0.95], [r * 1.05, -r * 0.1], [r * 0.72, r * 0.85], [0, r * 1.02], [-r * 0.72, r * 0.85], [-r * 1.05, -r * 0.1], [-r * 0.78, -r * 0.95]], { fill: '#c93b32', lw: Math.max(3, r * 0.11) });
  tube(g, [[0, -r * 0.78], [r * 0.16, -r * 1.3]], r * 0.13, '#6e4525', 3);
  ellipse(g, r * 0.52, -r * 1.18, r * 0.42, r * 0.18, { fill: '#4e9440', lw: 3, rot: -0.5 });
  ellipse(g, -r * 0.4, -r * 0.28, r * 0.2, r * 0.42, { fill: 'rgba(255,255,255,0.55)', lw: 0, rot: 0.35 });
  g.restore();
}
// gravity fall: accelerate down, then decaying bounces on groundY

export function fallingApple(g, x, y0, groundY, r, lt, tDetach, fallDur = 0.72) {
  if (lt < tDetach) { drawApple(g, x + Math.sin(lt * 9) * 3, y0, r, Math.sin(lt * 7) * 0.08); return; }
  const t = lt - tDetach, landY = groundY - r * 0.95;
  if (t < fallDur) {
    const k = t / fallDur;
    drawApple(g, x, y0 + (landY - y0) * k * k, r, k * 0.5);
    line(g, [[x, y0 + (landY - y0) * k * k - r * 2.6], [x, y0 + (landY - y0) * k * k - r * 1.5]], { lw: 5, ink: 'rgba(255,255,255,0.65)' });
  } else {
    const bt = t - fallDur, bounce = Math.abs(Math.sin(bt * 7.5)) * 64 * Math.exp(-bt * 2.6);
    const roll = Math.min(bt * 46, 58);
    drawApple(g, x + roll, landY - bounce, r, roll / r * 0.7);
    if (bt < 0.5) for (let i = 0; i < 5; i++)
      circ(g, x + (i - 2) * 26, groundY - 6 - Math.sin(bt * 12 + i) * 12 * (1 - bt * 2), 6, { fill: '#8a6a45', lw: 2 });
  }
}

export function woodRoom(g, lt, o = {}) {
  g.fillStyle = o.wall || '#8a6238'; g.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(9);
  for (let y = -60; y < 860; y += 92) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,230,190,0.06)';
    g.fillRect(-200, y, W + 400, 92);
    line(g, [[-200, y], [W + 200, y]], { lw: 4, ink: 'rgba(50,32,18,0.65)' });
    for (let i = 0; i < 3; i++) ellipse(g, r() * W, y + 46, 11, 5, { fill: null, lw: 2.5, ink: 'rgba(50,32,18,0.4)' });
  }
  rect(g, -200, 852, W + 400, 430, { fill: '#6e4a2a', lw: 0, r: 0 });
  for (let x = -100; x < W + 200; x += 190) line(g, [[x, 852], [x - 60, H + 120]], { lw: 4, ink: 'rgba(40,25,12,0.55)' });
  line(g, [[-200, 852], [W + 200, 852]], { lw: 7, ink: OUT });
  // dust motes drifting in light
  for (let i = 0; i < 26; i++) {
    const rr = rng(300 + i), x = (rr() * W + lt * (7 + rr() * 12)) % W, y = 140 + rr() * 640 + Math.sin(lt * 0.9 + i * 2.4) * 22;
    circ(g, x, y, 3.6 + rr() * 3.6, { fill: 'rgba(255,236,190,0.66)', lw: 0 });
  }
}

export function candle(g, x, y, s, lt, strength = 1) {
  rect(g, x - s * 0.16, y - s * 0.62, s * 0.32, s * 0.62, { fill: '#f2e4c4', lw: 4, r: 5 });
  ellipse(g, x, y, s * 0.34, s * 0.1, { fill: '#8a6a3a', lw: 4 });
  const f = (1 + Math.sin(lt * 11) * 0.13 + Math.sin(lt * 23) * 0.06) * strength;
  const gr = g.createRadialGradient(x, y - s * 0.8, 6, x, y - s * 0.8, s * 2.4 * strength);
  gr.addColorStop(0, 'rgba(255,196,96,0.5)'); gr.addColorStop(1, 'rgba(255,196,96,0)');
  g.fillStyle = gr; g.fillRect(x - s * 2.6, y - s * 3.4, s * 5.2, s * 5.2);
  shape(g, (c) => { c.moveTo(x - s * 0.13, y - s * 0.62); c.quadraticCurveTo(x - s * 0.2, y - s * (0.95 * f), x + Math.sin(lt * 9) * 4, y - s * (1.22 * f));
    c.quadraticCurveTo(x + s * 0.2, y - s * (0.95 * f), x + s * 0.13, y - s * 0.62); c.closePath(); },
    { fill: '#f6a43a', lw: 3.5, inner: (c) => ellipse(c, x, y - s * 0.82, s * 0.06, s * 0.14, { fill: '#ffe9a3', lw: 0 }) });
}

export function babyBundle(g, x, y, s, rot, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot);
  blob(g, [[-s * 0.52, -s * 0.1], [-s * 0.34, -s * 0.44], [s * 0.3, -s * 0.46], [s * 0.56, -s * 0.05], [s * 0.42, s * 0.42], [-s * 0.3, s * 0.46]], { fill: o.cloth || '#f4ead2', lw: 6 });
  line(g, [[-s * 0.44, s * 0.08], [s * 0.48, -s * 0.16]], { lw: 9, ink: '#7aa7c9' });
  line(g, [[-s * 0.3, s * 0.34], [s * 0.52, s * 0.08]], { lw: 5, ink: '#c9a86a' });
  line(g, [[-s * 0.1, -s * 0.44], [s * 0.05, s * 0.44]], { lw: 4, ink: 'rgba(160,125,80,0.6)' });
  // head
  circ(g, -s * 0.54, -s * 0.36, s * 0.36, { fill: '#ffd9b3', lw: 6 });
  blob(g, [[-s * 0.8, -s * 0.44], [-s * 0.62, -s * 0.68], [-s * 0.3, -s * 0.6], [-s * 0.34, -s * 0.4]], { fill: '#7a4a2b', lw: 4 });
  if (o.cry) {
    line(g, [[-s * 0.68, -s * 0.34], [-s * 0.56, -s * 0.3]], { lw: 4.5, ink: OUT });
    line(g, [[-s * 0.46, -s * 0.3], [-s * 0.34, -s * 0.34]], { lw: 4.5, ink: OUT });
    ellipse(g, -s * 0.5, -s * 0.12, s * 0.09, s * 0.12, { fill: '#8a3a34', lw: 3.5 });
  } else {
    line(g, [[-s * 0.68, -s * 0.32], [-s * 0.55, -s * 0.28]], { lw: 4.5, ink: OUT });
    line(g, [[-s * 0.45, -s * 0.28], [-s * 0.33, -s * 0.32]], { lw: 4.5, ink: OUT });
    ellipse(g, -s * 0.5, -s * 0.13, s * 0.05, s * 0.035, { fill: '#b06a5a', lw: 0 });
  }
  ellipse(g, -s * 0.72, -s * 0.16, s * 0.08, s * 0.05, { fill: 'rgba(242,150,140,0.75)', lw: 0 });
  circ(g, s * 0.18, -s * 0.3, s * 0.11, { fill: '#ffd9b3', lw: 4 }); // tiny hand
  g.restore();
}

export function drawCup(g, x, y, s, lt, steam) {
  g.save(); g.translate(x, y); g.scale(s, s);
  shape(g, (c) => { c.moveTo(-42, -34); c.lineTo(42, -34); c.quadraticCurveTo(38, 22, 0, 26); c.quadraticCurveTo(-38, 22, -42, -34); c.closePath(); },
    { fill: '#ffffff', lw: 5.5 });
  ellipse(g, 0, -34, 42, 11, { fill: '#8a5a33', lw: 4.5 });
  tube(g, [[42, -24], [72, -12], [44, 12]], 10, '#d8d2c4', 4);
  ellipse(g, 0, 34, 56, 12, { fill: '#e8e2d2', lw: 4.5 });
  if (steam) for (let i = 0; i < 2; i++) {
    const ph = (lt * 0.55 + i * 0.5) % 1;
    g.save(); g.globalAlpha = 0.75 * (1 - ph); g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    g.beginPath(); const sx = -16 + i * 32;
    g.moveTo(sx, -52 - ph * 66);
    g.bezierCurveTo(sx - 18, -76 - ph * 66, sx + 18, -96 - ph * 66, sx, -122 - ph * 66);
    g.stroke(); g.restore();
  }
  g.restore();
}

// ---------- v03 young Newton watches apple fall straight down

export function farmhouse(g, cx, groundY, s, lt, o = {}) {
  const w = s * 1.55, h = s * 0.78, x = cx - w / 2, y = groundY - h;
  // stone walls
  rect(g, x, y, w, h, { fill: '#cbb99a', lw: 7, r: 8 });
  const r = rng(21);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) {
    const bx = x + i * w / 8 + (j % 2) * w / 16, by = y + j * h / 6;
    rect(g, bx + 4, by + 4, w / 8 - 8, h / 6 - 8, { fill: r() < 0.4 ? '#bfae8e' : '#d8c8a8', lw: 2.5, r: 9 });
  }
  // thatch roof with snow cap
  polyS(g, [[x - s * 0.16, y + s * 0.04], [cx, y - s * 0.52], [x + w + s * 0.16, y + s * 0.04], [x + w - s * 0.05, y + s * 0.13], [cx, y - s * 0.34], [x + s * 0.05, y + s * 0.13]],
    { fill: '#8a6a3a', lw: 7 });
  for (let i = 0; i < 12; i++) {
    const k = i / 11, rx = lerp(x - s * 0.1, x + w + s * 0.1, k), ry = y - s * 0.5 + Math.abs(k - 0.5) * s * 0.95;
    line(g, [[rx, ry + s * 0.1], [rx + (k < 0.5 ? -14 : 14), ry + s * 0.24]], { lw: 4, ink: 'rgba(70,50,25,0.55)' });
  }
  if (o.snow !== false) {
    blob(g, [[x - s * 0.14, y + s * 0.02], [cx - s * 0.3, y - s * 0.34], [cx, y - s * 0.55], [cx + s * 0.34, y - s * 0.32], [x + w + s * 0.14, y + s * 0.02], [cx + s * 0.4, y - s * 0.12], [cx, y - s * 0.3], [cx - s * 0.42, y - s * 0.1]],
      { fill: '#f4f8fc', lw: 5 });
  }
  // chimney + smoke
  rect(g, cx + s * 0.42, y - s * 0.62, s * 0.17, s * 0.42, { fill: '#a89880', lw: 6, r: 5 });
  rect(g, cx + s * 0.39, y - s * 0.68, s * 0.23, s * 0.09, { fill: '#f4f8fc', lw: 5, r: 5 });
  for (let i = 0; i < 5; i++) {
    const ph = (lt * 0.22 + i * 0.2) % 1;
    circ(g, cx + s * 0.5 + ph * s * 0.34 + Math.sin(lt * 1.6 + i * 2) * 12, y - s * 0.72 - ph * s * 0.55,
      s * (0.05 + ph * 0.09), { fill: `rgba(240,244,248,${0.75 * (1 - ph)})`, lw: 0 });
  }
  // windows warm
  for (const dx of [-0.52, 0.52]) {
    const wx = cx + dx * s, wy = y + h * 0.34, ww = s * 0.3, wh = s * 0.34;
    const flick = 0.9 + Math.sin(lt * 9 + dx * 10) * 0.08;
    rect(g, wx - ww / 2, wy - wh / 2, ww, wh, { fill: o.lit === false ? '#9fc3d8' : `rgba(255,${Math.floor(196 * flick)},110,1)`, lw: 6, r: 7 });
    line(g, [[wx, wy - wh / 2], [wx, wy + wh / 2]], { lw: 5, ink: OUT });
    line(g, [[wx - ww / 2, wy], [wx + ww / 2, wy]], { lw: 5, ink: OUT });
    rect(g, wx - ww / 2 - 8, wy + wh / 2, ww + 16, 16, { fill: '#f4f8fc', lw: 4, r: 6 });
  }
  // door (o.doorOpen 0..1 swings panel)
  const dw = s * 0.34, dh = s * 0.62, dx0 = cx - dw / 2, dy0 = groundY - dh;
  rect(g, dx0, dy0, dw, dh, { fill: '#2e2118', lw: 6, r: 8 });
  const open = o.doorOpen ?? 0;
  g.save(); g.translate(dx0, 0); g.scale(1 - open * 0.82, 1); g.translate(-dx0, 0);
  rect(g, dx0, dy0, dw, dh, { fill: '#6e4a2a', lw: 6, r: 8 });
  for (let i = 1; i < 4; i++) line(g, [[dx0 + i * dw / 4, dy0 + 8], [dx0 + i * dw / 4, groundY - 8]], { lw: 4, ink: 'rgba(40,25,12,0.6)' });
  circ(g, dx0 + dw - 26, dy0 + dh * 0.52, 11, { fill: '#efc23f', lw: 4 });
  g.restore();
  if (o.wreath) {
    const wx = cx, wy = dy0 + dh * 0.3, wr = s * 0.115, glow = o.wreathGlow || 0;
    if (glow > 0) { const gr = g.createRadialGradient(wx, wy, 8, wx, wy, wr * 2.6);
      gr.addColorStop(0, `rgba(255,210,110,${0.55 * glow})`); gr.addColorStop(1, 'rgba(255,210,110,0)');
      g.fillStyle = gr; g.fillRect(wx - wr * 3, wy - wr * 3, wr * 6, wr * 6); }
    g.save(); g.lineWidth = s * 0.055; g.strokeStyle = '#2e6e3a';
    g.beginPath(); g.arc(wx, wy, wr, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 4; g.strokeStyle = OUT; g.beginPath(); g.arc(wx, wy, wr + s * 0.028, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(wx, wy, wr - s * 0.028, 0, Math.PI * 2); g.stroke(); g.restore();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.4;
      circ(g, wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, s * 0.02, { fill: '#d8323a', lw: 2.5 }); }
    polyS(g, [[wx, wy + wr], [wx - s * 0.055, wy + wr + s * 0.07], [wx - s * 0.01, wy + wr + s * 0.045]], { fill: '#d8323a', lw: 3.5 });
    polyS(g, [[wx, wy + wr], [wx + s * 0.055, wy + wr + s * 0.07], [wx + s * 0.01, wy + wr + s * 0.045]], { fill: '#d8323a', lw: 3.5 });
  }
}

export function snowfall(g, lt, n = 110) {
  for (let i = 0; i < n; i++) {
    const r = rng(700 + i), x0 = r() * (W + 200) - 100, sp = 0.045 + r() * 0.06;
    const ph = (lt * sp + r()) % 1, x = x0 + Math.sin(lt * 1.4 + i * 1.9) * 34, y = ph * (H + 60) - 30;
    circ(g, x, y, 2.6 + r() * 4.2, { fill: 'rgba(255,255,255,0.92)', lw: 0 });
  }
}

export function bareTree(g, x, groundY, s, lt) {
  const sw = Math.sin(lt * 1.2) * 5;
  tube(g, [[x, groundY], [x + sw * 0.3, groundY - s * 0.55], [x + sw, groundY - s]], s * 0.07, '#4e3826', 5);
  for (const [dx, dy, dx2, dy2] of [[-0.34, -0.78, -0.52, -1.02], [0.3, -0.82, 0.5, -1.06], [-0.2, -0.95, -0.3, -1.2], [0.18, -0.98, 0.26, -1.24]])
    tube(g, [[x + sw * 0.6, groundY + dy * s * 0.8], [x + dx * s + sw, groundY + dy * s], [x + dx2 * s + sw, groundY + dy2 * s]], s * 0.028, '#4e3826', 3.5);
  blob(g, [[x - s * 0.3, groundY + 4], [x, groundY - s * 0.07], [x + s * 0.3, groundY + 4]], { fill: '#f4f8fc', lw: 4 });
}

// ---------- v05 Woolsthorpe winter farm, Christmas 1642

export function deskRoom(g, lt) {
  woodRoom(g, lt, { wall: '#7d5a34' });
  // window left, moonlight
  rect(g, 130, 150, 300, 380, { fill: '#22304e', lw: 8, r: 10 });
  circ(g, 340, 240, 36, { fill: '#f2ecd8', lw: 4 });
  for (let i = 0; i < 18; i++) { const r = rng(400 + i); circ(g, 150 + r() * 260, 170 + r() * 340, 2.6, { fill: '#fff6d0', lw: 0 }); }
  line(g, [[280, 150], [280, 530]], { lw: 7, ink: OUT }); line(g, [[130, 340], [430, 340]], { lw: 7, ink: OUT });
  g.save(); g.globalAlpha = 0.13; g.fillStyle = '#bcd6f7';
  g.beginPath(); g.moveTo(430, 200); g.lineTo(430, 500); g.lineTo(1050, 900); g.lineTo(700, 900); g.closePath(); g.fill(); g.restore();
  // bookshelf right
  rect(g, 1470, 170, 360, 560, { fill: '#5f3f24', lw: 7, r: 8 });
  const cols = ['#a33b3b', '#3e64a3', '#4e7a3a', '#c9a03a', '#6e4a7a', '#2e6e6a'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 330 + shelf * 185;
    rect(g, 1482, sy, 336, 22, { fill: '#7a5230', lw: 5, r: 5 });
    const r = rng(60 + shelf);
    let bx = 1500;
    while (bx < 1760) { const bw = 30 + r() * 26, bh = 118 + r() * 34;
      rect(g, bx, sy - bh, bw, bh, { fill: cols[Math.floor(r() * cols.length)], lw: 4, r: 4 });
      line(g, [[bx + 6, sy - bh + 20], [bx + bw - 6, sy - bh + 20]], { lw: 4, ink: 'rgba(255,240,200,0.8)' });
      bx += bw + 7; }
  }
  // pinned notes on wall
  [[620, 235, -0.05], [790, 205, 0.04], [955, 245, -0.03]].forEach(([nx, ny, rot], ni) => {
    g.save(); g.translate(nx, ny); g.rotate(rot + Math.sin(lt * 2.3 + ni * 2.1) * 0.035);
    rect(g, -62, -78, 124, 156, { fill: '#fdf6e0', lw: 5, r: 6 });
    for (let i = 0; i < 4; i++) line(g, [[-42, -42 + i * 30], [42 - (i % 2) * 22, -42 + i * 30]], { lw: 4.5, ink: 'rgba(90,70,50,0.7)' });
    circ(g, 0, -78, 10, { fill: '#d8323a', lw: 3.5 });
    g.restore();
  });
}

export function deskAndNotebook(g, lt, o = {}) {
  // desk foreground
  rect(g, 330, 838, 1260, 52, { fill: '#96683f', lw: 7, r: 10 });
  rect(g, 380, 890, 60, 190, { fill: '#7a5230', lw: 6, r: 7 });
  rect(g, 1480, 890, 60, 190, { fill: '#7a5230', lw: 6, r: 7 });
  rect(g, 440, 890, 1040, 66, { fill: '#835a34', lw: 6, r: 8 });
  circ(g, 960, 923, 13, { fill: '#efc23f', lw: 4 });
  // stack of books + ink pot + apple on desk
  rect(g, 430, 782, 190, 42, { fill: '#a33b3b', lw: 6, r: 7 });
  rect(g, 452, 742, 165, 42, { fill: '#3e64a3', lw: 6, r: 7 });
  rect(g, 1370, 788, 62, 52, { fill: '#26242a', lw: 5, r: 9 });
  ellipse(g, 1401, 790, 31, 10, { fill: '#101014', lw: 4 });
  drawApple(g, 1505, 795, 38);
  candle(g, 560, 838, 92, lt, 1);
  // open notebook centre desk (two pages, slight perspective)
  const nx = o.nx ?? 960, ny = 838;
  polyS(g, [[nx - 330, ny - 8], [nx, ny - 34], [nx, ny + 6], [nx - 330, ny + 30]], { fill: '#e8dcc0', lw: 6 });
  polyS(g, [[nx + 330, ny - 8], [nx, ny - 34], [nx, ny + 6], [nx + 330, ny + 30]], { fill: '#f4ead2', lw: 6 });
  polyS(g, [[nx - 330, ny - 128], [nx, ny - 152], [nx, ny - 34], [nx - 330, ny - 8]], { fill: '#fdf6e0', lw: 6 });
  polyS(g, [[nx + 330, ny - 128], [nx, ny - 152], [nx, ny - 34], [nx + 330, ny - 8]], { fill: o.rightPage || '#fdf6e0', lw: 6 });
  return { nx, ny };
}

export function notebookLines(g, nx, ny, lt, t0, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const p = seg(lt, t0 + i * (o.step ?? 0.16), t0 + i * (o.step ?? 0.16) + 0.22);
    if (p <= 0) continue;
    const side = o.side ?? 1, x0 = side > 0 ? nx + 36 : nx - 292, y = ny - 84 + i * 25 - Math.abs(i - 2) * 2;
    const w = (o.w ?? 240) * p * (1 - (i % 3) * 0.14);
    line(g, [[x0, y], [x0 + w, y - 7]], { lw: 6, ink: o.ink || 'rgba(60,50,80,0.85)' });
    if (o.cross && p > 0.8) {
      line(g, [[x0 + w + 14, y - 15], [x0 + w + 40, y + 9]], { lw: 7, ink: '#c93b32' });
      line(g, [[x0 + w + 40, y - 15], [x0 + w + 14, y + 9]], { lw: 7, ink: '#c93b32' });
    }
    if (o.tick && p > 0.8) line(g, [[x0 + w + 10, y], [x0 + w + 19, y + 8], [x0 + w + 34, y - 11]], { lw: 5.5, ink: '#4e9440' });
  }
}

// ---------- v11 lists, grudges, habit at the desk


export const personV2 = person;
export const winterFarmhouse = farmhouse;
export const swaddledBaby = babyBundle;
export const teacup = drawCup;

export function teaTable(g, x, tableY, lt, o = {}) {
  const s = o.s ?? 1;
  g.save(); g.translate(x, tableY); g.scale(s, s);
  rect(g, -230, -26, 460, 34, { fill: '#ffffff', lw: 6, r: 10 });
  rect(g, -230, 2, 460, 66, { fill: '#f2e7d2', lw: 5, r: 8 });
  for (const dx of [-185, 185]) rect(g, dx - 13, 60, 26, 168, { fill: '#7a4f2c', lw: 5, r: 5 });
  // teapot: thân + vòi + quai + nắp, đọc rõ là ấm trà
  blob(g, [[88, -30], [96, -108], [168, -118], [196, -62], [178, -28]], { fill: o.potColor || '#3e64a3', lw: 6 });
  tube(g, [[96, -84], [52, -108]], 20, o.potColor || '#3e64a3', 5);
  tube(g, [[192, -96], [228, -66], [192, -40]], 13, '#2b4878', 4);
  circ(g, 140, -124, 15, { fill: '#efc23f', lw: 4 });
  drawCup(g, -150, -34, 1, lt, false);
  ellipse(g, 20, -30, 74, 17, { fill: '#e8e2d2', lw: 5 });
  drawApple(g, -8, -66, 30); drawApple(g, 44, -62, 27);
  g.restore();
}
export function cradle(g, x, y, lt, o = {}) {
  const s = o.s ?? 1;
  g.save(); g.translate(x, y); g.rotate(Math.sin(lt * 1.7 + (o.seed || 0)) * 0.025); g.scale(s, s);
  blob(g, [[-210, -105], [210, -105], [165, 28], [-165, 28]], { fill: '#8a5a37', lw: 7 });
  for (let i = -3; i <= 3; i++) line(g, [[i * 58, -102], [i * 48, 20]], { lw: 6, ink: 'rgba(50,32,18,0.55)' });
  ellipse(g, 0, -108, 216, 32, { fill: '#f4ead2', lw: 6 });
  line(g, [[-165, 34], [-205, 100]], { lw: 15, ink: '#6e4525' });
  line(g, [[165, 34], [205, 100]], { lw: 15, ink: '#6e4525' });
  g.restore();
}
export function quartPot(g, x, baseY, lt, o = {}) {
  const s = o.s ?? 1, k = o.popAt === undefined ? 1 : popAt(lt, o.popAt);
  g.save(); g.translate(x, baseY); g.scale(s * k, s * k);
  shape(g, (c) => { c.moveTo(-118, -235); c.lineTo(118, -235); c.quadraticCurveTo(128, -90, 92, -8);
    c.lineTo(-92, -8); c.quadraticCurveTo(-128, -90, -118, -235); c.closePath(); },
    { fill: '#8f979e', lw: 7, inner: (c) => { c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(-88, -228, 42, 212);
      line(c, [[-112, -150], [112, -150]], { lw: 5, ink: 'rgba(40,45,50,0.5)' }); } });
  ellipse(g, 0, -238, 124, 26, { fill: '#6e767d', lw: 7 });
  ellipse(g, 0, -242, 104, 18, { fill: '#3c4247', lw: 4 });
  tube(g, [[-118, -205], [-168, -160], [-116, -110]], 15, '#6e767d', 5);
  tube(g, [[118, -205], [168, -160], [116, -110]], 15, '#6e767d', 5);
  if (o.babyOutline) {
    g.save(); g.translate(0, -128); g.rotate(-0.5); g.setLineDash([13, 10]);
    g.lineWidth = 6; g.strokeStyle = '#ffd34d';
    g.beginPath(); g.ellipse(0, 0, 104, 56, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(-104, -34, 38, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  g.restore();
}
export function magnifier(g, cx, cy, r, lt, o = {}) {
  const [x, y] = magnifierSafeCenter(cx, cy, r, o.textBoxes || [], o.clearance ?? 18);
  circ(g, x, y, r, { fill: 'rgba(190,225,250,0.32)', lw: Math.max(8, r * 0.14) });
  tube(g, [[x + r * 0.72, y + r * 0.72], [x + r * 1.55, y + r * 1.55]], r * 0.34, '#7a4f2c', 6);
  const gl = ((lt * 0.7) % 1) * r;
  line(g, [[x - r * 0.55 + gl, y - r * 0.62], [x - r * 0.2 + gl, y - r * 0.88]], { lw: 9, ink: 'rgba(255,255,255,0.85)' });
  return [x, y];
}
export function tickMark(g, x, y, s, p = 1) {
  const k = clamp(p);
  if (k > 0) line(g, [[x, y], [x + s * 0.42 * Math.min(1, k * 2), y + s * 0.42 * Math.min(1, k * 2)]], { lw: Math.max(8, s * 0.13), ink: '#4e9440' });
  if (k > 0.5) line(g, [[x + s * 0.42, y + s * 0.42], [x + s * 0.42 + s * 0.95 * (k - 0.5) * 2, y + s * 0.42 - s * 0.95 * (k - 0.5) * 2]], { lw: Math.max(8, s * 0.13), ink: '#4e9440' });
}


// ---------- electrical era assets (Tesla pilot scale test, reusable) ----------
// 12 new families: tesla/edison/westinghouse characters (chara.js), tesla_coil,
// electric_arc, electrical_lab, induction_motor, rotating_field,
// smiljan_village_storm, patent_document, current_diagram, power_grid.

export function electricalLab(g, lt, o = {}) {
  const wall = o.wall || '#2e3448', wall2 = o.wall2 || '#23283a';
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, wall); gr.addColorStop(0.72, wall2); gr.addColorStop(1, '#171a26');
  g.fillStyle = gr; g.fillRect(-220, -220, W + 440, H + 440);
  // tall arched windows with night-blue glass and moving reflections
  for (const wx of [205, 1510]) {
    shape(g, (c) => { c.moveTo(wx - 150, 690); c.lineTo(wx - 150, 245); c.quadraticCurveTo(wx, 105, wx + 150, 245); c.lineTo(wx + 150, 690); c.closePath(); },
      { fill: '#16263f', lw: 9, inner: (c) => {
        c.fillStyle = 'rgba(130,190,255,0.13)'; c.fillRect(wx - 150, 120, 300, 570);
        line(c, [[wx, 150], [wx, 690]], { lw: 7, ink: '#111827' });
        for (const yy of [330, 510]) line(c, [[wx - 150, yy], [wx + 150, yy]], { lw: 7, ink: '#111827' });
        const gl = ((lt * 0.11 + wx * 0.001) % 1) * 360 - 180;
        line(c, [[wx - 110 + gl, 650], [wx + 10 + gl, 210]], { lw: 18, ink: 'rgba(190,225,255,0.16)' });
      } });
  }
  // brick/panel seams + shelves with bottles, books, insulators
  for (let y = 120; y < 760; y += 92) line(g, [[-100, y], [2020, y]], { lw: 3, ink: 'rgba(255,255,255,0.055)' });
  for (const [sx, sy, sw] of [[500, 300, 520], [905, 300, 500]]) {
    rect(g, sx - sw / 2, sy, sw, 24, { fill: '#5a3d27', lw: 6, r: 5 });
    const r = rng(sx);
    for (let i = 0; i < 9; i++) {
      const bx = sx - sw / 2 + 42 + i * (sw - 84) / 8, bh = 62 + r() * 58;
      if (i % 3 === 2) rect(g, bx - 17, sy - bh, 34, bh, { fill: ['#7a3b35', '#31556e', '#6e5a2f'][i % 3], lw: 4, r: 4 });
      else {
        rect(g, bx - 20, sy - bh, 40, bh, { fill: ['#7fb7a5', '#c9a86a', '#8fb6d9'][i % 3], lw: 4, r: 9 });
        rect(g, bx - 8, sy - bh - 22, 16, 24, { fill: '#e8dcc0', lw: 3, r: 3 });
        ellipse(g, bx, sy - bh * 0.45, 11, 17, { fill: 'rgba(255,255,255,0.35)', lw: 0 });
      }
    }
  }
  // hanging period bulbs, gentle flicker; cables sag across the room
  for (const [bx, by, seed] of [[430, 205, 1], [960, 165, 2], [1490, 205, 3]]) {
    tube(g, [[bx - 260, 40], [bx, by - 70], [bx + 260, 40]], 7, '#11131c', 3);
    line(g, [[bx, by - 70], [bx, by - 28]], { lw: 7, ink: '#11131c' });
    periodBulb(g, bx, by + 28, 58, lt, { seed, glow: 0.55 + Math.sin(lt * 7 + seed) * 0.08 });
  }
  // floor boards + rug shadow
  rect(g, -220, 842, W + 440, 470, { fill: o.floor || '#4a3424', lw: 0, r: 0 });
  for (let x = -120; x < 2100; x += 185) line(g, [[x, 842], [x - 70, 1120]], { lw: 4, ink: 'rgba(20,12,8,0.55)' });
  line(g, [[-220, 842], [2140, 842]], { lw: 8, ink: OUT });
  ellipse(g, 960, 975, 760, 92, { fill: 'rgba(20,16,28,0.34)', lw: 0 });
  // drifting dust in electric light
  for (let i = 0; i < 34; i++) {
    const r = rng(700 + i), x = (r() * W + lt * (8 + r() * 15)) % W, y = 150 + r() * 650 + Math.sin(lt + i) * 18;
    circ(g, x, y, 2.6 + r() * 3.4, { fill: 'rgba(210,235,255,0.5)', lw: 0 });
  }
}

export function periodBulb(g, x, y, s, lt, o = {}) {
  const on = o.on !== false, flick = on ? 0.9 + Math.sin(lt * 13 + (o.seed || 0) * 2.1) * 0.07 : 0;
  if (on) {
    const gr = g.createRadialGradient(x, y, 4, x, y, s * 2.5);
    gr.addColorStop(0, `rgba(255,214,120,${0.5 * flick * (o.glow ?? 1)})`); gr.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = gr; g.fillRect(x - s * 2.7, y - s * 2.7, s * 5.4, s * 5.4);
  }
  rect(g, x - s * 0.22, y - s * 1.05, s * 0.44, s * 0.34, { fill: '#8a6a3a', lw: 4, r: 4 });
  blob(g, [[x - s * 0.28, y - s * 0.72], [x - s * 0.72, y - s * 0.1], [x - s * 0.48, y + s * 0.72], [x, y + s * 0.92], [x + s * 0.48, y + s * 0.72], [x + s * 0.72, y - s * 0.1], [x + s * 0.28, y - s * 0.72]],
    { fill: on ? 'rgba(255,232,165,0.92)' : 'rgba(210,225,235,0.72)', lw: 5 });
  line(g, [[x - s * 0.2, y - s * 0.62], [x - s * 0.12, y + s * 0.18], [x, y - s * 0.05], [x + s * 0.12, y + s * 0.18], [x + s * 0.2, y - s * 0.62]],
    { lw: Math.max(3, s * 0.07), ink: on ? '#e07b24' : '#7a6a55' });
}

export function laboratoryBench(g, x, y, w, lt, o = {}) {
  const h = o.h ?? 190;
  shadow(g, x, y + 12, w * 0.52);
  rect(g, x - w / 2, y - h, w, 34, { fill: '#7a5230', lw: 7, r: 8 });
  rect(g, x - w / 2 + 18, y - h + 34, w - 36, h - 58, { fill: '#4e3826', lw: 6, r: 6 });
  for (const dx of [-w / 2 + 55, w / 2 - 55]) rect(g, x + dx - 18, y - 42, 36, 48, { fill: '#33241a', lw: 5, r: 4 });
  for (let i = 0; i < 3; i++) {
    const dx = x - w * 0.3 + i * w * 0.3;
    rect(g, dx - w * 0.11, y - h + 58, w * 0.22, 58, { fill: '#65452c', lw: 4, r: 5 });
    circ(g, dx, y - h + 87, 8, { fill: '#d3a24e', lw: 3 });
  }
  // gauges, knife switch, cable coils and small bottles on the bench
  for (const [dx, seed] of [[-w * 0.36, 1], [-w * 0.2, 2]]) {
    circ(g, x + dx, y - h - 52, 42, { fill: '#f4ead2', lw: 6 });
    for (let i = 0; i < 7; i++) { const a = Math.PI * 0.75 + i * Math.PI * 0.25; line(g, [[x + dx + Math.cos(a) * 29, y - h - 52 + Math.sin(a) * 29], [x + dx + Math.cos(a) * 36, y - h - 52 + Math.sin(a) * 36]], { lw: 3, ink: '#5a4a38' }); }
    const na = -0.7 + Math.sin(lt * 2.2 + seed) * 0.55;
    line(g, [[x + dx, y - h - 52], [x + dx + Math.cos(na) * 31, y - h - 52 + Math.sin(na) * 31]], { lw: 5, ink: '#c93b32' });
    circ(g, x + dx, y - h - 52, 6, { fill: OUT, lw: 2 });
    rect(g, x + dx - 28, y - h - 14, 56, 16, { fill: '#33241a', lw: 4, r: 3 });
  }
  rect(g, x + w * 0.18, y - h - 18, 150, 20, { fill: '#33241a', lw: 4, r: 4 });
  tube(g, [[x + w * 0.18 + 18, y - h - 18], [x + w * 0.18 + 92, y - h - 78 - Math.sin(lt * 1.4) * 5]], 13, '#b87333', 4);
  circ(g, x + w * 0.18 + 98, y - h - 82 - Math.sin(lt * 1.4) * 5, 17, { fill: '#8a5a37', lw: 4 });
  for (let i = 0; i < 3; i++) ellipse(g, x + w * 0.38, y - h - 12 - i * 13, 62 - i * 8, 15, { fill: null, lw: 7, ink: '#22242e' });
  tube(g, [[x - w * 0.44, y - h + 8], [x - w * 0.2, y - h + 44], [x + w * 0.08, y - h + 12], [x + w * 0.42, y - h + 48]], 8, '#191b24', 3);
}

export function teslaCoil(g, x, baseY, s, lt, o = {}) {
  const on = o.on !== false, pulse = on ? 0.82 + Math.sin(lt * 17) * 0.12 : 0.25;
  shadow(g, x, baseY + 10, s * 0.62);
  // wooden base cabinet + brass terminals
  rect(g, x - s * 0.52, baseY - s * 0.34, s * 1.04, s * 0.34, { fill: '#5a3d27', lw: 7, r: 10 });
  rect(g, x - s * 0.42, baseY - s * 0.27, s * 0.84, s * 0.19, { fill: '#3d2a1d', lw: 5, r: 7 });
  for (const dx of [-0.34, 0.34]) { circ(g, x + dx * s, baseY - s * 0.18, s * 0.055, { fill: '#d3a24e', lw: 4 }); }
  // primary cone: thick copper turns
  for (let i = 0; i < 6; i++) {
    const yy = baseY - s * (0.38 + i * 0.075), ww = s * (0.48 - i * 0.045);
    ellipse(g, x, yy, ww, s * 0.055, { fill: null, lw: Math.max(6, s * 0.035), ink: i % 2 ? '#a85f2c' : '#c47a3a' });
  }
  // secondary cylinder with fine windings
  rect(g, x - s * 0.2, baseY - s * 1.48, s * 0.4, s * 0.78, { fill: '#2c3550', lw: 7, r: 12 });
  for (let i = 0; i < 17; i++) {
    const yy = baseY - s * 1.43 + i * s * 0.043;
    line(g, [[x - s * 0.2, yy], [x + s * 0.2, yy + s * 0.018]], { lw: Math.max(3, s * 0.018), ink: i % 2 ? '#d99a55' : '#8a5527' });
  }
  rect(g, x - s * 0.16, baseY - s * 1.46, s * 0.09, s * 0.72, { fill: 'rgba(255,255,255,0.16)', lw: 0, r: 8 });
  // insulator + toroid top load
  polyS(g, [[x - s * 0.09, baseY - s * 1.48], [x + s * 0.09, baseY - s * 1.48], [x + s * 0.05, baseY - s * 1.66], [x - s * 0.05, baseY - s * 1.66]], { fill: '#e8e2d2', lw: 5 });
  ellipse(g, x, baseY - s * 1.78, s * 0.46, s * 0.17, { fill: '#b9c4cc', lw: 7, inner: (c) => {
    ellipse(c, x - s * 0.12, baseY - s * 1.84, s * 0.24, s * 0.06, { fill: 'rgba(255,255,255,0.55)', lw: 0 });
    ellipse(c, x, baseY - s * 1.78, s * 0.18, s * 0.055, { fill: '#77838c', lw: 4 });
  } });
  if (on) {
    const gr = g.createRadialGradient(x, baseY - s * 1.78, 8, x, baseY - s * 1.78, s * 1.25);
    gr.addColorStop(0, `rgba(150,220,255,${0.34 * pulse})`); gr.addColorStop(1, 'rgba(150,220,255,0)');
    g.fillStyle = gr; g.fillRect(x - s * 1.3, baseY - s * 3.05, s * 2.6, s * 2.6);
  }
  return { toroid: [x, baseY - s * 1.78], topY: baseY - s * 1.95 };
}

export function branchingSparks(g, x, y, lt, o = {}) {
  const reach = o.reach ?? 430, branches = o.branches ?? 7, alphaK = o.alpha ?? 1;
  const frame = Math.floor(lt * (o.fps ?? 11));
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let b = 0; b < branches; b++) {
    const r = rng(9100 + frame * 37 + b * 101);
    const baseAng = (o.angle ?? -Math.PI / 2) + (b - (branches - 1) / 2) * (o.spread ?? 0.34) + (r() - 0.5) * 0.22;
    let px = x, py = y, ang = baseAng;
    const pts = [[px, py]], steps = 7;
    for (let i = 0; i < steps; i++) {
      const len = reach / steps * (0.72 + r() * 0.55);
      ang += (r() - 0.5) * 0.62;
      px += Math.cos(ang) * len; py += Math.sin(ang) * len;
      pts.push([px, py]);
      if (i > 1 && r() < 0.55) {
        const ba = ang + (r() < 0.5 ? -1 : 1) * (0.55 + r() * 0.5);
        const bp = [[px, py], [px + Math.cos(ba) * reach * 0.16, py + Math.sin(ba) * reach * 0.16],
                    [px + Math.cos(ba + (r() - 0.5)) * reach * 0.3, py + Math.sin(ba + (r() - 0.5)) * reach * 0.3]];
        line(g, bp, { lw: 7, ink: `rgba(105,190,255,${0.42 * alphaK})` });
        line(g, bp, { lw: 2.6, ink: `rgba(240,252,255,${0.9 * alphaK})` });
      }
    }
    line(g, pts, { lw: 13, ink: `rgba(70,150,255,${0.34 * alphaK})` });
    line(g, pts, { lw: 6, ink: `rgba(150,220,255,${0.78 * alphaK})` });
    line(g, pts, { lw: 2.4, ink: `rgba(255,255,255,${0.96 * alphaK})` });
  }
  circ(g, x, y, 24 + Math.sin(lt * 31) * 5, { fill: `rgba(220,245,255,${0.85 * alphaK})`, lw: 0 });
  g.restore();
}

export function electricSpark(g, x, y, s, lt, o = {}) {
  branchingSparks(g, x, y, lt, { reach: s, branches: o.branches ?? 5, spread: 0.55, alpha: o.alpha ?? 0.9, angle: o.angle ?? -Math.PI / 2 });
}

export function lightningBoltIcon(g, x, y, s, o = {}) {
  const k = o.pop === undefined ? 1 : o.pop;
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(o.rot || 0);
  polyS(g, [[-0.12 * s, -0.62 * s], [0.3 * s, -0.62 * s], [0.08 * s, -0.12 * s], [0.38 * s, -0.12 * s], [-0.28 * s, 0.66 * s], [-0.05 * s, 0.08 * s], [-0.4 * s, 0.08 * s]],
    { fill: o.color || '#ffd34d', lw: Math.max(5, s * 0.045) });
  g.restore();
}

export function wizardLightningIcon(g, x, y, s, lt, o = {}) {
  const a = o.alpha ?? 1;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s / 300, s / 300);
  // flat storybook wizard: pointed hat, robe, beard; bolt clearly in icon hand
  polyS(g, [[-62, 150], [-42, -20], [42, -20], [68, 150]], { fill: '#4a3a7a', lw: 8 });
  circ(g, 0, -48, 48, { fill: '#ffd9b3', lw: 7 });
  blob(g, [[-42, -28], [42, -28], [28, 78], [0, 105], [-28, 78]], { fill: '#e8e2d2', lw: 6 });
  polyS(g, [[-78, -78], [78, -78], [28, -205], [-8, -132]], { fill: '#33265e', lw: 8 });
  ellipse(g, 0, -78, 88, 20, { fill: '#241a45', lw: 7 });
  for (const [sx, sy] of [[-34, -112], [22, -142], [42, -92]]) circ(g, sx, sy, 7, { fill: '#ffd34d', lw: 2 });
  tube(g, [[38, 18], [92, -28]], 24, '#4a3a7a', 6);
  circ(g, 96, -32, 17, { fill: '#ffd9b3', lw: 5 });
  lightningBoltIcon(g, 128, -72, 150, { rot: 0.12 });
  g.restore();
}

export function stormCloud(g, x, y, s, lt, o = {}) {
  const drift = Math.sin(lt * 0.7 + (o.seed || 0)) * s * 0.04;
  g.save(); g.translate(x + drift, y);
  for (const [dx, dy, rr, col] of [[-0.55, 0.08, 0.42, '#39415a'], [-0.18, -0.16, 0.55, '#46506e'], [0.28, -0.1, 0.5, '#39415a'], [0.62, 0.1, 0.38, '#2f3750']])
    blob(g, [[(dx - rr) * s, (dy + rr * 0.45) * s], [(dx - rr * 0.7) * s, (dy - rr * 0.65) * s], [dx * s, (dy - rr) * s], [(dx + rr * 0.75) * s, (dy - rr * 0.55) * s], [(dx + rr) * s, (dy + rr * 0.45) * s]],
      { fill: col, lw: 6 });
  // rain streaks
  const r = rng(410 + (o.seed || 0));
  for (let i = 0; i < 34; i++) {
    const rx = (r() - 0.5) * s * 1.9, ry = s * 0.38 + ((r() + lt * 0.75) % 1) * s * 0.85;
    line(g, [[rx, ry], [rx - s * 0.055, ry + s * 0.16]], { lw: 4, ink: 'rgba(170,215,255,0.72)' });
  }
  if (o.lightning !== false && Math.sin(lt * 2.7 + (o.seed || 0)) > 0.72)
    lightningBoltIcon(g, s * 0.34, s * 0.72, s * 0.62, { color: '#fff2a8' });
  g.restore();
}

export function smiljanHouse(g, cx, groundY, s, lt, o = {}) {
  shadow(g, cx, groundY + 8, s * 0.72);
  // small stone parish house, warm window; explicitly not a castle/mansion
  rect(g, cx - s * 0.58, groundY - s * 0.72, s * 1.16, s * 0.72, { fill: '#d8cbb2', lw: 8, r: 8 });
  const r = rng(1856);
  for (let i = 0; i < 34; i++) {
    const x = cx - s * 0.52 + r() * s * 1.04, y = groundY - s * 0.66 + r() * s * 0.58;
    ellipse(g, x, y, s * (0.045 + r() * 0.035), s * 0.028, { fill: 'rgba(150,132,105,0.35)', lw: 2 });
  }
  polyS(g, [[cx - s * 0.72, groundY - s * 0.7], [cx, groundY - s * 1.18], [cx + s * 0.72, groundY - s * 0.7]], { fill: '#6e4a35', lw: 8 });
  for (let i = 0; i < 7; i++) line(g, [[cx - s * 0.62 + i * s * 0.2, groundY - s * 0.73], [cx - s * 0.2 + i * s * 0.07, groundY - s * 1.1]], { lw: 4, ink: 'rgba(40,24,16,0.45)' });
  rect(g, cx + s * 0.34, groundY - s * 1.18, s * 0.16, s * 0.34, { fill: '#8a6a55', lw: 6, r: 4 });
  for (let i = 0; i < 4; i++) {
    const ph = (lt * 0.18 + i * 0.25) % 1;
    circ(g, cx + s * 0.42 + Math.sin(lt + i) * 12 + ph * 55, groundY - s * 1.24 - ph * s * 0.42, s * (0.045 + ph * 0.07), { fill: 'rgba(225,230,238,0.55)', lw: 0 });
  }
  // door + warm windows
  rect(g, cx - s * 0.13, groundY - s * 0.48, s * 0.26, s * 0.48, { fill: '#5a3d27', lw: 7, r: 18 });
  circ(g, cx + s * 0.07, groundY - s * 0.25, s * 0.025, { fill: '#d3a24e', lw: 3 });
  for (const dx of [-0.38, 0.38]) {
    const flick = 0.82 + Math.sin(lt * 9 + dx * 10) * 0.1;
    rect(g, cx + dx * s - s * 0.13, groundY - s * 0.58, s * 0.26, s * 0.3, { fill: `rgba(255,205,105,${flick})`, lw: 7, r: 8 });
    line(g, [[cx + dx * s, groundY - s * 0.58], [cx + dx * s, groundY - s * 0.28]], { lw: 5, ink: '#5a3d27' });
    line(g, [[cx + dx * s - s * 0.13, groundY - s * 0.43], [cx + dx * s + s * 0.13, groundY - s * 0.43]], { lw: 5, ink: '#5a3d27' });
  }
  // fence + bare tree
  for (let i = 0; i < 7; i++) rect(g, cx - s * 1.05 + i * s * 0.16, groundY - s * 0.24, s * 0.055, s * 0.24, { fill: '#6e4a2f', lw: 4, r: 3 });
  line(g, [[cx - s * 1.08, groundY - s * 0.16], [cx - s * 0.12, groundY - s * 0.16]], { lw: 7, ink: '#6e4a2f' });
  tube(g, [[cx + s * 0.92, groundY], [cx + s * 0.88, groundY - s * 0.62], [cx + s * 1.02, groundY - s * 0.92]], s * 0.055, '#4a3424', 5);
  tube(g, [[cx + s * 0.9, groundY - s * 0.62], [cx + s * 0.68, groundY - s * 0.9]], s * 0.032, '#4a3424', 4);
  tube(g, [[cx + s * 0.94, groundY - s * 0.74], [cx + s * 1.2, groundY - s * 1.0]], s * 0.03, '#4a3424', 4);
}

export function inductionMotor(g, x, baseY, s, lt, o = {}) {
  const cy = baseY - s * 0.62, speed = o.speed ?? 2.6, ang = lt * speed + (o.phase || 0);
  shadow(g, x, baseY + 8, s * 0.62);
  // feet/base + terminal box
  rect(g, x - s * 0.58, baseY - s * 0.14, s * 1.16, s * 0.14, { fill: '#333a48', lw: 7, r: 8 });
  for (const dx of [-0.42, 0.42]) polyS(g, [[x + dx * s - s * 0.13, baseY - s * 0.12], [x + dx * s + s * 0.13, baseY - s * 0.12], [x + dx * s + s * 0.07, cy + s * 0.34], [x + dx * s - s * 0.07, cy + s * 0.34]], { fill: '#465064', lw: 6 });
  rect(g, x + s * 0.34, cy - s * 0.62, s * 0.34, s * 0.24, { fill: '#26324d', lw: 6, r: 8 });
  circ(g, x + s * 0.51, cy - s * 0.5, s * 0.045, { fill: '#d3a24e', lw: 3 });
  // stator housing and copper coils
  circ(g, x, cy, s * 0.56, { fill: '#53627c', lw: 8 });
  circ(g, x, cy, s * 0.47, { fill: '#2c3550', lw: 6 });
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, cx = x + Math.cos(a) * s * 0.405, cyy = cy + Math.sin(a) * s * 0.405;
    g.save(); g.translate(cx, cyy); g.rotate(a + Math.PI / 2);
    rect(g, -s * 0.075, -s * 0.045, s * 0.15, s * 0.09, { fill: i % 2 ? '#c47a3a' : '#d99a55', lw: 4, r: 8 });
    line(g, [[-s * 0.045, -s * 0.045], [-s * 0.045, s * 0.045]], { lw: 3, ink: '#7a451f' });
    line(g, [[s * 0.045, -s * 0.045], [s * 0.045, s * 0.045]], { lw: 3, ink: '#7a451f' });
    g.restore();
  }
  // rotor: laminated disc, bars and shaft; rotation is the narrative action
  circ(g, x, cy, s * 0.31, { fill: '#c8d0d8', lw: 7 });
  for (let i = 0; i < 8; i++) {
    const a = ang + i * Math.PI / 4;
    line(g, [[x + Math.cos(a) * s * 0.1, cy + Math.sin(a) * s * 0.1], [x + Math.cos(a) * s * 0.285, cy + Math.sin(a) * s * 0.285]], { lw: Math.max(5, s * 0.035), ink: '#7a8794' });
    circ(g, x + Math.cos(a) * s * 0.24, cy + Math.sin(a) * s * 0.24, s * 0.035, { fill: '#d3a24e', lw: 3 });
  }
  circ(g, x, cy, s * 0.11, { fill: '#8f9aa6', lw: 6 });
  circ(g, x, cy, s * 0.045, { fill: '#39424e', lw: 4 });
  line(g, [[x + Math.cos(ang) * s * 0.11, cy + Math.sin(ang) * s * 0.11], [x + Math.cos(ang) * s * 0.2, cy + Math.sin(ang) * s * 0.2]], { lw: 7, ink: '#c93b32' });
  if (o.belt) {
    tube(g, [[x + s * 0.28, cy - s * 0.12], [x + s * 0.95, cy - s * 0.2]], s * 0.045, '#2b211c', 4);
    tube(g, [[x + s * 0.28, cy + s * 0.16], [x + s * 0.95, cy + s * 0.24]], s * 0.045, '#2b211c', 4);
  }
  return { center: [x, cy], angle: ang };
}

export function thoughtBubbleMachine(g, x, y, s, lt, o = {}) {
  const k = o.pop === undefined ? 1 : o.pop;
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y);
  for (const [dx, dy, rr] of [[-0.42, 0.18, 0.16], [-0.58, 0.42, 0.1], [-0.7, 0.62, 0.065]])
    circ(g, x + dx * s, y + dy * s, rr * s, { fill: 'rgba(253,246,224,0.96)', lw: 6 });
  blob(g, [[x - s * 0.62, y + s * 0.28], [x - s * 0.72, y - s * 0.22], [x - s * 0.34, y - s * 0.58], [x + s * 0.18, y - s * 0.66], [x + s * 0.62, y - s * 0.34], [x + s * 0.7, y + s * 0.18], [x + s * 0.34, y + s * 0.48], [x - s * 0.22, y + s * 0.5]],
    { fill: 'rgba(253,246,224,0.97)', lw: 7 });
  inductionMotor(g, x + s * 0.02, y + s * 0.42, s * 0.72, lt, { speed: o.speed ?? 3.1 });
  if (o.improve > 0) {
    const a = -0.8 + o.improve * 0.5;
    circ(g, x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.34, s * 0.075 * o.improve, { fill: '#ffd34d', lw: 4 });
    line(g, [[x + s * 0.34, y - s * 0.42], [x + s * 0.5, y - s * 0.24]], { lw: 7, ink: '#4e9440' });
  }
  g.restore();
}

export function rotatingMagneticField(g, x, y, r, lt, o = {}) {
  const a0 = lt * (o.speed ?? 1.9);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const a = a0 + i * Math.PI / 2;
    const pts = [];
    for (let j = 0; j <= 12; j++) { const aa = a + j / 12 * Math.PI * 0.62; pts.push([x + Math.cos(aa) * r, y + Math.sin(aa) * r]); }
    line(g, pts, { lw: 15, ink: 'rgba(90,180,255,0.28)' });
    line(g, pts, { lw: 7, ink: i % 2 ? 'rgba(255,190,90,0.92)' : 'rgba(150,220,255,0.95)' });
    const ea = a + Math.PI * 0.62, ex = x + Math.cos(ea) * r, ey = y + Math.sin(ea) * r;
    g.save(); g.translate(ex, ey); g.rotate(ea + Math.PI / 2);
    polyS(g, [[0, -24], [17, 14], [-17, 14]], { fill: i % 2 ? '#ffb84d' : '#9fdcff', lw: 4 });
    g.restore();
    circ(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 17, { fill: i % 2 ? '#c93b32' : '#3e64a3', lw: 4 });
    text(g, i % 2 ? 'S' : 'N', x + Math.cos(a) * r, y + Math.sin(a) * r + 2, { size: 25, font: FONT_THUMB, weight: 900, color: '#ffffff' });
  }
  g.restore();
}

export function patentPaper(g, x, y, s, lt, o = {}) {
  const k = o.pop === undefined ? 1 : o.pop;
  g.save(); g.translate(x, y); g.rotate(o.rot || -0.04); g.scale(k, k);
  rect(g, -s * 0.42, -s * 0.58, s * 0.84, s * 1.16, { fill: '#f7ecd2', lw: 7, r: 10 });
  text(g, 'PATENT', 0, -s * 0.42, { size: s * 0.13, font: FONT_THUMB, weight: 900, color: '#392a21' });
  text(g, o.year || '1888', 0, -s * 0.27, { size: s * 0.15, font: FONT_THUMB, weight: 900, color: '#c93b32' });
  circ(g, 0, s * 0.08, s * 0.27, { fill: null, lw: 6, ink: '#53627c' });
  circ(g, 0, s * 0.08, s * 0.16, { fill: null, lw: 5, ink: '#c47a3a' });
  for (let i = 0; i < 8; i++) { const a = lt * 1.8 + i * Math.PI / 4; line(g, [[Math.cos(a) * s * 0.05, s * 0.08 + Math.sin(a) * s * 0.05], [Math.cos(a) * s * 0.15, s * 0.08 + Math.sin(a) * s * 0.15]], { lw: 5, ink: '#7a8794' }); }
  for (let i = 0; i < 3; i++) line(g, [[-s * 0.3, s * (0.42 + i * 0.09)], [s * (0.18 - i * 0.05), s * (0.42 + i * 0.09)]], { lw: 5, ink: 'rgba(80,65,50,0.65)' });
  circ(g, s * 0.27, s * 0.43, s * 0.09, { fill: '#c93b32', lw: 4 });
  text(g, 'AC', s * 0.27, s * 0.45, { size: s * 0.075, font: FONT_THUMB, weight: 900, color: '#ffffff' });
  g.restore();
}

export function dcOneWayArrow(g, x, y, w, lt, o = {}) {
  const p = o.progress ?? ((lt * 0.55) % 1);
  line(g, [[x - w / 2, y], [x + w / 2, y]], { lw: 13, ink: '#2b211c' });
  line(g, [[x - w / 2, y], [x + w / 2, y]], { lw: 6, ink: '#ffd34d' });
  for (let i = 0; i < 3; i++) {
    const ax = x - w / 2 + ((p + i / 3) % 1) * w;
    polyS(g, [[ax + 34, y], [ax - 18, y - 24], [ax - 18, y + 24]], { fill: '#ff9f43', lw: 5 });
  }
  text(g, 'DC', x, y - 58, { size: 58, font: FONT_THUMB, weight: 900, color: '#ffffff', stroke: 10, strokeColor: OUT });
}

export function acReversingWave(g, x, y, w, lt, o = {}) {
  const amp = o.amp ?? 72, phase = lt * (o.speed ?? 4.2);
  const pts = [];
  for (let i = 0; i <= 72; i++) { const xx = x - w / 2 + i / 72 * w; pts.push([xx, y + Math.sin(i / 72 * Math.PI * 4 - phase) * amp]); }
  line(g, [[x - w / 2, y], [x + w / 2, y]], { lw: 5, ink: 'rgba(255,255,255,0.45)', dash: [14, 12] });
  line(g, pts, { lw: 17, ink: 'rgba(70,150,255,0.35)' });
  line(g, pts, { lw: 8, ink: '#9fdcff' });
  const dir = Math.sin(phase) >= 0 ? 1 : -1;
  for (const dx of [-0.28, 0.28]) {
    const ax = x + dx * w;
    polyS(g, [[ax + dir * 42, y - amp - 42], [ax - dir * 22, y - amp - 66], [ax - dir * 22, y - amp - 18]], { fill: '#ffd34d', lw: 5 });
  }
  text(g, 'AC', x, y - amp - 92, { size: 62, font: FONT_THUMB, weight: 900, color: '#ffffff', stroke: 10, strokeColor: OUT });
}

export function currentSystemBoards(g, x, y, w, h, lt, o = {}) {
  const bw = w * 0.44;
  for (const side of [-1, 1]) {
    const cx = x + side * w * 0.27, isAC = side > 0;
    rect(g, cx - bw / 2, y - h / 2, bw, h, { fill: isAC ? '#20344d' : '#4d3320', lw: 8, r: 18 });
    rect(g, cx - bw / 2 + 18, y - h / 2 + 18, bw - 36, h - 36, { fill: isAC ? '#16263f' : '#38251a', lw: 4, r: 12 });
    text(g, isAC ? 'AC SYSTEM' : 'DC SYSTEM', cx, y - h / 2 + 62, { size: 48, font: FONT_THUMB, weight: 900, color: '#ffffff' });
    if (isAC) acReversingWave(g, cx, y + 18, bw * 0.76, lt, { amp: 54 });
    else dcOneWayArrow(g, cx, y + 18, bw * 0.76, lt);
    // little houses / motor icons at board bottom
    for (let i = 0; i < 3; i++) {
      const hx = cx - bw * 0.28 + i * bw * 0.28, hy = y + h / 2 - 58;
      rect(g, hx - 34, hy - 34, 68, 48, { fill: '#e8dcc0', lw: 4, r: 4 });
      polyS(g, [[hx - 44, hy - 32], [hx, hy - 68], [hx + 44, hy - 32]], { fill: isAC ? '#3e64a3' : '#8a5a37', lw: 4 });
      rect(g, hx - 11, hy - 20, 22, 24, { fill: '#ffd34d', lw: 3, r: 3 });
    }
  }
  text(g, 'VS', x, y + 8, { size: 76, font: FONT_THUMB, weight: 900, color: '#ffd34d', stroke: 13, strokeColor: OUT });
}

export function transformer(g, x, baseY, s, lt, o = {}) {
  shadow(g, x, baseY + 8, s * 0.55);
  rect(g, x - s * 0.42, baseY - s * 0.72, s * 0.84, s * 0.72, { fill: '#465064', lw: 7, r: 18 });
  for (let i = 0; i < 5; i++) line(g, [[x - s * 0.34 + i * s * 0.17, baseY - s * 0.62], [x - s * 0.34 + i * s * 0.17, baseY - s * 0.12]], { lw: 7, ink: '#2c3444' });
  for (const dx of [-0.24, 0, 0.24]) {
    rect(g, x + dx * s - s * 0.055, baseY - s * 1.02, s * 0.11, s * 0.32, { fill: '#e8e2d2', lw: 5, r: 8 });
    circ(g, x + dx * s, baseY - s * 1.06, s * 0.065, { fill: '#d3a24e', lw: 4 });
    if (o.spark) electricSpark(g, x + dx * s, baseY - s * 1.12, s * 0.28, lt + dx, { branches: 3, alpha: 0.55 });
  }
  text(g, o.label || '', x, baseY - s * 0.36, { size: s * 0.16, font: FONT_THUMB, weight: 900, color: '#ffffff' });
}

export function powerLinesHouses(g, x, y, w, lt, o = {}) {
  // poles + sagging wires with travelling AC pulses, period houses below
  const poles = o.poles ?? 4;
  for (let i = 0; i < poles; i++) {
    const px = x - w / 2 + i * w / (poles - 1), py = y + Math.sin(i * 1.7) * 18;
    line(g, [[px, py + 260], [px, py - 120]], { lw: 17, ink: '#4a3424' });
    line(g, [[px - 82, py - 96], [px + 82, py - 96]], { lw: 13, ink: '#4a3424' });
    for (const dx of [-62, 0, 62]) circ(g, px + dx, py - 108, 11, { fill: '#e8e2d2', lw: 3 });
    if (i < poles - 1) {
      const nx = x - w / 2 + (i + 1) * w / (poles - 1), ny = y + Math.sin((i + 1) * 1.7) * 18;
      for (const dx of [-62, 0, 62]) {
        const pts = [];
        for (let j = 0; j <= 16; j++) { const k = j / 16; pts.push([px + dx + (nx - px) * k, py - 108 + (ny - py) * k + Math.sin(k * Math.PI) * 42]); }
        line(g, pts, { lw: 6, ink: '#171a26' });
        const pk = (lt * 0.32 + i * 0.23 + (dx + 62) * 0.001) % 1;
        circ(g, px + dx + (nx - px) * pk, py - 108 + (ny - py) * pk + Math.sin(pk * Math.PI) * 42, 10, { fill: '#9fdcff', lw: 3 });
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const hx = x - w * 0.42 + i * w * 0.21, hy = y + 330, hs = 0.82 + (i % 2) * 0.16;
    rect(g, hx - 78 * hs, hy - 92 * hs, 156 * hs, 92 * hs, { fill: ['#e8dcc0', '#d9c8ae', '#e2d2ba'][i % 3], lw: 6, r: 6 });
    polyS(g, [[hx - 96 * hs, hy - 90 * hs], [hx, hy - 158 * hs], [hx + 96 * hs, hy - 90 * hs]], { fill: '#6e4a35', lw: 6 });
    rect(g, hx - 16 * hs, hy - 58 * hs, 32 * hs, 58 * hs, { fill: '#5a3d27', lw: 4, r: 5 });
    for (const dx of [-46, 46]) rect(g, hx + dx * hs - 17 * hs, hy - 72 * hs, 34 * hs, 34 * hs, { fill: '#ffd34d', lw: 4, r: 4 });
  }
}

export function distantPowerStation(g, x, baseY, s, lt, o = {}) {
  shadow(g, x, baseY + 6, s * 0.8);
  rect(g, x - s * 0.72, baseY - s * 0.52, s * 1.44, s * 0.52, { fill: '#6e5546', lw: 7, r: 8 });
  polyS(g, [[x - s * 0.82, baseY - s * 0.5], [x, baseY - s * 0.82], [x + s * 0.82, baseY - s * 0.5]], { fill: '#4a3424', lw: 7 });
  for (const dx of [-0.42, 0.34]) {
    rect(g, x + dx * s - s * 0.11, baseY - s * 1.28, s * 0.22, s * 0.62, { fill: '#8a6a55', lw: 6, r: 5 });
    for (let i = 0; i < 3; i++) {
      const ph = (lt * 0.16 + i * 0.33 + dx) % 1;
      circ(g, x + dx * s + ph * s * 0.34, baseY - s * 1.34 - ph * s * 0.42, s * (0.07 + ph * 0.09), { fill: 'rgba(225,230,238,0.55)', lw: 0 });
    }
  }
  for (let i = 0; i < 5; i++) rect(g, x - s * 0.58 + i * s * 0.27, baseY - s * 0.38, s * 0.16, s * 0.22, { fill: '#ffd34d', lw: 4, r: 4 });
  text(g, 'POWER STATION', x, baseY - s * 0.62, { size: s * 0.11, font: FONT_THUMB, weight: 900, color: '#ffffff', stroke: 7, strokeColor: OUT });
}

// ---------- Era Lincoln / USA 19c (pilot scale 24/12/2026) ----------
// Identity locks: young Lincoln clean-shaven; president chinstrap beard with
// bare upper lip + stovepipe hat; no assassination/gore; stylized split map,
// no Confederate flag close-up, no modern 50-state map.

export function stovepipeHat(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  ellipse(g, 0, 0, s * 0.62, s * 0.11, { fill: '#17171c', lw: 6 });
  shape(g, (c) => { c.moveTo(-s * 0.38, 0); c.lineTo(-s * 0.34, -s * 0.78);
    c.quadraticCurveTo(0, -s * 0.86, s * 0.34, -s * 0.78); c.lineTo(s * 0.38, 0);
    c.quadraticCurveTo(0, s * 0.08, -s * 0.38, 0); c.closePath(); },
    { fill: '#1d1d24', lw: 6, inner: (c) => { c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fillRect(-s * 0.26, -s * 0.8, s * 0.11, s * 0.78);
      rect(c, -s * 0.37, -s * 0.17, s * 0.74, s * 0.1, { fill: '#0f0f13', lw: 0, r: 2 }); } });
  g.restore();
}

export function marbleStatue(g, cx, baseY, s, lt, o = {}) {
  const grey = '#b9bcc2', dark = '#8f939c', lite = '#d6d9de';
  shadow(g, cx, baseY + 8, s * 0.62);
  rect(g, cx - s * 0.52, baseY - s * 0.16, s * 1.04, s * 0.16, { fill: dark, lw: 7, r: 8 });
  rect(g, cx - s * 0.44, baseY - s * 0.3, s * 0.88, s * 0.15, { fill: grey, lw: 7, r: 8 });
  // great chair
  rect(g, cx - s * 0.42, baseY - s * 1.28, s * 0.84, s * 1.0, { fill: dark, lw: 7, r: 14 });
  rect(g, cx - s * 0.34, baseY - s * 1.2, s * 0.68, s * 0.84, { fill: grey, lw: 5, r: 10 });
  for (const d of [-1, 1]) rect(g, cx + d * s * 0.44 - s * 0.07, baseY - s * 0.78, s * 0.14, s * 0.5, { fill: dark, lw: 6, r: 8 });
  // seated figure: legs, torso, arms on chair arms, head + chinstrap beard, all stone
  for (const d of [-1, 1]) {
    tube(g, [[cx + d * s * 0.14, baseY - s * 0.52], [cx + d * s * 0.2, baseY - s * 0.34], [cx + d * s * 0.2, baseY - s * 0.3]], s * 0.11, grey, 6);
    tube(g, [[cx + d * s * 0.24, baseY - s * 0.92], [cx + d * s * 0.42, baseY - s * 0.76]], s * 0.09, grey, 6);
    circ(g, cx + d * s * 0.44, baseY - s * 0.74, s * 0.055, { fill: lite, lw: 5 });
  }
  blob(g, [[cx - s * 0.22, baseY - s * 0.42], [cx - s * 0.26, baseY - s * 1.0], [cx, baseY - s * 1.1],
           [cx + s * 0.26, baseY - s * 1.0], [cx + s * 0.22, baseY - s * 0.42]], { fill: grey, lw: 7 });
  polyS(g, [[cx - s * 0.1, baseY - s * 1.08], [cx + s * 0.1, baseY - s * 1.08], [cx, baseY - s * 0.78]], { fill: lite, lw: 4 });
  circ(g, cx, baseY - s * 1.32, s * 0.26, { fill: lite, lw: 7 });
  blob(g, [[cx - s * 0.2, baseY - s * 1.38], [cx - s * 0.12, baseY - s * 1.54], [cx + s * 0.14, baseY - s * 1.52],
           [cx + s * 0.2, baseY - s * 1.36], [cx + s * 0.08, baseY - s * 1.44], [cx - s * 0.08, baseY - s * 1.44]], { fill: dark, lw: 5 });
  blob(g, [[cx - s * 0.16, baseY - s * 1.22], [cx - s * 0.15, baseY - s * 1.06], [cx, baseY - s * 1.02],
           [cx + s * 0.15, baseY - s * 1.06], [cx + s * 0.16, baseY - s * 1.22], [cx + s * 0.07, baseY - s * 1.14],
           [cx - s * 0.07, baseY - s * 1.14]], { fill: dark, lw: 5 });
  for (const d of [-1, 1]) line(g, [[cx + d * s * 0.11, baseY - s * 1.32], [cx + d * s * 0.04, baseY - s * 1.32]], { lw: 5, ink: dark });
  if (o.crack) {
    const p = o.crack;
    line(g, [[cx - s * 0.3, baseY - s * 1.24], [cx - s * 0.16, baseY - s * (1.24 - 0.3 * p)],
             [cx - s * 0.24, baseY - s * (1.24 - 0.55 * p)]], { lw: 5, ink: '#ffd34d' });
  }
}

export function logCabin(g, cx, groundY, s, lt, o = {}) {
  shadow(g, cx, groundY + 8, s * 0.95);
  const w = s * 1.7, h = s * 0.86, x = cx - w / 2, y = groundY - h;
  // split-rail fence
  for (const fx of [cx - s * 1.45, cx + s * 1.05]) {
    for (let i = 0; i < 3; i++) line(g, [[fx, groundY - 18 - i * 34], [fx + s * 0.62, groundY - 34 - i * 34]], { lw: 13, ink: '#7a5230' });
    line(g, [[fx + 14, groundY], [fx + 30, groundY - 118]], { lw: 12, ink: '#5a3d27' });
    line(g, [[fx + s * 0.5, groundY], [fx + s * 0.44, groundY - 118]], { lw: 12, ink: '#5a3d27' });
  }
  // log walls with protruding ends
  for (let i = 0; i < 7; i++) {
    const ly = y + i * h / 7;
    rect(g, x - 18, ly, w + 36, h / 7 + 4, { fill: i % 2 ? '#8a5a37' : '#96683f', lw: 5, r: 12 });
    circ(g, x - 20, ly + h / 14, 13, { fill: '#c9a86a', lw: 4 });
    circ(g, x + w + 20, ly + h / 14, 13, { fill: '#c9a86a', lw: 4 });
  }
  // roof + chimney with drifting smoke
  polyS(g, [[x - s * 0.22, y + 8], [cx, y - s * 0.52], [x + w + s * 0.22, y + 8]], { fill: '#5a3d27', lw: 8 });
  for (let i = 0; i < 5; i++) line(g, [[x - s * 0.1 + i * s * 0.36, y - s * 0.02 - Math.abs(i - 2) * -s * 0.0],
    [cx + (i - 2) * s * 0.12, y - s * 0.46]], { lw: 4, ink: 'rgba(240,220,190,0.35)' });
  rect(g, cx + s * 0.48, y - s * 0.62, s * 0.2, s * 0.42, { fill: '#8a6a55', lw: 6, r: 5 });
  for (let i = 0; i < 3; i++) {
    const ph = (lt * 0.14 + i * 0.33) % 1;
    circ(g, cx + s * 0.58 + ph * s * 0.3 + Math.sin(lt + i) * 6, y - s * 0.68 - ph * s * 0.4,
      s * (0.05 + ph * 0.07), { fill: 'rgba(235,238,242,0.6)', lw: 0 });
  }
  // door + warm window
  rect(g, cx - s * 0.16, groundY - s * 0.58, s * 0.32, s * 0.58, { fill: '#4a3424', lw: 7, r: 8 });
  circ(g, cx + s * 0.09, groundY - s * 0.3, 7, { fill: '#d3a24e', lw: 3 });
  const flick = 0.85 + Math.sin(lt * 9) * 0.15;
  rect(g, cx - s * 0.62, groundY - s * 0.66, s * 0.3, s * 0.3, { fill: `rgba(255,${Math.round(190 * flick)},80,1)`, lw: 7, r: 6 });
  line(g, [[cx - s * 0.47, groundY - s * 0.66], [cx - s * 0.47, groundY - s * 0.36]], { lw: 6, ink: OUT });
  line(g, [[cx - s * 0.62, groundY - s * 0.51], [cx - s * 0.32, groundY - s * 0.51]], { lw: 6, ink: OUT });
  rect(g, cx + s * 0.36, groundY - s * 0.66, s * 0.3, s * 0.3, { fill: '#2c3a55', lw: 7, r: 6 });
  line(g, [[cx + s * 0.51, groundY - s * 0.66], [cx + s * 0.51, groundY - s * 0.36]], { lw: 6, ink: OUT });
}

export function courthouse(g, cx, groundY, s, lt, o = {}) {
  shadow(g, cx, groundY + 8, s * 0.95);
  const w = s * 1.55, h = s * 0.92, x = cx - w / 2, y = groundY - h;
  rect(g, x, y + s * 0.24, w, h - s * 0.24, { fill: o.wall || '#e8dcc0', lw: 8, r: 8 });
  polyS(g, [[x - s * 0.14, y + s * 0.28], [cx, y - s * 0.24], [x + w + s * 0.14, y + s * 0.28]], { fill: '#6e4a35', lw: 8 });
  circ(g, cx, y + s * 0.08, s * 0.09, { fill: '#fdf6e0', lw: 5 });
  line(g, [[cx, y + s * 0.08], [cx, y - s * 0.0]], { lw: 5, ink: OUT });
  line(g, [[cx, y + s * 0.08], [cx + s * 0.05, y + s * 0.12]], { lw: 5, ink: OUT });
  for (let i = 0; i < 4; i++) {
    const px = x + s * 0.22 + i * s * 0.37;
    rect(g, px, y + s * 0.34, s * 0.13, h - s * 0.4, { fill: '#fdf6e0', lw: 6, r: 6 });
    rect(g, px - 6, y + s * 0.3, s * 0.13 + 12, 16, { fill: '#d9c8ae', lw: 5, r: 4 });
  }
  rect(g, cx - s * 0.15, groundY - s * 0.5, s * 0.3, s * 0.5, { fill: '#4a3424', lw: 7, r: 8 });
  for (const d of [-1, 1]) rect(g, cx + d * s * 0.52 - s * 0.1, groundY - s * 0.62, s * 0.2, s * 0.3,
    { fill: '#ffd34d', lw: 6, r: 5 });
  rect(g, cx - s * 0.62, groundY - 14, s * 1.24, 16, { fill: '#c9b896', lw: 5, r: 5 });
  if (o.flag !== false) unionFlag(g, cx + s * 0.62, y - s * 0.34, s * 0.42, lt, { pole: s * 0.5 });
}

export function judgeBench(g, cx, baseY, w, lt) {
  shadow(g, cx, baseY + 6, w * 0.55);
  rect(g, cx - w / 2, baseY - w * 0.34, w, w * 0.34, { fill: '#6e4525', lw: 8, r: 10 });
  rect(g, cx - w / 2 - 16, baseY - w * 0.4, w + 32, w * 0.09, { fill: '#8a5a37', lw: 7, r: 8 });
  for (let i = 0; i < 4; i++) rect(g, cx - w * 0.42 + i * w * 0.24, baseY - w * 0.28, w * 0.16, w * 0.2,
    { fill: '#5a3d27', lw: 5, r: 6 });
  circ(g, cx, baseY - w * 0.17, w * 0.055, { fill: '#d3a24e', lw: 4 });
}

export function gavel(g, x, y, s, rot = -0.5) {
  g.save(); g.translate(x, y); g.rotate(rot);
  tube(g, [[0, 0], [s * 0.55, s * 0.34]], s * 0.09, '#8a5a37', 5);
  rect(g, -s * 0.3, -s * 0.16, s * 0.6, s * 0.32, { fill: '#6e4525', lw: 6, r: s * 0.08 });
  rect(g, -s * 0.06, -s * 0.17, s * 0.12, s * 0.34, { fill: '#d3a24e', lw: 4, r: 3 });
  g.restore();
  ellipse(g, x - s * 0.1, y + s * 0.42, s * 0.34, s * 0.09, { fill: '#5a3d27', lw: 5 });
}

export function ballotBox(g, x, baseY, s, lt, o = {}) {
  shadow(g, x, baseY + 6, s * 0.55);
  rect(g, x - s * 0.42, baseY - s * 0.72, s * 0.84, s * 0.72, { fill: '#8a5a37', lw: 8, r: 10 });
  rect(g, x - s * 0.48, baseY - s * 0.84, s * 0.96, s * 0.16, { fill: '#6e4525', lw: 7, r: 8 });
  rect(g, x - s * 0.2, baseY - s * 0.8, s * 0.4, 12, { fill: '#2a1c12', lw: 3, r: 5 });
  rect(g, x - s * 0.3, baseY - s * 0.52, s * 0.6, s * 0.3, { fill: '#fdf6e0', lw: 5, r: 6 });
  if (!o.cleanBase) text(g, 'VOTE', x, baseY - s * 0.37, { size: s * 0.17, font: FONT_THUMB, weight: 900, color: '#392a21' });
  const drop = o.drop ?? 0;
  if (drop > 0 && drop < 1) {
    const py = baseY - s * 1.35 + drop * s * 0.55;
    g.save(); g.translate(x + Math.sin(drop * 9) * 8, py); g.rotate(Math.sin(drop * 7) * 0.18);
    rect(g, -s * 0.17, -s * 0.22, s * 0.34, s * 0.44, { fill: '#ffffff', lw: 5, r: 5 });
    line(g, [[-s * 0.1, -s * 0.08], [s * 0.1, -s * 0.08]], { lw: 4, ink: '#8a7a66' });
    line(g, [[-s * 0.1, s * 0.04], [s * 0.06, s * 0.04]], { lw: 4, ink: '#8a7a66' });
    g.restore();
  }
}

export function campaignPoster(g, x, y, s, lt, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.03);
  rect(g, -s * 0.42, -s * 0.58, s * 0.84, s * 1.16, { fill: '#fdf6e0', lw: 7, r: 8 });
  rect(g, -s * 0.42, -s * 0.58, s * 0.84, s * 0.2, { fill: '#26324d', lw: 5, r: 6 });
  text(g, 'LINCOLN', 0, -s * 0.47, { size: s * 0.17, font: FONT_THUMB, weight: 900, color: '#ffffff' });
  circ(g, 0, -s * 0.08, s * 0.2, { fill: '#ffd9b3', lw: 6 });
  blob(g, [[-s * 0.19, -s * 0.16], [-s * 0.1, -s * 0.3], [s * 0.14, -s * 0.28], [s * 0.19, -s * 0.14],
           [s * 0.06, -s * 0.2], [-s * 0.08, -s * 0.2]], { fill: '#26221f', lw: 4 });
  blob(g, [[-s * 0.24, s * 0.34], [-s * 0.2, s * 0.1], [s * 0.2, s * 0.1], [s * 0.24, s * 0.34]], { fill: '#33302e', lw: 5 });
  text(g, '1860', 0, s * 0.47, { size: s * 0.2, font: FONT_THUMB, weight: 900, color: '#c93b32' });
  g.restore();
}

export function usCapitol(g, cx, groundY, s, lt, o = {}) {
  shadow(g, cx, groundY + 8, s * 1.25);
  const w = s * 2.3, x = cx - w / 2;
  rect(g, x, groundY - s * 0.52, w, s * 0.52, { fill: '#e8e2d2', lw: 8, r: 8 });
  rect(g, x - 18, groundY - s * 0.62, w + 36, s * 0.12, { fill: '#d9d2c0', lw: 7, r: 6 });
  for (let i = 0; i < 11; i++) {
    const px = x + s * 0.16 + i * s * 0.2;
    if (Math.abs(px - cx) < s * 0.3) continue;
    rect(g, px, groundY - s * 0.48, s * 0.09, s * 0.44, { fill: '#fdf6e0', lw: 4, r: 4 });
    rect(g, px + s * 0.02, groundY - s * 0.4, s * 0.05, s * 0.16, { fill: '#ffd34d', lw: 3, r: 3 });
  }
  rect(g, cx - s * 0.34, groundY - s * 0.78, s * 0.68, s * 0.78, { fill: '#efe9da', lw: 8, r: 8 });
  for (let i = 0; i < 4; i++) rect(g, cx - s * 0.27 + i * s * 0.16, groundY - s * 0.72, s * 0.08, s * 0.68,
    { fill: '#ffffff', lw: 4, r: 4 });
  // dome
  shape(g, (c) => { c.moveTo(cx - s * 0.42, groundY - s * 0.78);
    c.bezierCurveTo(cx - s * 0.44, groundY - s * 1.3, cx - s * 0.18, groundY - s * 1.52, cx, groundY - s * 1.56);
    c.bezierCurveTo(cx + s * 0.18, groundY - s * 1.52, cx + s * 0.44, groundY - s * 1.3, cx + s * 0.42, groundY - s * 0.78);
    c.closePath(); }, { fill: '#b9c4c9', lw: 8, inner: (c) => {
      for (const d of [-0.26, -0.13, 0, 0.13, 0.26])
        line(c, [[cx + d * s, groundY - s * 0.8], [cx + d * s * 0.45, groundY - s * 1.48]], { lw: 4, ink: 'rgba(70,85,95,0.55)' });
    } });
  rect(g, cx - s * 0.13, groundY - s * 1.72, s * 0.26, s * 0.18, { fill: '#e8e2d2', lw: 6, r: 5 });
  tube(g, [[cx, groundY - s * 1.72], [cx, groundY - s * 1.94]], 9, '#8f939c', 4);
  circ(g, cx, groundY - s * 1.98, s * 0.045, { fill: '#d3a24e', lw: 4 });
  rect(g, cx - s * 0.7, groundY - 16, s * 1.4, 18, { fill: '#c9b896', lw: 5, r: 5 });
}

export function unionFlag(g, x, y, s, lt, o = {}) {
  const pole = o.pole ?? s * 1.5;
  line(g, [[x, y + pole], [x, y - s * 0.1]], { lw: 11, ink: '#5a3d27' });
  circ(g, x, y - s * 0.14, 10, { fill: '#d3a24e', lw: 4 });
  const w = s * 1.35, h = s * 0.72, wave = (px) => Math.sin(lt * 4.2 + px * 0.012) * s * 0.045 * (px / w);
  for (let i = 0; i < 7; i++) {
    const pts = [];
    for (let j = 0; j <= 8; j++) { const px = j / 8 * w; pts.push([x + px, y + i * h / 7 + wave(px)]); }
    for (let j = 8; j >= 0; j--) { const px = j / 8 * w; pts.push([x + px, y + (i + 1) * h / 7 + wave(px)]); }
    polyS(g, pts, { fill: i % 2 ? '#ffffff' : '#b03a3a', lw: 3.5 });
  }
  const cw = w * 0.42, ch = h * 4 / 7, pts = [];
  for (let j = 0; j <= 6; j++) { const px = j / 6 * cw; pts.push([x + px, y + wave(px)]); }
  for (let j = 6; j >= 0; j--) { const px = j / 6 * cw; pts.push([x + px, y + ch + wave(px)]); }
  polyS(g, pts, { fill: '#26324d', lw: 4 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const px = cw * (0.14 + c * 0.24);
    circ(g, x + px, y + ch * (0.2 + r * 0.3) + wave(px), s * 0.028, { fill: '#ffffff', lw: 0 });
  }
}

// Stylized 1861 split map. o: {secede:0..1 grey south slide, goldSouth:0..1,
// border:true hatched border band, joined:0..1 crack seals, labels:bool}
export function usMapSplit(g, cx, cy, w, lt, o = {}) {
  const h = w * 0.58, x0 = cx - w / 2, y0 = cy - h / 2;
  const P = (fx, fy) => [x0 + fx * w, y0 + fy * h];
  const outline = [P(0.02,0.3),P(0.06,0.12),P(0.16,0.06),P(0.3,0.1),P(0.42,0.04),P(0.55,0.12),
    P(0.66,0.05),P(0.76,0.14),P(0.84,0.08),P(0.92,0.16),P(0.97,0.1),P(0.99,0.24),P(0.94,0.34),
    P(0.96,0.46),P(0.9,0.58),P(0.86,0.78),P(0.82,0.96),P(0.78,0.8),P(0.72,0.72),P(0.62,0.78),
    P(0.54,0.92),P(0.46,0.8),P(0.36,0.84),P(0.3,0.72),P(0.2,0.76),P(0.14,0.62),P(0.05,0.55),P(0.02,0.42)];
  const slide = (o.secede ?? 0) * w * 0.035;
  g.save();
  shape(g, (c) => { c.moveTo(outline[0][0], outline[0][1]);
    for (const p of outline.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); },
    { fill: o.north || '#3e64a3', lw: 8 });
  g.beginPath(); g.moveTo(outline[0][0], outline[0][1]);
  for (const p of outline.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath(); g.clip();
  // south (rebellious) region
  const southCol = o.goldSouth ? '#d3a24e' : '#7d7a72';
  g.save(); g.translate(slide, slide * 0.5);
  polyS(g, [P(0.3,0.58),P(0.46,0.52),P(0.62,0.56),P(0.76,0.5),P(0.9,0.58),P(0.86,0.78),P(0.82,0.96),
            P(0.78,0.8),P(0.72,0.72),P(0.62,0.78),P(0.54,0.92),P(0.46,0.8),P(0.36,0.84),P(0.3,0.72)],
    { fill: southCol, lw: 6 });
  g.restore();
  // border band
  if (o.border) {
    polyS(g, [P(0.34,0.44),P(0.52,0.4),P(0.7,0.42),P(0.84,0.4),P(0.9,0.5),P(0.76,0.52),
              P(0.62,0.58),P(0.46,0.54),P(0.34,0.58)], { fill: '#4a4238', lw: 5 });
    g.save(); g.strokeStyle = 'rgba(255,211,77,0.75)'; g.lineWidth = 5;
    for (let i = 0; i < 9; i++) { const bx = x0 + w * (0.38 + i * 0.055);
      g.beginPath(); g.moveTo(bx, y0 + h * 0.58); g.lineTo(bx + w * 0.03, y0 + h * 0.42); g.stroke(); }
    g.restore();
  }
  // state lines
  g.strokeStyle = 'rgba(253,246,224,0.5)'; g.lineWidth = 3.5;
  for (const fx of [0.2,0.34,0.48,0.62,0.76,0.88]) {
    g.beginPath(); g.moveTo(x0 + fx * w, y0); g.lineTo(x0 + (fx - 0.03) * w, y0 + h); g.stroke(); }
  for (const fy of [0.3,0.52,0.72]) {
    g.beginPath(); g.moveTo(x0, y0 + fy * h); g.lineTo(x0 + w, y0 + (fy - 0.04) * h); g.stroke(); }
  g.restore();
  // crack / gold seam
  const crack = o.crack ?? (o.secede ?? 0);
  if (crack > 0) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const fx = 0.3 + i * 0.06;
      pts.push(P(fx, 0.56 - Math.sin(i * 1.7) * 0.035 + (i % 2 ? 0.02 : -0.02))); }
    const n = Math.max(2, Math.round(pts.length * crack));
    line(g, pts.slice(0, n), { lw: o.joined ? 9 : 7, ink: o.joined ? '#ffd34d' : '#2a1c12' });
  }
  if (o.labels) {
    text(g, 'UNION', cx - w * 0.3, cy - h * 0.24, { size: w * 0.052, font: FONT_THUMB, weight: 900,
      color: '#ffffff', stroke: 7, strokeColor: OUT });
    text(g, 'CONFEDERACY', cx + w * 0.2, cy + h * 0.3, { size: w * 0.042, font: FONT_THUMB, weight: 900,
      color: '#ffffff', stroke: 7, strokeColor: OUT });
  }
  return { x0, y0, w, h };
}

export function cannon(g, x, baseY, s, lt, o = {}) {
  shadow(g, x, baseY + 6, s * 0.7);
  for (const d of [-0.28, 0.3]) {
    circ(g, x + d * s, baseY - s * 0.22, s * 0.22, { fill: '#8a5a37', lw: 7 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4;
      line(g, [[x + d * s - Math.cos(a) * s * 0.19, baseY - s * 0.22 - Math.sin(a) * s * 0.19],
               [x + d * s + Math.cos(a) * s * 0.19, baseY - s * 0.22 + Math.sin(a) * s * 0.19]], { lw: 6, ink: '#5a3d27' }); }
    circ(g, x + d * s, baseY - s * 0.22, s * 0.06, { fill: '#d3a24e', lw: 4 });
  }
  g.save(); g.translate(x, baseY - s * 0.42); g.rotate(o.angle ?? -0.16);
  rect(g, -s * 0.55, -s * 0.11, s * 1.15, s * 0.22, { fill: '#3a3f47', lw: 7, r: s * 0.09 });
  rect(g, s * 0.48, -s * 0.15, s * 0.16, s * 0.3, { fill: '#2c3038', lw: 6, r: 5 });
  circ(g, -s * 0.58, 0, s * 0.1, { fill: '#2c3038', lw: 6 });
  g.restore();
  if (o.smoke) for (let i = 0; i < 4; i++) {
    const ph = (lt * 0.22 + i * 0.25) % 1;
    circ(g, x + s * 0.72 + ph * s * 0.55, baseY - s * 0.62 - ph * s * 0.34,
      s * (0.09 + ph * 0.13), { fill: `rgba(225,230,238,${0.65 * (1 - ph)})`, lw: 0 });
  }
}

export function documentPaper(g, x, y, s, lt, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  const w = s * 0.78, h = s * 1.05;
  rect(g, -w / 2, -h / 2, w, h, { fill: o.fill || '#fdf6e0', lw: 7, r: 10 });
  rect(g, -w / 2, -h / 2, w, s * 0.2, { fill: o.band || '#26324d', lw: 5, r: 8 });
  const title = o.title ?? 'DOCUMENT';
  const tsize = Math.min(s * 0.11, (w * 0.92) / Math.max(6, title.length * 0.62));
  if (title) text(g, title, 0, -h / 2 + s * 0.105, { size: tsize, font: FONT_THUMB, weight: 900, color: '#ffffff' });
  const n = o.lines ?? 5, shown = o.lineProgress ?? 1;
  for (let i = 0; i < n; i++) {
    const p = clamp(shown * n - i); if (p <= 0) continue;
    line(g, [[-w * 0.38, -h * 0.28 + i * s * 0.13],
             [-w * 0.38 + w * 0.76 * p * (1 - (i % 3) * 0.16), -h * 0.28 + i * s * 0.13]],
      { lw: 6, ink: 'rgba(70,58,44,0.75)' });
  }
  if (o.seal) {
    circ(g, w * 0.3, h * 0.36, s * 0.11, { fill: '#c93b32', lw: 5 });
    if (!o.cleanBase) text(g, '★', w * 0.3, h * 0.365, { size: s * 0.12, font: FONT_THUMB, weight: 900, color: '#ffd34d' });
  }
  if (o.signature) {
    const p = clamp(o.signature);
    const pts = [];
    for (let i = 0; i <= 24; i++) { const k = i / 24 * p;
      pts.push([-w * 0.36 + k * w * 0.55, h * 0.36 + Math.sin(k * 17) * s * 0.035 - k * s * 0.02]); }
    line(g, pts, { lw: 6, ink: '#26324d' });
  }
  g.restore();
}
export const emancipationProclamation = (g, x, y, s, lt, o = {}) =>
  documentPaper(g, x, y, s, lt, { title: 'EMANCIPATION', band: '#26324d', seal: true, ...o });
export const thirteenthAmendment = (g, x, y, s, lt, o = {}) =>
  documentPaper(g, x, y, s, lt, { title: 'XIII AMENDMENT', band: '#4e7a3a', seal: true, ...o });
export const speechPaper = (g, x, y, s, lt, o = {}) =>
  documentPaper(g, x, y, s, lt, { title: o.title || 'GETTYSBURG', band: '#6e4a35', lines: o.lines ?? 4, ...o });

export function brokenChain(g, cx, cy, w, lt, o = {}) {
  const open = o.open ?? 0, n = o.links ?? 7, lw = Math.max(7, w * 0.02);
  for (let i = 0; i < n; i++) {
    const fx = i / (n - 1), x = cx - w / 2 + fx * w;
    const isMid = i === Math.floor(n / 2);
    const gap = isMid ? open * w * 0.09 : (i > n / 2 ? open * w * 0.05 : -open * w * 0.02);
    const rot = (i % 2 ? 0.5 : -0.12) + (isMid ? open * 1.15 : 0);
    const y = cy + Math.sin(lt * 2.2 + i * 1.3) * 5 - (isMid ? open * w * 0.05 : 0);
    g.save(); g.translate(x + gap, y); g.rotate(rot);
    g.lineWidth = lw; g.strokeStyle = o.closed && i > n / 2 ? '#4a4238' : '#5a6068';
    g.beginPath(); g.ellipse(0, 0, w * 0.075, w * 0.045, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = lw * 0.45; g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.beginPath(); g.ellipse(-w * 0.02, -w * 0.018, w * 0.045, w * 0.024, 0, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
    g.restore();
  }
  if (open > 0.55) {
    const k = clamp((open - 0.55) / 0.45);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + lt * 0.7;
      line(g, [[cx + Math.cos(a) * w * 0.05, cy - w * 0.04 + Math.sin(a) * w * 0.05],
               [cx + Math.cos(a) * w * (0.05 + 0.05 * k), cy - w * 0.04 + Math.sin(a) * w * (0.05 + 0.05 * k)]],
        { lw: 6, ink: '#ffd34d' }); }
  }
}

export function gettysburgCemetery(g, lt, o = {}) {
  sky(g, o.top || '#8fb6d9', '#cfdde8', '#f2e6c8');
  circ(g, 300, 150, 56, { fill: '#ffe9a3', lw: 5 });
  clouds(g, lt, 'rgba(255,250,240,0.85)');
  blob(g, [[-200, 640], [400, 560], [1000, 625], [1600, 555], [2120, 635], [2120, 1080], [-200, 1080]],
    { fill: '#7ba05c', lw: 5 });
  rect(g, -200, 800, W + 400, 480, { fill: '#648a4a', lw: 0, r: 0 });
  // distant trees
  for (const [tx, ts] of [[180, 1], [420, 0.8], [1560, 0.9], [1800, 1.1]]) {
    tube(g, [[tx, 700], [tx + 8, 560]], 26 * ts, '#5a3d27', 5);
    for (const [dx, dy, r] of [[-70, -40, 78], [0, -95, 92], [72, -38, 76]])
      circ(g, tx + dx * ts + Math.sin(lt * 1.4 + tx) * 4, 560 + dy * ts, r * ts, { fill: '#4e7a3a', lw: 6 });
  }
  // rows of small white markers, perspective
  for (let row = 0; row < 4; row++) {
    const y = 700 + row * 78, sc = 0.55 + row * 0.24, n = 9 - row;
    for (let i = 0; i < n; i++) {
      const x = 240 + i * (1440 / Math.max(1, n - 1)) + (row % 2) * 46;
      if (o.clearCenter && Math.abs(x - 960) < 300 && row > 1) continue;
      rect(g, x - 20 * sc, y - 58 * sc, 40 * sc, 58 * sc, { fill: '#f4f1e8', lw: 4.5, r: 14 * sc });
      line(g, [[x - 12 * sc, y - 34 * sc], [x + 12 * sc, y - 34 * sc]], { lw: 3.5, ink: 'rgba(90,90,90,0.55)' });
    }
  }
  // low fence foreground
  for (let i = 0; i < 12; i++) rect(g, 60 + i * 165, 972, 16, 92, { fill: '#4a3424', lw: 4, r: 4 });
  line(g, [[-40, 1006], [1960, 986]], { lw: 12, ink: '#5a3d27' });
  line(g, [[-40, 1050], [1960, 1030]], { lw: 12, ink: '#5a3d27' });
}
