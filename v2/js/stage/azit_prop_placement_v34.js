// azit_prop_placement_v34.js
// 〈길냥이 메이커〉 v3.4 — 아지트 구매 소품 배치 시스템 & 고양이 크기 2배 확장
// (알밤2호(@albam2ho9) 님 개인 비서 모듈 원문 기반 · v2_rebuild 상점 소품 6종·무대 좌표에 맞춰 통합)
//
//  · 기본 소품 0개 시작 — state.ownedProps = [], state.placedProps = []
//  · 상점에서 아지트 소품 구매 시 ownedProps 추가 + 최초 1회 자동 배치("아지트에 놓였어요!")
//  · 배치/해제(켜기/끄기)된 placedProps만 azit_stage.js 바닥에 렌더링
//  · 고양이 크기 2배 확장 (CAT_SCALE: 0.80 → 1.60) · 큰 고양이를 가리지 않는 슬롯(PROP_SLOTS)

// v4.11 — 조사 자동 선택(pickParticleKo) 미import ReferenceError 수정(소품 구매 토스트)
import { pickParticleKo } from '../core/particles_v49.js';
// v4.11.1 — 꾸미기 모달 설명을 상점 카드 설명(SHOP_ITEMS_EXTRA.description)과 같은 단일 원본으로 동기화
import { SHOP_ITEMS_EXTRA } from '../data/shop_npc_extra_data.js';

export const BASE_CAT_SCALE = 0.80;
export const CAT_SCALE = 1.60; // 기존 0.80 대비 2배 — 아기·꼬마냥·청소년냥·어른냥 모두 큼직하게

/** 고양이 무대 기준점 — 390 × worldH 풀화면 월드의 가운데 바닥(화면 높이 70%) */
export const CAT_STAGE_ANCHOR = Object.freeze({
  xRatio: 0.50,
  yRatio: 0.70,
  scale: CAT_SCALE,
  zIndex: 20,
});

/** 무대 논리 폭 (azit_stage.js LOGICAL_W 와 동일) */
export const AZIT_STAGE_W = 390;

/**
 * 상점 아지트 소품 카탈로그 (실제 구매 id: js/data/shop_npc_extra_data.js 의 decor 6종)
 *  · stageProp : azit_stage.js 가 그리는 수채화 소품 종류
 *  · actionType: 고양이가 소품을 톡 건드렸을 때의 반응(eat/sleep/play/scratch/climb)
 *  · slot      : PROP_SLOTS 키 — 커진 고양이(가로 ~180px)의 좌·우 모서리와 처마 끝
 */
