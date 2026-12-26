// v35_narrative_cleanup.js
// 〈길냥이 메이커 2.0〉 v3.5 — 강제 서사·꿈 화면 피로도 제거 & 개발용 문구 전수 제거
// (대선(@daeseon9) 님 비서 모듈 원문 v35_narrative_cleanup.js 를 v2_rebuild 상태·화면에 맞춰 적용)
//
// 1) 꿈 이벤트(dream): 자동 팝업 최소 간격 8주(DREAM_MIN_INTERVAL_WEEKS = 8)
//    · 4주 미만은 자동 팝업 대신 수첩(dreamArchive) 적재 + 읽지 않음 배지(unreadDreamIds)
// 2) 강제 서사: 핵심 마일스톤(첫 개안·성장 단계 전환 등) 외 일반 돌발 서사는 주 1회 이하
//    · X 닫기 / 1탭 건너뛰기 시 즉시 종료(dismissNarrativeV35) → 같은 주차 재노출 차단
//    · 원할 때 수첩에서 다시 보기 위해 narrativeArchive 에 보관
// 3) 개발용 문구·영문 스탯 키·깨진 글리프를 한국어 플레이 문구로 치환 + DOM 스캔·정리

/* =========================================================================
 * 1. 상태 초기화
 * ========================================================================= */

// v4.1.1 — 꿈 자동 팝업 최소 간격 4주 → 8주 (강제 서사 빈도 절반)
export const DREAM_MIN_INTERVAL_WEEKS = 8;

export const CORE_MILESTONE_IDS = new Set([
  'first_eye_open',
  'eye_open',
  'stage_kitten',
  'stage_teen',
  'stage_adult',
  'baby_graduation',
  'ending_finale',
]);


/** v4.9 — 서사·꿈 아카이브 문구의 `{WEEK}` 토큰을 실제 주차로 바로 치환 (정산 '접어 둔 이야기' 목록 미치환 수정) */
function fillWeekTokenV49(text, week) {
  if (!text) return text || '';
  return String(text).replace(/\{WEEK\}/g, String(week ?? 1));
}

export function ensureCleanupState(state = {}) {
  if (!state || typeof state !== 'object') return null;
  if (!state.v35Narrative || typeof state.v35Narrative !== 'object') {
    state.v35Narrative = {
      lastDreamPopupWeek: -99,
      dreamArchive: [],
      unreadDreamIds: [],
      triggeredWeekMap: {},
      dismissedKeyMap: {},
      narrativeArchive: [],
    };
  }
  const ns = state.v35Narrative;
  if (!Array.isArray(ns.dreamArchive)) ns.dreamArchive = [];
  if (!Array.isArray(ns.unreadDreamIds)) ns.unreadDreamIds = [];
  if (!ns.triggeredWeekMap || typeof ns.triggeredWeekMap !== 'object') ns.triggeredWeekMap = {};
  if (!ns.dismissedKeyMap || typeof ns.dismissedKeyMap !== 'object') ns.dismissedKeyMap = {};
  if (!Array.isArray(ns.narrativeArchive)) ns.narrativeArchive = [];
  if (typeof ns.lastDreamPopupWeek !== 'number') ns.lastDreamPopupWeek = -99;
  return ns;
}

/* =========================================================================
 * 2. 꿈 이벤트(dream) 4주 이상 간격 제한 & 수첩 배지 적재
 * ========================================================================= */

/** 꿈 이벤트 자동 팝업 허용 여부 (최소 4주 이상 간격) */
export function canAutoPopupDream(state = {}, week = state?.week ?? 1, { force = false } = {}) {
  if (force) return true;
  const ns = ensureCleanupState(state);
  const w = Math.max(1, Number(week) || 1);
  return w - Number(ns.lastDreamPopupWeek ?? -99) >= DREAM_MIN_INTERVAL_WEEKS;
}

/**
 * 꿈 이벤트 처리:
 * - 4주 이상 지났으면 자동 팝업 허용 & lastDreamPopupWeek 갱신
 * - 4주 미만이면 자동 팝업 생략 후 수첩 보관 + 읽지 않음 배지 추가
 */
