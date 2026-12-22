// 화면을 가로막는 이벤트(컷신 → 연속 서사 → 계절 축제 → 주간 정산 → 첫 주 튜토리얼)를 순서대로 처리한다.
import { playCutscene } from './cutscene.js';
import { openChainSheet } from './event_card.js';
import { openSettle } from './settle.js';
import { openFestivalSheet } from './festival.js';
import { openDreamModal } from './dream_ui.js';
import { openKneadingModal } from './kneading_ui.js';
import { openLegendaryEncounterSheet } from './legendary_encounter_ui.js';
import { scaleDreamEffects } from '../core/engine.js';
import { maybeStartTutorial } from './tutorial_launcher.js';
import { evaluateAlbum } from '../core/album_rules.js';
import { STORY_EVENT_CHAINS } from '../data/story_chains.js';
import { cutsceneFor } from '../data/cutscenes.js';
import { canTriggerForcedChain, recordForcedChain } from '../core/pacing_and_gates.js';
// v3.2 — 1~4주 심쿵 아기 시절: 2주차 첫 개안 컷신 · 5주차 성장 전환 리포트 · 아기 시절 튜토리얼 보류
import { isBabyPrologueWeek } from '../core/baby_prologue_loop.js';
import { showOpenEyesCutscene, showWeek5GraduationModal } from './baby_mode_ui.js';
// v4.1.1 — 유대 500 등 상한 도달 수치는 꿈 결과에서도 '+유대' 증가 표시를 숨긴다
import { filterCappedGainsV411 } from '../core/stat_display_v411.js';

