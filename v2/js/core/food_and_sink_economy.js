// 〈길냥이 메이커 2.0〉 v2.6 P0 — 사료 0개 진행 불능 해결 & 엽전 반복 소비처
// (알밤2호(@albam2ho9) 님 비서 모듈 원문을 v2_rebuild 상태·상점 구조에 맞춰 적용)
//
//  · 돌봄 시트·상점 안에서 언제든 엽전으로 사료·간식을 즉시 구매 → 급여/사용할 수 있다 (배부름 0 회복 불가 차단)
//  · 보상형 광고(+25엽전)는 '엽전이 모자랄 때만' 돌봄/상점 시트 내부에 조건부 노출 (메인 버튼 추가 금지)
//  · 반복 소비처(영양 사료·수제 간식 2종·계절 소모품 3종·이웃 선물 키트)로 52주 완주 시 엽전 수백 개 적체 해소
//  · 기본 생존(사료 dryFood 4엽전)은 무료 플레이만으로 보장한다 — 굶는 고양이를 광고/결제로 인질 잡지 않는다

// v4.11.1 — 보상형 광고 지급량·주당 제한은 coin_economy_rebalance 의 단일 소스(COIN_INCOME_TABLE)를 그대로 쓴다
import { COIN_INCOME_TABLE, getRewardedAdButtonState } from './coin_economy_rebalance.js';

export const REWARDED_AD_COINS = COIN_INCOME_TABLE.rewardedAdAmount;
export const REWARDED_AD_WEEKLY_CAP = COIN_INCOME_TABLE.rewardedAdWeeklyCap;

/** 반복 소비처 7종 — 일반 사료(dryFood 4)·츄르(churu 12)와 함께 상점 '🍲 상비' 탭에 들어간다 */
export const REPEAT_CONSUMABLES = Object.freeze({
  nutritious_food: {
    id: 'nutritious_food',
    category: 'food',
    name: '영양 사료',
    price: 22,
    icon: '🍲',
    repeatable: true,
    season: 'all',
    desc: '배부름 +45 · 체력 +10 · 기분 +8',
    effects: { full: 45, stamina: 10, mood: 8 },
    hungerGain: 45,
    energyGain: 10,
    happinessGain: 8,
  },
  handmade_churu: {
    id: 'handmade_churu',
    category: 'snack',
    name: '수제 참치 츄르',
    price: 16,
    icon: '🍥',
    repeatable: true,
    season: 'all',
    neglectRecover: 1, // v4.3.2 — 반복 수제 간식도 방치 -1주 회복 대상 (효과 칩 표기와 실제 지급 일치)
    desc: '배부름 +15 · 기분 +18 · 유대감 +4 · 방치 -1주 회복',
    effects: { full: 15, mood: 18, bond: 4 },
    hungerGain: 15,
    happinessGain: 18,
    bondGain: 4,
  },
  pollack_treat: {
    id: 'pollack_treat',
    category: 'snack',
    name: '황태 수제 트릿',
    price: 26,
    icon: '🐟',
    repeatable: true,
    season: 'all',
    neglectRecover: 1, // v4.3.2 — 반복 수제 간식도 방치 -1주 회복 대상 (효과 칩 표기와 실제 지급 일치)
    desc: '배부름 +22 · 기분 +25 · 유대감 +7 · 방치 -1주 회복',
    effects: { full: 22, mood: 25, bond: 7 },
    hungerGain: 22,
    happinessGain: 25,
    bondGain: 7,
  },
  season_cool_pack: {
    id: 'season_cool_pack',
    category: 'seasonal',
    name: '여름 쿨매트 젤팩',
    price: 38,
    icon: '🧊',
    repeatable: true,
    season: 'summer',
    durationWeeks: 4,
    desc: '여름 한정 · 체력 +20 · 청결 +12',
    effects: { stamina: 20, clean: 12 },
  },
  season_hot_pack: {
    id: 'season_hot_pack',
    category: 'seasonal',
    name: '겨울 아지트 핫팩 세트',
    price: 42,
    icon: '🔥',
    repeatable: true,
    season: 'winter',
    durationWeeks: 4,
    desc: '겨울 한정 · 체력 +22 · 기분 +16',
    effects: { stamina: 22, mood: 16 },
  },
  season_shed_care: {
    id: 'season_shed_care',
    category: 'seasonal',
    name: '환절기 털갈이 케어 티슈',
    price: 36,
    icon: '🧻',
    repeatable: true,
    season: 'spring_autumn',
    durationWeeks: 4,
    desc: '봄·가을 한정 · 청결 +26 · 기분 +10',
    effects: { clean: 26, mood: 10 },
  },
  neighbor_gift_kit: {
    id: 'neighbor_gift_kit',
    category: 'gift',
    name: '동네 이웃 선물 키트',
    price: 30,
    icon: '🎁',
    repeatable: true,
    season: 'all',
    desc: '가장 친한 동네 이웃과의 인연 +12 (최대 20) · 소문 한 줄',
    effects: {},
    npcBondGain: 12,
    rumorBonus: true,
  },
});

