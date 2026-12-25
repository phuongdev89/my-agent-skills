// Golden-example code reference — ba polish v2 + trigger/beat đúng hợp đồng.
// Đây là trích đoạn có chú thích để Agent học cách code, không phải project
// one-click. Asset dùng chung ở kit/packs/danhnhan/assets.js; preset ở chara.js.
import { clamp, ease, lerp, registerShot, text } from '/engine/core.js';
import { rect, ellipse, circ, line, sign, vignette, FONT_THUMB } from '/packs/danhnhan/ink.js';
import {
  triggerTime, personV2, gardenBg, appleTree, farmhouse, woodRoom, deskRoom,
  deskAndNotebook, notebookLines, clericalCollarTabs, joinedHandsBehind,
  bigLabelSafe, magnifier, tickMark, shadow, headBox, collarTopY, fallingApple,
} from '/packs/danhnhan/assets.js';

// Polish 1 + 2: cổ áo mục sư dưới cằm; tay bà ngoại chạm vai, lớp sau đầu.
registerShot('polish-collar-hand', { draw(g, lt, info) {
  const tGrand = triggerTime(info, 'grandmother'); // thiếu trigger = throw, không fallback
  gardenBg(g, lt);
  farmhouse(g, 430, 905, 500, lt, { snow: false, doorOpen: 0.15, lit: false });
  appleTree(g, 1740, 945, 560, lt);
  const clergy = { x: 1420, feetY: 968, h: 660 };
  shadow(g, clergy.x, clergy.feetY, 180);
  personV2(g, clergy.x, clergy.feetY, clergy.h,
    { preset: 'clergyman', pose: 'present', face: 'calm', look: -0.55, gesture: true }, lt, 10);
  // collar_top_y = feetY - 0.58h = 585.2; chin_y = 578.6. Tab trắng nằm dưới cằm.
  clericalCollarTabs(g, clergy.x, clergy.feetY, clergy.h);

  const grandma = { x: 505, feetY: 968, h: 615 };
  const kid = { x: 760, feetY: 968, h: 560, side: -1 };
  shadow(g, grandma.x, grandma.feetY, 165); shadow(g, kid.x, kid.feetY, 130);
  personV2(g, grandma.x, grandma.feetY, grandma.h,
    { preset: 'grandmother', pose: 'present', face: 'sad', look: 0.65, gesture: lt >= tGrand }, lt, 12);
  // Vẽ tay nối TRƯỚC đứa trẻ, endpoint = shoulder_anchor (676, 666),
  // ngoài head_box mở rộng; đầu bé vẽ sau che điểm chạm vai.
  joinedHandsBehind(g, [grandma.x + 92, 760], kid);
  personV2(g, kid.x, kid.feetY, kid.h,
    { preset: 'kidHero', kid: true, pose: 'stand', face: 'sad', look: -0.5 }, lt, 11);
  sign(g, 'AGE THREE', 900, 190, { size: 48, p: clamp(lt / 0.4), tail: null });
  vignette(g, 0.15);
}});

// Polish 3: kính lúp không đè GRUDGES; CHECK EVERYTHING trong top_label_zone.
registerShot('polish-magnifier-label', { draw(g, lt, info) {
  const tCheck = triggerTime(info, 'check');
  deskRoom(g, lt);
  const kid = { x: 960, feetY: 968, h: 760 };
  shadow(g, kid.x, 880, 180);
  personV2(g, kid.x, kid.feetY, kid.h,
    { preset: 'kidHero', kid: true, pose: lt < tCheck ? 'point' : 'present',
      face: 'determined', look: 0, gesture: lt >= tCheck }, lt, 14);
  const { nx, ny } = deskAndNotebook(g, lt);
  // Header trang sách: khai text box tương ứng trong shots layout để validator kiểm.
  const grudgesBox = { id: 'GRUDGES', x_min: nx + 85, x_max: nx + 255, y_min: ny - 148, y_max: ny - 110 };
  text(g, 'LISTS', nx - 165, ny - 120, { size: 31, font: FONT_THUMB, weight: 900, color: '#5a4a7a' });
  text(g, 'GRUDGES', nx + 165, ny - 120, { size: 29, font: FONT_THUMB, weight: 900, color: '#a33b3b' });
  notebookLines(g, nx, ny, lt, -10, 4, { side: -1, tick: true });
  notebookLines(g, nx, ny, lt, -10, 4, { side: 1, cross: true, ink: 'rgba(120,45,45,0.9)' });
  // Chữ header vẽ bằng sign/text của cảnh thật; ở đây giữ vùng chữ trống rõ ràng
  // và magnifierSafeCenter đẩy kính xuống dưới grudgesBox + clearance 18px.
  magnifier(g, nx + 170, ny - 86, 72, lt, { textBoxes: [grudgesBox], clearance: 18 });
  if (lt >= tCheck) tickMark(g, nx - 78, ny - 92, 150, clamp((lt - tCheck) / 0.6));
  // head_top_y = 968 - 0.97*760 = 230.8. bigLabelSafe ép đáy label cao hơn
  // đỉnh đầu >=24px, nên CHECK EVERYTHING không sát tóc.
  bigLabelSafe(g, 'TRUST NO ONE', 960, 78, 64, lt, 0, '#ffffff', kid);
  if (lt >= tCheck) bigLabelSafe(g, 'CHECK EVERYTHING', 960, 162, 72, lt, tCheck, '#ffd34d', kid);
  vignette(g, 0.22);
}});

// Beat mẫu: táo rơi có trọng lực đúng trigger, label đúng từ, idle khuếch đại.
registerShot('polish-trigger-beat', { draw(g, lt, info) {
  const tFell = triggerTime(info, 'fell');
  const tBonk = triggerTime(info, 'bonk');
  gardenBg(g, lt);
  appleTree(g, 1440, 972, 760, lt, { skip: [1005, 300] });
  personV2(g, 740, 972, 650,
    { preset: 'newtonYoung', pose: lt < tBonk ? 'think' : 'shrug',
      face: lt < tBonk ? 'determined' : 'smug', look: 0.7, gesture: lt >= tBonk }, lt, 1);
  fallingApple(g, 1005, 308, 972, 46, lt, tFell, 0.72);
  if (lt >= tBonk) bigLabelSafe(g, 'NO BONK', 960, 150, 104, lt, tBonk, '#ffffff',
    { feetY: 972, h: 650 });
  vignette(g, 0.16);
}});
