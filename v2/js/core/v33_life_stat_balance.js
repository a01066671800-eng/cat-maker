/**
 * 〈길냥이 메이커〉 v3.3 — 생활 수치 밸런스 · 아기 돌봄 제한 · 아기 미니게임 건너뛰기
 * - P0-1: 5주차 이후 배부름/청결/건강/체력 100 포화 해소 & 52주 시뮬레이션
 * - P0-2: 1~4주차 같은 돌봄 주당 최대 2회 제한 (아지트 쓰다듬기 대사 반응은 무제한 유지)
 * - P1-3: 1~4주차 아기 미니게임 모달 '⚡ 건너뛰기' 버튼 연동 (0.5x 가중치 + 무수치 감성 한 줄)
 *
 * v2_rebuild 통합판: 원문 모듈(알밤2호(@albam2ho9) 님 비서)
 *   · v2 상태의 실제 생활 수치(needs.full / needs.clean / needs.health / stats.stamina)와
 *     v2 스케줄 키(hunt_forage / patrol_clash / train_groom / social_parttime / rest_walk)를 그대로 읽고 쓴다.
 *   · 원문의 lifeStats 객체도 함께 미러링해 모듈 단독 시뮬레이션(simulate52WeeksLifeBalance)은 원문 그대로 동작한다.
 */

// ============================================================================
// P0-1. 5주차 이후 생활 수치(fullness / cleanliness / health / stamina) 밸런스
// ============================================================================
// v3.6 — 방지 루트 판정 기준(6주차 이후 · 연속/누적 방지 주) 단일 소스
import { evaluateNeglectRouteV36 } from './v36_balance_and_cleanup.js';

export const LIFE_STAT_MIN = 0;
export const LIFE_STAT_MAX = 100;

/* ---- v4.2.1 — 방치 누적 단일 기준 (주간 결산·메인·엔딩 판정이 모두 이 값 하나를 읽는다) ----
 *  · '방치 주' = 그 주에 스케줄(3칸)도, 돌봄(🥣)도 하지 않고 그냥 넘긴 '무행동 주'
 *  · 스케줄을 실행한 주는 생활 수치가 낮아도 '결핍 주'로만 세고 방치로 누적하지 않는다
 *  · '잘 돌본 주'(스케줄 3칸 실행 + 주말 기준 배부름·청결 30 이상, 체력 25 이상) 1주마다 방치 -1주 회복 */
export const NEGLECT_CUMULATIVE_LIMIT = 10; // v3.6 evaluateNeglectRouteV36 의 cumulativeNeglectWeeks 와 같은 값
export const NEGLECT_WARN_RATIO_CAUTION = 0.5;
export const NEGLECT_WARN_RATIO_DANGER = 0.8;
export const NEGLECT_RECOVERY_PER_GOOD_WEEK = 1;
export const NEGLECT_RECOVERY_RULE_TEXT = '잘 돌본 주(스케줄 3칸 실행 + 배부름·청결 30 이상 · 체력 25 이상) 1주마다 방치 -1주';
export const DEFICIT_LIFE_THRESHOLDS = Object.freeze({ fullness: 30, cleanliness: 30, stamina: 25 });

/** 방치 현재치·위험 구간·회복법 요약 (단일 출처) */
export function neglectStatus(state = {}) {
  const weeks = Math.max(0, Number(state?.neglectWeeks) || 0);
  const limit = NEGLECT_CUMULATIVE_LIMIT;
  const ratio = limit > 0 ? weeks / limit : 0;
  const pct = Math.min(100, Math.round(ratio * 100));
  let level = 'safe';
  if (weeks >= limit) level = 'critical';
  else if (ratio >= NEGLECT_WARN_RATIO_DANGER) level = 'danger';
  else if (ratio >= NEGLECT_WARN_RATIO_CAUTION) level = 'caution';
  const labels = { safe: '안전', caution: '주의 구간 (50%↑)', danger: '위험 구간 (80%↑)', critical: '임계 도달' };
  const remaining = Math.max(0, limit - weeks);
  return {
    weeks,
    limit,
    pct,
    level,
    label: labels[level],
    warn50: ratio >= NEGLECT_WARN_RATIO_CAUTION,
    warn80: ratio >= NEGLECT_WARN_RATIO_DANGER,
    remaining,
    needGoodWeeks: weeks, // 잘 돌본 주 1주당 -1주 → 0주까지 필요한 주 수
    deficitWeeks: Math.max(0, Number(state?.deficitWeeks) || 0),
    consecutive: Math.max(0, Number(state?.consecutiveNeglectWeeks) || 0),
    lastKind: state?.lastLifeWeekKind || null,
    recoveryRule: NEGLECT_RECOVERY_RULE_TEXT,
    definition: '방치 주 = 스케줄(3칸)도 돌봄(🥣)도 하지 않고 넘긴 무행동 주 (스케줄을 실행한 주는 결핍 주로만 셈)',
  };
}