export const REPEAT_CONSUMABLE_IDS = Object.freeze(Object.keys(REPEAT_CONSUMABLES));

/** 계절 소모품 판매 시즌 판정 (all · summer · winter · spring_autumn) */
export function isRepeatItemAvailable(item, season = 'spring') {
  if (!item) return false;
  if (item.season === 'all' || !item.season) return true;
  if (item.season === 'spring_autumn') return season === 'spring' || season === 'autumn';
  return item.season === season;
}

/** 지금 시즌에 살 수 있는 반복 소비처 목록 */
export function getAvailableConsumables(season = 'spring') {
  return Object.values(REPEAT_CONSUMABLES).filter((item) => isRepeatItemAvailable(item, season));
}

/** 시즌 제한 문구 */
export function seasonLabelOf(item) {
  if (!item || item.season === 'all' || !item.season) return '상시';
  if (item.season === 'spring_autumn') return '봄·가을 한정';
  if (item.season === 'summer') return '여름 한정';
  if (item.season === 'winter') return '겨울 한정';
  return '상시';
}

/**
 * 사료·간식 재고 및 돌봄/상점 시트 내 즉시 구매·광고 노출 판단
 *  · 엽전이 최소 사료 가격(4엽전) 이상이면 광고 버튼 숨김
 *  · 엽전이 모자랄 때만 시트 내부 보상형 광고(+25엽전) 노출
 */
export function getCareSupplyStatus(state = {}, prices = {}) {
  const dryPrice = Number(prices.dryFood ?? state?.__dryFoodPrice ?? 4);
  const churuPrice = Number(prices.churu ?? state?.__churuPrice ?? 12);
  const inv = state.inventory || {};
  const foodCount = Number(inv.dryFood ?? 0) + Number(inv.nutritious_food ?? 0);
  const snackCount = Number(inv.churu ?? 0) + Number(inv.handmade_churu ?? 0) + Number(inv.pollack_treat ?? 0);
  const coins = Math.max(0, Number(state.coins ?? 0));
  const canAffordFood = coins >= dryPrice;
  const canAffordSnack = coins >= churuPrice;
  const isSoftLockedZeroFood = foodCount === 0 && Number(state?.needs?.full ?? 100) <= 20;
  // v4.11.1 — 남은 횟수(n/3)는 sdkConnected:false 여도 실제 상태를 그대로 보여 준다 (단일 소스)
  const ad = getRewardedAdButtonState(state);
  // v4.11.1 — '부족을 느끼는 지점': 사료·간식 중 지금 엽전으로 살 수 없는 게 있거나, 둘 다 사면 모자라는 구간
  const shortfallForCare = !canAffordFood || !canAffordSnack || coins < dryPrice + churuPrice;
  return {
    foodCount,
    snackCount,
    dryStock: Number(inv.dryFood ?? 0),
    churuStock: Number(inv.churu ?? 0),
    coins,
    dryPrice,
    churuPrice,
    canInstantBuy: canAffordFood,
    canAffordFood,
    canAffordSnack,
    // v4.11.1 — 엽전이 부족할 때만(돌봄/상점 시트 내부에서만) 광고 진입점 노출
    showRewardedAdInSheet: shortfallForCare,
    rewardedAdCoins: REWARDED_AD_COINS,
    adShortfall: shortfallForCare,
    adAvailable: shortfallForCare && ad.remaining > 0,
    adUsed: ad.used,
    adLimit: ad.limit,
    adRemaining: ad.remaining,
    adReward: ad.amount,
    adSdkConnected: ad.sdkConnected,
    adReady: ad.ready,
    adLabel: ad.label,
    adNotice: ad.notice,
    isSoftLockedZeroFood,
  };
}

