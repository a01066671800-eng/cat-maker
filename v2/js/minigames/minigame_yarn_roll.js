// minigame_yarn_roll.js — 털실 점프 러너 미니게임 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 털실 점프 러너 (minigame_yarn_roll.js)
 * - 외부 라이브러리 없는 바닐라 Canvas/DOM + WebAudio 효과음 내장 ES Module
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus })
 * - ctx.difficulty (1=새끼, 2=청소년, 3=어른, 4=성숙)에 따라 속도·장애물 빈도·보상 배수 차등 적용
 * - 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices 연동
 */
import { drawHanjiBackdrop, hanjiBackdropDataUrl, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", speed: 245, obstacleInterval: 1.48, collectInterval: 0.78, doubleObstacleChance: 0.0, rewardMult: 1.0 },
  2: { label: "청소년", speed: 295, obstacleInterval: 1.24, collectInterval: 0.72, doubleObstacleChance: 0.18, rewardMult: 1.2 },
  3: { label: "어른", speed: 350, obstacleInterval: 1.02, collectInterval: 0.66, doubleObstacleChance: 0.32, rewardMult: 1.45 },
  4: { label: "성숙", speed: 410, obstacleInterval: 0.86, collectInterval: 0.60, doubleObstacleChance: 0.45, rewardMult: 1.75 }
};

function clampDifficulty(d) {
  const n = Number(d);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(4, Math.round(n)));
}

