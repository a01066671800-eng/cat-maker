// town_map_data.js — 5개 지역 25종 탐험 이벤트 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커〉 동네 지도 탐험 모듈 (town_map_data.js)
 * - 5개 지역 노드 × 각 5종 이벤트 = 총 25종
 * - type: "encounter" (랜덤 인카운터) | "hidden_item" (숨겨진 아이템) | "npc_quest" (NPC 퀘스트)
 */
export const TOWN_NODES = [
  { id: "alley", name: "골목길", unlockWeek: 1, baseStaminaCost: 8, desc: "익숙한 담벼락과 화분이 놓인 생활권" },
  { id: "convenience", name: "편의점 앞", unlockWeek: 1, baseStaminaCost: 10, desc: "네온사인과 따뜻한 파라솔이 있는 곳" },
  { id: "vacant_lot", name: "공터", unlockWeek: 2, baseStaminaCost: 12, desc: "풀숲과 폐타이어가 쌓인 야생의 놀이터" },
  { id: "tiled_roof", name: "기와지붕", unlockWeek: 5, baseStaminaCost: 14, desc: "동네가 한눈에 내려다보이는 높은 곳" },
  { id: "mountain_pavilion", name: "뒷산 정자", unlockWeek: 8, baseStaminaCost: 16, desc: "바람과 계절의 흔적이 모이는 언덕 위" }
];

