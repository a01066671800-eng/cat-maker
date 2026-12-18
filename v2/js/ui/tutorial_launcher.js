// 튜토리얼 실행 다리 — 첫 1주차에 한 번 자동으로, 또는 아지트 메뉴에서 다시 보기
import { startTutorialOverlay } from './tutorial_overlay.js';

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

/** 튜토리얼 오버레이를 띄운다 */
export function startTutorial(shell) {
  if (!shell || !shell.engine) return null;
  cleanupCurrent(shell);
  let cleanup = null;
  const done = () => {
    shell._tutorialCleanup = null;
    const e = shell.engine;
    if (!e) return;
    e.state.tutorialDone = true;
    e.save();
    shell.refresh();
  };
  try {
    cleanup = startTutorialOverlay({
      container: document.body,
      onComplete: done,
      onSkip: done,
    });
  } catch (e) {
    cleanup = null;
  }
  shell._tutorialCleanup = cleanup;
  return cleanup;
}

/** 첫 1주차(튜토리얼 미완료)이고 가로막는 화면이 없을 때만 자동으로 띄운다 */
export function maybeStartTutorial(shell) {
  const e = shell && shell.engine;
  if (!e) return false;
  const s = e.state;
  if (s.tutorialDone) return false;
  if ((s.week || 1) !== 1) return false;
  if (shell.overlayOpen) return false;
  if (document.querySelector('.cutscene')) return false;
  if (document.querySelector('.tut-layer')) return false;
  startTutorial(shell);
  return true;
}

export function tutorialVisible() {
  return !!document.querySelector('.tut-layer');
}

export default startTutorial;
