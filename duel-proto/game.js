/* 영역 다툼 — standalone vertical-slice prototype (길냥이 메이커 · 청기백기 반사 대결) */
(() => {
'use strict';

// ---------------------------------------------------------------- constants
const BG_W = 756, BG_H = 1344;
const FONT = '"Noto Sans KR","Noto Sans CJK KR","Noto Sans CJK KR Regular","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];
const POSES = ['happy', 'hunt', 'jump', 'angry'];

const STAGES = [
  { id: 'calico', breed: 'calico', name: '삼색이', title: '동네 떠돌이 삼색이', tag: '입문', hp: 4,
    win: [0.98, 1.28], gap: [0.62, 0.92], feint: 0, feintFinale: 0.6,
    weights: { attack: 0.42, opening: 0.34, rush: 0.24 } },
  { id: 'tabby', breed: 'tabby', name: '고등어', title: '날쌘 고등어', tag: '중급', hp: 5,
    win: [0.84, 1.08], gap: [0.50, 0.78], feint: 0.24, feintFinale: 0.30,
    weights: { attack: 0.36, opening: 0.32, rush: 0.32 } },
  { id: 'black', breed: 'black', name: '까망이', title: '골목 대장 까망이', tag: '고급', hp: 6,
    win: [0.74, 0.96], gap: [0.42, 0.66], feint: 0.34, feintFinale: 0.38,
    weights: { attack: 0.34, opening: 0.30, rush: 0.36 } },
];

const SIGNALS = {
  attack:  { label: '! 공격',    act: 'block', actLabel: '🛡️ 막기',   color: '#e23b2e', hi: '#ff9a80', dark: '#5c120c', edge: 'sig-attack' },
  opening: { label: '틈! 기회',  act: 'punch', actLabel: '🐾 냥펀치', color: '#f2a51a', hi: '#ffe066', dark: '#5e3a00', edge: 'sig-opening' },
  rush:    { label: '돌진! 회피', act: 'dodge', actLabel: '⚡ 회피',   color: '#7b4bd6', hi: '#c9b0ff', dark: '#2a125e', edge: 'sig-rush' },
};
const SIGNAL_KEYS = ['attack', 'opening', 'rush'];

const PERFECT_AT = 0.68;
const COUNT_STEPS = 4;
const COUNT_STEP_DUR = 0.55;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];

// arena homes in normalised background-image coords (feet)
const PLAYER_HOME = { x: 0.262, y: 0.752 };
const RIVAL_HOME  = { x: 0.672, y: 0.752 };
const LANTERNS = [
  { x: 0.241, y: 0.302, r: 0.080 }, { x: 0.352, y: 0.312, r: 0.074 }, { x: 0.463, y: 0.323, r: 0.074 },
  { x: 0.546, y: 0.333, r: 0.062 }, { x: 0.639, y: 0.335, r: 0.062 }, { x: 0.700, y: 0.360, r: 0.050 },
  { x: 0.590, y: 0.360, r: 0.050 },
];

// ---------------------------------------------------------------- dom
const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const elEdge = $('fxEdge'), elDamage = $('fxDamage'), elFlash = $('fxFlash');
const elHud = $('hud');
const elHeartsCard = $('heartsCard');
const heartEls = Array.from(document.querySelectorAll('.hp-heart'));
const elCombo = $('comboBadge'), elMute = $('muteBtn');
const elStagePill = $('stagePill'), elRivalName = $('rivalName'), elRivalHpNum = $('rivalHpNum'), elRivalBar = $('rivalBar');
const elRivalPlate = document.querySelector('.rival-plate');
const elKoBanner = $('koBanner');
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elDock = $('dock');
const elStart = $('startOverlay'), elBreedRow = $('breedRow'), elRivalRow = $('rivalRow'), elStartBtn = $('startBtn');
const elResult = $('resultOverlay'), elResultBanner = $('resultBanner');
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elResultRivalImg = $('resultRivalImg'), elResultRivalText = $('resultRivalText');
const elStatMaxCombo = $('statMaxCombo'), elStatPerfect = $('statPerfect'), elStatHearts = $('statHearts');
const elNextBtn = $('nextBtn'), elAgainBtn = $('againBtn'), elTitleBtn = $('titleBtn');
const dockBtns = Array.from(document.querySelectorAll('.act-btn'));

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;
const TINT = {};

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
  mk('bg', 'assets/bg_alley_duel.webp');
  ['fx_burst', 'fx_claw', 'fx_paw'].forEach((k) => mk(k, `assets/${k}.webp`));
  BREEDS.forEach((b) => POSES.forEach((p) => mk(`cat_${b.id}_${p}`, `assets/cats/${b.id}_${p}.webp`)));
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

function tinted(key, color) {
  const ck = key + '|' + color;
  if (TINT[ck]) return TINT[ck];
  const im = IMG[key];
  if (!im || !im.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  TINT[ck] = c;
  return c;
}

// ---------------------------------------------------------------- view mapping
let vw = 390, vh = 844, dpr = 1;
const view = { s: 1, dx: 0, dy: 0, dw: 0, dh: 0 };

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

function metrics() {
  const s = sf();
  const p = imgToStage(PLAYER_HOME.x, PLAYER_HOME.y);
  const r = imgToStage(RIVAL_HOME.x, RIVAL_HOME.y);
  return { s, px: p.x, py: p.y, rx: r.x, ry: r.y, rcy: r.y - 82 * s, pcy: p.y - 74 * s };
}

// ---------------------------------------------------------------- audio (all synthesized)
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
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.16 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.045 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.16 });
    noise({ dur: 0.3, vol: 0.04, type: 'highpass', f0: 4200, q: 0.5 });
  },
  cue(type) {
    if (type === 'attack') {
      // low hiss / growl — red attack coming
      beep({ freq: 215, slide: 140, type: 'sawtooth', dur: 0.2, vol: 0.13 });
      beep({ freq: 108, slide: 86, type: 'square', dur: 0.18, vol: 0.05 });
      noise({ dur: 0.24, vol: 0.11, type: 'bandpass', f0: 2900, f1: 1300, q: 0.9 });
    } else if (type === 'opening') {
      // bright meow-chirp ping — opening!
      beep({ freq: 780, slide: 1180, type: 'triangle', dur: 0.11, vol: 0.16 });
      beep({ freq: 1180, slide: 860, type: 'triangle', t: 0.1, dur: 0.15, vol: 0.15 });
      beep({ freq: 1568, type: 'sine', dur: 0.13, vol: 0.07, t: 0.02 });
    } else {
      // rising zip — rush!
      beep({ freq: 380, slide: 1150, type: 'sawtooth', dur: 0.2, vol: 0.10 });
      noise({ dur: 0.22, vol: 0.09, type: 'bandpass', f0: 600, f1: 3400, q: 1.2 });
    }
  },
  feint() {
    [1250, 1568, 1320, 1760].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.065, dur: 0.1, vol: 0.12 }));
    noise({ t: 0.05, dur: 0.16, vol: 0.035, type: 'bandpass', f0: 3400, f1: 2400, q: 1.6 });
  },
  perfect() {
    [1318.5, 1568, 2093].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.035, dur: 0.36, vol: 0.14 }));
    beep({ freq: 1046.5, type: 'sine', dur: 0.45, vol: 0.07 });
    noise({ dur: 0.32, vol: 0.03, type: 'highpass', f0: 5600, q: 0.5 });
  },
  parry(perfect) {
    beep({ freq: 1568, type: 'triangle', dur: 0.22, vol: 0.17 });
    beep({ freq: 2093, type: 'triangle', dur: 0.16, vol: 0.09 });
    beep({ freq: 3136, type: 'sine', dur: 0.1, vol: 0.04 });
    noise({ dur: 0.09, vol: 0.12, type: 'highpass', f0: 5200, q: 0.7 });
    if (perfect) sfx.perfect();
  },
  punch(perfect) {
    noise({ dur: 0.13, vol: 0.17, type: 'lowpass', f0: 1500, f1: 300, q: 0.7 });
    beep({ freq: 185, slide: 70, type: 'sine', dur: 0.15, vol: 0.22 });
    noise({ t: 0.01, dur: 0.05, vol: 0.10, type: 'bandpass', f0: 3200, f1: 2000, q: 1.2 });
    if (perfect) sfx.perfect();
  },
  dodge(perfect) {
    noise({ dur: 0.2, vol: 0.11, type: 'bandpass', f0: 2200, f1: 320, q: 1.0 });
    beep({ freq: 620, slide: 980, type: 'sine', dur: 0.14, vol: 0.07 });
    if (perfect) sfx.perfect();
  },
  combo(n) {
    const i = Math.max(0, Math.min(PENTA.length - 1, (n - 1) % PENTA.length));
    const f = PENTA[i];
    beep({ freq: f, type: 'triangle', dur: 0.26, vol: 0.12 });
    beep({ freq: f * 2, type: 'sine', dur: 0.18, vol: 0.04 });
  },
  wrong() {
    beep({ freq: 250, slide: 90, type: 'sawtooth', dur: 0.24, vol: 0.19 });
    noise({ dur: 0.16, vol: 0.15, type: 'bandpass', f0: 1500, f1: 400, q: 0.9 });
  },
  swipe() { noise({ dur: 0.18, vol: 0.15, type: 'bandpass', f0: 420, f1: 2600, q: 1.1 }); },
  ko() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.07, dur: 0.42, vol: 0.15 }); beep({ freq: f * 2, type: 'sine', t: i * 0.07, dur: 0.26, vol: 0.05 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.52, dur: 0.8, vol: 0.14 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.52, dur: 0.8, vol: 0.10 });
    noise({ t: 0.52, dur: 0.6, vol: 0.045, type: 'highpass', f0: 4800, q: 0.4 });
  },
  defeat() {
    [392, 329.6, 261.6, 196].forEach((f, i) => beep({ freq: f, type: 'sawtooth', t: i * 0.13, dur: 0.3, vol: 0.11 }));
    noise({ t: 0.15, dur: 0.4, vol: 0.12, type: 'lowpass', f0: 600, f1: 160, q: 0.6 });
    beep({ freq: 98, slide: 55, type: 'sine', t: 0.15, dur: 0.5, vol: 0.16 });
  },
  blip() { beep({ freq: 520, type: 'sine', dur: 0.045, vol: 0.06 }); },
};

