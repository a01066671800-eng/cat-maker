// 아지트 상점 — v2.4 P0-3·P1-1: 표시 가격과 실제 차감액이 모두 상점 단일 가격 소스(shop_single_source)에서만 나온다.
//   탭: 🛋️ 소품(6) · 🍥 간식(3) · 🧶 장난감(3) · 🍚 기본(2) · 🎀 꾸미기(8) · 🖼️ 앨범 프레임(2)
import { el, clear, assetUrl } from './dom.js';
import { propArt } from '../data/art_map.js';
import { STAT_LABEL } from '../core/store.js';
import { APP_VERSION } from '../core/version.js';
import { SHOP_TABS, getShopDisplayList, getItemPrice } from '../core/shop_single_source.js';
// v4.0 — 대형 아지트 목표 5종(180~950엽전)
import { LONG_TERM_SHOP_GOALS_V40, ensureShopGoalsState } from '../core/district_requests_and_stories_v40.js';
// v4.1 — 액세서리 구매 즉시 착용 + 꾸미기 시트(미리보기) 바로 열기
import { openAccessorySheet } from './accessory_ui.js';
import { getAccessoryById } from '../data/accessories_data.js';
// v4.2.2 — 상점에서 아지트 소품 '놓아보기' 미리보기 바로 열기
import { openAzitDecorModal } from './azit_decor_ui_v34.js';

