// 아지트 상점 — 기본 사료·츄르 + 확장 소품 6종(아지트 꾸미기) + 특별 간식·장난감 6종
import { el, clear, assetUrl } from './dom.js';
import { SHOP_ITEMS_EXTRA } from '../data/shop_npc_extra_data.js';
import { propArt } from '../data/art_map.js';
import { shopItemById, decorKeyOf } from '../core/engine.js';
import { STAT_LABEL } from '../core/store.js';
import { APP_VERSION } from '../core/version.js';

const ITEM_ICON = {
  decor_hanji_lamp: '🏮',
  decor_cat_tower_mini: '🏰',
  decor_knitted_rug: '🧶',
  decor_ceramic_fountain: '⛲',
  decor_catgrass_pot: '🌱',
  decor_wind_chime: '🎐',
  item_salmon_steak: '🐟',
  item_goat_milk: '🥛',
  item_catnip_ball: '🟣',
  toy_pheasant_wand: '🪶',
  toy_wool_mouse: '🐭',
  toy_laser_pointer: '🔴',
};

const TABS = [
  { id: 'decor', label: '🛋️ 소품', icon: '🛋️' },
  { id: 'consumable', label: '🍥 간식', icon: '🍥' },
  { id: 'toy', label: '🧶 장난감', icon: '🧶' },
  { id: 'goods', label: '🍚 기본', icon: '🍚' },
];

/** 9차 — 상점 아이템 → 아지트 소품 도감 그림 키 (일러스트가 있는 것만) */
const SHOP_PROP_KEY = {
  decor_hanji_lamp: 'mood_lamp',
  decor_cat_tower_mini: 'cat_tower_2tier',
  decor_knitted_rug: 'check_cushion',
  decor_ceramic_fountain: 'water_fountain',
  decor_catgrass_pot: 'cat_grass',
  item_catnip_ball: 'catnip_pillow',
  toy_pheasant_wand: 'feather_wand',
};

const STAT_LINE_KEYS = ['obedience', 'wild', 'curiosity', 'bond'];

function effectChips(item) {
  const chips = [];
  for (const k of STAT_LINE_KEYS) {
    const v = item.statDelta?.[k];
    if (v) chips.push(`${STAT_LABEL[k] || k} +${v}`);
  }
  if (item.statDelta?.stamina) chips.push(`체력 ${item.statDelta.stamina > 0 ? '+' : ''}${item.statDelta.stamina}`);
  if (item.staminaHeal) chips.push(`체력 ${item.staminaHeal > 0 ? '+' : ''}${item.staminaHeal}`);
  if (item.moodDelta) chips.push(`기분 +${item.moodDelta}`);
  return chips.join(' · ');
}