export function handleDreamEventV35(state = {}, dreamData = {}, { week = state?.week ?? 1 } = {}) {
  const ns = ensureCleanupState(state);
  const w = Math.max(1, Number(week) || 1);
  const dreamId = String(dreamData.id || `dream_w${w}_${ns.dreamArchive.length + 1}`);

  const cleanDream = {
    ...dreamData,
    id: dreamId,
    week: w,
    title: fillWeekTokenV49(replaceDevKeywords(dreamData.title || '조용한 밤의 꿈'), w),
    body: fillWeekTokenV49(replaceDevKeywords(dreamData.body || dreamData.text || ''), w),
  };

  const exists = ns.dreamArchive.some((item) => item.id === dreamId);
  if (!exists) {
    ns.dreamArchive.unshift(cleanDream);
    if (ns.dreamArchive.length > 60) ns.dreamArchive = ns.dreamArchive.slice(0, 60);
  }

  if (canAutoPopupDream(state, w)) {
    ns.lastDreamPopupWeek = w;
    return { mode: 'popup', dream: cleanDream, badgeCount: ns.unreadDreamIds.length };
  }

  if (!ns.unreadDreamIds.includes(dreamId)) {
    ns.unreadDreamIds.push(dreamId);
  }
  return { mode: 'journal_badge', dream: cleanDream, badgeCount: ns.unreadDreamIds.length };
}

export function getDreamBadgeCount(state = {}) {
  const ns = ensureCleanupState(state);
  return ns.unreadDreamIds.length;
}

export function markDreamRead(state = {}, dreamId = null) {
  const ns = ensureCleanupState(state);
  if (!dreamId) return ns.unreadDreamIds.length;
  ns.unreadDreamIds = ns.unreadDreamIds.filter((id) => id !== dreamId);
  return ns.unreadDreamIds.length;
}

export function markAllDreamsRead(state = {}) {
  const ns = ensureCleanupState(state);
  ns.unreadDreamIds = [];
  return 0;
}

/* =========================================================================
 * 3. 강제 서사 주 1회 이하 가드 · 1탭 건너뛰기/X 즉시 종료 · 수첩 보관
 * ========================================================================= */

function makeNarrativeKey(week, narrativeId, step = 0) {
  return `w${Number(week)}:${String(narrativeId || 'event')}:${String(step)}`;
}

export function isCoreMilestoneNarrative(narrative = {}) {
  if (!narrative) return false;
  if (narrative.isMilestone === true || narrative.category === 'milestone') return true;
  const id = String(narrative.id || '').toLowerCase();
  return CORE_MILESTONE_IDS.has(id);
}

/**
 * 강제 서사 노출 가능 여부 확인
 * - 핵심 마일스톤(첫 개안·성장 단계 전환 등)은 주간 제한 예외 허용
 * - 일반 돌발 서사는 주 1회 이하 + 닫힘/건너뛰기 시 같은 주·단계 재노출 차단
 */
export function canOpenNarrativeV35(state = {}, narrative = {}, { week = state?.week ?? 1, step = 0 } = {}) {
  const ns = ensureCleanupState(state);
  const w = Math.max(1, Number(week) || 1);
  const id = String(narrative.id || narrative.chainId || 'event');
  const key = makeNarrativeKey(w, id, step);

  if (ns.dismissedKeyMap[key]) return false;
  if (isCoreMilestoneNarrative(narrative)) return true;

  return !ns.triggeredWeekMap[w];
}

/** 강제 서사 노출 및 수첩 다시보기용 기록 */
export function recordNarrativeShownV35(state = {}, narrative = {}, { week = state?.week ?? 1, step = 0 } = {}) {
  const ns = ensureCleanupState(state);
  const w = Math.max(1, Number(week) || 1);
  const id = String(narrative.id || narrative.chainId || 'event');
  const key = makeNarrativeKey(w, id, step);

  if (!isCoreMilestoneNarrative(narrative)) {
    ns.triggeredWeekMap[w] = key;
  }

  const archived = {
    id,
    week: w,
    title: fillWeekTokenV49(replaceDevKeywords(narrative.title || '동네 이야기'), w),
    body: fillWeekTokenV49(replaceDevKeywords(narrative.body || narrative.text || ''), w),
    isMilestone: isCoreMilestoneNarrative(narrative),
  };

  pushNarrativeArchiveV46(ns, archived);
  return archived;
}

/**
 * v4.6 — 이야기 수첩 보관 공용(상한 60→120 · 접힌 이야기 우선 보존)
 *  · 접힌 선택 칸 이야기(id: `slot_choice:주차:칸`)는 52주 동안 54편 쌓여도 밀리지 않게 우선 보존하고,
 *    상한을 넘으면 일반 서사 중 가장 오래된 것부터 정리한다.
 */
