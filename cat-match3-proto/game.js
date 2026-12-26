/* ============================================================================
   🐾 고양이 애니팡 (매치3 퍼즐) — 독립 프로토타입 v2 (손맛 · 사운드 · 시인성 대개편)
   〈길냥이 메이커〉 수채화 고양이 6품종 + 무지개 츄르 자산만 사용
   - 7×7 격자 · 60초 · 스와이프/탭 두 번 교체 · 줄폭탄 · 냥폭탄 · 무지개 츄르 · 연쇄 콤보 피버(×2)
   - v2 사운드: 저음 킥 펀치 팝 + 펜타토닉 벨 + 버블 스냅 · 레이저/서브베이스 · 신스 BGM(일반/피버/허리)
   - v2 시인성: 빗금 폐기 → 금빛 ◄► 가로 줄폭탄 · 시안 ▲▼ 세로 줄폭탄 · 붉은-황금 3×3 냥폭탄 · 회전 무지개 후광
   - v2 손맛: 히트스톱(35~55ms) · 스쿼시&스트레치(1.18배 팡 · 착지 바운스) · 차등 화면 흔들림 · 햅틱 · 20~30% 빠른 템포
   - window.__catMatch3.qa.selfTest() · 상태/QA 훅 제공
   ========================================================================== */
(function(){
'use strict';

/* ======================= 0. 상수 · 유틸 ======================= */
const N = 7;
const K = N * N;
const RAINBOW = 6;
const GAME_TIME = 60;
const HINT_DELAY = 4000;      // ms 무입력 시 자동 힌트
const FEVER_TRIGGER = 5;      // 연속 콤보 ≥ 5 → 피버
const FEVER_TIME = 8;         // s
const STORAGE_BEST = 'catMatch3.v1.best';
const STORAGE_MUTE = 'catMatch3.v1.muted';
const GRADE = { S: 30000, A: 18000, B: 9000, C: 3000 };

const SWAP_MS = 95;            // v2: 교체 즉응성 (130→95ms, 약 27% 경쾌)
const STEP_GHOST_MS = 170;     // v2: 연쇄 템포 (235→170ms, 약 28% 경쾌)
const DROP_MS = 185;           // v2: 낙하 기준 (250→185ms)
const SWIPE_MIN_PX = 16;       // v2: 엄지 스와이프 임계 = max(16, cell×0.35) ≈ 18px
const SWIPE_CELL_RATIO = 0.35;
const GHOST_POP_SCALE = 1.18;  // v2: 터지기 전 1.18배 팡!
const LAND_SQUASH = 0.15;      // v2: 착지 납작-복원 바운스 진폭
const SEL_SCALE = 1.12;        // v2: 선택 타일 쫀득한 탄성 확대
const HAPTIC = { match: 12, invalid: 8, special: [20, 25, 35], fever: [25, 30, 25, 30, 45] };
const HITSTOP = { special: 45, bomb: 50, rainbow: 55, combo5: 35, comboMax: 55 };
const LASER = { dur: 280, row: '#FFB300', col: '#19C3FF', core: '#FFFFFF' };
function laserSpec(dir){ return { dir: dir, dur: LASER.dur, color: dir === 'h' ? LASER.row : LASER.col, core: LASER.core }; }

const CATS = [
  { id:'cheese', name:'치즈',  ring:'#F29A1F', bg:'#FFEFC4', bg2:'#FFDD93', ink:'#8A4700' },
  { id:'black',  name:'까망이', ring:'#7A5CC4', bg:'#E7DFFC', bg2:'#D0BEF7', ink:'#3A2474' },
  { id:'white',  name:'흰둥이', ring:'#4E93DB', bg:'#E0F0FF', bg2:'#BADAF9', ink:'#10467E' },
  { id:'tabby',  name:'태비',  ring:'#6E9A36', bg:'#E6F2CB', bg2:'#CCE49F', ink:'#2F5010' },
  { id:'brown',  name:'갈색',  ring:'#9A6532', bg:'#F3DEC4', bg2:'#E6C297', ink:'#4E2C0E' },
  { id:'calico', name:'삼색이', ring:'#E2637A', bg:'#FFDDE3', bg2:'#FBBAC7', ink:'#8E2238' }
];
const CHURU = { id:'churu', name:'무지개 츄르', ring:'#FF8FC7', bg:'#FFF6D8', bg2:'#FFE49C', ink:'#8A3C64' };

const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInQuad = t => t * t;
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const frand = Math.random;   // 시각 연출 전용 난수 (엔진 RNG와 분리)

function roundRect(c, x, y, w, h, r){
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}
const fmt = n => Number(n).toLocaleString('ko-KR');

/* ======================= 1. RNG ======================= */
function mulberry32(a){
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = Math.random;
const rnd = () => rng();
const rndInt = n => Math.floor(rng() * n);
const rndType = () => rndInt(6);

/* ======================= 2. 상태 ======================= */
const S = {
  mode: 'title',            // title | playing | paused | result
  gen: 0,
  board: [],
  score: 0, best: 0, newBest: false,
  timeLeft: GAME_TIME, timeUp: false,
  combo: 0, maxCombo: 0,
  fever: false, feverLeft: 0, feverCount: 0,
  specialsMade: 0, specialsUsed: 0,
  moves: 0, clears: 0, invalidSwaps: 0, hintsShown: 0, autoShuffles: 0, rainbowSwaps: 0,
  busy: false, selected: null, hint: null, hintAuto: false,
  lastInput: 0, lastTickSec: -1,
  result: null, muted: false,
  soundCounts: {}, voicesPlayed: [], lastSound: '',
  shuffleMix: 0, shakeT: 0, shakeMag: 0, shakeDur: 0.24, lastShake: null,
  hapticLog: [], hitstopCount: 0, hitstopTotal: 0, lastHitstop: 0, laserCount: 0,
  W: 0, H: 0, overflowX: 0, overflowY: 0,
  seed: 0, version: '2.0',
  fps: 0
};

function loadNum(key, def){ try { const v = parseInt(localStorage.getItem(key), 10); return isFinite(v) && v > 0 ? v : def; } catch (e) { return def; } }
S.best = loadNum(STORAGE_BEST, 0);
try { S.muted = localStorage.getItem(STORAGE_MUTE) === '1'; } catch (e) {}

/* ======================= 3. DOM ======================= */
const $ = id => document.getElementById(id);
const canvas = $('boardCanvas');
const ctx = canvas.getContext('2d');
const wrapEl = $('boardWrap');

/* 캔버스 좌표계 */
const CV = { size: 378, dpr: 2, pad: 8, gap: 2, cell: 50, step: 52 };
const cellLeft = c => CV.pad + c * CV.step;
const cellTop = r => CV.pad + r * CV.step;

function layout(){
  const size = Math.round(wrapEl.clientWidth) || 378;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  CV.size = size; CV.dpr = dpr; CV.pad = 8; CV.gap = 2;
  CV.cell = (size - CV.pad * 2 - CV.gap * (N - 1)) / N;
  CV.step = CV.cell + CV.gap;
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
}

/* ======================= 4. 이미지 ======================= */
const IMG = {};
const imgStats = { total: 0, loaded: 0, failed: [], names: [] };
(function loadImages(){
  const list = CATS.map(c => [c.id, 'assets/tiles/' + c.id + '.webp']);
  list.push(['churu', 'assets/tiles/churu.webp']);
  imgStats.total = list.length;
  for (const [key, src] of list){
    const im = new Image();
    IMG[key] = im; imgStats.names.push(src);
    im.onload = () => { imgStats.loaded++; };
    im.onerror = () => { imgStats.failed.push(src); };
    im.src = src;
  }
})();
function imageStats(){ return { total: imgStats.total, loaded: imgStats.loaded, failed: imgStats.failed.slice(), names: imgStats.names.slice(), ok: imgStats.loaded === imgStats.total && imgStats.failed.length === 0 }; }

/* ======================= 5. 사운드 (Web Audio 아케이드 펀치 + 신스 BGM) ======================= */
const BGM_BPM = { normal: 112, fever: 152, hurry: 140 };
const BGM_BASS = {
  normal: [36, 36, 43, 43, 45, 45, 41, 41],   // 2마디(8박) 베이스: C C G G | A A F F
  fever:  [36, 36, 43, 43, 41, 41, 43, 43],
  hurry:  [33, 33, 40, 40, 41, 41, 43, 43]    // A A E E | F F G G (긴장)
};
const BGM_LEAD = {
  normal: [0, -1, 2, -1, 4, -1, 2, -1, 5, -1, 4, -1, 2, -1, 0, -1],
  fever:  [5, 6, 7, 6, 5, 4, 5, 7, 8, 7, 6, 5, 4, 5, 7, 5],
  hurry:  [2, 2, 4, 3, 2, 4, 5, 4, 2, 2, 4, 3, 5, 4, 2, 0]
};
const BGM_PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];   // C장조 펜타토닉 (반음, C5=523.25Hz 기준)
function bgmSpec(mode){ return { mode: mode, bpm: BGM_BPM[mode] || 0, lead: (BGM_LEAD[mode] || []).length, bass: (BGM_BASS[mode] || []).length }; }
function midiFreq(m){ return 440 * Math.pow(2, (m - 69) / 12); }

const Sound = (function(){
  let ac = null, master = null, comp = null, sfxBus = null, musicBus = null, noiseBuf = null;
  let bgmTimer = null, bgmMode = 'off', bgmStep = 0, bgmNext = 0, bgmBeats = 0, bgmSwitches = 0;
  function bump(name){ S.soundCounts[name] = (S.soundCounts[name] || 0) + 1; S.lastSound = name; }
  function ensure(){
    if (S.muted) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!ac){
        ac = new AC();
        master = ac.createGain(); master.gain.value = 0.64;
        comp = ac.createDynamicsCompressor();
        try {
          comp.threshold.value = -16; comp.knee.value = 24; comp.ratio.value = 6;
          comp.attack.value = 0.003; comp.release.value = 0.16;
        } catch (e) {}
        master.connect(comp); comp.connect(ac.destination);
        sfxBus = ac.createGain(); sfxBus.gain.value = 1.0; sfxBus.connect(master);
        musicBus = ac.createGain(); musicBus.gain.value = 0.36; musicBus.connect(master);
        noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate), ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended'){ const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { return null; }
    return ac;
  }
  function dest(opt){ return (opt && opt.bus === 'music') ? musicBus : sfxBus; }
  function tone(freq, dur, opt){
    const c = ensure(); if (!c) return;
    opt = opt || {};
    try {
      const t0 = c.currentTime + (opt.when || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = opt.type || 'sine';
      o.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (opt.slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.slideTo), t0 + dur);
      const vol = opt.vol == null ? 0.18 : opt.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + (opt.attack || 0.006));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = o;
      if (opt.lowpass){ const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lowpass; o.connect(f); node = f; }
      node.connect(g); g.connect(dest(opt));
      o.start(t0); o.stop(t0 + dur + 0.04);
    } catch (e) {}
  }
  function noise(dur, opt){
    const c = ensure(); if (!c) return;
    opt = opt || {};
    try {
      const t0 = c.currentTime + (opt.when || 0);
      const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = opt.type || 'bandpass'; f.Q.value = opt.q || 0.9;
      f.frequency.setValueAtTime(opt.f0 || 1200, t0);
      if (opt.f1) f.frequency.exponentialRampToValueAtTime(opt.f1, t0 + dur);
      const g = c.createGain();
      const vol = opt.vol == null ? 0.12 : opt.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + (opt.attack || 0.012));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(dest(opt));
      src.start(t0); src.stop(t0 + dur + 0.04);
    } catch (e) {}
  }
  function kick(when, f0, f1, dur, vol, music){
    const c = ensure(); if (!c) return;
    try {
      const t0 = c.currentTime + (when || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0 || 120, t0);
      o.frequency.exponentialRampToValueAtTime(f1 || 45, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(music ? musicBus : sfxBus);
      o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  }
  function bell(f, when, vol, dur){
    const d = dur || 0.22;
    tone(f, d, { type:'triangle', vol: vol, when: when });
    tone(f * 2, d * 0.55, { type:'sine', vol: vol * 0.42, when: when });
    tone(f * 3.01, d * 0.32, { type:'sine', vol: vol * 0.18, when: when });
  }
  function voice(name, vol){
    const c = ensure(); if (!c) return;
    try {
      const a = new Audio('assets/voices/' + name + '.mp3');
      a.volume = vol == null ? 0.5 : vol;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
      bump('voice:' + name);
      S.voicesPlayed.push(name);
    } catch (e) {}
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0];
  function comboFreq(c){
    const i = Math.min(8, Math.max(0, c - 1));
    return PENTA[i % 5] * Math.pow(2, Math.floor(i / 5));
  }
  /* ---- 신스 BGM 루프 (퍼커션 · 베이스 · 마림바) ---- */
  function stepDur(){ return 60 / (BGM_BPM[bgmMode] || 112) / 4; }
  function playBgmStep(step, when){
    const mode = bgmMode; if (mode === 'off') return;
    const bar = Math.floor(step / 16) % 2;
    const s16 = step % 16;
    const beat = Math.floor(s16 / 4);
    // 킥
    if (s16 === 0 || s16 === 8 || (mode === 'fever' && (s16 === 10 || s16 === 14)) || (mode === 'hurry' && s16 === 14))
      kick(when, 135, 50, 0.13, 0.32, true);
    // 하이햇
    if (s16 % 2 === 0 && (mode !== 'normal' || s16 % 4 === 0))
      noise(0.028, { type:'highpass', f0: 7600, f1: 6400, q: 0.6, vol: 0.05, when: when, bus: 'music' });
    // 스네어(가벼운 클랩)
    if (s16 === 4 || s16 === 12)
      noise(0.065, { type:'bandpass', f0: 1900, f1: 1400, q: 1.1, vol: 0.075, when: when, bus: 'music' });
    // 베이스
    const bn = BGM_BASS[mode][(bar * 4 + beat) % 8];
    if (s16 % 4 === 0) tone(midiFreq(bn), 0.22, { type:'triangle', vol: 0.20, when: when, bus: 'music' });
    if (mode !== 'normal' && (s16 % 4 === 2 || s16 % 4 === 3)) tone(midiFreq(bn + 12), 0.10, { type:'triangle', vol: 0.08, when: when, bus: 'music' });
    // 마림바 리드
    const li = BGM_LEAD[mode][s16];
    if (li >= 0){
      const f = 523.25 * Math.pow(2, BGM_PENT[li] / 12);
      tone(f, 0.17, { type:'triangle', vol: 0.135, when: when, bus: 'music' });
      tone(f * 2, 0.07, { type:'sine', vol: 0.045, when: when, bus: 'music' });
    }
    // 마지막 10초(허리): 빠른 템포 + 째깍 강조
    if (mode === 'hurry' && s16 % 4 === 0) tone(1568, 0.045, { type:'square', vol: 0.055, when: when, bus: 'music' });
  }
  function bgmTick(){
    const c = ensure(); if (!c || bgmMode === 'off') return;
    try {
      const now = c.currentTime;
      if (bgmNext < now - 0.02) bgmNext = now + 0.03;
      let guard = 0;
      while (bgmNext < now + 0.15 && guard++ < 32){
        playBgmStep(bgmStep, bgmNext - now);
        bgmStep++; bgmBeats++;
        bgmNext += stepDur();
      }
    } catch (e) {}
  }
  function stopTimer(){ if (bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; } }
  function setBgm(mode){
    if (S.muted || !mode) mode = 'off';
    if (mode === bgmMode){
      if (mode !== 'off' && !bgmTimer && ensure()){ bgmNext = 0; bgmTimer = setInterval(bgmTick, 25); }
      return;
    }
    stopTimer();
    bgmMode = mode; bgmStep = 0; bgmNext = 0; bgmSwitches++;
    if (mode !== 'off' && ensure()){
      bump('bgm:' + mode);
      bgmTimer = setInterval(bgmTick, 25);
      bgmTick();
    }
  }
  function bgmState(){ return { mode: bgmMode, bpm: BGM_BPM[bgmMode] || 0, timer: !!bgmTimer, beats: bgmBeats, switches: bgmSwitches }; }

  return {
    unlock(){ ensure(); },
    tone: tone, noise: noise, kick: kick, bell: bell, voice: voice,
    bgm: setBgm, bgmState: bgmState,
    audioState(){ return { hasCtx: !!ac, ctxState: ac ? ac.state : 'none', bgm: bgmState() }; },
    /* ---- 아케이드 펀치 SFX ---- */
    swap(){ if (!ensure()) return; bump('swap'); noise(0.085, { type:'bandpass', f0: 700, f1: 2900, q: 1.5, vol: 0.085 }); tone(520, 0.085, { type:'sine', vol: 0.085, slideTo: 900 }); },
    select(){ if (!ensure()) return; bump('select'); tone(880, 0.05, { type:'sine', vol: 0.12, slideTo: 1180 }); noise(0.025, { type:'highpass', f0: 5200, f1: 3600, vol: 0.035 }); },
    invalid(){ if (!ensure()) return; bump('invalid'); tone(220, 0.1, { type:'square', vol: 0.11, slideTo: 130, lowpass: 1400 }); tone(150, 0.14, { type:'triangle', vol: 0.15, slideTo: 85, when: 0.085 }); },
    thump(){ if (!ensure()) return; bump('thump'); kick(0, 92, 42, 0.09, 0.26); noise(0.035, { type:'lowpass', f0: 620, f1: 180, vol: 0.10 }); },
    pop(combo){
      if (!ensure()) return; bump('pop');
      const c = Math.max(1, combo || 1);
      const f = comboFreq(c);
      // ① 저음 킥 펀치 (120→45Hz)
      kick(0, 120, 45, 0.17, 0.46);
      // ② 쫀득한 버블 스냅 (위로 튀는 사인 + 밴드패스 스냅)
      tone(360 + (c - 1) * 55, 0.075, { type:'sine', vol: 0.17, slideTo: 860 + (c - 1) * 110 });
      noise(0.055, { type:'bandpass', f0: 2400 + c * 120, f1: 1100, q: 2.4, vol: 0.11 });
      // ③ 밝은 벨/차임 — 펜타토닉으로 치솟는 피치
      bell(f, 0, 0.16 + Math.min(0.05, c * 0.008));
      if (c >= 2) bell(f * 1.5, 0.02, 0.085);                         // 5도 하모니
      if (c >= 3) bell(f * 0.5, 0.01, 0.075, 0.26);                    // 한 옥타브 아래 몸통
      if (c >= 5) tone(f * 2.0, 0.16, { type:'sine', vol: 0.06, when: 0.03 });
      if (c >= 6){                                                     // 6콤보↑ 반짝이 글리산도
        const g0 = comboFreq(6);
        for (let i = 0; i < 7; i++) tone(g0 * Math.pow(2, i / 5), 0.085, { type:'sine', vol: 0.06, when: 0.045 + i * 0.028 });
        noise(0.3, { type:'highpass', f0: 5200, f1: 9000, q: 0.7, vol: 0.05, when: 0.05 });
      }
      noise(0.05, { type:'highpass', f0: 4200, f1: 2400, vol: 0.035 });
    },
    lineBomb(dir){
      if (!ensure()) return; bump('lineBomb');
      const low = dir === 'v' ? 0.86 : 1;
      // 레이저 쓔우웅 (위→아래로 꽂히는 스윕)
      tone(2300 * low, 0.10, { type:'sawtooth', vol: 0.15, slideTo: 900 * low, lowpass: 4200 });
      tone(900 * low, 0.30, { type:'sawtooth', vol: 0.15, slideTo: 150 * low, lowpass: 2600, when: 0.08 });
      noise(0.32, { type:'bandpass', f0: 5600, f1: 380, q: 1.7, vol: 0.17 });
      // 폭발 서브베이스
      kick(0.12, 105, 30, 0.42, 0.56);
      noise(0.34, { type:'lowpass', f0: 1700, f1: 90, vol: 0.30, when: 0.12 });
      noise(0.07, { type:'highpass', f0: 3600, f1: 1800, vol: 0.10, when: 0.12 });
    },
    bomb(){
      if (!ensure()) return; bump('bomb');
      kick(0, 150, 36, 0.55, 0.62);
      noise(0.42, { type:'lowpass', f0: 2200, f1: 80, vol: 0.34 });
      tone(220, 0.16, { type:'square', vol: 0.12, slideTo: 60, lowpass: 900 });
      // 유리/별 파편 차임
      for (let i = 0; i < 6; i++){
        const f = 2100 + ((i * 733) % 2100);
        tone(f, 0.14, { type:'sine', vol: 0.07, when: 0.03 + i * 0.026 });
        tone(f * 1.52, 0.09, { type:'triangle', vol: 0.035, when: 0.05 + i * 0.03 });
      }
      noise(0.3, { type:'highpass', f0: 4600, f1: 8800, vol: 0.06, when: 0.05 });
    },
    rainbow(){
      if (!ensure()) return; bump('rainbow');
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
      for (let i = 0; i < scale.length; i++){
        tone(scale[i], 0.19, { type:'triangle', vol: 0.115, when: i * 0.032 });
        tone(scale[i] * 2, 0.1, { type:'sine', vol: 0.035, when: i * 0.032 });
      }
      noise(0.5, { type:'highpass', f0: 3800, f1: 9800, vol: 0.055 });
      // 대폭발
      kick(0.22, 120, 28, 0.6, 0.62);
      noise(0.5, { type:'lowpass', f0: 2800, f1: 70, vol: 0.34, when: 0.22 });
      [1568, 2093, 2637].forEach((f, i) => tone(f, 0.42, { type:'sine', vol: 0.06, when: 0.26 + i * 0.04 }));
    },
    special(kind){
      if (!ensure()) return; bump('special');
      const base = kind === 'rainbow' ? 1046.5 : (kind === 'bomb' ? 880 : 783.99);
      kick(0, 130, 55, 0.12, 0.30);
      tone(base, 0.11, { type:'triangle', vol: 0.17 });
      tone(base * 1.5, 0.2, { type:'triangle', vol: 0.15, when: 0.07 });
      tone(base * 2, 0.24, { type:'sine', vol: 0.09, when: 0.07 });
      noise(0.18, { type:'highpass', f0: 5200, f1: 9500, vol: 0.04, when: 0.06 });
    },
    fever(){
      if (!ensure()) return; bump('fever');
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
        tone(f, 0.2, { type:'square', vol: 0.10, when: i * 0.06, lowpass: 3600 });
        tone(f, 0.24, { type:'triangle', vol: 0.14, when: i * 0.06 });
      });
      [261.63, 329.63, 392.0].forEach(f => tone(f, 0.9, { type:'sawtooth', vol: 0.06, when: 0.36, lowpass: 900 }));
      kick(0.36, 140, 40, 0.4, 0.5);
      noise(0.55, { type:'highpass', f0: 5000, f1: 9800, vol: 0.055, when: 0.34 });
    },
    tick(sec){
      if (!ensure()) return; bump('tick');
      const f = 1180 + (10 - Math.min(10, sec)) * 45;
      tone(f, 0.055, { type:'square', vol: 0.085 });
      noise(0.02, { type:'highpass', f0: 6000, f1: 4200, vol: 0.04 });
    },
    timeUp(){
      if (!ensure()) return; bump('timeUp');
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.16, { type:'triangle', vol: 0.16, when: i * 0.11 }));
      [523.25, 659.25, 783.99, 1046.5].forEach(f => tone(f, 0.9, { type:'triangle', vol: 0.09, when: 0.46 }));
      kick(0.44, 140, 42, 0.3, 0.34);
    },
    start(){
      if (!ensure()) return; bump('start');
      [392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.14, { type:'triangle', vol: 0.15, when: i * 0.06 }));
      kick(0, 130, 48, 0.15, 0.32);
    },
    shuffle(){
      if (!ensure()) return; bump('shuffle');
      noise(0.36, { type:'bandpass', f0: 420, f1: 2600, q: 1.1, vol: 0.1 });
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.1, { type:'sine', vol: 0.09, when: 0.06 + i * 0.06 }));
    },
    hint(){ if (!ensure()) return; bump('hint'); tone(880, 0.1, { type:'sine', vol: 0.12 }); tone(1174.7, 0.16, { type:'sine', vol: 0.12, when: 0.09 }); },
    pause(){ if (!ensure()) return; bump('pause'); tone(440, 0.1, { type:'sine', vol: 0.1, slideTo: 330 }); },
    resume(){ if (!ensure()) return; bump('resume'); tone(440, 0.1, { type:'sine', vol: 0.1, slideTo: 590 }); },
    tap(){ if (!ensure()) return; bump('tap'); tone(660, 0.05, { type:'sine', vol: 0.09 }); }
  };
})();