export const AZIT_PROP_CATALOG_BASE = Object.freeze({
  decor_knitted_rug: {
    id: 'decor_knitted_rug',
    shopId: 'decor_knitted_rug',
    name: '손뜨개 체크 방석',
    icon: '🧶',
    slot: 'left_front',
    stageProp: 'cushion',
    actionType: 'sleep',
    propLabel: '방석',
    radius: 38,
    upgradeChain: 'bed',
    tier: 2,
    description: '골목 할머니 스타일의 포근한 털실 방석. 큰 고양이가 누워도 넉넉한 왼쪽 앞자리. (잠자리 Lv.2)',
  },
  decor_cloud_blanket: {
    id: 'decor_cloud_blanket',
    shopId: 'decor_cloud_blanket',
    name: '구름 극세사 이불',
    icon: '☁️',
    slot: 'left_front',
    stageProp: 'cloud_blanket',
    actionType: 'sleep',
    propLabel: '구름 이불',
    radius: 42,
    upgradeChain: 'bed',
    tier: 3,
    description: '포근한 크림·살구빛 둥근 극세사 이불 쿠션 — 잠자리 Lv.3. 기분·체력·유대감이 푸근하게 올라가요.',
  },
  decor_ceramic_fountain: {
    id: 'decor_ceramic_fountain',
    shopId: 'decor_ceramic_fountain',
    name: '도자기 물레 급수기',
    icon: '⛲',
    slot: 'right_front',
    stageProp: 'bowl',
    actionType: 'eat',
    propLabel: '급식소',
    radius: 36,
    upgradeChain: 'bowl',
    tier: 2,
    description: '맑은 물이 졸졸 흘러 호기심과 수분 섭취를 함께 채워 주는 오른쪽 앞자리 그릇. (밥·물 Lv.2)',
  },
  decor_spring_fountain: {
    id: 'decor_spring_fountain',
    shopId: 'decor_spring_fountain',
    name: '샘물 분수',
    icon: '⛲',
    slot: 'right_front',
    stageProp: 'spring_fountain',
    actionType: 'eat',
    propLabel: '샘물 분수',
    radius: 40,
    upgradeChain: 'bowl',
    tier: 3,
    description: '이끼 돌과 도자기 2단 작은 분수 급수기 — 밥·물 Lv.3. 물줄기가 반짝이며 호기심·체력·기분을 채워요.',
  },
  decor_cat_tower_mini: {
    id: 'decor_cat_tower_mini',
    shopId: 'decor_cat_tower_mini',
    name: '원목 2단 나무 전망대',
    icon: '🪜',
    slot: 'left_back',
    stageProp: 'cattower',
    actionType: 'climb',
    propLabel: '전망대',
    radius: 42,
    upgradeChain: 'tower',
    tier: 2,
    description: '처마보다 한 뼘 높이에서 쉼터를 내려다보기 좋은 튼튼한 편백나무 궤짝 쉼터. (놀이터 Lv.2)',
  },
  decor_hammock_tower: {
    id: 'decor_hammock_tower',
    shopId: 'decor_hammock_tower',
    name: '해먹 캣타워',
    icon: '🪜',
    slot: 'left_back',
    stageProp: 'hammock_tower',
    actionType: 'climb',
    propLabel: '해먹 타워',
    radius: 46,
    upgradeChain: 'tower',
    tier: 3,
    description: '원목 3단 캣타워 + 천 해먹 + 스크래처 — 놀이터 Lv.3. 야생·체력·기분이 쑥쑥 올라가요.',
  },
  decor_catgrass_pot: {
    id: 'decor_catgrass_pot',
    shopId: 'decor_catgrass_pot',
    name: '싱싱한 캣그라스 화분',
    icon: '🌱',
    slot: 'right_back',
    stageProp: 'catgrass',
    actionType: 'play',
    propLabel: '캣그라스',
    radius: 32,
    description: '처마 아래 양지에 두면 기분 전환과 소화 모두에 좋은 초록빛 새싹 화분.',
  },
  decor_hanji_lamp: {
    id: 'decor_hanji_lamp',
    shopId: 'decor_hanji_lamp',
    name: '한지 달빛 무드등',
    icon: '🏮',
    slot: 'eave_left',
    stageProp: 'lamp',
    actionType: 'sleep',
    propLabel: '무드등',
    radius: 30,
    description: '처마 왼쪽에 매다는 은은한 노란빛 한지 등. 쉼터 안쪽을 포근하게 밝혀 준다.',
  },
  decor_wind_chime: {
    id: 'decor_wind_chime',
    shopId: 'decor_wind_chime',
    name: '물고기 놋쇠 풍경',
    icon: '🎐',
    slot: 'eave_right',
    stageProp: 'wind_chime',
    actionType: 'play',
    propLabel: '풍경',
    radius: 30,
    description: '처마 오른쪽에 매다는 물고기 놋쇠 풍경. 바람이 불 때마다 맑게 울린다.',
  },

  // --- v4.0 대형 아지트 목표 5종 (district_requests_and_stories_v40.js LONG_TERM_SHOP_GOALS_V40) — 구매 시 자동 배치·토글 가능 ---
  warm_knit_nest: {
    id: 'warm_knit_nest',
    shopId: 'warm_knit_nest',
    name: '포근한 손뜨개 둥지',
    icon: '🧺',
    slot: 'goal_left_front',
    stageProp: 'knit_nest',
    actionType: 'sleep',
    propLabel: '둥지',
    radius: 36,
    longTermGoal: true,
    description: '손수 뜬 털실 둥지 — 휴식 시 체력 회복이 더 넉넉해져요.',
  },
  sunlit_window_hammock: {
    id: 'sunlit_window_hammock',
    shopId: 'sunlit_window_hammock',
    name: '햇살 창가 해먹',
    icon: '☀️',
    slot: 'goal_eave_mid',
    stageProp: 'hammock',
    actionType: 'sleep',
    propLabel: '해먹',
    radius: 32,
    longTermGoal: true,
    hanging: true,
    description: '처마 아래 햇살을 듬뿍 머금은 포근한 그물 해먹.',
  },
  hanok_shelter_deluxe: {
    id: 'hanok_shelter_deluxe',
    shopId: 'hanok_shelter_deluxe',
    name: '고급 한옥 쉼터',
    icon: '🏯',
    slot: 'goal_right_back',
    stageProp: 'hanok_shelter',
    actionType: 'sleep',
    propLabel: '한옥 쉼터',
    radius: 42,
    longTermGoal: true,
    description: '기와 처마와 원목 기둥이 어우러진 넉넉한 한옥 바람막이 쉼터.',
  },
  two_story_wood_tower: {
    id: 'two_story_wood_tower',
    shopId: 'two_story_wood_tower',
    name: '2층 원목 캣타워',
    icon: '🪜',
    slot: 'goal_left_back',
    stageProp: 'wood_tower',
    actionType: 'climb',
    propLabel: '원목 전망대',
    radius: 42,
    longTermGoal: true,
    description: '두 층으로 오르는 큰 원목 전망대 — 올라가서 동네를 내려다본다.',
  },
  town_legend_signboard: {
    id: 'town_legend_signboard',
    shopId: 'town_legend_signboard',
    name: '동네 명예 대장 현판',
    icon: '🏆',
    slot: 'goal_right_front',
    stageProp: 'legend_signboard',
    actionType: 'play',
    propLabel: '명예 현판',
    radius: 30,
    longTermGoal: true,
    description: '온 동네가 인정한 아지트의 상징 — 번쩍이는 나무 현판.',
  },

  // --- 원문 모듈(알밤2호 비서)의 호환 키 5종 — 상점 소품 6종과 같은 무대 소품 종류를 가리킨다 ---
  cushion: {
    id: 'cushion', name: '포근한 방석', icon: '🛋️', slot: 'left_front', stageProp: 'cushion',
    actionType: 'sleep', propLabel: '방석', radius: 38, compat: true,
    description: '햇살 잘 드는 바닥에 놓는 푹신한 방석',
  },
  feeder: {
    id: 'feeder', name: '도자기 급식소', icon: '🥣', slot: 'right_front', stageProp: 'bowl',
    actionType: 'eat', propLabel: '급식소', radius: 36, compat: true,
    description: '사료와 물그릇이 나란히 놓인 깔끔한 급식소',
  },
  scratcher: {
    id: 'scratcher', name: '삼베 스크래처', icon: '🪵', slot: 'center_front_edge', stageProp: 'scratcher',
    actionType: 'scratch', propLabel: '스크래처', radius: 32, compat: true,
    description: '스트레칭과 발톱 관리에 좋은 원목 스크래처',
  },
  tower: {
    id: 'tower', name: '나무 전망대', icon: '🌳', slot: 'left_back', stageProp: 'cattower',
    actionType: 'climb', propLabel: '전망대', radius: 42, compat: true,
    description: '쉼터 구석에서 동네를 내려다보는 작은 전망대',
  },
  fishing_rod: {
    id: 'fishing_rod', name: '강아지풀 낚싯대', icon: '🌾', slot: 'center_front_edge', stageProp: 'fishing_rod',
    actionType: 'play', propLabel: '낚싯대', radius: 30, compat: true,
    description: '언제든 꺼내 놀 수 있게 세워 둔 강아지풀 장난감',
  },
});

