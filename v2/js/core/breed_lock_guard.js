// 〈길냥이 메이커 2.0〉 v2.6 P1 — 한 회차 품종 100% 고정 가드
// (대선(@daeseon9) 님 비서 모듈 원문을 v2_rebuild 품종 id·스프라이트 경로에 맞춰 적용)
//
//  · 회차 시작 시 state.breed / state.lockedBreed 를 고정하고, 소품 구매(방석 65엽전 등)나 상태 패치로
//    품종이 덮어써지는 현상을 원천 차단한다.
//  · 사건·컷신·꿈·축제·도감·앨범·미니게임 전 구간에서 내 품종 전용 컷이 없으면 타 품종 fallback 금지.
//    → [품종 무관 배경 + 내 품종 스프라이트(+순수 소품 레이어)] 합성(mode: 'composite')으로 처리한다.

import { BREEDS, breedById } from '../data/breeds.js';

export const CANONICAL_BREEDS = Object.freeze(['cheese', 'mackerel', 'calico', 'tuxedo', 'brown_tabby', 'black', 'white']);

/** v12·모듈 쪽 품종 이름 → v2 품종 id */
const BREED_ALIASES = Object.freeze({
  cheese_tabby: 'cheese',
  치즈태비: 'cheese',
  '치즈 태비': 'cheese',
  치즈: 'cheese',
  주황태비: 'cheese',
  '주황 태비': 'cheese',
  orange_tabby: 'cheese',
  mackerel_tabby: 'mackerel',
  고등어태비: 'mackerel',
  '고등어 태비': 'mackerel',
  고등어: 'mackerel',
  tabby: 'mackerel',
  calico: 'calico',
  삼색이: 'calico',
  tortoiseshell: 'calico',
  tuxedo: 'tuxedo',
  턱시도: 'tuxedo',
  brown_tabby: 'brown_tabby',
  갈색태비: 'brown_tabby',
  '갈색 태비': 'brown_tabby',
  갈색: 'brown_tabby',
  brown: 'brown_tabby',
  all_black: 'black',
  black: 'black',
  까망: 'black',
  cream_white: 'white',
  white: 'white',
  하양: 'white',
  russian_blue: 'white',
  korean_short: 'cheese',
  kitten: 'cheese',
});

/** v2 품종 id → 스프라이트 접두사 (js/data/breeds.js 의 sprite 값과 동일) */
export const BREED_SPRITE_PREFIX = Object.freeze({
  cheese: 'cheese',
  mackerel: 'tabby',
  calico: 'calico',
  tuxedo: 'tuxedo',
  brown_tabby: 'brown',
  black: 'black',
  white: 'white',
});

/** 품종 무관 공통 배경 (v2 골목 아지트) */
export const NEUTRAL_BG_ASSETS = Object.freeze({
  spring: 'assets/art/bg/bg_alley_spring.webp',
  summer: 'assets/art/bg/bg_alley_summer.webp',
  autumn: 'assets/art/bg/bg_alley_autumn.webp',
  winter: 'assets/art/bg/bg_alley_winter.webp',
  azit: 'assets/art/bg/bg_azit_shelter_spring.webp',
  dream: 'assets/art/bg/bg_alley_night.webp',
  festival: 'assets/art/bg/bg_alley_spring.webp',
  event: 'assets/art/bg/bg_alley_spring.webp',
});

/** 품종 id → 내 고양이 스프라이트 경로 (v2 assets/sprites/{sprite}_{cut}.webp) */
export function breedSpriteUrl(breed, cut = 'happy') {
  const id = normalizeBreedKey(breed);
  const prefix = BREED_SPRITE_PREFIX[id] || 'cheese';
  return `assets/sprites/${prefix}_${cut}.webp`;
}

/** artSuffix('cheese' · 'mackerel' · 'brown' …) → v2 품종 id */
export function artSuffixToBreed(suffix) {
  const s = String(suffix || '').trim();
  if (CANONICAL_BREEDS.includes(s)) return s;
  if (s === 'brown') return 'brown_tabby';
  if (s === 'tabby') return 'mackerel';
  return BREED_ALIASES[s] || BREED_ALIASES[s.toLowerCase()] || null;
}

export function normalizeBreedKey(rawBreed) {
  if (!rawBreed) return 'cheese';
  const raw = String(rawBreed).trim();
  if (CANONICAL_BREEDS.includes(raw)) return raw;
  return BREED_ALIASES[raw] || BREED_ALIASES[raw.toLowerCase()] || 'cheese';
}

export function normalizeSeasonKey(season) {
  const s = String(season || '').toLowerCase();
  if (s === '봄' || s === 'spring') return 'spring';
  if (s === '여름' || s === 'summer') return 'summer';
  if (s === '가을' || s === 'autumn' || s === 'fall') return 'autumn';
  if (s === '겨울' || s === 'winter') return 'winter';
  return 'spring';
}