// ---------------------------------------------------------------- state
let state = 'title';       // title | countdown | play | result
let ready = false;
let breed = 'calico';
let stageIdx = 0;
let time = 0;              // animation clock (slow-mo aware; frozen during hitstop)
let lastTs = 0;

let hearts = 4, rivalHp = 0, rivalMaxHp = 0;
let combo = 0, maxCombo = 0, perfects = 0, hitsTaken = 0, successes = 0, moves = 0, moveIdx = 0;
let roundT = 0, gapT = 0, lastType = null;
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let camPunch = 0;
let countT = 0, countIdx = -1;

let tele = null;       // active telegraph
let ko = null;         // KO finishing-pounce sequence
let defeat = null;     // defeat sequence
let resultInfo = null;
let forcedNext = null; // QA hook

let particles = [], popups = [], impacts = [], ambient = [];
let edgeKey = '';

const P = { mode: 'idle', t: 0, dur: 0, hitFlash: 0, ghosts: [] };
const R = { mode: 'idle', t: 0, dur: 0, hitFlash: 0, ghosts: [] };

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function weightedPick(w) {
  let r = Math.random(), acc = 0;
  for (const k of SIGNAL_KEYS) { acc += w[k] || 0; if (r <= acc) return k; }
  return 'attack';
}

// ---------------------------------------------------------------- audio toggle
const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M17 9l5 6M22 9l-5 6" stroke="#b03a2b"/></svg>';
function applyMute() {
  elMute.innerHTML = muted ? ICON_OFF : ICON_ON;
  elMute.classList.toggle('off', muted);
  if (master && AC) master.gain.setTargetAtTime(muted ? 0 : 0.9, AC.currentTime, 0.02);
}
elMute.innerHTML = ICON_ON;
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); initAudio(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- UI builders (start screen)
function buildStartUI() {
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/cats/${b.id}_happy.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elRivalRow.innerHTML = '';
  STAGES.forEach((st, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rival' + (i === stageIdx ? ' sel' : '');
    btn.dataset.stage = String(i);
    btn.innerHTML = `<img src="assets/cats/${st.breed}_angry.webp" alt="${st.name}" draggable="false"><span class="rival-chip-txt"><b>${st.name}</b><i>${st.tag} · 체력 ${st.hp}</i></span>`;
    btn.addEventListener('click', () => selectStage(i));
    elRivalRow.appendChild(btn);
  });
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('duel_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
}
function selectStage(i) {
  if (i < 0 || i >= STAGES.length) return;
  stageIdx = i;
  elRivalRow.querySelectorAll('.rival').forEach((n) => n.classList.toggle('sel', Number(n.dataset.stage) === i));
  const st = STAGES[stageIdx];
  if (state === 'title') { rivalMaxHp = st.hp; rivalHp = st.hp; }
  updateHud();
}

// ---------------------------------------------------------------- HUD
function updateHud() {
  const st = STAGES[stageIdx];
  elStagePill.textContent = (stageIdx + 1) + '/' + STAGES.length;
  elRivalName.textContent = st.title;
  elRivalHpNum.textContent = String(rivalHp);
  elRivalBar.style.width = (rivalMaxHp ? (rivalHp / rivalMaxHp) * 100 : 0).toFixed(1) + '%';
  elRivalBar.classList.toggle('low', rivalHp > 0 && rivalHp <= rivalMaxHp * 0.34);
  heartEls.forEach((h, i) => h.classList.toggle('off', i >= hearts));
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 3);
}
function popCombo() {
  elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop');
}
function plateHurt() {
  elRivalPlate.classList.remove('hurt'); void elRivalPlate.offsetWidth; elRivalPlate.classList.add('hurt');
}
function heartBreak(idx) {
  const h = heartEls[idx];
  if (!h) return;
  h.classList.remove('break'); void h.offsetWidth; h.classList.add('break');
  elHeartsCard.classList.remove('shake'); void elHeartsCard.offsetWidth; elHeartsCard.classList.add('shake');
}
let edgeTimer = null, flashTimer = null, dmgTimer = null;
function damageFlash() {
  elDamage.classList.add('on');
  clearTimeout(dmgTimer);
  dmgTimer = setTimeout(() => elDamage.classList.remove('on'), 180);
}
function flashFx(strength) {
  elFlash.style.opacity = String(clamp(strength, 0, 1));
  elFlash.classList.add('on');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { elFlash.classList.remove('on'); elFlash.style.opacity = ''; }, 70);
}
function updateEdge() {
  let cls = '';
  if (state === 'play' && tele && !ko && !defeat) {
    if (tele.phase === 'open') {
      const p = tele.t / tele.window;
      cls = p >= PERFECT_AT ? 'sig-perfect' : SIGNALS[tele.type].edge;
    }
  }
  if (cls !== edgeKey) {
    edgeKey = cls;
    elEdge.className = 'fx-edge' + (cls ? ' ' + cls : '');
  }
}

