// 〈길냥이 메이커 2.0〉 v3.0 → v3.1 — 프린세스 메이커식 주간 3칸 스케줄 육성 루프
// (알밤2호(@albam2ho9) 님 비서 모듈 pm_schedule_loop.js 원문을 v2_rebuild 실제 17종 미니게임 키·스탯·상점 구조에 맞춰 적용)
// v3.1 — pm_balance_v31.js(번개 35% · 순응↔야생 시소 · 52주 페이스 · 프리셋/직전 주 기억)를 이 모듈의 단일 계산 경로로 통합
//
//  · 한 주 = 3칸 스케줄 편성(사냥/먹이수급 · 영역순찰/다툼 · 동네 인사 · 훈련/그루밍 · 휴식/산책)
//  · 실행 → 슬롯별 연출 + v2_rebuild 17종 미니게임(주간 핵심 콘텐츠) + ⚡ 번개 건너뛰기(보상 35%)
//  · 능력치 성장(성장 4종 상한 500 · 체력 100) → 주간 결산(유지비 정산) & 이벤트 → 계절 품평회 → 52주 엔딩
//  · 17종 미니게임 4주 간격 순차 해금(v2_rebuild 실제 키: pet·feed·hunt … territory_fight)
//  · 성장 단계(아기 1~16주 → 청소년 17~34주 → 성체 35~52주)에 맞춰 난이도·보상 배율 동반 상승
//  · v3.5 — 보상 배율 ⚡건너뛰기 0.70 · 실패 0.80 · 성공 1.00 · 대성공 1.20 (v35_rewards_and_late_game)
//  · 사료 0개일 때 언제든 엽전으로 즉시 구매·급여(상점 단일 가격 소스 경유)
import {
  MINIGAME_UNLOCK_SCHEDULE,
  DIFFICULTY_TIERS,
  getDifficultyByWeek,
} from '../data/difficulty_scaling.js';
import {
  STAT_CAP as V31_STAT_CAP,
  TOTAL_WEEKS as V31_TOTAL_WEEKS,
  SCHEDULE_SLOT_COUNT as V31_SLOT_COUNT,
  LIGHTNING_SKIP_RATIO,
  BALANCE_ACTIVITIES_V31,
  SCHEDULE_PRESETS_V31,
  computeBalancedGrowthV31,
  getStagePaceScale,
  resolvePlayRewardRatio,
  skipMinigameWithLightningV31,
  applySchedulePreset,
  rememberLastWeekSchedule,
  restoreLastWeekSchedule,
  getLastWeekSchedule,
  matchPresetOf,
} from './pm_balance_v31.js';

export {
  LIGHTNING_SKIP_RATIO,
  SCHEDULE_PRESETS_V31,
  getStagePaceScale,
  resolvePlayRewardRatio,
  skipMinigameWithLightningV31,
  applySchedulePreset,
  rememberLastWeekSchedule,
  restoreLastWeekSchedule,
  getLastWeekSchedule,
  matchPresetOf,
};

export const STAT_CAP = V31_STAT_CAP;
export const SCHEDULE_SLOT_COUNT = V31_SLOT_COUNT;
export const TOTAL_WEEKS = V31_TOTAL_WEEKS;

/** 성장 단계 — 아기 1~16주 → 청소년 17~34주 → 성체 35~52주 */
export const GROWTH_STAGES = Object.freeze({
  baby: {
    id: 'baby',
    label: '아기',
    minWeek: 1,
    maxWeek: 4,
    baseDifficulty: 1,
    rewardMultiplier: 1.0,
    desc: '아기 시절 — 첫 눈뜸과 돌봄으로 감각을 깨워요',
  },
  kitten: {
    id: 'kitten',
    label: '꼬마냥',
    minWeek: 5,
    maxWeek: 16,
    baseDifficulty: 1,
    rewardMultiplier: 1.0,
    desc: '호기심 많은 꼬마냥 — 기본 미니게임으로 동네를 탐험해요',
  },
  adolescent: {
    id: 'adolescent',
    label: '청소년냥',
    minWeek: 17,
    maxWeek: 34,
    baseDifficulty: 2,
    rewardMultiplier: 1.25,
    desc: '개구쟁이 청소년냥 — 한 단계 높은 도전이 기다려요',
  },
  adult: {
    id: 'adult',
    label: '어른냥',
    minWeek: 35,
    maxWeek: 52,
    baseDifficulty: 4,
    rewardMultiplier: 1.75,
    desc: '당당한 어른냥 — 골목의 달인 난이도와 최고 보상',
  },
});

