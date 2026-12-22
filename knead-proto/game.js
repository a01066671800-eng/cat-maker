/* 어미젖 꾹꾹이 — standalone vertical-slice prototype (길냥이 메이커)
   30초 두 단계 리듬 루프: 꾹꾹이 젤리 리듬(Phase A) → 우유 퐁! → 쪽쪽 마시기(Phase B) → 웨이브 상승 */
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
// kitten mouth point in normalised scene-image coordinates (for milk stream)
const MOUTH = {
  calico: [0.58, 0.53], cheese: [0.51, 0.55], tuxedo: [0.47, 0.54], black: [0.47, 0.55],
  tabby: [0.47, 0.54], brown: [0.48, 0.55], white: [0.51, 0.55],
};

const ROUND_TIME = 30;
const TRAVEL = 1.12;              // note fall time (s)
const COUNT_STEPS = 4;            // 3, 2, 1, 꾹꾹!
const COUNT_STEP_DUR = 0.55;
const PERFECT_WIN = 0.145;        // s
const GOOD_WIN = 0.29;            // s
const DRINK_DUR = 4.5;            // s
const DRINK_AUTO = 40;            // % auto fill over the window
const GULP_FILL = 11;             // % per gulp
const HOLD_STEP = 0.125;          // s per auto-gulp while holding

const WAVES = [
  { beat: 0.625, tag: '1단계',            goldEvery: 4, pairEvery: 0 },   // 96 BPM
  { beat: 0.545, tag: '2단계 · 신남!',     goldEvery: 4, pairEvery: 8 },   // 110 BPM
  { beat: 0.484, tag: '3단계 · 피버!',     goldEvery: 3, pairEvery: 6 },   // 124 BPM
];
const RANKS = [
  { min: 7000, key: 'S', title: '행복한 아기냥' },
  { min: 4600, key: 'A', title: '든든한 아기냥' },
  { min: 2300, key: 'B', title: '배부른 아기냥' },
  { min: 0,    key: 'C', title: '칭얼대는 아기냥' },
];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
const GULP_LINES = ['꿀꺽! +120', '쪽쪽! +120', '냠냠! +120', '맛있어! +120', '행복! +120'];