export const TOWN_EVENTS = [
  // =========================================================================
  // 1. 골목길 (alley) - 5종
  // =========================================================================
  {
    id: "ALLEY_01_FISH_SHOP_DROP",
    nodeId: "alley",
    type: "npc_quest",
    title: "생선가게 사장님의 잔멸치 심부름",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 50 },
    description: "생선가게 사장님이 '이 녀석, 오늘 장사 잘되게 쥐 한 마리만 쫓아주면 멸치 한 바가지 줄게!'라며 웃으신다.",
    choices: [
      { label: "창고 구석을 매섭게 순찰해 쥐를 쫓아낸다", statDelta: { wild: 5, bond: 4, stamina: -5 }, giveItem: "dried_anchovy", setFlag: "FISH_SHOP_HELPER", reply: "창고 구석을 낮게 엎드려 살피더니, 순식간에 쥐를 몰아냈다. 사장님이 엄지를 세우며 멸치 한 바가지를 안겨 주었다." },

      { label: "귀엽게 야옹 울며 애교로 멸치를 얻어낸다", statDelta: { obedience: 5, bond: 3 }, giveItem: "dried_anchovy", reply: "몸을 비비며 다정하게 울어 보이자, 사장님이 웃음을 참지 못하고 멸치를 한 줌 쥐여 주었다." }

    ]
  },
  {
    id: "ALLEY_02_KIDS_RIBBON",
    nodeId: "alley",
    type: "encounter",
    title: "하굣길 아이들의 강아지풀 놀이",
    conditions: { timeOfDay: ["afternoon"], seasons: ["spring", "autumn"], weathers: ["sunny"], minBond: 0 },
    description: "초등학교를 마친 아이들이 커다란 강아지풀을 흔들며 조심스럽게 다가온다.",
    choices: [
      { label: "점프해서 강아지풀을 낚아채며 신나게 놀아준다", statDelta: { curiosity: 6, bond: 5, stamina: -4 }, unlockAlbum: "ALBUM_ALLEY_PLAY", reply: "강아지풀 끝을 정확히 낚아채자 아이들의 환호가 골목에 울렸다. 한참을 뒤쫓고 도망치며 신나게 놀았다." },

      { label: "담장 위로 뛰어올라 도도하게 구경만 한다", statDelta: { wild: 4, obedience: -2 }, reply: "담벼락 위에서 꼬리를 감은 채 아이들을 내려다보았다. 도도한 자태에 아이들이 더 신기해하며 웃었다." }

    ]
  },
  {
    id: "ALLEY_03_RAIN_CAR_ENGINE",
    nodeId: "alley",
    type: "encounter",
    title: "비 오는 날, 따뜻한 본네트 아래",
    conditions: { timeOfDay: ["morning", "night"], seasons: ["all"], weathers: ["rainy"], minBond: 0 },
    description: "빗줄기를 피해 주차된 차 아래로 들어갔는데, 막 시동이 꺼진 듯 엔진룸이 따뜻하다.",
    choices: [
      { label: "위험할 수 있으니 배수로 옆 처마로 이동한다", statDelta: { curiosity: 4, obedience: 4 }, reply: "젖은 배수로를 따라 처마 밑으로 옮겨 앉았다. 빗물이 떨어지지 않는 자리를 골라 마음이 놓인다." },

      { label: "잠깐만 몸을 녹이다가 인기척이 들리면 재빨리 빠진다", statDelta: { stamina: 8, wild: 3 }, reply: "차체 아래의 온기에 몸을 녹이자 얼어붙었던 발끝이 풀렸다. 인기척이 들리자 재빨리 밖으로 빠져나왔다." }

    ]
  },
  {
    id: "ALLEY_04_LOST_MARBLE",
    nodeId: "alley",
    type: "hidden_item",
    title: "담벼락 틈새의 영롱한 유리구슬",
    conditions: { timeOfDay: ["all"], seasons: ["all"], weathers: ["all"], minBond: 75 },
    description: "오래된 벽돌 틈에서 햇빛을 받아 반짝이는 파란 유리구슬을 발견했다!",
    reward: { statDelta: { curiosity: 5, bond: 2 }, giveItem: "blue_marble", unlockAlbum: "ALBUM_TREASURE_MARBLE" }
  },
  {
    id: "ALLEY_05_GRANDMA_ANCHOVY",
    nodeId: "alley",
    type: "npc_quest",
    title: "골목 할머니의 장바구니 수호",
    conditions: { timeOfDay: ["afternoon"], seasons: ["winter", "autumn"], weathers: ["all"], minBond: 125 },
    description: "할머니가 대문 앞에서 열쇠를 찾으시는 사이, 동네 참새들이 장바구니를 노리고 있다.",
    choices: [
      { label: "장바구니 옆에 늠름히 앉아 끝까지 지킨다", statDelta: { obedience: 7, bond: 8 }, giveItem: "warm_milk", reply: "장바구니 옆에 꼬리를 감고 앉아 참새 떼가 가까이 오지 못하게 막았다. 할머니가 고맙다며 따뜻한 우유를 내밀었다." },

      { label: "참새들을 쫓아내며 사냥 연습을 겸한다", statDelta: { wild: 6, bond: 5 }, reply: "낮게 몸을 웅크렸다가 폴짝 뛰어 참새 떼를 흩어 놓았다. 장바구니는 무사했고, 사냥 감각은 한층 날카로워졌다." }

    ]
  },

  // =========================================================================
  // 2. 편의점 앞 (convenience) - 5종
  // =========================================================================
  {
    id: "CONV_01_MINJI_NIGHT_SNACK",
    nodeId: "convenience",
    type: "npc_quest",
    title: "새벽 알바 민지의 깜짝 츄르",
    conditions: { timeOfDay: ["night"], seasons: ["all"], weathers: ["all"], minBond: 75 },
    description: "민지가 '오늘 마감 진짜 힘들었다… 너 보니까 힘나네!'라며 주머니에서 츄르를 꺼낸다.",
    choices: [
      { label: "민지 손에 얼굴을 비비며 맛있게 받아먹는다", statDelta: { bond: 8, obedience: 4, stamina: 10 }, giveItem: "churu", reply: "민지의 손등에 볼을 비비자 피곤한 기색이 한결 풀렸다. 츄르를 맛있게 받아먹고 빈 봉지까지 핥았다." },

      { label: "조용히 먹고 빈 봉지를 앞발로 톡 건드리며 인사한다", statDelta: { curiosity: 4, bond: 5, stamina: 10 }, reply: "조용히 츄르를 다 먹고 빈 봉지를 앞발로 톡 건드렸다. 민지가 “내일도 와줘” 하고 웃었다." }

    ]
  },
  {
    id: "CONV_02_AUTOMATIC_DOOR",
    nodeId: "convenience",
    type: "encounter",
    title: "열렸다 닫혔다! 신기한 자동문",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 0 },
    description: "발만 디디면 스르륵 열리는 투명한 문. 안에서는 시원한(겨울엔 따뜻한) 바람이 불어 나온다.",
    choices: [
      { label: "문 앞에서 몇 번이나 들락날락하며 원리를 탐구한다", statDelta: { curiosity: 7, stamina: -3 }, reply: "발끝만 대면 문이 스르륵 열렸다. 몇 번을 들어갔다 나와도 신기해서 한참을 문 앞에서 놀았다." },

      { label: "안에는 들어가지 않고 문턱 앞에서 점잖게 기다린다", statDelta: { obedience: 5 }, reply: "문턱 앞에 단정히 앉아 안에서 불어오는 바람만 살짝 맛보았다. 지나가던 손님들이 예쁘다며 웃어 주었다." }
    ]
  },
  {
    id: "CONV_03_HEATER_VENT",
    nodeId: "convenience",
    type: "encounter",
    title: "한겨울 실외기 온풍 명당",
    conditions: { timeOfDay: ["all"], seasons: ["winter"], weathers: ["snowy", "cloudy"], minBond: 0 },
    description: "편의점 뒤편 난방기에서 훈훈한 바람이 나온다. 이미 다른 치즈냥이 한 마리가 눈을 감고 있다.",
    choices: [
      { label: "옆에 조용히 붙어 함께 추위를 피한다", statDelta: { stamina: 12, bond: 4 }, unlockAlbum: "ALBUM_WINTER_WARMTH", reply: "먼저 자리를 잡은 고양이 옆에 나란히 붙어 앉았다. 훈훈한 바람이 두 몸 사이로 스며들어 한기가 사라졌다." },

      { label: "가장 따뜻한 정중앙 자리를 차지하기 위해 기싸움을 한다", statDelta: { wild: 6, stamina: 5 }, reply: "낮게 으르렁거리며 정중앙에 자리를 잡았다. 먼저 있던 고양이가 슬쩍 비켜 주자, 바람이 온몸을 감쌌다." }

    ]
  },
  {
    id: "CONV_04_DROPPED_COIN",
    nodeId: "convenience",
    type: "hidden_item",
    title: "자판기 밑 반짝이는 500원 동전",
    conditions: { timeOfDay: ["night", "afternoon"], seasons: ["all"], weathers: ["all"], minBond: 50 },
    description: "음료 자판기 밑을 긁적거리다 묵직하고 반짝이는 500원 동전과 방울 끈을 꺼냈다!",
    reward: { statDelta: { curiosity: 6 }, giveItem: "shiny_coin" }
  },
  {
    id: "CONV_05_PARASOL_RAIN_SHELTER",
    nodeId: "convenience",
    type: "npc_quest",
    title: "비 오는 날 파라솔 밑 손님맞이",
    conditions: { timeOfDay: ["afternoon", "night"], seasons: ["summer", "spring"], weathers: ["rainy"], minBond: 100 },
    description: "비를 피해 파라솔 아래 서 있는 우울해 보이는 손님. 민지가 '우리 마스코트 좀 봐요!'라고 소개한다.",
    choices: [
      { label: "손님 발치에 동그랗게 앉아 위로의 골골송을 부른다", statDelta: { bond: 8, obedience: 6 }, unlockAlbum: "ALBUM_CONV_MASCOT", reply: "손님 발치에 동그랗게 앉아 골골송을 불렀다. 내려다보던 손님의 굳은 표정이 서서히 풀렸다." },

      { label: "빗방울을 잡으려 폴짝 뛰며 웃음을 선사한다", statDelta: { curiosity: 6, bond: 5 }, reply: "파라솔 끝에서 떨어지는 빗방울을 앞발로 잡으려 폴짝 뛰었다. 지켜보던 손님이 참지 못하고 웃음을 터뜨렸다." }

    ]
  },

  // =========================================================================
  // 3. 공터 (vacant_lot) - 5종
  // =========================================================================
  {
    id: "LOT_01_BUTTERFLY_CHASE",
    nodeId: "vacant_lot",
    type: "encounter",
    title: "봄꽃 위를 나는 노랑나비 떼",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["spring"], weathers: ["sunny"], minBond: 0 },
    description: "개나리가 핀 공터 한가운데, 노랑나비 몇 마리가 코끝을 스칠 듯 낮게 날아다닌다.",
    choices: [
      { label: "낮은 포복으로 숨을 죽였다가 단숨에 점프한다!", statDelta: { wild: 6, curiosity: 5, stamina: -6 }, unlockAlbum: "ALBUM_SPRING_BUTTERFLY", reply: "풀숲에 배를 바짝 붙이고 다가가더니, 단숨에 뛰어올라 나비를 앞발 사이에 담았다. 잠깐 구경하고 놓아주니 한결 시원한 기분이다." },

      { label: "풀밭에 누워 나비들이 춤추는 걸 멍하니 바라본다", statDelta: { stamina: 6, obedience: 3 }, reply: "풀밭에 배를 깔고 누워 나비들이 봄꽃 사이를 오가는 걸 한참 구경했다. 햇살이 등 위로 포근히 내려앉았다." }

    ]
  },
  {
    id: "LOT_02_SUMMER_CICADA",
    nodeId: "vacant_lot",
    type: "encounter",
    title: "한여름 밤의 매미 소동",
    conditions: { timeOfDay: ["night"], seasons: ["summer"], weathers: ["sunny", "cloudy"], minBond: 0 },
    description: "가로등 불빛 아래 떨어진 매미 한 마리가 갑자기 '찌르르!' 하며 날개를 퍼덕였다.",
    choices: [
      { label: "화들짝 놀라며 두 발로 서서 냥냥펀치를 날린다", statDelta: { curiosity: 6, wild: 4, stamina: -4 }, reply: "찌르르 날개를 퍼덕이자 화들짝 두 발로 섰다가 앞발을 연신 휘둘렀다. 매미는 휑 날아올라 가로등 위로 사라졌다." },

      { label: "앞발로 슬쩍 건드려 본 뒤 흥미를 잃고 돌아선다", statDelta: { wild: 3, obedience: 2 }, reply: "앞발로 톡 건드려 보니 매미가 굳어 버렸다. 잠깐 구경하다가 흥미를 잃고 유유히 돌아섰다." }

    ]
  },
  {
    id: "LOT_03_HIDDEN_CATNIP",
    nodeId: "vacant_lot",
    type: "hidden_item",
    title: "담장 구석 자생 개박하(캣닢) 군락",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["spring", "summer", "autumn"], weathers: ["sunny"], minBond: 100 },
    description: "공터 구석에서 정신이 아찔해질 만큼 황홀한 향기가 나는 풀을 발견했다!",
    reward: { statDelta: { wild: 4, curiosity: 6, stamina: 10 }, giveItem: "wild_catnip", unlockAlbum: "ALBUM_CATNIP_HEAVEN" }
  },
  {
    id: "LOT_04_VET_TRAP_RESCUE",
    nodeId: "vacant_lot",
    type: "npc_quest",
    title: "수의사 선생님의 다친 아기고양이 찾기",
    conditions: { timeOfDay: ["afternoon"], seasons: ["all"], weathers: ["cloudy", "rainy"], minBond: 150 },
    description: "동네 수의사 선생님이 폐타이어 더미 사이에서 다친 새끼 고양이를 찾고 계신다. 내 코가 도움이 될 것 같다.",
    choices: [
      { label: "예민한 후각으로 폐타이어 안쪽의 새끼를 찾아 안내한다", statDelta: { bond: 10, curiosity: 6, obedience: 5 }, giveItem: "churu", setFlag: "VET_PARTNER", reply: "폐타이어 틈새를 코로 훑어 숨은 새끼를 찾아냈다. 수의사 선생님이 그 자리로 달려가 새끼를 조심히 꺼냈다." },

      { label: "직접 들어가 새끼를 안심시킨 뒤 밖으로 데려온다", statDelta: { bond: 8, wild: 6, stamina: -6 }, setFlag: "VET_PARTNER", reply: "폐타이어 틈으로 들어가 새끼 옆에 바짝 붙어 앉았다. 잠시 후 떨림이 멈추자, 새끼가 뒤따라 밖으로 걸어 나왔다." }

    ]
  },
  {
    id: "LOT_05_SNOW_FOOTPRINTS",
    nodeId: "vacant_lot",
    type: "encounter",
    title: "아무도 밟지 않은 공터의 첫눈",
    conditions: { timeOfDay: ["morning"], seasons: ["winter"], weathers: ["snowy"], minBond: 0 },
    description: "밤새 소복이 쌓인 흰 눈. 공터 전체가 새하얀 도화지처럼 펼쳐져 있다.",
    choices: [
      { label: "신나게 껑충껑충 뛰어다니며 발자국 꽃을 찍는다", statDelta: { curiosity: 7, wild: 4, stamina: -5 }, unlockAlbum: "ALBUM_FIRST_SNOW", reply: "눈밭을 가로질러 신나게 뛰어다녔다. 발바닥 모양 꽃이 줄지어 피어나자 한바탕 더 뛰었다." },

      { label: "차가운 발을 털며 조심스레 마른 곳을 찾아 걷는다", statDelta: { obedience: 4, wild: 2 }, reply: "발을 번갈아 털며 마른 풀숲 가장자리를 따라 조심조심 걸었다. 눈이 덜 묻는 길을 찾아내니 한결 발이 가볍다." }

    ]
  },

  // =========================================================================
  // 4. 기와지붕 (tiled_roof) - 5종
  // =========================================================================
  {
    id: "ROOF_01_SUNSET_PIGEONS",
    nodeId: "tiled_roof",
    type: "encounter",
    title: "지붕 위 노을과 비둘기 떼의 경주",
    conditions: { timeOfDay: ["afternoon"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 75 },
    description: "붉은 노을이 깔린 기와지붕. 비둘기 몇 마리가 지붕 끝에서 꾸룩거리며 앉아 있다.",
    choices: [
      { label: "기와를 타고 질주해 비둘기 떼를 하늘로 날려 보낸다", statDelta: { wild: 7, stamina: -5 }, unlockAlbum: "ALBUM_ROOF_RUNNER", reply: "기와 능선을 따라 쏜살같이 달려가자 비둘기 떼가 푸드덕 하늘로 날아올랐다. 바람을 가르는 발끝이 짜릿하다." },

      { label: "노을을 감상하며 지붕 꼭대기에서 고독한 사색에 잠긴다", statDelta: { curiosity: 5, bond: 4 }, reply: "지붕 꼭대기에 앉아 붉은 노을을 내려다봤다. 멀리 동네 지붕들이 겹겹이 붉게 물드는 걸 오래 바라보았다." }

    ]
  },
  {
    id: "ROOF_02_CHIMNEY_WARMTH",
    nodeId: "tiled_roof",
    type: "encounter",
    title: "겨울밤 굴뚝 옆의 별빛",
    conditions: { timeOfDay: ["night"], seasons: ["winter", "autumn"], weathers: ["sunny", "cloudy"], minBond: 100 },
    description: "차가운 밤공기 속에서도 구옥 굴뚝 옆은 묘하게 따뜻하다. 고개를 들면 쏟아질 듯한 별빛이 보인다.",
    choices: [
      { label: "별빛 아래서 조용히 그루밍을 하며 내일을 다짐한다", statDelta: { stamina: 10, bond: 6 }, unlockAlbum: "ALBUM_STARRY_ROOF", reply: "굴뚝 옆의 온기에 몸을 녹이며 앞발을 핥았다. 별빛이 쏟아지는 밤하늘 아래에서 내일의 순찰을 다짐했다." },

      { label: "먼 동네 지붕의 다른 고양이 울음소리에 화답한다", statDelta: { wild: 6, curiosity: 4 }, reply: "멀리서 들려오는 울음소리에 길게 대답했다. 어디선가 답이 돌아오자 꼬리 끝이 기분 좋게 떨렸다." }

    ]
  },
  {
    id: "ROOF_03_LOST_EARRING",
    nodeId: "tiled_roof",
    type: "hidden_item",
    title: "까치가 물어다 놓은 반짝이 브로치",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["all"], weathers: ["sunny"], minBond: 125 },
    description: "처마 홈통 구석, 까치가 숨겨 둔 듯한 작은 은색 고양이 브로치가 햇빛에 빛나고 있다!",
    reward: { statDelta: { curiosity: 8, bond: 4 }, giveItem: "silver_brooch", unlockAlbum: "ALBUM_MAGPIE_TREASURE" }
  },
  {
    id: "ROOF_04_EOLRUK_SPARRING",
    nodeId: "tiled_roof",
    type: "npc_quest",
    title: "골목 대장 얼룩이의 지붕 순찰 동행",
    conditions: { timeOfDay: ["night"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 150 },
    description: "얼룩이가 지붕 위에서 턱짓으로 부른다. 오늘 밤 동네 경계 순찰을 같이 돌겠느냐고 묻는 눈치다.",
    choices: [
      { label: "얼룩이와 나란히 지붕을 넘으며 동네 질서를 지킨다", statDelta: { wild: 8, bond: 8, stamina: -6 }, setFlag: "ROOF_PATROL_ALLY", reply: "얼룩이와 나란히 기와를 넘으며 골목 구석까지 살폈다. 이상 없음을 확인하자 얼룩이가 턱으로 고개를 끄덕였다." },

      { label: "더 높은 용평상까지 먼저 올라가 실력을 뽐낸다", statDelta: { wild: 10, curiosity: 5, stamina: -8 }, reply: "얼룩이를 제치고 더 높은 용평상에 먼저 올라섰다. 아래를 내려다보니 동네가 한눈에 들어온다. 얼룩이가 헛웃음을 지었다." }

    ]
  },
  {
    id: "ROOF_05_AUTUMN_PERSIMMON",
    nodeId: "tiled_roof",
    type: "encounter",
    title: "처마 밑에 매달린 달콤한 곶감",
    conditions: { timeOfDay: ["morning"], seasons: ["autumn"], weathers: ["sunny"], minBond: 50 },
    description: "주황빛 곶감들이 바람에 살랑인다. 달콤한 냄새가 코끝을 간질인다.",
    choices: [
      { label: "건드리지 않고 주황빛 풍경 속에서 낮잠만 잔다", statDelta: { obedience: 6, stamina: 8 }, reply: "곶감을 건드리지 않고 처마 그늘에 앉았다. 주황빛 곶감이 바람에 흔들리는 걸 보며 스르르 잠이 들었다." },

      { label: "살짝 냄새만 맡고 떨어지는 낙엽을 대신 잡는다", statDelta: { curiosity: 5 }, reply: "코끝을 간질이며 곶감 냄새만 살짝 맡았다. 이내 바람에 떨어지는 낙엽을 앞발로 톡 잡아채며 놀았다." }

    ]
  },

  // =========================================================================
  // 5. 뒷산 정자 (mountain_pavilion) - 5종
  // =========================================================================
  {
    id: "MTN_01_WILD_SQUIRREL",
    nodeId: "mountain_pavilion",
    type: "encounter",
    title: "도토리를 굴리는 산다람쥐와의 대치",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["autumn", "spring"], weathers: ["sunny"], minBond: 100 },
    description: "정자 기둥을 타고 오르내리는 작은 다람쥐가 도토리를 품에 안고 째려본다.",
    choices: [
      { label: "야생 본능을 깨워 나무 위까지 추격전을 벌인다", statDelta: { wild: 9, stamina: -7 }, reply: "기둥을 박차고 나무 위로 뛰어올랐다. 다람쥐와 가지 사이를 몇 번이나 오르내리다, 결국 도토리 하나를 떨어뜨려 놓았다." },

      { label: "싸울 뜻이 없음을 보여주려 꼬리를 낮추고 구경한다", statDelta: { curiosity: 6, obedience: 4 }, unlockAlbum: "ALBUM_SQUIRREL_FRIEND", reply: "꼬리를 낮추고 가만히 앉아 바라보자, 다람쥐가 한참을 경계하다 슬슬 도토리를 굴리기 시작했다." }

    ]
  },
  {
    id: "MTN_02_FIREFLY_NIGHT",
    nodeId: "mountain_pavilion",
    type: "encounter",
    title: "여름밤 정자를 감싸는 반딧불이",
    conditions: { timeOfDay: ["night"], seasons: ["summer"], weathers: ["sunny", "cloudy"], minBond: 175 },
    description: "도심 불빛이 닿지 않는 뒷산 정자. 초록빛 반딧불이들이 별처럼 둥실 떠올랐다.",
    choices: [
      { label: "반딧불이 불빛 사이로 조용히 걸으며 신비로운 밤을 즐긴다", statDelta: { bond: 10, curiosity: 8 }, unlockAlbum: "ALBUM_FIREFLY_MAGIC", reply: "초록빛 반딧불이 사이를 천천히 걸었다. 발끝마다 빛이 떠오르더니, 정자 앞이 작은 은하수처럼 반짝였다." },

      { label: "앞발로 빛을 살짝 건드려 보며 호기심을 채운다", statDelta: { curiosity: 10, wild: 4 }, reply: "앞발을 뻗어 반딧불이를 살짝 건드려 보았다. 손등에 닿은 빛이 잠깐 머물다 스르르 날아올랐다." }

    ]
  },
  {
    id: "MTN_03_ANCIENT_BELL",
    nodeId: "mountain_pavilion",
    type: "hidden_item",
    title: "정자 주춧돌 아래 묻힌 오래된 행운 부적",
    conditions: { timeOfDay: ["all"], seasons: ["all"], weathers: ["all"], minBond: 200 },
    description: "정자 계단 틈새에서 붉은 매듭이 달린 작은 고양이 목각 부적을 발견했다!",
    reward: { statDelta: { bond: 8, curiosity: 8 }, giveItem: "lucky_charm", unlockAlbum: "ALBUM_MOUNTAIN_CHARM" }
  },
  {
    id: "MTN_04_HIKER_TREAT",
    nodeId: "mountain_pavilion",
    type: "npc_quest",
    title: "아침 등산객 할아버지의 길 안내",
    conditions: { timeOfDay: ["morning"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 125 },
    description: "안개가 살짝 낀 아침, 갈림길에서 잠시 멈춘 등산객이 '어이구, 산고양이님! 정자 가는 길이 이쪽 맞나?' 하고 묻는다.",
    choices: [
      { label: "앞장서서 또박또박 정자 계단까지 안내해 드린다", statDelta: { obedience: 8, bond: 7 }, giveItem: "churu", reply: "등산객 앞에 서서 몇 걸음씩 멈춰 가며 정자 계단까지 안내했다. 할아버지가 고맙다며 츄르를 건넸다." },

      { label: "바위 위에 앉아 앞발로 방향만 쓱 가리키고 사라진다", statDelta: { wild: 7, curiosity: 5 }, reply: "바위 위에 앉아 앞발로 정자 쪽을 쓱 가리켰다. 할아버지가 한참 고개를 끄덕이더니 알맞은 길로 들어섰다." }

    ]
  },
  {
    id: "MTN_05_FIRST_SUNRISE",
    nodeId: "mountain_pavilion",
    type: "encounter",
    title: "겨울 안개 너머, 도시를 비추는 아침 해",
    conditions: { timeOfDay: ["morning"], seasons: ["winter"], weathers: ["sunny"], minBond: 225 },
    description: "정자 난간에 올라서니 발아래로 우리가 살아가는 동네가 한눈에 보인다. 차가운 공기 너머로 붉은 해가 떠오른다.",
    choices: [
      { label: "가슴을 쫙 펴고 새로운 계절을 향해 길게 기지개를 켠다", statDelta: { wild: 8, bond: 10, stamina: 10 }, unlockAlbum: "ALBUM_MOUNTAIN_SUNRISE", reply: "난간 위에 올라 가슴을 쫙 펴고 앞발을 길게 뻗었다. 안개 너머로 해가 떠오르자 동네 전체가 환하게 밝아졌다." }

    ]
  }
];
