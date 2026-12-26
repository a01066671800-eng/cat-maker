// 52주차 엔딩 25종 판정 — v12 endingRules 의 취지를 v2 5스탯·생활 게이지에 맞춰 옮겼다.
//
// 4차 밸런스 조정 (2026-12-18)
//  · 인연 엔딩: 조건을 만족한 NPC 중 '인연이 가장 깊은 사람'을 고른다.
//  · normal(동네 명물) 도달 조건을 실제로 열어 둔다 — 어떤 서명(signature)도 두드러지지 않은 해.
//  · happy(따뜻한 이불)는 '아지트 중심으로 잘 돌본 해'로 조건을 명확히 한다.
//  · bad 3종은 '가장 먼저 무너진 게이지'로 갈린다(굶주림/질병/한파).
//
// v2.3 P0-1 (2026-12-19)
//  · 민지의 집 초대를 수락(ENDING_BONUS_MINJI_HOME)하고 순응·유대가 높으면 52주차 판정에서
//    최우선으로 '따뜻한 이불'(happy) 엔딩으로 간다. 거절(MINJI_LIFELONG_FRIEND)하거나
//    유대·순응이 낮으면 이 규칙을 건너뛰고 다음 우선순위 엔딩으로 넘어간다.
//  · 엔딩 화면에 "왜 이 엔딩이 나왔는지" 핵심 조건 2~3개를 reasons 배열로 돌려준다.
//
// v4.3.1 (2026-12-23) — 엔딩 13종 → 25종 확장 (신규 12종)
//  · 타이틀전 우승 3종(title_grandslam · title_charm_star · title_martial_champ)
//  · 플레이 스타일·스탯 조합 6종(legend_hunter · alley_detective · sleep_monarch · rich_azit_butler · allround_balance · free_wanderer)
//  · 재미·히든 3종(happy_chubby · miser_safe_cat · cafe_mascot)
//  · 판정 순서: bad 3종 → title_grandslam → happy(민지 초대) → hidden_dad → boss_street → npc_* →
//    title_charm_star / title_martial_champ → 스타일 6종 → cafe_mascot → happy_chubby / miser_safe_cat →
//    sleep_monarch(v4.3.2: 목표형 6종 뒤로 이동) → hidden(추억 수집가) → wild → happy(따뜻한 이불) → normal
//    (기존 핵심 엔딩의 우선순위를 그대로 보존하고, 신규 엔딩은 그 사이에만 끼워 넣는다)
//  · 신규 카운터(huntSCount · snackUsedCount · flowerMealUsedCount · restCount · areaBossClears)는
//    구 세이브에 없어도 0으로 안전하게 읽는다.
import { ENDINGS } from '../data/endings_data.js';
import { memoryRate } from './album_rules.js';
import { AZIT_UPGRADE_CHAINS_V43 } from '../data/azit_upgrade_chains_v43.js';

/** 판정 순서(문서·QA용). 실제 판정은 아래 judgeEnding 의 단계 순서를 따른다. */
export const ENDING_PRIORITY = [
  'bad_hunger',
  'bad_sick',
  'bad_cold',
  'title_grandslam', // v4.3.1 — 히든 최우선급
  'happy', // v2.3 — 민지 초대 수락 시 최우선
  'hidden_dad',
  'boss_street',
  'npc_fish',
  'npc_conv',
  'npc_vet',
  'title_charm_star', // v4.3.1 — 타이틀전 종목별 금상
  'title_martial_champ',
  'legend_hunter', // v4.3.1 — 플레이 스타일·스탯 조합 6종
  'alley_detective',
  'rich_azit_butler',
  'allround_balance',
  'free_wanderer',
  'cafe_mascot', // v4.3.1 — 재미·히든 3종
  'happy_chubby',
  'miser_safe_cat',
  'sleep_monarch', // v4.3.2 — 우선순위를 목표형 6종 뒤(기존 hidden 직전)로 내려 독식 해제
  'hidden',
  'wild',
  'happy',
  'normal',
];

