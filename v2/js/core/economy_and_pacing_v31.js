// 〈길냥이 메이커 2.0〉 v3.1 — 엽전 폭증 억제 & 강제 서사 3주 간격 가드
// (대선(@daeseon9) 님 비서 모듈 economy_and_pacing_v31.js 원문을 v2_rebuild 실제 스케줄 키·상태에 맞춰 적용)
//
//  1) 엽전 밸런스 (12주 60~100 · 52주 50~100 유지)
//     · SCHEDULE_COIN_TABLE — 사냥·훈련·휴식 등 일반 스케줄은 0~2엽전, 동네 인사 중심 +6~8엽전
//     · calcWeeklyUpkeep() — 주간 사료·돌봄 유지비(초반 5 / 중반 6 / 후반 7 · 겨울 +1 · 영역 버프 -1 · 잔고 80/95 이상 소모품 +1/+2)
//     · applyWeeklySettlement() — 주간 결산에서 유지비(+4주마다 소모품 순환비)를 빼고, 그 대가로 주간 사료를 급여한다
//     · simulateEconomyCheck() — 12주·52주 잔고 검증 시뮬레이터
//  2) 강제 서사 템포 가드 (12주 중 3~4회 이하)
//     · canTriggerForcedStory() / rollForcedStory(): 최소 6주 간격(minGapWeeks: 6) + 12주 창 최대 2회 + 1~2주차 적응 구간 제외 (v4.1.1)
//     · MEANINGFUL_FORCED_STORIES — 빈도를 줄인 만큼 선택지마다 스탯·엽전·루트 플래그가 묵직하게 갈리는 v3.1 특별 서사 4종
//     · resolveForcedStoryChoice() — 선택 효과를 v2 상태(stats·coins·needs·mood·territoryBuff)에 반영

import { seasonOf } from './store.js';
// v3.6 — 엽전 보유 상한은 상점 단일 소스(COIN_CAP)와 같은 값이어야 한다
import { COIN_CAP } from './shop_single_source.js';
// v4.11 — 아지트 밥·물(bowl) 업그레이드 보유 효과(주간 결산 배부름·청결 회복 보너스) 단일 원본
import { getAzitUpgradeEffectsV43, AZIT_UPGRADE_CHAIN_BY_ID_V43 } from '../data/azit_upgrade_chains_v43.js';

/* =========================================================================
 * 1. 스케줄별 엽전 수익 테이블
 *    - 일반 스케줄(사냥·훈련·순찰·휴식 등): 0~2엽전
 *    - 동네 인사 계열: +6~8엽전 (핵심 수입원)
 * ========================================================================= */

export const ECONOMY_CONFIG = Object.freeze({
  startingCoins: 12,
  softTargetMin: 50,
  softTargetMax: 100,
  maxCoinCap: COIN_CAP, // v3.6 — 상점 단일 소스(COIN_CAP · v4.0 9999)와 같은 상한
  periodicConsumableEveryWeeks: 4, // 소모품 순환 주기
  periodicConsumableCost: 6, // v4.1.1 — 4주마다 소모품 순환 지출 8 → 6 (생활비 압박 완화)
  weeklyFeedRecover: 22, // 주간 사료·돌봄비에 포함된 사료 급여(결산 시 배부름 회복)
  weeklyCleanRecover: 18, // 주간 돌봄비에 포함된 단장·위생 돌봄(결산 시 청결 회복)
  foodStockDiscount: 4, // 사냥·구매로 모아 둔 사료 1개를 급여로 쓰면 그만큼 식비 절감
});

