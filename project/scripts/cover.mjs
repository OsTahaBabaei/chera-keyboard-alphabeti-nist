// COVER for «چرا کیبورد الفبایی نیست؟» — 1080x1920 sticker-collage poster (character pose + Q/W keycaps + keyboard photo + title).
// Usage: node scripts/cover.mjs <out.png> [pose=smug] ["title line 1" "title line 2"]
import puppeteer from 'puppeteer-core';
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(__dirname, '..');
const out = process.argv[2];
const pose = process.argv[3] || 'smug';
const T1 = process.argv[4] || 'چرا کیبورد';
const T2 = process.argv[5] || 'الفبایی نیست؟';
const POSES = { think: 'c01', explain: 'c02', point: 'c03', side: 'c04', peek: 'c05', shush: 'c06', bored: 'c07', surprise: 'c08', shrug: 'c09', smug: 'c10' };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Vazirmatn';src:url('Vazirmatn-Black.woff2') format('woff2');font-weight:900}
@font-face{font-family:'Vazirmatn';src:url('Vazirmatn-Bold.woff2') format('woff2');font-weight:700}
body{margin:0;background:#000}canvas{display:block;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import { paperBg, drawTazhibFrame, fullCanvasOf, makeSticker } from './js/style/sticker.js';
import { photoSt, glowKeySt } from './js/topic/art.js';
import { sparkSt, stampSt } from './js/topic/deco.js';
import { assetsReady, img } from './js/topic/assets.js';
const c = document.getElementById('c'), g = c.getContext('2d');
await document.fonts.load('900 60px Vazirmatn'); await document.fonts.ready;
await assetsReady;
const stampAt = (st, cx, cy, sc, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.drawImage(st.canvas, -st.cx, -st.cy); g.restore(); };
// background: aged paper + deep blue wash (digital → gold bottom)
const bg = fullCanvasOf(gg => paperBg(gg, { base: '#e8eef6', seed: 12, wash: [[0, '#0c2a66', 0.86], [0.45, '#1a5cb0', 0.62], [0.78, '#7fc0ee', 0.42], [1, '#f0c86a', 0.50]], watermark: [540, 900, 520, 0.10, 'turq'], stars: 0 }));
g.drawImage(bg, 0, 0);
// giant faint QWERTY type block in the back
g.save(); g.globalAlpha = 0.09; g.fillStyle = '#fff6d0'; g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 132px Vazirmatn';
g.fillText('QWERTY', 540, 740); g.font = '900 100px Vazirmatn'; g.fillText('QWERTY', 540, 860); g.fillText('QWERTY', 540, 966); g.restore();
// tazhib frame
const frame = fullCanvasOf(gg => drawTazhibFrame(gg, { tone: 'gold' }));
g.drawImage(frame, 0, 0);
// keyboard photo card mid
const kb = photoSt('kbphoto', 620, 430, { mat: 18, tape: '#ffd24a', tapeRot: -0.04 });
stampAt(kb, 640, 1020, 0.98, 0.035);
// phone (auto keyboard) small right-lower
const ph = photoSt('kbphoto2', 330, 380, { mat: 14, tape: '#ffd24a', tapeRot: 0.06 });
stampAt(ph, 840, 1470, 0.86, 0.08);
// glowing Q and W keycaps
const q = glowKeySt('Q', 250, 250); const w = glowKeySt('W', 250, 250);
stampAt(q, 250, 760, 0.62, -0.12); stampAt(w, 420, 690, 0.62, 0.10);
// «؟!» drawn
g.save(); g.translate(560, 560); g.rotate(0.14); g.font = '900 260px Vazirmatn'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
g.lineWidth = 26; g.strokeStyle = '#1a120c'; g.strokeText('؟', 0, 0); const qg = g.createLinearGradient(0, -130, 0, 130); qg.addColorStop(0, '#fff6c4'); qg.addColorStop(0.5, '#ffd24a'); qg.addColorStop(1, '#e08a1a'); g.fillStyle = qg; g.fillText('؟', 0, 0); g.restore();
// narrator (given pose) bottom-left, big
const im = img('${POSES[pose] || pose}');
const chH = 900, chW = Math.round(chH * im.width / im.height);
const cvs = document.createElement('canvas'); cvs.width = chW * 2; cvs.height = chH * 2; const cg = cvs.getContext('2d'); cg.imageSmoothingQuality = 'high'; cg.drawImage(im, 0, 0, chW * 2, chH * 2);
const ch = makeSticker(chW, chH, gg => { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; gg.drawImage(cvs, -chW / 2, -chH / 2, chW, chH); }, { outline: 16, blur: 30, offsetY: 16, doubleOutline: 6 });
stampAt(ch, 215, 1455, 0.98, -0.03);
// red stamp «محل بحث» bottom-right
const st = stampSt('محل بحث', { px: 110, color: '#c01c1c', W: 470, H: 176, dirty: 90, fill: 'rgba(255,246,236,0.95)' });
stampAt(st, 760, 1690, 0.86, -0.13);
// sparkles
const sp = sparkSt(60, { c: '#ffe27a', c2: '#ff9a2e', line: '#7a3a08' });
stampAt(sp, 880, 560, 0.9, 0.2); stampAt(sp, 140, 620, 0.7, -0.3); stampAt(sp, 960, 1130, 0.6, 0.5);
// title block: 2 lines gold with dark ribbon
g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
const drawTitleLine = (txt, y, px) => {
  g.font = '900 ' + px + 'px Vazirmatn'; g.lineJoin = 'round';
  const w = g.measureText(txt).width;
  g.save(); g.fillStyle = 'rgba(10,10,18,0.80)'; const rx = 540 - w / 2 - 44, ry = y - px * 0.74, rw = w + 88, rh = px * 1.48; g.beginPath(); g.roundRect(rx, ry, rw, rh, 44); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(249,226,154,0.9)'; g.stroke(); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 18; g.shadowOffsetY = 9; g.strokeStyle = '#1a0f08'; g.lineWidth = px * 0.16; g.strokeText(txt, 540, y); g.shadowColor = 'transparent'; g.restore();
  g.fillStyle = '#1a0f08'; g.strokeText(txt, 540, y);
  const tg = g.createLinearGradient(0, y - px * 0.55, 0, y + px * 0.55); tg.addColorStop(0, '#fff6c4'); tg.addColorStop(0.35, '#ffd24a'); tg.addColorStop(0.62, '#e89a22'); tg.addColorStop(0.82, '#ffe08a'); tg.addColorStop(1, '#c57a1a');
  g.fillStyle = tg; g.fillText(txt, 540, y);
};
drawTitleLine('${T1}', 250, 112);
drawTitleLine('${T2}', 390, 140);
g.restore();
// footer pill
g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 40px Vazirmatn'; g.lineJoin = 'round';
g.save(); g.fillStyle = 'rgba(10,10,18,0.80)'; g.beginPath(); g.roundRect(540 - 300, 1830, 600, 62, 30); g.fill(); g.strokeStyle = 'rgba(249,226,154,0.9)'; g.lineWidth = 4; g.stroke(); g.restore();
g.strokeStyle = 'rgba(20,10,6,0.9)'; g.lineWidth = 8; g.strokeText('تاریخ کیبورد  ·  QWERTY', 540, 1863); g.fillStyle = '#ffe9a8'; g.fillText('تاریخ کیبورد  ·  QWERTY', 540, 1863); g.restore();
window.__done = true;
</script></body></html>`;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); if (u === '/cover.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); return; } const f = path.join(root, 'video', u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 500)));
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('favicon')) console.log('[console.error]', m.text().slice(0, 300)); });
await page.goto(`http://127.0.0.1:${port}/cover.html`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__done === true', { timeout: 60000 });
await page.screenshot({ path: out, type: 'png' });
console.log('cover saved', out);
await browser.close(); server.close();