/** 민지 집 초대 수락에 필요한 순응·유대 최소값 (상한 500) */
export const MINJI_HOME_MIN = { bond: 250, obedience: 200 };

/** v4.3.1 — 신규 엔딩 12종 판정 기준값 (문서·QA 단일 출처) */
export const ENDING_RULES_V431 = Object.freeze({
  titleStat: 260, // title_charm_star(순응) · title_martial_champ(야생)
  hunterHuntS: 2,
  hunterWild: 240,
  detectiveCuriosity: 300,
  detectiveDistrict: 4,
  sleepCount: 4,
  sleepHealth: 80,
  sleepMood: 80,
  butlerCoins: 150,
  butlerProps: 6,
  balanceStat: 220,
  wanderWild: 240,
  wanderCuriosity: 240,
  wanderBondMin: 150,
  wanderBondMax: 300,
  chubbySnacks: 5,
  chubbyFull: 90,
  chubbyStamina: 85,
  chubbyHuntSMax: 1,
  miserCoins: 600,
  cafeBond: 350,
  cafeObedience: 250,
  cafeFlowerMeals: 2,
});

/** v4.3.1 — 타이틀전 금상 2개 이상에 포함돼야 하는 최우선 종목 */
const GRANDSLAM_KING_EVENT = 'king';

/** 아지트 Lv.3 신상 3종 shopId (구름 극세사 이불 · 해먹 캣타워 · 샘물 분수) — 체인 데이터가 단일 출처 */
export const AZIT_LV3_PROP_IDS = Object.freeze(
  AZIT_UPGRADE_CHAINS_V43.map((c) => c.tiers[c.tiers.length - 1].shopId).filter(Boolean)
);

/** v2.3 — 민지의 집 초대 수락 플래그 (프로젝트 안 호환 키 포함) */
export function hasMinjiInviteAccepted(flags = {}) {
  return Boolean(flags.ENDING_BONUS_MINJI_HOME || flags.CHAIN_MINJI_CONVENIENCE_ACCEPTED || flags.minjiInviteAccepted);
}

/** v2.3 — 민지의 집 초대 거절 플래그 */
export function hasMinjiInviteDeclined(flags = {}) {
  return Boolean(flags.MINJI_LIFELONG_FRIEND || flags.CHAIN_MINJI_CONVENIENCE_DECLINED || flags.minjiInviteDeclined);
}

/** 인연 엔딩 후보 — 화면 우선순위가 아니라 '인연 수치'로 줄을 세운다 */
const NPC_CHOICES = [
  { id: 'npc_vet', key: 'vet', flag: 'VET_PARTNER', label: '수의사' },
  { id: 'npc_fish', key: 'fish', flag: 'FISH_SHOP_HELPER', label: '생선가게 할머니' },
  { id: 'npc_conv', key: 'conv', flag: 'MINJI_COMFORTED', label: '편의점 민지' },
];

const NPC_BOND_MIN = 17; // 인연 엔딩 최소 인연 (상한 20)

/**
 * '그 사람에게 집중한 해'인지 — 그 장소를 얼마나 자주 찾았는지로 본다.
 * (인연 수치는 상한 20 이라 꾸준히 다니면 모두 20이 되어 차이를 못 가른다)
 */
function placeFocus(state, key) {
  const pv = state.placeVisits || {};
  const mine = pv[key] || 0;
  const second = Math.max(0, ...Object.entries(pv).filter(([k]) => k !== key).map(([, v]) => v || 0));
  return { mine, focused: mine >= 10 && mine >= second * 1.5 };
}

/* ------------------------------------------------ v4.3.1 신규 엔딩 판정 도우미 */

/** 트로피/출전 기록 한 줄이 '금상'인지 */
function isGoldTrophy(t = {}) {
  if (!t || typeof t !== 'object') return false;
  return (
    t.tier === 'gold' ||
    t.bestTier === 'gold' ||
    t.medal === '금상' ||
    t.bestMedal === '금상' ||
    Number(t.rank) === 1 ||
    Number(t.bestRank) === 1
  );
}

