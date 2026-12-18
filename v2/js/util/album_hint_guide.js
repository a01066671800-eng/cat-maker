// album_hint_guide.js — 놓친 앨범 TOP3 · 다음 회차 추천 (대선(@daeseon9)님 비서 모듈 원문)
// album_hint_guide.js
// 미획득 앨범 TOP 3 힌트 및 다음 회차 품종/육성 추천 모듈 (ES Module)

export const DEFAULT_ALBUM_CATALOG = [
  {
    id: 'ending_legend',
    title: '길 위의 전설',
    category: '엔딩',
    hint: '체력과 민첩, 용기를 고르게 키우며 4차 평가전까지 흔들림 없이 완주해 보세요.',
    requirements: { agility: 70, courage: 65, stamina: 60 },
  },
  {
    id: 'ending_alley_boss',
    title: '골목의 대장',
    category: '엔딩',
    hint: '용기와 사교성(친화)을 높이고 골목 대결/평가전에서 주도적인 선택을 이어가 보세요.',
    requirements: { courage: 75, charm: 55, agility: 55 },
  },
  {
    id: 'ending_hideout_king',
    title: '아지트의 왕',
    category: '엔딩',
    hint: '아지트 휴식과 청결·안정감을 충분히 챙기며 나만의 안식처를 가꿔 보세요.',
    requirements: { clean: 70, stamina: 65, charm: 50 },
  },
  {
    id: 'ending_starlight',
    title: '별빛 산책자',
    category: '엔딩',
    hint: '밤 시간대 탐험과 지혜·민첩을 높이면 지붕 위 고요한 밤산책에 닿을 수 있어요.',
    requirements: { wisdom: 70, agility: 60, clean: 50 },
  },
  {
    id: 'ending_town_star',
    title: '동네 명물',
    category: '엔딩',
    hint: '인간친화와 매력을 집중적으로 올려 동네 사람들의 사랑을 받아 보세요.',
    requirements: { humanBond: 75, charm: 70 },
  },
  {
    id: 'special_first_snow',
    title: '겨울 첫눈 맞기',
    category: '계절 특별',
    hint: '겨울(40주 이후)에 야외 활동과 호기심(지혜)이 충분하면 첫눈 장면을 만날 수 있어요.',
    requirements: { wisdom: 45, stamina: 45 },
  },
  {
    id: 'special_cherry_walk',
    title: '벚꽃길 산책',
    category: '계절 특별',
    hint: '봄 시즌에 컨디션과 매력이 높을 때 외출/산책 이벤트를 놓치지 마세요.',
    requirements: { charm: 45, clean: 40 },
  },
  {
    id: 'special_grandma',
    title: '단골 할머니와의 재회',
    category: '특별 인연',
    hint: '인간친화를 꾸준히 쌓아 골목 어르신과의 인연을 이어가 보세요.',
    requirements: { humanBond: 60, charm: 50 },
  },
];

