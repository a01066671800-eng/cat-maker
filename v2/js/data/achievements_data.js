// achievements_data.js — 업적 & 칭호 24종 (대선(@daeseon9)님 비서 모듈 원문)
// achievements_data.js
// 〈길냥이 메이커 2.0〉 다회차 업적 & 칭호 모듈 (24종)

/**
 * 기대하는 state 구조 예시:
 * {
 *   week: 52,
 *   gold: 1200,
 *   totalSpent: 0,
 *   breed: 'calico',
 *   stats: { obedience: 80, wild: 35, curiosity: 70, bond: 95, stamina: 60 },
 *   storyFlags: ['evt_healing_purr', ...], // Array 또는 Set
 *   visitedLocations: ['alley', 'park', 'market', 'cafe', 'hospital', 'harbor', 'hill'],
 *   allLocationsCount: 7,
 *   miniGameHighScores: { rhythm: 1200, fishing: 900, ... },
 *   meta: {
 *     totalClears: 3,
 *     clearedBreeds: ['cheese', 'calico', 'tuxedo'],
 *     unlockedEndings: ['home_sweet_home', 'alley_legend', ...],
 *     totalEventsSeen: 45,
 *     totalTapCount: 120,
 *   }
 * }
 */

const hasFlag = (state, flag) => {
  const flags = state?.storyFlags;
  if (!flags) return false;
  return flags instanceof Set ? flags.has(flag) : Array.isArray(flags) ? flags.includes(flag) : Boolean(flags[flag]);
};

