// v2.4 P0-3 + P1-1 — 상점 단일 가격 소스 & 엽전 밸런스 (대선(@daeseon9)님 비서 모듈을 v2 상점 데이터에 맞춰 적용)
//
//  · UI 에 보이는 가격(getShopDisplayList)과 실제로 차감되는 가격(chargeItem)이
//    오직 이 파일의 SHOP_CATALOG + getItemPrice(id, state) 하나에서만 나온다.
//  · 생존 필수재(사료)는 4엽전으로 부담 없이 유지하고, 앨범 프레임·특별 간식·장난감·아지트 소품을
//    35~180엽전의 선택적 지출처로 다시 매겨 24주·52주 엽전 적체를 해소하고 보상형 광고를 선택적으로 보고 싶게 한다.
//  · v4.2.4 — 고양이 액세서리(꾸미기) 시스템 제거: 아지트 소품·간식·장난감·프레임만 남긴다.
import { SHOP_ITEMS_EXTRA } from '../data/shop_npc_extra_data.js';
// v2.6 P0 — 엽전 반복 소비처(영양 사료·수제 간식·계절 소모품·이웃 선물 키트)를 같은 단일 가격 소스에 넣는다
import { REPEAT_CONSUMABLES, seasonLabelOf } from './food_and_sink_economy.js';
// v4.0 — 엽전 보유 상한 9999 (구역 민원·대형 아지트 목표 180~950엽전 대비) — 상한 값의 단일 소스는 district_requests_and_stories_v40.js
import { COIN_CAP_V40 } from './district_requests_and_stories_v40.js';
// v4.3 — 아지트 3단계 업그레이드(Lv.2 보유 시 Lv.3 20% 업그레이드 할인) 단일 원본
import { getUpgradeDiscountRate } from '../data/azit_upgrade_chains_v43.js';

export const SHOP_CATEGORIES = Object.freeze({
  ESSENTIAL: 'essential', // 생존 필수재 — 저가 유지, 광고 강제 없음
  TREAT: 'treat', // 특별 간식 · 장난감
  FRAME: 'frame', // 추억 앨범 프레임
  PROP: 'prop', // 아지트 소품
});

/** 상점 화면 탭 순서 (소품·간식·장난감·기본·상비 + 앨범 프레임 · v4.2.4 꾸미기 탭 제거) */
export const SHOP_TABS = Object.freeze([
  { id: 'decor', label: '🛋️ 소품' },
  { id: 'consumable', label: '🍥 간식' },
  { id: 'toy', label: '🧶 장난감' },
  { id: 'goods', label: '🍚 기본' },
  { id: 'repeat', label: '🍲 상비' },
  { id: 'frame', label: '🖼️ 앨범 프레임' },
]);

/** v3.6 — 엽전 보유 상한(단일 소스) · v4.0 — 150 → 9999 해제(대형 상점 목표 950엽전까지 저축 가능) */
export const COIN_CAP = COIN_CAP_V40;

/** P1-1 재설계 가격표 — 모든 상점 품목 가격의 유일한 원본 (엽전) · v3.6: 전 품목 COIN_CAP(150) 이하로 재조정 */
export const SHOP_PRICE_TABLE = Object.freeze({
  // 생존 필수재
  dryFood: 4,
  // v2.6 — 엽전 반복 소비처 7종 (상점 '🍲 상비' 탭)
  ...Object.fromEntries(Object.values(REPEAT_CONSUMABLES).map((it) => [it.id, it.price])),
  // 간식 · 장난감 (선택적 지출처 — 반복 구매)
  churu: 12,
  item_goat_milk: 35,
  item_salmon_steak: 55,
  item_catnip_ball: 90,
  // v4.3 — 대회·대결 준비 버프 간식 2종 (사용 시 다음 한 판 +15% 버프)
  // v4.4 — 후반 엽전 남음(인플레이션) 완화: 40 → 60엽전 (1판 +15% 버프의 무게를 맞춤)
  item_catnip_churu: 60,
  item_flower_jelly: 60,
  toy_wool_mouse: 45,
  toy_pheasant_wand: 70,
  toy_laser_pointer: 110,
  // 아지트 소품 (영구 해금) — v3.6: 급수기 165→145 · 전망대 210→150 (상한 150 이내)
  decor_catgrass_pot: 45,
  decor_knitted_rug: 65,
  decor_wind_chime: 85,
  decor_hanji_lamp: 130,
  decor_ceramic_fountain: 145,
  decor_cat_tower_mini: 150,
  // v4.3 — 아지트 3단계 업그레이드 Lv.3 신상 3종 (Lv.2 보유 시 20% 업그레이드 할인)
  decor_cloud_blanket: 250,
  decor_hammock_tower: 340,
  decor_spring_fountain: 290,
  // 앨범 프레임 (영구 해금)
  frame_hanji_gold: 75,
  frame_polaroid_star: 115,
});

