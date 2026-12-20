// 주간 의뢰 — 매주 2~3개(기존 풀) + 확장 풀 20종에서 1개가 더해져 3~4개가 발급된다.
// 아지트 돌봄·동네 탐험·미니게임·인연이 진행도로 쌓인다.
import { TOWN_NODES } from './town_map.js';
import { EXTRA_WEEKLY_QUESTS } from './extra_weekly_quests_data.js';
// v2.5 — 주간 의뢰 엽전 보상 하향 (생성 시점에 한 번만 적용해 표시=실제 지급이 같도록)
import { COIN_INCOME_TABLE } from '../core/coin_economy_rebalance.js';
// v2.6 P1 — 의뢰 문구 문구·오타·영문 스탯 키(stamina 등) 정규화
import { polishGameText } from '../core/polish_and_unique_events.js';

export const TRACK_LABEL = {
  'care.pet': '쓰다듬기',
  'care.play': '장난감 놀이',
  'care.feed': '밥·간식 주기',
  'care.groom': '빗질',
  'care.nap': '낮잠',
};

const CARE_QUESTS = [
  { track: 'care.pet', need: 3, text: '아지트에서 쓰다듬기 3번', reward: { coins: 3, stat: { bond: 3 } } },
  { track: 'care.play', need: 2, text: '장난감으로 2번 놀아 주기', reward: { coins: 3, stat: { curiosity: 3 } } },
  { track: 'care.feed', need: 2, text: '배부르게 밥·간식 2번 챙기기', reward: { coins: 2, stat: { bond: 2 } } },
  { track: 'care.groom', need: 2, text: '빗질로 털 2번 단장하기', reward: { coins: 2, stat: { obedience: 2 } } },
  { track: 'care.nap', need: 1, text: '아지트에서 낮잠 한 번 재우기', reward: { coins: 1, stat: { stamina: 6 } } },
];

const MINI_QUESTS = [
  { track: 'minigame.pet', need: 1, text: '미니게임 「쓰다듬기 교감」 한 판', reward: { coins: 4, stat: { bond: 3 } } },
  { track: 'minigame.hunt', need: 1, text: '미니게임 「사냥 연습」 한 판', reward: { coins: 4, stat: { wild: 3 } } },
  { track: 'minigame.feed', need: 1, text: '미니게임 「밥 먹이기」 한 판', reward: { coins: 4, stat: { obedience: 2 } } },
  { track: 'minigame.groom', need: 1, text: '미니게임 「빗질 손질」 한 판', reward: { coins: 4, stat: { obedience: 2 } } },
  { track: 'minigame.wall', need: 1, text: '미니게임 「담벼락 오르기」 한 판', reward: { coins: 5, stat: { wild: 3 } } },
  // 6차 배치 — 신규 미니게임 2종(총 10종) 의뢰
  { track: 'minigame.fishing', need: 1, text: '미니게임 「방파제 낚시」 한 판', reward: { coins: 4, stat: { wild: 3 } } },
  { track: 'minigame.memory_snack', need: 1, text: '미니게임 「간식 순서 기억」 한 판', reward: { coins: 4, stat: { curiosity: 3 } } },
  { track: 'minigame.any', need: 2, text: '미니게임 두 판 (무엇이든)', reward: { coins: 5, stat: { stamina: 4 } } },
];

const NPC_QUEST = [
  { place: 'fish', npc: 'fish', node: 'alley', text: '생선가게 할머니께 인사하러 골목길 다녀오기' },
  { place: 'conv', npc: 'conv', node: 'convenience', text: '편의점 앞 민지의 얼굴 보러 다녀오기' },
  { place: 'lot', npc: 'lot', node: 'vacant_lot', text: '공터의 새 친구들 만나러 다녀오기' },
  { place: 'roof', npc: 'roof', node: 'tiled_roof', text: '기와지붕 얼룩이 순찰 따라가기' },
  { place: 'vet', npc: 'vet', node: 'mountain_pavilion', text: '뒷산 정자 너머 바람 맞으러 다녀오기' },
  { place: 'teahouse', npc: 'tea_master', node: 'teahouse', text: '한옥 찻집 앞 찻집 주인께 인사 다녀오기', extra: true },
  { place: 'seaside', npc: 'lighthouse_keeper', node: 'seaside', text: '바닷가 방파제 등대지기 곁에 다녀오기', extra: true },
];

/** 확장 주간 의뢰 20종의 targetType → v2 트랙/특수 판정 매핑 */
export const EXTRA_TRACK = {
  explore_count: { special: 'explore_count' },
  care_count: { special: 'care_count' },
  minigame_count: { special: 'minigame_count' },
  feed_count: { track: 'care.feed' },
  grooming_count: { track: 'care.groom' },
  night_interact_count: { track: 'night.care' },
  azit_tap_count: { track: 'tap.cat' },
  stat_gain_obedience: { track: 'gain.obedience' },
  stat_gain_wild: { track: 'gain.wild' },
  stat_gain_curiosity: { track: 'gain.curiosity' },
  npc_interact_count: { track: 'npc.talk' },
  prop_interact_count: { track: 'prop.interact' },
  minigame_score_sum: { track: 'mg.score' },
  random_event_count: { track: 'event.random' },
  explore_new_location: { track: 'newplace.visit' },
  visit_unique_locations: { special: 'visit_unique_locations' },
  keep_stamina: { special: 'keep_stamina' },
  min_stamina_maintained: { special: 'min_stamina_maintained' },
  earn_coin: { special: 'earn_coin' },
};