export const NARRATIVE_ARCHIVE_CAP_V46 = 120;
export const NARRATIVE_ARCHIVE_FOLDED_CAP_V46 = 100;

export function isFoldedChronicleV46(entry = {}) {
  return !!(entry && typeof entry.id === 'string' && entry.id.startsWith('slot_choice:'));
}

export function pushNarrativeArchiveV46(ns, entry) {
  if (!ns || !Array.isArray(ns.narrativeArchive) || !entry) return;
  if (ns.narrativeArchive.some((n) => n && n.id === entry.id && n.week === entry.week)) return;
  ns.narrativeArchive.unshift(entry);
  if (ns.narrativeArchive.length <= NARRATIVE_ARCHIVE_CAP_V46) return;
  let over = ns.narrativeArchive.length - NARRATIVE_ARCHIVE_CAP_V46;
  // 1차: 일반 서사 중 가장 오래된 것부터 정리 (접힌 이야기는 그대로 보존)
  for (let i = ns.narrativeArchive.length - 1; i >= 0 && over > 0; i -= 1) {
    if (!isFoldedChronicleV46(ns.narrativeArchive[i])) {
      ns.narrativeArchive.splice(i, 1);
      over -= 1;
    }
  }
  // 2차: 접힌 이야기만으로 상한을 넘으면 접힌 이야기 상한(100편)을 넘는 가장 오래된 것부터 정리
  if (over > 0) {
    let folded = ns.narrativeArchive.filter(isFoldedChronicleV46).length;
    for (let i = ns.narrativeArchive.length - 1; i >= 0 && over > 0; i -= 1) {
      if (isFoldedChronicleV46(ns.narrativeArchive[i]) && folded > NARRATIVE_ARCHIVE_FOLDED_CAP_V46) {
        ns.narrativeArchive.splice(i, 1);
        folded -= 1;
        over -= 1;
      }
    }
  }
  if (ns.narrativeArchive.length > NARRATIVE_ARCHIVE_CAP_V46) ns.narrativeArchive.length = NARRATIVE_ARCHIVE_CAP_V46;
}

/** 1탭 건너뛰기 또는 X 버튼 닫기 시 즉시 잠금 처리 (해당 주차 재노출 방지) */
export function dismissNarrativeV35(state = {}, narrative = {}, { week = state?.week ?? 1, step = 0 } = {}) {
  const ns = ensureCleanupState(state);
  const w = Math.max(1, Number(week) || 1);
  const id = String(narrative.id || narrative.chainId || 'event');
  const key = makeNarrativeKey(w, id, step);

  ns.dismissedKeyMap[key] = true;
  if (!isCoreMilestoneNarrative(narrative)) {
    ns.triggeredWeekMap[w] = key;
  }
  return key;
}

/** 모달/서사 UI에 X 닫기 · 1탭 건너뛰기 즉시 종료 바인딩 */
export function bindNarrativeQuickExit(modalEl, state = {}, narrative = {}, { week = state?.week ?? 1, step = 0, onExit = null } = {}) {
  if (!modalEl) return () => {};

  const exitNow = (e) => {
    if (e) e.stopPropagation();
    dismissNarrativeV35(state, narrative, { week, step });
    modalEl.remove();
    if (typeof onExit === 'function') onExit();
  };

  const targets = modalEl.querySelectorAll(
    '[data-role="close"], [data-role="skip"], .modal-close, .narrative-skip-btn, button[aria-label="닫기"]'
  );
  for (const btn of targets) {
    btn.addEventListener('click', exitNow, { once: true });
  }

  return exitNow;
}

/* =========================================================================
 * 4. 개발용·영문 키워드 전수 치환 & DOM 스캔·정리
 * ========================================================================= */

const STAT_KEYWORD_REPLACEMENTS = [
  [/\bbond\b/gi, '유대감'],
  [/\bobedience\b/gi, '순응'],
  [/\bcuriosity\b/gi, '호기심'],
  [/\bwild\b/gi, '야생미'],
  [/\bstamina\b/gi, '체력'],
  [/\bAP\b/g, '활동력'],
];

