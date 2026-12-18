// dream_events_data.js — 고양이 꿈 이벤트 12종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 고양이 꿈(Dream) 이벤트 12종 (dream_events_data.js)
 * - 아지트 방석 휴식 또는 주간 정산 시 확률적으로 발동
 * - 기존 v2_rebuild 스탯(obedience, wild, curiosity, bond, stamina) 및 storyFlags 체계 호환
 */
export const DREAM_EVENTS = [
  {
    id: "DREAM_01_FLOATING_ANCHOVY",
    title: "은빛 멸치 은하수",
    minWeek: 1,
    season: "any",
    body: "밤하늘을 가득 메운 별빛 사이로 반짝이는 은빛 멸치 떼가 강물처럼 흘러간다. 고양이는 구름 방석을 딛고 뛰어올라 꼬리로 은하수를 휘저어 본다. 아침 햇살이 눈꺼풀을 간지럽힐 때까지 코끝에는 고소한 바다 냄새가 남아 있다.",
    choices: [
      {
        label: "가장 큰 멸치 한 마리를 조심히 물어본다",
        resultText: "입안 가득 퍼지는 짜릿한 꿈결의 맛에 눈을 뜨자마자 앞발을 힘차게 뻗었다.",
        effects: { wild: 3, stamina: 5 }
      },
      {
        label: "아지트 단골 할머니께 가져다드리려고 품에 꼭 안는다",
        resultText: "두 발로 품을 감싸 쥔 채 잠에서 깨자, 방석 곁에 놓인 멸치 봉지 냄새가 더욱 포근하게 느껴졌다.",
        effects: { bond: 4, obedience: 2 }
      }
    ]
  },
  {
    id: "DREAM_02_GIANT_BOX",
    title: "끝없는 골판지 상자 미로",
    minWeek: 1,
    season: "any",
    body: "아지트보다 훨씬 거대한 골판지 상자들이 끝없이 이어진 미로가 펼쳐졌다. 모퉁이를 돌 때마다 바스락거리는 종이 뭉치와 낯선 발자국 소리가 호기심을 자극한다. 상자 천장 너머로는 익숙한 골목 바람이 솔솔 불어온다.",
    choices: [
      {
        label: "상자 벽을 긁어 새 통로를 뚫고 나간다",
        resultText: "아침에 일어나자마자 발톱을 쭉 펴며 온몸에 넘치는 에너지를 확인했다.",
        effects: { wild: 3, curiosity: 2 }
      },
      {
        label: "상자 틈새마다 숨겨진 쪽지를 읽어본다",
        resultText: "동네의 비밀 지도를 본 것만 같아 아침부터 골목 구석구석이 유난히 궁금해졌다.",
        effects: { curiosity: 4, stamina: 2 }
      }
    ]
  },
  {
    id: "DREAM_03_TALKING_MOON",
    title: "기와지붕 위 보름달의 속삭임",
    minWeek: 4,
    season: "any",
    body: "동네에서 가장 높은 기와지붕 끝에 앉아 있자 커다란 보름달이 코앞까지 내려와 낮게 속삭인다. 달빛은 고양이의 털끝을 은색으로 물들이며 52주의 계절이 지나고 나면 어떤 어른 고양이가 될지 묻는다. 밤공기는 차갑지만 가슴 한구석이 이상하게 따뜻하다.",
    choices: [
      {
        label: "달빛을 향해 길고 맑은 울음으로 대답한다",
        resultText: "자신의 목소리가 온 동네에 울려 퍼진 꿈 덕분에 아침 눈빛이 한층 또렷해졌다.",
        effects: { wild: 3, curiosity: 3 },
        addFlags: ["dream_moon_whisper"]
      },
      {
        label: "아지트 처마 밑에서 기다리는 단골 쪽을 바라보며 고개를 끄덕인다",
        resultText: "잠에서 깨어나자마자 아지트 문가에 머리를 부비며 조용히 골골송을 불렀다.",
        effects: { bond: 4, obedience: 2 },
        addFlags: ["dream_moon_whisper"]
      }
    ]
  },
  {
    id: "DREAM_04_WARM_KNEES",
    title: "세상에서 가장 따뜻한 담요 자리",
    minWeek: 2,
    season: "any",
    body: "비 오는 날의 젖은 털도, 차가운 골목 바닥도 없는 포근한 담요 자리 위에서 끝없이 잠들어 있다. 누군가 귓등을 천천히 쓰다듬을 때마다 온몸의 긴장이 솜사탕처럼 녹아내린다. 눈을 떠도 그 온기가 사라지지 않았으면 좋겠다고 생각한다.",
    choices: [
      {
        label: "담요 자리 위에서 앞발로 꾹꾹이를 이어간다",
        resultText: "아침까지 방석을 꾹꾹 누르던 습관이 남아 곁을 지나던 이의 웃음을 자아냈다.",
        effects: { bond: 5, stamina: 4 }
      },
      {
        label: "고개를 들어 쓰다듬어 주는 얼굴을 가만히 바라본다",
        resultText: "깨어난 뒤에도 곁에 다가온 이의 눈을 똑바로 마주 보며 한결 차분하게 앉아 있었다.",
        effects: { obedience: 4, bond: 3 }
      }
    ]
  },
  {
    id: "DREAM_05_PAPER_BUTTERFLY",
    title: "한지 나비가 이끄는 들판",
    minWeek: 3,
    season: "spring",
    body: "바람에 실려 온 연분홍 한지 나비 한 마리가 공터의 풀숲 사이로 춤을 추듯 날아간다. 발끝에 스치는 풀잎에서는 막 피어난 꽃향기가 번져 나온다. 나비는 닿을 듯 말 듯한 거리에서 자꾸 뒤를 돌아보며 고양이를 부른다.",
    choices: [
      {
        label: "낮게 웅크렸다가 단숨에 도약해 나비를 낚아챈다",
        resultText: "잠결에 뒷발을 파닥인 덕분인지 아침 몸놀림이 깃털처럼 가벼웠다.",
        effects: { wild: 4, stamina: 3 }
      },
      {
        label: "나비가 앉는 꽃송이를 하나씩 따라가며 구경한다",
        resultText: "꿈속에서 본 봄꽃 색깔이 선명해 오늘 산책이 무척 기대된다.",
        effects: { curiosity: 4, bond: 2 }
      }
    ]
  },
  {
    id: "DREAM_06_RAIN_CONCERT",
    title: "양철 지붕 위의 빗방울 합주",
    minWeek: 5,
    season: "summer",
    body: "세찬 여름비가 아지트 처마를 두드릴 때마다 빗방울 하나하나가 작은 북소리처럼 리듬을 만든다. 빗물이 고인 웅덩이 위에는 거꾸로 비친 골목길과 별빛이 일렁인다. 고양이는 비에 젖지 않는 투명한 우산 아래서 꼬리로 박자를 맞춘다.",
    choices: [
      {
        label: "웅덩이 속 그림자를 향해 앞발을 톡톡 튀겨본다",
        resultText: "물결처럼 일렁이던 감각이 남아 호기심 어린 눈빛으로 아지트 안을 두리번거렸다.",
        effects: { curiosity: 4, wild: 2 }
      },
      {
        label: "처마 밑에 웅크리고 빗소리 음악에 귀를 기울인다",
        resultText: "푹 자고 일어난 덕분에 체력이 말끔히 회복된 기분이다.",
        effects: { stamina: 8, obedience: 2 }
      }
    ]
  },
  {
    id: "DREAM_07_LIGHTHOUSE_FISH",
    title: "등대 불빛을 낚는 바다 꿈",
    minWeek: 8,
    season: "any",
    body: "검푸른 방파제 끝에 서자 커다란 등대 불빛이 낚싯줄처럼 바다 위로 길게 뻗어 나간다. 파도가 밀려올 때마다 작은 물고기들이 불빛을 따라 공중으로 뛰어오른다. 먼 수평선 너머에서 누군가 고양이의 이름을 부르는 것만 같다.",
    choices: [
      {
        label: "파도 끝까지 달려가 바닷바람을 정면으로 맞는다",
        resultText: "가슴이 뻥 뚫리는 꿈을 꾼 뒤라 아침부터 바깥 세상으로 나가고 싶어 안달이 났다.",
        effects: { wild: 4, curiosity: 3 },
        addFlags: ["dream_lighthouse_call"]
      },
      {
        label: "등대 계단 아래에 앉아 불빛이 돌아오는 걸 기다린다",
        resultText: "침착하게 기다리는 법을 배운 듯 한층 의젓한 태도로 하루를 시작했다.",
        effects: { obedience: 4, stamina: 4 },
        addFlags: ["dream_lighthouse_call"]
      }
    ]
  },
  {
    id: "DREAM_08_RED_YARN_MAZE",
    title: "동네를 잇는 붉은 털실 뭉치",
    minWeek: 6,
    season: "any",
    body: "아지트 문턱에서 굴러 나온 붉은 털실이 골목길과 편의점, 한옥 찻집을 지나 뒷산 정자까지 길게 이어져 있다. 털실이 지나간 자리마다 동네 사람들의 따뜻한 말소리가 방울처럼 매달려 있다. 실을 당길 때마다 고양이의 심장도 같이 두근거린다.",
    choices: [
      {
        label: "털실을 따라 동네 끝까지 전력으로 달려간다",
        resultText: "온 동네와 이어진 기분이 들어 아침 인사가 어느 때보다 활기찼다.",
        effects: { curiosity: 3, stamina: 4 },
        addFlags: ["dream_yarn_trail"]
      },
      {
        label: "털실을 앞발로 감아 아지트 쪽으로 조심히 당겨본다",
        resultText: "잠에서 깬 뒤 아지트 문가에 딱 붙어 떨어지지 않으려 했다.",
        effects: { bond: 5, obedience: 2 },
        addFlags: ["dream_yarn_trail"]
      }
    ]
  },
  {
    id: "DREAM_09_SHADOW_DUEL",
    title: "그림자와의 한밤 추격전",
    minWeek: 7,
    season: "any",
    body: "가로등 아래 길게 늘어진 내 그림자가 갑자기 스스로 움직이며 골목 담벼락 위로 뛰어오른다. 나와 똑같은 몸짓을 하면서도 한 박자 빠르게 도망가는 그림자를 놓칠 수 없다. 달빛 아래서 펼쳐진 숨 가쁜 추격전이 손에 땀을 쥐게 한다.",
    choices: [
      {
        label: "담벼락을 박차고 올라 그림자의 꼬리를 밟아 제압한다",
        resultText: "잠꼬대로 씩씩하게 냐옹거린 뒤, 눈을 뜨자마자 자신감 넘치는 걸음걸이를 보였다.",
        effects: { wild: 5, stamina: 3 }
      },
      {
        label: "갑자기 멈춰 서서 그림자가 무엇을 하려는지 관찰한다",
        resultText: "상대의 움직임을 먼저 살피는 여유가 생겨 아침 훈련 집중력이 높아졌다.",
        effects: { curiosity: 4, obedience: 3 }
      }
    ]
  },
  {
    id: "DREAM_10_TEAHOUSE_STEAM",
    title: "찻잔 김 속의 옛이야기",
    minWeek: 10,
    season: "autumn",
    body: "한옥 찻집 평상에 놓인 따뜻한 찻잔에서 피어오른 하얀 김이 고양이들을 닮은 구름 모양으로 흩어진다. 구름 속에서는 옛날 이 골목을 지키던 오래된 고양이의 이야기가 나긋하게 들려온다. 고요한 나무 향기가 온몸을 감싸 안는다.",
    choices: [
      {
        label: "평상에 길게 누워 옛 고양이의 이야기에 귀를 맡긴다",
        resultText: "깊고 편안한 잠을 잔 덕분에 아침 컨디션이 최상으로 올라왔다.",
        effects: { stamina: 9, bond: 3 }
      },
      {
        label: "김이 피어오르는 찻잔 주변을 맴돌며 향기를 추적한다",
        resultText: "낯선 향기와 이야기에 대한 궁금증이 샘솟아 코를 킁킁거리며 일어났다.",
        effects: { curiosity: 5, obedience: 1 }
      }
    ]
  },
  {
    id: "DREAM_11_SNOW_PAW_STAMPS",
    title: "첫눈 위에 찍은 비밀 지도",
    minWeek: 12,
    season: "winter",
    body: "세상이 온통 하얀 눈으로 덮인 새벽, 고양이의 분홍 발바닥이 닿는 곳마다 작은 꽃무늬 도장이 찍힌다. 발자국을 따라 걸어가니 눈 아래 숨겨져 있던 따뜻한 간식 상자와 반짝이는 구슬이 모습을 드러낸다. 차가운 눈송이도 꿈속에서는 하나도 시리지 않다.",
    choices: [
      {
        label: "눈밭을 뒹굴며 나만의 거대한 발자국 지도를 완성한다",
        resultText: "추위 따위는 두렵지 않다는 듯 아침부터 힘차게 기지개를 켰다.",
        effects: { wild: 4, curiosity: 3 },
        addFlags: ["dream_first_snow_map"]
      },
      {
        label: "단골 할머니도 따라올 수 있게 보폭을 맞춰 나란히 걷는다",
        resultText: "눈을 뜨자마자 아지트 문가에 나선 발소리에 맞춰 앞발을 내밀며 아침을 맞았다.",
        effects: { bond: 4, obedience: 3 },
        addFlags: ["dream_first_snow_map"]
      }
    ]
  },
  {
    id: "DREAM_12_TWO_SUNS",
    title: "처마 끝으로 들어온 두 개의 햇살",
    minWeek: 16,
    season: "any",
    body: "아지트 처마 끝 너머로 평소보다 훨씬 크고 따뜻한 두 개의 햇살이 나란히 방석 위로 내려앉는다. 하나는 자유로운 바깥바람의 빛이고, 다른 하나는 아지트 단골들의 목소리가 담긴 다정한 빛이다. 두 빛이 겹쳐지는 자리에서 고양이는 처음으로 앞날이 두렵지 않다고 느낀다.",
    choices: [
      {
        label: "바깥바람의 빛 쪽으로 앞발을 내밀어 본다",
        resultText: "더 넓은 세상을 향해 나아갈 용기가 가슴속에 차분히 쌓였다.",
        effects: { wild: 3, curiosity: 4, stamina: 3 }
      },
      {
        label: "두 빛이 포개진 한가운데에 둥글게 몸을 말고 잠든다",
        resultText: "충분한 휴식과 깊은 신뢰가 함께 채워져 하루가 든든하게 시작됐다.",
        effects: { bond: 5, obedience: 3, stamina: 5 }
      }
    ]
  }
];

/**
 * 현재 게임 상태(주차, 계절)에 맞는 꿈 이벤트 1종을 무작위 선택
 */
export function rollDreamEvent(gameState = {}, probability = 0.35) {
  if (Math.random() > probability) return null;
  const week = gameState.week || 1;
  const season = gameState.season || "spring";

  const pool = DREAM_EVENTS.filter((ev) => {
    if ((ev.minWeek || 1) > week) return false;
    if (ev.season && ev.season !== "any" && ev.season !== season) return false;
    return true;
  });

  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
