// tutorial_overlay.js — 첫 1주차·5주차 3단계 인터랙티브 튜토리얼 오버레이 (알밤2호(@albam2ho9)님 비서 모듈 원문 + v4.10.3 1주차/5주차 분리)
/**
 * 〈길냥이 메이커 2.0〉 인터랙티브 튜토리얼 (tutorial_overlay.js)
 * - v4.10.3 — 1~4주차는 아기 시절(돌봄 3회 → 다음 주 → 5주차 예고)만 안내하고,
 *   동네 탐험·주간 의뢰는 5주차(아기 시절 졸업 직후) 전용 3단계로 분리한다.
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 */

// 1주차(아기 시절) 전용 3단계 — 지금 실제로 할 수 있는 것(돌봄 3회)과 다음 해금 예고만
//   ※ 동네 탐험·주간 의뢰는 5주차에 열리므로 1주차에는 단계로 안내하지 않는다.
export const BABY_WEEK1_STEPS = [
  {
    id: "baby_step_care",
    targetSelector: ".baby-care-row, [data-baby-progress], [data-tutorial='care']",
    badge: "1 / 3 · 아지트 돌봄",
    title: "아래 돌봄 버튼으로 이번 주를 채워요",
    text: "밥·쓰다듬기·재우기 중 하나를 눌러 이번 주 돌봄을 3번 채워 주세요. 작은 교감이 52주의 기적을 만들어요."
  },
  {
    id: "baby_step_week2",
    targetSelector: "[data-baby-progress], .baby-care-progress",
    badge: "2 / 3 · 2주차 눈뜸",
    title: "3번 채우면 다음 주로 넘어가요",
    text: "이번 주 돌봄을 3번 채우면 자동으로 다음 주가 열려요. 2주차에는 드디어 눈을 뜨고 형제들이랑 놀기도 할 수 있어요!"
  },
  {
    id: "baby_step_week5",
    targetSelector: "[data-baby-next], [data-baby-road], .baby-phase-hud-line",
    badge: "3 / 3 · 5주차 예고",
    title: "5주차에 본격 육성이 시작돼요",
    text: "1~4주는 아기 시절이에요. 5주차 졸업과 함께 3칸 스케줄과 동네 활동이 열려요."
  }
];

// 5주차(졸업 직후) 전용 3단계 — 3칸 스케줄 · 돌봄 · 동네/주간 의뢰 오픈 시점
export const WEEK5_STEPS = [
  {
    id: "step_schedule",
    targetSelector: "[data-tutorial='schedule'], .home-schedule-btn",
    badge: "1 / 3 · 이번 주 스케줄",
    title: "3칸 스케줄로 한 주를 채워요",
    text: "📅 이번 주 스케줄에서 3칸을 편성하고 실행하면 성장과 엽전을 얻어요. 직접 플레이하면 S 120%까지 받을 수 있어요!"
  },
  {
    id: "step_care",
    targetSelector: "[data-tutorial='care'], #btn-care",
    badge: "2 / 3 · 아지트 돌봄",
    title: "돌봄과 교감으로 하루를 살펴요",
    text: "아지트에서 먹이를 주거나 쓰다듬으면 기분과 체력이 차오릅니다. 작은 교감이 52주의 기적을 만들어요."
  },
  {
    id: "step_explore",
    targetSelector: "[data-tutorial='explore'], #btn-explore",
    badge: "3 / 3 · 동네 탐험 · 주간 의뢰",
    title: "동네에서 인연과 의뢰를 만나보세요",
    text: "동네로 나가면 골목길·편의점·찻집을 탐험하고 주간 의뢰에 도전할 수 있어요. 자, 이제 첫 번째 한 주를 시작해 볼까요?"
  }
];

// 기본값은 5주차 3단계(스케줄·돌봄·동네/주간 의뢰) — 실제 호출은 tutorial_launcher.js 가 주차에 맞는 steps 를 넘긴다
const DEFAULT_STEPS = WEEK5_STEPS;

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
      // v4.10.3 — 말풍선 실제 높이를 재어 하단 버튼(스케줄·동네로 나가기)을 가리지 않는 쪽에 배치
      const bubbleH = bubble.offsetHeight || 180;
      const left = Math.max(16, Math.min(window.innerWidth - bubbleW - 16, rect.left + rect.width / 2 - bubbleW / 2));
      const fitsBelow = rect.bottom + 14 + bubbleH <= window.innerHeight - 10;
      const fitsAbove = rect.top - 14 - bubbleH >= 10;
      let top;
      if (fitsBelow) top = rect.bottom + 14;
      else if (fitsAbove) top = rect.top - bubbleH - 14;
      else top = Math.max(10, Math.min(window.innerHeight - bubbleH - 10, rect.top + rect.height / 2 - bubbleH / 2));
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
