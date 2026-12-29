// 아지트 상점 — v2.4 P0-3·P1-1: 표시 가격과 실제 차감액이 모두 상점 단일 가격 소스(shop_single_source)에서만 나온다.
//   탭: 🛋️ 소품(6) · 🍥 간식(3) · 🧶 장난감(3) · 🍚 기본(2) · 🍲 상비 · 🖼️ 앨범 프레임(2) · 🏡 아지트 목표 (v4.2.4: 🎀 꾸미기(액세서리) 탭 제거)
import { withParticleKo, pickParticleKo } from '../core/particles_v49.js';
import { el, clear, assetUrl } from './dom.js';
import { propArt } from '../data/art_map.js';
import { STAT_LABEL } from '../core/store.js';
import { APP_VERSION } from '../core/version.js';
import { SHOP_TABS, getShopDisplayList, getItemPrice } from '../core/shop_single_source.js';
// v4.0 — 대형 아지트 목표 5종(180~950엽전)
import { LONG_TERM_SHOP_GOALS_V40, ensureShopGoalsState } from '../core/district_requests_and_stories_v40.js';
// v4.2.2 — 상점에서 아지트 소품 '놓아보기' 미리보기 바로 열기 · v4.3 수채화 파츠·3단계 업그레이드
import { openAzitDecorModal, AZIT_PROP_ART_SRC } from './azit_decor_ui_v34.js';
import { AZIT_PROP_CATALOG } from '../stage/azit_prop_placement_v34.js';
import { AZIT_UPGRADE_CHAINS_V43, getUpgradeChainProgress, upgradeChainOfProp } from '../data/azit_upgrade_chains_v43.js';
// v4.3 — 대회·대결 준비 버프 간식 활성/대기 표시
import { ensureActiveBuffs, BUFF_SNACKS_V43, BUFF_ALREADY_ACTIVE_MESSAGE_V432 } from '../core/buff_snacks_v43.js';
// v4.11.1 — 보상형 광고 진입점(남은 n/3회) · 엽전 부족(구매 불가 카드) 판정 단일 소스
import { formatRewardedAdEntryLabel, isCoinShortfallForShop } from '../core/coin_economy_rebalance.js';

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
  if (item.fullDelta) chips.push(`배부름 +${item.fullDelta}`);
  if (item.moodDelta) chips.push(`기분 +${item.moodDelta}`);
  // v4.3 — 특식 방치 회복 · 버프 간식 효과를 상점 카드에 그대로 보여 준다
  if (item.neglectRecover) chips.push(`방치 -${item.neglectRecover}주 회복`);
  if (item.buff) {
    const bdef = BUFF_SNACKS_V43[item.buff];
    chips.push(bdef ? `${bdef.icon} ${bdef.targetLabel} +${Math.round(bdef.percent * 100)}%` : `버프 +${item.buffPercent || 15}%`);
  }
  return chips.join(' · ');
}

/** 아지트 소품 수채화 투명 파츠 — 상점 썸네일용 (v4.3 Lv.3 신상 3종 포함) */
function decorArtOf(item) {
  if (!item) return null;
  const meta = AZIT_PROP_CATALOG[item.id];
  const stageProp = meta && meta.stageProp;
  if (stageProp && AZIT_PROP_ART_SRC[stageProp]) return AZIT_PROP_ART_SRC[stageProp];
  return propArt(SHOP_PROP_KEY[item.id] || '');
}

