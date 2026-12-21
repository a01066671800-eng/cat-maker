/**
 * 〈길냥이 메이커〉 v4.0 → v4.0.5 — 프메식 3칸 스케줄 미니 실행창
 * 파일명: pm_stage_runner_v40.js (cat-maker/v2_rebuild/ 규격)
 *
 * 주요 기능:
 * - 스케줄 3칸 [실행] 시 화면 중앙 미니 실행창 모달 오픈 → 1칸 → 2칸 → 3칸 순서 진행 (각 5초 = SLOT_DURATION_MS 5000)
 * - 상단 우측 `1x / 2x` 배속 토글 + `⏸ 일시정지 / ▶ 재개` 토글 (5초 여유 동안 직접 플레이 버튼을 누를 시간 확보)
 * - 활동별 수채화 배경 + 활동에 맞는 내 고양이 포즈 스프라이트(사냥=hunt · 다툼=angry · 훈련=jump · 인사=happy · 휴식=sleepy)
 * - 고양이 대사 한 줄·실시간 `+엽전`, `+스탯` 팝업·남은 시간 카운트다운(`⏱ 5.0초`)·진행바 연출
 * - 기본 자동 진행 = 보상 100%
 * - 하단 강조 버튼 `[✋ 직접 해서 130% 받기]` → 클릭 시 해당 칸 미니게임 즉시 진입(클리어 시 1.3배 보상),
 *   복귀 시 `🔥 직접 플레이 130% 보너스 적용! (+30% 추가)` 하이라이트 배너 + 실제 applyScheduleSlot 결과 한 줄 표시
 */

export const SLOT_DURATION_MS = 5000;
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
  bond: '유대',
  curiosity: '호기심'
};

/**
 * v4.0.5 — 스케줄 활동별 실행창 연출 프로필
 *  · pose: assets/sprites/{breed}_{pose}.webp (happy·sleepy·hungry·hunt·jump·angry)
 *  · motion: 실행창 고양이 움직임(run·prowl·hop·rest·walk)
 *  · lines: [입장 대사, 후반 대사]
 */
export const ACTIVITY_STAGE_PROFILES = Object.freeze({
  hunt_forage: {
    pose: 'hunt',
    motion: 'run',
    zzz: false,
    lines: ['냄새가 나… 풀숲에 맛있는 먹이가 있어!', '슥— 덮쳤다! 오늘 사냥 성공!']
  },
  patrol_clash: {
    pose: 'angry',
    motion: 'prowl',
    zzz: false,
    lines: ['이 골목은 내 영역이야. 긴장해!', '하악! 영역 사수 완료!']
  },
  train_groom: {
    pose: 'jump',
    motion: 'hop',
    zzz: false,
    lines: ['빗질 좋아! 폴짝폴짝 기분 좋아~', '반짝반짝 단정한 고양이 완성!']
  },
  social_parttime: {
    pose: 'happy',
    motion: 'hop',
    zzz: false,
    lines: ['안녕하세요! 오늘도 심부름 도와드릴게요~', '칭찬 받았다! 엽전도 챙겼어!']
  },
  rest_walk: {
    pose: 'sleepy',
    motion: 'rest',
    zzz: true,
    lines: ['처마 그늘은 포근해… 조금만 쉴게…', '쿨쿨… 꿈에서도 생선 냄새~']
  }
});

