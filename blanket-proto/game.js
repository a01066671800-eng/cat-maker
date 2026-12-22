/* 담요 꾹꾹이 — standalone vertical-slice prototype (길냥이 메이커)
   30초 리듬 루프: 싱글·더블·양발 동시 꾹!·꾹~ 홀드 → 골골송 게이지 100% → 쓰담쓰담 보너스 → 웨이브 상승 */
(() => {
'use strict';

// ---------------------------------------------------------------- constants
const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];

const ROUND_TIME = 30;
const TRAVEL = 1.08;              // note fall time (s)
const COUNT_STEPS = 4;            // 3, 2, 1, 꾹꾹!
const COUNT_STEP_DUR = 0.55;      // 2.2s total
const PERFECT_WIN = 0.15;         // s
const GOOD_WIN = 0.30;            // s
const PET_DUR = 4.2;              // 골골송 폭발! 쓰담쓰담 window (s)
const PET_AUTO = 40;              // % auto fill over the window
const PET_FILL = 11;              // % per pat
const PET_HOLD_STEP = 0.125;      // s per auto-pat while holding
const HOLD_TICK = 0.15;           // s per sustained score tick while holding a 꾹~ hold note
const HOLD_TICK_SCORE = 30;
const HOLD_TICK_PURR = 1.2;
const HOLD_END_SCORE = 150;
const HOLD_END_PURR = 8;
const HOLD_RELEASE_GRACE = 0.30;  // release within this of the tail still completes

const WAVES = [
  { beat: 0.61, tag: '1단계 · 몽글몽글' },     // ~98 BPM : 싱글 + 왼-왼-오 / 오-오-왼 콤보
  { beat: 0.55, tag: '2단계 · 신나는 꾹꾹' },   // ~109 BPM : + 양발 동시 꾹! + 꾹~ 홀드
  { beat: 0.49, tag: '3단계 · 골골송 피버!' },  // ~122 BPM : 골골송 피버 믹스
];

// pattern blocks on the beat grid (lane 0 = 왼발, 1 = 오른발; 'dual' = 양발 동시, 'hold' = 꾹~ 홀드)
const POOLS = [
  // Wave 1 — singles + syncopated double combos (NO boring L-R-L-R)
  [
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 1, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 1 } ] },   // 왼-왼-오
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 1, kind: 'single', lane: 1 }, { at: 1.5, kind: 'single', lane: 0 } ] },   // 오-오-왼
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.75, kind: 'single', lane: 1 }, { at: 1.5, kind: 'single', lane: 1 }, { at: 2.25, kind: 'single', lane: 0 } ] }, // 왼-오-오-왼
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.75, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 0 } ] }, // 오-왼-왼
  ],
  // Wave 2 — adds 양발 동시 꾹! + 꾹~ 홀드
  [
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.75, kind: 'single', lane: 0 }, { at: 1.5, kind: 'dual' } ] },
    { len: 4.0, ev: [ { at: 0, kind: 'hold', lane: 0, span: 1.5 }, { at: 2.5, kind: 'single', lane: 1 }, { at: 3.0, kind: 'single', lane: 1 } ] },
    { len: 4.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.25, kind: 'hold', lane: 1, span: 1.5 } ] },
    { len: 3.5, ev: [ { at: 0, kind: 'dual' }, { at: 1.0, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 1 }, { at: 2.0, kind: 'single', lane: 1 } ] },
  ],
  // Wave 3 — lively cozy fever mix
  [
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.0, kind: 'single', lane: 1 }, { at: 1.75, kind: 'dual' } ] },
    { len: 3.75, ev: [ { at: 0, kind: 'hold', lane: 0, span: 1.5 }, { at: 2.25, kind: 'dual' } ] },
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.25, kind: 'dual' }, { at: 2.0, kind: 'single', lane: 1 } ] },
    { len: 3.75, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.5, kind: 'single', lane: 1 }, { at: 1.0, kind: 'single', lane: 0 }, { at: 1.5, kind: 'hold', lane: 1, span: 1.25 } ] },
  ],
];

const RANKS = [
  { min: 9500, key: 'S', title: '골골송 마스터' },
  { min: 6500, key: 'A', title: '담요 꾹꾹 달인' },
  { min: 3500, key: 'B', title: '담요 단짝' },
  { min: 0,    key: 'C', title: '꾹꾹이 새싹' },
];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
const PET_LINES = ['쓰담! +120', '골골~ +120', '꾹꾹! +120', '행복 +120', '몽글! +120'];

const LANE_COL = [
  { main: '#ff7fa6', light: '#ffd9e4', deep: '#d9547d', ink: '#9a2f52' },   // 왼발 : rose
  { main: '#f59a4a', light: '#ffe4c2', deep: '#c96a1e', ink: '#8a4512' },   // 오른발 : peach
];
const GOLD = { main: '#f7ad1e', light: '#fff4bd', deep: '#b96a06', ink: '#7a3a00' };
const LILAC = { main: '#b388eb', light: '#f0e4ff', deep: '#7d55c7', ink: '#4e2f86' };
const PAL = {
  pink:  ['#ff8fb1', '#ffb3c9', '#ff6f96', '#ffd6e2', '#ffffff'],
  cream: ['#fffdf2', '#fff6e2', '#ffe9cc', '#ffe0c4'],
  gold:  ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  heart: ['#ff6f91', '#ff8fa3', '#ff4d7d', '#ffa6b8'],
  petal: ['#ffd1dc', '#fff3b8', '#ffb7c9', '#ffe066', '#ffffff'],
  peach: ['#ffb87a', '#ffd6ae', '#f59a4a', '#fff0dc'],
  lilac: ['#d9c2ff', '#b388eb', '#f0e4ff', '#9a6ee0'],
};

// ---------------------------------------------------------------- dom
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');
const elScore = $('scoreVal'), elScoreBox = elScore.parentElement;
const elTime = $('timeVal'), elTimeBar = $('timeBar');
const elCombo = $('comboBadge');
const elMute = $('muteBtn');
const elHud = $('hud');
const elFxGlow = $('fxGlow'), elFxFever = $('fxFever'), elFxFlash = $('fxFlash');
const elFeverTag = $('feverTag'), elFinTag = $('finTag');
const elPurrPanel = $('purrPanel'), elPurrFill = $('purrFill'), elPurrPct = $('purrPct'), elWaveTag = $('waveTag');
const elPads = $('pads'), elPadL = $('padL'), elPadR = $('padR');
const elPetWrap = $('petWrap'), elPetPad = $('petPad'), elPetFill = $('petFill');
const elPetRingFill = $('petRingFill'), elPetPct = $('petPct');
const PET_RING_C = 2 * Math.PI * 52;
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elStart = $('startOverlay'), elResult = $('resultOverlay');
const elBreedRow = $('breedRow'), elHeroCat = $('heroCat');
const elStartBtn = $('startBtn'), elAgainBtn = $('againBtn'), elTitleBtn = $('titleBtn');
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elFinalScore = $('finalScore'), elMaxCombo = $('maxCombo');
const elPurrCount = $('purrCount'), elSnackCount = $('snackCount');
const elPerfectCount = $('perfectCount'), elGoodCount = $('goodCount'), elMissCount = $('missCount');

// safe-area probe
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);';
document.body.appendChild(probe);
const satPx = () => parseFloat(getComputedStyle(probe).paddingTop) || 0;
const sabPx = () => parseFloat(getComputedStyle(probe).paddingBottom) || 0;

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;
const frameKey = (breed, part) => `b_${breed}_${part}`;
const thumbKey = (breed) => `thumb_${breed}`;
function loadAll() {
  const jobs = [];
  const mk = (key, src) => {
    const im = new Image();
    IMG[key] = im;
    jobs.push(new Promise((res) => {
      im.onload = () => res({ key, ok: true });
      im.onerror = () => { console.error('image failed: ' + src); res({ key, ok: false }); };
      im.src = src;
    }));
  };
  mk('bg', 'assets/bg_blanket_room.webp');
  BREEDS.forEach((b) => {
    ['base', 'L', 'R', 'both'].forEach((part) => {
      const fname = part === 'base' ? `blanket_${b.id}.webp` : `blanket_${b.id}_${part}.webp`;
      mk(frameKey(b.id, part), `assets/sprites/${fname}`);
    });
    mk(thumbKey(b.id), `assets/sprites/blanket_${b.id}_thumb.webp`);
  });
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

// ---------------------------------------------------------------- view + layout
let vw = 390, vh = 844, dpr = 2;
const L = {
  scene: { x: 12, y: 112, w: 366, h: 366, cx: 195, cy: 295 },
  laneX: [100.5, 289.5], laneTop: 490, hitY: 688, padTop: 698, padBottom: 830,
};
const sf = () => Math.max(0.86, Math.min(1.16, vw / 390));

function resize() {
  const r = stage.getBoundingClientRect();
  vw = Math.max(1, r.width); vh = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  const sat = satPx(), sab = sabPx();
  const sceneY = 62 + sat + 42 + 8;          // below purr panel
  const padBottom = vh - 14 - sab;
  const padTop = padBottom - 132;
  const avail = padTop - sceneY;
  const maxScene = Math.min(vw - 24, 380);
  let s = Math.min(maxScene, avail - 186);
  s = Math.max(150, s);
  L.scene = { x: (vw - s) / 2, y: sceneY, w: s, h: s, cx: vw / 2, cy: sceneY + s / 2 };
  L.laneTop = sceneY + s + 12;
  L.hitY = padTop - 42;
  L.padTop = padTop; L.padBottom = padBottom;
  stage.style.setProperty('--pet-top', Math.round(L.laneTop - 8) + 'px');
  const pw = (vw - 24 - 12) / 2;
  L.laneX = [12 + pw / 2, 12 + pw + 12 + pw / 2];
}

// ---------------------------------------------------------------- audio
let AC = null, master = null, noiseBuf = null, muted = false;
function initAudio() {
  if (AC) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    AC = new Ctx();
    master = AC.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.5), AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function resumeAudio() { if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); }
