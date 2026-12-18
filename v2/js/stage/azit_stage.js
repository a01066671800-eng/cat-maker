// azit_stage.js — 다마고치형 실시간 아지트 무대 엔진 (대선(@daeseon9)님 비서 모듈 원문 기반 · 4차 업그레이드 복원본)
// azit_stage.js
// 〈길냥이 메이커〉 다마고치형 실시간 아지트 스테이지 엔진 (ES Module)
//
// 4차 업그레이드 (2026-12-18)
//  · 도형 고양이 → 수채화 품종 스프라이트(assets/sprites/{품종}_{컷}.webp) 렌더링
//    좌우 반전 · 걷기 바운스 · 숨쉬기 스케일 · 그림자 · 상태별 표정 자동 전환 · 먼지 톡톡
//  · 소품 5종·실내 배경을 한지 수채화 톤으로 다시 그림 (정적 배경은 오프스크린 캐시)
//  · 쓰다듬기 시 하트/별/골골송 음표 파티클, 손맛 진동(haptics) 피드백
// 외부 API(onAction·onTapCat·setMood·setStage·attachWeatherFX·triggerPropAction)는 그대로입니다.

const LOGICAL_W = 390;
const LOGICAL_H = 480;
const FLOOR_TOP_Y = 290;
const FLOOR_BOTTOM_Y = 445;
const SPRITE_DIR = 'assets/sprites/';
/** 창문 사각형(논리 좌표) — 창밖 풍경·날씨 마스크가 같이 쓴다 */
const WINDOW = { x: 130, y: 46, w: 130, h: 122 };

/** 도형 폴백용 팔레트 (스프라이트 로드 전·실패 시에만 사용) */
const BREED_PALETTES = {
  calico: { body: '#f7f2e9', sub: '#e28a49', dark: '#3d332c', nose: '#e88b92' },
  cheese: { body: '#f1b365', sub: '#d98c3a', dark: '#8c5321', nose: '#e88b92' },
  mackerel: { body: '#9ea6ad', sub: '#69727a', dark: '#394047', nose: '#d9888f' },
  tuxedo: { body: '#36393f', sub: '#f5f4f0', dark: '#1e2024', nose: '#e5989b' },
  brown_tabby: { body: '#9c7858', sub: '#6e5038', dark: '#422e1f', nose: '#c97b7e' },
  black: { body: '#2f3036', sub: '#474952', dark: '#18191c', nose: '#7a5f63' },
  white: { body: '#fbfaf7', sub: '#ebe6dc', dark: '#c7bfb2', nose: '#f0a1a8' },
};

/** v2 품종 id → assets/sprites 접두사 (js/data/breeds.js 의 sprite 값과 동일) */
const BREED_SPRITE = {
  calico: 'calico',
  cheese: 'cheese',
  mackerel: 'tabby',
  tuxedo: 'tuxedo',
  brown_tabby: 'brown',
  black: 'black',
  white: 'white',
};

/**
 * 무대 상태 → 스프라이트 컷.
 * 기획서의 6컷(idle·happy·sleep·play·eat·shy)과 실제 넘겨받은 파일 이름(6컷)이 달라
 * 아래처럼 1:1로 잇는다. (idle/happy→happy, sleep→sleepy, play→jump, eat→hungry, shy/sad→angry)
 */
export const STAGE_CUT = {
  idle: 'happy',
  happy: 'happy',
  walk: 'hunt',
  sleep: 'sleepy',
  play: 'jump',
  eat: 'hungry',
  shy: 'angry',
};

/** 컷별 목표 크기(논리 px) — 원본 비율을 유지한 채 이 상자 안에 맞춘다 */
const CUT_FRAME = {
  happy: { w: 92, h: 80 },
  hungry: { w: 84, h: 78 },
  sleepy: { w: 86, h: 78 },
  jump: { w: 100, h: 82 },
  hunt: { w: 104, h: 64 },
  angry: { w: 92, h: 76 },
};
const SPRITE_CUTS = ['happy', 'hungry', 'sleepy', 'jump', 'hunt', 'angry'];

/** 시간대별 스프라이트 색조(수채화 톤에 녹이기) */
const SPRITE_TINT = {
  morning: null,
  sunset: 'rgba(255, 146, 88, 0.14)',
  night: 'rgba(44, 56, 96, 0.34)',
  rainy: 'rgba(86, 106, 128, 0.18)',
};

const TIME_THEMES = {
  morning: {
    skyTop: '#9fd0ee',
    skyBottom: '#dff0fa',
    wallTop: '#faf6ee',
    wallBottom: '#f1e3cb',
    floorTop: '#e3c69c',
    floorBottom: '#cba87a',
    ambientOverlay: 'rgba(255, 245, 220, 0.05)',
    sunbeam: 'rgba(255, 248, 210, 0.26)',
    lamp: 0,
    stars: 0,
  },
  sunset: {
    skyTop: '#7a6394',
    skyBottom: '#f7b27d',
    wallTop: '#f2d9c4',
    wallBottom: '#ddb79c',
    floorTop: '#d0a07c',
    floorBottom: '#b17f5c',
    ambientOverlay: 'rgba(235, 118, 70, 0.13)',
    sunbeam: 'rgba(255, 176, 112, 0.28)',
    lamp: 0.35,
    stars: 0.12,
  },
  night: {
    skyTop: '#181f3c',
    skyBottom: '#31406d',
    wallTop: '#5b6079',
    wallBottom: '#474b60',
    floorTop: '#665a51',
    floorBottom: '#4c433c',
    ambientOverlay: 'rgba(22, 30, 60, 0.32)',
    sunbeam: 'rgba(176, 202, 255, 0.10)',
    lamp: 1,
    stars: 1,
  },
  rainy: {
    skyTop: '#66798c',
    skyBottom: '#a0b1c0',
    wallTop: '#d6dade',
    wallBottom: '#bec6cd',
    floorTop: '#ada49a',
    floorBottom: '#91887d',
    ambientOverlay: 'rgba(72, 92, 115, 0.17)',
    sunbeam: 'rgba(210, 225, 238, 0.10)',
    lamp: 0.2,
    stars: 0,
  },
};

/** 계절별 창밖 풍경 팔레트 */
const SEASON_SCENE = {
  spring: { hillFar: '#cfe0c6', hillNear: '#a9c79f', ground: '#b9d0ab', trunk: '#96775c', canopy: '#f7c3d2', canopy2: '#ffdbe4', accent: '#ffe6ee' },
  summer: { hillFar: '#a7c6a4', hillNear: '#6fa373', ground: '#7fae78', trunk: '#8a6a4e', canopy: '#5f9a63', canopy2: '#84b878', accent: '#d7ef9a' },
  autumn: { hillFar: '#e0c9a6', hillNear: '#c98055', ground: '#c79a6a', trunk: '#8d6a4c', canopy: '#d98243', canopy2: '#eab15c', accent: '#f6d59a' },
  winter: { hillFar: '#e7eef4', hillNear: '#cfdbe4', ground: '#eaf1f6', trunk: '#8b7666', canopy: '#dfe8ef', canopy2: '#f4f8fb', accent: '#ffffff' },
};

const DEFAULT_PROPS = [
  { id: 'cattower', label: '캣타워', actionType: 'climb', x: 74, y: 298, anchorX: 98, anchorY: 325, radius: 42 },
  { id: 'cushion', label: '방석', actionType: 'sleep', x: 195, y: 316, anchorX: 195, anchorY: 322, radius: 34 },
  { id: 'scratcher', label: '스크래처', actionType: 'scratch', x: 314, y: 314, anchorX: 292, anchorY: 324, radius: 32 },
  { id: 'bowl', label: '밥그릇', actionType: 'eat', x: 84, y: 404, anchorX: 112, anchorY: 406, radius: 28 },
  { id: 'fishing_rod', label: '낚싯대', actionType: 'play', x: 312, y: 398, anchorX: 282, anchorY: 402, radius: 32 },
];

