// v36_balance_and_cleanup.js
// 〈길냥이 메이커 2.0〉 v3.6 — 엽전 상한·상점 가격 단일화, 문구·카운트 통일, 방치/품평회 판정 보정
// (대선(@daeseon9) 님 비서 모듈 v36_balance_and_cleanup.js 원문을 v2_rebuild 실제 상점·컬렉션·판정 구조에 맞춰 적용)
//
//  1) COIN_CAP(150) 단일 소스 — 모든 상점 상품 가격 ≤ 150 (SHOP_PRICE_TABLE 이 유일한 원본)
//  2) 앨범/엔딩/업적/도감 총 개수 단일 소스 — 화면별 하드코딩(72 vs 73, 9 vs 12) 제거
//  3) 개발용 문구·G 표기·내부 모듈 ID(album_hint_guide 등) 전수 치환 + DOM 스캔
//  4) 1회차 방치 루트 판정 기준 명확화 (6주차 이후 · 누적/연속 방치 주 · 저건강)
//  5) 계절 품평회 번개 건너뛰기 주차는 최대 동상(bronze)까지

import { SHOP_PRICE_TABLE, COIN_CAP } from './shop_single_source.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { ENDING_IDS } from '../data/endings_data.js';
import { ACHIEVEMENTS } from '../data/achievements_data.js';
import { CAT_ENCYCLOPEDIA } from '../data/cat_encyclopedia_data.js';

/* =========================================================================
 * 1. 엽전 상한(150) 및 상점 가격 단일 소스
 * ========================================================================= */

export { COIN_CAP };

export const SHOP_PRICE_TABLE_V36 = SHOP_PRICE_TABLE;

export function clampCoin(amount = 0, cap = COIN_CAP) {
  const n = Math.floor(Number(amount) || 0);
  return Math.max(0, Math.min(cap, n));
}

export function getShopItemPrice(itemId, fallbackPrice = 0) {
  if (Object.prototype.hasOwnProperty.call(SHOP_PRICE_TABLE_V36, itemId)) {
    return Math.min(COIN_CAP, SHOP_PRICE_TABLE_V36[itemId]);
  }
  return clampCoin(fallbackPrice, COIN_CAP);
}

/** 상점 카탈로그 배열/객체를 엽전 상한(150) 이내 단일 소스로 정규화 */
export function normalizeShopCatalog(items = [], cap = COIN_CAP) {
  const list = Array.isArray(items) ? items : Object.values(items || {});
  return list.map((item) => {
    const id = item && item.id ? item.id : '';
    const mapped = SHOP_PRICE_TABLE_V36[id];
    const rawPrice = Number((item && (item.price ?? item.cost)) ?? 0) || 0;
    const safePrice = typeof mapped === 'number' ? Math.min(cap, mapped) : clampCoin(rawPrice, cap);
    return {
      ...item,
      price: safePrice,
      currencyLabel: '엽전',
      affordableAtCap: safePrice <= cap,
    };
  });
}

/* =========================================================================
 * 2. 앨범 / 엔딩 / 업적 / 도감 총 개수 단일 소스
 * ========================================================================= */

export function resolveCollectionCounts({
  albumItems = ALBUM_CATALOG,
  endingItems = ENDING_IDS,
  achievementItems = ACHIEVEMENTS,
  codexItems = CAT_ENCYCLOPEDIA,
} = {}) {
  const countOf = (src) => {
    if (Array.isArray(src)) return src.length;
    if (src instanceof Set || src instanceof Map) return src.size;
    if (src && typeof src === 'object') return Object.keys(src).length;
    return 0;
  };
  return Object.freeze({
    albumTotal: countOf(albumItems),
    endingTotal: countOf(endingItems),
    achievementTotal: countOf(achievementItems),
    codexTotal: countOf(codexItems),
  });
}

export function formatCollectionProgress(unlockedCount = 0, totalCount = 0, unit = '개') {
  const total = Math.max(0, Number(totalCount) || 0);
  const unlocked = Math.max(0, Math.min(total || unlockedCount, Number(unlockedCount) || 0));
  return `${unlocked} / ${total}${unit}`;
}

/* =========================================================================
 * 3. 개발용 문구 · G 표기 · 내부 ID 전수 치환
 * ========================================================================= */

const INTERNAL_ID_LABELS = [
  [/\balbum_hint_guide(?:\.js)?\b/gi, '앨범 수집 길라잡이'],
  [/\bending_share_card(?:\.js)?\b/gi, '추억 공유 카드'],
  [/\bseason_weather_fx(?:\.js)?\b/gi, '계절 날씨 효과'],
  [/\bazit_stage(?:\.js)?\b/gi, '아지트 쉼터'],
  [/\bshop_single_source(?:\.js)?\b/gi, '동네 상점'],
  [/\bpacing_and_gates(?:\.js)?\b/gi, '주간 진행 안내'],
  [/\bsettle_messages(?:\.js)?\b/gi, '주간 결산 소식'],
];

/** +200G / 150 G → 엽전 통일 + 내부 ID 한국어 치환 */
export function sanitizeUiTextV36(input = '') {
  let text = String(input ?? '');
  text = text.replace(/([+-]?\d[\d,]*)\s*G\b/g, (_, num) => `${num.replace(/\s+/g, '')} 엽전`);
  for (const [pattern, label] of INTERNAL_ID_LABELS) text = text.replace(pattern, label);
  return text.replace(/[ \t]{2,}/g, ' ').trim();
}

