// shop_npc_extra_data.js — 상점 확장 아이템 12종 + 신규 단골 NPC 대사 8개 (알밤2호(@albam2ho9)님 비서 모듈 원문)
// ============================================================================
// 2. 상점 확장 아이템 12종 (아지트 꾸미기 소품 6종 + 특별 간식/장난감 6종)
// ============================================================================
export const SHOP_ITEMS_EXTRA = [
  // --- 아지트 꾸미기 소품 6종 (category: "decor") ---
  {
    id: "decor_hanji_lamp",
    category: "decor",
    name: "한지 달빛 무드등",
    price: 130,
    statDelta: { bond: 4, obedience: 2 },
    moodDelta: 10,
    description: "은은한 노란빛이 아지트 밤을 포근하게 밝혀 주는 작은 한지 등."
  },
  {
    id: "decor_cat_tower_mini",
    category: "decor",
    name: "원목 2단 나무 전망대",
    price: 150,
    upgradeChain: "tower",
    tier: 2,
    statDelta: { wild: 5, stamina: 5 },
    moodDelta: 12,
    description: "처마보다 한 뼘 높이에서 골목을 내려다보기 좋은 튼튼한 편백나무 쉼터. (놀이터 Lv.2) · 구매 즉시 야생 +5 · 체력 +5 · 기분 +12 · 보유 효과: 직접 성공(S·A·B) 성장 보너스 +1"
  },
  {
    id: "decor_knitted_rug",
    category: "decor",
    name: "손뜨개 체크 방석",
    price: 65,
    upgradeChain: "bed",
    tier: 2,
    statDelta: { obedience: 4, stamina: 6 },
    moodDelta: 8,
    description: "골목 할머니 스타일의 포근한 털실 방석. 낮잠 효율이 올라간다. (잠자리 Lv.2) · 구매 즉시 순응 +4 · 체력 +6 · 기분 +8 · 보유 효과: 휴식/산책 체력 회복 +3 · 주간 시작 기분 +2"
  },
  {
    id: "decor_ceramic_fountain",
    category: "decor",
    name: "도자기 물레 급수기",
    price: 145,
    upgradeChain: "bowl",
    tier: 2,
    statDelta: { curiosity: 4, stamina: 8 },
    moodDelta: 10,
    description: "맑은 물이 졸졸 흘러 호기심과 수분 섭취를 동시에 채워 주는 그릇. (밥·물 Lv.2) · 구매 즉시 호기심 +4 · 체력 +8 · 기분 +10 · 보유 효과: 주간 결산 배부름 회복 +6 · 청결 회복 +4"
  }, 
  // --- v4.3 아지트 3단계 업그레이드 Lv.3 신상 소품 3종 (새 수채화 투명 WebP) ---
  {
    id: "decor_cloud_blanket",
    category: "decor",
    name: "구름 극세사 이불",
    price: 250,
    upgradeChain: "bed",
    tier: 3,
    statDelta: { bond: 10, stamina: 12 },
    moodDelta: 20,
    description: "포근한 크림·살구빛 둥근 극세사 이불 쿠션. (잠자리 Lv.3) · 구매 즉시 유대감 +10 · 체력 +12 · 기분 +20 · 보유 효과: 휴식/산책 체력 회복 +5 · 주간 시작 기분 +4"
  },
  {
    id: "decor_hammock_tower",
    category: "decor",
    name: "해먹 캣타워",
    price: 340,
    upgradeChain: "tower",
    tier: 3,
    statDelta: { wild: 9, stamina: 10 },
    moodDelta: 18,
    description: "원목 3단 캣타워 + 천 해먹 + 스크래처. (놀이터 Lv.3) · 구매 즉시 야생 +9 · 체력 +10 · 기분 +18 · 보유 효과: 직접 성공(S·A·B) 성장 보너스 +2"
  },
  {
    id: "decor_spring_fountain",
    category: "decor",
    name: "샘물 분수",
    price: 290,
    upgradeChain: "bowl",
    tier: 3,
    statDelta: { curiosity: 9, stamina: 11 },
    moodDelta: 18,
    description: "이끼 돌과 도자기 2단 작은 분수 급수기. (밥·물 Lv.3) · 구매 즉시 호기심 +9 · 체력 +11 · 기분 +18 · 보유 효과: 주간 결산 배부름 회복 +10 · 청결 회복 +6"
  },
  {
    id: "decor_catgrass_pot",
    category: "decor",
    name: "싱싱한 캣그라스 화분",
    price: 45,
    statDelta: { curiosity: 5, bond: 3 },
    moodDelta: 7,
    description: "처마 아래 양지에 두면 기분 전환과 소화 모두에 좋은 초록빛 새싹 화분."
  },
  {
    id: "decor_wind_chime",
    category: "decor",
    name: "물고기 놋쇠 풍경",
    price: 85,
    statDelta: { curiosity: 6, bond: 4 },
    moodDelta: 9,
    description: "처마 끝에 매달면 바람이 불 때마다 맑게 울려 아지트에 여름바람을 불러온다."
  },

  // --- 특별 간식 / 장난감 6종 (category: "consumable" | "toy") ---
  {
    id: "item_salmon_steak",
    category: "consumable",
    name: "동결건조 연어 큐브",
    price: 55,
    statDelta: { bond: 5, wild: 2 },
    staminaHeal: 25,
    moodDelta: 15,
    fullDelta: 24,
    neglectRecover: 1,
    specialMeal: true,
    description: "고단백 프리미엄 특식 — 기분·유대감·배부름↑ · 방치 -1주 회복."
  },
  {
    id: "item_goat_milk",
    category: "consumable",
    name: "따뜻한 산양유 팩",
    price: 35,
    statDelta: { obedience: 4, bond: 4 },
    staminaHeal: 20,
    moodDelta: 12,
    fullDelta: 20,
    neglectRecover: 1,
    specialMeal: true,
    description: "속을 편하게 채우는 영양 특식 — 기분·유대감·배부름↑ · 방치 -1주 회복."
  },
  {
    id: "item_catnip_ball",
    category: "consumable",
    name: "천연 개박하 캔디볼",
    price: 90,
    statDelta: { curiosity: 6, wild: 4 },
    staminaHeal: 15,
    moodDelta: 20,
    fullDelta: 15,
    neglectRecover: 1,
    specialMeal: true,
    description: "기분 최고조 캣닢 특식 — 호기심·배부름↑ · 방치 -1주 회복."
  },
  // --- v4.3 대회·대결 준비 버프 간식 2종 (사용 시 state.activeBuffs 활성 → 한 판 끝나면 자동 소모) ---
  {
    id: "item_catnip_churu",
    category: "consumable",
    name: "매운 캣닢 츄르",
    price: 60,
    icon: "⚡",
    moodDelta: 6,
    fullDelta: 14,
    statDelta: { wild: 2 },
    buff: "fight",
    buffPercent: 15,
    description: "다음 영역 다툼·타이틀전(무술제) 공격/파워 +15%! 1판 끝나면 자동 소모."
  },
  {
    id: "item_flower_jelly",
    category: "consumable",
    name: "꽃향기 젤리 간식",
    price: 60,
    icon: "🌸",
    moodDelta: 8,
    fullDelta: 12,
    statDelta: { bond: 2 },
    buff: "charm",
    buffPercent: 15,
    description: "다음 타이틀전(애교 대회·길냥이 왕) 총점 파워 +15%! 1판 끝나면 자동 소모."
  },
  {
    id: "toy_pheasant_wand",
    category: "toy",
    name: "꿩 깃털 낚싯대",
    price: 70,
    statDelta: { wild: 6, curiosity: 5 },
    staminaHeal: -5,
    moodDelta: 18,
    description: "진짜 새처럼 날아다니는 듯한 탄력으로 사냥 본능을 깨우는 장난감."
  },
  {
    id: "toy_wool_mouse",
    category: "toy",
    name: "방울 달린 양모 쥐돌이",
    price: 45,
    statDelta: { curiosity: 6, obedience: 2 },
    staminaHeal: -3,
    moodDelta: 14,
    description: "톡 건드릴 때마다 작은 방울이 딸랑거리는 아지트 인기 만점 인형."
  },
  {
    id: "toy_laser_pointer",
    category: "toy",
    name: "미니 별빛 포인터",
    price: 110,
    statDelta: { curiosity: 8, wild: 4 },
    staminaHeal: -6,
    moodDelta: 16,
    description: "벽과 바닥을 오가는 붉은 점을 쫓느라 시간 가는 줄 모르는 밤놀이 필수템."
  }
];

