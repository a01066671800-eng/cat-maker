// 계절 평가전 라이벌 시트 — RIVAL_CATS 4마리와의 대결 연출 · 칭호 보상
import { el, assetUrl } from './dom.js';
import { STAT_LABEL } from '../core/store.js';
import { breedById } from '../data/breeds.js';
import { evaluateRivalMatch } from '../data/rival_cats_data.js';
import { playFestivalFirework, playAchievementChime, playPurr } from '../minigames/sfx_extra.js';

const SEASON_LABEL = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
const SEASON_ICON = { spring: '🌸', summer: '🌊', autumn: '🍁', winter: '❄️' };

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

function spriteOf(breedId, cut = 'happy') {
  const b = breedById(breedId);
  return assetUrl(`assets/sprites/${(b && b.sprite) || 'tabby'}_${cut}.webp`);
}

export function openRivalSheet(shell, rivalArg = null) {
  const e = shell.engine;
  const rival = rivalArg || (e.state.week >= 1 ? null : null);
  if (!rival) return false;
  const s = e.state;

  const body = el('div', { class: 'sheet-body' });
  const foot = el('div', { class: 'sheet-foot' });
  const badge = el('span', { class: 'badge-type', text: `${SEASON_LABEL[rival.season] || rival.season} 평가전` });
  const sheet = el('div', { class: 'sheet rival-sheet' }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: `${SEASON_ICON[rival.season] || '⚔️'} ${rival.name}` }), badge]),
    body,
    foot,
  ]);

  function renderIntro() {
    body.innerHTML = '';
    foot.innerHTML = '';
    const won = (s.rivalDefeated || []).includes(rival.id);
    const evalRes = evaluateRivalMatch(rival, s.stats);

    // VS 배너 — 우리 고양이 vs 라이벌
    body.appendChild(
      el('div', { class: 'rival-vs' }, [
        el('div', { class: 'rival-side' }, [
          el('img', { src: assetUrl(`assets/sprites/${e.breed.sprite}_happy.webp`), alt: s.catName }),
          el('span', { class: 'rs-name', text: s.catName }),
        ]),
        el('div', { class: 'vs-mark', text: 'VS' }),
        el('div', { class: 'rival-side rival-side-opp' }, [
          el('img', { src: spriteOf(rival.breed, 'hunt'), alt: rival.name }),
          el('span', { class: 'rs-name rival-name', text: rival.name }),
        ]),
      ])
    );
    body.appendChild(el('div', { class: 'town-tip', text: `${rival.breedLabel} · ${SEASON_LABEL[rival.season]}의 강자` }));
    // v4.10.3 (알밤2호 S-1) — 이름/대사 간격: 공백 전용 텍스트 노드(' ')가 DOM trim 에서 살아남는다
    body.appendChild(el('div', { class: 'ev-npc rival-intro' }, [el('span', { class: 'glyph', text: '💬' }), el('div', {}, [el('b', { class: 'ev-npc-name', text: `${rival.name}` }), ' ', el('span', { class: 'ev-npc-line', text: rival.introLine })])]));

    // 목표 스탯 대조표
    const rows = el('div', { class: 'rival-stats' });
    for (const [key, need] of Object.entries(rival.targetStats)) {
      const cur = s.stats[key] ?? 0;
      const ok = cur >= need;
      rows.appendChild(
        el('div', { class: `rival-stat${ok ? ' ok' : ' short'}` }, [
          el('span', { class: 'rs-key', text: STAT_LABEL[key] || key }),
          el('span', { class: 'rs-cur', text: `${cur}` }),
          el('span', { class: 'rs-need', text: `/ ${need}` }),
          el('span', { class: 'rs-flag', text: ok ? '✅' : '부족' }),
        ])
      );
    }
    body.appendChild(el('div', { class: 'section-title' }, ['목표 스탯', el('span', { text: evalRes.passed ? '모든 조건 충족!' : `부족 ${evalRes.unmet.length}개` })]));
    body.appendChild(rows);

    if ((s.titles || []).some((t) => t.id === rival.rewardTitle.id)) {
      body.appendChild(el('div', { class: 'town-tip rival-title', text: `🏅 보유 칭호: ${rival.rewardTitle.name}` }));
    } else {
      body.appendChild(el('div', { class: 'town-tip', text: `🏅 승리 보상 칭호: ${rival.rewardTitle.name}` }));
    }

    if (won) {
      body.appendChild(el('div', { class: 'result-box rival-result' }, [el('p', { class: 'reply rival-line', text: rival.onPlayerWinLine })]));
      foot.appendChild(
        el('button', {
          class: 'btn ghost grow',
          text: '돌아가기',
          onclick: () => shell.close(),
        })
      );
    } else {
      foot.appendChild(
        el('button', {
          class: 'btn ghost',
          text: '나중에',
          onclick: () => shell.close(),
        })
      );
      foot.appendChild(
        el('button', {
          class: 'btn primary grow rival-challenge',
          text: evalRes.passed ? '⚔️ 대결 신청!' : '⚔️ 그래도 대결하기',
          onclick: () => challenge(),
        })
      );
    }
  }

  function challenge() {
    if (sfxAllowed()) {
      try {
        playPurr(null, 0.6);
      } catch (err) {
        /* 무시 */
      }
    }
    const res = e.challengeRival(rival.season);
    if (!res || !res.ok) return;
    body.innerHTML = '';
    foot.innerHTML = '';
    const won = res.passed;
    body.appendChild(
      el('div', { class: `rival-banner ${won ? 'win' : 'lose'}` }, [
        el('span', { class: 'rb-ico', text: won ? '🏆' : '💦' }),
        el('b', { class: 'rb-text', text: won ? `${rival.name}에게 승리!` : `${rival.name}에게 아쉽게 패배…` }),
      ])
    );
    body.appendChild(el('div', { class: 'ev-npc' }, [el('span', { class: 'glyph', text: won ? '👑' : '🐾' }), el('div', {}, [el('b', { class: 'ev-npc-name', text: `${rival.name}` }), ' ', el('span', { class: 'rival-line ev-npc-line', text: res.reactionLine })])]));

    if (won) {
      if (sfxAllowed()) {
        try {
          playFestivalFirework();
          playAchievementChime();
        } catch (err) {
          /* 무시 */
        }
      }
      body.appendChild(el('div', { class: 'settle-row rival-title-row' }, [el('span', { class: 'k', text: '획득 칭호' }), el('span', { class: 'v rival-title', text: `🏅 ${rival.rewardTitle.name}`, style: { fontWeight: '800' } })]));
      body.appendChild(el('div', { class: 'town-tip', text: '계절 평가전 승리! 평가전 S등급 기록과 칭호가 함께 남았습니다.' }));
    } else {
      const unmet = (res.unmet || [])
        .map((u) => `${STAT_LABEL[u.stat] || u.stat} ${u.current}/${u.required}`)
        .join(' · ');
      body.appendChild(el('div', { class: 'town-tip rival-unmet', text: `부족한 스탯: ${unmet}` }));
      body.appendChild(el('div', { class: 'town-tip', text: '스탯을 더 키워 이번 계절 안에 다시 도전해 보세요!' }));
    }

    foot.appendChild(
      el('button', {
        class: 'btn ghost',
        text: '돌아가기',
        onclick: () => {
          shell.close();
          shell.announceAlbum(res.newAlbum || []);
          shell.refresh();
        },
      })
    );
    if (!won) {
      foot.appendChild(
        el('button', {
          class: 'btn primary grow rival-retry',
          text: '다시 준비하기',
          onclick: () => renderIntro(),
        })
      );
    } else {
      foot.appendChild(
        el('button', {
          class: 'btn primary grow',
          text: '확인',
          onclick: () => {
            shell.close();
            shell.announceAlbum(res.newAlbum || []);
            shell.refresh();
          },
        })
      );
    }
  }

  shell.open(sheet, { dismissible: false });
  renderIntro();
  return true;
}

export default openRivalSheet;
