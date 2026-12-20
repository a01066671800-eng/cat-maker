// 〈길냥이 메이커 2.0〉 v3.1 — 육성 밸런스 & 스케줄 편의 모듈
// (알밤2호(@albam2ho9) 님 비서 모듈 pm_balance_v31.js 원문을 v2_rebuild 실제 스탯 키·스케줄 키에 맞춰 적용)
//
//  1. ⚡ 번개 건너뛰기 보상 35% (직접 플레이 100%~130%)
//     - LIGHTNING_SKIP_RATIO = 0.35 · DIRECT_PLAY_MIN_RATIO = 1.0 · DIRECT_PLAY_MAX_RATIO = 1.3
//     - resolvePlayRewardRatio({ skippedWithLightning, grade, performance })
//  2. 순응 ↔ 야생 시소 트레이드오프 & 52주 성장 페이스
//     - 사냥/먹이수급 → 야생↑ · 순응↓ / 영역순찰/다툼 → 야생↑↑ · 순응↓
//     - 훈련/그루밍 → 순응↑ · 야생↓ / 동네인사/알바 → 순응↑ · 유대↑ · 엽전↑
//     - 휴식/산책 → 체력·기분 회복 · 유대 소폭
//     - PACE_SCALE_BY_STAGE(아기 0.40 → 청소년 0.44 → 성체 0.48)로 12주차 ~120~170 · 52주차 ~350~450 페이스
//     - 음수 트레이드오프(시소 감소)에는 보상 배율(건너뛰기 35%)을 곱하지 않아 건너뛰기로 페널티를 회피할 수 없다
//  3. 직전 주 3칸 편성 자동 기억 & 원탭 프리셋 3종(야생 사냥형 · 순응 집냥이형 · 균형형)
//     - rememberLastWeekSchedule / restoreLastWeekSchedule / applySchedulePreset / mountPresetAndMemoryBar

import { rollScheduleCoins } from './economy_and_pacing_v31.js';

export const STAT_CAP = 500;
export const TOTAL_WEEKS = 52;
export const SCHEDULE_SLOT_COUNT = 3;

/** 보상 배율 상수 — ⚡ 건너뛰기 35% · 직접 플레이 100%~130% */
export const LIGHTNING_SKIP_RATIO = 0.35;
export const DIRECT_PLAY_MIN_RATIO = 1.0;
export const DIRECT_PLAY_MAX_RATIO = 1.3;

/** 등급별 직접 플레이 보상 배율 — 모두 100%~130% 범위 안 */
export const GRADE_REWARD_RATIO = Object.freeze({
  대성공: 1.3,
  성공: 1.15,
  아쉬움: 1.0,
  실패: 1.0,
});

/**
 * 52주 성장 페이스 스케일
 *  · 아기 1~16주 0.40 → 청소년 17~34주 0.44 → 성체 35~52주 0.48
 *  · 12주차 주력 스탯 120~170, 52주 완주 시 특화 스탯 350~450 수준
 */
export const PACE_SCALE_BY_STAGE = Object.freeze({
  kitten: 0.4, // 1~16주
  adolescent: 0.44, // 17~34주
  adult: 0.48, // 35~52주
});

/**
 * 5대 활동 시소 트레이드오프 — v2_rebuild 실제 스탯 키(obedience·wild·curiosity·bond·stamina)로 매핑
 *  · 원문의 wildness → wild · obedience → obedience · bond → bond · happiness → mood 로 옮겼다
 *  · base 델타는 v2_rebuild 500 스케일 기준값이며, 여기에 단계 페이스(0.40~0.48)와 보상 배율이 곱해진다
 */
export const BALANCE_ACTIVITIES_V31 = Object.freeze({
  hunt_forage: {
    id: 'hunt_forage',
    label: '사냥 / 먹이수급',
    statDeltas: { wild: 3, obedience: -3, curiosity: 2 }, // 야생↑ · 순응↓
    needsDelta: { full: 6 },
    moodDelta: 0,
    foodGain: 1,
  },
  patrol_clash: {
    id: 'patrol_clash',
    label: '영역순찰 / 다툼',
    statDeltas: { wild: 4, obedience: -4 }, // 야생↑↑ · 순응↓
    needsDelta: { health: 2 },
    moodDelta: 0,
    foodGain: 0,
    territoryWeeks: 1, // 영역을 순찰해 사료 자리를 지킨 주 — 그 주 주간 식비 -1엽전
  },
  train_groom: {
    id: 'train_groom',
    label: '훈련 / 그루밍',
    statDeltas: { obedience: 5, wild: -3, curiosity: 2 }, // 순응↑ · 야생↓
    needsDelta: { clean: 14 },
    moodDelta: 4,
    foodGain: 0,
  },
  social_parttime: {
    id: 'social_parttime',
    label: '동네인사 / 알바',
    statDeltas: { obedience: 3, bond: 4, curiosity: 1 }, // 순응↑ · 유대↑ · 엽전↑
    needsDelta: {},
    moodDelta: 2,
    foodGain: 0,
  },
  rest_walk: {
    id: 'rest_walk',
    label: '휴식 / 산책',
    statDeltas: { bond: 2, stamina: 12 }, // 체력·기분 회복 · 유대 소폭
    needsDelta: { full: -4, clean: -2 },
    moodDelta: 14,
    foodGain: 0,
  },
});