export const SCHEDULE_COIN_TABLE = Object.freeze({
  // 핵심 수익 스케줄 (+6~8)
  social_parttime: { label: '동네 인사', min: 6, max: 8, category: 'income' },
  neighborhood_greet: { label: '동네 인사 돌기', min: 6, max: 8, category: 'income' },
  part_time_errand: { label: '동네 인사 도움', min: 6, max: 8, category: 'income' },
  fish_market_help: { label: '생선가게 앞 반기기', min: 7, max: 8, category: 'income' },
  // 일반 육성 스케줄 (0~2)
  hunt_forage: { label: '사냥 / 먹이수급', min: 2, max: 2, category: 'normal' },
  fish_heist: { label: '생선가게 서리', min: 2, max: 2, category: 'normal' }, // v4.8.1 — 독립 활동
  hunting: { label: '실전 먹이 사냥', min: 1, max: 2, category: 'normal' },
  patrol_clash: { label: '영역순찰 / 다툼', min: 2, max: 2, category: 'normal' },
  patrol: { label: '골목 순찰', min: 1, max: 2, category: 'normal' },
  train_groom: { label: '훈련 / 그루밍', min: 0, max: 1, category: 'normal' },
  training: { label: '점프·균형 훈련', min: 0, max: 1, category: 'normal' },
  grooming: { label: '단장·그루밍', min: 0, max: 1, category: 'normal' },
  play: { label: '장난감 놀이', min: 0, max: 1, category: 'normal' },
  rest_walk: { label: '휴식 / 산책', min: 0, max: 0, category: 'rest' },
  rest: { label: '아지트 낮잠 휴식', min: 0, max: 0, category: 'rest' },
});

export function rollScheduleCoins(scheduleKey, { rng = Math.random, bonusMultiplier = 1 } = {}) {
  const rule = SCHEDULE_COIN_TABLE[scheduleKey] || { min: 0, max: 1 };
  const raw = rule.min + Math.floor(rng() * (rule.max - rule.min + 1));
  return Math.max(0, Math.round(raw * bonusMultiplier));
}

/* =========================================================================
 * 2. 주간 사료 · 돌봄 · 소모품 지출 밸런스
 *    - 주간 수입(평균 +7~10) 대비 주간 지출(-5~8 + 4주마다 8)이 따라와
 *      12주 60~100개, 52주 50~100개 수준을 유지한다.
 * ========================================================================= */

