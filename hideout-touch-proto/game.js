// ═══════════════════════════════════════════════════════════════
//  🐾 아지트 — 살아있는 고양이 교감 프로토타입 (hideout-touch-proto)
//  〈길냥이 메이커〉 아지트 상호작용 손맛 검증용 독립 프로토타입
//  - 부위별 쓰다듬기(머리·턱·등·엉덩이·배·발끝)
//  - 긴 터치 → 눈키스(천천히 깜빡이기)
//  - 도구 3종: 손길 / 낚싯대 / 츄르
//  - Web Audio 골골송·울음·효과음 합성 + 기존 음성 mp3
//  - 수채화 에셋은 v2_rebuild / assets_v2 원본을 그대로 재사용
// ═══════════════════════════════════════════════════════════════

// ───────────────────────── 유틸 ─────────────────────────
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const NOW = () => performance.now();
const easeOut = (u) => 1 - Math.pow(1 - u, 3);

// ───────────────────────── DOM ─────────────────────────
const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const elBubble = document.getElementById('bubble');
const elCombo = document.getElementById('comboTag');
const elMute = document.getElementById('muteBtn');
const elZoneBtn = document.getElementById('zoneBtn');
const elZoneChip = document.getElementById('zoneChip');
const elDebug = document.getElementById('debugPanel');
const elTools = document.getElementById('tools');
const elMoodFill = document.getElementById('moodFill');
const elTrustFill = document.getElementById('trustFill');
const elMoodVal = document.getElementById('moodVal');
const elTrustVal = document.getElementById('trustVal');

// ───────────────────────── 화면 좌표 ─────────────────────────
let W = 390;          // 논리 폭 고정
let H = 844;          // 논리 높이(가로세로 비에 따라 가변)
let cssW = 390, cssH = 844, dpr = 1, kScale = 1;

const CAT_BASE_H = 316;  // 기준(390×844)에서의 고양이 논리 높이
let CAT_H = CAT_BASE_H;  // 화면 높이에 맞춰 resize()에서 조정
let USC = 1, VSC = 1;    // 부위 판정 좌표 스케일(CAT_H / 316)
const NOMINAL_W = 168;

// ───────────────────────── 에셋 ─────────────────────────
const IMG_SRC = {
  bg: 'assets/bg/azit_spring.webp',
  // 기본 대기 = 원본 수채화 눈 뜬 삼색이(cat-maker/assets_v2/cat_emo_curious@2x.webp 그대로). 덧그린 가짜 눈 없음.
  awake: 'assets/cat/calico_idle.webp',
  happy: 'assets/cat/calico_happy.webp',
  sleepy: 'assets/cat/calico_sleepy.webp',
  jump: 'assets/cat/calico_jump.webp',
  angry: 'assets/cat/calico_angry.webp',
  hungry: 'assets/cat/calico_hungry.webp',
  hunt: 'assets/cat/calico_hunt.webp',
  sulk: 'assets/cat/calico_sulk.webp',
  proud: 'assets/cat/calico_proud.webp',
  pet: 'assets/cat/calico_pet.webp',
  brush: 'assets/cat/calico_brush.webp',
  wand: 'assets/items/feather_rod.webp',
  churu: 'assets/items/churu.webp',
};
const images = {};   // key -> {img, ok}
const imageStats = {};

async function loadImages() {
  const entries = Object.entries(IMG_SRC);
  await Promise.all(entries.map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { images[key] = { img, ok: true }; imageStats[key] = img.naturalWidth > 0; resolve(); };
    img.onerror = () => { images[key] = { img: null, ok: false }; imageStats[key] = false; resolve(); };
    img.src = src;
  })));
}

// ───────────────────────── 오디오 ─────────────────────────
const AudioKit = {
  ctx: null, master: null, muted: false,
  purrGain: null, noiseBuf: null,
  voicePools: {}, voiceIdx: {},

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      // 화이트 노이즈 버퍼 (효과음용)
      const n = Math.floor(this.ctx.sampleRate * 1.0);
      const nb = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;
      this.buildPurr();
    } catch (e) { this.ctx = null; }
  },
  unlock() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.03);
  },
  buildPurr() {
    const c = this.ctx;
    // 브라운 노이즈 → 저역 통과 → 24Hz 진폭 변조 = 골골송 질감
    const len = Math.floor(c.sampleRate * 2.5);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      d[i] = last * 3.0;
    }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 115; lp.Q.value = 0.5;
    const am = c.createGain(); am.gain.value = 0.30;
    const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 24;
    const lfoDepth = c.createGain(); lfoDepth.gain.value = 0.30;
    lfo.connect(lfoDepth); lfoDepth.connect(am.gain);
    src.connect(lp); lp.connect(am);

    // 낮은 사각파 몸통 울림
    const body = c.createOscillator(); body.type = 'sawtooth'; body.frequency.value = 31;
    const bodyLp = c.createBiquadFilter(); bodyLp.type = 'lowpass'; bodyLp.frequency.value = 180;
    const bodyG = c.createGain(); bodyG.gain.value = 0.085;
    body.connect(bodyLp); bodyLp.connect(bodyG);

    const mix = c.createGain(); mix.gain.value = 1;
    am.connect(mix); bodyG.connect(mix);
    const out = c.createGain(); out.gain.value = 0;
    mix.connect(out); out.connect(this.master);
    src.start(); lfo.start(); body.start();
    this.purrGain = out;
  },
  setPurr(level) {
    if (!this.ctx || !this.purrGain) return;
    const v = clamp(level, 0, 1);
    const target = v * (0.10 + 0.30 * v);
    this.purrGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
  },

  // ── 기존 음성 mp3 풀 재생 ──
  voice(key, rate = 1, vol = 1) {
    if (this.muted) return;
    try {
      let pool = this.voicePools[key];
      if (!pool) { pool = []; this.voicePools[key] = pool; this.voiceIdx[key] = 0; }
      let idx;
      if (pool.length < 3) { const a = new Audio(`assets/voices/${key}.mp3`); a.preload = 'auto'; pool.push(a); idx = pool.length - 1; }
      else { idx = (this.voiceIdx[key] + 1) % pool.length; this.voiceIdx[key] = idx; }
      const a = pool[idx];
      try { a.currentTime = 0; } catch (e) {}
      a.playbackRate.value = clamp(rate, 0.6, 1.7);
      a.volume = clamp(vol, 0, 1);
      const pr = a.play();
      if (pr && pr.catch) pr.catch(() => {});
    } catch (e) {}
  },

  // ── 합성 효과음 ──
  tone(f0, f1, dur, { type = 'sine', vol = 0.16, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, t0 = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.04);
  },
  noise(dur, { type = 'bandpass', f0 = 1000, f1 = f0, q = 1, vol = 0.16, delay = 0 } = {}) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const c = this.ctx, t0 = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t0); s.stop(t0 + dur + 0.03);
  },

  thump(combo = 1) { // 궁디 톡톡 — 부드러운 저음 타격
    const f = 150 + Math.min(combo, 10) * 11;
    this.tone(f, 62, 0.13, { type: 'sine', vol: 0.26 });
    this.noise(0.05, { type: 'lowpass', f0: 520, q: 0.7, vol: 0.10 });
  },
  pop() { // 낚싯대 톡!
    this.tone(560, 1020, 0.09, { type: 'triangle', vol: 0.14 });
    this.noise(0.04, { type: 'bandpass', f0: 2600, q: 1.2, vol: 0.08 });
  },
  chime() { // 반짝/하트
    this.tone(880, 880, 0.20, { type: 'sine', vol: 0.055 });
    this.tone(1320, 1320, 0.26, { type: 'sine', vol: 0.04, delay: 0.06 });
  },
  chimeSoft() { // 눈키스 — 따뜻한 두 음
    this.tone(659, 659, 0.45, { type: 'sine', vol: 0.05 });
    this.tone(988, 988, 0.55, { type: 'sine', vol: 0.04, delay: 0.16 });
  },
  hiss() { // 하악
    this.noise(0.42, { type: 'highpass', f0: 2000, q: 0.8, vol: 0.20 });
    this.voice('hiss', 1.0, 0.9);
  },
  slurp() { // 츄르 챱챱
    this.noise(0.15, { type: 'bandpass', f0: 650, f1: 1500, q: 2.4, vol: 0.09 });
    this.tone(300, 520, 0.13, { type: 'sine', vol: 0.035 });
  },
  yawn() {
    this.tone(380, 220, 0.65, { type: 'sine', vol: 0.045 });
  },
  tick() {
    this.tone(1250, 900, 0.045, { type: 'triangle', vol: 0.045 });
  },
};

// ───────────────────────── 상태 ─────────────────────────
const state = {
  ready: false,
  tool: 'hand',
  debug: false,
  mood: 62,
  trust: 34,
  purrLevel: 0,
  satisfiedUntil: 0,
  bellyLoveCount: 0,
  hissCount: 0,
  lastPatCombo: 0,
  lastPatAt: 0,
  patLockUntil: 0,
  bellyLockUntil: 0,
  pendingSulkAt: 0,
  pendingSulkDur: 0,
  shake: 0,
  glow: 0,
  idleT: 0,
  nextIdle: 0,
  nextBlink: 0,
  blink: 0,
  blinkAnim: null,
  kissT: 0,
  kissDone: false,
  dozing: false,
  lastBubbleText: '',
  lastBubbleAt: 0,
  bubbleTimer: null,
  sayAt: {},
  lastLine: {},
  zone: null,
  evt: '—',      // 디버그용 최근 이벤트
  wakeCount: 0,
  strokeCount: 0,
  hug: 0,
};

const cat = {
  x: 195, targetX: 195, homeX: 195, vx: 0,
  baseY: 671, bob: 0, vbob: 0, bobTarget: 0, extraY: 0,
  sx: 1, sy: 1, vsx: 0, vsy: 0,
  rot: 0, vrot: 0,
  pose: 'awake', prevPose: 'awake', poseBlend: 1, poseUntil: 0,
  flopT: 0, flopDur: 0.95,
  shimmer: 0,
};

