// 〈길냥이 메이커 2.0〉 v2.6 P0 — 주간 8터치 이하 흐름(이번 주 마감 · 원터치 연속 돌봄) & 시트/HUD 0ms 동기화
// (알밤2호(@albam2ho9) 님 비서 모듈 원문을 v2_rebuild 상태·DOM 구조에 맞춰 적용)
//
//  · AP 잔여 여부와 무관한 '이번 주 마감' 버튼 (메인 버튼 7개 이하 유지)
//  · 돌봄 시트 '원터치 연속 돌봄(3회)' 1탭으로 남은 기능성 돌봄 일괄 적용 + 즉시 자동 닫힘(닫기 터치 0)
//  · 주 마감/정산 진입 시 열려 있는 돌봄 시트·상점 등 모든 오버레이 시트 일괄 자동 닫기
//  · 정산 합계와 메인 HUD 잔액 0ms 즉시 동기화 (정산 266 vs HUD 268 같은 지연 불일치 0)

export const MAX_MAIN_BUTTONS = 7;
export const WEEKLY_TOUCH_LIMIT = 8;
export const WEEKLY_CARE_LIMIT = 3;

/** v2_rebuild 오버레이 셀렉터 (돌봄 시트 · 상점/사건(#overlay .sheet) · 메뉴 드로어 · 각종 모달) */
const OVERLAY_SELECTORS = [
  '.sc-care-backdrop',
  '.sc-drawer-overlay',
  '.rm-overlay',
  '.drm-backdrop',
  '.kd-backdrop',
  '.le-overlay',
  '.tut-layer',
  '[data-sc-overlay="true"]',
];

/** 열려 있는 돌봄 시트·상점 모달·드로어 등 모든 오버레이를 즉시 닫는다 */
export function closeAllOverlaySheets(activeControllers = [], shell = null) {
  if (Array.isArray(activeControllers)) {
    activeControllers.forEach((ctrl) => {
      try {
        if (ctrl && typeof ctrl.close === 'function') ctrl.close();
      } catch (_) {
        /* 이미 제거된 컨트롤러 무시 */
      }
    });
  }
  // 상점·사건 시트(#overlay)는 Shell.close() 로 닫아 onClose/refresh 까지 맞춘다
  if (shell && typeof shell.close === 'function' && shell.overlayOpen) {
    try {
      shell.close();
    } catch (_) {
      /* 무시 */
    }
  }
  if (typeof document !== 'undefined') {
    OVERLAY_SELECTORS.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el) => el.remove());
    });
    const overlay = document.getElementById('overlay');
    if (overlay) {
      overlay.hidden = true;
      overlay.innerHTML = '';
    }
    if (document.documentElement && document.documentElement.style) document.documentElement.style.overflow = '';
    if (document.body && document.body.style) document.body.style.overflow = '';
  }
}

/** HUD 엽전 DOM 즉시 갱신 — [data-hud-coins] · .hud-coins · .azit-coins 모두 같은 값으로 */
function paintCoinDom(nextCoins) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-hud-coins], .hud-coins, .azit-coins').forEach((node) => {
    node.dataset.coins = String(nextCoins);
    const coinSpan = node.querySelector && node.querySelector('.coin');
    if (coinSpan) {
      // 기존 구조(<span class="coin">🪙</span> 12) 유지 — 마지막 텍스트 노드만 바꾼다
      node.textContent = '';
      node.append(coinSpan, String(nextCoins));
    } else {
      node.textContent = `${nextCoins}엽전`;
    }
  });
}

/**
 * 정산 합계와 메인 HUD 잔액 0ms 즉시 동기화
 *  · setTimeout / requestAnimationFrame 지연 없이 같은 호출 스택에서 state 와 HUD DOM 을 함께 갱신
 */
export function syncCoinsImmediate(state, delta = 0, hudElementOrUpdater = null) {
  const prevCoins = Math.max(0, Number(state?.coins ?? 0));
  const nextCoins = Math.max(0, prevCoins + Number(delta ?? 0));
  if (state) state.coins = nextCoins;

  if (typeof hudElementOrUpdater === 'function') {
    hudElementOrUpdater(nextCoins, prevCoins);
  } else if (hudElementOrUpdater && 'textContent' in hudElementOrUpdater) {
    hudElementOrUpdater.textContent = `${nextCoins}엽전`;
  }
  paintCoinDom(nextCoins);

  return { prevCoins, nextCoins, delta: nextCoins - prevCoins };
}

