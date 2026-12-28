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
    // v4.10.3.1 — 셀렉터 우선순위: 보이는 아기 돌봄 버튼 줄(.baby-care-row)을 먼저 잡는다
    //   (DOM 순서상 먼저인 숨겨진 일반 독 .home-care-btn 은 0×0 이라 건너뜀)
    targetSelector: ".baby-care-row, .baby-care-row .baby-care-btn, [data-baby-progress], [data-tutorial='care']",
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
    // v4.10.3.1 — 셀렉터 우선순위: 로드맵 HUD 전체([data-baby-road])를 먼저 잡는다
    targetSelector: "[data-baby-road], .baby-phase-hud-line, [data-baby-next], [data-baby-road-week]",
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

  // v4.10.3.1 — 실제로 렌더된(0×0 이 아닌) 요소만 타깃으로 인정
  function isRendered(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity || "1") > 0.01;
  }

  // 셀렉터 목록은 적힌 순서를 우선순위로 보고, 각 셀렉터 안에서는 첫 번째 '보이는' 요소를 고른다.
  //   v4.10.3.1 — 1주차 1단계가 숨겨진 일반 독 .home-care-btn(0×0)을 잡던 문제 수정
  function pickTarget(selector) {
    if (!selector) return null;
    const terms = String(selector).split(",").map((s) => s.trim()).filter(Boolean);
    let firstMatch = null;
    for (const term of terms) {
      let els = [];
      try { els = document.querySelectorAll(term); } catch (err) { els = []; }
      for (const el of els) {
        if (!firstMatch) firstMatch = el;
        if (isRendered(el)) return el;
      }
    }
    return firstMatch;
  }

  // 하단 도크의 최상단과, 말풍선이 피해야 할 다른 버튼 사각형
  function collectObstacles(target) {
    let dockTop = Infinity;
    for (const dock of document.querySelectorAll(".azit-bottom")) {
      if (!isRendered(dock)) continue;
      const dr = dock.getBoundingClientRect();
      if (dr.top < dockTop) dockTop = dr.top;
    }
    const obstacles = [];
    for (const el of document.querySelectorAll("#screen button, #screen [role='button'], #screen a.btn, #hud button")) {
      if (layer.contains(el) || !isRendered(el)) continue;
      if (target && (el === target || el.contains(target) || target.contains(el))) continue;
      obstacles.push(el.getBoundingClientRect());
    }
    return { dockTop: Number.isFinite(dockTop) ? dockTop : null, obstacles };
  }

  let positionRetry = 0;
  let positionRaf = null;

  function positionStep(step) {
    if (positionRaf) {
      cancelAnimationFrame(positionRaf);
      positionRaf = null;
    }
    const target = step.targetSelector ? pickTarget(step.targetSelector) : null;
    const rect = target ? target.getBoundingClientRect() : null;
    if (target && rect && rect.width >= 2 && rect.height >= 2) {
      positionRetry = 0;
      bubble.style.visibility = "visible";
      dim.style.display = "none";
      spot.style.display = "block";
      spot.style.left = `${rect.left - 6}px`;
      spot.style.top = `${rect.top - 6}px`;
      spot.style.width = `${rect.width + 12}px`;
      spot.style.height = `${rect.height + 12}px`;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bubbleW = Math.min(330, vw - 32);
      // v4.10.3 — 말풍선 실제 높이를 재어 하단 버튼(스케줄·동네로 나가기)을 가리지 않는 쪽에 배치
      // v4.10.3.1 — 도크 안 대상은 도크 전체(교감 도구·스케줄·돌봄·동네) 위쪽 빈 공간에 우선 배치해 다른 도크 버튼과도 겹치지 않게
      const bubbleH = bubble.offsetHeight || 180;
      const left = Math.max(16, Math.min(vw - bubbleW - 16, rect.left + rect.width / 2 - bubbleW / 2));
      const topBar = document.querySelector(".azit-top");
      const hudBottom = topBar && isRendered(topBar) ? topBar.getBoundingClientRect().bottom : 0;
      const { dockTop, obstacles } = collectObstacles(target);
      const inDock = !!(target.closest && target.closest(".azit-bottom"));
      const overlapArea = (top) => {
        let area = 0;
        const b = { left, right: left + bubbleW, top, bottom: top + bubbleH };
        for (const o of obstacles) {
          const w = Math.min(b.right, o.right) - Math.max(b.left, o.left);
          const h = Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top);
          if (w > 0.5 && h > 0.5) area += w * h;
        }
        return area;
      };
      const inViewport = (top) => top >= 8 && top + bubbleH <= vh - 8;
      const belowHud = (top) => top >= hudBottom + 6;
      const candidates = [];
      if (inDock && dockTop != null) candidates.push(dockTop - 10 - bubbleH);
      candidates.push(rect.bottom + 14);
      candidates.push(rect.top - 14 - bubbleH);
      if (dockTop != null) candidates.push(dockTop - 10 - bubbleH);
      candidates.push(Math.max(8, Math.min(vh - bubbleH - 8, rect.top + rect.height / 2 - bubbleH / 2)));

      let top = null;
      for (const c of candidates) {
        if (inViewport(c) && belowHud(c) && overlapArea(c) === 0) { top = c; break; }
      }
      if (top == null) {
        // 겹침 0 후보가 없으면 겹침이 가장 적고 HUD 아래·뷰포트 안인 후보로
        let best = null;
        for (const c of candidates) {
          if (!inViewport(c)) continue;
          const score = overlapArea(c) + (belowHud(c) ? 0 : 1e6);
          if (!best || score < best.score) best = { c, score };
        }
        const fallback = inDock && dockTop != null ? dockTop - 10 - bubbleH : rect.top - 14 - bubbleH;
        top = best ? best.c : Math.max(8, Math.min(vh - bubbleH - 8, fallback));
      }
      bubble.style.left = `${left}px`;
      bubble.style.top = `${top}px`;
      bubble.style.transform = "none";
    } else if (target && rect && positionRetry < 6) {
      // 레이아웃 전(0×0)이면 한 프레임 뒤 다시 배치 (좌상단 이탈 방지)
      positionRetry += 1;
      bubble.style.visibility = "hidden";
      dim.style.display = "none";
      spot.style.display = "none";
      positionRaf = requestAnimationFrame(() => {
        positionRaf = null;
        if (layer.isConnected) positionStep(step);
      });
      return;
    } else {
      positionRetry = 0;
      bubble.style.visibility = "visible";
      dim.style.display = "block";
      spot.style.display = "none";
      bubble.style.left = "50%";
      bubble.style.top = "50%";
      bubble.style.transform = "translate(-50%, -50%)";
    }
  }

  function render() {
    positionRetry = 0;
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
