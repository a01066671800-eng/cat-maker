// town_board_data.js — 동네 소문 게시판 20종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 동네 소문 게시판 20종 (town_board_data.js)
 * - 플레이어의 스탯, 지역 방문, 주차, 계절, storyFlags 등에 따라 노출되는 동네 사람들의 글 20종
 */
export const TOWN_BOARD_POSTS = [
  {
    id: "BOARD_01_FIRST_ALLEY_PATROL",
    triggerCondition: { visitedNodes: ["alley"], label: "골목길 방문" },
    author: "골목 세탁소 아저씨",
    title: "우리 골목에 새 순찰대원이 생긴 것 같네요",
    body: "요즘 아침마다 화분 사이를 꼼꼼히 살피고 지나가는 고양이 한 마리가 보입니다. 털에 윤기가 도는 걸 보니 누가 정성껏 돌봐주는 모양이네요. 덕분에 골목 분위기가 한결 밝아졌습니다.",
    likes: 14
  },
  {
    id: "BOARD_02_CONVENIENCE_MASCOT",
    triggerCondition: { visitedNodes: ["convenience"], minStats: { bond: 75 }, label: "편의점 앞 방문 + 유대감 75 이상" },
    author: "편의점 알바생 민지",
    title: "야간 근무의 작은 힐링 요정 🐱",
    body: "새벽 두 시쯤 파라솔 밑에 조용히 앉아 있다가 눈이 마주치면 꼬리를 살랑 흔들어 주는 아기 고양이가 있어요. 손님들도 다들 귀엽다고 한 번씩 쳐다보고 갑니다.",
    likes: 27
  },
  {
    id: "BOARD_03_BOND_KNEE_NAP",
    triggerCondition: { minStats: { bond: 175 }, label: "유대감 175 이상" },
    author: "201호 새댁",
    title: "아지트 앞 붙박이 고양이 너무 부러워요",
    body: "방금 아지트 앞을 지나가는데 누군가의 발치에 딱 붙어서 올려다보는 눈빛이 어찌나 다정하던지요. 고양이도 진짜 자기 편을 알아보는구나 싶어서 한참 미소 지었습니다.",
    likes: 32
  },
  {
    id: "BOARD_04_BOND_TOWN_SWEETHEART",
    triggerCondition: { minStats: { bond: 350 }, label: "유대감 350 이상" },
    author: "동네 문방구 할아버지",
    title: "이 동네 최고의 명물, 사랑받는 고양이",
    body: "사람을 저렇게 깊이 믿고 따르는 고양이는 오랜만에 봅니다. 꼬마 애들이 다가가도 먼저 코를 쓱 내밀어 주니 이제 우리 동네 마스코트나 다름없지요.",
    likes: 58
  },
  {
    id: "BOARD_05_WILD_PARKOUR",
    triggerCondition: { minStats: { wild: 175 }, label: "야생성 175 이상" },
    author: "배달 기사 김씨",
    title: "방금 담벼락 2단 점프 보신 분?!",
    body: "신호 대기 중에 봤는데 담벼락에서 전봇대 옆 지붕까지 한 번에 날아오르듯 뛰어올랐습니다. 몸놀림이 완전히 동네 액션 스타 수준이에요. 다치지 않게 조심만 했으면 좋겠네요!",
    likes: 41
  },
  {
    id: "BOARD_06_WILD_ROOF_KING",
    triggerCondition: { visitedNodes: ["tiled_roof"], minStats: { wild: 325 }, label: "기와지붕 방문 + 야생성 325 이상" },
    author: "사진 찍는 대학생",
    title: "노을 지는 기와지붕 위의 작은 호랑이",
    body: "해 질 녘 기와지붕 마루 끝에 우뚝 서서 동네를 내려다보는 실루엣을 찍었습니다. 눈빛이 얼마나 당당하고 멋지던지 한 폭의 수채화 같았어요.",
    likes: 64
  },
  {
    id: "BOARD_07_CURIOSITY_DETECTIVE",
    triggerCondition: { minStats: { curiosity: 200 }, label: "호기심 200 이상" },
    author: "생선가게 아주머니",
    title: "호기심 대장 고양이 목격담",
    body: "상자 하나만 내려놔도 어디서 나타났는지 코를 들이밀고 킁킁거리며 점검을 하네요. 눈이 반짝반짝 빛나는 게 꼭 동네 탐정님 같습니다.",
    likes: 29
  },
  {
    id: "BOARD_08_OBEDIENCE_GREETING",
    triggerCondition: { minStats: { obedience: 200 }, label: "순종도 200 이상" },
    author: "어린이집 선생님",
    title: "아이들 앞에서도 얌전한 예의 바른 고양이",
    body: "하원 시간에 마주쳤는데 시끄러운 소리에도 놀라지 않고 얌전히 앉아서 인사하듯 눈을 깜빡여 줬어요. 어쩜 저렇게 차분하고 똑똑하게 컸을까요.",
    likes: 36
  },
  {
    id: "BOARD_09_VACANT_LOT_HUNTER",
    triggerCondition: { visitedNodes: ["vacant_lot"], label: "공터 방문" },
    author: "강아지 산책러",
    title: "공터 풀숲에서 나비 쫓는 실루엣",
    body: "공터 쪽 풀숲이 부스럭거리길래 봤더니 고양이 한 마리가 매미 소리에 귀를 쫑긋 세우고 있더라고요. 덕분에 공터가 살아 숨 쉬는 놀이터처럼 보였습니다.",
    likes: 21
  },
  {
    id: "BOARD_10_MOUNTAIN_SAGE",
    triggerCondition: { visitedNodes: ["mountain_pavilion"], label: "뒷산 정자 방문" },
    author: "아침 등산객",
    title: "뒷산 정자에서 만난 작은 산신령님",
    body: "새벽 약수터 올라가는 길에 정자 난간에 앉아 바람을 쐬는 고양이를 만났습니다. 멀리 동네 전경을 내려다보는 모습이 제법 철학자 같았어요.",
    likes: 45
  },
  {
    id: "BOARD_11_TEAHOUSE_CALM",
    triggerCondition: { visitedNodes: ["teahouse"], label: "한옥 찻집 앞 방문" },
    author: "한옥 찻집 주인",
    title: "마루 끝에 자주 놀러 오는 반가운 손님",
    body: "처마 밑 풍경 소리가 울릴 때마다 마루 구석에서 조용히 쉬었다 가는 아이가 있습니다. 손님들도 이 고양이 보러 찻집에 다시 온다고 하시네요.",
    likes: 49
  },
  {
    id: "BOARD_12_SEASIDE_WATCHER",
    triggerCondition: { visitedNodes: ["seaside"], label: "바닷가 방파제 방문" },
    author: "등대지기",
    title: "방파제에 바닷바람 쐬러 온 작은 친구",
    body: "갈매기 떼를 구경하며 테트라포드 위를 사뿐히 걷는 고양이를 봤습니다. 비린내 나는 바닷바람도 씩씩하게 맞는 모습이 참 대견하더군요.",
    likes: 53
  },
  {
    id: "BOARD_13_EVALUATION_PRE_BUZZ",
    triggerCondition: { minWeek: 24, label: "24주차 이상 도달" },
    author: "동네 반장님",
    title: "이번 시즌 '우리 동네 베스트 냥이' 기대주!",
    body: "곧 열릴 동네 평가전을 앞두고 이야기가 많네요. 그 아지트에서 챙겨 주는 고양이, 처음엔 조그만 길냥이였는데 요즘은 완전 듬직해졌다고 다들 칭찬입니다.",
    likes: 38
  },
  {
    id: "BOARD_14_EVALUATION_GREAT_JOB",
    triggerCondition: { minWeek: 26, minStats: { bond: 225 }, label: "26주차 이상 + 유대감 225 이상" },
    author: "동물병원 수의사",
    title: "평가전 현장에서 본 가장 건강한 유대감",
    body: "동네 고양이 모임에서 유독 털 상태도 좋고 표정이 편안한 고양이가 있어 눈여겨봤습니다. 보호자분과 눈빛을 맞추는 모습에서 그동안의 정성이 다 보이더군요.",
    likes: 61
  },
  {
    id: "BOARD_15_SPRING_FESTIVAL",
    triggerCondition: { season: "spring", minWeek: 4, label: "봄 계절 방문" },
    author: "꽃집 사장님",
    title: "벚꽃 잎 묻히고 다니는 봄 고양이 🌸",
    body: "가게 앞 벚나무 아래로 지나가더니 콧등에 꽃잎을 하나 붙이고 가네요. 봄바람이랑 저렇게 잘 어울리는 생명체가 또 있을까요.",
    likes: 44
  },
  {
    id: "BOARD_16_SUMMER_RAIN_SHELTER",
    triggerCondition: { season: "summer", label: "여름 계절" },
    author: "편의점 야간 손님",
    title: "소나기 피하러 온 작은 손님과 파라솔",
    body: "갑작스러운 소나기에 다 같이 처마 밑에서 비를 피했는데, 고양이 한 마리가 얌전히 비 그치기를 기다리다 우산 펼치는 소리에 인사하고 사라졌어요.",
    likes: 31
  },
  {
    id: "BOARD_17_AUTUMN_MAPLE_WALK",
    triggerCondition: { season: "autumn", label: "가을 계절" },
    author: "도서관 사서",
    title: "낙엽 밟는 소리를 즐기는 가을 산책가",
    body: "바스락거리는 은행잎 위를 일부러 밟고 지나가며 뒷발로 톡톡 건드려 보는 모습이 너무 사랑스러웠습니다. 가을이 깊어진 게 실감 나네요.",
    likes: 39
  },
  {
    id: "BOARD_18_WINTER_HEATER_GUARD",
    triggerCondition: { season: "winter", label: "겨울 계절" },
    author: "붕어빵 노점 사장님",
    title: "추운 겨울에도 씩씩하게 버텨주는 아지트 고양이",
    body: "요즘 날이 매섭게 추운데도 털이 포동포동하고 건강해 보여서 다행입니다. 골목 이웃들이 따뜻한 방석이랑 밥을 꼬박꼬박 잘 챙겨주시는 덕분이겠죠!",
    likes: 52
  },
  {
    id: "BOARD_19_ACCESSORY_FASHIONISTA",
    triggerCondition: { minEquippedAccessories: 1, label: "액세서리 1개 이상 착용" },
    author: "동네 미용실 원장님",
    title: "어머, 오늘 고양이 패션 너무 센스 있다!",
    body: "조금 전에 귀여운 장식을 달고 골목을 지나가는 걸 봤는데 모델이 따로 없네요. 다음엔 또 어떤 걸 달고 나올지 동네 사람들끼리 은근히 기대 중입니다.",
    likes: 47
  },
  {
    id: "BOARD_20_LEGEND_OF_ALLEY",
    triggerCondition: { minWeek: 48, label: "48주차 이상 도달" },
    author: "동네 사람들 일동",
    title: "일 년을 함께 보낸 우리 동네의 작은 기적",
    body: "봄여름가을겨울 사계절 내내 이 골목을 누비던 작은 길냥이가 어느새 모두의 기억 속에 깊이 자리 잡았습니다. 앞으로도 오래오래 행복하게 지내길 응원할게요!",
    likes: 99
  }
];

