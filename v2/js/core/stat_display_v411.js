// stat_display_v411.js — v4.1.1 상한 도달 능력치의 '증가 표시' 숨김 공용 헬퍼
//   · 유대 500 · 순응/야생/호기심 500 · 체력/기분/배부름/청결/건강 100 처럼 상한에 닿은 수치는
//     선택지·결과 카드·예고에서 '+유대' 같은 증가 표시를 하지 않는다 (남은 양이 있으면 남은 만큼만).

const STAT_CAP_500 = new Set(['obedience', 'wild', 'curiosity', 'bond']);

export function capOfStatV411(key) {
  if (STAT_CAP_500.has(key)) return 500;
  if (key === 'stamina' || key === 'mood' || key === 'full' || key === 'clean' || key === 'health') return 100;
  return Infinity;
}

export function currentOfStatV411(state, key) {
  if (!state) return 0;
  if (key === 'mood') return Number(state.mood ?? 0);
  if (key === 'full') return Number(state.needs?.full ?? 0);
  if (key === 'clean') return Number(state.needs?.clean ?? 0);
  if (key === 'health') return Number(state.needs?.health ?? 0);
  return Number(state.stats?.[key] ?? 0);
}

export function isStatCappedV411(state, key) {
  const cap = capOfStatV411(key);
  if (!Number.isFinite(cap)) return false;
  return currentOfStatV411(state, key) >= cap;
}

/** 델타에서 상한에 닿은 양수 항목을 제거(또는 남은 만큼으로 축소). 음수·coins 등은 그대로 둔다. */
export function filterCappedGainsV411(state, delta = {}) {
  const out = {};
  for (const [k, v] of Object.entries(delta || {})) {
    const n = Number(v) || 0;
    if (!n) continue;
    if (n > 0) {
      const cap = capOfStatV411(k);
      if (!Number.isFinite(cap)) {
        out[k] = n;
        continue;
      }
      const cur = currentOfStatV411(state, k);
      if (cur >= cap) continue; // 상한 도달 — 증가 표시 숨김
      out[k] = Math.min(n, Math.max(0, cap - cur));
    } else {
      out[k] = n;
    }
  }
  return out;
}

export default { capOfStatV411, currentOfStatV411, isStatCappedV411, filterCappedGainsV411 };
