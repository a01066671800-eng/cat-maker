/* 자동 생성: cat-maker/v2_rebuild/tools/gen_data.py — 직접 고치지 말고 생성기를 고친다. */
// 엔딩 25종 (v12 balance.json 12종 + v4.2 moved_away + v4.3.1 신규 12종 · 판정 규칙은 core/endings_rule.js)
export const ENDINGS = {
  "happy": {
    "title": "따뜻한 이불",
    "art": "room",
    "artM3": "end_happy_home",
    "kind": "happy",
    "hint": "민지의 집 초대를 받아들이고 순응·유대감가 높으면 최우선 — 또는 건강과 기분을 잘 돌보고 아지트에서 지내는 시간이 많은 해",
    "line": "골목 끝에서 만난 사람이, 이제 너의 사람이 되었다. 우산을 씌워 주던 그 손이, 형제 냥이와 함께 너를 기다린다."
  },
  "normal": {
    "title": "동네 명물",
    "art": "lot",
    "artM3": "act_door_greet",
    "kind": "happy",
    "hint": "무사히 52주를 보내면",
    "line": "골목의 모두가 너를 알아본다. 오늘도 잘 살아냈다."
  },
  "wild": {
    "title": "골목의 왕",
    "art": "street",
    "artM3": "rnd_autumn_sunset_roof",
    "kind": "happy",
    "hint": "야생 성향이 330(상한 500의 66%) 이상이면",
    "line": "누구의 것도 아닌, 골목 전체가 너의 영역이다."
  },
  "bad_hunger": {
    "title": "떠난 발자국",
    "art": "alley",
    "artM3": "end_bad_starve",
    "kind": "bad",
    "hint": "사료값이 모자라 굶주린 주가 이어지면",
    "line": "빈 밥그릇만 남았다. 너는 다른 골목으로 걸어갔다."
  },
  "bad_sick": {
    "title": "차가운 밤",
    "art": "vet",
    "artM3": "st_emo_lonely_rain",
    "kind": "bad",
    "hint": "건강이 바닥난 채로 두 주를 보내면",
    "line": "손을 써 보기도 전에, 온기가 떠났다."
  },
  "bad_cold": {
    "title": "한파의 밤",
    "art": "winter",
    "artM3": "end_bad_cold",
    "kind": "bad",
    "hint": "겨울에 무리해서 체력이 바닥나면",
    "line": "겨울이 너무 길었다. 눈 위에 남은 발자국이 이내 지워졌다."
  },
  "hidden": {
    "title": "추억 수집가",
    "art": "lot",
    "artM3": "end_wanderer",
    "kind": "hidden",
    "hint": "추억 앨범(엔딩 컷 제외)을 76% 이상 모으고 사계절을 함께 보내면",
    "line": "사진첩을 한 장씩 넘길 때마다 그날의 냄새가 났다. 봄, 여름, 가을, 겨울—우리는 사계절을 온전히 함께 보냈다."
  },
  "npc_fish": {
    "title": "생선가게 마스코트",
    "art": "fish",
    "artM3": "end_fish_mascot",
    "kind": "npc",
    "hint": "생선가게 할머니와의 인연을 끝까지 쌓으면",
    "line": "할머니의 발밑, 신문지 깐 자리가 이제 네 자리다. 골목의 비린내가 집 냄새가 되었다."
  },
  "npc_conv": {
    "title": "편의점 단골 스타",
    "art": "conv",
    "artM3": "end_conv_star",
    "kind": "npc",
    "hint": "편의점 야간 알바와의 인연을 끝까지 쌓으면",
    "line": "새벽 두 시의 불빛 아래, 알바생과 나누는 인사가 하루의 시작이 되었다. 유리문엔 네 사진이 걸려 있다."
  },
  "npc_vet": {
    "title": "수의사 곁의 조수",
    "art": "vet",
    "artM3": "end_vet_helper",
    "kind": "npc",
    "hint": "동물병원 수의사와의 인연을 끝까지 쌓으면",
    "line": "하얀 가운의 손이 머리를 쓸어 준다. 이제 아픈 곳을 말없이 알아봐 주는 사이가 되었다."
  },
  "boss_street": {
    "title": "최강 길대장",
    "art": "roof",
    "artM3": "end_alley_king",
    "kind": "happy",
    "hint": "공터 대장과 지붕 노장의 인연을 완성하고 평가전을 석권하면 (야생 100 이상)",
    "line": "공터의 대장을 넘어 지붕의 노장까지 인정했다. 이 골목의 가장 높은 자리가 네 것이다."
  },
  "hidden_dad": {
    "title": "🦁 아빠냥이의 비밀 — 전설의 혈통",
    "art": "rooftop",
    "artM3": "end_dad_secret",
    "kind": "hidden",
    "hint": "20주차와 38주차의 복선을 놓치지 않고, 야생 275·호기심 275 이상으로 키우면",
    "line": "노을 진 옥상에서, 멀리서 지켜보던 아빠냥이가 마침내 다가와 코를 맞댔다. 네 아빠는 옛날 이 동네를 지키던 전설의 수호냥이였다."
  },
  "moved_away": {
    "title": "다른 동네로 떠난 길냥이",
    "art": "alley",
    "artM3": "end_depart",
    "kind": "bittersweet",
    "hint": "엽전 0 + 배부름 35 이하 또는 기본 사료·돌봄비 미납이 3주 연속 이어지면 — 사냥놀이·구역 민원으로 회복하세요",
    "line": "살림이 지쳐 버린 어느 아침, 작은 발자국이 다른 골목으로 이어졌다. 소문에 따르면 그곳 볕이 참 좋다고 한다."
  },
  "title_charm_star": {
    "title": "애교 스타",
    "art": "ending",
    "artM3": "end_title_charm_star",
    "kind": "happy",
    "hint": "🌸 애교 대회에서 금상(1위)을 받고 순응 260 이상이면",
    "line": "무대 위에서 고개를 살짝 숙였다. 그날의 애교는 골목 최고 — 금빛 메달이 목에 걸렸다."
  },
  "title_martial_champ": {
    "title": "무술 챔피언",
    "art": "ending",
    "artM3": "end_title_martial_champ",
    "kind": "happy",
    "hint": "🐾 무술제에서 금상(1위)을 받고 야생 260 이상이면",
    "line": "빠른 발놀림과 단단한 체력으로 무술제의 정상을 밟았다. 금빛 트로피가 햇살에 번쩍인다."
  },
  "title_grandslam": {
    "title": "길냥이 왕 그랜드슬램",
    "art": "ending",
    "artM3": "end_title_grandslam",
    "kind": "hidden",
    "hint": "👑 길냥이 왕 우승을 포함해 타이틀전 금상을 2개 이상 받으면",
    "line": "여러 계절의 무대에서 모은 금상이 한자리에 빛난다. 길냥이 왕의 왕관이 가장 눈부시다."
  },
  "legend_hunter": {
    "title": "전설의 사냥꾼",
    "art": "ending",
    "artM3": "end_legend_hunter",
    "kind": "happy",
    "hint": "사냥놀이 S(대성공) 2회 이상 + 야생 240 이상이면",
    "line": "수풀이 흔들리는 순간을 놓치지 않았다. 전설의 사냥꾼은 오늘도 숨을 죽이고 웃는다."
  },
  "alley_detective": {
    "title": "골목 탐정냥",
    "art": "ending",
    "artM3": "end_alley_detective",
    "kind": "happy",
    "hint": "호기심 300 이상 + 영역 확장 구역 대장냥 격파 1회 이상(또는 구역 민원 4회+)이면",
    "line": "이상한 냄새, 낯선 발자국. 골목의 비밀을 모두 꿰뚫은 탐정냥의 수염이 으쓱하다."
  },
  "sleep_monarch": {
    "title": "수면의 제왕",
    "art": "ending",
    "artM3": "end_sleep_monarch",
    "kind": "happy",
    "hint": "담요 꾹꾹이 직접 플레이 성공 4회 이상 + 건강 80 · 기분 80 이상이면 (자동 휴식은 세지 않아요)",
    "line": "구름처럼 폭신한 이불 속에 파묻혀 코까지 덮었다. 오늘의 왕은 꿈나라를 다스린다."
  },
  "rich_azit_butler": {
    "title": "재벌 아지트 집사",
    "art": "ending",
    "artM3": "end_rich_azit_butler",
    "kind": "happy",
    "hint": "아지트 Lv.3 3종(구름 이불·해먹 캣타워·샘물 분수) 모두 보유(또는 소품 6종+) + 엽전 150 이상이면",
    "line": "구름 이불, 해먹 캣타워, 샘물 분수. 반짝이는 아지트에서 집사 냥이가 거만하게 기지개를 켠다."
  },
  "allround_balance": {
    "title": "만능 균형냥",
    "art": "ending",
    "artM3": "end_allround_balance",
    "kind": "happy",
    "hint": "순응·야생·호기심·유대감 네 스탯이 모두 220 이상이면",
    "line": "순응도 야생도 호기심도 유대감도, 어느 하나 빠진 곳 없이 반듯하다. 만능 균형냥의 완성이다."
  },
  "free_wanderer": {
    "title": "자유로운 떠돌이",
    "art": "ending",
    "artM3": "end_free_wanderer",
    "kind": "bittersweet",
    "hint": "야생 240 이상 + 호기심 240 이상 + 유대감 150~300 사이라면",
    "line": "담장 너머 바람 냄새를 따라 길을 나섰다. 누구에게도 묶이지 않은 발끝이 가볍다."
  },
  "happy_chubby": {
    "title": "배부른 뚱냥이",
    "art": "ending",
    "artM3": "end_happy_chubby",
    "kind": "hidden",
    "hint": "특식·간식 5회 이상 + 배부름 90 · 체력 85 이상 (사냥 S 1회 이하)이면",
    "line": "햇살 좋은 마루에 배를 내밀고 뒹굴었다. 오늘은 세상에서 제일 둥글고 행복한 냥이."
  },
  "miser_safe_cat": {
    "title": "구두쇠 금고냥",
    "art": "ending",
    "artM3": "end_miser_safe_cat",
    "kind": "hidden",
    "hint": "엽전 600 이상 모으고 아지트 유료 소품을 하나도 사지 않았으면",
    "line": "반짝이는 엽전 더미 위에 앉았다. 한 푼도 그냥 쓰지 않았더니 아지트 금고가 가득하다."
  },
  "cafe_mascot": {
    "title": "동네 카페 마스코트",
    "art": "ending",
    "artM3": "end_cafe_mascot",
    "kind": "happy",
    "hint": "유대감 350 이상 + 순응 250 이상 + 꽃향기 젤리·특식 2회 이상이면",
    "line": "카페 창가 자리는 늘 네 자리. 꽃향기를 품은 냥이가 손님들의 커피보다 달콤하다."
  }
};

export const ENDING_IDS = Object.keys(ENDINGS);

export function endingInfo(id) {
  return ENDINGS[id] || ENDINGS.normal;
}

export default ENDINGS;
