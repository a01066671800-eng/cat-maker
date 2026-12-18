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
  if (saved.state.pendingCutscene || saved.state.pendingChain || saved.state.fsmState === 'WEEK_SETTLE') {
    runPending(shell);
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
