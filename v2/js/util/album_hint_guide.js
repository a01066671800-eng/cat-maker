// album_hint_guide.js — v4.3.2: 추억 앨범 74장 전체를 대상으로 '아깝게 놓친 앨범 TOP 3' · 다음 회차 품종 추천
//  · v2 현행 스탯 키(obedience·wild·curiosity·bond·stamina·mood·clean)와 25종 엔딩명 기준으로 정리(옛 v12 스탯·옛 엔딩명 제거).
//  · catalog 로 ALBUM_CATALOG 전체(cond 포함)를 넘기면 카드별 cond 를 읽어 근접도를 계산한다.
//    (예전처럼 stat.min 카드 5장만 보지 않고 74장 전체 — 서사·돌발·인연·엔딩 컷까지 후보)
//  · 스탯과 무관한 조건(서사·돌발·엔딩·계절 등)은 기본 근접도 0.4 로 두어, 진행 중인 수치 조건 카드가 우선 보인다.

/** 다음 회차 추천 품종 — 현행 7품종(v2 스탯 키)과 25종 엔딩명 */
export const BREED_RECOMMENDATIONS = [
  { breedId: 'calico', breedLabel: '삼색이', focusStats: ['obedience', 'bond'], focusLabel: '순응 · 유대감', pitch: '동네 인사와 애교로 「동네 카페 마스코트」·「애교 스타」 루트에 잘 어울려요.' },
  { breedId: 'cheese', breedLabel: '치즈태비', focusStats: ['bond', 'stamina'], focusLabel: '유대감 · 체력', pitch: '사계절을 넉넉히 버티며 「따뜻한 이불」·「배부른 뚱냥이」를 노리기 좋아요.' },
  { breedId: 'mackerel', breedLabel: '고등어태비', focusStats: ['wild', 'curiosity'], focusLabel: '야생 · 호기심', pitch: '사냥놀이와 영역 다툼으로 「전설의 사냥꾼」·「골목 탐정냥」을 노리기 제격이에요.' },
  { breedId: 'tuxedo', breedLabel: '턱시도', focusStats: ['obedience', 'curiosity'], focusLabel: '순응 · 호기심', pitch: '단정하고 영리한 육성으로 「만능 균형냥」·「골목 탐정냥」에 유리해요.' },
  { breedId: 'brown_tabby', breedLabel: '갈색태비', focusStats: ['wild', 'stamina'], focusLabel: '야생 · 체력', pitch: '거친 골목 이벤트에 강해 「골목의 왕」·「무술 챔피언」 루트 공략을 추천해요.' },
  { breedId: 'black', breedLabel: '까망', focusStats: ['curiosity', 'wild'], focusLabel: '호기심 · 야생', pitch: '밤길 이벤트와 「자유로운 떠돌이」·「골목 탐정냥」 엔딩을 수집하기 좋아요.' },
  { breedId: 'white', breedLabel: '하양', focusStats: ['obedience', 'bond'], focusLabel: '순응 · 유대감', pitch: '단정한 애교와 계절 특별 앨범 수집에 잘 맞아요.' },
];

/** 기본 카탈로그(호환용 최소 목록 — 실제 화면은 ALBUM_CATALOG 74장을 넘긴다) */
export const DEFAULT_ALBUM_CATALOG = [
  { id: 'friend', title: '길냥이 친구', category: '외출', hint: '야생 300/500 이상이 되면', cond: { stat: { key: 'wild', min: 300 } } },
  { id: 'mood90', title: '골골송', category: '마음', hint: '기분 90 이상이 되면', cond: { stat: { key: 'mood', min: 90 } } },
  { id: 'clean92', title: '반짝이는 털', category: '마음', hint: '청결 92 이상이 되면', cond: { stat: { key: 'clean', min: 92 } } },
  { id: 'bond20', title: '첫 골골송', category: '마음', hint: '유대감 100 이상이 되면', cond: { stat: { key: 'bond', min: 100 } } },
  { id: 'bond45', title: '마음이 통한 날', category: '마음', hint: '유대감 225 이상이 되면', cond: { stat: { key: 'bond', min: 225 } } },
];

const NPC_BOND_THRESHOLD = 6; // album_rules.js 의 인연 카드 해금 기준과 같은 값
const DEFAULT_CLOSENESS = 0.4; // 스탯·수치와 무관한 조건(서사·돌발·엔딩 등)의 기본 근접도

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const STAT_FALLBACK = {
  obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대감', stamina: '체력', mood: '기분', clean: '청결', full: '배부름',
  fish: '생선가게 인연', conv: '편의점 인연', lot: '공터 인연', roof: '지붕 인연', vet: '수의사 인연',
};

