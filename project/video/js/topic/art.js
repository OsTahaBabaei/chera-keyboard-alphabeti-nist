// topic/art.js — hand-painted stickers for «چرا کیبورد الفبایی نیست؟»: keycaps, keyboards, typebars, piano, stamps, phone.
// Everything is drawn with canvas 2D and wrapped by the fixed makeSticker (white die-cut outline + soft shadow).
import { makeSticker } from '../style/sticker.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, easeInOut, hash2, rgba, shade } from '../style/util.js';
import { fitPx, inkText, goldText, textW, makeStickerFromCanvas } from './kit.js';
import { img } from './assets.js';

const O = { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 };
export const LAT = 'QWERTYUIOPASDFGHJKLZXCVBNM';

// ---------- one keycap ----------
export function keycapSt(label, w = 140, h = 140, opt = {}) {
  const { c0 = '#fbf6e8', c1 = '#e3d6b8', side = '#b9a888', ink = '#2a1a0e', rim = '#3a2410', px = null, glowCol = null } = opt;
  return makeSticker(w, h, g => {
    const r = Math.min(w, h) * 0.2, sk = Math.min(w, h) * 0.09;
    // key side (3D skirt)
    g.beginPath(); g.roundRect(-w / 2, -h / 2 + sk, w, h - sk, r); g.fillStyle = side; g.fill(); g.lineWidth = 5; g.strokeStyle = rim; g.stroke();
    // key top
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - sk - 4, r); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = rim; g.stroke();
    // inner bevel line
    g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - sk - 26, r * 0.6); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.stroke();
    // label (Latin, LTR)
    g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const size = px || Math.round(Math.min(w, h) * (String(label).length > 1 ? 0.36 : 0.56));
    g.font = `900 ${size}px Vazirmatn`;
    g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * 0.09); g.strokeStyle = opt.stroke || '#fffdf6'; g.strokeText(String(label), 0, -sk * 0.45 + 2);
    g.fillStyle = ink; g.fillText(String(label), 0, -sk * 0.45 + 2);
    g.restore();
  }, { ...O, outline: opt.outline ?? 11 });
}

