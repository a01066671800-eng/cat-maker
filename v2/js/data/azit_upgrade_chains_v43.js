// azit_upgrade_chains_v43.js — v4.3 아지트 핵심 3슬롯 3단계 업그레이드 체인 (단일 원본)
//
//  · 잠자리(bed) : Lv.1 낡은 종이박스(기본) → Lv.2 손뜨개 체크 방석(65🪙) → Lv.3 구름 극세사 이불(250🪙)
//  · 놀이터(tower): Lv.1 맨바닥(기본)         → Lv.2 원목 2단 나무 전망대(150🪙) → Lv.3 해먹 캣타워(340🪙)
//  · 밥·물(bowl)  : Lv.1 양은 그릇(기본)       → Lv.2 도자기 물레 급수기(145🪙) → Lv.3 샘물 분수(290🪙)
//
//  · 각 슬롯은 현재 최고 구매 단계가 아지트 무대에 자동 적용되고, 아지트 꾸미기에서 이전 단계를 다시 고를 수도 있다.
//  · Lv.2 를 보유하면 Lv.3 '업그레이드' 구매 시 20% 할인 (UPGRADE_DISCOUNT_V43). Lv.2 없이도 정가로 바로 구매 가능.
//  · 기존 장식 소품 3종(무드등·물고기 풍경·캣그라스 화분)은 업그레이드 체인과 무관하게 그대로 유지.

import { SHOP_ITEMS_EXTRA } from './shop_npc_extra_data.js';

export const UPGRADE_DISCOUNT_V43 = 0.2;

/* =========================================================================
 * v4.11 — 아지트 Lv.2~3 업그레이드 보유 효과 (단일 원본)
 *  · 사슬(잠자리·놀이터·밥·물)마다 '최고 보유 단계 1개' 효과만 적용된다 (중첩 없음).
 *  · 🛏️ 잠자리(bed)   : 휴식/산책 슬롯 체력 회복 +N · 주간 시작 기분 +N
 *  · 🪜 놀이터(tower) : 직접 성공(S·A·B) 성장 보너스 +N (직접 플레이 핵심 스탯에 추가)
 *  · 🥣 밥·물(bowl)   : 주간 결산 배부름 회복 +N · 청결 회복 +N
 *  · 상점·아지트 설명(shop_npc_extra_data)과 실제 적용 수치가 이 표 하나를 기준으로 일치한다.
 * ========================================================================= */
export const AZIT_TIER_BUFFS_V43 = Object.freeze({
  // 🛏️ 잠자리
  decor_knitted_rug: Object.freeze({ restStamina: 3, weeklyMood: 2 }),
  decor_cloud_blanket: Object.freeze({ restStamina: 5, weeklyMood: 4 }),
  // 🪜 놀이터
  decor_cat_tower_mini: Object.freeze({ directBonus: 1 }),
  decor_hammock_tower: Object.freeze({ directBonus: 2 }),
  // 🥣 밥·물
  decor_ceramic_fountain: Object.freeze({ weeklyFull: 6, weeklyClean: 4 }),
  decor_spring_fountain: Object.freeze({ weeklyFull: 10, weeklyClean: 6 }),
});

/** 보유 중인 Lv.2~3 업그레이드 효과 합계 — 사슬별 최고 보유 단계 1개만 반영 */
export function getAzitUpgradeEffectsV43(state = {}) {
  const out = {
    restStamina: 0,
    weeklyMood: 0,
    directBonus: 0,
    weeklyFull: 0,
    weeklyClean: 0,
    tiers: { bed: 0, tower: 0, bowl: 0 },
    applied: {},
  };
  for (const chain of AZIT_UPGRADE_CHAINS_V43) {
    let bestTier = 0;
    let bestId = null;
    for (const t of chain.tiers) {
      if (t.tier <= 1 || !t.id) continue;
      if (isUpgradeTierOwned(state, t.id) && t.tier > bestTier) {
        bestTier = t.tier;
        bestId = t.id;
      }
    }
    out.tiers[chain.id] = bestTier;
    const buff = bestId ? AZIT_TIER_BUFFS_V43[bestId] || null : null;
    if (!buff) continue;
    out.restStamina += Number(buff.restStamina) || 0;
    out.weeklyMood += Number(buff.weeklyMood) || 0;
    out.directBonus += Number(buff.directBonus) || 0;
    out.weeklyFull += Number(buff.weeklyFull) || 0;
    out.weeklyClean += Number(buff.weeklyClean) || 0;
    out.applied[chain.id] = { tier: bestTier, id: bestId, ...buff };
  }
  return out;
}

