// i18n_ui_data.js — 한·영 핵심 UI 다국어 사전 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 한·영 핵심 UI 다국어 사전 (i18n_ui_data.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - 메뉴, 스탯, 4계절, 7품종, 7지역, 주요 버튼, 엔딩 제목 13종 ko/en 매핑 및 t(key, lang) 헬퍼 제공
 */

export const I18N_DICT = {
  ko: {
    menu: {
      azit: "아지트",
      townMap: "동네 지도",
      quests: "의뢰",
      album: "추억 앨범",
      friends: "고양이 친구들",
      shop: "상점",
      craft: "간식 공방",
      board: "소문 게시판",
      profile: "고양이 수첩",
      settings: "환경설정",
      backup: "세이브 백업"
    },
    stats: {
      obedience: "온순함",
      wild: "야생미",
      curiosity: "호기심",
      bond: "유대감",
      stamina: "체력",
      coins: "엽전"
    },
    seasons: {
      spring: "봄",
      summer: "여름",
      autumn: "가을",
      winter: "겨울"
    },
    breeds: {
      cheese_tabby: "치즈 태비",
      calico: "삼색이",
      mackerel_tabby: "고등어 태비",
      tuxedo: "턱시도",
      russian_blue: "러시안 블루",
      siamese: "샴",
      korean_short_white: "하얀 코숏"
    },
    locations: {
      alley: "골목길",
      convenience: "편의점 앞",
      vacant_lot: "공터",
      tiled_roof: "기와지붕",
      mountain_pavilion: "뒷산 정자",
      teahouse: "한옥 찻집 앞",
      seaside: "바닷가 방파제"
    },
    buttons: {
      pet: "쓰다듬기",
      feed: "간식 주기",
      play: "놀아주기",
      rest: "방석 휴식",
      explore: "탐험 떠나기",
      nextWeek: "다음 주로",
      craft: "만들기",
      buy: "구매하기",
      equip: "착용하기",
      walkTogether: "함께 산책 동반하기",
      viewCredits: "추억 크레딧 보기",
      startNgPlus: "새 회차(NG+) 시작",
      confirm: "확인",
      cancel: "취소",
      close: "닫기"
    },
    endings: {
      end_01_warm_home: "우리 집의 따뜻한 햇살",
      end_02_alley_king: "골목길의 위대한 대장",
      end_03_teahouse_muse: "한옥 찻집의 마스코트",
      end_04_seaside_traveler: "바닷바람을 닮은 방랑가",
      end_05_roof_guardian: "기와지붕 위의 파수꾼",
      end_06_scholar_cat: "서당 앞 호기심 박사",
      end_07_convenience_star: "편의점 앞 인기 스타",
      end_08_forest_spirit: "뒷산 정자의 작은 정령",
      end_09_gourmet_chef: "동네 제일의 미식가 냥",
      end_10_gentle_healer: "모두를 다독이는 치유냥",
      end_11_night_shadow: "달빛 아래 밤의 수호자",
      end_12_eternal_companion: "52주 너머 영원한 동반자",
      end_13_hidden_secret: "아빠냥이의 비밀을 잇는 자"
    }
  },
  en: {
    menu: {
      azit: "Hideout",
      townMap: "Town Map",
      quests: "Quests",
      album: "Memory Album",
      friends: "Cat Friends",
      shop: "Shop",
      craft: "Snack Craft",
      board: "Town Board",
      profile: "Cat Notebook",
      settings: "Settings",
      backup: "Save Backup"
    },
    stats: {
      obedience: "Gentleness",
      wild: "Wildness",
      curiosity: "Curiosity",
      bond: "Bond",
      stamina: "Stamina",
      coins: "Coins"
    },
    seasons: {
      spring: "Spring",
      summer: "Summer",
      autumn: "Autumn",
      winter: "Winter"
    },
    breeds: {
      cheese_tabby: "Cheese Tabby",
      calico: "Calico",
      mackerel_tabby: "Mackerel Tabby",
      tuxedo: "Tuxedo",
      russian_blue: "Russian Blue",
      siamese: "Siamese",
      korean_short_white: "White Shorthair"
    },
    locations: {
      alley: "Back Alley",
      convenience: "Convenience Store",
      vacant_lot: "Vacant Lot",
      tiled_roof: "Tiled Roof",
      mountain_pavilion: "Mountain Pavilion",
      teahouse: "Hanok Teahouse",
      seaside: "Seaside Breakwater"
    },
    buttons: {
      pet: "Pet",
      feed: "Give Snack",
      play: "Play",
      rest: "Rest on Cushion",
      explore: "Explore",
      nextWeek: "Next Week",
      craft: "Craft",
      buy: "Buy",
      equip: "Equip",
      walkTogether: "Walk Together",
      viewCredits: "View Memory Credits",
      startNgPlus: "Start New Game+",
      confirm: "Confirm",
      cancel: "Cancel",
      close: "Close"
    },
    endings: {
      end_01_warm_home: "Warm Sunlight at Home",
      end_02_alley_king: "Great Boss of the Alley",
      end_03_teahouse_muse: "Mascot of the Hanok Teahouse",
      end_04_seaside_traveler: "Wanderer of the Sea Breeze",
      end_05_roof_guardian: "Sentinel on the Tiled Roof",
      end_06_scholar_cat: "Curious Little Scholar",
      end_07_convenience_star: "Neighborhood Store Star",
      end_08_forest_spirit: "Little Spirit of the Pavilion",
      end_09_gourmet_chef: "Town's Finest Gourmet Cat",
      end_10_gentle_healer: "Gentle Healer of Hearts",
      end_11_night_shadow: "Guardian Under the Moonlight",
      end_12_eternal_companion: "Eternal Companion Beyond 52 Weeks",
      end_13_hidden_secret: "Heir to Papa Cat's Secret"
    }
  }
};

function getByPath(obj, key) {
  if (!obj || !key) return undefined;
  return String(key)
    .split(".")
    .reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

/**
 * 다국어 문자열 조회 헬퍼
 * @param {string} key - 점 표기 키 (예: "stats.bond", "breeds.calico")
 * @param {"ko"|"en"} [lang="ko"] - 언어 코드
 * @param {Object} [vars={}] - 템플릿 치환 변수 (예: { week: 12 })
 * @returns {string}
 */
export function t(key, lang = "ko", vars = {}) {
  const safeLang = I18N_DICT[lang] ? lang : "ko";
  let text = getByPath(I18N_DICT[safeLang], key);

  if (text === undefined && safeLang !== "ko") {
    text = getByPath(I18N_DICT.ko, key);
  }
  if (typeof text !== "string") return String(key);

  return text.replace(/\{(\w+)\}/g, (_, token) =>
    vars[token] !== undefined ? String(vars[token]) : `{${token}}`
  );
}
