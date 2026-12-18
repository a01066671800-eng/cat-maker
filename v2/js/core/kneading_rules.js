// kneading_rules.js — 꾹꾹이 2종 · 눈키스(Slow Blink) 이벤트의 v2 발동 조건 어댑터
//   모듈의 stageRange(kitten/juvenile/adult/master)·timeOfDay(evening)·weatherOrMood(rain/tired_night)를
//   v2 성장 단계(baby/kitten/juvenile/adult)·시간대(morning/afternoon/night)·날씨(sunny/cloudy/rainy/snowy)에 맞춘다.
import { EVENT_FIRST_KNEADING, EVENT_HEALING_KNEADING, EVENT_SLOW_BLINK_KISS } from '../data/kneading_events_data.js';

export const KNEADING_EVENTS = [EVENT_FIRST_KNEADING, EVENT_HEALING_KNEADING, EVENT_SLOW_BLINK_KISS];

export function kneadingEventById(id) {
  return KNEADING_EVENTS.find((e) => e.id === id) || null;
}

/** v2 성장 단계 id → 모듈 stageRange 이름 */
function stageAliases(stageId) {
  if (stageId === 'baby') return ['kitten', 'baby'];
  if (stageId === 'kitten') return ['kitten'];
  // v2 17~34주 juvenile 은 모듈의 juvenile(첫 꾹꾹이·눈키스) 과 adult(27주+ 힐링 꾹꾹이) 양쪽에 걸친다
  if (stageId === 'juvenile') return ['juvenile', 'adult'];
  return ['adult', 'master'];
}

/**
 * 지금 상태·행동에서 발동할 꾹꾹이/눈키스 이벤트 1종.
 * @param {object} state v2 엔진 상태
 * @param {{ action?: string, stageId?: string, phase?: string, weather?: string }} ctx
 */
export function matchKneadingEvent(state, ctx = {}) {
  const flags = state.storyFlags || {};
  const week = state.week || 1;
  const bond = state.stats?.bond || 0;
  const stageId = ctx.stageId || 'kitten';
  const aliases = stageAliases(stageId);
  const phase = ctx.phase || 'morning';
  const weather = ctx.weather || 'sunny';
  // 모듈의 evening(저녁 노을)은 v2 afternoon(낮·노을) 과 night 둘 다로 본다. 단, '저녁' 느낌은 afternoon 우선
  const isEvening = phase === 'afternoon' || phase === 'night';

  // 1) 첫 꾹꾹이 — 4~24주, 새끼/청소년기, 유대 125+
  if (
    week >= (EVENT_FIRST_KNEADING.minWeek || 4) &&
    week <= (EVENT_FIRST_KNEADING.maxWeek || 24) &&
    aliases.some((a) => EVENT_FIRST_KNEADING.stageRange.includes(a)) &&
    bond >= (EVENT_FIRST_KNEADING.triggerCondition?.minBond || 0) &&
    !flags.first_kneading_seen
  ) {
    return EVENT_FIRST_KNEADING;
  }

  // 2) 눈키스 — 16주+, 유대 325+, 저녁(노을/밤) 아지트
  if (
    week >= (EVENT_SLOW_BLINK_KISS.minWeek || 16) &&
    aliases.some((a) => EVENT_SLOW_BLINK_KISS.stageRange.includes(a)) &&
    bond >= (EVENT_SLOW_BLINK_KISS.triggerCondition?.minBond || 0) &&
    isEvening &&
    !flags.slow_blink_kiss_seen
  ) {
    return EVENT_SLOW_BLINK_KISS;
  }

  // 3) 힐링 꾹꾹이 — 27주+, 유대 350+, 비 오는 날 또는 지친 밤(체력 55 이하)
  const weatherOrMood = weather === 'rainy' || (phase === 'night' && (state.stats?.stamina || 0) <= 55);
  if (
    week >= (EVENT_HEALING_KNEADING.minWeek || 27) &&
    aliases.some((a) => EVENT_HEALING_KNEADING.stageRange.includes(a)) &&
    bond >= (EVENT_HEALING_KNEADING.triggerCondition?.minBond || 0) &&
    weatherOrMood &&
    !flags.healing_kneading_seen
  ) {
    return EVENT_HEALING_KNEADING;
  }
  return null;
}

export default { KNEADING_EVENTS, kneadingEventById, matchKneadingEvent };
