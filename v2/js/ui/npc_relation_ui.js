// npc_relation_ui.js — 단골 NPC 7명 인연 수첩 모달 시트 (대선(@daeseon9)님 비서 모듈 원문, 경로 조정)
import { decorateSheet } from './sheet_kit.js';
// npc_relation_ui.js
// 동네 단골 NPC 7명 인연 수첩 모달 시트

import { EXPLORE_GIFTS, NPC_REPLY_LETTERS } from '../data/npc_gifts_data.js';

export const DEFAULT_NPCS = [
  {
    id: 'grandma',
    name: '골목 끝 할머니',
    emoji: '👵',
    spotName: '뒷골목 처마 평상',
    giftHint: '소나무 아래서 주울 수 있는 은은한 향기의 물건',
    defaultLine: '언제든 추울 땐 평상 밑 방석에 들어와 쉬었다 가렴.',
  },
  {
    id: 'fish',
    name: '생선가게 아저씨',
    emoji: '🧔',
    spotName: '재래시장 어시장',
    giftHint: '바닷가에서 파도에 씻겨 반짝이는 분홍빛 껍질',
    defaultLine: '꼬마 왔냐? 오늘 물 좋은 고등어 들어왔는데 한 점 줄까?',
  },
  {
    id: 'conv',
    name: '편의점 야간 알바생',
    emoji: '🏪',
    spotName: '24시 편의점 앞',
    giftHint: '풀숲에서 우연히 발견하는 행운의 네 잎 풀',
    defaultLine: '오늘도 야간 근무 버티는 중이야. 너 보니까 힘난다!',
  },
  {
    id: 'vet',
    name: '동물병원 선생님',
    emoji: '🩺',
    spotName: '햇살 동물병원',
    giftHint: '볕 좋은 공터에서 자란 노란 들꽃 다발',
    defaultLine: '씩씩하게 잘 지내고 있구나. 아픈 데 있으면 바로 오렴.',
  },
  {
    id: 'kids',
    name: '초등학생 삼총사',
    emoji: '🎒',
    spotName: '학교 앞 골목',
    giftHint: '골목 틈새에서 빛나던 투명한 파란 구슬',
    defaultLine: '야옹아! 내일 방과 후에도 비밀기지에서 만나자!',
  },
  {
    id: 'tea_master',
    name: '한옥 찻집 주인',
    emoji: '🍵',
    spotName: '고즈넉한 한옥 찻집',
    giftHint: '한옥 지붕 너머로 날아온 선명한 붉은 잎사귀',
    defaultLine: '차 한 잔 우려 두었으니 처마 밑에서 비를 피하다 가거라.',
  },
  {
    id: 'lighthouse_keeper',
    name: '방파제 등대지기',
    emoji: '🗼',
    spotName: '바닷가 방파제 등대',
    giftHint: '파도에 오래 깎여 보드라운 초록빛 바다 조각',
    defaultLine: '밤바다가 깊어도 등대 불빛 보고 찾아오면 늘 반겨 줄게.',
  },
];

