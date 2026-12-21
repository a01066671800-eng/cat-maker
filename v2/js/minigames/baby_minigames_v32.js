// baby_minigames_v32.js
// 〈길냥이 메이커 v3.2.1 → v3.6.1〉 1~4주차 아기 시절 미니게임 4종
//  · 알밤2호(@albam2ho9)·대선(@daeseon9) 님 비서 모듈을 v2_rebuild 에셋 구조에 맞춰 통합
//    - mountBabyFeedMinigame    : 🍼 우유 먹이기 — 10모금 원형 타이밍 링·콤보·꾹꾹이 앞발·젖병 우유 소모 (v3.6.1 리메이크)
//    - mountBabyTouchMinigame   : ✋ 쭙쭙이 쓰다듬기 — 3부위 좋아하는 스팟 찾기·과속 페널티·14초 (v3.6.1 리메이크)
//    - mountBabySleepMinigame   : 😴 토닥토닥 재우기 — 0.8초 자장가 리듬 링·졸음 게이지 100% (v3.6.1 리메이크)
//    - mountSiblingPlayMinigame : 🐾 형제들이랑 놀기 (2~4주차 개안 후 해금 · 10초 Canvas)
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
    icon: '🍼',
    label: '먹기 (우유)',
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
    icon: '😴',
    label: '자기 (낮잠)',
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
 * 1) 🍼 먹기 — 10모금 리듬 타이밍 링 · 꾹꾹이 앞발 · 젖병 우유 소모 (v3.6.1 전면 리메이크)
 *  · 알밤2호(@albam2ho9) 님 비서 리메이크 코드를 v2_rebuild 규격(great/good/miss · ctx · dataset)에 맞춰 통합
 * ========================================================================= */

