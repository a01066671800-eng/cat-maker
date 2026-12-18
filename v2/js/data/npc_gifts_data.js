// npc_gifts_data.js — 탐험 수집품 선물 7종 & 단골 NPC 답례 편지/보상 7종 (대선(@daeseon9)님 비서 모듈 원문)
// npc_gifts_data.js
// 〈길냥이 메이커 2.0〉 탐험 수집품 선물 7종 & 단골 NPC 답례 편지/보상 7종 (총 14종)

export const EXPLORE_GIFTS = [
  {
    id: 'gift_pinecone',
    name: '솔방울',
    emoji: '🌲',
    description: '소나무 아래서 주운 바싹 마른 솔방울. 은은한 솔향이 난다.',
    preferredNpc: 'grandma',
    findSpot: 'back_alley',
  },
  {
    id: 'gift_seashell',
    name: '무지개 조개껍질',
    emoji: '🐚',
    description: '파도에 씻겨 반짝이는 분홍빛 작은 조개껍질.',
    preferredNpc: 'fish',
    findSpot: 'market',
  },
  {
    id: 'gift_clover',
    name: '네잎클로버 책갈피',
    emoji: '🍀',
    description: '담벼락 풀숲에서 우연히 발견한 행운의 네잎클로버.',
    preferredNpc: 'conv',
    findSpot: 'convenience_store',
  },
  {
    id: 'gift_wildflower',
    name: '말린 들꽃 다발',
    emoji: '🌼',
    description: '볕 좋은 공터에서 꺾어 온 노란 민들레와 개망초.',
    preferredNpc: 'vet',
    findSpot: 'park',
  },
  {
    id: 'gift_marble',
    name: '파란 유리구슬',
    emoji: '🔮',
    description: '학교 앞 골목 틈새에서 빛나던 투명한 유리구슬.',
    preferredNpc: 'kids',
    findSpot: 'school_gate',
  },
  {
    id: 'gift_maple_leaf',
    name: '붉은 단풍잎',
    emoji: '🍁',
    description: '한옥 지붕 너머로 날아온 선명한 진홍빛 단풍잎.',
    preferredNpc: 'tea_master',
    findSpot: 'hanok_teahouse',
  },
  {
    id: 'gift_sea_glass',
    name: '바다 유리 조각',
    emoji: '💎',
    description: '파도에 오래 깎여 모서리가 둥글고 보드라운 초록빛 바다 유리.',
    preferredNpc: 'lighthouse_keeper',
    findSpot: 'breakwater',
  },
];

