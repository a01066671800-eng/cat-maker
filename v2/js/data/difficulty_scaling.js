// difficulty_scaling.js — 난이도 1~4·보상 배수·v2 미니게임 16종 4주 간격 해금 테이블
// difficulty_scaling.js
// 주차/성장 단계별 difficulty(1~4), 보상 배수(1.0x~2.0x), 4주 간격 14종 미니게임 해금 테이블

export const DIFFICULTY_TIERS = {
  1: {
    difficulty: 1,
    stage: 'kitten',
    label: '아기 길냥이 (입문)',
    weekRange: [1, 11],
    rewardMultiplier: 1.0,
    speedMultiplier: 1.0,
    trapMultiplier: 0.8,
  },
  2: {
    difficulty: 2,
    stage: 'adolescent',
    label: '개구쟁이 냥이 (숙련)',
    weekRange: [12, 23],
    rewardMultiplier: 1.25,
    speedMultiplier: 1.2,
    trapMultiplier: 1.0,
  },
  3: {
    difficulty: 3,
    stage: 'adult',
    label: '날렵한 성묘 (고급)',
    weekRange: [24, 35],
    rewardMultiplier: 1.5,
    speedMultiplier: 1.45,
    trapMultiplier: 1.25,
  },
  4: {
    difficulty: 4,
    stage: 'elder',
    label: '골목의 달인 (극한)',
    weekRange: [36, 52],
    rewardMultiplier: 1.75,
    speedMultiplier: 1.75,
    trapMultiplier: 1.5,
  },
};

/** v3.0 — 성장 단계 구간(아기 1~16주 · 청소년 17~34주 · 성체 35~52주)과 12주마다 오르는 난이도·보상 배율 */
//   1주 난이도 1(1.0x) → 12주 2(1.25x) → 24주 3(1.5x) → 36주 4(1.75x)
export const DIFFICULTY_STEPS = [
  { week: 1, difficulty: 1, rewardMultiplier: 1.0 },
  { week: 12, difficulty: 2, rewardMultiplier: 1.25 },
  { week: 24, difficulty: 3, rewardMultiplier: 1.5 },
  { week: 36, difficulty: 4, rewardMultiplier: 1.75 },
];

// v2 미니게임 17종 — 4주 간격 순차 해금 (대선님 실플레이 피드백 1 + 9차 17번째 영역 다툼)
//   1주(3종) → 5주(+3종: 휴식·빗질·실전 야생 사냥) → 9주(+3종: 담벼락·별 모으기·영역 다툼) → 13주(+2종)
//   → 17주(+2종) → 21주(+1종) → 25주(+1종) → 29주(+1종) → 33주(+1종) = 17종
export const MINIGAME_UNLOCK_SCHEDULE = [
  { slot: 1, unlockWeek: 1, id: 'pet', title: '쓰다듬기 교감', emoji: '🖐️', category: '교감' },
  { slot: 2, unlockWeek: 1, id: 'feed', title: '밥 먹이기', emoji: '🍚', category: '돌봄' },
  { slot: 3, unlockWeek: 1, id: 'hunt', title: '사냥 연습', emoji: '🐾', category: '순발력' },
  { slot: 4, unlockWeek: 5, id: 'rest', title: '낮잠 재우기', emoji: '😴', category: '호흡' },
  { slot: 5, unlockWeek: 5, id: 'groom', title: '빗질 손질', emoji: '🪮', category: '리듬' },
  { slot: 6, unlockWeek: 5, id: 'real_hunt', title: '실전 야생 사냥', emoji: '🌿', category: '사냥' },
  { slot: 7, unlockWeek: 9, id: 'wall', title: '담벼락 오르기', emoji: '🧱', category: '점프' },
  { slot: 8, unlockWeek: 9, id: 'star_walk', title: '밤 산책 별 모으기', emoji: '🌙', category: '순발력' },
  { slot: 9, unlockWeek: 13, id: 'mouse_combo', title: '쥐잡기 콤보', emoji: '🐭', category: '연속터치' },
  { slot: 10, unlockWeek: 13, id: 'fishing', title: '방파제 낚시', emoji: '🎣', category: '타이밍' },
  { slot: 11, unlockWeek: 17, id: 'memory_snack', title: '간식 순서 기억', emoji: '🍡', category: '기억력' },
  { slot: 12, unlockWeek: 17, id: 'yarn_roll', title: '털실 점프 러너', emoji: '🧶', category: '러너' },
  { slot: 13, unlockWeek: 21, id: 'sunbeam_spot', title: '햇살 명당 차지하기', emoji: '☀️', category: '버티기' },
  { slot: 14, unlockWeek: 25, id: 'firefly_catch', title: '반딧불이 리듬 터치', emoji: '✨', category: '리듬' },
  { slot: 15, unlockWeek: 29, id: 'roof_balance', title: '기와지붕 바람 균형', emoji: '🏮', category: '밸런스' },
  { slot: 16, unlockWeek: 33, id: 'butt_pat', title: '궁디팡팡', emoji: '🍑', category: '리듬' },
  // 9차 17번째 — 야생 루트 '영역 다툼 & 사료 자리 차지하기' (9주차 해금)
  { slot: 17, unlockWeek: 9, id: 'territory_fight', title: '영역 다툼 · 사료 자리', emoji: '⚔️', category: '야생' },
  // v4.7 18번째 — 5번째 정식 통합 미니게임 '생선가게 몰래 서리' (5주차 해금 · 사냥 칸 직접 하기/연습 목록)
  { slot: 18, unlockWeek: 5, id: 'fish_heist', title: '생선가게 몰래 서리', emoji: '🐟', category: '잠입' },
  // v4.10 19·20번째 — '냥냥팡'(훈련/그루밍 칸 매치3) · '냥냥짝'(동네 인사 칸 패 잇기) (5주차 해금 · 손맛 놀이 목록 맨 위 1탭 연습)
  { slot: 19, unlockWeek: 5, id: 'nyangnyang_pang', title: '냥냥팡', emoji: '💥', category: '매치3' },
  { slot: 20, unlockWeek: 5, id: 'nyangnyang_jjak', title: '냥냥짝', emoji: '🧩', category: '패 잇기' },
];