const LANE_COL = [
  { main: '#ff7fa6', light: '#ffd9e4', deep: '#d9547d', ink: '#9a2f52' },   // 왼발 : rose
  { main: '#f59a4a', light: '#ffe4c2', deep: '#c96a1e', ink: '#8a4512' },   // 오른발 : peach
];
const GOLD = { main: '#f7ad1e', light: '#fff4bd', deep: '#b96a06' };
const PAL = {
  pink:  ['#ff8fb1', '#ffb3c9', '#ff6f96', '#ffd6e2', '#ffffff'],
  milk:  ['#ffffff', '#fffbf0', '#fff3d6', '#f4f8ff'],
  gold:  ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  heart: ['#ff6f91', '#ff8fa3', '#ff4d7d', '#ffa6b8'],
  petal: ['#ffd1dc', '#fff3b8', '#ffb7c9', '#ffe066', '#ffffff'],
  peach: ['#ffb87a', '#ffd6ae', '#f59a4a', '#fff0dc'],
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
const elMilkPanel = $('milkPanel'), elMilkFill = $('milkFill'), elMilkPct = $('milkPct'), elWaveTag = $('waveTag');
const elPads = $('pads'), elPadL = $('padL'), elPadR = $('padR');
const elDrinkWrap = $('drinkWrap'), elDrinkPad = $('drinkPad'), elDrinkFill = $('drinkFill');
const elDrinkRingFill = $('drinkRingFill'), elDrinkPct = $('drinkPct');
const DRINK_RING_C = 2 * Math.PI * 52;
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elStart = $('startOverlay'), elResult = $('resultOverlay');
const elBreedRow = $('breedRow'), elHeroCat = $('heroCat');
const elStartBtn = $('startBtn'), elAgainBtn = $('againBtn'), elTitleBtn = $('titleBtn');
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elFinalScore = $('finalScore'), elMaxCombo = $('maxCombo');
const elMilkBottles = $('milkBottles'), elMilkDrops = $('milkDrops');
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
const spriteKey = (breed, part) => (part === 'base' ? `suckle_${breed}` : part === 'drink' ? `drink_${breed}` : `suckle_${breed}_${part}`);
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
  mk('bg', 'assets/bg_nest.webp');
  BREEDS.forEach((b) => {
    ['base', 'L', 'R', 'drink'].forEach((part) => {
      const fname = part === 'drink' ? `mom_drink_${b.id}.webp`
        : part === 'base' ? `mom_suckle_${b.id}.webp`
        : `mom_suckle_${b.id}_${part}.webp`;
      mk(spriteKey(b.id, part), `assets/sprites/${fname}`);
    });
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
  const sceneY = 62 + sat + 42 + 8;          // below milk panel
  const padBottom = vh - 14 - sab;
  const padTop = padBottom - 132;
  const avail = padTop - sceneY;             // scene + gap + lanes
  const maxScene = Math.min(vw - 24, 380);
  let s = Math.min(maxScene, avail - 186);
  s = Math.max(150, s);
  L.scene = { x: (vw - s) / 2, y: sceneY, w: s, h: s, cx: vw / 2, cy: sceneY + s / 2 };
  L.laneTop = sceneY + s + 12;
  L.hitY = padTop - 42;
  L.padTop = padTop; L.padBottom = padBottom;
  stage.style.setProperty('--drink-top', Math.round(L.laneTop - 8) + 'px');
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
const sfx = {
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.15 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.04 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.15 });
    noise({ dur: 0.3, vol: 0.035, type: 'highpass', f0: 4200, q: 0.5 });
  },
  ui() { beep({ freq: 760, type: 'sine', dur: 0.06, vol: 0.07 }); },
  beat() {   // cozy kalimba / wood tick
    beep({ freq: 523.25, type: 'triangle', dur: 0.075, vol: 0.045 });
    beep({ freq: 1046.5, type: 'sine', dur: 0.04, vol: 0.016 });
    noise({ dur: 0.022, vol: 0.016, type: 'bandpass', f0: 1700, q: 1.2 });
  },
  boop(combo, lane) {
    const i = Math.max(0, Math.min(PENTA.length - 1, combo - 1));
    const f = PENTA[i];
    const pan = lane === 0 ? -0.35 : 0.35;
    beep({ freq: f, type: 'triangle', dur: 0.24, vol: 0.15, pan });
    beep({ freq: f * 2, type: 'sine', dur: 0.16, vol: 0.05, pan });
    noise({ dur: 0.05, vol: 0.05, type: 'bandpass', f0: 720, f1: 260, q: 0.9, pan });
  },
  golden() {
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.05, dur: 0.36, vol: 0.11 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.05, dur: 0.22, vol: 0.032 });
    });
    noise({ dur: 0.4, vol: 0.028, type: 'highpass', f0: 5200, q: 0.4 });
  },
  miss() {
    noise({ dur: 0.1, vol: 0.05, type: 'bandpass', f0: 900, f1: 300, q: 1.1 });
    beep({ freq: 200, slide: 140, type: 'sine', dur: 0.14, vol: 0.06 });
  },
  empty() { beep({ freq: 420, type: 'sine', dur: 0.05, vol: 0.04 }); },
  milkPop() {
    beep({ freq: 280, slide: 980, type: 'sine', dur: 0.17, vol: 0.2 });
    beep({ freq: 660, type: 'triangle', t: 0.03, dur: 0.2, vol: 0.11 });
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: 0.06 + i * 0.055, dur: 0.3, vol: 0.115 });
      beep({ freq: f * 2, type: 'sine', t: 0.06 + i * 0.055, dur: 0.2, vol: 0.035 });
    });
    noise({ dur: 0.3, vol: 0.04, type: 'highpass', f0: 4600, q: 0.5 });
  },
  gulp(n) {
    const f = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0][n % 6];
    // purr rumble
    noise({ dur: 0.3, vol: 0.05, type: 'lowpass', f0: 240, f1: 130, q: 0.8 });
    beep({ freq: 128, type: 'triangle', dur: 0.2, vol: 0.055 });
    // bubbly gulp blip
    beep({ freq: f * 0.7, slide: f * 1.35, type: 'sine', dur: 0.1, vol: 0.12 });
    beep({ freq: f * 1.2, slide: f * 1.9, type: 'sine', t: 0.085, dur: 0.09, vol: 0.08 });
  },
  chirp() {
    beep({ freq: 880, slide: 1320, type: 'sine', dur: 0.09, vol: 0.13 });
    beep({ freq: 1175, slide: 1760, type: 'sine', t: 0.09, dur: 0.11, vol: 0.13 });
    beep({ freq: 1046.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.08 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.07 });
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

let playPhase = 'knead';    // knead | drink
let wave = 1;
let timeLeft = ROUND_TIME;
let score = 0, combo = 0, maxCombo = 0;
let perfects = 0, goods = 0, misses = 0;
let lastJudgeLog = [];

// knead
let autoSchedule = true;
let rhythmT = 0, nextHitT = 0, beatTickT = 0, noteIdx = 0, lastLane = 1;
let notes = [];
let nextNoteId = 1;
let hitFrame = { lane: 0, t: 0 };
let squash = 0, squashDir = 0, squashT = 0;
let laneFlash = [0, 0];

// drink
let drinkT = 0, drinkFillVal = 0, drinkProgress = 0, gulps = 0, holding = false, holdTimer = 0;
let drained = false, drainedAt = 0, drinkDoneT = 0;
let milkBottles = 0, milkDrops = 0;
let gulpKick = 0;

// gauge
let milk = 0;

// fx
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let burstT = 9;             // <0.6 = burst anim running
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

// ---------------------------------------------------------------- UI builder
function buildStartUI() {
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.type = 'button';
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/sprites/mom_suckle_${b.id}.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elHeroCat.src = `assets/sprites/mom_suckle_${breed}.webp`;
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('knead_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
  elHeroCat.src = `assets/sprites/mom_suckle_${breed}.webp`;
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
function setMilk(v, bumpPanel) {
  milk = clamp(v, 0, 100);
  elMilkFill.style.width = milk.toFixed(1) + '%';
  elMilkPct.textContent = Math.round(milk) + '%';
  if (bumpPanel) { elMilkPanel.classList.remove('bump'); void elMilkPanel.offsetWidth; elMilkPanel.classList.add('bump'); }
}
function setWaveTag() {
  const cfg = wcfg();
  elWaveTag.textContent = cfg.tag;
  elWaveTag.className = 'wave-tag' + (wave === 2 ? ' w2' : wave >= 3 ? ' w3' : '');
}
function resetHud() {
  addScore(-score, false);
  combo = 0; refreshCombo(false);
  setMilk(0, false);
  elTime.textContent = ROUND_TIME.toFixed(1);
  elTimeBar.style.width = '100%';
  elTimeBar.classList.remove('low');
  elFxFever.classList.remove('fever');
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('drink');
  elWaveTag.textContent = WAVES[0].tag; elWaveTag.className = 'wave-tag';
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
    size, vy: opts.vy ?? 58, pop: opts.pop ?? 1,
  });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }

// ---------------------------------------------------------------- flow
function showTitle() {
  state = 'title';
  notes = []; particles = []; popups = [];
  playPhase = 'knead';
  timeLeft = ROUND_TIME; hitstop = 0; shakeT = 0; burstT = 9;
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elMilkPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elDrinkWrap.classList.add('hidden');
  resetDrinkUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('drink');
  elFxFever.classList.remove('fever');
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
  milkBottles = 0; milkDrops = 0; gulps = 0;
  timeLeft = ROUND_TIME; rhythmT = 0; noteIdx = 0; lastLane = 1; nextHitT = TRAVEL + 0.8; beatTickT = nextHitT;
  hitFrame = { lane: 0, t: 0 }; squash = 0; squashT = 0; laneFlash = [0, 0];
  drinkT = 0; drinkFillVal = 0; drinkProgress = 0; holding = false; holdTimer = 0; drained = false; drinkDoneT = 0; gulpKick = 0;
  hitstop = 0; shakeT = 0; burstT = 9; splashT = 9;
  resetHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elHud.classList.remove('hidden');
  elMilkPanel.classList.remove('hidden');
  elMilkPanel.classList.remove('drink-mode');
  elDrinkWrap.classList.add('hidden');
  resetDrinkUI();
  elPads.classList.add('hidden');
  elCountOverlay.classList.remove('hidden');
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
    elMilkPanel.classList.remove('drink-mode');
    // start fresh knead
    rhythmT = 0; noteIdx = 0; lastLane = 1; nextHitT = TRAVEL + 0.8; beatTickT = nextHitT;
    notes = [];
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
  elMilkBottles.textContent = String(milkBottles);
  elMilkDrops.textContent = String(milkDrops);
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
  elMilkPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elDrinkWrap.classList.add('hidden');
  resetDrinkUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('drink');
  elFxFever.classList.remove('fever');
  elMilkPanel.classList.remove('drink-mode');
  holding = false;
  notes = [];
}

// ---------------------------------------------------------------- Phase A : 꾹꾹이
function scheduleNotes() {
  if (state !== 'play' || playPhase !== 'knead' || !autoSchedule) return;
  const cfg = wcfg();
  let guard = 0;
  while (nextHitT - rhythmT <= TRAVEL && guard++ < 12) {
    if (timeLeft < TRAVEL + 0.12) break;     // don't spawn notes that land after the round
    noteIdx++;
    const isPair = cfg.pairEvery > 0 && (noteIdx % cfg.pairEvery === 0);
    let lanes;
    let golden = false;
    if (isPair) { lanes = [0, 1]; golden = true; }
    else {
      lastLane = 1 - lastLane;
      lanes = [lastLane];
      golden = noteIdx % cfg.goldEvery === 0;
    }
    for (const lane of lanes) {
      notes.push({ id: nextNoteId++, lane, hitT: nextHitT, golden, t: 0, judged: false, result: null, seed: Math.random() * 10 });
    }
    nextHitT += cfg.beat;
  }
}
function laneHasNearNote(lane) {
  let best = null, bestDt = 1e9;
  for (const n of notes) {
    if (n.judged || n.lane !== lane) continue;
    const dt = Math.abs(n.hitT - rhythmT);
    if (dt < bestDt) { best = n; bestDt = dt; }
  }
  return { note: best, dt: bestDt };
}
function tapPad(lane) {
  if (state !== 'play' || playPhase !== 'knead') return;
  initAudio(); resumeAudio();
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.remove('pressed'); void pad.offsetWidth; pad.classList.add('pressed');
  setTimeout(() => pad.classList.remove('pressed'), 110);

  const { note, dt } = laneHasNearNote(lane);
  if (note && !note.judged && dt <= GOOD_WIN && noteY(note) <= L.hitY + 8) {
    const quality = dt <= PERFECT_WIN ? 'PERFECT' : 'GOOD';
    hitNote(note, quality);
  } else {
    // empty boop: no penalty, gentle feedback
    sfx.empty();
    const x = L.laneX[lane], y = L.hitY;
    spawnParticles('paw', x, y, 3, { colors: PAL.pink, sMin: 6, sMax: 10, up: 40, g: 220, dMax: 0.4 });
    popups.push({ text: '톡', x, y: y - 30, t: 0, dur: 0.45, color: '#fff8e2', stroke: '#9a6a52', size: 18, vy: 24 });
  }
}
function hitNote(n, quality) {
  n.judged = true; n.result = quality;
  const perfect = quality === 'PERFECT';
  const lane = n.lane;
  const gold = n.golden;
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = (perfect ? 100 : 60) * (gold ? 2 : 1);
  addScore(gain, true);
  const charge = (perfect ? 12 : 8) * (gold ? 1.7 : 1);
  setMilk(milk + charge, true);
  refreshCombo(true);
  lastJudgeLog.push({ quality, golden: gold, lane, milk: milk, combo, t: time });
  if (lastJudgeLog.length > 80) lastJudgeLog.shift();

  // physical frame swap + cushion squash
  hitFrame = { lane, t: 0.24 };
  squash = 1; squashDir = lane === 0 ? -1 : 1; squashT = 0.18;
  laneFlash[lane] = 1;

  const x = L.laneX[lane], y = L.hitY;
  hitstop = Math.max(hitstop, gold ? 0.055 : perfect ? 0.03 : 0.015);
  shakeIt(gold ? 6.5 : perfect ? 2.6 : 1.4, gold ? 0.22 : 0.12);
  if (navigator.vibrate) { try { navigator.vibrate(gold ? 22 : 10); } catch (e) {} }

  // pad glow
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.remove('glow', 'glow-strong'); void pad.offsetWidth;
  pad.classList.add(gold ? 'glow-strong' : 'glow');

  // particles
  const cols = gold ? PAL.gold : (lane === 0 ? PAL.pink : PAL.peach);
  spawnParticles('paw', x, y - 20, gold ? 10 : 5, { colors: cols, sMin: 7, sMax: 13, up: 120, g: 300, dMax: 0.6 });
  spawnParticles('spark', x, y - 20, gold ? 14 : 5, { colors: gold ? PAL.gold : PAL.milk, sMin: 4, sMax: 9, up: 70, g: 160, dMax: 0.55 });
  // milk droplets fly from the scene to the gauge
  const S = L.scene;
  for (let i = 0; i < (gold ? 4 : 2); i++) {
    particles.push({
      kind: 'drop', x: S.cx + rand(-S.w * 0.2, S.w * 0.2), y: S.y + S.h * 0.62,
      vx: (vw / 2 - S.cx) * rand(0.2, 0.6) + rand(-30, 30), vy: rand(-260, -180), g: -60, drag: 1.0,
      rot: 0, vr: rand(-3, 3), size: rand(5, 8), t: 0, dur: rand(0.45, 0.62), color: pick(PAL.milk), trail: false,
    });
  }

  // popups
  const laneCol = LANE_COL[lane];
  popup(quality, x, y - 66, {
    color: perfect ? (gold ? '#fff0a0' : '#fffaf0') : '#d9f0ff',
    stroke: perfect ? (gold ? '#7a3a00' : '#8a3a1e') : '#3a4a6a',
    size: perfect ? 28 : 25, dur: 0.72, vy: 42,
  });
  popups.push({ text: '+' + gain, x, y: y - 38, t: 0, dur: 0.62, color: gold ? '#ffe066' : '#fff8e2', stroke: gold ? '#7a3a00' : laneCol.ink, size: 20, vy: 36 });

  if (gold) {
    sfx.golden(); sfx.boop(combo, lane);
    popup('골든 젤리!', S.cx, S.y + 26, { color: '#ffe066', stroke: '#7a3a00', size: 24, dur: 0.9, vy: 24 });
  } else {
    sfx.boop(combo, lane);
  }
  if (combo > 0 && combo % 10 === 0) {
    popup(`x${combo} 콤보!`, S.cx, S.y + S.h * 0.86, { color: '#ff8a3e', stroke: '#fff6d8', size: 28, dur: 1.05, vy: 34 });
  }

  notes = notes.filter((x) => x !== n);
  if (milk >= 100) startDrink();
}
function missNote(n) {
  n.judged = true; n.result = 'MISS';
  misses++;
  combo = 0;
  refreshCombo(true);
  lastJudgeLog.push({ quality: 'MISS', golden: n.golden, lane: n.lane, milk: milk, combo: 0, t: time });
  if (lastJudgeLog.length > 80) lastJudgeLog.shift();
  const x = L.laneX[n.lane], y = L.hitY;
  popup('MISS', x, y - 56, { color: '#c9c2b8', stroke: '#5a4636', size: 24, dur: 0.7, vy: 34 });
  sfx.miss();
  shakeIt(1.6, 0.1);
}
function updateKnead(dt) {
  rhythmT += dt;
  const cfg = wcfg();
  // cozy tempo ticks on the beat grid (aligned to note arrival)
  while (rhythmT >= beatTickT) {
    sfx.beat();
    beatTickT += cfg.beat;
  }
  scheduleNotes();
  // auto-miss
  for (const n of notes) {
    if (!n.judged && rhythmT > n.hitT + GOOD_WIN) missNote(n);
  }
  notes = notes.filter((n) => !n.judged);
}

// ---------------------------------------------------------------- Phase B : 우유 퐁 → 쪽쪽
function applyDrinkProgress(p) {
  drinkProgress = p;
  elDrinkFill.style.width = p.toFixed(1) + '%';
  elDrinkRingFill.style.strokeDashoffset = (DRINK_RING_C * (1 - p / 100)).toFixed(2);
  elDrinkPct.textContent = Math.round(p) + '%';
}
function resetDrinkUI() {
  elDrinkWrap.classList.remove('started');
  elDrinkPad.classList.remove('gulp', 'pressed');
  applyDrinkProgress(0);
}
function startDrink() {
  if (playPhase !== 'knead') return;
  playPhase = 'drink';
  setMilk(100, true);
  notes = [];
  drinkT = 0; drinkFillVal = 0; gulps = 0; holding = false; holdTimer = 0;
  drained = false; drainedAt = 0; drinkDoneT = 0;
  burstT = 0; splashT = 0;
  hitstop = Math.max(hitstop, 0.045);
  shakeIt(7.5, 0.28);
  elPads.classList.add('hidden');
  resetDrinkUI();
  elDrinkWrap.classList.remove('hidden');
  elDrinkWrap.style.animation = 'none'; void elDrinkWrap.offsetWidth; elDrinkWrap.style.animation = '';
  elFxGlow.classList.add('drink');
  elMilkPanel.classList.add('drink-mode');
  elFeverTag.classList.add('hidden');
  elWaveTag.textContent = '쪽쪽 마시기!';
  elWaveTag.className = 'wave-tag w3';
  popups = [];
  sfx.milkPop();
  if (navigator.vibrate) { try { navigator.vibrate([18, 30, 26]); } catch (e) {} }
  const S = L.scene;
  // clear fast (~0.8s) and high on the scene, above the kitten & mom's face
  popup('우유가 퐁! 🥛', S.cx, S.y + S.h * 0.16, { color: '#fff8d8', stroke: '#a3550a', size: 36, dur: 0.8, vy: 20 });
  // burst particles
  spawnParticles('drop', S.cx, S.cy, 26, { colors: PAL.milk, sMin: 6, sMax: 12, spMin: 150, spMax: 380, up: 60, g: 520, drag: 1.4, dMax: 0.85 });
  spawnParticles('spark', S.cx, S.cy, 20, { colors: PAL.gold, sMin: 6, sMax: 13, spMin: 120, spMax: 340, up: 40, g: 120, drag: 1.6, dMax: 0.9 });
  spawnParticles('heart', S.cx, S.cy - 10, 12, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 100, spMax: 260, up: 120, g: 60, drag: 1.8, dMax: 1.0 });
}
function gulp() {
  if (state !== 'play' || playPhase !== 'drink' || drained) return;
  gulps++; milkDrops++;
  drinkFillVal = Math.min(130, drinkFillVal + GULP_FILL);
  const auto = DRINK_AUTO * clamp(drinkT / DRINK_DUR, 0, 1);
  applyDrinkProgress(clamp(Math.max(auto, drinkFillVal), 0, 100));
  elDrinkWrap.classList.add('started');
  addScore(120, true);
  gulpKick = 1; splashT = 0;
  const S = L.scene;
  const m = mouthPoint();
  // popups (tagged so fast taps replace each other cleanly) — flank the center ring
  const line = GULP_LINES[(gulps - 1) % GULP_LINES.length];
  popups = popups.filter((p) => !(p.kind === 'gulp' && p.t > 0.16));
  const gx = gulps % 2 ? vw * 0.2 : vw * 0.8;
  popups.push({ kind: 'gulp', text: line, x: gx, y: L.scene.y + L.scene.h + 44 + (gulps % 2) * 30, t: 0, dur: 0.62, color: '#fff8e2', stroke: '#a3550a', size: 21, vy: 26 });
  if (gulps > 0 && gulps % 4 === 0) {
    popups.push({ text: pick(['꿀꺽꿀꺽~', '냠냠냠!', '쪽쪽쪽!']), x: S.cx + rand(-40, 40), y: S.cy - S.h * 0.34, t: 0, dur: 0.7, color: '#ffe066', stroke: '#8a4300', size: 22, vy: 30 });
  }
  // splash at mouth + hearts
  spawnParticles('drop', m.x, m.y, 5, { colors: PAL.milk, sMin: 4, sMax: 8, spMin: 50, spMax: 170, up: 40, g: 320, dMax: 0.55 });
  spawnParticles('heart', m.x + rand(-16, 16), m.y - 10, 2, { colors: PAL.heart, sMin: 7, sMax: 11, spMin: 30, spMax: 90, up: 110, g: 40, drag: 1.6, dMax: 0.95 });
  spawnParticles('spark', m.x, m.y, 2, { colors: PAL.gold, sMin: 4, sMax: 7, spMin: 40, spMax: 130, up: 60, g: 80, dMax: 0.55 });
  sfx.gulp(gulps);
  shakeIt(1.8, 0.08);
  // pad flash
  elDrinkPad.classList.remove('gulp'); void elDrinkPad.offsetWidth; elDrinkPad.classList.add('gulp');
  if (drinkProgress >= 100 && !drained) finishDrain();
}
function finishDrain() {
  if (drained) return;
  drained = true; drainedAt = drinkT;
  addScore(200, true);
  sfx.chirp();
  popup('완뽁! 냠냠 대성공 +200', vw / 2, L.scene.cy - L.scene.h * 0.36, { color: '#ffe066', stroke: '#7a3a00', size: 26, dur: 1.1, vy: 30 });
  spawnParticles('heart', L.scene.cx, L.scene.cy, 16, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 80, spMax: 240, up: 100, g: 40, drag: 1.8, dMax: 1.1 });
}
function updateDrink(dt) {
  drinkT += dt;
  // holding auto-gulp
  if (holding && !drained) {
    holdTimer += dt;
    while (holdTimer >= HOLD_STEP) { holdTimer -= HOLD_STEP; gulp(); if (drained) break; }
  }
  if (!drained) {
    const auto = DRINK_AUTO * clamp(drinkT / DRINK_DUR, 0, 1);
    const autoP = clamp(auto, 0, 100);
    if (autoP > drinkProgress) {
      applyDrinkProgress(clamp(Math.max(drinkFillVal, autoP), 0, 100));
    }
  }
  // ambient hearts + milk rain during drink
  if (Math.random() < dt * 5) {
    const S = L.scene;
    particles.push({
      kind: 'heart', x: S.cx + rand(-S.w * 0.3, S.w * 0.3), y: S.cy + rand(-S.h * 0.05, S.h * 0.25),
      vx: rand(-18, 18), vy: rand(-70, -34), g: -20, drag: 0.8, rot: rand(-0.3, 0.3), vr: rand(-1, 1),
      size: rand(6, 11), t: 0, dur: rand(0.8, 1.35), color: pick(PAL.heart),
    });
  }
  if (Math.random() < dt * 16) {
    particles.push({
      kind: 'drop', x: rand(24, vw - 24), y: L.laneTop - 10, vx: rand(-14, 14), vy: rand(90, 170), g: 120, drag: 0.3,
      rot: rand(-0.3, 0.3), vr: rand(-1, 1), size: rand(5, 10), t: 0, dur: rand(0.9, 1.3), color: pick(PAL.milk),
    });
  }
  if (drinkT >= DRINK_DUR || (drained && drinkT >= drainedAt + 0.55)) endDrink();
}
function endDrink() {
  playPhase = 'knead';
  milkBottles++;
  addScore(300, true);
  sfx.bonus(); sfx.chirp();
  popup('배부름 보너스! +300', vw / 2, L.scene.cy - L.scene.h * 0.38, { color: '#ffe066', stroke: '#7a3a00', size: 28, dur: 1.3, vy: 28 });
  const S = L.scene;
  spawnParticles('spark', S.cx, S.cy, 16, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 80, spMax: 260, up: 60, g: 100, dMax: 0.85 });
  spawnParticles('heart', S.cx, S.cy - 10, 8, { colors: PAL.heart, sMin: 8, sMax: 13, spMin: 60, spMax: 180, up: 100, g: 30, dMax: 1.0 });

  // reset gauge & escalate wave
  setMilk(0, false);
  wave = Math.min(WAVES.length, wave + 1);
  setWaveTag();
  if (wave >= WAVES.length) {
    elFxFever.classList.add('fever');
    elFeverTag.classList.remove('hidden');
    elFeverTag.innerHTML = '신나는 피버! <b>3단계</b>';
    sfx.fever();
    popup('3단계 · 피버 타임!', S.cx, S.y + 20, { color: '#ffd83d', stroke: '#7a3200', size: 26, dur: 1.15, vy: 22 });
  } else {
    popup(`${wave}단계 · 조금 더 신나게!`, S.cx, S.y + 20, { color: '#fff0c2', stroke: '#8a4300', size: 24, dur: 1.1, vy: 22 });
  }

  elDrinkWrap.classList.add('hidden');
  elPads.classList.remove('hidden');
  elMilkPanel.classList.remove('drink-mode');
  elFxGlow.classList.remove('drink');
  elFeverTag.classList.toggle('hidden', wave < WAVES.length);
  resetDrinkUI();

  // restart Phase A smoothly
  rhythmT = 0; noteIdx = 0; lastLane = 1; nextHitT = TRAVEL + 0.8; beatTickT = nextHitT;
  notes = [];
  hitFrame = { lane: 0, t: 0 };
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
  else updateDrink(dt);

  // milk fill subtle shimmer in drink & phase transition handled in gulp
}

