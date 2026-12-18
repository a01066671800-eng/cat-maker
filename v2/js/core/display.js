// v2.3 — 화면 표기 단일 소스 (계절 아이콘 · 특수 기상 우선 날씨 표기)
import { SPECIAL_WEATHERS } from '../data/weather_events_data.js';

export const SEASON_ICON = { spring: '🌸', summer: '🌿', autumn: '🍁', winter: '❄️' };
export const SEASON_NAME = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };

export function seasonIcon(seasonId) {
  return SEASON_ICON[seasonId] || '🐾';
}

export function seasonBadge(seasonId) {
  return `${seasonIcon(seasonId)} ${SEASON_NAME[seasonId] || ''}`.trim();
}

const BASE_WEATHER = {
  sunny: { icon: '☀️', label: '맑음', text: '맑음 — 탐험 체력 소모가 적고 좋은 인연이 잘 열립니다.' },
  cloudy: { icon: '☁️', label: '흐림', text: '흐림 — 무난한 하루. 숨은 보물을 노려 보세요.' },
  rainy: { icon: '🌧️', label: '비', text: '비 — 비 오는 날에만 열리는 인연이 있습니다. 체력 소모가 조금 큽니다.' },
  snowy: { icon: '❄️', label: '눈', text: '눈 — 겨울 풍경과 첫눈 이벤트. 체력 관리에 주의하세요.' },
};

/**
 * 지금 화면에 보여 줄 날씨 — 특수 기상 특보(함박눈 등)가 있으면 기본 날씨보다 우선한다.
 * @returns {{icon:string,label:string,text:string,special:boolean,specialId?:string}}
 */
export function weatherDisplay(state = {}) {
  const sw = state.specialWeather ? SPECIAL_WEATHERS.find((w) => w.id === state.specialWeather) : null;
  if (sw) {
    return {
      icon: sw.emoji || '🌨️',
      label: sw.title || '특보',
      text: `${sw.title} 특보 — ${sw.desc || ''}`.trim(),
      special: true,
      specialId: sw.id,
    };
  }
  const w = BASE_WEATHER[state.weather] || { icon: '🌤️', label: '고요한 하루', text: '고요한 하루입니다.' };
  return { ...w, special: false };
}

export default { SEASON_ICON, SEASON_NAME, seasonIcon, seasonBadge, weatherDisplay };
