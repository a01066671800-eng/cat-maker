// v2.5 P0 — 풀스크린 통합 메뉴 드로어 (알밤2호(@albam2ho9)님 비서 모듈을 v2_rebuild 20개 메뉴에 맞춰 적용)
//  · `.sc-drawer-overlay` 를 position: fixed; inset: 0; z-index: 9999; width: 100%; height: 100dvh; overflow: hidden 으로 두어
//    상태창·하단 버튼과 1px 도 겹치지 않는 완전한 풀스크린 오버레이가 된다.
//  · `.sc-drawer-header`(✕ 닫기 버튼)는 flex-shrink: 0 으로 고정 — 스크롤 없이 항상 보인다.
//  · `.sc-drawer-body`만 내부 스크롤(390×844 에서는 20개 항목이 스크롤 없이 한 화면에 들어간다).
//  · 오픈 시 html/body 스크롤을 잠그고 닫힐 때 복구한다.
import { sanitizePlayerText } from '../core/player_text.js';

const STYLE_ID = 'straycat-menu-drawer-v25-style';

export const MENU_GROUPS = [
  {
    id: 'record',
    title: '기록',
    items: [
      { id: 'diary', label: '일기', icon: '📓' },
      { id: 'notebook', label: '수첩', icon: '📔' },
      { id: 'rumor_board', label: '소문판', icon: '📌' },
      { id: 'memory_box', label: '추억함', icon: '💌' },
      { id: 'attendance', label: '출석', icon: '🎁' },
      { id: 'bonds', label: '인연', icon: '📒' },
    ],
  },
  {
    id: 'collection',
    title: '수집',
    items: [
      { id: 'practice_minigames', label: '연습 미니게임', icon: '🎮' },
      { id: 'codex', label: '도감', icon: '📖' },
      { id: 'achievements', label: '업적', icon: '🏆' },
      { id: 'titles', label: '칭호', icon: '🏅' },
      { id: 'friends', label: '친구', icon: '🐾' },
      { id: 'snack_craft', label: '간식공방', icon: '🍳' },
    ],
  },
  {
    id: 'decorate',
    title: '꾸미기',
    items: [
      { id: 'azit_decor', label: '아지트 꾸미기', icon: '🏡' },
      { id: 'props', label: '소품', icon: '🪴' },
      { id: 'jukebox', label: '주크박스', icon: '🎵' },
      { id: 'butler_support', label: '집사 응원', icon: '🛍️' },
    ],
  },
  {
    id: 'settings',
    title: '설정',
    items: [
      { id: 'settings', label: '설정', icon: '⚙️' },
      { id: 'backup', label: '백업', icon: '💾' },
      { id: 'tutorial', label: '튜토리얼', icon: '❓' },
      { id: 'faq', label: 'FAQ', icon: '💬' },
      { id: 'credits', label: '크레딧', icon: '🎬' },
    ],
  },
];