function updateFX(dt) {
  if (burstT < 1) burstT += dt;
  if (splashT < 1) splashT += dt;
  if (hitFrame.t > 0) hitFrame.t = Math.max(0, hitFrame.t - dt);
  if (squashT > 0) { squashT -= dt; if (squashT <= 0) { squash = 0; squashT = 0; } }
  laneFlash[0] = Math.max(0, laneFlash[0] - dt * 4.5);
  laneFlash[1] = Math.max(0, laneFlash[1] - dt * 4.5);
  if (gulpKick > 0) gulpKick = Math.max(0, gulpKick - dt * 5.5);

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
  const kind = Math.random() < 0.6 ? 'petal' : 'mote';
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
function drawMilkDrop(c, x, y, r, rot, alpha, color) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, -r * 1.65);
  c.bezierCurveTo(r * 0.95, -r * 0.4, r, r * 0.25, 0, r);
  c.bezierCurveTo(-r, r * 0.25, -r * 0.95, -r * 0.4, 0, -r * 1.65);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.92)';
  c.beginPath(); c.arc(-r * 0.3, -r * 0.15, r * 0.26, 0, Math.PI * 2); c.fill();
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
function mouthPoint() {
  const m = MOUTH[breed] || [0.5, 0.54];
  const S = L.scene;
  return { x: S.x + S.w * m[0], y: S.y + S.h * m[1] };
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const s = Math.max(vw / bg.naturalWidth, vh / bg.naturalHeight);
    const dw = bg.naturalWidth * s, dh = bg.naturalHeight * s;
    ctx.drawImage(bg, (vw - dw) / 2, (vh - dh) / 2, dw, dh);
  }
  // soft warm vignette to focus the nest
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
  if (state === 'title' || state === 'result') return playPhase === 'drink' ? 'drink' : 'base';
  if (playPhase === 'drink') return 'drink';
  if (hitFrame.t > 0) return hitFrame.lane === 0 ? 'L' : 'R';
  return 'base';
}
function frameImage() {
  const part = currentFramePart();
  const im = IMG[spriteKey(breed, part)];
  if (im && im.complete && im.naturalWidth > 0) return im;
  const base = IMG[spriteKey(breed, 'base')];
  return base && base.complete && base.naturalWidth > 0 ? base : null;
}

