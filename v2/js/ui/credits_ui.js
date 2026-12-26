// credits_ui.js — 엔딩 추억 크레딧 오버레이 (알밤2호(@albam2ho9)님 비서 모듈 원문)
import { pickParticleKo } from '../core/particles_v49.js';
/**
 * 〈길냥이 메이커 2.0〉 엔딩 감동 스태프롤 / 추억 크레딧 UI (credits_ui.js)
 * - 바닐라 JS ES Module (외부 라이브러리 없음)
 * - 한지 두루마리처럼 천천히 올라가는 추억 크레딧 오버레이 + 오디오 콜백/WebAudio 오르골 폴백
 */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function injectCreditsStyleOnce() {
  const STYLE_ID = "cat-ending-credits-ui-style";
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .crd-overlay{position:fixed;inset:0;background:radial-gradient(circle at top,#241c15 0%,#120e0a 100%);z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#3d2c1d;font-family:"Apple SD Gothic Neo","Malgun Gothic",sans-serif;padding:16px}
    .crd-scroll-frame{position:relative;width:100%;max-width:440px;height:78vh;border-radius:18px;border:3px solid #bfa070;background:linear-gradient(180deg,#fdf5e6 0%,#f4e5c8 50%,#ebd5ae 100%);box-shadow:0 24px 60px rgba(0,0,0,.65),inset 0 0 28px rgba(168,128,72,.22);overflow:hidden}
    .crd-scroll-frame::before,.crd-scroll-frame::after{content:"";position:absolute;left:0;right:0;height:42px;z-index:2;pointer-events:none}
    .crd-scroll-frame::before{top:0;background:linear-gradient(180deg,#fdf5e6,transparent)}
    .crd-scroll-frame::after{bottom:0;background:linear-gradient(0deg,#ebd5ae,transparent)}
    .crd-track{position:absolute;left:0;right:0;padding:40px 26px 80px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:24px;will-change:transform}
    .crd-logo{font-size:21px;font-weight:900;color:#4a321c;letter-spacing:-.3px}
    .crd-sub{font-size:13px;color:#836344;margin-top:4px}
    .crd-divider{width:64px;height:2px;background:#cbb086;border-radius:2px}
    .crd-block{display:flex;flex-direction:column;gap:6px;width:100%}
    .crd-label{font-size:11.5px;font-weight:800;color:#8f6d4a;letter-spacing:.5px}
    .crd-value{font-size:17px;font-weight:800;color:#352415;line-height:1.5}
    .crd-list{font-size:13.5px;color:#4e3a28;line-height:1.7}
    .crd-finale{margin-top:16px;padding:16px;border-radius:14px;background:rgba(255,252,244,.68);border:1.5px dashed #c8ac80;font-size:14px;line-height:1.7;color:#4a3522}
    .crd-controls{margin-top:14px;display:flex;gap:10px}
    .crd-btn{border:1px solid rgba(255,235,205,.35);background:rgba(255,244,225,.14);color:#f7ebd8;border-radius:999px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer}
    .crd-btn.is-primary{background:#d98434;border-color:#d98434;color:#fff}
  `;
  document.head.appendChild(style);
}

/**
 * WebAudio 잔잔한 엔딩 오르골 폴백 (외부 음원 없이 동작)
 */
function startFallbackEndingMusic() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return () => {};
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0];
    let idx = 0;

    const timer = setInterval(() => {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[idx % notes.length], now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
      idx += 1;
    }, 850);

    return () => {
      clearInterval(timer);
      ctx.close().catch(() => {});
    };
  } catch {
    return () => {};
  }
}

/**
 * 엔딩 추억 크레딧 오버레이 열기
 * @param {Object} options
 * @param {HTMLElement} [options.container=document.body]
 * @param {string} [options.catName="길냥이"]
 * @param {string} [options.breedLabel="코리안 숏헤어"]
 * @param {number} [options.week=52]
 * @param {string} [options.favoriteLocation="골목길"]
 * @param {string} [options.endingTitle="골목의 따뜻한 햇살"]
 * @param {string[]} [options.earnedTitles=[]] - 달성 칭호 목록
 * @param {string[]} [options.friendsMet=[]] - 함께한 길냥이 친구 이름 목록
 * @param {Function} [options.onPlayMusic] - 커스텀 BGM 재생 콜백 (정지 함수 반환 가능)
 * @param {Function} [options.onStopMusic] - 커스텀 BGM 정지 콜백
 * @param {Function} [options.onClose]
 */
export function openCreditsOverlay(options = {}) {
  const {
    container = document.body,
    catName = "길냥이",
    breedLabel = "치즈 태비",
    week = 52,
    favoriteLocation = "골목길",
    endingTitle = "영원한 아지트의 동반자",
    earnedTitles = [],
    friendsMet = [],
    onPlayMusic = null,
    onStopMusic = null,
    onClose = null
  } = options;

  injectCreditsStyleOnce();

  const overlay = document.createElement("div");
  overlay.className = "crd-overlay";

  const frame = document.createElement("div");
  frame.className = "crd-scroll-frame";

  const track = document.createElement("div");
  track.className = "crd-track";

  const titlesText = earnedTitles.length > 0 ? earnedTitles.join(" · ") : "다정한 첫 친구";
  const friendsText = friendsMet.length > 0 ? friendsMet.join(", ") : "동네의 모든 고양이들";

  track.innerHTML = `
    <div>
      <div class="crd-logo">🐾 길냥이 메이커 2.0</div>
      <div class="crd-sub">52주간의 따뜻한 동행 기록</div>
    </div>
    <div class="crd-divider"></div>
    <div class="crd-block">
      <div class="crd-label">함께 자란 고양이</div>
      <div class="crd-value">${escapeHtml(catName)} (${escapeHtml(breedLabel)})</div>
    </div>
    <div class="crd-block">
      <div class="crd-label">우리가 걸어온 시간</div>
      <div class="crd-value">총 ${Number(week) || 52}주간의 이야기</div>
    </div>
    <div class="crd-block">
      <div class="crd-label">가장 좋아했던 동네</div>
      <div class="crd-value">${escapeHtml(favoriteLocation)}</div>
    </div>
    <div class="crd-block">
      <div class="crd-label">도달한 엔딩</div>
      <div class="crd-value">「${escapeHtml(endingTitle)}」</div>
    </div>
    <div class="crd-block">
      <div class="crd-label">획득한 칭호</div>
      <div class="crd-list">${escapeHtml(titlesText)}</div>
    </div>
    <div class="crd-block">
      <div class="crd-label">함께한 동네 친구들</div>
      <div class="crd-list">${escapeHtml(friendsText)}</div>
    </div>
    <div class="crd-divider"></div>
    <div class="crd-finale">
      작은 골목에서 시작된 인연이<br />
      세상에서 가장 포근한 아지트가 되었습니다.<br /><br />
      <strong>${escapeHtml(catName)}${pickParticleKo(catName, '와(과)')} 함께해 주셔서 감사합니다.</strong>
    </div>
  `;

  frame.appendChild(track);

  const controls = document.createElement("div");
  controls.className = "crd-controls";

  const speedBtn = document.createElement("button");
  speedBtn.type = "button";
  speedBtn.className = "crd-btn";
  speedBtn.textContent = "⏩ 2배속";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "crd-btn is-primary";
  closeBtn.textContent = "닫기";

  controls.append(speedBtn, closeBtn);
  overlay.append(frame, controls);
  container.appendChild(overlay);

  let stopFallback = null;
  let customStop = null;
  if (typeof onPlayMusic === "function") {
    customStop = onPlayMusic();
  } else {
    stopFallback = startFallbackEndingMusic();
  }

  let speedMultiplier = 1;
  let offsetY = frame.clientHeight || 420;
  let rafId = 0;
  let lastTime = performance.now();

  function step(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    offsetY -= 28 * speedMultiplier * dt;
    const minOffset = -(track.scrollHeight + 40);
    if (offsetY < minOffset) {
      offsetY = frame.clientHeight || 420;
    }
    track.style.transform = `translateY(${offsetY}px)`;
    rafId = requestAnimationFrame(step);
  }

  rafId = requestAnimationFrame(step);

  speedBtn.addEventListener("click", () => {
    speedMultiplier = speedMultiplier === 1 ? 2.2 : 1;
    speedBtn.textContent = speedMultiplier === 1 ? "⏩ 2배속" : "▶ 기본 속도";
  });

  function close() {
    cancelAnimationFrame(rafId);
    if (typeof stopFallback === "function") stopFallback();
    if (typeof customStop === "function") customStop();
    if (typeof onStopMusic === "function") onStopMusic();
    overlay.remove();
    if (typeof onClose === "function") onClose();
  }

  closeBtn.addEventListener("click", close);
  return close;
}
