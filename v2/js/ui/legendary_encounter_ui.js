// legendary_encounter_ui.js
// 〈길냥이 메이커 2.0〉 전설의 길고양이 & 귀족 집냥이 돌발 조우 전용 모달 시트 UI (ES Module)
// 9차 — sheet_kit.js 닫기 규칙(상단 우측 ✕)을 그대로 따른다

import { resolveLegendaryChoice } from '../data/legendary_encounter_data.js';
import { injectSheetKitStyle, decorateSheet } from './sheet_kit.js';
// 9차 — 전설 고양이(은빛 갈기·벨라) 전용 일러스트(assets/art/legendary/)를 모달 상단에 표시
import { legendaryArt } from '../data/art_map.js';
import { assetUrl } from './dom.js';

let activeOverlay = null;

function injectEncounterStyles() {
  injectSheetKitStyle();
  if (document.getElementById('legendary-encounter-styles')) return;
  const style = document.createElement('style');
  style.id = 'legendary-encounter-styles';
  style.textContent = `
    .le-overlay {
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(12, 10, 22, 0.78);
      backdrop-filter: blur(5px);
      display: flex; align-items: flex-end; justify-content: center;
      padding: 12px; box-sizing: border-box;
      font-family: system-ui, -apple-system, sans-serif;
      animation: leFadeIn 0.24s ease-out;
    }
    @media (min-width: 520px) {
      .le-overlay { align-items: center; }
    }
    .le-sheet {
      position: relative;
      width: 100%; max-width: 390px; max-height: 90vh; overflow-y: auto;
      border-radius: 22px; padding: 18px 16px 16px; box-sizing: border-box;
      animation: leSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* 밤 골목 테마 (은빛 갈기) */
    .le-sheet.theme-night {
      background:
        radial-gradient(circle at 82% 10%, rgba(168, 197, 255, 0.18), transparent 45%),
        radial-gradient(circle at 18% 15%, rgba(155, 118, 255, 0.18), transparent 50%),
        linear-gradient(170deg, #1b1c34 0%, #141428 60%, #0d0e1c 100%);
      border: 1.5px solid rgba(173, 198, 255, 0.42);
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65), inset 0 0 24px rgba(130, 155, 255, 0.1);
      color: #eef2ff;
    }
    /* 햇살 골목 테마 (벨라) */
    .le-sheet.theme-sunlight {
      background:
        radial-gradient(circle at 85% 10%, rgba(255, 222, 138, 0.34), transparent 48%),
        radial-gradient(circle at 15% 15%, rgba(255, 184, 198, 0.24), transparent 50%),
        linear-gradient(170deg, #fff8eb 0%, #fdf0d8 58%, #f8e5c5 100%);
      border: 1.5px solid rgba(217, 155, 78, 0.5);
      box-shadow: 0 18px 48px rgba(45, 28, 12, 0.38), inset 0 0 24px rgba(255, 214, 140, 0.22);
      color: #3a2718;
    }

    .le-scene-pill {
      display: inline-block; font-size: 11px; font-weight: 800;
      padding: 3px 9px; border-radius: 999px; margin-bottom: 10px;
    }
    .le-art {
      width: 100%; aspect-ratio: 4 / 3; border-radius: 14px; overflow: hidden;
      margin: 0 0 12px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.32);
    }
    .theme-night .le-art { border: 1px solid rgba(173, 198, 255, 0.35); }
    .theme-sunlight .le-art { border: 1px solid rgba(217, 155, 78, 0.45); }
    .le-art img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .theme-night .le-scene-pill {
      background: rgba(168, 197, 255, 0.16); color: #c7d7ff;
      border: 1px solid rgba(168, 197, 255, 0.3);
    }
    .theme-sunlight .le-scene-pill {
      background: rgba(217, 145, 58, 0.16); color: #8c4d10;
      border: 1px solid rgba(217, 145, 58, 0.3);
    }

    .le-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
    .le-avatar {
      width: 54px; height: 54px; border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
      font-size: 30px; flex-shrink: 0;
    }
    .theme-night .le-avatar {
      background: rgba(168, 197, 255, 0.14);
      border: 1px solid rgba(168, 197, 255, 0.38);
    }
    .theme-sunlight .le-avatar {
      background: rgba(255, 255, 255, 0.72);
      border: 1px solid rgba(217, 155, 78, 0.45);
    }
    .le-name { font-size: 17px; font-weight: 800; margin: 0; }
    .le-sub { font-size: 12px; opacity: 0.78; margin-top: 2px; }

    .le-intro { font-size: 12.5px; line-height: 1.5; opacity: 0.88; margin-bottom: 10px; }
    .le-dialogue {
      padding: 11px 13px; border-radius: 11px; font-size: 13px; line-height: 1.52;
      margin-bottom: 12px;
    }
    .theme-night .le-dialogue {
      background: rgba(10, 12, 26, 0.62); border-left: 3px solid #9ab6ff; color: #e5ecff;
    }
    .theme-sunlight .le-dialogue {
      background: rgba(255, 255, 255, 0.68); border-left: 3px solid #d98a36; color: #432b16;
    }

    .le-coins-bar {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 12px; font-weight: 700; padding: 6px 10px; border-radius: 9px;
      margin-bottom: 10px;
    }
    .theme-night .le-coins-bar { background: rgba(255,255,255,0.06); color: #dbe6ff; }
    .theme-sunlight .le-coins-bar { background: rgba(160,100,40,0.09); color: #5c3a1a; }

    .le-choices { display: flex; flex-direction: column; gap: 10px; }
    .le-choice-card {
      border-radius: 14px; padding: 12px; transition: transform 0.14s ease;
    }
    .theme-night .le-choice-card {
      background: rgba(34, 38, 68, 0.86);
      border: 1px solid rgba(168, 197, 255, 0.25);
    }
    .theme-sunlight .le-choice-card {
      background: rgba(255, 252, 245, 0.86);
      border: 1px solid rgba(212, 148, 72, 0.34);
    }

    .le-choice-top { display: flex; align-items: flex-start; gap: 10px; }
    .le-choice-icon {
      width: 36px; height: 36px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 19px; flex-shrink: 0;
    }
    .theme-night .le-choice-icon { background: rgba(168, 197, 255, 0.14); }
    .theme-sunlight .le-choice-icon { background: rgba(235, 175, 95, 0.18); }

    .le-choice-title-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .le-choice-title { font-size: 14px; font-weight: 800; }
    .le-badge {
      font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 6px;
    }
    .theme-night .le-badge { background: rgba(154, 182, 255, 0.22); color: #c7d8ff; }
    .theme-sunlight .le-badge { background: rgba(217, 138, 54, 0.18); color: #9c4d0c; }

    .le-choice-desc { font-size: 12px; line-height: 1.44; opacity: 0.86; margin: 4px 0 6px; }
    .le-risk {
      font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 7px;
      margin-bottom: 8px;
    }
    .theme-night .le-risk.is-risk {
      background: rgba(255, 92, 122, 0.15); color: #ffa3b5; border: 1px solid rgba(255, 92, 122, 0.3);
    }
    .theme-night .le-risk:not(.is-risk) {
      background: rgba(110, 231, 183, 0.12); color: #99f6d4; border: 1px solid rgba(110, 231, 183, 0.25);
    }
    .theme-sunlight .le-risk.is-risk {
      background: rgba(220, 68, 88, 0.1); color: #a62639; border: 1px solid rgba(220, 68, 88, 0.25);
    }
    .theme-sunlight .le-risk:not(.is-risk) {
      background: rgba(46, 158, 107, 0.1); color: #196b45; border: 1px solid rgba(46, 158, 107, 0.24);
    }

    .le-choice-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .le-effect { font-size: 11px; font-weight: 800; opacity: 0.92; }
    .le-act-btn {
      padding: 7px 12px; border-radius: 10px; border: none;
      font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap;
    }
    .theme-night .le-act-btn {
      background: linear-gradient(90deg, #9db9ff, #7794f2); color: #10142a;
    }
    .theme-sunlight .le-act-btn {
      background: linear-gradient(90deg, #e7a048, #cc7b22); color: #fffaf2;
    }
    .le-act-btn:disabled { opacity: 0.42; cursor: not-allowed; }

    .le-result-box {
      padding: 13px; border-radius: 13px; margin-bottom: 12px;
      font-size: 13px; font-weight: 700; line-height: 1.5;
    }
    .theme-night .le-result-box {
      background: rgba(110, 231, 183, 0.14); border: 1px solid rgba(110, 231, 183, 0.35); color: #b8fae0;
    }
    .theme-sunlight .le-result-box {
      background: rgba(46, 158, 107, 0.12); border: 1px solid rgba(46, 158, 107, 0.32); color: #185e3d;
    }

    .le-error-msg {
      margin-top: 8px; font-size: 12px; font-weight: 700; color: #ff7b93; text-align: center;
    }

    .le-close-btn {
      width: 100%; margin-top: 12px; padding: 11px; border-radius: 12px;
      font-size: 13px; font-weight: 700; cursor: pointer;
    }
    .theme-night .le-close-btn {
      background: rgba(255,255,255,0.07); color: #dbe5ff; border: 1px solid rgba(255,255,255,0.16);
    }
    .theme-sunlight .le-close-btn {
      background: rgba(120, 74, 28, 0.08); color: #5c3818; border: 1px solid rgba(120, 74, 28, 0.22);
    }

    @keyframes leFadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes leSlideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `;
  document.head.appendChild(style);
}

