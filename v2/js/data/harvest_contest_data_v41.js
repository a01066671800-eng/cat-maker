// harvest_contest_data_v41.js — v4.1.1 길냥이 타이틀전 (계절 1회 · 3종목) · 계절별 라이벌 3마리 · 점수/순위/보상 순수 로직
//   (파일명·export 이름은 하위호환을 위해 유지)
//
//  · 3종목 (v4.2.4: 고양이 액세서리 제거 → 착용 보너스 없이 스탯으로만 평가):
//      ① 🌸 애교 대회   — 순응 + 유대
//      ② 🐾 무술제      — 야생 + 체력
//      ③ 👑 길냥이 왕   — 6스탯 균형(여섯 능력치 평균 + 최저 능력치 균형 보너스)
//  · 개최: 계절 축제 주간(11주 봄 · 23주 여름 · 35주 가을 · 47주 겨울)에만 열린다 (1~4주 아기 시절 제외).
//    한 계절당 1회 · 1종목만 출전할 수 있고, 출전 기록은 state.titleMatchSeasons[season] 에 남긴다.
//  · 3라운드(예선 → 표현 → 피날레) 동안 내 고양이와 라이벌 3마리의 점수가 쌓이고,
//    라운드마다 누적 점수 게이지가 올라가며 실시간 순위가 바뀐다.
//  · 최종 순위: 1등 금상(+120엽전·명성) / 2등 은상(+70) / 3등 동상(+35) / 4등 참가상(+15)
//  · 모든 라이벌은 수채화 스프라이트(assets/sprites/{sprite}_{pose}.webp)만 사용한다.
//  · v4.3 — 대회 준비 버프 간식(⚡ 매운 캣닢 츄르 · 🌸 꽃향기 젤리) 활성 시 해당 종목 총점 파워 +15%
//  · v4.4 — 라이벌 전력 적정선(v4.3.1 과다 ↔ v4.3.2 과소의 중간): 봄 44/40/36 · 여름 55/51/47 · 가을 64/60/56 · 겨울 72/68/64
import { titleMatchBuffInfo } from '../core/buff_snacks_v43.js';

/** 개최 주차 — 계절 축제 주간(11 봄 · 23 여름 · 35 가을 · 47 겨울) */
export const TITLE_MATCH_WEEKS_V41 = Object.freeze({ spring: 11, summer: 23, autumn: 35, winter: 47 });
export const TITLE_MATCH_WEEK_LIST_V41 = Object.freeze([11, 23, 35, 47]);
export const TITLE_MATCH_MIN_WEEK_V41 = 5; // 1~4주 아기 시절 제외

/** 주차 → 타이틀전이 열리는 계절 id (개최 주차가 아니면 null) */
export function titleMatchSeasonForWeek(week) {
  const w = Number(week) || 0;
  for (const [season, wk] of Object.entries(TITLE_MATCH_WEEKS_V41)) {
    if (wk === w) return season;
  }
  return null;
}

export function isTitleMatchWeek(week) {
  return TITLE_MATCH_WEEK_LIST_V41.includes(Number(week) || 0);
}

/** week(포함) 이후 가장 가까운 개최 주차 — 없으면 null (52주 이후) */
export function nextTitleMatchWeek(week) {
  const w = Math.max(1, Number(week) || 1);
  return TITLE_MATCH_WEEK_LIST_V41.find((x) => x >= w) ?? null;
}

/** state.titleMatchSeasons 에서 해당 계절 출전 기록(없으면 null) */
export function titleMatchEntryOf(state, seasonId) {
  const map = state && state.titleMatchSeasons;
  if (!map || typeof map !== 'object') return null;
  const key = String(seasonId || '').toLowerCase();
  return map[key] || null;
}

/** 다음 타이틀전 안내 — 지금 계절에 이미 출전했으면 그 다음 개최 주차를 알려 준다 */
export function nextTitleMatchInfo(state, week) {
  const w = Math.max(1, Number(week) || 1);
  const seasonNow = w <= 13 ? 'spring' : w <= 26 ? 'summer' : w <= 39 ? 'autumn' : 'winter';
  const enteredNow = titleMatchEntryOf(state, seasonNow);
  const hostNow = TITLE_MATCH_WEEKS_V41[seasonNow];
  let list = TITLE_MATCH_WEEK_LIST_V41.filter((x) => x >= w && !(x === hostNow && w === hostNow && enteredNow));
  if (w === hostNow && !enteredNow) list = [hostNow];
  const nextWeek = list.length ? list[0] : null;
  if (nextWeek == null) return { week: null, season: null, label: '다음 회차에 열려요' };
  const season = titleMatchSeasonForWeek(nextWeek);
  return { week: nextWeek, season, label: `다음 타이틀전: ${nextWeek}주차` };
}

/**
 * 지금 타이틀전에 출전할 수 있는지 — 개최 주차 · 한 계절 1회 · 1~4주 제외
 * @returns {{ok:boolean, reason:string, hostWeek:number, season:string, entry:object|null}}
 */
