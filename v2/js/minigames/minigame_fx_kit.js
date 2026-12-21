/**
 * 〈길냥이 메이커 2.0〉 미니게임 공통 비주얼·손맛 유틸리티 (minigame_fx_kit.js)
 * - 외부 라이브러리 없는 바닐라 Canvas / DOM ES Module
 */

// ============================================================================
// 1. 수채화 한지 배경 & 비네트 렌더러
// ============================================================================

const HANJI_THEMES = {
  warm: {
    top: "#fdf6e9",
    mid: "#f5e4c8",
    bottom: "#e8cca3",
    blobA: "rgba(255, 200, 145, 0.28)",
    blobB: "rgba(240, 170, 130, 0.22)",
    ray: "rgba(255, 250, 232, 0.34)",
    vignette: "rgba(110, 72, 38, 0.24)"
  },
  night: {
    top: "#1b243b",
    mid: "#273556",
    bottom: "#151c2e",
    blobA: "rgba(120, 155, 235, 0.20)",
    blobB: "rgba(175, 135, 220, 0.16)",
    ray: "rgba(220, 235, 255, 0.14)",
    vignette: "rgba(6, 10, 22, 0.50)"
  },
  forest: {
    top: "#eef6e6",
    mid: "#d3e6c3",
    bottom: "#accb96",
    blobA: "rgba(165, 210, 130, 0.28)",
    blobB: "rgba(125, 175, 110, 0.22)",
    ray: "rgba(255, 255, 230, 0.30)",
    vignette: "rgba(38, 64, 30, 0.28)"
  },
  sea: {
    top: "#eaf7fb",
    mid: "#c5e7f2",
    bottom: "#95cde0",
    blobA: "rgba(145, 215, 235, 0.30)",
    blobB: "rgba(255, 228, 185, 0.22)",
    ray: "rgba(255, 255, 255, 0.32)",
    vignette: "rgba(24, 68, 92, 0.26)"
  },
  alley: {
    top: "#f3ece4",
    mid: "#dfd2c5",
    bottom: "#c2b0a0",
    blobA: "rgba(218, 178, 142, 0.24)",
    blobB: "rgba(155, 142, 136, 0.20)",
    ray: "rgba(255, 236, 204, 0.26)",
    vignette: "rgba(54, 42, 36, 0.34)"
  }
};

let hanjiPatternCanvas = null;

function getHanjiGrainCanvas() {
  if (hanjiPatternCanvas) return hanjiPatternCanvas;
  if (typeof document === "undefined") return null;

  const tile = document.createElement("canvas");
  tile.width = 160;
  tile.height = 160;
  const tctx = tile.getContext("2d");

  // 미세한 한지 종이 알갱이
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * 160;
    const y = rand() * 160;
    const r = 0.6 + rand() * 1.4;
    tctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(90,70,50,0.045)";
    tctx.beginPath();
    tctx.arc(x, y, r, 0, Math.PI * 2);
    tctx.fill();
  }

  // 한지 섬유 결 (짧은 곡선)
  tctx.lineWidth = 0.8;
  for (let i = 0; i < 64; i++) {
    const x = rand() * 160;
    const y = rand() * 160;
    const len = 8 + rand() * 16;
    const ang = rand() * Math.PI * 2;
    tctx.strokeStyle = rand() > 0.45 ? "rgba(255,255,255,0.11)" : "rgba(110,88,65,0.05)";
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.quadraticCurveTo(
      x + Math.cos(ang + 0.4) * len * 0.5,
      y + Math.sin(ang + 0.4) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    tctx.stroke();
  }

  hanjiPatternCanvas = tile;
  return tile;
}

/**
 * 수채화 한지 배경 & 빛줄기 & 비네트 렌더
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w
 * @param {number} h
 * @param {'warm'|'night'|'forest'|'sea'|'alley'} [theme='warm']
 */
