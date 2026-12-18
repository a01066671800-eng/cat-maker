// post_ending_data.js — 엔딩 후 자유 아지트 모드 & 에필로그 대화 16종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 엔딩 후 자유 아지트 모드 & 에필로그 대화 16종 (post_ending_data.js)
 * - 52주 엔딩 이후 아지트 재진입 시 자유 돌봄·쓰다듬기·추억 회상·NG+ 전환 지원
 */
export const POST_ENDING_CONFIG = {
  modeId: "free_azit_epilogue",
  allowWeeklyAdvance: false,
  enabledActions: ["pet", "talk_epilogue", "open_album", "open_accessories", "open_board", "start_ng_plus"],
  ngPlusCarryOver: {
    keepAlbums: true,
    keepEndingsHistory: true,
    keepOwnedAccessories: true,
    keepDreamFlags: false,
    startingBonusCoins: 200,
    startingStatBonus: { bond: 25, stamina: 10 }
  }
};

export const EPILOGUE_DIALOGUES = [
  {
    id: "EPI_01",
    endingCategory: "all",
    trigger: "pet",
    mood: "happy",
    line: "52주 동안 닳도록 받아 온 골목 이웃들의 손길인데도, 오늘따라 유난히 더 따뜻하고 포근하다. (가르랑~)"
  },
  {
    id: "EPI_02",
    endingCategory: "all",
    trigger: "recall",
    mood: "nostalgic",
    line: "처음 골목길 박스에서 덜덜 떨던 날이 엊그제 같은데, 어느새 이 아지트가 세상에서 제일 안전한 집이 되었네."
  },
  {
    id: "EPI_03",
    endingCategory: "all",
    trigger: "idle",
    mood: "calm",
    line: "이제는 달력을 넘기지 않아도 괜찮아. 처마 끝에 들어온 오후 햇살만큼이나 느긋하게 쉬어도 되는 시간이다."
  },
  {
    id: "EPI_04",
    endingCategory: "all",
    trigger: "pet",
    mood: "affectionate",
    line: "손가락 끝이 턱 아래를 스치자 고개를 쭉 내밀며 눈을 가늘게 뜬다. '우리 오래오래 같이 있자'라고 말하는 것 같다."
  },
  {
    id: "EPI_05",
    endingCategory: "bond",
    trigger: "recall",
    mood: "warm",
    line: "비 오던 날 편의점 파라솔 밑에서 같이 떨던 기억, 아직도 선명해. 그때부터 내 세상은 이 골목의 단골들 중심으로 돌기 시작했거든."
  },
  {
    id: "EPI_06",
    endingCategory: "bond",
    trigger: "pet",
    mood: "happy",
    line: "아지트 어귀에 누군가의 발소리가 들리자마자 마중 나와 발목에 둥글게 몸을 감는다."
  },
  {
    id: "EPI_07",
    endingCategory: "wild",
    trigger: "recall",
    mood: "proud",
    line: "기와지붕 끝에서 동네 전체를 내려다보던 바람의 맛! 비록 아지트로 돌아와도 그 당당한 기백은 여전히 눈빛에 살아 있다."
  },
  {
    id: "EPI_08",
    endingCategory: "wild",
    trigger: "idle",
    mood: "playful",
    line: "처마 끝으로 참새 그림자가 스치자 꼬리 끝이 살짝 씰룩거리지만, 금세 곁을 지나는 이 쪽을 돌아보며 씨익 웃는 듯한 표정을 짓는다."
  },
  {
    id: "EPI_09",
    endingCategory: "curiosity",
    trigger: "recall",
    mood: "curious",
    line: "한옥 찻집 장독대 뒤, 바닷가 방파제 끝, 뒷산 정자까지… 우리가 함께 밟았던 동네의 모든 비밀이 아직도 반짝인다."
  },
  {
    id: "EPI_10",
    endingCategory: "curiosity",
    trigger: "pet",
    mood: "curious",
    line: "지나가는 이의 주머니에서 무슨 냄새가 나는지 코를 킁킁거리더니, 별것 없어도 기분이 좋은지 앞발로 톡톡 장난을 친다."
  },
  {
    id: "EPI_11",
    endingCategory: "obedience",
    trigger: "recall",
    mood: "gentle",
    line: "처음엔 사람 손이 무섭기만 했는데, 이제는 이름만 불러도 제일 먼저 고개를 돌리는 의젓한 어른 고양이가 되었다."
  },
  {
    id: "EPI_12",
    endingCategory: "obedience",
    trigger: "idle",
    mood: "calm",
    line: "방석 위에 네 발을 가지런히 모으고 앉아 찻집 주인이 차 마시는 모습을 조용히 지켜본다."
  },
  {
    id: "EPI_13",
    endingCategory: "all",
    trigger: "recall",
    mood: "warm",
    line: "동네 게시판에 올라오던 소문들 기억나? 다들 우리를 '동네 최고의 콤비'라고 불렀던 게 괜히 뿌듯하다."
  },
  {
    id: "EPI_14",
    endingCategory: "all",
    trigger: "idle",
    mood: "dreamy",
    line: "가끔은 또 다른 계절, 또 다른 골목에서 처음 만나는 꿈을 꾸기도 해. 하지만 어떤 시작이든 결국 너를 만나겠지."
  },
  {
    id: "EPI_15",
    endingCategory: "all",
    trigger: "pet",
    mood: "happy",
    line: "머리부터 꼬리 끝까지 천천히 쓰다듬어 주자 기분이 최고조에 달했는지 방석 위에서 꾹꾹이를 시작한다."
  },
  {
    id: "EPI_16",
    endingCategory: "all",
    trigger: "recall",
    mood: "hopeful",
    line: "우리의 1년은 멋진 마침표를 찍었지만, 원한다면 언제든 첫 만남의 봄날로 다시 여행을 떠날 수 있어!"
  }
];

