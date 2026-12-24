/* 생선가게 몰래 서리 — standalone vertical-slice prototype (길냥이 메이커) */
(() => {
'use strict';

// ============================================================ constants
const DW = 390;                      // design width (fixed); design height H = 390 * cssH / cssW
const FONT = "'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const TOTAL_TIME = 45;
const MAX_HEARTS = 3;
const SPEED = 30;                    // % per second while holding
const RING_PERIOD = 0.95;            // grab timing ring cycle (s)
const RING_SWEET = 0.55;             // u in [0,1) at which the ring matches the target
const RING_R0 = 84, RING_R1 = 10;
const ringRadius = (u) => RING_R0 - (RING_R0 - RING_R1) * u;
const RING_TARGET_R = ringRadius(RING_SWEET);
const SWITCH_DUR = 0.16;             // owner pose flip duration

const ROUNDS = [
  { key: 'aji',      name: '전갱이',    label: '1번째 · 전갱이!',    safe: [1.9, 2.3],  warn: [0.62, 0.75], look: [1.00, 1.15], ret: 0.34, fake: 0.10, dbl: 0.00 },
  { key: 'mackerel', name: '고등어',    label: '2번째 · 고등어!',    safe: [1.6, 2.1],  warn: [0.52, 0.64], look: [1.05, 1.25], ret: 0.32, fake: 0.30, dbl: 0.18 },
  { key: 'bream',    name: '특대 도미', label: '3번째 · 특대 도미!', safe: [1.35, 1.8], warn: [0.46, 0.58], look: [1.10, 1.35], ret: 0.30, fake: 0.40, dbl: 0.30 },
];

const FISH = [
  { key: 'aji',      name: '전갱이',    len: 64, cTop: '#3f6483', cMid: '#93b6c8', cBelly: '#f2f6f1', cStripe: '#3c6d63', cFin: '#6b8ea3', line: '#f0cf62', bars: 7, barH: 0.10 },
  { key: 'mackerel', name: '고등어',    len: 82, cTop: '#2a4f6e', cMid: '#7ea7c0', cBelly: '#f5f5ec', cStripe: '#1d3a52', cFin: '#4f7a96', line: '#9fd0e2', bars: 10, barH: 0.155 },
  { key: 'bream',    name: '특대 도미', len: 96, cTop: '#cf4f58', cMid: '#ee9791', cBelly: '#fbe7d9', cStripe: '#c0454e', cFin: '#e0746e', line: '#ffe3b0', bars: 0, barH: 0 },
];

const RANKS = {
  S: { seal: 'S', title: '전설의 골목 도둑냥!', sub: '들킨 적도, 망설임도 없었다' },
  A: { seal: 'A', title: '날쌘 생선 도둑!', sub: '발끝까지 프로의 솜씨' },
  B: { seal: 'B', title: '배부른 서리 성공', sub: '생선 세 마리, 냠냠!' },
  C: { seal: 'C', title: '들켰지만 도망 성공!', sub: '오늘은 여기까지, 내일 또 보자' },
  F: { seal: 'F', title: '💦 빈손으로 쫓겨남', sub: '다음엔 꼭! 숨을 죽이고 노려보자' },
};
const RANK_ORDER = { S: 5, A: 4, B: 3, C: 2, F: 1 };

const CAT_POSES = {
  curious: { img: 'curious', w: 64,  h: 112, baseFlip: 1 },
  hunt:    { img: 'hunt',    w: 112, h: 104, baseFlip: 1 },
  guard:   { img: 'guard',   w: 126, h: 55,  baseFlip: -1 },
  jump:    { img: 'jump',    w: 128, h: 71,  baseFlip: 1 },
  angry:   { img: 'angry',   w: 108, h: 101, baseFlip: 1 },
  sulk:    { img: 'sulk',    w: 90,  h: 106, baseFlip: 1 },
  happy:   { img: 'happy',   w: 58,  h: 110, baseFlip: 1 },
};
const CAT_KEYS = ['curious', 'hunt', 'guard', 'jump', 'angry', 'sulk', 'happy'];

// ============================================================ dom
const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');
const elTitle = $('titleOverlay');
const elHud = $('hud');
const elHearts = $('hearts');
const elFishSlots = $('fishSlots');
const elTimeVal = $('timeVal');
const elTimeBar = $('timeBar');
const elTimerBox = elTimeVal.closest('.timer');
const elMute = $('muteBtn');
const elProgWrap = $('progWrap');
const elProgFill = $('progFill');
const elProgKnob = $('progKnob');
const elProgPct = $('progPct');
const elBubble = $('ownerBubble');
const elBanner = $('banner');
const elBannerMain = $('bannerMain');
const elBannerSub = $('bannerSub');
const elGrabTag = $('grabTag');
const elTip = $('tip');
const elFlash = $('fxFlash');
const elResult = $('resultOverlay');
const elRankBadge = $('rankBadge');
const elRankTitle = $('rankTitle');
const elRankSub = $('rankSub');
const elResultFish = $('resultFish');
const elStatStolen = $('statStolen');
const elStatCaught = $('statCaught');
const elStatTime = $('statTime');
const elStatPerfect = $('statPerfect');
const elBestLine = $('bestLine');
const elAgainBtn = $('againBtn');
const elShareBtn = $('shareBtn');
const elTitleBtn = $('titleBtn');

// ============================================================ rng
let rngState = 0x9e3779b9;
function rnd() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function seedRng(v) { rngState = (v >>> 0) || 1; for (let i = 0; i < 6; i++) rnd(); }
const randRange = (a, b) => a + (b - a) * rnd();
const randRangeF = (a, b) => a + (b - a) * Math.random();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const easeOut = (u) => 1 - Math.pow(1 - u, 3);
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// ============================================================ state
let W = 390, H = 844, k = 1, cssW = 390, cssH = 844;
let layerBack = null, layerFront = null;

const L = { owner: { x: 0, y: 0 }, fish: [], way: [], ice: [] };

const IMG = {};
const imageStats = {};
const fishSprites = [];        // { canvas, w, h, def, thumb }
let fishThumbs = ['', '', ''];

let assetsReady = false;
let layersBuilt = false;

const G = {
  mode: 'title',           // title | playing | grabReady | grabCut | flee | caught | result
  modeT: 0,
  round: 0,
  stolen: 0,
  hearts: MAX_HEARTS,
  caught: 0,
  perfects: 0,
  timeLeft: TOTAL_TIME,
  prog: 0,
  holding: false,
  fishTaken: [false, false, false],
  t: 0,
  shake: 0,
  flash: 0,
  timeScale: 1,
  cut: null,
  ring: { t: 0 },
  grabQ: '',
  result: null,
  resultShowT: 0,
  resultShown: false,
  footT: 0,
  stepAlt: 0,
  stepCount: 0,
  heartT: 0,
  warnCount: 0,
  lookCount: 0,
  shareCount: 0,
  newBest: false,
  savedBest: null,
};

const cat = { x: 0, y: 0, pose: 'guard', flip: 1, flipTarget: 1, sx: 1, sy: 1, rot: 0, bob: 0, hop: 0, holdFish: -1, tx: 0, ty: 0, flipVel: 0 };

const owner = {
  phase: 'idle',           // idle(title/result) | back | warn | look | ret | grab | caught
  t: 0, dur: 0, isFake: false,
  turn: 0, turnTarget: 0,
  prevPose: 'back', curPose: 'back', switchT: 9,
  grace: 0,
  bubbleT: 0,
  swingT: 0,
  plan: [],
  spec: null,
  script: [],
};

const input = { down: false, id: null, x: 0, y: 0, hasPos: false };

const parts = [];

// ============================================================ audio
let actx = null, master = null, noiseBuf = null, muted = false;
try { muted = localStorage.getItem('fishHeist.muted') === '1'; } catch (e) {}

function initAudio() {
  if (actx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    actx = new Ctx();
    master = actx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    master.connect(actx.destination);
    const n = Math.floor(actx.sampleRate * 1.0);
    noiseBuf = actx.createBuffer(1, n, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { actx = null; }
}
function unlockAudio() {
  initAudio();
  if (actx && actx.state === 'suspended') { try { actx.resume().catch(() => {}); } catch (e) {} }
}
function tone(o) {
  if (!actx || muted || !master) return;
  const { freq = 440, to = null, type = 'sine', t = 0, dur = 0.2, vol = 0.15, attack = 0.006 } = o;
  try {
    const t0 = actx.currentTime + t;
    const osc = actx.createOscillator(), g = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.04);
  } catch (e) {}
}
function noise(o) {
  if (!actx || muted || !master || !noiseBuf) return;
  const { t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.004 } = o;
  try {
    const t0 = actx.currentTime + t;
    const src = actx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const flt = actx.createBiquadFilter(); flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  } catch (e) {}
}
function playVoice(name, vol = 0.4, rate = 1) {
  if (muted) return;
  try {
    const a = new Audio('assets/voices/' + name + '.mp3');
    a.volume = clamp(vol, 0, 1); a.playbackRate = rate; a.preload = 'auto';
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

function sndStep(alt) {
  noise({ dur: 0.045, vol: 0.05, type: 'lowpass', f0: 420, q: 0.8 });
  tone({ freq: alt ? 128 : 112, to: 62, type: 'sine', dur: 0.07, vol: 0.085 });
}
function sndTick(hi, t = 0, vol = 0.10) {
  const f = hi ? 980 : 770;
  tone({ freq: f, to: f * 0.82, type: 'triangle', t, dur: 0.05, vol });
  noise({ t, dur: 0.02, vol: 0.035, type: 'bandpass', f0: 2400, q: 2 });
}
function sndWarn(dur) {
  const n = Math.max(3, Math.round(dur / 0.145));
  for (let i = 0; i < n; i++) {
    const t = i * (dur / n) * 0.96;
    sndTick(i % 2 === 1, t, 0.075 + 0.03 * (i / n));
  }
}
function sndLook() {
  noise({ dur: 0.22, vol: 0.16, type: 'bandpass', f0: 380, f1: 1900, q: 1.2 });
  tone({ freq: 1320, to: 1560, type: 'sine', dur: 0.10, vol: 0.12 });
  tone({ freq: 70, to: 48, type: 'sine', dur: 0.16, vol: 0.19 });
}
function sndFake() {
  tone({ freq: 520, to: 380, type: 'triangle', dur: 0.16, vol: 0.07 });
  tone({ freq: 390, to: 300, type: 'sine', t: 0.08, dur: 0.14, vol: 0.05 });
}
function sndCaught() {
  noise({ dur: 0.14, vol: 0.3, type: 'lowpass', f0: 200, q: 0.7 });
  tone({ freq: 360, to: 110, type: 'sawtooth', dur: 0.38, vol: 0.13 });
  for (let i = 0; i < 3; i++) tone({ freq: 1500 + i * 200, to: 1900 + i * 150, type: 'square', t: 0.02 + i * 0.09, dur: 0.07, vol: 0.045 });
  tone({ freq: 120, to: 52, type: 'sine', t: 0.02, dur: 0.2, vol: 0.26 });
}
function sndGrab(q) {
  noise({ dur: 0.03, vol: 0.16, type: 'highpass', f0: 1800, q: 0.7 });
  tone({ freq: 520, to: 1320, type: 'sine', dur: 0.1, vol: 0.15 });
  [1046.5, 1318.5, 1568.0].forEach((f, i) => tone({ freq: f, type: 'triangle', t: 0.05 + i * 0.055, dur: 0.16, vol: 0.09 }));
  if (q === 'perfect') {
    [2093.0, 2637.0].forEach((f, i) => tone({ freq: f, type: 'sine', t: 0.2 + i * 0.055, dur: 0.22, vol: 0.085 }));
    noise({ t: 0.2, dur: 0.3, vol: 0.04, type: 'highpass', f0: 5200, q: 0.7 });
  }
}
function sndOwnerYell() {
  tone({ freq: 320, to: 240, type: 'sawtooth', dur: 0.18, vol: 0.11 });
  noise({ t: 0.02, dur: 0.08, vol: 0.09, type: 'bandpass', f0: 900, q: 1.2 });
}
function sndFlee() {
  noise({ dur: 0.26, vol: 0.11, type: 'bandpass', f0: 500, f1: 1700, q: 1 });
  tone({ freq: 420, to: 900, type: 'sine', dur: 0.16, vol: 0.075 });
  tone({ freq: 900, to: 560, type: 'sine', t: 0.16, dur: 0.18, vol: 0.065 });
  sndOwnerYell();
}
function sndRoundStart() {
  tone({ freq: 659.3, type: 'triangle', dur: 0.16, vol: 0.085 });
  tone({ freq: 880, type: 'triangle', t: 0.09, dur: 0.2, vol: 0.085 });
}
function sndFanfare() {
  [[523.3, 0], [659.3, 0.09], [784, 0.18], [1046.5, 0.27], [1318.5, 0.37], [1568, 0.47]].forEach(([f, t]) => {
    tone({ freq: f, type: 'triangle', t, dur: 0.34, vol: 0.105 });
    tone({ freq: f * 2, type: 'sine', t, dur: 0.26, vol: 0.035 });
  });
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone({ freq: f, type: 'sine', t: 0.62 + i * 0.05, dur: 0.5, vol: 0.055 }));
  noise({ t: 0.5, dur: 0.5, vol: 0.035, type: 'highpass', f0: 5000, q: 0.7 });
}
function sndFail() {
  [[392, 0], [329.6, 0.16], [261.6, 0.32], [196, 0.5]].forEach(([f, t]) => tone({ freq: f, to: f * 0.94, type: 'triangle', t, dur: 0.34, vol: 0.095 }));
}
function sndHeartbeat(strong) {
  const v = strong ? 0.15 : 0.10;
  tone({ freq: 72, to: 44, type: 'sine', dur: 0.1, vol: v });
  tone({ freq: 64, to: 40, type: 'sine', t: 0.13, dur: 0.11, vol: v * 0.7 });
}
function sndBell() {
  tone({ freq: 988, type: 'sine', dur: 0.3, vol: 0.075 });
  tone({ freq: 1319, type: 'sine', t: 0.07, dur: 0.35, vol: 0.055 });
}
function sndThud() {
  noise({ dur: 0.09, vol: 0.16, type: 'lowpass', f0: 240, q: 0.8 });
  tone({ freq: 96, to: 50, type: 'sine', dur: 0.12, vol: 0.18 });
}
function sndWhooshSmall() {
  noise({ dur: 0.18, vol: 0.09, type: 'bandpass', f0: 600, f1: 1600, q: 1.2 });
  tone({ freq: 1500, to: 2100, type: 'sine', dur: 0.12, vol: 0.055 });
}
function sndPress() {
  tone({ freq: 560, to: 760, type: 'sine', dur: 0.07, vol: 0.085 });
}

// ============================================================ assets
function loadImage(key, src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => { imageStats[key] = true; resolve(true); };
    im.onerror = () => { imageStats[key] = false; console.error('image failed: ' + src); resolve(false); };
    im.src = src;
    IMG[key] = im;
  });
}
function loadAssets() {
  const jobs = [];
  jobs.push(loadImage('bg', 'assets/bg_market.webp'));
  CAT_KEYS.forEach((kname) => jobs.push(loadImage('cat_' + kname, 'assets/cat/calico_' + kname + '.webp')));
  return Promise.all(jobs).then(() => {
    assetsReady = true;
    buildFishSprites();
    computeLayout();
    buildLayers();
    resize();
  });
}

// ============================================================ layout
const OWNER_SCALE = 0.88;
function computeLayout() {
  L.owner = { x: W * 0.805, y: H * 0.578 };
  // three fish piled on the blue basin (basin interior: x 105..250, y 498..535 in 390x844)
  L.fish = [
    { x: W * 0.385, y: H * 0.612, len: 64, ang: -0.14, face: -1 },
    { x: W * 0.505, y: H * 0.604, len: 82, ang: -0.02, face: -1 },
    { x: W * 0.565, y: H * 0.650, len: 96, ang: -0.05, face: 1 },
  ];
  L.way = [
    { p: 0,   x: W * 0.500, y: H * 0.917 },
    { p: 30,  x: W * 0.742, y: H * 0.856 },
    { p: 60,  x: W * 0.815, y: H * 0.770 },
    { p: 100, x: W * 0.595, y: H * 0.752 },
  ];
  // inner water surface of the basin (rough parallelogram following its rim)
  L.ice = [
    [W * 0.277, H * 0.607], [W * 0.636, H * 0.594], [W * 0.604, H * 0.631], [W * 0.316, H * 0.626],
  ];
  L.cone = { ax: L.owner.x - 6, ay: L.owner.y - 128 * OWNER_SCALE, base: Math.PI * 0.53, half: 0.30, len: H * 0.62 };
}

function pathPos(p) {
  const way = L.way;
  p = clamp(p, 0, 100);
  for (let i = 0; i < way.length - 1; i++) {
    const a = way[i], b = way[i + 1];
    if (p <= b.p || i === way.length - 2) {
      const u = (p - a.p) / (b.p - a.p);
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), dx: b.x - a.x, dy: b.y - a.y, seg: i };
    }
  }
  const last = way[way.length - 1];
  return { x: last.x, y: last.y, dx: 0, dy: 0, seg: way.length - 2 };
}
function checkpointFor(p) {
  if (p >= 60) return 60;
  if (p >= 30) return 30;
  return 0;
}