export function canEnterTitleMatch(state = {}, week = state?.week ?? 1, seasonId = null) {
  const w = Math.max(1, Number(week) || 1);
  const seasonCurrent = w <= 13 ? 'spring' : w <= 26 ? 'summer' : w <= 39 ? 'autumn' : 'winter';
  const season = String(seasonId || seasonCurrent).toLowerCase();
  const hostWeek = TITLE_MATCH_WEEKS_V41[season] || TITLE_MATCH_WEEKS_V41[seasonCurrent];
  const entry = titleMatchEntryOf(state, season);
  if (w < TITLE_MATCH_MIN_WEEK_V41) return { ok: false, reason: 'BABY_WEEK', hostWeek, season, entry };
  if (entry) return { ok: false, reason: 'ALREADY_ENTERED', hostWeek, season, entry };
  if (w !== hostWeek) return { ok: false, reason: 'NOT_HOST_WEEK', hostWeek, season, entry };
  return { ok: true, reason: 'OK', hostWeek, season, entry: null };
}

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
    name: '애교 대회',
    shortName: '애교 대회',
    tagline: '순응 + 유대감',
    desc: '단정한 인사와 사랑스러운 애교! 심사위원의 마음을 녹이는 종목.',
    stats: Object.freeze([['obedience', 0.55], ['bond', 0.45]]),
    roundEmojis: Object.freeze(['🎀', '💖', '🌸']),
    judgeLines: Object.freeze(['고개를 살짝 숙여 인사하는 자세가 참 곱습니다.', '눈을 반짝이며 애교를 부리는 모습이 사랑스럽네요!', '인사부터 마무리까지 빈틈없는 매력이에요 — 오늘의 주인공은 당신이에요!']),
  }),
  Object.freeze({
    id: 'martial',
    icon: '🐾',
    name: '무술제',
    shortName: '무술제',
    tagline: '야생 + 체력',
    desc: '빠른 발놀림과 단단한 체력으로 영역을 지켜 내는 힘의 종목.',
    stats: Object.freeze([['wild', 0.6], ['stamina', 0.4]]),
    roundEmojis: Object.freeze(['💨', '⚔️', '🏆']),
    judgeLines: Object.freeze(['발디딤이 야무지고 시선이 흔들리지 않습니다!', '번개 같은 몸놀림 — 영역 다툼에서 한 수 위!', '체력까지 버텨 내는 모습이야말로 진정한 무사입니다!']),
  }),
  Object.freeze({
    id: 'king',
    icon: '👑',
    name: '길냥이 왕',
    shortName: '길냥이 왕',
    tagline: '6스탯 균형',
    desc: '순응·야생·호기심·유대감·체력·기분 여섯 가지를 고루 갖춘 진짜 왕을 가리는 최고 권위 종목.',
    stats: Object.freeze([['obedience', 0.17], ['wild', 0.17], ['curiosity', 0.17], ['bond', 0.17], ['stamina', 0.16], ['mood', 0.16]]),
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
    title: '봄 길냥이 타이틀전 · 벚꽃 무대',
    intro: '벚꽃 잎이 흩날리는 골목 광장에 동네 고양이들이 모여 타이틀을 노립니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'spr_r1', name: '꽃님', sprite: 'calico', pose: 'happy', power: 44, line: '봄바람처럼 가볍게 이겨 보겠다는 눈치다.' }),
      Object.freeze({ id: 'spr_r2', name: '개나리', sprite: 'cheese', pose: 'jump', power: 40, line: '노란 꽃처럼 활짝 웃어 주겠다는 모양이다!' }),
      Object.freeze({ id: 'spr_r3', name: '진달래', sprite: 'white', pose: 'happy', power: 36, line: '차분하게 실력을 보여 주겠다는 눈치다.' }),
    ]),
  }),
  summer: Object.freeze({
    id: 'summer',
    label: '여름',
    icon: '🌊',
    title: '여름 길냥이 타이틀전 · 불꽃 무대',
    intro: '바닷바람이 부는 여름 밤, 불꽃 아래에서 타이틀전이 열립니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'sum_r1', name: '태풍', sprite: 'tabby', pose: 'hunt', power: 55, line: '이 더위를 버텨 낼 수 있겠느냐고 묻는 듯하다.' }),
      Object.freeze({ id: 'sum_r2', name: '파도', sprite: 'tuxedo', pose: 'jump', power: 51, line: '파도처럼 밀려오는 기세를 보여 주겠다는 모양이다!' }),
      Object.freeze({ id: 'sum_r3', name: '해바라기', sprite: 'cheese', pose: 'happy', power: 47, line: '햇살처럼 환하게 웃어 보겠다는 눈치다!' }),
    ]),
  }),
  autumn: Object.freeze({
    id: 'autumn',
    label: '가을',
    icon: '🍁',
    title: '가을 길냥이 타이틀전 · 달맞이 무대',
    intro: '한옥 기와 위로 보름달이 떠오르고, 낙엽이 타이틀전 무대를 물들입니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'aut_r1', name: '단풍 신사', sprite: 'tuxedo', pose: 'angry', power: 64, line: '가을은 예절과 실력의 계절이라고 이르는 모양이다.' }),
      Object.freeze({ id: 'aut_r2', name: '갈대', sprite: 'brown', pose: 'hunt', power: 60, line: '바람을 가르는 발놀림을 보여 주겠다는 눈치다!' }),
      Object.freeze({ id: 'aut_r3', name: '밤송이', sprite: 'black', pose: 'happy', power: 56, line: '조용히 실력으로 증명하겠다는 모양이다.' }),
    ]),
  }),
  winter: Object.freeze({
    id: 'winter',
    label: '겨울',
    icon: '❄️',
    title: '겨울 길냥이 타이틀전 · 첫눈 무대',
    intro: '첫눈이 소복이 쌓인 광장에서 한 해의 마지막 타이틀전이 열립니다.',
    rivals: Object.freeze([
      Object.freeze({ id: 'win_r1', name: '백설 대장', sprite: 'white', pose: 'angry', power: 72, line: '눈보라도 이겨 낸 실력을 보여 주겠다는 눈치다!' }),
      Object.freeze({ id: 'win_r2', name: '눈꽃', sprite: 'calico', pose: 'sleepy', power: 68, line: '포근한 실력으로 승부하겠다는 모양이다.' }),
      Object.freeze({ id: 'win_r3', name: '동글', sprite: 'brown', pose: 'happy', power: 64, line: '겨울엔 역시 든든한 체력이라는 눈치다!' }),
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
 * 내 고양이의 종목별 기본 점수(0~100+) — 종목 가중 스탯(+균형 보너스) · v4.2.4: 액세서리 착용 보너스 없음
 *   v4.3: 활성 버프 간식이 이 종목에 적용되면 총점 파워 +15% (예: 80 → 92, 버프 +12)
 *         ⚡ 매운 캣닢 츄르 → 무술제 / 🌸 꽃향기 젤리 → 애교 대회 · 길냥이 왕
 */
export function computeHarvestPower(eventOrId, state = {}) {
  const event = typeof eventOrId === 'string' ? getHarvestEvent(eventOrId) : eventOrId;
  if (!event) return { base: 0, balanceBonus: 0, subtotal: 0, total: 0, buffActive: false, buffPercent: 0, buffBonus: 0, buffChips: [], buffLabel: '', buffDefs: [] };
  const statScore = event.stats.reduce((sum, [key, w]) => sum + w * normalizeHarvestStat(key, state), 0);
  let balanceBonus = 0;
  if (event.balancedBonusFactor) {
    const vals = event.stats.map(([key]) => normalizeHarvestStat(key, state));
    const minVal = vals.length ? Math.min(...vals) : 0;
    balanceBonus = Math.round(minVal * event.balancedBonusFactor);
  }
  const base = Math.round(statScore * 10) / 10;
  const subtotal = Math.round((statScore + balanceBonus) * 10) / 10;
  const buff = titleMatchBuffInfo(state, event.id);
  if (!buff.active) {
    return { base, balanceBonus, subtotal, total: subtotal, buffActive: false, buffPercent: 0, buffBonus: 0, buffChips: [], buffLabel: '', buffDefs: [] };
  }
  const total = Math.round(subtotal * (1 + buff.percent) * 10) / 10;
  const buffBonus = Math.round((total - subtotal) * 10) / 10;
  return {
    base,
    balanceBonus,
    subtotal,
    total,
    buffActive: true,
    buffPercent: Math.round(buff.percent * 100),
    buffBonus,
    buffChips: buff.chips.slice(),
    buffLabel: buff.label,
    buffDefs: buff.defs.slice(),
  };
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
 * 길냥이 타이틀전 대결 시뮬레이션(순수) — 3라운드 누적 점수·순위·보상 계산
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

/** v4.3.2 (C-2) — 계절 라이벌 전력 요약 (타이틀전 선택·확인 화면 표시용): 최고 · 평균 · 전체 목록 */
export function rivalPowerSummary(seasonId, state = null, eventId = null) {
  const season = getHarvestSeason(seasonId);
  const powers = season.rivals.map((r) => Number(r.power) || 0);
  const max = powers.length ? Math.max(...powers) : 0;
  const avg = powers.length ? Math.round((powers.reduce((a, b) => a + b, 0) / powers.length) * 10) / 10 : 0;
  let myPower = null;
  let expectedRank = null;
  if (state && eventId) {
    const ev = getHarvestEvent(eventId);
    if (ev) {
      myPower = computeHarvestPower(ev, state).total;
      expectedRank = 1 + powers.filter((p) => p > myPower + 1e-9).length;
    }
  }
  return { max, avg, count: powers.length, powers, myPower, expectedRank };
}

export default HARVEST_EVENTS_V41;
