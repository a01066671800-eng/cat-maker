// mouse_combo.js — 미니게임: 쥐잡기 콤보 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 미니게임 2: 쥐잡기 콤보 (minigame_mouse_combo.js)
 * - 규격: mount(container, ctx) -> cleanup function, 종료 시 ctx.done({ score, grade, bonus })
 * - 바닐라 DOM + WebAudio API 내장 (3×3 구멍 연속 터치 콤보)
 * - 9차 — minigame_fx_kit(한지 배경 dataURL·품종 스프라이트) + cat_voices 연동
 */
import { hanjiBackdropDataUrl, spriteUrlFor } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

export function mount(container, ctx = {}) {
  const DURATION_SEC = 15;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let timeLeft = DURATION_SEC;
  let ended = false;
  let tickTimer = null;
  let spawnTimer = null;

  // WebAudio 효과음
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;
  function ensureAudio() {
    if (!AudioCtx) return null;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.13) {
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
    catch: (c) => playTone(440 + Math.min(c, 12) * 32, 0.08, "triangle", 0.14),
    golden: () => {
      playTone(880, 0.07, "sine", 0.14);
      setTimeout(() => playTone(1174, 0.12, "sine", 0.14), 55);
    },
    decoy: () => playTone(155, 0.18, "sawtooth", 0.11),
    finish: () => {
      playTone(523, 0.09, "triangle", 0.12);
      setTimeout(() => playTone(659, 0.09, "triangle", 0.12), 80);
      setTimeout(() => playTone(784, 0.18, "triangle", 0.14), 160);
    }
  };

  // DOM 구성
  container.innerHTML = "";
  const root = document.createElement("div");
  const hanjiUrl = hanjiBackdropDataUrl(390, 420, "warm");
  root.style.cssText =
    "position:relative;width:100%;max-width:420px;margin:0 auto;padding:16px;box-sizing:border-box;" +
    (hanjiUrl ? `background:url(${hanjiUrl}) center/cover;` : "background:linear-gradient(180deg,#fdf6e3,#f4e4c1);") +
    "border-radius:16px;user-select:none;touch-action:manipulation;font-family:sans-serif;color:#4a3728;";

  // 9차 — 실제 품종 수채화 고양이 (fx 키트 스프라이트 규칙)
  const catImg = document.createElement("img");
  catImg.className = "mg-fx-cat";
  catImg.src = spriteUrlFor(ctx.breed || ctx.sprite || "cheese", "hunt");
  catImg.alt = "";
  catImg.style.cssText =
    "position:absolute;right:8px;top:2px;width:66px;height:auto;pointer-events:none;opacity:0.95;filter:drop-shadow(0 3px 4px rgba(60,40,20,0.22));";
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: typeof ctx.sfxVolume === "number" ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8, muted: false }).catch(() => {});
    } catch (err) {
      /* 무시 */
    }
  };
  function floatText(x, y, text, color) {
    const sp = document.createElement("span");
    sp.textContent = text;
    sp.style.cssText =
      `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);font-weight:900;font-size:17px;color:${color};` +
      "text-shadow:0 1px 0 rgba(255,255,255,0.85);pointer-events:none;z-index:5;transition:transform 0.55s ease-out,opacity 0.55s ease-out;";
    root.appendChild(sp);
    requestAnimationFrame(() => {
      sp.style.transform = "translate(-50%,-130%) scale(1.15)";
      sp.style.opacity = "0";
    });
    setTimeout(() => sp.remove(), 600);
  }

  const hud = document.createElement("div");
  hud.style.cssText =
    "display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px;margin-bottom:12px;";
  const scoreEl = document.createElement("span");
  const comboEl = document.createElement("span");
  const timerEl = document.createElement("span");
  scoreEl.textContent = "점수 0";
  comboEl.textContent = "0 콤보";
  comboEl.style.color = "#d35400";
  timerEl.textContent = "15.0s";
  hud.append(scoreEl, comboEl, timerEl);

  const grid = document.createElement("div");
  grid.style.cssText =
    "display:grid;grid-template-columns:repeat(3,1fr);gap:12px;aspect-ratio:1/1;width:100%;";

  const holes = Array.from({ length: 9 }, (_, idx) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.style.cssText =
      "position:relative;border:none;border-radius:50%;background:radial-gradient(circle at 50% 60%,#3b2b1d 55%,#5a4330 100%);box-shadow:inset 0 6px 10px rgba(0,0,0,0.45);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:34px;padding:0;overflow:hidden;outline:none;-webkit-tap-highlight-color:transparent;";

    const target = document.createElement("span");
    target.style.cssText =
      "display:inline-block;transform:translateY(34px) scale(0.7);opacity:0;transition:transform 0.1s ease-out,opacity 0.1s ease-out;pointer-events:none;";

    const pop = document.createElement("span");
    pop.style.cssText =
      "position:absolute;top:6px;left:0;right:0;text-align:center;font-size:13px;font-weight:800;opacity:0;pointer-events:none;transition:opacity 0.25s,transform 0.25s;";

    cell.append(target, pop);
    grid.appendChild(cell);

    return {
      idx,
      cell,
      target,
      pop,
      activeKind: null, // "mouse" | "golden" | "decoy" | null
      hideTimeout: null
    };
  });

  const footer = document.createElement("div");
  footer.style.cssText =
    "margin-top:12px;text-align:center;font-size:12px;color:#7f6349;";
  footer.textContent = "장난감 쥐(🐭/✨)를 빠르게 터치! 🌵 선인장은 피하세요!";

  root.append(catImg, hud, grid, footer);
  container.appendChild(root);

  function showPopup(hole, text, color) {
    hole.pop.textContent = text;
    hole.pop.style.color = color;
    hole.pop.style.opacity = "1";
    hole.pop.style.transform = "translateY(-6px)";
    setTimeout(() => {
      hole.pop.style.opacity = "0";
      hole.pop.style.transform = "translateY(-14px)";
    }, 240);
  }

  function hideHole(hole) {
    hole.activeKind = null;
    hole.target.style.transform = "translateY(34px) scale(0.7)";
    hole.target.style.opacity = "0";
    if (hole.hideTimeout) {
      clearTimeout(hole.hideTimeout);
      hole.hideTimeout = null;
    }
  }

  function popHole(hole) {
    if (ended || hole.activeKind) return;
    const roll = Math.random();
    let kind = "mouse";
    let icon = "🐭";
    let stayMs = Math.max(520, 920 - (DURATION_SEC - timeLeft) * 20);

    if (roll > 0.84) {
      kind = "decoy";
      icon = "🌵";
      stayMs = 780;
    } else if (roll > 0.72) {
      kind = "golden";
      icon = "🐹";
      stayMs = 640;
    }

    hole.activeKind = kind;
    hole.target.textContent = icon;
    hole.target.style.transform = "translateY(0) scale(1)";
    hole.target.style.opacity = "1";

    hole.hideTimeout = setTimeout(() => {
      if (hole.activeKind === "mouse" || hole.activeKind === "golden") {
        // 놓치면 콤보 초기화
        combo = 0;
        comboEl.textContent = "0 콤보";
      }
      hideHole(hole);
    }, stayMs);
  }

  function updateHud() {
    scoreEl.textContent = `점수 ${score}`;
    comboEl.textContent = `${combo} 콤보`;
  }

  const pointerHandlers = holes.map((hole) => {
    const handler = (e) => {
      e.preventDefault();
      if (ended) return;
      ensureAudio();

      if (!hole.activeKind) {
        combo = 0;
        updateHud();
        return;
      }

      const kind = hole.activeKind;
      hideHole(hole);

      if (kind === "decoy") {
        combo = 0;
        score = Math.max(0, score - 15);
        sfx.decoy();
        say("hiss");
        showPopup(hole, "-15 앗!", "#c0392b");
        floatText(hole.cell.offsetLeft + hole.cell.offsetWidth / 2, hole.cell.offsetTop, "-15", "#c0392b");
      } else if (kind === "golden") {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const pts = 30 + Math.min(combo, 10) * 3;
        score += pts;
        sfx.golden();
        say("meow");
        showPopup(hole, `+${pts} ✨`, "#f39c12");
        floatText(hole.cell.offsetLeft + hole.cell.offsetWidth / 2, hole.cell.offsetTop, `+${pts} ✨`, "#e67e22");
      } else {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const pts = 10 + Math.min(combo, 10) * 2;
        score += pts;
        sfx.catch(combo);
        if (combo % 5 === 0) say("purr");
        showPopup(hole, `+${pts}`, "#27ae60");
        floatText(hole.cell.offsetLeft + hole.cell.offsetWidth / 2, hole.cell.offsetTop, `+${pts}`, "#27ae60");
      }
      updateHud();
    };
    hole.cell.addEventListener("pointerdown", handler);
    return { cell: hole.cell, handler };
  });

  function spawnLoop() {
    if (ended) return;
    const freeHoles = holes.filter((h) => !h.activeKind);
    if (freeHoles.length > 0) {
      const pick = freeHoles[Math.floor(Math.random() * freeHoles.length)];
      popHole(pick);
    }
    const nextDelay = Math.max(240, 480 - (DURATION_SEC - timeLeft) * 14);
    spawnTimer = setTimeout(spawnLoop, nextDelay);
  }

  function computeResult() {
    const grade = score >= 320 ? "S" : score >= 210 ? "A" : score >= 110 ? "B" : "C";
    const mult = grade === "S" ? 3 : grade === "A" ? 2 : 1;
    return {
      score,
      grade,
      bonus: {
        maxCombo,
        coins: Math.max(10, Math.round(score / 4)),
        stats: {
          wild: 2 + mult,
          curiosity: 1 + mult,
          bond: grade === "S" ? 4 : 2
        }
      }
    };
  }

  function finishGame() {
    if (ended) return;
    ended = true;
    clearInterval(tickTimer);
    clearTimeout(spawnTimer);
    holes.forEach(hideHole);
    sfx.finish();
    const result = computeResult();
    if (typeof ctx.done === "function") {
      ctx.done(result);
    }
  }

  const startMs = performance.now();
  tickTimer = setInterval(() => {
    const elapsed = (performance.now() - startMs) / 1000;
    timeLeft = Math.max(0, DURATION_SEC - elapsed);
    timerEl.textContent = `${timeLeft.toFixed(1)}s`;
    if (timeLeft <= 0) finishGame();
  }, 50);

  spawnLoop();

  return function unmount() {
    ended = true;
    clearInterval(tickTimer);
    clearTimeout(spawnTimer);
    holes.forEach((h) => {
      if (h.hideTimeout) clearTimeout(h.hideTimeout);
    });
    pointerHandlers.forEach(({ cell, handler }) => {
      cell.removeEventListener("pointerdown", handler);
    });
    if (audioCtx) audioCtx.close().catch(() => {});
  };
}
