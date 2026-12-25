// rival_cats_data.js — 계절별 평가전 라이벌 고양이 4마리 (대선(@daeseon9)님 비서 모듈 원문)
// rival_cats_data.js
// 〈길냥이 메이커 2.0〉 계절별 평가전 라이벌 동네 고양이 4마리 데이터

export const RIVAL_CATS = [
  {
    id: 'rival_spring',
    season: 'spring',
    name: '꽃님',
    breed: 'calico',
    breedLabel: '삼색 고양이',
    targetStats: {
      obedience: 110,
      curiosity: 125,
      bond: 120,
    },
    introLine: '봄바람 따라 새로 온 신입을 보며 고개를 갸웃한다. 꽃길 구역의 품격은 아무나 못 따라온다는 눈치다!',
    onPlayerWinLine: '흥… 콧대가 꽤 높은 모양이다. 이번 봄 평가전은 한 수 위였다고 인정하는 눈치다.',
    onPlayerLoseLine: '후후, 아직 꽃향기만 맡고 다닐 때라는 눈치다. 다음 계절까지 더 다듬고 오라는 모양이다!',
    rewardTitle: {
      id: 'title_beat_rival_spring',
      name: '봄날의 꽃길 쟁탈자',
    },
  },
  {
    id: 'rival_summer',
    season: 'summer',
    name: '태풍',
    breed: 'mackerel',
    breedLabel: '고등어 태비',
    targetStats: {
      wild: 190,
      stamina: 55,
      curiosity: 160,
    },
    introLine: '한여름 뙤약볕 아래서 버틸 수 있겠느냐고 묻는 듯하다. 이 방파제 최고의 스피드는 자기라는 눈치다!',
    onPlayerWinLine: '크으… 방파제 바람을 가르는 발걸음이 예사롭지 않다고 감탄하는 모양이다! 제대로 한판 붙었다는 눈치다!',
    onPlayerLoseLine: '하하! 여름 더위에 벌써 혀가 나왔다며 웃는 모양이다. 체력 훈련을 좀 더 하고 오라는 눈치다!',
    rewardTitle: {
      id: 'title_beat_rival_summer',
      name: '폭염을 가른 질주왕',
    },
  },
  {
    id: 'rival_autumn',
    season: 'autumn',
    name: '단풍 신사',
    breed: 'tuxedo',
    breedLabel: '턱시도 고양이',
    targetStats: {
      obedience: 240,
      bond: 260,
      curiosity: 210,
    },
    introLine: '가을은 사색과 예절의 계절이라고 이르는 듯하다. 턱시도를 입은 자기 앞에서도 흐트러짐이 없을지 시험하는 눈치다.',
    onPlayerWinLine: '훌륭하다고 여기는 모양이다. 골목 이웃과 쌓아 올린 단단한 신뢰가 걸음마다 묻어난다며 경의를 표하는 눈치다.',
    onPlayerLoseLine: '조금 성급했다고 보는 모양이다. 가을 낙엽처럼 차분함을 익힌 뒤에 다시 도전하라는 눈치다.',
    rewardTitle: {
      id: 'title_beat_rival_autumn',
      name: '가을밤의 예절 챔피언',
    },
  },
  {
    id: 'rival_winter',
    season: 'winter',
    name: '백설 대장',
    breed: 'white',
    breedLabel: '하양 고양이',
    targetStats: {
      wild: 290,
      bond: 340,
      obedience: 290,
      stamina: 60,
    },
    introLine: '매서운 겨울 눈보라까지 이겨낸 녀석인 모양이다. 마지막 평가전, 전력을 다해 보자는 눈치다!',
    onPlayerWinLine: '대단하다… 추위마저 녹일 만큼 단단하고 따뜻한 고양이로 자랐다는 모양이다. 이 동네의 진짜 에이스라는 눈치다!',
    onPlayerLoseLine: '겨울의 벽은 생각보다 높다는 모양이다. 하지만 눈빛은 좋았다며 다시 도전하길 기다리는 눈치다.',
    rewardTitle: {
      id: 'title_beat_rival_winter',
      name: '설원을 제패한 전설',
    },
  },
];

export function getRivalBySeason(season) {
  return RIVAL_CATS.find((rival) => rival.season === season) || null;
}

export function evaluateRivalMatch(rival, stats = {}) {
  if (!rival) return { passed: false, unmet: [] };
  const unmet = [];
  for (const [key, minVal] of Object.entries(rival.targetStats)) {
    if ((stats[key] ?? 0) < minVal) {
      unmet.push({ stat: key, required: minVal, current: stats[key] ?? 0 });
    }
  }
  return {
    passed: unmet.length === 0,
    unmet,
    reactionLine: unmet.length === 0 ? rival.onPlayerWinLine : rival.onPlayerLoseLine,
    rewardTitle: unmet.length === 0 ? rival.rewardTitle : null,
  };
}

export default RIVAL_CATS;
