// memory_snack.js — 간식 순서 기억 15초 메모리 미니게임 (대선(@daeseon9)님 비서 모듈 원문)
// minigame_memory_snack.js
// 고양이가 원하는 간식 3~4개 순서를 기억해 순서대로 눌러 주는 15초 메모리 미니게임
// 9차 — minigame_fx_kit(한지 배경 dataURL·품종 스프라이트) + cat_voices 연동

import { playWaterDrop, playAchievementChime } from './sfx_extra.js';
import { hanjiBackdropDataUrl, spriteUrlFor } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

const SNACKS = [
  { id: 'tuna', label: '🐟 참치캔' },
  { id: 'churu', label: '🍡 츄르' },
  { id: 'milk', label: '🥛 캣밀크' },
  { id: 'dried', label: '🍤 북어트릿' },
];

export function mount(container, ctx) {
  const DURATION_MS = 15000;
  let finished = false;
  let timerId = null;
  let showTimeoutId = null;

  const startTime = performance.now();
  let score = 0;
  let round = 1;
  let sequence = [];
  let inputIdx = 0;
  let phase = 'showing'; // 'showing' | 'input'

  const wrapper = document.createElement('div');
  const hanjiUrl = hanjiBackdropDataUrl(390, 360, 'warm');
  wrapper.style.cssText =
    'position:relative;width:100%;max-width:390px;margin:0 auto;padding:12px;box-sizing:border-box;' +
    (hanjiUrl ? `background:url(${hanjiUrl}) center/cover;` : 'background:#fdf8ee;') +
    'border:1px solid #dfd2be;border-radius:12px;font-family:sans-serif;user-select:none;overflow:hidden;';

  // 9차 — 실제 품종 수채화 고양이 (fx 키트 스프라이트 규칙)
  const catImg = document.createElement('img');
  catImg.className = 'mg-fx-cat';
  catImg.src = spriteUrlFor((ctx && (ctx.breed || ctx.sprite)) || 'cheese', 'hungry');
  catImg.alt = '';
  catImg.style.cssText = 'position:absolute;right:8px;top:6px;width:58px;height:auto;pointer-events:none;opacity:0.95;';
  const say = (key) => {
    try {
      if (ctx && ctx.muted) return;
      playCatVoice(key, { volume: typeof ctx?.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8, muted: false }).catch(() => {});
    } catch (err) {
      /* 무시 */
    }
  };

  const hud = document.createElement('div');
  hud.style.cssText =
    'display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#4a3b2c;margin-bottom:10px;';
  const scoreEl = document.createElement('span');
  const timeEl = document.createElement('span');
  hud.append(scoreEl, timeEl);

  const promptEl = document.createElement('div');
  promptEl.style.cssText =
    'text-align:center;font-size:15px;font-weight:700;color:#5a4636;min-height:44px;display:flex;align-items:center;justify-content:center;background:#f4ead8;border-radius:8px;padding:8px;margin-bottom:12px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;';

  const buttons = new Map();
  for (const snack of SNACKS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = snack.label;
    btn.style.cssText =
      'padding:16px 8px;font-size:15px;font-weight:700;border:2px solid #d5c3aa;border-radius:10px;background:#fffaf2;color:#4a3b2c;cursor:pointer;touch-action:manipulation;transition:transform 0.08s,background 0.12s;';
    btn.addEventListener('pointerdown', () => handleSnackTap(snack.id, btn));
    buttons.set(snack.id, btn);
    grid.appendChild(btn);
  }

  wrapper.append(catImg, hud, promptEl, grid);
  container.innerHTML = '';
  container.appendChild(wrapper);

  function calcResult(finalScore) {
    const grade = finalScore >= 450 ? 'S' : finalScore >= 300 ? 'A' : finalScore >= 150 ? 'B' : 'C';
    const bonus = {
      obedience: grade === 'S' ? 5 : grade === 'A' ? 3 : 1,
      curiosity: grade === 'S' ? 4 : 2,
      bond: grade === 'S' || grade === 'A' ? 4 : 2,
      coins: Math.floor(finalScore / 10),
    };
    return { score: finalScore, grade, bonus };
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timerId);
    clearTimeout(showTimeoutId);
    playAchievementChime(ctx?.audioCtx);
    ctx?.done?.(calcResult(score));
  }

  function startRound() {
    if (finished) return;
    phase = 'showing';
    inputIdx = 0;
    const len = round >= 3 ? 4 : 3;
    sequence = Array.from({ length: len }, () => SNACKS[Math.floor(Math.random() * SNACKS.length)].id);

    const preview = sequence
      .map((id) => SNACKS.find((s) => s.id === id)?.label.split(' ')[0])
      .join(' → ');
    promptEl.textContent = `잘 기억해 주세요! ${preview}`;

    showTimeoutId = setTimeout(() => {
      if (finished) return;
      phase = 'input';
      promptEl.textContent = `순서대로 눌러 주세요! (0 / ${sequence.length})`;
    }, 1700);
  }

  function handleSnackTap(snackId, btn) {
    if (finished || phase !== 'input') return;
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
      if (!finished) btn.style.transform = 'scale(1)';
    }, 90);

    if (snackId === sequence[inputIdx]) {
      playWaterDrop(ctx?.audioCtx);
      say('meow');
      inputIdx += 1;
      score += 30;
      if (inputIdx >= sequence.length) {
        score += 60;
        round += 1;
        say('purr');
        promptEl.textContent = '정확해요! 다음 간식 주문이 와요~';
        phase = 'showing';
        showTimeoutId = setTimeout(startRound, 550);
      } else {
        promptEl.textContent = `순서대로 눌러 주세요! (${inputIdx} / ${sequence.length})`;
      }
    } else {
      score = Math.max(0, score - 20);
      say('hiss');
      promptEl.textContent = '앗, 순서가 틀렸어요! 새 주문으로 넘어갑니다.';
      phase = 'showing';
      showTimeoutId = setTimeout(startRound, 650);
    }
    scoreEl.textContent = `점수: ${score}`;
  }

  timerId = setInterval(() => {
    const elapsed = performance.now() - startTime;
    const remain = Math.max(0, (DURATION_MS - elapsed) / 1000);
    scoreEl.textContent = `점수: ${score}`;
    timeEl.textContent = `남은 시간: ${remain.toFixed(1)}초`;
    if (elapsed >= DURATION_MS) finish();
  }, 100);

  scoreEl.textContent = '점수: 0';
  timeEl.textContent = '남은 시간: 15.0초';
  startRound();

  return {
    unmount() {
      finished = true;
      clearInterval(timerId);
      clearTimeout(showTimeoutId);
      container.innerHTML = '';
    },
  };
}

export default { mount };
