// reward_grades_v49.js — v4.9 대선님 확정 보상 배율 곡선 '단일 계산 함수/테이블'
//   S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 자동/그만두기(auto) 70%
//   · 전 미니게임 · 스케줄 예고 · 실행창 · 상황 선택 · 주간 정산 · 등급 결과 화면이 모두 이 모듈 하나만 쓴다.
//   · 양수 성장·엽전에만 배율을 곱하고, 음수 트레이드오프(순응 -1 등)는 그대로 둔다.
//   · 반올림은 Math.round 하나로 고정하고, 100% 초과(S/A)에서 반올림으로 증가가 사라지는 소량(+1→+1)은
//     기존 체감 규칙대로 최소 +1 보정한다. 그래서 예고 줄과 실제 지급이 100% 같다.
export const REWARD_PCT_V49 = Object.freeze({
  S: 120,
  A: 110,
  B: 100,
  C: 90,
  D: 80,
  F: 60,
  auto: 70,
});

export const GRADE_KEYS_V49 = Object.freeze(['S', 'A', 'B', 'C', 'D', 'F']);
/** 직접 플레이 '성공' 구간(S·A·B) — 스냅·칭호 마일스톤·엽전 보너스 대상 */
export const DIRECT_SUCCESS_GRADES_V49 = Object.freeze(['S', 'A', 'B']);

export const AUTO_PCT_V49 = REWARD_PCT_V49.auto; // 70
export const AUTO_MULT_V49 = AUTO_PCT_V49 / 100; // 0.7
export const MAX_PCT_V49 = REWARD_PCT_V49.S; // 120
export const BASE_PCT_V49 = REWARD_PCT_V49.B; // 100

const GRADE_ALIAS_V49 = Object.freeze({
  s: 'S', a: 'A', b: 'B', c: 'C', d: 'D', f: 'F',
  대성공: 'S', great: 'S', perfect: 'S', success_big: 'S',
  성공: 'B', good: 'B', success: 'B',
  아쉬움: 'D', miss: 'D', fail: 'F', 실패: 'F', failure: 'F',
  auto: 'auto', 자동: 'auto', 자동진행: 'auto', skip: 'auto', skipped: 'auto', 건너뛰기: 'auto',
  quit: 'auto', cancelled: 'auto', 그만둠: 'auto', folded: 'auto',
});

/** 어떤 표기의 등급이든 S·A·B·C·D·F 또는 auto(70%) 키로 정규화. 모르는 값이면 null */
export function gradeKeyV49(grade) {
  if (grade == null) return null;
  const s = String(grade).trim();
  if (!s) return null;
  const direct = GRADE_ALIAS_V49[s];
  if (direct) return direct;
  const low = s.toLowerCase();
  if (GRADE_ALIAS_V49[low]) return GRADE_ALIAS_V49[low];
  // 'A(노련한 사냥꾼)' 처럼 괄호가 붙은 표기에서 앞 글자만
  const head = s.slice(0, 1).toUpperCase();
  if (REWARD_PCT_V49[head] != null) return head;
  return null;
}

/** 등급 → 보상 퍼센트 정수 (S 120 · A 110 · B 100 · C 90 · D 80 · F 60 · auto 70). 모르는 값은 자동 70% */
export function rewardPctV49(grade) {
  const key = gradeKeyV49(grade);
  if (key == null) return AUTO_PCT_V49;
  return REWARD_PCT_V49[key];
}

/** 등급 → 배율(1.2 · 1.1 · 1.0 · 0.9 · 0.8 · 0.6 · auto 0.7) */
export function rewardMultV49(grade) {
  return rewardPctV49(grade) / 100;
}

/** 퍼센트 정수 정규화(0~200) */
export function clampPctV49(pct) {
  const n = Math.round(Number(pct));
  if (!Number.isFinite(n)) return BASE_PCT_V49;
  return Math.max(0, Math.min(200, n));
}

/**
 * 보상 수치 하나에 퍼센트 배율 적용 — 예고·실제 지급 공용 단일 함수
 *  · 음수(트레이드오프)는 그대로
 *  · 100%면 그대로
 *  · 100% 초과는 Math.round 후 최소 +1 (소량 증가 체감)
 *  · 100% 미만은 Math.round (0은 0)
 */
export function scaleRewardDeltaV49(base, pct) {
  const raw = Number(base) || 0;
  const b = Math.round(raw);
  if (b === 0) return 0;
  if (b < 0) return b;
  const p = clampPctV49(pct);
  if (p === 100) return b;
  const scaled = Math.round((raw * p) / 100);
  if (p > 100) return Math.max(b + 1, scaled);
  return Math.max(0, scaled);
}

/** 보상 맵( { obedience: 3, coins: 6, ... } ) 전체에 같은 규칙 적용 */
export function scaleRewardMapV49(rewards = {}, pct = BASE_PCT_V49) {
  const out = {};
  for (const [k, v] of Object.entries(rewards || {})) {
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    out[k] = scaleRewardDeltaV49(v, pct);
  }
  return out;
}

/** 등급 표시용 이름 — 화면에 `S(120%)` 처럼 보여 준다 */
export function gradeDisplayV49(grade) {
  const key = gradeKeyV49(grade);
  if (key === 'auto') return `자동 ${AUTO_PCT_V49}%`;
  if (!key) return '';
  return `${key} ${REWARD_PCT_V49[key]}%`;
}

/** 등급별 지급표 한 줄 (미니게임 시작 화면 공용) */
export function gradeTableLineV49() {
  return `등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% (그만두기=자동 70%)`;
}

/**
 * 상황 선택 이벤트(2택)의 '알맞은 선택' 등급 — bonusGrade('S'|'A') 우선, 옛 bonusMult(1.3|1.2)는 호환용
 *  · S = 120% · A = 110% · 무시/오답/시간 초과 = auto 70%
 */
export function choiceGradeV49(ev) {
  if (!ev) return 'S';
  const key = gradeKeyV49(ev.bonusGrade);
  if (key === 'S' || key === 'A') return key;
  const m = Number(ev.bonusMult);
  if (Number.isFinite(m) && m > 0) return m >= 1.25 ? 'S' : 'A';
  return 'S';
}

export function choicePctV49(ev) {
  return rewardPctV49(choiceGradeV49(ev));
}

export default {
  REWARD_PCT_V49,
  GRADE_KEYS_V49,
  DIRECT_SUCCESS_GRADES_V49,
  AUTO_PCT_V49,
  AUTO_MULT_V49,
  MAX_PCT_V49,
  BASE_PCT_V49,
  gradeKeyV49,
  rewardPctV49,
  rewardMultV49,
  clampPctV49,
  scaleRewardDeltaV49,
  scaleRewardMapV49,
  gradeDisplayV49,
  gradeTableLineV49,
  choiceGradeV49,
  choicePctV49,
};
