// v2.4 P0-4 + P1-2 + P1-3 — 주간 페이싱 가드 · 전 이미지 풀 품종/계절 게이트 · 통합 쿨다운 트래커
// (대선(@daeseon9)님 비서 모듈을 v2_rebuild 상태·데이터에 맞춰 적용)
//
//  P0-4 한 주에 강제 스토리 연쇄(컷신·연속 서사·축제·꿈·조우)는 최대 1개.
//       평범한 한 주는 핵심 선택 6~8터치(동네 AP 3 + 돌봄 3 + 정산 확인 + 강제 연쇄 0~1).
//       모든 컷신·사건은 건너뛸 수 있고 선택지는 2개 이하.
//  P1-2 event · dream · festival · encounter · album · cutscene 모든 풀에 품종·계절 게이트.
//  P1-3 꿈·조우를 포함한 모든 스토리 풀이 8주 쿨다운 · 회차당 최대 3회.

export const PACING_RULES = Object.freeze({
  MAX_FORCED_CHAINS_PER_WEEK: 1,
  TARGET_MIN_TOUCHES: 6, // 동네 AP 3 + 돌봄 3
  TARGET_MAX_TOUCHES: 8, // + 강제 연쇄 0~1 + 정산 확인
  MAX_CHOICES_PER_SCENE: 2,
  DEFAULT_COOLDOWN_WEEKS: 8,
  DEFAULT_MAX_TRIGGERS: 3,
});

export const ALL_POOL_CATEGORIES = Object.freeze(['event', 'dream', 'festival', 'encounter', 'album', 'cutscene']);

/* =========================================================================
 * P0-4. 주간 페이싱 가드
 * ========================================================================= */

export function createWeeklyPacing(week = 1) {
  return {
    week,
    forcedChainCount: 0,
    forcedChainIds: [],
    touches: { ap: 0, care: 0, story: 0, settle: 0 },
    // v2.5 — 실제 화면 터치(열기·닫기·건너뛰기·정산·다음 주 시작 포함) 별도 계측
    actualTouches: 0,
    touchLog: [],
    skippedThisWeek: false,
    skipped: 0,
  };
}

export function ensureWeeklyPacingState(state, week = null) {
  const w = week ?? state?.week ?? 1;
  if (!state.weeklyPacing || typeof state.weeklyPacing !== 'object' || state.weeklyPacing.week !== w) {
    state.weeklyPacing = createWeeklyPacing(w);
  }
  const p = state.weeklyPacing;
  if (!p.touches || typeof p.touches !== 'object') p.touches = { ap: 0, care: 0, story: 0, settle: 0 };
  for (const k of ['ap', 'care', 'story', 'settle']) p.touches[k] = Number(p.touches[k]) || 0;
  p.forcedChainCount = Number(p.forcedChainCount) || 0;
  if (!Array.isArray(p.forcedChainIds)) p.forcedChainIds = [];
  if (!Array.isArray(p.touchLog)) p.touchLog = [];
  p.actualTouches = Number(p.actualTouches) || p.touchLog.length;
  p.skippedThisWeek = !!p.skippedThisWeek;
  p.skipped = Number(p.skipped) || 0;
  return p;
}

export function getTotalWeeklyTouches(state, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  return p.touches.ap + p.touches.care + p.touches.story + p.touches.settle;
}

/** 이번 주에 강제 스토리 연쇄를 하나 더 띄울 수 있는가 (최대 1개 + 터치 예산 8 이하) */
export function canTriggerForcedChain(state, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  if (p.skippedThisWeek) {
    return { allowed: false, reason: 'SKIPPED_BY_USER' };
  }
  if (p.forcedChainCount >= PACING_RULES.MAX_FORCED_CHAINS_PER_WEEK) {
    return { allowed: false, reason: 'WEEKLY_CHAIN_CAP_REACHED' };
  }
  if (getTotalWeeklyTouches(state, week) >= PACING_RULES.TARGET_MAX_TOUCHES) {
    return { allowed: false, reason: 'WEEKLY_TOUCH_BUDGET_FULL' };
  }
  return { allowed: true };
}

