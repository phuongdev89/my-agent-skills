// pack.js — bo phong cach "nguechngoac": What If tieng Viet giai thich khoa hoc kieu dien anh (kenh Nguech Ngoac / Ifverse):
// nguoi que dau den nho vien sang kem deu, mat bau duc trang, hoodie do cam, mau hong-tim hoang hon, dai den dien anh tren duoi,
// bang HUD dong ho goc trai (PHAN XA 25 ms / THE GIOI x1), so do khoa hoc phat sang, nhan chu trang nho, khong phu de.
// config.json: "pack": "nguechngoac", "style": "hoanghon", "bars": "wide", "captions": false, "hud": {...} (HUD chung moi canh)
import { E, STYLES } from '/engine/core.js';
import './templates.js';
import './gsb.js';
import './nn.js';
import './vn.js';
import { karaoke, watermark } from './ink.js';
export * from './ink.js';
export * from './nguoi.js';
export * from './sets.js';
export * from './templates.js';
export * from './gsb.js';
export * from './nn.js';
export { thumb, thumbText, thumbTag, sparkle } from './thumb.js';
export { img, E, registerShot } from '/engine/core.js';

function css(href) { return new Promise((r) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = r; l.onerror = r; document.head.appendChild(l); }); }
export async function init(E) {
  await Promise.all(['be-vietnam-pro/600.css', 'be-vietnam-pro/700.css', 'be-vietnam-pro/800.css', 'be-vietnam-pro/900.css', 'baloo-2/800.css', 'patrick-hand/400.css'].map((f) => css('/node_modules/@fontsource/' + f)));
  await Promise.all([document.fonts.load('900 40px "Be Vietnam Pro"', 'QUÁ CHẬM Ộ Ữ'), document.fonts.load('800 40px "Baloo 2"', 'NẾU BẠN ĐỨNG HÌNH'), document.fonts.load('700 40px "Be Vietnam Pro"', 'Chuyện này là thật'), document.fonts.load('800 40px "Be Vietnam Pro"', 'Chuyện này là thật')]);
  // chinh mau rieng: pastel sang, toi goc nhe, hat rat nhe
  STYLES.hoanghon = { name: 'Hoang hon dien anh (mac dinh nguechngoac)', tint: null, grade: { lift: [14, 6, 18], gain: [250, 236, 238], contrast: 1.04, sat: 0.96, vignette: 0.34, grain: 0.05 } };
  STYLES.ngay = { name: 'Ngay sang', tint: null, grade: { lift: [8, 6, 12], gain: [255, 250, 246], contrast: 1.02, sat: 1.0, vignette: 0.25, grain: 0.04 } };
  if (!E.cfg.style || E.cfg.style === 'dusk' || E.cfg.style === 'toi') E.cfg.style = 'hoanghon';
  if (E.cfg.bars === null || E.cfg.bars === undefined || E.cfg.bars === 'none') E.cfg.bars = 'wide';
  if (E.cfg.captions === undefined) E.cfg.captions = false;
    if (!E.cfg.captionStyle) E.cfg.captionStyle = 'karaoke';
}
export function captions(g, ws, idx, t) { karaoke(g, ws, idx, t); }
// watermark ve sau cung moi khung: player goi captions() chi khi co phu de, nen template ve watermark qua hook nay
export { watermark };
