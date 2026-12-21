// minigame_butt_pat.js — v4.0.3 궁디팡팡 (알밤2호(@albam2ho9)님 비서 모듈 수령 → v2_rebuild 통합)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 궁디팡팡 (minigame_butt_pat.js)
 * - 도형 고양이 코드 0건 (수채화 스프라이트 _happy / _jump / _angry 전용)
 * - 스쿼시&틸트 물리 + 팡팡 하트·별빛 스파크·충격파·발바닥 도장 이펙트
 * - minigame_fx_kit.js(한지 배경·fx 파티클·흔들림) / cat_voices.js(playCatVoice) 연동, difficulty 1~4, touch-action: none
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus }) · v4.0 난이도 래퍼 호환
 */
import { drawHanjiBackdrop, createFxController, loadBreedSprite, breedSpritePrefix } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const VALID_BREEDS = ["black", "brown", "calico", "cheese", "tabby", "tuxedo", "white"];
const POSES = ["happy", "hungry", "sleepy", "jump", "hunt", "angry"];

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", beatInterval: 0.92, sweetHalfWindow: 0.25, overTapMin: 0.34, rewardMult: 1.0 },
  2: { label: "청소년", beatInterval: 0.78, sweetHalfWindow: 0.21, overTapMin: 0.30, rewardMult: 1.2 },
  3: { label: "어른", beatInterval: 0.65, sweetHalfWindow: 0.18, overTapMin: 0.26, rewardMult: 1.45 },
  4: { label: "성숙", beatInterval: 0.54, sweetHalfWindow: 0.15, overTapMin: 0.22, rewardMult: 1.75 }
};

function resolveSpriteBreed(breed) {
  const key = String(breed || "").toLowerCase().trim();
  // v2 품종 id(mackerel·brown_tabby 등)는 fx 키트의 접두사 매핑을 우선 사용
  if (key === "mackerel" || key === "brown_tabby" || key === "brown") return breedSpritePrefix(key);
  if (VALID_BREEDS.includes(key)) return key;
  if (key.includes("깜장") || key.includes("검정") || key.includes("올블랙")) return "black";
  if (key.includes("갈색") || key.includes("초코") || key.includes("시나몬")) return "brown";
  if (key.includes("삼색")) return "calico";
  if (key.includes("치즈") || key.includes("노랑")) return "cheese";
  if (key.includes("고등어") || key.includes("태비") || key.includes("mackerel")) return "tabby";
  if (key.includes("턱시도")) return "tuxedo";
  if (key.includes("하양") || key.includes("흰") || key.includes("백")) return "white";
  return "cheese";
}

function loadBreedSprites(breed, ctx) {
  const resolved = resolveSpriteBreed(breed || ctx?.sprite || "cheese");
  const map = {};
  for (const pose of POSES) {
    map[pose] = null;
    loadBreedSprite(resolved, pose).then((img) => {
      if (img) map[pose] = img;
    });
  }
  return map;
}

function clampDifficulty(d) {
  const n = Number(d);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(4, Math.round(n)));
}

/** 수채화 스프라이트를 원본 비율 그대로 상자(boxW×boxH) 안에 맞춰 발바닥 기준(baseY)으로 그린다 */
function drawSpriteFit(c, img, x, baseY, boxW, boxH) {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const k = Math.min(boxW / iw, boxH / ih);
  const w = iw * k;
  const h = ih * k;
  c.drawImage(img, x - w / 2, baseY - h, w, h);
  return true;
}

