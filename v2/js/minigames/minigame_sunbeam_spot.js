// minigame_sunbeam_spot.js — 햇살 명당 차지하기 미니게임 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 햇살 명당 차지하기 (minigame_sunbeam_spot.js)
 * - 외부 라이브러리 없는 바닐라 Canvas/DOM + WebAudio 효과음 내장 ES Module
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus })
 * - ctx.difficulty (1=새끼, 2=청소년, 3=어른, 4=성숙)에 따라 햇살 원 크기·이동 속도·보상 배수 차등 적용
 * - 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트) + cat_voices 연동
 */
import { drawHanjiBackdrop, hanjiBackdropDataUrl, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", sunRadius: 56, sunSpeed: 78, turnRate: 1.3, cloudEvery: 5.0, cloudLife: 3.2, cloudRadius: 34, rewardMult: 1.0 },
  2: { label: "청소년", sunRadius: 48, sunSpeed: 104, turnRate: 1.8, cloudEvery: 4.2, cloudLife: 2.9, cloudRadius: 30, rewardMult: 1.2 },
  3: { label: "어른", sunRadius: 40, sunSpeed: 136, turnRate: 2.3, cloudEvery: 3.5, cloudLife: 2.6, cloudRadius: 27, rewardMult: 1.45 },
  4: { label: "성숙", sunRadius: 34, sunSpeed: 168, turnRate: 2.9, cloudEvery: 2.9, cloudLife: 2.3, cloudRadius: 24, rewardMult: 1.75 }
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

  function tone(freq, duration = 0.08, type = "sine", gainScale = 0.14) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainScale * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  return {
    tickWarm: () => tone(680 + Math.random() * 140, 0.07, "sine", 0.09),
    milestone: () => {
      tone(587, 0.08, "triangle", 0.15);
      setTimeout(() => tone(880, 0.11, "sine", 0.15), 55);
    },
    finish: () => {
      tone(523, 0.1, "triangle", 0.16);
      setTimeout(() => tone(659, 0.1, "triangle", 0.16), 90);
      setTimeout(() => tone(784, 0.18, "triangle", 0.18), 180);
    },
    close: () => {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
    }
  };
}

function calcGrade(score) {
  // v4.0.6 — 구름 방해·콤보까지 반영해 실력별 등급이 갈리게 상향 조정
  if (score >= 420) return "S";
  if (score >= 290) return "A";
  if (score >= 160) return "B";
  return "C";
}

function calcBonus(score, grade, difficulty, mult) {
  const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.25 : grade === "B" ? 1.0 : 0.75;
  const base = Math.max(1, Math.round((score / 85) * mult * gradeMult));
  return {
    obedience: base + 1,
    bond: Math.max(1, Math.round(base * 1.1)),
    stamina: Math.max(1, Math.round(base * 0.7)),
    coins: Math.max(5, Math.round((score / 13) * mult * gradeMult))
  };
}

