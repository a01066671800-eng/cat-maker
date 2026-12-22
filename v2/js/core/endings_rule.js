// 52주차 엔딩 12종 판정 — v12 endingRules 의 취지를 v2 5스탯·생활 게이지에 맞춰 옮겼다.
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
import { ENDINGS } from '../data/endings_data.js';
import { memoryRate } from './album_rules.js';

/** 판정 순서(문서·QA용). 실제 판정은 아래 judgeEnding 의 단계 순서를 따른다. */
export const ENDING_PRIORITY = [
  'bad_hunger',
  'bad_sick',
  'bad_cold',
  'happy', // v2.3 — 민지 초대 수락 시 최우선
  'hidden_dad',
  'boss_street',
  'npc_fish',
  'npc_conv',
  'npc_vet',
  'hidden',
  'wild',
  'happy',
  'normal',
];

/** 민지 집 초대 수락에 필요한 순응·유대 최소값 (상한 500) */
export const MINJI_HOME_MIN = { bond: 250, obedience: 200 };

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

/** 조건이 바뀐 엔딩의 안내 문구 — 생성된 endings_data.js 는 건드리지 않는다 */
const HINT_OVERRIDE = {
  happy: '민지의 집 초대를 받아들이고 순응·유대가 높으면 최우선 — 또는 건강·기분·유대를 잘 돌보고 아지트에서 지내는 시간이 많은 해',
  normal: '무사히 52주를 보냈다 — 어떤 인연·성향도 유난히 두드러지지 않은 해',
  wild: '야생 성향이 330 이상이면',
  hidden: '추억 앨범(엔딩 컷 제외)을 76% 이상 모으면',
  npc_fish: '생선가게 할머니와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_conv: '편의점 민지와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_vet: '동물병원 수의사와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  hidden_dad: '아빠냥이의 흔적을 끝까지 따라가고(공터 인연 중심) 야성 275·호기심 275 이상이면',
  boss_street: '지붕 노장과 골목 대장의 인정을 받고(지붕 인연 16 이상) 야생 100 이상이면',
};

const ENDING_TITLE_OVERRIDE = { happy: '따뜻한 이불' };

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
