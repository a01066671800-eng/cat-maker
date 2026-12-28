// meta_town_and_tension_v40.js
// 〈길냥이 메이커 v4.0〉 졸업 고양이 동네 정착 메타 성장 + 심플한 컨디션 위기감
// Vanilla JS ES Module

/* =========================================================================
 * 1. 졸업 고양이 영구 저장(graduatedCats) & 메타 전승 보너스
 * ========================================================================= */

export const STORAGE_KEY_GRADUATED_CATS = 'graduatedCats';
const MAX_STORED_GRADUATES = 30;

const SENIOR_LINES_BY_TONE = Object.freeze({
  cozy: [
    '집사 손길이 제일 따뜻했다며, 힘내라고 엽전을 챙겨 왔다.',
    '오늘도 반짝반짝하다며 맛있는 거 사 먹으라고 엽전을 건넨다.',
    '아지트 냄새가 여전하다며, 모은 쌈짓돈을 조금 보태 준다!',
  ],
  wild: [
    '뒷골목은 자기가 잘 지키고 있으니 자기 길에 집중하라는 눈치다.',
    '기운 빠져 보이지 말라며, 순찰 돌다 주운 엽전을 내민다.',
    '할퀴기 연습은 매일 하고 있느냐고 묻고는 파이팅을 외친다.',
  ],
  curious: [
    '동네 구석구석 다 가봤는지 묻고는, 오늘 재미있는 소식을 하나 들려준다!',
    '반짝이는 걸 하나 주워 와서 제일 먼저 가져왔다.',
    '궁금한 게 많을수록 더 멀리 갈 수 있다며 응원한다.',
  ],
});

