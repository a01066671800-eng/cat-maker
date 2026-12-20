// azit_decor_ui_v34.js
// 〈길냥이 메이커 v3.4〉 아지트 소품 배치 모달 UI & 4계절 육아 쉼터 배경 연동
// (대선(@daeseon9) 님 개인 비서 모듈 원문 기반 · v2_rebuild 상점 소품·에셋 경로에 맞춰 통합)
// Vanilla JS ES Module

import {
  AZIT_SHOP_PROP_CATALOG,
  ensureAzitPropState,
  togglePlacedProp,
} from '../stage/azit_prop_placement_v34.js';

/* =========================================================================
 * 1. 배경 에셋 분리 정의 (아지트 육아 쉼터 vs 동네 탐험 골목)
 * ========================================================================= */

/** 아지트 전용 4계절 육아 비밀 쉼터 수채화 배경 (assets/art/bg/ 아래 실제 파일) */
export const AZIT_SHELTER_BACKGROUNDS = Object.freeze({
  spring: 'bg_azit_shelter_spring.webp',
  summer: 'bg_azit_shelter_summer.webp',
  autumn: 'bg_azit_shelter_autumn.webp',
  winter: 'bg_azit_shelter_winter.webp',
});

/** 동네 탐험(골목길·사건·미니게임) 전용 — 아지트와 완전 분리해 유지한다 */
export const EXPLORE_ALLEY_BACKGROUNDS = Object.freeze({
  spring: 'bg_alley_spring.webp',
  summer: 'bg_alley_summer.webp',
  autumn: 'bg_alley_autumn.webp',
  winter: 'bg_alley_winter.webp',
});

/** 아지트 소품 배치 모달 기본 카탈로그 — 상점에서 실제로 파는 아지트 소품 6종 */
export const DEFAULT_AZIT_PROPS_CATALOG = AZIT_SHOP_PROP_CATALOG;

export const AZIT_BG_BASE_PATH = 'assets/art/bg/';

export function normalizeAzitSeason(season = 'spring') {
  const s = String(season || 'spring').toLowerCase();
  if (s === 'fall') return 'autumn';
  return ['spring', 'summer', 'autumn', 'winter'].includes(s) ? s : 'spring';
}

function joinAssetPath(basePath = AZIT_BG_BASE_PATH, fileName = '') {
  const cleanBase = String(basePath || '').replace(/\/+$/, '');
  return cleanBase ? `${cleanBase}/${fileName}` : fileName;
}

/** 아지트 전용 4계절 육아 쉼터 배경 경로 반환 */
export function getAzitShelterBackground(season = 'spring', basePath = AZIT_BG_BASE_PATH) {
  const key = normalizeAzitSeason(season);
  return joinAssetPath(basePath, AZIT_SHELTER_BACKGROUNDS[key]);
}

/** 동네 탐험 전용 기존 골목 배경 경로 반환 (아지트와 분리 유지) */
export function getExploreAlleyBackground(season = 'spring', basePath = AZIT_BG_BASE_PATH) {
  const key = normalizeAzitSeason(season);
  return joinAssetPath(basePath, EXPLORE_ALLEY_BACKGROUNDS[key]);
}

/* =========================================================================
 * 2. 4계절 쉼터 배경 프리로더 & azit_stage.js 부드러운 전환 연동
 * ========================================================================= */

const shelterImageCache = new Map();