const SHOP_TAB_LIST = [...SHOP_TABS, { id: 'goals', label: '🏡 아지트 목표' }];
const GOAL_ICON = {
  warm_knit_nest: '🧺',
  sunlit_window_hammock: '☀️',
  hanok_shelter_deluxe: '🏯',
  two_story_wood_tower: '🪜',
  town_legend_signboard: '🏆',
};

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
  if (item.statBonus) {
    for (const [k, v] of Object.entries(item.statBonus)) {
      if (!v) continue;
      const label = { bond: '유대감', charm: '매력', stamina: '체력', curiosity: '호기심', wild: '야생미', obedience: '순응' }[k] || k;
      chips.push(`${label} +${v}`);
    }
  }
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
    for (const t of SHOP_TAB_LIST) {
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

  function buyByDef(def, buyBtn) {
    const isGoods = def.source === 'goods';
    const res = isGoods ? e.buy(def.id) : e.buyShopItem(def.id);
    if (!res.ok) {
      if (res.reason === 'NO_COINS') shell.toast(`엽전이 모자라요 (${res.price ?? getItemPrice(def.id, s)}🪙 필요)`);
      else if (res.reason === 'OWNED') shell.toast('이미 가지고 있는 물건이에요.');
      else shell.toast('지금은 살 수 없어요.');
      return;
    }
    if (def.source === 'extra' && def.rawCategory === 'decor') {
      // v3.4 — 구매 즉시 ownedProps 추가 + 최초 1회 자동 배치("아지트에 놓였어요!") · 무대 실시간 반영
      if (window.__V2__ && window.__V2__.shell && window.__V2__.shell.lastStage) {
        window.__V2__.shell.lastStage.setPlacedProps(s.placedProps);
      }
      shell.announceAlbum(res.newAlbum || []);
      // 앨범 알림 뒤에 배치 안내를 마지막으로 띄운다(사용자가 놓임 안내를 바로 본다)
      shell.toast(res.toastMessage || `🏡 ${def.name}이(가) 아지트에 놓였어요!`, 2200);
    } else if (def.source === 'accessory') {
      // v4.1 — 구매 즉시 그 부위에 바로 착용(같은 슬롯은 교체) · 아지트 무대에도 즉시 반영
      const acc = getAccessoryById(def.id);
      let equippedNow = false;
      if (acc) {
        const kept = (s.equippedAccessories || []).filter((id) => {
          const other = getAccessoryById(id);
          return other && other.slot !== acc.slot;
        });
        const next = e.setEquippedAccessories([...kept, acc.id]);
        equippedNow = next.includes(acc.id);
      }
      shell.toast(equippedNow ? `🎀 ${def.name} 구입! 바로 몸에 착용했어요` : `🎀 ${def.name} 구입! 꾸미기에서 착용할 수 있어요`, 2200);
      if (sfxCoinOk() && window.CM && window.CM.audio) window.CM.audio.play('coin');
    } else if (def.source === 'frame') {
      shell.toast(`🖼️ ${def.name} 구입! 추억 앨범에 적용됩니다.`);
    } else if (isGoods) {
      shell.toast(`${def.name} 구입! (남은 엽전 ${res.coins})`);
    } else {
      shell.toast(`${def.name} 구입! (보유 ${res.left}개)`);
    }
    // v2.6 P0 — 구매 직후 HUD 엽전을 0ms 로 맞춘다 (상점·정산·HUD 지연 불일치 0)
    if (window.__V2__ && window.__V2__.shell) window.__V2__.shell.refresh();
    refreshAll();
  }

  function sfxCoinOk() {
    return !(window.CM && window.CM.audio && window.CM.audio.muted);
  }

  /** v4.1 — 상점에서 액세서리 꾸미기 시트(미리보기·즉시 착용) 열기 · v4.2.2 입어보기 미리보기 바로 연결 */
  function openAccessoryFromShop(previewId = null) {
    const growth = e.stage || { label: '어른냥', scale: 1 };
    const spriteName = (e.breed && e.breed.sprite) || 'calico';
    return openAccessorySheet({
      container: document.body,
      gameState: e.accessoryStateView(),
      ownedIds: s.ownedAccessories || [],
      equippedIds: s.equippedAccessories || [],
      stageElement: shell.currentStageWrap || null,
      getPrice: (acc) => getItemPrice(acc.id, s),
      previewSpriteUrl: assetUrl(`assets/sprites/${spriteName}_happy.webp`),
      previewCut: 'happy',
      previewName: s.catName,
      previewStageLabel: `${growth.label} · ${s.week}주차`,
      previewScale: growth.scale || 1,
      previewBreed: e.breed && e.breed.id,
      initialPreviewId: previewId,
      getStageSpriteUrl: () => {
        const stg = shell.lastStage;
        const cb = stg && typeof stg.getCatBox === 'function' ? stg.getCatBox() : null;
        return assetUrl(`assets/sprites/${spriteName}_${(cb && cb.cut) || 'happy'}.webp`);
      },
      onBuy: (acc) => {
        e.recordAccessoryBuy(acc);
        shell.refresh();
      },
      onEquipChange: (ids) => {
        e.setEquippedAccessories(ids);
        shell.refresh();
      },
      onClose: () => {
        shell.refresh();
        draw();
      },
    });
  }

  /** v4.2.2 — 상점에서 아지트 소품 '놓아보기' 미리보기 모달 열기 */
  function openDecorFromShop(previewId = null) {
    const stg = shell.lastStage || null;
    const cb = stg && typeof stg.getCatBox === 'function' ? stg.getCatBox() : null;
    const spriteName = (e.breed && e.breed.sprite) || 'calico';
    return openAzitDecorModal(s, {
      mountEl: document.body,
      azitStage: stg,
      initialPreviewId: previewId,
      getPrice: (id) => getItemPrice(id, s),
      onBuy: (id) => {
        const res = e.buyShopItem(id);
        if (res && res.ok) {
          e.save();
          if (stg && typeof stg.setPlacedProps === 'function') stg.setPlacedProps(s.placedProps);
          shell.refresh();
        }
        return res;
      },
      catSpriteUrl: assetUrl(`assets/sprites/${spriteName}_${(cb && cb.cut) || 'happy'}.webp`),
      season: e.seasonId,
      onUpdate: () => {
        shell.refresh();
        draw();
      },
      onToast: (msg) => shell.toast(msg, 1600),
      onClose: () => {
        if (stg && typeof stg.setPlacedProps === 'function') stg.setPlacedProps(s.placedProps);
        shell.refresh();
        draw();
      },
    });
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
          (discount ? ` · 새 고양이로 이어하기 상점 ${Math.round(discount * 100)}% 할인 적용 중` : ''),
      })
    );
    // v2.6 P0 — 엽전이 모자랄 때만(상점 시트 내부에서만) 보상형 광고(+25엽전) 조건부 노출
    const supply = typeof e.careSupplyStatus === 'function' ? e.careSupplyStatus() : null;
    if (supply && (supply.showRewardedAdInSheet || tab === 'repeat')) {
      body.appendChild(
        el('div', { class: 'shop-supply-banner', 'data-shop-supply': '1' }, [
          el('span', {
            class: 'shop-supply-text',
            text: (supply.dryStock ?? 0) <= 0
              ? `🍚 사료가 떨어졌어요 — 4엽전으로 바로 살 수 있어요 (사료 ${supply.dryStock ?? 0} · 츄르 ${supply.churuStock ?? 0})`
              : `🍲 상비 소비처 — 영양 사료·수제 간식·계절 소모품·이웃 선물 키트를 반복 구매해 엽전을 순환시켜요.`,
          }),
          supply.showRewardedAdInSheet
            ? el('button', {
                type: 'button',
                class: 'shop-ad-btn',
                'data-ad-ready': '0',
                'aria-disabled': 'true',
                text: `📺 보상형 광고 +${supply.rewardedAdCoins ?? 25} 엽전 (곧 열려요)`,
                onclick: () => shell.openCoinAd(),
              })
            : null,
        ])
      );
    }

    // v4.0 — 대형 아지트 목표 탭(180~950엽전 · 구매 → 아지트 자동 배치 · 배치/치우기 토글)
    if (tab === 'goals') {
      drawGoals(body);
      return;
    }

    const grid = el('div', { class: 'shop-grid shop-tab-' + tab });
    // v4.2.2 — 소품 탭 상단: 아지트 미리보기(놓아보기) 바로 열기
    if (tab === 'decor') {
      body.appendChild(
        el('button', {
          type: 'button',
          class: 'board-open-btn shop-decor-open-btn',
          'data-shop-open-decor': '1',
          onclick: () => openDecorFromShop(null),
        }, [
          el('span', { class: 'ico', text: '🏡' }),
          el('span', { class: 'txt' }, [
            el('b', { text: '아지트 미리보기로 소품 놓아보기' }),
            el('span', { text: '구매 전에도 내 아지트·내 고양이 위에 놓이는 모습을 미리 볼 수 있어요' }),
          ]),
          el('span', { class: 'arr', text: '›' }),
        ])
      );
    }
    // v4.1 — 꾸미기 탭 상단: 액세서리 착용 시트(미리보기) 바로 열기
    if (tab === 'cosmetic') {
      body.appendChild(
        el('button', {
          type: 'button',
          class: 'board-open-btn shop-acc-open-btn',
          'data-shop-open-accessories': '1',
          onclick: () => openAccessoryFromShop(),
        }, [
          el('span', { class: 'ico', text: '🎀' }),
          el('span', { class: 'txt' }, [
            el('b', { text: '액세서리 미리보기로 바로 착용하기' }),
            el('span', { text: `고양이 몸에 액세서리를 입혀 보는 미리보기 · 착용 중 ${(s.equippedAccessories || []).length}개` }),
          ]),
          el('span', { class: 'arr', text: '›' }),
        ])
      );
    }
    for (const item of getShopDisplayList(s, tab)) {
      const art = propArt(SHOP_PROP_KEY[item.id] || '');
      const qty = item.oneTime ? 0 : s.inventory[item.id] || 0;
      const price = item.displayPrice;
      const owned = item.owned;
      const isAcc = item.source === 'accessory';
      const isDecor = item.source === 'extra' && item.rawCategory === 'decor';
      const equipped = isAcc && (s.equippedAccessories || []).includes(item.id);
      const buyBtn = el('button', {
        class: `btn small ${owned && !isAcc ? 'ghost' : 'primary'} si-buy`,
        text: owned ? (isAcc ? (equipped ? '착용 중 · 변경' : '🎀 착용하기') : '보유 중') : `${price}🪙 구입`,
        'data-price': String(price),
        'data-shop-id': item.id,
        disabled: owned && !isAcc ? true : undefined,
        onclick: () => {
          if (owned) {
            if (isAcc) openAccessoryFromShop();
            if (isDecor) openDecorFromShop(item.id);
            return;
          }
          buyByDef(item, buyBtn);
        },
      });
      // v4.2.2 — 구매 전 미리보기(입어보기 / 놓아보기) 바로가기
      const tryBtn = isAcc
        ? el('button', {
            type: 'button',
            class: 'btn small ghost si-tryon',
            text: '👀 입어보기',
            'data-shop-tryon-acc': item.id,
            onclick: (ev) => {
              ev.stopPropagation();
              openAccessoryFromShop(item.id);
            },
          })
        : isDecor
          ? el('button', {
              type: 'button',
              class: 'btn small ghost si-tryon',
              text: '👀 놓아보기',
              'data-shop-tryon-decor': item.id,
              onclick: (ev) => {
                ev.stopPropagation();
                openDecorFromShop(item.id);
              },
            })
          : null;
      grid.appendChild(
        el('div', { class: `shop-item${owned ? ' owned' : ''}${equipped ? ' equipped' : ''}`, 'data-shop-id': item.id, 'data-price': String(price), 'data-equipped': equipped ? '1' : '0' }, [
          el('div', { class: 'si-top' }, [
            el('span', { class: `ico${art ? ' si-art' : ''}`, 'data-art': art || null }, [
              art ? el('img', { src: assetUrl(art), alt: item.name, loading: 'lazy' }) : item.icon || ITEM_ICON[item.id] || '🎁',
            ]),
            el('b', { text: item.name }),
            qty > 0 ? el('span', { class: 'si-qty', text: `×${qty}` }) : null,
            equipped ? el('span', { class: 'si-qty', 'data-equipped-badge': '1', text: '착용 중' }) : null,
          ]),
          el('div', { class: 'si-desc', text: item.desc || item.description || '' }),
          el('div', { class: 'si-fx', text: effectChips(item) }),
          el('div', { class: 'si-actions' }, [buyBtn, tryBtn]),
        ])
      );
    }
    body.appendChild(grid);

    // 보유한 특별 간식·장난감·v2.6 반복 소비처 — 바로 사용
    const ownedExtra = Object.values(getShopDisplayList(s))
      .filter((i) => (i.source === 'extra' || i.source === 'repeat') && i.rawCategory !== 'decor' && (s.inventory[i.id] || 0) > 0);
    if (ownedExtra.length) {
      body.appendChild(el('div', { class: 'section-title' }, ['가방 · 보유 아이템', el('span', { text: '눌러서 바로 써요' })]));
      const bag = el('div', { class: 'bag-list' });
      for (const item of ownedExtra) {
        bag.appendChild(
          el('div', { class: 'bag-item' }, [
            el('span', { class: 'ico', text: ITEM_ICON[item.id] || '🎁' }),
            el('div', { class: 'bag-body' }, [
              el('b', { text: `${item.name} ×${s.inventory[item.id] || 0}` }),
              el('span', { text: effectChips(item) }),
            ]),
            el('button', {
              class: 'btn small primary',
              text: item.rawCategory === 'toy' ? '놀아주기' : '사용',
              onclick: () => {
                const res = e.useItem(item.id);
                if (!res.ok) shell.toast('지금은 쓸 수 없어요.');
                else {
                  shell.toast(`${item.name} 사용! ${item.rawCategory === 'toy' ? '신나게 놀았어요.' : `남은 수량 ${res.left}개`}`);
                  shell.announceAlbum(res.newAlbum || []);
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
        text: '아지트 소품을 모으면 앨범 「원목 2단 전망대」·「나만의 아지트」가 열려요. 꾸미기·앨범 프레임·특별 간식·소품은 갖고 싶을 때 모으는 선택 지출처예요.',
      })
    );
  }

  function drawGoals(host) {
    ensureShopGoalsState(s);
    const owned = new Set(s.ownedShopGoals || []);
    const listHost = el('div', { class: 'v40-goals-list', 'data-v40-goals-list': '1', style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
    for (const g of LONG_TERM_SHOP_GOALS_V40) {
      const isOwned = owned.has(g.id);
      const placed = (s.placedProps || []).includes(g.id);
      const canBuy = Number(s.coins) >= g.price;
      const foot = [];
      if (isOwned) {
        foot.push(
          el('button', {
            type: 'button',
            class: 'v40-goal-place',
            'data-v40-goal-place': g.id,
            text: placed ? '치우기' : '아지트에 놓기',
            onclick: () => {
              const res = e.toggleV40GoalPlacement(g.id);
              if (!res.ok) {
                shell.toast(res.message || '지금은 바꿀 수 없어요.');
                return;
              }
              if (window.__V2__ && window.__V2__.shell && window.__V2__.shell.lastStage) {
                window.__V2__.shell.lastStage.setPlacedProps(s.placedProps);
              }
              shell.toast(res.toastMessage || '배치를 바꿨어요.', 2000);
              refreshAll();
            },
          })
        );
        foot.push(el('span', { class: 'v40-goal-tier', text: placed ? '아지트에 배치됨' : '보관 중' }));
      } else {
        foot.push(
          el('button', {
            type: 'button',
            class: 'v40-goal-buy',
            'data-v40-goal-buy': g.id,
            disabled: canBuy ? undefined : true,
            text: canBuy ? `${g.price}🪙 들이기` : `엽전 ${g.price - Number(s.coins)}개 부족`,
            onclick: () => {
              const res = e.purchaseLongTermGoalV40(g.id);
              if (!res.ok) {
                shell.toast(res.message || '지금은 들일 수 없어요.');
                return;
              }
              if (window.__V2__ && window.__V2__.shell && window.__V2__.shell.lastStage) {
                window.__V2__.shell.lastStage.setPlacedProps(s.placedProps);
              }
              shell.toast(res.toastMessage || `${g.name}을(를) 아지트에 들였어요!`, 2400);
              refreshAll();
            },
          })
        );
      }
      listHost.appendChild(
        el('div', { class: `v40-goal-card${isOwned ? ' owned' : ''}`, 'data-v40-goal-id': g.id, 'data-v40-goal-price': String(g.price), 'data-v40-goal-owned': isOwned ? '1' : '0', 'data-v40-goal-placed': placed ? '1' : '0' }, [
          el('div', { class: 'v40-goal-top' }, [
            el('span', { class: 'v40-goal-name', text: `${GOAL_ICON[g.id] || '🏡'} ${g.name}` }),
            el('span', { class: 'v40-goal-tier', text: `목표 ${g.tier}` }),
          ]),
          el('div', { class: 'v40-goal-desc', text: g.desc }),
          el('div', { class: 'v40-goal-foot' }, foot),
        ])
      );
    }
    host.appendChild(listHost);
    host.appendChild(
      el('p', {
        class: 'town-tip',
        text: '대형 아지트 목표 5종 — 오래 모아 들이는 큰 목표예요. 들이면 아지트에 바로 놓이고, ☰ 메뉴 > 아지트 꾸미기에서 언제든 치우거나 다시 놓을 수 있어요.',
      })
    );
  }

  draw();
  shell.open(
    el('div', { class: 'sheet shop-sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: '아지트 상점' }), el('span', { class: 'badge-type', text: `새 골목 이야기 · ${APP_VERSION}` })]),
      tabsEl,
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

export default openShop;
