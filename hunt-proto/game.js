/* 사냥놀이 — standalone vertical-slice prototype (길냥이 메이커) */
(() => {
'use strict';

// ---------------------------------------------------------------- constants
const BG_W = 756, BG_H = 1344;
const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];
const CAT_STATES = ['happy', 'hunt', 'jump', 'angry'];
const SPRITE_NAMES = ['prey_grasshopper', 'prey_mouse', 'prey_sparrow', 'prey_crucian', 'prey_golden_carp', 'hazard_toad', 'hazard_bug'];

const KINDS = {
  grasshopper: { name: '메뚜기', base: 80,  habitat: 'grass', w: 78,  h: 50, hit: 1.38, good: true },
  mouse:       { name: '들쥐',   base: 110, habitat: 'grass', w: 46,  h: 74, hit: 1.40, good: true },
  sparrow:     { name: '참새',   base: 120, habitat: 'air',   w: 86,  h: 88, hit: 1.38, good: true },
  crucian:     { name: '붕어',   base: 150, habitat: 'water', w: 94,  h: 55, hit: 1.38, good: true },
  golden_carp: { name: '황금잉어', base: 300, habitat: 'water', w: 106, h: 57, hit: 1.42, good: true },
  toad:        { name: '독두꺼비', base: -120, habitat: 'grass', w: 74, h: 58, hit: 1.30, good: false },
  bug:         { name: '가시벌레', base: -100, habitat: 'grass', w: 70, h: 48, hit: 1.30, good: false },
};
const PREY_ORDER = ['grasshopper', 'mouse', 'sparrow', 'crucian', 'golden_carp'];

// spots in normalised background-image coordinates (x: 0-1, y: 0-1)
const GRASS_SPOTS = [
  { x: 0.19, y: 0.43, s: 1.00, tuft: 1 },   // tall reeds upper
  { x: 0.19, y: 0.60, s: 1.05, tuft: 1 },   // reeds lower
  { x: 0.42, y: 0.42, s: 0.94, tuft: 1 },   // flower patch
  { x: 0.58, y: 0.405, s: 0.94, tuft: 1 },
  { x: 0.76, y: 0.40, s: 0.94, tuft: 1 },
  { x: 0.40, y: 0.535, s: 0.90, tuft: 0 },
  { x: 0.52, y: 0.525, s: 0.90, tuft: 0 },
  { x: 0.68, y: 0.585, s: 0.94, tuft: 1 },  // stepping stone
  { x: 0.78, y: 0.61, s: 0.90, tuft: 1 },
  { x: 0.80, y: 0.51, s: 0.90, tuft: 1 },   // right bush
  { x: 0.20, y: 0.795, s: 1.00, tuft: 1 },
  { x: 0.30, y: 0.885, s: 1.00, tuft: 1 },
  { x: 0.42, y: 0.675, s: 0.94, tuft: 1 },  // bank tuft
  { x: 0.28, y: 0.665, s: 0.94, tuft: 0 },
];
const WATER_SPOTS = [
  { x: 0.60, y: 0.745, s: 1.00 },
  { x: 0.725, y: 0.795, s: 1.06 },
  { x: 0.78, y: 0.855, s: 1.00 },
  { x: 0.62, y: 0.87, s: 1.00 },
  { x: 0.52, y: 0.705, s: 0.92 },
];
// sparrow flight lanes (normalised)
const AIR_LANES = [
  { x0: 0.17, y0: 0.41, x1: 0.84, y1: 0.37, arc: -0.05 },
  { x0: 0.85, y0: 0.39, x1: 0.18, y1: 0.36, arc: -0.045 },
  { x0: 0.20, y0: 0.53, x1: 0.82, y1: 0.48, arc: -0.065 },
  { x0: 0.82, y0: 0.50, x1: 0.21, y1: 0.52, arc: -0.05 },
];
const CAT_HOME = { x: 0.46, y: 1.004 };

const ROUND_TIME = 20;
const COUNT_STEPS = 4;      // 3, 2, 1, 사냥!
const COUNT_STEP_DUR = 0.55;
const RANKS = [
  { min: 3200, key: 'S', title: '전설의 사냥꾼' },
  { min: 1900, key: 'A', title: '노련한 사냥꾼' },
  { min: 900,  key: 'B', title: '어엿한 냥이' },
  { min: 0,    key: 'C', title: '견습 냥이' },
];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];

// ---------------------------------------------------------------- dom
const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const elScore = $('scoreVal'), elScoreBox = elScore.parentElement;
const elTime = $('timeVal'), elTimeBar = $('timeBar');
const elCombo = $('comboBadge');
const elMute = $('muteBtn');
const elHud = $('hud');
const elGlow = $('fxGlow'), elFinal = $('fxFinal');
const elFeverTag = $('feverTag'), elFinalTag = $('finalTag');
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elStart = $('startOverlay'), elResult = $('resultOverlay');
const elBreedRow = $('breedRow'), elHeroCat = $('heroCat');
const elLegendPrey = $('legendPrey'), elLegendHazard = $('legendHazard');
const elStartBtn = $('startBtn'), elAgainBtn = $('againBtn'), elTitleBtn = $('titleBtn');
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elFinalScore = $('finalScore'), elMaxCombo = $('maxCombo'), elCaughtRow = $('caughtRow');

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;