/** 17종 미니게임 해금 테이블 — v2_rebuild 실제 키(difficulty_scaling.js)에 스케줄 분류를 붙인다 */
const MINIGAME_CATEGORY = Object.freeze({
  pet: 'train',
  feed: 'social',
  hunt: 'hunt',
  rest: 'rest',
  groom: 'train',
  real_hunt: 'hunt',
  wall: 'patrol',
  star_walk: 'rest',
  mouse_combo: 'hunt',
  fishing: 'hunt',
  memory_snack: 'social',
  yarn_roll: 'train',
  sunbeam_spot: 'rest',
  firefly_catch: 'train',
  roof_balance: 'patrol',
  butt_pat: 'train',
  territory_fight: 'patrol',
  fish_heist: 'hunt', // v4.7 — 생선가게 몰래 서리 (사냥/먹이수급 계열)
});

export const MINIGAME_UNLOCK_TABLE = Object.freeze(
  MINIGAME_UNLOCK_SCHEDULE.map((m) => ({
    id: m.id,
    title: m.title,
    emoji: m.emoji,
    category: MINIGAME_CATEGORY[m.id] || 'train',
    unlockWeek: m.unlockWeek,
    slot: m.slot,
  }))
);

/** 5대 활동 표시 메타 — 수치(성장·엽전)는 pm_balance_v31.js 의 BALANCE_ACTIVITIES_V31 이 단일 원본 */
const ACTIVITY_META = Object.freeze({
  hunt_forage: {
    icon: '🌿',
    category: 'hunt',
    color: '#7d9a52',
    desc: '풀숲과 골목을 뒤져 먹이를 잡고 야생 감각을 키워요 (야생↑ · 순응↓)',
    minigamePool: ['hunt', 'real_hunt', 'mouse_combo', 'fishing'],
  },
  // v4.8.1 — 생선가게 서리 독립 활동 (5주차 해금 · 사냥/먹이수급과 별도 슬롯)
  fish_heist: {
    icon: '🐟',
    category: 'hunt',
    color: '#3c859e',
    desc: '시장 생선가게에 살금살금 잠입해 생선을 서리하는 대담한 한 수 (호기심↑ · 야생↑ · 유대감↑)',
    minigamePool: ['fish_heist'],
    unlockWeek: 5,
  },
  patrol_clash: {
    icon: '⚔️',
    category: 'patrol',
    color: '#b5654a',
    desc: '골목 영역을 순찰하고 라이벌과 기싸움으로 담력을 길러요 (야생↑↑ · 순응↓)',
    minigamePool: ['wall', 'territory_fight', 'roof_balance', 'hunt'],
  },
  social_parttime: {
    icon: '🤝',
    category: 'social',
    color: '#c99a3e',
    desc: '이웃에게 인사하고 심부름을 도우며 인연과 엽전을 쌓아요 (순응↑ · 유대감↑ · 엽전+6~8) — 🧩 냥냥짝 직접 플레이',
    minigamePool: ['pet', 'feed', 'memory_snack', 'fishing'],
  },
  train_groom: {
    icon: '🪮',
    category: 'train',
    color: '#8a7ab8',
    desc: '빗질과 놀이로 단정한 습관과 총명함을 다져요 (순응↑ · 야생↓) — 💥 냥냥팡 직접 플레이',
    minigamePool: ['groom', 'pet', 'butt_pat', 'yarn_roll', 'firefly_catch', 'memory_snack'],
  },
  rest_walk: {
    icon: '🌙',
    category: 'rest',
    color: '#5f86ad',
    desc: '처마 그늘에서 낮잠을 자고 밤 골목을 산책하며 쉬어요 (체력·기분 회복 · 유대감 소폭)',
    minigamePool: ['rest', 'star_walk', 'sunbeam_spot', 'roof_balance'],
  },
});

