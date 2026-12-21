// cat_name_guard_v36.js
// 〈길냥이 메이커 2.0〉 v3.6 — 플레이 중 고양이 이름 덮어쓰기 방지 가드
// (알밤2호(@albam2ho9) 님 비서 모듈 cat_name_guard_v36.js 원문을 v2_rebuild 상태 구조에 맞춰 적용)
//
//  · 원인: 이름이 상태에서 빠지거나 비어 있을 때 store.newState 의 기본값 '나비',
//          game_loop_fsm 의 `initialState.catName || "나비"`, 온보딩의 `value || '나비'` 가
//          조용히 이름을 '나비' 로 되돌리고, 그 값이 다시 세이브에 저장되며 영구히 덮어썼다.
//  · 해결: 회차 시작 시 이름을 _lockedCatName 에 잠그고, 로드·저장·복구 경로에서
//          잠긴 이름을 우선 복원한다. 사용자가 직접 이름을 바꾸는 경우(userExplicitRename)만 변경을 허용한다.

export const DEFAULT_FALLBACK_CAT_NAME = '나비';
export const CAT_NAME_MAX_LEN = 8;

/** 화면·세이브에 쓸 이름 정리 (공백 정리 + 8자 제한) */
export function normalizeCatName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, CAT_NAME_MAX_LEN);
}

/** 상태 객체에서 현재 이름을 읽는다 (catName → _lockedCatName → cat.name → name 순) */
export function readCurrentCatName(state) {
  if (!state || typeof state !== 'object') return '';
  const candidates = [state.catName, state._lockedCatName, state.cat && state.cat.name, state.name];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) return val.trim().slice(0, CAT_NAME_MAX_LEN);
  }
  return '';
}

/** 이름을 상태의 모든 별칭 필드에 같은 값으로 쓴다 */
export function writeCatNameEverywhere(state, name) {
  if (!state || typeof state !== 'object' || !name) return;
  state.catName = name;
  if (state.cat && typeof state.cat === 'object') state.cat.name = name;
  if ('name' in state && typeof state.name === 'string') state.name = name;
}

/**
 * 1) 게임 시작·세이브 로드 직후 최초 이름 잠금
 *    - 이미 잠긴 이름(_lockedCatName)이 있으면 그것을 최우선으로 유지한다.
 */
export function lockInitialCatName(state, explicitName = null) {
  if (!state || typeof state !== 'object') return '';
  const resolved =
    normalizeCatName(explicitName) ||
    normalizeCatName(state._lockedCatName) ||
    readCurrentCatName(state) ||
    DEFAULT_FALLBACK_CAT_NAME;
  state._lockedCatName = resolved;
  writeCatNameEverywhere(state, resolved);
  return resolved;
}

/**
 * 2) 이벤트·프리셋·성장 리포트·세이브 마이그레이션 병합 시 이름 덮어쓰기 차단
 *    - userExplicitRename === true 인 경우에만 이름 변경 허용
 */
export function safeApplyCatPatch(state, patch = {}, options = {}) {
  if (!state || typeof state !== 'object') return state;
  if (!patch || typeof patch !== 'object') return state;

  const lockedName = lockInitialCatName(state);
  const { userExplicitRename = false, source = 'unknown' } = options;

  const sanitizedPatch = { ...patch };
  if (patch.cat && typeof patch.cat === 'object') sanitizedPatch.cat = { ...patch.cat };
  if (patch.catName === '' || patch.catName == null) delete sanitizedPatch.catName;

  const incomingName =
    normalizeCatName(sanitizedPatch.cat && sanitizedPatch.cat.name) ||
    normalizeCatName(sanitizedPatch.catName) ||
    normalizeCatName(sanitizedPatch.name) ||
    '';

  if (userExplicitRename && incomingName) {
    state._lockedCatName = incomingName;
    writeCatNameEverywhere(state, incomingName);
  } else {
    if (sanitizedPatch.cat && 'name' in sanitizedPatch.cat) {
      if (sanitizedPatch.cat.name !== lockedName) {
        console.warn(`[cat_name_guard] Blocked cat.name overwrite ("${sanitizedPatch.cat.name}" -> kept "${lockedName}") at ${source}`);
      }
      delete sanitizedPatch.cat.name;
    }
    if ('catName' in sanitizedPatch) {
      if (sanitizedPatch.catName !== lockedName) {
        console.warn(`[cat_name_guard] Blocked catName overwrite ("${sanitizedPatch.catName}" -> kept "${lockedName}") at ${source}`);
      }
      delete sanitizedPatch.catName;
    }
    if ('name' in sanitizedPatch) {
      if (sanitizedPatch.name !== lockedName) {
        console.warn(`[cat_name_guard] Blocked state.name overwrite ("${sanitizedPatch.name}" -> kept "${lockedName}") at ${source}`);
      }
      delete sanitizedPatch.name;
    }
    if ('_lockedCatName' in sanitizedPatch) delete sanitizedPatch._lockedCatName;
  }

  const nextCat = sanitizedPatch.cat ? { ...(state.cat || {}), ...sanitizedPatch.cat } : state.cat;
  Object.assign(state, sanitizedPatch);
  if (nextCat) state.cat = nextCat;
  writeCatNameEverywhere(state, state._lockedCatName);
  return state;
}

/** 3) 주간 진행·세이브 직전 무결성 검사 및 복구 — 이름이 잠긴 값과 다르면 되돌린다 */
export function restoreCatNameIfCorrupted(state) {
  if (!state || typeof state !== 'object') return '';
  const locked = normalizeCatName(state._lockedCatName);
  if (!locked) return lockInitialCatName(state);

  const current = readCurrentCatName(state);
  if (state.catName !== locked) {
    if (current !== locked) {
      console.warn(`[cat_name_guard] Restored corrupted name "${state.catName}" -> "${locked}"`);
    }
    writeCatNameEverywhere(state, locked);
  }
  return locked;
}

/** 4) 개발/QA 중 어느 분기가 이름을 덮어쓰는지 즉시 추적하는 런타임 트랩 (QA 선택 적용) */
export function installCatNameMutationTrap(targetObj, propName = 'catName') {
  if (!targetObj || typeof targetObj !== 'object') return null;
  let internalVal = targetObj[propName];
  let allowExplicitRename = false;
  Object.defineProperty(targetObj, propName, {
    configurable: true,
    enumerable: true,
    get() {
      return internalVal;
    },
    set(nextVal) {
      if (!allowExplicitRename && internalVal && nextVal !== internalVal) {
        console.error(`[cat_name_guard] Unexpected overwrite "${nextVal}" (kept "${internalVal}")`, new Error().stack);
        return;
      }
      internalVal = nextVal;
    },
  });
  return {
    renameExplicitly(newName) {
      const n = normalizeCatName(newName);
      if (!n) return;
      allowExplicitRename = true;
      targetObj[propName] = n;
      allowExplicitRename = false;
    },
  };
}

export default {
  DEFAULT_FALLBACK_CAT_NAME,
  CAT_NAME_MAX_LEN,
  normalizeCatName,
  readCurrentCatName,
  writeCatNameEverywhere,
  lockInitialCatName,
  safeApplyCatPatch,
  restoreCatNameIfCorrupted,
  installCatNameMutationTrap,
};