const SHOP_BY_ID = Object.fromEntries(SHOP_ITEMS_EXTRA.map((it) => [it.id, it]));

function shopTier(id, tier, fallback) {
  const it = SHOP_BY_ID[id] || {};
  return {
    tier,
    id,
    shopId: id,
    name: it.name || fallback.name,
    icon: fallback.icon || '🎁',
    price: Number(it.price) || fallback.price || 0,
    desc: it.description || fallback.desc || '',
    locked: false,
  };
}

/** 아지트 3단계 업그레이드 체인 3종 */
export const AZIT_UPGRADE_CHAINS_V43 = Object.freeze([
  Object.freeze({
    id: 'bed',
    slotKey: 'bed',
    label: '잠자리',
    icon: '🛏️',
    slot: 'left_front',
    stageProp: 'cushion',
    tiers: Object.freeze([
      Object.freeze({ tier: 1, id: null, shopId: null, name: '낡은 종이박스', icon: '📦', price: 0, desc: '기본 잠자리 — 낡은 종이박스에 누워요.', locked: false, base: true }),
      Object.freeze(shopTier('decor_knitted_rug', 2, { icon: '🧶', price: 65 })),
      Object.freeze(shopTier('decor_cloud_blanket', 3, { icon: '☁️', price: 250 })),
    ]),
  }),
  Object.freeze({
    id: 'tower',
    slotKey: 'tower',
    label: '놀이터',
    icon: '🪜',
    slot: 'left_back',
    stageProp: 'cattower',
    tiers: Object.freeze([
      Object.freeze({ tier: 1, id: null, shopId: null, name: '맨바닥', icon: '🪵', price: 0, desc: '기본 놀이터 — 그냥 맨바닥이에요.', locked: false, base: true }),
      Object.freeze(shopTier('decor_cat_tower_mini', 2, { icon: '🏰', price: 150 })),
      Object.freeze(shopTier('decor_hammock_tower', 3, { icon: '🪜', price: 340 })),
    ]),
  }),
  Object.freeze({
    id: 'bowl',
    slotKey: 'bowl',
    label: '밥·물',
    icon: '🥣',
    slot: 'right_front',
    stageProp: 'bowl',
    tiers: Object.freeze([
      Object.freeze({ tier: 1, id: null, shopId: null, name: '양은 그릇', icon: '🥣', price: 0, desc: '기본 식기 — 양은 그릇에 밥과 물을 담아요.', locked: false, base: true }),
      Object.freeze(shopTier('decor_ceramic_fountain', 2, { icon: '⛲', price: 145 })),
      Object.freeze(shopTier('decor_spring_fountain', 3, { icon: '⛲', price: 290 })),
    ]),
  }),
]);

export const AZIT_UPGRADE_CHAIN_BY_ID_V43 = Object.freeze(
  Object.fromEntries(AZIT_UPGRADE_CHAINS_V43.map((c) => [c.id, c]))
);

/** 소품 id → 업그레이드 체인 (체인 소속이 아니면 null) */
export const AZIT_UPGRADE_CHAIN_OF_PROP_V43 = Object.freeze(
  Object.fromEntries(
    AZIT_UPGRADE_CHAINS_V43.flatMap((c) => c.tiers.filter((t) => t.id).map((t) => [t.id, c.id]))
  )
);

/** 소품 id → 단계(2 또는 3). 체인 소속이 아니면 0 */
export const AZIT_UPGRADE_TIER_OF_PROP_V43 = Object.freeze(
  Object.fromEntries(
    AZIT_UPGRADE_CHAINS_V43.flatMap((c) => c.tiers.filter((t) => t.id).map((t) => [t.id, t.tier]))
  )
);

export function upgradeChainOfProp(propId) {
  const cid = AZIT_UPGRADE_CHAIN_OF_PROP_V43[propId];
  return cid ? AZIT_UPGRADE_CHAIN_BY_ID_V43[cid] : null;
}

export function upgradeTierOfProp(propId) {
  return AZIT_UPGRADE_TIER_OF_PROP_V43[propId] || 0;
}

