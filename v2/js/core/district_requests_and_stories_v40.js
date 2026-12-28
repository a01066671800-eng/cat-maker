// district_requests_and_stories_v40.js
// 〈길냥이 메이커 v4.0〉 구역 민원 해결 + 3~4화 연작 스토리 + 장기 상점 목표
// Vanilla JS ES Module

// v4.11 — 조사 자동 선택(pickParticleKo) 미import ReferenceError 수정
import { pickParticleKo } from './particles_v49.js';

/* =========================================================================
 * 1. 엽전 상한 해제 및 장기 상점/아지트 목표
 * ========================================================================= */

export const COIN_CAP_V40 = 9999;

export function clampCoinV40(amount = 0) {
  const n = Math.floor(Number(amount) || 0);
  return Math.max(0, Math.min(COIN_CAP_V40, n));
}

export const LONG_TERM_SHOP_GOALS_V40 = Object.freeze([
  {
    id: 'warm_knit_nest',
    name: '포근한 손뜨개 둥지',
    price: 180,
    category: 'azit_goal',
    desc: '휴식 시 체력 회복량 +5 추가, 아지트 쉼터에 포근한 둥지가 놓입니다.',
    recoveryBonus: 5,
    tier: 1,
  },
  {
    id: 'sunlit_window_hammock',
    name: '햇살 창가 해먹',
    price: 280,
    category: 'azit_goal',
    desc: '휴식 시 기분 회복량 +6 추가, 낮잠 연출이 더 포근해집니다.',
    recoveryBonus: 7,
    moodBonus: 6,
    tier: 2,
  },
  {
    id: 'hanok_shelter_deluxe',
    name: '고급 한옥 쉼터',
    price: 450,
    category: 'azit_goal',
    desc: '비·눈 오는 날 피로 누적을 막아주고, 매주 시작 기분 +5 보너스를 줍니다.',
    recoveryBonus: 10,
    weeklyMoodBonus: 5,
    tier: 3,
  },
  {
    id: 'two_story_wood_tower',
    name: '2층 원목 캣타워',
    price: 700,
    category: 'azit_goal',
    desc: '휴식 효율 극대화(체력/기분 +12) 및 모든 구역 민원 보상 +10% 보너스.',
    recoveryBonus: 12,
    requestCoinMultiplier: 1.1,
    tier: 4,
  },
  {
    id: 'town_legend_signboard',
    name: '동네 명예 대장 현판',
    price: 950,
    category: 'azit_goal',
    desc: '온 동네가 인정한 아지트의 상징. 매주 구역 평판 +2, 민원 보상 +15%.',
    recoveryBonus: 15,
    requestCoinMultiplier: 1.15,
    weeklyRepBonus: 2,
    tier: 5,
  },
]);

export function ensureShopGoalsState(state = {}) {
  if (!Array.isArray(state.ownedShopGoals)) state.ownedShopGoals = [];
  if (typeof state.coins !== 'number') state.coins = 0;
  return state;
}

export function purchaseLongTermGoal(state = {}, itemId) {
  ensureShopGoalsState(state);
  const item = LONG_TERM_SHOP_GOALS_V40.find((g) => g.id === itemId);
  if (!item) return { ok: false, reason: 'not_found', message: '해당 상품을 찾을 수 없습니다.' };
  if (state.ownedShopGoals.includes(item.id)) {
    return { ok: false, reason: 'already_owned', message: '이미 보유한 아지트 목표입니다.' };
  }
  if (state.coins < item.price) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      shortfall: item.price - state.coins,
      message: `엽전이 ${item.price - state.coins}개 부족합니다.`,
    };
  }

  state.coins = clampCoinV40(state.coins - item.price);
  // v4.4.1 — 아지트 목표 직접 구매도 상점 지출 원장(chargeItem 과 동일 규칙)에 누적한다.
  //          누락 시 180~950엽전 아이템을 사고도 '무지출 52주'(totalSpent === 0)가 오달성된다.
  state.totalSpent = (Number(state.totalSpent) || 0) + item.price;
  state.weekSpent = (Number(state.weekSpent) || 0) + item.price;
  state.ownedShopGoals.push(item.id);

  return {
    ok: true,
    item,
    spent: item.price,
    remainingCoins: state.coins,
    totalSpent: state.totalSpent,
    weekSpent: state.weekSpent,
    message: `「${item.name}」${pickParticleKo(item.name, '을(를)')} 아지트에 들였습니다!`,
  };
}

