// v2.5 P1 — 엽전 적체 해소 & 선택적 광고 동기 밸런스 (대선(@daeseon9)님 비서 모듈을 v2 상태·상점에 맞춰 적용)
//
//  · 문제: 선택 지출처에 291엽전을 쓰고도 몇 주 뒤 176 → 306으로 다시 쌓여 보상형 광고를 볼 이유가 약했다.
//  · 해결: 주간 의뢰·축제·미니게임·탐험 엽전 유입을 낮추고, 선택 지출처(꾸미기·프레임·특별 간식·소품)의
//    상위 가격대를 조정해 v2.5 실측 기준 균형 플레이 24주 잔여 100~140 · 52주 140~200엽전 수준으로 맞춘다
//    (v2.4.1 은 52주 300~380엽전까지 쌓였음).
//  · 기본 생존(사료 4엽전)은 주간 기본 수입(골목의 인심 + 의뢰)만으로 무리 없이 감당된다.
//  · 웹 테스트 단계에는 광고 SDK 가 없으므로 보상형 광고는 정직하게 '준비 중' 비활성으로만 표시한다.

export const COIN_INCOME_TABLE = Object.freeze({
  weeklyBaseAllowance: 4, // v4.1.1 — '골목의 인심' 주 4엽전: 영역 확장·타이틀전을 안 해도 기본 돌봄·주간 스케줄만으로 52주를 버틸 수 있게
  questCoinScale: 0.5, // v2.5 — 기본 주간 의뢰 엽전 보상 배율
  extraQuestCoinScale: 0.4, // v2.5 — 확장 주간 의뢰 엽전 보상 배율 (14~26 → 6~10)
  festivalCoinScale: 0.35, // v2.5 — 계절 축제 효과 엽전 배율
  exploreCoinScale: 0.5, // v2.5 — 탐험 이벤트·날씨·동반 산책 엽전 배율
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
  // 꾸미기 (영구)
  acc_bell_ribbon: 45,
  acc_red_scarf: 60,
  acc_cherry_pin: 75,
  acc_straw_hat: 85,
  acc_maple_brooch: 100,
  acc_pompom_beanie: 110,
  acc_starlight_scarf: 140,
  acc_golden_crown: 150,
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

/** 보상형 광고 버튼 상태 — 미연동 단계에서는 '준비 중' 비활성만 반환한다 */
export function getRewardedAdButtonState(state = {}) {
  if (!REWARDED_AD_CONFIG.sdkConnected) {
    return {
      available: false,
      disabled: true,
      ready: false,
      label: `보상형 광고 +${COIN_INCOME_TABLE.rewardedAdAmount} 엽전 (곧 열려요)`,
      notice: '앱 패키징 단계에서 광고 SDK가 연동될 예정입니다.',
    };
  }
  const usedThisWeek = Number(state?.rewardedAd?.coin ?? state?.weeklyAdCount ?? 0) || 0;
  const remaining = Math.max(0, COIN_INCOME_TABLE.rewardedAdWeeklyCap - usedThisWeek);
  return {
    available: remaining > 0,
    disabled: remaining <= 0,
    ready: true,
    label:
      remaining > 0
        ? `보상형 광고 보고 +${COIN_INCOME_TABLE.rewardedAdAmount} 엽전 (${remaining}회 남음)`
        : '이번 주 보상형 광고 횟수를 모두 사용했어요',
    notice: '',
  };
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
  rollExploreCoins,
  simulate24WeekEconomy,
};
