// accessory_ui.js — v4.2.2 액세서리 구매·착용 시트 + 수채화 파츠 정밀 오버레이 + 구매 전 "입어보기" 미리보기
//   · v4.1 인라인 SVG 스티커를 v4.2.2 에서 **수채화 투명 WebP 파츠**(assets/art/accessories/*.webp)로 교체.
//   · 배치 좌표는 accessory_art_v422.js 한 곳에서만 나온다 (아지트 무대 · 시트 미리보기 · 프메 실행창 ·
//     타이틀전/영역 다툼 아바타 모두 같은 layoutAccessoryLayer 를 쓴다).
//   · 등/어깨(back) 슬롯은 망토가 고양이 앞몸을 가리지 않도록, 오버레이 안에 고양이 스프라이트를 한 겹
//     (z=1.5) 다시 얹어 망토가 고양이 **뒤**에 걸쳐진 것처럼 보이게 한다.
//   · 모든 카드(미보유·잠김 포함)에서 [👀 입어보기] → 상단 내 고양이 미리보기에 실제로 입혀 보고
//     [원래대로] / [바로 구매] 로 이어진다. 실제 equipped 상태는 구매·착용 버튼을 누르기 전에는 바뀌지 않는다.
import { decorateSheet } from './sheet_kit.js';
import { assetUrl } from './dom.js';
import { ACCESSORIES_DATA, getAccessoryById, isAccessoryUnlocked } from '../data/accessories_data.js';
import {
  accessoryArtPath,
  accessoryArtAspect,
  accessoryArtDef,
  accessoryLayoutFor,
  hasAccessoryArt,
  LONG_NECK_IDS_V422,
  ACCESSORY_SLOT_LABEL_V422,
} from '../data/accessory_art_v422.js';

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
    .acc-preview{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:center;padding:10px 14px 12px;background:radial-gradient(circle at 50% 40%,#fff8ea 0%,#f5e4c8 75%,#ecd7b6 100%);border-bottom:1px solid #dcc7a4;min-height:186px;flex-shrink:0;gap:8px}
    .acc-preview-row{display:flex;align-items:flex-end;justify-content:center;gap:12px;flex:1}
    .acc-preview-stage{position:relative;display:flex;align-items:flex-end;justify-content:center;flex:1;min-width:0}
    .acc-preview-catbox{position:relative;height:174px;width:auto;display:inline-block}
    .acc-preview-catbox img{height:100%;width:auto;display:block;filter:drop-shadow(0 6px 8px rgba(60,40,20,.22));pointer-events:none}
    .acc-preview-catbox .acc-preview-overlay{z-index:3}
    .acc-preview-overlay{z-index:3}
    .acc-preview-overlay .azit-acc-backmask{z-index:2}
    .acc-preview-meta{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:5px;align-self:center;max-width:128px;text-align:right}
    .acc-preview-name{font-size:12.5px;font-weight:900;color:#4a3525}
    .acc-preview-stage-lab{font-size:10.5px;font-weight:800;color:#8a6b49;background:#f7ecd8;border:1px solid #dec9a6;border-radius:999px;padding:2px 8px}
    .acc-preview-worn{font-size:10.5px;font-weight:700;color:#2e6d48;line-height:1.4}
    .acc-tryon-bar{display:flex;align-items:center;justify-content:center;gap:5px 6px;flex-wrap:wrap;background:rgba(255,250,240,.96);border:1.5px solid #e2aa4e;border-radius:12px;padding:5px 8px;box-shadow:0 3px 10px rgba(90,60,20,.16)}
    .acc-tryon-bar[hidden]{display:none}
    .acc-tryon-badge{font-size:11px;font-weight:900;color:#a35a10;letter-spacing:-.01em;flex:1 1 100%;text-align:center;line-height:1.3}
    .acc-tryon-badge.is-locked{color:#7a5a3c}
    .acc-tryon-btn{border:none;border-radius:9px;padding:5px 10px;font-size:11.5px;font-weight:800;cursor:pointer;background:#8b735b;color:#fff}
    .acc-tryon-btn.is-buy{background:#3d8b74}
    .acc-tryon-btn:disabled{background:#bfb1a0;cursor:default}
    .acc-tryon-btn.is-reset{background:#e9dcc4;color:#5b4632;border:1px solid #cdb794}
    .acc-grid{padding:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:10px;overflow-y:auto}
    .acc-card{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border-radius:14px;border:1.5px solid #dfd0b4;background:#fffdf8;cursor:pointer;transition:border-color .12s, box-shadow .12s}
    .acc-card.is-preview{border-color:#d99a2b;box-shadow:0 0 0 2px rgba(217,154,43,.28);background:#fff8e8}
    .acc-card.is-equipped{border-color:#d9822b;background:#fff4e2;box-shadow:0 0 0 2px rgba(217,130,43,.16)}
    .acc-card.is-locked{opacity:.72;background:#f3ecdf}
    .acc-top{display:flex;align-items:center;gap:8px}
    .acc-icon{width:42px;height:42px;border-radius:12px;background:#f7ebd6;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;overflow:hidden;padding:3px;box-sizing:border-box}
    .acc-icon img{width:100%;height:100%;object-fit:contain;display:block}
    .acc-name{font-size:14px;font-weight:800}
    .acc-slot{font-size:11px;color:#8a6f52}
    .acc-desc{font-size:12px;line-height:1.45;color:#5e4b39;margin:0}
    .acc-bonus{font-size:11.5px;font-weight:700;color:#2e7d32}
    .acc-actions{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
    .acc-actions .acc-btn{flex:1 1 auto;min-width:0}
    .acc-btn{border:none;border-radius:10px;padding:7px 5px;font-size:11px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff;white-space:nowrap}
    .acc-btn.is-unequip{background:#8b735b}
    .acc-btn.is-buy{background:#3d8b74}
    .acc-btn:disabled{background:#bfb1a0;cursor:default}
    .acc-btn.is-tryon{background:#f3e2c2;color:#7a541f;border:1.2px solid #d9b271;padding:6px 5px}
    .acc-btn.is-tryon.is-on{background:#d99a2b;color:#fff;border-color:#c4871e}
    .azit-acc-overlay{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
    .azit-acc-item{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;pointer-events:none;will-change:left,top,width,transform}
    .azit-acc-item img{width:100%;height:auto;display:block;pointer-events:none;filter:drop-shadow(0 1px 1.2px rgba(60,40,20,.22))}
    .azit-acc-item[data-slot="back"] img{filter:drop-shadow(0 2px 2.4px rgba(60,40,20,.2))}
    .azit-acc-item[data-slot="face"] img{filter:drop-shadow(0 1px 1.4px rgba(60,40,20,.28))}
    .azit-acc-backmask{position:absolute;display:block;pointer-events:none;object-fit:contain;user-select:none}
    .azit-acc-badge{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;max-width:calc(100% - 20px);background:rgba(255,250,240,.88);border:1px solid #d5bf99;border-radius:14px;padding:3px 8px;font-size:12px;font-weight:700;line-height:1.35;color:#4a3728;pointer-events:none;white-space:normal;word-break:keep-all;text-align:right}
  `;
  document.head.appendChild(style);
}

/** 액세서리 수채화 파츠의 절대 URL (없으면 null) */
export function accessoryImageUrl(id) {
  const p = accessoryArtPath(id);
  if (!p) return null;
  return assetUrl(p);
}

/** 카드 아이콘용 <img> 마크업 — 수채화 파츠가 없으면 이모지 */
export function accessoryIconMarkup(acc) {
  const src = accessoryImageUrl(acc.id);
  if (src) {
    return `<img src="${src}" alt="${acc.name}" draggable="false" data-acc-icon-img="${acc.id}">`;
  }
  return acc.icon || '🎁';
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
 * @param {{ includeBadge?: boolean, className?: string, spriteUrl?: string, altMask?: boolean }} options
 *   · spriteUrl : 등/어깨(back) 망토 뒤에 고양이를 한 겹 다시 얹을 스프라이트 URL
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

  // v4.2.3 — 노을빛 어깨 망토는 고양이 뒤에 가리지 않고 양어깨 위에 걸친 앞 레이어로 그린다.
  //   (뒤 마스킹을 하면 망토가 몸 뒤로 숨어 끄트머리만 보이던 문제 → 스프라이트 재마스킹 제거)
  const useBackMask = !!(options.maskBehind && options.spriteUrl);
  if (useBackMask) {
    const mask = document.createElement('img');
    mask.className = 'azit-acc-backmask';
    mask.src = options.spriteUrl;
    mask.alt = '';
    mask.draggable = false;
    mask.dataset.accBackMask = '1';
    mask.style.zIndex = '2';
    overlay.appendChild(mask);
  }

  for (const acc of sorted) {
    const item = document.createElement('div');
    item.className = 'azit-acc-item';
    item.dataset.accId = acc.id;
    item.dataset.slot = acc.slot;
    const src = accessoryImageUrl(acc.id);
    if (src) {
      item.dataset.part = 'img';
      const img = document.createElement('img');
      img.className = 'azit-acc-img';
      img.src = src;
      img.alt = acc.name;
      img.draggable = false;
      img.dataset.accImg = acc.id;
      item.appendChild(img);
    } else {
      item.dataset.part = 'emoji';
      item.style.fontSize = '22px';
      item.textContent = acc.icon;
    }
    item.style.zIndex = String(accessoryLayoutFor(acc.slot, 'happy', acc).z || 3);
    overlay.appendChild(item);
  }

  if (activeItems.length > 0 && options.includeBadge !== false && !options.className) {
    const badge = document.createElement('div');
    badge.className = 'azit-acc-badge';
    badge.dataset.accBadge = '1';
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
 * @param {{ box:{left:number,top:number,w:number,h:number,breed?:string}, cut?:string, breed?:string }} opts
 *   box 는 layer 기준 좌표(px) — 고양이 스프라이트가 실제로 그려진 박스
 */
export function layoutAccessoryLayer(layer, { box, cut = 'happy', breed = null } = {}) {
  if (!layer || !box) return;
  const items = layer.querySelectorAll('.azit-acc-item');
  if (!items.length) return;
  const breedId = breed || box.breed || null;
  const bw0 = Math.max(1, box.w);
  const bh0 = Math.max(1, box.h);
  // v4.2.3 — 파츠 크기 단위 = 스프라이트 박스의 긴 변(max(w,h)). 모든 스프라이트가 긴 변 460px 기준으로
  //   그려져 있어 품종·포즈가 달라도 같은 bw 면 같은 실제 크기로 붙는다.
  const unit0 = Math.max(bw0, bh0);
  const wornIds = Array.from(items).map((n) => n.dataset.accId);
  const hasLongScarf = wornIds.some((id) => LONG_NECK_IDS_V422.includes(id));
  items.forEach((node) => {
    const acc = getAccessoryById(node.dataset.accId);
    if (!acc) return;
    const layout = accessoryLayoutFor(acc.slot, cut, acc, { breed: breedId, hasLongScarf, box: { w: bw0, h: bh0 } });
    const cx = box.left + layout.xFrac * bw0;
    const cy = box.top + layout.yFrac * bh0;
    const width = Math.max(8, layout.bw * unit0);
    node.style.left = `${cx.toFixed(2)}px`;
    node.style.top = `${cy.toFixed(2)}px`;
    node.style.width = `${width.toFixed(2)}px`;
    node.style.height = 'auto';
    node.style.zIndex = String(layout.z || 3);
    node.style.transform = `translate(-50%,-50%) rotate(${Number(layout.rot || 0).toFixed(1)}deg)${layout.flip ? ' scaleX(-1)' : ''}`;
    node.dataset.anchorX = `${layout.xFrac.toFixed(4)}`;
    node.dataset.anchorY = `${layout.yFrac.toFixed(4)}`;
    node.dataset.bw = `${layout.bw.toFixed(4)}`;
    node.dataset.rot = `${layout.rot || 0}`;
    node.dataset.cut = cut;
    node.dataset.breed = breedId || '';
    node.dataset.aspect = String(accessoryArtAspect(acc.id).toFixed(3));
  });
  const mask = layer.querySelector('.azit-acc-backmask');
  if (mask) {
    mask.style.left = `${box.left.toFixed(2)}px`;
    mask.style.top = `${box.top.toFixed(2)}px`;
    mask.style.width = `${bw0.toFixed(2)}px`;
    mask.style.height = `${bh0.toFixed(2)}px`;
  }
}

/**
 * 컨테이너 자체가 고양이 스프라이트 박스인 미리보기용 오버레이 배치.
 * @param {HTMLElement} layer
 * @param {{ cut?:string, container?:HTMLElement, breed?:string }} opts
 */
export function layoutAccessoryLayerSelf(layer, { cut = 'happy', container = null, breed = null } = {}) {
  const host = container || layer?.parentElement;
  if (!layer || !host) return;
  const r = host.getBoundingClientRect();
  layoutAccessoryLayer(layer, { box: { left: 0, top: 0, w: r.width, h: r.height, breed }, cut });
}

/**
 * v4.1.1 — 임의의 고양이 아바타 호스트(내부에 <img> 1장)에 착용 액세서리 파츠를 올린다.
 *   · 영역 확장 텃세 대결 카드 · 길냥이 타이틀전 라이벌/결과 카드처럼 시트마다 새로 그려지는
 *     아바타에서도 아지트·실행창과 **같은 배치 함수**(layoutAccessoryLayer)를 쓰기 위한 공용 헬퍼.
 */
export function decorateAvatarHost(hostEl, equippedIds = [], cut = 'happy', options = {}) {
  if (!hostEl) return null;
  const ids = normalizeIds(equippedIds);
  if (!ids.length) return null;
  injectStyleOnce();
  if (getComputedStyle(hostEl).position === 'static') hostEl.style.position = 'relative';
  const img0 = hostEl.querySelector('img');
  const layer = renderAccessoryOverlay(hostEl, ids, {
    includeBadge: false,
    className: options.className || 'acc-host-overlay',
    spriteUrl: img0 ? img0.currentSrc || img0.src : null,
  });
  if (!layer) return null;
  const relayout = () => {
    const hr = hostEl.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    const img = hostEl.querySelector('img');
    const ir = img ? img.getBoundingClientRect() : hr;
    layoutAccessoryLayer(layer, {
      box: { left: ir.left - hr.left, top: ir.top - hr.top, w: ir.width || hr.width, h: ir.height || hr.height, breed: options.breed || hostEl.dataset.breed || null },
      cut: options.cut || hostEl.dataset.cut || cut,
      breed: options.breed || hostEl.dataset.breed || null,
    });
    hostEl.dataset.accApplied = String(layer.querySelectorAll('.azit-acc-item').length);
  };
  if (img0 && !img0.complete) img0.addEventListener('load', relayout, { once: true });
  relayout();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(relayout);
  if (typeof setTimeout === 'function') setTimeout(relayout, 60);
  return { layer, relayout };
}

/**
 * 액세서리 선택·구매·착용 + 구매 전 "입어보기" 미리보기 시트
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
    previewBreed = null,
    initialPreviewId = null,
  } = options;
  // v2.4 P0-3 — 표시가와 차감액 모두 같은 가격 함수(상점 단일 가격 소스)에서 나온다
  const priceOf = (acc) => (typeof getPrice === 'function' ? Number(getPrice(acc)) : Number(acc.price) || 0);

  injectStyleOnce();

  const ownedSet = new Set(ownedIds);
  const equippedList = normalizeIds(equippedIds);
  let previewId = initialPreviewId && getAccessoryById(initialPreviewId) ? initialPreviewId : null;
  const slotLabel = ACCESSORY_SLOT_LABEL_V422;
  const statLabel = { bond: '유대감', charm: '매력', stamina: '체력', curiosity: '호기심', wild: '야생미', obedience: '순응' };
  const previewSprite = previewSpriteUrl || assetUrl(`assets/sprites/calico_${previewCut}.webp`);

  const backdrop = document.createElement('div');
  backdrop.className = 'acc-backdrop';
  const sheet = document.createElement('div');
  sheet.className = 'acc-sheet';
  sheet.dataset.accSheet = '1';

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

  // 상단 미리보기 — 내 고양이 수채화 스프라이트 위에 액세서리 수채화 파츠가 정확한 부위에 올라간다
  const preview = document.createElement('div');
  preview.className = 'acc-preview';
  preview.dataset.accPreview = '1';
  const previewStage = document.createElement('div');
  previewStage.className = 'acc-preview-stage';
  const catBox = document.createElement('div');
  catBox.className = 'acc-preview-catbox';
  catBox.dataset.cut = previewCut;
  catBox.dataset.breed = previewBreed || '';
  const catImg = document.createElement('img');
  catImg.className = 'acc-preview-cat';
  catImg.alt = previewName || '내 고양이';
  catImg.src = previewSprite;
  catImg.draggable = false;
  if (previewScale && previewScale < 0.999) catBox.style.height = `${Math.round(174 * previewScale)}px`;
  catBox.appendChild(catImg);
  previewStage.appendChild(catBox);
  const previewMeta = document.createElement('div');
  previewMeta.className = 'acc-preview-meta';
  const pName = document.createElement('span');
  pName.className = 'acc-preview-name';
  pName.textContent = previewName || '내 고양이';
  previewMeta.appendChild(pName);
  const stageLab = document.createElement('span');
  stageLab.className = 'acc-preview-stage-lab';
  stageLab.textContent = previewStageLabel || '아지트 미리보기';
  previewMeta.appendChild(stageLab);
  const wornInfo = document.createElement('span');
  wornInfo.className = 'acc-preview-worn';
  wornInfo.dataset.accWorn = '1';
  previewMeta.appendChild(wornInfo);
  const previewRow = document.createElement('div');
  previewRow.className = 'acc-preview-row';
  previewRow.append(previewStage, previewMeta);
  preview.append(previewRow);

  // 입어보기 배지 + [원래대로] / [바로 구매(N🪙)] 바
  const tryonBar = document.createElement('div');
  tryonBar.className = 'acc-tryon-bar';
  tryonBar.dataset.accTryonBar = '1';
  tryonBar.hidden = true;
  preview.appendChild(tryonBar);

  const grid = document.createElement('div');
  grid.className = 'acc-grid';

  sheet.append(head, preview, grid);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  /** 지금 상단 미리보기에 보여줄 id 목록 (입어보기 중이면 같은 슬롯을 미리보기로 교체) */
  function previewList() {
    if (!previewId) return [...equippedList];
    const pAcc = getAccessoryById(previewId);
    if (!pAcc) return [...equippedList];
    const base = equippedList.filter((id) => {
      const o = getAccessoryById(id);
      return o && o.slot !== pAcc.slot;
    });
    return [...base, previewId];
  }

  /** 미리보기 + 무대 오버레이 갱신 */
  function syncOverlays() {
    const shown = previewList();
    const layer = renderAccessoryOverlay(catBox, shown, { className: 'acc-preview-overlay', includeBadge: false, spriteUrl: previewSprite });
    if (layer) layoutAccessoryLayerSelf(layer, { cut: previewCut, container: catBox, breed: previewBreed });
    const names = shown.map(getAccessoryById).filter(Boolean);
    wornInfo.textContent = pickPreviewItem() ? '입어보는 중...' : names.length ? `착용 중: ${names.map((a) => a.name).join(' · ')}` : '아직 착용한 액세서리가 없어요';
    if (stageElement) {
      // 무대에는 실제 저장된 착용 상태만 반영한다 (미리보기가 꽁짜 착용으로 남지 않게)
      const stageMask = typeof options.getStageSpriteUrl === 'function' ? options.getStageSpriteUrl() : previewSprite;
      renderAccessoryOverlay(stageElement, equippedList, { spriteUrl: stageMask });
      if (typeof options.onOverlayRender === 'function') options.onOverlayRender(stageElement, equippedList);
    }
    syncTryonBar();
  }

  function pickPreviewItem() {
    return previewId ? getAccessoryById(previewId) : null;
  }

  function syncTryonBar() {
    const acc = pickPreviewItem();
    if (!acc) {
      tryonBar.hidden = true;
      tryonBar.innerHTML = '';
      return;
    }
    tryonBar.hidden = false;
    tryonBar.innerHTML = '';
    const owned = ownedSet.has(acc.id);
    const unlocked = owned || isAccessoryUnlocked(acc, gameState);
    const price = priceOf(acc);
    const coins = gameState.coins ?? 0;

    const badge = document.createElement('span');
    badge.className = `acc-tryon-badge${!unlocked ? ' is-locked' : ''}`;
    badge.dataset.accTryonBadge = '1';
    if (!unlocked) badge.textContent = `🔒 잠김 — ${acc.unlockCondition?.label || '해금 조건 미달'} (입어보기만)`;
    else if (!owned) badge.textContent = `👀 입어보기 중 — 아직 구매 전 (${acc.name})`;
    else if (equippedList.includes(acc.id)) badge.textContent = `✅ 지금 착용 중 (${acc.name})`;
    else badge.textContent = `👀 입어보기 중 — 보유 중 (${acc.name})`;
    tryonBar.appendChild(badge);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'acc-tryon-btn is-reset';
    resetBtn.dataset.accTryonReset = '1';
    resetBtn.textContent = '원래대로';
    resetBtn.addEventListener('click', () => {
      previewId = null;
      render();
    });
    tryonBar.appendChild(resetBtn);

    if (unlocked && !owned) {
      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'acc-tryon-btn is-buy';
      buyBtn.dataset.accTryonBuy = acc.id;
      buyBtn.dataset.price = String(price);
      buyBtn.disabled = coins < price;
      buyBtn.textContent = coins >= price ? `바로 구매 (${price}🪙)` : `엽전 부족 (${price}🪙)`;
      buyBtn.addEventListener('click', () => {
        if (buyBtn.disabled) return;
        buyNow(acc);
      });
      tryonBar.appendChild(buyBtn);
    } else if (owned && !equippedList.includes(acc.id)) {
      const wearBtn = document.createElement('button');
      wearBtn.type = 'button';
      wearBtn.className = 'acc-tryon-btn is-buy';
      wearBtn.dataset.accTryonWear = acc.id;
      wearBtn.textContent = '바로 착용하기';
      wearBtn.addEventListener('click', () => {
        previewId = null;
        toggleEquip(acc);
        render();
      });
      tryonBar.appendChild(wearBtn);
    }
  }

  function buyNow(acc) {
    const price = priceOf(acc);
    if ((gameState.coins ?? 0) < price) return;
    gameState.coins -= price;
    ownedSet.add(acc.id);
    if (typeof onBuy === 'function') onBuy(acc, price);
    previewId = null;
    toggleEquip(acc);
    render();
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

  function startPreview(acc) {
    previewId = acc.id;
    render();
  }

  function render() {
    const coins = gameState.coins ?? 0;
    coinsEl.textContent = `🪙 ${coins} 엽전`;
    grid.innerHTML = '';

    for (const acc of ACCESSORIES_DATA) {
      const unlocked = ownedSet.has(acc.id) || isAccessoryUnlocked(acc, gameState);
      const owned = ownedSet.has(acc.id);
      const equipped = equippedList.includes(acc.id);
      const isPreviewing = previewId === acc.id;

      const card = document.createElement('div');
      card.className = `acc-card${equipped ? ' is-equipped' : ''}${!unlocked ? ' is-locked' : ''}${isPreviewing ? ' is-preview' : ''}`;
      card.dataset.accCard = acc.id;
      card.dataset.slot = acc.slot;
      card.dataset.owned = owned ? '1' : '0';
      card.dataset.unlocked = unlocked ? '1' : '0';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        startPreview(acc);
      });

      const bonusText = Object.entries(acc.statBonus || {})
        .map(([k, v]) => `${statLabel[k] || k} +${v}`)
        .join(', ');

      const iconHtml = accessoryIconMarkup(acc);
      card.innerHTML = `
        <div class="acc-top">
          <div class="acc-icon" data-acc-part="${hasAccessoryArt(acc.id) ? 'img' : 'emoji'}">${iconHtml}</div>
          <div>
            <div class="acc-name">${acc.name}</div>
            <div class="acc-slot">${slotLabel[acc.slot] || acc.slot} 장식</div>
          </div>
        </div>
        <p class="acc-desc">${unlocked ? acc.description : `해금 조건: ${acc.unlockCondition.label}`}</p>
        <div class="acc-bonus">${bonusText}</div>
      `;

      const actions = document.createElement('div');
      actions.className = 'acc-actions';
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
          buyNow(acc);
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
      actions.appendChild(btn);

      // 모든 카드(미보유·잠김 포함)에서 구매 전 입어보기
      const tryBtn = document.createElement('button');
      tryBtn.type = 'button';
      tryBtn.className = `acc-btn is-tryon${isPreviewing ? ' is-on' : ''}`;
      tryBtn.dataset.accTryon = acc.id;
      tryBtn.textContent = isPreviewing ? '👀 입어보는 중' : '👀 입어보기';
      tryBtn.addEventListener('click', () => {
        startPreview(acc);
      });
      actions.appendChild(tryBtn);

      card.appendChild(actions);
      grid.appendChild(card);
    }
    syncOverlays();
  }

  function close() {
    previewId = null;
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

export default {
  renderAccessoryOverlay,
  layoutAccessoryLayer,
  layoutAccessoryLayerSelf,
  decorateAvatarHost,
  accessoryImageUrl,
  accessoryIconMarkup,
  openAccessorySheet,
};
