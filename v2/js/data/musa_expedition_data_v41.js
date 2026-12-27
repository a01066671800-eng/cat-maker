// musa_expedition_data_v41.js — v4.1.1 영역 확장 (타일 탐험 미니 RPG · 구 파일명/함수명 하위호환 유지) 코스·스킬·전투 순수 로직
//
//  · 4개 테마 코스(골목길·시장 뒷골목·공원 숲·지붕 능선), 각 코스 9칸 타일 보드:
//      🚩 시작 → 🐾 일반 → 🎁 보물상자 → 🛒 숨은 상인 → ⚔️ 텃세 대결 → 🐾 일반 → ⚔️ 텃세 대결 → 👑 구역 대장냥 → 🏁 완주(내 구역 확보)
//  · 턴제 미니 배틀: 할퀴기(야생) · 회피반격(호기심) · 위협포효(순응) 3종 스킬,
//    적 성향(야생형·순응형·호기심형) 상성에 따라 피해 배율이 달라진다(강함 ×1.5 · 약함 ×0.7).
//  · 모든 적·보스·라이벌은 수채화 스프라이트(assets/sprites/{sprite}_{pose}.webp)만 쓴다.
//  · UI 와 분리된 순수 함수라 QA 에서 모듈로 직접 검증할 수 있다.
import { withParticleKo } from '../core/particles_v49.js';


export const MUSA_TILE_KINDS_V41 = Object.freeze({
  start: Object.freeze({ id: 'start', icon: '🚩', label: '시작' }),
  paw: Object.freeze({ id: 'paw', icon: '🐾', label: '일반' }),
  chest: Object.freeze({ id: 'chest', icon: '🎁', label: '보물상자' }),
  merchant: Object.freeze({ id: 'merchant', icon: '🛒', label: '숨은 상인' }),
  battle: Object.freeze({ id: 'battle', icon: '⚔️', label: '텃세 대결' }),
  boss: Object.freeze({ id: 'boss', icon: '👑', label: '구역 대장냥' }),
  finish: Object.freeze({ id: 'finish', icon: '🏁', label: '완주' }),
});

/** 9칸 타일 보드 기본 순서 (모든 코스 공통, 각 칸 이름만 코스별로 다르다) */
export const MUSA_TILE_KINDS_ORDER_V41 = Object.freeze([
  'start', 'paw', 'chest', 'merchant', 'battle', 'paw', 'battle', 'boss', 'finish',
]);

export const MUSA_ENEMY_TYPES_V41 = Object.freeze({
  wild: Object.freeze({ id: 'wild', label: '야생형', icon: '🐾', weakTo: 'dodge', resists: 'scratch', color: '#c96a33' }),
  obedient: Object.freeze({ id: 'obedient', label: '순응형', icon: '🎀', weakTo: 'roar', resists: 'dodge', color: '#4f83a8' }),
  curious: Object.freeze({ id: 'curious', label: '호기심형', icon: '🧭', weakTo: 'scratch', resists: 'roar', color: '#6d9550' }),
});

export const MUSA_SKILLS_V41 = Object.freeze({
  scratch: Object.freeze({
    id: 'scratch',
    name: '할퀴기',
    icon: '🐾',
    stat: 'wild',
    statLabel: '야생',
    base: 8,
    statDiv: 25,
    hint: '야생 스탯 공격 · 호기심형에 강함',
  }),
  dodge: Object.freeze({
    id: 'dodge',
    name: '회피반격',
    icon: '🌀',
    stat: 'curiosity',
    statLabel: '호기심',
    base: 6,
    statDiv: 30,
    hint: '호기심 스탯 반격 · 야생형에 강함 · 이번 턴 피해 절반 + 반격',
  }),
  roar: Object.freeze({
    id: 'roar',
    name: '위협포효',
    icon: '📣',
    stat: 'obedience',
    statLabel: '순응',
    base: 4,
    statDiv: 30,
    hint: '순응 스탯 포효 · 순응형에 강함 · 적의 이번 공격 약화',
  }),
});