// ---------- keyboard plaque: rows of keycaps; `rows` = array of strings (each char = one key, ' ' = gap, '_' = spacebar) ----------
export function keyRowsSt(rows, opt = {}) {
  const { kw = 100, kh = 100, gap = 12, rgap = 16, c0 = '#fbf6e8', c1 = '#e3d6b8', side = '#b9a888', ink = '#2a1a0e', rim = '#3a2410', board = '#2b2622', board2 = '#171412', pad = 34, hl = null, fill = null } = opt;
  // layout
  const cells = [];
  rows.forEach((row, ri) => {
    let x = 0; const cs = [];
    for (const ch of row) {
      if (ch === ' ') { x += kw * 0.5; continue; }
      if (ch === '_') { const w = kw * 5 + gap * 4; cs.push({ ch: ' ', x, w, ripple: true }); x += w + gap; continue; }
      cs.push({ ch, x, w: kw, ripple: false }); x += kw + gap;
    }
    const w = x - gap; cells.push({ ri, cs, w });
  });
  const W = Math.max(...cells.map(c => c.w)) + pad * 2 + 8, H = rows.length * kh + (rows.length - 1) * rgap + pad * 2 + 8;
  return makeSticker(W, H, g => {
    // board body
    g.beginPath(); g.roundRect(-W / 2 + 16, -H / 2 + 26, W - 32, H - 40, 34);
    const bg = g.createLinearGradient(0, -H / 2, 0, H / 2); bg.addColorStop(0, board); bg.addColorStop(1, board2);
    g.fillStyle = bg; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 28, -H / 2 + 36, W - 56, H - 60, 24); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,226,170,0.22)'; g.stroke();
    cells.forEach(({ ri, cs, w }) => {
      const y0 = -H / 2 + pad + ri * (kh + rgap) + 4;
      cs.forEach((k, ki) => {
        const x0 = -w / 2 + k.x, ww = k.w, hh = kh;
        const isHL = hl && (hl.ch === k.ch && (hl.row == null || hl.row === ri) || hl.idx === ri * 100 + ki);
        const f = fill ? fill(k, ri, ki) : null;
        const ctx = g.createRadialGradient(x0 + ww / 2, y0 + hh / 2, 6, x0 + ww / 2, y0 + hh / 2, ww * 0.75);
        ctx.addColorStop(0, f ? f[0] : c0); ctx.addColorStop(1, f ? f[1] : c1);
        // skirt
        g.beginPath(); g.roundRect(x0, y0 + 9, ww, hh - 9, 18); g.fillStyle = f ? f[2] : side; g.fill(); g.lineWidth = 4; g.strokeStyle = rim; g.stroke();
        // top
        g.beginPath(); g.roundRect(x0 + 2, y0, ww - 4, hh - 12, 18); g.fillStyle = ctx; g.fill(); g.lineWidth = 4; g.strokeStyle = rim; g.stroke();
        g.beginPath(); g.roundRect(x0 + 11, y0 + 9, ww - 22, hh - 30, 11); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.stroke();
        if (k.ch !== ' ') {
          g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(hh * 0.5)}px Vazirmatn`; g.lineJoin = 'round';
          g.lineWidth = 5; g.strokeStyle = '#fffdf6'; g.strokeText(k.ch, x0 + ww / 2, y0 + hh * 0.42);
          g.fillStyle = isHL ? '#ffd93a' : ink; g.fillText(k.ch, x0 + ww / 2, y0 + hh * 0.42);
          g.restore();
        }
      });
    });
  }, { ...O, outline: opt.outline ?? 13 });
}
// key slot positions (local to the sticker centre) matching keyRowsSt's layout
export function kbSlots(rows, opt = {}) {
  const { kw = 100, kh = 100, gap = 12, rgap = 16, pad = 34 } = opt;
  const rowW = rows.map(r => { let x = 0; for (const ch of r) { if (ch === ' ') { x += kw * 0.5; continue; } x += (ch === '_' ? kw * 5 + gap * 4 : kw) + gap; } return x - gap; });
  const W = Math.max(...rowW) + pad * 2 + 8, H = rows.length * kh + (rows.length - 1) * rgap + pad * 2 + 8;
  const slots = {};
  rows.forEach((row, ri) => { let x = 0; const y = -H / 2 + pad + ri * (kh + rgap) + 4 + (kh - 6) / 2; for (const ch of row) { if (ch === ' ') { x += kw * 0.5; continue; } const w = ch === '_' ? kw * 5 + gap * 4 : kw; slots[ch] = { x: -rowW[ri] / 2 + x + w / 2, y }; x += w + gap; } });
  return { W, H, slots };
}
export const KB_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM', '_'];
export const KB_OPT = { kw: 76, kh: 76, gap: 9, rgap: 12, pad: 22 };

// ---------- mini piano keyboard (white keys in alphabet order A..Z, black keys on a piano pattern) ----------
export function pianoSt(nWhite = 14, opt = {}) {
  const { kw = 60, kh = 210, labels = null, c0 = '#fffaf0', c1 = '#e6dcc4', side = '#a89878', rim = '#3a2410', ink = '#2a1a0e' } = opt;
  const W = nWhite * kw + 20, H = kh + 20;
  return makeSticker(W, H, g => {
    // case
    g.beginPath(); g.roundRect(-W / 2 + 8, -H / 2 + 16, W - 16, H - 22, 16); g.fillStyle = '#3a2212'; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    const x0 = -W / 2 + 10, y0 = -H / 2 + 12;
    for (let i = 0; i < nWhite; i++) {
      const x = x0 + i * kw;
      const gr = g.createLinearGradient(0, y0, 0, y0 + kh); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
      g.beginPath(); g.roundRect(x + 2, y0, kw - 4, kh, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = rim; g.stroke();
      if (labels && labels[i]) { g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(kw * 0.52)}px Vazirmatn`; g.fillStyle = ink; g.fillText(labels[i], x + kw / 2, y0 + kh - kw * 0.6); g.restore(); }
    }
    // black keys: piano pattern (after C,D ; F,G,A)
    const pat = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];
    const bw = kw * 0.62, bh = kh * 0.6;
    for (let i = 0; i < nWhite - 1; i++) {
      const after = i % 7; // 0=C..6=B
      if ([0, 1, 3, 4, 5].includes(after)) {
        const x = x0 + (i + 1) * kw - bw / 2;
        const gr = g.createLinearGradient(0, y0, 0, y0 + bh); gr.addColorStop(0, '#4a4a56'); gr.addColorStop(1, '#0e0e14');
        g.beginPath(); g.roundRect(x, y0 - 2, bw, bh, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 4; g.strokeStyle = '#050506'; g.stroke();
        g.beginPath(); g.roundRect(x + bw * 0.2, y0 + bh * 0.1, bw * 0.6, bh * 0.22, 5); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill();
      }
    }
  }, { ...O, outline: opt.outline ?? 13 });
}

