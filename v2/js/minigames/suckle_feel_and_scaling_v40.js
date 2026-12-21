/**
 * 〈길냥이 메이커〉 v4.0 — 양손 꾹꾹이 손맛 복원 + 주차별 난이도 실연동
 * 파일명: suckle_feel_and_scaling_v40.js (cat-maker/v2_rebuild/ 규격)
 *
 * 포함 내용:
 * 1) mountBabySuckleTouchMinigame / mountBabyTouchMinigame:
 *    - 화면 하단 `왼발` / `오른발` 양손 엄지 패드 (멀티/교대 터치, touch-action: none, setPointerCapture)
 *    - 교대 탭 콤보, 내 고양이 수채화 이미지 스쿼시&틸트 물리 스프링(tilt/squash)
 *    - 핑크 발바닥 도장 · 우유 방울 · 확산 링 · 진동 · WebAudio 효과음
 *    - root.dataset(warmth/finished/grade), BABY_CARE_GRADE_WEIGHTS, ctx.done 규격 유지
 * 2) difficulty_scaling.js 실연동 헬퍼/래퍼:
 *    - DIFFICULTY_TIERS_V40 (speedMultiplier: 1.0→1.2→1.45→1.75, trapMultiplier: 0.8→1.0→1.25→1.5)
 *    - resolveDifficultyScaling, scaleSpeed, scaleInterval, scaleTrapCount, wrapMinigameWithDifficultyScaling
 */

// v4.0 통합 — 실제 difficulty_scaling.js 의 DIFFICULTY_TIERS 객체({weekRange})를 우선 조회한다
import { DIFFICULTY_TIERS } from '../data/difficulty_scaling.js';

// =========================================================
// A. 주차별 난이도(speedMultiplier / trapMultiplier) 실연동
// =========================================================
export const DIFFICULTY_TIERS_V40 = [
  { tier: 1, minWeek: 1, maxWeek: 12, speedMultiplier: 1.0, trapMultiplier: 0.8, label: '입문' },
  { tier: 2, minWeek: 13, maxWeek: 25, speedMultiplier: 1.2, trapMultiplier: 1.0, label: '보통' },
  { tier: 3, minWeek: 26, maxWeek: 39, speedMultiplier: 1.45, trapMultiplier: 1.25, label: '숙련' },
  { tier: 4, minWeek: 40, maxWeek: 52, speedMultiplier: 1.75, trapMultiplier: 1.5, label: '마스터' }
];

/** difficulty_scaling.js 의 { 1:{weekRange:[1,11],...} } 객체 → v40 티어 배열(주차 구간 1~11·12~23·24~35·36~52) */
function tierListFromScalingModule() {
  if (DIFFICULTY_TIERS && !Array.isArray(DIFFICULTY_TIERS) && typeof DIFFICULTY_TIERS === 'object') {
    const list = Object.values(DIFFICULTY_TIERS)
      .filter((t) => t && Array.isArray(t.weekRange))
      .map((t) => ({
        tier: t.difficulty,
        difficulty: t.difficulty,
        minWeek: t.weekRange[0],
        maxWeek: t.weekRange[1],
        speedMultiplier: Number(t.speedMultiplier) || 1.0,
        trapMultiplier: Number(t.trapMultiplier) || 1.0,
        rewardMultiplier: t.rewardMultiplier,
        label: t.label || ''
      }))
      .sort((a, b) => a.minWeek - b.minWeek);
    if (list.length) return list;
  }
  return DIFFICULTY_TIERS_V40;
}

export function resolveDifficultyScaling(ctxOrWeek = {}) {
  const tiers = tierListFromScalingModule();

  if (typeof ctxOrWeek === 'number') {
    const week = Math.max(1, ctxOrWeek);
    return tiers.find((t) => week >= t.minWeek && week <= t.maxWeek) || tiers[tiers.length - 1];
  }

  if (ctxOrWeek.difficulty && typeof ctxOrWeek.difficulty === 'object') {
    const d = ctxOrWeek.difficulty;
    return {
      tier: d.tier || d.difficulty || 1,
      speedMultiplier: Number(d.speedMultiplier) || 1.0,
      trapMultiplier: Number(d.trapMultiplier) || 1.0,
      label: d.label || ''
    };
  }

  if (typeof ctxOrWeek.difficulty === 'number') {
    return tiers[Math.max(0, Math.min(tiers.length - 1, ctxOrWeek.difficulty - 1))];
  }

  const week = Math.max(1, Number(ctxOrWeek.week) || 1);
  return tiers.find((t) => week >= t.minWeek && week <= t.maxWeek) || tiers[tiers.length - 1];
}