/**
 * v4.11.1 — 상점 카드(.v43-shop-desc)가 쓰는 것과 같은 설명 텍스트를 꾸미기 모달 카탈로그에도 그대로 쓴다.
 *  · SHOP_ITEMS_EXTRA.description(구매 즉시 효과 + 보유 효과 실수치 포함)가 단일 원본
 *  · 상점에 없는 호환 키·대형 목표는 기존 자체 설명 유지 (버프 수치 이중 적용 0 · 표시만 동기화)
 */
export const AZIT_PROP_CATALOG = Object.freeze(
  Object.fromEntries(
    Object.entries(AZIT_PROP_CATALOG_BASE).map(([id, meta]) => {
      const shopDesc = (SHOP_ITEMS_EXTRA.find((it) => it && it.id === id) || {}).description;
      return [id, shopDesc ? Object.freeze({ ...meta, description: shopDesc }) : meta];
    })
  )
);

/**
 * v4.3 — 업그레이드 체인 슬롯 그룹: 같은 체인의 단계(Lv.2·Lv.3)는 한 슬롯에 하나만 놓는다.
 *  · 체인 소속이 아니면 기존처럼 무대 소품 종류(stageProp)가 슬롯 그룹.
 */
export function propSlotGroupOf(meta) {
  if (!meta) return null;
  return meta.upgradeChain ? `chain:${meta.upgradeChain}` : meta.stageProp;
}

