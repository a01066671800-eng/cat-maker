// 〈길냥이 메이커〉 v4.2 — 살림 위기(파산·방치) 긴장감 + '다른 동네 소문' 엔딩 (moved_away)
// 파일명: js/core/moved_away_v42.js
//
//  · 정상적인 균형 플레이(자동 100% · 휴식 포함)는 52주를 무사히 마친다 — 아래 조건은 '무모한 지출/방치'에서만 걸린다.
//  · 위기 조건(한 주 결산 시점): (엽전 <= 0 AND 배부름 <= 35) OR 기본 사료·돌봄비 미납(엽전이 유지비를 못 냄)
//  · 연속 주 수 누적: 1주차 → ⚠️ 살림이 빠듯해요! (1/3주) · 2주차 → ⚠️ 이대로면 떠나갈지 몰라요! (2/3주)
//    · 3주차 → 'moved_away — 다른 동네로 떠난 길냥이' 아련한 에필로그(소문 카드) 엔딩
//  · 회복: 한 주라도 엽전·배부름이 숨통 트이면 연속 카운터는 0으로 돌아간다 (사냥놀이 · 구역 민원으로 회복 안내)

/** 한국어 조사 헬퍼 — 이름 끝 글자의 받침 유무에 따라 '이/가·이는/는·이의/의'를 고른다 */
function josaEul(name, withBatchim, withoutBatchim) {
  const t = String(name || '');
  if (!t) return '';
  const code = t.charCodeAt(t.length - 1);
  let hasBatchim = true;
  if (code >= 0xac00 && code <= 0xd7a3) hasBatchim = (code - 0xac00) % 28 !== 0;
  else if (code >= 0x3131 && code <= 0x3163) hasBatchim = false;
  return t + (hasBatchim ? withBatchim : withoutBatchim);
}

export const MOVED_AWAY_STREAK_LIMIT = 3;
export const MOVED_AWAY_HUNGER_FULLNESS = 35;

export function ensureHouseholdStrainState(state) {
  if (!state || typeof state !== 'object') return state;
  if (typeof state.householdStrainStreak !== 'number' || !Number.isFinite(state.householdStrainStreak)) state.householdStrainStreak = 0;
  if (!Array.isArray(state.householdStrainHistory)) state.householdStrainHistory = [];
  if (state.householdStrainLastWeek == null) state.householdStrainLastWeek = null;
  return state;
}

/** 이번 주 결산 시점의 살림 위기 조건 판정 (순수 함수) */
export function householdStrainCondition(state = {}, ctx = {}) {
  const coins = Number(state?.coins ?? 0);
  const full = Number(state?.needs?.full ?? state?.lifeStats?.fullness ?? 0);
  const brokeAndHungry = coins <= 0 && full <= MOVED_AWAY_HUNGER_FULLNESS;
  const unpaidBasicCare = Boolean(ctx.unpaidBasicCare);
  return {
    strained: brokeAndHungry || unpaidBasicCare,
    brokeAndHungry,
    unpaidBasicCare,
    coins,
    full,
  };
}

/** 주간 결산에서 호출 — 연속 위기 주 수 갱신 + 경고/엔딩 상태 반환 */
export function evaluateHouseholdStrain(state = {}, ctx = {}) {
  ensureHouseholdStrainState(state);
  const week = Number(state.week) || 1;
  const cond = householdStrainCondition(state, ctx);

  if (cond.strained) {
    state.householdStrainStreak += 1;
    state.householdStrainLastWeek = week;
    state.householdStrainHistory.push({
      week,
      strained: true,
      brokeAndHungry: cond.brokeAndHungry,
      unpaidBasicCare: cond.unpaidBasicCare,
      coins: Math.round(cond.coins),
      full: Math.round(cond.full),
    });
  } else if (state.householdStrainStreak > 0) {
    state.householdStrainHistory.push({ week, strained: false, coins: Math.round(cond.coins), full: Math.round(cond.full), recovered: true });
    state.householdStrainStreak = 0;
  }
  if (state.householdStrainHistory.length > 40) state.householdStrainHistory = state.householdStrainHistory.slice(-40);

  const streak = state.householdStrainStreak;
  let status = 'safe';
  if (streak >= MOVED_AWAY_STREAK_LIMIT) status = 'moved_away';
  else if (streak === MOVED_AWAY_STREAK_LIMIT - 1) status = 'danger';
  else if (streak === MOVED_AWAY_STREAK_LIMIT - 2) status = 'tight';

  let warning = null;
  const name = state.catName || '우리 냥이';
  const howToRecover = '사냥놀이·구역 민원으로 엽전을 벌어 오면 다시 넉넉해져요.';
  if (status === 'tight') {
    warning = {
      level: 'tight',
      streak,
      week,
      label: `⚠️ 살림이 빠듯해요! (${streak}/${MOVED_AWAY_STREAK_LIMIT}주)`,
      message: `엽전이 바닥나고 배부름이 ${Math.round(cond.full)}까지 떨어졌어요. ${howToRecover}`,
    };
  } else if (status === 'danger') {
    warning = {
      level: 'danger',
      streak,
      week,
      label: `⚠️ 이대로면 떠나갈지 몰라요! (${streak}/${MOVED_AWAY_STREAK_LIMIT}주)`,
      message: `이런 주가 한 번 더 이어지면 ${josaEul(name, '이가', '가')} 다른 동네로 떠날 수 있어요! ${howToRecover}`,
    };
  }
  return { status, streak, week, condition: cond, warning };
}

