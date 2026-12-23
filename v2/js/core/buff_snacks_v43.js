// buff_snacks_v43.js — v4.3 대회·대결 준비 버프 간식 (단일 원본)
//
//  · ⚡ 매운 캣닢 츄르 (item_catnip_churu · 60🪙 · v4.4 40→60) → state.activeBuffs.fight = true
//      다음 영역 다툼 또는 길냥이 타이틀전 '무술제' 공격/파워 +15%
//  · 🌸 꽃향기 젤리 간식 (item_flower_jelly · 60🪙 · v4.4 40→60) → state.activeBuffs.charm = true
//      다음 길냥이 타이틀전 '애교 대회 · 길냥이 왕' 총점 파워 +15%
//  · 버프는 한 판(대회 출전/영역 다툼 1회전)이 끝나면 자동 소모된다.
//  · 구 세이브에 activeBuffs 가 없어도 ensureActiveBuffs 가 기본값 { fight:false, charm:false } 로 보정한다 (에러 0).
//  · 방치 누적 -1주 회복(recoverNeglectWeeks)도 이 모듈이 단일 원본.

export const BUFF_SNACKS_V43 = Object.freeze({
  fight: Object.freeze({
    id: 'fight',
    itemId: 'item_catnip_churu',
    name: '매운 캣닢 츄르',
    icon: '⚡',
    chipText: '⚡ 캣닢 츄르 +15%',
    percent: 0.15,
    percentLabel: '+15%',
    titleEvents: Object.freeze(['martial']),
    duel: true,
    effectLabel: '영역 다툼 · 타이틀전(무술제) 공격/파워 +15%',
    targetLabel: '영역 다툼 · 무술제',
    consumeLabel: '⚡ 캣닢 츄르 버프 소모 완료',
  }),
  charm: Object.freeze({
    id: 'charm',
    itemId: 'item_flower_jelly',
    name: '꽃향기 젤리 간식',
    icon: '🌸',
    chipText: '🌸 꽃향기 젤리 +15%',
    percent: 0.15,
    percentLabel: '+15%',
    titleEvents: Object.freeze(['charm', 'king']),
    duel: false,
    effectLabel: '타이틀전(애교 대회·길냥이 왕) 총점 파워 +15%',
    targetLabel: '애교 대회 · 길냥이 왕',
    consumeLabel: '🌸 꽃향기 젤리 버프 소모 완료',
  }),
});

/** v4.3.2 — 버프가 이미 활성 중일 때 재사용을 막고 보여 주는 안내 문구 (단일 출처) */
export const BUFF_ALREADY_ACTIVE_MESSAGE_V432 = '이미 적용 중 (다음 1판 후 사용 가능)';

/** 버프 간식 정의의 소모 완료 문구 (결과 화면 공통) */
export function buffConsumedLabel(buffId) {
  const def = BUFF_SNACKS_V43[buffId];
  return def ? def.consumeLabel : '버프 소모 완료';
}

export const ACTIVE_BUFF_KEYS_V43 = Object.freeze(['fight', 'charm']);

/** 구 세이브 호환 — activeBuffs 가 없거나 일부만 있어도 { fight:boolean, charm:boolean } 으로 보정 */
export function ensureActiveBuffs(state) {
  if (!state || typeof state !== 'object') return { fight: false, charm: false };
  const cur = state.activeBuffs && typeof state.activeBuffs === 'object' ? state.activeBuffs : {};
  state.activeBuffs = { fight: !!cur.fight, charm: !!cur.charm };
  return state.activeBuffs;
}

export function buffDefOf(buffId) {
  return BUFF_SNACKS_V43[buffId] || null;
}

export function isBuffActive(state, buffId) {
  if (!state || typeof state !== 'object') return false;
  return !!(state.activeBuffs && state.activeBuffs[buffId]);
}

/** 버프 활성화 (사용 시 1회) — 활성화된 버프 정의를 돌려준다 */
export function activateBuff(state, buffId) {
  const def = buffDefOf(buffId);
  if (!state || typeof state !== 'object' || !def) return null;
  ensureActiveBuffs(state);
  state.activeBuffs[buffId] = true;
  return def;
}

