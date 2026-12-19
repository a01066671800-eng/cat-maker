// 뉴게임+ 특전 안내 — 2회차 이상 시작 시 해금된 누적 기록 특전을 자동 적용하고 보여 준다
import { el } from './dom.js';

export function showNgPlusNotice(shell, engine, onClose) {
  const applied = engine.ngPlusApplied || [];
  if (!applied.length) {
    onClose();
    return;
  }
  const m = engine.meta || {};
  const list = el('div', { class: 'ngp-list' });
  for (const p of applied) {
    list.appendChild(
      el('div', { class: 'ngp-card' }, [
        el('div', { class: 'ngp-top' }, [el('span', { text: '✨' }), el('b', { text: p.title })]),
        el('div', { class: 'ngp-eff', text: `적용 · ${p.effect}` }),
        el('div', { class: 'ngp-desc', text: p.description }),
      ])
    );
  }
  const body = el('div', { class: 'sheet-body' }, [
    el('p', {
      class: 'ev-desc',
      text: `누적 클리어 ${m.totalClears || 0}회 · 엔딩 ${(m.unlockedEndings || []).length}종 · 업적 ${(m.unlockedAchievements || []).length}개 · 품종 ${(m.clearedBreeds || []).length}종 기록으로 아래 특전 ${applied.length}종이 자동 적용되었습니다.`,
    }),
    list,
    el('div', { class: 'town-tip', text: '특전은 이번 회차 시작 상태에 바로 반영되었습니다. 엽전·아지트 소품·스탯·효과를 확인해 보세요.' }),
  ]);
  const foot = el('div', { class: 'sheet-foot' }, [
    el('button', {
      class: 'btn primary grow',
      text: '이번 회차 시작하기',
      onclick: () => {
        shell.close();
        onClose();
      },
    }),
  ]);
  shell.open(
    el('div', { class: 'sheet ngp-sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: '✨ 새 고양이로 이어하기 특전' }), el('span', { class: 'badge-type', text: `${applied.length}종 적용` })]),
      body,
      foot,
    ]),
    { dismissible: false }
  );
}

export default showNgPlusNotice;
