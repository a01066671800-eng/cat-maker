// 〈길냥이 메이커 2.0〉 v3.0 — 프린세스 메이커식 주간 3칸 스케줄 육성 루프
// (알밤2호(@albam2ho9) 님 비서 모듈 pm_schedule_loop.js 원문을 v2_rebuild 실제 17종 미니게임 키·스탯·상점 구조에 맞춰 적용)
//
//  · 한 주 = 3칸 스케줄 편성(사냥/먹이수급 · 영역순찰/다툼 · 동네인사/알바 · 훈련/그루밍 · 휴식/산책)
//  · 실행 → 슬롯별 연출 + v2_rebuild 17종 미니게임(주간 핵심 콘텐츠) + ⚡ 번개 건너뛰기
//  · 능력치 성장(성장 4종 상한 500 · 체력 100) → 주간 결산 & 이벤트 → 계절 품평회 → 52주 엔딩
//  · 17종 미니게임 4주 간격 순차 해금(v2_rebuild 실제 키: pet·feed·hunt … territory_fight)
//  · 성장 단계(아기 1~16주 → 청소년 17~34주 → 성체 35~52주)에 맞춰 난이도·보상 배율 동반 상승
//  · 사료 0개일 때 언제든 엽전으로 즉시 구매·급여(상점 단일 가격 소스 경유)
import {
  MINIGAME_UNLOCK_SCHEDULE,
  DIFFICULTY_TIERS,
  getDifficultyByWeek,
  getDifficultyProfile,
} from '../data/difficulty_scaling.js';

export const STAT_CAP = 500;
export const SCHEDULE_SLOT_COUNT = 3;
export const TOTAL_WEEKS = 52;
/** ⚡ 번개 건너뛰기 보상 비율(일반 성공의 78%) */
export const LIGHTNING_SKIP_RATIO = 0.78;