// ── 대사 풀 ──
const LINES = {
  head: ['골골골… 거기 좋아~', '머리 쓰다듬는 손길… 눈 감겨~', '아… 그 자리 좋아', '더 해줘~ 골골골'],
  chin: ['냥~ 턱 밑이 딱 좋아', '거기 더! 더!', '골골골~ (턱을 치켜든다)', '아… 쫌만 더~'],
  back: ['등을 쓱쓱… 기분 좋아~', '손길이 참 다정해~', '골골송 시작~', '등줄기가 들썩들썩~'],
  backSatisfied: ['골골골골~ 최고야!', '흐앙… 기분 최고!', '이대로 눕고 싶어~'],
  butt: ['냥!', '냥냥!', '또! 또!', '거기 맞아~ 냥!', '궁디팡팡 좋아~'],
  buttOver: ['냥!! 그만 좀!', '흥… 과한 건 싫어!', '이제 놀아도 돼?'],
  bellySafe: ['발라당~ 배 만져도 돼!', '골골골~ 여긴 특별 허락이야', '배 보여줄게~ 간지럽게'],
  bellyDanger: ['하악!! 배는 안 돼!', '안 돼! (앞발 훅)', '신뢰가 더 쌓이면 보여줄게!'],
  eyes: ['…(고양이가 천천히 눈을 감는다)'],
  eyesDone: ['눈키스 성공♪ 마음이 통했어', '…골골송. 마음이 통했어♪'],
  paw: ['발끝은 간지러워~', '어허, 발은 안 돼~'],
  wand: ['냥! 잡았다!', '톡!', '저기… 조준!', '까르르~ 신난다!'],
  wandFar: ['야옹? 그게 뭐야~', '저… 깃털 보여?'],
  churu: ['냠냠 챱챱…', '츄르다!', '챱챱… 더 줘~', '츄르 최고♪'],
  churuFar: ['츄르 냄새 나는데… 가까이 줘~', '음… 츄르야?'],
  churuFull: ['골골골~ 츄르 최고♪', '다 먹었다! 만족~'],
  wake: ['…으응? 부른 냥?', '아, 깼다~ 냥'],
  yawn: ['하아암~', '…졸려…'],
  doze: ['…쿨쿨'],
  hint: ['고양이를 직접 만져 보세요'],
  tipHand: ['머리·턱·등·엉덩이·배… 직접 만져 보세요'],
  tipWand: ['화면을 문지르면 따라와요 · 멈추면 덮쳐요!'],
  tipChuru: ['고양이 입 근처에 대면 냠냠 먹어요'],
  wakeHint: ['눈 근처를 길게 누르면 눈키스'],
};

function pickLine(key) {
  const arr = LINES[key];
  if (!arr || !arr.length) return key;
  if (arr.length === 1) return arr[0];
  let v = arr[(Math.random() * arr.length) | 0];
  if (v === state.lastLine[key]) v = arr[(arr.indexOf(v) + 1) % arr.length];
  state.lastLine[key] = v;
  return v;
}

function say(key, { text = null, dur = 2200, force = false, gap = null } = {}) {
  const t = NOW();
  const minGap = gap != null ? gap : dur * 0.7;
  if (!force && state.sayAt[key] && t - state.sayAt[key] < minGap) return;
  state.sayAt[key] = t;
  const msg = text != null ? text : pickLine(key);
  if (msg === state.lastBubbleText && t - state.lastBubbleAt < 1200) return;
  state.lastBubbleText = msg;
  state.lastBubbleAt = t;
  elBubble.textContent = msg;
  elBubble.classList.add('show');
  clearTimeout(state.bubbleTimer);
  state.bubbleTimer = setTimeout(() => elBubble.classList.remove('show'), dur);
  posBubble();
}

function posBubble() {
  const sx = stage.clientWidth / W;
  const half = (elBubble.offsetWidth / 2 + 10) / sx;
  const x = clamp(cat.x, Math.min(half, W / 2), Math.max(W - half, W / 2)) * sx;
  const top = (cat.baseY + cat.bob + cat.extraY - CAT_H - 8) * sx;
  elBubble.style.left = x.toFixed(1) + 'px';
  elBubble.style.top = top.toFixed(1) + 'px';
}

function showComboTag(text) {
  elCombo.textContent = text;
  const sx = stage.clientWidth / W;
  elCombo.style.left = clamp(cat.x + 82, 70, W - 46) * sx + 'px';
  elCombo.style.top = (cat.baseY - 196) * sx + 'px';
  elCombo.classList.add('show');
  clearTimeout(state.comboTimer);
  state.comboTimer = setTimeout(() => elCombo.classList.remove('show'), 780);
}

// ───────────────────────── 부위 판정 ─────────────────────────
// 로컬 좌표: u = x - cat.x (좌우), v = cat.baseY - y (바닥에서 높이)
// 기본 대기 스프라이트(calico_idle = 원본 수채화 갸웃한 눈 뜬 자세) 실측 얼굴 중심
const FACE_U = -19, FACE_V = 212;
const HAPPY_EYE_V = 249;   // 감은 눈(happy) 스프라이트의 눈선 높이 — 크로스페이드 시 얼굴 맞춤용
function ellHit(u, v, cx, cy, rx, ry) {
  const dx = (u - cx) / rx, dy = (v - cy) / ry;
  return dx * dx + dy * dy <= 1;
}
function zoneAt(lx, ly) {
  const u = (lx - cat.x) / USC, v = (cat.baseY - ly) / VSC;
  if (v < -16 || v > CAT_BASE_H + 12 || Math.abs(u) > 100) return null;
  const au = Math.abs(u);
  if (ellHit(u, v, FACE_U, FACE_V, 36, 28)) return 'eyes';
  if (v >= 202) return 'head';
  if (v >= 185 && au >= 44) return 'head';
  if (v >= 164 && v < 202 && Math.abs(u - FACE_U) <= 44) return 'chin';
  if (v < 22 && au <= 32) return 'paw';
  if (v < 86 && au >= 33) return 'butt';
  if (au >= 33) return 'back';
  if (v >= 150) return 'back';
  return 'belly';
}
function zoneCenter(name) {
  const p = {
    eyes: [FACE_U, FACE_V], head: [0, 262], chin: [-22, 182], back: [58, 130],
    butt: [58, 40], belly: [0, 86], paw: [0, 10],
  }[name] || [0, 150];
  return { x: cat.x + p[0] * USC, y: cat.baseY - p[1] * VSC };
}
const ZONE_KO = { eyes: '눈', head: '머리', chin: '턱', back: '등', butt: '엉덩이', belly: '배', paw: '발끝' };

// ───────────────────────── 포즈 ─────────────────────────
// true = 세로(앉은) 자세, false = 가로(점프·웅크림·하악)
const POSE_PORTRAIT = { awake: true, happy: true, sleepy: true, hungry: true, sulk: true, curious: true, proud: true, brush: true, angry: false, hunt: false, jump: false, pet: false };

function restPoseName() { return state.dozing ? 'happy' : 'awake'; }

function setPose(key, holdMs = 0) {
  if (cat.pose === key) { if (holdMs) cat.poseUntil = NOW() + holdMs; return; }
  cat.prevPose = cat.pose;
  cat.pose = key;
  cat.poseBlend = 0;
  cat.poseUntil = holdMs ? NOW() + holdMs : 0;
}
function resetPose() {
  const r = restPoseName();
  if (cat.pose !== r) { cat.prevPose = cat.pose; cat.pose = r; cat.poseBlend = 0; }
  cat.poseUntil = 0;
}
function updatePose(dt, t) {
  if (cat.poseBlend < 1) cat.poseBlend = Math.min(1, cat.poseBlend + dt / 0.16);
  if (cat.poseUntil && t >= cat.poseUntil) {
    cat.poseUntil = 0;
    const r = restPoseName();
    if (cat.pose !== r) { cat.prevPose = cat.pose; cat.pose = r; cat.poseBlend = 0; }
  }
}

// ───────────────────────── 물리 임펄스 ─────────────────────────
function kickSquash(sx, sy) { cat.sx = sx; cat.sy = sy; cat.vsx = 0; cat.vsy = 0; }
function kickRot(v) { cat.vrot += v; }
function kickX(v) { cat.vx += v; }
function kickBob(v) { cat.vbob += v; }

// ───────────────────────── 파티클 ─────────────────────────
const parts = [];
function addP(p) { if (parts.length > 300) parts.splice(0, 40); parts.push(p); }

