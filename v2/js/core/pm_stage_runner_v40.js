/**
 * 〈길냥이 메이커〉 v4.0 — 프메식 3칸 스케줄 미니 실행창
 * 파일명: pm_stage_runner_v40.js (cat-maker/v2_rebuild/ 규격)
 *
 * 주요 기능:
 * - 스케줄 3칸 [실행] 시 화면 중앙 미니 실행창 모달 오픈 → 1칸 → 2칸 → 3칸 순서 진행 (각 약 2.5초)
 * - 상단 우측 `1x / 2x` 배속 토글 1개 지원
 * - 활동별 수채화 배경 + 내 고양이 수채화 이미지(아장아장/펄쩍) 이동·바운스 연출 (이미지 미로드 시 한지 톤 폴백)
 * - 실시간 `+엽전`, `+스탯` 팝업 연출 (기본 자동 진행 = 보상 100%)
 * - 하단 단일 버튼 `[✋ 직접 해서 130% 받기]` → 클릭 시 해당 칸 미니게임 즉시 진입(클리어 시 1.3배 보상 후 다음 칸 이어서 진행), 미클릭 시 100% 보상으로 주간 정산 연결
 */

export const SLOT_DURATION_MS = 2500;
export const AUTO_REWARD_MULT = 1.0;
export const MANUAL_REWARD_MULT = 1.3;

const STAT_LABELS = {
  coins: '엽전',
  gold: '엽전',
  health: '체력',
  charm: '애교',
  wit: '눈치',
  wild: '야생',
  obedience: '순응',
  warmth: '온기',
  bond: '유대'
};

export const DEFAULT_ACTIVITY_THEMES = {
  sunbeam: { label: '햇볕 쬐기', bgGradient: 'linear-gradient(180deg,#fff3d6 0%,#f7d9a8 100%)', motion: 'walk', accent: '#e88b3a' },
  yarn: { label: '실타래 놀이', bgGradient: 'linear-gradient(180deg,#fde8ec 0%,#f7cbd4 100%)', motion: 'hop', accent: '#d95b76' },
  hunt: { label: '야생 사냥', bgGradient: 'linear-gradient(180deg,#e4f0dc 0%,#c7dec0 100%)', motion: 'hop', accent: '#4d8a4b' },
  butt_pat: { label: '궁디팡팡', bgGradient: 'linear-gradient(180deg,#fff0e2 0%,#f5d3b8 100%)', motion: 'hop', accent: '#d96b27' },
  star_walk: { label: '밤 산책', bgGradient: 'linear-gradient(180deg,#dce3f5 0%,#b8c5e3 100%)', motion: 'walk', accent: '#4f68a8' },
  fish: { label: '생선 서리', bgGradient: 'linear-gradient(180deg,#e1f1f6 0%,#bedde8 100%)', motion: 'hop', accent: '#3c859e' },
  default: { label: '오늘의 일정', bgGradient: 'linear-gradient(180deg,#fff9ef 0%,#f4e5cd 100%)', motion: 'walk', accent: '#b8763e' }
};

