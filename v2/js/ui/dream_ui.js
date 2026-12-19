// dream_ui.js — 꿈 이벤트 전용 몽환 모달 UI (알밤2호(@albam2ho9)님 비서 모듈 원문)
// 8차 — dream_01~dream_10 전용 수채화 일러스트(assets/art/dream/)를 모달에 표시.
import { dreamArt } from '../data/art_map.js';
import { assetUrl } from './dom.js';
/**
 * 〈길냥이 메이커 2.0〉 꿈 이벤트 전용 몽환 모달 UI (dream_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - DREAM_EVENTS 항목을 밤하늘·수채화 구름 감성 모달로 표시
 */
function injectDreamStyleOnce() {
  const STYLE_ID = "cat-dream-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .drm-backdrop{position:fixed;inset:0;background:radial-gradient(circle at 25% 20%,rgba(62,74,132,.86),rgba(14,19,44,.92));backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9995;animation:drmFadeIn .35s ease}
    @keyframes drmFadeIn{from{opacity:0}to{opacity:1}}
    @keyframes drmTwinkle{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.95;transform:scale(1.15)}}
    .drm-card{position:relative;width:100%;max-width:420px;border-radius:24px;padding:24px 22px 20px;color:#f5f0ff;background:linear-gradient(165deg,#212954 0%,#2d3669 52%,#3a3562 100%);border:1.5px solid rgba(215,204,255,.32);box-shadow:0 20px 52px rgba(6,8,24,.65),inset 0 0 42px rgba(178,196,255,.14);font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    .drm-cloud{position:absolute;border-radius:50%;filter:blur(24px);pointer-events:none;opacity:.34}
    .drm-cloud.c1{width:180px;height:110px;background:#9ab3ff;top:-34px;left:-28px}
    .drm-cloud.c2{width:200px;height:120px;background:#e4b4f0;bottom:-42px;right:-36px}
    .drm-star{position:absolute;color:#fff6cc;font-size:11px;pointer-events:none;animation:drmTwinkle 3.2s infinite ease-in-out}
    .drm-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#e6dcff;margin-bottom:10px}
    .drm-title{margin:0 0 12px;font-size:19px;font-weight:800;letter-spacing:-.02em;color:#fff9e6;position:relative;z-index:1}
    .drm-body{margin:0 0 18px;font-size:14px;line-height:1.72;color:#e7e4fa;background:rgba(15,18,40,.28);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:14px 15px;position:relative;z-index:1}
    .drm-choices{display:flex;flex-direction:column;gap:9px;position:relative;z-index:1}
    .drm-choice-btn{width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid rgba(222,212,255,.28);background:rgba(255,255,255,.1);color:#fff;font-size:13.5px;font-weight:700;line-height:1.45;cursor:pointer;transition:transform .14s ease,background .18s ease}
    .drm-choice-btn:hover{background:rgba(255,255,255,.2);transform:translateY(-1px)}
    .drm-result{position:relative;z-index:1;animation:drmFadeIn .28s ease}
    .drm-result-text{margin:0 0 12px;font-size:13.8px;line-height:1.65;color:#fff6e5}
    .drm-effects{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}
    .drm-pill{padding:5px 10px;border-radius:999px;font-size:12px;font-weight:800;background:rgba(255,227,158,.18);border:1px solid rgba(255,227,158,.45);color:#ffe8a3}
    .drm-wake-btn{width:100%;padding:11px 14px;border:none;border-radius:14px;font-size:14px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#ffd685,#f6a96c);color:#3a2414;box-shadow:0 6px 18px rgba(246,169,108,.32)}
    .drm-skip-btn{width:100%;margin-top:8px;padding:9px 14px;border:1px solid rgba(222,212,255,.28);border-radius:12px;background:rgba(255,255,255,.08);color:#d9d4f5;font-size:12.5px;font-weight:700;cursor:pointer}
    .drm-art{position:relative;z-index:1;margin:0 0 12px;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.22);box-shadow:0 8px 22px rgba(6,8,24,.38);max-height:190px;background:rgba(15,18,40,.3)}
    .drm-art img{display:block;width:100%;height:170px;object-fit:cover;object-position:center 45%}
  `;
  document.head.appendChild(style);
}

const STAT_LABELS = {
  obedience: "순종도",
  wild: "야생성",
  curiosity: "호기심",
  bond: "유대감",
  stamina: "체력"
};

export function openDreamModal(options = {}) {
  const {
    container = document.body,
    dreamEvent,
    onChoose = null,
    onClose = null,
    getEffects = null,
    artSuffix = null
  } = options;

  if (!dreamEvent) return () => {};
  injectDreamStyleOnce();

  const backdrop = document.createElement("div");
  backdrop.className = "drm-backdrop";

  const card = document.createElement("div");
  card.className = "drm-card";
  const art = dreamArt(dreamEvent.id, artSuffix);
  card.innerHTML = `
    <div class="drm-cloud c1"></div>
    <div class="drm-cloud c2"></div>
    <span class="drm-star" style="top:16px;right:26px;">✦</span>
    <span class="drm-star" style="top:54px;right:64px;animation-delay:1.1s;">✧</span>
    <span class="drm-star" style="bottom:68px;left:22px;animation-delay:2.1s;">✦</span>
    <div class="drm-badge">🌙 고양이의 꿈</div>
    ${art ? `<div class="drm-art" data-art="${art}"><img src="${assetUrl(art)}" alt="${dreamEvent.title}"></div>` : ''}
    <h2 class="drm-title">${dreamEvent.title}</h2>
    <p class="drm-body">${dreamEvent.body}</p>
  `;

  const choicesWrap = document.createElement("div");
  choicesWrap.className = "drm-choices";

  function close(selectedChoice = null) {
    backdrop.remove();
    if (typeof onClose === "function") onClose(selectedChoice, dreamEvent);
  }

  // v2.4 P0-4 — 선택지는 2개 이하
  (dreamEvent.choices || []).slice(0, 2).forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drm-choice-btn";
    btn.textContent = `✨ ${choice.label}`;

    btn.addEventListener("click", () => {
      if (typeof onChoose === "function") onChoose(choice, dreamEvent);

      choicesWrap.remove();
      const resultBox = document.createElement("div");
      resultBox.className = "drm-result";

      const resText = document.createElement("p");
      resText.className = "drm-result-text";
      resText.textContent = choice.resultText;

      const effectsRow = document.createElement("div");
      effectsRow.className = "drm-effects";
      // getEffects(choice, dreamEvent) 가 있으면 실제 적용되는 보너스(눅인 값)를 알약에 보여 준다
      const shownEffects = (typeof getEffects === "function" ? getEffects(choice, dreamEvent) : null) || choice.effects || {};
      Object.entries(shownEffects).forEach(([k, v]) => {
        if (!v) return;
        const pill = document.createElement("span");
        pill.className = "drm-pill";
        const sign = v > 0 ? `+${v}` : `${v}`;
        pill.textContent = `☀️ 아침 보너스 · ${STAT_LABELS[k] || k} ${sign}`;
        effectsRow.appendChild(pill);
      });

      const wakeBtn = document.createElement("button");
      wakeBtn.type = "button";
      wakeBtn.className = "drm-wake-btn";
      wakeBtn.textContent = "기분 좋게 아침 맞이하기";
      wakeBtn.addEventListener("click", () => close(choice));

      resultBox.append(resText, effectsRow, wakeBtn);
      card.appendChild(resultBox);
    });

    choicesWrap.appendChild(btn);
  });

  // v2.4 P0-4 — 모든 사건은 건너뛸 수 있다: 보상 없이 꿈을 닫는다
  const skipBtn = document.createElement("button");
  skipBtn.type = "button";
  skipBtn.className = "drm-skip-btn";
  skipBtn.textContent = "건너뛰기 ⏭";
  skipBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    close("skip");
  });
  card.appendChild(choicesWrap);
  card.appendChild(skipBtn);
  backdrop.appendChild(card);
  container.appendChild(backdrop);

  return () => close(null);
}