export function calcWeeklyUpkeep(state = {}) {
  const week = Math.max(1, Number(state.week ?? 1) || 1);
  const coins = Math.max(0, Number(state.coins ?? 0));
  const seasonKey = seasonOf(week).id;
  const season = String(state.season || state.seasonId || seasonKey).toLowerCase();

  // 1) 성장 단계별 기본 사료·모래비 (v4.1.1 — 5/6/7 → 4/5/6: 주간 수입과 균형)
  //    v4.9 — 후반(41주+) 마지막 12주는 기본 돌봄비 +1 (긴장감 소폭 상승 · 초·중반 불변)
  const baseFeedCost = week <= 12 ? 4 : week <= 30 ? 5 : week <= 40 ? 6 : 7;

  // 2) 계절 추가 돌봄비 (겨울 보온·간식)
  const seasonalCareCost = season === 'winter' || season === '겨울' ? 1 : 0;

  // 3) 영역 확보 버프가 있으면 식비 일부 절감 (-1)
  const hasTerritory = (state.territoryBuff && Number(state.territoryBuff.weeksLeft) > 0) || (Number(state.territoryWeeks) > 0 ? 1 : 0) > 0;
  const territoryDiscount = hasTerritory ? 1 : 0;

  // 4) 보유 엽전이 목표 상단(60~100)을 넘지 않도록 특식·장난감·소모품 자동 보충 지출 (보유량 연동)
  //    v4.4 — 후반 엽전 남음(인플레이션) 완화: 60~130 구간은 기존 그대로 두고, 큰 잔고 구간(170+)만 한 단계씩 더 쓴다
  //    v4.9 — 52주 완주 시 엽전이 쌓여 너무 풍족하다는 피드백 반영: 큰 잔고 구간(250+) 자동지출을 소폭 올리고 1000+ 구간 추가
  //           (140~200 구간 불변 · 60~130 구간 불변 — 초·중반 체감 밸런스 그대로, 무과금·초보 52주 완주 가능)
  const surplusCareCost = coins >= 1000 ? 96 : coins >= 800 ? 78 : coins >= 650 ? 60 : coins >= 500 ? 46 : coins >= 400 ? 34 : coins >= 320 ? 28 : coins >= 250 ? 24 : coins >= 200 ? 19 : coins >= 170 ? 18 : coins >= 140 ? 18 : coins >= 130 ? 16 : coins >= 120 ? 14 : coins >= 110 ? 12 : coins >= 100 ? 10 : coins >= 90 ? 6 : coins >= 80 ? 4 : coins >= 70 ? 2 : coins >= 60 ? 1 : 0;

  // 5) 4주마다 소모품 순환(간식·장난감·위생용품) 지출
  const consumableCost = week % ECONOMY_CONFIG.periodicConsumableEveryWeeks === 0 ? ECONOMY_CONFIG.periodicConsumableCost : 0;

  // 6) 사료 재고(사냥으로 얻었거나 사 둔 dryFood)가 있으면 1개를 주간 급여로 쓰고 그만큼 식비 절감
  const feedBaseCost = Math.max(3, baseFeedCost + seasonalCareCost + surplusCareCost - territoryDiscount);
  const dryFoodStock = Math.max(0, Number(state.inventory?.dryFood ?? 0) || 0);
  const foodStockDiscount = dryFoodStock > 0 ? Math.min(ECONOMY_CONFIG.foodStockDiscount, feedBaseCost) : 0;
  const totalCost = Math.max(0, feedBaseCost - foodStockDiscount + consumableCost);

  // v4.8.2 (S-2) — 문구 분리용: 기본 사료·돌봄비와 보유 엽전 연동 자동지출(surplusCareCost)의 실제 부담액.
  //   계산 공식·차감액은 그대로 두고 breakdownText 에서만 나누어 보여 준다(사료 1개 할인은 기본 식비부터 상계).
  const basicGrossCost = baseFeedCost + seasonalCareCost - territoryDiscount;
  let discountLeft = foodStockDiscount;
  const basicNetCost = Math.max(0, basicGrossCost - discountLeft);
  discountLeft = Math.max(0, discountLeft - basicGrossCost);
  const surplusNetCost = Math.max(0, surplusCareCost - discountLeft);

  return {
    week,
    season,
    baseFeedCost,
    seasonalCareCost,
    surplusCareCost,
    territoryDiscount,
    foodStockDiscount,
    consumableCost,
    basicNetCost,
    surplusNetCost,
    totalCost,
    breakdownText: (() => {
      // v4.3.2 — "-0엽전 (사료 1개 급여로 -4)" 처럼 어색하게 보이지 않게 자연스러운 문구로
      // v4.8.2 (S-2) — 기본 주간 사료·돌봄비와 여유분 특식·장난감 자동지출(보유 엽전 비례)을 분리 표기 · 합계 = 원장 차감액
      const segs = [];
      segs.push(basicNetCost > 0 ? `기본 주간 사료·돌봄비 -${basicNetCost}엽전` : '기본 주간 사료·돌봄비 0엽전');
      if (foodStockDiscount) segs.push(`사료 1개를 급여로 써서 식비 ${foodStockDiscount}엽전 절감`);
      if (surplusNetCost > 0) segs.push(`여유분 특식·장난감 자동지출(보유 엽전 비례) -${surplusNetCost}엽전`);
      if (consumableCost) segs.push(`소모품 순환 -${consumableCost}엽전`);
      // v4.8.4 (S-4) — 유지비 0인 주에 '합계 -0엽전'으로 보이던 부호 제거
      segs.push(totalCost > 0 ? `합계 -${totalCost}엽전` : '합계 0엽전');
      return segs.join(' · ');
    })(),
  };
}

/**
 * 주간 결산 정산 — 원문 모듈의 applyWeeklyEconomySettlement 와 같은 계산.
 *  · slotResults: 이번 주 스케줄 슬롯 결과 [{ coinsEarned }] (표시·검증용)
 *  · v2_rebuild 에서는 슬롯 엽전이 applyScheduleSlot 에서 이미 들어오므로,
 *    엔진은 deductOnly 모드로 유지비·소모품만 빼고 원장(coinLedger)에 남긴다.
 */
