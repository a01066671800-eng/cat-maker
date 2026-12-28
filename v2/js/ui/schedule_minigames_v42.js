// 〈길냥이 메이커〉 v4.2 — 4대 핵심 통합 미니게임 런처 + 스케줄 상황 선택 이벤트 + 아기 시절 짧은 수채화 선택 순간
// 파일명: js/ui/schedule_minigames_v42.js
//  · 사냥 → 사냥놀이(hunt_proto) · 영역 순찰 → 영역 다툼 v2.1(duel_proto) · 휴식 → 담요 꾹꾹이(blanket_proto)
//  · 동네 인사 / 훈련 → PM 실행창 안 2택 상황 선택 보너스 이벤트 (알맞은 선택 120~130% · 무시/시간초과 시 자동 100%)
//  · 1~4주 아기 시절: 어미젖 꾹꾹이(knead_proto)만 미니게임으로 두고, 나머지 돌봄(쓰다듬기·그루밍 재우기·형제놀이)은
//    수채화 그림 + 2택 선택 순간으로 교체 (작은 돌봄 가중치·기질 시드 보너스)
//  · 통합 모듈 규격: mount(container, mctx) → cleanup, mctx.done({ score, grade, bonus, stats })
import { el, assetUrl } from './dom.js';
// v4.3 — 영역 다툼 시작 화면 버프 간식(⚡ 캣닢 츄르 +15%) 표시·자동 소모
import { ensureActiveBuffs, duelBuffInfo, consumeDuelBuff } from '../core/buff_snacks_v43.js';

/* =========================================================================
 * 1. 스케줄 5대 활동 → v4.2 핵심 게임/상황 선택 메타
 * ========================================================================= */

export const V42_SCHEDULE_GAMES = Object.freeze({
  hunt_forage: Object.freeze({
    id: 'hunt_play',
    activityId: 'hunt_forage',
    emoji: '🎯',
    title: '사냥놀이',
    short: '사냥놀이',
    desc: '수풀이 흔들리면 톡! 독두꺼비·가시벌레는 피하세요 (20초)',
    module: '../minigames/integrated/hunt_play_v42.js',
    legacyKind: 'hunt',
    choice: false,
  }),
  // v4.8.1 — '생선가게 서리'가 사냥/먹이수급에서 분리된 6번째 독립 스케줄 활동 (5주차 해금)
  fish_heist: Object.freeze({
    id: 'fish_heist',
    activityId: 'fish_heist',
    emoji: '🐟',
    title: '생선가게 몰래 서리',
    short: '생선가게 서리',
    desc: '꾹 눌러 살금살금 · 사장님이 돌아보기 전 손 떼기! 45초 안에 생선 3마리',
    module: '../minigames/integrated/fish_heist_v47.js',
    legacyKind: 'fish_heist',
    choice: false,
    unlockWeek: 5,
  }),
  patrol_clash: Object.freeze({
    id: 'duel_v2',
    activityId: 'patrol_clash',
    emoji: '⚔️',
    title: '영역 다툼 v2.1',
    short: '영역 다툼',
    desc: '큰 글씨 행동만! ✋ 기다려! 땐 손 떼기 — 반사 대결 (하트 5·HP 8/11/14)',
    module: '../minigames/integrated/duel_v2_v42.js',
    legacyKind: 'territory_fight',
    choice: false,
  }),
  rest_walk: Object.freeze({
    id: 'blanket_knead',
    activityId: 'rest_walk',
    emoji: '🛏️',
    title: '담요 꾹꾹이',
    short: '담요 꾹꾹이',
    desc: '싱글·더블·양발 동시·꾹~ 홀드 → 골골송 폭발 → 쓰담쓰담! (30초)',
    module: '../minigames/integrated/blanket_knead_v42.js',
    legacyKind: 'rest',
    choice: false,
  }),
  // v4.10 — '동네 인사' 칸 = 🧩 냥냥짝(패 잇기 v3) · '훈련 / 그루밍' 칸 = 💥 냥냥팡(매치3 v2) (5주차+ 직접 플레이)
  social_parttime: Object.freeze({
    id: 'nyangnyang_jjak',
    activityId: 'social_parttime',
    emoji: '🧩',
    title: '냥냥짝',
    short: '냥냥짝',
    desc: '같은 패 두 장을 2번 이하로 꺾이는 길로 잇기! 1단계 6×8 · 16종 패 (연습 1~3단계 최대 24종) · 3:00',
    module: '../minigames/integrated/nyangnyang_jjak_v410.js',
    legacyKind: 'nyangnyang_jjak',
    choice: false,
  }),
  train_groom: Object.freeze({
    id: 'nyangnyang_pang',
    activityId: 'train_groom',
    emoji: '💥',
    title: '냥냥팡',
    short: '냥냥팡',
    desc: '60초 수채화 고양이 매치3 — 3마리 이상 팡! 4·5마리면 특수 블록 · 5콤보 피버 ×2',
    module: '../minigames/integrated/nyangnyang_pang_v410.js',
    legacyKind: 'nyangnyang_pang',
    choice: false,
  }),
});

export function scheduleGameInfo(activityId) {
  return V42_SCHEDULE_GAMES[activityId] || null;
}

/** 스케줄 v4.2 — 직접 플레이 가능한 핵심 미니게임 3종(나머지 2종은 상황 선택 이벤트) */
export const V42_CORE_MINIGAME_IDS = Object.freeze(['hunt_play', 'duel_v2', 'blanket_knead']);

/** v4.9 — 원등급(S/A/B/C/D/F) 그대로 보상 등급 키로 쓴다 (S 120% · A 110% · B 100% · C 90% · D 80% · F 60%) */
export const V42_RAW_TO_V2_GRADE = Object.freeze({
  S: 'S',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  F: 'F',
});

/* =========================================================================
 * 2. 스케줄 2택 상황 선택 보너스 이벤트 (동네 인사 · 훈련)
 *    · 알맞은 선택 = bonusGrade(S 120% 또는 A 110%) · 다른 선택/무시/시간초과 = 자동 70%
 * ========================================================================= */