/* ======================= 5.5 햅틱 (Android 진동 · 지원 시에만 안전 호출) ======================= */
function safeVibrate(pattern){
  try {
    if (typeof navigator !== 'undefined' && navigator && typeof navigator.vibrate === 'function'){
      return navigator.vibrate(pattern) !== false;
    }
  } catch (e) {}
  return false;
}
function haptic(kind){
  const pat = HAPTIC[kind];
  if (pat == null) return false;
  S.hapticLog.push({ kind: kind, pattern: pat });
  if (S.hapticLog.length > 80) S.hapticLog.shift();
  return safeVibrate(pat);
}

/* ======================= 6. 규칙 엔진 (순수 함수) ======================= */
let tileSeq = 0;
function idx(r, c){ return r * N + c; }
function rowOf(i){ return Math.floor(i / N); }
function colOf(i){ return i % N; }
function emptyBoard(){ return Array.from({ length: N }, () => Array(N).fill(null)); }
function makeTile(type, special){
  return { id: ++tileSeq, type, special: special || null, ox: 0, oy: 0, kickT: -1e9, kickAmp: 0, landT: -1e9 };
}
function tileDef(t){ return t.type === RAINBOW ? CHURU : CATS[t.type]; }

function matchAt(b, r, c){
  const t = b[r][c];
  if (!t || t.type >= RAINBOW) return false;
  let n = 1;
  for (let cc = c - 1; cc >= 0 && b[r][cc] && b[r][cc].type === t.type; cc--) n++;
  for (let cc = c + 1; cc < N && b[r][cc] && b[r][cc].type === t.type; cc++) n++;
  if (n >= 3) return true;
  n = 1;
  for (let rr = r - 1; rr >= 0 && b[rr][c] && b[rr][c].type === t.type; rr--) n++;
  for (let rr = r + 1; rr < N && b[rr][c] && b[rr][c].type === t.type; rr++) n++;
  return n >= 3;
}

function findRuns(b){
  const runs = [];
  for (let r = 0; r < N; r++){
    let c = 0;
    while (c < N){
      const t = b[r][c];
      if (!t || t.type >= RAINBOW){ c++; continue; }
      let e = c + 1;
      while (e < N && b[r][e] && b[r][e].type === t.type) e++;
      const len = e - c;
      if (len >= 3) runs.push({ dir:'h', r, c, len, type: t.type });
      c = len >= 2 ? e : c + 1;
    }
  }
  for (let c = 0; c < N; c++){
    let r = 0;
    while (r < N){
      const t = b[r][c];
      if (!t || t.type >= RAINBOW){ r++; continue; }
      let e = r + 1;
      while (e < N && b[e][c] && b[e][c].type === t.type) e++;
      const len = e - r;
      if (len >= 3) runs.push({ dir:'v', r, c, len, type: t.type });
      r = len >= 2 ? e : r + 1;
    }
  }
  return runs;
}
function runCells(run){
  const cells = [];
  if (run.dir === 'h') for (let i = 0; i < run.len; i++) cells.push(idx(run.r, run.c + i));
  else for (let i = 0; i < run.len; i++) cells.push(idx(run.r + i, run.c));
  return cells;
}

function findMoves(b){
  const moves = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const t1 = b[r][c]; if (!t1) continue;
    for (const d of [[0, 1], [1, 0]]){
      const r2 = r + d[0], c2 = c + d[1];
      if (r2 >= N || c2 >= N) continue;
      const t2 = b[r2][c2]; if (!t2) continue;
      if (t1.type === RAINBOW || t2.type === RAINBOW){ moves.push({ a:{ r, c }, b:{ r: r2, c: c2 }, kind:'rainbow' }); continue; }
      if (t1.type === t2.type) continue;
      b[r][c] = t2; b[r2][c2] = t1;
      const ok = matchAt(b, r, c) || matchAt(b, r2, c2);
      b[r][c] = t1; b[r2][c2] = t2;
      if (ok) moves.push({ a:{ r, c }, b:{ r: r2, c: c2 }, kind:'match' });
    }
  }
  return moves;
}

function isValidSwap(b, a, d){
  const t1 = b[a.r][a.c], t2 = b[d.r][d.c];
  if (!t1 || !t2) return false;
  if (t1.type === RAINBOW || t2.type === RAINBOW) return true;
  b[a.r][a.c] = t2; b[d.r][d.c] = t1;
  const ok = matchAt(b, a.r, a.c) || matchAt(b, d.r, d.c);
  b[a.r][a.c] = t1; b[d.r][d.c] = t2;
  return ok;
}

function mostCommonType(b, ignore){
  const cnt = [0, 0, 0, 0, 0, 0];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const t = b[r][c];
    if (!t || t.type >= RAINBOW) continue;
    if (ignore && ignore === idx(r, c)) continue;
    cnt[t.type]++;
  }
  let best = -1, bi = -1;
  for (let i = 0; i < 6; i++) if (cnt[i] > best){ best = cnt[i]; bi = i; }
  return bi;
}

/* 특수 블록 발동 확장: seeds에서 시작해 연쇄 폭발을 계산 */
function expandClear(b, seeds){
  const clears = new Set();
  const activations = [];
  const fired = new Set();
  const queue = [];
  const add = x => {
    if (x < 0 || x >= K) return;
    const r = rowOf(x), c = colOf(x);
    if (!b[r][c]) return;
    if (!clears.has(x)){
      clears.add(x);
      if (b[r][c].special) queue.push(x);
    }
  };
  for (const x of seeds) add(x);
  while (queue.length){
    const x = queue.shift();
    if (fired.has(x)) continue;
    fired.add(x);
    const r = rowOf(x), c = colOf(x);
    const t = b[r][c];
    if (!t || !t.special) continue;
    const added = [];
    const push = (rr, cc) => { if (rr < 0 || rr >= N || cc < 0 || cc >= N) return; if (!b[rr][cc]) return; added.push(idx(rr, cc)); };
    if (t.special === 'row'){ for (let cc = 0; cc < N; cc++) push(r, cc); }
    else if (t.special === 'col'){ for (let rr = 0; rr < N; rr++) push(rr, c); }
    else if (t.special === 'bomb'){
      for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 1; cc <= c + 1; cc++) push(rr, cc);
    } else if (t.special === 'rainbow'){
      const ty = mostCommonType(b);
      if (ty !== null){
        for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++){ const tt = b[rr][cc]; if (tt && tt.type === ty) push(rr, cc); }
      }
    }
    activations.push({ r, c, special: t.special, added });
    for (const a of added) add(a);
  }
  return { clears, activations };
}

/* 매치 판정 → 그룹별 특수 블록 결정 · 제거 목록·발동 목록 반환 */
function analyzeStep(b, swapCells){
  const runs = findRuns(b);
  if (!runs.length) return null;
  const parent = new Map();
  const find = x => { while (parent.get(x) !== x){ parent.set(x, parent.get(parent.get(x))); x = parent.get(x); } return x; };
  const union = (x, y) => { const rx = find(x), ry = find(y); if (rx !== ry) parent.set(rx, ry); };
  for (const run of runs){
    const cs = runCells(run);
    for (const x of cs) if (!parent.has(x)) parent.set(x, x);
    for (let i = 1; i < cs.length; i++) union(cs[0], cs[i]);
  }
  const groups = new Map();
  for (const run of runs){
    const root = find(runCells(run)[0]);
    if (!groups.has(root)) groups.set(root, { cells: new Set(), runs: [] });
    const g = groups.get(root);
    g.runs.push(run);
    for (const x of runCells(run)) g.cells.add(x);
  }
  const creations = [];
  const seeds = new Set();
  for (const g of groups.values()){
    const hRuns = g.runs.filter(r => r.dir === 'h');
    const vRuns = g.runs.filter(r => r.dir === 'v');
    const maxH = hRuns.length ? Math.max.apply(null, hRuns.map(r => r.len)) : 0;
    const maxV = vRuns.length ? Math.max.apply(null, vRuns.map(r => r.len)) : 0;
    const maxLen = Math.max(maxH, maxV);
    const type = g.runs[0].type;
    let special = null;
    if (maxLen >= 5) special = 'rainbow';
    else if (hRuns.length && vRuns.length) special = 'bomb';
    else if (maxLen === 4) special = hRuns.length ? 'row' : 'col';
    let pos = null;
    if (special){
      if (swapCells){
        for (const sc of swapCells){
          if (sc && g.cells.has(idx(sc.r, sc.c))){ pos = { r: sc.r, c: sc.c }; break; }
        }
      }
      if (!pos){
        if (special === 'bomb'){
          outer: for (const h of hRuns) for (const v of vRuns){
            if (v.c >= h.c && v.c < h.c + h.len && h.r >= v.r && h.r < v.r + v.len){ pos = { r: h.r, c: v.c }; break outer; }
          }
        } else {
          const pool = special === 'row' ? hRuns : (special === 'col' ? vRuns : hRuns.concat(vRuns));
          let best = pool[0];
          for (const rn of pool) if (rn.len > best.len) best = rn;
          if (best.dir === 'h') pos = { r: best.r, c: best.c + Math.floor((best.len - 1) / 2) };
          else pos = { r: best.r + Math.floor((best.len - 1) / 2), c: best.c };
        }
      }
      if (pos) creations.push({ r: pos.r, c: pos.c, type: special === 'rainbow' ? RAINBOW : type, special });
    }
    for (const x of g.cells) seeds.add(x);
  }
  for (const cr of creations) seeds.delete(idx(cr.r, cr.c));
  const exp = expandClear(b, seeds);
  const finals = creations.filter(cr => !exp.clears.has(idx(cr.r, cr.c)));
  return { clears: exp.clears, activations: exp.activations, creations: finals };
}

