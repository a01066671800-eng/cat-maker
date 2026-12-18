// daily_bonus_data.js — 1일 1회 스탬프 & 7일 주기 보상 (대선(@daeseon9)님 비서 모듈 원문)
// daily_bonus_data.js
// 1일 1회 스탬프 & 7일 주기 보상 데이터/상태 로직

// 모듈의 스탬프 보상 키 → v2 인벤토리 아이템·액세서리 매핑
//   dried_anchovy→churu · catnip_cookie→item_catnip_ball · premium_tuna_can→item_salmon_steak
//   rainbow_bell_collar→acc_bell_ribbon (방울 리본 계열)
export const DAILY_SNACK_TO_ITEM = {
  dried_anchovy: 'churu',
  catnip_cookie: 'item_catnip_ball',
  premium_tuna_can: 'item_salmon_steak',
};
export const DAILY_PROP_TO_ACC = {
  rainbow_bell_collar: 'acc_bell_ribbon',
};

export const DAILY_STAMP_REWARDS = [
  {
    day: 1,
    title: '첫인사 엽전',
    emoji: '🪙',
    type: 'coins',
    coins: 50,
    desc: '엽전 50냥',
  },
  {
    day: 2,
    title: '바삭 멸치 간식',
    emoji: '🐟',
    type: 'snack',
    snackId: 'dried_anchovy',
    amount: 2,
    coins: 30,
    desc: '건조 멸치 2개 + 엽전 30냥',
  },
  {
    day: 3,
    title: '골목 산책 엽전',
    emoji: '🪙',
    type: 'coins',
    coins: 90,
    desc: '엽전 90냥',
  },
  {
    day: 4,
    title: '수제 캣닢 쿠키',
    emoji: '🌿',
    type: 'snack',
    snackId: 'catnip_cookie',
    amount: 1,
    coins: 40,
    desc: '캣닢 쿠키 1개 + 엽전 40냥',
  },
  {
    day: 5,
    title: '반짝이는 엽전 주머니',
    emoji: '💰',
    type: 'coins',
    coins: 140,
    desc: '엽전 140냥',
  },
  {
    day: 6,
    title: '고급 참치 캔 세트',
    emoji: '🥫',
    type: 'snack',
    snackId: 'premium_tuna_can',
    amount: 2,
    coins: 60,
    desc: '고급 참치 캔 2개 + 엽전 60냥',
  },
  {
    day: 7,
    title: '무지개 방울 목걸이',
    emoji: '🎀',
    type: 'prop',
    propId: 'rainbow_bell_collar',
    coins: 250,
    desc: '특별 소품 [무지개 방울] + 엽전 250냥',
  },
];

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function canClaimDailyBonus(bonusState = {}, now = new Date()) {
  const today = getTodayKey(now);
  return bonusState.lastClaimDate !== today;
}

/**
 * 1일 1회 스탬프를 찍고 7일 주기 보상을 반환합니다.
 * @param {Object} bonusState - { stampedDays: number (0~7), lastClaimDate: string|null, totalClaims?: number }
 * @param {Date} [now]
 */
export function claimDailyBonus(bonusState = {}, now = new Date()) {
  const today = getTodayKey(now);
  if (bonusState.lastClaimDate === today) {
    return { ok: false, reason: 'already_claimed', nextState: bonusState, reward: null };
  }

  const prevDays = Number(bonusState.stampedDays || 0);
  const nextDayIndex = prevDays >= 7 ? 1 : prevDays + 1;
  const reward = DAILY_STAMP_REWARDS.find((r) => r.day === nextDayIndex) || DAILY_STAMP_REWARDS[0];

  const nextState = {
    stampedDays: nextDayIndex,
    lastClaimDate: today,
    totalClaims: (bonusState.totalClaims || 0) + 1,
  };

  return {
    ok: true,
    reward,
    cycleCompleted: nextDayIndex === 7,
    nextState,
  };
}

export default {
  DAILY_STAMP_REWARDS,
  getTodayKey,
  canClaimDailyBonus,
  claimDailyBonus,
};
