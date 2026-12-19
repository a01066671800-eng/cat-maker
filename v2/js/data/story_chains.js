// 연속 서사 8세트 — 기존 5세트(story_chains_data.js) + 확장 3세트(narrative_expansion.js)를
// 주차·플래그에 맞춰 꺼내는 층.
import { STORY_EVENT_CHAINS as BASE_CHAINS } from './story_chains_data.js';
import { STORY_EVENT_CHAINS_EXTRA } from './narrative_expansion.js';

/** 기존 5세트 + 확장 3세트 = 8세트 */
export const STORY_EVENT_CHAINS = [...BASE_CHAINS, ...STORY_EVENT_CHAINS_EXTRA];
export { STORY_EVENT_CHAINS_EXTRA };

export function chainById(id) {
  return STORY_EVENT_CHAINS.find((c) => c.chainId === id) || null;
}

function inRange(step, week) {
  const [a, b] = step.triggerWeekRange || [1, 52];
  // v2.4 P0-4 — 한 주에 강제 연쇄 1개만 열리므로, 정해진 창(triggerWeekRange)을 놓친 단계는
  //   다음 빈 주에 이어서 연다 (창이 열린 뒤 적어도 한 번은 반드시 열리도록).
  return week >= a;
}

/** 이번 주에 열릴 연속 서사 단계 전부 (같은 주에 여러 체인이 시작될 수 있다) */
export function dueChainSteps(state) {
  const flags = state.storyFlags || {};
  const done = state.doneSteps || [];
  const found = [];
  for (const chain of STORY_EVENT_CHAINS) {
    for (const step of chain.steps) {
      if (done.includes(step.id)) continue;
      if (!inRange(step, state.week)) continue;
      if (step.requiredFlag && !flags[step.requiredFlag]) continue;
      found.push({ chain, step });
    }
  }
  found.sort((x, y) => x.step.step - y.step.step || x.step.triggerWeekRange[0] - y.step.triggerWeekRange[0]);
  return found;
}

/** 이번 주에 열릴 연속 서사 단계 (가장 이른 것 하나) */
export function dueChainStep(state) {
  return dueChainSteps(state)[0] || null;
}

/** 다음에 열릴 단계(아직 주차가 안 된 것) — '예고' 표시용 */
export function upcomingChainStep(state) {
  const flags = state.storyFlags || {};
  const done = state.doneSteps || [];
  let best = null;
  for (const chain of STORY_EVENT_CHAINS) {
    for (const step of chain.steps) {
      if (done.includes(step.id)) continue;
      if (step.requiredFlag && !flags[step.requiredFlag]) continue;
      if (!best || step.triggerWeekRange[0] < best.step.triggerWeekRange[0]) best = { chain, step };
    }
  }
  return best;
}

/** 단계 진행 상황 요약 (앨범·의뢰 화면에 보여 준다) */
export function chainProgress(state) {
  const done = state.doneSteps || [];
  return STORY_EVENT_CHAINS.map((chain) => ({
    chainId: chain.chainId,
    title: chain.chainTitle,
    done: chain.steps.filter((s) => done.includes(s.id)).length,
    total: chain.steps.length,
  }));
}
