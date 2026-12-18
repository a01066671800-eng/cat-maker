// '길냥이 도감/상식' 30종의 해금 조건 판정 — 모듈의 조건 문자열을 v2의 실제 7개 지역 키에 맞춘다.
import { CAT_ENCYCLOPEDIA, getEncyclopediaByCategory } from '../data/cat_encyclopedia_data.js';
import { seasonName } from './store.js';

export { CAT_ENCYCLOPEDIA, getEncyclopediaByCategory };

export const ENC_CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: 'behavior', label: '행동학' },
  { id: 'care', label: '돌봄 상식' },
  { id: 'lore', label: '세계관' },
];

/**
 * 모듈의 visited: 조건 키를 v2의 7개 지역 키(노드 id / place 키)에 매핑한다.
 *  - visited:market  → 시장 생선가게 = 골목길(alley, place fish)
 *  - visited:conv    → 편의점 앞(convenience, place conv)
 *  - visited:hospital→ 동물병원 선생님 = 뒷산 정자(mountain_pavilion, place vet)
 *  - 그 밖에 실제 7개 노드 키나 place 키를 그대로 써도 인식한다.
 */
export const VISITED_KEY_MAP = {
  market: ['alley', 'fish'],
  conv: ['convenience', 'conv'],
  hospital: ['mountain_pavilion', 'vet'],
  alley: ['alley', 'fish'],
  convenience: ['convenience', 'conv'],
  vacant_lot: ['vacant_lot', 'lot'],
  tiled_roof: ['tiled_roof', 'roof'],
  mountain_pavilion: ['mountain_pavilion', 'vet'],
  teahouse: ['teahouse'],
  seaside: ['seaside'],
};

export function visitedKeys(state, key) {
  const candidates = VISITED_KEY_MAP[key] || [key];
  const nodes = state.visitedLocations || [];
  const places = Object.keys(state.placeVisits || {}).filter((p) => (state.placeVisits[p] || 0) > 0);
  return candidates.some((c) => nodes.includes(c) || places.includes(c));
}

/** 조건 문자열 하나를 판정한다. */
export function encConditionMet(cond, state, meta = {}) {
  if (!cond || cond === 'always') return true;
  const c = String(cond).trim();

  let m;
  if ((m = c.match(/^stats\.(\w+)\s*>=\s*(\d+)$/))) {
    return (state.stats?.[m[1]] ?? 0) >= Number(m[2]);
  }
  if ((m = c.match(/^week\s*>=\s*(\d+)$/))) {
    return (state.week || 1) >= Number(m[1]);
  }
  if ((m = c.match(/^season\s*===\s*(\w+)$/))) {
    const want = m[1];
    if (seasonName(state.week || 1) === want) return true;
    // 이전 계절을 이미 보냈다면(1회차 중) 그 계절에 해금된 것으로 본다
    return (state.history || []).some((h) => h.season === want);
  }
  if ((m = c.match(/^flag:\s*(.+)$/))) {
    return Boolean(state.storyFlags?.[m[1]]);
  }
  if ((m = c.match(/^breed\s*===\s*(\w+)$/))) {
    return state.breed === m[1];
  }
  if ((m = c.match(/^visited:\s*(.+)$/))) {
    return visitedKeys(state, m[1].trim());
  }
  if ((m = c.match(/^ending:\s*(.+)$/))) {
    const eid = m[1].trim();
    const unlocked = meta.unlockedEndings || [];
    return unlocked.includes(eid) || (state.ending && state.ending.id === eid) || (state.seenEndings || []).includes(eid);
  }
  if ((m = c.match(/^meta\.(\w+)\s*>=\s*(\d+)$/))) {
    return (meta[m[1]] ?? 0) >= Number(m[2]);
  }
  return false;
}

/** 잠긴 항목에 보여 줄 조건 안내 문구 */
export function encConditionLabel(cond) {
  if (!cond || cond === 'always') return '';
  const c = String(cond).trim();
  let m;
  if ((m = c.match(/^stats\.(\w+)\s*>=\s*(\d+)$/))) {
    const label = { bond: '유대감', obedience: '순응', wild: '야생', curiosity: '호기심', stamina: '체력' }[m[1]] || m[1];
    return `${label} ${m[2]} 이상`;
  }
  if ((m = c.match(/^week\s*>=\s*(\d+)$/))) return `${m[1]}주차 이상`;
  if ((m = c.match(/^season\s*===\s*(\w+)$/))) {
    return `${({ spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' }[m[1]] || m[1])} 계절`;
  }
  if ((m = c.match(/^flag:\s*(.+)$/))) return `특별한 경험(깃발 ${m[1]})`;
  if ((m = c.match(/^breed\s*===\s*(\w+)$/))) {
    return `${({ cheese: '치즈태비', mackerel: '고등어태비', calico: '삼색이', tuxedo: '턱시도', brown_tabby: '갈색태비', black: '까망', white: '하양' }[m[1]] || m[1])}로 키우기`;
  }
  if ((m = c.match(/^visited:\s*(.+)$/))) {
    const map = { market: '골목길', conv: '편의점 앞', hospital: '뒷산 정자' };
    return `${map[m[1].trim()] || m[1]} 방문`;
  }
  if ((m = c.match(/^ending:\s*(.+)$/))) return `엔딩 「${m[1].trim()}」 달성`;
  if ((m = c.match(/^meta\.totalClears\s*>=\s*(\d+)$/))) return `엔딩 ${m[1]}회 이상`;
  return c;
}

/** 항목별 해금 여부를 붙여 돌려준다 (카테고리 필터 가능) — v2.3: 새 고양이로 시작해도 보존된 도감 아카이브 포함 */
export function encyclopediaStatus(state, meta = {}, category = null) {
  const list = category && category !== 'all' ? getEncyclopediaByCategory(category) : CAT_ENCYCLOPEDIA;
  const archived = new Set(meta.archivedCodex || []);
  return list.map((item) => ({
    ...item,
    unlocked: encConditionMet(item.unlockCondition, state, meta) || archived.has(item.id),
    conditionLabel: encConditionLabel(item.unlockCondition),
  }));
}

export function encyclopediaProgress(state, meta = {}) {
  const all = encyclopediaStatus(state, meta);
  return { unlocked: all.filter((x) => x.unlocked).length, total: all.length };
}

export default {
  CAT_ENCYCLOPEDIA,
  ENC_CATEGORIES,
  VISITED_KEY_MAP,
  encConditionMet,
  encConditionLabel,
  encyclopediaStatus,
  encyclopediaProgress,
};