// ============================================================ prerender: fish sprites
function drawFishShape(c, def, Lg, withEye) {
  const hl = Lg / 2;
  const Hh = Lg * 0.17;

  // tail fin
  c.beginPath();
  c.moveTo(-hl * 0.66, 0);
  c.quadraticCurveTo(-hl * 0.84, -Lg * 0.05, -hl * 0.99, -Lg * 0.145);
  c.quadraticCurveTo(-hl * 0.86, 0, -hl * 0.99, Lg * 0.145);
  c.quadraticCurveTo(-hl * 0.84, Lg * 0.05, -hl * 0.66, 0);
  c.closePath();
  c.fillStyle = def.cFin; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(40,45,52,.5)'; c.lineWidth = Math.max(1, Lg * 0.014); c.stroke();

  // dorsal fin
  c.beginPath();
  c.moveTo(hl * 0.28, -Lg * 0.125);
  c.quadraticCurveTo(hl * 0.02, -Lg * 0.27, -hl * 0.5, -Lg * 0.055);
  c.closePath();
  c.fillStyle = def.cFin; c.fill(); c.globalAlpha = 0.9;
  c.beginPath(); c.moveTo(-hl * 0.06, -Lg * 0.12); c.quadraticCurveTo(-hl * 0.08, -Lg * 0.21, -hl * 0.3, -Lg * 0.1);
  c.lineTo(-hl * 0.06, -Lg * 0.12); c.closePath(); c.globalAlpha = 0.55; c.fillStyle = def.cTop; c.fill(); c.globalAlpha = 1;

  // body
  const body = new Path2D();
  body.moveTo(hl * 0.92, 0);
  body.bezierCurveTo(hl * 0.72, -Hh * 1.02, -hl * 0.10, -Hh * 1.10, -hl * 0.70, -Hh * 0.26);
  body.lineTo(-hl * 0.70, Hh * 0.26);
  body.bezierCurveTo(-hl * 0.10, Hh * 1.10, hl * 0.70, Hh * 0.96, hl * 0.92, 0);
  body.closePath();

  const g = c.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, def.cTop);
  g.addColorStop(0.44, def.cMid);
  g.addColorStop(0.80, def.cBelly);
  g.addColorStop(1, def.cBelly);
  c.fillStyle = g; c.fill(body);

  // clipped details: bars, lateral line, sheen
  c.save();
  c.clip(body);
  if (def.bars > 0) {
    c.strokeStyle = def.cStripe; c.lineCap = 'round';
    for (let i = 0; i < def.bars; i++) {
      const u = i / (def.bars - 1);
      const x = lerp(-hl * 0.56, hl * 0.52, u);
      c.globalAlpha = 0.50;
      c.lineWidth = Lg * 0.036;
      c.beginPath();
      c.moveTo(x, -Hh * 1.05);
      c.quadraticCurveTo(x + Lg * 0.045, -Hh * 0.50, x - Lg * 0.012, Hh * (0.05 + def.barH));
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // lateral line
  c.strokeStyle = def.line; c.lineWidth = Lg * 0.022; c.globalAlpha = 0.7;
  c.beginPath(); c.moveTo(hl * 0.55, -Hh * 0.06); c.quadraticCurveTo(0, Hh * 0.06, -hl * 0.66, 0); c.stroke();
  c.globalAlpha = 1;
  // belly sheen
  c.fillStyle = 'rgba(255,255,255,.36)';
  c.beginPath(); c.ellipse(hl * 0.08, Hh * 0.62, hl * 0.55, Hh * 0.30, -0.02, 0, Math.PI * 2); c.fill();
  // top highlight sheen
  c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = Lg * 0.026; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hl * 0.42, -Hh * 0.63); c.quadraticCurveTo(hl * 0.05, -Hh * 0.86, -hl * 0.28, -Hh * 0.66); c.stroke();
  c.restore();

  // body outline
  c.strokeStyle = 'rgba(34,42,50,.58)'; c.lineWidth = Math.max(1.1, Lg * 0.016); c.lineJoin = 'round'; c.stroke(body);

  // pectoral fin
  c.beginPath();
  c.moveTo(hl * 0.22, Hh * 0.18);
  c.quadraticCurveTo(hl * 0.10, Hh * 0.72, hl * 0.02, Hh * 0.52);
  c.quadraticCurveTo(hl * 0.10, Hh * 0.28, hl * 0.22, Hh * 0.18);
  c.closePath();
  c.fillStyle = def.cFin; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(40,45,52,.45)'; c.lineWidth = Math.max(0.9, Lg * 0.012); c.stroke();

  if (withEye) {
    // gill arc
    c.strokeStyle = 'rgba(40,45,52,.42)'; c.lineWidth = Math.max(1, Lg * 0.016);
    c.beginPath(); c.arc(hl * 0.52, 0, Lg * 0.115, -1.0, 1.0); c.stroke();
    // eye
    const ex = hl * 0.66, ey = -Hh * 0.22;
    c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(ex, ey, Lg * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(34,42,50,.7)'; c.lineWidth = Math.max(1, Lg * 0.014); c.stroke();
    c.fillStyle = '#1c232a'; c.beginPath(); c.arc(ex + Lg * 0.01, ey, Lg * 0.034, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - Lg * 0.004, ey - Lg * 0.014, Lg * 0.012, 0, Math.PI * 2); c.fill();
    if (def.key === 'bream') {
      c.strokeStyle = '#f6c453'; c.lineWidth = Lg * 0.018; c.beginPath(); c.arc(ex, ey, Lg * 0.062, 0, Math.PI * 2); c.stroke();
    }
    // mouth
    c.strokeStyle = 'rgba(40,30,25,.62)'; c.lineWidth = Math.max(1, Lg * 0.018); c.lineCap = 'round';
    c.beginPath(); c.moveTo(hl * 0.90, Lg * 0.02); c.lineTo(hl * 0.80, Lg * 0.045); c.stroke();
  }
}

function buildFishSprites() {
  fishSprites.length = 0;
  fishThumbs = ['', '', ''];
  FISH.forEach((def, i) => {
    const sp = buildFishSprite(def, def.len, 2.2, true);
    fishSprites.push(sp);
    fishThumbs[i] = sp.canvas.toDataURL('image/png');
  });
  // fill DOM slots
  elFishSlots.innerHTML = FISH.map((f, i) => '<div class="slot" data-i="' + i + '"><img alt="' + f.name + '" src="' + fishThumbs[i] + '" draggable="false"></div>').join('');
  elResultFish.innerHTML = FISH.map((f, i) => '<img alt="' + f.name + '" data-i="' + i + '" src="' + fishThumbs[i] + '" draggable="false">').join('');
}

function buildFishSprite(def, len, pxScale, withEye) {
  const w = Math.ceil(len * 1.12), h = Math.ceil(len * 0.62);
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * pxScale); cv.height = Math.round(h * pxScale);
  const c = cv.getContext('2d');
  c.scale(pxScale, pxScale);
  c.translate(w / 2, h / 2 + h * 0.01);
  drawFishShape(c, def, len, withEye);
  return { canvas: cv, w, h, def };
}

// ============================================================ prerender: layers & props
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ell(c, x, y, rx, ry, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

let grainPattern = null;
function makeGrain() {
  const n = 96;
  const cv = document.createElement('canvas');
  cv.width = n; cv.height = n;
  const c = cv.getContext('2d');
  const im = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = Math.floor(Math.random() * 255);
    im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = Math.floor(Math.random() * 30);
  }
  c.putImageData(im, 0, 0);
  return cv;
}
let grainCv = null;

function buildLayers() {
  if (!assetsReady || !W || !H) return;
  const lw = Math.max(2, Math.round(W * k)), lh = Math.max(2, Math.round(H * k));

  // ---- back layer
  layerBack = document.createElement('canvas'); layerBack.width = lw; layerBack.height = lh;
  let c = layerBack.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);

  // background image, cover
  const bg = IMG.bg;
  if (bg && bg.naturalWidth) {
    const sc = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
    const dw = bg.naturalWidth * sc, dh = bg.naturalHeight * sc;
    c.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, W, H);
  }

  // warm sunset grade + deep alley floor
  let g = c.createRadialGradient(W * 0.76, H * 0.10, 10, W * 0.76, H * 0.10, W * 0.95);
  g.addColorStop(0, 'rgba(255,206,140,0.24)'); g.addColorStop(0.55, 'rgba(255,180,110,0.06)'); g.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, H * 0.60, 0, H);
  g.addColorStop(0, 'rgba(26,18,14,0)'); g.addColorStop(1, 'rgba(24,17,14,0.44)');
  c.fillStyle = g; c.fillRect(0, H * 0.60, W, H * 0.40);
  g = c.createLinearGradient(0, 0, 0, H * 0.13);
  g.addColorStop(0, 'rgba(20,13,10,0.50)'); g.addColorStop(1, 'rgba(20,13,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * 0.13);
  // side vignette
  g = c.createLinearGradient(0, 0, W * 0.09, 0);
  g.addColorStop(0, 'rgba(18,12,10,0.34)'); g.addColorStop(1, 'rgba(18,12,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, W * 0.09, H);
  g = c.createLinearGradient(W, 0, W * 0.91, 0);
  g.addColorStop(0, 'rgba(18,12,10,0.34)'); g.addColorStop(1, 'rgba(18,12,10,0)');
  c.fillStyle = g; c.fillRect(W * 0.91, 0, W * 0.09, H);

  // --- frosty ice bed inside the fish basin (soft, follows the basin)
  const q = L.ice;
  c.save();
  c.beginPath(); c.moveTo(q[0][0], q[0][1]);
  c.quadraticCurveTo(lerp(q[0][0], q[1][0], 0.5), q[0][1] - 3, q[1][0], q[1][1]);
  c.lineTo(q[2][0], q[2][1]);
  c.quadraticCurveTo(lerp(q[3][0], q[2][0], 0.5), q[3][1] + 3, q[3][0], q[3][1]);
  c.closePath();
  let ig = c.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
  ig.addColorStop(0, 'rgba(232,247,251,0.80)'); ig.addColorStop(0.55, 'rgba(196,226,236,0.62)'); ig.addColorStop(1, 'rgba(150,196,212,0.55)');
  c.fillStyle = ig; c.fill();
  c.restore();
  drawIceDetails(c, q);
  // shadow of the fish pile falling on the basin front
  const pileCx = W * 0.475, pileCy = H * 0.638;
  let pg = c.createRadialGradient(pileCx, pileCy, 6, pileCx, pileCy, W * 0.36);
  pg.addColorStop(0, 'rgba(12,36,52,0.46)'); pg.addColorStop(1, 'rgba(12,36,52,0)');
  c.save(); c.translate(pileCx, pileCy); c.scale(1, 0.42); c.translate(-pileCx, -pileCy);
  c.fillStyle = pg; c.beginPath(); c.arc(pileCx, pileCy, W * 0.36, 0, Math.PI * 2); c.fill(); c.restore();

  // --- soft shadows at hiding spots
  const spots = [[0.50, 0.918, 66, 15], [0.742, 0.862, 42, 11], [0.815, 0.778, 42, 11], [0.595, 0.762, 56, 13]];
  spots.forEach(([fx, fy, rx, ry]) => {
    const sx = W * fx, sy = H * fy;
    const sg = c.createRadialGradient(sx, sy, 2, sx, sy, rx);
    sg.addColorStop(0, 'rgba(20,14,10,0.34)'); sg.addColorStop(1, 'rgba(20,14,10,0)');
    c.save(); c.translate(sx, sy); c.scale(1, ry / rx); c.translate(-sx, -sy);
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, rx, 0, Math.PI * 2); c.fill(); c.restore();
  });

  // --- paw print trail along the route
  drawPawTrail(c);

  // --- paper grain
  if (!grainCv) grainCv = makeGrain();
  if (!grainPattern) grainPattern = c.createPattern(grainCv, 'repeat');
  c.save(); c.globalAlpha = 0.5; c.globalCompositeOperation = 'overlay'; c.fillStyle = grainPattern; c.fillRect(0, 0, W, H); c.restore();

  // ---- front layer (props in front of the cat + foreground vignette)
  layerFront = document.createElement('canvas'); layerFront.width = lw; layerFront.height = lh;
  c = layerFront.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);

  // start crate (right of the start point)
  drawCrate(c, W * 0.845, H * 0.930, W * 0.270, H * 0.090, -0.035);
  // checkpoint props at the right edge
  drawBasketStack(c, W * 0.972, H * 0.880, 0.82);
  drawBarrel(c, W * 0.985, H * 0.800, 0.82);

  // foreground bottom vignette
  g = c.createLinearGradient(0, H * 0.86, 0, H);
  g.addColorStop(0, 'rgba(16,11,9,0)'); g.addColorStop(1, 'rgba(16,11,9,0.55)');
  c.fillStyle = g; c.fillRect(0, H * 0.86, W, H * 0.14);

  layersBuilt = true;
}