/** 상점에서 실제로 파는 아지트 소품 6종만 추린 카탈로그 (배치 모달 목록의 단일 원본) */
export const AZIT_SHOP_PROP_CATALOG = Object.freeze(
  Object.fromEntries(Object.entries(AZIT_PROP_CATALOG).filter(([, m]) => !m.compat))
);

/**
 * 커진 고양이(CAT_SCALE = 1.60 → 화면 390px 기준 가로 ~180px · 세로 ~160px, 중앙 x 0.50 · 발밑 y 0.70)를
 * 가리지 않는 좌·우 모서리 · 앞 모서리 · 처마 끝 슬롯 좌표.
 *  · xRatio: 무대 논리 폭(390) 기준 · yRatio: 월드 높이(worldH, 390×844 에서 844) 기준
 *  · yRatio 0.74 이하는 하단 독 버튼(약 0.80~) 위, eave_* 는 상단 HUD(약 0.06~) 아래에 뜬다.
 */
export const PROP_SLOTS = Object.freeze({
  left_back: { xRatio: 0.15, yRatio: 0.655, scale: 0.95, zIndex: 10 },
  left_front: { xRatio: 0.175, yRatio: 0.742, scale: 0.98, zIndex: 26 },
  right_back: { xRatio: 0.85, yRatio: 0.655, scale: 0.95, zIndex: 10 },
  right_front: { xRatio: 0.825, yRatio: 0.742, scale: 0.98, zIndex: 26 },
  center_front_edge: { xRatio: 0.50, yRatio: 0.776, scale: 0.94, zIndex: 28 },
  eave_left: { xRatio: 0.14, yRatio: 0.275, scale: 0.96, zIndex: 8, hanging: true },
  eave_right: { xRatio: 0.74, yRatio: 0.245, scale: 0.96, zIndex: 8, hanging: true },
  // v4.0 대형 목표 전용 자리 — 고양이(가운데)를 가리지 않는 좌·우 여백과 처마 가운데
  goal_left_front: { xRatio: 0.16, yRatio: 0.615, scale: 1.0, zIndex: 12 },
  goal_eave_mid: { xRatio: 0.46, yRatio: 0.24, scale: 0.94, zIndex: 8, hanging: true },
  goal_right_back: { xRatio: 0.84, yRatio: 0.60, scale: 1.0, zIndex: 11 },
  goal_left_back: { xRatio: 0.18, yRatio: 0.50, scale: 1.0, zIndex: 10 },
  goal_right_front: { xRatio: 0.84, yRatio: 0.47, scale: 0.92, zIndex: 13 },
});

