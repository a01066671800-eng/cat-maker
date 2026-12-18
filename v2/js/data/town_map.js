// 동네 지도 — 7개 지역(기존 5 + 확장 2)과 35종 탐험 이벤트(기존 25 + 확장 10)를 게임 흐름에 맞춰 고르는 층.
// 지역 이벤트를 모두 본 뒤에는 돌발 사건 60종(기존 40 + 추가 20)이 같은 지역에서 이어진다.
// 품종별 고유 성격 이벤트 14종(7품종×2)은 해당 품종으로 탐험할 때 가끔 열린다.
import { TOWN_NODES as BASE_NODES, TOWN_EVENTS as BASE_EVENTS } from './town_map_data.js';
import { TOWN_NODES_EXTRA, TOWN_EVENTS_EXTRA } from './town_extra_data.js';
import { pickRandomEvent, pickExtraRandomEvent, EVENT_COOLDOWN_WEEKS, EVENT_MAX_REPEAT } from './random_events.js';
import { NPC_LINES } from './npc_lines.js';
import { NPC_DIALOGUES_EXTRA } from './shop_npc_extra_data.js';
import { BREED_EVENTS } from './breed_events_data.js';

/** 7개 지역: 골목길·편의점 앞·공터·기와지붕·뒷산 정자·한옥 찻집 앞·바닷가 방파제 */
export const TOWN_NODES = [...BASE_NODES, ...TOWN_NODES_EXTRA];
/** 35종 탐험 이벤트: 기존 25종 + 확장 10종 */
export const TOWN_EVENTS = [...BASE_EVENTS, ...TOWN_EVENTS_EXTRA];
export { TOWN_NODES_EXTRA, TOWN_EVENTS_EXTRA };

/** 지도 화면 배치용 메타 (x/y 는 지도 위 % 좌표) */
export const NODE_META = {
  alley: { icon: '🏮', x: 16, y: 50, place: 'fish', npc: 'fish', tint: '#e6b98a' },
  convenience: { icon: '🏪', x: 50, y: 80, place: 'conv', npc: 'conv', tint: '#a9c7dd' },
  vacant_lot: { icon: '🌿', x: 84, y: 18, place: 'lot', npc: 'lot', tint: '#b9d29a' },
  tiled_roof: { icon: '🏯', x: 50, y: 18, place: 'roof', npc: 'roof', tint: '#c9a6c4' },
  mountain_pavilion: { icon: '⛩️', x: 16, y: 18, place: 'vet', npc: 'vet', tint: '#9db7a6' },
  teahouse: { icon: '🍵', x: 50, y: 50, place: 'teahouse', npc: 'tea_master', tint: '#d7c9a8' },
  seaside: { icon: '⚓', x: 84, y: 50, place: 'seaside', npc: 'lighthouse_keeper', tint: '#9fc3d6' },
};

const TYPE_BADGE = { npc_quest: '!', encounter: '?', hidden_item: '✨', breed: '💛' };
const STAT5 = new Set(['obedience', 'wild', 'curiosity', 'bond', 'stamina']);

/* ---------------------------------------------------------------- 확장 단골 NPC 2명 (찻집 주인·등대지기) */
const EXTRA_NPC_INFO = {
  tea_master: { name: '찻집 주인', glyph: '🍵' },
  lighthouse_keeper: { name: '등대지기', glyph: '⚓' },
};
const EXTRA_NPC_PACKS = {};
for (const [npcId, info] of Object.entries(EXTRA_NPC_INFO)) {
  // 모듈의 호감도 기준(minBond 0/20/40/65, v12 100 스케일)을 v2 인연 수치(상한 20)에 맞게 1/5 로 옮긴다
  const lines = NPC_DIALOGUES_EXTRA.filter((d) => d.npcId === npcId)
    .sort((a, b) => a.affectionLevel - b.affectionLevel)
    .map((d) => ({ id: d.id, level: d.affectionLevel, need: Math.round(d.minBond / 5), text: d.line }));
  if (lines.length) EXTRA_NPC_PACKS[npcId] = { ...info, lines };
}
export { EXTRA_NPC_PACKS, NPC_DIALOGUES_EXTRA };

export function nodeById(id) {
  return TOWN_NODES.find((n) => n.id === id) || null;
}