export function formatNeglectCounter(state = {}) {
  const st = neglectStatus(state);
  return `방치 ${st.weeks} / ${st.limit}주 (${st.pct}%)`;
}

export const WEEKLY_BASE_DRAIN = Object.freeze({
  fullness: -11,
  cleanliness: -9,
  stamina: -5,
});

/** v4.1.1 — 아지트에서 자는 동안의 주간 체력 회복 (휴식 칸이 없어도 체력이 무너지지 않게) */
export const WEEKLY_HOME_SLEEP_STAMINA = 15;

// v4.1.1 — 휴식 칸 없이 3칸을 채워도 체력이 급락하지 않도록 비(非)휴식 활동 체력 소모 완화 (7/6 → 4/3)
export const ACTIVITY_LIFE_DELTAS = Object.freeze({
  hunt: Object.freeze({ fullness: -5, cleanliness: -6, stamina: -4 }),
  fish_heist: Object.freeze({ fullness: -4, cleanliness: -5, stamina: -4 }), // v4.8.1 — 생선가게 서리 독립 활동
  patrol: Object.freeze({ fullness: -4, cleanliness: -5, stamina: -3 }),
  train: Object.freeze({ fullness: -5, cleanliness: -4, stamina: -4 }),
  part_time: Object.freeze({ fullness: -4, cleanliness: -5, stamina: -3 }),
  rest: Object.freeze({ fullness: -2, cleanliness: 0, stamina: 24, health: 5 }),
  walk: Object.freeze({ fullness: -3, cleanliness: -2, stamina: 12, health: 3 }),
  care: Object.freeze({ fullness: 28, cleanliness: 26, stamina: 14, health: 7 }),
});

/** v2_rebuild 스케줄 활동 키 → 원문 모듈 생활 델타 키 */
export const LIFE_ACTIVITY_ALIAS = Object.freeze({
  hunt_forage: 'hunt',
  fish_heist: 'fish_heist', // v4.8.1 — 생선가게 서리 독립 활동
  patrol_clash: 'patrol',
  train_groom: 'train',
  social_parttime: 'part_time',
  rest_walk: 'rest',
  hunt: 'hunt',
  patrol: 'patrol',
  train: 'train',
  part_time: 'part_time',
  rest: 'rest',
  walk: 'walk',
  care: 'care',
});

export const LIFE_SHOP_ITEMS = Object.freeze({
  dry_kibble: Object.freeze({ fullness: 22 }),
  churu_snack: Object.freeze({ fullness: 14, stamina: 10, health: 3 }),
  warm_bath_kit: Object.freeze({ cleanliness: 30, health: 4 }),
  catnip_tonic: Object.freeze({ stamina: 28, health: 8 }),
});

/** v2 상점 아이템 id → 원문 생활 회복 아이템 키 (상점 아이템으로 회복 순환할 때 쓴다) */
export const LIFE_V2_ITEM_ALIAS = Object.freeze({
  dryFood: 'dry_kibble',
  nutritious_food: 'dry_kibble',
  churu: 'churu_snack',
  handmade_churu: 'churu_snack',
  pollack_treat: 'dry_kibble',
  season_shed_care: 'warm_bath_kit',
  season_cool_pack: 'warm_bath_kit',
  season_hot_pack: 'catnip_tonic',
  item_salmon_steak: 'catnip_tonic',
  item_goat_milk: 'churu_snack',
  item_catnip_ball: 'catnip_tonic',
});

export function clampLifeStat(value) {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return LIFE_STAT_MIN;
  return Math.max(LIFE_STAT_MIN, Math.min(LIFE_STAT_MAX, Math.round(n)));
}

function hasV2Fields(state) {
  return !!(
    state &&
    state.needs &&
    typeof state.needs.full === 'number' &&
    state.needs.clean != null &&
    state.needs.health != null &&
    state.stats &&
    typeof state.stats.stamina === 'number'
  );
}