// ---------- sticker of a photo (paper mat + inner frame) ----------
export function photoSt(imgKey, w, h, opt = {}) {
  const { mat = 14, shape = 'rect', tape = null, tapeRot = 0.04, tone = null, caption = '', capH = caption ? 70 : 0, paper = '#fbf6ea', seed = 3, fit = 'cover', fx = 0.5, fy = 0.5, px = 0 } = opt;
  const src = img(imgKey);
  const W = w + mat * 2, H = h + mat * 2 + capH;
  return makeSticker(W, H, g => {
    const hw = W / 2, hh = H / 2;
    if (shape === 'oval') {
      g.save(); g.shadowColor = 'rgba(20,12,6,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.beginPath(); g.ellipse(0, 0, hw, hh, 0, 0, 7); g.fillStyle = paper; g.fill(); g.restore();
      g.beginPath(); g.ellipse(0, 0, hw - 1.5, hh - 1.5, 0, 0, 7); g.lineWidth = 3.5; g.strokeStyle = 'rgba(60,40,20,0.55)'; g.stroke();
      g.save(); g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.clip();
      const sc = Math.max(w / src.width, h / src.height); const dw = src.width * sc, dh = src.height * sc;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(src, -w / 2 + (w - dw) * fx, -h / 2 + (h - dh) * fy, dw, dh);
      if (tone) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tone; g.fillRect(-w / 2, -h / 2, w, h); }
      g.restore();
      g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,0.6)'; g.stroke();
      return;
    }
    g.save(); g.shadowColor = 'rgba(20,12,6,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.beginPath(); g.roundRect(-hw, -hh, W, H, 14); g.fillStyle = paper; g.fill(); g.restore();
    const px0 = -hw + mat, py0 = -hh + mat;
    g.save(); g.beginPath(); g.roundRect(px0, py0, w, h, 8); g.clip();
    const sc = fit === 'cover' ? Math.max(w / src.width, h / src.height) : Math.min(w / src.width, h / src.height);
    const dw = src.width * sc, dh = src.height * sc;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(src, px0 + (w - dw) * fx, py0 + (h - dh) * fy, dw, dh);
    if (tone) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tone; g.fillRect(px0, py0, w, h); }
    g.restore();
    g.lineWidth = 3; g.strokeStyle = 'rgba(30,20,10,0.5)'; g.strokeRect(px0, py0, w, h);
    if (caption) { const cy = hh - capH / 2; inkText(g, caption, 0, cy + 2, fitPx(caption, W - 30, Math.min(50, capH * 0.6)), { fill: '#2a1a0e' }); }
    if (tape) {
      g.save(); g.translate(0, -hh + 6); g.rotate(tapeRot); g.globalAlpha = 0.86; g.fillStyle = tape; g.fillRect(-W * 0.2, -15, W * 0.4, 30); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * W * 0.05 - 10, -14); g.lineTo(i * W * 0.05 + 10, 14); g.stroke(); }
      g.restore();
    }
  }, { ...O, outline: opt.outline ?? 13 });
}