function ensureRunnerStyles() {
  if (document.getElementById('pm-stage-runner-v40-style')) return;
  const style = document.createElement('style');
  style.id = 'pm-stage-runner-v40-style';
  style.textContent = `
    .pm40-backdrop {
      position: fixed; inset: 0; z-index: 9990;
      background: rgba(38, 28, 20, 0.56);
      backdrop-filter: blur(3px);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box;
      touch-action: manipulation;
    }
    .pm40-modal {
      width: 100%; max-width: 372px;
      background: #fffaf1;
      border: 2px solid #dfcaa8;
      border-radius: 22px;
      box-shadow: 0 18px 42px rgba(45, 30, 16, 0.28);
      padding: 14px; box-sizing: border-box;
      display: flex; flex-direction: column; gap: 10px;
      font-family: inherit; color: #4d3826;
      user-select: none; -webkit-user-select: none;
    }
    .pm40-header {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .pm40-title {
      font-size: 14px; font-weight: 800; color: #5c4028;
    }
    .pm40-speed-btn {
      border: 1.5px solid #d5ba93; background: #fff3df; color: #6e4e31;
      border-radius: 999px; padding: 4px 11px;
      font-size: 12px; font-weight: 800; cursor: pointer;
    }
    .pm40-speed-btn[data-speed="2"] {
      background: #f28a49; border-color: #df7230; color: #fff;
    }
    .pm40-slots {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
    }
    .pm40-slot-pill {
      padding: 6px 6px; border-radius: 10px;
      background: #f5ead8; border: 1.5px solid #e4d2b6;
      font-size: 11px; font-weight: 700; text-align: center;
      color: #8a7158; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      transition: all 0.18s ease;
    }
    .pm40-slot-pill[data-state="active"] {
      background: #ffe8cd; border-color: #eb8c44; color: #6c3a14;
      transform: translateY(-1px);
    }
    .pm40-slot-pill[data-state="done"] {
      background: #e6f3df; border-color: #9ec48e; color: #3f6632;
    }
    .pm40-stage {
      position: relative; width: 100%; height: 224px;
      border-radius: 16px; overflow: hidden;
      border: 2px solid #e6d3b5;
      background-size: cover; background-position: center;
    }
    .pm40-stage-wash {
      position: absolute; inset: 0;
      background: radial-gradient(circle at 50% 35%, rgba(255,255,255,0.12), rgba(74,50,28,0.14));
      pointer-events: none;
    }
    .pm40-badge {
      position: absolute; top: 10px; left: 10px; z-index: 3;
      padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 250, 240, 0.92);
      border: 1px solid rgba(190, 155, 110, 0.45);
      font-size: 12px; font-weight: 800; color: #5c4028;
    }
    .pm40-progress-track {
      position: absolute; left: 10px; right: 10px; bottom: 10px; height: 7px; z-index: 3;
      border-radius: 999px; background: rgba(255,255,255,0.62); overflow: hidden;
    }
    .pm40-progress-fill {
      width: 0%; height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #ffab62, #ff6f61);
      transition: width 0.06s linear;
    }
    .pm40-cat-wrap {
      position: absolute; bottom: 26px; left: 50%; z-index: 2;
      width: 104px; height: 104px;
      transform: translate(-50%, 0);
      display: flex; align-items: center; justify-content: center;
      pointer-events: none;
    }
    .pm40-cat-img {
      width: 100%; height: 100%; object-fit: contain;
      filter: drop-shadow(0 6px 8px rgba(60,40,20,0.22));
    }
    .pm40-cat-fallback {
      width: 78px; height: 78px; border-radius: 50%;
      background: #f5d6a7; border: 2.5px solid #7a583b;
      display: flex; align-items: center; justify-content: center;
      font-size: 36px; box-shadow: 0 6px 10px rgba(60,40,20,0.18);
    }
    .pm40-popup-layer {
      position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden;
    }
    .pm40-popup {
      position: absolute; left: 50%; top: 52%;
      transform: translate(-50%, 0);
      font-size: 14px; font-weight: 900;
      text-shadow: 0 2px 0 #fff, 0 -1px 0 #fff, 1px 0 0 #fff, -1px 0 0 #fff;
      white-space: nowrap;
      animation: pm40FloatUp 0.95s ease-out forwards;
    }
    @keyframes pm40FloatUp {
      0% { opacity: 0; transform: translate(-50%, 10px) scale(0.86); }
      20% { opacity: 1; transform: translate(-50%, -4px) scale(1.06); }
      100% { opacity: 0; transform: translate(-50%, -48px) scale(0.96); }
    }
    .pm40-manual-btn {
      width: 100%; border: none; border-radius: 14px;
      padding: 13px 14px;
      background: linear-gradient(180deg, #ff9950 0%, #ea7328 100%);
      color: #fff; font-size: 14px; font-weight: 900;
      box-shadow: 0 4px 0 #c65917;
      cursor: pointer; touch-action: manipulation;
    }
    .pm40-manual-btn:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #c65917;
    }
    .pm40-manual-btn:disabled {
      opacity: 0.55; cursor: default; transform: none;
    }
  `;
  document.head.appendChild(style);
}

