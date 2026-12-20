// v2.4 P0-1 — 돌봄 6종 바텀시트 (알밤2호(@albam2ho9)님 비서 모듈을 v2 상태·스타일에 맞춰 적용)
//  · 메인 화면의 '돌봄' 버튼 1개를 누르면 열린다.
//  · 기능성 돌봄 5종(밥·간식·장난감·빗질·낮잠)은 합산 주 3회 — 3회 소진 시 비활성화 + 안내 문구.
//  · 쓰다듬기는 무제한 반응(수치 효과는 주당 처음 3회까지).
import { CARE_ACTIONS, getCareSheetState } from '../core/care_rules.js';
// v2.5 P0 — 돌봄 시트 연속 클릭 + 기능성 3회 소진 시 자동 닫힘 (열기·닫기 터치 낭비 제거)
import { resolveCareSheetAfterAction } from '../core/touch_budget_pacing.js';

const STYLE_ID = 'straycat-care-sheet-style';

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .sc-care-backdrop { position: fixed; inset: 0; z-index: 9400; background: rgba(20, 18, 16, 0.48); display: flex; align-items: flex-end; justify-content: center; }
    .sc-care-sheet { width: 100%; max-width: 440px; background: #fffdf9; color: #262320; border-radius: 20px 20px 0 0; padding: 18px 16px 24px; box-sizing: border-box; box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.18); font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
    .sc-care-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .sc-care-title { margin: 0; font-size: 17px; font-weight: 800; }
    .sc-care-close { border: 0; background: #efeae2; color: #3d3833; width: 32px; height: 32px; border-radius: 10px; font-size: 15px; cursor: pointer; }
    .sc-care-counter { font-size: 12.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: #eef5ef; color: #2a6a43; }
    .sc-care-counter.is-done { background: #f3eee6; color: #776d62; }
    .sc-care-notice { margin: 0 0 12px; padding: 10px 12px; border-radius: 10px; background: #f6f1e8; font-size: 13px; color: #5b5248; line-height: 1.45; font-weight: 700; }
    .sc-care-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
    .sc-care-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px 6px; border-radius: 14px; border: 1px solid #e7dfd2; background: #faf6ef; color: #262320; cursor: pointer; min-height: 92px; }
    .sc-care-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .sc-care-btn.is-pet { border-color: #e6c9a8; background: #fff7ec; }
    .sc-care-btn-icon { font-size: 22px; }
    .sc-care-btn-name { font-size: 13.5px; font-weight: 700; word-break: keep-all; line-height: 1.2; }
    .sc-care-btn[data-care-id="nap"] .sc-care-btn-name { font-size: 10.5px; }
    .sc-care-btn-sub { font-size: 10.5px; color: #786e63; text-align: center; line-height: 1.3; }
    .sc-care-toast { margin-top: 10px; min-height: 18px; font-size: 12.5px; font-weight: 700; color: #b14a3a; text-align: center; }
    .sc-care-foot { margin-top: 12px; display: flex; }
    .sc-care-foot .btn { flex: 1; }
  `;
  document.head.appendChild(style);
}

/**
 * 돌봄 6종 시트 열기
 * @param {object} options
 * @param {object} options.weeklyCareState - { functionalCount, petStatCount }
 * @param {object} [options.inventory] - { dryFood, churu }
 * @param {(actionId: string) => object} [options.onAction] - 실제 돌봄 실행 후 결과(또는 새 weeklyCareState)를 돌려준다
 * @param {() => void} [options.onClose]
 */
export function openCareSheet(options = {}) {
  ensureStyles();
  const { onAction, onClose, container = document.body } = options;

  const backdrop = document.createElement('div');
  backdrop.className = 'sc-care-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const sheet = document.createElement('div');
  sheet.className = 'sc-care-sheet';

  const header = document.createElement('div');
  header.className = 'sc-care-header';

  const title = document.createElement('h2');
  title.className = 'sc-care-title';
  title.textContent = '돌봄';

  const counter = document.createElement('span');
  counter.className = 'sc-care-counter';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'sc-care-close';
  closeBtn.textContent = '✕';
  closeBtn.setAttribute('aria-label', '돌봄 닫기');

  const counterWrap = document.createElement('div');
  counterWrap.style.cssText = 'display:flex;align-items:center;gap:8px;';
  counterWrap.append(counter, closeBtn);
  header.append(title, counterWrap);

  const notice = document.createElement('p');
  notice.className = 'sc-care-notice';
  notice.hidden = true;

  const grid = document.createElement('div');
  grid.className = 'sc-care-grid';

  const toast = document.createElement('div');
  toast.className = 'sc-care-toast';

  const foot = document.createElement('div');
  foot.className = 'sc-care-foot';
  const doneBtn = document.createElement('button');
  doneBtn.type = 'button';
  doneBtn.className = 'btn ghost';
  doneBtn.textContent = '닫기';
  foot.appendChild(doneBtn);

  sheet.append(header, notice, grid, toast, foot);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);

  const continuousMode = options.continuousMode !== false;
  const autoCloseDelay = Number.isFinite(options.autoCloseDelay) ? options.autoCloseDelay : 750;
  let autoCloseTimer = null;
  let closed = false;
  let sheetState = getCareSheetState(options.weeklyCareState || {}, options.inventory || null);

  function close() {
    if (closed) return;
    closed = true;
    clearTimeout(autoCloseTimer);
    document.removeEventListener('keydown', onKeydown);
    backdrop.remove();
    if (typeof onClose === 'function') onClose();
  }

  function render() {
    const st = sheetState;
    counter.textContent = `이번 주 남은 돌봄 ${st.functionalRemaining}/${st.functionalLimit}회`;
    counter.className = `sc-care-counter${st.functionalExhausted ? ' is-done' : ''}`;
    notice.hidden = !st.functionalExhausted;
    notice.textContent = st.functionalExhausted ? st.exhaustedMessage || '' : '';
    grid.innerHTML = '';
    for (const action of CARE_ACTIONS) {
      const item = st.actions[action.id] || { disabled: false, subLabel: '' };
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sc-care-btn${action.type === 'pet' ? ' is-pet' : ''}`;
      btn.dataset.careId = action.id;
      btn.dataset.careType = action.type;
      btn.disabled = !!item.disabled;
      if (item.disabled) btn.title = st.exhaustedMessage || '';
      const icon = document.createElement('span');
      icon.className = 'sc-care-btn-icon';
      icon.textContent = action.icon;
      const name = document.createElement('span');
      name.className = 'sc-care-btn-name';
      name.textContent = action.label;
      const sub = document.createElement('span');
      sub.className = 'sc-care-btn-sub';
      sub.textContent = item.subLabel;
      btn.append(icon, name, sub);
      btn.addEventListener('click', () => {
        if (btn.disabled || closed) return;
        const res = typeof onAction === 'function' ? onAction(action.id) : null;
        if (res && res.weeklyState) {
          sheetState = getCareSheetState(res.weeklyState, res.inventory || null);
        }
        if (res && res.ok === false) {
          toast.textContent = res.message || (res.reason === 'WEEKLY_CARE_LIMIT' ? st.exhaustedMessage : '지금은 할 수 없어요.');
        } else if (res && res.reactionOnly) {
          toast.textContent = res.message || '기분 좋게 꼬리를 흔들어요.';
          toast.style.color = '#5b5248';
        } else if (res && res.message) {
          toast.textContent = res.message;
          toast.style.color = '#2a6a43';
        } else {
          toast.textContent = '';
        }
        render();
        // v2.5 — 기능성 돌봄 3회를 다 쓰면 안내를 보여 준 뒤 시트가 스스로 닫혀(닫기 터치 0)
        const decision = resolveCareSheetAfterAction({
          actionType: action.type,
          functionalRemaining: sheetState.functionalRemaining,
          continuousMode,
        });
        if (decision.autoClose && res && res.ok !== false) {
          clearTimeout(autoCloseTimer);
          autoCloseTimer = setTimeout(() => {
            if (!closed && backdrop.isConnected) close();
          }, autoCloseDelay);
        }
      });
      grid.appendChild(btn);
    }
  }

  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };
  closeBtn.addEventListener('click', close);
  doneBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', onKeydown);

  render();
  return { close, update: (wc, inv) => { sheetState = getCareSheetState(wc || {}, inv || null); render(); } };
}

export default openCareSheet;