export const MENU_ITEM_IDS = MENU_GROUPS.flatMap((g) => g.items.map((i) => i.id));

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .sc-drawer-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      width: 100%;
      height: 100dvh;
      max-height: 100dvh;
      background: #fffdf9;
      color: #262320;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-sizing: border-box;
      padding:
        env(safe-area-inset-top, 0px)
        env(safe-area-inset-right, 0px)
        env(safe-area-inset-bottom, 0px)
        env(safe-area-inset-left, 0px);
      font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
    }
    .sc-drawer-panel {
      width: 100%;
      height: 100%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-sizing: border-box;
    }
    .sc-drawer-header {
      flex-shrink: 0;
      height: 52px;
      padding: 0 14px 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      background: #fffdf9;
      border-bottom: 1px solid #ece4d8;
      box-sizing: border-box;
    }
    .sc-drawer-title {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: -0.01em;
    }
    .sc-drawer-close {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 10px;
      background: #efeae2;
      color: #2d2925;
      font-size: 17px;
      font-weight: 700;
      line-height: 1;
      cursor: pointer;
    }
    .sc-drawer-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      padding: 10px 14px 16px;
      box-sizing: border-box;
    }
    .sc-drawer-group { margin-bottom: 8px; }
    .sc-drawer-group:last-child { margin-bottom: 0; }
    .sc-drawer-group-title {
      margin: 0 0 4px;
      font-size: 11px;
      font-weight: 800;
      color: #7d746b;
      letter-spacing: 0.03em;
    }
    .sc-drawer-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .sc-drawer-item {
      position: relative;
      display: flex;
      align-items: center;
      gap: 7px;
      min-height: 40px;
      padding: 7px 10px;
      border-radius: 11px;
      border: 1px solid #ece5da;
      background: #faf7f1;
      color: #2c2824;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      box-sizing: border-box;
    }
    .sc-drawer-item:active { background: #f3ead9; }
    .sc-drawer-item.is-disabled { opacity: 0.65; }
    .sc-drawer-item-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .sc-drawer-badge {
      margin-left: auto;
      flex-shrink: 0;
      font-size: 10px;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 999px;
      background: #e9e2d6;
      color: #635b52;
    }
    .sc-drawer-dot {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #d9483b;
    }
    /* v4.11.1 — 메뉴 드로어 하단 보상형 광고 진입점(남은 n/3회) + 정직한 안내 */
    .sc-drawer-ad {
      flex-shrink: 0;
      padding: 8px 14px calc(env(safe-area-inset-bottom, 0px) + 10px);
      background: #fffdf9;
      border-top: 1px solid #ece4d8;
      box-sizing: border-box;
    }
    .sc-drawer-ad-note {
      margin: 0 0 6px;
      font-size: 11px;
      font-weight: 700;
      line-height: 1.35;
      color: #7a5a2c;
      background: #fff6e6;
      border: 1px dashed #d8b98a;
      border-radius: 9px;
      padding: 6px 8px;
      word-break: keep-all;
    }
    .sc-drawer-ad-btn {
      width: 100%;
      box-sizing: border-box;
      border: 1px dashed #d8b98a;
      border-radius: 10px;
      background: #fff6e6;
      color: #7a5a2c;
      font-size: 12px;
      font-weight: 800;
      padding: 9px 8px;
      font-family: inherit;
      line-height: 1.3;
      cursor: pointer;
    }
    .sc-drawer-ad-btn[data-ad-remaining="0"] { opacity: 0.75; }
  `;
  document.head.appendChild(style);
}

/**
 * 풀스크린 통합 메뉴 드로어 열기
 * @param {object} options
 * @param {(menuId: string) => void} options.onSelect
 * @param {string | null} [options.highlightMenuId] - 새 소식 점 배지를 표시할 메뉴 1개
 * @param {object | null} [options.adEntry] - v4.11.1 보상형 광고 진입점 상태(남은 n/3회 · onClick)
 */
export function openMenuDrawer(options = {}) {
  ensureStyles();
  const { onSelect, highlightMenuId = null, container = document.body, badges = null, adEntry = null } = options;

  // 중복 오픈 방지 — 이미 열린 드로어가 있으면 스크롤 잠금을 먼저 풀고 정리한다
  const existing = document.querySelector('.sc-drawer-overlay');
  if (existing) {
    existing.remove();
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  const prevHtmlOverflow = document.documentElement.style.overflow;
  const prevBodyOverflow = document.body.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  const overlay = document.createElement('div');
  overlay.className = 'sc-drawer-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '전체 메뉴');

  const panel = document.createElement('div');
  panel.className = 'sc-drawer-panel';

  const header = document.createElement('header');
  header.className = 'sc-drawer-header';

  const title = document.createElement('h2');
  title.className = 'sc-drawer-title';
  title.textContent = '메뉴';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'sc-drawer-close';
  closeBtn.textContent = '✕';
  closeBtn.setAttribute('aria-label', '메뉴 닫기');
  header.append(title, closeBtn);

  const body = document.createElement('div');
  body.className = 'sc-drawer-body';

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeydown);
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
    overlay.remove();
  }

  MENU_GROUPS.forEach((group) => {
    const section = document.createElement('section');
    section.className = 'sc-drawer-group';
    section.dataset.group = group.id;

    const groupTitle = document.createElement('h3');
    groupTitle.className = 'sc-drawer-group-title';
    groupTitle.textContent = group.title;

    const grid = document.createElement('div');
    grid.className = 'sc-drawer-grid';

    group.items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sc-drawer-item${item.disabled ? ' is-disabled' : ''}`;
      btn.dataset.menuId = item.id;

      const icon = document.createElement('span');
      icon.textContent = item.icon;
      const label = document.createElement('span');
      label.className = 'sc-drawer-item-label';
      label.textContent = sanitizePlayerText(item.label);
      btn.append(icon, label);

      const badgeText = item.badge || (badges && badges[item.id]);
      if (badgeText) {
        const badge = document.createElement('span');
        badge.className = 'sc-drawer-badge';
        badge.textContent = sanitizePlayerText(badgeText);
        btn.appendChild(badge);
      }
      if (highlightMenuId && highlightMenuId === item.id) {
        const dot = document.createElement('span');
        dot.className = 'sc-drawer-dot';
        btn.appendChild(dot);
      }

      btn.addEventListener('click', () => {
        if (item.disabled) return;
        close();
        if (typeof onSelect === 'function') onSelect(item.id);
      });
      grid.appendChild(btn);
    });

    section.append(groupTitle, grid);
    body.appendChild(section);
  });

  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', onKeydown);

  // v4.11.1 — 메뉴 드로어 하단 보상형 광고 진입점(남은 n/3회) · 누르면 드로어 안에 정직한 안내 표시
  let adFooter = null;
  if (adEntry) {
    adFooter = document.createElement('div');
    adFooter.className = 'sc-drawer-ad';
    adFooter.dataset.menuAd = '1';
    const note = document.createElement('div');
    note.className = 'sc-drawer-ad-note';
    note.dataset.menuAdNote = '1';
    note.hidden = true;
    const adBtn = document.createElement('button');
    adBtn.type = 'button';
    adBtn.className = 'sc-drawer-ad-btn';
    adBtn.dataset.menuAdBtn = '1';
    adBtn.dataset.adRemaining = String(adEntry.remaining ?? '');
    adBtn.dataset.adLimit = String(adEntry.limit ?? '');
    adBtn.dataset.adReady = adEntry.ready ? '1' : '0';
    adBtn.textContent = adEntry.label ? `📺 ${String(adEntry.label).replace(/^📺\s*/, '')}` : '📺 보상형 광고';
    adBtn.addEventListener('click', () => {
      let res = null;
      if (typeof adEntry.onClick === 'function') res = adEntry.onClick();
      note.textContent = (res && res.message) || adEntry.notice || '광고는 아직 연동 전이에요 · 지금은 엽전 지급·횟수 차감 없음';
      note.hidden = false;
    });
    adFooter.append(note, adBtn);
  }

  panel.append(header, body);
  if (adFooter) panel.appendChild(adFooter);
  overlay.appendChild(panel);
  container.appendChild(overlay);
  return { close };
}

export default { MENU_GROUPS, MENU_ITEM_IDS, openMenuDrawer };