function drawIceDetails(c, q) {
  c.save();
  c.beginPath(); c.moveTo(q[0][0], q[0][1]);
  c.quadraticCurveTo(lerp(q[0][0], q[1][0], 0.5), q[0][1] - 3, q[1][0], q[1][1]);
  c.lineTo(q[2][0], q[2][1]);
  c.quadraticCurveTo(lerp(q[3][0], q[2][0], 0.5), q[3][1] + 3, q[3][0], q[3][1]);
  c.closePath();
  c.clip();
  // frost strokes
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const fx = lerp(q[0][0], q[1][0], (i * 0.173 + 0.06) % 1);
    const fy = lerp(q[0][1], q[3][1], (i * 0.291 + 0.12) % 1);
    c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 13 + (i % 4) * 4, fy - 3 + (i % 3) * 1.5); c.stroke();
  }
  // ice cubes
  for (let i = 0; i < 5; i++) {
    const fx = lerp(q[0][0], q[1][0], 0.10 + i * 0.19);
    const fy = lerp(q[0][1], q[3][1], 0.24 + ((i * 37) % 10) / 22);
    c.save(); c.translate(fx, fy); c.rotate(0.15 * ((i % 3) - 1));
    c.fillStyle = 'rgba(255,255,255,0.42)'; rr(c, -6, -4, 12, 8, 2); c.fill();
    c.strokeStyle = 'rgba(150,196,214,0.55)'; c.lineWidth = 1; c.stroke();
    c.restore();
  }
  c.restore();
  // front rim frost highlight
  c.save();
  c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(q[3][0], q[3][1] + 1); c.lineTo(q[2][0], q[2][1] + 1); c.stroke();
  c.restore();
}

function drawPawTrail(c) {
  let acc = 5;
  let flip = 1;
  for (let d = 6; d <= 96; d += 6.5) {
    const pos = pathPos(d);
    const len = Math.hypot(pos.dx, pos.dy) || 1;
    const nx = -pos.dy / len, ny = pos.dx / len;
    const off = 7 * flip;
    const x = pos.x + nx * off, y = pos.y + ny * off + 4;
    const ang = Math.atan2(pos.dy, pos.dx) + Math.PI / 2;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(255,240,214,' + (0.30 - d * 0.0012) + ')';
    ell(c, 0, 2.6, 3.4, 2.7); c.fill();
    for (let t = -1; t <= 1; t++) { ell(c, t * 3, -1.4 - (t === 0 ? 1 : 0), 1.35, 1.6); c.fill(); }
    c.restore();
    flip = -flip;
    acc += 6.5;
  }
}

function drawCrate(c, cx, cy, w, h, rot) {
  c.save();
  c.translate(cx, cy); c.rotate(rot);
  const x = -w / 2, y = -h / 2;
  // ground shadow
  c.fillStyle = 'rgba(15,10,8,0.42)'; ell(c, 2, h * 0.52, w * 0.56, h * 0.14); c.fill();
  // top face (a sliver above the front face)
  const topH = h * 0.24;
  let tg = c.createLinearGradient(0, y - topH, 0, y + 4);
  tg.addColorStop(0, '#c8975e'); tg.addColorStop(1, '#9c6c3b');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(x + 3, y + 2); c.lineTo(x + 12, y - topH); c.lineTo(x + w - 2, y - topH); c.lineTo(x + w - 8, y + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(66,40,18,.55)'; c.lineWidth = 1.4; c.stroke();
  // fish tail peeking over the top
  c.save(); c.translate(x + w * 0.64, y - topH + 1); c.rotate(-0.35);
  c.fillStyle = '#8fb1c4'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -15, -2, -26); c.quadraticCurveTo(4, -16, 11, -22); c.quadraticCurveTo(9, -9, 9, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(34,42,50,.5)'; c.lineWidth = 1; c.stroke();
  c.restore();
  // front face planks
  let fg = c.createLinearGradient(0, y, 0, y + h);
  fg.addColorStop(0, '#b57e46'); fg.addColorStop(0.55, '#96622f'); fg.addColorStop(1, '#734a23');
  c.fillStyle = fg; rr(c, x + 3, y + 2, w - 8, h, 4); c.fill();
  c.strokeStyle = 'rgba(60,36,16,.7)'; c.lineWidth = 1.6; c.stroke();
  // plank gaps
  c.strokeStyle = 'rgba(58,34,14,.5)'; c.lineWidth = 1.3;
  for (let i = 1; i < 4; i++) { const py = y + 2 + (h * i) / 4; c.beginPath(); c.moveTo(x + 5, py); c.lineTo(x + w - 7, py); c.stroke(); }
  // highlight slats
  c.strokeStyle = 'rgba(255,222,170,.30)'; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { const py = y + 2 + (h * i) / 4 + 3; c.beginPath(); c.moveTo(x + 8, py); c.lineTo(x + w - 10, py); c.stroke(); }
  // vertical corner posts
  c.fillStyle = '#6d4620'; rr(c, x + 1, y + 2, 8, h, 2); c.fill(); rr(c, x + w - 14, y + 2, 8, h, 2); c.fill();
  c.fillStyle = 'rgba(255,220,170,.22)'; c.fillRect(x + 3, y + 6, 2, h - 8);
  // nails
  c.fillStyle = 'rgba(50,30,14,.8)';
  [[x + 5, y + 8], [x + w - 10, y + 8], [x + 5, y + h - 4], [x + w - 10, y + h - 4]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 1.5, 0, 7); c.fill(); });
  // "생선" stamp
  c.save(); c.translate(x + w * 0.5, y + h * 0.52); c.rotate(-0.03);
  c.fillStyle = 'rgba(255,238,205,.82)'; rr(c, -19, -11, 38, 22, 4); c.fill();
  c.strokeStyle = 'rgba(150,40,30,.7)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = 'rgba(160,42,30,.88)'; c.font = '900 13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('생선', 0, 1);
  c.restore();
  c.restore();
}

function drawBasketStack(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy); c.scale(s, s);
  const w = 86, h = 30;
  c.fillStyle = 'rgba(15,10,8,0.38)'; ell(c, -6, h * 0.95, w * 0.52, 11); c.fill();
  for (let i = 0; i < 2; i++) {
    const y = i * -20;
    let g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, '#c79a5c'); g.addColorStop(1, '#84572a');
    c.fillStyle = g; ell(c, 0, y, w / 2, h / 2); c.fill();
    c.strokeStyle = 'rgba(70,42,18,.7)'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(90,56,24,.45)'; c.lineWidth = 1.2;
    for (let j = -2; j <= 2; j++) { c.beginPath(); c.ellipse(0, y, (w / 2) * Math.abs(j) / 2.6, (h / 2) * Math.abs(j) / 2.6, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = 'rgba(255,230,180,.25)'; ell(c, -10, y - 7, 22, 5); c.fill();
  }
  // silver fish peeking from the top basket
  c.save(); c.translate(-14, -44); c.rotate(-0.5);
  c.fillStyle = '#a9c6d5'; c.beginPath(); c.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5f8398'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-34, -7); c.lineTo(-32, 0); c.lineTo(-34, 7); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(34,42,50,.45)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2); c.stroke();
  c.restore();
  c.restore();
}

function drawBarrel(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy); c.scale(s, s);
  const w = 72, h = 84;
  c.fillStyle = 'rgba(15,10,8,0.38)'; ell(c, -8, h * 0.46, w * 0.52, 12); c.fill();
  let g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#6b4523'); g.addColorStop(0.45, '#a9743e'); g.addColorStop(1, '#6f4823');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-w * 0.42, -h / 2); c.lineTo(w * 0.42, -h / 2); c.lineTo(w * 0.48, 0); c.lineTo(w * 0.42, h / 2); c.lineTo(-w * 0.42, h / 2); c.lineTo(-w * 0.48, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(56,32,12,.72)'; c.lineWidth = 1.6; c.stroke();
  // staves
  c.strokeStyle = 'rgba(56,32,12,.4)'; c.lineWidth = 1.1;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 11, -h / 2 + 2); c.lineTo(i * 12.5, h / 2 - 2); c.stroke(); }
  // hoops
  c.strokeStyle = '#4a4038'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-w * 0.45, -h * 0.26); c.lineTo(w * 0.45, -h * 0.26); c.stroke();
  c.beginPath(); c.moveTo(-w * 0.46, h * 0.24); c.lineTo(w * 0.46, h * 0.24); c.stroke();
  c.strokeStyle = 'rgba(255,235,200,.22)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(-w * 0.44, -h * 0.29); c.lineTo(w * 0.44, -h * 0.29); c.stroke();
  // top rim
  c.fillStyle = '#7a5229'; ell(c, 0, -h / 2, w * 0.42, 9); c.fill();
  c.fillStyle = '#3d2a18'; ell(c, 0, -h / 2, w * 0.34, 6.5); c.fill();
  c.strokeStyle = 'rgba(56,32,12,.7)'; c.lineWidth = 1.5; ell(c, 0, -h / 2, w * 0.42, 9); c.stroke();
  c.restore();
}

// ============================================================ owner drawing
function poseForPhase(ph) {
  if (ph === 'warn') return 'warn';
  if (ph === 'look') return 'front';
  if (ph === 'caught') return 'angry';
  return 'back';
}

function drawOwner(c, tNow) {
  const ox = L.owner.x, oy = L.owner.y;
  // ground shadow
  c.save();
  c.fillStyle = 'rgba(14,10,8,0.42)';
  c.beginPath(); c.ellipse(ox, oy + 3, 42, 11, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  // pose flip animation
  let pose = owner.curPose;
  let sx = 1;
  if (owner.switchT < SWITCH_DUR && owner.prevPose !== owner.curPose) {
    const u = owner.switchT / SWITCH_DUR;
    sx = Math.max(0.10, Math.abs(Math.cos(Math.PI * u)));
    pose = u < 0.5 ? owner.prevPose : owner.curPose;
  }
  let rot = 0, jx = 0, jy = 0;
  if (pose === 'angry') {
    const a = Math.max(0, 1 - owner.t / 0.5);
    rot = Math.sin(tNow * 46) * 0.035 * (0.4 + a);
    jx = Math.sin(tNow * 58) * 2.2 * a;
  } else if (pose === 'warn') {
    rot = -0.035 + Math.sin(tNow * 3.2) * 0.012;
  } else if (pose === 'back') {
    jy = Math.sin(tNow * 2.1) * 1.1;
  } else if (pose === 'front') {
    rot = Math.sin(tNow * 5.5) * 0.014;
  }

  c.save();
  c.translate(ox + jx, oy + jy);
  c.rotate(rot);
  c.scale(sx * OWNER_SCALE, OWNER_SCALE);
  drawOwnerPose(c, pose, tNow);
  c.restore();
}

function ownerArm(c, shx, shy, hx, hy, sleeveColor) {
  const mx = (shx + hx) / 2 + (hx - shx) * 0.1, my = (shy + hy) / 2 + 2;
  // outline pass
  c.strokeStyle = 'rgba(84,56,30,.55)'; c.lineWidth = 14.2; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(shx, shy); c.lineTo(mx, my); c.lineTo(hx, hy); c.stroke();
  // sleeve pass
  c.strokeStyle = sleeveColor || '#e6d4b6';
  c.lineWidth = 11.4; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(shx, shy); c.lineTo(mx, my); c.lineTo(hx, hy); c.stroke();
  // light pass
  c.strokeStyle = 'rgba(255,248,232,.5)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(shx - 2, shy - 3); c.lineTo(mx - 2, my - 3); c.stroke();
}
function ownerHand(c, x, y) {
  c.fillStyle = '#f0c7a2'; c.beginPath(); c.arc(x, y, 6.2, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,70,35,.5)'; c.lineWidth = 1.2; c.stroke();
}
function drawBroom(c, x0, y0, x1, y1) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = '#9a6a36'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = 'rgba(255,228,176,.5)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0 - 0.8, y0 - 1.4); c.lineTo(x1 - 0.8, y1 - 1.4); c.stroke();
  c.translate(x1, y1); c.rotate(ang);
  // bristles
  for (let i = -5; i <= 5; i++) {
    const sy = i * 2.4, ey = i * 3.7;
    c.strokeStyle = i % 2 ? '#cf9c45' : '#aa7a32'; c.lineWidth = 2.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(4, sy); c.quadraticCurveTo(22, sy * 1.08, 40 + (i % 3), ey); c.stroke();
  }
  // cap + tie
  c.fillStyle = '#6b4526'; rr(c, -5, -7.5, 11, 15, 3); c.fill();
  c.strokeStyle = 'rgba(40,24,10,.6)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#5b3c20'; rr(c, 3, -8.5, 5, 17, 2); c.fill();
  c.restore();
}