/**
 * 현재 게임 상태에 따라 해금(노출) 가능한 동네 소문 게시판 글 목록 반환
 */
export function getAvailableBoardPosts(gameState = {}) {
  const week = gameState.week || 1;
  const season = gameState.season || "spring";
  const stats = gameState.stats || {};
  const visitedNodes = gameState.visitedNodes || [];
  const flags = gameState.storyFlags || {};
  const equippedCount = Array.isArray(gameState.equippedAccessories)
    ? gameState.equippedAccessories.length
    : Object.values(gameState.equippedAccessories || {}).filter(Boolean).length;

  return TOWN_BOARD_POSTS.filter((post) => {
    const cond = post.triggerCondition || {};
    if (cond.minWeek && week < cond.minWeek) return false;
    if (cond.season && season !== cond.season) return false;
    if (cond.visitedNodes && !cond.visitedNodes.every((n) => visitedNodes.includes(n))) return false;
    if (cond.requiredFlags && !cond.requiredFlags.every((f) => Boolean(flags[f]))) return false;
    if (cond.minEquippedAccessories && equippedCount < cond.minEquippedAccessories) return false;
    if (cond.minStats) {
      for (const [k, v] of Object.entries(cond.minStats)) {
        if ((stats[k] || 0) < v) return false;
      }
    }
    return true;
  });
}
