// TOPIC FILE: aligns the narration words (SENT below) to whisper word timestamps (word_timestamps_small/medium.json from align_words.py),
// then groups them into subtitle pills (<=4 words, time-balanced) and writes video/js/topic/timings.js.
// For a new topic: edit SENT (word-for-word narration, one array per sentence) and ANCHOR (real [start,end] of each sentence from audio analysis).
// usage: node report_timings.mjs
import fs from 'fs';
const small = JSON.parse(fs.readFileSync('word_timestamps_small.json', 'utf8'));
const medium = JSON.parse(fs.readFileSync('word_timestamps_medium.json', 'utf8'));

const SENT = [
  ['به', 'کیبوردت', 'نگاه', 'کن.'],
  ['کی', 'تصمیم', 'گرفت', 'بعد', 'از', 'Q', 'بیاد', 'W؟!'],
  ['باور', 'می‌کنی', 'اولین', 'مدل‌ها', 'تقریباً', 'الفبایی', 'بودن؟'],
  ['سال', 'هزار', 'و', 'هشتصد', 'و', 'شصت', 'و', 'هشت،'],
  ['کریستوفر', 'شولز', 'ماشین', 'تحریری', 'ساخت'],
  ['که', 'دکمه‌هاش', 'شبیه', 'پیانو', 'بود.'],
  ['بعد', 'چیدمان', 'کم‌کم', 'عوض', 'شد.'],
  ['داستان', 'معروف', 'می‌گه:'],
  ['تایپیستا', 'انقدر'],
  ['تند', 'می‌زدن', 'که', 'میله‌ها', 'گیر', 'می‌کرد،'],
  ['پس', 'کیبورد', 'رو', 'عمداً', 'سخت'],
  ['کردن', 'که'],
  ['کُند', 'بشن.'],
  ['قشنگه...', 'ولی', 'محل', 'بحثه!'],
  ['مثلاً'],
  ['E', 'و', 'R'],
  ['که', 'زیاد', 'کنار', 'هم', 'میان،', 'چسبیده', 'به', 'همن.'],
  ['دو', 'محقق', 'ژاپنی', 'می‌گن'],
  ['چیدمان', 'بیشتر', 'به', 'خاطر', 'نیاز', 'تلگرافچی‌ها'],
  ['شکل', 'گرفت.'],
  ['بعد', 'شرکت', 'رمینگتون', 'این', 'ماشینا'],
  ['رو', 'فروخت', 'و', 'مردم', 'باهاش'],
  ['تایپ', 'یاد', 'گرفتن.'],
  ['دیگه', 'کی', 'حاضر', 'بود', 'از', 'اول', 'یاد', 'بگیره؟'],
  ['برای', 'همین،', 'صد', 'و', 'پنجاه', 'سال', 'بعد،'],
  ['هنوز', 'تو', 'گوشیت'],
  ['QWERTY', 'داری!'],
  ['تو', 'بودی،', 'الفبایی‌ش', 'می‌کردی؟'],
];
// approved anchor table (16 rows here because approved rows 9+10 are one sentence in text? no: keep 16 anchors matching SENT)
const ANCHOR = [
  [0.00, 1.01], [1.63, 3.86], [4.47, 6.93], [7.57, 8.81], [9.26, 11.11], [11.21, 12.25], [12.87, 14.03], [14.66, 15.46],
  [15.77, 16.62], [16.74, 18.38], [18.73, 19.89], [20.03, 20.39], [20.50, 20.97], [21.82, 23.28], [23.80, 24.13], [24.24, 24.86],
  [25.00, 26.71], [27.45, 28.62], [28.88, 30.83], [30.94, 31.30], [32.28, 33.74], [33.89, 34.96], [35.09, 35.71], [36.39, 37.69],
  [38.69, 40.37], [40.74, 41.55], [41.66, 42.12], [42.84, 43.99],
];

