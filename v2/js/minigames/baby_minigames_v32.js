// baby_minigames_v32.js
// 〈길냥이 메이커 v3.2.1〉 1~4주차 아기 시절 미니게임 4종
//  · 알밤2호(@albam2ho9) 님 비서 모듈 baby_minigames_v32.js 원문을 v2_rebuild 에셋 구조에 맞춰 통합
//    - mountBabyFeedMinigame    : 🍼 우유/젖병 리듬·타이밍 먹이기 (5모금)
//    - mountBabyTouchMinigame   : ✋ 손가락 쭙쭙이·따뜻하게 쓰다듬기 (온기 100%)
//    - mountBabySleepMinigame   : 😴 포대기 토닥토닥 재우기 리듬 (6회 · 0.78초 박자)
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

export const BABY_CARE_GRADE_WEIGHTS = Object.freeze({
  great: 1.5, // 대성공
  good: 1.0, // 성공
  miss: 0.7, // 아쉬움
});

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
 * 1) 🍼 먹기 — 우유/젖병 쭙쭙이 리듬 타이밍 미니게임
 * ========================================================================= */

export function mountBabyFeedMinigame(container, ctx = {}) {
  const eyesClosed = Boolean(ctx.eyesClosed ?? Number(ctx.week ?? 1) <= 1);
  const breedKey = ctx.breed || ctx.sprite || 'cheese';
  const maxRounds = 5;
  const base = createBase(
    container,
    'baby_feed',
    eyesClosed ? '눈을 꼭 감은 아기가 젖병을 찾고 있어요. 젖병 그림이 가운데 분홍 영역에 올 때 쭙쭙 눌러 주세요!' : '초롱초롱한 아기가 박자 맞춰 젖병을 기다려요. 가운데 영역에 맞춰 눌러 주세요!'
  );
  const { root, sub, canvas, c, status } = base;
  root.dataset.feedPos = '0';
  root.dataset.round = '0';
  root.dataset.hits = '0';

  const sprite = { img: null };
  const stopSprite = attachSprite(root, breedKey, eyesClosed ? 'happy' : 'hungry', sprite);

  const actionBtn = document.createElement('button');
  actionBtn.type = 'button';
  actionBtn.className = 'sc-mg-tap-btn v321-mg-action';
  actionBtn.dataset.mgAction = 'feed';
  actionBtn.textContent = '🍼 쭙쭙 물려주기';
  root.appendChild(actionBtn);

  const fx = createFxController();
  let rafId = 0;
  let finished = false;
  let round = 0;
  let hits = 0;
  let pos = 0;
  let dir = 1;
  let last = performance.now();
  let suckle = 0; // 성공 시 젖병이 들어오는 연출 타이머
  let missShake = 0;
  let heartTimer = 0;
  let doneTimer = 0;

  const zoneMin = 0.24;
  const zoneMax = 0.76;

  function updateStatus() {
    status.textContent = `쭙쭙 ${round} / ${maxRounds} 모금 · 성공 ${hits}회`;
    root.dataset.round = String(round);
    root.dataset.hits = String(hits);
    root.dataset.feedPos = pos.toFixed(3);
  }
  updateStatus();

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const { grade, label } = gradeFromRatio(hits / maxRounds);
    const careWeight = BABY_CARE_GRADE_WEIGHTS[grade];
    sub.textContent = `${label} 따뜻한 우유를 배부르게 마셨어요!`;
    status.textContent = `${label} 쭙쭙🍼`;
    root.dataset.grade = grade;
    root.dataset.finished = '1';
    actionBtn.disabled = true;
    actionBtn.style.opacity = '0.55';
    fx.spawnBurst(180, 190, 'heart', 16);
    sayVoice(ctx, 'kitten_mew');
    doneTimer = window.setTimeout(() => {
      if (typeof ctx.done === 'function') {
        ctx.done({ minigameId: 'baby_feed', careKey: 'feed', grade, score: hits, maxScore: maxRounds, careWeight });
      }
    }, 420);
  }

  function onTap(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (finished) return;
    if (round >= maxRounds) return;
    round += 1;
    const inZone = pos >= zoneMin && pos <= zoneMax;
    if (inZone) {
      hits += 1;
      suckle = 1;
      sayVoice(ctx, 'kitten_mew');
      fx.spawnBurst(184, 182, 'heart', 9);
      fx.spawnFloatingText(182, 160, pickOne(['쭙쭙!', '냠냠!', '꿀꺽!', '또 한 모금!']), '#d97a3a', 19);
      softTone(ctx, 640, 0.12, 0.06);
      sub.textContent = pickOne(['쭙쭙! 아주 잘 빨고 있어요!', '냠냠, 우유가 달콤해요!', '배가 점점 불러 와요!']);
    } else {
      missShake = 1;
      fx.triggerShake(2.2, 130);
      fx.spawnFloatingText(182, 160, '앗, 살짝 빗나갔어요', '#a08060', 14);
      sub.textContent = '조금 빗나갔지만 다시 젖병을 물었어요.';
      softTone(ctx, 250, 0.09, 0.04);
    }
    updateStatus();
    if (round >= maxRounds) finish();
  }

  actionBtn.addEventListener('click', onTap);
  canvas.addEventListener('pointerdown', onTap);

  function frame(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // 원문과 같은 속도감: 60fps 기준 프레임당 0.022 → 아기 게임답게 살짝 여유 있게 0.019
    pos += dir * 0.019 * dt * 60;
    if (pos >= 1) {
      pos = 1;
      dir = -1;
    } else if (pos <= 0) {
      pos = 0;
      dir = 1;
    }
    root.dataset.feedPos = pos.toFixed(3);

    suckle = Math.max(0, suckle - dt * 2.5);
    missShake = Math.max(0, missShake - dt * 5);
    heartTimer += dt;

    fx.updateFx(dt);

    // 장면
    drawHanjiBackdrop(c, W, H, 'warm');
    c.save();
    fx.applyShake(c);

    // 포근한 방석
    c.fillStyle = 'rgba(247, 201, 160, 0.55)';
    c.beginPath();
    c.ellipse(180, 250, 128, 30, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 236, 212, 0.72)';
    c.beginPath();
    c.ellipse(180, 246, 104, 20, 0, 0, Math.PI * 2);
    c.fill();

    // 아기 고양이 (씹는 리듬에 맞춰 살짝 바운스)
    const sucklePhase = Math.sin(now * 0.014);
    const catBounce = suckle > 0 ? 1 + 0.05 * suckle : 1 + 0.012 * sucklePhase;
    c.save();
    c.translate(190, 252);
    c.scale(catBounce, catBounce);
    drawMainCat(c, sprite, 0, 0, 122, now, {
      eyesClosed,
      bouncePhase: now * 0.004,
      bounceAmp: suckle > 0 ? 2.5 : 0.8,
      closedLabel: false,
    });
    c.restore();

    // 젖병 — 성공하면 아기 입가로 쏙 들어온다
    const bottleX = 112 + (suckle > 0 ? 22 * suckle : 0) + Math.sin(now * 0.003) * 2;
    const bottleY = 214 - (suckle > 0 ? 6 * suckle : 0);
    const angle = 0.52 - (suckle > 0 ? 0.2 * suckle : 0);
    drawBottle(c, bottleX, bottleY, angle, suckle);

    // 성공 하트가 간간이 피어오름
    if (heartTimer > 0.75) {
      heartTimer = 0;
      fx.spawnBurst(200 + Math.random() * 40, 160, 'heart', 2);
    }

    // 5모금 진행 아이콘 (하트 5칸)
    for (let i = 0; i < maxRounds; i += 1) {
      const hx = 48 + i * 22;
      const hy = 24;
      c.save();
      c.globalAlpha = i < round ? 0.95 : 0.32;
      c.fillStyle = i < hits ? '#e0707c' : i < round ? '#e8b49a' : '#d9c3aa';
      drawHeartShape(c, hx, hy, 7.2);
      c.fill();
      c.restore();
    }

    // 타이밍 게이지
    const gx = 46;
    const gw = W - 92;
    const gy = 272;
    const gh = 16;
    roundRect(c, gx, gy, gw, gh, 8);
    c.fillStyle = 'rgba(242, 228, 208, 0.95)';
    c.fill();
    c.strokeStyle = 'rgba(182, 145, 102, 0.65)';
    c.lineWidth = 1.4;
    c.stroke();
    const zoneWide = zoneMax - zoneMin;
    roundRect(c, gx + gw * zoneMin, gy + 2, gw * zoneWide, gh - 4, 6);
    c.fillStyle = 'rgba(255, 173, 120, 0.62)';
    c.fill();
    // 가운데 별
    c.save();
    c.globalAlpha = 0.85;
    c.fillStyle = '#fff8ee';
    drawStarShape(c, gx + gw * 0.5, gy + gh / 2, 4.6);
    c.fill();
    c.restore();
    // 바늘 (우유방울)
    const nx = gx + gw * pos;
    const inZone = pos >= zoneMin && pos <= zoneMax;
    c.fillStyle = inZone ? '#e0692f' : '#c79a6d';
    c.beginPath();
    c.arc(nx, gy + gh / 2, 8.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath();
    c.arc(nx - 2.6, gy + gh / 2 - 2.6, 2.2, 0, Math.PI * 2);
    c.fill();

    fx.renderFx(c, W, H);
    c.restore();

    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      stopSprite();
      actionBtn.removeEventListener('click', onTap);
      canvas.removeEventListener('pointerdown', onTap);
    },
  };
}

