// post_ending_ui.js — 엔딩 후 자유 아지트 배너 & 회상 대화 & NG+ 시작 UI (대선(@daeseon9)님 비서 모듈 원문)
// post_ending_ui.js
// 52주 엔딩 후 자유 아지트 모드 상단 칭호 배너 + '추억 회상 대화' 모달 + '새 회차(NG+) 시작' 버튼

// v4.8.4 (M-1) — 엔딩 후 자유 아지트 「추억 회상 대화」 3줄이 고양이 1인칭 말하기로 남아 있던 것을 3인칭 관찰자 묘사로 정리
//              (v4.8.3 고양이 말하기 제거 개편에서 이 파일이 빠져 DEFAULT_REMINISCE_LINES 가 그대로 노출됨)
// v4.9 — 미사용 speaker 정리 · 2번째 줄 1인칭 흔적 '제' → 3인칭 · 3줄 모두 '~모양이다' 어미 통일
import { pickParticleKo, withParticleKo } from '../core/particles_v49.js';

export const DEFAULT_REMINISCE_LINES = [
  {
    text: '처음 비 오던 골목에서 만난 날이 떠오르는 모양이다. 그땐 손길도 낯설어 한참을 망설인 모양이다.',
  },
  {
    text: '사계절을 함께 보내며 시장 생선가게도, 방파제 등대도 이제는 소중한 동네가 된 모양이다.',
  },
  {
    text: '52주가 지났어도 아지트는 늘 이 자리인 모양이다. 오늘도 같이 햇볕을 쬐며 쉬고 싶은 모양이다.',
  },
];

/**
 * 자유 아지트 상단에 엔딩 칭호 배너를 마운트합니다.
 * @param {HTMLElement} container - 배너를 넣을 상단 영역 요소
 * @param {Object} options
 * @param {string} [options.catName='치즈'] - 고양이 이름
 * @param {string} [options.endingTitle='영원한 골목의 단짝'] - 달성한 엔딩 칭호
 * @param {number} [options.cycleCount=1] - 현재 회차
 * @param {Array} [options.reminisceLines] - 추억 회상 대화 대사 배열 ({ speaker, text })
 * @param {Function} [options.onStartNewGamePlus] - '새 회차(NG+) 시작' 확정 콜백
 */