function routeOut(node, pan) {
  if (pan && AC.createStereoPanner) {
    const p = AC.createStereoPanner(); p.pan.value = pan;
    node.connect(p); p.connect(master);
  } else node.connect(master);
}
function beep({ freq = 440, type = 'sine', t = 0, dur = 0.2, vol = 0.15, slide = null, attack = 0.006, pan = 0 }) {
  if (!AC || muted || !master) return;
  const t0 = AC.currentTime + t;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  routeOut(g, pan);
  o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise({ t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.005, pan = 0 }) {
  if (!AC || muted || !master || !noiseBuf) return;
  const t0 = AC.currentTime + t;
  const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const flt = AC.createBiquadFilter(); flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f0, t0);
  if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(flt); flt.connect(g);
  routeOut(g, pan);
  src.start(t0); src.stop(t0 + dur + 0.04);
}
function purrRumble({ t = 0, dur = 0.3, vol = 0.06, f0 = 190, f1 = 120 }) {
  // cozy low purr: filtered noise + soft low triangle
  noise({ t, dur, vol, type: 'lowpass', f0, f1, q: 1.4 });
  beep({ freq: (f0 + f1) / 2, type: 'triangle', t, dur: dur * 0.85, vol: vol * 0.9, slide: f1 });
}
const sfx = {
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.15 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.04 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.15 });
    noise({ dur: 0.3, vol: 0.035, type: 'highpass', f0: 4200, q: 0.5 });
  },
  ui() { beep({ freq: 760, type: 'sine', dur: 0.06, vol: 0.07 }); },
  beat() {   // cozy kalimba tick + tiny purr breath
    beep({ freq: 523.25, type: 'triangle', dur: 0.075, vol: 0.042 });
    beep({ freq: 1046.5, type: 'sine', dur: 0.04, vol: 0.015 });
    noise({ dur: 0.03, vol: 0.014, type: 'lowpass', f0: 260, q: 1.2 });
  },
  boop(combo, lane) {
    const i = Math.max(0, Math.min(PENTA.length - 1, combo - 1));
    const f = PENTA[i];
    const pan = lane === 0 ? -0.35 : 0.35;
    beep({ freq: f, type: 'triangle', dur: 0.24, vol: 0.15, pan });
    beep({ freq: f * 2, type: 'sine', dur: 0.16, vol: 0.05, pan });
    // soft blanket thump
    noise({ dur: 0.07, vol: 0.07, type: 'bandpass', f0: 520, f1: 190, q: 0.9, pan });
  },
  golden() {
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.05, dur: 0.36, vol: 0.11 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.05, dur: 0.22, vol: 0.032 });
    });
    noise({ dur: 0.4, vol: 0.028, type: 'highpass', f0: 5200, q: 0.4 });
  },
  halfDual(lane) {
    const pan = lane === 0 ? -0.4 : 0.4;
    beep({ freq: 659.25, type: 'triangle', dur: 0.12, vol: 0.12, pan });
    beep({ freq: 1318.5, type: 'sine', dur: 0.08, vol: 0.04, pan });
    noise({ dur: 0.06, vol: 0.06, type: 'bandpass', f0: 480, f1: 200, q: 0.9, pan });
  },
  dual() {
    // big deep blanket squash + golden chime + purr
    noise({ dur: 0.2, vol: 0.16, type: 'lowpass', f0: 340, f1: 90, q: 1.1 });
    beep({ freq: 130.8, type: 'triangle', dur: 0.22, vol: 0.14, slide: 98 });
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.035, dur: 0.42, vol: 0.12 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.035, dur: 0.26, vol: 0.04 });
    });
    purrRumble({ t: 0.02, dur: 0.4, vol: 0.07, f0: 200, f1: 130 });
  },
  holdStart() {
    purrRumble({ dur: 0.42, vol: 0.085, f0: 150, f1: 270 });
    beep({ freq: 196, type: 'triangle', dur: 0.3, vol: 0.1, slide: 294 });
    beep({ freq: 783.99, type: 'sine', dur: 0.12, vol: 0.05 });
  },
  holdTick(n) {
    const f = [659.25, 698.46, 783.99, 880.0, 987.77, 1046.5][n % 6];
    beep({ freq: f, type: 'sine', dur: 0.07, vol: 0.055 });
    noise({ dur: 0.06, vol: 0.03, type: 'lowpass', f0: 220, q: 1.2 });
  },
  holdEnd() {
    [880.0, 1174.66, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.32, vol: 0.12 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.045, dur: 0.2, vol: 0.035 });
    });
    purrRumble({ t: 0.05, dur: 0.36, vol: 0.06, f0: 210, f1: 140 });
  },
  miss() {
    noise({ dur: 0.1, vol: 0.05, type: 'bandpass', f0: 900, f1: 300, q: 1.1 });
    beep({ freq: 200, slide: 140, type: 'sine', dur: 0.14, vol: 0.06 });
  },
  empty() { beep({ freq: 380, type: 'sine', dur: 0.05, vol: 0.035 }); },
  purrBurst() {
    beep({ freq: 260, slide: 1040, type: 'sine', dur: 0.2, vol: 0.2 });
    purrRumble({ t: 0.02, dur: 0.6, vol: 0.09, f0: 180, f1: 120 });
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: 0.05 + i * 0.055, dur: 0.34, vol: 0.115 });
      beep({ freq: f * 2, type: 'sine', t: 0.05 + i * 0.055, dur: 0.22, vol: 0.035 });
    });
    noise({ dur: 0.35, vol: 0.04, type: 'highpass', f0: 4600, q: 0.5 });
  },
  pet(n) {
    const f = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0][n % 6];
    // soft fur pat
    noise({ dur: 0.09, vol: 0.07, type: 'bandpass', f0: 980, f1: 420, q: 0.8 });
    purrRumble({ dur: 0.22, vol: 0.05, f0: 170, f1: 125 });
    beep({ freq: f, type: 'triangle', dur: 0.16, vol: 0.11 });
    beep({ freq: f * 1.5, type: 'sine', dur: 0.1, vol: 0.045 });
  },
  petChirp() {
    beep({ freq: 880, slide: 1320, type: 'sine', dur: 0.09, vol: 0.13 });
    beep({ freq: 1175, slide: 1760, type: 'sine', t: 0.09, dur: 0.11, vol: 0.13 });
    beep({ freq: 1046.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.08 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.07 });
    purrRumble({ t: 0.1, dur: 0.4, vol: 0.05, f0: 190, f1: 130 });
  },
  bonus() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.06, dur: 0.3, vol: 0.11 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.06, dur: 0.2, vol: 0.03 });
    });
  },
  fever() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.3, vol: 0.12 })); },
  fanfare() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.085, dur: 0.36, vol: 0.14 }); beep({ freq: f * 2, type: 'sine', t: i * 0.085, dur: 0.24, vol: 0.038 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.13 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.09 });
    noise({ t: 0.55, dur: 0.5, vol: 0.036, type: 'highpass', f0: 4800, q: 0.4 });
  },
};

// ---------------------------------------------------------------- mute
const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#d2a066"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#d2a066"/><path d="M17 9l5 6M22 9l-5 6" stroke="#b03a2b"/></svg>';
function applyMute() {
  elMute.innerHTML = muted ? ICON_OFF : ICON_ON;
  elMute.classList.toggle('off', muted);
  if (master && AC) master.gain.setTargetAtTime(muted ? 0 : 0.9, AC.currentTime, 0.02);
}
elMute.innerHTML = ICON_ON;
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- state
let state = 'title';        // title | countdown | play | result
let ready = false;
let breed = 'calico';
let time = 0;               // global animation clock
let lastTs = 0;

let playPhase = 'knead';    // knead | pet
let wave = 1;
let timeLeft = ROUND_TIME;
let score = 0, combo = 0, maxCombo = 0;
let perfects = 0, goods = 0, misses = 0;
let purr = 0;               // 골골송 게이지 0..100
let purrCount = 0;          // 골골송 폭발 횟수
let snacks = 0;             // 츄르 간식 보너스 개수
let lastJudgeLog = [];

// knead / notes
let autoSchedule = true;
let rhythmT = 0, beatTickT = 0;
let beatDur = WAVES[0].beat;
let nextBlockT = 0, blockLastName = -1, singleCounter = 0;
let notes = [];
let nextNoteId = 1;
let hitFrame = { part: 'base', t: 0, big: false };
let squash = 0, squashDir = 0, squashT = 0;
let laneFlash = [0, 0];
let activeHold = null;
let holdKick = 0;

// pet bonus (Phase B)
let petT = 0, petFillVal = 0, petProgress = 0, pets = 0, petHolding = false, petHoldTimer = 0;
let petDrained = false, petDrainedAt = 0, petKick = 0;
let petPointers = new Set();

// fx
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let burstT = 9;
let splashT = 9;
let countT = 0, countIdx = -1;
let particles = [], popups = [], ambient = [];

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
const wcfg = () => WAVES[Math.min(WAVES.length, wave) - 1];
const noteSpeed = () => (L.hitY - L.laneTop) / TRAVEL;
const noteY = (n) => L.hitY - (n.hitT - rhythmT) * noteSpeed();
function vibrate(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- UI builder
function buildStartUI() {
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.type = 'button';
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/sprites/blanket_${b.id}_thumb.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elHeroCat.src = `assets/sprites/blanket_${breed}.webp`;
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('blanket_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
  elHeroCat.src = `assets/sprites/blanket_${breed}.webp`;
  sfx.ui();
}

// ---------------------------------------------------------------- HUD
function addScore(v, bump) {
  score += v;
  elScore.textContent = String(Math.max(0, Math.round(score)));
  if (bump) { elScoreBox.classList.remove('bump'); void elScoreBox.offsetWidth; elScoreBox.classList.add('bump'); }
}
function refreshCombo(pop) {
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 5);
  if (pop) { elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop'); }
}
function setPurr(v, bumpPanel) {
  purr = clamp(v, 0, 100);
  elPurrFill.style.width = purr.toFixed(1) + '%';
  elPurrPct.textContent = Math.round(purr) + '%';
  if (bumpPanel) { elPurrPanel.classList.remove('bump'); void elPurrPanel.offsetWidth; elPurrPanel.classList.add('bump'); }
}
function addPurr(v, bump) { setPurr(purr + v, bump); }
function setWaveTag() {
  const cfg = wcfg();
  elWaveTag.textContent = cfg.tag;
  elWaveTag.className = 'wave-tag' + (wave === 2 ? ' w2' : wave >= 3 ? ' w3' : '');
}
function resetHud() {
  addScore(-score, false);
  combo = 0; refreshCombo(false);
  setPurr(0, false);
  elTime.textContent = ROUND_TIME.toFixed(1);
  elTimeBar.style.width = '100%';
  elTimeBar.classList.remove('low');
  elFxFever.classList.remove('fever');
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elWaveTag.textContent = WAVES[0].tag; elWaveTag.className = 'wave-tag';
}
function logJudge(quality, kind, lane, golden) {
  lastJudgeLog.push({ quality, kind, lane, golden: !!golden, combo, purr: Math.round(purr), t: time });
  if (lastJudgeLog.length > 120) lastJudgeLog.shift();
}
function padGlow(lane, strong) {
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.remove('glow', 'glow-strong'); void pad.offsetWidth;
  pad.classList.add(strong ? 'glow-strong' : 'glow');
}

// ---------------------------------------------------------------- particles / popups
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind,
      x: x + rand(-4, 4), y: y + rand(-4, 4),
      vx: Math.cos(ang) * sp + (opts.vx ?? 0), vy: Math.sin(ang) * sp - (opts.up ?? 70),
      g: opts.g ?? 420, drag: opts.drag ?? 1.6,
      rot: rand(0, Math.PI * 2), vr: rand(-7, 7),
      size: rand(opts.sMin ?? 5, opts.sMax ?? 10),
      t: 0, dur: rand(opts.dMin ?? 0.35, opts.dMax ?? 0.65),
      color: opts.colors ? pick(opts.colors) : '#ffffff',
    });
  }
}
function popup(text, x, y, opts = {}) {
  const size = opts.size ?? 26;
  const half = (text.length * size * 0.62) / 2;
  const cx = clamp(x, Math.min(half + 8, vw / 2), Math.max(vw - half - 8, vw / 2));
  popups.push({
    text, x: cx, y, t: 0, dur: opts.dur ?? 0.95,
    color: opts.color ?? '#fff8e2', stroke: opts.stroke ?? '#5a3311',
    size, vy: opts.vy ?? 58, kind: opts.kind || null,
  });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }

// ---------------------------------------------------------------- flow
function clearPointers() {
  padPointers[0].clear(); padPointers[1].clear();
  elPadL.classList.remove('pressed'); elPadR.classList.remove('pressed');
  petPointers.clear(); elPetPad.classList.remove('pressed'); petHolding = false;
  activeHold = null;
}
function showTitle() {
  state = 'title';
  notes = []; particles = []; popups = [];
  playPhase = 'knead';
  timeLeft = ROUND_TIME; hitstop = 0; shakeT = 0; burstT = 9;
  clearPointers();
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elPurrPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elFxFever.classList.remove('fever');
  elPurrPanel.classList.remove('pet-mode');
  elStart.classList.remove('hidden');
}
function startCountdown() {
  initAudio(); resumeAudio();
  state = 'countdown';
  playPhase = 'knead';
  wave = 1;
  autoSchedule = true;
  notes = []; particles = []; popups = [];
  score = 0; combo = 0; maxCombo = 0; perfects = 0; goods = 0; misses = 0; lastJudgeLog = [];
  purrCount = 0; snacks = 0; pets = 0; petProgress = 0; petFillVal = 0; petT = 0;
  petDrained = false; petDrainedAt = 0; petKick = 0; petHolding = false; petHoldTimer = 0;
  timeLeft = ROUND_TIME;
  resetScheduler();
  hitFrame = { part: 'base', t: 0, big: false }; squash = 0; squashT = 0; laneFlash = [0, 0];
  holdKick = 0; hitstop = 0; shakeT = 0; burstT = 9; splashT = 9;
  clearPointers();
  resetHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elHud.classList.remove('hidden');
  elPurrPanel.classList.remove('hidden');
  elPurrPanel.classList.remove('pet-mode');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elPads.classList.add('hidden');
  elCountOverlay.classList.remove('hidden');
  elFeverTag.classList.add('hidden');
  elFxFever.classList.remove('fever');
  elFxGlow.classList.remove('pet');
  countT = 0; countIdx = -1;
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '꾹꾹!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    playPhase = 'knead';
    elPads.classList.remove('hidden');
    elPurrPanel.classList.remove('pet-mode');
    resetScheduler();
    scheduleNotes();
  }
}
function endRound() {
  state = 'result';
  playingCleanup();
  sfx.fanfare();
  let rank = RANKS[RANKS.length - 1];
  for (const r of RANKS) { if (score >= r.min) { rank = r; break; } }
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  elMaxCombo.textContent = String(maxCombo);
  elPurrCount.textContent = String(purrCount);
  elSnackCount.textContent = String(snacks);
  elPerfectCount.textContent = String(perfects);
  elGoodCount.textContent = String(goods);
  elMissCount.textContent = String(misses);
  elResult.classList.remove('hidden');
  const target = Math.round(score);
  const t0 = performance.now();
  elFinalScore.textContent = '0';
  const tickUp = (now) => {
    if (state !== 'result') return;
    const k = clamp((now - t0) / 650, 0, 1);
    elFinalScore.textContent = String(Math.round(target * easeOutCubic(k)));
    if (k < 1) requestAnimationFrame(tickUp);
  };
  requestAnimationFrame(tickUp);
}
function playingCleanup() {
  elHud.classList.add('hidden');
  elPurrPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elFxFever.classList.remove('fever');
  elPurrPanel.classList.remove('pet-mode');
  clearPointers();
  notes = [];
}