/** 원탭 스케줄 프리셋 3종 */
export const SCHEDULE_PRESETS_V31 = Object.freeze({
  wild_hunter: {
    id: 'wild_hunter',
    label: '야생 사냥형',
    icon: '🌿',
    description: '야생·영역 특화 (사냥 → 순찰 → 휴식)',
    slots: ['hunt_forage', 'patrol_clash', 'rest_walk'],
  },
  obedient_housecat: {
    id: 'obedient_housecat',
    label: '순응 집냥이형',
    icon: '🪮',
    description: '순응·유대 특화 (훈련 → 인사/알바 → 휴식)',
    slots: ['train_groom', 'social_parttime', 'rest_walk'],
  },
  balanced: {
    id: 'balanced',
    label: '균형형',
    icon: '⚖️',
    description: '야생·순응·유대 균형 (사냥 → 훈련 → 인사/알바)',
    slots: ['hunt_forage', 'train_groom', 'social_parttime'],
  },
});

export const PRESET_IDS = Object.freeze(Object.keys(SCHEDULE_PRESETS_V31));
const LAST_SLOTS_STORAGE_KEY = 'cat_maker_v31_last_slots';

export function clampStat(value, min = 0, max = STAT_CAP) {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function getStagePaceScale(week = 1) {
  const w = Math.max(1, Math.min(TOTAL_WEEKS, Number(week) || 1));
  if (w >= 35) return PACE_SCALE_BY_STAGE.adult;
  if (w >= 17) return PACE_SCALE_BY_STAGE.adolescent;
  return PACE_SCALE_BY_STAGE.kitten;
}

/**
 * 직접 플레이 vs ⚡ 번개 건너뛰기 보상 배율 산출
 *  · 직접 플레이: 1.0 ~ 1.3 (100% ~ 130%)
 *  · ⚡ 건너뛰기: 0.35 (35%)
 */
export function resolvePlayRewardRatio({ skippedWithLightning = false, performance = null, grade = null } = {}) {
  if (skippedWithLightning) return LIGHTNING_SKIP_RATIO;

  if (grade && GRADE_REWARD_RATIO[grade] != null) return GRADE_REWARD_RATIO[grade];

  if (typeof performance === 'number' && Number.isFinite(performance)) {
    const p = Math.max(0, Math.min(1, performance));
    return Number((DIRECT_PLAY_MIN_RATIO + (DIRECT_PLAY_MAX_RATIO - DIRECT_PLAY_MIN_RATIO) * p).toFixed(2));
  }
  return DIRECT_PLAY_MIN_RATIO;
}

/** ⚡ 번개 건너뛰기 결과 생성기 (35% 보상) */
export function skipMinigameWithLightningV31({ activityId, minigameId, slotIndex = 0 } = {}) {
  return {
    minigameId,
    activityId,
    slotIndex,
    skippedWithLightning: true,
    grade: 'skipped',
    rawGrade: 'skip',
    rewardRatio: LIGHTNING_SKIP_RATIO,
    scoreRatio: LIGHTNING_SKIP_RATIO,
  };
}

/**
 * 52주 페이스 + 시소 트레이드오프 + 건너뛰기(35%)/직접플레이(100~130%) 성장 계산 (순수 함수)
 *  · 양수 성장과 엽전은 rewardRatio 반영 (건너뛰기 시 35%)
 *  · 음수 트레이드오프(시소 감소) 및 생활 수치는 페이스 배율만 적용해 페널티 회피 방지
 *  · 결과 statDelta 는 v2_rebuild 500 스케일(체력은 100)에 바로 더하는 최종 델타다
 */
export function computeBalancedGrowthV31(state = {}, activityId = 'rest_walk', playResult = {}) {
  const activity = BALANCE_ACTIVITIES_V31[activityId] ?? BALANCE_ACTIVITIES_V31.rest_walk;
  const week = Math.max(1, Number(state.week ?? 1) || 1);
  const paceScale = getStagePaceScale(week);
  const skipped = Boolean(playResult.skippedWithLightning);
  const rewardRatio = resolvePlayRewardRatio({
    skippedWithLightning: skipped,
    performance: playResult.performance,
    grade: playResult.grade,
  });

  const statDelta = {};
  for (const [statKey, rawDelta] of Object.entries(activity.statDeltas)) {
    const base = Number(rawDelta) || 0;
    if (!base) continue;
    let delta;
    if (base > 0) {
      // 양수 성장 — 52주 페이스 × 보상 배율(직접 100~130% · ⚡ 건너뛰기 35%)
      delta = Math.max(0, Math.round(base * paceScale * rewardRatio));
    } else {
      // 시소 트레이드오프 감소치 — 건너뛰기로 페널티를 피할 수 없다(보상 배율 미적용)
      delta = Math.min(-1, Math.round(base * paceScale));
    }
    statDelta[statKey] = delta;
  }

  // 엽전 — 활동별 수익 테이블(동네인사/알바 6~8 · 일반 0~2). 직접 플레이 시 테이블 값, ⚡ 건너뛰기는 그 35%
  const rolled = rollScheduleCoins(activityId, { rng: typeof playResult.rng === 'function' ? playResult.rng : Math.random });
  const coinGain = skipped ? Math.max(0, Math.round(rolled * rewardRatio)) : Math.max(0, rolled);
  const foodGain = skipped ? 0 : Math.max(0, activity.foodGain || 0);
  const territoryWeeks = skipped ? 0 : Math.max(0, activity.territoryWeeks || 0);

  // 생활 수치(기분·배부름·청결·건강) — 페이스/배율 대상이 아닌 고정 생활 변화
  const needsDelta = { ...(activity.needsDelta || {}) };
  const moodDelta = activity.moodDelta || 0;

  return {
    activityId: activity.id,
    skippedWithLightning: skipped,
    rewardRatio,
    paceScale,
    grade: playResult.grade ?? null,
    statDelta,
    coinGain,
    foodGain,
    territoryWeeks,
    needsDelta,
    moodDelta,
  };
}

/**
 * 상태에 직접 반영하는 헬퍼(순수 시뮬레이션·검증용) — 엔진은 같은 계산을 자체 장부와 함께 적용한다.
 */
export function applyBalancedGrowthV31(state, activityId, playResult = {}) {
  const g = computeBalancedGrowthV31(state, activityId, playResult);
  const capOf = (k) => (k === 'stamina' ? 100 : STAT_CAP);
  const appliedStats = {};
  for (const [k, delta] of Object.entries(g.statDelta)) {
    const prev = Number(state.stats?.[k] ?? 0);
    const next = Math.max(0, Math.min(capOf(k), prev + delta));
    state.stats[k] = next;
    appliedStats[k] = next - prev;
  }
  state.coins = Math.max(0, Number(state.coins ?? 0) + g.coinGain);
  state.inventory = state.inventory || {};
  if (g.foodGain > 0) state.inventory.dryFood = (Number(state.inventory.dryFood) || 0) + g.foodGain;
  if (g.territoryWeeks > 0) state.territoryWeeks = Math.max(Number(state.territoryWeeks) || 0, g.territoryWeeks);
  if (state.needs) {
    for (const [k, v] of Object.entries(g.needsDelta || {})) {
      if (typeof state.needs[k] === 'number' && v) state.needs[k] = Math.max(0, Math.min(100, state.needs[k] + v));
    }
  }
  if (typeof state.mood === 'number' && g.moodDelta) state.mood = Math.max(0, Math.min(100, state.mood + g.moodDelta));
  return { ...g, appliedStats };
}

/* =========================================================================
 * 직전 주 3칸 편성 자동 기억 & 원탭 프리셋
 * ========================================================================= */

function sanitizeSlots(slots) {
  if (!Array.isArray(slots) || slots.length !== SCHEDULE_SLOT_COUNT) return null;
  return slots.map((id) => (BALANCE_ACTIVITIES_V31[id] ? id : 'rest_walk'));
}

/** 지난주 3칸 편성을 기억한다 (주간 결산 때 호출 · localStorage 에도 백업) */
export function rememberLastWeekSchedule(state, slots = state?.scheduleSlots) {
  const valid = sanitizeSlots(slots);
  if (!valid) return null;
  if (state) state.lastScheduleSlots = [...valid];
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(LAST_SLOTS_STORAGE_KEY, JSON.stringify(valid));
    } catch (_) {
      /* ignore storage errors */
    }
  }
  return valid;
}

