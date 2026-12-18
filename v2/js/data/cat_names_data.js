// cat_names_data.js — 품종별 귀여운 한국어 고양이 이름 20종 추천 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 7품종별 귀여운 한국어 고양이 이름 20종 추천 데이터 (cat_names_data.js)
 */
export const CAT_RECOMMENDED_NAMES = [
  // 1. 치즈태비 (cheese_tabby)
  { id: "name_01", name: "인절미", breed: "cheese_tabby", breedLabel: "치즈태비", meaning: "따뜻하고 포근한 노란빛 털을 닮은 이름" },
  { id: "name_02", name: "호박이", breed: "cheese_tabby", breedLabel: "치즈태비", meaning: "둥글고 사랑스러운 단호박 색감에서 따온 이름" },
  { id: "name_03", name: "땅콩", breed: "cheese_tabby", breedLabel: "치즈태비", meaning: "작고 앙증맞은 발걸음이 귀여운 아이" },

  // 2. 삼색이 (calico)
  { id: "name_04", name: "알록이", breed: "calico", breedLabel: "삼색이", meaning: "세 가지 색이 조화롭게 어우러진 매력쟁이" },
  { id: "name_05", name: "단풍이", breed: "calico", breedLabel: "삼색이", meaning: "가을 햇살처럼 고운 갈색·주황빛 무늬" },
  { id: "name_06", name: "복주머니", breed: "calico", breedLabel: "삼색이", meaning: "예로부터 행운을 부른다는 삼색 고양이의 별명" },

  // 3. 고등어태비 (mackerel_tabby)
  { id: "name_07", name: "은비", breed: "mackerel_tabby", breedLabel: "고등어태비", meaning: "은빛 줄무늬가 빗방울처럼 반짝이는 아이" },
  { id: "name_08", name: "고등어", breed: "mackerel_tabby", breedLabel: "고등어태비", meaning: "등 줄무늬가 정겨워 부르기 좋은 이름" },
  { id: "name_09", name: "바다", breed: "mackerel_tabby", breedLabel: "고등어태비", meaning: "푸른 새벽빛을 닮은 시원한 느낌의 이름" },

  // 4. 턱시도 (tuxedo)
  { id: "name_10", name: "양말이", breed: "tuxedo", breedLabel: "턱시도", meaning: "네 발끝에 하얀 양말을 신은 듯한 매력 포인트" },
  { id: "name_11", name: "신사", breed: "tuxedo", breedLabel: "턱시도", meaning: "깔끔한 검은 정장을 차려입은 듯한 모습" },
  { id: "name_12", name: "오레오", breed: "tuxedo", breedLabel: "턱시도", meaning: "달콤하고 선명한 흑백 대비가 귀여운 이름" },

  // 5. 카오스 (tortoiseshell)
  { id: "name_13", name: "밤톨이", breed: "tortoiseshell", breedLabel: "카오스", meaning: "따뜻한 밤색과 검은 털이 오묘하게 섞인 아이" },
  { id: "name_14", name: "별빛", breed: "tortoiseshell", breedLabel: "카오스", meaning: "어두운 밤하늘에 금빛 모래가 흩뿌려진 듯한 털빛" },
  { id: "name_15", name: "모카", breed: "tortoiseshell", breedLabel: "카오스", meaning: "부드러운 커피 향이 날 것 같은 포근한 색감" },

  // 6. 올블랙 (all_black)
  { id: "name_16", name: "까망이", breed: "all_black", breedLabel: "올블랙", meaning: "반짝이는 눈망울이 돋보이는 정겨운 이름" },
  { id: "name_17", name: "먹구름", breed: "all_black", breedLabel: "올블랙", meaning: "몽실몽실한 검은 솜사탕을 닮은 아이" },
  { id: "name_18", name: "달그림자", breed: "all_black", breedLabel: "올블랙", meaning: "밤 골목을 조용히 누비는 신비로운 느낌" },

  // 7. 올화이트 (cream_white)
  { id: "name_19", name: "백설기", breed: "cream_white", breedLabel: "올화이트", meaning: "폭신폭신하고 새하얀 떡처럼 순수한 아이" },
  { id: "name_20", name: "뭉게", breed: "cream_white", breedLabel: "올화이트", meaning: "하늘에 둥실 떠다니는 하얀 구름 같은 이름" }
];

export function getNamesByBreed(breed) {
  if (!breed) return CAT_RECOMMENDED_NAMES;
  const filtered = CAT_RECOMMENDED_NAMES.filter((item) => item.breed === breed);
  return filtered.length > 0 ? filtered : CAT_RECOMMENDED_NAMES;
}

export function getRandomCatName(breed) {
  const list = getNamesByBreed(breed);
  return list[Math.floor(Math.random() * list.length)];
}
