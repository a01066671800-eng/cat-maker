// baby_minigames_v32.js
// 〈길냥이 메이커 v3.2.1 → v4.0.1〉 1~4주차 아기 시절 미니게임 4종
//  · v4.0.1 — 알밤2호(@albam2ho9) 님 비서 리메이크: 어미·아기 수채화 감성 + 3종 조작 완전 분리 (도형 고양이 0건)
//    - mountBabyFeedMinigame    : 🤱 어미젖 꾹꾹이 — 어미 품에 파고든 아기 · 왼발/오른발 패드 14박자 리듬 노트·수축 링 PERFECT/GOOD/MISS 판정
//    - mountBabyTouchMinigame   : ✋ 쭙쌍이 쓰다듬기 — 3부위 좋아하는 스팟 찾기·과속 페널티·14초 (v3.6.1 레거시 · baby_touch 는 v4.0 양손 꾹꾹이 모듈)
//    - mountBabySleepMinigame   : 👅 어미냥이 그루밍 재우기 — 손가락으로 직접 쓱쓱 문지르는 그루밍 스트로크 · 졸음 0→100% · _happy→_sleepy(과속 _angry)
//    - mountSiblingPlayMinigame : 🐾 형제들이랑 놀기 — 5개 풀숲 스팟에서 튀어나오는 수채화 형제 3품종(_jump/_hunt) 터치 낚아채기 (2~4주차 개안 후 해금 · 14초)
//  · v4.0.1 세 게임 공통: assets/sprites/{breed}_{pose}.webp + bg_azit_shelter_spring.webp 수채화 배경
//    touch-action:none · setPointerCapture · root.dataset · ctx.done({ minigameId, careKey, grade, score, maxScore, careWeight })
//  · minigame_fx_kit.js (한지 수채화 배경·파티클·플로팅 텍스트·품종 수채화 스프라이트)
//    + cat_voices.js (아기 고양이 음성) + 내 품종 아기 고양이 이미지 연동
//  · 규격: mount(container, ctx) → { unmount() } / 종료 시 ctx.done({ minigameId, careKey, grade, score, maxScore, careWeight })
//  · 성적(great 1.5 / good 1.0 / miss 0.7)에 따라 babyCareCounts 가중치 반영 (applyBabyMinigameOutcome)

import {
  drawHanjiBackdrop,
  createFxController,
  loadBreedSprite,
  drawBreedSprite,
  breedSpritePrefix,
} from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';
import { drawBabyEyesClosedOverlay } from '../core/baby_milestone_and_ui_v32.js';
// v4.0 — 1~4주차 쭙쌍이 쓰다듬기: 양손 왼발/오른발 꾹꾹이 패드 · 수채화 고양이 스쿼시&틸트 물리 · 발바닥 도장
import { mountBabySuckleTouchMinigame } from './suckle_feel_and_scaling_v40.js';

export const BABY_CARE_GRADE_WEIGHTS = Object.freeze({
  great: 1.5, // 대성공
  good: 1.0, // 성공
  miss: 0.7, // 아쉬움
});

// v4.0 — 수령 모듈(suckle_feel_and_scaling_v40.js)이 안을 때 BABY_CARE_GRADE_WEIGHTS(1.5/1.0/0.7)를 쓰도록 전역에도 알린다
if (typeof window !== 'undefined') window.BABY_CARE_GRADE_WEIGHTS = BABY_CARE_GRADE_WEIGHTS;

export const BABY_MINIGAME_META = Object.freeze({
  baby_feed: {
    id: 'baby_feed',
    careKey: 'feed',
    icon: '🤱',
    label: '어미젖 꾹꾹이',
    unlockWeek: 1,
    requiresEyesOpen: false,
  },
  baby_touch: {
    id: 'baby_touch',
    careKey: 'touch',
    icon: '✋',
    label: '만지기 (쓰다듬기)',
    unlockWeek: 1,
    requiresEyesOpen: false,
  },
  baby_sleep: {
    id: 'baby_sleep',
    careKey: 'sleep',
    icon: '👅',
    label: '어미냥이 그루밍 재우기',
    unlockWeek: 1,
    requiresEyesOpen: false,
  },
  sibling_play: {
    id: 'sibling_play',
    careKey: 'touch', // 형제 놀이: touch 70% + sleep 30% 분산 누적
    icon: '🐾',
    label: '형제들이랑 놀기',
    unlockWeek: 2,
    requiresEyesOpen: true,
  },
});

/** 주차·개안 상태에 따른 실행 가능 아기 미니게임 목록 */
export function getAvailableBabyMinigames(week = 1, eyesClosed = Number(week) <= 1) {
  const w = Number(week ?? 1);
  return Object.values(BABY_MINIGAME_META).filter((item) => {
    if (w < item.unlockWeek) return false;
    if (item.requiresEyesOpen && eyesClosed) return false;
    return true;
  });
}

/** 성적별 babyCareCounts 가중치 계산 + state 누적 반영 (sibling_play 는 touch 70% + sleep 30%) */
export function applyBabyMinigameOutcome(state, minigameId, outcome = {}) {
  if (!state) return null;
  if (!state.babyCareCounts || typeof state.babyCareCounts !== 'object') {
    state.babyCareCounts = { feed: 0, touch: 0, sleep: 0 };
  }
  const grade = outcome.grade && BABY_CARE_GRADE_WEIGHTS[outcome.grade] ? outcome.grade : 'good';
  const weight = Number((outcome.careWeight ?? BABY_CARE_GRADE_WEIGHTS[grade]).toFixed(2));
  const meta = BABY_MINIGAME_META[minigameId] ?? BABY_MINIGAME_META.baby_touch;

  if (minigameId === 'sibling_play') {
    const touchGain = Number((weight * 0.7).toFixed(2));
    const sleepGain = Number((weight * 0.3).toFixed(2));
    state.babyCareCounts.touch = Number(((state.babyCareCounts.touch ?? 0) + touchGain).toFixed(2));
    state.babyCareCounts.sleep = Number(((state.babyCareCounts.sleep ?? 0) + sleepGain).toFixed(2));
    state.siblingPlayCount = Number(state.siblingPlayCount ?? 0) + 1;
    return {
      minigameId,
      grade,
      weight,
      appliedWeights: { touch: touchGain, sleep: sleepGain },
      babyCareCounts: { ...state.babyCareCounts },
    };
  }

  const key = meta.careKey;
  state.babyCareCounts[key] = Number(((state.babyCareCounts[key] ?? 0) + weight).toFixed(2));
  return {
    minigameId,
    grade,
    weight,
    appliedWeights: { [key]: weight },
    babyCareCounts: { ...state.babyCareCounts },
  };
}

/* =========================================================================
 * 공통 유틸 — 캔버스 수채화 그리기 · 사운드 · 성적
 * ========================================================================= */

const W = 360;
const H = 300;

function gradeFromRatio(ratio) {
  if (ratio >= 0.8) return { grade: 'great', label: '대성공!' };
  if (ratio >= 0.45) return { grade: 'good', label: '성공!' };
  return { grade: 'miss', label: '아쉬움' };
}

function pickOne(list, rng = Math.random) {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

function roundRect(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

function drawHeartShape(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y + s * 0.72);
  c.bezierCurveTo(x - s * 1.45, y - s * 0.18, x - s * 0.82, y - s * 1.32, x, y - s * 0.44);
  c.bezierCurveTo(x + s * 0.82, y - s * 1.32, x + s * 1.45, y - s * 0.18, x, y + s * 0.72);
  c.closePath();
}

function drawStarShape(c, x, y, r, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const ang = (Math.PI * i) / points - Math.PI / 2;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
}

function drawSpeechBubble(c, x, y, text, opts = {}) {
  const size = opts.size || 12;
  c.save();
  c.font = `800 ${size}px 'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif`;
  const tw = c.measureText(text).width;
  const bw = tw + 18;
  const bh = size + 12;
  const bx = Math.max(4, Math.min(W - bw - 4, x - bw / 2));
  const by = Math.max(4, y - bh);
  c.fillStyle = opts.bg || 'rgba(255,251,242,0.96)';
  c.strokeStyle = opts.border || 'rgba(206,166,120,0.8)';
  c.lineWidth = 1.6;
  roundRect(c, bx, by, bw, bh, 10);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(x - 5, by + bh - 1);
  c.lineTo(x, by + bh + 6);
  c.lineTo(x + 5, by + bh - 1);
  c.closePath();
  c.fill();
  c.fillStyle = opts.fg || '#5c4433';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, by + bh / 2 + 0.5);
  c.restore();
}

