// v35_rewards_and_late_game.js
// 〈길냥이 메이커 2.0〉 v3.5 — 보상 배율 조정 & 후반(17~52주) 반복감 해소 모듈
// (알밤2호(@albam2ho9) 님 비서 모듈 원문 v35_rewards_and_late_game.js 를
//  v2_rebuild 상태 구조(stats obedience/wild/curiosity/bond/stamina · needs · scheduleLog · titles)에 맞춰 적용)
//
// 1) 보상 배율 (대선님 확정 수치):
//    - skip(⚡ 번개 건너뛰기 / BABY_SKIP_WEIGHT): 0.70
//    - miss(실패/아쉬움/C등급/0점): v4.1.1 — 성장·엽전 0 (직접 플레이 실패가 수치로 체감되게)
//    - good(성공): 1.00
//    - great(대성공): 1.20
//    - 음수 소모(체력·배부름·청결·건강 등)는 100% 그대로 유지
//    - 직접 플레이(good/great) 시에만 엽전 보너스·스냅·칭호 마일스톤 진행도 누적
//
// 2) 후반(17~52주) 반복감 해소:
//    - 5~16주(꼬마냥) / 17~34주(청소년냥) / 35~52주(어른냥)
//    - 17주차·35주차 성장 단계 목표(STAGE_GOALS)
//    - 20·28·38·48주차 라이벌 평가전(RIVAL_TRIALS)
//    - 3주 간격 특별 주간 의뢰(SPECIAL_WEEKLY_QUESTS)

/* ============================================================================
 * 1. 미니게임 / 스케줄 보상 배율 조정
 * ========================================================================= */

export const BABY_SKIP_WEIGHT = 0.70;

export const REWARD_MULTIPLIERS = Object.freeze({
  skip: 0.70,
  miss: 0.80,
  good: 1.00,
  great: 1.20,
});

export const DIRECT_PLAY_GRADES = new Set(['good', 'great']);

/** 직접 플레이 엽전 보너스 — v2_rebuild 엽전 경제 규모(동네인사 6~8 · 미니게임 1~2)에 맞춘 값 */
export const DIRECT_COIN_BONUS = Object.freeze({ good: 1, great: 2 });

const GRADE_ALIAS = Object.freeze({
  skip: 'skip',
  skipped: 'skip',
  건너뛰기: 'skip',
  miss: 'miss',
  fail: 'miss',
  failure: 'miss',
  아쉬움: 'miss',
  실패: 'miss',
  B: 'miss',
  C: 'miss',
  good: 'good',
  success: 'good',
  성공: 'good',
  A: 'good',
  great: 'great',
  perfect: 'great',
  대성공: 'great',
  S: 'great',
});

export function normalizeOutcomeGrade(grade, skipped = false) {
  if (skipped) return 'skip';
  if (grade == null) return 'miss';
  const key = String(grade).trim();
  if (GRADE_ALIAS[key]) return GRADE_ALIAS[key];
  const low = key.toLowerCase();
  if (GRADE_ALIAS[low]) return GRADE_ALIAS[low];
  if (low === 'perfect') return 'great';
  if (low === 'success') return 'good';
  return 'miss';
}

export function getRewardMultiplier(grade, skipped = false) {
  const key = normalizeOutcomeGrade(grade, skipped);
  return REWARD_MULTIPLIERS[key] ?? REWARD_MULTIPLIERS.miss;
}

/**
 * 스탯 변화량·엽전·직접 플레이 전용 보상(엽전 보너스, 스냅, 칭호 마일스톤) 계산
 * - 양수 스탯/기본 엽전 보상은 REWARD_MULTIPLIERS 적용
 * - 음수 소모(체력·배부름·청결·건강 등)는 100% 그대로 유지
 * - 직접 플레이(good/great) 시에만 엽전 보너스·스냅·칭호 마일스톤 진행도 누적
 */