/** state.ownedProps 기준으로 이 소품을 보유했는지 (구 세이브 decor 배열도 함께 본다) */
export function isUpgradeTierOwned(state, propId) {
  if (!propId) return false;
  if (Array.isArray(state?.ownedProps) && state.ownedProps.includes(propId)) return true;
  if (Array.isArray(state?.decor)) {
    const key = propId === 'decor_cat_tower_mini' ? 'cat_tower' : propId;
    if (state.decor.includes(key) || state.decor.includes(propId)) return true;
  }
  return false;
}

/**
 * 체인 진행도 — { chain, ownedTiers:[1..n], highestOwnedTier, highestOwnedId, nextTier, nextItem,
 *                  placedTier, placedId, upgradedFromOwned (Lv.2 보유), discountRate, discountAmount, upgradePrice }
 */
export function getUpgradeChainProgress(state, chainId) {
  const chain = typeof chainId === 'string' ? AZIT_UPGRADE_CHAIN_BY_ID_V43[chainId] : chainId;
  if (!chain) return null;
  const owned = {};
  owned[1] = true; // Lv.1 은 기본(무료) 제공
  for (const t of chain.tiers) {
    if (t.id && isUpgradeTierOwned(state, t.id)) owned[t.tier] = true;
  }
  const ownedTiers = Object.keys(owned).map(Number).sort((a, b) => a - b);
  const highestOwnedTier = Math.max(...ownedTiers);
  const highestOwnedItem = chain.tiers.find((t) => t.tier === highestOwnedTier) || null;
  const nextTierObj = chain.tiers.find((t) => t.id && t.tier > highestOwnedTier) || null; // v4.3.2 — Lv.3 직행 구매 후 Lv.2로 역행하지 않게 '보유 최고 단계 다음'만 가리킴
  const placedList = Array.isArray(state?.placedProps) ? state.placedProps : [];
  const placedItem = chain.tiers.find((t) => t.id && placedList.includes(t.id)) || null;
  const placedTier = placedItem ? placedItem.tier : 1;

  const lv2 = chain.tiers.find((t) => t.tier === 2);
  const lv3 = chain.tiers.find((t) => t.tier === 3);
  const hasLv2 = !!(lv2 && lv2.id && isUpgradeTierOwned(state, lv2.id));
  const nextIsLv3Upgrade = !!(nextTierObj && nextTierObj.tier === 3 && hasLv2);
  const discountRate = nextIsLv3Upgrade ? UPGRADE_DISCOUNT_V43 : 0;
  const basePrice = nextTierObj ? Number(nextTierObj.price) || 0 : 0;
  const discountAmount = nextIsLv3Upgrade ? Math.round(basePrice * discountRate) : 0;
  const upgradePrice = nextIsLv3Upgrade ? basePrice - discountAmount : basePrice;

  return {
    chain,
    owned,
    ownedTiers,
    highestOwnedTier,
    highestOwnedId: highestOwnedItem ? highestOwnedItem.id : null,
    nextTier: nextTierObj ? nextTierObj.tier : null,
    nextItem: nextTierObj,
    placedTier,
    placedId: placedItem ? placedItem.id : null,
    hasLv2,
    nextIsLv3Upgrade,
    discountRate,
    discountAmount,
    basePrice,
    upgradePrice,
    maxTier: 3,
  };
}

/**
 * 상점 단일 가격 소스(getItemPrice)용 — Lv.3 업그레이드 할인율(0 또는 0.2)
 *  · Lv.2 를 보유하고 아직 Lv.3 을 보유하지 않았고, 대상이 체인의 Lv.3 일 때만 할인
 */
export function getUpgradeDiscountRate(state, propId) {
  const chain = upgradeChainOfProp(propId);
  if (!chain) return 0;
  const tier = upgradeTierOfProp(propId);
  if (tier !== 3) return 0;
  const lv2 = chain.tiers.find((t) => t.tier === 2);
  const lv3 = chain.tiers.find((t) => t.tier === 3);
  if (!lv2 || !lv3) return 0;
  if (isUpgradeTierOwned(state, lv3.id)) return 0;
  return isUpgradeTierOwned(state, lv2.id) ? UPGRADE_DISCOUNT_V43 : 0;
}

/** 업그레이드 체인에 속한 소품 id 목록 (Lv.2·Lv.3) */
export const AZIT_UPGRADE_PROP_IDS_V43 = Object.freeze(
  Object.keys(AZIT_UPGRADE_TIER_OF_PROP_V43)
);

export default AZIT_UPGRADE_CHAINS_V43;