/* =========================================================================
 * 2. 동네 4개 구역 및 구역 민원 해결 데이터
 * ========================================================================= */

export const DISTRICTS_V40 = Object.freeze([
  {
    id: 'market',
    icon: '🐟',
    name: '시장·생선가게',
    shortName: '시장',
    desc: '인심 좋은 상인들과 비린내 구수한 생선가게 골목',
    mainNpc: '생선가게 할머니',
  },
  {
    id: 'cafe',
    icon: '☕',
    name: '카페 골목',
    shortName: '카페',
    desc: '고소한 원두 향과 테라스 손님들이 모이는 아담한 골목',
    mainNpc: '카페 민지',
  },
  {
    id: 'garden',
    icon: '📦',
    name: '주택가 화단',
    shortName: '화단',
    desc: '택배 상자와 햇살 좋은 화단이 어우러진 조용한 주택가',
    mainNpc: '화단 지기 어르신',
  },
  {
    id: 'alley',
    icon: '🌙',
    name: '뒷골목 경계',
    shortName: '뒷골목',
    desc: '달빛 아래 길냥이들의 질서와 영역이 오가는 구역',
    mainNpc: '뒷골목 대장',
  },
]);

export const STAT_LABELS_KO = Object.freeze({
  obedience: '순응',
  wild: '야생',
  curiosity: '호기심',
  bond: '유대감',
  stamina: '체력',
});

// v4.0 통합 — v2_rebuild 성장 스탯 4종은 500 상한, 체력·기분은 100 상한
function statCapV40(k) {
  return ['obedience', 'wild', 'curiosity', 'bond'].includes(k) ? 500 : 100;
}
// v2 상태의 기분은 state.mood (0~100) — 있으면 그쪽을 올리고, 없으면 원문대로 stats.mood
function addMoodV40(state, delta) {
  if (!delta) return;
  if (typeof state.mood === 'number') {
    state.mood = Math.max(0, Math.min(100, state.mood + delta));
  } else {
    state.stats.mood = Math.max(0, Math.min(100, Number(state.stats.mood ?? 80) + delta));
  }
}