/** 아이템 효과(effects)를 v2 상태에 적용 — 0/100 경계는 clamp */
export function applyConsumableEffects(state, item) {
  const s = state;
  if (!s || !item) return {};
  const clamp100 = (v) => Math.max(0, Math.min(100, v));
  const fx = item.effects || {};
  if (fx.full) s.needs.full = clamp100(Number(s.needs.full ?? 0) + fx.full);
  if (fx.clean) s.needs.clean = clamp100(Number(s.needs.clean ?? 0) + fx.clean);
  if (fx.health) s.needs.health = clamp100(Number(s.needs.health ?? 0) + fx.health);
  if (fx.mood) s.mood = clamp100(Number(s.mood ?? 0) + fx.mood);
  if (fx.stamina) s.stats.stamina = clamp100(Number(s.stats.stamina ?? 0) + fx.stamina);
  if (fx.bond) s.stats.bond = Math.max(0, Math.min(500, Number(s.stats.bond ?? 0) + fx.bond));
  if (item.npcBondGain) {
    s.npcBond = s.npcBond || {};
    const keys = Object.keys(s.npcBond);
    if (keys.length) {
      const best = keys.reduce((a, b) => ((s.npcBond[a] || 0) >= (s.npcBond[b] || 0) ? a : b));
      s.npcBond[best] = Math.max(0, Math.min(20, Number(s.npcBond[best] ?? 0) + item.npcBondGain));
    }
  }
  return fx;
}

/**
 * 돌봄 시트에서 사료/간식 사용 (0개면 엽전 보유 시 즉시 구매 후 바로 사용)
 * buyFn(state, itemId) 은 단일 가격 소스(shop_single_source.chargeItem)를 쓰는 엔진 구매 함수.
 */
export function feedOrBuyInCareSheet(state, itemId = 'dryFood', buyFn = null) {
  const s = state;
  const isDry = itemId === 'dryFood';
  const isChuru = itemId === 'churu';
  const item = isDry || isChuru ? null : REPEAT_CONSUMABLES[itemId];
  if (s.inventory[itemId] == null) s.inventory[itemId] = 0;

  let stock = Number(s.inventory[itemId] ?? 0);
  let autoBought = false;
  if (stock <= 0) {
    const purchase = typeof buyFn === 'function' ? buyFn(s, itemId) : null;
    if (!purchase || !purchase.ok) {
      return {
        ok: false,
        reason: 'need_coins_for_food',
        showRewardedAdInSheet: true,
        rewardedAdCoins: REWARDED_AD_COINS,
      };
    }
    stock = Number(s.inventory[itemId] ?? 0);
    autoBought = true;
  }

  s.inventory[itemId] = Math.max(0, stock - 1);
  if (isDry) {
    s.needs.full = Math.min(100, Number(s.needs.full ?? 0) + 22);
    s.needs.health = Math.min(100, Number(s.needs.health ?? 0) + 3);
  } else if (isChuru) {
    s.needs.full = Math.min(100, Number(s.needs.full ?? 0) + 14);
    s.mood = Math.min(100, Number(s.mood ?? 0) + 10);
  } else if (item) {
    applyConsumableEffects(s, item);
  }
  return { ok: true, autoBought, usedItem: itemId, remainingStock: s.inventory[itemId], remainingCoins: Number(s.coins ?? 0) };
}

/** 엽전 부족 시 시트/상점 내부 보상형 광고 보상 지급 (+25엽전, SDK 연동 후에만 호출) */
export function grantShortfallAdReward(state, syncCoinsFn = null) {
  if (typeof syncCoinsFn === 'function') syncCoinsFn(state, REWARDED_AD_COINS);
  else state.coins = Math.max(0, Number(state.coins ?? 0)) + REWARDED_AD_COINS;
  state.rewardedAd = state.rewardedAd || { extraAp: false, staminaRecover: false, coin: 0 };
  state.rewardedAd.coin = (Number(state.rewardedAd.coin) || 0) + 1;
  return { ok: true, granted: REWARDED_AD_COINS, coins: state.coins };
}

/** 52주 엽전 순환 모델 (검증표용 요약식) */
export function projectRepeatSinkBalance({ startCoins = 40, weeks = 52, weeklyIncome = 20, weeklyRepeatSink = 19.5 } = {}) {
  const endCoins = Math.max(0, Math.round(startCoins + weeks * (weeklyIncome - weeklyRepeatSink)));
  return { startCoins, weeks, weeklyIncome, weeklyRepeatSink, endCoins, withinTarget: endCoins >= 40 && endCoins <= 90 };
}

export default {
  REWARDED_AD_COINS,
  REWARDED_AD_WEEKLY_CAP,
  REPEAT_CONSUMABLES,
  REPEAT_CONSUMABLE_IDS,
  isRepeatItemAvailable,
  getAvailableConsumables,
  seasonLabelOf,
  getCareSupplyStatus,
  applyConsumableEffects,
  feedOrBuyInCareSheet,
  grantShortfallAdReward,
  projectRepeatSinkBalance,
};