export const BREED_RECOMMENDATIONS = [
  { breedId: 'calico', breedLabel: '삼색이', focusStats: ['charm', 'humanBond'], focusLabel: '매력 · 인간친화', pitch: '동네 사람들과 정을 나누는 「동네 명물」 루트에 잘 어울려요.' },
  { breedId: 'cheese', breedLabel: '치즈태비', focusStats: ['humanBond', 'stamina'], focusLabel: '체력 · 친화력', pitch: '사계절을 넉넉히 버티며 「아지트의 왕」·「단골 할머니」 인연을 모으기 좋아요.' },
  { breedId: 'mackerel', breedLabel: '고등어태비', focusStats: ['agility', 'courage'], focusLabel: '민첩 · 용기', pitch: '평가전과 사냥 미니게임으로 「길 위의 전설」을 노리기 제격이에요.' },
  { breedId: 'tuxedo', breedLabel: '턱시도', focusStats: ['clean', 'wisdom'], focusLabel: '청결 · 지혜', pitch: '단정하고 영리한 육성으로 「별빛 산책자」 엔딩에 유리해요.' },
  { breedId: 'brown_tabby', breedLabel: '갈색태비', focusStats: ['courage', 'stamina'], focusLabel: '용기 · 생존력', pitch: '거친 골목 이벤트에 강해 「골목의 대장」 루트 공략을 추천해요.' },
  { breedId: 'black', breedLabel: '까망', focusStats: ['wisdom', 'agility'], focusLabel: '지혜 · 밤산책', pitch: '밤길 이벤트와 「별빛 산책자」 희귀 장면을 수집하기 좋아요.' },
  { breedId: 'white', breedLabel: '하양', focusStats: ['clean', 'charm'], focusLabel: '청결 · 매력', pitch: '몸단장과 벚꽃·첫눈 같은 계절 특별 앨범 수집에 잘 맞아요.' },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function calcCardCloseness(card, currentStats) {
  const reqs = card.requirements || {};
  const keys = Object.keys(reqs);
  if (keys.length === 0) return { score: 0.5, gaps: [] };

  let ratioSum = 0;
  const gaps = [];

  for (const key of keys) {
    const target = Number(reqs[key]) || 1;
    const current = Number(currentStats[key]) || 0;
    const ratio = Math.min(1, Math.max(0, current / target));
    ratioSum += ratio;
    if (current < target) {
      gaps.push({ stat: key, current, target, diff: Math.ceil(target - current) });
    }
  }

  gaps.sort((a, b) => a.diff - b.diff);
  return {
    score: ratioSum / keys.length,
    gaps,
  };
}

export function analyzeAlbumAndNextRun({
  collectedIds = [],
  currentStats = {},
  currentBreed = '',
  catalog = DEFAULT_ALBUM_CATALOG,
} = {}) {
  const collectedSet = new Set(collectedIds);
  const uncollected = catalog.filter((item) => !collectedSet.has(item.id));

  // 아깝게 놓친 카드 TOP 3 (달성률 높은 순)
  const scoredMissed = uncollected
    .map((card) => {
      const { score, gaps } = calcCardCloseness(card, currentStats);
      return {
        ...card,
        closenessPercent: Math.round(score * 100),
        gaps,
      };
    })
    .sort((a, b) => b.closenessPercent - a.closenessPercent);

  const missedTop3 = scoredMissed.slice(0, 3);

  // 다음 회차 추천 품종/육성 방향 (현재 품종 제외 + 미획득 카드 핵심 스탯과 가장 잘 맞는 품종 우선)
  const neededStatWeights = {};
  for (const card of scoredMissed.slice(0, 5)) {
    for (const gap of card.gaps) {
      neededStatWeights[gap.stat] = (neededStatWeights[gap.stat] || 0) + 1;
    }
  }

  const candidateBreeds = BREED_RECOMMENDATIONS.filter(
    (b) => b.breedId !== currentBreed && b.breedLabel !== currentBreed
  );

  let bestBreed = candidateBreeds[0] || BREED_RECOMMENDATIONS[0];
  let bestBreedScore = -1;

  for (const breed of candidateBreeds) {
    const matchScore = breed.focusStats.reduce((sum, s) => sum + (neededStatWeights[s] || 0), 0);
    if (matchScore > bestBreedScore) {
      bestBreedScore = matchScore;
      bestBreed = breed;
    }
  }

  return {
    collectedCount: collectedSet.size,
    totalCount: catalog.length,
    missedTop3,
    nextRunRecommendation: {
      breedId: bestBreed.breedId,
      breedLabel: bestBreed.breedLabel,
      focusLabel: bestBreed.focusLabel,
      reason: bestBreed.pitch,
      targetCardTitle: missedTop3[0]?.title || null,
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
        <p style="margin:0;font-size:12px;line-height:1.45;color:#665649;">${escapeHtml(item.hint)}</p>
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
  analyzeAlbumAndNextRun,
  renderAlbumHintCardHTML,
};
