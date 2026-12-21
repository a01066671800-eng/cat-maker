// harvest_contest_data_v41.js — v4.1 수확제(계절 품평회) 4종목 · 계절별 라이벌 3마리 · 점수/순위/보상 순수 로직
//
//  ① 🌸 꽃단장 애교 대회   — 순응 + 유대 + 액세서리 착용 보너스
//  ② 🐾 영역 사냥 무술제   — 야생 + 체력
//  ③ 🧭 골목 탐험 퀴즈     — 호기심 + 기분
//  ④ 👑 종합 길냥이 왕     — 전 스탯 균형(여섯 능력치 평균 + 최저 능력치 균형 보너스)
//
//  · 3라운드(예선 → 표현 → 피날레) 동안 내 고양이와 라이벌 3마리의 점수가 쌓이고,
//    라운드마다 누적 점수 게이지가 올라가며 실시간 순위가 바뀐다.
//  · 최종 순위: 1등 금상(+120엽전·명성) / 2등 은상(+70) / 3등 동상(+35) / 4등 참가상(+15)
//  · 모든 라이벌은 수채화 스프라이트(assets/sprites/{sprite}_{pose}.webp)만 사용한다.

export const HARVEST_SEASON_ORDER_V41 = Object.freeze(['spring', 'summer', 'autumn', 'winter']);
export const HARVEST_ROUNDS_V41 = Object.freeze([
  Object.freeze({ index: 1, name: '예선 무대', factor: 0.9 }),
  Object.freeze({ index: 2, name: '표현 무대', factor: 1.0 }),
  Object.freeze({ index: 3, name: '피날레 무대', factor: 1.1 }),
]);

export const HARVEST_EVENTS_V41 = Object.freeze([
  Object.freeze({
    id: 'charm',
    icon: '🌸',
    name: '꽃단장 애교 대회',
    shortName: '애교 대회',
    tagline: '순응 + 유대 + 액세서리 착용 보너스',
    desc: '단정한 인사와 사랑스러운 애교, 그리고 꾸민 액세서리까지! 심사위원의 마음을 녹이는 종목.',
    stats: Object.freeze([['obedience', 0.55], ['bond', 0.45]]),
    accessoryBonusPer: 8,
    accessoryBonusMax: 32,
    roundEmojis: Object.freeze(['🎀', '💖', '🌸']),
    judgeLines: Object.freeze(['고개를 살짝 숙여 인사하는 자세가 참 곱습니다.', '눈을 반짝이며 애교를 부리는 모습이 사랑스럽네요!', '꾸민 모습까지 완벽해요 — 오늘의 꽃단장은 당신이에요!']),
  }),
  Object.freeze({
    id: 'martial',
    icon: '🐾',
    name: '영역 사냥 무술제',
    shortName: '무술제',
    tagline: '야생 + 체력',
    desc: '빠른 발놀림과 단단한 체력으로 영역을 지켜 내는 힘의 종목.',
    stats: Object.freeze([['wild', 0.6], ['stamina', 0.4]]),
    accessoryBonusPer: 0,
    accessoryBonusMax: 0,
    roundEmojis: Object.freeze(['💨', '⚔️', '🏆']),
    judgeLines: Object.freeze(['발디딤이 야무지고 시선이 흔들리지 않습니다!', '번개 같은 몸놀림 — 영역 다툼에서 한 수 위!', '체력까지 버텨 내는 모습이야말로 진정한 무사입니다!']),
  }),
  Object.freeze({
    id: 'quiz',
    icon: '🧭',
    name: '골목 탐험 퀴즈',
    shortName: '탐험 퀴즈',
    tagline: '호기심 + 기분',
    desc: '골목 구석구석의 비밀을 얼마나 잘 아는지 겨루는 지혜와 기분의 종목.',
    stats: Object.freeze([['curiosity', 0.6], ['mood', 0.4]]),
    accessoryBonusPer: 0,
    accessoryBonusMax: 0,
    roundEmojis: Object.freeze(['🧩', '🗺️', '💡']),
    judgeLines: Object.freeze(['골목의 작은 표지까지 기억하고 있군요!', '길을 잃지 않고 척척 답을 찾습니다!', '호기심과 맑은 기분 — 골목 탐험가의 자질이 충분해요!']),
  }),
  Object.freeze({
    id: 'king',
    icon: '👑',
    name: '종합 길냥이 왕',
    shortName: '길냥이 왕',
    tagline: '전 스탯 균형',
    desc: '순응·야생·호기심·유대·체력·기분 여섯 가지를 고루 갖춘 진짜 왕을 가리는 최고 권위 종목.',
    stats: Object.freeze([['obedience', 0.17], ['wild', 0.17], ['curiosity', 0.17], ['bond', 0.17], ['stamina', 0.16], ['mood', 0.16]]),
    accessoryBonusPer: 4,
    accessoryBonusMax: 16,
    balancedBonusFactor: 0.3,
    roundEmojis: Object.freeze(['🎺', '👑', '🎆']),
    judgeLines: Object.freeze(['어느 하나 빠짐없이 단단한 기본기가 보입니다!', '다재다능 — 어떤 무대에서도 빛이 나는군요!', '전 스탯의 균형이 완벽합니다. 길냥이 왕은 바로 이 고양이!']),
  }),
]);

