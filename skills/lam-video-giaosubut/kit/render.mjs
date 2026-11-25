// render.mjs — H2 2D Studio: ve tung khung hinh bang Chromium chay ngam roi ghep bang ffmpeg.
// Cach dung:
//   node render.mjs --project projects/<ten> --sheet [--scale 0.5]          anh tong hop: 1 khung / shot
//   node render.mjs --project projects/<ten> --stills 3.2,7.5 [--scale 0.5] anh tai cac thoi diem
//   node render.mjs --project projects/<ten> --from 0 --to 30 [--scale 0.5] video xem truoc (build/preview.mp4, co voice)
//   node render.mjs --project projects/<ten> [--workers N]                  ban cuoi (build/video_silent.mp4)
//   node render.mjs --project projects/<ten> --thumb                        anh thumbnail tu canh 'thumb' -> out/thumbnail.png
//   node render.mjs --project projects/<ten> --check --scale 0.25        quet loi toan video, khong xuat file
//   node render.mjs --project projects/<ten> --mix                          ban cuoi + ghep + tron am (tools/mix.py) trong 1 lenh -> out/<tieu de>.mp4
// Tuy chon: --style <id> (thu style khac), --at 0.45 (vi tri lay khung trong shot cho --sheet), --crf 18, --gl swiftshader|auto, --vcodec libx264|h264_nvenc (mac dinh libx264; h264_nvenc = nen bang GPU NVIDIA)
//   --frame-timeout 60 (giay toi da cho 1 khung), --boot-timeout 120 (giay toi da de nap trang player: font, ban do, anh nen...)
//   Moi buoc (nap player, ve khung, thumbnail, anh tong hop) loi hoac qua han: dong trang (tu lan 2: ca trinh duyet), mo moi, nap lai, lam lai dung buoc do.
//   3 lan lien tiep van loi -> LOI RENDER, ma 3. Video: moi luong 1 trinh duyet rieng, luong loi tu khoi dong lai va lam tiep phan khung cua no, luong khac van chay.
//   So luong mac dinh: trong Studio (/work/project/...) = bien moi truong H2_RENDER_WORKERS (mac dinh 3); ngoai Studio = nua so nhan CPU (toi da 6).
// Tien do: ngoai log chu (stdout), video ghi <du an>/build/progress.jsonl, moi dong 1 JSON:
//   {"frame":k,"total":n,"stage":"render"} ... {"percent":99,"stage":"concat"} {"percent":99,"stage":"mix"} {"percent":100,"stage":"done"} (loi: {"stage":"error","error":"..."})
//   Chay trong workspace H2lab (/work/project/...) thi ghi them /work/project/build/progress.jsonl (node doc file nay); doi bang bien moi truong H2_PROGRESS_LOG.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = {}; process.argv.slice(2).forEach((a, i, arr) => { if (a.startsWith('--')) { const k = a.slice(2); const v = arr[i + 1]; args[k] = v && !v.startsWith('--') ? v : true; } });
if (!args.project) { console.error('Thieu --project projects/<ten>'); process.exit(1); }
const PROJ = path.resolve(args.project);
const SCALE = +(args.scale || 1);
const VCODEC = args.vcodec || 'libx264';
if (!['libx264', 'h264_nvenc'].includes(VCODEC)) { console.error('vcodec khong hop le: ' + VCODEC + ' (libx264|h264_nvenc)'); process.exit(2); }
const BUILD = path.join(PROJ, 'build'); fs.mkdirSync(BUILD, { recursive: true });
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const IN_STUDIO = PROJ.startsWith('/work/project/') || process.env.H2_RENDER_WORKERS !== undefined;

