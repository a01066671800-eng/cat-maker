// ng_plus_data.js — 뉴게임+ 특전 6종 (대선(@daeseon9)님 비서 모듈 원문)
// ng_plus_data.js
// 〈길냥이 메이커 2.0〉 다회차(뉴게임+) 시작 특전 6종 및 판정/적용 헬퍼

/**
 * 기대하는 meta 구조:
 * {
 *   totalClears: 1,
 *   unlockedEndings: ['happy', ...],
 *   unlockedAchievements: ['ach_first_clear', ...],
 *   clearedBreeds: ['calico', ...],
 * }
 */

export const NG_PLUS_PERKS = [
  {
    id: 'ngp_starter_coin',
    title: '집사의 비상금',
    description: '새 회차 시작 시 초기 재화(엽전/골드) +200G(또는 +20 엽전)를 추가로 지급합니다.',
    conditionText: '엔딩 1회 이상 클리어',
    isUnlocked: (meta = {}) => (meta.totalClears ?? 0) >= 1,
    apply: (initialState) => {
      initialState.coin = (initialState.coin ?? 0) + 20;
      initialState.gold = (initialState.gold ?? 0) + 200;
    },
  },
  {
    id: 'ngp_special_prop',
    title: '추억의 보온 방석',
    description: '아지트 시작 소품으로 휴식 회복량이 높은 특별 소품 1개를 기본 지급합니다.',
    conditionText: '서로 다른 엔딩 2종 이상 달성',
    isUnlocked: (meta = {}) => (meta.unlockedEndings?.length ?? 0) >= 2,
    apply: (initialState) => {
      initialState.unlockedProps = Array.from(
        new Set([...(initialState.unlockedProps || []), 'prop_memory_cushion'])
      );
    },
  },
  {
    id: 'ngp_bond_boost',
    title: '익숙한 손길의 기억',
    description: '새 회차 시작 시 초기 유대감(bond) +50, 순종도(obedience) +25 보너스로 시작합니다.',
    conditionText: '업적 5개 이상 달성',
    isUnlocked: (meta = {}) => (meta.unlockedAchievements?.length ?? 0) >= 5,
    apply: (initialState) => {
      initialState.stats = initialState.stats || {};
      initialState.stats.bond = (initialState.stats.bond ?? 0) + 50;
      initialState.stats.obedience = (initialState.stats.obedience ?? 0) + 25;
    },
  },
  {
    id: 'ngp_hidden_hints',
    title: '운명의 나침반',
    description: '히든 엔딩 및 분기 이벤트의 발생 조건 힌트 표시 기능이 해금됩니다.',
    conditionText: '서로 다른 엔딩 3종 이상 달성 또는 업적 8개 이상 달성',
    isUnlocked: (meta = {}) =>
      (meta.unlockedEndings?.length ?? 0) >= 3 || (meta.unlockedAchievements?.length ?? 0) >= 8,
    apply: (initialState) => {
      initialState.storyFlags = Array.from(
        new Set([...(initialState.storyFlags || []), 'ngp_hidden_hints_enabled'])
      );
    },
  },
  {
    id: 'ngp_stamina_saver',
    title: '단련된 발걸음',
    description: '새 회차 시작 시 최대 체력 상한 +10 및 초기 체력(stamina) +10을 부여합니다.',
    conditionText: '서로 다른 품종 3종 이상으로 클리어',
    isUnlocked: (meta = {}) => (meta.clearedBreeds?.length ?? 0) >= 3,
    apply: (initialState) => {
      initialState.stats = initialState.stats || {};
      initialState.maxStamina = (initialState.maxStamina ?? 100) + 10;
      initialState.stats.stamina = (initialState.stats.stamina ?? 80) + 10;
    },
  },
  {
    id: 'ngp_all_breed_crown',
    title: '만묘의 축복',
    description: '전 품종 클리어 기념으로 상점 10% 할인 및 주간 의뢰 보상 +20% 효과를 얻습니다.',
    conditionText: '서로 다른 엔딩 5종 이상 또는 업적 15개 이상 달성',
    isUnlocked: (meta = {}) =>
      (meta.unlockedEndings?.length ?? 0) >= 5 || (meta.unlockedAchievements?.length ?? 0) >= 15,
    apply: (initialState) => {
      initialState.modifiers = {
        ...(initialState.modifiers || {}),
        shopDiscountRate: 0.1,
        questRewardMultiplier: 1.2,
      };
    },
  },
];

/**
 * 현재 meta 기록을 기준으로 해금된 특전 목록과 잠긴 특전 목록을 반환합니다.
 */
export function evaluateNgPlusPerks(meta = {}) {
  const unlocked = [];
  const locked = [];

  for (const perk of NG_PLUS_PERKS) {
    const ok = Boolean(perk.isUnlocked(meta));
    const summary = {
      id: perk.id,
      title: perk.title,
      description: perk.description,
      conditionText: perk.conditionText,
      unlocked: ok,
    };
    if (ok) unlocked.push(summary);
    else locked.push(summary);
  }

  return { unlocked, locked };
}

/**
 * 새 회차 초기 상태 객체에 해금된 모든 뉴게임+ 특전을 적용합니다.
 * @param {object} baseState - 새 회차 기본 초기 상태
 * @param {object} meta - 누적 메타 데이터
 * @returns {{ state: object, appliedPerks: string[] }}
 */
export function applyNgPlusPerks(baseState, meta = {}) {
  const nextState = structuredClone ? structuredClone(baseState) : JSON.parse(JSON.stringify(baseState));
  const appliedPerks = [];

  for (const perk of NG_PLUS_PERKS) {
    if (perk.isUnlocked(meta)) {
      perk.apply(nextState);
      appliedPerks.push(perk.id);
    }
  }

  nextState.appliedNgPlusPerks = appliedPerks;
  return { state: nextState, appliedPerks };
}

export default NG_PLUS_PERKS;
