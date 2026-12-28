// 게임 상태의 뼈대 · 저장소 · v12 자산과의 스탯 다리.
//   핵심 5스탯  : obedience(순응) wild(야생) curiosity(호기심) bond(유대감) stamina(체력)
//   생활 게이지 : mood(기분) full(배부름) clean(청결) health(건강)  ← v12의 기분/배부름/청결/건강
//   경제        : coins
// v3.6 — 플레이 중 고양이 이름 덮어쓰기 가드
import { DEFAULT_FALLBACK_CAT_NAME, normalizeCatName, lockInitialCatName, restoreCatNameIfCorrupted, readCurrentCatName } from './cat_name_guard_v36.js';
export const STAT_KEYS = ['obedience', 'wild', 'curiosity', 'bond', 'stamina'];
export const NEED_KEYS = ['full', 'clean', 'health'];

export const STAT_LABEL = {
  obedience: '순응',
  wild: '야생',
  curiosity: '호기심',
  bond: '유대감',
  stamina: '체력',
};

/** 성장 능력치 4종(순응·야생·호기심·유대감) 상한 500 — 컨디션(mood/full/clean/health)과 체력(stamina)은 0~100 그대로 */
export const STAT_MAX = { obedience: 500, wild: 500, curiosity: 500, bond: 500, stamina: 100 };
/** 저장 데이터 능력치 스케일 표식 — 옛 100 스케일 세이브를 500 으로 올릴 때 쓴다 */
export const STAT_SCALE = 500;

export function statCap(key) {
  return STAT_MAX[key] ?? 100;
}

/** 100 스케일 세이브의 성장 능력치 4종을 500 스케일로 올린다 */
export function migrateStatScale(stats = {}) {
  const out = { ...stats };
  for (const k of ['obedience', 'wild', 'curiosity', 'bond']) {
    if (typeof out[k] === 'number') out[k] = Math.min(STAT_MAX[k], Math.round(out[k] * 5));
  }
  return out;
}

export const NEED_LABEL = {
  mood: '기분',
  full: '배부름',
  clean: '청결',
  health: '건강',
  coins: '엽전',
};

export const SEASONS = [
  { id: 'spring', name: '봄', weeks: [1, 13], label: '봄 · 벚꽃' },
  { id: 'summer', name: '여름', weeks: [14, 26], label: '여름 · 장마' },
  { id: 'autumn', name: '가을', weeks: [27, 39], label: '가을 · 낙엽' },
  { id: 'winter', name: '겨울', weeks: [40, 52], label: '겨울 · 첫눈' },
];

export const PHASES = [
  { id: 'morning', name: '아침', icon: '🌅' },
  { id: 'afternoon', name: '낮', icon: '☀️' },
  { id: 'night', name: '밤', icon: '🌙' },
];

export function clamp(v, a = 0, b = 100) {
  return Math.max(a, Math.min(b, v));
}

export function seasonOf(week) {
  return SEASONS.find((s) => week >= s.weeks[0] && week <= s.weeks[1]) || SEASONS[0];
}

export function seasonName(week) {
  return seasonOf(week).name;
}

/** v12 앨범 조건의 수치 스케일을 v2 0~100 스탯에 맞춘다. */
export function scaledStat(state, key) {
  // 성장 능력치 4종은 v2 상태 자체가 500 상한이라 배율 없이 그대로 돌려준다(v12 앨범 조건과 같은 스케일).
  const s = state.stats || {};
  if (key === 'mood') return state.mood || 0;
  if (key === 'clean') return state.needs?.clean || 0;
  if (key === 'health') return state.needs?.health || 0;
  if (key === 'full') return state.needs?.full || 0;
  if (key === 'fatigue') return 100 - (s.stamina || 0);
  if (typeof s[key] === 'number') return s[key];
  return state[key] || 0;
}

/** v12 화면(경제/건강/청결/배부름)과 같은 이름으로 보여 주기 위한 뷰 */
export function legacyView(state) {
  return {
    경제: state.coins,
    건강: state.needs.health,
    청결: state.needs.clean,
    배부름: state.needs.full,
    기분: state.mood,
    체력: state.stats.stamina,
  };
}

