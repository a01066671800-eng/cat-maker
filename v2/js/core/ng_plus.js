// 뉴게임+ 특전 6종 — ng_plus_data.js 의 판정(누적 엔딩/업적/품종)을 v2 상태에 맞게 적용한다.
import { NG_PLUS_PERKS, evaluateNgPlusPerks } from '../data/ng_plus_data.js';
// v3.6 — 엽전 보유 상한 단일 소스
import { COIN_CAP } from './shop_single_source.js';

export { NG_PLUS_PERKS, evaluateNgPlusPerks };

function uniquePush(arr, v) {
  if (!arr.includes(v)) arr.push(v);
}

/** 특전 하나를 v2 새 회차 상태에 반영 (모듈의 apply 는 v12 필드 기준이라 여기서 매핑) */
function applyToV2State(perkId, state) {
  switch (perkId) {
    case 'ngp_starter_coin': {
      // 모듈: coin +20, gold +200 → v2 화폐는 엽전(coins) 하나 · v4.11 — 특전 엽전 +200 → +160 (-20%)
      const before = Number(state.coins) || 0;
      state.coins = Math.min(COIN_CAP, before + 160);
      return `엽전 +${Math.max(0, state.coins - before)} (상한 ${COIN_CAP})`;
    }
    case 'ngp_special_prop': {
      state.decor = Array.isArray(state.decor) ? state.decor : [];
      uniquePush(state.decor, 'prop_memory_cushion');
      state.unlockedProps = Array.from(new Set([...(state.unlockedProps || []), 'prop_memory_cushion']));
      return '추억의 보온 방석 기본 지급';
    }
    case 'ngp_bond_boost': {
      state.stats = state.stats || {};
      state.stats.bond = Math.min(500, (state.stats.bond || 0) + 50);
      state.stats.obedience = Math.min(500, (state.stats.obedience || 0) + 25);
      return '유대감 +50 · 순응 +25';
    }
    case 'ngp_hidden_hints': {
      state.storyFlags = state.storyFlags || {};
      state.storyFlags.ngp_hidden_hints_enabled = true;
      return '히든 조건 힌트 표시';
    }
    case 'ngp_stamina_saver': {
      state.stats = state.stats || {};
      // v2.3 — 체력 상한은 100 으로 고정 (101~118 표시 차단)
      state.maxStamina = 100;
      state.stats.stamina = Math.min(100, (state.stats.stamina || 0) + 10);
      return '체력 +10 (상한 100)';
    }
    case 'ngp_all_breed_crown': {
      state.modifiers = {
        ...(state.modifiers || {}),
        shopDiscountRate: 0.1,
        questRewardMultiplier: 1.2,
      };
      return '상점 10% 할인 · 의뢰 보상 +20%';
    }
    default:
      return '';
  }
}

/**
 * 누적 meta 기준으로 해금된 특전을 새 회차 상태에 자동 적용한다.
 * @returns {{applied: Array<{id,title,description,conditionText,effect}>, locked: Array}}
 */
export function applyNgPlusToState(state, meta) {
  const { unlocked, locked } = evaluateNgPlusPerks(meta);
  const applied = [];
  for (const perk of unlocked) {
    const effect = applyToV2State(perk.id, state);
    applied.push({ id: perk.id, title: perk.title, description: perk.description, conditionText: perk.conditionText, effect });
  }
  state.appliedNgPlusPerks = applied.map((p) => p.id);
  return { applied, locked };
}

export default { NG_PLUS_PERKS, evaluateNgPlusPerks, applyNgPlusToState };
