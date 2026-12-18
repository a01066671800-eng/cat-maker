// 돌발 사건 60종 — 기존 40종(season_events) + 추가 20종(extra_random_events_data)을 합친 풀.
import { SEASON_EVENTS } from './season_events.js';
import { EXTRA_RANDOM_EVENTS } from './extra_random_events_data.js';

export const RANDOM_EVENTS = [...SEASON_EVENTS, ...EXTRA_RANDOM_EVENTS];
export { SEASON_EVENTS, EXTRA_RANDOM_EVENTS };

/** 지금 주차에 맞는 돌발 사건 하나 (주차 조건이 없는 추가 20종은 언제나 후보). */
export function pickRandomEvent(week, seen = []) {
  const pool = RANDOM_EVENTS.filter((e) => !e.weeks || !e.weeks.length || e.weeks.some((w) => Math.abs(w - week) <= 1));
  const fresh = pool.filter((e) => !seen.includes(e.id));
  const list = fresh.length ? fresh : pool.length ? pool : RANDOM_EVENTS;
  return list[Math.floor(Math.random() * list.length)];
}

/** 추가 20종에서만 하나 (비중 확보용) */
export function pickExtraRandomEvent(seen = []) {
  const fresh = EXTRA_RANDOM_EVENTS.filter((e) => !seen.includes(e.id));
  const list = fresh.length ? fresh : EXTRA_RANDOM_EVENTS;
  return list[Math.floor(Math.random() * list.length)];
}

export default RANDOM_EVENTS;