const norm = s => s.replace(/[«»،.:!؟?…\u200c\u200f\u200e\s]/g, '').replace(/ی/g, 'ی').replace(/ک/g, 'ک');
const sim = (a, b) => {
  a = norm(a); b = norm(b);
  if (!a || !b) return 0;
  if (a === b) return 1;
  // char overlap ratio (bigram-ish)
  let hit = 0; const used = new Array(b.length).fill(false);
  for (const ch of a) { const i = b.indexOf(ch); if (i >= 0 && !used[i]) { used[i] = true; hit++; } }
  return hit / Math.max(a.length, b.length);
};
// sequence alignment per sentence window
const NARR = SENT.flatMap((s, si) => s.map(w => ({ w, sent: si })));
const M = NARR.length;
const align = new Array(M).fill(-1);
let matched = 0;
let prevEnd = 0;
SENT.forEach((sent, si) => {
  const [a0, a1] = ANCHOR[si];
  // whisper candidates inside window (+-0.35s)
  const cand = [];
  small.words.forEach((w, idx) => { const mid = (w.start + w.end) / 2; if (mid >= a0 - 0.45 && mid <= a1 + 0.35) cand.push({ ...w, idx }); });
  const m = sent.length, n = cand.length;
  if (!n) return;
  const d = Array.from({ length: m + 1 }, () => new Float64Array(n + 1));
  const bk = Array.from({ length: m + 1 }, () => new Int8Array(n + 1));
  for (let i = 1; i <= m; i++) { d[i][0] = d[i - 1][0] + 1.1; bk[i][0] = 1; }
  for (let j = 1; j <= n; j++) { d[0][j] = d[0][j - 1] + 0.3; bk[0][j] = 2; }
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const sc = sim(sent[i - 1], cand[j - 1].word);
    const match = d[i - 1][j - 1] + (1 - sc) * 2.2;
    const del = d[i - 1][j] + 1.25;
    const ins = d[i][j - 1] + 0.3;
    let best = match, b = 0;
    if (del < best) { best = del; b = 1; }
    if (ins < best) { best = ins; b = 2; }
    d[i][j] = best; bk[i][j] = b;
  }
  let i = m, j = n; const loc = new Array(m).fill(-1);
  while (i > 0 || j > 0) {
    if (i === 0) { j--; continue; }
    if (j === 0) { i--; continue; }
    const b = bk[i][j];
    if (b === 0) { loc[i - 1] = cand[j - 1].idx; i--; j--; }
    else if (b === 1) i--; else j--;
  }
  // monotonic + inside-window clamp
  let lastIdx = -1;
  loc.forEach((wi, k) => {
    const gi = NARR.findIndex(x => x.sent === si) + k;
    if (wi >= 0 && wi > lastIdx) {
      const w = small.words[wi];
      const mid = (w.start + w.end) / 2;
      if (mid >= a0 - 0.25 && mid <= a1 + 0.1) { align[gi] = wi; lastIdx = wi; matched++; }
    }
  });
});
console.log('matched', matched, '/', M);