export function calculateScaledOutcome(baseOutcome = {}, grade = 'good', skipped = false) {
  const normalizedGrade = normalizeOutcomeGrade(grade, skipped);
  // v4.1.1 — 미니게임 실패·0점·최하위(아쉬움/실패/C): 성장·엽전 보상 0 (음수 소모는 그대로 100% 유지)
  const zeroedForFail = normalizedGrade === 'miss';
  const multiplier = zeroedForFail ? 0 : getRewardMultiplier(normalizedGrade, skipped);
  const isDirectPlaySuccess = !skipped && normalizedGrade !== 'skip' && DIRECT_PLAY_GRADES.has(normalizedGrade);

  const scaledStats = {};
  const rawStats = baseOutcome.stats ?? {};
  for (const [key, val] of Object.entries(rawStats)) {
    const num = Number(val ?? 0);
    if (!Number.isFinite(num) || num === 0) {
      scaledStats[key] = 0;
    } else if (num < 0) {
      // 체력·배부름·청결 등 음수 소모는 100% 유지 (배율 미적용)
      scaledStats[key] = Math.round(num);
    } else if (zeroedForFail) {
      scaledStats[key] = 0;
    } else {
      scaledStats[key] = Math.round(num * multiplier);
    }
  }

  const baseCoins = Number(baseOutcome.coins ?? 0);
  const scaledCoins = baseCoins > 0 && !zeroedForFail ? Math.round(baseCoins * multiplier) : 0;

  const directCoinBonus = isDirectPlaySuccess
    ? Number(baseOutcome.directCoinBonus ?? (normalizedGrade === 'great' ? DIRECT_COIN_BONUS.great : DIRECT_COIN_BONUS.good))
    : 0;

  const snapUnlocked = isDirectPlaySuccess && Boolean(baseOutcome.snapId);
  const milestoneDelta = isDirectPlaySuccess ? (normalizedGrade === 'great' ? 2 : 1) : 0;

  return {
    grade: normalizedGrade,
    skipped: normalizedGrade === 'skip',
    zeroedForFail,
    multiplier,
    isDirectPlaySuccess,
    stats: scaledStats,
    coins: scaledCoins + directCoinBonus,
    baseCoins: scaledCoins,
    directCoinBonus,
    snapUnlocked,
    snapId: snapUnlocked ? baseOutcome.snapId : null,
    milestoneDelta,
  };
}

/**
 * 계산된 보상을 상태에 반영 (엽전·칭호 마일스톤·스냅)
 *  · v2_rebuild 상태의 unlockedSnaps / titleMilestones 를 그대로 쓴다.
 */
export function applyScaledOutcomeToState(state, scaledOutcome, milestoneKey = 'direct_play') {
  if (!state || typeof state !== 'object') return null;

  state.coins = Math.max(0, Number(state.coins ?? 0) + Number(scaledOutcome?.coins ?? 0));

  if (!state.titleMilestones || typeof state.titleMilestones !== 'object') {
    state.titleMilestones = { direct_play: 0, rival_wins: 0, quests_cleared: 0 };
  }
  for (const k of ['direct_play', 'rival_wins', 'quests_cleared']) {
    state.titleMilestones[k] = Number(state.titleMilestones[k] ?? 0);
  }
  if (Number(scaledOutcome?.milestoneDelta) > 0) {
    state.titleMilestones[milestoneKey] = Number(state.titleMilestones[milestoneKey] ?? 0) + Number(scaledOutcome.milestoneDelta);
  }

  if (!Array.isArray(state.unlockedSnaps)) state.unlockedSnaps = [];
  if (scaledOutcome?.snapUnlocked && scaledOutcome?.snapId) {
    if (!state.unlockedSnaps.includes(scaledOutcome.snapId)) state.unlockedSnaps.push(scaledOutcome.snapId);
  }

  return {
    coins: state.coins,
    titleMilestones: { ...state.titleMilestones },
    unlockedSnapsCount: state.unlockedSnaps.length,
  };
}

