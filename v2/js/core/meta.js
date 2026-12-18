// 회차를 넘어 누적되는 기록(메타) — 업적·뉴게임+ 특전·도감 해금의 근거.
// 세이브(catmaker.v2.save)와 따로 보관해 '새 고양이 키우기'로 세이브를 비워도 남는다.
const META_KEY = 'catmaker.v2.meta';

export function defaultMeta() {
  return {
    totalClears: 0,
    unlockedEndings: [],
    unlockedAchievements: [],
    clearedBreeds: [],
    totalEventsSeen: 0,
    seenEventIds: [],
    totalTapCount: 0,
    runsStarted: 0,
    challengeCleared: [], // 클리어한 챌린지 모드 id
    // v2.3 — 새 고양이를 시작해도 보존되는 수집 기록(앨범·도감)
    archivedAlbums: [],
    archivedCodex: [],
  };
}

export function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return defaultMeta();
    const parsed = JSON.parse(raw) || {};
    const base = defaultMeta();
    const out = Object.assign(base, parsed);
    // 배열 필드는 항상 배열로 보정
    for (const k of ['unlockedEndings', 'unlockedAchievements', 'clearedBreeds', 'seenEventIds', 'challengeCleared', 'archivedAlbums', 'archivedCodex']) {
      if (!Array.isArray(out[k])) out[k] = [];
    }
    out.totalClears = Number(out.totalClears) || 0;
    out.totalEventsSeen = Math.max(Number(out.totalEventsSeen) || 0, out.seenEventIds.length);
    out.totalTapCount = Number(out.totalTapCount) || 0;
    return out;
  } catch (e) {
    return defaultMeta();
  }
}

export function saveMeta(meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
    return true;
  } catch (e) {
    return false;
  }
}

export function clearMeta() {
  try {
    localStorage.removeItem(META_KEY);
  } catch (e) {}
}

/** 새 회차 시작 한 번 기록 */
export function recordRunStarted(meta) {
  meta.runsStarted = (meta.runsStarted || 0) + 1;
  saveMeta(meta);
  return meta;
}

/** 엔딩을 맞이한 회차를 누적 기록에 반영 */
export function recordEndingMeta(state, ending) {
  const meta = loadMeta();
  meta.totalClears = (meta.totalClears || 0) + 1;
  const eid = ending && ending.id;
  if (eid && !meta.unlockedEndings.includes(eid)) meta.unlockedEndings.push(eid);
  if (state && state.breed && !meta.clearedBreeds.includes(state.breed)) meta.clearedBreeds.push(state.breed);
  // 이번 회차에서 본 사건들도 누적 도감에 합친다
  for (const id of state?.seenEvents || []) {
    if (!meta.seenEventIds.includes(id)) meta.seenEventIds.push(id);
  }
  meta.totalEventsSeen = meta.seenEventIds.length;
  saveMeta(meta);
  return meta;
}

/** 처음 보는 사건을 누적 기록에 추가 */
export function recordEventSeen(meta, eventId) {
  if (!eventId) return false;
  if (!meta.seenEventIds.includes(eventId)) {
    meta.seenEventIds.push(eventId);
    meta.totalEventsSeen = meta.seenEventIds.length;
    saveMeta(meta);
    return true;
  }
  return false;
}

/** 아지트 쓰다듬기 횟수 누적 */
export function recordTap(meta, n = 1) {
  meta.totalTapCount = (meta.totalTapCount || 0) + n;
  saveMeta(meta);
  return meta.totalTapCount;
}

export default { defaultMeta, loadMeta, saveMeta, clearMeta, recordRunStarted, recordEndingMeta, recordEventSeen, recordTap };