function safeReadStorage(key) {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function safeWriteStorage(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (_) {
    return false;
  }
}

export function loadGraduatedCats() {
  return safeReadStorage(STORAGE_KEY_GRADUATED_CATS);
}

/**
 * 엔딩을 본 고양이를 graduatedCats에 누적 저장
 */
export function saveGraduatedCat(catRecord = {}) {
  const list = loadGraduatedCats();
  const entry = {
    id: catRecord.id || `cat_${Date.now()}`,
    name: String(catRecord.name || '선배 냥이'),
    breed: String(catRecord.breed || 'korean_shorthair'),
    breedLabel: String(catRecord.breedLabel || catRecord.breed || '코리안 숏헤어'),
    image: String(catRecord.image || ''),
    endingId: String(catRecord.endingId || ''),
    endingTitle: String(catRecord.endingTitle || '동네 졸업생'),
    tone: ['cozy', 'wild', 'curious'].includes(catRecord.tone) ? catRecord.tone : 'cozy',
    graduatedAt: catRecord.graduatedAt || new Date().toISOString(),
  };

  // 동일 id가 이미 있으면 갱신, 없으면 맨 앞에 추가
  const filtered = list.filter((c) => c.id !== entry.id);
  filtered.unshift(entry);
  const trimmed = filtered.slice(0, MAX_STORED_GRADUATES);
  safeWriteStorage(STORAGE_KEY_GRADUATED_CATS, trimmed);
  return trimmed;
}

/**
 * 누적 졸업 고양이 수에 따른 다음 회차 전승 보너스 계산
 * - 한 마리당 초기 엽전 +15 (최대 +120), 초기 4대 스탯 +2 (최대 +10)
 */
export function computeMetaLegacyBonus(graduatedCats = loadGraduatedCats()) {
  const count = Array.isArray(graduatedCats) ? graduatedCats.length : 0;
  if (count <= 0) {
    return {
      graduateCount: 0,
      startCoinsBonus: 0,
      statBonus: 0,
      summary: '첫 회차 시작! 졸업한 선배 고양이가 아직 없어요.',
    };
  }

  // v4.11 — 계승 특전 엽전 유입 -20% (마리당 15 → 12 · 최대 120 → 96)
  const startCoinsBonus = Math.min(96, count * 12);
  const statBonus = Math.min(10, count * 2);

  return {
    graduateCount: count,
    startCoinsBonus,
    statBonus,
    summary: `동네 선배 고양이 ${count}마리의 응원! (초기 엽전 +${startCoinsBonus}, 모든 기본 스탯 +${statBonus})`,
  };
}

/**
 * 새 회차 시작 시 state에 전승 보너스 1회 적용
 */
export function applyMetaLegacyBonusToNewRun(state = {}) {
  if (state.metaBonusApplied) {
    return { applied: false, bonus: computeMetaLegacyBonus() };
  }
  const bonus = computeMetaLegacyBonus();
  if (bonus.graduateCount <= 0) {
    state.metaBonusApplied = true;
    return { applied: false, bonus };
  }

  state.coins = (Number(state.coins) || 0) + bonus.startCoinsBonus;
  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  for (const k of ['obedience', 'wild', 'curiosity', 'bond']) {
    state.stats[k] = Math.min(100, (Number(state.stats[k]) || 0) + bonus.statBonus);
  }
  state.metaBonusApplied = true;

  return { applied: true, bonus };
}

/**
 * 아지트/동네 화면에서 선배 고양이 방문 이벤트 생성
 */
export function rollSeniorCatVisit(state = {}) {
  const graduates = loadGraduatedCats();
  if (!graduates.length) return null;

  const lastIndex = Number(state._lastSeniorVisitIdx ?? -1);
  const nextIndex = (lastIndex + 1) % graduates.length;
  state._lastSeniorVisitIdx = nextIndex;

  const senior = graduates[nextIndex];
  const pool = SENIOR_LINES_BY_TONE[senior.tone] || SENIOR_LINES_BY_TONE.cozy;
  const line = pool[Math.floor(Math.random() * pool.length)];

  // v4.11 — 선배 고양이 방문 선물 엽전 -20% (10+3n → round(0.8×(10+3n)))
  const coinGift = Math.round((10 + Math.min(25, graduates.length * 3)) * 0.8);
  const moodGift = 6;

  return {
    senior,
    line,
    gift: {
      coins: coinGift,
      mood: moodGift,
      snackLabel: '선배의 응원 간식',
    },
    claimed: false,
  };
}

export function claimSeniorCatGift(state = {}, visit) {
  if (!visit || visit.claimed) return { ok: false };
  visit.claimed = true;
  state.coins = (Number(state.coins) || 0) + (visit.gift?.coins || 0);
  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  // v4.0 통합 — v2 상태의 기분은 state.mood (0~100) 우선
  if (typeof state.mood === 'number') {
    state.mood = Math.min(100, Number(state.mood) + (visit.gift?.mood || 0));
  } else {
    state.stats.mood = Math.min(100, (Number(state.stats.mood) || 50) + (visit.gift?.mood || 0));
  }
  return {
    ok: true,
    coins: visit.gift?.coins || 0,
    mood: visit.gift?.mood || 0,
  };
}

export function renderSeniorCatVisitorBanner(container, visit, onClaim) {
  if (!container || !visit) return;
  const { senior, line, gift } = visit;

  const card = document.createElement('div');
  card.className = 'v40-senior-visit-banner';
  card.style.cssText =
    'display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:#fff7e8;border:1px solid #f0d7a8;';

  const avatar = document.createElement(senior.image ? 'img' : 'div');
  if (senior.image) {
    avatar.src = senior.image;
    avatar.alt = senior.name;
    avatar.style.cssText = 'width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0;';
  } else {
    avatar.textContent = '🐱';
    avatar.style.cssText =
      'width:44px;height:44px;border-radius:50%;background:#f5dfb8;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;';
  }

  const info = document.createElement('div');
  info.style.cssText = 'flex:1;min-width:0;';
  info.innerHTML = `
    <div style="font-size:12px;font-weight:700;color:#6e471b;">
      ${senior.name} <span style="font-weight:400;color:#9b7648;">(${senior.breedLabel} · ${senior.endingTitle})</span>
    </div>
    <div style="font-size:12px;color:#4a3723;margin-top:2px;">"${line}"</div>
  `;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = `🎁 +${gift.coins}엽전`;
  btn.style.cssText =
    'padding:7px 10px;border:none;border-radius:10px;background:#d9822b;color:#fff;font-size:12px;font-weight:700;cursor:pointer;flex-shrink:0;';
  btn.addEventListener('click', () => {
    if (typeof onClaim === 'function') onClaim(visit);
    btn.disabled = true;
    btn.textContent = '수령 완료';
    btn.style.background = '#b8a99a';
  });

  card.append(avatar, info, btn);
  container.appendChild(card);
}

/* =========================================================================
 * 2. 심플한 컨디션 위기감 (기존 체력·기분 + 연속 강행군 연동)
 * ========================================================================= */

export function ensureTensionState(state = {}) {
  if (!state.stats || typeof state.stats !== 'object') {
    state.stats = { stamina: 80, mood: 80 };
  }
  if (typeof state.consecutiveWorkCount !== 'number') {
    state.consecutiveWorkCount = 0;
  }
  return state;
}

/**
 * 현재 컨디션 위기 단계 판정
 * - 'normal' | 'warning' (피로 누적 경고) | 'crisis' (말썽/컨디션 급락 위기)
 */
export function evaluateConditionTension(state = {}) {
  ensureTensionState(state);
  const stamina = Number(state.stats.stamina ?? 80);
  // v4.0 통합 — v2 상태의 기분은 state.mood (0~100) 우선
  const mood = Number((typeof state.mood === 'number' ? state.mood : state.stats.mood) ?? 80);
  const streak = Number(state.consecutiveWorkCount ?? 0);

  if (streak >= 5 || (stamina <= 15 && mood <= 25)) {
    return {
      level: 'crisis',
      streak,
      stamina,
      mood,
      label: '컨디션 급락 위기!',
      message: '무리한 강행군으로 지쳐서 말썽이 날 수 있어요. 지금 바로 휴식이나 간식이 필요해요! (해제: 휴식/산책 슬롯 1칸 실행 또는 낮잠·간식 돌봄/간식 먹이기로 쉬면 즉시 풀려요)',
      releaseCondition: '휴식/산책 슬롯 1칸 실행 또는 낮잠·간식 돌봄/간식 먹이기',
      rewardScale: 0.7,
    };
  }

  if (streak >= 3 || stamina <= 30 || mood <= 30) {
    return {
      level: 'warning',
      streak,
      stamina,
      mood,
      label: '피로 누적 경고',
      message: `휴식 없이 ${streak}연속 활동 중이에요. 쉬지 않으면 컨디션이 크게 떨어질 수 있어요. (해제: 휴식/산책 슬롯 1칸 실행 또는 낮잠·간식 돌봄/간식 먹이기로 쉬면 즉시 풀려요)`,
      releaseCondition: '휴식/산책 슬롯 1칸 실행 또는 낮잠·간식 돌봄/간식 먹이기',
      rewardScale: 0.9,
    };
  }

  return {
    level: 'normal',
    streak,
    stamina,
    mood,
    label: '컨디션 양호',
    message: '기운이 팔팔해요!',
    rewardScale: 1.0,
  };
}

/**
 * 행동 후 피로/회복 갱신 및 위기 시 말썽 이벤트 판정
 * @param {'work'|'request'|'patrol'|'rest'|'snack'|'care_sleep'|'care_eat'} actionType
 * v4.4 — 실제 해제 경로(rest_walk 슬롯 · care('nap') · care('churu') · 간식 먹이기)와 해제 문구를 일치시켰다: engine.js 가 streak=0 처리
 */
export function recordActionFatigue(state = {}, actionType = 'work', shopRecoveryBonus = 0) {
  ensureTensionState(state);

  const isRest = ['rest', 'snack', 'care_sleep', 'care_eat'].includes(actionType);

  if (isRest) {
    state.consecutiveWorkCount = 0;
    const baseStamina = actionType === 'rest' || actionType === 'care_sleep' ? 24 : 14;
    const baseMood = actionType === 'snack' || actionType === 'care_eat' ? 18 : 12;
    state.stats.stamina = Math.min(100, Number(state.stats.stamina ?? 50) + baseStamina + shopRecoveryBonus);
    state.stats.mood = Math.min(100, Number(state.stats.mood ?? 50) + baseMood + Math.floor(shopRecoveryBonus * 0.6));

    return {
      tension: evaluateConditionTension(state),
      troubleOccurred: false,
      message: `푹 쉬고 기운을 차렸어요! (체력 ${state.stats.stamina}, 기분 ${state.stats.mood})`,
    };
  }

  // 강행군 누적
  state.consecutiveWorkCount += 1;
  const tension = evaluateConditionTension(state);

  // 위기 상태에서 계속 밀어붙이면 심플한 말썽/컨디션 급락 발생
  if (tension.level === 'crisis') {
    const coinPenalty = Math.min(Number(state.coins || 0), 12);
    state.coins = Math.max(0, Number(state.coins || 0) - coinPenalty);
    state.stats.stamina = Math.max(0, Number(state.stats.stamina ?? 0) - 10);
    if (typeof state.mood === 'number') {
      state.mood = Math.max(0, Number(state.mood) - 12);
    } else {
      state.stats.mood = Math.max(0, Number(state.stats.mood ?? 0) - 12);
    }

    return {
      tension: evaluateConditionTension(state),
      troubleOccurred: true,
      coinPenalty,
      message: `지쳐서 사고가 났어요! 화분 변상(-${coinPenalty}엽전) 및 컨디션이 급락했습니다.`,
    };
  }

  return {
    tension,
    troubleOccurred: false,
    message: tension.level === 'warning' ? tension.message : '',
  };
}

export function renderTensionBanner(container, tension) {
  if (!container || !tension || tension.level === 'normal') return;
  const isCrisis = tension.level === 'crisis';

  const bar = document.createElement('div');
  bar.className = `v40-tension-banner is-${tension.level}`;
  bar.style.cssText = [
    'padding:8px 12px',
    'border-radius:10px',
    'font-size:12px',
    'font-weight:700',
    isCrisis
      ? 'background:#fde8e8;color:#9b1c1c;border:1px solid #f8b4b4;'
      : 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;',
  ].join(';');
  bar.textContent = `${isCrisis ? '🚨' : '⚠️'} [${tension.label}] ${tension.message}`;
  container.appendChild(bar);
}
