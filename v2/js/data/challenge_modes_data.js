// challenge_modes_data.js — 다회차 챌린지 모드 6종 (대선(@daeseon9)님 비서 모듈 원문)
// challenge_modes_data.js
// 1회차 엔딩 이후 선택 가능한 다회차 전용 챌린지 모드 6종 (CHALLENGE_MODES)

export const CHALLENGE_MODES = [
  {
    id: 'zero_spend_frugal',
    emoji: '🪙',
    title: '무지출 구두쇠 챌린지',
    subtitle: '엽전 한 냥도 허투루 쓰지 않는 자급자족 길냥이',
    difficulty: 3,
    unlockRequirement: { minClearCount: 1 },
    startModifiers: {
      coins: 0,
      statsDelta: { curiosity: 25 },
      note: '초기 소지금 0냥으로 시작하며 상점 유료 구매가 잠깁니다.',
    },
    rules: {
      forbidShopPurchase: true,
      forbidPaidClinic: true,
      allowCraftSnack: true,
      allowFreeRest: true,
      description: '상점 구매 및 유료 동물병원 이용 금지 (탐험·수제 간식·무료 휴식만 허용)',
    },
    clearCondition: {
      minWeek: 52,
      requireAnyEnding: true,
      maxCoinsSpent: 0,
      description: '엽전 지출 0냥을 유지한 채 52주 엔딩 도달',
    },
    reward: {
      goldTitleId: 'gold_frugal_master',
      goldTitleName: '황금 구두쇠 길냥이',
      badgeEmoji: '🏅',
      bonusCoins: 500,
      desc: '특별 황금 칭호 [황금 구두쇠 길냥이] + 다음 회차 시작 엽전 +500냥',
    },
  },
  {
    id: 'pure_wild_instinct',
    emoji: '🐾',
    title: '야생 본능 챌린지',
    subtitle: '길 위의 호랑이처럼 거칠고 당당한 성장',
    difficulty: 3,
    unlockRequirement: { minClearCount: 1 },
    startModifiers: {
      coins: 100,
      statsDelta: { wild: 75, obedience: -50, stamina: 10 },
      note: '야생성 +75, 온순함 -50 보정 상태로 시작합니다.',
    },
    rules: {
      forbidActions: ['indoor_discipline', 'polite_grooming'],
      maxObedienceCap: 175,
      wildGainMultiplier: 1.35,
      description: '온순함 상한 175 제한 및 아지트 예절 훈련 금지, 야생성 획득량 1.35배',
    },
    clearCondition: {
      minWeek: 52,
      minStats: { wild: 425 },
      maxStats: { obedience: 175 },
      description: '온순함 175 이하 유지 + 야생성 425 이상으로 52주 엔딩 도달',
    },
    reward: {
      goldTitleId: 'gold_alley_king',
      goldTitleName: '황금 골목대장',
      badgeEmoji: '👑',
      bonusStat: { wild: 50 },
      desc: '특별 황금 칭호 [황금 골목대장] + 다회차 초기 야생성 +50 보너스',
    },
  },
  {
    id: 'extreme_winter_survival',
    emoji: '❄️',
    title: '극한 겨울 생존',
    subtitle: '매서운 한파 속에서 버텨내는 1년 내내 겨울 모드',
    difficulty: 5,
    unlockRequirement: { minClearCount: 1 },
    startModifiers: {
      coins: 150,
      statsDelta: { stamina: -10, bond: 25 },
      forcedWeatherId: 'winter_heavy_snow',
      note: '초기 체력 -10, 1년 내내 겨울 날씨 및 매주 한파 경보 적용',
    },
    rules: {
      lockSeason: 'winter',
      staminaDrainPerWeek: 6,
      conditionRiskMultiplier: 1.5,
      warmCareBonusMultiplier: 1.4,
      description: '전 주차 겨울 고정 · 매주 체력 추가 -6 · 상태이상 위험 1.5배 (따뜻한 돌봄 효과 1.4배)',
    },
    clearCondition: {
      minWeek: 52,
      requireAnyEnding: true,
      minEndStamina: 30,
      description: '체력 30 이상을 유지한 상태로 52주 엔딩 도달',
    },
    reward: {
      goldTitleId: 'gold_winter_guardian',
      goldTitleName: '황금 한파의 수호자',
      badgeEmoji: '❄️',
      unlockPropId: 'golden_hearth_blanket',
      desc: '특별 황금 칭호 [황금 한파의 수호자] + 특별 소품 [황금 화로 담요] 해금',
    },
  },
  {
    id: 'speed_bond_sprint',
    emoji: '💞',
    title: '스피드 유대감 챌린지',
    subtitle: '절반의 시간 안에 마음을 여는 초고속 교감',
    difficulty: 4,
    unlockRequirement: { minClearCount: 1 },
    startModifiers: {
      coins: 120,
      statsDelta: { bond: 25, stamina: 5 },
      maxWeekOverride: 26,
      note: '총 육성 기간이 52주에서 26주(반년)로 단축됩니다.',
    },
    rules: {
      maxWeeks: 26,
      bondGainMultiplier: 1.25,
      forbidSkipWeek: true,
      description: '제한 기간 26주 · 유대감 획득량 1.25배 · 빠른 주간 넘기기(휴식 스킵) 제한',
    },
    clearCondition: {
      maxWeek: 26,
      minStats: { bond: 400 },
      description: '26주 종료 시점까지 유대감 400 이상 달성',
    },
    reward: {
      goldTitleId: 'gold_soulmate_bond',
      goldTitleName: '황금 영혼의 단짝',
      badgeEmoji: '💖',
      bonusStat: { bond: 40 },
      desc: '특별 황금 칭호 [황금 영혼의 단짝] + 다회차 초기 유대감 +40 보너스',
    },
  },
  {
    id: 'minimalist_no_props',
    emoji: '📦',
    title: '미니멀리스트 냥이',
    subtitle: '장난감도 화려한 아지트도 없이 오직 맨몸 승부',
    difficulty: 4,
    unlockRequirement: { minClearCount: 1 },
    startModifiers: {
      coins: 80,
      statsDelta: { curiosity: 40, bond: 25 },
      clearPlacedProps: true,
      note: '배치된 아지트 소품을 모두 회수한 빈 방 상태로 시작합니다.',
    },
    rules: {
      forbidPropPlacement: true,
      forbidGourmetSnacks: true,
      exploreRewardMultiplier: 1.2,
      description: '아지트 소품 배치 및 고급 간식 사용 금지 · 동네 탐험 보상 1.2배',
    },
    clearCondition: {
      minWeek: 52,
      requireAnyEnding: true,
      maxPropsUsed: 0,
      description: '소품·고급 간식 사용 0회로 52주 엔딩 도달',
    },
    reward: {
      goldTitleId: 'gold_pure_minimalist',
      goldTitleName: '황금 무소유 길냥이',
      badgeEmoji: '✨',
      bonusCoins: 400,
      desc: '특별 황금 칭호 [황금 무소유 길냥이] + 다음 회차 시작 엽전 +400냥',
    },
  },
  {
    id: 'all_around_ace',
    emoji: '🌟',
    title: '만능 엘리트 냥이 챌린지',
    subtitle: '어느 하나 빠지지 않는 완벽한 밸런스의 정점',
    difficulty: 5,
    unlockRequirement: { minClearCount: 2 },
    startModifiers: {
      coins: 200,
      statsDelta: { obedience: 25, wild: 25, curiosity: 25, bond: 25, stamina: 10 },
      note: '모든 기본 스탯 +25, 체력 +10으로 시작하지만 요구 기준이 높습니다.',
    },
    rules: {
      staminaCostDelta: 2,
      npcGiftCooldownWeeks: 2,
      allStatGainMultiplier: 1.1,
      description: '모든 행동 체력 소모 +2 · 동네 이웃 선물 쿨타임 2주 · 전체 스탯 획득 1.1배',
    },
    clearCondition: {
      minWeek: 52,
      minStats: { obedience: 350, wild: 350, curiosity: 350, bond: 350 },
      description: '52주 종료 시 4대 스탯(온순함·야생성·호기심·유대감) 모두 350 이상 달성',
    },
    reward: {
      goldTitleId: 'gold_grand_champion',
      goldTitleName: '황금 그랜드 마스터',
      badgeEmoji: '🏆',
      bonusCoins: 1000,
      bonusStat: { obedience: 25, wild: 25, curiosity: 25, bond: 25 },
      desc: '특별 황금 칭호 [황금 그랜드 마스터] + 전 스탯 +25 및 시작 엽전 +1,000냥',
    },
  },
];