function emitHearts(n = 1, x = cat.x, y = cat.baseY - 190, spread = 46) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'heart', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-22, 14),
      vx: rand(-16, 16), vy: rand(-62, -34), g: -8, life: 0, max: rand(1.1, 1.7), size: rand(9, 15), rot: rand(-0.3, 0.3), vr: rand(-0.5, 0.5), color: pickColor(['#ee8f9c', '#f3a7b1', '#e97c8c']) });
  }
}
function emitNotes(n = 1, x = cat.x, y = cat.baseY - 190, spread = 50) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'note', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-20, 10),
      vx: rand(-20, 20), vy: rand(-58, -30), g: -4, life: 0, max: rand(1.0, 1.5), size: rand(10, 14), rot: rand(-0.25, 0.25), vr: rand(-0.4, 0.4), color: pickColor(['#c68a45', '#b8763a', '#d19a55']) });
  }
}
function emitSparks(n = 1, x = cat.x, y = cat.baseY - 190, spread = 40) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'spark', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-20, 12),
      vx: rand(-24, 24), vy: rand(-46, -18), g: 0, life: 0, max: rand(0.55, 0.95), size: rand(5, 10), rot: rand(0, TAU), vr: rand(-2, 2), color: pickColor(['#f6cf7a', '#f3b95e', '#ffe2a0']) });
  }
}
function emitDust(n = 3, x = cat.x, y = cat.baseY - 20) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'dust', x: x + rand(-14, 14), y: y + rand(-8, 6), vx: rand(-34, 34), vy: rand(-26, -6), g: 0, life: 0, max: rand(0.35, 0.6), size: rand(6, 12), color: '#f5e6cc' });
  }
}
function emitText(text, x, y, color = '#7a4a1c', size = 21) {
  addP({ type: 'text', text, x, y, vx: 0, vy: -36, g: 0, life: 0, max: 0.85, size, color, rot: rand(-0.08, 0.08) });
}
function emitSwipe(x, y, dir) {
  addP({ type: 'swipe', x, y, vx: 0, vy: 0, g: 0, life: 0, max: 0.34, size: 58, dir, color: '#c8523a' });
}
function emitTrail(x, y, color) {
  addP({ type: 'trail', x, y, vx: 0, vy: 0, g: 0, life: 0, max: 0.42, size: rand(9, 14), color });
}
function emitZzz(x, y) {
  addP({ type: 'zzz', x, y, vx: 12, vy: -18, g: 0, life: 0, max: 1.8, size: 15, color: '#8c7454', rot: -0.2 });
}
function pickColor(arr) { return arr[(Math.random() * arr.length) | 0]; }

const ZONE_TRAIL = { head: '#f6b9a6', chin: '#f7c9a8', back: '#f5c1a0', belly: '#f3b3a3', butt: '#f2b7a5', paw: '#f7d2b6', eyes: '#f6c2aa' };

// ───────────────────────── 입력 포인터 ─────────────────────────
const ptr = {
  id: null, down: false, x: 0, y: 0, px: 0, py: 0, downX: 0, downY: 0, t0: 0,
  moved: 0, mode: 'idle', zone: null, holdCand: false, holdT: 0, lock: false,
  tapHandled: false, bellyDone: false,
  acc: { head: 0, chin: 0, back: 0, belly: 0, butt: 0, paw: 0 },
  emitAcc: { heart: 0, note: 0, spark: 0, trail: 0, pat: 0 },
  patCombo: 0, lastPatT: 0, lastHapticT: 0,
};

function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}

function resetPtrBooking() {
  ptr.acc = { head: 0, chin: 0, back: 0, belly: 0, butt: 0, paw: 0 };
  ptr.emitAcc = { heart: 0, note: 0, spark: 0, trail: 0, pat: 0 };
}

// ───────────────────────── 도구: 손길 ─────────────────────────
const HOLD_KISS = 0.85;

function purrAdd(v) { state.purrLevel = clamp(state.purrLevel + v, 0, 1); }
function moodAdd(v) { state.mood = clamp(state.mood + v, 0, 100); }
function trustAdd(v) { state.trust = clamp(state.trust + v, 0, 100); }

function haptic(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {}
}

function wakeIfDozing() {
  state.idleT = 0;
  if (state.dozing) {
    state.dozing = false;
    state.wakeCount++;
    setPose('awake');
    kickSquash(1.03, 0.96);
    speak('wake', { force: false });
    AudioKit.voice('meow', 1.12, 0.55);
  }
}

function speak(key, opts) { say(key, opts); } // alias (say defined above; hoisted anyway)

function onHandDown(p) {
  ptr.zone = zoneAt(p.x, p.y);
  state.zone = ptr.zone;
  ptr.mode = 'press';
  ptr.lock = false;
  ptr.tapHandled = false;
  ptr.bellyDone = false;
  resetPtrBooking();
  ptr.holdCand = ptr.zone === 'eyes' || (ptr.zone === 'head' && nearEyes(p.x, p.y));
  ptr.holdT = 0;

  // 몽글이 터치 흔적
  addP({ type: 'ripple', x: p.x, y: p.y, vx: 0, vy: 0, g: 0, life: 0, max: 0.45, size: 8, color: '#fff6e4' });
  if (ptr.zone) {
    kickSquash(0.992, 0.984);
    purrAdd(0.03);
  }
  if (ptr.zone === 'butt') {
    ptr.tapHandled = true;
    patOnce(p);
  } else if (ptr.zone === 'belly' && !bellySafe()) {
    ptr.bellyDone = true;
    ptr.lock = true;
    bellyHiss(p);
  }
}

function nearEyes(x, y) {
  const u = (x - cat.x) / USC, v = (cat.baseY - y) / VSC;
  return Math.abs(u - FACE_U) <= 48 && Math.abs(v - FACE_V) <= 34;
}

function onHandMove(p, dx, dy, dist) {
  if (ptr.lock) return;
  if (ptr.holdCand && Math.hypot(p.x - ptr.downX, p.y - ptr.downY) > 12) ptr.holdCand = false;
  if (ptr.mode === 'press' && ptr.moved > 10) ptr.mode = 'stroke';
  if (ptr.mode !== 'stroke') return;

  const z = zoneAt(p.x, p.y);
  const zone = z === 'eyes' ? 'head' : z;
  state.zone = z;
  if (!zone) return;

  ptr.acc[zone] = (ptr.acc[zone] || 0) + dist;
  const t = NOW();

  // 궤적(물빛 흔적)
  ptr.emitAcc.trail += dist;
  if (ptr.emitAcc.trail >= 16) {
    ptr.emitAcc.trail = 0;
    emitTrail(p.x, p.y, ZONE_TRAIL[zone] || '#f5c1a0');
  }

  switch (zone) {
    case 'head': {
      setPose('happy', 420);
      purrAdd(dist * 0.0018);
      moodAdd(dist * 0.016);
      trustAdd(dist * 0.0034);
      ptr.emitAcc.heart += dist;
      if (ptr.emitAcc.heart >= 24) { ptr.emitAcc.heart = 0; emitHearts(1, p.x, p.y - 28, 42); }
      if (dist > 4) { cat.vrot += (dx > 0 ? 1 : -1) * 0.10; }
      if (t - ptr.lastHapticT > 140) { ptr.lastHapticT = t; haptic(6); }
      say('head', { dur: 2200, gap: 1500 });
      state.evt = '머리 쓰다듬기';
      break;
    }
    case 'chin': {
      setPose('happy', 420);
      purrAdd(dist * 0.0024);
      moodAdd(dist * 0.020);
      trustAdd(dist * 0.0050);
      cat.bobTarget = -5;
      ptr.emitAcc.note += dist;
      if (ptr.emitAcc.note >= 22) { ptr.emitAcc.note = 0; emitNotes(1, p.x, p.y - 10, 22); if (Math.random() < 0.4) emitSparks(1, p.x, p.y - 10, 18); }
      if (t - ptr.lastHapticT > 140) { ptr.lastHapticT = t; haptic(6); }
      say('chin', { dur: 2200, gap: 1500 });
      state.evt = '턱 밑 쓰다듬기';
      break;
    }
    case 'back': {
      if (state.satisfiedUntil > t) setPose('brush', 420);
      else setPose('happy', 420);
      purrAdd(dist * 0.0020);
      moodAdd(dist * 0.017);
      trustAdd(dist * 0.0040);
      // 등 곡선이 손가락을 따라 들썩
      cat.vrot += clamp(dx * 0.014, -0.5, 0.5);
      cat.vsx += clamp(dy * 0.05, -0.8, 0.8);
      ptr.emitAcc.heart += dist;
      if (ptr.emitAcc.heart >= 28) { ptr.emitAcc.heart = 0; emitHearts(1, p.x, p.y - 10, 20); if (Math.random() < 0.35) emitNotes(1, p.x, p.y - 8, 18); }
      if (t - ptr.lastHapticT > 160) { ptr.lastHapticT = t; haptic(5); }
      say('back', { dur: 2200, gap: 1500 });
      state.evt = '등 쓰다듬기';
      if (ptr.acc.back >= 250) {
        ptr.acc.back = 0;
        backSatisfied(p);
      }
      break;
    }
    case 'belly': {
      if (ptr.bellyDone) break;
      ptr.bellyDone = true;
      if (bellySafe()) bellyLove(p); else bellyHiss(p);
      break;
    }
    case 'butt': {
      ptr.emitAcc.pat += dist;
      if (ptr.emitAcc.pat >= 24) {
        ptr.emitAcc.pat = 0;
        patOnce(p, true);
      }
      break;
    }
    case 'paw': {
      cat.vrot += (dx > 0 ? 1 : -1) * 0.06;
      trustAdd(dist * 0.001);
      say('paw', { dur: 1800, gap: 1600 });
      ptr.emitAcc.spark += dist;
      if (ptr.emitAcc.spark >= 20) { ptr.emitAcc.spark = 0; emitSparks(1, p.x, p.y - 8, 14); }
      state.evt = '발끝 만지기';
      break;
    }
  }
}

function onHandUp(p) {
  if (ptr.mode === 'press' && !ptr.tapHandled && !ptr.lock) {
    tapZone(ptr.zone, p);
  }
  if (ptr.mode === 'stroke') {
    state.strokeCount++;
  }
  cat.bobTarget = 0;
}

