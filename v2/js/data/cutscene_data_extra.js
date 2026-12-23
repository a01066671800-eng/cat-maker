// cutscene_data_extra.js — 추가 비주얼 노벨풍 컷신 4종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 추가 비주얼 노벨풍 컷신 데이터 4종 (CUTSCENE_DATA_EXTRA)
 * - 구조: id, title, triggerCondition, bgm, lines[] (speaker, expr, text, fx)
 */
export const CUTSCENE_DATA_EXTRA = {
  // =========================================================================
  // ⑦ 한옥 찻집 처마 밑 비 오는 오후
  // =========================================================================
  CS_07_TEAHOUSE_RAIN: {
    id: "CS_07_TEAHOUSE_RAIN",
    title: "처마 끝 빗방울과 따뜻한 찻잔",
    triggerCondition: "visitedNodes.includes('teahouse') && weather === 'rain' && npcAffinity.teahouse_owner >= 2",
    bgm: "bgm_rainy_hanok_gayageum",
    lines: [
      {
        speaker: "내레이션",
        expr: "calm",
        text: "갑작스레 쏟아진 소나기를 피해 한옥 찻집 처마 밑으로 뛰어들었다. 기왓장을 두드리는 빗소리가 마당 가득 번진다.",
        fx: { fade: "in_slow", shake: "none", sfx: "sfx_rain_on_roof" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "curious",
        text: "냐아~ (방울져 떨어지는 처마 끝 빗물을 앞발로 톡 건드려 보더니, 이내 따뜻한 평상 끝 쪽을 기웃거린다.)",
        fx: { fade: "none", shake: "none", sfx: "sfx_water_drop" }
      },
      {
        speaker: "찻집 주인",
        expr: "bliss",
        text: "어머, 작은 손님도 비를 피하러 왔나 보네. 젖은 털 식을까 봐 말린 수건이랑 따뜻한 보리차 한 잔 내왔단다.",
        fx: { fade: "none", shake: "none", sfx: "sfx_teacup_clink" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "bliss",
        text: "그르릉… (수건 위로 쏙 파고들더니 찻집 주인의 손등에 살짝 이마를 비빈다. 구수한 찻잎 향이 코끝을 감싼다.)",
        fx: { fade: "none", shake: "none", sfx: "sfx_cat_purr_soft" }
      },
      {
        speaker: "내레이션",
        expr: "bliss",
        text: "빗소리 너머로 번지는 온기. 낯선 골목에도 마음을 누일 수 있는 처마가 하나 더 늘어난 오후였다.",
        fx: { fade: "out_slow", shake: "none", sfx: "sfx_wind_chime" }
      }
    ]
  },

  // =========================================================================
  // ⑧ 바닷가 방파제 첫 노을 산책
  // =========================================================================
  CS_08_SEASIDE_SUNSET: {
    id: "CS_08_SEASIDE_SUNSET",
    title: "붉게 물든 방파제, 바다를 본 날",
    triggerCondition: "visitedNodes.includes('seaside') && timeOfDay === 'sunset' && stats.curiosity >= 200",
    bgm: "bgm_seaside_horizon",
    lines: [
      {
        speaker: "내레이션",
        expr: "curious",
        text: "처음 밟아보는 바닷가 방파제. 수평선 끝까지 번진 주홍빛 노을 아래로 하얀 파도가 부서진다.",
        fx: { fade: "in_slow", shake: "none", sfx: "sfx_ocean_waves" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "scared",
        text: "끼약?! 아니, 먀앙! (머리 위를 스쳐 가는 갈매기 소리에 귀를 쫑긋 세우며 바위 뒤로 살짝 몸을 숨긴다.)",
        fx: { fade: "none", shake: "light", sfx: "sfx_seagull_cry" }
      },
      {
        speaker: "등대지기",
        expr: "calm",
        text: "허허, 녀석 눈이 휘둥그레졌구나. 저 갈매기들은 배가 부르면 먼저 시비 안 걸어. 자, 바람 맞으며 저 불빛 좀 보렴.",
        fx: { fade: "none", shake: "none", sfx: "sfx_lighthouse_bell" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "proud",
        text: "냐옹! (바닷바람에 수염을 흩날리며 등대 꼭대기 불빛을 향해 당당하게 앞발을 딛는다.)",
        fx: { fade: "none", shake: "none", sfx: "sfx_breeze_whoosh" }
      },
      {
        speaker: "내레이션",
        expr: "bliss",
        text: "동네 골목을 벗어나 마주한 더 넓은 세상. 바닷바람 냄새가 작은 고양이의 가슴에 오래 남았다.",
        fx: { fade: "out_slow", shake: "none", sfx: "sfx_ocean_waves" }
      }
    ]
  },

  // =========================================================================
  // ⑨ 밤 벚꽃 아래 첫 자유 산책
  // =========================================================================
  CS_09_SPRING_NIGHT: {
    id: "CS_09_SPRING_NIGHT",
    title: "별빛과 벚꽃 잎이 흩날리던 밤",
    triggerCondition: "season === 'spring' && stats.bond >= 300 && stats.wild >= 175",
    bgm: "bgm_spring_night_waltz",
    lines: [
      {
        speaker: "내레이션",
        expr: "calm",
        text: "가로등 불빛 아래 연분홍 벚꽃이 눈처럼 내리는 밤. 오늘은 목줄도, 조바심도 잠시 내려놓은 첫 자유 산책이다.",
        fx: { fade: "in_slow", shake: "none", sfx: "sfx_night_breeze" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "bliss",
        text: "냐아앙~ (공중에 흩날리는 꽃잎을 쫓아 가볍게 도약하더니, 착지한 뒤 곧장 뒤를 돌아보며 발걸음을 맞춘다.)",
        fx: { fade: "none", shake: "none", sfx: "sfx_soft_paw_jump" }
      },
      {
        speaker: "내레이션",
        expr: "emotional",
        text: "어디로든 달려갈 수 있는 밤인데도, 녀석은 늘 두세 걸음 앞에서 멈춰 서서 내가 따라오는지 확인한다.",
        fx: { fade: "none", shake: "none", sfx: "sfx_sparkle_chime" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "proud",
        text: "꾸르릉… 냐! (코끝에 내려앉은 꽃잎 한 장을 털어내지도 않고, 의기양양하게 꼬리를 바짝 세워 보인다.)",
        fx: { fade: "white_flash", shake: "none", sfx: "sfx_kitten_happy_chirp" }
      },
      {
        speaker: "내레이션",
        expr: "bliss",
        text: "길고양이의 자유와 집고양이의 다정함이 나란히 걷던 봄밤. 세상의 모든 골목이 두 사람에게 환하게 열려 있었다.",
        fx: { fade: "out_slow", shake: "none", sfx: null }
      }
    ]
  },

  // =========================================================================
  // ⑩ 2회차 이상 히든 컷신 — 아빠냥이가 남긴 오래된 목걸이/편지
  // =========================================================================
  CS_10_HIDDEN_LETTER: {
    id: "CS_10_HIDDEN_LETTER",
    title: "낡은 방울 목걸이와 오래된 편지",
    triggerCondition: "playthroughCount >= 2 && storyFlags.daddyCatSecretFound === true && stats.bond >= 375",
    bgm: "bgm_nostalgic_musicbox",
    lines: [
      {
        speaker: "내레이션",
        expr: "curious",
        text: "아지트 구석 낡은 나무 상자 밑에서, 녹슨 작은 방울이 달린 가죽 목걸이와 빛바랜 쪽지 한 장을 발견했다. 상점에서 사는 장식이 아닌, 아빠냥이가 남긴 오래된 유품이다.",
        fx: { fade: "in_slow", shake: "none", sfx: "sfx_box_creak" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "emotional",
        text: "…냐? (익숙한 냄새가 배어 있는지, 목걸이 방울에 코를 대고 한참 동안 미동도 없이 서 있다.)",
        fx: { fade: "none", shake: "none", sfx: "sfx_tiny_bell_ring" }
      },
      {
        speaker: "내레이션",
        expr: "emotional",
        text: "비에 번진 글씨로 적힌 짧은 메모. '가장 추운 겨울을 건너온 내 아이를 지켜준다면, 그 계절의 복을 모두 당신께.'",
        fx: { fade: "none", shake: "none", sfx: "sfx_paper_rustle" }
      },
      {
        speaker: "{CAT_NAME}",
        expr: "bliss",
        text: "그르릉… 냐앙. (쪽지 위로 조심스레 앞발을 얹고, 마치 오래된 약속을 확인하듯 다정하게 눈을 감았다 뜬다.)",
        fx: { fade: "white_flash", shake: "none", sfx: "sfx_warm_chime" }
      },
      {
        speaker: "내레이션",
        expr: "emotional",
        text: "우연이라 믿었던 첫 만남 뒤에는, 누군가 간절히 빌었던 작은 바람이 숨어 있었는지도 모른다.",
        fx: { fade: "out_slow", shake: "none", sfx: "sfx_tiny_bell_ring" }
      }
    ]
  }
};
