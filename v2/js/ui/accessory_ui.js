// accessory_ui.js — 액세서리 구매·착용 시트 & 무대 오버레이 (알밤2호(@albam2ho9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 액세서리 선택·착용 시트 UI & 스테이지 오버레이 헬퍼 (accessory_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 */
import { ACCESSORIES_DATA, getAccessoryById, isAccessoryUnlocked } from "../data/accessories_data.js";

function injectStyleOnce() {
  const STYLE_ID = "cat-accessory-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .acc-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.56);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9992}
    @media(min-width:520px){.acc-backdrop{align-items:center;padding:16px}}
    .acc-sheet{width:100%;max-width:460px;max-height:84vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf2,#f6ead5);border:2px solid #d5bf99;border-radius:20px 20px 0 0;box-shadow:0 16px 40px rgba(0,0,0,.3);color:#3f3022;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.acc-sheet{border-radius:20px}}
    .acc-head{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px dashed #cbb692}
    .acc-title{margin:0;font-size:17px;font-weight:800}
    .acc-coins{font-size:13px;font-weight:800;color:#b26a19;background:#fbe8c8;padding:4px 10px;border-radius:999px}
    .acc-close{border:none;background:rgba(120,92,62,.12);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .acc-grid{padding:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;overflow-y:auto}
    .acc-card{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border-radius:14px;border:1.5px solid #dfd0b4;background:#fffdf8}
    .acc-card.is-equipped{border-color:#d9822b;background:#fff4e2;box-shadow:0 0 0 2px rgba(217,130,43,.16)}
    .acc-card.is-locked{opacity:.62;background:#f3ecdf}
    .acc-top{display:flex;align-items:center;gap:8px}
    .acc-icon{width:38px;height:38px;border-radius:10px;background:#f7ebd6;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
    .acc-name{font-size:14px;font-weight:800}
    .acc-slot{font-size:11px;color:#8a6f52}
    .acc-desc{font-size:12px;line-height:1.45;color:#5e4b39;margin:0}
    .acc-bonus{font-size:11.5px;font-weight:700;color:#2e7d32}
    .acc-btn{border:none;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff}
    .acc-btn.is-unequip{background:#8b735b}
    .acc-btn.is-buy{background:#3d8b74}
    .acc-btn:disabled{background:#bfb1a0;cursor:default}
    .azit-acc-overlay{position:absolute;inset:0;pointer-events:none;z-index:5}
    .azit-acc-item{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,.22));transition:transform .2s ease}
    .azit-acc-badge{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;background:rgba(255,250,240,.88);border:1px solid #d5bf99;border-radius:999px;padding:3px 8px;font-size:12px;font-weight:700;color:#4a3728}
  `;
  document.head.appendChild(style);
}

/**
 * azit_stage.js 스테이지 엘리먼트 위에 현재 착용 중인 액세서리를 좌표/이미지/배지로 표시
 */
export function renderAccessoryOverlay(stageElement, equippedIds = []) {
  if (!stageElement) return null;
  injectStyleOnce();

  const prev = stageElement.querySelector(".azit-acc-overlay");
  if (prev) prev.remove();

  const ids = Array.isArray(equippedIds)
    ? equippedIds
    : Object.values(equippedIds || {}).filter(Boolean);

  const overlay = document.createElement("div");
  overlay.className = "azit-acc-overlay";

  const activeItems = ids.map(getAccessoryById).filter(Boolean);

  for (const acc of activeItems) {
    const anchor = acc.stageAnchor || { xPct: 50, yPct: 50, scale: 1, rotateDeg: 0 };
    const el = document.createElement("div");
    el.className = "azit-acc-item";
    el.style.left = `${anchor.xPct}%`;
    el.style.top = `${anchor.yPct}%`;
    el.style.transform = `translate(-50%, -50%) scale(${anchor.scale}) rotate(${anchor.rotateDeg}deg)`;

    if (acc.image) {
      const img = document.createElement("img");
      img.src = acc.image;
      img.alt = acc.name;
      img.style.cssText = "width:38px;height:38px;object-fit:contain;";
      el.appendChild(img);
    } else {
      el.style.fontSize = "26px";
      el.textContent = acc.icon;
    }
    overlay.appendChild(el);
  }

  if (activeItems.length > 0) {
    const badge = document.createElement("div");
    badge.className = "azit-acc-badge";
    badge.textContent = activeItems.map((a) => `${a.icon} ${a.name}`).join(" · ");
    overlay.appendChild(badge);
  }

  if (getComputedStyle(stageElement).position === "static") {
    stageElement.style.position = "relative";
  }
  stageElement.appendChild(overlay);
  return overlay;
}

/**
 * 액세서리 선택·구매·착용 시트 모달
 */
export function openAccessorySheet(options = {}) {
  const {
    container = document.body,
    gameState = {},
    ownedIds = ["acc_bell_ribbon"],
    equippedIds = [],
    stageElement = null,
    onBuy = null,
    onEquipChange = null,
    onClose = null,
    getPrice = null
  } = options;
  // v2.4 P0-3 — 표시가와 차감액 모두 같은 가격 함수(상점 단일 가격 소스)에서 나온다
  const priceOf = (acc) => (typeof getPrice === "function" ? Number(getPrice(acc)) : Number(acc.price) || 0);

  injectStyleOnce();

  const ownedSet = new Set(ownedIds);
  const equippedList = Array.isArray(equippedIds)
    ? [...equippedIds]
    : Object.values(equippedIds || {}).filter(Boolean);

  const slotLabel = { head: "머리", neck: "목", chest: "가슴" };
  const statLabel = { bond: "유대감", charm: "매력", stamina: "체력", curiosity: "호기심", wild: "야생미" };

  const backdrop = document.createElement("div");
  backdrop.className = "acc-backdrop";
  const sheet = document.createElement("div");
  sheet.className = "acc-sheet";

  const head = document.createElement("div");
  head.className = "acc-head";
  const titleEl = document.createElement("h2");
  titleEl.className = "acc-title";
  titleEl.textContent = "🎀 고양이 꾸미기";
  const coinsEl = document.createElement("span");
  coinsEl.className = "acc-coins";
  const closeBtn = document.createElement("button");
  closeBtn.className = "acc-close";
  closeBtn.type = "button";
  closeBtn.textContent = "✕";
  head.append(titleEl, coinsEl, closeBtn);

  const grid = document.createElement("div");
  grid.className = "acc-grid";

  sheet.append(head, grid);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function toggleEquip(acc) {
    const idx = equippedList.indexOf(acc.id);
    if (idx >= 0) {
      equippedList.splice(idx, 1);
    } else {
      // 동일 슬롯 기존 착용 아이템 교체
      for (let i = equippedList.length - 1; i >= 0; i--) {
        const other = getAccessoryById(equippedList[i]);
        if (other && other.slot === acc.slot) equippedList.splice(i, 1);
      }
      equippedList.push(acc.id);
    }
    if (stageElement) renderAccessoryOverlay(stageElement, equippedList);
    if (typeof onEquipChange === "function") onEquipChange([...equippedList], acc);
  }

  function render() {
    const coins = gameState.coins ?? 0;
    coinsEl.textContent = `🪙 ${coins} 코인`;
    grid.innerHTML = "";

    for (const acc of ACCESSORIES_DATA) {
      const unlocked = ownedSet.has(acc.id) || isAccessoryUnlocked(acc, gameState);
      const owned = ownedSet.has(acc.id);
      const equipped = equippedList.includes(acc.id);

      const card = document.createElement("div");
      card.className = `acc-card${equipped ? " is-equipped" : ""}${!unlocked ? " is-locked" : ""}`;

      const bonusText = Object.entries(acc.statBonus || {})
        .map(([k, v]) => `${statLabel[k] || k} +${v}`)
        .join(", ");

      card.innerHTML = `
        <div class="acc-top">
          <div class="acc-icon">${acc.icon}</div>
          <div>
            <div class="acc-name">${acc.name}</div>
            <div class="acc-slot">${slotLabel[acc.slot] || acc.slot} 장식</div>
          </div>
        </div>
        <p class="acc-desc">${unlocked ? acc.description : `해금 조건: ${acc.unlockCondition.label}`}</p>
        <div class="acc-bonus">${bonusText}</div>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "acc-btn";

      if (!unlocked) {
        btn.disabled = true;
        btn.textContent = "🔒 잠김";
      } else if (!owned) {
        btn.classList.add("is-buy");
        const price = priceOf(acc);
        btn.dataset.accId = acc.id;
        btn.dataset.price = String(price);
        btn.disabled = coins < price;
        btn.textContent = coins >= price ? `구매 (${price}🪙)` : `엽전 부족 (${price}🪙)`;
        btn.addEventListener("click", () => {
          if ((gameState.coins ?? 0) < price) return;
          gameState.coins -= price;
          ownedSet.add(acc.id);
          if (typeof onBuy === "function") onBuy(acc, price);
          toggleEquip(acc);
          render();
        });
      } else if (equipped) {
        btn.classList.add("is-unequip");
        btn.textContent = "착용 중 (해제)";
        btn.addEventListener("click", () => {
          toggleEquip(acc);
          render();
        });
      } else {
        btn.textContent = "착용하기";
        btn.addEventListener("click", () => {
          toggleEquip(acc);
          render();
        });
      }

      card.appendChild(btn);
      grid.appendChild(card);
    }
  }

  function close() {
    backdrop.remove();
    if (typeof onClose === "function") onClose([...equippedList]);
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}