export function applyWeeklyEconomySettlement(state = {}, slotResults = [], extraSpend = 0, { deductOnly = false, applyFeed = true } = {}) {
  if (typeof state.coins !== 'number') state.coins = ECONOMY_CONFIG.startingCoins;
  const earnedFromSlots = (slotResults || []).reduce((sum, s) => sum + (Number(s?.coinsEarned ?? s?.coinGain ?? 0) || 0), 0);
  const upkeep = calcWeeklyUpkeep(state);
  const totalOut = upkeep.totalCost + Math.max(0, Number(extraSpend) || 0);
  const before = Number(state.coins) || 0;
  const gross = deductOnly ? before : before + earnedFromSlots;
  const rawAfter = gross - totalOut;
  const after = Math.max(0, Math.min(ECONOMY_CONFIG.maxCoinCap, rawAfter));
  const capCut = rawAfter > ECONOMY_CONFIG.maxCoinCap ? ECONOMY_CONFIG.maxCoinCap - rawAfter : 0;
  state.coins = after;

  // 사료 재고 1개를 주간 급여로 소모 (식비 절감분 반영)
  let foodUsed = 0;
  if (upkeep.foodStockDiscount > 0) {
    state.inventory = state.inventory || {};
    state.inventory.dryFood = Math.max(0, Number(state.inventory.dryFood ?? 0) - 1);
    foodUsed = 1;
  }
  // 영역순찰로 확보한 영역 주수는 이번 주 식비 할인에 쓰고 1주 차감한다
  if ((Number(state.territoryWeeks) || 0) > 0) state.territoryWeeks = Number(state.territoryWeeks) - 1;

  // 주간 사료 급여 — 유지비에 포함된 사료로 결산 시 배부름을 회복한다
  // v4.11 — 아지트 밥·물(bowl) 업그레이드 Lv.2~3 보유 시 배부름·청결 회복량에 보너스가 붙는다
  const azitFx = getAzitUpgradeEffectsV43(state);
  const weeklyFeedRecover = ECONOMY_CONFIG.weeklyFeedRecover + (Number(azitFx.weeklyFull) || 0);
  const weeklyCleanRecover = ECONOMY_CONFIG.weeklyCleanRecover + (Number(azitFx.weeklyClean) || 0);
  // v4.11.1 — 결산 표기용: 밥·물 Lv.2/Lv.3 보너스와 기본 회복량을 분리해 정확한 수치를 내려보낸다 (적용 공식은 그대로)
  const bowlTier = Number(azitFx.tiers && azitFx.tiers.bowl) || 0;
  const bowlChain = AZIT_UPGRADE_CHAIN_BY_ID_V43 ? AZIT_UPGRADE_CHAIN_BY_ID_V43.bowl : null;
  const bowlTierObj = bowlChain && bowlTier >= 2 ? bowlChain.tiers.find((t) => t.tier === bowlTier) : null;
  const azitBowl = {
    tier: bowlTier,
    id: (azitFx.applied && azitFx.applied.bowl && azitFx.applied.bowl.id) || null,
    name: bowlTierObj ? bowlTierObj.name : '',
    weeklyFull: Number(azitFx.weeklyFull) || 0,
    weeklyClean: Number(azitFx.weeklyClean) || 0,
  };
  let feedRecover = 0;
  if (applyFeed && state.needs && typeof state.needs.full === 'number') {
    const prevFull = state.needs.full;
    state.needs.full = Math.max(0, Math.min(100, prevFull + weeklyFeedRecover));
    feedRecover = state.needs.full - prevFull;
  }
  // 주간 돌봄(단장·위생) — 유지비에 포함된 돌봄으로 청결을 회복한다
  let cleanRecover = 0;
  if (applyFeed && state.needs && typeof state.needs.clean === 'number') {
    const prevClean = state.needs.clean;
    state.needs.clean = Math.max(0, Math.min(100, prevClean + weeklyCleanRecover));
    cleanRecover = state.needs.clean - prevClean;
  }

  return {
    before,
    earnedFromSlots,
    upkeepCost: upkeep.totalCost,
    extraSpend: Math.max(0, Number(extraSpend) || 0),
    after,
    netDelta: after - (deductOnly ? before : before + earnedFromSlots),
    capCut,
    feedRecover,
    cleanRecover,
    feedRecoverBase: weeklyFeedRecover,
    cleanRecoverBase: weeklyCleanRecover,
    baseFeedRecover: ECONOMY_CONFIG.weeklyFeedRecover,
    baseCleanRecover: ECONOMY_CONFIG.weeklyCleanRecover,
    azitBonus: { weeklyFull: Number(azitFx.weeklyFull) || 0, weeklyClean: Number(azitFx.weeklyClean) || 0 },
    azitBowl,
    foodUsed,
    upkeep,
  };
}

/* =========================================================================
 * 3. 강제 서사 · 특별 이벤트 3~4주 간격 가드 (12주 중 3~4회 이하)
 * ========================================================================= */

export const PACING_CONFIG = Object.freeze({
  // v4.1.1 — 강제 서사 빈도 절반으로: 최소 6주 간격 · 12주 창 최대 2회 (뮤즈 v4.1 감점 '강제 서사가 흐름을 자주 끊음' 반영)
  minGapWeeks: 6,
  windowWeeks: 12,
  maxEventsInWindow: 2,
  firstEventMinWeek: 3, // 1~2주차 초반 적응 구간은 스케줄 육성 보장
});

