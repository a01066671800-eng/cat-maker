// 아지트 소품 반응 시트 — 상점 소품 6종(PROP_REACTIONS_EXTRA 18종)을 터치해 고양이 반응을 본다.
import { el, assetUrl } from './dom.js';
import { PROP_REACTIONS_EXTRA } from '../data/prop_reactions_diary_data.js';
import { SHOP_ITEMS_EXTRA } from '../data/shop_npc_extra_data.js';
import { decorKeyOf } from '../core/engine.js';
import { playBrassWindchime, playWaterDrop, playPurr } from '../minigames/sfx_extra.js';
// 9차 — 아지트 소품 도감 10종 일러스트(assets/art/props/)를 반응 카드·도감에 1:1로 붙인다
// v2.6 P1 — 소품 일러스트에서 타 품종 고양이를 지운 품종 무관 일러스트로 교체 + 내 품종 스프라이트 배지
import { propArt, PROP_DEX, ownBreedSprite } from '../data/art_map.js';

/** 상점 소품 id → PROP_REACTIONS_EXTRA 의 소품 키 */
export const DECOR_REACTION_KEY = {
  decor_hanji_lamp: 'mood_lamp',
  decor_cat_tower_mini: 'cat_tower_2tier',
  decor_knitted_rug: 'check_cushion',
  decor_ceramic_fountain: 'water_fountain',
  decor_catgrass_pot: 'cat_grass',
  decor_wind_chime: 'brass_windchime',
};

const DECOR_ICON = {
  decor_hanji_lamp: '🏮',
  decor_cat_tower_mini: '🪜',
  decor_knitted_rug: '🧶',
  decor_ceramic_fountain: '⛲',
  decor_catgrass_pot: '🌱',
  decor_wind_chime: '🎐',
};

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

export function openDecorReactionsSheet(shell) {
  const e = shell.engine;
  const s = e.state;
  const ownedDecor = SHOP_ITEMS_EXTRA.filter(
    (item) => item.category === 'decor' && (s.decor || []).includes(decorKeyOf(item.id))
  );
  const ownSprite = ownBreedSprite(e.breed?.artSuffix || 'cheese');
  const cycles = {};

  const body = el('div', { class: 'sheet-body decor-sheet-body' });
  const foot = el('div', { class: 'sheet-foot' }, [
    el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() }),
  ]);
  const sheet = el('div', { class: 'sheet decor-sheet' }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: '🪴 아지트 소품 반응' }), el('span', { class: 'badge-type', text: `${ownedDecor.length} / 6` })]),
    body,
    foot,
  ]);

  const lineBox = el('div', { class: 'decor-line-box' }, [el('span', { class: 'decor-line', text: '소품을 눌러 고양이의 반응을 확인해 보세요.' })]);
  body.appendChild(el('div', { class: 'ev-desc', text: '상점에서 산 아지트 소품마다 고양이가 건네는 특별한 반응이 준비되어 있습니다. (소품당 3종)' }));
  body.appendChild(lineBox);

  if (!ownedDecor.length) {
    body.appendChild(el('div', { class: 'town-tip', text: '아직 보유한 소품이 없어요. 🏪 상점에서 한지 달빛 무드등 · 원목 2단 나무 전망대 등을 구매해 보세요.' }));
  }

  const grid = el('div', { class: 'decor-grid' });
  for (const item of ownedDecor) {
    const key = DECOR_REACTION_KEY[item.id];
    const lines = PROP_REACTIONS_EXTRA[key] || [];
    const cardArt = propArt(key);
    const card = el('div', { class: 'decor-card' }, [
      cardArt
        ? el('div', { class: 'dc-art', 'data-art': cardArt }, [
            el('img', { src: assetUrl(cardArt), alt: item.name, loading: 'lazy' }),
            el('img', { class: 'dc-own-sprite', 'data-own-sprite': '1', src: assetUrl(ownSprite), alt: '', 'aria-hidden': 'true', loading: 'lazy' }),
          ])
        : null,
      el('div', { class: 'dc-top' }, [
        el('span', { class: 'dc-ico', text: DECOR_ICON[item.id] || '🪴' }),
        el('div', {}, [el('div', { class: 'dc-name', text: item.name }), el('div', { class: 'dc-sub', text: `반응 ${lines.length}종` })]),
      ]),
    ]);
    const btn = el('button', {
      class: 'decor-touch btn small primary',
      text: '👋 터치해 보기',
      onclick: () => {
        if (!lines.length) return;
        const i = cycles[key] || 0;
        cycles[key] = (i + 1) % lines.length;
        const text = lines[i].replace('{CAT_NAME}', s.catName || '고양이');
        lineBox.querySelector('.decor-line').textContent = `${item.name}: ${text}`;
        lineBox.classList.remove('pop');
        void lineBox.offsetWidth;
        lineBox.classList.add('pop');
        e.recordPropInteract();
        if (sfxAllowed()) {
          try {
            if (key === 'brass_windchime') playBrassWindchime();
            else if (key === 'water_fountain') playWaterDrop();
            else playPurr(null, 0.7);
          } catch (err) {
            /* 무시 */
          }
        }
        shell.refresh();
      },
    });
    card.appendChild(btn);
    grid.appendChild(card);
  }
  body.appendChild(grid);

  // 9차 — 아지트 소품 도감 10종 (전용 일러스트 1:1)
  body.appendChild(el('div', { class: 'section-title' }, ['아지트 소품 도감', el('span', { text: `${PROP_DEX.length}종` })]));
  const dexGrid = el('div', { class: 'prop-grid' });
  for (const p of PROP_DEX) {
    const art = propArt(p.key);
    if (!art) continue;
    dexGrid.appendChild(
      el('div', { class: 'prop-card', 'data-prop': p.key, 'data-art': art }, [
        el('div', { class: 'prop-art' }, [
          el('img', { src: assetUrl(art), alt: p.title, loading: 'lazy' }),
          el('img', { class: 'prop-own-sprite', 'data-own-sprite': '1', src: assetUrl(ownSprite), alt: '', 'aria-hidden': 'true', loading: 'lazy' }),
        ]),
        el('div', { class: 'prop-name', text: p.title }),
        el('div', { class: 'prop-desc', text: p.desc }),
      ])
    );
  }
  body.appendChild(dexGrid);
  body.appendChild(el('p', { class: 'town-tip', text: '아지트 소품 도감 10종 — 상점 소품·장난감과 이어지는 수채화 일러스트입니다.' }));

  shell.open(sheet);
  return true;
}

export default openDecorReactionsSheet;
