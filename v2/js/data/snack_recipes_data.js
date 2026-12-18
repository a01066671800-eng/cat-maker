// snack_recipes_data.js — 탐험 재료 8종 & 수제 간식 레시피 8종 (대선(@daeseon9)님 비서 모듈 원문, v2 지역 키 매핑)
// snack_recipes_data.js
// 〈길냥이 메이커 2.0〉 탐험 재료 & 조합 수제 간식 레시피 8종

// 모듈의 findSpot 키(back_alley · market · breakwater …)를 v2 동네 지도 7개 지역 노드 id 에 맞춘다.
//   market→alley · back_alley→tiled_roof · convenience_store→convenience · grandma→tiled_roof
//   park→mountain_pavilion · school_gate→vacant_lot · breakwater→seaside · hanok_teahouse→teahouse
export const SNACK_SPOT_TO_NODE = {
  market: 'alley',
  back_alley: 'tiled_roof',
  convenience_store: 'convenience',
  grandma: 'tiled_roof',
  park: 'mountain_pavilion',
  school_gate: 'vacant_lot',
  breakwater: 'seaside',
  hanok_teahouse: 'teahouse',
};

export const SNACK_INGREDIENTS = [
  { id: 'ing_anchovy', name: '말린 멸치', emoji: '🐟', findSpot: 'alley', sourceSpot: 'market' },
  { id: 'ing_chicken', name: '닭가슴살 조각', emoji: '🍗', findSpot: 'convenience', sourceSpot: 'convenience_store' },
  { id: 'ing_sweet_potato', name: '군고구마', emoji: '🍠', findSpot: 'tiled_roof', sourceSpot: 'back_alley' },
  { id: 'ing_pumpkin', name: '단호박 퓨레', emoji: '🎃', findSpot: 'tiled_roof', sourceSpot: 'grandma' },
  { id: 'ing_catnip', name: '신선한 캣닢', emoji: '🌿', findSpot: 'mountain_pavilion', sourceSpot: 'park' },
  { id: 'ing_goat_milk', name: '따뜻한 산양유', emoji: '🥛', findSpot: 'vacant_lot', sourceSpot: 'school_gate' },
  { id: 'ing_salmon', name: '훈제 연어', emoji: '🍣', findSpot: 'seaside', sourceSpot: 'breakwater' },
  { id: 'ing_egg_yolk', name: '달걀 노른자', emoji: '🥚', findSpot: 'teahouse', sourceSpot: 'hanok_teahouse' },
];

/** 지역 노드에서 주울 수 있는 재료 목록 */
export function getSnackIngredientsByNode(nodeId) {
  return SNACK_INGREDIENTS.filter((ing) => ing.findSpot === nodeId);
}