function drawBottle(c, x, y, angle, suckle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  // 그림자
  c.fillStyle = 'rgba(90, 60, 36, 0.14)';
  c.beginPath();
  c.ellipse(0, 10, 18, 5, 0, 0, Math.PI * 2);
  c.fill();
  // 젖병 몸통
  c.fillStyle = 'rgba(255, 252, 246, 0.96)';
  c.strokeStyle = '#d4ad7f';
  c.lineWidth = 2;
  roundRect(c, -14, -30, 28, 44, 9);
  c.fill();
  c.stroke();
  // 우유
  c.fillStyle = 'rgba(255, 234, 202, 0.96)';
  roundRect(c, -10, -30 + 44 * 0.34, 20, 44 * 0.66 - 4, 6);
  c.fill();
  // 눈금
  c.strokeStyle = 'rgba(197, 155, 110, 0.55)';
  c.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    c.beginPath();
    c.moveTo(4, -22 + i * 9);
    c.lineTo(10, -22 + i * 9);
    c.stroke();
  }
  // 뚜껑 링
  c.fillStyle = '#f0c88a';
  roundRect(c, -15, -34, 30, 7, 3);
  c.fill();
  // 젖꼭지
  c.fillStyle = '#f2b49f';
  c.beginPath();
  c.ellipse(0, -39 - (suckle > 0 ? 1.5 * suckle : 0), 9, 7.5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.4)';
  c.beginPath();
  c.arc(-3, -41, 2.4, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/* =========================================================================
 * 2) ✋ 만지기 — 손가락 쭙쭙이 & 부드럽게 쓰다듬기 미니게임
 * ========================================================================= */

export function mountBabyTouchMinigame(container, ctx = {}) {
  const eyesClosed = Boolean(ctx.eyesClosed ?? Number(ctx.week ?? 1) <= 1);
  const breedKey = ctx.breed || ctx.sprite || 'cheese';
  const targetWarmth = 100;
  const base = createBase(
    container,
    'baby_touch',
    eyesClosed ? '작은 아기 고양이를 손가락으로 살살 문지르거나 톡톡 쓰다듬어 주세요.' : '볼과 턱 밑을 부드럽게 쓰다듬어 골골송을 끌어내 주세요!'
  );
  const { root, sub, canvas, c, status } = base;
  root.dataset.warmth = '0';
  root.dataset.finished = '0';

  const sprite = { img: null };
  const stopSprite = attachSprite(root, breedKey, eyesClosed ? 'happy' : 'hungry', sprite);

  // 온기 게이지 (원문 .sc-warmth-fill 규격 유지)
  const warmthWrap = document.createElement('div');
  warmthWrap.className = 'v321-warmth-track';
  const fill = document.createElement('div');
  fill.className = 'sc-warmth-fill v321-warmth-fill';
  fill.style.width = '0%';
  warmthWrap.appendChild(fill);
  root.appendChild(warmthWrap);

  const fx = createFxController();
  let rafId = 0;
  let finished = false;
  let doneTimer = 0;
  let warmth = 0;
  let lastX = null;
  let last = performance.now();
  let heartTimer = 0;
  let wiggle = 0;
  let ripple = null;

  const timer = window.setTimeout(() => finish(), 7500);

  function updateStatus() {
    status.textContent = `온기 ${Math.round(warmth)}%`;
    fill.style.width = `${warmth}%`;
    root.dataset.warmth = String(Math.round(warmth));
    if (typeof ctx.onProgress === 'function') ctx.onProgress(warmth / targetWarmth);
  }
  updateStatus();

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    cancelAnimationFrame(rafId);
    const { grade, label } = gradeFromRatio(warmth / targetWarmth);
    const careWeight = BABY_CARE_GRADE_WEIGHTS[grade];
    sub.textContent = `${label} 손끝을 쭙쭙 빨며 기분 좋게 골골거립니다.`;
    status.textContent = `${label} 따뜻한 손길 💕`;
    root.dataset.grade = grade;
    root.dataset.finished = '1';
    fx.spawnBurst(180, 188, 'heart', 16);
    sayVoice(ctx, 'kitten_mew');
    doneTimer = window.setTimeout(() => {
      if (typeof ctx.done === 'function') {
        ctx.done({ minigameId: 'baby_touch', careKey: 'touch', grade, score: Math.round(warmth), maxScore: targetWarmth, careWeight });
      }
    }, 420);
  }

  function addWarmth(amount, at) {
    if (finished) return;
    warmth = Math.min(targetWarmth, warmth + amount);
    wiggle = 1;
    if (at) ripple = { x: at.x, y: at.y, life: 0.45 };
    fx.spawnBurst(at ? at.x : 180, at ? at.y : 170, 'heart', 3);
    softTone(ctx, 520 + warmth * 2.2, 0.07, 0.035);
    updateStatus();
    if (warmth >= targetWarmth) finish();
  }

  function onPointerMove(e) {
    if (finished) return;
    const at = canvasPoint(canvas, e);
    if (lastX !== null && Math.abs(e.clientX - lastX) > 4) {
      addWarmth(4.2, at);
      if (Math.random() < 0.16) sayVoice(ctx, 'purr', 500);
    }
    lastX = e.clientX;
  }

  function onPointerDown(e) {
    if (finished) return;
    if (typeof e.preventDefault === 'function') e.preventDefault();
    const at = canvasPoint(canvas, e);
    lastX = e.clientX;
    addWarmth(11, at);
    sayVoice(ctx, 'purr', 250);
  }

  function onPointerLeave() {
    lastX = null;
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerleave', onPointerLeave);

  function frame(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    wiggle = Math.max(0, wiggle - dt * 3);
    if (ripple) {
      ripple.life -= dt;
      if (ripple.life <= 0) ripple = null;
    }
    heartTimer += dt;
    if (heartTimer > 0.42) {
      heartTimer = 0;
      fx.spawnBurst(150 + Math.random() * 80, 150 + Math.random() * 30, 'heart', 1);
    }
    fx.updateFx(dt);

    drawHanjiBackdrop(c, W, H, 'warm');
    // 분홍빛 포근한 한지 워시
    c.fillStyle = 'rgba(255, 214, 206, 0.20)';
    c.fillRect(0, 0, W, H);

    const ratio = warmth / targetWarmth;
    // 온기 글로우
    const glow = c.createRadialGradient(180, 190, 18, 180, 190, 140 + ratio * 20);
    glow.addColorStop(0, `rgba(255, 176, 150, ${0.10 + ratio * 0.34})`);
    glow.addColorStop(1, 'rgba(255, 176, 150, 0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);

    // 손길 물결
    if (ripple) {
      const t = 1 - ripple.life / 0.45;
      c.save();
      c.globalAlpha = (1 - t) * 0.7;
      c.strokeStyle = '#f29b8f';
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(ripple.x, ripple.y, 10 + t * 28, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // 아기 고양이 — 쓰다듬을 때마다 살짝 흔들
    c.save();
    fx.applyShake(c);
    const wob = Math.sin(now * 0.02) * wiggle * 0.05;
    const scale = 1 + wiggle * 0.045 + ratio * 0.03;
    c.translate(180, 256);
    c.rotate(wob);
    c.scale(scale, scale);
    drawMainCat(c, sprite, 0, 0, 126, now, {
      eyesClosed,
      bouncePhase: now * 0.006,
      bounceAmp: 1.5 + wiggle * 2.5,
      closedLabel: false,
    });
    c.restore();

    // 골골송 음표/하트 표시 (온기에 비례)
    const noteCount = Math.floor(ratio * 5);
    c.save();
    c.font = '700 17px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < noteCount; i += 1) {
      const ang = (i / 5) * Math.PI * 2 + now * 0.0008;
      c.globalAlpha = 0.5 + 0.35 * Math.sin(now * 0.004 + i);
      c.fillStyle = i % 2 ? '#e9968f' : '#d98a5f';
      c.fillText(i % 2 ? '♪' : '♡', 180 + Math.cos(ang) * (104 + i * 3), 150 + Math.sin(ang) * 46);
    }
    c.restore();

    fx.renderFx(c, W, H);

    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    unmount() {
      finished = true;
      window.clearTimeout(timer);
      window.clearTimeout(doneTimer);
      cancelAnimationFrame(rafId);
      stopSprite();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    },
  };
}

/* =========================================================================
 * 3) 😴 자기 — 일정한 박자로 토닥토닥 낮잠 재우기 미니게임
 * ========================================================================= */

export function mountBabySleepMinigame(container, ctx = {}) {
  const eyesClosed = Boolean(ctx.eyesClosed ?? Number(ctx.week ?? 1) <= 1);
  const breedKey = ctx.breed || ctx.sprite || 'cheese';
  const maxPats = 6;
  const idealIntervalMs = 780;
  const base = createBase(
    container,
    'baby_sleep',
    '약 0.78초 간격의 포근한 박자로 포대기를 토닥여 주세요.'
  );
  const { root, sub, canvas, c, status } = base;
  root.dataset.pats = '0';
  root.dataset.goodPats = '0';
  root.dataset.sleepPhase = '0';

  const sprite = { img: null };
  const stopSprite = attachSprite(root, breedKey, eyesClosed ? 'happy' : 'sleepy', sprite);

  const actionBtn = document.createElement('button');
  actionBtn.type = 'button';
  actionBtn.className = 'sc-mg-pat-btn v321-mg-action';
  actionBtn.dataset.mgAction = 'sleep';
  actionBtn.textContent = '🛏️ 토닥토닥';
  root.appendChild(actionBtn);

  const fx = createFxController();
  let rafId = 0;
  let finished = false;
  let doneTimer = 0;
  let pats = 0;
  let goodPats = 0;
  let lastPatTime = 0;
  let last = performance.now();
  let beatStart = performance.now();
  let lastBeatIndex = -1;
  let patBounce = 0;
  let zzzTimer = 0;

  // 별 배치 (한 번만 고정)
  const stars = Array.from({ length: 22 }, (_, i) => {
    const r = (i * 9301 + 49297) % 233280;
    const r2 = (i * 49297 + 233) % 233280;
    return { x: 14 + (r / 233280) * (W - 28), y: 12 + (r2 / 233280) * 114, s: 1.6 + ((i * 7) % 5) * 0.45, ph: i * 1.7 };
  });

  function updateStatus() {
    status.textContent = `토닥임 ${pats} / ${maxPats} · 리듬 성공 ${goodPats}회`;
    root.dataset.pats = String(pats);
    root.dataset.goodPats = String(goodPats);
  }
  updateStatus();

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    const { grade, label } = gradeFromRatio(goodPats / maxPats);
    const careWeight = BABY_CARE_GRADE_WEIGHTS[grade];
    sub.textContent = `${label} 새근새근 깊은 낮잠에 빠져들었어요.`;
    status.textContent = `${label} 새근새근 🌙`;
    root.dataset.grade = grade;
    root.dataset.finished = '1';
    actionBtn.disabled = true;
    actionBtn.style.opacity = '0.55';
    fx.spawnBurst(180, 180, 'star', 14);
    sayVoice(ctx, 'purr');
    doneTimer = window.setTimeout(() => {
      if (typeof ctx.done === 'function') {
        ctx.done({ minigameId: 'baby_sleep', careKey: 'sleep', grade, score: goodPats, maxScore: maxPats, careWeight });
      }
    }, 420);
  }

  function onPat() {
    if (finished) return;
    const now = performance.now();
    pats += 1;
    patBounce = 1;
    sayVoice(ctx, 'purr', 200);
    softTone(ctx, 330, 0.1, 0.04);
    if (pats === 1) {
      goodPats += 1;
      sub.textContent = '좋아요, 이 박자 그대로 토닥여 주세요.';
    } else {
      const diff = Math.abs(now - lastPatTime - idealIntervalMs);
      if (diff <= 430) {
        goodPats += 1;
        sub.textContent = pickOne(['포근한 박자예요. 눈꺼풀이 스르르 감깁니다.', '토닥… 토닥… 꿈나라로 한 걸음!', '새근새근, 숨이 편안해져요.']);
        fx.spawnBurst(180, 170, 'star', 5);
        fx.spawnFloatingText(180, 150, '토닥♥', '#c98a4a', 16);
      } else {
        sub.textContent = '조금 빨랐거나 느렸어요. 반짝이는 달빛 고리에 맞춰 보세요.';
        fx.spawnFloatingText(180, 150, '살짝 어긋났어요', '#9a8ab0', 13);
      }
    }
    lastPatTime = now;
    updateStatus();
    if (pats >= maxPats) finish();
  }

  actionBtn.addEventListener('click', onPat);
  canvas.addEventListener('pointerdown', (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    onPat();
  });

  function frame(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    patBounce = Math.max(0, patBounce - dt * 3.2);

    const elapsed = now - beatStart;
    const beatIndex = Math.floor(elapsed / idealIntervalMs);
    const phase = (elapsed % idealIntervalMs) / idealIntervalMs;
    root.dataset.sleepPhase = phase.toFixed(3);
    if (beatIndex !== lastBeatIndex) {
      lastBeatIndex = beatIndex;
      softTone(ctx, 440, 0.05, 0.025);
    }
    zzzTimer += dt;
    if (zzzTimer > 1.1) {
      zzzTimer = 0;
      fx.spawnFloatingText(250 + Math.random() * 30, 120, 'Zzz', '#f4e2b8', 15);
    }
    fx.updateFx(dt);

    // 밤하늘 한지 (수채화 남색 + 달빛)
    drawHanjiBackdrop(c, W, H, 'night');
    c.fillStyle = 'rgba(58, 66, 110, 0.22)';
    c.fillRect(0, 0, W, H);

    // 별
    c.save();
    for (const s of stars) {
      const tw = 0.45 + 0.4 * Math.sin(now * 0.003 + s.ph);
      c.globalAlpha = tw;
      c.fillStyle = '#fff3c9';
      drawStarShape(c, s.x, s.y, s.s);
      c.fill();
    }
    c.restore();

    // 초승달
    c.save();
    c.fillStyle = 'rgba(255, 243, 201, 0.95)';
    c.beginPath();
    c.arc(292, 58, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#273556';
    c.beginPath();
    c.arc(282, 50, 23, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 달빛 고리 — 박자에 맞춰 크게 반짝 (phase 0 에서 가장 큼)
    const pulse = 1 - phase;
    const ringR = 66 + pulse * 10;
    c.save();
    c.strokeStyle = `rgba(255, 231, 168, ${0.28 + pulse * 0.45})`;
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(180, 188, ringR, 0, Math.PI * 2);
    c.stroke();
    // 퍼져나가는 물결 고리
    c.strokeStyle = `rgba(255, 231, 168, ${(1 - phase) * 0.28})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(180, 188, 42 + phase * 52, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    // 포대기(스와들) 둥근 이불
    c.fillStyle = 'rgba(214, 196, 236, 0.72)';
    c.beginPath();
    c.ellipse(180, 252, 104, 34, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(238, 226, 250, 0.82)';
    c.beginPath();
    c.ellipse(180, 247, 82, 24, 0, 0, Math.PI * 2);
    c.fill();

    // 아기 고양이 (토닥이면 살짝 꿀렁)
    c.save();
    fx.applyShake(c);
    const bScale = 1 + patBounce * 0.055;
    c.translate(180, 254);
    c.scale(bScale, bScale);
    drawMainCat(c, sprite, 0, 0, 118, now, {
      eyesClosed,
      bouncePhase: now * 0.0045,
      bounceAmp: 1 + patBounce * 3,
      closedLabel: false,
    });
    c.restore();

    // 손길 표시 — 아기 옆 토닥이는 작은 손 아이콘
    if (patBounce > 0.05) {
      c.save();
      c.globalAlpha = patBounce;
      c.font = '26px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('🤚', 266, 212 - patBounce * 8);
      c.restore();
    }

    fx.renderFx(c, W, H);

    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    unmount() {
      finished = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      stopSprite();
      actionBtn.removeEventListener('click', onPat);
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
  if (id === 'baby_touch' || id === 'touch' || id === 'pet') return mountBabyTouchMinigame(container, ctx);
  if (id === 'baby_sleep' || id === 'sleep' || id === 'nap') return mountBabySleepMinigame(container, ctx);
  if (id === 'sibling_play' || id === 'play_siblings' || id === 'sibling' || id === 'play') return mountSiblingPlayMinigame(container, ctx);
  return mountBabyTouchMinigame(container, ctx);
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