/**
 * 카드 1장의 근접도 — cond(v2 현행 키) 또는 requirements(구형) 모두 읽는다.
 * @param {object} card { id, title, category, hint, cond?, requirements? }
 * @param {object} ctx { stats:{...}, npcBond:{...}, week, outingCount, manualGreat, decorCount }
 */
export function calcCardCloseness(card, ctx = {}) {
  const stats = ctx.stats || {};
  const gaps = [];
  const cond = card.cond && typeof card.cond === 'object' ? card.cond : null;
  const reqs = card.requirements && typeof card.requirements === 'object' ? card.requirements : null;
  const ratios = [];

  if (cond) {
    if (cond.stat && typeof cond.stat.min === 'number') {
      const key = cond.stat.key;
      const cur = Number(stats[key]) || 0;
      const target = Math.max(1, Number(cond.stat.min) || 1);
      ratios.push(Math.min(1, Math.max(0, cur / target)));
      if (cur < target) gaps.push({ stat: key, current: cur, target, diff: Math.ceil(target - cur) });
    } else if (cond.stat && typeof cond.stat.max === 'number') {
      ratios.push(0.5); // '피로 낮음' 같은 상한 조건은 고정 근접도
    } else if (cond.npcBond) {
      const cur = Number((ctx.npcBond || {})[cond.npcBond]) || 0;
      const target = NPC_BOND_THRESHOLD;
      ratios.push(Math.min(1, Math.max(0, cur / target)));
      if (cur < target) gaps.push({ stat: cond.npcBond, current: cur, target, diff: target - cur });
    } else if (typeof cond.outingCount === 'number') {
      const cur = Number(ctx.outingCount) || 0;
      const target = Math.max(1, cond.outingCount);
      ratios.push(Math.min(1, Math.max(0, cur / target)));
      if (cur < target) gaps.push({ stat: 'outingCount', current: cur, target, diff: target - cur });
    } else if (typeof cond.manualGreat === 'number') {
      const cur = Number(ctx.manualGreat) || 0;
      const target = Math.max(1, cond.manualGreat);
      ratios.push(Math.min(1, Math.max(0, cur / target)));
      if (cur < target) gaps.push({ stat: 'manualGreat', current: cur, target, diff: target - cur });
    } else if (typeof cond.week === 'number') {
      const cur = Number(ctx.week) || 1;
      ratios.push(Math.min(1, Math.max(0, cur / Math.max(1, cond.week))));
    } else if (typeof cond.decorCount === 'number') {
      const cur = Number(ctx.decorCount) || 0;
      ratios.push(Math.min(1, Math.max(0, cur / Math.max(1, cond.decorCount))));
    } else if (cond.decor) {
      const cur = Array.isArray(ctx.placedProps) && ctx.placedProps.includes(cond.decor) ? 1 : 0;
      ratios.push(cur ? 1 : 0.35);
    } else {
      ratios.push(DEFAULT_CLOSENESS);
    }
  } else if (reqs) {
    const keys = Object.keys(reqs);
    if (!keys.length) {
      ratios.push(0.5);
    } else {
      for (const key of keys) {
        const target = Math.max(1, Number(reqs[key]) || 1);
        const cur = Number(stats[key]) || 0;
        ratios.push(Math.min(1, Math.max(0, cur / target)));
        if (cur < target) gaps.push({ stat: key, current: cur, target, diff: Math.ceil(target - cur) });
      }
    }
  } else {
    ratios.push(0.5);
  }

  gaps.sort((a, b) => a.diff - b.diff);
  return {
    score: ratios.reduce((a, b) => a + b, 0) / Math.max(1, ratios.length),
    gaps,
  };
}

