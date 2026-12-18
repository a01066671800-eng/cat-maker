// 아지트 책장 '길냥이 도감/상식' 시트 — 30종을 카테고리별로 열람한다
import { el, clear } from './dom.js';
import { ENC_CATEGORIES, encyclopediaStatus, encyclopediaProgress } from '../core/encyclopedia_rules.js';

export function openEncyclopediaSheet(shell, initialCategory = 'all') {
  const e = shell.engine;
  let cat = initialCategory;

  const tabsEl = el('div', { class: 'enc-tabs' });
  const body = el('div', { class: 'sheet-body' });
  const prog = encyclopediaProgress(e.state, e.meta);

  function drawTabs() {
    clear(tabsEl);
    for (const c of ENC_CATEGORIES) {
      tabsEl.appendChild(
        el('button', {
          class: `enc-tab${cat === c.id ? ' on' : ''}`,
          text: c.label,
          onclick: () => {
            cat = c.id;
            draw();
          },
        })
      );
    }
  }

  function draw() {
    drawTabs();
    clear(body);
    body.appendChild(
      el('div', { class: 'enc-summary' }, [
        el('div', { class: 'enc-rate', text: `📖 ${prog.unlocked} / ${prog.total} 해금` }),
        el('div', { class: 'town-tip', text: '고양이 행동학 · 길냥이 돌봄 상식 · 게임 세계관 비하인드. 조건을 채우면 책장에 차곡차곡 쌓입니다.' }),
      ])
    );
    const list = encyclopediaStatus(e.state, e.meta, cat);
    for (const item of list) {
      body.appendChild(
        el('div', { class: `enc-card${item.unlocked ? ' unlocked' : ' locked'}` }, [
          el('div', { class: 'enc-top' }, [
            el('span', { class: 'enc-ico', text: item.unlocked ? '📗' : '🔒' }),
            el('b', { class: 'enc-title', text: item.title }),
          ]),
          item.unlocked
            ? el('div', { class: 'enc-body', text: item.body })
            : el('div', { class: 'enc-cond', text: `조건 · ${item.conditionLabel || item.unlockCondition}` }),
        ])
      );
    }
  }

  draw();
  shell.open(
    el('div', { class: 'sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: '길냥이 도감/상식' }), el('span', { class: 'badge-type', text: '아지트 책장' })]),
      tabsEl,
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

export default openEncyclopediaSheet;