/**
 * 타이틀전 금상 집계 — state.trophies 와 state.harvestContests 를 합쳐 계절·종목 단위로 중복 없이 센다.
 * @returns {{total:number, charm:number, martial:number, king:number}}
 */
export function titleGoldSummary(state = {}) {
  const golds = new Map();
  const add = (t) => {
    if (!isGoldTrophy(t)) return;
    const key = `${t.season || t.seasonLabel || ''}|${t.eventId || ''}`;
    if (!golds.has(key)) golds.set(key, t);
  };
  for (const t of state.trophies || []) add(t);
  for (const h of state.harvestContests || []) add(h);
  const byEvent = { charm: 0, martial: 0, king: 0 };
  for (const t of golds.values()) {
    const id = String(t.eventId || '');
    if (byEvent[id] !== undefined) byEvent[id] += 1;
  }
  return { total: golds.size, ...byEvent };
}

/** v4.3.1 — 보유 아지트 유료 소품 id 집합 (ownedProps 우선 · 구 세이브 decor 키도 읽는다) */
export function ownedAzitPropIds(state = {}) {
  const ids = new Set();
  for (const id of state.ownedProps || []) {
    if (typeof id === 'string' && id.startsWith('decor_')) ids.add(id);
  }
  for (const raw of state.decor || []) {
    const id = String(raw);
    if (id.startsWith('decor_')) ids.add(id);
    else if (id === 'cat_tower') ids.add('decor_cat_tower_mini'); // 구 세이브 별칭
  }
  return ids;
}

/** v4.3.1 — 보유 아지트 Lv.3 신상 3종 개수 */
export function azitLv3Count(state = {}) {
  const owned = ownedAzitPropIds(state);
  return AZIT_LV3_PROP_IDS.filter((id) => owned.has(id)).length;
}

/** v4.3.1 — 영역 확장 구역 대장냥 격파 횟수 (구 세이브는 musaExpeditions 기록으로 보정) */
export function areaBossClearCount(state = {}) {
  const tracked = Math.max(0, Number(state.areaBossClears) || 0);
  const logged = (state.musaExpeditions || []).filter((x) => x && x.clearedBoss).length;
  return Math.max(tracked, logged);
}

/** v4.3.1 — 구역 민원(동네 도움 요청) 해결 누적 횟수 */
export function districtRequestTotal(state = {}) {
  const counts = state.districtCompletedCounts || {};
  return Object.values(counts).reduce((n, v) => n + Math.max(0, Number(v) || 0), 0);
}