// ---------------------------------------------------------------- FX spawning
const PAL = {
  gold: ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  red: ['#ff8a6e', '#e23b2e', '#ffd257', '#fff1d0'],
  purple: ['#c9b0ff', '#7b4bd6', '#e6dcff', '#a98af5'],
  blue: ['#cdeeff', '#9ed8ff', '#ffffff', '#7fc4f2'],
  cream: ['#fff8e2', '#ffe9b0', '#ffd66b', '#ffffff'],
  dust: ['#e8d7b0', '#cbb68a', '#fff3d6', '#b89a72'],
};
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind: kind === 'petal' ? 'petal' : kind,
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
function popup(text, x, y, opts = {}) {
  const size = opts.size ?? 26;
  const half = (text.length * size * 0.62) / 2;
  const cx = clamp(x, Math.min(half + 8, vw / 2), Math.max(vw - half - 8, vw / 2));
  popups.push({
    text, x: cx, y, t: 0, dur: opts.dur ?? 0.95,
    color: opts.color ?? '#fff8e2', stroke: opts.stroke ?? '#5a3311',
    size, vy: opts.vy ?? 58,
  });
}
function addImpact(key, x, y, opts = {}) {
  impacts.push({
    key, x, y, t: 0, dur: opts.dur ?? 0.42, size: opts.size ?? 140,
    rot: opts.rot ?? 0, vr: opts.vr ?? 0, alpha: opts.alpha ?? 1,
    delay: opts.delay ?? 0, sx: opts.sx ?? 1,
  });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }
function clearFX() {
  particles = []; popups = []; impacts = [];
  P.ghosts = []; R.ghosts = [];
  P.hitFlash = 0; R.hitFlash = 0;
  edgeKey = ''; elEdge.className = 'fx-edge';
  elDamage.classList.remove('on');
}

// ---------------------------------------------------------------- ambient life (motes + leaves + lantern glow)
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 9; i++) ambient.push(newMote(true));
  for (let i = 0; i < 5; i++) ambient.push(newLeaf(true));
}
function newMote(any) {
  return { type: 'mote', x: rand(0.05, 0.95), y: any ? rand(0.28, 0.85) : rand(0.58, 0.9), vx: rand(-0.02, 0.035), vy: rand(-0.03, -0.008), size: rand(2.0, 4.6), ph: rand(0, 6), sp: rand(1.2, 2.6) };
}
function newLeaf(any) {
  return { type: 'leaf', x: any ? rand(0, 1) : -0.06, y: any ? rand(0.1, 0.7) : rand(0.05, 0.3), vx: rand(0.02, 0.045), vy: rand(0.02, 0.04), rot: rand(0, 6), vr: rand(-1.4, 1.4), size: rand(4, 7), ph: rand(0, 6), color: pick(['#e2a23c', '#c8742c', '#d9a15a', '#b8692a']) };
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    if (a.type === 'mote') {
      a.x += a.vx * dt + Math.sin(time * a.sp + a.ph) * 0.01 * dt;
      a.y += a.vy * dt + Math.cos(time * a.sp * 0.8 + a.ph) * 0.008 * dt;
      if (a.y < 0.16 || a.x < -0.05 || a.x > 1.05) ambient[i] = newMote(false);
    } else {
      a.x += a.vx * dt + Math.sin(time * 1.4 + a.ph) * 0.012 * dt;
      a.y += a.vy * dt;
      a.rot += a.vr * dt;
      if (a.x > 1.08 || a.y > 1.03) ambient[i] = newLeaf(false);
    }
  }
}

// ---------------------------------------------------------------- game flow
function showTitle() {
  state = 'title';
  tele = null; ko = null; defeat = null; resultInfo = null; forcedNext = null;
  clearFX();
  P.mode = 'idle'; P.t = 0; R.mode = 'idle'; R.t = 0;
  hitstop = 0; shakeT = 0; camPunch = 0;
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elDock.classList.add('hidden');
  elKoBanner.classList.add('hidden');
  elStart.classList.remove('hidden');
  rivalMaxHp = STAGES[stageIdx].hp; rivalHp = rivalMaxHp;
}
function startCountdown() {
  initAudio(); resumeAudio();
  const st = STAGES[stageIdx];
  state = 'countdown';
  clearFX();
  P.mode = 'idle'; P.t = 0; R.mode = 'idle'; R.t = 0;
  hearts = 4; rivalMaxHp = st.hp; rivalHp = st.hp;
  combo = 0; maxCombo = 0; perfects = 0; hitsTaken = 0; successes = 0; moves = 0; moveIdx = 0; lastType = null;
  tele = null; ko = null; defeat = null; resultInfo = null; forcedNext = null;
  roundT = 0; gapT = 0.45; hitstop = 0; shakeT = 0; camPunch = 0;
  updateHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elKoBanner.classList.add('hidden');
  elDock.classList.remove('hidden');
  elHud.classList.remove('hidden');
  elCountOverlay.classList.remove('hidden');
  countT = 0; countIdx = -1;
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '승부!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    roundT = 0; gapT = 0.45;
  }
}

// ---------------------------------------------------------------- telegraph logic (청기백기)
function beginTelegraph() {
  const st = STAGES[stageIdx];
  let type, feint = false, win = 0;
  const force = forcedNext; forcedNext = null;
  if (force) {
    type = SIGNALS[force.type] ? force.type : 'attack';
    feint = !!force.feint;
    win = force.window || rand(st.win[0], st.win[1]);
  } else {
    type = weightedPick(st.weights);
    win = rand(st.win[0], st.win[1]);
    const hpFrac = rivalHp / rivalMaxHp;
    let fp = st.feint;
    if (stageIdx === 0) fp = hpFrac <= 0.5 ? st.feintFinale : 0;   // stage 1: lightly, only in the finale
    if (moveIdx === 0) fp = 0;                                        // first move is always honest
    feint = Math.random() < fp;
  }
  moveIdx++; lastType = type; moves++;
  if (feint) {
    const falseType = pick(SIGNAL_KEYS.filter((k) => k !== type));
    tele = { type: falseType, trueType: type, phase: 'flash', t: 0, flashDur: 0.42, window: Math.max(0.6, win * 0.92), feint: true, after: 0, result: null };
  } else {
    tele = { type, trueType: type, phase: 'open', t: 0, window: win, feint: false, after: 0, result: null };
    sfx.cue(type);
  }
}
function swapFeint() {
  const m = metrics(); const s = m.s;
  tele.type = tele.trueType;
  tele.phase = 'open';
  tele.t = 0;
  popup('페이크!', lerp(m.px, m.rx, 0.5), m.rcy - 44 * s, { color: '#e6dcff', stroke: '#371a78', size: 34 * s, dur: 0.85, vy: 42 });
  spawnParticles('spark', m.rx, m.rcy, 12, { colors: PAL.purple, sMin: 5, sMax: 10, up: 60, g: 140, dMax: 0.5 });
  sfx.feint();
  const tType = tele.type;
  setTimeout(() => { if (state === 'play' && tele && tele.phase === 'open' && tele.type === tType) sfx.cue(tType); }, 120);
}