// ---------- rubber stamp (ink frame + text), rotatable, with optional double frame ----------
export function stampSt(text, opt = {}) {
  const { px = 92, color = '#c62828', W = 520, H = 190, weight = 900, fill = 'rgba(255,250,240,0.92)', dirty = 0, sub = null, fonts = null } = opt;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2 + 8, -H / 2 + 8, W - 16, H - 16, 22); g.fillStyle = fill; g.fill(); g.lineWidth = 12; g.strokeStyle = color; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 24, -H / 2 + 24, W - 48, H - 48, 12); g.lineWidth = 3.5; g.strokeStyle = color; g.stroke();
    const txt = fonts || text;
    const p = fitPx(txt, W - 110, px, weight);
    inkText(g, txt, 0, sub ? -H * 0.07 + 3 : 3, p, { fill: color, weight, font: fonts ? undefined : undefined });
    if (sub) inkText(g, sub, 0, H * 0.28, Math.round(p * 0.36), { fill: color, weight: 700 });
    // worn ink speckles
    if (dirty > 0) { const r = rng(7); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < dirty; i++) { g.beginPath(); g.arc((r() - 0.5) * W * 0.95, (r() - 0.5) * H * 0.9, 1 + r() * 4.5, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
  }, { ...O, outline: 10, blur: 16, offsetY: 8, doubleOutline: 0, shadow: 'rgba(20,12,6,0.3)' });
}