function drawOwnerPose(c, pose, tNow) {
  const by = pose === 'back' ? Math.sin(tNow * 2.1) * 1.2 : 0;

  // ---- legs & boots (all poses)
  c.fillStyle = '#39424d';
  rr(c, -21, -52, 18, 40, 5); c.fill();
  rr(c, 3, -52, 18, 40, 5); c.fill();
  c.strokeStyle = 'rgba(20,22,26,.5)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#4a3425';
  rr(c, -24, -17, 24, 17, 6); c.fill();
  rr(c, 1, -17, 24, 17, 6); c.fill();
  c.fillStyle = '#2f2118'; rr(c, -24, -6, 24, 6, 2); c.fill(); rr(c, 1, -6, 24, 6, 2); c.fill();
  c.strokeStyle = 'rgba(20,12,6,.55)'; c.lineWidth = 1.2;
  rr(c, -24, -17, 24, 17, 6); c.stroke(); rr(c, 1, -17, 24, 17, 6); c.stroke();

  const tg = c.createLinearGradient(-30, 0, 30, 0);
  tg.addColorStop(0, '#d9c4a2'); tg.addColorStop(0.5, '#f4e8d0'); tg.addColorStop(1, '#cdb592');

  if (pose === 'back' || pose === 'warn') {
    // ---- torso (back)
    c.fillStyle = tg; rr(c, -29, -110 + by, 58, 64, 14); c.fill();
    c.strokeStyle = 'rgba(70,45,25,.45)'; c.lineWidth = 1.4; c.stroke();
    // apron X straps + waistband + bow
    c.strokeStyle = '#3d6079'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-17, -107 + by); c.lineTo(15, -64); c.moveTo(17, -107 + by); c.lineTo(-15, -64); c.stroke();
    c.fillStyle = '#3d6079'; rr(c, -28, -67, 56, 9, 3); c.fill();
    c.beginPath(); c.ellipse(-7, -57, 8.5, 5, -0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(7, -57, 8.5, 5, 0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#32536a'; c.beginPath(); c.ellipse(0, -57, 3.6, 4.6, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#3d6079'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-2, -54); c.quadraticCurveTo(-6, -48, -9, -41); c.moveTo(2, -54); c.quadraticCurveTo(6, -48, 9, -41); c.stroke();

    if (pose === 'back') {
      // arms sorting fish
      const hx1 = -35, hy1 = -63 + Math.sin(tNow * 2.6) * 2.5;
      const hx2 = 36, hy2 = -61 + Math.sin(tNow * 2.6 + 1.4) * 7;
      ownerArm(c, -27, -101 + by, hx1, hy1);
      ownerArm(c, 27, -101 + by, hx2, hy2);
      ownerHand(c, hx1, hy1); ownerHand(c, hx2, hy2);

      // leaning broom beside him (left)
      drawBroom(c, -46, -6, -44, -104);

      // head (back)
      const hy = -131 + by;
      c.fillStyle = '#eabf98'; rr(c, -7, -119 + by, 14, 13, 4); c.fill();
      c.fillStyle = '#eec39c'; ell(c, -25.5, hy + 2, 5, 8); c.fill(); c.strokeStyle = 'rgba(100,60,30,.5)'; c.lineWidth = 1.2; c.stroke();
      ell(c, 25.5, hy + 2, 5, 8); c.fill(); c.stroke();
      const hg = c.createRadialGradient(-8, hy - 9, 4, 0, hy, 29);
      hg.addColorStop(0, '#7a6756'); hg.addColorStop(0.6, '#5a4a3c'); hg.addColorStop(1, '#3f332a');
      c.fillStyle = hg; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
      // hair strokes
      c.strokeStyle = 'rgba(28,20,15,.32)'; c.lineWidth = 1.2; c.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8 - 2, hy + 4); c.quadraticCurveTo(i * 9 + 2, hy + 12, i * 7, hy + 20); c.stroke(); }
      // towel headband + knot at the back
      c.save(); c.translate(0, hy); c.rotate(0.02);
      c.fillStyle = '#f8f1e3'; rr(c, -25.5, -18, 51, 11, 5); c.fill();
      c.strokeStyle = 'rgba(90,70,45,.4)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#7fa3bd'; c.fillRect(-24, -14.2, 48, 2.3);
      // knot tucked at the left-back with short ribbon tails
      c.fillStyle = '#f3ebda'; c.beginPath(); c.arc(-13, -9, 5.2, 0, 7); c.fill();
      c.strokeStyle = 'rgba(90,70,45,.5)'; c.lineWidth = 1.1; c.stroke();
      c.fillStyle = '#f3ebda';
      c.beginPath(); c.moveTo(-13, -6); c.quadraticCurveTo(-19, 1, -23, 8); c.quadraticCurveTo(-15, 6, -11, 0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-11, -6); c.quadraticCurveTo(-6, 2, -4, 9); c.quadraticCurveTo(-10, 6, -13, 0); c.closePath(); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.stroke();
    } else {
      // ---- WARN pose: body turned slightly, head peeking over right shoulder
      const hx1 = -35, hy1 = -66;
      ownerArm(c, -27, -101 + by, hx1, hy1);
      ownerHand(c, hx1, hy1);
      // right arm raised a bit (alert)
      ownerArm(c, 29, -100 + by, 40, -78 + Math.sin(tNow * 8) * 1.5);
      ownerHand(c, 40, -78 + Math.sin(tNow * 8) * 1.5);

      const hy = -131;
      c.fillStyle = '#eabf98'; rr(c, -5, -119, 14, 13, 4); c.fill();
      // 3/4 head: skin base
      c.fillStyle = '#f4cba6'; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
      // hair cap (left / top-back)
      c.fillStyle = '#463a30';
      c.beginPath(); c.arc(0, hy, 25.5, Math.PI * 0.42, Math.PI * 1.62); c.quadraticCurveTo(-2, hy - 6, 8, hy - 21); c.closePath(); c.fill();
      // ear
      c.fillStyle = '#eec39c'; ell(c, -4, hy + 3, 4.8, 7.5); c.fill();
      c.strokeStyle = 'rgba(100,60,30,.55)'; c.lineWidth = 1.2; c.stroke();
      // headband (tilted)
      c.save(); c.translate(0, hy); c.rotate(-0.12);
      c.fillStyle = '#f8f1e3'; rr(c, -25.5, -17, 49, 11, 5); c.fill();
      c.strokeStyle = 'rgba(90,70,45,.4)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = '#7fa3bd'; c.fillRect(-24, -13.2, 46, 2.3);
      c.fillStyle = '#f3ebda'; c.beginPath(); c.arc(-24, -7, 5, 0, 7); c.fill();
      c.beginPath(); c.moveTo(-25, -4); c.quadraticCurveTo(-31, 4, -36, 10); c.quadraticCurveTo(-29, 7, -24, -1); c.closePath(); c.fill();
      c.restore();
      // eyebrow raised
      c.strokeStyle = '#3a2c24'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(8, hy - 8); c.lineTo(21, hy - 10); c.stroke();
      // eye (profile looking right)
      c.fillStyle = '#fffdf4'; ell(c, 15.5, hy, 5.2, 5.6); c.fill();
      c.strokeStyle = 'rgba(50,32,20,.7)'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#2a1e17'; c.beginPath(); c.arc(17.6, hy + 0.4, 2.5, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(16.8, hy - 0.8, 0.9, 0, 7); c.fill();
      // nose bump (profile)
      c.fillStyle = '#eaa982'; ell(c, 24.5, hy + 5, 4.6, 4.4); c.fill();
      c.strokeStyle = 'rgba(120,70,35,.55)'; c.lineWidth = 1.3; c.stroke();
      // cheek
      c.fillStyle = 'rgba(232,120,100,.4)'; ell(c, 13, hy + 9, 4.4, 3.6); c.fill();
      // mustache + mouth
      c.strokeStyle = '#46372d'; c.lineWidth = 4.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(21, hy + 12); c.quadraticCurveTo(15, hy + 11, 9.5, hy + 13.5); c.stroke();
      c.fillStyle = '#5a2620'; ell(c, 19.5, hy + 16.5, 2.7, 2.2); c.fill();
      // sweat drop
      const drip = (tNow * 22) % 7;
      c.save(); c.translate(27.5, hy - 19 + drip);
      c.fillStyle = '#a9d9f0'; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(4.4, 0, 0, 4.4); c.quadraticCurveTo(-4.4, 0, 0, -6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(50,100,130,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(-1.2, 0.4, 1.1, 0, 7); c.fill();
      c.restore();
      // head outline
      c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, Math.PI * 0.44, Math.PI * 1.60); c.stroke();
    }
    return;
  }

  // ================= FRONT / ANGRY pose =================
  // torso
  c.fillStyle = tg; rr(c, -29, -110, 58, 64, 14); c.fill();
  c.strokeStyle = 'rgba(70,45,25,.45)'; c.lineWidth = 1.4; c.stroke();
  // apron front
  const ag = c.createLinearGradient(0, -100, 0, -48);
  ag.addColorStop(0, '#4c738f'); ag.addColorStop(1, '#34546c');
  c.fillStyle = ag; rr(c, -21, -99, 42, 52, 8); c.fill();
  c.strokeStyle = 'rgba(18,36,50,.55)'; c.lineWidth = 1.4; c.stroke();
  // straps
  c.strokeStyle = '#3f6480'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-16, -99); c.lineTo(-19, -107); c.moveTo(16, -99); c.lineTo(19, -107); c.stroke();
  // pocket
  c.strokeStyle = 'rgba(16,34,48,.5)'; c.lineWidth = 1.4; rr(c, -12, -70, 24, 13, 3); c.stroke();
  // small fish print
  c.save(); c.translate(0, -82); c.rotate(-0.08); c.globalAlpha = 0.8;
  c.fillStyle = '#f1dcae'; ell(c, 0, 0, 7.5, 3.6); c.fill();
  c.beginPath(); c.moveTo(-7, 0); c.lineTo(-12, -3.4); c.lineTo(-11, 0); c.lineTo(-12, 3.4); c.closePath(); c.fill();
  c.globalAlpha = 1; c.restore();

  const angry = pose === 'angry';
  const swing = angry ? Math.max(0, 1 - owner.t / 0.55) : 0;
  // broom + arms
  if (angry) {
    const sw = Math.sin(Math.min(1, owner.t / 0.22) * Math.PI);
    const bx = lerp(34, -50, Math.min(1, owner.t / 0.16));
    const byy = lerp(-116, -30, Math.min(1, owner.t / 0.16));
    ownerArm(c, -27, -101, -18 - sw * 6, -70 + sw * 6);
    ownerArm(c, 27, -101, 20 + sw * 4, -76 + sw * 4);
    drawBroom(c, 30, -80, bx, byy);
    // swing arcs
    if (owner.t < 0.4) {
      c.strokeStyle = 'rgba(255,240,210,' + (0.8 - owner.t * 1.8) + ')'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(-16, -66, 46, Math.PI * 0.62, Math.PI * 0.98); c.stroke();
      c.beginPath(); c.arc(-16, -66, 58, Math.PI * 0.68, Math.PI * 0.94); c.stroke();
    }
    ownerHand(c, -18 - sw * 6, -70 + sw * 6);
    ownerHand(c, 20 + sw * 4, -76 + sw * 4);
  } else {
    // holding broom across, tapping
    const bob = Math.sin(tNow * 7) * 2;
    ownerArm(c, -27, -101, -19, -69);
    ownerArm(c, 27, -101, 21, -86 + bob * 0.4);
    drawBroom(c, -42, -50, 46 + Math.sin(tNow * 7) * 2.5, -114 + bob);
    ownerHand(c, -19, -69);
    ownerHand(c, 21, -86 + bob * 0.4);
  }

  // head (front)
  const hy = -131;
  c.fillStyle = '#eabf98'; rr(c, -7, -119, 14, 13, 4); c.fill();
  c.fillStyle = '#eec39c'; ell(c, -25.5, hy + 2, 5, 8); c.fill(); c.strokeStyle = 'rgba(100,60,30,.5)'; c.lineWidth = 1.2; c.stroke();
  ell(c, 25.5, hy + 2, 5, 8); c.fill(); c.stroke();
  const sg = c.createRadialGradient(-8, hy - 10, 5, 0, hy, 31);
  sg.addColorStop(0, '#fbd9b7'); sg.addColorStop(1, '#e6b68c');
  c.fillStyle = sg; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
  // hair dome
  c.fillStyle = '#463a30';
  c.beginPath(); c.arc(0, hy, 25.4, Math.PI, Math.PI * 2); c.lineTo(25.4, hy - 10); c.lineTo(-25.4, hy - 10); c.closePath(); c.fill();
  c.fillStyle = '#463a30'; rr(c, -25.4, hy - 12, 5.5, 12, 2); c.fill(); rr(c, 19.9, hy - 12, 5.5, 12, 2); c.fill();
  // headband across forehead
  c.save(); c.translate(0, hy - 12); c.rotate(-0.03);
  c.fillStyle = '#f8f1e3'; rr(c, -25.5, -6, 51, 12, 5); c.fill();
  c.strokeStyle = 'rgba(90,70,45,.4)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#7fa3bd'; c.fillRect(-24, -2.3, 48, 2.4);
  c.fillStyle = '#f3ebda'; c.beginPath(); c.arc(-25, 0, 5, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-26, 3); c.quadraticCurveTo(-32, 11, -37, 17); c.quadraticCurveTo(-30, 13, -25, 6); c.closePath(); c.fill();
  c.restore();
  // head outline
  c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.stroke();
  // eyebrows
  c.strokeStyle = '#3a2c24'; c.lineWidth = 4.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-19, hy - 5); c.lineTo(-5, hy - 0.5); c.stroke();
  c.beginPath(); c.moveTo(19, hy - 5); c.lineTo(5, hy - 0.5); c.stroke();
  // eyes
  const ex = 10.5, ey = hy + 5;
  const pry = angry ? 1.8 : 1.5;
  c.fillStyle = '#fffdf4';
  ell(c, -ex, ey, 6.4, angry ? 5.6 : 6.2); c.fill();
  ell(c, ex, ey, 6.4, angry ? 5.6 : 6.2); c.fill();
  c.strokeStyle = 'rgba(50,32,20,.72)'; c.lineWidth = 1.4;
  ell(c, -ex, ey, 6.4, angry ? 5.6 : 6.2); c.stroke();
  ell(c, ex, ey, 6.4, angry ? 5.6 : 6.2); c.stroke();
  const dart = angry ? 0 : Math.sin(tNow * 4.6) * 1.2;
  c.fillStyle = '#2a1e17';
  c.beginPath(); c.arc(-ex + dart, ey + pry, 2.9, 0, 7); c.fill();
  c.beginPath(); c.arc(ex - dart, ey + pry, 2.9, 0, 7); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(-ex + dart - 1, ey + pry - 1, 1.0, 0, 7); c.fill();
  c.beginPath(); c.arc(ex - dart - 1, ey + pry - 1, 1.0, 0, 7); c.fill();
  // nose
  c.fillStyle = '#e58f77'; ell(c, 0, hy + 12, 5.2, 4.2); c.fill();
  c.strokeStyle = 'rgba(140,70,50,.55)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-1.6, hy + 10.6, 1.4, 0, 7); c.fill();
  // cheeks
  c.fillStyle = 'rgba(232,120,100,.40)';
  ell(c, -16.5, hy + 13, 5, 3.8); c.fill(); ell(c, 16.5, hy + 13, 5, 3.8); c.fill();
  // mustache
  c.strokeStyle = '#46372d'; c.lineWidth = 5.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, hy + 16); c.quadraticCurveTo(-9, hy + 14, -16.5, hy + 18); c.stroke();
  c.beginPath(); c.moveTo(0, hy + 16); c.quadraticCurveTo(9, hy + 14, 16.5, hy + 18); c.stroke();
  // mouth
  if (angry) {
    c.fillStyle = '#6b1f1a'; ell(c, 0, hy + 22.2, 7.4, 4.6); c.fill();
    c.fillStyle = '#d86a5c'; ell(c, 0, hy + 23.8, 4.4, 2.0); c.fill();
  } else {
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-6, hy + 21.5); c.quadraticCurveTo(0, hy + 23.2, 6, hy + 21.5); c.stroke();
  }
  // stubble shade
  c.fillStyle = 'rgba(80,55,40,.10)'; ell(c, 0, hy + 20, 11.5, 7); c.fill();
}