function press(act) {
  if (state !== 'play' || ko || defeat) return;
  if (!tele || tele.phase === 'flash') { sfx.blip(); return; }
  if (tele.phase !== 'open') return;
  if (SIGNALS[tele.type].act !== act) { resolveMove('wrong'); return; }
  const p = tele.t / tele.window;
  resolveMove(p >= PERFECT_AT ? 'perfect' : 'good');
}

function resolveMove(outcome) {
  if (!tele || tele.phase === 'resolve') return;
  const m = metrics(); const s = m.s;
  const perfect = outcome === 'perfect';
  tele.phase = 'resolve'; tele.t = 0; tele.result = outcome;

  if (outcome === 'good' || outcome === 'perfect') {
    const type = tele.type;
    successes++; combo++; if (combo > maxCombo) maxCombo = combo; if (perfect) perfects++;
    rivalHp = Math.max(0, rivalHp - (perfect ? 2 : 1));
    updateHud(); popCombo(); plateHurt();
    hitstop = Math.max(hitstop, perfect ? 0.065 : 0.038);
    camPunch = Math.max(camPunch, perfect ? 1 : 0.35);
    flashFx(perfect ? 0.85 : 0.3);
    R.mode = 'recoil'; R.t = 0; R.dur = 0.34; R.hitFlash = 0.09;
    tele.after = perfect ? 0.5 : 0.42;

    if (type === 'attack') {
      P.mode = 'block'; P.t = 0; P.dur = 0.42;
      const fx = lerp(m.px, m.rx, 0.55), fy = m.rcy - 2 * s;
      addImpact('fx_burst', fx, fy, { size: (perfect ? 205 : 150) * s, dur: 0.44, rot: rand(-0.25, 0.25) });
      spawnParticles('spark', fx, fy, perfect ? 22 : 13, { colors: perfect ? PAL.gold.concat(PAL.blue) : PAL.blue, sMin: 5, sMax: 11, up: 60, g: 160, dMax: 0.6 });
      if (perfect) spawnParticles('spark', fx, fy, 12, { colors: PAL.gold, sMin: 6, sMax: 12, up: 95, g: 140, dMax: 0.7 });
      spawnParticles('puff', fx, fy, 8, { colors: PAL.cream, sMin: 6, sMax: 12, up: 30, g: 40, drag: 2.4, dMax: 0.45 });
      popup(perfect ? '퍼펙트!' : '철벽 막기!', m.rx, m.rcy - 46 * s, { color: perfect ? '#ffe066' : '#ffffff', stroke: perfect ? '#7a3a00' : '#3a1f10', size: (perfect ? 34 : 27) * s });
      sfx.parry(perfect);
      shakeIt(perfect ? 6.5 : 3.4, perfect ? 0.2 : 0.13);
    } else if (type === 'opening') {
      P.mode = 'punch'; P.t = 0; P.dur = perfect ? 0.52 : 0.46;
      const fx = m.rx - 6 * s, fy = m.rcy + 4 * s;
      if (perfect) addImpact('fx_burst', fx, fy, { size: 176 * s, dur: 0.46, rot: rand(-0.3, 0.3) });
      addImpact('fx_paw', fx, fy, { size: (perfect ? 148 : 120) * s, dur: 0.48, rot: rand(-0.25, 0.25), vr: rand(-0.6, 0.6) });
      spawnParticles('spark', fx, fy, perfect ? 24 : 13, { colors: perfect ? PAL.gold : PAL.cream, sMin: 5, sMax: 11, up: 70, g: 180, dMax: 0.6 });
      spawnParticles('petal', fx, fy, perfect ? 14 : 8, { colors: perfect ? PAL.gold.concat(PAL.red) : PAL.cream, sMin: 5, sMax: 9, up: 110, g: 220, dMax: 0.7 });
      popup(perfect ? '퍼펙트!' : '냥펀치!', m.rx, m.rcy - 46 * s, { color: perfect ? '#ffe066' : '#fff8e2', stroke: perfect ? '#7a3a00' : '#5a3311', size: (perfect ? 34 : 27) * s });
      sfx.punch(perfect);
      shakeIt(perfect ? 8 : 4.4, perfect ? 0.24 : 0.15);
    } else {
      P.mode = 'dodge'; P.t = 0; P.dur = 0.5;
      R.mode = 'whiff'; R.t = 0; R.dur = 0.62;
      tele.after = perfect ? 0.66 : 0.56;
      const fx = m.px + 14 * s, fy = m.pcy;
      if (perfect) addImpact('fx_burst', fx, fy + 4 * s, { size: 150 * s, dur: 0.36 });
      spawnParticles('spark', m.px, fy, perfect ? 18 : 10, { colors: PAL.purple, sMin: 5, sMax: 10, up: 40, g: 80, dMax: 0.5 });
      popup(perfect ? '퍼펙트 회피!' : '휘리릭!', m.px + 16 * s, m.pcy - 50 * s, { color: perfect ? '#ffe066' : '#e6dcff', stroke: perfect ? '#7a3a00' : '#371a78', size: (perfect ? 32 : 27) * s });
      sfx.dodge(perfect);
      shakeIt(perfect ? 4 : 2.2, 0.14);
    }
    sfx.combo(combo);
    if (combo === 3 || combo === 5 || combo === 8 || combo === 12) {
      popup(`${combo} 콤보!`, lerp(m.rx, m.px, 0.4), m.rcy - 96 * s, { color: '#ff8a1e', stroke: '#fff6d8', size: 28 * s, dur: 1.05, vy: 44 });
    }
    if (rivalHp <= 0) { startKO(); return; }
  } else {
    // wrong button or too late → claw swipe
    hearts = Math.max(0, hearts - 1); hitsTaken++; combo = 0;
    updateHud(); heartBreak(hearts);
    P.mode = 'hit'; P.t = 0; P.dur = 0.62; P.hitFlash = 0.09;
    R.mode = 'swipe'; R.t = 0; R.dur = 0.52;
    addImpact('fx_claw', m.px + 4 * s, m.pcy - 4 * s, { size: 195 * s, dur: 0.44, rot: rand(-0.32, 0.08) });
    spawnParticles('spark', m.px, m.pcy, 12, { colors: PAL.red, sMin: 5, sMax: 10, up: 60, g: 220, dMax: 0.55 });
    popup(outcome === 'late' ? '늦었다!' : '틀렸다!', m.px, m.pcy - 62 * s, { color: '#ff5347', stroke: '#fff3d6', size: 29 * s });
    sfx.swipe(); sfx.wrong();
    shakeIt(9.5, 0.32); camPunch = Math.max(camPunch, 0.2);
    damageFlash();
    tele.after = 1.0;   // generous recovery invulnerability
    if (hearts <= 0) startDefeat();
  }
}

function startKO() {
  ko = { t: 0, dur: 1.6, impactAt: 0.42, landed: false };
  tele.phase = 'resolve'; tele.after = 999;
  updateEdge();
}
function updateKO(dt) {
  ko.t += dt;
  if (!ko.landed && ko.t >= ko.impactAt) {
    ko.landed = true;
    const m = metrics(); const s = m.s;
    addImpact('fx_burst', m.rx, m.rcy - 4 * s, { size: 280 * s, dur: 0.62, rot: rand(-0.2, 0.2) });
    addImpact('fx_paw', m.rx - 4 * s, m.rcy + 6 * s, { size: 190 * s, dur: 0.62, rot: rand(-0.3, 0.3) });
    spawnParticles('spark', m.rx, m.rcy, 34, { colors: PAL.gold, sMin: 6, sMax: 14, up: 90, g: 200, dMax: 0.9 });
    spawnParticles('petal', m.rx, m.rcy, 22, { colors: PAL.gold.concat(PAL.red, PAL.cream), sMin: 5, sMax: 11, up: 130, g: 260, dMax: 1.0 });
    spawnParticles('puff', m.rx, m.rcy, 12, { colors: PAL.cream, sMin: 8, sMax: 18, up: 20, g: 20, drag: 2.4, dMax: 0.7 });
    shakeIt(13, 0.45); hitstop = Math.max(hitstop, 0.095); camPunch = 1; flashFx(0.95);
    R.hitFlash = 0.12;
    sfx.ko();
    elKoBanner.classList.remove('hidden');
  }
  if (ko.t >= ko.dur) showResult(true);
}
function startDefeat() {
  defeat = { t: 0, dur: 1.35 };
  tele.after = 999;
  sfx.defeat();
  updateEdge();
}
function updateDefeat(dt) {
  defeat.t += dt;
  if (defeat.t >= defeat.dur) showResult(false);
}