function readLifeStats(state) {
  if (hasV2Fields(state)) {
    return {
      fullness: clampLifeStat(state.needs.full),
      cleanliness: clampLifeStat(state.needs.clean),
      health: clampLifeStat(state.needs.health),
      stamina: clampLifeStat(state.stats.stamina),
    };
  }
  const src = state && state.lifeStats && typeof state.lifeStats === 'object' ? state.lifeStats : null;
  return {
    fullness: clampLifeStat(src?.fullness ?? 80),
    cleanliness: clampLifeStat(src?.cleanliness ?? 80),
    health: clampLifeStat(src?.health ?? 90),
    stamina: clampLifeStat(src?.stamina ?? 85),
  };
}

function writeLifeStats(state, life) {
  if (!state) return life;
  const next = {
    fullness: clampLifeStat(life.fullness),
    cleanliness: clampLifeStat(life.cleanliness),
    health: clampLifeStat(life.health),
    stamina: clampLifeStat(life.stamina),
  };
  if (hasV2Fields(state)) {
    state.needs.full = next.fullness;
    state.needs.clean = next.cleanliness;
    state.needs.health = next.health;
    state.stats.stamina = next.stamina;
  }
  if (!state.lifeStats || typeof state.lifeStats !== 'object') state.lifeStats = { ...next };
  else Object.assign(state.lifeStats, next);
  return next;
}

export function ensureLifeStats(state) {
  if (!state) return { fullness: 80, cleanliness: 80, health: 90, stamina: 85 };
  if (!state.lifeStats || typeof state.lifeStats !== 'object') {
    state.lifeStats = hasV2Fields(state)
      ? {
          fullness: clampLifeStat(state.needs.full),
          cleanliness: clampLifeStat(state.needs.clean),
          health: clampLifeStat(state.needs.health),
          stamina: clampLifeStat(state.stats.stamina),
        }
      : { fullness: 80, cleanliness: 80, health: 90, stamina: 85 };
  }
  const cur = readLifeStats(state);
  writeLifeStats(state, cur);
  if (typeof state.neglectWeeks !== 'number') state.neglectWeeks = 0;
  return { ...cur };
}

export function normalizeLifeSlot(slotKey) {
  const key = String(slotKey ?? '').trim();
  if (!key) return null;
  return LIFE_ACTIVITY_ALIAS[key] || (ACTIVITY_LIFE_DELTAS[key] ? key : null);
}

/** 원문 모듈의 델타 객체(수치 미리보기용) */
export function getActivityLifeDelta(slotKey) {
  const key = normalizeLifeSlot(slotKey);
  if (!key || !ACTIVITY_LIFE_DELTAS[key]) return null;
  return { ...ACTIVITY_LIFE_DELTAS[key] };
}

/**
 * 스케줄 1칸 실행 시 생활 수치(배부름·청결·건강·체력) 변화만 즉시 반영한다.
 *  · 원문 ACTIVITY_LIFE_DELTAS 의 v2 스케줄 대응 델타를 그대로 쓴다.
 *  · 반환 delta 는 실제 반영된 변화량(fullness/cleanliness/health/stamina).
 */
export function applyActivityLifeDelta(state, slotKey) {
  const life = ensureLifeStats(state);
  const key = normalizeLifeSlot(slotKey);
  const mod = key ? ACTIVITY_LIFE_DELTAS[key] : null;
  const delta = { fullness: 0, cleanliness: 0, health: 0, stamina: 0 };
  if (mod) {
    for (const k of Object.keys(delta)) {
      const v = Number(mod[k] ?? 0);
      if (!v) continue;
      const before = life[k];
      life[k] = clampLifeStat(before + v);
      delta[k] += life[k] - before;
    }
  }
  writeLifeStats(state, life);
  return { slotKey: key, delta, lifeStats: { ...life } };
}

/**
 * 주간 기본 소모 + 스케줄 활동 3칸 + 결핍 방치 시 건강 저하 / 양호 시 자연 회복
 * @param {object} state
 * @param {string[]} scheduleSlots 예: ['hunt_forage', 'patrol_clash', 'rest_walk']
 */
