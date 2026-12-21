// sheet_kit.js — 모든 모달/시트의 닫기 버튼 통일 (대선님 실플레이 피드백 4)
//  · 상단 우측 고정(패널 기준 absolute) 큰 ✕ 닫기 버튼  (class .sheet-x-btn)
//  · 하단 '닫기' 버튼                                  (class .sheet-close-bottom)
//  · 바깥 어두운 영역(backdrop) 클릭 닫기
// 콘텐츠 패널(스크롤은 내부 body)이 기준점이므로 ✕ 는 스크롤과 무관하게 상단 우측에 고정된다.

const STYLE_ID = 'v2-sheet-kit-style';

export function injectSheetKitStyle() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .v2-sheet-panel { position: relative; }
    .v2-sheet-panel > .sheet-head,
    .v2-sheet-panel > .iap-head,
    .v2-sheet-panel > .crf-head,
    .v2-sheet-panel > .cpn-head,
    .v2-sheet-panel > .sfu-head,
    .v2-sheet-panel > .set-head,
    .v2-sheet-panel > .sbk-head,
    .v2-sheet-panel > .acc-head,
    .v2-sheet-panel > .cd-header,
    .v2-sheet-panel > .jb-head { padding-right: 56px !important; }
    .sheet-x-btn {
      position: absolute !important;
      top: 8px !important;
      right: 8px !important;
      width: 44px !important;
      height: 44px !important;
      min-width: 44px !important;
      min-height: 44px !important;
      border-radius: 50% !important;
      border: 1.5px solid #b99a6e !important;
      background: rgba(255, 250, 240, 0.98) !important;
      color: #3a291e !important;
      font-size: 22px !important;
      font-weight: 800 !important;
      line-height: 1 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
      z-index: 40 !important;
      box-shadow: 0 2px 8px rgba(90, 65, 35, 0.22) !important;
      padding: 0 !important;
      margin: 0 !important;
    }
    .sheet-x-btn:active { transform: scale(0.94); background: #f6e6cb !important; }
    .v2-sheet-foot,
    .sheet-foot.v2-sheet-foot {
      padding: 10px 16px calc(12px + env(safe-area-inset-bottom));
      border-top: 1px solid #e6d8bf;
      display: flex;
      gap: 8px;
      background: #fdf8ee;
      flex-shrink: 0;
    }
    .sheet-close-bottom { min-height: 46px; font-size: 14px; font-weight: 800; }
    /* 새 앨범 자동 포커스 반짝임 하이라이트 (피드백 3) */
    @keyframes v2NewAlbumPulse {
      0% { box-shadow: 0 0 0 0 rgba(232, 138, 52, 0.85); transform: scale(1); }
      45% { box-shadow: 0 0 0 10px rgba(232, 138, 52, 0.28); transform: scale(1.035); }
      100% { box-shadow: 0 0 0 0 rgba(232, 138, 52, 0); transform: scale(1); }
    }
    .polaroid.is-new-focus {
      animation: v2NewAlbumPulse 0.9s ease-in-out 3;
      outline: 3px solid #e08a34;
      outline-offset: 2px;
      position: relative;
      z-index: 2;
    }
    .polaroid.is-new-focus::after {
      content: '✨ NEW';
      position: absolute;
      top: 6px;
      left: 6px;
      background: #e08a34;
      color: #fff;
      font-size: 9px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 999px;
      letter-spacing: 0.4px;
    }
  `;
  document.head.appendChild(style);
}

const EXISTING_CLOSE_SELECTORS = [
  '.acc-close',
  '.cd-close',
  '.jb-close',
  '.tb-close',
  '.rm-close',
  '.cpn-close',
  '.sfu-close',
  '.set-close',
  '.sbk-close',
  '.iap-close',
  '.crf-close',
  '.drm-close',
  '.cond-close',
  '.sheet-head .close',
  '.sheet-x-btn',
].join(',');

/**
 * 시트/모달에 통일된 닫기 UI 를 부착한다.
 * @param {Object} opts
 * @param {HTMLElement} opts.panel    시트 콘텐츠 패널 (스크롤되지 않는 껍데기)
 * @param {HTMLElement} [opts.overlay] 어두운 배경(backdrop)
 * @param {Function} opts.close       닫기 함수
 * @param {boolean} [opts.dismissOnBackdrop=true]
 * @param {boolean} [opts.bottomClose=true]
 */
export function decorateSheet({ panel, overlay = null, close = null, dismissOnBackdrop = true, bottomClose = true }) {
  injectSheetKitStyle();
  if (!panel) return null;
  panel.classList.add('v2-sheet-panel');
  try {
    if (getComputedStyle(panel).position === 'static') panel.style.position = 'relative';
  } catch (e) {
    panel.style.position = 'relative';
  }

  let xBtn = panel.querySelector('.sheet-x-btn');
  if (!xBtn) xBtn = panel.querySelector(EXISTING_CLOSE_SELECTORS);
  if (!xBtn) {
    xBtn = document.createElement('button');
    xBtn.type = 'button';
    panel.appendChild(xBtn);
    xBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (typeof close === 'function') close();
    });
  }
  xBtn.classList.add('sheet-x-btn');
  xBtn.setAttribute('data-sheet-x', '1');
  xBtn.setAttribute('aria-label', '닫기');
  xBtn.title = '닫기';
  xBtn.textContent = '✕';
  // 기존 버튼의 인라인 스타일 때문에 크기가 작아지지 않게 정리 (CSS !important 가 우선)
  xBtn.disabled = false;

  let bottomBtn = panel.querySelector('.sheet-close-bottom');
  if (!bottomBtn) {
    const candidates = Array.from(panel.querySelectorAll('button'));
    bottomBtn = candidates.find((b) => /^\s*닫기\s*$/.test(b.textContent || '')) || null;
  }
  if (bottomBtn) {
    bottomBtn.classList.add('sheet-close-bottom');
    bottomBtn.setAttribute('data-sheet-bottom-close', '1');
    if (!bottomBtn.dataset.sheetBound) {
      // 자체 리스너가 없는 경우를 대비해 한 번만 보강한다(이미 닫기 리스너가 있으면 중복 호출 무해).
      bottomBtn.dataset.sheetBound = '1';
    }
  } else if (bottomClose) {
    const foot = document.createElement('div');
    foot.className = 'sheet-foot v2-sheet-foot';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ghost grow sheet-close-bottom';
    btn.setAttribute('data-sheet-bottom-close', '1');
    btn.textContent = '닫기';
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (typeof close === 'function') close();
    });
    foot.appendChild(btn);
    panel.appendChild(foot);
    bottomBtn = btn;
  }

  if (overlay) {
    // 같은 overlay(예: Shell 의 #overlay)를 여러 시트가 재사용하므로 최신 close/허용 값을 매번 갱신한다
    overlay.dataset.sheetBackdropAllow = dismissOnBackdrop ? '1' : '0';
    overlay.__sheetClose = close;
    if (!overlay.dataset.sheetBackdropBound) {
      overlay.dataset.sheetBackdropBound = '1';
      overlay.addEventListener('click', (ev) => {
        if (ev.target === overlay && overlay.dataset.sheetBackdropAllow === '1') {
          const fn = overlay.__sheetClose;
          if (typeof fn === 'function') fn();
        }
      });
    }
  }
  return { xBtn, bottomBtn };
}

export default decorateSheet;
