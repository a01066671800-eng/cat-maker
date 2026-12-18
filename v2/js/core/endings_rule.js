// 52주차 엔딩 12종 판정 — v12 endingRules 의 취지를 v2 5스탯·생활 게이지에 맞춰 옮겼다.
//
// 4차 밸런스 조정 (2026-12-18)
//  · 인연 엔딩: 수의사 > 생선가게 > 편의점 고정 우선순위를 없애고, 조건을 만족한 NPC 중
//    '인연이 가장 깊은 사람'을 고른다. 다른 인연과 4 이상 차이가 나야 인연 엔딩(집중)으로 본다.
//  · normal(동네 명물) 도달 조건을 실제로 열어 둔다 — 어떤 서명(signature)도 두드러지지 않은 해.
//  · happy(따뜻한 아지트)는 '아지트 중심으로 잘 돌본 해'로 조건을 명확히 한다.
//  · bad 3종은 '가장 먼저 무너진 게이지'로 갈린다(굶주림/질병/한파).
import { ENDINGS } from '../data/endings_data.js';
import { memoryRate } from './album_rules.js';

/** 판정 순서(문서·QA용). 실제 판정은 아래 judgeEnding 의 단계 순서를 따른다. */
export const ENDING_PRIORITY = [
  'bad_hunger',
  'bad_sick',
  'bad_cold',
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
  happy: '건강·기분·유대를 잘 돌보고, 동네보다 아지트에서 지내는 시간이 많은 해',
  normal: '무사히 52주를 보냈다 — 어떤 인연·성향도 유난히 두드러지지 않은 해',
  wild: '야생 성향이 330 이상이면',
  hidden: '추억 앨범(엔딩 컷 제외)을 76% 이상 모으면',
  npc_fish: '생선가게 할머니와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_conv: '편의점 민지와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  npc_vet: '동물병원 수의사와 인연 17 이상, 다른 인연보다 확실히 가까우면',
  hidden_dad: '아빠냥이의 흔적을 끝까지 따라가고(공터 인연 중심) 야성 275·호기심 275 이상이면',
  boss_street: '지붕 노장과 골목 대장의 인정을 받고(지붕 인연 16 이상) 야생 100 이상이면',
};

/**
 * @param {object} state
 * @returns {{id:string,title:string,line:string,hint:string,kind:string,reason:string}}
 */
export function judgeEnding(state) {
  const s = state.stats;
  const n = state.needs;
  const flags = state.storyFlags || {};
  const npc = state.npcBond || {};
  const bad = state.badWeeks || {};

  const pick = (id, reason) => ({
    id,
    title: ENDINGS[id].title,
    line: ENDINGS[id].line,
    hint: HINT_OVERRIDE[id] || ENDINGS[id].hint,
    kind: ENDINGS[id].kind,
    reason,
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

  /* 2) 히든 — 아빠냥이의 비밀 (공터에서 흔적을 좇은 해) */
  if (flags.FATHER_LEGACY_INHERITED && s.wild >= 275 && s.curiosity >= 275 && placeFocus(state, 'lot').focused) {
    return pick('hidden_dad', '아빠냥이의 흔적을 끝까지 따라가 전설의 혈통을 이었다');
  }

  /* 3) 최강 길대장 (지붕을 주 무대로 삼은 해) */
  if (flags.ROOF_PATROL_ALLY && flags.ALLEY_SUCCESSOR_BOND && (npc.roof || 0) >= 16 && (s.wild >= 100 || (npc.roof || 0) >= 18) && placeFocus(state, 'roof').focused) {
    return pick('boss_street', '골목 대장과 지붕 노장의 인정을 모두 받았다');
  }

  /* 4) 인연 엔딩 — 조건을 만족한 NPC 중 '가장 깊은 인연' (고정 순서 없음) */
  const npcRanked = NPC_CHOICES.map((q) => ({ ...q, bond: npc[q.key] || 0, focus: placeFocus(state, q.key) }))
    .filter((q) => q.bond >= NPC_BOND_MIN && flags[q.flag] && q.focus.focused)
    .sort((a, b) => b.focus.mine - a.focus.mine || b.bond - a.bond || a.id.localeCompare(b.id));
  if (npcRanked.length) {
    const top = npcRanked[0];
    return pick(top.id, `${top.label}와의 인연이 ${top.bond}/20, 그곳을 ${top.focus.mine}번 찾았다`);
  }

  /* 5) 추억 수집가 */
  if (memoryRate(state) >= 0.76) return pick('hidden', '추억 앨범을 76% 이상 모으고 사계절을 함께 보냈다');

  /* 6) 골목의 왕 */
  if (s.wild >= 330) return pick('wild', '야생 성향이 330을 넘었다');

  /* 7) 따뜻한 아지트 — 아지트에서 잘 돌본 해 */
  if (n.health >= 55 && state.mood >= 55 && s.bond >= 300 && (state.outingCount || 0) <= 70) {
    return pick('happy', '건강과 기분을 잘 돌보고 유대감이 깊었다');
  }

  /* 8) 동네 명물 — 무난하게 52주 */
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