// ============================================================ fish draw & ring
function drawFishAll(c, tNow) {
  for (let i = 0; i < 3; i++) {
    if (G.fishTaken[i]) continue;
    const f = L.fish[i], sp = fishSprites[i];
    if (!sp) continue;
    const wob = Math.sin(tNow * 1.4 + i * 1.7);
    // soft contact shadow under the fish
    c.save();
    c.translate(f.x + 2, f.y + 8); c.rotate(f.ang);
    c.fillStyle = 'rgba(14,38,52,0.30)';
    c.beginPath(); c.ellipse(0, 0, f.len * 0.43, f.len * 0.13, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    c.save();
    c.translate(f.x + wob * 1.4, f.y + Math.cos(tNow * 1.1 + i) * 1.1);
    c.rotate(f.ang + Math.sin(tNow * 0.9 + i) * 0.02);
    c.scale(f.face, 1);
    c.drawImage(sp.canvas, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
    c.restore();
  }
  // target highlights (drawn unflipped so sparkle rotations are clean)
  if (G.mode !== 'result' && G.mode !== 'title') drawTargetSparkle(c, tNow);
  else if (G.mode === 'title') drawTargetSparkle(c, tNow, true);
}

function drawTargetSparkle(c, tNow, dim) {
  const i = G.round;
  if (G.fishTaken[i]) return;
  const f = L.fish[i];
  const pulse = 0.5 + 0.5 * Math.sin(tNow * 4.2);
  c.save();
  const gr = c.createRadialGradient(f.x, f.y, 6, f.x, f.y, 56);
  const a0 = dim ? 0.20 + 0.10 * pulse : 0.30 + 0.18 * pulse;
  gr.addColorStop(0, 'rgba(255,224,120,' + a0 + ')'); gr.addColorStop(1, 'rgba(255,200,80,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(f.x, f.y, 56, 0, Math.PI * 2); c.fill();
  for (let s = 0; s < 3; s++) {
    const ang = tNow * 0.8 + s * (Math.PI * 2 / 3) + i;
    const rr2 = 40 + 5 * Math.sin(tNow * 3 + s);
    const tw = 0.55 + 0.45 * Math.sin(tNow * 5 + s * 2.1);
    drawStar4(c, f.x + Math.cos(ang) * rr2, f.y + Math.sin(ang) * rr2 * 0.7, 7 + 3 * tw, 0.55 + 0.4 * tw, tNow * (1 + s * 0.3), '#ffe58a');
  }
  drawStar4(c, f.x + 12, f.y - 8, 5 + 2.5 * pulse, 0.6 + 0.4 * pulse, -tNow * 1.2, '#fffbe6');
  c.restore();
}

function drawGrabRing(c, tNow) {
  if (G.mode !== 'grabReady') return;
  const f = L.fish[G.round];
  const u = (G.ring.t % RING_PERIOD) / RING_PERIOD;
  const r = ringRadius(u);
  const dr = Math.abs(r - RING_TARGET_R);
  c.save();
  // dark halo for contrast
  c.fillStyle = 'rgba(20,14,10,.28)'; c.beginPath(); c.arc(f.x, f.y, RING_R0 + 10, 0, Math.PI * 2); c.fill();
  // target ring
  c.strokeStyle = 'rgba(255,226,120,.95)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = -tNow * 30;
  c.beginPath(); c.arc(f.x, f.y, RING_TARGET_R, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);
  // shrinking ring
  let col = '#ffffff', glow = 8;
  if (dr <= 5.2) { col = '#8dff9a'; glow = 18; }
  else if (dr <= 13) { col = '#ffe36e'; glow = 12; }
  c.strokeStyle = col; c.lineWidth = 4.5; c.shadowColor = col; c.shadowBlur = glow;
  c.beginPath(); c.arc(f.x, f.y, r, 0, Math.PI * 2); c.stroke();
  c.shadowBlur = 0;
  // tiny tick marks at cardinal points
  c.fillStyle = 'rgba(255,240,200,.9)';
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2 + Math.PI / 4;
    c.beginPath(); c.arc(f.x + Math.cos(a) * RING_TARGET_R, f.y + Math.sin(a) * RING_TARGET_R, 2.2, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// ============================================================ cat draw
function drawCat(c, tNow) {
  const sp = CAT_POSES[cat.pose] || CAT_POSES.hunt;
  const im = IMG['cat_' + sp.img];
  if (!im || !im.naturalWidth) return;

  // shadow on the ground (stays on floor even when hopping)
  c.save();
  c.fillStyle = 'rgba(16,11,8,0.34)';
  const shScale = 1 - Math.min(0.35, cat.hop / 120);
  c.beginPath(); c.ellipse(cat.x, cat.y + 2, sp.w * 0.34 * shScale, Math.max(7, sp.w * 0.085) * shScale, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  // frozen-hiding aura while guard
  if (cat.pose === 'guard' && (owner.phase === 'look' || owner.phase === 'warn')) {
    c.save();
    const rg = c.createRadialGradient(cat.x, cat.y - 18, 4, cat.x, cat.y - 18, 62);
    rg.addColorStop(0, 'rgba(30,42,60,0.30)'); rg.addColorStop(1, 'rgba(30,42,60,0)');
    c.fillStyle = rg; c.beginPath(); c.ellipse(cat.x, cat.y - 10, 62, 40, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  c.save();
  c.translate(cat.x, cat.y - cat.hop);
  c.rotate(cat.rot);
  c.scale(cat.flip * sp.baseFlip * cat.sx, cat.sy);
  c.drawImage(im, -sp.w / 2, -sp.h - cat.bob, sp.w, sp.h);

  // fish held in mouth
  if (cat.holdFish >= 0 && fishSprites[cat.holdFish]) {
    const fs = fishSprites[cat.holdFish];
    let mx = sp.w * 0.26, my = -sp.h * 0.30;
    if (cat.pose === 'jump') { mx = sp.w * 0.24; my = -sp.h * 0.58; }
    else if (cat.pose === 'happy') { mx = sp.w * 0.22; my = -sp.h * 0.30; }
    const sc = 0.72;
    c.save();
    c.translate(mx, my - cat.bob);
    c.rotate(-0.28);
    c.scale(sc, sc);
    c.drawImage(fs.canvas, -fs.w / 2, -fs.h / 2, fs.w, fs.h);
    c.restore();
  }
  c.restore();

  // floating "…" while frozen and owner is looking (canvas cue)
  if (cat.pose === 'guard' && owner.phase === 'look' && G.mode === 'playing') {
    c.save();
    c.globalAlpha = 0.9;
    c.font = '900 15px ' + FONT; c.textAlign = 'center';
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,250,235,.92)'; c.fillStyle = '#3b4c63';
    const tx = cat.x + 26 * (cat.flip >= 0 ? 1 : -1), ty = cat.y - 58 - ((tNow * 10) % 5);
    c.strokeText('…', tx, ty); c.fillText('…', tx, ty);
    c.restore();
  }
}

function drawSpeedLines(c) {
  if (G.mode !== 'flee') return;
  c.save();
  c.strokeStyle = 'rgba(255,246,224,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * 14;
    const x0 = cat.x + 46 - off * 0.3, y0 = cat.y - 46 + off * 0.9 + cat.hop * 0.4;
    const len = 26 + ((i * 7) % 14);
    c.globalAlpha = 0.35 + 0.25 * Math.sin(G.t * 30 + i);
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + len, y0 - len * 0.85); c.stroke();
  }
  c.restore();
}

// ============================================================ vision cone
function drawVisionCone(c, tNow) {
  if (owner.phase !== 'look' || owner.curPose !== 'front') return;
  const pr = Math.min(1, owner.t / 0.13);
  const cn = L.cone;
  const base = cn.base + Math.sin(tNow * 2.2) * 0.055;
  const half = cn.half + 0.012 * Math.sin(tNow * 8);
  const len = cn.len * pr;
  const ax = cn.ax, ay = cn.ay;
  c.save();
  const g = c.createRadialGradient(ax, ay, 6, ax, ay, len);
  g.addColorStop(0, 'rgba(255,100,66,0.42)');
  g.addColorStop(0.45, 'rgba(255,72,52,0.20)');
  g.addColorStop(1, 'rgba(255,60,45,0)');
  c.beginPath(); c.moveTo(ax, ay); c.arc(ax, ay, len, base - half, base + half); c.closePath();
  c.fillStyle = g; c.fill();
  // edges
  c.strokeStyle = 'rgba(255,128,96,0.8)'; c.lineWidth = 2.2; c.setLineDash([8, 6]); c.lineDashOffset = -tNow * 46;
  c.beginPath();
  c.moveTo(ax, ay); c.lineTo(ax + Math.cos(base - half) * len, ay + Math.sin(base - half) * len);
  c.moveTo(ax, ay); c.lineTo(ax + Math.cos(base + half) * len, ay + Math.sin(base + half) * len);
  c.stroke(); c.setLineDash([]);
  // scanning arcs
  for (let i = 0; i < 2; i++) {
    const rr2 = ((tNow * 0.9 + i * 0.5) % 1) * len + 24;
    if (rr2 > len) continue;
    c.globalAlpha = (1 - rr2 / len) * 0.55;
    c.strokeStyle = '#ffd4bc'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(ax, ay, rr2, base - half * 0.9, base + half * 0.9); c.stroke();
  }
  c.restore();
  // red alert vignette
  const vg = c.createRadialGradient(W / 2, H * 0.48, W * 0.30, W / 2, H * 0.48, H * 0.62);
  vg.addColorStop(0, 'rgba(200,30,20,0)'); vg.addColorStop(1, 'rgba(200,30,20,0.24)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

// ============================================================ particles & floats
function addP(o) {
  if (parts.length > 280) parts.shift();
  parts.push(Object.assign({ type: 'dust', age: 0, life: 0.6, vx: 0, vy: 0, grav: 0, rot: 0, vr: 0, r: 4, color: '#fff', drag: 0 }, o));
}
function spawnDust(x, y, n = 1) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'dust', x: x + randRangeF(-7, 7), y: y + randRangeF(-3, 2), vx: randRangeF(-16, 16), vy: randRangeF(-24, -6), life: randRangeF(0.35, 0.62), r: randRangeF(5, 11) });
  }
}
function spawnStar(x, y, o = {}) {
  addP(Object.assign({ type: 'star', x, y, vx: randRangeF(-46, 46), vy: randRangeF(-70, -16), grav: 70, life: randRangeF(0.45, 0.9), r: randRangeF(5, 10), rot: randRangeF(0, 6), vr: randRangeF(-7, 7), color: '#ffd45c' }, o));
}
function spawnScale(x, y) {
  const cols = ['#e9f2f6', '#f7c8c0', '#ffe08a', '#bcd6e4'];
  addP({ type: 'scale', x: x + randRangeF(-14, 14), y: y + randRangeF(-8, 8), vx: randRangeF(-95, 95), vy: randRangeF(-140, -40), grav: 360, life: randRangeF(0.5, 0.95), r: randRangeF(3, 6), rot: randRangeF(0, 6), vr: randRangeF(-12, 12), color: cols[Math.floor(Math.random() * cols.length)] });
}
function spawnRing(x, y, o = {}) {
  addP(Object.assign({ type: 'ring', x, y, life: 0.42, r0: 12, r1: 96, color: '#fff3c4', width: 4.5 }, o));
}
function addFloat(text, x, y, o = {}) {
  addP(Object.assign({ type: 'text', text, x, y, vy: -24, life: 0.95, size: 22, color: '#fff7d6', stroke: '#3f250f', weight: 900 }, o));
}
function spawnConfetti() {
  const cols = ['#ffd45c', '#ff8a6b', '#8fd0a8', '#9fd0e2', '#fff3dc', '#f0a02a'];
  for (let i = 0; i < 42; i++) {
    addP({ type: 'confetti', x: randRangeF(0, W), y: randRangeF(-H * 0.1, H * 0.2), vx: randRangeF(-30, 30), vy: randRangeF(60, 170), grav: 40, life: randRangeF(1.1, 2.1), r: randRangeF(4, 7), rot: randRangeF(0, 6), vr: randRangeF(-8, 8), color: cols[i % cols.length] });
  }
}

function drawStar4(c, x, y, r, alpha, rot, color) {
  c.save();
  c.translate(x, y); c.rotate(rot || 0); c.globalAlpha *= alpha;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr2 = i % 2 === 0 ? r : r * 0.34;
    const a = i * Math.PI / 4 - Math.PI / 2;
    const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
  c.restore();
}

function updateParts(dt) {
  const pdt = dt * G.timeScale;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.age += pdt;
    if (p.age >= p.life) { parts.splice(i, 1); continue; }
    if (p.type === 'ring') continue;
    p.x += p.vx * pdt; p.y += p.vy * pdt;
    p.vy += (p.grav || 0) * pdt;
    p.rot += (p.vr || 0) * pdt;
  }
}

function drawFx(c) {
  for (const p of parts) {
    const u = p.age / p.life;
    const a = Math.max(0, 1 - u);
    c.save();
    if (p.type === 'dust') {
      c.globalAlpha = a * 0.5; c.fillStyle = '#eadfcd';
      c.beginPath(); c.arc(p.x, p.y, p.r * (0.6 + u * 1.25), 0, Math.PI * 2); c.fill();
    } else if (p.type === 'star') {
      const sc = (0.7 + 0.4 * Math.sin(p.age * 22)) * (1 - u * 0.45);
      drawStar4(c, p.x, p.y, p.r * sc, a, p.rot, p.color);
    } else if (p.type === 'scale') {
      c.globalAlpha = a * 0.95; c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.color; c.beginPath(); c.ellipse(0, 0, p.r, p.r * 0.46, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(60,70,80,.35)'; c.lineWidth = 0.8; c.stroke();
    } else if (p.type === 'ring') {
      const rr2 = lerp(p.r0, p.r1, easeOut(u));
      c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = p.color; c.lineWidth = p.width * (1 - u * 0.6);
      c.beginPath(); c.arc(p.x, p.y, rr2, 0, Math.PI * 2); c.stroke();
    } else if (p.type === 'confetti') {
      c.globalAlpha = Math.min(1, a * 2); c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.color; c.fillRect(-p.r / 2, -p.r * 0.8, p.r, p.r * 1.6);
    } else if (p.type === 'text') {
      const pop = 1 + 0.32 * Math.max(0, 1 - p.age / 0.13);
      c.globalAlpha = u > 0.68 ? Math.max(0, (1 - u) / 0.32) : 1;
      c.translate(p.x, p.y);
      c.scale(pop, pop);
      c.font = p.weight + ' ' + p.size + 'px ' + FONT;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = Math.max(4, p.size * 0.24); c.strokeStyle = p.stroke;
      c.strokeText(p.text, 0, -p.vy * p.age);
      c.fillStyle = p.color;
      c.fillText(p.text, 0, -p.vy * p.age);
    }
    c.restore();
  }
}

function drawTouchRing(c, tNow) {
  if (!input.down || !input.hasPos) return;
  const sr = stage.getBoundingClientRect();
  const x = ((input.x - sr.left) / sr.width) * W;
  const y = ((input.y - sr.top) / sr.height) * H;
  if (y < H * 0.72) return; // only show in the lower hold area
  c.save();
  c.globalAlpha = G.holding ? 0.75 : 0.4;
  c.strokeStyle = '#ffe9b8'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x, y, 28 + Math.sin(tNow * 6) * 2, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,233,184,' + (G.holding ? 0.22 : 0.1) + ')';
  c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ============================================================ banners & bubbles
let bannerT = 0;
function showBanner(main, sub, dur, kind) {
  elBannerMain.textContent = main;
  elBannerSub.textContent = sub || '';
  elBanner.dataset.kind = kind || '';
  elBanner.classList.add('show');
  bannerT = dur;
}
function hideBanner() { elBanner.classList.remove('show'); bannerT = 0; }

function showBubble(kind, text, dur) {
  elBubble.dataset.kind = kind;
  elBubble.textContent = text;
  elBubble.classList.add('show');
  owner.bubbleT = dur;
}
function hideBubble() {
  elBubble.classList.remove('show');
  owner.bubbleT = 0;
}

// ============================================================ HUD helpers
const hudCache = { time: '', hearts: -1, slots: '', progPct: -1, progH: -1, muted: null };
function syncHearts(pulseIdx) {
  const kids = elHearts.children;
  for (let i = 0; i < kids.length; i++) {
    const lost = i >= G.hearts;
    kids[i].classList.toggle('lost', lost);
    if (pulseIdx === true && lost) {
      kids[i].classList.remove('pop'); void kids[i].offsetWidth; kids[i].classList.add('pop');
    }
  }
  elHearts.setAttribute('aria-label', '기회 ' + G.hearts + '번');
}
function syncSlots() {
  const kids = elFishSlots.children;
  for (let i = 0; i < kids.length; i++) {
    const taken = G.fishTaken[i];
    kids[i].classList.toggle('taken', taken);
    const isTarget = !taken && i === G.round && (G.mode === 'playing' || G.mode === 'grabReady' || G.mode === 'caught' || G.mode === 'flee' || G.mode === 'grabCut');
    kids[i].classList.toggle('target', isTarget);
  }
  const n = G.fishTaken.filter(Boolean).length;
  elFishSlots.setAttribute('aria-label', '훔친 생선 ' + n + ' / 3');
}
function syncHud() {
  const tStr = G.timeLeft.toFixed(1);
  if (tStr !== hudCache.time) {
    hudCache.time = tStr;
    elTimeVal.textContent = tStr;
    elTimeBar.style.width = clamp(G.timeLeft / TOTAL_TIME * 100, 0, 100) + '%';
    const low = G.timeLeft <= 5;
    elTimeBar.classList.toggle('low', low);
    elTimerBox.classList.toggle('low', low);
  }
  if (G.hearts !== hudCache.hearts) {
    hudCache.hearts = G.hearts;
    syncHearts(false);
  }
  const prog = Math.round(G.prog);
  if (prog !== hudCache.progPct) {
    hudCache.progPct = prog;
    elProgFill.style.height = prog + '%';
    elProgKnob.style.bottom = prog + '%';
    elProgPct.textContent = prog + '%';
  }
  const flash = G.flash > 0.01 ? G.flash : 0;
  elFlash.style.opacity = flash.toFixed(3);
}

function updateMuteUi() {
  elMute.classList.toggle('muted', muted);
  elMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
}

// ============================================================ game flow
let stateReady = false;

function startGame() {
  unlockAudio();
  sndPress();
  elTitle.classList.add('hidden');
  elHud.classList.remove('hidden');
  elProgWrap.classList.remove('hidden');
  elTip.classList.remove('hidden', 'dim');
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  G.round = 0; G.stolen = 0; G.hearts = MAX_HEARTS; G.caught = 0; G.perfects = 0;
  G.timeLeft = TOTAL_TIME; G.prog = 0; G.fishTaken = [false, false, false];
  G.result = null; G.resultShown = false; G.resultShowT = 0;
  G.shake = 0; G.flash = 0; G.timeScale = 1; G.grabQ = '';
  G.stepCount = 0; G.warnCount = 0; G.lookCount = 0;
  G.holding = input.down;
  elBubble.dataset.last = '';
  syncHearts(false);
  beginRound(0, true);
  playVoice('kitten_mew', 0.32, 1.05);
}

function beginRound(i, isFirst) {
  G.round = i; G.prog = 0;
  G.mode = 'playing'; G.modeT = 0;
  G.holding = input.down;
  G.footT = 0.06; G.heartT = 0.25;
  cat.holdFish = -1; cat.hop = 0; cat.rot = 0; cat.flip = 1; cat.flipTarget = 1; cat.sx = 1; cat.sy = 1; cat.bob = 0;
  snapCat();
  cat.pose = G.holding ? 'hunt' : 'guard';
  ownerReset();
  hideGrabTag();
  hideBubble();
  showBanner(ROUNDS[i].label, i === 0 ? '꾹 눌러 살금살금 · 돌아보기 전 손 떼기!' : (i === 1 ? '이번엔 고등어다!' : '특대 도미, 마지막 한 마리!'), 1.2, 'round');
  sndRoundStart();
  G.flash = 0;
  syncSlots();
}

function ownerReset() {
  owner.phase = 'back'; owner.t = 0; owner.turn = 0; owner.turnTarget = 0;
  owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
  owner.grace = 0; owner.isFake = false; owner.swingT = 0;
  startBack();
}

function schedulePlan() {
  const R = ROUNDS[G.round];
  owner.plan = [];
  if (rnd() < R.fake) {
    owner.plan.push('warnFake');
    if (rnd() < R.dbl) owner.plan.push('warnReal');
  } else {
    owner.plan.push('warnReal');
  }
}
function startBack(durOverride) {
  const R = ROUNDS[G.round];
  owner.phase = 'back'; owner.t = 0; owner.turnTarget = 0; owner.isFake = false;
  let spec = null;
  if (owner.script.length) { spec = owner.script.shift(); owner.spec = spec; } else { owner.spec = null; }
  if (spec) {
    owner.dur = spec.safe != null ? spec.safe : randRange(R.safe[0], R.safe[1]);
    owner.plan = spec.kind === 'fake' ? ['warnFake'] : spec.kind === 'fake2' ? ['warnFake', 'warnReal'] : ['warnReal'];
  } else {
    owner.dur = durOverride != null ? durOverride : randRange(R.safe[0], R.safe[1]);
    owner.plan = []; schedulePlan();
  }
}
function startWarn() {
  const R = ROUNDS[G.round];
  const kind = owner.plan.shift() || 'warnReal';
  owner.isFake = kind === 'warnFake';
  owner.phase = 'warn'; owner.t = 0;
  owner.dur = owner.spec && owner.spec.warn != null ? owner.spec.warn : randRange(R.warn[0], R.warn[1]) * (owner.isFake ? 0.94 : 1);
  owner.turnTarget = 0.62;
  showBubble('warn', '음?', Math.max(0.5, owner.dur * 0.9));
  sndWarn(owner.dur);
  G.warnCount++;
}
function startLook() {
  const R = ROUNDS[G.round];
  owner.phase = 'look'; owner.t = 0; owner.isFake = false;
  owner.dur = owner.spec && owner.spec.look != null ? owner.spec.look : randRange(R.look[0], R.look[1]);
  owner.turnTarget = 1;
  owner.grace = 0.12;
  showBubble('look', '!', 0.85);
  sndLook();
  G.lookCount++;
}
function startReturn() {
  const R = ROUNDS[G.round];
  owner.phase = 'ret'; owner.t = 0;
  owner.dur = owner.spec && owner.spec.ret != null ? owner.spec.ret : R.ret;
  owner.turnTarget = 0;
  hideBubble();
}
function fakeEnd() {
  showBubble('fake', '…뭐야', 0.8);
  sndFake();
  owner.phase = 'back'; owner.t = 0; owner.turnTarget = 0; owner.isFake = false;
  owner.dur = owner.plan.length ? 0.42 : randRange(0.55, 0.9);
  if (!owner.plan.length) { owner.spec = null; schedulePlan(); }
}

function ownerUpdate(dt) {
  owner.t += dt;
  if (owner.phase === 'back') {
    if (owner.t >= owner.dur) startWarn();
  } else if (owner.phase === 'warn') {
    if (owner.t >= owner.dur) { if (owner.isFake) fakeEnd(); else startLook(); }
  } else if (owner.phase === 'look') {
    if (owner.t >= owner.dur) startReturn();
  } else if (owner.phase === 'ret') {
    if (owner.t >= owner.dur) startBack();
  }
}

function snapCat() {
  const pos = pathPos(G.prog);
  cat.x = pos.x; cat.y = pos.y; cat.tx = pos.x; cat.ty = pos.y;
}

function updateCat(dt, moving) {
  const pos = pathPos(G.prog);
  const kk = Math.min(1, dt * 16);
  cat.x += (pos.x - cat.x) * kk;
  cat.y += (pos.y - cat.y) * kk;
  cat.flipTarget = pos.dx < -10 ? -1 : 1;
  cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 13);
  if (cat.pose === 'hunt') {
    if (moving) {
      cat.bob = Math.abs(Math.sin(G.t * 13)) * 3.4;
      cat.sx = 1 + Math.sin(G.t * 13) * 0.022;
      cat.sy = 1 - Math.sin(G.t * 13) * 0.018;
      cat.rot = Math.sin(G.t * 13) * 0.014;
    } else {
      const ph = (G.ring.t % RING_PERIOD) / RING_PERIOD;
      cat.bob = Math.abs(Math.sin(ph * Math.PI)) * 4;
      cat.sx = 1; cat.sy = 1; cat.rot = 0;
    }
  } else if (cat.pose === 'guard') {
    cat.bob = Math.sin(G.t * 2.6) * 0.8;
    cat.sx = 1 + Math.sin(G.t * 2.6) * 0.012;
    cat.sy = 1 + Math.sin(G.t * 2.6) * 0.02;
    cat.rot = 0;
  } else if (cat.pose === 'curious') {
    cat.bob = Math.sin(G.t * 2.2) * 1.0;
    cat.sx = 1 + Math.sin(G.t * 2.2) * 0.012;
    cat.sy = 1;
    cat.rot = Math.sin(G.t * 1.1) * 0.018;
  } else if (cat.pose === 'happy') {
    cat.bob = Math.abs(Math.sin(G.t * 5.5)) * 4.5;
    cat.sx = 1 + Math.sin(G.t * 5.5) * 0.02;
    cat.sy = 1 - Math.sin(G.t * 5.5) * 0.02;
    cat.rot = Math.sin(G.t * 2.75) * 0.05;
  } else if (cat.pose === 'sulk') {
    cat.bob = Math.sin(G.t * 1.8) * 0.8;
    cat.sx = 1; cat.sy = 1; cat.rot = 0;
  }
}

function stepTitle(dt) {
  cat.pose = 'curious';
  cat.x = L.way[0].x; cat.y = H * 0.824; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.holdFish = -1;
  updateCat(dt, false);
}

function stepPlaying(dt) {
  G.modeT += dt;
  ownerUpdate(dt);
  if (owner.phase === 'look') {
    if (owner.grace > 0) owner.grace = Math.max(0, owner.grace - dt);
    if (G.holding && owner.grace <= 0) { triggerCaught(); return; }
  }
  const canMove = G.holding;
  if (canMove) {
    G.prog = Math.min(100, G.prog + SPEED * dt);
    G.footT -= dt;
    if (G.footT <= 0) {
      G.footT = 0.235;
      G.stepAlt = 1 - G.stepAlt;
      sndStep(G.stepAlt);
      spawnDust(cat.x - 14 * cat.flip, cat.y + 2, 1);
      if (G.stepCount++ === 0) vibrate(6);
    }
    cat.pose = 'hunt';
    if (G.prog >= 100) { G.prog = 100; enterGrabReady(); return; }
  } else {
    cat.pose = 'guard';
    if (owner.phase === 'warn' || owner.phase === 'look') {
      G.heartT -= dt;
      if (G.heartT <= 0) { G.heartT = owner.phase === 'look' ? 0.46 : 0.58; sndHeartbeat(owner.phase === 'look'); }
    } else {
      G.heartT = 0.2;
    }
  }
  updateCat(dt, canMove);
  G.timeLeft -= dt;
  if (G.timeLeft <= 0) { G.timeLeft = 0; endGame('timeout'); return; }
  if (G.modeT > 4.0 && !elTip.classList.contains('dim')) elTip.classList.add('dim');
}

function enterGrabReady() {
  const wasWarn = owner.phase === 'warn';
  G.mode = 'grabReady'; G.modeT = 0; G.ring.t = 0;
  cat.pose = 'hunt'; cat.flipTarget = -1;
  owner.phase = 'grab'; owner.turnTarget = 0;
  if (wasWarn) { showBubble('fake', '…뭐야', 0.8); sndFake(); } else hideBubble();
  const tf = L.fish[G.round];
  elGrabTag.style.left = (tf.x / W * 100).toFixed(1) + '%';
  elGrabTag.style.top = ((tf.y + 66) / H * 100).toFixed(1) + '%';
  elGrabTag.classList.remove('hidden');
  sndBell();
  playVoice('kitten_mew', 0.35, 1.2);
  spawnStar(L.fish[G.round].x, L.fish[G.round].y - 30, { r: 9, life: 0.8 });
}

function stepGrabReady(dt) {
  G.modeT += dt;
  G.ring.t += dt;
  G.timeLeft -= dt;
  if (G.timeLeft <= 0) { G.timeLeft = 0; endGame('timeout'); return; }
  updateCat(dt, false);
}

function grabNow() {
  if (G.mode !== 'grabReady') return;
  const u = (G.ring.t % RING_PERIOD) / RING_PERIOD;
  const r = ringRadius(u);
  const dr = Math.abs(r - RING_TARGET_R);
  const q = dr <= 5.2 ? 'perfect' : dr <= 13 ? 'good' : 'ok';
  startGrabCut(q);
}

function startGrabCut(q) {
  const fi = G.round;
  const f = L.fish[fi];
  G.mode = 'grabCut'; G.modeT = 0; G.grabQ = q;
  owner.phase = 'grab'; owner.turnTarget = 0; hideBubble();
  elGrabTag.classList.add('hidden');
  G.cut = {
    q, fi,
    from: { x: cat.x, y: cat.y },
    fish: { x: f.x, y: f.y },
    stall: { x: L.way[3].x, y: L.way[3].y },
    caught: false, reacted: false,
  };
  cat.pose = 'jump';
  G.timeScale = 0.35;
  sndWhooshSmall();
  vibrate(10);
}

function doCatchImpact(cut) {
  cut.caught = true;
  G.stolen = Math.min(3, G.stolen + 1);
  G.fishTaken[cut.fi] = true;
  const f = cut.fish;
  G.flash = 0.34; G.shake = 0.55;
  spawnRing(f.x, f.y, { r0: 12, r1: 96, life: 0.42, color: '#fff3c4', width: 4.5 });
  for (let i = 0; i < 20; i++) spawnStar(f.x + randRangeF(-20, 20), f.y + randRangeF(-14, 14), {});
  for (let i = 0; i < 14; i++) spawnScale(f.x, f.y);
  addFloat('탁! 반짝!', f.x, f.y - 34, { size: 26, color: '#fff7d6', stroke: '#3f250f', life: 0.95, vy: -24 });
  if (cut.q === 'perfect') {
    G.perfects++;
    G.timeLeft = Math.min(TOTAL_TIME, G.timeLeft + 1.5);
    addFloat('완벽한 앞발! +1.5초', f.x, f.y - 68, { size: 18, color: '#ffe36e', stroke: '#5a3005', life: 1.2, vy: -18 });
  } else if (cut.q === 'good') {
    G.timeLeft = Math.min(TOTAL_TIME, G.timeLeft + 0.6);
    addFloat('좋아! +0.6초', f.x, f.y - 68, { size: 17, color: '#ffe36e', stroke: '#5a3005', life: 1.0, vy: -18 });
  }
  sndGrab(cut.q);
  playVoice('meow', 0.42, 1.1);
  vibrate([10, 24, 16]);
  syncSlots();
}

function ownerReactGrab() {
  owner.phase = 'caught'; owner.t = 0; owner.turnTarget = 1; owner.swingT = 0;
  showBubble('caught', '야!! 내 생선!!', 0.72);
  sndOwnerYell();
  G.shake = Math.max(G.shake, 0.5);
}

function stepGrabCut(dt) {
  G.modeT += dt;
  const t = G.modeT;
  const c = G.cut;
  if (t > 0.24) G.timeScale = 1;
  if (t < 0.32) {
    const u = easeOut(Math.min(1, t / 0.32));
    cat.pose = 'jump';
    cat.flipTarget = c.fish.x < c.from.x ? -1 : 1;
    cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 26);
    cat.x = lerp(c.from.x, c.fish.x, u);
    cat.y = lerp(c.from.y, c.fish.y + 34, u) - Math.sin(u * Math.PI) * 40;
    cat.hop = 0; cat.rot = -0.2 * Math.sin(u * Math.PI) * (cat.flip < 0 ? -1 : 1);
    cat.sx = 1 + 0.16 * Math.sin(u * Math.PI); cat.sy = cat.sx; cat.bob = 0;
    if (!c.caught && t >= 0.17) doCatchImpact(c);
  } else if (t < 0.62) {
    const u = easeInOut(Math.min(1, (t - 0.32) / 0.30));
    cat.pose = 'jump';
    cat.x = lerp(c.fish.x, c.stall.x, u);
    cat.y = lerp(c.fish.y + 34, c.stall.y, u) - Math.sin(u * Math.PI) * 24;
    cat.rot = 0.1 * Math.sin(u * Math.PI);
    cat.sx = 1; cat.sy = 1;
    cat.holdFish = c.fi;
    if (!c.reacted && t >= 0.42) { c.reacted = true; ownerReactGrab(); }
  } else {
    startFlee();
  }
}

function startFlee() {
  G.mode = 'flee'; G.modeT = 0;
  G.cut = { fi: G.round, from: { x: cat.x, y: cat.y }, to: { x: L.way[0].x, y: L.way[0].y } };
  cat.pose = 'jump'; cat.holdFish = G.round; cat.flipTarget = -1;
  showBubble('flee', '거기 서!! 이 도둑고양이야!', 1.1);
  showBanner('도주!!', '냠냠! 한 마리 더!', 0.85, 'flee');
  sndFlee(); playVoice('chatter', 0.45, 1.15);
  G.shake = Math.max(G.shake, 0.4);
  G.footT = 0.08;
  hideGrabTag();
}

function stepFlee(dt) {
  G.modeT += dt;
  const c = G.cut;
  const D = 0.95;
  const u = Math.min(1, G.modeT / D);
  const e = easeInOut(u);
  cat.pose = 'jump';
  cat.flipTarget = -1;
  cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 20);
  cat.x = lerp(c.from.x, c.to.x, e) + Math.sin(u * Math.PI * 3) * 14;
  cat.y = lerp(c.from.y, c.to.y, e);
  cat.hop = Math.abs(Math.sin(u * Math.PI * 3)) * 42;
  cat.rot = Math.sin(u * Math.PI * 6) * 0.10;
  cat.sx = 1; cat.sy = 1; cat.holdFish = c.fi;
  G.footT -= dt;
  if (G.footT <= 0) { G.footT = 0.12; spawnDust(cat.x + randRangeF(-8, 8), cat.y + 2, 2); }
  if (u >= 1) finishFlee();
}