function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(true);
    im.onerror = () => { console.error('image failed: ' + src); resolve(false); };
    im.src = src;
    return im;
  });
}
function loadAll() {
  const jobs = [];
  const mk = (key, src) => { const im = new Image(); IMG[key] = im; jobs.push(new Promise((res) => { im.onload = () => res({ key, ok: true }); im.onerror = () => { console.error('image failed: ' + src); res({ key, ok: false }); }; im.src = src; })); };
  mk('bg', 'assets/bg_hunting_ground.webp');
  SPRITE_NAMES.forEach((n) => mk(n, `assets/${n}.webp`));
  BREEDS.forEach((b) => CAT_STATES.forEach((s) => mk(`cat_${b.id}_${s}`, `assets/cats/${b.id}_${s}.webp`)));
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

// ---------------------------------------------------------------- view mapping
let vw = 390, vh = 844, dpr = 1;
const view = { s: 1, dx: 0, dy: 0, dw: 0, dh: 0 };
let touchMode = false;

function resize() {
  const r = stage.getBoundingClientRect();
  vw = Math.max(1, r.width); vh = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  const s = Math.max(vw / BG_W, vh / BG_H);
  view.s = s; view.dw = BG_W * s; view.dh = BG_H * s;
  view.dx = (vw - view.dw) / 2; view.dy = (vh - view.dh) / 2;
}
function imgToStage(nx, ny) {
  return { x: view.dx + nx * view.dw, y: view.dy + ny * view.dh };
}
const sf = () => Math.max(0.86, Math.min(1.16, vw / 390));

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
function beep({ freq = 440, type = 'sine', t = 0, dur = 0.2, vol = 0.15, slide = null, attack = 0.006 }) {
  if (!AC || muted || !master) return;
  const t0 = AC.currentTime + t;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise({ t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.005 }) {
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
  src.connect(flt); flt.connect(g); g.connect(master);
  src.start(t0); src.stop(t0 + dur + 0.04);
}
const sfx = {
  rustle() { noise({ dur: 0.2, vol: 0.085, type: 'bandpass', f0: 2500, f1: 1700, q: 0.7 }); },
  waterAmb() { noise({ dur: 0.16, vol: 0.045, type: 'lowpass', f0: 900, f1: 500, q: 0.5 }); },
  waterOut() { noise({ dur: 0.22, vol: 0.11, type: 'lowpass', f0: 1500, f1: 460, q: 0.6 }); beep({ freq: 880, slide: 360, type: 'sine', dur: 0.13, vol: 0.07 }); },
  flutter() { noise({ dur: 0.14, vol: 0.06, type: 'bandpass', f0: 1500, f1: 2400, q: 1.4 }); noise({ t: 0.12, dur: 0.12, vol: 0.05, type: 'bandpass', f0: 1700, f1: 2500, q: 1.4 }); },
  whoosh() { noise({ dur: 0.13, vol: 0.09, type: 'bandpass', f0: 520, f1: 1900, q: 1.3 }); },
  chime(combo) {
    const i = Math.max(0, Math.min(PENTA.length - 1, combo - 1));
    const f = PENTA[i];
    beep({ freq: f, type: 'triangle', dur: 0.3, vol: 0.17 });
    beep({ freq: f * 2, type: 'sine', dur: 0.22, vol: 0.06 });
    beep({ freq: f * 3, type: 'sine', dur: 0.1, vol: 0.025 });
  },
  golden() {
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.055, dur: 0.38, vol: 0.115 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.055, dur: 0.25, vol: 0.035 });
    });
    noise({ dur: 0.45, vol: 0.03, type: 'highpass', f0: 5200, q: 0.4 });
  },
  hazard() {
    beep({ freq: 235, slide: 62, type: 'sawtooth', dur: 0.28, vol: 0.2 });
    beep({ freq: 120, slide: 70, type: 'square', dur: 0.2, vol: 0.07 });
    noise({ dur: 0.2, vol: 0.17, type: 'lowpass', f0: 520, f1: 200, q: 0.6 });
  },
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.16 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.045 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.16 });
    noise({ dur: 0.3, vol: 0.04, type: 'highpass', f0: 4200, q: 0.5 });
  },
  fever() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.3, vol: 0.13 })); },
  fanfare() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.085, dur: 0.36, vol: 0.15 }); beep({ freq: f * 2, type: 'sine', t: i * 0.085, dur: 0.24, vol: 0.04 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.14 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.1 });
    noise({ t: 0.55, dur: 0.5, vol: 0.04, type: 'highpass', f0: 4800, q: 0.4 });
  },
  miss() { noise({ dur: 0.09, vol: 0.05, type: 'bandpass', f0: 950, f1: 320, q: 1.2 }); },
};

// ---------------------------------------------------------------- state
let state = 'title';       // title | countdown | play | result
let ready = false;
let breed = 'calico';
let time = 0;              // global animation time (frozen during hitstop)
let lastTs = 0;

let score = 0, combo = 0, maxCombo = 0, fever = false;
let elapsed = 0, nextSpawn = 0, finalStarted = false, lastSecTick = 6;
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let countT = 0, countIdx = -1;
let entities = [], particles = [], popups = [], slashes = [], ambient = [];
let caughtCounts = { grasshopper: 0, mouse: 0, sparrow: 0, crucian: 0, golden_carp: 0 };
let nextId = 1;

const cat = {
  mode: 'idle',   // idle | lunge | angry | happy
  t: 0, dur: 0.3,
  fromX: 0, fromY: 0, toX: 0, toY: 0, flip: 1, slash: false,
  angryT: 0,
  ghosts: [],
};

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ---------------------------------------------------------------- audio toggling
const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M17 9l5 6M22 9l-5 6" stroke="#b03a2b"/></svg>';
function applyMute() {
  elMute.innerHTML = muted ? ICON_OFF : ICON_ON;
  elMute.classList.toggle('off', muted);
  if (master && AC) master.gain.setTargetAtTime(muted ? 0 : 0.9, AC.currentTime, 0.02);
}
elMute.innerHTML = ICON_ON;
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- UI builder
function buildStartUI() {
  // breed pills
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.type = 'button';
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/cats/${b.id}_happy.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elHeroCat.src = `assets/cats/${breed}_happy.webp`;
  // legend
  const mkLeg = (key, text, cls) => `<div class="leg"><img src="assets/${key}.webp" alt=""><b class="${cls}">${text}</b></div>`;
  elLegendPrey.innerHTML =
    mkLeg('prey_grasshopper', '+80', 'plus') + mkLeg('prey_mouse', '+110', 'plus') +
    mkLeg('prey_sparrow', '+120', 'plus') + mkLeg('prey_crucian', '+150', 'plus') +
    mkLeg('prey_golden_carp', '+300', 'plus');
  elLegendHazard.innerHTML = mkLeg('hazard_toad', '-120', 'minus') + mkLeg('hazard_bug', '-100', 'minus');
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('hunt_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
  elHeroCat.src = `assets/cats/${breed}_happy.webp`;
}

// ---------------------------------------------------------------- HUD
function setScore(v, bump) {
  score = v;
  elScore.textContent = String(Math.max(0, Math.round(score)));
  if (bump) { elScoreBox.classList.remove('bump'); void elScoreBox.offsetWidth; elScoreBox.classList.add('bump'); }
}
function refreshCombo(pop) {
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 5);
  if (pop) { elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop'); }
}
function setFever(on) {
  if (fever === on) return;
  fever = on;
  elGlow.classList.toggle('fever', on);
  elFeverTag.classList.toggle('hidden', !on);
}
function resetHud() {
  setScore(0, false);
  refreshCombo(false);
  setFever(false);
  elTime.textContent = ROUND_TIME.toFixed(1);
  elTimeBar.style.width = '100%';
  elTimeBar.classList.remove('low');
  elFinal.classList.remove('final');
  elFinalTag.classList.add('hidden');
}

// ---------------------------------------------------------------- particles / popups
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind,
      x: x + rand(-4, 4), y: y + rand(-4, 4),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (opts.up ?? 70),
      g: opts.g ?? 420, drag: opts.drag ?? 1.6,
      rot: rand(0, Math.PI * 2), vr: rand(-7, 7),
      size: rand(opts.sMin ?? 5, opts.sMax ?? 10),
      t: 0, dur: rand(opts.dMin ?? 0.35, opts.dMax ?? 0.65),
      color: opts.colors ? pick(opts.colors) : '#ffffff',
      round: !!opts.round,
    });
  }
}
const PAL = {
  leaf: ['#6fa33f', '#8cc253', '#4f7d2b', '#b7d76a'],
  petal: ['#ffd1dc', '#fff3b8', '#ffb7c9', '#ffe066', '#ffffff'],
  drop: ['#cdeeff', '#9ed8ff', '#ffffff', '#7fc4f2'],
  feather: ['#8a6a4a', '#d9c3a0', '#5a4632', '#fff6e2'],
  gold: ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  toxic: ['#8a3fc0', '#c15be0', '#ff9f1c', '#5a1f7a'],
  dust: ['#e8d7b0', '#cbb68a', '#fff3d6'],
};
function popup(text, x, y, opts = {}) {
  const size = opts.size ?? 26;
  const half = (text.length * size * 0.62) / 2;
  const cx = clamp(x, Math.min(half + 10, vw / 2), Math.max(vw - half - 10, vw / 2));
  popups.push({
    text, x: cx, y, t: 0, dur: opts.dur ?? 0.95,
    color: opts.color ?? '#fff8e2', stroke: opts.stroke ?? '#5a3311',
    size, vy: opts.vy ?? 58, pop: opts.pop ?? 1,
  });
}
function addSlash(x, y, ang) {
  slashes.push({ x, y, ang, t: 0, dur: 0.24 });
}

