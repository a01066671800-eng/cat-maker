// musa_expedition_v41.js — v4.1.1 영역 확장 (타일 탐험 미니 RPG) UI + 진행 로직 · 파일/데이터 키는 하위호환 유지
//
//  · 4개 테마 코스(골목길·시장 뒷골목·공원 숲·지붕 능선) · 각 코스 9칸 타일 보드
//  · 출발 시 행동력(AP) 1 소모(engine.startMusaExpedition) · 한 칸 발걸음 / 주사위(1~2칸) 이동
//  · HP · 획득 엽전 · 전리품 실시간 HUD · 보물상자(엽전/간식/액세서리) · 숨은 상인(할인 간식/부적)
//  · 턴제 미니 배틀: 할퀴기 · 회피반격 · 위협포효 3스킬 / 적 성향(야생·순응·호기심) 상성
//  · 구역 대장냥을 꺾고 내 구역 확보 → 특별 엽전 + 명성 / 완주 보너스 · 모달 종료 시 engine.finishMusaExpedition 으로 안전 반영
import { el, clear, assetUrl } from './dom.js';
import { decorateSheet } from './sheet_kit.js';
import {
  MUSA_COURSES_V41,
  MUSA_TILE_KINDS_V41,
  MUSA_ENEMY_TYPES_V41,
  MUSA_SKILLS_V41,
  MUSA_SKILL_ORDER_V41,
  MUSA_MERCHANT_OFFERS_V41,
  buildMusaTiles,
  getMusaCourse,
  createMusaBattle,
  resolveMusaTurn,
  musaEnemyIntent,
  musaSkillPower,
  musaTypeLabel,
} from '../data/musa_expedition_data_v41.js';
import { ACCESSORIES_DATA } from '../data/accessories_data.js';
import { decorateAvatarHost } from './accessory_ui.js';
import { playAchievementChime, playBrassWindchime, playPurr } from '../minigames/sfx_extra.js';

/** 3×3 뱀꼬리 배치 — 0→1→2 ↘ 3←4←5 ↙ 6→7→8 (연속된 탐험 길) */
const GRID_PATH = [
  [1, 1], [2, 1], [3, 1],
  [3, 2], [2, 2], [1, 2],
  [1, 3], [2, 3], [3, 3],
];

const SMALL_COIN_MIN = 1;
const SMALL_COIN_MAX = 4;

function sfx(fn, ...args) {
  try {
    if (window.CM && window.CM.audio && window.CM.audio.muted) return;
    if (typeof fn === 'function') fn(...args);
  } catch (err) {
    /* 오디오 미지원 무시 */
  }
}

/** QA 훅 — window.__V41_RNG__ 가 있으면 그 함수로 주사위·보상 확률을 결정적으로 돌린다 */
function pickRng(options) {
  if (typeof options.rng === 'function') return options.rng;
  if (typeof window !== 'undefined' && typeof window.__V41_RNG__ === 'function') return window.__V41_RNG__;
  return Math.random;
}

