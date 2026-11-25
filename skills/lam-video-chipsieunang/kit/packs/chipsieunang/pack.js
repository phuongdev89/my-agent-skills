// pack.js — bo phong cach "chipsieunang": What If tieng Viet doi thuong cam xuc kieu kenh Chip Sieu Nang:
// nguoi que dau cau 2.5D (do khoi, cham bong, vien kinh + vien cam), toc dung soi, hoodie cam, xoa phong rat sau, tong phim am,
// phu de karaoke IN HOA (chu dang doc mau cam), watermark ten kenh vang goc trai duoi, giay ke dong cho canh giai thich.
// config.json: "pack": "chipsieunang", "style": "phim", "captions": true, "channel": "TEN KENH"
import { E, STYLES } from '/engine/core.js';
import './templates.js';
import './gsb.js';
import './chip.js';
import './vn.js';
import { karaoke, watermark } from './ink.js';
export * from './ink.js';
export * from './nguoi.js';
export * from './sets.js';
export * from './templates.js';
export * from './gsb.js';
export * from './chip.js';
export { thumb, thumbText, thumbTag, sparkle } from './thumb.js';
export { img, E, registerShot } from '/engine/core.js';

function css(href) { return new Promise((r) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = r; l.onerror = r; document.head.appendChild(l); }); }
export async function init(E) {
  await Promise.all(['be-vietnam-pro/700.css', 'be-vietnam-pro/800.css', 'baloo-2/800.css', 'patrick-hand/400.css', 'anton/400.css'].map((f) => css('/node_modules/@fontsource/' + f)));
  await Promise.all([document.fonts.load('400 40px "Anton"', 'THẤY ĐƯỢC TƯƠNG LAI Ộ Ữ'), document.fonts.load('800 40px "Baloo 2"', 'NẾU BẠN ĐỨNG HÌNH'), document.fonts.load('700 40px "Be Vietnam Pro"', 'Chuyện này là thật'), document.fonts.load('800 40px "Be Vietnam Pro"', 'Chuyện này là thật')]);
  // chinh mau rieng: pastel sang, toi goc nhe, hat rat nhe
  STYLES.phim = { name: 'Phim am (mac dinh chipsieunang)', tint: null, grade: { lift: [22, 16, 12], gain: [255, 238, 214], contrast: 1.02, sat: 0.9, vignette: 0.46, grain: 0.05 } };
  STYLES.dem = { name: 'Dem xanh', tint: null, grade: { lift: [10, 12, 22], gain: [226, 232, 250], contrast: 1.05, sat: 0.92, vignette: 0.5, grain: 0.05 } };
  if (!E.cfg.style || E.cfg.style === 'dusk' || E.cfg.style === 'toi') E.cfg.style = 'phim';
  if (E.cfg.captions === undefined) E.cfg.captions = true;
  
  if (E.cfg.bars === null || E.cfg.bars === undefined) E.cfg.bars = 'none';
  if (!E.cfg.captionStyle) E.cfg.captionStyle = 'karaoke';
}
export function captions(g, ws, idx, t) { karaoke(g, ws, idx, t); }
// watermark ve sau cung moi khung: player goi captions() chi khi co phu de, nen template ve watermark qua hook nay
export { watermark };
