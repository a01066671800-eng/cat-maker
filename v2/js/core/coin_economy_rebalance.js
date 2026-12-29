// v2.5 P1 — 엽전 적체 해소 & 선택적 광고 동기 밸런스 (대선(@daeseon9)님 비서 모듈을 v2 상태·상점에 맞춰 적용)
//
//  · 문제: 선택 지출처에 291엽전을 쓰고도 몇 주 뒤 176 → 306으로 다시 쌓여 보상형 광고를 볼 이유가 약했다.
//  · 해결: 주간 의뢰·축제·미니게임·탐험 엽전 유입을 낮추고, 선택 지출처(프레임·특별 간식·소품)의
//    상위 가격대를 조정해 v2.5 실측 기준 균형 플레이 24주 잔여 100~140 · 52주 140~200엽전 수준으로 맞춘다
//    (v2.4.1 은 52주 300~380엽전까지 쌓였음).
//  · 기본 생존(사료 4엽전)은 주간 기본 수입(골목의 인심 + 의뢰)만으로 무리 없이 감당된다.
//  · 웹 테스트 단계에는 광고 SDK 가 없으므로 보상형 광고는 정직하게 '준비 중' 비활성으로만 표시한다.

export const COIN_INCOME_TABLE = Object.freeze({
  weeklyBaseAllowance: 4, // v4.1.1 — '골목의 인심' 주 4엽전: 영역 확장·타이틀전을 안 해도 기본 돌봄·주간 스케줄만으로 52주를 버틸 수 있게
  questCoinScale: 0.4, // v4.11 — v2.5 0.5 → 0.4 (주간 의뢰 엽전 유입 -20%)
  extraQuestCoinScale: 0.32, // v4.11 — v2.5 0.4 → 0.32 (확장 주간 의뢰 엽전 유입 -20%)
  festivalCoinScale: 0.28, // v4.11 — v2.5 0.35 → 0.28 (축제 엽전 유입 -20%)
  exploreCoinScale: 0.4, // v4.11 — v2.5 0.5 → 0.4 (탐험·날씨·동반 산책 엽전 유입 -20%)
  exploreCoinMin: 2,
  exploreCoinMax: 4,
  minigameCoinScale: 0.06, // v3.1 — 미니게임 엽전 보상 대폭 축소(엽전 수입은 동네인사/알바 중심, 미니게임은 스탯 보상 중심)
  rewardedAdAmount: 25, // 선택적 보상형 광고 1회 보상 (SDK 연동 후)
  rewardedAdWeeklyCap: 3, // 주당 최대 3회
});

/** v2.5 선택 지출처 가격표 — v3.6: 상점 단일 소스(SHOP_PRICE_TABLE · COIN_CAP 150)와 같은 값을 유지한다 */
export const OPTIONAL_SINK_PRICES = Object.freeze({
  // 특별 간식 · 장난감 (반복 구매)
  item_goat_milk: 35,
  toy_wool_mouse: 45,
  item_salmon_steak: 55,
  toy_pheasant_wand: 70,
  item_catnip_ball: 90,
  toy_laser_pointer: 110,
  // 앨범 프레임 (영구)
  frame_hanji_gold: 75,
  frame_polaroid_star: 115,
  // 아지트 소품 (영구)
  decor_catgrass_pot: 45,
  decor_knitted_rug: 65,
  decor_wind_chime: 85,
  decor_hanji_lamp: 130,
  decor_ceramic_fountain: 145,
  decor_cat_tower_mini: 150,
});

/** 웹 테스트 단계에는 광고 SDK 가 연결돼 있지 않다 — 앱 패키징 단계에서 true 로 전환 */
export const REWARDED_AD_CONFIG = Object.freeze({
  sdkConnected: false,
  platform: 'web_preview',
});

/**
 * v4.11.1 — 보상형 광고 진입점 상태 (단일 소스)
 *  · sdkConnected: false 여도 '이번 주 남은 횟수 n/3' 과 진입 라벨은 실제 상태로 계산해 보여 준다.
 *  · ready(실제 광고 시청·지급 가능)는 SDK 연동 여부(sdkConnected)로만 정해진다 — 미연동에서는 어떤 지급도 하지 않는다.
 *  · 남은 횟수가 0이면 available:false · disabled:true (이번 주 소진).
 */
