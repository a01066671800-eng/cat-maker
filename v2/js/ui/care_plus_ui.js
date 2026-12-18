// care_plus_ui.js — 상태이상 배지 & 돌봄 처치 모달 UI (대선(@daeseon9)님 비서 모듈 원문, 경로·닫기 통일 조정)
import { decorateSheet } from './sheet_kit.js';
// care_plus_ui.js
// 상태이상 배지 표시 및 3단계 돌봄 처치(휴식·약·병원) 모달 UI

import { CAT_CONDITIONS, applyConditionTreatment } from '../data/care_plus_data.js';

/**
 * 아지트 상단/프로필 등에 상태이상 배지를 렌더링합니다.
 * @param {HTMLElement} container - 배지를 넣을 컨테이너
 * @param {string|null} activeConditionId - 현재 걸린 상태이상 id (없으면 null)
 * @param {Function} [onClickBadge] - 배지 클릭 시 실행할 콜백 (예: openCarePlusSheet 호출)
 */
export function renderConditionBadge(container, activeConditionId, onClickBadge) {
  if (!container) return null;
  container.innerHTML = '';

  if (!activeConditionId) return null;
  const condition = CAT_CONDITIONS.find((c) => c.id === activeConditionId);
  if (!condition) return null;

  const badge = document.createElement('button');
  badge.type = 'button';
  badge.className = 'condition-badge-btn';
  badge.dataset.conditionId = condition.id;
  const isHigh = condition.severity === 'high';
  badge.style.cssText = `display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1.5px solid ${
    isHigh ? '#d9534f' : '#d69e2e'
  };background:${isHigh ? '#fff0f0' : '#fff9e6'};color:${
    isHigh ? '#a92c28' : '#7b5812'
  };font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.08);`;

  badge.innerHTML = `<span>${condition.emoji}</span><span>${condition.name}</span><span style="font-size:10px;opacity:0.8;">치료하기 ▸</span>`;
  badge.addEventListener('click', () => onClickBadge?.(condition.id));

  container.appendChild(badge);
  return badge;
}

/**
 * 상태이상 상세 증상 & 3단계 처치 모달 시트를 엽니다.
 * @param {HTMLElement} root - 마운트할 부모 요소 (기본: document.body)
 * @param {Object} options
 * @param {string} options.conditionId - 현재 상태이상 id
 * @param {number} [options.coins=0] - 현재 보유 코인
 * @param {Function} [options.onTreat] - (result) => void  ({ ok, cured, spentCoins, statEffects, reactionLine, conditionId, treatment })
 * @param {Function} [options.onClose] - 닫기 콜백
 */