export const MUSA_SKILL_ORDER_V41 = Object.freeze(['scratch', 'dodge', 'roar']);

/** 숨은 상인 진열대 — 할인 간식(체력 회복 + 간식 획득) / 행운 부적(전투 보호막) */
export const MUSA_MERCHANT_OFFERS_V41 = Object.freeze([
  Object.freeze({ id: 'churu', name: '할인 츄르', icon: '🍥', price: 8, heal: 10, item: 'churu', qty: 1, desc: '정가 12🪙 → 8🪙 · 간식 1개 + HP +10' }),
  Object.freeze({ id: 'goat_milk', name: '할인 염소우유', icon: '🥛', price: 24, heal: 20, item: 'item_goat_milk', qty: 1, desc: '정가 35🪙 → 24🪙 · 간식 1개 + HP +20' }),
  Object.freeze({ id: 'amulet', name: '행운 부적', icon: '🧿', price: 20, amulet: 1, desc: '다음 전투에서 보호막 12를 막아 주는 부적 1장' }),
]);

export const MUSA_COURSES_V41 = Object.freeze([
  {
    id: 'alley',
    name: '골목길',
    icon: '🏘️',
    unlockWeek: 1,
    accent: '#c98546',
    bg: 'bg_alley_spring',
    desc: '아지트 앞 골목을 따라 이웃 고양이들을 만나는 첫 영역 확장. 보물상자와 숨은 상인이 반겨 줍니다.',
    tileNames: ['골목 어귀', '담장 아래 발자국', '이웃의 궤짝', '행상 수레', '길냥이 점박이', '빨래 줄 아래', '수줍은 아기냥', '골목 대장 도토리', '골목 끝 햇살'],
    wilds: [
      { id: 'alley_w1', name: '점박이 길냥이', sprite: 'calico', pose: 'angry', type: 'wild', hp: 32, atk: 7, intents: ['attack', 'feint'], reward: { coins: 8 } },
      { id: 'alley_w2', name: '수줍은 아기냥', sprite: 'cheese', pose: 'hunt', type: 'curious', hp: 38, atk: 8, intents: ['feint', 'attack', 'guard'], reward: { coins: 10 } },
    ],
    boss: {
      id: 'alley_boss', name: '골목 대장 도토리', sprite: 'tuxedo', pose: 'angry', type: 'obedient', hp: 56, atk: 10,
      intents: ['guard', 'attack', 'heavy'], reward: { coins: 35, fame: 12 },
    },
  },
  {
    id: 'market',
    name: '시장 뒷골목',
    icon: '🏮',
    unlockWeek: 3,
    accent: '#c46a55',
    bg: 'bg_alley_summer',
    desc: '생선 가게와 야시장 골목 사이, 진한 냄새가 따라오는 활기찬 영역 확장 코스.',
    tileNames: ['시장 입구', '생선 상자 사이', '버려진 장바구니', '고양이 밥집 주인', '생선 도둑 고등어', '비닐 하우스 그늘', '턱시도 행상', '시장 통 행상 대장', '시장 끝 야시장'],
    wilds: [
      { id: 'market_w1', name: '생선 도둑 고등어', sprite: 'tabby', pose: 'hunt', type: 'curious', hp: 44, atk: 10, intents: ['attack', 'feint', 'guard'], reward: { coins: 11 } },
      { id: 'market_w2', name: '턱시도 행상', sprite: 'tuxedo', pose: 'angry', type: 'obedient', hp: 50, atk: 11, intents: ['guard', 'attack', 'feint'], reward: { coins: 13 } },
    ],
    boss: {
      id: 'market_boss', name: '시장 통 행상 대장', sprite: 'brown', pose: 'angry', type: 'wild', hp: 70, atk: 13,
      intents: ['attack', 'guard', 'heavy'], reward: { coins: 50, fame: 16 },
    },
  },
  {
    id: 'park',
    name: '공원 숲',
    icon: '🌳',
    unlockWeek: 6,
    accent: '#6e9a5c',
    bg: 'bg_alley_autumn',
    desc: '벚나무와 풀숲이 이어진 공원 깊은 길을 누비는 영역 확장. 숲속 고양이들이 조용히 지켜봅니다.',
    tileNames: ['공원 정문', '풀숲 오솔길', '나무 밑 도토리 궤짝', '숲속 행상', '숲속 까망이', '연못가 돌다리', '하얀 민들레', '공원 벚나무 수호냥', '숲 끝 전망대'],
    wilds: [
      { id: 'park_w1', name: '숲속 까망이', sprite: 'black', pose: 'hunt', type: 'wild', hp: 54, atk: 12, intents: ['feint', 'attack', 'heavy'], reward: { coins: 14 } },
      { id: 'park_w2', name: '하얀 민들레', sprite: 'white', pose: 'happy', type: 'obedient', hp: 58, atk: 13, intents: ['guard', 'attack', 'feint'], reward: { coins: 16 } },
    ],
    boss: {
      id: 'park_boss', name: '공원 벚나무 수호냥', sprite: 'calico', pose: 'jump', type: 'curious', hp: 84, atk: 15,
      intents: ['guard', 'feint', 'heavy'], reward: { coins: 65, fame: 20 },
    },
  },
  {
    id: 'rooftop',
    name: '지붕 능선',
    icon: '🌙',
    unlockWeek: 10,
    accent: '#5f6b9e',
    bg: 'bg_alley_winter',
    desc: '기와지붕과 담벼락을 타고 오르는 달빛 능선 영역 확장. 동네에서 가장 용맹한 고양이들이 모입니다.',
    tileNames: ['골목 지붕 오르막', '기와 위 발자국', '처마 끝 궤짝', '달빛 행상', '기와 위 고양이', '굴뚝 옆 은신처', '달빛 검은냥', '지붕 능선의 왕', '능선 끝 보름달'],
    wilds: [
      { id: 'roof_w1', name: '기와 위 고양이', sprite: 'tabby', pose: 'jump', type: 'curious', hp: 64, atk: 14, intents: ['feint', 'heavy', 'attack'], reward: { coins: 17 } },
      { id: 'roof_w2', name: '달빛 검은냥', sprite: 'black', pose: 'angry', type: 'wild', hp: 70, atk: 15, intents: ['attack', 'feint', 'heavy'], reward: { coins: 19 } },
    ],
    boss: {
      id: 'roof_boss', name: '지붕 능선의 왕', sprite: 'white', pose: 'angry', type: 'wild', hp: 98, atk: 17,
      intents: ['guard', 'heavy', 'attack'], reward: { coins: 90, fame: 28 },
    },
  },
]);