/** 조건이 바뀐 엔딩의 안내 문구 — 생성된 endings_data.js 는 건드리지 않는다 */
const HINT_OVERRIDE = {
  happy: '민지의 집 초대를 받아들이고 순응·유대감가 높으면 최우선 — 또는 건강·기분·유대감를 잘 돌보고 아지트에서 지내는 시간이 많은 해',
  normal: '무사히 52주를 보냈다 — 어떤 인연·성향도 유난히 두드러지지 않은 해',
  wild: '야생 성향이 330 이상이면',
  hidden: '추억 앨범(엔딩 컷 제외)을 76% 이상 모으면',
  npc_fish: '생선가게 할머니와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_conv: '편의점 민지와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_vet: '동물병원 수의사와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  hidden_dad: '아빠냥이의 흔적을 끝까지 따라가고(공터 인연 중심) 야생 275·호기심 275 이상이면',
  boss_street: '지붕 노장과 골목 대장의 인정을 받고(지붕 인연 16 이상) 야생 100 이상이면',
  // v4.3.1 — 신규 12종
  title_charm_star: '🌸 애교 대회에서 금상(1위)을 받고 순응 260 이상이면',
  title_martial_champ: '🐾 무술제에서 금상(1위)을 받고 야생 260 이상이면',
  title_grandslam: '👑 길냥이 왕 우승을 포함해 타이틀전 금상을 2개 이상 받으면 (히든 최우선)',
  legend_hunter: '사냥놀이 S(대성공) 2회 이상 + 야생 240 이상이면',
  alley_detective: '호기심 300 이상 + 영역 확장 구역 대장냥 격파 1회 이상(또는 구역 민원 4회+)이면',
  sleep_monarch: '담요 꾹꾹이 직접 플레이 성공 4회 이상 + 건강 80 · 기분 80 이상이면 (자동 휴식은 세지 않아요)',
  rich_azit_butler: '아지트 Lv.3 3종(구름 이불·해먹 캣타워·샘물 분수) 모두 보유(또는 소품 6종+) + 엽전 150 이상이면',
  allround_balance: '순응·야생·호기심·유대감 네 스탯이 모두 220 이상이면',
  free_wanderer: '야생 240 이상 + 호기심 240 이상 + 유대감 150~300 사이라면',
  happy_chubby: '특식·간식 5회 이상 + 배부름 90 · 체력 85 이상 (사냥 S 1회 이하)이면',
  miser_safe_cat: '엽전 600 이상 모으고 아지트 유료 소품을 하나도 사지 않았으면',
  cafe_mascot: '유대감 350 이상 + 순응 250 이상 + 꽃향기 젤리·특식 2회 이상이면',
};

const ENDING_TITLE_OVERRIDE = { happy: '따뜻한 이불' };

/** v4.3.1 — 엔딩 도감·엔딩 화면이 함께 쓰는 힌트 문구 (단일 출처) */
export function endingHint(endingId) {
  return HINT_OVERRIDE[endingId] || (ENDINGS[endingId] && ENDINGS[endingId].hint) || '';
}

/**
 * v2.3 — 이 엔딩이 나온 핵심 이유 2~3개 (엔딩 화면 표시용).
 * @param {string} endingId
 * @param {object} state
 * @returns {string[]}
 */