/** 회차 시작 시 품종 100% 고정 초기화 */
export function initRunBreedLock(state, chosenBreed = null) {
  if (!state) return 'cheese';
  const locked = normalizeBreedKey(chosenBreed ?? state.lockedBreed ?? state.breed);
  state.breed = locked;
  state.lockedBreed = locked;
  return locked;
}

/** 현재 고정 품종 조회 (불일치 시 lockedBreed 우선 복원) */
export function getLockedBreed(state = {}) {
  const locked = normalizeBreedKey(state?.lockedBreed || state?.breed);
  if (state && typeof state === 'object') {
    if (state.breed !== locked) state.breed = locked;
    if (state.lockedBreed !== locked) state.lockedBreed = locked;
  }
  return locked;
}

/** 소품 구매·아지트·이벤트 보상 등 어떤 상태 패치가 들어와도 품종 변경을 원천 차단 */
export function guardBreedOnPatch(state, patch = {}) {
  const locked = getLockedBreed(state);
  const safePatch = { ...patch };
  delete safePatch.breed;
  delete safePatch.lockedBreed;
  delete safePatch.catBreed;
  delete safePatch.spriteBreed;
  delete safePatch.catSkin;
  Object.assign(state, safePatch);
  state.breed = locked;
  state.lockedBreed = locked;
  return state;
}

/** 소품 구매 래퍼: 방석(65엽전) 등 구매 시 메인 고양이가 타 품종으로 바뀌는 버그 방지 */
export function purchasePropSafely(state, propItem, deductFn) {
  const locked = getLockedBreed(state);
  const result = typeof deductFn === 'function' ? deductFn(state, propItem) : { ok: true };
  state.breed = locked;
  state.lockedBreed = locked;
  return result;
}

/**
 * 아지트·사건·컷신·꿈·축제·도감·앨범·미니게임 전 구간 통합 비주얼 리졸버
 *  - 현재 품종 전용 이미지가 있으면 사용
 *  - 없으면 타 품종 fallback 절대 금지 → [품종 무관 배경 + 내 품종 스프라이트 (+소품 레이어)] 합성 반환
 */
export function resolveBreedSafeVisual(asset = null, state = {}, context = 'event', cut = 'happy') {
  const lockedBreed = getLockedBreed(state);
  const season = normalizeSeasonKey(state?.season);
  const suffix = state?.artSuffix || (breedById(lockedBreed).artSuffix);

  // 1) 품종별 맵(breedVariants)에 현재 품종 전용 컷이 있는 경우
  if (asset?.breedVariants && asset.breedVariants[lockedBreed]) {
    return { mode: 'illustration', src: asset.breedVariants[lockedBreed], breed: lockedBreed, season, context };
  }
  // 2) 단일 컷이 현재 고정 품종과 100% 일치하는 경우에만 단독 일러스트 허용
  if (asset?.src && asset?.breed && normalizeBreedKey(asset.breed) === lockedBreed) {
    return { mode: 'illustration', src: asset.src, breed: lockedBreed, season, context };
  }
  if (asset?.src && asset?.artSuffix && !asset?.breed && asset.artSuffix === suffix) {
    return { mode: 'illustration', src: asset.src, breed: lockedBreed, season, context };
  }
  // 3) 그 외(전용 컷 부재, 타 품종 컷, 공용 장면): 품종 무관 배경 + 내 품종 스프라이트 합성
  const backgroundSrc =
    asset?.neutralBackgroundSrc ||
    NEUTRAL_BG_ASSETS[context] ||
    NEUTRAL_BG_ASSETS[season] ||
    NEUTRAL_BG_ASSETS.spring;
  return {
    mode: 'composite',
    backgroundSrc,
    spriteSrc: breedSpriteUrl(lockedBreed, cut),
    propOverlaySrc: asset?.propOnlySrc || null,
    breed: lockedBreed,
    season,
    context,
  };
}

/** 도감·앨범·미니게임 목록에서 타 품종 하드코딩 컷이 그대로 노출되지 않도록 일괄 정제 */
export function sanitizeVisualEntriesForBreed(entries = [], state = {}, context = 'encyclopedia') {
  return entries.map((entry) => ({ ...entry, resolvedVisual: resolveBreedSafeVisual(entry, state, context) }));
}

export default {
  CANONICAL_BREEDS,
  BREED_SPRITE_PREFIX,
  NEUTRAL_BG_ASSETS,
  breedSpriteUrl,
  artSuffixToBreed,
  normalizeBreedKey,
  normalizeSeasonKey,
  initRunBreedLock,
  getLockedBreed,
  guardBreedOnPatch,
  purchasePropSafely,
  resolveBreedSafeVisual,
  sanitizeVisualEntriesForBreed,
};
