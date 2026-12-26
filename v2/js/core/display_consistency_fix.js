// v2.5 P1 — 표시 불일치 전수 제거 (대선(@daeseon9)님 비서 모듈을 v2 상태·데이터에 맞춰 적용)
//
//  1) 도감·업적 해금 조건에 evt_catgrass_planted 같은 개발용 ID 가 보이지 않도록 한글 라벨로 바꾼다.
//  2) 오타를 정리하고, 주간 정산 문구·수치가 실제 반영값과 100% 같은지 검사한다.
//  3) '새 고양이 시작' 과 '전체 초기화' 확인창이 같은 보존 수량 계산 함수를 쓴다.
//  4) 낮잠 버튼 라벨에 (행동력 1 소모) 를 명시한다.
//  5) 갈색 태비·어린 고양이(성장 단계) 등 모든 품종에서 다른 품종 그림으로 넘어가는 fallback 을 막고,
//     전용 컷이 없으면 내 품종 스프라이트 + 계절 배경 합성으로 표시한다.
import { BREEDS, breedById } from '../data/breeds.js';
import { ENDINGS, ENDING_IDS } from '../data/endings_data.js';
// v3.6 — 앨범/엔딩 총 개수 단일 소스 (하드코딩 72/12 제거)
import { ALBUM_CATALOG } from '../data/album_catalog.js';

/* 1) 도감·업적 해금 조건 개발용 ID → 자연스러운 한글 라벨 */
export const UNLOCK_CONDITION_LABELS = Object.freeze({
  evt_catgrass_planted: '아지트에 캣그라스 화분을 심어 주기',
  evt_feeder_helper: '동네 길냥이 급식소를 돌봐 주기',
  evt_first_kneading: '고양이의 첫 꾹꾹이를 만나기',
  evt_healing_kneading: '지친 밤 따뜻한 꾹꾹이로 위로받기',
  evt_slow_blink_kiss: '눈인사(눈키스)로 마음을 나누기',
  evt_silver_mane_met: '전설의 길냥이 〈은빛 갈기〉와 마주치기',
  evt_bella_met: '산책 나온 집냥이 〈벨라〉와 인사 나누기',
  evt_snow_blizzard_shelter: '함박눈 특보 날 아지트에서 무사히 버티기',
  evt_autumn_festival: '가을 골목 축제에 참여하기',
  evt_spring_flower_nap: '봄날 꽃잎 아래 낮잠 자기',
  evt_summer_rain_puddle: '여름 소나기 처마 밑에서 비 피하기',
  evt_winter_warm_stove: '겨울 한파 속 따뜻한 불가에서 몸 녹이기',
  evt_healing_purr: '아픈 날의 수호자 이벤트로 깊은 유대감 나누기',
  evt_leaf_gift: '고양이가 물어다 준 나뭇잎 선물 간직하기',
  evt_pressed_leaf: '책갈피에 넣어 둔 나뭇잎 간직하기',
  evt_vacuum_captain: '배달 로봇에 올라탄 고양이 포착하기',
});

const PLACE_LABELS = Object.freeze({
  market: '골목길',
  alley: '골목길',
  conv: '편의점 앞',
  convenience: '편의점 앞',
  hospital: '뒷산 정자',
  vacant_lot: '공터',
  lot: '공터',
  tiled_roof: '기와지붕',
  roof: '기와지붕',
  mountain_pavilion: '뒷산 정자',
  teahouse: '한옥 찻집 앞',
  seaside: '바닷가 방파제',
});

const STAT_LABELS = Object.freeze({
  bond: '유대감',
  obedience: '순응',
  wild: '야생',
  curiosity: '호기심',
  stamina: '체력',
});

const SEASON_LABELS = Object.freeze({ spring: '봄', summer: '여름', autumn: '가을', fall: '가을', winter: '겨울' });

/** 품종 id → 표시 이름 (brown_tabby · 어린 성장 단계 모두 포함) */
export function breedLabelOf(breedId) {
  const b = BREEDS.find((x) => x.id === breedId || x.sprite === breedId || x.artSuffix === breedId);
  return b ? b.label : null;
}

