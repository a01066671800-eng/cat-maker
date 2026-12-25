// fishing.js — 바닷가 방파제 15초 낚시 미니게임 (대선(@daeseon9)님 비서 모듈 원문)
// minigame_fishing.js
// 바닷가 방파제에서 입질 타이밍에 맞춰 터치하는 15초 낚시 미니게임

import { playWaterDrop, playAchievementChime } from './sfx_extra.js';
// 9차 — minigame_fx_kit(한지 바다 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices
import { drawHanjiBackdrop, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

export function mount(container, ctx) {
  const DURATION_MS = 15000;
  let rafId = null;
  let finished = false;
  let startTime = performance.now();

  let score = 0;
  let streak = 0;
  let statusText = '찌가 흔들리면 타이밍에 맞춰 터치!';
  let state = 'waiting'; // 'waiting' | 'biting' | 'cooldown'
  let stateTimer = 900 + Math.random() * 900;
  let lastTs = startTime;
  let bobberY = 0;
  let rippleRadius = 0;
  let feedbackColor = '#5a4636';

  const wrapper = document.createElement('div');
  wrapper.style.cssText =
    'position:relative;width:100%;max-width:390px;margin:0 auto;font-family:sans-serif;user-select:none;touch-action:manipulation;';

  const hud = document.createElement('div');
  hud.style.cssText =
    'display:flex;justify-content:space-between;padding:8px 12px;font-size:14px;font-weight:700;color:#4a3b2c;background:#f7efe2;border-radius:10px 10px 0 0;border:1px solid #dfd2be;';
  const scoreEl = document.createElement('span');
  const timeEl = document.createElement('span');
  hud.append(scoreEl, timeEl);

  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 240;
  canvas.style.cssText =
    'display:block;width:100%;height:auto;background:#e8f2f6;border:1px solid #dfd2be;border-top:none;border-radius:0 0 12px 12px;cursor:pointer;';

  wrapper.append(hud, canvas);
  container.innerHTML = '';
  container.appendChild(wrapper);

  const g = canvas.getContext('2d');
  // 9차 — fx 키트 + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let spriteImg = null;
  loadBreedSprite(ctx.breed || ctx.sprite || 'cheese', 'hunt').then((img) => {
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

  function calcResult(finalScore) {
    const grade = finalScore >= 600 ? 'S' : finalScore >= 400 ? 'A' : finalScore >= 200 ? 'B' : 'C';
    const bonus = {
      wild: grade === 'S' ? 5 : grade === 'A' ? 3 : 1,
      curiosity: grade === 'S' ? 4 : 2,
      bond: grade === 'S' || grade === 'A' ? 3 : 1,
      coins: Math.floor(finalScore / 10),
    };
    return { score: finalScore, grade, bonus };
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onTap);
    playAchievementChime(ctx?.audioCtx);
    ctx?.done?.(calcResult(score));
  }

  function onTap() {
    if (finished) return;
    if (state === 'biting') {
      streak += 1;
      const gained = 100 + Math.min(streak - 1, 4) * 25;
      score += gained;
      statusText = `월척! +${gained}점 (${streak}연속)`;
      feedbackColor = '#2b7a5b';
      playWaterDrop(ctx?.audioCtx);
      say(streak >= 2 ? 'purr' : 'meow');
      fx.spawnBurst(220, 150, 'slash', 10);
      fx.spawnBurst(220, 150, 'spark', 12);
      fx.spawnFloatingText(220, 128, `+${gained}`, '#ffd84d', 20);
      fx.triggerShake(4, 160);
      fx.triggerFlash('#e6f9ff', 0.22, 30);
      rippleRadius = 42;
      state = 'cooldown';
      stateTimer = 450;
    } else if (state === 'waiting') {
      streak = 0;
      score = Math.max(0, score - 20);
      statusText = '아직 입질 전이에요! (-20점)';
      feedbackColor = '#b3473a';
      say('hiss');
      fx.triggerShake(4, 150);
      fx.spawnBurst(220, 150, 'dust', 8);
      fx.spawnFloatingText(220, 128, '-20', '#ff8a7a', 18);
      state = 'cooldown';
      stateTimer = 500;
    }
  }

  canvas.addEventListener('pointerdown', onTap);

  function draw(now) {
    if (finished) return;
    const dt = now - lastTs;
    lastTs = now;
    const elapsed = now - startTime;
    const remainSec = Math.max(0, (DURATION_MS - elapsed) / 1000);

    if (elapsed >= DURATION_MS) {
      finish();
      return;
    }

    stateTimer -= dt;
    if (state === 'waiting' && stateTimer <= 0) {
      state = 'biting';
      stateTimer = 850; // 입질 허용 창
      statusText = '지금! 물고기 입질!';
      feedbackColor = '#d9534f';
      playWaterDrop(ctx?.audioCtx);
      rippleRadius = 8;
    } else if (state === 'biting' && stateTimer <= 0) {
      streak = 0;
      statusText = '놓친 모양이다… 다음 입질을 기다리자!';
      feedbackColor = '#7d6c5d';
      state = 'waiting';
      stateTimer = 800 + Math.random() * 900;
    } else if (state === 'cooldown' && stateTimer <= 0) {
      state = 'waiting';
      stateTimer = 700 + Math.random() * 900;
      statusText = '찌를 지켜보는 중…';
      feedbackColor = '#5a4636';
    }

    bobberY = state === 'biting' ? Math.sin(now * 0.04) * 7 + 8 : Math.sin(now * 0.004) * 3;
    if (rippleRadius > 0) rippleRadius = Math.max(0, rippleRadius - dt * 0.03);
    fx.updateFx(dt / 1000);

    scoreEl.textContent = `점수: ${score}`;
    timeEl.textContent = `남은 시간: ${remainSec.toFixed(1)}초`;

    // 배경 (9차 — 수채화 한지 바다 테마 배경)
    g.save();
    fx.applyShake(g);
    drawHanjiBackdrop(g, canvas.width, canvas.height, 'sea');
    // 바다 물결 투명 레이어
    g.fillStyle = 'rgba(126, 196, 214, 0.42)';
    g.fillRect(0, 120, canvas.width, 120);

    // 방파제
    g.fillStyle = '#c9bca8';
    g.fillRect(0, 95, 110, 145);

    // 고양이 (9차 — 실제 품종 수채화 스프라이트, 로드 전엔 도형 폴백) & 낚싯대
    const drewCat = drawBreedSprite(g, spriteImg, 62, 126, {
      width: 92,
      bounceAmp: state === 'biting' ? 4 : 1.5,
      bouncePhase: now * 0.004,
    });
    if (!drewCat) {
      g.fillStyle = '#6b5344';
      g.beginPath();
      g.arc(62, 78, 16, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = '#5a4636';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(74, 78);
    g.lineTo(220, 42);
    g.stroke();

    // 낚싯줄 & 찌
    const bx = 220;
    const by = 148 + bobberY;
    g.strokeStyle = '#7b8a91';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(220, 42);
    g.lineTo(bx, by);
    g.stroke();

    if (state === 'biting' || rippleRadius > 0) {
      g.strokeStyle = state === 'biting' ? '#e05a47' : 'rgba(255,255,255,0.8)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(bx, 152, 14 + rippleRadius * 0.6, 5 + rippleRadius * 0.2, 0, 0, Math.PI * 2);
      g.stroke();
    }

    g.fillStyle = state === 'biting' ? '#e05a47' : '#d9822b';
    g.beginPath();
    g.arc(bx, by, 8, 0, Math.PI * 2);
    g.fill();

    // 안내 텍스트
    g.fillStyle = feedbackColor;
    g.font = 'bold 15px sans-serif';
    g.textAlign = 'center';
    g.fillText(statusText, canvas.width / 2, 215);
    // fx_kit 파티클·플로팅 텍스트·플래시
    fx.renderFx(g, canvas.width, canvas.height);
    g.restore();

    rafId = requestAnimationFrame(draw);
  }

  rafId = requestAnimationFrame(draw);

  return {
    unmount() {
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onTap);
      container.innerHTML = '';
    },
  };
}

export default { mount };
