// '희귀 순간' 히든 스냅 12종 — rare_moments_data.js 의 계절·날씨·시간대·지역 키를
// v2 의 7개 지역 · weather(sunny/cloudy/rainy/snowy) · phase(morning/afternoon/night) 로 옮겨 판정한다.
// v4.2.4 — 고양이 액세서리 시스템 제거: 액세서리 조건은 더 이상 해금을 막지 않는다 (계절·날씨·시간·지역만 본다).
import { RARE_MOMENTS, checkRareMoments } from '../data/rare_moments_data.js';

export { RARE_MOMENTS, checkRareMoments };

/** 모듈 location → v2 지역 노드 id */
export const RARE_LOCATION_MAP = {
  park: 'vacant_lot',
  school_gate: 'vacant_lot',
  hanok_teahouse: 'teahouse',
  breakwater: 'seaside',
  convenience_store: 'convenience',
  market: 'alley',
  back_alley: 'tiled_roof',
  vet_clinic: 'mountain_pavilion',
};

/** 모듈 weather → v2 weather */
export const RARE_WEATHER_MAP = {
  clear: 'sunny',
  rain: 'rainy',
  cloudy: 'cloudy',
  snow: 'snowy',
};

/** 모듈 timeOfDay → v2 phase id (v2 는 낮/노을을 afternoon 하나로 쓴다) */
export const RARE_TIME_MAP = {
  morning: 'morning',
  afternoon: 'afternoon',
  evening: 'afternoon',
  night: 'night',
};

/** 모듈 condition 한 개를 v2 키의 조건으로 변환 (액세서리 조건은 무시) */
export function toV2RareCondition(cond = {}) {
  return {
    season: cond.season || null,
    weather: cond.weather ? RARE_WEATHER_MAP[cond.weather] || cond.weather : null,
    timeOfDay: cond.timeOfDay ? RARE_TIME_MAP[cond.timeOfDay] || cond.timeOfDay : null,
    location: cond.location ? RARE_LOCATION_MAP[cond.location] || cond.location : null,
  };
}

/** 지금 상태에서 좋아요·해금된 것을 뺀, 조건을 만족하는 희귀 순간 목록 */
export function matchRareMoments(state = {}, nodeId, seasonId, phaseId) {
  const unlocked = Array.isArray(state.rareMomentsUnlocked) ? state.rareMomentsUnlocked : [];
  return RARE_MOMENTS.filter((moment) => {
    if (unlocked.includes(moment.id)) return false;
    const c = toV2RareCondition(moment.condition || {});
    if (c.season && c.season !== seasonId) return false;
    if (c.weather && c.weather !== state.weather) return false;
    if (c.timeOfDay && c.timeOfDay !== phaseId) return false;
    if (c.location && c.location !== nodeId) return false;
    return true;
  });
}

/** 잠긴 희귀 순간 카드에 보여 줄 조건 요약 (참고용) */
export function rareConditionSummary(moment) {
  const c = toV2RareCondition(moment.condition || {});
  const seasonName = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' }[c.season] || '';
  const weatherName = { sunny: '맑음', cloudy: '흐림', rainy: '비', snowy: '눈' }[c.weather] || '';
  const timeName = { morning: '아침', afternoon: '낮', night: '밤' }[c.timeOfDay] || '';
  const nodeName = {
    alley: '골목길',
    convenience: '편의점 앞',
    vacant_lot: '공터',
    tiled_roof: '기와지붕',
    mountain_pavilion: '뒷산 정자',
    teahouse: '한옥 찻집 앞',
    seaside: '바닷가 방파제',
  }[c.location] || '';
  return [seasonName, weatherName, timeName, nodeName].filter(Boolean).join(' · ');
}

export default { RARE_MOMENTS, checkRareMoments, toV2RareCondition, matchRareMoments, rareConditionSummary };