function tapZone(zone, p) {
  if (!zone) return;
  state.zone = zone;
  switch (zone) {
    case 'eyes':
    case 'head': {
      setPose('happy', 950);
      kickSquash(1.02, 0.975);
      kickBob(-20);
      cat.vrot += rand(-0.5, 0.5);
      purrAdd(0.11);
      moodAdd(0.9);
      trustAdd(0.4);
      emitHearts(zone === 'eyes' ? 3 : 2, p.x, p.y - 8, 30);
      if (Math.random() < 0.45) emitNotes(1, p.x, p.y - 8, 26);
      haptic(8);
      if (Math.random() < 0.5) AudioKit.voice('purr', rand(0.95, 1.15), 0.5);
      say('head', { dur: 2000, gap: 900 });
      state.evt = '머리 톡톡';
      break;
    }
    case 'chin': {
      setPose('happy', 1000);
      kickSquash(0.965, 1.055);
      kickBob(-16);
      purrAdd(0.15);
      moodAdd(1.2);
      trustAdd(0.6);
      emitNotes(2, p.x, p.y - 8, 32);
      emitSparks(2, p.x, p.y - 10, 28);
      haptic(8);
      if (Math.random() < 0.55) AudioKit.voice('kitten_mew', rand(0.9, 1.1), 0.55);
      say('chin', { dur: 2000, gap: 900 });
      state.evt = '턱 톡톡';
      break;
    }
    case 'back': {
      setPose('happy', 800);
      kickSquash(1.02, 0.975);
      purrAdd(0.09);
      moodAdd(0.8);
      trustAdd(0.35);
      emitHearts(1, p.x, p.y - 8, 26);
      haptic(6);
      say('back', { dur: 2000, gap: 1000 });
      state.evt = '등 톡톡';
      break;
    }
    case 'belly': {
      if (!ptr.bellyDone) { ptr.bellyDone = true; if (bellySafe()) bellyLove(p); else bellyHiss(p); }
      break;
    }
    case 'paw': {
      kickRot(rand(-0.8, 0.8));
      kickSquash(1.015, 0.985);
      trustAdd(0.25);
      emitSparks(1, p.x, p.y - 6, 14);
      say('paw', { dur: 1800, gap: 1200, force: true });
      haptic(4);
      state.evt = '발끝 톡';
      break;
    }
    case 'butt': {
      // pointerdown에서 이미 처리됨(연타가 가능하도록) — 드래그 없이 짧게 누른 경우도 여기로 옴
      break;
    }
  }
}

function patOnce(p, fromDrag = false) {
  const t = NOW();
  if (t < state.patLockUntil) return;
  const dt = t - (ptr.lastPatT || 0);
  if (dt < 70) return; // 너무 빠른 중복 이벤트 방어
  ptr.patCombo = (!fromDrag && dt < 420) || (fromDrag && dt < 420) ? ptr.patCombo + 1 : 1;
  ptr.lastPatT = t;
  const c = ptr.patCombo;

  // 엉덩이가 통통 튀는 스프링
  cat.sx = 1.10; cat.sy = 0.84; cat.vsx = 0; cat.vsy = 0;
  cat.vrot += (c % 2 ? 1 : -1) * (fromDrag ? 0.22 : 0.5);
  cat.vbob += 6;
  purrAdd(0.045);
  moodAdd(0.5 + Math.min(c, 12) * 0.05);
  trustAdd(0.2);

  const dir = p.x < cat.x ? -1 : 1;
  emitDust(3, p.x, p.y + 4);
  if (c === 1) emitText('톡!', p.x + dir * 20, p.y - 40, '#8a5a28', 19);
  else if (c === 5) emitText('냥냥!', p.x + dir * 26, p.y - 64, '#c0563a', 24);
  AudioKit.thump(c);
  haptic(10);
  state.lastPatCombo = c;
  state.lastPatAt = t;
  state.evt = `궁디팡팡 x${c}`;

  if (c >= 10 || (c >= 6 && dt < 105)) {
    buttOverdo(p);
    return;
  }
  showComboTag(c >= 2 ? `궁디팡팡 ×${c}` : '톡!');
  say('butt', { dur: 1100, gap: 420, force: c <= 2 });
}

function buttOverdo(p) {
  state.pendingSulkAt = 0;
  state.patLockUntil = NOW() + 1700;
  setPose('sulk', 1700);
  moodAdd(-4.5);
  trustAdd(-1.2);
  state.purrLevel *= 0.3;
  kickSquash(0.95, 1.04);
  kickX((p.x < cat.x ? 1 : -1) * 50);
  say('buttOver', { dur: 1900, force: true });
  AudioKit.voice('grumble', 1.0, 0.8);
  ptComboReset();
  state.evt = '궁디 과함 → 삐침';
}
function ptComboReset() { ptr.patCombo = 0; showComboTag('…흥'); }

function bellySafe() { return state.trust >= 55 && state.mood >= 40; }

function bellyHiss(p) {
  const t = NOW();
  if (t < state.bellyLockUntil) return;
  state.bellyLockUntil = t + 950;
  state.hissCount++;
  setPose('angry', 900);
  moodAdd(-5);
  trustAdd(-3);
  state.purrLevel = 0;
  state.satisfiedUntil = 0;
  state.shake = 0.85;
  const dir = p.x < cat.x ? 1 : -1;
  kickX(dir * 150);
  kickSquash(1.05, 0.95);
  kickBob(-26);
  emitSwipe(cat.x - dir * 34, cat.baseY - 128, dir);
  emitText('하악!', cat.x, cat.baseY - 286, '#b23f2a', 26);
  emitDust(5, cat.x, cat.baseY - 24);
  say('bellyDanger', { dur: 1900, force: true });
  AudioKit.hiss();
  haptic([14, 40, 14]);
  state.pendingSulkAt = t + 880;
  state.pendingSulkDur = 1500;
  state.evt = '배 터치 → 하악!';
}

function bellyLove(p) {
  state.bellyLoveCount++;
  setPose('happy', 1700);
  state.satisfiedUntil = NOW() + 5200;
  moodAdd(4);
  trustAdd(2);
  purrAdd(0.42);
  cat.flopT = 0.0001;
  kickSquash(1.04, 0.96);
  emitHearts(8, cat.x, cat.baseY - 150, 80);
  emitSparks(5, cat.x, cat.baseY - 150, 70);
  emitNotes(2, cat.x, cat.baseY - 170, 60);
  say('bellySafe', { dur: 2200, force: true });
  AudioKit.chime();
  AudioKit.voice('purr', 1.08, 0.75);
  haptic([6, 24, 8]);
  state.evt = '배 터치 → 발라당 애교!';
}

function backSatisfied(p) {
  state.satisfiedUntil = NOW() + 5200;
  setPose('brush', 1600);
  state.purrLevel = 1;
  moodAdd(5);
  trustAdd(3.2);
  kickSquash(0.96, 1.05);
  kickBob(-14);
  emitHearts(7, p.x, p.y - 12, 60);
  emitSparks(5, p.x, p.y - 10, 50);
  emitNotes(2, p.x, p.y - 16, 40);
  say('backSatisfied', { dur: 2300, force: true });
  AudioKit.chime();
  AudioKit.voice('purr', 1.0, 0.8);
  haptic([8, 26, 8]);
  state.evt = '등 만족 → 골골송 최대!';
}

// ───────────────────────── 눈키스 ─────────────────────────
function eyeKiss() {
  state.kissT = 0.0001;
  state.kissDone = false;
  state.pendingSulkAt = 0;
  state.satisfiedUntil = Math.max(state.satisfiedUntil, NOW() + 2500);
  state.dozing = false;
  setPose('awake');
  say('eyes', { dur: 1700, force: true });
  AudioKit.chimeSoft();
  haptic(8);
  emitSparks(2, cat.x + FACE_U * USC, cat.baseY - FACE_V * VSC, 22);
  state.evt = '눈키스 시작';
}

function updateKiss(dt) {
  if (state.kissT <= 0) return;
  state.kissT += dt;
  const t = state.kissT;
  let b = 0;
  if (t < 0.18) b = 0;                              // 눈 마주침
  else if (t < 0.80) b = (t - 0.18) / 0.62;         // 천천히 감김
  else if (t < 1.30) b = 1;                         // 감고 머무름
  else if (t < 2.05) b = 1 - (t - 1.30) / 0.75;     // 천천히 뜸
  else b = 0;
  state.blink = clamp(b, 0, 1);
  if (t >= 2.05) {
    state.kissT = 0;
    state.blink = 0;
    if (!state.kissDone) {
      state.kissDone = true;
      trustAdd(5);
      moodAdd(3);
      purrAdd(0.32);
      emitHearts(5, cat.x, cat.baseY - FACE_V * VSC, 54);
      emitSparks(4, cat.x, cat.baseY - FACE_V * VSC, 40);
      say('eyesDone', { dur: 2400, force: true });
      AudioKit.chime();
      haptic([6, 20, 6]);
      state.evt = '눈키스 성공 (+친밀 5)';
    }
  }
}

// ───────────────────────── 도구: 낚싯대 ─────────────────────────
const wand = {
  active: false, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, speed: 0,
  stillT: 0, activeT: 0, cooldownUntil: 0, fade: 0, rot: 0,
  pounce: null, lastFarSay: 0, lastChatter: 0, nextMeow: 0, combo: 0, lastHitAt: 0,
};

function wandStart(p) {
  wand.active = true;
  wand.x = p.x; wand.y = p.y; wand.px = p.x; wand.py = p.y;
  wand.vx = 0; wand.vy = 0; wand.speed = 0; wand.stillT = 0; wand.activeT = 0; wand.fade = 1;
  clampWandPos();
}
function clampWandPos() {
  wand.x = clamp(wand.x, 26, W - 26);
  wand.y = clamp(wand.y, 96, cat.baseY - 40);
}
function wandMove(p) {
  if (!wand.active) { wand.active = true; wand.px = p.x; wand.py = p.y; wand.fade = 1; }
  wand.x = p.x; wand.y = p.y;
  clampWandPos();
}
function wandEnd() { wand.active = false; }