// ---------- glowing letter keycap (E / R) ----------
export function glowKeySt(label, w = 170, h = 170, opt = {}) {
  const { lit = 1, c0 = '#fff6c8', c1 = '#ffc23a', side = '#c77a12', ink = '#5a2a04', halo = '#ffe27a' } = opt;
  const pad = 40;
  return makeSticker(w + pad * 2, h + pad * 2, g => {
    // halo glow
    g.save(); g.globalCompositeOperation = 'source-over';
    const hg = g.createRadialGradient(0, 0, w * 0.25, 0, 0, w * 0.95);
    hg.addColorStop(0, rgba(halo, 0.95 * lit)); hg.addColorStop(0.55, rgba('#ffb02e', 0.5 * lit)); hg.addColorStop(1, 'rgba(255,170,40,0)');
    g.fillStyle = hg; g.beginPath(); g.arc(0, 0, w * 0.95, 0, 7); g.fill(); g.restore();
    const r = Math.min(w, h) * 0.2, sk = Math.min(w, h) * 0.09;
    g.beginPath(); g.roundRect(-w / 2, -h / 2 + sk, w, h - sk, r); g.fillStyle = side; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5a2a04'; g.stroke();
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - sk - 4, r); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5a2a04'; g.stroke();
    g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(h * 0.6)}px Vazirmatn`;
    g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fffbe6'; g.strokeText(label, 0, -sk * 0.45 + 4);
    g.fillStyle = ink; g.fillText(label, 0, -sk * 0.45 + 4); g.restore();
    // sparkle
    g.save(); g.translate(w * 0.32, -h * 0.42); g.fillStyle = '#fffbe6';
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? 6 : 26 * (0.5 + 0.5 * lit); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore();
  }, { outline: 12, blur: 26, offsetY: 10, doubleOutline: 0 });
}

// ---------- soft glow disc (for lit keys / stars) ----------
export function glowDiscSt(r = 220, color = '#ffe27a', opt = {}) {
  const { core = 0.95, edge = 0.0 } = opt;
  return makeSticker(r * 2, r * 2, g => {
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    gr.addColorStop(0, rgba(color, core)); gr.addColorStop(0.45, rgba(color, 0.55)); gr.addColorStop(1, rgba(color, edge));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  }, { outline: 0, blur: 0, offsetY: 0 });
}

// ---------- smartphone with on-screen QWERTY keyboard ----------
export function phoneSt(opt = {}) {
  const { W = 470, H = 900 } = opt;
  const rows = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']];
  return makeSticker(W, H, g => {
    const hw = W / 2, hh = H / 2;
    // body
    g.beginPath(); g.roundRect(-hw, -hh, W, H, 62);
    const bg = g.createLinearGradient(-hw, -hh, hw, hh); bg.addColorStop(0, '#3a3f55'); bg.addColorStop(0.5, '#1a1d2e'); bg.addColorStop(1, '#2c3044');
    g.fillStyle = bg; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0a0b14'; g.stroke();
    // screen
    const sx = -hw + 22, sy = -hh + 22, sw = W - 44, sh = H - 44;
    g.beginPath(); g.roundRect(sx, sy, sw, sh, 42);
    const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, '#e9f2fb'); sg.addColorStop(0.55, '#dfeaf6'); sg.addColorStop(0.56, '#aeb6c8'); sg.addColorStop(1, '#8e96ab');
    g.fillStyle = sg; g.fill(); g.lineWidth = 5; g.strokeStyle = '#0a0b14'; g.stroke();
    // status + chat bubbles
    g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 42); g.clip();
    g.fillStyle = '#1a1d2e'; g.beginPath(); g.roundRect(-sw * 0.16, sy + 16, sw * 0.32, 26, 13); g.fill();
    g.fillStyle = '#3f8cff'; g.beginPath(); g.roundRect(sw * 0.06, sy + 78, sw * 0.62, 58, 22); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-sw * 0.46, sy + 150, sw * 0.56, 58, 22); g.fill();
    g.fillStyle = '#3f8cff'; g.beginPath(); g.roundRect(sw * 0.18, sy + 222, sw * 0.5, 58, 22); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-sw * 0.62, sy + 294, sw * 0.6, 58, 22); g.fill();
    // keyboard panel
    const ky0 = -hh + H * 0.56;
    const kg = g.createLinearGradient(0, ky0, 0, hh); kg.addColorStop(0, '#c3c9d8'); kg.addColorStop(1, '#9aa2b8');
    g.fillStyle = kg; g.fillRect(sx, ky0, sw, hh - ky0);
    const kh = 62, kgap = 9, kw = (sw - kgap * 12) / 10.4;
    let kx0 = sx + kgap * 0.5, ky = ky0 + 14;
    rows.forEach((row, ri) => {
      const off = ri === 1 ? kw * 0.35 : 0; let x = kx0 + off + (ri === 2 ? kw * 0.5 : 0);
      row.forEach(ch => {
        g.beginPath(); g.roundRect(x, ky, kw, kh, 11); g.fillStyle = '#f7f8fb'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#6c7488'; g.stroke();
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 4, ky + kh - 9, kw - 8, 5);
        g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(kh * 0.5)}px Vazirmatn`; g.fillStyle = '#1a1d2e'; g.fillText(ch, x + kw / 2, ky + kh * 0.46); g.restore();
        x += kw + kgap;
      });
      ky += kh + kgap + 4;
    });
    // bottom row: space
    const bw = sw * 0.5;
    g.beginPath(); g.roundRect(-bw / 2, ky, bw, kh, 11); g.fillStyle = '#f7f8fb'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#6c7488'; g.stroke();
    g.restore();
    // notch
    g.fillStyle = '#0a0b14'; g.beginPath(); g.roundRect(-sw * 0.16, sy + 13, sw * 0.32, 30, 15); g.fill();
  }, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 });
}
// geometry of the phone's qwerty rows in local design px (for flying-key endpoints)
export function phoneKeyGeom(opt = {}) {
  const { W = 470, H = 900 } = opt; const rows = [['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], ['z', 'x', 'c', 'v', 'b', 'n', 'm']];
  const sw = W - 44, kh = 62, kgap = 9, kw = (sw - kgap * 12) / 10.4; const out = {};
  let ky = -H / 2 + H * 0.56 + 14;
  rows.forEach((row, ri) => {
    const off = ri === 1 ? kw * 0.35 : 0; let x = -sw / 2 + kgap * 0.5 + off + (ri === 2 ? kw * 0.5 : 0);
    row.forEach(ch => { out[ch.toUpperCase()] = { x: x + kw / 2, y: ky + kh / 2, w: kw, h: kh }; x += kw + kgap; });
    ky += kh + kgap + 4;
  });
  return out;
}

// ---------- little icon chips ----------
export function glyphSt(kind, r = 110, opt = {}) {
  const { c0 = '#fff6e0', c1 = '#ffd9a8', rim = '#3a2410', ink = '#3a1e06' } = opt;
  return makeSticker(r * 2 + 12, r * 2 + 12, g => {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
    g.save(); g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = r * 0.13;
    if (kind === 'question') { g.font = `900 ${Math.round(r * 1.25)}px Vazirmatn`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('؟', 0, 4); }
    else if (kind === 'bolt') { g.beginPath(); g.moveTo(r * 0.16, -r * 0.62); g.lineTo(-r * 0.32, r * 0.06); g.lineTo(-r * 0.02, r * 0.06); g.lineTo(-r * 0.16, r * 0.62); g.lineTo(r * 0.32, -r * 0.08); g.lineTo(r * 0.02, -r * 0.08); g.closePath(); g.fillStyle = '#ffc21a'; g.fill(); g.lineWidth = r * 0.08; g.stroke(); }
    else if (kind === 'hand') { // pointing/typing finger taps
      g.beginPath(); g.roundRect(-r * 0.16, -r * 0.6, r * 0.32, r * 0.8, r * 0.16); g.fillStyle = '#f6c8a0'; g.fill(); g.stroke();
      g.beginPath(); g.roundRect(-r * 0.42, -r * 0.1, r * 0.84, r * 0.62, r * 0.24); g.fillStyle = '#f6c8a0'; g.fill(); g.stroke();
    }
    else if (kind === 'sloth' || kind === 'turtle') { // slow: snail-ish spiral
      g.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 4.2, rr = r * (0.1 + i / 60 * 0.5); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = '#8a4a12'; g.lineWidth = r * 0.14; g.stroke();
    }
    else if (kind === 'wrench') { g.translate(-r * 0.05, 0); g.rotate(-0.78); g.beginPath(); g.roundRect(-r * 0.12, -r * 0.2, r * 0.24, r * 0.82, r * 0.08); g.fillStyle = '#9aa4b2'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -r * 0.34, r * 0.3, 0.5, Math.PI * 2 - 0.5); g.fillStyle = '#9aa4b2'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -r * 0.34, r * 0.16, 0.4, Math.PI * 2 - 0.4); g.fillStyle = '#fff6e0'; g.fill(); }
    else if (kind === 'morse') { // telegraph key + waves
      g.beginPath(); g.moveTo(-r * 0.55, r * 0.42); g.lineTo(r * 0.5, r * 0.42); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.3, r * 0.3); g.lineTo(r * 0.12, -r * 0.12); g.lineWidth = r * 0.16; g.stroke();
      g.beginPath(); g.arc(r * 0.2, -r * 0.22, r * 0.2, 0, 7); g.fillStyle = '#c9831f'; g.fill(); g.lineWidth = r * 0.09; g.stroke();
      for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(r * 0.3, -r * 0.28, r * (0.36 + i * 0.2), -1.15, -0.1); g.strokeStyle = '#c62828'; g.lineWidth = r * 0.09; g.stroke(); }
    }
    else if (kind === 'pin') { g.beginPath(); g.moveTo(0, r * 0.6); g.bezierCurveTo(-r * 0.55, r * 0.1, -r * 0.5, -r * 0.55, 0, -r * 0.55); g.bezierCurveTo(r * 0.5, -r * 0.55, r * 0.55, r * 0.1, 0, r * 0.6); g.closePath(); g.fillStyle = '#d6453a'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -r * 0.18, r * 0.17, 0, 7); g.fillStyle = '#fff6e0'; g.fill(); g.lineWidth = r * 0.07; g.stroke(); }
    else if (kind === 'check') { g.beginPath(); g.moveTo(-r * 0.42, 0.02 * r); g.lineTo(-r * 0.1, r * 0.36); g.lineTo(r * 0.46, -r * 0.34); g.strokeStyle = '#1f8a3a'; g.lineWidth = r * 0.2; g.stroke(); }
    else if (kind === 'cross') { g.beginPath(); g.moveTo(-r * 0.38, -r * 0.38); g.lineTo(r * 0.38, r * 0.38); g.moveTo(r * 0.38, -r * 0.38); g.lineTo(-r * 0.38, r * 0.38); g.strokeStyle = '#c62828'; g.lineWidth = r * 0.2; g.stroke(); }
    else if (kind === 'scroll') { // legend scroll
      g.beginPath(); g.roundRect(-r * 0.5, -r * 0.42, r, r * 0.84, r * 0.1); g.fillStyle = '#f3e3bd'; g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-r * 0.6, -r * 0.42); g.lineTo(r * 0.6, -r * 0.42); g.moveTo(-r * 0.6, r * 0.42); g.lineTo(r * 0.6, r * 0.42); g.lineWidth = r * 0.14; g.strokeStyle = '#b98a3a'; g.stroke();
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-r * 0.32, -r * 0.18 + i * r * 0.18); g.lineTo(r * 0.32, -r * 0.18 + i * r * 0.18); g.lineWidth = r * 0.07; g.strokeStyle = '#5a3a1a'; g.stroke(); }
    }
    else if (kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, rr = i % 2 ? r * 0.3 : r * 0.58; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd24a'; g.fill(); g.stroke(); }
    else if (kind === 'year') { g.font = `900 ${Math.round(r * 0.62)}px Vazirmatn`; g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1868', 0, 4); }
    g.restore();
  }, { ...O, outline: 12, blur: 20, offsetY: 12 });
}