/** 버프 1개 소모 — 실제로 켜져 있던 버프였으면 true */
export function consumeBuff(state, buffId) {
  if (!isBuffActive(state, buffId)) return false;
  state.activeBuffs[buffId] = false;
  return true;
}

/**
 * 지금 상태에서 주어진 문맥(종목 eventId 또는 duel)에 적용되는 활성 버프 목록
 */
export function activeBuffDefs(state, ctx = {}) {
  const buffs = state && state.activeBuffs && typeof state.activeBuffs === 'object' ? state.activeBuffs : {};
  return ACTIVE_BUFF_KEYS_V43.map((id) => BUFF_SNACKS_V43[id]).filter((def) => {
    if (!def || !buffs[def.id]) return false;
    if (ctx.duel) return !!def.duel;
    if (ctx.eventId) return def.titleEvents.includes(String(ctx.eventId));
    return true;
  });
}

export function activeBuffChips(state, ctx = {}) {
  return activeBuffDefs(state, ctx).map((d) => d.chipText);
}

/** 타이틀전 종목(eventId)에 적용되는 버프 정보 — { active, percent, percentLabel, defs, chips, label } */
export function titleMatchBuffInfo(state, eventId) {
  const defs = activeBuffDefs(state, { eventId });
  const percent = defs.reduce((a, d) => a + d.percent, 0);
  return {
    active: defs.length > 0,
    percent,
    percentLabel: defs.length ? `+${Math.round(percent * 100)}%` : '',
    defs,
    chips: defs.map((d) => d.chipText),
    label: defs.map((d) => d.chipText).join(' · '),
  };
}

/** 영역 다툼에 적용되는 버프 정보 — 기본 공격 파워 100 → 버프 115 (+15%) */
export function duelBuffInfo(state) {
  const defs = activeBuffDefs(state, { duel: true });
  const percent = defs.reduce((a, d) => a + d.percent, 0);
  const basePower = 100;
  const buffedPower = Math.round(basePower * (1 + percent));
  return {
    active: defs.length > 0,
    percent,
    percentLabel: defs.length ? `+${Math.round(percent * 100)}%` : '',
    defs,
    chips: defs.map((d) => d.chipText),
    label: defs.map((d) => d.chipText).join(' · '),
    basePower,
    buffedPower,
    bonusPower: buffedPower - basePower,
  };
}

/** 타이틀전 한 판이 끝났을 때 그 종목에 적용된 버프를 자동 소모 */
export function consumeTitleMatchBuff(state, eventId) {
  const info = titleMatchBuffInfo(state, eventId);
  const consumed = [];
  for (const def of info.defs) {
    if (consumeBuff(state, def.id)) consumed.push(def.id);
  }
  return consumed;
}

/** 영역 다툼 한 판이 끝났을 때 버프를 자동 소모 */
export function consumeDuelBuff(state) {
  const info = duelBuffInfo(state);
  const consumed = [];
  for (const def of info.defs) {
    if (consumeBuff(state, def.id)) consumed.push(def.id);
  }
  return consumed;
}

/**
 * 방치 누적 -n주 회복 (최대 0 하한) — 회복했을 때만 recovered > 0
 *  · 잘 돌본 주의 자연 회복(v33)과 별개로 특식 사용 시 즉시 1주 회복
 */
export function recoverNeglectWeeks(state, weeks = 1) {
  if (!state || typeof state !== 'object') return { recovered: 0, before: 0, after: 0 };
  const before = Math.max(0, Math.round(Number(state.neglectWeeks) || 0));
  const n = Math.max(0, Math.round(Number(weeks) || 0));
  if (before <= 0 || n <= 0) return { recovered: 0, before, after: before };
  const recovered = Math.min(before, n);
  state.neglectWeeks = before - recovered;
  state.neglectRecoveredTotal = (Number(state.neglectRecoveredTotal) || 0) + recovered;
  return { recovered, before, after: state.neglectWeeks };
}

export default BUFF_SNACKS_V43;
