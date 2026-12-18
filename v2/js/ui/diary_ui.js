// diary_ui.js — 한지 노트 고양이 주간 일기장 모달 시트 (알밤2호(@albam2ho9)님 비서 모듈 원문)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 고양이 일기장 UI 시트 (diary_ui.js)
 * - CAT_DIARY_TEMPLATES 기반 주간 일기 배열을 한지 노트 모달 시트로 열람
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 */
export function openDiarySheet(options = {}) {
  const {
    container = document.body,
    entries = [],
    catName = "아기 고양이",
    initialIndex = Math.max(0, entries.length - 1),
    onClose = null
  } = options;

  let currentIndex = entries.length > 0 ? Math.min(Math.max(0, initialIndex), entries.length - 1) : 0;

  // 스타일 1회 주입
  const STYLE_ID = "cat-diary-sheet-style";
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .cd-backdrop{position:fixed;inset:0;background:rgba(36,27,20,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9990;animation:cdFadeIn .2s ease-out}
      .cd-sheet{position:relative;width:100%;max-width:440px;max-height:86vh;display:flex;flex-direction:column;background:radial-gradient(circle at 20% 15%,#fffdf7 0%,#f7eedb 65%,#efe1c4 100%);border:2px solid #d5c29f;border-radius:18px;box-shadow:0 18px 42px rgba(25,18,12,.32),inset 0 0 28px rgba(190,162,115,.22);color:#3f3022;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
      .cd-header{display:flex;align-items:center;justify-content:space-between;padding:14px 18px 10px;border-bottom:1px dashed #cbb692}
      .cd-title{margin:0;font-size:17px;font-weight:800;letter-spacing:-.02em}
      .cd-close{border:none;background:rgba(120,92,62,.12);color:#4a3728;width:30px;height:30px;border-radius:50%;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .cd-body{padding:18px 20px;overflow-y:auto;min-height:220px;line-height:1.75;background-image:repeating-linear-gradient(transparent,transparent 27px,rgba(168,140,104,.18) 28px)}
      .cd-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:12px;font-weight:700;color:#8a6b49}
      .cd-badge{background:#ead8b8;padding:3px 9px;border-radius:999px;color:#5d442b}
      .cd-headline{font-size:16px;font-weight:800;margin:4px 0 10px;color:#2f2217}
      .cd-text{font-size:14.5px;white-space:pre-line;margin:0}
      .cd-empty{text-align:center;padding:48px 12px;color:#8a7259;font-size:14px}
      .cd-footer{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px dashed #cbb692;background:rgba(244,232,208,.7)}
      .cd-nav-btn{border:1px solid #c7b089;background:#fffaf0;color:#4a3728;padding:7px 14px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer}
      .cd-nav-btn:disabled{opacity:.38;cursor:default}
      .cd-page-info{font-size:12.5px;font-weight:700;color:#7a6045}
      @keyframes cdFadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    `;
    document.head.appendChild(style);
  }

  const backdrop = document.createElement("div");
  backdrop.className = "cd-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");

  const sheet = document.createElement("div");
  sheet.className = "cd-sheet";

  const header = document.createElement("div");
  header.className = "cd-header";
  const titleEl = document.createElement("h2");
  titleEl.className = "cd-title";
  titleEl.textContent = `🐾 ${catName}의 주간 일기장`;
  const closeBtn = document.createElement("button");
  closeBtn.className = "cd-close";
  closeBtn.type = "button";
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "일기장 닫기");
  header.append(titleEl, closeBtn);

  const body = document.createElement("div");
  body.className = "cd-body";

  const footer = document.createElement("div");
  footer.className = "cd-footer";
  const prevBtn = document.createElement("button");
  prevBtn.className = "cd-nav-btn";
  prevBtn.type = "button";
  prevBtn.textContent = "◀ 지난 일기";
  const pageInfo = document.createElement("span");
  pageInfo.className = "cd-page-info";
  const nextBtn = document.createElement("button");
  nextBtn.className = "cd-nav-btn";
  nextBtn.type = "button";
  nextBtn.textContent = "다음 일기 ▶";
  footer.append(prevBtn, pageInfo, nextBtn);

  sheet.append(header, body, footer);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  function render() {
    body.innerHTML = "";
    if (!entries.length) {
      const empty = document.createElement("div");
      empty.className = "cd-empty";
      empty.textContent = "아직 기록된 주간 일기가 없어요.\n함께 한 주를 보내면 첫 페이지가 채워집니다!";
      body.appendChild(empty);
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      pageInfo.textContent = "0 / 0";
      return;
    }

    const item = entries[currentIndex];
    const weekLabel = item.week != null ? `${item.week}주차` : `${currentIndex + 1}번째 기록`;
    const seasonMap = { spring: "🌸 봄", summer: "🌿 여름", autumn: "🍁 가을", winter: "❄️ 겨울" };
    const seasonLabel = seasonMap[item.season] || item.season || "일상";
    const headline = item.title || `${catName}의 하루`;
    const rawText = typeof item === "string" ? item : item.text || item.content || "";
    const resolvedText = rawText.replace(/\{CAT_NAME\}|\{name\}/g, catName);

    const meta = document.createElement("div");
    meta.className = "cd-meta";
    meta.innerHTML = `<span class="cd-badge">${weekLabel} · ${seasonLabel}</span><span>${item.mood || "☀️"}</span>`;

    const h3 = document.createElement("div");
    h3.className = "cd-headline";
    h3.textContent = headline;

    const p = document.createElement("p");
    p.className = "cd-text";
    p.textContent = resolvedText;

    body.append(meta, h3, p);
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= entries.length - 1;
    pageInfo.textContent = `${currentIndex + 1} / ${entries.length}`;
  }

  function close() {
    window.removeEventListener("keydown", onKeyDown);
    backdrop.remove();
    if (typeof onClose === "function") onClose();
  }

  function onKeyDown(e) {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft" && currentIndex > 0) {
      currentIndex -= 1;
      render();
    } else if (e.key === "ArrowRight" && currentIndex < entries.length - 1) {
      currentIndex += 1;
      render();
    }
  }

  prevBtn.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      render();
    }
  });
  nextBtn.addEventListener("click", () => {
    if (currentIndex < entries.length - 1) {
      currentIndex += 1;
      render();
    }
  });
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
  window.addEventListener("keydown", onKeyDown);

  render();
  return close;
}