/* ---------------------------------------------------------------- 작은 도우미 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.75);
  ctx.bezierCurveTo(x - s * 1.15, y - s * 0.15, x - s * 0.55, y - s * 1.05, x, y - s * 0.32);
  ctx.bezierCurveTo(x + s * 0.55, y - s * 1.05, x + s * 1.15, y - s * 0.15, x, y + s * 0.75);
  ctx.closePath();
}

function starPath(ctx, x, y, s, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? s : s * 0.44;
    const a = (Math.PI / points) * i - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export class AzitStage {
  constructor(options = {}) {
    this.canvas = null;
    this.ctx = null;
    this.weatherFX = options.weatherFX || null;

    this.width = LOGICAL_W;
    this.height = LOGICAL_H;
    this.dpr = 1;
    this.scale = 1;

    this.stage = {
      season: options.season || 'spring',
      timeOfDay: options.timeOfDay || 'morning',
      breed: options.breed || 'calico',
      props: options.props || DEFAULT_PROPS.map((p) => ({ ...p, enabled: true })),
    };

    this.mood = options.mood || 'calm'; // happy | calm | hungry | sleepy | playful | curious
    this.haptics = options.haptics !== false;

    // 이벤트 훅
    this._actionListeners = new Set();
    this._tapCatListeners = new Set();
    if (typeof options.onAction === 'function') this._actionListeners.add(options.onAction);
    if (typeof options.onTapCat === 'function') this._tapCatListeners.add(options.onTapCat);

    // 고양이 상태
    this.cat = {
      x: 195,
      y: 365,
      targetX: 195,
      targetY: 365,
      facing: 1, // 1: 우, -1: 좌
      state: 'idle', // idle | walk | interact | approach
      stateTimer: 1.8,
      walkPhase: 0,
      breathPhase: 0,
      tailPhase: 0,
      blinkTimer: 2.5,
      isBlinking: false,
      activeProp: null,
      interactType: null,
      interactProgress: 0,
      tapBounce: 0,
      speed: 74,
    };

    // 무대 내 소형 이펙트 (하트, Zzz, 음표, 먼지, 터치 링)
    this._fx = [];
    this._rainLines = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 19) % 130,
      y: (i * 23) % 120,
      speed: 170 + (i % 4) * 30,
    }));
    this._snowFlakes = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 31) % 130,
      y: (i * 27) % 122,
      r: 1 + (i % 3) * 0.6,
      speed: 10 + (i % 5) * 6,
      sway: (i % 7) * 0.9,
    }));

    // 공기 중 먼지(빛줄기 속 부유물) — 배경을 살아 있게
    this._motes = Array.from({ length: 16 }, (_, i) => ({
      x: 70 + ((i * 37) % 250),
      y: 150 + ((i * 53) % 260),
      r: 0.7 + (i % 3) * 0.45,
      a: 0.05 + (i % 4) * 0.03,
      vx: 2 + (i % 5),
      vy: -2 - (i % 3),
      phase: (i * 1.7) % 6.28,
    }));

    // 스프라이트 · 배경 캐시
    this._sprites = new Map(); // `${prefix}|${cut}` → { img, state, natural }
    this._tints = new Map(); // `${prefix}|${cut}|${timeOfDay}` → canvas
    this._backdrop = null;
    this._backdropKey = '';

    this._shyTimer = 0; // 방금 쓰다듬음/놀람 → shy(angry) 컷
    this._squash = 0; // 착지 스쿼시
    this._prevState = 'idle';
    this._dustTimer = 0;

    this._rafId = null;
    this._lastTime = 0;
    this._elapsed = 0;
    this._running = false;
    this._pausedByVisibility = false;
    this._resizeObserver = null;

    this._tick = this._loop.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onResize = this._handleResize.bind(this);
    this._onVisibility = this._handleVisibilityChange.bind(this);
  }

  init(canvas) {
    if (!canvas) throw new Error('AzitStage.init(canvas): canvas 요소가 필요합니다.');
    this.destroy();

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.canvas.style.touchAction = 'manipulation';

    this._handleResize();
    this._warmSprites();

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    document.addEventListener('visibilitychange', this._onVisibility);

    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      this._resizeObserver = new ResizeObserver(() => this._handleResize());
      this._resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', this._onResize, { passive: true });
    }

    if (this.weatherFX && typeof this.weatherFX.setSeason === 'function') {
      this.weatherFX.setSeason(this.stage.season);
    }
    this._applyWeatherClip();

    this._running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
    return this;
  }

  destroy() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this.canvas) {
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    }
    document.removeEventListener('visibilitychange', this._onVisibility);
    window.removeEventListener('resize', this._onResize);
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    this._fx = [];
    this.canvas = null;
    this.ctx = null;
  }

  // --- 외부 연동 메서드 ---

  attachWeatherFX(weatherFX) {
    this.weatherFX = weatherFX;
    if (this.weatherFX && typeof this.weatherFX.setSeason === 'function') {
      this.weatherFX.setSeason(this.stage.season);
    }
    this._applyWeatherClip();
  }

  /**
   * 계절 파티클(꽃잎·낙엽·눈·반딧불)은 '창밖'에만 보이게 창문 사각형으로 잘라 준다.
   * 실내까지 눈이 내리면 방 안이 야외처럼 보이기 때문.
   */
  _applyWeatherClip() {
    const cv = this.weatherFX && this.weatherFX.canvas;
    if (!cv || !cv.style) return;
    const top = (WINDOW.y / LOGICAL_H) * 100;
    const left = (WINDOW.x / LOGICAL_W) * 100;
    const right = ((LOGICAL_W - (WINDOW.x + WINDOW.w)) / LOGICAL_W) * 100;
    const bottom = ((LOGICAL_H - (WINDOW.y + WINDOW.h)) / LOGICAL_H) * 100;
    const clip = `inset(${top.toFixed(2)}% ${right.toFixed(2)}% ${bottom.toFixed(2)}% ${left.toFixed(2)}%)`;
    cv.style.clipPath = clip;
    cv.style.webkitClipPath = clip;
  }

  setStage({ season, timeOfDay, breed, props } = {}) {
    let seasonChanged = false;
    let breedChanged = false;
    if (season) {
      seasonChanged = season !== this.stage.season;
      this.stage.season = season;
      if (this.weatherFX && typeof this.weatherFX.setSeason === 'function') {
        this.weatherFX.setSeason(season);
      }
    }
    if (timeOfDay && TIME_THEMES[timeOfDay]) {
      this.stage.timeOfDay = timeOfDay;
    }
    if (breed && BREED_SPRITE[breed]) {
      breedChanged = breed !== this.stage.breed;
      this.stage.breed = breed;
    }
    if (Array.isArray(props)) {
      this.stage.props = props;
    }
    if (seasonChanged || timeOfDay) {
      // 배경 캐시 키가 바뀌면 다음 렌더에서 다시 그린다
      this._backdropKey = '';
    }
    if (breedChanged) this._warmSprites();
    this._emitAction({
      type: 'stage_changed',
      season: this.stage.season,
      timeOfDay: this.stage.timeOfDay,
      breed: this.stage.breed,
    });
  }

  setMood(mood) {
    this.mood = mood || 'calm';
    if (mood === 'happy' || mood === 'playful') {
      this._spawnSymbolFx(this.cat.x, this._aboveHead(4), mood === 'happy' ? 'heart' : 'note');
    } else if (mood === 'sleepy') {
      this._spawnSymbolFx(this.cat.x + 14, this._aboveHead(0), 'zzz');
    }
  }

  onAction(callback) {
    if (typeof callback !== 'function') return () => {};
    this._actionListeners.add(callback);
    return () => this._actionListeners.delete(callback);
  }

  onTapCat(callback) {
    if (typeof callback !== 'function') return () => {};
    this._tapCatListeners.add(callback);
    return () => this._tapCatListeners.delete(callback);
  }

  triggerPropAction(propId) {
    const prop = this.stage.props.find((p) => p.id === propId && p.enabled !== false);
    if (!prop) return false;
    this._moveToProp(prop, 'manual');
    return true;
  }

  /** 돌봄 버튼 → 무대 위 고양이가 즉시 반응 */
  playFeedback(kind = 'pet') {
    const c = this.cat;
    if (kind === 'pet') {
      c.tapBounce = 1;
      this._shyTimer = 0.8;
      this._spawnPetBurst();
      this._haptic(14);
      return;
    }
    if (kind === 'feed' || kind === 'churu') {
      this.triggerPropAction('bowl');
      return;
    }
    if (kind === 'play_toy') {
      this.triggerPropAction('fishing_rod');
      return;
    }
    if (kind === 'groom') {
      this._shyTimer = 0.6;
      const top = this._aboveHead(8);
      this._spawnSymbolFx(c.x - 10, top + 4, 'star', { scale: 1.05 });
      this._spawnSymbolFx(c.x + 16, top, 'sparkle', { delay: 0.08, scale: 0.95 });
      this._spawnSymbolFx(c.x, top - 12, 'heart', { delay: 0.18, scale: 0.9 });
      this._haptic(8);
      return;
    }
    if (kind === 'nap') {
      this.triggerPropAction('cushion');
      return;
    }
    c.tapBounce = 1;
    this._spawnSymbolFx(c.x, this._aboveHead(4), 'heart');
  }

  /** QA·검증용 스프라이트 상태 */
  spriteStatus() {
    const breed = this.stage.breed;
    const prefix = BREED_SPRITE[breed] || 'calico';
    const cut = this._cutFor(this.cat);
    let loaded = 0;
    const failed = [];
    for (const k of SPRITE_CUTS) {
      const e = this._sprites.get(`${prefix}|${k}`);
      if (e && e.state === 'loaded') loaded += 1;
      else if (e && e.state === 'error') failed.push(k);
    }
    const cur = this._spriteEntry(breed, cut);
    return {
      breed,
      prefix,
      cut,
      loaded,
      failed,
      natural: { w: cur.natural.w || 0, h: cur.natural.h || 0, complete: !!cur.img.complete },
    };
  }

  /* ---------------------------------------------------------------- 스프라이트 로딩 */

  _spritePath(breed, cut) {
    const prefix = BREED_SPRITE[breed] || 'calico';
    return `${SPRITE_DIR}${prefix}_${cut}.webp`;
  }

  _spriteEntry(breed, cut) {
    const prefix = BREED_SPRITE[breed] || 'calico';
    const key = `${prefix}|${cut}`;
    let e = this._sprites.get(key);
    if (e) return e;
    e = { img: new Image(), state: 'loading', natural: { w: 0, h: 0 } };
    this._sprites.set(key, e);
    e.img.onload = () => {
      e.state = 'loaded';
      e.natural = { w: e.img.naturalWidth, h: e.img.naturalHeight };
      for (const k of [...this._tints.keys()]) {
        if (k.startsWith(`${prefix}|${cut}|`)) this._tints.delete(k);
      }
    };
    e.img.onerror = () => {
      e.state = 'error';
    };
    e.img.src = this._spritePath(breed, cut);
    return e;
  }

  _warmSprites() {
    for (const cut of SPRITE_CUTS) this._spriteEntry(this.stage.breed, cut);
  }

  _tintedSprite(prefix, cut, entry) {
    const tod = this.stage.timeOfDay;
    const tint = SPRITE_TINT[tod];
    if (!tint) return entry.img;
    const key = `${prefix}|${cut}|${tod}`;
    let c = this._tints.get(key);
    if (c) return c;
    const w = entry.natural.w || entry.img.naturalWidth;
    const h = entry.natural.h || entry.img.naturalHeight;
    if (!w || !h) return entry.img;
    c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.drawImage(entry.img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = tint;
    g.fillRect(0, 0, w, h);
    this._tints.set(key, c);
    return c;
  }

  /** 지금 상태에 맞는 스프라이트 컷 */
  _cutFor(c) {
    if (c.state === 'interact') {
      if (c.interactType === 'sleep') return 'sleepy';
      if (c.interactType === 'eat') return 'hungry';
      if (c.interactType === 'play' || c.interactType === 'scratch' || c.interactType === 'climb') return 'jump';
    }
    if (c.state === 'walk' || c.state === 'approach') return 'hunt';
    if (this._shyTimer > 0 && (this.mood === 'sleepy' || this.mood === 'hungry')) return 'angry';
    if (this.mood === 'happy' || this.mood === 'playful') return 'happy';
    if (this.mood === 'hungry') return 'hungry';
    if (this.mood === 'sleepy') return 'sleepy';
    return 'happy';
  }

  _aboveHead(extra = 0) {
    const cut = this._cutFor(this.cat);
    const frame = CUT_FRAME[cut] || CUT_FRAME.happy;
    return this.cat.y - frame.h - 8 - extra;
  }

  // --- 내부 이벤트 & 리사이즈 ---

  _emitAction(payload) {
    const data = {
      ...payload,
      mood: this.mood,
      season: this.stage.season,
      timeOfDay: this.stage.timeOfDay,
      timestamp: Date.now(),
    };
    this._actionListeners.forEach((cb) => cb(data));
  }

  _emitTapCat(payload) {
    const data = {
      ...payload,
      mood: this.mood,
      state: this.cat.state,
      timestamp: Date.now(),
    };
    this._tapCatListeners.forEach((cb) => cb(data));
  }

  _haptic(pattern = 10) {
    if (!this.haptics) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
    } catch (e) {
      /* 진동 미지원 기기 무시 */
    }
  }

  _handleVisibilityChange() {
    if (document.hidden) {
      this._pausedByVisibility = true;
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    } else if (this._running && this._pausedByVisibility) {
      this._pausedByVisibility = false;
      this._lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._tick);
    }
  }

  _handleResize() {
    if (!this.canvas) return;
    const rect = (this.canvas.parentElement || this.canvas).getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || LOGICAL_W));
    const cssH = Math.max(300, Math.round(rect.height || Math.round((cssW * LOGICAL_H) / LOGICAL_W)));

    this.width = cssW;
    this.height = cssH;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.scale = cssW / LOGICAL_W;

    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr * this.scale, 0, 0, this.dpr * (cssH / LOGICAL_H), 0, 0);
    }
  }

  _handlePointerDown(e) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    // 1) 고양이 터치 판정
    const dxCat = lx - this.cat.x;
    const dyCat = ly - (this.cat.y - 30);
    if (dxCat * dxCat + dyCat * dyCat <= 44 * 44) {
      this.cat.tapBounce = 1;
      this.cat.facing = dxCat >= 0 ? 1 : -1;
      const grumpy = this.mood === 'sleepy' || this.mood === 'hungry' || (this.cat.state === 'interact' && this.cat.interactType === 'sleep');
      if (grumpy) {
        this._shyTimer = 0.7;
        this._spawnSymbolFx(this.cat.x + 14, this._aboveHead(0), 'zzz');
      } else {
        this._spawnPetBurst();
      }
      this._haptic(14);
      this._emitTapCat({ x: lx, y: ly });
      return;
    }

    // 2) 소품 터치 판정
    for (const prop of this.stage.props) {
      if (prop.enabled === false) continue;
      const dx = lx - prop.x;
      const dy = ly - prop.y;
      if (dx * dx + dy * dy <= prop.radius * prop.radius) {
        this._spawnTapRing(prop.x, prop.y);
        this._moveToProp(prop, 'user_tap');
        return;
      }
    }

    // 3) 바닥/화면 터치 -> 고개 돌리고 다가오기
    const clampedX = Math.max(36, Math.min(LOGICAL_W - 36, lx));
    const clampedY = Math.max(FLOOR_TOP_Y + 12, Math.min(FLOOR_BOTTOM_Y, ly));
    this._spawnTapRing(clampedX, clampedY);

    this.cat.activeProp = null;
    this.cat.interactType = null;
    this.cat.targetX = clampedX;
    this.cat.targetY = clampedY;
    this.cat.facing = clampedX >= this.cat.x ? 1 : -1;
    this.cat.state = 'approach';
    this.cat.stateTimer = 4.0;
    this._spawnSymbolFx(this.cat.x, this._aboveHead(4), 'curious');
    this._emitAction({ type: 'touch_floor', x: clampedX, y: clampedY });
  }

  _moveToProp(prop, source = 'auto') {
    this.cat.activeProp = prop;
    this.cat.interactType = prop.actionType;
    this.cat.targetX = prop.anchorX;
    this.cat.targetY = prop.anchorY;
    this.cat.facing = prop.anchorX >= this.cat.x ? 1 : -1;
    this.cat.state = 'walk';
    this.cat.stateTimer = 6.0;
    this._emitAction({
      type: 'move_to_prop',
      propId: prop.id,
      propLabel: prop.label,
      actionType: prop.actionType,
      source,
    });
  }

  // --- 메인 루프 & AI ---

  _loop(now) {
    if (!this._running || !this.ctx) return;
    const dt = Math.min((now - this._lastTime) / 1000, 0.05);
    this._lastTime = now;
    this._elapsed += dt;

    this._update(dt);
    this._render(this.ctx);

    this._rafId = requestAnimationFrame(this._tick);
  }

  _update(dt) {
    const c = this.cat;
    c.breathPhase += dt * 2.4;
    c.tailPhase += dt * (c.state === 'interact' ? 5.2 : 3.0);
    if (c.tapBounce > 0) c.tapBounce = Math.max(0, c.tapBounce - dt * 3.5);
    if (this._shyTimer > 0) this._shyTimer = Math.max(0, this._shyTimer - dt);
    if (this._squash > 0) this._squash = Math.max(0, this._squash - dt * 4.5);

    // 눈 깜빡임
    c.blinkTimer -= dt;
    if (c.blinkTimer <= 0) {
      c.isBlinking = !c.isBlinking;
      c.blinkTimer = c.isBlinking ? 0.14 : 2.2 + Math.random() * 2.6;
    }

    // 자율 행동 FSM
    if (c.state === 'idle') {
      c.stateTimer -= dt;
      if (c.stateTimer <= 0) {
        this._pickNextAutonomousBehavior();
      }
    } else if (c.state === 'walk' || c.state === 'approach') {
      const dx = c.targetX - c.x;
      const dy = c.targetY - c.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 4) {
        c.x = c.targetX;
        c.y = c.targetY;
        this._squash = 1; // 착지 스쿼시
        if (c.activeProp) {
          c.state = 'interact';
          c.facing = c.activeProp.x >= c.x ? 1 : -1;
          c.stateTimer = c.interactType === 'sleep' ? 5.5 : 3.6;
          c.interactProgress = 0;
          this._emitAction({
            type: 'prop_interact',
            propId: c.activeProp.id,
            propLabel: c.activeProp.label,
            actionType: c.interactType,
          });
          this._spawnInteractionFx(c.interactType);
        } else {
          c.state = 'idle';
          c.stateTimer = 1.6 + Math.random() * 2.2;
        }
      } else {
        const moveSpeed = c.state === 'approach' ? c.speed * 1.25 : c.speed;
        const step = Math.min(dist, moveSpeed * dt);
        c.x += (dx / dist) * step;
        c.y += (dy / dist) * step;
        c.facing = dx >= 0 ? 1 : -1;
        c.walkPhase += dt * 11;

        // 걷을 때 발밑 먼지 톡톡
        this._dustTimer -= dt;
        if (this._dustTimer <= 0) {
          this._dustTimer = 0.16;
          this._spawnDust(c.x - c.facing * 10, c.y + 2, 2, 0.9);
        }
      }
    } else if (c.state === 'interact') {
      c.stateTimer -= dt;
      c.interactProgress += dt;
      if (Math.random() < dt * 0.9) {
        this._spawnInteractionFx(c.interactType);
      }
      if (c.stateTimer <= 0) {
        c.activeProp = null;
        c.interactType = null;
        c.state = 'idle';
        c.stateTimer = 1.4 + Math.random() * 1.8;
      }
    }
    this._prevState = c.state;

    // 이펙트 업데이트
    for (let i = this._fx.length - 1; i >= 0; i--) {
      const fx = this._fx[i];
      fx.life += dt;
      if (fx.kind === 'ring') {
        fx.r += dt * 42;
      } else if (fx.kind === 'dust') {
        fx.x += fx.vx * dt;
        fx.y += fx.vy * dt;
        fx.vy += dt * 18;
      } else {
        const t = Math.max(0, fx.life - (fx.delay || 0));
        fx.y -= dt * 20 * (fx.scale || 1);
        fx.x += Math.sin(t * 4 + fx.seed) * dt * 10;
      }
      if (fx.life >= fx.maxLife + (fx.delay || 0)) {
        this._fx.splice(i, 1);
      }
    }

    // 창밖 빗줄기 (rainy 시간대)
    if (this.stage.timeOfDay === 'rainy') {
      for (const r of this._rainLines) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.2 * dt;
        if (r.y > 125) {
          r.y = -10;
          r.x = Math.random() * 140;
        }
      }
    }
    // 창밖 눈송이 (winter · weatherFX 없을 때의 폴백)
    if (this.stage.season === 'winter') {
      for (const f of this._snowFlakes) {
        f.y += f.speed * dt;
        f.x += Math.sin(this._elapsed * 0.8 + f.sway) * dt * 6;
        if (f.y > 126) {
          f.y = -4;
          f.x = Math.random() * 130;
        }
      }
    }

    // 먼지 부유
    for (const m of this._motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > LOGICAL_W - 60) m.x = 60;
      if (m.y < 140) m.y = 420;
    }
  }

  _pickNextAutonomousBehavior() {
    const enabledProps = this.stage.props.filter((p) => p.enabled !== false);
    // 기분에 따라 소품 선택 확률 가중
    const roll = Math.random();
    if (enabledProps.length > 0 && roll < 0.48) {
      let preferred = enabledProps;
      if (this.mood === 'hungry') {
        preferred = enabledProps.filter((p) => p.actionType === 'eat');
      } else if (this.mood === 'sleepy') {
        preferred = enabledProps.filter((p) => p.actionType === 'sleep');
      } else if (this.mood === 'playful') {
        preferred = enabledProps.filter((p) => p.actionType === 'play' || p.actionType === 'scratch' || p.actionType === 'climb');
      }
      const pool = preferred.length > 0 ? preferred : enabledProps;
      const chosen = pool[(Math.random() * pool.length) | 0];
      this._moveToProp(chosen, 'auto');
      return;
    }

    // 자유 배회
    this.cat.activeProp = null;
    this.cat.interactType = null;
    this.cat.targetX = 52 + Math.random() * (LOGICAL_W - 104);
    this.cat.targetY = FLOOR_TOP_Y + 22 + Math.random() * (FLOOR_BOTTOM_Y - FLOOR_TOP_Y - 40);
    this.cat.state = 'walk';
    this.cat.stateTimer = 5.0;
  }

  _spawnInteractionFx(actionType) {
    const c = this.cat;
    if (actionType === 'sleep') {
      this._spawnSymbolFx(c.x + 14, this._aboveHead(0), 'zzz');
    } else if (actionType === 'eat' || actionType === 'climb') {
      this._spawnSymbolFx(c.x, this._aboveHead(4), 'heart');
    } else if (actionType === 'play' || actionType === 'scratch') {
      this._spawnSymbolFx(c.x, this._aboveHead(4), 'note');
    }
  }

  /** 쓰다듬기 버스트 — 하트·별·음표가 머리 위로 넓게 퍼진다 */
  _spawnPetBurst() {
    const c = this.cat;
    const top = this._aboveHead(2);
    this._spawnSymbolFx(c.x - 10, top + 4, 'heart', { scale: 1.15 });
    this._spawnSymbolFx(c.x + 20, top + 2, 'note', { delay: 0.1, scale: 1.05 });
    this._spawnSymbolFx(c.x - 24, top - 6, 'star', { delay: 0.2, scale: 1.1 });
    this._spawnSymbolFx(c.x + 6, top - 16, 'note', { delay: 0.34, scale: 0.85 });
    this._spawnSymbolFx(c.x + 28, top + 14, 'heart', { delay: 0.3, scale: 0.8 });
    this._spawnSymbolFx(c.x - 16, top - 22, 'star', { delay: 0.46, scale: 0.75 });
  }

  _spawnSymbolFx(x, y, kind, opts = {}) {
    const scale = opts.scale || 1;
    const delay = opts.delay || 0;
    this._fx.push({
      kind,
      x,
      y,
      life: 0,
      maxLife: 1.25 + delay,
      delay,
      scale,
      seed: Math.random() * 6.28,
    });
  }

  _spawnDust(x, y, n = 1, scale = 1) {
    for (let i = 0; i < n; i++) {
      this._fx.push({
        kind: 'dust',
        x: x + (Math.random() - 0.5) * 6,
        y: y - Math.random() * 2,
        vx: (Math.random() - 0.5) * 26,
        vy: -8 - Math.random() * 10,
        r: (1.4 + Math.random() * 1.4) * scale,
        life: 0,
        maxLife: 0.5,
        delay: 0,
        scale: 1,
      });
    }
  }

  _spawnTapRing(x, y) {
    this._fx.push({ kind: 'ring', x, y, r: 6, life: 0, maxLife: 0.45, delay: 0, scale: 1 });
  }

  /* ---------------------------------------------------------------- 배경 (한지 수채화 톤 · 오프스크린 캐시) */

  _ensureBackdrop(theme) {
    const key = `${this.stage.season}|${this.stage.timeOfDay}`;
    if (this._backdrop && this._backdropKey === key) return this._backdrop;
    const c = document.createElement('canvas');
    const s = 2;
    c.width = LOGICAL_W * s;
    c.height = LOGICAL_H * s;
    const g = c.getContext('2d');
    g.scale(s, s);
    this._paintRoom(g, theme);
    this._backdrop = c;
    this._backdropKey = key;
    return c;
  }

  _paintRoom(g, theme) {
    const season = this.stage.season;
    const rnd = mulberry32(20261218);

    // 1) 벽 — 한지 크림 톤 + 섬유 결
    const wallGrad = g.createLinearGradient(0, 0, 0, FLOOR_TOP_Y);
    wallGrad.addColorStop(0, theme.wallTop);
    wallGrad.addColorStop(1, theme.wallBottom);
    g.fillStyle = wallGrad;
    g.fillRect(0, 0, LOGICAL_W, FLOOR_TOP_Y);
    g.lineWidth = 1;
    for (let i = 0; i < 130; i++) {
      const x = rnd() * LOGICAL_W;
      const y = rnd() * FLOOR_TOP_Y;
      const len = 6 + rnd() * 14;
      const a = rnd() * 0.09 + 0.02;
      g.strokeStyle = `rgba(150, 118, 80, ${a.toFixed(3)})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y + (rnd() - 0.5) * 3);
      g.stroke();
    }

    // 2) 걸레받이
    g.fillStyle = 'rgba(120, 92, 65, 0.24)';
    g.fillRect(0, FLOOR_TOP_Y - 12, LOGICAL_W, 12);
    g.fillStyle = 'rgba(255, 250, 240, 0.25)';
    g.fillRect(0, FLOOR_TOP_Y - 14, LOGICAL_W, 2);

    // 3) 마루 바닥
    const floorGrad = g.createLinearGradient(0, FLOOR_TOP_Y, 0, LOGICAL_H);
    floorGrad.addColorStop(0, theme.floorTop);
    floorGrad.addColorStop(1, theme.floorBottom);
    g.fillStyle = floorGrad;
    g.fillRect(0, FLOOR_TOP_Y, LOGICAL_W, LOGICAL_H - FLOOR_TOP_Y);
    // 마루 판자 결
    for (let i = 0; i < 9; i++) {
      const y = FLOOR_TOP_Y + 10 + i * 22;
      g.strokeStyle = 'rgba(95, 70, 48, 0.13)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(LOGICAL_W, y);
      g.stroke();
      g.strokeStyle = 'rgba(255, 246, 228, 0.10)';
      g.beginPath();
      g.moveTo(0, y + 1.5);
      g.lineTo(LOGICAL_W, y + 1.5);
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const x = rnd() * LOGICAL_W;
      const y = FLOOR_TOP_Y + 12 + rnd() * (LOGICAL_H - FLOOR_TOP_Y - 20);
      g.strokeStyle = 'rgba(110, 78, 50, 0.10)';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 18 + rnd() * 26, y + (rnd() - 0.5) * 2);
      g.stroke();
    }

    // 깔개(러그)
    g.fillStyle = 'rgba(214, 170, 138, 0.42)';
    g.beginPath();
    g.ellipse(196, 372, 128, 42, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255, 248, 236, 0.65)';
    g.lineWidth = 3;
    g.setLineDash([7, 6]);
    g.beginPath();
    g.ellipse(196, 372, 112, 34, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    // 4) 창문 & 창밖 풍경
    this._paintWindow(g, theme, season);
    // 햇살 빛줄기
    g.fillStyle = theme.sunbeam;
    g.beginPath();
    g.moveTo(WINDOW.x, WINDOW.y + WINDOW.h);
    g.lineTo(WINDOW.x + WINDOW.w, WINDOW.y + WINDOW.h);
    g.lineTo(WINDOW.x + WINDOW.w + 54, FLOOR_TOP_Y + 104);
    g.lineTo(WINDOW.x - 54, FLOOR_TOP_Y + 104);
    g.closePath();
    g.fill();

    // 5) 벽면 장식 — 액자 · 족자 · 선반
    this._paintWallDecor(g, theme, season);

    // 6) 램프(노을·밤) 은은한 온기
    if (theme.lamp > 0) {
      const lampGrad = g.createRadialGradient(300, 150, 4, 300, 150, 120);
      lampGrad.addColorStop(0, `rgba(255, 214, 140, ${(0.5 * theme.lamp).toFixed(2)})`);
      lampGrad.addColorStop(1, 'rgba(255, 214, 140, 0)');
      g.fillStyle = lampGrad;
      g.fillRect(150, 20, 240, 280);
    }

    // 7) 비네트
    const vig = g.createRadialGradient(LOGICAL_W / 2, LOGICAL_H * 0.42, 140, LOGICAL_W / 2, LOGICAL_H * 0.5, 360);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(60, 40, 22, 0.22)');
    g.fillStyle = vig;
    g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  _paintWindow(g, theme, season) {
    const wx = WINDOW.x;
    const wy = WINDOW.y;
    const ww = WINDOW.w;
    const wh = WINDOW.h;
    const scene = SEASON_SCENE[season] || SEASON_SCENE.spring;

    // 창밖 하늘
    const skyGrad = g.createLinearGradient(0, wy, 0, wy + wh);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBottom);
    g.fillStyle = skyGrad;
    g.fillRect(wx, wy, ww, wh);

    // 별 / 해 / 달
    if (theme.stars > 0) {
      g.fillStyle = `rgba(255, 252, 220, ${(theme.stars * 0.85).toFixed(2)})`;
      const stars = [[152, 66], [178, 84], [218, 62], [242, 92], [198, 108], [164, 104]];
      for (const [sx, sy] of stars) {
        g.beginPath();
        g.arc(wx + (sx - 130), wy + (sy - 46), 1.3, 0, Math.PI * 2);
        g.fill();
      }
      if (this.stage.timeOfDay === 'night') {
        g.fillStyle = '#fff3b8';
        g.beginPath();
        g.arc(wx + 98, wy + 30, 11, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255, 243, 184, 0.25)';
        g.beginPath();
        g.arc(wx + 98, wy + 30, 20, 0, Math.PI * 2);
        g.fill();
      }
    } else if (this.stage.timeOfDay !== 'rainy') {
      g.fillStyle = this.stage.timeOfDay === 'sunset' ? '#ffd080' : '#fff6c2';
      g.beginPath();
      g.arc(wx + 95, this.stage.timeOfDay === 'sunset' ? wy + wh - 40 : wy + 32, 13, 0, Math.PI * 2);
      g.fill();
    }

    // 언덕
    g.fillStyle = scene.hillFar;
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.quadraticCurveTo(wx + 42, wy + wh - 34, wx + 86, wy + wh - 16);
    g.quadraticCurveTo(wx + 112, wy + wh - 28, wx + ww, wy + wh - 12);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.fill();

    g.fillStyle = scene.hillNear;
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.quadraticCurveTo(wx + 30, wy + wh - 16, wx + 70, wy + wh - 6);
    g.quadraticCurveTo(wx + 100, wy + wh - 18, wx + ww, wy + wh - 4);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    g.fill();

    // 창밖 나무 (계절 색)
    this._paintTree(g, wx + 26, wy + wh - 12, 46, season);

    // 기와 처마 실루엣
    this._paintRoof(g, wx + 78, wy + wh - 44, 70, 16);

    // 창틀
    g.strokeStyle = '#8b684b';
    g.lineWidth = 6;
    g.strokeRect(wx, wy, ww, wh);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(wx + ww / 2, wy);
    g.lineTo(wx + ww / 2, wy + wh);
    g.moveTo(wx, wy + wh / 2);
    g.lineTo(wx + ww, wy + wh / 2);
    g.stroke();
    // 창턱
    g.fillStyle = '#a67f5c';
    g.fillRect(wx - 8, wy + wh + 2, ww + 16, 7);
    g.fillStyle = 'rgba(255, 248, 236, 0.35)';
    g.fillRect(wx - 8, wy + wh + 2, ww + 16, 2);
    // 커튼(양쪽)
    g.fillStyle = 'rgba(255, 250, 240, 0.55)';
    g.beginPath();
    g.moveTo(wx - 4, wy - 6);
    g.lineTo(wx + 20, wy - 6);
    g.quadraticCurveTo(wx + 10, wy + wh * 0.55, wx + 2, wy + wh + 4);
    g.lineTo(wx - 4, wy + wh + 4);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(wx + ww + 4, wy - 6);
    g.lineTo(wx + ww - 20, wy - 6);
    g.quadraticCurveTo(wx + ww - 10, wy + wh * 0.55, wx + ww - 2, wy + wh + 4);
    g.lineTo(wx + ww + 4, wy + wh + 4);
    g.closePath();
    g.fill();
    // 창밖 눈(겨울 배경)
    if (season === 'winter') {
      g.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (const f of this._snowFlakes) {
        g.beginPath();
        g.arc(wx + f.x, wy + f.y, f.r, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  _paintRoof(g, x, y, w, h) {
    g.fillStyle = 'rgba(96, 78, 66, 0.72)';
    g.beginPath();
    g.moveTo(x - 4, y + h);
    g.quadraticCurveTo(x + w * 0.5, y - 8, x + w + 4, y + h);
    g.lineTo(x + w - 6, y + h + 5);
    g.lineTo(x + 6, y + h + 5);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255, 240, 220, 0.25)';
    g.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const px = x + 8 + (w - 16) * (i / 5);
      g.beginPath();
      g.moveTo(px, y + h - 6);
      g.lineTo(px, y + h + 4);
      g.stroke();
    }
  }

  _paintTree(g, x, groundY, h, season) {
    const scene = SEASON_SCENE[season] || SEASON_SCENE.spring;
    g.strokeStyle = scene.trunk;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, groundY);
    g.quadraticCurveTo(x - 2, groundY - h * 0.5, x + 1, groundY - h * 0.78);
    g.stroke();
    // 가지
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, groundY - h * 0.5);
    g.lineTo(x - 12, groundY - h * 0.68);
    g.moveTo(x + 1, groundY - h * 0.62);
    g.lineTo(x + 13, groundY - h * 0.78);
    g.stroke();
    // 수관(계절 수채)
    const blobs = [
      [0, -h * 0.86, h * 0.3, scene.canopy],
      [-12, -h * 0.72, h * 0.22, scene.canopy2],
      [12, -h * 0.72, h * 0.22, scene.canopy],
      [0, -h * 0.6, h * 0.24, scene.canopy2],
    ];
    for (const [dx, dy, r, color] of blobs) {
      g.fillStyle = rgba(color, 0.9);
      g.beginPath();
      g.ellipse(x + dx, groundY + dy, r, r * 0.86, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = rgba(scene.accent, 0.8);
    g.beginPath();
    g.arc(x + 9, groundY - h * 0.84, h * 0.09, 0, Math.PI * 2);
    g.fill();
  }

  _paintWallDecor(g, theme, season) {
    // 왼쪽 액자 (고양이 그림)
    const fx = 22;
    const fy = 72;
    g.fillStyle = 'rgba(90, 66, 44, 0.18)';
    roundRect(g, fx + 2, fy + 3, 76, 62, 5);
    g.fill();
    g.fillStyle = '#fdf6e8';
    roundRect(g, fx, fy, 76, 62, 5);
    g.fill();
    g.strokeStyle = '#9c7752';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = rgba(SEASON_SCENE[season]?.hillNear || '#a9c79f', 0.55);
    g.fillRect(fx + 6, fy + 34, 64, 22);
    // 액자 속 고양이 실루엣
    g.fillStyle = 'rgba(104, 74, 50, 0.62)';
    g.beginPath();
    g.ellipse(fx + 38, fy + 34, 13, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(fx + 38, fy + 22, 8, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(fx + 31, fy + 18);
    g.lineTo(fx + 33, fy + 9);
    g.lineTo(fx + 37, fy + 15);
    g.moveTo(fx + 45, fy + 18);
    g.lineTo(fx + 43, fy + 9);
    g.lineTo(fx + 39, fy + 15);
    g.fill();

    // 오른쪽 족자(한지 두루마리)
    const sx = 292;
    const sy = 58;
    g.fillStyle = 'rgba(90, 66, 44, 0.16)';
    roundRect(g, sx + 2, sy + 3, 34, 112, 3);
    g.fill();
    g.fillStyle = '#fbf2df';
    roundRect(g, sx, sy, 34, 112, 3);
    g.fill();
    g.strokeStyle = '#b08f66';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#7a5a3c';
    g.fillRect(sx - 4, sy - 4, 42, 5);
    g.fillRect(sx - 4, sy + 111, 42, 5);
    // 먹 글씨 느낌 붓터치
    g.strokeStyle = 'rgba(80, 62, 46, 0.7)';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    const strokes = [
      [10, 16, 22, 16],
      [17, 12, 17, 40],
      [8, 30, 26, 28],
      [10, 46, 24, 44],
      [18, 48, 14, 66],
      [9, 72, 25, 70],
      [10, 84, 24, 82],
      [14, 88, 12, 98],
    ];
    for (const [x1, y1, x2, y2] of strokes) {
      g.beginPath();
      g.moveTo(sx + x1, sy + y1);
      g.lineTo(sx + x2, sy + y2);
      g.stroke();
    }

    // 작은 선반 + 화분
    const shx = 224;
    const shy = 196;
    g.fillStyle = '#b08a62';
    g.fillRect(shx, shy, 56, 5);
    g.fillStyle = 'rgba(80, 56, 36, 0.18)';
    g.fillRect(shx + 8, shy + 5, 4, 12);
    g.fillRect(shx + 44, shy + 5, 4, 12);
    // 화분
    const potX = shx + 12;
    g.fillStyle = '#c97b54';
    g.beginPath();
    g.moveTo(potX, shy - 14);
    g.lineTo(potX + 18, shy - 14);
    g.lineTo(potX + 14, shy);
    g.lineTo(potX + 4, shy);
    g.closePath();
    g.fill();
    g.fillStyle = rgba(SEASON_SCENE[season]?.canopy || '#f7c3d2', 0.95);
    g.beginPath();
    g.ellipse(potX + 9, shy - 22, 9, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = rgba(SEASON_SCENE[season]?.accent || '#ffe6ee', 0.9);
    g.beginPath();
    g.arc(potX + 5, shy - 25, 3, 0, Math.PI * 2);
    g.arc(potX + 14, shy - 22, 2.6, 0, Math.PI * 2);
    g.fill();
    // 책 두 권
    g.fillStyle = '#7d95a8';
    g.fillRect(shx + 36, shy - 9, 16, 9);
    g.fillStyle = '#c99a6a';
    g.fillRect(shx + 38, shy - 15, 14, 6);
  }

  _paintFloor(g, theme) {
    // (하위 호환용 빈 훅 — 배경은 _paintRoom 에서 한 번에 그린다)
  }

  // --- 렌더링 ---

  _render(ctx) {
    const theme = TIME_THEMES[this.stage.timeOfDay] || TIME_THEMES.morning;
    const bg = this._ensureBackdrop(theme);
    ctx.drawImage(bg, 0, 0, LOGICAL_W, LOGICAL_H);

    // 창문 날씨 오버레이(비·눈)
    this._drawWindowWeather(ctx, theme);

    // 소품 · 고양이 (y 좌표순 깊이 정렬)
    const drawables = [];
    for (const prop of this.stage.props) {
      if (prop.enabled === false) continue;
      drawables.push({ y: prop.y, draw: () => this._drawProp(ctx, prop) });
    }
    drawables.push({ y: this.cat.y, draw: () => this._drawCat(ctx) });
    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) item.draw();

    // 공기 중 먼지 · 이펙트
    this._drawMotes(ctx, theme);
    this._drawFx(ctx);

    // 시간대 분위기 오버레이
    ctx.fillStyle = theme.ambientOverlay;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  _drawWindowWeather(ctx, theme) {
    const wx = WINDOW.x;
    const wy = WINDOW.y;
    const ww = WINDOW.w;
    const wh = WINDOW.h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();
    if (this.stage.timeOfDay === 'rainy') {
      ctx.strokeStyle = 'rgba(220, 235, 248, 0.55)';
      ctx.lineWidth = 1.2;
      for (const r of this._rainLines) {
        ctx.beginPath();
        ctx.moveTo(wx + r.x, wy + r.y);
        ctx.lineTo(wx + r.x - 4, wy + r.y + 12);
        ctx.stroke();
      }
    }
    if (this.stage.season === 'winter' && !this.weatherFX) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (const f of this._snowFlakes) {
        ctx.beginPath();
        ctx.arc(wx + f.x, wy + f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawMotes(ctx, theme) {
    if (this.stage.timeOfDay === 'night' || this.stage.timeOfDay === 'rainy') return;
    for (const m of this._motes) {
      const tw = 0.6 + Math.sin(this._elapsed * 1.4 + m.phase) * 0.4;
      ctx.fillStyle = `rgba(255, 250, 230, ${(m.a * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawProp(ctx, prop) {
    const isInteracting = this.cat.state === 'interact' && this.cat.activeProp?.id === prop.id;
    const wobble = isInteracting ? Math.sin(this._elapsed * 14) * 2.5 : 0;

    ctx.save();
    ctx.translate(prop.x, prop.y);

    // 그림자
    ctx.fillStyle = 'rgba(50, 38, 28, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (prop.id === 'bowl') {
      // 도자기 밥그릇
      ctx.fillStyle = '#e07a5f';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 10, 0, 0, Math.PI);
      ctx.lineTo(-18, -5);
      ctx.lineTo(18, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4e3c6';
      ctx.beginPath();
      ctx.ellipse(0, -5, 17, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9955e';
      for (const [dx, dy] of [[-7, -5], [0, -7], [7, -4], [-3, -3], [4, -3]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prop.id === 'cushion') {
      // 손뜨개 방석
      ctx.fillStyle = '#d9a08b';
      ctx.beginPath();
      ctx.ellipse(0, 2, 32, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#edd0c4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 110, 90, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.ellipse(0, 1, 15, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#b97f6a';
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.id === 'scratcher') {
      ctx.translate(wobble * 0.4, 0);
      // 골판지 스크래처
      ctx.fillStyle = '#c89b6e';
      roundRect(ctx, -24, -12, 48, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#dbb88f';
      roundRect(ctx, -24, -14, 48, 7, 3);
      ctx.fill();
      ctx.strokeStyle = '#9c7149';
      ctx.lineWidth = 1.2;
      for (let sx = -18; sx <= 18; sx += 6) {
        ctx.beginPath();
        ctx.moveTo(sx, -7);
        ctx.lineTo(sx, 9);
        ctx.stroke();
      }
    } else if (prop.id === 'cattower') {
      // 원목 2단 캣타워
      ctx.fillStyle = '#a88462';
      roundRect(ctx, -27, 2, 54, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#d4b898';
      ctx.fillRect(-7, -50, 14, 54);
      ctx.fillStyle = '#b9936c';
      roundRect(ctx, -26, -58, 52, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#e7d3b7';
      roundRect(ctx, -20, -59, 40, 5, 2.5);
      ctx.fill();
      // 매다는 방울
      ctx.strokeStyle = '#8c6a4a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(18, -46);
      ctx.lineTo(18, -32);
      ctx.stroke();
      ctx.fillStyle = '#e4b55e';
      ctx.beginPath();
      ctx.arc(18 + Math.sin(this._elapsed * 2.4) * 2, -28, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.id === 'fishing_rod') {
      // 깃털 낚싯대
      ctx.strokeStyle = '#7b5e43';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.quadraticCurveTo(0, -26, 16 + wobble, -40);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16 + wobble, -40);
      ctx.lineTo(18 + wobble * 1.8 + Math.sin(this._elapsed * 5) * 3, -16);
      ctx.stroke();
      const lx = 18 + wobble * 1.8 + Math.sin(this._elapsed * 5) * 3;
      ctx.fillStyle = '#f28482';
      ctx.beginPath();
      ctx.ellipse(lx, -11, 5, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6c26b';
      ctx.beginPath();
      ctx.ellipse(lx + 3, -12, 2.4, 3.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawCat(ctx) {
    const c = this.cat;
    const isWalking = c.state === 'walk' || c.state === 'approach';
    const isSleeping = c.state === 'interact' && c.interactType === 'sleep';
    const isPlaying = c.state === 'interact' && (c.interactType === 'play' || c.interactType === 'scratch' || c.interactType === 'climb');

    const walkBounce = isWalking ? Math.abs(Math.sin(c.walkPhase)) * 5 : 0;
    const playHop = isPlaying ? Math.abs(Math.sin(this._elapsed * 9)) * 8 : 0;
    const tapHop = Math.sin(c.tapBounce * Math.PI) * 10;
    const breathScale = 1 + Math.sin(c.breathPhase) * 0.025;
    const squashY = 1 - Math.sin(Math.min(1, this._squash) * Math.PI) * 0.12;
    const squashX = 1 + Math.sin(Math.min(1, this._squash) * Math.PI) * 0.08;

    // 바닥 그림자
    ctx.fillStyle = 'rgba(42, 32, 24, 0.20)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 3, 30 - walkBounce * 0.6 - playHop * 0.4, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const breed = this.stage.breed;
    const prefix = BREED_SPRITE[breed] || 'calico';
    const cut = this._cutFor(c);
    const entry = this._spriteEntry(breed, cut);

    if (entry.state === 'loaded' && entry.natural.w > 0) {
      const frame = CUT_FRAME[cut] || CUT_FRAME.happy;
      const scaleFit = Math.min(frame.w / entry.natural.w, frame.h / entry.natural.h);
      const drawW = entry.natural.w * scaleFit;
      const drawH = entry.natural.h * scaleFit;
      const img = this._tintedSprite(prefix, cut, entry);

      ctx.save();
      ctx.translate(c.x, c.y - walkBounce - playHop - tapHop);
      // 좌우 반전 + 호흡/스쿼시 스케일 (발끝 기준)
      ctx.scale(c.facing * breathScale * squashX, breathScale * squashY);
      ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      return;
    }

    // 폴백: 수채화 스프라이트가 오기 전/실패 시 기존 도형 고양이
    this._drawCatVector(ctx);
  }

  _drawCatVector(ctx) {
    const c = this.cat;
    const palette = BREED_PALETTES[this.stage.breed] || BREED_PALETTES.calico;
    const isWalking = c.state === 'walk' || c.state === 'approach';
    const isSleeping = c.state === 'interact' && c.interactType === 'sleep';
    const isEating = c.state === 'interact' && c.interactType === 'eat';
    const isPlaying = c.state === 'interact' && (c.interactType === 'play' || c.interactType === 'scratch' || c.interactType === 'climb');

    const walkBounce = isWalking ? Math.abs(Math.sin(c.walkPhase)) * 5 : 0;
    const playHop = isPlaying ? Math.abs(Math.sin(this._elapsed * 9)) * 8 : 0;
    const tapHop = Math.sin(c.tapBounce * Math.PI) * 10;
    const breathScale = 1 + Math.sin(c.breathPhase) * 0.025;

    ctx.save();
    ctx.translate(c.x, c.y - walkBounce - playHop - tapHop);
    ctx.scale(c.facing, breathScale);

    // 꼬리
    const tailWag = Math.sin(c.tailPhase) * (isSleeping ? 2 : 8);
    ctx.strokeStyle = palette.sub;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.quadraticCurveTo(-28, -18 + tailWag, -22, -30 + tailWag);
    ctx.stroke();

    // 몸통 (웅크려 자기 vs 일반 자세)
    ctx.fillStyle = palette.body;
    ctx.beginPath();
    if (isSleeping) {
      ctx.ellipse(0, -10, 22, 13, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(-2, -16, 18, 14, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // 다리 (걷기 애니메이션)
    if (!isSleeping) {
      const step = isWalking ? Math.sin(c.walkPhase) * 4 : 0;
      ctx.fillStyle = palette.body;
      ctx.beginPath();
      ctx.ellipse(-10 + step, -3, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(8 - step, -3, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 머리
    const headX = isSleeping ? 10 : isEating ? 13 : 9;
    const headY = isSleeping ? -15 : isEating ? -18 : -29;

    // 귀
    ctx.fillStyle = palette.sub;
    ctx.beginPath();
    ctx.moveTo(headX - 11, headY - 8);
    ctx.lineTo(headX - 14, headY - 22);
    ctx.lineTo(headX - 2, headY - 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(headX + 2, headY - 12);
    ctx.lineTo(headX + 12, headY - 22);
    ctx.lineTo(headX + 12, headY - 7);
    ctx.closePath();
    ctx.fill();

    // 얼굴 원형
    ctx.fillStyle = palette.body;
    ctx.beginPath();
    ctx.ellipse(headX, headY, 15, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // 눈
    ctx.strokeStyle = palette.dark;
    ctx.fillStyle = palette.dark;
    ctx.lineWidth = 1.8;
    if (isSleeping || c.isBlinking) {
      ctx.beginPath();
      ctx.moveTo(headX - 6, headY - 1);
      ctx.lineTo(headX - 2, headY - 1);
      ctx.moveTo(headX + 4, headY - 1);
      ctx.lineTo(headX + 8, headY - 1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(headX - 4, headY - 2, 2.2, 0, Math.PI * 2);
      ctx.arc(headX + 6, headY - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 코
    ctx.fillStyle = palette.nose;
    ctx.beginPath();
    ctx.arc(headX + 2, headY + 2.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawFx(ctx) {
    for (const fx of this._fx) {
      const delay = fx.delay || 0;
      if (fx.life < delay) continue;
      const t = fx.life - delay;
      const total = Math.max(0.01, fx.maxLife - delay);
      const alpha = Math.max(0, 1 - t / total);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (fx.kind === 'ring') {
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fx.x, fx.y, fx.r, fx.r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'dust') {
        ctx.fillStyle = 'rgba(226, 205, 176, 0.75)';
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = 7 * (fx.scale || 1);
        const pop = 1 + Math.max(0, 1 - t / 0.18) * 0.5;
        if (fx.kind === 'heart') {
          ctx.fillStyle = '#e56b6f';
          heartPath(ctx, fx.x, fx.y, s * pop);
          ctx.fill();
        } else if (fx.kind === 'star') {
          ctx.fillStyle = '#f2b84b';
          starPath(ctx, fx.x, fx.y, s * 1.15 * pop);
          ctx.fill();
        } else if (fx.kind === 'sparkle') {
          ctx.fillStyle = '#ffe6a3';
          starPath(ctx, fx.x, fx.y, s * 0.85 * pop, 4);
          ctx.fill();
        } else if (fx.kind === 'note') {
          ctx.font = `700 ${Math.round(17 * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#c9713f';
          ctx.fillText('♪', fx.x, fx.y);
        } else if (fx.kind === 'zzz') {
          ctx.font = `700 ${Math.round(14 * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#6d8299';
          ctx.fillText('Zzz', fx.x, fx.y);
        } else if (fx.kind === 'curious') {
          ctx.font = `700 ${Math.round(17 * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#d98c3a';
          ctx.fillText('?', fx.x, fx.y);
        } else {
          ctx.font = `700 ${Math.round(16 * (fx.scale || 1))}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#d98c3a';
          ctx.fillText('?', fx.x, fx.y);
        }
      }
      ctx.restore();
    }
  }
}

export default AzitStage;