export function openCarePlusSheet(root = document.body, options = {}) {
  const {
    conditionId,
    coins = 0,
    onTreat,
    onClose,
  } = options;

  const condition = CAT_CONDITIONS.find((c) => c.id === conditionId);
  if (!condition) return null;

  let currentCoins = coins;
  let resultState = null;

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;background:rgba(42,32,24,0.54);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

  const sheet = document.createElement('div');
  sheet.style.cssText =
    'width:100%;max-width:400px;max-height:86vh;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,0.24);display:flex;flex-direction:column;overflow:hidden;color:#4a3b2c;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#f5ebd9;border-bottom:1px solid #dfd0b8;';

  const titleEl = document.createElement('div');
  titleEl.textContent = `🏥 컨디션 돌봄 · ${condition.emoji} ${condition.name}`;
  titleEl.style.cssText = 'font-size:15px;font-weight:800;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText =
    'border:none;background:transparent;font-size:18px;font-weight:700;color:#6d5a47;cursor:pointer;padding:2px 6px;';

  header.append(titleEl, closeBtn);

  const body = document.createElement('div');
  body.style.cssText = 'padding:15px 16px;overflow-y:auto;display:grid;gap:12px;';

  sheet.append(header, body);
  overlay.appendChild(sheet);
  root.appendChild(overlay);
  decorateSheet({ panel: sheet, overlay, close });

  const typeLabelMap = {
    rest: { badge: '휴식', bg: '#eef6ee', color: '#2e6b3e' },
    medicine: { badge: '상비약', bg: '#eef3fb', color: '#2c548a' },
    hospital: { badge: '동물병원', bg: '#fdf0ee', color: '#9c372d' },
  };

  function formatEffects(effects = {}) {
    const labels = {
      stamina: '체력',
      bond: '유대감',
      obedience: '온순함',
      wild: '야생성',
      curiosity: '호기심',
    };
    return Object.entries(effects)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `${labels[k] || k} ${v > 0 ? `+${v}` : v}`)
      .join(' · ');
  }

  function render() {
    body.innerHTML = '';

    // 증상 카드
    const infoCard = document.createElement('div');
    infoCard.style.cssText =
      'background:#fffaf2;border:1px solid #dfd0b8;border-radius:12px;padding:12px;';
    infoCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-size:13px;font-weight:800;color:#6b5344;">현재 증상</span>
        <span style="font-size:12px;font-weight:700;color:#8a6b2f;">보유 코인: 🪙 ${currentCoins}</span>
      </div>
      <p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:#4a3b2c;">${condition.symptomDesc}</p>
      <div style="font-size:11px;color:#8c7a69;">발생 배경: ${condition.triggerHint}</div>
    `;
    body.appendChild(infoCard);

    if (resultState) {
      const resBox = document.createElement('div');
      resBox.style.cssText = `padding:14px;border-radius:12px;border:1.5px solid ${
        resultState.cured ? '#7ab88c' : '#e0a96d'
      };background:${resultState.cured ? '#f1faf3' : '#fff7eb'};`;
      resBox.innerHTML = `
        <div style="font-size:14px;font-weight:800;margin-bottom:6px;color:${
          resultState.cured ? '#26683a' : '#8a5519'
        };">${resultState.cured ? '✨ 컨디션 회복 완료!' : '🐾 조금 차도가 보이지만 휴식이 더 필요해요'}</div>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.55;color:#4a3b2c;">"${resultState.reactionLine}"</p>
        <div style="font-size:12px;color:#6d5a47;font-weight:700;">효과: ${formatEffects(resultState.statEffects)}</div>
      `;

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.textContent = '확인';
      confirmBtn.style.cssText =
        'margin-top:10px;width:100%;padding:9px;border-radius:10px;border:none;background:#6b5344;color:#fffaf2;font-size:13px;font-weight:800;cursor:pointer;';
      confirmBtn.addEventListener('click', close);
      resBox.appendChild(confirmBtn);
      body.appendChild(resBox);
      return;
    }

    // 3단계 처치 선택지
    const listWrap = document.createElement('div');
    listWrap.style.cssText = 'display:grid;gap:8px;';

    for (const t of condition.treatments) {
      const affordable = currentCoins >= t.costCoins;
      const meta = typeLabelMap[t.type] || typeLabelMap.rest;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !affordable;
      btn.style.cssText = `text-align:left;padding:12px;border-radius:12px;border:1px solid ${
        affordable ? '#d5c3aa' : '#e6ddd0'
      };background:${affordable ? '#fffdf8' : '#f4efe7'};cursor:${
        affordable ? 'pointer' : 'not-allowed'
      };opacity:${affordable ? '1' : '0.62'};`;

      btn.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <span style="font-size:11px;padding:2px 7px;border-radius:6px;background:${meta.bg};color:${meta.color};font-weight:800;">${meta.badge}</span>
            <strong style="font-size:13px;color:#433426;">${t.label}</strong>
          </span>
          <span style="font-size:12px;font-weight:800;color:${
            t.costCoins === 0 ? '#2e6b3e' : '#8a5e36'
          };">${t.costCoins === 0 ? '무료' : `🪙 ${t.costCoins}`}</span>
        </div>
        <div style="font-size:11px;color:#7a6653;">완치 확률 ${Math.round(
          t.cureChance * 100
        )}% · ${formatEffects(t.effects)}</div>
      `;

      btn.addEventListener('click', () => {
        const res = applyConditionTreatment(condition.id, t.id, currentCoins);
        if (!res.ok) return;
        currentCoins -= res.spentCoins;
        resultState = { ...res, conditionId: condition.id, treatment: t };
        onTreat?.(resultState);
        render();
      });

      listWrap.appendChild(btn);
    }

    body.appendChild(listWrap);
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

export default { renderConditionBadge, openCarePlusSheet };
