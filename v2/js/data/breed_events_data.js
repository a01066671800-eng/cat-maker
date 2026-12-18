// breed_events_data.js — 7품종별 고유 성격 이벤트 14종 (길냥이 골목 세계관 · v2.2 개편)
// breed_events_data.js
// 7품종별 고유 성격 이벤트 14종 (각 품종 2종)
//  · 모든 사건은 골목·처마·쉼터·공터·찻집 등 야외 생활권을 배경으로 하고,
//    선택지마다 그 행동에 맞는 결과 문장(result)을 갖는다.

export const BREED_EVENTS = {
  cheese: [
    {
      id: 'breed_cheese_01',
      breed: 'cheese',
      title: '치즈태비의 넉살 영업',
      description: '동네 반찬가게 앞에서 배를 보이며 누워 지나가는 손님들의 발길을 붙잡습니다. 가게 주인이 웃으며 멸치 한 줌을 내어줍니다.',
      choices: [
        {
          label: '사장님께 인사하고 멸치만 감사히 받는다',
          effects: { obedience: 4, bond: 5, stamina: 6 },
          addFlags: ['cheese_alley_mascot'],
          result: '고개를 숙여 인사하자 사장님이 “얌전하네” 하며 멸치 한 줌을 넉넉히 내밀었다. 배가 든든해졌다.',
        },
        {
          label: '가게 앞 햇볕에서 한참 더 애교를 부리게 둔다',
          effects: { wild: 3, curiosity: 4, bond: 4, stamina: -2 },
          addFlags: ['cheese_sunshine_idol'],
          result: '햇볕 아래에서 몸을 뒤집어 보이자 지나가던 손님들이 하나둘 웃고 멈춰 섰다. 가게 앞이 금세 북적였다.',
        },
      ],
    },
    {
      id: 'breed_cheese_02',
      breed: 'cheese',
      title: '식탐 레이더 발동',
      description: '반찬가게 진열대 아래에 숨겨 둔 간식 봉지를 정확히 찾아내 앞발로 톡톡 두드립니다.',
      choices: [
        {
          label: '한 번에 조금씩만 받아 기다리는 연습을 한다',
          effects: { obedience: 6, bond: 3, stamina: 4 },
          addFlags: ['cheese_polite_gourmet'],
          result: '두드리던 앞발을 멈추고 얌전히 앉자, 사장님이 한입만큼 덜어 주었다. 기다리는 것도 나쁘지 않다.',
        },
        {
          label: '기특한 눈빛으로 한 번 더 간절히 올려다본다',
          effects: { wild: 2, bond: 7, stamina: 8 },
          addFlags: ['cheese_spoiled_gourmet'],
          result: '올려다보는 눈빛에 사장님이 웃음을 터뜨리며 작은 간식 하나를 통째로 건넸다. 오늘은 대성공이다.',
        },
      ],
    },
  ],

  mackerel: [
    {
      id: 'breed_mackerel_01',
      breed: 'mackerel',
      title: '골목 순찰 반장',
      description: '새벽마다 담벼락 위를 한 바퀴 돌며 낯선 냄새가 없는지 꼼꼼히 점검합니다. 동네 고양이들도 슬슬 눈치를 봅니다.',
      choices: [
        {
          label: '무사 귀환을 칭찬하며 앞발의 먼지를 털어 준다',
          effects: { obedience: 4, bond: 6, stamina: -3 },
          addFlags: ['mackerel_night_watch'],
          result: '담벼락 위에서 내려오자 곁을 지나던 이가 앞발의 먼지를 털어 주었다. 순찰이 끝난 기분이 좋다.',
        },
        {
          label: '기세를 몰아 옆 골목까지 영역을 넓혀 본다',
          effects: { wild: 7, curiosity: 4, stamina: -5 },
          addFlags: ['mackerel_sector_boss'],
          result: '한 수 위 담벼락을 넘어 옆 골목까지 둘러보았다. 낯선 냄새가 아직은 없어 마음이 놓인다.',
        },
      ],
    },
    {
      id: 'breed_mackerel_02',
      breed: 'mackerel',
      title: '종이상자 해체 작업',
      description: '구멍가게 옆에 굴러다니던 종이상자를 발견하자마자 안에 들어가 모서리를 야무지게 뜯어내며 자신만의 요새를 만듭니다.',
      choices: [
        {
          label: '한쪽 면만 오려 내어 출입구가 있는 비밀기지로 꾸며 본다',
          effects: { curiosity: 6, bond: 6 },
          addFlags: ['mackerel_box_fortress'],
          result: '출입구를 정면으로 돌리자 온 골목에서 제일 아늑한 요새가 되었다. 상자 안으로 쏙 들어가 꼬리를 살랑였다.',
        },
        {
          label: '어질러진 종이 조각을 발톱으로 밀어 모아 본다',
          effects: { obedience: 5, stamina: -4, bond: 4 },
          addFlags: ['mackerel_tidy_helper'],
          result: '찢어진 종이 조각을 한곳에 모아 두었다. 정리된 상자 옆이 유난히 깔끔해 보인다.',
        },
      ],
    },
  ],

  calico: [
    {
      id: 'breed_calico_01',
      breed: 'calico',
      title: '삼색 여왕님의 기분 전환',
      description: '방금까지 담요 방석 위에서 골골대더니 갑자기 꼬리를 탁 치며 골목 한가운데로 걸어 나갑니다. 뭔가 원하는 게 있는 눈빛입니다.',
      choices: [
        {
          label: '잠시 거리를 두고 스스로 다가올 때까지 기다린다',
          effects: { obedience: 5, bond: 5 },
          addFlags: ['calico_respect_queen'],
          result: '한 걸음 물러서서 기다리자, 잠시 후 제 발로 다가와 몸을 비볐다. 기다려 준 보람이 있다.',
        },
        {
          label: '새 깃털 장난감을 흔들어 시선을 사로잡는다',
          effects: { curiosity: 6, wild: 3, stamina: -4 },
          addFlags: ['calico_playful_mood'],
          result: '깃털이 흔들리자 눈빛이 단번에 반짝였다. 폴짝 뛰어올라 깃털을 낚아채더니 한참을 놀았다.',
        },
      ],
    },
    {
      id: 'breed_calico_02',
      breed: 'calico',
      title: '물웅덩이 속 라이벌 발견',
      description: '비 온 뒤 골목에 고인 물웅덩이에 비친 자기 모습을 보고 등을 한껏 부풀리며 옆걸음으로 견제합니다.',
      choices: [
        {
          label: '부드럽게 이름을 불러 안심시켜 준다',
          effects: { obedience: 4, bond: 7 },
          addFlags: ['calico_mirror_calm'],
          result: '이름이 들리자 부풀렸던 등이 스르르 내려앉았다. 물웅덩이의 그림자도 따라 조용해졌다.',
        },
        {
          label: '귀여운 모습을 한참 구경한 뒤 물웅덩이를 밟아 흔들어 준다',
          effects: { curiosity: 5, wild: 4, stamina: -3 },
          addFlags: ['calico_mirror_rival'],
          result: '앞발로 물을 톡 건드리자 물웅덩이 속 라이벌이 찰랑이며 사라졌다. 한판 이긴 기분이다.',
        },
      ],
    },
  ],

  tuxedo: [
    {
      id: 'breed_tuxedo_01',
      breed: 'tuxedo',
      title: '신사복 입고 우다다',
      description: '단정한 턱시도 차림으로 얌전히 앉아 있다가 갑자기 골목을 최고 속도로 질주하며 모퉁이를 돕니다.',
      choices: [
        {
          label: '강아지풀 낚싯대로 에너지를 시원하게 발산시켜 준다',
          effects: { wild: 5, bond: 5, stamina: -6 },
          addFlags: ['tuxedo_zoomies_cleared'],
          result: '강아지풀을 쫓아 골목 끝까지 내달렸다. 한참을 뛰고 나니 숨은 차도 마음은 개운하다.',
        },
        {
          label: '간식으로 진정시키고 처마 그늘에서 차분히 쉬게 한다',
          effects: { obedience: 6, bond: 4, stamina: 4 },
          addFlags: ['tuxedo_gentleman_rest'],
          result: '간식 냄새에 발걸음이 스르르 느려졌다. 처마 그늘에 앉아 단정하게 앞발을 모으고 숨을 고른다.',
        },
      ],
    },
    {
      id: 'breed_tuxedo_02',
      breed: 'tuxedo',
      title: '앞발 꼼지락 문 열기',
      description: '찻집의 닫힌 덧문 손잡이를 가만히 관찰하더니 점프해서 앞발로 묵직하게 눌러 엽니다.',
      choices: [
        {
          label: '똑똑하다고 칭찬하며 마당까지 탐험하게 둔다',
          effects: { curiosity: 8, bond: 4, stamina: -3 },
          addFlags: ['tuxedo_smart_opener'],
          result: '덧문이 열리자 마당 너머 장독대까지 둘러보았다. 손잡이를 여는 법을 익힌 게 뿌듯하다.',
        },
        {
          label: '문을 살짝 잠그고 대신 냄새 퍼즐 놀이를 준다',
          effects: { obedience: 6, curiosity: 4, bond: 3 },
          addFlags: ['tuxedo_puzzle_solver'],
          result: '문 앞에 놓인 간식 봉지를 코로 톡톡 밀어 열었다. 머리로 푸는 쪽이 더 재밌다는 걸 알아냈다.',
        },
      ],
    },
  ],

  brown_tabby: [
    {
      id: 'breed_brown_tabby_01',
      breed: 'brown_tabby',
      title: '야생 본능의 흙목욕',
      description: '마당 화단 구석의 뽀송한 흙을 발견하자 온몸을 비비며 야생 고양이 시절의 위장술을 뽐냅니다.',
      choices: [
        {
          label: '실컷 구르게 둔 뒤 마른 수건으로 털을 털어 준다',
          effects: { wild: 6, bond: 5, stamina: -3 },
          addFlags: ['brown_tabby_wild_spirit'],
          result: '흙을 뒤집어쓴 털을 털어 내자 갈색 털이 한층 짙어 보인다. 야생의 냄새가 솔솔 난다.',
        },
        {
          label: '흙 대신 캣닙 주머니를 내밀어 유혹한다',
          effects: { obedience: 5, curiosity: 4, bond: 4 },
          addFlags: ['brown_tabby_catnip_fan'],
          result: '캣닙 냄새가 번지자 흙에서 고개를 들어 코를 킁킁거렸다. 이내 주머니 위에 배를 깔고 뒹굴었다.',
        },
      ],
    },
    {
      id: 'breed_brown_tabby_02',
      breed: 'brown_tabby',
      title: '은신술의 달인',
      description: '갈색 흙담과 마른 풀숲 색에 완벽하게 녹아들어 바로 앞에 있어도 찾기가 힘듭니다.',
      choices: [
        {
          label: '일부러 못 찾는 척하며 숨바꼭질을 해준다',
          effects: { curiosity: 5, bond: 7, stamina: -2 },
          addFlags: ['brown_tabby_hide_and_seek'],
          result: '한참을 두리번거리다 그제야 찾아내자, 눈을 가늘게 뜨고 꼬리를 살랑이며 만족해했다.',
        },
        {
          label: '방울 없는 작은 천 스카프를 목에 둘러준다',
          effects: { obedience: 6, bond: 4 },
          addFlags: ['brown_tabby_scarf_wearer'],
          result: '갈색 털에 자주빛 스카프가 쏙 어울린다. 이제는 멀리서도 한눈에 찾을 수 있겠다.',
        },
      ],
    },
  ],

  black: [
    {
      id: 'breed_black_01',
      breed: 'black',
      title: '어둠 속 황금빛 눈동자',
      description: '불 꺼진 골목, 상자 쉼터 구석에서 동그란 노란 눈만 반짝이며 조용히 골목의 움직임을 지켜봅니다.',
      choices: [
        {
          label: '어둠 속에서 손을 내밀어 코 인사를 나눈다',
          effects: { bond: 8, obedience: 3 },
          addFlags: ['black_night_companion'],
          result: '손끝에 코를 살짝 대고 냄새를 맡더니, 이내 이마를 손바닥에 부볐다. 어둠이 한결 포근해졌다.',
        },
        {
          label: '작은 등불을 비춰 그림자 놀이를 해준다',
          effects: { curiosity: 6, wild: 4, stamina: -3 },
          addFlags: ['black_shadow_hunter'],
          result: '등불에 길어진 그림자를 앞발로 쫓았다. 노란 눈이 등불을 따라 반짝반짝 빛났다.',
        },
      ],
    },
    {
      id: 'breed_black_02',
      breed: 'black',
      title: '행운의 검은 고양이 소문',
      description: '동네 어르신이 까만 털에 윤기가 흐른다며 복을 부르는 길냥이라고 쓰다듬어 주십니다.',
      choices: [
        {
          label: '어르신께 미소로 화답하며 얌전히 인사하게 한다',
          effects: { obedience: 5, bond: 6 },
          addFlags: ['black_lucky_charm'],
          result: '어르신이 이마를 쓸어 주며 “오늘도 복 좀 주고 가라” 하고 웃었다. 발끝이 따뜻해졌다.',
        },
        {
          label: '낯선 손길에 고개를 숙여 조용히 자리를 피한다',
          effects: { wild: 5, curiosity: 3 },
          addFlags: ['black_shy_mystic'],
          result: '한 걸음 물러서서 담벼락 위로 올라갔다. 어르신은 그런 모습이 더 신비롭다며 웃었다.',
        },
      ],
    },
  ],

  white: [
    {
      id: 'breed_white_01',
      breed: 'white',
      title: '눈부신 그루밍 타임',
      description: '조금만 먼지가 묻어도 곧바로 그루밍을 시작해 언제나 방금 햇볕에 말린 솜처럼 뽀얗습니다.',
      choices: [
        {
          label: '부드러운 브러시로 털 관리를 도와준다',
          effects: { bond: 7, obedience: 4 },
          addFlags: ['white_fluffy_cloud'],
          result: '빗질에 기분이 좋아졌는지 몸을 길게 늘였다. 흰 털이 햇살에 눈부시게 반짝인다.',
        },
        {
          label: '처마 끝 햇볕 아래서 마음껏 단장하게 둔다',
          effects: { stamina: 6, obedience: 3 },
          addFlags: ['white_sun_grooming'],
          result: '처마 끝 햇볕 아래 앉아 앞발을 핥으며 단장에 열중했다. 흰 털이 한층 더 보송해 보인다.',
        },
      ],
    },
    {
      id: 'breed_white_02',
      breed: 'white',
      title: '작은 소리에도 쫑긋',
      description: '멀리서 들리는 작은 발자국 소리에도 귀를 바짝 세우고 골목 어귀를 경계하다가 금세 익숙한 곁으로 파고듭니다.',
      choices: [
        {
          label: '품에 안아 토닥이며 괜찮다고 속삭여 준다',
          effects: { bond: 8, obedience: 4 },
          addFlags: ['white_trusted_shelter'],
          result: '품 안에서 떨리던 몸이 금세 스르르 풀렸다. 낮게 골골송을 부르며 이마를 파고들었다.',
        },
        {
          label: '함께 골목 어귀를 살피며 안전하다는 걸 확인시켜 준다',
          effects: { curiosity: 6, bond: 5 },
          addFlags: ['white_window_watcher'],
          result: '나란히 서서 골목 어귀를 바라보았다. 아무 일 없다는 걸 확인하자 꼬리가 천천히 올라갔다.',
        },
      ],
    },
  ],
};

export function getBreedEvents(breed) {
  return BREED_EVENTS[breed] || [];
}