/* 무지개 츄르 교체 플랜 */
function makeRainbowPlanFor(b, a, d){
  const A = b[a.r][a.c], B = b[d.r][d.c];
  if (!A || !B) return null;
  const aR = A.type === RAINBOW, bR = B.type === RAINBOW;
  if (!aR && !bR) return null;
  if (aR && bR){
    const seeds = new Set();
    for (let i = 0; i < K; i++) seeds.add(i);
    const exp = expandClear(b, seeds);
    return { clears: exp.clears, activations: exp.activations, creations: [], rainbowSwap: true };
  }
  const rainPos = aR ? a : d;
  const otherPos = aR ? d : a;
  const ty = b[otherPos.r][otherPos.c].type;
  const seeds = new Set([idx(rainPos.r, rainPos.c), idx(otherPos.r, otherPos.c)]);
  if (ty < RAINBOW){
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){ const t = b[r][c]; if (t && t.type === ty) seeds.add(idx(r, c)); }
  }
  const exp = expandClear(b, seeds);
  return { clears: exp.clears, activations: exp.activations, creations: [], rainbowSwap: true };
}

/* 초기 보드: 3연속 0 · 가능한 수 ≥ 1 보장 */
function generateBoard(){
  for (let attempt = 0; attempt < 600; attempt++){
    const b = emptyBoard();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
      const forb = [];
      if (c >= 2 && b[r][c - 1].type === b[r][c - 2].type) forb.push(b[r][c - 1].type);
      if (r >= 2 && b[r - 1][c].type === b[r - 2][c].type) forb.push(b[r - 1][c].type);
      const choices = [];
      for (let t = 0; t < 6; t++) if (forb.indexOf(t) < 0) choices.push(t);
      b[r][c] = makeTile(choices[rndInt(choices.length)]);
    }
    if (findRuns(b).length === 0 && findMoves(b).length > 0) return b;
  }
  const b = emptyBoard();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) b[r][c] = makeTile(rndType());
  return b;
}

/* 셔플: 종류 재배치 → 3매치 0 · 가능 수 ≥ 1 이 될 때까지 */
function shuffleBoard(b){
  const cells = [], tiles = [];
  for (let i = 0; i < K; i++){ cells.push(i); const t = b[rowOf(i)][colOf(i)]; if (t) tiles.push(t); }
  const place = () => { for (let i = 0; i < cells.length; i++){ const r = rowOf(cells[i]), c = colOf(cells[i]); b[r][c] = i < tiles.length ? tiles[i] : null; } };
  for (let attempt = 0; attempt < 500; attempt++){
    for (let i = tiles.length - 1; i > 0; i--){ const j = rndInt(i + 1); const tmp = tiles[i]; tiles[i] = tiles[j]; tiles[j] = tmp; }
    place();
    if (findRuns(b).length === 0 && findMoves(b).length > 0){
      for (const t of tiles){ t.ox = 0; t.oy = 0; }
      return true;
    }
  }
  for (let attempt = 0; attempt < 800; attempt++){
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
      const t = b[r][c];
      if (t && (t.type === RAINBOW || t.special)) continue;
      const forb = [];
      if (c >= 2 && b[r][c - 1] && b[r][c - 2] && b[r][c - 1].type === b[r][c - 2].type) forb.push(b[r][c - 1].type);
      if (r >= 2 && b[r - 1][c] && b[r - 2][c] && b[r - 1][c].type === b[r - 2][c].type) forb.push(b[r - 1][c].type);
      const choices = [];
      for (let k = 0; k < 6; k++) if (forb.indexOf(k) < 0) choices.push(k);
      const ty = choices[rndInt(choices.length)];
      if (!t) b[r][c] = makeTile(ty); else t.type = ty;
    }
    if (findRuns(b).length === 0 && findMoves(b).length > 0) return true;
  }
  return findMoves(b).length > 0;
}

/* 중력 낙하 + 새 타일 채움 (엔진 RNG 순서 고정: 열 0→6 · 아래 칸부터) */
function applyGravityRefill(b){
  const falls = [];
  for (let c = 0; c < N; c++){
    let write = N - 1;
    for (let r = N - 1; r >= 0; r--){
      const t = b[r][c];
      if (!t) continue;
      if (r !== write){ b[write][c] = t; b[r][c] = null; falls.push({ tile: t, r, c, toRow: write, isNew: false }); }
      write--;
    }
    for (let r = write; r >= 0; r--){
      const t = makeTile(rndType());
      b[r][c] = t;
      falls.push({ tile: t, r: r - (write + 1), c, toRow: r, isNew: true });
    }
  }
  return falls;
}

function scoreFor(tileCount, specialCount, combo, fever){
  return (tileCount * 100 + specialCount * 200) * combo * (fever ? 2 : 1);
}

function boardToGrid(b){
  const out = [];
  for (let r = 0; r < N; r++){
    let row = '';
    for (let c = 0; c < N; c++){
      const t = b[r][c];
      if (!t) row += '.';
      else if (t.type === RAINBOW) row += 'R';
      else row += String(t.type) + (t.special ? ({ row:'r', col:'c', bomb:'b' })[t.special] : '');
    }
    out.push(row);
  }
  return out;
}
function parseCell(v){
  if (v === null || v === undefined || v === '.' || v === ' ') return null;
  if (typeof v === 'number') return makeTile(v, null);
  if (typeof v === 'string'){
    if (v === 'R') return makeTile(RAINBOW, null);
    const m = /^([0-6])([rcb])$/.exec(v);
    if (m) return makeTile(+m[1], m[2] === 'r' ? 'row' : (m[2] === 'c' ? 'col' : 'bomb'));
    if (/^[0-6]$/.test(v)) return makeTile(+v, null);
  }
  throw new Error('bad cell: ' + v);
}
function parseGrid(grid){
  if (!Array.isArray(grid) || grid.length !== N) throw new Error('grid must have 7 rows');
  const b = emptyBoard();
  for (let r = 0; r < N; r++){
    const row = grid[r];
    if (typeof row === 'string'){
      if (row.length !== N) throw new Error('row ' + r + ' length ' + row.length);
      for (let c = 0; c < N; c++) b[r][c] = parseCell(row[c]);
    } else if (Array.isArray(row) && row.length === N){
      for (let c = 0; c < N; c++) b[r][c] = parseCell(row[c]);
    } else throw new Error('bad row ' + r);
  }
  return b;
}

/* 순수 시뮬레이션: 보드 + 교체 + 리필 시드 → 콤보/점수 (애니메이션 없음, 실엔진과 동일 규칙) */
function simulateCascadeFromGrid(grid, swap, seed){
  const b = parseGrid(grid);
  const prevRng = rng;
  rng = mulberry32(seed);
  try {
    const a = swap.a, d = swap.b;
    const t1 = b[a.r][a.c], t2 = b[d.r][d.c];
    if (!t1 || !t2) return null;
    b[a.r][a.c] = t2; b[d.r][d.c] = t1;
    const rainbow = t1.type === RAINBOW || t2.type === RAINBOW;
    if (!rainbow && !(matchAt(b, a.r, a.c) || matchAt(b, d.r, d.c))) return { combo: 0, steps: [], score: 0, cleared: 0, feverAt: 0, invalid: true };
    const rainbowPlan = rainbow ? makeRainbowPlanFor(b, a, d) : null;
    let combo = 0, first = true, feverAt = 0, score = 0, cleared = 0;
    const steps = [];
    for (let guard = 0; guard < 60; guard++){
      const plan = (first && rainbowPlan) ? rainbowPlan : analyzeStep(b, first ? [a, d] : null);
      first = false;
      if (!plan || (plan.clears.size === 0 && plan.creations.length === 0)) break;
      combo++;
      if (combo >= FEVER_TRIGGER && !feverAt) feverAt = combo;
      const feverNow = combo >= FEVER_TRIGGER;
      for (const x of plan.clears){ b[rowOf(x)][colOf(x)] = null; }
      for (const cr of plan.creations){
        const t = b[cr.r][cr.c];
        if (t){ if (cr.special === 'rainbow'){ t.type = RAINBOW; t.special = null; } else t.special = cr.special; }
      }
      const pts = scoreFor(plan.clears.size, plan.creations.length, combo, feverNow);
      score += pts; cleared += plan.clears.size;
      steps.push({ combo, cleared: plan.clears.size, creations: plan.creations.length, specials: plan.activations.length, pts });
      applyGravityRefill(b);
    }
    return { combo, steps, score, cleared, feverAt, invalid: false };
  } finally { rng = prevRng; }
}

/* ======================= 7. 자체 테스트 픽스처 ======================= */
const BASE_ROWS = ['0123450', '1234501', '2345012', '3450123', '4501234', '5012345', '0123450'];
function fixture(overrides){
  const rows = BASE_ROWS.map(r => r.split(''));
  for (const o of overrides) rows[o[0]][o[1]] = String(o[2]);
  return rows.map(a => a.join(''));
}
const F_3H = fixture([[3, 2, 0], [3, 3, 0], [3, 4, 0]]);
const F_3V = fixture([[2, 2, 1], [3, 2, 1], [4, 2, 1], [5, 2, 3]]);
const F_ROW4 = fixture([[2, 3, 0], [3, 1, 0], [3, 2, 0], [3, 3, 1], [3, 4, 0]]);
const F_COL4 = fixture([[2, 2, 2], [3, 2, 2], [4, 1, 2], [4, 2, 3], [5, 2, 2], [6, 2, 5]]);
const F_L = fixture([[4, 2, 1], [4, 3, 1], [4, 4, 3], [5, 2, 4], [5, 4, 1], [6, 4, 1]]);
const F_T = fixture([[3, 2, 1], [3, 3, 4], [3, 4, 4], [4, 3, 4], [5, 3, 4]]);
const F_5H = fixture([[2, 3, 3], [3, 0, 5], [3, 1, 3], [3, 2, 3], [3, 3, 1], [3, 4, 3], [3, 5, 3], [3, 6, 0]]);
const F_5V = fixture([[2, 2, 5], [3, 2, 5], [4, 1, 5], [4, 2, 2], [5, 2, 5], [6, 2, 5]]);
const DEAD_ROWS = ['4540021', '1331513', '2204225', '4003410', '2132020', '1252352', '4053143'];

/* 1수 5콤보+ 피버 진입용 고정 보드 (qa.searchFeverFixture로 탐색 · 검증됨) */
const FEVER_FIXTURE = {
  grid: ['1035004', '3340513', '4334511', '5121020', '1121331', '3212410', '3300420'],
  swap: { a: { r: 4, c: 2 }, b: { r: 5, c: 2 } },
  simSeed: 1, genSeed: 12, combo: 6, score: 13900
};

