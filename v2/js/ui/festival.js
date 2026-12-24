// 4계절 특별 축제 시트 — SEASON_FESTIVALS 4종(11·23·35·47주)을 2~3단계 선택지로 진행한다.
import { el } from './dom.js';
import { statChips } from './event_card.js';
import { sceneBg, festivalArt, bgHasCat } from '../data/art_map.js';
import { catSpriteEl } from './cat_sprite.js';
import { assetUrl } from './dom.js';
import { playFestivalFirework, playBrassWindchime } from '../minigames/sfx_extra.js';
// v4.1.1 — 계절 축제(11·23·35·47주) 뒤 길냥이 타이틀전은 강제 연결이 아니라 선택 버튼으로만 안내한다
import { openHarvestContest } from './harvest_contest_v41.js';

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
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: `🎪 ${festival.title}` }),
      badge,
      // v2.4 P0-4 — 축제도 건너뛰기 가능 (기본 선택으로 마무리)
      el('button', {
        class: 'ev-skip-btn festival-skip-btn',
        text: '건너뛰기 ⏭',
        onclick: () => {
          // v2.5 P0 — 건너뛰기 1번으로 이번 주 강제 화면·연쇄를 한 번에 건너뛴다
          e.skipAllWeeklyInterrupts();
          shell.close();
          shell.refresh();
          shell.toast('축제를 건너뛰고 다음 장면으로 이동했어요.', 1400);
          import('./story_flow.js').then((m) => m.runPending(shell));
        },
      }),
    ]),
    body,
    foot,
  ]);

  /** 축제 그림 영역 — 전용 축제 일러스트(고양이 포함)가 있으면 그것을, 없으면 계절 배경 + 내 고양이 스프라이트 */
  function festivalArtBlock(stage) {
    const art = festivalArt(festival.id, stage, e.breed.artSuffix);
    if (art) {
      return el('div', { class: 'ev-art festival-art', 'data-art': art, 'data-cat-sprite': 'hidden', style: { backgroundImage: `url("${assetUrl(art)}")` } });
    }
    const bgSrc = sceneBg(FESTIVAL_BG[festival.season] || 'bg_cherry_night', festival.season);
    const showCat = !bgHasCat(bgSrc);
    const box = el('div', { class: `ev-art festival-art${showCat ? ' has-cat' : ''}`, 'data-bg': bgSrc, 'data-cat-sprite': showCat ? 'shown' : 'hidden', style: { backgroundImage: `url("${assetUrl(bgSrc)}")` } });
    if (showCat) {
      box.appendChild(el('span', { class: 'ev-cat-shadow', 'aria-hidden': 'true' }));
      box.appendChild(catSpriteEl(e, { cut: 'happy', className: 'ev-cat-sprite', role: 'festival-cat' }));
    }
    return box;
  }

  function render(prev = null) {
    info = e.festivalInfo();
    if (!info) {
      shell.close();
      return;
    }
    const { stageDef, stage, totalStages } = info;
    badge.textContent = `${stage} / ${totalStages}단계`;
    body.innerHTML = '';
    foot.innerHTML = '';
    // 9차 — 4계절 축제 일러스트 6장(festival/fest_*)을 단계별로 1:1 연결. 없으면 기존 계절 배경으로 폴백
    const festArt = festivalArt(festival.id, stage, e.breed.artSuffix);
    if (festArt || stage === 1) {
      body.appendChild(festivalArtBlock(stage));
    }
    if (stage === 1) {
      body.appendChild(el('div', { class: 'ev-desc festival-intro', text: festival.intro }));
    }
    // v4.6 — 다단계 축제: '다음 장면 ▶' 버튼 클릭을 없애고, 방금 고른 결과 한 줄을 다음 장면 위에 이어서 보여 준다(보상·단계 판정 불변)
    if (prev && prev.reply) {
      const prevChips = statChips(Object.assign({}, ...(prev.applied || [])));
      body.appendChild(el('div', { class: 'result-box festival-result festival-prev-result', 'data-festival-prev-reply': '1' }, [
        el('p', { class: 'reply festival-reply', text: prev.reply }),
        prevChips.length ? el('div', { class: 'reward-chips' }, prevChips) : null,
      ]));
    }
    body.appendChild(el('div', { class: 'festival-prompt', text: stageDef.prompt }));
    const list = el('div', { class: 'choice-list festival-choices' });
    // v2.4 P0-4 — 선택지 2개 이하
    (stageDef.choices || []).slice(0, 2).forEach((c) => {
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
    const chosenStage = res.stage || 1;
    body.innerHTML = '';
    // 결과 화면에도 그 장면의 축제 그림(고양이 포함)을 그대로 보여 준다
    body.appendChild(festivalArtBlock(chosenStage));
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
      // v4.1.1 — 축제 완료 뒤 타이틀전으로 강제 연결하지 않는다. 원할 때만 눌러서 이동하는 선택 버튼(보조)
      foot.appendChild(
        el('button', {
          type: 'button',
          class: 'btn ghost festival-to-title-match',
          'data-festival-to-harvest': '1',
          text: '🏆 길냥이 타이틀전 보러 가기',
          onclick: () => {
            const season = festival.season || e.seasonId;
            shell.close();
            openHarvestContest(shell, { season });
          },
        })
      );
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
      // v4.6 — 다음 장면은 버튼 없이 바로 이어서 표시 (연속 다단계 선택의 불필요한 끊김 제거 · 선택·보상은 그대로)
      render({ reply: res.reply, applied: res.applied });
    }
  }

  shell.open(sheet, {
    dismissible: false,
    // v3.3 P1-1 — 축제 X 닫기 시 같은 주 재노출 방지(이번 주 강제 화면 건너뛰기로 소진)
    onClose: () => {
      if (e.state && (e.state.pendingFestival || e.state.activeFestival)) {
        if (typeof e.skipAllWeeklyInterrupts === 'function') e.skipAllWeeklyInterrupts();
        shell.refresh();
      }
    },
  });
  render();
  return true;
}

export default openFestivalSheet;