/** 확장 의뢰 1종을 v2 주간 의뢰 모양으로 바꾼다 */
export function adaptExtraQuest(q) {
  const map = EXTRA_TRACK[q.targetType] || { special: q.targetType };
  return {
    id: q.id,
    text: polishGameText(`${q.title} — ${q.desc}`),
    title: q.title,
    desc: q.desc,
    track: map.track || null,
    special: map.special || null,
    need: q.targetValue,
    progress: 0,
    done: false,
    reward: {
      coins: q.rewardCoin ? Math.max(1, Math.round(q.rewardCoin * COIN_INCOME_TABLE.extraQuestCoinScale)) : 0,
      stat: { bond: q.rewardBond || 0 },
    },
    extra: true,
    season: q.season || null,
    breed: q.breed || null,
  };
}

/** 확장 풀 20종 중 이번 주(계절·품종)에 맞는 것 — usedIds 제외 */
export function extraQuestPool(season, breed, usedIds = []) {
  return EXTRA_WEEKLY_QUESTS.filter(
    (q) => (!q.season || q.season === season) && (!q.breed || q.breed === breed) && !usedIds.includes(q.id)
  );
}

function pick(list, n, used) {
  const pool = list.filter((x) => !used.includes(x.track || x.place));
  const out = [];
  while (out.length < n && pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

let seq = 0;

/**
 * 주간 의뢰 생성. week·season·flags·breed 로 난이도와 소재를 고른다.
 * @returns {Array<{id,text,track,need,reward,done:boolean,progress:number}>}
 */
export function generateWeeklyQuests(week, season, flags = {}, breed = null) {
  const used = [];
  const quests = [];
  const push = (q) => {
    seq += 1;
    // v2.5 — 기본 의뢰 엽전 보상도 같은 배율로 낮춘다 (문구에 보이는 보상 = 실제 정산 지급)
    const reward = q.reward ? { ...q.reward } : q.reward;
    if (reward && typeof reward.coins === 'number' && reward.coins > 0) {
      reward.coins = Math.max(1, Math.round(reward.coins * COIN_INCOME_TABLE.questCoinScale));
    }
    quests.push({
      id: `q${week}_${seq}`,
      text: polishGameText(q.text),
      track: q.track,
      need: q.need,
      reward,
      progress: 0,
      done: false,
    });
  };

  const care = pick(CARE_QUESTS, 1, used)[0];
  if (care) {
    care.track && used.push(care.track);
    push({ ...care, need: Math.min(3, care.need + (week > 20 ? 1 : 0)) });
  }

  const nodes = TOWN_NODES.filter((n) => week >= (n.unlockWeek || 1));
  const npc = NPC_QUEST.filter((n) => nodes.some((x) => x.id === n.node));
  if (npc.length) {
    const chosen = npc[Math.floor(Math.random() * npc.length)];
    push({
      text: chosen.text,
      track: `explore.${chosen.node}`,
      need: 1,
      reward: { coins: 4, stat: { bond: 2 }, npc: chosen.npc || chosen.place },
    });
  }

  const mini = pick(MINI_QUESTS, week >= 3 ? 1 : 0, used)[0];
  if (mini) push(mini);

  // 가끔 '연속 서사' 예고 의뢰
  if (week >= 14 && Math.random() < 0.5) {
    push({
      text: '지난 인연의 흔적을 떠올리며 동네를 한 바퀴 돌아보기',
      track: 'explore.any',
      need: 2,
      reward: { coins: 6, stat: { curiosity: 3 }, hint: true },
    });
  }

  // 확장 풀 20종에서 이번 계절·품종에 맞는 의뢰 1개를 더한다
  const base = quests.slice(0, 3);
  const usedExtraIds = EXTRA_WEEKLY_QUESTS.filter((q) => base.some((x) => x.id === q.id)).map((q) => q.id);
  const pool = extraQuestPool(season, breed, usedExtraIds);
  if (pool.length) {
    // 계절·품종 전용 의뢰가 있으면 조금 더 자주 고른다
    const weighted = [];
    for (const q of pool) {
      weighted.push(q);
      if (q.season || q.breed) weighted.push(q);
    }
    const picked = weighted[Math.floor(Math.random() * weighted.length)];
    const adapted = adaptExtraQuest(picked);
    adapted.id = `q${week}_x_${adapted.id}`;
    base.push(adapted);
  }

  return base;
}

/** 트랙 이름으로 진행도 +1 (여러 트랙 동시 가능) */
export function bumpQuests(quests, track) {
  return bumpQuestsAmount(quests, track, 1);
}

/** 트랙 이름으로 진행도 +amount (스탯 상승량·미니게임 점수 누적용) */
export function bumpQuestsAmount(quests, track, amount = 1) {
  const done = [];
  for (const q of quests || []) {
    if (q.done) continue;
    const t = q.track || '';
    const hit = t === track || (t.endsWith('.any') && track.startsWith(t.split('.')[0] + '.'));
    if (!hit) continue;
    const inc = Math.max(0, Number(amount) || 0);
    if (!inc) continue;
    q.progress = Math.min(q.need, q.progress + inc);
    if (q.progress >= q.need) {
      q.done = true;
      done.push(q);
    }
  }
  return done;
}

export function questSummary(quests) {
  const total = quests.length;
  const done = quests.filter((q) => q.done).length;
  return { total, done };
}