export function getEndingReasons(endingId, state = {}) {
  const s = state.stats || {};
  const n = state.needs || {};
  const flags = state.storyFlags || {};
  const npc = state.npcBond || {};
  const bond = Math.round(s.bond || 0);
  const obedience = Math.round(s.obedience || 0);
  const wild = Math.round(s.wild || 0);
  const curiosity = Math.round(s.curiosity || 0);
  const stamina = Math.round(s.stamina || 0);
  const health = Math.round(n.health || 0);
  const full = Math.round(n.full || 0);
  const mood = Math.round(state.mood || 0);

  switch (endingId) {
    case 'happy': {
      if (hasMinjiInviteAccepted(flags) && !hasMinjiInviteDeclined(flags)) {
        return ['민지의 집 초대 수락', `유대감 ${bond}/500`, `순응 ${obedience}/500`];
      }
      return [`유대감 ${bond}/500`, `건강 ${health}/100 · 기분 ${mood}/100`, `동네 외출 ${state.outingCount || 0}회 (아지트 중심)`];
    }
    case 'normal':
      return ['52주 완주', `유대감 ${bond}/500 · 야생 ${wild}/500`, `동네 외출 ${state.outingCount || 0}회`];
    case 'wild':
      return [`야생 ${wild}/500`, '야생 성향 330 이상', `호기심 ${curiosity}/500`];
    case 'hidden': {
      const rate = Math.round(memoryRate(state) * 100);
      return [`추억 앨범 ${rate}% 수집`, '엔딩 컷 제외 앨범 76% 이상', `호기심 ${curiosity}/500`];
    }
    case 'hidden_dad':
      return ['아빠냥이의 흔적 완주 (전설의 혈통)', `야생 ${wild}/500 · 호기심 ${curiosity}/500`, `공터 방문 ${(state.placeVisits || {}).lot || 0}회`];
    case 'boss_street':
      return [`지붕 인연 ${npc.roof || 0}/20`, '골목 대장 · 지붕 노장의 인정', `야생 ${wild}/500`];
    case 'npc_fish':
      return [`생선가게 할머니 인연 ${npc.fish || 0}/20`, `골목길 방문 ${(state.placeVisits || {}).fish || 0}회`, `유대감 ${bond}/500`];
    case 'npc_conv': {
      const declined = hasMinjiInviteDeclined(flags);
      return [`편의점 민지 인연 ${npc.conv || 0}/20`, declined ? '민지의 초대 거절 (골목의 자유 선택)' : `편의점 방문 ${(state.placeVisits || {}).conv || 0}회`, `유대감 ${bond}/500`];
    }
    case 'npc_vet':
      return [`수의사 인연 ${npc.vet || 0}/20`, `뒷산 정자 방문 ${(state.placeVisits || {}).vet || 0}회`, `순응 ${obedience}/500`];
    case 'bad_hunger':
      return [`배부름 ${full}/100`, '배부름 12 이하 2주 연속', `돌봄 없는 주가 이어졌다`];
    case 'bad_sick':
      return [`건강 ${health}/100`, '건강 12 이하 2주 연속', `배부름 ${full}/100`];
    case 'bad_cold':
      return [`체력 ${stamina}/100`, '겨울 체력 18 이하 2주 연속', `건강 ${health}/100`];
    /* --- v4.3.1 신규 12종 --- */
    case 'title_charm_star': {
      const g = titleGoldSummary(state);
      return [`애교 대회 금상 ${g.charm}회`, `순응 ${obedience}/500`, `타이틀전 트로피 ${(state.trophies || []).length}개`];
    }
    case 'title_martial_champ': {
      const g = titleGoldSummary(state);
      return [`무술제 금상 ${g.martial}회`, `야생 ${wild}/500`, `타이틀전 트로피 ${(state.trophies || []).length}개`];
    }
    case 'title_grandslam': {
      const g = titleGoldSummary(state);
      return [`타이틀전 금상 ${g.total}개`, `길냥이 왕 금상 ${g.king}회`, `보유 트로피 ${(state.trophies || []).length}개`];
    }
    case 'legend_hunter':
      return [`사냥놀이 S ${Math.max(0, Number(state.huntSCount) || 0)}회`, `야생 ${wild}/500`, '사냥 S 2회 이상 · 야생 240 이상'];
    case 'alley_detective':
      return [`호기심 ${curiosity}/500`, `구역 대장냥 격파 ${areaBossClearCount(state)}회`, `구역 민원 해결 ${districtRequestTotal(state)}회`];
    case 'sleep_monarch':
      return [`휴식·담요 꾹꾹이 ${Math.max(0, Number(state.restCount) || 0)}회`, `건강 ${health}/100`, `기분 ${mood}/100`];
    case 'rich_azit_butler': {
      const owned = ownedAzitPropIds(state);
      return [`아지트 Lv.3 ${azitLv3Count(state)}/3종`, `아지트 소품 ${owned.size}종`, `엽전 ${Math.round(Number(state.coins) || 0)}개`];
    }
    case 'allround_balance':
      return [`순응 ${obedience} · 야생 ${wild}`, `호기심 ${curiosity} · 유대감 ${bond}`, '네 스탯 모두 220 이상'];
    case 'free_wanderer':
      return [`야생 ${wild}/500 · 호기심 ${curiosity}/500`, `유대감 ${bond}/500 (150~300)`, '바람 따라 떠난 자유로운 해'];
    case 'cafe_mascot':
      return [`유대감 ${bond}/500`, `순응 ${obedience}/500`, `꽃향기 젤리·특식 ${Math.max(0, Number(state.flowerMealUsedCount) || 0)}회`];
    case 'happy_chubby':
      return [
        `특식·간식 ${Math.max(Number(state.snackUsedCount) || 0, Number(state.snacksEaten) || 0)}회`,
        `배부름 ${full}/100 · 체력 ${stamina}/100`,
        `사냥 S ${Math.max(0, Number(state.huntSCount) || 0)}회 (1회 이하)`,
      ];
    case 'miser_safe_cat':
      return [`엽전 ${Math.round(Number(state.coins) || 0)}/600`, `아지트 유료 소품 ${ownedAzitPropIds(state).size}개`, '한 푼도 새지 않은 살림'];
    default:
      return [`유대감 ${bond}/500`, `순응 ${obedience}/500`];
  }
}

