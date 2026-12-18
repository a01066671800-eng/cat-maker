// save_backup_ui.js — 세이브 백업/복원 시트 (알밤2호(@albam2ho9)님 비서 모듈 원문, 실제 세이브 키 catmaker.v2.save 기본값)
import { decorateSheet } from './sheet_kit.js';
/**
 * 〈길냥이 메이커 2.0〉 세이브 백업/복원 시트 (save_backup_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - localStorage JSON 파일 다운로드, 텍스트 붙여넣기 복원, 2중 확인 전체 초기화 지원
 */

function injectBackupStyleOnce() {
  const STYLE_ID = "cat-save-backup-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .sbk-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.6);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9994}
    @media(min-width:520px){.sbk-backdrop{align-items:center;padding:16px}}
    .sbk-sheet{width:100%;max-width:460px;max-height:88vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf3,#f5e8d1);border:2px solid #d1b78d;border-radius:22px 22px 0 0;box-shadow:0 18px 44px rgba(0,0,0,.34);color:#3c2d20;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.sbk-sheet{border-radius:22px}}
    .sbk-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1.5px dashed #ccb48d}
    .sbk-title{margin:0;font-size:17px;font-weight:800}
    .sbk-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .sbk-body{padding:16px;display:flex;flex-direction:column;gap:13px;overflow-y:auto}
    .sbk-card{padding:13px 14px;border-radius:15px;background:#fffdf8;border:1.5px solid #dfd0b4;display:flex;flex-direction:column;gap:8px}
    .sbk-card-title{margin:0;font-size:14px;font-weight:800;color:#38281b}
    .sbk-desc{margin:0;font-size:12px;line-height:1.5;color:#6c553f}
    .sbk-textarea{width:100%;min-height:92px;box-sizing:border-box;padding:10px;border-radius:10px;border:1.5px solid #d5c1a0;background:#fcf7ec;font-family:ui-monospace,monospace;font-size:11.5px;color:#3d2d1f;resize:vertical}
    .sbk-row{display:flex;gap:8px}
    .sbk-btn{flex:1;border:none;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:800;cursor:pointer;background:#e08a34;color:#fff}
    .sbk-btn.is-secondary{background:#efe1c8;color:#4f3b27;border:1px solid #d3bc95}
    .sbk-btn.is-danger{background:#c84b3c;color:#fff}
    .sbk-btn.is-danger-confirm{background:#8f1f14;color:#fff}
    .sbk-status{padding:9px 12px;border-radius:10px;font-size:12px;font-weight:700;display:none}
    .sbk-status.is-ok{display:block;background:#e8f5e9;border:1px solid #a5d6a7;color:#256029}
    .sbk-status.is-err{display:block;background:#ffebee;border:1px solid #ef9a9a;color:#b71c1c}
  `;
  document.head.appendChild(style);
}

/**
 * 세이브 백업/복원 모달 시트 열기
 * @param {Object} options
 * @param {HTMLElement} [options.container=document.body]
 * @param {string} [options.storageKey="catmaker_v2_save"]
 * @param {Function} [options.getSaveData] - () => Object|string (미지정 시 localStorage[storageKey] 사용)
 * @param {Function} [options.onRestore] - (parsedData) => void
 * @param {Function} [options.onReset] - () => void
 * @param {Function} [options.onClose]
 */
export function openSaveBackupSheet(options = {}) {
  const {
    container = document.body,
    storageKey = "catmaker.v2.save", // v2_rebuild 실제 세이브 키
    getSaveData = null,
    onRestore = null,
    onReset = null,
    onClose = null
  } = options;

  injectBackupStyleOnce();

  const backdrop = document.createElement("div");
  backdrop.className = "sbk-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "sbk-sheet";

  const head = document.createElement("div");
  head.className = "sbk-head";
  head.innerHTML = `<h2 class="sbk-title">💾 세이브 백업 · 복원</h2>`;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sbk-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const body = document.createElement("div");
  body.className = "sbk-body";

  const statusEl = document.createElement("div");
  statusEl.className = "sbk-status";

  function showStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.className = `sbk-status ${isError ? "is-err" : "is-ok"}`;
  }

  function readCurrentJsonString() {
    if (typeof getSaveData === "function") {
      const data = getSaveData();
      return typeof data === "string" ? data : JSON.stringify(data ?? {}, null, 2);
    }
    const raw = localStorage.getItem(storageKey);
    if (!raw) return "{}";
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {
      return raw;
    }
  }

  // 1. 백업 카드
  const backupCard = document.createElement("div");
  backupCard.className = "sbk-card";
  backupCard.innerHTML = `
    <h3 class="sbk-card-title">📤 현재 진행 데이터 백업</h3>
    <p class="sbk-desc">현재 아지트와 고양이의 기록을 JSON 파일로 저장하거나 클립보드에 복사합니다.</p>
  `;
  const backupRow = document.createElement("div");
  backupRow.className = "sbk-row";
  const downloadBtn = document.createElement("button");
  downloadBtn.type = "button";
  downloadBtn.className = "sbk-btn";
  downloadBtn.textContent = "⬇️ JSON 파일 다운로드";

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "sbk-btn is-secondary";
  copyBtn.textContent = "📋 텍스트 복사";
  backupRow.append(downloadBtn, copyBtn);
  backupCard.appendChild(backupRow);

  // 2. 복원 카드
  const restoreCard = document.createElement("div");
  restoreCard.className = "sbk-card";
  restoreCard.innerHTML = `
    <h3 class="sbk-card-title">📥 백업 데이터 복원</h3>
    <p class="sbk-desc">백업해 둔 JSON 텍스트를 아래에 붙여넣고 복원 버튼을 눌러 주세요.</p>
  `;
  const textarea = document.createElement("textarea");
  textarea.className = "sbk-textarea";
  textarea.placeholder = '{"week": 12, "catName": "치즈", ...}';
  const restoreBtn = document.createElement("button");
  restoreBtn.type = "button";
  restoreBtn.className = "sbk-btn";
  restoreBtn.textContent = "🔄 붙여넣은 데이터로 복원";
  restoreCard.append(textarea, restoreBtn);

  // 3. 전체 초기화 (2중 확인)
  const resetCard = document.createElement("div");
  resetCard.className = "sbk-card";
  resetCard.innerHTML = `
    <h3 class="sbk-card-title">⚠️ 데이터 전체 초기화</h3>
    <p class="sbk-desc">모든 저장 기록을 삭제하고 처음 1주차부터 다시 시작합니다. (되돌릴 수 없습니다)</p>
  `;
  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "sbk-btn is-danger";
  resetBtn.textContent = "🗑️ 전체 초기화";
  resetCard.appendChild(resetBtn);

  body.append(statusEl, backupCard, restoreCard, resetCard);
  sheet.append(head, body);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  downloadBtn.addEventListener("click", () => {
    const jsonStr = readCurrentJsonString();
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `catmaker_backup_${dateTag}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus("백업 JSON 파일을 다운로드했습니다.");
  });

  copyBtn.addEventListener("click", async () => {
    const jsonStr = readCurrentJsonString();
    textarea.value = jsonStr;
    try {
      await navigator.clipboard.writeText(jsonStr);
      showStatus("세이브 데이터를 클립보드에 복사했습니다.");
    } catch {
      textarea.select();
      showStatus("아래 입력창에 데이터를 표시했습니다. 직접 복사해 주세요.");
    }
  });

  restoreBtn.addEventListener("click", () => {
    const raw = textarea.value.trim();
    if (!raw) {
      showStatus("복원할 JSON 텍스트를 먼저 붙여넣어 주세요.", true);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        throw new Error("invalid object");
      }
      localStorage.setItem(storageKey, JSON.stringify(parsed));
      if (typeof onRestore === "function") onRestore(parsed);
      showStatus("세이브 데이터를 성공적으로 복원했습니다!");
    } catch {
      showStatus("올바른 JSON 형식이 아닙니다. 내용을 다시 확인해 주세요.", true);
    }
  });

  let resetArmed = false;
  let resetTimer = null;

  resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.className = "sbk-btn is-danger-confirm";
      resetBtn.textContent = "❗ 정말 초기화할까요? (한 번 더 클릭)";
      resetTimer = setTimeout(() => {
        resetArmed = false;
        resetBtn.className = "sbk-btn is-danger";
        resetBtn.textContent = "🗑️ 전체 초기화";
      }, 4000);
      return;
    }

    clearTimeout(resetTimer);
    resetArmed = false;
    localStorage.removeItem(storageKey);
    if (typeof onReset === "function") onReset();
    resetBtn.className = "sbk-btn is-danger";
    resetBtn.textContent = "🗑️ 전체 초기화";
    showStatus("모든 세이브 데이터를 초기화했습니다.");
  });

  function close() {
    clearTimeout(resetTimer);
    backdrop.remove();
    if (typeof onClose === "function") onClose();
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  return close;
}