export const scaleSpeed = (baseSpeed, scaling) =>
  baseSpeed * (resolveDifficultyScaling(scaling).speedMultiplier || 1.0);

export const scaleInterval = (baseIntervalMs, scaling, minMs = 220) =>
  Math.max(minMs, Math.round(baseIntervalMs / (resolveDifficultyScaling(scaling).speedMultiplier || 1.0)));

export const scaleTrapCount = (baseCount, scaling) =>
  Math.max(0, Math.round(baseCount * (resolveDifficultyScaling(scaling).trapMultiplier || 1.0)));

export const scaleTrapChance = (baseChance, scaling, maxChance = 0.85) =>
  Math.min(maxChance, Math.max(0, baseChance * (resolveDifficultyScaling(scaling).trapMultiplier || 1.0)));

/**
 * 5주차 이후 legacy/minigames/* 래퍼:
 * - ctx에 speedMultiplier / trapMultiplier / scaling 주입
 * - 옵션으로 timeScaleRaf가 true면 해당 컨테이너 내 애니메이션 프레임 dt에 speedMultiplier 가속 반영
 */
export function wrapMinigameWithDifficultyScaling(mountFn, options = {}) {
  return function mountedScaledMinigame(container, ctx = {}) {
    const scaling = resolveDifficultyScaling(ctx);
    const enrichedCtx = {
      ...ctx,
      scaling,
      speedMultiplier: scaling.speedMultiplier,
      trapMultiplier: scaling.trapMultiplier,
      scaleSpeed: (v) => scaleSpeed(v, scaling),
      scaleInterval: (v, minMs) => scaleInterval(v, scaling, minMs),
      scaleTrapCount: (v) => scaleTrapCount(v, scaling),
      scaleTrapChance: (v, maxC) => scaleTrapChance(v, scaling, maxC)
    };

    if (!options.timeScaleRaf || typeof window === 'undefined') {
      return mountFn(container, enrichedCtx);
    }

    const origRaf = window.requestAnimationFrame.bind(window);
    let active = true;
    window.requestAnimationFrame = (cb) =>
      origRaf((ts) => {
        if (!active) return cb(ts);
        const scaledTs = ts * scaling.speedMultiplier;
        cb(scaledTs);
      });

    let cleanup;
    try {
      cleanup = mountFn(container, enrichedCtx);
    } finally {
      window.requestAnimationFrame = origRaf;
    }

    return () => {
      active = false;
      if (typeof cleanup === 'function') cleanup();
    };
  };
}

