// help_faq_ui.js — 길냥이 육성 가이드 & FAQ 시트 (대선(@daeseon9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
// help_faq_ui.js
// 초보 길냥이 보호자를 위한 게임 가이드 & 육성 팁 8종 아코디언 FAQ 모달 시트

export const HELP_FAQ_ITEMS = [
  {
    id: 'ending_branch',
    category: '엔딩',
    question: '52주 엔딩은 어떤 기준으로 결정되나요?',
    answer:
      '1년(52주) 동안 쌓은 고양이의 성향 스탯(순응·야생·호기심·유대감)과 생활 수치, 단골 동네 이웃 인연, 길냥이 타이틀전 금상, 아지트 업그레이드·간식 기록에 따라 총 25종 엔딩으로 갈라집니다. 한 가지 스탯을 집중적으로 키우거나 균형 있게 돌보면 각기 다른 결말을 볼 수 있고, 추억 앨범의 엔딩 도감에서 미해금 엔딩의 획득 힌트를 확인할 수 있습니다.',
  },
  {
    id: 'stat_balance',
    category: '스탯',
    question: '스탯과 체력(컨디션)은 어떻게 관리하는 게 좋나요?',
    answer:
      '체력이 20 이하로 떨어지거나 꽃샘추위·열대야 같은 특수 기상 주간에는 감기·배탈·더위 먹음 등 상태이상에 걸릴 수 있습니다. 무리한 훈련보다는 휴식·수제 간식·소품 상호작용을 번갈아 사용해 체력을 50 이상으로 유지하는 것이 안정적입니다.',
  },
  {
    id: 'explore_time',
    category: '탐험',
    question: '동네 탐험은 시간대나 계절에 따라 차이가 있나요?',
    answer:
      '네! 아침·낮에는 시장과 학교 앞 골목에서 활발한 동네 이웃과 재료를 만나기 좋고, 저녁·밤에는 편의점 알바생이나 방파제 등대지기 등 야간 전용 이벤트와 희귀 스냅 등장 확률이 달라집니다. 특수 기상 특보가 뜬 주에는 희귀 아이템 확률도 함께 올라갑니다.',
  },
  {
    id: 'snack_and_gift',
    category: '아이템',
    question: '수제 간식과 탐험 선물은 어디에 쓰나요?',
    answer:
      '탐험에서 모은 재료로 만든 수제 간식은 고양이의 체력과 유대감을 크게 올려 주며 일부 컨디션 회복에도 도움을 줍니다. 탐험 중 주운 선물은 좋아하는 단골 NPC에게 건네면 인연 레벨이 오르고, 조건을 채우면 감동적인 답례 편지를 받을 수 있습니다.',
  },
  {
    id: 'condition_care',
    category: '돌봄',
    question: '고양이가 상태이상에 걸렸을 때는 어떻게 해야 하나요?',
    answer:
      '아지트 상단에 상태이상 배지가 뜨면 눌러서 케어 모달을 열 수 있습니다. 무료 휴식은 비용이 없지만 완치 확률이 낮고, 상비약이나 동물병원 처치는 엽전이 드는 대신 확실하게 컨디션을 회복시켜 줍니다.',
  },
  {
    id: 'album_and_snap',
    category: '수집',
    question: '못 모은 앨범과 희귀 스냅은 어떻게 찾나요?',
    answer:
      '앨범 화면 아래의 미획득 힌트 가이드에서 추억 앨범 74장 전체를 기준으로 아깝게 놓친 TOP 3와 다음 회차 추천 품종을 확인할 수 있습니다. 품종별 고유 성격 이벤트나 계절 축제, 특수 기상 주간을 노리면 히든 스냅을 훨씬 수월하게 모을 수 있습니다.',
  },
  {
    id: 'post_ending',
    category: '엔딩 후',
    question: '52주 엔딩을 보고 나면 게임이 바로 끝나나요?',
    answer:
      '아니요! 엔딩을 달성한 뒤에는 자유 아지트 모드로 전환되어 기간 제한 없이 고양이와 계속 지내며 남은 스냅·도감·동네 이웃 답례 편지를 마저 수집할 수 있습니다. 원할 때 상단 배너에서 새 회차를 시작할 수 있습니다.',
  },
  {
    id: 'ng_plus',
    category: '다회차',
    question: '새 고양이로 이어하기를 시작하면 무엇이 인계되나요?',
    answer:
      '이전에 해금한 엔딩 앨범, 업적 칭호, 동네 도감/상식 기록, 그리고 회차에 따른 새 고양이로 이어하기 특전 보너스(초기 엽전·스탯 보정 등)가 그대로 인계됩니다. 덕분에 다음 회차에서는 다른 품종이나 새로운 엔딩 루트를 더 편하게 공략할 수 있습니다.',
  },
];