export const DISTRICT_REQUESTS_V40 = Object.freeze([
  // 🐟 시장·생선가게
  {
    id: 'req_market_watch',
    districtId: 'market',
    title: '생선 좌판 파수꾼',
    summary: '할머니가 잠시 자리 비운 사이 도둑까치가 못 오게 좌판 앞을 지켜요.',
    reqStat: 'obedience',
    reqValue: 15,
    rewardCoins: 19,
    rewardRep: 8,
    staminaCost: 14,
    moodDelta: -2,
    statGain: { obedience: 3, bond: 1 },
  },
  {
    id: 'req_market_mouse',
    districtId: 'market',
    title: '창고 구석 쥐 몰이',
    summary: '건어물 창고에 숨은 작은 쥐를 재빠르게 쫓아내 상인들을 도와요.',
    reqStat: 'wild',
    reqValue: 28,
    rewardCoins: 29,
    rewardRep: 12,
    staminaCost: 18,
    moodDelta: -4,
    statGain: { wild: 4 },
  },
  {
    id: 'req_market_promo',
    districtId: 'market',
    title: '생선가게 마스코트 인사',
    summary: '손님들 발밑에 애교를 부려 오늘 특가 고등어 판매를 도와요.',
    reqStat: 'bond',
    reqValue: 35,
    rewardCoins: 36,
    rewardRep: 15,
    staminaCost: 15,
    moodDelta: 2,
    statGain: { bond: 4, obedience: 2 },
  },

  // ☕ 카페 골목
  {
    id: 'req_cafe_greet',
    districtId: 'cafe',
    title: '테라스 손님 맞이',
    summary: '의자 옆에 얌전히 앉아 들어오는 손님들에게 눈인사를 건네요.',
    reqStat: 'obedience',
    reqValue: 20,
    rewardCoins: 21,
    rewardRep: 9,
    staminaCost: 12,
    moodDelta: 1,
    statGain: { obedience: 3, bond: 2 },
  },
  {
    id: 'req_cafe_lost_pin',
    districtId: 'cafe',
    title: '화분 뒤 분실물 찾기',
    summary: '민지 언니가 떨어뜨린 앞치마 배지를 구석구석 냄새로 찾아내요.',
    reqStat: 'curiosity',
    reqValue: 25,
    rewardCoins: 27,
    rewardRep: 12,
    staminaCost: 15,
    moodDelta: -2,
    statGain: { curiosity: 4 },
  },
  {
    id: 'req_cafe_photo',
    districtId: 'cafe',
    title: '원두 포대 위 포즈 모델',
    summary: '카페 신메뉴 홍보 사진 옆에서 얌전히 모델 역할을 해내요.',
    reqStat: 'bond',
    reqValue: 40,
    rewardCoins: 38,
    rewardRep: 16,
    staminaCost: 16,
    moodDelta: 3,
    statGain: { bond: 4, curiosity: 2 },
  },

  // 📦 주택가 화단
  {
    id: 'req_garden_parcel',
    districtId: 'garden',
    title: '문 앞 택배 상자 지킴이',
    summary: '집사들이 돌아올 때까지 현관 앞 택배 상자 옆을 든든히 지켜요.',
    reqStat: 'obedience',
    reqValue: 18,
    rewardCoins: 18,
    rewardRep: 8,
    staminaCost: 12,
    moodDelta: -1,
    statGain: { obedience: 2, bond: 2 },
  },
  {
    id: 'req_garden_bug',
    districtId: 'garden',
    title: '화단 해충 순찰',
    summary: '화분 잎을 갉아먹는 벌레와 새들을 쫓아 화단을 지켜요.',
    reqStat: 'curiosity',
    reqValue: 24,
    rewardCoins: 26,
    rewardRep: 11,
    staminaCost: 16,
    moodDelta: -3,
    statGain: { curiosity: 3, wild: 2 },
  },
  {
    id: 'req_garden_cat_guide',
    districtId: 'garden',
    title: '길 잃은 아기 참새 안내',
    summary: '화단 구석에 떨어진 참새를 해치지 않고 어미가 볼 수 있게 지켜줘요.',
    reqStat: 'bond',
    reqValue: 32,
    rewardCoins: 32,
    rewardRep: 14,
    staminaCost: 14,
    moodDelta: 4,
    statGain: { bond: 4 },
  },

  // 🌙 뒷골목 경계
  {
    id: 'req_alley_patrol',
    districtId: 'alley',
    title: '달빛 담벼락 순찰',
    summary: '낯선 들개나 침입자가 없는지 담벼락 위를 따라 한 바퀴 돌아요.',
    reqStat: 'wild',
    reqValue: 22,
    rewardCoins: 22,
    rewardRep: 10,
    staminaCost: 16,
    moodDelta: -2,
    statGain: { wild: 3, curiosity: 1 },
  },
  {
    id: 'req_alley_dispute',
    districtId: 'alley',
    title: '사료 자리 분쟁 중재',
    summary: '새로 온 길냥이들의 영역 다툼 사이에서 위엄 있게 질서를 잡아요.',
    reqStat: 'wild',
    reqValue: 38,
    rewardCoins: 37,
    rewardRep: 15,
    staminaCost: 20,
    moodDelta: -5,
    statGain: { wild: 5 },
  },
  {
    id: 'req_alley_night_watch',
    districtId: 'alley',
    title: '심야 골목 경계 합동 작전',
    summary: '뒷골목 대장과 나란히 골목 어귀를 지키며 동네 평화를 지킵니다.',
    reqStat: 'curiosity',
    reqValue: 40,
    rewardCoins: 43,
    rewardRep: 18,
    staminaCost: 20,
    moodDelta: -3,
    statGain: { curiosity: 3, wild: 3 },
  },
]);

export function ensureDistrictState(state = {}) {
  if (!state.districtRep || typeof state.districtRep !== 'object') {
    state.districtRep = { market: 0, cafe: 0, garden: 0, alley: 0 };
  }
  for (const d of DISTRICTS_V40) {
    if (typeof state.districtRep[d.id] !== 'number') state.districtRep[d.id] = 0;
  }
  if (!state.districtCompletedCounts || typeof state.districtCompletedCounts !== 'object') {
    state.districtCompletedCounts = { market: 0, cafe: 0, garden: 0, alley: 0 };
  }
  if (!state.serialStoryProgress || typeof state.serialStoryProgress !== 'object') {
    state.serialStoryProgress = {};
  }
  if (!state.stats || typeof state.stats !== 'object') {
    state.stats = { obedience: 10, wild: 10, curiosity: 10, bond: 10, stamina: 80, mood: 80 };
  }
  if (typeof state.coins !== 'number') state.coins = 0;
  return state;
}

