// cat_profile_ui.js — 내 고양이 프로필 & 누적 통계 수첩 시트 (알밤2호(@albam2ho9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 내 고양이 프로필 & 누적 통계 수첩 시트 (cat_profile_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - 한지 수첩 카드 형태로 고양이 프로필, 누적 활동 통계, 앨범/업적/희귀스냅 달성률을 표시
 */

const BREED_LABELS = {
  cheese_tabby: "치즈 태비",
  calico: "삼색이",
  mackerel_tabby: "고등어 태비",
  tuxedo: "턱시도",
  russian_blue: "러시안 블루",
  siamese: "샴",
  korean_short_white: "하얀 코숏",
  all_black: "올블랙"
};

const LOCATION_LABELS = {
  alley: "골목길",
  convenience: "편의점 앞",
  vacant_lot: "공터",
  tiled_roof: "기와지붕",
  mountain_pavilion: "뒷산 정자",
  teahouse: "한옥 찻집 앞",
  seaside: "바닷가 방파제"
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function injectProfileStyleOnce() {
  const STYLE_ID = "cat-profile-notebook-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .cpn-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.58);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9994}
    @media(min-width:520px){.cpn-backdrop{align-items:center;padding:16px}}
    .cpn-sheet{width:100%;max-width:470px;max-height:88vh;display:flex;flex-direction:column;background:radial-gradient(circle at top right,#fffdf8 0%,#f7ebd4 60%,#efe0c2 100%);border:2px solid #cbb186;border-radius:22px 22px 0 0;box-shadow:0 18px 46px rgba(0,0,0,.34);color:#3c2d20;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.cpn-sheet{border-radius:22px}}
    .cpn-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1.5px dashed #c8b089;background:rgba(255,250,240,.7)}
    .cpn-title{margin:0;font-size:17px;font-weight:800;letter-spacing:-.2px}
    .cpn-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px;color:#4e3b29}
    .cpn-body{padding:15px 16px 20px;display:flex;flex-direction:column;gap:14px;overflow-y:auto}
    .cpn-id-card{position:relative;padding:14px 15px;border-radius:16px;background:#fffdf7;border:1.5px solid #dfd0b4;box-shadow:0 4px 12px rgba(90,65,35,.07);display:flex;align-items:center;gap:13px}
    .cpn-avatar{width:54px;height:54px;border-radius:15px;background:linear-gradient(135deg,#f8dfba,#ecc38a);border:1.5px solid #d4b07c;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0}
    .cpn-id-info{display:flex;flex-direction:column;gap:4px;min-width:0}
    .cpn-cat-name{font-size:17px;font-weight:800;color:#342519;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .cpn-breed-tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#f4e3c5;color:#7a5329}
    .cpn-stage-line{font-size:12.5px;color:#6c553f;font-weight:600}
    .cpn-sec-title{margin:0 0 8px;font-size:13px;font-weight:800;color:#6b5138;display:flex;align-items:center;gap:5px}
    .cpn-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}
    .cpn-stat-box{padding:10px 12px;border-radius:13px;background:rgba(255,253,247,.9);border:1px solid #e3d4b8;display:flex;flex-direction:column;gap:3px}
    .cpn-stat-label{font-size:11.5px;color:#82694f;font-weight:600}
    .cpn-stat-val{font-size:15px;font-weight:800;color:#38281b}
    .cpn-stat-sub{font-size:11px;color:#93795e}
    .cpn-prog-card{padding:12px 14px;border-radius:15px;background:#fffdf7;border:1.5px solid #dfd0b4;display:flex;flex-direction:column;gap:10px}
    .cpn-prog-row{display:flex;flex-direction:column;gap:4px}
    .cpn-prog-top{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:700;color:#4a3828}
    .cpn-prog-pct{font-size:12px;font-weight:800;color:#b86419}
    .cpn-bar-track{height:8px;border-radius:999px;background:#efe2cb;overflow:hidden}
    .cpn-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#e79d4b,#d47527);transition:width .3s ease}
  `;
  document.head.appendChild(style);
}

function resolveStageLabel(week, growthStage) {
  if (growthStage) return growthStage;
  const w = Number(week) || 1;
  if (w <= 8) return "아기 고양이";
  if (w <= 24) return "청소년 고양이";
  if (w <= 44) return "어른 고양이";
  return "우리 동네 터줏대감";
}

function resolveFavoriteLocation(stats = {}) {
  if (stats.favoriteLocation) {
    return LOCATION_LABELS[stats.favoriteLocation] || stats.favoriteLocation;
  }
  const visits = stats.locationVisits;
  if (visits && typeof visits === "object") {
    let bestId = null;
    let bestCount = 0;
    for (const [locId, cnt] of Object.entries(visits)) {
      if ((Number(cnt) || 0) > bestCount) {
        bestCount = Number(cnt) || 0;
        bestId = locId;
      }
    }
    if (bestId) {
      return `${LOCATION_LABELS[bestId] || bestId} (${bestCount}회)`;
    }
  }
  return "아직 탐험 전";
}

function calcProgress(unlocked, total) {
  const u = Math.max(0, Number(unlocked) || 0);
  const t = Math.max(1, Number(total) || 1);
  const pct = Math.min(100, Math.round((u / t) * 100));
  return { unlocked: u, total: t, pct };
}

const COOLDOWN_CAT_LABEL = { event: '사건', dream: '꿈', festival: '축제', encounter: '조우' };

/** v2.6 — 이야기 쿨다운(8주 · 회차 최대 3회)을 수첩에서 바로 확인하는 블록 */
function renderCooldownSection(summary) {
  if (!summary) return '';
  const rows = Array.isArray(summary.entries) ? summary.entries.slice(0, 8) : [];
  const items = rows.length
    ? rows
        .map(
          (en) => `<div class="cpn-cd-row" data-cd-key="${escapeHtml(en.key)}" data-cd-count="${en.count}" data-cd-last="${en.lastWeek}" style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed #e6d8bf;font-size:11.5px;">
            <span style="font-weight:700;color:#4a3828;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(COOLDOWN_CAT_LABEL[en.cat] || en.cat)} · ${escapeHtml(en.id)}</span>
            <span style="flex-shrink:0;color:#8a6b47;">${en.count}/${summary.maxTriggers}회 · ${escapeHtml(en.status)}</span>
          </div>`
        )
        .join('')
    : `<div class="cpn-cd-row" style="font-size:11.5px;color:#8a6b47;padding:6px 0;">아직 기록된 이야기가 없어요. 탐험을 나가면 여기에 쿨다운이 쌓여요.</div>`;
  return `<div data-cd-summary="1" data-cd-weeks="${summary.cooldownWeeks}" data-cd-max="${summary.maxTriggers}">
      <h3 class="cpn-sec-title">⏳ 이야기 쿨다운 (${summary.cooldownWeeks}주 · 최대 ${summary.maxTriggers}회)</h3>
      <div class="cpn-prog-card" style="gap:2px;">
        <div style="font-size:11px;color:#93795e;margin-bottom:4px;">${summary.week}주차 · 추적 중인 이야기 ${summary.totalTracked}개 — 같은 사건·꿈·축제·조우는 ${summary.cooldownWeeks}주 동안 다시 나오지 않고, 한 회차에 ${summary.maxTriggers}회까지만 열려요.</div>
        ${items}
      </div>
    </div>`;
}

/**
 * 내 고양이 프로필 & 누적 통계 수첩 모달 시트 열기
 * @param {HTMLElement|string|null} root - 마운트할 루트 요소 (생략/null 시 document.body)
 * @param {Object} stats - 고양이 프로필 및 누적 통계 객체
 * @returns {Function} close - 모달을 닫는 함수
 */
export function openCatProfileSheet(root, stats = {}) {
  injectProfileStyleOnce();

  const container =
    typeof root === "string"
      ? document.querySelector(root) || document.body
      : root || document.body;

  const catName = stats.catName || stats.name || "이름 없는 길냥이";
  const breedKey = stats.breed || "cheese_tabby";
  const breedLabel = stats.breedLabel || BREED_LABELS[breedKey] || breedKey;
  const week = Number(stats.week) || 1;
  const stageLabel = resolveStageLabel(week, stats.growthStage);

  const petCount = Number(stats.petCount ?? stats.pets ?? 0);
  const exploreCount = Number(stats.exploreCount ?? stats.explores ?? 0);
  const favLocation = resolveFavoriteLocation(stats);
  const minigameBest = Number(stats.minigameBestScore ?? stats.bestScore ?? 0);
  const minigamePlays = Number(stats.minigamePlayCount ?? stats.minigamePlays ?? 0);
  const snacksEaten = Number(stats.snacksEaten ?? stats.snackCount ?? 0);

  const albumProg = calcProgress(stats.albumUnlocked ?? stats.albumCount ?? 0, stats.albumTotal ?? 50);
  const achieveProg = calcProgress(stats.achievementsUnlocked ?? stats.achievementCount ?? 0, stats.achievementsTotal ?? 20);
  const snapProg = calcProgress(stats.rareSnapsUnlocked ?? stats.rareSnapCount ?? 0, stats.rareSnapsTotal ?? 12);

  const backdrop = document.createElement("div");
  backdrop.className = "cpn-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "cpn-sheet";

  const head = document.createElement("div");
  head.className = "cpn-head";
  head.innerHTML = `<h2 class="cpn-title">📔 내 고양이 수첩</h2>`;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "cpn-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const body = document.createElement("div");
  body.className = "cpn-body";
  body.innerHTML = `
    <div class="cpn-id-card">
      <div class="cpn-avatar">${stats.avatarImg ? `<img src="${escapeHtml(stats.avatarImg)}" alt="${escapeHtml(catName)}" style="width:100%;height:100%;object-fit:contain;">` : escapeHtml(stats.avatarEmoji || "🐱")}</div>
      <div class="cpn-id-info">
        <div class="cpn-cat-name">
          <span>${escapeHtml(catName)}</span>
          <span class="cpn-breed-tag">${escapeHtml(breedLabel)}</span>
        </div>
        <div class="cpn-stage-line">현재 ${week}주차 · ${escapeHtml(stageLabel)}</div>
      </div>
    </div>

    <div>
      <h3 class="cpn-sec-title">🐾 누적 활동 통계</h3>
      <div class="cpn-grid">
        <div class="cpn-stat-box">
          <span class="cpn-stat-label">쓰다듬기 횟수</span>
          <span class="cpn-stat-val">${petCount.toLocaleString()}회</span>
        </div>
        <div class="cpn-stat-box">
          <span class="cpn-stat-label">동네 탐험 횟수</span>
          <span class="cpn-stat-val">${exploreCount.toLocaleString()}회</span>
        </div>
        <div class="cpn-stat-box">
          <span class="cpn-stat-label">최애 탐험 지역</span>
          <span class="cpn-stat-val">${escapeHtml(favLocation)}</span>
        </div>
        <div class="cpn-stat-box">
          <span class="cpn-stat-label">먹은 간식 수</span>
          <span class="cpn-stat-val">${snacksEaten.toLocaleString()}개</span>
        </div>
        <div class="cpn-stat-box" style="grid-column:span 2;">
          <span class="cpn-stat-label">미니게임 기록</span>
          <span class="cpn-stat-val">최고 ${minigameBest.toLocaleString()}점</span>
          <span class="cpn-stat-sub">총 ${minigamePlays.toLocaleString()}회 플레이</span>
        </div>
      </div>
    </div>

    <div>
      <h3 class="cpn-sec-title">✨ 수집 · 달성률</h3>
      <div class="cpn-prog-card">
        <div class="cpn-prog-row">
          <div class="cpn-prog-top">
            <span>🖼️ 추억 앨범 (${albumProg.unlocked}/${albumProg.total})</span>
            <span class="cpn-prog-pct">${albumProg.pct}%</span>
          </div>
          <div class="cpn-bar-track"><div class="cpn-bar-fill" style="width:${albumProg.pct}%"></div></div>
        </div>
        <div class="cpn-prog-row">
          <div class="cpn-prog-top">
            <span>🏅 길냥이 업적 (${achieveProg.unlocked}/${achieveProg.total})</span>
            <span class="cpn-prog-pct">${achieveProg.pct}%</span>
          </div>
          <div class="cpn-bar-track"><div class="cpn-bar-fill" style="width:${achieveProg.pct}%"></div></div>
        </div>
        <div class="cpn-prog-row">
          <div class="cpn-prog-top">
            <span>📸 희귀 스냅 (${snapProg.unlocked}/${snapProg.total})</span>
            <span class="cpn-prog-pct">${snapProg.pct}%</span>
          </div>
          <div class="cpn-bar-track"><div class="cpn-bar-fill" style="width:${snapProg.pct}%"></div></div>
        </div>
      </div>
    </div>
    ${renderCooldownSection(stats.cooldownSummary)}
  `;

  sheet.append(head, body);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function close() {
    backdrop.remove();
    if (typeof stats.onClose === "function") stats.onClose();
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  return close;
}
