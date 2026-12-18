// snack_craft_ui.js — 아지트 수제 간식 공방 UI (알밤2호(@albam2ho9)님 비서 모듈 원문, 닫기 통일 조정)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 아지트 수제 간식 공방 UI (snack_craft_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - recipes 배열({ id, name, ingredients, desc, effectText })과 inventory 수량을 표시하고 조합 제작 지원
 */
function injectCraftStyleOnce() {
  const STYLE_ID = "cat-snack-craft-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .crf-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.58);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9993}
    @media(min-width:520px){.crf-backdrop{align-items:center;padding:16px}}
    .crf-sheet{width:100%;max-width:460px;max-height:85vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffbf4,#f5e7cf);border:2px solid #d5bc93;border-radius:22px 22px 0 0;box-shadow:0 16px 40px rgba(0,0,0,.32);color:#3f3022;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.crf-sheet{border-radius:22px}}
    .crf-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px dashed #ccb58f}
    .crf-title{margin:0;font-size:17px;font-weight:800}
    .crf-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .crf-toast{margin:10px 14px 0;padding:9px 12px;border-radius:12px;background:#e8f5e9;border:1px solid #a5d6a7;color:#256029;font-size:12.5px;font-weight:700;display:none}
    .crf-toast.is-show{display:block}
    .crf-list{padding:14px;display:flex;flex-direction:column;gap:11px;overflow-y:auto}
    .crf-card{padding:13px 14px;border-radius:16px;border:1.5px solid #dfd0b4;background:#fffdf8;display:flex;flex-direction:column;gap:8px}
    .crf-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
    .crf-name{font-size:15px;font-weight:800}
    .crf-effect{font-size:11.5px;font-weight:800;color:#2e7d32;background:#e8f5e9;padding:3px 9px;border-radius:999px}
    .crf-desc{margin:0;font-size:12.5px;line-height:1.48;color:#5f4b39}
    .crf-ings{display:flex;flex-wrap:wrap;gap:6px}
    .crf-ing{font-size:12px;font-weight:700;padding:4px 9px;border-radius:8px;background:#f7ebd6;color:#4f3c2a;border:1px solid #e0cba8}
    .crf-ing.is-short{background:#fbe9e7;color:#b71c1c;border-color:#ef9a9a}
    .crf-btn{border:none;border-radius:10px;padding:9px 12px;font-size:13px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff}
    .crf-btn:disabled{background:#c2b4a3;cursor:default}
  `;
  document.head.appendChild(style);
}

/**
 * ingredients 배열/객체를 [{ id, name, need }] 형태로 정규화
 */
function normalizeIngredients(ingredients) {
  if (Array.isArray(ingredients)) {
    return ingredients.map((ing) => ({
      id: ing.id || ing.itemId || ing.name,
      name: ing.name || ing.id,
      need: ing.count ?? ing.qty ?? 1
    }));
  }
  return Object.entries(ingredients || {}).map(([id, need]) => ({
    id,
    name: id,
    need: Number(need) || 1
  }));
}

export function openSnackCraftSheet(options = {}) {
  const {
    container = document.body,
    recipes = [],
    inventory = {},
    onCraft = null,
    onClose = null
  } = options;

  injectCraftStyleOnce();

  const backdrop = document.createElement("div");
  backdrop.className = "crf-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "crf-sheet";

  const head = document.createElement("div");
  head.className = "crf-head";
  head.innerHTML = `<h2 class="crf-title">🍳 아지트 수제 간식 공방</h2>`;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "crf-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const toast = document.createElement("div");
  toast.className = "crf-toast";

  const listEl = document.createElement("div");
  listEl.className = "crf-list";

  sheet.append(head, toast, listEl);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function render() {
    listEl.innerHTML = "";
    if (recipes.length === 0) {
      listEl.innerHTML = `<p class="crf-desc">아직 해금된 수제 간식 레시피가 없습니다.</p>`;
      return;
    }

    for (const recipe of recipes) {
      const ings = normalizeIngredients(recipe.ingredients);
      const canCraft = ings.every((ing) => (inventory[ing.id] || 0) >= ing.need);

      const card = document.createElement("div");
      card.className = "crf-card";
      card.innerHTML = `
        <div class="crf-top">
          <span class="crf-name">${recipe.name}</span>
          ${recipe.effectText ? `<span class="crf-effect">${recipe.effectText}</span>` : ""}
        </div>
        <p class="crf-desc">${recipe.desc || ""}</p>
      `;

      const ingsWrap = document.createElement("div");
      ingsWrap.className = "crf-ings";
      ings.forEach((ing) => {
        const have = inventory[ing.id] || 0;
        const chip = document.createElement("span");
        chip.className = `crf-ing${have < ing.need ? " is-short" : ""}`;
        chip.textContent = `${ing.name} (${have}/${ing.need})`;
        ingsWrap.appendChild(chip);
      });

      const craftBtn = document.createElement("button");
      craftBtn.type = "button";
      craftBtn.className = "crf-btn";
      craftBtn.disabled = !canCraft;
      craftBtn.textContent = canCraft ? "✨ 수제 간식 만들기" : "재료가 부족합니다";

      craftBtn.addEventListener("click", () => {
        if (!ings.every((ing) => (inventory[ing.id] || 0) >= ing.need)) return;
        ings.forEach((ing) => {
          inventory[ing.id] = Math.max(0, (inventory[ing.id] || 0) - ing.need);
        });
        toast.textContent = `🍪 '${recipe.name}' 완성! (${recipe.effectText || "특별 간식 획득"})`;
        toast.classList.add("is-show");
        if (typeof onCraft === "function") onCraft(recipe, inventory);
        render();
      });

      card.append(ingsWrap, craftBtn);
      listEl.appendChild(card);
    }
  }

  function close() {
    backdrop.remove();
    if (typeof onClose === "function") onClose(inventory);
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}
