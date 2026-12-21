// accessories_data.js — 고양이 액세서리 8종 데이터 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 고양이 액세서리 8종 데이터 (accessories_data.js)
 * - 슬롯(slot), 해금 조건(unlockCondition), 가격(price), 스탯 보너스(statBonus), 스테이지 오버레이 좌표(stageAnchor) 포함
 */
export const ACCESSORIES_DATA = [
  {
    id: "acc_bell_ribbon",
    name: "방울 리본",
    slot: "neck",
    icon: "🎀",
    image: null,
    price: 45,
    unlockCondition: { type: "week", value: 1, label: "기본 해금 (1주차부터 구매 가능)" },
    statBonus: { bond: 10, charm: 3 },
    description: "걸을 때마다 작고 맑은 방울 소리가 울리는 분홍 리본입니다.",
    stageAnchor: { xPct: 50, yPct: 62, scale: 1.0, rotateDeg: 0 }
  },
  {
    id: "acc_red_scarf",
    name: "빨간 목도리",
    slot: "neck",
    icon: "🧣",
    image: null,
    price: 60,
    unlockCondition: { type: "bond", value: 100, label: "유대감 100 이상 달성" },
    statBonus: { bond: 15, stamina: 2 },
    description: "쌀쌀한 바람에도 아지트 밖 산책이 든든해지는 손뜨개 목도리입니다.",
    stageAnchor: { xPct: 50, yPct: 64, scale: 1.08, rotateDeg: -4 }
  },
  {
    id: "acc_cherry_pin",
    name: "벚꽃 핀",
    slot: "head",
    icon: "🌸",
    image: null,
    price: 75,
    unlockCondition: { type: "season", value: "spring", label: "봄 계절 방문 시 해금" },
    statBonus: { charm: 4, curiosity: 10 },
    description: "귀 옆 털에 살짝 꽂아주는 연분홍 한지 벚꽃 머리핀입니다.",
    stageAnchor: { xPct: 57, yPct: 33, scale: 0.92, rotateDeg: 12 }
  },
  {
    id: "acc_straw_hat",
    name: "밀짚모자",
    slot: "head",
    icon: "👒",
    image: null,
    price: 85,
    unlockCondition: { type: "season", value: "summer", label: "여름 계절 또는 바닷가 방문 시 해금" },
    statBonus: { stamina: 4, wild: 10 },
    description: "뜨거운 햇살을 가려주는 작은 고양이 전용 밀짚모자입니다.",
    stageAnchor: { xPct: 50, yPct: 26, scale: 1.15, rotateDeg: -6 }
  },
  {
    id: "acc_maple_brooch",
    name: "단풍 브로치",
    slot: "chest",
    icon: "🍁",
    image: null,
    price: 100,
    unlockCondition: { type: "season", value: "autumn", label: "가을 계절 방문 시 해금" },
    statBonus: { curiosity: 20, bond: 15 },
    description: "붉은 단풍잎을 닮은 자수 브로치로 가을 분위기를 더해줍니다.",
    stageAnchor: { xPct: 44, yPct: 67, scale: 0.9, rotateDeg: -10 }
  },
  {
    id: "acc_pompom_beanie",
    name: "털방울 모자",
    slot: "head",
    icon: "🧶",
    image: null,
    price: 110,
    unlockCondition: { type: "season", value: "winter", label: "겨울 계절 방문 시 해금" },
    statBonus: { stamina: 5, bond: 15 },
    description: "보송보송한 털방울이 달린 포근한 겨울 니트 모자입니다.",
    stageAnchor: { xPct: 50, yPct: 27, scale: 1.1, rotateDeg: 4 }
  },
  {
    id: "acc_starlight_scarf",
    name: "별빛 스카프",
    slot: "neck",
    icon: "✨",
    image: null,
    price: 140,
    unlockCondition: { type: "stat", key: "curiosity", value: 275, label: "호기심 275 이상 달성" },
    statBonus: { curiosity: 25, charm: 4, bond: 10 },
    description: "밤 산책의 은하수를 수놓은 듯 은은하게 빛나는 실크 스카프입니다.",
    stageAnchor: { xPct: 50, yPct: 63, scale: 1.1, rotateDeg: 2 }
  },
  {
    id: "acc_golden_crown",
    name: "황금 왕관",
    slot: "head",
    icon: "👑",
    image: null,
    price: 150,
    unlockCondition: { type: "bond", value: 425, label: "유대감 425 이상 또는 엔딩 1회 달성" },
    statBonus: { charm: 6, bond: 25, wild: 15 },
    description: "동네 골목의 진정한 주인공에게 어울리는 작은 황금 왕관입니다.",
    stageAnchor: { xPct: 50, yPct: 24, scale: 1.05, rotateDeg: 0 }
  },
  // v4.1 — 눈/얼굴·꽃관·등/어깨까지 몸 부위별 수채화 SVG 파츠로 실제 착용
  {
    id: "acc_round_glasses",
    name: "동글 안경",
    slot: "face",
    icon: "👓",
    image: null,
    price: 70,
    unlockCondition: { type: "week", value: 1, label: "기본 해금 (1주차부터 구매 가능)" },
    statBonus: { curiosity: 12, charm: 2 },
    description: "동그란 렌즈 너머로 골목 구석구석을 살피는 똑똑한 고양이 안경입니다.",
    stageAnchor: { xPct: 50, yPct: 34, scale: 0.95, rotateDeg: 0 }
  },
  {
    id: "acc_flower_crown",
    name: "봄꽃 화관",
    slot: "head",
    icon: "💐",
    image: null,
    price: 95,
    unlockCondition: { type: "season", value: "spring", label: "봄 계절 방문 시 해금" },
    statBonus: { charm: 5, bond: 14 },
    description: "봄바람에 흩날리는 벚꽃과 민들레를 엮은 사랑스러운 화관입니다.",
    stageAnchor: { xPct: 50, yPct: 22, scale: 1.08, rotateDeg: 0 }
  },
  {
    id: "acc_shoulder_cape",
    name: "노을빛 어깨 망토",
    slot: "back",
    icon: "🧥",
    image: null,
    price: 120,
    unlockCondition: { type: "bond", value: 200, label: "유대감 200 이상 달성" },
    statBonus: { wild: 10, stamina: 3 },
    description: "어깨에 가볍게 걸쳐 입는 노을빛 망토. 골목의 바람을 가뿐히 이깁니다.",
    stageAnchor: { xPct: 44, yPct: 40, scale: 1.12, rotateDeg: 0 }
  }
];

export function getAccessoryById(id) {
  return ACCESSORIES_DATA.find((item) => item.id === id) || null;
}

export function isAccessoryUnlocked(accessory, gameState = {}) {
  const cond = accessory?.unlockCondition;
  if (!cond) return true;
  if (cond.type === "week") return (gameState.week || 1) >= cond.value;
  if (cond.type === "bond") return (gameState.stats?.bond || 0) >= cond.value || (gameState.endingsCount || 0) >= 1;
  if (cond.type === "stat") return (gameState.stats?.[cond.key] || 0) >= cond.value;
  if (cond.type === "season") {
    const visited = gameState.visitedSeasons || [gameState.season];
    return visited.includes(cond.value) || (cond.value === "summer" && gameState.visitedNodes?.includes("seaside"));
  }
  return false;
}