export const MUSA_ENEMY_INTENTS_V41 = Object.freeze({
  attack: Object.freeze({ type: 'attack', mult: 1.0, label: '할퀴기 공격', icon: '⚔️' }),
  feint: Object.freeze({ type: 'feint', mult: 0.7, label: '빠른 견제', icon: '💨' }),
  heavy: Object.freeze({ type: 'heavy', mult: 1.5, label: '무거운 공격', icon: '💥' }),
  guard: Object.freeze({ type: 'guard', mult: 0, label: '방어 태세', icon: '🛡️' }),
});

/** 코스 타일 보드 만들기 — kind + 이름 + 아이콘 */
export function buildMusaTiles(course) {
  if (!course) return [];
  return MUSA_TILE_KINDS_ORDER_V41.map((kind, idx) => {
    const meta = MUSA_TILE_KINDS_V41[kind] || MUSA_TILE_KINDS_V41.paw;
    let enemy = null;
    if (kind === 'battle') enemy = course.wilds[idx < 6 ? 0 : 1] || course.wilds[0] || null;
    if (kind === 'boss') enemy = course.boss || null;
    return {
      index: idx,
      kind,
      icon: meta.icon,
      label: meta.label,
      name: course.tileNames?.[idx] || meta.label,
      enemy,
    };
  });
}

