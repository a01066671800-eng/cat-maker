// season_festivals_data.js — 4계절 특별 축제 4종 (대선(@daeseon9)님 비서 모듈 원문)
// season_festivals_data.js
// 〈길냥이 메이커 2.0〉 4계절 특별 축제 이벤트 4종 (2~3단계 미니 선택지 · 보상 포함)

export const SEASON_FESTIVALS = [
  {
    id: 'fest_spring_cherry_market',
    season: 'spring',
    week: 11,
    title: '벚꽃 야시장',
    intro:
      '봄바람에 벚꽃잎이 눈처럼 흩날리는 밤, 골목 광장에 반짝이는 야시장이 열렸습니다. 고소한 닭꼬치 냄새와 사람들의 웃음소리 사이로 고양이가 코를 킁킁거리며 발걸음을 옮깁니다.',
    albumReward: {
      id: 'album_fest_spring_cherry',
      title: '벚꽃 아래의 작은 손님',
    },
    titleReward: {
      id: 'title_cherry_gourmet',
      name: '벚꽃 야시장 미식가',
    },
    stages: [
      {
        stage: 1,
        prompt: '형형색색의 노점 앞, 가장 먼저 어디로 발길을 돌릴까요?',
        choices: [
          {
            id: 'a',
            label: '따끈한 구이 냄새가 나는 생선 꼬치 노점',
            nextStage: 2,
            resultText: '노점 사장님이 넉살 좋은 고양이에게 작은 구이 한 점을 살짝 떼어 주었습니다.',
            effects: { obedience: 1, wild: 0, curiosity: 2, bond: 3, stamina: 6, coins: 0 },
            addFlags: ['fest_spring_visited_food'],
          },
          {
            id: 'b',
            label: '반짝이는 유리 풍경과 리본을 파는 잡화점',
            nextStage: 2,
            resultText: '흔들리는 리본을 앞발로 톡 치는 모습에 주변 손님들이 미소를 지었습니다.',
            effects: { obedience: 2, wild: 1, curiosity: 4, bond: 2, stamina: -2, coins: 15 },
            addFlags: ['fest_spring_visited_craft'],
          },
        ],
      },
      {
        stage: 2,
        prompt: '야시장 한가운데 벚꽃 나무 아래에서 사람들이 버스킹을 시작했습니다.',
        choices: [
          {
            id: 'a',
            label: '연주자 옆 상자 위에 올라가 당당히 자리를 잡는다',
            nextStage: 3,
            resultText: '기타 선율에 맞춰 꼬리를 살랑이자 관객들이 박수와 동전을 건넸습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 2, bond: 4, stamina: -3, coins: 40 },
            addFlags: ['fest_spring_busking_star'],
          },
          {
            id: 'b',
            label: '흩날리는 꽃잎을 쫓아 나무 사이를 뛰어논다',
            nextStage: 3,
            resultText: '분홍빛 꽃비를 맞으며 펄쩍 뛰는 모습이 야시장 최고의 명장면이 되었습니다.',
            effects: { obedience: 0, wild: 4, curiosity: 3, bond: 3, stamina: -5, coins: 10 },
            addFlags: ['fest_spring_petal_chaser'],
          },
        ],
      },
      {
        stage: 3,
        prompt: '야시장이 파할 무렵, 골목 이웃과 나란히 벚꽃길을 걸어 돌아갑니다.',
        choices: [
          {
            id: 'a',
            label: '골목 이웃의 발걸음에 맞춰 보폭을 나란히 걷는다',
            nextStage: null,
            resultText: '꽃잎이 내려앉은 밤길을 함께 걸으며 봄밤의 따뜻한 추억을 남겼습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 0, bond: 6, stamina: 4, coins: 0 },
            addFlags: ['fest_spring_cleared', 'album_fest_spring_cherry', 'title_cherry_gourmet'],
          },
          {
            id: 'b',
            label: '마지막까지 남아 떨어진 벚꽃 잎 하나를 물어다 준다',
            nextStage: null,
            resultText: '입에 물고 온 작은 꽃잎 선물에 받은 이의 마음이 포근해졌습니다.',
            effects: { obedience: 1, wild: 2, curiosity: 2, bond: 7, stamina: 2, coins: 20 },
            addFlags: ['fest_spring_cleared', 'album_fest_spring_cherry', 'title_cherry_gourmet'],
          },
        ],
      },
    ],
  },

  {
    id: 'fest_summer_beach_fireworks',
    season: 'summer',
    week: 23,
    title: '바닷가 불꽃놀이',
    intro:
      '후덥지근한 여름밤, 시원한 파도 소리가 들리는 백사장에서 여름 축제가 열렸습니다. 밤하늘에 첫 불꽃이 터질 준비를 하는 사이, 모래사장 위 고양이의 눈이 커집니다.',
    albumReward: {
      id: 'album_fest_summer_fireworks',
      title: '밤하늘과 모래사장의 두 그림자',
    },
    titleReward: {
      id: 'title_summer_wave_watcher',
      name: '여름밤 파도 감상가',
    },
    stages: [
      {
        stage: 1,
        prompt: '모래사장에 도착하자마자 귓가에 철썩이는 파도 소리가 들립니다.',
        choices: [
          {
            id: 'a',
            label: '물가 근처로 다가가 밀려오는 흰 거품을 구경한다',
            nextStage: 2,
            resultText: '발끝에 닿을 듯 말 듯 스치는 시원한 파도에 기분이 상쾌해졌습니다.',
            effects: { obedience: 0, wild: 3, curiosity: 4, bond: 2, stamina: -2, coins: 0 },
            addFlags: ['fest_summer_wave_play'],
          },
          {
            id: 'b',
            label: '평상 위 그늘에 앉아 얼음물과 간식을 챙겨 먹는다',
            nextStage: 2,
            resultText: '시원한 바람을 쐬며 에너지를 채워 한여름 더위를 거뜬히 이겨냈습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 1, bond: 3, stamina: 8, coins: 0 },
            addFlags: ['fest_summer_cool_rest'],
          },
        ],
      },
      {
        stage: 2,
        prompt: '펑! 하는 소리와 함께 밤하늘에 거대한 금빛 불꽃이 피어올랐습니다.',
        choices: [
          {
            id: 'a',
            label: '놀란 마음을 가라앉히고 곁에 있던 이의 품으로 파고든다',
            nextStage: 3,
            resultText: '따뜻한 손길로 귀를 감싸주자, 이내 안심하고 함께 하늘을 올려다보았습니다.',
            effects: { obedience: 4, wild: 0, curiosity: 1, bond: 6, stamina: 2, coins: 0 },
            addFlags: ['fest_summer_hugged'],
          },
          {
            id: 'b',
            label: '높은 방파제 위에 올라가 불꽃의 궤적을 끝까지 쫓는다',
            nextStage: 3,
            resultText: '거침없는 눈빛으로 밤하늘을 바라보는 늠름한 모습에 환호가 터졌습니다.',
            effects: { obedience: 0, wild: 4, curiosity: 4, bond: 3, stamina: -4, coins: 30 },
            addFlags: ['fest_summer_brave_gaze'],
          },
        ],
      },
      {
        stage: 3,
        prompt: '불꽃놀이의 피날레가 끝나고 잔잔한 바다가 다시 고요해졌습니다.',
        choices: [
          {
            id: 'a',
            label: '모래 위에 나란히 찍힌 발자국을 바라보며 돌아간다',
            nextStage: null,
            resultText: '여름밤 바닷바람 속에 오래 남을 추억 한 장이 새겨졌습니다.',
            effects: { obedience: 2, wild: 1, curiosity: 1, bond: 5, stamina: 4, coins: 15 },
            addFlags: ['fest_summer_cleared', 'album_fest_summer_fireworks', 'title_summer_wave_watcher'],
          },
        ],
      },
    ],
  },

  {
    id: 'fest_autumn_hanok_moon',
    season: 'autumn',
    week: 35,
    title: '한옥 달맞이',
    intro:
      '선선한 가을밤, 기와지붕 위로 커다란 보름달이 떠오른 한옥 마을에서 달맞이 축제가 열렸습니다. 은은한 청사초롱 불빛 아래 처마 평상에 고양이와 나란히 앉았습니다.',
    albumReward: {
      id: 'album_fest_autumn_moon',
      title: '기와 위에서 올려다본 보름달',
    },
    titleReward: {
      id: 'title_autumn_moon_friend',
      name: '보름달의 꼬마 시인',
    },
    stages: [
      {
        stage: 1,
        prompt: '한옥 마당 곳곳에 은은한 초롱불과 소원 종이가 걸려 있습니다.',
        choices: [
          {
            id: 'a',
            label: '기와지붕 햇볕의 온기가 남은 처마 아래를 탐험한다',
            nextStage: 2,
            resultText: '고즈넉한 나무 기둥 냄새를 맡으며 기품 있는 걸음을 뽐냈습니다.',
            effects: { obedience: 1, wild: 2, curiosity: 4, bond: 2, stamina: -2, coins: 20 },
            addFlags: ['fest_autumn_hanok_walk'],
          },
          {
            id: 'b',
            label: '전통 다과상 옆 방석에 얌전히 식빵을 굽는다',
            nextStage: 2,
            resultText: '한옥 풍경과 어우러진 단정한 자태에 방문객들이 사진을 찍어 갔습니다.',
            effects: { obedience: 4, wild: 0, curiosity: 1, bond: 4, stamina: 5, coins: 25 },
            addFlags: ['fest_autumn_tea_loaf'],
          },
        ],
      },
      {
        stage: 2,
        prompt: '자정이 가까워지자 마당 가운데서 다 함께 보름달을 향해 소원을 빕니다.',
        choices: [
          {
            id: 'a',
            label: '곁에 앉은 이의 다리에 앞발을 올리고 달을 함께 바라본다',
            nextStage: null,
            resultText: '"앞으로도 건강하게 오래 함께하게 해주세요." 조용한 기도 위로 달빛이 내려앉았습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 2, bond: 7, stamina: 4, coins: 10 },
            addFlags: ['fest_autumn_cleared', 'album_fest_autumn_moon', 'title_autumn_moon_friend'],
          },
          {
            id: 'b',
            label: '낮은 담장 위로 뛰어올라 달빛 아래 멋진 포즈를 취한다',
            nextStage: null,
            resultText: '보름달을 배경으로 실루엣을 뽐내는 모습이 한 폭의 수묵화처럼 아름다웠습니다.',
            effects: { obedience: 1, wild: 3, curiosity: 3, bond: 5, stamina: 0, coins: 35 },
            addFlags: ['fest_autumn_cleared', 'album_fest_autumn_moon', 'title_autumn_moon_friend'],
          },
        ],
      },
    ],
  },

  {
    id: 'fest_winter_snow_bungeoppang',
    season: 'winter',
    week: 47,
    title: '첫눈 붕어빵 축제',
    intro:
      '하늘에서 첫눈이 소복소복 내리기 시작한 겨울 저녁, 골목 어귀에 김이 모락모락 피어오르는 붕어빵 축제가 열렸습니다. 고소한 버터와 반죽 냄새가 추위를 녹여 줍니다.',
    albumReward: {
      id: 'album_fest_winter_snow',
      title: '첫눈 맞은 코끝과 따뜻한 붕어빵',
    },
    titleReward: {
      id: 'title_winter_snow_keeper',
      name: '첫눈 속 따뜻한 화로',
    },
    stages: [
      {
        stage: 1,
        prompt: '펄펄 내리는 첫눈을 처음 마주한 고양이가 코끝을 실룩거립니다.',
        choices: [
          {
            id: 'a',
            label: '떨어지는 눈송이를 앞발로 잡으려 펄쩍 뛴다',
            nextStage: 2,
            resultText: '코끝에 하얀 눈송이가 사뿐히 내려앉자 깜짝 놀라 갸우뚱하는 모습이 귀엽습니다.',
            effects: { obedience: 1, wild: 3, curiosity: 4, bond: 3, stamina: -4, coins: 0 },
            addFlags: ['fest_winter_snow_catch'],
          },
          {
            id: 'b',
            label: '골목 이웃의 목도리 안쪽으로 쏙 들어가 체온을 나눈다',
            nextStage: 2,
            resultText: '따뜻한 목도리 속에서 골골송을 부르며 겨울 바람을 거뜬히 피했습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 1, bond: 5, stamina: 6, coins: 0 },
            addFlags: ['fest_winter_scarf_hide'],
          },
        ],
      },
      {
        stage: 2,
        prompt: '노릇노릇 구워지는 붕어빵 포장마차 앞, 달콤하고 고소한 냄새가 가득합니다.',
        choices: [
          {
            id: 'a',
            label: '뜨끈한 화로 옆에서 얌전히 기다리며 고양이용 미니 어묵 간식을 얻어먹는다',
            nextStage: 3,
            resultText: '포장마차 주인이 특별히 준비한 무염 미니 어묵에 몸이 사르르 녹았습니다.',
            effects: { obedience: 3, wild: 0, curiosity: 1, bond: 4, stamina: 8, coins: 20 },
            addFlags: ['fest_winter_warm_snack'],
          },
          {
            id: 'b',
            label: '붕어빵 봉투를 든 손님들에게 애교로 인사를 건넨다',
            nextStage: 3,
            resultText: '귀여운 호객 행위에 장사가 잘됐다며 사장님이 보너스 엽전을 챙겨 주셨습니다.',
            effects: { obedience: 2, wild: 1, curiosity: 3, bond: 4, stamina: -2, coins: 50 },
            addFlags: ['fest_winter_mascot'],
          },
        ],
      },
      {
        stage: 3,
        prompt: '하얗게 눈이 쌓인 밤길, 따뜻한 붕어빵 봉투를 들고 아지트로 돌아갑니다.',
        choices: [
          {
            id: 'a',
            label: '눈 위에 작은 고양이 발자국을 나란히 남기며 집으로 향한다',
            nextStage: null,
            resultText: '아무리 추운 겨울도 둘이 함께라면 문제없다는 걸 느낀 포근한 밤이었습니다.',
            effects: { obedience: 2, wild: 1, curiosity: 1, bond: 7, stamina: 5, coins: 10 },
            addFlags: ['fest_winter_cleared', 'album_fest_winter_snow', 'title_winter_snow_keeper'],
          },
        ],
      },
    ],
  },
];

export function getFestivalByWeek(week) {
  return SEASON_FESTIVALS.find((f) => f.week === week) || null;
}

export default SEASON_FESTIVALS;
