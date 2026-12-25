// azit_touch_v47.js — v4.7 아지트 살아있는 고양이 교감 컨트롤러
//  대선님 합격 프로토타입 hideout_touch_proto(2026-12-24)를 본편 /v2/ 아지트 무대에 이식.
//   · 부위별 반응: 머리·턱·등 쓰다듬기(골골송·미소/감은눈), 궁디팡팡 연타 콤보, 배 밀당(하악 → 신뢰 55↑ 발라당), 눈키스(0.85초 홀드)
//   · 도구: 손길 / 낚싯대(깃털 덮치기 → 기존 `play_toy` 돌봄) / 츄르(챱챱 → 기존 `churu` 돌봄·재고 소진·부족 시 엽전 직접 구매 → totalSpent 원장)
//   · 현재 품종 스프라이트(assets/sprites/{품종}_{happy,hungry,sleepy,jump,hunt,angry}.webp)만 사용 — 덧그린 눈·다른 품종 폴백 없음.
//     없는 포즈(삐침·자랑·갸웃)는 해당 품종 원본에 스쿼시·스트레치·기울기로 표현.
//   · Web Audio 골골송/효과음은 본편 음소거(CM.audio.muted / sfxVolume 0)를 존중.
//
// AzitStage.setTouchController(ctrl) 로 붙이고, AzitStage 가 캔버스 포인터 이벤트를 넘겨 준다.
//   controller.onPointerDown(lx, ly) → true(처리) | false(고양이 밖 — 기존 바닥 반응 유지)
//   controller.onPointerMove(lx, ly) / onPointerUp(lx, ly)
//   controller.update(dt) / controller.drawState() / controller.drawOverlay(ctx) / controller.snapshot()

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const TAU = Math.PI * 2;
const NOW = () => performance.now();

export const AZIT_TOOL_NAMES = ['hand', 'wand', 'churu'];
export const ZONE_KO = { eyes: '눈', head: '머리', chin: '턱', back: '등', butt: '엉덩이', belly: '배', paw: '발끝' };

// 포즈(논리) → 품종 스프라이트 컷 (본편 assets/sprites 6컷만 사용)
export const POSE_CUT_V47 = Object.freeze({
  awake: 'hungry', // 눈 뜬 기본 대기 (품종 hungry 원본 — 앉아서 눈을 반짝이는 자세)
  curious: 'hungry',
  happy: 'happy',
  sleepy: 'sleepy',
  jump: 'jump',
  angry: 'angry',
  hunt: 'hunt',
  sulk: 'angry',   // 삐침 — angry 원본에 살짝 웅크림·기울기
  proud: 'happy',
  brush: 'happy',
});

// 포즈별 추가 변형 (없는 포즈를 자연스러운 스쿼시·스트레치·기울기로)
const POSE_TX = {
  sulk: { sx: 0.93, sy: 0.90, rot: 0.07 },
  proud: { sx: 1.03, sy: 1.02, rot: -0.02 },
  curious: { sx: 1.01, sy: 1.01, rot: -0.07 },
};

const LINES = {
  head: ['골골골… 머리 쓰다듬는 손길이 꽤 좋은 모양이다. 눈을 스르르 감는다.', '머리 위 손길이 다정한 모양이다. 눈이 절로 감긴다.', '그 자리가 딱 좋은 눈치다. 고개를 살짝 손에 비빈다.', '조금 더 해 달라는 듯 고개를 들이민다. 골골골…'],
  chin: ['냥~ 턱 밑이 딱 좋은 모양이다. 턱을 치켜든다.', '더 해 달라는 듯 턱을 연신 들이민다.', '골골골… 턱을 치켜들고 만족스러워한다.', '눈을 감은 채 조금만 더 있겠다는 눈치다.'],
  back: ['등을 쓱쓱 쓰다듬자 기분이 좋아 보인다.', '다정한 손길에 몸을 살짝 기울인다.', '낮고 고른 골골송이 시작된다.', '등줄기가 들썩들썩한다.'],
  backSatisfied: ['골골골골… 아주 만족스러운 모양이다.', '흐앙… 기분이 최고조에 오른 것 같다.', '이대로 눕고 싶은 눈치다.'],
  butt: ['냥!', '냥냥!', '또 박아 달라는 듯 엉덩이를 흔든다.', '거기가 맞는 모양이다. 냥!', '궁디팡팡이 꽤 좋은 눈치다.'],
  buttOver: ['냥!! 이제 그만 하라는 듯 고개를 홱 돌린다.', '흥… 과한 건 싫다는 눈치다. 꼬리를 툭 내린다.', '이제 그만 놀아도 되는지 살피는 기색이다.'],
  bellySafe: ['발라당 눕더니 배를 내어 보인다. 만져도 된다는 눈치다.', '골골골… 제법 신뢰가 쌓인 모양이다. 배를 내어 준다.', '배를 살짝 내밀며 간지럽다는 듯 발을 꼼지락거린다.'],
  bellyDanger: ['하악! 그 부위는 싫은 눈치다. 귀를 뒤로 젖힌다.', '배는 안 된다는 듯 앞발을 훅 내지른다.', '신뢰가 더 쌓여야 보여주겠다는 눈치다.'],
  eyes: ['…고양이가 천천히 눈을 감는다.'],
  eyesDone: ['눈키스 성공♪ 마음이 통한 모양이다.', '…골골송. 서로 마음이 통한 것 같다♪'],
  paw: ['발끝이 간지러운 모양이다. 움찔 발을 움츠린다.', '발은 안 된다는 듯 슬쩍 빼는 눈치다.'],
  wand: ['냥! 덮치는 데 성공한 모양이다.', '톡!', '저기… 깃털을 조준하는 눈치다.', '까르르~ 신이 난 모양이다.'],
  wandFar: ['야옹? 저게 뭔지 궁금한 눈치다.', '저… 깃털이 보이는 모양이다.'],
  churu: ['냠냠 챱챱…', '츄르를 알아본 모양이다.', '챱챱… 더 달라는 듯 입을 쭉 내민다.', '츄르가 최고인 모양이다♪'],
  churuFar: ['츄르 냄새를 맡은 모양이다. 가까이 대 주기를 기다린다.', '음… 츄르인지 궁금한 눈치다.'],
  churuFull: ['골골골~ 츄르가 최고인 모양이다♪', '다 먹고 만족스러운 듯 입맛을 다신다.'],
  wake: ['…으응? 부른 모양이다. 고개를 갸웃한다.', '아, 잠에서 깬 모양이다.'],
  yawn: ['하아암~', '…졸음이 몰려온 모양이다.'],
  doze: ['…쿨쿨'],
  tipHand: ['머리·턱·등·엉덩이·배… 직접 만져 보세요'],
  tipWand: ['화면을 문지르면 따라와요 · 멈추면 덮쳐요!'],
  tipChuru: ['고양이 입 근처에 대면 냠냠 먹어요'],
  wander: ['베리베리 굿!'],
};

const HOLD_KISS = 0.85;

