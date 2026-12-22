// 〈길냥이 메이커〉 v3.2 — 심쿵 아기 시절(1~4주차) + 5주차 본격 프메 육성 해금
// (알밤2호(@albam2ho9) 님 비서 모듈 baby_prologue_loop.js 원문을 v2_rebuild 실제 스탯 키·500 스케일·상태 구조에 맞춰 적용)
//
//  · 1~4주차: 무수치 심쿵 아기 모드 (버튼 4개, 1주 3회 돌봄, 2주차 첫 개안 마일스톤, 1주차 eyesClosed)
//  · 1~4주 돌봄 성향(feed/touch/sleep) → 5주차 초기 스탯(obedience, wild, curiosity, bond, stamina, mood) & 기질 결정
//    - v2_rebuild 실제 스탯 키 매핑: obed→obedience · curious→curiosity · mood→state.mood · stamina→state.stats.stamina
//    - 성장 4종(순응·야생·호기심·유대감)은 500 스케일, 체력·기분은 0~100
//  · 5주차~: 스탯 HUD 및 '📅 이번 주 스케줄' 해금, 메인 중복 '🎮 미니게임' 버튼 제거(연습용은 ☰ 메뉴 내부로 이동)

// v3.3 — 1~4주 같은 돌봄 번복 제한(주당 최대 2회) · 아지트 톡톡 반응 무제한은 v33_life_stat_balance 가 단일 원본
import {
  BABY_SAME_ACTION_MAX_PER_WEEK,
  ensureBabyCareLimitState,
  canPerformBabyCareAction,
  recordBabyCareAction,
  resetBabyWeeklyCareLimits,
} from './v33_life_stat_balance.js';

export const BABY_PROLOGUE_END_WEEK = 4;
export const BABY_ACTIONS_PER_WEEK = 3;
export { BABY_SAME_ACTION_MAX_PER_WEEK, canPerformBabyCareAction };

// v3.2.1 — 1~4주차 아기 돌봄 버튼은 실제 아기 미니게임으로 연결된다 (2주차 첫 개안 후 🐾 형제들이랑 놀기 해금)
export const BABY_MAIN_ACTIONS = [
  { id: 'feed', icon: '🤱', label: '어미젖 꾹꾹이', subLabel: '어미 품 꾹꾹' },
  { id: 'touch', icon: '✋', label: '쭙쭙이·쓰다듬기', subLabel: '골골송 쓰다듬기' },
  { id: 'sleep', icon: '👅', label: '어미 그루밍 재우기', subLabel: '그루밍 낮잠' },
  { id: 'sibling_play', icon: '🐾', label: '형제들이랑 놀기', subLabel: '뒹굴뒹굴', unlockWeek: 2 },
  { id: 'album', icon: '📸', label: '추억 앨범', subLabel: '성장 기록' },
];

/** 주차별 아기 메인 행동(1주차에는 형제들이랑 놀기 비노출) */
export function getBabyMainActions(week = 1) {
  const w = Number(week ?? 1);
  return BABY_MAIN_ACTIONS.filter((a) => !a.unlockWeek || w >= a.unlockWeek);
}

export const TEMPERAMENTS = {
  affectionate: {
    id: 'affectionate',
    label: '애교쟁이',
    dominantCare: 'touch',
    highlight: '손가락 쭙쭙이와 쓰다듬기를 제일 많이 해줬어요',
    description: '손길을 많이 받고 자라 순응과 유대가 높은 포근한 성격',
  },
  sturdy: {
    id: 'sturdy',
    label: '씩씩이',
    dominantCare: 'feed',
    highlight: '어미젖을 제일 많이 꾹꾹 먹고 자랐어요',
    description: '어미젖을 든든히 먹고 자라 체력과 야생 본능이 튼튼한 성격',
  },
  clever: {
    id: 'clever',
    label: '총명이',
    dominantCare: 'sleep',
    highlight: '어미 그루밍으로 포근하게 잠들었어요',
    description: '푹 자고 꿈을 많이 꿔 호기심과 기분이 안정적인 성격',
  },
};

/** 1~4주차 여부 판별 */
export function isBabyPrologueWeek(week = 1) {
  return Number(week ?? 1) <= BABY_PROLOGUE_END_WEEK;
}

/** 1주차 눈 감은 아기 여부 (첫 개안 전 1주차에만) */
export function isBabyEyesClosed(state = {}) {
  const w = Number(state?.week ?? 1);
  return isBabyPrologueWeek(w) && w === 1 && !state.firstEyeOpenDone;
}

