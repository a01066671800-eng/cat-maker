// cutscene_data.js — 비주얼 노벨풍 컷신 6종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
// 8차 통합: CS_01~CS_06 3컷씩 전용 삽화(bg_cs01_cut1 ~ bg_cs06_cut3 · 18장)를 각 컷에 1:1 연결.
/**
 * 〈길냥이 메이커〉 비주얼 노벨풍 컷신 시퀀스 데이터 (총 6종)
 * - effect 필드:
 *   - fade: "in_slow" | "out_slow" | "white_flash" | "black_in"
 *   - shake: "none" | "light" | "heavy"
 *   - bgm: 재생/전환할 BGM 트랙 키
 *   - sfx: 단발 효과음 키
 *   - expression: 캐릭터 표정/자세 ("scared" | "curious" | "bliss" | "fierce" | "proud" | "emotional")
 * - bg: art_map.js CUTSCENE_BG 의 `cs0N_cutM` 키 → assets/art/bg/bg_cs0N_cutM.webp
 */
export const CUTSCENE_DATA = {
  // =========================================================================
  // ① 첫 만남 (1주차 도입)
  // =========================================================================
  CUTSCENE_01_FIRST_MEETING: {
    id: "CUTSCENE_01_FIRST_MEETING",
    title: "비 개인 골목, 첫 번째 눈맞춤",
    triggerCondition: "week === 1",
    frames: [
      {
        cut: 1,
        bg: "cs01_cut1",
        speaker: "내레이션",
        text: "비가 막 그친 늦봄의 저녁, 젖은 골목 어귀 종이상자 틈에서 작은 부스럭거림이 들렸다.",
        expression: "hidden",
        effects: { fade: "in_slow", shake: "none", bgm: "bgm_quiet_alley", sfx: "sfx_rain_drip" }
      },
      {
        cut: 2,
        bg: "cs01_cut2",
        speaker: "{CAT_NAME}",
        text: "…삐약? 아니, 냐아… (젖은 털을 잔뜩 부풀린 채 경계 섞인 눈빛으로 올려다본다.)",
        expression: "scared",
        effects: { fade: "none", shake: "light", bgm: "bgm_quiet_alley", sfx: "sfx_kitten_mew_weak" }
      },
      {
        cut: 3,
        bg: "cs01_cut3",
        speaker: "내레이션",
        text: "조심스레 내민 손등 위로, 차가운 빗방울을 머금은 작은 코끝이 망설이듯 스쳤다. 그렇게 길 위에서 시작된 작은 인연. 앞으로 함께할 52주의 첫 페이지가 열렸다.",
        expression: "curious",
        effects: { fade: "out_slow", shake: "none", bgm: "bgm_warm_piano_intro", sfx: "sfx_soft_chime" }
      }
    ]
  },

  // =========================================================================
  // ② 첫 골골송 (유대감 돌파)
  // =========================================================================
  CUTSCENE_02_FIRST_PURR: {
    id: "CUTSCENE_02_FIRST_PURR",
    title: "처음 들려준 작은 엔진 소리",
    triggerCondition: "stats.bond >= 175",
    frames: [
      {
        cut: 1,
        bg: "cs02_cut1",
        speaker: "내레이션",
        text: "노을빛이 스며든 아지트. 언제나 한 뼘 거리를 두던 녀석이 오늘은 먼저 발치까지 걸어왔다.",
        expression: "calm",
        effects: { fade: "in_slow", shake: "none", bgm: "bgm_cozy_evening", sfx: null }
      },
      {
        cut: 2,
        bg: "cs02_cut2",
        speaker: "{CAT_NAME}",
        text: "그르릉… 그르르릉… (담요 방석 위에 둥글게 몸을 말고, 작고 규칙적인 진동을 울린다.)",
        expression: "bliss",
        effects: { fade: "none", shake: "none", bgm: "bgm_cozy_evening", sfx: "sfx_cat_purr_loop" }
      },
      {
        cut: 3,
        bg: "cs02_cut3",
        speaker: "내레이션",
        text: "손끝으로 전해지는 따스한 고동. '이제 네 곁이 제일 안전해'라는 고양이만의 가장 솔직한 고백이었다.",
        expression: "bliss",
        effects: { fade: "white_flash", shake: "none", bgm: "bgm_heartwarming", sfx: "sfx_sparkle_chime" }
      }
    ]
  },

  // =========================================================================
  // ③ 여름 장마 위기 (중반 시련)
  // =========================================================================
  CUTSCENE_03_MONSOON_CRISIS: {
    id: "CUTSCENE_03_MONSOON_CRISIS",
    title: "거센 빗줄기 속의 시험",
    triggerCondition: "week >= 20 && week <= 24",
    frames: [
      {
        cut: 1,
        bg: "cs03_cut1",
        speaker: "내레이션",
        text: "사흘째 그치지 않는 폭우. 익숙했던 골목의 배수로가 넘치며 아지트 문턱까지 물이 차올랐다!",
        expression: "scared",
        effects: { fade: "black_in", shake: "heavy", bgm: "bgm_tension_storm", sfx: "sfx_thunder_crack" }
      },
      {
        cut: 2,
        bg: "cs03_cut2",
        speaker: "{CAT_NAME}",
        text: "캬아악—! (빗소리에 묻히지 않으려는 듯, 높고 날카로운 울음을 터뜨리며 높은 담장을 바라본다.)",
        expression: "fierce",
        effects: { fade: "none", shake: "heavy", bgm: "bgm_tension_storm", sfx: "sfx_rain_heavy" }
      },
      {
        cut: 3,
        bg: "cs03_cut3",
        speaker: "내레이션",
        text: "비바람을 뚫고 다다른 비닐 지붕 아래. 거친 숨을 몰아쉬면서도 눈빛만큼은 아직 꺼지지 않았다. 폭풍우를 견뎌낸 작은 몸은 어제보다 한 뼘 더 단단해져 있었다.",
        expression: "proud",
        effects: { fade: "out_slow", shake: "light", bgm: "bgm_hope_after_rain", sfx: "sfx_morning_bird" }
      }
    ]
  },

  // =========================================================================
  // ④ 평가전 / 동네 영역 결전 직전 (36~40주 클라이맥스)
  // =========================================================================
  CUTSCENE_04_BEFORE_TRIAL: {
    id: "CUTSCENE_04_BEFORE_TRIAL",
    title: "노을 진 담벼락, 결정의 순간",
    triggerCondition: "week === 38",
    frames: [
      {
        cut: 1,
        bg: "cs04_cut1",
        speaker: "내레이션",
        text: "가을 노을이 골목을 붉게 물들이는 시각. 그동안 스쳐 갔던 모든 시선과 발자국이 이 담벼락 위에 모였다.",
        expression: "determined",
        effects: { fade: "in_slow", shake: "none", bgm: "bgm_climax_build", sfx: "sfx_wind_whoosh" }
      },
      {
        cut: 2,
        bg: "cs04_cut2",
        speaker: "{CAT_NAME}",
        text: "……야옹. (꼬리를 곧게 세우고, 흔들림 없는 눈동자로 앞을 응시한다.)",
        expression: "fierce",
        effects: { fade: "none", shake: "light", bgm: "bgm_climax_build", sfx: "sfx_heartbeat_low" }
      },
      {
        cut: 3,
        bg: "cs04_cut3",
        speaker: "내레이션",
        text: "누군가의 보살핌 속에서 자랐든, 홀로 길을 헤쳐 왔든. 지금 이 순간, 너만의 이야기가 증명될 시간이다.",
        expression: "proud",
        effects: { fade: "white_flash", shake: "none", bgm: "bgm_climax_main", sfx: "sfx_dramatic_hit" }
      }
    ]
  },

  // =========================================================================
  // ⑤ 아빠냥이의 비밀 (체인 4 회수 컷신)
  // =========================================================================
  CUTSCENE_05_FATHER_SECRET: {
    id: "CUTSCENE_05_FATHER_SECRET",
    title: "오래된 청동 방울의 주인",
    triggerCondition: "storyFlags.FATHER_LEGACY_INHERITED === true",
    frames: [
      {
        cut: 1,
        bg: "cs05_cut3",
        speaker: "내레이션",
        text: "동네가 한눈에 내려다보이는 언덕 위. 바람을 타고 날아온 낯익은 체취에 발걸음이 멈췄다.",
        expression: "curious",
        effects: { fade: "in_slow", shake: "none", bgm: "bgm_nostalgic_strings", sfx: "sfx_wind_gentle" }
      },
      {
        cut: 2,
        bg: "cs05_cut1",
        art: "father_secret",
        speaker: "어른 고양이(아빠냥이)",
        text: "……잘 자랐다는 눈빛이다. (큰 흉터가 남은 얼굴로 조용히 고개를 끄덕이며, 네 목덜미를 한 번 핥아 준다.) 그가 남기고 갔던 청동 방울은 버림의 흔적이 아니었다. 어린 네가 더 좋은 세상을 만나길 바랐던 마지막 선물이었던 것이다.",
        expression: "hidden",
        effects: { fade: "white_flash", shake: "none", bgm: "bgm_emotional_peak", sfx: "sfx_soft_chime" }
      },
      {
        cut: 3,
        bg: "cs05_cut2",
        speaker: "{CAT_NAME}",
        text: "야옹…! (노을 속으로 걸어가는 큰 등을 향해, 이번엔 슬프지 않은 작별 인사를 건넸다.)",
        expression: "proud",
        effects: { fade: "out_slow", shake: "none", bgm: "bgm_emotional_peak", sfx: null }
      }
    ]
  },

  // =========================================================================
  // ⑥ 52주 마지막 밤 (엔딩 직전 피날레)
  // =========================================================================
  CUTSCENE_06_FINAL_NIGHT: {
    id: "CUTSCENE_06_FINAL_NIGHT",
    title: "쉰두 번째 밤, 계절의 끝에서",
    triggerCondition: "week === 52",
    frames: [
      {
        cut: 1,
        bg: "cs06_cut1",
        speaker: "내레이션",
        text: "눈꽃이 조용히 내려앉는 52주차의 마지막 밤. 봄에 만났던 작고 여린 아기 고양이는 이제 온전한 어른이 되었다.",
        expression: "calm",
        effects: { fade: "in_slow", shake: "none", bgm: "bgm_finale_musicbox", sfx: "sfx_snow_night" }
      },
      {
        cut: 2,
        bg: "cs06_cut2",
        speaker: "내레이션",
        text: "비 오던 날의 처마 밑, 편의점 파라솔의 온기, 할머니의 붉은 목도리, 그리고 늘 곁에 있던 너의 손길까지.",
        expression: "bliss",
        effects: { fade: "none", shake: "none", bgm: "bgm_finale_orchestra", sfx: "sfx_page_turn" }
      },
      {
        cut: 3,
        bg: "cs06_cut3",
        speaker: "{CAT_NAME}",
        text: "냐아~ (맑고 깊은 눈망울로 너를 바라보며, 꼬리를 부드럽게 감아 올린다.) 함께 걸어온 1년의 기록. 이제, 너와 이 아이의 이야기가 마지막 페이지에 새겨질 시간인 모양이다.",
        expression: "emotional",
        effects: { fade: "out_slow", shake: "none", bgm: "bgm_finale_orchestra", sfx: "sfx_ending_chime" }
      }
    ]
  }
};