/** 주간 스케줄 5대 활동 — v3.1 시소 트레이드오프가 반영된 단일 활동 표 */
export const SCHEDULE_ACTIVITIES = Object.freeze(
  Object.fromEntries(
    Object.keys(BALANCE_ACTIVITIES_V31).map((id) => {
      const bal = BALANCE_ACTIVITIES_V31[id];
      const meta = ACTIVITY_META[id] || {};
      return [
        id,
        {
          id,
          label: bal.label,
          icon: meta.icon || '🐾',
          category: meta.category || 'train',
          color: meta.color || '#8a7ab8',
          desc: meta.desc || '',
          statDeltas: bal.statDeltas,
          needsDelta: bal.needsDelta,
          moodDelta: bal.moodDelta,
          foodGain: bal.foodGain,
          minigamePool: meta.minigamePool || ['pet'],
          unlockWeek: meta.unlockWeek || 1,
        },
      ];
    })
  )
);

export const ACTIVITY_IDS = Object.freeze(Object.keys(SCHEDULE_ACTIVITIES));
export const DEFAULT_SCHEDULE_SLOTS = Object.freeze(['hunt_forage', 'train_groom', 'rest_walk']);

export function clampStat(value, min = 0, max = STAT_CAP) {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function getGrowthStage(week = 1) {
  const w = Math.max(1, Math.min(TOTAL_WEEKS, Number(week) || 1));
  if (w >= GROWTH_STAGES.adult.minWeek) return GROWTH_STAGES.adult;
  if (w >= GROWTH_STAGES.adolescent.minWeek) return GROWTH_STAGES.adolescent;
  if (w >= GROWTH_STAGES.kitten.minWeek) return GROWTH_STAGES.kitten;
  return GROWTH_STAGES.baby;
}

/** 현재 주차의 난이도(1~4)·보상 배율(1.0x→1.75x) — 12주마다 한 단계 오른다 */
export function getStageDifficultyAndReward(state, slotIndex = 0) {
  const week = Math.max(1, Math.min(TOTAL_WEEKS, Number(state?.week ?? 1) || 1));
  const stage = getGrowthStage(week);
  const difficulty = getDifficultyByWeek(week);
  const tier = DIFFICULTY_TIERS[difficulty] || DIFFICULTY_TIERS[1];
  return {
    stageId: stage.id,
    stageLabel: stage.label,
    week,
    difficulty,
    tierLabel: tier.label,
    rewardMultiplier: tier.rewardMultiplier,
    paceScale: getStagePaceScale(week),
    slotIndex,
  };
}

/** 해금된 미니게임(현재 주차) & 다음 해금 안내 */
export function getUnlockedMinigames(week = 1) {
  const w = Math.max(1, Number(week) || 1);
  const unlocked = MINIGAME_UNLOCK_TABLE.filter((m) => m.unlockWeek <= w);
  const upcoming = MINIGAME_UNLOCK_TABLE.filter((m) => m.unlockWeek > w);
  const nextUnlockWeek = upcoming.length ? Math.min(...upcoming.map((m) => m.unlockWeek)) : null;
  const newlyUnlockedThisWeek = MINIGAME_UNLOCK_TABLE.filter((m) => m.unlockWeek === w);
  return { unlocked, upcoming, nextUnlockWeek, newlyUnlockedThisWeek, total: MINIGAME_UNLOCK_TABLE.length };
}

export function minigameInfo(id) {
  return MINIGAME_UNLOCK_TABLE.find((m) => m.id === id) || null;
}

export function ensureScheduleSlots(state) {
  if (!state) return DEFAULT_SCHEDULE_SLOTS.slice();
  if (
    !Array.isArray(state.scheduleSlots) ||
    state.scheduleSlots.length !== SCHEDULE_SLOT_COUNT ||
    state.scheduleSlots.some((id) => !SCHEDULE_ACTIVITIES[id])
  ) {
    state.scheduleSlots = DEFAULT_SCHEDULE_SLOTS.slice();
  }
  // v4.8.1 — 아직 해금 전(5주차 미만) 생선가게 서리 칸이 들어 있으면 사냥/먹이수급으로 되돌린다
  const wk = Number(state.week) || 1;
  state.scheduleSlots = state.scheduleSlots.map((id) => {
    const a = SCHEDULE_ACTIVITIES[id];
    if (a && (Number(a.unlockWeek) || 1) > wk) return 'hunt_forage';
    return id;
  });
  return state.scheduleSlots;
}

export function setScheduleSlot(state, slotIndex, activityId) {
  if (!state) return false;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SCHEDULE_SLOT_COUNT) return false;
  const act = SCHEDULE_ACTIVITIES[activityId];
  if (!act) return false;
  // v4.8.1 — 생선가게 서리 활동은 5주차 해금(미니게임 해금 주차와 동일)
  if ((Number(act.unlockWeek) || 1) > (Number(state.week) || 1)) return false;
  ensureScheduleSlots(state);
  state.scheduleSlots[slotIndex] = activityId;
  state.activePreset = matchPresetOf(state.scheduleSlots);
  return true;
}

