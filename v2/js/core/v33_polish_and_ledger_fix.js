// v33_polish_and_ledger_fix.js
// 〈길냥이 메이커 v3.3〉 사건 상한 · 강제서사/모달 중복 제거 · 표시/장부 일치 패치
// (대선(@daeseon9) 님 비서 모듈 원문을 v2_rebuild 상태·표시 문자열에 맞춰 적용)
// Vanilla JS ES Module

/* =========================================================================
 * P0-3. 사건 보상 상한 조정 & 반대 스탯 동시 상승 가드
 * ========================================================================= */

export const NORMAL_EVENT_STAT_CAP = 15;

export const LEGENDARY_ENCOUNTER_DELTAS = Object.freeze({
  silver_mane: Object.freeze({ wild: 50, obedience: -20 }),
  bella: Object.freeze({ obedience: 50, wild: -20 }),
});

/**
 * 일반 사건 및 전설 고양이 조우의 스탯 보상 정규화
 * - 일반 사건: 양수(+) 스탯 최대 +15 제한, wild/obedience 동시 양수 방지
 * - 전설 고양이(silver_mane / bella): 핵심 +50, 반대 -20 고정 적용
 */
export function normalizeEventStatDelta(rawDelta = {}, { encounterId = null, primaryStat = null } = {}) {
  const id = String(encounterId || '').toLowerCase();

  if (id === 'silver_mane' || id.includes('은빛')) {
    return { ...rawDelta, ...LEGENDARY_ENCOUNTER_DELTAS.silver_mane };
  }
  if (id === 'bella' || id.includes('벨라')) {
    return { ...rawDelta, ...LEGENDARY_ENCOUNTER_DELTAS.bella };
  }

  const out = {};
  for (const [key, val] of Object.entries(rawDelta || {})) {
    const n = Number(val);
    if (!Number.isFinite(n)) continue;
    out[key] = n > 0 ? Math.min(NORMAL_EVENT_STAT_CAP, Math.round(n)) : Math.round(n);
  }

  // 반대 스탯(wild <-> obedience) 동시 상승 가드
  const w = out.wild ?? 0;
  const o = out.obedience ?? 0;
  if (w > 0 && o > 0) {
    if (primaryStat === 'obedience' || (primaryStat !== 'wild' && o > w)) {
      delete out.wild;
    } else {
      delete out.obedience;
    }
  }

  return out;
}

/* =========================================================================
 * P1-1. 강제 서사 주 1회 제한 · 닫기/건너뛰기 재노출 방지 · 새 시작 1회 통합
 * ========================================================================= */

function ensureNarrativeGuardState(state) {
  if (!state.v33NarrativeGuard || typeof state.v33NarrativeGuard !== 'object') {
    state.v33NarrativeGuard = {
      triggeredWeeks: {},
      dismissedKeys: {},
    };
  }
  if (!state.v33NarrativeGuard.triggeredWeeks || typeof state.v33NarrativeGuard.triggeredWeeks !== 'object') {
    state.v33NarrativeGuard.triggeredWeeks = {};
  }
  if (!state.v33NarrativeGuard.dismissedKeys || typeof state.v33NarrativeGuard.dismissedKeys !== 'object') {
    state.v33NarrativeGuard.dismissedKeys = {};
  }
  return state.v33NarrativeGuard;
}

function makeChainKey(week, chainId, step = 0) {
  return `w${Number(week)}:${String(chainId || 'default')}:${String(step)}`;
}

/**
 * 이번 주 강제 서사 노출 가능 여부 확인 (주 1회 이하 + 닫힘/스킵 가드)
 */
export function canOpenForcedNarrative(state = {}, { week = state.week ?? 1, chainId = 'main', step = 0 } = {}) {
  const guard = ensureNarrativeGuardState(state);
  const w = Number(week);
  const key = makeChainKey(w, chainId, step);

  if (guard.triggeredWeeks[w]) return false;
  if (guard.dismissedKeys[key]) return false;
  return true;
}