export function applyWeeklyLifeBalance(state, scheduleSlots = [], opts = {}) {
  const life = ensureLifeStats(state);
  const delta = { fullness: 0, cleanliness: 0, health: 0, stamina: 0 };
  // v4.2.1 — 그 주에 무언가 했는지(스케줄 실행·돌봄·외출·미니게임). false 일 때만 '진짜 방치 주'로 센다
  const acted = opts.acted !== false;
  const prevNeglect = Math.max(0, Number(state.neglectWeeks) || 0);
  let weekKind = 'good';
  let recoveredNeglect = 0;

  // 1) 주간 기본 소모
  for (const [k, v] of Object.entries(WEEKLY_BASE_DRAIN)) {
    life[k] = clampLifeStat(life[k] + v);
    delta[k] += v;
  }
  // 1-b) v4.1.1 — 아지트에서 자는 동안의 주간 체력 회복 (휴식 칸을 안 넣어도 체력이 바닥나지 않게)
  {
    const before = life.stamina;
    life.stamina = clampLifeStat(life.stamina + WEEKLY_HOME_SLEEP_STAMINA);
    delta.stamina += life.stamina - before;
  }

  // 2) 스케줄 활동 3칸 반영 (v2 스케줄 키도 원문 키로 정규화)
  for (const slotKey of (Array.isArray(scheduleSlots) ? scheduleSlots : []).slice(0, 3)) {
    const norm = normalizeLifeSlot(slotKey);
    if (!norm) continue;
    const mod = ACTIVITY_LIFE_DELTAS[norm] ?? ACTIVITY_LIFE_DELTAS.patrol;
    for (const k of ['fullness', 'cleanliness', 'health', 'stamina']) {
      const v = Number(mod[k] ?? 0);
      if (v !== 0) {
        life[k] = clampLifeStat(life[k] + v);
        delta[k] += v;
      }
    }
  }

  // 3) v4.2.1 — 결핍 주 / 진짜 방치 주 분리 + 잘 돌본 주 회복
  let deficitCount = 0;
  if (life.fullness < DEFICIT_LIFE_THRESHOLDS.fullness) deficitCount += 1;
  if (life.cleanliness < DEFICIT_LIFE_THRESHOLDS.cleanliness) deficitCount += 1;
  if (life.stamina < DEFICIT_LIFE_THRESHOLDS.stamina) deficitCount += 1;

  if (!acted) {
    // 진짜 방치 주 — 스케줄도 돌봄도 외출도 없이 넘긴 주. 생활 수치가 낮으면 건강도 내려간다
    weekKind = 'neglect';
    if (deficitCount > 0) {
      const healthDrop = -(deficitCount * 6);
      life.health = clampLifeStat(life.health + healthDrop);
      delta.health += healthDrop;
    }
    state.neglectWeeks = prevNeglect + 1;
    state.consecutiveNeglectWeeks = (Number(state.consecutiveNeglectWeeks) || 0) + 1;
  } else if (deficitCount > 0) {
    // 결핍 주 — 스케줄을 실행한 주는 방치로 세지 않는다(건강 저하 없음 · 활동 효율 0.7 페널티만)
    weekKind = 'deficit';
    state.deficitWeeks = (Number(state.deficitWeeks) || 0) + 1;
    state.consecutiveNeglectWeeks = 0;
  } else {
    // 잘 돌본 주 — 연속 방치 리셋 + 누적 방치 1주 회복(차감) + 생활 수치 양호 시 건강 자연 회복
    weekKind = 'good';
    state.consecutiveNeglectWeeks = 0;
    if (prevNeglect > 0) {
      recoveredNeglect = Math.min(prevNeglect, NEGLECT_RECOVERY_PER_GOOD_WEEK);
      state.neglectWeeks = prevNeglect - recoveredNeglect;
      state.neglectRecoveredTotal = (Number(state.neglectRecoveredTotal) || 0) + recoveredNeglect;
    }
    if (life.fullness >= 65 && life.cleanliness >= 65 && life.stamina >= 60) {
      life.health = clampLifeStat(life.health + 3);
      delta.health += 3;
    }
  }
  state.lastLifeWeekKind = weekKind;

  // 4) 저체력·저청결·저포만 패널티 플래그 (활동 효율 및 엔딩 분기용)
  const warnings = [];
  if (life.fullness <= 20) warnings.push('hungry');
  if (life.cleanliness <= 20) warnings.push('dirty');
  if (life.stamina <= 15) warnings.push('exhausted');
  if (life.health <= 35) warnings.push('sick');

  writeLifeStats(state, life);

  return {
    lifeStats: { ...life },
    delta,
    deficitCount,
    acted,
    weekKind,
    recoveredNeglect,
    deficitWeeks: Number(state.deficitWeeks) || 0,
    neglectWeeks: Number(state.neglectWeeks) || 0,
    neglect: neglectStatus(state),
    warnings,
    efficiencyMultiplier: life.health <= 35 || life.stamina <= 15 ? 0.7 : 1.0,
  };
}

