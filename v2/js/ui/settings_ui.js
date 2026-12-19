// settings_ui.js — 환경설정 모달 시트 (알밤2호(@albam2ho9)님 비서 모듈 원문, 한/영 언어 전환 훅 추가)
import { decorateSheet } from './sheet_kit.js';
import { APP_VERSION } from '../core/version.js';
/**
 * 〈길냥이 메이커 2.0〉 환경설정 모달 시트 (settings_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - BGM/효과음 음소거(소리) · 환경음 토글(비·파도·밤벌레)은 이 설정 안에 모여 있다 (v2.4 P0-1)
 * - 진동 토글, 저사양 절약 모드, 튜토리얼 다시 보기 및 변경 콜백 지원
 */

const DEFAULT_SETTINGS = {
  bgmVolume: 70,
  sfxVolume: 80,
  vibration: true,
  lowPowerMode: false,
  ambientOn: true,
  soundOn: true,
  lang: "ko" // 한/영 언어 전환 훅 (i18n_ui_data.js 의 t(key, lang))
};

function injectSettingsStyleOnce() {
  const STYLE_ID = "cat-settings-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .set-backdrop{position:fixed;inset:0;background:rgba(28,22,16,.58);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;z-index:9994}
    @media(min-width:520px){.set-backdrop{align-items:center;padding:16px}}
    .set-sheet{width:100%;max-width:440px;max-height:86vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#fffaf3,#f5e8d1);border:2px solid #d1b78d;border-radius:22px 22px 0 0;box-shadow:0 18px 44px rgba(0,0,0,.34);color:#3c2d20;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow:hidden}
    @media(min-width:520px){.set-sheet{border-radius:22px}}
    .set-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1.5px dashed #ccb48d}
    .set-title{margin:0;font-size:17px;font-weight:800}
    .set-close{border:none;background:rgba(120,92,62,.14);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:15px}
    .set-body{padding:16px;display:flex;flex-direction:column;gap:14px;overflow-y:auto}
    .set-row{padding:12px 14px;border-radius:14px;background:#fffdf8;border:1.5px solid #dfd0b4;display:flex;flex-direction:column;gap:8px}
    .set-row-inline{flex-direction:row;align-items:center;justify-content:space-between;gap:12px}
    .set-label{font-size:14px;font-weight:800;color:#38281b;display:flex;justify-content:space-between;align-items:center}
    .set-sub{font-size:11.5px;color:#82694f;margin-top:2px;line-height:1.4}
    .set-val{font-size:13px;font-weight:800;color:#c26d1f}
    .set-range{width:100%;accent-color:#d98434;cursor:pointer}
    .set-toggle{position:relative;width:48px;height:26px;border-radius:999px;border:none;background:#cab9a3;cursor:pointer;transition:background .2s;flex-shrink:0}
    .set-toggle.is-on{background:#e08a34}
    .set-toggle::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);transition:transform .2s}
    .set-toggle.is-on::after{transform:translateX(22px)}
    .set-action-btn{width:100%;border:1.5px solid #d5bc93;border-radius:12px;padding:11px 14px;background:#faf0de;color:#4a3522;font-size:13.5px;font-weight:800;cursor:pointer}
    .set-action-btn:hover{background:#f4e3c5}
  `;
  document.head.appendChild(style);
}

/**
 * 환경설정 모달 시트 열기
 * @param {Object} options
 * @param {HTMLElement} [options.container=document.body]
 * @param {Object} [options.settings] - 초기 설정 값
 * @param {string} [options.storageKey="catmaker_v2_settings"] - null 전달 시 localStorage 저장 안 함
 * @param {Function} [options.onChange] - (nextSettings) => void
 * @param {Function} [options.onReplayTutorial] - () => void
 * @param {Function} [options.onClose] - (finalSettings) => void
 */
export function openSettingsSheet(options = {}) {
  const {
    container = document.body,
    settings: initialSettings = {},
    storageKey = "catmaker_v2_settings",
    ambientOn = null,
    soundOn = null,
    onChange = null,
    onToggleAmbient = null,
    onToggleSound = null,
    onReplayTutorial = null,
    onNewCat = null,
    onResetAll = null,
    onClose = null
  } = options;

  injectSettingsStyleOnce();

  let saved = {};
  if (storageKey) {
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    } catch {
      saved = {};
    }
  }

  const state = {
    ...DEFAULT_SETTINGS,
    ...saved,
    ...initialSettings
  };

  function emitChange() {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // ignore storage quota errors
      }
    }
    if (typeof onChange === "function") onChange({ ...state });
  }

  const backdrop = document.createElement("div");
  backdrop.className = "set-backdrop";

  const sheet = document.createElement("div");
  sheet.className = "set-sheet";

  const head = document.createElement("div");
  head.className = "set-head";
  head.innerHTML = `<h2 class="set-title">⚙️ 환경설정</h2>`;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "set-close";
  closeBtn.textContent = "✕";
  head.appendChild(closeBtn);

  const body = document.createElement("div");
  body.className = "set-body";

  // 1. BGM 음량
  const bgmRow = document.createElement("div");
  bgmRow.className = "set-row";
  bgmRow.innerHTML = `
    <div class="set-label"><span>🎵 배경음악(BGM) 음량</span><span class="set-val" data-bgm-val>${state.bgmVolume}%</span></div>
    <input class="set-range" type="range" min="0" max="100" value="${state.bgmVolume}" data-bgm-input />
  `;

  // 2. 효과음 음량
  const sfxRow = document.createElement("div");
  sfxRow.className = "set-row";
  sfxRow.innerHTML = `
    <div class="set-label"><span>🔔 효과음(SFX) 음량</span><span class="set-val" data-sfx-val>${state.sfxVolume}%</span></div>
    <input class="set-range" type="range" min="0" max="100" value="${state.sfxVolume}" data-sfx-input />
  `;

  // 2-1. 소리 (전체 음소거) — v2.4: HUD 에서 설정 안으로 옴
  const soundRow = document.createElement("div");
  soundRow.className = "set-row set-row-inline";
  const soundState = { on: soundOn !== null ? !!soundOn : state.soundOn !== false };
  soundRow.innerHTML = `
    <div>
      <div class="set-label">🔊 소리 켜기</div>
      <div class="set-sub">배경음악·효과음·고양이 목소리를 한 번에 켜고 끄기</div>
    </div>
    <button type="button" class="set-toggle hud-sound-toggle${soundState.on ? " is-on" : ""}" data-sound-toggle aria-label="소리 켜기/끄기"></button>
  `;

  // 2-2. 환경음 (비·파도·밤벌레) — v2.4: HUD 에서 설정 안으로 옴
  const ambRow = document.createElement("div");
  ambRow.className = "set-row set-row-inline";
  const ambState = { on: ambientOn !== null ? !!ambientOn : state.ambientOn !== false };
  ambRow.innerHTML = `
    <div>
      <div class="set-label">🎧 환경음 (골목 바람·빗소리·밤벌레)</div>
      <div class="set-sub">비 오는 날·밤·바닷가에서 고양이 주변의 자연 소리가 들려요</div>
    </div>
    <button type="button" class="set-toggle set-ambient-toggle${ambState.on ? " is-on" : ""}" data-ambient-toggle aria-label="환경음 켜기/끄기"></button>
  `;

  // 3. 진동
  const vibRow = document.createElement("div");
  vibRow.className = "set-row set-row-inline";
  vibRow.innerHTML = `
    <div>
      <div class="set-label">📳 진동 알림</div>
      <div class="set-sub">쓰다듬기·미니게임 콤보 시 짧은 진동 피드백</div>
    </div>
    <button type="button" class="set-toggle${state.vibration ? " is-on" : ""}" data-vib-toggle aria-label="진동 켜기/끄기"></button>
  `;

  // 4. 저사양 모드 (v2.4 P1-4: 개발용 문구 제거)
  const lowRow = document.createElement("div");
  lowRow.className = "set-row set-row-inline";
  lowRow.innerHTML = `
    <div>
      <div class="set-label">🔋 저사양 절약 모드</div>
      <div class="set-sub">화면 움직임을 한결 차분하게 줄여 배터리를 아낍니다</div>
    </div>
    <button type="button" class="set-toggle${state.lowPowerMode ? " is-on" : ""}" data-low-toggle aria-label="저사양 모드 켜기/끄기"></button>
  `;

  // 5. 언어 (한국어 / English) — i18n_ui_data.js 의 t(key, lang) 와 연결되는 훅
  const langRow = document.createElement("div");
  langRow.className = "set-row set-row-inline";
  langRow.innerHTML = `
    <div>
      <div class="set-label">🌐 언어 (Language)</div>
      <div class="set-sub">한국어 ⇄ English · 핵심 메뉴 이름이 함께 바뀝니다</div>
    </div>
    <button type="button" class="set-lang-btn" data-lang-toggle>${state.lang === "en" ? "English" : "한국어"}</button>
  `;

  // 6. 튜토리얼 다시 보기
  const tutBtn = document.createElement("button");
  tutBtn.type = "button";
  tutBtn.className = "set-action-btn";
  tutBtn.textContent = "📖 첫 1주차 튜토리얼 다시 보기";

  // v2.3 — 새 고양이 시작(보존 경로) · 전체 초기화(삭제 경로). 누르면 공용 확인창을 거친다
  const newCatBtn = document.createElement("button");
  newCatBtn.type = "button";
  newCatBtn.className = "set-action-btn set-new-cat-btn";
  newCatBtn.textContent = "🐣 새 고양이로 시작 (앨범·도감·엔딩 보존)";

  const resetAllBtn = document.createElement("button");
  resetAllBtn.type = "button";
  resetAllBtn.className = "set-action-btn set-reset-all-btn";
  resetAllBtn.style.cssText = "border-color:#e2b4ae;background:#fbeeed;color:#8f2a20";
  resetAllBtn.textContent = "🗑️ 전체 초기화 (모든 기록 삭제)";

  body.append(bgmRow, sfxRow, soundRow, ambRow, vibRow, lowRow, langRow, tutBtn);
  if (typeof onNewCat === "function") body.append(newCatBtn);
  if (typeof onResetAll === "function") body.append(resetAllBtn);
  const verNote = document.createElement("div");
  verNote.className = "set-sub set-version-note";
  verNote.style.textAlign = "center";
  verNote.textContent = `길냥이 메이커 2.0 ${APP_VERSION}`;
  body.append(verNote);
  sheet.append(head, body);
  backdrop.appendChild(sheet);
  container.appendChild(backdrop);
  decorateSheet({ panel: sheet, overlay: backdrop, close });

  const bgmInput = bgmRow.querySelector("[data-bgm-input]");
  const bgmVal = bgmRow.querySelector("[data-bgm-val]");
  bgmInput.addEventListener("input", () => {
    state.bgmVolume = Number(bgmInput.value);
    bgmVal.textContent = `${state.bgmVolume}%`;
    emitChange();
  });

  const sfxInput = sfxRow.querySelector("[data-sfx-input]");
  const sfxVal = sfxRow.querySelector("[data-sfx-val]");
  sfxInput.addEventListener("input", () => {
    state.sfxVolume = Number(sfxInput.value);
    sfxVal.textContent = `${state.sfxVolume}%`;
    emitChange();
  });

  const vibToggle = vibRow.querySelector("[data-vib-toggle]");
  vibToggle.addEventListener("click", () => {
    state.vibration = !state.vibration;
    vibToggle.classList.toggle("is-on", state.vibration);
    emitChange();
  });

  // v2.4 — 소리(전체) · 환경음 토글
  const soundToggle = soundRow.querySelector("[data-sound-toggle]");
  soundToggle.addEventListener("click", () => {
    soundState.on = !soundState.on;
    soundToggle.classList.toggle("is-on", soundState.on);
    if (typeof onToggleSound === "function") onToggleSound(soundState.on);
  });

  const ambToggle = ambRow.querySelector("[data-ambient-toggle]");
  ambToggle.addEventListener("click", () => {
    ambState.on = !ambState.on;
    ambToggle.classList.toggle("is-on", ambState.on);
    if (typeof onToggleAmbient === "function") onToggleAmbient(ambState.on);
  });

  const lowToggle = lowRow.querySelector("[data-low-toggle]");
  lowToggle.addEventListener("click", () => {
    state.lowPowerMode = !state.lowPowerMode;
    lowToggle.classList.toggle("is-on", state.lowPowerMode);
    emitChange();
  });

  const langBtn = langRow.querySelector("[data-lang-toggle]");
  langBtn.style.cssText =
    "border:1.5px solid #d5bc93;border-radius:999px;padding:7px 14px;background:#faf0de;color:#4a3522;font-size:12.5px;font-weight:800;cursor:pointer;";
  langBtn.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "ko" : "en";
    langBtn.textContent = state.lang === "en" ? "English" : "한국어";
    emitChange();
  });

  function close() {
    backdrop.remove();
    if (typeof onClose === "function") onClose({ ...state });
  }

  tutBtn.addEventListener("click", () => {
    close();
    if (typeof onReplayTutorial === "function") onReplayTutorial();
  });

  newCatBtn.addEventListener("click", () => {
    if (typeof onNewCat === "function") onNewCat();
  });
  resetAllBtn.addEventListener("click", () => {
    if (typeof onResetAll === "function") onResetAll();
  });

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });

  return close;
}
