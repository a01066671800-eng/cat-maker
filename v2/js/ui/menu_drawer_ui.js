// v2.4 P0-1 — 통합 메뉴 드로어 (알밤2호(@albam2ho9)님 비서 모듈을 v2_rebuild 20개 메뉴에 맞춰 적용)
//  · 메인 화면의 '메뉴 ☰' 버튼 1개로 열린다.
//  · 20개 메뉴를 [기록 / 수집 / 꾸미기 / 설정] 4그룹으로 정리한다. (기능은 하나도 삭제하지 않는다)
//  · 소리·환경음 토글은 설정 시트 안에 있다. 실연동 전 결제(집사 응원)는 '준비 중' 배지로 표시한다.
import { sanitizePlayerText } from '../core/player_text.js';

const STYLE_ID = 'straycat-menu-drawer-style';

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
      { id: 'customize', label: '꾸미기', icon: '🎀' },
      { id: 'props', label: '소품', icon: '🪴' },
      { id: 'jukebox', label: '주크박스', icon: '🎵' },
      { id: 'butler_support', label: '집사 응원', icon: '🛍️', badge: '준비 중' },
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
    /* v2.4.1 — 반쪽 패널 대신 꽉 찬 풀화면(100%) 메뉴 모달 */
    .sc-drawer-backdrop { position: fixed; inset: 0; z-index: 9500; background: rgba(20, 18, 16, 0.5); display: flex; }
    .sc-drawer-panel { width: 100%; max-width: none; height: 100%; height: 100dvh; background: #fffdf9; color: #262320; padding: calc(16px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom)); box-sizing: border-box; overflow-y: auto; -webkit-overflow-scrolling: touch; box-shadow: none; font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; animation: scDrawerIn 0.22s ease-out; }
    @keyframes scDrawerIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .sc-drawer-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .sc-drawer-title { margin: 0; font-size: 20px; font-weight: 800; }
    .sc-drawer-close { border: 0; background: #efeae2; color: #3d3833; width: 38px; height: 38px; border-radius: 12px; font-size: 17px; cursor: pointer; }
    .sc-drawer-group { margin-bottom: 16px; }
    .sc-drawer-group-title { margin: 0 0 8px; font-size: 12px; font-weight: 800; color: #7d746b; letter-spacing: 0.04em; }
    .sc-drawer-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .sc-drawer-item { position: relative; display: flex; align-items: center; gap: 8px; padding: 12px 12px; border-radius: 14px; border: 1px solid #ece5da; background: #faf7f1; color: #2c2824; font-size: 14px; font-weight: 600; cursor: pointer; text-align: left; }
    .sc-drawer-item:active { background: #f3ead9; }
    .sc-drawer-item.is-disabled { opacity: 0.65; }
    .sc-drawer-badge { margin-left: auto; font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 999px; background: #e9e2d6; color: #635b52; }
    .sc-drawer-dot { position: absolute; top: 7px; right: 7px; width: 7px; height: 7px; border-radius: 50%; background: #d9483b; }
    .sc-drawer-sub { margin: 0 0 14px; font-size: 12.5px; color: #8a7c6c; }
  `;
  document.head.appendChild(style);
}

/**
 * 통합 메뉴 드로어 열기
 * @param {object} options
 * @param {(menuId: string) => void} options.onSelect
 * @param {string | null} [options.highlightMenuId] - 새 소식 점 배지를 표시할 메뉴 1개
 * @param {object} [options.badges] - { menuId: '준비 중' 같은 보조 배지 }
 */
export function openMenuDrawer(options = {}) {
  ensureStyles();
  const { onSelect, highlightMenuId = null, container = document.body } = options;

  const backdrop = document.createElement('div');
  backdrop.className = 'sc-drawer-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const panel = document.createElement('aside');
  panel.className = 'sc-drawer-panel';

  const header = document.createElement('div');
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
  panel.appendChild(header);

  const sub = document.createElement('p');
  sub.className = 'sc-drawer-sub';
  sub.textContent = '기록 · 수집 · 꾸미기 · 설정 — 모았던 모든 메뉴가 여기 있어요.';
  panel.appendChild(sub);

  const close = () => {
    document.removeEventListener('keydown', onKeydown);
    backdrop.remove();
  };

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
      label.textContent = sanitizePlayerText(item.label);
      btn.append(icon, label);
      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'sc-drawer-badge';
        badge.textContent = sanitizePlayerText(item.badge);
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
    panel.appendChild(section);
  });

  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', onKeydown);

  backdrop.appendChild(panel);
  container.appendChild(backdrop);
  return { close };
}

export default { MENU_GROUPS, MENU_ITEM_IDS, openMenuDrawer };
