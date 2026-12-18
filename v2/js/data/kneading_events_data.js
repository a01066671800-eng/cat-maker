// kneading_events_data.js — 꾹꾹이 2종·눈키스 이벤트 & 한지 수채화 프롬프트 2종 (대선(@daeseon9)님 비서 모듈 원문)
// kneading_events_data.js
// 고양이 '꾹꾹이' & '눈키스' 특별 이벤트 3종 + 제미나이 1:1 한지 수채화 프롬프트 2종

export const EVENT_FIRST_KNEADING = {
  id: 'event_first_kneading',
  title: '작은 앞발의 첫 꾹꾹이',
  stageRange: ['kitten', 'juvenile'],
  minWeek: 4,
  maxWeek: 24,
  triggerCondition: {
    minBond: 125,
    requiredNotFlags: ['first_kneading_seen'],
  },
  description:
    '포근한 담요 방석 위에 웅크리고 있던 고양이가 갑자기 눈을 지그시 감더니, 양쪽 앞발을 번갈아 오므렸다 펴며 꾹꾹 누르기 시작합니다. 작은 발바닥 젤리가 닿을 때마다 미세한 골골송이 울려 퍼집니다.',
  choices: [
    {
      id: 'stay_still_and_pet',
      label: '움직이지 않고 조용히 등을 쓸어준다',
      resultText:
        '머리를 쓰다듬는 손길에 안심했는지 꾹꾹이 속도가 한결 편안해졌습니다. 한참을 담요 위에서 맴돌다 그대로 방석 위에서 새근새근 잠들었습니다.',
      effects: {
        bond: 10,
        obedience: 6,
        stamina: 4,
      },
      addFlags: ['first_kneading_seen', 'kneading_blanket_lover'],
    },
    {
      id: 'praise_and_treat',
      label: '기특하다며 작게 칭찬하고 간식을 건넨다',
      resultText:
        '칭찬 소리에 귀를 쫑긋 세우더니 앞발을 한 번 더 힘차게 꾹 누르고는 간식을 맛있게 받아먹었습니다. 이 방석이 세상에서 제일 안전한 곳임을 배운 듯합니다.',
      effects: {
        bond: 8,
        obedience: 4,
        stamina: 8,
      },
      addFlags: ['first_kneading_seen', 'kneading_treat_memory'],
    },
  ],
};

export const EVENT_HEALING_KNEADING = {
  id: 'event_healing_kneading',
  title: '고단한 밤의 힐링 마사지',
  stageRange: ['adult', 'master'],
  minWeek: 27,
  triggerCondition: {
    minBond: 350,
    weatherOrMood: ['rain', 'tired_night'],
    requiredNotFlags: ['healing_kneading_seen'],
  },
  description:
    '처마 끝에 빗소리가 톡톡 떨어지는 피곤한 밤, 찻집 처마 평상에 기대어 있던 주인의 옆자리로 고양이가 조심스레 올라옵니다. 걱정스러운 듯 얼굴을 한 번 핥아주더니, 묵직하고 리드미컬한 앞발로 천천히 꾹꾹이 마사지를 시작합니다.',
  choices: [
    {
      id: 'lean_back_and_rest',
      label: '고양이에게 몸을 맡기고 눈을 감는다',
      resultText:
        '일정한 박자의 꾹꾹이와 따스한 체온 덕분에 하루의 피로가 눈 녹듯 사라집니다. 고양이는 주인이 잠들 때까지 배 위에서 묵묵히 자리를 지켜주었습니다.',
      effects: {
        bond: 14,
        obedience: 6,
        stamina: 12,
      },
      addFlags: ['healing_kneading_seen', 'kneading_master_cat'],
      grantTitle: '꾹꾹이 단골 손님',
      diaryEntry: {
        id: 'diary_healing_kneading_rest',
        title: '빗소리보다 다정한 밤의 꾹꾹이',
        text: '몸이 천근만근이던 밤, 녀석이 배 위에 올라와 조용히 꾹꾹이를 해주었다. 작은 앞발에 담긴 온기 덕분에 어느새 깊은 잠에 빠져들었다.',
      },
    },
    {
      id: 'whisper_thanks_and_hold',
      label: '고맙다고 속삭이며 두 손으로 감싸 안아준다',
      resultText:
        '주인의 목소리를 알아들은 듯 꾹꾹이를 멈추고 가슴에 턱을 괴며 더 큰 골골송을 들려줍니다. 말없이도 서로의 마음을 확인한 특별한 밤이 되었습니다.',
      effects: {
        bond: 16,
        obedience: 8,
        stamina: 6,
      },
      addFlags: ['healing_kneading_seen', 'kneading_heart_sync'],
      grantTitle: '꾹꾹이 단골 손님',
      diaryEntry: {
        id: 'diary_healing_kneading_hold',
        title: '말없이 전해진 꾹꾹이의 위로',
        text: '고맙다는 한마디에 녀석이 내 품으로 파고들며 골골송을 불렀다. 오늘 밤만큼은 내가 아니라 녀석이 나를 돌보는 보호자 같았다.',
      },
    },
  ],
};

