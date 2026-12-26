// v2.4 P0-2 — 돌봄 주 3회 제한 & 주간 자연 감소량 (알밤2호(@albam2ho9)님 비서 모듈을 v2 상태 체계에 맞춰 적용)
//
//  · 기능성 돌봄 5종(밥·간식·장난감·빗질·낮잠)은 합산 주당 총 3회.
//    3회를 다 쓰면 버튼 비활성화 + "이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요".
//  · 직접 쓰다듬기(pet)는 무제한 반응. 수치 효과는 주당 처음 3회까지만, 이후는 반응·애니메이션만.
//  · 쓰다듬기로 청결이 떨어지는 페널티는 없앤다.
//  · 주간 자연 감소량은 이 파일의 WEEKLY_CARE_DECAY 하나만 보고 엔진 settleWeek 이 적용한다.
//
// v2 상태 이름 대응: fullness → state.needs.full · cleanliness → state.needs.clean ·
//   energy(기력) → state.mood(기분) · stamina → state.stats.stamina(체력, 0~100) · health → state.needs.health

export const WEEKLY_FUNCTIONAL_CARE_LIMIT = 3;
export const WEEKLY_PET_STAT_LIMIT = 3;
export const CARE_LIMIT_EXHAUSTED_MESSAGE = '이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요';

/** 주간 자연 감소량 — 52주 완주 동안 배부름·청결·기분이 무너지지 않도록 조정한 값 */
export const WEEKLY_CARE_DECAY = Object.freeze({
  full: -8, // 배부름: 주당 -8 (밥 1회 +22면 약 3주치, 간식·장난감·탐험 보상으로 보충)
  clean: -6, // 청결: 주당 -6 (빗질 1회 +14면 2주 이상 상쇄, 쓰다듬기 페널티 제거)
  energy: -5, // 기력(기분): 주당 -5
  staminaRecover: 20, // 체력: 주간 휴식으로 +20 회복 (탐험·사건 소모 -24 상쇄)
  staminaRecoverWinter: 8, // 겨울엔 해가 짧아 회복이 더디다
  healthGood: 4, // 배부름·청결이 28 이상이면 건강 +4
  healthBad: -6, // 둘 중 하나라도 28 미만이면 건강 -6
  winterCleanPenalty: -2, // 겨울에 청결 25 미만이면 건강 -2 추가
});

/** 돌봄 6종 정의 — id 는 엔진 care(action) 와 그대로 맞물린다 */
export const CARE_ACTIONS = Object.freeze([
  { id: 'feed', label: '밥 주기', icon: '🍚', type: 'functional', sub: '배부름', item: 'dryFood', itemLabel: '남은 사료', effectText: '배부름 +22' },
  { id: 'churu', label: '간식', icon: '🍥', type: 'functional', sub: '기분', item: 'churu', itemLabel: '남은 간식', effectText: '배부름 +14 · 기분 +10' },
  { id: 'play_toy', label: '장난감', icon: '🎣', type: 'functional', sub: '호기심', effectText: '호기심 · 야생 · 기분' },
  { id: 'groom', label: '빗질', icon: '🪮', type: 'functional', sub: '청결', effectText: '청결 +14' },
  { id: 'nap', label: '낮잠 (행동력 1 소모)', icon: '😴', type: 'functional', sub: '체력 · 행동력 1', effectText: '체력 +35' },
  { id: 'pet', label: '쓰다듬기', icon: '🖐️', type: 'pet', sub: '유대감 · 순응', effectText: '유대감 · 순응' },
]);

export function createWeeklyCareState() {
  return { functionalCount: 0, petStatCount: 0 };
}

/** 주차가 바뀌면 돌봄 횟수를 새로 센다 */
export function resetWeeklyCare(state, week = null) {
  if (!state) return createWeeklyCareState();
  const next = { week: week ?? state.week ?? 1, ...createWeeklyCareState() };
  state.weeklyCare = next;
  return next;
}

/** 지금 상태의 주간 돌봄 카운터 (없으면 새로 만든다) */
export function ensureWeeklyCare(state) {
  const w = state?.weeklyCare;
  if (!w || typeof w !== 'object' || w.week !== (state?.week ?? 1)) {
    return resetWeeklyCare(state, state?.week ?? 1);
  }
  w.functionalCount = Number(w.functionalCount) || 0;
  w.petStatCount = Number(w.petStatCount) || 0;
  return w;
}

/** 이번 주에 아직 기능성 돌봄을 할 수 있는가 */
export function canUseFunctionalCare(state) {
  const w = ensureWeeklyCare(state);
  if (w.functionalCount >= WEEKLY_FUNCTIONAL_CARE_LIMIT) {
    return { allowed: false, reason: 'WEEKLY_CARE_LIMIT', message: CARE_LIMIT_EXHAUSTED_MESSAGE };
  }
  return { allowed: true };
}

