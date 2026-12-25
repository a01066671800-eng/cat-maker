// narrative_expansion.js — 아지트 반응 대사 40종 + 연속 서사 3세트 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 서사·대사 확장 모듈
 * 1) HOME_CARE_DIALOGUES_EXTRA: 아지트 반응 대사 40개 (kitten 13 / juvenile 13 / adult 14)
 * 2) STORY_EVENT_CHAINS_EXTRA: 연속 서사 3세트 (기존 STORY_EVENT_CHAINS와 동일 구조)
 */

// ============================================================================
// 1. 아지트 반응 대사 40개 (성장단계 × 기질별)
// ============================================================================
export const HOME_CARE_DIALOGUES_EXTRA = [
  // --- kitten (1~16주: 새끼) 13개 ---
  { id: "HC_K_01", stage: "kitten", trait: "obedience", action: "pet", line: "손길이 따뜻해서 금방 눈이 스르르 감기는 모양이다. 조금만 더 만져 주기를 바란다." },
  { id: "HC_K_02", stage: "kitten", trait: "obedience", action: "feed", line: "와작와작! 다 먹고 나서도 그릇 옆에 얌전히 앉아 기다리는 눈치다." },
  { id: "HC_K_03", stage: "kitten", trait: "obedience", action: "idle", line: "발소리가 들리면 상자 밖으로 고개부터 내미는 모양이다." },
  { id: "HC_K_04", stage: "kitten", trait: "wild", action: "pet", line: "앗, 갑자기 손을 대면 놀라는 눈치다! …그래도 턱 밑은 살짝 괜찮은 모양이다." },
  { id: "HC_K_05", stage: "kitten", trait: "wild", action: "play_toy", line: "이 깃털, 아직 작지만 제 발톱 앞에서는 못 도망갈 거라는 눈치다!" },
  { id: "HC_K_06", stage: "kitten", trait: "wild", action: "idle", line: "바람 소리가 들릴 때마다 귀가 쫑긋 선다. 바깥에 뭐가 있는지 궁금한 모양이다." },
  { id: "HC_K_07", stage: "kitten", trait: "curiosity", action: "pet", line: "손가락 끝에서 비누 냄새랑 햇빛 냄새가 같이 나는 모양이다. 신기해하는 눈치다!" },
  { id: "HC_K_08", stage: "kitten", trait: "curiosity", action: "play_toy", line: "방울 소리가 왜 안에서만 나는지 궁금한 모양이다. 앞발로 톡톡 굴려 보는 눈치다!" },
  { id: "HC_K_09", stage: "kitten", trait: "curiosity", action: "idle", line: "저기 벽 틈에 비친 빛 조각이 잡힐 듯 말 듯해 계속 쳐다보게 되는 모양이다." },
  { id: "HC_K_10", stage: "kitten", trait: "curiosity", action: "feed", line: "오늘 간식은 평소랑 색깔이 다른 것 같은 눈치다. 한 입만 먼저 냄새를 맡아 본다." },
  { id: "HC_K_11", stage: "kitten", trait: "bond", action: "pet", line: "작은 심장이 쿵쿵 뛰는 게 느껴지는 모양이다. 곁에 있으면 안심하는 눈치다." },
  { id: "HC_K_12", stage: "kitten", trait: "bond", action: "nap", line: "혼자 자던 밤보다 훨씬 따뜻한 모양이다. 꿈에서도 같이 산책하고 싶은 눈치다." },
  { id: "HC_K_13", stage: "kitten", trait: "bond", action: "idle", line: "아직 작아서 할 수 있는 건 적지만, 꼬리 인사는 매일 제일 먼저 하는 모양이다." },

  // --- juvenile (17~34주: 청소년) 13개 ---
  { id: "HC_J_01", stage: "juvenile", trait: "obedience", action: "pet", line: "이제 빗질할 때도 도망가지 않고 얌전히 기다릴 줄 아는 모양이다." },
  { id: "HC_J_02", stage: "juvenile", trait: "obedience", action: "idle", line: "아지트 정리는 다 끝난 모양이다. 오늘은 어느 골목으로 가 볼지 기대하는 눈치다." },
  { id: "HC_J_03", stage: "juvenile", trait: "obedience", action: "feed", line: "간식 줄 때까지 기다리는 건 식은 죽 먹기라는 눈치다. …대신 한 번만 더 주면 안 되겠냐고 묻는 듯하다." },
  { id: "HC_J_04", stage: "juvenile", trait: "wild", action: "play_toy", line: "장난감 정도는 한 번에 낚아챈다. 이젠 진짜 담장 위도 거뜬한 모양이다." },
  { id: "HC_J_05", stage: "juvenile", trait: "wild", action: "pet", line: "어린애 취급하듯 너무 쓰다듬지 말라는 눈치다. …아, 귀 뒤쪽은 조금만 더 바라는 모양이다." },
  { id: "HC_J_06", stage: "juvenile", trait: "wild", action: "idle", line: "다리가 길어져서 그런지, 예전엔 높던 담벼락이 이제 한눈에 들어오는 모양이다." },
  { id: "HC_J_07", stage: "juvenile", trait: "curiosity", action: "idle", line: "동네 지도 구석구석, 아직 안 가 본 지붕이랑 골목이 너무 많다는 눈치다!" },
  { id: "HC_J_08", stage: "juvenile", trait: "curiosity", action: "play_toy", line: "같은 장난감도 어두울 때랑 낮이랑 움직임이 완전히 달라 보이는 모양이다." },
  { id: "HC_J_09", stage: "juvenile", trait: "curiosity", action: "pet", line: "오늘은 어디 다녀왔는지 궁금한 모양이다. 옷자락에 낯선 풀 냄새가 묻어 있다." },
  { id: "HC_J_10", stage: "juvenile", trait: "bond", action: "feed", line: "맛있는 걸 나눠 먹을 때마다, 진짜 한 팀이 된 것 같은 기분인 모양이다." },
  { id: "HC_J_11", stage: "juvenile", trait: "bond", action: "pet", line: "가끔 밖에서 지치고 돌아와도 여기 오면 털 끝까지 힘이 풀리는 모양이다." },
  { id: "HC_J_12", stage: "juvenile", trait: "bond", action: "nap", line: "조금 컸다고 혼자 자는 척했지만, 사실 옆에 있어 주면 훨씬 잘 자는 모양이다." },
  { id: "HC_J_13", stage: "juvenile", trait: "bond", action: "idle", line: "빨리 크면 이제는 자기가 곁을 지켜 주는 날도 올 거라고 생각하는 눈치다." },

  // --- adult (35~52주: 어른) 14개 ---
  { id: "HC_A_01", stage: "adult", trait: "obedience", action: "pet", line: "손의 온도는 계절이 몇 번 바뀌어도 변하지 않는 모양이다. 참 편안해 보인다." },
  { id: "HC_A_02", stage: "adult", trait: "obedience", action: "idle", line: "동네 사람들도 이제 꽤 믿어 주는 눈치다. 다 곁에 있어 준 덕분이라고 여기는 모양이다." },
  { id: "HC_A_03", stage: "adult", trait: "obedience", action: "feed", line: "정성껏 챙겨 주는 밥 한 그릇이 얼마나 귀한지 이제는 아는 모양이다." },
  { id: "HC_A_04", stage: "adult", trait: "wild", action: "idle", line: "이 동네 지붕과 바람 길은 이제 손바닥—아니, 발바닥 안인 모양이다." },
  { id: "HC_A_05", stage: "adult", trait: "wild", action: "pet", line: "다른 녀석들 앞에선 묵직하게 굴지만, 여기선 잠깐 무장을 풀어도 괜찮다는 눈치다." },
  { id: "HC_A_06", stage: "adult", trait: "wild", action: "play_toy", line: "가끔은 사냥 본능을 녹슬지 않게 해 두는 것도 나쁘지 않다는 모양이다." },
  { id: "HC_A_07", stage: "adult", trait: "wild", action: "nap", line: "짧은 낮잠 뒤엔 다시 길 위로 나설 모양이다. 그게 자기 방식이라는 눈치다." },
  { id: "HC_A_08", stage: "adult", trait: "curiosity", action: "idle", line: "1년 가까이 살았는데도 계절이 바뀔 때마다 동네가 새 얼굴을 보여 주는 모양이다." },
  { id: "HC_A_09", stage: "adult", trait: "curiosity", action: "pet", line: "손바닥의 굳은살이 조금 늘었다. 요즘도 열심히 바쁜지 궁금해하는 눈치다." },
  { id: "HC_A_10", stage: "adult", trait: "curiosity", action: "feed", line: "모아 둔 소품들이 아지트 한쪽을 채웠다. 하나하나에 다 이야기가 있다고 여기는 눈치다." },
  { id: "HC_A_11", stage: "adult", trait: "bond", action: "pet", line: "말을 못 해도 괜찮은 모양이다. 눈만 마주쳐도 오늘 기분이 어떤지 다 알 수 있다." },
  { id: "HC_A_12", stage: "adult", trait: "bond", action: "nap", line: "아기 때처럼 작진 않지만, 지금도 곁에서 자는 게 세상에서 제일 좋은 모양이다." },
  { id: "HC_A_13", stage: "adult", trait: "bond", action: "feed", line: "52주라는 시간이 길 줄 알았는데, 같이 보내니 계절이 눈 깜짝할 새인 모양이다." },
  { id: "HC_A_14", stage: "adult", trait: "bond", action: "idle", line: "앞으로 어떤 끝이 오더라도, 이 아지트에서 보낸 날들은 평생 남을 거라고 여기는 눈치다." }
];

