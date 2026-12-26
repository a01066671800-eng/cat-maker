// legendary_encounter_data.js
// 〈길냥이 메이커 2.0〉 전설의 길고양이 '은빛 갈기' & 귀족 집냥이 '벨라' 돌발 조우 모듈 (ES Module)
// v3.3 — 대선님 확정 기준: 전설 조우 핵심 스탯은 +50 / 반대 스탯 -20 (기존 +225/-75 대체)
import { LEGENDARY_ENCOUNTER_DELTAS } from '../core/v33_polish_and_ledger_fix.js';

export const LEGENDARY_ENCOUNTERS = {
  silver_mane: {
    id: 'silver_mane',
    name: '은빛 갈기',
    title: '전설의 백전노장 길고양이',
    emoji: '🐺',
    theme: 'night', // 신비로운 달빛 밤 골목 테마
    appearanceWeight: 0.5,
    sceneTag: '🌙 달빛 내린 뒷골목 조우',
    intro:
      '담장 위 그림자가 스르륵 움직이더니, 흉터가 훈장처럼 남은 은빛 털의 노장 고양이가 내려다본다. 골목의 전설이라 불리는 [은빛 갈기]다.',
    greeting:
      '흠… 아직 솜털도 덜 마른 녀석이 꽤 눈빛이 살아 있는 모양이다. 각오나 정성을 보여준다면, 평생 길 위에서 익힌 비기를 하나 내어 주겠다는 눈치다.',
    leaveLine:
      '아직은 때가 아닌 모양이다. 살아남으라고 이르는 듯, 언젠가 이 골목 끝에서 다시 보자는 눈치다.',
    choices: [
      {
        id: 'wild_secret',
        title: '야생의 비기 전수받기',
        icon: '🔥',
        costCoins: 40,
        costLabel: '엽전 40 (간식 값)',
        badge: '성향 대폭 변동',
        highRisk: true,
        riskText: '야생 본능이 크게 깨어나 순응도가 다소 내려갑니다.',
        effectSummary: '야생 +50, 순응 -20',
        desc: '은빛 갈기에게 사냥감의 맛을 대접하고, 거친 골목에서 살아남는 야생의 비기를 전수받습니다.',
        reply:
          '크르릉… 제법이라는 눈치다. 발톱을 세우는 법과 바람을 읽는 법을 잊지 말라고 이르는 듯하다. 이제 누구도 얕보지 못할 것이다.',
        apply(state) {
          const d = LEGENDARY_ENCOUNTER_DELTAS.silver_mane;
          state.stats.wild = clampStat((state.stats.wild ?? 0) + d.wild);
          state.stats.obedience = clampStat((state.stats.obedience ?? 0) + d.obedience);
          return `은빛 갈기의 야생 비기를 전수받았다! (야생 +${d.wild}, 순응 ${d.obedience})`;
        },
      },
      {
        id: 'veteran_training',
        title: '용기를 보여 체력 단련하기',
        icon: '⚡',
        costCoins: 0,
        costLabel: '무료 · 용기 교감',
        badge: '체력 단련',
        highRisk: false,
        riskText: '백전노장의 특훈으로 지친 몸이 단단해지고 체력이 가득 찹니다.',
        effectSummary: '체력 가득 회복 & 순응·호기심 +15 (체력 상한은 100 고정)',
        desc: '물러서지 않고 당당히 맞선 뒤, 은빛 갈기의 가혹하지만 따뜻한 특별 훈련을 따라 합니다.',
        reply:
          '하하, 겁먹지 않고 버텨 냈다고 흐뭇해하는 모양이다! 그 튼튼한 심장과 다리라면 어떤 계절이 와도 쓰러지지 않을 것이다.',
        apply(state) {
          // v2.3 — 체력은 0~100 을 벗어나지 않는다(101~120 표시 방지). 대신 체력을 가득 채우고 순응·호기심을 올려 준다
          state.maxStamina = 100;
          state.stats.stamina = 100;
          state.stats.obedience = clampStat((state.stats.obedience ?? 0) + 15);
          state.stats.curiosity = clampStat((state.stats.curiosity ?? 0) + 15);
          return '은빛 갈기의 특훈을 버텨 냈다! (체력 가득 회복, 순응 +15, 호기심 +15 — 체력 상한 100)';
        },
      },
      {
        id: 'instinct_reversal',
        title: '은빛 눈동자에 비친 본능 각성',
        icon: '🪞',
        costCoins: 20,
        costLabel: '엽전 20',
        badge: '판도 뒤집기',
        highRisk: true,
        riskText: '순응과 야생 수치가 통째로 맞바뀝니다.',
        effectSummary: '순응 ↔ 야생 수치 맞바꾸기',
        desc: '은빛 갈기의 깊은 호박색 눈동자를 오래 들여다보며 내면의 성향을 정반대로 뒤집습니다.',
        reply:
          '안에 잠들어 있던 다른 얼굴이 깨어난 모양이다. 어떤 길을 걷든 스스로 고른 운명이라면 후회는 없을 것이다.',
        apply(state) {
          const prevO = state.stats.obedience ?? 0;
          const prevW = state.stats.wild ?? 0;
          state.stats.obedience = prevW;
          state.stats.wild = prevO;
          return `은빛 눈동자 속에서 본능이 뒤바뀌었다! (순응 ${prevO}→${prevW} ↔ 야생 ${prevW}→${prevO})`;
        },
      },
    ],
  },

  bella: {
    id: 'bella',
    name: '벨라',
    title: '산책 나온 귀족 집냥이',
    emoji: '🎀',
    theme: 'sunlight', // 따스한 햇살 골목 테마
    appearanceWeight: 0.5,
    sceneTag: '☀️ 햇살 포근한 담장길 조우',
    intro:
      '부드러운 실크 스카프와 금빛 하네스를 차려입은 하얀 장모종 고양이 [벨라]가 우아하게 걸어와 고개를 갸웃한다.',
    greeting:
      '어머, 참 반짝이는 눈을 가진 아이인 모양이다. 오늘 산책 기분이 아주 좋으니, 정중히 인사해 준다면 특별한 비법이나 선물을 나누어 주겠다는 눈치다.',
    leaveLine:
      '그래, 바쁜 걸음인 모양이다. 다음에 또 햇살 좋은 오후에 만나자는 눈치다.',
    choices: [
      {
        id: 'noble_etiquette',
        title: '정중히 인사하고 우아한 예법 배우기',
        icon: '👑',
        costCoins: 0,
        costLabel: '무료 · 예절 교감',
        badge: '성향 대폭 변동',
        highRisk: true,
        riskText: '집냥이 예법이 몸에 배어 야생성이 다소 줄어듭니다.',
        effectSummary: '순응 +50, 야생 -20',
        desc: '꼬리를 가지런히 말고 앞발을 모으는 귀족 집냥이만의 사랑받는 비법을 전수받습니다.',
        reply:
          '호호, 참 총명하다고 칭찬하는 모양이다! 그 미소와 인사법이면 어느 골목 단골이라도 마음을 열 수밖에 없을 것이다.',
        apply(state) {
          const d = LEGENDARY_ENCOUNTER_DELTAS.bella;
          state.stats.obedience = clampStat((state.stats.obedience ?? 0) + d.obedience);
          state.stats.wild = clampStat((state.stats.wild ?? 0) + d.wild);
          return `벨라에게 귀족 집냥이 예법을 배웠다! (순응 +${d.obedience}, 야생 ${d.wild})`;
        },
      },
      {
        id: 'silk_tea_time',
        title: '작은 선물을 나누며 다정한 교감하기',
        icon: '🌸',
        costCoins: 30,
        costLabel: '엽전 30 (작은 답례)',
        badge: '유대감 대폭 상승',
        highRisk: false,
        riskText: '따뜻한 교감으로 유대감과 기분이 크게 오릅니다.',
        effectSummary: '유대감 +50, 기분 +30',
        desc: '소박한 정성을 건네자 벨라가 실크 스카프에 배어 있던 은은한 향기와 온기를 나누어 줍니다.',
        reply:
          '마음이 참 따뜻한 아이인 모양이다. 이 포근한 기운이 곁의 단골들에게도 고스란히 전해질 것이다.',
        apply(state) {
          state.stats.bond = clampStat((state.stats.bond ?? 0) + 50);
          state.mood = clampStat((state.mood ?? 50) + 30, 100);
          return '벨라와 다정한 시간을 보냈다! (유대감 +50, 기분 +30)';
        },
      },
      {
        id: 'royal_feast',
        title: '최고급 귀족 사료 하사받기',
        icon: '🥣',
        costCoins: 50,
        costLabel: '엽전 50 (정중한 사례)',
        badge: '4주 식비 면제',
        highRisk: false,
        riskText: '한 달 내내 사료비 걱정이 사라집니다.',
        effectSummary: '배부름 100 & 4주간 사료비 0엽전',
        desc: '벨라가 자신의 비밀 창고에 보관해 둔 최고급 수입 사료 꾸러미를 통 크게 나누어 줍니다.',
        reply:
          '잘 먹는 모습이 보기 좋다는 눈치다. 한 달쯤은 배고플 일 없이 든든하게 지내라는 모양이다!',
        apply(state) {
          // v2 상태 — 배부름 게이지(needs.full) 100 + 4주간 사료비 0엽전(freeFoodWeeks)
          if (state.needs) state.needs.full = 100;
          else state.fullness = 100;
          state.freeFoodWeeks = Math.max(state.freeFoodWeeks ?? 0, 4);
          return '벨라가 최고급 사료 꾸러미를 하사했다! (배부름 100, 4주간 사료비 0엽전)';
        },
      },
    ],
  },
};

