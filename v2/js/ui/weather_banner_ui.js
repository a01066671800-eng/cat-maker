// weather_banner_ui.js — 특수 기상 특보 칩 & 상세 모달 UI (대선(@daeseon9)님 비서 모듈 원문, 경로 조정)
// weather_banner_ui.js
// 특수 기상 발동 주간 상단 기상 특보 칩 & 상세 효과 툴팁/모달 UI

import { getSpecialWeatherById } from '../data/weather_events_data.js';

const SEASON_STYLE = {
  spring: { bg: '#fff3f6', border: '#e6a8b8', color: '#7d3448' },
  summer: { bg: '#eef7ff', border: '#90bfe6', color: '#24527a' },
  autumn: { bg: '#fff5ea', border: '#dfab76', color: '#7a491c' },
  winter: { bg: '#f1f6ff', border: '#a3bce0', color: '#2e4a73' },
};

/**
 * 아지트/탐험 상단에 특수 기상 특보 칩을 마운트합니다.
 * @param {HTMLElement} container - 칩을 배치할 상단 컨테이너
 * @param {Object} options
 * @param {string|null} options.weatherId - 현재 발동 중인 SPECIAL_WEATHERS id
 * @param {number} [options.week] - 현재 주차 (표시용 선택값)
 */
export function mountWeatherBanner(container, options = {}) {
  if (!container) return null;
  container.innerHTML = '';

  const { weatherId, week } = options;
  if (!weatherId) return null;

  const weather = getSpecialWeatherById(weatherId);
  if (!weather) return null;

  const palette = SEASON_STYLE[weather.season] || SEASON_STYLE.spring;

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative;display:inline-block;font-family:sans-serif;';

  const chip = document.createElement('button');
  chip.type = 'button';
  chip.style.cssText = `display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1.5px solid ${palette.border};background:${palette.bg};color:${palette.color};font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.08);`;
  chip.innerHTML = `<span>${weather.emoji || '🌤️'}</span><span>특보: ${weather.title}</span><span style="font-size:10px;opacity:0.75;">효과 보기 ▾</span>`;

  let detailOverlay = null;

  function formatCareModifier(mod = {}) {
    const parts = [];
    if (mod.staminaCostDelta) {
      parts.push(
        mod.staminaCostDelta > 0
          ? `체력 소모 +${mod.staminaCostDelta}`
          : `체력 소모 ${mod.staminaCostDelta}`
      );
    }
    if (mod.bondBonus) parts.push(`유대감 +${mod.bondBonus}`);
    if (mod.curiosityBonus) parts.push(`호기심 +${mod.curiosityBonus}`);
    if (mod.obedienceBonus) parts.push(`온순함 +${mod.obedienceBonus}`);
    if (mod.wildBonus) parts.push(`야생성 +${mod.wildBonus}`);
    if (mod.conditionRisk) {
      parts.push(`주의 컨디션 발생률 ${Math.round(mod.conditionRisk.rate * 100)}%`);
    }
    return parts.join(' · ') || '특이 변화 없음';
  }

  function closeDetail() {
    if (detailOverlay) {
      detailOverlay.remove();
      detailOverlay = null;
    }
  }

  function openDetail() {
    closeDetail();

    detailOverlay = document.createElement('div');
    detailOverlay.className = 'weather-detail-overlay';
    detailOverlay.style.cssText =
      'position:fixed;inset:0;background:rgba(42,32,24,0.45);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;font-family:sans-serif;';

    const card = document.createElement('div');
    card.className = 'weather-detail-card';
    card.style.cssText =
      'width:100%;max-width:360px;background:#fdf8ee;border:2px solid #d9c8ae;border-radius:16px;padding:16px;box-shadow:0 12px 28px rgba(0,0,0,0.22);color:#4a3b2c;';

    const coinPct = Math.round(((weather.exploreBonus?.coinMultiplier ?? 1) - 1) * 100);
    const rarePct = Math.round((weather.exploreBonus?.rareItemChance ?? 0) * 100);

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div style="font-size:15px;font-weight:800;">${weather.emoji || '🌤️'} ${weather.title}${
      week ? ` <span style="font-size:11px;color:#8a745f;">(${week}주차)</span>` : ''
    }</div>
        <button type="button" data-close style="border:none;background:transparent;font-size:16px;font-weight:700;color:#6d5a47;cursor:pointer;">✕</button>
      </div>
      <p style="margin:0 0 10px;font-size:12.5px;line-height:1.5;color:#5a4636;">${weather.desc}</p>
      <div style="background:#f6ede0;border-left:3px solid #cfa56e;border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.45;margin-bottom:10px;">
        "${weather.specialLine}"
      </div>
      <div style="display:grid;gap:8px;font-size:12px;">
        <div style="background:#fffaf2;border:1px solid #e2d4be;border-radius:10px;padding:9px 10px;">
          <div style="font-weight:800;color:#6b5344;margin-bottom:3px;">🐾 돌봄 보정</div>
          <div style="color:#4a3b2c;">${formatCareModifier(weather.careModifier)}</div>
        </div>
        <div style="background:#fffaf2;border:1px solid #e2d4be;border-radius:10px;padding:9px 10px;">
          <div style="font-weight:800;color:#6b5344;margin-bottom:3px;">🧭 탐험 보너스</div>
          <div style="color:#4a3b2c;">엽전 ${coinPct >= 0 ? `+${coinPct}%` : `${coinPct}%`} · 희귀 아이템 +${rarePct}%</div>
          <div style="font-size:11px;color:#7c6855;margin-top:3px;">${weather.exploreBonus?.note || ''}</div>
        </div>
      </div>
    `;

    card.querySelector('[data-close]')?.addEventListener('click', closeDetail);
    detailOverlay.addEventListener('click', (e) => {
      if (e.target === detailOverlay) closeDetail();
    });

    detailOverlay.appendChild(card);
    document.body.appendChild(detailOverlay);
  }

  chip.addEventListener('click', openDetail);
  wrap.appendChild(chip);
  container.appendChild(wrap);

  return {
    destroy() {
      closeDetail();
      wrap.remove();
    },
  };
}

export default { mountWeatherBanner };