export function ensurePacingState(state = {}) {
  if (!state.pacing || typeof state.pacing !== 'object') {
    state.pacing = {
      lastForcedStoryWeek: -99,
      forcedStoryHistory: [], // 발생 주차 기록 [3, 6, 9, 12, ...]
      usedStoryIds: [],
    };
  }
  if (!Array.isArray(state.pacing.forcedStoryHistory)) state.pacing.forcedStoryHistory = [];
  if (!Array.isArray(state.pacing.usedStoryIds)) state.pacing.usedStoryIds = [];
  if (typeof state.pacing.lastForcedStoryWeek !== 'number') state.pacing.lastForcedStoryWeek = -99;
  return state.pacing;
}

export function canTriggerForcedStory(state = {}, week = state?.week ?? 1) {
  const pacing = ensurePacingState(state);
  const w = Math.max(1, Number(week) || 1);

  if (w < PACING_CONFIG.firstEventMinWeek) {
    return { allowed: false, reason: 'early_onboarding_weeks' };
  }

  const weeksSinceLast = w - Number(pacing.lastForcedStoryWeek ?? -99);
  if (weeksSinceLast < PACING_CONFIG.minGapWeeks) {
    return { allowed: false, reason: 'min_gap_guard', weeksSinceLast };
  }

  const windowStart = Math.max(1, w - PACING_CONFIG.windowWeeks + 1);
  const recentCount = pacing.forcedStoryHistory.filter((x) => x >= windowStart && x <= w).length;
  if (recentCount >= PACING_CONFIG.maxEventsInWindow) {
    return { allowed: false, reason: 'window_cap_reached', recentCount };
  }

  return { allowed: true, weeksSinceLast, recentCount };
}

export function recordForcedStoryWeek(state = {}, week = state?.week ?? 1, storyId = null) {
  const pacing = ensurePacingState(state);
  const w = Math.max(1, Number(week) || 1);
  pacing.lastForcedStoryWeek = w;
  if (!pacing.forcedStoryHistory.includes(w)) pacing.forcedStoryHistory.push(w);
  if (storyId && !pacing.usedStoryIds.includes(storyId)) pacing.usedStoryIds.push(storyId);
  return pacing;
}

/* =========================================================================
 * 4. 고밀도 강제 서사 풀 (빈도를 줄인 만큼 의미 있는 선택지 · 트레이드오프)
 *    — 원문 모듈의 effects 를 v2_rebuild 상태 키(stats·mood·needs·coins)에 맞춰 사용한다
 * ========================================================================= */