/** 화면 텍스트 노드·접근성 속성에서 G 표기·내부 ID 를 일괄 정리 */
export function scrubV36Dom(rootEl = typeof document !== 'undefined' ? document.body : null) {
  if (!rootEl || typeof document === 'undefined') return 0;
  let updated = 0;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const tag = node.parentElement && node.parentElement.tagName;
    if (tag !== 'SCRIPT' && tag !== 'STYLE') {
      const prev = node.nodeValue || '';
      if (prev.trim()) {
        const next = sanitizeUiTextV36(prev);
        if (next !== prev) {
          node.nodeValue = next;
          updated += 1;
        }
      }
    }
    node = walker.nextNode();
  }
  const els = rootEl.querySelectorAll ? rootEl.querySelectorAll('*') : [];
  for (const el of els) {
    for (const attr of ['aria-label', 'title', 'placeholder']) {
      if (!el.hasAttribute(attr)) continue;
      const prev = el.getAttribute(attr) || '';
      const next = sanitizeUiTextV36(prev);
      if (next !== prev) {
        el.setAttribute(attr, next);
        updated += 1;
      }
    }
  }
  return updated;
}

/* =========================================================================
 * 4. 1회차 방치 루트 판정 기준 명확화
 *    · 1~5주차(아기 시절·적응기)는 방치 판정 유예
 *    · 6주차 이후: 누적 결핍 방치 10주 이상 · 연속 결핍 방치 3주 이상 · 저건강(35 미만)+방치 1주 이상
 * ========================================================================= */

export const NEGLECT_CRITERIA_V36 = Object.freeze({
  minCheckWeek: 6,
  consecutiveUnattendedWeeks: 3,
  cumulativeNeglectWeeks: 10,
  lowHealthThreshold: 35,
  lowBondThreshold: 20,
});

export function evaluateNeglectRouteV36(state = {}) {
  const week = Number((state && state.week) ?? 1);
  const neglectWeeks = Number((state && state.neglectWeeks) ?? 0);
  const consecutive = Number((state && state.consecutiveNeglectWeeks) ?? 0);
  const health = Number(
    (state && state.lifeStats && state.lifeStats.health) ?? (state && state.needs && state.needs.health) ?? 100
  );
  const bond = Number((state && state.stats && state.stats.bond) ?? 0);

  if (week < NEGLECT_CRITERIA_V36.minCheckWeek) {
    return { isNeglect: false, reason: 'grace_period', week, neglectWeeks, consecutive };
  }
  if (neglectWeeks >= NEGLECT_CRITERIA_V36.cumulativeNeglectWeeks) {
    return { isNeglect: true, reason: 'cumulative_neglect_10_weeks', week, neglectWeeks, consecutive };
  }
  if (consecutive >= NEGLECT_CRITERIA_V36.consecutiveUnattendedWeeks) {
    return { isNeglect: true, reason: 'consecutive_unattended_3_weeks', week, neglectWeeks, consecutive };
  }
  if (health < NEGLECT_CRITERIA_V36.lowHealthThreshold && neglectWeeks >= 1) {
    return { isNeglect: true, reason: 'low_health_after_neglect', week, neglectWeeks, consecutive, health };
  }
  if (bond < NEGLECT_CRITERIA_V36.lowBondThreshold && neglectWeeks >= 1) {
    return { isNeglect: true, reason: 'low_bond_after_neglect', week, neglectWeeks, consecutive, bond };
  }
  return {
    isNeglect: false,
    reason: 'active_care',
    week,
    neglectWeeks,
    consecutive,
    remainingGraceWeeks: Math.max(0, NEGLECT_CRITERIA_V36.consecutiveUnattendedWeeks - consecutive),
  };
}

/* =========================================================================
 * 5. 품평회 번개 건너뛰기 → 최대 동상(bronze) 완화
 *    (v2_rebuild 품평회 점수 스케일: 상반 스탯 + 체력×3 합산)
 * ========================================================================= */

export const CONTEST_RULES_V36 = Object.freeze({
  goldMinScore: 520,
  silverMinScore: 300,
  bronzeMinScore: 180,
  skipMaxScore: 299,
  skipMaxRank: 'bronze',
  skipMaxRankLabel: '동상',
});

export function evaluateContestResultV36({ rawScore = 0, skipped = false, lightningSkipped = false } = {}) {
  const isSkipped = Boolean(skipped || lightningSkipped);
  const score = Math.max(0, Number(rawScore) || 0);
  const effectiveScore = isSkipped ? Math.min(score, CONTEST_RULES_V36.skipMaxScore) : score;

  let rankKey = 'participant';
  let rankLabel = '참가상';
  if (effectiveScore >= CONTEST_RULES_V36.goldMinScore && !isSkipped) {
    rankKey = 'gold';
    rankLabel = '금상';
  } else if (effectiveScore >= CONTEST_RULES_V36.silverMinScore && !isSkipped) {
    rankKey = 'silver';
    rankLabel = '은상';
  } else if (effectiveScore >= CONTEST_RULES_V36.bronzeMinScore) {
    rankKey = 'bronze';
    rankLabel = '동상';
  }

  return {
    rank: rankKey,
    rankLabel,
    effectiveScore,
    cappedBySkip: isSkipped && score >= CONTEST_RULES_V36.silverMinScore,
  };
}

export default {
  COIN_CAP,
  SHOP_PRICE_TABLE_V36,
  clampCoin,
  getShopItemPrice,
  normalizeShopCatalog,
  resolveCollectionCounts,
  formatCollectionProgress,
  sanitizeUiTextV36,
  scrubV36Dom,
  NEGLECT_CRITERIA_V36,
  evaluateNeglectRouteV36,
  CONTEST_RULES_V36,
  evaluateContestResultV36,
};