export function mountBabyFeedMinigame(container, ctx = {}) {
  const gradeWeights = BABY_CARE_GRADE_WEIGHTS;
  const TOTAL_SIPS = 10;
  const MAX_SCORE = TOTAL_SIPS * 100;
  const WIDTH = 360;
  const HEIGHT = 420;
  const TARGET_X = WIDTH * 0.5;
  const TARGET_Y = HEIGHT * 0.43;
  const TARGET_RADIUS = 38;
  const START_RING_RADIUS = 106;

  // 상태 초기화
  let sipIndex = 0; // 0 ~ TOTAL_SIPS - 1
  let hits = 0; // PERFECT + GOOD 누적
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let finished = false;
  let destroyed = false;

  // 리듬 링 진행도 (0 -> 1.32; 1.0이 정확히 TARGET_RADIUS와 겹치는 순간)
  let ringProgress = 0;
  let ringDurationMs = 1380;
  let lastFrameTime = performance.now();
  let rafId = null;
  let finishTimer = null;

  // 연출 상태
  let punchScale = 1;
  let bottleTilt = -0.18;
  let bottleTargetTilt = -0.18;
  let milkLevel = 1; // 1.0 -> 0.0
  let displayMilkLevel = 1;
  let activePaw = 0; // 0: left, 1: right
  let leftPawPress = 0;
  let rightPawPress = 0;
  let mouthOpen = 0;

  const particles = [];
  const floatingTexts = [];

  // 경량 WebAudio 효과음 (ctx.muted · sfxVolume 반영)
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

      if (kind === 'perfect') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520 + Math.min(combo, 8) * 28, now);
        osc.frequency.exponentialRampToValueAtTime(860 + Math.min(combo, 8) * 32, now + 0.09);
        gain.gain.setValueAtTime(0.11 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (kind === 'good') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(590, now + 0.08);
        gain.gain.setValueAtTime(0.09 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.1);
        gain.gain.setValueAtTime(0.07 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      }
    } catch (_) {
      // 오디오 차단 환경 무시
    }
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
  root.className = 'baby-feed-minigame-root v321-mg-root sc-baby-mg sc-baby-baby_feed';
  root.style.cssText = [
    'position:relative',
    'width:100%',
    'max-width:380px',
    'margin:0 auto',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'gap:10px',
    'user-select:none',
    '-webkit-user-select:none',
    'touch-action:none'
  ].join(';');

  root.dataset.babyMg = 'baby_feed';
  root.dataset.minigame = 'baby_feed';
  root.dataset.round = '1';
  root.dataset.hits = '0';
  root.dataset.finished = 'false';
  root.dataset.grade = '';

  const hud = document.createElement('div');
  hud.style.cssText = [
    'width:100%',
    'display:flex',
    'justify-content:space-between',
    'align-items:center',
    'padding:6px 12px',
    'border-radius:12px',
    'background:rgba(255,248,236,0.92)',
    'border:1px solid #eadbc4',
    'font-size:13px',
    'font-weight:700',
    'color:#5c4532',
    'box-sizing:border-box'
  ].join(';');

  const sipLabel = document.createElement('span');
  const comboLabel = document.createElement('span');
  const milkLabel = document.createElement('span');
  hud.append(sipLabel, comboLabel, milkLabel);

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
    'background:linear-gradient(180deg, #fffaf0 0%, #f9eedc 100%)',
    'border:2px solid #e6d4b8',
    'touch-action:none',
    'user-select:none',
    '-webkit-user-select:none',
    '-webkit-touch-callout:none',
    'cursor:pointer'
  ].join(';');

  const ctx2d = canvas.getContext('2d');
  ctx2d.scale(dpr, dpr);

  const tapBtn = document.createElement('button');
  tapBtn.type = 'button';
  tapBtn.dataset.mgAction = 'feed';
  tapBtn.textContent = '🐾 링에 맞춰 꾹꾹! (우유 먹이기)';
  tapBtn.style.cssText = [
    'width:100%',
    `max-width:${WIDTH}px`,
    'min-height:44px',
    'padding:13px 16px',
    'border:none',
    'border-radius:14px',
    'background:linear-gradient(180deg, #ffb478 0%, #f59452 100%)',
    'color:#fff',
    'font-size:15px',
    'font-weight:800',
    'font-family:inherit',
    'box-shadow:0 4px 0 #d97a3a',
    'touch-action:none',
    'cursor:pointer'
  ].join(';');

  root.append(hud, canvas, tapBtn);
  container.appendChild(root);

  const updateHud = () => {
    const shownRound = Math.min(sipIndex + 1, TOTAL_SIPS);
    const remainPct = Math.max(0, Math.round(milkLevel * 100));
    sipLabel.textContent = `모금 ${shownRound}/${TOTAL_SIPS}`;
    comboLabel.textContent = combo > 1 ? `COMBO x${combo}` : '리듬에 맞춰 꾹!';
    comboLabel.style.color = combo >= 3 ? '#e0583c' : '#7a5c43';
    milkLabel.textContent = `우유 ${remainPct}%`;

    root.dataset.round = String(shownRound);
    root.dataset.hits = String(hits);
    root.dataset.finished = String(finished);
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, sipIndex / TOTAL_SIPS));
  };

  const spawnParticles = (x, y, kind) => {
    const dropCount = kind === 'perfect' ? 10 : kind === 'good' ? 6 : 3;
    for (let i = 0; i < dropCount; i++) {
      const angle = (Math.PI * 2 * i) / dropCount + (Math.random() - 0.5) * 0.5;
      const speed = 1.6 + Math.random() * 2.8;
      particles.push({
        type: 'drop',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: 3 + Math.random() * 3,
        life: 1,
        decay: 0.028 + Math.random() * 0.015
      });
    }

    if (kind === 'perfect' || kind === 'good') {
      const heartCount = kind === 'perfect' ? 4 : 2;
      for (let i = 0; i < heartCount; i++) {
        particles.push({
          type: 'heart',
          x: x + (Math.random() - 0.5) * 44,
          y: y - 10 + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 1.1,
          vy: -1.4 - Math.random() * 1.3,
          size: kind === 'perfect' ? 14 : 11,
          life: 1,
          decay: 0.02
        });
      }
    }
  };

  const pushFloatingText = (text, color, subText = '') => {
    floatingTexts.push({
      text,
      subText,
      color,
      x: TARGET_X,
      y: TARGET_Y - 54,
      vy: -0.9,
      life: 1
    });
  };

  const finishGame = () => {
    if (finished || destroyed) return;
    finished = true;

    const ratio = score / MAX_SCORE;
    let grade = 'miss';
    if (ratio >= 0.78 || (hits >= 8 && maxCombo >= 4)) {
      grade = 'great';
    } else if (ratio >= 0.45 || hits >= 5) {
      grade = 'good';
    }

    const careWeight = gradeWeights[grade] ?? 1;
    root.dataset.finished = 'true';
    root.dataset.grade = grade;
    root.dataset.hits = String(hits);
    updateHud();
    sayVoice(ctx, 'kitten_mew');

    const finishLabel =
      grade === 'great' ? '완벽하게 배불러요!' : grade === 'good' ? '맛있게 다 마셨어요!' : '조금 흘렸지만 다 마셨어요!';
    pushFloatingText(finishLabel, '#d96b27', `최대 ${maxCombo} COMBO`);

    finishTimer = window.setTimeout(() => {
      if (destroyed) return;
      ctx.done?.({
        minigameId: 'baby_feed',
        careKey: 'feed',
        grade,
        score,
        maxScore: MAX_SCORE,
        careWeight
      });
    }, 620);
  };

  const advanceSip = (isTimeout = false) => {
    sipIndex += 1;
    milkLevel = Math.max(0, 1 - sipIndex / TOTAL_SIPS);
    bottleTargetTilt = isTimeout ? -0.22 : -0.72;

    if (sipIndex >= TOTAL_SIPS) {
      updateHud();
      finishGame();
      return;
    }

    // 후반 모금일수록 살짝 텐션감 있는 리듬으로 가속
    ringDurationMs = Math.max(980, 1380 - sipIndex * 34);
    ringProgress = 0;
    updateHud();
  };

  const triggerFeedTap = (e) => {
    if (e && e.cancelable) e.preventDefault();
    if (finished || destroyed) return;

    // 앞발 꾹꾹이 교대 모션 + 쫀득 바운스
    if (activePaw === 0) leftPawPress = 1;
    else rightPawPress = 1;
    activePaw = 1 - activePaw;
    mouthOpen = 1;
    punchScale = 1.11;

    // 링 판정 (ringProgress === 1.0 이 정확히 타겟 링 일치)
    const diff = Math.abs(1 - ringProgress);
    let kind = 'miss';

    if (diff <= 0.14) {
      kind = 'perfect';
      score += 100;
      hits += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      vibrateSafe([18, 24, 22]);
      playSfx('perfect');
      sayVoice(ctx, 'kitten_mew', 320);
      pushFloatingText('PERFECT! 완벽한 쭙쭙!', '#e0583c', combo > 1 ? `COMBO x${combo}` : '');
    } else if (diff <= 0.30) {
      kind = 'good';
      score += 70;
      hits += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      vibrateSafe(16);
      playSfx('good');
      sayVoice(ctx, 'kitten_mew', 320);
      pushFloatingText('GOOD! 꿀꺽!', '#f08a24', combo > 1 ? `COMBO x${combo}` : '');
    } else {
      kind = ringProgress < 0.7 ? 'early' : 'miss';
      score += 20;
      combo = 0;
      vibrateSafe(10);
      playSfx('miss');
      pushFloatingText('조금 천천히!', '#8d7b6b');
    }

    spawnParticles(TARGET_X, TARGET_Y + 6, kind);
    advanceSip(false);
  };

  // 포인터 입력 바인딩 (touch-action: none + pointercapture)
  const onCanvasPointerDown = (e) => {
    try {
      canvas.setPointerCapture?.(e.pointerId);
    } catch (_) {}
    triggerFeedTap(e);
  };
  const onCanvasPointerRelease = (e) => {
    try {
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
  };
  const onBtnPointerDown = (e) => {
    tapBtn.style.transform = 'translateY(2px)';
    triggerFeedTap(e);
  };
  const onBtnPointerUp = () => {
    tapBtn.style.transform = 'translateY(0)';
  };

  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  canvas.addEventListener('pointerup', onCanvasPointerRelease);
  canvas.addEventListener('pointercancel', onCanvasPointerRelease);
  tapBtn.addEventListener('pointerdown', onBtnPointerDown);
  tapBtn.addEventListener('pointerup', onBtnPointerUp);
  tapBtn.addEventListener('pointercancel', onBtnPointerUp);

  // 그리기 헬퍼
  const drawHeart = (x, y, size, alpha) => {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.globalAlpha = Math.max(0, alpha);
    ctx2d.fillStyle = '#ff7b89';
    ctx2d.beginPath();
    const s = size * 0.5;
    ctx2d.moveTo(0, s * 0.6);
    ctx2d.bezierCurveTo(-s, -s * 0.2, -s * 1.1, -s * 1.1, 0, -s * 0.35);
    ctx2d.bezierCurveTo(s * 1.1, -s * 1.1, s, -s * 0.2, 0, s * 0.6);
    ctx2d.fill();
    ctx2d.restore();
  };

  const drawBottle = () => {
    ctx2d.save();
    ctx2d.translate(TARGET_X + 64, TARGET_Y - 56);
    ctx2d.rotate(bottleTilt);

    // 젖병 몸통
    ctx2d.fillStyle = 'rgba(255,255,255,0.92)';
    ctx2d.strokeStyle = '#c8b29b';
    ctx2d.lineWidth = 2.5;
    ctx2d.beginPath();
    ctx2d.roundRect(-22, -52, 44, 78, 12);
    ctx2d.fill();
    ctx2d.stroke();

    // 우유 잔량 채우기
    const fillH = Math.max(0, 66 * displayMilkLevel);
    if (fillH > 0) {
      ctx2d.save();
      ctx2d.beginPath();
      ctx2d.roundRect(-19, -46, 38, 68, 9);
      ctx2d.clip();
      ctx2d.fillStyle = '#fff3d1';
      ctx2d.fillRect(-20, 22 - fillH, 40, fillH + 4);
      ctx2d.fillStyle = '#ffe7b3';
      ctx2d.fillRect(-20, 22 - fillH, 40, 5);
      ctx2d.restore();
    }

    // 눈금
    ctx2d.strokeStyle = '#d8c3ab';
    ctx2d.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const ly = -32 + i * 14;
      ctx2d.beginPath();
      ctx2d.moveTo(-12, ly);
      ctx2d.lineTo(-3, ly);
      ctx2d.stroke();
    }

    // 젖꼭지 캡 + 젖꼭지
    ctx2d.fillStyle = '#ffb478';
    ctx2d.beginPath();
    ctx2d.roundRect(-20, 22, 40, 12, 5);
    ctx2d.fill();

    ctx2d.fillStyle = '#f6d5a9';
    ctx2d.beginPath();
    ctx2d.moveTo(-10, 34);
    ctx2d.quadraticCurveTo(0, 56, 10, 34);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.restore();
  };

  const drawKittenAndPaws = () => {
    const cx = WIDTH * 0.5;
    const cy = HEIGHT * 0.66;

    ctx2d.save();
    ctx2d.translate(cx, cy);
    ctx2d.scale(punchScale, 2 - punchScale); // 쫀득 젤리 스쿼시·스트레치

    // 몸통
    ctx2d.fillStyle = '#f3d2a2';
    ctx2d.strokeStyle = '#7c5c42';
    ctx2d.lineWidth = 2.5;
    ctx2d.beginPath();
    ctx2d.ellipse(0, 48, 70, 58, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();

    // 귀
    const drawEar = (dir) => {
      ctx2d.fillStyle = '#f3d2a2';
      ctx2d.beginPath();
      ctx2d.moveTo(dir * 26, -34);
      ctx2d.lineTo(dir * 52, -74);
      ctx2d.lineTo(dir * 58, -14);
      ctx2d.closePath();
      ctx2d.fill();
      ctx2d.stroke();

      ctx2d.fillStyle = '#f7b3b8';
      ctx2d.beginPath();
      ctx2d.moveTo(dir * 32, -34);
      ctx2d.lineTo(dir * 48, -60);
      ctx2d.lineTo(dir * 51, -22);
      ctx2d.closePath();
      ctx2d.fill();
    };
    drawEar(-1);
    drawEar(1);

    // 머리
    ctx2d.fillStyle = '#f7dcb2';
    ctx2d.beginPath();
    ctx2d.ellipse(0, -10, 62, 50, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.stroke();

    // 행복한 눈 (^ ^)
    ctx2d.strokeStyle = '#5c402c';
    ctx2d.lineWidth = 3;
    ctx2d.lineCap = 'round';
    [-22, 22].forEach((ex) => {
      ctx2d.beginPath();
      ctx2d.arc(ex, -14, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx2d.stroke();
    });

    // 볼터치
    ctx2d.fillStyle = 'rgba(255,148,148,0.45)';
    ctx2d.beginPath();
    ctx2d.ellipse(-36, -2, 10, 6, 0, 0, Math.PI * 2);
    ctx2d.ellipse(36, -2, 10, 6, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 코 & 쭙쭙 입
    ctx2d.fillStyle = '#f28b8b';
    ctx2d.beginPath();
    ctx2d.arc(0, -4, 4.5, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.fillStyle = '#d96969';
    ctx2d.beginPath();
    ctx2d.ellipse(0, 7, 6 + mouthOpen * 4, 4 + mouthOpen * 5, 0, 0, Math.PI * 2);
    ctx2d.fill();

    // 좌/우 아기 앞발 (꾹꾹이)
    const drawPaw = (sideX, pressAmt) => {
      const liftY = -pressAmt * 18;
      const squish = 1 + pressAmt * 0.14;
      ctx2d.save();
      ctx2d.translate(sideX, 52 + liftY);
      ctx2d.scale(squish, 1 / squish);

      ctx2d.fillStyle = '#fff5e4';
      ctx2d.strokeStyle = '#7c5c42';
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      ctx2d.ellipse(0, 0, 22, 18, 0, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();

      // 핑크 젤리
      ctx2d.fillStyle = '#ff9ea8';
      ctx2d.beginPath();
      ctx2d.arc(0, 3, 6, 0, Math.PI * 2);
      ctx2d.arc(-8, -5, 3, 0, Math.PI * 2);
      ctx2d.arc(0, -7, 3, 0, Math.PI * 2);
      ctx2d.arc(8, -5, 3, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.restore();
    };
    drawPaw(-34, leftPawPress);
    drawPaw(34, rightPawPress);

    ctx2d.restore();
  };

  const drawTimingRing = () => {
    if (finished) return;

    // 기준 원 (PERFECT 존)
    ctx2d.save();
    ctx2d.strokeStyle = 'rgba(240, 138, 36, 0.32)';
    ctx2d.lineWidth = 10;
    ctx2d.beginPath();
    ctx2d.arc(TARGET_X, TARGET_Y, TARGET_RADIUS, 0, Math.PI * 2);
    ctx2d.stroke();

    ctx2d.strokeStyle = '#f08a24';
    ctx2d.lineWidth = 2.5;
    ctx2d.setLineDash([6, 4]);
    ctx2d.beginPath();
    ctx2d.arc(TARGET_X, TARGET_Y, TARGET_RADIUS, 0, Math.PI * 2);
    ctx2d.stroke();
    ctx2d.setLineDash([]);

    // 줄어드는 리듬 링
    const currentR = Math.max(12, START_RING_RADIUS + (TARGET_RADIUS - START_RING_RADIUS) * ringProgress);
    const diff = Math.abs(1 - ringProgress);
    const inPerfectZone = diff <= 0.14;
    const inGoodZone = diff <= 0.30;

    ctx2d.strokeStyle = inPerfectZone ? '#ff4d4f' : inGoodZone ? '#ff9f1c' : '#8ecae6';
    ctx2d.lineWidth = inPerfectZone ? 5 : 4;
    ctx2d.beginPath();
    ctx2d.arc(TARGET_X, TARGET_Y, currentR, 0, Math.PI * 2);
    ctx2d.stroke();
    ctx2d.restore();
  };

  const render = (now) => {
    if (destroyed) return;
    const dt = Math.min(48, now - lastFrameTime);
    lastFrameTime = now;

    // 물리/애니메이션 감쇠
    punchScale += (1 - punchScale) * 0.18;
    bottleTargetTilt += (-0.22 - bottleTargetTilt) * 0.08;
    bottleTilt += (bottleTargetTilt - bottleTilt) * 0.22;
    displayMilkLevel += (milkLevel - displayMilkLevel) * 0.16;
    leftPawPress *= 0.84;
    rightPawPress *= 0.84;
    mouthOpen *= 0.88;

    // 링 수축 진행 (놓치면 자동 다음 모금으로 넘어감)
    if (!finished) {
      ringProgress += dt / ringDurationMs;
      if (ringProgress >= 1.32) {
        combo = 0;
        vibrateSafe(8);
        playSfx('miss');
        pushFloatingText('놓쳤어요! 조금 천천히!', '#9a8775');
        advanceSip(true);
      }
    }

    // 캔버스 클리어 및 그리기
    ctx2d.clearRect(0, 0, WIDTH, HEIGHT);

    // 부드러운 배경 장식
    ctx2d.fillStyle = 'rgba(255, 226, 179, 0.28)';
    ctx2d.beginPath();
    ctx2d.arc(WIDTH * 0.5, HEIGHT * 0.62, 132, 0, Math.PI * 2);
    ctx2d.fill();

    drawKittenAndPaws();
    drawBottle();
    drawTimingRing();

    // 파티클 업데이트/렌더
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.type === 'drop') p.vy += 0.12;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.type === 'heart') {
        drawHeart(p.x, p.y, p.size, p.life);
      } else {
        ctx2d.save();
        ctx2d.globalAlpha = p.life;
        ctx2d.fillStyle = '#fff9e6';
        ctx2d.strokeStyle = '#f2cfa0';
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.stroke();
        ctx2d.restore();
      }
    }

    // 판정 플로팅 텍스트
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy;
      ft.life -= 0.022;
      if (ft.life <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ctx2d.save();
      ctx2d.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx2d.textAlign = 'center';
      ctx2d.font = '800 18px sans-serif';
      ctx2d.lineWidth = 4;
      ctx2d.strokeStyle = '#fff';
      ctx2d.strokeText(ft.text, ft.x, ft.y);
      ctx2d.fillStyle = ft.color;
      ctx2d.fillText(ft.text, ft.x, ft.y);

      if (ft.subText) {
        ctx2d.font = '800 13px sans-serif';
        ctx2d.strokeText(ft.subText, ft.x, ft.y + 18);
        ctx2d.fillStyle = '#e0583c';
        ctx2d.fillText(ft.subText, ft.x, ft.y + 18);
      }
      ctx2d.restore();
    }

    rafId = requestAnimationFrame(render);
  };

  updateHud();
  rafId = requestAnimationFrame(render);

  return {
    unmount() {
      destroyed = true;
      if (rafId != null) cancelAnimationFrame(rafId);
      if (finishTimer != null) clearTimeout(finishTimer);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      canvas.removeEventListener('pointerup', onCanvasPointerRelease);
      canvas.removeEventListener('pointercancel', onCanvasPointerRelease);
      tapBtn.removeEventListener('pointerdown', onBtnPointerDown);
      tapBtn.removeEventListener('pointerup', onBtnPointerUp);
      tapBtn.removeEventListener('pointercancel', onBtnPointerUp);
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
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
 * 3) 😴 자기 — 0.8초 자장가 리듬 링 · 졸음 게이지 100% (v3.6.1 전면 리메이크)
 *  · 대선(@daeseon9) 님 비서 리메이크 코드를 v2_rebuild 규격(great/good/miss · ctx · dataset)에 맞춰 통합
 * ========================================================================= */

export function mountBabySleepMinigame(container, ctx = {}) {
  if (!container) return { unmount() {} };

  const gradeWeights = BABY_CARE_GRADE_WEIGHTS;
  const BEAT_MS = 800; // 약 0.8초 자장가 박자
  const MAX_BEATS = 12;
  const MIN_PATS = 8;
  const MAX_SCORE = 1200;

  let sleepPct = 0;
  let pats = 0;
  let goodPats = 0;
  let perfectPats = 0;
  let combo = 0;
  let maxCombo = 0;
  let score = 0;
  let beatIndex = 0;
  let lastJudgedBeat = -1;
  let finished = false;
  let rafId = 0;
  let doneTimer = 0;

  // 시각 연출 상태
  let cushionBounce = 0;
  let catWiggle = 0;
  let activeHand = 'left';
  let handAnim = { left: 0, right: 0 };
  let feedbackText = '달빛 링이 모일 때 토닥여 주세요';
  let feedbackTone = 'idle'; // 'perfect' | 'good' | 'miss' | 'idle'
  let feedbackAlpha = 1;
  const particles = [];
  const starBursts = [];
  let audioCtx = null;

  const startTime = performance.now();

  container.innerHTML = '';

  const root = document.createElement('div');
  root.className = 'baby-sleep-minigame v321-mg-root sc-baby-mg sc-baby-baby_sleep';
  root.style.cssText = [
    'position:relative',
    'width:100%',
    'max-width:420px',
    'margin:0 auto',
    'padding:14px 12px 16px',
    'border-radius:20px',
    'background:linear-gradient(180deg,#181c36 0%,#23294d 62%,#2d2446 100%)',
    'color:#f6f1e7',
    'font-family:inherit',
    'user-select:none',
    '-webkit-user-select:none',
    'touch-action:none',
    'box-sizing:border-box',
    'overflow:hidden',
  ].join(';');

  root.dataset.babyMg = 'baby_sleep';
  root.dataset.minigame = 'baby_sleep';
  root.dataset.pats = '0';
  root.dataset.goodPats = '0';
  root.dataset.sleepPhase = 'awake';
  root.dataset.finished = '0';
  root.dataset.grade = '';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;font-size:13px;margin-bottom:8px;gap:8px;';

  const titleEl = document.createElement('div');
  titleEl.style.cssText = 'font-weight:700;color:#ffe6a7;';
  titleEl.textContent = '🌙 토닥토닥 자장가';

  const statusEl = document.createElement('div');
  statusEl.style.cssText = 'font-size:12px;color:#cfd6ff;';
  statusEl.textContent = `박자 1 / ${MAX_BEATS} · 교감 0/${MIN_PATS}`;

  header.append(titleEl, statusEl);

  // 졸음 게이지 바
  const gaugeWrap = document.createElement('div');
  gaugeWrap.style.cssText =
    'position:relative;width:100%;height:14px;border-radius:999px;background:rgba(255,255,255,0.14);overflow:hidden;margin-bottom:10px;';

  const gaugeFill = document.createElement('div');
  gaugeFill.style.cssText =
    'width:0%;height:100%;border-radius:999px;background:linear-gradient(90deg,#8ec5fc 0%,#b8a9ff 55%,#ffe29a 100%);transition:width 140ms ease-out;';

  const gaugeLabel = document.createElement('div');
  gaugeLabel.style.cssText =
    'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#11162b;text-shadow:0 0 4px rgba(255,255,255,0.65);';
  gaugeLabel.textContent = '졸음 0%';

  gaugeWrap.append(gaugeFill, gaugeLabel);

  // 캔버스 무대
  const canvas = document.createElement('canvas');
  canvas.className = 'v321-canvas sc-mg-canvas';
  canvas.width = 360;
  canvas.height = 250;
  canvas.style.cssText =
    'display:block;width:100%;height:auto;border-radius:16px;background:radial-gradient(circle at 50% 24%,rgba(255,236,179,0.18),rgba(17,21,42,0.85) 72%);touch-action:none;cursor:pointer;';
  const c2d = canvas.getContext('2d');

  // 하단 좌/우 토닥 버튼
  const btnRow = document.createElement('div');
  btnRow.style.cssText =
    'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;touch-action:none;';

  const makePatBtn = (side, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.side = side;
    btn.dataset.mgAction = 'sleep';
    btn.textContent = label;
    btn.style.cssText = [
      'min-height:44px',
      'padding:12px 10px',
      'border:1px solid rgba(255,230,167,0.35)',
      'border-radius:14px',
      'background:rgba(255,255,255,0.1)',
      'color:#fff7e6',
      'font-family:inherit',
      'font-size:14px',
      'font-weight:700',
      'cursor:pointer',
      'touch-action:none',
      'transition:transform 80ms ease, background 120ms ease',
    ].join(';');
    return btn;
  };

  const leftBtn = makePatBtn('left', '🐾 왼쪽 토닥');
  const rightBtn = makePatBtn('right', '오른쪽 토닥 🐾');
  btnRow.append(leftBtn, rightBtn);

  root.append(header, gaugeWrap, canvas, btnRow);
  container.appendChild(root);

  function getSleepPhase(pct) {
    if (pct >= 100) return 'sleeping';
    if (pct >= 70) return 'drowsy';
    if (pct >= 35) return 'yawn';
    return 'awake';
  }

  function playSoftTone(kind) {
    try {
      if (ctx.muted) return;
      const vol = typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 1;
      if (vol <= 0) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'miss' ? 'triangle' : 'sine';

      const freq =
        kind === 'perfect' ? 523.25 : kind === 'good' ? 440 : kind === 'finish' ? 659.25 : 220;
      osc.frequency.setValueAtTime(freq, now);
      if (kind === 'perfect') {
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime((kind === 'miss' ? 0.05 : 0.08) * vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (_) {
      // 오디오 미지원 환경 무시
    }
  }

  function vibrateSoft(ms) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  function spawnParticles(count, color, burst = false) {
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.56;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = burst ? 1.8 + Math.random() * 2.4 : 0.7 + Math.random() * 1.3;
      const list = burst ? starBursts : particles;
      list.push({
        x: cx + (Math.random() - 0.5) * 34,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.8 : 0.6),
        life: 1,
        size: burst ? 4 + Math.random() * 4 : 2.5 + Math.random() * 2.5,
        color,
      });
    }
  }

  function computeGrade() {
    // 리메이크 원안의 S/A/B/C 판정을 v2_rebuild 공통 등급(great/good/miss)으로 대응
    if (sleepPct >= 100 && pats >= MIN_PATS && (perfectPats >= 5 || maxCombo >= 6)) {
      return 'great';
    }
    if (sleepPct >= 90 && pats >= MIN_PATS) return 'great';
    if (sleepPct >= 55) return 'good';
    return 'miss';
  }

  function finishGame() {
    if (finished) return;
    finished = true;

    const grade = computeGrade();
    const careWeight = gradeWeights[grade] ?? 1.0;

    root.dataset.finished = '1';
    root.dataset.grade = grade;
    root.dataset.sleepPhase = getSleepPhase(Math.max(0, Math.min(100, Math.round(sleepPct))));

    if (sleepPct >= 100) {
      feedbackText = '쿨쿨... 포근하게 잠들었어요! Zzz';
      feedbackTone = 'perfect';
      spawnParticles(18, '#ffe699', true);
      playSoftTone('finish');
    } else {
      feedbackText = '자장가 시간이 끝났어요';
      feedbackTone = 'good';
    }

    leftBtn.disabled = true;
    rightBtn.disabled = true;
    sayVoice(ctx, 'purr');

    doneTimer = window.setTimeout(() => {
      if (typeof ctx.done === 'function') {
        ctx.done({
          minigameId: 'baby_sleep',
          careKey: 'sleep',
          grade,
          score: Math.min(MAX_SCORE, Math.round(score)),
          maxScore: MAX_SCORE,
          careWeight,
        });
      }
    }, 680);
  }

  function updateDomState() {
    const pctRounded = Math.max(0, Math.min(100, Math.round(sleepPct)));
    const phase = getSleepPhase(pctRounded);

    root.dataset.pats = String(pats);
    root.dataset.goodPats = String(goodPats);
    root.dataset.sleepPhase = phase;

    gaugeFill.style.width = `${pctRounded}%`;
    gaugeLabel.textContent = `졸음 ${pctRounded}%`;

    const shownBeat = Math.min(MAX_BEATS, beatIndex + 1);
    statusEl.textContent = `박자 ${shownBeat} / ${MAX_BEATS} · 교감 ${pats}/${MIN_PATS}`;
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, sleepPct / 100));
  }

  function handlePat(side, ev) {
    if (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    if (finished) return;

    const now = performance.now();
    const elapsed = now - startTime;
    const currentBeat = Math.floor(elapsed / BEAT_MS);
    const beatProgress = (elapsed % BEAT_MS) / BEAT_MS; // 0 -> 1

    // 같은 박자 중복 연타 방지
    if (currentBeat === lastJudgedBeat) return;
    lastJudgedBeat = currentBeat;

    pats += 1;
    const chosenSide = side || (activeHand === 'left' ? 'right' : 'left');
    activeHand = chosenSide;
    handAnim[chosenSide] = 1;

    // 링이 목표 원(progress 0.78 부근)에 모일 때 최고 판정
    const targetProgress = 0.78;
    const diff = Math.abs(beatProgress - targetProgress);

    if (diff <= 0.14) {
      // PERFECT
      perfectPats += 1;
      goodPats += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      sleepPct = Math.min(100, sleepPct + 14);
      score += 110 + Math.min(40, combo * 5);
      cushionBounce = 1;
      feedbackText = combo >= 2 ? `포근! (PERFECT) ${combo} COMBO` : '포근! (PERFECT)';
      feedbackTone = 'perfect';
      feedbackAlpha = 1;
      spawnParticles(8, '#ffe699', false);
      vibrateSoft(18);
      playSoftTone('perfect');
      sayVoice(ctx, 'purr', 420);
    } else if (diff <= 0.28) {
      // GOOD
      goodPats += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      sleepPct = Math.min(100, sleepPct + 10);
      score += 80 + Math.min(25, combo * 3);
      cushionBounce = 0.65;
      feedbackText = combo >= 2 ? `새근새근 (GOOD) ${combo} COMBO` : '새근새근 (GOOD)';
      feedbackTone = 'good';
      feedbackAlpha = 1;
      spawnParticles(5, '#b8d8ff', false);
      vibrateSoft(12);
      playSoftTone('good');
      sayVoice(ctx, 'purr', 420);
    } else {
      // MISS
      combo = 0;
      sleepPct = Math.max(0, sleepPct - 6);
      catWiggle = 1;
      feedbackText = '앗, 뒤척였어요! (MISS)';
      feedbackTone = 'miss';
      feedbackAlpha = 1;
      vibrateSoft([15, 25, 15]);
      playSoftTone('miss');
    }

    // 최소 8회 이상 교감 보장: 8회 미만이면 99%에서 한 박자 더 교감 유도
    if (sleepPct >= 100 && pats < MIN_PATS) {
      sleepPct = 99;
    }

    updateDomState();

    if (sleepPct >= 100 && pats >= MIN_PATS) {
      finishGame();
    }
  }

  const onCanvasPointerDown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    handlePat(relX < 0.5 ? 'left' : 'right', e);
  };
  const onLeftDown = (e) => {
    leftBtn.style.transform = 'scale(0.96)';
    handlePat('left', e);
  };
  const onRightDown = (e) => {
    rightBtn.style.transform = 'scale(0.96)';
    handlePat('right', e);
  };
  const resetBtnScale = () => {
    leftBtn.style.transform = 'scale(1)';
    rightBtn.style.transform = 'scale(1)';
  };

  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  leftBtn.addEventListener('pointerdown', onLeftDown);
  rightBtn.addEventListener('pointerdown', onRightDown);
  window.addEventListener('pointerup', resetBtnScale);

  function drawScene(now) {
    const elapsed = now - startTime;
    const nextBeat = Math.floor(elapsed / BEAT_MS);
    if (nextBeat !== beatIndex) {
      beatIndex = nextBeat;
      if (!finished) updateDomState();
    }

    if (!finished && beatIndex >= MAX_BEATS) {
      finishGame();
    }

    const beatProgress = (elapsed % BEAT_MS) / BEAT_MS;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.56;

    cushionBounce *= 0.86;
    catWiggle *= 0.85;
    handAnim.left *= 0.84;
    handAnim.right *= 0.84;
    feedbackAlpha = Math.max(0.2, feedbackAlpha * 0.992);

    c2d.clearRect(0, 0, w, h);

    // 밤하늘 작은 별
    for (let i = 0; i < 12; i += 1) {
      const sx = ((i * 67 + 29) % (w - 20)) + 10;
      const sy = ((i * 41 + 17) % 85) + 12;
      const twinkle = 0.35 + 0.45 * Math.sin(now * 0.004 + i);
      c2d.fillStyle = `rgba(255,244,200,${twinkle.toFixed(2)})`;
      c2d.beginPath();
      c2d.arc(sx, sy, 1.5, 0, Math.PI * 2);
      c2d.fill();
    }

    // 쿠션/이불 바운스 & 뒤척임 오프셋
    const bounceY = Math.sin(cushionBounce * Math.PI) * 7;
    const wiggleX = Math.sin(now * 0.06) * catWiggle * 7;
    const phase = getSleepPhase(sleepPct);

    // 이불/방석
    c2d.save();
    c2d.translate(cx + wiggleX * 0.3, cy + 28 + bounceY * 0.7);
    c2d.fillStyle = '#534b85';
    c2d.beginPath();
    c2d.ellipse(0, 0, 96, 36, 0, 0, Math.PI * 2);
    c2d.fill();
    c2d.fillStyle = '#7c70b8';
    c2d.beginPath();
    c2d.ellipse(0, -4, 84, 26, 0, 0, Math.PI * 2);
    c2d.fill();
    c2d.restore();

    // 아기 고양이
    c2d.save();
    c2d.translate(cx + wiggleX, cy + bounceY);

    // 귀
    c2d.fillStyle = '#f2c98a';
    c2d.beginPath();
    c2d.moveTo(-26, -16);
    c2d.lineTo(-34, -40);
    c2d.lineTo(-10, -28);
    c2d.closePath();
    c2d.fill();

    c2d.beginPath();
    c2d.moveTo(26, -16);
    c2d.lineTo(34, -40);
    c2d.lineTo(10, -28);
    c2d.closePath();
    c2d.fill();

    // 몸·얼굴
    c2d.fillStyle = '#f7d8a4';
    c2d.beginPath();
    c2d.ellipse(0, 4, 42, 32, 0, 0, Math.PI * 2);
    c2d.fill();
    c2d.beginPath();
    c2d.arc(0, -10, 28, 0, Math.PI * 2);
    c2d.fill();

    // 단계별 눈/입 연출
    c2d.strokeStyle = '#3b2d23';
    c2d.fillStyle = '#3b2d23';
    c2d.lineWidth = 2.4;
    c2d.lineCap = 'round';

    if (phase === 'sleeping') {
      // 깊은 잠: 편안한 U자 눈 + Zzz
      c2d.beginPath();
      c2d.arc(-10, -10, 5, 0.1 * Math.PI, 0.9 * Math.PI);
      c2d.stroke();
      c2d.beginPath();
      c2d.arc(10, -10, 5, 0.1 * Math.PI, 0.9 * Math.PI);
      c2d.stroke();

      const zShift = (now * 0.02) % 18;
      c2d.fillStyle = '#ffe699';
      c2d.font = 'bold 15px sans-serif';
      c2d.fillText('Zzz', 34, -34 - zShift);
    } else if (phase === 'drowsy') {
      // 70%~: 눈 스르르 반감김
      c2d.beginPath();
      c2d.moveTo(-15, -10);
      c2d.quadraticCurveTo(-10, -7, -5, -10);
      c2d.moveTo(5, -10);
      c2d.quadraticCurveTo(10, -7, 15, -10);
      c2d.stroke();
    } else if (phase === 'yawn') {
      // 35%~69%: 하품/눈 깜빡
      const blink = Math.sin(now * 0.008) > 0.7;
      if (blink) {
        c2d.beginPath();
        c2d.moveTo(-14, -10);
        c2d.lineTo(-6, -10);
        c2d.moveTo(6, -10);
        c2d.lineTo(14, -10);
        c2d.stroke();
      } else {
        c2d.beginPath();
        c2d.arc(-10, -10, 3.2, 0, Math.PI * 2);
        c2d.arc(10, -10, 3.2, 0, Math.PI * 2);
        c2d.fill();
      }
      c2d.fillStyle = '#e58a8a';
      c2d.beginPath();
      c2d.ellipse(0, -1, 4.5, 5.5, 0, 0, Math.PI * 2);
      c2d.fill();
    } else {
      // 0%~34%: 초롱초롱
      c2d.beginPath();
      c2d.arc(-10, -10, 3.6, 0, Math.PI * 2);
      c2d.arc(10, -10, 3.6, 0, Math.PI * 2);
      c2d.fill();
    }

    // 코
    c2d.fillStyle = '#e58a8a';
    c2d.beginPath();
    c2d.arc(0, -5, 2.2, 0, Math.PI * 2);
    c2d.fill();
    c2d.restore();

    // 자장가 리듬 파동 링 (수축 서클)
    if (!finished) {
      const targetR = 54;
      const outerR = 112 - beatProgress * (112 - 38);
      const inSweetSpot = Math.abs(beatProgress - 0.78) <= 0.14;

      // 목표 기준 원
      c2d.strokeStyle = 'rgba(255,230,167,0.38)';
      c2d.lineWidth = 2;
      c2d.setLineDash([5, 4]);
      c2d.beginPath();
      c2d.arc(cx, cy + 6, targetR, 0, Math.PI * 2);
      c2d.stroke();
      c2d.setLineDash([]);

      // 수축하는 달빛/별빛 링
      c2d.strokeStyle = inSweetSpot ? '#ffe680' : 'rgba(176,208,255,0.85)';
      c2d.lineWidth = inSweetSpot ? 4 : 2.5;
      c2d.beginPath();
      c2d.arc(cx, cy + 6, outerR, 0, Math.PI * 2);
      c2d.stroke();
    }

    // 좌/우 손바닥 이불 토닥 애니메이션
    const drawHand = (side, progress) => {
      if (progress <= 0.04) return;
      const x = side === 'left' ? cx - 64 : cx + 64;
      const y = cy + 12 + Math.sin(progress * Math.PI) * 14;
      c2d.save();
      c2d.globalAlpha = Math.min(1, progress * 1.2);
      c2d.font = '26px sans-serif';
      c2d.textAlign = 'center';
      c2d.fillText('🖐️', x, y);
      c2d.restore();
    };
    drawHand('left', handAnim.left);
    drawHand('right', handAnim.right);

    // 일반/버스트 파티클
    const updateAndDrawParticles = (list) => {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.025;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        c2d.save();
        c2d.globalAlpha = p.life;
        c2d.fillStyle = p.color;
        c2d.beginPath();
        c2d.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        c2d.fill();
        c2d.restore();
      }
    };
    updateAndDrawParticles(particles);
    updateAndDrawParticles(starBursts);

    // 피드백 문구
    c2d.save();
    c2d.globalAlpha = feedbackAlpha;
    c2d.textAlign = 'center';
    c2d.font = 'bold 14px sans-serif';
    c2d.fillStyle =
      feedbackTone === 'perfect'
        ? '#ffe680'
        : feedbackTone === 'good'
        ? '#b8e0ff'
        : feedbackTone === 'miss'
        ? '#ff9aa2'
        : '#e6e8ff';
    c2d.fillText(feedbackText, cx, 30);
    c2d.restore();

    rafId = window.requestAnimationFrame(drawScene);
  }

  updateDomState();
  rafId = window.requestAnimationFrame(drawScene);

  return {
    unmount() {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      leftBtn.removeEventListener('pointerdown', onLeftDown);
      rightBtn.removeEventListener('pointerdown', onRightDown);
      window.removeEventListener('pointerup', resetBtnScale);
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
      container.innerHTML = '';
    },
  };
}

/* =========================================================================
 * 4) 🐾 형제들이랑 놀기 (2~4주차 첫 개안 이후 해금 · minigame_fx_kit 호환 Canvas)
 * ========================================================================= */

export function mountSiblingPlayMinigame(container, ctx = {}) {
  const durationMs = 10000;
  const targetScore = 8;
  const base = createBase(
    container,
    'sibling_play',
    '상자 주변에서 장난치는 아기 형제들이 💫 반짝일 때 톡톡 건드려 주세요!'
  );
  const { root, sub, canvas, c, status } = base;
  root.dataset.score = '0';
  root.dataset.timeLeft = '10.0';

  const mainSprite = { img: null };
  const stopMain = attachSprite(root, ctx.breed || ctx.sprite || 'cheese', Number(ctx.week ?? 2) <= 1 ? 'happy' : 'hungry', mainSprite);

  const siblingDefs = [
    { name: '치즈', breed: 'cheese', x: 82, y: 178, vx: 52, vy: 30 },
    { name: '고등어', breed: 'tabby', x: 204, y: 224, vx: -42, vy: 34 },
    { name: '삼색', breed: 'calico', x: 284, y: 170, vx: 44, vy: -30 },
  ];
  const siblings = siblingDefs.map((d, i) => ({
    ...d,
    img: null,
    phase: i * 2.1,
    playfulUntil: 0,
    bounce: 0,
  }));
  // 형제 스프라이트도 내 품종처럼 수채화 아기 고양이 이미지로
  siblings.forEach((s) => {
    loadBreedSprite(s.breed, 'happy').then((img) => {
      if (img && img.naturalWidth > 0) s.img = img;
    });
  });

  const fx = createFxController();
  let rafId = 0;
  let finished = false;
  let doneTimer = 0;
  let score = 0;
  let last = performance.now();
  let startTime = performance.now();
  let playfulCursor = 0;
  let mainHop = 0;
  let lastPurr = 0;
  let sparkleTimer = 0;

  function updateStatus(remainSec) {
    status.textContent = `함께 논 횟수: ${score} · 남은 시간 ${remainSec.toFixed(1)}초`;
    root.dataset.score = String(score);
    root.dataset.timeLeft = remainSec.toFixed(1);
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, score / targetScore));
  }

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const { grade, label } = gradeFromRatio(score / targetScore);
    const careWeight = BABY_CARE_GRADE_WEIGHTS[grade];
    sub.textContent = `${label} 형제들과 뒹굴며 사회성과 호기심이 쑥 자랐어요!`;
    status.textContent = `${label} 형제들과 뒹굴뒹굴 🐾`;
    root.dataset.grade = grade;
    root.dataset.finished = '1';
    canvas.dataset.playful = '';
    fx.spawnBurst(180, 180, 'heart', 18);
    sayVoice(ctx, 'kitten_mew');
    doneTimer = window.setTimeout(() => {
      if (typeof ctx.done === 'function') {
        ctx.done({ minigameId: 'sibling_play', careKey: 'touch', grade, score, maxScore: targetScore, careWeight });
      }
    }, 420);
  }

  function hitCenter(s) {
    return { x: s.x, y: s.y - 40 };
  }

  function onPointerDown(e) {
    if (finished) return;
    if (typeof e.preventDefault === 'function') e.preventDefault();
    const pt = canvasPoint(canvas, e);
    const now = performance.now();
    for (const s of siblings) {
      const hc = hitCenter(s);
      const dist = Math.hypot(pt.x - hc.x, pt.y - hc.y);
      if (dist <= 46) {
        if (s.playfulUntil > now) {
          score += 1;
          s.playfulUntil = 0;
          s.bounce = 1;
          mainHop = 1;
          sayVoice(ctx, 'kitten_mew', 180);
          fx.spawnBurst(hc.x, hc.y, 'heart', 8);
          fx.spawnFloatingText(hc.x, hc.y - 24, pickOne(['냐옹!', '냥냥!', '같이 놀자!', '톡톡!']), '#d9743a', 18);
          fx.triggerFlash('rgba(255,236,200,0.5)', 0.16, 20);
          updateStatus(Math.max(0, (durationMs - (now - startTime)) / 1000));
          if (score >= targetScore + 2) finish();
        } else {
          sayVoice(ctx, 'purr', 450);
          fx.spawnFloatingText(hc.x, hc.y - 24, '꼬물~', '#9a7d5c', 14);
        }
        return;
      }
    }
    // 허공 터치 — 작은 반짝임
    fx.spawnBurst(pt.x, pt.y, 'star', 4);
  }

  canvas.addEventListener('pointerdown', onPointerDown);

  function frame(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const elapsed = now - startTime;
    const remainSec = Math.max(0, (durationMs - elapsed) / 1000);

    // 장난 타이밍 — 아무도 반짝이지 않으면 0.7초 안에 한 마리쯤 반짝이게 한다
    if (Math.random() < 0.05) {
      const pick = siblings[Math.floor(Math.random() * siblings.length)];
      if (pick.playfulUntil < now) pick.playfulUntil = now + 1650;
    }
    if (elapsed > 120 && !siblings.some((s) => s.playfulUntil > now)) {
      const pick = siblings[playfulCursor % siblings.length];
      playfulCursor += 1;
      pick.playfulUntil = now + 1650;
    }

    const playfulList = [];
    for (const s of siblings) {
      s.bounce = Math.max(0, s.bounce - dt * 4);
      // 이동
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 56 || s.x > W - 56) s.vx *= -1;
      if (s.y < 150 || s.y > H - 58) s.vy *= -1;
      s.x = Math.max(56, Math.min(W - 56, s.x));
      s.y = Math.max(150, Math.min(H - 58, s.y));
      // 상자 더미 쪽으로 살짝 끌리는 꼬물거림
      s.phase += dt * 7;
      if (s.playfulUntil > now) {
        const hc = hitCenter(s);
        playfulList.push(`${Math.round(hc.x)},${Math.round(hc.y)}`);
      }
    }
    canvas.dataset.playful = playfulList.join(';');
    mainHop = Math.max(0, mainHop - dt * 3.5);
    sparkleTimer += dt;
    if (sparkleTimer > 0.9) {
      sparkleTimer = 0;
      const p = siblings[Math.floor(Math.random() * siblings.length)];
      fx.spawnBurst(p.x, p.y - 46, 'star', 2);
    }
    fx.updateFx(dt);

    // 한지 수채화 배경
    drawHanjiBackdrop(c, W, H, 'warm');
    // 골목 바닥 포근한 원
    c.fillStyle = 'rgba(240, 214, 178, 0.45)';
    c.beginPath();
    c.ellipse(180, 256, 168, 44, 0, 0, Math.PI * 2);
    c.fill();

    // 종이상자 (아기 형제들의 아지트)
    c.save();
    // 상자 뒤쪽 플랩
    c.fillStyle = '#e7c08e';
    c.beginPath();
    c.moveTo(112, 70);
    c.lineTo(88, 44);
    c.lineTo(142, 44);
    c.lineTo(154, 70);
    c.fill();
    c.beginPath();
    c.moveTo(248, 70);
    c.lineTo(272, 44);
    c.lineTo(218, 44);
    c.lineTo(206, 70);
    c.fill();
    // 상자 몸통
    c.fillStyle = '#dcae78';
    roundRect(c, 104, 66, 152, 68, 8);
    c.fill();
    c.strokeStyle = 'rgba(160, 112, 64, 0.75)';
    c.lineWidth = 2.2;
    c.stroke();
    // 상자 안쪽 어둠
    c.fillStyle = 'rgba(146, 99, 52, 0.55)';
    roundRect(c, 114, 74, 132, 20, 5);
    c.fill();
    // 테이프
    c.fillStyle = 'rgba(255, 244, 220, 0.8)';
    c.fillRect(174, 66, 12, 68);
    // 작은 발자국 장식
    c.fillStyle = 'rgba(146, 99, 52, 0.5)';
    c.font = '16px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('🐾', 132, 112);
    c.fillText('🐾', 228, 112);
    c.restore();

    // 형제들
    for (const s of siblings) {
      const isPlayful = s.playfulUntil > now;
      const hc = hitCenter(s);
      c.save();
      fx.applyShake(c);
      if (isPlayful) {
        // 반짝이는 금빛 고리
        const pr = 1 + 0.08 * Math.sin(now * 0.012 + s.phase);
        c.save();
        c.strokeStyle = 'rgba(255, 150, 60, 0.85)';
        c.lineWidth = 3;
        c.setLineDash([7, 5]);
        c.beginPath();
        c.arc(hc.x, hc.y, 40 * pr, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = 'rgba(255, 214, 140, 0.35)';
        c.beginPath();
        c.arc(hc.x, hc.y, 38 * pr, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      const w = 66;
      const bob = Math.sin(now * 0.008 + s.phase) * 3 + s.bounce * 8;
      const drew = s.img
        ? drawBreedSprite(c, s.img, s.x, s.y - bob, { width: w, bouncePhase: now * 0.006 + s.phase, bounceAmp: isPlayful ? 5 : 1.8, flipX: s.vx < 0, shadow: true })
        : false;
      if (!drew) {
        const colors = { cheese: '#eda24d', tabby: '#97a0aa', calico: '#f3e5d2' };
        drawFallbackCat(c, s.x, s.y - bob, w, colors[s.breed] || '#eda24d');
      }
      if (isPlayful) {
        drawSpeechBubble(c, s.x, hc.y - 40, '냐옹!', { size: 11.5, bg: 'rgba(255, 248, 234, 0.97)' });
      }
      c.restore();
    }

    // 내 아기 고양이 — 맨 앞에서 형제들과 어울린다
    c.save();
    const hop = mainHop * 9;
    drawMainCat(c, mainSprite, 180, 288 - hop, 86, now, {
      eyesClosed: Number(ctx.week ?? 2) <= 1,
      bouncePhase: now * 0.006,
      bounceAmp: 1.2 + mainHop * 3,
      closedLabel: false,
    });
    c.restore();

    fx.renderFx(c, W, H);

    status.textContent = `함께 논 횟수: ${score} · 남은 시간 ${remainSec.toFixed(1)}초`;
    root.dataset.score = String(score);
    root.dataset.timeLeft = remainSec.toFixed(1);
    if (typeof ctx.onProgress === 'function') ctx.onProgress(Math.min(1, score / targetScore));

    if (elapsed >= durationMs) {
      finish();
      return;
    }
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      stopMain();
      canvas.removeEventListener('pointerdown', onPointerDown);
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
