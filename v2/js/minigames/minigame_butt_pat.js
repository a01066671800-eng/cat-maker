// minigame_butt_pat.js — 궁디팡팡 미니게임 (알밤2호(@albam2ho9)님 비서 모듈 원문, QA용 절정 상태 표시 추가)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 궁디팡팡 (minigame_butt_pat.js)
 * - 외부 라이브러리 없는 바닐라 Canvas + WebAudio 효과음 내장 ES Module
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus })
 * - ctx.difficulty (1=새끼, 2=청소년, 3=어른, 4=성숙)에 따라 적정 리듬 템포·판정 폭·보상 배수 차등 적용
 * - ctx.breed 품종 색 반영, 기분 상승 시 꼬리 '물음표(?)' 연출, 과연타/미스 시 돌아보며 꼬리 내림 연출
 * - 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices 연동
 */
import { drawHanjiBackdrop, hanjiBackdropDataUrl, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", beatInterval: 0.92, sweetHalfWindow: 0.25, overTapMin: 0.34, rewardMult: 1.0 },
  2: { label: "청소년", beatInterval: 0.78, sweetHalfWindow: 0.21, overTapMin: 0.30, rewardMult: 1.2 },
  3: { label: "어른", beatInterval: 0.65, sweetHalfWindow: 0.18, overTapMin: 0.26, rewardMult: 1.45 },
  4: { label: "성숙", beatInterval: 0.54, sweetHalfWindow: 0.15, overTapMin: 0.22, rewardMult: 1.75 }
};

const BREED_PALETTES = {
  cheese: { body: "#eba049", stripe: "#c97422", belly: "#fff2dc", earInner: "#f3a3a3" },
  tabby: { body: "#9aa0a6", stripe: "#5c636a", belly: "#e9ecef", earInner: "#e6a4a4" },
  tuxedo: { body: "#2f333a", stripe: "#1b1d22", belly: "#f5f6f8", earInner: "#e6a4a4" },
  calico: { body: "#f7f3eb", stripe: "#d97b34", belly: "#ffffff", earInner: "#f3a3a3", spot2: "#3b3532" },
  russian_blue: { body: "#748396", stripe: "#586678", belly: "#b7c3d1", earInner: "#d99ea6" },
  siamese: { body: "#efe5d5", stripe: "#6d5849", belly: "#faf5ec", earInner: "#d49a9a" },
  black: { body: "#27272c", stripe: "#141418", belly: "#3d3d44", earInner: "#d89595" },
  white: { body: "#f8f7f4", stripe: "#e2ded5", belly: "#ffffff", earInner: "#f5b0b0" }
};

