// stray_friends_ui.js — 동네 고양이 친구들 도감 & 동반 산책 UI (알밤2호(@albam2ho9)님 비서 모듈 원문, 경로 조정)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 동네 고양이 친구들 도감 & 산책 선택 UI (stray_friends_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - STRAY_FRIENDS 6종 카드 목록, 친밀도(1~3) 단계 표시, 함께 산책 동반하기 토글 지원
 */
import { STRAY_FRIENDS, getFriendBonusEffects } from "../data/stray_friends_data.js";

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

function injectFriendsStyleOnce() {
  const STYLE_ID = "cat-stray-friends-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .sfu-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.58);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9994}
    @media(min-width:520px){.sfu-backdrop{align-items:center;padding:16px}}
    .sfu-sheet{width:100%;max-width:480px;max-height:88vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf3,#f5e8d1);border:2px solid #d1b78d;border-radius:22px 22px 0 0;box-shadow:0 18px 44px rgba(0,0,0,.34);color:#3c2d20;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.sfu-sheet{border-radius:22px}}
    .sfu-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1.5px dashed #ccb48d}
    .sfu-title{margin:0;font-size:17px;font-weight:800}
    .sfu-sub{font-size:11.5px;color:#82674a;margin-top:2px}
    .sfu-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .sfu-list{padding:14px;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
    .sfu-card{padding:14px;border-radius:16px;border:1.5px solid #dfd0b4;background:#fffdf8;display:flex;flex-direction:column;gap:8px}
    .sfu-card.is-active{border-color:#d8802b;background:#fff8ed;box-shadow:0 0 0 2px rgba(216,128,43,.16)}
    .sfu-card.is-unmet{opacity:.72;background:#f4efe6}
    .sfu-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
    .sfu-name{font-size:15.5px;font-weight:800;color:#352518}
    .sfu-meta{font-size:11.5px;color:#7c6248;margin-top:2px}
    .sfu-hearts{font-size:13px;letter-spacing:1px;color:#d65a47;white-space:nowrap}
    .sfu-ep{margin:0;padding:8px 10px;border-radius:10px;background:#faf2e4;font-size:12px;line-height:1.5;color:#554332}
    .sfu-bonuses{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4f3e2e}
    .sfu-bonus-row{display:flex;align-items:flex-start;gap:6px;line-height:1.45}
    .sfu-bonus-row.is-locked{color:#9a8670}
    .sfu-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px}
    .sfu-loc-badge{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:#efe0c6;color:#6c5033}
    .sfu-walk-btn{border:none;border-radius:10px;padding:8px 13px;font-size:12.5px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff}
    .sfu-walk-btn.is-companion{background:#4e7c59}
    .sfu-walk-btn:disabled{background:#c5b7a6;cursor:default}
  `;
  document.head.appendChild(style);
}

/**
 * 동네 고양이 친구들 도감 & 산책 동반 선택 모달 열기
 * @param {Object} options
 * @param {HTMLElement} [options.container=document.body]
 * @param {Object<string, number>} [options.affinityMap={}] - 예: { friend_kongi: 3, friend_night: 1 } (0 또는 미포함 시 미만남)
 * @param {string|null} [options.activeCompanionId=null] - 현재 함께 산책 중인 친구 ID
 * @param {Function} [options.onToggleCompanion] - (friendOrNull) => void
 * @param {Function} [options.onClose]
 */
export function openStrayFriendsSheet(options = {}) {
  const {
    container = document.body,
    friends = STRAY_FRIENDS,
    affinityMap = {},
    activeCompanionId = null,
    onToggleCompanion = null,
    onClose = null
  } = options;

  injectFriendsStyleOnce();
  let currentCompanionId = activeCompanionId;

  const backdrop = document.createElement("div");
  backdrop.className = "sfu-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "sfu-sheet";

  const head = document.createElement("div");
  head.className = "sfu-head";
  head.innerHTML = `
    <div>
      <h2 class="sfu-title">🐾 동네 고양이 친구들</h2>
      <div class="sfu-sub">친밀도 3단계가 되면 함께 동네 산책을 떠날 수 있어요</div>
    </div>
  `;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sfu-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const listEl = document.createElement("div");
  listEl.className = "sfu-list";

  sheet.append(head, listEl);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function render() {
    listEl.innerHTML = "";
    for (const friend of friends) {
      const level = Math.max(0, Math.min(3, Number(affinityMap[friend.id] || 0)));
      const isMet = level > 0;
      const isCompanion = currentCompanionId === friend.id;
      const bonusInfo = getFriendBonusEffects(friend.id, level);
      const canWalkTogether = Boolean(bonusInfo?.walkTogetherActive);

      const hearts = isMet
        ? "♥".repeat(level) + "♡".repeat(3 - level)
        : "♡♡♡";

      const card = document.createElement("div");
      card.className = `sfu-card${isCompanion ? " is-active" : ""}${!isMet ? " is-unmet" : ""}`;

      const locName = LOCATION_LABELS[friend.homeLocation] || friend.homeLocation;
      card.innerHTML = `
        <div class="sfu-top">
          <div>
            <div class="sfu-name">${isMet ? escapeHtml(friend.name) : "??? (미만남)"}</div>
            <div class="sfu-meta">${escapeHtml(friend.breedLabel)} · ${escapeHtml(friend.personality)}</div>
          </div>
          <div class="sfu-hearts" title="친밀도 ${level}/3">${hearts}</div>
        </div>
        <p class="sfu-ep">
          ${isMet
            ? `<strong>[${escapeHtml(friend.firstMeetEpisode.title)}]</strong> ${escapeHtml(friend.affinityStages[level] || friend.firstMeetEpisode.summary)}`
            : `<strong>${escapeHtml(locName)}</strong> 탐험 중에 만날 수 있는 길냥이 친구입니다.`}
        </p>
        <div class="sfu-bonuses">
          <div class="sfu-bonus-row ${bonusInfo?.azitVisitActive ? "" : "is-locked"}">
            <span>🏠</span>
            <span>${escapeHtml(friend.bonuses.azitVisit.description)} (친밀도 ${friend.bonuses.azitVisit.minAffinity})</span>
          </div>
          <div class="sfu-bonus-row ${canWalkTogether ? "" : "is-locked"}">
            <span>🚶</span>
            <span>${escapeHtml(friend.bonuses.walkTogether.description)} (친밀도 ${friend.bonuses.walkTogether.minAffinity})</span>
          </div>
        </div>
      `;

      const foot = document.createElement("div");
      foot.className = "sfu-foot";

      const locBadge = document.createElement("span");
      locBadge.className = "sfu-loc-badge";
      locBadge.textContent = `📍 ${locName} · 선호: ${friend.preferredSnack}`;

      const walkBtn = document.createElement("button");
      walkBtn.type = "button";
      walkBtn.className = `sfu-walk-btn${isCompanion ? " is-companion" : ""}`;

      if (!canWalkTogether) {
        walkBtn.disabled = true;
        walkBtn.textContent = isMet ? "친밀도 3 필요" : "만남 필요";
      } else {
        walkBtn.textContent = isCompanion ? "✓ 동반 중 (해제)" : "🐾 함께 산책 동반하기";
        walkBtn.addEventListener("click", () => {
          currentCompanionId = isCompanion ? null : friend.id;
          if (typeof onToggleCompanion === "function") {
            onToggleCompanion(currentCompanionId ? friend : null);
          }
          render();
        });
      }

      foot.append(locBadge, walkBtn);
      card.appendChild(foot);
      listEl.appendChild(card);
    }
  }

  function close() {
    backdrop.remove();
    if (typeof onClose === "function") onClose(currentCompanionId);
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}