function finishFlee() {
  cat.hop = 0; cat.rot = 0; cat.flip = 1; cat.flipTarget = 1;
  spawnDust(cat.x, cat.y + 2, 4);
  if (G.stolen >= 3) { endGame('win'); return; }
  beginRound(G.stolen, false);
}

function triggerCaught() {
  if (G.mode !== 'playing') return;
  G.hearts = Math.max(0, G.hearts - 1);
  G.caught++;
  G.holding = false;
  G.mode = 'caught'; G.modeT = 0;
  G.shake = 1.0; G.flash = 0.6;
  const cp = checkpointFor(G.prog);
  G.cut = { cp, to: pathPos(cp), from: { x: cat.x, y: cat.y }, landed: false };
  owner.phase = 'caught'; owner.t = 0; owner.turnTarget = 1; owner.swingT = 0;
  showBubble('caught', '야!! 이 도둑고양이야!', 1.5);
  showBanner('들켰다!', '기회 −1 · 뒤로 튕겨남', 1.0, 'caught');
  sndCaught(); playVoice('hiss', 0.5, 1.05);
  vibrate([30, 40, 60]);
  cat.pose = 'angry'; cat.flipTarget = 1; cat.rot = 0; cat.sx = 1.05; cat.sy = 1.05; cat.bob = 0; cat.hop = 0; cat.holdFish = -1;
  syncHearts(true);
  hudCache.hearts = G.hearts;
  syncSlots();
  G.heartT = 0.3;
}

