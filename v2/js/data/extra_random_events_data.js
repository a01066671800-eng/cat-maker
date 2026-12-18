// extra_random_events_data.js — 추가 돌발 사건 20종 (길냥이 골목 세계관으로 전면 개편 — v2.2)
// extra_random_events_data.js
// 기존 40종과 겹치지 않는 생활 밀착·감동·유머 돌발 사건 20종
//  · 모든 사건은 길냥이의 골목·처마·쉼터·편의점·공터·찻집·바닷가를 배경으로 한다.
//  · 선택지마다 그 행동에 맞는 결과 문장(result)을 반드시 갖는다.

export const EXTRA_RANDOM_EVENTS = [
  {
    id: 'extra_evt_01',
    category: 'humor',
    title: '골목 벤치 위 긴급 점검',
    description: '아침 햇살이 드는 골목 목조 벤치 한가운데, 누가 두고 간 따뜻한 종이컵 옆자리를 차지하고 식빵처럼 앞발을 접어 앉습니다.',
    choices: [
      {
        label: '종이컵 옆에 바짝 붙어 온기를 나눠 받으며 버틴다',
        effects: { obedience: 4, curiosity: 4, bond: 3 },
        addFlags: ['evt_decoy_keyboard'],
        result: '종이컵의 온기가 옆구리에 스며들자 눈이 스르르 감겼다. 지나가던 발소리도 오늘은 부드럽게 들린다.',
      },
      {
        label: '벤치 앞을 지나는 사람의 발길을 붙잡아 본다',
        effects: { bond: 7, stamina: 3 },
        addFlags: ['evt_work_paused'],
        result: '고개를 갸웃하며 올려다보자 지나가던 아주머니가 웃음을 터뜨리고 종이컵 옆에 작은 멸치를 놓고 갔다.',
      },
    ],
  },
  {
    id: 'extra_evt_02',
    category: 'daily',
    title: '찻집 평상의 낡은 축음기',
    description: '한옥 찻집 처마 평상에 놓인 낡은 축음기에서 검은 판이 뱅글뱅글 돌기 시작합니다. 따라 고개를 빙글빙글 돌리며 넋을 놓고 바라봅니다.',
    choices: [
      {
        label: '방해하지 않고 조용히 뒤에서 지켜본다',
        effects: { curiosity: 6, stamina: -2 },
        result: '바늘이 판을 따라가며 흘리는 낮은 노래가 평상 끝까지 번졌다. 고개를 갸웃하며 한참을 그 자리에 앉아 있었다.',
      },
      {
        label: '찻집 주인의 치맛자락에 몸을 비비며 돌아가는 판을 가리킨다',
        effects: { bond: 5, obedience: 3 },
        result: '찻집 주인이 “이 소리가 좋아?” 하며 웃더니, 낡은 판을 한 장 더 올려 놓고 따뜻한 보리차를 내왔다.',
      },
    ],
  },
  {
    id: 'extra_evt_03',
    category: 'heartwarming',
    title: '감기 기운 날의 수호자',
    description: '찻집 주인이 감기 기운으로 처마 평상에 기대어 있는 날, 하루 종일 옆을 떠나지 않고 옆자리에 앞발을 올린 채 골골송을 부릅니다.',
    choices: [
      {
        label: '고마운 마음을 담아 조용히 이마를 비벼 준다',
        effects: { bond: 10, obedience: 4, stamina: 5 },
        addFlags: ['evt_healing_purr'],
        result: '이마를 비비자 찻집 주인이 “네 덕분에 낫겠다” 하며 웃었다. 포근한 온기가 이마끼리 오갔다.',
      },
      {
        label: '힘든 내색 대신 마당가에 앉아 지켜보며 곁을 지킨다',
        effects: { bond: 7, stamina: 6 },
        result: '마당가에 꼬리를 감고 앉아 지켰다. 찻집 주인이 문을 열 때마다 눈이 마주쳐 반가웠다.',
      },
    ],
  },
  {
    id: 'extra_evt_04',
    category: 'humor',
    title: '아지트 상자 밑의 비밀 창고',
    description: '아지트 상자 밑을 들췄더니 그동안 없어졌던 병뚜껑과 반짝이는 유리 조각 열댓 개가 가지런히 모여 있습니다.',
    choices: [
      {
        label: '위험한 것만 밀어내고 반짝이는 조각 하나는 남겨 둔다',
        effects: { obedience: 5, curiosity: 4, bond: 4 },
        addFlags: ['evt_secret_stash'],
        result: '날카로운 조각은 밀어내고 동그란 병뚜껑만 남겼다. 앞발로 톡 건드리니 딸그랑 소리가 좋다.',
      },
      {
        label: '창고를 들킨 기색을 보이며 뒷걸음질친다',
        effects: { obedience: 6, wild: -2 },
        result: '귀를 낮추고 슬금슬금 물러섰다. 그래도 숨겨 둔 보물이 어디 있는지는 잊지 않겠다고 다짐했다.',
      },
    ],
  },
  {
    id: 'extra_evt_05',
    category: 'daily',
    title: '택배 기사님과의 눈맞춤',
    description: '골목 어귀에 멈춘 택배 차에서 상자를 내려놓던 기사님이 담벼락 위의 너와 눈이 마주쳤습니다. 기사님이 귀엽다며 미소를 짓습니다.',
    choices: [
      {
        label: '담벼락 위에서 꼬리를 세우고 도도하게 고개를 끄덕여 답한다',
        effects: { obedience: 5, bond: 3 },
        result: '기사님이 “오늘도 수고했어요, 대장님” 하며 웃었다. 발송장을 정리하는 손길이 한결 가벼워 보였다.',
      },
      {
        label: '상자 냄새를 맡으며 용감하게 다가가 본다',
        effects: { curiosity: 5, bond: 4 },
        result: '상자 모서리에 코를 대니 먼 동네 냄새가 났다. 기사님이 “이건 재고 상자야” 하며 웃고는 가벼운 빈 상자를 하나 남기고 갔다.',
      },
    ],
  },
  {
    id: 'extra_evt_06',
    category: 'humor',
    title: '찻집 문 앞 보초',
    description: '찻집 문이 닫히자마자 문 틈으로 보송한 앞발을 쑥 내밀어 허공을 휘젓습니다. 안에서 인기척이 들릴 때마다 꼬리 끝이 살랑입니다.',
    choices: [
      {
        label: '문틈에 앞발을 살짝 대어 안쪽 발끝과 마주친다',
        effects: { bond: 6, curiosity: 4 },
        result: '문틈 너머 발끝과 살짝 부딪혔다. 안에서 들린 웃음소리에 만족스레 골골송을 불렀다.',
      },
      {
        label: '문 옆 화분 아래에 자리를 잡고 얌전히 기다린다',
        effects: { obedience: 4, bond: 5 },
        result: '화분 아래에 턱을 괴고 기다리자, 문이 열리며 따뜻한 차 향과 함께 주인의 손이 내려왔다.',
      },
    ],
  },
  {
    id: 'extra_evt_07',
    category: 'heartwarming',
    title: '깜짝 선물… 혹은 나뭇잎',
    description: '아지트 상자 위에 웬 반듯한 나뭇잎 하나가 놓여 있고, 그 옆에서 너는 뿌듯한 얼굴로 골목 어귀를 내려다보고 있습니다.',
    choices: [
      {
        label: '세상에서 가장 귀한 선물이라며 앞발로 살며시 눌러 둔다',
        effects: { bond: 8, wild: 3 },
        addFlags: ['evt_leaf_gift'],
        result: '나뭇잎을 앞발 밑에 고이 눌러 두고 꼬리를 높이 세웠다. 해 질 녘 골목이 한층 반짝여 보인다.',
      },
      {
        label: '입에 물어 찻집 처마 아래로 옮겨 둔다',
        effects: { bond: 9, curiosity: 2 },
        addFlags: ['evt_pressed_leaf'],
        result: '나뭇잎을 찻집 평상 끝에 내려놓자 주인이 “어머, 선물이네” 하며 활짝 웃었다.',
      },
    ],
  },
  {
    id: 'extra_evt_08',
    category: 'daily',
    title: '통나무 스크래처 단장',
    description: '아지트 통나무 스크래처에 발톱을 걸고 늘어지는 동작을 하려는데, 딱딱한 나무결에 발톱이 자꾸 걸립니다.',
    choices: [
      {
        label: '앞발을 번갈아 걸며 스크래처를 끝까지 긁어 본다',
        effects: { obedience: 7, bond: 4, stamina: -3 },
        result: '도드라진 나무결에 발톱을 걸어 차분히 긁어 냈다. 스크래처에 새 흠집이 선명하게 남았다.',
      },
      {
        label: '오늘은 앞발만 다듬고 나머지는 내일로 미룬다',
        effects: { bond: 5, obedience: 3 },
        result: '앞발만 깔끔히 단장하고 스크래처에 턱을 대었다. 내일은 뒷발도 해야지, 마음먹은 눈치다.',
      },
    ],
  },
  {
    id: 'extra_evt_09',
    category: 'humor',
    title: '비닐봉지 오케스트라',
    description: '구멍가게 옆에 놓인 종이봉투 안에 쏙 들어가, 바스락거리는 소리와 함께 혼자만의 신나는 연주회를 엽니다.',
    choices: [
      {
        label: '손잡이 부분만 밀어내고 안전하게 놀게 둔다',
        effects: { curiosity: 6, wild: 3, stamina: -4 },
        addFlags: ['evt_paper_bag_play'],
        result: '종이봉투가 바스락거릴 때마다 귀가 쫑긋 섰다. 한참을 그 안에서 뒹굴며 놀았다.',
      },
      {
        label: '봉투 겉면을 톡톡 두드리며 장단을 맞춰 준다',
        effects: { bond: 6, curiosity: 4, stamina: -3 },
        result: '톡톡 두드리는 장단에 맞춰 고개가 까딱까딱 움직였다. 골목 어귀에 작은 웃음이 번졌다.',
      },
    ],
  },
  {
    id: 'extra_evt_10',
    category: 'daily',
    title: '아지트 물그릇 찹찹 실험',
    description: '아지트 앞 돌확에 새로 길어 둔 맑은 물을 그냥 마시지 않고 앞발을 살짝 담갔다가 핥으며 수질 검사를 합니다.',
    choices: [
      {
        label: '물결을 따라 흔들리는 햇살을 앞발로 톡톡 건드려 본다',
        effects: { curiosity: 5, bond: 4 },
        result: '발끝에 잔물결이 동그랗게 퍼지자 신기한 듯 고개를 갸웃했다. 한참을 물장난에 빠져 있었다.',
      },
      {
        label: '물그릇 자리를 돌확 가운데로 옮겨 두고 맛있게 마신다',
        effects: { obedience: 5, stamina: 4 },
        result: '돌확 가운데에 자리를 잡고 시원하게 물을 마셨다. 목소리까지 맑아진 기분이다.',
      },
    ],
  },
  {
    id: 'extra_evt_11',
    category: 'heartwarming',
    title: '골목 어귀 마중 소리',
    description: '늦은 밤, 지친 발걸음으로 골목 어귀를 돌아서는데 담벼락 위에서 먼저 너를 알아보고 쪼르르 내려오는 발소리가 들립니다.',
    choices: [
      {
        label: '달려와 부비는 볼에 이마를 맞대어 준다',
        effects: { bond: 9, stamina: 4 },
        addFlags: ['evt_midnight_welcome'],
        result: '이마를 맞대자 낮게 골골송이 울렸다. 어두운 골목이 단번에 환해진 기분이다.',
      },
      {
        label: '발밑을 맴도는 꼬리를 따라 아지트까지 나란히 걷는다',
        effects: { obedience: 4, bond: 7, stamina: 6 },
        result: '반 걸음 앞서 걸으며 자꾸 뒤를 돌아보던 꼬리를 따라, 둘은 나란히 아지트 처마 아래로 들어왔다.',
      },
    ],
  },
  {
    id: 'extra_evt_12',
    category: 'humor',
    title: '가전제품 가게 쇼윈도의 새',
    description: '골목 입구 가전제품 가게 쇼윈도의 큰 화면에 작은 새와 물고기가 나오자, 유리 앞까지 다가가 앞발로 톡톡 쇼윈도를 만집니다.',
    choices: [
      {
        label: '쇼윈도에 코를 대고 화면 속 새의 움직임을 한참 눈으로 좇는다',
        effects: { obedience: 5, curiosity: 4 },
        result: '화면 속 새가 날 때마다 고개가 따라 움직였다. 쇼윈도에 코 자국이 동그랗게 남았지만 신경 쓰지 않았다.',
      },
      {
        label: '화면이 바뀔 때마다 꼬리를 살랑이며 반응을 보인다',
        effects: { curiosity: 8, stamina: -2 },
        result: '물고기가 헤엄칠 때마다 앞발이 유리를 긁었다. 가게 주인이 웃으며 채널을 새 영상으로 바꿔 주었다.',
      },
    ],
  },
  {
    id: 'extra_evt_13',
    category: 'daily',
    title: '골목 빨래 줄의 하얀 커튼',
    description: '바람에 부풀어 오른 골목 빨래 줄의 하얀 커튼이 나풀거립니다. 담벼락 위에서 본 솜털 같은 자락에 뛰어오르고 싶어집니다.',
    choices: [
      {
        label: '재빨리 내려와 커튼 자락을 앞발로 톡 건드려 본다',
        effects: { obedience: 6, wild: -2 },
        result: '손끝에 스친 커튼이 사르르 흔들렸다. 넘어지지 않게 바닥에 착지하니 뿌듯하다.',
      },
      {
        label: '담벼락 위에 앉아 커튼 사이로 스며드는 햇살을 눈으로 쫓는다',
        effects: { curiosity: 5, wild: 3, stamina: -4 },
        result: '커튼 틈으로 부서진 햇살이 골목 바닥에 얼룩을 만들었다. 한참을 그 얼룩 위에 앉아 있었다.',
      },
    ],
  },
  {
    id: 'extra_evt_14',
    category: 'heartwarming',
    title: '낡은 담요의 추억',
    description: '추운 날 아지트 상자에 넣어 둔 낡은 담요를 꺼내 펼치자, 바로 그 위에 꾹꾹이를 하며 눈을 감습니다.',
    choices: [
      {
        label: '버리지 않고 계속 아지트에 두기로 마음먹고 토닥여 준다',
        effects: { bond: 10, obedience: 3 },
        addFlags: ['evt_first_blanket'],
        result: '담요 위에서 앞발을 번갈아 꾹꾹 누르다, 그대로 몸을 동그랗게 말고 잠이 들었다.',
      },
      {
        label: '햇볕에 널어 말리고 상자 안에 새로 깔아 준다',
        effects: { bond: 7, stamina: 4 },
        result: '햇볕에 훈훈해진 담요를 상자에 깔아 주자, 기분 좋게 그 위에 엎드려 꼬리를 살랑였다.',
      },
    ],
  },
  {
    id: 'extra_evt_15',
    category: 'humor',
    title: '골목 배달 로봇 위의 선장',
    description: '편의점 앞에서 배달 로봇이 윙윙 소리를 내며 다가오자 경계하다가, 어느새 그 위에 올라타 골목을 순회합니다.',
    choices: [
      {
        label: '느긋하게 올라앉아 로봇이 가는 대로 골목을 누비고 다닌다',
        effects: { curiosity: 6, bond: 5 },
        addFlags: ['evt_vacuum_captain'],
        result: '윙윙거리는 로봇이 골목을 한 바퀴 돌았다. 담벼락 위 시점과 다른 풍경에 귀가 쫑긋 섰다.',
      },
      {
        label: '로봇이 멈추자 살며시 내려와 안전한 곳으로 비켜선다',
        effects: { obedience: 4, bond: 5 },
        result: '로봇이 편의점 앞에 도착하자 유유히 내렸다. 지켜보던 알바생이 엄지를 들어 보였다.',
      },
    ],
  },
  {
    id: 'extra_evt_16',
    category: 'daily',
    title: '이웃집 순한 강아지와의 조우',
    description: '골목 어귀에서 산책 나온 이웃집 순한 강아지와 마주쳐 꼬리를 부풀렸다가 곧 잠잠해집니다.',
    choices: [
      {
        label: '담벼락 위로 올라가 차분히 자리를 정리하고 내려다본다',
        effects: { obedience: 6, wild: -2, stamina: 3 },
        result: '담벼락 위에 앉아 꼬리를 감고 차분히 내려다봤다. 강아지는 멍멍 하고 인사하더니 제 길을 갔다.',
      },
      {
        label: '한 걸음 옆으로 비켜 서서 호기심 어린 눈으로 지켜본다',
        effects: { curiosity: 6, wild: 3 },
        result: '강아지가 지나가는 동안 고개를 갸웃하며 지켜봤다. 서로 먼저 건드리지 않는 예의를 지킨 셈이다.',
      },
    ],
  },
  {
    id: 'extra_evt_17',
    category: 'humor',
    title: '새벽 5시 반 첫 발소리',
    description: '해도 뜨기 전인 새벽 5시 반, 어김없이 골목 어귀에서 첫 발소리가 들립니다. 배가 슬슬 고파지는 시간입니다.',
    choices: [
      {
        label: '아지트 상자 속에서 상체만 빼꼼 내밀고 하품하며 기다린다',
        effects: { bond: 7, obedience: 3 },
        result: '상자 속에서 상체만 빼꼼 내밀고 기지개를 켰다. 골목 어귀에 불이 하나 둘 켜지기 시작한다.',
      },
      {
        label: '먼저 급식소 자리로 내려가 기다리며 아침을 맞는다',
        effects: { obedience: 5, stamina: 5 },
        result: '급식소 앞에 앉아 꼬리로 바닥을 툭툭 쳤다. 첫 바람이 차갑지만, 곧 따뜻한 냄새가 따라올 것이다.',
      },
    ],
  },
  {
    id: 'extra_evt_18',
    category: 'daily',
    title: '담벼락 화분 잎사귀 테러 위기',
    description: '골목 담벼락 위 화분의 길쭉한 잎사귀를 슬금슬금 노리며 입맛을 다시고 있습니다.',
    choices: [
      {
        label: '잎사귀를 건드리지 않고 옆에서 맡아 보기만 한다',
        effects: { curiosity: 5, obedience: 5, stamina: 4 },
        addFlags: ['evt_catgrass_planted'],
        result: '코끝을 잎사귀에 대고 킁킁 맡기만 했다. 화분 옆에 나고 있는 싹을 새로 찾아 냈다.',
      },
      {
        label: '화분 뒤편의 쓸모없는 마른 잡초만 골라 뜯어 먹는다',
        effects: { obedience: 6 },
        result: '마른 잡초만 골라 앞발로 눌러 뜯었다. 화분 주인은 신기한 듯 너를 바라보았다.',
      },
    ],
  },
  {
    id: 'extra_evt_19',
    category: 'heartwarming',
    title: '처마 평상 할머니 곁에서 체온 나누기',
    description: '찻집 처마 평상에 앉아 차를 마시던 할머니 곁으로 조용히 다가가, 옆자리에 몸을 동그랗게 말고 깊이 잠듭니다.',
    choices: [
      {
        label: '다리가 저려도 깨우지 않고 그대로 턱을 괴고 잠든다',
        effects: { bond: 9, stamina: 3 },
        result: '할머니가 조용히 담요 자락을 끌어다 등에 덮어 주었다. 처마 평상의 햇살이 유난히 따뜻하다.',
      },
      {
        label: '고맙다는 듯 꼬리를 감고 골골송을 미리 부른다',
        effects: { bond: 8, stamina: 8 },
        result: '골골송을 듣던 할머니가 “이 녀석, 춥지 않게 해 줘야겠네” 하며 따뜻한 방석을 밀어 주었다.',
      },
    ],
  },
  {
    id: 'extra_evt_20',
    category: 'daily',
    title: '동네 길냥이 급식소 순찰',
    description: '산책길에 마주친 동네 급식소가 비어 있어, 다른 길냥이들이 배불리 먹도록 밥그릇을 건드려 소리를 냅니다.',
    choices: [
      {
        label: '급식소 근처를 한 바퀴 돌며 다른 길냥이들을 불러 모아 본다',
        effects: { bond: 6, obedience: 5 },
        addFlags: ['evt_feeder_helper'],
        result: '낮게 울며 신호를 보내자 담벼락 뒤에서 고양이들이 하나둘 모여들었다. 밥그릇 앞이 금세 북적였다.',
      },
      {
        label: '자기 몫은 조금만 먹고 물그릇을 깨끗이 채워 둔다',
        effects: { bond: 7, wild: 2 },
        result: '사료를 조금만 먹고 물을 맑게 채워 두었다. 뒤따라온 작은 고양이가 고맙다는 듯 꼬리를 부빘다.',
      },
    ],
  },
];