/** 새 게임 상태 */
export function newState({ catName, breed = 'cheese', week = 1 } = {}) {
  // v3.6 — 이름은 회차 시작 시 _lockedCatName 에 잠근다. 빈 값·누락일 때만 기본 이름을 쓴다.
  const resolvedCatName = normalizeCatName(catName) || DEFAULT_FALLBACK_CAT_NAME;
  return {
    version: 2,
    statScale: STAT_SCALE,
    createdAt: Date.now(),
    catName: resolvedCatName,
    _lockedCatName: resolvedCatName,
    breed,
    week,
    maxWeeks: 52,
    phaseIndex: 0,
    weather: 'sunny',
    ap: 3,
    maxAp: 3,
    // 성장 능력치 4종은 500 상한(시작값도 500 스케일), 체력은 0~100
    stats: { obedience: 70, wild: 70, curiosity: 80, bond: 60, stamina: 82 },
    mood: 72,
    needs: { full: 78, clean: 74, health: 84 },
    coins: 12,
    homeCareBonusLeft: 3,
    inventory: { dryFood: 6, churu: 1 },
    storyFlags: {},
    doneSteps: [],
    seenEvents: [],
    eventLastSeen: {}, // v2.2 — 사건 id → 마지막으로 본 주차 (중복 쿨다운용)
    eventCounts: {}, // v2.3 — 사건 id → 이번 회차에서 본 횟수 (반복 상한용)
    seenCutscenes: [],
    seenEndings: [],
    albumUnlocked: [],
    decor: ['box_house', 'cushion'],
    npcBond: { fish: 0, conv: 0, lot: 0, roof: 0, vet: 0, tea_master: 0, lighthouse_keeper: 0 },
    placeVisits: { fish: 0, conv: 0, lot: 0, roof: 0, vet: 0, teahouse: 0, seaside: 0 },
    outingCount: 0,
    grades: {},
    evalGrade: null,
    manualGreat: 0,
    quests: [],
    visitedThisWeek: [],
    rewardedAd: { extraAp: false, staminaRecover: false, coin: 0 },
    iap: { adFree: false },
    minigamePlays: 0,
    /* --- 9점대 확장 배치(신규지역·상점·업적·도감·뉴게임+)용 추가 필드 --- */
    visitedLocations: [], // 7개 지역 중 한 번이라도 가 본 노드 id
    totalSpent: 0, // 상점·아지트 목표 직접 구매 누적 지출 (업적: 무지출 52주 — v4.4.1 자동 구매 제외)
    weekSpent: 0, // 이번 주 직접 구매 지출
    autoSpent: 0, // v4.4.1 — 원터치 돌봄 자동 구매 누적(업적 원장 제외, 참고용)
    weekCoinStart: 12, // 주 시작 시점 엽전
    weekMinStamina: 82, // 이번 주 최저 체력
    weekOutingStart: 0, // 주 시작 시점 탐험 횟수(주간 탐험 수 계산용)
    weekCareCount: 0, // 이번 주 돌봄 횟수
    weekMinigameCount: 0, // 이번 주 미니게임 횟수
    tapCount: 0, // 이번 회차 쓰다듬기 횟수
    miniGameHighScores: {}, // 미니게임별 최고 점수
    achievementsUnlocked: [], // 이번 회차에 달성한 업적 id
    appliedNgPlusPerks: [], // 이 회차 시작 시 적용된 뉴게임+ 특전 id
    modifiers: {}, // 뉴게임+ 효과(상점 할인·의뢰 보상 배율)
    maxStamina: 100,
    unlockedProps: [], // 뉴게임+ 특전 소품
    badWeeks: { hunger: 0, sick: 0, cold: 0 },
    history: [],
    ending: null,
    fsmState: 'HOME_CARE',
    pendingCutscene: null,
    pendingChain: null,
    activeEvent: null,
    lastCareAt: 0,
    notes: [],
    /* --- 6차 확장 배치(컷신4·일기·주크박스·튜토리얼·축제4·소품반응·미니게임2·라이벌)용 추가 필드 --- */
    // v4.2.4 — 고양이 액세서리 시스템 제거: ownedAccessories·equippedAccessories·accBonuses 필드는 새 상태에 두지 않는다.
    //          구 세이브에 남아 있어도 loadState 가 조용히 버린다.
    visitedSeasons: [], // 한 번이라도 들어간 계절 id (주크박스 해금 조건)
    diaryEntries: [], // 주간 고양이 일기 [{week, season, title, text, mood}]
    festivalsDone: [], // 완료한 계절 축제 id
    festivalAlbums: [], // 축제 보상 앨범 [{id, title}]
    pendingFestival: null, // 이번 주에 열린 축제 id
    activeFestival: null, // 진행 중인 축제 {id, stage}
    titles: [], // 획득 칭호 [{id, name, source}]
    rivalDefeated: [], // 평가전에서 이긴 라이벌 id
    rivalMatches: {}, // 라이벌별 최근 대결 결과 {rivalId: {passed, at}}
    tutorialDone: false, // 첫 1주차 튜토리얼(→5주차 3칸 스케줄·동네/주간 의뢰 안내) 완료/건너뛰기 여부
    tutorialBabyDone: false, // v4.10.3 — 1~4주차 아기 시절 튜토리얼(돌봄 3회 → 2주 눈뜸 → 5주 예고) 완료/건너뛰기 여부
    playthroughCount: 0, // 시작 시 누적 기록에서 채워지는 회차 수
    /* --- 7차 확장 배치(꿈·소문판·NPC선물·희귀스냅·앰비언트·추천이름)용 추가 필드 --- */
    pendingDream: null, // 표시 대기 중인 꿈 이벤트 { id, trigger, week }
    seenDreams: [], // 한 번이라도 본 꿈 id
    dreamLog: [], // [{ week, id, choice }] — 꿈 선택 기록
    ambientOn: true, // 환경 앰비언트 사운드 토글
    boardLikes: {}, // 좋아요를 누른 동네 소문 글 { [postId]: true }
    giftsFound: [], // 탐험에서 주운 NPC 선물 id
    giftsDelivered: [], // 단골 NPC에게 전달한 선물 id
    rareMomentsUnlocked: [], // 해금한 희귀 순간(히든 스냅) id
    rareMomentsLog: [], // [{ id, week, season, nodeId }]
    /* --- 8차 최종 통합(미니게임16·난이도·상태이상·수제간식·IAP·특수기상·출석·챌린지·길냥이친구·꾹꾹이·음성) --- */
    activeCondition: null, // 현재 걸린 상태이상 id (CAT_CONDITIONS 6종)
    conditionLog: [], // [{ id, week, cured }]
    daysWithoutGroom: 0, // 빗질을 오래 건너뛴 주 수(털 뭉침 조건)
    weekGroomed: false, // 이번 주 빗질을 했는지
    lastWeatherBonusWeek: 0, // 특수 기상 돌봄 보정을 마지막으로 받은 주차(주 1회 제한)
    snackIngredients: {}, // { ing_anchovy: n, ... } 탐험·사냥으로 모은 수제 간식 재료
    craftedSnacks: [], // 제조한 수제 간식 id 이력
    snacksEaten: 0, // 먹은 간식 수(프로필 통계)
    /* --- v4.3.1 엔딩 25종 추적 카운터 (구 세이브에 없어도 0 안전) --- */
    huntSCount: 0, // 사냥놀이 S(대성공) 횟수 — legend_hunter
    snackUsedCount: 0, // 특식·간식 사용 횟수 — happy_chubby
    flowerMealUsedCount: 0, // 꽃향기 젤리·방치 회복 특식 사용 횟수 — cafe_mascot
    restCount: 0, // 수동 담요 꾹꾹이(휴식 미니게임) 성공 횟수 — sleep_monarch (v4.3.2)
    areaBossClears: 0, // 영역 확장 구역 대장냥 격파 횟수 — alley_detective
    /* --- v4.3.2 스케줄 상황 선택 쿨다운 기록 (v4.4: 최근 6주·활동별 최근 4회 회피) --- */
    choiceEventHistory: [], // [{ week, activityId, slotIndex, eventId }]
    /* --- v4.4 자동 실행 활동 수채화 최근 노출 이력 (연속 반복 방지) --- */
    stageArtHistory: [], // [stem, ...] 최근 노출한 활동 수채화 stem (오래된 순)
    /* --- v4.4.1 1~4주 아기 돌봄 2택 순간 이력 (활동별 최근 ID 회피) --- */
    babyStoryLog: [], // [{ week, actionId, storyId }]
    iapOwned: [], // 모의 구매한 IAP 상품 id
    iapPurchases: [], // [{ id, at }]
    dailyBonus: { stampedDays: 0, lastClaimDate: null, totalClaims: 0 },
    specialWeather: null, // 이번 주 특수 기상 id (SPECIAL_WEATHERS 6종)
    weatherLog: [], // [{ week, id }]
    strayFriends: {}, // { friend_kongi: 1~3 } 길냥이 친구 친밀도
    activeCompanion: null, // 함께 산책 중인 길냥이 친구 id
    strayMeetLog: [], // [{ id, week }]
    pendingKneading: null, // { id, week } 대기 중 꾹꾹이/눈키스 이벤트
    kneadingLog: [], // [{ id, choice, week }]
    challengeMode: null, // 다회차 챌린지 모드 id
    challengeCleared: [], // 클리어한 챌린지 모드 id
    challengeResult: null, // 이번 회차 챌린지 판정 { modeId, cleared, reason }
    recentAlbumIds: [], // 새로 해금된 앨범 id — 앨범을 열면 자동 포커스
    lastVoice: null, // 마지막으로 재생한 고양이 음성 키
    /* --- 9차 최종 완성(영역 다툼 사료 자리 버프·전설 고양이 조우·fx 키트) --- */
    territoryBuff: null, // 사료 자리 점유 버프 { name, weeksLeft, weeklyEffect:{ fullness, foodCostDiscount }, setWeek }
    /* --- v4.1.1 영역 확장 · 길냥이 타이틀전 (내부 키 이름은 하위호환 유지) --- */
    fame: 0, // 명성 — 영역 확장 구역 대장냥 격파 · 길냥이 타이틀전 입상 보상
    trophies: [], // 길냥이 타이틀전 트로피 [{ id, season, seasonLabel, eventId, eventName, eventIcon, rank, medal, medalIcon, tier, score, coins, fame, week, at }]
    harvestContests: [], // 길냥이 타이틀전 참가 기록
    titleMatchSeasons: {}, // 계절별 타이틀전 출전 기록 { spring: { season, week, eventId, eventName, rank, medal, tier, score, at } } — 한 계절 1회 · 1종목 잠금
    activeBuffs: { fight: false, charm: false }, // v4.3 — 대회·대결 준비 버프 간식(⚡ 캣닢 츄르·🌸 꽃향기 젤리) 활성 상태 (한 판 끝나면 자동 소모)
    musaExpeditions: [], // 영역 확장 기록
    musaExpedition: null, // 진행 중 영역 확장 { courseId, week, startedAt }
    freeFoodWeeks: 0, // 전설의 벨라 '4주간 사료비 0엽전' 남은 주 수
    /* --- v2.4 P0-2·P0-4·P1-3·P1-1: 주간 돌봄 3회 · 주간 페이싱 · 통합 쿨다운 · 상점 소유 --- */
    weeklyCare: { week: 1, functionalCount: 0, petStatCount: 0 }, // 기능성 돌봄 주 3회 / 쓰다듬기 효과 주 3회
    weeklyPacing: { week: 1, forcedChainCount: 0, forcedChainIds: [], touches: { ap: 0, care: 0, story: 0, settle: 0 }, skipped: 0 },
    cooldownTracker: {}, // { 'event:ID' | 'dream:ID' | 'encounter:ID' | 'festival:ID': { count, lastWeek } }
    ownedShopItems: [], // 앨범 프레임 등 1회성 상점 해금 품목
    deferredFestival: null, // 같은 주 강제 연쇄 1개 제한으로 다음 주로 미룬 축제 id
    pendingLegendary: null, // 표시 대기 중인 전설 고양이 조우 { encounter, resolved, selectedChoiceId, week }
    legendaryLog: [], // [{ id, choice, week }] — 조우 선택 기록
    legendarySeen: [], // 한 번이라도 마주친 전설 고양이 id
    weekFoodSaved: 0, // 이번 주 사료 자리 할인·무료 사료로 아낀 엽전
    /* --- v3.0 프린세스 메이커식 주간 3칸 스케줄 육성 --- */
    scheduleSlots: ['hunt_forage', 'train_groom', 'rest_walk'], // 이번 주 스케줄 3칸 편성(활동 id)
    scheduleExecuted: false, // 이번 주 스케줄 3칸 실행 완료 여부
    scheduleLog: [], // 이번 주 스케줄 슬롯별 실행 결과
    weekScheduleCount: 0, // 이번 주 실행한 스케줄 칸 수
    contestHistory: [], // 계절 품평회(12·24·36·48주) 기록
    pendingContest: null, // 계절 품평회 결과 모달 대기
    recentVisualKeys: [], // 직전 3턴 배경·고양이 포즈 키(반복 방지)
    /* --- v3.1 육성 밸런스·경제·페이싱 --- */
    lastScheduleSlots: null, // 지난주 3칸 편성 자동 기억(결산 때 저장 · "직전 주 유지" 원탭 복원)
    activePreset: null, // 마지막으로 적용한 스케줄 프리셋 id
    pacing: null, // 강제 서사 3주 간격 가드 상태 { lastForcedStoryWeek, forcedStoryHistory, usedStoryIds }
    /* --- v3.3 생활 수치 밸런스 · 아기 같은 돌봄 제한 · 강제 서사 가드 --- */
    neglectWeeks: 0, // v4.2.1 — '진짜 방치 주'(스케줄도 돌봄도 없이 넘긴 무행동 주) 누적 수
    consecutiveNeglectWeeks: 0, // v3.6 — 연속 방치 주 수 (방치 루트 판정 기준)
    deficitWeeks: 0, // v4.2.1 — 스케줄은 실행했지만 생활 수치가 낮았던 '결핍 주' 수 (방치로 세지 않음)
    neglectRecoveredTotal: 0, // v4.2.1 — 잘 돌본 주로 회복(차감)한 방치 주 누적
    lastLifeWeekKind: null, // v4.2.1 — 지난 주 판정('good' | 'deficit' | 'neglect') — 정산·메인 표시용
    lifeStats: null, // 원문 모듈 미러 { fullness, cleanliness, health, stamina } — 실제 수치는 needs/stats 가 단일 원본
    lifeEfficiencyMultiplier: 1, // 저체력·저건강 시 활동 효율 배율(1.0 / 0.7)
    babyWeeklyActionCounts: { feed: 0, touch: 0, sleep: 0, sibling_play: 0 }, // v3.3 1~4주 같은 돌봄 주당 최대 2회
    babyWeeklyActionTotal: 0,
    v33NarrativeGuard: { triggeredWeeks: {}, dismissedKeys: {} }, // v3.3 강제 서사 주 1회·닫기 재노출 가드
    /* --- v3.4 아지트 4계절 육아 쉼터 · 고양이 2배 · 구매 소품 배치 --- */
    ownedProps: [], // v3.4 — 상점에서 구매한 아지트 소품 id (기본 소품 0개로 시작)
    placedProps: [], // v3.4 — 아지트에 실제로 놓인 소품 id (0개면 빈 쉼터 무대)
    /* --- v3.5 보상 배율(70/80/100/120) · 후반 목표/평가전/특별 의뢰 · 꿈/서사 완화 --- */
    unlockedStageGoals: [], // v3.5 — 해금된 성장 단계 목표 id (17주차·35주차)
    completedStageGoals: [], // v3.5 — 달성한 성장 단계 목표 id
    completedRivalTrials: [], // v3.5 — 치른 라이벌 평가전 id (20·28·38·48주차)
    earnedTitles: [], // v3.5 — 평가전·성장 목표로 얻은 칭호 이름
    titleMilestones: { direct_play: 0, rival_wins: 0, quests_cleared: 0 }, // v3.5 — 직접 플레이·평가전 승리·특별 의뢰 진행도
    activeWeeklyQuest: null, // v3.5 — 3주 간격 특별 주간 의뢰
    pendingRivalTrial: null, // v3.5 — 지금 도전할 수 있는 라이벌 평가전
    lateGameNotices: [], // v3.5 — 17/35주차 목표 해금·평가전 예고·특별 의뢰 배정 안내
    rivalTrialLog: [], // v3.5 — 평가전 결과 기록
    lateGameHistory: [], // v3.5 — 목표·특별 의뢰 달성 기록
    unlockedSnaps: [], // v3.5 — 직접 플레이(good/great)로만 해금되는 스냅
    v35Narrative: {
      lastDreamPopupWeek: -99,
      dreamArchive: [],
      unreadDreamIds: [],
      triggeredWeekMap: {},
      dismissedKeyMap: {},
      narrativeArchive: [],
    }, // v3.5 — 꿈 4주 간격·수첩 아카이브 배지·강제 서사 주 1회/닫기 가드
    // v4.6 — 상한(500) 초과분 → 앨범 조각 · 조각으로 연 미해금 엔딩 이름 힌트
    albumShards: 0,
    endingHintUnlocked: [],
    settings: { bgmVolume: 70, sfxVolume: 80, vibration: true, lowPowerMode: false, lang: 'ko' },
    /* --- v4.0 구역 민원·연작 스토리·대형 아지트 목표·메타 성장·컨디션 위기감 --- */
    ownedShopGoals: [], // 구매한 대형 아지트 목표 id (180~950엽전)
    districtRep: { market: 0, cafe: 0, garden: 0, alley: 0 }, // 동네 4개 구역 평판
    districtCompletedCounts: { market: 0, cafe: 0, garden: 0, alley: 0 }, // 구역별 해결한 민원 수
    serialStoryProgress: {}, // { story_market_halmeoni: 2, ... } 완료한 연작 회차
    consecutiveWorkCount: 0, // 휴식 없이 연속으로 강행군한 슬롯/행동 수
    metaBonusApplied: false, // 졸업 고양이 전승 보너스 1회 적용 여부
    seniorVisit: null, // 이번 주 아지트를 찾아온 선배 고양이 방문 { senior, line, gift, claimed }
    _lastSeniorVisitIdx: -1, // 선배 고양이 방문 순번
  };
}