export const MEANINGFUL_FORCED_STORIES = Object.freeze([
  {
    id: 'story_crossroads_rain',
    title: '비 오는 골목의 갈림길',
    minWeek: 3,
    description:
      '장대비가 쏟아지는 밤, 상가 처마 밑의 따뜻한 불빛과 젖은 담장 너머 야생 무리의 울음소리가 동시에 들려옵니다.',
    choices: [
      {
        id: 'shelter_human',
        label: '처마 밑 사람 곁으로 다가간다',
        reply: '빗줄기를 피해 처마 밑으로 뛰어들자, 상가 주인이 따뜻한 수건으로 등을 감싸 주었어요. 사람의 온기가 오래 남았습니다.',
        summary: '순응 +7 · 유대감 +6 · 엽전 +3 · 야생 -3',
        effects: { obedience: 14, bond: 12, coins: 6, wild: -6, mood: 8 },
        flag: 'leaned_domestic',
      },
      {
        id: 'follow_alley_pack',
        label: '담장 너머 골목 무리를 따라간다',
        reply: '젖은 담장을 넘어 골목 무리 사이로 끼어들었어요. 빗속에서도 어깨를 부딪치며 영역을 익혔습니다.',
        summary: '야생 +8 · 체력 +4 · 순응 -4 · 사료 자리 2주',
        effects: { wild: 16, stamina: 8, obedience: -8, territoryWeeks: 2 },
        flag: 'leaned_wild',
      },
      {
        id: 'observe_alone',
        label: '지붕 위에서 비가 그칠 때까지 혼자 지켜본다',
        reply: '지붕 위에서 빗소리를 세며 골목을 내려다보았어요. 혼자만의 관찰이 호기심을 키웠습니다.',
        summary: '호기심 +7 · 기분 +3 · 체력 -3',
        effects: { curiosity: 14, mood: 6, stamina: -6 },
        flag: 'independent_watcher',
      },
    ],
  },
  {
    id: 'story_grandma_bundle',
    title: '할머니 댁의 작은 보자기',
    minWeek: 6,
    description:
      '골목 끝 할머니가 낡은 보자기를 풀며 몸이 약한 새끼 고양이 몫의 북어포를 나눠 주려 합니다.',
    choices: [
      {
        id: 'share_with_kitten',
        label: '아기 고양이에게 먼저 양보한다',
        reply: '북어포를 새끼 고양이 앞에 밀어 주자 할머니가 흐뭇하게 웃었어요. 마음이 한 뼘 자랐습니다.',
        summary: '유대감 +9 · 기분 +6 · 엽전 -4',
        effects: { bond: 18, mood: 12, coins: -4 },
        flag: 'kind_guardian',
      },
      {
        id: 'help_carry_and_eat',
        label: '할머니 발치에 비비며 인사로 보답한다',
        reply: '할머니 다리에 몸을 비비자 북어포와 함께 잔돈도 쥐여 주셨어요. 순응과 체력이 올랐습니다.',
        summary: '순응 +6 · 엽전 +4 · 체력 +5',
        effects: { obedience: 12, coins: 8, stamina: 10 },
        flag: 'trusted_by_elders',
      },
    ],
  },
  {
    id: 'story_vet_checkup',
    title: '수의사 선생님의 골목 방문',
    minWeek: 9,
    description:
      '이동식 진료를 나온 수의사 선생님이 영양제와 건강 검진을 제안합니다. 비용이 들지만 컨디션이 크게 오릅니다.',
    choices: [
      {
        id: 'take_full_checkup',
        label: '엽전을 써서 꼼꼼히 진료를 받는다',
        reply: '진료를 받고 영양제를 맞았어요. 몸이 한결 가뿐해졌습니다.',
        summary: '체력 +12 · 기분 +6 · 유대감 +5 · 엽전 -6',
        effects: { stamina: 24, mood: 12, bond: 10, coins: -12 },
        flag: 'vet_checked',
      },
      {
        id: 'declined_run_away',
        label: '경계심을 세우고 지붕 위로 물러난다',
        reply: '낯선 사람의 냄새를 멀리하고 지붕 위로 올라갔어요. 야생 감각이 날카로워졌습니다.',
        summary: '야생 +6 · 호기심 +4 · 엽전 변동 없음',
        effects: { wild: 12, curiosity: 8 },
        flag: 'wary_of_strangers',
      },
    ],
  },
  {
    id: 'story_autumn_crossroad',
    title: '소문난 생선가게의 스카우트',
    minWeek: 12,
    description:
      '시장 상인회장이 쥐를 잘 잡는 골목 대장을 찾고 있습니다. 맡으면 엽전은 넉넉하지만 자유 시간이 줄어듭니다.',
    choices: [
      {
        id: 'accept_market_guard',
        label: '시장 파수꾼 역할을 맡는다',
        reply: '생선가게 앞을 지키는 파수꾼이 되었어요. 엽전은 두둑하지만 하루가 빠듯합니다.',
        summary: '엽전 +7 · 야생 +5 · 순응 +3 · 체력 -5',
        effects: { coins: 14, wild: 10, obedience: 6, stamina: -10 },
        flag: 'market_patrol_hero',
      },
      {
        id: 'stay_free_alley',
        label: '내 아지트와 친구들 곁에 남는다',
        reply: '아지트와 친구들 곁에 남기로 했어요. 마음이 든든하고 호기심이 샘솟습니다.',
        summary: '유대감 +8 · 기분 +7 · 호기심 +3',
        effects: { bond: 15, mood: 14, curiosity: 6 },
        flag: 'loyal_to_azit',
      },
    ],
  },
]);

export function pickV31ForcedStory(state = {}, week = state?.week ?? 1) {
  const pacing = ensurePacingState(state);
  const w = Math.max(1, Number(week) || 1);
  const candidates = MEANINGFUL_FORCED_STORIES.filter((s) => s.minWeek <= w && !pacing.usedStoryIds.includes(s.id));
  return candidates[0] || null;
}

