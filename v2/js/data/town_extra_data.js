// town_extra_data.js — 신규 지역 2곳(한옥 찻집 앞·바닷가 방파제) + 이벤트 10종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 신규 동네 탐험 지역 2곳 & 이벤트 10종
 * - 기존 TOWN_NODES / TOWN_EVENTS 와 동일 스키마
 * - stats 키: obedience, wild, curiosity, bond, stamina
 */
export const TOWN_NODES_EXTRA = [
  {
    id: "teahouse",
    name: "한옥 찻집 앞",
    unlockWeek: 10,
    baseStaminaCost: 12,
    desc: "은은한 차 향과 댓돌 위 햇볕이 고요히 머무는 한옥 마당"
  },
  {
    id: "seaside",
    name: "바닷가 방파제",
    unlockWeek: 14,
    baseStaminaCost: 16,
    desc: "시원한 파도 소리와 갈매기, 빨간 등대가 이어지는 바닷길"
  }
];

export const TOWN_EVENTS_EXTRA = [
  // =========================================================================
  // 1. 한옥 찻집 앞 (teahouse) - 5종
  // =========================================================================
  {
    id: "TEA_01_OWNER_WARM_MILK",
    nodeId: "teahouse",
    type: "npc_quest",
    title: "찻집 주인의 따뜻한 대추차 향기",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["autumn", "winter"], weathers: ["sunny", "cloudy"], minBond: 75 },
    description: "찻집 주인이 댓돌에 앉아 고운 찻잔을 데우며 '오늘 바람이 차네, 잠깐 마루 밑에서 몸 좀 녹일래?' 하고 부른다.",
    choices: [
      { label: "댓돌 위 양지바른 곳에 둥글게 말고 앉아 인사를 건넨다", statDelta: { obedience: 6, bond: 7, stamina: 10 }, giveItem: "warm_milk", setFlag: "TEAHOUSE_REGULAR" },
      { label: "차 향기만 살짝 맡고 처마 끝 풍경 소리를 들으러 오른다", statDelta: { curiosity: 6, wild: 3 } }
    ]
  },
  {
    id: "TEA_02_WIND_CHIME",
    nodeId: "teahouse",
    type: "encounter",
    title: "처마 밑 물고기 풍경과의 눈맞춤",
    conditions: { timeOfDay: ["afternoon"], seasons: ["spring", "summer"], weathers: ["sunny", "cloudy"], minBond: 0 },
    description: "바람이 불 때마다 처마 끝에 매달린 작은 놋쇠 물고기 풍경이 '딸랑' 맑은 소리를 내며 반짝인다.",
    choices: [
      { label: "폴짝 뛰어올라 흔들리는 물고기 그림자를 앞발로 건드린다", statDelta: { curiosity: 7, wild: 4, stamina: -4 }, unlockAlbum: "ALBUM_TEAHOUSE_CHIME" },
      { label: "마루 그늘에 누워 풍경 소리를 자장가 삼아 눈을 감는다", statDelta: { stamina: 8, obedience: 4 } }
    ]
  },
  {
    id: "TEA_03_RAIN_VERANDA",
    nodeId: "teahouse",
    type: "encounter",
    title: "비 오는 날 툇마루 아래 낙수 구경",
    conditions: { timeOfDay: ["morning", "night"], seasons: ["all"], weathers: ["rainy"], minBond: 50 },
    description: "기와 끝에서 떨어지는 빗방울이 돌확 속 수면에 동그란 파문을 만든다. 툇마루 아래는 빗방울 하나 들이치지 않는다.",
    choices: [
      { label: "돌확 가장자리에 앉아 물결이 퍼지는 걸 한참 들여다본다", statDelta: { curiosity: 6, bond: 4 } },
      { label: "빗소리에 맞춰 조용히 그루밍을 하며 체력을 아낀다", statDelta: { stamina: 10, obedience: 3 } }
    ]
  },
  {
    id: "TEA_04_HIDDEN_TEA_POUCH",
    nodeId: "teahouse",
    type: "hidden_item",
    title: "장독대 옆 마른 쑥 향주머니",
    conditions: { timeOfDay: ["all"], seasons: ["all"], weathers: ["all"], minBond: 100 },
    description: "찻집 뒤편 장독대 틈새에서 은은한 마른 쑥과 박하 향이 배어 나온 작은 비단 주머니를 발견했다!",
    reward: { statDelta: { curiosity: 5, bond: 4, stamina: 5 }, giveItem: "herbal_sachet", unlockAlbum: "ALBUM_HERB_POUCH" }
  },
  {
    id: "TEA_05_NIGHT_LANTERN_GUEST",
    nodeId: "teahouse",
    type: "npc_quest",
    title: "늦은 밤 한옥 문 앞의 길 잃은 손님",
    conditions: { timeOfDay: ["night"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 150 },
    description: "골목 어귀에서 찻집을 못 찾고 두리번거리는 손님이 보인다. 찻집 주인이 아직 등불을 켜 두고 기다리는 중이다.",
    choices: [
      { label: "작은 야옹 소리로 시선을 끈 뒤 한옥 대문 앞까지 앞장선다", statDelta: { obedience: 8, bond: 8 }, giveItem: "churu", setFlag: "TEAHOUSE_GUIDE" },
      { label: "담장 위에서 등불 쪽을 향해 꼬리를 흔들어 방향만 알려 준다", statDelta: { curiosity: 6, wild: 4 } }
    ]
  },

  // =========================================================================
  // 2. 바닷가 방파제 (seaside) - 5종
  // =========================================================================
  {
    id: "SEA_01_LIGHTHOUSE_FISH",
    nodeId: "seaside",
    type: "npc_quest",
    title: "등대지기의 방금 낚은 전갱이 한 마리",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 100 },
    description: "빨간 등대 아래에서 낚싯대를 걷던 등대지기가 '어이, 꼬마 친구! 오늘 물때가 좋아서 녀석들이 실하구나'라며 작은 생선을 내민다.",
    choices: [
      { label: "바닥에 내려준 생선을 감사히 받아 야무지게 챙긴다", statDelta: { bond: 8, stamina: 12 }, giveItem: "fresh_mackerel", setFlag: "LIGHTHOUSE_FRIEND" },
      { label: "등대지기 장화 옆에 먼저 부비적거리며 예의를 표한다", statDelta: { obedience: 7, bond: 9 }, giveItem: "fresh_mackerel" }
    ]
  },
  {
    id: "SEA_02_SEAGULL_STANDOFF",
    nodeId: "seaside",
    type: "encounter",
    title: "테트라포드 위 갈매기와의 신경전",
    conditions: { timeOfDay: ["afternoon"], seasons: ["spring", "summer", "autumn"], weathers: ["sunny"], minBond: 0 },
    description: "바닷바람이 거센 방파제 끝, 커다란 흰 갈매기 한 마리가 멸치 부스러기를 두고 날개를 쫙 펴며 위협한다.",
    choices: [
      { label: "낮게 웅크린 채 날카로운 눈빛으로 물러서지 않는다", statDelta: { wild: 8, stamina: -5 }, unlockAlbum: "ALBUM_SEAGULL_RIVAL" },
      { label: "굳이 다투지 않고 파도 부서지는 소리를 들으며 자리를 옮긴다", statDelta: { obedience: 5, curiosity: 3 } }
    ]
  },
  {
    id: "SEA_03_SUNSET_WAVES",
    nodeId: "seaside",
    type: "encounter",
    title: "붉게 물든 수평선과 등대 불빛",
    conditions: { timeOfDay: ["night"], seasons: ["all"], weathers: ["sunny", "cloudy"], minBond: 125 },
    description: "어둠이 내린 방파제 끝에서 등대가 빙글빙글 따뜻한 빛을 비춘다. 검은 바다 위로 은빛 물결이 반짝인다.",
    choices: [
      { label: "등대 불빛이 닿는 난간에 올라 먼 바다를 바라본다", statDelta: { curiosity: 7, bond: 6 }, unlockAlbum: "ALBUM_LIGHTHOUSE_NIGHT" },
      { label: "밤바다 갯바위 사이에서 게와 작은 물고기를 쫓아본다", statDelta: { wild: 7, stamina: -4 } }
    ]
  },
  {
    id: "SEA_04_HIDDEN_SEASHELL",
    nodeId: "seaside",
    type: "hidden_item",
    title: "파도에 밀려온 무지개빛 자개 조개껍데기",
    conditions: { timeOfDay: ["morning", "afternoon"], seasons: ["summer", "autumn"], weathers: ["all"], minBond: 75 },
    description: "방파제 계단 아래 얕은 모래 틈에서 햇빛마다 색이 달라지는 영롱한 소라·조개껍데기를 주웠다!",
    reward: { statDelta: { curiosity: 7, bond: 3 }, giveItem: "pearl_shell", unlockAlbum: "ALBUM_PEARL_SHELL" }
  },
  {
    id: "SEA_05_STORM_WARNING",
    nodeId: "seaside",
    type: "npc_quest",
    title: "비바람 몰아치는 방파제 순찰 동행",
    conditions: { timeOfDay: ["morning", "night"], seasons: ["summer", "winter"], weathers: ["rainy", "snowy"], minBond: 175 },
    description: "파도가 높게 치는 궂은 날, 등대지기가 우비를 여미고 방파제 끝 차단줄을 점검하러 나선다.",
    choices: [
      { label: "처마 밑에서 기다리지 않고 등대 초소 앞까지 따라가 곁을 지킨다", statDelta: { bond: 10, wild: 6, stamina: -6 }, setFlag: "SEASIDE_GUARDIAN" },
      { label: "등대지기 발밑에 있는 빗물 웅덩이를 피해 안전한 바위 길을 짚어 준다", statDelta: { curiosity: 6, obedience: 6, bond: 6 } }
    ]
  }
];