const KEY = 'catmaker.v2.save';

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 2) return null;
    // v3.6 — 옛 세이브·복원 백업에 catName 이 빠져 있어도 '나비' 기본값으로 덮어쓰지 않는다.
    //        잠근 이름(_lockedCatName) → cat.name → name 순으로 찾아 복원한다.
    const incomingName = normalizeCatName(parsed.catName) || readCurrentCatName(parsed) || undefined;
    // 새 필드가 늘어도 옛 세이브가 깨지지 않게 기본값 위에 덮는다
    const fresh = newState({ catName: incomingName, breed: parsed.breed });
    const merged = Object.assign(fresh, parsed);
    merged._lockedCatName = normalizeCatName(parsed._lockedCatName) || normalizeCatName(incomingName) || normalizeCatName(parsed.catName) || merged._lockedCatName;
    lockInitialCatName(merged);
    restoreCatNameIfCorrupted(merged);
    // 중첩 객체에 새로 생긴 키(신규 NPC·지역 등) 보정
    merged.npcBond = { ...fresh.npcBond, ...(parsed.npcBond || {}) };
    merged.placeVisits = { ...fresh.placeVisits, ...(parsed.placeVisits || {}) };
    merged.needs = { ...fresh.needs, ...(parsed.needs || {}) };
    merged.stats = { ...fresh.stats, ...(parsed.stats || {}) };
    // 옛 100 스케일 세이브 → 500 스케일로 이전(진행 비율 유지)
    if (parsed.statScale !== STAT_SCALE) merged.stats = migrateStatScale({ ...parsed.stats, stamina: merged.stats.stamina });
    merged.statScale = STAT_SCALE;
    merged.inventory = { ...fresh.inventory, ...(parsed.inventory || {}) };
    merged.decor = Array.isArray(parsed.decor) ? parsed.decor : fresh.decor;
    if (!Array.isArray(merged.visitedLocations)) merged.visitedLocations = [];
    if (!Array.isArray(merged.achievementsUnlocked)) merged.achievementsUnlocked = [];
    if (!Array.isArray(merged.appliedNgPlusPerks)) merged.appliedNgPlusPerks = [];
    // v4.2.4 — 구 세이브의 액세서리 옛 필드는 조용히 무시·제거한다 (콘솔/페이지 에러 0)
    for (const k of ['ownedAccessories', 'equippedAccessories', 'accBonuses', 'accessoryBonuses']) {
      try { delete merged[k]; } catch (e) { merged[k] = undefined; }
    }
    // 6차 확장 배치 필드 보정
    for (const k of ['visitedSeasons', 'diaryEntries', 'festivalsDone', 'festivalAlbums', 'titles', 'rivalDefeated']) {
      if (!Array.isArray(merged[k])) merged[k] = [];
    }
    if (!merged.rivalMatches || typeof merged.rivalMatches !== 'object') merged.rivalMatches = {};
    if (typeof merged.tutorialDone !== 'boolean') merged.tutorialDone = false;
    // v4.11.0/v4.10.3 — 옛 세이브(아기 튜토리얼 플래그 없음) 호환: 이미 튜토리얼을 끝냈으면 두 플래그 모두 완료로 본다
    if (typeof parsed.tutorialBabyDone !== 'boolean') merged.tutorialBabyDone = !!merged.tutorialDone;
    else if (typeof merged.tutorialBabyDone !== 'boolean') merged.tutorialBabyDone = false;
    if (typeof merged.playthroughCount !== 'number') merged.playthroughCount = 0;
    if (!merged.modifiers || typeof merged.modifiers !== 'object') merged.modifiers = {};
    // 7차 확장 배치 필드 보정 (옛 세이브 호환)
    for (const k of ['seenDreams', 'dreamLog', 'giftsFound', 'giftsDelivered', 'rareMomentsUnlocked', 'rareMomentsLog']) {
      if (!Array.isArray(merged[k])) merged[k] = [];
    }
    if (!merged.eventLastSeen || typeof merged.eventLastSeen !== 'object') merged.eventLastSeen = {};
    if (!merged.eventCounts || typeof merged.eventCounts !== 'object') merged.eventCounts = {};
    if (!merged.boardLikes || typeof merged.boardLikes !== 'object') merged.boardLikes = {};
    if (typeof merged.ambientOn !== 'boolean') merged.ambientOn = true;
    if (!('pendingDream' in merged)) merged.pendingDream = null;
    if (!merged.miniGameHighScores || typeof merged.miniGameHighScores !== 'object') merged.miniGameHighScores = {};
    // 8차 최종 통합 필드 보저(옛 세이브 호환)
    for (const k of ['conditionLog', 'craftedSnacks', 'iapOwned', 'iapPurchases', 'weatherLog', 'strayMeetLog', 'kneadingLog', 'challengeCleared', 'recentAlbumIds']) {
      if (!Array.isArray(merged[k])) merged[k] = [];
    }
    if (!merged.snackIngredients || typeof merged.snackIngredients !== 'object') merged.snackIngredients = {};
    if (!merged.dailyBonus || typeof merged.dailyBonus !== 'object') merged.dailyBonus = { stampedDays: 0, lastClaimDate: null, totalClaims: 0 };
    if (!merged.strayFriends || typeof merged.strayFriends !== 'object') merged.strayFriends = {};
    if (!merged.settings || typeof merged.settings !== 'object') merged.settings = { bgmVolume: 70, sfxVolume: 80, vibration: true, lowPowerMode: false, lang: 'ko' };
    if (typeof merged.daysWithoutGroom !== 'number') merged.daysWithoutGroom = 0;
    if (typeof merged.weekGroomed !== 'boolean') merged.weekGroomed = false;
    if (typeof merged.lastWeatherBonusWeek !== 'number') merged.lastWeatherBonusWeek = 0;
    if (typeof merged.snacksEaten !== 'number') merged.snacksEaten = 0;
    // v4.3.1 — 엔딩 25종 추적 카운터 보정 (옛 세이브에 없어도 0으로 안전)
    for (const k of ['huntSCount', 'snackUsedCount', 'flowerMealUsedCount', 'restCount', 'areaBossClears']) {
      if (typeof merged[k] !== 'number' || !Number.isFinite(merged[k])) merged[k] = 0;
      else merged[k] = Math.max(0, Math.floor(merged[k]));
    }
    if (!('pendingKneading' in merged)) merged.pendingKneading = null;
    if (!Array.isArray(merged.choiceEventHistory)) merged.choiceEventHistory = [];
    // v4.4 — 활동 수채화 최근 노출 이력 필드 보정(옛 세이브 호환)
    if (!Array.isArray(merged.stageArtHistory)) merged.stageArtHistory = [];
    // v4.4.1 — 아기 돌봄 순간 이력·자동 구매 누적 필드 보정(옛 세이브 호환)
    if (!Array.isArray(merged.babyStoryLog)) merged.babyStoryLog = [];
    if (typeof merged.autoSpent !== 'number' || !Number.isFinite(merged.autoSpent)) merged.autoSpent = 0;
    merged.stageArtHistory = merged.stageArtHistory.filter((x) => typeof x === 'string').slice(-24);
    if (!('activeCondition' in merged)) merged.activeCondition = null;
    if (!('activeCompanion' in merged)) merged.activeCompanion = null;
    if (!('challengeMode' in merged)) merged.challengeMode = null;
    if (!('recentAlbumIds' in merged)) merged.recentAlbumIds = [];
    if (typeof merged.weekCoinStart !== 'number') merged.weekCoinStart = merged.coins || 0;
    if (typeof merged.weekMinStamina !== 'number') merged.weekMinStamina = merged.stats.stamina ?? 82;
    if (typeof merged.maxStamina !== 'number') merged.maxStamina = 100;
    // v2.3 — 체력은 어떤 경로로도 0~100 밖으로 나가지 않는다 (101~118 표시 차단)
    merged.maxStamina = Math.min(100, merged.maxStamina);
    merged.stats.stamina = Math.round(Math.max(0, Math.min(100, Number(merged.stats.stamina) || 0)));
    // 9차 — 사료 자리 버프·전설 조우·fx 키트 필드 보정(옛 세이브 호환)
    if (!('territoryBuff' in merged)) merged.territoryBuff = null;
    if (typeof merged.freeFoodWeeks !== 'number') merged.freeFoodWeeks = 0;
    // v2.4 — 주간 돌봄·페이싱·통합 쿨다운·상점 소유 필드 보정(옛 세이브 호환)
    if (!merged.weeklyCare || typeof merged.weeklyCare !== 'object') merged.weeklyCare = { week: merged.week || 1, functionalCount: 0, petStatCount: 0 };
    if (!merged.weeklyPacing || typeof merged.weeklyPacing !== 'object') merged.weeklyPacing = null;
    if (!merged.cooldownTracker || typeof merged.cooldownTracker !== 'object') merged.cooldownTracker = {};
    if (!Array.isArray(merged.ownedShopItems)) merged.ownedShopItems = [];
    if (!('deferredFestival' in merged)) merged.deferredFestival = null;
    if (!('pendingLegendary' in merged)) merged.pendingLegendary = null;
    if (!Array.isArray(merged.legendaryLog)) merged.legendaryLog = [];
    if (!Array.isArray(merged.legendarySeen)) merged.legendarySeen = [];
    if (typeof merged.weekFoodSaved !== 'number') merged.weekFoodSaved = 0;
    // v3.0 주간 스케줄·품평회·비주얼 반복 방지 필드 보정(옛 세이브 호환)
    if (!Array.isArray(merged.scheduleSlots) || merged.scheduleSlots.length !== 3) merged.scheduleSlots = ['hunt_forage', 'train_groom', 'rest_walk'];
    if (typeof merged.scheduleExecuted !== 'boolean') merged.scheduleExecuted = false;
    if (!Array.isArray(merged.scheduleLog)) merged.scheduleLog = [];
    if (typeof merged.weekScheduleCount !== 'number') merged.weekScheduleCount = 0;
    if (!Array.isArray(merged.contestHistory)) merged.contestHistory = [];
    if (!('pendingContest' in merged)) merged.pendingContest = null;
    if (!Array.isArray(merged.recentVisualKeys)) merged.recentVisualKeys = [];
    // v3.3 필드 보정(옛 세이브 호환)
    if (typeof merged.neglectWeeks !== 'number') merged.neglectWeeks = 0;
    if (typeof merged.consecutiveNeglectWeeks !== 'number') merged.consecutiveNeglectWeeks = 0;
    if (typeof merged.deficitWeeks !== 'number') merged.deficitWeeks = 0;
    if (typeof merged.neglectRecoveredTotal !== 'number') merged.neglectRecoveredTotal = 0;
    if (!('lastLifeWeekKind' in merged)) merged.lastLifeWeekKind = null;
    if (typeof merged.lifeEfficiencyMultiplier !== 'number') merged.lifeEfficiencyMultiplier = 1;
    if (!merged.lifeStats || typeof merged.lifeStats !== 'object') merged.lifeStats = null;
    if (!merged.babyWeeklyActionCounts || typeof merged.babyWeeklyActionCounts !== 'object') {
      merged.babyWeeklyActionCounts = { feed: 0, touch: 0, sleep: 0, sibling_play: 0 };
    }
    if (typeof merged.babyWeeklyActionTotal !== 'number') merged.babyWeeklyActionTotal = 0;
    if (!merged.v33NarrativeGuard || typeof merged.v33NarrativeGuard !== 'object') {
      merged.v33NarrativeGuard = { triggeredWeeks: {}, dismissedKeys: {} };
    }
    // v3.5 필드 보정(옛 세이브 호환)
    for (const k of ['unlockedStageGoals', 'completedStageGoals', 'completedRivalTrials', 'earnedTitles', 'lateGameNotices', 'rivalTrialLog', 'lateGameHistory', 'unlockedSnaps']) {
      if (!Array.isArray(merged[k])) merged[k] = [];
    }
    if (!merged.titleMilestones || typeof merged.titleMilestones !== 'object') {
      merged.titleMilestones = { direct_play: 0, rival_wins: 0, quests_cleared: 0 };
    }
    for (const k of ['direct_play', 'rival_wins', 'quests_cleared']) {
      merged.titleMilestones[k] = Number(merged.titleMilestones[k] ?? 0);
    }
    if (!('activeWeeklyQuest' in merged)) merged.activeWeeklyQuest = null;
    if (!('pendingRivalTrial' in merged)) merged.pendingRivalTrial = null;
    if (!merged.v35Narrative || typeof merged.v35Narrative !== 'object') {
      merged.v35Narrative = { lastDreamPopupWeek: -99, dreamArchive: [], unreadDreamIds: [], triggeredWeekMap: {}, dismissedKeyMap: {}, narrativeArchive: [] };
    }
    // v4.0 구역 민원·연작 스토리·대형 목표·컨디션 위기감 필드 보정(옛 세이브 호환)
    if (!Array.isArray(merged.ownedShopGoals)) merged.ownedShopGoals = [];
    if (!merged.districtRep || typeof merged.districtRep !== 'object') merged.districtRep = { market: 0, cafe: 0, garden: 0, alley: 0 };
    if (!merged.districtCompletedCounts || typeof merged.districtCompletedCounts !== 'object') merged.districtCompletedCounts = { market: 0, cafe: 0, garden: 0, alley: 0 };
    if (!merged.serialStoryProgress || typeof merged.serialStoryProgress !== 'object') merged.serialStoryProgress = {};
    if (typeof merged.consecutiveWorkCount !== 'number') merged.consecutiveWorkCount = 0;
    if (typeof merged.metaBonusApplied !== 'boolean') merged.metaBonusApplied = false;
    if (!('seniorVisit' in merged)) merged.seniorVisit = null;
    // v4.1.1 영역 확장 · 길냥이 타이틀전 필드 보정(옛 세이브 호환)
    if (typeof merged.fame !== 'number' || !Number.isFinite(merged.fame)) merged.fame = 0;
    if (!Array.isArray(merged.trophies)) merged.trophies = [];
    if (!Array.isArray(merged.harvestContests)) merged.harvestContests = [];
    if (!merged.titleMatchSeasons || typeof merged.titleMatchSeasons !== 'object') merged.titleMatchSeasons = {};
    if (!Array.isArray(merged.musaExpeditions)) merged.musaExpeditions = [];
    if (!('musaExpedition' in merged)) merged.musaExpedition = null;
    if (typeof merged._lastSeniorVisitIdx !== 'number') merged._lastSeniorVisitIdx = -1;
    // v4.3 — 대회·대결 준비 버프 간식 활성 상태 필드 보정(옛 세이브 호환 · 없어도 에러 0)
    if (!merged.activeBuffs || typeof merged.activeBuffs !== 'object') merged.activeBuffs = { fight: false, charm: false };
    else merged.activeBuffs = { fight: !!merged.activeBuffs.fight, charm: !!merged.activeBuffs.charm };
    // v3.4 아지트 소품 배치 필드 보정 — 옛 세이브에 ownedProps 가 없을 때만 decor 에서 한 번 이전한다
    if (Array.isArray(parsed.ownedProps) && Array.isArray(parsed.placedProps)) {
      merged.ownedProps = parsed.ownedProps;
      merged.placedProps = parsed.placedProps;
    } else {
      const owned = [];
      for (const raw of merged.decor || []) {
        const hitId = String(raw) === 'cat_tower' ? 'decor_cat_tower_mini' : String(raw);
        if (String(hitId).startsWith('decor_') && !owned.includes(hitId)) owned.push(hitId);
      }
      merged.ownedProps = owned;
      merged.placedProps = owned.slice();
    }
    return merged;
  } catch (e) {
    return null;
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
}