/**
 * 전설의 고양이 돌발 조우 모달 시트 열기
 * @param {object} params
 * @param {object} params.state - 게임 state
 * @param {object} params.encounterState - rollLegendaryEncounter() 반환 객체
 * @param {function} [params.onResolve] - (result, state) => void
 * @param {function} [params.onClose] - ({ resolved, selectedChoiceId }) => void
 */
export function openLegendaryEncounterSheet({ state, encounterState, onResolve, onClose }) {
  closeLegendaryEncounterSheet();
  injectEncounterStyles();

  const { encounter } = encounterState;
  const overlay = document.createElement('div');
  overlay.className = 'le-overlay';
  activeOverlay = overlay;

  const sheet = document.createElement('div');
  sheet.className = `le-sheet theme-${encounter.theme === 'sunlight' ? 'sunlight' : 'night'}`;
  overlay.appendChild(sheet);

  let errorMsg = '';
  let lastReply = '';

  // 조용히 지나가기 — ✕ 닫기 버튼과 하단 '지나가기' 버튼이 공유한다
  const leave = () => {
    if (encounterState.resolved) {
      closeLegendaryEncounterSheet();
      onClose?.({ resolved: true, selectedChoiceId: encounterState.selectedChoiceId });
      return;
    }
    const dlg = sheet.querySelector('.le-dialogue');
    if (dlg) dlg.textContent = `"${encounter.leaveLine}"`;
    setTimeout(() => {
      closeLegendaryEncounterSheet();
      onClose?.({ resolved: false, selectedChoiceId: null });
    }, 220);
  };

  // sheet_kit 닫기 버튼 통일 — 렌더마다 상단 우측 ✕ 를 다시 부착 (바깥 클릭은 막는다)
  const decorate = () => {
    decorateSheet({ panel: sheet, overlay, close: leave, dismissOnBackdrop: false, bottomClose: false });
  };

  const render = () => {
    const coins = state.coins ?? 0;
    const art = legendaryArt(encounter.id);
    const artHtml = art ? `<div class="le-art" data-art="${art}"><img src="${assetUrl(art)}" alt="${encounter.name}"></div>` : '';

    if (encounterState.resolved) {
      sheet.innerHTML = `
        <span class="le-scene-pill">${encounter.sceneTag}</span>
        ${artHtml}
        <div class="le-header">
          <div class="le-avatar">${encounter.emoji}</div>
          <div>
            <h3 class="le-name">${encounter.name}</h3>
            <div class="le-sub">${encounter.title}</div>
          </div>
        </div>
        <div class="le-dialogue">"${lastReply}"</div>
        <div class="le-result-box">✨ ${encounterState.resultLog}</div>
        <button type="button" class="le-close-btn" id="le-done-btn">인사를 나누고 골목길로 돌아가기</button>
      `;
      sheet.querySelector('#le-done-btn').addEventListener('click', () => {
        closeLegendaryEncounterSheet();
        onClose?.({ resolved: true, selectedChoiceId: encounterState.selectedChoiceId });
      });
      decorate();
      return;
    }

    sheet.innerHTML = `
      <span class="le-scene-pill">${encounter.sceneTag}</span>
      ${artHtml}
      <div class="le-header">
        <div class="le-avatar">${encounter.emoji}</div>
        <div>
          <h3 class="le-name">${encounter.name}</h3>
          <div class="le-sub">${encounter.title}</div>
        </div>
      </div>
      <div class="le-intro">${encounter.intro}</div>
      <div class="le-dialogue">"${encounter.greeting}"</div>
      <div class="le-coins-bar">
        <span>보유 엽전: <strong>🪙 ${coins}</strong></span>
        <span>교감 선택 (1회)</span>
      </div>
      <div class="le-choices" id="le-choices"></div>
      ${errorMsg ? `<div class="le-error-msg">${errorMsg}</div>` : ''}
      <button type="button" class="le-close-btn" id="le-leave-btn">조용히 눈인사만 하고 지나가기</button>
    `;

    const wrap = sheet.querySelector('#le-choices');
    // v2.4 P0-4 — 선택지는 2개 이하 (나머지는 '지나가기'로)
    for (const choice of encounter.choices.slice(0, 2)) {
      const cost = choice.costCoins ?? 0;
      const canAfford = coins >= cost;

      const card = document.createElement('div');
      card.className = 'le-choice-card';
      card.innerHTML = `
        <div class="le-choice-top">
          <div class="le-choice-icon">${choice.icon}</div>
          <div style="flex:1;min-width:0;">
            <div class="le-choice-title-row">
              <span class="le-choice-title">${choice.title}</span>
              <span class="le-badge">${choice.badge}</span>
            </div>
            <div class="le-choice-desc">${choice.desc}</div>
          </div>
        </div>
        <div class="le-risk ${choice.highRisk ? 'is-risk' : ''}">
          ${choice.highRisk ? '⚠️ ' : '✦ '}${choice.riskText}
        </div>
        <div class="le-choice-foot">
          <span class="le-effect">효과: ${choice.effectSummary}</span>
          <button type="button" class="le-act-btn" data-id="${choice.id}" ${!canAfford ? 'disabled' : ''}>
            ${!canAfford ? `${choice.costLabel} (부족)` : `${choice.costLabel}`}
          </button>
        </div>
      `;
      wrap.appendChild(card);
    }

    sheet.querySelectorAll('.le-act-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const res = resolveLegendaryChoice(state, encounterState, id);
        if (res.ok) {
          errorMsg = '';
          lastReply = res.reply;
          onResolve?.(res, state);
          render();
        } else {
          errorMsg = res.message || '선택을 진행할 수 없습니다.';
          render();
        }
      });
    });

    sheet.querySelector('#le-leave-btn').addEventListener('click', leave);
    decorate();
  };

  render();
  document.body.appendChild(overlay);
  return closeLegendaryEncounterSheet;
}

export function closeLegendaryEncounterSheet() {
  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
  }
}

export default { openLegendaryEncounterSheet, closeLegendaryEncounterSheet };