function createAudio(ctx = {}, voice = null) {
  let audioCtx = null;
  const muted = Boolean(ctx.muted);
  const volume = typeof ctx.sfxVolume === "number" ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.7;

  function ensure() {
    if (muted || volume <= 0) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, duration = 0.08, type = "sine", slideTo = null, gainScale = 0.16) {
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
    patPerfect: () => {
      tone(220, 0.06, "triangle", 150, 0.22);
      setTimeout(() => tone(660, 0.09, "sine", 880, 0.14), 24);
    },
    patGood: () => {
      tone(200, 0.06, "triangle", 145, 0.18);
      setTimeout(() => tone(520, 0.07, "sine", 620, 0.11), 24);
    },
    purr: () => {
      if (typeof voice === "function") {
        voice("purr");
        return;
      }
      tone(110, 0.22, "sawtooth", 96, 0.055);
    },
    annoyed: () => {
      if (typeof voice === "function") {
        voice("grumble");
        return;
      }
      tone(420, 0.14, "sawtooth", 240, 0.14);
    },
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
  const scale = 1 + (difficulty - 1) * 0.16;
  if (score >= Math.round(320 * scale)) return "S";
  if (score >= Math.round(230 * scale)) return "A";
  if (score >= Math.round(140 * scale)) return "B";
  return "C";
}

function calcBonus(score, grade, mult) {
  const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.25 : grade === "B" ? 1.0 : 0.75;
  const base = Math.max(1, Math.round((score / 80) * mult * gradeMult));
  return {
    bond: base + 2,
    obedience: Math.max(1, Math.round(base * 0.9)),
    stamina: Math.max(1, Math.round(base * 0.5)),
    coins: Math.max(5, Math.round((score / 12) * mult * gradeMult))
  };
}

export function mount(container, ctx = {}) {
  if (!container) throw new Error("mount(container, ctx): container is required");
  unmount();

  const difficulty = clampDifficulty(ctx.difficulty);
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const sprites = loadBreedSprites(ctx.breed || ctx.sprite, ctx);
  const DURATION = 15.0;
  const fx = createFxController();
  const voiceVol = typeof ctx.sfxVolume === "number" ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8;
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: voiceVol, muted: false }).catch(() => {});
    } catch (_) {}
  };
  const sfx = createAudio(ctx, say);

  const root = document.createElement("div");
  root.dataset.minigame = "butt_pat";
  root.dataset.difficulty = String(difficulty);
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
    "background:linear-gradient(180deg,#fff9ef 0%,#f3e1c4 100%)",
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
  leftHud.textContent = `🐾 궁디팡팡 (${cfg.label})`;
  midHud.textContent = "기분 20% · 0점";
  rightHud.textContent = "15.0s";
  hud.append(leftHud, midHud, rightHud);

  const canvas = document.createElement("canvas");
  const W = 420;
  const H = 265;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.cssText = "display:block;width:100%;height:auto;cursor:pointer;touch-action:none;";
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);

  const hint = document.createElement("div");
  hint.style.cssText = "padding:8px 12px;text-align:center;font-size:12px;color:#6f563d;background:#fbf2e2;border-top:1px solid #e4d1b1;";
  hint.textContent = "리듬 원이 맞춰질 때 궁디 존을 톡톡! 너무 빠른 연타·빗나감 주의";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  const catPos = { x: 225, y: 152, size: 132 };
  const target = { x: 184, y: 162, r: 34 };

  let timeLeft = DURATION;
  let mood = 20;
  let score = 0;
  let combo = 0;
  let beatClock = 0;
  let lastTapAt = -99;
  let annoyedTimer = 0;
  let jumpPoseTimer = 0;
  let purrTimer = 0;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();

  // 스쿼시&틸트 물리
  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;
  let shakeTime = 0;

  const shockwaves = [];
  const sparks = [];
  const pawStamps = [];
  const floatingTexts = [];

  function spawnPangEffects(x, y, intensity = 1, isHeart = false) {
    shockwaves.push({ x, y, r: 10, maxR: 48 * intensity, life: 0.36, maxLife: 0.36, color: isHeart ? "#ff5d8f" : "#ff9f43" });
    pawStamps.push({ x, y, rot: (Math.random() - 0.5) * 0.5, life: 0.55, maxLife: 0.55, scale: 0.9 + intensity * 0.25 });

    const count = Math.round(7 * intensity);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (55 + Math.random() * 85) * intensity;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        kind: isHeart && i % 2 === 0 ? "heart" : "star",
        color: i % 2 === 0 ? "#ffd166" : "#ff6b8b",
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.65
      });
    }

    fx.spawnBurst(x, y, isHeart ? "heart" : "spark", isHeart ? 14 : 10);
  }

  function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 0.72, maxLife: 0.72 });
  }

  function toCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  function triggerAnnoyed(x, y, reason) {
    combo = 0;
    mood = Math.max(0, mood - 14);
    score = Math.max(0, score - 12);
    annoyedTimer = 0.75;
    scaleX = 0.88;
    scaleY = 1.14;
    tilt = -0.14;
    shakeTime = 0.22;
    sfx.annoyed();
    addFloatingText(x, y - 16, reason, "#c93b2b");
    fx.triggerShake(5, 200);
  }

  function handlePat(pos) {
    if (finished) return;
    const nowSec = DURATION - timeLeft;
    const sinceLast = nowSec - lastTapAt;
    lastTapAt = nowSec;

    if (sinceLast < cfg.overTapMin) {
      triggerAnnoyed(pos.x, pos.y, "너무 빨라요! -12");
      return;
    }

    const dist = Math.hypot(pos.x - target.x, pos.y - target.y);
    if (dist > target.r + 16) {
      triggerAnnoyed(pos.x, pos.y, "거긴 아냐! -12");
      return;
    }

    const phase = (beatClock % cfg.beatInterval) / cfg.beatInterval;
    const distToBeat = Math.min(phase, 1 - phase) * cfg.beatInterval;

    // 스쿼시 & 틸트 발동
    scaleX = 1.24;
    scaleY = 0.78;
    tilt = (Math.random() < 0.5 ? 1 : -1) * 0.1;

    if (distToBeat <= cfg.sweetHalfWindow * 0.55) {
      combo += 1;
      const pts = Math.round((28 + Math.min(22, combo * 2)) * cfg.rewardMult);
      score += pts;
      mood = Math.min(100, mood + 11);
      jumpPoseTimer = 0.34;
      sfx.patPerfect();
      spawnPangEffects(pos.x, pos.y, 1.25, mood >= 65);
      addFloatingText(target.x, target.y - 28, `완벽! +${pts}`, "#d96218");
    } else if (distToBeat <= cfg.sweetHalfWindow) {
      combo += 1;
      const pts = Math.round((18 + Math.min(12, combo)) * cfg.rewardMult);
      score += pts;
      mood = Math.min(100, mood + 7);
      sfx.patGood();
      spawnPangEffects(pos.x, pos.y, 0.95, mood >= 75);
      addFloatingText(target.x, target.y - 24, `좋아요 +${pts}`, "#2f7d4c");
    } else {
      combo = 0;
      mood = Math.max(0, mood - 5);
      score = Math.max(0, score + 4);
      sfx.patGood();
      spawnPangEffects(pos.x, pos.y, 0.65, false);
      addFloatingText(target.x, target.y - 20, "엇박자 +4", "#8a6d4b");
    }
  }

  function update(dt) {
    fx.updateFx(dt);
    timeLeft = Math.max(0, timeLeft - dt);
    beatClock += dt;
    if (annoyedTimer > 0) annoyedTimer = Math.max(0, annoyedTimer - dt);
    if (jumpPoseTimer > 0) jumpPoseTimer = Math.max(0, jumpPoseTimer - dt);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // 스프링 복원
    const damp = Math.min(1, dt * 12);
    scaleX += (1 - scaleX) * damp;
    scaleY += (1 - scaleY) * damp;
    tilt += (0 - tilt) * damp;

    if (mood >= 75 && annoyedTimer <= 0) {
      purrTimer += dt;
      if (purrTimer >= 0.45) {
        purrTimer = 0;
        sfx.purr();
        sparks.push({
          x: catPos.x + (Math.random() - 0.5) * 44,
          y: catPos.y - 46,
          vx: (Math.random() - 0.5) * 18,
          vy: -42,
          kind: "heart",
          color: "#e84a70",
          life: 0.75,
          maxLife: 0.75
        });
      }
    } else {
      mood = Math.max(0, mood - dt * 2.2);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      const p = 1 - sw.life / sw.maxLife;
      sw.r = 10 + (sw.maxR - 10) * p;
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
      sp.life -= dt;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    for (let i = pawStamps.length - 1; i >= 0; i--) {
      pawStamps[i].life -= dt;
      if (pawStamps[i].life <= 0) pawStamps.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 28 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    midHud.textContent = `기분 ${Math.round(mood)}% · ${score}점${combo >= 2 ? ` (${combo}연속)` : ""}`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;

    if (timeLeft <= 0) finishGame();
  }

  function drawWatercolorCat() {
    let pose = "happy";
    if (annoyedTimer > 0) pose = "angry";
    else if (jumpPoseTimer > 0 || mood >= 80) pose = "jump";

    const img = sprites[pose] || sprites.happy;

    c.save();
    // 그림자
    c.fillStyle = "rgba(75,52,30,0.16)";
    c.beginPath();
    c.ellipse(catPos.x, catPos.y + 54, 46 * scaleX, 10, 0, 0, Math.PI * 2);
    c.fill();

    // 스쿼시&틸트 적용된 수채화 스프라이트 (원본 비율 유지 · 발바닥 기준)
    c.translate(catPos.x, catPos.y + 44);
    c.rotate(tilt);
    c.scale(scaleX, scaleY);
    drawSpriteFit(c, img, 0, 0, catPos.size, catPos.size * 1.35);
    c.restore();
  }

  function drawRhythmTarget() {
    const phase = (beatClock % cfg.beatInterval) / cfg.beatInterval;
    const ringRadius = target.r + (1 - phase) * 34;
    const distToBeat = Math.min(phase, 1 - phase) * cfg.beatInterval;
    const inSweet = distToBeat <= cfg.sweetHalfWindow;

    c.save();
    c.strokeStyle = inSweet ? "rgba(232,120,38,0.92)" : "rgba(155,112,66,0.5)";
    c.lineWidth = inSweet ? 2.8 : 1.8;
    c.setLineDash([5, 4]);
    c.beginPath();
    c.arc(target.x, target.y, target.r, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    c.strokeStyle = inSweet ? "rgba(255,136,48,0.95)" : "rgba(218,162,92,0.55)";
    c.lineWidth = inSweet ? 3.5 : 2;
    c.beginPath();
    c.arc(target.x, target.y, ringRadius, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = "rgba(110,72,36,0.78)";
    c.font = "bold 10px sans-serif";
    c.textAlign = "center";
    c.fillText("궁디 존", target.x, target.y + target.r + 13);
    c.restore();
  }

  function render() {
    c.save();
    c.clearRect(0, 0, W, H);
    if (shakeTime > 0) {
      c.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }
    fx.applyShake(c);

    // 수채화 한지 배경
    drawHanjiBackdrop(c, W, H, "warm");

    c.fillStyle = "rgba(227,183,132,0.34)";
    c.beginPath();
    c.ellipse(catPos.x, catPos.y + 54, 134, 26, 0, 0, Math.PI * 2);
    c.fill();

    const barX = 24;
    const barY = 16;
    const barW = W - 48;
    c.fillStyle = "rgba(95,68,42,0.16)";
    c.fillRect(barX, barY, barW, 9);
    c.fillStyle = mood >= 75 ? "#e85378" : "#e38b29";
    c.fillRect(barX, barY, (barW * mood) / 100, 9);
    c.fillStyle = "#6b4f34";
    c.font = "bold 10px sans-serif";
    c.textAlign = "left";
    c.fillText(mood >= 75 ? "기분 최고! 골골송 절정!" : "기분 게이지", barX, barY + 21);

    drawWatercolorCat();
    drawRhythmTarget();

    // 충격파
    for (const sw of shockwaves) {
      c.save();
      c.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      c.strokeStyle = sw.color;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // 발바닥 도장
    for (const pw of pawStamps) {
      c.save();
      c.globalAlpha = Math.max(0, pw.life / pw.maxLife) * 0.85;
      c.translate(pw.x, pw.y);
      c.rotate(pw.rot);
      c.scale(pw.scale, pw.scale);
      c.font = "22px sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("🐾", 0, 0);
      c.restore();
    }

    // 별빛 스파크 · 하트
    for (const sp of sparks) {
      c.save();
      c.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      c.fillStyle = sp.color;
      c.font = "bold 14px sans-serif";
      c.textAlign = "center";
      c.fillText(sp.kind === "heart" ? "♥" : "✦", sp.x, sp.y);
      c.restore();
    }

    // 플로팅 텍스트
    for (const ft of floatingTexts) {
      c.save();
      c.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      c.fillStyle = ft.color;
      c.font = "bold 13px sans-serif";
      c.textAlign = "center";
      c.fillText(ft.text, ft.x, ft.y);
      c.restore();
    }

    // fx 키트 파티클·플래시 렌더
    fx.renderFx(c, W, H);
    c.restore();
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
    const bonus = calcBonus(score, grade, cfg.rewardMult);
    render();
    if (typeof ctx.done === "function") {
      ctx.done({ score, grade, bonus });
    }
  }

  const onPointerDown = (e) => {
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    handlePat(toCanvasPos(e));
  };

  canvas.addEventListener("pointerdown", onPointerDown);

  activeCleanup = () => {
    finished = true;
    cancelAnimationFrame(rafId);
    canvas.removeEventListener("pointerdown", onPointerDown);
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