/* ======================= 8. 자체 테스트 ======================= */
function selfTest(){
  const results = [];
  const T = (name, pass, detail) => results.push({ name, pass: !!pass, detail: detail == null ? '' : String(detail) });
  const swapIn = (b, a, d) => { const t = b[a.r][a.c]; b[a.r][a.c] = b[d.r][d.c]; b[d.r][d.c] = t; };

  // 1~3 초기 보드 생성
  let genNoRun = 0, genHasMove = 0, genFull = 0, genTypes = 0;
  for (let i = 0; i < 60; i++){
    const b = generateBoard();
    if (findRuns(b).length === 0) genNoRun++;
    if (findMoves(b).length >= 1) genHasMove++;
    let full = true, typesOk = true;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
      const t = b[r][c];
      if (!t) full = false; else if (!(t.type >= 0 && t.type < 6)) typesOk = false;
    }
    if (full) genFull++;
    if (typesOk) genTypes++;
  }
  T('초기 보드 60판: 3연속 매치 0', genNoRun === 60, genNoRun + '/60');
  T('초기 보드 60판: 가능한 수 ≥ 1', genHasMove === 60, genHasMove + '/60');
  T('초기 보드 60판: 49칸 전부 · 고양이 6품종만', genFull === 60 && genTypes === 60, genFull + '/60 · ' + genTypes + '/60');

  // 4~6 기본 매치
  const baseB = parseGrid(BASE_ROWS);
  T('매치 없는 기본 격자 → 판정 없음', analyzeStep(baseB, null) === null, 'analyzeStep=null');

  const b3h = parseGrid(F_3H);
  const p3h = analyzeStep(b3h, null);
  T('3가로 매치 → 3칸 제거 · 특수 없음', !!p3h && p3h.clears.size === 3 && p3h.creations.length === 0 && p3h.activations.length === 0, p3h ? 'clears=' + p3h.clears.size : 'null');

  const b3v = parseGrid(F_3V);
  const p3v = analyzeStep(b3v, null);
  T('3세로 매치 → 3칸 제거 · 특수 없음', !!p3v && p3v.clears.size === 3 && p3v.creations.length === 0, p3v ? 'clears=' + p3v.clears.size : 'null');

  // 7 4가로 → 가로 줄폭탄
  const bR4 = parseGrid(F_ROW4); swapIn(bR4, { r:2, c:3 }, { r:3, c:3 });
  const pR4 = analyzeStep(bR4, [{ r:2, c:3 }, { r:3, c:3 }]);
  T('4가로 매치 → 가로 줄폭탄(row) · 교체 칸 생성', !!pR4 && pR4.creations.length === 1 && pR4.creations[0].special === 'row' && pR4.creations[0].r === 3 && pR4.creations[0].c === 3 && pR4.clears.size === 3,
    pR4 ? 'create=' + JSON.stringify(pR4.creations) + ' clears=' + pR4.clears.size : 'null');

  // 8 4세로 → 세로 줄폭탄
  const bC4 = parseGrid(F_COL4); swapIn(bC4, { r:4, c:1 }, { r:4, c:2 });
  const pC4 = analyzeStep(bC4, [{ r:4, c:1 }, { r:4, c:2 }]);
  T('4세로 매치 → 세로 줄폭탄(col) · 교체 칸 생성', !!pC4 && pC4.creations.length === 1 && pC4.creations[0].special === 'col' && pC4.creations[0].r === 4 && pC4.creations[0].c === 2 && pC4.clears.size === 3,
    pC4 ? 'create=' + JSON.stringify(pC4.creations) + ' clears=' + pC4.clears.size : 'null');

  // 9 L자
  const bL = parseGrid(F_L); swapIn(bL, { r:3, c:4 }, { r:4, c:4 });
  const pL = analyzeStep(bL, [{ r:3, c:4 }, { r:4, c:4 }]);
  T('L자 5칸 → 냥폭탄(bomb) · 교체 칸 생성', !!pL && pL.creations.length === 1 && pL.creations[0].special === 'bomb' && pL.creations[0].r === 4 && pL.creations[0].c === 4 && pL.clears.size === 4,
    pL ? 'create=' + JSON.stringify(pL.creations) + ' clears=' + pL.clears.size : 'null');

  // 10 T자
  const bT = parseGrid(F_T); swapIn(bT, { r:3, c:1 }, { r:3, c:2 });
  const pT = analyzeStep(bT, [{ r:3, c:1 }, { r:3, c:2 }]);
  const pT2 = analyzeStep(bT, null);
  T('T자 5칸 → 냥폭탄(bomb) · 교체 칸 생성(연쇄 시 교차점)', !!pT && pT.creations.length === 1 && pT.creations[0].special === 'bomb' && pT.creations[0].r === 3 && pT.creations[0].c === 2 && pT.clears.size === 4
    && !!pT2 && pT2.creations.length === 1 && pT2.creations[0].special === 'bomb' && pT2.creations[0].r === 3 && pT2.creations[0].c === 3,
    pT ? 'swap=' + JSON.stringify(pT.creations[0]) + ' auto=' + (pT2 ? JSON.stringify(pT2.creations[0]) : 'null') + ' clears=' + pT.clears.size : 'null');

  // 11 5가로 → 무지개
  const b5h = parseGrid(F_5H); swapIn(b5h, { r:2, c:3 }, { r:3, c:3 });
  const p5h = analyzeStep(b5h, [{ r:2, c:3 }, { r:3, c:3 }]);
  T('5가로 직선 → 무지개 츄르(rainbow) · 가운데 생성', !!p5h && p5h.creations.length === 1 && p5h.creations[0].special === 'rainbow' && p5h.creations[0].type === RAINBOW && p5h.creations[0].r === 3 && p5h.creations[0].c === 3 && p5h.clears.size === 4,
    p5h ? 'create=' + JSON.stringify(p5h.creations) + ' clears=' + p5h.clears.size : 'null');
  const p5hAuto = analyzeStep(parseGrid(boardToGrid(b5h)), null);
  T('5가로 직선(연쇄 자동 판정) → 무지개 츄르 · 가운데(3,3) 생성', !!p5hAuto && p5hAuto.creations.length === 1 && p5hAuto.creations[0].special === 'rainbow' && p5hAuto.creations[0].r === 3 && p5hAuto.creations[0].c === 3,
    p5hAuto ? JSON.stringify(p5hAuto.creations[0]) : 'null');

  // 12 5세로 → 무지개
  const b5v = parseGrid(F_5V); swapIn(b5v, { r:4, c:1 }, { r:4, c:2 });
  const p5v = analyzeStep(b5v, [{ r:4, c:1 }, { r:4, c:2 }]);
  T('5세로 직선 → 무지개 츄르(rainbow) · 가운데 생성', !!p5v && p5v.creations.length === 1 && p5v.creations[0].special === 'rainbow' && p5v.creations[0].type === RAINBOW && p5v.creations[0].r === 4 && p5v.creations[0].c === 2 && p5v.clears.size === 4,
    p5v ? 'create=' + JSON.stringify(p5v.creations) + ' clears=' + p5v.clears.size : 'null');

  // 13~18 특수 블록 발동
  const bRB = parseGrid(BASE_ROWS); bRB[3][3] = makeTile(0, 'row');
  const exRow = expandClear(bRB, [idx(3, 3)]);
  let allRow3 = true; for (const x of exRow.clears) if (rowOf(x) !== 3) allRow3 = false;
  T('가로 줄폭탄 발동 → 3행 7칸 전부 제거', exRow.clears.size === 7 && allRow3 && exRow.activations.length === 1 && exRow.activations[0].special === 'row', 'clears=' + exRow.clears.size);

  const bCB = parseGrid(BASE_ROWS); bCB[2][4] = makeTile(1, 'col');
  const exCol = expandClear(bCB, [idx(2, 4)]);
  let allCol4 = true; for (const x of exCol.clears) if (colOf(x) !== 4) allCol4 = false;
  T('세로 줄폭탄 발동 → 4열 7칸 전부 제거', exCol.clears.size === 7 && allCol4 && exCol.activations.length === 1, 'clears=' + exCol.clears.size);

  const bBB = parseGrid(BASE_ROWS); bBB[3][3] = makeTile(2, 'bomb');
  const exBomb = expandClear(bBB, [idx(3, 3)]);
  let in3x3 = true; for (const x of exBomb.clears){ const r = rowOf(x), c = colOf(x); if (r < 2 || r > 4 || c < 2 || c > 4) in3x3 = false; }
  T('냥폭탄 발동 → 주변 3×3 9칸 제거', exBomb.clears.size === 9 && in3x3 && exBomb.activations.length === 1, 'clears=' + exBomb.clears.size);

  const bBBc = parseGrid(BASE_ROWS); bBBc[0][0] = makeTile(2, 'bomb');
  const exBombC = expandClear(bBBc, [idx(0, 0)]);
  T('모서리 냥폭탄 → 보드 밖 제외 4칸', exBombC.clears.size === 4, 'clears=' + exBombC.clears.size);

  const bChain = parseGrid(BASE_ROWS); bChain[3][3] = makeTile(0, 'row'); bChain[3][5] = makeTile(1, 'col');
  const exChain = expandClear(bChain, [idx(3, 3)]);
  T('특수 연쇄: 가로 줄폭탄 → 세로 줄폭탄 함께 발동 (7+7−1=13칸)', exChain.clears.size === 13 && exChain.activations.length === 2 && exChain.clears.has(idx(0, 5)) && exChain.clears.has(idx(3, 0)),
    'clears=' + exChain.clears.size + ' acts=' + exChain.activations.length);

  // 19 무지개 교체
  const bRain = parseGrid(BASE_ROWS); bRain[3][3] = makeTile(RAINBOW, null);
  const nType = bRain[3][4].type;
  let expCount = 1; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (bRain[r][c].type === nType) expCount++;
  const rp = makeRainbowPlanFor(bRain, { r:3, c:3 }, { r:3, c:4 });
  let onlyType = true;
  for (const x of rp.clears){ const t = bRain[rowOf(x)][colOf(x)]; if (!(t && (t.type === nType || t.type === RAINBOW))) onlyType = false; }
  T('무지개 츄르 교체 → 그 품종 전부 + 츄르 칸 제거', rp.clears.size === expCount && onlyType && rp.clears.has(idx(3, 3)) && rp.clears.has(idx(3, 4)), 'clears=' + rp.clears.size + ' expected=' + expCount);

  const bRR = parseGrid(BASE_ROWS); bRR[3][3] = makeTile(RAINBOW, null); bRR[3][4] = makeTile(RAINBOW, null);
  const rp2 = makeRainbowPlanFor(bRR, { r:3, c:3 }, { r:3, c:4 });
  T('무지개 츄르 × 무지개 츄르 → 보드 전체 49칸', rp2.clears.size === 49, 'clears=' + rp2.clears.size);

  // 20 점수식
  T('점수식: 3매치 300 · 콤보×4 1,200 · 피버×2 2,400 · 특수 생성 +200',
    scoreFor(3, 0, 1, false) === 300 && scoreFor(3, 0, 4, false) === 1200 && scoreFor(3, 0, 4, true) === 2400 && scoreFor(3, 1, 1, false) === 500,
    [scoreFor(3, 0, 1, false), scoreFor(3, 0, 4, false), scoreFor(3, 0, 4, true), scoreFor(3, 1, 1, false)].join('/'));

  // 21 연쇄 콤보 · 피버
  if (FEVER_FIXTURE){
    const sim = simulateCascadeFromGrid(FEVER_FIXTURE.grid, FEVER_FIXTURE.swap, FEVER_FIXTURE.simSeed);
    const comboOk = !!sim && sim.combo >= 5 && sim.steps.length === sim.combo && sim.steps.every((s, i) => s.combo === i + 1) && sim.feverAt === 5;
    T('연쇄 콤보: 고정 보드 1수 → 5콤보 이상 · 5콤보에서 피버 진입', comboOk, sim ? 'combo=' + sim.combo + ' feverAt=' + sim.feverAt + ' score=' + sim.score : 'null');
    let formulaOk = !!sim && sim.steps.every(s => s.pts === scoreFor(s.cleared, s.creations, s.combo, s.combo >= FEVER_TRIGGER));
    let feverDouble = !!sim && sim.steps.some(s => s.combo >= FEVER_TRIGGER) && sim.steps.filter(s => s.combo >= FEVER_TRIGGER).every(s => s.pts === scoreFor(s.cleared, s.creations, s.combo, false) * 2);
    T('콤보·피버 점수식 일치: 피버(5콤보+) 구간 ×2 배 적용', formulaOk && feverDouble, sim ? sim.steps.map(s => s.pts).join(' → ') : '');
  } else {
    T('연쇄 콤보: 고정 보드 1수 → 5콤보 이상 · 콤보에서 피버 진입', false, 'fixture missing');
    T('콤보별 점수 증가 · 피버 구간 ×2 반영', false, 'fixture missing');
  }

  // 23~24 교착 셔플
  const dead = parseGrid(DEAD_ROWS);
  const deadMoves = findMoves(dead).length, deadRuns = findRuns(dead).length;
  const shufOk = shuffleBoard(dead);
  let cnt = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (dead[r][c]) cnt++;
  T('교착 보드(가능 수 0) → 자동 셔플 → 가능 수 ≥1 · 3매치 0 · 49칸 유지',
    deadMoves === 0 && deadRuns === 0 && shufOk && findMoves(dead).length > 0 && findRuns(dead).length === 0 && cnt === 49,
    'before=' + deadMoves + ' after=' + findMoves(dead).length + ' runs=' + findRuns(dead).length);

  // 27 가능한 수/힌트 후보 검증 (생성 보드는 가능한 수 ≥1 보장)
  const mvBoard = generateBoard();
  const mvGrid = boardToGrid(mvBoard);
  const bm = findMoves(mvBoard);
  let mvOk = bm.length > 0;
  for (const mv of bm.slice(0, 8)){
    const bb = parseGrid(mvGrid); swapIn(bb, mv.a, mv.b);
    if (mv.kind !== 'rainbow' && findRuns(bb).length === 0) mvOk = false;
  }
  let inv = null;
  outer: for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    for (const d of [[0, 1], [1, 0]]){
      const r2 = r + d[0], c2 = c + d[1]; if (r2 >= N || c2 >= N) continue;
      if (!isValidSwap(parseGrid(mvGrid), { r, c }, { r: r2, c: c2 })){ inv = { a:{ r, c }, b:{ r: r2, c: c2 } }; break outer; }
    }
  }
  T('가능한 수(힌트 후보)는 모두 매치를 만들고 · 무효 교체는 걸러진다',
    mvOk && !!inv && isValidSwap(parseGrid(mvGrid), bm[0].a, bm[0].b),
    'moves=' + bm.length + ' sampleInvalid=' + (inv ? 'filtered' : 'none'));

  // ===== v2 신규: 특수 블록 DOM 클래스 · 레이저 · 진동 가드 · 히트스톱 · BGM · 손맛 상수 =====
  { // 26) 특수 블록 DOM 클래스
    const spRows = BASE_ROWS.map(r => r.split(''));
    spRows[1][1] = '0r'; spRows[1][5] = '2c'; spRows[5][1] = '3b'; spRows[5][5] = 'R';
    const spB = parseGrid(spRows);
    const fNow = syncSpecialDom(spB);
    const ds = wrapEl.dataset.specials;
    const domOk = !!fNow.row && !!fNow.col && !!fNow.bomb && !!fNow.rainbow
      && wrapEl.classList.contains('sp-row') && wrapEl.classList.contains('sp-col')
      && wrapEl.classList.contains('sp-bomb') && wrapEl.classList.contains('sp-rainbow')
      && ds === 'row,col,bomb,rainbow';
    syncSpecialDom(S.board);
    T('v2 특수 블록 DOM 클래스: 가로(sp-row) · 세로(sp-col) · 냥폭탄(sp-bomb) · 무지개(sp-rainbow)', domOk, ds);
  }
  { // 27) 레이저 빔 스펙
    const lh = laserSpec('h'), lv = laserSpec('v');
    T('v2 레이저 빔 스펙: 가로 금빛 #FFB300 · 세로 시안 #19C3FF · 280ms · 흰 심',
      lh.color === '#FFB300' && lv.color === '#19C3FF' && lh.dur === 280 && lv.dur === 280 && lh.dir === 'h' && lv.dir === 'v' && lh.core === '#FFFFFF',
      lh.color + '/' + lv.color + ' ' + lh.dur + 'ms');
  }
  { // 28) 햅틱 패턴 + 단계별 매핑
    const hfpOk = hapticForStep({ activations: [{ special: 'bomb' }], creations: [], rainbowSwap: false }, 2) === 'special'
      && hapticForStep({ activations: [], creations: [{ special: 'row' }], rainbowSwap: false }, 1) === 'special'
      && hapticForStep({ activations: [], creations: [], rainbowSwap: false }, 1) === 'match'
      && hapticForStep({ activations: [], creations: [{ special: 'rainbow' }], rainbowSwap: false }, 1) === 'fever'
      && hapticForStep({ activations: [], creations: [], rainbowSwap: false }, 5) === 'special';
    T('v2 햅틱 패턴: 매치 12ms · 4매치/폭탄 [20,25,35] · 피버 [25,30,25,30,45] · 무효 8ms · 단계 매핑',
      HAPTIC.match === 12 && HAPTIC.invalid === 8 && HAPTIC.special.join(',') === '20,25,35' && HAPTIC.fever.join(',') === '25,30,25,30,45' && hfpOk,
      [HAPTIC.match, HAPTIC.special.join('+'), HAPTIC.fever.join('+'), HAPTIC.invalid].join(' / '));
  }
  { // 29) 진동 가드: navigator.vibrate 미지원/예외에도 무중단
    let vGuardOk = false, vDetail = '';
    let orig = null, own = false, origDesc = null;
    try {
      own = Object.prototype.hasOwnProperty.call(navigator, 'vibrate');
      orig = navigator.vibrate;
      origDesc = own ? Object.getOwnPropertyDescriptor(navigator, 'vibrate') : null;
      let rA = null, rB = null, threw = false;
      Object.defineProperty(navigator, 'vibrate', { value: undefined, configurable: true, writable: true });
      try { rA = safeVibrate(12); } catch (e) { threw = true; }
      Object.defineProperty(navigator, 'vibrate', { value: function(){ throw new Error('vibrate blocked'); }, configurable: true, writable: true });
      try { rB = safeVibrate([20, 25, 35]); } catch (e) { threw = true; }
      vGuardOk = !threw && rA === false && rB === false;
      vDetail = 'undef=' + rA + ' throw=' + rB + ' threw=' + threw;
    } catch (e) { vDetail = 'setup-fail:' + e.message; }
    try {
      if (own && origDesc) Object.defineProperty(navigator, 'vibrate', origDesc);
      else { delete navigator.vibrate; }
    } catch (e) {}
    T('v2 진동 가드: navigator.vibrate 미지원 · 예외에도 게임 무중단(false 반환)', vGuardOk, vDetail);
  }
  { // 30) 히트스톱 정책
    const mk = o => Object.assign({ clears: new Set(), activations: [], creations: [], rainbowSwap: false }, o);
    const hs0 = hitstopFor(mk({ clears: new Set([0, 1, 2]) }), 1);
    const hs4 = hitstopFor(mk({ creations: [{ special: 'row' }] }), 1);
    const hsB = hitstopFor(mk({ activations: [{ special: 'bomb' }] }), 2);
    const hsR = hitstopFor(mk({ creations: [{ special: 'rainbow' }] }), 1);
    const hsX = hitstopFor(mk({ rainbowSwap: true }), 1);
    const hs5 = hitstopFor(mk({}), 5);
    const hs9 = hitstopFor(mk({}), 9);
    T('v2 히트스톱: 일반 3매치 0ms · 4매치 45 · 냥폭탄 50 · 무지개 55 · 5콤보 35 → 9콤보 55ms',
      hs0 === 0 && hs4 === 45 && hsB === 50 && hsR === 55 && hsX === 55 && hs5 === 35 && hs9 === 55,
      [hs0, hs4, hsB, hsR, hsX, hs5, hs9].join('/'));
  }
  { // 31) BGM 스펙
    const n = bgmSpec('normal'), f = bgmSpec('fever'), h = bgmSpec('hurry'), o = bgmSpec('off');
    T('v2 BGM 스펙: 일반 112bpm · 피버 152bpm(업템포) · 마지막 10초 140bpm · 정지 0',
      n.bpm === 112 && f.bpm === 152 && h.bpm === 140 && o.bpm === 0 && n.lead === 16 && n.bass === 8,
      n.bpm + '/' + f.bpm + '/' + h.bpm + '/' + o.bpm);
  }
  { // 32) 손맛 상수
    const th = Math.round(Math.max(SWIPE_MIN_PX, 51.5 * SWIPE_CELL_RATIO));
    T('v2 손맛 상수: 교체 95ms · 연쇄 170ms · 스와이프 약 18px · 팝 1.18배 · 착지 스쿼시 0.15 · 선택 1.12배',
      SWAP_MS === 95 && STEP_GHOST_MS === 170 && th === 18 && GHOST_POP_SCALE === 1.18 && LAND_SQUASH === 0.15 && SEL_SCALE === 1.12,
      [SWAP_MS, STEP_GHOST_MS, th, GHOST_POP_SCALE, LAND_SQUASH, SEL_SCALE].join('/'));
  }
  { // 33) 사운드 API
    const need = ['pop', 'lineBomb', 'bomb', 'rainbow', 'fever', 'special', 'swap', 'invalid', 'tick', 'timeUp', 'start', 'thump', 'shuffle', 'hint', 'select', 'pause', 'resume', 'tap', 'bgm', 'bgmState', 'audioState'];
    const miss = need.filter(nm => typeof Sound[nm] !== 'function');
    T('v2 사운드 API: 펀치 팝 · 레이저 줄폭탄 · 붐 냥폭탄 · 무지개 아르페지오 · 피버 · BGM 전환 준비',
      miss.length === 0, miss.length ? 'missing=' + miss.join(',') : 'ok ' + need.length + '개');
  }

  const passed = results.filter(r => r.pass).length;
  return { passed, total: results.length, results };
}