/** 슬롯에 등장할 해금 미니게임 선정 — 활동 풀에서 아직 해금된 것만, 없으면 전체 해금 풀에서(같은 주 중복 최소화) */
export function pickMinigameForActivity(activity, week = 1, slotIndex = 0, excludeIds = []) {
  const act = typeof activity === 'string' ? SCHEDULE_ACTIVITIES[activity] : activity;
  const { unlocked } = getUnlockedMinigames(week);
  const w = Math.max(1, Number(week) || 1);
  const unlockedIds = new Set(unlocked.map((m) => m.id));
  const exclude = new Set(Array.isArray(excludeIds) ? excludeIds : []);
  const pool = act?.minigamePool || [];
  const poolUnlocked = pool.filter((id) => unlockedIds.has(id));
  const candidates = poolUnlocked.filter((id) => !exclude.has(id));
  if (candidates.length) return candidates[(w + slotIndex + pool.length) % candidates.length];
  if (poolUnlocked.length) return poolUnlocked[(w + slotIndex + pool.length) % poolUnlocked.length];
  const freeUnlocked = unlocked.filter((m) => !exclude.has(m.id));
  if (freeUnlocked.length) return freeUnlocked[(w + slotIndex) % freeUnlocked.length].id;
  if (unlocked.length) return unlocked[(w + slotIndex) % unlocked.length].id;
  return 'pet';
}

/** 등급/점수 비율 → 활동 성장 계수 (v4.9: S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 자동 70%) */
export function scoreRatioOfGrade(grade) {
  return resolvePlayRewardRatio({ grade });
}

/** 건너뛰기 — 미니게임을 플레이하지 않고 자동 70% 보상으로 치환 */
export function skipMinigameWithLightning({ state, activityId, minigameId, slotIndex = 0 }) {
  const { difficulty, rewardMultiplier, stageLabel, stageId, paceScale } = getStageDifficultyAndReward(state, slotIndex);
  const skip = skipMinigameWithLightningV31({ activityId, minigameId, slotIndex });
  return {
    ...skip,
    difficulty,
    stageLabel,
    stageId,
    rewardMultiplier,
    paceScale,
  };
}

/**
 * 활동 1칸의 성장량 계산 — v3.1 시소 트레이드오프 + 52주 페이스 + 번개 35% 보상 배율
 *  · 반환 statDelta 는 v2_rebuild 500 스케일(체력 100)에 바로 더하는 최종 델타
 */