/* ============================================================================
 * 2. 후반(17~52주) 반복감 해소: 성장 단계별 목표 · 라이벌 평가전 · 특별 주간 의뢰
 * ========================================================================= */

/** 원문 스탯 키(obed·curious 등) → v2_rebuild 실제 스탯 키 */
export const STAT_ALIAS = Object.freeze({
  obed: 'obedience',
  obedience: 'obedience',
  curious: 'curiosity',
  curiosity: 'curiosity',
  wild: 'wild',
  bond: 'bond',
  stamina: 'stamina',
  health: 'health',
  mood: 'mood',
  full: 'full',
  fullness: 'fullness',
  clean: 'cleanliness',
  cleanliness: 'cleanliness',
});

/** 원문 스케줄 슬롯 키 → v2_rebuild 5대 활동 id */
export const ACTIVITY_SLOT_ALIAS = Object.freeze({
  hunt: 'hunt_forage',
  hunt_forage: 'hunt_forage',
  fish_heist: 'fish_heist', // v4.8.1 — 생선가게 서리 독립 활동
  patrol: 'patrol_clash',
  patrol_clash: 'patrol_clash',
  part_time: 'social_parttime',
  social: 'social_parttime',
  social_parttime: 'social_parttime',
  train: 'train_groom',
  train_groom: 'train_groom',
  care: 'rest_walk',
  rest: 'rest_walk',
  walk: 'rest_walk',
  rest_walk: 'rest_walk',
});

export const ACTIVITY_SLOT_LABEL = Object.freeze({
  hunt_forage: '사냥 / 먹이수급',
  fish_heist: '생선가게 서리', // v4.8.1 — 독립 활동
  patrol_clash: '영역순찰 / 다툼',
  social_parttime: '동네 인사',
  train_groom: '훈련 / 그루밍',
  rest_walk: '휴식 / 산책',
});

const STAT_CAP_V35 = Object.freeze({
  obedience: 500,
  wild: 500,
  curiosity: 500,
  bond: 500,
  stamina: 100,
});

