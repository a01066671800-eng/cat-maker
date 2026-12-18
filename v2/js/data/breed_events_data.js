// breed_events_data.js — 7품종별 고유 성격 이벤트 14종 (대선(@daeseon9)님 비서 모듈 원문)
// breed_events_data.js
// 7품종별 고유 성격 이벤트 14종 (각 품종 2종)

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
        },
        {
          label: '가게 앞 햇볕에서 한참 더 애교를 부리게 둔다',
          effects: { wild: 3, curiosity: 4, bond: 4, stamina: -2 },
          addFlags: ['cheese_sunshine_idol'],
        },
      ],
    },
    {
      id: 'breed_cheese_02',
      breed: 'cheese',
      title: '식탐 레이더 발동',
      description: '부엌 찬장 맨 위칸에 숨겨둔 간식 봉지를 정확히 찾아내 앞발로 문을 톡톡 두드립니다.',
      choices: [
        {
          label: '정량만 덜어주며 기다리는 연습을 시킨다',
          effects: { obedience: 6, bond: 3, stamina: 4 },
          addFlags: ['cheese_polite_gourmet'],
        },
        {
          label: '기특해서 작은 간식 하나를 통째로 건넨다',
          effects: { wild: 2, bond: 7, stamina: 8 },
          addFlags: ['cheese_spoiled_gourmet'],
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
          label: '무사 귀환을 칭찬하며 발을 닦아준다',
          effects: { obedience: 4, bond: 6, stamina: -3 },
          addFlags: ['mackerel_night_watch'],
        },
        {
          label: '기세를 몰아 옆 골목까지 영역을 넓히게 둔다',
          effects: { wild: 7, curiosity: 4, stamina: -5 },
          addFlags: ['mackerel_sector_boss'],
        },
      ],
    },
    {
      id: 'breed_mackerel_02',
      breed: 'mackerel',
      title: '종이상자 해체 작업',
      description: '택배 상자가 도착하자마자 안에 들어가 모서리를 야무지게 뜯어내며 자신만의 요새를 만듭니다.',
      choices: [
        {
          label: '창문만 오려 주어 전용 비밀기지로 꾸며준다',
          effects: { curiosity: 6, bond: 6 },
          addFlags: ['mackerel_box_fortress'],
        },
        {
          label: '어질러진 종이 조각을 함께 치우며 놀아준다',
          effects: { obedience: 5, stamina: -4, bond: 4 },
          addFlags: ['mackerel_tidy_helper'],
        },
      ],
    },
  ],

  calico: [
    {
      id: 'breed_calico_01',
      breed: 'calico',
      title: '삼색 여왕님의 기분 전환',
      description: '방금까지 무릎 위에서 골골대더니 갑자기 꼬리를 탁 치며 방 한가운데로 걸어 나갑니다. 뭔가 원하는 게 있는 눈빛입니다.',
      choices: [
        {
          label: '잠시 거리를 두고 스스로 다가올 때까지 기다린다',
          effects: { obedience: 5, bond: 5 },
          addFlags: ['calico_respect_queen'],
        },
        {
          label: '새 깃털 장난감을 흔들어 시선을 사로잡는다',
          effects: { curiosity: 6, wild: 3, stamina: -4 },
          addFlags: ['calico_playful_mood'],
        },
      ],
    },
    {
      id: 'breed_calico_02',
      breed: 'calico',
      title: '거울 속 라이벌 발견',
      description: '전신 거울에 비친 자기 모습을 보고 등을 한껏 부풀리며 옆걸음으로 견제합니다.',
      choices: [
        {
          label: '부드럽게 이름을 불러 안심시켜 준다',
          effects: { obedience: 4, bond: 7 },
          addFlags: ['calico_mirror_calm'],
        },
        {
          label: '귀여운 모습을 한참 구경한 뒤 거울을 가려준다',
          effects: { curiosity: 5, wild: 4, stamina: -3 },
          addFlags: ['calico_mirror_rival'],
        },
      ],
    },
  ],

  tuxedo: [
    {
      id: 'breed_tuxedo_01',
      breed: 'tuxedo',
      title: '신사복 입고 우다다',
      description: '단정한 턱시도 차림으로 얌전히 앉아 있다가 갑자기 집 안을 최고 속도로 질주하며 코너를 돕니다.',
      choices: [
        {
          label: '낚싯대로 에너지를 시원하게 발산시켜 준다',
          effects: { wild: 5, bond: 5, stamina: -6 },
          addFlags: ['tuxedo_zoomies_cleared'],
        },
        {
          label: '간식으로 진정시키고 차분한 휴식을 유도한다',
          effects: { obedience: 6, bond: 4, stamina: 4 },
          addFlags: ['tuxedo_gentleman_rest'],
        },
      ],
    },
    {
      id: 'breed_tuxedo_02',
      breed: 'tuxedo',
      title: '앞발 꼼지락 문 열기',
      description: '닫힌 방문 손잡이를 가만히 관찰하더니 점프해서 앞발로 묵직하게 눌러 엽니다.',
      choices: [
        {
          label: '똑똑하다고 칭찬하며 거실 탐험을 허락한다',
          effects: { curiosity: 8, bond: 4, stamina: -3 },
          addFlags: ['tuxedo_smart_opener'],
        },
        {
          label: '안전 잠금장치를 달고 대신 노즈워크를 준다',
          effects: { obedience: 6, curiosity: 4, bond: 3 },
          addFlags: ['tuxedo_puzzle_solver'],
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
          label: '실컷 구르게 둔 뒤 따뜻한 수건으로 닦아준다',
          effects: { wild: 6, bond: 5, stamina: -3 },
          addFlags: ['brown_tabby_wild_spirit'],
        },
        {
          label: '흙 대신 캣닙 쿠션을 내밀어 유혹한다',
          effects: { obedience: 5, curiosity: 4, bond: 4 },
          addFlags: ['brown_tabby_catnip_fan'],
        },
      ],
    },
    {
      id: 'breed_brown_tabby_02',
      breed: 'brown_tabby',
      title: '은신술의 달인',
      description: '갈색 원목 가구와 바닥 색에 완벽하게 녹아들어 바로 앞에 있어도 찾기가 힘듭니다.',
      choices: [
        {
          label: '일부러 못 찾는 척하며 숨바꼭질을 해준다',
          effects: { curiosity: 5, bond: 7, stamina: -2 },
          addFlags: ['brown_tabby_hide_and_seek'],
        },
        {
          label: '방울 없는 작은 인식표나 스카프를 둘러준다',
          effects: { obedience: 6, bond: 4 },
          addFlags: ['brown_tabby_scarf_wearer'],
        },
      ],
    },
  ],

  black: [
    {
      id: 'breed_black_01',
      breed: 'black',
      title: '어둠 속 황금빛 눈동자',
      description: '불을 끈 밤, 소파 구석에서 동그란 눈만 반짝이며 조용히 집사의 움직임을 지켜봅니다.',
      choices: [
        {
          label: '어둠 속에서 손을 내밀어 코 인사를 나눈다',
          effects: { bond: 8, obedience: 3 },
          addFlags: ['black_night_companion'],
        },
        {
          label: '작은 불빛을 비춰 그림자 놀이를 해준다',
          effects: { curiosity: 6, wild: 4, stamina: -3 },
          addFlags: ['black_shadow_hunter'],
        },
      ],
    },
    {
      id: 'breed_black_02',
      breed: 'black',
      title: '행운의 검은 고양이 소문',
      description: '동네 어르신이 까만 털에 윤기가 흐른다며 복을 부르는 길고양이라고 쓰다듬어 주십니다.',
      choices: [
        {
          label: '어르신께 미소로 화답하며 얌전히 인사하게 한다',
          effects: { obedience: 5, bond: 6 },
          addFlags: ['black_lucky_charm'],
        },
        {
          label: '낯선 손길에 쑥스러워해 조용히 자리를 피한다',
          effects: { wild: 5, curiosity: 3 },
          addFlags: ['black_shy_mystic'],
        },
      ],
    },
  ],

  white: [
    {
      id: 'breed_white_01',
      breed: 'white',
      title: '눈부신 그루밍 타임',
      description: '조금만 먼지가 묻어도 곧바로 그루밍을 시작해 언제나 방금 빨래한 솜이불처럼 뽀얗습니다.',
      choices: [
        {
          label: '부드러운 브러시로 털 관리를 도와준다',
          effects: { bond: 7, obedience: 4 },
          addFlags: ['white_fluffy_cloud'],
        },
        {
          label: '창가 햇볕 아래서 마음껏 단장하게 둔다',
          effects: { stamina: 6, obedience: 3 },
          addFlags: ['white_sun_grooming'],
        },
      ],
    },
    {
      id: 'breed_white_02',
      breed: 'white',
      title: '작은 소리에도 쫑긋',
      description: '멀리서 들리는 작은 발자국 소리에도 귀를 바짝 세우고 창밖을 경계하다가 금세 집사 품으로 파고듭니다.',
      choices: [
        {
          label: '품에 안아 토닥이며 괜찮다고 속삭여 준다',
          effects: { bond: 8, obedience: 4 },
          addFlags: ['white_trusted_shelter'],
        },
        {
          label: '함께 창밖을 보며 안전하다는 걸 확인시켜 준다',
          effects: { curiosity: 6, bond: 5 },
          addFlags: ['white_window_watcher'],
        },
      ],
    },
  ],
};

export function getBreedEvents(breed) {
  return BREED_EVENTS[breed] || [];
}