// Build word times: anchored by whisper; unmatched words get interpolated between neighbours.
const words = NARR.map((n, k) => ({ w: n.w, sent: n.sent, wi: align[k], s: 0, e: 0 }));
const W = idx => (idx >= 0 ? small.words[idx] : null);
for (let k = 0; k < M; k++) {
  const a = align[k];
  if (a >= 0) {
    words[k].s = small.words[a].start; words[k].e = small.words[a].end;
  }
}
// interpolate missing
for (let k = 0; k < M; k++) {
  if (align[k] >= 0) continue;
  // find prev/next matched
  let p = k - 1, q = k + 1;
  while (p >= 0 && align[p] < 0) p--;
  while (q < M && align[q] < 0) q++;
  const t0 = p >= 0 ? small.words[align[p]].end : (q < M ? small.words[align[q]].start : 0);
  const t1 = q < M ? small.words[align[q]].start : (p >= 0 ? small.words[align[p]].end : 67.7);
  const nMiss = q - p - 1;
  const r = (k - p - 1) / nMiss;
  const d = Math.max(0.05, (t1 - t0));
  words[k].s = t0 + d * r / nMiss * nMiss * 0 + d * (k - p - 1) / nMiss;
  words[k].e = words[k].s + d / nMiss;
}
// clean monotonic + clamp to anchors: word ends = next start if gap small
for (let k = 0; k < M; k++) {
  if (k < M - 1 && words[k + 1].sent === words[k].sent) {
    const gap = words[k + 1].s - words[k].e;
    if (gap < 0.06) { words[k].e = Math.max(words[k].e, words[k + 1].s - 0.01); }
  }
}
// ensure no overlap
for (let k = 1; k < M; k++) if (words[k].s < words[k - 1].e) words[k].s = words[k - 1].e;
// force sentence start/end within anchors
SENT.forEach((s, si) => {
  const ws = words.filter(w => w.sent === si);
  const [a0, a1] = ANCHOR[si];
  // spread: normalize so first word starts at a0 and last ends at a1 using current relative alignment
  const firstS = ws[0].s, lastE = ws[ws.length - 1].e;
  const span = Math.max(0.01, lastE - firstS);
  if (firstS > a0 + 0.35 || lastE < a1 - 0.35) {
    // stretch/compress proportionally to cover anchor span
    ws.forEach(w => { const s0 = (w.s - firstS) / span, e0 = (w.e - firstS) / span; w.s = a0 + s0 * (a1 - a0); w.e = a0 + e0 * (a1 - a0); });
  } else {
    ws[0].s = Math.min(ws[0].s, a0 + 0.05); ws[0].s = a0;
    ws[ws.length - 1].e = a1;
  }
  for (let k = 1; k < ws.length; k++) if (ws[k].s < ws[k - 1].s) ws[k].s = ws[k - 1].s + 0.01;
  for (let k = 0; k < ws.length - 1; k++) if (ws[k].e > ws[k + 1].s) ws[k].e = ws[k + 1].s - 0.005;
  for (let k = 0; k < ws.length; k++) if (ws[k].e <= ws[k].s) ws[k].e = ws[k].s + 0.06;
  ws[ws.length - 1].e = a1;
});
words.forEach(w => { w.s = Math.round(w.s * 1000) / 1000; w.e = Math.round(w.e * 1000) / 1000; });

// ---- Pills: within each sentence, split into <=4-word chunks, balanced by time, preferring breaks after punctuation/at longer gaps
const pills = [];
SENT.forEach((sent, si) => {
  const ws = words.filter(w => w.sent === si);
  const n = ws.length;
  // DP minimize sum over pills of (dur-1.55)^2*0.4 + awkwardness
  const best = new Array(n + 1).fill(Infinity); const prev = new Array(n + 1).fill(0);
  best[0] = 0;
  for (let e = 1; e <= n; e++) {
    for (let k = 1; k <= 4 && k <= e; k++) {
      const st = e - k;
      const dur = ws[e - 1].e - ws[st].s;
      const wordsN = k;
      let cost = 0.35 * Math.pow(dur - 1.5, 2) + (wordsN === 1 && n > 1 ? 0.6 : 0);
      if (k > 1 && ws[st].w.length <= 2 && !ws[st].w.startsWith('«')) cost += 0.35; // don't start with tiny word unless needed
      if (k === 2 && dur < 0.55 && n > 2) cost += 0.25;
      if (k === 4 && dur > 2.4) cost += 0.5;
      if (best[st] + cost < best[e]) { best[e] = best[st] + cost; prev[e] = st; }
    }
  }
  const cuts = []; let e = n;
  while (e > 0) { cuts.push([prev[e], e]); e = prev[e]; }
  cuts.reverse();
  for (const [a, b] of cuts) pills.push({ s: ws[a].s, e: ws[b - 1].e, sent: si, words: ws.slice(a, b).map(w => ({ w: w.w, s: w.s, e: w.e })) });
});
pills.forEach((p, i) => console.log(String(i).padStart(2), p.words.length, p.s.toFixed(2) + '-' + p.e.toFixed(2), p.words.map(w => w.w + '@' + w.s.toFixed(2)).join(' ')));
const DUR = parseFloat(process.env.DURATION || '44.09');
fs.writeFileSync('video/js/topic/timings.js', 'export const TIMINGS = ' + JSON.stringify({ duration: DUR, words: words.map(w => ({ w: w.w, s: w.s, e: w.e, sent: w.sent })), pills }) + ';\n');
fs.writeFileSync('timings_pretty.json', JSON.stringify({ pills, words }, null, 1));
console.log('pills', pills.length);