/** v4.2.1 — 엔딩 시점의 최종 수치 스냅샷(단일 출처). 엔딩 카드 숫자와 '왜 이 엔딩이 나왔나요' 문구가 같은 값을 읽는다. */
export function endingStatsSnapshot(state = {}) {
  const s = state.stats || {};
  const n = state.needs || {};
  return {
    bond: Math.round(Number(s.bond) || 0),
    obedience: Math.round(Number(s.obedience) || 0),
    wild: Math.round(Number(s.wild) || 0),
    curiosity: Math.round(Number(s.curiosity) || 0),
    stamina: Math.round(Number(s.stamina) || 0),
    health: Math.round(Number(n.health) || 0),
    full: Math.round(Number(n.full) || 0),
    clean: Math.round(Number(n.clean) || 0),
    mood: Math.round(Number(state.mood) || 0),
    coins: Math.round(Number(state.coins) || 0),
  };
}

/**
 * @param {object} state
 * @returns {{id:string,title:string,line:string,hint:string,kind:string,reason:string,reasons:string[],finalStats:object}}
 */
export function judgeEnding(state) {
  const s = state.stats;
  const n = state.needs;
  const flags = state.storyFlags || {};
  const npc = state.npcBond || {};
  const bad = state.badWeeks || {};

  const pick = (id, reason) => ({
    id,
    title: ENDING_TITLE_OVERRIDE[id] || ENDINGS[id].title,
    line: ENDINGS[id].line,
    hint: HINT_OVERRIDE[id] || ENDINGS[id].hint,
    kind: ENDINGS[id].kind,
    reason,
    reasons: getEndingReasons(id, state),
    finalStats: endingStatsSnapshot(state),
  });

  /* 1) 나쁜 엔딩 — 무너진 게이지가 가장 심한 쪽 하나 */
  const broken = [];
  if (n.full <= 12 && (bad.hunger || 0) >= 2) broken.push({ id: 'bad_hunger', v: n.full, reason: '굶주린 주가 이어졌다' });
  if (n.health <= 12 && (bad.sick || 0) >= 2) broken.push({ id: 'bad_sick', v: n.health, reason: '건강이 바닥난 채로 두 주를 보냈다' });
  if (s.stamina <= 18 && (bad.cold || 0) >= 2) broken.push({ id: 'bad_cold', v: s.stamina, reason: '겨울에 무리해서 체력이 바닥났다' });
  if (broken.length) {
    broken.sort((a, b) => a.v - b.v);
    return pick(broken[0].id, broken[0].reason);
  }

  /* v4.3.1 — 타이틀전 그랜드슬램 (길냥이 왕 금상 포함 금상 2개 이상 · 히든 최우선급) */
  const golds = titleGoldSummary(state);
  if (golds.total >= 2 && golds[GRANDSLAM_KING_EVENT] >= 1) {
    return pick('title_grandslam', `길냥이 왕 금상을 포함해 타이틀전 금상을 ${golds.total}개나 거머쥐었다`);
  }

  /* 2) v2.3 — 민지의 집 초대 수락 → '따뜻한 이불' 최우선 (거절/낮은 유대·순응이면 통과) */
  if (
    hasMinjiInviteAccepted(flags) &&
    !hasMinjiInviteDeclined(flags) &&
    s.bond >= MINJI_HOME_MIN.bond &&
    s.obedience >= MINJI_HOME_MIN.obedience
  ) {
    return pick('happy', `민지의 집 초대를 받아들였다 — 유대감 ${Math.round(s.bond)}/500 · 순응 ${Math.round(s.obedience)}/500`);
  }

  /* 3) 히든 — 아빠냥이의 비밀 (공터에서 흔적을 좇은 해) */
  if (flags.FATHER_LEGACY_INHERITED && s.wild >= 275 && s.curiosity >= 275 && placeFocus(state, 'lot').focused) {
    return pick('hidden_dad', '아빠냥이의 흔적을 끝까지 따라가 전설의 혈통을 이었다');
  }

  /* 4) 최강 길대장 (지붕을 주 무대로 삼은 해) */
  if (flags.ROOF_PATROL_ALLY && flags.ALLEY_SUCCESSOR_BOND && (npc.roof || 0) >= 16 && (s.wild >= 100 || (npc.roof || 0) >= 18) && placeFocus(state, 'roof').focused) {
    return pick('boss_street', '골목 대장과 지붕 노장의 인정을 모두 받았다');
  }

  /* 5) 인연 엔딩 — 조건을 만족한 NPC 중 '가장 깊은 인연' (고정 순서 없음) */
  const npcRanked = NPC_CHOICES.map((q) => ({ ...q, bond: npc[q.key] || 0, focus: placeFocus(state, q.key) }))
    .filter((q) => q.bond >= NPC_BOND_MIN && flags[q.flag] && q.focus.focused)
    .sort((a, b) => b.focus.mine - a.focus.mine || b.bond - a.bond || a.id.localeCompare(b.id));
  if (npcRanked.length) {
    const top = npcRanked[0];
    return pick(top.id, `${top.label}와의 인연이 ${top.bond}/20, 그곳을 ${top.focus.mine}번 찾았다`);
  }

  /* 5-A) v4.3.1 — 타이틀전 종목별 금상 (애교 스타 · 무술 챔피언) */
  const R = ENDING_RULES_V431;
  if (golds.charm >= 1 && s.obedience >= R.titleStat) {
    return pick('title_charm_star', `애교 대회 금상 — 순응 ${Math.round(s.obedience)}/500`);
  }
  if (golds.martial >= 1 && s.wild >= R.titleStat) {
    return pick('title_martial_champ', `무술제 금상 — 야생 ${Math.round(s.wild)}/500`);
  }

  /* 5-B) v4.3.1 — 플레이 스타일·스탯 조합 6종 */
  const huntS = Math.max(0, Number(state.huntSCount) || 0);
  if (huntS >= R.hunterHuntS && s.wild >= R.hunterWild) {
    return pick('legend_hunter', `사냥놀이 S등급 ${huntS}회 — 야생 ${Math.round(s.wild)}/500`);
  }
  const bossClears = areaBossClearCount(state);
  const districtTotal = districtRequestTotal(state);
  if (s.curiosity >= R.detectiveCuriosity && (bossClears >= 1 || districtTotal >= R.detectiveDistrict)) {
    return pick('alley_detective', `호기심 ${Math.round(s.curiosity)}/500 — 구역 대장냥 격파 ${bossClears}회 · 구역 민원 ${districtTotal}회`);
  }
  const ownedProps = ownedAzitPropIds(state);
  const lv3Count = azitLv3Count(state);
  if ((lv3Count >= AZIT_LV3_PROP_IDS.length || ownedProps.size >= R.butlerProps) && state.coins >= R.butlerCoins) {
    return pick('rich_azit_butler', `아지트 Lv.3 ${lv3Count}/3종 · 소품 ${ownedProps.size}종 — 엽전 ${Math.round(state.coins)}개`);
  }
  if (s.obedience >= R.balanceStat && s.wild >= R.balanceStat && s.curiosity >= R.balanceStat && s.bond >= R.balanceStat) {
    return pick('allround_balance', '순응·야생·호기심·유대감 네 스탯이 모두 220 이상으로 균형을 이뤘다');
  }
  if (
    s.wild >= R.wanderWild &&
    s.curiosity >= R.wanderCuriosity &&
    s.bond >= R.wanderBondMin &&
    s.bond <= R.wanderBondMax
  ) {
    return pick('free_wanderer', `야생 ${Math.round(s.wild)} · 호기심 ${Math.round(s.curiosity)} — 유대감 ${Math.round(s.bond)}/500의 자유로운 떠돌이`);
  }
  const flowerMeals = Math.max(0, Number(state.flowerMealUsedCount) || 0);
  if (s.bond >= R.cafeBond && s.obedience >= R.cafeObedience && flowerMeals >= R.cafeFlowerMeals) {
    return pick('cafe_mascot', `유대감 ${Math.round(s.bond)}/500 · 순응 ${Math.round(s.obedience)}/500 — 꽃향기 젤리·특식 ${flowerMeals}회`);
  }

  /* 5-C) v4.3.1 — 재미·히든 3종 */
  const snackCount = Math.max(Math.max(0, Number(state.snackUsedCount) || 0), Math.max(0, Number(state.snacksEaten) || 0));
  if (snackCount >= R.chubbySnacks && n.full >= R.chubbyFull && s.stamina >= R.chubbyStamina && huntS <= R.chubbyHuntSMax) {
    return pick('happy_chubby', `특식·간식 ${snackCount}회 — 배부름 ${Math.round(n.full)} · 체력 ${Math.round(s.stamina)}`);
  }
  if (state.coins >= R.miserCoins && ownedProps.size === 0) {
    return pick('miser_safe_cat', `엽전 ${Math.round(state.coins)}개를 모으고 아지트 유료 소품 0개 — 알뜰한 살림`);
  }
  // v4.3.2 (C-1) — 수면의 제왕: 우선순위를 다른 목표형 엔딩 6종 뒤로 내리고,
  //  restCount 는 수동 담요 꾹꾹이(휴식 미니게임) 성공만 센다(기본 편성 자동 휴식으로 덮지 않는다).
  const restCount = Math.max(0, Number(state.restCount) || 0);
  if (restCount >= R.sleepCount && n.health >= R.sleepHealth && state.mood >= R.sleepMood) {
    return pick('sleep_monarch', `휴식·담요 꾹꾹이 ${restCount}회 — 건강 ${Math.round(n.health)} · 기분 ${Math.round(state.mood)}`);
  }

  /* 6) 추억 수집가 */
  if (memoryRate(state) >= 0.76) return pick('hidden', '추억 앨범을 76% 이상 모으고 사계절을 함께 보냈다');

  /* 7) 골목의 왕 */
  if (s.wild >= 330) return pick('wild', '야생 성향이 330을 넘었다');

  /* 8) 따뜻한 이불 — 아지트에서 잘 돌본 해 */
  if (n.health >= 55 && state.mood >= 55 && s.bond >= 300 && (state.outingCount || 0) <= 70) {
    return pick('happy', '건강과 기분을 잘 돌보고 유대감이 깊었다');
  }

  /* 9) 동네 명물 — 무난하게 52주 */
  return pick('normal', '무사히 52주를 함께 보냈다');
}

/** 엔딩 판정에 필요한 나쁜 주 누적 갱신 (주간 정산에서 호출) */
export function updateBadWeeks(state, seasonId) {
  const n = state.needs;
  state.badWeeks = state.badWeeks || { hunger: 0, sick: 0, cold: 0 };
  state.badWeeks.hunger = n.full <= 20 ? (state.badWeeks.hunger || 0) + 1 : 0;
  state.badWeeks.sick = n.health <= 20 ? (state.badWeeks.sick || 0) + 1 : 0;
  // 겨울엔 체력이 28 아래로 떨어진 주가 이어지면 한파 위험
  state.badWeeks.cold = seasonId === 'winter' && state.stats.stamina <= 28 ? (state.badWeeks.cold || 0) + 1 : 0;
}