/** 돌봄 필요도에 따라 원터치 연속 돌봄 계획을 고른다 (최대 remaining 회) */
export function buildCarePlan(state = {}, remaining = WEEKLY_CARE_LIMIT) {
  const s = state || {};
  const inv = s.inventory || {};
  const full = Number(s.needs?.full ?? 0);
  const clean = Number(s.needs?.clean ?? 0);
  const mood = Number(s.mood ?? 0);
  const stamina = Number(s.stats?.stamina ?? 0);
  const ap = Number(s.ap ?? 0);
  const coins = Number(s.coins ?? 0);
  const dryPrice = Number(s.__dryFoodPrice ?? 4);
  const churuPrice = Number(s.__churuPrice ?? 12);
  const haveDry = Number(inv.dryFood ?? 0) > 0 || coins >= dryPrice;
  const haveChuru = Number(inv.churu ?? 0) > 0 || coins >= churuPrice;

  // 부족한 정도(0~100)로 우선순위 — 급한 순서대로 채운다
  const candidates = [
    { id: 'feed', score: 100 - full, ok: haveDry && full < 96 },
    { id: 'groom', score: 100 - clean, ok: clean < 96 },
    { id: 'churu', score: 100 - mood - 6, ok: haveChuru && mood < 96 },
    { id: 'play_toy', score: 100 - mood - 12, ok: mood < 96 },
    { id: 'nap', score: stamina < 45 ? 100 - stamina : -1, ok: ap > 0 && stamina < 45 },
  ];
  const picked = candidates
    .filter((c) => c.ok && c.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((c) => c.id);
  // 후보가 모자라면 기본 순서로 빈칸을 채운다 (사료 → 빗질 → 츄르)
  const defaults = ['feed', 'groom', 'churu', 'play_toy'];
  for (const id of defaults) {
    if (picked.length >= remaining) break;
    if (picked.includes(id)) continue;
    if (id === 'feed' && !haveDry) continue;
    if (id === 'churu' && !haveChuru) continue;
    picked.push(id);
  }
  return picked.slice(0, Math.max(0, remaining));
}

/**
 * 돌봄 시트 내 '원터치 연속 돌봄(3회)' 실행
 *  · 남은 기능성 돌봄 횟수(최대 3회)를 한 번의 터치로 일괄 적용 (0 / 100 경계는 엔진 care() 가 지킨다)
 *  · 적용 즉시 시트를 닫아 닫기 터치 0
 */
export function runOneTouchChainCare({
  state,
  plan = null,
  applyCareAction,
  closeCareSheet,
  onHudSync = null,
}) {
  const s = state;
  const limit = Number(s?.weeklyCare?.functionalLimit ?? WEEKLY_CARE_LIMIT);
  const used = Number(s?.weeklyCare?.functionalCount ?? 0);
  const remaining = Math.max(0, limit - used);
  if (remaining <= 0) {
    if (typeof closeCareSheet === 'function') closeCareSheet();
    return { executed: 0, remainingAfter: 0, autoClosed: true, reason: 'already_exhausted', results: [] };
  }

  const actionsToRun = (Array.isArray(plan) && plan.length ? plan : buildCarePlan(s, remaining)).slice(0, remaining);
  const results = [];
  for (const actionId of actionsToRun) {
    const res = typeof applyCareAction === 'function' ? applyCareAction(actionId) : null;
    results.push({ actionId, res });
    // 실패(재고 부족 등)하면 같은 터치에서 한 번 더 사고 시도하지 않고 멈춘다
    if (res && res.ok === false && res.reason !== 'WEEKLY_CARE_LIMIT') break;
    if (Number(s?.weeklyCare?.functionalCount ?? 0) >= limit) break;
  }

  if (typeof onHudSync === 'function') onHudSync(s.coins);
  else syncCoinsImmediate(s, 0);

  if (typeof closeCareSheet === 'function') closeCareSheet();

  return {
    executed: results.filter((r) => r.res && r.res.ok).length,
    remainingAfter: Math.max(0, limit - Number(s?.weeklyCare?.functionalCount ?? 0)),
    autoClosed: true,
    results,
  };
}

/**
 * 낮잠 / '이번 주 마감' / 정산 진입 공용 핸들러
 *  · 남은 AP 가 있어도 차단하지 않고 즉시 주간 마감·정산 상태로 보낸다
 *  · 열려 있는 돌봄 시트·상점 모달을 모두 먼저 닫는다
 *  · 정산 합계와 메인 HUD 잔액을 0ms 로 동기화한다 (실제 정산은 Shell 의 story_flow → openSettle)
 */
export function endWeekNow({ shell, engine = null, activeControllers = [] } = {}) {
  const e = engine || (shell && shell.engine);
  const s = e ? e.state : null;
  // 1) 열린 시트/모달 전부 자동 닫기
  closeAllOverlaySheets(activeControllers, shell);

  // 2) 터치 장부에 '이번 주 마감' 1회를 남긴다
  if (e && typeof e.recordActualTouch === 'function') e.recordActualTouch('end_week', '이번 주 마감');

  // 3) 주간 정산 상태로 진입 → story_flow 가 openSettle 을 띄운다
  const skippedUnusedAp = Number(s?.ap ?? 0);
  if (s) s.fsmState = 'WEEK_SETTLE';
  if (e && typeof e.save === 'function') e.save();
  if (shell && typeof shell.refresh === 'function') shell.refresh();
  if (shell) import('../ui/story_flow.js').then((m) => m.runPending(shell));

  return { ok: true, week: Number(s?.week ?? 1), skippedUnusedAp, closedOverlays: true };
}

/** 메인 화면 '이번 주 마감' 버튼 바인딩 헬퍼 */
export function mountEndWeekButton(container, options = {}) {
  if (!container || typeof document === 'undefined') return null;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn ghost home-endweek-btn';
  btn.dataset.action = 'end-week-now';
  btn.textContent = '⏭ 이번 주 마감';
  btn.addEventListener('click', () => endWeekNow(options));
  container.appendChild(btn);
  return btn;
}

export default {
  MAX_MAIN_BUTTONS,
  WEEKLY_TOUCH_LIMIT,
  WEEKLY_CARE_LIMIT,
  closeAllOverlaySheets,
  syncCoinsImmediate,
  buildCarePlan,
  runOneTouchChainCare,
  endWeekNow,
  mountEndWeekButton,
};