export function computeActivityGrowth({ state, activityId, slotIndex = 0, scoreRatio = null, grade = null, skippedWithLightning = false, performance = null, rng = null } = {}) {
  const activity = SCHEDULE_ACTIVITIES[activityId] || SCHEDULE_ACTIVITIES.rest_walk;
  const { difficulty, rewardMultiplier, stageLabel, stageId, paceScale } = getStageDifficultyAndReward(state, slotIndex);
  const playResult = { skippedWithLightning, grade, performance, rng: rng || undefined };
  // scoreRatio 가 직접 주어졌고 등급이 없으면: 건너뛰기(<=0.70 · v3.5)면 건너뛰기로, 아니면 성과 비율로 역산(0.80~1.20)
  if (!grade && !skippedWithLightning && typeof scoreRatio === 'number' && Number.isFinite(scoreRatio)) {
    if (scoreRatio <= LIGHTNING_SKIP_RATIO + 1e-9) playResult.skippedWithLightning = true;
    else playResult.performance = Math.max(0, Math.min(1, (scoreRatio - 0.80) / 0.40));
  }
  const g = computeBalancedGrowthV31(state, activity.id, playResult);
  return {
    activity,
    difficulty,
    rewardMultiplier,
    stageLabel,
    stageId,
    paceScale,
    rewardRatio: g.rewardRatio,
    gradeKey: g.gradeKey || null,
    isDirectPlaySuccess: !!g.isDirectPlaySuccess,
    directCoinBonus: Number(g.directCoinBonus || 0),
    milestoneDelta: Number(g.milestoneDelta || 0),
    skippedWithLightning: g.skippedWithLightning,
    gainScale: g.paceScale * g.rewardRatio,
    statDelta: g.statDelta,
    coinGain: g.coinGain,
    foodGain: g.foodGain,
    territoryWeeks: g.territoryWeeks || 0,
    needsDelta: g.needsDelta,
    moodDelta: g.moodDelta,
  };
}

/** 사료 0개일 때 엽전으로 즉시 사료 구매(순수 함수 — 가격은 단일 가격 소스에서 넘겨받는다) */
export function quickBuyFood(state, qty = 1, price = 4) {
  const count = Math.max(1, Math.floor(Number(qty) || 1));
  const cost = Math.max(1, Math.round(Number(price) || 4)) * count;
  const coins = Math.max(0, Number(state?.coins ?? 0));
  if (coins < cost) {
    return { ok: false, reason: 'insufficient_coins', needed: cost - coins, price: cost };
  }
  state.coins = coins - cost;
  state.inventory = state.inventory || {};
  state.inventory.dryFood = Math.max(0, Number(state.inventory.dryFood ?? 0)) + count;
  return { ok: true, bought: count, spent: cost, foodCount: state.inventory.dryFood, coins: state.coins };
}

/** 사료 급여 — 재고가 0이면 즉시 구매 후 급여 */
export function feedCatNow(state, price = 4) {
  let autoBought = false;
  state.inventory = state.inventory || {};
  if (Number(state.inventory.dryFood ?? 0) <= 0) {
    const bought = quickBuyFood(state, 1, price);
    if (!bought.ok) return bought;
    autoBought = true;
  }
  state.inventory.dryFood = Math.max(0, Number(state.inventory.dryFood ?? 0) - 1);
  state.needs = state.needs || {};
  state.needs.full = clampStat(Number(state.needs.full ?? 0) + 30, 0, 100);
  return { ok: true, autoBought, fullness: state.needs.full, foodCount: state.inventory.dryFood, coins: state.coins };
}

/** 주간 스케줄 요약 텍스트 */
export function summarizeSchedule(slots = []) {
  return slots.map((slot, idx) => `${idx + 1}. ${SCHEDULE_ACTIVITIES[slot]?.label || '휴식'}`).join(' · ');
}

export default {
  STAT_CAP,
  SCHEDULE_SLOT_COUNT,
  TOTAL_WEEKS,
  LIGHTNING_SKIP_RATIO,
  GROWTH_STAGES,
  MINIGAME_UNLOCK_TABLE,
  SCHEDULE_ACTIVITIES,
  ACTIVITY_IDS,
  DEFAULT_SCHEDULE_SLOTS,
  SCHEDULE_PRESETS_V31,
  clampStat,
  getGrowthStage,
  getStageDifficultyAndReward,
  getStagePaceScale,
  getUnlockedMinigames,
  minigameInfo,
  ensureScheduleSlots,
  setScheduleSlot,
  pickMinigameForActivity,
  scoreRatioOfGrade,
  resolvePlayRewardRatio,
  skipMinigameWithLightning,
  skipMinigameWithLightningV31,
  computeActivityGrowth,
  quickBuyFood,
  feedCatNow,
  summarizeSchedule,
  applySchedulePreset,
  rememberLastWeekSchedule,
  restoreLastWeekSchedule,
  getLastWeekSchedule,
  matchPresetOf,
};