const FRAME_ITEMS = [
  {
    id: 'frame_hanji_gold',
    name: '금박 한지 앨범 프레임',
    category: SHOP_CATEGORIES.FRAME,
    shopTab: 'frame',
    source: 'frame',
    oneTime: true,
    icon: '🖼️',
    desc: '추억 앨범의 사진 카드에 고급 한지 금박 테두리를 입혀 줍니다.',
    effects: { unlockFrame: 'frame_hanji_gold' },
  },
  {
    id: 'frame_polaroid_star',
    name: '별빛 폴라로이드 프레임',
    category: SHOP_CATEGORIES.FRAME,
    shopTab: 'frame',
    source: 'frame',
    oneTime: true,
    icon: '🌟',
    desc: '반짝이는 밤하늘 별빛 테두리의 한정 추억 앨범 프레임입니다.',
    effects: { unlockFrame: 'frame_polaroid_star' },
  },
];

function extraCategoryToShopTab(category) {
  if (category === 'decor') return 'decor';
  if (category === 'consumable') return 'consumable';
  return 'toy';
}

function extraCategoryToCatalogCategory(category) {
  if (category === 'decor') return SHOP_CATEGORIES.PROP;
  return SHOP_CATEGORIES.TREAT;
}

function buildCatalog() {
  const cat = {};

  // 1) 기본 상점 — 사료·츄르 (engine.buy 가 쓰는 id 그대로)
  cat.dryFood = {
    id: 'dryFood',
    name: '사료 1개',
    category: SHOP_CATEGORIES.ESSENTIAL,
    shopTab: 'goods',
    source: 'goods',
    oneTime: false,
    icon: '🍚',
    desc: '배부름 +22 · 건강 +3',
    effects: { full: 22, health: 3 },
  };
  cat.churu = {
    id: 'churu',
    name: '츄르 1개',
    category: SHOP_CATEGORIES.TREAT,
    shopTab: 'goods',
    source: 'goods',
    oneTime: false,
    icon: '🍥',
    desc: '배부름 +14 · 기분 +10',
    effects: { full: 14, mood: 10 },
  };

  // 2) 확장 상점 12종 (소품 6 · 특별 간식 3 · 장난감 3)
  for (const it of SHOP_ITEMS_EXTRA) {
    cat[it.id] = {
      ...it,
      category: extraCategoryToCatalogCategory(it.category),
      shopTab: extraCategoryToShopTab(it.category),
      source: 'extra',
      oneTime: it.category === 'decor',
      rawCategory: it.category,
    };
  }

  // 3) 앨범 프레임 2종 (v4.2.4: 고양이 액세서리 품목 전체 제거)
  for (const fr of FRAME_ITEMS) cat[fr.id] = fr;

  // 4) v2.6 — 엽전 반복 소비처 7종 (반복 구매 · 재고는 inventory, 사용은 가방/상점에서)
  for (const it of Object.values(REPEAT_CONSUMABLES)) {
    cat[it.id] = {
      ...it,
      category: it.id === 'nutritious_food' ? SHOP_CATEGORIES.ESSENTIAL : SHOP_CATEGORIES.TREAT,
      shopTab: 'repeat',
      source: 'repeat',
      oneTime: false,
      rawCategory: it.category,
      seasonLabel: seasonLabelOf(it),
    };
  }

  return Object.freeze(cat);
}

export const SHOP_CATALOG = buildCatalog();

export function getItemDef(itemId) {
  return SHOP_CATALOG[itemId] || null;
}

/**
 * 최종 가격 (엽전) — UI 표시와 실제 차감이 둘 다 이 함수만 부른다.
 *  · 사료/츄르: 뉴게임+ 상점 할인 없음(필수재), 벨라 무료 사료·사료 자리 할인은 여기서만 계산.
 *  · 확장 상점(소품·간식·장난감): 뉴게임+ 상점 할인율(s.modifiers.shopDiscountRate) 적용.
 *  · 프레임·소품: 정가.  · v3.6: 모든 품목은 보유 상한 COIN_CAP(150) 이하로 고정된다.
 */