/**
 * 돌봄 시트 렌더링용 상태 계산
 * @param {object} weeklyCareState - { functionalCount, petStatCount }
 * @param {object} [inventory] - { dryFood, churu } (재고 표시용)
 */
export function getCareSheetState(weeklyCareState = {}, inventory = null) {
  const functionalCount = Number(weeklyCareState.functionalCount ?? 0);
  const petStatCount = Number(weeklyCareState.petStatCount ?? 0);
  const functionalRemaining = Math.max(0, WEEKLY_FUNCTIONAL_CARE_LIMIT - functionalCount);
  const functionalExhausted = functionalRemaining === 0;
  const petStatRemaining = Math.max(0, WEEKLY_PET_STAT_LIMIT - petStatCount);

  const actions = {};
  for (const action of CARE_ACTIONS) {
    if (action.type === 'functional') {
      let subLabel = functionalExhausted ? '이번 주 완료' : `${action.effectText} · 돌봄 1회 사용`;
      if (action.item && inventory && functionalExhausted === false) {
        const left = Number(inventory[action.item] || 0);
        if (left <= 0) subLabel = `${action.itemLabel} 0개`;
      }
      actions[action.id] = {
        disabled: functionalExhausted,
        reason: functionalExhausted ? 'WEEKLY_CARE_LIMIT' : null,
        subLabel,
      };
    } else {
      actions[action.id] = {
        disabled: false, // 쓰다듬기는 항상 가능
        reason: null,
        subLabel: petStatRemaining > 0 ? `효과 ${petStatRemaining}회 남음` : '반응만 (수치 효과 완료)',
      };
    }
  }

  return {
    functionalCount,
    functionalLimit: WEEKLY_FUNCTIONAL_CARE_LIMIT,
    functionalRemaining,
    functionalExhausted,
    exhaustedMessage: functionalExhausted ? CARE_LIMIT_EXHAUSTED_MESSAGE : null,
    petStatCount,
    petStatLimit: WEEKLY_PET_STAT_LIMIT,
    petStatRemaining,
    actions,
  };
}

/**
 * 돌봄 액션 판정 (순수 규칙)
 * @returns {{allowed:boolean, reason?:string, message?:string, reactionOnly:boolean, countFunctional?:boolean, countPetStat?:boolean}}
 */
export function evaluateCareAction(actionId, weeklyCareState = {}) {
  const action = CARE_ACTIONS.find((a) => a.id === actionId);
  if (!action) return { allowed: false, reason: 'INVALID_ACTION', reactionOnly: false };
  const functionalCount = Number(weeklyCareState.functionalCount ?? 0);
  const petStatCount = Number(weeklyCareState.petStatCount ?? 0);

  if (action.type === 'functional') {
    if (functionalCount >= WEEKLY_FUNCTIONAL_CARE_LIMIT) {
      return {
        allowed: false,
        reason: 'WEEKLY_CARE_LIMIT',
        message: CARE_LIMIT_EXHAUSTED_MESSAGE,
        reactionOnly: false,
      };
    }
    return { allowed: true, reactionOnly: false, countFunctional: true, remainingAfter: WEEKLY_FUNCTIONAL_CARE_LIMIT - functionalCount - 1 };
  }

  const applyStats = petStatCount < WEEKLY_PET_STAT_LIMIT;
  return {
    allowed: true,
    reactionOnly: !applyStats,
    countPetStat: applyStats,
    message: applyStats ? '기분 좋게 골골거려요.' : '기분 좋게 꼬리를 흔들어요.',
    remainingAfter: Math.max(0, WEEKLY_PET_STAT_LIMIT - petStatCount - (applyStats ? 1 : 0)),
  };
}

/** 주간 자연 감소량 적용 (순수 함수) */
export function applyWeeklyCareDecay(gauges = {}, { winter = false, careGood = null } = {}) {
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const full = clamp((gauges.full ?? 70) + WEEKLY_CARE_DECAY.full);
  const clean = clamp((gauges.clean ?? 70) + WEEKLY_CARE_DECAY.clean);
  const energy = clamp((gauges.energy ?? 70) + WEEKLY_CARE_DECAY.energy);
  const good = careGood ?? (full >= 28 && clean >= 28);
  let health = (gauges.health ?? 80) + (good ? WEEKLY_CARE_DECAY.healthGood : WEEKLY_CARE_DECAY.healthBad);
  if (winter && clean < 25) health += WEEKLY_CARE_DECAY.winterCleanPenalty;
  return { full, clean, energy, health: clamp(health) };
}

export default {
  WEEKLY_FUNCTIONAL_CARE_LIMIT,
  WEEKLY_PET_STAT_LIMIT,
  CARE_LIMIT_EXHAUSTED_MESSAGE,
  WEEKLY_CARE_DECAY,
  CARE_ACTIONS,
  createWeeklyCareState,
  resetWeeklyCare,
  ensureWeeklyCare,
  canUseFunctionalCare,
  getCareSheetState,
  evaluateCareAction,
  applyWeeklyCareDecay,
};