export const V42_CHOICE_EVENTS = Object.freeze({
  // v4.4 — 활동별 10종(총 20종 · 2택 선택지 40종)으로 확장 + 각 상황은 활동 수채화 42장과 1:1 매칭(artStem)
  social_parttime: Object.freeze([
    Object.freeze({
      id: 'social_fish_box',
      short: '생선가게 문 열어 드리기',
      artStem: 'social_01_fish_box',
      icon: '🐟',
      prompt: '생선가게 할머니가 무거운 생선 상자를 들고 계세요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['생선 상자가 무거워 보인다… 앞발로 문을 열어 드리는 눈치다!', '앞발로 밀었더니 문이 활짝—!', '할머니가 생선 한 토막을 건네셨다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 달려가 앞발로 문을 활짝 열어 드린다', correct: true, reply: '할머니가 “이 녀석 참 다정하네!” 하며 생선 한 토막을 건네셨어요.' }),
        Object.freeze({ key: 'b', label: '👀 멀리서 구경만 한다', correct: false, reply: '할머니가 혼자 힘으로 상자를 옮기셨어요. 다음엔 먼저 도와드려요!' }),
      ]),
    }),
    Object.freeze({
      id: 'social_tabby_greet',
      short: '새 아기 고양이 인사',
      artStem: 'social_02_tabby_greet',
      icon: '🤝',
      prompt: '골목 어귀에서 새로 온 아기 고양이가 쭈뼛거리며 울고 있어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['새 아기 고양이가… 쭈뼛쭈뼛 울고 있다.', '냄새를 살살 맡혀 주며 인사하는 눈치다.', '꼬리가 살랑! 이제 골목 친구가 된 모양이다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 냄새를 천천히 맡혀 주며 자리를 알려 준다', correct: true, reply: '아기 고양이의 꼬리가 살랑 올라갔어요. 골목 친구가 늘었어요!' }),
        Object.freeze({ key: 'b', label: '😾 하악 하고 자기 영역을 지킨다', correct: false, reply: '아기 고양이가 놀라서 담장 너머로 숨어 버렸어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_vet_wave',
      short: '동물병원 선생님 인사',
      artStem: 'social_03_vet_wave',
      icon: '🧑‍⚕️',
      prompt: '동물병원 선생님이 창문 너머로 우리 고양이를 보고 손을 흔들어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['동물병원 선생님이 손을 흔들어 주신다!', '머리를 비비며 다가가 인사하는 눈치다!', '선생님이 맛있는 간식을 주셨다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 다가가 머리를 비비며 인사한다', correct: true, reply: '선생님이 “오늘도 씩씩하구나!” 하며 간식을 주셨어요.' }),
        Object.freeze({ key: 'b', label: '🙈 담벼락 뒤로 숨는다', correct: false, reply: '선생님이 어리둥절한 채 지나가셨어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_bakery_smell',
      short: '빵집 창가 냄새 맡기',
      artStem: 'social_04_bakery_smell',
      icon: '🥐',
      prompt: '빵집 창가에서 갓 구운 빵 냄새가 솔솔 풍겨 와요. 앞발을 올리고 냄새를 맡는 중이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['갓 구운 빵 냄새가 솔솔~', '뒤꿈치를 세우고 냠냠 인사를 올리는 눈치다!', '작은 빵 조각을 받았다! 냠냠!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 뒤꿈치를 세우고 냠냠 인사를 올린다', correct: true, reply: '아주머니가 “냄새 맡은 고양이!” 하며 작은 빵 조각을 건넸어요.' }),
        Object.freeze({ key: 'b', label: '🙈 창문이 닫힐 때까지 가만히 기다린다', correct: false, reply: '빵 냄새만 맴돌다가 발길을 돌렸어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_conv_store',
      short: '동네 가게 간식 받기',
      artStem: 'social_05_conv_store',
      icon: '🏪',
      prompt: '동네 가게 아저씨가 문가에 서서 따뜻한 간식을 내밀어 보여요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['가게 아저씨가 따뜻한 간식을 내미신다!', '머리를 비비며 반갑게 받아 가는 모양이다!', '“오늘도 출근이네!” 하며 웃어 주셨다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 다가가 머리를 비비며 반갑게 받아 간다', correct: true, reply: '아저씨가 “오늘도 출근이네!” 하며 간식을 챙겨 줬어요.' }),
        Object.freeze({ key: 'b', label: '😼 모른 척 고개를 돌린다', correct: false, reply: '간식 냄새가 멀어져 가요. 다음엔 반가움을 표현해 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_postman_bike',
      short: '집배원 아저씨 답례',
      artStem: 'social_06_postman_bike',
      icon: '🚲',
      prompt: '집배원 아저씨가 자전거를 타고 지나가며 담장 위의 우리 고양이에게 손을 흔들어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['집배원 아저씨가 자전거를 타고 지나간다!', '고개를 끄덕이며 앞발로 답례하는 눈치다!', '“수고 많지!” 하고 웃어 넘겼다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 고개를 끄덕이며 앞발을 들어 답례한다', correct: true, reply: '아저씨가 “오늘도 수고 많지!” 하며 웃어 넘겼어요.' }),
        Object.freeze({ key: 'b', label: '💨 깜짝 놀라 담장 아래로 숨는다', correct: false, reply: '아저씨가 어리둥절한 채 페달을 밟았어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_kids_play',
      short: '골목 꼬마 친구들과 놀기',
      artStem: 'social_07_kids_play',
      icon: '🧒',
      prompt: '골목에서 꼬마 친구들이 풀잎을 흔들며 “고양이야!” 하고 불러요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['“고양이야!” 꼬마 친구들이 풀잎을 흔든다!', '천천히 다가가 풀잎을 콕 건드려 보는 눈치다!', '까르르 웃으며 같이 놀았다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 천천히 다가가 풀잎을 콕 건드려 본다', correct: true, reply: '친구들이 까르르 웃으며 “우리랑 놀자!” 하고 뛰어놀았어요.' }),
        Object.freeze({ key: 'b', label: '😾 너무 시끄러워 귀를 접고 돌아선다', correct: false, reply: '친구들이 시무룩해졌지만 금세 다른 놀이를 시작했어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_grandma_bench',
      short: '평상의 할머니 곁자리',
      artStem: 'social_08_grandma_bench',
      icon: '👵',
      prompt: '골목 어귀 평상에 할머니가 앉아 계세요. 옆자리가 비어 보여요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['평상에 할머니가 앉아 계신다. 옆자리가 비었다!', '살며시 올라가 나란히 앉는 눈치다.', '“내 옆자리는 네 자리지.” 하며 등을 쓸어 주셨다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 평상에 올라가 옆에 나란히 앉는다', correct: true, reply: '할머니가 “내 옆자리는 네 자리지.” 하며 등을 쓸어 주셨어요.' }),
        Object.freeze({ key: 'b', label: '🏃 멀리서 살짝 지나쳐 간다', correct: false, reply: '할머니가 한참 동안 골목을 바라보셨어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_flower_shop',
      short: '꽃집 앞 인사',
      artStem: 'social_09_flower_shop',
      icon: '🌸',
      prompt: '꽃집 앞에 향기로운 꽃들이 가득! 주인이 꽃에 물을 주고 있어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['꽃집 앞이 향기로 가득하다!', '화분 옆에 앉아 냄새를 맡으며 인사하는 눈치다!', '작은 꽃 한 송이를 꽂아 주셨다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 꽃 화분 옆에 앉아 냄새를 맡으며 인사한다', correct: true, reply: '꽃집 주인이 “향기에 취했어?” 하며 작은 꽃 한 송이를 꽂아 줬어요.' }),
        Object.freeze({ key: 'b', label: '🌼 꽃밭에 얼굴을 묻고 한참 꼼짝 못 한다', correct: false, reply: '꽃향기에 취해 한참 서 있다가 눈을 떴어요. 다음엔 먼저 인사해 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_umbrella_share',
      short: '우산 아래 나란히',
      artStem: 'social_10_umbrella_share',
      icon: '☔',
      prompt: '갑자기 내리는 비! 골목에 우산을 든 사람이 한쪽을 내밀어 보여요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['갑자기 비가 내린다! 우산이 한쪽 내밀어져 있다!', '슬쩍 들어가 나란히 걷는 눈치다.', '우산이 이쪽으로 더 기울었다! 따뜻하다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 우산 아래로 슬쩍 들어가 나란히 걷는다', correct: true, reply: '사람이 픽 웃으며 우산을 이쪽으로 더 기울여 줬어요.' }),
        Object.freeze({ key: 'b', label: '💦 빗속을 그냥 가로질러 튀어 간다', correct: false, reply: '흠뻑 젖었지만 골목 길 자체가 재밌었어요.' }),
      ]),
    }),
  ]),
  train_groom: Object.freeze([
    Object.freeze({
      id: 'train_bowl_balance',
      short: '머리 위 밥그릇 균형',
      artStem: 'train_01_bowl_balance',
      icon: '🥣',
      prompt: '아지트 마루에 밥그릇을 올려 두고 균형 감각을 익히는 연습이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['머리 위 밥그릇, 중심을 잡으려는 눈치다!', '한 발씩 천천히— 살짝 흔들려도 괜찮은 모양이다!', '멋지게 중심을 잡는 데 성공했다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 천천히 한 발씩 내딛으며 중심을 잡는다', correct: true, reply: '밥그릇이 살짝 흔들렸지만 멋지게 중심을 잡았어요!' }),
        Object.freeze({ key: 'b', label: '💨 한 번에 폴짝 뛰어넘어 버린다', correct: false, reply: '밥그릇이 데구루루… 다시 차분히 연습해 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'train_brush_ritual',
      short: '빗질 전 엉킨 털 풀기',
      artStem: 'train_02_brush_ritual',
      icon: '🪮',
      prompt: '빗질을 하기 전, 털이 엉킨 곳을 발견했어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['빗질 전, 엉킨 털을 발견한 모양이다!', '끝부터 조심조심 풀어 보는 눈치다!', '뽀송뽀송 반짝반짝!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 끝부터 조심조심 풀어 준다', correct: true, reply: '뽀송뽀송한 털결이 반짝반짝 빛났어요!' }),
        Object.freeze({ key: 'b', label: '😹 눈감고 막 문질러 버린다', correct: false, reply: '털이 더 부스스해졌어요… 차분히 해요!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_call_name',
      short: '방울 소리에 달려오기',
      artStem: 'train_03_call_name',
      icon: '🔔',
      prompt: '이름을 부르면 달려오는 연습 — 방울 소리가 골목에 울려 퍼져요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['딸랑— 방울 소리가 울려 퍼진다!', '소리를 듣고 바로 달려가는 눈치다!', '“착하지!” 간식도 받았다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 방울 소리를 듣고 바로 달려간다', correct: true, reply: '“착하지!” 칭찬과 함께 맛있는 간식을 받았어요!' }),
        Object.freeze({ key: 'b', label: '😼 꼬리만 살랑 흔들고 무시한다', correct: false, reply: '한참 뒤에야 천천히 걸어갔어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'train_high_jump',
      short: '담장 너머 점프 연습',
      artStem: 'train_04_high_jump',
      icon: '🦘',
      prompt: '담장 너머 높은 지붕으로 폴짝 뛰어오르는 점프 연습이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['높은 담장 너머로 폴짝!', '몸을 낮게 웅크렸다가— 도약!', '가뿐히 착지! 점점 높아지는 모양이다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 몸을 낮게 웅크렸다가 부드럽게 도약한다', correct: true, reply: '담장 위에 가뿐히 착지! 체공 시간이 점점 길어져요.' }),
        Object.freeze({ key: 'b', label: '💢 힘껏 달려와 담장을 세게 박고 오른다', correct: false, reply: '앞발이 미끄러졌어요. 힘을 빼고 부드럽게!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_claw_control',
      short: '발톱 긁개 예절',
      artStem: 'train_05_claw_control',
      icon: '🐾',
      prompt: '마당에 놓인 발톱 긁개 앞, 앞발을 어떻게 쓸지 고민돼요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['발톱 긁개 앞, 앞발을 어떻게 쓸지 고민하는 눈치다.', '조심조심 세워 긁고 스트레칭까지 한다!', '발톱이 깔끔, 몸도 시원하다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 조심조심 세워 긁고 스트레칭까지 한다', correct: true, reply: '발톱이 깔끔하게 정돈되고 몸까지 시원해졌어요!' }),
        Object.freeze({ key: 'b', label: '💥 힘껏 마구 할퀴어 본다', correct: false, reply: '발톱이 부스럭거려요. 천천히 정교하게!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_mirror_pose',
      short: '물동이에 비친 당당 자세',
      artStem: 'train_06_mirror_pose',
      icon: '🪞',
      prompt: '물동이에 비친 자기 모습을 보고 당당한 자세를 연습해요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['물동이에 비친 자기 모습을 살피는 눈치다.', '턱을 들고 등을 곧게— 멋지게 앉는다!', '의젓한 모습! 자신감이 한 스푼 더해진 듯하다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 턱을 들고 등을 곧게 펴서 멋지게 앉는다', correct: true, reply: '물동이에 비친 모습이 의젓해졌어요! 자신감 한 스푼!' }),
        Object.freeze({ key: 'b', label: '🙈 물동이를 톡 쳐서 거울을 깨 버린다', correct: false, reply: '물이 튀어 얼굴이 젖었어요. 차분히 다시 해 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'train_string_dodge',
      short: '실타래 데굴 점프',
      artStem: 'train_07_string_dodge',
      icon: '🧶',
      prompt: '굴러오는 실타래가 발밑으로 슝— 피할지 놀지 고르는 순간이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['실타래가 발밑으로 슝—!', '타이밍을 맞춰 가볍게 데굴 점프한다!', '멋지게 뛰어넘어 반사 신경이 쑥 늘었다!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 타이밍을 맞춰 가볍게 데굴 점프한다', correct: true, reply: '실타래를 멋지게 뛰어넘어 반사 신경이 좋아졌어요!' }),
        Object.freeze({ key: 'b', label: '❌ 실타래를 정면으로 밟아 버린다', correct: false, reply: '한 발이 실에 감켰어요. 타이밍을 세어 보자!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_quiet_sit',
      short: '밥그릇 앞 기다려',
      artStem: 'train_08_quiet_sit',
      icon: '🍽️',
      prompt: '밥그릇을 앞에 두고 “기다려” 연습을 하고 있어요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['밥그릇 앞에서 “기다려” 연습 중이다!', '꼬리를 감고 얌전히… 참는 모양이다!', '“착해!” 칭찬과 간식이 들어왔다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 꼬리를 감고 얌전히 기다린다', correct: true, reply: '“착해!” 칭찬과 함께 맛있는 간식이 들어왔어요.' }),
        Object.freeze({ key: 'b', label: '🐾 바로 달려들어 냠냠 먹는다', correct: false, reply: '아직 “기다려”였다는 걸요! 다음엔 참아 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'train_morning_stretch',
      short: '아침 마루 기지개',
      // v4.4.1 — 훈련 수채화 8장은 모두 다른 8상황과 1:1이라, 문구(마루·기지개)와 가장 일치하는 기존 수채화를 지정
      // v4.5 — 그림의 원래 활동(휴식) 캡션이 아니라 이 상황의 문구·활동(훈련)으로 실행창 캡션·태그를 표시한다
      artStem: 'rest_08_belly_stretch',
      icon: '🌅',
      prompt: '아침 아지트 마루. 몸이 뻣뻣한데, 하루를 여는 준비 운동을 하는 중이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['아침 마루, 몸이 뻣뻣한 모양이다.', '기지개를 길게 쭉— 등과 꼬리까지!', '몸이 한결 가벼워진 눈치다! 하루 시작!']),
      bonusGrade: 'A', // v4.9 — 알맞은 선택 A 110%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 기지개를 길게 쭉 — 등과 꼬리까지 늘린다', correct: true, reply: '몸이 한결 가벼워졌어요! 오늘 하루도 파이팅!' }),
        Object.freeze({ key: 'b', label: '🛏️ 이불 속으로 다시 파고든다', correct: false, reply: '결국 늦잠을 잤어요. 다음엔 기지개부터!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_puddle_step',
      short: '빗물 웅덩이 뛰어넘기',
      // v4.4.1 — '빗물 웅덩이를 뛰어넘어 젖은 골목' 수채화가 문구와 가장 일치(훈련 8장은 8상황에 각 1장씩 소진)
      // v4.5 — 그림의 원래 활동(영역 순찰) 캡션이 아니라 이 상황의 문구·활동(훈련)으로 실행창 캡션·태그를 표시한다
      artStem: 'patrol_04_rainy_patrol',
      icon: '💧',
      prompt: '비 온 뒤 골목, 발밑에 작은 웅덩이들이 반짝여요. 웅덩이를 뛰어넘어 지나가는 중이에요.',
      hint: '어떻게 할까요?',
      stageLines: Object.freeze(['비 온 뒤 골목, 웅덩이들이 반짝인다!', '가볍게 뛰어올라 웅덩이를 넘어간다!', '한 방울도 안 튀긴 채 가뿐히 뛰어넘은 것 같다. 발놀림이 날래다!']),
      bonusGrade: 'S', // v4.9 — 알맞은 선택 S 120%
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 가볍게 뛰어올라 웅덩이를 넘어간다', correct: true, reply: '한 방울도 안 튀긴 채 가뿐히 뛰어넘은 것 같다. 발놀림이 점점 날랜해진다.' }),
        Object.freeze({ key: 'b', label: '💦 일부러 첨벙첨벙 물장구를 친다', correct: false, reply: '흠뻑 젖었지만 기분은 나쁘지 않아요. 다음엔 살살!' }),
      ]),
    }),
  ]),
});

/**
 * v4.4 — 같은 상황 선택이 기계적으로 되풀이되지 않게: 최근 6주 + 활동별 최근 4회 쿨다운 + 가중 랜덤.
 *  v4.5 문구 정리(알밤2호 S-2) — 활동별 상황 풀은 10종:
 *   · 표준 1칸/주 편성 → 최근 6주 회피가 실제로 지켜진다(실측 최단 재등장 7주).
 *   · 같은 활동 주 2칸(주 2픽) 밀집 편성 → 6주(12픽) 쿨다운은 10종<12픽이라 불가. 대신 같은 주 중복 0을 지키고
 *     가장 오래전에 쓴 상황부터 골라 최소 9픽 간격(≈4.5~5주)까지 벌린다.
 */
export const V42_CHOICE_COOLDOWN_WEEKS = 6;
export const V42_CHOICE_COOLDOWN_USES = 4;
/** v4.5 — 같은 주에 화면을 멈추는 2택 상황 선택은 최대 1번(나머지 칸은 이야기로 흐름) */
export const V42_WEEKLY_INTERACTIVE_CHOICE_STOPS = 1;
/** v4.3.2 (M-4) — 담요 꾹꾹이 골골송 츄르 보너스 상한 (blanket_knead_v42.js CHURU_CAP_V42 와 동일 값) */
export const V42_BLANKET_CHURU_CAP = 2;

/** 활동별 상황 선택 이벤트 목록 (문서·QA용) */
export function choiceEventsOf(activityId) {
  return Array.isArray(V42_CHOICE_EVENTS[activityId]) ? V42_CHOICE_EVENTS[activityId].slice() : [];
}

/**
 * 주차·칸 번호로 상황 이벤트를 고른다 (v4.4: 최근 6주 · 활동별 최근 4회 쿨다운 + 가중 랜덤).
 *  · 같은 주·같은 칸은 history 에 기록된 상황을 그대로 유지한다(미리보기 = 실제 실행 일치).
 *  · 한 번도 안 나온 상황은 가중치 3, 예전에 나온 상황은 1 → 전체를 다 돌기 전엔 새 상황이 더 잘 나온다.
 *  · 쿨다운에서 제외된 후보가 없으면(이벤트가 적을 때) 최근 4회만 피하고, 그래도 없으면 전체에서 고른다.
 *  · rng 인자는 QA/시뮬용(기본 Math.random).
 */
export function choiceEventFor(activityId, week = 1, slotIndex = 0, state = null, rng = null) {
  const list = V42_CHOICE_EVENTS[activityId];
  if (!Array.isArray(list) || !list.length) return null;
  const w = Math.max(1, Number(week) || 1);
  const slot = Number(slotIndex) || 0;
  const history = state && Array.isArray(state.choiceEventHistory) ? state.choiceEventHistory : [];
  const fixed = history.find((h) => h && Number(h.week) === w && h.activityId === activityId && Number(h.slotIndex) === slot);
  if (fixed) {
    const ev = list.find((e) => e.id === fixed.eventId);
    if (ev) return ev;
  }
  // v4.4.1 — 같은 주라도 앞선 칸(slotIndex < slot)의 기록을 먼저 반영한다.
  //          같은 활동을 한 주에 2칸 편성해도 두 칸이 같은 상황을 쓰지 않는다(같은 주 중복 0).
  //          표준 1칸/주 편성은 최근 6주·최근 4회 쿨다운이 지켜지고(최단 7주), 주 2칸 밀집 편성은 10종 풀이라
  //          최근 6주 쿨다운이 비면 가장 오래전 사용 상황부터 골라 최소 9픽(≈4.5~5주) 간격을 유지한다.
  const prior = history
    .filter((h) => h && h.activityId === activityId
      && (Number(h.week) < w || (Number(h.week) === w && Number(h.slotIndex) < slot)))
    .slice()
    .sort((a, b) => Number(a.week) - Number(b.week) || Number(a.slotIndex) - Number(b.slotIndex));
  const recentUseIds = new Set(prior.slice(-V42_CHOICE_COOLDOWN_USES).map((h) => h.eventId));
  const recentWeekIds = new Set(
    prior.filter((h) => w - Number(h.week) <= V42_CHOICE_COOLDOWN_WEEKS).map((h) => h.eventId)
  );
  const seenAll = new Set(prior.map((h) => h.eventId));
  let pool = list.filter((e) => !recentUseIds.has(e.id) && !recentWeekIds.has(e.id));
  if (!pool.length) {
    // v4.4.1/v4.5 — 10종 풀로 6주(12픽) 쿨다운을 전부 지킬 수 없는 밀집 편성(예: 같은 활동을 매주 2칸)에서는
    //          이번 주에 이미 쓴 상황을 빼고 '가장 오래전에 쓴 상황'부터 골라 간격을 최대한 벌린다(최소 9픽≈4.5~5주).
    const sameWeekIds = new Set(prior.filter((h) => Number(h.week) === w).map((h) => h.eventId));
    const lastUseWeek = {};
    for (const h of prior) lastUseWeek[h.eventId] = Math.max(lastUseWeek[h.eventId] ?? -1, Number(h.week));
    const notThisWeek = list.filter((e) => !sameWeekIds.has(e.id));
    const base = notThisWeek.length ? notThisWeek : list.slice();
    const minLast = Math.min(...base.map((e) => lastUseWeek[e.id] ?? -1));
    pool = base.filter((e) => (lastUseWeek[e.id] ?? -1) === minLast);
  }
  // 가중치: 한 번도 안 나온 상황 3 · 예전에 나온 상황 1
  const weights = pool.map((e) => (seenAll.has(e.id) ? 1 : 3));
  const total = weights.reduce((a, b) => a + b, 0);
  // v4.4 — 기본은 '상태+주차+칸' 씨앗의 결정적 난수: 미리보기와 실제 실행이 같은 상황을 고르고,
  //        기록이 쌓일수록 씨앗이 달라져 기계적 주기 반복이 생기지 않는다. (rng 인자는 QA·시뮬용)
  const rand = typeof rng === 'function' ? rng : (() => {
    const key = `${activityId}|${w}|${slot}|${prior.map((h) => `${h.eventId}:${h.week}:${h.slotIndex}`).join(',')}`;
    let seed = 2166136261 >>> 0;
    for (let i = 0; i < key.length; i += 1) {
      seed ^= key.charCodeAt(i);
      seed = Math.imul(seed, 16777619) >>> 0;
    }
    return () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  let roll = Math.max(0, Math.min(0.9999999, Number(rand()) || 0)) * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/**
 * v4.5 — 같은 주 3칸 중 화면을 멈추는 '대화형 2택 상황 선택'은 1칸만(가장 앞선 choice 칸).
 *  · 나머지 choice 칸은 자동 100%로 흐르며 그 이야기는 정산 뒤 '접어 둔 이야기'에 모인다.
 * @param {string[]} activityIds 이번 주 3칸 활동 id
 * @returns {number} 대화형 선택 칸 index (없으면 -1)
 */
export function weeklyChoiceStopIndexV45(activityIds = []) {
  const list = Array.isArray(activityIds) ? activityIds : [];
  for (let i = 0; i < list.length; i += 1) {
    const g = scheduleGameInfo(list[i]);
    if (g && g.choice) return i;
  }
  return -1;
}

/**
 * v4.5 — 시간 초과·자동 흐름 때 고양이가 대신 고르는 선택지(정답이 아닌 한 수 · 없으면 첫 선택지).
 *  · 보상은 자동 100% 그대로. '시간 초과 → [선택지명] 자동 선택' 결과 한 줄에 쓴다.
 */
export function autoChoiceOption(event) {
  const opts = event && Array.isArray(event.options) ? event.options : [];
  if (!opts.length) return null;
  return opts.find((o) => o && !o.correct) || opts[0];
}

/** v4.6 — 상황 선택지 표시 순서: week+slot+eventId 결정적 시드 셔플 (정답이 항상 1번에 몰리지 않게) */
export function choiceOptionOrderV46(event, week = 1, slotIndex = 0) {
  const opts = event && Array.isArray(event.options) ? event.options : [];
  const n = opts.length;
  const order = opts.map((_, i) => i);
  if (n < 2) return order;
  const key = `v46|${Math.max(1, Number(week) || 1)}|${Number(slotIndex) || 0}|${(event && event.id) || ''}`;
  let seed = 2166136261 >>> 0;
  for (let i = 0; i < key.length; i += 1) { seed ^= key.charCodeAt(i); seed = Math.imul(seed, 16777619) >>> 0; }
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
  }
  return order;
}

/** v4.6 — 화면에 보여 줄 선택지 순서대로 정렬한 배열 (클릭·정답 매핑은 옵션 객체 그대로라 보상 규칙 불변) */
export function orderedChoiceOptionsV46(event, week = 1, slotIndex = 0) {
  const opts = event && Array.isArray(event.options) ? event.options : [];
  return choiceOptionOrderV46(event, week, slotIndex).map((i) => opts[i]).filter(Boolean);
}

/** 이번 주·이번 칸에서 실제로 쓰는 상황 이벤트를 쿨다운 기록에 남긴다 */
export function recordChoiceEventUse(state, activityId, week, slotIndex, eventId) {
  if (!state || !activityId || !eventId) return;
  const w = Math.max(1, Number(week) || 1);
  const slot = Number(slotIndex) || 0;
  if (!Array.isArray(state.choiceEventHistory)) state.choiceEventHistory = [];
  const exists = state.choiceEventHistory.some((h) => h && Number(h.week) === w && h.activityId === activityId && Number(h.slotIndex) === slot);
  if (exists) return;
  state.choiceEventHistory.push({ week: w, activityId, slotIndex: slot, eventId });
  // v4.4 — 최근 6주·최근 4회 쿨다운 판정에 충분하도록 120건까지 유지
  if (state.choiceEventHistory.length > 120) state.choiceEventHistory = state.choiceEventHistory.slice(-120);
}

/* =========================================================================
 * 3. 통합 미니게임 런처 — 전체 화면 레이어 + Shadow DOM 호스트 + mctx.done
 * ========================================================================= */

let _v42StyleInjected = false;
function injectV42Styles() {
  if (_v42StyleInjected || typeof document === 'undefined') return;
  _v42StyleInjected = true;
  const style = document.createElement('style');
  style.id = 'v42-schedule-game-style';
  style.textContent = `
    .v42-game-layer { background: #1d1712; height: 100dvh; max-height: 100dvh; overflow: hidden; box-sizing: border-box; }
    /* v4.10.1 — 시작 직후 그만두기 악용 차단: 확인 모달 (조금 더 하기 / F 60% 정산) */
    .v42-quit-confirm {
      position: absolute; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center;
      padding: 18px; background: rgba(18, 12, 8, 0.62); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
      box-sizing: border-box;
    }
    .v42-quit-confirm[hidden] { display: none !important; }
    .v42-qc-card {
      width: 100%; max-width: 330px; border-radius: 22px; padding: 18px 16px 14px;
      background: linear-gradient(180deg, #fffaf1 0%, #f7e7c9 100%); border: 2px solid #d6b184;
      box-shadow: 0 18px 42px rgba(20, 12, 4, 0.45); text-align: center; color: #4d3826;
      display: flex; flex-direction: column; gap: 8px;
    }
    .v42-qc-emoji { font-size: 30px; line-height: 1; }
    .v42-qc-title { font-size: 17px; font-weight: 900; color: #5a3414; }
    .v42-qc-text { margin: 0 0 2px; font-size: 12.5px; font-weight: 700; line-height: 1.5; color: #6b4a2a; word-break: keep-all; }
    .v42-qc-text b { color: #b03a12; font-weight: 900; }
    .v42-qc-btn {
      width: 100%; min-height: 48px; border-radius: 15px; border: 2px solid transparent; padding: 10px 12px;
      font-family: inherit; font-size: 14.5px; font-weight: 900; cursor: pointer; touch-action: manipulation;
    }
    .v42-qc-btn.keep { color: #fff; border-color: #fff3d0; background: linear-gradient(#ffb63d, #f07a12 60%, #d85d00); box-shadow: 0 4px 0 #9c4400; }
    .v42-qc-btn.leave { color: #6b4a2a; border-color: #d2ae7c; background: linear-gradient(#fff4dc, #f3ddb4); box-shadow: 0 3px 0 #b98a55; }
    .v42-qc-btn:active { transform: translateY(2px); box-shadow: none; }
    .v42-game-top {
      display: flex; align-items: center; gap: 8px; flex: 0 0 auto;
      padding: calc(6px + env(safe-area-inset-top)) 12px 6px;
      color: #f2e5d3; font-size: 12px; background: #1d1712;
    }
    .v42-game-top .v42-g-name { font-weight: 800; font-size: 12.5px; white-space: nowrap; flex: 0 0 auto; }
    .v42-game-top .v42-g-step { color: #bda98d; font-size: 11px; min-width: 0; }
    .v42-game-top .v42-g-quit {
      margin-left: auto; border: 1px solid rgba(255, 240, 220, 0.35);
      background: rgba(30, 22, 16, 0.6); color: #f2e5d3; border-radius: 999px;
      padding: 6px 12px; font-family: inherit; font-size: 11.5px; font-weight: 800;
      cursor: pointer; touch-action: manipulation; white-space: nowrap; flex: 0 0 auto;
    }
    /* v4.10.1 — 360px 폭에서도 상단 바가 두 줄로 찢어지지 않게 */
    @media (max-width: 380px) {
      .v42-game-top { gap: 6px; padding-left: 8px; padding-right: 8px; }
      .v42-game-top .v42-g-name { font-size: 11.5px; }
      .v42-game-top .v42-g-step { font-size: 9.5px; line-height: 1.2; }
      .v42-game-top .v42-g-quit { padding: 5px 9px; font-size: 11px; }
    }
    .v42-game-frame {
      flex: 1 1 auto; min-height: 0; display: flex; justify-content: center;
      padding: 0 0 env(safe-area-inset-bottom); box-sizing: border-box;
    }
    .v42-game-host { width: 100%; max-width: 460px; height: 100%; min-height: 0; position: relative; }

    /* v4.7 — 사냥 칸 직접 하기: 🎯 사냥놀이 / 🐟 생선가게 몰래 서리 선택 시트 */
    .v47-hunt-sheet .v47-hunt-list { display: flex; flex-direction: column; gap: 9px; margin-top: 10px; }
    .v47-hunt-choice {
      display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;
      padding: 11px 12px; border-radius: 16px; border: 1.5px solid #e2be84;
      background: linear-gradient(180deg, #fff8ea 0%, #ffedd2 100%); color: #4a3220;
      font-family: inherit; cursor: pointer; box-shadow: 0 3px 0 rgba(180, 130, 70, 0.22);
    }
    .v47-hunt-choice:active { transform: translateY(1px); }
    .v47-hunt-choice .v47-hc-emoji { font-size: 30px; flex: 0 0 auto; }
    .v47-hunt-choice .v47-hc-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .v47-hunt-choice .v47-hc-title { font-size: 15px; font-weight: 900; }
    .v47-hunt-choice .v47-hc-desc { font-size: 11.5px; font-weight: 700; color: #7a5a3a; line-height: 1.35; word-break: keep-all; }
    .v47-hc-compare {
      font-size: 11.5px; font-weight: 900; color: #8a3a0c; background: #fff1d6; border: 1.5px solid #e8b06a;
      border-radius: 10px; padding: 6px 9px; line-height: 1.35; word-break: keep-all;
    }

    /* v4.2 — 1~4주 아기 시절 짧은 수채화 선택 순간 */
    .v42-baby-story-overlay {
      position: fixed; inset: 0; z-index: 10060; display: flex; align-items: center; justify-content: center;
      padding: 14px; box-sizing: border-box; background: rgba(32, 22, 16, 0.62);
      -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
    }
    .v42-baby-story-card {
      width: 100%; max-width: 372px; max-height: 92dvh; overflow-y: auto; background: #fffaf2;
      border: 1.5px solid rgba(209, 171, 132, 0.65); border-radius: 24px; padding: 12px 12px 14px;
      box-shadow: 0 18px 42px rgba(32, 22, 16, 0.3); color: #4a3525; text-align: center; box-sizing: border-box;
      animation: v42StoryPop 0.28s cubic-bezier(0.2, 1.2, 0.4, 1) both;
    }
    @keyframes v42StoryPop { 0% { transform: scale(0.92) translateY(8px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
    .v42-baby-story-art {
      position: relative; height: 190px; border-radius: 18px; background-size: cover; background-position: center 30%;
      overflow: hidden; border: 1px solid rgba(209, 171, 132, 0.5);
    }
    .v42-baby-story-badge {
      position: absolute; left: 10px; top: 10px; padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 250, 240, 0.94); border: 1px solid #e2be84; font-size: 11px; font-weight: 900; color: #7a4d1e;
    }
    .v42-baby-story-text { margin: 12px 4px 10px; font-size: 14px; font-weight: 800; line-height: 1.5; word-break: keep-all; }
    .v42-baby-story-opts { display: flex; flex-direction: column; gap: 8px; }
    .v42-baby-story-opt {
      width: 100%; padding: 13px 12px; border-radius: 16px; border: 1.5px solid #e2be84;
      background: linear-gradient(180deg, #fff8ea 0%, #ffedd2 100%); color: #5b3d20; font-family: inherit;
      font-size: 13.5px; font-weight: 900; cursor: pointer; line-height: 1.35; text-align: left;
      box-shadow: 0 3px 0 rgba(180, 130, 70, 0.22);
    }
    .v42-baby-story-opt:active { transform: translateY(1px); }
    .v42-baby-story-note { margin: 10px 0 4px; font-size: 10.5px; font-weight: 700; color: #8a745c; }
    .v42-baby-story-skip { border: 0; background: transparent; color: #8a745c; font-family: inherit; font-size: 12px; font-weight: 700; padding: 6px 10px; cursor: pointer; }
  `;
  document.head.appendChild(style);
}

function rawToV2Grade(raw) {
  const k = String(raw || 'C').trim().toUpperCase().slice(0, 1);
  return V42_RAW_TO_V2_GRADE[k] || 'C';
}

/**
 * 통합 게임 1판 실행 (전체 화면 레이어).
 * @returns {Promise<{cancelled:boolean, rawGrade?:string, v2Grade?:string, score?:number, bonus?:object, out?:object}>}
 */
export function launchIntegratedGame(shell, gameKey, opts = {}) {
  injectV42Styles();
  return new Promise((resolve) => {
    const e = shell.engine;
    const st = e.state;
    const meta = {
      hunt_play: { title: '🎯 사냥놀이', module: '../minigames/integrated/hunt_play_v42.js', legacyKind: 'hunt' },
      duel_v2: { title: '⚔️ 영역 다툼 v2.1', module: '../minigames/integrated/duel_v2_v42.js', legacyKind: 'territory_fight' },
      blanket_knead: { title: '🛏️ 담요 꾹꾹이', module: '../minigames/integrated/blanket_knead_v42.js', legacyKind: 'rest' },
      knead_baby: { title: '🤱 어미젖 꾹꾹이', module: '../minigames/integrated/knead_baby_v42.js', legacyKind: null },
      fish_heist: { title: '🐟 생선가게 몰래 서리', module: '../minigames/integrated/fish_heist_v47.js', legacyKind: 'fish_heist' },
      // v4.10 — 냥냥팡(매치3) · 냥냥짝(패 잇기)
      nyangnyang_pang: { title: '💥 냥냥팡', module: '../minigames/integrated/nyangnyang_pang_v410.js', legacyKind: 'nyangnyang_pang' },
      nyangnyang_jjak: { title: '🧩 냥냥짝', module: '../minigames/integrated/nyangnyang_jjak_v410.js', legacyKind: 'nyangnyang_jjak' },
    }[gameKey];
    if (!meta) {
      resolve({ cancelled: true, error: true });
      return;
    }

    const difficulty = Math.max(1, Math.min(4, Number(opts.difficulty) || (e.difficulty || 1)));
    const week = Number(opts.week) || Number(st.week) || 1;
    const sfxVol = (st.settings && st.settings.sfxVolume != null) ? Number(st.settings.sfxVolume) : 80;
    const muted = Boolean(window.CM && window.CM.audio && (window.CM.audio.muted || sfxVol === 0));
    // v4.3 — 영역 다툼 버프 활성 시 +15% 공격 파워를 mctx 로 넘기고, 한 판이 끝나면 자동 소모
    ensureActiveBuffs(st);
    const duelBuff = gameKey === 'duel_v2' ? duelBuffInfo(st) : null;
    const hadDuelBuff = !!(duelBuff && duelBuff.active);

    let unmount = null;
    let settled = false;
    let lastMute = muted;
    let moduleChuruCap = V42_BLANKET_CHURU_CAP;

    const hostEl = el('div', { class: 'v42-game-host', 'data-v42-host': gameKey });
    const layer = el('div', { class: 'game-layer v42-game-layer', 'data-v42-game': gameKey }, [
      el('div', { class: 'v42-game-top' }, [
        el('span', { class: 'v42-g-name', text: opts.topTitle || meta.title }),
        el('span', { class: 'v42-g-step', text: opts.topStep || `${week}주 · 직접 플레이 B 100%~S 120%` }),
        el('button', {
          type: 'button',
          class: 'v42-g-quit',
          'data-v42-quit': '1',
          text: '그만두기',
          onclick: () => quit(),
        }),
      ]),
      el('div', { class: 'v42-game-frame' }, [hostEl]),
    ]);
    document.body.appendChild(layer);
    if (window.CM && window.CM.audio) {
      try { window.CM.audio.setScene('playful'); } catch (err) { /* 무시 */ }
    }

    // v4.10.1 — 시작 직후 그만두기(F 60%) 악용 차단 트래킹: 타이틀을 지나 실제 플레이 시간·의미 있는 조작 수를 잰다
    const EARLY_QUIT_MAX_MS = 15000;
    const EARLY_QUIT_MIN_ACTIONS = 3;
    let activeSince = 0;
    let activeAccumMs = 0;
    let actionCount = 0;
    const gameplayActiveNow = () => {
      try {
        const sr = hostEl.shadowRoot;
        if (!sr) return false;
        const ov = sr.querySelector('#titleOverlay, #startOverlay');
        if (!ov) return false;
        if (ov.classList.contains('hidden')) return true;
        const cs = window.getComputedStyle ? window.getComputedStyle(ov) : null;
        return !!(cs && (cs.display === 'none' || cs.visibility === 'hidden'));
      } catch (err) { return false; }
    };
    const tickPlayClock = () => {
      const now = performance.now();
      if (gameplayActiveNow()) { if (!activeSince) activeSince = now; }
      else if (activeSince) { activeAccumMs += now - activeSince; activeSince = 0; }
    };
    const playedMsNow = () => { tickPlayClock(); return activeAccumMs + (activeSince ? performance.now() - activeSince : 0); };
    const playClockTimer = window.setInterval(tickPlayClock, 200);
    hostEl.addEventListener('pointerdown', () => {
      tickPlayClock();
      if (activeSince) actionCount += 1;
    }, true);
    let quitConfirmEl = null;
    const closeQuitConfirm = () => {
      if (quitConfirmEl) { try { quitConfirmEl.remove(); } catch (err) { /* 무시 */ } }
      quitConfirmEl = null;
    };
    const finishQuit = (early) => {
      if (settled) return;
      settled = true;
      window.clearInterval(playClockTimer);
      closeQuitConfirm();
      cleanup();
      if (early) {
        shell.toast('바로 그만두어 F 60%로 정산돼요.', 2200);
        resolve({ cancelled: true, earlyQuit: true, kind: gameKey, grade: 'F', rewardPct: 60, rewardMult: 0.6 });
      } else {
        shell.toast('놀이를 그만두었어요 — 자동 진행과 같은 보상 70%로 정산돼요.', 2200);
        resolve({ cancelled: true, kind: gameKey });
      }
    };
    function quit() {
      if (settled || quitConfirmEl) return;
      const playedMs = playedMsNow();
      // v4.10.2 (뮤즈①) — 15초 미만이면 조작 횟수와 무관하게, 또는 조작 3회 미만이면 시간이 지나도 확인 모달(경계 우회 차단)
      const early = playedMs < EARLY_QUIT_MAX_MS || actionCount < EARLY_QUIT_MIN_ACTIONS;
      if (!early) { finishQuit(false); return; }
      // 시작 직후 그만두기 → 다시 해 보도록 안내하고, 그래도 나가면 F 60%로 정산
      quitConfirmEl = el('div', { class: 'v42-quit-confirm', role: 'dialog', 'aria-modal': 'true', 'data-v42-quit-confirm': '1' }, [
        el('div', { class: 'v42-qc-card' }, [
          el('div', { class: 'v42-qc-emoji', text: '🐾' }),
          el('div', { class: 'v42-qc-title', text: '아직 시작 직후예요!' }),
          // v4.10.2 (뮤즈③) — '지금 나가면 F 60%' 공백 유지: 인라인 <b> 경계·DOM 정리 trim 으로 '나가면F' 로 붙던 것 → 한 텍스트 노드로
          el('p', { class: 'v42-qc-text', html: '조금만 더 해 보거나, 지금 나가면 F 60%로 정산돼요.<br>충분히 플레이한 뒤 그만두면 자동 70%예요.' }),
          el('button', { type: 'button', class: 'v42-qc-btn keep', 'data-v42-quit-keep': '1', text: '계속 하기', onclick: () => closeQuitConfirm() }),
          el('button', { type: 'button', class: 'v42-qc-btn leave', 'data-v42-quit-leave': '1', text: '지금 나가기 · F 60%', onclick: () => finishQuit(true) }),
        ]),
      ]);
      layer.appendChild(quitConfirmEl);
    }

    function cleanup() {
      try { window.clearInterval(playClockTimer); } catch (err) { /* 무시 */ }
      try {
        if (typeof unmount === 'function') unmount();
        else if (unmount && typeof unmount.unmount === 'function') unmount.unmount();
      } catch (err) { /* 무시 */ }
      unmount = null;
      layer.remove();
      try { shell.setScene(shell.audioSceneFor(shell.screen)); } catch (err) { /* 무시 */ }
    }

    import(`${meta.module}?v=41031`)
      .then((mod) => {
        if (settled) return;
        if (mod && Number(mod.CHURU_CAP_V42) > 0) moduleChuruCap = Number(mod.CHURU_CAP_V42);
        let mountFn = mod.mount;
        // 스케줄 직접 플레이(주차 난이도 스케일) — 아기 돌봄은 스케일 없음
        if (opts.scaleWrap && typeof window !== 'undefined') {
          mountFn = (container, mctx) => mod.mount(container, mctx);
        }
        try {
          unmount = mountFn(hostEl, {
            difficulty,
            week,
            breed: st.breed,
            sprite: e.breed && e.breed.sprite,
            // v4.2.1 — 내 고양이 이름(라이벌 이름 중복 회피) · 시작 화면 등급별 지급표 한 줄
            catName: st.catName || '',
            gradeTable: opts.gradeTable || '',
            // v4.3.2 — 미니게임 결과 화면 '예고 → 등급 → 실제 지급' 한 줄 대조용 데이터
            gradeTableParts: opts.gradeTableParts || null,
            planDirectText: opts.planDirectText || '',
            planAutoText: opts.planAutoText || '',
            // v4.5 — 직접 플레이 시작 화면 한 줄 보상 비교: 자동 +X / 직접 성공 시 +Y (차이 +Z)
            rewardCompare: opts.rewardCompare || '',
            muted,
            sfxVolume: sfxVol,
            onMuteChange: (m) => { lastMute = !!m; },
            // v4.3 — 영역 다툼 버프 간식 (시작 화면 칩 + 공격 파워 숫자 + 데미지 +15%)
            buffFight: hadDuelBuff,
            buffChip: hadDuelBuff ? duelBuff.chips.join(' · ') : '',
            buffPowerBase: hadDuelBuff ? duelBuff.basePower : 100,
            buffPowerBuffed: hadDuelBuff ? duelBuff.buffedPower : 100,
            buffPercent: hadDuelBuff ? Math.round(duelBuff.percent * 100) : 0,
            done: (res) => {
              if (settled) return;
              settled = true;
              const raw = String((res && res.grade) || 'C').toUpperCase().slice(0, 1);
              const v2Grade = rawToV2Grade(raw);
              let out = null;
              if (meta.legacyKind) {
                try {
                  // v4.9 — 생선가게 몰래 서리: 훔친 생선만큼 포만감(+bonus.foodGain) 반영 (등급 배율은 엔진 단일 계산)
                  out = e.finishMinigame(meta.legacyKind, v2Grade, {
                    score: res && res.score,
                    difficulty,
                    bonus: (gameKey === 'fish_heist' || gameKey === 'nyangnyang_pang' || gameKey === 'nyangnyang_jjak') ? ((res && res.bonus) || {}) : undefined,
                  });
                } catch (err) { out = null; }
              }
              // v4.3 — 영역 다툼 한 판 종료 → 버프 간식 자동 소모
              let buffConsumed = [];
              if (gameKey === 'duel_v2' && hadDuelBuff) {
                buffConsumed = consumeDuelBuff(st);
                if (buffConsumed.length) {
                  try { e.save(); } catch (err) { /* 무시 */ }
                }
              }
              // 담요 꾹꾹이 — 골골송 보너스 츄르 적립 (상한은 모듈 상수 CHURU_CAP_V42 와 동일 값 · 결과 문구도 같은 값으로 표시)
              let churuBonus = 0;
              if (gameKey === 'blanket_knead' && res && res.bonus) {
                churuBonus = Math.min(moduleChuruCap, Math.max(0, Number(res.bonus.snacks) || 0));
                if (churuBonus > 0) {
                  st.inventory = st.inventory || {};
                  st.inventory.churu = (Number(st.inventory.churu) || 0) + churuBonus;
                  try { e.save(); } catch (err) { /* 무시 */ }
                }
              }
              if (out && out.newAlbum && out.newAlbum.length) shell.announceAlbum(out.newAlbum);
              cleanup();
              resolve({
                cancelled: false,
                kind: gameKey,
                rawGrade: raw,
                v2Grade,
                gradeTitle: (res && res.gradeTitle) || '',
                score: Math.round(Number((res && res.score) || 0)),
                bonus: (res && res.bonus) || {},
                stats: (res && res.stats) || {},
                difficulty,
                out,
                churuBonus,
                buffConsumed,
                muted: lastMute,
              });
            },
          });
        } catch (err) {
          if (!settled) {
            settled = true;
            cleanup();
            shell.toast('미니게임을 불러오지 못했어요.');
            resolve({ cancelled: true, kind: gameKey, error: true });
          }
        }
        if (unmount) layer.dataset.v42Mounted = '1';
      })
      .catch(() => {
        if (settled) return;
        settled = true;
        cleanup();
        shell.toast('미니게임을 불러오지 못했어요.');
        resolve({ cancelled: true, kind: gameKey, error: true });
      });
  });
}

/** 스케줄 활동 → 통합 게임 실행 (schedule_ui 의 launchManualMinigame 에서 호출)
 *  v4.8.1 — 사냥(hunt_forage)은 🎯 사냥놀이 전용 · 🐟 생선가게 서리는 자체 활동(fish_heist)에서 직접 실행 */
export async function openV42ScheduleGame(shell, activityId, opts = {}) {
  const g = V42_SCHEDULE_GAMES[activityId];
  if (!g || !g.module) return { cancelled: true };
  const fish = activityId === 'fish_heist' || opts.gameKey === 'fish_heist';
  const res = await launchIntegratedGame(shell, fish ? 'fish_heist' : g.id, {
    ...opts,
    topTitle: fish ? '🐟 생선가게 서리' : `${g.emoji} ${g.title}`,
    topStep: opts.topStep || `${opts.week || shell.engine.state.week}주 · ${fish ? '잠입' : g.short} 직접 플레이 B 100%~S 120%`,
  });
  return res;
}

/* =========================================================================
 * 3b) v4.8.1 — 사냥(hunt_forage)은 🎯 사냥놀이 전용 (생선가게 서리는 독립 활동 'fish_heist' 로 완전 분리)
 *     · 예전의 '사냥 칸 안에서 놀이 고르기(사냥놀이/생선가게)' 선택 시트는 제거
 *     · 생선가게 몰래 서리 연습/다시하기는 ☰ 메뉴 > 손맛 놀이 목록(fish_heist) 맨 위에서
 * ========================================================================= */

/* =========================================================================
 * 4. 1~4주 아기 시절 — 짧은 수채화 선택 순간 (쓰다듬기 · 그루밍 재우기 · 형제들이랑 놀기)
 *    기존 미니게임 루프를 걷어내고 2택 선택으로 작은 돌봄 보너스(대성공 1.5 · 성공 1.0)를 준다.
 * ========================================================================= */

export const BABY_STORY_MOMENTS = Object.freeze({
  touch: Object.freeze([
    Object.freeze({
      id: 'touch_palm',
      title: '쭙쭙이 · 손끝 인사',
      scene: 'mom_suckle',
      text: '손가락을 내미니 아기 고양이가 꼬물꼬물 다가와 냄새를 맡아요.',
      options: Object.freeze([
        Object.freeze({ label: '✋ 손끝을 살살 흔들어 준다', correct: true, reply: '아기 고양이가 손끝을 쭙쭙 빨며 작은 골골송을 불렀어요!' }),
        Object.freeze({ label: '🤚 손바닥으로 꾹 눌러 준다', correct: false, reply: '아기 고양이가 살짝 놀랐지만 이내 볼을 부비며 기대요.' }),
      ]),
    }),
    Object.freeze({
      id: 'touch_blanket',
      title: '부드러운 담요 위',
      scene: 'mom_suckle',
      text: '폭신한 담요 위에서 아기 고양이가 눈을 깜빡이며 기다리고 있어요.',
      options: Object.freeze([
        Object.freeze({ label: '🫳 등을 천천히 쓸어 준다', correct: true, reply: '등줄기를 따라 따뜻한 손길이 지나가자 몸이 사르르 풀렸어요!' }),
        Object.freeze({ label: '🎾 공을 굴려 놀아 준다', correct: false, reply: '아기 고양이가 공을 쫓다가 힘없이 털썩 주저앉았어요.' }),
      ]),
    }),
  ]),
  sleep: Object.freeze([
    Object.freeze({
      id: 'sleep_groom',
      title: '어미 그루밍 · 재우기',
      scene: 'mom_groom',
      text: '어미냥이가 아기 고양이의 머리를 살살 핥아 주려고 해요.',
      options: Object.freeze([
        Object.freeze({ label: '👅 어미처럼 이마를 살살 쓸어 준다', correct: true, reply: '하트와 별빛이 반짝이며 아기 고양이가 새근새근 잠들었어요!' }),
        Object.freeze({ label: '💡 불을 환하게 켜 둔다', correct: false, reply: '눈이 부셨는지 아기 고양이가 자꾸 뒤척여요.' }),
      ]),
    }),
    Object.freeze({
      id: 'sleep_lullaby',
      title: '포근한 골골송 자장가',
      scene: 'mom_groom',
      text: '아기 고양이가 하품을 하며 비벼 대다가 슬슬 졸기 시작해요.',
      options: Object.freeze([
        Object.freeze({ label: '🎵 낮은 목소리로 골골송을 불러 준다', correct: true, reply: '낮고 따뜻한 진동이 울리자 눈꺼풀이 스르르 감겼어요!' }),
        Object.freeze({ label: '📦 상자 안에서 뛰어 놀게 둔다', correct: false, reply: '한참 신나게 놀다가 겨우 지쳐서 잠이 들었어요.' }),
      ]),
    }),
  ]),
  sibling_play: Object.freeze([
    Object.freeze({
      id: 'sibling_tail',
      title: '형제들과 꼬리 숨바꼭질',
      scene: 'mom_groom',
      text: '형제 아기 고양이들이 상자 앞에서 꼬물꼬물 모여 있어요.',
      options: Object.freeze([
        Object.freeze({ label: '🐾 꼬리를 살랑 흔들어 같이 놀아 준다', correct: true, reply: '형제들과 엉켜 구르며 웃음꽃이 활짝 피었어요!' }),
        Object.freeze({ label: '🛑 상자 뚜껑을 닫아 잠들게 한다', correct: false, reply: '형제들이 아쉬워하며 눈만 끔뻑거렸어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'sibling_sunbeam',
      title: '햇살 명당 쟁탈전',
      scene: 'mom_suckle',
      text: '형제들이 햇살이 드는 자리를 하나 두고 아장아장 모여들었어요.',
      options: Object.freeze([
        Object.freeze({ label: '☀️ 몸을 낮추고 가만히 옆에 나란히 눕는다', correct: true, reply: '햇살 아래 나란히 누워 서로의 온기를 나눴어요!' }),
        Object.freeze({ label: '💥 먼저 달려가 햇살을 독차지한다', correct: false, reply: '형제들이 시무룩해졌지만 금세 다시 어울렸어요.' }),
      ]),
    }),
  ]),
});

/**
 * 아기 수채화 선택 순간 고르기 (v4.4.1)
 *  · 주간 전체 순번(seq)의 홀짝 대신 '활동별 누적 사용 횟수 + 최근 사용 ID 회피'로 고른다.
 *  · state.babyStoryLog([{week, actionId, storyId}]) 가 있으면 같은 활동의 직전 순간과
 *    같은 주에 이미 쓴 순간을 후보에서 빼서 1~4주 연속 동일 순간을 막는다.
 *  · 세 번째 인자에 숫자를 주면 그 활동의 누적 사용 횟수로 본다(구 호출·단위 테스트 호환).
 */
export function babyStoryMomentFor(actionId, week = 1, stateOrCount = null, seq = 0) {
  const list = BABY_STORY_MOMENTS[actionId];
  if (!Array.isArray(list) || !list.length) return null;
  const w = Math.max(1, Number(week) || 1);
  let history = [];
  let countArg = 0;
  let isCountArg = false;
  if (stateOrCount && typeof stateOrCount === 'object') {
    history = Array.isArray(stateOrCount.babyStoryLog) ? stateOrCount.babyStoryLog : [];
  } else if (typeof stateOrCount === 'number') {
    isCountArg = true;
    countArg = Math.max(0, Number(stateOrCount) || 0);
  }
  if (isCountArg) {
    // 이력 없이 활동별 누적 사용 횟수만 받은 구 호출·단위 테스트 호환 — 그 횟수만큼 순환
    return list[(Math.max(0, Number(seq) || 0) + countArg) % list.length];
  }
  const actionHistory = history.filter((h) => h && h.actionId === actionId && h.storyId);
  const totalUses = actionHistory.length;
  const lastIds = new Set(actionHistory.length ? actionHistory.slice(-1).map((h) => h.storyId) : []);
  const sameWeekIds = new Set(actionHistory.filter((h) => Number(h.week) === w).map((h) => h.storyId));
  let pool = list.filter((m) => !lastIds.has(m.id) && !sameWeekIds.has(m.id));
  if (!pool.length) pool = list.filter((m) => !lastIds.has(m.id));
  if (!pool.length) pool = list.slice();
  const counts = {};
  for (const m of list) counts[m.id] = 0;
  for (const h of actionHistory) if (h.storyId in counts) counts[h.storyId] += 1;
  const minCount = Math.min(...pool.map((m) => counts[m.id]));
  const leastUsed = pool.filter((m) => counts[m.id] === minCount);
  if (leastUsed.length <= 1) return leastUsed[0] || pool[0] || list[0];
  const idx = (w + totalUses + Math.max(0, Number(seq) || 0)) % leastUsed.length;
  return leastUsed[idx];
}

/**
 * 1~4주 아기 시절 — 짧은 수채화 선택 순간 모달.
 * @returns {Promise<{cancelled?:boolean, grade?:'great'|'good', careWeight?:number, quote?:string, actionId?:string, correct?:boolean}>}
 */
export function openBabyStoryChoice(shell, actionId, opts = {}) {
  injectV42Styles();
  return new Promise((resolve) => {
    const e = shell.engine;
    const st = e.state;
    const moment = opts.moment || babyStoryMomentFor(actionId, st.week, st);
    if (!moment) { resolve({ cancelled: true }); return; }

    const breedKey = (e.breed && e.breed.sprite) || 'calico';
    // 수채화 장면 — 기존 아기 장면 원본 재사용 (mom_suckle_{품종} / mom_groom_{품종})
    const sceneImg = assetUrl(`assets/art/baby_scenes/${moment.scene}_${breedKey}.webp`);
    let settled = false;

    const overlay = el('div', { class: 'v42-baby-story-overlay', 'data-v42-baby-story': actionId, 'data-story-id': moment.id });
    const close = (payload) => {
      if (settled) return;
      settled = true;
      overlay.remove();
      // v4.4.1 — 실제로 고른 순간만 기록해 다음 돌봄에서 같은 활동의 최근 ID를 피한다 (건너뛰기는 기록 0)
      if (!payload.cancelled && payload.storyId) {
        if (!Array.isArray(st.babyStoryLog)) st.babyStoryLog = [];
        st.babyStoryLog.push({ week: Number(st.week) || 1, actionId, storyId: payload.storyId });
        if (st.babyStoryLog.length > 40) st.babyStoryLog = st.babyStoryLog.slice(-40);
      }
      resolve(payload);
    };

    const card = el('div', { class: 'v42-baby-story-card', role: 'dialog', 'aria-modal': 'true' }, [
      el('div', {
        class: 'v42-baby-story-art',
        style: { backgroundImage: `url("${sceneImg}")` },
      }, [
        el('span', { class: 'v42-baby-story-badge', text: `아기 시절 ${st.week}주차 · ${moment.title}` }),
      ]),
      el('p', { class: 'v42-baby-story-text', text: moment.text }),
      el('div', { class: 'v42-baby-story-opts' },
        moment.options.map((o) => el('button', {
          type: 'button',
          class: 'v42-baby-story-opt',
          'data-correct': o.correct ? '1' : '0',
          text: o.label,
          onclick: () => close({
            cancelled: false,
            actionId,
            storyId: moment.id,
            correct: !!o.correct,
            grade: o.correct ? 'great' : 'good',
            careWeight: o.correct ? 1.5 : 1.0,
            quote: o.reply,
          }),
        }))
      ),
      el('div', { class: 'v42-baby-story-note', text: '알맞은 선택을 하면 돌봄이 한 결 더 깊어져요 · 건너뛰어도 괜찮아요' }),
      el('button', { type: 'button', class: 'v42-baby-story-skip', text: '나중에 하기', onclick: () => close({ cancelled: true }) }),
    ]);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  });
}

export default {
  V42_SCHEDULE_GAMES,
  V42_CORE_MINIGAME_IDS,
  V42_RAW_TO_V2_GRADE,
  V42_CHOICE_EVENTS,
  BABY_STORY_MOMENTS,
  scheduleGameInfo,
  choiceEventFor,
  weeklyChoiceStopIndexV45,
  autoChoiceOption,
  launchIntegratedGame,
  openV42ScheduleGame,
  babyStoryMomentFor,
  openBabyStoryChoice,
};
