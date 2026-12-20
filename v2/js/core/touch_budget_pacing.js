// v2.5 P0/P1 — 주간 실제 터치 예산 & 페이싱 가드 (알밤2호(@albam2ho9)님 비서 모듈을 v2_rebuild에 맞춰 적용)
//
//  · P0: 열기·닫기·건너뛰기·마감·정산·다음 주 시작·강제 화면까지 모두 세어
//        평범한 한 주 실제 터치 총합이 8회 이하가 되도록 흐름을 묶는다.
//        (돌봄 시트 연속 클릭 + 3회 소진 시 자동 닫힘 · 동네 중간 확인 모달 생략 ·
//         탐험 결과 자동 진행 · 정산 카드에서 다음 주 원탭)
//  · P1: 모든 선택지 최대 2개 강제 클램핑 · 강제 스토리/이벤트(꿈·컷신·축제·조우·꾹꾹이) 주 1개 이하.
//  · 유저가 건너뛰기를 1번 누르면 그 주의 강제 화면·연쇄를 한 번에 건너뛴다.

export const WEEKLY_TOUCH_BUDGET = 8;
export const MAX_CHOICE_COUNT = 2;
export const MAX_FORCED_INTERRUPTS_PER_WEEK = 1;

export const FORCED_INTERRUPT_TYPES = new Set([
  'cutscene',
  'chain',
  'festival',
  'dream',
  'encounter',
  'kneading',
  'forced_story',
]);

/** 주간 페이싱/터치 예산 상태 (engine.weeklyPacing 위에 얹는 순수 도우미) */
export function createWeeklyPacingState(week = 1) {
  return {
    week,
    touchCount: 0,
    actualTouches: 0,
    touchLog: [],
    forcedInterruptCount: 0,
    skippedThisWeek: false,
    queuedInterrupts: [],
  };
}

/** 실제 UI 터치 1회 기록 (QA·디버그 계측 겸용) */
export function recordTouch(pacingState, label = 'action') {
  const nextCount = Number(pacingState.touchCount ?? 0) + 1;
  return {
    ...pacingState,
    touchCount: nextCount,
    withinBudget: nextCount <= WEEKLY_TOUCH_BUDGET,
    lastTouchLabel: label,
  };
}

/**
 * P0: 돌봄 시트 클릭 후 닫힘 정책
 *  · continuousMode = true → 시트 안에서 연속 클릭, 기능성 3회 소진 시 자동 닫힘
 *  · continuousMode = false → 1회 클릭 즉시 자동 닫힘
 */
export function resolveCareSheetAfterAction({ actionType, functionalRemaining, continuousMode = true } = {}) {
  if (!continuousMode) {
    return { autoClose: true, reason: 'single_action_autoclose' };
  }
  if (actionType === 'functional' && Number(functionalRemaining) <= 0) {
    return { autoClose: true, reason: 'weekly_care_exhausted' };
  }
  return { autoClose: false, reason: 'keep_open_for_chain_care' };
}

/** P0: 동네 탐험 중간 확인 모달 생략 (지역 선택 즉시 이벤트 카드) */
export function shouldSkipExploreConfirmModal(locationInfo = {}) {
  return !locationInfo || !locationInfo.isIrreversibleEndingTrigger;
}

/** P1: 모든 선택지를 최대 2개로 강제 클램핑 (우선순위 플래그 우선 보존) */
export function clampChoicesToTwo(choices = []) {
  if (!Array.isArray(choices)) return [];
  if (choices.length <= MAX_CHOICE_COUNT) return choices.slice();
  const prioritized = [
    ...choices.filter((c) => c?.priority === true || c?.recommended === true),
    ...choices.filter((c) => !(c?.priority === true || c?.recommended === true)),
  ];
  return prioritized.slice(0, MAX_CHOICE_COUNT);
}

/**
 * P1: 강제 스토리/이벤트 주 1회 이하 가드
 *  · 이미 1회 실행됐거나 그 주를 건너뛰었으면 추가 강제 이벤트를 차단
 *  · 초과분은 연재함/일기로만 남기고 화면을 막지 않는다
 */
export function tryConsumeForcedInterrupt(pacingState, interruptEvent) {
  if (!interruptEvent || !FORCED_INTERRUPT_TYPES.has(interruptEvent.type)) {
    return { allowed: true, mode: 'non_forced', nextState: pacingState };
  }
  if (pacingState.skippedThisWeek) {
    return { allowed: false, mode: 'skipped_by_user', fallbackToArchive: true, nextState: pacingState };
  }
  if (Number(pacingState.forcedInterruptCount || pacingState.forcedChainCount || 0) >= MAX_FORCED_INTERRUPTS_PER_WEEK) {
    return { allowed: false, mode: 'deferred_weekly_cap', fallbackToArchive: true, nextState: pacingState };
  }
  return {
    allowed: true,
    mode: 'play_forced_interrupt',
    nextState: {
      ...pacingState,
      forcedInterruptCount: Number(pacingState.forcedInterruptCount || 0) + 1,
    },
  };
}

/** P0: 건너뛰기 1번으로 그 주의 모든 강제 화면·연쇄 일괄 스킵 */
export function skipAllWeeklyInterrupts(pacingState, pendingQueue = []) {
  const skippedIds = Array.isArray(pendingQueue) ? pendingQueue.map((ev) => ev?.id).filter(Boolean) : [];
  return {
    skippedIds,
    nextState: {
      ...pacingState,
      skippedThisWeek: true,
      queuedInterrupts: [],
    },
  };
}

/** 주간 정산 + 다음 주 이동 원탭 통합 헬퍼 */
export function advanceWeekInOneTap(currentWeek, weeklySummary = {}) {
  const nextWeek = Number(currentWeek) + 1;
  return {
    nextWeek,
    summaryArchived: weeklySummary,
    nextPacingState: createWeeklyPacingState(nextWeek),
  };
}

export default {
  WEEKLY_TOUCH_BUDGET,
  MAX_CHOICE_COUNT,
  MAX_FORCED_INTERRUPTS_PER_WEEK,
  FORCED_INTERRUPT_TYPES,
  createWeeklyPacingState,
  recordTouch,
  resolveCareSheetAfterAction,
  shouldSkipExploreConfirmModal,
  clampChoicesToTwo,
  tryConsumeForcedInterrupt,
  skipAllWeeklyInterrupts,
  advanceWeekInOneTap,
};
