// weather_events_data.js — 계절별 특수 기상 6종 (대선(@daeseon9)님 비서 모듈 원문, 상태이상 키 매핑)
// weather_events_data.js
// 계절별 특수 기상/날씨 특보 6종 (SPECIAL_WEATHERS)

// 모듈의 conditionRisk.id → care_plus_data.js 의 CAT_CONDITIONS id
//   mild_cold→cond_mild_cold · heat_exhaustion→cond_heatstroke · paw_scrape→cond_scratched_paw
export const WEATHER_CONDITION_MAP = {
  mild_cold: 'cond_mild_cold',
  heat_exhaustion: 'cond_heatstroke',
  paw_scrape: 'cond_scratched_paw',
};

// 모듈의 bonusIngredients 키 → snack_recipes_data.js 의 SNACK_INGREDIENTS id (대응되는 것만)
export const WEATHER_INGREDIENT_MAP = {
  dried_anchovy: 'ing_anchovy',
  warm_sweet_potato: 'ing_sweet_potato',
  catnip_leaf: 'ing_catnip',
  red_maple: 'ing_sweet_potato',
  sea_glass: 'ing_goat_milk',
  pine_leaf: 'ing_catnip',
  clover: 'ing_catnip',
  blue_marble: 'ing_goat_milk',
  mint_ice: 'ing_goat_milk',
  pink_shell: 'ing_salmon',
};

export function mapWeatherConditionId(id) {
  return WEATHER_CONDITION_MAP[id] || id;
}

export const SPECIAL_WEATHERS = [
  {
    id: 'spring_cold_snap',
    season: 'spring',
    emoji: '🌬️',
    title: '꽃샘추위',
    desc: '따뜻해지나 싶던 봄날에 갑자기 찬 바람이 매섭게 불어오는 특보입니다.',
    careModifier: {
      staminaCostDelta: 4,
      bondBonus: 2,
      conditionRisk: { id: 'mild_cold', rate: 0.18 },
      preferredCare: ['warm_blanket', 'brush'],
    },
    exploreBonus: {
      coinMultiplier: 1.0,
      rareItemChance: 0.12,
      bonusIngredients: ['pine_leaf'],
      note: '사람이 적은 골목에서 떨어진 솔잎이나 따뜻한 구석 자리를 찾기 쉽습니다.',
    },
    specialLine: '으슬으슬 춥다… 오늘은 아지트 담요 방석이 제일 좋겠다는 눈치다.',
  },
  {
    id: 'after_spring_rain',
    season: 'spring',
    emoji: '🌱',
    title: '봄비 갠 아침',
    desc: '밤새 내린 비가 그치고 풀냄새와 맑은 햇살이 골목에 가득한 상쾌한 아침입니다.',
    careModifier: {
      staminaCostDelta: -2,
      curiosityBonus: 3,
      conditionRisk: null,
      preferredCare: ['play', 'walk'],
    },
    exploreBonus: {
      coinMultiplier: 1.15,
      rareItemChance: 0.18,
      bonusIngredients: ['catnip_leaf', 'clover'],
      note: '비 온 뒤 돋아난 새순과 행운의 네 잎 클로버 발견 확률이 올라갑니다.',
    },
    specialLine: '공기가 달콤하다! 웅덩이에 비친 구름을 보며 산책하러 나가고 싶은 모양이다!',
  },
  {
    id: 'summer_tropical_night',
    season: 'summer',
    emoji: '🌙',
    title: '한여름 열대야',
    desc: '해가 저문 뒤에도 아스팔트 열기가 식지 않아 모두가 축 늘어지는 무더운 밤입니다.',
    careModifier: {
      staminaCostDelta: 5,
      wildBonus: 2,
      conditionRisk: { id: 'heat_exhaustion', rate: 0.2 },
      preferredCare: ['cool_mat', 'water'],
    },
    exploreBonus: {
      coinMultiplier: 1.1,
      rareItemChance: 0.15,
      bonusIngredients: ['sea_glass', 'mint_ice'],
      note: '시원한 밤바다 방파제나 편의점 앞 야간 산책 보상이 늘어납니다.',
    },
    specialLine: '헥… 바닥이 너무 뜨거운 모양이다. 시원한 물이랑 그늘 자리를 챙겨 주기를 바라는 눈치다.',
  },
  {
    id: 'rainbow_afternoon',
    season: 'summer',
    emoji: '🌈',
    title: '무지개 뜬 오후',
    desc: '짧은 소나기가 지나간 하늘 위로 선명한 일곱 빛깔 무지개가 떠오른 행운의 오후입니다.',
    careModifier: {
      staminaCostDelta: -3,
      bondBonus: 4,
      curiosityBonus: 2,
      conditionRisk: null,
      preferredCare: ['snack', 'photo'],
    },
    exploreBonus: {
      coinMultiplier: 1.35,
      rareItemChance: 0.3,
      bonusIngredients: ['blue_marble', 'pink_shell'],
      note: '모든 탐험 보상 코인이 크게 증가하고 희귀 스냅·선물 등장 확률이 높아집니다.',
    },
    specialLine: '저기 하늘에 무지개가 떴다! 무지개 끝까지 같이 달려가면 좋은 일이 생길 것 같다!',
  },
  {
    id: 'autumn_typhoon_eve',
    season: 'autumn',
    emoji: '🌪️',
    title: '가을 태풍 전야',
    desc: '먹구름이 낮게 깔리고 나뭇잎이 소용돌이치며 태풍이 다가오는 긴장감 감도는 저녁입니다.',
    careModifier: {
      staminaCostDelta: 4,
      obedienceBonus: 2,
      wildBonus: 2,
      conditionRisk: { id: 'paw_scrape', rate: 0.16 },
      preferredCare: ['indoor_hide', 'hug'],
    },
    exploreBonus: {
      coinMultiplier: 1.2,
      rareItemChance: 0.22,
      bonusIngredients: ['red_maple', 'dried_anchovy'],
      note: '바람에 날려 온 희귀 낙엽과 단골 NPC의 비상 간식 선물을 얻기 쉽습니다.',
    },
    specialLine: '바람 소리가 심상치 않은 모양이다… 처마 밑 자리를 잘 잡고 오늘 밤은 꼭 붙어 있자는 눈치다.',
  },
  {
    id: 'winter_heavy_snow',
    season: 'winter',
    emoji: '❄️',
    title: '함박눈',
    desc: '하늘에서 솜뭉치 같은 눈이 펑펑 쏟아져 온 동네 지붕을 하얗게 덮는 날입니다.',
    careModifier: {
      staminaCostDelta: 3,
      bondBonus: 3,
      curiosityBonus: 3,
      conditionRisk: { id: 'mild_cold', rate: 0.14 },
      preferredCare: ['warm_snack', 'grooming'],
    },
    exploreBonus: {
      coinMultiplier: 1.25,
      rareItemChance: 0.25,
      bonusIngredients: ['warm_sweet_potato', 'pine_leaf'],
      note: '눈 위 첫 발자국 이벤트와 따뜻한 겨울 간식 재료 획득 확률이 상승합니다.',
    },
    specialLine: '눈송이가 코끝에 닿은 모양이다! 발자국 도장을 찍으러 잠깐 나갔다 올 생각인 눈치다.',
  },
];

export function getSpecialWeatherById(id) {
  return SPECIAL_WEATHERS.find((w) => w.id === id) || null;
}

export function getSpecialWeathersBySeason(season) {
  return SPECIAL_WEATHERS.filter((w) => w.season === season);
}

export default {
  SPECIAL_WEATHERS,
  getSpecialWeatherById,
  getSpecialWeathersBySeason,
};