// ---------------------------------------------------------------- game flow
function showTitle() {
  state = 'title';
  entities = []; particles = []; popups = []; slashes = [];
  cat.mode = 'idle'; cat.ghosts = [];
  elapsed = 0; hitstop = 0; shakeT = 0;
  setFever(false);
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elFeverTag.classList.add('hidden');
  elFinalTag.classList.add('hidden');
  elStart.classList.remove('hidden');
}
function startCountdown() {
  initAudio(); resumeAudio();
  state = 'countdown';
  entities = []; particles = []; popups = []; slashes = [];
  score = 0; combo = 0; maxCombo = 0; caughtCounts = { grasshopper: 0, mouse: 0, sparrow: 0, crucian: 0, golden_carp: 0 };
  elapsed = 0; nextSpawn = 0.15; finalStarted = false; lastSecTick = 6; hitstop = 0; shakeT = 0;
  cat.mode = 'idle'; cat.t = 0; cat.angryT = 0; cat.ghosts = [];
  resetHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elHud.classList.remove('hidden');
  elCountOverlay.classList.remove('hidden');
  countT = 0; countIdx = -1;
  // first tick
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '사냥!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    elapsed = 0; nextSpawn = 0.12;
  }
}
function endRound() {
  state = 'result';
  setFever(false);
  elHud.classList.add('hidden');
  elFinal.classList.remove('final');
  elFinalTag.classList.add('hidden');
  entities = [];
  cat.mode = 'happy'; cat.t = 0;
  sfx.fanfare();
  // rank
  let rank = RANKS[RANKS.length - 1];
  for (const r of RANKS) { if (score >= r.min) { rank = r; break; } }
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  elMaxCombo.textContent = String(maxCombo);
  // caught icons
  elCaughtRow.innerHTML = '';
  PREY_ORDER.forEach((k) => {
    const n = caughtCounts[k] || 0;
    const div = document.createElement('div');
    div.className = 'caught-item' + (n === 0 ? ' zero' : '');
    div.innerHTML = `<img src="assets/${'prey_' + k}.webp" alt=""><span>×${n}</span>`;
    elCaughtRow.appendChild(div);
  });
  elResult.classList.remove('hidden');
  // count-up
  const target = Math.round(score);
  const t0 = performance.now();
  elFinalScore.textContent = '0';
  const tickUp = (now) => {
    if (state !== 'result') return;
    const k = clamp((now - t0) / 650, 0, 1);
    const e = easeOutCubic(k);
    elFinalScore.textContent = String(Math.round(target * e));
    if (k < 1) requestAnimationFrame(tickUp);
  };
  requestAnimationFrame(tickUp);
}

// ---------------------------------------------------------------- spawning
function getPhase(e) {
  if (e < 7) return { name: 'warm', interval: 0.95, life: 2.05, tele: 0.60, maxConc: 3, hazard: 0, sparrow: 0.05, gold: 0.015 };
  if (e < 14) return { name: 'active', interval: 0.72, life: 1.65, tele: 0.52, maxConc: 4, hazard: 0.17, sparrow: 0.18, gold: 0.07 };
  return { name: 'climax', interval: 0.53, life: 1.40, tele: 0.45, maxConc: 5, hazard: 0.20, sparrow: 0.20, gold: 0.17 };
}
function isSpotFree(normList, i) { return !entities.some((e) => e.spotList === normList && e.spotIdx === i); }
function pickFreeSpot(list) {
  const free = [];
  for (let i = 0; i < list.length; i++) if (isSpotFree(list[i], i)) free.push(i);
  if (!free.length) return -1;
  return pick(free);
}
function pickKind(ph) {
  const hasAir = entities.some((e) => e.habitat === 'air');
  if (Math.random() < ph.gold) return 'golden_carp';
  if (!hasAir && Math.random() < ph.sparrow) return 'sparrow';
  if (Math.random() < ph.hazard) return Math.random() < 0.55 ? 'toad' : 'bug';
  const r = Math.random();
  if (r < 0.5) return 'grasshopper';
  if (r < 0.86) return 'mouse';
  return 'crucian';
}
function spawnEntity() {
  const ph = getPhase(elapsed);
  let kind = null, list = null, idx = -1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const k = pickKind(ph);
    const def = KINDS[k];
    if (def.habitat === 'air') {
      if (!entities.some((e) => e.habitat === 'air')) { kind = k; list = AIR_LANES; idx = Math.floor(Math.random() * AIR_LANES.length); break; }
    } else if (def.habitat === 'water') {
      const i = pickFreeSpot(WATER_SPOTS);
      if (i >= 0) { kind = k; list = WATER_SPOTS; idx = i; break; }
    } else {
      const i = pickFreeSpot(GRASS_SPOTS);
      if (i >= 0) { kind = k; list = GRASS_SPOTS; idx = i; break; }
    }
  }
  if (!kind) return false;
  const def = KINDS[kind];
  const spot = list[idx];
  const s = sf() * (spot.s || 1);
  const e = {
    id: nextId++, kind, def, hazard: !def.good, habitat: def.habitat,
    spotList: list, spotIdx: idx,
    normX: spot.x, normY: spot.y,
    w: def.w * s, h: def.h * s,
    hitR: Math.max(def.w, def.h) * s * 0.5 * def.hit,
    phase: 'tele', t: 0,
    teleDur: ph.tele + rand(-0.05, 0.07),
    lifeDur: ph.life * rand(0.86, 1.14),
    retreatDur: 0.16,
    dead: false, seed: Math.random() * 10,
    bx: 0, by: 0, cx: 0, cy: 0,
    lane: def.habitat === 'air' ? spot : null,
    bobPhase: Math.random() * 6,
  };
  if (e.habitat === 'air') {
    const p0 = imgToStage(spot.x0, spot.y0);
    e.bx = p0.x; e.by = p0.y; e.cx = p0.x; e.cy = p0.y;
    sfx.flutter();
  } else {
    const p = imgToStage(spot.x, spot.y);
    e.bx = p.x; e.by = p.y;
    const c = entityCenter(e); e.cx = c.x; e.cy = c.y;
    if (e.habitat === 'water') sfx.waterAmb(); else sfx.rustle();
  }
  entities.push(e);
  return true;
}
function entityCenter(e) {
  if (e.habitat === 'air') return { x: e.cx, y: e.cy };
  if (e.habitat === 'water') return { x: e.bx, y: e.by - e.h * 0.28 };
  return { x: e.bx, y: e.by - e.h * 0.5 };
}
function reflowEntities() {
  // after resize, recompute stage positions from normalised spots
  entities.forEach((e) => {
    if (e.habitat === 'air') return; // handled by lane t next frame
    const p = imgToStage(e.normX, e.normY);
    e.bx = p.x; e.by = p.y;
    const c = entityCenter(e); e.cx = c.x; e.cy = c.y;
  });
}