export function unlockedNodes(week) {
  return TOWN_NODES.filter((n) => week >= (n.unlockWeek || 1));
}

function toList(value) {
  if (value == null) return ['all'];
  return Array.isArray(value) ? value : [value];
}

/** 조건 판정 — 시간대·계절·날씨·유대감 */
export function conditionsMet(ev, ctx) {
  const c = ev.conditions || {};
  const times = toList(c.timeOfDay);
  if (!times.includes('all') && ctx.timeOfDay && !times.includes(ctx.timeOfDay)) return false;

  const seasons = toList(c.seasons || c.season);
  if (!seasons.includes('all') && ctx.season && !seasons.includes(ctx.season)) return false;

  const weathers = toList(c.weathers || c.weather);
  if (!weathers.includes('all') && ctx.weather && !weathers.includes(ctx.weather)) return false;

  if (typeof c.minBond === 'number' && (ctx.bond || 0) < c.minBond) return false;
  if (typeof c.maxBond === 'number' && (ctx.bond || 0) > c.maxBond) return false;
  return true;
}

export function eventsForNode(nodeId) {
  return TOWN_EVENTS.filter((e) => e.nodeId === nodeId);
}

/**
 * 이번 방문에 열리는 이벤트 후보 (조건 충족 + 아직 안 본 것 우선 + 중복 쿨다운).
 *  · 한 번도 안 본 사건이 있으면 그것들만 후보.
 *  · 전부 봤다면 최근 EVENT_COOLDOWN_WEEKS 주 안에 본 사건은 제외한다(한바퀴 돌고 나면 다시).
 *  · 후보가 비면 rollNodeEvent 가 돌발 사건 60종 풀로 넘어간다.
 */
export function candidatesForNode(nodeId, ctx) {
  const all = eventsForNode(nodeId).filter((e) => conditionsMet(e, ctx));
  const seen = ctx.seen || [];
  const recent = ctx.recent || {};
  const counts = ctx.counts || {};
  const week = ctx.week || 1;
  const cooldown = ctx.cooldownWeeks ?? EVENT_COOLDOWN_WEEKS;
  // v2.3 — 한 회차 반복 상한(EVENT_MAX_REPEAT)을 넘은 사건은 후보에서 빼서 돌발 사건 풀로 넘긴다
  const underCap = all.filter((e) => (Number(counts[e.id]) || 0) < EVENT_MAX_REPEAT);
  const fresh = underCap.filter((e) => !seen.includes(e.id));
  if (fresh.length) return fresh;
  const eligible = underCap.filter((e) => week - (typeof recent[e.id] === 'number' ? recent[e.id] : -999) >= cooldown);
  // v2.3 — 쿨다운 안인 사건만 남았으면 후보를 비워 돌발 사건 풀로 넘긴다 (같은 사건이 8주 안에 다시 나오지 않게)
  return eligible;
}

/** 지도 뱃지: '!' NPC 의뢰 · '?' 돌발 인카운터 · '✨' 숨은 아이템 · '' 없음 */
export function nodeBadges(ctx) {
  const out = {};
  for (const node of TOWN_NODES) {
    if ((ctx.week || 1) < (node.unlockWeek || 1)) continue;
    const list = candidatesForNode(node.id, ctx);
    const pick = list.find((e) => e.type === 'npc_quest') || list.find((e) => e.type === 'hidden_item') || list[0];
    out[node.id] = pick ? TYPE_BADGE[pick.type] || '?' : '?';
  }
  return out;
}

/* ---------------------------------------------------------------- 품종 고유 이벤트 14종 */
export function breedEventsFor(breed) {
  return BREED_EVENTS[breed] || [];
}

export function unseenBreedEvents(breed, seen = []) {
  return breedEventsFor(breed).filter((e) => !seen.includes(e.id));
}

function convertBreedEvent(ev, nodeId) {
  return {
    id: ev.id,
    nodeId,
    type: 'breed',
    breed: ev.breed,
    breedOnly: true,
    title: ev.title,
    description: ev.description,
    choices: (ev.choices || []).map((c) => {
      const statDelta = {};
      const effects = {};
      for (const [k, v] of Object.entries(c.effects || {})) {
        if (STAT5.has(k)) statDelta[k] = v;
        else effects[k] = v;
      }
      return {
        label: c.label,
        reply: c.result || c.reply || null,
        statDelta,
        effects,
        coins: 0,
        addFlags: c.addFlags || [],
      };
    }),
  };
}

