// stray_friends_data.js — 동네 고양이 친구들 6종 데이터 (알밤2호(@albam2ho9)님 비서 모듈 원문, v2 품종 키 매핑)
/**
 * 〈길냥이 메이커 2.0〉 동네 고양이 친구들(유기묘 동료) 시스템 6종 (stray_friends_data.js)
 * - 동네 탐험 중 만나는 6마리 길냥이 친구 데이터 및 친밀도별 아지트 방문/동반 산책 보너스
 */

export const STRAY_FRIENDS = [
  {
    id: "friend_kongi",
    name: "콩이",
    breed: "cheese",
    breedSource: "cheese_tabby",
    breedLabel: "치즈 태비",
    personality: "수다쟁이 골목 인싸",
    homeLocation: "alley",
    preferredSnack: "참치 캔",
    firstMeetEpisode: {
      title: "골목길 담벼락의 안내자",
      summary: "첫 탐험 중 길목을 헤매고 있을 때, 담벼락 위에서 '야옹!' 하고 우렁차게 울며 맛있는 멸치가 떨어지는 구석을 알려 준 넉살 좋은 치즈냥이다.",
      rewardStat: { bond: 2, curiosity: 2 }
    },
    affinityStages: {
      1: "담벼락 위에서 먼저 꼬리를 세우고 반갑게 인사한다.",
      2: "아지트 문 앞까지 따라와 기웃거리며 간식을 나눠 먹는다.",
      3: "비 오는 날에도 아지트 방석 한쪽을 차지하고 나란히 낮잠을 잔다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "아지트에 놀러 와 골목 소식을 전해 주어 유대감과 체력이 소폭 회복됩니다.",
        effects: { bond: 3, stamina: 8 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "골목길·편의점 앞 동반 산책 시 엽전 발견량이 25% 증가합니다.",
        effects: { coinMultiplier: 1.25, curiosity: 2 }
      }
    }
  },
  {
    id: "friend_night",
    name: "까망이",
    breed: "black",
    breedSource: "all_black",
    breedLabel: "까망 (올블랙)",
    personality: "조용한 야행성 지킴이",
    homeLocation: "convenience",
    preferredSnack: "닭가슴살 육포",
    firstMeetEpisode: {
      title: "편의점 가로등 아래의 그림자",
      summary: "늦은 밤 편의점 앞 화단에서 낯선 들개와 마주쳤을 때, 조용히 앞을 가로막아 상황을 정리해 준 의리파 검은 고양이다.",
      rewardStat: { wild: 3, bond: 1 }
    },
    affinityStages: {
      1: "가로등 그림자 속에서 슬쩍 눈인사만 건네고 사라진다.",
      2: "편의점 앞에서 사료 한 알을 내밀면 조심스레 옆에 앉아 함께 먹는다.",
      3: "밤이 깊어지면 아지트 처마를 지키며 골목 길냥이들의 든든한 보디가드가 되어 준다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "아지트 순찰 후 안전감을 불어넣어 야생미와 유대감이 함께 오릅니다.",
        effects: { wild: 3, bond: 2 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "밤 시간대 동반 산책 시 체력 소모가 20% 감소하고 위험 이벤트 회피율이 오릅니다.",
        effects: { staminaCostMultiplier: 0.8, avoidHazardBonus: 0.25 }
      }
    }
  },
  {
    id: "friend_moru",
    name: "모루",
    breed: "mackerel",
    breedSource: "mackerel_tabby",
    breedLabel: "고등어 태비",
    personality: "호기심 많은 보물찾기 대장",
    homeLocation: "vacant_lot",
    preferredSnack: "동결건조 북어",
    firstMeetEpisode: {
      title: "공터 풀숲의 반짝이는 병뚜껑",
      summary: "공터 덤불 속에서 반짝이는 유리구슬과 엽전을 한가득 모아 둔 비밀 창고를 자랑하며 절반을 선뜻 내어준 쾌활한 친구다.",
      rewardStat: { curiosity: 4 }
    },
    affinityStages: {
      1: "풀숲에서 툭 튀어나와 나뭇잎을 선물로 던져 주고 간다.",
      2: "아지트 입구에 매일 다른 작은 소품(단추, 솔방울 등)을 물고 찾아온다.",
      3: "함께 공터를 누비며 숨겨진 제작 재료와 희귀 아이템을 쏙쏙 찾아낸다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "수제 간식 공방에 쓸 수 있는 탐험 재료를 1개 물어다 줍니다.",
        effects: { giftRandomMaterial: 1, curiosity: 2 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "동반 산책 시 숨겨진 아이템·재료 발견 확률이 30% 상승합니다.",
        effects: { itemDropBonus: 0.3, curiosity: 3 }
      }
    }
  },
  {
    id: "friend_nabi",
    name: "연꽃이",
    breed: "calico",
    breedSource: "calico",
    breedLabel: "삼색이",
    personality: "우아하고 깐깐한 멋쟁이",
    homeLocation: "teahouse",
    preferredSnack: "가다랑어포",
    firstMeetEpisode: {
      title: "한옥 찻집 처마 밑의 다도 선생",
      summary: "찻집 장독대 위에서 흐트러짐 없이 그루밍을 하다가, 흙 묻은 내 고양이의 털을 보고 직접 앞발로 다듬어 준 품위 있는 삼색냥이다.",
      rewardStat: { obedience: 3, bond: 1 }
    },
    affinityStages: {
      1: "먼발치에서 그루밍을 하며 은근슬쩍 자태를 뽐낸다.",
      2: "아지트에 놀러 와 예절 바르게 앉아 함께 차 향기를 맡는다.",
      3: "서로의 귀를 핥아 줄 만큼 각별한 단짝이 되어 매력을 한껏 끌어올려 준다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "아지트에서 함께 그루밍을 하며 온순함과 유대감이 크게 상승합니다.",
        effects: { obedience: 4, bond: 2 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "한옥 찻집 앞·기와지붕 산책 시 동네 이웃 호감도 및 평가전 인상 점수가 추가됩니다.",
        effects: { npcAffinityBonus: 2, obedience: 2 }
      }
    }
  },
  {
    id: "friend_baram",
    name: "바람이",
    breed: "white",
    breedSource: "russian_blue",
    breedLabel: "하양 (러시안 블루 계열)",
    personality: "자유로운 지붕 위 산책가",
    homeLocation: "tiled_roof",
    preferredSnack: "연어 큐브",
    firstMeetEpisode: {
      title: "기와지붕 끝의 노을 감상",
      summary: "높은 기와지붕에 올라가기 망설이던 날, 가볍게 점프 시범을 보이며 동네가 한눈에 내려다보이는 명당을 내어준 은빛 고양이.",
      rewardStat: { wild: 2, curiosity: 2 }
    },
    affinityStages: {
      1: "지붕 평상 끝에서 바람을 맞으며 고개만 살짝 끄덕인다.",
      2: "가끔 아지트 지붕 위로 찾아와 처마 끝을 톡톡 건드리고 간다.",
      3: "뒷산 정자와 기와지붕을 잇는 비밀 지름길을 알려 주며 함께 질주한다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "바깥 바람의 활력을 전해 주어 체력과 야생미가 고르게 오릅니다.",
        effects: { stamina: 10, wild: 2 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "기와지붕·뒷산 정자 탐험 시 희귀 스냅 포착 확률이 높아집니다.",
        effects: { rareSnapBonus: 0.25, wild: 2 }
      }
    }
  },
  {
    id: "friend_mulgyeol",
    name: "물결이",
    breed: "tuxedo",
    breedSource: "tuxedo",
    breedLabel: "턱시도",
    personality: "낭만적인 바닷가 낚시꾼",
    homeLocation: "seaside",
    preferredSnack: "고등어 구이",
    firstMeetEpisode: {
      title: "방파제 등대 밑의 생선 나눔",
      summary: "등대지기 아저씨가 건넨 작은 생선 한 마리를 혼자 먹지 않고 반으로 갈라 밀어 주었던 마음씨 따뜻한 턱시도 고양이.",
      rewardStat: { bond: 3, stamina: 5 }
    },
    affinityStages: {
      1: "파도 소리를 들으며 방파제 끝에서 나란히 바다를 바라본다.",
      2: "아지트에 바닷바람 냄새가 배어 있는 조개껍데기를 선물로 가져온다.",
      3: "산책할 때마다 맛있는 생선 간식을 구해 오는 최고의 파트너가 된다."
    },
    bonuses: {
      azitVisit: {
        minAffinity: 2,
        description: "맛있는 생선 간식을 나눠 먹어 체력이 크게 회복되고 유대감이 오릅니다.",
        effects: { stamina: 15, bond: 3 }
      },
      walkTogether: {
        minAffinity: 3,
        description: "바닷가 방파제 동반 산책 시 미니게임 보너스 점수(+15%)와 체력 회복 효과가 적용됩니다.",
        effects: { minigameScoreMultiplier: 1.15, stamina: 5 }
      }
    }
  }
];

/**
 * 특정 지역에서 만날 수 있는 길냥이 친구 목록 반환
 */
export const STRAY_BREED_TO_V2 = { cheese_tabby: 'cheese', all_black: 'black', mackerel_tabby: 'mackerel', calico: 'calico', russian_blue: 'white', tuxedo: 'tuxedo' };

export function getStrayFriendsByLocation(locationId) {
  return STRAY_FRIENDS.filter((f) => f.homeLocation === locationId);
}

/**
 * 친구 ID와 현재 친밀도 레벨(1~3)에 따라 활성화된 보너스 효과 반환
 */
export function getFriendBonusEffects(friendId, affinityLevel = 1) {
  const friend = STRAY_FRIENDS.find((f) => f.id === friendId);
  if (!friend) return null;

  return {
    friendName: friend.name,
    azitVisitActive: affinityLevel >= friend.bonuses.azitVisit.minAffinity ? friend.bonuses.azitVisit : null,
    walkTogetherActive: affinityLevel >= friend.bonuses.walkTogether.minAffinity ? friend.bonuses.walkTogether : null
  };
}