/**
 * 엔딩 이후 아지트에서 상황(pet / recall / idle)에 맞는 에필로그 대사 1종 반환
 */
export function getEpilogueDialogue(gameState = {}, trigger = null) {
  const stats = gameState.stats || {};
  const dominant = ["bond", "wild", "curiosity", "obedience"].reduce((best, key) =>
    (stats[key] || 0) > (stats[best] || 0) ? key : best
  , "bond");

  const pool = EPILOGUE_DIALOGUES.filter((d) => {
    const catOk = d.endingCategory === "all" || d.endingCategory === dominant;
    const trigOk = !trigger || d.trigger === trigger;
    return catOk && trigOk;
  });

  const target = pool.length > 0 ? pool : EPILOGUE_DIALOGUES;
  return target[Math.floor(Math.random() * target.length)];
}

/**
 * 새 회차(NG+) 시작 시 기존 세이브에서 인계 항목을 반영한 초기 상태 생성
 */
export function buildNewGamePlusState(prevState = {}) {
  const carry = POST_ENDING_CONFIG.ngPlusCarryOver;
  return {
    week: 1,
    season: "spring",
    cycleCount: (prevState.cycleCount || 1) + 1,
    coins: (prevState.coins || 0) + carry.startingBonusCoins,
    stats: {
      obedience: 50,
      wild: 50,
      curiosity: 50,
      bond: 50 + (carry.startingStatBonus.bond || 0),
      stamina: 80 + (carry.startingStatBonus.stamina || 0)
    },
    albumUnlocked: carry.keepAlbums ? [...(prevState.albumUnlocked || [])] : [],
    endingsAchieved: carry.keepEndingsHistory ? [...(prevState.endingsAchieved || [])] : [],
    ownedAccessories: carry.keepOwnedAccessories ? [...(prevState.ownedAccessories || ["acc_bell_ribbon"])] : ["acc_bell_ribbon"],
    storyFlags: {}
  };
}