// ============================================================================
// 2. 연속 서사 3세트 (STORY_EVENT_CHAINS_EXTRA)
// ============================================================================
export const STORY_EVENT_CHAINS_EXTRA = [
  // =========================================================================
  // 체인 6. 겨울 쉼터 스티로폼 상자 (초반 4~8주 → 20주 장마 점검 → 44~48주 한파 결실)
  // =========================================================================
  {
    chainId: "CHAIN_WINTER_SHELTER",
    chainTitle: "골목 한켠의 작은 겨울집",
    steps: [
      {
        id: "CHAIN_6_STEP_1",
        step: 1,
        triggerWeekRange: [4, 8],
        requiredFlag: null,
        title: "버려진 스티로폼 상자의 활용법",
        description:
          "초봄 꽃샘추위가 매서운 밤, 공터 한쪽에서 멀쩡한 스티로폼 상자와 비닐을 발견했다. 바람을 막을 수 있을 것 같은데 어떻게 할까?",
        choices: [
          {
            label: "구석 처마 아래로 옮겨 담요 조각을 깔아 둔다",
            setFlag: "SHELTER_BUILT_EARLY",
            reply:
              "작은 입구만 남기고 아늑하게 정리했다. 당장 자기가 쉬기에도, 다른 작은 녀석들이 몸을 녹이기에도 충분하다.",
            emotion: "proud",
            statDelta: { curiosity: 5, bond: 4, stamina: 4 }
          },
          {
            label: "상자 따윈 거추장스럽다. 높은 담장 위를 영역으로 삼는다",
            setFlag: "SHELTER_SKIPPED_EARLY",
            reply:
              "갇힌 공간보다 사방이 트인 지붕과 담장이 더 편하다. 바람을 맞으며 몸을 단련하기로 했다.",
            emotion: "cool",
            statDelta: { wild: 7, stamina: -2 }
          }
        ]
      },
      {
        id: "CHAIN_6_STEP_2",
        step: 2,
        triggerWeekRange: [19, 22],
        requiredFlag: "SHELTER_BUILT_EARLY",
        title: "장마철 쉼터 방수 점검",
        description:
          "여름 장마가 시작되려는 {WEEK}주차, 봄에 만들어 둔 상자 지붕 틈으로 빗물이 스며들 조짐이 보인다. 보수해 둘까?",
        choices: [
          {
            label: "주변 비닐과 돌멩이로 지붕을 단단히 눌러 보강한다",
            setFlag: "SHELTER_WEATHERPROOFED",
            reply:
              "덕분에 빗방울이 안으로 새지 않게 되었다. 지나가던 동네 주민도 누군가 정성껏 돌보는 줄 알고 슬쩍 미소 짓고 갔다.",
            emotion: "relieved",
            statDelta: { obedience: 5, curiosity: 5, bond: 5 }
          },
          {
            label: "여름엔 시원한 그늘이 나으니 그대로 둔다",
            setFlag: "SHELTER_NEGLECTED",
            reply:
              "비닐은 덮지 않고 통풍이 잘되게 두었다. 여름 장마는 버텼지만 모서리가 조금 눅눅해졌다.",
            emotion: "calm",
            statDelta: { wild: 3 }
          }
        ]
      },
      {
        id: "CHAIN_6_STEP_3_GOOD",
        step: 3,
        triggerWeekRange: [44, 48],
        requiredFlag: "SHELTER_WEATHERPROOFED",
        title: "첫 한파를 버텨낸 따뜻한 기적",
        description:
          "{WEEK}주차 영하의 한파. 보강해 둔 겨울 상자 안에 누군가 핫팩과 새 담요를 넣어 주었고, 어린 길냥이 두 마리가 그 안에서 무사히 밤을 보내고 있다.",
        choices: [
          {
            label: "입구 앞에서 보초를 서며 작은 녀석들과 함께 추위를 이겨낸다",
            setFlag: "WINTER_SHELTER_LEGEND",
            reply:
              "봄에 옮겨 둔 상자 하나가 한겨울 동네의 가장 따뜻한 쉼터가 되었다. 체력도, 유대감도 단단히 채워졌다.",
            emotion: "warm",
            statDelta: { bond: 12, obedience: 6, stamina: 12 }
          }
        ]
      },
      {
        id: "CHAIN_6_STEP_3_ALT",
        step: 3,
        triggerWeekRange: [44, 48],
        requiredFlag: "SHELTER_SKIPPED_EARLY",
        title: "눈보라 속 홀로 선 지붕의 왕",
        description:
          "{WEEK}주차 매서운 눈보라. 따뜻한 상자 대신 1년 내내 지붕과 바람을 타며 단련한 두꺼운 겨울 털이 몸을 감싸 준다.",
        choices: [
          {
            label: "눈발을 가르고 지붕 꼭대기에서 동네를 굽어본다",
            setFlag: "WINTER_ROOF_SURVIVOR",
            reply:
              "어떤 추위도 스스로 견딜 수 있다. 길 위의 야생이 내 몸에 새긴 훈장이다.",
            emotion: "fierce",
            statDelta: { wild: 10, stamina: 5 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 7. 버스킹 청년의 기타 케이스 (초반 6~10주 → 23~26주 여름밤 → 42~46주 연말 무대)
  // =========================================================================
  {
    chainId: "CHAIN_STREET_MUSICIAN",
    chainTitle: "기타 소리 따라 흐르는 인연",
    steps: [
      {
        id: "CHAIN_7_STEP_1",
        step: 1,
        triggerWeekRange: [6, 10],
        requiredFlag: null,
        title: "공터 앞 서툰 기타 연주",
        description:
          "해 질 녘 공터 벤치에서 한 청년이 어쿠스틱 기타를 치며 노래를 연습하고 있다. 아직 어설프지만 맑은 소리가 울린다.",
        choices: [
          {
            label: "열린 기타 케이스 안으로 쏙 들어가 관객이 되어 준다",
            setFlag: "MUSICIAN_FAN",
            reply:
              "청년이 깜짝 놀라며 웃음을 터뜨렸다. '와, 내 첫 번째 관객이 고양이라니!' 녀석의 기타 소리가 한결 부드러워졌다.",
            emotion: "happy",
            statDelta: { bond: 6, obedience: 4, curiosity: 4 }
          },
          {
            label: "기타 줄 튕기는 소리가 시끄러워 멀찍이서 구경만 한다",
            setFlag: "MUSICIAN_DISTANT",
            reply:
              "사람 곁에 너무 가까이 가는 건 조심스럽다. 담장 위에서 잠시 멜로디만 듣다가 자리를 떴다.",
            emotion: "cool",
            statDelta: { wild: 5, curiosity: 2 }
          }
        ]
      },
      {
        id: "CHAIN_7_STEP_2",
        step: 2,
        triggerWeekRange: [23, 26],
        requiredFlag: "MUSICIAN_FAN",
        title: "한여름 밤의 자장가",
        description:
          "열대야가 이어지는 {WEEK}주차 밤, 그 청년이 훨씬 늘은 연주 실력으로 돌아왔다. 이번엔 고양이와 밤바람을 주제로 만든 자작곡을 들려준다.",
        choices: [
          {
            label: "청년의 운동화 옆에 기대어 멜로디에 맞춰 골골송을 보탠다",
            setFlag: "MUSICIAN_MUSE",
            reply:
              "연주가 끝나자 청년이 '네가 내 뮤즈야'라며 작은 참치 캔 하나를 조심스레 따 주었다.",
            emotion: "touched",
            statDelta: { bond: 8, stamina: 8, obedience: 4 }
          }
        ]
      },
      {
        id: "CHAIN_7_STEP_3_GOOD",
        step: 3,
        triggerWeekRange: [42, 46],
        requiredFlag: "MUSICIAN_MUSE",
        title: "연말 거리 공연의 특별한 첫 줄",
        description:
          "{WEEK}주차, 작은 거리 공연에 사람들과 모인 청년이 앵콜 곡 직전 관객들 사이로 나를 알아보고 손을 흔든다.",
        choices: [
          {
            label: "무대 앞 지정석에 당당히 앉아 마지막 곡을 함께 빛낸다",
            setFlag: "MUSICIAN_FINALE_GUEST",
            reply:
              "사람들의 박수 소리와 따뜻한 기타 화음 속에 겨울밤이 포근하게 물들었다. 동네의 작은 스타가 된 기분이다!",
            emotion: "joyful",
            statDelta: { bond: 10, curiosity: 6, obedience: 5 }
          }
        ]
      },
      {
        id: "CHAIN_7_STEP_3_ALT",
        step: 3,
        triggerWeekRange: [42, 46],
        requiredFlag: "MUSICIAN_DISTANT",
        title: "멀리서 들려오는 낯익은 멜로디",
        description:
          "{WEEK}주차 겨울밤, 기와지붕 위를 걷는데 저 아래 골목에서 봄에 들었던 그 청년의 기타 소리가 한층 단단해져 울려 퍼진다.",
        choices: [
          {
            label: "지붕 위에서 조용히 귀를 기울이다 밤길 순찰을 이어간다",
            setFlag: "MUSICIAN_ROOF_LISTENER",
            reply:
              "가까이 가지 않아도 그 노래가 잘 자랐다는 건 알겠다. 자신도 자신만의 속도로 1년을 잘 걸어왔으니까.",
            emotion: "serene",
            statDelta: { wild: 6, curiosity: 5 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 8. 옥상 텃밭의 캣그라스와 할아버지 (초반 3~7주 → 18~24주 장마 수호 → 38~48주 수확)
  // =========================================================================
  {
    chainId: "CHAIN_NEIGHBOR_GARDEN",
    chainTitle: "할아버지의 작은 화분 텃밭",
    steps: [
      {
        id: "CHAIN_8_STEP_1",
        step: 1,
        triggerWeekRange: [3, 7],
        requiredFlag: null,
        title: "처마 평상 옆 새싹 화분과의 첫 대면",
        description:
          "옆집 할아버지가 햇볕 잘 드는 담장 턱에 초록빛 새싹이 돋은 화분을 내놓으셨다. 잎 끝을 건드리면 기분이 좋아지는 풀이다.",
        choices: [
          {
            label: "화분을 쓰러뜨리지 않고 앞발로 살짝 냄새만 맡는다",
            setFlag: "GARDEN_GENTLE_VISITOR",
            reply:
              "할아버지가 대문 너머로 보시더니 '허허, 얌전한 녀석일세. 그거 고양이 풀이야'라며 흐뭇하게 웃으셨다.",
            emotion: "gentle",
            statDelta: { obedience: 6, curiosity: 4, bond: 4 }
          },
          {
            label: "신나서 화분 흙을 파헤치며 잎을 와구와구 뜯어 먹는다",
            setFlag: "GARDEN_RAIDER",
            reply:
              "신선한 풀 맛은 최고였지만, 흙이 사방에 튀어 할아버지가 빗자루를 들고 나오셨다. 재빨리 도망쳤다!",
            emotion: "mischievous",
            statDelta: { wild: 6, curiosity: 5, obedience: -3 }
          }
        ]
      },
      {
        id: "CHAIN_8_STEP_2",
        step: 2,
        triggerWeekRange: [18, 24],
        requiredFlag: "GARDEN_GENTLE_VISITOR",
        title: "비바람 앞의 화분 지키기",
        description:
          "{WEEK}주차 돌풍이 부는 날, 담장 위 화분이 비틀거리자 할아버지가 허리가 불편해 급히 나오지 못하시는 것 같다.",
        choices: [
          {
            label: "안쪽 벽면으로 화분을 밀어 안전하게 기댄 뒤 크게 야옹 부른다",
            setFlag: "GARDEN_PROTECTOR",
            reply:
              "소리를 듣고 나오신 할아버지가 무사한 화분을 보며 '아이고, 네가 살렸구나!' 하고 머리를 쓰다듬어 주셨다.",
            emotion: "proud",
            statDelta: { bond: 8, obedience: 6, stamina: -4 }
          }
        ]
      },
      {
        id: "CHAIN_8_STEP_3_GOOD",
        step: 3,
        triggerWeekRange: [38, 48],
        requiredFlag: "GARDEN_PROTECTOR",
        title: "가을·겨울을 함께 나는 초록빛 선물",
        description:
          "{WEEK}주차, 할아버지가 아지트 문 앞에 정성껏 키운 싱싱한 캣그라스 화분과 말린 멸치 봉지를 놓아 두셨다.",
        choices: [
          {
            label: "대문 앞까지 찾아가 할아버지 바짓단에 꼬리를 감으며 인사한다",
            setFlag: "GARDEN_SPECIAL_BOND",
            reply:
              "동네의 가장 든든한 어른 한 분이 내 편이 되어 주셨다. 아지트 처마 끝에도 초록빛 봄이 계속 피어난다.",
            emotion: "grateful",
            statDelta: { bond: 12, obedience: 6, stamina: 10 }
          }
        ]
      },
      {
        id: "CHAIN_8_STEP_3_ALT",
        step: 3,
        triggerWeekRange: [38, 48],
        requiredFlag: "GARDEN_RAIDER",
        title: "철망이 쳐진 화분과 능청맞은 화해",
        description:
          "{WEEK}주차, 할아버지 화분 위에는 어느새 튼튼한 철망이 씌워져 있다. 그래도 화분 옆 접시에는 작은 물그릇이 놓여 있다.",
        choices: [
          {
            label: "이번엔 철망 밖으로 삐져나온 잎만 얌전히 맛보고 물 한 모금을 마신다",
            setFlag: "GARDEN_TRUCE",
            reply:
              "할아버지도 결국 미운 정이 드신 걸까. '이번엔 흙 파지 마라'는 듯한 시선이 어쩐지 나쁘지 않다.",
            emotion: "playful",
            statDelta: { wild: 4, bond: 6, curiosity: 4 }
          }
        ]
      }
    ]
  }
];