/**
 * 초기 상태 보장 (1주차는 눈 감은 갓난 아기 상태)
 *  · babyCareCounts = { feed, touch, sleep } — 1~4주 내내 누적
 *  · 옛 v3.1 세이브(5주차 이후)는 이미 아기 시절을 지난 것으로 간주해 졸업 플래그를 채운다
 */
export function ensureBabyPrologueState(state) {
  if (!state) return state;
  if (!state.week) state.week = 1;
  if (!state.babyCareCounts || typeof state.babyCareCounts !== 'object') {
    state.babyCareCounts = { feed: 0, touch: 0, sleep: 0 };
  } else {
    state.babyCareCounts.feed = Number(state.babyCareCounts.feed ?? 0);
    state.babyCareCounts.touch = Number(state.babyCareCounts.touch ?? 0);
    state.babyCareCounts.sleep = Number(state.babyCareCounts.sleep ?? 0);
  }
  if (typeof state.babyActionsThisWeek !== 'number') state.babyActionsThisWeek = 0;
  // v3.3 — 같은 돌봄 주당 최대 2회 카운터 보장(옛 세이브 호환)
  ensureBabyCareLimitState(state);
  if (Array.isArray(state.milestones) === false) state.milestones = [];
  if (!state.storyFlags || typeof state.storyFlags !== 'object') state.storyFlags = {};
  state.siblingPlayCount = Number(state.siblingPlayCount ?? 0);
  if (!state.babySeedStats || typeof state.babySeedStats !== 'object') {
    state.babySeedStats = { stamina: 0, bond: 0, obedience: 0, curiosity: 0, wild: 0 };
  }

  // 옛 v3.1 세이브(5주차 이후) 호환 — 이미 아기 시절을 지난 회차
  if (Number(state.week) > BABY_PROLOGUE_END_WEEK) {
    if (state.babyGraduated == null) state.babyGraduated = true;
    if (state.firstEyeOpenDone == null) state.firstEyeOpenDone = true;
    state.eyesClosed = false;
    return state;
  }

  // 1주차: 눈도 못 뜬 갓난 아기
  state.eyesClosed = Number(state.week) <= 1 && !state.firstEyeOpenDone;
  return state;
}

/** 주차별 UI 노출 정책 (1~4주차 무수치 vs 5주차~ 프메 육성 통일) */
export function getVisibleUiConfig(week = 1) {
  const babyMode = isBabyPrologueWeek(week);
  if (babyMode) {
    return {
      mode: 'baby_prologue',
      showStatNumbers: false,
      showDifficultyBadge: false,
      showRewardMultiplier: false,
      showComplexMenus: false,
      showOutdoorActivities: false, // 사냥/영역다툼/동네 인사 비노출
      showScheduleButton: false,
      showDuplicateMinigameButton: false,
      mainButtons: getBabyMainActions(week),
      hamburgerDrawerItems: [],
    };
  }
  return {
    mode: 'pm_raising',
    showStatNumbers: true,
    showDifficultyBadge: true,
    showRewardMultiplier: true,
    showComplexMenus: true,
    showOutdoorActivities: true,
    showScheduleButton: true, // '📅 이번 주 스케줄' 1개로 통일
    showDuplicateMinigameButton: false, // 메인 아지트 중복 '🎮 미니게임' 버튼 제거
    mainButtons: [
      { id: 'schedule', icon: '📅', label: '이번 주 스케줄' },
      { id: 'care', icon: '🥣', label: '돌봄' },
      { id: 'album', icon: '📸', label: '추억 앨범' },
      { id: 'menu', icon: '☰', label: '메뉴' },
    ],
    hamburgerDrawerItems: ['practice_minigames', 'customize', 'props', 'settings', 'diary', 'album'],
  };
}

const round2 = (n) => Math.round(Number(n) * 100) / 100;

/**
 * 1~4주차 돌봄 행동 실행 (feed | touch | sleep | sibling_play)
 * - v3.2.1: opts.careWeight (성적 가중치 1.5/1.0/0.7) 만큼 babyCareCounts 누적
 *   · opts.countsApplied=true 면 engine 이 baby_minigames_v32.applyBabyMinigameOutcome 으로 이미 누적한 상태
 *   · sibling_play 는 touch 70% + sleep 30% 분산 누적(단, countsApplied 가 아니면 여기서 동일하게 분산)
 * - 3회 행동 시 자동 주간 마감 & 다음 주 전환
 * - 2주차 진입 시 첫 개안 마일스톤 이벤트 반환
 */