export function getMusaCourse(courseId) {
  return MUSA_COURSES_V41.find((c) => c.id === courseId) || null;
}

/** 스킬 → 적 성향 상성 배율 (강함 1.5 · 보통 1.0 · 약함 0.7) */
export function musaTypeMultiplier(skillId, enemyTypeId) {
  const type = MUSA_ENEMY_TYPES_V41[enemyTypeId];
  if (!type) return 1;
  if (type.weakTo === skillId) return 1.5;
  if (type.resists === skillId) return 0.7;
  return 1;
}

/** 상성 문구용: '강함' | '보통' | '약함' */
export function musaTypeLabel(skillId, enemyTypeId) {
  const m = musaTypeMultiplier(skillId, enemyTypeId);
  if (m >= 1.5) return '강함';
  if (m <= 0.7) return '약함';
  return '보통';
}

/** 스킬 예상 피해량(상성·스탯 반영) — UI 미리보기·QA 공용 */
export function musaSkillPower(skillId, stats = {}, enemyTypeId = 'wild') {
  const skill = MUSA_SKILLS_V41[skillId] || MUSA_SKILLS_V41.scratch;
  const statVal = Number(stats[skill.stat]) || 0;
  const base = skill.base + Math.round(statVal / skill.statDiv);
  return Math.max(1, Math.round(base * musaTypeMultiplier(skill.id, enemyTypeId)));
}

/** 적이 이번 턴에 쓸 행동(의도) — intents 배열을 순환 */
export function musaEnemyIntent(battle) {
  const enemy = battle?.enemy || {};
  const list = Array.isArray(enemy.intents) && enemy.intents.length ? enemy.intents : ['attack', 'feint', 'heavy'];
  const key = list[battle.enemyTurnIndex % list.length];
  return MUSA_ENEMY_INTENTS_V41[key] || MUSA_ENEMY_INTENTS_V41.attack;
}

/** 전투 시작 상태 만들기 */
export function createMusaBattle({ enemy, stats = {}, hp = 100, maxHp = null, amulets = 0 } = {}) {
  const maxHpV = Math.max(1, Math.round(Number(maxHp ?? hp) || 100));
  const hpV = Math.max(0, Math.min(maxHpV, Math.round(Number(hp ?? maxHpV) || 0)));
  const e = enemy || { name: '길냥이', sprite: 'calico', pose: 'angry', type: 'wild', hp: 30, atk: 7, reward: { coins: 5 } };
  const eMax = Math.max(1, Math.round(Number(e.hp) || 30));
  return {
    enemy: {
      id: e.id || 'enemy',
      name: e.name || '길냥이',
      sprite: e.sprite || 'calico',
      pose: e.pose || 'angry',
      type: e.type || 'wild',
      intents: Array.isArray(e.intents) ? e.intents.slice() : ['attack', 'feint', 'heavy'],
      atk: Number(e.atk) || 7,
      hp: eMax,
      maxHp: eMax,
      reward: e.reward || { coins: 5 },
      isBoss: !!e.isBoss,
    },
    player: {
      hp: hpV,
      maxHp: maxHpV,
      stats: {
        wild: Number(stats.wild) || 0,
        obedience: Number(stats.obedience) || 0,
        curiosity: Number(stats.curiosity) || 0,
        stamina: Number(stats.stamina) || 0,
      },
      shield: amulets > 0 ? 12 : 0,
      amuletActive: amulets > 0,
    },
    turn: 0,
    enemyTurnIndex: 0,
    log: [],
    lastHit: { player: 0, enemy: 0, advantage: null },
    over: false,
    winner: null,
  };
}

/**
 * 한 턴 진행: 플레이어 스킬 → 적 반격(또는 방어).
 * battle 객체를 직접 갱신하고 결과 요약을 돌려준다.
 */