/** 기억해 둔 지난주 3칸 편성 (없으면 null) */
export function getLastWeekSchedule(state = {}) {
  const fromState = sanitizeSlots(state.lastScheduleSlots);
  if (fromState) return fromState;
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = sanitizeSlots(JSON.parse(localStorage.getItem(LAST_SLOTS_STORAGE_KEY) || 'null'));
      if (saved) return saved;
    } catch (_) {
      /* ignore parse errors */
    }
  }
  return null;
}

export function restoreLastWeekSchedule(state) {
  if (!state) return null;
  const saved = getLastWeekSchedule(state);
  if (saved) {
    state.lastScheduleSlots = [...saved];
    state.scheduleSlots = [...saved];
    state.activePreset = null;
    return [...saved];
  }
  return null;
}

/** 원탭 프리셋 적용 — state.scheduleSlots 를 프리셋 3칸으로 교체한다 (지난주 기억은 건드리지 않는다) */
export function applySchedulePreset(state, presetId) {
  const preset = SCHEDULE_PRESETS_V31[presetId];
  if (!preset) return { ok: false, reason: 'unknown_preset' };
  if (!state) return { ok: false, reason: 'no_state' };
  state.scheduleSlots = [...preset.slots];
  state.activePreset = preset.id;
  return {
    ok: true,
    presetId: preset.id,
    label: preset.label,
    slots: [...state.scheduleSlots],
  };
}