export function performBabyCareAction(state, actionType, opts = {}) {
  ensureBabyPrologueState(state);
  const week = Number(state.week ?? 1);

  if (!isBabyPrologueWeek(week)) return { ok: false, reason: 'not_baby_prologue' };
  const isSibling = actionType === 'sibling_play' || actionType === 'sibling' || actionType === 'play_siblings';
  const careType = isSibling ? 'sibling_play' : actionType;
  if (!['feed', 'touch', 'sleep', 'sibling_play'].includes(careType)) return { ok: false, reason: 'invalid_baby_action' };
  if (isSibling && week < 2) return { ok: false, reason: 'sibling_locked' };

  const rawWeight = Number(opts.careWeight ?? 1);
  const careWeight = Number.isFinite(rawWeight) && rawWeight > 0 ? rawWeight : 1;

  // v3.3 P0-2 — 같은 돌봄은 한 주에 최대 2번까지만 유효 (다른 돌봄을 골라야 주간 3회를 채울 수 있다)
  const limitCheck = canPerformBabyCareAction(state, careType);
  if (!limitCheck.allowed) {
    return {
      ok: false,
      reason: 'BABY_SAME_CARE_LIMIT',
      locked: true,
      message: limitCheck.reason,
      actionType: careType,
      careCounts: { ...state.babyCareCounts },
      weeklyCounts: { ...state.babyWeeklyActionCounts },
      remainingTotal: limitCheck.remainingTotal,
      remainingSame: limitCheck.remainingSame,
    };
  }

  if (!opts.countsApplied) {
    if (isSibling) {
      state.babyCareCounts.touch = round2((state.babyCareCounts.touch ?? 0) + careWeight * 0.7);
      state.babyCareCounts.sleep = round2((state.babyCareCounts.sleep ?? 0) + careWeight * 0.3);
      state.siblingPlayCount = Number(state.siblingPlayCount ?? 0) + 1;
    } else {
      state.babyCareCounts[careType] = round2((state.babyCareCounts[careType] ?? 0) + careWeight);
    }
  }
  // v3.3 — 주간 같은 돌봄 카운트/총 횟수 갱신 (babyActionsThisWeek 와 동기화)
  recordBabyCareAction(state, careType, careWeight, { countsApplied: true });
  state.babyActionsThisWeek = state.babyWeeklyActionTotal;

  // 내부 기질 시드(수치 비노출 · 성장 계산은 비율이 단일 원본)
  const seed = isSibling
    ? { bond: 2, curiosity: 2, wild: 2 }
    : { feed: { stamina: 2, bond: 2, wild: 1 }, touch: { bond: 3, obedience: 2 }, sleep: { stamina: 3, curiosity: 2 } }[careType];
  for (const [k, v] of Object.entries(seed || {})) {
    state.babySeedStats[k] = round2((state.babySeedStats[k] ?? 0) + v * careWeight);
  }

  const reactionPool = {
    feed: state.eyesClosed
      ? '눈을 꼭 감은 채 어미 품을 더듬어 찾아 꾹꾹 젖을 먹습니다.'
      : '어미 품에 파고들어 앞발을 번갈아 꾹꾹이며 젖을 먹습니다.',
    touch: state.eyesClosed
      ? '따뜻한 손길에 꼬물거리며 손가락 끝을 살짝 쭙쭙 빱니다.'
      : '손바닥에 볼을 부비며 작은 골골송을 부릅니다.',
    sleep: state.eyesClosed
      ? '어미의 혀길에 새근새근 깊게 잠들었습니다.'
      : '어미가 살살 핥아주자 스르르 눈이 감겨 낮잠에 빠졌습니다.',
    sibling_play:
      '형제 아기 고양이들과 상자 앞에서 꼬물꼬물 뒹굴며 신나게 놀았습니다.',
  };

  const result = {
    ok: true,
    actionType: careType,
    careWeight,
    grade: opts.grade || null,
    reactionText: reactionPool[careType],
    eyesClosed: !!state.eyesClosed,
    careCounts: { ...state.babyCareCounts },
    actionsDone: state.babyActionsThisWeek,
    actionsRemaining: Math.max(0, BABY_ACTIONS_PER_WEEK - state.babyActionsThisWeek),
    weekAdvanced: false,
    nextWeek: null,
    milestoneEvent: null,
    graduatedToPm: null,
  };

  if (state.babyActionsThisWeek >= BABY_ACTIONS_PER_WEEK) {
    const advanceInfo = advanceBabyWeek(state);
    result.weekAdvanced = true;
    result.nextWeek = advanceInfo.nextWeek;
    result.milestoneEvent = advanceInfo.milestoneEvent;
    result.graduatedToPm = advanceInfo.graduatedToPm;
  }

  return result;
}

