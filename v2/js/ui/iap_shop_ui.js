// iap_shop_ui.js — 인앱 상점 미리보기 모달 UI (알밤2호(@albam2ho9)님 비서 모듈 원문, 경로·닫기 통일 조정)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 인앱 상점 미리보기 모달 UI (iap_shop_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - IAP_PRODUCTS 5종을 배지·구성품과 함께 카드형으로 렌더링하고 모의 구매/보유 콜백 지원
 */
import { IAP_PRODUCTS, getAvailableIapProducts } from "../data/iap_shop_data.js";

function injectIapStyleOnce() {
  const STYLE_ID = "cat-iap-shop-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .iap-backdrop{position:fixed;inset:0;background:rgba(24,20,18,.6);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9993}
    @media(min-width:520px){.iap-backdrop{align-items:center;padding:16px}}
    .iap-sheet{width:100%;max-width:480px;max-height:86vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf3,#f6ebd8);border:2px solid #d4bc94;border-radius:22px 22px 0 0;box-shadow:0 18px 44px rgba(0,0,0,.34);color:#3c2d20;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.iap-sheet{border-radius:22px}}
    .iap-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px dashed #ccb58f}
    .iap-title{margin:0;font-size:17px;font-weight:800}
    .iap-sub{font-size:11.5px;color:#8a6d4e;margin-top:2px}
    .iap-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .iap-list{padding:14px;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
    .iap-card{position:relative;padding:14px;border-radius:16px;border:1.5px solid #dfd0b5;background:#fffdf8;display:flex;flex-direction:column;gap:8px}
    .iap-card.is-owned{background:#f4efe6;border-color:#cbbba0;opacity:.84}
    .iap-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
    .iap-name{font-size:15px;font-weight:800;color:#35261a}
    .iap-badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:800;background:#ffe2b3;color:#9d5307;margin-left:6px}
    .iap-desc{margin:0;font-size:12.5px;line-height:1.5;color:#5e4a38}
    .iap-items{margin:0;padding:8px 10px;list-style:none;border-radius:10px;background:#faf3e6;display:flex;flex-direction:column;gap:4px;font-size:12px;color:#4f3e2e}
    .iap-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px}
    .iap-note{font-size:11px;color:#8b7256}
    .iap-buy-btn{border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#e48a35,#d27121);color:#fff;white-space:nowrap}
    .iap-buy-btn.is-owned{background:#9b8b78;cursor:default}
  `;
  document.head.appendChild(style);
}

export function openIapShopSheet(options = {}) {
  const {
    container = document.body,
    products = IAP_PRODUCTS,
    ownedProductIds = [],
    onMockPurchase = null,
    onClose = null
  } = options;

  injectIapStyleOnce();
  const ownedSet = new Set(ownedProductIds);

  const backdrop = document.createElement("div");
  backdrop.className = "iap-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "iap-sheet";

  const head = document.createElement("div");
  head.className = "iap-head";
  head.innerHTML = `
    <div>
      <h2 class="iap-title">🛍️ 집사 응원 상점</h2>
      <div class="iap-sub">결제 연동 준비 중 — 응원 상품을 미리 살펴보세요</div>
    </div>
  `;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "iap-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const listEl = document.createElement("div");
  listEl.className = "iap-list";

  sheet.append(head, listEl);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function render() {
    listEl.innerHTML = "";
    const list = products === IAP_PRODUCTS
      ? getAvailableIapProducts([...ownedSet])
      : products.map((p) => ({ ...p, isPurchased: p.oneTimePurchase && ownedSet.has(p.id) }));

    for (const product of list) {
      const card = document.createElement("div");
      card.className = `iap-card${product.isPurchased ? " is-owned" : ""}`;

      const top = document.createElement("div");
      top.className = "iap-top";
      top.innerHTML = `
        <div>
          <span class="iap-name">${product.title}</span>
          ${product.badge ? `<span class="iap-badge">${product.badge}</span>` : ""}
        </div>
      `;

      const desc = document.createElement("p");
      desc.className = "iap-desc";
      desc.textContent = product.description;

      const itemsUl = document.createElement("ul");
      itemsUl.className = "iap-items";
      (product.items || []).forEach((it) => {
        const li = document.createElement("li");
        li.textContent = `• ${it.label}`;
        itemsUl.appendChild(li);
      });

      const foot = document.createElement("div");
      foot.className = "iap-foot";
      const note = document.createElement("span");
      note.className = "iap-note";
      note.textContent = product.previewNote || "";

      const buyBtn = document.createElement("button");
      buyBtn.type = "button";
      buyBtn.className = `iap-buy-btn${product.isPurchased ? " is-owned" : ""}`;

      if (product.isPurchased) {
        buyBtn.disabled = true;
        buyBtn.textContent = "보유 중";
      } else {
        buyBtn.textContent = "준비 중";
        buyBtn.disabled = true;
        buyBtn.addEventListener("click", () => {
          if (product.oneTimePurchase) ownedSet.add(product.id);
          if (typeof onMockPurchase === "function") onMockPurchase(product, [...ownedSet]);
          render();
        });
      }

      foot.append(note, buyBtn);
      card.append(top, desc, itemsUl, foot);
      listEl.appendChild(card);
    }
  }

  function close() {
    backdrop.remove();
    if (typeof onClose === "function") onClose([...ownedSet]);
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}