/**
 * 상점 아이템 / 돌봄 아이템 사용 시 생활 수치 회복
 *  · 원문 LIFE_SHOP_ITEMS 키(dry_kibble/churu_snack/warm_bath_kit/catnip_tonic)와
 *    v2 상점 아이템 id(LIFE_V2_ITEM_ALIAS)를 모두 받는다.
 */
export function applyLifeRecoveryItem(state, itemKey) {
  const life = ensureLifeStats(state);
  const key = LIFE_SHOP_ITEMS[itemKey] ? itemKey : LIFE_V2_ITEM_ALIAS[itemKey];
  const item = key ? LIFE_SHOP_ITEMS[key] : null;
  if (!item) return { ok: false, reason: 'unknown_item', lifeStats: { ...life } };

  const applied = {};
  for (const [k, v] of Object.entries(item)) {
    if (k in life) {
      const before = life[k];
      life[k] = clampLifeStat(before + v);
      applied[k] = life[k] - before;
    }
  }
  writeLifeStats(state, life);
  return { ok: true, itemKey: key, applied, lifeStats: { ...life } };
}

/**
 * 52주 시점 건강/방치 상태 기반 엔딩 분기 판정
 */
export function evaluateLifeHealthEndingBranch(state) {
  const life = ensureLifeStats(state);
  const avgLife = (life.fullness + life.cleanliness + life.health + life.stamina) / 4;
  const neglectWeeks = Number(state?.neglectWeeks) || 0;
  // v3.6 — 1회차 방지 루트 판정 기준을 명시적으로 계산(6주차 이후 · 누적 10주 · 연속 3주 · 저건강+방지)
  const neglectRoute = evaluateNeglectRouteV36(state);

  if (life.health < 35 || neglectWeeks >= 10 || neglectRoute.isNeglect) {
    return {
      branch: 'neglected_weak_ending',
      label: '방지·쇠약 분기 (관리 부족)',
      health: life.health,
      neglectWeeks,
      neglectRoute,
    };
  }
  if (life.health >= 80 && avgLife >= 72 && neglectWeeks <= 2) {
    return {
      branch: 'healthy_prime_ending',
      label: '최상 컨디션 · 황금 엔딩 분기',
      health: life.health,
      neglectWeeks,
      neglectRoute,
    };
  }
  return {
    branch: 'standard_ending',
    label: '일반 육성 엔딩 분기',
    health: life.health,
    neglectWeeks,
    neglectRoute,
  };
}

/**
 * 52주 플레이 시뮬레이션 (5주차~52주차, 총 48주 루프)
 * @param {'balanced'|'neglect'|'item_assisted'} strategy
 */
export function simulate52WeeksLifeBalance(strategy = 'balanced') {
  const state = {
    week: 5,
    neglectWeeks: 0,
    lifeStats: { fullness: 85, cleanliness: 85, health: 92, stamina: 88 },
  };

  const timeline = [];
  const minSeen = { fullness: 100, cleanliness: 100, health: 100, stamina: 100 };
  const maxSeen = { fullness: 0, cleanliness: 0, health: 0, stamina: 0 };

  for (let week = 5; week <= 52; week += 1) {
    state.week = week;
    let slots;

    if (strategy === 'neglect') {
      slots = ['hunt', 'patrol', 'part_time'];
    } else if (strategy === 'item_assisted') {
      // 상점 아이템으로 부족한 생활 수치를 수시로 보충하는 루트
      slots = ['hunt', 'train', 'part_time'];
      if (state.lifeStats.fullness < 65) {
        applyLifeRecoveryItem(state, 'dry_kibble');
        applyLifeRecoveryItem(state, 'dry_kibble');
      }
      if (state.lifeStats.cleanliness < 65) applyLifeRecoveryItem(state, 'warm_bath_kit');
      if (state.lifeStats.stamina < 60) applyLifeRecoveryItem(state, 'catnip_tonic');
    } else {
      // balanced: 수치가 내려갈 때 🥣 돌봄 / 휴식을 섞어 관리하는 루트
      const stamLow = state.lifeStats.stamina < 50;
      const needCare = state.lifeStats.fullness < 58 || state.lifeStats.cleanliness < 58;
      const bothLow = state.lifeStats.fullness < 55 || state.lifeStats.cleanliness < 55;
      if (stamLow && bothLow) {
        slots = ['care', 'rest', 'hunt'];
      } else if (stamLow) {
        slots = ['hunt', 'rest', 'part_time'];
      } else if (needCare) {
        slots = ['hunt', 'patrol', 'care'];
      } else {
        slots = ['hunt', 'train', 'part_time'];
      }
    }

    // v4.2.1 — 'neglect' 전략은 무행동(진짜 방치) 주, 나머지는 스케줄 실행 주로 시뮬레이션한다
    const res = applyWeeklyLifeBalance(state, slots, { acted: strategy !== 'neglect' });
    for (const k of ['fullness', 'cleanliness', 'health', 'stamina']) {
      minSeen[k] = Math.min(minSeen[k], res.lifeStats[k]);
      maxSeen[k] = Math.max(maxSeen[k], res.lifeStats[k]);
    }

    timeline.push({
      week,
      slots,
      ...res.lifeStats,
      neglectWeeks: res.neglectWeeks,
    });
  }

  return {
    strategy,
    finalStats: { ...state.lifeStats },
    minSeen,
    maxSeen,
    neglectWeeks: state.neglectWeeks,
    ending: evaluateLifeHealthEndingBranch(state),
    sampleWeeks: timeline.filter((t) => [5, 16, 28, 40, 52].includes(t.week)),
  };
}

