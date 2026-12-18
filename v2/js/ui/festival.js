// 4계절 특별 축제 시트 — SEASON_FESTIVALS 4종(11·23·35·47주)을 2~3단계 선택지로 진행한다.
import { el } from './dom.js';
import { statChips } from './event_card.js';
import { sceneBg, festivalArt } from '../data/art_map.js';
import { assetUrl } from './dom.js';
import { playFestivalFirework, playBrassWindchime } from '../minigames/sfx_extra.js';

const FESTIVAL_BG = {
  spring: 'bg_cherry_night',
  summer: 'bg_alley_summer',
  autumn: 'bg_alley_autumn',
  winter: 'bg_alley_winter',
};

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

export function openFestivalSheet(shell) {
  const e = shell.engine;
  if (!e.state.activeFestival && e.state.pendingFestival) e.startFestival();
  let info = e.festivalInfo();
  if (!info) return false;

  const { festival } = info;
  if (sfxAllowed()) {
    try {
      if (festival.season === 'summer') playFestivalFirework();
      else playBrassWindchime();
    } catch (err) {
      /* 오디오 미지원 무시 */
    }
  }

  const body = el('div', { class: 'sheet-body' });
  const foot = el('div', { class: 'sheet-foot' });
  const badge = el('span', { class: 'badge-type' });
  const sheet = el('div', { class: 'sheet festival-sheet' }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: `🎪 ${festival.title}` }), badge]),
    body,
    foot,
  ]);

  function render() {
    info = e.festivalInfo();
    if (!info) {
      shell.close();
      return;
    }
    const { stageDef, stage, totalStages } = info;
    badge.textContent = `${stage} / ${totalStages}단계`;
    body.innerHTML = '';
    // 9차 — 4계절 축제 일러스트 6장(festival/fest_*)을 단계별로 1:1 연결. 없으면 기존 계절 배경으로 폴백
    const festArt = festivalArt(festival.id, stage);
    if (festArt) {
      body.appendChild(
        el('div', { class: 'ev-art festival-art', 'data-art': festArt, style: { backgroundImage: `url("${assetUrl(festArt)}")` } })
      );
    } else if (stage === 1) {
      body.appendChild(
        el('div', { class: 'ev-art festival-art', style: { backgroundImage: `url("${assetUrl(sceneBg(FESTIVAL_BG[festival.season] || 'bg_cherry_night', festival.season))}")` } })
      );
    }
    if (stage === 1) {
      body.appendChild(el('div', { class: 'ev-desc festival-intro', text: festival.intro }));
    }
    body.appendChild(el('div', { class: 'festival-prompt', text: stageDef.prompt }));
    const list = el('div', { class: 'choice-list festival-choices' });
    (stageDef.choices || []).forEach((c) => {
      list.appendChild(
        el('button', {
          class: 'choice festival-choice',
          text: c.label,
          onclick: () => choose(c.id),
        })
      );
    });
    body.appendChild(list);
    foot.innerHTML = '';
  }

  function choose(choiceId) {
    const res = e.resolveFestival(choiceId);
    if (!res || !res.ok) return;
    body.innerHTML = '';
    body.appendChild(el('div', { class: 'result-box festival-result' }, [el('p', { class: 'reply festival-reply', text: res.reply })]));
    const chips = statChips(Object.assign({}, ...(res.applied || [])));
    if (chips.length) body.appendChild(el('div', { class: 'reward-chips' }, chips));

    if (res.finished) {
      if (sfxAllowed()) {
        try {
          playFestivalFirework();
        } catch (err) {
          /* 무시 */
        }
      }
      const reward = res.reward || {};
      const box = el('div', { class: 'result-box festival-reward' });
      box.appendChild(el('div', { class: 'town-tip', text: `🎪 ${festival.title} 완료! 소중한 축제의 밤이 기록되었습니다.` }));
      if (reward.album) box.appendChild(el('div', { class: 'settle-row' }, [el('span', { class: 'k', text: '축제 앨범' }), el('span', { class: 'v', text: reward.album.title, style: { fontWeight: '700' } })]));
      if (reward.title) box.appendChild(el('div', { class: 'settle-row' }, [el('span', { class: 'k', text: '칭호' }), el('span', { class: 'v festival-title', text: `🏅 ${reward.title.name}`, style: { fontWeight: '700' } })]));
      body.appendChild(box);

      foot.innerHTML = '';
      foot.appendChild(
        el('button', {
          class: 'btn primary grow festival-finish',
          text: '축제 마치기',
          onclick: () => {
            shell.close();
            shell.toast(`🎪 ${festival.title} 완료!`);
            shell.refresh();
            import('./story_flow.js').then((m) => m.runPending(shell));
          },
        })
      );
    } else {
      foot.innerHTML = '';
      foot.appendChild(
        el('button', {
          class: 'btn primary grow festival-next',
          text: '다음 장면 ▶',
          onclick: () => render(),
        })
      );
    }
  }

  shell.open(sheet, { dismissible: false });
  render();
  return true;
}

export default openFestivalSheet;