// ---------------------------------------------------------------- Phase A : 담요 꾹꾹이 리듬
function resetScheduler() {
  rhythmT = 0;
  beatDur = wcfg().beat;
  nextBlockT = TRAVEL + 0.85;
  beatTickT = nextBlockT;
  blockLastName = -1;
  singleCounter = 0;
  notes = [];
  activeHold = null;
  holdKick = 0;
}
function pickBlock() {
  const pool = POOLS[Math.min(POOLS.length, wave) - 1];
  let idx = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && idx === blockLastName) {
    idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  blockLastName = idx;
  return pool[idx];
}
function scheduleNotes() {
  if (!autoSchedule) return;
  if (state !== 'play' || playPhase !== 'knead') return;
  beatDur = wcfg().beat;
  let guard = 0;
  while (nextBlockT - rhythmT <= TRAVEL + beatDur * 1.2 && guard++ < 6) {
    const blk = pickBlock();
    for (const e of blk.ev) {
      const hitT = nextBlockT + e.at * beatDur;
      if (hitT - rhythmT > timeLeft) continue;      // don't spawn notes that land after the round
      const kind = e.kind;
      let golden = false;
      if (kind === 'single') {
        singleCounter++;
        const every = wave >= 3 ? 4 : 5;
        golden = singleCounter % every === 0;
      }
      notes.push({
        id: nextNoteId++, kind,
        lane: kind === 'dual' ? -1 : e.lane,
        hitT,
        span: kind === 'hold' ? (e.span || 1.5) : 0,
        holdDur: kind === 'hold' ? (e.span || 1.5) * beatDur : 0,
        golden, judged: false, result: null, seed: Math.random() * 10,
        pushed: [false, false], pushQ: [null, null],
      });
    }
    nextBlockT += blk.len * beatDur;
  }
}
function findCandidate(lane) {
  let best = null, bestDt = 1e9;
  for (const n of notes) {
    if (n.judged) continue;
    if (n.kind === 'dual') {
      if (n.pushed[lane]) continue;
      const dt = Math.abs(n.hitT - rhythmT);
      if (dt <= GOOD_WIN && noteY(n) <= L.hitY + 30 && dt < bestDt) { best = n; bestDt = dt; }
    } else {
      if (n.lane !== lane) continue;
      const dt = Math.abs(n.hitT - rhythmT);
      if (dt <= GOOD_WIN && noteY(n) <= L.hitY + 30 && dt < bestDt) { best = n; bestDt = dt; }
    }
  }
  return best ? { note: best, dt: bestDt } : { note: null, dt: 1e9 };
}
function tapPad(lane) {
  if (state !== 'play' || playPhase !== 'knead') return;
  initAudio(); resumeAudio();
  const cand = findCandidate(lane);
  if (cand.note) {
    const n = cand.note;
    const quality = cand.dt <= PERFECT_WIN ? 'PERFECT' : 'GOOD';
    if (n.kind === 'dual') {
      n.pushed[lane] = true;
      n.pushQ[lane] = quality;
      padGlow(lane, true);
      laneFlash[lane] = 1;
      sfx.halfDual(lane);
      spawnParticles('spark', L.laneX[lane], L.hitY - 18, 5, { colors: PAL.gold, sMin: 4, sMax: 8, up: 90, g: 140, dMax: 0.5 });
      if (n.pushed[0] && n.pushed[1]) hitDual(n);
      else popup('한 발 더!', L.laneX[lane], L.hitY - 54, { color: '#fff0a0', stroke: '#7a3a00', size: 19, dur: 0.5, vy: 24 });
      return;
    }
    if (n.kind === 'hold') { startHold(n, quality, lane); return; }
    hitSingle(n, quality);
    return;
  }
  // empty boop: no penalty, gentle feedback
  sfx.empty();
  const x = L.laneX[lane], y = L.hitY;
  padGlow(lane, false);
  spawnParticles('puff', x, y, 3, { colors: PAL.cream, sMin: 6, sMax: 10, up: 40, g: 220, dMax: 0.4 });
  popups.push({ text: '톡', x, y: y - 30, t: 0, dur: 0.45, color: '#fff8e2', stroke: '#9a6a52', size: 18, vy: 24, kind: null });
}
function hitSingle(n, quality) {
  n.judged = true; n.result = quality;
  const perfect = quality === 'PERFECT';
  const lane = n.lane, gold = n.golden;
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = (perfect ? 100 : 60) * (gold ? 2 : 1);
  addScore(gain, true);
  addPurr((perfect ? 11 : 7) * (gold ? 1.5 : 1), true);
  refreshCombo(true);
  logJudge(quality, 'single', lane, gold);

  hitFrame = { part: lane === 0 ? 'L' : 'R', t: 0.26, big: false };
  squash = 1; squashDir = lane === 0 ? -1 : 1; squashT = 0.22;
  laneFlash[lane] = 1;

  const x = L.laneX[lane], y = L.hitY;
  const S = L.scene;
  hitstop = Math.max(hitstop, gold ? 0.055 : perfect ? 0.03 : 0.015);
  shakeIt(gold ? 6.5 : perfect ? 2.6 : 1.4, gold ? 0.2 : 0.12);
  vibrate(gold ? 22 : 10);
  padGlow(lane, gold);

  const cols = gold ? PAL.gold : (lane === 0 ? PAL.pink : PAL.peach);
  spawnParticles('paw', x, y - 20, gold ? 10 : 5, { colors: cols, sMin: 7, sMax: 13, up: 120, g: 300, dMax: 0.6 });
  spawnParticles('spark', x, y - 20, gold ? 14 : 5, { colors: gold ? PAL.gold : PAL.cream, sMin: 4, sMax: 9, up: 70, g: 160, dMax: 0.55 });
  // knitted wool puff from the blanket
  for (let i = 0; i < (gold ? 4 : 2); i++) {
    particles.push({
      kind: 'puff', x: S.cx + rand(-S.w * 0.22, S.w * 0.22), y: S.y + S.h * 0.72,
      vx: rand(-40, 40), vy: rand(-150, -80), g: 30, drag: 1.4,
      rot: 0, vr: rand(-2, 2), size: rand(7, 13), t: 0, dur: rand(0.5, 0.75), color: pick(PAL.cream),
    });
  }
  popup(quality, x, y - 66, {
    color: perfect ? (gold ? '#fff0a0' : '#fffaf0') : '#d9f0ff',
    stroke: perfect ? (gold ? '#7a3a00' : '#8a3a1e') : '#3a4a6a',
    size: perfect ? 28 : 25, dur: 0.72, vy: 42,
  });
  popups.push({ text: '+' + gain, x, y: y - 38, t: 0, dur: 0.62, color: gold ? '#ffe066' : '#fff8e2', stroke: gold ? '#7a3a00' : LANE_COL[lane].ink, size: 20, vy: 36, kind: null });
  if (gold) {
    sfx.golden(); sfx.boop(combo, lane);
    popup('골든 꾹!', S.cx, S.y + 26, { color: '#ffe066', stroke: '#7a3a00', size: 24, dur: 0.9, vy: 24 });
  } else {
    sfx.boop(combo, lane);
  }
  if (combo > 0 && combo % 10 === 0) {
    popup(`x${combo} 콤보!`, S.cx, S.y + S.h * 0.86, { color: '#ff8a3e', stroke: '#fff6d8', size: 28, dur: 1.05, vy: 34 });
  }
  notes = notes.filter((v) => v !== n);
}
function hitDual(n) {
  n.judged = true;
  const quality = (n.pushQ[0] === 'PERFECT' && n.pushQ[1] === 'PERFECT') ? 'PERFECT' : 'GOOD';
  n.result = quality;
  const perfect = quality === 'PERFECT';
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = perfect ? 250 : 150;
  addScore(gain, true);
  addPurr(perfect ? 24 : 16, true);
  refreshCombo(true);
  logJudge(quality, 'dual', 2, true);

  hitFrame = { part: 'both', t: 0.44, big: true };
  squash = 1.4; squashDir = 0; squashT = 0.26;
  laneFlash[0] = 1; laneFlash[1] = 1;
  hitstop = Math.max(hitstop, 0.06);
  shakeIt(8.5, 0.26);
  vibrate([16, 26, 20]);
  padGlow(0, true); padGlow(1, true);
  sfx.dual();

  const y = L.hitY, S = L.scene;
  for (const lx of L.laneX) {
    spawnParticles('spark', lx, y - 20, 12, { colors: PAL.gold, sMin: 6, sMax: 13, up: 120, g: 200, dMax: 0.7 });
    spawnParticles('paw', lx, y - 20, 5, { colors: PAL.gold, sMin: 6, sMax: 11, up: 100, g: 260, dMax: 0.6 });
  }
  spawnParticles('puff', S.cx, S.cy + S.h * 0.2, 18, { colors: PAL.cream, sMin: 9, sMax: 17, spMin: 60, spMax: 260, up: 110, g: 210, drag: 2, dMax: 0.85 });
  spawnParticles('heart', S.cx, S.cy - 4, 10, { colors: PAL.heart, sMin: 8, sMax: 13, spMin: 70, spMax: 220, up: 120, g: 50, drag: 1.8, dMax: 1.0 });
  spawnParticles('spark', S.cx, S.cy, 16, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 100, spMax: 300, up: 60, g: 120, drag: 1.6, dMax: 0.85 });

  popup('양발 꾹! ✨', vw / 2, y - 74, { color: '#ffe066', stroke: '#7a3a00', size: 31, dur: 0.95, vy: 32 });
  popups = popups.filter((p) => p.text !== '한 발 더!');
  popup('+' + gain, vw / 2, y - 40, { color: '#fff8e2', stroke: '#7a3a00', size: 21, dur: 0.65, vy: 30 });
  popups.push({ text: '담요 푹~', x: S.cx, y: S.y + S.h * 0.88, t: 0, dur: 0.9, color: '#fff6d8', stroke: '#8a4a1e', size: 22, vy: 20, kind: null });

  notes = notes.filter((v) => v !== n);
  maybeStartPet();
}
function startHold(n, quality, lane) {
  n.judged = true; n.result = quality;
  const perfect = quality === 'PERFECT';
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = perfect ? 100 : 60;
  addScore(gain, true);
  addPurr(perfect ? 10 : 7, true);
  refreshCombo(true);
  logJudge(quality, 'holdStart', lane, false);

  hitFrame = { part: lane === 0 ? 'L' : 'R', t: 0.26, big: false };
  squash = 1; squashDir = lane === 0 ? -1 : 1; squashT = 0.2;
  laneFlash[lane] = 1;

  const x = L.laneX[lane];
  hitstop = Math.max(hitstop, perfect ? 0.03 : 0.015);
  shakeIt(2.6, 0.12);
  vibrate(12);
  padGlow(lane, false);
  sfx.holdStart();
  spawnParticles('spark', x, L.hitY - 20, 8, { colors: PAL.lilac, sMin: 5, sMax: 10, up: 90, g: 140, dMax: 0.6 });
  popup(quality, x, L.hitY - 64, {
    color: perfect ? '#fffaf0' : '#d9f0ff',
    stroke: perfect ? '#4e2f86' : '#3a4a6a',
    size: perfect ? 27 : 24, dur: 0.65, vy: 40,
  });
  popup('꾹~ 홀드!', x, L.hitY - 40, { color: '#f4e8ff', stroke: '#4e2f86', size: 21, dur: 0.8, vy: 26 });

  notes = notes.filter((v) => v !== n);
  activeHold = {
    note: n, lane, quality,
    startT: rhythmT, endT: n.hitT + n.holdDur,
    lastTickT: rhythmT, ticks: 0, gainAcc: 0,
  };
}
function updateHold() {
  if (!activeHold) return;
  const h = activeHold;
  const x = L.laneX[h.lane];
  while (rhythmT >= h.lastTickT + HOLD_TICK && rhythmT < h.endT + 0.0001) {
    h.lastTickT += HOLD_TICK;
    h.ticks++;
    h.gainAcc += HOLD_TICK_SCORE;
    addScore(HOLD_TICK_SCORE, false);
    addPurr(HOLD_TICK_PURR, false);
    holdKick = 1;
    laneFlash[h.lane] = Math.max(laneFlash[h.lane], 0.5);
    spawnParticles('spark', x + rand(-14, 14), L.hitY - 14, 2, { colors: PAL.lilac, sMin: 3, sMax: 6, up: 60, g: 110, dMax: 0.45 });
    sfx.holdTick(h.ticks);
    if (h.ticks % 2 === 0) {
      popups = popups.filter((p) => p.kind !== 'holdtick');
      popups.push({ text: '+' + (HOLD_TICK_SCORE * 2), x: x + (h.ticks % 4 === 0 ? -52 : 52), y: L.hitY - 30, t: 0, dur: 0.5, color: '#f0e6ff', stroke: '#4e2f86', size: 17, vy: 24, kind: 'holdtick' });
    }
  }
  if (rhythmT >= h.endT) completeHold();
}
function completeHold() {
  const h = activeHold; if (!h) return;
  activeHold = null;
  maxCombo = Math.max(maxCombo, combo);
  addScore(HOLD_END_SCORE, true);
  addPurr(HOLD_END_PURR, true);
  refreshCombo(true);
  logJudge('HOLD!', 'holdEnd', h.lane, false);

  hitFrame = { part: h.lane === 0 ? 'L' : 'R', t: 0.34, big: false };
  squash = 1.12; squashDir = h.lane === 0 ? -1 : 1; squashT = 0.22;
  laneFlash[h.lane] = 1;
  sfx.holdEnd();
  vibrate(16);
  const x = L.laneX[h.lane];
  spawnParticles('heart', x, L.hitY - 20, 6, { colors: PAL.heart, sMin: 7, sMax: 12, spMin: 40, spMax: 130, up: 110, g: 50, drag: 1.7, dMax: 0.95 });
  spawnParticles('spark', x, L.hitY - 20, 10, { colors: PAL.lilac.concat(PAL.gold), sMin: 5, sMax: 10, spMin: 60, spMax: 190, up: 80, g: 120, dMax: 0.7 });
  popup('꾹~ 성공!', x, L.hitY - 60, { color: '#f0e4ff', stroke: '#4e2f86', size: 25, dur: 0.9, vy: 32 });
  popup('+' + HOLD_END_SCORE, x, L.hitY - 36, { color: '#fff8e2', stroke: '#4e2f86', size: 19, dur: 0.65, vy: 26 });
  maybeStartPet();
}
function breakHold() {
  const h = activeHold; if (!h) return;
  activeHold = null;
  combo = 0; refreshCombo(true);
  misses++;
  logJudge('MISS', 'holdBreak', h.lane, false);
  shakeIt(1.6, 0.1);
  sfx.miss();
  const x = L.laneX[h.lane];
  popup('앗! 홀드 놓침', x, L.hitY - 56, { color: '#d8cfc4', stroke: '#5a4636', size: 21, dur: 0.85, vy: 26 });
  spawnParticles('puff', x, L.hitY - 10, 5, { colors: PAL.cream, sMin: 6, sMax: 10, up: 50, g: 180, dMax: 0.5 });
}
function missNote(n) {
  n.judged = true; n.result = 'MISS';
  misses++;
  combo = 0;
  refreshCombo(true);
  logJudge('MISS', n.kind, n.kind === 'dual' ? 2 : n.lane, n.golden);
  const x = n.kind === 'dual' ? vw / 2 : L.laneX[n.lane];
  popup('MISS', x, L.hitY - 56, { color: '#c9c2b8', stroke: '#5a4636', size: 24, dur: 0.7, vy: 34 });
  sfx.miss();
  shakeIt(1.6, 0.1);
}
function maybeStartPet() {
  if (state === 'play' && playPhase === 'knead' && purr >= 100 && timeLeft > 1.6 && !activeHold) startPetBonus();
}
function updateKnead(dt) {
  rhythmT += dt;
  const cfg = wcfg();
  while (rhythmT >= beatTickT) {
    sfx.beat();
    beatTickT += cfg.beat;
  }
  scheduleNotes();
  if (activeHold) updateHold();
  for (const n of notes) {
    if (!n.judged && rhythmT > n.hitT + GOOD_WIN) missNote(n);
  }
  notes = notes.filter((n) => !n.judged);
  maybeStartPet();
}