export function getDistrictCoinMultiplier(state = {}) {
  const owned = Array.isArray(state.ownedShopGoals) ? state.ownedShopGoals : [];
  let mult = 1;
  for (const id of owned) {
    const goal = LONG_TERM_SHOP_GOALS_V40.find((g) => g.id === id);
    if (goal?.requestCoinMultiplier && goal.requestCoinMultiplier > mult) {
      mult = goal.requestCoinMultiplier;
    }
  }
  return mult;
}

export function getAvailableRequests(state = {}, districtId = null) {
  ensureDistrictState(state);
  const stats = state.stats || {};
  return DISTRICT_REQUESTS_V40.filter((r) => !districtId || r.districtId === districtId).map((r) => {
    const currentVal = Number(stats[r.reqStat] ?? 0);
    const meetsStat = currentVal >= r.reqValue;
    return {
      ...r,
      reqStatLabel: STAT_LABELS_KO[r.reqStat] || r.reqStat,
      currentStatValue: currentVal,
      meetsStat,
    };
  });
}

/**
 * 구역 민원 수주 및 즉시 해결 처리
 * - 필요 스탯 충족 시 100% 성공(엽전 + 평판 + 스탯 보상)
 * - 스탯이 조금 부족해도 도전 가능하나 50% 보상으로 축소 & 추가 피로
 */
export function resolveDistrictRequest(state = {}, requestId) {
  ensureDistrictState(state);
  const req = DISTRICT_REQUESTS_V40.find((r) => r.id === requestId);
  if (!req) return { ok: false, message: '민원을 찾을 수 없습니다.' };

  const currentStamina = Number(state.stats.stamina ?? 0);
  if (currentStamina < 10) {
    return {
      ok: false,
      reason: 'exhausted',
      message: '체력이 너무 부족해 민원을 수행할 수 없어요. 먼저 쉬어주세요!',
    };
  }

  const statVal = Number(state.stats[req.reqStat] ?? 0);
  const fullSuccess = statVal >= req.reqValue;
  const mult = getDistrictCoinMultiplier(state);

  const earnedCoins = Math.round((fullSuccess ? req.rewardCoins : req.rewardCoins * 0.5) * mult);
  const earnedRep = fullSuccess ? req.rewardRep : Math.max(3, Math.floor(req.rewardRep * 0.5));
  const staminaDrop = fullSuccess ? req.staminaCost : req.staminaCost + 6;

  state.coins = clampCoinV40(state.coins + earnedCoins);
  state.districtRep[req.districtId] = (state.districtRep[req.districtId] || 0) + earnedRep;
  state.districtCompletedCounts[req.districtId] =
    (state.districtCompletedCounts[req.districtId] || 0) + 1;

  state.stats.stamina = Math.max(0, Math.min(100, currentStamina - staminaDrop));
  // v4.0 통합 — v2 기분(state.mood)에 반영
  addMoodV40(state, fullSuccess ? req.moodDelta : req.moodDelta - 4);

  for (const [k, delta] of Object.entries(req.statGain || {})) {
    const gain = fullSuccess ? delta : Math.max(1, Math.floor(delta * 0.5));
    state.stats[k] = Math.min(statCapV40(k), Number(state.stats[k] ?? 0) + gain);
  }

  return {
    ok: true,
    fullSuccess,
    request: req,
    earnedCoins,
    earnedRep,
    districtRep: state.districtRep[req.districtId],
    message: fullSuccess
      ? `「${req.title}」 깔끔하게 해결! +${earnedCoins}엽전, 평판 +${earnedRep}`
      : `「${req.title}」 힘겹게 마쳤어요(${STAT_LABELS_KO[req.reqStat]} 부족). +${earnedCoins}엽전, 평판 +${earnedRep}`,
  };
}

/* =========================================================================
 * 3. 구역별 3~4화 연작 스토리 데이터 및 진행 관리
 * ========================================================================= */