/**
 * 주간 전환 처리 (1→2주 첫 개안, 4→5주 프메 육성 전환)
 */
export function advanceBabyWeek(state) {
  ensureBabyPrologueState(state);
  const prevWeek = Number(state.week ?? 1);
  const nextWeek = prevWeek + 1;

  state.week = nextWeek;
  state.babyActionsThisWeek = 0;
  // v3.3 — 다음 주차 진입 시 같은 돌봄 주간 카운터 초기화
  resetBabyWeeklyCareLimits(state);

  let milestoneEvent = null;
  let graduatedToPm = null;

  // 2주차 진입: 첫 개안 마일스톤 이벤트 + 전용 앨범 플래그
  if (nextWeek === 2 && !state.firstEyeOpenDone) {
    state.eyesClosed = false;
    state.firstEyeOpenDone = true;
    state.storyFlags.babyFirstEyeOpen = true;
    milestoneEvent = {
      id: 'first_eye_open',
      week: 2,
      title: '세상과의 첫 눈맞춤',
      description: '꼬물거리던 아기 고양이가 처음으로 두 눈을 반짝 뜨고 당신을 바라봅니다!',
    };
    state.milestones.push(milestoneEvent);
  } else if (nextWeek <= BABY_PROLOGUE_END_WEEK) {
    state.eyesClosed = false;
  }

  // 5주차 진입: 본격 프메 육성 모드 해금 & 초기 스탯/기질 부여
  if (nextWeek === 5 && !state.babyGraduated) {
    graduatedToPm = graduateBabyToJuvenile(state);
  }

  return {
    prevWeek,
    nextWeek,
    eyesClosed: !!state.eyesClosed,
    milestoneEvent,
    graduatedToPm,
  };
}

/**
 * v2_rebuild 스케일 첫 육성 스탯 계산
 *  · 성장 4종(obedience·wild·curiosity·bond)은 500 상한 스케일(66~190대), stamina·mood 는 0~100
 *  · touch 우세 → 순응·유대 / feed 우세 → 야생·체력 / sleep 우세 → 호기심·기분
 */
export function computeBabyInitialStats(counts = {}) {
  const feed = Math.max(0, Number(counts.feed ?? 0));
  const touch = Math.max(0, Number(counts.touch ?? 0));
  const sleep = Math.max(0, Number(counts.sleep ?? 0));
  const total = Math.max(1, feed + touch + sleep);
  const feedRatio = feed / total;
  const touchRatio = touch / total;
  const sleepRatio = sleep / total;

  return {
    ratios: {
      feed: Number(feedRatio.toFixed(2)),
      touch: Number(touchRatio.toFixed(2)),
      sleep: Number(sleepRatio.toFixed(2)),
    },
    initialStats: {
      obedience: Math.round(66 + touchRatio * 124 + sleepRatio * 22 + feedRatio * 12),
      wild: Math.round(58 + feedRatio * 142 + sleepRatio * 16 + touchRatio * 4),
      curiosity: Math.round(70 + sleepRatio * 128 + touchRatio * 20 + feedRatio * 10),
      bond: Math.round(62 + touchRatio * 144 + feedRatio * 18 + sleepRatio * 8),
      stamina: Math.max(0, Math.min(100, Math.round(70 + feedRatio * 27 + sleepRatio * 8 + touchRatio * 2))),
      mood: Math.max(0, Math.min(100, Math.round(68 + sleepRatio * 27 + touchRatio * 11 + feedRatio * 3))),
    },
  };
}

/** 돌봄 횟수 → 기질·대표 돌봄 판정 (동률 시 touch → feed → sleep 순) */
export function resolveBabyTemperament(counts = {}) {
  const feed = Math.max(0, Number(counts.feed ?? 0));
  const touch = Math.max(0, Number(counts.touch ?? 0));
  const sleep = Math.max(0, Number(counts.sleep ?? 0));
  if (touch >= feed && touch >= sleep) return { temperament: TEMPERAMENTS.affectionate, topCareKey: 'touch' };
  if (feed >= sleep) return { temperament: TEMPERAMENTS.sturdy, topCareKey: 'feed' };
  return { temperament: TEMPERAMENTS.clever, topCareKey: 'sleep' };
}

/**
 * 1~4주 돌봄 성향 누적 비율 → 5주차 초기 스탯 & 기질 결정
 */