export const HARVEST_SEASONS_V41 = Object.freeze({
  spring: Object.freeze({
    id: 'spring',
    label: '봄',
    icon: '🌸',
    title: '봄 수확제 · 벚꽃 품평회',
    intro: '벚꽃 잎이 흩날리는 골목 광장에 동네 고양이들이 모였습니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'spr_r1', name: '꽃님', sprite: 'calico', pose: 'happy', power: 50, line: '봄바람처럼 가볍게 이겨 볼까?' }),
      Object.freeze({ id: 'spr_r2', name: '개나리', sprite: 'cheese', pose: 'jump', power: 44, line: '노란 꽃처럼 활짝 웃어 줄게!' }),
      Object.freeze({ id: 'spr_r3', name: '진달래', sprite: 'white', pose: 'happy', power: 39, line: '차분하게 실력을 보여 줄게요.' }),
    ]),
  }),
  summer: Object.freeze({
    id: 'summer',
    label: '여름',
    icon: '🌊',
    title: '여름 수확제 · 불꽃 품평회',
    intro: '바닷바람이 부는 여름 밤, 불꽃 아래에서 품평회가 열립니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'sum_r1', name: '태풍', sprite: 'tabby', pose: 'hunt', power: 61, line: '이 더위를 버텨 낼 수 있겠어?' }),
      Object.freeze({ id: 'sum_r2', name: '파도', sprite: 'tuxedo', pose: 'jump', power: 53, line: '파도처럼 밀려오는 기세를 보여 주지!' }),
      Object.freeze({ id: 'sum_r3', name: '해바라기', sprite: 'cheese', pose: 'happy', power: 47, line: '햇살처럼 환하게 웃어 볼게!' }),
    ]),
  }),
  autumn: Object.freeze({
    id: 'autumn',
    label: '가을',
    icon: '🍁',
    title: '가을 수확제 · 달맞이 품평회',
    intro: '한옥 기와 위로 보름달이 떠오르고, 낙엽이 품평회 무대를 물들입니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'aut_r1', name: '단풍 신사', sprite: 'tuxedo', pose: 'angry', power: 71, line: '가을은 예절과 실력의 계절이지.' }),
      Object.freeze({ id: 'aut_r2', name: '갈대', sprite: 'brown', pose: 'hunt', power: 63, line: '바람을 가르는 발놀림을 보여 주마!' }),
      Object.freeze({ id: 'aut_r3', name: '밤송이', sprite: 'black', pose: 'happy', power: 56, line: '조용히 실력으로 증명하지.' }),
    ]),
  }),
  winter: Object.freeze({
    id: 'winter',
    label: '겨울',
    icon: '❄️',
    title: '겨울 수확제 · 첫눈 품평회',
    intro: '첫눈이 소복이 쌓인 광장에서 한 해의 마지막 품평회가 열립니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'win_r1', name: '백설 대장', sprite: 'white', pose: 'angry', power: 81, line: '눈보라도 이겨 낸 실력을 보여 주마!' }),
      Object.freeze({ id: 'win_r2', name: '눈꽃', sprite: 'calico', pose: 'sleepy', power: 72, line: '포근한 실력으로 승부할게요.' }),
      Object.freeze({ id: 'win_r3', name: '동글', sprite: 'brown', pose: 'happy', power: 63, line: '겨울엔 역시 든든한 체력이지!' }),
    ]),
  }),
});

export const HARVEST_REWARDS_V41 = Object.freeze([
  Object.freeze({ rank: 1, medal: '금상', medalIcon: '🥇', tier: 'gold', coins: 120, fame: 30 }),
  Object.freeze({ rank: 2, medal: '은상', medalIcon: '🥈', tier: 'silver', coins: 70, fame: 18 }),
  Object.freeze({ rank: 3, medal: '동상', medalIcon: '🥉', tier: 'bronze', coins: 35, fame: 10 }),
  Object.freeze({ rank: 4, medal: '참가상', medalIcon: '🎗️', tier: 'participant', coins: 15, fame: 4 }),
]);

function clamp(n, a = 0, b = 100) {
  return Math.max(a, Math.min(b, Number(n) || 0));
}

/** 능력치 → 0~100 점수 (성장 능력치 4종은 500 스케일, 체력·기분은 100 스케일) */
export function normalizeHarvestStat(key, state = {}) {
  const st = state.stats || {};
  if (['obedience', 'wild', 'curiosity', 'bond'].includes(key)) return clamp((Number(st[key]) || 0) / 5, 0, 100);
  if (key === 'stamina') return clamp(Number(st.stamina) || 0, 0, 100);
  if (key === 'mood') return clamp(Number(state.mood) || 0, 0, 100);
  return 0;
}

