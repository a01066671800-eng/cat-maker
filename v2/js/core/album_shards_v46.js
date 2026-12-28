// album_shards_v46.js — v4.6 후반 상한(500) 초과분 → 앨범 조각 / 미해금 엔딩 이름 힌트 전환
//  · 능력치·유대가 상한(500)에 닿은 칸에서 직접 플레이 차이 예고가 +0 이 되어 유인이 사라지지 않게,
//    상한을 넘긴 성장분(클램프로 버려지던 양)을 '앨범 조각'으로 모아 기존 앨범 화면(엔딩 도감)에만 표시한다.
//  · 새 재화·새 화면·새 메뉴 없음 — 엽전처럼 쓸 수 있는 재화가 아니라 수집 진행도다.
//  · v4.9 투트랙 그대로 — 자동 70% / 직접 등급 S 120% · A 110% · B 100% · C 90% · D 80% · F 60%.
//    배율이 100% 미만인 등급은 같은 scaleRewardDeltaV49 규칙으로 상한 초과분이 적거나 생기지 않는다.
import { capOfStatV411, currentOfStatV411 } from './stat_display_v411.js';
import { scaleRewardDeltaV49, clampPctV49, REWARD_PCT_V49 } from './reward_grades_v49.js';
import { ENDING_DEX_IDS } from '../data/album_catalog.js';

/** 앨범 조각 30개마다 미해금 엔딩 1종의 '이름 힌트'가 열린다 */
export const ALBUM_SHARD_HINT_COST_V46 = 30;

export function ensureAlbumShardStateV46(state = {}) {
  if (!state || typeof state !== 'object') return null;
  state.albumShards = Math.max(0, Math.round(Number(state.albumShards) || 0));
  if (!Array.isArray(state.endingHintUnlocked)) state.endingHintUnlocked = [];
  return state;
}

/**
 * 상한 초과분(조각) 계산 — 단일 계산 함수 (편성 시트·실행창 예고·실제 지급 공용)
 * @param {object} rawRewards 상한 클램프 전 성장 델타 (computeActivityGrowth().statDelta)
 * @param {object} state 상태(현재 능력치)
 * @param {number} pct 100(B) · 120(S) · 110(A) · 90(C) · 80(D) · 60(F) · 70(자동)
 */
export function capOverflowShardsV46(rawRewards = {}, state = {}, pct = 100, bonus = null) {
  const p = clampPctV49(pct);
  let shards = 0;
  for (const [k, v] of Object.entries(rawRewards || {})) {
    if (k === 'stamina') continue;
    const n = Math.round(Number(v) || 0);
    if (n <= 0) continue;
    const cap = capOfStatV411(k);
    if (!Number.isFinite(cap)) continue;
    const cur = currentOfStatV411(state, k);
    // v4.11 — 직접 성공 보너스(bonus)까지 포함한 실제 요청량 기준으로 상한 초과분을 계산 (예고=실제)
    const bonusAmt = bonus && bonus.stat === k ? Number(bonus.amount) || 0 : 0;
    const requested = scaleRewardDeltaV49(n, p) + bonusAmt;
    const remaining = Math.max(0, cap - cur);
    if (requested > remaining) shards += requested - remaining;
  }
  return shards;
}

/** 같은 칸의 자동 70% / 직접(알맞은 선택) % 상한 초과분 → 앨범 조각 예상 */
export function slotAlbumShardPreviewV46(rawRewards = {}, state = {}, pct = REWARD_PCT_V49.S, bonus = null) {
  return {
    auto: capOverflowShardsV46(rawRewards, state, 70),
    direct: capOverflowShardsV46(rawRewards, state, pct, bonus),
  };
}

/** 한 줄 예고 문구용 — 상한 초과가 없으면 빈 문자열 */
export function formatAlbumShardCompareTextV46(shards, { choice = false, folded = false } = {}) {
  if (!shards) return '';
  const auto = Math.max(0, Math.round(Number(shards.auto) || 0));
  const direct = Math.max(0, Math.round(Number(shards.direct) || 0));
  if (folded) return auto > 0 ? `🧩 상한 초과분 → 앨범 조각 +${auto}` : '';
  if (!auto && !direct) return '';
  const who = choice ? '알맞은 선택' : '직접';
  return `🧩 상한 초과분 → 앨범 조각 자동 +${auto} / ${who} +${direct}`;
}

/** 실제 반영된 성장 델타(growthDelta)와 적용 결과(appliedStats)로 버려진 양을 구한다 (applyScheduleSlot 공용) */
export function capOverflowFromAppliedV46(growthDelta = {}, appliedStats = {}) {
  let shards = 0;
  for (const [k, v] of Object.entries(growthDelta || {})) {
    if (k === 'stamina') continue;
    const want = Math.round(Number(v) || 0);
    if (want <= 0) continue;
    const got = Math.max(0, Math.round(Number(appliedStats[k]) || 0));
    if (want > got) shards += want - got;
  }
  return shards;
}

/** 상한 초과분을 앨범 조각으로 누적하고 30개 단위로 미해금 엔딩 이름 힌트를 연다 */
export function applyAlbumShardsV46(state, gained = 0) {
  ensureAlbumShardStateV46(state);
  const add = Math.max(0, Math.round(Number(gained) || 0));
  const beforeHints = state.endingHintUnlocked.length;
  const unlocked = [];
  if (add > 0) {
    state.albumShards += add;
    const targetHints = Math.floor(state.albumShards / ALBUM_SHARD_HINT_COST_V46);
    if (targetHints > beforeHints) {
      const seen = new Set([...(state.seenEndings || []), ...((state.ending && state.ending.id) ? [state.ending.id] : [])]);
      const candidates = ENDING_DEX_IDS.filter((id) => !seen.has(id) && !state.endingHintUnlocked.includes(id));
      for (let i = beforeHints; i < targetHints && candidates.length; i += 1) {
        const id = candidates.shift();
        state.endingHintUnlocked.push(id);
        unlocked.push(id);
      }
    }
  }
  const hints = state.endingHintUnlocked.length;
  return {
    gained: add,
    total: state.albumShards,
    hints,
    unlocked,
    cost: ALBUM_SHARD_HINT_COST_V46,
    toNext: Math.max(0, (hints + 1) * ALBUM_SHARD_HINT_COST_V46 - state.albumShards),
  };
}

/** 앨범 화면 표시용 현황 (기존 앨범 화면 안에서만 사용) */
export function albumShardStatusV46(state = {}) {
  ensureAlbumShardStateV46(state);
  const total = state.albumShards;
  const hints = state.endingHintUnlocked.length;
  return {
    total,
    hints,
    unlocked: state.endingHintUnlocked.slice(),
    cost: ALBUM_SHARD_HINT_COST_V46,
    toNext: Math.max(0, (hints + 1) * ALBUM_SHARD_HINT_COST_V46 - total),
  };
}

export default {
  ALBUM_SHARD_HINT_COST_V46,
  ensureAlbumShardStateV46,
  capOverflowShardsV46,
  slotAlbumShardPreviewV46,
  formatAlbumShardCompareTextV46,
  capOverflowFromAppliedV46,
  applyAlbumShardsV46,
  albumShardStatusV46,
};