export const DEFAULT_ACTIVITY_THEMES = {
  // v4.0.5 — 스케줄 5대 활동
  hunt_forage: { label: '사냥 / 먹이수급', bgGradient: 'linear-gradient(180deg,#e4f0dc 0%,#c7dec0 100%)', motion: 'run', accent: '#4d8a4b' },
  patrol_clash: { label: '영역순찰 / 다툼', bgGradient: 'linear-gradient(180deg,#f3e2d8 0%,#dfc0ae 100%)', motion: 'prowl', accent: '#b5654a' },
  train_groom: { label: '훈련 / 그루밍', bgGradient: 'linear-gradient(180deg,#efe9fb 0%,#d8cff0 100%)', motion: 'hop', accent: '#8a7ab8' },
  social_parttime: { label: '동네인사 / 알바', bgGradient: 'linear-gradient(180deg,#fff3d6 0%,#f2d79c 100%)', motion: 'hop', accent: '#c99a3e' },
  rest_walk: { label: '휴식 / 산책', bgGradient: 'linear-gradient(180deg,#dce3f5 0%,#b8c5e3 100%)', motion: 'rest', accent: '#5f86ad' },
  // 기존 키 호환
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
      display: flex; flex-direction: column; gap: 8px;
      font-family: inherit; color: #4d3826;
      user-select: none; -webkit-user-select: none;
    }
    .pm40-header {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .pm40-title {
      font-size: 14px; font-weight: 800; color: #5c4028;
    }
    .pm40-controls { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .pm40-speed-btn, .pm40-pause-btn {
      border: 1.5px solid #d5ba93; background: #fff3df; color: #6e4e31;
      border-radius: 999px; padding: 4px 11px;
      font-size: 12px; font-weight: 800; cursor: pointer;
      font-family: inherit; touch-action: manipulation; white-space: nowrap;
    }
    .pm40-speed-btn[data-speed="2"] {
      background: #f28a49; border-color: #df7230; color: #fff;
    }
    .pm40-pause-btn[data-paused="1"] {
      background: #5c86c7; border-color: #466da9; color: #fff;
    }
    .pm40-bonus-banner {
      padding: 10px 12px; border-radius: 14px;
      background: linear-gradient(180deg, #fff1c9 0%, #ffd98a 100%);
      border: 2.5px solid #f08a24;
      box-shadow: 0 0 0 3px rgba(255, 176, 60, 0.28), 0 6px 14px rgba(180, 90, 16, 0.22);
      text-align: center;
      animation: pm40BonusPop 0.34s cubic-bezier(0.22, 1.4, 0.4, 1) both;
    }
    .pm40-bonus-banner[hidden] { display: none !important; }
    .pm40-bonus-main {
      font-size: 15px; font-weight: 900; color: #a8330c;
      letter-spacing: -0.3px; line-height: 1.25;
      text-shadow: 0 1px 0 #fff6da;
    }
    .pm40-bonus-sub { margin-top: 3px; font-size: 10.5px; font-weight: 800; color: #8a4a12; line-height: 1.3; }
    @keyframes pm40BonusPop {
      0% { opacity: 0; transform: scale(0.86) translateY(-4px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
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
    .pm40-slot-pill[data-bonus="130"] {
      box-shadow: 0 0 0 2px rgba(240, 138, 36, 0.38);
    }
    .pm40-slot-pill[data-bonus="130"]::after { content: ' 🔥'; }
    .pm40-stage {
      position: relative; width: 100%; height: 222px;
      border-radius: 16px; overflow: hidden;
      border: 2px solid #e6d3b5;
      background-size: cover; background-position: center;
    }
    .pm40-modal.is-paused .pm40-stage::after {
      content: ''; position: absolute; inset: 0; z-index: 5;
      background: rgba(40, 30, 20, 0.16); pointer-events: none;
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
      max-width: 66%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .pm40-countdown {
      position: absolute; top: 10px; right: 10px; z-index: 3;
      padding: 4px 9px; border-radius: 999px;
      background: rgba(255, 246, 226, 0.95);
      border: 1.5px solid #eab26c;
      font-size: 12px; font-weight: 900; color: #8a4a12;
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .pm40-countdown[data-paused="1"] { background: #5c86c7; border-color: #466da9; color: #fff; }
    .pm40-progress-track {
      position: absolute; left: 10px; right: 10px; bottom: 10px; height: 10px; z-index: 4;
      border-radius: 999px; background: rgba(255,255,255,0.72);
      border: 1px solid rgba(160, 120, 70, 0.28);
      overflow: hidden; box-shadow: inset 0 1px 2px rgba(90, 60, 30, 0.15);
    }
    .pm40-progress-fill {
      width: 0%; height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #ffc16b, #ff7a4d);
      transition: width 0.06s linear;
    }
    .pm40-cat-wrap {
      position: absolute; bottom: 34px; left: 50%; z-index: 2;
      width: 112px; height: 112px;
      transform: translate(-50%, 0);
      display: flex; align-items: center; justify-content: center;
      pointer-events: none;
    }
    .pm40-cat-img {
      width: 100%; height: 100%; object-fit: contain;
      filter: drop-shadow(0 6px 8px rgba(60,40,20,0.22));
    }
    .pm40-cat-img[hidden], .pm40-cat-fallback[hidden] { display: none !important; }
    .pm40-cat-fallback {
      width: 78px; height: 78px; border-radius: 50%;
      background: #f5d6a7; border: 2.5px solid #7a583b;
      display: flex; align-items: center; justify-content: center;
      font-size: 36px; box-shadow: 0 6px 10px rgba(60,40,20,0.18);
    }
    .pm40-zzz {
      position: absolute; right: 18px; top: 46px; z-index: 3;
      font-size: 15px; font-weight: 900; color: #5b6f9a;
      text-shadow: 0 1px 0 #fff;
      animation: pm40Zzz 1.6s ease-in-out infinite;
      pointer-events: none;
    }
    .pm40-zzz[hidden] { display: none !important; }
    @keyframes pm40Zzz {
      0%, 100% { opacity: 0.45; transform: translateY(2px) scale(0.92); }
      50% { opacity: 1; transform: translateY(-4px) scale(1.06); }
    }
    .pm40-cat-line {
      position: absolute; left: 10px; right: 10px; bottom: 26px; z-index: 3;
      padding: 4px 9px; border-radius: 12px;
      background: rgba(255, 252, 245, 0.92);
      border: 1px solid rgba(200, 168, 124, 0.55);
      font-size: 10.5px; font-weight: 800; color: #5c4028; text-align: center;
      line-height: 1.3; pointer-events: none;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .pm40-popup-layer {
      position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden;
    }
    .pm40-popup {
      position: absolute; left: 50%; top: 46%;
      transform: translate(-50%, 0);
      font-size: 15px; font-weight: 900;
      text-shadow: 0 2px 0 #fff, 0 -1px 0 #fff, 1px 0 0 #fff, -1px 0 0 #fff;
      white-space: nowrap;
      animation: pm40FloatUp 1.05s ease-out forwards;
    }
    @keyframes pm40FloatUp {
      0% { opacity: 0; transform: translate(-50%, 10px) scale(0.86); }
      20% { opacity: 1; transform: translate(-50%, -4px) scale(1.06); }
      100% { opacity: 0; transform: translate(-50%, -48px) scale(0.96); }
    }
    .pm40-plan-line {
      font-size: 10px; font-weight: 800; color: #6b543c; line-height: 1.35;
      padding: 0 2px; min-height: 13px;
    }
    .pm40-last-result {
      font-size: 10px; font-weight: 800; color: #2a6a43; line-height: 1.35;
      padding: 4px 8px; border-radius: 10px;
      background: #eef7ec; border: 1px solid #bcd9b4;
    }
    .pm40-last-result[hidden] { display: none !important; }
    .pm40-last-result[data-bonus="130"] {
      background: linear-gradient(180deg, #fff6d9, #ffe3a6);
      border-color: #f0a23a; color: #8a3a0c;
    }
    .pm40-manual-btn {
      width: 100%; border: 2px solid #ffd18b; border-radius: 15px;
      padding: 14px 14px;
      background: linear-gradient(180deg, #ff9e3d 0%, #f0601c 55%, #e04e12 100%);
      color: #fff; font-size: 15.5px; font-weight: 900; letter-spacing: -0.2px;
      box-shadow: 0 4px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30), 0 8px 18px rgba(200, 90, 20, 0.28);
      cursor: pointer; touch-action: manipulation; font-family: inherit;
      text-shadow: 0 1px 1px rgba(120, 40, 0, 0.35);
      animation: pm40ManualPulse 1.4s ease-in-out infinite;
    }
    .pm40-manual-btn:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30);
    }
    .pm40-manual-btn:disabled {
      opacity: 0.55; cursor: default; transform: none; animation: none;
    }
    @keyframes pm40ManualPulse {
      0%, 100% { box-shadow: 0 4px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30), 0 8px 18px rgba(200, 90, 20, 0.28); }
      50% { box-shadow: 0 4px 0 #b8420c, 0 0 0 6px rgba(255, 190, 90, 0.45), 0 8px 22px rgba(240, 110, 20, 0.40); }
    }
    .pm40-manual-hint {
      margin-top: -2px; font-size: 10.5px; font-weight: 800; color: #b0430e;
      text-align: center; line-height: 1.3;
    }
  `;
  document.head.appendChild(style);
}

function resolveTheme(slot) {
  const key = slot.activityId || slot.minigameId || slot.id || 'default';
  const base = DEFAULT_ACTIVITY_THEMES[key] || DEFAULT_ACTIVITY_THEMES.default;
  const profile = ACTIVITY_STAGE_PROFILES[key] || {};
  return {
    key,
    label: slot.title || slot.label || base.label,
    bgUrl: slot.bgUrl || slot.backgroundUrl || '',
    bgGradient: slot.bgGradient || base.bgGradient,
    motion: slot.motion || profile.motion || base.motion,
    accent: slot.accent || base.accent,
    pose: slot.catPose || profile.pose || 'happy',
    catImageUrl: slot.catImageUrl || '',
    lines: Array.isArray(slot.catLines) && slot.catLines.length ? slot.catLines : (profile.lines || []),
    zzz: typeof slot.zzz === 'boolean' ? slot.zzz : !!profile.zzz
  };
}

function scaleRewards(baseRewards = {}, mult = 1) {
  const out = {};
  for (const [k, v] of Object.entries(baseRewards)) {
    if (typeof v !== 'number') continue;
    out[k] = v >= 0 ? Math.round(v * mult) : v; // 음수 비용·트레이드오프는 그대로 유지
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

function formatActualSummary(res) {
  const a = res && res.actual ? res.actual : null;
  const parts = [];
  const stats = a && a.appliedStats && typeof a.appliedStats === 'object' ? a.appliedStats : null;
  if (stats) {
    for (const [k, v] of Object.entries(stats)) {
      if (!Number(v)) continue;
      parts.push(`${STAT_LABELS[k] || k} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    }
  } else if (res && res.rewards) {
    for (const [k, v] of Object.entries(res.rewards)) {
      if (!Number(v)) continue;
      const label = k === 'coins' || k === 'gold' ? '엽전' : STAT_LABELS[k] || k;
      parts.push(`${label} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    }
  }
  if (a) {
    if (a.coinGain) parts.push(`엽전 +${Math.round(a.coinGain)}`);
    if (a.foodGain) parts.push(`사료 +${Math.round(a.foodGain)}`);
    if (a.staminaDelta) parts.push(`체력 ${a.staminaDelta > 0 ? '+' : ''}${Math.round(a.staminaDelta)}`);
    if (a.moodDelta) parts.push(`기분 ${a.moodDelta > 0 ? '+' : ''}${Math.round(a.moodDelta)}`);
    const nd = a.needsDelta || {};
    const needLabels = { full: '배부름', clean: '청결', health: '건강' };
    for (const [k, v] of Object.entries(nd)) {
      if (!Number(v)) continue;
      parts.push(`${needLabels[k] || k} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    }
  }
  const pct = Math.round((Number(res && res.rewardMultiplier) || 1) * 100);
  if (res && res.mode === 'manual' && pct >= Math.round(MANUAL_REWARD_MULT * 100)) parts.push(`🔥 ${pct}% 보너스`);
  else if (pct !== 100) parts.push(`${pct}%`);
  return parts.join(' · ');
}

/**
 * 프메식 3칸 스케줄 미니 실행창 모달 오픈
 * @param {Object} options
 * @param {HTMLElement} [options.host=document.body]
 * @param {Array<Object>} options.slots - 최대 3칸 스케줄 배열 [{ id, activityId, title, minigameId, bgUrl, bgKey, catPose, catImageUrl, catLines, planText, rewards: { coins, wild, ... } }]
 * @param {string} [options.catImageUrl] - 내 고양이 수채화 이미지 URL(기본 폴백)
 * @param {number} [options.week] - 현재 주차
 * @param {Function} [options.launchManualMinigame] - async (slot, slotIndex) => ({ cleared: boolean, grade?: string, rewardMult?: number, result?: any })
 * @param {Function} [options.onSlotComplete] - (slotResult, slotIndex) => (applyScheduleSlot 결과 entry를 반환할 수 있다 — 실행창 '실제 결과' 한 줄에 사용)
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
  let paused = false;
  let currentIdx = 0;
  let slotElapsedMs = 0;
  let nextPopupIdx = 0;
  let pausedForManual = false;
  let closed = false;
  let rafId = null;
  let lastFrame = performance.now();
  let currentSlotLines = [];
  let lineSwapped = false;
  let bonusCount = 0;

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

  const controls = document.createElement('div');
  controls.className = 'pm40-controls';

  const speedBtn = document.createElement('button');
  speedBtn.type = 'button';
  speedBtn.className = 'pm40-speed-btn';
  speedBtn.dataset.speed = '1';
  speedBtn.textContent = '1x 배속';

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'pm40-pause-btn';
  pauseBtn.dataset.paused = '0';
  pauseBtn.setAttribute('aria-pressed', 'false');
  pauseBtn.textContent = '⏸ 일시정지';

  controls.append(speedBtn, pauseBtn);
  header.append(titleEl, controls);

  // v4.0.5 — 직접 플레이 130% 보너스 하이라이트 배너(직접 클리어 후 복귀 시 표시)
  const bonusBanner = document.createElement('div');
  bonusBanner.className = 'pm40-bonus-banner';
  bonusBanner.dataset.directBonusBanner = '1';
  bonusBanner.dataset.bonusPercent = '130';
  bonusBanner.hidden = true;
  const bonusMain = document.createElement('div');
  bonusMain.className = 'pm40-bonus-main';
  bonusMain.textContent = '🔥 직접 플레이 130% 보너스 적용! (+30% 추가)';
  const bonusSub = document.createElement('div');
  bonusSub.className = 'pm40-bonus-sub';
  bonusBanner.append(bonusMain, bonusSub);

  const slotsBar = document.createElement('div');
  slotsBar.className = 'pm40-slots';
  const slotPills = slots.map((s, idx) => {
    const t = resolveTheme(s);
    const pill = document.createElement('div');
    pill.className = 'pm40-slot-pill';
    pill.dataset.state = idx === 0 ? 'active' : 'pending';
    pill.dataset.activityId = s.activityId || s.id || '';
    pill.dataset.minigameId = s.minigameId || '';
    pill.dataset.catPose = t.pose;
    pill.dataset.bgKey = s.bgKey || '';
    pill.dataset.catLine = (t.lines && t.lines[0]) || '';
    pill.textContent = `${idx + 1}. ${t.label}`;
    slotsBar.appendChild(pill);
    return pill;
  });

  const stage = document.createElement('div');
  stage.className = 'pm40-stage';

  const wash = document.createElement('div');
  wash.className = 'pm40-stage-wash';

  const badge = document.createElement('div');
  badge.className = 'pm40-badge';

  const countdownEl = document.createElement('div');
  countdownEl.className = 'pm40-countdown';
  countdownEl.dataset.remainingMs = String(SLOT_DURATION_MS);
  countdownEl.textContent = `⏱ ${(SLOT_DURATION_MS / 1000).toFixed(1)}초`;

  const catWrap = document.createElement('div');
  catWrap.className = 'pm40-cat-wrap';

  const catImg = document.createElement('img');
  catImg.className = 'pm40-cat-img';
  catImg.alt = '내 고양이';
  const catFallback = document.createElement('div');
  catFallback.className = 'pm40-cat-fallback';
  catFallback.textContent = '🐱';
  catFallback.hidden = true;
  catImg.onerror = () => {
    catImg.hidden = true;
    catFallback.hidden = false;
  };
  catImg.onload = () => {
    catImg.hidden = false;
    catFallback.hidden = true;
  };
  if (options.catImageUrl) catImg.src = options.catImageUrl;
  else catFallback.hidden = false;
  catWrap.append(catImg, catFallback);

  const zzzEl = document.createElement('div');
  zzzEl.className = 'pm40-zzz';
  zzzEl.textContent = '💤 Zzz';
  zzzEl.hidden = true;

  const catLineEl = document.createElement('div');
  catLineEl.className = 'pm40-cat-line';
  catLineEl.dataset.catLine = '1';

  const popupLayer = document.createElement('div');
  popupLayer.className = 'pm40-popup-layer';

  const progressTrack = document.createElement('div');
  progressTrack.className = 'pm40-progress-track';
  const progressFill = document.createElement('div');
  progressFill.className = 'pm40-progress-fill';
  progressTrack.appendChild(progressFill);

  stage.append(wash, badge, countdownEl, catWrap, zzzEl, catLineEl, popupLayer, progressTrack);

  const planLineEl = document.createElement('div');
  planLineEl.className = 'pm40-plan-line';
  planLineEl.dataset.planLine = '1';

  const lastResultEl = document.createElement('div');
  lastResultEl.className = 'pm40-last-result';
  lastResultEl.dataset.lastResult = '1';
  lastResultEl.hidden = true;

  const manualBtn = document.createElement('button');
  manualBtn.type = 'button';
  manualBtn.className = 'pm40-manual-btn';
  manualBtn.textContent = '✋ 직접 해서 130% 받기';

  const manualHint = document.createElement('div');
  manualHint.className = 'pm40-manual-hint';
  manualHint.textContent = '🔥 직접 플레이로 클리어하면 성장·엽전 130% (+30% 추가)!';

  modal.append(header, bonusBanner, slotsBar, stage, planLineEl, lastResultEl, manualBtn, manualHint);
  backdrop.appendChild(modal);
  host.appendChild(backdrop);

  const spawnPopup = (text, color) => {
    const el = document.createElement('div');
    el.className = 'pm40-popup';
    el.textContent = text;
    el.style.color = color || '#e0583c';
    el.style.left = `${44 + Math.random() * 14}%`;
    popupLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1080);
  };

  const updateCountdown = () => {
    const remaining = Math.max(0, SLOT_DURATION_MS - slotElapsedMs);
    stage.dataset.remainingMs = String(Math.round(remaining));
    countdownEl.dataset.remainingMs = String(Math.round(remaining));
    if (paused) {
      countdownEl.textContent = `⏸ ${(remaining / 1000).toFixed(1)}초`;
      countdownEl.dataset.paused = '1';
    } else {
      countdownEl.textContent = `⏱ ${(remaining / 1000).toFixed(1)}초`;
      countdownEl.dataset.paused = '0';
    }
  };

  const applySlotTheme = (idx) => {
    const slot = slots[idx];
    const theme = resolveTheme(slot);
    slotElapsedMs = 0;
    nextPopupIdx = 0;
    lineSwapped = false;
    progressFill.style.width = '0%';
    stage.dataset.paused = paused ? '1' : '0';
    countdownEl.dataset.paused = paused ? '1' : '0';

    stage.style.backgroundImage = theme.bgUrl
      ? `url("${theme.bgUrl}"), ${theme.bgGradient}`
      : theme.bgGradient;
    badge.textContent = `${idx + 1}칸 · ${theme.label} (100%)`;

    // v4.0.5 — 활동별 포즈 스프라이트·배경·움직임 메타
    stage.dataset.activityId = slot.activityId || slot.id || '';
    stage.dataset.minigameId = slot.minigameId || '';
    stage.dataset.catPose = theme.pose;
    stage.dataset.motion = theme.motion;
    stage.dataset.bgKey = slot.bgKey || '';
    const poseUrl = theme.catImageUrl || options.catImageUrl || '';
    if (poseUrl) {
      if (catImg.getAttribute('src') !== poseUrl) catImg.src = poseUrl;
      catImg.hidden = false;
      catFallback.hidden = true;
    }
    catImg.dataset.cut = theme.pose;
    catImg.dataset.activityId = slot.activityId || slot.id || '';
    zzzEl.hidden = !theme.zzz;

    currentSlotLines = theme.lines || [];
    catLineEl.textContent = currentSlotLines[0] || '';

    slotPills.forEach((pill, i) => {
      pill.dataset.state = i < idx ? 'done' : i === idx ? 'active' : 'pending';
    });

    const autoRewards = scaleRewards(slot.rewards || {}, AUTO_REWARD_MULT);
    currentSlotPopups = formatPopupEntries(autoRewards);

    // v4.0.5 — 이번 칸 예고 한 줄(스케줄 편성에서 고른 활동·얻는 스탯/엽전)
    let planText = slot.planText || '';
    if (!planText) {
      const entries = formatPopupEntries(autoRewards);
      planText = entries.length ? entries.map((x) => x.text.replace('🪙 ', '')).join(' · ') : theme.label;
    }
    planLineEl.textContent = `📋 이번 칸 예고: ${planText}`;
    planLineEl.dataset.planStats = JSON.stringify(slot.planStats || slot.rewards || {});
    planLineEl.dataset.planCoins = String(slot.planCoins != null ? slot.planCoins : (slot.rewards && slot.rewards.coins) || 0);

    updateCountdown();
    manualBtn.disabled = !options.launchManualMinigame && !slot.onManual;
  };

  const showBonusBanner = (res) => {
    bonusCount += 1;
    const pct = Math.round((Number(res.rewardMultiplier) || MANUAL_REWARD_MULT) * 100);
    bonusBanner.hidden = false;
    bonusBanner.dataset.bonusPercent = String(pct);
    bonusBanner.dataset.bonusSlot = String(res.slotIndex);
    bonusBanner.dataset.bonusCount = String(bonusCount);
    modal.dataset.directBonus = String(pct);
    bonusSub.textContent = `${res.slotIndex + 1}칸 · ${resolveTheme(res.slot).label} — 기본 100% 대비 +${pct - 100}% 성장·엽전 보너스가 반영됐어요!`;
    const pill = slotPills[res.slotIndex];
    if (pill) pill.dataset.bonus = String(pct);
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
    let actual = null;
    try {
      actual = options.onSlotComplete?.(res, idx) ?? null;
    } catch (_) {
      actual = null;
    }
    if (actual && typeof actual === 'object') res.actual = actual;
    slotResults.push(res);

    // v4.0.5 — 실제 applyScheduleSlot 결과 한 줄 (편성 예고·팝업과 같은 값인지 한눈에)
    const summary = formatActualSummary(res);
    const pct = Math.round((Number(mult) || 1) * 100);
    lastResultEl.hidden = false;
    lastResultEl.dataset.slotIndex = String(idx);
    lastResultEl.dataset.mode = mode;
    lastResultEl.dataset.rewardMultiplier = String(mult);
    lastResultEl.dataset.bonus = pct >= Math.round(MANUAL_REWARD_MULT * 100) ? String(pct) : '0';
    if (actual && typeof actual === 'object') {
      lastResultEl.dataset.actualStats = JSON.stringify(actual.appliedStats || {});
      lastResultEl.dataset.actualCoins = String(actual.coinGain ?? '');
      lastResultEl.dataset.actualFood = String(actual.foodGain ?? '');
      lastResultEl.dataset.actualMood = String(actual.moodDelta ?? '');
      lastResultEl.dataset.actualStamina = String(actual.staminaDelta ?? '');
      lastResultEl.dataset.actualNeeds = JSON.stringify(actual.needsDelta || {});
    }
    lastResultEl.textContent = `✅ ${idx + 1}칸 실제 결과 · ${summary || '반영 완료'}`;
    return res;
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

  const onTogglePause = () => {
    if (closed || pausedForManual) return;
    paused = !paused;
    pauseBtn.dataset.paused = paused ? '1' : '0';
    pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    pauseBtn.textContent = paused ? '▶ 재개' : '⏸ 일시정지';
    modal.classList.toggle('is-paused', paused);
    modal.dataset.paused = paused ? '1' : '0';
    stage.dataset.paused = paused ? '1' : '0';
    lastFrame = performance.now();
    updateCountdown();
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
      const committed = commitSlotResult(currentIdx, 'manual', mult, { manualOutcome: outcome });
      if (cleared && mult >= MANUAL_REWARD_MULT - 1e-6) showBonusBanner(committed);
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
  pauseBtn.addEventListener('click', onTogglePause);
  manualBtn.addEventListener('click', onManualClick);

  const tick = (now) => {
    if (closed) return;
    const rawDt = Math.min(50, now - lastFrame);
    lastFrame = now;

    if (!pausedForManual) {
      if (!paused) {
        const dt = rawDt * speedMult;
        slotElapsedMs += dt;
        const ratio = Math.min(1, slotElapsedMs / SLOT_DURATION_MS);
        progressFill.style.width = `${Math.round(ratio * 100)}%`;
        updateCountdown();

        // v4.0.5 — 활동별 고양이 수채화 이미지 움직임(사냥 질주 · 다툼 으르렁 · 훈련 폴짝 · 휴식 스르르 · 인사 통통)
        const theme = resolveTheme(slots[currentIdx]);
        const phase = now * 0.005 * speedMult;
        let xOffset;
        let yOffset;
        let flip = 1;
        let tilt;
        if (theme.motion === 'rest') {
          xOffset = Math.sin(now * 0.0016) * 6;
          yOffset = Math.sin(now * 0.003) * 2.5 + 2;
          tilt = Math.sin(now * 0.0022) * 2.2;
        } else if (theme.motion === 'run' || theme.motion === 'prowl') {
          const sp = theme.motion === 'run' ? 1.35 : 0.9;
          xOffset = Math.sin(phase * sp) * 58;
          yOffset = -Math.abs(Math.sin(phase * sp * 2.1)) * (theme.motion === 'run' ? 14 : 8);
          flip = Math.cos(phase * sp) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * sp * 2.2) * 7;
        } else if (theme.motion === 'hop') {
          xOffset = Math.sin(phase) * 34;
          yOffset = -Math.abs(Math.sin(phase * 1.9)) * 26;
          flip = Math.cos(phase) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 2.2) * 5;
        } else {
          xOffset = Math.sin(phase) * 46;
          yOffset = -Math.abs(Math.sin(phase * 2.6)) * 8;
          flip = Math.cos(phase) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 2.2) * 5;
        }
        catWrap.style.transform = `translate(calc(-50% + ${xOffset.toFixed(1)}px), ${yOffset.toFixed(1)}px) scaleX(${flip}) rotate(${tilt.toFixed(1)}deg)`;

        // 후반 대사로 한 번 바꿔 준다
        if (!lineSwapped && ratio >= 0.5 && currentSlotLines.length > 1) {
          catLineEl.textContent = currentSlotLines[1];
          lineSwapped = true;
        }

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
    }

    rafId = requestAnimationFrame(tick);
  };

  function cleanup() {
    if (closed) return;
    closed = true;
    if (rafId != null) cancelAnimationFrame(rafId);
    speedBtn.removeEventListener('click', onToggleSpeed);
    pauseBtn.removeEventListener('click', onTogglePause);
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