export const SERIAL_STORIES_V40 = Object.freeze([
  {
    id: 'story_market_halmeoni',
    districtId: 'market',
    title: '생선가게 할머니와 고등어 한 토막',
    npcName: '생선가게 할머니',
    episodes: [
      {
        ep: 1,
        unlockRep: 8,
        title: '1화. 첫 만남, 비릿한 경계선',
        body: '생선가게 할머니가 좌판 옆에서 웅크린 고양이에게 구운 고등어 꼬리를 내밀었습니다. "요 녀석, 눈빛이 야무진 게 도둑질은 안 하겠네."',
        choices: [
          { label: '조심스레 받아먹고 고개 숙이기', reward: { coins: 10, rep: 5, obedience: 3, bond: 3 } },
          { label: '좌판 주위를 한 바퀴 경계하며 먹기', reward: { coins: 8, rep: 6, wild: 3, curiosity: 2 } },
        ],
      },
      {
        ep: 2,
        unlockRep: 22,
        title: '2화. 도둑까치 소동',
        body: '할머니가 주문 전화를 받는 사이, 큰 까치 한 마리가 마른 멸치 바구니로 날아들었습니다!',
        choices: [
          { label: '낮게 으르렁거리며 펄쩍 뛰어 쫓아내기', reward: { coins: 18, rep: 8, wild: 4, bond: 2 } },
          { label: '할머니 치맛자락을 톡톡 쳐서 알리기', reward: { coins: 16, rep: 8, obedience: 4, bond: 3 } },
        ],
      },
      {
        ep: 3,
        unlockRep: 40,
        title: '3화. 비 오는 날의 작은 우산',
        body: '갑작스러운 소나기에 할머니가 낡은 파라솔 아래 스티로폼 상자를 깔아주셨습니다. "비 맞으면 감기 걸려. 여기서 쉬다 가."',
        choices: [
          { label: '무릎 옆에 몸을 동그랗게 말고 꾹꾹이', reward: { coins: 22, rep: 10, bond: 6, mood: 8 } },
          { label: '빗물 떨어지는 처마 끝을 지키며 파수 보기', reward: { coins: 24, rep: 10, obedience: 4, stamina: 5 } },
        ],
      },
      {
        ep: 4,
        unlockRep: 60,
        title: '4화. 생선가게 공식 단골 1호',
        body: '할머니가 작은 나무 팻말에 고양이 그림을 그려 좌판 옆에 세웠습니다. "이 집 지킴이 우리 냥이 전용 자리야!"',
        choices: [
          { label: '팻말 옆에서 당당하게 야옹 인사하기', reward: { coins: 40, rep: 15, bond: 8, obedience: 5 } },
          { label: '든든한 골목 파트너로 눈 키스 보내기', reward: { coins: 40, rep: 15, bond: 10, mood: 10 } },
        ],
      },
    ],
  },
  {
    id: 'story_cafe_minji',
    districtId: 'cafe',
    title: '카페 민지의 우유 거품 레시피',
    npcName: '카페 민지',
    episodes: [
      {
        ep: 1,
        unlockRep: 9,
        title: '1화. 유리창 너머의 호기심',
        body: '카페 민지 언니가 원두를 가는 소리가 창문 너머로 들립니다. 유리창에 앞발을 대자 민지 언니가 환하게 웃으며 문을 살짝 열었습니다.',
        choices: [
          { label: '꼬리를 세우고 살랑살랑 안으로 인사', reward: { coins: 10, rep: 5, curiosity: 3, bond: 3 } },
          { label: '문지방 앞에서 예의 바르게 앉아 기다리기', reward: { coins: 10, rep: 6, obedience: 4 } },
        ],
      },
      {
        ep: 2,
        unlockRep: 24,
        title: '2화. 따뜻한 펫밀크 한 잔',
        body: '민지 언니가 락토프리 펫밀크에 하트 거품을 띄워 내밀었습니다. "단골 손님 특별 서비스야!"',
        choices: [
          { label: '코에 거품 묻히며 맛있게 핥아먹기', reward: { coins: 16, rep: 8, bond: 5, mood: 8 } },
          { label: '다 먹고 작은 나뭇잎 하나 선물로 물어다 주기', reward: { coins: 20, rep: 9, curiosity: 4, bond: 4 } },
        ],
      },
      {
        ep: 3,
        unlockRep: 42,
        title: '3화. 비 오는 주말 손님 응대',
        body: '비 때문에 우울해하던 손님 옆자리에 살며시 올라가 앉자, 손님 표정이 금세 환해졌고 카페 분위기가 살아났습니다.',
        choices: [
          { label: '손님 손등에 머리를 부드럽게 비비기', reward: { coins: 28, rep: 12, bond: 6, obedience: 3 } },
          { label: '민지 언니 옆에서 함께 주문 카운터 지키기', reward: { coins: 30, rep: 12, obedience: 5, curiosity: 3 } },
        ],
      },
      {
        ep: 4,
        unlockRep: 64,
        title: '4화. 명예 바리스타 명찰',
        body: '민지 언니가 고양이 얼굴이 그려진 작은 펠트 명찰을 아지트에 선물했습니다. "언제든 놀러 와, 우리 골목 마스코트!"',
        choices: [
          { label: '그르렁 소리로 화답하며 포즈 잡기', reward: { coins: 44, rep: 15, bond: 9, mood: 12 } },
          { label: '카페 골목 전체를 도는 기분 좋은 순찰', reward: { coins: 44, rep: 15, curiosity: 6, wild: 4 } },
        ],
      },
    ],
  },
  {
    id: 'story_garden_elder',
    districtId: 'garden',
    title: '주택가 화단의 작은 수호자',
    npcName: '화단 지기 어르신',
    episodes: [
      {
        ep: 1,
        unlockRep: 8,
        title: '1화. 튤립 구근을 지켜라',
        body: '화단 지기 어르신이 새로 심은 튤립 구근 근처를 낯선 비둘기 떼가 노리고 있습니다.',
        choices: [
          { label: '흙을 파헤치지 않고 조용히 비둘기만 쫓기', reward: { coins: 12, rep: 6, obedience: 4, curiosity: 2 } },
          { label: '화단 울타리 위에서 위엄 있게 감시하기', reward: { coins: 12, rep: 6, wild: 3, obedience: 2 } },
        ],
      },
      {
        ep: 2,
        unlockRep: 24,
        title: '2화. 택배 기사님과의 호흡',
        body: '어르신의 무거운 화분 택배가 도착했을 때, 문 앞을 막지 않고 옆에서 얌전히 안내해 어르신이 크게 기뻐하셨습니다.',
        choices: [
          { label: '어르신 발걸음 맞춰 집 앞까지 에스코트', reward: { coins: 21, rep: 10, bond: 5, obedience: 4 } },
          { label: '빈 택배 박스에 쏙 들어가 재롱 부리기', reward: { coins: 21, rep: 10, curiosity: 5, mood: 8 } },
        ],
      },
      {
        ep: 3,
        unlockRep: 46,
        title: '3화. 햇볕 제일 좋은 명당 자리',
        body: '어르신이 화단 한쪽에 고양이 전용 짚 방석을 놓아주셨습니다. "네가 온 뒤로 꽃들이 훨씬 잘 크는구나."',
        choices: [
          { label: '꽃향기 맡으며 기분 좋게 식빵 굽기', reward: { coins: 36, rep: 14, bond: 8, mood: 12 } },
          { label: '화단 한 바퀴 돌며 인사 올리기', reward: { coins: 36, rep: 14, curiosity: 5, obedience: 5 } },
        ],
      },
    ],
  },
  {
    id: 'story_alley_boss',
    districtId: 'alley',
    title: '뒷골목 대장과 달빛 질서',
    npcName: '뒷골목 대장',
    episodes: [
      {
        ep: 1,
        unlockRep: 10,
        title: '1화. 담벼락 위의 첫 대치',
        body: '커다란 흉터를 가진 뒷골목 대장이 담벼락 위에서 길을 막고 섰습니다. 새로 온 신참이 이 골목 규칙을 알고 다니는지 묻는 눈치입니다.',
        choices: [
          { label: '눈을 피하지 않고 당당히 맞서기', reward: { coins: 13, rep: 7, wild: 5 } },
          { label: '천천히 눈을 깜빡이며 예의를 갖추기', reward: { coins: 13, rep: 7, bond: 3, obedience: 3 } },
        ],
      },
      {
        ep: 2,
        unlockRep: 26,
        title: '2화. 비 오는 밤 합동 경계',
        body: '골목 막다른 곳에 낯선 들개 무리가 기웃거리자, 대장이 고개를 까딱해 합동 작전을 제안합니다.',
        choices: [
          { label: '높은 지붕에서 소리 내어 시선 끌기', reward: { coins: 22, rep: 10, curiosity: 4, wild: 4 } },
          { label: '대장 옆에 나란히 서서 기세로 압도하기', reward: { coins: 24, rep: 10, wild: 6 } },
        ],
      },
      {
        ep: 3,
        unlockRep: 44,
        title: '3화. 대장의 숨겨진 상처',
        body: '철조망에 발을 살짝 다친 대장이 구석에서 쉬고 있습니다. 평소라면 경계했을 텐데 오늘은 조용히 바라만 봅니다.',
        choices: [
          { label: '아껴둔 간식을 슬쩍 밀어주고 물러서기', reward: { coins: 28, rep: 12, bond: 6, curiosity: 2 } },
          { label: '대신 오늘 밤 골목 순찰을 도맡아 돌기', reward: { coins: 32, rep: 13, wild: 5, stamina: -5 } },
        ],
      },
      {
        ep: 4,
        unlockRep: 66,
        title: '4화. 달빛 골목 공동 수호자',
        body: '대장이 담벼락 가장 높은 자리를 내어주며, 이제 이 구역의 절반은 파트너에게 양보하는 눈치입니다.',
        choices: [
          { label: '달빛 아래 힘차게 야옹 포효하기', reward: { coins: 48, rep: 18, wild: 8, bond: 6 } },
          { label: '앞으로의 동네 평화를 조용히 다짐하기', reward: { coins: 48, rep: 18, bond: 8, curiosity: 6 } },
        ],
      },
    ],
  },
]);