function wandUpdate(dt, t) {
  if (state.tool !== 'wand') { wand.pounce = null; return; }
  // 쿨다운 종료 시
  if (wand.pounce) {
    const po = wand.pounce;
    po.t += dt;
    const u = clamp(po.t / po.dur, 0, 1);
    cat.x = lerp(po.x0, po.x1, easeOut(u));
    cat.extraY = -84 * Math.sin(Math.PI * u);
    if (u >= 1) {
      // 착지! 톡!
      wand.pounce = null;
      cat.extraY = 0;
      cat.x = po.x1;
      cat.vx = 0;
      kickSquash(1.06, 0.90);
      emitDust(5, cat.x, cat.baseY - 12);
      emitSparks(5, wand.x, wand.y, 26);
      emitText('톡!', wand.x, wand.y - 18, '#a85a24', 24);
      AudioKit.pop();
      AudioKit.chime();
      haptic(9);
      purrAdd(0.15);
      moodAdd(1.8);
      trustAdd(0.6);
      const chained = t - wand.lastHitAt < 2400;
      wand.lastHitAt = t;
      wand.combo = chained ? wand.combo + 1 : 1;
      wand.cooldownUntil = t + 780;
      wand.stillT = 0;
      say('wand', { dur: 1500, force: wand.combo >= 2, gap: 600 });
      showComboTag(wand.combo >= 2 ? `사냥 성공 ×${wand.combo}` : '톡!');
      state.evt = `낚싯대 덮치기 성공 x${wand.combo}`;
      setPose(chained ? 'proud' : 'happy', 620);
    }
    return;
  }

  // 낚싯대 속도/정지 시간
  if (wand.active) {
    wand.activeT += dt;
    wand.fade = Math.min(1, wand.fade + dt * 6);
    const nvx = (wand.x - wand.px) / Math.max(dt, 0.001);
    const nvy = (wand.y - wand.py) / Math.max(dt, 0.001);
    wand.speed = lerp(wand.speed, Math.hypot(nvx, nvy), 0.35);
    wand.vx = nvx; wand.vy = nvy;
    wand.px = wand.x; wand.py = wand.y;
    if (wand.speed < 28) wand.stillT += dt; else wand.stillT = 0;
    wand.rot = -0.06 + Math.sin(t * 0.006) * 0.10 + clamp(nvx * 0.00045, -0.28, 0.28);
  } else {
    wand.fade = Math.max(0, wand.fade - dt * 3.2);
    wand.stillT = 0;
  }

  const active = wand.active;
  // 고양이 위치: 깃털 쪽으로 다가감
  if (active && t >= wand.cooldownUntil) {
    cat.targetX = clamp(wand.x, cat.homeX - 54, cat.homeX + 54);
  } else if (active) {
    cat.targetX = clamp(wand.x, cat.homeX - 54, cat.homeX + 54);
  } else {
    cat.targetX = cat.homeX;
  }

  if (t < wand.cooldownUntil) return;
  if (t < (state.bellyLockUntil || 0)) return;

  const focusX = cat.x, focusY = cat.baseY - 236;
  const dist = Math.hypot(wand.x - focusX, wand.y - focusY);

  if (active) {
    if (dist < 150) {
      if (wand.stillT >= 0.30) {
        // 덮치기!
        const x1 = clamp(wand.x - (wand.x < cat.x ? -10 : 10), cat.homeX - 76, cat.homeX + 76);
        wand.pounce = { t: 0, dur: 0.46, x0: cat.x, x1 };
        cat.extraY = 0;
        setPose('jump');
        emitDust(3, cat.x, cat.baseY - 10);
        AudioKit.voice('chatter', rand(0.95, 1.15), 0.55);
        haptic(6);
        state.evt = '낚싯대 → 폴짝 덮치기!';
        return;
      }
      setPose('hunt');
      // 조준 중 미세한 엉덩이 흔들림
      cat.vrot += Math.sin(t * 0.03) * 0.02;
    } else {
      setPose('curious');
      if (wand.speed > 520 && t - wand.lastChatter > 900) {
        wand.lastChatter = t;
        AudioKit.voice('chatter', rand(1.05, 1.25), 0.45);
      }
      if (t > wand.nextMeow && dist > 190) {
        wand.nextMeow = t + rand(2200, 3400);
        say('wandFar', { dur: 1700, gap: 1500 });
        AudioKit.voice('meow', rand(0.95, 1.1), 0.45);
      }
    }
  } else {
    // 낚싯대를 내려놓음
    if (['hunt', 'curious', 'hungry', 'proud'].includes(cat.pose) && !cat.poseUntil) resetPose();
    wand.combo = 0;
  }
}

// ───────────────────────── 도구: 츄르 ─────────────────────────
const churu = {
  active: false, x: 0, y: 0, fade: 0, t: 0, lickT: 0, licking: false,
  bites: 0, satisfied: false, empty: false, jig: 0, nextFar: 0, nextSay: 0,
  sway: 0,
};

function churuStart(p) {
  churu.active = true;
  churu.x = p.x; churu.y = p.y; churu.fade = 1; churu.t = 0;
  if (churu.empty || performance.now() - (churu.lastEndAt || 0) > 5000) {
    churu.bites = 0; churu.satisfied = false; churu.empty = false; churu.lickT = 0;
  }
  churu.licking = false;
}
function churuMove(p) {
  churu.x = p.x; churu.y = p.y;
  churu.x = clamp(churu.x, 22, W - 22);
  churu.y = clamp(churu.y, 110, cat.baseY - 40);
}
function churuEnd() {
  churu.active = false;
  churu.licking = false;
  churu.lastEndAt = performance.now();
}

function churuUpdate(dt, t) {
  if (state.tool !== 'churu') return;
  if (churu.active) {
    churu.t += dt;
    churu.fade = Math.min(1, churu.fade + dt * 6);
    // 고양이가 츄르 쪽으로 다가감
    cat.targetX = clamp(churu.x - 6, cat.homeX - 56, cat.homeX + 56);
  } else {
    churu.fade = Math.max(0, churu.fade - dt * 3.2);
    churu.licking = false;
    cat.targetX = cat.homeX;
    if (['curious', 'proud'].includes(cat.pose) && !cat.poseUntil) resetPose();
  }

  if (churu.jig > 0) churu.jig = Math.max(0, churu.jig - dt * 5);
  churu.sway = Math.sin(t * 0.004) * 0.045;

  if (!churu.active) return;
  if (t < (state.bellyLockUntil || 0)) return;

  const mouthX = cat.x + 2, mouthY = cat.baseY - 205;
  const dist = Math.hypot(churu.x - mouthX, churu.y - mouthY);
  const wasLicking = churu.licking;
  churu.licking = dist < 48 && !churu.empty;

  if (churu.licking) {
    if (!wasLicking) {
      churu.lickT = 0.28; // 바로 첫 챱챱
      setPose('happy');
      state.evt = '츄르 핥기 시작';
    }
    churu.lickT += dt;
    if (churu.lickT >= 0.42) {
      churu.lickT = 0;
      churu.bites++;
      churu.jig = 1;
      purrAdd(0.10);
      moodAdd(1.6);
      trustAdd(0.8);
      AudioKit.slurp();
      haptic(5);
      emitSparks(2, churu.x + 4, churu.y + 4, 18);
      kickSquash(1.015, 0.985);
      say('churu', { dur: 1400, gap: 800, force: churu.bites <= 2 });
      state.evt = `츄르 냠냠 (${churu.bites}번)`;
      if (churu.bites >= 6 && !churu.satisfied) {
        churu.satisfied = true;
        state.satisfiedUntil = t + 4500;
        moodAdd(4);
        trustAdd(3);
        purrAdd(0.25);
        emitHearts(6, cat.x, cat.baseY - 190, 56);
        say('churuFull', { dur: 2100, force: true });
        AudioKit.chime();
        AudioKit.voice('purr', 1.05, 0.75);
        setPose('proud', 1300);
        state.evt = '츄르 만족! (+기분·친밀)';
      } else if (churu.bites >= 9 && !churu.empty) {
        churu.empty = true;
        churu.licking = false;
        setPose('proud', 1500);
        say('churuFull', { dur: 2100, force: true, text: '다 먹었다! 만족~' });
        AudioKit.chime();
        state.evt = '츄르 다 먹음';
        churu.active = false;
      }
    }
  } else {
    if (wasLicking) { resetPose(); }
    if (!churu.satisfied || !cat.poseUntil) {
      if (dist > 70) setPose('curious'); else if (cat.pose === 'happy' && !cat.poseUntil) setPose('awake');
    }
    if (dist > 95 && t > churu.nextFar) {
      churu.nextFar = t + rand(1700, 2600);
      say('churuFar', { dur: 1700, gap: 1400 });
      AudioKit.voice('meow', rand(1.0, 1.12), 0.45);
    }
  }
}

// ───────────────────────── 휴지(대기) 행동 ─────────────────────────
const IDLE_ACTS = ['blink', 'sway', 'tilt', 'stretch', 'glance', 'yawn'];

function updateIdle(dt, t) {
  if (ptr.down) { state.idleT = 0; return; }
  if (state.tool === 'wand' && wand.active) { state.idleT = 0; return; }
  if (state.tool === 'churu' && churu.active) { state.idleT = 0; return; }
  state.idleT += dt;

  // 졸기: 22초 이상 아무도 안 만지면 눈 감고 꾸벅꾸벅
  if (!state.dozing && state.idleT > 22 && state.kissT <= 0) {
    state.dozing = true;
    setPose('happy');
    say('doze', { dur: 2600, force: false });
    state.evt = '졸기 시작 (눈 감음)';
  }
  if (state.dozing) {
    if (Math.random() < dt * 1.25) emitZzz(cat.x + 46, cat.baseY - 272);
    return;
  }

  // 자연스러운 깜빡임
  if (cat.pose === 'awake' && state.kissT <= 0 && !state.blinkAnim && t > state.nextBlink) {
    state.nextBlink = t + rand(2400, 5400);
    state.blinkAnim = { t: 0, dur: 0.16 };
  }
  if (state.blinkAnim && state.kissT <= 0) {
    const b = state.blinkAnim;
    b.t += dt;
    const u = clamp(b.t / b.dur, 0, 1);
    state.blink = Math.sin(Math.PI * u);
    if (u >= 1) { state.blinkAnim = null; state.blink = 0; }
  }

  // 가끔 혼자 하는 장난
  if (t > state.nextIdle && !cat.poseUntil && cat.pose === 'awake') {
    state.nextIdle = t + rand(2600, 5600);
    const act = IDLE_ACTS[(Math.random() * IDLE_ACTS.length) | 0];
    state.idleAct = act;
    switch (act) {
      case 'sway':
        cat.vrot += rand(-0.55, 0.55);
        break;
      case 'tilt':
        kickRot(rand(-1.1, 1.1));
        setPose('curious', 900);
        break;
      case 'stretch':
        kickSquash(0.945, 1.055);
        kickBob(-12);
        break;
      case 'glance':
        setPose('curious', 1100);
        break;
      case 'yawn':
        setPose('sleepy', 1300);
        AudioKit.yawn();
        say('yawn', { dur: 1500, gap: 5000 });
        break;
    }
    state.evt = '혼자 하기: ' + act;
  }
}