function stepCaught(dt) {
  G.modeT += dt;
  const c = G.cut;
  const t = G.modeT;
  const D = 1.58;
  if (t < 0.22) {
    cat.pose = 'angry';
    cat.rot = Math.sin(t * 90) * 0.05;
    cat.sx = 1.06 + Math.sin(t * 70) * 0.03; cat.sy = 1.06 - Math.sin(t * 70) * 0.03;
  } else if (t < 0.74) {
    const u = (t - 0.22) / 0.52;
    const e = easeOut(u);
    cat.pose = 'jump';
    cat.flip += (1 - cat.flip) * Math.min(1, dt * 22);
    cat.x = lerp(c.from.x, c.to.x, e);
    cat.y = lerp(c.from.y, c.to.y, e) - Math.sin(u * Math.PI) * 42;
    cat.rot = -0.28 * Math.sin(u * Math.PI);
    cat.sx = 1; cat.sy = 1; cat.bob = 0;
    if (!c.landed && u >= 0.86) {
      c.landed = true;
      spawnDust(c.to.x, c.to.y + 2, 5);
      G.shake = Math.max(G.shake, 0.36);
      sndThud();
    }
  } else {
    if (!c.landed) {
      c.landed = true;
      spawnDust(c.to.x, c.to.y + 2, 5);
      G.shake = Math.max(G.shake, 0.36);
      sndThud();
    }
    cat.pose = 'sulk'; cat.rot = 0; cat.bob = Math.sin(G.t * 1.8) * 0.8;
  }
  if (t >= D) {
    if (G.hearts <= 0) { endGame('caught_out'); return; }
    // resume at checkpoint
    G.prog = c.cp;
    G.mode = 'playing'; G.modeT = 0;
    snapCat();
    cat.pose = 'guard'; cat.rot = 0; cat.sx = 1; cat.sy = 1; cat.hop = 0;
    owner.phase = 'back'; owner.t = 0; owner.turn = 0; owner.turnTarget = 0;
    owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
    owner.plan = []; owner.spec = null;
    startBack(randRange(2.0, 2.4));
    hideBubble();
    showBanner('휴… 살금살금', '다시 기회! 손을 떼면 얼음', 0.9, 'round');
    G.heartT = 0.35;
  }
}

function computeRank() {
  const t = G.timeLeft;
  if (G.stolen >= 3) {
    if (G.caught === 0 && t >= 12) return 'S';
    if (G.caught <= 1 && t >= 4) return 'A';
    return 'B';
  }
  if (G.stolen >= 1) return 'C';
  return 'F';
}

function endGame(reason) {
  if (G.mode === 'result') return;
  G.mode = 'result'; G.modeT = 0;
  G.holding = false;
  G.resultShown = false; G.resultShowT = 0;
  const rank = computeRank();
  G.result = { reason, rank, timeLeft: G.timeLeft, stolen: G.stolen, caught: G.caught, perfects: G.perfects };
  hideBubble(); hideGrabTag(); hideBanner();
  owner.phase = 'idle'; owner.turnTarget = 0; owner.curPose = 'back';
  if (reason === 'win') {
    cat.pose = 'happy'; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.rot = 0; cat.holdFish = -1;
    G.shake = 0.3;
    spawnConfetti();
    sndFanfare(); playVoice('purr', 0.4, 1.0);
  } else {
    cat.pose = 'sulk'; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.rot = 0; cat.holdFish = -1;
    sndFail(); playVoice('grumble', 0.45, 1.0);
  }
  fillResult();
  // best record
  let prev = null;
  try { prev = JSON.parse(localStorage.getItem('fishHeist.best') || 'null'); } catch (e) {}
  G.savedBest = prev;
  const cur = { rank, caught: G.caught, timeLeft: G.timeLeft, stolen: G.stolen };
  const better = !prev || RANK_ORDER[rank] > RANK_ORDER[prev.rank] || (rank === prev.rank && G.caught < prev.caught);
  G.newBest = better;
  if (better) { try { localStorage.setItem('fishHeist.best', JSON.stringify(cur)); } catch (e) {} }
  updateBestLine();
  G.resultShowT = 0;
}

function updateBestLine() {
  const prev = G.savedBest;
  if (G.newBest) elBestLine.textContent = '🏆 최고 기록 갱신! ' + G.result.rank + '등급';
  else if (prev) elBestLine.textContent = '최고 기록: ' + prev.rank + '등급 (들킨 ' + prev.caught + '번)';
  else elBestLine.textContent = '';
}

function fillResult() {
  const r = G.result;
  const R = RANKS[r.rank];
  elRankBadge.textContent = R.seal;
  elRankBadge.dataset.rank = r.rank;
  elRankTitle.textContent = R.title;
  elRankSub.textContent = R.sub;
  elStatStolen.textContent = String(G.stolen);
  elStatCaught.textContent = String(G.caught);
  elStatTime.textContent = G.timeLeft.toFixed(1);
  elStatPerfect.textContent = String(G.perfects);
  const imgs = elResultFish.querySelectorAll('img');
  imgs.forEach((im, i) => im.classList.toggle('ghost', !G.fishTaken[i]));
  elResult.dataset.rank = r.rank;
  elResult.dataset.reason = r.reason;
}

function showResultOverlay() {
  G.resultShown = true;
  elResult.classList.add('show');
  elResult.setAttribute('aria-hidden', 'false');
  elAgainBtn.focus({ preventScroll: true });
}

function stepResult(dt) {
  G.modeT += dt;
  G.resultShowT += dt;
  if (!G.resultShown && G.resultShowT >= 0.75) showResultOverlay();
  // idle cat animation
  if (cat.pose === 'happy') {
    cat.bob = Math.abs(Math.sin(G.t * 5.5)) * 4.5;
    cat.sx = 1 + Math.sin(G.t * 5.5) * 0.02; cat.sy = 1 - Math.sin(G.t * 5.5) * 0.02; cat.rot = Math.sin(G.t * 2.75) * 0.05;
  } else if (cat.pose === 'sulk') {
    cat.bob = Math.sin(G.t * 1.8) * 0.8;
  }
}

function restart() {
  unlockAudio();
  if (G.mode !== 'result') return;
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  G.round = 0; G.stolen = 0; G.hearts = MAX_HEARTS; G.caught = 0; G.perfects = 0;
  G.timeLeft = TOTAL_TIME; G.prog = 0; G.fishTaken = [false, false, false];
  G.result = null; G.resultShown = false; G.resultShowT = 0;
  G.shake = 0; G.flash = 0; G.timeScale = 1; G.grabQ = '';
  G.holding = input.down;
  G.stepCount = 0;
  elTip.classList.remove('dim');
  syncHearts(false);
  syncSlots();
  beginRound(0, false);
  sndPress();
}

function backToTitle() {
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  elHud.classList.add('hidden');
  elProgWrap.classList.add('hidden');
  elTip.classList.add('hidden');
  elGrabTag.classList.add('hidden');
  hideBubble(); hideBanner();
  elTitle.classList.remove('hidden');
  G.mode = 'title'; G.modeT = 0; G.holding = false; G.prog = 0; G.result = null;
  G.shake = 0; G.flash = 0; G.timeScale = 1;
  owner.phase = 'idle'; owner.turnTarget = 0; owner.turn = 0; owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
  cat.holdFish = -1; cat.hop = 0; cat.rot = 0;
  snapCat();
}

// ============================================================ input
function onPointerDown(ev) {
  const tgt = ev.target;
  if (tgt && tgt.closest && tgt.closest('#muteBtn')) return;
  if (G.mode === 'result') return; // overlay buttons only
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  ev.preventDefault();
  unlockAudio();
  input.x = ev.clientX; input.y = ev.clientY; input.hasPos = true;
  if (G.mode === 'title') {
    if (input.down) return;
    input.down = true; input.id = ev.pointerId;
    startGame();
    return;
  }
  if (input.down) return;
  input.down = true; input.id = ev.pointerId;
  if (G.mode === 'grabReady') { grabNow(); return; }
  if (G.mode === 'playing') {
    G.holding = true;
    cat.pose = 'hunt';
    G.footT = Math.min(G.footT, 0.04);
    // immediate catch if pressing while owner is looking (no grace left)
    if (owner.phase === 'look' && owner.grace <= 0) triggerCaught();
    return;
  }
  // grabCut / flee / caught : ignored for gameplay
}
function onPointerMove(ev) {
  input.x = ev.clientX; input.y = ev.clientY;
}
function onPointerUp(ev) {
  if (input.id != null && ev.pointerId !== input.id) return;
  input.down = false; input.id = null; input.hasPos = false;
  if (G.mode === 'playing') {
    G.holding = false;
    if (cat.pose === 'hunt') cat.pose = 'guard';
  } else if (G.mode === 'grabReady') {
    // no-op: tap already handled at pointerdown
  }
  G.holding = false;
}
function releaseAll() {
  input.down = false; input.id = null; input.hasPos = false;
  G.holding = false;
}

