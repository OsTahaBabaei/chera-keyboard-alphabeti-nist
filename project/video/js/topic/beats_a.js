// topic/beats_a.js — B1 hook (QWERTY closeup), B2 alphabet boards, B3 Sholes 1868 piano, B4 the legend (typebars jam), B4b slowed down.
import { stage, beat, addFull, addRect, mkDyn } from '../style/core.js';
import { W, H } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow } from '../style/paint.js';
import { makeSticker, addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS } from '../style/sticker.js';
import { windowPlace } from './kit.js';
import { addPaper, addTaz, lazy, addChar, placeChar, ramp, hideLayer } from './common.js';
import { fitPx, inkText, goldText, textW, makeStickerFromCanvas } from './kit.js';
import { capsuleSt, ribbonSt, stampSt, sparkSt, burstSt, arrowSt, tagSt, legendSt } from './deco.js';
import { keyRowsSt, keycapSt, kbSlots, KB_ROWS, KB_OPT, photoSt, pianoSt, glowKeySt, glyphSt, layoutSlots, boardSt, backplateSt, ringSt, LAT, typebarSt, sheetSt } from './art.js';
import { img } from './assets.js';

const SERIF = '"Times New Roman", "Georgia", serif';
// ---------- shared helpers ----------
function pose(t, arr) { let cur = null; for (const [t0, L] of arr) if (t >= t0) cur = L; for (const [, L] of arr) if (L !== cur) hideLayer(L); return cur; }
// spring overshoot 0→1 (u in 0..1)
const backOut = u => { u = clamp(u); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
// place a bar sticker (drawn pointing up, pivot at its bottom end) rotated about its pivot
function placeBar(L, px, py, ang, scale, alpha = 1, jx = 0, jy = 0) { const d = (L.st.H / 2 - 30) * scale; placeSticker(L, px + jx + d * Math.sin(ang), py + jy - d * Math.cos(ang), { scale, rot: ang, alpha }); }
// arc flight position between a and b with height h
function flight(ax, ay, bx, by, u, h) { const e = easeInOut(clamp(u)); return { x: lerp(ax, bx, e), y: lerp(ay, by, e) - Math.sin(Math.PI * clamp(u)) * h, rot: Math.sin(Math.PI * clamp(u)) * 0.8, z: Math.sin(Math.PI * clamp(u)) }; }
// ============================================================================================
// B1 — HOOK: 0.00 – 4.47. Closeup of a real keyboard → «Q» → «W» and the question mark
// ============================================================================================
{
  const kbPhoto = lazy(() => photoSt('kbphoto', 820, 760, { mat: 18, shape: 'rect', tilt: 0, tape: '#e9c46a', caption: '' }));
  const qKey = lazy(() => keycapSt('Q', 300, 300, { c0: '#fffbe9', c1: '#f1e2b0', side: '#c2a460', px: 170 }));
  const wKey = lazy(() => keycapSt('W', 300, 300, { c0: '#fffbe9', c1: '#f1e2b0', side: '#c2a460', px: 170 }));
  const qMark = lazy(() => makeSticker(300, 420, g => {
    // big comic question mark + exclamation, drawn with strokes
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-70, -80); g.bezierCurveTo(-90, -190, 90, -200, 84, -96); g.bezierCurveTo(80, -30, -2, -18, -4, 62); g.lineWidth = 54; g.strokeStyle = '#3a1410'; g.stroke();
    g.beginPath(); g.moveTo(-70, -80); g.bezierCurveTo(-90, -190, 90, -200, 84, -96); g.bezierCurveTo(80, -30, -2, -18, -4, 62); g.lineWidth = 30; g.strokeStyle = '#ffd24a'; g.stroke();
    g.beginPath(); g.arc(-4, 132, 22, 0, 7); g.fillStyle = '#ffd24a'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a1410'; g.stroke();
    g.restore();
  }, { outline: 14, blur: 24, offsetY: 14 }));

  beat({
    id: 'b1_hook', start: 0.0, end: 4.47,
    build() {
      addPaper('b1_paper', { base: '#e6ddd0', seed: 21, wash: [[0, '#141a4e', 0.86], [0.5, '#233d78', 0.72], [1, '#3f76a8', 0.55]], watermark: [540, 860, 470, 0.10, 'cold'], stars: 80, starColor: '#fff3cf', starSeed: 4 });
      addTaz('b1_taz', 'cold');
      this.kb = addSticker('b1_kb', kbPhoto(), -30, { renderOrder: 2 });
      this.q = addSticker('b1_q', qKey(), 70, { renderOrder: 8 });
      this.w = addSticker('b1_w', wKey(), 70, { renderOrder: 8 });
      this.qm = addSticker('b1_qm', qMark(), 80, { renderOrder: 9 });
      this.chSur = addChar('b1_sur', 'surprise', 850, 14);
      this.chPoint = addChar('b1_pt', 'point', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.47, u = t / D, j = smJitter(gt, 2, 1.0);
      stage.setCamera({ x: lerp(-10, 10, smooth(u)) + j.dx * 0.5, y: lerp(14, -10, smooth(u)) + j.dy * 0.5, dz: lerp(-30, 120, smooth(u)), zoom: lerp(1.02, 1.10, easeOut(u)), roll: lerp(-0.02, 0.01, u) + j.rot * 0.3 });
      // photo card (closeup) pops big, drifts up
      const p0 = popState(t, -0.12, { dur: 0.42, seed: 4, rotAmp: 0.10 });
      if (p0) placeSticker(this.kb, 540 + j.dx + lerp(0, 16, smooth(u)), 1090 - lerp(0, 40, smooth(u)) + j.dy, { scale: 1.02 * p0.sx, rot: -0.035 + 0.02 * Math.sin(t * 1.3) + j.rot + p0.rot, alpha: p0.alpha });
      // Q key at 2.80, W key at 3.34 — both hop up into the upper zone; Q flies on to the left when W arrives
      const tQ = 2.80, tW = 3.34;
      const pq = popState(t, tQ, { dur: 0.32, seed: 3, rotAmp: 0.35, bounce: 0.12 });
      if (pq) {
        const mv = smooth(clamp((t - tW) / 0.36));
        placeSticker(this.q, lerp(690, 372, mv) + j.dx, lerp(520, 500, mv) + j.dy - Math.abs(Math.sin(clamp((t - tQ) * 5.2) * Math.PI)) * 16, { scale: 0.98 * pq.sx, rot: lerp(0.07, -0.13, mv) + j.rot + pq.rot, alpha: pq.alpha });
      } else this.q.mesh.visible = false;
      const pw = popState(t, tW, { dur: 0.32, seed: 6, rotAmp: 0.35, bounce: 0.12 });
      if (pw) placeSticker(this.w, 668 + j.dx, 520 + j.dy - Math.abs(Math.sin(clamp((t - tW) * 5.2) * Math.PI)) * 16, { scale: 0.98 * pw.sx, rot: 0.08 + j.rot + pw.rot, alpha: pw.alpha }); else this.w.mesh.visible = false;
      // «؟!» pops between/above them at 3.86
      const pqm = popState(t, 3.86, { dur: 0.26, seed: 9, rotAmp: 0.5, bounce: 0.18 });
      if (pqm) placeSticker(this.qm, 540 + j.dx, 330 + j.dy, { scale: 0.86 * pqm.sx, rot: 0.14 + j.rot + pqm.rot, alpha: pqm.alpha }); else this.qm.mesh.visible = false;
      // narrator bottom-left: pointing «نگاه کن» → surprised → pointing at the keys → smug
      const L = pose(t, [[0, this.chPoint], [1.05, this.chSur], [2.6, this.chPoint]]);
      const t0N = t < 1.05 ? -0.25 : t < 2.6 ? 1.05 : 2.6;
      placeChar(L, 150, 1650, t, t0N, { bob: 5, seed: 1, gt, scale: 0.94, dur: 0.30, rotAmp: 0.07 });
      ctx.ov.tint = ['#1b3a86', 0.20, 'soft-light'];
      ctx.ov.bokeh = { color: '#cfe6ff', n: 12, alpha: 0.20, t: gt, seed: 3 };
      ctx.ov.motes = { n: 26, color: '#ffe2a0', seed: 2, speed: 0.7, alpha: 0.5, drift: 22 };
      ctx.ov.vignette = 0.52;
      ctx.ov.flash = [0.0, '#ffffff'];
      none();
    }
  });
  function none() { }
}

// ============================================================================================
// B2 — ALPHABET: 4.47 – 7.57 (bright digital). Two boards: the first models were nearly alphabetical
// ============================================================================================
{
  const ALPHA = ['ABCDEFGHIJ', 'KLMNOPQRS', 'TUVWXYZ'];
  const M = { kw: 74, kh: 74, gap: 9, rgap: 12, pad: 22 };
  const lay = layoutSlots(ALPHA, M);
  const boardA = lazy(() => backplateSt(lay.boardW, lay.boardH, { c0: '#f7fbff', c1: '#cfe2f2', rim: '#1f5a86', glow: 'rgba(255,255,255,0.8)' }));
  const keysA = lazy(() => ALPHA.flatMap(r => [...r]).map(ch => ({ ch, st: keycapSt(ch, M.kw, M.kh, { px: 42, outline: 8 }) })));
  const kbB = lazy(() => keyRowsSt(KB_ROWS, { kw: 72, kh: 72, gap: 9, rgap: 12, pad: 24 }));
  const tagPiano = lazy(() => tagSt('مثل پیانو', { px: 56, fill: '#fff3d6', fill2: '#f0d18a', ink: '#4a2208' }));
  const A = { x: 540, y: 650 }, B = { x: 548, y: 1210 };
  beat({
    id: 'b2_alpha', start: 4.47, end: 7.57,
    build() {
      addPaper('b2_paper', { base: '#eaf2f8', seed: 31, wash: [[0, '#1565c0', 0.50], [0.5, '#38a3e0', 0.36], [1, '#9be7f5', 0.42]], watermark: [540, 760, 440, 0.10, 'turq'], stars: 0 });
      addTaz('b2_taz', 'gold');
      this.boardA = addSticker('b2_boardA', boardA(), 8, { renderOrder: 3 });
  
      this.kbB = addSticker('b2_kbB', kbB(), 20, { renderOrder: 6 });
      this.keysA = keysA().map((k) => ({ ch: k.ch, L: addSticker('b2_ka_' + k.ch, k.st, 20, { renderOrder: 4 }) }));
      this.tag = addSticker('b2_tag', tagPiano(), 80, { renderOrder: 8 });
      this.chThink = addChar('b2_think', 'think', 850, 14);
      this.chExplain = addChar('b2_explain', 'explain', 850, 14);
      this.chSmug = addChar('b2_smug', 'smug', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 7.57 - 4.47, u = t / D, j = smJitter(gt, 5, 1.0);
      stage.setCamera({ x: lerp(8, -8, smooth(u)) + j.dx * 0.5, y: lerp(10, -6, smooth(u)) + j.dy * 0.5, dz: lerp(10, 80, smooth(u)), zoom: lerp(1.0, 1.05, smooth(u)), roll: j.rot * 0.3 });
      // board A pops 0.0; its keys pop in alphabet order 0.10 → 0.62
      const pa = popState(t, -0.1, { dur: 0.36, seed: 2, rotAmp: 0.08 });
      if (pa) placeSticker(this.boardA, A.x + j.dx, A.y + j.dy, { scale: 1.06 * pa.sx, rot: -0.02 + j.rot + pa.rot, alpha: pa.alpha }); else this.boardA.mesh.visible = false;
      const hopStart = 1.05, hopDur = 0.30, hopStep = 0.27, order = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
      this.keysA.forEach(({ ch, L }, i) => {
        const p = popState(t, 0.06 + i * 0.014, { dur: 0.22, seed: i + 1, rotAmp: 0.3 });
        if (!p || !pa) { L.mesh.visible = false; return; }
        const s = lay.slots[ch]; let x = A.x + s.x * 1.06, y = A.y + s.y * 1.06, sc = 1.06 * p.sx * pa.sx, rot = p.rot * 0.5;
        // the bright key «A» hops along A→G to show the alphabetical order (t≈5.5 → 7.4)
        if (ch === 'A' && t > hopStart) {
          const hp = (t - hopStart) / hopStep; const hi = Math.min(Math.floor(hp), order.length - 2); const hu = clamp(hp - hi, 0, 1); const e = easeInOut(hu);
          const s0 = lay.slots[order[hi]], s1 = lay.slots[order[hi + 1]];
          x = A.x + lerp(s0.x, s1.x, e) * 1.06; y = A.y + lerp(s0.y, s1.y, e) * 1.06 - Math.sin(Math.PI * hu) * 64; sc *= 1.22; rot += Math.sin(Math.PI * hu) * 0.25;
        }
        placeSticker(L, x + j.dx, y + j.dy, { scale: sc, rot: rot + j.rot, alpha: p.alpha * pa.alpha });
      });
      // QWERTY board pops at 1.1 («مدل‌ها» 1.1 → t=5.6) for contrast
      const pb = popState(t, 1.05, { dur: 0.38, seed: 7, rotAmp: 0.14, bounce: 0.10 });
      if (pb) placeSticker(this.kbB, B.x + j.dx, B.y + j.dy, { scale: 1.0 * pb.sx, rot: 0.03 + j.rot + pb.rot, alpha: pb.alpha }); else this.kbB.mesh.visible = false;
      // small bright tag on the alphabet board «تقریباً الفبایی!» pops at 1.9 (t=6.37 «الفبایی»)
      windowPlace(this.tag, 548 + j.dx, 990 + j.dy, t, 1.86, null, { scale: 0.9, rot: -0.05, seed: 5, dur: 0.3, rotAmp: 0.3 });
      const L = pose(t, [[0, this.chThink], [0.45, this.chExplain], [2.35, this.chSmug]]);
      placeChar(L, 150, 1650, t, t < 0.45 ? -0.25 : t < 2.35 ? 0.45 : 2.35, { bob: 5, seed: 2, gt, scale: 0.94, dur: 0.30, rotAmp: 0.07 });
      ctx.ov.tint = ['#58c8ff', 0.10, 'soft-light'];
      ctx.ov.motes = { n: 34, color: '#d8f4ff', seed: 5, speed: 0.9, alpha: 0.55, drift: 26 };
      ctx.ov.bokeh = { color: '#e6f8ff', n: 12, alpha: 0.24, t: gt, seed: 6 };
      ctx.ov.vignette = 0.40;
    }
  });
}

// ============================================================================================
// B3 — SHOLES 1868: 7.57 – 14.66 (sepia). numbered date, portrait, typewriter, piano keys
// ============================================================================================
{
  const NUM = ['۱', '۸', '۶', '۸'];
  const numKey = lazy(() => {
    const cs = makeCanvas(520, 190), g = cs.getContext('2d');
    const w = 124, h = 168, gap = 12, x0 = (520 - (w * 4 + gap * 3)) / 2;
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * (w + gap), y = 12;
      g.beginPath(); g.roundRect(x, y, w, h, 26); g.fillStyle = '#fbf3dc'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#4a3016'; g.stroke();
      g.beginPath(); g.roundRect(x + 6, y + 6, w - 12, h - 40, 20); g.lineWidth = 3; g.strokeStyle = 'rgba(140,100,50,0.5)'; g.stroke();
      inkText(g, NUM[i], x + w / 2, y + h * 0.42, 104, { fill: '#3a2210' });
    }
    return makeStickerFromCanvas(cs, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
  });
  const port = lazy(() => photoSt('sholes', 400, 480, { mat: 18, shape: 'oval', tape: null, caption: '' }));
  const tw1 = lazy(() => photoSt('tw1', 560, 470, { mat: 16, tape: '#b98b4e', tapeRot: -0.04 }));
  const tw2 = lazy(() => photoSt('tw2', 430, 400, { mat: 14, tape: '#c79a5c', tapeRot: 0.05 }));
  const piano = lazy(() => pianoSt(14, { kw: 60, kh: 220, labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'] }));
  const tag1868 = lazy(() => capsuleSt('کریستوفر شولز', { px: 56, fill: '#fff3d6', fill2: '#e7cf9a', rim: '#4a3016', ink: '#3a2210' }));
  beat({
    id: 'b3_sholes', start: 7.57, end: 14.66,
    build() {
      addPaper('b3_paper', { base: '#efe0c2', seed: 41, wash: [[0, '#a9783e', 0.50], [0.45, '#c99a5a', 0.34], [1, '#f2dfae', 0.30]], watermark: [540, 860, 470, 0.10, 'gold'], stars: 0 });
      addTaz('b3_taz', 'gold');
      this.num = addSticker('b3_num', numKey(), 60, { renderOrder: 8 });
      this.port = addSticker('b3_port', port(), 30, { renderOrder: 5 });
      this.tw1 = addSticker('b3_tw1', tw1(), 24, { renderOrder: 4 });
      this.tw2 = addSticker('b3_tw2', tw2(), 26, { renderOrder: 4 });
      this.piano = addSticker('b3_piano', piano(), 80, { renderOrder: 9 });
      this.tag = addSticker('b3_tag', tag1868(), 86, { renderOrder: 10 });
      this.chThink = addChar('b3_think', 'think', 780, 14);
      this.chExplain = addChar('b3_explain', 'explain', 780, 14);
      this.chPoint = addChar('b3_point', 'point', 780, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 14.66 - 7.57, u = t / D, j = smJitter(gt, 8, 1.0);
      stage.setCamera({ x: lerp(-10, 8, smooth(u)) + j.dx * 0.5, y: lerp(8, -10, smooth(u)) + j.dy * 0.5, dz: lerp(0, 110, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: j.rot * 0.3 });
      // «۱۸۶۸» number pops 0.0 (t=7.57) and sits top-centre; small bounce on each digit word (7.78, 8.01…)
      const pn = popState(t, 0.0, { dur: 0.34, seed: 3, rotAmp: 0.2, bounce: 0.12 });
      const nb = Math.max(0, Math.sin(clamp((t - 0.15) * 6.2) * Math.PI)) * (t < 0.75 ? 0.05 : 0);
      if (pn) placeSticker(this.num, 540 + j.dx, 380 + j.dy, { scale: 1.0 * pn.sx * (1 + nb), rot: -0.025 + j.rot + pn.rot, alpha: pn.alpha }); else this.num.mesh.visible = false;
      // portrait 1.35 (کریستوفر) left; tag 1.45; pops out at 4.6
      windowPlace(this.port, 285 + j.dx, 650 + j.dy, t, 1.32, 4.72, { scale: 0.74, rot: -0.05, seed: 4, dur: 0.34 });
      windowPlace(this.tag, 735 + j.dx, 600 + j.dy, t, 1.42, 4.72, { scale: 0.88, rot: 0.04, seed: 5, dur: 0.3 });
      // typewriter photo 2.62 (ماشین تحریری) centre; then second machine 4.9 (slight left), vertical stack for the piano part
      const twA = windowPlace(this.tw1, 560 + j.dx, 930 + j.dy, t, 2.56, 4.98, { scale: 0.74, rot: 0.02, seed: 6, dur: 0.36 });
      if (twA > 0 && t >= 5.0 - 0.28) { /* peeled */ }
      // after 5.0 (t≈12.57) a clean stage for the piano: smaller machine photo at right
      windowPlace(this.tw2, 610 + j.dx, 520 + j.dy, t, 5.12, null, { scale: 0.62, rot: 0.05, seed: 7, dur: 0.34 });
      // piano: keys slide in at «دکمه‌هاش» 3.75, keys «play» at «پیانو» 4.35
      const pp = popState(t, 3.72, { dur: 0.40, seed: 8, rotAmp: 0.10, bounce: 0.10 });
      if (pp) {
        const wav = smooth(clamp((t - 4.25) / 0.25));
        const play = wav * (0.5 + 0.5 * Math.sin((t - 4.25) * 16));
        placeSticker(this.piano, 520 + j.dx + lerp(40, 0, smooth(clamp((t - 3.72) / 0.4))), 980 + j.dy + play * 14, { scale: 0.90 * pp.sx, rot: -0.035 + play * 0.02 + j.rot + pp.rot, alpha: pp.alpha });
      } else this.piano.mesh.visible = false;
      const L = pose(t, [[0, this.chThink], [0.3, this.chExplain], [2.6, this.chPoint], [5.1, this.chThink]]);
      placeChar(L, 150, 1650, t, t < 0.3 ? -0.25 : t < 2.6 ? 0.3 : t < 5.1 ? 2.6 : 5.1, { bob: 4, seed: 3, gt, scale: 0.90, dur: 0.30, rotAmp: 0.06 });
      ctx.ov.tint = ['#d9a441', lerp(0.10, 0.22, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 30, color: '#ffe2a0', seed: 8, speed: 0.6, alpha: 0.6, drift: 18 };
      ctx.ov.vignette = 0.50; ctx.ov.vignetteColor = '#2a1608';
    }
  });
}

// ============================================================================================
// B4 — THE LEGEND: 14.66 – 18.73 (warm sepia, amber). «داستان معروف می‌گه…» sheet + fast typebars, they JAM
// ============================================================================================
{
  const LEGEND = ['A', 'S', 'D', 'F', 'G', 'E', 'R'];
  const jamSheet = lazy(() => sheetSt(620, 440, [{ t: 'THE QUICK BROWN FOX', px: 46 }, { t: 'JUMPS OVER THE LAZY DOG', px: 46 }, { t: 'ASDFGHJKL QWERTYUIOP', px: 46 }], { seed: 4 }));
  const bars = LEGEND.map((ch, i) => lazy(() => typebarSt(400, { letter: ch, w: 34 })));
  const jamStar = lazy(() => burstSt(3, '#ffd24a', '#ff6a2a', '#fff3c4', 16, 120, '#5a1a08'));
  const tagSlow = lazy(() => tagSt('عمداً کند!', { px: 58, fill: '#ffd84a', fill2: '#f0a82a', ink: '#3a1e06' }));
  const tagFast = lazy(() => tagSt('تند تند!', { px: 58, fill: '#fff3d6', fill2: '#f6b26b', ink: '#4a1e06' }));
  const bang = lazy(() => capsuleSt('گیر کرد!', { px: 64, fill: '#ffd9a8', fill2: '#ff9a5a', rim: '#5a1e08', ink: '#4a1206' }));
  beat({
    id: 'b4_legend', start: 14.66, end: 18.73,
    build() {
      addPaper('b4_paper', { base: '#f0e2c4', seed: 51, wash: [[0, '#b8602a', 0.46], [0.5, '#d98a3c', 0.30], [1, '#f6c878', 0.34]], watermark: [540, 880, 470, 0.10, 'fire'], stars: 0 });
      addTaz('b4_taz', 'fire');
      this.sheet = addSticker('b4_sheet', jamSheet(), 10, { renderOrder: 4 });
      this.bars = LEGEND.map((c, i) => addSticker('b4_bar' + i, bars[i](), 30 + i * 2, { renderOrder: 5 + i }));
      this.jam = addSticker('b4_jam', jamStar(), 70, { renderOrder: 14 });
      this.tagFast = addSticker('b4_tagFast', tagFast(), 80, { renderOrder: 15 });
      this.tagSlow = addSticker('b4_tagSlow', tagSlow(), 80, { renderOrder: 15 });
      this.bang = addSticker('b4_bang', bang(), 82, { renderOrder: 16 });
      this.chExplain = addChar('b4_explain', 'explain', 850, 14);
      this.chSur = addChar('b4_surprise', 'surprise', 850, 14);
      this.chPoint = addChar('b4_point', 'point', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 18.73 - 14.66, u = t / D, j = smJitter(gt, 11, 1.0);
      stage.setCamera({ x: lerp(10, -8, smooth(u)) + j.dx * 0.5, y: lerp(6, -8, smooth(u)) + j.dy * 0.5, dz: lerp(-10, 70, smooth(u)), zoom: lerp(1.0, 1.05, smooth(u)), roll: j.rot * 0.3 });
      // the typed sheet pops at «داستان» 14.66, sits mid; jolts when jam
      const jamT = 3.05 + 0.14; // 18.14 «گیر می‌کرد» within beat (t=18.14-14.66=3.48) -> use 3.48
      const TJ = 3.48;
      const shake = t >= TJ ? Math.exp(-(t - TJ) * 7) * Math.sin((t - TJ) * 60) : 0;
      const ps = popState(t, -0.12, { dur: 0.38, seed: 2, rotAmp: 0.08 });
      if (ps) placeSticker(this.sheet, 600 + j.dx + shake * 14, 760 + j.dy + shake * 8, { scale: 0.94 * ps.sx, rot: 0.03 + j.rot + ps.rot + shake * 0.02, alpha: ps.alpha });
      // typebars: fan out from a pivot point (typing centre) and strike the sheet; fast tapping 1.15 → 3.4, then jam at 3.48
      const PIV = { x: 600, y: 1290 };
      const speed = t < 2.3 ? lerp(0.0, 1.0, smooth(clamp((t - 1.1) / 0.5))) : lerp(1.0, 1.8, smooth(clamp((t - 2.3) / 0.8)));
      const jammed = smooth(clamp((t - TJ) / 0.10));
      this.bars.forEach((L, i) => {
        const p = popState(t, 1.05 + i * 0.05, { dur: 0.3, seed: i + 1, rotAmp: 0.2 });
        if (!p) { L.mesh.visible = false; return; }
        const a0 = -0.62 + i * (1.24 / 6); // resting fan angle
        const strike = Math.max(0, Math.sin((t * (9 + speed * 7) + i * 1.7))) * (0.5 + 0.5 * speed);
        const ang = lerp(a0 * 1.25, a0 * 0.35, strike * (1 - jammed) + 0.94 * jammed);
        placeBar(L, PIV.x + (i - 3) * 18 * jammed, PIV.y + 24 * jammed, ang + j.rot * 0.6, 1.08 * p.sx, p.alpha, j.dx, j.dy);
      });
      // jolt burst + «گیر کرد!» at 3.48
      const pj = popState(t, TJ, { dur: 0.24, seed: 6, rotAmp: 0.5, bounce: 0.2 });
      if (pj) placeSticker(this.jam, 600 + j.dx, 1040 + j.dy, { scale: 0.9 * pj.sx, rot: (t - TJ) * 2.2 + j.rot, alpha: pj.alpha * clamp(1.3 - (t - TJ) * 1.1) }); else this.jam.mesh.visible = false;
      windowPlace(this.bang, 600 + j.dx, 1040 + j.dy, t, TJ + 0.02, 3.72, { scale: 0.94, rot: -0.06, seed: 8, dur: 0.26, rotAmp: 0.3 });
      windowPlace(this.tagFast, 880 + j.dx, 1130 + j.dy, t, 1.2, 3.4, { scale: 0.84, rot: -0.10, seed: 4, dur: 0.3 });
      windowPlace(this.tagSlow, 600 + j.dx, 420 + j.dy, t, 3.72, null, { scale: 0.86, rot: 0.06, seed: 5, dur: 0.3, rotAmp: 0.3 });
      const L = pose(t, [[0, this.chExplain], [1.15, this.chSur], [2.5, this.chPoint], [3.48, this.chSur]]);
      placeChar(L, 150, 1650, t, t < 1.15 ? -0.25 : t < 2.5 ? 1.15 : t < 3.48 ? 2.5 : 3.48, { bob: 5, seed: 4, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#e0892e', lerp(0.08, 0.20, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 28, color: '#ffe6b0', seed: 9, speed: 0.8, alpha: 0.5, drift: 24 };
      ctx.ov.vignette = 0.52; ctx.ov.vignetteColor = '#2a1206';
      ctx.ov.flash = t >= TJ ? [Math.exp(-(t - TJ) * 14) * 0.35, '#ffd9a0'] : [0, '#000000'];
    }
  });
}

// ============================================================================================
// B4b — SLOWED DOWN ON PURPOSE: 18.73 – 21.82 (red-amber). keyboard made «hard» on purpose, sloth!
// ============================================================================================
{
  const kbPhoto2 = lazy(() => photoSt('kbphoto', 700, 600, { mat: 18, tape: '#d97b3a', tapeRot: 0.04 }));
  const qKeyS = lazy(() => keycapSt('Q', 170, 170, { c0: '#ffe9e0', c1: '#ffc4b0', side: '#a8483a', px: 100 }));
  const wKeyS = lazy(() => keycapSt('W', 170, 170, { c0: '#ffe9e0', c1: '#ffc4b0', side: '#a8483a', px: 100 }));
  const sloth = lazy(() => glyphSt('turtle', 100, { c0: '#ffe9d0', c1: '#ffb46a', rim: '#5a1e08' }));
  const slowTag = lazy(() => capsuleSt('کُند!', { px: 70, fill: '#ffe0c0', fill2: '#ff8e6a', rim: '#5a1e08', ink: '#4a1206' }));
  const hardTag = lazy(() => stampSt('عمداً سخت', { px: 86, color: '#c62828', W: 500, H: 170, dirty: 30 }));
  beat({
    id: 'b4b_slow', start: 18.73, end: 21.82,
    build() {
      addPaper('b4b_paper', { base: '#f2dcc0', seed: 61, wash: [[0, '#c62828', 0.40], [0.5, '#e0632e', 0.30], [1, '#f3a24a', 0.42]], watermark: [540, 900, 470, 0.10, 'fire'], stars: 0 });
      addTaz('b4b_taz', 'fire');
      this.kb = addSticker('b4b_kb', kbPhoto2(), 6, { renderOrder: 3 });
      this.q = addSticker('b4b_q', qKeyS(), 70, { renderOrder: 8 });
      this.w = addSticker('b4b_w', wKeyS(), 70, { renderOrder: 8 });
      this.sloth = addSticker('b4b_sloth', sloth(), 80, { renderOrder: 9 });
      this.slow = addSticker('b4b_slow', slowTag(), 82, { renderOrder: 10 });
      this.hard = addSticker('b4b_hard', hardTag(), 84, { renderOrder: 11 });
      this.chPoint = addChar('b4b_point', 'point', 850, 14);
      this.chSmug = addChar('b4b_smug', 'smug', 850, 14);
      this.chBored = addChar('b4b_bored', 'bored', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 21.82 - 18.73, u = t / D, j = smJitter(gt, 14, 1.0);
      stage.setCamera({ x: lerp(8, -6, smooth(u)) + j.dx * 0.5, y: lerp(6, -6, smooth(u)) + j.dy * 0.5, dz: lerp(0, 70, smooth(u)), zoom: lerp(1.0, 1.05, smooth(u)), roll: j.rot * 0.3 });
      const pk = popState(t, -0.10, { dur: 0.38, seed: 3, rotAmp: 0.10 });
      if (pk) placeSticker(this.kb, 580 + j.dx, 740 + j.dy, { scale: 0.96 * pk.sx, rot: 0.03 + j.rot + pk.rot, alpha: pk.alpha });
      // slow Q→W hops (کُند بشن): Q at 0.75, W much later at 1.75; snail stays with them
      const pq = popState(t, 0.62, { dur: 0.3, seed: 4, rotAmp: 0.3 }); if (pq) placeSticker(this.q, 360 + j.dx, 1270 + j.dy, { scale: 0.92 * pq.sx, rot: -0.06 + j.rot + pq.rot, alpha: pq.alpha }); else this.q.mesh.visible = false;
      const pw = popState(t, 1.72, { dur: 0.34, seed: 5, rotAmp: 0.3, bounce: 0.12 }); if (pw) placeSticker(this.w, 720 + j.dx, 1270 + j.dy, { scale: 0.92 * pw.sx, rot: 0.07 + j.rot + pw.rot, alpha: pw.alpha }); else this.w.mesh.visible = false;
      windowPlace(this.sloth, 330 + j.dx, 1000 + j.dy, t, 1.72, 2.2, { scale: 0.9, rot: -0.06, seed: 6, dur: 0.3 });
      windowPlace(this.slow, 560 + j.dx, 1050 + j.dy, t, 1.74, null, { scale: 0.96, rot: -0.05, seed: 7, dur: 0.3, rotAmp: 0.3 });
      // stamp «عمداً سخت» slams in at 0.58 (t=19.31 «عمداً»)
      const th = 0.62;
      const ph = clamp((t - th) / 0.16); // slam
      if (t >= th) {
        const s = lerp(2.0, 1.0, easeIn(ph));
        placeSticker(this.hard, 590 + j.dx, 420 + j.dy, { scale: 0.92 * s, rot: -0.12 + j.rot, alpha: clamp(ph * 2.2) });
      } else this.hard.mesh.visible = false;
      const L = pose(t, [[0, this.chPoint], [0.62, this.chSmug], [1.95, this.chBored]]);
      placeChar(L, 150, 1650, t, t < 0.62 ? -0.25 : t < 1.95 ? 0.62 : 1.95, { bob: 5, seed: 5, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#e04a2a', lerp(0.08, 0.16, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 26, color: '#ffd9a0', seed: 10, speed: 0.7, alpha: 0.5, drift: 20 };
      ctx.ov.vignette = 0.54; ctx.ov.vignetteColor = '#2a0a06';
      ctx.ov.flash = t >= th ? [Math.exp(-(t - th) * 16) * 0.30, '#ffe0c0'] : [0, '#000000'];
    }
  });
}