export function getChallengeModeById(id) {
  return CHALLENGE_MODES.find((mode) => mode.id === id) || null;
}

export function getUnlockedChallengeModes(clearCount = 0) {
  return CHALLENGE_MODES.filter(
    (mode) => clearCount >= (mode.unlockRequirement?.minClearCount ?? 1)
  );
}

/**
 * 챌린지 클리어 조건 충족 여부를 판정합니다.
 * @param {string} modeId
 * @param {Object} runState - { week, stats, coinsSpent, propsUsed, endingId }
 */
export function evaluateChallengeClear(modeId, runState = {}) {
  const mode = getChallengeModeById(modeId);
  if (!mode) return { cleared: false, reason: 'unknown_mode' };

  const cond = mode.clearCondition || {};
  const stats = runState.stats || {};
  const week = Number(runState.week || 0);

  if (cond.minWeek && week < cond.minWeek) return { cleared: false, reason: 'week_not_reached' };
  if (cond.maxWeek && week > cond.maxWeek) return { cleared: false, reason: 'week_exceeded' };
  if (cond.requireAnyEnding && !runState.endingId) return { cleared: false, reason: 'no_ending' };
  if (cond.maxCoinsSpent !== undefined && (runState.coinsSpent || 0) > cond.maxCoinsSpent) {
    return { cleared: false, reason: 'coins_spent_exceeded' };
  }
  if (cond.maxPropsUsed !== undefined && (runState.propsUsed || 0) > cond.maxPropsUsed) {
    return { cleared: false, reason: 'props_used_exceeded' };
  }
  if (cond.minEndStamina !== undefined && (stats.stamina || 0) < cond.minEndStamina) {
    return { cleared: false, reason: 'low_stamina' };
  }

  if (cond.minStats) {
    for (const [key, minVal] of Object.entries(cond.minStats)) {
      if ((stats[key] || 0) < minVal) {
        return { cleared: false, reason: `min_stat_${key}` };
      }
    }
  }

  if (cond.maxStats) {
    for (const [key, maxVal] of Object.entries(cond.maxStats)) {
      if ((stats[key] || 0) > maxVal) {
        return { cleared: false, reason: `max_stat_${key}` };
      }
    }
  }

  return { cleared: true, reward: mode.reward };
}

export default {
  CHALLENGE_MODES,
  getChallengeModeById,
  getUnlockedChallengeModes,
  evaluateChallengeClear,
};