/**
 * 게임 가이드 & 육성 팁 FAQ 아코디언 모달 시트를 엽니다.
 * @param {HTMLElement} [root=document.body] - 모달을 마운트할 부모 요소
 * @param {Object} [options]
 * @param {Array} [options.items] - FAQ 항목 배열 (기본: HELP_FAQ_ITEMS)
 * @param {string} [options.initialOpenId] - 처음부터 펼쳐 둘 항목 id
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openHelpFaqSheet(root = document.body, options = {}) {
  const {
    items = HELP_FAQ_ITEMS,
    initialOpenId = items[0]?.id || null,
    onClose,
  } = options;

  let openedId = initialOpenId;

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(42,32,24,0.54);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

  const sheet = document.createElement('div');
  sheet.style.cssText =
    'width:100%;max-width:410px;max-height:85vh;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.24);display:flex;flex-direction:column;overflow:hidden;color:#4a3b2c;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#f5ebd9;border-bottom:1px solid #dfd0b8;';

  const titleEl = document.createElement('div');
  titleEl.textContent = '📖 길냥이 가이드 & 육성 FAQ';
  titleEl.style.cssText = 'font-size:15px;font-weight:800;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#6d5a47;cursor:pointer;padding:2px 6px;';

  header.append(titleEl, closeBtn);

  const subBar = document.createElement('div');
  subBar.style.cssText =
    'padding:9px 16px;background:#faf2e3;border-bottom:1px solid #e6dac6;font-size:12px;color:#725d49;';
  subBar.textContent = '궁금한 항목을 눌러 핵심 육성 팁을 확인해 보세요.';

  const body = document.createElement('div');
  body.style.cssText = 'padding:14px 16px;overflow-y:auto;display:grid;gap:8px;';

  sheet.append(header, subBar, body);
  overlay.appendChild(sheet);
  root.appendChild(overlay);
  decorateSheet({ panel: sheet, overlay, close });

  function render() {
    body.innerHTML = '';

    for (const item of items) {
      const isOpen = openedId === item.id;

      const card = document.createElement('div');
      card.style.cssText = `border-radius:12px;border:1px solid ${
        isOpen ? '#cfa56e' : '#dfd0b8'
      };background:${isOpen ? '#fffdf8' : '#fffaf2'};overflow:hidden;`;

      const qBtn = document.createElement('button');
      qBtn.type = 'button';
      qBtn.style.cssText =
        'width:100%;text-align:left;padding:11px 12px;border:none;background:transparent;display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;color:#4a3b2c;';

      qBtn.innerHTML = `
        <span style="display:flex;align-items:center;gap:7px;flex:1;">
          <span style="font-size:10.5px;font-weight:800;padding:2px 6px;border-radius:6px;background:#f3e5cf;color:#7c582e;white-space:nowrap;">${item.category}</span>
          <span style="font-size:13px;font-weight:800;line-height:1.35;">${item.question}</span>
        </span>
        <span style="font-size:12px;font-weight:800;color:#8a745f;">${isOpen ? '▲' : '▼'}</span>
      `;

      qBtn.addEventListener('click', () => {
        openedId = isOpen ? null : item.id;
        render();
      });

      card.appendChild(qBtn);

      if (isOpen) {
        const ans = document.createElement('div');
        ans.style.cssText =
          'padding:0 12px 12px;border-top:1px dashed #e6dac6;padding-top:9px;font-size:12.5px;line-height:1.58;color:#5a4636;';
        ans.textContent = item.answer;
        card.appendChild(ans);
      }

      body.appendChild(card);
    }
  }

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

export default { HELP_FAQ_ITEMS, openHelpFaqSheet };
