// v35_journal_ui.js — v3.5 수첩: 꿈 아카이브(간격 · 알림 배지) · 강제 서사 다시보기 · 주간 일기 · v4.1.1 길냥이 타이틀전 트로피
import { el } from './dom.js';
// v4.1.1 — 길냥이 타이틀전 트로피 진열(타이틀전 창과 같은 목록 조각)
import { buildTrophyList } from './harvest_contest_v41.js';
// v4.9 — 수첩 이야기·꿈 아카이브의 `{WEEK}` 미치환 방지
import { fillWeekTokens } from '../core/store.js';

const STYLE_ID = 'v35-journal-style';

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .v35-journal-sheet { max-height: 92dvh; display: flex; flex-direction: column; }
    .v35-journal-sheet .sheet-body { display: flex; flex-direction: column; gap: 12px; overflow-y: auto; }
    .v35-journal-badge-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border-radius: 14px; background: #fff3e0; border: 1px solid #e6b06a; }
    .v35-journal-badge-text { font-size: 12.5px; font-weight: 800; color: #7a4d1e; }
    .v35-journal-read-btn { border: 0; border-radius: 10px; background: #d98e55; color: #fff8ef; font-family: inherit; font-size: 11.5px; font-weight: 800; padding: 7px 11px; cursor: pointer; }
    .v35-journal-section-title { margin: 0; font-size: 13px; font-weight: 900; color: #4a3525; display: flex; align-items: center; gap: 6px; }
    .v35-journal-empty { padding: 12px; border-radius: 12px; background: #faf4e8; border: 1px dashed #d9c3a0; font-size: 12px; color: #7a6653; text-align: center; }
    .v35-journal-list { display: flex; flex-direction: column; gap: 7px; }
    .v35-dream-item, .v35-narrative-item, .v35-diary-item { padding: 10px 12px; border-radius: 13px; background: #fffdf8; border: 1.5px solid #e6d8bf; }
    .v35-dream-item[data-unread="1"] { border-color: #d98e55; background: #fff7ec; }
    .v35-journal-item-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 3px; }
    .v35-journal-item-title { font-size: 13px; font-weight: 900; color: #3f3022; }
    .v35-journal-item-meta { flex: 0 0 auto; font-size: 10.5px; font-weight: 800; color: #8a6b49; background: #f4ead8; border-radius: 999px; padding: 2px 7px; }
    .v35-dream-item[data-unread="1"] .v35-journal-item-meta { background: #ffe1bd; color: #9a4a10; }
    .v35-journal-item-body { margin: 0; font-size: 11.5px; line-height: 1.55; color: #6b5a48; white-space: pre-line; }
  `;
  document.head.appendChild(style);
}

/**
 * v3.5 수첩 시트 열기 — 꿈 아카이브 + 서사 아카이브 + 주간 일기
 */
export function openV35JournalSheet(shell) {
  ensureStyles();
  const e = shell.engine;
  const s = e.state;

  const body = el('div', { class: 'sheet-body', 'data-v35-journal': '1' });

  function badgeCount() {
    return typeof e.dreamBadgeCount === 'function' ? e.dreamBadgeCount() : 0;
  }

  function render() {
    const arc = typeof e.journalArchive === 'function' ? e.journalArchive() : { dreams: [], unreadDreamIds: [], narratives: [], diary: [] };
    const unread = arc.unreadDreamIds || [];
    const badge = badgeCount();
    body.innerHTML = '';

    // 깊은 꿈 수첩 알림 배지
    body.appendChild(
      el('div', { class: 'v35-journal-badge-row', 'data-dream-badge': String(badge) }, [
        el('span', {
          class: 'v35-journal-badge-text',
          text: badge > 0 ? `🌙 꿈 수첩에 새 꿈 ${badge}개가 잠들어 있어요` : '🌙 꿈 수첩이 모두 읽음 상태예요',
        }),
        badge > 0
          ? el('button', {
              type: 'button',
              class: 'v35-journal-read-btn',
              'data-mark-dreams-read': '1',
              text: '모두 읽음',
              onclick: () => {
                e.markAllDreamsRead();
                shell.toast('꿈 수첩을 모두 읽었어요.', 1400);
                render();
                shell.refresh();
              },
            })
          : null,
      ])
    );

    // 1) 꿈 수첩
    body.appendChild(el('h4', { class: 'v35-journal-section-title', text: `🌙 꿈 수첩 ${arc.dreams.length}편` }));
    if (!arc.dreams.length) {
      body.appendChild(el('div', { class: 'v35-journal-empty', text: '아직 기록된 꿈이 없어요. 주간 정산·방석 휴식에서 꿈을 꾸면 여기에 쌓여요.' }));
    } else {
      const list = el('div', { class: 'v35-journal-list', 'data-dream-list': '1' });
      for (const d of arc.dreams) {
        const isUnread = unread.includes(d.id);
        list.appendChild(
          el('div', { class: 'v35-dream-item', 'data-dream-id': d.id, 'data-unread': isUnread ? '1' : '0', 'data-week': String(d.week || '') }, [
            el('div', { class: 'v35-journal-item-head' }, [
              el('span', { class: 'v35-journal-item-title', text: `${isUnread ? '🔔 ' : ''}${d.title || '조용한 밤의 꿈'}` }),
              el('span', { class: 'v35-journal-item-meta', text: d.week ? `${d.week}주차` : '꿈' }),
            ]),
            el('p', { class: 'v35-journal-item-body', text: d.body || '' }),
          ])
        );
      }
      body.appendChild(list);
    }

    // 2) 이야기 수첩 (일반 돌발 서사 다시보기)
    body.appendChild(el('h4', { class: 'v35-journal-section-title', text: `📖 이야기 수첩 ${arc.narratives.length}편` }));
    if (!arc.narratives.length) {
      body.appendChild(el('div', { class: 'v35-journal-empty', text: '아직 다시 볼 이야기가 없어요. 동네에서 이야기가 열리면 여기에 보관돼요.' }));
    } else {
      const list = el('div', { class: 'v35-journal-list', 'data-narrative-list': '1' });
      for (const n of arc.narratives) {
        list.appendChild(
          el('div', { class: 'v35-narrative-item', 'data-narrative-id': n.id, 'data-week': String(n.week || '') }, [
            el('div', { class: 'v35-journal-item-head' }, [
              el('span', { class: 'v35-journal-item-title', text: `${n.deferred ? '⏳ ' : ''}${fillWeekTokens(n.title || '동네 이야기', n.week || s.week)}` }),
              el('span', { class: 'v35-journal-item-meta', text: n.week ? `${n.week}주차` : '이야기' }),
            ]),
            n.body ? el('p', { class: 'v35-journal-item-body', text: fillWeekTokens(n.body, n.week || s.week) }) : null,
          ])
        );
      }
      body.appendChild(list);
    }

    // 3) 주간 일기 최근 기록
    const diary = (arc.diary || []).slice(-5).reverse();
    body.appendChild(el('h4', { class: 'v35-journal-section-title', text: `📓 주간 일기 ${arc.diary.length}편` }));
    if (!diary.length) {
      body.appendChild(el('div', { class: 'v35-journal-empty', text: '아직 기록된 주간 일기가 없어요.' }));
    } else {
      const list = el('div', { class: 'v35-journal-list', 'data-diary-list': '1' });
      for (const d of diary) {
        list.appendChild(
          el('div', { class: 'v35-diary-item' }, [
            el('div', { class: 'v35-journal-item-head' }, [
              el('span', { class: 'v35-journal-item-title', text: d.title || `${d.week || ''}주차의 한 줄 일기` }),
              el('span', { class: 'v35-journal-item-meta', text: d.week ? `${d.week}주차` : '일기' }),
            ]),
            el('p', { class: 'v35-journal-item-body', text: d.text || '' }),
          ])
        );
      }
      body.appendChild(list);
    }

    // 4) v4.1.1 — 길냥이 타이틀전 보유 트로피
    const trophies = Array.isArray(s.trophies) ? s.trophies : [];
    body.appendChild(el('h4', { class: 'v35-journal-section-title', 'data-journal-trophy-count': String(trophies.length), text: `🏆 길냥이 타이틀전 트로피 ${trophies.length}개 · 명성 ${s.fame || 0}` }));
    if (!trophies.length) {
      body.appendChild(el('div', { class: 'v35-journal-empty', 'data-journal-trophy-empty': '1', text: '아직 길냥이 타이틀전 트로피가 없어요. 동네 > 🏆 길냥이 타이틀전(11·23·35·47주)에서 종목별 대결에 참가해 보세요.' }));
    } else {
      body.appendChild(buildTrophyList(trophies, { limit: 20 }));
    }
  }

  render();
  const sheet = el('div', { class: 'sheet v35-journal-sheet' }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: '📔 수첩 · 꿈과 이야기' })]),
    body,
    el('div', { class: 'sheet-foot' }, [el('button', { type: 'button', class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
  ]);
  shell.open(sheet, { dismissible: true, onClose: () => shell.refresh() });
  return sheet;
}

export default { openV35JournalSheet };