function clampStat(v, cap = 500) {
  return Math.max(0, Math.min(cap, Math.round(v)));
}

function pickWeightedEncounter() {
  const list = Object.values(LEGENDARY_ENCOUNTERS);
  const total = list.reduce((sum, e) => sum + (e.appearanceWeight ?? 1), 0);
  let r = Math.random() * total;
  for (const enc of list) {
    r -= enc.appearanceWeight ?? 1;
    if (r <= 0) return enc;
  }
  return list[0];
}

/**
 * 주간 전환 또는 탐험 중 전설의 고양이 돌발 조우 판정
 * @param {object} state - 현재 게임 상태
 * @param {object} [opts]
 * @param {number} [opts.chance=0.11] - 등장 확률 (기본 11%, 10~12% 구간)
 * @param {boolean} [opts.force=false] - 강제 등장 여부
 * @param {string} [opts.forceId] - 특정 고양이 지정 ('silver_mane' | 'bella')
 * @returns {null | { encounter, resolved, selectedChoiceId, resultLog }}
 */
export function rollLegendaryEncounter(state = {}, opts = {}) {
  const chance = typeof opts.chance === 'number' ? opts.chance : 0.11;
  if (!opts.force && !opts.forceId && Math.random() > chance) {
    return null;
  }

  const encounter =
    (opts.forceId && LEGENDARY_ENCOUNTERS[opts.forceId]) || pickWeightedEncounter();

  return {
    encounter,
    resolved: false,
    selectedChoiceId: null,
    resultLog: null,
  };
}

