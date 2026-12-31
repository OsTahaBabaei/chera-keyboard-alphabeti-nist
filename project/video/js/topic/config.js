// topic/config.js — timing config for «چرا کیبورد الفبایی نیست؟» (duration = voice length 44.09 s).
// Beat cuts sit on the narration pauses measured from the voice track.
export const TRANSITIONS = [
  { t0: 4.47 - 0.22, t1: 4.47 + 0.34, kind: 'feather', dir: 1 },    // B1 hook -> B2 alphabet
  { t0: 7.57 - 0.20, t1: 7.57 + 0.32, kind: 'feather', dir: -1 },   // B2 -> B3 Sholes 1868
  { t0: 14.66 - 0.20, t1: 14.66 + 0.32, kind: 'feather', dir: 1 },  // B3 -> B4 legend
  { t0: 18.73 - 0.20, t1: 18.73 + 0.32, kind: 'feather', dir: -1 }, // B4 -> B4b slowed down
  { t0: 21.82 - 0.24, t1: 21.82 + 0.40, kind: 'ink', dir: 1 },      // B4b -> B5 «محل بحث» (red stamp; ink in water)
  { t0: 23.80 - 0.18, t1: 23.80 + 0.28, kind: 'feather', dir: 1 },  // B5 -> B6 E & R
  { t0: 27.45 - 0.22, t1: 27.45 + 0.34, kind: 'feather', dir: -1 }, // B6 -> B7 telegraph
  { t0: 32.28 - 0.20, t1: 32.28 + 0.34, kind: 'feather', dir: 1 },  // B7 -> B8 Remington
  { t0: 36.39 - 0.22, t1: 36.39 + 0.34, kind: 'feather', dir: -1 }, // B8 -> B9 who would relearn
  { t0: 38.69 - 0.22, t1: 38.69 + 0.36, kind: 'feather', dir: 1 },  // B9 -> B10 150 years later
  { t0: 42.84 - 0.20, t1: 42.84 + 0.30, kind: 'feather', dir: -1 }, // B10 -> B11 question
];
// ink-wash seeds for kind:'ink' transitions (deep red ink, «محل بحث»)
export const INK_SEEDS = [
  { x: 540, y: 820, r: 1500, delay: 0.0, seed: 2, a: 0.95, color: '#6e1410' },
  { x: 240, y: 520, r: 800, delay: 0.1, seed: 5, a: 0.85, color: '#a8281c' },
  { x: 840, y: 1300, r: 840, delay: 0.12, seed: 7, a: 0.85, color: '#8a1c14' },
];
export const INK_COLOR = '#7a1612';
export const FADE_IN = 0.30, FADE_OUT = 0.16;
export const WIPE_COLORS = { core: '#fff3c9', mid: '#e9b847', edge: '#8a5a14', sparkle: '#fff3c9' };
