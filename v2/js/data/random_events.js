// 돌발 사건 60종 — 기존 40종(season_events) + 추가 20종(extra_random_events_data)을 합친 풀.
// v2.2 — 중복 쿨다운: 최근 EVENT_COOLDOWN_WEEKS 주 안에 본 사건은 다시 뽑지 않고,
//        지금 계절 밖의 주차 조건(예: 여름 주차에 봄 벚꽃)은 후보에서 뺀다.
// v2.3 — 한 회차에서 같은 일상 사건이 나오는 횟수 상한(EVENT_MAX_REPEAT)을 정하고 쿨다운을 8주로 늘렸다.
import { SEASON_EVENTS } from './season_events.js';
import { EXTRA_RANDOM_EVENTS } from './extra_random_events_data.js';

export const RANDOM_EVENTS = [...SEASON_EVENTS, ...EXTRA_RANDOM_EVENTS];
export { SEASON_EVENTS, EXTRA_RANDOM_EVENTS };

/** 사건 반복 방지 쿨다운 — 이 주수 안에 본 사건은 다시 뽑지 않는다 */
export const EVENT_COOLDOWN_WEEKS = 8;
/** 한 회차(52주)에서 같은 일상 사건이 나올 수 있는 최대 횟수 */
export const EVENT_MAX_REPEAT = 3;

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

/** 최근 본 사건(week - lastSeen < cooldown)과 반복 상한 초과를 뺀 풀에서 고른다. */
function pickWithCooldown(pool, week, seen = [], recent = {}, cooldown = EVENT_COOLDOWN_WEEKS, counts = {}) {
  if (!pool.length) return null;
  const lastOf = (e) => (recent && typeof recent[e.id] === 'number' ? recent[e.id] : -999);
  const countOf = (e) => Number((counts && counts[e.id]) || 0);
  let base = pool.filter((e) => countOf(e) < EVENT_MAX_REPEAT);
  // 상한에 걸린 사건밖에 없으면 상한을 풀되, 가장 적게 나온 사건을 고른다
  if (!base.length) {
    const minCount = Math.min(...pool.map(countOf));
    base = pool.filter((e) => countOf(e) === minCount);
  }
  const eligible = base.filter((e) => week - lastOf(e) >= cooldown);
  const fresh = eligible.filter((e) => !seen.includes(e.id));
  if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
  if (eligible.length) return eligible[Math.floor(Math.random() * eligible.length)];
  const minLast = Math.min(...base.map(lastOf));
  const oldest = base.filter((e) => lastOf(e) === minLast);
  return oldest[Math.floor(Math.random() * oldest.length)];
}

/** 지금 주차·계절에 맞는 돌발 사건 하나 (주차 조건이 없는 추가 20종 포함) — v2.3: 쿨다운·반복 상한을 우선 지킨다
 *  v2.6: usedIds(회차 내 이미 본 사건)를 주면 아직 안 본 사건만 고르고, 전부 소진했으면 null(변형 모드로) */
export function pickRandomEvent(week, seen = [], recent = {}, cooldown = EVENT_COOLDOWN_WEEKS, counts = {}, usedIds = []) {
  const usePool = usedIds && usedIds.length ? RANDOM_EVENTS.filter((e) => !usedIds.includes(e.id)) : RANDOM_EVENTS;
  if (!usePool.length) return null;
  const seasonPool = usePool.filter((e) => weeksMatchSeason(e, week));
  const lastOf = (e) => (recent && typeof recent[e.id] === 'number' ? recent[e.id] : -999);
  const countOf = (e) => Number((counts && counts[e.id]) || 0);
  const choose = (pool) => {
    const fresh = pool.filter((e) => !seen.includes(e.id));
    const list = fresh.length ? fresh : pool;
    return list[Math.floor(Math.random() * list.length)];
  };
  // ① 계절에 맞는 풀에서 쿨다운·상한을 지키는 사건
  const okSeason = seasonPool.filter((e) => countOf(e) < EVENT_MAX_REPEAT && week - lastOf(e) >= cooldown);
  if (okSeason.length) return choose(okSeason);
  // ② 계절 풀이 마르면 계절 조건을 잠시 넓혀 전체 풀에서 쿨다운·상한을 지키는 사건
  const okAll = usePool.filter((e) => countOf(e) < EVENT_MAX_REPEAT && week - lastOf(e) >= cooldown);
  if (okAll.length) return choose(okAll);
  // ③ 그래도 없으면 가장 오래 전에 본 사건
  return pickWithCooldown(seasonPool.length ? seasonPool : usePool, week, seen, recent, cooldown, counts) || usePool[0];
}

/** 추가 20종에서만 하나 (비중 확보용) — 같은 쿨다운·상한·회차 내 미사용 적용 */
export function pickExtraRandomEvent(seen = [], recent = {}, week = 1, cooldown = EVENT_COOLDOWN_WEEKS, counts = {}, usedIds = []) {
  const pool = usedIds && usedIds.length ? EXTRA_RANDOM_EVENTS.filter((e) => !usedIds.includes(e.id)) : EXTRA_RANDOM_EVENTS;
  if (!pool.length) return null;
  return pickWithCooldown(pool, week, seen, recent, cooldown, counts) || pool[0];
}

export default RANDOM_EVENTS;