/**
 * 동네 단골 NPC 인연 수첩 모달 시트를 엽니다.
 * @param {HTMLElement} root - 모달을 마운트할 부모 요소 (기본: document.body)
 * @param {Object} [options]
 * @param {Array} [options.npcs] - NPC 메타 목록 (기본: DEFAULT_NPCS)
 * @param {Object} [options.npcRelations] - { [npcId]: { level: number, maxLevel?: number, lastLine?: string } }
 * @param {string[]} [options.unlockedFlags] - 해금된 storyFlags 배열 (답례 편지 수령 여부 확인용)
 * @param {Function} [options.onOpenLetter] - (replyLetter) => void 답례 편지 보기 클릭 시 콜백
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openNpcRelationSheet(root = document.body, options = {}) {
  const {
    npcs = DEFAULT_NPCS,
    npcRelations = {},
    unlockedFlags = [],
    onOpenLetter,
    onClose,
  } = options;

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
  titleEl.textContent = '📒 동네 단골 인연 수첩';
  titleEl.style.cssText = 'font-size:16px;font-weight:800;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#6d5a47;cursor:pointer;padding:2px 6px;';

  header.append(titleEl, closeBtn);

  // 상단 요약 바
  const summaryBar = document.createElement('div');
  summaryBar.style.cssText =
    'padding:10px 16px;background:#faf2e3;border-bottom:1px solid #e6dac6;font-size:12px;font-weight:700;color:#725d49;display:flex;justify-content:space-between;';

  const body = document.createElement('div');
  body.style.cssText = 'padding:14px 16px;overflow-y:auto;display:grid;gap:10px;';

  sheet.append(header, summaryBar, body);
  overlay.appendChild(sheet);
  root.appendChild(overlay);
  decorateSheet({ panel: sheet, overlay, close });

  function renderHearts(level, maxLevel = 5) {
    const clamped = Math.max(0, Math.min(maxLevel, Math.floor(level)));
    return '❤️'.repeat(clamped) + '🤍'.repeat(maxLevel - clamped);
  }

  let receivedCount = 0;

  for (const npc of npcs) {
    const rel = npcRelations[npc.id] || {};
    const level = rel.level ?? 0;
    const maxLevel = rel.maxLevel ?? 5;
    const lastLine = rel.lastLine || (level > 0 ? npc.defaultLine : '아직 깊은 대화를 나누지 못했다.');

    const reply = NPC_REPLY_LETTERS.find((r) => r.npcId === npc.id);
    const gift = EXPLORE_GIFTS.find((g) => g.preferredNpc === npc.id);
    const letterReceived = reply ? unlockedFlags.includes(reply.flag) : false;
    if (letterReceived) receivedCount += 1;

    const card = document.createElement('div');
    card.style.cssText =
      'background:#fffaf2;border:1px solid #dfd0b8;border-radius:12px;padding:12px;box-shadow:0 2px 6px rgba(74,59,44,0.05);display:grid;gap:7px;';

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;';
    top.innerHTML = `
      <div>
        <div style="font-size:14px;font-weight:800;">${npc.emoji} ${npc.name}</div>
        <div style="font-size:11px;color:#8a745f;margin-top:1px;">📍 ${npc.spotName}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:12px;letter-spacing:1px;">${renderHearts(level, maxLevel)}</div>
        <div style="font-size:11px;font-weight:700;color:#7a624b;margin-top:2px;">인연 Lv.${level}/${maxLevel}</div>
      </div>
    `;

    const quote = document.createElement('div');
    quote.style.cssText =
      'background:#f7efe0;border-left:3px solid #cfa56e;padding:7px 9px;border-radius:6px;font-size:12px;line-height:1.45;color:#544333;';
    quote.textContent = `"${lastLine}"`;

    const footer = document.createElement('div');
    footer.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;';

    const hintEl = document.createElement('div');
    hintEl.style.cssText = 'color:#7c6855;flex:1;';
    hintEl.textContent = letterReceived && gift
      ? `🎁 선호 선물: ${gift.emoji} ${gift.name}`
      : `💡 선물 힌트: ${npc.giftHint}`;

    const badge = document.createElement('span');
    badge.style.cssText = `padding:3px 8px;border-radius:999px;font-weight:800;font-size:11px;${
      letterReceived
        ? 'background:#e5f3e9;color:#276b3d;border:1px solid #b5dcbf;'
        : 'background:#f2ebe0;color:#8c7c6d;border:1px solid #dfd4c3;'
    }`;
    badge.textContent = letterReceived ? '✉️ 답례 편지 수령' : '✉️ 편지 미수령';

    if (letterReceived && reply && onOpenLetter) {
      badge.style.cursor = 'pointer';
      badge.title = '클릭해서 답례 편지 보기';
      badge.addEventListener('click', () => onOpenLetter(reply));
    }

    footer.append(hintEl, badge);
    card.append(top, quote, footer);
    body.appendChild(card);
  }

  summaryBar.innerHTML = `
    <span>만난 단골: ${npcs.length}명</span>
    <span>답례 편지: ${receivedCount}/${npcs.length}통</span>
  `;

  function close() {
    overlay.remove();
    onClose?.();
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  return { close };
}

export default { DEFAULT_NPCS, openNpcRelationSheet };