export function mountPostEndingBanner(container, options = {}) {
  if (!container) return null;

  const {
    catName = '치즈',
    endingTitle = '영원한 골목의 단짝',
    cycleCount = 1,
    reminisceLines = DEFAULT_REMINISCE_LINES,
    onStartNewGamePlus,
    requestConfirm = false, // v2.3 — 공용 보존 수량 확인창(confirm_reset_ui)을 쓰도록 홈에서 넘긴다
  } = options;

  container.innerHTML = '';

  const banner = document.createElement('div');
  banner.style.cssText =
    'background:linear-gradient(135deg,#fff6e3,#f4e4c8);border:1.5px solid #d2b48c;border-radius:14px;padding:12px 14px;box-shadow:0 4px 12px rgba(90,65,35,0.12);font-family:sans-serif;color:#4a3b2c;display:flex;flex-direction:column;gap:10px;';

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';

  const titleWrap = document.createElement('div');
  titleWrap.innerHTML = `
    <div style="font-size:11px;font-weight:800;color:#8a653c;letter-spacing:0.2px;">👑 52주 완주 · 자유 아지트 모드 (${cycleCount}회차)</div>
    <div style="font-size:15px;font-weight:800;margin-top:2px;">[${endingTitle}] ${catName}</div>
  `;

  topRow.appendChild(titleWrap);

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;gap:8px;';

  const reminisceBtn = document.createElement('button');
  reminisceBtn.type = 'button';
  reminisceBtn.textContent = '💬 추억 회상 대화';
  reminisceBtn.style.cssText =
    'flex:1;padding:8px 10px;border-radius:10px;border:1px solid #cbb292;background:#fffaf2;color:#5a4636;font-size:12px;font-weight:800;cursor:pointer;';

  const ngPlusBtn = document.createElement('button');
  ngPlusBtn.type = 'button';
  ngPlusBtn.textContent = '🌱 새 고양이로 이어하기';
  ngPlusBtn.style.cssText =
    'flex:1;padding:8px 10px;border-radius:10px;border:none;background:#6b5344;color:#fffaf2;font-size:12px;font-weight:800;cursor:pointer;';

  btnRow.append(reminisceBtn, ngPlusBtn);
  banner.append(topRow, btnRow);
  container.appendChild(banner);

  function openReminisceModal() {
    let idx = 0;

    const overlay = document.createElement('div');
    overlay.className = 'po-overlay po-reminisce-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(42,32,24,0.54);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

    const modal = document.createElement('div');
    modal.className = 'po-modal po-reminisce-modal';
    modal.style.cssText =
      'width:100%;max-width:380px;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;padding:16px;box-shadow:0 12px 28px rgba(0,0,0,0.24);color:#4a3b2c;';

    const head = document.createElement('div');
    head.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:800;font-size:14px;';
    // v4.10.2 — 이름 포함 조사 처리(withParticleKo): '고등어와의 추억 회상' / '알밤과의 추억 회상'
    head.innerHTML = `<span>🐾 ${withParticleKo(catName, '와(과)')}의 추억 회상</span>`;

    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.textContent = '✕';
    xBtn.style.cssText =
      'border:none;background:transparent;font-size:16px;font-weight:700;color:#6d5a47;cursor:pointer;';
    head.appendChild(xBtn);

    const speechBox = document.createElement('div');
    speechBox.style.cssText =
      'background:#fffaf2;border:1px solid #e2d4be;border-radius:12px;padding:14px;min-height:84px;font-size:13px;line-height:1.6;margin-bottom:12px;';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'po-reminisce-next';
    nextBtn.style.cssText =
      'width:100%;padding:9px;border-radius:10px;border:none;background:#6b5344;color:#fffaf2;font-size:13px;font-weight:800;cursor:pointer;';

    function renderLine() {
      const line = reminisceLines[idx] || reminisceLines[0];
      // v4.8.4 (M-1) — 3인칭 관찰자 묘사는 말풍선 대사가 아니라 서술이므로 따옴표 없이 보여 준다
      speechBox.innerHTML = `<div style="font-size:11px;font-weight:800;color:#8a653c;margin-bottom:4px;">${catName}의 기억</div><div>${line.text}</div>`;
      nextBtn.textContent =
        idx < reminisceLines.length - 1
          ? `다음 이야기 (${idx + 1}/${reminisceLines.length})`
          : '따뜻하게 미소 지으며 닫기';
    }

    function closeModal() {
      overlay.remove();
    }

    nextBtn.addEventListener('click', () => {
      if (idx < reminisceLines.length - 1) {
        idx += 1;
        renderLine();
      } else {
        closeModal();
      }
    });

    xBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    modal.append(head, speechBox, nextBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    renderLine();
  }

  function openNgPlusConfirmModal() {
    const overlay = document.createElement('div');
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(42,32,24,0.54);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

    const modal = document.createElement('div');
    modal.style.cssText =
      'width:100%;max-width:360px;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;padding:18px;box-shadow:0 12px 28px rgba(0,0,0,0.24);color:#4a3b2c;';

    modal.innerHTML = `
      <div style="font-size:15px;font-weight:800;margin-bottom:8px;">🌱 ${cycleCount + 1}회차, 새 고양이로 이어할까요?</div>
      <p style="margin:0 0 14px;font-size:13px;line-height:1.55;color:#5a4636;">
        해금된 앨범·칭호·새 고양이로 이어하기 특전을 이어받은 채 새로운 1주차 아지트 생활을 시작합니다.
      </p>
    `;

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = '조금 더 머물기';
    cancelBtn.style.cssText =
      'flex:1;padding:9px;border-radius:10px;border:1px solid #cbb292;background:#fffaf2;color:#5a4636;font-size:12px;font-weight:800;cursor:pointer;';

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.textContent = '새 회차 시작';
    confirmBtn.style.cssText =
      'flex:1;padding:9px;border-radius:10px;border:none;background:#6b5344;color:#fffaf2;font-size:12px;font-weight:800;cursor:pointer;';

    function close() {
      overlay.remove();
    }

    cancelBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    confirmBtn.addEventListener('click', () => {
      close();
      onStartNewGamePlus?.(cycleCount + 1);
    });

    actions.append(cancelBtn, confirmBtn);
    modal.appendChild(actions);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
  }

  reminisceBtn.addEventListener('click', openReminisceModal);
  ngPlusBtn.addEventListener('click', () => {
    if (requestConfirm) {
      // v2.3 — 홈의 onStartNewGamePlus 가 보존 수량 확인창을 띄운다
      if (typeof onStartNewGamePlus === 'function') onStartNewGamePlus(cycleCount + 1);
    } else {
      openNgPlusConfirmModal();
    }
  });

  return {
    destroy() {
      banner.remove();
    },
  };
}

export default { DEFAULT_REMINISCE_LINES, mountPostEndingBanner };
