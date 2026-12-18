// cat_encyclopedia_data.js — 길냥이 도감/상식 30종 (대선(@daeseon9)님 비서 모듈 원문)
// cat_encyclopedia_data.js
// 아지트 책장 '길냥이 도감/상식' 30종 (행동학 10 · 돌봄 상식 10 · 세계관 비하인드 10)

export const CAT_ENCYCLOPEDIA = [
  // --- 1. 고양이 행동학 (behavior) 10종 ---
  {
    id: 'enc_01',
    category: 'behavior',
    title: '눈 키스(Slow Blink)',
    body: '고양이가 눈을 마주친 채 천천히 감았다 뜨는 행동은 경계를 풀고 애정을 표현하는 고양이식 미소입니다. 곁에 있는 사람도 똑같이 천천히 눈을 감아주면 유대감이 깊어집니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_02',
    category: 'behavior',
    title: '식빵 굽기의 비밀',
    body: '앞발을 몸 아래로 말아 넣고 웅크리는 자세는 체온을 유지하면서도 당장 도망칠 필요가 없을 만큼 안심했다는 뜻입니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_03',
    category: 'behavior',
    title: '꾹꾹이의 유래',
    body: '아기 고양이 시절 어미의 젖을 먹기 위해 앞발로 배를 누르던 습관이 성묘가 되어서도 남아, 편안함과 깊은 신뢰를 느낄 때 나타납니다.',
    unlockCondition: 'stats.bond >= 125',
  },
  {
    id: 'enc_04',
    category: 'behavior',
    title: '꼬리가 물음표 모양일 때',
    body: '꼬리를 수직으로 바짝 세우고 끝부분만 살짝 구부린 모습은 기분이 아주 좋고 반갑다는 신호입니다. 반대로 바닥을 탁탁 치면 예민해졌다는 뜻입니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_05',
    category: 'behavior',
    title: '골골송(Purring)의 효능',
    body: '고양이는 기분이 좋을 때뿐 아니라 스스로를 진정시키거나 통증을 달랠 때도 25~150Hz의 저주파 진동음을 냅니다.',
    unlockCondition: 'stats.bond >= 200',
  },
  {
    id: 'enc_06',
    category: 'behavior',
    title: '새벽 우다다의 이유',
    body: '고양이는 해 질 녘과 동틀 무렵에 가장 활발한 박명성 동물입니다. 낮에 모아둔 사냥 에너지를 밤이나 새벽에 한꺼번에 분출하곤 합니다.',
    unlockCondition: 'week >= 5',
  },
  {
    id: 'enc_07',
    category: 'behavior',
    title: '채터링(Chattering)',
    body: '지붕 위의 새나 벌레를 보며 "까까까" 하고 이빨을 부딪히는 소리는 사냥감에 대한 강한 흥분과 아쉬움이 섞인 본능적 반응입니다.',
    unlockCondition: 'stats.curiosity >= 150',
  },
  {
    id: 'enc_08',
    category: 'behavior',
    title: '배를 보여주는 진짜 의미',
    body: '고양이가 배를 드러내고 눕는 것은 신뢰의 표시이지만, 바로 만져달라는 뜻은 아닐 수 있습니다. 배는 가장 약한 부위라 손대면 물릴 수도 있습니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_09',
    category: 'behavior',
    title: '뺨 부비기(Bunting)',
    body: '담벼락 모서리나 곁에 선 사람의 다리에 뺨과 턱을 비비는 행동은 페로몬을 묻혀 "이 사람은 내 안전 구역"이라고 표시하는 애정 표현입니다.',
    unlockCondition: 'stats.bond >= 250',
  },
  {
    id: 'enc_10',
    category: 'behavior',
    title: '수염의 역할',
    body: '고양이 수염은 단순한 털이 아니라 좁은 틈을 지나갈 수 있는지 가늠하고 공기의 흐름까지 감지하는 고성능 센서입니다. 절대 자르면 안 됩니다.',
    unlockCondition: 'always',
  },

  // --- 2. 길냥이 돌봄 상식 (care) 10종 ---
  {
    id: 'enc_11',
    category: 'care',
    title: '사람 음식과 우유 금지',
    body: '고양이는 유당 분해 효소가 부족해 일반 우유를 마시면 설사를 유발합니다. 양파, 마늘, 초콜릿, 포도, 짠 음식도 치명적이니 전용 간식만 급여해야 합니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_12',
    category: 'care',
    title: '깨끗한 물그릇의 중요성',
    body: '고양이는 사막 조상에서 유래해 갈증을 잘 느끼지 못합니다. 밥그릇과 조금 떨어진 곳에 신선한 물을 두면 음수량을 늘리는 데 도움이 됩니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_13',
    category: 'care',
    title: '겨울철 자동차 본네트 노크',
    body: '추운 겨울철 길고양이가 엔진의 온기를 찾아 보닛 안으로 들어가는 일이 잦습니다. 시동 전 가볍게 보닛을 두드려 주는 습관이 큰 사고를 막습니다.',
    unlockCondition: 'season === winter',
  },
  {
    id: 'enc_14',
    category: 'care',
    title: '스트레스와 숨숨집',
    body: '낯선 환경이나 소음에 놀란 고양이에게는 어둡고 아늑한 상자나 숨숨집이 최고의 안정제입니다. 억지로 끌어내지 않고 기다려 주는 것이 좋습니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_15',
    category: 'care',
    title: 'TNR(중성화 후 방사)의 의미',
    body: '귀 끝이 살짝 잘려 있는 길고양이는 중성화 수술과 예방접종을 마친 개체라는 표시입니다. 영역 다툼과 개체 수 과밀을 줄여 공존을 돕습니다.',
    unlockCondition: 'week >= 8',
  },
  {
    id: 'enc_16',
    category: 'care',
    title: '스크래처는 필수 가구',
    body: '발톱 긁기는 낡은 발톱 껍질을 벗기고 스트레스를 푸는 자연스러운 행동입니다. 바닥형과 수직형 스크래처를 함께 두면 가구 보호에도 좋습니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_17',
    category: 'care',
    title: '아기 고양이 구조 전 확인',
    body: '어미 없이 혼자 있는 새끼를 발견해도 어미가 먹이를 구하러 잠시 자리를 비웠을 수 있습니다. 섣불리 만지기 전에 몇 시간 멀리서 지켜보는 것이 원칙입니다.',
    unlockCondition: 'week >= 4',
  },
  {
    id: 'enc_18',
    category: 'care',
    title: '사냥 놀이 후 보상',
    body: '낚싯대 놀이로 사냥 본능을 충족시켜 준 뒤에는 작은 간식이나 식사를 주어야 "사냥 성공"의 성취감을 느끼고 밤에 차분히 잠듭니다.',
    unlockCondition: 'stats.wild >= 150',
  },
  {
    id: 'enc_19',
    category: 'care',
    title: '고양이와 식물 안전',
    body: '백합과 식물은 꽃가루나 물만 마셔도 고양이에게 급성 신부전을 일으킬 만큼 위험합니다. 안전하게 풀을 뜯게 하려면 전용 캣그라스가 좋습니다.',
    unlockCondition: 'flag:evt_catgrass_planted',
  },
  {
    id: 'enc_20',
    category: 'care',
    title: '규칙적인 식사와 체온 관리',
    body: '길 위에서 살아가는 고양이에게 가장 큰 적은 굶주림과 저체온증입니다. 작은 관심과 깨끗한 급식소 관리만으로도 생존율이 크게 높아집니다.',
    unlockCondition: 'flag:evt_feeder_helper',
  },

  // --- 3. 게임 세계관 비하인드 (lore) 10종 ---
  {
    id: 'enc_21',
    category: 'lore',
    title: '작은 골목 아지트의 시작',
    body: '고양이가 처음 자리를 잡은 아지트는 원래 오래된 창고 구석이었지만, 낡은 방석 하나와 따뜻한 밥그릇이 놓이면서 둘만의 성소가 되었습니다.',
    unlockCondition: 'always',
  },
  {
    id: 'enc_22',
    category: 'lore',
    title: '삼색 고양이의 전설',
    body: '골목 어르신들 사이에서는 삼색 털을 가진 고양이가 집으로 들어오면 그 해에 복이 깃든다는 소문이 오래전부터 전해 내려옵니다.',
    unlockCondition: 'breed === calico',
  },
  {
    id: 'enc_23',
    category: 'lore',
    title: '시장 생선가게의 숨은 단골',
    body: '시장 생선가게 사장님은 겉으로는 무뚝뚝해 보여도, 사실 매일 아침 길고양이 몫의 자투리 생선을 따로 챙겨두는 다정한 이웃입니다.',
    unlockCondition: 'visited:market',
  },
  {
    id: 'enc_24',
    category: 'lore',
    title: '24시간 편의점의 따뜻한 바람',
    body: '편의점 야간 아르바이트생은 새벽 2시마다 졸음을 쫓기 위해 문 앞을 지키는 고양이에게 말을 걸곤 합니다. 어느새 둘은 말 없는 동업자가 되었습니다.',
    unlockCondition: 'visited:conv',
  },
  {
    id: 'enc_25',
    category: 'lore',
    title: '동물병원 원장님의 기록장',
    body: '동네 동물병원 원장님 진료대 한쪽에는 지금까지 치료해 준 길고양이들의 이름과 특징을 적어둔 낡은 수첩이 한 권 보관되어 있습니다.',
    unlockCondition: 'visited:hospital',
  },
  {
    id: 'enc_26',
    category: 'lore',
    title: '담벼락 위 지름길 지도',
    body: '사람들은 모르는 골목 지붕과 담벼락을 잇는 고양이 전용 고속도로가 마을 전체에 거미줄처럼 뻗어 있습니다. 고등어 반장이 이 길의 관리자입니다.',
    unlockCondition: 'stats.wild >= 250',
  },
  {
    id: 'enc_27',
    category: 'lore',
    title: '아빠의 비밀 창고',
    body: '무뚝뚝하던 아빠가 몰래 사 모아둔 고급 츄르와 장난감들은 사실 아지트 뒤 낡은 상자 깊숙한 곳에 숨겨져 있었습니다. 들키면 민망해하십니다.',
    unlockCondition: 'ending:hidden_dad',
  },
  {
    id: 'enc_28',
    category: 'lore',
    title: '52주의 계절 시계',
    body: '아지트 처마 끝으로 스쳐 가는 벚꽃과 빗줄기, 단풍, 첫눈은 1년이라는 시간 동안 고양이와 골목이 함께 자라는 속도를 조용히 기록합니다.',
    unlockCondition: 'week >= 26',
  },
  {
    id: 'enc_29',
    category: 'lore',
    title: '치즈태비 연합의 넉살',
    body: '치즈 고양이들은 왜인지 처음 보는 사람에게도 3초 만에 배를 까고 눕는 놀라운 친화력을 공유한다는 마을의 미스터리가 있습니다.',
    unlockCondition: 'breed === cheese',
  },
  {
    id: 'enc_30',
    category: 'lore',
    title: '우리가 만든 동화책',
    body: '여러 번의 계절을 거쳐 다양한 품종의 고양이들과 쌓아 올린 추억들은 모두 아지트 책장의 마지막 페이지에 하나의 동화로 남습니다.',
    unlockCondition: 'meta.totalClears >= 1',
  },
];

export function getEncyclopediaByCategory(category) {
  return category ? CAT_ENCYCLOPEDIA.filter((item) => item.category === category) : CAT_ENCYCLOPEDIA;
}

export default CAT_ENCYCLOPEDIA;
