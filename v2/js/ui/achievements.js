// 업적 & 칭호 시트 — 24종 목록·달성률·보상 칭호
import { el } from './dom.js';
import { ACHIEVEMENTS, achievementStatus } from '../core/achievements_rules.js';

export function openAchievementsSheet(shell) {
  const e = shell.engine;
  // 열기 직전에 한 번 더 달성 여부를 갱신한다
  if (typeof e._checkAchievements === 'function') e._checkAchievements();
  const list = achievementStatus(e.state, e.meta);
  const done = list.filter((a) => a.done).length;
  const total = list.length;
  const pct = Math.round((done / total) * 100);

  const head = el('div', { class: 'ach-summary' }, [
    el('div', { class: 'ach-rate', text: `${done} / ${total} 달성 · ${pct}%` }),
    el('div', { class: 'bar ach-bar' }, [el('i', { style: { width: `${pct}%` } })]),
    el('div', { class: 'town-tip', text: '업적은 회차를 넘어 누적 기록(엔딩·품종·사건)으로 이어집니다. 달성한 업적은 새 고양이로 이어하기 특전의 조건이 됩니다.' }),
  ]);

  const cards = el('div', { class: 'ach-list' });
  for (const a of list) {
    cards.appendChild(
      el('div', { class: `ach-card${a.done ? ' done' : ''}` }, [
        el('div', { class: 'ach-top' }, [
          el('span', { class: 'ach-ico', text: a.done ? '🏆' : '🔒' }),
          el('b', { class: 'ach-title', text: a.title }),
          el('span', { class: 'ach-state', text: a.done ? '달성' : '미달성' }),
        ]),
        el('div', { class: 'ach-desc', text: a.description }),
        el('div', { class: 'ach-reward', text: `칭호 · ${a.rewardTitle} — ${a.rewardHint}` }),
      ])
    );
  }

  shell.open(
    el('div', { class: 'sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: '업적 & 칭호' }), el('span', { class: 'badge-type', text: `${ACHIEVEMENTS.length}종` })]),
      el('div', { class: 'sheet-body' }, [head, cards]),
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

export default openAchievementsSheet;