/** 상점 소품 id(decor_*) → 앨범·소품반응이 쓰는 decor 키 (engine.decorKeyOf 와 동일 규칙) */
export const PROP_ID_TO_DECOR_KEY = Object.freeze({
  decor_cat_tower_mini: 'cat_tower',
});

/**
 * 1) 상태 초기화: 기본 소품 0개로 시작 (ownedProps = [], placedProps = [])
 *    · 카탈로그에 없는 값·중복·미보유 배치를 정리한다
 *    · 같은 무대 소품 종류(stageProp)가 두 번 배치되지 않게 한다
 */
export function ensureAzitPropState(state) {
  if (!state || typeof state !== 'object') {
    return { ownedProps: [], placedProps: [] };
  }
  if (!Array.isArray(state.ownedProps)) state.ownedProps = [];
  if (!Array.isArray(state.placedProps)) state.placedProps = [];

  state.ownedProps = [...new Set(state.ownedProps)].filter((id) => Boolean(AZIT_PROP_CATALOG[id]));

  const ownedSet = new Set(state.ownedProps);
  const seenStage = new Set();
  const placed = [];
  for (const id of [...new Set(state.placedProps)]) {
    if (!ownedSet.has(id)) continue;
    const meta = AZIT_PROP_CATALOG[id];
    if (!meta) continue;
    const group = propSlotGroupOf(meta);
    if (seenStage.has(group)) continue;
    seenStage.add(group);
    placed.push(id);
  }
  state.placedProps = placed;
  return state;
}

/**
 * 2) 상점에서 소품 구매 시 처리
 *    · ownedProps 추가 · 구매 직후 자동으로 placedProps 1회 추가("아지트에 놓였어요!")
 */
export function purchaseAzitProp(state, propId) {
  ensureAzitPropState(state);

  const meta = AZIT_PROP_CATALOG[propId];
  if (!meta) {
    return { ok: false, reason: 'unknown_prop', message: '알 수 없는 소품입니다.' };
  }
  if (state.ownedProps.includes(propId)) {
    return {
      ok: false,
      alreadyOwned: true,
      reason: 'already_owned',
      message: `이미 보유한 소품이에요 (${meta.name}).`,
    };
  }

  state.ownedProps.push(propId);

  // v4.3 — 같은 슬롯 그룹(업그레이드 체인 또는 무대 소품 종류)에 이미 다른 단계가 놓여 있으면
  //        새로 산 '더 높은 단계'가 그 자리를 대신 차지한다 (현재 최고 구매 단계 자동 적용 · 이전 단계는 보유 유지).
  let autoPlaced = false;
  const myGroup = propSlotGroupOf(meta);
  const placedSameGroup = state.placedProps.filter((id) => propSlotGroupOf(AZIT_PROP_CATALOG[id]) === myGroup);
  const myTier = Number(meta.tier) || 0;
  const higherPlaced = placedSameGroup.some((id) => (Number(AZIT_PROP_CATALOG[id]?.tier) || 0) > myTier);
  if (placedSameGroup.length === 0) {
    state.placedProps.push(propId);
    autoPlaced = true;
  } else if (!higherPlaced) {
    state.placedProps = state.placedProps.filter((id) => !placedSameGroup.includes(id));
    state.placedProps.push(propId);
    autoPlaced = true;
  }

  return {
    ok: true,
    propId,
    prop: meta,
    autoPlaced,
    upgradedFrom: placedSameGroup.length && !higherPlaced ? placedSameGroup[0] : null,
    toastMessage: placedSameGroup.length && !higherPlaced && myTier >= 3
      ? `🏡 ${meta.name}(으)로 업그레이드! 아지트에 놓였어요!`
      : `🏡 ${meta.name}${pickParticleKo(meta.name, '이(가)')} 아지트에 놓였어요!`,
    ownedProps: [...state.ownedProps],
    placedProps: [...state.placedProps],
  };
}

