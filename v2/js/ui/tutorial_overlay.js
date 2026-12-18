// tutorial_overlay.js — 첫 1주차 3단계 인터랙티브 튜토리얼 오버레이 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 첫 1주차 인터랙티브 튜토리얼 (tutorial_overlay.js)
 * - 3단계 말풍선 툴팁: ① 아지트 돌봄 → ② 동네 탐험 → ③ 주간 의뢰
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 */
const DEFAULT_STEPS = [
  {
    id: "step_care",
    targetSelector: "[data-tutorial='care'], #btn-care",
    badge: "1 / 3 · 아지트 돌봄",
    title: "따뜻한 밥과 손길로 하루를 시작해요",
    text: "아지트에서 먹이를 주거나 쓰다듬어 주면 체력과 유대감이 차오릅니다. 작은 교감이 52주의 기적을 만들어요."
  },
  {
    id: "step_explore",
    targetSelector: "[data-tutorial='explore'], #btn-explore",
    badge: "2 / 3 · 동네 탐험",
    title: "동네 지도를 누비며 인연을 만나보세요",
    text: "골목길, 편의점, 한옥 찻집 등 새로운 장소를 탐험하면 특별한 이벤트와 단골 이웃들의 이야기를 발견할 수 있어요."
  },
  {
    id: "step_quest",
    targetSelector: "[data-tutorial='quest'], #btn-quest",
    badge: "3 / 3 · 주간 의뢰",
    title: "이번 주의 목표를 함께 이뤄봐요",
    text: "매주 주어지는 주간 의뢰를 달성하면 코인과 특별 보상을 받을 수 있습니다. 자, 이제 첫 번째 일주일을 시작해 볼까요?"
  }
];

export function startTutorialOverlay(options = {}) {
  const {
    container = document.body,
    steps = DEFAULT_STEPS,
    onStepChange = null,
    onComplete = null,
    onSkip = null
  } = options;

  let index = 0;

  const STYLE_ID = "cat-tutorial-overlay-style";
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .tut-layer{position:fixed;inset:0;z-index:9995;pointer-events:auto;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
      .tut-dim{position:absolute;inset:0;background:rgba(20,16,12,.52)}
      .tut-spot{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(20,16,12,.55),0 0 0 3px #ffd37a;pointer-events:none;transition:all .25s ease}
      .tut-bubble{position:fixed;width:min(330px,calc(100vw - 32px));background:#fffaf0;border:2px solid #e2be84;border-radius:18px;padding:16px 18px;box-shadow:0 14px 32px rgba(0,0,0,.28);color:#3c2d20;transition:top .22s ease,left .22s ease}
      .tut-badge{display:inline-block;background:#f4dfc0;color:#805220;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;margin-bottom:8px}
      .tut-title{margin:0 0 6px;font-size:15.5px;font-weight:800;color:#2b1e14}
      .tut-text{margin:0 0 14px;font-size:13.5px;line-height:1.58;color:#574434}
      .tut-actions{display:flex;justify-content:space-between;align-items:center}
      .tut-skip{border:none;background:transparent;color:#8c745c;font-size:12.5px;font-weight:700;cursor:pointer;padding:4px 2px}
      .tut-next{border:none;background:#e08a34;color:#fff;padding:8px 16px;border-radius:10px;font-size:13px;font-weight:800;cursor:pointer}
    `;
    document.head.appendChild(style);
  }

  const layer = document.createElement("div");
  layer.className = "tut-layer";
  const dim = document.createElement("div");
  dim.className = "tut-dim";
  const spot = document.createElement("div");
  spot.className = "tut-spot";
  const bubble = document.createElement("div");
  bubble.className = "tut-bubble";

  const badgeEl = document.createElement("span");
  badgeEl.className = "tut-badge";
  const titleEl = document.createElement("h3");
  titleEl.className = "tut-title";
  const textEl = document.createElement("p");
  textEl.className = "tut-text";

  const actions = document.createElement("div");
  actions.className = "tut-actions";
  const skipBtn = document.createElement("button");
  skipBtn.className = "tut-skip";
  skipBtn.type = "button";
  skipBtn.textContent = "건너뛰기";
  const nextBtn = document.createElement("button");
  nextBtn.className = "tut-next";
  nextBtn.type = "button";
  actions.append(skipBtn, nextBtn);

  bubble.append(badgeEl, titleEl, textEl, actions);
  layer.append(dim, spot, bubble);
  container.appendChild(layer);

  function positionStep(step) {
    const target = step.targetSelector ? document.querySelector(step.targetSelector) : null;
    if (target) {
      const rect = target.getBoundingClientRect();
      dim.style.display = "none";
      spot.style.display = "block";
      spot.style.left = `${rect.left - 6}px`;
      spot.style.top = `${rect.top - 6}px`;
      spot.style.width = `${rect.width + 12}px`;
      spot.style.height = `${rect.height + 12}px`;

      const bubbleW = Math.min(330, window.innerWidth - 32);
      const left = Math.max(16, Math.min(window.innerWidth - bubbleW - 16, rect.left + rect.width / 2 - bubbleW / 2));
      const preferBelow = rect.bottom + 180 < window.innerHeight;
      const top = preferBelow ? rect.bottom + 14 : Math.max(16, rect.top - 175);
      bubble.style.left = `${left}px`;
      bubble.style.top = `${top}px`;
      bubble.style.transform = "none";
    } else {
      dim.style.display = "block";
      spot.style.display = "none";
      bubble.style.left = "50%";
      bubble.style.top = "50%";
      bubble.style.transform = "translate(-50%, -50%)";
    }
  }

  function render() {
    const step = steps[index];
    badgeEl.textContent = step.badge || `${index + 1} / ${steps.length}`;
    titleEl.textContent = step.title;
    textEl.textContent = step.text;
    nextBtn.textContent = index === steps.length - 1 ? "시작하기 🐾" : "다음 ▶";
    positionStep(step);
    if (typeof onStepChange === "function") onStepChange(index, step);
  }

  function cleanup() {
    window.removeEventListener("resize", onResize);
    layer.remove();
  }

  function onResize() {
    if (steps[index]) positionStep(steps[index]);
  }

  nextBtn.addEventListener("click", () => {
    if (index < steps.length - 1) {
      index += 1;
      render();
    } else {
      cleanup();
      if (typeof onComplete === "function") onComplete();
    }
  });

  skipBtn.addEventListener("click", () => {
    cleanup();
    if (typeof onSkip === "function") onSkip();
  });

  window.addEventListener("resize", onResize);
  render();
  return cleanup;
}
