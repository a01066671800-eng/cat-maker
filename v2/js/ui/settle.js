// 주간 정산 시트 — 생활 게이지 변화·의뢰 보상·4주 주기 전면 광고 자리
import { el } from './dom.js';
import { NEED_LABEL } from '../core/store.js';
import { catSpriteEl } from './cat_sprite.js';

export function openSettle(shell) {
  const engine = shell.engine;
  const before = {
    needs: { ...engine.state.needs },
    mood: engine.state.mood,
    stamina: engine.state.stats.stamina,
    coins: engine.state.coins,
  };
  const res = engine.settleWeek();
  if (res.ending) {
    import('./ending.js').then((m) => m.openEnding(shell, res.ending));
    return;
  }
  const s = engine.state;

  const rows = [];
  const row = (label, value, delta, unit = '') => {
    rows.push(
      el('div', { class: 'settle-row' }, [
        el('span', { class: 'k', text: label }),
        el('span', { class: 'v', text: `${Math.round(value)}${unit}` }),
        el('span', { class: `d ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`, text: delta ? `${delta > 0 ? '+' : ''}${Math.round(delta)}` : '—' }),
      ])
    );
  };
  // settleWeek 이후 상태와 정산 전 스냅숏의 차이를 보여 준다(주 시작 시 체력 회복분 포함)
  row('배부름', s.needs.full, s.needs.full - before.needs.full);
  row('청결', s.needs.clean, s.needs.clean - before.needs.clean);
  row('건강', s.needs.health, s.needs.health - before.needs.health);
  row('기분', s.mood, s.mood - before.mood);
  row('체력', s.stats.stamina, s.stats.stamina - before.stamina);
  row('엽전', s.coins, s.coins - before.coins);

  const rewardList = (res.rewards || []).map((q) =>
    el('div', { class: 'settle-row' }, [
      el('span', { class: 'k', text: '의뢰' }),
      el('span', { class: 'v', text: q.text, style: { fontWeight: '500', fontSize: '11.5px' } }),
      el('span', { class: 'd up', text: `+${q.reward?.coins || 0}🪙` }),
    ])
  );

  // 주간 결산 — 내 고양이 스프라이트를 함께 보여 준다(늦은 밤 마감이면 졸린 표정)
  const settleCut = engine.phase === 'night' ? 'sleepy' : 'happy';
  const catArt = el('div', { class: 'settle-cat', 'data-cat-sprite': 'shown' }, [
    el('span', { class: 'settle-cat-shadow', 'aria-hidden': 'true' }),
    catSpriteEl(engine, { cut: settleCut, className: 'settle-cat-sprite', role: 'settle-cat' }),
    el('span', { class: 'settle-cat-name', text: s.catName || '내 고양이' }),
  ]);

  const body = el('div', { class: 'sheet-body' }, [
    el('div', { class: 'settle' }, [
      catArt,
      el('div', { class: 'wk', text: `${res.finishedWeek}주차 마감 · 다음은 ${res.nextWeek}주차` }),
      el('h2', { text: `${res.finishedWeek}주를 함께 보냈어요` }),
      res.settleMessage && res.settleMessage.text
        ? el('div', { class: 'settle-msg', 'data-settle-week': String(res.finishedWeek), text: res.settleMessage.text })
        : null,
      el('div', { class: 'settle-rows' }, [...rows, ...rewardList]),
      res.interstitial
        ? el('div', { class: 'ad-slot' }, [
            el('b', { text: '잠깐 쉬어가는 시간' }),
            el('span', { text: '다음 주에도 골목에서 만나요 — 잠시 숨을 고르는 시간이에요.' }),
          ])
        : null,
      (res.newAlbum || []).length
        ? el('div', { class: 'town-tip', text: `📷 새 앨범 ${res.newAlbum.length}장이 열렸습니다.` })
        : null,
      // 9차 — 사료 자리 점유 버프 정산 표시
      res.territory
        ? el('div', {
            class: 'town-tip territory-settle-tip',
            text: `🍽️ ${res.territory.name} 버프 — 배부름 +${res.territory.fullness}${res.territory.saved ? ` · 사료비 ${res.territory.saved}🪙 절약` : ''} · ${res.territory.expired ? '이번 주로 점유 종료' : `${res.territory.weeksLeft}주 남음`}`,
          })
        : null,
      res.freeFoodWeekUsed
        ? el('div', { class: 'town-tip free-food-settle-tip', text: `🥣 벨라의 최고급 사료 — 이번 주 사료비 0엽전 (${res.freeFoodWeeks}주 남음)` })
        : null,
      el('div', { class: 'town-tip', text: '아지트로 돌아가 고양이와 다음 한 주를 준비해 보세요.' }),
    ]),
  ]);

  const foot = el('div', { class: 'sheet-foot' }, [
    el('button', {
      class: 'btn primary grow',
      text: `${res.nextWeek}주차 시작`,
      onclick: () => {
        shell.close();
        shell.announceAlbum(res.newAlbum || []);
        shell.mount('home');
        import('./story_flow.js').then((m) => m.runPending(shell));
      },
    }),
  ]);

  shell.open(el('div', { class: 'sheet' }, [el('div', { class: 'sheet-head' }, [el('h3', { text: '주간 정산' })]), body, foot]), { dismissible: false });
}

export default openSettle;