/**
 * 3) 아지트 / 소품 꾸미기 화면에서 배치/해제(켜기/끄기) 토글
 */
export function togglePlacedProp(state, propId, forcePlaced = null) {
  ensureAzitPropState(state);

  if (!state.ownedProps.includes(propId)) {
    return {
      ok: false,
      reason: 'not_owned',
      message: '아직 구매하지 않은 소품은 배치할 수 없어요.',
    };
  }

  const meta = AZIT_PROP_CATALOG[propId];
  const isPlaced = state.placedProps.includes(propId);
  const nextPlaced = typeof forcePlaced === 'boolean' ? forcePlaced : !isPlaced;

  if (nextPlaced && !isPlaced) {
    // 같은 슬롯 그룹(업그레이드 체인 · 같은 무대 소품 종류)이 이미 배치돼 있으면 그 자리를 새 소품으로 바꾼다
    const myGroup = propSlotGroupOf(meta);
    state.placedProps = state.placedProps.filter((id) => propSlotGroupOf(AZIT_PROP_CATALOG[id]) !== myGroup);
    state.placedProps.push(propId);
  } else if (!nextPlaced && isPlaced) {
    state.placedProps = state.placedProps.filter((id) => id !== propId);
  }

  return {
    ok: true,
    propId,
    placed: nextPlaced,
    autoPlaced: false,
    toastMessage: nextPlaced
      ? `🏡 ${withParticleKo(meta?.name ?? propId, '을(를)')} 아지트에 놓았어요.`
      : `🧺 ${withParticleKo(meta?.name ?? propId, '을(를)')} 아지트에서 치웠어요.`,
    message: nextPlaced
      ? `${withParticleKo(meta?.name ?? propId, '을(를)')} 아지트에 배치했어요.`
      : `${withParticleKo(meta?.name ?? propId, '을(를)')} 아지트에서 치웠어요.`,
    placedProps: [...state.placedProps],
  };
}

/** 슬롯 정규화 좌표를 실제 스테이지 픽셀 좌표로 변환 (DOM 헬퍼 · QA 용) */
export function resolvePropPixelPosition(slotKey, stageWidth = AZIT_STAGE_W, stageHeight = 844) {
  const slot = PROP_SLOTS[slotKey] ?? PROP_SLOTS.left_front;
  return {
    x: Math.round(stageWidth * slot.xRatio),
    y: Math.round(stageHeight * slot.yRatio),
    scale: slot.scale,
    zIndex: slot.zIndex,
    hanging: Boolean(slot.hanging),
  };
}

/**
 * 4) azit_stage.js 가 실제로 그릴 소품 목록 (보유 + 배치 켜짐만)
 *    · DOM 스테이지용 픽셀 좌표 포함
 */
export function getRenderableAzitProps(state, stageWidth = AZIT_STAGE_W, stageHeight = 844) {
  ensureAzitPropState(state);
  const ownedSet = new Set(state.ownedProps);

  return state.placedProps
    .filter((id) => ownedSet.has(id) && AZIT_PROP_CATALOG[id])
    .map((id) => {
      const meta = AZIT_PROP_CATALOG[id];
      const pos = resolvePropPixelPosition(meta.slot, stageWidth, stageHeight);
      return {
        ...meta,
        ...pos,
        slotSpec: PROP_SLOTS[meta.slot],
      };
    })
    .sort((a, b) => a.zIndex - b.zIndex);
}

/**
 * 4-b) azit_stage.js(AzitStage) 캔버스 무대용 소품 정의 목록
 *      — world 좌표(390 폭 · worldH 기준 yFrac)로 돌려준다. 상태 배열이 비면 빈 배열(소품 0개).
 */