/** 해금 조건 문자열 하나를 플레이어용 한글 문장으로 바꾼다. 개발용 ID 는 절대 그대로 내보내지 않는다. */
export function formatUnlockCondition(rawCondition) {
  if (!rawCondition || rawCondition === 'always') return '';
  const c = String(rawCondition).trim();
  let m;
  if ((m = c.match(/^stats\.(\w+)\s*>=\s*(\d+)$/))) {
    return `${STAT_LABELS[m[1]] || '성장 수치'} ${m[2]} 이상`;
  }
  if ((m = c.match(/^week\s*>=\s*(\d+)$/))) return `${m[1]}주차 이상`;
  if ((m = c.match(/^season\s*===\s*(\w+)$/))) return `${SEASON_LABELS[m[1]] || '계절'} 계절`;
  if ((m = c.match(/^flag:\s*(.+)$/))) {
    const key = m[1].trim();
    if (UNLOCK_CONDITION_LABELS[key]) return UNLOCK_CONDITION_LABELS[key];
    if (/^(evt|ach|end|quest|dream|enc)_/i.test(key)) return '골목에서 특별한 경험을 함께 나누기';
    return key;
  }
  if ((m = c.match(/^breed\s*===\s*(\w+)$/))) {
    const label = breedLabelOf(m[1]);
    return `${label || '선택한 품종'}로 키우기`;
  }
  if ((m = c.match(/^visited:\s*(.+)$/))) {
    const key = m[1].trim();
    return `${PLACE_LABELS[key] || '동네 한 곳'}에 다녀오기`;
  }
  if ((m = c.match(/^ending:\s*(.+)$/))) {
    const eid = m[1].trim();
    const title = ENDINGS[eid]?.title;
    return title ? `엔딩 「${title}」 보기` : '특별한 엔딩 보기';
  }
  if ((m = c.match(/^meta\.totalClears\s*>=\s*(\d+)$/))) return `엔딩 ${m[1]}회 이상 보기`;
  if (/^[a-z_]+$/i.test(c)) return '골목 생활을 이어가며 조건 채우기';
  return c;
}

/* 2) 오타 정리 & 주간 정산 문구 = 실제 반영 수치 100% 일치 검증 */
const TYPO_REPLACEMENTS = [
  ['됬', '됐'],
  ['햇어요', '했어요'],
  ['갯수', '개수'],
  ['엽젼', '엽전'],
  ['행돌력', '행동력'],
  ['갈색태비', '갈색 태비'],
  ['고등어태비', '고등어 태비'],
  ['순종도', '순응'],
  ['야생성', '야생'],
  ['유대감(bond)', '유대감'],
  ['순응(obedience)', '순응'],
  ['야생(wild)', '야생'],
  ['호기심(curiosity)', '호기심'],
  ['보유 골드', '보유 엽전'],
  ['골드', '엽전'],
  ['10,000G', '10,000🪙'],
  ['100G', '100🪙'],
];

export function sanitizeDisplayText(text = '') {
  let out = String(text);
  for (const [wrong, right] of TYPO_REPLACEMENTS) out = out.split(wrong).join(right);
  return out.replace(/\s{2,}/g, ' ').trim();
}

export const SETTLE_STAT_LABELS = Object.freeze({
  coins: '엽전',
  stamina: '체력',
  mood: '기분',
  bond: '유대감',
  wild: '야생',
  obedience: '순응',
  curiosity: '호기심',
  full: '배부름',
  clean: '청결',
  health: '건강',
});

/**
 * 정산 문구에 적힌 수치(예: '엽전 +3')와 실제 반영된 actualDelta 가 같은지 검사한다.
 * 문구가 숫자를 적지 않으면 문구 자체는 통과로 보고, 실제 값으로 요약 줄을 만들어 준다.
 */
export function verifyWeeklySettleConsistency(settleText, actualDelta = {}) {
  const cleanedText = sanitizeDisplayText(settleText || '');
  const mismatches = [];
  for (const [key, label] of Object.entries(SETTLE_STAT_LABELS)) {
    const expected = actualDelta[key];
    if (typeof expected !== 'number') continue;
    const m = cleanedText.match(new RegExp(`${label}\\s*([+-]?\\d+)`));
    if (m && Number(m[1]) !== Math.round(expected)) {
      mismatches.push({ key, label, shown: Number(m[1]), expected: Math.round(expected) });
    }
  }
  const lines = Object.entries(SETTLE_STAT_LABELS)
    .filter(([key]) => typeof actualDelta[key] === 'number' && Math.round(actualDelta[key]) !== 0)
    .map(([key, label]) => {
      const v = Math.round(actualDelta[key]);
      return `${label} ${v > 0 ? `+${v}` : v}`;
    });
  return {
    ok: mismatches.length === 0,
    mismatches,
    text: cleanedText,
    verifiedDeltaText: lines.length ? lines.join(' · ') : '변동 없음',
  };
}

