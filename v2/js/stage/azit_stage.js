// azit_stage.js — 다마고치형 실시간 아지트 무대 엔진 (대선(@daeseon9)님 비서 모듈 원문 기반 · 5차 야외 아지트 개편)
// azit_stage.js
// 〈길냥이 메이커〉 다마고치형 실시간 아지트 스테이지 엔진 (ES Module)
//
// 4차 업그레이드 (2026-12-18)
//  · 도형 고양이 → 수채화 품종 스프라이트(assets/sprites/{품종}_{컷}.webp) 렌더링
//    좌우 반전 · 걷기 바운스 · 숨쉬기 스케일 · 그림자 · 상태별 표정 자동 전환 · 먼지 톡톡
//  · 쓰다듬기 시 하트/별/골골송 음표 파티클, 손맛 진동(haptics) 피드백
// 5차 업그레이드 (2026-12-18)
//  · 무대 배경을 〈길냥이 메이커〉 야외 골목길 비밀 아지트(쉼터)로 전면 개편
//    수채화 골목 일러스트(assets/art/bg/bg_alley_*.webp) 위에 한지 톤·계절·시간대·비 연출과
//    처마·매다는 한지 등불·담쟁이·돌바닥 디테일을 얹는다 (정적 배경은 오프스크린 캐시).
//  · 소품 5종(계단형 궤짝 쉼터·상자 담요 방석·통나무 스크래처·길냥이 급식소·강아지풀 낚싯대)도 골목 감성으로.
// 외부 API(onAction·onTapCat·setMood·setStage·attachWeatherFX·triggerPropAction)와
// 소품 id·actionType·좌표, TIME_THEMES(morning/sunset/night/rainy) 전환은 그대로입니다.

const LOGICAL_W = 390;
const LOGICAL_H = 480;
const FLOOR_TOP_Y = 290;
const FLOOR_BOTTOM_Y = 445;
const SPRITE_DIR = 'assets/sprites/';
const ALLEY_BG_DIR = 'assets/art/bg/';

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
    skyTop: '#b7dcf2',
    skyBottom: '#f6efdc',
    wallTop: '#f5ead6',
    wallBottom: '#e3cba8',
    floorTop: '#dcc4a0',
    floorBottom: '#b99d7c',
    ambientOverlay: 'rgba(255, 246, 222, 0.05)',
    sunbeam: 'rgba(255, 248, 210, 0.26)',
    lamp: 0,
    stars: 0,
  },
  sunset: {
    skyTop: '#7d6a9e',
    skyBottom: '#f7b27d',
    wallTop: '#f2d4b8',
    wallBottom: '#d9a57e',
    floorTop: '#c99a72',
    floorBottom: '#a87c5c',
    ambientOverlay: 'rgba(236, 126, 76, 0.09)',
    sunbeam: 'rgba(255, 176, 112, 0.28)',
    lamp: 0.7,
    stars: 0.12,
  },
  night: {
    skyTop: '#141a36',
    skyBottom: '#2d3b66',
    wallTop: '#4d526b',
    wallBottom: '#3d4159',
    floorTop: '#4a4640',
    floorBottom: '#36332f',
    ambientOverlay: 'rgba(20, 28, 58, 0.22)',
    sunbeam: 'rgba(176, 202, 255, 0.08)',
    lamp: 1,
    stars: 1,
  },
  rainy: {
    skyTop: '#62758a',
    skyBottom: '#9dafbf',
    wallTop: '#ccd2d8',
    wallBottom: '#b3bcc5',
    floorTop: '#9c9890',
    floorBottom: '#807d77',
    ambientOverlay: 'rgba(78, 98, 120, 0.14)',
    sunbeam: 'rgba(214, 228, 240, 0.08)',
    lamp: 0.32,
    stars: 0,
  },
};

/** 계절 팔레트 — 골목 풍경·가지·잎·눈·바닥 흩뿌림 색 */
const SEASON_SCENE = {
  spring: { hillFar: '#cfe0c6', hillNear: '#a9c79f', ground: '#b9d0ab', trunk: '#96775c', canopy: '#f7c3d2', canopy2: '#ffdbe4', accent: '#ffe6ee' },
  summer: { hillFar: '#a7c6a4', hillNear: '#6fa373', ground: '#7fae78', trunk: '#8a6a4e', canopy: '#5f9a63', canopy2: '#84b878', accent: '#d7ef9a' },
  autumn: { hillFar: '#e0c9a6', hillNear: '#c98055', ground: '#c79a6a', trunk: '#8d6a4c', canopy: '#d98243', canopy2: '#eab15c', accent: '#f6d59a' },
  winter: { hillFar: '#e7eef4', hillNear: '#cfdbe4', ground: '#eaf1f6', trunk: '#8b7666', canopy: '#dfe8ef', canopy2: '#f4f8fb', accent: '#ffffff' },
};

/**
 * v2.4.1 — 아지트 풀화면(100dvh) 개편.
 *  · 월드 좌표계는 390 × worldH (가로 390 고정, 세로는 화면 높이에 맞춘 균일 스케일).
 *  · 배경(390×480 수채화 씬)은 cover 로 확대해 화면 전체를 채우고,
 *    고양이·소품은 화면 중앙~중하단(세로 63%~74% 바닥 밴드)에 서서 하단 버튼에 가리지 않는다.
 *  · 소품 y 는 worldH 대비 비율(yFrac)로 두어 어떤 화면 높이에서도 같은 자리에 선다.
 *  · prop.y < anchorY 로 두어 고양이가 그 소품 앞(아래)에 섰을 때 스프라이트가 위에 그려지게 한다.
 */
const DEFAULT_PROPS = [
  { id: 'cattower', label: '나무 전망대', actionType: 'climb', x: 66, yFrac: 0.698, anchorDX: 38, anchorDY: 6, radius: 42 },
  { id: 'cushion', label: '방석', actionType: 'sleep', x: 196, yFrac: 0.675, anchorDX: 0, anchorDY: 4, radius: 34 },
  { id: 'scratcher', label: '스크래처', actionType: 'scratch', x: 318, yFrac: 0.710, anchorDX: -16, anchorDY: 6, radius: 32 },
  { id: 'bowl', label: '밥그릇', actionType: 'eat', x: 120, yFrac: 0.722, anchorDX: 12, anchorDY: 4, radius: 28 },
  { id: 'fishing_rod', label: '낚싯대', actionType: 'play', x: 262, yFrac: 0.728, anchorDX: -12, anchorDY: 4, radius: 30 },
];

/** v2.4.1 — 풀화면에서 고양이·소품을 살짝 키워 화면 비율에 맞춘다 */
const ENTITY_SCALE = 1.22;
/** 기본 월드 높이(390×844 기준). _handleResize 에서 실제 화면 높이로 갱신된다 */
const DEFAULT_WORLD_H = 844;
/** 고양이·소품이 서는 바닥 밴드(화면 높이 대비 비율) — 하단 버튼 영역(~78%) 위 */
const FLOOR_BAND_TOP = 0.63;
const FLOOR_BAND_BOTTOM = 0.74;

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