stage.addEventListener('pointerdown', onPointerDown, { passive: false });
window.addEventListener('pointermove', onPointerMove, { passive: true });
window.addEventListener('pointerup', onPointerUp, { passive: false });
window.addEventListener('pointercancel', onPointerUp, { passive: false });
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
stage.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());

// keyboard fallback (desktop)
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
    if (e.target && e.target.tagName === 'BUTTON') return;
    e.preventDefault();
    onPointerDown({ target: stage, pointerType: 'key', button: 0, pointerId: 99, clientX: cssW / 2, clientY: cssH * 0.62, preventDefault() {} });
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
    if (e.target && e.target.tagName === 'BUTTON') return;
    onPointerUp({ pointerId: 99 });
  }
});

elMute.addEventListener('pointerdown', (e) => { e.stopPropagation(); }, { passive: true });
elMute.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.85;
  try { localStorage.setItem('fishHeist.muted', muted ? '1' : '0'); } catch (err) {}
  updateMuteUi();
  if (!muted) sndPress();
});
elAgainBtn.addEventListener('click', (e) => { e.stopPropagation(); restart(); });
elTitleBtn.addEventListener('click', (e) => { e.stopPropagation(); backToTitle(); });
elShareBtn.addEventListener('click', (e) => { e.stopPropagation(); shareCard(); });
elAgainBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
elTitleBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
elShareBtn.addEventListener('pointerdown', (e) => e.stopPropagation());

function hideGrabTag() { elGrabTag.classList.add('hidden'); }

// ============================================================ result share card
function roundRectPath(c, x, y, w, h, r) { rr(c, x, y, w, h, r); }

function buildShareCard() {
  const CW = 750, CH = 1050;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const c = cv.getContext('2d');
  const r = G.result || { rank: 'B' };

  // paper bg
  let g = c.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, '#fff8ea'); g.addColorStop(1, '#f1dcb8');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  // watercolor blobs
  const blobs = [[90, 110, 190, 'rgba(255,164,120,.22)'], [660, 180, 220, 'rgba(120,170,190,.20)'], [120, 930, 230, 'rgba(240,190,90,.24)'], [640, 900, 200, 'rgba(230,120,110,.16)']];
  blobs.forEach(([x, y, rad, col]) => {
    const rg = c.createRadialGradient(x, y, 10, x, y, rad);
    rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  });
  // frame
  c.strokeStyle = 'rgba(107,74,38,.55)'; c.lineWidth = 4; roundRectPath(c, 26, 26, CW - 52, CH - 52, 30); c.stroke();
  c.strokeStyle = 'rgba(107,74,38,.25)'; c.lineWidth = 2; roundRectPath(c, 38, 38, CW - 76, CH - 76, 22); c.stroke();

  // header
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#8a5a2a'; c.font = '800 24px ' + FONT;
  c.fillText('길냥이 메이커 · 미니게임 프로토타입', CW / 2, 88);
  c.fillStyle = '#3b2615'; c.font = '900 62px ' + FONT;
  c.fillText('생선가게 몰래 서리', CW / 2, 162);

  // scene strip
  const sx0 = 70, sy0 = 214, sw = CW - 140, sh = 250;
  c.save();
  roundRectPath(c, sx0, sy0, sw, sh, 22); c.clip();
  const bg = IMG.bg;
  if (bg && bg.naturalWidth) {
    const sc = Math.max(sw / bg.naturalWidth, sh / bg.naturalHeight);
    c.drawImage(bg, sx0 + (sw - bg.naturalWidth * sc) / 2 - 40, sy0 + (sh - bg.naturalHeight * sc) / 2, bg.naturalWidth * sc, bg.naturalHeight * sc);
  } else { c.fillStyle = '#6b4a2e'; c.fillRect(sx0, sy0, sw, sh); }
  c.fillStyle = 'rgba(20,14,10,.18)'; c.fillRect(sx0, sy0, sw, sh);
  // fish on the strip
  const fishXs = [250, 380, 515];
  FISH.forEach((def, i) => {
    if (!G.fishTaken[i]) return;
    const sp = buildFishSprite(def, 150, 2, true);
    c.drawImage(sp.canvas, fishXs[i] - sp.w / 2, sy0 + sh / 2 - sp.h / 2 + 6, sp.w, sp.h);
  });
  c.restore();
  c.strokeStyle = 'rgba(70,45,22,.65)'; c.lineWidth = 4; roundRectPath(c, sx0, sy0, sw, sh, 22); c.stroke();

  // rank seal
  const R = RANKS[r.rank] || RANKS.B;
  const cx = CW / 2, cy = 560;
  const sealCols = { S: ['#ffd45c', '#e08a12', '#b86605'], A: ['#9db9cf', '#587a94', '#3c5b73'], B: ['#d9a066', '#9a6230', '#70461f'], C: ['#9fb59b', '#61805d', '#46634a'], F: ['#9a938c', '#5c5651', '#403c38'] }[r.rank] || ['#d9a066', '#9a6230', '#70461f'];
  c.save();
  c.translate(cx, cy); c.rotate(-0.06);
  const sg = c.createLinearGradient(-70, -70, 70, 70);
  sg.addColorStop(0, sealCols[0]); sg.addColorStop(0.7, sealCols[1]); sg.addColorStop(1, sealCols[2]);
  c.fillStyle = 'rgba(60,35,12,.18)'; c.beginPath(); c.arc(0, 7, 84, 0, Math.PI * 2); c.fill();
  c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 84, 0, Math.PI * 2); c.fill();
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke();
  c.fillStyle = '#fff'; c.font = '900 112px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 0; c.shadowOffsetY = 4;
  c.fillText(R.seal, 0, 6);
  c.shadowOffsetY = 0;
  c.restore();

  // rank title & sub
  c.fillStyle = '#3b2615'; c.font = '900 46px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(R.title, CW / 2, 690);
  c.fillStyle = '#7a5a3a'; c.font = '700 24px ' + FONT;
  c.fillText(R.sub, CW / 2, 736);

  // stats row
  const stats = [['훔친 생선', G.stolen + ' / 3'], ['들킨 횟수', G.caught + '번'], ['남은 시간', G.timeLeft.toFixed(1) + '초'], ['완벽한 앞발', G.perfects + '번']];
  stats.forEach(([cap, val], i) => {
    const bx = 70 + i * 155, by = 782, bw = 145, bh = 92;
    c.fillStyle = 'rgba(255,255,255,.62)'; roundRectPath(c, bx, by, bw, bh, 16); c.fill();
    c.strokeStyle = 'rgba(120,85,45,.3)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8a6a4a'; c.font = '800 19px ' + FONT; c.fillText(cap, bx + bw / 2, by + 30);
    c.fillStyle = '#3b2615'; c.font = '900 30px ' + FONT; c.fillText(val, bx + bw / 2, by + 66);
  });

  // footer
  c.fillStyle = '#8a5a2a'; c.font = '800 22px ' + FONT;
  const now = new Date();
  const dateStr = now.getFullYear() + '.' + String(now.getMonth() + 1).padStart(2, '0') + '.' + String(now.getDate()).padStart(2, '0');
  c.fillText('꾹 눌러 살금살금 · 돌아보기 전 손 떼기!', CW / 2, 936);
  c.fillStyle = '#a07a52'; c.font = '700 19px ' + FONT;
  c.fillText(dateStr + ' · 45초 한 판 · 기회 3번', CW / 2, 974);
  return cv;
}

function shareCard() {
  try {
    const cv = buildShareCard();
    G.shareCount++;
    const doDownload = (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = '생선가게_몰래서리_결과.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    if (cv.toBlob) {
      cv.toBlob((blob) => {
        if (!blob) return;
        const file = (typeof File !== 'undefined') ? new File([blob], '생선가게_몰래서리_결과.png', { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({ files: [file], title: '생선가게 몰래 서리', text: '등급 ' + (G.result ? G.result.rank : '') + ' — 생선가게 몰래 서리!' }).catch(() => doDownload(blob));
        } else {
          doDownload(blob);
        }
      }, 'image/png');
    }
  } catch (e) { console.warn('share failed', e); }
}

// ============================================================ ambient step / loop
function stepAmbient(dt) {
  G.t += dt;
  // owner visual pose switching & turn tween
  owner.switchT += dt;
  const vp = poseForPhase(owner.phase);
  if (vp !== owner.curPose) { owner.prevPose = owner.curPose; owner.curPose = vp; owner.switchT = 0; }
  owner.turn += (owner.turnTarget - owner.turn) * Math.min(1, dt * 14);
  // bubble timer
  if (owner.bubbleT > 0) { owner.bubbleT -= dt; if (owner.bubbleT <= 0) elBubble.classList.remove('show'); }
  // banner timer
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) elBanner.classList.remove('show'); }
  // fx decay
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 2.4);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.2);
  if (G.timeScale < 1 && G.mode !== 'grabCut') G.timeScale = Math.min(1, G.timeScale + dt * 4);
  updateParts(dt);
  syncHud();
}

function step(dt) {
  stepAmbient(dt);
  switch (G.mode) {
    case 'title': stepTitle(dt); break;
    case 'playing': stepPlaying(dt); break;
    case 'grabReady': stepGrabReady(dt); break;
    case 'grabCut': stepGrabCut(dt); break;
    case 'flee': stepFlee(dt); break;
    case 'caught': stepCaught(dt); break;
    case 'result': stepResult(dt); break;
  }
}

function render() {
  const c = ctx;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, W, H);
  c.save();
  if (G.shake > 0.01) {
    const m = G.shake * 9;
    c.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  if (layersBuilt && layerBack) c.drawImage(layerBack, 0, 0, W, H);
  drawFishAll(c, G.t);
  drawGrabRing(c, G.t);
  drawCat(c, G.t);
  drawSpeedLines(c);
  if (layersBuilt && layerFront) c.drawImage(layerFront, 0, 0, W, H);
  drawOwner(c, G.t);
  drawVisionCone(c, G.t);
  drawFx(c);
  drawTouchRing(c, G.t);
  c.restore();
}

let lastTs = 0, frameCount = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (!(dt > 0)) dt = 0.016;
  dt = Math.min(dt, 0.05);
  frameCount++;
  if (assetsReady) {
    step(dt);
    render();
  }
}

// ============================================================ resize
function resize() {
  const r = stage.getBoundingClientRect();
  cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
  W = DW;
  H = W * cssH / cssW;
  k = (cssW * Math.min(window.devicePixelRatio || 1, 3)) / W;
  canvas.width = Math.max(2, Math.round(cssW * Math.min(window.devicePixelRatio || 1, 3)));
  canvas.height = Math.max(2, Math.round(cssH * Math.min(window.devicePixelRatio || 1, 3)));
  computeLayout();
  buildLayers();
  if (G.mode === 'title') { cat.x = L.way[0].x; cat.y = H * 0.824; }
  else if (G.mode === 'playing' || G.mode === 'grabReady') snapCat();
}
let resizeT = 0;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 60); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 60); });

// ============================================================ boot
function boot() {
  seedRng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  updateMuteUi();
  computeLayout();
  snapCat();
  cat.pose = 'curious';
  loadAssets().then(() => {
    stateReady = true;
  });
  requestAnimationFrame(frame);
}

// ============================================================ debug / QA hook
window.__fishHeist = {
  get ready() { return stateReady; },
  imageStats,
  get state() {
    const ringU = G.mode === 'grabReady' ? (G.ring.t % RING_PERIOD) / RING_PERIOD : 0;
    return {
      mode: G.mode,
      phase: owner.phase,
      ownerT: +owner.t.toFixed(2),
      ownerDur: +owner.dur.toFixed(2),
      ownerPose: owner.curPose,
      ownerTurn: +owner.turn.toFixed(2),
      prog: +G.prog.toFixed(1),
      round: G.round,
      roundName: ROUNDS[Math.min(2, G.round)].name,
      stolen: G.stolen,
      hearts: G.hearts,
      caught: G.caught,
      perfects: G.perfects,
      timeLeft: +G.timeLeft.toFixed(2),
      holding: G.holding,
      catPose: cat.pose,
      catX: +cat.x.toFixed(1), catY: +cat.y.toFixed(1),
      catFlip: +cat.flip.toFixed(2),
      ringU: +ringU.toFixed(3),
      grabQ: G.grabQ,
      rank: G.result ? G.result.rank : '',
      rankTitle: G.result ? RANKS[G.result.rank].title : '',
      reason: G.result ? G.result.reason : '',
      bubbles: elBubble.classList.contains('show') ? elBubble.textContent : '',
      bubbleKind: elBubble.classList.contains('show') ? (elBubble.dataset.kind || '') : '',
      banner: elBanner.classList.contains('show') ? elBannerMain.textContent : '',
      fishTaken: G.fishTaken.slice(),
      titleVisible: !elTitle.classList.contains('hidden'),
      hudVisible: !elHud.classList.contains('hidden'),
      grabTagVisible: !elGrabTag.classList.contains('hidden'),
      resultVisible: elResult.classList.contains('show'),
      muted,
      audioState: actx ? actx.state : 'none',
      particles: parts.length,
      shake: +G.shake.toFixed(2),
      stepCount: G.stepCount,
      warnCount: G.warnCount,
      lookCount: G.lookCount,
      shareCount: G.shareCount,
      newBest: G.newBest,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
      W: +W.toFixed(1), H: +H.toFixed(1), frameCount,
    };
  },
  qa: {
    setSeed(s) { seedRng(s); },
    scriptNext(arr) { owner.script = (arr || []).map((x) => Object.assign({}, x)); },
    clearScript() { owner.script = []; },
    setProg(p) { G.prog = clamp(p, 0, 100); snapCat(); },
    setTime(t) { G.timeLeft = Math.max(0, t); },
    setHearts(n) { G.hearts = clamp(n | 0, 0, MAX_HEARTS); hudCache.hearts = -1; },
    startNow() { if (G.mode === 'title') { input.down = false; startGame(); G.holding = false; cat.pose = 'guard'; } },
    layout() { return { owner: Object.assign({}, L.owner), fish: L.fish.map((f) => Object.assign({}, f)), way: L.way.map((w) => Object.assign({}, w)), W, H }; },
    cardDataURL() { try { return buildShareCard().toDataURL('image/png'); } catch (e) { return ''; } },
  },
};

boot();
})();