export function getHarvestEvent(eventId) {
  return HARVEST_EVENTS_V41.find((e) => e.id === eventId) || null;
}

/** 계절 id 별칭 — 엔진은 autumn, 알밤2호 모듈은 fall 를 쓰므로 둘 다 받는다 */
const HARVEST_SEASON_ALIAS_V41 = Object.freeze({ spring: 'spring', summer: 'summer', autumn: 'autumn', fall: 'autumn', winter: 'winter', '봄': 'spring', '여름': 'summer', '가을': 'autumn', '겨울': 'winter' });

export function getHarvestSeason(seasonId) {
  const raw = String(seasonId || '').trim();
  const key = HARVEST_SEASON_ALIAS_V41[raw] || HARVEST_SEASON_ALIAS_V41[raw.toLowerCase()] || 'spring';
  return HARVEST_SEASONS_V41[key] || HARVEST_SEASONS_V41.spring;
}

/**
 * 내 고양이의 종목별 기본 점수(0~100+) — 종목 가중 스탯 + 액세서리 착용 보너스(+균형 보너스)
 */
export function computeHarvestPower(eventOrId, state = {}) {
  const event = typeof eventOrId === 'string' ? getHarvestEvent(eventOrId) : eventOrId;
  if (!event) return { base: 0, accessoryBonus: 0, balanceBonus: 0, total: 0, equippedCount: 0 };
  const statScore = event.stats.reduce((sum, [key, w]) => sum + w * normalizeHarvestStat(key, state), 0);
  const equipped = Array.isArray(state.equippedAccessories) ? state.equippedAccessories.filter(Boolean) : [];
  const accessoryBonus = event.accessoryBonusPer ? Math.min(event.accessoryBonusMax || 0, equipped.length * event.accessoryBonusPer) : 0;
  let balanceBonus = 0;
  if (event.balancedBonusFactor) {
    const vals = event.stats.map(([key]) => normalizeHarvestStat(key, state));
    const minVal = vals.length ? Math.min(...vals) : 0;
    balanceBonus = Math.round(minVal * event.balancedBonusFactor);
  }
  const total = Math.round((statScore + accessoryBonus + balanceBonus) * 10) / 10;
  return { base: Math.round(statScore * 10) / 10, accessoryBonus, balanceBonus, total, equippedCount: equipped.length };
}

/** 결정적 난수 (같은 주차·계절·종목이면 같은 대결 결과) */
export function harvestSeed(...parts) {
  let h = 2166136261 >>> 0;
  const str = parts.join('|');
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 수확제 대결 시뮬레이션(순수) — 3라운드 누적 점수·순위·보상 계산
 * @returns {{event,season,rounds,entries,ranking,playerRank,reward,power,week}}
 */
export function simulateHarvestContest({ eventId = 'charm', seasonId = 'spring', state = {}, week = 1, rng = null } = {}) {
  const event = getHarvestEvent(eventId) || HARVEST_EVENTS_V41[0];
  const season = getHarvestSeason(seasonId);
  const power = computeHarvestPower(event, state);
  const rand = typeof rng === 'function' ? rng : mulberry32(harvestSeed(season.id, event.id, week, Math.round(power.total * 10)));

  const entries = [
    {
      id: 'player',
      name: state.catName || '내 고양이',
      sprite: null,
      pose: 'happy',
      isPlayer: true,
      strength: power.total,
      rounds: [],
      total: 0,
    },
    ...season.rivals.map((r) => ({
      id: r.id,
      name: r.name,
      sprite: r.sprite,
      pose: r.pose,
      isPlayer: false,
      line: r.line,
      strength: r.power,
      rounds: [],
      total: 0,
    })),
  ];

  const rounds = HARVEST_ROUNDS_V41.map((round) => {
    const roundData = { index: round.index, name: round.name, factor: round.factor, emoji: event.roundEmojis[round.index - 1], scores: {} };
    for (const entry of entries) {
      // 라운드마다 ±6% 편차 — 누적 총점으로 최종 순위를 가린다
      const jitter = 0.94 + rand() * 0.12;
      const score = Math.max(1, Math.round(entry.strength * round.factor * jitter));
      entry.rounds.push(score);
      entry.total += score;
      roundData.scores[entry.id] = score;
    }
    return roundData;
  });

  // 순위 정렬(총점 내림차순 · 동점이면 내 고양이 우선)
  const ranking = entries
    .slice()
    .sort((a, b) => b.total - a.total || (a.isPlayer ? -1 : 1))
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  const playerRank = (ranking.find((e) => e.isPlayer) || ranking[0]).rank;
  const reward = HARVEST_REWARDS_V41.find((r) => r.rank === playerRank) || HARVEST_REWARDS_V41[HARVEST_REWARDS_V41.length - 1];

  return { event, season, power, week, rounds, entries: ranking, ranking, playerRank, reward };
}

export default HARVEST_EVENTS_V41;
