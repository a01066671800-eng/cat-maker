// 돌발 사건 60종 — 기존 40종(season_events) + 추가 20종(extra_random_events_data)을 합친 풀.
// v2.2 — 중복 쿨다운: 최근 EVENT_COOLDOWN_WEEKS(6)주 안에 본 사건은 다시 뽑지 않고,
//        지금 계절 밖의 주차 조건(예: 여름 주차에 봄 벚꽃)은 후보에서 뺀다.
import { SEASON_EVENTS } from './season_events.js';
import { EXTRA_RANDOM_EVENTS } from './extra_random_events_data.js';

export const RANDOM_EVENTS = [...SEASON_EVENTS, ...EXTRA_RANDOM_EVENTS];
export { SEASON_EVENTS, EXTRA_RANDOM_EVENTS };

/** 사건 반복 방지 쿨다운 — 이 주수 안에 본 사건은 다시 뽑지 않는다 */
export const EVENT_COOLDOWN_WEEKS = 6;

/** 주차 → 계절 (1~13 봄 · 14~26 여름 · 27~39 가을 · 40~52 겨울) */
export function weekSeason(week = 1) {
  if (week <= 13) return 'spring';
  if (week <= 26) return 'summer';
  if (week <= 39) return 'autumn';
  return 'winter';
}

/** 이 사건의 주차 조건이 지금 주차·계절 안에 들어오는가 — 계절 경계(±1주) 넘어 뜨는 것을 막는다 */
export function weeksMatchSeason(ev, week) {
  if (!ev.weeks || !ev.weeks.length) return true;
  const season = weekSeason(week);
  return ev.weeks.some((w) => weekSeason(w) === season && Math.abs(w - week) <= 1);
}

/** 최근 본 사건(week - lastSeen < cooldown)을 뺀 풀에서 고른다. 모두 쿨다운 안이면 가장 오래전에 본 것부터 */
function pickWithCooldown(pool, week, seen = [], recent = {}, cooldown = EVENT_COOLDOWN_WEEKS) {
  if (!pool.length) return null;
  const lastOf = (e) => (recent && typeof recent[e.id] === 'number' ? recent[e.id] : -999);
  const eligible = pool.filter((e) => week - lastOf(e) >= cooldown);
  const fresh = eligible.filter((e) => !seen.includes(e.id));
  if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
  if (eligible.length) return eligible[Math.floor(Math.random() * eligible.length)];
  const minLast = Math.min(...pool.map(lastOf));
  const oldest = pool.filter((e) => lastOf(e) === minLast);
  return oldest[Math.floor(Math.random() * oldest.length)];
}

/** 지금 주차·계절에 맞는 돌발 사건 하나 (주차 조건이 없는 추가 20종 포함) */
export function pickRandomEvent(week, seen = [], recent = {}, cooldown = EVENT_COOLDOWN_WEEKS) {
  let pool = RANDOM_EVENTS.filter((e) => weeksMatchSeason(e, week));
  if (!pool.length) pool = RANDOM_EVENTS.slice();
  return pickWithCooldown(pool, week, seen, recent, cooldown) || RANDOM_EVENTS[0];
}

/** 추가 20종에서만 하나 (비중 확보용) — 같은 쿨다운 적용 */
export function pickExtraRandomEvent(seen = [], recent = {}, week = 1, cooldown = EVENT_COOLDOWN_WEEKS) {
  return pickWithCooldown(EXTRA_RANDOM_EVENTS, week, seen, recent, cooldown) || EXTRA_RANDOM_EVENTS[0];
}

export default RANDOM_EVENTS;