function drawFallbackCat(c, x, y, width, color = '#e7ad63') {
  // 스프라이트 로드 전에도 빈 화면이 되지 않도록 그리는 수채화풍 아기 고양이 실루엣
  const r = width * 0.34;
  c.save();
  c.fillStyle = 'rgba(60, 44, 30, 0.18)';
  c.beginPath();
  c.ellipse(x, y, r * 1.1, r * 0.32, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y - r * 1.05, r * 1.04, r * 0.98, 0, 0, Math.PI * 2);
  c.fill();
  // 귀
  c.beginPath();
  c.moveTo(x - r * 0.86, y - r * 1.5);
  c.lineTo(x - r * 0.58, y - r * 2.1);
  c.lineTo(x - r * 0.2, y - r * 1.74);
  c.moveTo(x + r * 0.86, y - r * 1.5);
  c.lineTo(x + r * 0.58, y - r * 2.1);
  c.lineTo(x + r * 0.2, y - r * 1.74);
  c.fill();
  // 눈
  c.fillStyle = '#3a2a1d';
  c.beginPath();
  c.arc(x - r * 0.36, y - r * 1.14, r * 0.09, 0, Math.PI * 2);
  c.arc(x + r * 0.36, y - r * 1.14, r * 0.09, 0, Math.PI * 2);
  c.fill();
  // 볼
  c.fillStyle = 'rgba(244, 152, 146, 0.4)';
  c.beginPath();
  c.ellipse(x - r * 0.6, y - r * 0.92, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
  c.ellipse(x + r * 0.6, y - r * 0.92, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function sayVoice(ctx, key, throttleMs = 0) {
  try {
    if (!ctx) return;
    if (ctx.muted) return;
    if (throttleMs > 0) {
      const now = performance.now();
      if (sayVoice._last && sayVoice._last.key === key && now - sayVoice._last.at < throttleMs) return;
      sayVoice._last = { key, at: now };
    }
    if (ctx.voices && typeof ctx.voices.play === 'function') {
      ctx.voices.play(key);
      return;
    }
    const vol = typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8;
    playCatVoice(key, { volume: vol, muted: false }).catch(() => {});
  } catch (err) {
    /* 음성 미지원 환경 무시 */
  }
}

function softTone(ctx, freq = 520, duration = 0.08, gainScale = 0.05) {
  try {
    if (ctx && ctx.muted) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    softTone._ac = softTone._ac || new AC();
    const ac = softTone._ac;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const vol = typeof ctx?.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 1;
    if (vol <= 0) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainScale * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch (err) {
    /* 오디오 제한 환경 무시 */
  }
}

function createBase(container, id, captionText) {
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = `sc-baby-mg sc-baby-${id} v321-mg-root`;
  root.dataset.babyMg = id;
  root.dataset.minigame = id;

  const sub = document.createElement('div');
  sub.className = 'sc-mg-sub v321-mg-guide';

  const canvasWrap = document.createElement('div');
  canvasWrap.className = 'v321-canvas-wrap';
  const canvas = document.createElement('canvas');
  canvas.className = 'v321-canvas sc-mg-canvas';
  canvas.width = Math.round(W * 2);
  canvas.height = Math.round(H * 2);
  const c = canvas.getContext('2d');
  c.scale(2, 2);
  canvasWrap.appendChild(canvas);

  const status = document.createElement('div');
  status.className = 'sc-mg-status v321-mg-status';

  root.append(sub, canvasWrap, status);
  container.appendChild(root);

  if (captionText) sub.textContent = captionText;

  return { root, sub, canvas, c, status, canvasWrap };
}

function attachSprite(root, breedKey, cut, slot) {
  let alive = true;
  root.dataset.spriteReady = '0';
  loadBreedSprite(breedKey, cut).then((img) => {
    if (!alive) return;
    if (img && img.naturalWidth > 0) {
      slot.img = img;
      root.dataset.spriteReady = '1';
    }
  });
  return () => {
    alive = false;
  };
}

function canvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * W,
    y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * H,
  };
}

function drawMainCat(c, sprite, x, y, width, timeMs, opts = {}) {
  const drew = sprite.img ? drawBreedSprite(c, sprite.img, x, y, { width, height: opts.height, bouncePhase: opts.bouncePhase || 0, bounceAmp: opts.bounceAmp || 0, flipX: opts.flipX, alpha: opts.alpha, shadow: opts.shadow !== false }) : false;
  if (!drew) {
    drawFallbackCat(c, x, y, width, opts.fallbackColor || '#e7ad63');
    return;
  }
  if (opts.eyesClosed) {
    const h = sprite.img.naturalHeight / Math.max(1, sprite.img.naturalWidth) * width;
    drawBabyEyesClosedOverlay(c, { x, y, width, height: h }, timeMs, { blush: opts.blush !== false, label: opts.closedLabel !== false, intensity: opts.closedIntensity ?? 1 });
  }
}

/* =========================================================================
 * v4.0.1 공통 헬퍼 — 어미·아기 수채화 스프라이트 로더 · 수채화 배경 · 효과음 · 셸
 *  · 도형 고양이 0건: assets/sprites/{breed}_{pose}.webp (7품종 × 6포즈)
 *    + assets/art/bg/bg_azit_shelter_spring.webp 수채화 배경
 * ========================================================================= */

const VALID_SPRITE_BREEDS = new Set([
  'black',
  'brown',
  'calico',
  'cheese',
  'tabby',
  'tuxedo',
  'white',
]);

const BREED_ALIAS_MAP = Object.freeze({
  orange: 'cheese',
  ginger: 'cheese',
  yellow: 'cheese',
  brown_tabby: 'brown',
  mackerel_tabby: 'tabby',
  silver_tabby: 'tabby',
  grey_tabby: 'tabby',
  gray_tabby: 'tabby',
  choco: 'brown',
  tux: 'tuxedo',
  bicolor: 'tuxedo',
  tricolor: 'calico',
  삼색: 'calico',
  치즈: 'cheese',
  고등어: 'tabby',
  턱시도: 'tuxedo',
  까만고양이: 'black',
  올블랙: 'black',
  하얀고양이: 'white',
  올화이트: 'white',
});

export function resolveSpriteBreed(rawBreed) {
  const key = String(rawBreed || '').trim().toLowerCase();
  if (VALID_SPRITE_BREEDS.has(key)) return key;
  if (BREED_ALIAS_MAP[key]) return BREED_ALIAS_MAP[key];
  return 'cheese';
}

function pickMotherBreed(ctx, babyBreed) {
  const explicit = ctx?.motherBreed || ctx?.cat?.motherBreed;
  if (explicit) return resolveSpriteBreed(explicit);
  return babyBreed;
}

function pickSiblingBreeds(babyBreed, count = 3) {
  const pool = [...VALID_SPRITE_BREEDS].filter((b) => b !== babyBreed);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function createAssetLoader() {
  const cache = new Map();
  const load = (src) => {
    if (cache.has(src)) return cache.get(src);
    const entry = { img: new Image(), loaded: false, failed: false };
    entry.img.decoding = 'async';
    entry.img.onload = () => {
      entry.loaded = true;
    };
    entry.img.onerror = () => {
      entry.failed = true;
    };
    entry.img.src = src;
    cache.set(src, entry);
    return entry;
  };
  const sprite = (breed, pose) => load(`assets/sprites/${resolveSpriteBreed(breed)}_${pose}.webp`);
  const bg = (path = 'assets/art/bg/bg_azit_shelter_spring.webp') => load(path);
  return { load, sprite, bg };
}

function drawCoverImage(ctx, entry, width, height, alpha = 1) {
  if (!entry || !entry.loaded || !entry.img.naturalWidth) return false;
  const iw = entry.img.naturalWidth;
  const ih = entry.img.naturalHeight;
  const scale = Math.max(width / iw, height / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (width - dw) * 0.5;
  const dy = (height - dh) * 0.5;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(entry.img, dx, dy, dw, dh);
  ctx.restore();
  return true;
}

function drawSpriteCentered(
  ctx,
  entry,
  cx,
  cy,
  targetHeight,
  { scaleX = 1, scaleY = 1, rotation = 0, alpha = 1, flipX = false } = {}
) {
  if (!entry || !entry.loaded || !entry.img.naturalWidth) return false;
  const ratio = entry.img.naturalWidth / Math.max(1, entry.img.naturalHeight);
  const h = targetHeight;
  const w = h * ratio;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale((flipX ? -1 : 1) * scaleX, scaleY);
  ctx.drawImage(entry.img, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
  return true;
}

function createSoundFx(ctx = {}) {
  let audioCtx = null;
  const volume = () => (typeof ctx?.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 1);
  const ensure = () => {
    if (ctx?.muted) return null;
    if (volume() <= 0) return null;
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    return audioCtx;
  };
  const playTone = (freq, endFreq, duration = 0.09, type = 'sine', gainVal = 0.06) => {
    const ac = ensure();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal * volume(), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  };
  return {
    perfect: () => {
      playTone(580, 880, 0.09, 'triangle', 0.07);
      setTimeout(() => playTone(880, 1170, 0.1, 'sine', 0.05), 40);
    },
    good: () => playTone(460, 620, 0.08, 'sine', 0.055),
    miss: () => playTone(210, 140, 0.12, 'sawtooth', 0.035),
    purr: () => playTone(165, 195, 0.14, 'triangle', 0.045),
    pop: () => playTone(520, 790, 0.08, 'triangle', 0.065),
    finish: () => {
      playTone(523, 659, 0.12, 'triangle', 0.06);
      setTimeout(() => playTone(659, 784, 0.16, 'triangle', 0.06), 90);
    },
    close: () => {
      if (audioCtx && typeof audioCtx.close === 'function') audioCtx.close().catch(() => {});
      audioCtx = null;
    },
  };
}

function computeGrade(score, maxScore, greatRatio = 0.8, goodRatio = 0.45) {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= greatRatio) return 'great';
  if (ratio >= goodRatio) return 'good';
  return 'miss';
}

function buildShell(container, { minigameId, careKey, title, subtitle }) {
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = `baby-minigame-root v321-mg-root sc-baby-mg sc-baby-${minigameId}`;
  root.dataset.babyMg = minigameId;
  root.dataset.minigame = minigameId;
  root.dataset.careKey = careKey;
  // 기존 QA 호환 식별자: data-baby-care="feed" / "sleep" / "touch" / "play"
  root.dataset.babyCare = careKey;
  root.dataset.grade = '';
  root.dataset.score = '0';
  root.dataset.maxScore = '0';
  root.dataset.finished = 'false';
  root.style.cssText = [
    'position:relative',
    'width:100%',
    'max-width:380px',
    'margin:0 auto',
    'border-radius:20px',
    'overflow:hidden',
    'background:#fdf8ef',
    'box-shadow:0 10px 28px rgba(72,52,38,0.14)',
    'font-family:"Pretendard","Apple SD Gothic Neo",sans-serif',
    'user-select:none',
    '-webkit-user-select:none',
    'touch-action:none',
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText = [
    'padding:12px 14px 10px',
    'background:linear-gradient(180deg,#fff7ea,#fdf1df)',
    'border-bottom:1px solid rgba(154,116,78,0.16)',
  ].join(';');

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;';

  const titleEl = document.createElement('div');
  titleEl.textContent = title;
  titleEl.style.cssText = 'font-size:16px;font-weight:800;color:#473222;';

  const badgeEl = document.createElement('div');
  badgeEl.style.cssText = [
    'font-size:12px',
    'font-weight:700',
    'color:#7c5234',
    'background:#fff',
    'padding:4px 10px',
    'border-radius:999px',
    'border:1px solid rgba(154,116,78,0.25)',
  ].join(';');

  const subEl = document.createElement('div');
  subEl.textContent = subtitle;
  subEl.style.cssText = 'margin-top:4px;font-size:12px;color:#7a5e48;line-height:1.35;';

  const barWrap = document.createElement('div');
  barWrap.style.cssText = [
    'margin-top:8px',
    'height:8px',
    'border-radius:999px',
    'background:rgba(154,116,78,0.16)',
    'overflow:hidden',
  ].join(';');

  const barFill = document.createElement('div');
  barFill.style.cssText = [
    'height:100%',
    'width:0%',
    'border-radius:999px',
    'background:linear-gradient(90deg,#f59e6c,#ef6f82)',
    'transition:width 0.14s ease-out',
  ].join(';');

  barWrap.appendChild(barFill);
  topRow.append(titleEl, badgeEl);
  header.append(topRow, subEl, barWrap);

  const stageWrap = document.createElement('div');
  stageWrap.style.cssText = 'position:relative;width:100%;height:320px;touch-action:none;';

  const canvas = document.createElement('canvas');
  canvas.className = 'v321-canvas sc-mg-canvas';
  canvas.style.cssText =
    'display:block;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;';
  stageWrap.appendChild(canvas);

  root.append(header, stageWrap);
  container.appendChild(root);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(320, Math.round(stageWrap.clientWidth || 380));
  const height = 320;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const c2d = canvas.getContext('2d');
  c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  root.dataset.stageW = String(width);
  root.dataset.stageH = String(height);

  return { root, badgeEl, barFill, stageWrap, canvas, c2d, width, height };
}

function drawPawStamp(ctx, x, y, size, alpha, color = '#ff87a6') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.18, size * 0.34, size * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  const toes = [
    [-0.32, -0.18],
    [-0.11, -0.34],
    [0.11, -0.34],
    [0.32, -0.18],
  ];
  for (const [ox, oy] of toes) {
    ctx.beginPath();
    ctx.arc(x + ox * size, y + oy * size, size * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* =========================================================================
 * 1) 🤱 어미젖 꾹꾹이 — 어미 품에 파고든 아기 고양이 리듬게임 (v4.0.1 전면 리메이크)
 *  · 젖병·도형 고양이 제거 — 어미/아기 수채화 스프라이트 + 수채화 아지트 배경
 *  · 하단 [🐾 왼발 꾹] / [🐾 오른발 꾹] 패드 · 14박자 리듬 노트 & 수축 링
 *    PERFECT / GOOD / MISS 판정 · 스쿼시&틸트 · 발바닥 도장 · 우유방울 · 진동
 * ========================================================================= */

export function mountBabyFeedMinigame(container, ctx = {}) {
  const babyBreed = resolveSpriteBreed(ctx.breed || ctx.cat?.breed);
  const motherBreed = pickMotherBreed(ctx, babyBreed);
  const assets = createAssetLoader();
  const sfx = createSoundFx(ctx);

  const bgEntry = assets.bg('assets/art/bg/bg_azit_shelter_spring.webp');
  const motherSleepy = assets.sprite(motherBreed, 'sleepy');
  const motherHappy = assets.sprite(motherBreed, 'happy');
  const babyHungry = assets.sprite(babyBreed, 'hungry');
  const babyHappy = assets.sprite(babyBreed, 'happy');

  const ui = buildShell(container, {
    minigameId: 'baby_feed',
    careKey: 'feed',
    title: '🤱 어미젖 꾹꾹이',
    subtitle: '어미 품에 파고들어 왼발·오른발 번갈아 꾹꾹!',
  });

  // 하단 양손 엄지 패드
  const padBar = document.createElement('div');
  padBar.style.cssText = [
    'display:grid',
    'grid-template-columns:1fr 1fr',
    'gap:10px',
    'padding:10px 12px 14px',
    'background:#fff6e8',
    'border-top:1px solid rgba(154,116,78,0.16)',
    'touch-action:none',
  ].join(';');

  const makePad = (label, side) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.dataset.side = side;
    btn.style.cssText = [
      'height:56px',
      'border:none',
      'border-radius:16px',
      'font-size:15px',
      'font-weight:800',
      'color:#5b3721',
      'background:linear-gradient(180deg,#ffe8cf,#ffd2ad)',
      'box-shadow:0 4px 0 #dfa97f',
      'cursor:pointer',
      'touch-action:none',
      'transition:transform 0.06s ease',
    ].join(';');
    return btn;
  };

  const leftBtn = makePad('🐾 왼발 꾹', 'left');
  const rightBtn = makePad('🐾 오른발 꾹', 'right');
  padBar.append(leftBtn, rightBtn);
  ui.root.appendChild(padBar);

  // 리듬 노트 생성 (14박자, 왼발 -> 오른발 -> 왼발 교대)
  const TOTAL_BEATS = 14;
  const BEAT_INTERVAL = 740;
  const FIRST_BEAT_MS = 1050;
  const PERFECT_MS = 120;
  const GOOD_MS = 240;
  const TRAVEL_MS = 1000;
  const MAX_SCORE = TOTAL_BEATS * 2;

  const notes = Array.from({ length: TOTAL_BEATS }, (_, idx) => ({
    id: idx,
    side: idx % 2 === 0 ? 'left' : 'right',
    hitTime: FIRST_BEAT_MS + idx * BEAT_INTERVAL,
    judged: false,
    result: null,
  }));

  ui.root.dataset.maxScore = String(MAX_SCORE);

  let score = 0;
  let hits = 0;
  let combo = 0;
  let milkGauge = 0; // 0 ~ 100
  let finished = false;
  let rafId = 0;
  const startTime = performance.now();

  let babySquash = 0;
  let babyTilt = 0;
  let motherBounce = 0;
  let activeFlashSide = null;
  let activeFlashUntil = 0;

  const particles = [];
  const stamps = [];
  const floatTexts = [];

  const laneX = {
    left: ui.width * 0.27,
    right: ui.width * 0.73,
  };
  const targetY = ui.height - 34;

  const spawnFeedback = (side, label, color, strong = false) => {
    const px = laneX[side];
    const py = targetY - 12;
    floatTexts.push({
      text: label,
      x: px,
      y: py - 18,
      vy: -0.9,
      alpha: 1,
      color,
      size: strong ? 19 : 15,
    });
    if (strong || label.startsWith('GOOD')) {
      stamps.push({
        x: px + (Math.random() - 0.5) * 26,
        y: targetY - 6 + (Math.random() - 0.5) * 10,
        size: strong ? 24 : 18,
        alpha: 0.9,
      });
      const count = strong ? 9 : 5;
      for (let i = 0; i < count; i += 1) {
        const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 1.4 + Math.random() * (strong ? 3.2 : 2.1);
        particles.push({
          x: ui.width * 0.5 + (Math.random() - 0.5) * 44,
          y: ui.height * 0.56,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.8,
          r: strong ? 4.5 : 3.5,
          alpha: 1,
          kind: i % 3 === 0 ? 'heart' : 'milk',
        });
      }
    }
  };

  const finishGame = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const grade = computeGrade(score, MAX_SCORE, 0.78, 0.44);
    ui.root.dataset.grade = grade;
    ui.root.dataset.score = String(score);
    ui.root.dataset.finished = 'true';
    if (typeof ctx.onProgress === 'function') ctx.onProgress(1);
    sfx.finish();
    ctx.done?.({
      minigameId: 'baby_feed',
      careKey: 'feed',
      grade,
      score,
      maxScore: MAX_SCORE,
      careWeight: BABY_CARE_GRADE_WEIGHTS[grade] ?? 1.0,
    });
  };

  const judgePress = (side, elapsed) => {
    if (finished) return;
    activeFlashSide = side;
    activeFlashUntil = elapsed + 140;

    // 현재 판정 가능 범위 내 가장 가까운 미판정 노트 탐색
    const candidate = notes.find(
      (n) => !n.judged && Math.abs(elapsed - n.hitTime) <= GOOD_MS + 70
    );

    if (!candidate) {
      combo = 0;
      babyTilt = side === 'left' ? -0.14 : 0.14;
      sfx.miss();
      spawnFeedback(side, 'MISS', '#9b7c68', false);
      ui.root.dataset.combo = String(combo);
      return;
    }

    if (candidate.side !== side) {
      candidate.judged = true;
      candidate.result = 'miss';
      combo = 0;
      babyTilt = side === 'left' ? -0.16 : 0.16;
      sfx.miss();
      spawnFeedback(side, '엇박 MISS', '#c76565', false);
      ui.root.dataset.combo = String(combo);
      return;
    }

    const diff = Math.abs(elapsed - candidate.hitTime);
    candidate.judged = true;

    if (diff <= PERFECT_MS) {
      candidate.result = 'perfect';
      score += 2;
      hits += 1;
      combo += 1;
      milkGauge = Math.min(100, milkGauge + 100 / TOTAL_BEATS + 1.8);
      babySquash = 0.24;
      babyTilt = side === 'left' ? -0.15 : 0.15;
      motherBounce = 0.08;
      navigator.vibrate?.(16);
      sfx.perfect();
      spawnFeedback(side, combo >= 3 ? `PERFECT x${combo}` : 'PERFECT!', '#e85d75', true);
    } else if (diff <= GOOD_MS) {
      candidate.result = 'good';
      score += 1;
      hits += 1;
      combo += 1;
      milkGauge = Math.min(100, milkGauge + (100 / TOTAL_BEATS) * 0.72);
      babySquash = 0.15;
      babyTilt = side === 'left' ? -0.1 : 0.1;
      motherBounce = 0.05;
      navigator.vibrate?.(10);
      sfx.good();
      spawnFeedback(side, 'GOOD!', '#eb8c42', false);
    } else {
      candidate.result = 'miss';
      combo = 0;
      sfx.miss();
      spawnFeedback(side, 'MISS', '#9b7c68', false);
    }

    ui.root.dataset.score = String(score);
    ui.root.dataset.hits = String(hits);
    ui.root.dataset.combo = String(combo);
    ui.root.dataset.milk = String(Math.round(milkGauge));
    ui.barFill.style.width = `${Math.round(milkGauge)}%`;
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, milkGauge / 100));
  };

  const bindPad = (btn, side) => {
    const onDown = (e) => {
      e.preventDefault();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch (_) {}
      btn.style.transform = 'translateY(3px) scale(0.97)';
      judgePress(side, performance.now() - startTime);
    };
    const onUp = () => {
      btn.style.transform = 'translateY(0) scale(1)';
    };
    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
    return () => {
      btn.removeEventListener('pointerdown', onDown);
      btn.removeEventListener('pointerup', onUp);
      btn.removeEventListener('pointercancel', onUp);
    };
  };

  const unbindLeft = bindPad(leftBtn, 'left');
  const unbindRight = bindPad(rightBtn, 'right');

  const loop = (now) => {
    if (finished) return;
    const elapsed = now - startTime;

    // 지나간 노트 자동 MISS 처리
    for (const n of notes) {
      if (!n.judged && elapsed - n.hitTime > GOOD_MS + 40) {
        n.judged = true;
        n.result = 'miss';
        combo = 0;
        spawnFeedback(n.side, 'MISS', '#9b7c68', false);
      }
    }

    // 스프링 감쇠
    babySquash *= 0.84;
    babyTilt *= 0.84;
    motherBounce *= 0.86;

    const c = ui.c2d;
    c.clearRect(0, 0, ui.width, ui.height);

    // 1. 수채화 아지트 배경
    if (!drawCoverImage(c, bgEntry, ui.width, ui.height, 0.95)) {
      c.fillStyle = '#faeedc';
      c.fillRect(0, 0, ui.width, ui.height);
    }
    c.fillStyle = 'rgba(255, 249, 238, 0.32)';
    c.fillRect(0, 0, ui.width, ui.height);

    // 포근한 둥지 담요
    c.save();
    c.fillStyle = 'rgba(255, 232, 206, 0.88)';
    c.beginPath();
    c.ellipse(ui.width * 0.5, ui.height * 0.62, 138, 48, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 2. 어미 고양이 수채화 스프라이트 (큼직하게)
    const mEntry = combo >= 3 ? motherHappy : motherSleepy;
    const mDrawn = drawSpriteCentered(c, mEntry, ui.width * 0.5, ui.height * 0.44, 178, {
      scaleX: 1 + motherBounce * 0.5,
      scaleY: 1 - motherBounce * 0.35,
    });

    // 3. 어미 품에 파고든 아기 고양이 수채화 스프라이트 (작게)
    const bEntry = milkGauge >= 35 || combo >= 2 ? babyHappy : babyHungry;
    const bDrawn = drawSpriteCentered(
      c,
      bEntry,
      ui.width * 0.5 + babyTilt * 36,
      ui.height * 0.56,
      96,
      {
        scaleX: 1 + babySquash,
        scaleY: 1 - babySquash * 0.72,
        rotation: babyTilt,
      }
    );

    if (!mDrawn && !bDrawn) {
      c.fillStyle = '#7c5234';
      c.font = '700 13px sans-serif';
      c.textAlign = 'center';
      c.fillText('수채화 스프라이트 불러오는 중...', ui.width * 0.5, ui.height * 0.5);
    }

    // 4. 리듬 레인 & 타겟 링 (왼발 / 오른발)
    for (const side of ['left', 'right']) {
      const lx = laneX[side];
      const isFlash = activeFlashSide === side && elapsed < activeFlashUntil;

      c.save();
      c.strokeStyle = 'rgba(199, 138, 92, 0.25)';
      c.lineWidth = 2;
      c.setLineDash([5, 5]);
      c.beginPath();
      c.moveTo(lx, 18);
      c.lineTo(lx, targetY - 22);
      c.stroke();
      c.restore();

      c.save();
      c.fillStyle = isFlash ? 'rgba(255, 165, 188, 0.45)' : 'rgba(255, 250, 242, 0.78)';
      c.strokeStyle = isFlash ? '#ef6f82' : '#d29a6c';
      c.lineWidth = isFlash ? 3.5 : 2.5;
      c.beginPath();
      c.arc(lx, targetY, 22, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.restore();
    }

    // 다가오는 리듬 노트 & 수축 가이드 링
    for (const n of notes) {
      if (n.judged) continue;
      const remain = n.hitTime - elapsed;
      if (remain > TRAVEL_MS || remain < -GOOD_MS - 40) continue;

      const progress = 1 - remain / TRAVEL_MS;
      const ny = 18 + progress * (targetY - 18);
      const lx = laneX[n.side];

      // 타겟 수축 링
      if (remain > -60 && remain < 520) {
        const ringR = 22 + Math.max(0, remain / 520) * 24;
        c.save();
        c.strokeStyle = n.side === 'left' ? 'rgba(240,120,145,0.7)' : 'rgba(240,155,90,0.7)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(lx, targetY, ringR, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      // 떨어지는 박자 노트 (발바닥 모양)
      c.save();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(lx, ny, 16, 0, Math.PI * 2);
      c.fill();
      c.restore();
      drawPawStamp(
        c,
        lx,
        ny,
        22,
        0.95,
        n.side === 'left' ? '#ef6f82' : '#f0944d'
      );
    }

    // 5. 발바닥 도장 / 우유방울 / 하트 / 판정 텍스트
    for (let i = stamps.length - 1; i >= 0; i -= 1) {
      const s = stamps[i];
      s.alpha -= 0.02;
      if (s.alpha <= 0) {
        stamps.splice(i, 1);
      } else {
        drawPawStamp(c, s.x, s.y, s.size, s.alpha, '#ff7e9d');
      }
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.alpha -= 0.025;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = p.alpha;
      if (p.kind === 'heart') {
        c.fillStyle = '#ff6f91';
        c.font = '700 13px sans-serif';
        c.textAlign = 'center';
        c.fillText('♥', p.x, p.y);
      } else {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    for (let i = floatTexts.length - 1; i >= 0; i -= 1) {
      const f = floatTexts[i];
      f.y += f.vy;
      f.alpha -= 0.024;
      if (f.alpha <= 0) {
        floatTexts.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = f.alpha;
      c.fillStyle = f.color;
      c.font = `800 ${f.size}px sans-serif`;
      c.textAlign = 'center';
      c.fillText(f.text, f.x, f.y);
      c.restore();
    }

    const doneCount = notes.filter((n) => n.judged).length;
    ui.badgeEl.textContent = `박자 ${doneCount}/${TOTAL_BEATS} · 콤보 ${combo}`;
    ui.root.dataset.elapsed = String(Math.round(elapsed));
    ui.root.dataset.round = String(doneCount);
    ui.root.dataset.hits = String(hits);
    ui.root.dataset.combo = String(combo);
    ui.root.dataset.milk = String(Math.round(milkGauge));

    const allJudged = doneCount >= TOTAL_BEATS;
    if (allJudged && floatTexts.length === 0) {
      finishGame();
      return;
    }

    rafId = requestAnimationFrame(loop);
  };

  ui.badgeEl.textContent = `박자 0/${TOTAL_BEATS} · 콤보 0`;
  rafId = requestAnimationFrame(loop);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      unbindLeft();
      unbindRight();
      sfx.close();
      container.innerHTML = '';
    },
  };
}

/* =========================================================================
 * 2) ✋ 만지기 — 기분 좋아하는 부위 찾기 · 속도 조절 쓰다듬기 (v3.6.1 전면 리메이크)
 *  · 알밤2호(@albam2ho9) 님 비서 리메이크 코드를 v2_rebuild 규격(great/good/miss · ctx · dataset)에 맞춰 통합
 * ========================================================================= */

export function mountBabyTouchMinigame(container, ctx = {}) {
  const gradeWeights = BABY_CARE_GRADE_WEIGHTS;
  const WIDTH = 360;
  const HEIGHT = 420;
  const TIME_LIMIT_MS = 14000;
  const SPOT_SWITCH_MS = 3500;
  const POUT_DURATION_MS = 800;
  const OVER_SPEED_THRESHOLD = 1.55; // px/ms (너무 빠르고 거친 문지르기 임계치)
  const MIN_MOVE_DIST = 2.5;
  const MAX_SCORE = 1000;

  // 아기 고양이 3개 쓰다듬기 부위
  const SPOTS = [
    { key: 'cheek', label: '볼', x: WIDTH * 0.5, y: HEIGHT * 0.43, rx: 66, ry: 34 },
    { key: 'chin', label: '턱 밑', x: WIDTH * 0.5, y: HEIGHT * 0.53, rx: 48, ry: 24 },
    { key: 'belly', label: '배/등', x: WIDTH * 0.5, y: HEIGHT * 0.71, rx: 74, ry: 48 }
  ];

  let warmth = 0; // 0 ~ 100
  let combo = 0;
  let maxCombo = 0;
  let score = 0;
  let finished = false;
  let destroyed = false;

  let favoriteSpotIdx = 0;
  let spotTimerMs = 0;
  let elapsedMs = 0;
  let poutRemainMs = 0;
  let shakeAmp = 0;
  let purrPulse = 0;

  // 포인터 추적 (pointerdown 중에만 문지르기 인정)
  let activePointerId = null;
  let isPointerDown = false;
  let lastPointerPos = null;
  let lastPointerTime = 0;
  let fingerRipple = null;
  let lastSfxTime = 0;
  let lastVibrateTime = 0;
  let comboTickDist = 0;

  let lastFrameTime = performance.now();
  let rafId = null;
  let finishTimer = null;

  const particles = [];
  const floatingTexts = [];

  // 경량 WebAudio 효과음 (골골송/쭙쭙/삐짐 · ctx.muted·sfxVolume 반영)
  let audioCtx = null;
  const sfxVolume = () => (typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 1);
  const playSfx = (kind) => {
    try {
      if (ctx.muted) return;
      const vol = sfxVolume();
      if (vol <= 0) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'purr') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500 + Math.min(combo, 10) * 20, now);
        osc.frequency.exponentialRampToValueAtTime(720 + Math.min(combo, 10) * 22, now + 0.08);
        gain.gain.setValueAtTime(0.06 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
      } else if (kind === 'pout') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
        gain.gain.setValueAtTime(0.09 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'bonus') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.11 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.36);
      }
    } catch (_) {}
  };

  const vibrateSafe = (pattern) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  };

  // DOM 구성
  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'baby-touch-minigame-root v321-mg-root sc-baby-mg sc-baby-baby_touch';
  root.style.cssText = [
    'position:relative',
    'width:100%',
    'max-width:380px',
    'margin:0 auto',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'gap:8px',
    'user-select:none',
    '-webkit-user-select:none',
    'touch-action:none'
  ].join(';');

  root.dataset.babyMg = 'baby_touch';
  root.dataset.minigame = 'baby_touch';
  root.dataset.warmth = '0';
  root.dataset.finished = 'false';
  root.dataset.grade = '';

  const hud = document.createElement('div');
  hud.style.cssText = [
    'width:100%',
    'display:flex',
    'justify-content:space-between',
    'align-items:center',
    'padding:7px 12px',
    'border-radius:12px',
    'background:rgba(255,248,236,0.94)',
    'border:1px solid #eadbc4',
    'font-size:13px',
    'font-weight:700',
    'color:#5c4532',
    'box-sizing:border-box'
  ].join(';');

  const spotHintLabel = document.createElement('span');
  const comboLabel = document.createElement('span');
  const timeLabel = document.createElement('span');
  hud.append(spotHintLabel, comboLabel, timeLabel);

  const warmthBarWrap = document.createElement('div');
  warmthBarWrap.style.cssText = [
    'width:100%',
    'height:12px',
    'border-radius:999px',
    'background:#efe2ce',
    'overflow:hidden',
    'border:1px solid #e1ceb1',
    'box-sizing:border-box'
  ].join(';');

  const warmthBarFill = document.createElement('div');
  warmthBarFill.style.cssText = [
    'width:0%',
    'height:100%',
    'border-radius:999px',
    'background:linear-gradient(90deg, #ffae70 0%, #ff6f7d 100%)',
    'transition:width 0.08s linear'
  ].join(';');
  warmthBarWrap.appendChild(warmthBarFill);

  const canvas = document.createElement('canvas');
  canvas.className = 'v321-canvas sc-mg-canvas';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = WIDTH * dpr;
  canvas.height = HEIGHT * dpr;
  canvas.style.cssText = [
    'width:100%',
    `max-width:${WIDTH}px`,
    'height:auto',
    'aspect-ratio:360 / 420',
    'border-radius:18px',
    'background:linear-gradient(180deg, #fffaf2 0%, #faeedb 100%)',
    'border:2px solid #e6d4b8',
    'touch-action:none',
    'user-select:none',
    '-webkit-user-select:none',
    '-webkit-touch-callout:none',
    'cursor:grab'
  ].join(';');

  const ctx2d = canvas.getContext('2d');
  ctx2d.scale(dpr, dpr);

  const guideText = document.createElement('div');
  guideText.textContent = '💖 반짝이는 하트 부위를 살살 문질러 주세요! (너무 빠르면 삐져요)';
  guideText.style.cssText = [
    'font-size:12px',
    'font-weight:700',
    'color:#7c624b',
    'text-align:center'
  ].join(';');

  root.append(hud, warmthBarWrap, canvas, guideText);
  container.appendChild(root);

  const updateHud = () => {
    const pct = Math.max(0, Math.min(100, Math.round(warmth)));
    const remainSec = Math.max(0, Math.ceil((TIME_LIMIT_MS - elapsedMs) / 1000));
    const fav = SPOTS[favoriteSpotIdx];

    spotHintLabel.textContent = `💖 ${fav.label} (${pct}%)`;
    comboLabel.textContent = combo > 1 ? `COMBO x${combo}` : '살살 쓰담쓰담';
    comboLabel.style.color = combo >= 3 ? '#e0583c' : '#7a5c43';
    timeLabel.textContent = `${remainSec}초`;

    warmthBarFill.style.width = `${pct}%`;
    root.dataset.warmth = String(pct);
    root.dataset.finished = String(finished);
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, warmth / 100));
  };

  const getCanvasPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = WIDTH / (rect.width || WIDTH);
    const scaleY = HEIGHT / (rect.height || HEIGHT);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const isInsideSpot = (pos, spot) => {
    const dx = (pos.x - spot.x) / spot.rx;
    const dy = (pos.y - spot.y) / spot.ry;
    return dx * dx + dy * dy <= 1.05;
  };

  const spawnRubParticles = (x, y, isFavorite) => {
    const count = isFavorite ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const isNote = Math.random() < 0.42;
      particles.push({
        type: isNote ? 'note' : 'heart',
        x: x + (Math.random() - 0.5) * 28,
        y: y - 8 + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -1.3 - Math.random() * 1.1,
        size: isFavorite ? 13 : 10,
        life: 1,
        decay: 0.022 + Math.random() * 0.01
      });
    }
  };

  const pushFloatingText = (text, color, x = WIDTH * 0.5, y = HEIGHT * 0.25) => {
    floatingTexts.push({
      text,
      color,
      x,
      y,
      vy: -0.75,
      life: 1
    });
  };

  const switchFavoriteSpot = () => {
    const nextChoices = [0, 1, 2].filter((idx) => idx !== favoriteSpotIdx);
    favoriteSpotIdx = nextChoices[Math.floor(Math.random() * nextChoices.length)];
    spotTimerMs = 0;
    const fav = SPOTS[favoriteSpotIdx];
    pushFloatingText(`이번엔 '${fav.label}'이 좋아요!`, '#e06c4c', fav.x, fav.y - 34);
  };

  const finishGame = (isFullWarmth) => {
    if (finished || destroyed) return;
    finished = true;
    isPointerDown = false;
    activePointerId = null;

    const pct = Math.max(0, Math.min(100, Math.round(warmth)));
    let grade = 'miss';
    if (isFullWarmth || pct >= 85) {
      grade = 'great';
    } else if (pct >= 50) {
      grade = 'good';
    }

    if (isFullWarmth) {
      const remainBonus = Math.round(((TIME_LIMIT_MS - elapsedMs) / TIME_LIMIT_MS) * 180);
      score = Math.min(MAX_SCORE, Math.round(720 + remainBonus + maxCombo * 12));
      playSfx('bonus');
      vibrateSafe([20, 30, 30]);
      pushFloatingText('쭙쭙! 골골송 대성공 ♪', '#e0583c', WIDTH * 0.5, HEIGHT * 0.24);
      for (let i = 0; i < 10; i++) {
        spawnRubParticles(WIDTH * 0.5 + (Math.random() - 0.5) * 90, HEIGHT * 0.48, true);
      }
    } else {
      score = Math.min(MAX_SCORE, Math.round(pct * 8 + maxCombo * 8));
      const endMsg = grade === 'great' ? '따뜻하게 골골골 ♪' : grade === 'good' ? '포근해졌어요!' : '조금 더 쓰담쓰담해 주세요!';
      pushFloatingText(endMsg, '#d96b27', WIDTH * 0.5, HEIGHT * 0.24);
    }

    const careWeight = gradeWeights[grade] ?? 1;

    root.dataset.warmth = String(pct);
    root.dataset.finished = 'true';
    root.dataset.grade = grade;
    updateHud();
    sayVoice(ctx, 'purr');

    finishTimer = window.setTimeout(() => {
      if (destroyed) return;
      ctx.done?.({
        minigameId: 'baby_touch',
        careKey: 'touch',
        grade,
        score,
        maxScore: MAX_SCORE,
        careWeight
      });
    }, 700);
  };

  // 포인터 이벤트 핸들러
  const onPointerDown = (e) => {
    if (e.cancelable) e.preventDefault();
    if (finished || destroyed) return;
    if (activePointerId !== null && activePointerId !== e.pointerId) return;

    activePointerId = e.pointerId;
    isPointerDown = true;
    lastPointerPos = getCanvasPos(e);
    lastPointerTime = performance.now();
    canvas.style.cursor = 'grabbing';

    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch (_) {}
  };

  const onPointerMove = (e) => {
    if (e.cancelable) e.preventDefault();
    if (finished || destroyed || !isPointerDown || e.pointerId !== activePointerId) return;

    const now = performance.now();
    const pos = getCanvasPos(e);
    if (!lastPointerPos) {
      lastPointerPos = pos;
      lastPointerTime = now;
      return;
    }

    const dx = pos.x - lastPointerPos.x;
    const dy = pos.y - lastPointerPos.y;
    const dist = Math.hypot(dx, dy);
    const dt = Math.max(8, now - lastPointerTime);

    lastPointerPos = pos;
    lastPointerTime = now;

    if (dist < MIN_MOVE_DIST) return;
    if (poutRemainMs > 0) return;

    const speed = dist / dt; // px/ms

    // 과속 페널티 체크
    if (speed > OVER_SPEED_THRESHOLD) {
      poutRemainMs = POUT_DURATION_MS;
      shakeAmp = 8;
      combo = 0;
      comboTickDist = 0;
      warmth = Math.max(0, warmth - 5);
      playSfx('pout');
      vibrateSafe([25, 25, 25]);
      pushFloatingText('앗, 너무 세요!', '#d94848', pos.x, Math.max(84, pos.y - 24));
      updateHud();
      return;
    }

    // 아기 고양이 부위 판정
    const favSpot = SPOTS[favoriteSpotIdx];
    const onFavorite = isInsideSpot(pos, favSpot);
    const onAnySpot = onFavorite || SPOTS.some((s) => isInsideSpot(pos, s));
    if (!onAnySpot) return;

    // 적정 속도 문지르기 -> 온기 상승 + 쭙쭙이 연출 + 콤보
    const gain = onFavorite ? Math.min(2.4, dist * 0.105) : Math.min(0.45, dist * 0.022);
    warmth = Math.min(100, warmth + gain);
    purrPulse = Math.min(1, purrPulse + (onFavorite ? 0.35 : 0.12));
    fingerRipple = { x: pos.x, y: pos.y, r: 8, life: 1, fav: onFavorite };

    if (onFavorite) {
      comboTickDist += dist;
      if (comboTickDist >= 36) {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        comboTickDist = 0;
        if (combo % 3 === 0) {
          pushFloatingText(`쭙쭙! COMBO x${combo}`, '#e0583c', pos.x, Math.max(84, pos.y - 26));
        }
      }
      if (now - lastSfxTime > 180) {
        playSfx('purr');
        lastSfxTime = now;
      }
      if (now - lastVibrateTime > 150) {
        vibrateSafe(10);
        lastVibrateTime = now;
      }
      sayVoice(ctx, 'purr', 650);
      if (Math.random() < 0.45) {
        spawnRubParticles(pos.x, pos.y, true);
      }
    } else if (Math.random() < 0.16) {
      spawnRubParticles(pos.x, pos.y, false);
    }

    updateHud();
    if (warmth >= 100) {
      finishGame(true);
    }
  };

  const onPointerUpOrCancel = (e) => {
    if (e.pointerId !== activePointerId) return;
    isPointerDown = false;
    activePointerId = null;
    lastPointerPos = null;
    canvas.style.cursor = 'grab';

    try {
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUpOrCancel);
  canvas.addEventListener('pointercancel', onPointerUpOrCancel);

  // 그리기 헬퍼
  const drawHeart = (x, y, size, alpha, color = '#ff7688') => {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = color;
    ctx2d.beginPath();
    const s = size * 0.5;
    ctx2d.moveTo(0, s * 0.6);
    ctx2d.bezierCurveTo(-s, -s * 0.2, -s * 1.1, -s * 1.1, 0, -s * 0.35);
    ctx2d.bezierCurveTo(s * 1.1, -s * 1.1, s, -s * 0.2, 0, s * 0.6);
    ctx2d.fill();
    ctx2d.restore();
  };

  const drawNote = (x, y, size, alpha) => {
    ctx2d.save();
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = '#f08a24';
    ctx2d.font = `800 ${Math.round(size + 3)}px sans-serif`;
    ctx2d.textAlign = 'center';
    ctx2d.fillText('♪', x, y);
    ctx2d.restore();
  };

  const drawKitten = (now) => {
    const isPouting = poutRemainMs > 0;
    const bounce = 1 + Math.sin(now * 0.012) * 0.015 + purrPulse * 0.035;

    ctx2d.save();
    ctx2d.translate(WIDTH * 0.5, HEIGHT * 0.56);
    ctx2d.scale(bounce, 2 - bounce);

    // 몸통 (배/등 영역)
    ctx2d.fillStyle = '#f3d2a2';
    ctx2d.strokeStyle = '#7c5c42';
    ctx2d.lineWidth = 2.5;
    ctx2d.beginPath();
    ctx2d.ellipse(0, 64, 76, 62, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();

    // 배 하얀 털
    ctx2d.fillStyle = '#fff5e4';
    ctx2d.beginPath();
    ctx2d.ellipse(0, 68, 44, 38, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 귀
    const drawEar = (dir) => {
      ctx2d.fillStyle = '#f3d2a2';
      ctx2d.beginPath();
      ctx2d.moveTo(dir * 28, -56);
      ctx2d.lineTo(dir * 56, -98);
      ctx2d.lineTo(dir * 62, -34);
      ctx2d.closePath();
      ctx2d.fill();
      ctx2d.stroke();

      ctx2d.fillStyle = '#f7b3b8';
      ctx2d.beginPath();
      ctx2d.moveTo(dir * 34, -56);
      ctx2d.lineTo(dir * 51, -83);
      ctx2d.lineTo(dir * 54, -42);
      ctx2d.closePath();
      ctx2d.fill();
    };
    drawEar(-1);
    drawEar(1);

    // 머리
    ctx2d.fillStyle = '#f7dcb2';
    ctx2d.beginPath();
    ctx2d.ellipse(0, -32, 68, 54, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();

    // 표정 (삐짐 vs 기분 좋음)
    ctx2d.strokeStyle = '#5c402c';
    ctx2d.lineWidth = 3;
    ctx2d.lineCap = 'round';
    if (isPouting) {
      // > < 삐진 눈
      ctx2d.beginPath();
      ctx2d.moveTo(-30, -44);
      ctx2d.lineTo(-16, -38);
      ctx2d.lineTo(-30, -32);
      ctx2d.moveTo(30, -44);
      ctx2d.lineTo(16, -38);
      ctx2d.lineTo(30, -32);
      ctx2d.stroke();
    } else if (purrPulse > 0.15 || finished) {
      // ^ ^ 행복한 눈
      [-23, 23].forEach((ex) => {
        ctx2d.beginPath();
        ctx2d.arc(ex, -36, 8.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx2d.stroke();
      });
    } else {
      // 동그란 아기 눈
      ctx2d.fillStyle = '#4b3423';
      [-23, 23].forEach((ex) => {
        ctx2d.beginPath();
        ctx2d.arc(ex, -38, 5.5, 0, Math.PI * 2);
        ctx2d.fill();
      });
    }

    // 볼터치
    ctx2d.fillStyle = isPouting ? 'rgba(255,95,95,0.55)' : 'rgba(255,148,148,0.45)';
    ctx2d.beginPath();
    ctx2d.ellipse(-38, -24, 11, 6.5, 0, 0, Math.PI * 2);
    ctx2d.ellipse(38, -24, 11, 6.5, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 코 & 쭙쭙 입
    ctx2d.fillStyle = '#f28b8b';
    ctx2d.beginPath();
    ctx2d.arc(0, -26, 4.5, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.strokeStyle = '#6c4d36';
    ctx2d.lineWidth = 2.4;
    ctx2d.beginPath();
    if (isPouting) {
      ctx2d.arc(0, -13, 6, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx2d.arc(-5, -18, 5, 0, Math.PI);
      ctx2d.arc(5, -18, 5, 0, Math.PI);
    }
    ctx2d.stroke();

    ctx2d.restore();
  };

  const drawFavoriteSpot = (now) => {
    if (finished || poutRemainMs > 0) return;
    const fav = SPOTS[favoriteSpotIdx];
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);

    ctx2d.save();
    ctx2d.strokeStyle = `rgba(255, 102, 128, ${0.45 + pulse * 0.45})`;
    ctx2d.fillStyle = `rgba(255, 168, 185, ${0.14 + pulse * 0.12})`;
    ctx2d.lineWidth = 2.5;
    ctx2d.setLineDash([6, 4]);
    ctx2d.beginPath();
    ctx2d.ellipse(fav.x, fav.y, fav.rx * 0.72, fav.ry * 0.85, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();
    ctx2d.setLineDash([]);

    // 반짝이는 하트 아이콘
    drawHeart(fav.x + fav.rx * 0.48, fav.y - fav.ry * 0.55 - pulse * 4, 15 + pulse * 3, 0.95);
    ctx2d.restore();
  };

  const render = (now) => {
    if (destroyed) return;
    const dt = Math.min(48, now - lastFrameTime);
    lastFrameTime = now;

    if (!finished) {
      elapsedMs += dt;
      spotTimerMs += dt;

      if (poutRemainMs > 0) {
        poutRemainMs = Math.max(0, poutRemainMs - dt);
      }
      if (spotTimerMs >= SPOT_SWITCH_MS) {
        switchFavoriteSpot();
      }
      if (elapsedMs >= TIME_LIMIT_MS) {
        updateHud();
        finishGame(warmth >= 100);
      } else {
        updateHud();
      }
    }

    purrPulse *= 0.9;
    shakeAmp *= 0.84;

    ctx2d.clearRect(0, 0, WIDTH, HEIGHT);
    ctx2d.save();
    if (shakeAmp > 0.3) {
      ctx2d.translate((Math.random() - 0.5) * shakeAmp * 2, (Math.random() - 0.5) * shakeAmp * 2);
    }

    // 배경 원
    ctx2d.fillStyle = 'rgba(255, 224, 184, 0.32)';
    ctx2d.beginPath();
    ctx2d.arc(WIDTH * 0.5, HEIGHT * 0.56, 138, 0, Math.PI * 2);
    ctx2d.fill();

    drawKitten(now);
    drawFavoriteSpot(now);

    // 손끝 쭙쭙이 리플
    if (fingerRipple) {
      fingerRipple.r += 1.4;
      fingerRipple.life -= 0.06;
      if (fingerRipple.life <= 0) {
        fingerRipple = null;
      } else {
        ctx2d.save();
        ctx2d.globalAlpha = fingerRipple.life * 0.7;
        ctx2d.strokeStyle = fingerRipple.fav ? '#ff6f87' : '#e6a87c';
        ctx2d.lineWidth = 2.5;
        ctx2d.beginPath();
        ctx2d.arc(fingerRipple.x, fingerRipple.y, fingerRipple.r, 0, Math.PI * 2);
        ctx2d.stroke();
        ctx2d.restore();
      }
    }

    // 하트/음표 파티클
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.type === 'note') drawNote(p.x, p.y, p.size, p.life);
      else drawHeart(p.x, p.y, p.size, p.life);
    }

    // 플로팅 텍스트
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.life -= 0.022;
      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ctx2d.save();
      ctx2d.globalAlpha = Math.min(1, ft.life * 1.35);
      ctx2d.textAlign = 'center';
      ctx2d.font = '800 17px sans-serif';
      ctx2d.lineWidth = 4;
      ctx2d.strokeStyle = '#fff';
      ctx2d.strokeText(ft.text, ft.x, ft.y);
      ctx2d.fillStyle = ft.color;
      ctx2d.fillText(ft.text, ft.x, ft.y);
      ctx2d.restore();
    }

    ctx2d.restore();
    rafId = requestAnimationFrame(render);
  };

  updateHud();
  rafId = requestAnimationFrame(render);

  return {
    unmount() {
      destroyed = true;
      if (rafId != null) cancelAnimationFrame(rafId);
      if (finishTimer != null) clearTimeout(finishTimer);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUpOrCancel);
      canvas.removeEventListener('pointercancel', onPointerUpOrCancel);
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
    },
  };
}

/* =========================================================================
 * 3) 👅 어미냥이 그루밍 재우기 — 손가락으로 직접 쓱쓱 문지르는 그루밍 스트로크 (v4.0.1 전면 리메이크)
 *  · 좌/우 버튼·도형 고양이 제거 — 어미(_happy→_sleepy)·아기(_hungry→_happy→_sleepy, 과속 시 _angry)
 *  · 수채화 스프라이트 + 분홍 그루밍 궤적 · 하트 · 별빛 · Zzz · 졸음 게이지 0→100%
 * ========================================================================= */

export function mountBabySleepMinigame(container, ctx = {}) {
  const babyBreed = resolveSpriteBreed(ctx.breed || ctx.cat?.breed);
  const motherBreed = pickMotherBreed(ctx, babyBreed);
  const assets = createAssetLoader();
  const sfx = createSoundFx(ctx);

  const bgEntry = assets.bg('assets/art/bg/bg_azit_shelter_spring.webp');
  const motherHappy = assets.sprite(motherBreed, 'happy');
  const motherSleepy = assets.sprite(motherBreed, 'sleepy');
  const babyHungry = assets.sprite(babyBreed, 'hungry');
  const babyHappy = assets.sprite(babyBreed, 'happy');
  const babySleepy = assets.sprite(babyBreed, 'sleepy');
  const babyAngry = assets.sprite(babyBreed, 'angry');

  const ui = buildShell(container, {
    minigameId: 'baby_sleep',
    careKey: 'sleep',
    title: '👅 어미냥이 그루밍 재우기',
    subtitle: '아기 고양이 머리·볼·등을 살살 쓸어 핥아주며 재워 주세요!',
  });

  const DURATION_MS = 14000;
  const MAX_SCORE = 100;
  ui.root.dataset.maxScore = String(MAX_SCORE);

  let drowsiness = 0; // 0 ~ 100
  let strokes = 0;
  let finished = false;
  let rafId = 0;
  const startTime = performance.now();

  let dragging = false;
  let lastPt = null;
  let lastMoveTime = 0;
  let angryUntil = 0;
  let shakeAmp = 0;
  let purrCooldown = 0;
  let babySway = 0;

  const trail = [];
  const sparkles = [];
  const zzzList = [];
  let statusText = '아기 머리·볼·등을 부드럽게 쓸어 주세요';

  const babyZone = {
    cx: ui.width * 0.56,
    cy: ui.height * 0.61,
    rx: 86,
    ry: 72,
  };

  const isInsideBaby = (x, y) => {
    const dx = (x - babyZone.cx) / babyZone.rx;
    const dy = (y - babyZone.cy) / babyZone.ry;
    return dx * dx + dy * dy <= 1.15;
  };

  const sleepPhase = () => {
    if (drowsiness >= 100) return 'sleeping';
    if (drowsiness >= 70) return 'drowsy';
    if (drowsiness >= 35) return 'yawn';
    return 'awake';
  };

  const getLocalPt = (e) => {
    const rect = ui.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * ui.width,
      y: ((e.clientY - rect.top) / rect.height) * ui.height,
    };
  };

  const pushHud = () => {
    const pct = Math.max(0, Math.min(100, Math.round(drowsiness)));
    ui.root.dataset.score = String(pct);
    ui.root.dataset.drowsiness = String(pct);
    ui.root.dataset.strokes = String(strokes);
    ui.root.dataset.sleepPhase = sleepPhase();
    ui.barFill.style.width = `${pct}%`;
    if (typeof ctx.onProgress === 'function') ctx.onProgress(pct / 100);
  };

  const finishGame = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const finalScore = Math.min(MAX_SCORE, Math.round(drowsiness));
    const grade = computeGrade(finalScore, MAX_SCORE, 0.85, 0.5);
    ui.root.dataset.grade = grade;
    ui.root.dataset.score = String(finalScore);
    ui.root.dataset.drowsiness = String(finalScore);
    ui.root.dataset.sleepPhase = 'sleeping';
    ui.root.dataset.finished = 'true';
    ui.barFill.style.width = `${finalScore}%`;
    if (typeof ctx.onProgress === 'function') ctx.onProgress(1);
    sfx.finish();
    ctx.done?.({
      minigameId: 'baby_sleep',
      careKey: 'sleep',
      grade,
      score: finalScore,
      maxScore: MAX_SCORE,
      careWeight: BABY_CARE_GRADE_WEIGHTS[grade] ?? 1.0,
    });
  };

  const onPointerDown = (e) => {
    if (finished) return;
    e.preventDefault();
    try {
      ui.canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    dragging = true;
    lastPt = getLocalPt(e);
    lastMoveTime = performance.now();
  };

  const onPointerMove = (e) => {
    if (!dragging || finished) return;
    if (e.cancelable) e.preventDefault();
    const now = performance.now();
    const pt = getLocalPt(e);
    const dt = Math.max(8, now - lastMoveTime);
    const dist = lastPt ? Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y) : 0;
    const speed = (dist / dt) * 1000; // px/sec

    lastPt = pt;
    lastMoveTime = now;

    if (dist < 2) return;
    trail.push({ x: pt.x, y: pt.y, alpha: 0.9, r: 9 });

    if (!isInsideBaby(pt.x, pt.y)) return;

    if (now < angryUntil) return;

    if (speed > 920) {
      angryUntil = now + 720;
      shakeAmp = 7;
      drowsiness = Math.max(0, drowsiness - 4);
      ui.root.dataset.angry = '1';
      statusText = '앗, 너무 빨라서 잠투정 중! 살살 쓸어 주세요';
      navigator.vibrate?.([20, 30, 20]);
      sfx.miss();
      pushHud();
      return;
    }

    if (speed >= 35) {
      const gain = Math.min(2.6, dist * 0.085);
      drowsiness = Math.min(100, drowsiness + gain);
      strokes += 1;
      babySway = Math.sin(now * 0.015) * 0.06;
      statusText =
        drowsiness >= 60 ? '눈이 스르르... 골골송이 들려요 💤' : '따뜻한 혀로 그루밍 중...';

      if (now - purrCooldown > 360) {
        purrCooldown = now;
        sfx.purr();
        navigator.vibrate?.(8);
      }

      if (Math.random() < 0.55) {
        sparkles.push({
          x: pt.x + (Math.random() - 0.5) * 18,
          y: pt.y + (Math.random() - 0.5) * 18,
          vy: -0.6 - Math.random() * 0.6,
          alpha: 1,
          sym: Math.random() < 0.5 ? '♥' : '✦',
        });
      }

      pushHud();
      if (drowsiness >= 100) {
        finishGame();
      }
    }
  };

  const onPointerUp = (e) => {
    dragging = false;
    lastPt = null;
    try {
      if (e && ui.canvas.hasPointerCapture?.(e.pointerId)) {
        ui.canvas.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
  };

  ui.canvas.addEventListener('pointerdown', onPointerDown);
  ui.canvas.addEventListener('pointermove', onPointerMove);
  ui.canvas.addEventListener('pointerup', onPointerUp);
  ui.canvas.addEventListener('pointercancel', onPointerUp);

  const loop = (now) => {
    if (finished) return;
    const elapsed = now - startTime;
    const remainSec = Math.max(0, Math.ceil((DURATION_MS - elapsed) / 1000));

    if (elapsed >= DURATION_MS) {
      finishGame();
      return;
    }

    shakeAmp *= 0.85;
    babySway *= 0.9;

    if (drowsiness >= 50 && Math.random() < 0.04) {
      zzzList.push({
        x: babyZone.cx + 28 + (Math.random() - 0.5) * 18,
        y: babyZone.cy - 44,
        vy: -0.55,
        alpha: 1,
      });
    }

    const c = ui.c2d;
    c.clearRect(0, 0, ui.width, ui.height);

    // 1. 배경 + 밤하늘 포근 톤
    if (!drawCoverImage(c, bgEntry, ui.width, ui.height, 0.92)) {
      c.fillStyle = '#e8e2f5';
      c.fillRect(0, 0, ui.width, ui.height);
    }
    const nightAlpha = 0.14 + (drowsiness / 100) * 0.28;
    c.fillStyle = `rgba(38, 34, 68, ${nightAlpha.toFixed(3)})`;
    c.fillRect(0, 0, ui.width, ui.height);

    // 2. 어미 고양이 스프라이트 (곁에서 지켜보며 핥아주는 구도)
    const mEntry = drowsiness >= 65 ? motherSleepy : motherHappy;
    drawSpriteCentered(c, mEntry, ui.width * 0.34, ui.height * 0.48, 176);

    // 3. 아기 고양이 스프라이트
    let bEntry = babyHungry;
    if (now < angryUntil) bEntry = babyAngry;
    else if (drowsiness >= 55) bEntry = babySleepy;
    else if (drowsiness >= 20) bEntry = babyHappy;

    const shakeX = shakeAmp > 0.3 ? (Math.random() - 0.5) * shakeAmp : 0;
    drawSpriteCentered(c, bEntry, babyZone.cx + shakeX, babyZone.cy, 126, {
      rotation: babySway,
    });

    // 그루밍 안내 하이라이트 링
    c.save();
    c.strokeStyle = 'rgba(255, 182, 203, 0.48)';
    c.lineWidth = 2;
    c.setLineDash([6, 6]);
    c.beginPath();
    c.ellipse(babyZone.cx, babyZone.cy, 62, 52, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    // 4. 분홍 그루밍 궤적
    for (let i = trail.length - 1; i >= 0; i -= 1) {
      const t = trail[i];
      t.alpha -= 0.045;
      t.r *= 0.97;
      if (t.alpha <= 0) {
        trail.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = t.alpha * 0.65;
      c.fillStyle = '#ff9bb8';
      c.beginPath();
      c.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 5. 반짝 하트·별빛 & Zzz
    for (let i = sparkles.length - 1; i >= 0; i -= 1) {
      const s = sparkles[i];
      s.y += s.vy;
      s.alpha -= 0.025;
      if (s.alpha <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = s.alpha;
      c.fillStyle = s.sym === '♥' ? '#ff7ea5' : '#ffe885';
      c.font = '700 14px sans-serif';
      c.textAlign = 'center';
      c.fillText(s.sym, s.x, s.y);
      c.restore();
    }

    for (let i = zzzList.length - 1; i >= 0; i -= 1) {
      const z = zzzList[i];
      z.y += z.vy;
      z.alpha -= 0.018;
      if (z.alpha <= 0) {
        zzzList.splice(i, 1);
        continue;
      }
      c.save();
      c.globalAlpha = z.alpha;
      c.fillStyle = '#fff5c8';
      c.font = '800 15px sans-serif';
      c.fillText('Zzz', z.x, z.y);
      c.restore();
    }

    // 하단 상태 문구
    c.save();
    c.fillStyle = 'rgba(255,250,242,0.88)';
    c.beginPath();
    c.roundRect(18, ui.height - 36, ui.width - 36, 26, 13);
    c.fill();
    c.fillStyle = now < angryUntil ? '#c64652' : '#5b3c28';
    c.font = '700 12px sans-serif';
    c.textAlign = 'center';
    c.fillText(statusText, ui.width * 0.5, ui.height - 19);
    c.restore();

    ui.badgeEl.textContent = `졸음 ${Math.round(drowsiness)}% · ${remainSec}초`;
    ui.root.dataset.elapsed = String(Math.round(elapsed));
    ui.root.dataset.timeLeft = String(remainSec);
    ui.root.dataset.angry = now < angryUntil ? '1' : '0';
    pushHud();
    rafId = requestAnimationFrame(loop);
  };

  ui.badgeEl.textContent = '졸음 0% · 14초';
  pushHud();
  rafId = requestAnimationFrame(loop);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onPointerDown);
      ui.canvas.removeEventListener('pointermove', onPointerMove);
      ui.canvas.removeEventListener('pointerup', onPointerUp);
      ui.canvas.removeEventListener('pointercancel', onPointerUp);
      sfx.close();
      container.innerHTML = '';
    },
  };
}

/* =========================================================================
 * 4) 🐾 형제들이랑 놀기 — 5개 풀숲 스팟 수채화 형제 스프라이트 터치 낚아채기 (v4.0.1 전면 리메이크)
 *  · 도형 고양이 0건 — 내 아기(breed _jump/_happy) + 랜덤 3품종 형제(_jump/_hunt) 수채화 스프라이트
 *  · bg_azit_shelter_spring 수채화 배경 · 5개 스팟에서 톡톡 튀어나오는 형제를 직접 터치
 * ========================================================================= */

export function mountSiblingPlayMinigame(container, ctx = {}) {
  const babyBreed = resolveSpriteBreed(ctx.breed || ctx.cat?.breed);
  const siblingBreeds = pickSiblingBreeds(babyBreed, 3);
  const assets = createAssetLoader();
  const sfx = createSoundFx(ctx);

  const bgEntry = assets.bg('assets/art/bg/bg_azit_shelter_spring.webp');
  const myJump = assets.sprite(babyBreed, 'jump');
  const myHappy = assets.sprite(babyBreed, 'happy');
  const siblingSprites = siblingBreeds.map((b) => ({
    breed: b,
    jump: assets.sprite(b, 'jump'),
    hunt: assets.sprite(b, 'hunt'),
  }));

  const ui = buildShell(container, {
    minigameId: 'sibling_play',
    careKey: 'touch', // 형제 놀이 = touch 70% + sleep 30% (ctx.done careKey 와 동일)
    title: '🐾 형제들이랑 놀기',
    subtitle: '풀숲 5곳에서 튀어나오는 형제들을 톡톡 터치해 놀아 주세요!',
  });

  const DURATION_MS = 14000;
  const TARGET_SCORE = 12;
  ui.root.dataset.maxScore = String(TARGET_SCORE);
  ui.root.dataset.siblings = siblingBreeds.join(',');

  const spots = [
    { x: ui.width * 0.2, y: ui.height * 0.34 },
    { x: ui.width * 0.5, y: ui.height * 0.28 },
    { x: ui.width * 0.8, y: ui.height * 0.34 },
    { x: ui.width * 0.26, y: ui.height * 0.62 },
    { x: ui.width * 0.74, y: ui.height * 0.62 },
  ];

  let score = 0;
  let combo = 0;
  let finished = false;
  let rafId = 0;
  const startTime = performance.now();
  let lastSpawnTime = 0;
  let myJumpUntil = 0;

  const activeSiblings = [];
  const effects = [];

  const getLocalPt = (e) => {
    const rect = ui.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * ui.width,
      y: ((e.clientY - rect.top) / rect.height) * ui.height,
    };
  };

  const siblingPos = (s, now) => {
    const base = spots[s.spotIdx];
    const age = now - s.bornAt;
    const popT = Math.min(1, age / 170);
    return {
      x: base.x + Math.sin(age * 0.005) * 12 * s.rollDir,
      y: base.y - Math.sin(popT * Math.PI * 0.5) * 14,
      age,
      popT,
    };
  };

  const spawnSibling = (now) => {
    const busyIdx = new Set(activeSiblings.map((s) => s.spotIdx));
    const freeIdx = spots.map((_, i) => i).filter((i) => !busyIdx.has(i));
    if (freeIdx.length === 0) return;

    const spotIdx = freeIdx[Math.floor(Math.random() * freeIdx.length)];
    const sib = siblingSprites[Math.floor(Math.random() * siblingSprites.length)];
    const pose = Math.random() < 0.55 ? 'jump' : 'hunt';
    activeSiblings.push({
      spotIdx,
      entry: sib[pose],
      bornAt: now,
      lifeMs: 1450,
      rollDir: Math.random() < 0.5 ? -1 : 1,
      caught: false,
      flipX: Math.random() < 0.5,
    });
  };

  const finishGame = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const grade = computeGrade(score, TARGET_SCORE, 0.85, 0.5);
    ui.root.dataset.grade = grade;
    ui.root.dataset.score = String(score);
    ui.root.dataset.finished = 'true';
    ui.canvas.dataset.targets = '';
    if (typeof ctx.onProgress === 'function') ctx.onProgress(1);
    sfx.finish();
    ctx.done?.({
      minigameId: 'sibling_play',
      careKey: 'touch',
      grade,
      score,
      maxScore: TARGET_SCORE,
      careWeight: BABY_CARE_GRADE_WEIGHTS[grade] ?? 1.0,
    });
  };

  const onPointerDown = (e) => {
    if (finished) return;
    e.preventDefault();
    try {
      ui.canvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    const now = performance.now();
    const pt = getLocalPt(e);

    for (let i = activeSiblings.length - 1; i >= 0; i -= 1) {
      const s = activeSiblings[i];
      if (s.caught) continue;
      const pos = siblingPos(s, now);

      if (Math.hypot(pt.x - pos.x, pt.y - pos.y) <= 52) {
        s.caught = true;
        score += 1;
        combo += 1;
        myJumpUntil = now + 260;
        navigator.vibrate?.(12);
        sfx.pop();

        effects.push({
          x: pos.x,
          y: pos.y,
          alpha: 1,
          text: combo >= 3 ? `나이스 x${combo}!` : '터치! ♥',
        });

        ui.root.dataset.score = String(score);
        ui.root.dataset.combo = String(combo);
        ui.barFill.style.width = `${Math.min(100, Math.round((score / TARGET_SCORE) * 100))}%`;
        if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, score / TARGET_SCORE));
        activeSiblings.splice(i, 1);
        return;
      }
    }

    combo = 0;
    ui.root.dataset.combo = '0';
  };

  ui.canvas.addEventListener('pointerdown', onPointerDown);

  const loop = (now) => {
    if (finished) return;
    const elapsed = now - startTime;
    const remainSec = Math.max(0, Math.ceil((DURATION_MS - elapsed) / 1000));

    if (elapsed >= DURATION_MS) {
      finishGame();
      return;
    }

    if (now - lastSpawnTime > 720 && activeSiblings.length < 3) {
      lastSpawnTime = now;
      spawnSibling(now);
    }

    for (let i = activeSiblings.length - 1; i >= 0; i -= 1) {
      if (now - activeSiblings[i].bornAt >= activeSiblings[i].lifeMs) {
        activeSiblings.splice(i, 1);
        combo = 0;
      }
    }

    const c = ui.c2d;
    c.clearRect(0, 0, ui.width, ui.height);

    // 1. 아지트 풀숲 수채화 배경
    if (!drawCoverImage(c, bgEntry, ui.width, ui.height, 0.96)) {
      c.fillStyle = '#eaf4df';
      c.fillRect(0, 0, ui.width, ui.height);
    }

    // 2. 5개 풀숲 스팟 마커
    for (const sp of spots) {
      c.save();
      c.fillStyle = 'rgba(116, 158, 92, 0.28)';
      c.beginPath();
      c.ellipse(sp.x, sp.y + 30, 42, 13, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 3. 튀어나온 형제 수채화 스프라이트
    const targetList = [];
    for (const s of activeSiblings) {
      const pos = siblingPos(s, now);
      const fade = pos.age > s.lifeMs - 220 ? Math.max(0, (s.lifeMs - pos.age) / 220) : 1;
      const tilt = Math.sin(pos.age * 0.008) * 0.12 * s.rollDir;

      drawSpriteCentered(c, s.entry, pos.x, pos.y, 92, {
        scaleX: 0.75 + pos.popT * 0.25,
        scaleY: 0.75 + pos.popT * 0.25,
        rotation: tilt,
        alpha: fade,
        flipX: s.flipX,
      });
      targetList.push(`${Math.round(pos.x)},${Math.round(pos.y)}`);
    }
    // QA·접근성용: 현재 잡을 수 있는 형제 위치(내부 좌표) 노출
    ui.canvas.dataset.targets = targetList.join(';');

    // 4. 내 아기 고양이 수채화 스프라이트 (중앙 하단)
    const isMyJump = now < myJumpUntil;
    drawSpriteCentered(
      c,
      isMyJump ? myJump : myHappy,
      ui.width * 0.5,
      ui.height * 0.8 - (isMyJump ? 14 : 0),
      96,
      { scaleX: isMyJump ? 1.06 : 1, scaleY: isMyJump ? 0.96 : 1 }
    );

    // 5. 터치 핑크 발바닥 & 텍스트 이펙트
    for (let i = effects.length - 1; i >= 0; i -= 1) {
      const ef = effects[i];
      ef.y -= 1.0;
      ef.alpha -= 0.032;
      if (ef.alpha <= 0) {
        effects.splice(i, 1);
        continue;
      }
      drawPawStamp(c, ef.x, ef.y + 10, 26, ef.alpha, '#ff7ca2');
      c.save();
      c.globalAlpha = ef.alpha;
      c.fillStyle = '#e84d73';
      c.font = '800 15px sans-serif';
      c.textAlign = 'center';
      c.fillText(ef.text, ef.x, ef.y - 10);
      c.restore();
    }

    ui.badgeEl.textContent = `잡은 횟수 ${score}/${TARGET_SCORE} · ${remainSec}초`;
    ui.root.dataset.elapsed = String(Math.round(elapsed));
    ui.root.dataset.timeLeft = String(remainSec);
    ui.root.dataset.score = String(score);
    ui.root.dataset.combo = String(combo);
    rafId = requestAnimationFrame(loop);
  };

  ui.badgeEl.textContent = `잡은 횟수 0/${TARGET_SCORE} · 14초`;
  rafId = requestAnimationFrame(loop);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onPointerDown);
      sfx.close();
      container.innerHTML = '';
    },
  };
}

