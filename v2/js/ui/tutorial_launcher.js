// 튜토리얼 실행 다리 — v4.10.3: 1주차(아기 시절) / 5주차(졸업 직후) 튜토리얼을 분리해 첫 시점에 한 번 자동으로, 또는 메뉴에서 다시 보기
import { startTutorialOverlay, BABY_WEEK1_STEPS, WEEK5_STEPS } from './tutorial_overlay.js';
import { isBabyPrologueWeek, BABY_PROLOGUE_END_WEEK } from '../core/baby_prologue_loop.js';

function cleanupCurrent(shell) {
  if (shell._tutorialCleanup) {
    try {
      shell._tutorialCleanup();
    } catch (e) {
      /* 무시 */
    }
    shell._tutorialCleanup = null;
  }
}

/** 주차에 맞는 튜토리얼 종류 — 1~4주차는 'baby', 5주차~는 'week5' */
export function tutorialKindForWeek(week = 1) {
  return isBabyPrologueWeek(week || 1) ? 'baby' : 'week5';
}

/** 이번 주차에 보여 줄 튜토리얼 단계 (1주차 아기 / 5주차 스케줄·돌봄·동네·의뢰) */
export function tutorialStepsFor(kind) {
  return kind === 'baby' ? BABY_WEEK1_STEPS : WEEK5_STEPS;
}

/** 튜토리얼 오버레이를 띄운다 (kind 생략 시 현재 주차로 자동 선택 · 완료/건너뛰기 시 해당 1회성 플래그 저장) */
export function startTutorial(shell, kind = null) {
  if (!shell || !shell.engine) return null;
  const e = shell.engine;
  const useKind = kind || tutorialKindForWeek(e.state.week || 1);
  cleanupCurrent(shell);
  let cleanup = null;
  const done = () => {
    shell._tutorialCleanup = null;
    const en = shell.engine;
    if (!en) return;
    // v4.10.3 — 별도 1회성 플래그: 아기 시절 튜토리얼(tutorialBabyDone) · 5주차 튜토리얼(tutorialDone)
    if (useKind === 'baby') en.state.tutorialBabyDone = true;
    else en.state.tutorialDone = true;
    if (typeof en.save === 'function') en.save();
    if (typeof shell.refresh === 'function') shell.refresh();
  };
  try {
    cleanup = startTutorialOverlay({
      container: document.body,
      steps: tutorialStepsFor(useKind),
      onComplete: done,
      onSkip: done,
    });
  } catch (e) {
    cleanup = null;
  }
  shell._tutorialCleanup = cleanup;
  return cleanup;
}

/**
 * 자동 노출:
 *  · 1~4주차(아기 시절): tutorialBabyDone 이 false 이면 1주차 튜토리얼(돌봄 3회 → 2주 눈뜸 → 5주 예고)
 *  · 5주차~: tutorialDone 이 false 이면 5주차 튜토리얼(스케줄·돌봄·동네/주간 의뢰)
 * 가로막는 화면(오버레이·컷신·이미 열린 튜토리얼)이 없을 때만 띄운다.
 */
export function maybeStartTutorial(shell) {
  const e = shell && shell.engine;
  if (!e) return false;
  const s = e.state;
  const week = Number(s.week || 1);
  const kind = tutorialKindForWeek(week);
  if (kind === 'baby') {
    if (s.tutorialBabyDone) return false;
  } else {
    if (week <= BABY_PROLOGUE_END_WEEK) return false;
    if (s.tutorialDone) return false;
  }
  if (shell.overlayOpen) return false;
  if (document.querySelector('.cutscene')) return false;
  if (document.querySelector('.tut-layer')) return false;
  // 미니게임·실행창 레이어가 떠 있으면 그 위에 겹치지 않게 미룬다
  if (document.querySelector('.v42-game-layer') || document.querySelector('.pm40-modal')) return false;
  startTutorial(shell, kind);
  return true;
}

export function tutorialVisible() {
  return !!document.querySelector('.tut-layer');
}

export default startTutorial;
