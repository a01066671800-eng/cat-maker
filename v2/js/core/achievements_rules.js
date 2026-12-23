// 업적 24종 판정 — achievements_data.js 의 condition(state) 를 v2 세이브 상태에 맞춘다.
// 모듈이 기대하는 state 모양(gold·visitedLocations·allLocationsCount·meta…)으로 어댑터를 거쳐 넘긴다.
import { ACHIEVEMENTS, evaluateAchievements } from '../data/achievements_data.js';
import { loadMeta, saveMeta } from './meta.js';
// v2.5 P1 — 업적 문구의 개발 용어·오타를 플레이어 표기로 정리
import { sanitizeDisplayText } from './display_consistency_fix.js';

export { ACHIEVEMENTS };

/** 지도 7개 지역(골목길·편의점 앞·공터·기와지붕·뒷산 정자·한옥 찻집 앞·바닷가 방파제) */
export const ALL_LOCATIONS_COUNT = 7;

/** v2 세이브 상태 → 업적 모듈이 읽는 상태 */
export function achievementState(state, meta = {}) {
  const flags = state.storyFlags || {};
  const storyFlags = Object.keys(flags).filter((k) => flags[k]);
  const visited = Array.isArray(state.visitedLocations) ? state.visitedLocations : [];
  return {
    week: state.week,
    gold: state.coins, // v4.4.1 — 업적 모듈의 엽전 필드 단일 출처(gold). 개별 업적은 s.gold만 읽는다
    totalSpent: state.totalSpent || 0,
    breed: state.breed,
    stats: state.stats || {},
    storyFlags,
    visitedLocations: visited,
    allLocationsCount: ALL_LOCATIONS_COUNT,
    miniGameHighScores: state.miniGameHighScores || {},
    meta: {
      totalClears: meta.totalClears || 0,
      clearedBreeds: meta.clearedBreeds || [],
      unlockedEndings: meta.unlockedEndings || [],
      totalEventsSeen: meta.totalEventsSeen || 0,
      totalTapCount: meta.totalTapCount || 0,
    },
  };
}

/**
 * 지금 상태에서 새로 달성한 업적을 찾아 누적 meta 와 이번 회차 state 에 기록한다.
 * @returns {Array<object>} 새로 달성한 업적 객체 목록
 */
export function checkAchievements(state, meta) {
  const known = meta.unlockedAchievements || [];
  const fresh = evaluateAchievements(achievementState(state, meta), known);
  if (!fresh.length) return [];
  for (const a of fresh) {
    if (!meta.unlockedAchievements.includes(a.id)) meta.unlockedAchievements.push(a.id);
    if (Array.isArray(state.achievementsUnlocked) && !state.achievementsUnlocked.includes(a.id)) {
      state.achievementsUnlocked.push(a.id);
    }
  }
  saveMeta(meta);
  return fresh;
}

/** 업적별 달성 여부 (UI 목록용) — 누적 meta 기준 + 지금 상태 실시간 판정 */
export function achievementStatus(state, meta) {
  const list = [];
  const known = new Set(meta.unlockedAchievements || []);
  const evalState = achievementState(state, meta);
  for (const ach of ACHIEVEMENTS) {
    let live = false;
    try {
      live = Boolean(ach.condition(evalState));
    } catch (e) {
      live = false;
    }
    list.push({
      id: ach.id,
      title: sanitizeDisplayText(ach.title),
      description: sanitizeDisplayText(ach.description),
      rewardTitle: sanitizeDisplayText(ach.rewardTitle),
      rewardHint: sanitizeDisplayText(ach.rewardHint),
      done: known.has(ach.id) || live,
    });
  }
  return list;
}

export default { ACHIEVEMENTS, ALL_LOCATIONS_COUNT, achievementState, checkAchievements, achievementStatus };