// ---------- loose-key layout (keys are separate stickers that fly): slot positions in board-local coords ----------
export function layoutSlots(rows, m) {
  const { kw, kh, gap, rgap, pad } = m;
  const rowW = rows.map(r => r.length * kw + (r.length - 1) * gap);
  const maxW = Math.max(...rowW);
  const boardW = maxW + 2 * pad + 12, boardH = rows.length * kh + (rows.length - 1) * rgap + 2 * pad + 12;
  const slots = {};
  rows.forEach((row, ri) => { const x0 = -rowW[ri] / 2; [...row].forEach((ch, i) => { slots[ch] = { x: x0 + i * (kw + gap) + kw / 2, y: -boardH / 2 + pad + ri * (kh + rgap) + kh / 2 }; }); });
  return { boardW, boardH, slots };
}
export function boardSt(boardW, boardH, opt = {}) {
  const { board = '#2b2622', board2 = '#171412', rim = '#3a2410' } = opt;
  return makeSticker(boardW, boardH, g => {
    g.beginPath(); g.roundRect(-boardW / 2, -boardH / 2, boardW, boardH, 34);
    const bg = g.createLinearGradient(0, -boardH / 2, 0, boardH / 2); bg.addColorStop(0, board); bg.addColorStop(1, board2);
    g.fillStyle = bg; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-boardW / 2 + 12, -boardH / 2 + 12, boardW - 24, boardH - 24, 24); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,226,170,0.22)'; g.stroke();
  }, { ...O, outline: 13 });
}
// small soft ring (gold) used to highlight a key
export function ringSt(r = 70, col = '#ffd24a', lw = 12) {
  return makeSticker(r * 2 + 24, r * 2 + 24, g => {
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = lw; g.strokeStyle = col; g.stroke();
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = lw * 0.4; g.strokeStyle = '#fffbe6'; g.stroke();
  }, { outline: 0, blur: 14, offsetY: 6, shadow: 'rgba(120,70,10,0.55)' });
}