const DEV_PHRASE_CLEANUPS = [
  [/난이도\s*\d+\s*·?\s*보상\s*[\d.]+\s*x/gi, ''],
  [/보상\s*[\d.]+\s*x/gi, ''],
  [/난이도\s*\d+\s*(\([^)]*\))?/gi, ''],
  [/집사\s*응원\s*준비\s*중[.!]*/g, '포근한 바람이 불어와요'],
  [/컨텐츠\s*준비\s*중[.!]*/g, '새로운 이야기를 기다리는 중이에요'],
  [/기능\s*준비\s*중[.!]*/g, '곧 만나볼 수 있어요'],
  [/준비\s*중[.!]*/g, '곧 열려요'],
  [/[\uFFFD\u25A1\u25A0\u25C6\u25C7\u25AF□■◆◇]+/g, ''],
];

/** 화면에 남은 개발용 키워드 검사용 패턴 (QA) */
export const DEV_LEAK_PATTERNS = Object.freeze([
  /\bbond\b/i,
  /\bobedience\b/i,
  /\bcuriosity\b/i,
  /\bwild\b/i,
  /\bstamina\b/i,
  /\bAP\b/,
  /난이도\s*\d/,
  /보상\s*[\d.]+\s*x/i,
  /준비\s*중/,
  /[\uFFFD\u25A1□]/,
]);

/** 문자열에서 개발용 키워드 누출 목록을 돌려준다 (QA·디버그) */
export function findDevKeywordLeaks(text = '') {
  const s = String(text ?? '');
  const hits = [];
  for (const re of DEV_LEAK_PATTERNS) {
    const m = s.match(re);
    if (m) hits.push(m[0]);
  }
  return hits;
}

/**
 * 개발용·영문 키워드 및 깨진 글리프를 자연스러운 한국어 플레이 문구로 치환
 */
export function replaceDevKeywords(input = '') {
  let out = String(input ?? '');
  // v4.1 — 무사수행 입구 '(AP 1)' 처럼 괄호 안 수치 표기는 그대로 보존한다
  out = out.replace(/\(\s*AP\s*(\d+)\s*\)/g, '($1)');

  for (const [pattern, replacement] of STAT_KEYWORD_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of DEV_PHRASE_CLEANUPS) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/\u0001(\d+)\u0001/g, 'AP $1');

  return out
    .replace(/\s*·\s*·\s*/g, ' · ')
    .replace(/^\s*·\s*|\s*·\s*$/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * 렌더링된 DOM 트리 내 텍스트 노드 및 주요 접근성 속성 일괄 스캔·정리
 */
export function scrubDevTextFromDom(rootEl = document.body) {
  if (!rootEl || typeof document === 'undefined') return 0;

  let changedCount = 0;

  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE') {
      const original = node.nodeValue || '';
      if (original.trim()) {
        const cleaned = replaceDevKeywords(original);
        if (cleaned !== original) {
          node.nodeValue = cleaned;
          changedCount += 1;
        }
      }
    }
    node = walker.nextNode();
  }

  const attrs = ['aria-label', 'title', 'placeholder'];
  const elements = rootEl.querySelectorAll ? rootEl.querySelectorAll('*') : [];
  for (const el of elements) {
    for (const attr of attrs) {
      if (!el.hasAttribute(attr)) continue;
      const raw = el.getAttribute(attr) || '';
      const cleaned = replaceDevKeywords(raw);
      if (cleaned !== raw) {
        el.setAttribute(attr, cleaned);
        changedCount += 1;
      }
    }
  }

  return changedCount;
}

/**
 * 동적으로 추가되는 화면 요소까지 자동 정리하는 MutationObserver 헬퍼
 */
export function observeDevTextCleanup(rootEl = document.body) {
  if (!rootEl || typeof MutationObserver === 'undefined') {
    return { disconnect: () => {} };
  }

  scrubDevTextFromDom(rootEl);

  let rafPending = false;
  const observer = new MutationObserver(() => {
    if (rafPending) return;
    rafPending = true;
    const schedule = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
    schedule(() => {
      rafPending = false;
      scrubDevTextFromDom(rootEl);
    });
  });

  observer.observe(rootEl, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return observer;
}

export default {
  DREAM_MIN_INTERVAL_WEEKS,
  CORE_MILESTONE_IDS,
  ensureCleanupState,
  canAutoPopupDream,
  handleDreamEventV35,
  getDreamBadgeCount,
  markDreamRead,
  markAllDreamsRead,
  isCoreMilestoneNarrative,
  canOpenNarrativeV35,
  recordNarrativeShownV35,
  dismissNarrativeV35,
  bindNarrativeQuickExit,
  DEV_LEAK_PATTERNS,
  findDevKeywordLeaks,
  replaceDevKeywords,
  scrubDevTextFromDom,
  observeDevTextCleanup,
};