// ============================================================================
// P0-2. 1~4주차 아기 시절 같은 돌봄 무제한 반복 제한
// ============================================================================

export const BABY_WEEKLY_ACTION_LIMIT = 3;
export const BABY_SAME_ACTION_MAX_PER_WEEK = 2;

export function ensureBabyCareLimitState(state) {
  if (!state) return null;
  if (!state.babyWeeklyActionCounts || typeof state.babyWeeklyActionCounts !== 'object') {
    state.babyWeeklyActionCounts = { feed: 0, touch: 0, sleep: 0, sibling_play: 0 };
  }
  for (const k of ['feed', 'touch', 'sleep', 'sibling_play']) {
    state.babyWeeklyActionCounts[k] = Number(state.babyWeeklyActionCounts[k]) || 0;
  }
  if (typeof state.babyWeeklyActionTotal !== 'number') state.babyWeeklyActionTotal = 0;
  // 옛 v3.2.1 세이브: 주간 총 횟수만 있으면 그 값을 주간 한도 카운터로 이어받는다
  if (!state.babyWeeklyActionTotal && typeof state.babyActionsThisWeek === 'number' && state.babyActionsThisWeek > 0) {
    state.babyWeeklyActionTotal = state.babyActionsThisWeek;
  }
  if (!state.babyCareCounts || typeof state.babyCareCounts !== 'object') {
    state.babyCareCounts = { feed: 0, touch: 0, sleep: 0 };
  }
  return state;
}

/**
 * 아기 돌봄 버튼 실행 가능 여부 검사 (주당 총 3회, 동일 돌봄 최대 2회)
 */
export function canPerformBabyCareAction(state, actionKey) {
  ensureBabyCareLimitState(state);

  if (state.babyWeeklyActionTotal >= BABY_WEEKLY_ACTION_LIMIT) {
    return {
      allowed: false,
      locked: true,
      reason: '이번 주 아기 돌봄을 모두 마쳤어요. 다음 주로 넘어가 주세요.',
      remainingTotal: 0,
      remainingSame: 0,
    };
  }

  const usedSame = Number(state.babyWeeklyActionCounts[actionKey] ?? 0);
  if (usedSame >= BABY_SAME_ACTION_MAX_PER_WEEK) {
    return {
      allowed: false,
      locked: true,
      reason: '같은 돌봄은 한 주에 최대 2번까지만 할 수 있어요. 다른 돌봄을 선택해 주세요!',
      remainingTotal: BABY_WEEKLY_ACTION_LIMIT - state.babyWeeklyActionTotal,
      remainingSame: 0,
    };
  }

  return {
    allowed: true,
    locked: false,
    reason: null,
    remainingTotal: BABY_WEEKLY_ACTION_LIMIT - state.babyWeeklyActionTotal,
    remainingSame: BABY_SAME_ACTION_MAX_PER_WEEK - usedSame,
  };
}

/**
 * 아기 돌봄 완료 시 주간 카운트 및 5주차 스탯 시드(babyCareCounts) 반영
 *  · opts.countsApplied=true 이면 babyCareCounts 는 호출부(engine/applyBabyMinigameOutcome)가 이미 반영했으므로
 *    주간 행동 카운트만 갱신한다.
 */