export function preloadAzitShelterBackgrounds(basePath = AZIT_BG_BASE_PATH) {
  const seasons = Object.keys(AZIT_SHELTER_BACKGROUNDS);
  return Promise.all(
    seasons.map((season) => {
      const src = getAzitShelterBackground(season, basePath);
      if (shelterImageCache.has(src)) {
        return Promise.resolve(shelterImageCache.get(src));
      }
      return new Promise((resolve) => {
        if (typeof Image === 'undefined') {
          resolve(null);
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          shelterImageCache.set(src, img);
          resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = src;
      });
    })
  );
}

/**
 * azit_stage.js 인스턴스에 4계절 육아 쉼터 배경 크로스페이드 렌더러를 연동
 *  · stage.setShelterSeason(season)       → 계절 전환
 *  · stage.drawShelterBackground(...)     → (Canvas 2D 직접 렌더 호환)
 *  · stage.getShelterBackgroundSrc()      → 현재 계절 배경 경로
 */
export function bindAzitShelterBackground(
  azitStage,
  { initialSeason = 'spring', basePath = AZIT_BG_BASE_PATH, fadeDurationMs = 450 } = {}
) {
  let currentSeason = normalizeAzitSeason(initialSeason);

  const loadSeasonImage = (season) => {
    const key = normalizeAzitSeason(season);
    const src = getAzitShelterBackground(key, basePath);
    if (shelterImageCache.has(src)) {
      return Promise.resolve(shelterImageCache.get(src));
    }
    return new Promise((resolve) => {
      if (typeof Image === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        shelterImageCache.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  };

  const applySeason = async (nextSeason) => {
    const normalized = normalizeAzitSeason(nextSeason);
    currentSeason = normalized;
    const nextImg = await loadSeasonImage(normalized);
    const src = getAzitShelterBackground(normalized, basePath);

    if (azitStage && typeof azitStage.setBackgroundImage === 'function' && nextImg) {
      azitStage.setBackgroundImage(nextImg, { season: normalized, src, fadeDurationMs });
    } else if (azitStage && typeof azitStage.setSeason === 'function') {
      azitStage.setSeason(normalized);
    }

    return src;
  };

  // 초기 계절 즉시 로드
  applySeason(currentSeason);

  if (azitStage && typeof azitStage === 'object') {
    azitStage.setShelterSeason = applySeason;
    azitStage.getShelterBackgroundSrc = () => getAzitShelterBackground(currentSeason, basePath);
  }

  return {
    getSeason: () => currentSeason,
    setShelterSeason: applySeason,
    getShelterBackgroundSrc: () => getAzitShelterBackground(currentSeason, basePath),
  };
}

/* =========================================================================
 * 3. 스타일 주입 (아지트 소품 배치 시트/모달)
 * ========================================================================= */

const DECOR_UI_CSS = `
.v34-decor-overlay {
  position: fixed;
  inset: 0;
  z-index: 9700;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(28, 20, 14, 0.54);
  backdrop-filter: blur(3px);
}

@media (min-width: 520px) {
  .v34-decor-overlay {
    align-items: center;
    padding: 18px;
  }
}

.v34-decor-sheet {
  position: relative;
  width: 100%;
  max-width: 400px;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
  border-radius: 22px 22px 0 0;
  background: linear-gradient(180deg, #fffaf2 0%, #fff3e2 100%);
  border: 1px solid rgba(209, 171, 132, 0.6);
  box-shadow: 0 -10px 36px rgba(32, 22, 16, 0.22);
  color: #4a3525;
  overflow: hidden;
}

@media (min-width: 520px) {
  .v34-decor-sheet {
    border-radius: 22px;
  }
}

.v34-decor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px 12px;
  border-bottom: 1px solid rgba(209, 171, 132, 0.35);
}

.v34-decor-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 800;
  color: #3f2b1d;
}

.v34-decor-count {
  margin-left: 8px;
  font-size: 11.5px;
  font-weight: 700;
  color: #8a6a4a;
}

.v34-decor-close {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 999px;
  background: rgba(92, 68, 51, 0.1);
  color: #5c4433;
  font-size: 15px;
  cursor: pointer;
}

.v34-decor-body {
  padding: 14px 16px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.v34-decor-empty {
  padding: 28px 14px 20px;
  text-align: center;
}

.v34-decor-empty-msg {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.55;
  color: #6b513e;
  font-weight: 600;
}

.v34-decor-shop-btn {
  padding: 11px 18px;
  border: none;
  border-radius: 13px;
  background: #d97c43;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.v34-decor-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 13px;
  border-radius: 15px;
  background: #fffdf9;
  border: 1px solid rgba(209, 171, 132, 0.45);
}

.v34-decor-item.is-placed {
  background: #fff5e6;
  border-color: #d97c43;
}

.v34-decor-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.v34-decor-icon {
  font-size: 24px;
  line-height: 1;
  flex-shrink: 0;
}

.v34-decor-name {
  font-size: 14px;
  font-weight: 700;
  color: #3f2b1d;
}

.v34-decor-desc {
  margin-top: 2px;
  font-size: 12px;
  color: #7b604b;
}

.v34-decor-toggle {
  flex-shrink: 0;
  padding: 8px 12px;
  border-radius: 11px;
  border: 1px solid rgba(217, 124, 67, 0.55);
  background: #d97c43;
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}

.v34-decor-toggle.is-remove {
  background: #fff;
  color: #8c5a37;
  border-color: rgba(140, 90, 55, 0.35);
}
`;

export function injectAzitDecorStyles(doc = document) {
  if (!doc?.head || doc.getElementById('v34-azit-decor-styles')) return;
  const style = doc.createElement('style');
  style.id = 'v34-azit-decor-styles';
  style.textContent = DECOR_UI_CSS;
  doc.head.appendChild(style);
}

/* =========================================================================
 * 4. 아지트 소품 배치 상태 동기화 & 모달/시트 UI
 * ========================================================================= */

function extractOwnedAzitProps(state = {}, catalog = DEFAULT_AZIT_PROPS_CATALOG) {
  ensureAzitPropState(state);
  const uniqueIds = Array.from(new Set(state.ownedProps || []));
  return uniqueIds
    .filter((id) => Boolean(catalog[id]))
    .map((id) => {
      const meta = catalog[id];
      return {
        id,
        name: meta.name || id,
        icon: meta.icon || '🧺',
        desc: meta.description || meta.desc || '아지트에 놓을 수 있는 아늑한 소품',
      };
    });
}

function syncPlacedPropsToStage(state, azitStage, onUpdate, res = null) {
  const placed = Array.isArray(state.placedProps) ? [...state.placedProps] : [];
  if (azitStage && typeof azitStage.setPlacedProps === 'function') {
    azitStage.setPlacedProps(placed);
  } else if (azitStage && typeof azitStage.setProps === 'function') {
    azitStage.setProps(placed);
  }
  if (typeof onUpdate === 'function') {
    onUpdate(placed, state, res);
  }
}

/**
 * 아지트 소품 배치 모달
 *  · 상점에서 구매 완료한 소품(ownedProps)만 목록에 뜬다
 *  · [아지트에 놓기] / [치우기] 토글 → state.placedProps · azitStage 실시간 반영
 *  · 미구매 시 안내 문구 + [상점 바로가기] 버튼
 */
export function openAzitDecorModal(
  state = {},
  {
    mountEl = document.body,
    catalog = DEFAULT_AZIT_PROPS_CATALOG,
    azitStage = null,
    onOpenShop = null,
    onUpdate = null,
    onToast = null,
    onClose = null,
  } = {}
) {
  if (!mountEl) return null;
  injectAzitDecorStyles(mountEl.ownerDocument || document);
  ensureAzitPropState(state);

  const existing = mountEl.querySelector('[data-v34-azit-decor-modal="true"]');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'v34-decor-overlay';
  overlay.setAttribute('data-v34-azit-decor-modal', 'true');

  overlay.innerHTML = `
    <div class="v34-decor-sheet" role="dialog" aria-modal="true" aria-label="아지트 소품 배치">
      <div class="v34-decor-header">
        <h3 class="v34-decor-title">🏡 아지트 꾸미기<span class="v34-decor-count"></span></h3>
        <button type="button" class="v34-decor-close" aria-label="닫기">✕</button>
      </div>
      <div class="v34-decor-body"></div>
    </div>
  `;

  const bodyEl = overlay.querySelector('.v34-decor-body');
  const countEl = overlay.querySelector('.v34-decor-count');

  const closeModal = () => {
    overlay.remove();
    if (typeof onClose === 'function') onClose(state.placedProps);
  };

  overlay.querySelector('.v34-decor-close')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  const renderList = () => {
    bodyEl.innerHTML = '';
    ensureAzitPropState(state);
    const ownedList = extractOwnedAzitProps(state, catalog);
    countEl.textContent = `보유 ${ownedList.length}종 · 배치 ${state.placedProps.length}종`;

    if (ownedList.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'v34-decor-empty';
      emptyBox.innerHTML = `
        <p class="v34-decor-empty-msg">상점에서 아늑한 소품을 사면 여기에 놓을 수 있어요</p>
        <button type="button" class="v34-decor-shop-btn">상점 바로가기</button>
      `;
      emptyBox.querySelector('.v34-decor-shop-btn')?.addEventListener('click', () => {
        closeModal();
        if (typeof onOpenShop === 'function') onOpenShop(state);
      });
      bodyEl.appendChild(emptyBox);
      return;
    }

    for (const item of ownedList) {
      const isPlaced = state.placedProps.includes(item.id);
      const row = document.createElement('div');
      row.className = `v34-decor-item${isPlaced ? ' is-placed' : ''}`;
      row.dataset.propId = item.id;
      row.dataset.placed = isPlaced ? '1' : '0';
      row.innerHTML = `
        <div class="v34-decor-info">
          <span class="v34-decor-icon">${item.icon}</span>
          <div>
            <div class="v34-decor-name">${item.name}</div>
            <div class="v34-decor-desc">${item.desc}</div>
          </div>
        </div>
        <button type="button" class="v34-decor-toggle${isPlaced ? ' is-remove' : ''}">
          ${isPlaced ? '치우기' : '아지트에 놓기'}
        </button>
      `;

      row.querySelector('.v34-decor-toggle')?.addEventListener('click', () => {
        const res = togglePlacedProp(state, item.id);
        if (!res.ok) {
          if (typeof onToast === 'function') onToast(res.message || '지금은 바꿀 수 없어요.');
          return;
        }
        syncPlacedPropsToStage(state, azitStage, onUpdate, res);
        if (typeof onToast === 'function' && res.toastMessage) onToast(res.toastMessage);
        renderList();
      });

      bodyEl.appendChild(row);
    }
  };

  renderList();
  mountEl.appendChild(overlay);

  return {
    close: closeModal,
    refresh: renderList,
  };
}

export default {
  AZIT_SHELTER_BACKGROUNDS,
  EXPLORE_ALLEY_BACKGROUNDS,
  DEFAULT_AZIT_PROPS_CATALOG,
  AZIT_BG_BASE_PATH,
  normalizeAzitSeason,
  getAzitShelterBackground,
  getExploreAlleyBackground,
  preloadAzitShelterBackgrounds,
  bindAzitShelterBackground,
  injectAzitDecorStyles,
  openAzitDecorModal,
};