function resolveBreedPalette(breed, fallbackColor) {
  const key = String(breed || "").toLowerCase().trim();
  if (key.includes("치즈") || key.includes("cheese")) return BREED_PALETTES.cheese;
  if (key.includes("고등어") || key.includes("tabby") || key.includes("mackerel")) return BREED_PALETTES.tabby;
  if (key.includes("턱시도") || key.includes("tuxedo")) return BREED_PALETTES.tuxedo;
  if (key.includes("삼색") || key.includes("calico")) return BREED_PALETTES.calico;
  if (key.includes("러시안") || key.includes("russian")) return BREED_PALETTES.russian_blue;
  if (key.includes("샴") || key.includes("siamese")) return BREED_PALETTES.siamese;
  if (key.includes("깜장") || key.includes("검정") || key.includes("black")) return BREED_PALETTES.black;
  if (key.includes("하양") || key.includes("흰") || key.includes("white")) return BREED_PALETTES.white;
  if (fallbackColor) {
    return { body: fallbackColor, stripe: "#7a5c3e", belly: "#fff6e9", earInner: "#f3a3a3" };
  }
  return BREED_PALETTES.cheese;
}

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
      setTimeout(() => tone(660, 0.09, "sine", 880, 0.14), 25);
    },
    patGood: () => {
      tone(200, 0.06, "triangle", 145, 0.18);
      setTimeout(() => tone(520, 0.07, "sine", 620, 0.11), 25);
    },
    purr: () => {
      tone(110, 0.22, "sawtooth", 96, 0.055);
    },
    annoyed: () => {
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

function calcBonus(score, grade, difficulty, mult) {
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
  const palette = resolveBreedPalette(ctx.breed, ctx.catColor);
  const DURATION = 15.0;
  const sfx = createAudio(ctx);

  const hanjiUrl = hanjiBackdropDataUrl(420, 265, 'warm');
  const root = document.createElement("div");
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'butt_pat';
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
    hanjiUrl ? `background:url(${hanjiUrl}) center/cover` : "background:linear-gradient(180deg,#fff9ef 0%,#f3e1c4 100%)",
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
  canvas.style.cssText = "display:block;width:100%;height:auto;cursor:pointer;";
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);
  // 9차 — fx 키트 + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let spriteImg = null;
  loadBreedSprite(ctx.breed || ctx.sprite || 'cheese', 'happy').then((img) => {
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
  hint.className = "bp-hint";
  hint.style.cssText = "padding:8px 12px;text-align:center;font-size:12px;color:#6f563d;background:#fbf2e2;border-top:1px solid #e4d1b1;";
  hint.textContent = "리듬 원이 맞춰질 때 꼬리 밑동(점선 원)을 톡톡! 너무 빠른 연타·빗나감 주의";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  // 꼬리 밑동 타깃 존 (고양이 왼쪽 뒤편이 엉덩이/꼬리 밑동)
  const target = { x: 170, y: 150, r: 34 };

  let timeLeft = DURATION;
  let mood = 20; // 0 ~ 100 (75 이상에서 꼬리 '?' 절정 연출)
  let score = 0;
  let combo = 0;
  let beatClock = 0;
  let lastTapAt = -99;
  let patSquash = 0;
  let lookBackTimer = 0;
  let purrTimer = 0;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();

  const effects = [];

  function addEffect(x, y, text, color, kind = "text") {
    effects.push({ x, y, text, color, kind, life: 0.72, maxLife: 0.72 });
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
    lookBackTimer = 0.75;
    sfx.annoyed();
    say('hiss');
    fx.triggerShake(5, 180);
    fx.spawnBurst(x, y, 'dust', 10);
    addEffect(x, y - 16, reason, "#c93b2b", "text");
  }

  function handlePat(pos) {
    if (finished) return;
    const nowSec = DURATION - timeLeft;
    const sinceLast = nowSec - lastTapAt;
    lastTapAt = nowSec;

    // 1) 과도한 연타 체크
    if (sinceLast < cfg.overTapMin) {
      triggerAnnoyed(pos.x, pos.y, "너무 빨라요! -12");
      return;
    }

    // 2) 꼬리 밑동(궁디 타깃 존) 명중 여부 체크
    const dist = Math.hypot(pos.x - target.x, pos.y - target.y);
    if (dist > target.r + 12) {
      triggerAnnoyed(pos.x, pos.y, "거긴 아냐! -12");
      return;
    }

    // 3) 리듬 타이밍 판정 (beatClock이 0 또는 1 근처일수록 정확)
    const phase = (beatClock % cfg.beatInterval) / cfg.beatInterval; // 0..1
    const distToBeat = Math.min(phase, 1 - phase) * cfg.beatInterval;

    patSquash = 1.0;

    if (distToBeat <= cfg.sweetHalfWindow * 0.55) {
      combo += 1;
      const pts = Math.round((28 + Math.min(22, combo * 2)) * cfg.rewardMult);
      score += pts;
      mood = Math.min(100, mood + 11);
      sfx.patPerfect();
      say(mood >= 75 ? 'purr' : 'meow');
      fx.spawnBurst(target.x, target.y, 'heart', 10);
      fx.spawnBurst(target.x, target.y, 'spark', 10);
      fx.spawnFloatingText(target.x, target.y - 30, `완벽! +${pts}`, "#d96218", 17);
      fx.triggerShake(3.5, 130);
      fx.triggerFlash('#fff1d6', 0.16, 25);
      addEffect(target.x, target.y - 26, `완벽! +${pts}`, "#d96218", "text");
      if (mood >= 75) {
        addEffect(target.x + 28, target.y - 44, "♥", "#e84a70", "heart");
      }
    } else if (distToBeat <= cfg.sweetHalfWindow) {
      combo += 1;
      const pts = Math.round((18 + Math.min(12, combo)) * cfg.rewardMult);
      score += pts;
      mood = Math.min(100, mood + 7);
      sfx.patGood();
      fx.spawnBurst(target.x, target.y, 'spark', 7);
      fx.spawnFloatingText(target.x, target.y - 24, `좋아요 +${pts}`, "#2f7d4c", 15);
      addEffect(target.x, target.y - 22, `좋아요 +${pts}`, "#2f7d4c", "text");
    } else {
      combo = 0;
      mood = Math.max(0, mood - 5);
      score = Math.max(0, score + 4);
      sfx.patGood();
      addEffect(target.x, target.y - 20, "엇박자 +4", "#8a6d4b", "text");
    }
  }

  function update(dt) {
    timeLeft = Math.max(0, timeLeft - dt);
    fx.updateFx(dt);
    beatClock += dt;
    if (patSquash > 0) patSquash = Math.max(0, patSquash - dt * 5.5);
    if (lookBackTimer > 0) lookBackTimer = Math.max(0, lookBackTimer - dt);

    // 절정 구간(기분 75% 이상) 골골송 효과음 & 하트
    if (mood >= 75 && lookBackTimer <= 0) {
      purrTimer += dt;
      if (purrTimer >= 0.42) {
        purrTimer = 0;
        sfx.purr();
        fx.spawnBurst(235 + (Math.random() - 0.5) * 40, 108, 'heart', 4);
        addEffect(235 + (Math.random() - 0.5) * 40, 108, Math.random() < 0.55 ? "♥" : "그르릉~", "#e25578", "heart");
      }
    } else {
      // 시간이 지나면 기분이 아주 천천히 식음
      mood = Math.max(0, mood - dt * 2.2);
    }

    for (let i = effects.length - 1; i >= 0; i--) {
      effects[i].y -= 26 * dt;
      effects[i].life -= dt;
      if (effects[i].life <= 0) effects.splice(i, 1);
    }

    midHud.textContent = `기분 ${Math.round(mood)}% · ${score}점${combo >= 2 ? ` (${combo}연속)` : ""}`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;
    // 기분 75%+ 절정 구간: 꼬리 물음표(?) 연출 상태를 DOM 에도 반영 (QA·접근성)
    const isPeakNow = mood >= 75 && lookBackTimer <= 0;
    root.dataset.mood = String(Math.round(mood));
    root.dataset.peak = isPeakNow ? "1" : "0";
    root.dataset.lookBack = lookBackTimer > 0 ? "1" : "0";
    // 리듬 위상 0~1 (QA·접근성 — 0 또는 1 근처가 궁디 존에 리듬 원이 겹치는 순간)
    root.dataset.phase = ((beatClock % cfg.beatInterval) / cfg.beatInterval).toFixed(3);
    hint.textContent = isPeakNow
      ? "기분 최고! 꼬리 물음표(?) 발동! ♥ 골골송~"
      : lookBackTimer > 0
        ? "앗, 과연타/빗나감! 고양이가 뒤돌아봤어요"
        : "리듬 원이 맞춰질 때 꼬리 밑동(점선 원)을 톡톡! 너무 빠른 연타·빗나감 주의";

    if (timeLeft <= 0) finishGame();
  }

  function drawCat() {
    const moodRatio = Math.max(0, Math.min(1, mood / 100));
    const isPeak = mood >= 75 && lookBackTimer <= 0;
    const isAnnoyed = lookBackTimer > 0;
    const bounceY = patSquash * 4;

    c.save();

    // 바닥 그림자
    c.fillStyle = "rgba(75,52,30,0.16)";
    c.beginPath();
    c.ellipse(215, 206, 78, 13, 0, 0, Math.PI * 2);
    c.fill();

    // 꼬리 그리기 (기분에 따라 아래 -> 바짝 선다 -> 위쪽 물음표 '?' 모양)
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = palette.body;
    c.lineWidth = 13;

    const tailBaseX = 160;
    const tailBaseY = 152 + bounceY * 0.6;
    const wag = Math.sin(beatClock * (isPeak ? 9 : 4)) * (isPeak ? 5 : 3);

    c.beginPath();
    c.moveTo(tailBaseX, tailBaseY);

    if (isAnnoyed) {
      // 감점/긴장 상태: 꼬리를 아래로 내림
      c.quadraticCurveTo(122, 175, 104, 194);
    } else if (isPeak) {
      // 절정 구간: 꼬리가 바짝 서서 위쪽으로 둥글게 말리며 '물음표(?)' 모양 형성
      c.bezierCurveTo(
        142, 108,
        118, 62 + wag * 0.4,
        148, 48 + wag * 0.4
      );
      c.bezierCurveTo(
        176, 36 + wag * 0.4,
        178, 72 + wag * 0.4,
        156, 78 + wag * 0.4
      );
    } else {
      // 기분 게이지에 비례해 꼬리가 점점 바짝 섬
      const lift = moodRatio * 88;
      c.quadraticCurveTo(
        136,
        146 - lift * 0.55,
        132 + wag * 0.5,
        162 - lift
      );
    }
    c.stroke();

    // 꼬리 끝 포인트(물음표 점 느낌)
    if (isPeak) {
      c.fillStyle = "#f27894";
      c.beginPath();
      c.arc(tailBaseX - 4, tailBaseY - 14, 4, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // 고양이 몸통 (9차 — 실제 품종 수채화 스프라이트, 로드 전엔 도형 폴백 / 꼬리는 위에서 그린 연출 그대로)
    const drewSprite = drawBreedSprite(c, spriteImg, 224, 214 + bounceY, {
      width: 118,
      bounceAmp: 0,
      shadow: false,
    });
    if (!drewSprite) {
    // 고양이 몸통 (옆/뒷모습)
    c.save();
    c.translate(0, bounceY);

    // 뒷다리/앞다리
    c.fillStyle = palette.body;
    c.beginPath();
    c.ellipse(172, 192, 16, 12, 0, 0, Math.PI * 2);
    c.ellipse(252, 192, 15, 11, 0, 0, Math.PI * 2);
    c.fill();

    // 몸통 타원
    c.fillStyle = palette.body;
    c.beginPath();
    c.ellipse(214, 162, 54, 36, -0.05, 0, Math.PI * 2);
    c.fill();

    // 삼색이/줄무늬 포인트
    c.fillStyle = palette.stripe;
    c.globalAlpha = 0.35;
    c.beginPath();
    c.ellipse(202, 144, 10, 18, 0.2, 0, Math.PI * 2);
    c.ellipse(226, 142, 9, 17, 0.2, 0, Math.PI * 2);
    c.fill();
    if (palette.spot2) {
      c.fillStyle = palette.spot2;
      c.beginPath();
      c.ellipse(178, 150, 14, 15, -0.3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // 머리 (평소엔 앞쪽을 보고, 실수/연타 시 뒤를 살짝 돌아봄)
    const headX = isAnnoyed ? 246 : 262;
    const headY = isAnnoyed ? 132 : 138;
    c.fillStyle = palette.body;
    c.beginPath();
    c.arc(headX, headY, 26, 0, Math.PI * 2);
    c.fill();

    // 귀
    c.beginPath();
    c.moveTo(headX - 18, headY - 15);
    c.lineTo(headX - 24, headY - 36);
    c.lineTo(headX - 5, headY - 23);
    c.moveTo(headX + 6, headY - 23);
    c.lineTo(headX + 20, headY - 37);
    c.lineTo(headX + 21, headY - 14);
    c.fill();

    // 귀 안쪽
    c.fillStyle = palette.earInner;
    c.beginPath();
    c.moveTo(headX - 16, headY - 17);
    c.lineTo(headX - 20, headY - 31);
    c.lineTo(headX - 8, headY - 22);
    c.fill();

    // 눈 표정
    c.strokeStyle = "#2b1d12";
    c.fillStyle = "#2b1d12";
    c.lineWidth = 2.2;
    if (isAnnoyed) {
      // 살짝 돌아보며 찌푸린 눈
      c.beginPath();
      c.moveTo(headX - 14, headY - 4);
      c.lineTo(headX - 5, headY - 1);
      c.moveTo(headX + 4, headY - 1);
      c.lineTo(headX + 12, headY - 4);
      c.stroke();
      // 코/입
      c.fillStyle = "#e87e7e";
      c.beginPath();
      c.arc(headX - 1, headY + 4, 2.2, 0, Math.PI * 2);
      c.fill();
    } else if (isPeak) {
      // 황홀한 ^ ^ 눈
      c.beginPath();
      c.arc(headX + 4, headY - 2, 4, Math.PI, 0);
      c.stroke();
      c.beginPath();
      c.arc(headX + 15, headY - 2, 4, Math.PI, 0);
      c.stroke();
    } else {
      // 평온한 옆모습 눈
      c.beginPath();
      c.arc(headX + 11, headY - 2, 2.5, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
    }
    c.restore();
  }

  function drawRhythmTarget() {
    const phase = (beatClock % cfg.beatInterval) / cfg.beatInterval; // 0..1
    const ringRadius = target.r + (1 - phase) * 34;
    const distToBeat = Math.min(phase, 1 - phase) * cfg.beatInterval;
    const inSweet = distToBeat <= cfg.sweetHalfWindow;

    // 궁디 타깃 존 (점선 원)
    c.save();
    c.strokeStyle = inSweet ? "rgba(232,120,38,0.9)" : "rgba(155,112,66,0.5)";
    c.lineWidth = inSweet ? 2.8 : 1.8;
    c.setLineDash([5, 4]);
    c.beginPath();
    c.arc(target.x, target.y, target.r, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    // 수축하는 리듬 콤보 원
    c.strokeStyle = inSweet ? "rgba(255,136,48,0.95)" : "rgba(218,162,92,0.55)";
    c.lineWidth = inSweet ? 3.5 : 2;
    c.beginPath();
    c.arc(target.x, target.y, ringRadius, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = "rgba(110,72,36,0.72)";
    c.font = "bold 10px sans-serif";
    c.textAlign = "center";
    c.fillText("궁디 존", target.x, target.y + target.r + 13);
    c.restore();
  }

  function render() {
    // 9차 — 수채화 한지 따뜻한 아지트 처마 그늘 배경
    drawHanjiBackdrop(c, W, H, "warm");

    // 원형 러그
    c.fillStyle = "rgba(227,183,132,0.36)";
    c.beginPath();
    c.ellipse(215, 204, 138, 28, 0, 0, Math.PI * 2);
    c.fill();

    // 기분 게이지 바 (상단 내부)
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
    c.fillText(mood >= 75 ? "기분 최고! 꼬리 물음표(?) 발동!" : "기분 게이지", barX, barY + 21);

    drawCat();
    drawRhythmTarget();

    // 텍스트 & 하트 이펙트
    for (const ef of effects) {
      c.globalAlpha = Math.max(0, ef.life / ef.maxLife);
      c.fillStyle = ef.color;
      c.font = ef.kind === "heart" ? "bold 16px sans-serif" : "bold 13px sans-serif";
      c.textAlign = "center";
      c.fillText(ef.text, ef.x, ef.y);
      c.globalAlpha = 1;
    }
    // fx_kit 파티클·플로팅 텍스트·플래시 렌더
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