export function getItemPrice(itemId, state = {}) {
  const def = SHOP_CATALOG[itemId];
  if (!def) return Infinity;
  const base = Math.min(COIN_CAP, Number(SHOP_PRICE_TABLE[itemId]) || 0);

  if (def.source === 'goods') {
    // 벨라의 '4주간 사료비 0엽전' — 사료·츄르 모두 무료
    const freeFood = (state?.freeFoodWeeks ?? 0) > 0;
    if (freeFood) return 0;
    if (itemId === 'dryFood') {
      const tb = state?.territoryBuff && state.territoryBuff.weeksLeft > 0 ? state.territoryBuff : null;
      const tbDiscount = tb ? Math.max(0, Math.min(0.5, Number(tb.weeklyEffect?.foodCostDiscount) || 0)) : 0;
      return Math.max(0, Math.round(base * (1 - tbDiscount)));
    }
    return base;
  }
  if (def.source === 'extra') {
    const discount = state?.modifiers?.shopDiscountRate || 0;
    let price = Math.round(base * (1 - discount));
    // v4.3 — 아지트 3단계 업그레이드: Lv.2 보유 시 Lv.3 20% 할인 (화면 표시가와 실제 차감액이 같이 움직인다)
    const upDiscount = getUpgradeDiscountRate(state, itemId);
    if (upDiscount > 0) price = Math.round(price * (1 - upDiscount));
    return Math.max(0, Math.min(COIN_CAP, price));
  }
  // v2.6 반복 소비처는 정가 (영양 사료 22 · 수제 츄르 16 · 황태 트릿 26 · 계절 소모품 36~42 · 선물 키트 30)
  return base;
}

/** 이미 보유한 1회성 품목인지 (소품·프레임) */
export function isItemOwned(itemId, state = {}) {
  const def = SHOP_CATALOG[itemId];
  if (!def || !def.oneTime) return false;
  if (def.source === 'extra') {
    // v4.3 — v3.4 아지트 소품은 ownedProps 가 단일 보유 목록이다 (구 세이브 decor 배열도 함께 본다)
    if (Array.isArray(state?.ownedProps) && state.ownedProps.includes(itemId)) return true;
    const key = itemId === 'decor_cat_tower_mini' ? 'cat_tower' : itemId;
    return (state?.decor || []).includes(key) || (state?.decor || []).includes(itemId);
  }
  if (def.source === 'frame') return (state?.ownedShopItems || []).includes(itemId);
  return false;
}

/** 가격 표시 문자열 — 화면과 테스트가 함께 쓴다 */
export function priceLabelOf(itemId, state = {}) {
  const price = getItemPrice(itemId, state);
  return price === 0 ? '무료' : `${price}🪙`;
}

/**
 * 상점 탭별 표시 목록 — displayPrice === getItemPrice(id) === 실제 차감액.
 */
export function getShopDisplayList(state = {}, shopTab = null) {
  return Object.values(SHOP_CATALOG)
    .filter((item) => !shopTab || item.shopTab === shopTab)
    .map((item) => {
      const price = getItemPrice(item.id, state);
      const owned = isItemOwned(item.id, state);
      return {
        ...item,
        displayPrice: price,
        priceLabel: price === 0 ? '무료' : `${price}🪙`,
        owned,
        canAfford: !owned && (state?.coins ?? 0) >= price,
        qty: item.oneTime ? 0 : state?.inventory?.[item.id] || 0,
        // v4.3 — 업그레이드 할인 표시용 (Lv.2 보유 시 Lv.3 20% 할인)
        upgradeDiscountRate: getUpgradeDiscountRate(state, item.id),
        basePrice: Math.min(COIN_CAP, Number(SHOP_PRICE_TABLE[item.id]) || 0),
      };
    });
}

/**
 * 실제 차감 (단일 소스) — 엔진 buy/buyShopItem 이 가격 계산을 대신 부르지 않고 이 함수만 쓴다.
 * 효과 적용(소품 배치·스탯·앨범)은 엔진이 이어서 한다.
 */
export function chargeItem(state, itemId, opts = {}) {
  const def = SHOP_CATALOG[itemId];
  if (!def) return { ok: false, reason: 'NO_ITEM' };
  if (isItemOwned(itemId, state)) return { ok: false, reason: 'OWNED', price: getItemPrice(itemId, state) };
  const price = getItemPrice(itemId, state);
  const coins = Number(state?.coins) || 0;
  if (coins < price) return { ok: false, reason: 'NO_COINS', price, needed: price - coins };
  state.coins = coins - price;
  // v4.4.1 — 지출 원장의 '직접 구매' 기준을 단일화:
  //  · 직접 구매(상점·아지트 목표·수동 즉시 구매) → totalSpent / weekSpent 누적 ('무지출 52주' 판정 근거)
  //  · 자동 구매(원터치 연속 돌봄의 재고 0 자동 츄르·사료) → autoSpent 에만 누적해 업적 판정과 모순되지 않게 한다
  if (opts && opts.auto) {
    state.autoSpent = (Number(state.autoSpent) || 0) + price;
  } else {
    state.totalSpent = (Number(state.totalSpent) || 0) + price;
    state.weekSpent = (Number(state.weekSpent) || 0) + price;
  }
  return { ok: true, price, def, auto: !!(opts && opts.auto) };
}

export default {
  SHOP_CATEGORIES,
  SHOP_TABS,
  SHOP_CATALOG,
  SHOP_PRICE_TABLE,
  COIN_CAP,
  getItemDef,
  getItemPrice,
  isItemOwned,
  priceLabelOf,
  getShopDisplayList,
  chargeItem,
};