// ---------------------------------------------------------------- Phase B : 골골송 폭발! → 쓰담쓰담 보너스
function applyPetProgress(p) {
  petProgress = p;
  elPetFill.style.width = p.toFixed(1) + '%';
  elPetRingFill.style.strokeDashoffset = (PET_RING_C * (1 - p / 100)).toFixed(2);
  elPetPct.textContent = Math.round(p) + '%';
}
function resetPetUI() {
  elPetWrap.classList.remove('started');
  elPetPad.classList.remove('pat', 'pressed');
  applyPetProgress(0);
}
function startPetBonus() {
  if (playPhase !== 'knead' || state !== 'play') return;
  playPhase = 'pet';
  setPurr(100, true);
  notes = [];
  activeHold = null;
  clearPointers();
  petT = 0; petFillVal = 0; pets = 0; petHolding = false; petHoldTimer = 0;
  petDrained = false; petDrainedAt = 0; petKick = 0;
  burstT = 0; splashT = 0;
  hitstop = Math.max(hitstop, 0.045);
  shakeIt(7.5, 0.28);
  elPads.classList.add('hidden');
  resetPetUI();
  elPetWrap.classList.remove('hidden');
  elPetWrap.style.animation = 'none'; void elPetWrap.offsetWidth; elPetWrap.style.animation = '';
  elFxGlow.classList.add('pet');
  elPurrPanel.classList.add('pet-mode');
  elFeverTag.classList.add('hidden');
  elWaveTag.textContent = '쓰담쓰담!';
  elWaveTag.className = 'wave-tag w3';
  popups = [];
  sfx.purrBurst();
  vibrate([18, 30, 26]);
  const S = L.scene;
  popup('골골송 폭발! ✨', S.cx, S.y + S.h * 0.14, { color: '#fff8d8', stroke: '#a3550a', size: 35, dur: 0.85, vy: 20 });
  spawnParticles('spark', S.cx, S.cy, 26, { colors: PAL.gold, sMin: 6, sMax: 13, spMin: 120, spMax: 360, up: 50, g: 120, drag: 1.6, dMax: 0.9 });
  spawnParticles('heart', S.cx, S.cy - 10, 14, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 100, spMax: 260, up: 120, g: 60, drag: 1.8, dMax: 1.0 });
  spawnParticles('puff', S.cx, S.cy + S.h * 0.18, 18, { colors: PAL.cream, sMin: 9, sMax: 17, spMin: 80, spMax: 280, up: 120, g: 220, drag: 2, dMax: 0.9 });
}
function pet() {
  if (state !== 'play' || playPhase !== 'pet' || petDrained) return;
  pets++;
  petFillVal = Math.min(140, petFillVal + PET_FILL);
  const auto = PET_AUTO * clamp(petT / PET_DUR, 0, 1);
  applyPetProgress(clamp(Math.max(auto, petFillVal), 0, 100));
  elPetWrap.classList.add('started');
  addScore(120, true);
  petKick = 1; splashT = 0;
  const S = L.scene;
  // popups flank the center ring, tagged so fast taps replace each other cleanly
  const line = PET_LINES[(pets - 1) % PET_LINES.length];
  popups = popups.filter((p) => !(p.kind === 'pet' && p.t > 0.16));
  const gx = pets % 2 ? vw * 0.2 : vw * 0.8;
  popups.push({ kind: 'pet', text: line, x: gx, y: L.scene.y + L.scene.h + 44 + (pets % 2) * 30, t: 0, dur: 0.62, color: '#fff8e2', stroke: '#a3550a', size: 21, vy: 26 });
  if (pets > 0 && pets % 4 === 0) {
    popups.push({ text: pick(['골골골~', '몽글몽글!', '쓰담쓰담!']), x: S.cx + rand(-40, 40), y: S.cy - S.h * 0.34, t: 0, dur: 0.7, color: '#ffe066', stroke: '#8a4300', size: 22, vy: 30, kind: null });
  }
  // hearts + wool puffs at the blanket
  spawnParticles('heart', S.cx + rand(-S.w * 0.22, S.w * 0.22), S.cy + S.h * 0.16, 3, { colors: PAL.heart, sMin: 7, sMax: 12, spMin: 30, spMax: 110, up: 120, g: 30, drag: 1.7, dMax: 0.95 });
  spawnParticles('puff', S.cx + rand(-S.w * 0.24, S.w * 0.24), S.cy + S.h * 0.24, 4, { colors: PAL.cream, sMin: 7, sMax: 13, spMin: 30, spMax: 130, up: 70, g: 120, drag: 1.8, dMax: 0.7 });
  spawnParticles('spark', S.cx, S.cy, 3, { colors: PAL.gold, sMin: 4, sMax: 8, spMin: 50, spMax: 160, up: 70, g: 90, dMax: 0.6 });
  sfx.pet(pets);
  shakeIt(1.8, 0.08);
  elPetPad.classList.remove('pat'); void elPetPad.offsetWidth; elPetPad.classList.add('pat');
  if (petProgress >= 100 && !petDrained) finishPet();
}
function finishPet() {
  if (petDrained) return;
  petDrained = true; petDrainedAt = petT;
  addScore(200, true);
  sfx.petChirp();
  popup('쓰담 대성공! +200', vw / 2, L.scene.cy - L.scene.h * 0.36, { color: '#ffe066', stroke: '#7a3a00', size: 26, dur: 1.1, vy: 30 });
  spawnParticles('heart', L.scene.cx, L.scene.cy, 16, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 80, spMax: 240, up: 110, g: 40, drag: 1.8, dMax: 1.1 });
  spawnParticles('spark', L.scene.cx, L.scene.cy, 14, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 90, spMax: 260, up: 70, g: 100, dMax: 0.9 });
}
function updatePet(dt) {
  petT += dt;
  if (petHolding && !petDrained) {
    petHoldTimer += dt;
    while (petHoldTimer >= PET_HOLD_STEP) { petHoldTimer -= PET_HOLD_STEP; pet(); if (petDrained) break; }
  }
  if (!petDrained) {
    const autoP = clamp(PET_AUTO * clamp(petT / PET_DUR, 0, 1), 0, 100);
    if (autoP > petProgress) applyPetProgress(clamp(Math.max(petFillVal, autoP), 0, 100));
  }
  // ambient hearts + wool fluff during the bonus
  if (Math.random() < dt * 5) {
    const S = L.scene;
    particles.push({
      kind: 'heart', x: S.cx + rand(-S.w * 0.3, S.w * 0.3), y: S.cy + rand(-S.h * 0.05, S.h * 0.25),
      vx: rand(-18, 18), vy: rand(-70, -34), g: -20, drag: 0.8, rot: rand(-0.3, 0.3), vr: rand(-1, 1),
      size: rand(6, 11), t: 0, dur: rand(0.8, 1.35), color: pick(PAL.heart),
    });
  }
  if (Math.random() < dt * 12) {
    particles.push({
      kind: 'puff', x: rand(24, vw - 24), y: L.laneTop - 10, vx: rand(-14, 14), vy: rand(60, 130), g: 60, drag: 0.4,
      rot: rand(-0.3, 0.3), vr: rand(-1, 1), size: rand(5, 10), t: 0, dur: rand(0.9, 1.3), color: pick(PAL.cream),
    });
  }
  if (petT >= PET_DUR || (petDrained && petT >= petDrainedAt + 0.55)) endPetBonus();
}
function endPetBonus() {
  playPhase = 'knead';
  purrCount++;
  addScore(300, true);
  if (petDrained) { snacks++; addScore(100, true); }
  sfx.bonus(); sfx.petChirp();
  popup(petDrained ? '회복 + 간식(츄르) 보너스! +300' : '회복 보너스! +300', vw / 2, L.scene.cy - L.scene.h * 0.38, { color: '#ffe066', stroke: '#7a3a00', size: 23, dur: 1.3, vy: 28 });
  const S = L.scene;
  spawnParticles('spark', S.cx, S.cy, 16, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 80, spMax: 260, up: 60, g: 100, dMax: 0.85 });
  spawnParticles('heart', S.cx, S.cy - 10, 8, { colors: PAL.heart, sMin: 8, sMax: 13, spMin: 60, spMax: 180, up: 100, g: 30, dMax: 1.0 });

  // reset gauge & escalate wave
  setPurr(0, false);
  wave = Math.min(WAVES.length, wave + 1);
  setWaveTag();
  if (wave >= WAVES.length) {
    elFxFever.classList.add('fever');
    elFeverTag.classList.remove('hidden');
    elFeverTag.innerHTML = '골골송 피버! <b>3단계</b>';
    sfx.fever();
    popup('3단계 · 골골송 피버!', S.cx, S.y + 20, { color: '#ffd83d', stroke: '#7a3200', size: 26, dur: 1.15, vy: 22 });
  } else {
    popup(`${wave}단계 · 신나는 꾹꾹!`, S.cx, S.y + 20, { color: '#fff0c2', stroke: '#8a4300', size: 24, dur: 1.1, vy: 22 });
  }

  elPetWrap.classList.add('hidden');
  elPads.classList.remove('hidden');
  elPurrPanel.classList.remove('pet-mode');
  elFxGlow.classList.remove('pet');
  elFeverTag.classList.toggle('hidden', wave < WAVES.length);
  resetPetUI();
  clearPointers();

  // restart Phase A smoothly on the new wave
  resetScheduler();   // resets rhythmT, nextBlockT, beatTickT and beatDur for the new wave
  hitFrame = { part: 'base', t: 0, big: false };
  scheduleNotes();
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  timeLeft -= dt;
  const remain = Math.max(0, timeLeft);
  elTime.textContent = remain.toFixed(1);
  elTimeBar.style.width = (remain / ROUND_TIME * 100).toFixed(2) + '%';
  elTimeBar.classList.toggle('low', remain <= 5);
  if (remain <= 5 && elFinTag.classList.contains('hidden')) {
    elFinTag.classList.remove('hidden');
    if (playPhase === 'knead') popup('마지막 5초!', vw / 2, L.scene.y + 24, { color: '#ffe066', stroke: '#7a3a00', size: 24, dur: 1.0, vy: 20 });
  }
  if (remain <= 0) { endRound(); return; }

  if (playPhase === 'knead') updateKnead(dt);
  else updatePet(dt);
}

function updateFX(dt) {
  if (burstT < 1) burstT += dt;
  if (splashT < 1) splashT += dt;
  if (hitFrame.t > 0) hitFrame.t = Math.max(0, hitFrame.t - dt);
  if (squashT > 0) { squashT -= dt; if (squashT <= 0) { squash = 0; squashT = 0; } }
  laneFlash[0] = Math.max(0, laneFlash[0] - dt * 4.5);
  laneFlash[1] = Math.max(0, laneFlash[1] - dt * 4.5);
  if (holdKick > 0) holdKick = Math.max(0, holdKick - dt * 5.5);
  if (petKick > 0) petKick = Math.max(0, petKick - dt * 5.5);

  for (const p of popups) p.t += dt;
  popups = popups.filter((p) => p.t < p.dur);
  for (const p of particles) {
    p.t += dt;
    p.vx *= Math.exp(-p.drag * dt);
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  particles = particles.filter((p) => p.t < p.dur);
  if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  updateAmbient(dt);
}

// ---------------------------------------------------------------- ambient life
function newAmbient(anywhere) {
  const kind = Math.random() < 0.62 ? 'petal' : 'mote';
  return {
    kind,
    x: anywhere ? rand(0, 1) : rand(-0.05, 0.45),
    y: anywhere ? rand(0, 1) : rand(0.1, 0.4),
    vx: rand(0.012, 0.03), vy: rand(0.01, 0.024),
    rot: rand(0, 6), vr: rand(-1.4, 1.4), size: kind === 'petal' ? rand(3.5, 6.5) : rand(2, 4),
    ph: rand(0, 6), color: kind === 'petal' ? pick(PAL.petal) : '#fff6dc', tw: rand(0.6, 1.4),
  };
}
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 9; i++) ambient.push(newAmbient(true));
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    a.x += a.vx * dt + Math.sin(time * 1.2 + a.ph) * 0.006 * dt;
    a.y += a.vy * dt;
    a.rot += a.vr * dt;
    if (a.x > 1.08 || a.y > 1.02) ambient[i] = newAmbient(false);
  }
}