export function getRewardedAdButtonState(state = {}) {
  const limit = COIN_INCOME_TABLE.rewardedAdWeeklyCap;
  const amount = COIN_INCOME_TABLE.rewardedAdAmount;
  const rawUsed = Number(state?.rewardedAd?.coin ?? state?.weeklyAdCount ?? 0) || 0;
  const used = Math.max(0, Math.min(limit, Math.floor(rawUsed)));
  const remaining = Math.max(0, limit - used);
  const sdkConnected = !!REWARDED_AD_CONFIG.sdkConnected;
  const exhausted = remaining <= 0;
  const label = exhausted
    ? `보상형 광고 — 이번 주 ${used}/${limit}회 모두 사용`
    : `보상형 광고 +${amount}엽전 · 남은 ${remaining}/${limit}회${sdkConnected ? '' : ' (곧 열려요)'}`;
  return {
    sdkConnected,
    available: remaining > 0,
    disabled: exhausted,
    ready: sdkConnected, // 실제 광고 시청·지급 가능 여부 (SDK 미연동 시 항상 false)
    used,
    limit,
    remaining,
    left: remaining,
    amount,
    exhausted,
    label,
    notice: sdkConnected
      ? ''
      : '광고는 아직 연동 전이에요. 지금은 광고를 볼 수 없고 엽전 지급이나 횟수 차감도 없어요.',
  };
}

/**
 * v4.11.1 — 보상형 광고 진입 버튼 문구 (상점·돌봄 시트·메뉴 공용)
 *  · 남은 횟수 n/3 를 항상 표시 · SDK 미연동이면 '(곧 열려요)' 를 붙인다.
 */
export function formatRewardedAdEntryLabel(info = {}, { compact = false } = {}) {
  const amount = Number(info.amount ?? COIN_INCOME_TABLE.rewardedAdAmount) || COIN_INCOME_TABLE.rewardedAdAmount;
  const limit = Number(info.limit ?? COIN_INCOME_TABLE.rewardedAdWeeklyCap) || COIN_INCOME_TABLE.rewardedAdWeeklyCap;
  const remaining = Math.max(0, Number(info.remaining ?? limit) || 0);
  const used = Math.max(0, Number(info.used ?? (limit - remaining)) || 0);
  if (remaining <= 0) return `📺 보상형 광고 — 이번 주 ${used}/${limit}회 모두 사용`;
  const tail = info.sdkConnected ? '' : ' (곧 열려요)';
  return compact
    ? `📺 광고 +${amount}엽전 · 남은 ${remaining}/${limit}회${tail}`
    : `📺 보상형 광고 +${amount}엽전 · 남은 ${remaining}/${limit}회${tail}`;
}

/**
 * v4.11.1 — '엽전이 부족한 시점' 판정 (단일 소스) — 살 수 없는 품목이 하나라도 있으면 true
 *  · items: [{ price, owned }] 형태의 이번 화면 품목 목록 · coins: 현재 엽전
 */
export function isCoinShortfallForShop(coins = 0, items = []) {
  const have = Math.max(0, Number(coins) || 0);
  // v4.11.1.1 — 표시가(= 실제 차감액 displayPrice) 우선 · 없으면 price 폴백 (할인 반영 가격과 구매 가능 여부를 일치)
  return (items || []).some((it) => it && !it.owned && Number(it.displayPrice ?? it.price ?? 0) > have);
}

/** 탐험 엽전 산출 (하향된 적정 테이블) */
export function rollExploreCoins(rng = Math.random) {
  const { exploreCoinMin, exploreCoinMax } = COIN_INCOME_TABLE;
  return exploreCoinMin + Math.floor(rng() * (exploreCoinMax - exploreCoinMin + 1));
}

/** 24주 경제 모델 검증 헬퍼 (밸런스 문서·QA 표용) — v2.6: 상점 '🍲 상비' 반복 소비처 지출 포함 */
export function simulate24WeekEconomy({ optionalSpent = 291, repeatSpent = 72, adViews = 0 } = {}) {
  // 평균 주간 유입: 기본 2 + 의뢰 약 2 + 탐험 약 3.5 + 축제·미니게임 평균 약 1.5 ≈ 9엽전/주 (생존 필수 지출 0~8엽전)
  const weeklyGross = 18; // v2.5 실측 보수치(주간 총수입)
  const weeklyEssential = 8; // 사료 4엽전 × 주 1~2회
  const grossIncome = 24 * weeklyGross + adViews * COIN_INCOME_TABLE.rewardedAdAmount;
  const essentialSpent = 24 * weeklyEssential;
  const netBeforeOptional = Math.max(0, grossIncome - essentialSpent);
  const finalCoins = Math.max(0, netBeforeOptional - repeatSpent - optionalSpent);
  return {
    weeks: 24,
    grossIncome,
    essentialSpent,
    repeatSpent,
    netBeforeOptional,
    optionalSpent,
    finalCoins,
    adMotivationHigh: finalCoins < 80,
  };
}

export default {
  COIN_INCOME_TABLE,
  OPTIONAL_SINK_PRICES,
  REWARDED_AD_CONFIG,
  getRewardedAdButtonState,
  formatRewardedAdEntryLabel,
  isCoinShortfallForShop,
  rollExploreCoins,
  simulate24WeekEconomy,
};
