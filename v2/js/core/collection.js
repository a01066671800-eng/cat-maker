// v2.3 — 새 고양이를 시작해도 보존되는 수집 기록(앨범·도감·엔딩) 아카이브.
// 세이브(catmaker.v2.save)가 비워져도 meta(catmaker.v2.meta)에 남아 다음 고양이에게 이어진다.
import { loadMeta, saveMeta } from './meta.js';
import { CAT_ENCYCLOPEDIA, encyclopediaStatus } from './encyclopedia_rules.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';

function union(a = [], b = []) {
  return Array.from(new Set([...(a || []), ...(b || [])]));
}

/** 지금 세이브에서 조건으로 열린 도감 id (아카이브 제외) */
function conditionCodexIds(state) {
  if (!state) return [];
  const metaNoArchive = { ...loadMeta(), archivedCodex: [] };
  return encyclopediaStatus(state, metaNoArchive)
    .filter((x) => x.unlocked)
    .map((x) => x.id);
}

/**
 * 현재 세이브의 앨범·도감·엔딩 기록을 meta 아카이브에 합쳐 둔다 (Engine.save / 엔딩 정산에서 호출).
 * @returns {object} 갱신된 meta
 */
export function syncCollection(meta, state) {
  const m = meta || loadMeta();
  if (!state) return m;
  m.archivedAlbums = union(m.archivedAlbums, state.albumUnlocked || []);
  m.archivedCodex = union(m.archivedCodex, conditionCodexIds(state));
  if (state.ending && state.ending.id) m.unlockedEndings = union(m.unlockedEndings, [state.ending.id]);
  if (state.seenEndings) m.unlockedEndings = union(m.unlockedEndings, state.seenEndings);
  saveMeta(m);
  return m;
}

/** 보존 확인창에 숫자로 보여 줄 수량 */
export function collectionCounts(state = null) {
  const m = loadMeta();
  const albumCount = union(m.archivedAlbums, state?.albumUnlocked || []).length;
  const codexIds = union(m.archivedCodex, conditionCodexIds(state || null));
  const endingIds = union(m.unlockedEndings, [...(state?.seenEndings || []), ...(state?.ending && state.ending.id ? [state.ending.id] : [])]);
  return {
    albumCount,
    albumTotal: ALBUM_CATALOG.length,
    codexCount: codexIds.length,
    codexTotal: CAT_ENCYCLOPEDIA.length,
    endingCount: endingIds.length,
    achievementCount: union(m.unlockedAchievements || [], state?.achievementsUnlocked || []).length,
    titleCount: (state?.titles || []).length,
    currentWeek: state?.week || 1,
    catName: state?.catName || null,
    breedLabel: state?.breed || null,
    totalClears: m.totalClears || 0,
  };
}

/** 새 회차 상태에 보존된 앨범·엔딩을 이어 붙인다 */
export function applyArchiveToState(state, meta = null) {
  const m = meta || loadMeta();
  if (!state) return state;
  state.albumUnlocked = union(m.archivedAlbums, state.albumUnlocked || []);
  state.seenEndings = union(m.unlockedEndings, state.seenEndings || []);
  return state;
}

/** 보존할 기록이 하나라도 있는지 */
export function hasPreservedProgress(state = null) {
  const c = collectionCounts(state);
  return c.albumCount > 0 || c.codexCount > 0 || c.endingCount > 0 || c.totalClears > 0;
}

export default { syncCollection, collectionCounts, applyArchiveToState, hasPreservedProgress };