export const KNEADING_ART_PROMPT = {
  id: 'art_kneading_hanji',
  aspectRatio: '1:1',
  style: 'traditional Korean Hanji watercolor',
  prompt:
    '1:1 square illustration, soft traditional Korean Hanji paper texture, warm ink-wash and transparent watercolor style. A cute {breed} cat sitting on a cozy cream knitted lap blanket, gently kneading with alternating front paws, eyes half-closed in pure bliss, soft golden lamp light illuminating whiskers and pink paw pads, warm comforting indoor evening mood, delicate brush strokes, minimal clean background, no text, no watermark.',
};

export const EVENT_SLOW_BLINK_KISS = {
  id: 'event_slow_blink_kiss',
  title: '고양이의 가장 깊은 고백, 눈키스',
  stageRange: ['juvenile', 'adult', 'master'],
  minWeek: 16,
  triggerCondition: {
    minBond: 325,
    timeOfDay: 'evening',
    requiredNotFlags: ['slow_blink_kiss_seen'],
  },
  description:
    '노을빛이 잦아든 조용한 저녁 아지트, 처마 끝에 앉아 있던 고양이가 곁에 선 주인과 눈이 마주치자 고개를 살짝 기울입니다. 그리고는 세상에서 가장 평온한 표정으로 두 눈을 지그시 감았다가 아주 천천히 다시 뜨며 고양이만의 사랑 인사, 눈키스를 건넵니다.',
  choices: [
    {
      id: 'reply_with_slow_blink',
      label: '나도 천천히 눈키스로 화답하기',
      resultText:
        '곁에 있던 이 역시 천천히 눈을 감았다 뜨자, 고양이가 기쁜 듯 꼬리를 둥글게 말고 작게 "냐앙" 대답합니다. 아지트 가득 말보다 깊은 신뢰가 조용히 내려앉습니다.',
      effects: {
        bond: 15,
        obedience: 8,
        curiosity: 3,
      },
      addFlags: ['slow_blink_kiss_seen', 'slow_blink_mutual_love'],
      grantTitle: '마음이 통하는 단골',
      diaryEntry: {
        id: 'diary_slow_blink_reply',
        title: '눈빛으로 주고받은 사랑해',
        text: '고요한 저녁 아지트에서 녀석이 먼저 천천히 눈을 감았다 떠 주었다. 나도 똑같이 눈키스로 답해 주자, 녀석이 한참을 기분 좋게 꼬리를 흔들었다.',
      },
    },
    {
      id: 'reach_out_gently',
      label: '조용히 손 내밀기',
      resultText:
        '조심스레 내민 손끝에 고양이가 다가와 작은 코를 톡 대고 뺨을 부빕니다. 서두르지 않는 다정함이 서로의 거리를 완전히 허물어뜨렸습니다.',
      effects: {
        bond: 13,
        obedience: 6,
        stamina: 5,
      },
      addFlags: ['slow_blink_kiss_seen', 'slow_blink_gentle_touch'],
      grantTitle: '마음이 통하는 단골',
      diaryEntry: {
        id: 'diary_slow_blink_hand',
        title: '손끝에 닿은 조용한 신뢰',
        text: '눈키스를 보내온 녀석에게 조용히 손을 내밀자 망설임 없이 다가와 뺨을 부볐다. 오늘 이 순간이 오래도록 기억에 남을 것 같다.',
      },
    },
  ],
};

export const SLOW_BLINK_ART_PROMPT = {
  id: 'art_slow_blink_hanji',
  aspectRatio: '1:1',
  style: 'traditional Korean Hanji watercolor',
  prompt:
    '1:1 square illustration, traditional Korean Hanji paper texture, soft ink-wash and transparent watercolor style. Close-up of a serene {breed} cat sitting in a quiet evening hideout near a window at dusk, giving a gentle affectionate slow blink with eyes softly half-closed, warm amber sunset and soft lantern glow on its fur, calm poetic atmosphere, delicate brush strokes, clean minimal background, no text, no watermark.',
};

export default {
  EVENT_FIRST_KNEADING,
  EVENT_HEALING_KNEADING,
  KNEADING_ART_PROMPT,
  EVENT_SLOW_BLINK_KISS,
  SLOW_BLINK_ART_PROMPT,
};
