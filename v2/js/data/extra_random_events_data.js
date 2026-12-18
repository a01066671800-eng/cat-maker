// extra_random_events_data.js — 추가 돌발 사건 20종 (대선(@daeseon9)님 비서 모듈 원문)
// extra_random_events_data.js
// 기존 40종과 겹치지 않는 생활 밀착·감동·유머 돌발 사건 20종

export const EXTRA_RANDOM_EVENTS = [
  {
    id: 'extra_evt_01',
    category: 'humor',
    title: '키보드 위 긴급 점검',
    description: '중요한 메모를 적으려는 순간, 고양이가 보란 듯이 키보드 한가운데에 식빵을 굽고 앉습니다.',
    choices: [
      { label: '옆에 빈 노트북이나 상자를 미끼로 둔다', effects: { obedience: 4, curiosity: 4, bond: 3 }, addFlags: ['evt_decoy_keyboard'] },
      { label: '잠시 일을 멈추고 배를 쓰다듬어 준다', effects: { bond: 7, stamina: 3 }, addFlags: ['evt_work_paused'] },
    ],
  },
  {
    id: 'extra_evt_02',
    category: 'daily',
    title: '세탁기 탈수 구경',
    description: '세탁기 투명 창 앞에서 돌아가는 빨래를 따라 고개를 빙글빙글 돌리며 넋을 놓고 바라봅니다.',
    choices: [
      { label: '방해하지 않고 조용히 뒤에서 지켜본다', effects: { curiosity: 6, stamina: -2 } },
      { label: '따뜻하게 마른 수건을 꺼내 덮어준다', effects: { bond: 5, obedience: 3 } },
    ],
  },
  {
    id: 'extra_evt_03',
    category: 'heartwarming',
    title: '아픈 날의 수호자',
    description: '집사의 컨디션이 유독 처진 날, 하루 종일 옆을 떠나지 않고 가슴께에 앞발을 올린 채 골골송을 부릅니다.',
    choices: [
      { label: '고마운 마음을 담아 조용히 머리를 쓰다듬는다', effects: { bond: 10, obedience: 4, stamina: 5 }, addFlags: ['evt_healing_purr'] },
      { label: '힘든 내색 대신 웃으며 간식을 챙겨준다', effects: { bond: 7, stamina: 6 } },
    ],
  },
  {
    id: 'extra_evt_04',
    category: 'humor',
    title: '사라진 머리끈의 행방',
    description: '청소하려고 소파 밑을 들췄더니 그동안 없어졌던 머리끈과 병뚜껑 열댓 개가 가지런히 모여 있습니다.',
    choices: [
      { label: '위험한 것만 치우고 안전한 장난감 하나는 남겨둔다', effects: { obedience: 5, curiosity: 4, bond: 4 }, addFlags: ['evt_secret_stash'] },
      { label: '범인을 검거한 뒤 엉덩이를 토닥이며 훈계한다', effects: { obedience: 6, wild: -2 } },
    ],
  },
  {
    id: 'extra_evt_05',
    category: 'daily',
    title: '택배 기사님과의 눈맞춤',
    description: '현관문 틈 사이로 택배를 내려놓는 기사님과 눈이 마주쳤습니다. 기사님이 귀엽다며 미소를 짓습니다.',
    choices: [
      { label: '안전하게 안으로 데리고 들어와 문단속을 한다', effects: { obedience: 5, bond: 3 } },
      { label: '대문 안쪽에서 얌전히 배웅 인사를 시킨다', effects: { curiosity: 5, bond: 4 } },
    ],
  },
  {
    id: 'extra_evt_06',
    category: 'humor',
    title: '화장실 문 앞 보초',
    description: '문을 닫고 들어가자마자 문 밑 틈으로 보송한 앞발이 쑥 들어와 허공을 휘젓습니다.',
    choices: [
      { label: '손가락을 살짝 대어 악수를 해준다', effects: { bond: 6, curiosity: 4 } },
      { label: '문을 조금 열어 주어 안심시킨다', effects: { obedience: 4, bond: 5 } },
    ],
  },
  {
    id: 'extra_evt_07',
    category: 'heartwarming',
    title: '깜짝 선물… 혹은 나뭇잎',
    description: '현관 매트 위에 웬 반듯한 나뭇잎 하나가 놓여 있고, 고양이가 뿌듯한 얼굴로 집사를 쳐다봅니다.',
    choices: [
      { label: '세상에서 가장 귀한 선물이라며 크게 칭찬한다', effects: { bond: 8, wild: 3 }, addFlags: ['evt_leaf_gift'] },
      { label: '고마워한 뒤 몰래 작은 책갈피로 말려둔다', effects: { bond: 9, curiosity: 2 }, addFlags: ['evt_pressed_leaf'] },
    ],
  },
  {
    id: 'extra_evt_08',
    category: 'daily',
    title: '발톱 깎기 대작전',
    description: '길어진 발톱을 다듬으려 하자 눈치를 채고 스르르 미끄러지며 젤리 탈출을 시도합니다.',
    choices: [
      { label: '간식 튜브를 물리며 한 발씩 천천히 끝낸다', effects: { obedience: 7, bond: 4, stamina: -3 } },
      { label: '오늘은 앞발만 다듬고 내일을 기약한다', effects: { bond: 5, obedience: 3 } },
    ],
  },
  {
    id: 'extra_evt_09',
    category: 'humor',
    title: '비닐봉지 오케스트라',
    description: '장바구니에서 꺼낸 바스락거리는 종이봉투 안에 들어가 혼자만의 신나는 연주회를 엽니다.',
    choices: [
      { label: '손잡이 부분만 가위로 잘라 안전하게 놀게 둔다', effects: { curiosity: 6, wild: 3, stamina: -4 } },
      { label: '봉투 겉면을 톡톡 두드리며 장단을 맞춰준다', effects: { bond: 6, curiosity: 4, stamina: -3 } },
    ],
  },
  {
    id: 'extra_evt_10',
    category: 'daily',
    title: '물그릇 찹찹 실험',
    description: '새로 갈아준 깨끗한 물을 그냥 마시지 않고 앞발을 살짝 담갔다가 핥으며 수질 검사를 합니다.',
    choices: [
      { label: '흐르는 물 느낌의 분수 급수기를 고려해 본다', effects: { curiosity: 5, bond: 4 } },
      { label: '물그릇 위치를 밥그릇에서 조금 떨어뜨려 준다', effects: { obedience: 5, stamina: 4 } },
    ],
  },
  {
    id: 'extra_evt_11',
    category: 'heartwarming',
    title: '현관 앞 마중 소리',
    description: '늦은 밤 지친 발걸음으로 도어락을 누르자마자 안에서부터 쪼르르 달려오는 발소리가 들립니다.',
    choices: [
      { label: '신발도 벗기 전에 쪼그려 앉아 품에 안아준다', effects: { bond: 9, stamina: 4 }, addFlags: ['evt_midnight_welcome'] },
      { label: '손을 깨끗이 씻고 바로 저녁 캔을 따준다', effects: { obedience: 4, bond: 7, stamina: 6 } },
    ],
  },
  {
    id: 'extra_evt_12',
    category: 'humor',
    title: '다큐멘터리 시청자',
    description: 'TV 화면에 작은 새와 물고기가 나오자 화면 바로 앞까지 다가가 앞발로 톡톡 화면을 만집니다.',
    choices: [
      { label: '화면이 긁히지 않게 살짝 안아 뒤로 옮긴다', effects: { obedience: 5, curiosity: 4 } },
      { label: '고양이 전용 새 영상으로 바꿔 잠깐 틀어준다', effects: { curiosity: 8, stamina: -2 } },
    ],
  },
  {
    id: 'extra_evt_13',
    category: 'daily',
    title: '모기장 스파이더냥',
    description: '창밖 나방을 쫓다가 캣타워에서 모기장으로 뛰어오르려 해 아슬아슬한 순간이 펼쳐집니다.',
    choices: [
      { label: '재빨리 안아 내려주고 창문 잠금을 확인한다', effects: { obedience: 6, wild: -2 } },
      { label: '깃털 장난감으로 시선을 실내로 돌려준다', effects: { curiosity: 5, wild: 3, stamina: -4 } },
    ],
  },
  {
    id: 'extra_evt_14',
    category: 'heartwarming',
    title: '낡은 수건의 추억',
    description: '처음 구조해 왔을 때 덮어주었던 낡은 담요를 꺼내자 바로 그 위에 꾹꾹이를 하며 눈을 감습니다.',
    choices: [
      { label: '버리지 않고 계속 쓰기로 마음먹고 토닥여 준다', effects: { bond: 10, obedience: 3 }, addFlags: ['evt_first_blanket'] },
      { label: '깨끗하게 빨아 새 방석 위에 깔아준다', effects: { bond: 7, stamina: 4 } },
    ],
  },
  {
    id: 'extra_evt_15',
    category: 'humor',
    title: '무단 침입자 로봇청소기',
    description: '청소기가 윙 소리를 내며 다가오자 경계하다가 어느새 그 위에 올라타 거실을 순회합니다.',
    choices: [
      { label: '늠름한 선장님 모습을 사진으로 남긴다', effects: { curiosity: 6, bond: 5 }, addFlags: ['evt_vacuum_captain'] },
      { label: '놀라지 않게 청소기 전원을 잠시 꺼준다', effects: { obedience: 4, bond: 5 } },
    ],
  },
  {
    id: 'extra_evt_16',
    category: 'daily',
    title: '이웃집 강아지와의 조우',
    description: '복도 창 너머로 산책 나가는 이웃집 순한 강아지와 마주쳐 꼬리를 부풀렸다 곧 잠잠해집니다.',
    choices: [
      { label: '차분하게 잘 넘겼다고 간식으로 보상해 준다', effects: { obedience: 6, wild: -2, stamina: 3 } },
      { label: '호기심을 보이길래 창밖 구경을 조금 더 시킨다', effects: { curiosity: 6, wild: 3 } },
    ],
  },
  {
    id: 'extra_evt_17',
    category: 'humor',
    title: '모닝콜 냥펀치',
    description: '알람이 울리기도 전인 새벽 5시 반, 콧등을 톡 건드리며 밥 줄 시간이 되었다고 깨웁니다.',
    choices: [
      { label: '이불 속으로 쏙 끌어안아 다시 재운다', effects: { bond: 7, obedience: 3 } },
      { label: '자동 급식기 시간을 조금 앞당겨 설정한다', effects: { obedience: 5, stamina: 5 } },
    ],
  },
  {
    id: 'extra_evt_18',
    category: 'daily',
    title: '식물 잎사귀 테러 위기',
    description: '거실 한쪽 화분의 길쭉한 잎사귀를 슬금슬금 노리며 입맛을 다시고 있습니다.',
    choices: [
      { label: '고양이에게 안전한 캣그라스 화분을 따로 심어준다', effects: { curiosity: 5, obedience: 5, stamina: 4 }, addFlags: ['evt_catgrass_planted'] },
      { label: '화분을 고양이 손이 닿지 않는 높은 선반으로 옮긴다', effects: { obedience: 6 } },
    ],
  },
  {
    id: 'extra_evt_19',
    category: 'heartwarming',
    title: '서로의 체온 나누기',
    description: '소파에 기대어 책을 읽는데 조용히 무릎 위로 올라와 몸을 동그랗게 말고 깊이 잠듭니다.',
    choices: [
      { label: '다리가 저려도 깨우지 않고 그대로 책을 마저 읽는다', effects: { bond: 9, stamina: 3 } },
      { label: '얇은 무릎담요를 함께 덮고 낮잠에 동참한다', effects: { bond: 8, stamina: 8 } },
    ],
  },
  {
    id: 'extra_evt_20',
    category: 'daily',
    title: '동네 고양이 급식소 봉사',
    description: '산책길에 마주친 동네 급식소가 비어 있어 사료 몇 스푼을 채워두자 고양이가 조용히 곁을 지킵니다.',
    choices: [
      { label: '다른 길냥이들도 배부르게 먹길 바라며 자리를 뜬다', effects: { bond: 6, obedience: 5 }, addFlags: ['evt_feeder_helper'] },
      { label: '자기 영역을 양보한 기특한 마음에 칭찬해 준다', effects: { bond: 7, wild: 2 } },
    ],
  },
];