export function graduateBabyToJuvenile(state) {
  ensureBabyPrologueState(state);

  const { feed, touch, sleep } = state.babyCareCounts;
  const { ratios, initialStats } = computeBabyInitialStats(state.babyCareCounts);
  const { temperament, topCareKey } = resolveBabyTemperament(state.babyCareCounts);

  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  // v2_rebuild 실제 스탯 키에 부여 — 성장 4종(500 스케일) + 체력(0~100) + 기분(state.mood, 0~100)
  state.stats.obedience = Math.max(0, Math.min(500, initialStats.obedience));
  state.stats.wild = Math.max(0, Math.min(500, initialStats.wild));
  state.stats.curiosity = Math.max(0, Math.min(500, initialStats.curiosity));
  state.stats.bond = Math.max(0, Math.min(500, initialStats.bond));
  state.stats.stamina = Math.max(0, Math.min(100, initialStats.stamina));
  state.mood = Math.max(0, Math.min(100, initialStats.mood));

  state.temperament = temperament.id;
  state.temperamentLabel = temperament.label;
  state.eyesClosed = false;
  state.babyGraduated = true;
  state.pmModeUnlocked = true;
  state.babyGraduation = {
    week: Number(state.week ?? 5),
    careCounts: { feed, touch, sleep },
    ratios,
    topCareKey,
    highlightText: temperament.highlight,
    temperament: { ...temperament },
    initialStats: { ...initialStats },
  };
  state.milestones.push({
    id: 'graduate_to_pm_raising',
    week: Number(state.week ?? 5),
    title: `꼬마 고양이 성장 (${temperament.label})`,
    description: `${temperament.description}. 이제부터 '📅 이번 주 스케줄'로 본격 육성을 시작합니다!`,
  });

  return { ...state.babyGraduation };
}

/**
 * 아지트 메인 컨트롤 렌더러 (1~4주차 4버튼 vs 5주차~ '📅 이번 주 스케줄' 단일화)
 *  · v2_rebuild home.js 는 자체 DOM(el)으로 그리지만, 같은 규격의 외부 호출용 렌더러도 유지한다.
 */
export function renderMainActionBar(container, { state, onBabyAction, onOpenAlbum, onOpenSchedule, onOpenMenu } = {}) {
  if (!container || typeof document === 'undefined') return null;
  ensureBabyPrologueState(state);

  const ui = getVisibleUiConfig(state.week);
  container.innerHTML = '';

  const bar = document.createElement('div');
  bar.className = `sc-main-action-bar ${ui.mode}`;

  if (ui.mode === 'baby_prologue') {
    const remain = Math.max(0, BABY_ACTIONS_PER_WEEK - state.babyActionsThisWeek);
    bar.innerHTML = `
      <div class="sc-baby-week-hint">아기 시절 ${state.week}주차 · 이번 주 돌봄 ${remain}회 남음${state.eyesClosed ? ' (눈 감은 아기)' : ''}</div>
      <div class="sc-baby-buttons">
        ${getBabyMainActions(state.week).map((btn) => `<button type="button" data-baby-action="${btn.id}">${btn.icon} ${btn.label}</button>`).join('')}
      </div>
    `;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-baby-action]');
      if (!btn) return;
      const id = btn.dataset.babyAction;
      if (id === 'album') onOpenAlbum?.();
      else onBabyAction?.(id);
    });
  } else {
    bar.innerHTML = `
      <div class="sc-pm-buttons">
        <button type="button" data-pm-action="schedule">📅 이번 주 스케줄</button>
        <button type="button" data-pm-action="care">🥣 돌봄</button>
        <button type="button" data-pm-action="album">📸 추억 앨범</button>
        <button type="button" data-pm-action="menu">☰ 메뉴</button>
      </div>
    `;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-pm-action]');
      if (!btn) return;
      const id = btn.dataset.pmAction;
      if (id === 'schedule') onOpenSchedule?.();
      else if (id === 'album') onOpenAlbum?.();
      else if (id === 'menu') onOpenMenu?.(ui.hamburgerDrawerItems);
    });
  }

  container.appendChild(bar);
  return bar;
}

export default {
  BABY_PROLOGUE_END_WEEK,
  BABY_ACTIONS_PER_WEEK,
  BABY_MAIN_ACTIONS,
  getBabyMainActions,
  TEMPERAMENTS,
  isBabyPrologueWeek,
  isBabyEyesClosed,
  ensureBabyPrologueState,
  getVisibleUiConfig,
  performBabyCareAction,
  advanceBabyWeek,
  computeBabyInitialStats,
  resolveBabyTemperament,
  graduateBabyToJuvenile,
  renderMainActionBar,
};