export function openShop(shell) {
  const e = shell.engine;
  const s = e.state;
  let tab = 'decor';

  const tabsEl = el('div', { class: 'shop-tabs' });
  const body = el('div', { class: 'sheet-body' });

  function refreshAll() {
    shell.refresh();
    draw();
  }

  function drawTabs() {
    clear(tabsEl);
    for (const t of TABS) {
      tabsEl.appendChild(
        el('button', {
          class: `shop-tab${tab === t.id ? ' on' : ''}`,
          text: t.label,
          onclick: () => {
            tab = t.id;
            draw();
          },
        })
      );
    }
  }

  function draw() {
    drawTabs();
    clear(body);

    const discount = s.modifiers?.shopDiscountRate || 0;
    body.appendChild(
      el('p', {
        class: 'ev-desc',
        text:
          `가진 엽전 ${s.coins}🪙 · 사료 ${s.inventory.dryFood || 0}개 · 츄르 ${s.inventory.churu || 0}개` +
          (discount ? ` · 뉴게임+ 상점 ${Math.round(discount * 100)}% 할인 적용 중` : ''),
      })
    );

    if (tab === 'goods') {
      const grid = el('div', { class: 'shop-grid' });
      [
        { id: 'dryFood', icon: '🍚', name: '사료 1개', price: 2, desc: '배부름 +22' },
        { id: 'churu', icon: '🍥', name: '츄르 1개', price: 4, desc: '배부름 +14 · 기분 +10' },
      ].forEach((g) => {
        grid.appendChild(
          el('div', { class: 'shop-item' }, [
            el('div', { class: 'si-top' }, [el('span', { class: 'ico', text: g.icon }), el('b', { text: g.name })]),
            el('div', { class: 'si-desc', text: g.desc }),
            el('button', {
              class: 'btn small primary si-buy',
              text: `${g.price}🪙 구입`,
              onclick: () => {
                const res = e.buy(g.id);
                if (!res.ok) shell.toast(res.reason === 'NO_COINS' ? '엽전이 모자라요. 의뢰·탐험으로 모아 보세요.' : '지금은 살 수 없어요.');
                else shell.toast(`${g.name} 구입! (남은 엽전 ${res.coins})`);
                refreshAll();
              },
            }),
          ])
        );
      });
      body.appendChild(grid);
    } else {
      const items = SHOP_ITEMS_EXTRA.filter((i) => i.category === tab);
      const grid = el('div', { class: 'shop-grid' });
      for (const item of items) {
        const price = Math.round(item.price * (1 - discount));
        const ownedDecor = item.category === 'decor' && (s.decor || []).includes(decorKeyOf(item.id));
        const qty = item.category === 'decor' ? 0 : s.inventory[item.id] || 0;
        const buyBtn = el('button', {
          class: `btn small ${ownedDecor ? 'ghost' : 'primary'} si-buy`,
          text: ownedDecor ? '보유 중' : `${price}🪙 구입`,
          disabled: ownedDecor ? true : undefined,
          onclick: () => {
            if (ownedDecor) return;
            const res = e.buyShopItem(item.id);
            if (!res.ok) {
              shell.toast(res.reason === 'NO_COINS' ? `엽전이 모자라요 (${res.price}🪙 필요)` : res.reason === 'OWNED' ? '이미 가진 소품이에요.' : '지금은 살 수 없어요.');
            } else if (item.category === 'decor') {
              shell.toast(`🛋️ ${item.name} 배치 완료!`);
              shell.announceAlbum(res.newAlbum || []);
            } else {
              shell.toast(`${item.name} 구입! (보유 ${res.left}개)`);
            }
            refreshAll();
          },
        });
        const itemArt = propArt(SHOP_PROP_KEY[item.id] || '');
        grid.appendChild(
          el('div', { class: `shop-item${ownedDecor ? ' owned' : ''}` }, [
            el('div', { class: 'si-top' }, [
              el('span', { class: `ico${itemArt ? ' si-art' : ''}`, 'data-art': itemArt || null }, [
                itemArt ? el('img', { src: assetUrl(itemArt), alt: item.name, loading: 'lazy' }) : ITEM_ICON[item.id] || '🎁',
              ]),
              el('b', { text: item.name }),
              qty > 0 ? el('span', { class: 'si-qty', text: `×${qty}` }) : null,
            ]),
            el('div', { class: 'si-desc', text: item.description }),
            el('div', { class: 'si-fx', text: effectChips(item) }),
            buyBtn,
          ])
        );
      }
      body.appendChild(grid);
    }

    // 보유한 특별 간식·장난감 — 바로 사용
    const owned = SHOP_ITEMS_EXTRA.filter((i) => i.category !== 'decor' && (s.inventory[i.id] || 0) > 0);
    if (owned.length) {
      body.appendChild(el('div', { class: 'section-title' }, ['가방 · 보유 아이템', el('span', { text: '눌러서 바로 써요' })]));
      const bag = el('div', { class: 'bag-list' });
      for (const item of owned) {
        bag.appendChild(
          el('div', { class: 'bag-item' }, [
            el('span', { class: 'ico', text: ITEM_ICON[item.id] || '🎁' }),
            el('div', { class: 'bag-body' }, [
              el('b', { text: `${item.name} ×${s.inventory[item.id] || 0}` }),
              el('span', { text: effectChips(item) }),
            ]),
            el('button', {
              class: 'btn small primary',
              text: item.category === 'toy' ? '놀아주기' : '사용',
              onclick: () => {
                const res = e.useItem(item.id);
                if (!res.ok) shell.toast('지금은 쓸 수 없어요.');
                else {
                  shell.toast(`${item.name} 사용! ${item.category === 'toy' ? '신나게 놀았어요.' : `남은 수량 ${res.left}개`}`);
                  shell.announceAlbum(res.newAlbum || []);
                  if (typeof shell.toast === 'function' && owned.length === 1) shell.refresh();
                }
                refreshAll();
              },
            }),
          ])
        );
      }
      body.appendChild(bag);
    }

    body.appendChild(
      el('p', {
        class: 'town-tip',
        text: '아지트 소품을 모으면 앨범 「원목 2단 전망대」·「나만의 아지트」가 열려요. 소품 효과는 배치 즉시 적용됩니다.',
      })
    );
  }

  draw();
  shell.open(
    el('div', { class: 'sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: '아지트 상점' }), el('span', { class: 'badge-type', text: `새 골목 이야기 · ${APP_VERSION}` })]),
      tabsEl,
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

export default openShop;
