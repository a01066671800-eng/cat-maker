// story_chains_data.js — 5세트 연속 서사 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커〉 멀티 스텝 연속 서사 이벤트 모듈
 * - stats 키 기준: obedience(순응), wild(야생), curiosity(호기심), bond(유대감), stamina(체력)
 * - storyFlags: boolean 또는 string 값으로 저장되어 24/36/48주차 회수 이벤트 트리거로 사용
 */
export const STORY_EVENT_CHAINS = [
  // =========================================================================
  // 체인 1. 비 오는 날의 작은 생명 (아기 참새 구조 → 16주 → 36주 보답)
  // =========================================================================
  {
    chainId: "CHAIN_RAIN_SPARROW",
    chainTitle: "비 오는 날의 작은 생명",
    steps: [
      {
        id: "CHAIN_1_STEP_1",
        step: 1,
        triggerWeekRange: [2, 4],
        requiredFlag: null,
        title: "빗속에 떨어진 날개",
        description:
          "초봄 비가 추적추적 내리는 화단 밑. 젖은 깃털을 바들바들 떨고 있는 아기 참새가 눈에 들어왔다. 본능이 먼저 반응하는 순간, 어떡할까?",
        choices: [
          {
            label: "처마 밑 마른 상자로 조심스레 물어다 옮겨 준다",
            setFlag: "SPARROW_RESCUED",
            reply:
              "발톱을 세우지 않고 앞발로 톡톡 밀어 비를 피하게 해 주었다. 참새는 작은 부리를 삐악거리며 고개를 꾸벅였다.",
            emotion: "gentle",
            statDelta: { obedience: 6, bond: 5, wild: -2, stamina: -3 }
          },
          {
            label: "야생의 섭리다. 냄새만 맡고 조용히 자리를 뜬다",
            setFlag: "SPARROW_IGNORED",
            reply:
              "차갑게 식어가는 빗속을 뒤로하고 골목 안쪽으로 발걸음을 돌렸다. 길 위의 생존은 누구도 대신해 줄 수 없다.",
            emotion: "cool",
            statDelta: { wild: 7, obedience: -3 }
          }
        ]
      },
      {
        id: "CHAIN_1_STEP_2",
        step: 2,
        triggerWeekRange: [14, 18],
        requiredFlag: "SPARROW_RESCUED",
        title: "처마 끝의 낯익은 깃털",
        description:
          "아지트 처마 끝에 반짝이는 유리 구슬 하나와 마른 깃털이 놓여 있다. 올려다보니 전봇대 위에서 통통하게 자란 참새 한 마리가 고개를 갸웃거리고 있다.",
        choices: [
          {
            label: "가볍게 야옹 인사하며 구슬을 아지트에 모은다",
            setFlag: "SPARROW_BEFRIENDED",
            reply:
              "그날의 아기 참새가 맞나 보다! 녀석은 경계 없이 짹짹 울더니 바람을 타고 햇살 속으로 날아올랐다.",
            emotion: "happy",
            statDelta: { curiosity: 6, bond: 6 }
          },
          {
            label: "잡힐 듯 말 듯 장난스레 앞발을 뻗어 본다",
            setFlag: "SPARROW_PLAYED",
            reply:
              "펄쩍 뛰자 참새가 깔깔 웃듯 포르르 피해 올랐다. 사냥 놀이 겸 반가운 재회였다.",
            emotion: "playful",
            statDelta: { wild: 4, curiosity: 5, bond: 3 }
          }
        ]
      },
      {
        id: "CHAIN_1_STEP_3_GOOD",
        step: 3,
        triggerWeekRange: [36, 36],
        requiredFlag: "SPARROW_RESCUED",
        title: "가을바람을 타고 온 은혜 갚음",
        description:
          "{WEEK}주차, 낙엽이 흩날리는 오후. 아까 그 참새가 친구 새들을 데려와 시끄럽게 짖더니, 수풀 속에 숨어 있던 낯선 들개의 접근을 미리 알려 주었다!",
        choices: [
          {
            label: "참새들의 경고 덕분에 재빨리 담장 위로 피한다",
            setFlag: "SPARROW_SAVED_CAT",
            reply:
              "아찔한 위기를 털끝 하나 다치지 않고 넘겼다. 작은 친절이 1년 뒤 나를 지켜주는 날개가 되어 돌아왔다.",
            emotion: "relieved",
            statDelta: { bond: 12, obedience: 5, curiosity: 4 }
          }
        ]
      },
      {
        id: "CHAIN_1_STEP_3_ALT",
        step: 3,
        triggerWeekRange: [36, 36],
        requiredFlag: "SPARROW_IGNORED",
        title: "빗소리가 남긴 고독한 직감",
        description:
          "{WEEK}주차, 가을비가 내리는 골목에서 낯선 들개와 마주쳤다. 아무도 경고해 주는 이 없지만, 길 위에서 단련된 야생의 감각이 등줄기를 세운다.",
        choices: [
          {
            label: "낮은 으르렁거림과 함께 단숨에 담장을 박차고 오른다",
            setFlag: "SOLO_SURVIVOR_INSTINCT",
            reply:
              "혼자서도 충분히 살아남을 수 있다. 빗속에서 스스로를 지킨 기억이 발톱을 더 단단하게 만들었다.",
            emotion: "fierce",
            statDelta: { wild: 10, stamina: -4 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 2. 골목 대장 '얼룩이'와의 영역 서사 (1~4주 → 15주 → 24주 → 48주 결판)
  // =========================================================================
  {
    chainId: "CHAIN_RIVAL_EOLRUK",
    chainTitle: "골목 대장 얼룩이의 왕좌",
    steps: [
      {
        id: "CHAIN_2_STEP_1",
        step: 1,
        triggerWeekRange: [2, 4],
        requiredFlag: null,
        title: "담벼락의 붉은 흉터",
        description:
          "생선가게 뒤편 양지바른 명당. 한쪽 귀 끝이 살짝 찢어진 커다란 치즈 믹스 '얼룩이'가 낮은 그르렁거림으로 길을 막아섰다.",
        choices: [
          {
            label: "꼬리를 내리고 눈을 피하며 조용히 양보한다",
            setFlag: "RIVAL_YIELDED",
            reply:
              "얼룩이는 콧방귀를 뀌며 지나갔지만, 뒤돌아보는 눈빛엔 묘한 여유가 묻어 있었다. 아직은 때가 아니다.",
            emotion: "cautious",
            statDelta: { obedience: 5, wild: -2 }
          },
          {
            label: "등 털을 바짝 세우고 물러서지 않겠다고 맞선다",
            setFlag: "RIVAL_CHALLENGED",
            reply:
              "덩치 차이는 크지만 기백만큼은 지지 않았다. 얼룩이의 눈이 잠깐 커지더니 '제법이네?' 하는 듯 물러났다.",
            emotion: "fierce",
            statDelta: { wild: 8, curiosity: 3, stamina: -5 }
          }
        ]
      },
      {
        id: "CHAIN_2_STEP_2",
        step: 2,
        triggerWeekRange: [13, 17],
        requiredFlag: "RIVAL_CHALLENGED",
        title: "한밤중의 캔 공유 제안",
        description:
          "늦은 밤, 골목 모퉁이에서 얼룩이가 먹다 남긴 참치캔 반쪽을 앞발로 슬쩍 밀어 보낸다. 녀석의 눈빛이 처음 만났을 때와 사뭇 다르다.",
        choices: [
          {
            label: "경계를 풀지 않고 코만 맞댄 뒤 함께 나눠 먹는다",
            setFlag: "RIVAL_RESPECT_BUILT",
            reply:
              "말 없는 고양이들만의 휴전 협정. 어쩐지 든든한 라이벌이자 선배가 생긴 기분이다.",
            emotion: "calm",
            statDelta: { bond: 6, wild: 4, stamina: 5 }
          }
        ]
      },
      {
        id: "CHAIN_2_STEP_3",
        step: 3,
        triggerWeekRange: [24, 24],
        requiredFlag: "RIVAL_YIELDED",
        title: "{WEEK}주차: 꺾이지 않은 성장통",
        description:
          "초봄에 양보했던 그 담벼락 아래에서 다시 얼룩이를 만났다. 한 뼘 더 자란 지금, 얼룩이가 네가 이 골목에 있을 자격이 있는지 시험하듯 앞을 막는다.",
        choices: [
          {
            label: "이번엔 피하지 않고 정면으로 영역을 주장한다",
            setFlag: "RIVAL_RESPECT_BUILT",
            reply:
              "묵직한 하악질 한 번에 얼룩이가 천천히 꼬리를 내렸다. '많이 컸군' 하고 인정해 준 것만 같다.",
            emotion: "proud",
            statDelta: { wild: 9, bond: 4, stamina: -4 }
          }
        ]
      },
      {
        id: "CHAIN_2_STEP_4",
        step: 4,
        triggerWeekRange: [48, 48],
        requiredFlag: "RIVAL_RESPECT_BUILT",
        title: "{WEEK}주차: 골목의 왕좌를 넘겨받다",
        description:
          "겨울 문턱, 얼룩이가 예전처럼 민첩하게 담장을 넘지 못하고 다리를 살짝 절뚝인다. 녀석은 네 앞에 앉아 조용히 자신의 명당 자리를 비켜 준다.",
        choices: [
          {
            label: "얼룩이 곁에 나란히 앉아 따뜻한 체온을 나눈다",
            setFlag: "ALLEY_SUCCESSOR_BOND",
            reply:
              "싸워서 빼앗은 자리가 아니라, 인정을 받아 이어받은 골목. 두 고양이의 그림자가 겨울 햇살 아래 길게 겹쳐졌다.",
            emotion: "touched",
            statDelta: { bond: 15, wild: 6, obedience: 5 }
          },
          {
            label: "당당히 담장 꼭대기에 올라 골목의 새 대장이 되었음을 알린다",
            setFlag: "ALLEY_KING_CROWNED",
            reply:
              "우렁찬 야옹 소리가 골목 끝까지 울려 퍼졌다. 이제 이 동네의 바람과 지붕은 모두 제 것이라는 눈치다.",
            emotion: "majestic",
            statDelta: { wild: 15, curiosity: 5 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 3. 편의점 야간 알바 민지의 야식 나눔 (3주 → 16주 → 24주 → 48주 엔딩 보너스)
  // =========================================================================
  {
    chainId: "CHAIN_MINJI_CONVENIENCE",
    chainTitle: "새벽 2시, 편의점 불빛 아래",
    steps: [
      {
        id: "CHAIN_3_STEP_1",
        step: 1,
        triggerWeekRange: [1, 4],
        requiredFlag: null,
        title: "유리문 너머의 따뜻한 시선",
        description:
          "새벽녘 편의점 앞, 아르바이트생 민지가 폐기 시간 지난 소시지를 까서 문 앞에 조심스레 내려놓으며 '안녕, 아가?' 하고 속삭였다.",
        choices: [
          {
            label: "경계를 풀고 다가가 손끝 냄새를 맡은 뒤 받아먹는다",
            setFlag: "MINJI_TRUSTED",
            reply:
              "민지가 환하게 웃으며 '착하네, 내일 또 와'라고 말했다. 편의점 불빛이 유난히 따뜻하게 느껴졌다.",
            emotion: "warm",
            statDelta: { obedience: 7, bond: 8, stamina: 5 }
          },
          {
            label: "민지가 문 안으로 들어간 뒤에야 슬쩍 물고 도망친다",
            setFlag: "MINJI_SHY_ONLY",
            reply:
              "사람 손길은 아직 낯설다. 배는 부르지만 조금 미안한 마음에 뒤를 한 번 돌아보았다.",
            emotion: "shy",
            statDelta: { wild: 4, curiosity: 4, stamina: 4 }
          }
        ]
      },
      {
        id: "CHAIN_3_STEP_2",
        step: 2,
        triggerWeekRange: [12, 18],
        requiredFlag: "MINJI_TRUSTED",
        title: "민지의 젖은 우산과 합격 발표",
        description:
          "민지가 파라솔 아래 쭈그리고 앉아 스마트폰을 보며 훌쩍이고 있다. 취업 서류에서 또 떨어진 모양이다. 작은 발걸음으로 어떡할까?",
        choices: [
          {
            label: "민지 옆에 바짝 붙어 앉아 조용히 골골송을 불러 준다",
            setFlag: "MINJI_COMFORTED",
            reply:
              "민지가 눈물을 닦으며 나를 꼭 안아 주었다. '고마워, 너밖에 없네 정말…'",
            emotion: "affectionate",
            statDelta: { bond: 10, obedience: 6 }
          }
        ]
      },
      {
        id: "CHAIN_3_STEP_3",
        step: 3,
        triggerWeekRange: [24, 24],
        requiredFlag: "MINJI_SHY_ONLY",
        title: "{WEEK}주차: 마지막 야간 근무 인사",
        description:
          "오랜만에 들른 편의점. 민지가 짐을 싸며 '나 이제 다른 동네로 알바 옮겨. 늘 멀리서만 보던 너한테 꼭 인사하고 싶었어'라며 고급 캔을 내민다.",
        choices: [
          {
            label: "마지막으로 민지의 종아리에 한 번 몸을 비벼 준다",
            setFlag: "MINJI_GOODBYE_WARM",
            reply:
              "민지가 감동한 듯 눈시울을 붉히며 머리를 쓰다듬어 주었다. 늦었지만 닿은 마음이었다.",
            emotion: "nostalgic",
            statDelta: { bond: 8, obedience: 4 }
          }
        ]
      },
      {
        id: "CHAIN_3_STEP_4",
        step: 4,
        triggerWeekRange: [48, 48],
        requiredFlag: "MINJI_COMFORTED",
        title: "{WEEK}주차: 새벽의 기쁜 소식과 초대",
        description:
          "한겨울 밤, 정장을 입은 민지가 편의점 앞에 서서 나를 찾고 있다! '나 드디어 정규직 합격했어! 이제 자취방도 넓어졌는데, 나랑 같이 살래?'",
        choices: [
          {
            label: "민지의 품으로 폴짝 뛰어올라 대답을 대신한다",
            setFlag: "ENDING_BONUS_MINJI_HOME",
            reply:
              "찬 바람을 막아주는 코트 품속이 포근하다. (집냥이/유대감 엔딩 보너스 조건 해금!)",
            emotion: "joyful",
            statDelta: { bond: 18, obedience: 10 }
          },
          {
            label: "민지의 손등을 핥아 축복해 주고 골목의 자유를 택한다",
            setFlag: "MINJI_LIFELONG_FRIEND",
            reply:
              "민지는 웃으며 '그래, 네 세상은 여기지. 대신 매주 보러 올게!'라며 최고급 간식을 한아름 두고 갔다.",
            emotion: "bittersweet",
            statDelta: { bond: 12, wild: 8, stamina: 10 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 4. 골목 할머니의 뜨개질 목도리 (4주 → 19주 → 36주 → 48주 겨울 선물)
  // =========================================================================
  {
    chainId: "CHAIN_GRANDMA_SCARF",
    chainTitle: "붉은 털실에 담긴 시간",
    steps: [
      {
        id: "CHAIN_4_STEP_1",
        step: 1,
        triggerWeekRange: [2, 4],
        requiredFlag: null,
        title: "데구르르 굴러온 붉은 털실",
        description:
          "구옥 대청 평상 아래, 할머니가 놓친 붉은 털실 뭉치가 마당까지 굴러 내려왔다. 뭉치를 물고 장난치고 싶은 충동이 일어난다.",
        choices: [
          {
            label: "망가뜨리지 않고 입에 물어서 할머니 발치에 가져다 놓는다",
            setFlag: "GRANDMA_YARN_RETURNED",
            reply:
              "할머니가 '아이고, 이 녀석 영물일세!' 하며 멸치 한 줌과 따뜻한 미소를 건넸다.",
            emotion: "proud",
            statDelta: { obedience: 7, bond: 7, curiosity: 2 }
          },
          {
            label: "신나게 발로 차고 굴리며 마당을 한 바퀴 휘젓는다",
            setFlag: "GRANDMA_YARN_TANGLED",
            reply:
              "온 마당이 붉은 실로 거미줄처럼 엉켰다! 할머니가 '허허 이 말썽꾸러기' 하며 혀를 차셨다.",
            emotion: "mischievous",
            statDelta: { curiosity: 8, wild: 5, obedience: -3 }
          }
        ]
      },
      {
        id: "CHAIN_4_STEP_2",
        step: 2,
        triggerWeekRange: [15, 20],
        requiredFlag: "GRANDMA_YARN_RETURNED",
        title: "평상 끝의 낡은 바느질 바구니",
        description:
          "할머니가 돋보기를 쓰고 작은 무언가를 열심히 뜨고 계신다. 옆에 놓인 손자 사진과 나란히 내 크기를 눈대중으로 재어 보시는 듯하다.",
        choices: [
          {
            label: "할머니 옆자리에 바짝 붙어 낮잠을 잔다",
            setFlag: "GRANDMA_SCARF_MEASURED",
            reply:
              "규칙적인 대바늘 소리가 자장가처럼 들린다. 세상에서 가장 느리고 포근한 오후였다.",
            emotion: "peaceful",
            statDelta: { bond: 8, obedience: 5 }
          }
        ]
      },
      {
        id: "CHAIN_4_STEP_3",
        step: 3,
        triggerWeekRange: [36, 36],
        requiredFlag: "GRANDMA_YARN_TANGLED",
        title: "{WEEK}주차: 가을볕 아래의 화해",
        description:
          "봄에 실을 엉키게 했던 게 마음에 걸렸는지, 할머니 마당에 떨어진 감잎을 입에 물어 평상에 올려놓았다. 할머니가 웃으며 손짓하신다.",
        choices: [
          {
            label: "조심스레 평상로 올라가 할머니 손에 머리를 기댄다",
            setFlag: "GRANDMA_SCARF_MEASURED",
            reply:
              "할머니가 '그래, 너도 다 컸구나' 하며 거친 손으로 등을 쓸어 주셨다.",
            emotion: "warm",
            statDelta: { bond: 9, obedience: 5 }
          }
        ]
      },
      {
        id: "CHAIN_4_STEP_4",
        step: 4,
        triggerWeekRange: [48, 48],
        requiredFlag: "GRANDMA_SCARF_MEASURED",
        title: "{WEEK}주차: 첫눈과 빨간 손뜨개 목도리",
        description:
          "첫눈이 흩날리는 {WEEK}주차. 할머니가 1년 내내 조금씩 떠 두셨던 작고 보드라운 빨간 털목도리를 목에 둘러 주셨다.",
        choices: [
          {
            label: "목도리를 두른 채 할머니 곁에서 늠름하게 포즈를 취한다",
            setFlag: "ITEM_RED_SCARF_EQUIPPED",
            reply:
              "목덜미가 놀랄 만큼 따뜻하다. 겨울 한파도 두렵지 않을 특별한 보물(특별 앨범 & 방한 버프)을 얻었다!",
            emotion: "touched",
            statDelta: { bond: 15, obedience: 8, stamina: 10 }
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 체인 5. 아기 시절 아빠냥이의 흔적 (3주 → 18주 → 24주 → 36주 진실)
  // =========================================================================
  {
    chainId: "CHAIN_FATHER_TRACES",
    chainTitle: "오래된 뱃지, 아빠의 기억",
    steps: [
      {
        id: "CHAIN_5_STEP_1",
        step: 1,
        triggerWeekRange: [2, 4],
        requiredFlag: null,
        title: "아지트 구석의 낡은 방울",
        description:
          "아지트 깊숙한 틈새에서 빛바랜 청동 방울과 낯익은 고양이 체취가 묻은 천 조각을 발견했다. 어릴 적 어렴풋이 기억나는 큰 등허리의 냄새다.",
        choices: [
          {
            label: "소중히 물어다 아지트 한가운데 숨겨 두고 냄새를 기억한다",
            setFlag: "FATHER_CLUE_FOUND",
            reply:
              "언젠가 이 냄새의 주인을 다시 만날 수 있을까? 작은 가슴 한구석이 묘하게 두근거렸다.",
            emotion: "curious",
            statDelta: { curiosity: 8, bond: 4 }
          },
          {
            label: "과거보다 눈앞의 현실이 중요하다. 구석에 밀어 둔다",
            setFlag: "FATHER_CLUE_DISMISSED",
            reply:
              "아지트를 정리하는 데 집중했다. 지금 나를 돌봐주는 손길만으로도 충분하다.",
            emotion: "practical",
            statDelta: { obedience: 4, wild: 3 }
          }
        ]
      },
      {
        id: "CHAIN_5_STEP_2",
        step: 2,
        triggerWeekRange: [16, 20],
        requiredFlag: "FATHER_CLUE_FOUND",
        title: "동물병원 게시판의 낡은 사진",
        description:
          "동네 수의사 선생님 병원 유리창에 붙은 옛날 사진. 지금 내 품종과 꼭 닮은 당당한 어른 고양이가 '동네의 전설, 뭉치'라는 이름으로 걸려 있다.",
        choices: [
          {
            label: "사진을 한참 바라보며 언덕 위 흔적을 따라가 보기로 마음먹는다",
            setFlag: "FATHER_LEGEND_KNOWN",
            reply:
              "수의사 선생님이 '어? 너 뭉치 아들이구나! 눈빛이 똑같네'라며 놀라워했다.",
            emotion: "amazed",
            statDelta: { curiosity: 10, bond: 5 }
          }
        ]
      },
      {
        id: "CHAIN_5_STEP_3",
        step: 3,
        triggerWeekRange: [24, 24],
        requiredFlag: "FATHER_LEGEND_KNOWN",
        title: "{WEEK}주차: 철길 너머 낡은 정자",
        description:
          "아빠의 냄새가 가장 짙게 배어 있는 동네 뒷산 정자. 돌기둥 아래에는 큰 발톱으로 새겨진 듯한 영역 표시와 오래된 간식 그릇이 남아 있다.",
        choices: [
          {
            label: "그 자리에 내 발톱 자국을 나란히 남긴다",
            setFlag: "FATHER_PATH_WALKED",
            reply:
              "우리가 같은 길을 걷고 있다는 실감이 든다. 두려움 대신 묘한 용기가 솟아올랐다.",
            emotion: "determined",
            statDelta: { wild: 7, curiosity: 8 }
          }
        ]
      },
      {
        id: "CHAIN_5_STEP_4",
        step: 4,
        triggerWeekRange: [36, 36],
        requiredFlag: "FATHER_PATH_WALKED",
        title: "{WEEK}주차: 노을 진 언덕 위의 재회",
        description:
          "가을 노을이 붉게 물든 언덕. 큼직하고 위엄 있는 어른 고양이 한 마리가 바위 위에 앉아 나를 내려다보고 있다. 청동 방울과 똑같은 냄새다.",
        choices: [
          {
            label: "다 자란 모습을 보여주듯 당당히 다가가 코를 맞댄다",
            setFlag: "FATHER_LEGACY_INHERITED",
            reply:
              "아빠냥이는 말없이 내 이마를 한 번 핥아 주더니, 노을 너머로 유유히 걸어갔다. (컷신 '⑤ 아빠냥이의 비밀' 해금!)",
            emotion: "emotional",
            statDelta: { bond: 14, curiosity: 10, wild: 6 }
          }
        ]
      }
    ]
  }
];
