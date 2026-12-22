// 앨범 50종 해금 판정 — v12 카드의 cond 를 v2 상태에 맞춰 읽는다.
// 8차 — 고유 스토리 앨범 22종(album_u)의 cond 확장: {chain} · {event} · {flagAny} 를 함께 읽는다.
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { STORY_EVENT_CHAINS } from '../data/story_chains.js';
import { scaledStat, seasonName } from './store.js';

const NPC_BOND_THRESHOLD = 6; // 인연 카드가 열리는 최소 인연 수치

/** 연속 서사 한 세트가 끝까지 진행됐는지 — 마지막 단계(최대 step) 중 하나라도 완료했는지 */
export function chainComplete(state, chainId) {
  const chain = STORY_EVENT_CHAINS.find((c) => c.chainId === chainId);
  if (!chain) return false;
  const maxStep = Math.max(...chain.steps.map((st) => st.step));
  const done = state.doneSteps || [];
  return chain.steps.some((st) => st.step === maxStep && done.includes(st.id));
}

export function albumCondMet(card, state) {
  const c = card.cond || {};
  if (typeof c.week === 'number' && state.week < c.week) return false;
  if (c.season && seasonName(state.week) !== c.season) return false;
  if (c.place && (state.placeVisits?.[c.place] || 0) < 1) return false;
  if (typeof c.outingCount === 'number' && (state.outingCount || 0) < c.outingCount) return false;
  if (c.stat) {
    const v = scaledStat(state, c.stat.key);
    if (typeof c.stat.min === 'number' && v < c.stat.min) return false;
    if (typeof c.stat.max === 'number' && v > c.stat.max) return false;
  }
  if (c.grade && state.grades?.[c.grade.activity] !== c.grade.grade) return false;
  if (c.eval && state.evalGrade !== c.eval) return false;
  if (typeof c.manualGreat === 'number' && (state.manualGreat || 0) < c.manualGreat) return false;
  if (c.decor && !(state.decor || []).includes(c.decor)) return false;
  if (typeof c.decorCount === 'number' && (state.decor || []).length < c.decorCount) return false;
  // v4.2 — 엔딩 컷: state.ending 은 {id,...} 객체이므로 id 로 비교(+ 지금까지 본 엔딩 seenEndings 포함)
  //  (기존 객체 !== 문자열 비교로 엔딩 앨범 컷이 열리지 않던 문제 수정 · moved_away 포함 모든 엔딩 도감 등록)
  if (c.ending) {
    const curEndingId = typeof state.ending === 'string' ? state.ending : state.ending && state.ending.id;
    const seen = Array.isArray(state.seenEndings) ? state.seenEndings : [];
    if (curEndingId !== c.ending && !seen.includes(c.ending)) return false;
  }
  if (c.npcBond && (state.npcBond?.[c.npcBond] || 0) < NPC_BOND_THRESHOLD) return false;
  if (c.flag && !state.storyFlags?.[c.flag]) return false;
  // 8차 확장 cond
  if (c.flagAny) {
    const list = Array.isArray(c.flagAny) ? c.flagAny : [c.flagAny];
    if (!list.some((f) => state.storyFlags?.[f])) return false;
  }
  if (c.chain && !chainComplete(state, c.chain)) return false;
  if (c.event) {
    const list = Array.isArray(c.event) ? c.event : [c.event];
    const seen = state.seenEvents || [];
    if (!list.some((id) => seen.includes(id))) return false;
  }
  return true;
}

/** 새로 열린 앨범 id 목록 (state.albumUnlocked 에 바로 반영) */
export function evaluateAlbum(state) {
  const got = new Set(state.albumUnlocked || []);
  const fresh = [];
  for (const card of ALBUM_CATALOG) {
    if (got.has(card.id)) continue;
    if (!albumCondMet(card, state)) continue;
    got.add(card.id);
    fresh.push(card);
  }
  state.albumUnlocked = Array.from(got);
  if (fresh.length) {
    // 새 앨범 해금 알림 — 앨범을 열면 방금 해금된 컷으로 자동 포커스(피드백 3)
    const recent = Array.isArray(state.recentAlbumIds) ? state.recentAlbumIds.slice() : [];
    for (const card of fresh) if (!recent.includes(card.id)) recent.push(card.id);
    state.recentAlbumIds = recent.slice(-10);
  }
  return fresh;
}

export function albumCount(state) {
  return (state.albumUnlocked || []).length;
}

/** 엔딩 컷을 뺀 '추억 수집률' — 히든 엔딩(추억 수집가) 판정에 쓴다 */
export function memoryRate(state) {
  const memories = ALBUM_CATALOG.filter((c) => !(c.cond && c.cond.ending));
  const got = new Set(state.albumUnlocked || []);
  const n = memories.filter((c) => got.has(c.id)).length;
  return memories.length ? n / memories.length : 0;
}