function resolveTheme(slot) {
  const key = slot.activityId || slot.minigameId || slot.id || 'default';
  const base = DEFAULT_ACTIVITY_THEMES[key] || DEFAULT_ACTIVITY_THEMES.default;
  return {
    label: slot.title || slot.label || base.label,
    bgUrl: slot.bgUrl || slot.backgroundUrl || '',
    bgGradient: slot.bgGradient || base.bgGradient,
    motion: slot.motion || base.motion,
    accent: slot.accent || base.accent
  };
}

function scaleRewards(baseRewards = {}, mult = 1) {
  const out = {};
  for (const [k, v] of Object.entries(baseRewards)) {
    if (typeof v !== 'number') continue;
    out[k] = v >= 0 ? Math.round(v * mult) : v; // 음수 비용은 그대로 유지
  }
  return out;
}

function formatPopupEntries(rewards = {}) {
  const list = [];
  for (const [k, v] of Object.entries(rewards)) {
    if (typeof v !== 'number' || v === 0) continue;
    const label = STAT_LABELS[k] || k;
    const sign = v > 0 ? '+' : '';
    const isCoin = k === 'coins' || k === 'gold';
    list.push({
      text: isCoin ? `🪙 ${label} ${sign}${v}` : `${label} ${sign}${v}`,
      color: isCoin ? '#d97706' : v > 0 ? '#e0583c' : '#5b6b7a'
    });
  }
  return list;
}

/**
 * 프메식 3칸 스케줄 미니 실행창 모달 오픈
 * @param {Object} options
 * @param {HTMLElement} [options.host=document.body]
 * @param {Array<Object>} options.slots - 최대 3칸 스케줄 배열 [{ id, title, minigameId, bgUrl, rewards: { coins, charm, ... } }]
 * @param {string} [options.catImageUrl] - 내 고양이 수채화 이미지 URL
 * @param {number} [options.week] - 현재 주차
 * @param {Function} [options.launchManualMinigame] - async (slot, slotIndex) => ({ cleared: boolean, grade?: string, rewardMult?: number, result?: any })
 * @param {Function} [options.onSlotComplete] - (slotResult, slotIndex) => void
 * @param {Function} [options.onAllComplete] - (summary) => void
 * @returns {{ close: Function, unmount: Function }}
 */