export function resolveMusaTurn(battle, skillId) {
  if (!battle || battle.over) return { ok: false, reason: 'OVER' };
  const skill = MUSA_SKILLS_V41[skillId] || MUSA_SKILLS_V41.scratch;
  const enemy = battle.enemy;
  const player = battle.player;
  const enemyType = MUSA_ENEMY_TYPES_V41[enemy.type] || MUSA_ENEMY_TYPES_V41.wild;
  const intent = musaEnemyIntent(battle);
  const advLabel = musaTypeLabel(skill.id, enemy.type);

  // 1) 플레이어 공격 — 적이 방어 태세면 피해 40% 경감
  // v4.1.1 — 상성 배율 곱셈으로 HP 가 소수(92.8/92.8)로 보이지 않게 데미지를 정수로 맞춘다
  let dmg = Math.max(1, Math.round(musaSkillPower(skill.id, player.stats, enemy.type) || 0));
  if (intent.type === 'guard') dmg = Math.max(1, Math.round(dmg * 0.6));
  enemy.hp = Math.max(0, enemy.hp - dmg);

  const lines = [`${skill.icon} ${skill.name}! ${enemy.name}에게 ${dmg} 피해 (상성 ${advLabel})`];
  let counter = 0;
  let enemyDmg = 0;

  if (enemy.hp <= 0) {
    battle.over = true;
    battle.winner = 'player';
    battle.lastHit = { player: dmg, enemy: 0, advantage: advLabel };
    lines.push(`✨ ${withParticleKo(enemy.name, '을(를)')} 물리쳤다!`);
    battle.log.push(...lines);
    battle.turn += 1;
    return { ok: true, playerDamage: dmg, enemyDamage: 0, counter: 0, advantage: advLabel, intent, enemyDefeated: true, playerDefeated: false, lines };
  }

  // 2) 적의 반격
  if (intent.type === 'guard') {
    lines.push(`🛡️ ${withParticleKo(enemy.name, '이(가)')} 방어 태세를 갖췄다.`);
  } else {
    let raw = Math.max(1, Math.round(enemy.atk * intent.mult));
    if (skill.id === 'roar') raw = Math.max(1, Math.round(raw * 0.6)); // 위협포효 — 적 공격 약화
    if (skill.id === 'dodge') raw = Math.max(1, Math.round(raw * 0.5)); // 회피반격 — 피해 절반
    let blocked = 0;
    if (player.shield > 0) {
      blocked = Math.min(player.shield, raw);
      player.shield -= blocked;
      raw -= blocked;
    }
    enemyDmg = raw;
    player.hp = Math.max(0, player.hp - enemyDmg);
    lines.push(`${intent.icon} ${enemy.name}의 ${intent.label}${blocked ? ` (부적 보호막 ${blocked} 흡수)` : ''} → ${enemyDmg} 피해`);

    if (skill.id === 'dodge' && enemy.hp > 0) {
      counter = Math.max(1, Math.round(dmg * 0.35));
      enemy.hp = Math.max(0, enemy.hp - counter);
      lines.push(`🌀 회피반격! ${counter} 추가 피해`);
    }
  }

  battle.turn += 1;
  battle.enemyTurnIndex += 1;
  battle.lastHit = { player: dmg, enemy: enemyDmg, advantage: advLabel };

  if (enemy.hp <= 0) {
    battle.over = true;
    battle.winner = 'player';
    lines.push(`✨ ${withParticleKo(enemy.name, '을(를)')} 물리쳤다!`);
  } else if (player.hp <= 0) {
    battle.over = true;
    battle.winner = 'enemy';
    lines.push(`💦 ${enemy.name}에게 밀려났다… 영역 확장이 여기서 끝난다.`);
  }
  battle.log.push(...lines);
  return {
    ok: true,
    playerDamage: dmg,
    enemyDamage: enemyDmg,
    counter,
    advantage: advLabel,
    intent,
    enemyDefeated: battle.winner === 'player',
    playerDefeated: battle.winner === 'enemy',
    lines,
  };
}

export default MUSA_COURSES_V41;