/** 새 회차 시작 때 지난주 기억(로컬 저장)을 비운다 */
export function clearLastWeekScheduleMemory(state = null) {
  if (state) state.lastScheduleSlots = null;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(LAST_SLOTS_STORAGE_KEY);
    } catch (_) {
      /* ignore storage errors */
    }
  }
  return null;
}

/** 현재 3칸 편성과 일치하는 프리셋 id (없으면 null) */
export function matchPresetOf(slots = []) {
  const key = JSON.stringify(slots);
  for (const preset of Object.values(SCHEDULE_PRESETS_V31)) {
    if (JSON.stringify(preset.slots) === key) return preset.id;
  }
  return null;
}

/** 프리셋 3종 + 직전 주 불러오기 원탭 UI 바 (원문 모듈 API 유지 — 실제 화면은 schedule_ui.js) */
export function mountPresetAndMemoryBar(container, { state, onChange } = {}) {
  if (!container || typeof document === 'undefined') return null;

  const bar = document.createElement('div');
  bar.className = 'sc-pm-preset-bar';
  bar.innerHTML = `
    <button type="button" data-preset="wild_hunter">야생 사냥형</button>
    <button type="button" data-preset="obedient_housecat">순응 집냥이형</button>
    <button type="button" data-preset="balanced">균형형</button>
    <button type="button" data-action="restore-last">직전 주 유지</button>
  `;

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const presetId = btn.dataset.preset;
    if (presetId) {
      const res = applySchedulePreset(state, presetId);
      if (res.ok) onChange?.(res.slots, presetId);
      return;
    }

    if (btn.dataset.action === 'restore-last') {
      const slots = restoreLastWeekSchedule(state);
      if (slots) onChange?.(slots, 'last_week');
    }
  });

  container.appendChild(bar);
  return bar;
}

export default {
  STAT_CAP,
  TOTAL_WEEKS,
  SCHEDULE_SLOT_COUNT,
  LIGHTNING_SKIP_RATIO,
  DIRECT_PLAY_MIN_RATIO,
  DIRECT_PLAY_MAX_RATIO,
  GRADE_REWARD_RATIO,
  PACE_SCALE_BY_STAGE,
  BALANCE_ACTIVITIES_V31,
  SCHEDULE_PRESETS_V31,
  PRESET_IDS,
  clampStat,
  getStagePaceScale,
  resolvePlayRewardRatio,
  skipMinigameWithLightningV31,
  computeBalancedGrowthV31,
  applyBalancedGrowthV31,
  rememberLastWeekSchedule,
  getLastWeekSchedule,
  restoreLastWeekSchedule,
  clearLastWeekScheduleMemory,
  applySchedulePreset,
  matchPresetOf,
  mountPresetAndMemoryBar,
};