// ---------------------------------------------------------------- drawing helpers
function roundRectPath(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}
function drawPawShape(c, x, y, size, rot, color, alpha) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath(); c.ellipse(0, size * 0.2, size * 0.4, size * 0.33, 0, 0, Math.PI * 2); c.fill();
  const toes = [[-0.44, -0.08, -0.35], [-0.16, -0.4, -0.12], [0.16, -0.4, 0.12], [0.44, -0.08, 0.35]];
  for (const [dx, dy, rr] of toes) {
    c.beginPath(); c.ellipse(dx * size, dy * size, size * 0.15, size * 0.2, rr, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function drawHeartShape(c, x, y, s, rot, alpha, color) {
  c.save();
  c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0.42);
  c.bezierCurveTo(-0.95, -0.28, -0.5, -1.05, 0, -0.46);
  c.bezierCurveTo(0.5, -1.05, 0.95, -0.28, 0, 0.42);
  c.fill();
  c.restore();
}
function drawSparkShape(c, x, y, r, rot, alpha, color) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.36;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const s = Math.max(vw / bg.naturalWidth, vh / bg.naturalHeight);
    const dw = bg.naturalWidth * s, dh = bg.naturalHeight * s;
    ctx.drawImage(bg, (vw - dw) / 2, (vh - dh) / 2, dw, dh);
  }
  // soft warm vignette
  const g = ctx.createRadialGradient(vw / 2, vh * 0.36, vw * 0.2, vw / 2, vh * 0.42, vh * 0.72);
  g.addColorStop(0, 'rgba(255,248,230,0)');
  g.addColorStop(1, 'rgba(150,95,50,.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, vh);
}
function drawAmbient() {
  for (const a of ambient) {
    const px = a.x * vw, py = a.y * vh;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(a.rot);
    if (a.kind === 'petal') {
      ctx.globalAlpha = 0.78; ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(0, 0, a.size, a.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const k = 0.5 + 0.5 * Math.sin(time * a.tw * 2 + a.ph);
      ctx.globalAlpha = 0.2 + 0.5 * k; ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.arc(0, 0, a.size * (0.7 + k * 0.4), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function currentFramePart() {
  if (state === 'title' || state === 'result') return 'base';
  if (activeHold) return activeHold.lane === 0 ? 'L' : 'R';
  if (hitFrame.t > 0) return hitFrame.part;
  return 'base';
}
function frameImage() {
  const part = currentFramePart();
  const im = IMG[frameKey(breed, part)];
  if (im && im.complete && im.naturalWidth > 0) return im;
  const base = IMG[frameKey(breed, 'base')];
  return base && base.complete && base.naturalWidth > 0 ? base : null;
}

function drawScene() {
  const S = L.scene;
  const img = frameImage();
  if (!img) return;
  const petting = playPhase === 'pet' && state === 'play';
  const fever = state === 'play' && wave >= WAVES.length && playPhase === 'knead';
  const holding = !!activeHold && state === 'play';

  // golden cozy glow behind card
  const glowK = petting ? (0.62 + 0.22 * Math.sin(time * 6) + petKick * 0.25) : fever ? 0.3 : holding ? 0.24 : state === 'title' ? 0.28 : 0.12;
  const glowR = S.w * 0.86;
  const gg = ctx.createRadialGradient(S.cx, S.cy, S.w * 0.2, S.cx, S.cy, glowR);
  if (petting) {
    gg.addColorStop(0, `rgba(255,226,140,${0.62 * glowK})`);
    gg.addColorStop(0.55, `rgba(255,190,70,${0.34 * glowK})`);
    gg.addColorStop(1, 'rgba(255,180,60,0)');
  } else {
    gg.addColorStop(0, `rgba(255,236,200,${0.5 * glowK})`);
    gg.addColorStop(1, 'rgba(255,220,170,0)');
  }
  ctx.save();
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.arc(S.cx, S.cy, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // squash & bob transform
  let sx = 1, sy = 1, ox = 0, oy = 0, rot = 0;
  if (squashT > 0) {
    const k = squashT / 0.26;
    const amt = squash * Math.max(0, k);
    sx *= 1 + 0.05 * amt; sy *= 1 - 0.045 * amt;
    ox += (squashDir || 0) * 7 * amt;
    oy += 5 * amt;
  }
  if (holding) {
    const bob = Math.sin(time * 11) * 2.2;
    oy += bob;
    sy *= 1 - 0.03 * (0.6 + 0.4 * Math.sin(time * 11)) - holdKick * 0.02;
    sx *= 1 + 0.024 * (0.6 + 0.4 * Math.sin(time * 11)) + holdKick * 0.02;
    rot = (activeHold.lane === 0 ? -1 : 1) * 0.008;
  } else if (petting) {
    const bob = Math.sin(time * 10.5) * 2.6 + petKick * 5.5;
    oy += bob;
    sy *= 1 + 0.02 * Math.sin(time * 10.5) + petKick * 0.04;
    sx *= 1 - 0.016 * Math.sin(time * 10.5) - petKick * 0.03;
    rot = Math.sin(time * 5.2) * 0.008;
  } else if (state === 'title') {
    sy *= 1 + Math.sin(time * 2.2) * 0.012;
    sx *= 1 - Math.sin(time * 2.2) * 0.006;
  }

  ctx.save();
  ctx.translate(S.cx + ox, S.cy + oy);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  const hw = S.w / 2, hh = S.h / 2;

  // drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(90,50,20,.42)';
  ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  roundRectPath(ctx, -hw - 5, -hh - 5, S.w + 10, S.h + 10, 30);
  ctx.fillStyle = '#fff7e6';
  ctx.fill();
  ctx.restore();

  // frame border
  roundRectPath(ctx, -hw - 5, -hh - 5, S.w + 10, S.h + 10, 30);
  ctx.lineWidth = 3.5; ctx.strokeStyle = petting ? '#e8a53a' : holding ? '#b388eb' : '#d2a066';
  ctx.stroke();

  // clipped watercolor scene
  ctx.save();
  roundRectPath(ctx, -hw, -hh, S.w, S.h, 24);
  ctx.clip();
  const zoom = 1.06;
  ctx.drawImage(img, -hw * zoom, -hh * zoom, S.w * zoom, S.h * zoom);

  // knead side-flash
  for (let lane = 0; lane < 2; lane++) {
    if (laneFlash[lane] > 0) {
      const k = laneFlash[lane];
      const fx = lane === 0 ? -hw * 0.55 : hw * 0.55;
      const fg = ctx.createRadialGradient(fx, hh * 0.35, 8, fx, hh * 0.35, S.w * 0.62);
      const c = lane === 0 ? '255,140,180' : '255,175,100';
      fg.addColorStop(0, `rgba(${c},${0.45 * k})`);
      fg.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = fg;
      ctx.fillRect(-hw, -hh, S.w, S.h);
    }
  }
  // hold lilac wash
  if (holding) {
    const k = 0.14 + 0.05 * Math.sin(time * 8) + holdKick * 0.08;
    const wg = ctx.createLinearGradient(0, -hh, 0, hh);
    wg.addColorStop(0, `rgba(200,170,255,${k})`);
    wg.addColorStop(0.5, `rgba(210,170,250,${k * 0.3})`);
    wg.addColorStop(1, `rgba(180,130,240,${k * 0.8})`);
    ctx.fillStyle = wg;
    ctx.fillRect(-hw, -hh, S.w, S.h);
  }
  // petting warm honey wash overlay
  if (petting) {
    const k = 0.16 + 0.05 * Math.sin(time * 5) + petKick * 0.1;
    const wg = ctx.createLinearGradient(0, -hh, 0, hh);
    wg.addColorStop(0, `rgba(255,224,130,${k})`);
    wg.addColorStop(0.55, `rgba(255,200,90,${k * 0.35})`);
    wg.addColorStop(1, `rgba(255,180,70,${k * 0.8})`);
    ctx.fillStyle = wg;
    ctx.fillRect(-hw, -hh, S.w, S.h);
  }
  // inner vignette
  ctx.save();
  const vg = ctx.createRadialGradient(0, 0, S.w * 0.34, 0, 0, S.w * 0.72);
  vg.addColorStop(0, 'rgba(120,70,30,0)');
  vg.addColorStop(1, 'rgba(120,70,30,.2)');
  ctx.fillStyle = vg;
  ctx.fillRect(-hw, -hh, S.w, S.h);
  ctx.restore();
  ctx.restore(); // clip

  // washi tape corners for storybook feel
  ctx.save();
  ctx.globalAlpha = 0.9;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * (hw - 6), -hh - 2);
    ctx.rotate(side * -0.62);
    ctx.fillStyle = side < 0 ? 'rgba(255,190,205,.85)' : 'rgba(255,216,150,.85)';
    ctx.fillRect(-19, -6, 38, 12);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1;
    ctx.strokeRect(-19, -6, 38, 12);
    ctx.restore();
  }
  ctx.restore();

  ctx.restore(); // transform

  // burst ring (골골송 폭발!)
  if (burstT < 0.62 && state === 'play') {
    const k = clamp(burstT / 0.62, 0, 1);
    ctx.save();
    ctx.translate(S.cx, S.cy);
    const r = lerp(S.w * 0.12, S.w * 0.85, easeOutCubic(k));
    ctx.globalAlpha = (1 - k) * 0.95;
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = lerp(16, 2, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,80,.9)'; ctx.lineWidth = lerp(9, 1, k);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.strokeStyle = '#fff8d8'; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      const r0 = lerp(S.w * 0.18, S.w * 0.52, k), r1 = r0 + lerp(26, 6, k);
      ctx.lineWidth = lerp(7, 2, k);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHitZones() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  for (let lane = 0; lane < 2; lane++) {
    const col = LANE_COL[lane];
    const x = L.laneX[lane];
    const lg = ctx.createLinearGradient(0, L.laneTop, 0, L.hitY);
    lg.addColorStop(0, 'rgba(255,250,238,0.03)');
    lg.addColorStop(0.6, hexA(col.light, 0.30));
    lg.addColorStop(1, hexA(col.light, 0.55));
    ctx.save();
    const lw = 74 * sfv;
    roundRectPath(ctx, x - lw / 2, L.laneTop - 10, lw, L.hitY - L.laneTop + 14, 26);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.setLineDash([7 * sfv, 9 * sfv]);
    ctx.strokeStyle = hexA(col.main, 0.45); ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(x, L.laneTop + 6); ctx.lineTo(x, L.hitY - 30); ctx.stroke();
    ctx.restore();

    // hit target paw medallion
    const fl = Math.max(laneFlash[lane], activeHold && activeHold.lane === lane ? 0.55 + 0.35 * Math.sin(time * 11) : 0);
    const R = (36 + fl * 8) * sfv;
    ctx.save();
    ctx.translate(x, L.hitY);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, R * 1.9);
    g.addColorStop(0, hexA(col.light, 0.6 + fl * 0.35));
    g.addColorStop(0.55, hexA(col.main, 0.32 + fl * 0.35));
    g.addColorStop(1, hexA(col.main, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,250,240,${0.5 + Math.min(1, fl) * 0.35})`;
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = fl > 0.05 ? '#ffffff' : hexA(col.main, 0.9);
    ctx.stroke();
    // pulse ring when a note is near
    const near = laneHasNearNote(lane);
    if (near.note && !near.note.judged && Math.abs(near.note.hitT - rhythmT) < GOOD_WIN) {
      const k = 1 - Math.abs(near.note.hitT - rhythmT) / GOOD_WIN;
      ctx.beginPath(); ctx.arc(0, 0, R + 4 + k * 10, 0, Math.PI * 2);
      ctx.strokeStyle = hexA('#ffffff', 0.5 + k * 0.5); ctx.lineWidth = 3 + k * 2;
      ctx.stroke();
    }
    drawPawShape(ctx, 0, 0, 40 * sfv, 0, col.deep, 0.72 + Math.min(1, fl) * 0.28);
    ctx.restore();

    if (fl > 0.02) {
      const k = 1 - Math.min(1, fl);
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl) * 0.9;
      ctx.strokeStyle = col.main; ctx.lineWidth = 5 * Math.min(1, fl) + 1;
      ctx.beginPath(); ctx.arc(x, L.hitY, R + 6 + k * 30, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
}
function laneHasNearNote(lane) {
  let best = null, bestDt = 1e9;
  for (const n of notes) {
    if (n.judged || n.kind === 'dual') continue;
    if (n.lane !== lane) continue;
    const dt = Math.abs(n.hitT - rhythmT);
    if (dt < bestDt) { best = n; bestDt = dt; }
  }
  if (activeHold && activeHold.lane === lane) {
    return { note: activeHold.note, dt: 0 };
  }
  return { note: best, dt: bestDt };
}

// jelly note body (shared by single / dual / hold heads)
function drawJelly(x, y, r, col, golden, seed, nearK, sfv) {
  ctx.save();
  ctx.translate(x, y);
  const glowR = r * (golden ? 2.1 : 1.65);
  const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, glowR);
  glow.addColorStop(0, hexA(col.light, golden ? 0.95 : 0.6 + nearK * 0.3));
  glow.addColorStop(0.5, hexA(col.main, golden ? 0.5 : 0.24 + nearK * 0.2));
  glow.addColorStop(1, hexA(col.main, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();

  if (golden) {
    ctx.save();
    ctx.rotate(time * 1.4 + seed);
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#fff3b0';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, -r * 1.72); ctx.lineTo(r * 0.16, -r * 1.32); ctx.lineTo(-r * 0.16, -r * 1.32); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const wob = 1 + Math.sin(time * 9 + seed) * 0.025;
  ctx.save();
  ctx.scale(wob, 2 - wob);
  const body = ctx.createRadialGradient(-r * 0.3, -r * 0.38, r * 0.12, 0, 0, r * 1.05);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.32, col.light);
  body.addColorStop(0.78, col.main);
  body.addColorStop(1, col.deep);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.92)';
  ctx.stroke();
  ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.3, r * 0.17, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  drawPawShape(ctx, 0, 0, r * 1.02, 0, '#ffffff', 0.88);
  ctx.restore();

  if (golden) {
    drawSparkShape(ctx, r * 0.85, -r * 0.78, 8 * sfv * (0.7 + 0.3 * Math.sin(time * 10 + seed)), time * 2, 0.95, '#fff7c2');
    drawSparkShape(ctx, -r * 0.8, r * 0.62, 6 * sfv * (0.7 + 0.3 * Math.cos(time * 9 + seed)), -time, 0.9, '#ffffff');
  }
  ctx.restore();
}

function drawDualNote(n, y, sfv) {
  const R = 27 * sfv;
  const dt = n.hitT - rhythmT;
  const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
  const appear = 1 - clamp((y - L.laneTop) / 70, 0, 1);
  const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;
  const r = R * pop * (1 + nearK * 0.08);
  const x0 = L.laneX[0], x1 = L.laneX[1];

  // glowing golden bridge linking both lanes
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,190,60,.95)'; ctx.shadowBlur = 18;
  ctx.strokeStyle = 'rgba(255,196,60,.95)'; ctx.lineWidth = 11 * sfv;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.shadowBlur = 8;
  ctx.strokeStyle = '#fff7cc'; ctx.lineWidth = 4 * sfv;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.restore();
  // pulsing heart at the bridge centre
  const hs = (11 + nearK * 3) * sfv * (0.9 + 0.1 * Math.sin(time * 8));
  drawHeartShape(ctx, vw / 2, y - 1 * sfv, hs, 0, 0.95, '#ff7f9f');

  drawJelly(x0, y, r, GOLD, true, n.seed, nearK, sfv);
  drawJelly(x1, y, r, GOLD, true, n.seed + 1.7, nearK, sfv);

  // ring marker on an already-pushed side
  for (let lane = 0; lane < 2; lane++) {
    if (!n.pushed[lane]) continue;
    ctx.save();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * sfv;
    ctx.beginPath(); ctx.arc(L.laneX[lane], y, r + 5 * sfv, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawHoldNote(n, yHead, sfv) {
  const sp = noteSpeed();
  const yTailRaw = L.hitY - (n.hitT + n.holdDur - rhythmT) * sp;
  const x = L.laneX[n.lane];
  const rw = 30 * sfv;
  const top = Math.max(L.laneTop - 16, yTailRaw);
  const bot = Math.min(L.hitY + 30, yHead);
  if (bot - top < 2 && yHead < L.laneTop - 60) return;
  const col = LILAC;
  const dt = n.hitT - rhythmT;
  const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
  const appear = 1 - clamp((yHead - L.laneTop) / 70, 0, 1);
  const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;

  // glowing stretched jelly ribbon
  ctx.save();
  ctx.shadowColor = 'rgba(170,120,240,.85)'; ctx.shadowBlur = 16;
  const grad = ctx.createLinearGradient(0, top, 0, Math.max(bot, top + 20));
  grad.addColorStop(0, hexA(col.light, 0.60));
  grad.addColorStop(0.55, hexA(col.main, 0.86));
  grad.addColorStop(1, hexA(col.light, 0.95));
  roundRectPath(ctx, x - rw / 2, top, rw, Math.max(10, bot - top), rw / 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.stroke();
  ctx.shadowBlur = 0;

  // animated moving stripes inside the ribbon
  ctx.save();
  roundRectPath(ctx, x - rw / 2, top, rw, Math.max(10, bot - top), rw / 2);
  ctx.clip();
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3 * sfv; ctx.lineCap = 'round';
  const off = (time * 90) % 26;
  for (let yy = top - 26 + off; yy < bot + 30; yy += 26) {
    ctx.beginPath(); ctx.moveTo(x - rw / 2 + 4, yy + 10); ctx.lineTo(x + rw / 2 - 4, yy - 4); ctx.stroke();
  }
  ctx.restore();

  // tail cap sparkle (only once the tail has entered the lane)
  if (yTailRaw >= L.laneTop - 16) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, yTailRaw, rw * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSparkShape(ctx, x, yTailRaw, 9 * sfv * (0.8 + 0.2 * Math.sin(time * 9 + n.seed)), time * 1.5, 0.95, '#fff3b0');
  }
  ctx.restore();

  // lilac jelly head with paw print
  if (yHead > L.laneTop - 70) {
    const r = 27 * sfv * pop * (1 + nearK * 0.08);
    drawJelly(x, yHead, r, col, false, n.seed, nearK, sfv);
  }
}

function drawActiveHold() {
  if (!activeHold || state !== 'play') return;
  const h = activeHold;
  const sfv = sf();
  const sp = noteSpeed();
  const x = L.laneX[h.lane];
  const rw = 32 * sfv;
  const yTailRaw = L.hitY - Math.max(0, h.endT - rhythmT) * sp;
  const yTail = Math.max(L.laneTop - 2, yTailRaw);
  const col = LILAC;
  const pulse = 0.5 + 0.5 * Math.sin(time * 14);
  const bot = L.hitY + 12;

  ctx.save();
  ctx.beginPath(); ctx.rect(0, L.laneTop - 4, vw, (L.hitY + 110) - (L.laneTop - 4)); ctx.clip();

  // pulsing purr arcs around the pressed paw
  for (let i = 0; i < 3; i++) {
    const k = ((time * 1.4 + i / 3) % 1);
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.5;
    ctx.strokeStyle = '#e6d2ff'; ctx.lineWidth = 3.5 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(x, L.hitY, 34 * sfv + k * 52, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // lilac jelly cushion pressed at the hit line (ribbon is drawn on top of it)
  const rr = (30 + pulse * 2.5) * sfv;
  drawJelly(x, L.hitY, rr, col, false, 1.3, 0.7, sfv);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4 * sfv;
  ctx.beginPath(); ctx.arc(x, L.hitY, rr + 5 * sfv, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // glowing stretched jelly ribbon pressing down into the hit line (drawn over the cushion)
  ctx.save();
  ctx.shadowColor = 'rgba(180,130,250,.95)'; ctx.shadowBlur = 18 + pulse * 10;
  const grad = ctx.createLinearGradient(0, yTail, 0, bot);
  grad.addColorStop(0, hexA(col.light, 0.80));
  grad.addColorStop(0.45, hexA(col.main, 0.95));
  grad.addColorStop(1, hexA(col.main, 1));
  roundRectPath(ctx, x - rw / 2, yTail, rw, Math.max(14, bot - yTail), rw / 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3.5 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.96)'; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.save();
  roundRectPath(ctx, x - rw / 2, yTail, rw, Math.max(14, bot - yTail), rw / 2);
  ctx.clip();
  ctx.globalAlpha = 0.55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5 * sfv; ctx.lineCap = 'round';
  const off = (time * 140) % 26;
  for (let yy = yTail - 26 + off; yy < bot + 30; yy += 26) {
    ctx.beginPath(); ctx.moveTo(x - rw / 2 + 3, yy + 12); ctx.lineTo(x + rw / 2 - 3, yy - 4); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // tail cap sparkle (once the tail is inside the lane)
  if (yTailRaw >= L.laneTop - 2) {
    ctx.save(); ctx.globalAlpha = 0.96; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, yTailRaw, rw * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    drawSparkShape(ctx, x, yTailRaw, 9 * sfv * (0.8 + 0.2 * Math.sin(time * 9)), time * 1.5, 0.95, '#fff3b0');
  }

  ctx.restore();
}

function drawNotes() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  const list = notes.filter((n) => !n.judged).map((n) => ({ n, y: noteY(n) })).sort((a, b) => a.y - b.y);
  // notes emerge cleanly from the top edge of the lane (below the scene card)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, L.laneTop - 4, vw, vh - (L.laneTop - 4));
  ctx.clip();
  // hold ribbons first (behind singles/duals)
  for (const { n, y } of list) {
    if (n.kind !== 'hold') continue;
    if (y < L.laneTop - 24 || y > L.hitY + 46) continue;
    drawHoldNote(n, y, sfv);
  }
  const R = 28 * sfv;
  for (const { n, y } of list) {
    if (n.kind === 'hold') continue;
    if (y < L.laneTop - 20 || y > L.hitY + 40) continue;
    if (n.kind === 'dual') { drawDualNote(n, y, sfv); continue; }
    const col = n.golden ? GOLD : LANE_COL[n.lane];
    const appear = 1 - clamp((y - L.laneTop) / 70, 0, 1);
    const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;
    const dt = n.hitT - rhythmT;
    const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
    const r = R * pop * (1 + nearK * 0.08);
    drawJelly(L.laneX[n.lane], y, r, col, n.golden, n.seed, nearK, sfv);
  }
  ctx.restore();
}

function drawPetPadFX() {
  if (state !== 'play' || playPhase !== 'pet') return;
  // little heart & wool puff fountain above the petting pad
  const cx = vw / 2;
  const topY = L.padTop - 2;
  ctx.save();
  const g = ctx.createRadialGradient(cx, topY, 8, cx, topY, 130);
  g.addColorStop(0, 'rgba(255,246,205,.75)');
  g.addColorStop(0.5, 'rgba(255,215,120,.32)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, topY, 150, 60, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const k = ((time * 0.9 + i * 0.19) % 1);
    const dx = Math.sin(i * 2.3 + time * 1.6) * 70;
    const yy = topY - Math.sin(Math.PI * k) * (34 + (i % 3) * 12);
    const a = Math.sin(Math.PI * k) * 0.85;
    if (i % 2 === 0) drawHeartShape(ctx, cx + dx, yy, 7 * sf(), i * 0.4, a, '#ff8fb1');
    else drawSparkShape(ctx, cx + dx, yy, 7 * sf(), i * 0.4, a, '#fff3b0');
  }
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    const k = p.t / p.dur;
    const a = 1 - clamp((k - 0.62) / 0.38, 0, 1);
    ctx.save();
    if (p.kind === 'paw') {
      drawPawShape(ctx, p.x, p.y, p.size * (1 + k * 0.4), p.rot, p.color, a * 0.95);
    } else if (p.kind === 'heart') {
      drawHeartShape(ctx, p.x, p.y, p.size * 0.62, p.rot, a * 0.95, p.color);
    } else if (p.kind === 'spark') {
      drawSparkShape(ctx, p.x, p.y, p.size * (1 + k * 0.3), p.rot, a, p.color);
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = a * 0.72; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'petal') {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
function drawPopups() {
  for (const p of popups) {
    const k = p.t / p.dur;
    const y = p.y - easeOutCubic(k) * p.vy;
    const scale = k < 0.16 ? easeOutBack(clamp(k / 0.16, 0, 1)) : 1;
    const alpha = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(p.x, y);
    ctx.scale(scale, scale);
    ctx.font = `900 ${p.size}px "Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, p.size * 0.22);
    ctx.strokeStyle = p.stroke;
    ctx.strokeText(p.text, 0, 0);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, 0, 0);
    ctx.restore();
  }
}

function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);
  const sh = shakeT > 0 ? shakeMag * (shakeT / Math.max(shakeDur, 0.001)) : 0;
  const ox = sh ? rand(-1, 1) * sh : 0, oy = sh ? rand(-1, 1) * sh : 0;
  ctx.save();
  ctx.translate(ox, oy);
  drawBg();
  drawAmbient();
  if (state !== 'title') {
    drawHitZones();
    drawScene();
    drawNotes();
    drawActiveHold();
    drawPetPadFX();
  }
  drawParticles();
  drawPopups();
  ctx.restore();
}

// ---------------------------------------------------------------- main loop
function frame(ts) {
  requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  let dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!ready) return;

  if (state === 'play' && hitstop > 0) {
    hitstop -= dt;
    render();
    return;
  }

  time += dt;
  if (state === 'countdown') updateCountdown(dt);
  else if (state === 'play') updatePlay(dt);
  updateFX(dt);
  render();
}

// ---------------------------------------------------------------- input
const padPointers = [new Set(), new Set()];
function padPress(lane, pid) {
  if (state !== 'play' || playPhase !== 'knead') return;
  if (padPointers[lane].has(pid)) return;
  padPointers[lane].add(pid);
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.add('pressed');
  tapPad(lane);
}
function padRelease(lane, pid) {
  if (!padPointers[lane].has(pid)) return;
  padPointers[lane].delete(pid);
  if (padPointers[lane].size === 0) {
    const pad = lane === 0 ? elPadL : elPadR;
    pad.classList.remove('pressed');
    if (activeHold && activeHold.lane === lane) {
      if (rhythmT >= activeHold.endT - HOLD_RELEASE_GRACE) completeHold();
      else breakHold();
    }
  }
}
function bindPad(el, lane) {
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    initAudio(); resumeAudio();
    try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    padPress(lane, ev.pointerId);
  }, { passive: false });
  el.addEventListener('pointerup', (ev) => { ev.preventDefault(); padRelease(lane, ev.pointerId); }, { passive: false });
  el.addEventListener('pointercancel', (ev) => { padRelease(lane, ev.pointerId); }, { passive: false });
  el.addEventListener('lostpointercapture', (ev) => { padRelease(lane, ev.pointerId); });
  el.addEventListener('click', (ev) => ev.preventDefault());
  el.addEventListener('contextmenu', (ev) => ev.preventDefault());
}
bindPad(elPadL, 0);
bindPad(elPadR, 1);
window.addEventListener('pointerup', (ev) => { padRelease(0, ev.pointerId); padRelease(1, ev.pointerId); });
window.addEventListener('pointercancel', (ev) => { padRelease(0, ev.pointerId); padRelease(1, ev.pointerId); });

