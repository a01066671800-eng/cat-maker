// minigame_roof_balance.js — 기와지붕 바람 균형 미니게임 (대선(@daeseon9)님 비서 모듈 원문)
// minigame_roof_balance.js
// 기와지붕 바람 균형 잡기 미니게임 (15초 · Canvas + DOM 버튼 + WebAudio)
// 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices 연동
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

  function playTap(dir) {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(dir < 0 ? 440 : 493.88, now);
    osc.frequency.exponentialRampToValueAtTime(dir < 0 ? 520 : 587.33, now + 0.06);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playGust() {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(340, now + 0.18);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  function playDanger() {
    const c = ctx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(175, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  function playFinish() {
    const c = ctx();
    if (!c) return;
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      const now = c.currentTime + idx * 0.08;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    });
  }

  function close() {
    if (ac && ac.state !== 'closed') ac.close().catch(() => {});
    ac = null;
  }

  return { playTap, playGust, playDanger, playFinish, close };
}

const DIFF_CONFIG = {
  1: { windPower: 0.42, switchMs: 2600, tapPower: 0.14, safeZone: 0.42, targetScore: 150, rewardMult: 1.0 },
  2: { windPower: 0.56, switchMs: 2100, tapPower: 0.15, safeZone: 0.36, targetScore: 185, rewardMult: 1.3 },
  3: { windPower: 0.72, switchMs: 1650, tapPower: 0.16, safeZone: 0.31, targetScore: 220, rewardMult: 1.6 },
  4: { windPower: 0.90, switchMs: 1250, tapPower: 0.17, safeZone: 0.26, targetScore: 260, rewardMult: 2.0 },
};

export function mount(container, ctx = {}) {
  unmount();

  const difficulty = Math.max(1, Math.min(4, Number(ctx.difficulty) || 1));
  const cfg = DIFF_CONFIG[difficulty] || DIFF_CONFIG[1];
  const DURATION_MS = 15000;

  const audio = createAudioEngine();
  let rafId = 0;
  let lastTime = performance.now();
  let elapsedMs = 0;
  let switchTimer = 0;
  let dangerCooldown = 0;
  let finished = false;

  // balance: -1(왼쪽 끝) ~ 0(중앙) ~ +1(오른쪽 끝)
  let balance = 0;
  let velocity = 0;
  let windDir = Math.random() < 0.5 ? -1 : 1; // -1: 왼쪽으로 미는 바람, +1: 오른쪽으로 미는 바람
  let score = 0;
  let fallCount = 0;

  const root = document.createElement('div');
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'roof_balance';
  root.style.cssText =
    'width:100%;max-width:390px;margin:0 auto;background:#f7efe1;border-radius:16px;border:2px solid #cbb799;overflow:hidden;color:#4a3b2c;font-family:sans-serif;user-select:none;touch-action:manipulation;';

  const hud = document.createElement('div');
  hud.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#efe2cc;border-bottom:1px solid #d9c6a9;font-size:12.5px;font-weight:800;';
  const timeEl = document.createElement('span');
  const windEl = document.createElement('span');
  const scoreEl = document.createElement('span');
  hud.append(timeEl, windEl, scoreEl);

  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 270;
  canvas.style.cssText = 'display:block;width:100%;height:auto;';
  const g = canvas.getContext('2d');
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

  const controls = document.createElement('div');
  controls.style.cssText =
    'display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 14px;background:#efe2cc;border-top:1px solid #d9c6a9;';

  const leftBtn = document.createElement('button');
  leftBtn.type = 'button';
  leftBtn.textContent = '◀ 왼쪽으로 버티기';
  leftBtn.style.cssText =
    'padding:13px 10px;border-radius:12px;border:2px solid #8a6c4e;background:#fffaf2;color:#4a3b2c;font-size:13.5px;font-weight:800;cursor:pointer;';

  const rightBtn = document.createElement('button');
  rightBtn.type = 'button';
  rightBtn.textContent = '오른쪽으로 버티기 ▶';
  rightBtn.style.cssText =
    'padding:13px 10px;border-radius:12px;border:2px solid #8a6c4e;background:#fffaf2;color:#4a3b2c;font-size:13.5px;font-weight:800;cursor:pointer;';

  controls.append(leftBtn, rightBtn);
  root.append(hud, canvas, controls);
  container.innerHTML = '';
  container.appendChild(root);

  function pushBalance(dir) {
    if (finished) return;
    velocity += dir * cfg.tapPower;
    audio.playTap(dir);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      pushBalance(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      pushBalance(1);
    }
  }

  const onLeftTap = () => pushBalance(-1);
  const onRightTap = () => pushBalance(1);

  leftBtn.addEventListener('pointerdown', onLeftTap);
  rightBtn.addEventListener('pointerdown', onRightTap);
  window.addEventListener('keydown', onKeyDown);

  function computeResult() {
    const finalScore = Math.max(0, Math.round(score));
    const ratio = finalScore / cfg.targetScore;
    let grade = 'C';
    if (ratio >= 1.15 && fallCount === 0) grade = 'S';
    else if (ratio >= 0.85) grade = 'A';
    else if (ratio >= 0.55) grade = 'B';

    const gradeBase = { S: 130, A: 95, B: 60, C: 35 }[grade];
    const coins = Math.round(gradeBase * cfg.rewardMult);
    const statBonus = grade === 'S' ? 6 : grade === 'A' ? 4 : grade === 'B' ? 2 : 1;

    return {
      score: finalScore,
      grade,
      bonus: {
        coins,
        stats: {
          wild: Math.round(statBonus * cfg.rewardMult),
          stamina: Math.max(1, Math.round((statBonus - 1) * cfg.rewardMult)),
        },
        fallCount,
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
    const dtSec = dt / 1000;
    lastTime = now;

    if (!finished) {
      elapsedMs += dt;
      switchTimer += dt;
      dangerCooldown = Math.max(0, dangerCooldown - dt);

      if (switchTimer >= cfg.switchMs) {
        switchTimer = 0;
        windDir = Math.random() < 0.72 ? -windDir : windDir;
        audio.playGust();
      }

      // 바람 가속 및 감쇠
      velocity += windDir * cfg.windPower * dtSec;
      velocity *= 0.92;
      balance += velocity;

      if (Math.abs(balance) <= cfg.safeZone) {
        score += (20 + difficulty * 3) * dtSec;
      } else if (Math.abs(balance) < 0.82) {
        score += 7 * dtSec;
      }

      if (Math.abs(balance) >= 1) {
        const fellX = canvas.width / 2 + balance * 72;
        balance = Math.sign(balance) * 0.45;
        velocity = -Math.sign(balance) * 0.08;
        fallCount += 1;
        score = Math.max(0, score - 22);
        say('hiss');
        fx.triggerShake(7, 240);
        fx.spawnBurst(fellX, 158, 'dust', 12);
        fx.spawnFloatingText(fellX, 122, '-22', '#ff6b6b', 17);
        if (dangerCooldown <= 0) {
          audio.playDanger();
          dangerCooldown = 450;
        }
      }

      if (elapsedMs >= DURATION_MS) {
        elapsedMs = DURATION_MS;
        finishGame();
      }
    }

    fx.updateFx(dtSec);

    // 배경 (9차 — 수채화 한지 따뜻한 테마)
    g.save();
    fx.applyShake(g);
    drawHanjiBackdrop(g, canvas.width, canvas.height, 'warm');

    // 바람 선 이펙트
    g.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = 42 + i * 26;
      const offset = ((now * 0.18 * windDir) % canvas.width + canvas.width) % canvas.width;
      g.beginPath();
      g.moveTo(offset, y);
      g.lineTo(offset + windDir * 38, y);
      g.stroke();
    }

    // 기와지붕 실루엣
    g.fillStyle = '#534c4a';
    g.beginPath();
    g.moveTo(20, 235);
    g.lineTo(canvas.width / 2, 165);
    g.lineTo(canvas.width - 20, 235);
    g.closePath();
    g.fill();

    // 지붕 마루선
    g.strokeStyle = '#383230';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(45, 178);
    g.lineTo(canvas.width - 45, 178);
    g.stroke();

    // 고양이 캐릭터 (기울기 반영)
    const catX = canvas.width / 2 + balance * 72;
    const catY = 158;
    const tilt = balance * 0.52;

    g.save();
    g.translate(catX, catY);
    g.rotate(tilt);

    // 9차 — 실제 품종 수채화 스프라이트 (기울기 따라 함께 기운다), 로드 전엔 도형 폴백
    const drewSprite = drawBreedSprite(g, spriteImg, 0, 30, {
      width: 88,
      bounceAmp: 2,
      bouncePhase: now * 0.004,
    });
    if (!drewSprite) {
      // 몸통
      g.fillStyle = '#e89b48';
      g.beginPath();
      g.ellipse(0, 0, 18, 22, 0, 0, Math.PI * 2);
      g.fill();

      // 머리 & 귀
      g.beginPath();
      g.arc(0, -24, 15, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(-12, -32);
      g.lineTo(-15, -45);
      g.lineTo(-4, -37);
      g.moveTo(12, -32);
      g.lineTo(15, -45);
      g.lineTo(4, -37);
      g.fill();

      // 표정
      g.fillStyle = '#2d231a';
      g.beginPath();
      g.arc(-5, -25, 2, 0, Math.PI * 2);
      g.arc(5, -25, 2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // 상단 균형 게이지 바
    const barW = 240;
    const barX = (canvas.width - barW) / 2;
    const barY = 22;
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.fillRect(barX, barY, barW, 14);

    // 안전 구간 표시
    const safeW = barW * cfg.safeZone;
    g.fillStyle = 'rgba(104, 194, 127, 0.55)';
    g.fillRect(canvas.width / 2 - safeW / 2, barY, safeW, 14);

    // 현재 중심 마커
    const markerX = canvas.width / 2 + balance * (barW / 2 - 6);
    g.fillStyle = Math.abs(balance) <= cfg.safeZone ? '#2e7d32' : '#d32f2f';
    g.beginPath();
    g.arc(markerX, barY + 7, 7, 0, Math.PI * 2);
    g.fill();

    const remainSec = Math.max(0, (DURATION_MS - elapsedMs) / 1000).toFixed(1);
    timeEl.textContent = `⏱️ ${remainSec}s`;
    windEl.textContent = windDir > 0 ? '💨 돌풍: 오른쪽 ➔' : '💨 돌풍: ⬅ 왼쪽';
    scoreEl.textContent = `점수 ${Math.round(score)}`;
    fx.renderFx(g, canvas.width, canvas.height);
    g.restore();

    if (!finished) {
      rafId = requestAnimationFrame(render);
    }
  }

  rafId = requestAnimationFrame(render);

  function cleanup() {
    cancelAnimationFrame(rafId);
    leftBtn.removeEventListener('pointerdown', onLeftTap);
    rightBtn.removeEventListener('pointerdown', onRightTap);
    window.removeEventListener('keydown', onKeyDown);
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
