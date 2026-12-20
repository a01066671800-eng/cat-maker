// confirm_reset_ui.js — v2.3 P0-2: 새 고양이 시작(보존 경로) · 전체 초기화(삭제 경로) 공용 확인 모달
// 알밤2호(@albam2ho9)님 비서 원문 패치안을 v2_rebuild 에 맞춰 통합.
// - 바닐라 JS ES Module, Promise<boolean> 및 onConfirm/onCancel 콜백 동시 지원
// - 취소·ESC·배경 클릭 시 false 로 resolve 되고 기존 데이터는 100% 그대로다.

// v2.5 P1 — 두 확인창이 같은 보존 수량 계산 함수(getResetPreservationSummary) 하나만 본다.
import { getResetPreservationSummary } from '../core/display_consistency_fix.js';

const STYLE_ID = 'straycat-confirm-reset-style';
const MODAL_ID = 'straycat-confirm-reset-modal';

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .sc-reset-backdrop { position: fixed; inset: 0; z-index: 10050; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(28, 24, 20, 0.58); backdrop-filter: blur(3px); font-family: "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; }
    .sc-reset-dialog { width: 100%; max-width: 400px; background: #fdf9f2; color: #2f261e; border: 1.5px solid #d9cbb8; border-radius: 16px; padding: 22px 20px 18px; box-shadow: 0 14px 36px rgba(0, 0, 0, 0.26); box-sizing: border-box; }
    .sc-reset-title { margin: 0 0 10px; font-size: 18px; font-weight: 800; line-height: 1.35; }
    .sc-reset-desc { margin: 0 0 14px; font-size: 13.5px; line-height: 1.62; color: #4d4136; word-break: keep-all; }
    .sc-reset-summary { background: #f5ede0; border-radius: 10px; padding: 12px 14px; margin: 0 0 16px; font-size: 13px; line-height: 1.6; }
    .sc-reset-summary.is-danger { background: #fbeeed; border: 1px solid #ecc6c2; color: #7d251e; }
    .sc-reset-list { margin: 6px 0 0; padding-left: 18px; }
    .sc-reset-list li { margin: 2px 0; }
    .sc-reset-actions { display: flex; gap: 10px; justify-content: flex-end; }
    .sc-reset-btn { flex: 1; padding: 11px 14px; border-radius: 10px; font-size: 14px; font-weight: 800; cursor: pointer; border: 1px solid transparent; transition: transform 0.08s ease; }
    .sc-reset-btn:active { transform: scale(0.98); }
    .sc-reset-btn-cancel { background: #ebe3d5; color: #3d332a; border-color: #d4c8b6; }
    .sc-reset-btn-confirm { background: #5b7b62; color: #ffffff; }
    .sc-reset-btn-confirm.is-danger { background: #c84b3e; color: #ffffff; }
  `;
  document.head.appendChild(style);
}

/**
 * 공용 새 고양이 / 초기화 확인 모달 열기
 * @param {Object} options
 * @param {"preserve"|"wipe"} [options.mode="preserve"]
 * @param {Object} [options.counts] { albumCount, codexCount, codexTotal, endingCount, currentWeek, achievementCount, titleCount }
 * @param {string} [options.title]
 * @param {string} [options.confirmText]
 * @param {string} [options.cancelText="취소"]
 * @param {Function} [options.onConfirm]
 * @param {Function} [options.onCancel]
 * @returns {Promise<boolean>}
 */
export function openResetConfirmModal(options = {}) {
  ensureStyles();
  // v3.3 P1-1 — 같은 확인창이 중복으로 뜨지 않게 단일 인스턴스만 유지 (이미 열려 있으면 새로 띄우지 않는다)
  const existing = document.getElementById(MODAL_ID);
  if (existing) return Promise.resolve(false);

  const {
    mode = 'preserve',
    counts = {},
    summary = null,
    title,
    confirmText,
    cancelText = '취소',
    onConfirm,
    onCancel,
  } = options;

  const isWipe = mode === 'wipe';
  const sum = summary || getResetPreservationSummary(counts, isWipe ? 'full_reset' : 'new_cat');
  const src = isWipe ? sum.deleted : sum.preserved;
  const albumCount = Number(src.albumCount ?? 0);
  const codexCount = Number(src.codexCount ?? 0);
  const codexTotal = Number(sum.counts?.codexTotal ?? counts.codexTotal ?? 30);
  const endingCount = Number(src.endingCount ?? 0);
  const currentWeek = Number(sum.counts?.currentWeek ?? counts.currentWeek ?? 1);
  const achievementCount = Number(src.achievementCount ?? 0);
  const titleCount = Number(src.titleCount ?? 0);
  const preserved = sum.preserved || {}; const deleted = sum.deleted || {};

  const modalTitle = title ?? (isWipe ? '모든 기록을 초기화할까요?' : '새로운 고양이로 시작할까요?');
  const confirmLabel = confirmText ?? (isWipe ? '전체 초기화' : '새 고양이 시작');

  return new Promise((resolve) => {
    let settled = false;

    const backdrop = document.createElement('div');
    backdrop.id = MODAL_ID;
    backdrop.className = 'sc-reset-backdrop';
    backdrop.dataset.mode = isWipe ? 'wipe' : 'preserve';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', `${MODAL_ID}-title`);

    const dialog = document.createElement('div');
    dialog.className = 'sc-reset-dialog';

    const titleEl = document.createElement('h2');
    titleEl.id = `${MODAL_ID}-title`;
    titleEl.className = 'sc-reset-title';
    titleEl.textContent = modalTitle;

    const descEl = document.createElement('p');
    descEl.className = 'sc-reset-desc';

    const summaryEl = document.createElement('div');
    summaryEl.className = `sc-reset-summary${isWipe ? ' is-danger' : ''}`;

    if (!isWipe) {
      // P0-2 지정 문구 — 단일 계산 함수(sum)가 돌려준 보존 수량을 그대로 표시
      descEl.textContent = sum.message;
      summaryEl.innerHTML = `
        <strong>보존되는 기록</strong>
        <ul class="sc-reset-list">
          <li>앨범: <strong>${albumCount}장</strong> 유지</li>
          <li>도감: <strong>${codexCount}/${codexTotal}종</strong> 유지</li>
          <li>수집한 엔딩: <strong>${endingCount}종</strong> 유지</li>
          <li>초기화 대상: 현재 고양이 진행 기록 (<strong>${currentWeek}주차</strong>)</li>
        </ul>
      `;
    } else {
      descEl.textContent = sum.message;
      summaryEl.innerHTML = `
        <strong>삭제되는 항목 (보존 0개)</strong>
        <ul class="sc-reset-list">
          <li>현재 고양이 진행 기록: <strong>${currentWeek}주차</strong></li>
          <li>수집한 앨범: <strong>${deleted.albumCount ?? 0}장</strong> → 0장</li>
          <li>도감 달성 기록: <strong>${deleted.codexCount ?? 0}/${codexTotal}종</strong> → 0종</li>
          <li>해금한 엔딩: <strong>${deleted.endingCount ?? 0}종</strong> → 0종</li>
          <li>달성한 업적·칭호: <strong>${deleted.achievementCount ?? 0}개 · ${deleted.titleCount ?? 0}개</strong> → 0개</li>
        </ul>
      `;
    }
    backdrop.dataset.preservedAlbums = String(preserved.albumCount ?? 0);
    backdrop.dataset.preservedCodex = String(preserved.codexCount ?? 0);
    backdrop.dataset.preservedEndings = String(preserved.endingCount ?? 0);

    const actionsEl = document.createElement('div');
    actionsEl.className = 'sc-reset-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'sc-reset-btn sc-reset-btn-cancel';
    cancelBtn.textContent = cancelText;

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = `sc-reset-btn sc-reset-btn-confirm${isWipe ? ' is-danger' : ''}`;
    confirmBtn.textContent = confirmLabel;

    actionsEl.append(cancelBtn, confirmBtn);
    dialog.append(titleEl, descEl, summaryEl, actionsEl);
    backdrop.appendChild(dialog);

    function cleanup() {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
    }
    function cancel() {
      if (settled) return;
      settled = true;
      cleanup();
      // 취소 시 기존 데이터는 100% 손대지 않는다
      if (typeof onCancel === 'function') onCancel();
      resolve(false);
    }
    function confirm() {
      if (settled) return;
      settled = true;
      cleanup();
      if (typeof onConfirm === 'function') onConfirm();
      resolve(true);
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    }

    cancelBtn.addEventListener('click', cancel);
    confirmBtn.addEventListener('click', confirm);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) cancel();
    });
    document.addEventListener('keydown', onKeyDown);

    document.body.appendChild(backdrop);
    // 실수 방지를 위해 기본 포커스는 취소 버튼에
    try { cancelBtn.focus(); } catch (e) {}
  });
}

export default openResetConfirmModal;