const SERIF = '"Times New Roman", "Georgia", serif';
// typewriter paper sheet sticker with typed lines
export function sheetSt(w, h, lines, opt = {}) {
  const { px = 54, ink = '#2a2238', fill = '#fbf5e2', fill2 = '#efe2c2', seed = 3, font = SERIF, strike = null } = opt;
  return makeSticker(w, h, g => {
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 10); const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, fill); gr.addColorStop(1, fill2); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = '#6b5a3a'; g.stroke();
    g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.strokeStyle = ink;
    const n = lines.length; const lh = (h - 60) / Math.max(n, 1);
    lines.forEach((ln, i) => {
      const y = -h / 2 + 30 + lh * (i + 0.5); g.font = `700 ${ln.px || px}px ${ln.font || font}`;
      g.fillText(ln.t, 0, y + (ln.dy || 0));
      if (ln.strike) { const tw = g.measureText(ln.t).width; g.beginPath(); g.moveTo(-tw / 2 - 8, y + 4); g.lineTo(tw / 2 + 8, y - 2); g.lineWidth = 6; g.strokeStyle = '#c62828'; g.stroke(); g.fillStyle = ink; }
    });
    g.restore();
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}
// typebar: lever + type slug at the top end; drawn along -y, pivot at bottom (ax, ay = bottom centre)
export function typebarSt(len = 340, opt = {}) {
  const { col = '#2c2c36', col2 = '#4a4a58', slug = '#b9b4a6', line = '#0c0c12', w = 26, pad = 20, cloth = null } = opt;
  const Wc = w * 2 + pad * 2, Hc = len + 64;
  return makeSticker(Wc, Hc, g => {
    const y0 = Hc / 2 - 30; const y1 = y0 - len;
    // lever
    g.beginPath(); g.moveTo(-w * 0.42, y0); g.lineTo(-w * 0.30, y1 + 10); g.lineTo(w * 0.30, y1 + 10); g.lineTo(w * 0.42, y0); g.closePath();
    const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#15151c'); gr.addColorStop(0.45, col2); gr.addColorStop(1, '#15151c'); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.lineJoin = 'round'; g.stroke();
    // type slug (rectangular die with the letter)
    g.beginPath(); g.roundRect(-w * 0.95, y1 - 30, w * 1.9, 52, 9); const sg = g.createLinearGradient(0, y1 - 30, 0, y1 + 22); sg.addColorStop(0, '#f1e2b8'); sg.addColorStop(0.5, slug); sg.addColorStop(1, '#6f6a60'); g.fillStyle = sg; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
    g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(w * 0.95)}px ${SERIF}`;
    g.lineWidth = 3; g.strokeStyle = '#fffbe8'; g.strokeText(opt.letter || '', 0, y1 - 3); g.fillStyle = '#2a1a0e'; g.fillText(opt.letter || '', 0, y1 - 3); g.restore();
    if (cloth) { g.beginPath(); g.ellipse(0, y0 - len * 0.45, w * 0.8, 26, 0, 0, 7); g.fillStyle = cloth; g.fill(); g.lineWidth = 4; g.strokeStyle = line; g.stroke(); }
  }, { outline: 9, blur: 14, offsetY: 9, doubleOutline: 2 });
}


// place a full-frame canvas layer drawn in screen coords at its exact position (independent of stickers)
export function placeFrame(L) { L.st && placeSticker(L, 540, 960, { scale: 1, rot: 0, alpha: 1 }); }

// ---------- dark keyboard backplate (plain rounded rect; keys are separate stickers placed on it) ----------
export function backplateSt(W, H, opt = {}) {
  const { c0 = '#2b2622', c1 = '#171412', rim = '#3a2410', glow = 'rgba(255,226,170,0.22)' } = opt;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 34);
    const bg = g.createLinearGradient(0, -H / 2, 0, H / 2); bg.addColorStop(0, c0); bg.addColorStop(1, c1);
    g.fillStyle = bg; g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 12, -H / 2 + 12, W - 24, H - 24, 24); g.lineWidth = 2.5; g.strokeStyle = glow; g.stroke();
  }, { ...O, outline: 13 });
}