function computeRank(won) {
  if (!won) return { key: 'C', title: '아직 영역은 내 것 아님' };
  if (hitsTaken === 0) return { key: 'S', title: '무결점 골목 지배자' };
  if (hitsTaken <= 1) return { key: 'A', title: '노련한 영역 사수꾼' };
  return { key: 'B', title: '당당한 승리자' };
}
function showResult(won) {
  state = 'result';
  ko = null; defeat = null; tele = null;
  updateEdge();
  elDamage.classList.remove('on');
  elKoBanner.classList.add('hidden');
  elHud.classList.add('hidden');
  elDock.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  const st = STAGES[stageIdx];
  const rank = computeRank(won);
  resultInfo = { won, rank: rank.key, rankTitle: rank.title, stage: stageIdx, rival: st.name, rivalTitle: st.title, rivalHp, maxCombo, perfects, hearts, hitsTaken, moves, successes };
  P.mode = won ? 'happy' : 'idle'; P.t = 0; P.dur = 9999;
  R.mode = won ? 'idle' : 'gloat'; R.t = 0; R.dur = 9999;
  elResultBanner.textContent = won ? '승리! 영역 확보!' : '패배… 영역을 빼앗겼다';
  elResultBanner.classList.toggle('lose', !won);
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  elResultRivalImg.src = `assets/cats/${st.breed}_angry.webp`;
  elResultRivalText.textContent = won ? `${st.title} 격파!` : `${st.title}에게 패배…`;
  elResultRivalText.parentElement.className = 'rival-line ' + (won ? 'win' : 'lose');
  elStatMaxCombo.textContent = String(maxCombo);
  elStatPerfect.textContent = String(perfects);
  elStatHearts.innerHTML = hearts + '<small> / 4</small>';
  const hasNext = won && stageIdx < STAGES.length - 1;
  elNextBtn.classList.toggle('hidden', !hasNext);
  elAgainBtn.classList.toggle('secondary', hasNext);
  elAgainBtn.textContent = hasNext ? '↻ 다시 도전' : (won ? '↻ 한 번 더' : '↻ 다시 도전');
  elResult.classList.remove('hidden');
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  if (ko) { updateKO(dt); return; }
  if (defeat) { updateDefeat(dt); return; }
  roundT += dt;
  if (tele) {
    tele.t += dt;
    if (tele.phase === 'flash') {
      if (tele.t >= tele.flashDur) swapFeint();
    } else if (tele.phase === 'open') {
      if (tele.t >= tele.window) resolveMove('late');
    } else if (tele.phase === 'resolve') {
      tele.after -= dt;
      if (tele.after <= 0) {
        tele = null;
        const st = STAGES[stageIdx];
        gapT = rand(st.gap[0], st.gap[1]);
      }
    }
  } else {
    gapT -= dt;
    if (gapT <= 0) beginTelegraph();
  }
  updateEdge();
}