// ============================================================================
// 3. 신규 단골 NPC 2명 심화 대사 8개 (찻집 주인 4단계 + 등대지기 4단계)
// ============================================================================
export const NPC_DIALOGUES_EXTRA = [
  // --- 찻집 주인 (tea_master) ---
  {
    id: "NPC_TEA_LV1",
    npcId: "tea_master",
    npcName: "찻집 주인",
    affectionLevel: 1,
    minBond: 0,
    line: "어머, 마당에 고양이 손님이 오셨네. 놀라지 않게 조용히 차나 마셔야겠다. 편히 쉬다 가렴."
  },
  {
    id: "NPC_TEA_LV2",
    npcId: "tea_master",
    npcName: "찻집 주인",
    affectionLevel: 2,
    minBond: 20,
    line: "요즘은 네가 댓돌에 앉아 있어야 찻집 풍경이 완성되는 것 같아. 따뜻한 물 한 그릇 따로 떠 놓았단다."
  },
  {
    id: "NPC_TEA_LV3",
    npcId: "tea_master",
    npcName: "찻집 주인",
    affectionLevel: 3,
    minBond: 40,
    line: "손님들이 우리 찻집 마스코트 보러 온다고 할 정도야. 빗소리 들리는 날엔 평상 끝 방석 네 자리로 비워 둘게."
  },
  {
    id: "NPC_TEA_LV4",
    npcId: "tea_master",
    npcName: "찻집 주인",
    affectionLevel: 4,
    minBond: 65,
    line: "계절이 몇 번이나 바뀌어도 변함없이 찾아와 줘서 고마워. 네가 어디로 가든 이 한옥 마당은 언제나 네 쉼터야."
  },

  // --- 등대지기 (lighthouse_keeper) ---
  {
    id: "NPC_SEA_LV1",
    npcId: "lighthouse_keeper",
    npcName: "등대지기",
    affectionLevel: 1,
    minBond: 0,
    line: "오호, 이 거센 바닷바람을 뚫고 방파제까지 올라왔구나. 파도 높으니 너무 끝까지는 가지 말아라."
  },
  {
    id: "NPC_SEA_LV2",
    npcId: "lighthouse_keeper",
    npcName: "등대지기",
    affectionLevel: 2,
    minBond: 20,
    line: "오늘도 물때 맞춰 순찰 돌러 나왔냐? 내가 방금 건진 녀석 중에 제일 작은 걸로 하나 골라 놨지."
  },
  {
    id: "NPC_SEA_LV3",
    npcId: "lighthouse_keeper",
    npcName: "등대지기",
    affectionLevel: 3,
    minBond: 40,
    line: "밤새 등대 불빛 지키다 보면 외로울 때가 있는데, 초소 문 앞에서 네가 야옹 하고 울어 주면 그렇게 든든할 수가 없어."
  },
  {
    id: "NPC_SEA_LV4",
    npcId: "lighthouse_keeper",
    npcName: "등대지기",
    affectionLevel: 4,
    minBond: 65,
    line: "허허, 이젠 이 방파제의 진짜 수호자는 나보다 너 같구나. 어떤 폭풍이 와도 우리 둘이 같이 버티면 끄떡없을 거다!"
  }
];
