// 부트스트랩 — 세이브가 있으면 이어서, 없으면 시작 화면
import { Shell } from './ui/shell.js';
import { Engine } from './core/engine.js';
import { mountHome } from './ui/home.js';
import { mountTown } from './ui/town.js';
import { mountQuests } from './ui/quests.js';
import { mountAlbum } from './ui/album.js';
import { renderOnboard } from './ui/onboard.js';
import { runPending } from './ui/story_flow.js';
import { openEnding } from './ui/ending.js';
import { isBabyPrologueWeek } from './core/baby_prologue_loop.js';
import { maybeStartTutorial } from './ui/tutorial_launcher.js';
import { installUnifiedCloseUI } from './core/v3_bridge_and_polish.js';
// v3.5 — 동적으로 뜨는 모달·오버레이까지 개발용 문구/깨진 글리프 전수 정리
import { observeDevTextCleanup } from './core/v35_narrative_cleanup.js';
// v3.6 — G 표기·내부 모듈 ID 노출 일괄 정리
import { scrubV36Dom } from './core/v36_balance_and_cleanup.js';

// v3.0 — 모든 모달·상점·도감·팝업 닫기(✕) 버튼을 우상단 동일 위치(12px·12px)로 통일
installUnifiedCloseUI(document);
observeDevTextCleanup(document.body);
scrubV36Dom(document.body);

const shell = new Shell(document.getElementById('app'));
shell.register('home', mountHome);
shell.register('town', mountTown);
shell.register('quests', mountQuests);
shell.register('album', mountAlbum);

function boot() {
  const saved = Engine.resume();
  if (!saved) {
    renderOnboard(shell);
    return;
  }
  shell.use(saved);
  shell.mount('home');
  if (saved.state.ending) {
    openEnding(shell, saved.state.ending);
    return;
  }
  // v3.2 — 2주차 첫 개안 컷신 · 5주차 성장 전환 리포트가 아직 남아 있으면 부팅 직후에도 이어서 띄운다
  const flags = saved.state.storyFlags || {};
  const pendingBabyEye = Number(saved.state.week || 1) >= 2 && !flags.openedEyesCutsceneShown;
  const pendingBabyGrad = Number(saved.state.week || 1) >= 5 && saved.state.babyGraduated && !flags.week5GraduatedShown;
  // v4.10.3 — 아기 시절(1~4주)·5주차 튜토리얼을 아직 안 봤으면 부팅 직후에도 이어서 띄운다(각 1회성 플래그)
  const pendingTut = (isBabyPrologueWeek(saved.state.week || 1) && !saved.state.tutorialBabyDone) || (Number(saved.state.week || 1) >= 5 && !saved.state.tutorialDone);
  if (saved.state.pendingCutscene || saved.state.pendingChain || saved.state.fsmState === 'WEEK_SETTLE' || pendingBabyEye || pendingBabyGrad) {
    runPending(shell);
  } else if (pendingTut) {
    // 다른 강제 화면이 없을 때만 토스트 없이 튜토리얼만 띄운다 (runPending 의 전체 흐름을 깨우지 않는다)
    maybeStartTutorial(shell);
  }
}

boot();

// 버튼 손맛 — 모든 주요 버튼을 누를 때 짧은 진동(모바일). 시각 피드백은 style.css 의 :active.
document.addEventListener(
  'pointerdown',
  (ev) => {
    const t = ev.target instanceof Element ? ev.target.closest('.btn, .care-btn, .tab, .node, .choice, .breed-card, .hud-icon-btn') : null;
    if (!t) return;
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(6);
    } catch (e) {
      /* 진동 미지원 기기 무시 */
    }
  },
  { capture: true, passive: true }
);

// QA·자동 검증용 핸들
window.__V2__ = { shell, Engine, runPending };
import('./ui/schedule_ui.js').then((m) => { window.__V2__.schedule = m; }).catch(() => {});