function clampNum(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function canonicalSlot(slotKey) {
  const key = String(slotKey ?? '').trim();
  if (!key) return null;
  return ACTIVITY_SLOT_ALIAS[key] || null;
}

export function readStateStat(state, key) {
  const k = STAT_ALIAS[key] || key;
  if (!state) return 0;
  if (k === 'mood') return Number(state.mood ?? 0);
  if (k === 'health') return Number(state.needs?.health ?? state.lifeStats?.health ?? 0);
  if (k === 'fullness' || k === 'full') return Number(state.needs?.full ?? state.lifeStats?.fullness ?? 0);
  if (k === 'cleanliness' || k === 'clean') return Number(state.needs?.clean ?? state.lifeStats?.cleanliness ?? 0);
  return Number(state.stats?.[k] ?? state.lifeStats?.[k] ?? 0);
}

/** 상태에 스탯 보상 반영 (상한 500 · 체력/기분/건강 100) */
export function applyStateStatReward(state, key, value) {
  const v = Number(value) || 0;
  if (!state || !v) return 0;
  const k = STAT_ALIAS[key] || key;
  if (k === 'mood') {
    const before = Number(state.mood ?? 0);
    state.mood = clampNum(before + v, 0, 100);
    return state.mood - before;
  }
  if (k === 'health') {
    if (!state.needs) state.needs = { full: 70, clean: 70, health: 80 };
    const before = Number(state.needs.health ?? 0);
    state.needs.health = clampNum(before + v, 0, 100);
    return state.needs.health - before;
  }
  if (k === 'fullness' || k === 'full') {
    if (!state.needs) state.needs = { full: 70, clean: 70, health: 80 };
    const before = Number(state.needs.full ?? 0);
    state.needs.full = clampNum(before + v, 0, 100);
    return state.needs.full - before;
  }
  if (k === 'cleanliness' || k === 'clean') {
    if (!state.needs) state.needs = { full: 70, clean: 70, health: 80 };
    const before = Number(state.needs.clean ?? 0);
    state.needs.clean = clampNum(before + v, 0, 100);
    return state.needs.clean - before;
  }
  if (state.stats && typeof state.stats[k] === 'number') {
    const before = state.stats[k];
    const cap = STAT_CAP_V35[k] ?? 500;
    state.stats[k] = clampNum(before + v, 0, cap);
    return state.stats[k] - before;
  }
  return 0;
}

function awardTitle(state, name, source = '', id = null) {
  if (!state || !name) return null;
  if (!Array.isArray(state.earnedTitles)) state.earnedTitles = [];
  if (!state.earnedTitles.includes(name)) state.earnedTitles.push(name);
  if (!Array.isArray(state.titles)) state.titles = [];
  const titleId = id || `title_v35_${String(name).replace(/\s+/g, '_')}`;
  if (!state.titles.some((t) => t && (t.id === titleId || t.name === name))) {
    state.titles.push({ id: titleId, name, source: source || 'v3.5 후반 목표' });
  }
  return name;
}

export function getGrowthStage(week) {
  const w = Number(week ?? 1);
  if (w <= 4) return { id: 'baby', label: '아기냥', range: [1, 4] };
  if (w <= 16) return { id: 'kitten', label: '꼬마냥', range: [5, 16] };
  if (w <= 34) return { id: 'adolescent', label: '청소년냥', range: [17, 34] };
  return { id: 'adult', label: '어른냥', range: [35, 52] };
}

/** 17주차·35주차 성장 단계 목표 */
export const STAGE_GOALS = Object.freeze({
  adolescent: {
    id: 'goal_adolescent_34',
    enterWeek: 17,
    dueWeek: 34,
    title: '청소년냥 홀로서기 준비',
    description: '34주차까지 주요 육성 스탯(순응·야생·호기심·유대감 중 2종) 180 이상 & 라이벌 평가전 1회 이상 승리',
    requirements: {
      minTop2Stat: 180,
      minRivalWins: 1,
    },
    reward: {
      coins: 120,
      title: '골목의 기대주',
      titleId: 'title_goal_adolescent_34',
      stats: { bond: 15, mood: 15 },
    },
  },
  adult: {
    id: 'goal_adult_52',
    enterWeek: 35,
    dueWeek: 52,
    title: '어른냥 전설의 영역 완성',
    description: '52주차까지 주력 스탯 320 이상 & 어른냥 라이벌 최종 평가전 승리',
    requirements: {
      minTop1Stat: 320,
      minRivalWins: 2,
    },
    reward: {
      coins: 250,
      title: '동네를 제패한 묘생',
      titleId: 'title_goal_adult_52',
      stats: { bond: 25, mood: 20 },
    },
  },
});

/** 20·28·38·48주차 라이벌 평가전 (기존 동네 고양이/단골 자산 활용, 새 일러스트 없음) */
export const RIVAL_TRIALS = Object.freeze([
  {
    id: 'trial_w20_alley_dash',
    week: 20,
    stage: 'adolescent',
    rivalName: '삼색이 대장',
    title: '첫 영역 평가전: 지붕 위 달리기',
    checkStat: 'wild',
    targetValue: 110,
    secondaryStat: 'stamina',
    secondaryMin: 40,
    winReward: { coins: 80, stats: { wild: 18, bond: 10 }, titleBadge: '지붕 질주자', titleId: 'title_trial_w20_alley_dash' },
    loseReward: { coins: 25, stats: { wild: 6, mood: -5 } },
  },
  {
    id: 'trial_w28_market_charm',
    week: 28,
    stage: 'adolescent',
    rivalName: '시장터 치즈냥',
    title: '중간 평가전: 단골집 애교 대결',
    checkStat: 'obed',
    targetValue: 145,
    secondaryStat: 'bond',
    secondaryMin: 120,
    winReward: { coins: 110, stats: { obed: 18, bond: 15 }, titleBadge: '시장터 인기스타', titleId: 'title_trial_w28_market_charm' },
    loseReward: { coins: 35, stats: { obed: 6, mood: -5 } },
  },
  {
    id: 'trial_w38_night_patrol',
    week: 38,
    stage: 'adult',
    rivalName: '검은 그림자 턱시도',
    title: '1차 평가전: 밤골목 순찰전',
    checkStat: 'curious',
    targetValue: 220,
    secondaryStat: 'wild',
    secondaryMin: 190,
    winReward: { coins: 150, stats: { curious: 22, wild: 12 }, titleBadge: '밤골목 파수꾼', titleId: 'title_trial_w38_night_patrol' },
    loseReward: { coins: 45, stats: { curious: 8, mood: -6 } },
  },
  {
    id: 'trial_w48_grand_crown',
    week: 48,
    stage: 'adult',
    rivalName: '전설의 고등어 태비',
    title: '최종 평가전: 동네 왕좌 결정전',
    checkStat: 'bond',
    targetValue: 280,
    secondaryStat: 'health',
    secondaryMin: 60,
    winReward: { coins: 220, stats: { bond: 25, mood: 20 }, titleBadge: '동네의 전설', titleId: 'title_trial_w48_grand_crown' },
    loseReward: { coins: 60, stats: { bond: 10, mood: -8 } },
  },
]);

/** 17~52주 특별 주간 의뢰 풀 (기존 활동·스탯·상점 자산 재활용) */
export const SPECIAL_WEEKLY_QUESTS = Object.freeze([
  {
    id: 'quest_fish_delivery',
    stage: 'adolescent',
    title: '생선가게 아저씨의 쥐잡기 부탁',
    requiredSlot: 'hunt',
    requiredCount: 2,
    reward: { coins: 65, stats: { wild: 10, bond: 6 } },
  },
  {
    id: 'quest_alley_map',
    stage: 'adolescent',
    title: '새로 온 길냥이에게 골목 안내하기',
    requiredSlot: 'patrol',
    requiredCount: 2,
    reward: { coins: 60, stats: { curious: 12, obed: 5 } },
  },
  {
    id: 'quest_bakery_guardian',
    stage: 'adult',
    title: '빵집 앞 야간 경비 특별 의뢰',
    requiredSlot: 'part_time',
    requiredCount: 2,
    reward: { coins: 95, stats: { obed: 14, bond: 10 } },
  },
  {
    id: 'quest_winter_shelter',
    stage: 'adult',
    title: '한파 대비 쉼터 순찰 및 돌봄',
    requiredSlot: 'care',
    requiredCount: 1,
    reward: { coins: 85, stats: { bond: 16, mood: 12 } },
  },
]);

export function ensureLateGameState(state) {
  if (!state || typeof state !== 'object') return null;
  if (!Array.isArray(state.unlockedStageGoals)) state.unlockedStageGoals = [];
  if (!Array.isArray(state.completedStageGoals)) state.completedStageGoals = [];
  if (!Array.isArray(state.completedRivalTrials)) state.completedRivalTrials = [];
  if (!Array.isArray(state.earnedTitles)) state.earnedTitles = [];
  if (!Array.isArray(state.unlockedSnaps)) state.unlockedSnaps = [];
  if (!state.titleMilestones || typeof state.titleMilestones !== 'object') {
    state.titleMilestones = { direct_play: 0, rival_wins: 0, quests_cleared: 0 };
  }
  for (const k of ['direct_play', 'rival_wins', 'quests_cleared']) {
    state.titleMilestones[k] = Number(state.titleMilestones[k] ?? 0);
  }
  if (!('activeWeeklyQuest' in state)) state.activeWeeklyQuest = null;
  if (!('pendingRivalTrial' in state)) state.pendingRivalTrial = null;
  if (!Array.isArray(state.lateGameNotices)) state.lateGameNotices = [];
  if (!Array.isArray(state.rivalTrialLog)) state.rivalTrialLog = [];
  if (!Array.isArray(state.lateGameHistory)) state.lateGameHistory = [];
  return state;
}

/** 아직 치르지 않은 평가전 — 주차가 되었고 아직 결과가 없는 것 */
export function getDueRivalTrials(state, week = state?.week ?? 1) {
  ensureLateGameState(state);
  const w = Number(week) || 1;
  return RIVAL_TRIALS.filter((t) => t.week <= w && !state.completedRivalTrials.includes(t.id));
}

/** 평가전 대조표(UI·QA용) */
export function previewRivalTrial(state, trialId) {
  const trial = RIVAL_TRIALS.find((t) => t.id === trialId) || null;
  if (!trial) return { ok: false, reason: 'unknown_trial' };
  const primaryVal = readStateStat(state, trial.checkStat);
  const secondaryVal = readStateStat(state, trial.secondaryStat);
  const primaryOk = primaryVal >= trial.targetValue;
  const secondaryOk = secondaryVal >= trial.secondaryMin;
  return {
    ok: true,
    trial,
    primary: { stat: STAT_ALIAS[trial.checkStat] || trial.checkStat, label: trial.checkStat, current: primaryVal, target: trial.targetValue, ok: primaryOk },
    secondary: { stat: STAT_ALIAS[trial.secondaryStat] || trial.secondaryStat, label: trial.secondaryStat, current: secondaryVal, target: trial.secondaryMin, ok: secondaryOk },
    canWin: primaryOk && secondaryOk,
    completed: (state?.completedRivalTrials || []).includes(trial.id),
  };
}

/**
 * 17주차 / 35주차 진입 시 성장 단계 전환 안내 + 목표 해금 + 특별 의뢰 배정 + 평가전 예고
 */
export function onEnterWeekLateGame(state, week) {
  ensureLateGameState(state);
  const w = Math.max(1, Number(week) || 1);
  const stage = getGrowthStage(w);
  const notices = [];

  // 1) 17주차·35주차 진입 시 단계별 목표 해금
  if (w === 17 || w === 35) {
    const goal = STAGE_GOALS[stage.id];
    if (goal && !state.unlockedStageGoals.includes(goal.id)) {
      state.unlockedStageGoals.push(goal.id);
      notices.push({ type: 'stage_goal_unlocked', stage: stage.label, goal });
    }
  }

  // 2) 이번 주 라이벌 평가전 여부 확인 (놓친 지난 평가전도 pendingRivalTrial 로 유지)
  const dueTrial = getDueRivalTrials(state, w)[0] || null;
  const rivalTrial = RIVAL_TRIALS.find((t) => t.week === w && !state.completedRivalTrials.includes(t.id)) || null;
  state.pendingRivalTrial = dueTrial;
  if (rivalTrial) {
    notices.push({ type: 'rival_trial_due', trial: rivalTrial });
  }

  // 3) 17~52주 구간 3주 간격(17,20,23… / 35,38…) 특별 주간 의뢰 배정
  if (w >= 17 && (w - 17) % 3 === 0) {
    const pool = SPECIAL_WEEKLY_QUESTS.filter((q) => q.stage === stage.id);
    if (pool.length > 0) {
      const idx = Math.floor((w - 17) / 3) % pool.length;
      const picked = pool[idx];
      state.activeWeeklyQuest = {
        ...picked,
        canonicalSlot: canonicalSlot(picked.requiredSlot),
        assignedWeek: w,
        expiresWeek: w + 1,
        progress: 0,
        completed: false,
      };
      notices.push({ type: 'special_quest_assigned', quest: state.activeWeeklyQuest });
    }
  } else if (state.activeWeeklyQuest && w > state.activeWeeklyQuest.expiresWeek) {
    state.activeWeeklyQuest = null;
  }

  state.lateGameNotices = notices;
  return {
    week: w,
    stage,
    rivalTrial,
    pendingRivalTrial: state.pendingRivalTrial,
    activeWeeklyQuest: state.activeWeeklyQuest,
    notices,
  };
}

/**
 * 라이벌 평가전 판정 및 보상 지급
 */
export function resolveRivalTrial(state, trialId) {
  ensureLateGameState(state);
  const trial = RIVAL_TRIALS.find((t) => t.id === trialId);
  if (!trial) return { ok: false, reason: 'unknown_trial' };
  if (state.completedRivalTrials.includes(trial.id)) {
    return { ok: false, reason: 'already_resolved' };
  }

  const primaryVal = readStateStat(state, trial.checkStat);
  const secondaryVal = readStateStat(state, trial.secondaryStat);
  const won = primaryVal >= trial.targetValue && secondaryVal >= trial.secondaryMin;
  const reward = won ? trial.winReward : trial.loseReward;

  state.completedRivalTrials.push(trial.id);
  const rewardApplied = {};
  state.coins = Math.max(0, Number(state.coins ?? 0) + Number(reward.coins ?? 0));
  for (const [k, v] of Object.entries(reward.stats ?? {})) {
    const got = applyStateStatReward(state, k, v);
    if (got) rewardApplied[STAT_ALIAS[k] || k] = got;
  }

  let titleAwarded = null;
  if (won) {
    state.titleMilestones.rival_wins = Number(state.titleMilestones.rival_wins ?? 0) + 1;
    if (reward.titleBadge) {
      titleAwarded = awardTitle(state, reward.titleBadge, `평가전:${trial.rivalName}`, reward.titleId || `title_trial_${trial.id}`);
    }
  }

  state.rivalTrialLog.push({
    id: trial.id,
    week: state.week ?? trial.week,
    rivalName: trial.rivalName,
    won,
    coins: Number(reward.coins ?? 0),
  });
  // 다음 대기 평가전 갱신
  state.pendingRivalTrial = getDueRivalTrials(state, state.week ?? trial.week)[0] || null;

  return {
    ok: true,
    trialId: trial.id,
    rivalName: trial.rivalName,
    title: trial.title,
    won,
    reward,
    rewardApplied,
    titleAwarded,
    coins: Number(reward.coins ?? 0),
    message: won
      ? `${trial.rivalName}와(과)의 평가전에서 승리했어요! (+${reward.coins}엽전)`
      : `${trial.rivalName}에게 아쉽게 패배했지만 좋은 경험이 되었어요. (+${reward.coins}엽전)`,
  };
}

/**
 * 주간 스케줄 3칸 실행 후 특별 주간 의뢰 & 성장 단계 목표 달성 검사
 *  · executedSlots: activityId 문자열 또는 { activityId } 배열
 *  · 엽전 보상은 state.coins 에 직접 더하고, 반환값 coinsGained 로 엔진 장부에 기록한다.
 */
export function evaluateLateGameWeekProgress(state, executedSlots = []) {
  ensureLateGameState(state);
  const beforeCoins = Number(state.coins ?? 0);
  const results = { questCompleted: null, stageGoalCompleted: null, questProgress: 0, coinsGained: 0, statsApplied: {} };

  const slots = (Array.isArray(executedSlots) ? executedSlots : [])
    .map((s) => canonicalSlot(typeof s === 'object' && s ? s.activityId ?? s.id : s))
    .filter(Boolean);

  // 1) 특별 주간 의뢰 진행 체크
  const quest = state.activeWeeklyQuest;
  if (quest && !quest.completed) {
    const need = canonicalSlot(quest.requiredSlot) || canonicalSlot(quest.canonicalSlot) || quest.requiredSlot;
    const matched = slots.filter((s) => s === need).length;
    quest.progress = Number(quest.progress ?? 0) + matched;
    results.questProgress = quest.progress;

    if (quest.progress >= Number(quest.requiredCount ?? 1)) {
      quest.completed = true;
      state.coins = Number(state.coins ?? 0) + Number(quest.reward?.coins ?? 0);
      state.titleMilestones.quests_cleared = Number(state.titleMilestones.quests_cleared ?? 0) + 1;
      for (const [k, v] of Object.entries(quest.reward?.stats ?? {})) {
        const got = applyStateStatReward(state, k, v);
        if (got) results.statsApplied[STAT_ALIAS[k] || k] = (results.statsApplied[STAT_ALIAS[k] || k] || 0) + got;
      }
      results.questCompleted = { ...quest };
    }
  }

  // 2) 현재 단계 목표 달성 체크
  const stage = getGrowthStage(state.week ?? 17);
  const goal = STAGE_GOALS[stage.id];
  if (goal && !state.completedStageGoals.includes(goal.id)) {
    const coreStats = ['obedience', 'wild', 'curiosity', 'bond']
      .map((k) => Number(state.stats?.[k] ?? 0))
      .sort((a, b) => b - a);

    const rivalWins = Number(state.titleMilestones?.rival_wins ?? 0);
    const req = goal.requirements;
    const metTop2 = !req.minTop2Stat || (coreStats[1] ?? 0) >= req.minTop2Stat;
    const metTop1 = !req.minTop1Stat || (coreStats[0] ?? 0) >= req.minTop1Stat;
    const metRivals = !req.minRivalWins || rivalWins >= req.minRivalWins;

    if (metTop2 && metTop1 && metRivals) {
      state.completedStageGoals.push(goal.id);
      state.coins = Number(state.coins ?? 0) + Number(goal.reward?.coins ?? 0);
      if (goal.reward?.title) {
        awardTitle(state, goal.reward.title, `성장 목표:${goal.title}`, goal.reward.titleId || `title_${goal.id}`);
      }
      for (const [k, v] of Object.entries(goal.reward?.stats ?? {})) {
        const got = applyStateStatReward(state, k, v);
        if (got) results.statsApplied[STAT_ALIAS[k] || k] = (results.statsApplied[STAT_ALIAS[k] || k] || 0) + got;
      }
      results.stageGoalCompleted = goal;
    }
  }

  results.coinsGained = Number(state.coins ?? 0) - beforeCoins;
  state.lateGameHistory = Array.isArray(state.lateGameHistory) ? state.lateGameHistory : [];
  if (results.questCompleted || results.stageGoalCompleted) {
    state.lateGameHistory.push({
      week: state.week ?? 17,
      quest: results.questCompleted?.id || null,
      goal: results.stageGoalCompleted?.id || null,
      coins: results.coinsGained,
    });
    if (state.lateGameHistory.length > 60) state.lateGameHistory = state.lateGameHistory.slice(-60);
  }
  return results;
}

export default {
  BABY_SKIP_WEIGHT,
  REWARD_MULTIPLIERS,
  DIRECT_PLAY_GRADES,
  DIRECT_COIN_BONUS,
  normalizeOutcomeGrade,
  getRewardMultiplier,
  calculateScaledOutcome,
  applyScaledOutcomeToState,
  STAT_ALIAS,
  ACTIVITY_SLOT_ALIAS,
  ACTIVITY_SLOT_LABEL,
  canonicalSlot,
  readStateStat,
  applyStateStatReward,
  getGrowthStage,
  STAGE_GOALS,
  RIVAL_TRIALS,
  SPECIAL_WEEKLY_QUESTS,
  ensureLateGameState,
  getDueRivalTrials,
  previewRivalTrial,
  onEnterWeekLateGame,
  resolveRivalTrial,
  evaluateLateGameWeekProgress,
};
