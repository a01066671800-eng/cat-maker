// daily_bonus_ui.js — 7일 출석 스탬프 카드 모달 시트 (대선(@daeseon9)님 비서 모듈 원문, 경로 조정)
import { decorateSheet } from './sheet_kit.js';
// daily_bonus_ui.js
// 7일 주기 일일 접속 스탬프 카드 모달 시트

import {
  DAILY_STAMP_REWARDS,
  canClaimDailyBonus,
  claimDailyBonus,
} from '../data/daily_bonus_data.js';

/**
 * 일일 접속 보너스 7일 스탬프 모달 시트를 엽니다.
 * @param {HTMLElement} root - 마운트할 부모 요소 (기본: document.body)
 * @param {Object} [options]
 * @param {Object} [options.bonusState] - { stampedDays: number, lastClaimDate: string|null, totalClaims?: number }
 * @param {Function} [options.onClaim] - ({ reward, cycleCompleted, nextState }) => void
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openDailyBonusSheet(root = document.body, options = {}) {
  const {
    bonusState = { stampedDays: 0, lastClaimDate: null, totalClaims: 0 },
    onClaim,
    onClose,
  } = options;

  let currentState = { ...bonusState };
  let claimedReward = null;

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(42,32,24,0.54);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

  const sheet = document.createElement('div');
  sheet.style.cssText =
    'width:100%;max-width:400px;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.24);overflow:hidden;color:#4a3b2c;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#f5ebd9;border-bottom:1px solid #dfd0b8;';
  header.innerHTML = '<div style="font-size:15px;font-weight:800;">🐾 7일 출석 스탬프 카드</div>';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#6d5a47;cursor:pointer;padding:2px 6px;';
  header.appendChild(closeBtn);

  const body = document.createElement('div');
  body.style.cssText = 'padding:15px 16px;display:grid;gap:12px;';

  sheet.append(header, body);
  overlay.appendChild(sheet);
  root.appendChild(overlay);
  decorateSheet({ panel: sheet, overlay, close });

  function render() {
    body.innerHTML = '';

    const claimable = canClaimDailyBonus(currentState);
    const stamped = currentState.stampedDays || 0;
    const nextTargetDay = claimable ? (stamped >= 7 ? 1 : stamped + 1) : null;

    const sub = document.createElement('div');
    sub.style.cssText = 'font-size:12px;color:#725d49;display:flex;justify-content:space-between;';
    sub.innerHTML = `
      <span>매일 아지트에 들러 냥이 선물을 받아가세요!</span>
      <strong style="color:#6b5344;">${stamped}/7일</strong>
    `;
    body.appendChild(sub);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;';

    for (const item of DAILY_STAMP_REWARDS) {
      const isDone = item.day <= stamped && !(claimable && stamped >= 7);
      const isTodayTarget = item.day === nextTargetDay;
      const isFullSpan = item.day === 7;

      const cell = document.createElement('div');
      cell.style.cssText = `${
        isFullSpan ? 'grid-column:span 2;' : ''
      }position:relative;padding:10px 8px;border-radius:12px;text-align:center;border:1.5px solid ${
        isTodayTarget ? '#d48a3b' : isDone ? '#84b893' : '#dfd0b8'
      };background:${
        isTodayTarget ? '#fff5e3' : isDone ? '#eef8f0' : '#fffaf2'
      };display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:74px;`;

      cell.innerHTML = `
        <div style="font-size:10px;font-weight:800;color:${
          isTodayTarget ? '#b36618' : '#8a745f'
        };">${item.day}일차</div>
        <div style="font-size:20px;">${item.emoji}</div>
        <div style="font-size:10.5px;font-weight:700;line-height:1.25;color:#4a3b2c;">${item.desc}</div>
        ${
          isDone
            ? '<div style="position:absolute;top:5px;right:6px;font-size:11px;font-weight:800;color:#276b3d;">✔</div>'
            : ''
        }
      `;
      grid.appendChild(cell);
    }
    body.appendChild(grid);

    if (claimedReward) {
      const msg = document.createElement('div');
      msg.style.cssText =
        'padding:10px 12px;border-radius:10px;background:#eef8f0;border:1px solid #9fd1ad;font-size:12.5px;font-weight:700;color:#26683a;text-align:center;';
      msg.textContent = `🎉 ${claimedReward.day}일차 스탬프 완료! (${claimedReward.desc})`;
      body.appendChild(msg);
    }

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.disabled = !claimable;
    actionBtn.textContent = claimable ? '🐾 오늘 출석 스탬프 찍기' : '오늘 출석 보상을 이미 받았어요';
    actionBtn.style.cssText = `width:100%;padding:11px;border-radius:10px;border:none;font-size:13px;font-weight:800;cursor:${
      claimable ? 'pointer' : 'default'
    };background:${claimable ? '#6b5344' : '#d8cdbd'};color:${
      claimable ? '#fffaf2' : '#7b6c5d'
    };`;

    actionBtn.addEventListener('click', () => {
      const res = claimDailyBonus(currentState);
      if (!res.ok) return;
      currentState = res.nextState;
      claimedReward = res.reward;
      onClaim?.(res);
      render();
    });

    body.appendChild(actionBtn);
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

export default { openDailyBonusSheet };
