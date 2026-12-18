// minigame_firefly_catch.js — 반딧불이 리듬 터치 미니게임 (대선(@daeseon9)님 비서 모듈 원문)
// minigame_firefly_catch.js
// 밤하늘 반딧불이 리듬 터치 미니게임 (18초 · Canvas + WebAudio)
// 9차 — minigame_fx_kit(한지 밤 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices 연동
import { drawHanjiBackdrop, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

let activeInstance = null;

function createAudioEngine() {
  let ac = null;
  function ctx() {
    if (!ac) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ac = new AudioCtx();
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  function playCatch(combo = 1, isPerfect = false) {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const baseFreq = isPerfect ? 660 : 523.25;
    const freq = Math.min(1320, baseFreq * Math.pow(1.045, Math.min(combo, 12)));
    osc.type = isPerfect ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.28, now + 0.11);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playTrap() {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  function playFinish() {
    const c = ctx();
    if (!c) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const now = c.currentTime + idx * 0.08;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.23);
    });
  }

  function close() {
    if (ac && ac.state !== 'closed') ac.close().catch(() => {});
    ac = null;
  }

  return { playCatch, playTrap, playFinish, close };
}

const DIFF_CONFIG = {
  1: { spawnMs: 760, lifeMs: 1850, trapChance: 0.16, targetScore: 140, rewardMult: 1.0 },
  2: { spawnMs: 640, lifeMs: 1550, trapChance: 0.22, targetScore: 190, rewardMult: 1.3 },
  3: { spawnMs: 530, lifeMs: 1300, trapChance: 0.28, targetScore: 240, rewardMult: 1.6 },
  4: { spawnMs: 430, lifeMs: 1080, trapChance: 0.34, targetScore: 300, rewardMult: 2.0 },
};