export function mount(container, ctx = {}) {
  if (!container) throw new Error("mount(container, ctx): container is required");
  unmount();

  const difficulty = clampDifficulty(ctx.difficulty);
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const DURATION = 15.0;
  const sfx = createAudio(ctx);

  const hanjiUrl = hanjiBackdropDataUrl(420, 260, 'warm');
  const root = document.createElement("div");
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'sunbeam_spot';
  root.style.cssText = [
    "position:relative",
    "width:100%",
    "max-width:460px",
    "margin:0 auto",
    "user-select:none",
    "-webkit-user-select:none",
    "touch-action:none",
    "font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif",
    "color:#3a2b1d",
    hanjiUrl ? `background:url(${hanjiUrl}) center/cover` : "background:linear-gradient(180deg,#fff9ef 0%,#f2dfc0 100%)",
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
  leftHud.textContent = `☀️ 햇살 명당 (${cfg.label})`;
  midHud.textContent = "온기 0% · 콤보 0";
  rightHud.textContent = "15.0s";
  hud.append(leftHud, midHud, rightHud);

  const canvas = document.createElement("canvas");
  const W = 420;
  const H = 260;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.cssText = "display:block;width:100%;height:auto;cursor:grab;";
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  // 9차 → v4.0.6 — fx 키트 + 실제 품종 수채화 스프라이트(3포즈: happy·sleepy·angry·0도형 고양이)
  const fx = createFxController();
  const breedKey = ctx.breed || ctx.sprite || 'cheese';
  const sprites = { happy: null, sleepy: null, angry: null };
  loadBreedSprite(breedKey, 'happy').then((img) => { sprites.happy = img; });
  loadBreedSprite(breedKey, 'sleepy').then((img) => { sprites.sleepy = img; });
  loadBreedSprite(breedKey, 'angry').then((img) => { sprites.angry = img; });
  let combo = 0;
  // 구름 방해 — 햇살을 가리면 온기·점수 획득이 40%로 주춤, 톡 쳐서 쫓아내면 +점수
  let cloud = null;
  let nextCloudIn = cfg.cloudEvery;
  // 햇살 속 체류 연속 보너스(콤보)
  let stayStreak = 0;
  let outsideTime = 0;
  let cloudDispelled = 0;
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
  hint.textContent = "고양이를 드래그해 햇살 원 안에 머무르세요! 구름이 가리면 톡 쳐서 쫓아내고, 가운데 콤보를 쌓으세요!";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  const cat = {
    x: W * 0.5,
    y: H * 0.5,
    r: 18,
    dragging: false
  };

  let angle = Math.random() * Math.PI * 2;
  const sun = {
    x: W * 0.5,
    y: H * 0.5,
    r: cfg.sunRadius,
    vx: Math.cos(angle) * cfg.sunSpeed,
    vy: Math.sin(angle) * cfg.sunSpeed
  };

  let timeLeft = DURATION;
  let gauge = 0; // 0 ~ 100
  let score = 0;
  let inside = false;
  let soundTick = 0;
  let nextMilestone = 25;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();
  const sparkles = [];

  function toCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  function moveCat(x, y) {
    cat.x = Math.max(cat.r + 6, Math.min(W - cat.r - 6, x));
    cat.y = Math.max(cat.r + 6, Math.min(H - cat.r - 6, y));
  }

  function update(dt) {
    timeLeft = Math.max(0, timeLeft - dt);
    fx.updateFx(dt);

    // Sun wandering with smooth steering + wall bounce
    angle += (Math.random() - 0.5) * cfg.turnRate * dt * 3.2;
    const targetVx = Math.cos(angle) * cfg.sunSpeed;
    const targetVy = Math.sin(angle) * cfg.sunSpeed;
    sun.vx += (targetVx - sun.vx) * Math.min(1, dt * 3);
    sun.vy += (targetVy - sun.vy) * Math.min(1, dt * 3);
    sun.x += sun.vx * dt;
    sun.y += sun.vy * dt;

    const pad = sun.r + 8;
    if (sun.x < pad) {
      sun.x = pad;
      sun.vx = Math.abs(sun.vx);
      angle = Math.atan2(sun.vy, sun.vx);
    } else if (sun.x > W - pad) {
      sun.x = W - pad;
      sun.vx = -Math.abs(sun.vx);
      angle = Math.atan2(sun.vy, sun.vx);
    }
    if (sun.y < pad) {
      sun.y = pad;
      sun.vy = Math.abs(sun.vy);
      angle = Math.atan2(sun.vy, sun.vx);
    } else if (sun.y > H - pad) {
      sun.y = H - pad;
      sun.vy = -Math.abs(sun.vy);
      angle = Math.atan2(sun.vy, sun.vx);
    }

    const dx = cat.x - sun.x;
    const dy = cat.y - sun.y;
    const dist = Math.hypot(dx, dy);
    // 구름이 햇살을 가리면 유효 햇살 반경이 줄어든다
    const cover = cloud ? 0.55 : 1;
    const effR = sun.r * cover;
    inside = dist <= effR - 4;

    // 구름 방해 타이머 · 등장
    if (cloud) {
      cloud.life -= dt;
      cloud.age += dt;
      if (cloud.life <= 0) {
        cloud = null;
        nextCloudIn = cfg.cloudEvery * (0.85 + Math.random() * 0.3);
      }
    } else if (timeLeft > 2.6) {
      nextCloudIn -= dt;
      if (nextCloudIn <= 0) {
        cloud = {
          x: 76 + Math.random() * (W - 152),
          y: 58 + Math.random() * (H - 140),
          r: cfg.cloudRadius,
          life: cfg.cloudLife,
          maxLife: cfg.cloudLife,
          age: 0,
          wob: Math.random() * 6.28
        };
        sfx.tickWarm();
        say('meow');
        fx.spawnFloatingText(cloud.x, cloud.y - 30, '구름이 햇살을 가려요! 톡 쳐서 쫓아내!', '#4b6e9c', 14);
      }
    }

    const timeFactor = cloud ? 0.4 : 1;
    if (inside) {
      outsideTime = 0;
      stayStreak += dt;
      const centerBonus = dist <= effR * 0.45 ? 1.3 : 1.0;
      const comboBonus = 1 + Math.min(combo, 10) * 0.045;
      gauge = Math.min(100, gauge + dt * 11.5 * centerBonus * comboBonus * timeFactor);
      score += dt * 28 * centerBonus * comboBonus * timeFactor;
      // 0.5초 이상 가운데에 머무르면 콤보 상승
      if (stayStreak >= 0.5) {
        stayStreak -= 0.5;
        if (combo < 10) combo += 1;
        sfx.tickWarm();
        fx.spawnFloatingText(cat.x, cat.y - 40, `콤보 x${combo}!`, '#e38b29', 13);
      }
      soundTick += dt;
      if (soundTick >= 0.36) {
        soundTick = 0;
        sparkles.push({
          x: cat.x + (Math.random() - 0.5) * 24,
          y: cat.y - 14,
          life: 0.6
        });
      }
      if (gauge >= nextMilestone) {
        sfx.milestone();
        say(nextMilestone >= 100 ? 'purr' : 'meow');
        fx.spawnBurst(cat.x, cat.y, 'heart', 11);
        fx.spawnFloatingText(cat.x, cat.y - 34, `온기 ${nextMilestone}%!`, '#e38b29', 16);
        nextMilestone += 25;
      }
    } else {
      stayStreak = 0;
      outsideTime += dt;
      if (outsideTime >= 0.45 && combo > 0) combo = 0;
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      sparkles[i].y -= 20 * dt;
      sparkles[i].life -= dt;
      if (sparkles[i].life <= 0) sparkles.splice(i, 1);
    }

    midHud.textContent = `온기 ${Math.round(gauge)}% · ${Math.round(score)}점 · 콤보 ${combo}`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;

    if (timeLeft <= 0) finishGame();
  }

  function render() {
    // 9차 — 수채화 한지 따뜻한 테마 배경 (햇살이 내려앉은 마룻바닥)
    drawHanjiBackdrop(c, W, H, "warm");

    // Sunbeam glow (구름이 가리면 반경·밝기 축소)
    const effR = cloud ? sun.r * 0.55 : sun.r;
    const sunGrad = c.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, effR);
    sunGrad.addColorStop(0, cloud ? "rgba(255,248,214,0.65)" : "rgba(255,248,196,0.92)");
    sunGrad.addColorStop(0.7, cloud ? "rgba(255,221,140,0.34)" : "rgba(255,221,120,0.62)");
    sunGrad.addColorStop(1, "rgba(255,205,90,0.05)");
    c.fillStyle = sunGrad;
    c.beginPath();
    c.arc(sun.x, sun.y, effR, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = inside ? "rgba(232,146,35,0.9)" : "rgba(232,168,65,0.55)";
    c.lineWidth = inside ? 3 : 2;
    c.setLineDash([6, 5]);
    c.beginPath();
    c.arc(sun.x, sun.y, effR - 2, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    // Gauge bar at bottom
    c.fillStyle = "rgba(75,52,30,0.18)";
    c.fillRect(18, H - 16, W - 36, 8);
    c.fillStyle = "#e38b29";
    c.fillRect(18, H - 16, ((W - 36) * gauge) / 100, 8);

    // Cat (v4.0.6 — 실제 품종 수채화 스프라이트 3포즈 · 도형 고양이 폴백 0건)
    const wantPose = cloud ? (inside ? 'angry' : 'sleepy') : inside ? 'happy' : 'sleepy';
    const poseImg = sprites[wantPose] || sprites.happy || sprites.sleepy;
    c.save();
    c.translate(cat.x, cat.y);
    const drewSprite = drawBreedSprite(c, poseImg, 0, 34, {
      width: 78,
      bounceAmp: cat.dragging ? 4 : inside ? 2.5 : 1,
      bouncePhase: performance.now() * 0.005,
    });
    if (!drewSprite) {
      // 스프라이트 로드 전 임시 달빛 오라(도형 고양이 금지)
      const aura = c.createRadialGradient(0, 0, 4, 0, 0, 46);
      aura.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
      aura.addColorStop(1, 'rgba(255, 224, 150, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(0, 0, 46, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // 구름 방해 — 물감 구름 + 남은 시간 링 + "톡!" 안내
    if (cloud) {
      c.save();
      const ratio = Math.max(0, Math.min(1, cloud.life / cloud.maxLife));
      const wobx = Math.sin(performance.now() * 0.004 + cloud.wob) * 3;
      const cx = cloud.x + wobx;
      const cy = cloud.y;
      c.globalAlpha = 0.94;
      c.fillStyle = '#eef2fa';
      c.strokeStyle = 'rgba(120, 140, 178, 0.7)';
      c.lineWidth = 2;
      const puffs = [
        [-18, 4, 17],
        [0, -6, 20],
        [19, 3, 16],
        [2, 8, 16]
      ];
      puffs.forEach(([ox, oy, rr]) => {
        c.beginPath();
        c.arc(cx + ox, cy + oy, rr, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      });
      c.globalAlpha = 1;
      // 남은 시간 링
      c.strokeStyle = 'rgba(75, 110, 156, 0.85)';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(cx, cy, cloud.r + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      c.stroke();
      c.fillStyle = '#3f5f88';
      c.font = '800 12px "Pretendard", sans-serif';
      c.textAlign = 'center';
      c.fillText('톡! 구름 쫓아내기', cx, cy + cloud.r + 26);
      c.restore();
    }

    // 콤보 배지
    if (combo >= 2) {
      c.save();
      c.fillStyle = 'rgba(255, 246, 220, 0.94)';
      c.strokeStyle = '#e38b29';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(W - 112, 44, 96, 28, 14);
      c.fill();
      c.stroke();
      c.fillStyle = '#b5651d';
      c.font = '900 13px "Pretendard", sans-serif';
      c.textAlign = 'center';
      c.fillText(`🔥 콤보 x${combo}`, W - 64, 63);
      c.restore();
    }

    // Sparkles
    for (const sp of sparkles) {
      c.globalAlpha = Math.max(0, sp.life / 0.6);
      c.fillStyle = "#d96f16";
      c.font = "bold 12px sans-serif";
      c.textAlign = "center";
      c.fillText("✨", sp.x, sp.y);
      c.globalAlpha = 1;
    }
    // fx_kit 파티클·플로팅 텍스트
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
    const finalScore = Math.round(score);
    const grade = calcGrade(finalScore);
    const bonus = calcBonus(finalScore, grade, difficulty, cfg.rewardMult);
    render();
    if (typeof ctx.done === "function") {
      ctx.done({ score: finalScore, grade, bonus });
    }
  }

  const onPointerDown = (e) => {
    e.preventDefault();
    const pos = toCanvasPos(e);
    // v4.0.6 — 구름을 톡 치면 쫓아낸다(고양이 드래그보다 우선)
    if (cloud && Math.hypot(pos.x - cloud.x, pos.y - cloud.y) <= cloud.r + 24) {
      const cx = cloud.x;
      const cy = cloud.y;
      cloud = null;
      cloudDispelled += 1;
      nextCloudIn = cfg.cloudEvery * (1.0 + Math.random() * 0.3);
      score += 25 + Math.min(combo, 5) * 3;
      sfx.milestone();
      say('purr');
      fx.spawnBurst(cx, cy, 'spark', 16);
      fx.triggerShake(3, 140);
      fx.spawnFloatingText(cx, cy - 24, `구름아 물러가! +25`, '#3f5f88', 15);
      return;
    }
    cat.dragging = true;
    canvas.style.cursor = "grabbing";
    moveCat(pos.x, pos.y);
  };
  const onPointerMove = (e) => {
    if (!cat.dragging) return;
    e.preventDefault();
    const pos = toCanvasPos(e);
    moveCat(pos.x, pos.y);
  };
  const onPointerUp = () => {
    cat.dragging = false;
    canvas.style.cursor = "grab";
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  activeCleanup = () => {
    finished = true;
    cancelAnimationFrame(rafId);
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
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