/** 기질 — 아지트 대사(tame/wild/curious) 선택에 쓴다 */
export function traitOf(state) {
  const s = state.stats;
  const tame = s.obedience;
  const wild = s.wild;
  const curious = s.curiosity;
  if (curious >= tame && curious >= wild) return 'curious';
  if (wild >= tame) return 'wild';
  return 'tame';
}

/** v2.3 — 서사 본문의 `{WEEK}` 토큰을 실제 주차로 바꾼다. */
export function fillWeekTokens(text, week) {
  if (!text) return text || '';
  return String(text).replace(/\{WEEK\}/g, String(week ?? 1));
}

/** v2.3 — 체력을 항상 0~100 으로 맞춘다 */
export function clampStaminaState(state) {
  if (!state || !state.stats) return state;
  state.stats.stamina = Math.max(0, Math.min(100, Math.round(Number(state.stats.stamina) || 0)));
  if (typeof state.maxStamina === 'number' && state.maxStamina > 100) state.maxStamina = 100;
  return state;
}

export function growthStage(week) {
  if (week <= 4) return { id: 'baby', label: '아기', scale: 0.72 };
  if (week <= 16) return { id: 'kitten', label: '꼬마냥', scale: 0.84 };
  if (week <= 34) return { id: 'juvenile', label: '청소년냥', scale: 0.94 };
  return { id: 'adult', label: '어른냥', scale: 1 };
}
