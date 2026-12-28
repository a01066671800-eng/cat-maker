// azit_decor_ui_v34.js
// 〈길냥이 메이커 v3.4〉 아지트 소품 배치 모달 UI & 4계절 육아 쉼터 배경 연동
// (대선(@daeseon9) 님 개인 비서 모듈 원문 기반 · v2_rebuild 상점 소품·에셋 경로에 맞춰 통합)
// Vanilla JS ES Module

import {
  AZIT_SHOP_PROP_CATALOG,
  AZIT_PROP_CATALOG,
  PROP_SLOTS,
  ensureAzitPropState,
  togglePlacedProp,
  propSlotGroupOf,
} from '../stage/azit_prop_placement_v34.js';
// v4.3 — 아지트 3단계 업그레이드 체인(잠자리·놀이터·밥·물) 진행도 UI
import {
  AZIT_UPGRADE_CHAINS_V43,
  upgradeChainOfProp,
  getUpgradeChainProgress,
} from '../data/azit_upgrade_chains_v43.js';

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

/* ---- v4.2.2 상단 아지트 미리보기 + 놓아보기 ---- */
.v34-decor-sheet { max-height: 88vh; }
.v422-azit-preview { position: relative; flex-shrink: 0; margin: 10px 14px 0; border-radius: 16px; overflow: hidden; border: 1.5px solid rgba(209,171,132,.6); background: #f3e7d2; box-shadow: 0 3px 10px rgba(90,60,30,.1); }
.v422-azit-scene { position: relative; width: 100%; height: 208px; overflow: hidden; }
.v422-azit-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 72%; pointer-events: none; }
.v422-azit-cat { position: absolute; transform: translateX(-50%); pointer-events: none; filter: drop-shadow(0 4px 4px rgba(50,30,10,.22)); z-index: 3; }
.v422-azit-props { position: absolute; inset: 0; pointer-events: none; z-index: 4; }
.v422-preview-prop { position: absolute; transform: translate(-50%,-100%); display: block; pointer-events: none; filter: drop-shadow(0 2px 2px rgba(50,30,15,.25)); }
.v422-preview-prop.is-hanging { transform: translate(-50%, 0); }
.v422-preview-prop.is-preview { animation: v422Glow 0.95s ease-in-out infinite alternate; z-index: 6; }
.v422-preview-prop.is-preview-emoji { font-size: 26px; }
@keyframes v422Glow { from { filter: drop-shadow(0 0 2px rgba(245,178,60,.55)); } to { filter: drop-shadow(0 0 9px rgba(245,150,40,.98)); } }
.v422-preview-flash { position: absolute; width: 10px; height: 10px; transform: translate(-50%,-50%); border-radius: 50%; pointer-events: none; z-index: 5; background: radial-gradient(circle, rgba(255,214,120,.55) 0%, rgba(255,214,120,0) 70%); width: 86px; height: 86px; animation: v422Pulse 1.1s ease-in-out infinite alternate; }
@keyframes v422Pulse { from { opacity: .55; } to { opacity: 1; } }
.v422-preview-tag { position: absolute; left: 8px; top: 8px; z-index: 7; font-size: 10.5px; font-weight: 800; color: #6b4d30; background: rgba(255,249,236,.92); border: 1px solid rgba(209,171,132,.7); border-radius: 999px; padding: 2px 8px; }
.v422-preview-bar { display: flex; align-items: center; gap: 6px; padding: 6px 8px; background: linear-gradient(180deg, #fffbf3, #f8eedb); border-top: 1px dashed rgba(209,171,132,.6); }
.v422-preview-bar[hidden] { display: none; }
.v422-preview-badge { flex: 1 1 auto; min-width: 0; font-size: 11px; font-weight: 900; color: #a35a10; line-height: 1.3; }
.v422-preview-badge[hidden] { display: none; }
.v422-preview-badge.is-owned { color: #276848; }
.v422-preview-actions { display: flex; gap: 5px; flex-shrink: 0; }
.v422-preview-actions[hidden] { display: none; }
.v422-preview-actions button { border: none; border-radius: 10px; padding: 6px 10px; font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.v422-preview-actions [data-azit-preview-reset] { background: #f4ead8; color: #5b4632; border: 1px solid #cdb794; }
.v422-preview-actions [data-azit-preview-buy] { background: #3d8b74; color: #fff; }
.v422-preview-actions [data-azit-preview-buy]:disabled { background: #b9aa97; cursor: default; }
.v34-decor-item.is-preview { border-color: #d99a2b; background: #fff8e8; box-shadow: 0 0 0 2px rgba(217,154,43,.22); }
.v34-decor-thumb { width: 40px; height: 40px; border-radius: 10px; background: #f7ebd6; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
.v34-decor-thumb img { width: 100%; height: 100%; object-fit: contain; display: block; }
.v34-decor-btns { display: flex; flex-direction: column; gap: 5px; align-items: stretch; flex-shrink: 0; }
.v34-decor-tryon { padding: 7px 10px; border-radius: 10px; border: 1.2px solid #d9b271; background: #f3e2c2; color: #7a541f; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.v34-decor-tryon.is-on { background: #d99a2b; color: #fff; border-color: #c4871e; }
.v34-decor-toggle:disabled { background: #bfb1a0; border-color: #bfb1a0; color: #fff; cursor: default; }
.v34-decor-foot { padding: 2px 4px 4px; display: flex; justify-content: center; }
.v34-decor-foot button { border: 1px dashed #c9a97a; background: transparent; color: #7a5a3a; border-radius: 10px; padding: 8px 14px; font-size: 12.5px; font-weight: 700; cursor: pointer; }

/* ---- v4.3 아지트 3단계 업그레이드 진행도 ---- */
.v43-upgrades-head { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 1px; margin: 2px 2px 0; }
.v43-upgrades-title { font-size: 13.5px; font-weight: 900; color: #4a2f17; }
.v43-upgrades-sub { font-size: 10px; font-weight: 700; color: #98795a; white-space: normal; }
.v43-chain-card { border-radius: 16px; border: 1.4px solid rgba(209, 171, 132, 0.62); background: linear-gradient(180deg, #fffdf8 0%, #fdf4e4 100%); padding: 10px 10px 8px; display: flex; flex-direction: column; gap: 8px; }
.v43-chain-card.is-max { border-color: #d99a2b; box-shadow: 0 0 0 1.5px rgba(217, 154, 43, 0.18); }
.v43-chain-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.v43-chain-name { font-size: 13px; font-weight: 900; color: #3f2b1d; }
.v43-chain-lv { font-size: 10.5px; font-weight: 800; color: #a25c13; background: #fff3da; border: 1px solid #e6c382; border-radius: 999px; padding: 2px 8px; white-space: nowrap; }
.v43-tier-track { display: flex; align-items: stretch; gap: 3px; }
.v43-tier-node { flex: 1 1 0; min-width: 0; border-radius: 10px; border: 1px solid #e3d3ba; background: #f6eee0; padding: 5px 3px 5px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1px; }
.v43-tier-node .tn-lv { font-size: 9px; font-weight: 900; color: #8f6a3f; letter-spacing: .2px; }
.v43-tier-node .tn-name { font-size: 9.3px; font-weight: 800; color: #6d5a45; line-height: 1.18; word-break: keep-all; }
.v43-tier-node .tn-ico { font-size: 13px; line-height: 1.1; }
.v43-tier-node.is-owned { background: #eef7e6; border-color: #a8cc8c; }
.v43-tier-node.is-owned .tn-lv { color: #3f7a2e; }
.v43-tier-node.is-owned .tn-name { color: #33572a; }
.v43-tier-node.is-placed { background: #fff1d4; border-color: #d99a2b; box-shadow: 0 0 0 1.5px rgba(217, 154, 43, 0.2); }
.v43-tier-node.is-placed .tn-lv { color: #a25c13; }
.v43-tier-node.is-next { border-style: dashed; border-color: #d0a266; }
.v43-tier-arrow { flex: 0 0 auto; align-self: center; font-size: 11px; font-weight: 900; color: #c3a57f; }
.v43-tier-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px; border-radius: 13px; background: #fffdf9; border: 1px solid rgba(209, 171, 132, 0.45); }
.v43-tier-row.is-placed { background: #fff5e6; border-color: #d97c43; }
.v43-tier-row.is-preview { border-color: #d99a2b; background: #fff8e8; box-shadow: 0 0 0 2px rgba(217, 154, 43, 0.22); }
.v43-tier-row .v34-decor-thumb { width: 42px; height: 42px; }
.v43-tier-tag { display: inline-block; font-size: 9.5px; font-weight: 900; border-radius: 999px; padding: 1px 6px; margin-right: 4px; vertical-align: 1px; }
.v43-tier-tag.lv1 { background: #efe6d8; color: #735f48; }
.v43-tier-tag.lv2 { background: #e2f0d6; color: #35642a; }
.v43-tier-tag.lv3 { background: #ffe9c2; color: #9b5611; }
.v43-tier-tag.deal { background: #ffe0d2; color: #b3451c; }
.v43-tier-name { font-size: 12.8px; font-weight: 800; color: #3f2b1d; }
.v43-tier-desc { margin-top: 2px; font-size: 10.8px; color: #7b604b; line-height: 1.32; }
.v43-tier-btns { display: flex; flex-direction: column; gap: 4px; flex-shrink: 0; }
.v43-tier-btns button { border-radius: 9px; padding: 6px 8px; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }
.v43-tier-btns .v34-decor-toggle { padding: 6px 9px; font-size: 11px; }
.v43-tier-btns .v34-decor-tryon { padding: 6px 8px; font-size: 11px; }
.v43-section-title { margin: 4px 2px 0; font-size: 12.5px; font-weight: 900; color: #5d452e; }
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
/** v4.2.2 — 아지트 소품 수채화 투명 파츠 (무대 azit_stage.js 와 같은 파일) · v4.3 Lv.3 신상 3종 추가 */
export const AZIT_PROP_ART_SRC = Object.freeze({
  cushion: 'assets/art/azit_props/decor_knitted_rug.webp',
  bowl: 'assets/art/azit_props/decor_ceramic_fountain.webp',
  cattower: 'assets/art/azit_props/decor_cat_tower_mini.webp',
  catgrass: 'assets/art/azit_props/decor_catgrass_pot.webp',
  lamp: 'assets/art/azit_props/decor_hanji_lamp.webp',
  wind_chime: 'assets/art/azit_props/decor_wind_chime.webp',
  cloud_blanket: 'assets/art/azit_props/decor_cloud_blanket.webp',
  hammock_tower: 'assets/art/azit_props/decor_hammock_tower.webp',
  spring_fountain: 'assets/art/azit_props/decor_spring_fountain.webp',
});

/** 미리보기 패널에서 소품 가로 폭(px) — 시트 폭 356 기준 · v4.3 Lv.3 신상 3종은 비겹침 실측으로 보정 */
const PREVIEW_PROP_W = Object.freeze({
  cushion: 80, bowl: 68, cattower: 78, catgrass: 50, lamp: 22, wind_chime: 32,
  cloud_blanket: 68, hammock_tower: 46, spring_fountain: 58,
  scratcher: 46, fishing_rod: 40, knit_nest: 72, hammock: 60, hanok_shelter: 80, wood_tower: 78, legend_signboard: 54,
});

/** 미리보기 창(세로) — 무대 844 의 0.42~0.78 구간을 보여 준다 */
const PREVIEW_WIN_TOP = 0.42;
const PREVIEW_WIN_SPAN = 0.36;

/**
 * v4.2.2 — 아지트 꾸미기 모달 (상단 아지트 미리보기 + 미보유/잠김 소품 놓아보기)
 *  · 상점 소품 6종 전부를 목록에 보여 주고, 보유 소품은 [아지트에 놓기/치우기],
 *    미보유 소품은 [👀 놓아보기] + [N🪙 구매].
 *  · [👀 놓아보기] 를 누르면 상단 미리보기(내 아지트 배경 + 내 고양이)와 실제 무대에
 *    소품이 놓인 모습이 강조 표시된다. state.placedProps 는 건드리지 않는다 —
 *    [원래대로]·닫기·[바로 구매] 전에는 실제 배치가 바뀌지 않는다.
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
    getPrice = null,
    onBuy = null,
    initialPreviewId = null,
    catSpriteUrl = null,
    season = null,
    bgBasePath = AZIT_BG_BASE_PATH,
  } = {}
) {
  if (!mountEl) return null;
  injectAzitDecorStyles(mountEl.ownerDocument || document);
  ensureAzitPropState(state);

  const existing = mountEl.querySelector('[data-v34-azit-decor-modal="true"]');
  if (existing) existing.remove();

  const priceOf = (id) => {
    if (typeof getPrice === 'function') return Number(getPrice(id)) || 0;
    const raw = catalog[id] && catalog[id].price;
    return Number(raw) || 0;
  };
  const metaOf = (id) => catalog[id] || AZIT_PROP_CATALOG[id] || null;
  const stageOf = (id) => (AZIT_PROP_CATALOG[id] && AZIT_PROP_CATALOG[id].stageProp) || (metaOf(id) && metaOf(id).stageProp) || id;
  const artOf = (id) => AZIT_PROP_ART_SRC[stageOf(id)] || null;
  const seasonKey = normalizeAzitSeason(season || state.season || 'spring');
  const bgUrl = getAzitShelterBackground(seasonKey, bgBasePath);
  const sprite = catSpriteUrl || `assets/sprites/calico_happy.webp`;

  let previewId = initialPreviewId && metaOf(initialPreviewId) ? initialPreviewId : null;

  const overlay = document.createElement('div');
  overlay.className = 'v34-decor-overlay';
  overlay.setAttribute('data-v34-azit-decor-modal', 'true');

  overlay.innerHTML = `
    <div class="v34-decor-sheet" role="dialog" aria-modal="true" aria-label="아지트 소품 배치">
      <div class="v34-decor-header">
        <h3 class="v34-decor-title">🏡 아지트 꾸미기<span class="v34-decor-count"></span></h3>
        <button type="button" class="v34-decor-close" aria-label="닫기">✕</button>
      </div>
      <div class="v422-azit-preview" data-azit-preview="1">
        <div class="v422-azit-scene" data-azit-preview-scene="1">
          <img class="v422-azit-bg" src="${bgUrl}" alt="내 아지트 배경" draggable="false">
          <img class="v422-azit-cat" src="${sprite}" alt="내 고양이" draggable="false" data-azit-preview-cat="1">
          <div class="v422-azit-props" data-azit-preview-props="1"></div>
        </div>
        <span class="v422-preview-tag">🏡 아지트 미리보기</span>
        <div class="v422-preview-bar" data-azit-preview-bar="1" hidden>
          <span class="v422-preview-badge" data-azit-preview-badge="1" hidden></span>
          <div class="v422-preview-actions" data-azit-preview-actions="1" hidden></div>
        </div>
      </div>
      <div class="v34-decor-body"></div>
    </div>
  `;

  const bodyEl = overlay.querySelector('.v34-decor-body');
  const countEl = overlay.querySelector('.v34-decor-count');
  const sceneEl = overlay.querySelector('[data-azit-preview-scene]');
  const catEl = overlay.querySelector('[data-azit-preview-cat]');
  const propsLayer = overlay.querySelector('[data-azit-preview-props]');
  const badgeEl = overlay.querySelector('[data-azit-preview-badge]');
  const actionsEl = overlay.querySelector('[data-azit-preview-actions]');
  const barEl = overlay.querySelector('[data-azit-preview-bar]');

  /** 무대 좌표(px) → 미리보기 패널 비율 */
  function previewGeom() {
    const worldH = (azitStage && azitStage.worldH) || 844;
    const cb = azitStage && typeof azitStage.getCatBox === 'function' ? azitStage.getCatBox() : null;
    let catLeft = 0.5;
    let catTopPct = ((0.70 * worldH - 156) / worldH - PREVIEW_WIN_TOP) / PREVIEW_WIN_SPAN;
    let catHeightPct = 156 / worldH / PREVIEW_WIN_SPAN;
    if (cb && cb.h) {
      catLeft = (cb.left + cb.w / 2) / 390;
      catTopPct = (cb.top / worldH - PREVIEW_WIN_TOP) / PREVIEW_WIN_SPAN;
      catHeightPct = cb.h / worldH / PREVIEW_WIN_SPAN;
    }
    return { worldH, catLeft, catTopPct, catHeightPct };
  }

  const groupOf = (id) => {
    const meta = AZIT_PROP_CATALOG[id] || metaOf(id) || {};
    return propSlotGroupOf(meta) || stageOf(id);
  };

  function previewPlacedList() {
    if (!previewId) return Array.isArray(state.placedProps) ? state.placedProps.slice() : [];
    const targetGroup = groupOf(previewId);
    const base = (state.placedProps || []).filter((id) => groupOf(id) !== targetGroup);
    return [...base, previewId];
  }

  function syncStageToPreview() {
    if (azitStage && typeof azitStage.setPlacedProps === 'function') {
      azitStage.setPlacedProps(previewPlacedList());
    }
  }

  /** 상단 미리보기 패널 갱신 (배경 위 내 고양이 + 놓인 소품들 + 놓아보기 강조) */
  function renderPreviewPanel() {
    const g = previewGeom();
    catEl.style.left = `${(g.catLeft * 100).toFixed(1)}%`;
    catEl.style.top = `${(g.catTopPct * 100).toFixed(1)}%`;
    catEl.style.height = `${Math.max(18, g.catHeightPct * 100).toFixed(1)}%`;
    propsLayer.innerHTML = '';

    const list = previewPlacedList();
    const seen = new Set();
    for (const id of list) {
      const group = groupOf(id);
      if (seen.has(group)) continue;
      seen.add(group);
      const stageProp = stageOf(id);
      const meta = AZIT_PROP_CATALOG[id] || metaOf(id) || {};
      const slotKey = meta.slot || 'left_front';
      const slot = PROP_SLOTS[slotKey] || PROP_SLOTS.left_front;
      const isPrev = !!previewId && id === previewId;
      // v4.2.3 — 실제 아지트 무대와 같은 좌표계(세로 0.42~0.78 구간 = 미리보기 0~100%)로 맞춘다.
      //   서 있는 소품은 바닥선(translate -100%)에, 처마에 매다는 소품은 윗선(translate 0)에 걸어 방석·전망대가 겹치지 않는다.
      const topPct = Math.max(4, Math.min(98, ((slot.yRatio - PREVIEW_WIN_TOP) / PREVIEW_WIN_SPAN) * 100));
      const leftPct = slot.xRatio * 100;

      const art = artOf(id);
      let node;
      if (art) {
        node = document.createElement('img');
        node.src = art;
        node.alt = meta.name || id;
        node.draggable = false;
        node.style.width = `${Math.round((PREVIEW_PROP_W[stageProp] || 60) * 0.86)}px`;
        node.style.height = 'auto';
      } else {
        node = document.createElement('span');
        node.textContent = meta.icon || '🧺';
        node.style.fontSize = '26px';
      }
      node.className = `v422-preview-prop${art ? '' : ' is-preview-emoji'}${slot.hanging ? ' is-hanging' : ''}${isPrev ? ' is-preview' : ''}`;
      node.dataset.previewProp = id;
      node.style.left = `${leftPct.toFixed(1)}%`;
      node.style.top = `${topPct.toFixed(1)}%`;
      node.style.zIndex = String(isPrev ? 7 : 4);
      propsLayer.appendChild(node);

      if (isPrev) {
        const flash = document.createElement('div');
        flash.className = 'v422-preview-flash';
        flash.dataset.previewFlash = id;
        flash.style.left = `${leftPct.toFixed(1)}%`;
        flash.style.top = `${(topPct - (slot.hanging ? -10 : 9)).toFixed(1)}%`;
        propsLayer.appendChild(flash);
      }
    }

    // 배지 + [원래대로]/[바로 구매]
    const acc = previewId ? metaOf(previewId) : null;
    if (!acc) {
      barEl.hidden = true;
      badgeEl.hidden = true;
      badgeEl.textContent = '';
      actionsEl.hidden = true;
      actionsEl.innerHTML = '';
      return;
    }
    barEl.hidden = false;
    const owned = (state.ownedProps || []).includes(previewId);
    const price = priceOf(previewId);
    const coins = Number(state.coins) || 0;
    badgeEl.hidden = false;
    badgeEl.className = `v422-preview-badge${owned ? ' is-owned' : ''}`;
    badgeEl.textContent = owned ? `👀 놓아보기 중 — 보유 중 (${acc.name})` : `👀 놓아보기 중 (구매 전 · ${acc.name})`;

    actionsEl.hidden = false;
    actionsEl.innerHTML = '';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.dataset.azitPreviewReset = '1';
    resetBtn.textContent = '원래대로';
    resetBtn.addEventListener('click', () => {
      previewId = null;
      syncStageToPreview();
      renderAll();
    });
    actionsEl.appendChild(resetBtn);

    if (!owned) {
      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.dataset.azitPreviewBuy = previewId;
      buyBtn.dataset.price = String(price);
      buyBtn.disabled = coins < price;
      buyBtn.textContent = coins >= price ? `바로 구매 (${price}🪙)` : `엽전 부족 (${price}🪙)`;
      buyBtn.addEventListener('click', () => {
        if (buyBtn.disabled) return;
        buyProp(previewId);
      });
      actionsEl.appendChild(buyBtn);
    }
  }

  function buyProp(propId) {
    if (typeof onBuy !== 'function') {
      if (typeof onOpenShop === 'function') onOpenShop(state);
      return;
    }
    const res = onBuy(propId);
    const handle = (r) => {
      if (r && r.ok === false) {
        if (typeof onToast === 'function') onToast(r.message || r.toastMessage || '지금은 살 수 없어요.');
        return;
      }
      previewId = null;
      if (r && r.toastMessage && typeof onToast === 'function') onToast(r.toastMessage);
      syncStageToPreview();
      renderAll();
      if (typeof onUpdate === 'function') onUpdate(r);
    };
    if (res && typeof res.then === 'function') res.then(handle);
    else handle(res);
  }

  function tierBasePriceOf(id) {
    const chain = upgradeChainOfProp(id);
    if (!chain) return 0;
    const t = chain.tiers.find((x) => x.id === id);
    return t ? Number(t.price) || 0 : 0;
  }

  /** 소품 1행(보유=놓기/치우기 · 미보유=구매 · 놓아보기) — 체인 행/장식 행 공용 */
  function makeDecorRow(id, { showChainDeal = false } = {}) {
    const item = metaOf(id);
    if (!item) return null;
    const owned = (state.ownedProps || []).includes(id);
    const isPlaced = (state.placedProps || []).includes(id);
    const isPreviewing = previewId === id;
    const price = priceOf(id);
    const basePrice = tierBasePriceOf(id);
    const chain = upgradeChainOfProp(id);
    const tier = chain ? (chain.tiers.find((x) => x.id === id) || {}).tier : 0;
    const coins = Number(state.coins) || 0;
    const row = document.createElement('div');
    row.className = `v34-decor-item v43-tier-row${isPlaced ? ' is-placed' : ''}${isPreviewing ? ' is-preview' : ''}`;
    row.dataset.propId = id;
    row.dataset.tier = tier ? String(tier) : '';
    row.dataset.placed = isPlaced ? '1' : '0';
    row.dataset.owned = owned ? '1' : '0';
    row.dataset.previewing = isPreviewing ? '1' : '0';
    row.dataset.price = String(price);

    const art = artOf(id);
    const thumb = art
      ? `<img src="${art}" alt="${item.name}" draggable="false">`
      : `<span>${item.icon || '🧺'}</span>`;
    const lvTag = tier ? `<span class="v43-tier-tag lv${tier}">Lv.${tier}</span>` : '';
    const dealTag = showChainDeal && !owned && basePrice > 0 && price < basePrice
      ? `<span class="v43-tier-tag deal" data-upgrade-deal="${id}">Lv.2 보유 -${Math.round((1 - price / basePrice) * 100)}%</span>`
      : '';
    row.innerHTML = `
      <div class="v34-decor-info">
        <span class="v34-decor-thumb">${thumb}</span>
        <div>
          <div class="v43-tier-name">${lvTag}${item.name}${dealTag ? ' ' + dealTag : ''}</div>
          <div class="v43-tier-desc">${item.description || item.desc || '아지트에 놓을 수 있는 아늑한 소품'}</div>
        </div>
      </div>
      <div class="v43-tier-btns"></div>
    `;
    const btns = row.querySelector('.v43-tier-btns');

    if (owned) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = `v34-decor-toggle${isPlaced ? ' is-remove' : ''}`;
      toggle.dataset.azitToggle = id;
      toggle.textContent = isPlaced ? '치우기' : '아지트에 놓기';
      toggle.addEventListener('click', () => {
        const res = togglePlacedProp(state, id);
        if (!res.ok) {
          if (typeof onToast === 'function') onToast(res.message || '지금은 바꿀 수 없어요.');
          return;
        }
        if (previewId && groupOf(previewId) === groupOf(id)) previewId = null;
        syncPlacedPropsToStage(state, azitStage, onUpdate, res);
        if (typeof onToast === 'function' && res.toastMessage) onToast(res.toastMessage);
        renderAll();
      });
      btns.appendChild(toggle);
    } else {
      const buy = document.createElement('button');
      buy.type = 'button';
      buy.className = 'v34-decor-toggle';
      buy.dataset.azitBuy = id;
      buy.dataset.price = String(price);
      buy.disabled = coins < price;
      buy.textContent = coins >= price ? `${price}🪙 구매` : `엽전 부족 (${price}🪙)`;
      buy.addEventListener('click', () => {
        if (buy.disabled) return;
        buyProp(id);
      });
      btns.appendChild(buy);
    }

    const tryBtn = document.createElement('button');
    tryBtn.type = 'button';
    tryBtn.className = `v34-decor-tryon${isPreviewing ? ' is-on' : ''}`;
    tryBtn.dataset.azitTryon = id;
    tryBtn.textContent = isPreviewing ? '👀 놓아보는 중' : '👀 놓아보기';
    tryBtn.addEventListener('click', () => {
      previewId = id;
      syncStageToPreview();
      renderAll();
    });
    btns.appendChild(tryBtn);
    return row;
  }

  /** v4.3 — 업그레이드 체인 카드: Lv.1 → Lv.2 → Lv.3 진행도 트랙 + 단계별 행 */
  function buildChainCard(chain) {
    const prog = getUpgradeChainProgress(state, chain.id);
    const card = document.createElement('div');
    card.className = `v43-chain-card${prog.highestOwnedTier >= 3 ? ' is-max' : ''}`;
    card.dataset.upgradeChain = chain.id;
    card.dataset.highestTier = String(prog.highestOwnedTier);
    card.dataset.placedTier = String(prog.placedTier);
    card.dataset.nextTier = prog.nextTier ? String(prog.nextTier) : '';

    const head = document.createElement('div');
    head.className = 'v43-chain-head';
    head.innerHTML = `<span class="v43-chain-name">${chain.icon} ${chain.label} 업그레이드</span>
      <span class="v43-chain-lv" data-chain-level="${chain.id}">Lv.${prog.placedTier}/3 배치 · 최고 보유 Lv.${prog.highestOwnedTier}${prog.highestOwnedTier >= 3 ? ' 🏆' : ''}</span>`;
    card.appendChild(head);

    const track = document.createElement('div');
    track.className = 'v43-tier-track';
    track.dataset.tierTrack = chain.id;
    chain.tiers.forEach((t, idx) => {
      if (idx > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'v43-tier-arrow';
        arrow.textContent = '→';
        track.appendChild(arrow);
      }
      const ownedTier = !!prog.owned[t.tier];
      const placedTier = prog.placedTier === t.tier;
      const isNext = prog.nextTier === t.tier;
      const node = document.createElement('div');
      node.className = `v43-tier-node${ownedTier ? ' is-owned' : ''}${placedTier ? ' is-placed' : ''}${isNext ? ' is-next' : ''}`;
      node.dataset.tierNode = String(t.tier);
      node.dataset.tierId = t.id || '';
      node.dataset.owned = ownedTier ? '1' : '0';
      node.dataset.placed = placedTier ? '1' : '0';
      node.innerHTML = `<span class="tn-lv">Lv.${t.tier}${t.tier === 1 ? ' 기본' : ''}</span><span class="tn-ico">${t.icon || chain.icon}</span><span class="tn-name">${t.name}</span>`;
      track.appendChild(node);
    });
    card.appendChild(track);

    for (const t of chain.tiers.filter((x) => x.id)) {
      const row = makeDecorRow(t.id, { showChainDeal: true });
      if (row) card.appendChild(row);
    }
    return card;
  }

  function renderList() {
    bodyEl.innerHTML = '';
    ensureAzitPropState(state);
    const ownedList = (state.ownedProps || []).filter((id) => !!metaOf(id));
    // 목록 = 3단계 업그레이드 체인 3종(잠자리·놀이터·밥·물) + 장식 소품 3종 + 보유 중인 소품 (대형 목표 5종은 '아지트 목표' 탭에서 다룬다)
    const shopIds = Object.keys(catalog).filter((id) => id.startsWith('decor_'));
    const shownIds = new Set(AZIT_UPGRADE_CHAINS_V43.flatMap((c) => c.tiers.filter((t) => t.id).map((t) => t.id)));
    countEl.textContent = `보유 ${ownedList.length}종 · 배치 ${(state.placedProps || []).length}종`;

    const head = document.createElement('div');
    head.className = 'v43-upgrades-head';
    head.innerHTML = `<span class="v43-upgrades-title">🏡 아지트 3단계 업그레이드</span><span class="v43-upgrades-sub">Lv.1 → Lv.2 → Lv.3 · Lv.2 보유 시 Lv.3 20% 할인 · Lv.2~3 보유 효과는 사슬별 최고 단계 1개 적용</span>`;
    bodyEl.appendChild(head);
    for (const chain of AZIT_UPGRADE_CHAINS_V43) {
      bodyEl.appendChild(buildChainCard(chain));
    }

    const decorIds = Array.from(new Set([...shopIds, ...ownedList])).filter((id) => !shownIds.has(id) && metaOf(id));
    if (decorIds.length) {
      const title = document.createElement('div');
      title.className = 'v43-section-title';
      title.textContent = '🪴 장식 소품 — 기존 3종 그대로 유지';
      bodyEl.appendChild(title);
      for (const id of decorIds) {
        const row = makeDecorRow(id);
        if (row) bodyEl.appendChild(row);
      }
    }

    if (typeof onOpenShop === 'function') {
      const foot = document.createElement('div');
      foot.className = 'v34-decor-foot';
      const shopBtn = document.createElement('button');
      shopBtn.type = 'button';
      shopBtn.dataset.azitOpenShop = '1';
      shopBtn.textContent = '🛍️ 상점에서 소품 더 보기';
      shopBtn.addEventListener('click', () => {
        closeModal();
        onOpenShop(state);
      });
      foot.appendChild(shopBtn);
      bodyEl.appendChild(foot);
    }
  }

  function renderAll() {
    renderPreviewPanel();
    renderList();
  }

  const closeModal = () => {
    // 놓아보기 중이었다면 실제 배치로 무대를 되돌린다 (미리보기가 저장되지 않게)
    previewId = null;
    syncStageToPreview();
    overlay.remove();
    if (typeof onClose === 'function') onClose(state.placedProps);
  };

  overlay.querySelector('.v34-decor-close')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  renderAll();
  syncStageToPreview();
  mountEl.appendChild(overlay);

  return {
    close: closeModal,
    refresh: renderAll,
    getPreviewId: () => previewId,
  };
}

export default {
  AZIT_SHELTER_BACKGROUNDS,
  EXPLORE_ALLEY_BACKGROUNDS,
  DEFAULT_AZIT_PROPS_CATALOG,
  AZIT_BG_BASE_PATH,
  AZIT_PROP_ART_SRC,
  normalizeAzitSeason,
  getAzitShelterBackground,
  getExploreAlleyBackground,
  preloadAzitShelterBackgrounds,
  bindAzitShelterBackground,
  injectAzitDecorStyles,
  openAzitDecorModal,
};