export function createAzitTouch(stage, deps = {}) {
  const say = (text) => { try { deps.say && deps.say(text); } catch (e) { /* 무시 */ } };
  const isMuted = () => { try { return Boolean(deps.isMuted && deps.isMuted()); } catch (e) { return false; } };
  const haptic = (pattern) => { try { if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} };

  /* ------------------------------------------------------------ Audio (Web Audio 골골송 + 효과음 · 기존 음성 mp3) */
  const AudioKit = {
    ctx: null, master: null, purrGain: null, noiseBuf: null, voicePools: {}, voiceIdx: {}, _muted: false,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = isMuted() ? 0 : 0.85;
        this.master.connect(this.ctx.destination);
        const n = Math.floor(this.ctx.sampleRate * 1.0);
        const nb = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < n; i += 1) nd[i] = Math.random() * 2 - 1;
        this.noiseBuf = nb;
        this.buildPurr();
      } catch (e) { this.ctx = null; }
    },
    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },
    syncMuted() {
      const m = isMuted();
      if (m === this._muted) return;
      this._muted = m;
      if (this.ctx && this.master) {
        try { this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.03); } catch (e) { /* 무시 */ }
      }
    },
    buildPurr() {
      const c = this.ctx;
      const len = Math.floor(c.sampleRate * 2.5);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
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
      try { this.purrGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06); } catch (e) { /* 무시 */ }
    },
    voice(key, rate = 1, vol = 1) {
      if (isMuted()) return;
      try {
        let pool = this.voicePools[key];
        if (!pool) { pool = []; this.voicePools[key] = pool; this.voiceIdx[key] = 0; }
        let idx;
        if (pool.length < 3) {
          const a = new Audio(`assets/voices/${key}.mp3`);
          a.preload = 'auto';
          pool.push(a);
          idx = pool.length - 1;
        } else {
          idx = (this.voiceIdx[key] + 1) % pool.length;
          this.voiceIdx[key] = idx;
        }
        const a = pool[idx];
        try { a.currentTime = 0; } catch (e) { /* 무시 */ }
        a.playbackRate.value = clamp(rate, 0.6, 1.7);
        a.volume = clamp(vol, 0, 1);
        const pr = a.play();
        if (pr && pr.catch) pr.catch(() => {});
      } catch (e) { /* 무시 */ }
    },
    tone(f0, f1, dur, { type = 'sine', vol = 0.16, delay = 0 } = {}) {
      if (!this.ctx || isMuted()) return;
      try {
        const c = this.ctx, t0 = c.currentTime + delay;
        const o = c.createOscillator(), g = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(Math.max(20, f0), t0);
        if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(this.master);
        o.start(t0); o.stop(t0 + dur + 0.04);
      } catch (e) { /* 무시 */ }
    },
    noise(dur, { type = 'bandpass', f0 = 1000, f1 = f0, q = 1, vol = 0.16, delay = 0 } = {}) {
      if (!this.ctx || isMuted() || !this.noiseBuf) return;
      try {
        const c = this.ctx, t0 = c.currentTime + delay;
        const s = c.createBufferSource(); s.buffer = this.noiseBuf;
        const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
        f.frequency.setValueAtTime(f0, t0);
        if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.02, dur * 0.3));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        s.connect(f); f.connect(g); g.connect(this.master);
        s.start(t0); s.stop(t0 + dur + 0.03);
      } catch (e) { /* 무시 */ }
    },
    thump(combo = 1) { this.tone(150 + Math.min(combo, 10) * 11, 62, 0.13, { type: 'sine', vol: 0.26 }); this.noise(0.05, { type: 'lowpass', f0: 520, q: 0.7, vol: 0.10 }); },
    pop() { this.tone(560, 1020, 0.09, { type: 'triangle', vol: 0.14 }); this.noise(0.04, { type: 'bandpass', f0: 2600, q: 1.2, vol: 0.08 }); },
    chime() { this.tone(880, 880, 0.20, { type: 'sine', vol: 0.055 }); this.tone(1320, 1320, 0.26, { type: 'sine', vol: 0.04, delay: 0.06 }); },
    chimeSoft() { this.tone(659, 659, 0.45, { type: 'sine', vol: 0.05 }); this.tone(988, 988, 0.55, { type: 'sine', vol: 0.04, delay: 0.16 }); },
    hiss() { this.noise(0.42, { type: 'highpass', f0: 2000, q: 0.8, vol: 0.20 }); this.voice('hiss', 1.0, 0.9); },
    slurp() { this.noise(0.15, { type: 'bandpass', f0: 650, f1: 1500, q: 2.4, vol: 0.09 }); this.tone(300, 520, 0.13, { type: 'sine', vol: 0.035 }); },
    yawn() { this.tone(380, 220, 0.65, { type: 'sine', vol: 0.045 }); },
    tick() { this.tone(1250, 900, 0.045, { type: 'triangle', vol: 0.045 }); },
  };

  /* ------------------------------------------------------------ state */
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
    lastLine: {},
    sayAt: {},
    zone: null,
    evt: '—',
    wakeCount: 0,
    strokeCount: 0,
    kissCount: 0,
    hintShown: false,
  };
  state.mood = Number.isFinite(Number(deps.getMood && deps.getMood())) ? clamp(Number(deps.getMood()), 0, 100) : 62;
  state.trust = Number.isFinite(Number(deps.getTrust && deps.getTrust())) ? clamp(Number(deps.getTrust()), 0, 100) : 34;
  state.nextIdle = NOW() + rand(3200, 5200);
  state.nextBlink = NOW() + rand(1600, 3200);

  // 고양이 물리(스프링) + 포즈 — 좌표는 무대 월드(390 × worldH)
  const cat = {
    dx: 0, vx: 0, targetDx: 0,
    sx: 1, sy: 1, vsx: 0, vsy: 0,
    rot: 0, vrot: 0,
    bob: 0, vbob: 0, bobTarget: 0, extraY: 0,
    pose: 'awake', prevPose: 'awake', poseUntil: 0,
    flopT: 0, flopDur: 0.95,
  };

  function baseX() { return stage && stage.cat ? stage.cat.x : 195; }
  function baseY() { return stage && stage.cat ? stage.cat.y : 590; }
  function catX() { return baseX() + cat.dx; }
  function catY() { return baseY(); }
  function catTop() { return catY() - catBox().h; }

  // 현재 그려지는 품종 스프라이트의 박스(월드 좌표) — 부위 판정·이펙트 기준
  function catBox() {
    const cut = POSE_CUT_V47[cat.pose] || 'happy';
    const b = stage && typeof stage.getDrawnCatBox === 'function' ? stage.getDrawnCatBox(cut) : null;
    if (b && b.w > 0) return { x: b.x + cat.dx, y: b.y, w: b.w, h: b.h };
    return { x: baseX() + cat.dx, y: baseY(), w: 170, h: 150 };
  }

  function zoneAt(lx, ly) {
    const b = catBox();
    const u = (lx - b.x) / b.w;
    const v = (b.y - ly) / b.h;
    if (v < -0.10 || v > 1.08 || Math.abs(u) > 0.58) return null;
    const au = Math.abs(u);
    const ex = u / 0.20, ey = (v - 0.30) / 0.085;
    if (ex * ex + ey * ey <= 1) return 'eyes';
    if (v < 0.42 && au < 0.36) {
      if (v >= 0.32 && au < 0.25) return 'chin';
      return 'head';
    }
    if (v >= 0.87 && au < 0.30) return 'paw';
    if (v >= 0.64 && au >= 0.22) return 'butt';
    if (au >= 0.30) return 'back';
    if (au < 0.22 && v >= 0.42) return 'belly';
    return 'back';
  }

  function nearEyes(lx, ly) {
    const b = catBox();
    const u = (lx - b.x) / b.w;
    const v = (b.y - ly) / b.h;
    return Math.abs(u) <= 0.26 && Math.abs(v - 0.30) <= 0.11;
  }

  function zoneCenter(name) {
    const b = catBox();
    const p = {
      eyes: [0, 0.30], head: [0, 0.14], chin: [0, 0.37], back: [0.36, 0.52],
      butt: [0.36, 0.78], belly: [0, 0.60], paw: [0, 0.93],
    }[name] || [0, 0.5];
    return { x: b.x + p[0] * b.w, y: b.y - p[1] * b.h };
  }

  /* ------------------------------------------------------------ lines & say */
  function pickLine(key) {
    const arr = LINES[key];
    if (!arr || !arr.length) return key;
    if (arr.length === 1) return arr[0];
    let v = arr[(Math.random() * arr.length) | 0];
    if (v === state.lastLine[key]) v = arr[(arr.indexOf(v) + 1) % arr.length];
    state.lastLine[key] = v;
    return v;
  }
  function sayLine(key, { text = null, dur = 2200, force = false, gap = null } = {}) {
    const t = NOW();
    const minGap = gap != null ? gap : dur * 0.7;
    if (!force && state.sayAt[key] && t - state.sayAt[key] < minGap) return;
    state.sayAt[key] = t;
    const msg = text != null ? text : pickLine(key);
    say(msg);
  }

  /* ------------------------------------------------------------ pose */
  function setPose(key, holdMs = 0) {
    if (cat.pose === key) { if (holdMs) cat.poseUntil = NOW() + holdMs; return; }
    cat.prevPose = cat.pose;
    cat.pose = key;
    cat.poseUntil = holdMs ? NOW() + holdMs : 0;
  }
  function resetPose() {
    const r = state.dozing ? 'happy' : 'awake';
    if (cat.pose !== r) { cat.prevPose = cat.pose; cat.pose = r; }
    cat.poseUntil = 0;
  }
  function updatePose(t) {
    if (cat.poseUntil && t >= cat.poseUntil) {
      cat.poseUntil = 0;
      const r = state.dozing ? 'happy' : 'awake';
      if (cat.pose !== r) { cat.prevPose = cat.pose; cat.pose = r; }
    }
  }

  /* ------------------------------------------------------------ physics impulses */
  function kickSquash(sx, sy) { cat.sx = sx; cat.sy = sy; cat.vsx = 0; cat.vsy = 0; }
  function kickRot(v) { cat.vrot += v; }
  function kickX(v) { cat.vx += v; }
  function kickBob(v) { cat.vbob += v; }

  /* ------------------------------------------------------------ particles */
  const parts = [];
  function addP(p) { if (parts.length > 300) parts.splice(0, 40); parts.push(p); }
  function pickColor(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function emitHearts(n = 1, x = catX(), y = catTop() + 20, spread = 46) {
    for (let i = 0; i < n; i += 1) {
      addP({ type: 'heart', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-22, 14),
        vx: rand(-16, 16), vy: rand(-62, -34), g: -8, life: 0, max: rand(1.1, 1.7), size: rand(9, 15), rot: rand(-0.3, 0.3), vr: rand(-0.5, 0.5), color: pickColor(['#ee8f9c', '#f3a7b1', '#e97c8c']) });
    }
  }
  function emitNotes(n = 1, x = catX(), y = catTop() + 20, spread = 50) {
    for (let i = 0; i < n; i += 1) {
      addP({ type: 'note', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-20, 10),
        vx: rand(-20, 20), vy: rand(-58, -30), g: -4, life: 0, max: rand(1.0, 1.5), size: rand(10, 14), rot: rand(-0.25, 0.25), vr: rand(-0.4, 0.4), color: pickColor(['#c68a45', '#b8763a', '#d19a55']) });
    }
  }
  function emitSparks(n = 1, x = catX(), y = catTop() + 20, spread = 40) {
    for (let i = 0; i < n; i += 1) {
      addP({ type: 'spark', x: x + rand(-spread * 0.5, spread * 0.5), y: y + rand(-20, 12),
        vx: rand(-24, 24), vy: rand(-46, -18), g: 0, life: 0, max: rand(0.55, 0.95), size: rand(5, 10), rot: rand(0, TAU), vr: rand(-2, 2), color: pickColor(['#f6cf7a', '#f3b95e', '#ffe2a0']) });
    }
  }
  function emitDust(n = 3, x = catX(), y = catY() - 20) {
    for (let i = 0; i < n; i += 1) {
      addP({ type: 'dust', x: x + rand(-14, 14), y: y + rand(-8, 6), vx: rand(-34, 34), vy: rand(-26, -6), g: 0, life: 0, max: rand(0.35, 0.6), size: rand(6, 12), color: '#f5e6cc' });
    }
  }
  function emitText(text, x, y, color = '#7a4a1c', size = 21) {
    addP({ type: 'text', text, x, y, vx: 0, vy: -36, g: 0, life: 0, max: 0.9, size, color, rot: rand(-0.08, 0.08) });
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
  const ZONE_TRAIL = { head: '#f6b9a6', chin: '#f7c9a8', back: '#f5c1a0', belly: '#f3b3a3', butt: '#f2b7a5', paw: '#f7d2b6', eyes: '#f6c2aa' };

  /* ------------------------------------------------------------ pointer */
  const ptr = {
    down: false, x: 0, y: 0, downX: 0, downY: 0, moved: 0,
    mode: 'idle', zone: null, holdCand: false, holdT: 0, lock: false,
    tapHandled: false, bellyDone: false,
    acc: { head: 0, chin: 0, back: 0, belly: 0, butt: 0, paw: 0 },
    emitAcc: { heart: 0, note: 0, spark: 0, trail: 0, pat: 0 },
    patCombo: 0, lastPatT: 0, lastHapticT: 0,
  };
  function resetBooking() {
    ptr.acc = { head: 0, chin: 0, back: 0, belly: 0, butt: 0, paw: 0 };
    ptr.emitAcc = { heart: 0, note: 0, spark: 0, trail: 0, pat: 0 };
  }

  /* ------------------------------------------------------------ mood / trust */
  function purrAdd(v) { state.purrLevel = clamp(state.purrLevel + v, 0, 1); }
  function moodAdd(v) {
    state.mood = clamp(state.mood + v, 0, 100);
    try { deps.setMood && deps.setMood(state.mood); } catch (e) { /* 무시 */ }
  }
  function trustAdd(v) {
    const before = state.trust;
    state.trust = clamp(state.trust + v, 0, 100);
    const got = state.trust - before;
    try { deps.setTrust && deps.setTrust(state.trust); } catch (e) { /* 무시 */ }
    if (got > 0) { try { deps.onTrustGain && deps.onTrustGain(got); } catch (e) { /* 무시 */ } }
  }
  function careTick(kind) { try { deps.onCareTick && deps.onCareTick(kind); } catch (e) { /* 무시 */ } }

  function wakeIfDozing() {
    state.idleT = 0;
    if (state.dozing) {
      state.dozing = false;
      state.wakeCount += 1;
      setPose('awake');
      kickSquash(1.03, 0.96);
      sayLine('wake', { force: false });
      AudioKit.voice('meow', 1.12, 0.55);
    }
  }

  /* ------------------------------------------------------------ 손길 */
  function onHandDown(p, zoneOverride) {
    ptr.zone = zoneOverride || zoneAt(p.x, p.y);
    state.zone = ptr.zone;
    ptr.mode = 'press';
    ptr.lock = false;
    ptr.tapHandled = false;
    ptr.bellyDone = false;
    resetBooking();
    ptr.holdCand = ptr.zone === 'eyes' || (ptr.zone === 'head' && nearEyes(p.x, p.y));
    ptr.holdT = 0;
    addP({ type: 'ripple', x: p.x, y: p.y, vx: 0, vy: 0, g: 0, life: 0, max: 0.45, size: 8, color: '#fff6e4' });
    if (ptr.zone) { kickSquash(0.992, 0.984); purrAdd(0.03); }
    if (ptr.zone === 'butt') {
      ptr.tapHandled = true;
      patOnce(p.x, p.y);
    } else if (ptr.zone === 'belly' && !bellySafe()) {
      ptr.bellyDone = true;
      ptr.lock = true;
      bellyHiss(p.x, p.y);
    }
  }

  function onHandMove(p, dx, dy, dist) {
    if (ptr.lock) return;
    if (ptr.holdCand && Math.hypot(p.x - ptr.downX, p.y - ptr.downY) > 14) ptr.holdCand = false;
    if (ptr.mode === 'press' && ptr.moved > 10) ptr.mode = 'stroke';
    if (ptr.mode !== 'stroke') return;

    const z = zoneAt(p.x, p.y);
    const zone = z === 'eyes' ? 'head' : z;
    state.zone = z;
    if (!zone) return;

    ptr.acc[zone] = (ptr.acc[zone] || 0) + dist;
    const t = NOW();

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
        if (dist > 4) cat.vrot += (dx > 0 ? 1 : -1) * 0.10;
        if (t - ptr.lastHapticT > 140) { ptr.lastHapticT = t; haptic(6); }
        sayLine('head', { dur: 2200, gap: 1500 });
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
        if (ptr.emitAcc.note >= 22) {
          ptr.emitAcc.note = 0;
          emitNotes(1, p.x, p.y - 10, 22);
          if (Math.random() < 0.4) emitSparks(1, p.x, p.y - 10, 18);
        }
        if (t - ptr.lastHapticT > 140) { ptr.lastHapticT = t; haptic(6); }
        sayLine('chin', { dur: 2200, gap: 1500 });
        state.evt = '턱 밑 쓰다듬기';
        break;
      }
      case 'back': {
        if (state.satisfiedUntil > t) setPose('brush', 420);
        else setPose('happy', 420);
        purrAdd(dist * 0.0020);
        moodAdd(dist * 0.017);
        trustAdd(dist * 0.0040);
        cat.vrot += clamp(dx * 0.014, -0.5, 0.5);
        cat.vsx += clamp(dy * 0.05, -0.8, 0.8);
        ptr.emitAcc.heart += dist;
        if (ptr.emitAcc.heart >= 28) {
          ptr.emitAcc.heart = 0;
          emitHearts(1, p.x, p.y - 10, 20);
          if (Math.random() < 0.35) emitNotes(1, p.x, p.y - 8, 18);
        }
        if (t - ptr.lastHapticT > 160) { ptr.lastHapticT = t; haptic(5); }
        sayLine('back', { dur: 2200, gap: 1500 });
        state.evt = '등 쓰다듬기';
        if (ptr.acc.back >= 250) {
          ptr.acc.back = 0;
          backSatisfied(p.x, p.y);
        }
        break;
      }
      case 'belly': {
        if (ptr.bellyDone) break;
        ptr.bellyDone = true;
        if (bellySafe()) bellyLove(p.x, p.y);
        else bellyHiss(p.x, p.y);
        break;
      }
      case 'butt': {
        ptr.emitAcc.pat += dist;
        if (ptr.emitAcc.pat >= 24) {
          ptr.emitAcc.pat = 0;
          patOnce(p.x, p.y, true);
        }
        break;
      }
      case 'paw': {
        cat.vrot += (dx > 0 ? 1 : -1) * 0.06;
        trustAdd(dist * 0.001);
        sayLine('paw', { dur: 1800, gap: 1600 });
        ptr.emitAcc.spark += dist;
        if (ptr.emitAcc.spark >= 20) { ptr.emitAcc.spark = 0; emitSparks(1, p.x, p.y - 8, 14); }
        state.evt = '발끝 만지기';
        break;
      }
      default: break;
    }
  }

  function onHandUp(p) {
    if (ptr.mode === 'press' && !ptr.tapHandled && !ptr.lock) tapZone(ptr.zone, p.x, p.y);
    if (ptr.mode === 'stroke') state.strokeCount += 1;
    cat.bobTarget = 0;
  }

  function tapZone(zone, x, y) {
    if (!zone) return;
    state.zone = zone;
    careTick('tap');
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
        emitHearts(zone === 'eyes' ? 3 : 2, x, y - 8, 30);
        if (Math.random() < 0.45) emitNotes(1, x, y - 8, 26);
        haptic(8);
        if (Math.random() < 0.5) AudioKit.voice('purr', rand(0.95, 1.15), 0.5);
        sayLine('head', { dur: 2000, gap: 900 });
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
        emitNotes(2, x, y - 8, 32);
        emitSparks(2, x, y - 10, 28);
        haptic(8);
        if (Math.random() < 0.55) AudioKit.voice('kitten_mew', rand(0.9, 1.1), 0.55);
        sayLine('chin', { dur: 2000, gap: 900 });
        state.evt = '턱 톡톡';
        break;
      }
      case 'back': {
        setPose('happy', 800);
        kickSquash(1.02, 0.975);
        purrAdd(0.09);
        moodAdd(0.8);
        trustAdd(0.35);
        emitHearts(1, x, y - 8, 26);
        haptic(6);
        sayLine('back', { dur: 2000, gap: 1000 });
        state.evt = '등 톡톡';
        break;
      }
      case 'belly': {
        if (!ptr.bellyDone) { ptr.bellyDone = true; if (bellySafe()) bellyLove(x, y); else bellyHiss(x, y); }
        break;
      }
      case 'paw': {
        kickRot(rand(-0.8, 0.8));
        kickSquash(1.015, 0.985);
        trustAdd(0.25);
        emitSparks(1, x, y - 6, 14);
        sayLine('paw', { dur: 1800, gap: 1200, force: true });
        haptic(4);
        state.evt = '발끝 톡';
        break;
      }
      case 'butt': {
        // pointerdown에서 이미 처리됨
        break;
      }
      default: break;
    }
  }

  function patOnce(x, y, fromDrag = false) {
    const t = NOW();
    if (t < state.patLockUntil) return;
    const dt = t - (ptr.lastPatT || 0);
    if (dt < 70) return;
    ptr.patCombo = dt < 420 ? ptr.patCombo + 1 : 1;
    ptr.lastPatT = t;
    const c = ptr.patCombo;

    cat.sx = 1.10; cat.sy = 0.84; cat.vsx = 0; cat.vsy = 0;
    cat.vrot += (c % 2 ? 1 : -1) * (fromDrag ? 0.22 : 0.5);
    cat.vbob += 6;
    purrAdd(0.045);
    moodAdd(0.5 + Math.min(c, 12) * 0.05);
    trustAdd(0.2);

    const dir = x < catX() ? -1 : 1;
    emitDust(3, x, y + 4);
    if (c === 1) emitText('톡!', x + dir * 20, y - 40, '#8a5a28', 19);
    else if (c === 5) emitText('냥냥!', x + dir * 26, y - 104, '#c0563a', 24);
    AudioKit.thump(c);
    haptic(10);
    state.evt = `궁디팡팡 x${c}`;

    if (c >= 10 || (c >= 6 && dt < 105)) {
      buttOverdo(x, y);
      return;
    }
    if (c >= 2) emitText(`궁디팡팡 ×${c}`, catX(), catTop() - 14, '#b4573c', 17);
    sayLine('butt', { dur: 1100, gap: 420, force: c <= 2 });
  }

  function buttOverdo(x, y) {
    state.pendingSulkAt = 0;
    state.patLockUntil = NOW() + 1700;
    setPose('sulk', 1700);
    moodAdd(-4.5);
    trustAdd(-1.2);
    state.purrLevel *= 0.3;
    kickSquash(0.95, 1.04);
    kickX((x < catX() ? 1 : -1) * 50);
    sayLine('buttOver', { dur: 1900, force: true });
    AudioKit.voice('grumble', 1.0, 0.8);
    ptr.patCombo = 0;
    emitText('…흥', catX() + 60, catTop() + 40, '#7a5a3a', 17);
    state.evt = '궁디 과함 → 삐침';
  }

  function bellySafe() { return state.trust >= 55 && state.mood >= 40; }

  function bellyHiss(x, y) {
    const t = NOW();
    if (t < state.bellyLockUntil) return;
    state.bellyLockUntil = t + 950;
    state.hissCount += 1;
    setPose('angry', 900);
    moodAdd(-5);
    trustAdd(-3);
    state.purrLevel = 0;
    state.satisfiedUntil = 0;
    state.shake = 0.85;
    const dir = x < catX() ? 1 : -1;
    kickX(dir * 150);
    kickSquash(1.05, 0.95);
    kickBob(-26);
    emitSwipe(catX() - dir * 34, catY() - 100, dir);
    emitText('하악!', catX(), catTop() - 24, '#b23f2a', 26);
    emitDust(5, catX(), catY() - 24);
    sayLine('bellyDanger', { dur: 1900, force: true });
    AudioKit.hiss();
    haptic([14, 40, 14]);
    state.pendingSulkAt = t + 880;
    state.pendingSulkDur = 1500;
    state.evt = '배 터치 → 하악!';
  }

  function bellyLove(x, y) {
    state.bellyLoveCount += 1;
    setPose('happy', 1700);
    state.satisfiedUntil = NOW() + 5200;
    moodAdd(4);
    trustAdd(2);
    purrAdd(0.42);
    cat.flopT = 0.0001;
    kickSquash(1.04, 0.96);
    emitHearts(8, catX(), catTop() + 40, 80);
    emitSparks(5, catX(), catTop() + 40, 70);
    emitNotes(2, catX(), catTop() + 20, 60);
    sayLine('bellySafe', { dur: 2200, force: true });
    AudioKit.chime();
    AudioKit.voice('purr', 1.08, 0.75);
    haptic([6, 24, 8]);
    careTick('love');
    state.evt = '배 터치 → 발라당 애교!';
  }

  function backSatisfied(x, y) {
    state.satisfiedUntil = NOW() + 5200;
    setPose('brush', 1600);
    state.purrLevel = 1;
    moodAdd(5);
    trustAdd(3.2);
    kickSquash(0.96, 1.05);
    kickBob(-14);
    emitHearts(7, x, y - 12, 60);
    emitSparks(5, x, y - 10, 50);
    emitNotes(2, x, y - 16, 40);
    sayLine('backSatisfied', { dur: 2300, force: true });
    AudioKit.chime();
    AudioKit.voice('purr', 1.0, 0.8);
    haptic([8, 26, 8]);
    careTick('satisfied');
    state.evt = '등 만족 → 골골송 최대!';
  }

  /* ------------------------------------------------------------ 눈키스 */
  function eyeKiss() {
    state.kissT = 0.0001;
    state.kissDone = false;
    state.kissCount += 1;
    state.pendingSulkAt = 0;
    state.satisfiedUntil = Math.max(state.satisfiedUntil, NOW() + 2500);
    state.dozing = false;
    setPose('awake');
    sayLine('eyes', { dur: 1700, force: true });
    AudioKit.chimeSoft();
    haptic(8);
    const b = catBox();
    emitSparks(2, b.x, b.y - b.h * 0.30, 22);
    state.evt = '눈키스 시작';
  }

  function updateKiss(dt) {
    if (state.kissT <= 0) return;
    state.kissT += dt;
    const t = state.kissT;
    let b = 0;
    if (t < 0.18) b = 0;
    else if (t < 0.80) b = (t - 0.18) / 0.62;
    else if (t < 1.30) b = 1;
    else if (t < 2.05) b = 1 - (t - 1.30) / 0.75;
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
        const bb = catBox();
        emitHearts(5, bb.x, bb.y - bb.h * 0.34, 54);
        emitSparks(4, bb.x, bb.y - bb.h * 0.34, 40);
        sayLine('eyesDone', { dur: 2400, force: true });
        AudioKit.chime();
        haptic([6, 20, 6]);
        careTick('kiss');
        state.evt = '눈키스 성공 (+친밀 5)';
      }
    }
  }

  /* ------------------------------------------------------------ 도구: 낚싯대 */
  const wand = {
    active: false, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, speed: 0,
    stillT: 0, activeT: 0, cooldownUntil: 0, fade: 0, rot: 0,
    pounce: null, lastFarSay: 0, lastChatter: 0, nextMeow: 0, combo: 0, lastHitAt: 0,
    careApplied: false,
  };
  function wandStart(p) {
    wand.active = true;
    wand.x = p.x; wand.y = p.y; wand.px = p.x; wand.py = p.y;
    wand.vx = 0; wand.vy = 0; wand.speed = 0; wand.stillT = 0; wand.activeT = 0; wand.fade = 1;
    clampWandPos();
  }
  function clampWandPos() {
    wand.x = clamp(wand.x, 26, 390 - 26);
    wand.y = clamp(wand.y, 96, catY() - 40);
  }
  function wandUpdate(dt, t) {
    if (state.tool !== 'wand') { wand.pounce = null; return; }
    if (wand.pounce) {
      const po = wand.pounce;
      po.t += dt;
      const u = clamp(po.t / po.dur, 0, 1);
      cat.dx = lerp(po.x0, po.x1, easeOut(u)) - baseX();
      cat.extraY = -84 * Math.sin(Math.PI * u);
      if (u >= 1) {
        wand.pounce = null;
        cat.extraY = 0;
        cat.dx = po.x1 - baseX();
        cat.vx = 0;
        kickSquash(1.06, 0.90);
        emitDust(5, catX(), catY() - 12);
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
        sayLine('wand', { dur: 1500, force: wand.combo >= 2, gap: 600 });
        if (wand.combo >= 2) emitText(`사냥 성공 ×${wand.combo}`, catX(), catTop() - 14, '#b4573c', 17);
        state.evt = `낚싯대 덮치기 성공 x${wand.combo}`;
        setPose(chained ? 'proud' : 'happy', 620);
        // 기존 아지트 놀이(play_toy 돌봄) 1회 연결 — 도구를 고른 뒤 첫 덮치기에만
        if (!wand.careApplied) {
          wand.careApplied = true;
          let res = null;
          try { res = deps.requestPlayToy ? deps.requestPlayToy() : null; } catch (e) { res = null; }
          if (res && !res.ok && res.message) say(res.message);
          else if (res && res.ok && res.message) say(res.message);
        }
      }
      return;
    }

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

    if (wand.active) cat.targetDx = clamp(wand.x - baseX(), -56, 56);
    else cat.targetDx = 0;

    if (t < wand.cooldownUntil) return;
    if (t < (state.bellyLockUntil || 0)) return;
    const focusX = catX(), focusY = catY() - 150;
    const dist = Math.hypot(wand.x - focusX, wand.y - focusY);

    if (wand.active) {
      if (dist < 130) {
        if (wand.stillT >= 0.30) {
          const x1 = clamp(wand.x - (wand.x < catX() ? -10 : 10), baseX() - 76, baseX() + 76);
          wand.pounce = { t: 0, dur: 0.46, x0: catX(), x1 };
          cat.extraY = 0;
          setPose('jump');
          emitDust(3, catX(), catY() - 10);
          AudioKit.voice('chatter', rand(0.95, 1.15), 0.55);
          haptic(6);
          state.evt = '낚싯대 → 폴짝 덮치기!';
          return;
        }
        setPose('hunt');
        cat.vrot += Math.sin(t * 0.03) * 0.02;
      } else {
        setPose('curious');
        if (wand.speed > 520 && t - wand.lastChatter > 900) {
          wand.lastChatter = t;
          AudioKit.voice('chatter', rand(1.05, 1.25), 0.45);
        }
        if (t > wand.nextMeow && dist > 170) {
          wand.nextMeow = t + rand(2200, 3400);
          sayLine('wandFar', { dur: 1700, gap: 1500 });
          AudioKit.voice('meow', rand(0.95, 1.1), 0.45);
        }
      }
    } else {
      if (['hunt', 'curious', 'hungry', 'proud'].includes(cat.pose) && !cat.poseUntil) resetPose();
      wand.combo = 0;
    }
  }

  /* ------------------------------------------------------------ 도구: 츄르 */
  const churu = {
    active: false, x: 0, y: 0, fade: 0, t: 0, lickT: 0, licking: false,
    bites: 0, satisfied: false, empty: false, blocked: false, jig: 0, nextFar: 0, nextSay: 0, sway: 0, lastEndAt: 0,
  };
  function churuStart(p) {
    churu.active = true;
    churu.x = clamp(p.x, 22, 390 - 22);
    churu.y = clamp(p.y, 110, catY() - 40);
    churu.fade = 1; churu.t = 0;
    // v4.8.2 (S-1) — 새 터치는 새 시도: 이전 실패로 blocked 가 남아 재시도가 조용히 막히지 않게 되돌린다
    churu.blocked = false;
    if (churu.empty) {
      churu.bites = 0; churu.satisfied = false; churu.empty = false; churu.lickT = 0; churu.feedRequested = false;
    }
    churu.licking = false;
  }
  function churuMove(p) {
    churu.x = clamp(p.x, 22, 390 - 22);
    churu.y = clamp(p.y, 110, catY() - 40);
  }
  function churuEnd() {
    churu.active = false;
    churu.licking = false;
    churu.lastEndAt = NOW();
  }
  function churuUpdate(dt, t) {
    if (state.tool !== 'churu') return;
    if (churu.active) {
      churu.t += dt;
      churu.fade = Math.min(1, churu.fade + dt * 6);
      cat.targetDx = clamp(churu.x - 6 - baseX(), -56, 56);
    } else {
      churu.fade = Math.max(0, churu.fade - dt * 3.2);
      churu.licking = false;
      cat.targetDx = 0;
      if (['curious', 'proud'].includes(cat.pose) && !cat.poseUntil) resetPose();
    }
    if (churu.jig > 0) churu.jig = Math.max(0, churu.jig - dt * 5);
    churu.sway = Math.sin(t * 0.004) * 0.045;
    if (!churu.active) return;
    if (t < (state.bellyLockUntil || 0)) return;

    const mouthX = catX() + 2, mouthY = catY() - catBox().h * 0.42;
    const dist = Math.hypot(churu.x - mouthX, churu.y - mouthY);
    const wasLicking = churu.licking;
    churu.licking = dist < 52 && !churu.empty && !churu.blocked;

    if (churu.licking) {
      if (!wasLicking) {
        churu.lickT = 0.28;
        setPose('happy');
        state.evt = '츄르 핥기 시작';
      }
      // 한 통(1개) 시작 — 기존 돌봄 `churu` 경로(주간 한도·재고 소진·부족 시 엽전 직접 구매 = totalSpent 원장)
      if (churu.bites === 0 && !churu.feedRequested) {
        let res = null;
        try { res = deps.requestChuruFeed ? deps.requestChuruFeed() : null; } catch (e) { res = null; }
        if (res && res.ok) {
          churu.feedRequested = true;
          churu.blocked = false;
          if (res.bought) {
            say(`🍥 츄르 1개 샀어요 (−${res.price}🪙) — 달콤한 냄새!`);
          } else if (res.message) {
            say(res.message);
          }
          // v4.8.2 (S-1) — 먹인 뒤 재고가 1개 줄므로 구매 여부와 무관하게 도구 라벨(🍥 츄르 ×N)을 동기화
          try { deps.onStockChange && deps.onStockChange(); } catch (e) { /* 무시 */ }
        } else {
          churu.blocked = true;
          churu.licking = false;
          if (res && res.message) say(res.message);
          return;
        }
      }
      churu.lickT += dt;
      if (churu.lickT >= 0.42) {
        churu.lickT = 0;
        churu.bites += 1;
        churu.jig = 1;
        purrAdd(0.10);
        moodAdd(1.6);
        trustAdd(0.8);
        AudioKit.slurp();
        haptic(5);
        emitSparks(2, churu.x + 4, churu.y + 4, 18);
        kickSquash(1.015, 0.985);
        sayLine('churu', { dur: 1400, gap: 800, force: churu.bites <= 2 });
        state.evt = `츄르 냠냠 (${churu.bites}번)`;
        if (churu.bites >= 6 && !churu.satisfied) {
          churu.satisfied = true;
          state.satisfiedUntil = t + 4500;
          moodAdd(4);
          trustAdd(3);
          purrAdd(0.25);
          emitHearts(6, catX(), catTop() + 16, 56);
          sayLine('churuFull', { dur: 2100, force: true });
          AudioKit.chime();
          AudioKit.voice('purr', 1.05, 0.75);
          setPose('proud', 1300);
          state.evt = '츄르 만족! (+기분·친밀)';
          careTick('churu');
        } else if (churu.bites >= 9 && !churu.empty) {
          churu.empty = true;
          churu.licking = false;
          churu.feedRequested = false;
          setPose('proud', 1500);
          sayLine('churuFull', { dur: 2100, force: true, text: '다 먹고 만족스러운 듯 입맛을 다신다.' });
          AudioKit.chime();
          state.evt = '츄르 다 먹음';
          churu.active = false;
          try { deps.onStockChange && deps.onStockChange(); } catch (e) { /* 무시 */ }
        }
      }
    } else {
      if (wasLicking) resetPose();
      if (!churu.satisfied || !cat.poseUntil) {
        if (dist > 70) setPose('curious'); else if (cat.pose === 'happy' && !cat.poseUntil) setPose('awake');
      }
      if (dist > 95 && t > churu.nextFar && !churu.blocked) {
        churu.nextFar = t + rand(1700, 2600);
        sayLine('churuFar', { dur: 1700, gap: 1400 });
        AudioKit.voice('meow', rand(1.0, 1.12), 0.45);
      }
    }
  }

  /* ------------------------------------------------------------ 휴지(대기) 행동 */
  const IDLE_ACTS = ['blink', 'sway', 'tilt', 'stretch', 'glance', 'yawn'];
  function updateIdle(dt, t) {
    if (ptr.down) { state.idleT = 0; return; }
    if (state.tool === 'wand' && wand.active) { state.idleT = 0; return; }
    if (state.tool === 'churu' && churu.active) { state.idleT = 0; return; }
    state.idleT += dt;

    if (!state.dozing && state.idleT > 22 && state.kissT <= 0) {
      state.dozing = true;
      setPose('happy');
      sayLine('doze', { dur: 2600, force: false });
      state.evt = '졸기 시작 (눈 감음)';
    }
    if (state.dozing) {
      if (Math.random() < dt * 1.25) emitZzz(catX() + 46, catTop() + 8);
      return;
    }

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

    if (t > state.nextIdle && !cat.poseUntil && cat.pose === 'awake') {
      state.nextIdle = t + rand(2600, 5600);
      const act = IDLE_ACTS[(Math.random() * IDLE_ACTS.length) | 0];
      switch (act) {
        case 'sway': cat.vrot += rand(-0.55, 0.55); break;
        case 'tilt': kickRot(rand(-1.1, 1.1)); setPose('curious', 900); break;
        case 'stretch': kickSquash(0.945, 1.055); kickBob(-12); break;
        case 'glance': setPose('curious', 1100); break;
        case 'yawn': setPose('sleepy', 1300); AudioKit.yawn(); sayLine('yawn', { dur: 1500, gap: 5000 }); break;
        default: break;
      }
      state.evt = '혼자 하기: ' + act;
    }
  }

  /* ------------------------------------------------------------ 도구 전환 */
  function setTool(name) {
    if (!AZIT_TOOL_NAMES.includes(name) || state.tool === name) return;
    if (ptr.down) onPointerUp(ptr.x, ptr.y);
    state.tool = name;
    wand.active = false; wand.pounce = null; wand.fade = 0; wand.combo = 0; wand.careApplied = false;
    churu.active = false; churu.licking = false; churu.fade = 0; churu.blocked = false;
    cat.targetDx = 0; cat.extraY = 0;
    state.dozing = false;
    resetPose();
    if (name === 'hand') sayLine('tipHand', { dur: 2600, force: true });
    else if (name === 'wand') sayLine('tipWand', { dur: 2600, force: true });
    else {
      sayLine('tipChuru', { dur: 2600, force: true });
      try { deps.onToolChange && deps.onToolChange(name); } catch (e) { /* 무시 */ }
    }
    state.evt = '도구: ' + name;
  }

  /* ------------------------------------------------------------ 공개 포인터 핸들러 (AzitStage 가 호출) */
  function onPointerDown(lx, ly) {
    AudioKit.unlock();
    state.idleT = 0;
    wakeIfDozing();
    if (state.tool === 'hand') {
      let z = zoneAt(lx, ly);
      if (!z) {
        // 스프라이트 박스 밖이라도 예전 고양이 터치 원(46*es) 안이면 교감으로 처리(기존 pet 반응과 중복 방지)
        const es = stage && (stage.catEntityScale || stage.entityScale || 1) || 1;
        const bx = baseX() + cat.dx;
        const ddx = lx - bx, ddy = ly - (baseY() - 30 * es);
        if (ddx * ddx + ddy * ddy <= (46 * es) * (46 * es)) z = ddy < 0 ? 'head' : 'back';
      }
      if (!z) return false; // 고양이 밖 — 기존 바닥 반응 유지
      ptr.down = true; ptr.x = lx; ptr.y = ly; ptr.downX = lx; ptr.downY = ly; ptr.moved = 0;
      onHandDown({ x: lx, y: ly }, z);
      return true;
    }
    ptr.down = true; ptr.x = lx; ptr.y = ly; ptr.downX = lx; ptr.downY = ly; ptr.moved = 0; ptr.mode = 'tool';
    if (state.tool === 'wand') wandStart({ x: lx, y: ly });
    else if (state.tool === 'churu') churuStart({ x: lx, y: ly });
    return true;
  }

  function onPointerMove(lx, ly) {
    if (!ptr.down) return;
    const dx = lx - ptr.x, dy = ly - ptr.y;
    const dist = Math.hypot(dx, dy);
    ptr.moved += dist; ptr.x = lx; ptr.y = ly;
    state.idleT = 0;
    if (state.tool === 'hand') onHandMove({ x: lx, y: ly }, dx, dy, dist);
    else if (state.tool === 'wand') { wand.x = lx; wand.y = ly; clampWandPos(); }
    else if (state.tool === 'churu') churuMove({ x: lx, y: ly });
  }

  function onPointerUp(lx, ly) {
    if (!ptr.down) return;
    ptr.x = lx; ptr.y = ly;
    if (state.tool === 'hand') onHandUp({ x: lx, y: ly });
    else if (state.tool === 'wand') wand.active = false;
    else if (state.tool === 'churu') churuEnd();
    ptr.down = false; ptr.mode = 'idle'; ptr.holdCand = false; ptr.lock = false;
    try { deps.onInteractEnd && deps.onInteractEnd(); } catch (e) { /* 무시 */ }
  }

  /* ------------------------------------------------------------ update */
  function update(dt) {
    const d = Math.min(dt, 0.05);
    const t = NOW();
    AudioKit.syncMuted();

    // 외부(돌봄 등)에서 바뀐 기분·친밀 동기화 (터치 중이 아닐 때)
    if (!ptr.down) {
      try {
        const gm = Number(deps.getMood && deps.getMood());
        if (Number.isFinite(gm)) state.mood = clamp(gm, 0, 100);
        const gt = Number(deps.getTrust && deps.getTrust());
        if (Number.isFinite(gt)) state.trust = clamp(gt, 0, 100);
      } catch (e) { /* 무시 */ }
    }

    // 스프링 물리
    const k = 320, c = 16;
    cat.vsx += (-k * (cat.sx - 1) - c * cat.vsx) * d; cat.sx += cat.vsx * d;
    const ky = 300, cy = 13;
    cat.vsy += (-ky * (cat.sy - 1) - cy * cat.vsy) * d; cat.sy += cat.vsy * d;
    cat.vrot += (-180 * cat.rot - 14 * cat.vrot) * d; cat.rot += cat.vrot * d;
    cat.vbob += (-260 * (cat.bob - cat.bobTarget) - 17 * cat.vbob) * d; cat.bob += cat.vbob * d;
    if (!wand.pounce) {
      cat.vx += (-110 * (cat.dx - cat.targetDx) - 14 * cat.vx) * d; cat.dx += cat.vx * d;
    }
    cat.sx = clamp(cat.sx, 0.7, 1.4); cat.sy = clamp(cat.sy, 0.7, 1.4);
    cat.rot = clamp(cat.rot, -0.9, 0.9);

    updatePose(t);
    if (cat.flopT > 0) { cat.flopT += d; if (cat.flopT >= cat.flopDur) cat.flopT = 0; }

    if (state.pendingSulkAt && t >= state.pendingSulkAt) {
      state.pendingSulkAt = 0;
      if (cat.pose !== 'sulk') {
        setPose('sulk', state.pendingSulkDur);
        emitText('흥…', catX(), catTop() - 10, '#7a5a3a', 20);
      }
    }

    updateKiss(d);

    // 골골송 감쇠
    if (state.purrLevel > 0) {
      state.purrLevel *= Math.exp(-d / 1.75);
      if (state.purrLevel < 0.008) state.purrLevel = 0;
    }
    AudioKit.setPurr(state.purrLevel);

    // 긴 터치(눈키스) 홀드
    if (ptr.down && state.tool === 'hand' && ptr.holdCand && !ptr.lock) {
      ptr.holdT += d;
      if (ptr.holdT >= HOLD_KISS) {
        ptr.holdCand = false;
        ptr.lock = true;
        ptr.mode = 'hold';
        ptr.tapHandled = true;
        eyeKiss();
      }
    }

    wandUpdate(d, t);
    churuUpdate(d, t);
    updateIdle(d, t);

    if (state.shake > 0) state.shake = Math.max(0, state.shake - d * 2.4);
    let glowT = 0;
    if (state.kissT > 0) {
      const kk = state.kissT;
      glowT = Math.max(glowT, kk > 0.18 && kk < 2.05 ? Math.sin(clamp((kk - 0.18) / 1.87, 0, 1) * Math.PI) * 0.9 : 0);
    }
    if (state.satisfiedUntil > t) glowT = Math.max(glowT, 0.55);
    state.glow = lerp(state.glow, glowT, 1 - Math.exp(-d * 8));

    // 파티클
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const p = parts[i];
      p.life += d;
      if (p.life >= p.max) { parts.splice(i, 1); continue; }
      p.x += p.vx * d; p.y += p.vy * d;
      p.vy += (p.g || 0) * d;
      if (p.vr) p.rot += p.vr * d;
      if (p.vx) p.vx *= Math.exp(-d * 1.2);
    }
  }

  /* ------------------------------------------------------------ drawState (AzitStage._drawCat 용) */
  function drawState() {
    const t = NOW();
    const pose = state.dozing && cat.pose === 'awake' ? 'happy' : cat.pose;
    const cut = POSE_CUT_V47[pose] || 'happy';
    const tx = POSE_TX[pose] || null;
    let sx = cat.sx * (tx ? tx.sx : 1);
    let sy = cat.sy * (tx ? tx.sy : 1);
    let rot = cat.rot + (tx ? tx.rot : 0);
    let dy = -(cat.bob * 0.9) + cat.extraY;
    let dx = 0;
    if (pose === 'curious') rot -= 0.05;
    if (cat.flopT > 0) {
      const u = clamp(cat.flopT / cat.flopDur, 0, 1);
      const s = Math.sin(Math.PI * u);
      const ss = Math.pow(s, 0.8);
      rot += -0.46 * ss;
      dx += 40 * ss;
      dy += -8 * s;
      sx *= 1 + 0.04 * s;
    }
    const tremor = state.purrLevel > 0.28 ? Math.sin(t * 0.085) * 0.0045 * state.purrLevel : 0;
    return {
      cut,
      dx,
      dy,
      sx: sx + tremor,
      sy: sy - tremor * 0.5,
      rot,
      blink: clamp(state.blink, 0, 1),
      glow: state.glow,
    };
  }

  /* ------------------------------------------------------------ drawOverlay (파티클·도구·홀드링·디버그) */
  function drawHeart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.36);
    ctx.bezierCurveTo(x - s * 0.12, y + s * 0.18, x - s * 0.58, y, x - s * 0.58, y - s * 0.30);
    ctx.bezierCurveTo(x - s * 0.58, y - s * 0.62, x - s * 0.12, y - s * 0.66, x, y - s * 0.34);
    ctx.bezierCurveTo(x + s * 0.12, y - s * 0.66, x + s * 0.58, y - s * 0.62, x + s * 0.58, y - s * 0.30);
    ctx.bezierCurveTo(x + s * 0.58, y, x + s * 0.12, y + s * 0.18, x, y + s * 0.36);
    ctx.closePath();
  }
  function drawOneParticle(ctx, p) {
    const u = p.life / p.max;
    const a = 1 - u;
    switch (p.type) {
      case 'heart': {
        ctx.save();
        ctx.globalAlpha = Math.min(1, a * 1.6);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        const s = p.size * (0.7 + 0.3 * Math.min(1, p.life * 5));
        ctx.fillStyle = p.color;
        drawHeart(ctx, 0, 0, s);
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
        for (let i = 0; i < 8; i += 1) {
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
        const kk = 0.4 + u * 0.85;
        for (let i = 0; i < 3; i += 1) {
          ctx.lineWidth = 5.5 - i * 1.1;
          ctx.beginPath();
          const ox = p.x + p.dir * (-26 + i * 20) * kk;
          ctx.moveTo(ox, p.y - 34 * kk);
          ctx.quadraticCurveTo(ox + p.dir * 26, p.y - 4 * kk, ox + p.dir * 10, p.y + 30 * kk);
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
        ctx.font = `800 ${p.size}px "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif`;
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
        ctx.font = `800 ${p.size + u * 5}px "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif`;
        ctx.fillStyle = p.color;
        ctx.fillText('z', 0, 0);
        ctx.restore();
        break;
      }
      default: break;
    }
  }

  function drawHoldRing(ctx) {
    if (!(ptr.down && state.tool === 'hand' && ptr.holdCand && !ptr.lock)) return;
    const u = clamp(ptr.holdT / HOLD_KISS, 0, 1);
    const c = zoneCenter('eyes');
    const rr = 34;
    ctx.save();
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,248,230,0.6)';
    ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,168,84,0.98)';
    ctx.beginPath(); ctx.arc(c.x, c.y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.stroke();
    ctx.restore();
  }

  const TOOL_IMG = {};
  function ensureToolImg(key, src) {
    if (TOOL_IMG[key]) return TOOL_IMG[key];
    if (TOOL_IMG[key + '__failed']) return null;
    const im = new Image();
    im.onload = () => { TOOL_IMG[key] = im; };
    im.onerror = () => { TOOL_IMG[key + '__failed'] = true; };
    im.src = src;
    return null;
  }

  function drawWandImg(ctx) {
    if (wand.fade <= 0.01) return;
    // 낚싯대 깃털: hideout_touch_proto 합격 에셋(기존 item_feather_rod 원본) 재사용
    const img = ensureToolImg('wand', 'assets/art/azit_props/touch_feather_rod.webp');
    if (!img || !img.naturalWidth) return;
    const w = 150, h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.globalAlpha = wand.fade;
    ctx.translate(wand.x, wand.y - 2);
    ctx.rotate(Math.PI + wand.rot);
    ctx.drawImage(img, -0.80 * w, -0.77 * h, w, h);
    ctx.restore();
    if (wand.active) {
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(NOW() * 0.01);
      ctx.fillStyle = '#fff1c2';
      ctx.beginPath(); ctx.arc(wand.x, wand.y, 5, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function drawChuruImg(ctx) {
    if (churu.fade <= 0.01) return;
    // 츄르: hideout_touch_proto 합격 에셋(기존 item_churu 원본) 재사용
    const img = ensureToolImg('churu', 'assets/art/azit_props/touch_churu.webp');
    if (!img || !img.naturalWidth) return;
    const h = 108, w = h * img.naturalWidth / img.naturalHeight;
    const jig = churu.jig > 0 ? Math.sin(churu.jig * 26) * 0.07 * churu.jig : 0;
    ctx.save();
    ctx.globalAlpha = churu.fade;
    ctx.translate(churu.x, churu.y);
    ctx.rotate(0.10 + churu.sway + jig);
    ctx.drawImage(img, -0.14 * w, -0.84 * h, w, h);
    ctx.restore();
  }

  function drawDebugZones(ctx) {
    if (!state.debug) return;
    const b = catBox();
    ctx.save();
    ctx.font = '700 11px "Noto Sans CJK KR", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const boxes = [
      ['head', 0, 0.22, 0.36, 0.20, '#3d7bd6'],
      ['eyes', 0, 0.30, 0.20, 0.10, '#d13f8c'],
      ['chin', 0, 0.37, 0.25, 0.06, '#2f9e6e'],
      ['back', -0.36, 0.55, 0.16, 0.30, '#b57b1d'],
      ['back', 0.36, 0.55, 0.16, 0.30, '#b57b1d'],
      ['belly', 0, 0.66, 0.22, 0.22, '#d1462f'],
      ['butt', -0.36, 0.78, 0.16, 0.14, '#7b4dc9'],
      ['butt', 0.36, 0.78, 0.16, 0.14, '#7b4dc9'],
      ['paw', 0, 0.93, 0.30, 0.08, '#2a8fa8'],
    ];
    for (const [key, u, v, rx, ry, color] of boxes) {
      ctx.beginPath();
      ctx.ellipse(b.x + u * b.w, b.y - v * b.h, rx * b.w, ry * b.h, 0, 0, TAU);
      ctx.fillStyle = color + '22'; ctx.fill();
      ctx.strokeStyle = color + 'cc'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(ZONE_KO[key], b.x + u * b.w, b.y - v * b.h);
    }
    ctx.restore();
  }

  function drawOverlay(ctx) {
    // 따뜻한 글로우 (눈키스·만족)
    if (state.glow > 0.01) {
      const g = ctx.createRadialGradient(catX(), catTop() + 40, 30, catX(), catTop() + 40, 230);
      g.addColorStop(0, `rgba(255,228,150,${(0.40 * state.glow).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(255,206,130,${(0.18 * state.glow).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.save();
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 390, stage.worldH || 844);
      ctx.restore();
    }
    drawDebugZones(ctx);
    drawHoldRing(ctx);
    drawWandImg(ctx);
    drawChuruImg(ctx);
    for (const p of parts) drawOneParticle(ctx, p);
  }

  /* ------------------------------------------------------------ QA/디버그 스냅샷 */
  function snapshot() {
    const b = catBox();
    return {
      ready: state.ready,
      tool: state.tool,
      debug: state.debug,
      pose: cat.pose,
      cut: POSE_CUT_V47[cat.pose] || 'happy',
      zone: state.zone,
      zoneKo: state.zone ? ZONE_KO[state.zone] : '',
      evt: state.evt,
      mood: Math.round(state.mood),
      trust: Math.round(state.trust),
      purr: +state.purrLevel.toFixed(3),
      bellySafe: bellySafe(),
      bellyLoveCount: state.bellyLoveCount,
      hissCount: state.hissCount,
      patCombo: ptr.patCombo,
      lastPatCombo: ptr.patCombo,
      strokeCount: state.strokeCount,
      kissT: +state.kissT.toFixed(2),
      kissCount: state.kissCount,
      blink: +state.blink.toFixed(2),
      dozing: state.dozing,
      wakeCount: state.wakeCount,
      wandActive: wand.active,
      wandCombo: wand.combo,
      churuBites: churu.bites,
      churuLicking: churu.licking,
      churuBlocked: churu.blocked,
      particles: parts.length,
      catBox: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) },
      catDx: Math.round(cat.dx),
      poseLabel: POSE_CUT_V47[cat.pose] || 'happy',
      audioState: AudioKit.ctx ? AudioKit.ctx.state : 'none',
      muted: isMuted(),
    };
  }

  function setMoodValue(v) {
    state.mood = clamp(Number(v) || 0, 0, 100);
    try { deps.setMood && deps.setMood(state.mood); } catch (e) { /* 무시 */ }
  }
  function setTrustValue(v) {
    state.trust = clamp(Number(v) || 0, 0, 100);
    try { deps.setTrust && deps.setTrust(state.trust); } catch (e) { /* 무시 */ }
  }
  function setIdle(sec) { state.idleT = Math.max(0, Number(sec) || 0); }
  function refreshStock() { try { deps.onStockChange && deps.onStockChange(); } catch (e) { /* 무시 */ } }

  function destroy() {
    try { if (AudioKit.ctx && AudioKit.ctx.close) AudioKit.ctx.close(); } catch (e) { /* 무시 */ }
    AudioKit.ctx = null;
    parts.length = 0;
    ptr.down = false;
  }

  state.ready = true;
  AudioKit._muted = isMuted();

  return {
    // AzitStage 훅
    onPointerDown,
    onPointerMove,
    onPointerUp,
    update,
    drawState,
    drawOverlay,
    // 도구·상태
    setTool,
    getTool: () => state.tool,
    setDebug(v) { state.debug = !!v; },
    snapshot,
    zoneAt,
    zoneCenter,
    // QA
    qa: {
      setMood: setMoodValue,
      setTrust: setTrustValue,
      setTool,
      setIdle,
      zoneCenter,
      zoneAt,
      refreshStock,
      snapshot,
      tapCat() { careTick('tap'); },
    },
    destroy,
  };
}

export default createAzitTouch;