// ---------------------------------------------------------------- gameplay events
function catHomePoint() { return imgToStage(CAT_HOME.x, CAT_HOME.y); }
function lungeTo(tx, ty, slash) {
  const hp = catHomePoint();
  cat.mode = 'lunge'; cat.t = 0; cat.dur = 0.30;
  cat.fromX = hp.x; cat.fromY = hp.y - 66 * sf();
  cat.toX = tx; cat.toY = ty + 6;
  cat.flip = tx < hp.x ? -1 : 1;
  cat.slash = slash;
  cat.ghosts = [];
  sfx.whoosh();
  if (slash) addSlash(tx, ty, Math.atan2(ty - (hp.y - 66 * sf()), tx - hp.x));
}
function catchPrey(e) {
  e.dead = true;
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  const wasFever = fever;
  const nowFever = combo >= 5;
  let gain = e.def.base * (nowFever ? 2 : 1);
  setScore(score + gain, true);
  caughtCounts[e.kind] = (caughtCounts[e.kind] || 0) + 1;
  refreshCombo(true);
  const c = entityCenter(e);
  const golden = e.kind === 'golden_carp';
  hitstop = Math.max(hitstop, golden ? 0.062 : 0.045);
  shakeIt(golden ? 7.5 : 3.4, golden ? 0.22 : 0.15);

  // particles by habitat
  if (e.habitat === 'water') {
    spawnParticles('drop', c.x, c.y, golden ? 18 : 13, { colors: PAL.drop, round: true, sMin: 4, sMax: 9, up: 110, g: 520 });
    spawnParticles('spark', c.x, c.y, golden ? 12 : 4, { colors: golden ? PAL.gold : PAL.drop, sMin: 5, sMax: 10, up: 60, g: 120, dMax: 0.5 });
  } else if (e.habitat === 'air') {
    spawnParticles('feather', c.x, c.y, 11, { colors: PAL.feather, sMin: 5, sMax: 9, up: 40, g: 150, drag: 2.4 });
    spawnParticles('petal', c.x, c.y, 5, { colors: PAL.petal, sMin: 4, sMax: 7, up: 30, g: 160 });
  } else {
    spawnParticles('leaf', c.x, c.y, 12, { colors: PAL.leaf, sMin: 5, sMax: 10, up: 80, g: 360 });
    spawnParticles('petal', c.x, c.y, 5, { colors: PAL.petal, sMin: 4, sMax: 7, up: 60, g: 260 });
  }
  if (golden) {
    spawnParticles('spark', c.x, c.y, 22, { colors: PAL.gold, sMin: 6, sMax: 12, up: 90, g: 140, drag: 1.8, dMax: 0.8 });
    spawnParticles('petal', c.x, c.y, 10, { colors: PAL.gold, sMin: 5, sMax: 9, up: 120, g: 200 });
  }

  // popups
  if (golden) {
    popup(`대박! +${gain}`, c.x, c.y - 22, { color: '#ffe066', stroke: '#7a3a00', size: 32, dur: 1.1 });
    sfx.golden();
  } else {
    popup(`+${gain}`, c.x, c.y - 16, { color: nowFever ? '#ffe066' : '#fff8e2', stroke: nowFever ? '#7a3a00' : '#5a3311', size: 27 });
    sfx.chime(combo);
  }
  if (combo === 5 || combo === 10 || combo === 15 || combo === 20) {
    popup(`x${combo} 콤보!`, c.x, c.y - 54, { color: '#ff8a1e', stroke: '#fff6d8', size: 30, dur: 1.15, vy: 44 });
  }
  if (!wasFever && nowFever) {
    setFever(true);
    sfx.fever();
    popup('피버 타임! x2', vw / 2, vh * 0.30, { color: '#ffd83d', stroke: '#7a3200', size: 34, dur: 1.3, vy: 36 });
    spawnParticles('spark', vw / 2, vh * 0.30, 16, { colors: PAL.gold, sMin: 6, sMax: 12, up: 40, g: 80, dMax: 0.9 });
  }
  lungeTo(c.x, c.y, true);
}
function hitHazard(e) {
  e.dead = true;
  combo = 0;
  setFever(false);
  const gain = e.def.base; // negative
  setScore(Math.max(0, score + gain), true);
  refreshCombo(true);
  const c = entityCenter(e);
  hitstop = Math.max(hitstop, 0.055);
  shakeIt(9.5, 0.3);
  spawnParticles('puff', c.x, c.y, 15, { colors: PAL.toxic, sMin: 6, sMax: 13, up: 60, g: 120, drag: 2.2, dMax: 0.7 });
  spawnParticles('spark', c.x, c.y, 8, { colors: ['#c15be0', '#ff9f1c'], sMin: 5, sMax: 9, up: 70, g: 200 });
  popup(`${gain} 앗!`, c.x, c.y - 16, { color: '#ff5347', stroke: '#fff3d6', size: 29 });
  sfx.hazard();
  cat.mode = 'angry'; cat.t = 0; cat.angryT = 0.55; cat.lungeActive = false;
  // popup near cat too
  popup('으악!', vw / 2, vh - 168 * sf(), { color: '#ff5347', stroke: '#fff3d6', size: 24, dur: 0.8 });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }

function tapAt(px, py) {
  if (state !== 'play') return;
  let best = null, bestD = 1e9;
  for (const e of entities) {
    if (e.phase !== 'out' || e.dead) continue;
    const c = entityCenter(e);
    const d = Math.hypot(px - c.x, py - c.y);
    if (d < e.hitR && d < bestD) { best = e; bestD = d; }
  }
  if (best) {
    if (best.hazard) hitHazard(best); else catchPrey(best);
  } else {
    // generous empty tap: cat still pounces, no combo break
    lungeTo(px, py, false);
    sfx.miss();
  }
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  elapsed += dt;
  // final 5 seconds tension
  if (elapsed >= 15 && !finalStarted) {
    finalStarted = true;
    elFinal.classList.add('final');
    elFinalTag.classList.remove('hidden');
  }
  // timer
  const remain = Math.max(0, ROUND_TIME - elapsed);
  elTime.textContent = remain.toFixed(1);
  elTimeBar.style.width = (remain / ROUND_TIME * 100).toFixed(2) + '%';
  elTimeBar.classList.toggle('low', remain <= 5);
  const secCeil = Math.ceil(remain);
  if (secCeil < lastSecTick) {
    lastSecTick = secCeil;
    if (secCeil > 0 && secCeil <= 5) sfx.tick();
  }
  if (remain <= 0) { endRound(); return; }

  // spawns
  const ph = getPhase(elapsed);
  nextSpawn -= dt;
  if (nextSpawn <= 0) {
    const alive = entities.filter((e) => !e.dead && e.phase !== 'retreat').length;
    if (alive < ph.maxConc) spawnEntity();
    let iv = ph.interval;
    if (fever) iv *= 0.78;
    if (elapsed >= 15) iv *= 0.9;
    nextSpawn = iv * rand(0.82, 1.15);
  }

  // entities
  for (const e of entities) {
    e.t += dt;
    if (e.phase === 'tele' && e.t >= e.teleDur) {
      e.phase = 'out'; e.t = 0;
      if (e.habitat === 'water' && !e.dead) {
        // audible pop handled lightly
      }
    } else if (e.phase === 'out') {
      const dur = e.habitat === 'air' ? e.lifeDur + 0.25 : e.lifeDur;
      if (e.t >= dur) {
        if (e.habitat === 'air') { e.dead = true; }
        else { e.phase = 'retreat'; e.t = 0; }
      }
      if (e.habitat === 'air' && !e.dead) {
        const u = clamp(e.t / (e.lifeDur + 0.25), 0, 1);
        const L = e.lane;
        const a = imgToStage(L.x0, L.y0), b = imgToStage(L.x1, L.y1);
        const x = lerp(a.x, b.x, u);
        const y = lerp(a.y, b.y, u) + Math.sin(Math.PI * u) * L.arc * view.dh + Math.sin(time * 17 + e.bobPhase) * 5;
        e.cx = x; e.cy = y;
      }
    } else if (e.phase === 'retreat' && e.t >= e.retreatDur) {
      e.dead = true;
    }
  }
  entities = entities.filter((e) => !e.dead);

  // golden carp ambient sparkles
  for (const e of entities) {
    if (e.kind === 'golden_carp' && e.phase === 'out' && Math.random() < dt * 14) {
      const c = entityCenter(e);
      particles.push({ kind: 'spark', x: c.x + rand(-e.w * 0.45, e.w * 0.45), y: c.y + rand(-e.h * 0.3, e.h * 0.3), vx: rand(-12, 12), vy: rand(-46, -14), g: -20, drag: 0.6, rot: rand(0, 6), vr: rand(-4, 4), size: rand(4, 8), t: 0, dur: rand(0.4, 0.75), color: pick(PAL.gold), round: false });
    }
  }
}

function updateFX(dt) {
  // popups
  for (const p of popups) p.t += dt;
  popups = popups.filter((p) => p.t < p.dur);
  // particles
  for (const p of particles) {
    p.t += dt;
    p.vx *= Math.exp(-p.drag * dt);
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  particles = particles.filter((p) => p.t < p.dur);
  // slashes
  for (const s of slashes) s.t += dt;
  slashes = slashes.filter((s) => s.t < s.dur);
  // cat
  if (cat.mode === 'lunge') {
    cat.t += dt / cat.dur;
    if (cat.t >= 1) { cat.mode = 'idle'; cat.t = 0; cat.ghosts = []; }
  } else if (cat.mode === 'angry') {
    cat.t += dt;
    if (cat.t >= cat.angryT) { cat.mode = 'idle'; cat.t = 0; }
  }
  // shake
  if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  // ambient
  updateAmbient(dt);
}

// ---------------------------------------------------------------- ambient life
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 7; i++) ambient.push(newAmbigPetal(true));
  ambient.push({ type: 'butterfly', x: rand(0.3, 0.7), y: rand(0.35, 0.5), tx: rand(0.3, 0.7), ty: rand(0.33, 0.5), t: 0, change: rand(1, 3), ph: rand(0, 6), hue: pick(['#ffd95a', '#fff1b0', '#ffb0c8']) });
  ambient.push({ type: 'butterfly', x: rand(0.15, 0.4), y: rand(0.5, 0.65), tx: rand(0.2, 0.5), ty: rand(0.45, 0.62), t: 0, change: rand(1, 3), ph: rand(0, 6), hue: pick(['#ffffff', '#cfe8ff']) });
  for (let i = 0; i < 5; i++) ambient.push({ type: 'shimmer', spot: i, t: rand(0, 1), dur: rand(0.7, 1.4), dx: rand(-0.04, 0.04), dy: rand(-0.02, 0.02), size: rand(3, 6) });
  for (let i = 0; i < 4; i++) ambient.push({ type: 'grass', x: rand(0.1, 0.9), y: rand(0.42, 0.85), ph: rand(0, 6), n: 4 + Math.floor(rand(0, 3)) });
}
function newAmbigPetal(anywhere) {
  return {
    type: Math.random() < 0.55 ? 'petal' : 'leaf',
    x: anywhere ? rand(0, 1) : rand(-0.05, 0.4),
    y: anywhere ? rand(0.15, 0.85) : rand(0.15, 0.45),
    vx: rand(0.012, 0.035), vy: rand(0.008, 0.022),
    rot: rand(0, 6), vr: rand(-1.6, 1.6),
    size: rand(3.5, 7), ph: rand(0, 6),
    color: Math.random() < 0.55 ? pick(PAL.petal) : pick(PAL.leaf),
  };
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    if (a.type === 'petal' || a.type === 'leaf') {
      a.x += a.vx * dt + Math.sin(time * 1.3 + a.ph) * 0.008 * dt;
      a.y += a.vy * dt;
      a.rot += a.vr * dt;
      if (a.x > 1.08 || a.y > 1.02) ambient[i] = newAmbigPetal(false);
    } else if (a.type === 'butterfly') {
      a.t += dt; a.change -= dt;
      if (a.change <= 0) { a.tx = clamp(a.x + rand(-0.14, 0.14), 0.12, 0.88); a.ty = clamp(a.y + rand(-0.1, 0.1), 0.3, 0.68); a.change = rand(1.4, 3.2); }
      a.x += (a.tx - a.x) * Math.min(1, dt * 1.1) + Math.sin(time * 2.4 + i) * 0.0012;
      a.y += (a.ty - a.y) * Math.min(1, dt * 1.1) + Math.cos(time * 3.1 + i) * 0.0012;
    } else if (a.type === 'shimmer') {
      a.t += dt;
      if (a.t > a.dur) { a.t = 0; a.dur = rand(0.7, 1.5); a.dx = rand(-0.05, 0.05); a.dy = rand(-0.025, 0.025); a.size = rand(3, 6.5); }
    }
  }
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, view.dx, view.dy, view.dw, view.dh);
  }
}
function fitSprite(img, cx, cy, boxW, boxH, o = {}) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const k = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip || 1) * (o.sx || 1), o.sy || 1);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawBgGrassSprite(key, cx, cy, boxW, boxH, o = {}) {
  // anchor bottom at cy, box height boxH
  fitSprite(IMG[key], cx, cy - boxH / 2, boxW, boxH, o);
}

