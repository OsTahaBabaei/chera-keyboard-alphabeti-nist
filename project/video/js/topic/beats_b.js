// topic/beats_b.js — B5 «محل بحث», B6 E & R lit, B7 telegraph researchers, B8 Remington, B9 who would relearn, B10 150 years later, B11 question.
import { stage, beat, addFull, addRect, mkDyn } from '../style/core.js';
import { W, H } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow } from '../style/paint.js';
import { makeSticker, addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS } from '../style/sticker.js';
import { windowPlace } from './kit.js';
import { addPaper, addTaz, lazy, addChar, placeChar, ramp, hideLayer } from './common.js';
import { fitPx, inkText, goldText, textW, makeStickerFromCanvas } from './kit.js';
import { capsuleSt, ribbonSt, stampSt, plaqueTextSt, sparkSt, burstSt, arrowSt, tagSt, legendSt, sealSt } from './deco.js';
import { keyRowsSt, keycapSt, kbSlots, KB_ROWS, KB_OPT, photoSt, glowKeySt, glowDiscSt, glyphSt, phoneSt, phoneKeyGeom, ringSt, LAT, layoutSlots } from './art.js';
import { img } from './assets.js';

const SERIF = '"Times New Roman", "Georgia", serif';
function pose(t, arr) { let cur = null; for (const [t0, L] of arr) if (t >= t0) cur = L; for (const [, L] of arr) if (L !== cur) hideLayer(L); return cur; }
const backOut = u => { u = clamp(u); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
function flight(ax, ay, bx, by, u, h) { const e = easeInOut(clamp(u)); return { x: lerp(ax, bx, e), y: lerp(ay, by, e) - Math.sin(Math.PI * clamp(u)) * h, rot: Math.sin(Math.PI * clamp(u)) * 0.9, z: Math.sin(Math.PI * clamp(u)) }; }

// ============================================================================================
// B5 — «محل بحث»: 21.82 – 23.80 (red). Sticker sheet «قشنگه…» gets a big red stamp: محل بحث
// ============================================================================================
{
  const note = lazy(() => makeSticker(470, 300, g => {
    g.beginPath(); g.roundRect(-235, -150, 470, 300, 18); const gr = g.createLinearGradient(0, -150, 0, 150); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(1, '#f1dcae'); g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5a3410'; g.stroke();
    inkText(g, 'قشنگه…', 0, -42, 92, { fill: '#3a1e08' });
    // a few hand-drawn underline squiggles
    g.save(); g.strokeStyle = 'rgba(160,110,40,0.55)'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const x = -170 + i * 16; g.beginPath(); g.moveTo(x, 62); g.quadraticCurveTo(x + 8, 46 + (i % 2) * 14, x + 16, 62); g.stroke(); }
    g.restore();
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 }));
  const stamp = lazy(() => stampSt('محل بحث', { px: 132, color: '#c01c1c', W: 720, H: 270, dirty: 150, fill: 'rgba(255,244,232,0.0)', sub: null }));
  const stampOutline = lazy(() => stampSt('محل بحث', { px: 132, color: '#c01c1c', W: 720, H: 270, dirty: 100, fill: 'rgba(255,246,236,0.94)' }));
  beat({
    id: 'b5_debate', start: 21.82, end: 23.80,
    build() {
      addPaper('b5_paper', { base: '#f0d6cc', seed: 71, wash: [[0, '#7a1612', 0.62], [0.5, '#c62828', 0.42], [1, '#f08a6a', 0.36]], watermark: [540, 880, 490, 0.12, 'fire'], stars: 0 });
      addTaz('b5_taz', 'fire');
      this.note = addSticker('b5_note', note(), 10, { renderOrder: 4 });
      this.st = addSticker('b5_stamp', stampOutline(), 74, { renderOrder: 9 });
      this.ring = addSticker('b5_ring', ringSt(250, '#ffd24a', 14), 64, { renderOrder: 7 });
      this.sparks = [0, 1, 2, 3].map(i => addSticker('b5_sp' + i, sparkSt(54, { c: '#ffe27a', c2: '#ff8a2e', line: '#7a1a08' }), 86, { renderOrder: 10 }));
      this.chPoint = addChar('b5_point', 'point', 850, 14);
      this.chSmug = addChar('b5_smug', 'smug', 850, 14);
      this.chThink = addChar('b5_think', 'think', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 23.80 - 21.82, u = t / D, j = smJitter(gt, 17, 1.0);
      const TS = 1.08; // stamp slam at «محل بحثه»
      const slam = clamp((t - TS) / 0.16);
      const shk = t >= TS ? Math.exp(-(t - TS) * 9) * Math.sin((t - TS) * 62) : 0;
      stage.setCamera({ x: shk * 12 + j.dx * 0.5, y: lerp(10, -4, smooth(u)) + shk * 8 + j.dy * 0.5, dz: lerp(-20, 60, smooth(u)) + (t >= TS ? Math.exp(-(t - TS) * 10) * -30 : 0), zoom: lerp(1.0, 1.06, smooth(u)), roll: j.rot * 0.3 });
      // note pops, then tilts slightly when stamped
      const pn = popState(t, -0.12, { dur: 0.34, seed: 2, rotAmp: 0.10 });
      const tilt = smooth(clamp((t - TS) / 0.2));
      if (pn) placeSticker(this.note, 545 + j.dx + shk * 6, 860 + j.dy + tilt * 30, { scale: 1.0 * pn.sx * (1 - 0.05 * tilt), rot: lerp(-0.06, -0.10, tilt) + j.rot + pn.rot, alpha: pn.alpha * (1 - 0.25 * tilt) });
      // red stamp: slams down from big to 1 with slight overshoot
      if (t >= TS) {
        const e = backOut(clamp((t - TS) / 0.22));
        const s = lerp(2.3, 1.0, e);
        const fadeOut = 1 - smooth(clamp((t - (D - 0.10)) / 0.10));
        placeSticker(this.st, 560 + j.dx + shk * 10, 560 + j.dy + shk * 8, { scale: 0.98 * s, rot: -0.13 + j.rot * 1.2, alpha: clamp((t - TS) * 14) * fadeOut });
        // gold ring bursts around the stamp then settles as a thin halo
        const rr = 1 + 0.5 * (1 - easeOut(clamp((t - TS) / 0.4)));
        placeSticker(this.ring, 560 + j.dx, 560 + j.dy, { scale: 0.72 * rr, rot: 0.2 * (t - TS), alpha: clamp((t - TS) * 10) * (0.9 - 0.3 * clamp((t - TS) / 0.6)) });
      } else { this.st.mesh.visible = false; this.ring.mesh.visible = false; }
      // sparks shoot out at slam
      this.sparks.forEach((L, i) => {
        const dt = t - TS; if (dt < 0 || dt > 0.9) { L.mesh.visible = false; return; }
        const a = -2.4 + i * 1.55 + 0.3 * i; const R = 260 + easeOut(clamp(dt / 0.5)) * 260; const s = (1 - clamp(dt / 0.9)) * 0.95;
        placeSticker(L, 560 + Math.cos(a) * R * 1.05, 560 + Math.sin(a) * R * 0.62, { scale: s, rot: dt * 3 + i, alpha: clamp(1.4 - dt * 1.5) });
      });
      const L = pose(t, [[0, this.chPoint], [1.0, this.chSmug], [1.42, this.chThink]]);
      placeChar(L, 150, 1650, t, t < 1.0 ? -0.25 : t < 1.42 ? 1.0 : 1.42, { bob: 5, seed: 6, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#c62828', 0.10, 'soft-light'];
      ctx.ov.motes = { n: 26, color: '#ffc9a0', seed: 11, speed: 0.7, alpha: 0.45, drift: 20 };
      ctx.ov.vignette = 0.56; ctx.ov.vignetteColor = '#2a0606';
      ctx.ov.flash = t >= TS ? [Math.exp(-(t - TS) * 18) * 0.38, '#ffe6d6'] : [0, '#000000'];
    }
  });
}

// ============================================================================================
// B6 — E & R LIT: 23.80 – 27.45 (green + gold). KB board pops, E (0.44) and R (0.70) light up, gold rings, they scoot together (چسبیده به همن)
// ============================================================================================
{
  const M = { kw: 82, kh: 82, gap: 10, rgap: 13, pad: 28 };
  const ks = kbSlots(KB_ROWS, M);
  const kb = lazy(() => keyRowsSt(KB_ROWS, M));
  const kE = lazy(() => glowKeySt('E', 170, 170));
  const kR = lazy(() => glowKeySt('R', 170, 170));
  const ringE = lazy(() => ringSt(92, '#fff2b0', 12));
  const ringR = lazy(() => ringSt(92, '#fff2b0', 12));
  const disc = lazy(() => glowDiscSt(300, '#ffe27a', { core: 0.55 }));
  const tagFreq = lazy(() => tagSt('پرکاربرد', { px: 60, fill: '#fff3d6', fill2: '#f3d27a', ink: '#4a2208' }));
  const tagStick = lazy(() => capsuleSt('چسبیده به هم', { px: 62, fill: '#fff6d8', fill2: '#ffd24a', rim: '#4a3016', ink: '#3a1a06' }));
  const boltTag = lazy(() => glyphSt('bolt', 84, { c0: '#fffbe0', c1: '#ffd24a', rim: '#5a3a08' }));
  const BOARD = { x: 540, y: 620, s: 0.98 };
  // slot centre of a key on the board sticker, in design coords
  const slotAbs = ch => ({ x: BOARD.x + ks.slots[ch].x * BOARD.s, y: BOARD.y + ks.slots[ch].y * BOARD.s });

  beat({
    id: 'b6_er', start: 23.80, end: 27.45,
    build() {
      addPaper('b6_paper', { base: '#eee6c4', seed: 81, wash: [[0, '#0f6b4a', 0.56], [0.5, '#1f9a62', 0.40], [1, '#c9a23a', 0.45]], watermark: [540, 880, 470, 0.11, 'gold'], stars: 0 });
      addTaz('b6_taz', 'gold');
      this.disc = addSticker('b6_disc', disc(), -6, { renderOrder: 1 });
      this.kb = addSticker('b6_kb', kb(), 10, { renderOrder: 4 });
      this.kE = addSticker('b6_kE', kE(), 70, { renderOrder: 8 });
      this.kR = addSticker('b6_kR', kR(), 70, { renderOrder: 8 });
      this.rE = addSticker('b6_rE', ringE(), 84, { renderOrder: 9 });
      this.rR = addSticker('b6_rR', ringR(), 84, { renderOrder: 9 });
      this.sp = [0, 1, 2, 3, 4].map(i => addSticker('b6_sp' + i, sparkSt(44, { c: '#fff3a8', c2: '#ffb02e', line: '#6a4a08' }), 90, { renderOrder: 10 }));
      this.bolt = addSticker('b6_bolt', boltTag(), 88, { renderOrder: 10 });
      this.tagFreq = addSticker('b6_tf', tagFreq(), 96, { renderOrder: 11 });
      this.tagStick = addSticker('b6_ts', tagStick(), 96, { renderOrder: 11 });
      this.chSmug = addChar('b6_smug', 'smug', 850, 14);
      this.chPoint = addChar('b6_point', 'point', 850, 14);
      this.chExplain = addChar('b6_explain', 'explain', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 27.45 - 23.80, u = t / D, j = smJitter(gt, 19, 1.0);
      stage.setCamera({ x: lerp(-8, 8, smooth(u)) + j.dx * 0.5, y: lerp(6, -6, smooth(u)) + j.dy * 0.5, dz: lerp(0, 80, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: j.rot * 0.3 });
      const pb = popState(t, -0.12, { dur: 0.40, seed: 3, rotAmp: 0.08 });
      if (pb) placeSticker(this.kb, BOARD.x + j.dx, BOARD.y + j.dy, { scale: BOARD.s * pb.sx, rot: -0.015 + j.rot + pb.rot, alpha: pb.alpha });
      // E lights at 0.44 (t=24.24 «E»), R lights at 0.70 (t=24.50 «R»)
      const tE = 0.44, tR = 0.70;
      const pE = popState(t, tE, { dur: 0.28, seed: 4, rotAmp: 0.3, bounce: 0.14 });
      const pR = popState(t, tR, { dur: 0.28, seed: 5, rotAmp: 0.3, bounce: 0.14 });
      // scoot together at 2.12 («چسبیده», t=25.92): E slides right, R slides left, meeting above the board
      const sc = easeInOut(clamp((t - 2.05) / 0.45));
      const eS = slotAbs('E'), rS = slotAbs('R');
      // meeting spot: centred above board (y ≈ 480) — the two keys sit side by side (E left, R right: LTR layout)
      const meetE = { x: 290, y: 392 }, meetR = { x: 452, y: 392 };
      const lift = easeOutBack(clamp((t - 2.05) / 0.4));
      const posE = { x: lerp(eS.x, meetE.x, sc), y: lerp(eS.y - 6, meetE.y, sc) };
      const posR = { x: lerp(rS.x, meetR.x, sc), y: lerp(rS.y - 6, meetR.y, sc) };
      const pulseE = 1 + 0.06 * Math.sin((t - tE) * 14) * Math.exp(-(t - tE) * 4);
      const pulseR = 1 + 0.06 * Math.sin((t - tR) * 14) * Math.exp(-(t - tR) * 4);
      if (pE) placeSticker(this.kE, posE.x + j.dx, posE.y + j.dy, { scale: 1.0 * pE.sx * pulseE * lerp(1, 0.9, sc), rot: 0.05 * Math.sin(clamp((t - 2.05) / 0.45) * Math.PI) + j.rot + pE.rot, alpha: pE.alpha }); else this.kE.mesh.visible = false;
      if (pR) placeSticker(this.kR, posR.x + j.dx, posR.y + j.dy, { scale: 1.0 * pR.sx * pulseR * lerp(1, 0.9, sc), rot: -0.05 * Math.sin(clamp((t - 2.05) / 0.45) * Math.PI) + j.rot + pR.rot, alpha: pR.alpha }); else this.kR.mesh.visible = false;
      // glow disc behind meeting keys (lit)
      if (t >= tE) { const aE = clamp((t - tE) / 0.3), aR = clamp((t - tR) / 0.3); placeSticker(this.disc, lerp(eS.x, 372, sc) + j.dx, lerp(eS.y, 400, sc) + j.dy, { scale: lerp(0.30, 0.62, sc) * (0.85 + 0.15 * Math.sin(t * 7)), alpha: (0.35 * aE + 0.35 * aR) * (0.8 + 0.2 * Math.sin(t * 9)) }); } else this.disc.mesh.visible = false;
      // gold rings on the lit keys
      if (pE) placeSticker(this.rE, posE.x + j.dx, posE.y + j.dy, { scale: (0.70 + 0.05 * Math.sin(t * 9)) * lerp(1, 0.9, sc), rot: 0.2 * t, alpha: clamp((t - tE) * 5) }); else this.rE.mesh.visible = false;
      if (pR) placeSticker(this.rR, posR.x + j.dx, posR.y + j.dy, { scale: (0.70 + 0.05 * Math.sin(t * 9 + 1.4)) * lerp(1, 0.9, sc), rot: -0.2 * t, alpha: clamp((t - tR) * 5) }); else this.rR.mesh.visible = false;
      // sparks around the lit keys
      this.sp.forEach((L, i) => {
        const tLit = i % 2 === 0 ? tE : tR; const dt = t - tLit; if (dt < 0 || dt > 1.1) { L.mesh.visible = false; return; }
        const c = i % 2 === 0 ? eS : rS; const a = i * 1.3 + 0.4; const k = Math.floor(dt / 0.55); const ph = (dt - k * 0.55) / 0.55; const a2 = a + k * 1.1;
        const R = 120 + ph * 110; placeSticker(L, c.x + Math.cos(a2) * R, c.y + Math.sin(a2) * R * 0.8 - ph * 20, { scale: (1 - ph * 0.6) * 0.9, rot: a2, alpha: clamp(1.3 - ph * 1.3) });
      });
      windowPlace(this.tagFreq, 890 + j.dx, 900 + j.dy, t, 1.2, 2.06, { scale: 0.82, rot: 0.08, seed: 6, dur: 0.3 });
      windowPlace(this.bolt, 900 + j.dx, 1080 + j.dy, t, 1.26, 2.06, { scale: 0.9, rot: -0.12, seed: 7, dur: 0.28 });
      // «چسبیده به هم» + snap flash when they meet (2.50)
      windowPlace(this.tagStick, 548 + j.dx, 262 + j.dy, t, 2.46, null, { scale: 0.9, rot: -0.04, seed: 8, dur: 0.28, rotAmp: 0.3 });
      const snap = t >= 2.5 ? Math.exp(-(t - 2.5) * 12) : 0;
      const L = pose(t, [[0, this.chSmug], [0.44, this.chPoint], [2.05, this.chExplain]]);
      placeChar(L, 150, 1650, t, t < 0.44 ? -0.25 : t < 2.05 ? 0.44 : 2.05, { bob: 5, seed: 7, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#ffd24a', lerp(0.06, 0.16, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 34, color: '#fff0a8', seed: 12, speed: 0.9, alpha: 0.6, drift: 26 };
      ctx.ov.vignette = 0.46; ctx.ov.vignetteColor = '#0a1a10';
      ctx.ov.flash = [snap * 0.30 + (t >= tE ? Math.exp(-(t - tE) * 16) * 0.22 : 0) + (t >= tR ? Math.exp(-(t - tR) * 16) * 0.22 : 0), '#fff6c8'];
    }
  });
}

// ============================================================================================
// B7 — TELEGRAPH: 27.45 – 32.28 (green & gold). two Japanese researchers (name tag, illustrated), telegraph operator photo, morse bolts
// ============================================================================================
{
  const TEL = lazy(() => photoSt('telop', 600, 470, { mat: 16, tape: '#d9b45a', tapeRot: -0.04, caption: '' }));
  const morseTag = lazy(() => makeSticker(520, 150, g => {
    g.beginPath(); g.roundRect(-260, -75, 520, 150, 30); g.fillStyle = '#123a2e'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#f2b53a'; g.stroke();
    const seq = ['.', '-', '-', '-', '.', ' ', '-', '-', '-', '.', '.', '.', '.', ' ', '.', '.', '-', ' ', '-', '.'];
    let x = -215; const y = 0; g.fillStyle = '#ffe9a8'; g.strokeStyle = '#ffe9a8';
    seq.forEach(s => { if (s === ' ') { x += 26; return; } if (s === '.') { g.beginPath(); g.arc(x + 8, y, 11, 0, 7); g.fill(); x += 26; } else { g.beginPath(); g.roundRect(x, y - 9, 34, 18, 9); g.fill(); x += 46; } });
  }, { outline: 12, blur: 20, offsetY: 12, doubleOutline: 4 }));
  const tagJa = lazy(() => plaqueTextSt('دو محقق ژاپنی', { px: 66, W: 560, H: 150, sub: 'Yasuoka & Yasuoka · 2011' }));
  const tagNeed = lazy(() => capsuleSt('نیاز تلگرافچی‌ها', { px: 62, fill: '#fff6d8', fill2: '#bde6c4', rim: '#123a2e', ink: '#0e2a20' }));
  const bolt = lazy(() => glyphSt('morse', 100, { c0: '#fff6e0', c1: '#ffd978', rim: '#3a2410' }));
  beat({
    id: 'b7_telegraph', start: 27.45, end: 32.28,
    build() {
      addPaper('b7_paper', { base: '#e9e8c8', seed: 91, wash: [[0, '#0d5a3c', 0.64], [0.5, '#1f8a56', 0.50], [1, '#c9a23a', 0.42]], watermark: [540, 860, 480, 0.11, 'gold'], stars: 0 });
      addTaz('b7_taz', 'gold');
      this.tel = addSticker('b7_tel', TEL(), 10, { renderOrder: 4 });
      this.morse = addSticker('b7_morse', morseTag(), 70, { renderOrder: 8 });
      this.ja = addSticker('b7_ja', tagJa(), 86, { renderOrder: 10 });
      this.need = addSticker('b7_need', tagNeed(), 86, { renderOrder: 11 });
      this.bolt = addSticker('b7_bolt', bolt(), 88, { renderOrder: 12 });
      this.sp = [0, 1, 2].map(i => addSticker('b7_sp' + i, sparkSt(46, { c: '#fff3a8', c2: '#ffb02e', line: '#6a4a08' }), 90, { renderOrder: 13 }));
      this.chThink = addChar('b7_think', 'think', 850, 14);
      this.chPoint = addChar('b7_point', 'point', 850, 14);
      this.chExplain = addChar('b7_explain', 'explain', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 32.28 - 27.45, u = t / D, j = smJitter(gt, 23, 1.0);
      stage.setCamera({ x: lerp(8, -8, smooth(u)) + j.dx * 0.5, y: lerp(8, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: j.rot * 0.3 });
      // telegraph photo pops at «دو محقق» (0.0) big; slides up-left at 1.4 to make room for the researcher plaque
      const pt = popState(t, -0.12, { dur: 0.38, seed: 2, rotAmp: 0.10 });
      const mv = smooth(clamp((t - 1.42) / 0.4));
      if (pt) placeSticker(this.tel, lerp(590, 600, mv) + j.dx, lerp(820, 830, mv) + j.dy, { scale: 0.86 * pt.sx, rot: lerp(-0.03, -0.04, mv) + j.rot + pt.rot, alpha: pt.alpha });
      // researcher plaque pops at 1.42 («ژاپنی» 28.0 → 0.55) top
      windowPlace(this.ja, 520 + j.dx, 292 + j.dy, t, 0.52, 3.2, { scale: 0.86, rot: -0.03, seed: 4, dur: 0.3, rotAmp: 0.16 });
      // morse strip: ticks at 1.6 and flips to bright at 3.14 («تلگرافچی‌ها» 30.36 → 2.91)
      const pm = popState(t, 1.5, { dur: 0.3, seed: 6, rotAmp: 0.2 });
      if (pm) { const on = t >= 2.91; placeSticker(this.morse, 548 + j.dx, 446 + j.dy, { scale: 0.62 * pm.sx * (on ? 1.06 : 0.86), rot: -0.03 + j.rot + pm.rot, alpha: pm.alpha * (on ? 1 : 0.8) }); } else this.morse.mesh.visible = false;
      windowPlace(this.need, 560 + j.dx, 1190 + j.dy, t, 2.92, null, { scale: 0.92, rot: -0.02, seed: 7, dur: 0.3, rotAmp: 0.3 });
      windowPlace(this.bolt, 905 + j.dx, 300 + j.dy, t, 2.95, null, { scale: 0.86, rot: 0.12, seed: 8, dur: 0.28 });
      // spark zaps near the bolt during 2.95..4.3
      this.sp.forEach((L, i) => { const dt = t - 2.95 - i * 0.42; if (dt < 0 || dt > 0.42) { L.mesh.visible = false; return; } const ph = dt / 0.42; placeSticker(L, 790 + Math.cos(i * 2.1) * 90, 360 + Math.sin(i * 1.7) * 60 - ph * 20, { scale: (0.4 + 0.7 * Math.sin(ph * Math.PI)), rot: ph * 2, alpha: Math.sin(ph * Math.PI) }); });
      const L = pose(t, [[0, this.chThink], [0.52, this.chPoint], [2.9, this.chExplain]]);
      placeChar(L, 150, 1650, t, t < 0.52 ? -0.25 : t < 2.9 ? 0.52 : 2.9, { bob: 5, seed: 8, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#1f9a62', lerp(0.08, 0.14, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 34, color: '#fff0a8', seed: 13, speed: 0.9, alpha: 0.6, drift: 26 };
      ctx.ov.vignette = 0.50; ctx.ov.vignetteColor = '#06140c';
      ctx.ov.flash = t >= 2.92 ? [Math.exp(-(t - 2.92) * 14) * 0.22, '#fff0c0'] : [0, '#000000'];
    }
  });
}

// ============================================================================================
// B8 — REMINGTON: 32.28 – 36.39 (green & gold, warm). Remington ad + typist ad, people learned to type
// ============================================================================================
{
  const ad1 = lazy(() => photoSt('ad1', 500, 420, { mat: 16, tape: '#d9b45a', tapeRot: -0.03 }));
  const adTypist = lazy(() => photoSt('adtypist', 360, 560, { mat: 14, tape: '#c9a24a', tapeRot: 0.05 }));
  const remPhoto = lazy(() => photoSt('remphoto', 330, 320, { mat: 14, tape: '#d9b45a', tapeRot: 0.04 }));
  const plaque = lazy(() => plaqueTextSt('رمینگتون', { px: 96, W: 520, H: 170, sub: 'Remington Typewriter Co.' }));
  const tagLearn = lazy(() => legendSt('تایپ یاد گرفتند', { px: 58, n: 4 }));
  const tagSell = lazy(() => ribbonSt('این ماشینا رو فروخت!', { px: 64, fill: '#fff6d8', fill2: '#ffd978', stroke: '#4a3016', ink: '#3a1a06' }));
  const hand = lazy(() => glyphSt('hand', 88, { c0: '#fff6e0', c1: '#ffd978', rim: '#3a2410' }));
  beat({
    id: 'b8_remington', start: 32.28, end: 36.39,
    build() {
      addPaper('b8_paper', { base: '#ece2c0', seed: 101, wash: [[0, '#0f5a3e', 0.58], [0.55, '#237a52', 0.42], [1, '#d9b04a', 0.50]], watermark: [540, 880, 470, 0.11, 'gold'], stars: 0 });
      addTaz('b8_taz', 'gold');
      this.ad1 = addSticker('b8_ad1', ad1(), 10, { renderOrder: 4 });
      this.adT = addSticker('b8_adT', adTypist(), 14, { renderOrder: 5 });
      this.rem = addSticker('b8_rem', remPhoto(), 12, { renderOrder: 4 });
      this.plaque = addSticker('b8_plaque', plaque(), 80, { renderOrder: 10 });
      this.learn = addSticker('b8_learn', tagLearn(), 84, { renderOrder: 11 });
      this.sell = addSticker('b8_sell', tagSell(), 86, { renderOrder: 11 });
      this.hand = addSticker('b8_hand', hand(), 88, { renderOrder: 12 });
      this.chPoint = addChar('b8_point', 'point', 850, 14);
      this.chExplain = addChar('b8_explain', 'explain', 850, 14);
      this.chSmug = addChar('b8_smug', 'smug', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 36.39 - 32.28, u = t / D, j = smJitter(gt, 29, 1.0);
      stage.setCamera({ x: lerp(-8, 8, smooth(u)) + j.dx * 0.5, y: lerp(6, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 80, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: j.rot * 0.3 });
      // Remington engraving ad (top, 0.0), plaque «رمینگتون» at 0.52 (t=32.80)
      const pa = popState(t, -0.12, { dur: 0.38, seed: 2, rotAmp: 0.10 });
      const pe1 = peelState(t, 1.55, { dur: 0.28, dir: 1 });
      if (pa && !(pe1 && pe1.alpha <= 0.01)) placeSticker(this.ad1, 560 + j.dx, 790 + j.dy + (pe1 ? pe1.dy : 0), { scale: 0.86 * pa.sx * (pe1 ? pe1.scale : 1), rot: -0.03 + j.rot + pa.rot + (pe1 ? pe1.rot : 0), alpha: pa.alpha * (pe1 ? pe1.alpha : 1) }); else this.ad1.mesh.visible = false;
      windowPlace(this.plaque, 548 + j.dx, 322 + j.dy, t, 0.5, 1.66, { scale: 0.88, rot: -0.03, seed: 3, dur: 0.3, rotAmp: 0.16 });
      // typist ad (right, tall) 1.6 → replaces ad1: ad1 peels at 1.55, typist ad pops 1.66 (t=33.94 «رو فروخت و مردم»)
      windowPlace(this.adT, 730 + j.dx, 830 + j.dy, t, 1.66, null, { scale: 0.80, rot: 0.04, seed: 4, dur: 0.34 });
      // remington photo at 1.66 on the left
      windowPlace(this.rem, 372 + j.dx, 700 + j.dy, t, 1.72, null, { scale: 0.80, rot: -0.05, seed: 5, dur: 0.34 });
      // ribbon «فروخت» at 1.45 (t=33.73)
      windowPlace(this.sell, 560 + j.dx, 1210 + j.dy, t, 1.62, 2.42, { scale: 0.82, rot: -0.03, seed: 6, dur: 0.3, rotAmp: 0.3 });
      // legend «تایپ یاد گرفتند» at 2.82 (t=35.10 «تایپ») and finger chip
      windowPlace(this.learn, 560 + j.dx, 1190 + j.dy, t, 2.8, null, { scale: 0.86, rot: -0.02, seed: 7, dur: 0.32, rotAmp: 0.3 });
      windowPlace(this.hand, 900 + j.dx, 470 + j.dy, t, 2.82, null, { scale: 0.86, rot: 0.1, seed: 8, dur: 0.28 });
      const L = pose(t, [[0, this.chPoint], [0.9, this.chExplain], [2.3, this.chPoint], [3.1, this.chSmug]]);
      placeChar(L, 150, 1650, t, t < 0.9 ? -0.25 : t < 2.3 ? 0.9 : t < 3.1 ? 2.3 : 3.1, { bob: 5, seed: 9, gt, scale: 0.94, dur: 0.28, rotAmp: 0.08 });
      ctx.ov.tint = ['#ffd24a', lerp(0.06, 0.16, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 32, color: '#fff0a8', seed: 14, speed: 0.9, alpha: 0.6, drift: 26 };
      ctx.ov.vignette = 0.48; ctx.ov.vignetteColor = '#06140c';
    }
  });
}

// ============================================================================================
// B9 — WHO WOULD RELEARN: 36.39 – 38.69 (green & gold → dusk). shrug, «از اول یاد بگیره؟», a long winding road of letters
// ============================================================================================
{
  const tagQ = lazy(() => capsuleSt('دیگه کی حاضر بود…', { px: 64, fill: '#fff6d8', fill2: '#ffd978', rim: '#4a3016', ink: '#3a1a06' }));
  const tagFrom0 = lazy(() => stampSt('از اول؟', { px: 96, color: '#b0461a', W: 480, H: 180, dirty: 40 }));
  const pathSt = lazy(() => {
    const c = makeCanvas(900, 420), g = c.getContext('2d'); g.translate(450, 210);
    // winding dotted road from right to left, with an arrow head
    g.lineCap = 'round'; g.setLineDash([2, 26]); g.lineWidth = 26; g.strokeStyle = '#5a3410'; g.beginPath(); g.moveTo(400, 120); g.bezierCurveTo(150, 170, 250, -150, 0, -60); g.bezierCurveTo(-180, 10, -160, 120, -380, 60); g.stroke();
    g.setLineDash([2, 26]); g.lineWidth = 15; g.strokeStyle = '#ffcf4a'; g.stroke();
    g.setLineDash([]); g.beginPath(); g.moveTo(-420, 52); g.lineTo(-350, 12); g.lineTo(-362, 96); g.closePath(); g.fillStyle = '#ffcf4a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#5a3410'; g.lineJoin = 'round'; g.stroke();
    return makeStickerFromCanvas(c, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 3 });
  });
  const abcTag = lazy(() => makeSticker(260, 120, g => { g.beginPath(); g.roundRect(-130, -60, 260, 120, 26); g.fillStyle = '#fbf3dc'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#4a3016'; g.stroke(); g.save(); g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px Vazirmatn'; g.fillStyle = '#b0461a'; g.fillText('A B C', 0, 4); g.restore(); }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 }));
  beat({
    id: 'b9_relearn', start: 36.39, end: 38.69,
    build() {
      addPaper('b9_paper', { base: '#e6ddbe', seed: 111, wash: [[0, '#0f5a3e', 0.60], [0.5, '#3a7a52', 0.46], [1, '#e0b04a', 0.40]], watermark: [540, 860, 470, 0.11, 'gold'], stars: 0 });
      addTaz('b9_taz', 'gold');
      this.road = addSticker('b9_road', pathSt(), 20, { renderOrder: 5 });
      this.q = addSticker('b9_q', tagQ(), 80, { renderOrder: 10 });
      this.z = addSticker('b9_z', tagFrom0(), 84, { renderOrder: 11 });
      this.abc = addSticker('b9_abc', abcTag(), 82, { renderOrder: 11 });
      this.sp = [0, 1, 2].map(i => addSticker('b9_sp' + i, glyphSt('question', 80 + i * 10, { c0: '#fffbe6', c1: '#ffd978', rim: '#4a3016' }), 86, { renderOrder: 12 }));
      this.chSur = addChar('b9_sur', 'surprise', 850, 14);
      this.chShrug = addChar('b9_shrug', 'shrug', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 38.69 - 36.39, u = t / D, j = smJitter(gt, 31, 1.0);
      stage.setCamera({ x: lerp(8, -8, smooth(u)) + j.dx * 0.5, y: lerp(6, -4, smooth(u)) + j.dy * 0.5, dz: lerp(0, 70, smooth(u)), zoom: lerp(1.0, 1.05, smooth(u)), roll: j.rot * 0.3 });
      // road pops at 0.0; ABC plate drops at 1.2 (tag «از اول؟»)
      const pr = popState(t, -0.1, { dur: 0.4, seed: 3, rotAmp: 0.10 });
      if (pr) placeSticker(this.road, 548 + j.dx, 760 + j.dy, { scale: 0.86 * pr.sx, rot: -0.02 + j.rot + pr.rot, alpha: pr.alpha });
      windowPlace(this.abc, 800 + j.dx, 560 + j.dy, t, 0.78, null, { scale: 0.86, rot: 0.06, seed: 4, dur: 0.3, rotAmp: 0.3 });
      windowPlace(this.q, 548 + j.dx, 330 + j.dy, t, 0.1, 1.36, { scale: 0.9, rot: -0.03, seed: 5, dur: 0.3 });
      // stamp «از اول؟» at 1.1 (t=37.49 ≈ «از اول یاد»)
      const th = 0.74; const ph = clamp((t - th) / 0.16);
      if (t >= th) placeSticker(this.z, 330 + j.dx, 640 + j.dy, { scale: 0.72 * lerp(2.0, 1.0, easeIn(ph)), rot: -0.12 + j.rot, alpha: clamp(ph * 2.4) }); else this.z.mesh.visible = false;
      // question chips bobbing at 1.3+
      this.sp.forEach((L, i) => { const p = popState(t, 1.25 + i * 0.16, { dur: 0.3, seed: i + 2, rotAmp: 0.4 }); if (p) placeSticker(L, 300 + i * 180 + j.dx, 470 + (i % 2) * 40 + Math.sin(t * 4 + i) * 10 + j.dy, { scale: 0.78 * p.sx, rot: 0.1 * Math.sin(t * 3 + i) + j.rot, alpha: p.alpha }); else L.mesh.visible = false; });
      const L = pose(t, [[0, this.chSur], [0.35, this.chShrug]]);
      placeChar(L, 540, 1715, t, t < 0.35 ? -0.25 : 0.35, { bob: 5, seed: 10, gt, scale: 0.84, dur: 0.30, rotAmp: 0.10 });
      ctx.ov.tint = ['#3a8a5a', lerp(0.08, 0.12, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 28, color: '#fff0a8', seed: 15, speed: 0.8, alpha: 0.55, drift: 24 };
      ctx.ov.vignette = 0.50; ctx.ov.vignetteColor = '#06140c';
    }
  });
}

// ============================================================================================
// B10 — 150 YEARS LATER: 38.69 – 42.84 (modern blue). board keys FLY from alphabet order to QWERTY; around a phone, «QWERTY داری!»
// ============================================================================================
{
  const ALPHA_ROWS = ['ABCDEFGHIJ', 'KLMNOPQRS', 'TUVWXYZ'];
  const M = { kw: 72, kh: 72, gap: 9, rgap: 12, pad: 24 };
  const lay = layoutSlots(ALPHA_ROWS, M);
  const qslots = lay.slots;
  const BOARD = { x: 548, y: 640 };
  const phone = lazy(() => phoneSt({ W: 470, H: 900 }));
  const PG = phoneKeyGeom({ W: 470, H: 900 });
  const PHONE = { x: 760, y: 1240, s: 0.60 };
  // QWERTY order slots: where each letter lands when the alphabet morphs (same 3-row grid: row1 = QWERTYUIOP, row2 = ASDFGHJKL (9), row3 = ZXCVBNM (7))
  const QROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const qLayout = (() => { const slots = {}; QROWS.forEach((r, ri) => { const rw = r.length * M.kw + (r.length - 1) * M.gap; const x0 = -rw / 2; [...r].forEach((ch, i) => { const yRow = -lay.boardH / 2 + M.pad + ri * (M.kh + M.rgap) + M.kh / 2; slots[ch] = { x: x0 + i * (M.kw + M.gap) + M.kw / 2, y: yRow }; }); }); return slots; })();
  const tag150 = lazy(() => plaqueTextSt('۱۵۰ سال بعد', { px: 84, W: 600, H: 170, sub: 'صد و پنجاه سال، هنوز…' }));
  const qBig = lazy(() => capsuleSt('QWERTY!', { px: 92, fill: '#fffbe9', fill2: '#cfe6ff', rim: '#12305a', ink: '#0e2a55', gold: false }));
  const boardB = lazy(() => makeSticker(lay.boardW, lay.boardH, g => { g.beginPath(); g.roundRect(-lay.boardW / 2, -lay.boardH / 2, lay.boardW, lay.boardH, 30); const bg = g.createLinearGradient(0, -lay.boardH / 2, 0, lay.boardH / 2); bg.addColorStop(0, '#26324a'); bg.addColorStop(1, '#101828'); g.fillStyle = bg; g.fill(); g.lineWidth = 7; g.strokeStyle = '#0a0f1c'; g.stroke(); g.beginPath(); g.roundRect(-lay.boardW / 2 + 11, -lay.boardH / 2 + 11, lay.boardW - 22, lay.boardH - 22, 24); g.lineWidth = 2.5; g.strokeStyle = 'rgba(160,210,255,0.30)'; g.stroke(); }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 }));
  const spark = lazy(() => sparkSt(54, { c: '#bfe4ff', c2: '#3f8cff', line: '#12305a' }));
  beat({
    id: 'b10_now', start: 38.69, end: 42.84,
    build() {
      addPaper('b10_paper', { base: '#e8eef6', seed: 121, wash: [[0, '#0f3f8a', 0.70], [0.5, '#1f6fc8', 0.54], [1, '#7fc4f2', 0.50]], watermark: [540, 840, 480, 0.11, 'turq'], stars: 0 });
      addTaz('b10_taz', 'gold');
      this.board = addSticker('b10_board', boardB(), 4, { renderOrder: 3 });
      this.keys = LAT.split('').map(ch => addSticker('b10_k_' + ch, keycapSt(ch, M.kw, M.kh, { px: 40, outline: 8 }), 30 + (ch.charCodeAt(0) % 7), { renderOrder: 5 }));
      this.phone = addSticker('b10_phone', phone(), 60, { renderOrder: 12 });
      this.tag150 = addSticker('b10_tag', tag150(), 80, { renderOrder: 13 });
      this.qBig = addSticker('b10_qbig', qBig(), 86, { renderOrder: 14 });
      this.sp = [0, 1, 2, 3, 4, 5].map(i => addSticker('b10_sp' + i, spark(), 90, { renderOrder: 15 }));
      this.chSur = addChar('b10_sur', 'surprise', 820, 14);
      this.chPoint = addChar('b10_point', 'point', 820, 14);
      this.chSmug = addChar('b10_smug', 'smug', 820, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 42.84 - 38.69, u = t / D, j = smJitter(gt, 37, 1.0);
      stage.setCamera({ x: lerp(-6, 8, smooth(u)) + j.dx * 0.5, y: lerp(6, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 110, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: j.rot * 0.3 });
      const pb = popState(t, -0.12, { dur: 0.38, seed: 3, rotAmp: 0.08 });
      if (pb) placeSticker(this.board, BOARD.x + j.dx, BOARD.y + j.dy, { scale: 1.0 * pb.sx, rot: -0.012 + j.rot + pb.rot, alpha: pb.alpha });
      // keys pop in alphabet order 0.12..0.6; fly to QWERTY slots between 1.15 and 2.35 (staggered, arcs), then fly into the phone keyboard between 2.75 and 3.75
      const PH = phoneKeyGeom({ W: 470, H: 900 });
      const phoneLeft = PHONE.x - (235 * PHONE.s), phoneTop = PHONE.y - (450 * PHONE.s), phoneRight = PHONE.x + (235 * PHONE.s);
      LAT.split('').forEach((ch, i) => {
        const L = this.keys[i]; const tIn = 0.10 + i * 0.018;
        const p = popState(t, tIn, { dur: 0.26, seed: i + 1, rotAmp: 0.3 });
        if (!p) { L.mesh.visible = false; return; }
        const a = qslots[ch]; const ax = BOARD.x + a.x, ay = BOARD.y + a.y;
        const b = qLayout[ch]; const bx = BOARD.x + b.x, by = BOARD.y + b.y;
        const c = PH[ch]; const cx = phoneLeft + c.x * PHONE.s, cy = phoneTop + c.y * PHONE.s;
        const tFly0 = 1.12 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.06, tFlyDur = 0.50;
        const tPh0 = 2.72 + (i % 10) * 0.03 + Math.floor(i / 10) * 0.05, tPhD = 0.52;
        let x = ax, y = ay, rot = 0, sc = 1, z = 0, al = p.alpha;
        const f1 = clamp((t - tFly0) / tFlyDur);
        if (f1 > 0) { const fl = flight(ax, ay, bx, by, f1, 130 + (i % 5) * 30); x = fl.x; y = fl.y; rot = fl.rot; z = fl.z; }
        const f2 = clamp((t - tPh0) / tPhD);
        if (f2 > 0) { const from = { x: bx, y: by }; const fl = flight(from.x, from.y, cx, cy, f2, 90 + (i % 4) * 26); x = fl.x; y = fl.y; rot = fl.rot; z = fl.z; sc = lerp(1, 0.52, easeInOut(f2)); al = 1 - smooth(clamp((f2 - 0.72) / 0.28)); }
        if (al <= 0.01) { L.mesh.visible = false; return; }
        // Z coordinate: push flying keys toward camera using layer z? (layers are static z) — scale pop instead
        placeSticker(L, x + j.dx, y + j.dy, { scale: sc * p.sx * (1 + 0.14 * z), rot: rot + j.rot + p.rot, alpha: al });
      });
      // board settles down after flight; phone rises 2.6 (t=41.29 «گوشیت»)
      const pp = popState(t, 2.56, { dur: 0.42, seed: 6, rotAmp: 0.08, bounce: 0.06 });
      if (pp) placeSticker(this.phone, PHONE.x + j.dx, PHONE.y + lerp(60, 0, easeOut(clamp((t - 2.56) / 0.45))) + j.dy, { scale: PHONE.s * pp.sx, rot: 0.03 + j.rot * 0.6 + pp.rot, alpha: pp.alpha }); else this.phone.mesh.visible = false;
      windowPlace(this.tag150, 548 + j.dx, 286 + j.dy, t, 0.02, 1.5, { scale: 0.86, rot: -0.02, seed: 4, dur: 0.3, rotAmp: 0.14 });
      // «QWERTY!» capsule at 2.97 (t=41.66) above the phone-left
      const pq = popState(t, 2.94, { dur: 0.3, seed: 7, rotAmp: 0.3, bounce: 0.12 });
      if (pq) placeSticker(this.qBig, 330 + j.dx, 1000 + j.dy, { scale: 0.86 * pq.sx * (1 + 0.03 * Math.sin(t * 9)), rot: -0.04 + j.rot + pq.rot, alpha: pq.alpha }); else this.qBig.mesh.visible = false;
      // sparks around QWERTY capsule and phone
      this.sp.forEach((L, i) => { const dt = t - 2.94 - i * 0.14; if (dt < 0) { L.mesh.visible = false; return; } const k = Math.floor(dt / 0.7); const ph = (dt - k * 0.7) / 0.7; const a = i * 1.05 + k * 0.9; const R = 330 + ph * 80; const cx0 = i % 3 === 0 ? 330 : 760, cy0 = i % 3 === 0 ? 1000 : 1180; placeSticker(L, cx0 + Math.cos(a) * R * 0.42, cy0 + Math.sin(a) * R * 0.36, { scale: (0.5 + 0.5 * Math.sin(ph * Math.PI)) * 0.9, rot: ph * 2, alpha: Math.sin(ph * Math.PI) * 0.95 }); });
      const L = pose(t, [[0, this.chSur], [1.1, this.chPoint], [2.6, this.chSmug]]);
      placeChar(L, 150, 1650, t, t < 1.1 ? -0.25 : t < 2.6 ? 1.1 : 2.6, { bob: 5, seed: 11, gt, scale: 0.92, dur: 0.30, rotAmp: 0.08 });
      ctx.ov.tint = ['#3f8cff', lerp(0.06, 0.14, smooth(u)), 'soft-light'];
      ctx.ov.motes = { n: 34, color: '#cfe8ff', seed: 16, speed: 1.0, alpha: 0.6, drift: 28 };
      ctx.ov.bokeh = { color: '#bfe4ff', n: 14, alpha: 0.22, t: gt, seed: 8 };
      ctx.ov.vignette = 0.44; ctx.ov.vignetteColor = '#061226';
    }
  });
}

// ============================================================================================
// B11 — THE QUESTION: 42.84 – 44.09 (modern blue). «تو بودی، الفبایی‌ش می‌کردی؟» A/B choice, thumb hovering, shrug narrator
// ============================================================================================
{
  const qTag = lazy(() => plaqueTextSt('تو بودی؟', { px: 100, W: 520, H: 180, rim: '#e9b847', c0: '#12306a', c1: '#0a1a3c' }));
  const optA = lazy(() => capsuleSt('الفبایی', { px: 84, fill: '#fffbe9', fill2: '#ffd978', rim: '#4a3016', ink: '#3a1a06' }));
  const optQ = lazy(() => capsuleSt('QWERTY', { px: 84, fill: '#e9f4ff', fill2: '#bfe0ff', rim: '#12305a', ink: '#0e2a55' }));
  const vsSt = lazy(() => sealSt('یا', { r: 74, px: 70, c0: '#2f7be0', c1: '#123a8a', line: '#081a44', ink: '#fff3cf' }));
  const thumb = lazy(() => glyphSt('hand', 84, { c0: '#fffbe6', c1: '#bfe0ff', rim: '#12305a' }));
  const tickA = lazy(() => glyphSt('check', 70, { c0: '#eaffe8', c1: '#b9ecc0', rim: '#0e3a1c' }));
  const tickQ = lazy(() => glyphSt('question', 70, { c0: '#e8f4ff', c1: '#b9dcff', rim: '#0e2a55' }));
  beat({
    id: 'b11_ask', start: 42.84, end: 44.09,
    build() {
      addPaper('b11_paper', { base: '#e2ecf8', seed: 131, wash: [[0, '#0a2e74', 0.76], [0.5, '#1658b0', 0.62], [1, '#63b4f0', 0.56]], watermark: [540, 860, 490, 0.11, 'turq'], stars: 0 });
      addTaz('b11_taz', 'gold');
      this.q = addSticker('b11_q', qTag(), 80, { renderOrder: 10 });
      this.a = addSticker('b11_a', optA(), 82, { renderOrder: 11 });
      this.qa = addSticker('b11_qa', optQ(), 82, { renderOrder: 11 });
      this.vs = addSticker('b11_vs', vsSt(), 86, { renderOrder: 12 });
      this.thumb = addSticker('b11_thumb', thumb(), 88, { renderOrder: 13 });
      this.tA = addSticker('b11_tA', tickA(), 90, { renderOrder: 14 });
      this.tQ = addSticker('b11_tQ', tickQ(), 90, { renderOrder: 14 });
      this.sp = [0, 1, 2, 3].map(i => addSticker('b11_sp' + i, sparkSt(48, { c: '#d8f0ff', c2: '#3f8cff', line: '#12305a' }), 92, { renderOrder: 15 }));
      this.chSmug = addChar('b11_smug', 'smug', 850, 14);
      this.chShrug = addChar('b11_shrug', 'shrug', 850, 14);
      this.chPoint = addChar('b11_point', 'point', 850, 14);
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 44.09 - 42.84, u = t / D, j = smJitter(gt, 41, 1.0);
      stage.setCamera({ x: lerp(-6, 6, smooth(u)) + j.dx * 0.5, y: lerp(4, -4, smooth(u)) + j.dy * 0.5, dz: lerp(0, 40, smooth(u)), zoom: lerp(1.0, 1.04, smooth(u)), roll: j.rot * 0.3 });
      const pq = popState(t, -0.10, { dur: 0.36, seed: 2, rotAmp: 0.14 });
      if (pq) placeSticker(this.q, 548 + j.dx, 330 + j.dy, { scale: 0.9 * pq.sx, rot: -0.03 + j.rot + pq.rot, alpha: pq.alpha });
      // two options pop at 0.30 (t=43.14 «بودی») — right: الفبایی, left: QWERTY (RTL reading: «الفبایی‌ش می‌کردی؟» first)
      const pa = popState(t, 0.26, { dur: 0.32, seed: 3, rotAmp: 0.3, bounce: 0.12 });
      if (pa) placeSticker(this.a, 700 + j.dx, 610 + j.dy + Math.sin(t * 5) * 6, { scale: 0.9 * pa.sx, rot: 0.03 + j.rot + pa.rot, alpha: pa.alpha }); else this.a.mesh.visible = false;
      const po = popState(t, 0.40, { dur: 0.32, seed: 4, rotAmp: 0.3, bounce: 0.12 });
      if (po) placeSticker(this.qa, 340 + j.dx, 870 + j.dy + Math.sin(t * 5 + 1.2) * 6, { scale: 0.9 * po.sx, rot: -0.04 + j.rot + po.rot, alpha: po.alpha }); else this.qa.mesh.visible = false;
      const pv = popState(t, 0.52, { dur: 0.3, seed: 5, rotAmp: 0.4 });
      if (pv) placeSticker(this.vs, 548 + j.dx, 760 + j.dy, { scale: 0.8 * pv.sx, rot: 0.1 + j.rot + pv.rot, alpha: pv.alpha }); else this.vs.mesh.visible = false;
      // hovering finger alternates between the two choices
      const pt = popState(t, 0.56, { dur: 0.28, seed: 6, rotAmp: 0.3 });
      if (pt) { const h = 0.5 + 0.5 * Math.sin((t - 0.56) * 5.2); const tx = lerp(340, 700, h), ty = lerp(960, 700, h); placeSticker(this.thumb, tx + j.dx, ty + j.dy, { scale: 0.84 * pt.sx, rot: -0.5 + h * 0.5 + j.rot, alpha: pt.alpha }); } else this.thumb.mesh.visible = false;
      windowPlace(this.tA, 900 + j.dx, 520 + j.dy, t, 0.56, null, { scale: 0.84, rot: 0.1, seed: 7, dur: 0.26 });
      windowPlace(this.tQ, 210 + j.dx, 980 + j.dy, t, 0.72, null, { scale: 0.84, rot: -0.08, seed: 8, dur: 0.26 });
      this.sp.forEach((L, i) => { const p = popState(t, 0.6 + i * 0.12, { dur: 0.3, seed: i + 9, rotAmp: 0.4 }); if (p) { const k = Math.floor((t - 0.6 - i * 0.12) / 0.6); const ph = frac((t - 0.6 - i * 0.12) / 0.6); placeSticker(L, 540 + Math.cos(i * 1.57 + 0.6 + k) * (330 + ph * 50), 700 + Math.sin(i * 1.57 + 0.6 + k) * (220 + ph * 40), { scale: (0.5 + 0.4 * Math.sin(ph * Math.PI)) * 0.9, rot: ph * 3, alpha: Math.sin(ph * Math.PI) * 0.9 }); } else L.mesh.visible = false; });
      const L = pose(t, [[0, this.chSmug], [0.22, this.chPoint], [0.5, this.chShrug]]);
      placeChar(L, 540, 1690, t, t < 0.22 ? -0.25 : t < 0.5 ? 0.22 : 0.5, { bob: 5, seed: 12, gt, scale: 0.94, dur: 0.30, rotAmp: 0.10 });
      ctx.ov.tint = ['#3f8cff', 0.10, 'soft-light'];
      ctx.ov.motes = { n: 32, color: '#cfe8ff', seed: 17, speed: 1.0, alpha: 0.6, drift: 28 };
      ctx.ov.bokeh = { color: '#bfe4ff', n: 14, alpha: 0.24, t: gt, seed: 9 };
      ctx.ov.vignette = 0.46; ctx.ov.vignetteColor = '#061226';
    }
  });
}