export function drawHanjiBackdrop(ctx, w, h, theme = "warm") {
  const pal = HANJI_THEMES[theme] || HANJI_THEMES.warm;

  ctx.save();

  // 1) 수채화 베이스 그라데이션
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(1, pal.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 2) 수채화 번짐 얼룩 (soft radial blobs)
  const blob1 = ctx.createRadialGradient(w * 0.22, h * 0.25, 10, w * 0.22, h * 0.25, w * 0.55);
  blob1.addColorStop(0, pal.blobA);
  blob1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = blob1;
  ctx.fillRect(0, 0, w, h);

  const blob2 = ctx.createRadialGradient(w * 0.8, h * 0.72, 10, w * 0.8, h * 0.72, w * 0.6);
  blob2.addColorStop(0, pal.blobB);
  blob2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = blob2;
  ctx.fillRect(0, 0, w, h);

  // 3) 사선 빛줄기
  ctx.fillStyle = pal.ray;
  for (let i = 0; i < 3; i++) {
    const sx = w * (0.12 + i * 0.28);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + w * 0.14, 0);
    ctx.lineTo(sx + w * 0.34, h);
    ctx.lineTo(sx + w * 0.14, h);
    ctx.closePath();
    ctx.fill();
  }

  // 4) 한지 종이 결 패턴 오버레이
  const grain = getHanjiGrainCanvas();
  if (grain) {
    const pattern = ctx.createPattern(grain, "repeat");
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // 5) 가장자리 비네트
  const rad = Math.hypot(w, h) * 0.55;
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, rad * 0.45, w * 0.5, h * 0.5, rad);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, pal.vignette);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

// ============================================================================
// 2 & 3. 플로팅 텍스트, 파티클, 화면 흔들림, 히트스톱 플래시 컨트롤러
// ============================================================================

const PARTICLE_DEFAULT_COLORS = {
  spark: ["#ffd54f", "#ffab40", "#fff59d"],
  heart: ["#ff6b8b", "#ff9ebb", "#ff477e"],
  star: ["#ffe066", "#ffd166", "#ffffff"],
  slash: ["#ffffff", "#bfe9ff", "#ffe599"],
  dust: ["#d7ccc8", "#bcaaa4", "#efebe9"]
};

function drawStarPath(ctx, r, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const ang = (Math.PI * i) / points - Math.PI / 2;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawHeartPath(ctx, size) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.7);
  ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.8, -s * 1.3, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.8, -s * 1.3, s * 1.4, -s * 0.2, 0, s * 0.7);
  ctx.closePath();
}