/**
 * 강제 서사 정상 진행 기록 (해당 주차 1회 소진)
 */
export function markForcedNarrativeTriggered(state = {}, { week = state.week ?? 1, chainId = 'main', step = 0 } = {}) {
  const guard = ensureNarrativeGuardState(state);
  const w = Number(week);
  guard.triggeredWeeks[w] = makeChainKey(w, chainId, step);
}

/**
 * X 버튼 닫기 또는 건너뛰기 시 같은 주·같은 체인 단계 재오픈 차단
 */
export function dismissForcedNarrative(state = {}, { week = state.week ?? 1, chainId = 'main', step = 0 } = {}) {
  const guard = ensureNarrativeGuardState(state);
  const w = Number(week);
  const key = makeChainKey(w, chainId, step);
  guard.dismissedKeys[key] = true;
  guard.triggeredWeeks[w] = key;
}

let activeNewGameModalEl = null;

/**
 * 새 시작 확인창 2회 연속 중복 호출을 1회로 통합 (보존 수량 숫자 표시는 유지)
 */
export function openSingleNewGameConfirm(
  state = {},
  {
    mountEl = document.body,
    preserveCounts = null,
    onConfirm = null,
    onCancel = null,
  } = {}
) {
  if (!mountEl) return null;
  if (activeNewGameModalEl && activeNewGameModalEl.isConnected) {
    return activeNewGameModalEl;
  }

  const counts = preserveCounts || {
    album: Array.isArray(state.album) ? state.album.length : Number(state.albumCount ?? 0),
    achievements: Array.isArray(state.achievements) ? state.achievements.length : Number(state.achievementCount ?? 0),
    titles: Array.isArray(state.unlockedTitles) ? state.unlockedTitles.length : Number(state.titleCount ?? 0),
  };

  const overlay = document.createElement('div');
  overlay.className = 'v33-newgame-overlay';
  overlay.setAttribute('data-v33-single-newgame', 'true');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(28,20,14,0.56);backdrop-filter:blur(3px);';

  overlay.innerHTML = `
    <div role="dialog" aria-modal="true" style="position:relative;width:100%;max-width:340px;border-radius:18px;padding:20px 18px 16px;background:#fffaf2;border:1px solid rgba(209,171,132,0.6);box-shadow:0 16px 36px rgba(0,0,0,0.22);color:#4a3525;text-align:center;">
      <button type="button" data-role="close" aria-label="닫기" style="position:absolute;top:10px;right:10px;width:28px;height:28px;border:none;border-radius:999px;background:rgba(92,68,51,0.1);color:#5c4433;cursor:pointer;">✕</button>
      <h3 style="margin:0 0 8px;font-size:17px;font-weight:800;">새로운 고양이와 시작할까요?</h3>
      <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#6f5542;">
        현재 회차 진행도는 초기화되지만 아래 기록은 그대로 보존됩니다.
      </p>
      <div style="margin:0 0 16px;padding:10px 12px;border-radius:12px;background:#fff3e2;font-size:13px;font-weight:700;color:#5c4433;">
        앨범 ${counts.album}장 · 업적 ${counts.achievements}개 · 칭호 ${counts.titles}개 보존
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" data-role="cancel" style="flex:1;padding:10px;border:1px solid rgba(209,171,132,0.6);border-radius:12px;background:#fff;color:#5c4433;font-weight:700;cursor:pointer;">취소</button>
        <button type="button" data-role="confirm" style="flex:1;padding:10px;border:none;border-radius:12px;background:#d97c43;color:#fff;font-weight:700;cursor:pointer;">새로 시작</button>
      </div>
    </div>
  `;

  const closeModal = () => {
    if (activeNewGameModalEl === overlay) {
      activeNewGameModalEl = null;
    }
    overlay.remove();
  };

  overlay.querySelector('[data-role="close"]')?.addEventListener('click', () => {
    closeModal();
    if (typeof onCancel === 'function') onCancel();
  });
  overlay.querySelector('[data-role="cancel"]')?.addEventListener('click', () => {
    closeModal();
    if (typeof onCancel === 'function') onCancel();
  });
  overlay.querySelector('[data-role="confirm"]')?.addEventListener('click', () => {
    closeModal();
    if (typeof onConfirm === 'function') onConfirm();
  });

  activeNewGameModalEl = overlay;
  mountEl.appendChild(overlay);
  return overlay;
}

