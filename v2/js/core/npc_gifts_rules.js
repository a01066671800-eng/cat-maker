// NPC 선물 교환 & 답례 편지 14종 — npc_gifts_data.js 의 NPC·장소 키를 v2 의 7개 지역·단골 NPC에 맞춘다.
//   grandma(골목 끝 할머니) → tiled_roof(골목 할머니, npcBond.roof)
//   kids(초등학생 삼총사)    → vacant_lot(동네 아이들, npcBond.lot)
//   나머지 fish·conv·vet·tea_master·lighthouse_keeper 는 v2 키와 같은 이름
import { EXPLORE_GIFTS, NPC_REPLY_LETTERS, NPC_GIFTS, findNpcGiftMatch } from '../data/npc_gifts_data.js';

export { EXPLORE_GIFTS, NPC_REPLY_LETTERS, NPC_GIFTS, findNpcGiftMatch };

/** 모듈의 NPC 키 → v2 지역 노드 id (그 NPC를 만나는 곳) */
export const GIFT_NPC_TO_NODE = {
  grandma: 'tiled_roof',
  fish: 'alley',
  conv: 'convenience',
  vet: 'mountain_pavilion',
  kids: 'vacant_lot',
  tea_master: 'teahouse',
  lighthouse_keeper: 'seaside',
};

export const NODE_TO_GIFT_NPC = Object.fromEntries(
  Object.entries(GIFT_NPC_TO_NODE).map(([npc, node]) => [node, npc])
);

/** 모듈의 NPC 키 → v2 npcBond 키 */
export const GIFT_NPC_TO_V2_NPC = {
  grandma: 'roof',
  fish: 'fish',
  conv: 'conv',
  vet: 'vet',
  kids: 'lot',
  tea_master: 'tea_master',
  lighthouse_keeper: 'lighthouse_keeper',
};

export const V2_NPC_TO_GIFT_NPC = Object.fromEntries(
  Object.entries(GIFT_NPC_TO_V2_NPC).map(([giftNpc, v2npc]) => [v2npc, giftNpc])
);

/** 모듈의 findSpot(발견 장소) → v2 지역 노드 id (참고용 매핑) */
export const GIFT_SPOT_TO_NODE = {
  back_alley: 'tiled_roof',
  market: 'alley',
  convenience_store: 'convenience',
  park: 'mountain_pavilion',
  school_gate: 'vacant_lot',
  hanok_teahouse: 'teahouse',
  breakwater: 'seaside',
};

/** 답례 보상 propId(모듈) → v2 상점 소품 item id (engine 의 decorKeyOf 로 decor 키로 바꾼다) */
export const GIFT_PROP_TO_SHOP_ITEM = {
  prop_check_cushion: 'decor_knitted_rug',
  prop_mood_lamp: 'decor_hanji_lamp',
  prop_cat_grass: 'decor_catgrass_pot',
  prop_2tier_tower: 'decor_cat_tower_mini',
  prop_brass_windchime: 'decor_wind_chime',
  prop_waterwheel_fountain: 'decor_ceramic_fountain',
};

/** 탐험에서 주울 수 있는 선물 — 지역(노드) 하나에 선물 하나가 대응한다 */
export function giftForNode(nodeId) {
  const npc = NODE_TO_GIFT_NPC[nodeId];
  if (!npc) return null;
  return EXPLORE_GIFTS.find((g) => g.preferredNpc === npc) || null;
}

/** v2 NPC 키(또는 모듈 NPC 키)로 그 NPC의 선물·답례 편지 한 쌍을 찾는다 */
export function giftPairForNpc(npcKey) {
  const giftNpc = V2_NPC_TO_GIFT_NPC[npcKey] || npcKey;
  const gift = EXPLORE_GIFTS.find((g) => g.preferredNpc === giftNpc) || null;
  if (!gift) return null;
  const reply = NPC_REPLY_LETTERS.find((r) => r.npcId === giftNpc && r.giftId === gift.id) || null;
  const v2Npc = GIFT_NPC_TO_V2_NPC[giftNpc] || npcKey;
  return { giftNpc, v2Npc, gift, reply };
}

export default {
  EXPLORE_GIFTS,
  NPC_REPLY_LETTERS,
  NPC_GIFTS,
  findNpcGiftMatch,
  GIFT_NPC_TO_NODE,
  NODE_TO_GIFT_NPC,
  GIFT_NPC_TO_V2_NPC,
  V2_NPC_TO_GIFT_NPC,
  GIFT_SPOT_TO_NODE,
  GIFT_PROP_TO_SHOP_ITEM,
  giftForNode,
  giftPairForNpc,
};