// Phase B 쓰담쓰담 pad
elPetPad.addEventListener('pointerdown', (ev) => {
  ev.preventDefault(); ev.stopPropagation();
  if (state !== 'play' || playPhase !== 'pet') return;
  initAudio(); resumeAudio();
  try { elPetPad.setPointerCapture(ev.pointerId); } catch (e) {}
  petPointers.add(ev.pointerId);
  elPetPad.classList.add('pressed');
  petHolding = true; petHoldTimer = 0;
  pet();
}, { passive: false });
function releasePet(ev) {
  if (ev && ev.pointerId !== undefined) {
    petPointers.delete(ev.pointerId);
    if (petPointers.size > 0) return;
  }
  petHolding = false;
  elPetPad.classList.remove('pressed');
}
elPetPad.addEventListener('pointerup', (ev) => { if (ev.cancelable) ev.preventDefault(); releasePet(ev); }, { passive: false });
elPetPad.addEventListener('pointercancel', releasePet, { passive: false });
elPetPad.addEventListener('lostpointercapture', (ev) => { releasePet(ev); });
elPetPad.addEventListener('click', (ev) => ev.preventDefault());
elPetPad.addEventListener('contextmenu', (ev) => ev.preventDefault());
window.addEventListener('pointerup', (ev) => { if (playPhase !== 'pet') return; releasePet(ev); });
window.addEventListener('pointercancel', (ev) => { if (playPhase !== 'pet') return; releasePet(ev); });
window.addEventListener('blur', () => {
  petPointers.clear(); elPetPad.classList.remove('pressed'); petHolding = false;
});