export function recordBabyCareAction(state, actionKey, careWeight = 1.0, opts = {}) {
  ensureBabyCareLimitState(state);
  const check = canPerformBabyCareAction(state, actionKey);
  if (!check.allowed) {
    return { ok: false, ...check, babyCareCounts: { ...state.babyCareCounts } };
  }

  state.babyWeeklyActionCounts[actionKey] =
    Number(state.babyWeeklyActionCounts[actionKey] ?? 0) + 1;
  state.babyWeeklyActionTotal += 1;
  if (typeof state.babyActionsThisWeek === 'number' || opts.syncLegacyTotal !== false) {
    state.babyActionsThisWeek = state.babyWeeklyActionTotal;
  }

  if (!opts.countsApplied) {
    if (actionKey === 'sibling_play') {
      state.babyCareCounts.touch = Number(
        ((state.babyCareCounts.touch ?? 0) + careWeight * 0.7).toFixed(2)
      );
      state.babyCareCounts.sleep = Number(
        ((state.babyCareCounts.sleep ?? 0) + careWeight * 0.3).toFixed(2)
      );
      state.siblingPlayCount = Number(state.siblingPlayCount ?? 0) + 1;
    } else {
      const seedKey = ['feed', 'touch', 'sleep'].includes(actionKey) ? actionKey : 'touch';
      state.babyCareCounts[seedKey] = Number(
        ((state.babyCareCounts[seedKey] ?? 0) + careWeight).toFixed(2)
      );
    }
  }

  return {
    ok: true,
    lockedAfter:
      state.babyWeeklyActionCounts[actionKey] >= BABY_SAME_ACTION_MAX_PER_WEEK,
    weekCompleted: state.babyWeeklyActionTotal >= BABY_WEEKLY_ACTION_LIMIT,
    weeklyCounts: { ...state.babyWeeklyActionCounts },
    babyCareCounts: { ...state.babyCareCounts },
  };
}

/**
 * 다음 아기 주차(1→2→3→4) 진입 시 주간 행동 제한 초기화
 */
export function resetBabyWeeklyCareLimits(state) {
  if (!state) return;
  state.babyWeeklyActionCounts = { feed: 0, touch: 0, sleep: 0, sibling_play: 0 };
  state.babyWeeklyActionTotal = 0;
  state.babyActionsThisWeek = 0;
}

/**
 * 아지트 고양이 톡톡 쓰다듬기 대사 반응 (무제한 허용 · 주간 카운트/스탯 시드 미반영)
 */
const HIDEOUT_PET_LINES = [
  '아기 고양이가 손끝에 코를 살짝 비비며 작게 냐옹거립니다.',
  '보송한 턱 밑을 건드리자 나른한 골골송이 들려와요.',
  '작은 젤리 발바닥을 꼼지락거리며 기분 좋은 눈빛을 보냅니다.',
  '포근한 이불 속에서 꼬리를 살랑살랑 흔들며 반겨요.',
];

export const HIDEOUT_PET_REACTION_LINES = Object.freeze(HIDEOUT_PET_LINES.slice());

export function triggerHideoutPetReaction(state, lineIndex = null) {
  const idx =
    typeof lineIndex === 'number'
      ? Math.abs(lineIndex) % HIDEOUT_PET_LINES.length
      : Math.floor(Math.random() * HIDEOUT_PET_LINES.length);

  return {
    unlimited: true,
    affectsWeeklyCount: false,
    affectsStatSeed: false,
    line: HIDEOUT_PET_LINES[idx],
    // 기존 babyCareCounts / babyWeeklyActionTotal 은 전혀 변경하지 않음
    babyWeeklyActionTotal: state?.babyWeeklyActionTotal ?? 0,
  };
}

// ============================================================================
// P1-3. 1~4주차 아기 미니게임 '⚡ 건너뛰기' (v3.5: 0.70 가중치 + 무수치 감성 한 줄)
// ============================================================================

/** v3.5 — 번개 건너뛰기 보상 배율 70% (v35_rewards_and_late_game.BABY_SKIP_WEIGHT 와 동일 값) */
export const BABY_SKIP_WEIGHT = 0.70;

export const BABY_SKIP_EMOTION_LINES = Object.freeze({
  baby_feed: '서둘러 어미 품에 안겨 주었지만 아기가 어미젖을 꾹꾹 무사히 먹었어요.',
  baby_touch: '짧게 머리를 쓰다듬어 주자 아기가 손끝의 온기를 기억하며 조용히 골골거렸어요.',
  baby_sleep: '잠깐 머리를 쓸어 주자 아기가 금세 포근한 그루밍 낮잠에 빠져들었어요.',
  sibling_play: '잠깐이었지만 형제들과 뒹굴며 작고 소중한 교감을 나누었어요.',
});

