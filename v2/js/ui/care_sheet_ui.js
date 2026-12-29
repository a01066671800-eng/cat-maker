// v2.4 P0-1 — 돌봄 6종 바텀시트 (알밤2호(@albam2ho9)님 비서 모듈을 v2 상태·스타일에 맞춰 적용)
//  · 메인 화면의 '돌봄' 버튼 1개를 누르면 열린다.
//  · v2.6 P0 — '원터치 연속 돌봄(3회)' 1탭으로 남은 기능성 돌봄을 한 번에 적용하고 시트가 스스로 닫힌다(닫기 터치 0).
//  · v2.6 P0 — 사료·간식이 0개여도 시트 안에서 엽전으로 즉시 구매(사료 4엽전 · 츄르 12엽전).
//               엽전이 모자랄 때만 시트 내부에 보상형 광고(+25엽전, 준비 중)를 조건부 노출한다 (메인 버튼 추가 없음).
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
    .sc-care-oneshot { width: 100%; margin: 0 0 10px; padding: 12px 12px; border: 0; border-radius: 14px; background: linear-gradient(180deg, #d98e55, #c0713f); color: #fff8ef; font-size: 14px; font-weight: 800; font-family: inherit; cursor: pointer; box-shadow: 0 4px 12px rgba(160, 86, 38, 0.28); display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .sc-care-oneshot:disabled { opacity: 0.45; cursor: not-allowed; }
    .sc-care-oneshot-sub { font-size: 10.5px; font-weight: 600; opacity: 0.92; }
    .sc-care-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
    .sc-care-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px 6px; border-radius: 14px; border: 1px solid #e7dfd2; background: #faf6ef; color: #262320; cursor: pointer; min-height: 92px; }
    .sc-care-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .sc-care-btn.is-pet { border-color: #e6c9a8; background: #fff7ec; }
    .sc-care-btn-icon { font-size: 22px; }
    .sc-care-btn-name { font-size: 13.5px; font-weight: 700; word-break: keep-all; line-height: 1.2; }
    .sc-care-btn[data-care-id="nap"] .sc-care-btn-name { font-size: 10.5px; }
    .sc-care-btn-sub { font-size: 10.5px; color: #786e63; text-align: center; line-height: 1.3; }
    .sc-care-supply { margin-top: 10px; padding: 10px; border-radius: 12px; background: #f7f2e8; border: 1px solid #e9dfce; }
    .sc-care-supply-title { font-size: 11px; font-weight: 800; color: #6d5a47; margin-bottom: 6px; display: flex; justify-content: space-between; }
    .sc-care-supply-row { display: flex; gap: 6px; }
    .sc-care-supply-btn { flex: 1; border: 1px solid #e0cba8; border-radius: 10px; background: #fffdf8; color: #4a3726; font-size: 11.5px; font-weight: 800; padding: 8px 4px; font-family: inherit; cursor: pointer; }
    .sc-care-supply-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .sc-care-supply-note { margin-top: 6px; font-size: 10.5px; color: #7a6a58; line-height: 1.35; }
    .sc-care-ad-btn { width: 100%; margin-top: 6px; border: 1px dashed #d8b98a; border-radius: 10px; background: #fff6e6; color: #7a5a2c; font-size: 11.5px; font-weight: 700; padding: 8px; font-family: inherit; cursor: pointer; }
    .sc-care-ad-btn[disabled] { opacity: 0.7; cursor: not-allowed; }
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
 * @param {(actionId: string) => object} [options.onAction]
 * @param {() => void} [options.onClose]
 * @param {() => object} [options.getSupply] - v2.6 사료·간식 공급 현황(엽전·재고·가격·광고 노출 여부)
 * @param {(itemId: string) => object} [options.onBuySupply] - 시트 안 엽전 즉시 구매(사료 dryFood · 츄르 churu)
 * @param {() => void} [options.onClickAd] - 엽전 부족 시 시트 내부 보상형 광고 버튼
 * @param {() => void} [options.onOneTouchChain] - v2.6 원터치 연속 돌봄(최대 3회) — 실행 후 시트 자동 닫힘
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

  // v2.6 P0 — 원터치 연속 돌봄(1탭으로 남은 기능성 돌봄을 한 번에 + 자동 닫힘)
  const oneshotBtn = document.createElement('button');
  oneshotBtn.type = 'button';
  oneshotBtn.className = 'sc-care-oneshot';
  oneshotBtn.dataset.careOneshot = '1';

  const grid = document.createElement('div');
  grid.className = 'sc-care-grid';

  // v2.6 P0 — 시트 내부 사료·간식 즉시 구매 + (엽전 부족 시에만) 보상형 광고 자리
  const supplyBox = document.createElement('div');
  supplyBox.className = 'sc-care-supply';
  supplyBox.dataset.careSupply = '1';
  const supplyTitle = document.createElement('div');
  supplyTitle.className = 'sc-care-supply-title';
  const supplyRow = document.createElement('div');
  supplyRow.className = 'sc-care-supply-row';
  const buyFeedBtn = document.createElement('button');
  buyFeedBtn.type = 'button';
  buyFeedBtn.className = 'sc-care-supply-btn sc-care-buy-feed';
  buyFeedBtn.dataset.buySupply = 'dryFood';
  const buyChuruBtn = document.createElement('button');
  buyChuruBtn.type = 'button';
  buyChuruBtn.className = 'sc-care-supply-btn sc-care-buy-churu';
  buyChuruBtn.dataset.buySupply = 'churu';
  supplyRow.append(buyFeedBtn, buyChuruBtn);
  const supplyNote = document.createElement('div');
  supplyNote.className = 'sc-care-supply-note';
  const adBtn = document.createElement('button');
  adBtn.type = 'button';
  adBtn.className = 'sc-care-ad-btn';
  adBtn.dataset.careAd = '1';
  adBtn.hidden = true;
  supplyBox.append(supplyTitle, supplyRow, supplyNote, adBtn);

  const toast = document.createElement('div');
  toast.className = 'sc-care-toast';

  const foot = document.createElement('div');
  foot.className = 'sc-care-foot';
  const doneBtn = document.createElement('button');
  doneBtn.type = 'button';
  doneBtn.className = 'btn ghost';
  doneBtn.textContent = '닫기';
  foot.appendChild(doneBtn);

  sheet.append(header, notice, oneshotBtn, grid, supplyBox, toast, foot);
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

  function renderSupply() {
    if (typeof options.getSupply !== 'function') {
      supplyBox.hidden = true;
      return;
    }
    supplyBox.hidden = false;
    const sup = options.getSupply() || {};
    const dryPrice = Number(sup.dryPrice ?? 4);
    const churuPrice = Number(sup.churuPrice ?? 12);
    supplyTitle.innerHTML = '';
    const l = document.createElement('span');
    l.textContent = `🍚 사료 ${sup.dryStock ?? 0}개 · 🍥 츄르 ${sup.churuStock ?? 0}개 · 🪙 ${sup.coins ?? 0}`;
    supplyTitle.appendChild(l);

    const canFood = (sup.coins ?? 0) >= dryPrice;
    const canSnack = (sup.coins ?? 0) >= churuPrice;
    buyFeedBtn.textContent = `🍚 사료 1개 구매 · ${dryPrice}🪙`;
    buyChuruBtn.textContent = `🍥 츄르 1개 구매 · ${churuPrice}🪙`;
    buyFeedBtn.disabled = !canFood;
    buyChuruBtn.disabled = !canSnack;
    buyFeedBtn.title = canFood ? '엽전으로 사료를 바로 사서 재고에 넣어요.' : '엽전이 모자라요.';
    buyChuruBtn.title = canSnack ? '엽전으로 츄르를 바로 사서 재고에 넣어요.' : '엽전이 모자라요.';

    if ((sup.dryStock ?? 0) <= 0) {
      supplyNote.textContent = canFood
        ? '사료가 떨어졌어요 — 엽전으로 바로 살 수 있어요. 밥을 누르면 0개일 때 자동으로 사서 급여합니다.'
        : '사료가 떨어졌어요. 엽전이 모자라면 아래에서 보상형 광고를 볼 수 있어요(광고는 앱 패키징 단계에서 열려요).';
    } else if ((sup.dryStock ?? 0) <= 1 && canFood && canSnack) {
      supplyNote.textContent = '사료가 얼마 남지 않았어요. 미리 한두 개 사 두면 좋아요.';
    } else if (!canFood || !canSnack) {
      supplyNote.textContent = canFood
        ? '엽전이 모자라 간식을 바로 살 수 없어요 — 아래 보상형 광고로 엽전을 더 받을 수 있어요(광고는 앱 패키징 단계에서 열려요).'
        : '엽전이 모자라요 — 아래 보상형 광고로 엽전을 더 받을 수 있어요(광고는 앱 패키징 단계에서 열려요).';
    } else {
      supplyNote.textContent = '';
    }
    supplyNote.hidden = !supplyNote.textContent;

    // v2.6 P0 — 엽전이 모자랄 때만(시트 내부에서만) 보상형 광고(+25엽전) 조건부 노출
    // v4.11.1 — 사료·간식 중 살 수 없는 게 있으면 진입점 노출 · 남은 횟수 n/3 표시 · 누르면 정직한 안내
    const showAd = sup.showRewardedAdInSheet != null ? !!sup.showRewardedAdInSheet : (!canFood || !canSnack);
    adBtn.hidden = !showAd;
    const adRemaining = Math.max(0, Number(sup.adRemaining ?? 3) || 0);
    const adLimit = Number(sup.adLimit ?? 3) || 3;
    const adUsed = Number(sup.adUsed ?? Math.max(0, adLimit - adRemaining)) || 0;
    const adCoins = Number(sup.rewardedAdCoins ?? 25) || 25;
    adBtn.dataset.adRemaining = String(adRemaining);
    adBtn.dataset.adLimit = String(adLimit);
    adBtn.dataset.adReady = sup.adReady ? '1' : '0';
    adBtn.setAttribute('aria-disabled', adRemaining <= 0 ? 'true' : 'false'); // SDK 연동 전에는 정직하게 '준비 중' (가짜 지급 0) — 누르면 안내
    adBtn.textContent = adRemaining <= 0
      ? `📺 보상형 광고 — 이번 주 ${adUsed}/${adLimit}회 모두 사용`
      : `📺 보상형 광고 +${adCoins}엽전 · 남은 ${adRemaining}/${adLimit}회${sup.adReady ? '' : ' (곧 열려요)'}`;
    adBtn.onclick = () => {
      let res = null;
      if (typeof options.onClickAd === 'function') res = options.onClickAd();
      else if (window.__V2__ && window.__V2__.shell) res = window.__V2__.shell.openCoinAd();
      // v4.11.1 — 돌봄 시트(z-index 9400) 위에서는 전역 토스트가 가려지므로 시트 자체 토스트로 정직한 안내를 보여 준다
      const msg = res && res.message
        ? res.message
        : (adRemaining <= 0
          ? `📺 이번 주 보상형 광고 ${adUsed}/${adLimit}회 모두 사용 — 다음 주에 다시 열려요`
          : `📺 광고는 아직 연동 전이에요 · 남은 ${adRemaining}/${adLimit}회 · 지금은 엽전 지급·횟수 차감 없음`);
      toast.textContent = msg;
      toast.style.color = '#7a5a2c';
    };
  }

  function onSupplyBuy(itemId) {
    if (typeof options.onBuySupply !== 'function') return;
    const res = options.onBuySupply(itemId);
    if (res && res.ok) {
      toast.textContent = res.message || '구매 완료!';
      toast.style.color = '#2a6a43';
    } else {
      toast.textContent = (res && (res.message || '엽전이 모자라요.')) || '엽전이 모자라요.';
      toast.style.color = '#b14a3a';
    }
    renderSupply();
    render();
  }

  function render() {
    const st = sheetState;
    counter.textContent = `이번 주 남은 돌봄 ${st.functionalRemaining}/${st.functionalLimit}회`;
    counter.className = `sc-care-counter${st.functionalExhausted ? ' is-done' : ''}`;
    notice.hidden = !st.functionalExhausted;
    notice.textContent = st.functionalExhausted ? st.exhaustedMessage || '' : '';

    // 원터치 연속 돌봄 — 남은 기능성 돌봄을 1탭으로 전부 적용하고 자동으로 닫힌다
    oneshotBtn.hidden = typeof options.onOneTouchChain !== 'function';
    const rem = Number(st.functionalRemaining || 0);
    oneshotBtn.disabled = rem <= 0;
    oneshotBtn.innerHTML = '';
    const osMain = document.createElement('span');
    osMain.textContent = rem > 0 ? `✨ 원터치 연속 돌봄 (남은 ${rem}회 한 번에)` : '✨ 원터치 연속 돌봄 — 이번 주 완료';
    const osSub = document.createElement('span');
    osSub.className = 'sc-care-oneshot-sub';
    osSub.textContent = rem > 0 ? '사료·빗질·간식을 한 번에 챙기고 시트가 자동으로 닫혀요 (터치 1회)' : '다음 주에 다시 만나요';
    oneshotBtn.append(osMain, osSub);
    oneshotBtn.onclick = () => {
      if (oneshotBtn.disabled || closed) return;
      if (typeof options.onOneTouchChain === 'function') options.onOneTouchChain();
    };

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
          toast.style.color = '#b14a3a';
          if (res.reason === 'need_coins_for_food' || res.showRewardedAdInSheet) renderSupply();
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
        if (typeof options.getSupply === 'function') renderSupply();
        // v2.5 — 기능성 돌봄 3회를 다 쓰면 안내를 보여 준 뒤 시트가 스스로 닫혀(닫기 터치 0)
        const decision = resolveCareSheetAfterAction({
          actionType: action.type,
          functionalRemaining: sheetState.functionalRemaining,
          continuousMode,
        });
        // v3.0 — 0.75초 강제 자동 닫힘 폐기: 시트는 플레이어가 닫거나 원터치 연속 돌봄 버튼으로 직접 닫는다
        if (false && decision.autoClose && res && res.ok !== false) {
          clearTimeout(autoCloseTimer);
          autoCloseTimer = setTimeout(() => {
            if (!closed && backdrop.isConnected) close();
          }, autoCloseDelay);
        }
      });
      grid.appendChild(btn);
    }
    renderSupply();
  }

  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };
  closeBtn.addEventListener('click', close);
  doneBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  buyFeedBtn.addEventListener('click', () => { if (!buyFeedBtn.disabled) onSupplyBuy('dryFood'); });
  buyChuruBtn.addEventListener('click', () => { if (!buyChuruBtn.disabled) onSupplyBuy('churu'); });
  document.addEventListener('keydown', onKeydown);

  render();
  return {
    close,
    update: (wc, inv) => {
      sheetState = getCareSheetState(wc || {}, inv || null);
      render();
    },
  };
}

export default openCareSheet;
