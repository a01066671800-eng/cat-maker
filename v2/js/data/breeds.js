// 7품종 정의 — azit_stage.js 의 팔레트 키와 v12 스프라이트 접두사를 잇는다.
//   id        : azit_stage BREED_PALETTES 키 (무대 위 고양이 색)
//   sprite    : assets/sprites/{sprite}_{cut}.webp 접두사
//   artSuffix : assets/art/album|ending/{file}__{artSuffix}.webp (수채화 통일일러스트)
export const BREEDS = [
  {
    id: 'cheese',
    sprite: 'cheese',
    artSuffix: 'cheese',
    label: '치즈태비',
    short: '치즈',
    tag: '느긋한 햇살',
    pitch: '사계절을 넉넉히 버티며 「따뜻한 이불」·「동네 카페 마스코트」 엔딩을 노리기 좋아요.',
    focus: ['bond', 'stamina'],
    tone: '#e0a058',
  },
  {
    id: 'mackerel',
    sprite: 'tabby',
    artSuffix: 'mackerel',
    label: '고등어태비',
    short: '고등어',
    tag: '민첩한 사냥꾼',
    pitch: '사냥놀이와 영역 다툼으로 「전설의 사냥꾼」을 노리기 제격이에요.',
    focus: ['wild', 'curiosity'],
    tone: '#8f9aa3',
  },
  {
    id: 'calico',
    sprite: 'calico',
    artSuffix: 'calico',
    label: '삼색이',
    short: '삼색',
    tag: '동네의 얼굴',
    pitch: '동네 사람들과 정을 나누는 「동네 명물」 루트에 잘 어울려요.',
    focus: ['bond', 'obedience'],
    tone: '#d98c4a',
  },
  {
    id: 'tuxedo',
    sprite: 'tuxedo',
    artSuffix: 'tuxedo',
    label: '턱시도',
    short: '턱시도',
    tag: '단정한 신사',
    pitch: '단정하고 영리한 육성으로 「골목 탐정냥」·「수면의 제왕」 엔딩에 유리해요.',
    focus: ['obedience', 'curiosity'],
    tone: '#3a3d45',
  },
  {
    id: 'brown_tabby',
    sprite: 'brown',
    artSuffix: 'brown',
    label: '갈색태비',
    short: '갈색',
    tag: '거친 골목의 생존자',
    pitch: '거친 골목 이벤트에 강해 「골목의 왕」·「무술 챔피언」 루트 공략을 추천해요.',
    focus: ['wild', 'stamina'],
    tone: '#9c7858',
  },
  {
    id: 'black',
    sprite: 'black',
    artSuffix: 'black',
    label: '까망',
    short: '까망',
    tag: '밤의 그림자',
    pitch: '밤길 이벤트와 「자유로운 떠돌이」·「골목 탐정냥」 엔딩을 수집하기 좋아요.',
    focus: ['curiosity', 'wild'],
    tone: '#2f3036',
  },
  {
    id: 'white',
    sprite: 'white',
    artSuffix: 'white',
    label: '하양',
    short: '하양',
    tag: '눈처럼 맑은',
    pitch: '몸단장과 벚꽃·첫눈 같은 계절 특별 앨범 수집에 잘 맞아요.',
    focus: ['obedience', 'bond'],
    tone: '#f0ece2',
  },
];

export function breedById(id) {
  return BREEDS.find((b) => b.id === id) || BREEDS[0];
}

/** v2 품종 id → azit_stage 팔레트 키 (동일 키 사용) */
export function stageBreed(id) {
  return breedById(id).id;
}

export default BREEDS;