function drawAmbient() {
  for (const a of ambient) {
    if (a.type === 'petal' || a.type === 'leaf') {
      const p = imgToStage(a.x, a.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a.rot);
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      if (a.type === 'petal') ctx.ellipse(0, 0, a.size, a.size * 0.55, 0, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, a.size * 1.25, a.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = 'rgba(90,60,30,.65)'; ctx.lineWidth = 0.8;
      if (a.type === 'leaf') { ctx.beginPath(); ctx.moveTo(-a.size * 1.1, 0); ctx.lineTo(a.size * 1.1, 0); ctx.stroke(); }
      ctx.restore();
    } else if (a.type === 'butterfly') {
      const p = imgToStage(a.x, a.y);
      const flap = Math.abs(Math.sin(time * 11 + a.x * 40));
      ctx.save();
      ctx.translate(p.x, p.y + Math.sin(time * 6 + a.ph) * 3);
      ctx.rotate(Math.sin(time * 3 + a.x * 9) * 0.25);
      ctx.globalAlpha = 0.9;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * (0.35 + flap * 0.75), 1);
        ctx.fillStyle = a.hue;
        ctx.beginPath(); ctx.ellipse(5.5, -3, 6, 4.2, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(4, 2.5, 4, 3.2, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(90,60,20,.45)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath(); ctx.ellipse(0, 0, 1.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (a.type === 'shimmer') {
      const sp = WATER_SPOTS[a.spot % WATER_SPOTS.length];
      const p = imgToStage(sp.x + a.dx, sp.y + a.dy);
      const k = Math.sin((a.t / a.dur) * Math.PI);
      if (k <= 0) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = k * 0.75;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const s = a.size * (0.6 + k * 0.5);
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0); ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
      ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0); ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
      ctx.fill();
      ctx.restore();
    } else if (a.type === 'grass') {
      const p = imgToStage(a.x, a.y);
      const sway = Math.sin(time * 1.7 + a.ph) * 0.14;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = 'rgba(70,115,45,.55)';
      ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (let i = 0; i < a.n; i++) {
        const off = (i - (a.n - 1) / 2) * 5.5;
        const h = 15 + (i % 2) * 6;
        ctx.beginPath();
        ctx.moveTo(off, 0);
        ctx.quadraticCurveTo(off + sway * 12, -h * 0.6, off + sway * 24 + off * 0.3, -h);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function drawTelegraph(e) {
  const k = clamp(e.t / e.teleDur, 0, 1);
  if (e.habitat === 'water') {
    // expanding ripples + sparkles
    for (let i = 0; i < 3; i++) {
      const rk = (k * 1.4 + i * 0.3) % 1;
      const rx = lerp(8, e.w * 0.62, rk);
      ctx.save();
      ctx.globalAlpha = (1 - rk) * 0.85;
      ctx.strokeStyle = 'rgba(245,252,255,.95)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (Math.random() < 0.25) spawnParticles('spark', e.bx + rand(-14, 14), e.by, 1, { colors: PAL.drop, sMin: 3, sMax: 6, up: 50, g: 240, dMax: 0.4 });
  } else if (e.habitat === 'air') {
    // leaf flutter warning at entry
    const a = e.lane;
    const p0 = imgToStage(a.x0, a.y0);
    ctx.save();
    ctx.translate(p0.x, p0.y);
    for (let i = 0; i < 3; i++) {
      const rk = (k + i * 0.33) % 1;
      ctx.globalAlpha = (1 - rk) * 0.8;
      ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 12 + rk * 30, 8 + rk * 20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (Math.random() < 0.3) spawnParticles('leaf', p0.x, p0.y, 1, { colors: PAL.leaf, sMin: 4, sMax: 7, up: 40, g: 160, dMax: 0.45 });
  } else {
    // rustling grass blades + dust
    const n = 7;
    ctx.save();
    ctx.translate(e.bx, e.by + 2);
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 6.2;
      const h = 20 + (i % 3) * 7 + k * 8;
      const sw = Math.sin(time * 34 + i * 1.7 + e.seed) * (4 + k * 12);
      const g = ctx.createLinearGradient(0, 0, 0, -h);
      g.addColorStop(0, 'rgba(52,98,32,.95)');
      g.addColorStop(1, 'rgba(150,196,80,.95)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(off, 0);
      ctx.quadraticCurveTo(off + sw * 0.35, -h * 0.6, off + sw, -h);
      ctx.stroke();
    }
    ctx.restore();
    if (Math.random() < 0.35) {
      particles.push({ kind: 'leaf', x: e.bx + rand(-16, 16), y: e.by - rand(2, 14), vx: rand(-26, 26), vy: rand(-70, -28), g: 260, drag: 1.4, rot: rand(0, 6), vr: rand(-8, 8), size: rand(3.5, 6), t: 0, dur: rand(0.3, 0.5), color: pick(PAL.leaf), round: false });
    }
  }
}

function drawGrassTuftOverlay(x, y, w, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  const sway = Math.sin(time * 3 + seed) * 0.06;
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * (w * 0.16);
    const h = 11 + (i % 2) * 5;
    ctx.strokeStyle = i % 2 ? 'rgba(74,122,40,.92)' : 'rgba(110,160,60,.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(off, 3);
    ctx.quadraticCurveTo(off + sway * 10, -h * 0.5, off + off * 0.25 + sway * 20, -h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEntity(e) {
  const def = e.def;
  const key = e.hazard ? 'hazard_' + e.kind : 'prey_' + e.kind;
  const sprite = IMG[key];

  if (e.hazard && e.phase !== 'retreat') {
    // soft warning aura
    const c = entityCenter(e);
    const pulse = 0.5 + 0.5 * Math.sin(time * 9 + e.seed);
    const g = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, Math.max(e.w, e.h) * 0.8);
    const col = e.kind === 'toad' ? 'rgba(150,50,200,' : 'rgba(220,40,30,';
    g.addColorStop(0, col + (0.30 + pulse * 0.18) + ')');
    g.addColorStop(1, col + '0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(e.w, e.h) * 0.8, 0, Math.PI * 2); ctx.fill();
  }

  if (e.kind === 'golden_carp' && e.phase === 'out') {
    // golden glow
    const c = entityCenter(e);
    const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, e.w * 0.85);
    g.addColorStop(0, 'rgba(255,225,110,.85)');
    g.addColorStop(0.5, 'rgba(255,190,50,.42)');
    g.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y, e.w * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (e.phase === 'tele') return; // telegraph drawn separately

  if (e.phase === 'out') {
    const inK = clamp(e.t / 0.15, 0, 1);
    const pop = easeOutBack(inK);
    const total = e.habitat === 'air' ? e.lifeDur + 0.25 : e.lifeDur;
    const outK = clamp((e.t - (total - 0.22)) / 0.22, 0, 1); // last 0.22s quiver before leaving
    const quiver = Math.sin(time * 40 + e.seed) * 0.05 * outK;
    const c = entityCenter(e);

    if (e.habitat === 'water') {
      // ripple under fish
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by + 3, e.w * 0.4 * pop, e.w * 0.13 * pop, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      // clip above waterline so fish emerges from the water
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, vw, e.by + 4); ctx.clip();
      const rise = (1 - inK) * e.h * 0.7;
      const cy = e.by - e.h * 0.28 + rise;
      const rot = -0.06 + Math.sin(time * 9 + e.seed) * 0.06 + quiver;
      fitSprite(sprite, e.bx, cy, e.w * pop, e.h * pop, { rot, flip: e.normX > 0.7 ? -1 : 1 });
      ctx.restore();
    } else if (e.habitat === 'air') {
      // shadow on meadow below
      const shY = c.y + e.h * 0.62;
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#1e3312';
      ctx.beginPath(); ctx.ellipse(c.x, shY, e.w * 0.34, e.h * 0.10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // motion streaks
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const dir = e.lane.x1 > e.lane.x0 ? 1 : -1;
      for (let i = 0; i < 2; i++) {
        const yy = c.y - 8 + i * 18;
        ctx.beginPath(); ctx.moveTo(c.x - dir * (e.w * 0.42), yy); ctx.lineTo(c.x - dir * (e.w * 0.75), yy + 2); ctx.stroke();
      }
      ctx.restore();
      const rot = Math.sin(time * 15 + e.seed) * 0.09 + 0.02;
      fitSprite(sprite, c.x, c.y, e.w * pop, e.h * pop, { rot, flip: dir < 0 ? -1 : 1, sy: 1 + Math.sin(time * 22 + e.seed) * 0.06 });
    } else {
      const bounce = inK < 1 ? 0 : Math.sin(clamp((e.t - 0.15) / 0.22, 0, 1) * Math.PI) * 3.5 * (e.t < 0.37 ? 1 : 0);
      const cy = e.by - e.h * 0.5 - bounce;
      const rot = Math.sin(time * 5 + e.seed) * 0.04 + quiver;
      fitSprite(sprite, e.bx, cy, e.w * pop, e.h * pop, { rot });
      if (e.habitat === 'grass' && e.def && e.kind !== 'mouse') drawGrassTuftOverlay(e.bx, e.by + 3, e.w * 0.8, e.seed);
      else if (e.kind === 'mouse') drawGrassTuftOverlay(e.bx, e.by + 4, e.w * 0.9, e.seed);
    }
    // tiny sparkle marker on golden once in a while
  } else if (e.phase === 'retreat') {
    const k = clamp(e.t / e.retreatDur, 0, 1);
    const c = entityCenter(e);
    if (e.habitat === 'water') {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, vw, e.by + 4); ctx.clip();
      fitSprite(sprite, e.bx, e.by - e.h * 0.28 + k * e.h * 0.55, e.w * (1 - k * 0.4), e.h * (1 - k * 0.4), { rot: 0.08, alpha: 1 - k * 0.6, flip: e.normX > 0.7 ? -1 : 1 });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by + 3, e.w * 0.35 * (0.6 + k * 0.5), e.w * 0.11 * (0.6 + k * 0.5), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else {
      fitSprite(sprite, e.bx, e.by - e.h * 0.5 * (1 - k * 0.3) + k * e.h * 0.22, e.w * (1 - k * 0.35), e.h * (1 - k * 0.35), { alpha: 1 - k * 0.7 });
      drawGrassTuftOverlay(e.bx, e.by + 3, e.w * 0.8, e.seed);
    }
  }
}

function catSpriteKey(st) { return `cat_${breed}_${st}`; }

function drawCat() {
  const hp = catHomePoint();
  const s = sf();
  if (cat.mode === 'lunge') {
    const p = clamp(cat.t, 0, 1);
    let q, atTarget = false;
    if (p < 0.36) { q = easeOutCubic(p / 0.36); }
    else if (p < 0.52) { q = 1; atTarget = true; }
    else { q = 1 - easeInOutCubic((p - 0.52) / 0.48); }
    const x = lerp(cat.fromX, cat.toX, q);
    const y = lerp(cat.fromY, cat.toY, q) - Math.sin(Math.PI * q) * 16;
    // ghosts (afterimage)
    const jumpW = 168 * s, jumpH = 94 * s;
    cat.ghosts.push({ x, y, flip: cat.flip, a: 0.34 });
    if (cat.ghosts.length > 4) cat.ghosts.shift();
    for (const g of cat.ghosts) { g.a *= 0.72; fitSprite(IMG[catSpriteKey('jump')], g.x - cat.flip * 14, g.y, jumpW, jumpH, { flip: cat.flip, alpha: g.a * 0.55, rot: cat.flip * 0.05 }); }
    const dir = Math.atan2(cat.toY - cat.fromY, Math.abs(cat.toX - cat.fromX) + 1e-3);
    const rot = clamp(dir * 0.5, -0.45, 0.45) * (p < 0.5 ? 1 : 0.4) * (cat.toX >= cat.fromX ? 1 : -1) * 0.8;
    const stretch = 1 + (atTarget ? 0.10 : 0.16 * Math.sin(p * Math.PI));
    fitSprite(IMG[catSpriteKey('jump')], x, y, jumpW * stretch, jumpH / Math.sqrt(stretch), { flip: cat.flip, rot: rot + Math.sin(time * 40) * 0.02 });
    return;
  }
  if (cat.mode === 'angry') {
    const k = cat.t / cat.angryT;
    const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
    const rot = Math.sin(time * 54) * (1 - k) * 0.10;
    fitSprite(IMG[catSpriteKey('angry')], hp.x + sh, hp.y - 64 * s, 136 * s, 128 * s, { rot });
    // dizzy stars
    for (let i = 0; i < 3; i++) {
      const a = time * 9 + i * (Math.PI * 2 / 3);
      const sx = hp.x + Math.cos(a) * 42 * s, sy = hp.y - 132 * s + Math.sin(a) * 10 * s;
      drawStar(sx, sy, 8 * s, '#ffe066', (1 - k) * 0.95 + 0.05);
    }
    return;
  }
  if (cat.mode === 'happy') {
    // seated smiling cat after the round
    fitSprite(IMG[catSpriteKey('happy')], hp.x, hp.y - 64 * s, 96 * s, 128 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    return;
  }
  // idle crouched hunter — breathing + subtle sway
  const breathe = Math.sin(time * 2.4) * 0.022 + 1;
  fitSprite(IMG[catSpriteKey('hunt')], hp.x, hp.y - 68.5 * s, 152 * s, 137 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.2) * 0.012 });
}

function drawStar(x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.42;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawSlashes() {
  for (const s of slashes) {
    const k = s.t / s.dur;
    const e = easeOutCubic(clamp(k / 0.6, 0, 1));
    const fade = 1 - clamp((k - 0.45) / 0.55, 0, 1);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.ang);
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr = lerp(16, 56, e) - i * 9;
      const spread = 0.95 - i * 0.1;
      ctx.strokeStyle = i === 1 ? '#fff8dc' : '#ffd257';
      ctx.lineWidth = (5.5 - i) * fade;
      ctx.shadowColor = 'rgba(255,200,60,.9)'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, rr), -spread + k * 1.1, spread * 0.55 + k * 1.1);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles() {
  for (const p of particles) {
    const k = p.t / p.dur;
    const a = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.kind === 'spark') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const rr = i % 2 === 0 ? p.size : p.size * 0.36;
        const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = a * 0.75;
      ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'drop' || p.round) {
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a * 0.7; ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(-p.size * 0.18, -p.size * 0.18, p.size * 0.22, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,65,35,.7)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-p.size * 1.4, 0); ctx.lineTo(p.size * 1.4, 0); ctx.stroke();
    } else if (p.kind === 'petal') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else { // leaf
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(50,85,25,.65)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-p.size * 1.1, 0); ctx.lineTo(p.size * 1.1, 0); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPopups() {
  for (const p of popups) {
    const k = p.t / p.dur;
    const y = p.y - easeOutCubic(k) * p.vy;
    const scale = k < 0.16 ? easeOutBack(k / 0.16) : 1;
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
  // telegraphs under entities
  for (const e of entities) if (e.phase === 'tele') drawTelegraph(e);
  // entities sorted: ground/water first, air last
  const ground = entities.filter((e) => e.phase !== 'tele' && e.habitat !== 'air').sort((a, b) => a.by - b.by);
  const air = entities.filter((e) => e.phase !== 'tele' && e.habitat === 'air');
  ground.forEach(drawEntity);
  air.forEach(drawEntity);
  // cat
  drawCat();
  // slashes & FX
  drawSlashes();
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
  if (!ready) { return; }

  if (state === 'play' && hitstop > 0) {
    hitstop -= dt;
    // frozen frame for punchy impact; keep rendering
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
function onPointerDown(ev) {
  if (state !== 'play') return;
  ev.preventDefault();
  initAudio(); resumeAudio();
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left), py = (ev.clientY - r.top);
  tapAt(px, py);
}
canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
canvas.addEventListener('touchstart', (e) => { if (state === 'play') e.preventDefault(); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready) return; initAudio(); resumeAudio(); startCountdown(); });
  elAgainBtn.addEventListener('click', () => { initAudio(); resumeAudio(); startCountdown(); });
  elTitleBtn.addEventListener('click', () => { showTitle(); });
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
  try { const b = localStorage.getItem('hunt_breed'); if (b && BREEDS.some((x) => x.id === b)) breed = b; } catch (e) {}
  resize();
  makeAmbient();
  bindUI();
  buildStartUI();
  loadAll().then(() => { if (!assetsOk) console.warn('assets incomplete'); });
  window.addEventListener('resize', () => { resize(); reflowEntities(); });
  window.addEventListener('orientationchange', () => setTimeout(() => { resize(); reflowEntities(); }, 120));
  document.addEventListener('pointerdown', () => { initAudio(); resumeAudio(); }, { passive: true });
  requestAnimationFrame(frame);
}

// QA / debug hook (read-only snapshot + start helper)
window.__hunt = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get score() { return score; },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get fever() { return fever; },
  get elapsed() { return elapsed; },
  get phase() { return state === 'play' ? getPhase(elapsed).name : state; },
  get caught() { return Object.assign({}, caughtCounts); },
  get entities() {
    return entities.filter((e) => e.phase === 'out' && !e.dead).map((e) => {
      const c = entityCenter(e);
      return { id: e.id, kind: e.kind, hazard: e.hazard, x: c.x, y: c.y, r: e.hitR, w: e.w, h: e.h, habitat: e.habitat, t: e.t };
    });
  },
  get tele(){ return entities.filter(e=>e.phase==='tele').length; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get imageStats() {
    const out = {};
    Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; });
    return out;
  },
  start() { startCountdown(); },
  tap(x, y) { tapAt(x, y); },
  debugSpawn(kind) { // QA helper: force a spawn of given kind now (respects spot logic)
    const def = KINDS[kind];
    if (!def) return false;
    const ph = getPhase(elapsed);
    let list = def.habitat === 'water' ? WATER_SPOTS : def.habitat === 'air' ? AIR_LANES : GRASS_SPOTS;
    let idx;
    if (def.habitat === 'air') idx = Math.floor(Math.random() * AIR_LANES.length);
    else { idx = pickFreeSpot(list); if (idx < 0) return false; }
    const spot = list[idx];
    const s = sf() * (spot.s || 1);
    const e = { id: nextId++, kind, def, hazard: !def.good, habitat: def.habitat, spotList: list, spotIdx: idx, normX: spot.x, normY: spot.y,
      w: def.w * s, h: def.h * s, hitR: Math.max(def.w, def.h) * s * 0.5 * def.hit, phase: 'out', t: 0,
      teleDur: 0.5, lifeDur: 2.4, retreatDur: 0.16, dead: false, seed: Math.random() * 10, bx: 0, by: 0, cx: 0, cy: 0,
      lane: def.habitat === 'air' ? spot : null, bobPhase: Math.random() * 6 };
    if (e.habitat === 'air') { const p0 = imgToStage(spot.x0, spot.y0); e.bx = p0.x; e.by = p0.y; e.cx = p0.x; e.cy = p0.y; }
    else { const p = imgToStage(spot.x, spot.y); e.bx = p.x; e.by = p.y; const c = entityCenter(e); e.cx = c.x; e.cy = c.y; }
    entities.push(e);
    return true;
  },
};

boot();
})();