export function checkAndGetNextSerialEpisode(state = {}, districtId = null) {
  ensureDistrictState(state);
  const targets = districtId
    ? SERIAL_STORIES_V40.filter((s) => s.districtId === districtId)
    : SERIAL_STORIES_V40;

  for (const story of targets) {
    const doneEp = Number(state.serialStoryProgress[story.id] || 0);
    const nextEpObj = story.episodes.find((e) => e.ep === doneEp + 1);
    if (!nextEpObj) continue;

    const currentRep = Number(state.districtRep[story.districtId] || 0);
    if (currentRep >= nextEpObj.unlockRep) {
      return {
        story,
        episode: nextEpObj,
        totalEpisodes: story.episodes.length,
      };
    }
  }
  return null;
}

export function resolveSerialEpisodeChoice(state = {}, storyId, episodeNumber, choiceIndex = 0) {
  ensureDistrictState(state);
  const story = SERIAL_STORIES_V40.find((s) => s.id === storyId);
  if (!story) return { ok: false, message: '스토리를 찾을 수 없습니다.' };

  const epObj = story.episodes.find((e) => e.ep === episodeNumber);
  if (!epObj) return { ok: false, message: '해당 화를 찾을 수 없습니다.' };

  const doneEp = Number(state.serialStoryProgress[story.id] || 0);
  if (doneEp >= episodeNumber) {
    return { ok: false, message: '이미 완료한 회차입니다.' };
  }

  const choice = epObj.choices[choiceIndex] || epObj.choices[0];
  const rw = choice.reward || {};

  // v4.1.1 — 보상 칩은 요청값이 아니라 실제 반영분(상한 클램프 후)만 보여 준다 (유대 500 상한 시 '+유대' 숨김)
  const applied = {};
  if (rw.coins) {
    const beforeCoins = Number(state.coins ?? 0);
    state.coins = clampCoinV40(beforeCoins + rw.coins);
    const got = Math.round(Number(state.coins ?? 0) - beforeCoins);
    if (got) applied.coins = got;
  }
  if (rw.rep) {
    state.districtRep[story.districtId] = (state.districtRep[story.districtId] || 0) + rw.rep;
    if (rw.rep) applied.rep = rw.rep;
  }
  for (const k of ['obedience', 'wild', 'curiosity', 'bond', 'stamina', 'mood']) {
    if (typeof rw[k] === 'number') {
      if (k === 'mood') {
        const beforeMood = typeof state.mood === 'number' ? state.mood : null;
        addMoodV40(state, rw[k]);
        if (beforeMood !== null) {
          const got = Math.round(state.mood - beforeMood);
          if (got) applied.mood = got;
        }
      } else {
        const beforeStat = Number(state.stats[k] ?? 0);
        state.stats[k] = Math.max(0, Math.min(statCapV40(k), beforeStat + rw[k]));
        const got = Math.round(Number(state.stats[k] ?? 0) - beforeStat);
        if (got) applied[k] = got;
      }
    }
  }

  state.serialStoryProgress[story.id] = episodeNumber;

  return {
    ok: true,
    story,
    episode: epObj,
    choice,
    reward: applied,
    rewardRequested: rw,
    isSeriesComplete: episodeNumber >= story.episodes.length,
  };
}