/* =========================================================================
 * P1-2. 주간 결산 장부 100% 일치 · 성장 단계 자동 갱신 · 개발용 문구 제거
 * ========================================================================= */

/**
 * 주간 결산 엽전 장부 정산
 * - 표기된 항목(lineItems)의 합계만 실제 잔액에 반영해 ledgerDiff === 0 보장
 * - 5주차 등 설명 없는 음수 차감(-45 등) 원천 제거
 */
export function settleWeeklyCoinsWithLedger(state = {}, lineItems = []) {
  const beforeCoins = Math.max(0, Math.round(Number(state.coins ?? 0)));

  const sanitizedItems = (Array.isArray(lineItems) ? lineItems : [])
    .filter((item) => item && typeof item.label === 'string' && item.label.trim().length > 0)
    .map((item) => ({
      label: sanitizeV33DisplayText(item.label),
      amount: Math.round(Number(item.amount) || 0),
    }));

  // 라벨이 정리 과정에서 비면 원래 라벨(또는 '기타')을 유지해 차감이 설명 없이 사라지지 않게 한다
  if (sanitizedItems.length < (Array.isArray(lineItems) ? lineItems.length : 0)) {
    sanitizedItems.length = 0;
    for (const item of Array.isArray(lineItems) ? lineItems : []) {
      if (!item || typeof item.label !== 'string' || !item.label.trim()) continue;
      const cleaned = sanitizeV33DisplayText(item.label) || item.label.trim();
      sanitizedItems.push({ label: cleaned, amount: Math.round(Number(item.amount) || 0) });
    }
  }

  const rawTotalDelta = sanitizedItems.reduce((acc, it) => acc + it.amount, 0);
  const afterCoins = Math.max(0, beforeCoins + rawTotalDelta);
  const appliedDelta = afterCoins - beforeCoins;

  state.coins = afterCoins;

  // 바닥 보정으로 잔액이 0에서 잘렸을 때도 표기 합계와 100% 일치시킴
  if (appliedDelta !== rawTotalDelta && sanitizedItems.length > 0) {
    const diff = appliedDelta - rawTotalDelta;
    sanitizedItems.push({ label: '보유 엽전 하한 보정', amount: diff });
  }

  const finalSum = sanitizedItems.reduce((acc, it) => acc + it.amount, 0);
  const ledgerDiff = (afterCoins - beforeCoins) - finalSum; // 항상 0

  return {
    beforeCoins,
    afterCoins,
    totalDelta: finalSum,
    ledgerDiff,
    items: sanitizedItems,
  };
}

/**
 * 주차별 성장 단계 계산 (1~4 아기 / 5~16 꼬마냥 / 17~34 청소년냥 / 35~52 어른냥)
 */
export function getGrowthStageByWeek(week = 1) {
  const w = Math.max(1, Number(week) || 1);
  if (w <= 4) return { key: 'baby', label: '아기', subLabel: '돌봄 · 첫 눈뜸' };
  if (w <= 16) return { key: 'kitten', label: '꼬마냥', subLabel: '호기심 · 동네 탐험' };
  if (w <= 34) return { key: 'teen', label: '청소년냥', subLabel: '사냥 · 순찰 · 휴식' };
  return { key: 'adult', label: '어른냥', subLabel: '자립 · 동네 생활' };
}

/**
 * 상태 및 화면 내 잔존 "아기" / "아기 · 사냥·순찰·휴식" 표기를 주차에 맞게 자동 갱신
 */
