/* 자동 생성: cat-maker/v2_rebuild/tools/gen_data.py — 직접 고치지 말고 생성기를 고친다. */
// 엔딩 12종 (v12 balance.json endings 그대로 · 판정 규칙은 core/endings_rule.js)
export const ENDINGS = {
  "happy": {
    "title": "따뜻한 이불",
    "art": "room",
    "artM3": "end_happy_home",
    "kind": "happy",
    "hint": "민지의 집 초대를 받아들이고 순응·유대가 높으면 최우선 — 또는 건강과 기분을 잘 돌보고 아지트에서 지내는 시간이 많은 해",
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
    "hint": "야생 성향이 360(상한 500의 72%) 이상이면",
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
    "hint": "추억 앨범(엔딩 컷 제외)을 80% 이상 모으고 사계절을 함께 보내면",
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
    "hint": "20주차와 38주차의 복선을 놓치지 않고, 야성 275·호기심 275 이상으로 키우면",
    "line": "노을 진 옥상에서, 멀리서 지켜보던 아빠냥이가 마침내 다가와 코를 맞댔다. 네 아빠는 옛날 이 동네를 지키던 전설의 수호냥이였다."
  },
  // v4.2 — 살림 위기(파산·방치) 3주 연속 → '다른 동네 소문' 아련한 엔딩 (moved_away_v42.js)
  "moved_away": {
    "title": "다른 동네로 떠난 길냥이",
    "art": "alley",
    "artM3": "end_depart",
    "kind": "bittersweet",
    "hint": "엽전 0 + 배부름 35 이하 또는 기본 사료·돌봄비 미납이 3주 연속 이어지면 — 사냥놀이·구역 민원으로 회복하세요",
    "line": "살림이 지쳐 버린 어느 아침, 작은 발자국이 다른 골목으로 이어졌다. 소문에 따르면 그곳 볕이 참 좋다고 한다."
  }
};

export const ENDING_IDS = Object.keys(ENDINGS);

export function endingInfo(id) {
  return ENDINGS[id] || ENDINGS.normal;
}

export default ENDINGS;
