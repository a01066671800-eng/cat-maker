// accessory_ui.js — v4.1 액세서리 구매·착용 시트 + 고양이 몸 부위별 수채화 SVG 파츠 오버레이
//   · 이모지가 아니라 액세서리별 수채화풍 인라인 SVG 파츠(accessory_svg_v41.js)를
//     고양이 스프라이트 박스의 정확한 부위(머리 위 head · 눈/얼굴 face · 목 neck · 가슴 chest · 등/어깨 back)에
//     배치한다. 아지트 무대(azit_stage) · 프메 미니 실행창(pm_stage_runner_v40) · 이 시트의 미리보기 모두 같은 배치 함수를 쓴다.
import { decorateSheet } from './sheet_kit.js';
import { assetUrl } from './dom.js';
import { ACCESSORIES_DATA, getAccessoryById, isAccessoryUnlocked } from '../data/accessories_data.js';
import {
  accessorySvgRaw,
  accessoryAspect,
  accessoryLayoutFor,
  hasAccessorySvg,
  ACCESSORY_SLOT_LABEL_V41,
} from '../data/accessory_svg_v41.js';

function injectStyleOnce() {
  const STYLE_ID = 'cat-accessory-ui-style';
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .acc-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.56);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9992}
    @media(min-width:520px){.acc-backdrop{align-items:center;padding:16px}}
    .acc-sheet{width:100%;max-width:460px;max-height:88vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf2,#f6ead5);border:2px solid #d5bf99;border-radius:20px 20px 0 0;box-shadow:0 16px 40px rgba(0,0,0,.3);color:#3f3022;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.acc-sheet{border-radius:20px}}
    .acc-head{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px dashed #cbb692}
    .acc-title{margin:0;font-size:17px;font-weight:800}
    .acc-coins{font-size:13px;font-weight:800;color:#b26a19;background:#fbe8c8;padding:4px 10px;border-radius:999px;margin-left:auto;margin-right:8px}
    .acc-close{border:none;background:rgba(120,92,62,.12);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .acc-preview{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:12px;padding:10px 14px 12px;background:radial-gradient(circle at 50% 40%,#fff8ea 0%,#f5e4c8 75%,#ecd7b6 100%);border-bottom:1px solid #dcc7a4;min-height:186px;flex-shrink:0}
    .acc-preview-stage{position:relative;display:flex;align-items:flex-end;justify-content:center;flex:1;min-width:0}
    .acc-preview-catbox{position:relative;height:174px;width:auto;display:inline-block}
    .acc-preview-catbox img{height:100%;width:auto;display:block;filter:drop-shadow(0 6px 8px rgba(60,40,20,.22));pointer-events:none}
    .acc-preview-overlay{position:absolute;inset:0;pointer-events:none;z-index:3}
    .acc-preview-meta{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:5px;align-self:center;max-width:128px;text-align:right}
    .acc-preview-name{font-size:12.5px;font-weight:900;color:#4a3525}
    .acc-preview-stage-lab{font-size:10.5px;font-weight:800;color:#8a6b49;background:#f7ecd8;border:1px solid #dec9a6;border-radius:999px;padding:2px 8px}
    .acc-preview-worn{font-size:10.5px;font-weight:700;color:#2e6d48;line-height:1.4}
    .acc-grid{padding:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;overflow-y:auto}
    .acc-card{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border-radius:14px;border:1.5px solid #dfd0b4;background:#fffdf8}
    .acc-card.is-equipped{border-color:#d9822b;background:#fff4e2;box-shadow:0 0 0 2px rgba(217,130,43,.16)}
    .acc-card.is-locked{opacity:.62;background:#f3ecdf}
    .acc-top{display:flex;align-items:center;gap:8px}
    .acc-icon{width:42px;height:42px;border-radius:12px;background:#f7ebd6;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;overflow:hidden;padding:4px;box-sizing:border-box}
    .acc-icon svg{width:100%;height:100%;display:block}
    .acc-name{font-size:14px;font-weight:800}
    .acc-slot{font-size:11px;color:#8a6f52}
    .acc-desc{font-size:12px;line-height:1.45;color:#5e4b39;margin:0}
    .acc-bonus{font-size:11.5px;font-weight:700;color:#2e7d32}
    .acc-btn{border:none;border-radius:10px;padding:7px 10px;font-size:12.5px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff}
    .acc-btn.is-unequip{background:#8b735b}
    .acc-btn.is-buy{background:#3d8b74}
    .acc-btn:disabled{background:#bfb1a0;cursor:default}
    .azit-acc-overlay{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
    .azit-acc-item{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 2px 3px rgba(0,0,0,.22));transition:left .12s ease-out, top .12s ease-out;pointer-events:none}
    .azit-acc-item svg{width:100%;height:auto;display:block;overflow:visible}
    .azit-acc-item[data-slot="head"]{transform:translate(-50%,-50%) rotate(-2deg)}
    .azit-acc-item[data-slot="face"]{transform:translate(-50%,-50%)}
    .azit-acc-item[data-slot="back"]{transform:translate(-50%,-50%)}
    .azit-acc-badge{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;background:rgba(255,250,240,.88);border:1px solid #d5bf99;border-radius:999px;padding:3px 8px;font-size:12px;font-weight:700;color:#4a3728;pointer-events:none}
  `;
  document.head.appendChild(style);
}

/** 액세서리 SVG 파츠 문자열(인라인) — viewBox 비율은 유지한 채 부모 너비에 맞춰 스케일된다 */
export function accessorySvgMarkup(id) {
  return accessorySvgRaw(id) || '';
}

/** 장착된 액세서리 id 목록 정규화 */
function normalizeIds(equippedIds) {
  if (Array.isArray(equippedIds)) return equippedIds.filter(Boolean);
  return Object.values(equippedIds || {}).filter(Boolean);
}

/**
 * 오버레이 DOM 생성 (위치 계산은 layoutAccessoryLayer 가 한다)
 * @param {HTMLElement} stageElement 오버레이를 붙일 컨테이너(position:relative)
 * @param {Array<string>|object} equippedIds 착용 중인 액세서리 id
 * @param {{ includeBadge?: boolean, className?: string }} options
 */
export function renderAccessoryOverlay(stageElement, equippedIds = [], options = {}) {
  if (!stageElement) return null;
  injectStyleOnce();

  const prev = stageElement.querySelector('.azit-acc-overlay');
  if (prev) prev.remove();

  const ids = normalizeIds(equippedIds);
  const overlay = document.createElement('div');
  overlay.className = `azit-acc-overlay${options.className ? ' ' + options.className : ''}`;

  const activeItems = ids.map(getAccessoryById).filter(Boolean);
  // 아래 레이어부터(등/어깨 → 가슴 → 목 → 얼굴 → 머리 위) 차곡차곡
  const sorted = activeItems
    .slice()
    .sort((a, b) => (accessoryLayoutFor(a.slot, 'happy', a).z || 3) - (accessoryLayoutFor(b.slot, 'happy', b).z || 3));

  for (const acc of sorted) {
    const item = document.createElement('div');
    item.className = 'azit-acc-item';
    item.dataset.accId = acc.id;
    item.dataset.slot = acc.slot;
    item.dataset.part = hasAccessorySvg(acc.id) ? 'svg' : 'emoji';
    item.style.zIndex = String(accessoryLayoutFor(acc.slot, 'happy', acc).z || 3);
    const svg = accessorySvgMarkup(acc.id);
    if (svg) {
      item.innerHTML = svg;
    } else {
      item.style.fontSize = '22px';
      item.textContent = acc.icon;
    }
    overlay.appendChild(item);
  }

  if (activeItems.length > 0 && options.includeBadge !== false) {
    const badge = document.createElement('div');
    badge.className = 'azit-acc-badge';
    badge.textContent = activeItems.map((a) => `${a.icon} ${a.name}`).join(' · ');
    overlay.appendChild(badge);
  }

  if (getComputedStyle(stageElement).position === 'static') {
    stageElement.style.position = 'relative';
  }
  stageElement.appendChild(overlay);
  return overlay;
}

/**
 * 오버레이의 각 파츠를 고양이 스프라이트 박스에 맞춰 배치한다.
 * @param {HTMLElement} layer .azit-acc-overlay
 * @param {{ box:{left:number,top:number,w:number,h:number}, cut?:string }} opts
 *   box 는 layer 기준 좌표(px) — 고양이 스프라이트가 실제로 그려진 박스
 */
export function layoutAccessoryLayer(layer, { box, cut = 'happy' } = {}) {
  if (!layer || !box) return;
  const items = layer.querySelectorAll('.azit-acc-item');
  if (!items.length) return;
  const s = Math.max(1, Math.min(box.w, box.h));
  items.forEach((node) => {
    const acc = getAccessoryById(node.dataset.accId);
    if (!acc) return;
    const layout = accessoryLayoutFor(acc.slot, cut, acc);
    const cx = box.left + layout.xFrac * box.w;
    const cy = box.top + layout.yFrac * box.h;
    const width = Math.max(8, layout.wFrac * s);
    node.style.left = `${cx.toFixed(2)}px`;
    node.style.top = `${cy.toFixed(2)}px`;
    node.style.width = `${width.toFixed(2)}px`;
    node.style.height = 'auto';
    node.style.zIndex = String(layout.z || 3);
    node.dataset.anchorX = `${layout.xFrac}`;
    node.dataset.anchorY = `${layout.yFrac}`;
    node.dataset.cut = cut;
    // SVG 가 있으면 높이는 viewBox 비율로 자동 — QA 가 읽을 수 있게 aspect 도 기록
    node.dataset.aspect = String(accessoryAspect(acc.id).toFixed(3));
  });
}

/**
 * 컨테이너 자체가 고양이 스프라이트 박스인 미리보기용 오버레이 배치.
 * @param {HTMLElement} layer
 * @param {{ cut?:string, container?:HTMLElement }} opts
 */
export function layoutAccessoryLayerSelf(layer, { cut = 'happy', container = null } = {}) {
  const host = container || layer?.parentElement;
  if (!layer || !host) return;
  const r = host.getBoundingClientRect();
  layoutAccessoryLayer(layer, { box: { left: 0, top: 0, w: r.width, h: r.height }, cut });
}

/**
 * v4.1.1 — 임의의 고양이 아바타 호스트(내부에 <img> 1장)에 착용 액세서리 SVG 파츠를 올린다.
 *   · 영역 확장 텃세 대결 카드 · 길냥이 타이틀전 라이벌/결과 카드처럼 시트마다 새로 그려지는
 *     아바타에서도 아지트·실행창과 **같은 배치 함수**(layoutAccessoryLayer)를 쓰기 위한 공용 헬퍼.
 *   · 호스트는 position:relative, 크기는 안의 <img> 박스와 같아야 한다(display:inline-block).
 */
export function decorateAvatarHost(hostEl, equippedIds = [], cut = 'happy', options = {}) {
  if (!hostEl) return null;
  const ids = normalizeIds(equippedIds);
  if (!ids.length) return null;
  injectStyleOnce();
  if (getComputedStyle(hostEl).position === 'static') hostEl.style.position = 'relative';
  const layer = renderAccessoryOverlay(hostEl, ids, { includeBadge: false, className: options.className || 'acc-host-overlay' });
  if (!layer) return null;
  const relayout = () => {
    const hr = hostEl.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    const img = hostEl.querySelector('img');
    const ir = img ? img.getBoundingClientRect() : hr;
    layoutAccessoryLayer(layer, {
      box: { left: ir.left - hr.left, top: ir.top - hr.top, w: ir.width || hr.width, h: ir.height || hr.height },
      cut: options.cut || hostEl.dataset.cut || cut,
    });
    hostEl.dataset.accApplied = String(layer.querySelectorAll('.azit-acc-item').length);
  };
  const img = hostEl.querySelector('img');
  if (img && !img.complete) img.addEventListener('load', relayout, { once: true });
  relayout();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(relayout);
  if (typeof setTimeout === 'function') setTimeout(relayout, 60);
  return { layer, relayout };
}

/**
 * 액세서리 선택·구매·착용 시트 모달 — 상단에 착용 미리보기(고양이 + SVG 파츠) 포함
 */
export function openAccessorySheet(options = {}) {
  const {
    container = document.body,
    gameState = {},
    ownedIds = ['acc_bell_ribbon'],
    equippedIds = [],
    stageElement = null,
    onBuy = null,
    onEquipChange = null,
    onClose = null,
    getPrice = null,
    previewSpriteUrl = null,
    previewCut = 'happy',
    previewName = null,
    previewStageLabel = null,
    previewScale = 1,
  } = options;
  // v2.4 P0-3 — 표시가와 차감액 모두 같은 가격 함수(상점 단일 가격 소스)에서 나온다
  const priceOf = (acc) => (typeof getPrice === 'function' ? Number(getPrice(acc)) : Number(acc.price) || 0);

  injectStyleOnce();

  const ownedSet = new Set(ownedIds);
  const equippedList = normalizeIds(equippedIds);
  const slotLabel = ACCESSORY_SLOT_LABEL_V41;
  const statLabel = { bond: '유대감', charm: '매력', stamina: '체력', curiosity: '호기심', wild: '야생미', obedience: '순응' };

  const backdrop = document.createElement('div');
  backdrop.className = 'acc-backdrop';
  const sheet = document.createElement('div');
  sheet.className = 'acc-sheet';

  const head = document.createElement('div');
  head.className = 'acc-head';
  const titleEl = document.createElement('h2');
  titleEl.className = 'acc-title';
  titleEl.textContent = '🎀 고양이 꾸미기';
  const coinsEl = document.createElement('span');
  coinsEl.className = 'acc-coins';
  const closeBtn = document.createElement('button');
  closeBtn.className = 'acc-close';
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  head.append(titleEl, coinsEl, closeBtn);

  // 상단 미리보기 — 내 고양이 수채화 스프라이트 위에 착용 액세서리 SVG 파츠가 정확한 부위에 올라간다
  const preview = document.createElement('div');
  preview.className = 'acc-preview';
  preview.dataset.accPreview = '1';
  const previewStage = document.createElement('div');
  previewStage.className = 'acc-preview-stage';
  const catBox = document.createElement('div');
  catBox.className = 'acc-preview-catbox';
  catBox.dataset.cut = previewCut;
  const catImg = document.createElement('img');
  catImg.className = 'acc-preview-cat';
  catImg.alt = previewName || '내 고양이';
  catImg.src = previewSpriteUrl || assetUrl(`assets/sprites/calico_${previewCut}.webp`);
  catImg.draggable = false;
  if (previewScale && previewScale < 0.999) catBox.style.height = `${Math.round(174 * previewScale)}px`;
  catBox.appendChild(catImg);
  previewStage.appendChild(catBox);
  const previewMeta = document.createElement('div');
  previewMeta.className = 'acc-preview-meta';
  previewMeta.appendChild(document.createElement('span')).className = 'acc-preview-name';
  previewMeta.firstChild.textContent = previewName || '내 고양이';
  const stageLab = document.createElement('span');
  stageLab.className = 'acc-preview-stage-lab';
  stageLab.textContent = previewStageLabel || '아지트 미리보기';
  previewMeta.appendChild(stageLab);
  const wornInfo = document.createElement('span');
  wornInfo.className = 'acc-preview-worn';
  wornInfo.dataset.accWorn = '1';
  previewMeta.appendChild(wornInfo);
  preview.append(previewStage, previewMeta);

  const grid = document.createElement('div');
  grid.className = 'acc-grid';

  sheet.append(head, preview, grid);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  /** 미리보기 + 무대 오버레이 갱신 */
  function syncOverlays() {
    const layer = renderAccessoryOverlay(catBox, equippedList, { className: 'acc-preview-overlay', includeBadge: false });
    if (layer) layoutAccessoryLayerSelf(layer, { cut: previewCut, container: catBox });
    const names = equippedList.map(getAccessoryById).filter(Boolean);
    wornInfo.textContent = names.length ? `착용 중: ${names.map((a) => a.name).join(' · ')}` : '아직 착용한 액세서리가 없어요';
    if (stageElement) {
      renderAccessoryOverlay(stageElement, equippedList);
      if (typeof options.onOverlayRender === 'function') options.onOverlayRender(stageElement, equippedList);
    }
  }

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
    syncOverlays();
    if (typeof onEquipChange === 'function') onEquipChange([...equippedList], acc);
  }

  function render() {
    const coins = gameState.coins ?? 0;
    coinsEl.textContent = `🪙 ${coins} 엽전`;
    grid.innerHTML = '';

    for (const acc of ACCESSORIES_DATA) {
      const unlocked = ownedSet.has(acc.id) || isAccessoryUnlocked(acc, gameState);
      const owned = ownedSet.has(acc.id);
      const equipped = equippedList.includes(acc.id);

      const card = document.createElement('div');
      card.className = `acc-card${equipped ? ' is-equipped' : ''}${!unlocked ? ' is-locked' : ''}`;
      card.dataset.accCard = acc.id;
      card.dataset.slot = acc.slot;

      const bonusText = Object.entries(acc.statBonus || {})
        .map(([k, v]) => `${statLabel[k] || k} +${v}`)
        .join(', ');

      const svg = accessorySvgMarkup(acc.id);
      card.innerHTML = `
        <div class="acc-top">
          <div class="acc-icon" data-acc-part="${svg ? 'svg' : 'emoji'}">${svg || acc.icon}</div>
          <div>
            <div class="acc-name">${acc.name}</div>
            <div class="acc-slot">${slotLabel[acc.slot] || acc.slot} 장식</div>
          </div>
        </div>
        <p class="acc-desc">${unlocked ? acc.description : `해금 조건: ${acc.unlockCondition.label}`}</p>
        <div class="acc-bonus">${bonusText}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'acc-btn';

      if (!unlocked) {
        btn.disabled = true;
        btn.textContent = '🔒 잠김';
      } else if (!owned) {
        btn.classList.add('is-buy');
        const price = priceOf(acc);
        btn.dataset.accId = acc.id;
        btn.dataset.price = String(price);
        btn.disabled = coins < price;
        btn.textContent = coins >= price ? `구매 (${price}🪙)` : `엽전 부족 (${price}🪙)`;
        btn.addEventListener('click', () => {
          if ((gameState.coins ?? 0) < price) return;
          gameState.coins -= price;
          ownedSet.add(acc.id);
          if (typeof onBuy === 'function') onBuy(acc, price);
          toggleEquip(acc);
          render();
        });
      } else if (equipped) {
        btn.classList.add('is-unequip');
        btn.textContent = '착용 중 (해제)';
        btn.addEventListener('click', () => {
          toggleEquip(acc);
          render();
        });
      } else {
        btn.textContent = '착용하기';
        btn.addEventListener('click', () => {
          toggleEquip(acc);
          render();
        });
      }

      card.appendChild(btn);
      grid.appendChild(card);
    }
    syncOverlays();
  }

  function close() {
    backdrop.remove();
    if (typeof onClose === 'function') onClose([...equippedList]);
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  render();
  return close;
}

export default { renderAccessoryOverlay, layoutAccessoryLayer, layoutAccessoryLayerSelf, decorateAvatarHost, accessorySvgMarkup, openAccessorySheet };