/* =========================================================================
 * 4. 심플한 구역 민원·연작 스토리 UI 헬퍼
 * ========================================================================= */

export function renderDistrictRequestPanel(
  container,
  state = {},
  { activeDistrictId = 'market', onSelectRequest, onOpenSerialStory } = {}
) {
  if (!container) return;
  ensureDistrictState(state);

  let selectedDistrict = activeDistrictId;
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'v40-district-panel';
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;font-family:inherit;';

  const tabs = document.createElement('div');
  tabs.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;';

  const body = document.createElement('div');
  body.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  function paint() {
    tabs.innerHTML = '';
    body.innerHTML = '';

    for (const d of DISTRICTS_V40) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = d.id === selectedDistrict;
      btn.textContent = `${d.icon} ${d.shortName}`;
      btn.style.cssText = [
        'padding:8px 4px',
        'border-radius:10px',
        'font-size:12px',
        'font-weight:700',
        'cursor:pointer',
        isSelected
          ? 'background:#4a3d33;color:#fff8ee;border:1px solid #4a3d33;'
          : 'background:#f5efe6;color:#5a4d41;border:1px solid #dfd3c3;',
      ].join(';');
      btn.addEventListener('click', () => {
        selectedDistrict = d.id;
        paint();
      });
      tabs.appendChild(btn);
    }

    const district = DISTRICTS_V40.find((d) => d.id === selectedDistrict) || DISTRICTS_V40[0];
    const rep = state.districtRep[district.id] || 0;

    // 구역 요약 + 해금된 연작 스토리 배지
    const headerCard = document.createElement('div');
    headerCard.style.cssText =
      'padding:10px 12px;border-radius:12px;background:#faf5ed;border:1px solid #e6dac8;';
    headerCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;color:#3d3126;">
        <span>${district.icon} ${district.name}</span>
        <span style="font-size:12px;color:#9b5b2a;">평판 ${rep}</span>
      </div>
      <div style="font-size:12px;color:#6e5e4e;margin-top:4px;">${district.desc}</div>
    `;

    const nextStory = checkAndGetNextSerialEpisode(state, district.id);
    if (nextStory) {
      const storyBtn = document.createElement('button');
      storyBtn.type = 'button';
      storyBtn.textContent = `📖 새 연작 도착: ${nextStory.episode.title} 보기`;
      storyBtn.style.cssText =
        'margin-top:8px;width:100%;padding:8px 10px;border:none;border-radius:8px;background:#d97736;color:#fff;font-weight:700;font-size:12px;cursor:pointer;';
      storyBtn.addEventListener('click', () => {
        if (typeof onOpenSerialStory === 'function') onOpenSerialStory(nextStory);
      });
      headerCard.appendChild(storyBtn);
    }

    body.appendChild(headerCard);

    // 민원 카드 목록
    const reqs = getAvailableRequests(state, district.id);
    for (const r of reqs) {
      const card = document.createElement('div');
      card.style.cssText =
        'padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #e6dac8;display:flex;flex-direction:column;gap:6px;';

      const badgeColor = r.meetsStat ? '#2d7a46' : '#b45309';
      const badgeText = r.meetsStat
        ? `조건 충족 (${r.reqStatLabel} ${r.currentStatValue}/${r.reqValue})`
        : `권장 미달 (${r.reqStatLabel} ${r.currentStatValue}/${r.reqValue})`;

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13px;color:#352a20;">${r.title}</strong>
          <span style="font-size:11px;font-weight:700;color:${badgeColor};">${badgeText}</span>
        </div>
        <div style="font-size:12px;color:#6c5c4d;">${r.summary}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#7a634b;">
          <span>보상: 🪙 ${r.rewardCoins}엽전 · 평판 +${r.rewardRep}</span>
          <span>체력 -${r.staminaCost}</span>
        </div>
      `;

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.textContent = '민원 해결하러 가기';
      goBtn.style.cssText =
        'padding:8px 10px;border:none;border-radius:8px;background:#594739;color:#fff;font-weight:700;font-size:12px;cursor:pointer;';
      goBtn.addEventListener('click', () => {
        if (typeof onSelectRequest === 'function') onSelectRequest(r);
      });

      card.appendChild(goBtn);
      body.appendChild(card);
    }
  }

  wrap.append(tabs, body);
  container.appendChild(wrap);
  paint();
}