/**
 * 조우 선택지 실행 및 보상 즉시 적용 헬퍼
 */
export function resolveLegendaryChoice(state, encounterState, choiceId) {
  if (!state || !encounterState?.encounter) {
    return { ok: false, reason: 'INVALID_ARGS', message: '조우 정보가 올바르지 않습니다.' };
  }
  if (encounterState.resolved) {
    return { ok: false, reason: 'ALREADY_RESOLVED', message: '이미 교감을 마쳤습니다.' };
  }

  const { encounter } = encounterState;
  const choice = encounter.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return { ok: false, reason: 'NOT_FOUND', message: '선택지를 찾을 수 없습니다.' };
  }

  const cost = choice.costCoins ?? 0;
  const coins = state.coins ?? 0;
  if (cost > 0 && coins < cost) {
    return {
      ok: false,
      reason: 'NO_COINS',
      message: `엽전이 부족합니다. (필요: ${cost}엽전)`,
    };
  }

  state.stats = state.stats || {};
  if (cost > 0) {
    state.coins = coins - cost;
    // v4.5 — 전설 조우 코인 소비도 직접 구매 지출 원장에 누적 ('무지출 52주' 우회 차단 · 알밤2호 S-1)
    state.totalSpent = (Number(state.totalSpent) || 0) + cost;
    state.weekSpent = (Number(state.weekSpent) || 0) + cost;
  }

  const log = choice.apply(state);
  encounterState.resolved = true;
  encounterState.selectedChoiceId = choice.id;
  encounterState.resultLog = log;

  return {
    ok: true,
    choice,
    reply: choice.reply,
    log,
  };
}
