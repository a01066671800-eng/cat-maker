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
// 6차 업그레이드 (v3.4 · 2026-12-20)
//  · 아지트 배경을 4계절 '육아 비밀 쉼터' 수채화(assets/art/bg/bg_azit_shelter_*.webp)로 전면 교체
//    (담벼락 처마 아래 나무 사과 상자·담요가 있는 빈 무대 · 계절 전환 시 450ms 크로스페이드).
//    동네 탐험 배경(bg_alley_*)은 탐험·사건 전용으로만 남긴다.
//  · 고양이 크기 2배(CAT_SCALE 0.80 → 1.60 · azit_prop_placement_v34.js 단일 원본).
//  · 기본 소품 0개 — 상점에서 구매해 placedProps 에 놓인 소품만 슬롯(PROP_SLOTS)에 그린다.
// 외부 API(onAction·onTapCat·setMood·setStage·attachWeatherFX·triggerPropAction)와
// 소품 id·actionType·좌표, TIME_THEMES(morning/sunset/night/rainy) 전환은 그대로입니다.

const LOGICAL_W = 390;
const LOGICAL_H = 480;
const FLOOR_TOP_Y = 290;
const FLOOR_BOTTOM_Y = 445;
const SPRITE_DIR = 'assets/sprites/';
const ALLEY_BG_DIR = 'assets/art/bg/';

// v3.2 — 1주차 눈 감은 아기 오버레이(대선 피클 모듈 B) · 1~4주 아기 연출
import { drawBabyEyesClosedOverlay } from '../core/baby_milestone_and_ui_v32.js';
// v3.4 — 아지트 구매 소품 배치 시스템 · 고양이 2배 확장(알밤2호 비서 모듈) · 4계절 육아 쉼터 배경(대선 비서 모듈)
import {
  CAT_SCALE,
  CAT_STAGE_ANCHOR,
  getAzitStageProps,
  ensureAzitPropState,
} from './azit_prop_placement_v34.js';
import { AZIT_SHELTER_BACKGROUNDS } from '../ui/azit_decor_ui_v34.js';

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

/**
 * v4.2.2 — 아지트 상점 소품 6종 수채화 투명 파츠(assets/art/azit_props/*.webp).
 *   · w = 무대 논리 px 기준 가로 폭, bottom = 접지선(원점 y)으로부터 이미지 아랫변까지, top = 매다는 고리 기준 이미지 윗변
 *   · 로드 전/실패 시에는 기존 도형(_drawProp 아래 벡터 분기)으로 자연스럽게 폴백한다.
 */
