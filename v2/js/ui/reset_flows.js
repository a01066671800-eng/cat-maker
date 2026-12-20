// v2.3 P0-2 — 새 고양이/전체 초기화 공용 흐름.
// 어떤 경로든 반드시 보존 수량(또는 삭제 수량) 확인창을 거친 뒤에만 실제로 지운다. 취소 시 아무것도 바꾸지 않는다.
import { openResetConfirmModal } from './confirm_reset_ui.js';
import { collectionCounts, syncCollection } from '../core/collection.js';
import { clearState } from '../core/store.js';
import { loadMeta, clearMeta } from '../core/meta.js';
// v2.5 P1 — 새 고양이 시작 · 전체 초기화 확인창의 보존 수량을 단일 계산 함수로 통일
import { getResetPreservationSummary } from '../core/display_consistency_fix.js';

/** 확인창에 넘길 지금 수량 */
export function resetCountsFor(shell) {
  const state = shell && shell.engine ? shell.engine.state : null;
  return collectionCounts(state);
}

/** 보존 경로 — 새 고양이 시작 (앨범·도감·엔딩은 남기고 현재 고양이의 52주 기록만 새로 시작) */
export function confirmNewCatFlow(shell, opts = {}) {
  const state = (opts && opts.state) || (shell && shell.engine ? shell.engine.state : null);
  const counts = collectionCounts(state);
  const summary = getResetPreservationSummary(counts, 'new_cat');
  return openResetConfirmModal({
    mode: 'preserve',
    counts,
    summary,
    title: opts.title || '새로운 고양이로 시작할까요?',
    confirmText: opts.confirmText || '새 고양이 시작',
    cancelText: opts.cancelText || '취소',
    onConfirm: () => {
      // 확인한 순간의 앨범·도감·엔딩을 아카이브에 확실히 남긴 뒤 세이브만 비운다
      try {
        syncCollection(loadMeta(), state);
      } catch (e) {}
      // v3.3 P1-1 — 이미 1회 확인한 새 시작 흐름이 온보딩에서 다시 확인창을 띄우지 않게 표시
      try {
        sessionStorage.setItem('catmaker.v2.skipOnboardNewConfirm', '1');
      } catch (e) {}
      clearState();
      if (typeof opts.onDone === 'function') opts.onDone();
      else location.reload();
    },
    onCancel: opts.onCancel || null,
  });
}

/** 전체 초기화 — 보존 기록까지 전부 삭제 (문구·수량이 보존 경로와 명확히 다르다) */
export function confirmWipeFlow(shell, opts = {}) {
  const state = (opts && opts.state) || (shell && shell.engine ? shell.engine.state : null);
  const counts = collectionCounts(state);
  const summary = getResetPreservationSummary(counts, 'full_reset');
  return openResetConfirmModal({
    mode: 'wipe',
    counts,
    summary,
    title: opts.title || '모든 기록을 초기화할까요?',
    confirmText: opts.confirmText || '전체 초기화',
    cancelText: opts.cancelText || '취소',
    onConfirm: () => {
      try {
        clearState();
        clearMeta();
      } catch (e) {}
      if (typeof opts.onDone === 'function') opts.onDone();
      else location.reload();
    },
    onCancel: opts.onCancel || null,
  });
}

export default { resetCountsFor, confirmNewCatFlow, confirmWipeFlow };
