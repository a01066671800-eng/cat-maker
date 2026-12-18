// care_plus_data.js — 컨디션/상태이상 6종 & 돌봄 처치 데이터 (대선(@daeseon9)님 비서 모듈 원문)
// care_plus_data.js
// 〈길냥이 메이커 2.0〉 고양이 컨디션/상태이상 6종 & 돌봄 처치 데이터

export const CAT_CONDITIONS = [
  {
    id: 'cond_mild_cold',
    name: '가벼운 감기',
    emoji: '🤧',
    severity: 'normal',
    triggerHint: '비·눈이 오는 날 야외 탐험을 마쳤거나 체력이 낮을 때 발생',
    triggerCondition: { weatherIn: ['rain', 'snow'], maxStamina: 45 },
    symptomDesc: '코끝이 살짝 젖어 있고 자꾸 작은 재채기를 한다.',
    actionPenalty: { staminaCostExtra: 5, exploreBlocked: false },
    treatments: [
      {
        id: 'treat_cold_rest',
        label: '따뜻한 담요 속 푹 쉬기',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.75,
        effects: { stamina: 20, bond: 2 },
        reactionLine: '따끈한 담요 속에서 가르랑거리며 한숨 푹 잤다. 코가 한결 가벼워진 눈치다.',
      },
      {
        id: 'treat_cold_med',
        label: '상비 감기 시럽 먹이기',
        type: 'medicine',
        costCoins: 25,
        cureChance: 1.0,
        effects: { stamina: 12, obedience: 2 },
        reactionLine: '살짝 인상을 찌푸렸지만 얌전히 삼켰다. 금세 기운을 차린 듯 귀를 쫑긋 세운다.',
      },
      {
        id: 'treat_cold_vet',
        label: '동물병원 선생님께 진료받기',
        type: 'hospital',
        costCoins: 55,
        cureChance: 1.0,
        effects: { stamina: 25, bond: 4, obedience: 3 },
        reactionLine: '선생님의 부드러운 손길과 주사 한 방에 말끔해졌다. 돌아오는 길 발걸음이 가볍다.',
      },
    ],
  },
  {
    id: 'cond_stomachache',
    name: '배탈',
    emoji: '🤢',
    severity: 'normal',
    triggerHint: '골목이나 시장 탐험 중 정체불명의 간식을 주워 먹었을 때 발생',
    triggerCondition: { locationIn: ['back_alley', 'market'], chance: 0.2 },
    symptomDesc: '배가 부글거리는지 식빵 자세로 웅크린 채 밥그릇을 피한다.',
    actionPenalty: { staminaCostExtra: 8, exploreBlocked: false },
    treatments: [
      {
        id: 'treat_stomach_rest',
        label: '한 끼 굶기고 따뜻한 물 주기',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.7,
        effects: { stamina: 10, obedience: 1 },
        reactionLine: '미지근한 물을 홀짝이며 배를 바닥에 붙이고 쉬더니 속이 편안해진 모양이다.',
      },
      {
        id: 'treat_stomach_med',
        label: '유산균·소화제 급여',
        type: 'medicine',
        costCoins: 30,
        cureChance: 1.0,
        effects: { stamina: 18, bond: 2 },
        reactionLine: '간식인 줄 알고 낼름 먹더니 배에서 나던 꼬르륵 소리가 뚝 멈췄다.',
      },
      {
        id: 'treat_stomach_vet',
        label: '동물병원 수액·처방 받기',
        type: 'hospital',
        costCoins: 60,
        cureChance: 1.0,
        effects: { stamina: 28, bond: 4 },
        reactionLine: '검진 후 처방약을 먹고 금방 회복했다. 이제 길거리 음식은 쳐다보지도 않기로 약속한 듯하다.',
      },
    ],
  },
  {
    id: 'cond_scratched_paw',
    name: '발바닥 까짐',
    emoji: '🩹',
    severity: 'normal',
    triggerHint: '거친 방파제·뒷골목에서 격렬한 활동이나 모험을 반복할 때 발생',
    triggerCondition: { locationIn: ['breakwater', 'back_alley'], minWild: 175 },
    symptomDesc: '분홍 젤리 한쪽이 살짝 쓸려 걸을 때마다 앞발을 톡톡 든다.',
    actionPenalty: { staminaCostExtra: 6, exploreBlocked: false },
    treatments: [
      {
        id: 'treat_paw_rest',
        label: '아지트 방석에서 발 쉬게 하기',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.65,
        effects: { stamina: 15, bond: 2 },
        reactionLine: '푹신한 방석 위에 발을 올리고 조용히 낮잠을 자니 붉은 기가 가라앉았다.',
      },
      {
        id: 'treat_paw_med',
        label: '소독 후 젤리 보습 연고 바르기',
        type: 'medicine',
        costCoins: 20,
        cureChance: 1.0,
        effects: { stamina: 12, bond: 4, obedience: 2 },
        reactionLine: '잠깐 움찔했지만 시원한 연고 덕분인지 발을 내밀며 고맙다는 듯 머리를 비빈다.',
      },
      {
        id: 'treat_paw_vet',
        label: '동물병원 드레싱·보호 밴드',
        type: 'hospital',
        costCoins: 50,
        cureChance: 1.0,
        effects: { stamina: 22, bond: 4, curiosity: 1 },
        reactionLine: '앙증맞은 파란 붕대를 감고 나왔다. 어쩐지 영웅 훈장을 단 것처럼 당당해 보인다.',
      },
    ],
  },
  {
    id: 'cond_spring_drowsiness',
    name: '춘곤증',
    emoji: '😪',
    severity: 'mild',
    triggerHint: '봄철 포근한 낮에 활동량이 많거나 호기심/체력 소모가 쌓일 때 발생',
    triggerCondition: { seasonIn: ['spring'], timeOfDayIn: ['afternoon'] },
    symptomDesc: '눈꺼풀이 천근만근인지 앉은 채로 꾸벅꾸벅 졸고 있다.',
    actionPenalty: { staminaCostExtra: 4, exploreBlocked: false },
    treatments: [
      {
        id: 'treat_drowsy_rest',
        label: '햇볕 드는 처마 끝에서 낮잠 허용',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.9,
        effects: { stamina: 24, bond: 3 },
        reactionLine: '노곤한 봄볕을 쬐며 실컷 자고 일어나 기지개를 쭉 켰다. 눈빛이 다시 반짝인다!',
      },
      {
        id: 'treat_drowsy_toy',
        label: '캣닢 티백·장난감으로 기분 전환',
        type: 'medicine',
        costCoins: 15,
        cureChance: 1.0,
        effects: { stamina: 10, curiosity: 4, wild: 2 },
        reactionLine: '향긋한 캣닢 냄새를 맡자마자 잠이 확 달아난 듯 펄쩍 뛰어오른다.',
      },
      {
        id: 'treat_drowsy_vet',
        label: '병원 영양제·활력 체크',
        type: 'hospital',
        costCoins: 40,
        cureChance: 1.0,
        effects: { stamina: 26, bond: 3 },
        reactionLine: '비타민 한 방울을 챙겨 먹고 건강 이상 없음 확인 완료! 당장이라도 뛰어다닐 기세다.',
      },
    ],
  },
  {
    id: 'cond_matted_fur',
    name: '털 뭉침',
    emoji: '🧶',
    severity: 'mild',
    triggerHint: '환절기(봄·가을) 야외 활동 후 그루밍·빗질을 오래 거를 때 발생',
    triggerCondition: { seasonIn: ['spring', 'autumn'], daysWithoutGroom: 3 },
    symptomDesc: '목 뒤와 꼬리 쪽 털이 엉켜 긁적이며 불편해한다.',
    actionPenalty: { staminaCostExtra: 3, exploreBlocked: false },
    treatments: [
      {
        id: 'treat_fur_rest',
        label: '따뜻한 수건으로 살살 닦아 풀기',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.7,
        effects: { stamina: 8, bond: 3 },
        reactionLine: '따뜻한 물수건 마사지에 기분이 풀렸는지 엉킨 부분이 조금씩 부드러워졌다.',
      },
      {
        id: 'treat_fur_med',
        label: '전용 브러시 & 미스트 빗질',
        type: 'medicine',
        costCoins: 20,
        cureChance: 1.0,
        effects: { stamina: 12, bond: 5, obedience: 2 },
        reactionLine: '구름처럼 보송보송한 털로 돌아왔다! 골목을 지나가며 은근히 뽐내는 눈치다.',
      },
      {
        id: 'treat_fur_vet',
        label: '동물병원 위생 미용 케어',
        type: 'hospital',
        costCoins: 45,
        cureChance: 1.0,
        effects: { stamina: 18, bond: 4, obedience: 3 },
        reactionLine: '전문 손길로 엉킨 털을 말끔히 정리했다. 몸이 한결 가벼워졌는지 꼬리를 살랑인다.',
      },
    ],
  },
  {
    id: 'cond_heatstroke',
    name: '더위 먹음',
    emoji: '🥵',
    severity: 'high',
    triggerHint: '여름철 맑은 낮에 야외 탐험이나 무리한 훈련을 했을 때 발생',
    triggerCondition: { seasonIn: ['summer'], weatherIn: ['clear'], timeOfDayIn: ['afternoon'] },
    symptomDesc: '혀를 살짝 내밀고 헐떡이며 그늘진 바닥에 축 늘어져 있다.',
    actionPenalty: { staminaCostExtra: 12, exploreBlocked: true },
    treatments: [
      {
        id: 'treat_heat_rest',
        label: '선풍기 앞 대리석 매트 휴식',
        type: 'rest',
        costCoins: 0,
        cureChance: 0.7,
        effects: { stamina: 20, bond: 2 },
        reactionLine: '시원한 바람 아래 배를 깔고 누웠더니 거칠던 숨소리가 차츰 잔잔해졌다.',
      },
      {
        id: 'treat_heat_med',
        label: '얼음물 수분 보충 & 쿨링 패드',
        type: 'medicine',
        costCoins: 25,
        cureChance: 1.0,
        effects: { stamina: 24, bond: 4 },
        reactionLine: '시원한 쿨링 패드 위에서 물 한 그릇을 뚝딱 비웠다. 귀 끝의 열기가 싹 식었다.',
      },
      {
        id: 'treat_heat_vet',
        label: '동물병원 전해질 수액 처치',
        type: 'hospital',
        costCoins: 65,
        cureChance: 1.0,
        effects: { stamina: 35, bond: 5 },
        reactionLine: '시원한 진료실에서 수액을 맞고 완전히 생기를 되찾았다. 여름 낮 산책은 조심해야겠다.',
      },
    ],
  },
];

/**
 * 처치 실행 헬퍼
 * @param {string} conditionId
 * @param {string} treatmentId
 * @param {number} currentCoins
 */
export function applyConditionTreatment(conditionId, treatmentId, currentCoins = 0) {
  const condition = CAT_CONDITIONS.find((c) => c.id === conditionId);
  if (!condition) return { ok: false, reason: 'unknown_condition' };
  const treatment = condition.treatments.find((t) => t.id === treatmentId);
  if (!treatment) return { ok: false, reason: 'unknown_treatment' };
  if (currentCoins < treatment.costCoins) return { ok: false, reason: 'not_enough_coins' };

  const cured = Math.random() <= treatment.cureChance;
  return {
    ok: true,
    cured,
    spentCoins: treatment.costCoins,
    statEffects: treatment.effects,
    reactionLine: treatment.reactionLine,
  };
}

export default CAT_CONDITIONS;