export function mount(container, ctx = {}) {
  unmount();

  const difficulty = Math.max(1, Math.min(4, Number(ctx.difficulty) || 1));
  const cfg = DIFF_CONFIG[difficulty] || DIFF_CONFIG[1];
  const DURATION_MS = 18000;

  const audio = createAudioEngine();
  let rafId = 0;
  let lastTime = performance.now();
  let elapsedMs = 0;
  let spawnTimer = 0;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let finished = false;

  const entities = [];
  const effects = [];
  const stars = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.72,
    r: 0.8 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
  }));

  const root = document.createElement('div');
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'firefly_catch';
  root.style.cssText =
    'width:100%;max-width:390px;margin:0 auto;background:#10182b;border-radius:16px;border:2px solid #2e4066;overflow:hidden;color:#f4f7ff;font-family:sans-serif;user-select:none;touch-action:manipulation;';

  const hud = document.createElement('div');
  hud.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#17223b;border-bottom:1px solid #2b3c61;font-size:12.5px;font-weight:800;';
  const timeEl = document.createElement('span');
  const scoreEl = document.createElement('span');
  const comboEl = document.createElement('span');
  hud.append(timeEl, scoreEl, comboEl);

  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 380;
  canvas.style.cssText = 'display:block;width:100%;height:auto;cursor:pointer;';
  const g = canvas.getContext('2d');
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

  const tip = document.createElement('div');
  tip.style.cssText =
    'padding:8px 12px;background:#141e35;font-size:11.5px;color:#b8c7e8;text-align:center;';
  tip.textContent = `✨ 노란 반딧불이를 정점 타이밍에 터치! (🔴 붉은 벌레는 감점 · 난이도 Lv.${difficulty})`;

  root.append(hud, canvas, tip);
  container.innerHTML = '';
  container.appendChild(root);

  function spawnEntity() {
    const isTrap = Math.random() < cfg.trapChance;
    const margin = 36;
    entities.push({
      x: margin + Math.random() * (canvas.width - margin * 2),
      y: margin + Math.random() * (canvas.height - margin * 2 - 24),
      r: isTrap ? 17 : 18,
      age: 0,
      life: cfg.lifeMs * (0.9 + Math.random() * 0.25),
      isTrap,
      driftX: (Math.random() - 0.5) * 0.035 * difficulty,
      driftY: (Math.random() - 0.5) * 0.03 * difficulty,
    });
  }

  function addPopText(x, y, text, color) {
    effects.push({ x, y, text, color, age: 0, life: 550 });
  }

  function handlePointerDown(e) {
    if (finished) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;

    for (let i = entities.length - 1; i >= 0; i--) {
      const ent = entities[i];
      const dist = Math.hypot(px - ent.x, py - ent.y);
      if (dist <= ent.r + 14) {
        entities.splice(i, 1);
        if (ent.isTrap) {
          score = Math.max(0, score - (15 + difficulty * 3));
          combo = 0;
          audio.playTrap();
          say('hiss');
          fx.spawnBurst(ent.x, ent.y, 'dust', 10);
          fx.triggerShake(5, 170);
          addPopText(ent.x, ent.y, '앗! 함정 -감점', '#ff6b6b');
        } else {
          const progress = ent.age / ent.life;
          const isPeak = progress >= 0.3 && progress <= 0.72;
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
          const pts = (isPeak ? 20 : 12) + Math.min(combo * 2, 16);
          score += pts;
          audio.playCatch(combo, isPeak);
          if (combo % 4 === 0 || isPeak) say(isPeak ? 'purr' : 'meow');
          fx.spawnBurst(ent.x, ent.y, isPeak ? 'star' : 'spark', isPeak ? 14 : 9);
          fx.spawnFloatingText(ent.x, ent.y, isPeak ? `PERFECT +${pts}` : `+${pts}`, isPeak ? '#ffe875' : '#9bf6ff', isPeak ? 18 : 15);
          fx.triggerShake(isPeak ? 3.5 : 2, 120);
          fx.triggerFlash('#fff6c4', isPeak ? 0.22 : 0.1, 25);
          addPopText(
            ent.x,
            ent.y,
            isPeak ? `PERFECT +${pts}` : `GOOD +${pts}`,
            isPeak ? '#ffe875' : '#9bf6ff'
          );
        }
        return;
      }
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown);

  function computeResult() {
    const ratio = score / cfg.targetScore;
    let grade = 'C';
    if (ratio >= 1.2) grade = 'S';
    else if (ratio >= 0.9) grade = 'A';
    else if (ratio >= 0.6) grade = 'B';

    const gradeBase = { S: 120, A: 85, B: 55, C: 30 }[grade];
    const coins = Math.round(gradeBase * cfg.rewardMult);
    const statBonus = grade === 'S' ? 6 : grade === 'A' ? 4 : grade === 'B' ? 2 : 1;

    return {
      score,
      grade,
      bonus: {
        coins,
        stats: {
          curiosity: Math.round(statBonus * cfg.rewardMult),
          bond: Math.max(1, Math.round((statBonus - 1) * cfg.rewardMult)),
        },
        maxCombo,
      },
    };
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    audio.playFinish();
    const result = computeResult();
    setTimeout(() => {
      ctx.done?.(result);
    }, 350);
  }

  function render(now) {
    const dt = Math.min(50, now - lastTime);
    lastTime = now;

    if (!finished) {
      elapsedMs += dt;
      spawnTimer += dt;
      if (spawnTimer >= cfg.spawnMs) {
        spawnTimer = 0;
        spawnEntity();
      }
      if (elapsedMs >= DURATION_MS) {
        elapsedMs = DURATION_MS;
        finishGame();
      }
    }

    fx.updateFx(dt / 1000);

    // 배경 (9차 — 수채화 한지 밤 테마 배경)
    g.save();
    fx.applyShake(g);
    drawHanjiBackdrop(g, canvas.width, canvas.height, 'night');

    // 별빛
    for (const s of stars) {
      const alpha = 0.35 + 0.45 * Math.sin(now * 0.003 + s.phase);
      g.fillStyle = `rgba(255,255,230,${alpha.toFixed(2)})`;
      g.beginPath();
      g.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
      g.fill();
    }

    // 하단 풀숲 실루엣 + 9차 실제 품종 고양이(반딧불이를 올려다보는 자세)
    g.fillStyle = 'rgba(12, 21, 34, 0.72)';
    g.fillRect(0, canvas.height - 26, canvas.width, 26);
    const drewCat = drawBreedSprite(g, spriteImg, 58, canvas.height - 16, {
      width: 84,
      bounceAmp: 2.5,
      bouncePhase: now * 0.005,
    });
    if (!drewCat) {
      g.fillStyle = '#e0a058';
      g.beginPath();
      g.ellipse(58, canvas.height - 30, 22, 15, 0, 0, Math.PI * 2);
      g.fill();
    }

    // 반딧불 & 함정 업데이트/렌더
    for (let i = entities.length - 1; i >= 0; i--) {
      const ent = entities[i];
      ent.age += dt;
      ent.x += ent.driftX * dt;
      ent.y += ent.driftY * dt;
      if (ent.age >= ent.life) {
        if (!ent.isTrap) combo = 0;
        entities.splice(i, 1);
        continue;
      }

      const p = ent.age / ent.life;
      const pulse = Math.sin(p * Math.PI);
      const isPeak = !ent.isTrap && p >= 0.3 && p <= 0.72;

      g.save();
      g.globalAlpha = Math.max(0.15, pulse);
      if (ent.isTrap) {
        g.fillStyle = 'rgba(255, 72, 72, 0.28)';
        g.beginPath();
        g.arc(ent.x, ent.y, ent.r + 7, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ff4d5a';
        g.beginPath();
        g.arc(ent.x, ent.y, ent.r * 0.65, 0, Math.PI * 2);
        g.fill();
      } else {
        const glowR = ent.r + (isPeak ? 13 : 7);
        g.fillStyle = isPeak ? 'rgba(255, 236, 110, 0.36)' : 'rgba(180, 245, 130, 0.22)';
        g.beginPath();
        g.arc(ent.x, ent.y, glowR, 0, Math.PI * 2);
        g.fill();

        if (isPeak) {
          g.strokeStyle = 'rgba(255, 242, 150, 0.85)';
          g.lineWidth = 2;
          g.beginPath();
          g.arc(ent.x, ent.y, ent.r + 4, 0, Math.PI * 2);
          g.stroke();
        }

        g.fillStyle = isPeak ? '#ffe96b' : '#c9ff8a';
        g.beginPath();
        g.arc(ent.x, ent.y, ent.r * 0.52, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    // 팝업 텍스트
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      ef.age += dt;
      if (ef.age >= ef.life) {
        effects.splice(i, 1);
        continue;
      }
      const alpha = 1 - ef.age / ef.life;
      g.fillStyle = ef.color;
      g.globalAlpha = alpha;
      g.font = 'bold 13px sans-serif';
      g.textAlign = 'center';
      g.fillText(ef.text, ef.x, ef.y - (ef.age / ef.life) * 24);
      g.globalAlpha = 1;
    }

    const remainSec = Math.max(0, (DURATION_MS - elapsedMs) / 1000).toFixed(1);
    timeEl.textContent = `⏱️ ${remainSec}s`;
    scoreEl.textContent = `점수 ${score} (목표 ${cfg.targetScore})`;
    comboEl.textContent = `🔥 ${combo}콤보`;
    fx.renderFx(g, canvas.width, canvas.height);
    g.restore();

    if (!finished) {
      rafId = requestAnimationFrame(render);
    }
  }

  rafId = requestAnimationFrame(render);

  function cleanup() {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', handlePointerDown);
    audio.close();
    root.remove();
  }

  activeInstance = { unmount: cleanup };
  return activeInstance;
}

export function unmount() {
  if (activeInstance) {
    activeInstance.unmount();
    activeInstance = null;
  }
}

export default { mount, unmount };