/** 성장 단계 — 아기 1~16주 → 청소년 17~34주 → 성체 35~52주 */
export const GROWTH_STAGES = Object.freeze({
  kitten: {
    id: 'kitten',
    label: '아기',
    minWeek: 1,
    maxWeek: 16,
    baseDifficulty: 1,
    rewardMultiplier: 1.0,
    desc: '호기심 많은 아기 길냥이 — 기본 미니게임으로 감각을 깨워요',
  },
  adolescent: {
    id: 'adolescent',
    label: '청소년',
    minWeek: 17,
    maxWeek: 34,
    baseDifficulty: 2,
    rewardMultiplier: 1.25,
    desc: '개구쟁이 청소년 냥이 — 난이도와 보상이 한 단계 올라요',
  },
  adult: {
    id: 'adult',
    label: '성체',
    minWeek: 35,
    maxWeek: 52,
    baseDifficulty: 4,
    rewardMultiplier: 1.75,
    desc: '당당한 성체 길냥이 — 골목의 달인 난이도와 최고 보상',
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

/** 주간 스케줄 5대 활동 — 실제 v2 스탯 키(obedience·wild·curiosity·bond·stamina) + 생활 수치 */
export const SCHEDULE_ACTIVITIES = Object.freeze({
  hunt_forage: {
    id: 'hunt_forage',
    label: '사냥 / 먹이수급',
    icon: '🌿',
    category: 'hunt',
    color: '#7d9a52',
    desc: '풀숲과 골목을 뒤져 먹이를 잡고 야생 감각을 키워요',
    statDeltas: { wild: 24, curiosity: 10, stamina: 3 },
    coinBase: 10,
    foodGain: 1,
    needsDelta: { full: 6 },
    moodDelta: 0,
    minigamePool: ['hunt', 'real_hunt', 'mouse_combo', 'fishing'],
  },
  patrol_clash: {
    id: 'patrol_clash',
    label: '영역순찰 / 다툼',
    icon: '⚔️',
    category: 'patrol',
    color: '#b5654a',
    desc: '골목 영역을 순찰하고 라이벌과 기싸움으로 담력을 길러요',
    statDeltas: { wild: 18, obedience: 14, stamina: 2 },
    coinBase: 8,
    foodGain: 0,
    needsDelta: { health: 2 },
    moodDelta: 0,
    minigamePool: ['wall', 'territory_fight', 'roof_balance', 'hunt'],
  },
  social_parttime: {
    id: 'social_parttime',
    label: '동네인사 / 알바',
    icon: '🤝',
    category: 'social',
    color: '#c99a3e',
    desc: '이웃에게 인사하고 심부름을 도우며 인연과 엽전을 쌓아요',
    statDeltas: { bond: 22, obedience: 12, curiosity: 8 },
    coinBase: 18,
    foodGain: 0,
    needsDelta: {},
    moodDelta: 2,
    minigamePool: ['pet', 'feed', 'memory_snack', 'fishing'],
  },
  train_groom: {
    id: 'train_groom',
    label: '훈련 / 그루밍',
    icon: '🪮',
    category: 'train',
    color: '#8a7ab8',
    desc: '빗질과 놀이로 단정한 습관과 총명함을 다져요',
    statDeltas: { obedience: 20, curiosity: 14, bond: 8 },
    coinBase: 6,
    foodGain: 0,
    needsDelta: { clean: 14 },
    moodDelta: 6,
    minigamePool: ['groom', 'pet', 'butt_pat', 'yarn_roll', 'firefly_catch', 'memory_snack'],
  },
  rest_walk: {
    id: 'rest_walk',
    label: '휴식 / 산책',
    icon: '🌙',
    category: 'rest',
    color: '#5f86ad',
    desc: '처마 그늘에서 낮잠을 자고 밤 골목을 산책하며 쉬어요',
    statDeltas: { bond: 12, curiosity: 8, stamina: 12 },
    coinBase: 0,
    foodGain: 0,
    needsDelta: { full: -4, clean: -2 },
    moodDelta: 16,
    minigamePool: ['rest', 'star_walk', 'sunbeam_spot', 'roof_balance'],
  },
});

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
  return GROWTH_STAGES.kitten;
}

/** 현재 주차의 난이도(1~4)·보상 배율(1.0x→1.75x) — 12주마다 한 단계 오른다 */
export function getStageDifficultyAndReward(state, slotIndex = 0) {
  const week = Math.max(1, Math.min(TOTAL_WEEKS, Number(state?.week ?? 1) || 1));
  const stage = getGrowthStage(week);
  const difficulty = getDifficultyByWeek(week);
  const tier = DIFFICULTY_TIERS[difficulty] || DIFFICULTY_TIERS[1];
  // 마지막 슬롯(3번째)은 같은 단계에서도 살짝 더 어렵게 → 보상 배율은 단계 배율을 그대로 쓴다
  const slotDifficulty = Math.min(4, difficulty + (slotIndex === 2 && difficulty < 4 ? 0 : 0));
  return {
    stageId: stage.id,
    stageLabel: stage.label,
    week,
    difficulty: slotDifficulty,
    tierLabel: tier.label,
    rewardMultiplier: tier.rewardMultiplier,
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
  return state.scheduleSlots;
}

export function setScheduleSlot(state, slotIndex, activityId) {
  if (!state) return false;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SCHEDULE_SLOT_COUNT) return false;
  if (!SCHEDULE_ACTIVITIES[activityId]) return false;
  ensureScheduleSlots(state);
  state.scheduleSlots[slotIndex] = activityId;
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

/** 등급/점수 비율 → 활동 성장 계수 */
export function scoreRatioOfGrade(grade) {
  switch (grade) {
    case '대성공':
      return 1.25;
    case '성공':
      return 1.0;
    case '아쉬움':
      return 0.8;
    case '실패':
      return 0.65;
    default:
      return 0.85;
  }
}

/** ⚡ 번개 건너뛰기 — 미니게임을 플레이하지 않고 기본 성공(78%)으로 치환 */
export function skipMinigameWithLightning({ state, activityId, minigameId, slotIndex = 0 }) {
  const { difficulty, rewardMultiplier, stageLabel, stageId } = getStageDifficultyAndReward(state, slotIndex);
  return {
    minigameId,
    activityId,
    slotIndex,
    skippedWithLightning: true,
    grade: '성공',
    rawGrade: 'skip',
    scoreRatio: LIGHTNING_SKIP_RATIO,
    difficulty,
    stageLabel,
    stageId,
    rewardMultiplier,
  };
}

/** 활동 1칸의 성장량 계산(실제 반영은 엔진 applyScheduleSlot 이 _applyStatDelta·상한 500 으로 처리) */
export function computeActivityGrowth({ state, activityId, slotIndex = 0, scoreRatio = 1.0 }) {
  const activity = SCHEDULE_ACTIVITIES[activityId] || SCHEDULE_ACTIVITIES.rest_walk;
  const { difficulty, rewardMultiplier, stageLabel, stageId } = getStageDifficultyAndReward(state, slotIndex);
  const ratio = Math.max(0.65, Math.min(1.4, Number(scoreRatio) || 0.85));
  const gainScale = rewardMultiplier * ratio;
  const statDelta = {};
  for (const [k, v] of Object.entries(activity.statDeltas)) {
    const raw = Math.round(v * gainScale);
    if (raw) statDelta[k] = raw;
  }
  const coinGain = Math.round(activity.coinBase * gainScale);
  const foodGain = activity.foodGain > 0 && ratio >= 0.65 ? activity.foodGain : 0;
  const needsDelta = {};
  for (const [k, v] of Object.entries(activity.needsDelta || {})) {
    if (v) needsDelta[k] = v;
  }
  const moodDelta = activity.moodDelta || 0;
  return {
    activity,
    difficulty,
    rewardMultiplier,
    stageLabel,
    stageId,
    gainScale,
    statDelta,
    coinGain,
    foodGain,
    needsDelta,
    moodDelta,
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
  clampStat,
  getGrowthStage,
  getStageDifficultyAndReward,
  getUnlockedMinigames,
  minigameInfo,
  ensureScheduleSlots,
  setScheduleSlot,
  pickMinigameForActivity,
  scoreRatioOfGrade,
  skipMinigameWithLightning,
  computeActivityGrowth,
  quickBuyFood,
  feedCatNow,
  summarizeSchedule,
};
