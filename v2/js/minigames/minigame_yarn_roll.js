// minigame_yarn_roll.js — v4.0.3 실타래 굴리기 (알밤2호(@albam2ho9)님 비서 모듈 수령 → v2_rebuild 통합)
/**
 * 〈길냥이 메이커 2.0〉 미니게임: 실타래 굴리기 (minigame_yarn_roll.js)
 * - 도형 고양이 코드 0건 (수채화 스프라이트 _jump / _happy 전용)
 * - 점프/착지 스쿼시&틸트 물리 + 실타래 궤적·별빛·발바닥/파티클 이펙트
 * - minigame_fx_kit.js(한지 배경·fx 파티클·흔들림) / cat_voices.js(playCatVoice) 연동, difficulty 1~4, touch-action: none
 * - 규격: mount(container, ctx) / unmount() / 종료 시 ctx.done({ score, grade, bonus }) · v4.0 난이도 래퍼 호환
 */
import { drawHanjiBackdrop, createFxController, loadBreedSprite, breedSpritePrefix } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeCleanup = null;

const VALID_BREEDS = ["black", "brown", "calico", "cheese", "tabby", "tuxedo", "white"];
const POSES = ["happy", "hungry", "sleepy", "jump", "hunt", "angry"];

const DIFFICULTY_CONFIG = {
  1: { label: "새끼", yarnSpeed: 150, spawnInterval: 1.45, rewardMult: 1.0 },
  2: { label: "청소년", yarnSpeed: 185, spawnInterval: 1.2, rewardMult: 1.2 },
  3: { label: "어른", yarnSpeed: 220, spawnInterval: 1.0, rewardMult: 1.45 },
  4: { label: "성숙", yarnSpeed: 255, spawnInterval: 0.85, rewardMult: 1.75 }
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
    jump: () => tone(360, 0.09, "sine", 620, 0.15),
    land: () => tone(190, 0.06, "triangle", 130, 0.14),
    hitYarn: () => {
      tone(580, 0.08, "triangle", 880, 0.17);
      if (typeof voice === "function" && Math.random() < 0.4) voice("meow");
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
  if (score >= Math.round(280 * scale)) return "S";
  if (score >= Math.round(200 * scale)) return "A";
  if (score >= Math.round(120 * scale)) return "B";
  return "C";
}

function calcBonus(score, grade, mult) {
  const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.25 : grade === "B" ? 1.0 : 0.75;
  const base = Math.max(1, Math.round((score / 70) * mult * gradeMult));
  return {
    agility: base + 2,
    curiosity: Math.max(1, Math.round(base * 0.9)),
    stamina: Math.max(1, Math.round(base * 0.6)),
    coins: Math.max(5, Math.round((score / 10) * mult * gradeMult))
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
  root.dataset.minigame = "yarn_roll";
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
    "color:#3d2b24",
    "background:linear-gradient(180deg,#fff7f0 0%,#f8dfcc 100%)",
    "border:2px solid #deb69a",
    "border-radius:18px",
    "overflow:hidden",
    "box-shadow:0 12px 28px rgba(0,0,0,0.16)"
  ].join(";");

  const hud = document.createElement("div");
  hud.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:rgba(255,250,245,0.92);border-bottom:1.5px dashed #dfbea5;font-size:13px;font-weight:800;";
  const leftHud = document.createElement("span");
  const midHud = document.createElement("span");
  const rightHud = document.createElement("span");
  leftHud.textContent = `🧶 실타래 굴리기 (${cfg.label})`;
  midHud.textContent = "0점 · 0연속";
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
  hint.style.cssText = "padding:8px 12px;text-align:center;font-size:12px;color:#725344;background:#fdf2ea;border-top:1px solid #ead1bf;";
  hint.textContent = "화면을 탭해 점프! 공중이나 바닥에서 굴러오는 실타래를 팡팡 튕겨주세요";

  root.append(hud, canvas, hint);
  container.innerHTML = "";
  container.appendChild(root);

  const groundY = 210;
  const cat = { x: 108, y: groundY, vy: 0, onGround: true, size: 112 };

  let timeLeft = DURATION;
  let score = 0;
  let combo = 0;
  let spawnClock = 0.4;
  let finished = false;
  let rafId = 0;
  let lastTs = performance.now();

  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;

  const yarns = [];
  const yarnColors = ["#ff6b6b", "#ffa94d", "#4dabf7", "#da77f2"];
  const trails = [];
  const sparks = [];
  const pawStamps = [];
  const floatingTexts = [];

  function spawnBurst(x, y, color) {
    pawStamps.push({ x, y, rot: (Math.random() - 0.5) * 0.5, life: 0.5, maxLife: 0.5 });
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const spd = 65 + Math.random() * 85;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color: i % 2 === 0 ? "#ffd166" : color,
        life: 0.45 + Math.random() * 0.2,
        maxLife: 0.65
      });
    }
    fx.spawnBurst(x, y, "spark", 10);
    fx.triggerShake(3, 120);
  }

  function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 0.7, maxLife: 0.7 });
  }

  function jump() {
    if (finished) return;
    if (cat.onGround) {
      cat.vy = -415;
      cat.onGround = false;
      // 도약 스트레치
      scaleX = 0.84;
      scaleY = 1.22;
      tilt = -0.14;
      sfx.jump();
      pawStamps.push({ x: cat.x, y: groundY + 4, rot: 0, life: 0.45, maxLife: 0.45 });
    } else if (cat.vy > -120) {
      // 공중 2단 살짝 튕기기
      cat.vy = -310;
      scaleX = 0.88;
      scaleY = 1.16;
      tilt = -0.1;
      sfx.jump();
    }
  }

  function spawnYarn() {
    const isHigh = Math.random() < 0.42;
    const color = yarnColors[Math.floor(Math.random() * yarnColors.length)];
    yarns.push({
      x: W + 28,
      y: isHigh ? groundY - 72 : groundY - 22,
      vx: -cfg.yarnSpeed * (0.9 + Math.random() * 0.25),
      vy: 0,
      r: 18,
      rot: 0,
      color,
      bounced: false
    });
  }

  function update(dt) {
    fx.updateFx(dt);
    timeLeft = Math.max(0, timeLeft - dt);
    spawnClock -= dt;
    if (spawnClock <= 0) {
      spawnClock = cfg.spawnInterval * (0.78 + Math.random() * 0.4);
      spawnYarn();
    }

    // 고양이 점프 물리
    cat.vy += 1180 * dt;
    cat.y += cat.vy * dt;
    if (cat.y >= groundY) {
      if (!cat.onGround) {
        // 착지 스쿼시
        scaleX = 1.24;
        scaleY = 0.78;
        tilt = 0.08;
        sfx.land();
      }
      cat.y = groundY;
      cat.vy = 0;
      cat.onGround = true;
    }

    const damp = Math.min(1, dt * 11);
    scaleX += (1 - scaleX) * damp;
    scaleY += (1 - scaleY) * damp;
    tilt += (0 - tilt) * damp;

    // 실타래 이동 & 충돌(통통 튕기기)
    for (let i = yarns.length - 1; i >= 0; i--) {
      const yItem = yarns[i];
      yItem.x += yItem.vx * dt;
      yItem.y += yItem.vy * dt;
      if (yItem.bounced) yItem.vy += 650 * dt;
      yItem.rot += (yItem.vx < 0 ? -1 : 1) * 6 * dt;

      trails.push({ x: yItem.x, y: yItem.y, color: yItem.color, life: 0.35, maxLife: 0.35 });

      if (!yItem.bounced) {
        const catCenterY = cat.y - 44;
        const dist = Math.hypot(yItem.x - cat.x, yItem.y - catCenterY);
        if (dist < 46) {
          yItem.bounced = true;
          yItem.vx = Math.abs(yItem.vx) * 1.15;
          yItem.vy = -290;
          combo += 1;
          const pts = Math.round((24 + Math.min(20, combo * 2)) * cfg.rewardMult);
          score += pts;
          scaleX = 1.2;
          scaleY = 0.82;
          tilt = 0.14;
          sfx.hitYarn();
          spawnBurst(yItem.x, yItem.y, yItem.color);
          addFloatingText(yItem.x, yItem.y - 24, `팡! +${pts}`, "#d9480f");
        }
      }

      if (yItem.x < -40 || yItem.x > W + 60 || yItem.y > H + 40) {
        if (!yItem.bounced && yItem.x < -40) combo = 0;
        yarns.splice(i, 1);
      }
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].life -= dt;
      if (trails[i].life <= 0) trails.splice(i, 1);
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
      floatingTexts[i].y -= 26 * dt;
      floatingTexts[i].life -= dt;
      if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    midHud.textContent = `${score}점 · ${combo}연속`;
    rightHud.textContent = `${timeLeft.toFixed(1)}s`;

    if (timeLeft <= 0) finishGame();
  }

  function render() {
    c.clearRect(0, 0, W, H);
    fx.applyShake(c);

    // 수채화 한지 배경
    drawHanjiBackdrop(c, W, H, "warm");

    // 바닥 마루
    c.fillStyle = "#e8c4a6";
    c.fillRect(0, groundY + 12, W, H - groundY);
    c.strokeStyle = "#cfa27e";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, groundY + 12);
    c.lineTo(W, groundY + 12);
    c.stroke();

    // 실타래 궤적 (풀리는 실선)
    for (const tr of trails) {
      c.save();
      c.globalAlpha = Math.max(0, tr.life / tr.maxLife) * 0.55;
      c.fillStyle = tr.color;
      c.beginPath();
      c.arc(tr.x, tr.y, 4, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 발바닥 도장
    for (const pw of pawStamps) {
      c.save();
      c.globalAlpha = Math.max(0, pw.life / pw.maxLife) * 0.85;
      c.translate(pw.x, pw.y);
      c.rotate(pw.rot);
      c.font = "18px sans-serif";
      c.textAlign = "center";
      c.fillText("🐾", 0, 0);
      c.restore();
    }

    // 고양이 그림자
    const heightRatio = Math.max(0.45, 1 - (groundY - cat.y) / 180);
    c.fillStyle = "rgba(90,56,34,0.18)";
    c.beginPath();
    c.ellipse(cat.x, groundY + 14, 42 * heightRatio * scaleX, 8 * heightRatio, 0, 0, Math.PI * 2);
    c.fill();

    // 수채화 고양이 스프라이트 (_jump / _happy)
    const pose = cat.onGround ? "happy" : "jump";
    const img = sprites[pose] || sprites.happy;

    c.save();
    c.translate(cat.x, cat.y + 8);
    c.rotate(tilt);
    c.scale(scaleX, scaleY);
    // 수채화 스프라이트 (원본 비율 유지 · 발바닥 기준)
    drawSpriteFit(c, img, 0, 0, cat.size, cat.size * 1.2);
    c.restore();

    // 굴러가는 실타래 소품
    for (const yItem of yarns) {
      c.save();
      c.translate(yItem.x, yItem.y);
      c.rotate(yItem.rot);
      c.fillStyle = yItem.color;
      c.beginPath();
      c.arc(0, 0, yItem.r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.65)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-12, -6);
      c.lineTo(12, 6);
      c.moveTo(-10, 8);
      c.lineTo(10, -8);
      c.stroke();
      c.restore();
    }

    // 별빛 스파크
    for (const sp of sparks) {
      c.save();
      c.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      c.fillStyle = sp.color;
      c.font = "bold 14px sans-serif";
      c.textAlign = "center";
      c.fillText("✦", sp.x, sp.y);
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
    jump();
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