export function recordForcedChain(state, chainId = null, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  p.forcedChainCount += 1;
  p.touches.story += 1;
  if (chainId) p.forcedChainIds.push(chainId);
  return p;
}

/** 일반 핵심 터치 기록 — 'ap' | 'care' | 'settle' */
export function recordCoreTouch(state, kind, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  if (kind in p.touches) p.touches[kind] += 1;
  return getTotalWeeklyTouches(state, week);
}

export function recordSkip(state, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  p.skipped = (p.skipped || 0) + 1;
  return p.skipped;
}

/** v2.5 — 실제 화면 터치 1회 기록 (열기·닫기·건너뛰기·정산·다음 주 시작 포함) */
export function recordActualTouch(state, kind = 'touch', label = '') {
  const p = ensureWeeklyPacingState(state, state?.week ?? 1);
  p.actualTouches = (Number(p.actualTouches) || 0) + 1;
  p.touchLog.push({ kind, label: label || kind, week: state?.week ?? 1 });
  if (p.touchLog.length > 120) p.touchLog = p.touchLog.slice(-120);
  return p.actualTouches;
}

export function getActualWeeklyTouches(state, week = state?.week ?? 1) {
  const p = ensureWeeklyPacingState(state, week);
  return Number(p.actualTouches) || (Array.isArray(p.touchLog) ? p.touchLog.length : 0);
}

/** 건너뛰기 지원 강제 + 선택지 2개 이하 유지 */
export function normalizeSceneConfig(scene = {}) {
  const rawChoices = Array.isArray(scene.choices) ? scene.choices : [];
  return {
    ...scene,
    skippable: true,
    skipLabel: scene.skipLabel || '건너뛰기 ⏭',
    choices: rawChoices.slice(0, PACING_RULES.MAX_CHOICES_PER_SCENE),
  };
}

/* =========================================================================
 * P1-2. 전 이미지 풀 품종·계절 통합 게이트
 * ========================================================================= */

export function normalizeSeason(season) {
  const map = { 봄: 'spring', spring: 'spring', 여름: 'summer', summer: 'summer', 가을: 'autumn', autumn: 'autumn', fall: 'autumn', 겨울: 'winter', winter: 'winter' };
  return map[String(season || '').toLowerCase()] || 'spring';
}