export function analyzeAlbumAndNextRun({
  collectedIds = [],
  currentStats = {},
  currentBreed = '',
  catalog = DEFAULT_ALBUM_CATALOG,
  context = {},
} = {}) {
  const collectedSet = new Set(collectedIds);
  const uncollected = catalog.filter((item) => item && !collectedSet.has(item.id));
  const ctx = {
    stats: currentStats,
    npcBond: context.npcBond || {},
    week: context.week || 1,
    outingCount: context.outingCount || 0,
    manualGreat: context.manualGreat || 0,
    decorCount: context.decorCount || 0,
    placedProps: context.placedProps || [],
  };

  // 아깝게 놓친 카드 TOP 3 (달성률 높은 순 · 같으면 목록 순서 유지)
  const scoredMissed = uncollected
    .map((card) => {
      const { score, gaps } = calcCardCloseness(card, ctx);
      return { ...card, closenessPercent: Math.round(score * 100), gaps };
    })
    .sort((a, b) => b.closenessPercent - a.closenessPercent);

  const missedTop3 = scoredMissed.slice(0, 3);

  // 다음 회차 추천 품종 (현재 품종 제외 + 미획득 카드의 부족 스탯 가중치에 가장 잘 맞는 품종)
  const neededStatWeights = {};
  for (const card of scoredMissed.slice(0, 12)) {
    for (const gap of card.gaps) {
      neededStatWeights[gap.stat] = (neededStatWeights[gap.stat] || 0) + 1;
    }
  }

  const candidateBreeds = BREED_RECOMMENDATIONS.filter(
    (b) => b.breedId !== currentBreed && b.breedLabel !== currentBreed
  );
  const pool = candidateBreeds.length ? candidateBreeds : BREED_RECOMMENDATIONS;
  let bestBreed = pool[0];
  let bestBreedScore = -1;
  for (const breed of pool) {
    const matchScore = breed.focusStats.reduce((sum, s) => sum + (neededStatWeights[s] || 0), 0);
    if (matchScore > bestBreedScore) {
      bestBreedScore = matchScore;
      bestBreed = breed;
    }
  }

  const targetCard = missedTop3[0] || null;
  const gapText = targetCard && targetCard.gaps && targetCard.gaps.length
    ? ` (부족: ${targetCard.gaps.slice(0, 2).map((g) => `${STAT_FALLBACK[g.stat] || g.stat} +${g.diff}`).join(' · ')})`
    : '';
  return {
    collectedCount: collectedSet.size,
    totalCount: catalog.length,
    missedTop3,
    nextRunRecommendation: {
      breedId: bestBreed.breedId,
      breedLabel: bestBreed.breedLabel,
      focusLabel: bestBreed.focusLabel,
      reason: bestBreed.pitch + (targetCard ? ` 다음 회차 목표: 「${targetCard.title}」${gapText}` : ''),
      targetCardTitle: targetCard ? targetCard.title : null,
    },
  };
}

export function renderAlbumHintCardHTML(input = {}) {
  const result = analyzeAlbumAndNextRun(input);

  const missedHtml = result.missedTop3.length
    ? result.missedTop3
        .map(
          (item, idx) => `
      <li class="acm-hint-item" style="padding:10px 12px;border-radius:10px;background:#fffdf8;border:1px solid #eadfcd;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="font-size:14px;color:#3b2f26;">${idx + 1}. ${escapeHtml(item.title)}</strong>
          <span style="font-size:12px;color:#a36b4f;font-weight:700;">근접도 ${item.closenessPercent}%</span>
        </div>
        <p style="margin:0;font-size:12px;line-height:1.45;color:#665649;">${escapeHtml(item.hint || '')}</p>
      </li>`
        )
        .join('')
    : `<p style="margin:0;font-size:13px;color:#665649;">모든 앨범 카드를 수집했습니다! 🐾</p>`;

  const rec = result.nextRunRecommendation;

  return `
  <section class="acm-hint-card" style="max-width:358px;margin:0 auto;padding:16px;border-radius:16px;background:#f8f1e3;border:1px solid #e2d4bd;font-family:'Apple SD Gothic Neo','Noto Sans KR',sans-serif;box-sizing:border-box;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3 style="margin:0;font-size:15px;color:#3b2f26;">아깝게 놓친 앨범 TOP 3</h3>
      <span style="font-size:12px;color:#8b735b;">${result.collectedCount} / ${result.totalCount} 수집</span>
    </div>
    <ul style="list-style:none;padding:0;margin:0 0 14px 0;">
      ${missedHtml}
    </ul>
    <div style="padding:12px;border-radius:12px;background:#efe4cf;">
      <div style="font-size:12px;font-weight:700;color:#8b5e3c;margin-bottom:4px;">다음 회차 추천</div>
      <div style="font-size:14px;font-weight:700;color:#3b2f26;margin-bottom:4px;">
        ${escapeHtml(rec.breedLabel)} · ${escapeHtml(rec.focusLabel)} 육성
      </div>
      <p style="margin:0;font-size:12px;line-height:1.45;color:#5c4d41;">${escapeHtml(rec.reason)}</p>
    </div>
  </section>`;
}

export default {
  DEFAULT_ALBUM_CATALOG,
  BREED_RECOMMENDATIONS,
  calcCardCloseness,
  analyzeAlbumAndNextRun,
  renderAlbumHintCardHTML,
};