/** 이차 베지어 위의 점 (가지·잎 배치용) */
function quadPoint(x0, y0, cx, cy, x1, y1, t) {
  const u = 1 - t;
  return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
}

/** 수채화 잎 한 장 */
function leafShape(g, x, y, len, wid, rot, color) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-len / 2, 0);
  g.quadraticCurveTo(0, -wid, len / 2, 0);
  g.quadraticCurveTo(0, wid, -len / 2, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255, 248, 232, 0.35)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-len / 2 + 1, 0);
  g.lineTo(len / 2 - 1, 0);
  g.stroke();
  g.restore();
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
    // v2.4.1 — 풀화면 월드(390 × worldH) · 배경 cover 뷰 · 엔티티 스케일
    this.worldH = DEFAULT_WORLD_H;
    this.floorTop = Math.round(DEFAULT_WORLD_H * FLOOR_BAND_TOP);
    this.floorBottom = Math.round(DEFAULT_WORLD_H * FLOOR_BAND_BOTTOM);
    this.entityScale = ENTITY_SCALE;
    this.view = { scale: 1, dx: 0, dy: 0 };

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

    // 고양이 상태 — 화면 중앙~중하단(바닥 밴드 70%)에서 시작
    const startY = Math.round(DEFAULT_WORLD_H * 0.70);
    this.cat = {
      x: 195,
      y: startY,
      targetX: 195,
      targetY: startY,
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
    this._rainLines = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 53) % 430) - 16,
      y: (i * 41) % this.worldH,
      speed: 190 + (i % 4) * 34,
    }));
    this._snowFlakes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 47) % LOGICAL_W,
      y: (i * 59) % this.worldH,
      r: 1 + (i % 3) * 0.6,
      speed: 12 + (i % 5) * 7,
      sway: (i % 7) * 0.9,
    }));

    // 공기 중 꽃가루·먼지(빛줄기 속 부유물) — 골목 공기를 살아 있게
    this._motes = Array.from({ length: 18 }, (_, i) => ({
      x: 16 + ((i * 53) % (LOGICAL_W - 32)),
      y: 80 + ((i * 71) % (this.worldH - 120)),
      r: 0.7 + (i % 3) * 0.45,
      a: 0.05 + (i % 4) * 0.03,
      vx: 2 + (i % 5),
      vy: -2 - (i % 3),
      phase: (i * 1.7) % 6.28,
    }));

    // 스프라이트 · 배경 캐시
    this._sprites = new Map(); // `${prefix}|${cut}` → { img, state, natural }
    this._tints = new Map(); // `${prefix}|${cut}|${timeOfDay}` → canvas
    this._bgImages = new Map(); // 'bg_alley_*' → { img, state }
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
   * 야외 골목 아지트라 계절 파티클(꽃잎·낙엽·눈·반딧불)이 무대 전체에 내린다.
   * (예전 배경 때 잘라 두던 클리핑을 없앤다)
   */
  _applyWeatherClip() {
    const cv = this.weatherFX && this.weatherFX.canvas;
    if (!cv || !cv.style) return;
    cv.style.clipPath = 'none';
    cv.style.webkitClipPath = 'none';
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
    return this.cat.y - frame.h * (this.entityScale || 1) - 8 - extra;
  }

  /** QA·검증용 — 월드 좌표를 화면(client) 픽셀로 변환 */
  worldToClient(x, y) {
    if (!this.canvas) return null;
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + (x / LOGICAL_W) * r.width, y: r.top + (y / this.worldH) * r.height };
  }

  /** v2.4.1 — 소품 위치를 화면 높이(worldH) 기준 비율로 배치 */
  _layoutProps() {
    const H = this.worldH;
    for (const prop of this.stage.props) {
      if (!prop || prop.yFrac == null) continue;
      prop.y = Math.round(H * prop.yFrac);
      prop.anchorX = prop.x + (prop.anchorDX || 0);
      prop.anchorY = prop.y + (prop.anchorDY || 4);
    }
  }

  /** v2.4.1 — 리사이즈 후 고양이·목표 지점을 바닥 밴드 안으로 보정 */
  _clampCatToFloor() {
    const c = this.cat;
    if (!c) return;
    const minY = this.floorTop + 12;
    const maxY = this.floorBottom;
    c.y = Math.max(minY, Math.min(maxY, c.y));
    c.targetY = Math.max(minY, Math.min(maxY, c.targetY));
    c.x = Math.max(40, Math.min(LOGICAL_W - 40, c.x));
    c.targetX = Math.max(40, Math.min(LOGICAL_W - 40, c.targetX));
  }

  /** v2.4.1 — 화면 높이가 바뀌면 부유·빗줄기·눈 입자를 새 월드 높이에 다시 흩뿌린다 */
  _scatterParticles() {
    const H = this.worldH;
    for (let i = 0; i < this._rainLines.length; i++) {
      const r = this._rainLines[i];
      r.y = (i * 41) % H;
      r.x = ((i * 53) % 430) - 16;
    }
    for (let i = 0; i < this._snowFlakes.length; i++) {
      const f = this._snowFlakes[i];
      f.y = (i * 59) % H;
      f.x = (i * 47) % LOGICAL_W;
    }
    for (let i = 0; i < this._motes.length; i++) {
      const m = this._motes[i];
      m.y = 80 + ((i * 71) % Math.max(1, H - 120));
    }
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
    // v2.4.1 — 풀화면(100dvh) 월드는 390 × worldH, 가로·세로 같은 균일 스케일로 그린다
    const prevWorldH = this.worldH;
    this.worldH = cssH / this.scale;
    // 390×480 수채화 씬을 풀화면에 cover 로 확대(가운데 정렬)해 채운다
    const bs = Math.max(1, this.worldH / LOGICAL_H);
    this.view = { scale: bs, dx: (LOGICAL_W - LOGICAL_W * bs) / 2, dy: (this.worldH - LOGICAL_H * bs) / 2 };
    // 고양이·소품이 서는 바닥 밴드(화면 63%~74%) — 하단 플로팅 버튼에 가리지 않는다
    this.floorTop = Math.round(this.worldH * FLOOR_BAND_TOP);
    this.floorBottom = Math.round(this.worldH * FLOOR_BAND_BOTTOM);

    this.canvas.width = Math.round(cssW * this.dpr);
    this.canvas.height = Math.round(cssH * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr * this.scale, 0, 0, this.dpr * this.scale, 0, 0);
    }
    this._layoutProps();
    this._clampCatToFloor();
    if (Math.abs(prevWorldH - this.worldH) > 0.5) this._scatterParticles();
  }

  _handlePointerDown(e) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const ly = ((e.clientY - rect.top) / rect.height) * this.worldH;
    const es = this.entityScale || 1;

    // 1) 고양이 터치 판정
    const dxCat = lx - this.cat.x;
    const dyCat = ly - (this.cat.y - 30 * es);
    const catR = 44 * es;
    if (dxCat * dxCat + dyCat * dyCat <= catR * catR) {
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
      const pr = prop.radius * es;
      if (dx * dx + dy * dy <= pr * pr) {
        this._spawnTapRing(prop.x, prop.y);
        this._moveToProp(prop, 'user_tap');
        return;
      }
    }

    // 3) 바닥/화면 터치 -> 고개 돌리고 다가오기
    const clampedX = Math.max(36, Math.min(LOGICAL_W - 36, lx));
    const clampedY = Math.max(this.floorTop + 12, Math.min(this.floorBottom, ly));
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

    // 골목 빗줄기 (rainy 시간대 — 무대 전체)
    if (this.stage.timeOfDay === 'rainy') {
      for (const r of this._rainLines) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.22 * dt;
        if (r.y > this.worldH) {
          r.y = -12;
          r.x = Math.random() * (LOGICAL_W + 40);
        }
      }
    }
    // 눈송이 (winter · weatherFX 없을 때의 폴백)
    if (this.stage.season === 'winter') {
      for (const f of this._snowFlakes) {
        f.y += f.speed * dt;
        f.x += Math.sin(this._elapsed * 0.8 + f.sway) * dt * 6;
        if (f.y > this.worldH) {
          f.y = -4;
          f.x = Math.random() * LOGICAL_W;
        }
      }
    }

    // 꽃가루·먼지 부유
    for (const m of this._motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x > LOGICAL_W - 16) m.x = 16;
      if (m.y < 70) m.y = this.worldH - 40;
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
    this.cat.targetY = this.floorTop + 22 + Math.random() * Math.max(8, this.floorBottom - this.floorTop - 36);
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

  /* ---------------------------------------------------------------- 배경 (야외 골목 비밀 아지트 · 수채화 한지 톤 · 오프스크린 캐시) */

  /** 시간대·계절에 맞는 수채화 골목 배경 키 (assets/art/bg/*.webp) */
  _bgKeyFor() {
    const { season, timeOfDay } = this.stage;
    if (timeOfDay === 'rainy') return 'bg_alley_rainy';
    if (timeOfDay === 'night') return 'bg_alley_night';
    if (timeOfDay === 'sunset') return season === 'winter' ? 'bg_alley_winter' : 'bg_alley_afternoon';
    const bySeason = { spring: 'bg_alley_spring', summer: 'bg_alley_summer', autumn: 'bg_alley_autumn', winter: 'bg_alley_winter' };
    return bySeason[season] || 'bg_alley_spring';
  }

  _bgEntry(key) {
    let e = this._bgImages.get(key);
    if (e) return e;
    const img = new Image();
    e = { img, state: 'loading' };
    img.onload = () => {
      e.state = 'loaded';
      if (this._bgKeyFor() === key) this._backdropKey = '';
    };
    img.onerror = () => {
      e.state = 'error';
    };
    img.src = `${ALLEY_BG_DIR}${key}.webp`;
    this._bgImages.set(key, e);
    return e;
  }

  _ensureBackdrop(theme) {
    const key = `${this.stage.season}|${this.stage.timeOfDay}|${this._bgKeyFor()}`;
    if (this._backdrop && this._backdropKey === key) return this._backdrop;
    const c = document.createElement('canvas');
    const s = 2;
    c.width = LOGICAL_W * s;
    c.height = LOGICAL_H * s;
    const g = c.getContext('2d');
    g.scale(s, s);
    this._paintAlley(g, theme);
    this._backdrop = c;
    this._backdropKey = key;
    return c;
  }

  /** 야외 골목 비밀 아지트 배경 한 장을 그린다 (정적 → 캐시) */
  _paintAlley(g, theme) {
    const season = this.stage.season;
    const tod = this.stage.timeOfDay;
    const scene = SEASON_SCENE[season] || SEASON_SCENE.spring;
    const rnd = mulberry32(20261218);

    // 1) 수채화 골목 일러스트 — cover 로 390×480을 꽉 채운다
    const entry = this._bgEntry(this._bgKeyFor());
    if (entry.state === 'loaded' && entry.img.naturalWidth > 0) {
      const img = entry.img;
      const sc = Math.max(LOGICAL_W / img.naturalWidth, LOGICAL_H / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      g.drawImage(img, (LOGICAL_W - dw) / 2, (LOGICAL_H - dh) / 2, dw, dh);
    } else {
      this._paintAlleyFallback(g, theme, scene);
    }

    // 2) 한지 워시 — 일러스트를 눅이고 한지 수채화 톤으로 통일 (섬유 결)
    g.fillStyle = 'rgba(251, 245, 232, 0.10)';
    g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    g.lineWidth = 1;
    for (let i = 0; i < 110; i++) {
      const x = rnd() * LOGICAL_W;
      const y = rnd() * LOGICAL_H;
      const len = 5 + rnd() * 13;
      const a = rnd() * 0.06 + 0.015;
      g.strokeStyle = `rgba(150, 118, 80, ${a.toFixed(3)})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y + (rnd() - 0.5) * 3);
      g.stroke();
    }

    // 3) 시간대 분위기 (아침 햇살 · 노을 · 밤 별·달·가로등 · 비 젖은 바닥)
    this._paintTimeMood(g, theme, tod);

    // 4) 계절 손길 (봄 벚꽃 가지 · 여름 초록 잎 · 가을 단풍 가지 · 겨울 눈 + 바닥 흩뿌림)
    this._paintSeasonTouch(g, theme, season, tod, scene, rnd);

    // 5) 처마 프레임 (나무 서까래·기와 끝·담쟁이·매다는 한지 등불)
    this._paintShelterEave(g, theme, season);

    // 6) 골목 땅바닥 디테일 (풀숲·자갈·물웅덩이)
    this._paintAlleyGround(g, theme, season, tod, rnd);

    // 7) 비네트
    const vig = g.createRadialGradient(LOGICAL_W / 2, LOGICAL_H * 0.44, 150, LOGICAL_W / 2, LOGICAL_H * 0.5, 360);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, tod === 'night' ? 'rgba(8, 10, 26, 0.42)' : 'rgba(60, 40, 22, 0.22)');
    g.fillStyle = vig;
    g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
  }

  /** 배경 이미지가 로드되기 전 한 프레임용 간단 폴백 (하늘·지붕선·담벽·돌바닥) */
  _paintAlleyFallback(g, theme, scene) {
    const sky = g.createLinearGradient(0, 0, 0, FLOOR_TOP_Y);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    g.fillStyle = sky;
    g.fillRect(0, 0, LOGICAL_W, FLOOR_TOP_Y);

    // 먼 지붕선
    g.fillStyle = 'rgba(86, 78, 84, 0.55)';
    g.beginPath();
    g.moveTo(0, 168);
    g.lineTo(70, 128);
    g.lineTo(128, 152);
    g.lineTo(196, 112);
    g.lineTo(268, 146);
    g.lineTo(322, 120);
    g.lineTo(390, 150);
    g.lineTo(390, 200);
    g.lineTo(0, 200);
    g.closePath();
    g.fill();

    // 담벼락
    const wall = g.createLinearGradient(0, 150, 0, FLOOR_TOP_Y);
    wall.addColorStop(0, theme.wallTop);
    wall.addColorStop(1, theme.wallBottom);
    g.fillStyle = wall;
    g.fillRect(0, 164, LOGICAL_W, FLOOR_TOP_Y - 164);
    g.strokeStyle = 'rgba(120, 92, 68, 0.22)';
    g.lineWidth = 1;
    for (let y = 178; y < FLOOR_TOP_Y; y += 14) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(LOGICAL_W, y);
      g.stroke();
    }

    // 돌바닥
    const floor = g.createLinearGradient(0, FLOOR_TOP_Y, 0, LOGICAL_H);
    floor.addColorStop(0, theme.floorTop);
    floor.addColorStop(1, theme.floorBottom);
    g.fillStyle = floor;
    g.fillRect(0, FLOOR_TOP_Y, LOGICAL_W, LOGICAL_H - FLOOR_TOP_Y);
    g.strokeStyle = 'rgba(80, 66, 54, 0.16)';
    for (let i = 0; i < 6; i++) {
      const y = FLOOR_TOP_Y + 14 + i * 30;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(120, y + 6, 260, y - 6, LOGICAL_W, y + 3);
      g.stroke();
    }
    // 지붕선·담벽에 계절 색 살짝
    if (scene && scene.canopy) {
      g.fillStyle = rgba(scene.canopy, 0.25);
      g.fillRect(0, 164, LOGICAL_W, 12);
    }
  }

  /** 시간대 분위기 — 아침 햇살 / 노을 / 밤하늘·별·달·가로등 / 비 젖은 골목 */
  _paintTimeMood(g, theme, tod) {
    if (tod === 'morning') {
      const beam = g.createLinearGradient(0, 0, 300, 360);
      beam.addColorStop(0, 'rgba(255, 246, 206, 0.34)');
      beam.addColorStop(0.45, 'rgba(255, 244, 210, 0.10)');
      beam.addColorStop(1, 'rgba(255, 244, 210, 0)');
      g.fillStyle = beam;
      g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      // 아침 햇살이 떨어지는 돌바닥 얼룩
      g.fillStyle = 'rgba(255, 240, 190, 0.12)';
      for (const [x, y, rx, ry] of [[120, 345, 66, 18], [272, 392, 54, 14], [206, 436, 70, 15]]) {
        g.beginPath();
        g.ellipse(x, y, rx, ry, -0.12, 0, Math.PI * 2);
        g.fill();
      }
    } else if (tod === 'sunset') {
      const glow = g.createLinearGradient(0, 0, 0, 250);
      glow.addColorStop(0, 'rgba(255, 146, 84, 0.34)');
      glow.addColorStop(0.45, 'rgba(214, 116, 106, 0.16)');
      glow.addColorStop(1, 'rgba(120, 76, 110, 0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, LOGICAL_W, 260);
      const sun = g.createRadialGradient(304, 66, 3, 304, 66, 130);
      sun.addColorStop(0, 'rgba(255, 226, 160, 0.85)');
      sun.addColorStop(0.35, 'rgba(255, 178, 104, 0.42)');
      sun.addColorStop(1, 'rgba(255, 178, 104, 0)');
      g.fillStyle = sun;
      g.fillRect(160, 0, 230, 220);
      // 노을이 번지는 땅바닥
      const land = g.createLinearGradient(0, FLOOR_TOP_Y - 20, 0, LOGICAL_H);
      land.addColorStop(0, 'rgba(255, 168, 98, 0.24)');
      land.addColorStop(0.5, 'rgba(240, 140, 92, 0.09)');
      land.addColorStop(1, 'rgba(120, 70, 80, 0.10)');
      g.fillStyle = land;
      g.fillRect(0, FLOOR_TOP_Y - 20, LOGICAL_W, LOGICAL_H - FLOOR_TOP_Y + 20);
    } else if (tod === 'night') {
      // 밤 청람색 워시
      const dark = g.createLinearGradient(0, 0, 0, LOGICAL_H);
      dark.addColorStop(0, 'rgba(14, 20, 48, 0.36)');
      dark.addColorStop(0.55, 'rgba(20, 26, 58, 0.22)');
      dark.addColorStop(1, 'rgba(13, 15, 32, 0.34)');
      g.fillStyle = dark;
      g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      // 별빛
      const rnd = mulberry32(777);
      for (let i = 0; i < 30; i++) {
        const sx = 12 + rnd() * (LOGICAL_W - 24);
        const sy = 40 + rnd() * 84;
        const sr = 0.6 + rnd() * 0.9;
        g.fillStyle = `rgba(255, 250, 216, ${(0.42 + rnd() * 0.45).toFixed(2)})`;
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }
      for (const [sx, sy, ss] of [[96, 58, 3.4], [262, 52, 3.0], [348, 78, 2.6]]) {
        g.fillStyle = 'rgba(255, 250, 220, 0.82)';
        starPath(g, sx, sy, ss, 4);
        g.fill();
      }
      // 달빛
      const moonGlow = g.createRadialGradient(322, 44, 2, 322, 44, 52);
      moonGlow.addColorStop(0, 'rgba(255, 247, 206, 0.55)');
      moonGlow.addColorStop(0.45, 'rgba(255, 244, 200, 0.18)');
      moonGlow.addColorStop(1, 'rgba(255, 244, 200, 0)');
      g.fillStyle = moonGlow;
      g.fillRect(260, 0, 130, 110);
      g.fillStyle = 'rgba(255, 246, 205, 0.95)';
      g.beginPath();
      g.arc(322, 44, 11, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(240, 226, 180, 0.5)';
      g.beginPath();
      g.arc(318, 41, 2.4, 0, Math.PI * 2);
      g.arc(326, 48, 1.8, 0, Math.PI * 2);
      g.fill();
      // 골목 가로등 불빛 (bg_alley_night 의 등불 위치)
      this._warmGlow(g, 150, 144, 96, 0.8);
      g.fillStyle = 'rgba(255, 214, 140, 0.20)';
      g.beginPath();
      g.ellipse(150, 308, 64, 18, 0, 0, Math.PI * 2);
      g.fill();
    } else if (tod === 'rainy') {
      const cool = g.createLinearGradient(0, 0, 0, LOGICAL_H);
      cool.addColorStop(0, 'rgba(92, 114, 140, 0.26)');
      cool.addColorStop(0.5, 'rgba(80, 98, 122, 0.14)');
      cool.addColorStop(1, 'rgba(60, 76, 96, 0.24)');
      g.fillStyle = cool;
      g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      // 젖은 바닥 반짝임
      const wet = g.createLinearGradient(0, FLOOR_TOP_Y - 10, 0, LOGICAL_H);
      wet.addColorStop(0, 'rgba(214, 230, 244, 0.16)');
      wet.addColorStop(0.4, 'rgba(196, 216, 236, 0.06)');
      wet.addColorStop(1, 'rgba(150, 170, 190, 0.12)');
      g.fillStyle = wet;
      g.fillRect(0, FLOOR_TOP_Y - 10, LOGICAL_W, LOGICAL_H - FLOOR_TOP_Y + 10);
      // 물웅덩이 + 잔물결
      for (const [px, py, rx, ry] of [[128, 356, 54, 12], [268, 408, 46, 10], [72, 438, 44, 9], [332, 350, 30, 7]]) {
        g.fillStyle = 'rgba(198, 220, 240, 0.22)';
        g.beginPath();
        g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(px, py, rx * 0.62, ry * 0.62, 0, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.ellipse(px + 4, py, rx * 0.24, ry * 0.34, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }

  _warmGlow(g, x, y, r, strength) {
    const lg = g.createRadialGradient(x, y, 2, x, y, r);
    lg.addColorStop(0, `rgba(255, 218, 138, ${(0.85 * strength).toFixed(2)})`);
    lg.addColorStop(0.4, `rgba(255, 186, 96, ${(0.34 * strength).toFixed(2)})`);
    lg.addColorStop(1, 'rgba(255, 186, 96, 0)');
    g.fillStyle = lg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /** 계절 손길 — 가지/잎(봄·여름·가을) + 겨울 눈 + 바닥 흩뿌림 */
  _paintSeasonTouch(g, theme, season, tod, scene, rnd) {
    const seasonArt = tod === 'morning';

    // 1) 시간대 일러스트(노을·밤·비) 위에는 계절 가지를 얹어 계절감을 살린다
    if (!seasonArt && season !== 'winter') {
      const [x0, y0, cx, cy, x1, y1] = [396, 2, 318, 16, 250, 62];
      g.strokeStyle = 'rgba(96, 68, 52, 0.78)';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1);
      g.stroke();
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(326, 22);
      g.quadraticCurveTo(296, 40, 270, 30);
      g.stroke();

      if (season === 'spring') {
        const cols = ['#f6bccb', '#ffd7e2', '#f4a7bd', '#ffe7ee'];
        for (let i = 0; i < 26; i++) {
          const t = 0.06 + rnd() * 0.94;
          const [bx, by] = quadPoint(x0, y0, cx, cy, x1, y1, t);
          const px = bx + (rnd() - 0.5) * 34;
          const py = by + (rnd() - 0.5) * 26 + (t > 0.6 ? -4 : 2);
          const r = 4 + rnd() * 4.4;
          g.fillStyle = cols[(rnd() * cols.length) | 0];
          for (let p = 0; p < 5; p++) {
            const a = (Math.PI * 2 * p) / 5 + rnd();
            g.beginPath();
            g.ellipse(px + Math.cos(a) * r * 0.62, py + Math.sin(a) * r * 0.62, r * 0.62, r * 0.5, a, 0, Math.PI * 2);
            g.fill();
          }
          g.fillStyle = 'rgba(255, 240, 178, 0.9)';
          g.beginPath();
          g.arc(px, py, r * 0.24, 0, Math.PI * 2);
          g.fill();
        }
      } else if (season === 'summer') {
        const cols = ['#5f9a63', '#79ae6b', '#4f8a58', '#93c07c'];
        for (let i = 0; i < 24; i++) {
          const t = 0.08 + rnd() * 0.92;
          const [bx, by] = quadPoint(x0, y0, cx, cy, x1, y1, t);
          const px = bx + (rnd() - 0.5) * 30;
          const py = by + (rnd() - 0.5) * 24;
          leafShape(g, px, py, 14 + rnd() * 10, 5 + rnd() * 3, rnd() * Math.PI, cols[(rnd() * cols.length) | 0]);
        }
      } else if (season === 'autumn') {
        const cols = ['#d98243', '#eab15c', '#c9682f', '#f0c06a'];
        for (let i = 0; i < 22; i++) {
          const t = 0.08 + rnd() * 0.92;
          const [bx, by] = quadPoint(x0, y0, cx, cy, x1, y1, t);
          const px = bx + (rnd() - 0.5) * 30;
          const py = by + (rnd() - 0.5) * 24;
          leafShape(g, px, py, 12 + rnd() * 8, 5 + rnd() * 3, rnd() * Math.PI, cols[(rnd() * cols.length) | 0]);
        }
        // 감 몇 알
        for (const [px, py] of [[286, 40], [310, 34], [268, 52]]) {
          g.fillStyle = '#e8863a';
          g.beginPath();
          g.arc(px, py, 5.5, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(255, 226, 170, 0.6)';
          g.beginPath();
          g.arc(px - 1.6, py - 1.8, 1.8, 0, Math.PI * 2);
          g.fill();
        }
      }
    }

    // 2) 겨울 — 서늘한 눈 워시 + 눈더미 + 흩날리는 눈결
    if (season === 'winter') {
      const frost = g.createLinearGradient(0, 0, 0, LOGICAL_H);
      frost.addColorStop(0, 'rgba(226, 240, 250, 0.20)');
      frost.addColorStop(0.45, 'rgba(226, 240, 250, 0.05)');
      frost.addColorStop(1, 'rgba(238, 246, 252, 0.18)');
      g.fillStyle = frost;
      g.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      // 양쪽 모서리 눈더미 (겹겹이 쌓인 수채화 눈 봉우리)
      const drifts = [
        [-6, 478, 58, 22], [26, 474, 30, 16], [58, 482, 30, 11],
        [396, 476, 56, 23], [362, 472, 30, 17], [332, 484, 28, 10],
      ];
      for (const [cx, cy, rx, ry] of drifts) {
        g.fillStyle = 'rgba(240, 247, 253, 0.62)';
        g.beginPath();
        g.ellipse(cx, cy + 2, rx * 1.06, ry * 1.06, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(248, 252, 255, 0.88)';
        g.beginPath();
        g.ellipse(cx - rx * 0.08, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = 'rgba(190, 214, 236, 0.30)';
      g.beginPath();
      g.ellipse(28, 476, 34, 6, 0, 0, Math.PI * 2);
      g.ellipse(360, 474, 32, 6, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let i = 0; i < 26; i++) {
        g.beginPath();
        g.arc(rnd() * LOGICAL_W, 60 + rnd() * 380, 0.8 + rnd() * 1.4, 0, Math.PI * 2);
        g.fill();
      }
    }

    // 3) 바닥 흩뿌림 — 봄 꽃잎 / 여름 풀숲 / 가을 낙엽
    if (season === 'spring') {
      const cols = ['#f7c3d2', '#ffdbe4', '#f2a8bc', '#ffeaf0'];
      for (let i = 0; i < 22; i++) {
        const px = rnd() * LOGICAL_W;
        const py = FLOOR_TOP_Y + 6 + rnd() * (LOGICAL_H - FLOOR_TOP_Y - 12);
        g.save();
        g.translate(px, py);
        g.rotate(rnd() * Math.PI);
        g.fillStyle = cols[(rnd() * cols.length) | 0];
        g.globalAlpha = 0.78;
        g.beginPath();
        g.ellipse(0, 0, 4.2, 2.1, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    } else if (season === 'autumn') {
      const cols = ['#d98243', '#eab15c', '#c9682f', '#b85c34'];
      for (let i = 0; i < 22; i++) {
        const px = rnd() * LOGICAL_W;
        const py = FLOOR_TOP_Y + 8 + rnd() * (LOGICAL_H - FLOOR_TOP_Y - 16);
        leafShape(g, px, py, 7 + rnd() * 5, 2.6 + rnd() * 1.6, rnd() * Math.PI, cols[(rnd() * cols.length) | 0]);
      }
    } else if (season === 'summer') {
      for (let i = 0; i < 16; i++) {
        const edge = i % 2 === 0;
        const px = edge ? 6 + rnd() * 46 : LOGICAL_W - 6 - rnd() * 46;
        const py = FLOOR_TOP_Y + 40 + rnd() * (LOGICAL_H - FLOOR_TOP_Y - 44);
        g.strokeStyle = rgba(scene.canopy, 0.85);
        g.lineWidth = 1.6;
        g.lineCap = 'round';
        for (let b = 0; b < 3; b++) {
          g.beginPath();
          g.moveTo(px, py);
          g.quadraticCurveTo(px + (rnd() - 0.5) * 8, py - 5, px + (rnd() - 0.5) * 12, py - 9 - rnd() * 5);
          g.stroke();
        }
      }
    }
  }

  /** 처마 프레임 — 위쪽에 나무 서까래·기와 끝·담쟁이·매다는 한지 등불 */
  _paintShelterEave(g, theme, season) {
    // 처마 아래 그늘
    const shade = g.createLinearGradient(0, 30, 0, 86);
    shade.addColorStop(0, 'rgba(44, 30, 20, 0.34)');
    shade.addColorStop(1, 'rgba(44, 30, 20, 0)');
    g.fillStyle = shade;
    g.fillRect(0, 30, LOGICAL_W, 58);

    // 기와 끝 줄 (은은한 물결)
    g.fillStyle = '#4b3a30';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(LOGICAL_W, 0);
    g.lineTo(LOGICAL_W, 22);
    for (let x = LOGICAL_W; x > 0; x -= 22) {
      g.quadraticCurveTo(x - 11, 34, x - 22, 22);
    }
    g.closePath();
    g.fill();
    for (let x = 11; x < LOGICAL_W; x += 22) {
      g.fillStyle = '#5f4a3b';
      g.beginPath();
      g.ellipse(x, 25, 10, 7.4, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(222, 196, 158, 0.34)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(x, 25, 6, 4.2, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(30, 22, 16, 0.45)';
      g.beginPath();
      g.arc(x, 25, 2, 0, Math.PI * 2);
      g.fill();
    }

    // 나무 서까래 빔
    g.fillStyle = '#8a6544';
    g.fillRect(0, 33, LOGICAL_W, 9);
    g.fillStyle = 'rgba(255, 226, 182, 0.30)';
    g.fillRect(0, 33, LOGICAL_W, 2);
    g.strokeStyle = 'rgba(70, 48, 32, 0.30)';
    g.lineWidth = 1;
    for (let x = 22; x < LOGICAL_W; x += 58) {
      g.beginPath();
      g.moveTo(x, 35);
      g.lineTo(x + 16, 35);
      g.stroke();
    }
    g.fillStyle = 'rgba(40, 28, 20, 0.35)';
    g.fillRect(0, 42, LOGICAL_W, 2);

    // 겨울엔 처마 위에 눈
    if (season === 'winter') {
      g.fillStyle = 'rgba(246, 251, 255, 0.95)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 10);
      for (let x = 0; x < LOGICAL_W; x += 26) {
        g.quadraticCurveTo(x + 13, 18 + ((x * 7) % 5), x + 26, 9 + ((x * 3) % 4));
      }
      g.lineTo(LOGICAL_W, 0);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(198, 220, 240, 0.35)';
      g.beginPath();
      g.moveTo(0, 9);
      for (let x = 0; x < LOGICAL_W; x += 26) {
        g.quadraticCurveTo(x + 13, 18 + ((x * 7) % 5), x + 26, 9 + ((x * 3) % 4));
      }
      g.lineTo(LOGICAL_W, 13);
      g.lineTo(0, 13);
      g.closePath();
      g.fill();
    }

    // 담쟁이 덩굴 (처마 끝에서 늘어짐)
    const vineCols =
      season === 'autumn'
        ? ['#c9803f', '#d9954c', '#b96a34']
        : season === 'winter'
          ? ['#8b7666', '#a18b76']
          : season === 'spring'
            ? ['#86b06e', '#a2c783', '#79a565']
            : ['#5f9a63', '#7fb171', '#4f8a58'];
    const strands = [[34, 96, 0.0], [52, 74, 0.6], [16, 62, 1.1]];
    for (const [vx, vlen, ph] of strands) {
      g.strokeStyle = season === 'winter' ? 'rgba(120, 100, 84, 0.8)' : 'rgba(96, 112, 70, 0.8)';
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(vx, 42);
      g.quadraticCurveTo(vx + 6, 42 + vlen * 0.5, vx - 4, 42 + vlen);
      g.stroke();
      const n = season === 'winter' ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / (n + 1);
        const lx = vx + Math.sin(t * 2.6 + ph) * 5 + (i % 2 === 0 ? -8 : 8);
        const ly = 42 + vlen * t;
        leafShape(g, lx, ly, 9 + (i % 2) * 3, 3.4 + (i % 3) * 0.8, (i % 2 === 0 ? -0.7 : 0.7) + i * 0.2, vineCols[i % vineCols.length]);
      }
    }

    // 매다는 한지 등불 (골목 아지트의 작은 등불)
    const lx = 330;
    const ly = 70;
    g.strokeStyle = 'rgba(70, 50, 34, 0.85)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(lx, 42);
    g.lineTo(lx, 54);
    g.stroke();
    if (theme.lamp > 0.05) {
      this._warmGlow(g, lx, ly, 86, theme.lamp);
      g.fillStyle = `rgba(255, 206, 130, ${(0.22 * theme.lamp).toFixed(2)})`;
      g.beginPath();
      g.ellipse(lx - 26, 360, 78, 20, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#6b4a34';
    g.fillRect(lx - 8, 53, 16, 4);
    g.fillStyle = theme.lamp > 0.5 ? '#ffe3a6' : theme.lamp > 0.1 ? '#f3d596' : '#e9d9b8';
    g.beginPath();
    g.ellipse(lx, ly, 12, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(150, 104, 60, 0.45)';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(lx, ly, 7.5, 14, 0, 0, Math.PI * 2);
    g.moveTo(lx, ly - 14.5);
    g.lineTo(lx, ly + 14.5);
    g.stroke();
    g.fillStyle = '#6b4a34';
    g.fillRect(lx - 7, 83, 14, 4);
    g.strokeStyle = '#c95a4a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(lx, 87);
    g.lineTo(lx - 1, 97);
    g.moveTo(lx - 4, 88);
    g.lineTo(lx - 5, 96);
    g.moveTo(lx + 4, 88);
    g.lineTo(lx + 5, 96);
    g.stroke();
  }

  /** 골목 땅바닥 디테일 — 이끼·풀숲·자갈·물기 */
  _paintAlleyGround(g, theme, season, tod, rnd) {
    // 돌바닥 경계에 살짝 깔리는 흙빛
    const edge = g.createLinearGradient(0, FLOOR_TOP_Y - 14, 0, FLOOR_TOP_Y + 26);
    edge.addColorStop(0, 'rgba(120, 96, 70, 0.20)');
    edge.addColorStop(1, 'rgba(120, 96, 70, 0)');
    g.fillStyle = edge;
    g.fillRect(0, FLOOR_TOP_Y - 14, LOGICAL_W, 40);

    if (season !== 'winter') {
      const grassCol =
        season === 'autumn' ? 'rgba(150, 128, 70, 0.85)' : season === 'spring' ? 'rgba(120, 150, 90, 0.85)' : 'rgba(88, 132, 78, 0.85)';
      for (const cx of [10, LOGICAL_W - 12]) {
        for (let i = 0; i < 5; i++) {
          const gx = cx + (rnd() - 0.5) * 22;
          const gy = LOGICAL_H - 8 - rnd() * 8;
          g.strokeStyle = grassCol;
          g.lineWidth = 1.5;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(gx, gy);
          g.quadraticCurveTo(gx + (rnd() - 0.5) * 6, gy - 7, gx + (rnd() - 0.5) * 10, gy - 13 - rnd() * 5);
          g.stroke();
        }
      }
    }
    // 작은 자갈 몇 개
    for (let i = 0; i < 7; i++) {
      const px = 20 + rnd() * (LOGICAL_W - 40);
      const py = FLOOR_TOP_Y + 30 + rnd() * (LOGICAL_H - FLOOR_TOP_Y - 40);
      g.fillStyle = 'rgba(110, 96, 82, 0.30)';
      g.beginPath();
      g.ellipse(px, py, 2.2 + rnd() * 1.8, 1.3 + rnd() * 1.0, rnd(), 0, Math.PI * 2);
      g.fill();
    }
    // 비 오는 날 물기 어린 반사광
    if (tod === 'rainy') {
      g.fillStyle = 'rgba(230, 242, 252, 0.10)';
      g.beginPath();
      g.ellipse(196, 430, 150, 26, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  _paintFloor(g, theme) {
    // (하위 호환용 빈 훅 — 배경은 _paintAlley 에서 한 번에 그린다)
  }

  // --- 렌더링 ---

  _render(ctx) {
    const theme = TIME_THEMES[this.stage.timeOfDay] || TIME_THEMES.morning;
    const bg = this._ensureBackdrop(theme);
    // v2.4.1 — 풀화면(100dvh): 390×480 수채화 골목 씬을 cover 로 확대해 화면 전체를 꽉 채운다
    const v = this.view;
    ctx.fillStyle = '#e9dcc4';
    ctx.fillRect(0, 0, LOGICAL_W, this.worldH);
    ctx.drawImage(bg, v.dx, v.dy, LOGICAL_W * v.scale, LOGICAL_H * v.scale);

    // 야외 날씨 오버레이 (빗줄기·처마 물방울·눈 폴백)
    this._drawAlleyWeather(ctx, theme);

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
    ctx.fillRect(0, 0, LOGICAL_W, this.worldH);
  }

  _drawAlleyWeather(ctx, theme) {
    if (this.stage.timeOfDay === 'rainy') {
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 234, 248, 0.42)';
      ctx.lineWidth = 1.1;
      for (const r of this._rainLines) {
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 3.4, r.y + 13);
        ctx.stroke();
      }
      ctx.restore();
      // 처마 끝에서 떨어지는 물방울 — 처마·바닥은 배경 씬(390×480) 좌표를 cover 뷰로 변환한다
      const v = this.view;
      const xs = [30, 84, 140, 198, 252, 304, 360];
      const yTop = 44 * v.scale + v.dy;
      const yBot = FLOOR_TOP_Y * v.scale + v.dy;
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i] * v.scale + v.dx;
        if (x < -8 || x > LOGICAL_W + 8) continue;
        const p = (this._elapsed * 0.8 + i * 0.17) % 1;
        const y = yTop + p * Math.max(12, yBot - yTop - 8);
        const a = 0.62 * (1 - p * 0.45);
        ctx.strokeStyle = `rgba(226, 240, 252, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 1, y + 9);
        ctx.stroke();
        if (p > 0.93) {
          const t = (p - 0.93) / 0.07;
          ctx.strokeStyle = `rgba(232, 244, 252, ${(0.55 * (1 - t)).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(x, yBot + (i % 3) * 16 + 8, 4 + t * 9, 1.6 + t * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    if (this.stage.season === 'winter' && !this.weatherFX) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (const f of this._snowFlakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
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
    ctx.scale(this.entityScale || 1, this.entityScale || 1);

    // 그림자
    ctx.fillStyle = 'rgba(44, 32, 24, 0.20)';
    ctx.beginPath();
    ctx.ellipse(0, 11, prop.id === 'cattower' ? 38 : 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (prop.id === 'bowl') {
      // 길냥이 급식소 — 물그릇 + 사료그릇
      ctx.fillStyle = '#7fa7b9';
      roundRect(ctx, -30, -4, 26, 15, 6);
      ctx.fill();
      ctx.fillStyle = '#d9ecf5';
      ctx.beginPath();
      ctx.ellipse(-17, -3, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-17, -3, 6.5, 2, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // 사료그릇
      ctx.fillStyle = '#c97b54';
      roundRect(ctx, 2, -1, 28, 14, 6);
      ctx.fill();
      ctx.fillStyle = '#f4e3c6';
      ctx.beginPath();
      ctx.ellipse(16, -1, 12, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a9713c';
      for (const [dx, dy] of [[11, -2], [16, -3], [21, -1], [14, 0], [19, 1]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // 작은 급식소 표찰 (나뭇조각 + 발자국)
      ctx.fillStyle = '#a9815a';
      ctx.fillRect(-28, -20, 2, 16);
      ctx.fillStyle = '#e6cfa8';
      roundRect(ctx, -36, -32, 18, 13, 2.5);
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 86, 56, 0.75)';
      ctx.beginPath();
      ctx.arc(-29, -26, 2, 0, Math.PI * 2);
      ctx.arc(-25, -28, 1.6, 0, Math.PI * 2);
      ctx.arc(-32, -28, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.id === 'cushion') {
      // 펼친 골판지 깔개 위 평평한 담요 방석 (v2.2 — 고양이 뒤로 날개처럼 보이지 않게 납작한 타원으로)
      // 골판지 깔개
      ctx.fillStyle = '#c9a271';
      ctx.beginPath();
      ctx.ellipse(0, 8, 36, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9b586';
      ctx.beginPath();
      ctx.ellipse(0, 6, 34, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(126, 94, 58, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 6, 34, 7.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 접힌 담요 — 바닥에 납작하게 누운 타원
      ctx.fillStyle = '#d08a76';
      ctx.beginPath();
      ctx.ellipse(0, 1, 29, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ecc4b2';
      ctx.beginPath();
      ctx.ellipse(0, -0.5, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(176, 100, 82, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, -0.5, 22, 5, 0, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      // 담요 술 (양옆 끝)
      ctx.strokeStyle = '#d08a76';
      ctx.lineWidth = 1.6;
      for (const sx of [-28, -24, 24, 28]) {
        ctx.beginPath();
        ctx.moveTo(sx, 2);
        ctx.lineTo(sx + (sx < 0 ? -2 : 2), 7);
        ctx.stroke();
      }
    } else if (prop.id === 'scratcher') {
      ctx.translate(wobble * 0.4, 0);
      // 골목 나무판자·통나무 스크래처
      ctx.fillStyle = '#9b744e';
      roundRect(ctx, -22, 4, 44, 9, 3);
      ctx.fill();
      ctx.save();
      ctx.translate(-2, 6);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#b98f63';
      roundRect(ctx, -9, -50, 18, 52, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 236, 204, 0.28)';
      roundRect(ctx, -6, -47, 4.5, 45, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 208, 166, 0.85)';
      ctx.lineWidth = 2.2;
      for (let ry = -38; ry < -4; ry += 7) {
        ctx.beginPath();
        ctx.moveTo(-9, ry);
        ctx.lineTo(9, ry + 2);
        ctx.stroke();
      }
      // 나무 결
      ctx.strokeStyle = 'rgba(120, 86, 54, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(2, -42);
      ctx.quadraticCurveTo(5, -25, 1, -8);
      ctx.stroke();
      ctx.restore();
      // 매달린 밧줄 공
      ctx.strokeStyle = '#8c6a4a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, -34);
      ctx.lineTo(18, -20);
      ctx.stroke();
      ctx.fillStyle = '#e0b06a';
      ctx.beginPath();
      ctx.arc(18 + Math.sin(this._elapsed * 2.4) * 2, -16, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.id === 'cattower') {
      // 계단형 나무 궤짝 쉼터 (작은 지붕 + 출입구)
      ctx.fillStyle = '#c49a66';
      roundRect(ctx, -36, -6, 72, 24, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 86, 52, 0.5)';
      ctx.lineWidth = 1;
      for (const ly of [1, 8]) {
        ctx.beginPath();
        ctx.moveTo(-36, ly);
        ctx.lineTo(36, ly);
        ctx.stroke();
      }
      for (const vx of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.moveTo(vx, -6);
        ctx.lineTo(vx, 18);
        ctx.stroke();
      }
      // 위 작은 궤짝
      ctx.fillStyle = '#b78c5c';
      roundRect(ctx, -32, -30, 44, 24, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 86, 52, 0.45)';
      for (const ly of [-22, -14]) {
        ctx.beginPath();
        ctx.moveTo(-32, ly);
        ctx.lineTo(12, ly);
        ctx.stroke();
      }
      // 작은 지붕 (기와 느낌 나무판)
      ctx.fillStyle = '#7f6047';
      ctx.beginPath();
      ctx.moveTo(-42, -30);
      ctx.lineTo(-11, -50);
      ctx.lineTo(20, -30);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(236, 210, 170, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-36, -33);
      ctx.lineTo(-10, -47);
      ctx.stroke();
      // 출입구 (둥근 구멍 + 지푸라기)
      ctx.fillStyle = '#4b3524';
      ctx.beginPath();
      ctx.ellipse(8, 6, 12, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e2c48a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, 12);
      ctx.lineTo(6, 8);
      ctx.moveTo(7, 13);
      ctx.lineTo(10, 8);
      ctx.moveTo(12, 12);
      ctx.lineTo(13, 8);
      ctx.stroke();
      // 작은 방울
      ctx.strokeStyle = '#8c6a4a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-30, -30);
      ctx.lineTo(-30, -20);
      ctx.stroke();
      ctx.fillStyle = '#e4b55e';
      ctx.beginPath();
      ctx.arc(-30 + Math.sin(this._elapsed * 2.4) * 2, -16, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.id === 'fishing_rod') {
      // 강아지풀·끈 달린 낚싯대 장난감
      ctx.strokeStyle = '#9a7b4f';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, 10);
      ctx.quadraticCurveTo(-2, -26, 16 + wobble, -42);
      ctx.stroke();
      // 대나무 마디
      ctx.strokeStyle = 'rgba(80, 56, 34, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-5, -8);
      ctx.moveTo(-2, -20);
      ctx.lineTo(3, -22);
      ctx.stroke();
      // 끈
      const lx = 18 + wobble * 1.8 + Math.sin(this._elapsed * 5) * 3;
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16 + wobble, -42);
      ctx.quadraticCurveTo(12 + wobble, -26, lx, -14);
      ctx.stroke();
      // 강아지풀 이삭
      ctx.save();
      ctx.translate(lx, -12);
      ctx.rotate(0.5 + Math.sin(this._elapsed * 5) * 0.14);
      ctx.fillStyle = '#8db567';
      ctx.beginPath();
      ctx.ellipse(0, 7, 4, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 236, 168, 0.9)';
      ctx.lineWidth = 1;
      for (let i = -6; i <= 8; i += 3) {
        ctx.beginPath();
        ctx.moveTo(-2.6, i);
        ctx.lineTo(-7, i + 2);
        ctx.moveTo(2.6, i);
        ctx.lineTo(7, i + 2);
        ctx.stroke();
      }
      ctx.restore();
      // 빨간 리본 매듭
      ctx.fillStyle = '#e0776a';
      ctx.beginPath();
      ctx.arc(lx, -15, 3.2, 0, Math.PI * 2);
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
    const es = this.entityScale || 1;
    ctx.fillStyle = 'rgba(42, 32, 24, 0.20)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 3, (30 - walkBounce * 0.6 - playHop * 0.4) * es, 8 * es, 0, 0, Math.PI * 2);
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
      ctx.translate(c.x, c.y - (walkBounce + playHop + tapHop) * es);
      // 좌우 반전 + 호흡/스쿼시 스케일 (발끝 기준) — 풀화면 엔티티 배율 포함
      ctx.scale(c.facing * breathScale * squashX * es, breathScale * squashY * es);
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
    const esv = this.entityScale || 1;
    ctx.translate(c.x, c.y - (walkBounce + playHop + tapHop) * esv);
    ctx.scale(c.facing * breathScale * esv, breathScale * esv);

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
        const es = this.entityScale || 1;
        const s = 7 * es * (fx.scale || 1);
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
          ctx.font = `700 ${Math.round(17 * es * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#c9713f';
          ctx.fillText('♪', fx.x, fx.y);
        } else if (fx.kind === 'zzz') {
          ctx.font = `700 ${Math.round(14 * es * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#6d8299';
          ctx.fillText('Zzz', fx.x, fx.y);
        } else if (fx.kind === 'curious') {
          ctx.font = `700 ${Math.round(17 * es * (fx.scale || 1) * pop)}px "Apple SD Gothic Neo", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#d98c3a';
          ctx.fillText('?', fx.x, fx.y);
        } else {
          ctx.font = `700 ${Math.round(16 * es * (fx.scale || 1))}px "Apple SD Gothic Neo", sans-serif`;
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