// ---------- may chu tinh
function listScenes(dir) {
  const out = []; const base = path.join(dir, 'scenes');
  const walk = (d) => { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d).sort()) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js') && !f.startsWith('_')) out.push(path.relative(dir, p).split(path.sep).join('/')); } };
  walk(path.join(base, 'sets')); walk(path.join(base, 'shots'));
  for (const f of fs.existsSync(base) ? fs.readdirSync(base).sort() : []) { if (f.endsWith('.js') && !f.startsWith('_') && f !== 'cast.js') out.push('scenes/' + f); }
  return out;
}
// file cua kit (engine, packs, node_modules: font, anh nen ban do, topojson) khong doi trong luc render:
// doc tu dia 1 lan, giu trong RAM, cho trinh duyet cache (trang mo lai trong cung trinh duyet khong tai lai). File du an (/proj/) van doc moi.
const KIT_CACHE = new Map();
function kitFile(file) {
  let b = KIT_CACHE.get(file);
  if (!b) { b = fs.readFileSync(file); if (b.length <= 64 * 1024 * 1024) KIT_CACHE.set(file, b); }
  return b;
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/__assets') { const d = path.join(PROJ, 'anh'); const list = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort().map((f) => ({ id: path.parse(f).name, file: 'anh/' + f })) : []; res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(list)); }
  if (u.pathname === '/__manifest') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(listScenes(PROJ))); }
  const inProj = u.pathname.startsWith('/proj/');
  let file = inProj ? path.join(PROJ, decodeURIComponent(u.pathname.slice(6))) : path.join(ROOT, decodeURIComponent(u.pathname));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const type = MIME[path.extname(file)] || 'application/octet-stream';
  if (inProj || u.pathname === '/player.html') { res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); return fs.createReadStream(file).pipe(res); }
  let body; try { body = kitFile(file); } catch { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': type, 'content-length': body.length, 'cache-control': 'public, max-age=86400, immutable' });
  res.end(body);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const PORT = server.address().port;

// ---------- tien ich
const FRAME_TIMEOUT = Math.max(1, +(args['frame-timeout'] || 60)) * 1000, BOOT_TIMEOUT = Math.max(5, +(args['boot-timeout'] || 120)) * 1000, TRIES = 3;
const firstLine = (e) => String((e && e.message) || e).split('\n')[0].slice(0, 300);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function withTimeout(p, ms, what) {
  let t; const guard = new Promise((_, rej) => { t = setTimeout(() => rej(new Error(`${what}: qua ${Math.round(ms / 1000)} s khong xong`)), ms); });
  return Promise.race([p, guard]).finally(() => clearTimeout(t));
}
const fileSize = (urlPath) => { try { const s = fs.statSync(path.join(ROOT, decodeURIComponent(urlPath))).size; return s > 1e6 ? ` ${(s / 1e6).toFixed(1)} MB` : ''; } catch { return ''; } };

// ---------- trinh duyet
// SwiftShader chi can cho canh 3D (nguoi que What If). Du an dung pack 2D (doodle, dem...) ve bang CPU nhanh hon nhieu lan.
let _cfg = {}; try { _cfg = JSON.parse(fs.readFileSync(path.join(PROJ, 'config.json'), 'utf8')); } catch {}
const gl = args.gl || _cfg.gl || (process.platform === 'linux' && !_cfg.pack ? 'swiftshader' : 'auto');
const LAUNCH = { args: ['--disable-dev-shm-usage', '--font-render-hinting=none', ...(gl === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])] };
async function launch() {
  if (process.platform === 'win32' && gl !== 'swiftshader') {
    // Windows co card do hoa: dung Edge / Chrome co san tren may (khong can tai Chromium), ve 3D bang GPU (ANGLE D3D11)
    const gpu = [...LAUNCH.args, '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'];
    for (const channel of ['msedge', 'chrome', 'chromium']) {
      try { const b = await chromium.launch({ channel, args: gpu, timeout: 60000 }); console.log('  Trinh ve: ' + channel + ' (GPU)'); return b; } catch (e) { console.log('  (khong mo duoc ' + channel + ')'); }
    }
  }
  try { return await chromium.launch({ ...LAUNCH, timeout: 60000 }); }
  catch (e) {
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH; let exe = null;
    if (base && fs.existsSync(base)) for (const d of fs.readdirSync(base)) for (const sub of ['chrome-linux', 'chrome-linux64']) { const c = path.join(base, d, sub, 'chrome'); if (d.startsWith('chromium-') && fs.existsSync(c)) exe = c; }
    if (!exe) throw new Error('Chua co Chromium. Chay: npx playwright install chromium\n' + e.message);
    return await chromium.launch({ ...LAUNCH, timeout: 60000, executablePath: exe });
  }
}
// Nap trang player lan luot (1 trang 1 luc): moi lan nap phai doc topojson va giai ma 4 anh nen ~16 MP (~230 MB RAM);
// nhieu luong nap cung luc tren container it CPU / RAM thi tranh nhau va co the qua han.
let bootQueue = Promise.resolve();
function bootTurn() { let release; const mine = new Promise((r) => { release = r; }); const prev = bootQueue; bootQueue = prev.then(() => mine); return prev.then(() => release); }
// dang cho gi: giai doan cua player (window.__bootStage), font dang tai, file chua tai xong
function waitingFor(st, pending) {
  const why = [];
  if (st && st.stage) why.push(st.stage);
  if (st && st.fonts && st.fonts.length) why.push('font dang tai: ' + [...new Set(st.fonts)].slice(0, 4).join(', '));
  const reqs = [...pending.keys()].map((r) => { try { return new URL(r.url()).pathname; } catch { return r.url(); } });
  if (reqs.length) why.push('chua tai xong: ' + reqs.slice(0, 3).map((p) => p + fileSize(p)).join(', ') + (reqs.length > 3 ? ` (+${reqs.length - 3})` : ''));
  return why.join('; ') || 'trang chua chay script';
}
async function openPlayer(ctx, style, tag = '') {
  const release = await bootTurn();
  const t0 = Date.now(), deadline = t0 + BOOT_TIMEOUT, pending = new Map(); let page = null, st = null;
  const left = () => Math.max(1000, deadline - Date.now());
  try {
    page = await withTimeout(ctx.newPage(), 30000, 'mo trang moi');
    page.on('console', (m) => { if (m.type() === 'error') console.log(`  ${tag}[trinh duyet]`, m.text().slice(0, 300)); });
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/timeline/')) console.log(`  ${tag}[404]`, r.url().slice(0, 200)); });
    page.on('pageerror', (e) => console.log(`  ${tag}[loi trang]`, String(e).slice(0, 300)));
    page.on('request', (r) => pending.set(r, Date.now()));
    page.on('requestfinished', (r) => pending.delete(r)); page.on('requestfailed', (r) => pending.delete(r));
    const qs = new URLSearchParams({ proj: '/proj', scale: String(SCALE) });
    await withTimeout(page.goto(`http://127.0.0.1:${PORT}/player.html?${qs}`, { waitUntil: 'commit', timeout: 0 }), left(), 'tai player.html');
    let lastLog = Date.now();
    for (;;) {
      try {
        st = await withTimeout(page.evaluate(() => ({ ready: !!window.__ready, err: window.__bootError || null, stage: window.__bootStage || '', times: window.__bootTimes || [], fonts: document.fonts ? [...document.fonts].filter((f) => f.status === 'loading').map((f) => `${f.family.replace(/"/g, '')} ${f.weight}${f.style !== 'normal' ? ' ' + f.style : ''}`) : [] })), left(), 'hoi trang thai player');
      } catch (e) {
        if (Date.now() < deadline && /context was destroyed|navigation/i.test(firstLine(e))) { await sleep(200); continue; }
        throw new Error(`trang player khong tra loi sau ${Math.round((Date.now() - t0) / 1000)} s, dang cho: ${waitingFor(st, pending)}`);
      }
      if (st.err) throw new Error('Khong khoi dong duoc player: ' + st.err);
      if (st.ready) break;
      const el = Date.now() - t0;
      if (el >= BOOT_TIMEOUT) throw new Error(`player chua san sang sau ${Math.round(el / 1000)} s, dang cho: ${waitingFor(st, pending)}`);
      if (Date.now() - lastLog >= 15000) { console.log(`  ${tag}dang nap player (${Math.round(el / 1000)} s), cho: ${waitingFor(st, pending)}`); lastLog = Date.now(); }
      await sleep(200);
    }
    const el = Date.now() - t0;
    if (el > 20000) console.log(`  ${tag}player san sang sau ${Math.round(el / 1000)} s; lau nhat: ${st.times.slice().sort((a, b) => b[1] - a[1]).slice(0, 3).map(([s, ms]) => `${s} ${(ms / 1000).toFixed(1)} s`).join(', ')}`);
    if (style) await withTimeout(page.evaluate((s) => { window.__setStyle && window.__setStyle(s); }, style), left(), 'doi style');
    const info = await withTimeout(page.evaluate(() => window.__info), left(), 'doc thong tin du an');
    if (!globalThis.__gpuShown) { globalThis.__gpuShown = 1; try { const r = await withTimeout(page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl'); const e = c && c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'khong ro'; }), 15000, 'doc ten card'); console.log('  Card do hoa dang dung: ' + r); } catch {} }
    await withTimeout(page.setViewportSize({ width: Math.min(info.W, 4000), height: Math.min(info.H, 4000) }), left(), 'dat kich thuoc trang');
    return { page, info };
  } catch (e) {
    if (page) { try { await withTimeout(page.close(), 15000, 'dong trang'); } catch {} }
    throw e;
  } finally { release(); }
}
const b64 = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
function report(info) {
  const miss = info.shots.filter((s) => !s.has).map((s) => s.id);
  if (miss.length) console.log(`  THIEU ${miss.length} shot: ${miss.slice(0, 30).join(', ')}${miss.length > 30 ? ' ...' : ''}`);
  if (info.missingImages && info.missingImages.length) console.log(`  THIEU ${info.missingImages.length}/${info.images} anh AI (dat vao <du an>/anh/): ${info.missingImages.slice(0, 40).join(', ')}${info.missingImages.length > 40 ? ' ...' : ''}`);
  if (info.importErrors.length) { console.log('  LOI NAP FILE CANH:'); info.importErrors.forEach((e) => console.log('   - ' + e)); }
}

// ---------- slot = 1 trinh duyet + 1 trang player cua 1 luong; moi buoc deu di qua step(): loi / qua han thi mo lai va lam lai
//   lan 1 loi: dong trang, mo trang moi trong trinh duyet cu; lan 2 loi: dong ca trinh duyet, mo trinh duyet moi; lan 3 loi: nem loi (ma 3)
const SLOTS = new Set();
function newSlot(tag = '', onOpen = null) { const s = { browser: null, ctx: null, page: null, info: null, tag, onOpen }; SLOTS.add(s); return s; }
async function closePage(slot) { if (slot.page) { const p = slot.page; slot.page = null; try { await withTimeout(p.close(), 15000, 'dong trang'); } catch {} } }
async function closeBrowser(slot) {
  await closePage(slot); slot.ctx = null;
  if (slot.browser) { const b = slot.browser; slot.browser = null; try { await withTimeout(b.close(), 15000, 'dong trinh duyet'); } catch {} }
}
async function ensureOpen(slot, fresh) {
  if (fresh || (slot.browser && !slot.browser.isConnected())) await closeBrowser(slot);
  if (!slot.browser) { slot.browser = await withTimeout(launch(), 90000, 'mo trinh duyet'); slot.ctx = null; }
  if (!slot.ctx) slot.ctx = await withTimeout(slot.browser.newContext(), 30000, 'mo context');
  const { page, info } = await openPlayer(slot.ctx, args.style, slot.tag);
  slot.page = page; slot.info = info; if (slot.onOpen) slot.onOpen(page);
}
async function step(slot, what, fn) {
  for (let attempt = 1; ; attempt++) {
    try {
      if (!slot.page) await ensureOpen(slot, attempt >= 2);
      return await fn(slot.page);
    } catch (e) {
      console.log(`  ${slot.tag}[${what}] lan ${attempt}/${TRIES} loi: ${firstLine(e)}`);
      if (attempt >= TRIES) {
        await closeBrowser(slot);
        const err = new Error(`${slot.tag}${what[0].toUpperCase() + what.slice(1)} khong xong sau ${TRIES} lan thu lien tiep (khung toi da ${FRAME_TIMEOUT / 1000} s, nap player toi da ${BOOT_TIMEOUT / 1000} s). Loi cuoi: ${firstLine(e)}`);
        err.code = 'FRAME'; throw err;
      }
      if (attempt >= 1) await closePage(slot);
      if (attempt >= 2 || (slot.browser && !slot.browser.isConnected())) { console.log(`  ${slot.tag}(mo trinh duyet moi)`); await closeBrowser(slot); }
    }
  }
}
const openInfo = (slot) => step(slot, 'nap player', async () => slot.info);
const renderFrameSafe = (slot, f, opts = {}, discard = false) => step(slot, `khung ${f}`, (page) => withTimeout(page.evaluate(([f, o, d]) => window.renderFrame(f, o).then((r) => (d ? 0 : r)), [f, opts, discard]), FRAME_TIMEOUT, `khung ${f}`));

// ---------- tien do cho node (JSON lines)
const PROGRESS = [path.join(BUILD, 'progress.jsonl')];
{
  const extra = process.env.H2_PROGRESS_LOG || (PROJ.startsWith('/work/project/') ? '/work/project/build/progress.jsonl' : '');
  if (extra && path.resolve(extra) !== PROGRESS[0]) PROGRESS.push(path.resolve(extra));
}
let _lastProgressAt = 0;
function progress(obj, { reset = false, force = true } = {}) {
  const now = Date.now(); if (!force && now - _lastProgressAt < 1000) return; _lastProgressAt = now;
  const line = JSON.stringify(obj) + '\n';
  for (const p of PROGRESS) { try { fs.mkdirSync(path.dirname(p), { recursive: true }); if (reset) fs.writeFileSync(p, line); else fs.appendFileSync(p, line); } catch {} }
}

const voicePath = () => { for (const f of ['build/mix.wav', 'timeline/voice.wav']) { const p = path.join(PROJ, f); if (fs.existsSync(p)) return p; } return null; };
function ff(argv) { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...argv], { stdio: 'inherit' }); if (r.status) throw new Error('ffmpeg loi'); }

// ---------- che do
const isVideo = !args.thumb && !args.check && !args.sheet && !args.stills;
let exitCode = 0;
try {
  if (args.thumb) {
    const slot = newSlot();
    const d = await step(slot, 'thumbnail', (page) => withTimeout(page.evaluate((t) => window.renderThumb(t), +(args.at || 1)), FRAME_TIMEOUT, 'thumbnail'));
    if (!d) throw new Error("Chua co canh 'thumb' (registerShot('thumb', ...) trong scenes/shots/).");
    fs.mkdirSync(path.join(PROJ, 'out'), { recursive: true }); const p = path.join(PROJ, 'out', 'thumbnail.png'); fs.writeFileSync(p, b64(d));
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', p, '-vf', 'scale=1280:-2', path.join(PROJ, 'out', 'thumbnail_1280.jpg')]); console.log('  ' + p);
  } else if (args.check) {
    // quet nhanh toan video tim loi (khong xuat file): moi 3 khung ve 1 lan o kich thuoc nho
    const errs = new Set();
    const slot = newSlot('', (page) => page.on('console', (m) => { if (m.type() === 'error' && /SHOT|IMPORT/.test(m.text())) errs.add(m.text().slice(0, 200)); }));
    const info = await openInfo(slot); report(info);
    for (let f = 0; f < info.frames; f += 3) await renderFrameSafe(slot, f, { q: 0.3 }, true);
    console.log(errs.size ? 'LOI:\n' + [...errs].join('\n') : 'Khong co loi trong ' + info.frames + ' khung.');
  } else if (args.sheet || args.stills) {
    const slot = newSlot(); const info = await openInfo(slot); report(info);
    const items = [];
    if (args.sheet) {
      const at = +(args.at || 0.45), sel = args.ids ? String(args.ids).split(',') : null;
      for (let i = 0; i < info.shots.length; i++) {
        const s = info.shots[i]; if (sel && !sel.includes(s.id)) continue;
        const t = s.start + (s.end - s.start) * at, f = Math.min(info.frames - 1, Math.round(t * info.fps));
        const src = await renderFrameSafe(slot, f);
        items.push({ src, label: `${s.id} ${s.start.toFixed(1)}s ${s.line}` });
      }
    } else {
      for (const t of String(args.stills).split(',').map(Number)) { const f = Math.round(t * info.fps); const src = await renderFrameSafe(slot, f, { png: true }); fs.mkdirSync(path.join(BUILD, 'stills'), { recursive: true }); const p = path.join(BUILD, 'stills', `t_${t.toFixed(2)}.png`); fs.writeFileSync(p, b64(src)); console.log('  ' + p); items.push({ src, label: `${t}s` }); }
    }
    const dir = path.join(BUILD, 'sheets'); fs.mkdirSync(dir, { recursive: true });
    for (let k = 0, n = 1; k < items.length; k += 16, n++) {
      const sheet = await step(slot, `anh tong hop ${n}`, (page) => withTimeout(page.evaluate(([it]) => window.makeSheet(it, 4, 480), [items.slice(k, k + 16)]), FRAME_TIMEOUT, 'ghep anh tong hop'));
      const p = path.join(dir, `${args.stills ? 'stills' : 'sheet'}${args.style ? '_' + args.style : ''}_${String(n).padStart(2, '0')}.jpg`); fs.writeFileSync(p, b64(sheet)); console.log('  ' + p);
    }
  } else {
    // video: xem truoc hoac ban cuoi (--mix: ban cuoi + tron am trong cung 1 lenh)
    const probe = newSlot('[luong 1] ');
    const info = await openInfo(probe); report(info);
    const preview = args.from !== undefined || args.to !== undefined;
    const withMix = !!args.mix && !preview;
    const f0 = Math.max(0, Math.round(+(args.from || 0) * info.fps)), f1 = Math.min(info.frames, Math.round((args.to !== undefined ? +args.to : info.duration) * info.fps));
    const total = f1 - f0;
    const envW = parseInt(process.env.H2_RENDER_WORKERS, 10);
    const autoW = IN_STUDIO ? (envW > 0 ? envW : 3) : Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2)));
    const W = Math.max(1, Math.min(+(args.workers || autoW), Math.ceil(total / 48)));
    const whyW = args.workers ? '--workers' : IN_STUDIO ? `Studio: H2_RENDER_WORKERS=${envW > 0 ? envW : '(chua dat) -> 3'}` : `${os.cpus().length} nhan CPU`;
    console.log(`Render ${total} khung (${(total / info.fps).toFixed(1)} giay) ${info.W}x${info.H} @${info.fps}fps, ${W} luong (${whyW})`);
    // khung cuoi ghi n-1/n: 100% chi den o dong "done" (sau ghep va tron am), de node khong bao xong som
    const frameLine = (k) => ({ frame: Math.min(k, Math.max(0, total - 1)), total, stage: 'render' });
    progress(frameLine(0), { reset: true });
    const parts = []; let done = 0; const t0 = Date.now(); let failed = null;
    const encoders = new Set();
    const tick = setInterval(() => { const el = (Date.now() - t0) / 1000, fps = done / Math.max(el, 0.1); console.log(`  ${done}/${total} khung  ${fps.toFixed(2)} khung/giay  da chay ${Math.floor(el / 60)}p${Math.round(el % 60)}s  con lai ~${Math.round((total - done) / Math.max(fps, 0.01) / 60)} phut`); }, 15000);
    const chunk = Math.ceil(total / W);
    const ENC = VCODEC === 'h264_nvenc'
      ? ['-c:v', 'h264_nvenc', '-preset', preview ? 'p3' : 'p5', '-rc', 'vbr', '-cq', String(args.crf || 21), '-b:v', '0', '-maxrate', '8M', '-bufsize', '16M']
      : ['-c:v', 'libx264', '-preset', preview ? 'veryfast' : 'medium', '-crf', String(args.crf || 20), '-maxrate', '8M', '-bufsize', '16M', '-tune', 'animation'];
    // moi luong: trinh duyet rieng (luong 1 dung lai trinh duyet vua doc thong tin du an). Luong loi tu mo lai (step) va ve tiep dung khung dang do;
    // chi khi 1 khung loi 3 lan lien tiep thi ca render dung. Doi tat ca luong dung han roi moi don dep (khong dong trinh duyet luong khac dang dung).
    const results = await Promise.allSettled(Array.from({ length: W }, async (_, k) => {
      const a = f0 + k * chunk, b = Math.min(f1, a + chunk); if (a >= b) return;
      const out = path.join(BUILD, `part_${String(k).padStart(2, '0')}.mp4`); parts[k] = out;
      const slot = k === 0 ? probe : newSlot(`[luong ${k + 1}] `);
      const enc = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', ...ENC, '-pix_fmt', 'yuv420p', '-r', String(info.fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
      encoders.add(enc); enc.stdin.on('error', () => {}); const encDone = new Promise((r) => enc.on('close', r));
      try {
        for (let f = a; f < b; f++) {
          if (failed) return; // luong khac da hong han (3 lan): dung som, ket qua khong dung duoc
          if (enc.exitCode !== null) throw new Error('ffmpeg dung giua chung (vcodec ' + VCODEC + ', ma ' + enc.exitCode + ')');
          const d = await renderFrameSafe(slot, f, { q: 0.93 });
          if (failed) return;
          if (!enc.stdin.write(b64(d))) await Promise.race([new Promise((r) => enc.stdin.once('drain', r)), encDone]);
          done++; progress(frameLine(done), { force: false });
        }
        enc.stdin.end(); const code = await encDone; if (code) throw new Error('ffmpeg loi khi nen (vcodec ' + VCODEC + ', ma ' + code + ')');
      } catch (e) { if (!failed) failed = e; throw e; }
      finally { encoders.delete(enc); if (failed) { try { enc.kill('SIGKILL'); } catch {} } await closeBrowser(slot); }
    }));
    clearInterval(tick);
    if (failed || results.some((r) => r.status === 'rejected')) throw failed || results.find((r) => r.status === 'rejected').reason;
    progress(frameLine(done));
    console.log(`  ${done}/${total} khung  da ve xong, dang ghep`);
    progress({ percent: 99, stage: 'concat' });
    const list = path.join(BUILD, 'parts.txt'); fs.writeFileSync(list, parts.filter(Boolean).map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
    const silent = path.join(BUILD, preview ? 'preview_silent.mp4' : 'video_silent.mp4');
    ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
    parts.filter(Boolean).forEach((p) => fs.unlinkSync(p)); fs.unlinkSync(list);
    if (preview) {
      const vp = voicePath(), outp = path.join(BUILD, 'preview.mp4');
      if (vp) ff(['-i', silent, '-ss', String(f0 / info.fps), '-t', String(total / info.fps), '-i', vp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', outp]);
      else fs.copyFileSync(silent, outp);
      console.log(`\nXong: ${outp}`);
    } else if (withMix) {
      console.log(`  Da ghep: ${silent}  (${((Date.now() - t0) / 60000).toFixed(1)} phut). Dang tron am (tools/mix.py)...`);
      progress({ percent: 99, stage: 'mix' });
      const py = process.platform === 'win32' ? 'python' : 'python3';
      const r = spawnSync(py, [path.join(ROOT, 'tools', 'mix.py'), '--project', PROJ], { stdio: 'inherit', cwd: ROOT });
      if (r.status !== 0) throw new Error(`tools/mix.py loi (ma ${r.status ?? r.signal ?? r.error})`);
      console.log(`\nXong: ${path.join(PROJ, 'out')}  (${((Date.now() - t0) / 60000).toFixed(1)} phut, da tron am)`);
    } else console.log(`\nXong: ${silent}  (${((Date.now() - t0) / 60000).toFixed(1)} phut). Buoc tiep: python tools/mix.py --project ${args.project}`);
    progress({ percent: 100, stage: 'done' });
  }
} catch (e) {
  exitCode = e && e.code === 'FRAME' ? 3 : 1;
  console.error('\nLOI RENDER: ' + ((e && e.message) || e));
  if (isVideo) progress({ stage: 'error', error: firstLine(e) });
} finally {
  for (const s of SLOTS) await closeBrowser(s);
  server.close();
}
process.exit(exitCode);