/**
 * 건너뛰기 시 반환할 결과 객체 생성 (가중치 0.5x, 무수치 감성 한 줄 유지)
 */
export function buildBabySkipOutcome(minigameId) {
  const careKeyMap = {
    baby_feed: 'feed',
    feed: 'feed',
    baby_touch: 'touch',
    touch: 'touch',
    baby_sleep: 'sleep',
    sleep: 'sleep',
    sibling_play: 'touch',
  };
  const normalizedId =
    minigameId in BABY_SKIP_EMOTION_LINES ? minigameId : `baby_${minigameId}`;

  return {
    minigameId: normalizedId in BABY_SKIP_EMOTION_LINES ? normalizedId : minigameId,
    careKey: careKeyMap[minigameId] ?? 'touch',
    skipped: true,
    grade: 'miss',
    careWeight: BABY_SKIP_WEIGHT,
    // 결과창은 무수치 감성 한 줄로 유지
    emotionLine:
      BABY_SKIP_EMOTION_LINES[normalizedId] ??
      BABY_SKIP_EMOTION_LINES[minigameId] ??
      '바쁜 손길 속에서도 아기가 포근하게 시간을 보냈어요.',
  };
}

/**
 * 아기 미니게임 모달 안에 '⚡ 건너뛰기' 버튼 자동 부착
 * @param {HTMLElement} modalContainer 미니게임이 마운트된 모달/컨테이너 엘리먼트
 * @param {string} minigameId 'baby_feed' | 'baby_touch' | 'baby_sleep' | 'sibling_play'
 * @param {(outcome: object) => void} onComplete ctx.done 콜백
 * @param {() => void} [onUnmount] 기존 미니게임 unmount 함수
 */
export function attachBabySkipButton(modalContainer, minigameId, onComplete, onUnmount) {
  if (!modalContainer || typeof document === 'undefined') return null;

  const existing = modalContainer.querySelector('.sc-baby-skip-btn');
  if (existing) existing.remove();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sc-baby-skip-btn';
  btn.setAttribute('data-baby-skip', '1');
  btn.textContent = '⚡ 건너뛰기';
  btn.style.cssText =
    'margin-top:10px;padding:8px 16px;border-radius:10px;border:1px solid #d7cbb8;background:#fff;color:#6c5c49;font-size:13px;font-weight:600;cursor:pointer;';

  btn.addEventListener('click', () => {
    try {
      onUnmount?.();
    } catch (_) {
      // ignore unmount error
    }
    const outcome = buildBabySkipOutcome(minigameId);
    const subEl = modalContainer.querySelector('.sc-mg-sub');
    if (subEl) {
      subEl.textContent = outcome.emotionLine;
    }
    btn.disabled = true;
    setTimeout(() => {
      onComplete?.(outcome);
    }, 220);
  });

  const inner = modalContainer.querySelector('.sc-baby-mg') ?? modalContainer;
  inner.appendChild(btn);
  return btn;
}

export default {
  LIFE_STAT_MIN,
  LIFE_STAT_MAX,
  NEGLECT_CUMULATIVE_LIMIT,
  NEGLECT_RECOVERY_RULE_TEXT,
  neglectStatus,
  formatNeglectCounter,
  WEEKLY_BASE_DRAIN,
  ACTIVITY_LIFE_DELTAS,
  LIFE_ACTIVITY_ALIAS,
  LIFE_SHOP_ITEMS,
  LIFE_V2_ITEM_ALIAS,
  BABY_WEEKLY_ACTION_LIMIT,
  BABY_SAME_ACTION_MAX_PER_WEEK,
  BABY_SKIP_WEIGHT,
  BABY_SKIP_EMOTION_LINES,
  HIDEOUT_PET_REACTION_LINES,
  clampLifeStat,
  ensureLifeStats,
  normalizeLifeSlot,
  getActivityLifeDelta,
  applyActivityLifeDelta,
  applyWeeklyLifeBalance,
  applyLifeRecoveryItem,
  evaluateLifeHealthEndingBranch,
  simulate52WeeksLifeBalance,
  ensureBabyCareLimitState,
  canPerformBabyCareAction,
  recordBabyCareAction,
  resetBabyWeeklyCareLimits,
  triggerHideoutPetReaction,
  buildBabySkipOutcome,
  attachBabySkipButton,
};