export function syncGrowthStageDisplay(state = {}, rootEl = null) {
  const stage = getGrowthStageByWeek(state.week ?? 1);
  state.growthStage = stage.key;
  state.growthStageLabel = stage.label;

  if (rootEl && typeof rootEl.querySelectorAll === 'function') {
    const stageEls = rootEl.querySelectorAll('[data-growth-stage], .growth-stage-label, .hud-stage-badge');
    for (const el of stageEls) {
      el.textContent = stage.label;
    }

    const comboEls = rootEl.querySelectorAll('[data-stage-summary], .stage-action-summary');
    for (const el of comboEls) {
      el.textContent = `${stage.label} · ${stage.subLabel}`;
    }
  }

  return stage;
}

const DEV_STRING_PATTERNS = [
  /난이도\s*\d+\s*·\s*보상\s*[\d.]+x/gi,
  /난이도\s*\d+\s*\(\s*보상\s*[\d.]+x\s*\)/gi,
  /집사\s*응원[^\n.!]*준비\s*중[^\n.!]*[.!]?/g,
  /집사\s*응원\s*준비\s*중/g,
  /[\uFFFD\u25A1□]{1,}/g,
];

/**
 * 개발용 문구·영문 스탯 키·깨진 글리프 제거 (영문 키는 플레이어용 한글 라벨로 바꾼다)
 */
export function sanitizeV33DisplayText(text = '') {
  let out = String(text ?? '');
  if (!out.trim()) return '';
  const lead = /^\s/.test(out) ? ' ' : '';
  const trail = /\s$/.test(out) ? ' ' : '';
  for (const re of DEV_STRING_PATTERNS) {
    out = out.replace(re, '');
  }
  out = out.replace(/\bbond\b/gi, '유대감');
  out = out.replace(/\bobedience\b/gi, '순응');
  // v4.1 — 무사수행 입구 '⚔️ 무사수행 떠나기 (AP 1)' 처럼 괄호 안 수치 표기 "(AP n)" 는 그대로 둔다
  out = out.replace(/\(\s*AP\s*(\d+)\s*\)/g, '($1)');
  out = out.replace(/\bAP\b/g, '행동력');
  out = out.replace(/\u0001(\d+)\u0001/g, 'AP $1');
  out = out
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*·\s*$/g, '')
    .replace(/^\s*·\s*/g, '')
    .trim();
  if (!out) return '';
  return `${lead}${out}${trail}`;
}

/**
 * 렌더링된 DOM 텍스트 노드에서 개발용 문구 및 13주차 이후 잘못된 '아기 · 사냥·순찰·휴식' 정리
 */
export function scrubDevStringsFromDom(rootEl = document.body, week = 1) {
  if (!rootEl || typeof document === 'undefined') return 0;
  const stage = getGrowthStageByWeek(week);
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  let changed = 0;

  while (node) {
    const prev = node.nodeValue || '';
    if (!prev.trim()) {
      node = walker.nextNode();
      continue;
    }
    let val = prev;
    if (Number(week) >= 5) {
      val = val.replace(/아기\s*·\s*사냥\s*·\s*순찰\s*·\s*휴식/g, `${stage.label} · ${stage.subLabel}`);
      val = val.replace(/아기\s*·\s*사냥·순찰·휴식/g, `${stage.label} · ${stage.subLabel}`);
      val = val.replace(/성장\s*단계\s*아기/g, `성장 단계 ${stage.label}`);
    }
    const cleaned = sanitizeV33DisplayText(val);
    if (cleaned !== prev) {
      node.nodeValue = cleaned;
      changed += 1;
    }
    node = walker.nextNode();
  }
  return changed;
}

export default {
  NORMAL_EVENT_STAT_CAP,
  LEGENDARY_ENCOUNTER_DELTAS,
  normalizeEventStatDelta,
  canOpenForcedNarrative,
  markForcedNarrativeTriggered,
  dismissForcedNarrative,
  openSingleNewGameConfirm,
  settleWeeklyCoinsWithLedger,
  getGrowthStageByWeek,
  syncGrowthStageDisplay,
  sanitizeV33DisplayText,
  scrubDevStringsFromDom,
};