// keyboard (desktop convenience): A/← 왼발, D/→ 오른발, Space 쓰담쓰담
window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  if (state !== 'play') return;
  if (playPhase === 'knead') {
    if (ev.key === 'a' || ev.key === 'A' || ev.key === 'ArrowLeft') { ev.preventDefault(); padPress(0, 'kbL'); }
    else if (ev.key === 'd' || ev.key === 'D' || ev.key === 'ArrowRight') { ev.preventDefault(); padPress(1, 'kbR'); }
  } else if (playPhase === 'pet') {
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); pet(); }
  }
});
window.addEventListener('keyup', (ev) => {
  if (ev.key === 'a' || ev.key === 'A' || ev.key === 'ArrowLeft') padRelease(0, 'kbL');
  else if (ev.key === 'd' || ev.key === 'D' || ev.key === 'ArrowRight') padRelease(1, 'kbR');
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready) return; initAudio(); resumeAudio(); sfx.ui(); startCountdown(); });
  elAgainBtn.addEventListener('click', () => { initAudio(); resumeAudio(); startCountdown(); });
  elTitleBtn.addEventListener('click', () => { sfx.ui(); showTitle(); });
}

// ---------------------------------------------------------------- boot
function onAssetsReady() {
  ready = true;
  buildStartUI();
  resetHud();
  resize();
  makeAmbient();
  showTitle();
}
function boot() {
  try { const b = localStorage.getItem('blanket_breed'); if (b && BREEDS.some((x) => x.id === b)) breed = b; } catch (e) {}
  resize();
  makeAmbient();
  bindUI();
  buildStartUI();
  loadAll().then(() => { if (!assetsOk) console.warn('assets incomplete'); });
  window.addEventListener('resize', () => { resize(); });
  window.addEventListener('orientationchange', () => setTimeout(() => { resize(); }, 120));
  document.addEventListener('pointerdown', () => { initAudio(); resumeAudio(); }, { passive: true });
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- QA / debug hook
window.__blanket = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get playPhase() { return playPhase; },
  get breed() { return breed; },
  get score() { return Math.round(score); },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get wave() { return wave; },
  get timeLeft() { return timeLeft; },
  get purr() { return purr; },
  get purrCount() { return purrCount; },
  get snacks() { return snacks; },
  get perfects() { return perfects; },
  get goods() { return goods; },
  get misses() { return misses; },
  get rhythmT() { return rhythmT; },
  get beatDur() { return wcfg().beat; },
  get petT() { return petT; },
  get petProgress() { return petProgress; },
  get pets() { return pets; },
  get petHolding() { return petHolding; },
  get petDrained() { return petDrained; },
  get holding() { return !!activeHold; },
  get holdTicks() { return activeHold ? activeHold.ticks : 0; },
  get holdRemain() { return activeHold ? activeHold.endT - rhythmT : 0; },
  get frame() { return currentFramePart(); },
  get hitY() { return L.hitY; },
  get laneTop() { return L.laneTop; },
  get laneX() { return [L.laneX[0], L.laneX[1]]; },
  get sceneRect() { const S = L.scene; return { x: S.x, y: S.y, w: S.w, h: S.h, cx: S.cx, cy: S.cy }; },
  get padRect() { const r = elPadL.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get padRRect() { const r = elPadR.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get petPadRect() { const r = elPetPad.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get notes() {
    return notes.filter((n) => !n.judged).map((n) => ({
      id: n.id, kind: n.kind, lane: n.lane, y: noteY(n), hitT: n.hitT, golden: n.golden,
      dt: n.hitT - rhythmT, span: n.span, holdDur: n.holdDur,
      pushed: n.pushed.slice(), yTail: n.kind === 'hold' ? L.hitY - (n.hitT + n.holdDur - rhythmT) * noteSpeed() : null,
    }));
  },
  get judgeLog() { return lastJudgeLog.slice(); },
  get lastJudge() { return lastJudgeLog.length ? lastJudgeLog[lastJudgeLog.length - 1] : null; },
  get popupsText() { return popups.map((p) => p.text); },
  get imageStats() {
    const out = {};
    Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; });
    return out;
  },
  start() { startCountdown(); },
  tapPad(lane) { tapPad(lane); },
  press(lane, pid) { padPress(lane, pid === undefined ? (lane === 0 ? 'dbgL' : 'dbgR') : pid); },
  release(lane, pid) { padRelease(lane, pid === undefined ? (lane === 0 ? 'dbgL' : 'dbgR') : pid); },
  debugSpawn(kind, lane = 0, lead = 0.55, spanBeats = 1.5, goldenArg = false) {
    if (state !== 'play' || playPhase !== 'knead') return false;
    const beat = beatDur;
    notes.push({
      id: nextNoteId++, kind,
      lane: kind === 'dual' ? -1 : (lane ? 1 : 0),
      hitT: rhythmT + lead,
      span: kind === 'hold' ? spanBeats : 0,
      holdDur: kind === 'hold' ? spanBeats * beat : 0,
      golden: kind === 'dual' ? true : (kind === 'single' && !!goldenArg),
      judged: false, result: null, seed: Math.random() * 10,
      pushed: [false, false], pushQ: [null, null],
    });
    return true;
  },
  debugFillPurr(v) {
    if (state === 'play' && playPhase === 'knead') { setPurr(v, true); maybeStartPet(); return true; }
    return false;
  },
  debugSetAuto(v) {
    autoSchedule = !!v;
    if (autoSchedule && state === 'play' && playPhase === 'knead') { resetScheduler(); scheduleNotes(); }
    return autoSchedule;
  },
  debugSetTime(t) { if (state === 'play') timeLeft = Math.max(0.05, t); },
  debugClear() { notes = []; return true; },
  debugEndPet() { if (state === 'play' && playPhase === 'pet') endPetBonus(); },
};

boot();
})();
