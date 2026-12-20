// v3.2 — 1~4주 심쿵 아기 시절 UI 다리 (첫 눈뜸 컷신 · 5주차 성장 전환 리포트)
// core/baby_milestone_and_ui_v32.js 의 모달을 shell·assetUrl·playCatVoice 와 연결하고 Promise 로 감싼다.
import { assetUrl } from './dom.js';
import {
  injectBabyPhaseStyles,
  triggerOpenEyesCutsceneIfNeeded,
  renderWeek5GraduationModal,
} from '../core/baby_milestone_and_ui_v32.js';
import { playCatVoice } from '../minigames/cat_voices.js';

function breedSpriteUrl(e, cut = 'happy') {
  try {
    const sprite = (e.breed && e.breed.sprite) || 'cheese';
    return assetUrl(`assets/sprites/${sprite}_${cut}.webp`);
  } catch (err) {
    return null;
  }
}

function safeKittenVoice() {
  try {
    const vol = ((window.__V2__ && window.__V2__.shell && window.__V2__.shell.engine && window.__V2__.shell.engine.state.settings && window.__V2__.shell.engine.state.settings.sfxVolume) || 80) / 100;
    playCatVoice('kitten_mew', { volume: vol, muted: false }).catch(() => {});
  } catch (err) {
    /* 음성 미지원 환경 무시 */
  }
}

/** 2주차 첫 눈뜸 심쿵 컷신 (1회) — 닫힐 때까지 기다린다 */
export function showOpenEyesCutscene(shell) {
  const e = shell && shell.engine;
  injectBabyPhaseStyles(document);
  return new Promise((resolve) => {
    if (!e || Number(e.state.week || 1) < 2 || (e.state.storyFlags && e.state.storyFlags.openedEyesCutsceneShown)) {
      resolve(null);
      return;
    }
    let settled = false;
    const done = (info) => {
      if (settled) return;
      settled = true;
      try {
        e.save();
      } catch (err) {}
      try {
        shell.refresh();
      } catch (err) {}
      resolve(info || null);
    };
    const res = triggerOpenEyesCutsceneIfNeeded(e.state, {
      getLockedBreed: () => (e.breed && e.breed.id) || e.state.lockedBreed || e.state.breed,
      resolveBreedArtUrl: () => breedSpriteUrl(e, 'hungry'),
      playVoice: () => safeKittenVoice(),
      mountEl: document.body,
      unlockAlbumAndOpen: () => {
        try {
          if (shell.engine && typeof shell.engine.save === 'function') shell.engine.save();
        } catch (err) {}
      },
      onClose: done,
    });
    if (!res || !res.triggered) {
      resolve(null);
    }
  });
}

/** 5주차 성장 전환 축하 리포트 모달 (1회 · 아기 시절을 보낸 회차만) — 닫힐 때까지 기다린다 */
export function showWeek5GraduationModal(shell) {
  const e = shell && shell.engine;
  injectBabyPhaseStyles(document);
  return new Promise((resolve) => {
    if (!e) {
      resolve(null);
      return;
    }
    const st = e.state;
    if (Number(st.week || 1) < 5 || !st.babyGraduated || (st.storyFlags && st.storyFlags.week5GraduatedShown)) {
      resolve(null);
      return;
    }
    let settled = false;
    const done = (info) => {
      if (settled) return;
      settled = true;
      try {
        e.save();
      } catch (err) {}
      try {
        shell.refresh();
      } catch (err) {}
      resolve(info || null);
    };
    const res = renderWeek5GraduationModal(st, {
      getLockedBreed: () => (e.breed && e.breed.id) || st.lockedBreed || st.breed,
      resolveBreedArtUrl: () => breedSpriteUrl(e, 'hungry'),
      mountEl: document.body,
      onConfirm: done,
      onClose: done,
    });
    if (!res || !res.rendered) {
      resolve(null);
    }
  });
}

export default { showOpenEyesCutscene, showWeek5GraduationModal };
