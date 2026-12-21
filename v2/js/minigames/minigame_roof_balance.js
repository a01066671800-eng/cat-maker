// minigame_roof_balance.js — v4.0.3 지붕 위 균형 잡기 (알밤2호(@albam2ho9)님 비서 모듈 수령 → v2_rebuild 통합)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 지붕 위 균형 잡기 (minigame_roof_balance.js)
 * - 도형 고양이 코드 0건 (수채화 스프라이트 _hunt / _jump / _angry 전용)
 * - 균형 기울기 연동 + 스쿼시&틸트 물리 + 별빛 스파크·충격파 이펙트
 * - minigame_fx_kit.js(한지 배경·fx 파티클·흔들림) / cat_voices.js(playCatVoice) 연동, difficulty 1~4, touch-action: none
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus }) · v4.0 난이도 래퍼 호환
 */
import { drawHanjiBackdrop, createFxController, loadBreedSprite, breedSpritePrefix } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const VALID_BREEDS = ["black", "brown", "calico", "cheese", "tabby", "tuxedo", "white"];
const POSES = ["happy", "hungry", "sleepy", "jump", "hunt", "angry"];

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", gustStrength: 0.72, gustInterval: 2.3, safeLimit: 0.86, rewardMult: 1.0 },
  2: { label: "청소년", gustStrength: 0.95, gustInterval: 1.9, safeLimit: 0.80, rewardMult: 1.2 },
  3: { label: "어른", gustStrength: 1.18, gustInterval: 1.55, safeLimit: 0.74, rewardMult: 1.45 },
  4: { label: "성숙", gustStrength: 1.42, gustInterval: 1.25, safeLimit: 0.68, rewardMult: 1.75 }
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

  function tone(freq, duration = 0.08, type = "sine", slideTo = null, gainScale = 0.15) {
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
    nudge: () => tone(480, 0.06, "triangle", 620, 0.14),
    star: () => {
      tone(660, 0.07, "sine", 990, 0.15);
      if (typeof voice === "function" && Math.random() < 0.35) voice("meow");
    },
    wobble: () => {
      tone(240, 0.14, "sawtooth", 150, 0.12);
      if (typeof voice === "function") voice("growl");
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
  const scale = 1 + (difficulty - 1) * 0.15;
  if (score >= Math.round(300 * scale)) return "S";
  if (score >= Math.round(210 * scale)) return "A";
  if (score >= Math.round(130 * scale)) return "B";
  return "C";
}

function calcBonus(score, grade, mult) {
  const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.25 : grade === "B" ? 1.0 : 0.75;
  const base = Math.max(1, Math.round((score / 75) * mult * gradeMult));
  return {
    agility: base + 2,
    courage: Math.max(1, Math.round(base * 0.9)),
    stamina: Math.max(1, Math.round(base * 0.6)),
    coins: Math.max(5, Math.round((score / 11) * mult * gradeMult))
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
  root.dataset.minigame = "roof_balance";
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
    "color:#2a2c3c",
    "background:linear-gradient(180deg,#e9f1ff 0%,#fbe8d3 100%)",
    "border:2px solid #b8c4dc",
    "border-radius:18px",
    "overflow:hidden",
    "box-shadow:0 12px 28px rgba(0,0,0,0.16)"
  ].join(";");

  const hud = document.createElement("div");
  hud.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(255,255,255,0.88);border-bottom:1.5px dashed #c4cce0;font-size:13px;font-weight:800;";
  const leftHud = document.createElement("span");
  const midHud = document.createElement("span");
  const rightHud = document.createElement("span");
  leftHud.textContent = `🌙 지붕 위 균형 (${cfg.label})`;
  midHud.textContent = "0점 · 안정";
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
  hint.style.cssText = "padding:8px 12px;text-align:center;font-size:12px;color:#4a5268;background:#f4f7fc;border-top:1px solid #d8e0ee;";
  hint.textContent = "화면 왼쪽/오른쪽을 톡톡 터치해 기우는 방향 반대로 균형을 잡아주세요!";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  let timeLeft = DURATION;
  let balance = 0; // -1(좌) ~ +1(우)
  let balanceVel = 0;
  let score = 0;
  let scoreTick = 0;
  let gustClock = 0.8;
  let windDir = 0;
  let windLabelTimer = 0;
  let jumpTimer = 0;
  let angryTimer = 0;
  let shakeTime = 0;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();

  let scaleX = 1;
  let scaleY = 1;
  let extraTilt = 0;

  const shockwaves = [];
  const sparks = [];
  const floatingTexts = [];

  function spawnEffect(x, y, color = "#ffd166", count = 8) {
    shockwaves.push({ x, y, r: 8, maxR: 44, life: 0.34, maxLife: 0.34, color });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 50 + Math.random() * 75;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color: i % 2 === 0 ? "#ffd166" : "#74c0fc",
        life: 0.45 + Math.random() * 0.2,
        maxLife: 0.65
      });
    }
    fx.spawnBurst(x, y, "spark", count);
  }

  function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 0.7, maxLife: 0.7 });
  }

  function nudge(dir, tapX, tapY) {
    if (finished) return;
    balanceVel += dir * 1.15;
    scaleX = 1.18;
    scaleY = 0.84;
    extraTilt = dir * 0.14;
    jumpTimer = 0.24;
    sfx.nudge();
    spawnEffect(tapX, tapY, "#74c0fc", 6);

    // 위기 순간 중앙 쪽으로 멋지게 복구하면 보너스
    if (Math.abs(balance) >= 0.45 && Math.sign(balance) !== dir) {
      const bonusPts = Math.round(22 * cfg.rewardMult);
      score += bonusPts;
      sfx.star();
      spawnEffect(W / 2, 130, "#ffd166", 10);
      addFloatingText(W / 2, 86, `나이스 균형! +${bonusPts}`, "#d97706");
    }
  }

  function update(dt) {
    fx.updateFx(dt);
    timeLeft = Math.max(0, timeLeft - dt);
    gustClock -= dt;
    if (windLabelTimer > 0) windLabelTimer = Math.max(0, windLabelTimer - dt);
    if (jumpTimer > 0) jumpTimer = Math.max(0, jumpTimer - dt);
    if (angryTimer > 0) angryTimer = Math.max(0, angryTimer - dt);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    if (gustClock <= 0) {
      gustClock = cfg.gustInterval * (0.8 + Math.random() * 0.4);
      windDir = Math.random() < 0.5 ? -1 : 1;
      windLabelTimer = 0.9;
      balanceVel += windDir * cfg.gustStrength;
    }

    // 불안정 중력 토크
    balanceVel += balance * 1.15 * dt;
    balanceVel *= Math.pow(0.28, dt);
    balance += balanceVel * dt;

    // 스프링 복원
    const damp = Math.min(1, dt * 11);
    scaleX += (1 - scaleX) * damp;
    scaleY += (1 - scaleY) * damp;
    extraTilt += (0 - extraTilt) * damp;

    if (Math.abs(balance) > cfg.safeLimit) {
      balance = Math.sign(balance) * cfg.safeLimit * 0.65;
      balanceVel = -Math.sign(balance) * 0.3;
      score = Math.max(0, score - 15);
      angryTimer = 0.6;
      shakeTime = 0.24;
      scaleX = 0.86;
      scaleY = 1.16;
      sfx.wobble();
      spawnEffect(W / 2, 138, "#ff6b6b", 8);
      addFloatingText(W / 2, 92, "휘청! -15", "#c92a2a");
      fx.triggerShake(6, 220);
    }

    scoreTick += dt;
    if (scoreTick >= 0.45) {
      scoreTick = 0;
      const centerBonus = Math.abs(balance) < 0.25 ? 12 : Math.abs(balance) < 0.5 ? 8 : 4;
      score += Math.round(centerBonus * cfg.rewardMult);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      sw.r = 8 + (sw.maxR - 8) * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 110 * dt;
      sp.life -= dt;
      if (sp.life <= 0) sparks.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].y -= 26 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    const stateTxt = Math.abs(balance) < 0.3 ? "안정" : Math.abs(balance) < 0.58 ? "주의" : "위험!";
    midHud.textContent = `${score}점 · ${stateTxt}`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;

    if (timeLeft <= 0) finishGame();
  }

  function render() {
    c.save();
    c.clearRect(0, 0, W, H);
    if (shakeTime > 0) {
      c.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }
    fx.applyShake(c);

    // 수채화 한지 밤 테마 배경
    drawHanjiBackdrop(c, W, H, "night");

    // 초승달 & 별빛
    c.fillStyle = "rgba(255,243,191,0.9)";
    c.beginPath();
    c.arc(64, 48, 16, 0, Math.PI * 2);
    c.fill();

    // 기와 지붕 용마루
    c.fillStyle = "#4b4e5d";
    c.beginPath();
    c.moveTo(0, H);
    c.lineTo(0, 212);
    c.quadraticCurveTo(W / 2, 168, W, 212);
    c.lineTo(W, H);
    c.closePath();
    c.fill();

    c.strokeStyle = "#8a8f9e";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 212);
    c.quadraticCurveTo(W / 2, 168, W, 212);
    c.stroke();

    // 균형 게이지 바
    const barW = 240;
    const barX = (W - barW) / 2;
    const barY = 22;
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.fillRect(barX, barY, barW, 10);
    c.fillStyle = "rgba(105,219,124,0.6)";
    c.fillRect(barX + barW * 0.35, barY, barW * 0.3, 10);
    const markerX = barX + barW * (0.5 + (balance / cfg.safeLimit) * 0.48);
    c.fillStyle = Math.abs(balance) > cfg.safeLimit * 0.7 ? "#ff6b6b" : "#ffd166";
    c.beginPath();
    c.arc(markerX, barY + 5, 7, 0, Math.PI * 2);
    c.fill();

    if (windLabelTimer > 0) {
      c.fillStyle = "rgba(224,242,254,0.95)";
      c.font = "bold 12px sans-serif";
      c.textAlign = "center";
      c.fillText(windDir < 0 ? "💨 왼쪽 돌풍!" : "돌풍 오른쪽! 💨", W / 2, 52);
    }

    // 수채화 고양이 스프라이트 (_hunt / _jump / _angry)
    let pose = "hunt";
    if (angryTimer > 0) pose = "angry";
    else if (jumpTimer > 0) pose = "jump";

    const img = sprites[pose] || sprites.hunt;
    const catX = W / 2 + balance * 46;
    const catY = 184;
    const catSize = 118;

    c.save();
    c.translate(catX, catY);
    c.rotate(balance * 0.48 + extraTilt);
    c.scale(scaleX, scaleY);
    // 수채화 스프라이트 (원본 비율 유지 · 발바닥 기준)
    drawSpriteFit(c, img, 0, 10, catSize + 8, catSize * 1.17);
    c.restore();

    // 좌/우 터치 가이드 버튼 표시
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.fillRect(14, 198, 66, 36);
    c.fillRect(W - 80, 198, 66, 36);
    c.fillStyle = "#fff";
    c.font = "bold 13px sans-serif";
    c.textAlign = "center";
    c.fillText("◀ 왼쪽", 47, 221);
    c.fillText("오른쪽 ▶", W - 47, 221);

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

    for (const sp of sparks) {
      c.save();
      c.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      c.fillStyle = sp.color;
      c.font = "bold 14px sans-serif";
      c.textAlign = "center";
      c.fillText("✦", sp.x, sp.y);
      c.restore();
    }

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
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    nudge(x < W / 2 ? -1 : 1, x, y);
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