export function getAzitStageProps(state) {
  const list = getRenderableAzitProps(state, AZIT_STAGE_W, 844);
  const seenStage = new Set();
  const out = [];
  for (const item of list) {
    const group = propSlotGroupOf(item);
    if (seenStage.has(group)) continue;
    seenStage.add(group);
    const slot = PROP_SLOTS[item.slot] || PROP_SLOTS.left_front;
    out.push({
      id: item.stageProp,
      stageProp: item.stageProp,
      shopId: item.id,
      name: item.name,
      label: item.propLabel || item.name,
      actionType: item.actionType || 'play',
      x: Math.round(AZIT_STAGE_W * slot.xRatio),
      yFrac: slot.yRatio,
      scale: slot.scale,
      anchorDX: 0,
      anchorDY: 4,
      radius: item.radius || 34,
      hanging: Boolean(slot.hanging),
      enabled: true,
    });
  }
  return out;
}

/**
 * 5) 고양이 2배 크기(CAT_SCALE = 1.60) 및 쉼터 바닥 좌표 계산
 */
export function getCatRenderMetrics(stageWidth = AZIT_STAGE_W, stageHeight = 844) {
  return {
    scale: CAT_SCALE,
    baseScale: BASE_CAT_SCALE,
    x: Math.round(stageWidth * CAT_STAGE_ANCHOR.xRatio),
    y: Math.round(stageHeight * CAT_STAGE_ANCHOR.yRatio),
    xRatio: CAT_STAGE_ANCHOR.xRatio,
    yRatio: CAT_STAGE_ANCHOR.yRatio,
    zIndex: CAT_STAGE_ANCHOR.zIndex,
  };
}

/**
 * 6) DOM 스테이지 연동 헬퍼 (원문 모듈 호환 — v2_rebuild 본무대는 AzitStage 캔버스가 직접 그린다)
 */
export function syncAzitStageVisuals(stageEl, state, options = {}) {
  if (!stageEl || typeof document === 'undefined') return null;

  ensureAzitPropState(state);

  const stageWidth = options.width ?? (stageEl.clientWidth || AZIT_STAGE_W);
  const stageHeight = options.height ?? (stageEl.clientHeight || 360);

  const catEl = stageEl.querySelector(options.catSelector ?? '.sc-azit-cat');
  const catMetrics = getCatRenderMetrics(stageWidth, stageHeight);
  if (catEl) {
    catEl.style.position = 'absolute';
    catEl.style.left = `${catMetrics.xRatio * 100}%`;
    catEl.style.top = `${catMetrics.yRatio * 100}%`;
    catEl.style.zIndex = String(catMetrics.zIndex);
    catEl.style.transform = `translate(-50%, -65%) scale(${catMetrics.scale})`;
    catEl.style.transformOrigin = 'center bottom';
  }

  let propLayer = stageEl.querySelector('.sc-azit-prop-layer');
  if (!propLayer) {
    propLayer = document.createElement('div');
    propLayer.className = 'sc-azit-prop-layer';
    propLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:visible;';
    stageEl.appendChild(propLayer);
  }
  propLayer.innerHTML = '';

  const renderProps = getRenderableAzitProps(state, stageWidth, stageHeight);
  for (const item of renderProps) {
    const el = document.createElement('div');
    el.className = `sc-azit-prop sc-azit-prop--${item.id}`;
    el.dataset.propId = item.id;
    el.style.cssText = [
      'position:absolute',
      `left:${item.slotSpec.xRatio * 100}%`,
      `top:${item.slotSpec.yRatio * 100}%`,
      `z-index:${item.zIndex}`,
      `transform:translate(-50%, -50%) scale(${item.scale})`,
      'pointer-events:auto',
      'user-select:none',
    ].join(';');

    if (typeof options.renderPropContent === 'function') {
      options.renderPropContent(el, item);
    } else {
      el.innerHTML = `<span title="${item.name}" style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.18));">${item.icon}</span>`;
    }
    propLayer.appendChild(el);
  }

  return { catMetrics, renderedProps: renderProps };
}

/**
 * 7) 소품 꾸미기(배치/해제 토글) UI 마운트 헬퍼 (원문 모듈 호환)
 */