/* ======================= 9. 렌더링 · FX ======================= */
const tweens = [];
const ghosts = [], particles = [], floats = [], rings = [], lines = [];

function waitTween(dur, fn, ease){
  return new Promise(res => tweens.push({ t0: performance.now(), dur: Math.max(1, dur), fn, ease: ease || easeOutCubic, res }));
}
function updateTweens(now){
  for (let i = tweens.length - 1; i >= 0; i--){
    const tw = tweens[i];
    let k = (now - tw.t0) / tw.dur; if (k > 1) k = 1; if (k < 0) k = 0;
    try { tw.fn(tw.ease(k), k); } catch (e) { console.error(e); }
    if (k >= 1){ tweens.splice(i, 1); try { tw.res(); } catch (e) {} }
  }
}
const sleep = ms => new Promise(res => setTimeout(res, ms));

function addFloat(text, x, y, opt){
  opt = opt || {};
  if (opt.tag){
    for (let i = floats.length - 1; i >= 0; i--) if (floats[i].tag === opt.tag) floats.splice(i, 1);
  }
  floats.push({ text, x, y, vy: opt.vy == null ? 46 : opt.vy, age: 0, life: opt.life || 900, size: opt.size || 24, color: opt.color || '#fff', stroke: opt.stroke || '#44280f', pop: !!opt.pop, tag: opt.tag || null });
}
function spawnSparks(x, y, color, count, star){
  for (let i = 0; i < count; i++){
    const a = frand() * Math.PI * 2, sp = 60 + frand() * 190;
    const kind = (star || frand() < 0.35) ? 'star' : (frand() < 0.15 ? 'paw' : 'dot');
    particles.push({ kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 55, g: 340, drag: 0.985, life: 0.42 + frand() * 0.32, maxLife: 0.74, size: 5 + frand() * 5.5, color, rot: frand() * 6.28, vr: (frand() - 0.5) * 10 });
  }
}
function spawnBurst(x, y, color, count){
  for (let i = 0; i < count; i++){
    const a = frand() * Math.PI * 2, sp = 120 + frand() * 260;
    particles.push({ kind: frand() < 0.55 ? 'star' : 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 130, drag: 0.965, life: 0.45 + frand() * 0.35, maxLife: 0.8, size: 5 + frand() * 5, color, rot: frand() * 6.28, vr: (frand() - 0.5) * 12 });
  }
}
function spawnFeverBurst(){
  const cols = ['#FFD54A', '#FFF3B0', '#FFB300', '#FF8A3D'];
  for (let i = 0; i < 46; i++){
    particles.push({ kind:'star', x: frand() * CV.size, y: CV.size * (0.08 + frand() * 0.84), vx: (frand() - 0.5) * 80, vy: -30 - frand() * 120, g: 90, drag: 0.99, life: 0.5 + frand() * 0.7, maxLife: 1.2, size: 5 + frand() * 6, color: cols[i % 4], rot: frand() * 6.28, vr: (frand() - 0.5) * 8 });
  }
}
function spawnConfetti(grade){
  const cols = grade === 'S' ? ['#FFD54A', '#FF8A3D', '#FF5C8A', '#6EDD6E', '#4FC3F7'] : ['#FFD54A', '#FF8A3D', '#FFB300', '#FFE066'];
  for (let i = 0; i < 70; i++){
    particles.push({ kind:'confetti', x: frand() * CV.size, y: -20 - frand() * CV.size * 0.6, vx: (frand() - 0.5) * 90, vy: 70 + frand() * 130, g: 90, drag: 1, life: 1.4 + frand() * 1.1, maxLife: 2.5, size: 5 + frand() * 5, color: cols[i % cols.length], rot: frand() * 6.28, vr: (frand() - 0.5) * 9 });
  }
}
function addRing(x, y, r1, color, dur, lw, r0, delay){
  rings.push({ x: x, y: y, r0: r0 == null ? CV.cell * 0.3 : r0, r1: r1, color: color, age: 0, dur: dur || 420, lw: lw || 4, delay: delay || 0 });
}
function addLineFlash(pos, dir, dur, opt){
  opt = opt || {};
  const sp = laserSpec(dir);
  lines.push({ pos: pos, dir: dir, age: 0, dur: dur || sp.dur, color: opt.color || sp.color, core: opt.core || sp.core });
  S.laserCount++;
}

function updateFx(dt){
  for (let i = ghosts.length - 1; i >= 0; i--){ const g = ghosts[i]; g.age += dt * 1000; if (g.age >= g.dur + g.delay) ghosts.splice(i, 1); }
  for (let i = particles.length - 1; i >= 0; i--){
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0 || p.y > CV.size + 70 || p.x < -70 || p.x > CV.size + 70){ particles.splice(i, 1); continue; }
    p.vy += p.g * dt; p.vx *= Math.pow(p.drag, dt * 60); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
  for (let i = floats.length - 1; i >= 0; i--){ const f = floats[i]; f.age += dt * 1000; if (f.age >= f.life){ floats.splice(i, 1); continue; } f.y -= f.vy * dt; }
  for (let i = rings.length - 1; i >= 0; i--){ const r = rings[i]; if (r.delay > 0){ r.delay -= dt * 1000; if (r.delay > 0) continue; r.delay = 0; } r.age += dt * 1000; if (r.age >= r.dur) rings.splice(i, 1); }
  for (let i = lines.length - 1; i >= 0; i--){ const l = lines[i]; l.age += dt * 1000; if (l.age >= l.dur) lines.splice(i, 1); }
  if (S.shakeT > 0) S.shakeT = Math.max(0, S.shakeT - dt);
}
function shake(mag, time){
  const t = time || 0.24;
  S.shakeMag = (S.shakeT > 0) ? Math.max(S.shakeMag, mag) : mag;
  S.shakeDur = Math.max(t, 0.05);
  S.shakeT = Math.max(S.shakeT, t);
  S.lastShake = { mag: mag, time: t };
}

function drawPawShape(c, x, y, size, color){
  c.save(); c.translate(x, y); c.fillStyle = color;
  const u = size;
  c.beginPath(); c.ellipse(0, u * 0.16, u * 0.30, u * 0.24, 0, 0, Math.PI * 2); c.fill();
  const toes = [[-0.36, -0.10, 0.135], [-0.14, -0.30, 0.14], [0.14, -0.30, 0.14], [0.36, -0.10, 0.135]];
  for (const t of toes){ c.beginPath(); c.ellipse(t[0] * u, t[1] * u, u * t[2], u * t[2] * 1.12, 0, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

function drawBoardPlate(){
  const s = CV.size, C = CV.cell;
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, '#a46e3e'); g.addColorStop(0.5, '#8f5d30'); g.addColorStop(1, '#7b4c24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  const inset = 5;
  const pg = ctx.createLinearGradient(0, inset, 0, s - inset);
  pg.addColorStop(0, '#fbf0da'); pg.addColorStop(1, '#f0dbb4');
  ctx.fillStyle = pg;
  roundRect(ctx, inset, inset, s - inset * 2, s - inset * 2, 18); ctx.fill();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const x = cellLeft(c), y = cellTop(r);
    ctx.fillStyle = ((r + c) % 2 === 0) ? 'rgba(255,255,255,.45)' : 'rgba(196,150,92,.17)';
    roundRect(ctx, x, y, C, C, C * 0.22); ctx.fill();
  }
}

/* ---- v2 특수 블록 스킨 (빗금 폐기 · 한눈에 읽히는 색/화살표/뱃지) ---- */
function specialFlags(b){
  const f = { row: false, col: false, bomb: false, rainbow: false };
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const t = b[r][c]; if (!t) continue;
    if (t.type === RAINBOW) f.rainbow = true;
    else if (t.special === 'row') f.row = true;
    else if (t.special === 'col') f.col = true;
    else if (t.special === 'bomb') f.bomb = true;
  }
  return f;
}
function syncSpecialDom(b){
  const f = specialFlags(b);
  wrapEl.classList.toggle('sp-row', f.row);
  wrapEl.classList.toggle('sp-col', f.col);
  wrapEl.classList.toggle('sp-bomb', f.bomb);
  wrapEl.classList.toggle('sp-rainbow', f.rainbow);
  const sp = ['row', 'col', 'bomb', 'rainbow'].filter(k => f[k]).join(',');
  if (wrapEl.dataset.specials !== sp) wrapEl.dataset.specials = sp;
  return f;
}
function drawTri(c, x, y, dirX, dirY, size){
  const px = -dirY, py = dirX;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - dirX * size * 1.2 + px * size, y - dirY * size * 1.2 + py * size);
  c.lineTo(x - dirX * size * 1.2 - px * size, y - dirY * size * 1.2 - py * size);
  c.closePath(); c.fill();
}
function drawStar4(c, x, y, r){
  c.beginPath();
  for (let i = 0; i < 8; i++){
    const rr = i % 2 === 0 ? r : r * 0.34;
    const a = i * Math.PI / 4;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}
function drawBurstIcon(c, x, y, r, spikes, color){
  c.save(); c.fillStyle = color; c.beginPath();
  for (let i = 0; i < spikes * 2; i++){
    const rr = i % 2 === 0 ? r : r * 0.46;
    const a = (Math.PI * i) / spikes - Math.PI / 2;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill(); c.restore();
}
/* 가로 줄폭탄 = 금빛/네온 주황 테두리 + 하단 ◄ ► 뱃지 · 세로 줄폭탄 = 시안 테두리 + 우측 ▲ ▼ 뱃지 */
function drawLineBombSkin(c, s, horiz, now){
  const glow = horiz ? '#FFB300' : '#19C3FF';
  const deep = horiz ? '#FF5A00' : '#0870D6';
  const light = horiz ? '#FFF07A' : '#B9F4FF';
  const pulse = 0.5 + 0.5 * Math.sin(now * 0.009 + (horiz ? 0 : 1.3));
  // 1) 네온 글로우 테두리
  c.save();
  c.shadowColor = glow; c.shadowBlur = 12 + 6 * pulse;
  c.lineWidth = 4.6; c.strokeStyle = glow;
  roundRect(c, -s / 2 + 1.2, -s / 2 + 1.2, s - 2.4, s - 2.4, s * 0.23); c.stroke();
  c.shadowBlur = 0;
  c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,255,255,.95)';
  roundRect(c, -s / 2 + 1.8, -s / 2 + 1.8, s - 3.6, s - 3.6, s * 0.22); c.stroke();
  c.restore();
  // 2) 흐르는 광선 하이라이트 (타일 안쪽 스윕)
  c.save();
  roundRect(c, -s / 2 + 3, -s / 2 + 3, s - 6, s - 6, s * 0.2); c.clip();
  const flow = ((now * 0.0011) % 1 + 1) % 1;
  const band = s * 0.30;
  c.globalAlpha = 0.42;
  if (horiz){
    const bx = -s / 2 - band + flow * (s + band * 2);
    const g = c.createLinearGradient(bx - band, 0, bx + band, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, light); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(bx - band, -s / 2, band * 2, s);
  } else {
    const by = -s / 2 - band + flow * (s + band * 2);
    const g = c.createLinearGradient(0, by - band, 0, by + band);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, light); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-s / 2, by - band, s, band * 2);
  }
  c.restore();
  // 3) 화살표 뱃지 — 얼굴은 가리지 않고 하단(가로)/우측(세로)에 배치
  c.save();
  const bw = horiz ? s * 0.80 : s * 0.27;
  const bh = horiz ? s * 0.27 : s * 0.80;
  const bx = horiz ? -bw / 2 : s / 2 - bw - s * 0.045;
  const by = horiz ? s / 2 - bh - s * 0.045 : -bh / 2;
  c.shadowColor = 'rgba(40,20,0,.55)'; c.shadowBlur = 4; c.shadowOffsetY = 1.5;
  const bg = horiz ? c.createLinearGradient(0, by, 0, by + bh) : c.createLinearGradient(bx, 0, bx + bw, 0);
  bg.addColorStop(0, light); bg.addColorStop(0.55, glow); bg.addColorStop(1, deep);
  c.fillStyle = bg;
  roundRect(c, bx, by, bw, bh, Math.min(bw, bh) * 0.5); c.fill();
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.lineWidth = 1.5; c.strokeStyle = '#FFFFFF';
  roundRect(c, bx, by, bw, bh, Math.min(bw, bh) * 0.5); c.stroke();
  c.fillStyle = '#FFFFFF';
  c.shadowColor = deep; c.shadowBlur = 3;
  const tri = Math.min(bw, bh) * 0.30;
  const off = Math.min(bw, bh) * 0.42;
  if (horiz){
    const cy = by + bh / 2;
    drawTri(c, bx + off, cy, -1, 0, tri);           // ◄
    drawTri(c, bx + bw - off, cy, 1, 0, tri);        // ►
    c.shadowBlur = 0; c.fillStyle = deep; c.globalAlpha = 0.55;
    c.fillRect(-s * 0.11, cy - 1.2, s * 0.22, 2.4);
  } else {
    const cx = bx + bw / 2;
    drawTri(c, cx, by + off, 0, -1, tri);            // ▲
    drawTri(c, cx, by + bh - off, 0, 1, tri);        // ▼
    c.shadowBlur = 0; c.fillStyle = deep; c.globalAlpha = 0.55;
    c.fillRect(cx - 1.2, -s * 0.07, 2.4, s * 0.14);
  }
  c.restore();
}
/* 냥폭탄 = 붉은-황금 폭발 링 맥박 + 우하단 💥 3×3 뱃지 */
function drawBombSkin(c, s, now){
  const pulse = 0.5 + 0.5 * Math.sin(now * 0.011);
  c.save();
  c.shadowColor = '#FF3D00'; c.shadowBlur = 10 + 8 * pulse;
  c.strokeStyle = 'rgba(255,72,24,.96)'; c.lineWidth = 4.2 + 1.4 * pulse;
  c.beginPath(); c.arc(0, 0, s * 0.425 * (1 + 0.035 * pulse), 0, Math.PI * 2); c.stroke();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,224,80,.96)'; c.lineWidth = 2.0;
  c.beginPath(); c.arc(0, 0, s * 0.425 * (1 + 0.035 * pulse), 0, Math.PI * 2); c.stroke();
  c.restore();
  c.save();
  const bh = s * 0.28, bx0 = s / 2, by = s / 2 - bh - s * 0.03;
  c.font = '900 ' + Math.round(s * 0.175) + "px 'Noto Sans CJK KR','Noto Sans KR','Malgun Gothic',sans-serif";
  const tw = c.measureText('3\u00d73').width;
  const iconR = bh * 0.34;
  const total = iconR * 2 + 2 + tw;
  const bw = Math.max(s * 0.66, total + bh * 0.42);
  const bx = bx0 - bw - s * 0.03;
  c.shadowColor = 'rgba(60,10,0,.55)'; c.shadowBlur = 4; c.shadowOffsetY = 1.5;
  const g = c.createLinearGradient(bx, by, bx, by + bh);
  g.addColorStop(0, '#FF7A3D'); g.addColorStop(1, '#D61B0B');
  c.fillStyle = g;
  roundRect(c, bx, by, bw, bh, bh * 0.5); c.fill();
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = '#FFE9A8'; c.lineWidth = 1.4;
  roundRect(c, bx, by, bw, bh, bh * 0.5); c.stroke();
  const startX = bx + (bw - total) / 2;
  drawBurstIcon(c, startX + iconR, by + bh / 2, iconR, 6, '#FFE14D');
  c.fillStyle = '#FFFFFF';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('3\u00d73', startX + iconR * 2 + 2 + tw / 2, by + bh / 2 + 0.5);
  c.restore();
}
/* 무지개 츄르 = 더 크고 눈부신 회전 무지개 후광 + 반짝이 별 */
function drawRainbowHalo(c, s, now){
  const rotA = now * 0.0022;
  const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
  const cols = ['#FF4D7E', '#FF9E3D', '#FFE14D', '#5FE05F', '#3FC3FF', '#A77BFF'];
  c.save();
  c.shadowColor = '#FFFFFF'; c.shadowBlur = 14 + 6 * pulse;
  c.lineWidth = 4.6; c.lineCap = 'round';
  for (let i = 0; i < 6; i++){
    c.strokeStyle = cols[i];
    c.beginPath(); c.arc(0, 0, s * 0.468, rotA + i * Math.PI / 3, rotA + (i + 1) * Math.PI / 3 - 0.10); c.stroke();
  }
  c.shadowBlur = 0;
  c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.92)';
  for (let i = 0; i < 6; i++){
    c.beginPath(); c.arc(0, 0, s * 0.468, rotA + i * Math.PI / 3, rotA + (i + 1) * Math.PI / 3 - 0.10); c.stroke();
  }
  // 궤도 반짝이 별 3개
  const starCols = ['#FFFFFF', '#FFF3B0', '#FFE14D'];
  for (let i = 0; i < 3; i++){
    const a = rotA * 2.4 + i * Math.PI * 2 / 3;
    const r = s * (0.46 + 0.06 * Math.sin(now * 0.008 + i));
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    const tw = 0.6 + 0.4 * Math.sin(now * 0.014 + i * 2);
    c.save(); c.globalAlpha = tw; c.fillStyle = starCols[i]; c.shadowColor = starCols[i]; c.shadowBlur = 8;
    drawStar4(c, x, y, s * 0.105 * (0.7 + 0.5 * tw));
    c.restore();
  }
  c.restore();
}