function toList(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

/**
 * 이미지/이벤트 에셋이 지금 품종·계절 게이트를 통과하는지 검사 (모든 풀 공통).
 * 받아들이는 메타 모양:
 *  · 품종: asset.breed / asset.breeds / asset.breedOnly (스토리 이벤트)
 *  · 계절: asset.season / asset.seasons / asset.conditions.season(s) / asset.seasonAllow
 */
export function isImageAssetAllowed(asset, state = {}) {
  if (!asset) return false;
  const currentBreed = state?.breed || null;
  const currentSeason = normalizeSeason(state?.season);

  // 1) 품종 게이트
  const breedList = [];
  if (asset.breedOnly && asset.breed) breedList.push(asset.breed);
  if (asset.breed) breedList.push(...toList(asset.breed));
  if (asset.breeds) breedList.push(...toList(asset.breeds));
  if (breedList.length && !breedList.includes('all')) {
    if (!currentBreed || !breedList.includes(currentBreed)) return false;
  }

  // 2) 계절 게이트
  const seasonList = [];
  if (asset.season) seasonList.push(...toList(asset.season));
  if (asset.seasons) seasonList.push(...toList(asset.seasons));
  if (asset.conditions?.season) seasonList.push(...toList(asset.conditions.season));
  if (asset.conditions?.seasons) seasonList.push(...toList(asset.conditions.seasons));
  const meaningful = seasonList.filter((s) => s && s !== 'any' && s !== 'all');
  if (meaningful.length) {
    const allowed = meaningful.map((s) => normalizeSeason(s));
    if (!allowed.includes(currentSeason)) return false;
  }
  return true;
}

/** 사건·꿈·축제·조우·앨범·컷신 등 모든 이미지 풀에 같은 게이트 적용 */
export function filterImagePool(pool = [], state = {}, category = 'event', fallbackAsset = null) {
  if (!ALL_POOL_CATEGORIES.includes(category)) {
    throw new Error(`Unsupported pool category: ${category}`);
  }
  const passed = pool.filter((asset) => isImageAssetAllowed(asset, state));
  if (passed.length > 0) return passed;
  return fallbackAsset ? [fallbackAsset] : [];
}

/* =========================================================================
 * P1-3. 통합 쿨다운 트래커 — 사건·꿈·축제·조우 모두 8주 쿨다운 · 회차 최대 3회
 * ========================================================================= */

export function ensureCooldownStore(state) {
  if (!state.cooldownTracker || typeof state.cooldownTracker !== 'object') {
    state.cooldownTracker = {};
  }
  return state.cooldownTracker;
}

export function cooldownKey(entry, category = 'event') {
  const cat = entry?.category || category;
  return `${cat}:${entry?.id}`;
}

/** 꿈('별똥별에 새긴 약속' 등)·조우('은빛 갈기' 등)를 포함해 모든 풀의 출현 가능 여부를 같은 규칙으로 판정 */
export function canTriggerWithCooldown(state, entry, currentWeek = state?.week ?? 1, category = 'event') {
  if (!entry?.id) return { allowed: false, reason: 'INVALID_ENTRY' };
  if (!isImageAssetAllowed(entry, state)) return { allowed: false, reason: 'BREED_OR_SEASON_MISMATCH' };

  const store = ensureCooldownStore(state);
  const key = cooldownKey(entry, category);
  const record = store[key] || { count: 0, lastWeek: -999 };

  const maxTriggers = Math.min(entry.maxTriggers ?? PACING_RULES.DEFAULT_MAX_TRIGGERS, PACING_RULES.DEFAULT_MAX_TRIGGERS);
  const cooldownWeeks = Math.max(entry.cooldownWeeks ?? PACING_RULES.DEFAULT_COOLDOWN_WEEKS, PACING_RULES.DEFAULT_COOLDOWN_WEEKS);

  if (record.count >= maxTriggers) return { allowed: false, reason: 'MAX_TRIGGERS_REACHED', count: record.count };
  const weeksSince = currentWeek - record.lastWeek;
  if (weeksSince < cooldownWeeks) {
    return { allowed: false, reason: 'COOLDOWN_ACTIVE', remainingWeeks: cooldownWeeks - weeksSince, lastWeek: record.lastWeek };
  }
  return { allowed: true, count: record.count };
}

/** 실제 발동했을 때 쿨다운·횟수 기록 */
export function recordCooldownTrigger(state, entry, currentWeek = state?.week ?? 1, category = 'event') {
  if (!entry?.id) return null;
  const store = ensureCooldownStore(state);
  const key = cooldownKey(entry, category);
  const prev = store[key] || { count: 0, lastWeek: -999 };
  store[key] = { count: prev.count + 1, lastWeek: currentWeek };
  return store[key];
}

export function getCooldownRecord(state, entry, category = 'event') {
  const store = ensureCooldownStore(state);
  return store[cooldownKey(entry, category)] || { count: 0, lastWeek: -999 };
}

/** 풀 전체를 게이트·쿨다운·반복 상한으로 거른다 */
export function getAvailablePoolEntries(pool = [], state = {}, currentWeek = state?.week ?? 1, category = 'event') {
  return pool
    .filter((entry) => canTriggerWithCooldown(state, entry, currentWeek, category).allowed)
    .map((entry) => normalizeSceneConfig(entry));
}

export default {
  PACING_RULES,
  ALL_POOL_CATEGORIES,
  createWeeklyPacing,
  ensureWeeklyPacingState,
  getTotalWeeklyTouches,
  canTriggerForcedChain,
  recordForcedChain,
  recordCoreTouch,
  recordSkip,
  recordActualTouch,
  getActualWeeklyTouches,
  normalizeSceneConfig,
  normalizeSeason,
  isImageAssetAllowed,
  filterImagePool,
  ensureCooldownStore,
  cooldownKey,
  canTriggerWithCooldown,
  recordCooldownTrigger,
  getCooldownRecord,
  getAvailablePoolEntries,
};
