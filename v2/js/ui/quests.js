// 주간 의뢰 · 연속 서사 진행판
import { el, clear } from './dom.js';
import { chainProgress } from '../data/story_chains.js';
import { STAT_LABEL } from '../core/store.js';

export function mountQuests(shell, root) {
  const e = shell.engine;
  const list = el('div');
  const chains = el('div');
  root.appendChild(
    el('div', { class: 'quests' }, [
      el('div', { class: 'town-head' }, [
        el('h2', { text: `${e.state.week}주차 의뢰` }),
        el('span', { class: 'sub', text: `달성 ${(e.state.quests || []).filter((q) => q.done).length} / ${(e.state.quests || []).length}` }),
      ]),
      list,
      el('div', { class: 'section-title' }, ['이어지는 이야기', el('span', { text: '초반의 선택이 몇 주 뒤에 돌아옵니다' })]),
      chains,
      el('div', { class: 'town-tip', text: '의뢰 보상은 주간 정산에서 한꺼번에 들어옵니다. 연속 서사는 정해진 주차에 자동으로 열립니다.' }),
    ])
  );

  function render() {
    const qs = e.state.quests || [];
    clear(list);
    if (!qs.length) {
      list.appendChild(el('div', { class: 'card' }, [el('p', { text: '이번 주 의뢰가 없습니다. 다음 주에 새로 발급됩니다.' })]));
    }
    for (const q of qs) {
      const pct = Math.round((q.progress / q.need) * 100);
      list.appendChild(
        el('div', { class: `quest${q.done ? ' done' : ''}` }, [
          el('span', { class: 'qico', text: q.done ? '✅' : '📜' }),
          el('div', { class: 'qbody' }, [
            el('div', { class: 'qtext', text: q.text }),
            el('div', { class: 'qprog' }, [el('i', { style: { width: `${pct}%` } })]),
            el('div', { class: 'qmeta', text: q.done ? '완료 · 정산에서 보상 지급' : `${q.progress} / ${q.need}` }),
          ]),
          el('span', { class: 'qreward', text: `+${q.reward?.coins || 0}🪙` }),
        ])
      );
    }

    clear(chains);
    for (const c of chainProgress(e.state)) {
      chains.appendChild(
        el('div', { class: 'quest' }, [
          el('span', { class: 'qico', text: c.done >= c.total ? '🌙' : c.done ? '📖' : '🕯️' }),
          el('div', { class: 'qbody' }, [
            el('div', { class: 'qtext', text: c.title }),
            el('div', { class: 'qmeta', text: `${c.done} / ${c.total} 장 · ${c.done >= c.total ? '완결' : c.done ? '이어지는 중' : '아직 시작 전'}` }),
          ]),
        ])
      );
    }
  }

  render();
  return { update: render, destroy() {} };
}

export default mountQuests;