// =========================================================
// B. 예전 suckle.js 양손 꾹꾹이 손맛 복원 (v2_rebuild 규격)
// =========================================================
export function mountBabySuckleTouchMinigame(container, ctx = {}) {
  const FALLBACK_GRADE_WEIGHTS = { great: 1.35, good: 1.0, miss: 0.7, fail: 0.7 };
  const gradeWeights =
    typeof BABY_CARE_GRADE_WEIGHTS !== 'undefined' && BABY_CARE_GRADE_WEIGHTS
      ? BABY_CARE_GRADE_WEIGHTS
      : FALLBACK_GRADE_WEIGHTS;

  const WIDTH = 360;
  const HEIGHT = 330;
  const TIME_LIMIT_MS = 13500;
  const MAX_SCORE = 1000;

  let warmth = 0;
  let combo = 0;
  let maxCombo = 0;
  let score = 0;
  let lastSide = null; // 'left' | 'right'
  let elapsedMs = 0;
  let finished = false;
  let destroyed = false;

  // 스쿼시 & 틸트 물리 스프링 상태
  let tilt = 0;
  let tiltVel = 0;
  let squash = 0;
  let squashVel = 0;

  let rafId = null;
  let finishTimer = null;
  let lastFrame = performance.now();

  const stamps = []; // 핑크 발바닥 도장
  const drops = [];  // 우유 방울
  const rings = [];  // 확산 링

  // 내 고양이 수채화 이미지 로드
  const catImgUrl = ctx.catImageUrl || ctx.catSpriteUrl || '';
  const catImg = catImgUrl ? new Image() : null;
  let catImgLoaded = false;
  if (catImg) {
    catImg.onload = () => { catImgLoaded = true; };
    catImg.src = catImgUrl;
  }

  let audioCtx = null;
  const playSuckleSfx = (isAlt) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = 'sine';
      const base = isAlt ? 460 + Math.min(combo, 14) * 16 : 360;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.065);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.095);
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
  // v4.0 통합 — 기존 아기 미니게임 마운트 규격(sc-baby-mg · data-baby-mg) 유지
  root.className = 'baby-suckle-touch-root v321-mg-root sc-baby-mg sc-baby-baby_touch';
  root.dataset.babyMg = 'baby_touch';
  root.dataset.minigame = 'baby_touch';
  root.dataset.v40Suckle = '1';
  root.style.cssText = [
    'position:relative', 'width:100%', 'max-width:380px', 'margin:0 auto',
    'display:flex', 'flex-direction:column', 'align-items:center', 'gap:8px',
    'user-select:none', '-webkit-user-select:none', 'touch-action:none'
  ].join(';');
  root.dataset.warmth = '0';
  root.dataset.finished = 'false';
  root.dataset.grade = '';

  const hud = document.createElement('div');
  hud.style.cssText = [
    'width:100%', 'display:flex', 'justify-content:space-between', 'align-items:center',
    'padding:7px 12px', 'border-radius:12px', 'background:rgba(255,248,236,0.95)',
    'border:1px solid #eadbc4', 'font-size:13px', 'font-weight:800', 'color:#5c4532',
    'box-sizing:border-box'
  ].join(';');
  const warmthLabel = document.createElement('span');
  const comboLabel = document.createElement('span');
  const timeLabel = document.createElement('span');
  hud.append(warmthLabel, comboLabel, timeLabel);

  const barWrap = document.createElement('div');
  barWrap.style.cssText = 'width:100%;height:11px;border-radius:999px;background:#efe2ce;overflow:hidden;border:1px solid #e1ceb1;';
  const barFill = document.createElement('div');
  barFill.style.cssText = 'width:0%;height:100%;border-radius:999px;background:linear-gradient(90deg,#ffb37a,#ff6f87);transition:width 0.06s linear;';
  barWrap.appendChild(barFill);

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = WIDTH * dpr;
  canvas.height = HEIGHT * dpr;
  canvas.style.cssText = [
    'width:100%', `max-width:${WIDTH}px`, 'height:auto', 'aspect-ratio:360 / 330',
    'border-radius:18px', 'background:linear-gradient(180deg,#fffaf2 0%,#faeede 100%)',
    'border:2px solid #e6d4b8', 'touch-action:none', '-webkit-touch-callout:none'
  ].join(';');
  const ctx2d = canvas.getContext('2d');
  ctx2d.scale(dpr, dpr);

  // 하단 양손 왼발 / 오른발 엄지 패드
  const padRow = document.createElement('div');
  padRow.style.cssText = 'width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px;touch-action:none;';

  const createPawPad = (side, labelText) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = labelText;
    btn.style.cssText = [
      'height:64px', 'border-radius:16px', 'border:2px solid #e4b6bd',
      'background:linear-gradient(180deg,#fff5f7 0%,#ffdce3 100%)',
      'color:#7c3d4b', 'font-size:16px', 'font-weight:900',
      'box-shadow:0 4px 0 #e0a6b0', 'cursor:pointer',
      'touch-action:none', 'user-select:none', '-webkit-user-select:none'
    ].join(';');

    const pressVisual = (down) => {
      btn.style.transform = down ? 'translateY(3px) scale(0.97)' : '';
      btn.style.boxShadow = down ? '0 1px 0 #e0a6b0' : '0 4px 0 #e0a6b0';
    };

    btn.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      try { btn.setPointerCapture?.(e.pointerId); } catch (_) {}
      pressVisual(true);
      handlePawTap(side);
    });
    const release = (e) => {
      pressVisual(false);
      try {
        if (btn.hasPointerCapture?.(e.pointerId)) btn.releasePointerCapture(e.pointerId);
      } catch (_) {}
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    return btn;
  };

  const leftPad = createPawPad('left', '🐾 왼발 꾹');
  const rightPad = createPawPad('right', '🐾 오른발 꾹');
  padRow.append(leftPad, rightPad);

  root.append(hud, barWrap, canvas, padRow);
  container.appendChild(root);

  const updateHud = () => {
    const pct = Math.max(0, Math.min(100, Math.round(warmth)));
    const remainSec = Math.max(0, Math.ceil((TIME_LIMIT_MS - elapsedMs) / 1000));
    warmthLabel.textContent = `🍼 온기 ${pct}%`;
    comboLabel.textContent = combo > 1 ? `교대 COMBO x${combo}` : '왼발·오른발 번갈아 꾹!';
    comboLabel.style.color = combo >= 4 ? '#e0583c' : '#7a5c43';
    timeLabel.textContent = `${remainSec}초`;
    barFill.style.width = `${pct}%`;
    root.dataset.warmth = String(pct);
    root.dataset.finished = String(finished);
  };

  const spawnEffects = (side, isAlt) => {
    const cx = side === 'left' ? WIDTH * 0.36 : WIDTH * 0.64;
    const cy = HEIGHT * 0.56 + (Math.random() - 0.5) * 20;

    // 핑크 발바닥 도장
    stamps.push({ x: cx, y: cy, angle: side === 'left' ? -0.25 : 0.25, life: 1 });
    // 확산 링
    rings.push({ x: cx, y: cy, r: 10, life: 1, color: isAlt ? '#ff6f87' : '#f4a261' });
    // 우유 방울
    const dropCount = isAlt ? 5 : 2;
    for (let i = 0; i < dropCount; i++) {
      drops.push({
        x: cx + (Math.random() - 0.5) * 18,
        y: cy - 8,
        vx: (Math.random() - 0.5) * 2.8,
        vy: -2.0 - Math.random() * 2.2,
        r: 3 + Math.random() * 2.5,
        life: 1
      });
    }
  };

  function handlePawTap(side) {
    if (finished || destroyed) return;
    const isAlt = lastSide !== null && lastSide !== side;
    if (isAlt || lastSide === null) {
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
    } else {
      combo = 1; // 같은 발 연타 시 교대 콤보 초기화
    }
    lastSide = side;

    // 물리 스프링 임펄스 (틸트 + 스쿼시)
    tiltVel += side === 'left' ? -2.8 : 2.8;
    squashVel += 0.32;

    const gain = isAlt ? Math.min(4.6, 2.8 + combo * 0.12) : 1.4;
    warmth = Math.min(100, warmth + gain);
    score = Math.min(MAX_SCORE, Math.round(score + (isAlt ? 24 + Math.min(combo, 12) * 2 : 10)));

    spawnEffects(side, isAlt);
    playSuckleSfx(isAlt);
    vibrateSafe(isAlt ? 14 : 8);
    updateHud();

    if (warmth >= 100) finishGame(true);
  }

  function finishGame(isFull) {
    if (finished || destroyed) return;
    finished = true;
    const pct = Math.max(0, Math.min(100, Math.round(warmth)));
    const grade = isFull || pct >= 85 ? 'great' : pct >= 50 ? 'good' : 'miss';
    const careWeight =
      gradeWeights[grade] ??
      (grade === 'miss' ? gradeWeights.fail : undefined) ??
      FALLBACK_GRADE_WEIGHTS[grade] ??
      1;

    root.dataset.warmth = String(pct);
    root.dataset.finished = 'true';
    root.dataset.grade = grade;
    updateHud();

    finishTimer = window.setTimeout(() => {
      if (destroyed) return;
      ctx.done?.({
        minigameId: 'baby_touch',
        careKey: 'touch',
        grade,
        score: Math.min(MAX_SCORE, Math.max(score, pct * 8)),
        maxScore: MAX_SCORE,
        careWeight
      });
    }, 650);
  }

  const drawPawStamp = (s) => {
    ctx2d.save();
    ctx2d.translate(s.x, s.y);
    ctx2d.rotate(s.angle);
    ctx2d.globalAlpha = Math.max(0, s.life * 0.85);
    ctx2d.fillStyle = '#ff8da1';
    ctx2d.beginPath();
    ctx2d.ellipse(0, 4, 10, 8, 0, 0, Math.PI * 2);
    ctx2d.fill();
    [[-9, -6], [-3, -10], [4, -10], [10, -6]].forEach(([tx, ty]) => {
      ctx2d.beginPath();
      ctx2d.arc(tx, ty, 3.6, 0, Math.PI * 2);
      ctx2d.fill();
    });
    ctx2d.restore();
  };

  const render = (now) => {
    if (destroyed) return;
    const dt = Math.min(48, now - lastFrame);
    lastFrame = now;

    if (!finished) {
      elapsedMs += dt;
      if (elapsedMs >= TIME_LIMIT_MS) {
        updateHud();
        finishGame(warmth >= 100);
      } else {
        updateHud();
      }
    }

    // 스프링 물리 적분
    tiltVel += (-0.18 * tilt) - (0.22 * tiltVel);
    tilt += tiltVel;
    squashVel += (-0.22 * squash) - (0.24 * squashVel);
    squash += squashVel;

    const scaleX = 1 + Math.max(-0.22, Math.min(0.28, squash * 0.42));
    const scaleY = 1 - Math.max(-0.2, Math.min(0.24, squash * 0.36));
    // v4.0 QA — 스쿼시&틸트 물리 · 수채화 이미지 로드 상태를 dataset 으로 노출
    root.dataset.tilt = tilt.toFixed(2);
    root.dataset.squash = squash.toFixed(2);
    root.dataset.catLoaded = String(catImgLoaded);

    ctx2d.clearRect(0, 0, WIDTH, HEIGHT);

    // 한지 수채화 배경 원
    ctx2d.fillStyle = 'rgba(255, 224, 184, 0.34)';
    ctx2d.beginPath();
    ctx2d.arc(WIDTH * 0.5, HEIGHT * 0.5, 118, 0, Math.PI * 2);
    ctx2d.fill();

    // 고양이 렌더링 (실제 수채화 이미지 우선, 없으면 폴백)
    ctx2d.save();
    ctx2d.translate(WIDTH * 0.5, HEIGHT * 0.52);
    ctx2d.rotate((tilt * Math.PI) / 180);
    ctx2d.scale(scaleX, scaleY);
    if (catImgLoaded && catImg) {
      ctx2d.drawImage(catImg, -92, -92, 184, 184);
    } else {
      ctx2d.fillStyle = '#f6d7a7';
      ctx2d.strokeStyle = '#7c5c42';
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      ctx2d.ellipse(0, 12, 68, 56, 0, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();
      ctx2d.fillStyle = '#fff5e4';
      ctx2d.beginPath();
      ctx2d.ellipse(0, 16, 40, 34, 0, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.font = '700 18px sans-serif';
      ctx2d.fillStyle = '#5c402c';
      ctx2d.textAlign = 'center';
      ctx2d.fillText('^ ᴥ ^', 0, -4);
    }
    ctx2d.restore();

    // 확산 링
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 2.2;
      r.life -= 0.055;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      ctx2d.save();
      ctx2d.globalAlpha = r.life * 0.7;
      ctx2d.strokeStyle = r.color;
      ctx2d.lineWidth = 2.5;
      ctx2d.beginPath();
      ctx2d.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx2d.stroke();
      ctx2d.restore();
    }

    // 발바닥 도장
    for (let i = stamps.length - 1; i >= 0; i--) {
      stamps[i].life -= 0.028;
      if (stamps[i].life <= 0) { stamps.splice(i, 1); continue; }
      drawPawStamp(stamps[i]);
    }

    // 우유 방울
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.14;
      d.life -= 0.032;
      if (d.life <= 0) { drops.splice(i, 1); continue; }
      ctx2d.save();
      ctx2d.globalAlpha = d.life;
      ctx2d.fillStyle = '#ffffff';
      ctx2d.strokeStyle = '#e5d5bc';
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx2d.fill();
      ctx2d.stroke();
      ctx2d.restore();
    }

    rafId = requestAnimationFrame(render);
  };

  updateHud();
  rafId = requestAnimationFrame(render);

  return function unmount() {
    destroyed = true;
    if (rafId != null) cancelAnimationFrame(rafId);
    if (finishTimer != null) clearTimeout(finishTimer);
    if (audioCtx && typeof audioCtx.close === 'function') {
      audioCtx.close().catch(() => {});
    }
  };
}

export const mountBabyTouchMinigame = mountBabySuckleTouchMinigame;