function updateFX(dt, rdt) {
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
  for (const im of impacts) im.t += dt;
  impacts = impacts.filter((im) => im.t < im.dur + im.delay);
  // actor timers
  if (P.mode !== 'idle') {
    P.t += dt;
    if (P.mode !== 'happy' && P.mode !== 'defeat' && P.t >= P.dur) { P.mode = 'idle'; P.t = 0; P.ghosts = []; }
  }
  if (R.mode !== 'idle') {
    R.t += dt;
    if (R.mode !== 'gloat' && R.t >= R.dur) { R.mode = 'idle'; R.t = 0; R.ghosts = []; }
  }
  if (P.hitFlash > 0) P.hitFlash = Math.max(0, P.hitFlash - rdt);
  if (R.hitFlash > 0) R.hitFlash = Math.max(0, R.hitFlash - rdt);
  if (shakeT > 0) { shakeT -= rdt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  if (camPunch > 0) camPunch = Math.max(0, camPunch - rdt / 0.26);
  updateAmbient(dt);
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, view.dx, view.dy, view.dw, view.dh);
  }
}
function fitSprite(img, cx, cy, boxW, boxH, o = {}) {
  if (!img) return;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const k = Math.min(boxW / iw, boxH / ih);
  const w = iw * k, h = ih * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip || 1) * (o.sx || 1), o.sy || 1);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawActor(key, cx, cy, w, h, o = {}) {
  fitSprite(IMG[key], cx, cy, w, h, o);
  if (o.flash && o.flash > 0) {
    const t = tinted(key, '#ffffff');
    if (t) fitSprite(t, cx, cy, w, h, { flip: o.flip, sx: o.sx, sy: o.sy, rot: o.rot, alpha: clamp(o.flash / 0.09, 0, 1) * 0.82 * (o.alpha != null ? o.alpha : 1) });
  }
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
function drawShadow(cx, cy, w, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.27);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.5);
  g.addColorStop(0, `rgba(38,22,10,${alpha})`);
  g.addColorStop(0.55, `rgba(38,22,10,${alpha * 0.55})`);
  g.addColorStop(1, 'rgba(38,22,10,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawLanternGlow() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  LANTERNS.forEach((L, i) => {
    const p = imgToStage(L.x, L.y);
    const rad = L.r * view.dw * (1.06 + 0.05 * Math.sin(time * 2.2 + i * 1.7));
    const a = 0.17 + 0.045 * Math.sin(time * 3.1 + i * 2.3);
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
    g.addColorStop(0, `rgba(255,208,124,${(a * 1.9).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(255,170,70,${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function drawAmbient() {
  for (const a of ambient) {
    const p = imgToStage(a.x, a.y);
    if (a.type === 'mote') {
      const k = clamp(0.45 + 0.4 * Math.sin(time * a.sp * 2 + a.ph), 0.1, 0.9);
      ctx.save();
      ctx.globalAlpha = k;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, a.size * 3.2);
      g.addColorStop(0, 'rgba(255,244,200,.95)');
      g.addColorStop(0.4, 'rgba(255,210,120,.45)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, a.size * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(a.rot);
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(0, 0, a.size * 1.25, a.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,45,15,.55)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-a.size * 1.1, 0); ctx.lineTo(a.size * 1.1, 0); ctx.stroke();
      ctx.restore();
    }
  }
}

function drawTelegraph(m) {
  if (!tele || state !== 'play' || ko || defeat) return;
  const s = m.s, cx = m.rx, cy = m.rcy;
  const sig = SIGNALS[tele.type];
  const Rr = 78 * s;
  const flash = tele.phase === 'flash';
  const inResolve = tele.phase === 'resolve';
  let p = 0;
  if (tele.phase === 'open') p = clamp(tele.t / tele.window, 0, 1);
  const hot = tele.phase === 'open' && p >= PERFECT_AT;
  const fade = inResolve ? clamp(1 - tele.t / 0.16, 0, 1) : 1;
  if (fade <= 0) return;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const hi = hot ? sig.hi : sig.color;

  if (flash) {
    // fuzzed glitchy false ring (no timing ring yet)
    ctx.strokeStyle = sig.color;
    ctx.shadowColor = sig.color; ctx.shadowBlur = 14 * s;
    ctx.lineWidth = 5 * s;
    ctx.setLineDash([10 * s, 13 * s]);
    ctx.lineDashOffset = -time * 70;
    ctx.beginPath(); ctx.arc(cx + Math.sin(time * 70) * 2 * s, cy, Rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    return;
  }

  // ---- fixed shape ring (color + shape + word) ----
  ctx.shadowColor = hi; ctx.shadowBlur = 16 * s;
  if (tele.type === 'attack') {
    // red spiky star ring
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.5);
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const spike = (i % 2 === 0) ? Rr + (11 + 3 * Math.sin(time * 20)) * s : Rr;
      const x = Math.cos(a) * spike, y = Math.sin(a) * spike;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineWidth = 5.5 * s; ctx.strokeStyle = hi; ctx.stroke();
    ctx.restore();
  } else if (tele.type === 'opening') {
    // yellow dashed ring + orbiting 4-point stars
    ctx.save();
    ctx.lineWidth = 6 * s; ctx.strokeStyle = hi;
    ctx.setLineDash([15 * s, 11 * s]); ctx.lineDashOffset = -time * 46;
    ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const a = time * 1.7 + i * (Math.PI * 2 / 5);
      drawStar(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, 9.5 * s, hi, 0.95);
    }
  } else {
    // purple chevron speed ring
    ctx.save();
    ctx.lineWidth = 3.2 * s; ctx.strokeStyle = sig.color;
    ctx.beginPath(); ctx.arc(cx, cy, Rr + 13 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + time * 0.9;
      const rr = Rr + 4 * s - ((time * 36) % (14 * s));
      ctx.save(); ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.rotate(a + Math.PI);
      ctx.beginPath();
      ctx.moveTo(-6 * s, -7 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(-6 * s, 7 * s);
      ctx.strokeStyle = hi; ctx.lineWidth = 4.2 * s; ctx.stroke();
      ctx.restore();
    }
  }

  // ---- shrinking timing ring ----
  if (tele.phase === 'open') {
    const rr = lerp(Rr + 32 * s, Rr, p);
    ctx.save();
    if (hot) {
      ctx.shadowColor = '#fff3a8'; ctx.shadowBlur = 26 * s;
      ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 9 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 4.5 * s;
      ctx.globalAlpha = fade * (0.7 + 0.3 * Math.sin(time * 30));
      ctx.beginPath(); ctx.arc(cx, cy, rr + 7 * s, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.shadowColor = sig.hi; ctx.shadowBlur = 18 * s;
      ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = sig.hi; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr + 5 * s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBadge(m) {
  if (!tele || state !== 'play' || ko || defeat) return;
  if (tele.phase === 'resolve') return;
  const s = m.s, sig = SIGNALS[tele.type];
  const flash = tele.phase === 'flash';
  const p = tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0;
  const hot = tele.phase === 'open' && p >= PERFECT_AT;
  const mainTxt = flash ? sig.label + ' ?' : sig.label;
  const mainSize = Math.round(25.5 * s);
  ctx.save();
  ctx.font = `900 ${mainSize}px ${FONT}`;
  const tw = ctx.measureText(mainTxt).width;
  const bw = tw + 28 * s, bh = 38 * s;
  const cx = clamp(m.rx, bw / 2 + 6, vw - bw / 2 - 6);
  const cy = m.ry - 160 * s - 48 * s;
  const pop = easeOutBack(clamp(tele.t / 0.2, 0, 1));
  const sc = (0.55 + 0.45 * pop) * (hot ? 1 + 0.05 * Math.sin(time * 30) : 1);
  const jx = flash ? Math.sin(time * 70) * 2.5 * s : 0;

  ctx.translate(cx + jx, cy);
  ctx.scale(sc, sc);
  ctx.globalAlpha = flash ? 0.82 + 0.14 * Math.sin(time * 40) : 1;
  ctx.lineJoin = 'round';

  // main pill
  const rr = 15 * s;
  ctx.save();
  ctx.shadowColor = hot ? '#ffe066' : 'rgba(40,20,8,.45)';
  ctx.shadowBlur = hot ? 22 * s : 10 * s;
  ctx.shadowOffsetY = hot ? 0 : 3 * s;
  ctx.fillStyle = sig.color;
  ctx.beginPath();
  roundRect(-bw / 2, -bh / 2, bw, bh, rr);
  ctx.fill();
  ctx.restore();
  // inner highlight + border
  ctx.lineWidth = 3 * s; ctx.strokeStyle = hot ? '#fffbe6' : '#fff3d9';
  ctx.beginPath(); roundRect(-bw / 2, -bh / 2, bw, bh, rr); ctx.stroke();

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 5.5 * s; ctx.strokeStyle = sig.dark;
  ctx.strokeText(mainTxt, 0, 1 * s);
  ctx.fillStyle = '#fff8e2';
  ctx.fillText(mainTxt, 0, 1 * s);

  // sub pill (action cue) — color-blind friendly word cue (hidden during feint flash)
  if (!flash) {
    const subSize = Math.round(13.5 * s);
    ctx.font = `900 ${subSize}px ${FONT}`;
    const sw = ctx.measureText(sig.actLabel).width + 20 * s, sh = 24 * s;
    const sy = bh / 2 + 15 * s;
    ctx.fillStyle = 'rgba(255,248,232,.96)';
    ctx.strokeStyle = sig.color; ctx.lineWidth = 2 * s;
    ctx.beginPath(); roundRect(-sw / 2, sy - sh / 2, sw, sh, sh / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sig.dark;
    ctx.fillText(sig.actLabel, 0, sy + 0.5 * s);
  }

  // '지금!' chip in the perfect zone
  if (hot) {
    const k = 1 + 0.08 * Math.sin(time * 34);
    const cy2 = -bh / 2 - 17 * s;
    ctx.save();
    ctx.translate(0, cy2); ctx.scale(k, k);
    ctx.font = `900 ${Math.round(16 * s)}px ${FONT}`;
    const gw = ctx.measureText('지금!').width + 22 * s, gh = 25 * s;
    ctx.fillStyle = '#ffd83d';
    ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 2.5 * s;
    ctx.shadowColor = 'rgba(255,210,60,.95)'; ctx.shadowBlur = 14 * s;
    ctx.beginPath(); roundRect(-gw / 2, -gh / 2, gw, gh, gh / 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7a3200';
    ctx.fillText('지금!', 0, 1 * s);
    ctx.restore();
  }
  ctx.restore();
}
function roundRect(x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlayer(m) {
  const s = m.s, px = m.px, feet = m.py;
  const base = `cat_${breed}_`;
  const cy0 = feet - 74 * s;

  // KO finishing pounce
  if (ko && state === 'play') {
    if (ko.t < ko.impactAt) {
      const q = clamp(ko.t / ko.impactAt, 0, 1);
      const e = easeOutCubic(q);
      const tx = m.rx - 28 * s, ty = m.rcy + 2 * s;
      const x = lerp(px, tx, e);
      const y = lerp(cy0, ty, e) - Math.sin(Math.PI * q) * 22 * s;
      P.ghosts.push({ x, y, a: 0.4 }); if (P.ghosts.length > 5) P.ghosts.shift();
      for (const g of P.ghosts) { g.a *= 0.75; fitSprite(IMG[base + 'jump'], g.x - 18 * s, g.y, 178 * s, 120 * s, { flip: -1, alpha: g.a * 0.55 }); }
      const stretch = 1 + 0.16 * Math.sin(Math.PI * q);
      drawActor(base + 'jump', x, y, 188 * s * stretch, 126 * s / Math.sqrt(stretch), { flip: -1, rot: 0.1 - 0.16 * e });
    } else {
      const bob = Math.abs(Math.sin(time * 5.5)) * 9 * s;
      drawActor(base + 'happy', lerp(px, m.rx - 70 * s, 0.9), cy0 + 4 * s - bob, 112 * s, 142 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    }
    return;
  }
  // defeat slump
  if (defeat) {
    if (defeat.t < 0.3) {
      const k = defeat.t / 0.3;
      const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
      drawActor(base + 'angry', px + sh + 8 * s * (1 - k), cy0, 150 * s, 152 * s, { flip: -1, rot: Math.sin(time * 54) * (1 - k) * 0.08, flash: P.hitFlash });
    } else {
      const sh = Math.sin(time * 38) * 0.8 * s;
      drawActor(base + 'angry', px + sh, cy0 + 8 * s, 146 * s, 140 * s, { flip: -1, rot: 0.13, sy: 0.94, alpha: 0.92 });
    }
    return;
  }

  if (P.mode === 'punch' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const tx = m.rx - 32 * s, ty = m.rcy + 4 * s;
    let q;
    if (k < 0.34) q = easeOutCubic(k / 0.34);
    else if (k < 0.56) q = 1;
    else q = 1 - easeInOutCubic((k - 0.56) / 0.44);
    const x = lerp(px, tx, q);
    const y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 14 * s;
    P.ghosts.push({ x, y, a: 0.36 }); if (P.ghosts.length > 4) P.ghosts.shift();
    for (const g of P.ghosts) { g.a *= 0.72; fitSprite(IMG[base + 'jump'], g.x - 16 * s, g.y, 170 * s, 114 * s, { flip: -1, alpha: g.a * 0.5 }); }
    const stretch = 1 + (k < 0.34 ? 0.12 * Math.sin((k / 0.34) * Math.PI) : 0);
    const dir = k < 0.34 ? 1 : k < 0.56 ? 0 : -1;
    drawActor(base + 'jump', x, y, 176 * s * stretch, 122 * s / Math.sqrt(stretch), { flip: -1, rot: dir * 0.06 + Math.sin(time * 40) * 0.02 });
    return;
  }
  if (P.mode === 'block' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const q = Math.sin(Math.min(1, k * 1.6) * Math.PI);
    drawActor(base + 'hunt', px - 5 * s * q, cy0 + 2 * s * q, 160 * s, 144 * s, { sy: 1 - 0.05 * q, sx: 1 + 0.03 * q, rot: -0.03 * q });
    return;
  }
  if (P.mode === 'dodge' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const q = Math.sin(Math.PI * k);
    const x = px - 52 * s * easeOutCubic(q);
    P.ghosts.push({ x, y: cy0, a: 0.26 }); if (P.ghosts.length > 3) P.ghosts.shift();
    for (const g of P.ghosts) { g.a *= 0.7; fitSprite(IMG[base + 'hunt'], g.x + 6 * s, g.y, 160 * s, 144 * s, { alpha: g.a * 0.4 }); }
    drawActor(base + 'hunt', x, cy0 - 6 * s * q, 160 * s, 144 * s, { rot: -0.18 * q, sy: 1 + 0.04 * q });
    return;
  }
  if (P.mode === 'hit' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
    drawActor(base + 'angry', px + sh + 8 * s * (1 - k), cy0, 150 * s, 152 * s, { flip: -1, rot: Math.sin(time * 54) * (1 - k) * 0.08, flash: P.hitFlash });
    return;
  }
  if (P.mode === 'happy') {
    const bob = Math.abs(Math.sin(time * 5)) * 8 * s;
    drawActor(base + 'happy', px, cy0 + 8 * s - bob, 106 * s, 136 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    return;
  }
  // idle crouched hunter facing right
  const breathe = Math.sin(time * 2.4) * 0.022 + 1;
  drawActor(base + 'hunt', px, cy0, 162 * s, 146 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.2) * 0.012 });
}

function drawRival(m) {
  const s = m.s, rx = m.rx, feet = m.ry;
  const rbreed = STAGES[stageIdx].breed;
  const base = `cat_${rbreed}_`;
  const cy0 = feet - 80 * s;

  // KO knock-back
  if (ko && state === 'play' && ko.t >= ko.impactAt) {
    const e = easeOutCubic(clamp((ko.t - ko.impactAt) / 0.55, 0, 1));
    drawActor(base + 'angry', rx + 72 * s * e, cy0 - 26 * s * e + 16 * s * e * e, 144 * s, 160 * s, { rot: 0.85 * e, alpha: 1 - 0.7 * e, flash: R.hitFlash });
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + i * 2.094;
      drawStar(rx + 42 * s * e + Math.cos(a) * 26 * s, cy0 - 84 * s * e + Math.sin(a) * 8 * s, 8 * s, '#ffe066', 0.95);
    }
    return;
  }
  // defeat: rival gloats after the swipe
  if (defeat && defeat.t >= 0.45) {
    const bob = Math.abs(Math.sin(time * 5)) * 7 * s;
    drawActor(base + 'happy', rx, cy0 + 6 * s - bob, 106 * s, 136 * s, {});
    return;
  }
  if (R.mode === 'recoil' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    const e = Math.sin(Math.PI * Math.min(1, k * 1.25));
    drawActor(base + 'angry', rx + 28 * s * e, cy0 - 4 * s * e, 144 * s, 160 * s, { rot: 0.16 * e + Math.sin(time * 50) * 0.03 * (1 - k), sx: 1 - 0.05 * e, flash: R.hitFlash });
    return;
  }
  if (R.mode === 'swipe' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    let q;
    if (k < 0.38) q = easeOutCubic(k / 0.38);
    else if (k < 0.55) q = 1;
    else q = 1 - easeInOutCubic((k - 0.55) / 0.45);
    const tx = m.px + 96 * s, ty = feet - 76 * s;
    const x = lerp(rx, tx, q), y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 12 * s;
    drawActor(base + 'jump', x, y, 166 * s, 110 * s, { rot: (k < 0.5 ? 1 : -1) * 0.08 * (1 - Math.abs(k - 0.5) * 2) });
    return;
  }
  if (R.mode === 'whiff' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    let q;
    if (k < 0.32) q = easeOutCubic(k / 0.32);
    else if (k < 0.62) q = 1;
    else q = 1 - easeInOutCubic((k - 0.62) / 0.38);
    const tx = m.px + 82 * s, ty = feet - 80 * s;
    const x = lerp(rx, tx, q), y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 16 * s;
    const wob = (k > 0.32 && k < 0.62) ? 0.22 : 0.04;
    drawActor(base + 'jump', x, y, 166 * s, 110 * s, { rot: wob + Math.sin(time * 50) * 0.02 });
    return;
  }
  if (R.mode === 'gloat') {
    const bob = Math.abs(Math.sin(time * 5)) * 7 * s;
    drawActor(base + 'happy', rx, cy0 + 6 * s - bob, 106 * s, 136 * s, {});
    return;
  }

  // telegraph postures
  if (state === 'play' && tele && (tele.phase === 'flash' || tele.phase === 'open')) {
    const sig = tele.type;
    const p = tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0;
    const hot = tele.phase === 'open' && p >= PERFECT_AT;
    const jx = tele.phase === 'flash' ? Math.sin(time * 70) * 2.2 * s : 0;
    if (sig === 'attack') {
      const pull = 11 * s + (hot ? Math.sin(time * 46) * 3 * s : 0);
      drawActor(base + 'angry', rx + pull + jx, cy0 - 4 * s, 148 * s, 160 * s, { rot: 0.07 + (hot ? Math.sin(time * 40) * 0.02 : 0), sy: 1 + Math.sin(time * 9) * 0.02 });
      return;
    }
    if (sig === 'opening') {
      const bob = Math.abs(Math.sin(time * 7)) * 10 * s;
      drawActor(base + 'happy', rx - 4 * s + jx, cy0 + 4 * s - bob, 106 * s, 136 * s, { rot: Math.sin(time * 6) * 0.09 });
      return;
    }
    const vib = Math.sin(time * 54) * (hot ? 3.2 : 1.8) * s;
    drawActor(base + 'jump', rx + 10 * s + vib + jx, cy0 + 12 * s, 174 * s, 114 * s, { rot: 0.06 });
    return;
  }
  // idle angry beast (faces left toward the player)
  const breathe = Math.sin(time * 2.2 + 1) * 0.02 + 1;
  drawActor(base + 'angry', rx, cy0, 144 * s, 160 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.1) * 0.012 });
}

function drawShieldArc(m) {
  if (state !== 'play' || ko || defeat) return;
  if (!(P.mode === 'block' && P.t < P.dur)) return;
  const k = clamp(P.t / P.dur, 0, 1);
  const s = m.s;
  const cxx = m.px + 12 * s, cyy = m.pcy - 2 * s;
  ctx.save();
  ctx.globalAlpha = clamp(1 - k * 1.05, 0, 1) * 0.95;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#9ed8ff'; ctx.shadowBlur = 18 * s;
  ctx.strokeStyle = '#cdeeff'; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.arc(cxx, cyy, (56 + k * 14) * s, -0.85, 0.85); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(cxx, cyy, (56 + k * 14) * s, -0.8, 0.8); ctx.stroke();
  ctx.restore();
}

function drawImpacts() {
  for (const im of impacts) {
    if (im.t < im.delay) continue;
    const tt = im.t - im.delay;
    const k = clamp(tt / im.dur, 0, 1);
    const sc = k < 0.24 ? easeOutBack(k / 0.24) : 1;
    const alpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    fitSprite(IMG[im.key], im.x, im.y, im.size * sc * im.sx, im.size * sc * im.sx, { rot: im.rot + im.vr * tt, alpha: clamp(alpha, 0, 1) * im.alpha });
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
      ctx.globalAlpha = a * 0.7;
      ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.round) {
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'petal' || p.kind === 'leaf') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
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
    ctx.font = `900 ${p.size}px ${FONT}`;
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
  const m = metrics();
  ctx.save();
  ctx.translate(ox, oy);
  if (camPunch > 0) {
    const k = camPunch * camPunch;
    const cx = (m.px + m.rx) / 2, cy = m.rcy + 16 * m.s;
    const z = 1 + 0.075 * k;
    ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  }
  drawBg();
  drawLanternGlow();
  drawAmbient();
  drawShadow(m.px, m.py - 2 * m.s, 146 * m.s, 0.30);
  drawShadow(m.rx, m.ry - 2 * m.s, 136 * m.s, 0.30);
  drawTelegraph(m);
  drawRival(m);
  drawPlayer(m);
  drawShieldArc(m);
  drawImpacts();
  drawParticles();
  drawBadge(m);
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
    hitstop -= dt;   // frozen frame for impact punch (real-time decay)
    render();
    return;
  }
  let gdt = dt;
  if (state === 'play' && ko && ko.t < ko.impactAt) gdt = dt * 0.4;   // slow-mo finish pounce
  time += gdt;
  if (state === 'countdown') updateCountdown(dt);
  else if (state === 'play') updatePlay(gdt);
  updateFX(gdt, dt);
  render();
}

// ---------------------------------------------------------------- input
function onDockDown(ev) {
  ev.preventDefault();
  ev.stopPropagation();
  const btn = ev.currentTarget;
  const act = btn.dataset.act;
  initAudio(); resumeAudio();
  press(act);
  btn.classList.add('down');
  setTimeout(() => btn.classList.remove('down'), 110);
}
dockBtns.forEach((btn) => {
  btn.addEventListener('pointerdown', onDockDown, { passive: false });
  btn.addEventListener('click', (e) => e.preventDefault());
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
});
canvas.addEventListener('pointerdown', (ev) => { ev.preventDefault(); initAudio(); resumeAudio(); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('keydown', (ev) => {
  if (state !== 'play' || ko || defeat) return;
  const k = ev.key.toLowerCase();
  let act = null;
  if (k === '1' || k === 'a') act = 'block';
  else if (k === '2' || k === 's') act = 'punch';
  else if (k === '3' || k === 'd') act = 'dodge';
  if (act) { initAudio(); resumeAudio(); press(act); }
});

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready) return; initAudio(); resumeAudio(); startCountdown(); });
  elAgainBtn.addEventListener('click', () => { initAudio(); resumeAudio(); startCountdown(); });
  elNextBtn.addEventListener('click', () => {
    initAudio(); resumeAudio();
    if (stageIdx < STAGES.length - 1) { selectStage(stageIdx + 1); startCountdown(); }
  });
  elTitleBtn.addEventListener('click', () => { showTitle(); });
}

// ---------------------------------------------------------------- boot
function onAssetsReady() {
  ready = true;
  buildStartUI();
  resize();
  makeAmbient();
  showTitle();
  updateHud();
}
function boot() {
  try { const b = localStorage.getItem('duel_breed'); if (b && BREEDS.some((x) => x.id === b)) breed = b; } catch (e) {}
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

// QA / debug hook (read-only snapshot + QA helpers)
window.__duel = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get stage() { return stageIdx; },
  get stageName() { return STAGES[stageIdx].name; },
  get stageTitle() { return STAGES[stageIdx].title; },
  get breed() { return breed; },
  get rivalHp() { return rivalHp; },
  get rivalMaxHp() { return rivalMaxHp; },
  get hearts() { return hearts; },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get perfects() { return perfects; },
  get hitsTaken() { return hitsTaken; },
  get muted() { return muted; },
  get ko() { return ko ? { t: ko.t, landed: ko.landed } : null; },
  get defeat() { return defeat ? { t: defeat.t } : null; },
  get lastResult() { return resultInfo ? Object.assign({}, resultInfo) : null; },
  get tele() {
    if (!tele) return null;
    return {
      type: tele.type, trueType: tele.trueType, phase: tele.phase, t: tele.t, window: tele.window,
      flashDur: tele.flashDur, progress: tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0,
      feint: tele.feint, result: tele.result, after: tele.after,
    };
  },
  get fxCounts() { return { particles: particles.length, popups: popups.length, impacts: impacts.length }; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get imageStats() { const out = {}; Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; }); return out; },
  start() { startCountdown(); },
  pickStage(i) { selectStage(i); },
  pickBreed(id) { if (BREEDS.some((b) => b.id === id)) selectBreed(id); },
  forceNext(o) { forcedNext = o ? Object.assign({}, o) : null; },
  press(act) { press(act); },
  title() { showTitle(); },
};

boot();
})();