export function openShop(shell) {
  const e = shell.engine;
  const s = e.state;
  ensureActiveBuffs(s);
  let tab = 'decor';

  const tabsEl = el('div', { class: 'shop-tabs' });
  const body = el('div', { class: 'sheet-body' });

  function refreshAll() {
    shell.refresh();
    draw();
  }

  /** v4.11.1 — 보상형 광고 진입 버튼 (단일 소스 상태 · 남은 n/3회 표시 · 눌리면 정직한 안내) */
  function adInfoNow() {
    return typeof e.adCoinInfo === 'function' ? e.adCoinInfo() : null;
  }
  function makeShopAdBtn({ compact = false } = {}) {
    const info = adInfoNow() || {};
    return el('button', {
      type: 'button',
      class: compact ? 'si-ad-btn shop-ad-btn' : 'shop-ad-btn',
      'data-shop-ad': compact ? 'card' : 'banner',
      'data-ad-remaining': String(info.remaining ?? ''),
      'data-ad-limit': String(info.limit ?? ''),
      'data-ad-ready': info.ready ? '1' : '0',
      'aria-disabled': info.remaining === 0 ? 'true' : null,
      text: formatRewardedAdEntryLabel(info, { compact }),
      onclick: () => shell.openCoinAd(),
    });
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
      shell.toast(res.toastMessage || `🏡 ${def.name}${pickParticleKo(def.name, '이(가)')} 아지트에 놓였어요!`, 2200);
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

  /** v4.3 — 상점 카드 1장 (소품·특식·버프 간식 공용) */
  function makeShopItemCard(item) {
    const art = decorArtOf(item);
    const qty = item.oneTime ? 0 : s.inventory[item.id] || 0;
    const price = item.displayPrice;
    const owned = item.owned;
    const isDecor = item.source === 'extra' && item.rawCategory === 'decor';
    const buffDef = item.buff ? BUFF_SNACKS_V43[item.buff] : null;
    const buffActive = !!(buffDef && s.activeBuffs && s.activeBuffs[buffDef.id]);
    const buyBtn = el('button', {
      class: `btn small ${owned ? 'ghost' : 'primary'} si-buy`,
      text: owned ? '보유 중' : `${price}🪙 구입`,
      'data-price': String(price),
      'data-shop-id': item.id,
      disabled: owned ? true : undefined,
      onclick: () => {
        if (owned) return;
        buyByDef(item, buyBtn);
      },
    });
    // v4.3 — 보유 중인 버프 간식을 카드에서 바로 사용 (v4.3.2: 이미 활성 중이면 중복 사용 차단)
    const useBtn = buffDef && qty > 0
      ? el('button', {
          type: 'button',
          class: `btn small ${buffActive ? 'ghost' : 'primary'} si-use-buff`,
          'data-use-buff': item.id,
          'data-buff-active': buffActive ? '1' : '0',
          disabled: buffActive ? true : undefined,
          text: buffActive ? `${buffDef.icon} 적용 중` : `${buffDef.icon} 사용`,
          onclick: () => {
            if (buffActive) {
              shell.toast(BUFF_ALREADY_ACTIVE_MESSAGE_V432, 2000);
              return;
            }
            const res = e.useItem(item.id);
            if (!res || !res.ok) {
              shell.toast(res && res.reason === 'ALREADY_ACTIVE' ? (res.message || BUFF_ALREADY_ACTIVE_MESSAGE_V432) : '지금은 쓸 수 없어요.');
            } else {
              shell.toast(`${buffDef.icon} ${item.name} 사용! ${buffDef.chipText} 버프 활성!`, 2200);
              shell.announceAlbum(res.newAlbum || []);
            }
            shell.refresh();
            draw();
          },
        })
      : null;
    const actions = [buyBtn, tryBtnFor(item), useBtn].filter(Boolean);
    const unaffordable = !owned && Number(price) > Number(s.coins || 0);
    return el('div', { class: `shop-item${owned ? ' owned' : ''}${unaffordable ? ' is-short' : ''}`, 'data-shop-id': item.id, 'data-price': String(price), 'data-short': unaffordable ? '1' : '0' }, [
      el('div', { class: 'si-top' }, [
        el('span', { class: `ico${art ? ' si-art' : ''}`, 'data-art': art || null }, [
          art ? el('img', { src: assetUrl(art), alt: item.name, loading: 'lazy' }) : item.icon || ITEM_ICON[item.id] || '🎁',
        ]),
        el('b', { text: item.name }),
        qty > 0 ? el('span', { class: 'si-qty', text: `×${qty}` }) : null,
      ]),
      el('div', { class: 'si-desc', text: item.desc || item.description || '' }),
      el('div', { class: 'si-fx', text: effectChips(item) }),
      buffDef
        ? el('div', {
            class: `si-buff-status${buffActive ? ' is-active' : ''}`,
            'data-buff-status': buffDef.id,
            'data-active': buffActive ? '1' : '0',
            text: buffActive ? `${buffDef.chipText} 버프 활성 중! ${BUFF_ALREADY_ACTIVE_MESSAGE_V432}` : `버프 대기 중 — 사용하면 다음 한 판 ${buffDef.percentLabel} ↑`,
          })
        : null,
      el('div', { class: 'si-actions' }, actions),
      // v4.11.1 — 엽전이 부족해 지금 살 수 없는 카드 바로 아래에 보상형 광고 진입점(남은 n/3회)
      unaffordable ? makeShopAdBtn({ compact: true }) : null,
    ]);
  }

  function tryBtnFor(item) {
    const isDecor = item.source === 'extra' && item.rawCategory === 'decor';
    if (!isDecor) return null;
    return el('button', {
      type: 'button',
      class: 'btn small ghost si-tryon',
      text: '👀 놓아보기',
      'data-shop-tryon-decor': item.id,
      onclick: (ev) => {
        ev.stopPropagation();
        openDecorFromShop(item.id);
      },
    });
  }

  /** v4.3 — 아지트 3단계 업그레이드 체인 3종 (Lv.1 → Lv.2 → Lv.3 진행도 + 수채화 썸네일 + 구매/업그레이드) */
  function drawDecorChains(host) {
    host.appendChild(
      el('div', { class: 'v43-upgrades-head' }, [
        el('span', { class: 'v43-upgrades-title', text: '🏡 아지트 3단계 업그레이드' }),
        el('span', { class: 'v43-upgrades-sub', text: 'Lv.1 → Lv.2 → Lv.3 · Lv.2 보유 시 Lv.3 20% 할인' }),
      ])
    );
    const display = getShopDisplayList(s, 'decor');
    const byId = Object.fromEntries(display.map((it) => [it.id, it]));
    for (const chain of AZIT_UPGRADE_CHAINS_V43) {
      const prog = getUpgradeChainProgress(s, chain.id);
      const card = el('div', {
        class: `v43-chain-card v43-shop-chain${prog.highestOwnedTier >= 3 ? ' is-max' : ''}`,
        'data-upgrade-chain': chain.id,
        'data-highest-tier': String(prog.highestOwnedTier),
        'data-placed-tier': String(prog.placedTier),
        'data-next-tier': prog.nextTier ? String(prog.nextTier) : '',
      });
      card.appendChild(
        el('div', { class: 'v43-chain-head' }, [
          el('span', { class: 'v43-chain-name', text: `${chain.icon} ${chain.label}` }),
          el('span', {
            class: 'v43-chain-lv',
            'data-chain-level': chain.id,
            text: prog.highestOwnedTier >= 3 ? 'Lv.3 최고 단계 완성 🏆' : `Lv.${prog.highestOwnedTier} 보유 → Lv.${prog.nextTier} 업그레이드 가능`,
          }),
        ])
      );
      const track = el('div', { class: 'v43-tier-track', 'data-tier-track': chain.id });
      chain.tiers.forEach((t, idx) => {
        if (idx > 0) track.appendChild(el('span', { class: 'v43-tier-arrow', text: '→' }));
        const ownedTier = !!prog.owned[t.tier];
        const placedTier = prog.placedTier === t.tier;
        const item = t.id ? byId[t.id] : null;
        const price = item ? item.displayPrice : 0;
        // v4.3.2 — 할인율 하드코딩 제거: 정가(basePrice) 대비 실제 표시가로 계산
        const pct = item && Number(item.basePrice) > Number(price) && Number(item.basePrice) > 0
          ? Math.round((1 - Number(price) / Number(item.basePrice)) * 100)
          : 0;
        const discounted = pct > 0;
        const node = el('div', {
          class: `v43-tier-node${ownedTier ? ' is-owned' : ''}${placedTier ? ' is-placed' : ''}${prog.nextTier === t.tier ? ' is-next' : ''}`,
          'data-tier-node': String(t.tier),
          'data-tier-id': t.id || '',
          'data-owned': ownedTier ? '1' : '0',
          'data-placed': placedTier ? '1' : '0',
        });
        node.appendChild(el('span', { class: 'tn-lv', text: `Lv.${t.tier}${t.tier === 1 ? ' 기본' : ''}` }));
        const artSrc = item ? decorArtOf(item) : null;
        if (artSrc) {
          node.appendChild(el('span', { class: 'tn-thumb' }, [el('img', { src: assetUrl(artSrc), alt: t.name, 'data-tier-thumb': t.id })]));
        } else {
          node.appendChild(el('span', { class: 'tn-ico', text: t.icon || chain.icon }));
        }
        node.appendChild(el('span', { class: 'tn-name', text: t.name }));
        let statusText;
        if (t.tier === 1) statusText = '기본';
        else if (ownedTier) statusText = placedTier ? '배치 중' : '보유 중';
        else if (discounted) statusText = `${t.price}🪙 → ${price}🪙 (-${pct}%)`;
        else statusText = `${price}🪙`;
        node.appendChild(
          el('span', {
            class: `tn-status${discounted ? ' is-deal' : ''}`,
            'data-tier-status': t.id || 'lv1',
            'data-price': t.id ? String(price) : '0',
            text: statusText,
          })
        );
        track.appendChild(node);
      });
      card.appendChild(track);

      const actRow = el('div', { class: 'v43-shop-row' });
      for (const t of chain.tiers.filter((x) => x.id)) {
        const item = byId[t.id];
        if (!item) continue;
        const owned = item.owned;
        const price = item.displayPrice;
        const pct = item && Number(item.basePrice) > Number(price) && Number(item.basePrice) > 0
          ? Math.round((1 - Number(price) / Number(item.basePrice)) * 100)
          : 0;
        const discounted = pct > 0;
        const buyLabel = owned ? '보유 중' : discounted ? `${price}🪙 업그레이드` : `${price}🪙 구입`;
        const buyBtn = el('button', {
          type: 'button',
          class: `btn small ${owned ? 'ghost' : 'primary'} si-buy`,
          'data-shop-id': item.id,
          'data-price': String(price),
          'data-discount': discounted ? String(pct) : '0',
          disabled: owned ? true : undefined,
          text: buyLabel,
          onclick: () => {
            if (owned) return;
            buyByDef(item, buyBtn);
          },
        });
        const tryBtn = el('button', {
          type: 'button',
          class: 'si-try-mini',
          'data-shop-tryon-decor': item.id,
          text: '👀 놓아보기',
          onclick: (ev) => {
            ev.stopPropagation();
            openDecorFromShop(item.id);
          },
        });
        actRow.appendChild(el('div', { class: 'v43-shop-tier-act', 'data-tier': String(t.tier), 'data-shop-id': item.id }, [buyBtn, tryBtn]));
      }
      card.appendChild(actRow);
      // v4.11 — 상점 카드에도 다음 구매 단계(최고 단계면 최종 단계) 소품 설명 — 구매 즉시·보유 효과 실수치를 상점에서 바로 확인
      {
        const descTier = prog.nextTier ? chain.tiers.find((x) => x.tier === prog.nextTier) : chain.tiers[chain.tiers.length - 1];
        const descItem = descTier && descTier.id ? byId[descTier.id] : null;
        if (descItem) {
          card.appendChild(
            el('div', { class: 'v43-shop-desc', 'data-shop-desc': descItem.id, text: descItem.desc || descItem.description || '' })
          );
        }
      }
      // v4.11.1 — 이 사슬에 지금 엽전으로 살 수 없는 단계가 있으면 카드 안에 보상형 광고 진입점(남은 n/3회)
      const coinsInChain = Number(s.coins || 0);
      const chainShortfall = chain.tiers.some((t) => {
        if (!t.id) return false;
        const it = byId[t.id];
        return !!(it && !it.owned && Number(it.displayPrice) > coinsInChain);
      });
      if (chainShortfall) card.appendChild(makeShopAdBtn({ compact: true }));
      host.appendChild(card);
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
          (discount ? ` · 새 고양이로 이어하기 상점 ${Math.round(discount * 100)}% 할인 적용 중` : ''),
      })
    );
    // v2.6 P0 — 엽전이 모자랄 때만(상점 시트 내부에서만) 보상형 광고(+25엽전) 조건부 노출
    // v4.11.1 — '부족 시점' 판정: 이번 탭에서 못 사는 품목이 있으면 배너 + 광고 진입점(남은 n/3회)
    // v4.11.1.1 — 배너·광고 진입점을 '실제로 못 사는 품목(현재 탭 tabShortfall)' 또는 '실제 사료 공급 부족(dryStock <= 0)'과 정확히 일치시킨다
    //              (돌봄 공급 판정 showRewardedAdInSheet 의 '둘 다 사면 모자라는 구간'은 상점 탭 구매 가능 여부와 무관하므로 여기서는 쓰지 않는다)
    const supply = typeof e.careSupplyStatus === 'function' ? e.careSupplyStatus() : null;
    const coinsNow = Number(s.coins || 0);
    let tabShortfall = false;
    if (tab === 'goals') {
      ensureShopGoalsState(s);
      const ownedGoalSet = new Set(s.ownedShopGoals || []);
      tabShortfall = LONG_TERM_SHOP_GOALS_V40.some((g) => !ownedGoalSet.has(g.id) && Number(g.price) > coinsNow);
    } else {
      tabShortfall = isCoinShortfallForShop(coinsNow, getShopDisplayList(s, tab));
    }
    const dryEmpty = !!(supply && Number(supply.dryStock ?? 0) <= 0);
    const shopShortfall = tabShortfall || dryEmpty;
    if (supply && (shopShortfall || tab === 'repeat')) {
      body.appendChild(
        el('div', { class: 'shop-supply-banner', 'data-shop-supply': '1', 'data-shop-shortfall': shopShortfall ? '1' : '0' }, [
          el('span', {
            class: 'shop-supply-text',
            text: dryEmpty
              ? (supply.canAffordFood
                ? `🍚 사료가 떨어졌어요 — ${supply.dryPrice ?? 4}엽전으로 바로 살 수 있어요 (사료 ${supply.dryStock ?? 0} · 츄르 ${supply.churuStock ?? 0})`
                : `🍚 사료가 떨어졌어요 — 가진 엽전 ${coinsNow}개로는 살 수 없어요. 보상형 광고로 +${supply.rewardedAdCoins ?? 25}엽전을 더 받을 수 있어요. (사료 ${supply.dryStock ?? 0} · 츄르 ${supply.churuStock ?? 0})`)
              : shopShortfall
                ? `🪙 가진 엽전 ${coinsNow}개 — 지금은 살 수 없는 품목이 있어요. 보상형 광고로 +${supply.rewardedAdCoins ?? 25}엽전을 더 받을 수 있어요.`
                : `🍲 상비 소비처 — 영양 사료·수제 간식·계절 소모품·이웃 선물 키트를 반복 구매해 엽전을 순환시켜요.`,
          }),
          shopShortfall ? makeShopAdBtn() : null,
        ])
      );
    }

    // v4.0 — 대형 아지트 목표 탭(180~950엽전 · 구매 → 아지트 자동 배치 · 배치/치우기 토글)
    if (tab === 'goals') {
      drawGoals(body);
      return;
    }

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

    if (tab === 'decor') {
      // v4.3 — 3단계 업그레이드 체인 3종(Lv.1→2→3) + 기존 장식 소품 3종
      drawDecorChains(body);
      body.appendChild(
        el('div', { class: 'v43-shop-section', 'data-shop-section': 'decor-extras', text: '🪴 장식 소품 — 기존 3종 그대로 유지' })
      );
      const decorOnly = getShopDisplayList(s, 'decor').filter((it) => !upgradeChainOfProp(it.id));
      const grid = el('div', { class: 'shop-grid shop-tab-' + tab });
      for (const item of decorOnly) grid.appendChild(makeShopItemCard(item));
      body.appendChild(grid);
    } else if (tab === 'consumable') {
      // v4.3 — 방치 회복·컨디션 특식 / 대회·대결 준비 버프 간식 구역 분리
      const list = getShopDisplayList(s, tab);
      const meals = list.filter((it) => !it.buff);
      const buffs = list.filter((it) => !!it.buff);
      body.appendChild(
        el('div', { class: 'v43-shop-section', 'data-shop-section': 'special-meals', text: '🍽️ 방치 회복 · 컨디션 특식 — 사용 시 방치 누적 -1주 회복' })
      );
      const gridMeals = el('div', { class: 'shop-grid shop-tab-' + tab });
      for (const item of meals) gridMeals.appendChild(makeShopItemCard(item));
      body.appendChild(gridMeals);
      body.appendChild(
        el('div', { class: 'v43-shop-section', 'data-shop-section': 'buff-snacks', text: '⚡🌸 대회 · 대결 준비 버프 간식 — 사용하면 다음 한 판 +15%' })
      );
      const gridBuffs = el('div', { class: 'shop-grid shop-tab-' + tab + ' shop-tab-buffs' });
      for (const item of buffs) gridBuffs.appendChild(makeShopItemCard(item));
      body.appendChild(gridBuffs);
    } else {
      const grid = el('div', { class: 'shop-grid shop-tab-' + tab });
      for (const item of getShopDisplayList(s, tab)) grid.appendChild(makeShopItemCard(item));
      body.appendChild(grid);
    }

    // 보유한 특별 간식·장난감·v2.6 반복 소비처 — 바로 사용
    const ownedExtra = Object.values(getShopDisplayList(s))
      .filter((i) => (i.source === 'extra' || i.source === 'repeat') && i.rawCategory !== 'decor' && (s.inventory[i.id] || 0) > 0);
    if (ownedExtra.length) {
      body.appendChild(el('div', { class: 'section-title' }, ['가방 · 보유 아이템', el('span', { text: '눌러서 바로 써요' })]));
      const bag = el('div', { class: 'bag-list' });
      for (const item of ownedExtra) {
        // v4.4 — 가방 섹션에도 버프 활성 가드: 이미 같은 버프가 켜져 있으면 '사용' 버튼 비활성 + '적용 중' 배지
        const bagBuffDef = item.buff ? BUFF_SNACKS_V43[item.buff] : null;
        const bagBuffActive = !!(bagBuffDef && s.activeBuffs && s.activeBuffs[bagBuffDef.id]);
        bag.appendChild(
          el('div', { class: `bag-item${bagBuffActive ? ' is-buff-active' : ''}`, 'data-bag-item': item.id, 'data-buff-active': bagBuffActive ? '1' : '0' }, [
            el('span', { class: 'ico', text: ITEM_ICON[item.id] || '🎁' }),
            el('div', { class: 'bag-body' }, [
              el('b', { text: `${item.name} ×${s.inventory[item.id] || 0}` }),
              el('span', { text: effectChips(item) }),
              bagBuffActive
                ? el('span', {
                    class: 'bag-buff-badge',
                    'data-buff-active-badge': bagBuffDef.id,
                    text: `${bagBuffDef.icon} 적용 중 — 다음 1판 후 해제`,
                  })
                : null,
            ]),
            el('button', {
              type: 'button',
              class: `btn small ${bagBuffActive ? 'ghost' : 'primary'} si-bag-use`,
              'data-bag-use': item.id,
              'data-buff-active': bagBuffActive ? '1' : '0',
              disabled: bagBuffActive ? true : undefined,
              text: bagBuffActive ? `${bagBuffDef.icon} 적용 중` : (item.rawCategory === 'toy' ? '놀아주기' : '사용'),
              onclick: () => {
                if (bagBuffActive) {
                  shell.toast(BUFF_ALREADY_ACTIVE_MESSAGE_V432, 2000);
                  return;
                }
                const res = e.useItem(item.id);
                if (!res.ok) shell.toast(res && res.reason === 'ALREADY_ACTIVE' ? (res.message || BUFF_ALREADY_ACTIVE_MESSAGE_V432) : '지금은 쓸 수 없어요.');
                else {
                  const extra = [];
                  if (res.neglectRecovered) extra.push(`방치 누적 -${res.neglectRecovered}주 회복!`);
                  const bdef = item.buff ? BUFF_SNACKS_V43[item.buff] : null;
                  if (bdef && res.buffActivated) extra.push(`${bdef.chipText} 활성!`);
                  shell.toast(
                    `${item.name} 사용!${extra.length ? ' ' + extra.join(' · ') : ''} ${item.rawCategory === 'toy' ? '신나게 놀았어요.' : `남은 수량 ${res.left}개`}`,
                    2200
                  );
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
        text: '아지트 소품을 모으면 앨범 「원목 2단 전망대」·「나만의 아지트」가 열려요. 앨범 프레임·특별 간식·소품은 갖고 싶을 때 모으는 선택 지출처예요.',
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
              shell.toast(res.toastMessage || `${withParticleKo(g.name, '을(를)')} 아지트에 들였어요!`, 2400);
              refreshAll();
            },
          })
        );
        // v4.11.1 — 목표가 비싸 당장 못 들이면 카드 안에 보상형 광고 진입점(남은 n/3회)
        if (!canBuy) foot.push(makeShopAdBtn({ compact: true }));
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