export function openMusaExpedition(shell, options = {}) {
  const e = shell.engine;
  const s = e.state;
  const rng = pickRng(options);
  const randInt = (min, max) => min + Math.floor(rng() * (max - min + 1));

  let session = null;
  let finalized = false;

  const sheet = el('div', { class: 'sheet musa-sheet', 'data-v41-musa-sheet': '1' });
  const titleEl = el('h3', { text: '⚔️ 영역 확장' });
  const badgeEl = el('span', { class: 'badge-type', text: '우리 구역 넓히기' });
  const body = el('div', { class: 'sheet-body', 'data-musa-body': '1' });
  const foot = el('div', { class: 'sheet-foot', 'data-musa-foot': '1' });

  sheet.append(
    el('div', { class: 'sheet-head' }, [titleEl, badgeEl]),
    body,
    foot
  );

  const sessionOpen = shell.open(sheet, {
    dismissible: false,
    kit: false,
    onClose: () => {
      finalize();
    },
  });
  // 상단 우측 ✕ 닫기 버튼만 통일 부착(하단 닫기 풋터는 자체 버튼을 쓴다)
  decorateSheet({ panel: sheet, overlay: shell.overlayEl, close: () => shell.close(), dismissOnBackdrop: false, bottomClose: false });

  /* ---------------------------------------------------------------- 세션 준비 */

  function addLog(text) {
    if (!session) return;
    session.log.push(text);
    if (session.log.length > 30) session.log = session.log.slice(-30);
  }

  function hpColorPct() {
    if (!session) return 0;
    return Math.max(0, Math.min(100, Math.round((session.hp / session.maxHp) * 100)));
  }

  function startCourse(course) {
    if (!course) return;
    const res = e.startMusaExpedition(course.id);
    if (!res || !res.ok) {
      if (res && res.reason === 'NO_AP') shell.toast('행동력이 부족해요. 이번 주를 마치거나 다음 주에 다시 떠나요.', 2000);
      else if (res && res.reason === 'LOCKED') shell.toast(`${res.unlockWeek}주차에 열리는 코스예요.`, 1800);
      else shell.toast('지금은 영역 확장을 떠날 수 없어요.', 1600);
      return false;
    }
    const maxHp = Math.max(40, Math.min(120, Math.round(60 + Math.round(Number(s.stats.stamina) || 0) * 0.4)));
    session = {
      course,
      tiles: buildMusaTiles(course),
      pos: 0,
      hp: maxHp,
      maxHp,
      coins: 0,
      items: {},
      accessories: [],
      stats: {},
      fame: 0,
      amulets: 0,
      amuletsUsed: 0,
      loot: [],
      log: [`🚩 ${course.name} 영역 확장을 시작했다! (AP 1 사용)`],
      resolved: new Set([0]),
      phase: 'board',
      battle: null,
      battleTileIdx: null,
      pending: null, // { type, ... } 보상 공개/전투 결과/상인
      completed: false,
      defeated: false,
      clearedBoss: false,
      over: false,
      footsteps: 0,
    };
    titleEl.textContent = `⚔️ 영역 확장 · ${course.icon} ${course.name}`;
    badgeEl.textContent = `AP 1 사용 · ${course.name}`;
    if (typeof shell.refresh === 'function') shell.refresh();
    render();
    return true;
  }

  /* ---------------------------------------------------------------- 종료 반영 */

  function finalize() {
    if (finalized) return null;
    finalized = true;
    if (!session) return null;
    const res = e.finishMusaExpedition({
      courseId: session.course.id,
      courseName: session.course.name,
      coins: session.coins,
      items: session.items,
      accessories: session.accessories,
      stats: session.stats,
      fame: session.fame,
      completed: session.completed,
      defeated: session.defeated,
      clearedBoss: session.clearedBoss,
      position: session.pos,
    });
    if (typeof shell.refresh === 'function') shell.refresh();
    return res;
  }

  /* ---------------------------------------------------------------- 코스 선택 */

  function renderSelect() {
    clear(body);
    clear(foot);
    titleEl.textContent = '⚔️ 영역 확장';
    badgeEl.textContent = `행동력 ${s.ap}/${s.maxAp} · 출발 시 AP 1`;
    body.appendChild(
      el('p', {
        class: 'musa-intro',
        text: '골목 구석구석을 누비며 우리 구역을 넓히는 타일 탐험. 코스를 고르면 행동력(AP) 1을 쓰고 출발해요. 9칸 길을 걸어 보물상자·숨은 상인·텃세 대결·구역 대장냥을 만나고 🏁 내 구역을 확보하세요!',
      })
    );
    const grid = el('div', { class: 'musa-courses', 'data-musa-courses': '1' });
    for (const course of MUSA_COURSES_V41) {
      const locked = s.week < (course.unlockWeek || 1);
      const noAp = s.ap <= 0;
      const btn = el(
        'button',
        {
          type: 'button',
          class: 'musa-course-card',
          'data-musa-course': course.id,
          disabled: locked || noAp ? true : undefined,
        },
        [
          el('span', { class: 'mc-ico', text: course.icon }),
          el('b', { class: 'mc-name', text: course.name }),
          el('span', { class: 'mc-desc', text: course.desc }),
          el('span', {
            class: 'mc-meta',
            text: locked ? `🔒 ${course.unlockWeek}주차 해금` : `👑 대장냥 ${course.boss.name} · ${course.boss.reward.coins}🪙 · 명성 ${course.boss.reward.fame}`,
          }),
        ]
      );
      btn.addEventListener('click', () => startCourse(course));
      grid.appendChild(btn);
    }
    body.appendChild(grid);
    if (s.ap <= 0) {
      body.appendChild(el('div', { class: 'v41-empty', 'data-musa-noap': '1', text: '행동력이 다 떨어졌어요. 이번 주를 마치거나 다음 주에 다시 도전해요.' }));
    }
    body.appendChild(
      el('p', {
        class: 'musa-intro',
        text: `🍀 현재 지갑 ${s.coins}🪙 · 체력 ${Math.round(s.stats.stamina)} · 명성 ${s.fame || 0} — 보물상자에서 얻은 액세서리는 영역 확장이 끝나면 소지품에 안전하게 들어와요.`,
      })
    );
    foot.appendChild(el('button', { type: 'button', class: 'btn ghost grow', 'data-musa-close': '1', text: '닫기', onclick: () => shell.close() }));
  }

  /** 상한(능력치 500 · 체력 100)에 닿은 능력치는 증가 표시를 숨긴다 (남은 만큼만 표시) */
  const STAT_KO = { wild: '야생', obedience: '순응', curiosity: '호기심', bond: '유대', stamina: '체력' };
  function statGainCapped(statsDelta) {
    const out = {};
    for (const [k, v] of Object.entries(statsDelta || {})) {
      const n = Math.round(Number(v) || 0);
      if (n <= 0) continue;
      const cap = k === 'stamina' ? 100 : 500;
      const cur = Number(s.stats[k] ?? 0);
      if (cur >= cap) continue;
      out[k] = Math.min(n, cap - cur);
    }
    return out;
  }

  /* ---------------------------------------------------------------- HUD */

  function buildHud() {
    const hpPct = hpColorPct();
    const loot = Object.entries(session.items)
      .filter(([, n]) => n > 0)
      .map(([id, n]) => `${id === 'churu' ? '🍥 츄르' : id === 'item_goat_milk' ? '🥛 염소우유' : `🎒 ${id}`} ×${n}`)
      .join(' · ');
    const accs = session.accessories.length ? `🎀 ${session.accessories.map((id) => (ACCESSORIES_DATA.find((a) => a.id === id) || {}).name || id).join(', ')}` : '';
    return el('div', { class: 'musa-hud', 'data-musa-hud': '1' }, [
      el('span', { class: 'mh-hp', 'data-musa-hp': `${session.hp}/${session.maxHp}` }, [
        '❤️',
        el('span', { class: 'mh-hpbar' }, [el('i', { style: { width: `${hpPct}%` } })]),
        `${session.hp}/${session.maxHp}`,
      ]),
      el('span', { class: 'mh-chip', 'data-musa-coins': String(session.coins), text: `🪙 획득 ${session.coins}` }),
      el('span', { class: 'mh-chip', text: `🧿 부적 ${session.amulets}` }),
      el('span', { class: 'mh-chip', 'data-musa-pos': String(session.pos), text: `📍 ${session.pos}/8칸` }),
      el('span', { class: 'mh-chip mh-ap', text: `AP ${s.ap}/${s.maxAp}` }),
      el('span', { class: 'mh-chip', 'data-musa-loot': '1', text: `🎒 ${loot || accs || '아직 전리품 없음'}${loot && accs ? ' · ' + accs : ''}` }),
    ]);
  }

  /* ---------------------------------------------------------------- 보드 */

  function buildBoard() {
    const board = el('div', { class: 'musa-board', 'data-musa-board': '1' });
    const mySprite = assetUrl(`assets/sprites/${(e.breed && e.breed.sprite) || 'calico'}_happy.webp`);
    session.tiles.forEach((tile, idx) => {
      const [col, row] = GRID_PATH[idx] || [((idx % 3) + 1), Math.floor(idx / 3) + 1];
      const cls = ['musa-tile'];
      if (session.resolved.has(idx) && idx !== session.pos) cls.push('is-visited');
      if (idx === session.pos) cls.push('is-current');
      if (tile.kind === 'boss') cls.push('is-boss');
      const node = el('div', {
        class: cls.join(' '),
        'data-musa-tile': String(idx),
        'data-tile-kind': tile.kind,
        'data-tile-state': idx === session.pos ? 'current' : session.resolved.has(idx) ? 'visited' : 'todo',
        style: { gridColumn: String(col), gridRow: String(row) },
      }, [
        el('span', { class: 'mt-ico', text: tile.icon }),
        el('span', { class: 'mt-name', text: tile.name }),
      ]);
      if (idx === session.pos) node.appendChild(el('img', { class: 'mt-cat', src: mySprite, alt: s.catName || '내 고양이' }));
      board.appendChild(node);
    });
    return board;
  }

  /* ---------------------------------------------------------------- 타일 진입 */

  function enterTile() {
    const tile = session.tiles[session.pos];
    if (!tile) return;
    addLog(`➡️ ${tile.index}칸 「${tile.name}」 도착!`);
    switch (tile.kind) {
      case 'paw': {
        session.resolved.add(tile.index);
        if (rng() < 0.55) {
          const c = randInt(SMALL_COIN_MIN, SMALL_COIN_MAX);
          session.coins += c;
          session.loot.push(`🪙 ${c}`);
          addLog(`🐾 발자국 자국에서 엽전 ${c}개를 주웠다.`);
        } else {
          addLog('🐾 길냥이 냄새가 솔솔… 아무것도 없지만 길은 순조롭다.');
        }
        session.phase = 'board';
        break;
      }
      case 'chest': {
        session.resolved.add(tile.index);
        const roll = rng();
        if (roll < 0.4) {
          const c = randInt(6, 14);
          session.coins += c;
          session.loot.push(`🪙 ${c}`);
          session.pending = { type: 'chest', icon: '🪙', title: '보물상자 열림!', text: `엽전 ${c}개를 발견했어요.`, chips: [`엽전 +${c}`] };
          addLog(`🎁 보물상자에서 엽전 ${c}개 획득!`);
        } else if (roll < 0.7) {
          const itemId = roll < 0.55 ? 'churu' : 'item_goat_milk';
          session.items[itemId] = (session.items[itemId] || 0) + 1;
          session.loot.push(itemId === 'churu' ? '🍥 츄르' : '🥛 염소우유');
          const nm = itemId === 'churu' ? '🍥 츄르' : '🥛 염소우유';
          session.pending = { type: 'chest', icon: '🎁', title: '보물상자 열림!', text: `${nm} 간식을 발견했어요.`, chips: [`${nm} +1`] };
          addLog(`🎁 보물상자에서 ${nm} 간식 획득!`);
        } else {
          const owned = new Set([...(s.ownedAccessories || []), ...session.accessories]);
          const pool = ACCESSORIES_DATA.filter((a) => !owned.has(a.id));
          if (pool.length) {
            const acc = pool[Math.floor(rng() * pool.length) % pool.length];
            session.accessories.push(acc.id);
            session.loot.push(`🎀 ${acc.name}`);
            session.pending = { type: 'chest', icon: '🎀', title: '보물상자 열림!', text: `액세서리 「${acc.name}」을(를) 발견했어요!`, chips: [`🎀 ${acc.name}`] };
            addLog(`🎁 보물상자에서 액세서리 「${acc.name}」 획득!`);
          } else {
            const c = 10;
            session.coins += c;
            session.loot.push(`🪙 ${c}`);
            session.pending = { type: 'chest', icon: '🪙', title: '보물상자 열림!', text: `이미 모든 액세서리를 모았어요. 대신 엽전 ${c}개가 나왔어요.`, chips: [`엽전 +${c}`] };
            addLog(`🎁 보물상자에서 엽전 ${c}개 획득!`);
          }
        }
        session.phase = 'chest';
        break;
      }
      case 'merchant': {
        // 숨은 상인 — 구매는 한 번씩만(같은 타일 재방문 없음)
        session.phase = 'merchant';
        session.merchantBought = session.merchantBought || new Set();
        addLog('🛒 덮개 아래에서 숨은 상인이 고개를 내민다.');
        break;
      }
      case 'battle': {
        session.phase = 'battle';
        session.battleTileIdx = tile.index;
        const enemy = { ...tile.enemy, isBoss: false };
        session.amuletsUsed = 0;
        if (session.amulets > 0) {
          session.amulets -= 1;
          session.amuletsUsed = 1;
        }
        session.battle = createMusaBattle({ enemy, stats: s.stats, hp: session.hp, maxHp: session.maxHp, amulets: session.amuletsUsed });
        session.battleLog = [];
        addLog(`⚔️ 텃세 대결! ${enemy.name}(${MUSA_ENEMY_TYPES_V41[enemy.type]?.label || '야생형'})이(가) 길을 막았다!`);
        break;
      }
      case 'boss': {
        session.phase = 'battle';
        session.battleTileIdx = tile.index;
        const enemy = { ...tile.enemy, isBoss: true };
        session.amuletsUsed = 0;
        if (session.amulets > 0) {
          session.amulets -= 1;
          session.amuletsUsed = 1;
        }
        session.battle = createMusaBattle({ enemy, stats: s.stats, hp: session.hp, maxHp: session.maxHp, amulets: session.amuletsUsed });
        session.battleLog = [];
        addLog(`👑 구역 대장냥 ${enemy.name} 등장! (${MUSA_ENEMY_TYPES_V41[enemy.type]?.label || '야생형'})`);
        break;
      }
      case 'finish': {
        session.resolved.add(tile.index);
        session.completed = true;
        session.over = true;
        const bonusCoins = 10;
        const bonusFame = 5;
        session.coins += bonusCoins;
        session.fame += bonusFame;
        session.loot.push(`🏁 완주 +${bonusCoins}🪙`);
        addLog(`🏁 완주! 완주 보너스 엽전 ${bonusCoins}개 · 명성 ${bonusFame}.`);
        session.phase = 'summary';
        sfx(playAchievementChime);
        break;
      }
      default:
        session.resolved.add(tile.index);
        session.phase = 'board';
    }
    render();
  }

  function rollDice() {
    if (!session || session.phase !== 'board' || session.over) return;
    const steps = 1 + Math.floor(rng() * 2); // 주사위 1~2칸
    session.lastDice = steps;
    addLog(`🎲 주사위 ${steps} — ${steps}칸 이동!`);
    move(steps);
  }

  function step() {
    if (!session || session.phase !== 'board' || session.over) return;
    move(1);
  }

  function move(steps) {
    if (!session || session.over) return;
    const target = Math.min(session.tiles.length - 1, session.pos + steps);
    if (target === session.pos) return;
    session.pos = target;
    session.footsteps += 1;
    enterTile();
  }

  /* ---------------------------------------------------------------- 보물상자/상인 패널 */

  function chestPanel() {
    const p = session.pending;
    if (!p) return null;
    return el('div', { class: 'musa-panel', 'data-musa-chest-panel': '1' }, [
      el('h4', { class: 'mp-title', text: `${p.icon} ${p.title}` }),
      el('p', { class: 'mp-text', text: p.text }),
      el('div', { class: 'musa-reward-chips', 'data-musa-reward-chips': '1' }, (p.chips || []).map((c) => el('span', { class: 'chip', text: c }))),
      el('button', {
        type: 'button',
        class: 'btn primary',
        'data-musa-continue': '1',
        text: '계속 탐험하기 ▶',
        onclick: () => {
          session.pending = null;
          session.phase = 'board';
          render();
        },
      }),
    ]);
  }

  function merchantPanel() {
    const wallet = Number(s.coins) || 0;
    const list = el('div', { class: 'musa-merchant-list', 'data-musa-merchant-list': '1' });
    for (const offer of MUSA_MERCHANT_OFFERS_V41) {
      const bought = session.merchantBought && session.merchantBought.has(offer.id);
      const afford = wallet >= offer.price;
      const btn = el('button', {
        type: 'button',
        class: 'btn small primary',
        'data-musa-offer': offer.id,
        'data-price': String(offer.price),
        disabled: bought || !afford ? true : undefined,
        text: bought ? '구입 완료' : afford ? `${offer.price}🪙 구입` : `${offer.price - wallet}🪙 부족`,
      });
      btn.addEventListener('click', () => buyOffer(offer));
      list.appendChild(
        el('div', { class: 'musa-offer', 'data-musa-offer-row': offer.id }, [
          el('span', { class: 'mo-ico', text: offer.icon }),
          el('div', { class: 'mo-body' }, [el('div', { class: 'mo-name', text: offer.name }), el('div', { class: 'mo-desc', text: offer.desc })]),
          btn,
        ])
      );
    }
    return el('div', { class: 'musa-panel', 'data-musa-merchant-panel': '1' }, [
      el('h4', { class: 'mp-title', text: '🛒 숨은 상인' }),
      el('p', { class: 'mp-text', text: `“골목에서만 만나는 특별 할인이다옹. 지갑에 ${wallet}🪙 있군요.”` }),
      list,
      el('button', {
        type: 'button',
        class: 'btn ghost',
        'data-musa-merchant-leave': '1',
        text: '그냥 지나가기',
        onclick: () => {
          session.resolved.add(session.pos);
          session.phase = 'board';
          addLog('🛒 숨은 상인에게 인사하고 지나갔다.');
          render();
        },
      }),
    ]);
  }

  function buyOffer(offer) {
    if (!session || !session.merchantBought || session.merchantBought.has(offer.id)) return;
    const price = Number(offer.price) || 0;
    if ((Number(s.coins) || 0) < price) {
      shell.toast('엽전이 부족해요.', 1400);
      return;
    }
    s.coins = Math.max(0, Math.round((Number(s.coins) || 0) - price));
    e.save();
    session.merchantBought.add(offer.id);
    if (offer.item) {
      session.items[offer.item] = (session.items[offer.item] || 0) + (offer.qty || 1);
      session.loot.push(`${offer.icon} ${offer.name}`);
    }
    if (offer.heal) session.hp = Math.min(session.maxHp, session.hp + offer.heal);
    if (offer.amulet) session.amulets += offer.amulet;
    addLog(`🛒 ${offer.name} 구입! (${price}🪙)${offer.heal ? ` HP +${offer.heal}` : ''}${offer.amulet ? ' · 부적 1장' : ''}`);
    if (typeof shell.refresh === 'function') shell.refresh();
    render();
  }

  /* ---------------------------------------------------------------- 배틀 */

  function renderBattle() {
    const b = session.battle;
    const enemy = b.enemy;
    const type = MUSA_ENEMY_TYPES_V41[enemy.type] || MUSA_ENEMY_TYPES_V41.wild;
    const intent = musaEnemyIntent(b);
    const mySprite = assetUrl(`assets/sprites/${(e.breed && e.breed.sprite) || 'calico'}_happy.webp`);
    const enemySprite = assetUrl(`assets/sprites/${enemy.sprite}_${enemy.pose}.webp`);
    const weakSkill = MUSA_SKILLS_V41[type.weakTo];

    const vs = el('div', { class: 'musa-vs' }, [
      el('div', { class: 'musa-fighter is-player', 'data-musa-fighter': 'player' }, [
        el('span', { class: 'mf-avatar', 'data-musa-player-avatar': '1', 'data-cut': 'happy' }, [
          el('img', { src: mySprite, alt: s.catName || '우리 고양이' }),
        ]),
        el('span', { class: 'mf-name', text: s.catName || '내 고양이' }),
        el('span', { class: 'mf-type', text: '우리 고양이' }),
        el('span', { class: 'mf-hpbar' }, [el('i', { style: { width: `${Math.round((b.player.hp / b.player.maxHp) * 100)}%` } })]),
        el('span', { class: 'mf-hptext', 'data-musa-battle-hp': `${b.player.hp}/${b.player.maxHp}`, text: `❤️ ${b.player.hp}/${b.player.maxHp}${b.player.shield > 0 ? ` · 🧿 ${b.player.shield}` : ''}` }),
      ]),
      el('div', { class: 'musa-fighter is-enemy', 'data-musa-fighter': 'enemy' }, [
        el('img', { src: enemySprite, alt: enemy.name, 'data-enemy-sprite': `${enemy.sprite}_${enemy.pose}` }),
        el('span', { class: 'mf-name', text: `${enemy.isBoss ? '👑 ' : ''}${enemy.name}` }),
        el('span', { class: 'mf-type', text: `${type.icon} ${type.label}` }),
        el('span', { class: 'mf-hpbar' }, [el('i', { style: { width: `${Math.round((enemy.hp / enemy.maxHp) * 100)}%` }, data: { hp: String(enemy.hp) } })]),
        el('span', { class: 'mf-hptext', 'data-musa-enemy-hp': `${enemy.hp}/${enemy.maxHp}`, text: `❤️ ${enemy.hp}/${enemy.maxHp}` }),
      ]),
    ]);

    const intentEl = el('div', { class: 'musa-intent', 'data-musa-intent': intent.type }, [
      `적의 다음 행동: ${intent.icon} ${intent.label} · 약점 스킬: ${weakSkill ? `${weakSkill.icon} ${weakSkill.name}` : '-'}`,
    ]);

    const skills = el('div', { class: 'musa-skills', 'data-musa-skills': '1' });
    for (const skillId of MUSA_SKILL_ORDER_V41) {
      const skill = MUSA_SKILLS_V41[skillId];
      const adv = musaTypeLabel(skillId, enemy.type);
      const power = musaSkillPower(skillId, s.stats, enemy.type);
      const advCls = adv === '강함' ? 'strong' : adv === '약함' ? 'weak' : 'normal';
      const btn = el(
        'button',
        { type: 'button', class: 'musa-skill', 'data-musa-skill': skillId, 'data-advantage': adv, 'data-power': String(power) },
        [
          el('span', { class: 'ms-ico', text: skill.icon }),
          el('span', { class: 'ms-name', text: skill.name }),
          el('span', { class: `ms-adv ${advCls}`, text: `상성 ${adv} · ~${power}` }),
        ]
      );
      btn.addEventListener('click', () => useSkill(skillId));
      skills.appendChild(btn);
    }

    return el('div', { class: 'musa-panel musa-battle', 'data-musa-battle': '1' }, [
      el('h4', { class: 'mp-title', text: `${enemy.isBoss ? '👑 구역 대장냥 텃세 대결' : '⚔️ 텃세 대결'} · ${enemy.name}` }),
      vs,
      intentEl,
      skills,
      el('div', { class: 'musa-turnlog', 'data-musa-turnlog': '1', text: (session.battleLog || []).slice(-3).join('\n') || '스킬을 골라 공격하세요!' }),
    ]);
  }

  function useSkill(skillId) {
    if (!session || !session.battle || session.battle.over) return;
    const b = session.battle;
    const res = resolveMusaTurn(b, skillId);
    if (!res || !res.ok) return;
    session.hp = b.player.hp;
    session.battleLog = [...(session.battleLog || []), ...(res.lines || [])];
    addLog((res.lines || []).join(' / '));

    if (b.over) {
      const tile = session.tiles[session.battleTileIdx];
      if (b.winner === 'player') {
        const reward = b.enemy.reward || { coins: 0, fame: 0 };
        const c = Math.max(0, Math.round(Number(reward.coins) || 0));
        const f = Math.max(0, Math.round(Number(reward.fame) || 0));
        session.coins += c;
        session.fame += f;
        if (c) session.loot.push(`🪙 ${c}`);
        const statGain = b.enemy.isBoss ? { wild: 2, obedience: 2, curiosity: 2 } : { wild: 2 };
        for (const [k, v] of Object.entries(statGain)) session.stats[k] = (session.stats[k] || 0) + v;
        const shownStatGain = statGainCapped(statGain);
        if (b.enemy.isBoss) session.clearedBoss = true;
        session.resolved.add(session.battleTileIdx);
        session.pending = {
          type: 'battle',
          icon: b.enemy.isBoss ? '👑' : '⚔️',
          title: b.enemy.isBoss ? `구역 대장냥 ${b.enemy.name} 물리침!` : `${b.enemy.name} 물리침!`,
          text: b.enemy.isBoss ? '구역 대장냥을 꺾고 내 구역을 확보했어요! 특별 엽전과 명성도 함께 쌓였어요.' : '텃세 대결에서 이겼다. 길이 다시 열렸어요.',
          chips: [
            c ? `엽전 +${c}` : null,
            f ? `명성 +${f}` : null,
            ...Object.entries(shownStatGain).map(([k, v]) => `${STAT_KO[k] || k} +${v}`),
          ].filter(Boolean),
        };
        sfx(playAchievementChime);
      } else {
        session.defeated = true;
        session.over = true;
        session.phase = 'summary';
        addLog('💦 텃세 대결에서 밀려 영역 확장이 끝났다…');
      }
      session.battle = null;
    }
    render();
  }

  /* ---------------------------------------------------------------- 요약 */

  function summaryPanel() {
    const win = session.completed;
    const chips = [
      session.coins ? `엽전 +${session.coins}` : null,
      session.fame ? `명성 +${session.fame}` : null,
      ...Object.entries(session.items).filter(([, n]) => n > 0).map(([k, n]) => `${k === 'churu' ? '🍥 츄르' : k === 'item_goat_milk' ? '🥛 염소우유' : k} ×${n}`),
      ...session.accessories.map((id) => `🎀 ${(ACCESSORIES_DATA.find((a) => a.id === id) || {}).name || id}`),
      ...Object.entries(statGainCapped(session.stats)).map(([k, v]) => `${STAT_KO[k] || k} +${v}`),
    ].filter(Boolean);
    return el('div', { class: 'musa-panel', 'data-musa-summary': '1', 'data-musa-outcome': session.defeated ? 'defeat' : 'complete' }, [
      el('div', { class: 'musa-summary' }, [
        el('span', { class: 'ms-ico', text: win ? '🏁' : '💦' }),
        el('span', { class: 'ms-title', text: win ? `${session.course.name} 완주 · 내 구역 확보!` : '영역 확장 실패…' }),
        el('span', { class: 'mp-text', text: win ? '9칸 길을 모두 지나 구역 끝에 닿았어요 — 이 구역은 이제 우리 고양이의 영역! 모은 전리품은 지금 바로 반영됩니다.' : 'HP가 바닥나 여기서 멈췄어요. 모은 전리품은 그대로 가져갑니다.' }),
      ]),
      el('div', { class: 'musa-reward-chips', 'data-musa-summary-chips': '1' }, chips.length ? chips.map((c) => el('span', { class: 'chip', text: c })) : [el('span', { class: 'chip', text: '전리품 없음' })]),
      el('button', {
        type: 'button',
        class: 'btn primary',
        'data-musa-finish': '1',
        text: win ? '🎉 영역 확장 마치기' : '영역 확장 끝내기',
        onclick: () => finishAndClose(),
      }),
    ]);
  }

  function finishAndClose() {
    const res = finalize();
    shell.close();
    if (res && res.ok) {
      const a = res.applied || {};
      const parts = [];
      if (a.coins) parts.push(`엽전 +${a.coins}`);
      if (a.fame) parts.push(`명성 +${a.fame}`);
      if (a.accessories && a.accessories.length) parts.push(`액세서리 ${a.accessories.length}종`);
      const items = Object.entries(a.items || {});
      const ITEM_KO = { churu: '🍥 츄르', item_goat_milk: '🥛 염소우유' };
      if (items.length) parts.push(items.map(([k, n]) => `${ITEM_KO[k] || k} ×${n}`).join(', '));
      shell.toast(`⚔️ 영역 확장 종료! ${parts.join(' · ') || '전리품 없음'}`, 2600);
    }
  }

  /* ---------------------------------------------------------------- 렌더 */

  function render() {
    if (!session) {
      renderSelect();
      return;
    }
    clear(body);
    clear(foot);
    body.appendChild(buildHud());
    body.appendChild(buildBoard());
    const quitBtn = () =>
      el('button', { type: 'button', class: 'btn ghost grow', 'data-musa-close': '1', text: '영역 확장 그만두기', onclick: () => finishAndClose() });

    if (session.phase === 'battle' && session.battle) {
      body.appendChild(renderBattle());
      // v4.1.1 — 텃세 대결 카드의 우리 고양이에게도 착용 액세서리(수채화 SVG 파츠)를 아지트와 같은 위치로
      const av = body.querySelector('.musa-battle [data-musa-player-avatar]');
      if (av) decorateAvatarHost(av, Array.isArray(s.equippedAccessories) ? s.equippedAccessories : [], 'happy', { className: 'musa-acc-overlay' });
      foot.appendChild(quitBtn());
      return;
    }
    if (session.phase === 'chest' && session.pending) {
      body.appendChild(chestPanel());
      body.appendChild(el('div', { class: 'musa-log', 'data-musa-log': '1', text: session.log.slice(-6).join('\n') }));
      foot.appendChild(quitBtn());
      return;
    }
    if (session.phase === 'merchant') {
      body.appendChild(merchantPanel());
      body.appendChild(el('div', { class: 'musa-log', 'data-musa-log': '1', text: session.log.slice(-6).join('\n') }));
      foot.appendChild(quitBtn());
      return;
    }
    if (session.phase === 'summary' || session.over) {
      body.appendChild(summaryPanel());
      return;
    }
    if (session.pending) {
      // 전투 승리 보상 공개
      body.appendChild(chestPanel());
      body.appendChild(el('div', { class: 'musa-log', 'data-musa-log': '1', text: session.log.slice(-6).join('\n') }));
      foot.appendChild(quitBtn());
      return;
    }

    // 기본 보드 행동 버튼
    const actions = el('div', { class: 'musa-actions' }, [
      el('button', { type: 'button', class: 'btn primary', 'data-musa-step': '1', text: '🐾 한 칸 발걸음', onclick: step }),
      el('button', { type: 'button', class: 'btn', 'data-musa-dice': '1', text: '🎲 주사위 (1~2칸)', onclick: rollDice }),
    ]);
    body.appendChild(actions);
    body.appendChild(
      el('div', { class: 'musa-log', 'data-musa-log': '1', text: session.log.slice(-6).join('\n') })
    );
    foot.appendChild(quitBtn());
  }

  if (options.courseId) {
    const c = getMusaCourse(options.courseId);
    if (c) startCourse(c);
    else renderSelect();
  } else {
    renderSelect();
  }

  return {
    close: () => shell.close(),
    getSession: () => session,
    finalize,
  };
}

export default openMusaExpedition;