export function rollForcedStory(state = {}, { week = state?.week ?? 1, rng = Math.random, customPool = [] } = {}) {
  const gate = canTriggerForcedStory(state, week);
  if (!gate.allowed) {
    return { triggered: false, gate, story: null };
  }

  const pacing = ensurePacingState(state);
  const pool = [...MEANINGFUL_FORCED_STORIES, ...customPool];
  const candidates = pool.filter((s) => (s.minWeek ?? 1) <= week && !pacing.usedStoryIds.includes(s.id));

  if (candidates.length === 0) {
    return { triggered: false, gate: { allowed: false, reason: 'no_unused_story' }, story: null };
  }

  const story = candidates[Math.floor(rng() * candidates.length)];
  pacing.lastForcedStoryWeek = week;
  pacing.forcedStoryHistory.push(week);
  pacing.usedStoryIds.push(story.id);

  return { triggered: true, gate, story };
}

export function resolveForcedStoryChoice(state = {}, story, choiceId) {
  const choice = story?.choices?.find((c) => c.id === choiceId);
  if (!choice) return null;

  for (const [key, delta] of Object.entries(choice.effects || {})) {
    if (key === 'coins') {
      state.coins = Math.max(0, Math.min(ECONOMY_CONFIG.maxCoinCap, (state.coins ?? 0) + delta));
    } else if (key === 'stamina' || key === 'mood') {
      if (key === 'stamina') state.stats.stamina = Math.max(0, Math.min(100, (state.stats?.stamina ?? 50) + delta));
      else state.mood = Math.max(0, Math.min(100, (state.mood ?? 50) + delta));
    } else if (key === 'territoryWeeks') {
      if (!state.territoryBuff) {
        state.territoryBuff = {
          id: 'story_territory',
          name: '뒷골목 사료 자리',
          weeksLeft: delta,
          weeklyEffect: { fullness: 15, foodCostDiscount: 0.3 },
          setWeek: state.week ?? 1,
        };
      } else {
        state.territoryBuff.weeksLeft = Math.max(state.territoryBuff.weeksLeft ?? 0, delta);
      }
    } else if (typeof state.stats?.[key] === 'number') {
      // v2 성장 스탯(순응·야생·호기심·유대감)은 500 스케일 그대로, 0~500 클램프
      state.stats[key] = Math.max(0, Math.min(500, state.stats[key] + delta));
    } else {
      state[key] = Math.max(0, (state[key] ?? 0) + delta);
    }
  }

  if (choice.flag) {
    if (!state.storyFlags || typeof state.storyFlags !== 'object') state.storyFlags = {};
    state.storyFlags[choice.flag] = true;
  }

  return {
    storyId: story.id,
    choiceId: choice.id,
    label: choice.label,
    effects: choice.effects,
    coinsAfter: state.coins,
  };
}

/* =========================================================================
 * 5. 밸런스 검증용 간단 시뮬레이터 (테스트/튜닝 시 호출 가능)
 * ========================================================================= */

export function simulateEconomyCheck(totalWeeks = 52) {
  const simState = { week: 1, coins: ECONOMY_CONFIG.startingCoins, season: 'spring', territoryWeeks: 0, needs: { full: 78 } };
  const checkpoints = {};

  for (let w = 1; w <= totalWeeks; w++) {
    simState.week = w;
    simState.season = seasonOf(w).id;

    // 주 3칸 중 평균: 동네 인사 1칸 + 일반 2칸 가정
    const slots = [
      { coinsEarned: rollScheduleCoins('social_parttime') },
      { coinsEarned: rollScheduleCoins('hunt_forage') },
      { coinsEarned: rollScheduleCoins('train_groom') },
    ];
    applyWeeklyEconomySettlement(simState, slots, 0);

    if (w === 12 || w === 26 || w === 52) {
      checkpoints[`week_${w}`] = simState.coins;
    }
  }
  return checkpoints;
}

export default {
  ECONOMY_CONFIG,
  SCHEDULE_COIN_TABLE,
  PACING_CONFIG,
  MEANINGFUL_FORCED_STORIES,
  rollScheduleCoins,
  calcWeeklyUpkeep,
  applyWeeklyEconomySettlement,
  ensurePacingState,
  canTriggerForcedStory,
  recordForcedStoryWeek,
  pickV31ForcedStory,
  rollForcedStory,
  resolveForcedStoryChoice,
  simulateEconomyCheck,
};
