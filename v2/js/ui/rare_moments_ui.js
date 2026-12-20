// rare_moments_ui.js — 추억의 편지(NPC_REPLY_LETTERS 7종) & 희귀 스냅함(RARE_MOMENTS 12종) 모달 시트 (대선(@daeseon9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
// rare_moments_ui.js
// 추억의 편지(NPC_REPLY_LETTERS 7종) & 희귀 스냅함(RARE_MOMENTS 12종) 모달 시트

import { NPC_REPLY_LETTERS } from '../data/npc_gifts_data.js';
import { RARE_MOMENTS } from '../data/rare_moments_data.js';
// 9차 — 희귀 스냅 12종 전용 폴라로이드 그림(assets/art/rare/)을 카드·상세에 1:1로 붙인다
// v2.6 P1 — 내 품종 변형이 없는 스냅은 타 품종 단일 그림 대신 [소프트 배경 + 내 품종 스프라이트] 합성
import { rareArt, rareArtInfo } from '../data/art_map.js';
import { assetUrl } from './dom.js';

/**
 * @param {HTMLElement} root - 모달을 마운트할 부모 요소 (기본: document.body)
 * @param {Object} options
 * @param {string[]} [options.unlockedFlags] - 해금된 storyFlags 목록
 * @param {string[]} [options.unlockedMomentIds] - 해금된 히든 스냅 id 목록
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openRareMomentsSheet(root = document.body, options = {}) {
  const {
    unlockedFlags = [],
    unlockedMomentIds = [],
    onClose,
    artSuffix = null,
  } = options;

  let activeTab = 'moments'; // 'moments' | 'letters'
  let selectedItem = null;

  const overlay = document.createElement('div');
  overlay.className = 'rm-overlay';
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(42,32,24,0.52);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

  const sheet = document.createElement('div');
  sheet.className = 'rm-sheet';
  sheet.style.cssText =
    'width:100%;max-width:410px;max-height:84vh;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.22);display:flex;flex-direction:column;overflow:hidden;color:#4a3b2c;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#f5ebd9;border-bottom:1px solid #dfd0b8;';

  const titleEl = document.createElement('div');
  titleEl.className = 'rm-title';
  titleEl.textContent = '📮 추억의 편지 · 희귀 스냅함';
  titleEl.style.cssText = 'font-size:16px;font-weight:800;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'rm-close';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#6d5a47;cursor:pointer;padding:2px 6px;';

  header.append(titleEl, closeBtn);

  const tabBar = document.createElement('div');
  tabBar.style.cssText = 'display:flex;gap:8px;padding:10px 16px;background:#faf2e3;border-bottom:1px solid #e6dac6;';

  const momentsTabBtn = document.createElement('button');
  momentsTabBtn.className = 'rm-tab rm-tab-moments';
  const lettersTabBtn = document.createElement('button');
  lettersTabBtn.className = 'rm-tab rm-tab-letters';
  for (const btn of [momentsTabBtn, lettersTabBtn]) {
    btn.type = 'button';
    btn.style.cssText =
      'flex:1;padding:8px 10px;border-radius:10px;border:1px solid #d5c3aa;font-size:13px;font-weight:700;cursor:pointer;';
  }
  tabBar.append(momentsTabBtn, lettersTabBtn);

  const body = document.createElement('div');
  body.className = 'rm-body';
  body.style.cssText = 'padding:14px 16px;overflow-y:auto;flex:1;';

  sheet.append(header, tabBar, body);
  overlay.appendChild(sheet);
  root.appendChild(overlay);
  decorateSheet({ panel: sheet, overlay, close });

  function updateTabs() {
    const unlockedM = RARE_MOMENTS.filter((m) => unlockedMomentIds.includes(m.id)).length;
    const unlockedL = NPC_REPLY_LETTERS.filter((l) => unlockedFlags.includes(l.flag)).length;

    momentsTabBtn.textContent = `📸 희귀 스냅 (${unlockedM}/${RARE_MOMENTS.length})`;
    lettersTabBtn.textContent = `✉️ 답례 편지 (${unlockedL}/${NPC_REPLY_LETTERS.length})`;

    momentsTabBtn.style.background = activeTab === 'moments' ? '#6b5344' : '#fffaf2';
    momentsTabBtn.style.color = activeTab === 'moments' ? '#fffaf2' : '#5a4636';
    lettersTabBtn.style.background = activeTab === 'letters' ? '#6b5344' : '#fffaf2';
    lettersTabBtn.style.color = activeTab === 'letters' ? '#fffaf2' : '#5a4636';
  }

  function renderDetailModal() {
    if (!selectedItem) return;
    const detail = document.createElement('div');
    detail.className = `rm-detail rm-detail-${selectedItem.type}`;
    detail.style.cssText =
      'background:#fffdf8;border:1px solid #dfd2be;border-radius:12px;padding:14px;margin-bottom:12px;box-shadow:0 4px 12px rgba(74,59,44,0.08);';

    if (selectedItem.type === 'moment') {
      const m = selectedItem.data;
      const info = rareArtInfo(m.id, artSuffix);
      const art = info.kind === 'illustration' ? info.src : null;
      const compositeHtml =
        info.kind === 'composite'
          ? `<div class="rm-composite" data-soft="${info.softSrc}" style="background-image:url('${assetUrl(info.softSrc)}')"><img class="own-breed-sprite" data-own-sprite="1" src="${assetUrl(info.spriteSrc)}" alt="${m.title}"></div>`
          : null;
      detail.innerHTML = `
        <div style="background:#fff;border:1px solid #e5dccb;padding:10px 10px 14px;border-radius:6px;box-shadow:0 2px 6px rgba(0,0,0,0.08);margin-bottom:10px;">
          ${
            compositeHtml
              ? compositeHtml
              : art
              ? `<div class="rm-polaroid-art" data-art="${art}" style="border-radius:4px;overflow:hidden;background:#efe3cd;"><img src="${assetUrl(art)}" alt="${m.title}" style="display:block;width:100%;aspect-ratio:1/1;object-fit:cover;"></div>`
              : `<div style="height:120px;border-radius:4px;background:linear-gradient(135deg,#efe3cd,#d8e4e8);display:flex;align-items:center;justify-content:center;font-size:36px;">📷</div>`
          }
          <div style="margin-top:8px;font-weight:800;font-size:15px;text-align:center;">${m.title}</div>
        </div>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#5a4636;">${m.caption}</p>
        <div style="font-size:12px;color:#8a725c;">보너스 유대감 +${m.bonusBond}</div>
      `;
    } else {
      const l = selectedItem.data;
      detail.innerHTML = `
        <div style="font-size:12px;font-weight:700;color:#8a725c;margin-bottom:4px;">From. ${l.npcName}</div>
        <div style="font-size:15px;font-weight:800;margin-bottom:8px;">${l.letterTitle}</div>
        <p style="margin:0 0 10px;font-size:13px;line-height:1.6;background:#faf2e3;padding:10px;border-radius:8px;border-left:3px solid #c99d66;">${l.letterBody}</p>
        <div style="font-size:12px;color:#6b5344;">칭호 획득: <b>${l.rewards.titleName}</b> · 유대감 +${l.rewards.bond} · 코인 +${l.rewards.coins}</div>
      `;
    }

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'rm-back';
    backBtn.textContent = '접어두기';
    backBtn.style.cssText =
      'margin-top:10px;width:100%;padding:7px;border-radius:8px;border:1px solid #d5c3aa;background:#f5ebd9;color:#4a3b2c;font-weight:700;font-size:12px;cursor:pointer;';
    backBtn.addEventListener('click', () => {
      selectedItem = null;
      render();
    });
    detail.appendChild(backBtn);
    body.appendChild(detail);
  }

  function render() {
    updateTabs();
    body.innerHTML = '';
    if (selectedItem) renderDetailModal();

    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:10px;';

    if (activeTab === 'moments') {
      for (const m of RARE_MOMENTS) {
        const unlocked = unlockedMomentIds.includes(m.id);
        const card = document.createElement('div');
        card.className = `rm-card ${unlocked ? 'is-unlocked' : 'is-locked'}`;
        card.dataset.id = m.id;
        card.style.cssText = `padding:12px;border-radius:10px;border:1px solid ${
          unlocked ? '#d2be9e' : '#e5dccd'
        };background:${unlocked ? '#fffaf2' : '#f3ece0'};cursor:${unlocked ? 'pointer' : 'default'};`;

        const info = rareArtInfo(m.id, artSuffix);
        const thumbSrc = info.kind === 'illustration' ? info.src : info.kind === 'composite' ? info.spriteSrc : null;
        const art = thumbSrc;
        card.innerHTML = unlocked
          ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
               <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                 ${art ? `<img class="rm-thumb" data-thumb-kind="${info.kind}" src="${assetUrl(art)}" alt="" style="width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;box-shadow:0 1px 4px rgba(74,59,44,0.18);${info.kind === 'composite' ? 'background:#f3ead9' : ''}">` : ''}
                 <strong style="font-size:14px;">📸 ${m.title}</strong>
               </div>
               <span style="font-size:11px;padding:2px 7px;border-radius:99px;background:#e4f0e8;color:#2b6f4b;font-weight:700;flex-shrink:0;">해금됨</span>
             </div>
             <div style="margin-top:5px;font-size:12px;color:#6d5a47;">${m.caption}</div>`
          : `<div style="display:flex;justify-content:space-between;align-items:center;">
               <strong style="font-size:14px;color:#8c7c6d;">🔒 미발견 희귀 순간</strong>
               <span style="font-size:11px;color:#9b8c7d;">힌트</span>
             </div>
             <div style="margin-top:5px;font-size:12px;color:#8c7c6d;">${m.hint}</div>`;

        if (unlocked) {
          card.addEventListener('click', () => {
            selectedItem = { type: 'moment', data: m };
            render();
          });
        }
        list.appendChild(card);
      }
    } else {
      for (const l of NPC_REPLY_LETTERS) {
        const unlocked = unlockedFlags.includes(l.flag);
        const card = document.createElement('div');
        card.className = `rm-card rm-letter-card ${unlocked ? 'is-unlocked' : 'is-locked'}`;
        card.dataset.id = l.id;
        card.style.cssText = `padding:12px;border-radius:10px;border:1px solid ${
          unlocked ? '#d2be9e' : '#e5dccd'
        };background:${unlocked ? '#fffaf2' : '#f3ece0'};cursor:${unlocked ? 'pointer' : 'default'};`;

        card.innerHTML = unlocked
          ? `<div style="display:flex;justify-content:space-between;align-items:center;">
               <strong style="font-size:14px;">✉️ ${l.letterTitle}</strong>
               <span style="font-size:11px;color:#7a624b;font-weight:700;">${l.npcName}</span>
             </div>
             <div style="margin-top:5px;font-size:12px;color:#6d5a47;">클릭해서 답례 편지 읽기</div>`
          : `<div style="display:flex;justify-content:space-between;align-items:center;">
               <strong style="font-size:14px;color:#8c7c6d;">🔒 ${l.npcName}의 답장 대기</strong>
             </div>
             <div style="margin-top:5px;font-size:12px;color:#8c7c6d;">탐험에서 주운 작은 선물을 전해주면 편지를 받을 수 있어요.</div>`;

        if (unlocked) {
          card.addEventListener('click', () => {
            selectedItem = { type: 'letter', data: l };
            render();
          });
        }
        list.appendChild(card);
      }
    }

    body.appendChild(list);
  }

  momentsTabBtn.addEventListener('click', () => {
    activeTab = 'moments';
    selectedItem = null;
    render();
  });

  lettersTabBtn.addEventListener('click', () => {
    activeTab = 'letters';
    selectedItem = null;
    render();
  });

  function close() {
    overlay.remove();
    onClose?.();
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  render();
  return { close };
}

export default { openRareMomentsSheet };