export const NPC_REPLY_LETTERS = [
  {
    id: 'reply_grandma',
    npcId: 'grandma',
    npcName: '골목 끝 할머니',
    giftId: 'gift_pinecone',
    flag: 'npc_gift_grandma_done',
    letterTitle: '평상에 둔 솔방울 향기',
    letterBody:
      '꼬마야, 네가 물어다 준 솔방울을 처마 평상 화분 옆에 두었더니 평상 끝까지 숲 내음이 가득하구나. 추운 날엔 언제든 평상 밑 따뜻한 방석으로 들어오렴.',
    rewards: {
      bond: 30,
      coins: 40,
      propId: 'prop_check_cushion',
      titleId: 'title_grandma_darling',
      titleName: '처마 평상의 작은 손님',
    },
  },
  {
    id: 'reply_fish',
    npcId: 'fish',
    npcName: '생선가게 아저씨',
    giftId: 'gift_seashell',
    flag: 'npc_gift_fish_done',
    letterTitle: '바다 냄새 나는 꼬마에게',
    letterBody:
      '야, 이 녀석아! 이렇게 예쁜 조개껍질은 어디서 났냐? 가게 카운터 어항 옆에 딱 올려뒀다. 오늘 저녁엔 특별히 잔뼈 없는 고등어 자투리 챙겨 줄게!',
    rewards: {
      bond: 30,
      coins: 55,
      propId: null,
      titleId: 'title_fish_vip',
      titleName: '어시장 명예 단골',
    },
  },
  {
    id: 'reply_conv',
    npcId: 'conv',
    npcName: '편의점 야간 알바생',
    giftId: 'gift_clover',
    flag: 'npc_gift_conv_done',
    letterTitle: '새벽 교대 전 작은 행운',
    letterBody:
      '야옹아, 네가 주고 간 네잎클로버를 내 명찰 뒤에 끼워 뒀어. 덕분에 오늘 야간 손님들도 다들 친절하고 시간도 금방 가더라. 고마워, 내일도 간식 줄게!',
    rewards: {
      bond: 25,
      coins: 50,
      propId: 'prop_mood_lamp',
      titleId: 'title_midnight_clover',
      titleName: '새벽 편의점의 행운부적',
    },
  },
  {
    id: 'reply_vet',
    npcId: 'vet',
    npcName: '동물병원 선생님',
    giftId: 'gift_wildflower',
    flag: 'npc_gift_vet_done',
    letterTitle: '진료실 선반 위의 노란 꽃',
    letterBody:
      '씩씩한 친구야, 네가 가져다준 들꽃을 작은 유리병에 꽂아 진료실 선반에 두었단다. 아픈 동물 친구들도 꽃을 보며 조금씩 기운을 내는 것 같아. 항상 건강하길!',
    rewards: {
      bond: 30,
      coins: 45,
      propId: 'prop_cat_grass',
      titleId: 'title_vet_helper',
      titleName: '진료실의 치유 요정',
    },
  },
  {
    id: 'reply_kids',
    npcId: 'kids',
    npcName: '초등학생 삼총사',
    giftId: 'gift_marble',
    flag: 'npc_gift_kids_done',
    letterTitle: '보물 1호 유리구슬!',
    letterBody:
      '야옹아 대박! 우리가 제일 아끼던 구슬이랑 똑같은 색깔이야! 우리 비밀 아지트 보물상자에 잘 넣어 뒀어. 내일 학교 끝나고 또 놀자!',
    rewards: {
      bond: 35,
      coins: 35,
      propId: 'prop_2tier_tower',
      titleId: 'title_kids_captain',
      titleName: '골목 비밀기지 대장',
    },
  },
  {
    id: 'reply_tea_master',
    npcId: 'tea_master',
    npcName: '한옥 찻집 주인',
    giftId: 'gift_maple_leaf',
    flag: 'npc_gift_tea_master_done',
    letterTitle: '찻상 위의 붉은 가을',
    letterBody:
      '고운 발걸음의 손님아, 네가 놓고 간 단풍잎을 말려 다관 덮개 위에 띄워 두었단다. 찻잔에 스민 은은한 빛깔처럼 네 하루도 늘 따뜻하고 고요하기를.',
    rewards: {
      bond: 30,
      coins: 60,
      propId: 'prop_brass_windchime',
      titleId: 'title_teahouse_muse',
      titleName: '다실의 풍류 고양이',
    },
  },
  {
    id: 'reply_lighthouse_keeper',
    npcId: 'lighthouse_keeper',
    npcName: '방파제 등대지기',
    giftId: 'gift_sea_glass',
    flag: 'npc_gift_lighthouse_done',
    letterTitle: '등대 불빛을 닮은 조각',
    letterBody:
      '바다 친구야, 햇빛에 비춰 보니 꼭 에메랄드빛 파도 같구나. 등대 전망대 난간에 올려두었으니, 밤바다가 어두워도 길을 잃지 말고 언제든 놀러 오렴.',
    rewards: {
      bond: 35,
      coins: 65,
      propId: 'prop_waterwheel_fountain',
      titleId: 'title_lighthouse_companion',
      titleName: '등대지기의 별빛 친구',
    },
  },
];

export const NPC_GIFTS = {
  gifts: EXPLORE_GIFTS,
  replies: NPC_REPLY_LETTERS,
};

export function findNpcGiftMatch(giftId, npcId) {
  const gift = EXPLORE_GIFTS.find((g) => g.id === giftId);
  const reply = NPC_REPLY_LETTERS.find((r) => r.npcId === npcId && r.giftId === giftId);
  if (!gift || !reply) return null;
  return { gift, reply };
}

export default NPC_GIFTS;