const AZIT_PROP_ART_V422 = {
  cushion: { src: 'assets/art/azit_props/decor_knitted_rug.webp', w: 82, bottom: 15 },
  bowl: { src: 'assets/art/azit_props/decor_ceramic_fountain.webp', w: 70, bottom: 14 },
  cattower: { src: 'assets/art/azit_props/decor_cat_tower_mini.webp', w: 78, bottom: 16 },
  catgrass: { src: 'assets/art/azit_props/decor_catgrass_pot.webp', w: 50, bottom: 4 },
  lamp: { src: 'assets/art/azit_props/decor_hanji_lamp.webp', w: 30, top: -16, hang: true },
  wind_chime: { src: 'assets/art/azit_props/decor_wind_chime.webp', w: 30, top: -18, hang: true },
  // v4.3 — 아지트 3단계 업그레이드 Lv.3 신상 소품 3종 (새 수채화 투명 WebP) · Lv.2 소품과 비겹침 실측 보정
  cloud_blanket: { src: 'assets/art/azit_props/decor_cloud_blanket.webp', w: 82, bottom: 14 },
  hammock_tower: { src: 'assets/art/azit_props/decor_hammock_tower.webp', w: 60, bottom: 8 },
  spring_fountain: { src: 'assets/art/azit_props/decor_spring_fountain.webp', w: 72, bottom: 14 },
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
// v3.4 — 아지트는 기본 소품 0개(빈 무대)로 시작한다. 상점에서 산 소품 중 placedProps 에 놓인 것만 그린다.
const DEFAULT_PROPS = [];

/** v3.2 — 소품 배율(1.22 유지) · v3.4 — 고양이는 CAT_SCALE 1.60 (azit_prop_placement_v34.js 단일 원본 · 기존 0.80 의 2배) */
const ENTITY_SCALE = 1.22;
/** 고양이가 앉아 있는 자리 — 390×worldH 월드의 가운데 바닥(화면 높이 70%). 2배가 되어도 상단 HUD·하단 독 위에 놓인다 */
const CAT_HOME_X = Math.round(LOGICAL_W * CAT_STAGE_ANCHOR.xRatio);
const CAT_HOME_Y_FRAC = CAT_STAGE_ANCHOR.yRatio;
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
    // v3.4 — 고양이 전용 배율 2배(CAT_SCALE = 1.60 · 기존 0.80 대비 2배) · 아기 시절 모드 · 차분히 앉아 있기
    this.catScale = CAT_SCALE;
    this.catEntityScale = ENTITY_SCALE * CAT_SCALE;
    // v4.1 — 성장 단계(아기 0.72 → 꼬마냥 0.84 → 청소년냥 0.94 → 어른냥 1.0) 배율·자세 반영
    this.growthScale = 1;
    this.growthStageId = 'adult';
    this.growthStageLabel = '어른냥';
    this.babyMode = false;
    this.babyEyesClosed = false;
    this.stationary = true;
    this._propWobble = { id: null, t: 0 };
    this.view = { scale: 1, dx: 0, dy: 0 };

    this.stage = {
      season: options.season || 'spring',
      timeOfDay: options.timeOfDay || 'morning',
      breed: options.breed || 'calico',
      props: Array.isArray(options.props) ? options.props : DEFAULT_PROPS.map((p) => ({ ...p, enabled: true })),
    };

    this.mood = options.mood || 'calm'; // happy | calm | hungry | sleepy | playful | curious
    this.haptics = options.haptics !== false;

    // 이벤트 훅
    this._actionListeners = new Set();
    this._tapCatListeners = new Set();
    if (typeof options.onAction === 'function') this._actionListeners.add(options.onAction);
    if (typeof options.onTapCat === 'function') this._tapCatListeners.add(options.onTapCat);

    // 고양이 상태 — 화면 중앙(바닥 밴드 70%)에 차분히 앉아 있다 (v3.2: 자율 이동·흔들림·둥둥 모션 없음)
    const startY = Math.round(DEFAULT_WORLD_H * CAT_HOME_Y_FRAC);
    this.cat = {
      x: CAT_HOME_X,
      y: startY,
      targetX: CAT_HOME_X,
      targetY: startY,
      facing: 1, // 1: 우, -1: 좌 (v3.2 — 고정)
      state: 'idle', // idle 만 유지
      stateTimer: 9999,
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
    this._propArt = new Map(); // v4.2.2 — 아지트 소품 수채화 파츠 `stageProp` → { img, state }
    this._tints = new Map(); // `${prefix}|${cut}|${timeOfDay}` → canvas
    this._bgImages = new Map(); // 'bg_azit_shelter_*' | 'bg_alley_*' → { img, state }
    this._backdrop = null;
    this._backdropKey = '';
    this._backdropPrev = null; // v3.4 — 계절·시간대 전환 크로스페이드용 이전 배경
    this._bgFadeStart = 0;
    this._bgFadeDuration = 450;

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
    // v4.7 — 아지트 살아있는 고양이 교감 컨트롤러(azit_touch_v47) 훅
    this.touch = null;
    this._touchPointerId = null;
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onPointerCancel = this._handlePointerUp.bind(this);
  }

  /** v4.7 — 아지트 교감 컨트롤러 연결(없으면 예전 아지트 터치 반응 그대로) */
  setTouchController(ctrl) {
    this.touch = ctrl || null;
    this._touchPointerId = null;
    this._applyTouchAction();
  }

  /** v4.8.1 — 교감 컨트롤러가 활성(5주차+)일 때만 캔버스 touch-action:none.
   *  manipulation 이면 Android Chrome 이 쓰다듬기 드래그를 스크롤 제스처로 판정해
   *  첫 pointermove 뒤 pointercancel 을 보내 반응이 끊긴다. 아기 시절/컨트롤러 없음은 기존 manipulation 유지. */
  _applyTouchAction() {
    if (!this.canvas) return;
    this.canvas.style.touchAction = (this.touch && !this.babyMode) ? 'none' : 'manipulation';
    this.canvas.dataset.touchAction = (this.touch && !this.babyMode) ? 'none' : 'manipulation';
  }

  init(canvas) {
    if (!canvas) throw new Error('AzitStage.init(canvas): canvas 요소가 필요합니다.');
    this.destroy();

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this._applyTouchAction();

    this._handleResize();
    this._warmSprites();
    this._warmPropArt();

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerCancel);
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
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('pointercancel', this._onPointerCancel);
    }
    this._touchPointerId = null;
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

  /** v3.4 — daeseon(@daeseon9) 모듈 호환: 계절만 바꾸는 짧은 이름 */
  setSeason(season) {
    if (season) this.setStage({ season });
  }

  /**
   * v3.4 — 아지트에 실제로 그릴 소품(placedProps)만 무대에 올린다.
   *   · 배열(소품 id 목록) 또는 game state 를 받는다 · 0개면 빈 무대(기본 소품 없음)
   */
  setPlacedProps(input) {
    const state = Array.isArray(input)
      ? { ownedProps: input.slice(), placedProps: input.slice() }
      : input && typeof input === 'object'
        ? input
        : { ownedProps: [], placedProps: [] };
    ensureAzitPropState(state);
    this.stage.props = getAzitStageProps(state).map((p) => ({ ...p, enabled: true }));
    this._layoutProps();
    return this.stage.props.length;
  }

  setProps(input) {
    return this.setPlacedProps(input);
  }

  /** v3.4 — bindAzitShelterBackground(daeseon 모듈)가 미리 불러 둔 배경 이미지를 받는다 */
  setBackgroundImage(img, meta = {}) {
    if (!img || !img.naturalWidth) return false;
    const season = meta.season || this.stage.season;
    const key = this._bgKeyForSeason(season);
    this._bgImages.set(key, { img, state: 'loaded', natural: { w: img.naturalWidth, h: img.naturalHeight } });
    this._backdropKey = '';
    return true;
  }

  /**
   * v3.2 — 1~4주 심쿵 아기 시절 모드
   *  · babyMode: true 면 눈 감은 아기(1주) / 눈 뜬 아기(2~4주) 컷만 사용
   *  · eyesClosed: 1주차 감은 눈·볼 홍조·숨결 오버레이
   */
  setBabyPhase({ babyMode = false, eyesClosed = false } = {}) {
    this.babyMode = !!babyMode;
    this.babyEyesClosed = !!babyMode && !!eyesClosed;
    this._applyTouchAction();
    if (this.cat) {
      this.cat.x = CAT_HOME_X;
      this.cat.targetX = CAT_HOME_X;
      this.cat.y = Math.round(this.worldH * CAT_HOME_Y_FRAC);
      this.cat.targetY = this.cat.y;
      this.cat.state = 'idle';
      this.cat.stateTimer = 9999;
      this.cat.facing = 1;
    }
    return { babyMode: this.babyMode, eyesClosed: this.babyEyesClosed };
  }

  /**
   * v4.1 — 성장 단계 반영: 주차별(아기→꼬마냥→청소년냥→어른냥) 크기 배율과 자세를 바꾼다.
   *  @param {{id?:string,label?:string,scale?:number}|number} stageOrWeek
   */
  setGrowthStage(stageOrWeek) {
    let id = 'adult';
    let label = '어른냥';
    let scale = 1;
    if (typeof stageOrWeek === 'number') {
      const w = Math.max(1, Math.round(stageOrWeek));
      if (w <= 4) {
        id = 'baby';
        label = '아기';
        scale = 0.72;
      } else if (w <= 16) {
        id = 'kitten';
        label = '꼬마냥';
        scale = 0.84;
      } else if (w <= 34) {
        id = 'juvenile';
        label = '청소년냥';
        scale = 0.94;
      }
    } else if (stageOrWeek && typeof stageOrWeek === 'object') {
      id = stageOrWeek.id || 'adult';
      label = stageOrWeek.label || label;
      scale = Number(stageOrWeek.scale) || 1;
    }
    this.growthStageId = id;
    this.growthStageLabel = label;
    this.growthScale = Math.max(0.5, Math.min(1.2, scale));
    // 고양이 크기 = 기본 배율(ENTITY_SCALE × CAT_SCALE 1.60) × 성장 배율
    this.catEntityScale = ENTITY_SCALE * CAT_SCALE * this.growthScale;
    if (this.canvas && this.canvas.dataset) {
      this.canvas.dataset.growthStage = id;
      this.canvas.dataset.growthScale = String(this.growthScale);
      this.canvas.dataset.catEntityScale = String(this.catEntityScale);
    }
    return { id: this.growthStageId, label: this.growthStageLabel, scale: this.growthScale, catEntityScale: this.catEntityScale };
  }

  /**
   * v4.1 — 지금 그려지는 고양이 스프라이트의 실제 박스(월드 좌표).
   * 아지트 꾸미기 미리보기 등이 고양이 위치·포즈(cut)를 읽는 데 쓴다.
   */
  getCatBox() {
    const c = this.cat;
    if (!c) return null;
    const cut = this._cutFor(c);
    const es = this.catEntityScale || this.entityScale || 1;
    const frame = CUT_FRAME[cut] || CUT_FRAME.happy;
    let drawW = frame.w;
    let drawH = frame.h;
    const entry = this._spriteEntry(this.stage.breed, cut);
    if (entry && entry.state === 'loaded' && entry.natural && entry.natural.w > 0) {
      const scaleFit = Math.min(frame.w / entry.natural.w, frame.h / entry.natural.h);
      drawW = entry.natural.w * scaleFit;
      drawH = entry.natural.h * scaleFit;
    }
    const w = drawW * es;
    const h = drawH * es;
    return { left: c.x - w / 2, top: c.y - h, w, h, x: c.x, y: c.y, cut, scale: es, breed: this.stage.breed, growthStage: this.growthStageId, growthScale: this.growthScale };
  }

  /** v4.7 — 품종 스프라이트의 그릴 박스(월드 좌표). AzitTouch 컨트롤러의 부위 판정·포즈별 박스 기준
   *  (calico/cheese 폴백 없이 현재 품종의 해당 컷 원본만 본다) */
  getDrawnCatBox(cutName) {
    const c = this.cat;
    if (!c) return null;
    const cut = cutName || this._cutFor(c);
    const es = this.catEntityScale || this.entityScale || 1;
    const frame = CUT_FRAME[cut] || CUT_FRAME.happy;
    let drawW = frame.w;
    let drawH = frame.h;
    const entry = this._spriteEntry(this.stage.breed, cut);
    if (entry && entry.state === 'loaded' && entry.natural && entry.natural.w > 0) {
      const scaleFit = Math.min(frame.w / entry.natural.w, frame.h / entry.natural.h);
      drawW = entry.natural.w * scaleFit;
      drawH = entry.natural.h * scaleFit;
    }
    const w = drawW * es;
    const h = drawH * es;
    return { left: c.x - w / 2, top: c.y - h, w, h, x: c.x, y: c.y, cut };
  }

  /** v4.7 — 캔버스 이벤트 → 월드 논리 좌표 */
  _localFromPointerEvent(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      lx: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
      ly: ((e.clientY - rect.top) / rect.height) * this.worldH,
    };
  }

  _handlePointerMove(e) {
    if (!this.touch || this.babyMode) return;
    if (this._touchPointerId === null || e.pointerId !== this._touchPointerId) return;
    const { lx, ly } = this._localFromPointerEvent(e);
    this.touch.onPointerMove(lx, ly);
  }

  _handlePointerUp(e) {
    if (this._touchPointerId === null || e.pointerId !== this._touchPointerId) return;
    const { lx, ly } = this._localFromPointerEvent(e);
    this._touchPointerId = null;
    try { if (this.canvas && this.canvas.releasePointerCapture) this.canvas.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    if (this.touch && !this.babyMode) this.touch.onPointerUp(lx, ly);
  }

  setMood(mood) {
    this.mood = mood || 'calm';
    // v3.2 — 아기 시절에는 감정 표적 파티클을 띄우지 않는다 (조용히 앉아 있기)
    if (this.babyMode) return;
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

  /** v4.2.2 — 아지트 소품 6종 수채화 파츠 미리 불러오기 */
  _warmPropArt() {
    for (const stageProp of Object.keys(AZIT_PROP_ART_V422)) this._propArtEntry(stageProp);
  }

  /** v4.2.2 — 소품 수채화 파츠 엔트리(지연 로드) */
  _propArtEntry(stageProp) {
    const def = AZIT_PROP_ART_V422[stageProp];
    if (!def) return null;
    let e = this._propArt.get(stageProp);
    if (e) return e;
    const img = new Image();
    e = { img, state: 'loading' };
    img.onload = () => {
      e.state = 'loaded';
      if (this.canvas && this.canvas.dataset) this.canvas.dataset.propArtLoaded = '1';
    };
    img.onerror = () => {
      e.state = 'error';
    };
    img.src = def.src;
    this._propArt.set(stageProp, e);
    return e;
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
    // v3.2 — 아기 시절: 1주차는 감은 눈(happy) · 2~4주 첫 개안 후에는 눈 뜬 아기(hungry 컷) 로 고정
    if (this.babyMode) return this.babyEyesClosed ? 'happy' : 'hungry';
    if (c.state === 'interact') {
      if (c.interactType === 'sleep') return 'sleepy';
      if (c.interactType === 'eat') return 'hungry';
      if (c.interactType === 'play' || c.interactType === 'scratch' || c.interactType === 'climb') return 'jump';
    }
    if (c.state === 'walk' || c.state === 'approach') return 'hunt';
    if (this._shyTimer > 0 && (this.mood === 'sleepy' || this.mood === 'hungry')) return 'angry';
    // v4.1 — 성장 단계별 자세: 꼬마냥·청소년냥은 신나면 깡충 뛰는(jump) 자세, 어른냥은 단정한 앉은 자세
    if (this.mood === 'playful' && (this.growthStageId === 'kitten' || this.growthStageId === 'juvenile')) return 'jump';
    if (this.mood === 'happy' || this.mood === 'playful') return 'happy';
    if (this.mood === 'hungry') return 'hungry';
    if (this.mood === 'sleepy') return 'sleepy';
    return 'happy';
  }

  _aboveHead(extra = 0) {
    const cut = this._cutFor(this.cat);
    const frame = CUT_FRAME[cut] || CUT_FRAME.happy;
    return this.cat.y - frame.h * (this.catEntityScale || 1) - 8 - extra;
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

  /** v3.2 — 리사이즈 후 고양이를 제자리(화면 중앙 바닥 70%)에 차분히 앉힌다 */
  _clampCatToFloor() {
    const c = this.cat;
    if (!c) return;
    c.x = CAT_HOME_X;
    c.y = Math.round(this.worldH * CAT_HOME_Y_FRAC);
    c.targetX = c.x;
    c.targetY = c.y;
    if (this.babyMode) {
      c.state = 'idle';
      c.stateTimer = 9999;
      c.facing = 1;
    }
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
    const catEs = this.catEntityScale || 1;
    const propEs = this.entityScale || 1;

    // 0) v4.7 — 아지트 살아있는 고양이 교감(손길 도구일 때만 고양이 부위를 잡고, 밖이면 false → 기존 반응)
    if (this.touch && !this.babyMode) {
      const handled = this.touch.onPointerDown(lx, ly);
      if (handled) {
        this._touchPointerId = e.pointerId;
        try { if (this.canvas.setPointerCapture) this.canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        try { e.preventDefault(); } catch (err) { /* 무시 */ }
        return;
      }
    }

    // 1) 고양이 터치 판정 — 고양이는 제자리에 앉은 채 좌우 반전·점프 없이 잔잔히 반응한다
    const dxCat = lx - this.cat.x;
    const dyCat = ly - (this.cat.y - 30 * catEs);
    const catR = 46 * catEs;
    if (dxCat * dxCat + dyCat * dyCat <= catR * catR) {
      this.cat.tapBounce = 1;
      const grumpy = this.mood === 'sleepy' || this.mood === 'hungry';
      if (grumpy && !this.babyMode) {
        this._shyTimer = 0.7;
        this._spawnSymbolFx(this.cat.x + 14, this._aboveHead(0), 'zzz');
      } else {
        this._spawnPetBurst();
      }
      this._haptic(14);
      this._emitTapCat({ x: lx, y: ly });
      return;
    }

    // 2) 소품 터치 판정 — 고양이는 움직이지 않고 제자리에서 소품만 반응한다
    for (const prop of this.stage.props) {
      if (prop.enabled === false) continue;
      const dx = lx - prop.x;
      const dy = ly - prop.y;
      const pr = prop.radius * propEs;
      if (dx * dx + dy * dy <= pr * pr) {
        this._spawnTapRing(prop.x, prop.y);
        this._interactWithProp(prop, 'user_tap');
        return;
      }
    }

    // 3) 바닥/화면 터치 — 이동하지 않고 잔잔한 반응만
    this._spawnTapRing(lx, ly);
    this._spawnSymbolFx(this.cat.x, this._aboveHead(4), 'curious');
    this._emitAction({ type: 'touch_floor', x: lx, y: ly });
  }

  /** v3.2 — 소품 반응: 고양이는 제자리에 앉은 채 소품만 잠깐 흔들리고 상호작용 이벤트를 낸다 */
  _interactWithProp(prop, source = 'auto') {
    if (!prop) return;
    this.cat.activeProp = prop;
    this.cat.interactType = prop.actionType;
    this._propWobble = { id: prop.id, t: 1.1 };
    this._emitAction({
      type: 'move_to_prop',
      propId: prop.id,
      propLabel: prop.label,
      actionType: prop.actionType,
      source,
    });
    this._emitAction({
      type: 'prop_interact',
      propId: prop.id,
      propLabel: prop.label,
      actionType: prop.actionType,
      source,
    });
    this._spawnInteractionFx(prop.actionType, prop);
    this.cat.activeProp = null;
    this.cat.interactType = null;
  }

  /** 하위 호환 — 예전 이름을 그대로 두되 실제로는 제자리 반응 */
  _moveToProp(prop, source = 'auto') {
    this._interactWithProp(prop, source);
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
    // v3.2 — 아주 미세한 호흡만 (아기 시절은 조금 더 천천히)
    c.breathPhase += dt * (this.babyMode ? 1.5 : 1.9);
    c.tailPhase += dt * 3.0;
    if (c.tapBounce > 0) c.tapBounce = Math.max(0, c.tapBounce - dt * 3.5);
    if (this._shyTimer > 0) this._shyTimer = Math.max(0, this._shyTimer - dt);
    if (this._squash > 0) this._squash = Math.max(0, this._squash - dt * 4.5);
    if (this._propWobble && this._propWobble.t > 0) {
      this._propWobble.t = Math.max(0, this._propWobble.t - dt);
      if (this._propWobble.t <= 0) this._propWobble.id = null;
    }

    // 눈 깜빡임
    c.blinkTimer -= dt;
    if (c.blinkTimer <= 0) {
      c.isBlinking = !c.isBlinking;
      c.blinkTimer = c.isBlinking ? 0.14 : 2.2 + Math.random() * 2.6;
    }

    // v3.2 — 고양이는 제자리에 차분히 앉아 있다: 자율 이동/walk/approach/interact 모션을 돌리지 않는다
    if (this.stationary) {
      c.state = 'idle';
      c.x = CAT_HOME_X;
      c.y = Math.round(this.worldH * CAT_HOME_Y_FRAC);
      c.facing = 1;
    } else if (c.state === 'idle') {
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

    // v4.7 — 아지트 교감 컨트롤러(골골송·스프링·파티클·대기 행동)
    if (this.touch && !this.babyMode) {
      try { this.touch.update(dt); } catch (err) { /* 무시 */ }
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

  _spawnInteractionFx(actionType, prop = null) {
    const c = this.cat;
    if (prop) {
      const px = prop.x;
      const py = prop.y - 34 * (this.entityScale || 1) * 0.8;
      if (actionType === 'sleep') this._spawnSymbolFx(px + 12, py, 'zzz');
      else if (actionType === 'eat' || actionType === 'climb') this._spawnSymbolFx(px, py, 'heart');
      else if (actionType === 'play' || actionType === 'scratch') this._spawnSymbolFx(px, py, 'note');
      return;
    }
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

  /**
   * v3.4 — 아지트 배경 키: 계절별 육아 비밀 쉼터(bg_azit_shelter_{season}).
   * 시간대(아침·노을·밤·비)는 배경 그림을 바꾸지 않고 _paintTimeMood 오버레이로만 입힌다.
   * (기존 bg_alley_* 는 동네 탐험 배경 전용 — azit_decor_ui_v34.EXPLORE_ALLEY_BACKGROUNDS)
   */
  _bgKeyForSeason(season) {
    const file = AZIT_SHELTER_BACKGROUNDS[season] || AZIT_SHELTER_BACKGROUNDS.spring;
    return String(file).replace(/\.webp$/i, '');
  }

  _bgKeyFor() {
    return this._bgKeyForSeason(this.stage.season);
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
    const key = `${this.stage.season}|${this.stage.timeOfDay}|${this._bgKeyFor()}|${Math.round(this.worldH)}`;
    if (this._backdrop && this._backdropKey === key) return this._backdrop;
    const c = document.createElement('canvas');
    const s = 2;
    c.width = LOGICAL_W * s;
    c.height = LOGICAL_H * s;
    const g = c.getContext('2d');
    g.scale(s, s);
    this._paintAlley(g, theme);
    // v3.4 — 새 배경이 준비되면 이전 배경 위에 450ms 크로스페이드로 부드럽게 바꾼다
    if (this._backdrop) {
      this._backdropPrev = this._backdrop;
      this._bgFadeStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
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

    // 1) v3.4 — 4계절 육아 비밀 쉼터 수채화(9:16 세로)를 화면에 보이는 세로 창(aspect 390:844)에 맞춰 채운다.
    //    390×480 백드롭의 가운데 보이는 영역(폭 LOGICAL_W / view.scale)을 기준으로 cover → 세로 잘림 없이 전체 구도가 들어온다.
    const bgKey = this._bgKeyFor();
    const shelterBg = bgKey.startsWith('bg_azit_shelter');
    const entry = this._bgEntry(bgKey);
    if (entry.state === 'loaded' && entry.img.naturalWidth > 0) {
      const img = entry.img;
      const visScale = Math.max(1, this.view?.scale || 1);
      const visW = shelterBg ? Math.min(LOGICAL_W, LOGICAL_W / visScale) : LOGICAL_W;
      const winX = (LOGICAL_W - visW) / 2;
      const sc = Math.max(visW / img.naturalWidth, LOGICAL_H / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      if (shelterBg && visW < LOGICAL_W) {
        // 백드롭 캐시의 보이지 않는 좌우 여백까지 같은 그림으로 채워 둔 뒤, 보이는 창에 맞춰 그린다
        const fillSc = Math.max(LOGICAL_W / img.naturalWidth, LOGICAL_H / img.naturalHeight);
        g.drawImage(img, (LOGICAL_W - img.naturalWidth * fillSc) / 2, (LOGICAL_H - img.naturalHeight * fillSc) / 2, img.naturalWidth * fillSc, img.naturalHeight * fillSc);
      }
      g.drawImage(img, winX + (visW - dw) / 2, (LOGICAL_H - dh) / 2, dw, dh);
    } else {
      this._paintAlleyFallback(g, theme, scene);
    }

    // 2) 한지 워시 — 수채화 톤을 해치지 않는 아주 옅은 섬유 결만 남긴다 (v2.5: 뿌연 덮개 최소화)
    g.fillStyle = 'rgba(251, 245, 232, 0.05)';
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

    // 4) 계절 손길 — v3.4 쉼터 일러스트에는 계절 풍경이 이미 그려져 있으므로 절차적 가지·눈 봉우리는 얹지 않는다
    if (!shelterBg) this._paintSeasonTouch(g, theme, season, tod, scene, rnd);

    // 5) 처마 프레임 — 쉼터 일러스트의 기와 처마를 살리기 위해 절차적 서까래·등불은 얹지 않는다
    if (!shelterBg) this._paintShelterEave(g, theme, season);

    // 6) 땅바닥 디테일 (풀숲·자갈·물기 — 아주 옅어 일러스트를 가리지 않는다)
    this._paintAlleyGround(g, theme, season, tod, rnd);

    // 7) 비네트 — 낮에는 거의 느껴지지 않을 만큼만 (v2.5: 회색 덮개 제거)
    const vig = g.createRadialGradient(LOGICAL_W / 2, LOGICAL_H * 0.44, 170, LOGICAL_W / 2, LOGICAL_H * 0.5, 390);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, tod === 'night' ? 'rgba(8, 10, 26, 0.4)' : tod === 'rainy' ? 'rgba(50, 58, 70, 0.13)' : 'rgba(60, 40, 22, 0.09)');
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
    // v2.5 — 58% 부근에서 바닥이 뚝 끊겨 보이던 반투명 흙빛 덮개를 없앴다.
    //         대신 양 끝이 0인 아주 옅은 공기감만 은은하게 깔아 일러스트와 이어 준다.
    const soft = g.createLinearGradient(0, FLOOR_TOP_Y - 60, 0, LOGICAL_H);
    soft.addColorStop(0, 'rgba(255, 248, 234, 0)');
    soft.addColorStop(0.45, 'rgba(255, 246, 228, 0.05)');
    soft.addColorStop(1, 'rgba(255, 244, 222, 0)');
    g.fillStyle = soft;
    g.fillRect(0, FLOOR_TOP_Y - 60, LOGICAL_W, LOGICAL_H - FLOOR_TOP_Y + 60);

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
    // v3.4 — 계절·시간대가 바뀔 때 이전 배경 위로 새 배경을 450ms 크로스페이드
    if (this._backdropPrev) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const t = this._bgFadeDuration > 0 ? Math.min(1, Math.max(0, (now - this._bgFadeStart) / this._bgFadeDuration)) : 1;
      ctx.drawImage(this._backdropPrev, v.dx, v.dy, LOGICAL_W * v.scale, LOGICAL_H * v.scale);
      if (t < 1) {
        ctx.save();
        ctx.globalAlpha = t;
        ctx.drawImage(bg, v.dx, v.dy, LOGICAL_W * v.scale, LOGICAL_H * v.scale);
        ctx.restore();
      } else {
        this._backdropPrev = null;
        ctx.drawImage(bg, v.dx, v.dy, LOGICAL_W * v.scale, LOGICAL_H * v.scale);
      }
    } else {
      ctx.drawImage(bg, v.dx, v.dy, LOGICAL_W * v.scale, LOGICAL_H * v.scale);
    }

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

    // v4.7 — 아지트 교감 이펙트(하트·음표·궁디팡팡·홀드링·낚싯대·츄르·글로우)
    if (this.touch && !this.babyMode) {
      try { ctx.save(); this.touch.drawOverlay(ctx); ctx.restore(); } catch (err) { /* 무시 */ }
    }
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
      const yTop = 100 * v.scale + v.dy; // v3.4 — 쉼터 처마 끝(화면 높이 약 20%)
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

  /** 수채화 지면 음영 한 겹 — 부드러운 방사형 그라데이션을 타원으로 눌러 그린다 */
  _softEllipse(ctx, x, y, rx, ry, rgb, alpha) {
    if (rx <= 0 || ry <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** v2.5 — 고양이·소품이 땅에 딱 붙어 보이게 하는 다층 수채화 지면 그림자 */
  _drawGroundShadow(ctx, x, y, rx, ry, opts = {}) {
    const night = !!opts.night;
    const rgb = night ? '22, 22, 36' : '62, 44, 30';
    const core = night ? '12, 12, 22' : '40, 28, 18';
    const s = opts.strength ?? 1;
    this._softEllipse(ctx, x, y + ry * 0.18, rx * 1.6, ry * 1.8, rgb, 0.1 * s);
    this._softEllipse(ctx, x, y + ry * 0.12, rx * 1.2, ry * 1.28, rgb, 0.16 * s);
    this._softEllipse(ctx, x, y + ry * 0.06, rx * 0.84, ry * 0.84, rgb, 0.22 * s);
    this._softEllipse(ctx, x, y, rx * 0.54, ry * 0.5, core, 0.24 * s);
  }

  _drawProp(ctx, prop) {
    const stageProp = prop.stageProp || prop.id;
    const isInteracting =
      (this.cat.state === 'interact' && this.cat.activeProp?.id === prop.id) ||
      (this._propWobble && this._propWobble.id === prop.id && this._propWobble.t > 0);
    const wobble = isInteracting ? Math.sin(this._elapsed * 18) * 2.2 * Math.min(1, (this._propWobble?.t ?? 1) * 1.4) : 0;
    const night = this.stage.timeOfDay === 'night' || this.stage.timeOfDay === 'rainy';
    const propScale = (this.entityScale || 1) * (prop.scale || 1);

    ctx.save();
    ctx.translate(prop.x, prop.y);
    ctx.scale(propScale, propScale);

    // v2.5 — 수채화 지면 그림자 (넓고 연한 펜움브라 → 접지점 핵) · 처마에 매다는 소품은 그림자 없음
    if (!prop.hanging) {
      const shadowW = stageProp === 'cattower' ? 44 : stageProp === 'cushion' ? 34 : stageProp === 'fishing_rod' ? 23 : stageProp === 'bowl' ? 31 : stageProp === 'catgrass' ? 24 : stageProp === 'cloud_blanket' ? 40 : stageProp === 'hammock_tower' ? 40 : stageProp === 'spring_fountain' ? 34 : 25;
      this._drawGroundShadow(ctx, 0, 11, shadowW, 8.5, { night, strength: isInteracting ? 1.08 : 1 });
    }

    // 공통 헬퍼: 그라데이션·펜선·하이라이트
    const lgrad = (x0, y0, x1, y1, stops) => {
      const gr = ctx.createLinearGradient(x0, y0, x1, y1);
      for (const [p, c] of stops) gr.addColorStop(p, c);
      return gr;
    };
    const pen = (color = 'rgba(74, 52, 34, 0.42)', w = 1) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    };
    const rgrad = (x, y, r0, r1, stops) => {
      const gr = ctx.createRadialGradient(x, y, r0, x, y, r1);
      for (const [p, c] of stops) gr.addColorStop(p, c);
      return gr;
    };

    // v4.2.2 — 수채화 소품 투명 파츠가 준비됐으면 벡터 대신 그 이미지를 그린다(아래는 로드 전/실패 폴백)
    const artDef = AZIT_PROP_ART_V422[stageProp];
    const artEntry = artDef ? this._propArtEntry(stageProp) : null;
    if (artEntry && artEntry.state === 'loaded' && artEntry.img.naturalWidth > 0) {
      const img = artEntry.img;
      const w = artDef.w;
      const h = w * (img.naturalHeight / img.naturalWidth);
      if (artDef.hang) {
        const rate = stageProp === 'wind_chime' ? 1.9 : 1.3;
        const amp = stageProp === 'wind_chime' ? 0.09 : 0.045;
        const sway = Math.sin(this._elapsed * rate) * amp + wobble * 0.01;
        ctx.save();
        ctx.rotate(sway);
        ctx.drawImage(img, -w / 2, artDef.top, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(img, -w / 2 + wobble * 0.4, artDef.bottom - h, w, h);
      }
      ctx.restore();
      return;
    }

    if (stageProp === 'bowl') {
      // 길냥이 급식소 — 물그릇 + 사료그릇 (도자기 그라데이션 · 펜선 · 하이라이트)
      // 물그릇
      ctx.fillStyle = lgrad(-30, -4, -4, 12, [[0, '#a9cbdb'], [0.55, '#82abbf'], [1, '#5f8a9f']]);
      roundRect(ctx, -30, -4, 27, 16, 6.5);
      ctx.fill();
      pen('rgba(46, 72, 88, 0.5)', 1.05);
      roundRect(ctx, -30, -4, 27, 16, 6.5);
      ctx.stroke();
      ctx.fillStyle = lgrad(-28, -6, -6, 1, [[0, '#f0fbff'], [0.5, '#cfeaf5'], [1, '#a9d5e6']]);
      ctx.beginPath();
      ctx.ellipse(-16.5, -3, 12, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(60, 90, 104, 0.45)', 0.9);
      ctx.beginPath();
      ctx.ellipse(-16.5, -3, 12, 4.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-16.5, -3, 7, 2.2, 0, 0.2, Math.PI - 0.35);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-25, 3, 2.2, 5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      // 사료그릇
      ctx.fillStyle = lgrad(2, -1, 30, 13, [[0, '#e3a077'], [0.55, '#cf8058'], [1, '#aa5d3c']]);
      roundRect(ctx, 2, -1, 29, 15, 6.5);
      ctx.fill();
      pen('rgba(106, 54, 32, 0.5)', 1.05);
      roundRect(ctx, 2, -1, 29, 15, 6.5);
      ctx.stroke();
      ctx.fillStyle = lgrad(4, -3, 30, 4, [[0, '#fbf0da'], [0.6, '#ecd8b4'], [1, '#d8bd90']]);
      ctx.beginPath();
      ctx.ellipse(16.5, -0.5, 12.5, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(120, 78, 44, 0.45)', 0.9);
      ctx.beginPath();
      ctx.ellipse(16.5, -0.5, 12.5, 4.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 사료 알갱이 — 작은 그라데이션 구슬
      for (const [dx, dy] of [[11, -1.5], [16, -2.6], [21, -0.8], [14, 0.8], [19.5, 1.2], [13, -0.2]]) {
        ctx.fillStyle = rgrad(dx - 0.6, dy - 0.7, 0.2, 2.2, [[0, '#e0ae72'], [0.6, '#b57c42'], [1, '#875a2c']]);
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(8, 4, 2, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // 작은 급식소 표찰 (나뭇조각 + 발자국)
      ctx.fillStyle = lgrad(-29, -20, -25, -4, [[0, '#c49c6e'], [1, '#8e6a46']]);
      ctx.fillRect(-28, -20, 2.2, 16);
      pen('rgba(80, 56, 34, 0.4)', 0.8);
      ctx.strokeRect(-28, -20, 2.2, 16);
      ctx.fillStyle = lgrad(-36, -32, -18, -19, [[0, '#f7ebd2'], [0.6, '#e8d2ac'], [1, '#d2b384']]);
      roundRect(ctx, -36, -32, 19, 14, 2.8);
      ctx.fill();
      pen('rgba(104, 74, 44, 0.5)', 0.9);
      roundRect(ctx, -36, -32, 19, 14, 2.8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120, 86, 56, 0.78)';
      ctx.beginPath();
      ctx.arc(-29, -26, 2, 0, Math.PI * 2);
      ctx.arc(-25, -28, 1.6, 0, Math.PI * 2);
      ctx.arc(-32, -28, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'cushion') {
      // 펼친 골판지 깔개 위 평평한 담요 방석 (납작한 layered 타원 · 스티치 · 술)
      // 골판지 깔개
      ctx.fillStyle = lgrad(0, 0, 0, 18, [[0, '#e2c394'], [0.55, '#cfa878'], [1, '#ab8558']]);
      ctx.beginPath();
      ctx.ellipse(0, 8, 37, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(110, 80, 48, 0.45)', 1);
      ctx.beginPath();
      ctx.ellipse(0, 8, 37, 9.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = lgrad(0, -2, 0, 14, [[0, '#e8cda1'], [0.5, '#d6b486'], [1, '#ba9668']]);
      ctx.beginPath();
      ctx.ellipse(0, 6, 34, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(126, 94, 58, 0.35)', 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 6, 34, 7.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 골판지 섬유결
      ctx.strokeStyle = 'rgba(150, 112, 70, 0.28)';
      ctx.lineWidth = 0.8;
      for (const yy of [4, 8]) {
        ctx.beginPath();
        ctx.moveTo(-30, yy);
        ctx.quadraticCurveTo(0, yy + 2.6, 30, yy);
        ctx.stroke();
      }
      // 접힌 담요 — 바닥에 납작하게 누운 타원 (겹친 천 그라데이션)
      ctx.fillStyle = lgrad(0, -6, 0, 9, [[0, '#e29a84'], [0.55, '#cf8570'], [1, '#a8624f']]);
      ctx.beginPath();
      ctx.ellipse(0, 1, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(126, 68, 54, 0.5)', 1.05);
      ctx.beginPath();
      ctx.ellipse(0, 1, 30, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = lgrad(-8, -6, 8, 6, [[0, '#f6d7c7'], [0.6, '#e8bba7'], [1, '#d49b87']]);
      ctx.beginPath();
      ctx.ellipse(0, -0.8, 22, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // 퀼팅 스티치(점선)
      pen('rgba(170, 96, 78, 0.55)', 1);
      ctx.setLineDash([2.4, 2.6]);
      ctx.beginPath();
      ctx.ellipse(0, -0.8, 17, 3.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // 상단 하이라이트
      ctx.strokeStyle = 'rgba(255, 245, 236, 0.7)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, -1.2, 15, 3, 0, Math.PI * 1.15, Math.PI * 1.8);
      ctx.stroke();
      // 담요 술 (양옆 끝)
      ctx.strokeStyle = '#c47a66';
      ctx.lineWidth = 1.5;
      for (const sx of [-29, -25, 25, 29]) {
        ctx.beginPath();
        ctx.moveTo(sx, 2);
        ctx.lineTo(sx + (sx < 0 ? -2 : 2), 7.5);
        ctx.stroke();
      }
    } else if (stageProp === 'scratcher') {
      ctx.translate(wobble * 0.4, 0);
      // 골목 나무판자·통나무 스크래처 (원통 그라데이션 · 밧줄 · 나뭇결)
      ctx.fillStyle = lgrad(-22, 4, 22, 14, [[0, '#b18a60'], [0.5, '#9a744e'], [1, '#755436']]);
      roundRect(ctx, -22, 4, 44, 10, 3.2);
      ctx.fill();
      pen('rgba(70, 48, 30, 0.5)', 1.05);
      roundRect(ctx, -22, 4, 44, 10, 3.2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 232, 196, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-18, 5.4);
      ctx.lineTo(16, 5.4);
      ctx.stroke();
      ctx.save();
      ctx.translate(-2, 6);
      ctx.rotate(-0.14);
      // 둥근 기둥 — 가로 그라데이션으로 원통 음영
      ctx.fillStyle = lgrad(-10, 0, 10, 0, [[0, '#8c6742'], [0.28, '#d6b183'], [0.55, '#c19a6b'], [0.82, '#9a754c'], [1, '#775737']]);
      roundRect(ctx, -9, -51, 18, 53, 8);
      ctx.fill();
      pen('rgba(70, 48, 30, 0.5)', 1.05);
      roundRect(ctx, -9, -51, 18, 53, 8);
      ctx.stroke();
      // 밧줄 감김 — 밝은 띠와 그늘이 번갈아
      for (let ry = -40; ry < -4; ry += 6.4) {
        ctx.strokeStyle = 'rgba(246, 224, 184, 0.85)';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-8, ry);
        ctx.quadraticCurveTo(0, ry + 2.4, 8, ry + 1.2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(116, 84, 52, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-8, ry + 3);
        ctx.quadraticCurveTo(0, ry + 5.2, 8, ry + 4);
        ctx.stroke();
      }
      // 하이라이트 띠 · 나무 결
      ctx.fillStyle = 'rgba(255, 240, 212, 0.34)';
      roundRect(ctx, -6, -48, 3.6, 46, 1.8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(104, 74, 46, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(2.4, -44);
      ctx.quadraticCurveTo(5, -26, 1.4, -8);
      ctx.stroke();
      ctx.restore();
      // 매달린 밧줄 공
      pen('rgba(96, 68, 42, 0.7)', 1.2);
      ctx.beginPath();
      ctx.moveTo(16, -34);
      ctx.lineTo(18, -20);
      ctx.stroke();
      const bx = 18 + Math.sin(this._elapsed * 2.4) * 2;
      ctx.fillStyle = rgrad(bx - 1.2, -17.6, 0.4, 5, [[0, '#f6d290'], [0.55, '#dba85e'], [1, '#a9793a']]);
      ctx.beginPath();
      ctx.arc(bx, -16, 4.7, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(110, 78, 42, 0.5)', 0.9);
      ctx.beginPath();
      ctx.arc(bx, -16, 4.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 248, 224, 0.7)';
      ctx.beginPath();
      ctx.ellipse(bx - 1.4, -17.8, 1.2, 0.9, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'cattower') {
      // 계단형 나무 궤짝 쉼터 (작은 기와 지붕 + 둥근 출입구 + 지푸라기 + 방울)
      // 아래 궤짝
      ctx.fillStyle = lgrad(0, -6, 0, 18, [[0, '#d3aa78'], [0.55, '#bb8f5d'], [1, '#9a7245']]);
      roundRect(ctx, -36, -6, 72, 24, 4.5);
      ctx.fill();
      pen('rgba(74, 50, 28, 0.5)', 1.05);
      roundRect(ctx, -36, -6, 72, 24, 4.5);
      ctx.stroke();
      for (const ly of [1.5, 8]) {
        ctx.strokeStyle = 'rgba(255, 232, 196, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-34, ly);
        ctx.lineTo(34, ly);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(96, 66, 38, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-34, ly + 1.4);
        ctx.lineTo(34, ly + 1.4);
        ctx.stroke();
      }
      for (const vx of [-18, 0, 18]) {
        ctx.strokeStyle = 'rgba(96, 66, 38, 0.4)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(vx, -5);
        ctx.lineTo(vx, 17);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 236, 204, 0.4)';
        ctx.beginPath();
        ctx.arc(vx - 6, 4, 0.8, 0, Math.PI * 2);
        ctx.arc(vx + 6, 12, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // 위 작은 궤짝
      ctx.fillStyle = lgrad(0, -30, 0, -6, [[0, '#cda373'], [0.55, '#b2885a'], [1, '#8f6b44']]);
      roundRect(ctx, -32, -30, 45, 24, 4.5);
      ctx.fill();
      pen('rgba(74, 50, 28, 0.48)', 1.0);
      roundRect(ctx, -32, -30, 45, 24, 4.5);
      ctx.stroke();
      for (const ly of [-22, -14]) {
        ctx.strokeStyle = 'rgba(96, 66, 38, 0.36)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-30, ly);
        ctx.lineTo(11, ly);
        ctx.stroke();
      }
      // 작은 지붕 (기와 느낌 나무판)
      ctx.fillStyle = lgrad(-42, -30, 20, -50, [[0, '#94714e'], [0.55, '#7d5d40'], [1, '#634831']]);
      ctx.beginPath();
      ctx.moveTo(-42, -30);
      ctx.lineTo(-11, -51);
      ctx.lineTo(21, -30);
      ctx.closePath();
      ctx.fill();
      pen('rgba(56, 38, 24, 0.55)', 1.1);
      ctx.beginPath();
      ctx.moveTo(-42, -30);
      ctx.lineTo(-11, -51);
      ctx.lineTo(21, -30);
      ctx.closePath();
      ctx.stroke();
      // 지붕 기왓줄과 하이라이트
      ctx.strokeStyle = 'rgba(240, 214, 174, 0.32)';
      ctx.lineWidth = 1;
      for (const dx of [-26, -14, -2, 10]) {
        ctx.beginPath();
        ctx.moveTo(-11 + dx * 0.95, -49 + Math.abs(dx) * 0.86);
        ctx.lineTo(-11 + dx * 1.3, -32);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255, 236, 204, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-37, -31.5);
      ctx.lineTo(-10.5, -48.6);
      ctx.stroke();
      // 출입구 (둥근 구멍 — 안쪽이 따뜻하게 그라데이션)
      ctx.fillStyle = rgrad(6, 3, 1, 15, [[0, '#2b1e14'], [0.55, '#493323'], [1, '#6a4a32']]);
      ctx.beginPath();
      ctx.ellipse(8, 6, 12, 9.8, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(52, 34, 20, 0.6)', 1.1);
      ctx.beginPath();
      ctx.ellipse(8, 6, 12, 9.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 지푸라기
      ctx.strokeStyle = '#ecd29a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, 12.5);
      ctx.lineTo(6, 8);
      ctx.moveTo(7, 13.5);
      ctx.lineTo(10, 8);
      ctx.moveTo(12.5, 12.5);
      ctx.lineTo(13.5, 8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.7)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(2.6, 12);
      ctx.lineTo(6.4, 7.8);
      ctx.stroke();
      // 작은 방울
      pen('rgba(96, 68, 42, 0.7)', 1.1);
      ctx.beginPath();
      ctx.moveTo(-30, -30);
      ctx.lineTo(-30, -20);
      ctx.stroke();
      const bellX = -30 + Math.sin(this._elapsed * 2.4) * 2;
      ctx.fillStyle = rgrad(bellX - 1, -17.5, 0.4, 4.6, [[0, '#fbe4a4'], [0.55, '#e4b55e'], [1, '#b0813a']]);
      ctx.beginPath();
      ctx.arc(bellX, -16, 4.2, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(110, 78, 42, 0.5)', 0.85);
      ctx.beginPath();
      ctx.arc(bellX, -16, 4.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 230, 0.75)';
      ctx.beginPath();
      ctx.ellipse(bellX - 1.2, -17.6, 1.1, 0.8, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'fishing_rod') {
      // 강아지풀·끈 달린 낚싯대 장난감 (대나무 그라데이션 · 펜선 · 리본)
      // 대대 — 밝은 심과 그늘 테두리를 겹쳐 그린다
      pen('rgba(74, 52, 30, 0.5)', 4.6);
      ctx.beginPath();
      ctx.moveTo(-16, 10);
      ctx.quadraticCurveTo(-2, -26, 16 + wobble, -42);
      ctx.stroke();
      ctx.strokeStyle = '#b28c5a';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-16, 10);
      ctx.quadraticCurveTo(-2, -26, 16 + wobble, -42);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 232, 190, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-17.4, 8.5);
      ctx.quadraticCurveTo(-3.6, -26, 14.4 + wobble, -41.6);
      ctx.stroke();
      // 대나무 마디
      pen('rgba(80, 56, 34, 0.55)', 1.1);
      ctx.beginPath();
      ctx.moveTo(-10.5, -5);
      ctx.lineTo(-4.6, -7.4);
      ctx.moveTo(-3, -19);
      ctx.lineTo(2.6, -21.4);
      ctx.stroke();
      // 끈
      const lx = 18 + wobble * 1.8 + Math.sin(this._elapsed * 5) * 3;
      ctx.strokeStyle = 'rgba(255, 252, 242, 0.9)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(16 + wobble, -42);
      ctx.quadraticCurveTo(12 + wobble, -26, lx, -14);
      ctx.stroke();
      // 강아지풀 이삭 (그라데이션 · 펜선 · 잔털)
      ctx.save();
      ctx.translate(lx, -12);
      ctx.rotate(0.5 + Math.sin(this._elapsed * 5) * 0.14);
      ctx.fillStyle = lgrad(-4, 0, 5, 14, [[0, '#b7d58c'], [0.55, '#8db567'], [1, '#688f49']]);
      ctx.beginPath();
      ctx.ellipse(0, 7, 4.3, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(70, 98, 52, 0.5)', 0.9);
      ctx.beginPath();
      ctx.ellipse(0, 7, 4.3, 10.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(232, 246, 196, 0.9)';
      ctx.lineWidth = 0.9;
      for (let i = -6; i <= 8; i += 3) {
        ctx.beginPath();
        ctx.moveTo(-2.8, i);
        ctx.lineTo(-7.6, i + 2.2);
        ctx.moveTo(2.8, i);
        ctx.lineTo(7.6, i + 2.2);
        ctx.stroke();
      }
      ctx.restore();
      // 빨간 리본 매듭 (하이라이트 포함)
      ctx.fillStyle = rgrad(lx - 1, -16, 0.3, 4, [[0, '#f6a594'], [0.55, '#e0776a'], [1, '#b4524a']]);
      ctx.beginPath();
      ctx.arc(lx, -15, 3.3, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(120, 52, 44, 0.5)', 0.8);
      ctx.beginPath();
      ctx.arc(lx, -15, 3.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 232, 0.7)';
      ctx.beginPath();
      ctx.arc(lx - 1, -16.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'catgrass') {
      // v3.4 — 싱싱한 캣그라스 화분 (바닥 기준 y=0) : 사기 화분 + 초록 새싹
      ctx.translate(wobble * 0.6, 0);
      ctx.fillStyle = lgrad(-18, -30, 18, 2, [[0, '#e6c49a'], [0.5, '#cfa572'], [1, '#a67d4e']]);
      roundRect(ctx, -17, -25, 34, 26, 7);
      ctx.fill();
      pen('rgba(96, 66, 38, 0.55)', 1.05);
      roundRect(ctx, -17, -25, 34, 26, 7);
      ctx.stroke();
      ctx.fillStyle = lgrad(-19, -30, 19, -20, [[0, '#f3dcb8'], [0.6, '#d9b586'], [1, '#b78d5c']]);
      ctx.beginPath();
      ctx.ellipse(0, -25, 18.5, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(110, 78, 46, 0.5)', 1);
      ctx.beginPath();
      ctx.ellipse(0, -25, 18.5, 5.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(92, 66, 44, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, -24.6, 14.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      // 초록 새싹 잎 — 바람에 살랑
      const sway = Math.sin(this._elapsed * 1.6) * 1.6;
      const blades = [
        [-10, -52, -0.5], [-6, -62, -0.25], [-2, -68, -0.05], [3, -66, 0.12], [7, -58, 0.32], [11, -50, 0.5],
        [-13, -44, -0.72], [13, -43, 0.72], [0, -58, 0.02],
      ];
      for (let i = 0; i < blades.length; i++) {
        const [bx, by, lean] = blades[i];
        const tipX = bx + lean * 16 + sway * (0.5 + (i % 3) * 0.25);
        const tipY = by - 4;
        ctx.strokeStyle = i % 2 === 0 ? '#6fa352' : '#88bd62';
        ctx.lineWidth = 3.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx * 0.55, -24);
        ctx.quadraticCurveTo(bx * 0.9 + lean * 8 + sway * 0.4, -38, tipX, tipY);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(214, 240, 168, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx * 0.55 - 0.6, -25);
        ctx.quadraticCurveTo(bx * 0.9 + lean * 8 - 0.8, -38, tipX - 0.6, tipY);
        ctx.stroke();
      }
      // 작은 화분 이름표
      ctx.fillStyle = lgrad(-6, -14, 10, -2, [[0, '#f7ebd2'], [1, '#d9bf94']]);
      roundRect(ctx, -8, -15, 16, 11, 2.4);
      ctx.fill();
      pen('rgba(104, 74, 44, 0.5)', 0.9);
      roundRect(ctx, -8, -15, 16, 11, 2.4);
      ctx.stroke();
      ctx.fillStyle = 'rgba(112, 150, 78, 0.9)';
      ctx.beginPath();
      ctx.ellipse(-1, -9.5, 3.4, 1.9, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'lamp') {
      // v3.4 — 처마에 매다는 한지 달빛 무드등 (origin = 매다는 고리)
      const sway = Math.sin(this._elapsed * 1.3) * 0.045 + wobble * 0.01;
      ctx.save();
      ctx.rotate(sway);
      ctx.strokeStyle = 'rgba(86, 62, 42, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = '#6b4a34';
      roundRect(ctx, -8, 4, 16, 4.5, 2);
      ctx.fill();
      // 은은한 불빛 번짐
      const glowA = 0.5 + Math.sin(this._elapsed * 2.2) * 0.06;
      const lg = ctx.createRadialGradient(0, 26, 2, 0, 26, 62);
      lg.addColorStop(0, `rgba(255, 214, 130, ${(0.55 * glowA).toFixed(3)})`);
      lg.addColorStop(0.45, `rgba(255, 186, 96, ${(0.22 * glowA).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(255, 186, 96, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(-64, -38, 128, 128);
      // 한지 등 몸통
      ctx.fillStyle = rgrad(-4, 20, 2, 26, [[0, '#fff3cf'], [0.5, '#ffe0a0'], [1, '#e9b45f']]);
      ctx.beginPath();
      ctx.ellipse(0, 26, 13.5, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(150, 104, 60, 0.55)', 1.05);
      ctx.beginPath();
      ctx.ellipse(0, 26, 13.5, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(170, 118, 62, 0.42)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 26, 8, 16, 0, 0, Math.PI * 2);
      ctx.moveTo(0, 9.5);
      ctx.lineTo(0, 42.5);
      ctx.moveTo(-12.4, 26);
      ctx.lineTo(12.4, 26);
      ctx.stroke();
      ctx.fillStyle = '#6b4a34';
      roundRect(ctx, -7, 6.5, 14, 4, 1.6);
      ctx.fill();
      roundRect(ctx, -7, 41, 14, 4, 1.6);
      ctx.fill();
      ctx.strokeStyle = '#c95a4a';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 45);
      ctx.lineTo(-1, 58);
      ctx.moveTo(-3.6, 45.6);
      ctx.lineTo(-4.6, 56);
      ctx.moveTo(3.6, 45.6);
      ctx.lineTo(4.6, 56);
      ctx.stroke();
      ctx.restore();
    } else if (stageProp === 'wind_chime') {
      // v3.4 — 물고기 놋쇠 풍경 (origin = 매다는 고리) : 바람에 살랑 흔들린다
      const sway = Math.sin(this._elapsed * 1.9) * 0.09 + wobble * 0.03;
      ctx.save();
      ctx.rotate(sway);
      ctx.strokeStyle = 'rgba(86, 62, 42, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = '#8a6544';
      roundRect(ctx, -10, 4, 20, 5, 2.4);
      ctx.fill();
      // 놋쇠 물고기 몸통
      ctx.fillStyle = lgrad(-14, 12, 14, 30, [[0, '#f2d488'], [0.45, '#d8a94f'], [1, '#a87a30']]);
      ctx.beginPath();
      ctx.moveTo(-14, 20);
      ctx.quadraticCurveTo(-6, 9, 8, 13);
      ctx.quadraticCurveTo(15, 16, 16, 22);
      ctx.quadraticCurveTo(10, 29, -2, 29);
      ctx.quadraticCurveTo(-12, 28, -14, 20);
      ctx.closePath();
      ctx.fill();
      pen('rgba(110, 78, 36, 0.55)', 1);
      ctx.beginPath();
      ctx.moveTo(-14, 20);
      ctx.quadraticCurveTo(-6, 9, 8, 13);
      ctx.quadraticCurveTo(15, 16, 16, 22);
      ctx.quadraticCurveTo(10, 29, -2, 29);
      ctx.quadraticCurveTo(-12, 28, -14, 20);
      ctx.closePath();
      ctx.stroke();
      // 꼬리지느러미
      ctx.fillStyle = lgrad(-22, 15, -12, 26, [[0, '#e9c672'], [1, '#b3843a']]);
      ctx.beginPath();
      ctx.moveTo(-13, 20);
      ctx.lineTo(-23, 13);
      ctx.lineTo(-21, 26);
      ctx.closePath();
      ctx.fill();
      pen('rgba(110, 78, 36, 0.5)', 0.9);
      ctx.beginPath();
      ctx.moveTo(-13, 20);
      ctx.lineTo(-23, 13);
      ctx.lineTo(-21, 26);
      ctx.closePath();
      ctx.stroke();
      // 눈·비늘
      ctx.fillStyle = 'rgba(60, 40, 20, 0.85)';
      ctx.beginPath();
      ctx.arc(8, 18, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 78, 36, 0.45)';
      ctx.lineWidth = 0.8;
      for (const [sx, sy] of [[0, 19], [-4, 22], [4, 22]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6, Math.PI * 0.15, Math.PI * 0.9);
        ctx.stroke();
      }
      // 종 추
      const clapX = 2 + Math.sin(this._elapsed * 3.4) * 2;
      ctx.strokeStyle = 'rgba(86, 62, 42, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(2, 29);
      ctx.lineTo(clapX, 38);
      ctx.stroke();
      ctx.fillStyle = rgrad(clapX - 1, 39, 0.4, 3.4, [[0, '#f7e2a6'], [0.6, '#d8aa52'], [1, '#9f7430']]);
      ctx.beginPath();
      ctx.arc(clapX, 40, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // 종이 풍경 (바람에 팔랑)
      const stripSway = Math.sin(this._elapsed * 2.6) * 3.4;
      ctx.save();
      ctx.translate(2, 30);
      ctx.rotate(stripSway * 0.02);
      ctx.fillStyle = lgrad(-4, 0, 6, 26, [[0, '#fff6e2'], [0.6, '#f3e2c2'], [1, '#dbc39c']]);
      roundRect(ctx, -4.5, 2, 9, 22, 1.8);
      ctx.fill();
      pen('rgba(140, 104, 62, 0.45)', 0.8);
      roundRect(ctx, -4.5, 2, 9, 22, 1.8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(201, 90, 74, 0.75)';
      ctx.beginPath();
      ctx.arc(0, 11, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    /* ---- v4.0 대형 아지트 목표 5종 수채화풍 도형 ------------------------------------ */
    if (stageProp === 'knit_nest') {
      // 포근한 손뜨개 둥지 — 털실 짜임 타원 바구니
      ctx.fillStyle = lgrad(-30, -22, 30, 14, [[0, '#f7d9a8'], [0.55, '#e3ac68'], [1, '#b97a3e']]);
      ctx.beginPath();
      ctx.ellipse(0, -6, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      pen('rgba(110, 72, 32, 0.55)', 1.1);
      ctx.beginPath();
      ctx.ellipse(0, -6, 30, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = lgrad(-20, -14, 20, 4, [[0, '#fff3de'], [1, '#f0c98f']]);
      ctx.beginPath();
      ctx.ellipse(0, -8, 21, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(150, 96, 44, 0.5)';
      ctx.lineWidth = 1.3;
      for (let i = -16; i <= 16; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, -23);
        ctx.quadraticCurveTo(i + 4, -6, i, 11);
        ctx.stroke();
      }
      // 동그란 털실
      ctx.fillStyle = rgrad(-10, -18, 1, 8, [[0, '#ffd1cf'], [0.6, '#e88c86'], [1, '#b95a55']]);
      ctx.beginPath();
      ctx.arc(-10, -18, 6.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'hammock') {
      // 햇살 창가 해먹 — 처마에 매단 그물 해먹과 햇살
      ctx.strokeStyle = 'rgba(104, 74, 42, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-30, -22);
      ctx.lineTo(-24, 0);
      ctx.moveTo(30, -22);
      ctx.lineTo(24, 0);
      ctx.stroke();
      ctx.fillStyle = lgrad(-26, -4, 26, 14, [[0, '#fff0c2'], [0.55, '#f3c775'], [1, '#d09343']]);
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.quadraticCurveTo(0, 18, 28, -6);
      ctx.quadraticCurveTo(0, 6, -28, -6);
      ctx.closePath();
      ctx.fill();
      pen('rgba(140, 92, 40, 0.5)', 1);
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.quadraticCurveTo(0, 18, 28, -6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(160, 110, 52, 0.35)';
      ctx.lineWidth = 0.8;
      for (let x = -18; x <= 18; x += 9) {
        ctx.beginPath();
        ctx.moveTo(x, -2);
        ctx.lineTo(x, 10);
        ctx.stroke();
      }
    } else if (stageProp === 'hanok_shelter') {
      // 고급 한옥 쉼터 — 기와 지붕 + 원목 기둥
      ctx.fillStyle = lgrad(-34, -30, 34, -8, [[0, '#8d939b'], [0.55, '#6c737c'], [1, '#4d535c']]);
      ctx.beginPath();
      ctx.moveTo(-36, -10);
      ctx.quadraticCurveTo(-20, -24, 0, -28);
      ctx.quadraticCurveTo(20, -24, 36, -10);
      ctx.lineTo(30, -6);
      ctx.lineTo(-30, -6);
      ctx.closePath();
      ctx.fill();
      pen('rgba(52, 54, 60, 0.55)', 1.1);
      ctx.beginPath();
      ctx.moveTo(-36, -10);
      ctx.quadraticCurveTo(-20, -24, 0, -28);
      ctx.quadraticCurveTo(20, -24, 36, -10);
      ctx.stroke();
      ctx.fillStyle = lgrad(-26, -6, 26, 12, [[0, '#f6e4c4'], [1, '#dbb98a']]);
      roundRect(ctx, -26, -6, 52, 16, 3);
      ctx.fill();
      // 기둥
      ctx.fillStyle = '#a8763f';
      roundRect(ctx, -27, -4, 5, 20, 1.5);
      ctx.fill();
      roundRect(ctx, 22, -4, 5, 20, 1.5);
      ctx.fill();
      // 등불
      ctx.fillStyle = rgrad(0, 0, 0.5, 7, [[0, '#fff3c4'], [0.6, '#f2bf5c'], [1, '#c98d33']]);
      ctx.beginPath();
      ctx.arc(0, 1, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageProp === 'wood_tower') {
      // 2층 원목 캣타워 — 두 층 궤짝 전망대
      ctx.fillStyle = lgrad(-26, -8, 26, 10, [[0, '#e7c692'], [1, '#c18d52']]);
      roundRect(ctx, -26, -8, 52, 18, 3);
      ctx.fill();
      pen('rgba(110, 72, 34, 0.55)', 1);
      roundRect(ctx, -26, -8, 52, 18, 3);
      ctx.stroke();
      ctx.fillStyle = '#b37f47';
      roundRect(ctx, -4, -34, 8, 28, 1.5);
      ctx.fill();
      ctx.fillStyle = lgrad(-22, -42, 22, -24, [[0, '#f3d6a5'], [1, '#ce9a5d']]);
      roundRect(ctx, -22, -42, 44, 14, 3);
      ctx.fill();
      pen('rgba(110, 72, 34, 0.55)', 1);
      roundRect(ctx, -22, -42, 44, 14, 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(120, 80, 40, 0.35)';
      ctx.lineWidth = 0.8;
      for (let y = -3; y <= 7; y += 5) {
        ctx.beginPath();
        ctx.moveTo(-24, y);
        ctx.lineTo(24, y);
        ctx.stroke();
      }
    } else if (stageProp === 'legend_signboard') {
      // 동네 명예 대장 현판 — 나무 기둥 + 금빛 휘장
      ctx.fillStyle = '#9a6a38';
      roundRect(ctx, -2.5, -8, 5, 22, 1.5);
      ctx.fill();
      ctx.fillStyle = lgrad(-22, -32, 22, -8, [[0, '#f7d98b'], [0.55, '#e3ad4d'], [1, '#b57e2c']]);
      roundRect(ctx, -22, -32, 44, 22, 4);
      ctx.fill();
      pen('rgba(110, 72, 26, 0.6)', 1.1);
      roundRect(ctx, -22, -32, 44, 22, 4);
      ctx.stroke();
      ctx.fillStyle = rgrad(0, -21, 0.5, 8, [[0, '#fff8d8'], [0.6, '#f1c04a'], [1, '#c58f1e']]);
      ctx.beginPath();
      ctx.arc(0, -21, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 80, 20, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, -21);
      ctx.lineTo(5, -21);
      ctx.moveTo(0, -26);
      ctx.lineTo(0, -16);
      ctx.stroke();
      ctx.fillStyle = 'rgba(110, 72, 26, 0.7)';
      ctx.font = '700 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('명예', 0, -12.5);
    }

    ctx.restore();
  }

  _drawCat(ctx) {
    const c = this.cat;
    // v3.2 — 차분히 땅 위에 가만히 앉은 수채화 고양이: 좌우 흔들림·점프·스쿼시·걸음 바운스 없이
    //        아주 미세한 호흡(±0.9%)과 눈 깜빡임만 남긴다
    const es = this.catEntityScale || this.entityScale || 1;
    const breathScale = 1 + Math.sin(c.breathPhase) * 0.009;

    const shadowRx = 24 * es;
    const shadowRy = 8.6 * es;
    this._drawGroundShadow(ctx, c.x, c.y + 4, shadowRx, shadowRy, {
      night: this.stage.timeOfDay === 'night' || this.stage.timeOfDay === 'rainy',
      strength: this.babyMode ? 0.96 : 1,
    });

    const breed = this.stage.breed;
    const prefix = BREED_SPRITE[breed] || 'calico';
    const cut = this._cutFor(c);
    const tf = (this.touch && !this.babyMode) ? this.touch.drawState() : null;
    const drawCut = tf && tf.cut ? tf.cut : cut;
    const entry = this._spriteEntry(breed, drawCut);

    if (entry.state === 'loaded' && entry.natural.w > 0) {
      const frame = CUT_FRAME[drawCut] || CUT_FRAME.happy;
      const scaleFit = Math.min(frame.w / entry.natural.w, frame.h / entry.natural.h);
      const drawW = entry.natural.w * scaleFit;
      const drawH = entry.natural.h * scaleFit;
      const img = this._tintedSprite(prefix, drawCut, entry);
      const ox = tf ? tf.dx : 0;
      const oy = tf ? tf.dy : 0;
      const tsx = tf ? tf.sx : 1;
      const tsy = tf ? tf.sy : 1;
      const trot = tf ? tf.rot : 0;

      ctx.save();
      ctx.translate(c.x + ox, c.y + oy);
      // 좌우 고정(facing=1) · 미세 호흡(발끝 기준) + v4.7 교감 스프링 스쿼시·기울기
      ctx.rotate(trot);
      ctx.scale(c.facing * breathScale * es * tsx, breathScale * es * tsy);
      ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();

      // v4.7 — 눈 깜빡임·눈키스: 덧그린 눈 금지! 현재 품종의 원본 감은 눈(happy) 스프라이트를 짧게 크로스페이드
      if (tf && tf.blink > 0.01 && drawCut !== 'happy') {
        const kb = Math.min(1, Math.max(0, (tf.blink - 0.45) / 0.40));
        const e2 = kb * kb * (3 - 2 * kb);
        if (e2 > 0.001) {
          const hEntry = this._spriteEntry(breed, 'happy');
          if (hEntry && hEntry.state === 'loaded' && hEntry.natural.w > 0) {
            const hFrame = CUT_FRAME.happy || CUT_FRAME.happy;
            const hFit = Math.min(hFrame.w / hEntry.natural.w, hFrame.h / hEntry.natural.h);
            const hW = hEntry.natural.w * hFit;
            const hH = hEntry.natural.h * hFit;
            const hImg = this._tintedSprite(prefix, 'happy', hEntry);
            ctx.save();
            ctx.globalAlpha = e2;
            ctx.translate(c.x + ox, c.y + oy);
            ctx.rotate(trot);
            ctx.scale(c.facing * breathScale * es * tsx, breathScale * es * tsy);
            ctx.drawImage(hImg, -hW / 2, -hH, hW, hH);
            ctx.restore();
          }
        }
      }

      // v3.2 — 1주차 눈 감은 아기 오버레이 (실제 스프라이트 눈 위치에 정확히 맞춤)
      const box = { x: c.x, y: c.y, width: drawW * es, height: drawH * es };
      const timeMs = this._elapsed * 1000;
      if (this.babyMode) {
        if (this.babyEyesClosed) drawBabyEyesClosedOverlay(ctx, box, timeMs, { blush: true, label: true, intensity: 1 });
      } else if (!this.touch && c.isBlinking && cut !== 'happy') {
        // v4.7 — 교감 컨트롤러가 붙으면 덧그린 눈 대신 품종 원본 happy 크로스페이드로 깜박인다
        drawBabyEyesClosedOverlay(ctx, box, timeMs, { blush: false, label: false, intensity: 0.5 });
      }
      return;
    }

    // 폴백: 수채화 스프라이트가 오기 전/실패 시 기존 도형 고양이
    this._drawCatVector(ctx);
  }

  _drawCatVector(ctx) {
    const c = this.cat;
    const palette = BREED_PALETTES[this.stage.breed] || BREED_PALETTES.calico;
    const isSleeping = c.state === 'interact' && c.interactType === 'sleep';
    const isEating = c.state === 'interact' && c.interactType === 'eat';
    const breathScale = 1 + Math.sin(c.breathPhase) * 0.009;

    ctx.save();
    const esv = this.catEntityScale || this.entityScale || 1;
    ctx.translate(c.x, c.y);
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

    // 다리 (v3.2 — 걷기 없음: 제자리에 앉은 자세)
    if (!isSleeping) {
      const step = 0;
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
        const es = this.catEntityScale || this.entityScale || 1;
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