function drawScene() {
  const S = L.scene;
  const img = frameImage();
  if (!img) return;
  const drinking = playPhase === 'drink' && state === 'play';
  const fever = state === 'play' && wave >= WAVES.length && playPhase === 'knead';

  // golden cozy glow behind card
  const glowK = drinking ? (0.62 + 0.22 * Math.sin(time * 6) + gulpKick * 0.25) : fever ? 0.3 : state === 'title' ? 0.28 : 0.12;
  const glowR = S.w * 0.86;
  const gg = ctx.createRadialGradient(S.cx, S.cy, S.w * 0.2, S.cx, S.cy, glowR);
  if (drinking) {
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
    const k = squashT / 0.18;
    const amt = squash * k;
    sx = 1 + 0.042 * amt; sy = 1 - 0.036 * amt;
    ox = squashDir * 7 * amt;
  }
  if (drinking) {
    const bob = Math.sin(time * 10.5) * 2.6 + gulpKick * 5.5;
    oy = bob;
    sy *= 1 + 0.018 * Math.sin(time * 10.5) + gulpKick * 0.04;
    sx *= 1 - 0.014 * Math.sin(time * 10.5) - gulpKick * 0.03;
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
  ctx.lineWidth = 3.5; ctx.strokeStyle = drinking ? '#e8a53a' : '#d2a066';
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
  // drink warm honey wash overlay
  if (drinking) {
    const k = 0.16 + 0.05 * Math.sin(time * 5) + gulpKick * 0.1;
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

  if (drinking) drawMilkStream();

  // burst ring (우유가 퐁!)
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
    // rays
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

function drawMilkStream() {
  const S = L.scene;
  const to = mouthPoint();
  const from = { x: S.x + S.w * 0.5, y: S.y + 2 };
  const ctrl = { x: lerp(from.x, to.x, 0.45) + 26, y: lerp(from.y, to.y, 0.4) };
  // soft glowing ribbon
  ctx.save();
  ctx.globalAlpha = 0.42 + 0.1 * Math.sin(time * 8);
  ctx.strokeStyle = '#fff8dc'; ctx.lineCap = 'round'; ctx.lineWidth = 16;
  ctx.shadowColor = 'rgba(255,220,120,.95)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, to.x, to.y);
  ctx.stroke();
  ctx.restore();
  // traveling beads
  const N = 14;
  for (let i = 0; i < N; i++) {
    const u = ((time * 1.45 + i / N) % 1);
    const iu = 1 - u;
    const x = iu * iu * from.x + 2 * iu * u * ctrl.x + u * u * to.x;
    const y = iu * iu * from.y + 2 * iu * u * ctrl.y + u * u * to.y;
    const r = lerp(8.5, 4.2, u) * sf();
    const a = Math.min(1, Math.sin(Math.PI * Math.min(1, u * 1.12)) + 0.15);
    ctx.save();
    ctx.shadowColor = 'rgba(255,225,140,.95)'; ctx.shadowBlur = 10;
    drawMilkDrop(ctx, x, y, r, Math.atan2(y - ctrl.y, x - ctrl.x) + Math.PI / 2, a, i % 3 === 0 ? '#fff7dc' : '#ffffff');
    ctx.restore();
  }
  // splash ring at mouth
  if (splashT < 0.42) {
    const k = clamp(splashT / 0.42, 0, 1);
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.85; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(to.x, to.y, lerp(6, 30, easeOutCubic(k)), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawHitZones() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  for (let lane = 0; lane < 2; lane++) {
    const col = LANE_COL[lane];
    const x = L.laneX[lane];
    // lane guide
    const lg = ctx.createLinearGradient(0, L.laneTop, 0, L.hitY);
    lg.addColorStop(0, 'rgba(255,250,238,0.03)');
    lg.addColorStop(0.6, hexA(col.light, 0.30));
    lg.addColorStop(1, hexA(col.light, 0.55));
    ctx.save();
    const lw = 74 * sfv;
    roundRectPath(ctx, x - lw / 2, L.laneTop - 10, lw, L.hitY - L.laneTop + 14, 26);
    ctx.fillStyle = lg;
    ctx.fill();
    // dashed center rail
    ctx.setLineDash([7 * sfv, 9 * sfv]);
    ctx.strokeStyle = hexA(col.main, 0.45); ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(x, L.laneTop + 6); ctx.lineTo(x, L.hitY - 30); ctx.stroke();
    ctx.restore();

    // hit target paw medallion
    const fl = laneFlash[lane];
    const R = (36 + fl * 8) * sfv;
    ctx.save();
    ctx.translate(x, L.hitY);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, R * 1.9);
    g.addColorStop(0, hexA(col.light, 0.6 + fl * 0.4));
    g.addColorStop(0.55, hexA(col.main, 0.32 + fl * 0.4));
    g.addColorStop(1, hexA(col.main, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, Math.PI * 2); ctx.fill();
    // disc
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,250,240,${0.5 + fl * 0.35})`;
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
    // paw silhouette
    drawPawShape(ctx, 0, 0, 40 * sfv, 0, col.deep, 0.72 + fl * 0.28);
    ctx.restore();

    // hit ring burst
    if (fl > 0.02) {
      const k = 1 - fl;
      ctx.save();
      ctx.globalAlpha = fl * 0.9;
      ctx.strokeStyle = col.main; ctx.lineWidth = 5 * fl + 1;
      ctx.beginPath(); ctx.arc(x, L.hitY, R + 6 + k * 30, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
}

function drawNotes() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  const R = 28 * sfv;
  // sort by y so nearer notes draw on top
  const list = notes.filter((n) => !n.judged).map((n) => ({ n, y: noteY(n) })).sort((a, b) => a.y - b.y);
  for (const { n, y } of list) {
    if (y < L.laneTop - 60 || y > L.hitY + 40) continue;
    const col = n.golden ? GOLD : LANE_COL[n.lane];
    const appear = 1 - clamp((y - L.laneTop) / 70, 0, 1);   // 1 at top → 0 once settled
    const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;
    const dt = n.hitT - rhythmT;
    const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
    const r = R * pop * (1 + nearK * 0.08);
    const x = L.laneX[n.lane];
    ctx.save();
    ctx.translate(x, y);
    // glow
    const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * (n.golden ? 2.1 : 1.65));
    glow.addColorStop(0, hexA(col.light, n.golden ? 0.95 : 0.6 + nearK * 0.3));
    glow.addColorStop(0.5, hexA(col.main, n.golden ? 0.5 : 0.24 + nearK * 0.2));
    glow.addColorStop(1, hexA(col.main, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, r * (n.golden ? 2.1 : 1.65), 0, Math.PI * 2); ctx.fill();

    if (n.golden) {
      // rotating sparkle rays behind
      ctx.save();
      ctx.rotate(time * 1.4 + n.seed);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#fff3b0';
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(0, -r * 1.72); ctx.lineTo(r * 0.16, -r * 1.32); ctx.lineTo(-r * 0.16, -r * 1.32); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // jelly body (slightly bouncy blob)
    const wob = 1 + Math.sin(time * 9 + n.seed) * 0.025;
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
    // glossy highlight
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.3, r * 0.17, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    // paw print inside
    drawPawShape(ctx, 0, 0, r * 1.02, 0, '#ffffff', 0.88);
    ctx.restore();

    // golden extra twinkles
    if (n.golden) {
      drawSparkShape(ctx, r * 0.85, -r * 0.78, 8 * sfv * (0.7 + 0.3 * Math.sin(time * 10 + n.seed)), time * 2, 0.95, '#fff7c2');
      drawSparkShape(ctx, -r * 0.8, r * 0.62, 6 * sfv * (0.7 + 0.3 * Math.cos(time * 9 + n.seed)), -time, 0.9, '#ffffff');
    }
    ctx.restore();
  }
}

function drawDrinkPadFX() {
  if (state !== 'play' || playPhase !== 'drink') return;
  // little milk splash fountain above the drink pad
  const cx = vw / 2;
  const topY = L.padTop - 2;
  ctx.save();
  const g = ctx.createRadialGradient(cx, topY, 8, cx, topY, 130);
  g.addColorStop(0, 'rgba(255,246,205,.75)');
  g.addColorStop(0.5, 'rgba(255,215,120,.32)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, topY, 150, 60, 0, 0, Math.PI * 2); ctx.fill();
  // rising droplets driven by time
  for (let i = 0; i < 7; i++) {
    const k = ((time * 0.9 + i * 0.19) % 1);
    const dx = Math.sin(i * 2.3 + time * 1.6) * 70;
    const yy = topY - Math.sin(Math.PI * k) * (34 + (i % 3) * 12);
    const a = Math.sin(Math.PI * k) * 0.85;
    drawMilkDrop(ctx, cx + dx, yy, 5 * sf(), i * 0.4, a, '#fffdf2');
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
    } else if (p.kind === 'drop') {
      drawMilkDrop(ctx, p.x, p.y, p.size * 0.55, p.rot + Math.PI / 2, a, p.color);
    } else if (p.kind === 'spark') {
      drawSparkShape(ctx, p.x, p.y, p.size * (1 + k * 0.3), p.rot, a, p.color);
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = a * 0.75; ctx.fillStyle = p.color;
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

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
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
    drawDrinkPadFX();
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
function bindPad(el, lane) {
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    tapPad(lane);
  }, { passive: false });
  el.addEventListener('click', (ev) => ev.preventDefault());
  el.addEventListener('contextmenu', (ev) => ev.preventDefault());
}
bindPad(elPadL, 0);
bindPad(elPadR, 1);

elDrinkPad.addEventListener('pointerdown', (ev) => {
  ev.preventDefault(); ev.stopPropagation();
  if (state !== 'play' || playPhase !== 'drink') return;
  initAudio(); resumeAudio();
  try { elDrinkPad.setPointerCapture(ev.pointerId); } catch (e) {}
  elDrinkPad.classList.add('pressed');
  holding = true; holdTimer = 0;
  gulp();
}, { passive: false });
const releaseDrink = (ev) => {
  if (ev && ev.preventDefault) ev.preventDefault();
  holding = false;
  elDrinkPad.classList.remove('pressed');
};
elDrinkPad.addEventListener('pointerup', releaseDrink, { passive: false });
elDrinkPad.addEventListener('pointercancel', releaseDrink, { passive: false });
elDrinkPad.addEventListener('lostpointercapture', () => { holding = false; elDrinkPad.classList.remove('pressed'); });
elDrinkPad.addEventListener('click', (ev) => ev.preventDefault());
elDrinkPad.addEventListener('contextmenu', (ev) => ev.preventDefault());
window.addEventListener('pointerup', () => { holding = false; elDrinkPad.classList.remove('pressed'); });
window.addEventListener('blur', () => { holding = false; elDrinkPad.classList.remove('pressed'); });

// keyboard (desktop convenience): A/← 왼발, D/→ 오른발, Space 쪽쪽
window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  if (state !== 'play') return;
  if (playPhase === 'knead') {
    if (ev.key === 'a' || ev.key === 'A' || ev.key === 'ArrowLeft') { ev.preventDefault(); tapPad(0); }
    else if (ev.key === 'd' || ev.key === 'D' || ev.key === 'ArrowRight') { ev.preventDefault(); tapPad(1); }
  } else if (playPhase === 'drink') {
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); gulp(); }
  }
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
  try { const b = localStorage.getItem('knead_breed'); if (b && BREEDS.some((x) => x.id === b)) breed = b; } catch (e) {}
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
window.__knead = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get playPhase() { return playPhase; },
  get breed() { return breed; },
  get score() { return score; },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get wave() { return wave; },
  get timeLeft() { return timeLeft; },
  get milk() { return milk; },
  get milkBottles() { return milkBottles; },
  get milkDrops() { return milkDrops; },
  get gulps() { return gulps; },
  get perfects() { return perfects; },
  get goods() { return goods; },
  get misses() { return misses; },
  get rhythmT() { return rhythmT; },
  get beatDur() { return wcfg().beat; },
  get drinkT() { return drinkT; },
  get drinkProgress() { return drinkProgress; },
  get holding() { return holding; },
  get frame() { return currentFramePart(); },
  get hitY() { return L.hitY; },
  get laneTop() { return L.laneTop; },
  get laneX() { return [L.laneX[0], L.laneX[1]]; },
  get sceneRect() { const S = L.scene; return { x: S.x, y: S.y, w: S.w, h: S.h, cx: S.cx, cy: S.cy }; },
  get padRect() { const r = elPadL.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get drinkPadRect() { const r = elDrinkPad.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get notes() {
    return notes.filter((n) => !n.judged).map((n) => ({ id: n.id, lane: n.lane, y: noteY(n), hitT: n.hitT, golden: n.golden, dt: n.hitT - rhythmT }));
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
  debugSpawn(lane, golden = false, lead = 0.55) {
    if (state !== 'play' || playPhase !== 'knead') return false;
    notes.push({ id: nextNoteId++, lane: lane ? 1 : 0, hitT: rhythmT + lead, golden: !!golden, t: 0, judged: false, result: null, seed: Math.random() * 10 });
    return true;
  },
  debugFillMilk(v) { if (state === 'play' && playPhase === 'knead') { setMilk(v, true); if (milk >= 100) startDrink(); return true; } return false; },
  debugSetAuto(v) { autoSchedule = !!v; if (autoSchedule && state === 'play' && playPhase === 'knead') { rhythmT = 0; noteIdx = 0; lastLane = 1; nextHitT = TRAVEL + 0.8; beatTickT = nextHitT; notes = []; scheduleNotes(); } return autoSchedule; },
  debugSetTime(t) { if (state === 'play') timeLeft = Math.max(0.05, t); },
  debugEndDrink() { if (state === 'play' && playPhase === 'drink') endDrink(); },
};

boot();
})();