export const SNACK_RECIPES = [
  {
    id: 'recipe_anchovy_biscuit',
    name: '바삭 멸치 고구마 비스킷',
    emoji: '🍪',
    ingredients: ['ing_anchovy', 'ing_sweet_potato'],
    description: '고소한 멸치 가루와 달콤한 고구마를 반죽해 구운 영양 바삭 비스킷.',
    reactionLine: '아작아작 씹히는 식감이 마음에 들었는지 수염을 바짝 세우고 접시를 핥는다!',
    bonuses: {
      obedience: 3,
      wild: 0,
      curiosity: 2,
      bond: 5,
      stamina: 18,
    },
  },
  {
    id: 'recipe_chicken_soup',
    name: '보양 닭가슴살 단호박죽',
    emoji: '🥣',
    ingredients: ['ing_chicken', 'ing_pumpkin'],
    description: '잘게 찢은 닭가슴살에 부드러운 단호박을 풀어낸 따뜻한 한 그릇.',
    reactionLine: '따끈한 죽 한 그릇을 뚝딱 비우고는 배를 두드리듯 앞발을 톡톡 모은다.',
    bonuses: {
      obedience: 4,
      wild: 0,
      curiosity: 1,
      bond: 6,
      stamina: 25,
    },
  },
  {
    id: 'recipe_salmon_roll',
    name: '바다향 연어 캣닢 롤',
    emoji: '🍣',
    ingredients: ['ing_salmon', 'ing_catnip'],
    description: '촉촉한 연어 살점 안에 향긋한 캣닢을 말아 올린 특제 별미.',
    reactionLine: '한 입 베어 물자마자 동공이 커지더니 빙글 한 바퀴 돌며 기쁨을 표현한다!',
    bonuses: {
      obedience: 1,
      wild: 4,
      curiosity: 4,
      bond: 5,
      stamina: 16,
    },
  },
  {
    id: 'recipe_milk_pudding',
    name: '구름 산양유 노른자 푸딩',
    emoji: '🍮',
    ingredients: ['ing_goat_milk', 'ing_egg_yolk'],
    description: '부드러운 산양유와 고소한 노른자를 중탕해 만든 몽글몽글 수제 푸딩.',
    reactionLine: '푸딩처럼 말랑한 맛에 푹 빠졌는지 코끝에 우유 거품을 묻힌 채 골골송을 부른다.',
    bonuses: {
      obedience: 5,
      wild: 0,
      curiosity: 2,
      bond: 7,
      stamina: 20,
    },
  },
  {
    id: 'recipe_chicken_jerky',
    name: '야성 충전 닭가슴살 캣닢 져키',
    emoji: '🥓',
    ingredients: ['ing_chicken', 'ing_catnip'],
    description: '쫀득하게 말린 닭가슴살에 캣닢 향을 입혀 씹는 맛을 살린 수제 져키.',
    reactionLine: '작은 사냥감을 잡은 듯 앞발로 꼭 누르고 씩씩하게 뜯어 먹는다!',
    bonuses: {
      obedience: 1,
      wild: 6,
      curiosity: 3,
      bond: 4,
      stamina: 18,
    },
  },
  {
    id: 'recipe_salmon_chowder',
    name: '등대지기식 연어 산양유 차우더',
    emoji: '🍲',
    ingredients: ['ing_salmon', 'ing_goat_milk'],
    description: '진한 산양유 베이스에 연어를 푹 익혀 낸 바다 마을식 크림 스프.',
    reactionLine: '그릇에 코를 박고 마지막 한 방울까지 깔끔하게 비웠다. 만족스러운 눈인사가 돌아온다.',
    bonuses: {
      obedience: 3,
      wild: 2,
      curiosity: 2,
      bond: 6,
      stamina: 24,
    },
  },
  {
    id: 'recipe_pumpkin_tart',
    name: '할머니네 단호박 노른자 타르트',
    emoji: '🥧',
    ingredients: ['ing_pumpkin', 'ing_egg_yolk'],
    description: '노릇하게 구워낸 작은 한입 크기 타르트. 은은한 단맛이 일품이다.',
    reactionLine: '조심스레 냄새를 맡더니 한입에 쏙! 꼬리를 물음표 모양으로 세우고 더 달라고 조른다.',
    bonuses: {
      obedience: 4,
      wild: 0,
      curiosity: 4,
      bond: 6,
      stamina: 19,
    },
  },
  {
    id: 'recipe_anchovy_latte',
    name: '고소 멸치 가루 노른자 경단',
    emoji: '🍡',
    ingredients: ['ing_anchovy', 'ing_egg_yolk'],
    description: '노른자로 빚은 경단에 바삭한 멸치 가루를 듬뿍 굴린 영양 간식.',
    reactionLine: '동글동글 굴려가며 장난치다가 금세 와작! 호기심 가득한 눈으로 다음 간식을 기대한다.',
    bonuses: {
      obedience: 2,
      wild: 3,
      curiosity: 5,
      bond: 5,
      stamina: 17,
    },
  },
];

/**
 * 두 재료를 순서 무관하게 조합해 일치하는 수제 간식 레시피를 찾습니다.
 * @param {string} ingA
 * @param {string} ingB
 */
export function craftSnackRecipe(ingA, ingB) {
  if (!ingA || !ingB || ingA === ingB) return null;
  const target = [ingA, ingB].sort().join('+');
  return (
    SNACK_RECIPES.find((r) => [...r.ingredients].sort().join('+') === target) || null
  );
}

export default { SNACK_INGREDIENTS, SNACK_RECIPES, craftSnackRecipe };