export async function runPending(shell) {
  const e = shell.engine;
  if (!e) return;
  if (shell._pendingBusy) return;
  shell._pendingBusy = true;
  try {
    // v2.5 P0 — 이번 주 건너뛰기를 한 번 눌렀으면 강제 화면·연쇄를 더 띄우지 않는다
    if (e.state.weeklyPacing && e.state.weeklyPacing.skippedThisWeek) {
      if (e.state.pendingDream) e.state.pendingDream = null;
      if (e.state.pendingKneading) e.state.pendingKneading = null;
      if (e.state.pendingLegendary) e.state.pendingLegendary = null;
      if (e.state.pendingChain) {
        e.state.doneSteps = Array.isArray(e.state.doneSteps) ? e.state.doneSteps : [];
        if (e.state.doneSteps && e.state.pendingChain.stepId && !e.state.doneSteps.includes(e.state.pendingChain.stepId)) e.state.doneSteps.push(e.state.pendingChain.stepId);
        e.state.pendingChain = null;
        e.state.chainQueue = [];
      }
      if (e.state.pendingFestival || e.state.activeFestival) {
        e.state.pendingFestival = null;
        e.state.activeFestival = null;
      }
    }
    // v4.2.1 — 강제 중단(서사·축제·품평회·조우·꿈·꾹꾹이) 주 1회 중재:
    //  이번 주 슬롯 주인 1개만 남기고 나머지는 접힌 선택 보기(수첩·정산 접힘 목록)로 미룬다.
    const skippedNow = !!(e.state.weeklyPacing && e.state.weeklyPacing.skippedThisWeek);
    const forcedKey = skippedNow ? null : typeof e.arbitrateWeeklyForced === 'function' ? e.arbitrateWeeklyForced() : null;
    // 0-1) 8차 — 꾹꾹이 · 눈키스 특별 이벤트 모달 (쓰다듬기 순간 조건을 채우면 발동)
    if (
      e.state.pendingKneading &&
      forcedKey === `kneading:${e.state.pendingKneading.id}` &&
      !shell.overlayOpen &&
      !document.querySelector('.kd-backdrop')
    ) {
      const kev = e.pendingKneadingEvent();
      if (kev) {
        openKneadingModal({
          container: document.body,
          event: kev,
          artSuffix: e.breed.artSuffix,
          onChoose: (choice, idx) => {
            const before = { ...e.state.stats };
            const res = e.resolveKneading(idx);
            const delta = {};
            for (const k of Object.keys(e.state.stats)) {
              const d = Math.round(e.state.stats[k] - (before[k] || 0));
              if (d) delta[k] = d;
            }
            return { reply: res.reply, delta, title: res.title, choice: res.choice };
          },
          onSkip: () => {
            e.skipAllWeeklyInterrupts();
            shell.refresh();
            runPending(shell);
          },
          onClose: () => {
            shell.refresh();
            runPending(shell);
          },
        });
        return;
      }
      e.state.pendingKneading = null;
    }

    // 0) 7차 — 고양이의 꿈 이벤트 모달 (아지트 방석 휴식 · 주간 정산에서 확률 발동)
    //    선택하면 다음 날 아침 스탯 보너스를 적용하고, 아침을 맞이하면 이어서 다른 대기 화면을 처리한다.
    if (
      e.state.pendingDream &&
      forcedKey === `dream:${e.state.pendingDream.id}` &&
      !shell.overlayOpen &&
      !document.querySelector('.drm-backdrop')
    ) {
      const dream = e.pendingDreamEvent();
      if (dream) {
        openDreamModal({
          container: document.body,
          dreamEvent: dream,
          artSuffix: e.breed.artSuffix,
          getEffects: (choice) => filterCappedGainsV411(e.state, scaleDreamEffects((choice && choice.effects) || {})),
          onChoose: (choice) => {
            e.resolveDream(dream.choices.indexOf(choice));
          },
          onClose: (selectedChoice) => {
            if (selectedChoice === 'skip' || selectedChoice === null) {
              // v2.5 — 건너뛰기 1번으로 이번 주 강제 화면·연쇄를 모두 넘긴다
              if (e.state.pendingDream) e.skipAllWeeklyInterrupts();
            }
            shell.refresh();
            runPending(shell);
          },
        });
        return;
      }
      e.state.pendingDream = null;
    }

    // 0b) 9차 — 전설의 길고양이 '은빛 갈기' & 귀족 집냥이 '벨라' 돌발 조우 모달
    if (
      e.state.pendingLegendary &&
      forcedKey === `encounter:${(e.state.pendingLegendary.encounter && e.state.pendingLegendary.encounter.id) || 'unknown'}` &&
      !shell.overlayOpen &&
      !document.querySelector('.le-overlay')
    ) {
      const encState = e.state.pendingLegendary;
      openLegendaryEncounterSheet({
        state: e.state,
        encounterState: encState,
        onResolve: (res) => {
          e.noteLegendaryResolved(res);
        },
        onClose: (info) => {
          // 9차 — '조용히 눈인사만 하고 지나가기'(미해결 닫기)면 pendingLegendary 를 비워야 다시 열리지 않는다
          //      (v2.5: 이 조우만 닫는 것이므로 그 주 전체 건너뛰기로 번지지 않게 dismissLegendary 유지)
          if (e.state.pendingLegendary && !(info && info.resolved)) e.dismissLegendary();
          shell.refresh();
          runPending(shell);
        },
      });
      return;
    }

    // 1) 컷신 (기존 6종 + 추가 4종 = 10종) — v4.2.1: 이번 주 슬롯 주인일 때만 강제 재생
    const cut = cutsceneFor(e.state, e.meta);
    if (cut && forcedKey === `cutscene:${cut}` && !shell.overlayOpen && !document.querySelector('.cutscene')) {
      e.state.pendingCutscene = cut;
      await playCutscene(shell, cut);
      if (!e.state.seenCutscenes.includes(cut)) e.state.seenCutscenes.push(cut);
      e.state.pendingCutscene = null;
      const fresh = evaluateAlbum(e.state);
      e.save();
      shell.announceAlbum(fresh);
      shell.refresh();
    }

    // v2.5 — 컷신을 건너뛰어 이번 주 스킵이 켜졌으면 이어지는 강제 연쇄·축제도 열지 않는다
    if (e.state.weeklyPacing && e.state.weeklyPacing.skippedThisWeek) {
      if (e.state.pendingChain) {
        e.state.doneSteps = Array.isArray(e.state.doneSteps) ? e.state.doneSteps : [];
        if (e.state.pendingChain.stepId && !e.state.doneSteps.includes(e.state.pendingChain.stepId)) e.state.doneSteps.push(e.state.pendingChain.stepId);
        e.state.pendingChain = null;
        e.state.chainQueue = [];
      }
      if (e.state.pendingFestival || e.state.activeFestival) {
        e.state.pendingFestival = null;
        e.state.activeFestival = null;
      }
    }

    // 1a) v3.2 — 2주차 첫 개안 심쿵 컷신 (아기 시절 1회) — 이번 주 슬롯 주인일 때만
    if (
      forcedKey === 'milestone:first_eyes' &&
      Number(e.state.week || 1) >= 2 &&
      !(e.state.storyFlags && e.state.storyFlags.openedEyesCutsceneShown) &&
      !document.querySelector('[data-v32-open-eyes]')
    ) {
      await showOpenEyesCutscene(shell);
      if (typeof shell.refresh === 'function') shell.refresh();
    }

    // 1b) v3.2 — 5주차 성장 전환 축하 리포트 모달 (아기 시절을 보낸 회차 1회) — 이번 주 슬롯 주인일 때만
    if (
      forcedKey === 'milestone:week5_graduation' &&
      Number(e.state.week || 1) >= 5 &&
      e.state.babyGraduated &&
      !(e.state.storyFlags && e.state.storyFlags.week5GraduatedShown) &&
      !document.querySelector('[data-v32-graduation-modal]')
    ) {
      await showWeek5GraduationModal(shell);
      if (typeof shell.refresh === 'function') shell.refresh();
    }

    // 2) 연속 서사 단계 — 이번 주 슬롯 주인일 때만
    if (forcedKey && forcedKey.startsWith('chain:') && e.state.pendingChain && !shell.overlayOpen) {
      const { chainId, stepId } = e.state.pendingChain;
      const chain = STORY_EVENT_CHAINS.find((c) => c.chainId === chainId);
      const step = chain && chain.steps.find((s) => s.id === stepId);
      if (chain && step) {
        openChainSheet(shell, chain, step);
        return;
      }
      e.state.pendingChain = null;
    }

    // 2b) 4계절 특별 축제 (11·23·35·47주) — 이번 주 슬롯 주인일 때만
    if (forcedKey && forcedKey.startsWith('festival:') && (e.state.pendingFestival || e.state.activeFestival) && !shell.overlayOpen) {
      if (openFestivalSheet(shell)) return;
    }

    // 2c) v3.0 계절 품평회 (12·24·36·48주 결산 후 — 봄/여름/가을/겨울) — 이번 주 슬롯 주인일 때만
    if (forcedKey && forcedKey.startsWith('contest:') && e.state.pendingContest && !shell.overlayOpen && !document.querySelector('.v3-contest-sheet')) {
      const sched = await import('./schedule_ui.js');
      if (sched.openSeasonalContestModal(shell)) return;
      e.state.pendingContest = null;
    }

    // 3) 주간 정산 (행동력을 다 썼거나 화면이 정산 상태일 때)
    if (e.state.fsmState === 'WEEK_SETTLE' && !shell.overlayOpen) {
      openSettle(shell);
      return;
    }

    // 4) 첫 1주차 인터랙티브 튜토리얼 3단계 (모든 가로막는 화면이 끝난 뒤 한 번만)
    //    v3.2 — 1~4주차는 무수치 심쿵 아기 시절이라 튜토리얼을 미룬다(☰ 메뉴 > 튜토리얼에서 언제든 다시 보기)
    if (!e.state.tutorialDone && !isBabyPrologueWeek(e.state.week || 1) && (e.state.week || 1) === 1 && !shell.overlayOpen) {
      maybeStartTutorial(shell);
    }
  } finally {
    shell._pendingBusy = false;
  }
}

export default runPending;