function drawTileAt(tile, cx, cy, opt){
  const C = CV.cell;
  const isR = tile.type === RAINBOW;
  const def = isR ? CHURU : CATS[tile.type];
  const img = isR ? IMG.churu : IMG[CATS[tile.type].id];
  const now = opt.now || 0;
  const sc = opt.scale == null ? 1 : opt.scale;
  const rot = opt.rot || 0;
  const alpha = opt.alpha == null ? 1 : opt.alpha;
  const s = C;
  const sx = opt.sx == null ? 1 : opt.sx;
  const sy = opt.sy == null ? 1 : opt.sy;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(sc * sx, sc * sy);

  if (opt.selected){
    ctx.save(); ctx.shadowColor = '#FFE066'; ctx.shadowBlur = 22; ctx.fillStyle = 'rgba(255,226,110,.95)';
    roundRect(ctx, -s / 2 - 1, -s / 2 - 1, s + 2, s + 2, s * 0.26); ctx.fill(); ctx.restore();
  }

  // 그림자 + 바탕
  ctx.save();
  ctx.shadowColor = 'rgba(70,35,8,0.32)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
  ctx.fillStyle = def.bg;
  roundRect(ctx, -s / 2 + 1, -s / 2 + 1, s - 2, s - 2, s * 0.24); ctx.fill();
  ctx.restore();
  const bg = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
  bg.addColorStop(0, def.bg); bg.addColorStop(1, def.bg2);
  ctx.fillStyle = bg;
  roundRect(ctx, -s / 2 + 1, -s / 2 + 1, s - 2, s - 2, s * 0.24); ctx.fill();

  // 수채화 고양이 얼굴 (기존 자산)
  ctx.save();
  roundRect(ctx, -s / 2 + 2.5, -s / 2 + 2.5, s - 5, s - 5, s * 0.21); ctx.clip();
  if (img && img.complete && img.naturalWidth){
    const ims = isR ? s - 6 : s - 4;
    ctx.drawImage(img, -ims / 2, isR ? -ims / 2 + 1.5 : -ims / 2 + 1, ims, ims);
  }
  const gl = ctx.createLinearGradient(0, -s / 2, 0, 0);
  gl.addColorStop(0, 'rgba(255,255,255,0.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(-s / 2, -s / 2, s, s * 0.3);
  ctx.restore();

  // 테두리
  ctx.lineWidth = opt.selected ? 3.2 : 2.4;
  ctx.strokeStyle = opt.selected ? '#FFB100' : def.ring;
  roundRect(ctx, -s / 2 + 1.5, -s / 2 + 1.5, s - 3, s - 3, s * 0.23); ctx.stroke();

  // 특수 블록 표시 (v2 — 빗금 폐기 · 즉시 인지되는 테두리/화살표/뱃지)
  if (tile.special === 'row' || tile.special === 'col'){
    drawLineBombSkin(ctx, s, tile.special === 'row', now);
  } else if (tile.special === 'bomb'){
    drawBombSkin(ctx, s, now);
  } else if (isR){
    drawRainbowHalo(ctx, s, now);
  }

  // 등장/업그레이드 반짝임
  if (opt.flash && opt.flash > 0){
    ctx.save();
    ctx.globalAlpha = Math.min(1, opt.flash) * 0.9;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, -s / 2 + 1, -s / 2 + 1, s - 2, s - 2, s * 0.24); ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function sameCell(p, r, c){ return p && p.r === r && p.c === c; }

function drawHintGlow(h, now){
  const C = CV.cell;
  const pulse = 0.55 + 0.45 * Math.sin(now * 0.009);
  for (const p of [h.a, h.b]){
    const x = cellLeft(p.c) + C / 2, y = cellTop(p.r) + C / 2;
    ctx.save();
    ctx.globalAlpha = 0.6 + 0.4 * pulse;
    ctx.shadowColor = '#FFD23F'; ctx.shadowBlur = 24;
    ctx.fillStyle = 'rgba(255,230,110,' + (0.18 + 0.16 * pulse).toFixed(3) + ')';
    roundRect(ctx, x - C / 2 + 0.5, y - C / 2 + 0.5, C - 1, C - 1, C * 0.25); ctx.fill();
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 4.5;
    roundRect(ctx, x - C / 2 + 2, y - C / 2 + 2, C - 4, C - 4, C * 0.23); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
    roundRect(ctx, x - C / 2 + 2, y - C / 2 + 2, C - 4, C - 4, C * 0.23); ctx.stroke();
    ctx.restore();
  }
}

function drawHintTop(h, now){
  const C = CV.cell;
  const pulse = 0.6 + 0.4 * Math.sin(now * 0.011);
  const ax = cellLeft(h.a.c) + C / 2, ay = cellTop(h.a.r) + C / 2;
  const bx = cellLeft(h.b.c) + C / 2, by = cellTop(h.b.r) + C / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.7 + 0.3 * pulse;
  ctx.strokeStyle = '#FFF6B8'; ctx.lineWidth = 4.5;
  ctx.shadowColor = '#FFC400'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  for (const p of [h.a, h.b]){
    const x = cellLeft(p.c), y = cellTop(p.r);
    const g = 2 + 2.5 * pulse;
    ctx.globalAlpha = 0.85 + 0.15 * pulse;
    ctx.shadowColor = '#FFC400'; ctx.shadowBlur = 18;
    ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 4.5;
    roundRect(ctx, x - g, y - g, C + g * 2, C + g * 2, C * 0.26); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.6;
    roundRect(ctx, x - g, y - g, C + g * 2, C + g * 2, C * 0.26); ctx.stroke();
  }
  ctx.restore();
}

function renderTile(tile, r, c, now, opts){
  opts = opts || {};
  const C = CV.cell;
  let cx = cellLeft(c) + C / 2 + (tile.ox || 0);
  let cy = cellTop(r) + C / 2 + (tile.oy || 0);
  let scale = 1, rot = 0, alpha = 1, sx = 1, sy = 1;
  if (opts.selected){
    // v2: 쫀득한 탄성 확대 (스프링 맥박)
    const t = now * 0.011;
    scale = SEL_SCALE + 0.045 * Math.sin(t);
    rot = Math.sin(now * 0.006) * 0.03;
    cy -= 2.5 + 1.6 * Math.sin(t);
  } else if (S.hint && (sameCell(S.hint.a, r, c) || sameCell(S.hint.b, r, c))){
    rot = Math.sin(now * 0.017) * 0.11;
    scale = 1.05 + 0.035 * Math.sin(now * 0.02);
  }
  const k = (now - tile.kickT) / 240;
  if (k >= 0 && k < 1) scale *= 1 + Math.sin(Math.PI * k) * (tile.kickAmp || 0.12);
  // v2: 낙하 착지 통통 바운스 (납작 → 복원)
  const lk = (now - (tile.landT == null ? -1e9 : tile.landT)) / 300;
  if (lk >= 0 && lk < 1){
    const e = Math.exp(-lk * 4.6) * Math.cos(lk * Math.PI * 3);
    sy = 1 - LAND_SQUASH * e; sx = 1 + LAND_SQUASH * 0.75 * e;
  }
  if (S.shuffleMix > 0){ alpha *= 1 - S.shuffleMix * 0.92; scale *= 1 - S.shuffleMix * 0.35; }
  drawTileAt(tile, cx, cy, { scale, rot, alpha, selected: !!opts.selected, now, sx, sy });
}

function render(now){
  ctx.setTransform(CV.dpr, 0, 0, CV.dpr, 0, 0);
  ctx.clearRect(0, 0, CV.size, CV.size);
  drawBoardPlate();
  if (S.mode === 'title') return;

  let shx = 0, shy = 0;
  if (S.shakeT > 0){
    const f = clamp(S.shakeT / (S.shakeDur || 0.3), 0, 1);
    const amp = S.shakeMag * f * f;   // v2: 탁 떨리고 빠르게 잦아드는 펀치감
    shx = Math.sin(now * 0.093) * amp;
    shy = Math.cos(now * 0.127) * amp;
  }
  ctx.save();
  ctx.translate(shx, shy);

  if (S.hint) drawHintGlow(S.hint, now);

  const sel = S.selected;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const t = S.board[r][c];
    if (!t) continue;
    if (sel && sel.r === r && sel.c === c) continue;
    renderTile(t, r, c, now, null);
  }
  if (sel && S.board[sel.r] && S.board[sel.r][sel.c]) renderTile(S.board[sel.r][sel.c], sel.r, sel.c, now, { selected: true });
  if (S.hint) drawHintTop(S.hint, now);

  // 팝 애니메이션(제거된 타일)
  const C = CV.cell;
  for (const g of ghosts){
    const tt = g.age - g.delay;
    if (tt < 0) continue;
    const p = clamp(tt / (g.dur - g.delay), 0, 1);
    let sc;
    if (p < 0.24) sc = 1 + (GHOST_POP_SCALE - 1) * easeOutCubic(p / 0.24);   // v2: 1.18배 팡! 부풀었다가
    else sc = GHOST_POP_SCALE * (1 - easeOutCubic((p - 0.24) / 0.76));
    sc = Math.max(0.01, sc);
    const alpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
    drawTileAt(g.tile, g.x + C / 2, g.y + C / 2, { scale: sc, alpha: clamp(alpha, 0, 1), now, flash: p < 0.24 ? p / 0.24 : 0 });
  }

  // 줄폭발 레이저 빔 (v2: 가로 금빛 · 세로 시안 · 0.28s 굵게 번쩍 꿰뚫는다)
  for (const l of lines){
    const p = clamp(l.age / l.dur, 0, 1);
    const grow = p < 0.12 ? easeOutCubic(p / 0.12) : 1;
    const fade = p < 0.84 ? 1 : clamp(1 - (p - 0.84) / 0.16, 0, 1);
    const thick = C * 1.04 * grow;
    const rgb = l.dir === 'h' ? '255,179,0' : '25,195,255';
    const rgb2 = l.dir === 'h' ? '255,110,0' : '0,126,255';
    ctx.save();
    ctx.globalAlpha = fade;
    if (l.dir === 'h'){
      const y = cellTop(l.pos) + C / 2, top = y - thick / 2;
      const g = ctx.createLinearGradient(0, top, 0, top + thick);
      g.addColorStop(0, 'rgba(' + rgb + ',0)');
      g.addColorStop(0.22, 'rgba(' + rgb2 + ',0.60)');
      g.addColorStop(0.42, 'rgba(' + rgb + ',0.96)');
      g.addColorStop(0.5, 'rgba(255,255,255,1)');
      g.addColorStop(0.58, 'rgba(' + rgb + ',0.96)');
      g.addColorStop(0.78, 'rgba(' + rgb2 + ',0.60)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.shadowColor = l.color; ctx.shadowBlur = 24;
      ctx.fillStyle = g; ctx.fillRect(-4, top, CV.size + 8, thick);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.95 * fade).toFixed(3) + ')';
      ctx.fillRect(0, y - thick * 0.085, CV.size, thick * 0.17);
    } else {
      const x = cellLeft(l.pos) + C / 2, left = x - thick / 2;
      const g = ctx.createLinearGradient(left, 0, left + thick, 0);
      g.addColorStop(0, 'rgba(' + rgb + ',0)');
      g.addColorStop(0.22, 'rgba(' + rgb2 + ',0.60)');
      g.addColorStop(0.42, 'rgba(' + rgb + ',0.96)');
      g.addColorStop(0.5, 'rgba(255,255,255,1)');
      g.addColorStop(0.58, 'rgba(' + rgb + ',0.96)');
      g.addColorStop(0.78, 'rgba(' + rgb2 + ',0.60)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.shadowColor = l.color; ctx.shadowBlur = 24;
      ctx.fillStyle = g; ctx.fillRect(left, -4, thick, CV.size + 8);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.95 * fade).toFixed(3) + ')';
      ctx.fillRect(x - thick * 0.085, 0, thick * 0.17, CV.size);
    }
    ctx.restore();
  }

  // 링
  for (const r of rings){
    if (r.delay > 0) continue;
    const p = clamp(r.age / r.dur, 0, 1);
    const rad = r.r0 + (r.r1 - r.r0) * easeOutCubic(p);
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = r.color; ctx.lineWidth = r.lw * (1 - p * 0.6);
    ctx.shadowColor = r.color; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // 파티클
  for (const p of particles){
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = Math.min(1, a * 1.7);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    if (p.kind === 'star'){
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
      const s = p.size; ctx.beginPath();
      for (let i = 0; i < 8; i++){
        const rr = i % 2 === 0 ? s : s * 0.38; const ang = i * Math.PI / 4;
        const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else if (p.kind === 'paw'){
      drawPawShape(ctx, 0, 0, p.size * 2.3, p.color);
    } else if (p.kind === 'confetti'){
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
    } else {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 떠오르는 글자
  for (const f of floats){
    const p = clamp(f.age / f.life, 0, 1);
    let sc = 1;
    if (f.pop){ if (p < 0.22) sc = 0.55 + easeOutBack(p / 0.22) * 0.55; else sc = 1.1 - 0.1 * Math.min(1, (p - 0.22) / 0.2); }
    const alpha = p < 0.62 ? 1 : clamp(1 - (p - 0.62) / 0.38, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(f.x, f.y);
    ctx.scale(sc, sc);
    ctx.font = '900 ' + f.size + "px 'Noto Sans CJK KR','Noto Sans KR','Malgun Gothic',sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, f.size * 0.2);
    ctx.strokeStyle = f.stroke;
    ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

/* ======================= 10. 게임 흐름 ======================= */
let lastFrame = performance.now();
let lastSecShown = -1, lastScoreShown = -1, lastBestShown = -1, lastComboShown = -1;
let toastTimer = 0;

function hideComboPill(){ $('comboPill').classList.remove('on', 'hot'); lastComboShown = -1; }
function showToast(msg, ms){
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms || 1500);
}
function updateMuteUI(){
  const m = S.muted;
  for (const id of ['muteBtn', 'titleMuteBtn']){
    const b = $(id); if (!b) continue;
    b.classList.toggle('muted', m);
    b.setAttribute('aria-pressed', m ? 'true' : 'false');
    b.setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기');
  }
}
function toggleMute(){
  S.muted = !S.muted;
  try { localStorage.setItem(STORAGE_MUTE, S.muted ? '1' : '0'); } catch (e) {}
  updateMuteUI();
  if (S.muted){ Sound.bgm('off'); }
  else { Sound.unlock(); Sound.tap(); }
}

function clearTransient(){
  const pend = tweens.splice(0, tweens.length);
  for (const tw of pend){ try { tw.res(); } catch (e) {} }
  ghosts.length = 0; particles.length = 0; floats.length = 0; rings.length = 0; lines.length = 0;
  S.shuffleMix = 0; S.shakeT = 0; S.shakeMag = 0;
  $('feverBadge').classList.remove('on');
  document.body.classList.remove('fever');
}

function showTitle(){
  S.gen++;
  S.mode = 'title';
  clearTransient();
  S.selected = null; S.hint = null; S.busy = false;
  hideElSafe('pauseOverlay'); hideElSafe('resultOverlay'); showElSafe('titleOverlay');
  hideElSafe('hud'); hideElSafe('controls');
  $('titleBest').textContent = fmt(S.best);
  hideComboPill();
  updateMuteUI();
  wrapEl.classList.remove('sp-row', 'sp-col', 'sp-bomb', 'sp-rainbow');
  wrapEl.dataset.specials = '';
  document.body.classList.remove('hitstop');
}
function showElSafe(id){ $(id).classList.remove('hidden'); }
function hideElSafe(id){ $(id).classList.add('hidden'); }

function startGame(){
  S.gen++;
  clearTransient();
  S.mode = 'playing';
  S.score = 0; S.newBest = false; S.timeLeft = GAME_TIME; S.timeUp = false;
  S.combo = 0; S.maxCombo = 0; S.fever = false; S.feverLeft = 0; S.feverCount = 0;
  S.specialsMade = 0; S.specialsUsed = 0; S.moves = 0; S.clears = 0; S.invalidSwaps = 0;
  S.hintsShown = 0; S.autoShuffles = 0; S.rainbowSwaps = 0;
  S.result = null; S.busy = true; S.selected = null; S.hint = null; S.hintAuto = false;
  S.lastInput = performance.now(); S.lastTickSec = -1;
  S.board = generateBoard();
  hideElSafe('titleOverlay'); hideElSafe('pauseOverlay'); hideElSafe('resultOverlay');
  showElSafe('hud'); showElSafe('controls');
  updateMuteUI();
  hideComboPill();
  $('scoreVal').textContent = '0';
  $('bestVal').textContent = fmt(S.best);
  lastSecShown = -1; lastScoreShown = -1; lastBestShown = -1;
  $('timeFill').style.width = '100%';
  $('timeVal').textContent = String(GAME_TIME);
  $('timer').classList.remove('low');
  Sound.unlock(); Sound.start(); Sound.voice('meow', 0.45);
  const gen = S.gen;
  dropInIntro(gen).then(() => { if (gen === S.gen && S.mode === 'playing'){ S.busy = false; S.lastInput = performance.now(); } });
  showToast('60초! 같은 고양이 3마리를 모아요 🐾', 1700);
}

function dropInIntro(gen){
  const step = CV.step;
  let maxDelay = 0;
  const arr = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const t = S.board[r][c]; if (!t) continue;
    const delay = r * 13 + c * 7;
    maxDelay = Math.max(maxDelay, delay);
    t.ox = 0; t.oy = -(N + 2) * step;
    arr.push({ t: t, delay: delay, y0: t.oy });
  }
  const D = 190 + maxDelay;
  return waitTween(D, e => {
    const ms = e * D;
    for (const a of arr){
      const k = clamp((ms - a.delay) / 190, 0, 1);
      a.t.oy = a.y0 * (1 - easeOutCubic(k));
    }
  }, t => t).then(() => { const now = performance.now(); for (const a of arr){ a.t.oy = 0; a.t.landT = now; } });
}

function pauseGame(){
  if (S.mode !== 'playing' || S.timeUp || S.busy) return;
  S.mode = 'paused'; S.selected = null; S.hint = null;
  $('pauseScore').textContent = fmt(S.score);
  showElSafe('pauseOverlay');
  Sound.pause();
}
function resumeGame(){
  if (S.mode !== 'paused') return;
  S.mode = 'playing'; S.lastInput = performance.now();
  hideElSafe('pauseOverlay');
  Sound.unlock(); Sound.resume();
}

const COMMENTS = {
  S: '전설의 냥냥 마스터! 발바닥이 불타오른다 🔥',
  A: '냥냥 달인! 한 번 더 가면 S다냥!',
  B: '고양이 단짝! 손맛이 올라오고 있어요',
  C: '새싹 집사! 특수 블록을 노려 봐요',
  D: '앗, 다시 한 번! 특수 블록으로 뒤집자'
};
function gradeFor(score){ return score >= GRADE.S ? 'S' : (score >= GRADE.A ? 'A' : (score >= GRADE.B ? 'B' : (score >= GRADE.C ? 'C' : 'D'))); }

function showResult(){
  const r = S.result;
  const stamp = $('gradeStamp');
  stamp.textContent = r.grade;
  stamp.setAttribute('data-grade', r.grade);
  stamp.style.animation = 'none'; void stamp.offsetWidth; stamp.style.animation = '';
  $('resultComment').textContent = COMMENTS[r.grade];
  $('resultScore').textContent = fmt(r.score);
  $('newBestBadge').classList.toggle('hidden', !r.newBest);
  $('statMaxCombo').textContent = '×' + r.maxCombo;
  $('statSpecials').textContent = r.specials + '회';
  $('statClears').textContent = r.clears + '마리';
  $('statBest').textContent = fmt(r.best) + '점';
  hideElSafe('pauseOverlay'); hideElSafe('titleOverlay');
  showElSafe('resultOverlay');
}

function endGame(){
  if (S.mode !== 'playing') return;
  S.busy = false; S.selected = null; S.hint = null; S.combo = 0; hideComboPill();
  S.fever = false; document.body.classList.remove('fever');
  $('feverBadge').classList.remove('on');
  S.timeLeft = 0; S.timeUp = true;
  const score = S.score;
  const grade = gradeFor(score);
  let newBest = false;
  if (score > S.best){
    S.best = score; newBest = true; S.newBest = true;
    try { localStorage.setItem(STORAGE_BEST, String(score)); } catch (e) {}
  }
  S.result = { grade, score, maxCombo: S.maxCombo, specials: S.specialsMade, specialsUsed: S.specialsUsed, best: S.best, newBest, moves: S.moves, clears: S.clears, feverCount: S.feverCount };
  S.mode = 'result';
  Sound.timeUp(); Sound.voice(grade === 'S' ? 'purr' : 'meow', 0.5);
  $('bestVal').textContent = fmt(S.best);
  showResult();
  spawnConfetti(grade);
}

function startFever(){
  S.fever = true; S.feverLeft = FEVER_TIME; S.feverCount++;
  document.body.classList.add('fever');
  Sound.fever(); Sound.voice('purr', 0.45); haptic('fever');
  addFloat('피버! ×2', CV.size / 2, CV.size * 0.34, { size: 31, color: '#FFD400', stroke: '#6A3000', life: 1150, pop: true, tag: 'fever' });
  spawnFeverBurst();
  shake(12, 0.42);
}
function endFever(){
  S.fever = false; S.feverLeft = 0;
  document.body.classList.remove('fever');
  addFloat('피버 종료', CV.size / 2, CV.size * 0.2, { size: 16, color: '#FFE9A8', stroke: '#5A2E00', life: 800, tag: 'fever' });
}

/* ---- 교체 · 연쇄 처리 ---- */
function adjacent(a, b){ return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1; }

async function swapAnim(a, b, dur){
  const A = S.board[a.r][a.c], B = S.board[b.r][b.c];
  if (!A || !B) return;
  S.board[a.r][a.c] = B; S.board[b.r][b.c] = A;
  const step = CV.step;
  const aOx = (a.c - b.c) * step, aOy = (a.r - b.r) * step;
  const bOx = (b.c - a.c) * step, bOy = (b.r - a.r) * step;
  A.ox = aOx; A.oy = aOy; B.ox = bOx; B.oy = bOy;
  await waitTween(dur, e => {
    const r = 1 - e;
    A.ox = aOx * r; A.oy = aOy * r; B.ox = bOx * r; B.oy = bOy * r;
  }, easeOutCubic);
  A.ox = 0; A.oy = 0; B.ox = 0; B.oy = 0;
}

async function attemptSwap(a, b){
  if (S.mode !== 'playing' || S.busy || S.timeUp) return;
  if (!adjacent(a, b)) return;
  const gen = S.gen;
  S.selected = null; S.hint = null; S.lastInput = performance.now();
  if (!S.board[a.r][a.c] || !S.board[b.r][b.c]) return;
  S.busy = true;
  S.moves++;
  Sound.swap();
  await swapAnim(a, b, SWAP_MS);
  if (gen !== S.gen) return;
  const A = S.board[a.r][a.c], B = S.board[b.r][b.c];
  const isRainbow = A.type === RAINBOW || B.type === RAINBOW;
  let valid = isRainbow;
  if (!valid) valid = matchAt(S.board, a.r, a.c) || matchAt(S.board, b.r, b.c);
  if (!valid){
    S.invalidSwaps++;
    Sound.invalid(); haptic('invalid');   // v2: 짧은 톡 8ms 진동 + 낮은 튕김음
    await swapAnim(a, b, SWAP_MS);
    if (gen !== S.gen) return;
    for (const p of [a, b]){
      const t = S.board[p.r][p.c];
      if (t){ t.kickT = performance.now(); t.kickAmp = 0.16; }
    }
    const mx = (cellLeft(a.c) + cellLeft(b.c)) / 2 + CV.cell / 2;
    const my = (cellTop(a.r) + cellTop(b.r)) / 2 + CV.cell / 2;
    addFloat('앗!', mx, my - 10, { size: 20, color: '#FFD9CC', stroke: '#5A2A14', life: 620, pop: true, tag: 'oops' });
    spawnSparks(mx, my, '#E8C9A0', 5, false);
    shake(2.6, 0.12);
    await sleep(40);
    if (gen !== S.gen) return;
    S.busy = false;
    if (S.timeUp) endGame();
    return;
  }
  if (isRainbow) S.rainbowSwaps++;
  await runCascade({ swapCells: [a, b], rainbow: isRainbow ? { a, b } : null, gen });
  if (gen !== S.gen) return;
  S.busy = false;
  if (S.mode !== 'playing') return;
  if (S.timeUp){ endGame(); return; }
  S.lastInput = performance.now();
}

async function runCascade(ctxRun){
  const gen = ctxRun.gen;
  let combo = 0, first = true;
  const rainbowPlan = ctxRun.rainbow ? makeRainbowPlanFor(S.board, ctxRun.rainbow.a, ctxRun.rainbow.b) : null;
  for (let guard = 0; guard < 60; guard++){
    let plan;
    if (first && rainbowPlan) plan = rainbowPlan;
    else plan = analyzeStep(S.board, first ? ctxRun.swapCells : null);
    first = false;
    if (!plan || (plan.clears.size === 0 && plan.creations.length === 0)) break;
    combo++;
    S.combo = combo;
    if (combo > S.maxCombo) S.maxCombo = combo;
    if (combo >= FEVER_TRIGGER && !S.fever) startFever();
    const feverNow = S.fever;
    await executeStep(plan, combo, feverNow, gen);
    if (gen !== S.gen) return;
    await gravityAndRefill(gen);
    if (gen !== S.gen) return;
  }
  S.combo = 0;
  if (S.mode === 'playing' && !S.timeUp && findMoves(S.board).length === 0){
    await doAutoShuffle(gen);
    if (gen !== S.gen) return;
  }
}

function specialLabel(sp){ return sp === 'rainbow' ? '무지개 츄르!' : (sp === 'bomb' ? '냥폭탄!' : (sp === 'col' ? '세로 줄폭탄!' : '가로 줄폭탄!')); }
/* v2 히트스톱: 일반 3매치는 0 · 4매치 45 · 줄폭탄 45 · 냥폭탄 50 · 무지개 55 · 5콤보↑ 35→55ms */
function hitstopFor(plan, combo){
  let ms = 0;
  const acts = plan.activations || [], crs = plan.creations || [];
  if (plan.rainbowSwap || acts.some(a => a.special === 'rainbow') || crs.some(cr => cr.special === 'rainbow')) ms = Math.max(ms, HITSTOP.rainbow);
  if (acts.some(a => a.special === 'bomb')) ms = Math.max(ms, HITSTOP.bomb);
  if (acts.some(a => a.special === 'row' || a.special === 'col')) ms = Math.max(ms, HITSTOP.special);
  if (crs.length) ms = Math.max(ms, HITSTOP.special);
  if (combo >= 5) ms = Math.max(ms, HITSTOP.combo5 + Math.min(HITSTOP.comboMax - HITSTOP.combo5, (combo - 5) * 5));
  return ms;
}
function hapticForStep(plan, combo){
  const acts = plan.activations || [], crs = plan.creations || [];
  if (plan.rainbowSwap || acts.some(a => a.special === 'rainbow') || crs.some(cr => cr.special === 'rainbow')) return 'fever';
  if (acts.length || crs.length || combo >= 5) return 'special';
  return 'match';
}

async function executeStep(plan, combo, feverNow, gen){
  const C = CV.cell;
  // v2: 히트스톱 — 4매치·폭탄·무지개·5콤보↑ 35~55ms '탁' 멈췄다 터진다
  const hs = hitstopFor(plan, combo);
  if (hs > 0){
    S.hitstopCount++; S.hitstopTotal += hs; S.lastHitstop = hs;
    Sound.thump();
    document.body.classList.add('hitstop');
    await sleep(hs);
    document.body.classList.remove('hitstop');
    if (gen !== S.gen) return;
  }

  // 1) 특수 블록 발동 연출 (v2: 굵은 레이저 빔 0.28s + 충격파 링 + 강한 흔들림)
  if (combo >= 5) shake(7, 0.22);
  for (const act of plan.activations){
    S.specialsUsed++;
    const x = cellLeft(act.c) + C / 2, y = cellTop(act.r) + C / 2;
    if (act.special === 'row'){
      addLineFlash(act.r, 'h', LASER.dur);
      addRing(x, y, C * 1.5, '#FFD23F', 360, 5, C * 0.25);
      Sound.lineBomb('h'); shake(8, 0.26);
      spawnBurst(x, y, '#FFD23F', 18); spawnSparks(x, y, '#FFF3B0', 8, true);
    } else if (act.special === 'col'){
      addLineFlash(act.c, 'v', LASER.dur);
      addRing(x, y, C * 1.5, '#7BE8FF', 360, 5, C * 0.25);
      Sound.lineBomb('v'); shake(8, 0.26);
      spawnBurst(x, y, '#4FD8FF', 18); spawnSparks(x, y, '#E6FBFF', 8, true);
    } else if (act.special === 'bomb'){
      addRing(x, y, C * 1.85, '#FF5A1F', 360, 7);
      addRing(x, y, C * 2.5, '#FFD23F', 460, 4, C * 0.4, 50);
      addRing(x, y, C * 3.1, '#FF8A3D', 520, 2.5, C * 0.5, 110);
      Sound.bomb(); shake(12, 0.32);
      spawnBurst(x, y, '#FF5A1F', 22); spawnBurst(x, y, '#FFD23F', 16); spawnSparks(x, y, '#FFF3B0', 10, true);
    } else if (act.special === 'rainbow'){
      addRing(x, y, C * 2.8, '#FF6FAE', 460, 6);
      addRing(x, y, C * 3.5, '#8FE0FF', 540, 4, C * 0.5, 60);
      Sound.rainbow(); shake(14, 0.4);
      spawnBurst(x, y, '#FF6FAE', 26); spawnBurst(x, y, '#8FE0FF', 18); spawnSparks(x, y, '#FFF3B0', 12, true);
    }
  }
  if (plan.rainbowSwap){
    const mx = CV.size / 2, my = CV.size / 2;
    addRing(mx, my, CV.size * 0.72, '#FF6FAE', 520, 7, C * 0.4);
    addRing(mx, my, CV.size * 0.6, '#FFE066', 460, 4.5, C * 0.2, 40);
    addRing(mx, my, CV.size * 0.85, '#8FE0FF', 560, 3, C * 0.6, 100);
    Sound.rainbow(); shake(14, 0.4);
    spawnBurst(mx, my, '#FF6FAE', 30); spawnBurst(mx, my, '#8FE0FF', 20);
  }
  const plainStep = !plan.activations.length && !plan.rainbowSwap && !plan.creations.length && combo < 5;
  if (plainStep) shake(1.8, 0.12);   // v2: 3매치는 아주 미세한 흔들림
  else if (plan.creations.length && !plan.activations.length && !plan.rainbowSwap) shake(5, 0.2);   // 4·5매치 생성: 중간 흔들림

  // 2) 점수
  const pts = scoreFor(plan.clears.size, plan.creations.length, combo, feverNow);
  S.score += pts;
  S.clears += plan.clears.size;

  // 3) 제거할 타일 → 고스트 + 반짝이
  let sx = 0, sy = 0, n = 0, i = 0;
  for (const x of plan.clears){
    const r = rowOf(x), c = colOf(x);
    const t = S.board[r][c]; if (!t) continue;
    S.board[r][c] = null;
    const px = cellLeft(c), py = cellTop(r);
    ghosts.push({ tile: t, x: px, y: py, age: 0, dur: 190, delay: (i % 3) * 9 });
    i++;
    const def = tileDef(t);
    spawnSparks(px + C / 2, py + C / 2, def.ring, feverNow ? 10 : 7, t.type === RAINBOW);
    if (t.special) spawnSparks(px + C / 2, py + C / 2, '#FFE066', 10, true);
    sx += px + C / 2; sy += py + C / 2; n++;
  }
  const fx = n ? sx / n : CV.size / 2, fy = n ? sy / n : CV.size / 2;

  // 4) 특수 블록 생성
  for (const cr of plan.creations){
    const t = S.board[cr.r][cr.c]; if (!t) continue;
    if (cr.special === 'rainbow'){ t.type = RAINBOW; t.special = null; }
    else t.special = cr.special;
    S.specialsMade++;
    t.kickT = performance.now(); t.kickAmp = 0.18;
    const x = cellLeft(cr.c) + C / 2, y = cellTop(cr.r) + C / 2;
    const rcol = cr.special === 'rainbow' ? '#FF6FAE' : (cr.special === 'col' ? '#19C3FF' : (cr.special === 'bomb' ? '#FF5A1F' : '#FFB300'));
    addRing(x, y, C * 1.0, rcol, 560, 4.5, C * 0.2);
    addFloat(specialLabel(cr.special), x, y - C * 0.58, { size: 15, color: '#FFE066', stroke: '#5A2A00', life: 900, pop: true });
    Sound.special(cr.special);
    spawnBurst(x, y, cr.special === 'rainbow' ? '#FF6FAE' : '#FFD54A', 14);
  }

  // 5) 떠오르는 점수 · 콤보 문구
  const ptsY = clamp(fy - 4, CV.size * 0.56, CV.size * 0.9);
  addFloat('+' + fmt(pts), clamp(fx, 54, CV.size - 54), ptsY, { size: Math.min(32, 22 + Math.min(8, combo * 2)), color: feverNow ? '#FFD400' : '#FFFFFF', stroke: '#4A2A12', life: 820, vy: 56, pop: true, tag: 'pts' });
  if (combo >= 2) addFloat('콤보 ×' + combo + '!', CV.size / 2, CV.size * 0.13, { size: 24 + Math.min(10, combo * 2), color: '#FFB300', stroke: '#5A2600', life: 820, pop: true, tag: 'combo' });
  if (feverNow) spawnSparks(fx, fy, '#FFD54A', 12, false);

  Sound.pop(combo);
  haptic(hapticForStep(plan, combo));
  if (combo === 3) Sound.voice('kitten_mew', 0.42);
  else if (combo === 4) Sound.voice('chatter', 0.38);
  else if (combo >= 6 && combo % 2 === 0) Sound.voice('meow', 0.32);

  await sleep(STEP_GHOST_MS);
}

async function gravityAndRefill(gen){
  const step = CV.step;
  const falls = applyGravityRefill(S.board);
  if (!falls.length) return;
  let maxDur = 0;
  const anims = [];
  for (const f of falls){
    const dist = f.toRow - f.r;
    f.tile.ox = 0; f.tile.oy = -dist * step; f.tile.landT = -1e9;
    const delay = f.isNew ? Math.min(26, f.c * 2) : 0;
    const dur = 150 + Math.min(80, dist * 12);    // v2: 약 25% 빠른 낙하
    anims.push({ tile: f.tile, dy: -dist * step, delay: delay, dur: dur });
    if (delay + dur > maxDur) maxDur = delay + dur;
  }
  await waitTween(maxDur, e => {
    const ms = e * maxDur;
    for (const a of anims){
      const k = clamp((ms - a.delay) / a.dur, 0, 1);
      a.tile.oy = a.dy * (1 - easeOutCubic(k));
    }
  }, t => t);
  const landNow = performance.now();
  for (const a of anims){ a.tile.oy = 0; a.tile.landT = landNow; }   // v2: 착지 통통 바운스 시작
}

async function doAutoShuffle(gen){
  S.autoShuffles++;
  showToast('움직일 수 있는 수가 없어요! 고양이들이 자리를 바꿔요 🐾', 1500);
  Sound.shuffle();
  await waitTween(190, e => { S.shuffleMix = e; }, easeInQuad);
  if (gen !== S.gen) return;
  shuffleBoard(S.board);
  S.lastInput = performance.now();
  await waitTween(280, e => { S.shuffleMix = 1 - e; }, easeOutCubic);
  S.shuffleMix = 0;
  S.gen += 0;
}

/* ---- 힌트 ---- */
function setHint(manual){
  if (S.mode !== 'playing' || S.busy || S.timeUp) return false;
  const mv = findMoves(S.board);
  if (!mv.length) return false;
  const pick = mv[manual ? Math.floor(frand() * mv.length) : 0];
  S.hint = { a: pick.a, b: pick.b };
  S.hintAuto = !manual;
  S.hintsShown++;
  if (manual){ Sound.hint(); S.lastInput = performance.now(); }
  return true;
}

/* ======================= 11. 입력 ======================= */
let ptr = null;

function cellFromEvent(e){
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  const c = Math.floor((x - CV.pad) / CV.step);
  const r = Math.floor((y - CV.pad) / CV.step);
  if (r < 0 || r >= N || c < 0 || c >= N) return null;
  return { r, c };
}

canvas.addEventListener('pointerdown', e => {
  if (S.mode !== 'playing' || S.timeUp) return;
  e.preventDefault();
  Sound.unlock();
  const cell = cellFromEvent(e);
  if (!cell) return;
  if (S.busy){ ptr = null; return; }
  S.lastInput = performance.now();
  S.hint = null;
  if (S.selected){
    const s = S.selected;
    if (s.r === cell.r && s.c === cell.c){ S.selected = null; ptr = null; Sound.tap(); return; }
    if (adjacent(s, cell)){
      S.selected = null;
      ptr = { id: e.pointerId, r: cell.r, c: cell.c, x: e.clientX, y: e.clientY, moved: true };
      attemptSwap({ r: s.r, c: s.c }, cell);
      return;
    }
    S.selected = cell; Sound.select();
    ptr = { id: e.pointerId, r: cell.r, c: cell.c, x: e.clientX, y: e.clientY, moved: true };
    return;
  }
  S.selected = cell; Sound.select();
  ptr = { id: e.pointerId, r: cell.r, c: cell.c, x: e.clientX, y: e.clientY, moved: false };
}, { passive: false });

canvas.addEventListener('pointermove', e => {
  if (!ptr || ptr.id !== e.pointerId || ptr.moved) return;
  if (S.mode !== 'playing' || S.busy || S.timeUp) return;
  const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
  const th = Math.max(SWIPE_MIN_PX, CV.cell * SWIPE_CELL_RATIO);   // v2: 약 18px — 엄지에 편한 즉응 임계
  if (Math.sqrt(dx * dx + dy * dy) < th) return;
  e.preventDefault();
  ptr.moved = true;
  let dr = 0, dc = 0;
  if (Math.abs(dx) > Math.abs(dy)) dc = dx > 0 ? 1 : -1; else dr = dy > 0 ? 1 : -1;
  const nr = ptr.r + dr, nc = ptr.c + dc;
  S.selected = null;
  if (nr < 0 || nr >= N || nc < 0 || nc >= N) return;
  attemptSwap({ r: ptr.r, c: ptr.c }, { r: nr, c: nc });
}, { passive: false });

canvas.addEventListener('pointerup', e => { if (ptr && ptr.id === e.pointerId) ptr = null; });
canvas.addEventListener('pointercancel', e => { if (ptr && ptr.id === e.pointerId) ptr = null; });

/* ======================= 12. HUD · 메인 루프 ======================= */
function updateHudDom(){
  syncSpecialDom(S.board);
  if (S.mode === 'title') return;
  if (S.score !== lastScoreShown){
    lastScoreShown = S.score;
    const el = $('scoreVal');
    el.textContent = fmt(S.score);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  if (S.best !== lastBestShown){ lastBestShown = S.best; $('bestVal').textContent = fmt(S.best); }
  const sec = Math.max(0, Math.ceil(S.timeLeft));
  if (sec !== lastSecShown){ lastSecShown = sec; $('timeVal').textContent = String(sec); }
  $('timeFill').style.width = clamp(S.timeLeft / GAME_TIME, 0, 1) * 100 + '%';
  $('timer').classList.toggle('low', S.timeLeft <= 10.0 && S.mode === 'playing' && !S.timeUp);
  const fb = $('feverBadge');
  fb.classList.toggle('on', S.fever);
  if (S.fever) $('feverFill').style.width = clamp(S.feverLeft / FEVER_TIME, 0, 1) * 100 + '%';
  const showCombo = S.combo >= 2 && S.mode === 'playing';
  $('comboPill').classList.toggle('on', showCombo);
  $('comboPill').classList.toggle('hot', showCombo && S.combo >= 4);
  if (S.combo !== lastComboShown){ lastComboShown = S.combo; $('comboText').textContent = '콤보 ×' + S.combo; }
}

function frame(now){
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (S.mode === 'playing' && !S.timeUp){
    S.timeLeft = Math.max(0, S.timeLeft - dt);
    const sec = Math.ceil(S.timeLeft);
    if (sec !== S.lastTickSec){
      S.lastTickSec = sec;
      if (sec <= 10 && sec >= 1 && S.timeLeft < 10.02) Sound.tick(sec);
    }
    if (S.fever){
      S.feverLeft -= dt;
      if (S.feverLeft <= 0) endFever();
    }
    if (S.timeLeft <= 0){
      S.timeUp = true; S.timeLeft = 0;
      S.selected = null; S.hint = null;
    }
    if (!S.busy && !S.hint && !S.selected && now - S.lastInput > HINT_DELAY) setHint(false);
  }
  if (S.mode === 'playing' && S.timeUp && !S.busy) endGame();

  updateTweens(now);
  updateFx(dt);
  render(now);
  updateHudDom();

  S.W = window.innerWidth; S.H = window.innerHeight;
  S.overflowX = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
  S.overflowY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  // v2: BGM 상태 동기화 — 일반 → 피버 업템포 → 마지막 10초 허리 → 정지(일시정지·타이틀·결과·음소거)
  const wantBgm = (S.muted || S.mode !== 'playing' || S.timeUp) ? 'off' : (S.fever ? 'fever' : (S.timeLeft <= 10 ? 'hurry' : 'normal'));
  Sound.bgm(wantBgm);

  requestAnimationFrame(frame);
}

/* ======================= 13. 버튼 바인딩 ======================= */
// v2: 첫 사용자 터치에서 AudioContext.resume() 즉시 확실히
window.addEventListener('pointerdown', () => { Sound.unlock(); }, { capture: true, passive: true });
$('startBtn').addEventListener('click', () => { Sound.unlock(); startGame(); });
$('retryBtn').addEventListener('click', () => startGame());
$('resultTitleBtn').addEventListener('click', () => { Sound.tap(); showTitle(); });
$('pauseBtn').addEventListener('click', () => pauseGame());
$('resumeBtn').addEventListener('click', () => resumeGame());
$('pauseRestartBtn').addEventListener('click', () => startGame());
$('pauseTitleBtn').addEventListener('click', () => { Sound.tap(); showTitle(); });
$('restartBtn').addEventListener('click', () => { if (S.mode === 'playing') startGame(); });
$('hintBtn').addEventListener('click', () => { if (S.mode === 'playing' && !S.busy && !S.timeUp){ S.lastInput = performance.now(); setHint(true); } });
$('muteBtn').addEventListener('click', () => toggleMute());
$('titleMuteBtn').addEventListener('click', () => toggleMute());
window.addEventListener('resize', () => layout());
document.addEventListener('visibilitychange', () => {
  if (document.hidden){
    if (S.mode === 'playing' && !S.busy) pauseGame();
    Sound.bgm('off');
  }
});

/* ======================= 14. QA API ======================= */
function tileRect(r, c){
  const rect = canvas.getBoundingClientRect();
  const x = rect.left + cellLeft(c), y = rect.top + cellTop(r);
  return { x, y, w: CV.cell, h: CV.cell, cx: x + CV.cell / 2, cy: y + CV.cell / 2 };
}
function qaLoadBoard(grid){
  if (S.busy) return false;
  ghosts.length = 0; particles.length = 0; floats.length = 0; rings.length = 0; lines.length = 0;
  S.board = parseGrid(grid);
  S.selected = null; S.hint = null; S.combo = 0;
  S.lastInput = performance.now();
  hideComboPill();
  return true;
}
function qaInvalidSwap(){
  const b = S.board;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    for (const d of [[0, 1], [1, 0]]){
      const r2 = r + d[0], c2 = c + d[1]; if (r2 >= N || c2 >= N) continue;
      if (!b[r][c] || !b[r2][c2]) continue;
      if (isValidSwap(b, { r, c }, { r: r2, c: c2 })) continue;
      return { a:{ r, c }, b:{ r: r2, c: c2 } };
    }
  }
  return null;
}
function searchFeverFixture(maxBoards, simSeed, minCombo){
  const need = minCombo || 5;
  for (let gs = 1; gs <= (maxBoards || 4000); gs++){
    const prev = rng; rng = mulberry32(gs);
    let b;
    try { b = generateBoard(); } finally { rng = prev; }
    const grid = boardToGrid(b);
    const moves = findMoves(b);
    for (const mv of moves){
      const sim = simulateCascadeFromGrid(grid, { a: mv.a, b: mv.b }, simSeed);
      if (sim && sim.combo >= need) return { grid, swap: { a: mv.a, b: mv.b }, simSeed, genSeed: gs, combo: sim.combo, score: sim.score };
    }
  }
  return null;
}
function fxStats(){
  return { ghosts: ghosts.length, particles: particles.length, floats: floats.length, rings: rings.length, lines: lines.length, tweens: tweens.length };
}

const qa = {
  selfTest,
  tileRect,
  board: () => S.board.map(row => row.map(t => !t ? '.' : (t.type === RAINBOW ? 'R' : String(t.type) + (t.special ? ({ row:'r', col:'c', bomb:'b' })[t.special] : '')))),
  boardRaw: () => S.board.map(row => row.map(t => t ? { type: t.type, special: t.special } : null)),
  availableMoves: () => findMoves(S.board),
  invalidSwap: qaInvalidSwap,
  loadBoard: qaLoadBoard,
  setTime(sec){ S.timeLeft = Math.max(0, sec); S.timeUp = false; S.lastTickSec = Math.ceil(sec); lastSecShown = -1; S.lastInput = performance.now(); },
  setScore(n){ S.score = n; lastScoreShown = -1; },
  setSeed(n){
    if (n === null || n === undefined){ rng = Math.random; S.seed = 0; }
    else { rng = mulberry32(n); S.seed = n; }
  },
  seedState(){ S.seed = 0; },
  fxStats,
  soundCounts: () => Object.assign({}, S.soundCounts),
  images: imageStats,
  runs: () => findRuns(S.board).length,
  movesCount: () => findMoves(S.board).length,
  simulate: simulateCascadeFromGrid,
  searchFeverFixture,
  feverFixture: () => FEVER_FIXTURE,
  fixtures: { BASE_ROWS, DEAD_ROWS, F_3H, F_3V, F_ROW4, F_COL4, F_L, F_T, F_5H, F_5V },
  parse: parseGrid,
  analyze: analyzeStep,
  audio: () => Sound.audioState(),
  haptics: () => S.hapticLog.map(h => ({ kind: h.kind, pattern: h.pattern })),
  specialDom: () => ({ row: wrapEl.classList.contains('sp-row'), col: wrapEl.classList.contains('sp-col'), bomb: wrapEl.classList.contains('sp-bomb'), rainbow: wrapEl.classList.contains('sp-rainbow'), dataset: wrapEl.dataset.specials || '' }),
  hitstop: hitstopFor,
  hapticForStep: hapticForStep,
  haptic: haptic,
  safeVibrate: safeVibrate,
  bgmSpec: bgmSpec,
  laserSpec: laserSpec
};

window.__catMatch3 = { version: S.version, state: S, qa, _debug: { CV } };

/* ======================= 15. 초기화 ======================= */
function init(){
  layout();
  S.board = emptyBoard();
  updateMuteUI();
  $('titleBest').textContent = fmt(S.best);
  showTitle();
  requestAnimationFrame(function loop(now){ lastFrame = now; requestAnimationFrame(frame); });
}
init();

})();