/* 3) '새 고양이 시작' vs '전체 초기화' 보존 수량 단일 계산 함수 */
export function getResetPreservationSummary(countsOrState = {}, mode = 'new_cat') {
  const src = countsOrState || {};
  const n = (v) => Math.max(0, Math.round(Number(v) || 0));
  const full = {
    albumCount: n(src.albumCount),
    albumTotal: n(src.albumTotal || ALBUM_CATALOG.length),
    codexCount: n(src.codexCount),
    codexTotal: n(src.codexTotal || 30),
    endingCount: n(src.endingCount),
    endingTotal: n(src.endingTotal || ENDING_IDS.length),
    achievementCount: n(src.achievementCount),
    titleCount: n(src.titleCount),
    currentWeek: n(src.currentWeek || 1),
    totalClears: n(src.totalClears),
  };
  if (mode === 'full_reset' || mode === 'wipe') {
    return {
      mode: 'full_reset',
      counts: { ...full, albumCount: 0, codexCount: 0, endingCount: 0, achievementCount: 0, titleCount: 0, totalClears: 0 },
      preserved: { albumCount: 0, codexCount: 0, endingCount: 0, achievementCount: 0, titleCount: 0, totalClears: 0 },
      deleted: { ...full },
      message: `전체 초기화를 진행하면 앨범 ${full.albumCount}장, 도감 ${full.codexCount}/${full.codexTotal}종, 엔딩 ${full.endingCount}종, 업적 ${full.achievementCount}개가 모두 삭제되어 0으로 돌아가며 되돌릴 수 없어요.`, 
    };
  }
  return {
    mode: 'new_cat',
    counts: full,
    preserved: {
      albumCount: full.albumCount,
      codexCount: full.codexCount,
      endingCount: full.endingCount,
      achievementCount: full.achievementCount,
      titleCount: full.titleCount,
      totalClears: full.totalClears,
    },
    deleted: { currentWeek: full.currentWeek },
    message: `앨범 ${full.albumCount}장, 도감 ${full.codexCount}/${full.codexTotal}, 엔딩 ${full.endingCount}종은 그대로 보존돼요. 현재 고양이의 52주 기록만 새로 시작해요.`,
  };
}

/* 4) 행동 버튼 라벨 단일화 — 숨은 비용 제거 */
export const ACTION_BUTTON_LABELS = Object.freeze({
  explore: '동네로 나가기 (행동력 1 소모)',
  nap: '낮잠 (행동력 1 소모)',
  groom: '빗질 (행동력 0 소모)',
  feed: '밥 주기',
  nextWeek: '이번 주 마무리',
});

/* 5) 품종 교차 fallback 원천 차단 — 전용 컷이 없으면 내 품종 스프라이트 + 계절 배경 합성 */
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export function normalizeSeasonKey(season) {
  const s = String(season || '').toLowerCase();
  if (s === '봄' || s === 'spring') return 'spring';
  if (s === '여름' || s === 'summer') return 'summer';
  if (s === '가을' || s === 'autumn' || s === 'fall') return 'autumn';
  if (s === '겨울' || s === 'winter') return 'winter';
  return 'spring';
}

/** 품종 스프라이트(내 품종 전용)와 계절 배경 경로 — assets/sprites · assets/art/bg 실제 파일 규칙 */
export function breedSpriteUrl(breedOrSuffix, cut = 'happy') {
  const b =
    BREEDS.find((x) => x.id === breedOrSuffix) ||
    BREEDS.find((x) => x.artSuffix === breedOrSuffix) ||
    BREEDS.find((x) => x.sprite === breedOrSuffix) ||
    null;
  if (!b) return null;
  const c = ['happy', 'sleepy', 'hungry', 'hunt', 'jump', 'angry'].includes(cut) ? cut : 'happy';
  return `assets/sprites/${b.sprite}_${c}.webp`;
}

export function seasonAlleyBgUrl(season) {
  const s = normalizeSeasonKey(season);
  return `assets/art/bg/bg_alley_${SEASONS.includes(s) ? s : 'spring'}.webp`;
}

/**
 * 장면 그림 선택 규칙 — 다른 품종 그림으로 넘어가지 않는다.
 * sceneAsset 이 현재 품종·계절과 정확히 맞을 때만 단독 삽화를 쓰고,
 * 아니면(또는 없으면) 내 품종 스프라이트 + 계절 골목 배경 합성을 돌려준다.
 */
export function resolveCatSceneVisual(sceneAsset = null, state = {}) {
  const breedId = state?.breedId || state?.breed || 'cheese';
  const breed = breedById(breedId) || BREEDS[0];
  const season = normalizeSeasonKey(state?.season);
  const cut = state?.cut || 'happy';
  const a = sceneAsset || null;
  const declaredBreed = a ? a.artSuffix || a.breed || null : null;
  const declaredSeason = a ? a.season || null : null;
  const breedOk = !declaredBreed || declaredBreed === 'all' || declaredBreed === breed.artSuffix || declaredBreed === breed.id;
  const seasonOk = !declaredSeason || declaredSeason === 'all' || declaredSeason === 'any' || normalizeSeasonKey(declaredSeason) === season;
  if (a && a.src && breedOk && seasonOk) {
    return { mode: 'illustration', src: a.src, breed: breed.id, artSuffix: breed.artSuffix, season };
  }
  return {
    mode: 'composite',
    spriteSrc: breedSpriteUrl(breed.id, cut),
    backgroundSrc: seasonAlleyBgUrl(season),
    breed: breed.id,
    artSuffix: breed.artSuffix,
    stage: state?.stage || null,
    season,
  };
}

export default {
  UNLOCK_CONDITION_LABELS,
  breedLabelOf,
  formatUnlockCondition,
  sanitizeDisplayText,
  verifyWeeklySettleConsistency,
  getResetPreservationSummary,
  ACTION_BUTTON_LABELS,
  normalizeSeasonKey,
  breedSpriteUrl,
  seasonAlleyBgUrl,
  resolveCatSceneVisual,
};