/**
 * '다른 동네 소문' 에필로그 — 기질/성향(최고 스탯)에 따라 2~3줄 소문이 달라진다.
 * (포근하지만 아련한 소문 카드 — 혈혈단신 병 엔딩이 아닌 프메식 bittersweet 결말)
 */
export function buildMovedAwayRumorLines(state = {}) {
  const s = state.stats || {};
  const name = state.catName || '우리 냥이';
  const obedience = Number(s.obedience) || 0;
  const wild = Number(s.wild) || 0;
  const bond = Number(s.bond) || 0;
  const curiosity = Number(s.curiosity) || 0;
  const temperament = String(state.temperament || state.temperamentLabel || '');

  const lines = [
    `며칠 뒤, 옆 동네 시장 생선가게 할머니에게서 소문이 들려왔다. 우리 ${josaEul(name, '이가', '가')} 그곳 햇볕 좋은 처마 밑에서 제법 씩씩하게 잘 지낸다더라…`,
  ];

  // 성격·기질별 소문 한 줄
  if (wild >= Math.max(obedience, bond, curiosity) && wild >= 120) {
    lines.push(`그곳 골목 대장이랑도 한판 겨뤄 본 기색이 역력하다더라. ${josaEul(name, '이의', '의')} 꼬리는 새 동네에서도 높이 서 있었대.`);
  } else if (bond >= Math.max(obedience, wild, curiosity) || temperament === 'affectionate') {
    lines.push(`새 동네 사람들에게도 앞발로 꾹꾹이를 해 주며 금세 살가워졌다더라. ${josaEul(name, '이는', '는')} 어디 가나 사람을 끌어당기는 냥이라더군.`);
  } else if (obedience >= Math.max(wild, curiosity, bond) || temperament === 'clever') {
    lines.push(`지나가는 이마다 얌전하게 인사하는 고양이라며, 그곳 기와집 앞에서 제일 먼저 이름이 불린다더라.`);
  } else {
    lines.push(`유난히 반짝이는 것마다 궁금해하는 버릇은 여전하다더라. ${josaEul(name, '이는', '는')} 그곳 담장 위에서 별을 오래 본대.`);
  }

  // 지난 아지트 회상 한 줄
  if (wild >= 150) {
    lines.push('바람 냄새를 맡으면 아직 습관처럼 고개를 든다더라. 밥자리 점검은 이제 그곳에서 더 꼼꼼히 챙긴다고 했다.');
  } else if (bond >= 150) {
    lines.push('어느 비 내리는 날엔 이 골목 아지트 처마 쪽을 한참 바라보더라는 말도 전해졌다.');
  } else if (Number(state.week) >= 20) {
    lines.push('꽤 긴 시간을 이 골목에서 보냈으니, 가끔은 이쪽 하늘도 떠올린다더라.');
  } else {
    lines.push('동네 아이들이 지어 준 새 별명은 “시장길 작은 손님”이라더라.');
  }

  lines.push('이 골목의 밥그릇은 이제 비어 있다. 그래도 소문은 이렇게 따뜻하게 이어지고 있으니… 다음 봄엔 다시 만날 수 있기를.');
  return lines;
}

/** moved_away 엔딩 오브젝트 생성 (album/ending/graduatedCats 기록과 호환) */
export function buildMovedAwayEnding(state = {}) {
  ensureHouseholdStrainState(state);
  const name = state.catName || '우리 냥이';
  const streak = Number(state.householdStrainStreak) || MOVED_AWAY_STREAK_LIMIT;
  const rumorLines = buildMovedAwayRumorLines(state);
  return {
    id: 'moved_away',
    title: '다른 동네로 떠난 길냥이',
    line: '살림이 지쳐 버린 어느 아침, 작은 발자국이 다른 골목으로 이어졌다. 소문에 따르면 그곳 볕이 참 좋다고 한다.',
    hint: '엽전도 배부름도 바닥인 주가 3주 연속 이어지면 — 사냥놀이·구역 민원으로 살림을 회복하세요',
    kind: 'bittersweet',
    reason: `살림이 빠듯한 주가 ${streak}주 연속 이어져 ${josaEul(name, '이가', '가')} 다른 동네로 떠났다`,
    reasons: [
      `엽전 ${Math.round(Number(state.coins) || 0)}/150 · 배부름 ${Math.round(Number(state.needs?.full) || 0)}/100`,
      `살림 위기 ${streak}주 연속 (3주에 떠남)`,
      '사냥놀이·구역 민원으로 엽전을 회복하지 못했다',
    ],
    rumorLines,
    movedWeek: Number(state.week) || 1,
  };
}

export default {
  MOVED_AWAY_STREAK_LIMIT,
  MOVED_AWAY_HUNGER_FULLNESS,
  ensureHouseholdStrainState,
  householdStrainCondition,
  evaluateHouseholdStrain,
  buildMovedAwayRumorLines,
  buildMovedAwayEnding,
};