export function mountAzitPropDecorPanel(container, state, onUpdate) {
  if (!container || typeof document === 'undefined') return () => {};
  ensureAzitPropState(state);

  const render = () => {
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'sc-prop-decor-panel';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:12px;';

    if (state.ownedProps.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = '아직 구매한 소품이 없어요. 상점에서 아지트 소품을 마련해 보세요!';
      empty.style.cssText = 'margin:0;color:#7a6a58;font-size:13px;text-align:center;padding:16px 0;';
      wrap.appendChild(empty);
      container.appendChild(wrap);
      return;
    }

    for (const propId of state.ownedProps) {
      const meta = AZIT_PROP_CATALOG[propId];
      if (!meta) continue;
      const isPlaced = state.placedProps.includes(propId);

      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;background:#faf6ef;border:1px solid #e6dccb;';

      const info = document.createElement('div');
      info.innerHTML = `<strong style="font-size:14px;color:#3d3126;">${meta.icon} ${meta.name}</strong><div style="font-size:12px;color:#7a6a58;margin-top:2px;">${meta.description || ''}</div>`;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = isPlaced ? '배치 중 (끄기)' : '보관 중 (켜기)';
      toggleBtn.style.cssText = isPlaced
        ? 'padding:6px 12px;border-radius:8px;border:none;background:#7c9a6d;color:#fff;font-size:12px;font-weight:600;cursor:pointer;'
        : 'padding:6px 12px;border-radius:8px;border:1px solid #cbbba4;background:#fff;color:#6c5c49;font-size:12px;font-weight:600;cursor:pointer;';

      toggleBtn.addEventListener('click', () => {
        const res = togglePlacedProp(state, propId);
        render();
        onUpdate?.(res);
      });

      row.appendChild(info);
      row.appendChild(toggleBtn);
      wrap.appendChild(row);
    }

    container.appendChild(wrap);
  };

  render();
  return () => {
    container.innerHTML = '';
  };
}

/**
 * 8) 옛 세이브 호환 — decor 배열(상점 소품 키)만 있고 ownedProps 가 없던 세이브는
 *    보유 소품으로 옮기고 한 번만 전부 배치해 준다. 새 게임(ownedProps = [])에는 쓰지 않는다.
 */
export function migrateAzitPropsFromDecor(state) {
  if (!state || typeof state !== 'object') return { ownedProps: [], placedProps: [] };
  if (Array.isArray(state.ownedProps) && Array.isArray(state.placedProps)) {
    return ensureAzitPropState(state);
  }
  const owned = [];
  for (const raw of state.decor || []) {
    let itemId = null;
    if (AZIT_SHOP_PROP_CATALOG[raw]) itemId = raw;
    else {
      const hit = Object.entries(PROP_ID_TO_DECOR_KEY).find(([, k]) => k === raw);
      if (hit && AZIT_SHOP_PROP_CATALOG[hit[0]]) itemId = hit[0];
    }
    if (itemId && !owned.includes(itemId)) owned.push(itemId);
  }
  state.ownedProps = owned;
  state.placedProps = owned.slice();
  return ensureAzitPropState(state);
}

/** v3.4 — 챌린지 모드 clearPlacedProps 등에서 아지트 배치를 비운다 */
export function clearAzitPlacements(state) {
  if (!state || typeof state !== 'object') return state;
  state.placedProps = [];
  return state;
}

export default {
  BASE_CAT_SCALE,
  CAT_SCALE,
  CAT_STAGE_ANCHOR,
  AZIT_PROP_CATALOG,
  AZIT_SHOP_PROP_CATALOG,
  PROP_SLOTS,
  propSlotGroupOf,
  ensureAzitPropState,
  purchaseAzitProp,
  togglePlacedProp,
  resolvePropPixelPosition,
  getRenderableAzitProps,
  getAzitStageProps,
  getCatRenderMetrics,
  syncAzitStageVisuals,
  mountAzitPropDecorPanel,
  migrateAzitPropsFromDecor,
  clearAzitPlacements,
};