const STAGE_TO_DIFFICULTY = {
  baby: 1,
  kitten: 1,
  juvenile: 2,
  adult: 3,
  master: 4,
};

/**
 * 주차(1~52) 또는 성장 단계 문자열로 난이도(1~4)를 계산합니다.
 * @param {number} [week=1]
 * @param {string} [stage] - 'kitten' | 'juvenile' | 'adult' | 'master'
 * @returns {1|2|3|4}
 */
export function getDifficultyByWeek(week = 1, stage) {
  const w = Math.max(1, Math.min(52, Number(week) || 1));
  let byWeek = 1;
  if (w >= 36) byWeek = 4;
  else if (w >= 24) byWeek = 3;
  else if (w >= 12) byWeek = 2;

  if (stage && STAGE_TO_DIFFICULTY[stage]) {
    return Math.max(byWeek, STAGE_TO_DIFFICULTY[stage]);
  }
  return byWeek;
}

export function getDifficultyProfile(week = 1, stage) {
  const diff = getDifficultyByWeek(week, stage);
  return DIFFICULTY_TIERS[diff] || DIFFICULTY_TIERS[1];
}

/**
 * 난이도(1~4)에 따라 기본 보상 엽전/스탯에 배수(1.0x -> 1.3x -> 1.6x -> 2.0x)를 적용합니다.
 */
export function scaleReward(baseReward = {}, difficulty = 1) {
  const tier = DIFFICULTY_TIERS[difficulty] || DIFFICULTY_TIERS[1];
  const mult = tier.rewardMultiplier;

  const scaledStats = {};
  if (baseReward.stats && typeof baseReward.stats === 'object') {
    for (const [k, v] of Object.entries(baseReward.stats)) {
      scaledStats[k] = Math.round((Number(v) || 0) * mult);
    }
  }

  return {
    coins: Math.round((Number(baseReward.coins) || 0) * mult),
    stats: scaledStats,
    multiplier: mult,
    difficulty: tier.difficulty,
  };
}

export function getUnlockedMinigames(week = 1) {
  const w = Math.max(1, Number(week) || 1);
  return MINIGAME_UNLOCK_SCHEDULE.filter((item) => w >= item.unlockWeek);
}

export function isMinigameUnlocked(minigameId, week = 1) {
  const w = Math.max(1, Number(week) || 1);
  const found = MINIGAME_UNLOCK_SCHEDULE.find((item) => item.id === minigameId);
  return found ? w >= found.unlockWeek : false;
}

export function getNextUnlockInfo(week = 1) {
  const w = Math.max(1, Number(week) || 1);
  return MINIGAME_UNLOCK_SCHEDULE.find((item) => item.unlockWeek > w) || null;
}

/** 미니게임 id → 해금 주차 (스케줄에 없으면 999) */
export function getUnlockWeekFor(minigameId) {
  const found = MINIGAME_UNLOCK_SCHEDULE.find((item) => item.id === minigameId);
  return found ? found.unlockWeek : 999;
}

/** 주차별 해금 미니게임 수 요약 — QA·UI 안내용 */
export function getUnlockMilestones() {
  const weeks = Array.from(new Set(MINIGAME_UNLOCK_SCHEDULE.map((s) => s.unlockWeek))).sort((a, b) => a - b);
  return weeks.map((w) => ({
    week: w,
    added: MINIGAME_UNLOCK_SCHEDULE.filter((s) => s.unlockWeek === w).map((s) => s.id),
    total: MINIGAME_UNLOCK_SCHEDULE.filter((s) => s.unlockWeek <= w).length,
  }));
}

export default {
  DIFFICULTY_TIERS,
  MINIGAME_UNLOCK_SCHEDULE,
  getDifficultyByWeek,
  getDifficultyProfile,
  scaleReward,
  getUnlockedMinigames,
  isMinigameUnlocked,
  getNextUnlockInfo,
  getUnlockWeekFor,
  getUnlockMilestones,
};