export function createFxController() {
  const floaters = [];
  const particles = [];

  let shakeIntensity = 0;
  let shakeDuration = 0;
  let shakeRemaining = 0;
  let shakeOffsetX = 0;
  let shakeOffsetY = 0;

  let flashColor = "#ffffff";
  let flashAlpha = 0;
  let flashMaxAlpha = 0;
  let flashDuration = 0.14;
  let flashRemaining = 0;
  let hitstopRemaining = 0;

  function spawnFloatingText(x, y, text, color = "#ffffff", size = 18) {
    floaters.push({
      x,
      y,
      vy: -46,
      text: String(text),
      color,
      size: Number(size) || 18,
      life: 0.78,
      maxLife: 0.78
    });
  }

  function spawnBurst(x, y, type = "spark", count = 12) {
    const kind = PARTICLE_DEFAULT_COLORS[type] ? type : "spark";
    const palette = PARTICLE_DEFAULT_COLORS[kind];
    const total = Math.max(1, Math.min(60, Number(count) || 12));

    for (let i = 0; i < total; i++) {
      const ang = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.5;
      const color = palette[i % palette.length];

      if (kind === "slash") {
        particles.push({
          kind,
          x,
          y,
          vx: Math.cos(ang) * (90 + Math.random() * 140),
          vy: Math.sin(ang) * (90 + Math.random() * 140),
          rot: ang,
          vRot: 0,
          size: 10 + Math.random() * 12,
          gravity: 0,
          drag: 0.88,
          life: 0.26 + Math.random() * 0.12,
          maxLife: 0.38,
          color
        });
      } else if (kind === "heart") {
        particles.push({
          kind,
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 70,
          vy: -55 - Math.random() * 65,
          rot: (Math.random() - 0.5) * 0.5,
          vRot: (Math.random() - 0.5) * 2,
          size: 8 + Math.random() * 6,
          gravity: -15,
          drag: 0.96,
          life: 0.65 + Math.random() * 0.25,
          maxLife: 0.9,
          color
        });
      } else if (kind === "dust") {
        particles.push({
          kind,
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 85,
          vy: -20 - Math.random() * 45,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3,
          size: 6 + Math.random() * 8,
          gravity: 40,
          drag: 0.92,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color
        });
      } else {
        // spark / star
        const speed = 75 + Math.random() * 135;
        particles.push({
          kind,
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 25,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 8,
          size: kind === "star" ? 6 + Math.random() * 5 : 3 + Math.random() * 3.5,
          gravity: 210,
          drag: 0.94,
          life: 0.42 + Math.random() * 0.25,
          maxLife: 0.67,
          color
        });
      }
    }
  }

  function triggerShake(intensity = 6, durationMs = 200) {
    shakeIntensity = Math.max(shakeIntensity, Number(intensity) || 0);
    shakeDuration = Math.max(0.02, (Number(durationMs) || 200) / 1000);
    shakeRemaining = Math.max(shakeRemaining, shakeDuration);
  }

  function triggerFlash(color = "#ffffff", alpha = 0.45, hitstopMs = 45) {
    flashColor = color;
    flashMaxAlpha = Math.max(0, Math.min(1, Number(alpha) ?? 0.45));
    flashAlpha = flashMaxAlpha;
    flashDuration = 0.14;
    flashRemaining = flashDuration;
    if (hitstopMs > 0) {
      hitstopRemaining = Math.max(hitstopRemaining, hitstopMs / 1000);
    }
  }

  function updateFx(dt) {
    const step = Math.max(0, Math.min(0.05, Number(dt) || 0));

    if (hitstopRemaining > 0) {
      hitstopRemaining = Math.max(0, hitstopRemaining - step);
    }

    if (shakeRemaining > 0) {
      shakeRemaining = Math.max(0, shakeRemaining - step);
      const decay = shakeDuration > 0 ? shakeRemaining / shakeDuration : 0;
      const amp = shakeIntensity * decay;
      shakeOffsetX = (Math.random() * 2 - 1) * amp;
      shakeOffsetY = (Math.random() * 2 - 1) * amp;
      if (shakeRemaining === 0) {
        shakeIntensity = 0;
        shakeOffsetX = 0;
        shakeOffsetY = 0;
      }
    }

    if (flashRemaining > 0) {
      flashRemaining = Math.max(0, flashRemaining - step);
      flashAlpha = flashMaxAlpha * (flashRemaining / flashDuration);
    } else {
      flashAlpha = 0;
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= step;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, step * 60);
      p.vy = p.vy * Math.pow(p.drag, step * 60) + p.gravity * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.rot += p.vRot * step;
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= step;
      if (f.life <= 0) {
        floaters.splice(i, 1);
        continue;
      }
      f.y += f.vy * step;
      f.vy *= 0.96;
    }
  }

  function applyShake(ctx) {
    if (shakeOffsetX !== 0 || shakeOffsetY !== 0) {
      ctx.translate(shakeOffsetX, shakeOffsetY);
    }
  }

  function getShakeOffset() {
    return { x: shakeOffsetX, y: shakeOffsetY };
  }

  function isHitstopped() {
    return hitstopRemaining > 0;
  }

  function renderFx(ctx, w, h) {
    ctx.save();

    // 파티클 렌더
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.kind === "star") {
        drawStarPath(ctx, p.size);
        ctx.fill();
      } else if (p.kind === "heart") {
        drawHeartPath(ctx, p.size);
        ctx.fill();
      } else if (p.kind === "slash") {
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-p.size, 0);
        ctx.lineTo(p.size, 0);
        ctx.stroke();
      } else if (p.kind === "dust") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1.2 - alpha * 0.3), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // spark
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 플로팅 텍스트 렌더
    for (const f of floaters) {
      const t = 1 - f.life / f.maxLife;
      const alpha = f.life < 0.24 ? Math.max(0, f.life / 0.24) : 1;
      const scale = t < 0.16 ? 0.75 + (t / 0.16) * 0.35 : 1.0;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(f.x, f.y);
      ctx.scale(scale, scale);
      ctx.font = `800 ${f.size}px 'Pretendard','Apple SD Gothic Neo',sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(3, f.size * 0.22);
      ctx.strokeStyle = "rgba(28, 22, 18, 0.78)";
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    // 히트스톱 플래시 오버레이
    if (flashAlpha > 0.005 && w > 0 && h > 0) {
      ctx.save();
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
  }

  function resetFx() {
    floaters.length = 0;
    particles.length = 0;
    shakeIntensity = 0;
    shakeRemaining = 0;
    shakeOffsetX = 0;
    shakeOffsetY = 0;
    flashAlpha = 0;
    flashRemaining = 0;
    hitstopRemaining = 0;
  }

  return {
    spawnFloatingText,
    spawnBurst,
    triggerShake,
    triggerFlash,
    updateFx,
    renderFx,
    applyShake,
    getShakeOffset,
    isHitstopped,
    resetFx
  };
}

// 기본 싱글톤 인스턴스 및 Top-level Export
const defaultFx = createFxController();

export const spawnFloatingText = defaultFx.spawnFloatingText;
export const spawnBurst = defaultFx.spawnBurst;
export const triggerShake = defaultFx.triggerShake;
export const triggerFlash = defaultFx.triggerFlash;
export const updateFx = defaultFx.updateFx;
export const renderFx = defaultFx.renderFx;
export const applyShake = defaultFx.applyShake;
export const getShakeOffset = defaultFx.getShakeOffset;
export const isHitstopped = defaultFx.isHitstopped;
export const resetFx = defaultFx.resetFx;

// ============================================================================
// 4. 시작 3-2-1-GO! 카운트다운 오버레이
// ============================================================================

let countdownStyleInjected = false;

function ensureCountdownStyles() {
  if (countdownStyleInjected || typeof document === "undefined") return;
  countdownStyleInjected = true;
  const style = document.createElement("style");
  style.textContent = `
    @keyframes mgFxPopIn {
      0% { transform: scale(1.65); opacity: 0; }
      35% { transform: scale(0.94); opacity: 1; }
      75% { transform: scale(1.03); opacity: 1; }
      100% { transform: scale(0.92); opacity: 0.15; }
    }
  `;
  document.head.appendChild(style);
}

/**
 * DOM 오버레이로 3-2-1-GO! 연출 후 Promise 반환
 * @param {HTMLElement} container
 * @param {{ stepMs?: number, goMs?: number }} [opts]
 * @returns {Promise<void>}
 */
export function playCountdown(container, opts = {}) {
  if (!container || typeof document === "undefined") {
    return Promise.resolve();
  }

  ensureCountdownStyles();

  const stepMs = Number(opts.stepMs) || 650;
  const goMs = Number(opts.goMs) || 450;

  const computedPos = window.getComputedStyle(container).position;
  if (computedPos === "static") {
    container.style.position = "relative";
  }

  const overlay = document.createElement("div");
  overlay.style.cssText = [
    "position:absolute",
    "inset:0",
    "display:flex",
    "align-items:center",
    "justify-content:center",
    "background:rgba(24,20,16,0.38)",
    "backdrop-filter:blur(2px)",
    "border-radius:16px",
    "z-index:50",
    "pointer-events:auto",
    "touch-action:none",
    "user-select:none",
    "-webkit-user-select:none"
  ].join(";");

  const label = document.createElement("div");
  label.style.cssText = [
    "font-family:'Pretendard','Apple SD Gothic Neo',sans-serif",
    "font-weight:900",
    "font-size:64px",
    "letter-spacing:2px",
    "color:#fff8e7",
    "text-shadow:0 4px 18px rgba(0,0,0,0.45), 0 0 2px rgba(90,55,20,0.9)"
  ].join(";");

  overlay.appendChild(label);
  container.appendChild(overlay);

  const steps = [
    { text: "3", color: "#fff8e7", dur: stepMs },
    { text: "2", color: "#ffe082", dur: stepMs },
    { text: "1", color: "#ffb74d", dur: stepMs },
    { text: "GO!", color: "#a5d6a7", dur: goMs }
  ];

  return new Promise((resolve) => {
    let idx = 0;
    let timerId = null;

    function next() {
      if (!overlay.isConnected) {
        resolve();
        return;
      }
      if (idx >= steps.length) {
        overlay.remove();
        resolve();
        return;
      }
      const cur = steps[idx++];
      label.textContent = cur.text;
      label.style.color = cur.color;
      label.style.fontSize = cur.text === "GO!" ? "58px" : "68px";
      label.style.animation = "none";
      void label.offsetWidth;
      label.style.animation = `mgFxPopIn ${cur.dur}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`;

      timerId = window.setTimeout(next, cur.dur);
    }

    next();
  });
}

// ============================================================================
// 5. 실제 품종 스프라이트 캐시 로더 & 그리기 헬퍼
// ============================================================================

const spritePromiseCache = new Map();
const spriteImageCache = new Map();

/** v2 품종 id → assets/sprites 접두사 (js/data/breeds.js 의 sprite 값과 동일) */
const BREED_SPRITE_PREFIX = {
  cheese: "cheese",
  mackerel: "tabby",
  tabby: "tabby",
  calico: "calico",
  tuxedo: "tuxedo",
  brown_tabby: "brown",
  brown: "brown",
  black: "black",
  white: "white"
};

/** v2 실제 스프라이트 컷 6종 (assets/sprites/{sprite}_{cut}.webp) */
export const SPRITE_CUTS = Object.freeze(["happy", "hunt", "jump", "sleepy", "hungry", "angry"]);

/** 품종 id·접두사 어느 쪽을 넣어도 실제 스프라이트 접두사로 바꾼다 */
export function breedSpritePrefix(breed) {
  const k = String(breed || "cheese").trim().toLowerCase();
  return BREED_SPRITE_PREFIX[k] || (SPRITE_CUTS.length && /^[a-z]+$/.test(k) ? k : "cheese");
}

/** DOM 게임용 — 수채화 한지 배경을 dataURL(png)로 만들어 CSS background-image 에 넣는다 */
export function hanjiBackdropDataUrl(w = 390, h = 420, theme = "warm") {
  if (typeof document === "undefined") return null;
  try {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    if (!ctx) return null;
    drawHanjiBackdrop(ctx, w, h, theme);
    return cv.toDataURL("image/png");
  } catch (err) {
    return null;
  }
}

/** 품종/컷의 실제 스프라이트 url — QA·디버그용 */
export function spriteUrlFor(breed, cut = "happy") {
  const safeBreed = breedSpritePrefix(breed);
  const wantCut = String(cut || "happy").trim().toLowerCase();
  const safeCut = SPRITE_CUTS.includes(wantCut) ? wantCut : "happy";
  return `assets/sprites/${safeBreed}_${safeCut}.webp`;
}

/**
 * 품종/컷 스프라이트 비동기 로드 & 캐시
 * v2 실제 파일 규칙: assets/sprites/{sprite}_{cut}.webp  (예: cheese_happy.webp)
 * @param {string} breed - 품종 id('mackerel'·'brown_tabby' 등) 또는 스프라이트 접두사('tabby')
 * @param {string} [cut='happy'] - happy·hunt·jump·sleepy·hungry·angry
 * @returns {Promise<HTMLImageElement|null>}
 */
export function loadBreedSprite(breed, cut = "happy") {
  const safeBreed = breedSpritePrefix(breed);
  const wantCut = String(cut || "happy").trim().toLowerCase();
  const safeCut = SPRITE_CUTS.includes(wantCut) ? wantCut : "happy";
  const key = `${safeBreed}_${safeCut}`;

  if (spriteImageCache.has(key)) {
    return Promise.resolve(spriteImageCache.get(key));
  }
  if (spritePromiseCache.has(key)) {
    return spritePromiseCache.get(key);
  }

  if (typeof Image === "undefined") {
    return Promise.resolve(null);
  }

  const p = new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      spriteImageCache.set(key, img);
      spritePromiseCache.delete(key);
      resolve(img);
    };
    img.onerror = () => {
      spriteImageCache.set(key, null);
      spritePromiseCache.delete(key);
      resolve(null);
    };
    img.src = `assets/sprites/${safeBreed}_${safeCut}.webp`;
  });

  spritePromiseCache.set(key, p);
  return p;
}

/**
 * 로드된 스프라이트를 그림자·바운스·반전과 함께 그리는 헬퍼
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLImageElement|null} img
 * @param {number} x - 발바닥 기준 X
 * @param {number} y - 발바닥 기준 Y
 * @param {{ width?: number, height?: number, bouncePhase?: number, bounceAmp?: number, flipX?: boolean, shadow?: boolean, alpha?: number }} [opts]
 * @returns {boolean} 스프라이트 정상 렌더 여부
 */
export function drawBreedSprite(ctx, img, x, y, opts = {}) {
  if (!img || !img.complete || img.naturalWidth === 0) {
    return false;
  }

  const w = Number(opts.width) || 96;
  const h = Number(opts.height) || Math.round((img.naturalHeight / img.naturalWidth) * w) || 96;
  const bounceAmp = Number(opts.bounceAmp) || 0;
  const bouncePhase = Number(opts.bouncePhase) || 0;
  const bounceOffset = bounceAmp ? Math.abs(Math.sin(bouncePhase)) * bounceAmp : 0;
  const flipX = Boolean(opts.flipX);
  const showShadow = opts.shadow !== false;

  ctx.save();
  if (opts.alpha !== undefined) {
    ctx.globalAlpha = opts.alpha;
  }

  if (showShadow) {
    const shadowScale = Math.max(0.55, 1 - bounceOffset / 45);
    ctx.fillStyle = "rgba(40, 32, 24, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x, y, (w * 0.34) * shadowScale, (w * 0.1) * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(x, y - bounceOffset);
  if (flipX) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

export default {
  drawHanjiBackdrop,
  createFxController,
  spawnFloatingText,
  spawnBurst,
  triggerShake,
  triggerFlash,
  updateFx,
  renderFx,
  applyShake,
  getShakeOffset,
  isHitstopped,
  resetFx,
  playCountdown,
  loadBreedSprite,
  drawBreedSprite,
  hanjiBackdropDataUrl,
  breedSpritePrefix,
  spriteUrlFor,
  SPRITE_CUTS
};