/* =========================================================================
 * 통합 마운트 엔트리
 * ========================================================================= */

export function mountBabyMinigame(container, minigameId, ctx = {}) {
  const id = String(minigameId || '').toLowerCase();
  if (id === 'baby_feed' || id === 'feed' || id === 'milk') return mountBabyFeedMinigame(container, ctx);
  // v4.0 — 쭙쌍이 쓰다듬기: 양손 왼발/오른발 꾹꾹이 패드 + 스쿼시&틸트 물리(수령 모듈)
  if (id === 'baby_touch' || id === 'touch' || id === 'pet') return mountBabySuckleTouchMinigame(container, ctx);
  if (id === 'baby_sleep' || id === 'sleep' || id === 'nap') return mountBabySleepMinigame(container, ctx);
  if (id === 'sibling_play' || id === 'play_siblings' || id === 'sibling' || id === 'play') return mountSiblingPlayMinigame(container, ctx);
  return mountBabySuckleTouchMinigame(container, ctx);
}

export default {
  BABY_CARE_GRADE_WEIGHTS,
  BABY_MINIGAME_META,
  getAvailableBabyMinigames,
  applyBabyMinigameOutcome,
  mountBabyFeedMinigame,
  mountBabyTouchMinigame,
  mountBabySleepMinigame,
  mountSiblingPlayMinigame,
  mountBabyMinigame,
};