/* ---------------------------------------------------------------- 돌발 사건 60종 변환 */
function convertRandomEvent(ev, nodeId) {
  return {
    id: ev.id,
    nodeId,
    type: 'encounter',
    fallback: true,
    title: ev.title,
    description: ev.text || ev.description || '',
    bg: ev.bg,
    choices: (ev.choices || []).map((c) => {
      const statDelta = {};
      const effects = {};
      for (const [k, v] of Object.entries(c.effects || {})) {
        if (STAT5.has(k)) statDelta[k] = v;
        else effects[k] = v;
      }
      if (typeof c.wild === 'number' && c.wild) statDelta.wild = (statDelta.wild || 0) + Math.round(c.wild);
      return {
        label: c.label,
        reply: c.result || null,
        effects,
        statDelta,
        coins: c.coins || 0,
        addFlags: c.addFlags || [],
      };
    }),
  };
}

/**
 * 실제 방문 이벤트 선택
 *  - 해당 품종 고유 이벤트(아직 안 본 것)가 있으면 가끔(약 30%) 우선 발화
 *  - 지역 이벤트(35종) 후보가 있으면 가중 선택, 가끔 추가 돌발 사건(20종)도 섞는다
 *  - 지역 이벤트가 소진되면 돌발 사건 60종에서 고른다
 */
export function rollNodeEvent(nodeId, ctx = {}) {
  const seen = ctx.seen || [];
  const recent = ctx.recent || {};
  const counts = ctx.counts || {};
  const week = ctx.week || 1;
  const inCooldown = (id) => week - (typeof recent[id] === 'number' ? recent[id] : -999) < EVENT_COOLDOWN_WEEKS;
  const capped = (id) => (Number(counts[id]) || 0) >= EVENT_MAX_REPEAT;

  // 1) 품종 고유 성격 이벤트 (아직 안 본 것 중, 최근 본 것·반복 상한은 건너뜀)
  if (ctx.breed) {
    const bCands = unseenBreedEvents(ctx.breed, seen).filter((e) => !inCooldown(e.id) && !capped(e.id));
    if (bCands.length && Math.random() < 0.3) {
      return convertBreedEvent(bCands[Math.floor(Math.random() * bCands.length)], nodeId);
    }
  }

  const cands = candidatesForNode(nodeId, ctx);
  if (cands.length) {
    // 추가 돌발 사건 20종도 후보가 여럿일 때 가끔(12%) 끼어든다 (후보가 하나뿐이면 그 지역 이벤트를 확실히 보여 준다)
    if (cands.length > 1 && Math.random() < 0.12) {
      const extra = pickExtraRandomEvent(seen, recent, week, EVENT_COOLDOWN_WEEKS, counts);
      if (extra && !inCooldown(extra.id) && !capped(extra.id)) return convertRandomEvent(extra, nodeId);
    }
    // NPC 의뢰·숨은 아이템이 있으면 조금 더 자주 열리게
    const weighted = [];
    for (const e of cands) {
      weighted.push(e);
      if (e.type === 'npc_quest') weighted.push(e);
      else if (e.type === 'hidden_item') weighted.push(e);
    }
    return weighted[Math.floor(Math.random() * weighted.length)];
  }
  // 이 지역 이벤트를 전부 봤고 쿨다운·상한 중이면, 돌발 사건 60종 풀에서 (같은 쿨다운·상한·계절 조건으로) 고른다
  return convertRandomEvent(pickRandomEvent(week, seen, recent, EVENT_COOLDOWN_WEEKS, counts), nodeId);
}

/** NPC 인연 대사 (장소별) — 기존 5곳 + 찻집 주인·등대지기 */
export function npcLine(nodeId, bond) {
  const meta = NODE_META[nodeId];
  if (!meta) return null;
  const pack = NPC_LINES[meta.npc] || EXTRA_NPC_PACKS[meta.npc];
  if (!pack) return null;
  let best = pack.lines[0];
  for (const line of pack.lines) if (bond >= line.need) best = line;
  return { ...best, name: pack.name, glyph: pack.glyph };
}