// ───────────────────────── 도구 전환 ─────────────────────────
function setTool(name) {
  if (state.tool === name) return;
  state.tool = name;
  for (const b of elTools.querySelectorAll('.tool')) {
    const on = b.dataset.tool === name;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  if (ptr.down) endPointer(ptr.x, ptr.y);
  wand.active = false; wand.pounce = null; wand.fade = 0;
  churu.active = false; churu.licking = false; churu.fade = 0;
  cat.targetX = cat.homeX;
  cat.extraY = 0;
  state.dozing = false;
  resetPose();
  if (name === 'hand') say('tipHand', { dur: 2600, force: true });
  else if (name === 'wand') say('tipWand', { dur: 2600, force: true });
  else say('tipChuru', { dur: 2600, force: true });
  state.evt = '도구: ' + name;
}

// ───────────────────────── 포인터 이벤트 ─────────────────────────
function onPointerDown(ev) {
  ev.preventDefault();
  AudioKit.unlock();
  // 손가락을 번갈아 연타해도 되도록: 기존 포인터가 있으면 먼저 정리
  if (ptr.id !== null) endPointer(ptr.x, ptr.y);
  const p = toLogical(ev);
  ptr.id = ev.pointerId; ptr.down = true;
  ptr.x = p.x; ptr.y = p.y; ptr.px = p.x; ptr.py = p.y;
  ptr.downX = p.x; ptr.downY = p.y; ptr.t0 = NOW(); ptr.moved = 0;
  try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
  state.idleT = 0;
  wakeIfDozing();
  hideHint();

  if (state.tool === 'hand') onHandDown(p);
  else if (state.tool === 'wand') wandStart(p);
  else if (state.tool === 'churu') churuStart(p);
}

function onPointerMove(ev) {
  if (ptr.id !== ev.pointerId || !ptr.down) return;
  ev.preventDefault();
  const p = toLogical(ev);
  const dx = p.x - ptr.x, dy = p.y - ptr.y;
  const dist = Math.hypot(dx, dy);
  ptr.moved += dist;
  ptr.px = ptr.x; ptr.py = ptr.y;
  ptr.x = p.x; ptr.y = p.y;
  state.idleT = 0;

  if (state.tool === 'hand') onHandMove(p, dx, dy, dist);
  else if (state.tool === 'wand') wandMove(p);
  else if (state.tool === 'churu') churuMove(p);
}

function onPointerUp(ev) {
  if (ptr.id !== ev.pointerId || !ptr.down) return;
  if (ev.cancelable) ev.preventDefault();
  endPointer(ptr.x, ptr.y);
}

function endPointer(x, y) {
  const p = { x, y };
  const tool = state.tool;
  if (tool === 'hand' && ptr.down) onHandUp(p);
  if (tool === 'wand' && ptr.down) wandEnd();
  if (tool === 'churu' && ptr.down) churuEnd();
  ptr.down = false; ptr.id = null; ptr.mode = 'idle'; ptr.holdCand = false; ptr.lock = false;
}

let hintTimer = null;
function hideHint() {
  if (state.hintShown && elBubble.textContent === LINES.hint[0]) {
    elBubble.classList.remove('show');
  }
}

canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
canvas.addEventListener('pointermove', onPointerMove, { passive: false });
canvas.addEventListener('pointerup', onPointerUp, { passive: false });
canvas.addEventListener('pointercancel', onPointerUp, { passive: false });
window.addEventListener('pointerup', (ev) => { if (ptr.down && ptr.id === ev.pointerId) endPointer(ptr.x, ptr.y); });
window.addEventListener('pointercancel', (ev) => { if (ptr.down && ptr.id === ev.pointerId) endPointer(ptr.x, ptr.y); });
window.addEventListener('blur', () => { if (ptr.down) endPointer(ptr.x, ptr.y); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ───────────────────────── 도구 버튼 / 상단 버튼 ─────────────────────────
elTools.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.tool');
  if (!btn) return;
  ev.preventDefault();
  AudioKit.unlock();
  setTool(btn.dataset.tool);
});
elTools.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); }, { passive: true });

elMute.addEventListener('click', (ev) => {
  ev.preventDefault(); ev.stopPropagation();
  AudioKit.unlock();
  const m = !AudioKit.muted;
  AudioKit.setMuted(m);
  elMute.setAttribute('aria-pressed', m ? 'true' : 'false');
  state.muted = m;
  if (!m) { AudioKit.tick(); }
});
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); }, { passive: true });

elZoneBtn.addEventListener('click', (ev) => {
  ev.preventDefault(); ev.stopPropagation();
  state.debug = !state.debug;
  elZoneBtn.setAttribute('aria-pressed', state.debug ? 'true' : 'false');
  elZoneChip.classList.toggle('hidden', !state.debug);
  elDebug.classList.toggle('hidden', !state.debug);
  if (state.debug) updateZoneChip();
});
elZoneBtn.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); }, { passive: true });

function updateZoneChip() {
  const z = state.zone;
  elZoneChip.textContent = `부위: ${z ? ZONE_KO[z] : '—'}`;
  if (state.debug) {
    elDebug.textContent =
      `기분 ${Math.round(state.mood)} · 친밀 ${Math.round(state.trust)}${bellySafe() ? ' (배 OK)' : ' (배 위험)'}\n` +
      `골골송 ${Math.round(state.purrLevel * 100)}% · 포즈 ${cat.pose}\n` +
      `도구 ${state.tool} · ${state.evt}`;
  }
}

// ───────────────────────── 리사이즈 ─────────────────────────
function resize() {
  const r = stage.getBoundingClientRect();
  cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  W = 390;
  H = W * cssH / cssW;
  kScale = canvas.width / W;
  CAT_H = Math.min(CAT_BASE_H, H * 0.44);
  USC = CAT_H / CAT_BASE_H; VSC = USC;
  cat.homeX = W / 2;
  cat.baseY = H * 0.795;
  if (!ptr.down && Math.abs(cat.x - cat.targetX) < 1) { cat.x = cat.homeX; cat.targetX = cat.homeX; }
  posBubble();
}
window.addEventListener('resize', resize);
if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);

// ───────────────────────── 업데이트 ─────────────────────────
let lastFrame = 0;

function update(dt, t) {
  // ── 스프링 물리 ──
  {
    const k = 320, c = 16;
    cat.vsx += (-k * (cat.sx - 1) - c * cat.vsx) * dt; cat.sx += cat.vsx * dt;
    const ky = 300, cy = 13;
    cat.vsy += (-ky * (cat.sy - 1) - cy * cat.vsy) * dt; cat.sy += cat.vsy * dt;
    cat.vrot += (-180 * cat.rot - 14 * cat.vrot) * dt; cat.rot += cat.vrot * dt;
    cat.vbob += (-260 * cat.bob - 17 * cat.vbob) * dt; cat.bob += cat.vbob * dt;
    if (!wand.pounce) {
      cat.vx += (-110 * (cat.x - cat.targetX) - 14 * cat.vx) * dt; cat.x += cat.vx * dt;
    }
  }
  cat.sx = clamp(cat.sx, 0.7, 1.4); cat.sy = clamp(cat.sy, 0.7, 1.4);
  cat.rot = clamp(cat.rot, -0.9, 0.9);

  // ── 포즈 ──
  updatePose(dt, t);
  if (cat.flopT > 0) { cat.flopT += dt; if (cat.flopT >= cat.flopDur) cat.flopT = 0; }

  // ── 예약된 삐침(하악 후) ──
  if (state.pendingSulkAt && t >= state.pendingSulkAt) {
    state.pendingSulkAt = 0;
    if (cat.pose !== 'sulk') {
      setPose('sulk', state.pendingSulkDur);
      emitText('흥…', cat.x, cat.baseY - 250, '#7a5a3a', 20);
    }
  }

  // ── 눈키스 타임라인 ──
  updateKiss(dt);

  // ── 골골송 감쇠 ──
  if (state.purrLevel > 0) {
    state.purrLevel *= Math.exp(-dt / 1.75);
    if (state.purrLevel < 0.008) state.purrLevel = 0;
  }
  AudioKit.setPurr(state.purrLevel);

  // ── 기분 서서히 감쇠(방치 시) ──
  if (state.idleT > 8 && state.mood > 6) state.mood = Math.max(6, state.mood - dt * 0.3);

  // ── 긴 터치(눈키스) 홀드 ──
  if (ptr.down && state.tool === 'hand' && ptr.holdCand && !ptr.lock) {
    ptr.holdT += dt;
    if (ptr.holdT >= HOLD_KISS) {
      ptr.holdCand = false;
      ptr.lock = true;
      ptr.mode = 'hold';
      eyeKiss();
    }
  }

  // ── 도구별 프레임 로직 ──
  wandUpdate(dt, t);
  churuUpdate(dt, t);

  // ── 휴지 행동 ──
  updateIdle(dt, t);

  // ── 화면 흔들림/글로우 ──
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  let glowT = 0;
  if (state.kissT > 0) {
    const k = state.kissT;
    glowT = Math.max(glowT, k > 0.18 && k < 2.05 ? Math.sin(clamp((k - 0.18) / 1.87, 0, 1) * Math.PI) * 0.9 : 0);
  }
  if (state.satisfiedUntil > t) glowT = Math.max(glowT, 0.55);
  state.glow = lerp(state.glow, glowT, 1 - Math.exp(-dt * 8));

  // ── 파티클 ──
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.max) { parts.splice(i, 1); continue; }
    if (p.type === 'petal') {
      p.x += (p.vx + Math.sin((p.life + p.seed) * 2.2) * 22) * dt;
      p.y += p.vy * dt; p.rot += p.vr * dt;
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += (p.g || 0) * dt;
      if (p.vr) p.rot += p.vr * dt;
      if (p.vx) p.vx *= Math.exp(-dt * 1.2);
    }
  }
  // 꽃잎 생성
  state.petalT = (state.petalT || 0) - dt;
  if (state.petalT <= 0) {
    state.petalT = rand(0.22, 0.55);
    addP({ type: 'petal', x: rand(W * 0.35, W + 16), y: rand(-14, H * 0.30), vx: rand(-34, -16), vy: rand(18, 34),
      life: 0, max: rand(8, 13), size: rand(4.5, 7.5), rot: rand(0, TAU), vr: rand(-1.6, 1.6),
      seed: rand(0, 10), layer: Math.random() < 0.42 ? 1 : 0, color: pickColor(['#f7c9d3', '#f3b4c4', '#fadde4', '#fbe7ea']) });
  }

  // ── HUD ──
  updateHud(dt, t);
}