function createAudio(ctxOptions = {}) {
  let audioCtx = null;
  const muted = Boolean(ctxOptions.muted);
  const volume = typeof ctxOptions.sfxVolume === "number" ? Math.max(0, Math.min(1, ctxOptions.sfxVolume / 100)) : 0.7;

  function ensure() {
    if (muted || volume <= 0) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration = 0.09, type = "sine", slideTo = null, gainScale = 0.16) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    gain.gain.setValueAtTime(gainScale * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  return {
    jump: () => tone(360, 0.11, "triangle", 560, 0.18),
    doubleJump: () => tone(520, 0.13, "triangle", 820, 0.2),
    yarn: () => {
      tone(660, 0.08, "sine", 880, 0.17);
      setTimeout(() => tone(990, 0.09, "sine", null, 0.14), 45);
    },
    snack: () => {
      tone(740, 0.08, "triangle", 1046, 0.18);
      setTimeout(() => tone(1174, 0.11, "sine", null, 0.16), 50);
    },
    hit: () => tone(190, 0.18, "sawtooth", 95, 0.18),
    finish: () => {
      tone(523, 0.1, "triangle", null, 0.16);
      setTimeout(() => tone(659, 0.1, "triangle", null, 0.16), 90);
      setTimeout(() => tone(784, 0.18, "triangle", null, 0.18), 180);
    },
    close: () => {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
    }
  };
}

function calcGrade(score, difficulty) {
  const scale = 1 + (difficulty - 1) * 0.22;
  if (score >= Math.round(320 * scale)) return "S";
  if (score >= Math.round(220 * scale)) return "A";
  if (score >= Math.round(130 * scale)) return "B";
  return "C";
}

function calcBonus(score, grade, difficulty, mult) {
  const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.25 : grade === "B" ? 1.0 : 0.75;
  const base = Math.max(1, Math.round((score / 75) * mult * gradeMult));
  return {
    wild: base + (difficulty >= 3 ? 2 : 1),
    curiosity: Math.max(1, Math.round(base * 0.8)),
    bond: Math.max(1, Math.round(base * 0.7)),
    coins: Math.max(5, Math.round((score / 12) * mult * gradeMult))
  };
}

export function mount(container, ctx = {}) {
  if (!container) throw new Error("mount(container, ctx): container is required");
  unmount();

  const difficulty = clampDifficulty(ctx.difficulty);
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const DURATION = 18.0;
  const sfx = createAudio(ctx);

  const hanjiUrl = hanjiBackdropDataUrl(420, 240, 'warm');
  const root = document.createElement("div");
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'yarn_roll';
  root.style.cssText = [
    "position:relative",
    "width:100%",
    "max-width:460px",
    "margin:0 auto",
    "user-select:none",
    "-webkit-user-select:none",
    "touch-action:manipulation",
    "font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif",
    "color:#3a2b1d",
    hanjiUrl ? `background:url(${hanjiUrl}) center/cover` : "background:linear-gradient(180deg,#fff9ef 0%,#f4e4c9 100%)",
    "border:2px solid #d1b68c",
    "border-radius:18px",
    "overflow:hidden",
    "box-shadow:0 12px 28px rgba(0,0,0,0.16)"
  ].join(";");

  const hud = document.createElement("div");
  hud.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(255,250,240,0.92);border-bottom:1.5px dashed #d3b88f;font-size:13px;font-weight:800;";
  const leftHud = document.createElement("span");
  const midHud = document.createElement("span");
  const rightHud = document.createElement("span");
  leftHud.textContent = `🧶 털실 점프 (${cfg.label})`;
  midHud.textContent = "점수 0";
  rightHud.textContent = "18.0s";
  hud.append(leftHud, midHud, rightHud);

  const canvas = document.createElement("canvas");
  const W = 420;
  const H = 240;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.cssText = "display:block;width:100%;height:auto;cursor:pointer;";
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  // 9차 — fx 키트 + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let spriteImg = null;
  loadBreedSprite(ctx.breed || ctx.sprite || 'cheese', 'jump').then((img) => {
    spriteImg = img;
  });
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8, muted: false }).catch(() => {});
    } catch (err) {
      /* 무시 */
    }
  };

  const hint = document.createElement("div");
  hint.style.cssText = "padding:8px 12px;text-align:center;font-size:12px;color:#6f563d;background:#fbf2e2;border-top:1px solid #e4d1b1;";
  hint.textContent = "화면을 탭(또는 Space)해서 점프 · 공중에서 한 번 더 누르면 2단 점프!";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  const GROUND_Y = 192;
  const GRAVITY = 1520;
  const JUMP_VEL = -520;

  const cat = {
    x: 78,
    y: GROUND_Y,
    vy: 0,
    r: 18,
    jumpsLeft: 2,
    invuln: 0,
    runPhase: 0
  };

  let timeLeft = DURATION;
  let score = 0;
  let combo = 0;
  let obstacleTimer = 0.8;
  let collectTimer = 0.45;
  let bgScroll = 0;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();

  const obstacles = [];
  const collectibles = [];
  const popups = [];

  function addPopup(x, y, text, color) {
    // 9차 — fx_kit 플로팅 텍스트
    fx.spawnFloatingText(x, y, text, color, 15);
  }

  function doJump() {
    if (finished) return;
    if (cat.jumpsLeft > 0) {
      const isSecond = cat.jumpsLeft === 1;
      cat.vy = isSecond ? JUMP_VEL * 0.92 : JUMP_VEL;
      cat.jumpsLeft -= 1;
      if (isSecond) {
        sfx.doubleJump();
        fx.spawnBurst(cat.x, cat.y, "dust", 8);
        addPopup(cat.x, cat.y - 28, "2단 점프!", "#c76c1b");
      } else {
        sfx.jump();
      }
    }
  }

  function spawnObstacle() {
    const isTall = Math.random() < cfg.doubleObstacleChance;
    const w = isTall ? 28 : 30;
    const h = isTall ? 44 : 28;
    obstacles.push({
      x: W + 30,
      y: GROUND_Y - h,
      w,
      h,
      kind: isTall ? "tall_box" : "box"
    });
  }

  function spawnCollectible() {
    const isSnack = Math.random() < 0.25;
    const arcY = GROUND_Y - (42 + Math.random() * 88);
    collectibles.push({
      x: W + 24,
      y: arcY,
      r: isSnack ? 13 : 12,
      kind: isSnack ? "snack" : "yarn",
      bob: Math.random() * Math.PI * 2
    });
  }

  function update(dt) {
    timeLeft = Math.max(0, timeLeft - dt);
    fx.updateFx(dt);
    bgScroll = (bgScroll + cfg.speed * dt) % 48;
    cat.runPhase += dt * 14;
    if (cat.invuln > 0) cat.invuln = Math.max(0, cat.invuln - dt);

    // Cat physics
    cat.vy += GRAVITY * dt;
    cat.y += cat.vy * dt;
    if (cat.y >= GROUND_Y) {
      cat.y = GROUND_Y;
      cat.vy = 0;
      cat.jumpsLeft = 2;
    }

    // Spawners
    obstacleTimer -= dt;
    if (obstacleTimer <= 0) {
      spawnObstacle();
      obstacleTimer = cfg.obstacleInterval * (0.82 + Math.random() * 0.38);
    }

    collectTimer -= dt;
    if (collectTimer <= 0) {
      spawnCollectible();
      collectTimer = cfg.collectInterval * (0.75 + Math.random() * 0.45);
    }

    // Move & collide obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= cfg.speed * dt;
      if (o.x + o.w < -20) {
        obstacles.splice(i, 1);
        continue;
      }
      if (cat.invuln <= 0) {
        const cx = cat.x;
        const cy = cat.y - cat.r;
        const closestX = Math.max(o.x, Math.min(cx, o.x + o.w));
        const closestY = Math.max(o.y, Math.min(cy, o.y + o.h));
        const dx = cx - closestX;
        const dy = cy - closestY;
        if (dx * dx + dy * dy < (cat.r - 4) * (cat.r - 4)) {
          cat.invuln = 1.0;
          combo = 0;
          score = Math.max(0, score - 15);
          sfx.hit();
          say('hiss');
          fx.triggerShake(6, 200);
          fx.spawnBurst(cat.x + 12, cat.y - 16, 'dust', 11);
          addPopup(cat.x, cat.y - 34, "-15 앗!", "#c93b2b");
        }
      }
    }

    // Move & collide collectibles
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const item = collectibles[i];
      item.x -= cfg.speed * dt;
      item.bob += dt * 5;
      if (item.x < -25) {
        collectibles.splice(i, 1);
        continue;
      }
      const iy = item.y + Math.sin(item.bob) * 4;
      const dx = cat.x - item.x;
      const dy = (cat.y - cat.r) - iy;
      const hitDist = cat.r + item.r + 3;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        combo += 1;
        const pts = (item.kind === "snack" ? 35 : 20) + Math.min(20, combo * 2);
        score += pts;
        if (item.kind === "snack") sfx.snack();
        else sfx.yarn();
        if (combo % 4 === 0 || item.kind === "snack") say('meow');
        fx.spawnBurst(item.x, iy, item.kind === "snack" ? "heart" : "star", 10);
        fx.triggerShake(2, 100);
        addPopup(item.x, iy - 12, `+${pts}`, item.kind === "snack" ? "#d66816" : "#2f7d4c");
        collectibles.splice(i, 1);
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 28 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }

    midHud.textContent = `점수 ${score}${combo >= 2 ? ` (${combo}연속)` : ""}`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;

    if (timeLeft <= 0) finishGame();
  }

  function drawCat() {
    if (cat.invuln > 0 && Math.floor(cat.invuln * 14) % 2 === 0) return;
    const cx = cat.x;
    const cy = cat.y - cat.r;
    // 9차 — 실제 품종 수채화 스프라이트 (뛰는 중 살짝 바운스), 로드 전엔 도형 폴백
    const onGround = cat.y >= GROUND_Y - 1;
    const drewSprite = drawBreedSprite(c, spriteImg, cx, cat.y + 6, {
      width: 64,
      bounceAmp: onGround ? 2 : 0,
      bouncePhase: cat.runPhase,
      shadow: false,
    });
    if (drewSprite) {
      const shadowScale = Math.max(0.35, 1 - (GROUND_Y - cat.y) / 140);
      c.fillStyle = "rgba(65,45,25,0.16)";
      c.beginPath();
      c.ellipse(cx, GROUND_Y + 4, 16 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
      c.fill();
      return;
    }
    c.save();
    c.translate(cx, cy);

    // Shadow
    c.fillStyle = "rgba(65,45,25,0.16)";
    const shadowScale = Math.max(0.35, 1 - (GROUND_Y - cat.y) / 140);
    c.beginPath();
    c.ellipse(0, GROUND_Y - cy + 2, 16 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
    c.fill();

    // Tail
    c.strokeStyle = "#d98a38";
    c.lineWidth = 5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-13, 4);
    c.quadraticCurveTo(-24, -4 + Math.sin(cat.runPhase) * 4, -20, -14);
    c.stroke();

    // Body + head
    c.fillStyle = ctx.catColor || "#eba049";
    c.beginPath();
    c.arc(0, 0, 16, 0, Math.PI * 2);
    c.fill();

    // Ears
    c.beginPath();
    c.moveTo(-11, -10);
    c.lineTo(-14, -22);
    c.lineTo(-3, -14);
    c.moveTo(11, -10);
    c.lineTo(14, -22);
    c.lineTo(3, -14);
    c.fill();

    // Eyes
    c.fillStyle = "#2b1d12";
    c.beginPath();
    c.arc(5, -3, 2.2, 0, Math.PI * 2);
    c.arc(-3, -3, 2.2, 0, Math.PI * 2);
    c.fill();

    // Nose & blush
    c.fillStyle = "#f27878";
    c.beginPath();
    c.arc(1.5, 1.5, 1.8, 0, Math.PI * 2);
    c.fill();

    c.restore();
  }

  function render() {
    // 9차 — 수채화 한지 따뜻한 테마 배경
    drawHanjiBackdrop(c, W, H, "warm");

    // Distant roof silhouettes
    c.fillStyle = "rgba(180,148,108,0.22)";
    for (let x = -bgScroll; x < W + 48; x += 96) {
      c.fillRect(x, 128, 56, 64);
      c.beginPath();
      c.moveTo(x - 6, 128);
      c.lineTo(x + 28, 108);
      c.lineTo(x + 62, 128);
      c.fill();
    }

    // Ground
    c.fillStyle = "#d4b483";
    c.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    c.strokeStyle = "#b08b57";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, GROUND_Y);
    c.lineTo(W, GROUND_Y);
    c.stroke();

    // Ground dashes
    c.strokeStyle = "rgba(120,85,45,0.28)";
    for (let x = -bgScroll; x < W + 48; x += 48) {
      c.beginPath();
      c.moveTo(x, GROUND_Y + 14);
      c.lineTo(x + 20, GROUND_Y + 14);
      c.stroke();
    }

    // Collectibles
    for (const item of collectibles) {
      const iy = item.y + Math.sin(item.bob) * 4;
      if (item.kind === "yarn") {
        c.fillStyle = "#e05a6d";
        c.beginPath();
        c.arc(item.x, iy, item.r, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#fff1f3";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(item.x, iy, item.r * 0.65, 0.2, Math.PI * 1.4);
        c.stroke();
      } else {
        c.fillStyle = "#f2a93b";
        c.beginPath();
        c.ellipse(item.x, iy, 13, 8, -0.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#fff8e6";
        c.font = "bold 10px sans-serif";
        c.textAlign = "center";
        c.fillText("🐟", item.x, iy + 3.5);
      }
    }

    // Obstacles (boxes)
    for (const o of obstacles) {
      c.fillStyle = o.kind === "tall_box" ? "#9d683b" : "#b87e49";
      c.fillRect(o.x, o.y, o.w, o.h);
      c.strokeStyle = "#6e4422";
      c.lineWidth = 2;
      c.strokeRect(o.x, o.y, o.w, o.h);
      c.beginPath();
      c.moveTo(o.x, o.y + 8);
      c.lineTo(o.x + o.w, o.y + 8);
      c.stroke();
    }

    drawCat();

    // Popups (빈 배열) — 9차부터 fx_kit 플로팅 텍스트로 그린다
    for (const p of popups) {
      c.globalAlpha = Math.max(0, Math.min(1, p.life / 0.65));
      c.fillStyle = p.color;
      c.font = "bold 13px sans-serif";
      c.textAlign = "center";
      c.fillText(p.text, p.x, p.y);
      c.globalAlpha = 1;
    }
    // fx_kit 파티클·플로팅 텍스트 렌더
    fx.renderFx(c, W, H);
  }

  function loop(ts) {
    if (finished) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    if (!finished) {
      render();
      rafId = requestAnimationFrame(loop);
    }
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    sfx.finish();
    const grade = calcGrade(score, difficulty);
    const bonus = calcBonus(score, grade, difficulty, cfg.rewardMult);
    render();
    if (typeof ctx.done === "function") {
      ctx.done({ score, grade, bonus });
    }
  }

  const onPointerDown = (e) => {
    e.preventDefault();
    doJump();
  };
  const onKeyDown = (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      doJump();
    }
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);

  activeCleanup = () => {
    finished = true;
    cancelAnimationFrame(rafId);
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("keydown", onKeyDown);
    sfx.close();
    root.remove();
  };

  rafId = requestAnimationFrame(loop);
  return { unmount };
}

export function unmount() {
  if (typeof activeCleanup === "function") {
    activeCleanup();
    activeCleanup = null;
  }
}
