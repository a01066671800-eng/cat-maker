// iap_shop_data.js — 인앱 상점 미리보기 상품 5종 데이터 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 인앱 상점 미리보기 데이터 (iap_shop_data.js)
 * - 5종 상품 메타데이터 (가격, 설명, 구성품, 배지, 1회 구매 여부 포함)
 */
export const IAP_PRODUCTS = [
  {
    id: "iap_starter_pack",
    sku: "catmaker_starter_900",
    title: "첫 응원 패키지",
    priceKrw: 900,
    priceLabel: "₩900",
    badge: "첫 구매 추천",
    oneTimePurchase: true,
    description: "작은 길냥이와의 첫 52주를 가볍고 든든하게 시작할 수 있는 입문 패키지입니다.",
    items: [
      { type: "coins", amount: 500, label: "엽전 500개" },
      { type: "item", id: "golden_churu", amount: 3, label: "특제 츄르 3개" },
      { type: "accessory", id: "acc_bell_ribbon", label: "방울 리본 즉시 해금" }
    ],
    previewNote: "계정당 1회 구매 가능 · 초보자 가성비 1위"
  },
  {
    id: "iap_remove_ads",
    sku: "catmaker_remove_ads_4900",
    title: "광고 제거 패스",
    priceKrw: 4900,
    priceLabel: "₩4,900",
    badge: "인기",
    oneTimePurchase: true,
    description: "전면·보상형 광고 대기 없이 아지트 돌봄과 동네 탐험을 쾌적하게 즐길 수 있습니다.",
    items: [
      { type: "perk", id: "no_ads_forever", label: "모든 중간 광고 영구 제거" },
      { type: "perk", id: "instant_daily_bonus", label: "일일 간식 보상 즉시 수령" },
      { type: "coins", amount: 300, label: "감사 보너스 엽전 300개" }
    ],
    previewNote: "영구 적용 · 새 고양이로 이어하기에서도 유지"
  },
  {
    id: "iap_coin_pouch",
    sku: "catmaker_coin_pouch_1900",
    title: "복슬복슬 엽전 주머니",
    priceKrw: 1900,
    priceLabel: "₩1,900",
    badge: "가성비",
    oneTimePurchase: false,
    description: "상점 간식과 장난감, 액세서리를 여유롭게 구매할 수 있는 엽전 묶음입니다.",
    items: [
      { type: "coins", amount: 1200, label: "엽전 1,200개" },
      { type: "coins_bonus", amount: 200, label: "추가 보너스 엽전 200개" }
    ],
    previewNote: "반복 구매 가능 · 총 1,400 엽전 지급"
  },
  {
    id: "iap_special_props",
    sku: "catmaker_special_props_3900",
    title: "한옥·바다 스페셜 소품 팩",
    priceKrw: 3900,
    priceLabel: "₩3,900",
    badge: "한정 감성",
    oneTimePurchase: true,
    description: "아지트 분위기를 한지 수채화 감성으로 가득 채워주는 특별 소품과 액세서리 세트입니다.",
    items: [
      { type: "prop", id: "prop_hanji_moon_lamp", label: "아지트 소품: 한지 달빛 무드등" },
      { type: "prop", id: "prop_seashell_windchime", label: "아지트 소품: 바닷가 조개 풍경" },
      { type: "accessory", id: "acc_starlight_scarf", label: "별빛 스카프 즉시 지급" },
      { type: "bgm", id: "bgm_teahouse_rain", label: "주크박스 특별 BGM 1곡 해금" }
    ],
    previewNote: "영구 소장 · 모든 회차 아지트 공유"
  },
  {
    id: "iap_royal_bundle",
    sku: "catmaker_royal_bundle_7900",
    title: "응원 풀 케어 번들",
    priceKrw: 7900,
    priceLabel: "₩7,900",
    badge: "최고 혜택",
    oneTimePurchase: true,
    description: "광고 제거부터 엽전, 스페셜 소품, 황금 왕관까지 모두 담은 올인원 감사 패키지입니다.",
    items: [
      { type: "perk", id: "no_ads_forever", label: "광고 제거 패스 포함" },
      { type: "coins", amount: 2500, label: "엽전 2,500개" },
      { type: "accessory", id: "acc_golden_crown", label: "황금 왕관 즉시 지급" },
      { type: "item", id: "golden_churu", amount: 10, label: "특제 츄르 10개" }
    ],
    previewNote: "개별 구매 대비 약 35% 할인 효과"
  }
];

export function getAvailableIapProducts(ownedProductIds = []) {
  const ownedSet = new Set(ownedProductIds);
  return IAP_PRODUCTS.map((product) => ({
    ...product,
    isPurchased: product.oneTimePurchase && ownedSet.has(product.id)
  }));
}