let lastHud = { mood: -1, trust: -1, zone: '', dbg: '' };
function updateHud(dt, t) {
  const m = Math.round(state.mood), tr = Math.round(state.trust);
  if (m !== lastHud.mood) { lastHud.mood = m; elMoodFill.style.width = m + '%'; elMoodVal.textContent = m; }
  if (tr !== lastHud.trust) { lastHud.trust = tr; elTrustFill.style.width = tr + '%'; elTrustVal.textContent = tr; }
  if (state.debug) {
    const s = `${Math.round(state.mood)}|${Math.round(state.trust)}|${Math.round(state.purrLevel * 100)}|${cat.pose}|${state.tool}|${state.evt}|${ZONE_KO[state.zone] || '—'}`;
    if (s !== lastHud.dbg) { lastHud.dbg = s; updateZoneChip(); }
  }
  posBubble();
}

// ───────────────────────── 렌더 ─────────────────────────
function drawBg() {
  const e = images.bg;
  if (e && e.img) {
    const iw = e.img.naturalWidth, ih = e.img.naturalHeight;
    const sc = Math.max(W / iw, H / ih) * 1.015;
    const dw = iw * sc, dh = ih * sc;
    const dx = (W - dw) / 2 + Math.sin(performance.now() * 0.00007) * 3;
    const dy = (H - dh) / 2;
    ctx.drawImage(e.img, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#e6cfae'; ctx.fillRect(0, 0, W, H);
  }
  // 한지 빛 번짐(위쪽)
  let g = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  g.addColorStop(0, 'rgba(255,247,228,0.28)');
  g.addColorStop(1, 'rgba(255,247,228,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.5);
  // 비네트
  g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.48, H * 0.68);
  g.addColorStop(0, 'rgba(70,46,26,0)');
  g.addColorStop(1, 'rgba(60,38,20,0.26)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function drawPetal(p) {
  const a = Math.min(1, p.life / 0.7) * Math.min(1, (p.max - p.life) / 1.2);
  ctx.save();
  ctx.globalAlpha = 0.85 * a;
  ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawCat(t) {
  const breathAmp = state.dozing ? 0.020 : 0.012;
  const breath = 1 + Math.sin(t * 0.0021) * breathAmp;
  const tremor = state.purrLevel > 0.28 ? Math.sin(t * 0.085) * 0.0045 * state.purrLevel : 0;
  let sx = cat.sx * (2 - breath) + tremor;
  let sy = cat.sy * breath - tremor * 0.5;
  let rot = cat.rot;
  let y = cat.baseY + cat.bob + cat.extraY;
  let cxDraw = cat.x;

  // 발라당(배 애교) 플롭 — 화면 밖으로 넘어가지 않게 살짝 옆으로 누움
  if (cat.flopT > 0) {
    const u = clamp(cat.flopT / cat.flopDur, 0, 1);
    const s = Math.sin(Math.PI * u);
    const ss = Math.pow(s, 0.8);
    rot += -0.46 * ss;
    cxDraw += 44 * ss;
    y += -8 * s;
    sx *= 1 + 0.04 * s;
  }

  // 그림자
  const shW = 66 * clamp(sx, 0.8, 1.25) * (1 - Math.abs(cat.extraY) * 0.004);
  const shg = ctx.createRadialGradient(cat.x, cat.baseY + 4, 2, cat.x, cat.baseY + 4, shW);
  shg.addColorStop(0, 'rgba(64,40,20,0.34)');
  shg.addColorStop(0.7, 'rgba(64,40,20,0.16)');
  shg.addColorStop(1, 'rgba(64,40,20,0)');
  ctx.save();
  ctx.translate(cat.x, cat.baseY + 5);
  ctx.scale(1, 0.20);
  ctx.translate(-cat.x, -(cat.baseY + 5));
  ctx.fillStyle = shg;
  ctx.beginPath(); ctx.arc(cat.x, cat.baseY + 5, shW, 0, TAU); ctx.fill();
  ctx.restore();

  // 'curious' 포즈는 별도 그림 없이 기본 대기 원본 수채화(calico_idle)를 조금 더 갸웃(tilt)·살짝 들뜨게 그린다
  const POSE_ALIAS = { curious: 'awake' };
  const drawPose = (key, alpha, dxShift = 0, dyShift = 0) => {
    const srcKey = POSE_ALIAS[key] || key;
    if (!images[srcKey] || !images[srcKey].img) return;
    const img = images[srcKey].img;
    const aspect = img.naturalWidth / img.naturalHeight;
    let dw, dh;
    if (POSE_PORTRAIT[srcKey] !== false) { dh = CAT_H; dw = dh * aspect; }
    else { dw = Math.min(CAT_H * 0.96, 304); dh = dw / aspect; }
    let pRot = rot, pSx = sx, pSy = sy;
    if (key === 'curious') { pRot -= 0.09; pSx *= 1.02; pSy *= 1.02; }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cxDraw + dxShift, y + dyShift);
    ctx.rotate(pRot);
    ctx.scale(pSx, pSy);
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
  };

  if (cat.poseBlend < 1 && cat.prevPose !== cat.pose) {
    drawPose(cat.prevPose, 1 - cat.poseBlend);
    drawPose(cat.pose, cat.poseBlend);
  } else {
    drawPose(cat.pose, 1);
  }
  // 눈 깜빡임·눈키스 — 가짜 눈 대신 원본 뜬 눈(calico_idle) ↔ 감은 눈(happy)의 부드러운 크로스페이드
  // 감는 구간 후반에만 짧게 페이드(자연 깜빡임은 거의 한 프레임 전환, 눈키스는 0.3초 남짓).
  // happy는 얼굴(눈선)이 awake 얼굴에 겹치도록 위치를 맞춰가며 페이드 인한다.
  if (cat.pose === 'awake' && state.blink > 0.01) {
    const b = clamp(state.blink, 0, 1);
    const k = clamp((b - 0.55) / 0.30, 0, 1);
    const e = k * k * (3 - 2 * k);
    if (e > 0.001) {
      drawPose('happy', e, FACE_U * USC * (1 - e), (HAPPY_EYE_V - FACE_V) * VSC * (1 - e));
    }
  }
}

function drawZonesDebug() {
  if (!state.debug) return;
  ctx.save();
  ctx.lineWidth = 1.4;
  ctx.font = '700 11px "Noto Sans CJK KR", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const cx = cat.x, by = cat.baseY;
  const zones = [
    { key: 'head', ell: [0, 254, 80, 56], color: '#3d7bd6' },
    { key: 'eyes', ell: [FACE_U, FACE_V, 36, 28], color: '#d13f8c' },
    { key: 'chin', ell: [FACE_U, 180, 44, 16], color: '#2f9e6e' },
    { key: 'back', ell: [-58, 130, 26, 48], color: '#b57b1d' },
    { key: 'back', ell: [58, 130, 26, 48], color: '#b57b1d' },
    { key: 'back', ell: [0, 163, 36, 14], color: '#b57b1d' },
    { key: 'belly', ell: [0, 86, 32, 62], color: '#d1462f' },
    { key: 'butt', ell: [-58, 40, 28, 40], color: '#7b4dc9' },
    { key: 'butt', ell: [58, 40, 28, 40], color: '#7b4dc9' },
    { key: 'paw', ell: [0, 10, 28, 11], color: '#2a8fa8' },
  ];
  for (const z of zones) {
    const [u, v, rx, ry] = z.ell;
    ctx.beginPath();
    ctx.ellipse(cx + u * USC, by - v * VSC, rx * USC, ry * VSC, 0, 0, TAU);
    ctx.fillStyle = z.color + '22';
    ctx.fill();
    ctx.strokeStyle = z.color + 'cc';
    ctx.stroke();
    ctx.fillStyle = z.color;
    ctx.fillText(ZONE_KO[z.key], cx + u * USC, by - v * VSC);
  }
  // 기준 박스
  ctx.strokeStyle = 'rgba(60,44,30,0.5)';
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(cx - NOMINAL_W / 2 * USC, by - CAT_H, NOMINAL_W * USC, CAT_H);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawHoldRing() {
  if (!(ptr.down && state.tool === 'hand' && ptr.holdCand && !ptr.lock)) return;
  const u = clamp(ptr.holdT / HOLD_KISS, 0, 1);
  const cx = cat.x + FACE_U * USC, cy = cat.baseY - FACE_V * VSC;
  const rr = 46 * USC;
  ctx.save();
  ctx.lineWidth = Math.max(2.4, 4 * USC);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,248,230,0.55)';
  ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,168,84,0.98)';
  ctx.beginPath(); ctx.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
  ctx.restore();
}

function drawWand() {
  if (wand.fade <= 0.01) return;
  const e = images.wand;
  if (!e || !e.img) return;
  const w = 158, h = w * e.img.naturalHeight / e.img.naturalWidth;
  ctx.save();
  ctx.globalAlpha = wand.fade;
  ctx.translate(wand.x, wand.y - 2);
  ctx.rotate(Math.PI + wand.rot);
  // 손잡이 끝이 화면 아래로 향하도록 뒤집어 그린다 (깃털 중심을 손가락에 고정)
  ctx.drawImage(e.img, -0.80 * w, -0.77 * h, w, h);
  ctx.restore();
  // 깃털 끝 반짝
  if (wand.active) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() * 0.01);
    ctx.fillStyle = '#fff1c2';
    ctx.beginPath(); ctx.arc(wand.x, wand.y, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

function drawChuru() {
  if (churu.fade <= 0.01) return;
  const e = images.churu;
  if (!e || !e.img) return;
  const h = 112, w = h * e.img.naturalWidth / e.img.naturalHeight;
  const jig = churu.jig > 0 ? Math.sin(churu.jig * 26) * 0.07 * churu.jig : 0;
  ctx.save();
  ctx.globalAlpha = churu.fade;
  ctx.translate(churu.x, churu.y);
  ctx.rotate(0.10 + churu.sway + jig);
  // 노즐(짤리는 끝)을 손가락 위치에 고정
  ctx.drawImage(e.img, -0.14 * w, -0.84 * h, w, h);
  ctx.restore();
}

function render(t) {
  ctx.setTransform(kScale, 0, 0, kScale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const shake = state.shake;
  ctx.save();
  if (shake > 0.01) ctx.translate(rand(-1, 1) * shake * 7, rand(-1, 1) * shake * 5);

  drawBg();

  // 뒤쪽 꽃잎
  for (const p of parts) if (p.type === 'petal' && p.layer === 0) drawPetal(p);

  // 따뜻한 글로우(눈키스·만족)
  if (state.glow > 0.01) {
    const g = ctx.createRadialGradient(cat.x, cat.baseY - 170, 30, cat.x, cat.baseY - 170, 250);
    g.addColorStop(0, `rgba(255,228,150,${(0.42 * state.glow).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(255,206,130,${(0.20 * state.glow).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  drawCat(t);
  drawZonesDebug();
  drawHoldRing();
  drawWand();
  drawChuru();

  // 앞쪽 꽃잎 + 파티클
  for (const p of parts) if (p.type === 'petal' && p.layer === 1) drawPetal(p);
  for (const p of parts) if (p.type !== 'petal') drawOneParticle(p);

  ctx.restore();
}

function drawOneParticle(p) {
  const u = p.life / p.max;
  const a = 1 - u;
  switch (p.type) {
    case 'heart': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.6);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      const s = p.size * (0.7 + 0.3 * Math.min(1, p.life * 5));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.36);
      ctx.bezierCurveTo(-s * 0.12, s * 0.18, -s * 0.58, 0, -s * 0.58, -s * 0.30);
      ctx.bezierCurveTo(-s * 0.58, -s * 0.62, -s * 0.12, -s * 0.66, 0, -s * 0.34);
      ctx.bezierCurveTo(s * 0.12, -s * 0.66, s * 0.58, -s * 0.62, s * 0.58, -s * 0.30);
      ctx.bezierCurveTo(s * 0.58, 0, s * 0.12, s * 0.18, 0, s * 0.36);
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'note': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.5);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      const s = p.size;
      ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, s * 0.52, s * 0.42, s * 0.30, -0.35, 0, TAU); ctx.fill();
      ctx.lineWidth = Math.max(1.4, s * 0.14); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 0.36, s * 0.5); ctx.lineTo(s * 0.36, -s * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.36, -s * 0.62); ctx.quadraticCurveTo(s * 0.95, -s * 0.5, s * 0.72, -s * 0.02); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'spark': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.7);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      const s = p.size * (0.8 + 0.4 * Math.sin(p.life * 20));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = i * Math.PI / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? s : s * 0.36;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
      break;
    }
    case 'dust': {
      ctx.save();
      ctx.globalAlpha = a * 0.5;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + u * 0.9), 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'trail': {
      ctx.save();
      const r = p.size * (1.25 - u * 0.9);
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
      g.addColorStop(0, p.color);
      g.addColorStop(1, 'rgba(255,240,220,0)');
      ctx.globalAlpha = 0.55 * a;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'ripple': {
      ctx.save();
      ctx.globalAlpha = 0.5 * a;
      ctx.strokeStyle = p.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 8 + u * 26, 0, TAU); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'swipe': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.strokeStyle = p.color; ctx.lineCap = 'round';
      const k = 0.4 + u * 0.85;
      for (let i = 0; i < 3; i++) {
        ctx.lineWidth = 5.5 - i * 1.1;
        ctx.beginPath();
        const ox = p.x + p.dir * (-26 + i * 20) * k;
        ctx.moveTo(ox, p.y - 34 * k);
        ctx.quadraticCurveTo(ox + p.dir * 26, p.y - 4 * k, ox + p.dir * 10, p.y + 30 * k);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'text': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.8);
      ctx.translate(p.x, p.y - u * 22);
      ctx.rotate(p.rot || 0);
      ctx.font = `800 ${p.size}px "Noto Sans CJK KR", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,250,238,0.9)';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
      break;
    }
    case 'zzz': {
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.5) * Math.min(1, p.life * 2);
      ctx.translate(p.x + Math.sin(p.life * 2.5) * 8, p.y);
      ctx.rotate(p.rot || 0);
      ctx.font = `800 ${p.size + u * 5}px "Noto Sans CJK KR", sans-serif`;
      ctx.fillStyle = p.color;
      ctx.fillText('z', 0, 0);
      ctx.restore();
      break;
    }
  }
}

// ───────────────────────── 메인 루프 ─────────────────────────
function frame(ts) {
  requestAnimationFrame(frame);
  if (!lastFrame) lastFrame = ts;
  let dt = (ts - lastFrame) / 1000;
  lastFrame = ts;
  if (dt > 0.06) dt = 0.06;
  if (!state.ready) { return; }
  update(dt, ts);
  render(ts);
}

// ───────────────────────── 부팅 ─────────────────────────
async function boot() {
  resize();
  await loadImages();
  state.ready = true;

  // 초기 상태
  state.nextIdle = NOW() + rand(3200, 5200);
  state.nextBlink = NOW() + rand(1800, 3200);
  state.mood = 62; state.trust = 34;
  setPose('awake');
  updateHud(0, NOW());

  // 시작 안내 말풍선
  state.hintShown = true;
  setTimeout(() => { if (!ptr.down && state.strokeCount === 0) say('hint', { dur: 3600, force: true }); }, 500);

  requestAnimationFrame(frame);
}

// ───────────────────────── QA/디버그 훅 ─────────────────────────
window.__hideout = {
  get ready() { return state.ready; },
  imageStats,
  get state() {
    return {
      mood: state.mood, trust: state.trust, purr: state.purrLevel, tool: state.tool,
      pose: cat.pose, prevPose: cat.prevPose, poseUntil: cat.poseUntil, blink: state.blink,
      kissT: state.kissT, dozing: state.dozing, zone: state.zone, evt: state.evt,
      debug: state.debug, satisfied: state.satisfiedUntil > NOW(), bellySafe: bellySafe(),
      lastPatCombo: state.lastPatCombo, hissCount: state.hissCount, bellyLoveCount: state.bellyLoveCount,
      strokeCount: state.strokeCount, shake: state.shake, muted: AudioKit.muted,
      bubble: elBubble.classList.contains('show') ? elBubble.textContent : '',
      bubbleVisible: elBubble.classList.contains('show'),
      comboTag: elCombo.classList.contains('show') ? elCombo.textContent : '',
      catX: cat.x, catY: cat.baseY, catSx: cat.sx, catSy: cat.sy, catRot: cat.rot,
      wandActive: wand.active, wandPounce: !!wand.pounce, wandCombo: wand.combo, wandFade: wand.fade,
      churuActive: churu.active, churuLicking: churu.licking, churuBites: churu.bites, churuFade: churu.fade,
      particles: parts.length, joyHearts: parts.filter(p => p.type === 'heart').length,
      audioState: AudioKit.ctx ? AudioKit.ctx.state : 'none',
      purrGain: AudioKit.purrGain ? AudioKit.purrGain.gain.value : 0,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      zoneChip: elZoneChip.classList.contains('hidden') ? '' : elZoneChip.textContent,
      debugPanel: elDebug.classList.contains('hidden') ? '' : elDebug.textContent,
    };
  },
  catRect() { return { x: cat.x, baseY: cat.baseY, h: CAT_H, home: cat.homeX }; },
  zoneCenter(name) { return zoneCenter(name); },
  zoneAt(x, y) { return zoneAt(x, y); },
  setTrust(v) { state.trust = clamp(v, 0, 100); },
  setMood(v) { state.mood = clamp(v, 0, 100); },
  setBlink(v) { state.blink = clamp(v, 0, 1); state.blinkAnim = null; },
  setTool(name) { setTool(name); },
  wake() { state.dozing = false; state.idleT = 0; resetPose(); },
  forceDoze() { state.idleT = 23; },
};
window.__hideout.imageStats = imageStats;

boot().catch((e) => { console.error('boot failed', e); });
