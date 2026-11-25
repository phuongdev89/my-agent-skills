// pack.js — bo phong cach "giaosubut": What If tieng Viet kieu kenh Giao Su But — truyen tinh cam sinh ton,
// nguoi que dau den mat co con nguoi + ma hong, vien sang mot phia theo nguon sang, nen toi, non den, vignette nang,
// bo dem LED do "NGAY x/y", nhan chu vang IN HOA, khong phu de, khong watermark.
// config.json: "pack": "giaosubut", "style": "toi" (mac dinh), "captions": false
import { E, STYLES } from '/engine/core.js';
import './templates.js';
import './gsb.js';
import './vn.js';
import { karaoke, watermark } from './ink.js';
export * from './ink.js';
export * from './nguoi.js';
export * from './sets.js';
export * from './templates.js';
export * from './gsb.js';
export { thumb, thumbText, thumbTag, sparkle } from './thumb.js';
export { img, E, registerShot } from '/engine/core.js';

function css(href) { return new Promise((r) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = r; l.onerror = r; document.head.appendChild(l); }); }
export async function init(E) {
  await Promise.all(['be-vietnam-pro/700.css', 'be-vietnam-pro/800.css', 'baloo-2/800.css', 'patrick-hand/400.css'].map((f) => css('/node_modules/@fontsource/' + f)));
  await Promise.all([document.fonts.load('800 40px "Baloo 2"', 'NẾU BẠN ĐỨNG HÌNH'), document.fonts.load('700 40px "Be Vietnam Pro"', 'Chuyện này là thật'), document.fonts.load('800 40px "Be Vietnam Pro"', 'Chuyện này là thật')]);
  // chinh mau rieng: pastel sang, toi goc nhe, hat rat nhe
  STYLES.toi = { name: 'Dem dien anh (mac dinh giaosubut)', tint: null, grade: { lift: [8, 6, 16], gain: [246, 240, 250], contrast: 1.08, sat: 1.06, vignette: 0.5, grain: 0.045 } };
  STYLES.pastel = { name: 'Ngay am', tint: null, grade: { lift: [6, 4, 10], gain: [255, 248, 238], contrast: 1.05, sat: 1.02, vignette: 0.34, grain: 0.04 } };
  if (!E.cfg.style || E.cfg.style === 'dusk') E.cfg.style = 'toi';
  if (E.cfg.captions === undefined) E.cfg.captions = false;
  if (E.cfg.bars === null || E.cfg.bars === undefined) E.cfg.bars = 'none';
  if (!E.cfg.captionStyle) E.cfg.captionStyle = 'karaoke';
}
export function captions(g, ws, idx, t) { karaoke(g, ws, idx, t); }
// watermark ve sau cung moi khung: player goi captions() chi khi co phu de, nen template ve watermark qua hook nay
export { watermark };
