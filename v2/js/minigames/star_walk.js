// star_walk.js — 미니게임: 밤 산책 별 모으기 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 미니게임 1: 밤 산책 별 모으기 (minigame_star_walk.js)
 * - 규격: mount(container, ctx) -> cleanup function, 종료 시 ctx.done({ score, grade, bonus })
 * - 바닐라 Canvas + WebAudio API 내장 (모바일 터치/드래그/키보드 모두 지원)
 * 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트·화면 흔들림) + cat_voices 연동
 */
import { drawHanjiBackdrop, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

export function mount(container, ctx = {}) {
  const DURATION_SEC = 15;
  let score = 0;
  let combo = 0;
  let timeLeft = DURATION_SEC;
  let ended = false;
  let rafId = null;
  let lastTs = 0;
  let spawnTimer = 0;

  // WebAudio 효과음 헬퍼
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  function ensureAudio() {
    if (!AudioCtx) return null;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function playTone(freq, duration = 0.09, type = "sine", gainVal = 0.12) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
  const sfx = {
    star: (c) => playTone(520 + Math.min(c, 10) * 35, 0.09, "triangle", 0.13),
    gold: () => {
      playTone(784, 0.08, "sine", 0.14);
      setTimeout(() => playTone(1046, 0.14, "sine", 0.14), 65);
    },
    hit: () => playTone(170, 0.16, "sawtooth", 0.1),
    finish: () => {
      playTone(523, 0.09, "triangle", 0.12);
      setTimeout(() => playTone(659, 0.09, "triangle", 0.12), 80);
      setTimeout(() => playTone(784, 0.18, "triangle", 0.14), 160);
    }
  };

  // DOM 구성
  container.innerHTML = "";
  const root = document.createElement("div");
  root.style.cssText =
    "position:relative;width:100%;max-width:420px;margin:0 auto;aspect-ratio:3/4;background:#131b36;border-radius:16px;overflow:hidden;user-select:none;touch-action:none;font-family:sans-serif;color:#fff;";

  const hud = document.createElement("div");
  hud.style.cssText =
    "position:absolute;top:10px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;z-index:2;font-weight:700;font-size:14px;text-shadow:0 1px 4px rgba(0,0,0,0.6);pointer-events:none;";
  const scoreEl = document.createElement("span");
  const timerEl = document.createElement("span");
  scoreEl.textContent = "점수 0";
  timerEl.textContent = "15.0s";
  hud.append(scoreEl, timerEl);

  const hint = document.createElement("div");
  hint.style.cssText =
    "position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:12px;opacity:0.75;z-index:2;pointer-events:none;";
  hint.textContent = "화면 좌우 터치 또는 드래그로 별과 간식을 받아내세요!";

  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%;";
  root.append(hud, hint, canvas);
  container.appendChild(root);

  const c2d = canvas.getContext("2d");
  // 9차 — fx 키트 + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let spriteImg = null;
  loadBreedSprite(ctx.breed || ctx.sprite || "cheese", "jump").then((img) => {
    spriteImg = img;
  });
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: typeof ctx.sfxVolume === "number" ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8, muted: false }).catch(() => {});
    } catch (err) {
      /* 무시 */
    }
  };
  let width = 360;
  let height = 480;

  function resize() {
    const rect = root.getBoundingClientRect();
    width = Math.max(240, rect.width || 360);
    height = Math.max(320, rect.height || 480);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // 게임 상태
  const cat = { x: width / 2, y: height - 58, w: 56, h: 36, targetX: null };
  const input = { left: false, right: false };
  const items = []; // { x, y, vy, r, kind }
  const popups = []; // { x, y, text, color, life }
  const bgStars = Array.from({ length: 28 }, () => ({
    x: Math.random() * width,
    y: Math.random() * (height * 0.78),
    r: 1 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2
  }));

  function spawnItem() {
    const roll = Math.random();
    let kind = "star";
    if (roll > 0.88) kind = "pinecone";
    else if (roll > 0.74) kind = "treat";
    else if (roll > 0.62) kind = "gold";

    items.push({
      x: 24 + Math.random() * (width - 48),
      y: -20,
      vy: 155 + Math.random() * 115 + (DURATION_SEC - timeLeft) * 5,
      r: kind === "gold" || kind === "treat" ? 17 : 15,
      kind
    });
  }

  function addPopup(x, y, text, color) {
    // 9차 — fx_kit 플로팅 텍스트
    fx.spawnFloatingText(x, y, text, color, 15);
  }

  // 입력 핸들러 (좌우 터치 + 드래그 + 키보드)
  let activePointerId = null;
  function updatePointer(e) {
    const rect = root.getBoundingClientRect();
    const px = e.clientX - rect.left;
    if (Math.abs(px - cat.x) > 12) {
      cat.targetX = Math.max(cat.w / 2, Math.min(width - cat.w / 2, px));
    }
    input.left = px < width / 2;
    input.right = px >= width / 2;
  }

  function onPointerDown(e) {
    ensureAudio();
    activePointerId = e.pointerId;
    updatePointer(e);
  }
  function onPointerMove(e) {
    if (activePointerId === e.pointerId) updatePointer(e);
  }
  function onPointerUp(e) {
    if (activePointerId === e.pointerId) {
      activePointerId = null;
      cat.targetX = null;
      input.left = false;
      input.right = false;
    }
  }
  function onKeyDown(e) {
    if (e.key === "ArrowLeft" || e.key === "a") input.left = true;
    if (e.key === "ArrowRight" || e.key === "d") input.right = true;
  }
  function onKeyUp(e) {
    if (e.key === "ArrowLeft" || e.key === "a") input.left = false;
    if (e.key === "ArrowRight" || e.key === "d") input.right = false;
  }

  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("resize", resize);

  function computeResult() {
    const grade = score >= 280 ? "S" : score >= 190 ? "A" : score >= 100 ? "B" : "C";
    const mult = grade === "S" ? 3 : grade === "A" ? 2 : 1;
    return {
      score,
      grade,
      bonus: {
        coins: Math.max(10, Math.round(score / 4)),
        stats: {
          curiosity: 2 + mult,
          bond: 1 + mult,
          stamina: grade === "S" ? 4 : 2
        }
      }
    };
  }

  function finishGame() {
    if (ended) return;
    ended = true;
    sfx.finish();
    cancelAnimationFrame(rafId);
    const result = computeResult();
    if (typeof ctx.done === "function") {
      ctx.done(result);
    }
  }

  function step(ts) {
    if (ended) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    timeLeft = Math.max(0, timeLeft - dt);
    timerEl.textContent = `${timeLeft.toFixed(1)}s`;
    fx.updateFx(dt);
    if (timeLeft <= 0) {
      draw(ts);
      finishGame();
      return;
    }

    // 고양이 이동
    const speed = 340;
    if (cat.targetX !== null) {
      const diff = cat.targetX - cat.x;
      const move = Math.sign(diff) * Math.min(Math.abs(diff), speed * 1.4 * dt);
      cat.x += move;
    } else {
      if (input.left) cat.x -= speed * dt;
      if (input.right) cat.x += speed * dt;
    }
    cat.x = Math.max(cat.w / 2 + 6, Math.min(width - cat.w / 2 - 6, cat.x));

    // 스폰
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = 0.42 + Math.random() * 0.28;
    }

    // 아이템 이동 & 충돌
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;

      const hitX = Math.abs(it.x - cat.x) < cat.w * 0.52 + it.r * 0.5;
      const hitY = Math.abs(it.y - cat.y) < cat.h * 0.55 + it.r * 0.5;
      if (hitX && hitY) {
        if (it.kind === "pinecone") {
          combo = 0;
          score = Math.max(0, score - 10);
          sfx.hit();
          say("hiss");
          fx.triggerShake(5, 180);
          fx.spawnBurst(it.x, it.y, "dust", 9);
          addPopup(it.x, cat.y - 24, "-10 앗!", "#ff7675");
        } else if (it.kind === "gold") {
          combo += 1;
          const pts = 25 + Math.min(combo, 8) * 2;
          score += pts;
          sfx.gold();
          if (combo % 3 === 0) say("meow");
          fx.spawnBurst(it.x, it.y, "star", 14);
          fx.triggerShake(2.5, 120);
          addPopup(it.x, cat.y - 24, `+${pts} ✨`, "#ffeaa7");
        } else if (it.kind === "treat") {
          combo += 1;
          const pts = 20 + Math.min(combo, 8) * 2;
          score += pts;
          sfx.gold();
          fx.spawnBurst(it.x, it.y, "heart", 10);
          addPopup(it.x, cat.y - 24, `+${pts} 🐟`, "#81ecec");
        } else {
          combo += 1;
          const pts = 10 + Math.min(combo, 6);
          score += pts;
          sfx.star(combo);
          fx.spawnBurst(it.x, it.y, "spark", 8);
          addPopup(it.x, cat.y - 24, `+${pts}`, "#ffd32a");
        }
        scoreEl.textContent = `점수 ${score}${combo >= 3 ? ` (${combo}콤보!)` : ""}`;
        items.splice(i, 1);
        continue;
      }

      if (it.y > height + 30) {
        items.splice(i, 1);
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 36 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }

    draw(ts);
    rafId = requestAnimationFrame(step);
  }

  function draw(ts) {
    // 9차 — 수채화 한지 밤하늘 테마 배경
    drawHanjiBackdrop(c2d, width, height, "night");

    // 반짝이는 배경 별
    bgStars.forEach((s) => {
      const a = 0.35 + 0.45 * Math.sin(ts * 0.003 + s.phase);
      c2d.fillStyle = `rgba(255,255,230,${a.toFixed(2)})`;
      c2d.beginPath();
      c2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      c2d.fill();
    });

    // 바닥 골목 실루엣
    c2d.fillStyle = "rgba(17, 23, 42, 0.72)";
    c2d.fillRect(0, height - 38, width, 38);

    // 떨어지는 아이템
    c2d.textAlign = "center";
    c2d.textBaseline = "middle";
    for (const it of items) {
      c2d.font = `${it.r * 1.7}px sans-serif`;
      const icon =
        it.kind === "gold" ? "🌟" : it.kind === "treat" ? "🐟" : it.kind === "pinecone" ? "🌰" : "⭐";
      c2d.fillText(icon, it.x, it.y);
    }

    // 고양이 캐릭터 (9차 — 실제 품종 수채화 스프라이트, 로드 전엔 도형 폴백)
    const cx = cat.x;
    const cy = cat.y;
    const moving = cat.targetX !== null || input.left || input.right;
    const drewSprite = drawBreedSprite(c2d, spriteImg, cx, cy + 26, {
      width: 86,
      bounceAmp: moving ? 4 : 1.5,
      bouncePhase: ts * 0.008,
      flipX: cat.targetX !== null && cat.targetX < cat.x,
    });
    if (!drewSprite) {
      c2d.fillStyle = "#f7b267";
      c2d.beginPath();
      c2d.ellipse(cx, cy + 4, 24, 15, 0, 0, Math.PI * 2);
      c2d.fill();
      // 귀
      c2d.beginPath();
      c2d.moveTo(cx - 18, cy - 4);
      c2d.lineTo(cx - 12, cy - 20);
      c2d.lineTo(cx - 3, cy - 8);
      c2d.moveTo(cx + 18, cy - 4);
      c2d.lineTo(cx + 12, cy - 20);
      c2d.lineTo(cx + 3, cy - 8);
      c2d.fill();
      // 눈
      c2d.fillStyle = "#1e272e";
      c2d.beginPath();
      c2d.arc(cx - 8, cy + 2, 2.4, 0, Math.PI * 2);
      c2d.arc(cx + 8, cy + 2, 2.4, 0, Math.PI * 2);
      c2d.fill();
    }

    // 플로팅 팝업(빈 배열) — 9차부터 fx_kit 플로팅 텍스트로 그린다
    for (const p of popups) {
      c2d.globalAlpha = Math.max(0, p.life / 0.65);
      c2d.fillStyle = p.color;
      c2d.font = "bold 15px sans-serif";
      c2d.fillText(p.text, p.x, p.y);
      c2d.globalAlpha = 1;
    }
    // fx_kit 파티클·플로팅 텍스트 렌더
    fx.renderFx(c2d, width, height);
  }

  rafId = requestAnimationFrame(step);

  return function unmount() {
    ended = true;
    cancelAnimationFrame(rafId);
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("resize", resize);
    if (audioCtx) audioCtx.close().catch(() => {});
  };
}