export const ACHIEVEMENTS = [
  // --- 1. 성장 / 스탯 달성 ---
  {
    id: 'ach_bond_master',
    title: '영혼의 단짝',
    description: '유대감(bond) 스탯을 500 이상 달성했습니다.',
    rewardTitle: '고양이가 선택한 단짝',
    rewardHint: '다음 회차 시작 시 초기 유대감 +50 보너스 힌트',
    condition: (s) => (s.stats?.bond ?? 0) >= 500,
  },
  {
    id: 'ach_obedience_master',
    title: '매너의 정석',
    description: '순종도(obedience) 스탯을 450 이상 달성했습니다.',
    rewardTitle: '품격 있는 동거인',
    rewardHint: '골목 돌발 사고 발생 시 긍정 선택지 효율 상승',
    condition: (s) => (s.stats?.obedience ?? 0) >= 450,
  },
  {
    id: 'ach_wild_master',
    title: '길 위의 전설',
    description: '야생성(wild) 스탯을 450 이상 달성했습니다.',
    rewardTitle: '자유로운 야생의 벗',
    rewardHint: '야외 탐색 시 체력 소모 감소 힌트',
    condition: (s) => (s.stats?.wild ?? 0) >= 450,
  },
  {
    id: 'ach_curiosity_master',
    title: '호기심 대마왕',
    description: '호기심(curiosity) 스탯을 450 이상 달성했습니다.',
    rewardTitle: '천재 냥이 조련사',
    rewardHint: '특별/숨겨진 이벤트 발견 확률 증가',
    condition: (s) => (s.stats?.curiosity ?? 0) >= 450,
  },
  {
    id: 'ach_balanced_cat',
    title: '완벽한 균형',
    description: '순종도·야생성·호기심·유대감이 모두 325 이상입니다.',
    rewardTitle: '팔방미인 길냥이',
    rewardHint: '육각형 고양이 엔딩 루트 해금 힌트',
    condition: (s) => {
      const st = s.stats || {};
      return (st.obedience ?? 0) >= 325 && (st.wild ?? 0) >= 325 && (st.curiosity ?? 0) >= 325 && (st.bond ?? 0) >= 325;
    },
  },
  {
    id: 'ach_iron_stamina',
    title: '지치지 않는 에너자이저',
    description: '한 번도 쓰러지지 않고 26주 이상 체력 40 이상을 유지했습니다.',
    rewardTitle: '건강 지킴이',
    rewardHint: '휴식 효율 보너스 해금',
    condition: (s) => (s.week ?? 0) >= 26 && !hasFlag(s, 'fainted_once') && (s.stats?.stamina ?? 0) >= 40,
  },

  // --- 2. 경제 / 생활 챌린지 ---
  {
    id: 'ach_no_spend_52',
    title: '무지출 52주',
    // v4.4.1 — 지출 원장(totalSpent)은 '상점·아지트 목표 직접 구매'만 누적한다 (자동 보충·원터치 돌봄 자동 구매 제외)
    description: '상점·아지트 목표에서 직접 구매한 적 없이(자동 보충·원터치 자동 구매 제외) 52주를 완주했습니다.',
    rewardTitle: '전설의 자급자족 길냥이',
    rewardHint: '엔딩 앨범 특수 배지 해금',
    condition: (s) => (s.week ?? 0) >= 52 && (s.totalSpent ?? 0) === 0,
  },
  {
    id: 'ach_rich_butler',
    title: '간식 재벌',
    description: '보유 엽전을 150개 이상 모았습니다. (보유 상한 9999엽전)',
    rewardTitle: '츄르 백만장자',
    rewardHint: '고급 아지트 소품 조기 해금 힌트',
    // v4.4.1 — 업적 상태 어댑터(achievements_rules.achievementState)의 단일 출처 필드 gold 사용
    condition: (s) => (s.gold ?? 0) >= 150,
  },
  {
    id: 'ach_minimalist',
    title: '소박한 행복',
    description: '보유 엽전 100 이하로 52주를 따뜻하게 마쳤습니다.',
    rewardTitle: '마음이 부자인 길냥이',
    rewardHint: '감동 엔딩 대사 추가 해금',
    condition: (s) => (s.week ?? 0) >= 52 && (s.gold ?? 999) <= 100,
  },

  // --- 3. 탐험 / 관계 / 상호작용 ---
  {
    id: 'ach_all_alley_friends',
    title: '모든 골목의 친구',
    description: '마을 지도의 모든 구역을 방문하고 교류했습니다.',
    rewardTitle: '동네 마당발',
    rewardHint: '전 지역 랜덤 이벤트 도감 완성 힌트',
    condition: (s) => {
      const total = s.allLocationsCount ?? 7;
      const visited = Array.isArray(s.visitedLocations) ? s.visitedLocations.length : 0;
      return visited >= total;
    },
  },
  {
    id: 'ach_healing_touch',
    title: '말 없는 위로',
    description: '아픈 날의 수호자 이벤트를 통해 깊은 유대를 나눴습니다.',
    rewardTitle: '마음을 잇는 사람',
    rewardHint: '아지트 특별 애교 대사 해금',
    condition: (s) => hasFlag(s, 'evt_healing_purr'),
  },
  {
    id: 'ach_leaf_memory',
    title: '계절의 책갈피',
    description: '고양이가 물어다 준 나뭇잎 선물을 간직했습니다.',
    rewardTitle: '추억 수집가',
    rewardHint: '엔딩 포토카드 장식 프레임 해금',
    condition: (s) => hasFlag(s, 'evt_leaf_gift') || hasFlag(s, 'evt_pressed_leaf'),
  },
  {
    id: 'ach_feeder_angel',
    title: '골목의 천사',
    description: '동네 길고양이 급식소를 돌봐 주었습니다.',
    rewardTitle: '따뜻한 이웃',
    rewardHint: '길냥이 구조/연대 엔딩 조건 가산점',
    condition: (s) => hasFlag(s, 'evt_feeder_helper'),
  },
  {
    id: 'ach_vacuum_captain',
    title: '골목 배달 로봇의 선장',
    description: '배달 로봇에 올라탄 고양이의 모습을 포착했습니다.',
    rewardTitle: '유쾌한 기록자',
    rewardHint: '유머 이벤트 발생률 소폭 상승',
    condition: (s) => hasFlag(s, 'evt_vacuum_captain'),
  },
  {
    id: 'ach_azit_lover',
    title: '쓰다듬기 장인',
    description: '아지트에서 고양이를 누적 100회 이상 쓰다듬었습니다.',
    rewardTitle: '손길이 따뜻한 친구',
    rewardHint: '터치 시 하트 연출 강화',
    condition: (s) => (s.meta?.totalTapCount ?? 0) >= 100,
  },

  // --- 4. 품종 / 다회차 / 도감 컬렉션 ---
  {
    id: 'ach_first_clear',
    title: '첫 번째 1년',
    description: '무사히 첫 회차(52주) 엔딩을 맞이했습니다.',
    rewardTitle: '초보 골목 탐험가',
    rewardHint: '다회차 앨범 수집 길라잡이 활성화',
    condition: (s) => (s.meta?.totalClears ?? 0) >= 1,
  },
  {
    id: 'ach_three_clears',
    title: '익숙한 손길',
    description: '총 3회차 이상 엔딩을 달성했습니다.',
    rewardTitle: '베테랑 골목 탐험가',
    rewardHint: '2회차 이상 전용 빠른 스킵 옵션 해금',
    condition: (s) => (s.meta?.totalClears ?? 0) >= 3,
  },
  {
    id: 'ach_all_breeds_clear',
    title: '전 품종 1회차 클리어',
    description: '7가지 품종(치즈·고등어·삼색·턱시도·갈색태비·까망·하양)으로 모두 엔딩을 보았습니다.',
    rewardTitle: '만묘의 어머니/아버지',
    rewardHint: '특수 황금 타이틀 테마 해금',
    condition: (s) => {
      const required = ['cheese', 'mackerel', 'calico', 'tuxedo', 'brown_tabby', 'black', 'white'];
      const cleared = new Set(s.meta?.clearedBreeds || []);
      return required.every((b) => cleared.has(b));
    },
  },
  {
    id: 'ach_ending_collector_half',
    title: '갈림길의 여행자',
    description: '서로 다른 엔딩 3종 이상을 수집했습니다.',
    rewardTitle: '운명의 설계자',
    rewardHint: '미획득 엔딩 조건 힌트 열람 가능',
    condition: (s) => (s.meta?.unlockedEndings?.length ?? 0) >= 3,
  },
  {
    id: 'ach_ending_collector_all',
    title: '모든 미래를 본 자',
    description: '기본 엔딩 6종을 모두 해금했습니다.',
    rewardTitle: '그랜드 마스터 탐험가',
    rewardHint: '진엔딩·에필로그 스페셜 일러스트 해금',
    condition: (s) => (s.meta?.unlockedEndings?.length ?? 0) >= 6,
  },
  {
    id: 'ach_event_encyclopedia',
    title: '에피소드 수집가',
    description: '누적 40종 이상의 서로 다른 사건을 경험했습니다.',
    rewardTitle: '이야기꾼',
    rewardHint: '사건 회상 앨범 기능 해금',
    condition: (s) => (s.meta?.totalEventsSeen ?? 0) >= 40,
  },
  {
    id: 'ach_breed_event_complete',
    title: '품종의 이해자',
    description: '현재 키우는 품종의 고유 이벤트 2종을 모두 경험했습니다.',
    rewardTitle: '성격 파악 완료',
    rewardHint: '해당 품종 고유 엔딩 보너스',
    condition: (s) => {
      const b = s.breed;
      if (!b) return false;
      const prefix = `breed_${b}_`;
      const flags = s.storyFlags instanceof Set ? [...s.storyFlags] : Array.isArray(s.storyFlags) ? s.storyFlags : [];
      // 각 품종 고유 플래그 prefix 또는 이벤트 수 기준 체크
      return flags.filter((f) => f.startsWith(`${b}_`) || f.startsWith(prefix)).length >= 2;
    },
  },
  {
    id: 'ach_minigame_ace',
    title: '미니게임의 제왕',
    description: '아지트/산책 미니게임에서 1,000점 이상을 기록했습니다.',
    rewardTitle: '신의 손',
    rewardHint: '미니게임 보상 엽전 +20% 힌트',
    condition: (s) => Object.values(s.miniGameHighScores || {}).some((score) => score >= 1000),
  },
  {
    id: 'ach_catgrass_butler',
    title: '초록빛 배려',
    description: '고양이를 위해 안전한 캣그라스 화분을 마련해 주었습니다.',
    rewardTitle: '세심한 보호자',
    rewardHint: '아지트 돌봄 스탯 상승 보너스',
    condition: (s) => hasFlag(s, 'evt_catgrass_planted'),
  },
];

/**
 * 현재 게임 상태를 기준으로 새로 해금된 업적 목록을 반환합니다.
 * @param {object} gameState
 * @param {string[]|Set<string>} alreadyUnlockedIds
 */
export function evaluateAchievements(gameState, alreadyUnlockedIds = []) {
  const unlockedSet = alreadyUnlockedIds instanceof Set ? alreadyUnlockedIds : new Set(alreadyUnlockedIds);
  const newlyUnlocked = [];

  for (const ach of ACHIEVEMENTS) {
    if (unlockedSet.has(ach.id)) continue;
    try {
      if (ach.condition(gameState)) {
        newlyUnlocked.push({
          id: ach.id,
          title: ach.title,
          description: ach.description,
          rewardTitle: ach.rewardTitle,
          rewardHint: ach.rewardHint,
        });
      }
    } catch {
      // 개별 조건 오류 시 안전하게 건너뜀
    }
  }

  return newlyUnlocked;
}

export default ACHIEVEMENTS;