export function openPmStageRunner(options = {}) {
  ensureRunnerStyles();

  const host = options.host || document.body;
  const slots = Array.isArray(options.slots) ? options.slots.slice(0, 3) : [];
  if (slots.length === 0) {
    options.onAllComplete?.({ slotResults: [], totalRewards: {}, manualCount: 0 });
    return { close() {}, unmount() {} };
  }

  let speedMult = 1;
  let currentIdx = 0;
  let slotElapsedMs = 0;
  let nextPopupIdx = 0;
  let pausedForManual = false;
  let closed = false;
  let rafId = null;
  let lastFrame = performance.now();

  const slotResults = [];
  const totalRewards = {};
  let currentSlotPopups = [];

  // DOM 생성
  const backdrop = document.createElement('div');
  backdrop.className = 'pm40-backdrop';

  const modal = document.createElement('div');
  modal.className = 'pm40-modal';

  const header = document.createElement('div');
  header.className = 'pm40-header';

  const titleEl = document.createElement('div');
  titleEl.className = 'pm40-title';
  titleEl.textContent = options.week ? `${options.week}주차 스케줄 실행` : '주간 스케줄 실행';

  const speedBtn = document.createElement('button');
  speedBtn.type = 'button';
  speedBtn.className = 'pm40-speed-btn';
  speedBtn.dataset.speed = '1';
  speedBtn.textContent = '1x 배속';

  header.append(titleEl, speedBtn);

  const slotsBar = document.createElement('div');
  slotsBar.className = 'pm40-slots';
  const slotPills = slots.map((s, idx) => {
    const pill = document.createElement('div');
    pill.className = 'pm40-slot-pill';
    pill.dataset.state = idx === 0 ? 'active' : 'pending';
    pill.textContent = `${idx + 1}. ${resolveTheme(s).label}`;
    slotsBar.appendChild(pill);
    return pill;
  });

  const stage = document.createElement('div');
  stage.className = 'pm40-stage';

  const wash = document.createElement('div');
  wash.className = 'pm40-stage-wash';

  const badge = document.createElement('div');
  badge.className = 'pm40-badge';

  const catWrap = document.createElement('div');
  catWrap.className = 'pm40-cat-wrap';

  if (options.catImageUrl) {
    const img = document.createElement('img');
    img.className = 'pm40-cat-img';
    img.alt = '내 고양이';
    img.src = options.catImageUrl;
    img.onerror = () => {
      catWrap.innerHTML = '<div class="pm40-cat-fallback">🐱</div>';
    };
    catWrap.appendChild(img);
  } else {
    catWrap.innerHTML = '<div class="pm40-cat-fallback">🐱</div>';
  }

  const popupLayer = document.createElement('div');
  popupLayer.className = 'pm40-popup-layer';

  const progressTrack = document.createElement('div');
  progressTrack.className = 'pm40-progress-track';
  const progressFill = document.createElement('div');
  progressFill.className = 'pm40-progress-fill';
  progressTrack.appendChild(progressFill);

  stage.append(wash, badge, catWrap, popupLayer, progressTrack);

  const manualBtn = document.createElement('button');
  manualBtn.type = 'button';
  manualBtn.className = 'pm40-manual-btn';
  manualBtn.textContent = '✋ 직접 해서 130% 받기';

  modal.append(header, slotsBar, stage, manualBtn);
  backdrop.appendChild(modal);
  host.appendChild(backdrop);

  const spawnPopup = (text, color) => {
    const el = document.createElement('div');
    el.className = 'pm40-popup';
    el.textContent = text;
    el.style.color = color || '#e0583c';
    el.style.left = `${44 + Math.random() * 14}%`;
    popupLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 980);
  };

  const applySlotTheme = (idx) => {
    const slot = slots[idx];
    const theme = resolveTheme(slot);
    slotElapsedMs = 0;
    nextPopupIdx = 0;
    progressFill.style.width = '0%';

    stage.style.backgroundImage = theme.bgUrl
      ? `url("${theme.bgUrl}"), ${theme.bgGradient}`
      : theme.bgGradient;
    badge.textContent = `${idx + 1}칸 · ${theme.label} (100%)`;

    slotPills.forEach((pill, i) => {
      pill.dataset.state = i < idx ? 'done' : i === idx ? 'active' : 'pending';
    });

    const autoRewards = scaleRewards(slot.rewards || {}, AUTO_REWARD_MULT);
    currentSlotPopups = formatPopupEntries(autoRewards);
    manualBtn.disabled = !options.launchManualMinigame && !slot.onManual;
  };

  const commitSlotResult = (idx, mode, mult, extra = {}) => {
    const slot = slots[idx];
    const finalRewards = scaleRewards(slot.rewards || {}, mult);
    for (const [k, v] of Object.entries(finalRewards)) {
      totalRewards[k] = (totalRewards[k] || 0) + v;
    }
    const res = {
      slotIndex: idx,
      slot,
      mode, // 'auto' | 'manual'
      rewardMultiplier: mult,
      rewards: finalRewards,
      ...extra
    };
    slotResults.push(res);
    options.onSlotComplete?.(res, idx);
  };

  const finishAll = () => {
    if (closed) return;
    const manualCount = slotResults.filter((r) => r.mode === 'manual').length;
    cleanup();
    options.onAllComplete?.({
      slotResults,
      totalRewards,
      manualCount
    });
  };

  const advanceSlot = () => {
    if (closed) return;
    if (currentIdx + 1 < slots.length) {
      currentIdx += 1;
      applySlotTheme(currentIdx);
    } else {
      finishAll();
    }
  };

  const onToggleSpeed = () => {
    speedMult = speedMult === 1 ? 2 : 1;
    speedBtn.dataset.speed = String(speedMult);
    speedBtn.textContent = `${speedMult}x 배속`;
  };

  const onManualClick = async () => {
    if (closed || pausedForManual) return;
    const slot = slots[currentIdx];
    const runner = slot.onManual || options.launchManualMinigame;
    if (typeof runner !== 'function') return;

    pausedForManual = true;
    manualBtn.disabled = true;
    backdrop.style.display = 'none';

    try {
      const outcome = await runner(slot, currentIdx);
      if (closed) return;
      const cleared = outcome?.cleared !== false && outcome?.grade !== 'miss' && outcome?.grade !== 'fail';
      const mult = outcome?.rewardMult ?? (cleared ? MANUAL_REWARD_MULT : AUTO_REWARD_MULT);
      commitSlotResult(currentIdx, 'manual', mult, { manualOutcome: outcome });
    } catch (_) {
      if (closed) return;
      commitSlotResult(currentIdx, 'auto', AUTO_REWARD_MULT);
    } finally {
      if (!closed) {
        pausedForManual = false;
        backdrop.style.display = 'flex';
        lastFrame = performance.now();
        advanceSlot();
      }
    }
  };

  speedBtn.addEventListener('click', onToggleSpeed);
  manualBtn.addEventListener('click', onManualClick);

  const tick = (now) => {
    if (closed) return;
    const rawDt = Math.min(50, now - lastFrame);
    lastFrame = now;

    if (!pausedForManual) {
      const dt = rawDt * speedMult;
      slotElapsedMs += dt;
      const ratio = Math.min(1, slotElapsedMs / SLOT_DURATION_MS);
      progressFill.style.width = `${Math.round(ratio * 100)}%`;

      // 고양이 수채화 이미지 아장아장 / 펄쩍 움직임
      const theme = resolveTheme(slots[currentIdx]);
      const phase = now * 0.005 * speedMult;
      const xOffset = Math.sin(phase) * 46;
      const yOffset =
        theme.motion === 'hop'
          ? -Math.abs(Math.sin(phase * 1.9)) * 24
          : -Math.abs(Math.sin(phase * 2.6)) * 8;
      const flip = Math.cos(phase) >= 0 ? 1 : -1;
      const tilt = Math.sin(phase * 2.2) * 5;
      catWrap.style.transform = `translate(calc(-50% + ${xOffset.toFixed(1)}px), ${yOffset.toFixed(1)}px) scaleX(${flip}) rotate(${tilt.toFixed(1)}deg)`;

      // 실시간 +엽전, +스탯 팝업
      if (currentSlotPopups.length > 0) {
        const triggerRatio = (nextPopupIdx + 1) / (currentSlotPopups.length + 1);
        if (nextPopupIdx < currentSlotPopups.length && ratio >= triggerRatio) {
          const item = currentSlotPopups[nextPopupIdx];
          spawnPopup(item.text, item.color);
          nextPopupIdx += 1;
        }
      }

      if (slotElapsedMs >= SLOT_DURATION_MS) {
        commitSlotResult(currentIdx, 'auto', AUTO_REWARD_MULT);
        advanceSlot();
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  function cleanup() {
    if (closed) return;
    closed = true;
    if (rafId != null) cancelAnimationFrame(rafId);
    speedBtn.removeEventListener('click', onToggleSpeed);
    manualBtn.removeEventListener('click', onManualClick);
    backdrop.remove();
  }

  applySlotTheme(0);
  rafId = requestAnimationFrame(tick);

  return {
    close: cleanup,
    unmount: cleanup
  };
}
