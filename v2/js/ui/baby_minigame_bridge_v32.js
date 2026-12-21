// baby_minigame_bridge_v32.js
// 〈길냥이 메이커 v3.2.1〉 1~4주차 아기 시절 버튼 · 미니게임 연동 · 무수치 감성 결과창 브리지
//  · 대선(@daeseon9) 님 비서 모듈 baby_minigame_bridge_v32.js 원문을 v2_rebuild 실제 상태 키
//    (babyCareCounts feed/touch/sleep · week · eyesClosed · engine.babyCare)에 맞춰 통합
//  · 1주차 버튼     : 🤱 어미젖 꾹꾹이 · ✋ 쭙쌍이·쓰다듬기 · 👅 어미 그루밍 재우기 · 📸 추억 앨범
//  · 2~4주차 버튼   : 위 3종 + 🐾 형제들이랑 놀기 + 📸 추억 앨범
//  · 완료 시 감성 한 줄 + 하트 연출만 표시 (스탯·엽전 수치 없음)
// Vanilla JS ES Module

import { assetUrl } from './dom.js';
import { breedSpritePrefix } from '../minigames/minigame_fx_kit.js';
import {
  BABY_CARE_GRADE_WEIGHTS,
  applyBabyMinigameOutcome,
  mountBabyMinigame,
} from '../minigames/baby_minigames_v32.js';
// v3.3 P1-3 — 아기 미니게임 '⚡ 건너뛰기' 버튼 부착 (0.5x 가중치 + 무수치 감성 한 줄)
import { attachBabySkipButton, BABY_SKIP_WEIGHT } from '../core/v33_life_stat_balance.js';

export const BABY_PHASE_MAX_WEEK = 4;

export function isBabyPhase(week = 1) {
  const w = Number(week);
  return w >= 1 && w <= BABY_PHASE_MAX_WEEK;
}

/* =========================================================================
 * 1. 스타일 (아지트 버튼 · 미니게임 모달 · 무수치 감성 결과창 · 하트 연출)
 * ========================================================================= */

const BRIDGE_CSS = `
.v321-azit-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  padding: 10px 12px;
}
.v321-azit-btn {
  flex: 1 1 calc(50% - 8px);
  min-width: 136px;
  max-width: 184px;
  padding: 11px 12px;
  border: 1px solid rgba(209, 171, 132, 0.55);
  border-radius: 14px;
  background: linear-gradient(180deg, #fffdf9 0%, #fff3e3 100%);
  color: #4a3525;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(92, 68, 51, 0.08);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.v321-azit-btn:active { transform: scale(0.97); }
.v321-azit-btn[data-action="album"] {
  background: linear-gradient(180deg, #fdf8ff 0%, #f5ebff 100%);
  border-color: rgba(182, 152, 214, 0.55);
  color: #4e3866;
}

.v321-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  background: rgba(32, 22, 16, 0.58);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  box-sizing: border-box;
}
.v321-card {
  position: relative;
  width: 100%;
  max-width: 372px;
  max-height: 94dvh;
  overflow-y: auto;
  border-radius: 24px;
  padding: 16px 14px 14px;
  background: linear-gradient(180deg, #fffaf2 0%, #fff2e0 100%);
  border: 1.5px solid rgba(209, 171, 132, 0.6);
  box-shadow: 0 18px 42px rgba(32, 22, 16, 0.26);
  color: #4a3525;
  text-align: center;
  box-sizing: border-box;
}
.v321-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  border: 1.5px solid #b99a6e;
  border-radius: 999px;
  background: rgba(255, 250, 240, 0.98);
  color: #3a291e;
  font-size: 20px;
  font-weight: 800;
  box-shadow: 0 2px 8px rgba(90, 65, 35, 0.22);
  cursor: pointer;
  z-index: 3;
}
.v321-play-head { padding: 0 48px 4px; }
.v321-badge {
  display: inline-block;
  margin-bottom: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  background: #fde4cf;
  color: #9c5624;
  font-size: 11px;
  font-weight: 800;
}
.v321-title {
  margin: 0 0 3px;
  font-size: 17.5px;
  font-weight: 900;
  color: #3f2b1d;
  letter-spacing: -0.02em;
}
.v321-sub {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.45;
  color: #725642;
  word-break: keep-all;
}
.v321-mount { display: block; }
.v321-mg-root { display: flex; flex-direction: column; gap: 8px; }
.v321-mg-guide {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: #725642;
  min-height: 17px;
  word-break: keep-all;
}
.v321-canvas-wrap {
  border-radius: 18px;
  overflow: hidden;
  border: 1.5px solid rgba(209, 171, 132, 0.55);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4), 0 4px 12px rgba(92, 68, 51, 0.08);
  background: #fdf4e7;
  line-height: 0;
}
.v321-canvas {
  display: block;
  width: 100%;
  height: auto;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: pointer;
}
.v321-mg-status {
  font-size: 12.5px;
  font-weight: 800;
  color: #5c4b3b;
  min-height: 16px;
}
.v321-mg-action {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(180deg, #f2955f 0%, #e0743a 100%);
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: -0.2px;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(200, 100, 50, 0.25);
}
.v321-mg-action:active { transform: scale(0.98); }
.v321-warmth-track {
  height: 14px;
  border-radius: 999px;
  background: #f2ded9;
  overflow: hidden;
}
.v321-warmth-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e8b, #e76f51);
  transition: width 0.1s;
}
.v321-progress-wrap {
  margin-top: 10px;
  height: 8px;
  border-radius: 999px;
  background: rgba(209, 171, 132, 0.28);
  overflow: hidden;
}
.v321-progress-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f5a25d 0%, #e56b6f 100%);
  transition: width 0.12s ease;
}

/* 무수치 감성 결과창 — 수치·배지·재화 없이 하트 연출 + 감성 한 줄만 */
.v321-result-card { padding: 20px 18px 18px; overflow: hidden; }
.v321-result-card > :not(.v321-heart-rain) { position: relative; z-index: 1; }
.v321-heart-rain {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}
.v321-heart-rain i {
  position: absolute;
  bottom: 8px;
  font-style: normal;
  font-size: 18px;
  opacity: 0;
  animation: v321FloatHeart 2.2s ease-in-out infinite;
}
.v321-heart-rain i:nth-child(1) { left: 10%; animation-delay: 0s; }
.v321-heart-rain i:nth-child(2) { left: 28%; animation-delay: 0.45s; font-size: 15px; }
.v321-heart-rain i:nth-child(3) { left: 47%; animation-delay: 0.9s; font-size: 20px; }
.v321-heart-rain i:nth-child(4) { left: 66%; animation-delay: 0.2s; font-size: 15px; }
.v321-heart-rain i:nth-child(5) { left: 84%; animation-delay: 0.7s; }
@keyframes v321FloatHeart {
  0% { transform: translateY(26px) scale(0.7) rotate(-8deg); opacity: 0; }
  22% { opacity: 0.95; }
  100% { transform: translateY(-245px) scale(1.18) rotate(10deg); opacity: 0; }
}
.v321-result-art {
  width: 128px;
  height: 128px;
  margin: 2px auto 8px;
  border-radius: 22px;
  background: radial-gradient(circle at 50% 38%, #fff7e6 0%, #ffe6c8 60%, #f7d4ad 100%);
  border: 1px solid rgba(209, 171, 132, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(92, 68, 51, 0.1);
  animation: v321PopIn 0.36s cubic-bezier(0.2, 0.9, 0.3, 1.2) both;
}
.v321-result-art img {
  width: auto;
  height: 90%;
  max-width: 94%;
  object-fit: contain;
  filter: drop-shadow(0 4px 5px rgba(40, 28, 16, 0.22));
}
@keyframes v321PopIn {
  0% { transform: scale(0.82); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
.v321-result-quote {
  margin: 8px 0 10px;
  font-size: 16.5px;
  font-weight: 900;
  line-height: 1.5;
  color: #4a3525;
  word-break: keep-all;
}
.v321-result-hearts {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 18px;
  color: #e0707c;
}
.v321-result-hearts span {
  display: inline-block;
  animation: v321HeartBeat 1.1s ease-in-out infinite;
}
.v321-result-hearts span:nth-child(2) { animation-delay: 0.15s; }
.v321-result-hearts span:nth-child(3) { animation-delay: 0.3s; }
@keyframes v321HeartBeat {
  0%, 100% { transform: scale(1); }
  35% { transform: scale(1.22); }
}
.v321-confirm-btn {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 16px;
  background: linear-gradient(180deg, #f2955f 0%, #e0743a 100%);
  color: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(200, 100, 50, 0.22);
}

/* 1~4주차 결과창 내 수치/배지 강제 숨김 가드 (원문 유지) */
[data-baby-phase="true"] .v321-result-card [data-stat-delta],
[data-baby-phase="true"] .v321-result-card .stat-number,
[data-baby-phase="true"] .v321-result-card .reward-badge {
  display: none !important;
}
`;

export function injectBabyMinigameStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc?.head || doc.getElementById('v321-baby-minigame-styles')) return;
  const style = doc.createElement('style');
  style.id = 'v321-baby-minigame-styles';
  style.textContent = BRIDGE_CSS;
  doc.head.appendChild(style);
}

/* =========================================================================
 * 2. 1~4주차 아지트 버튼 배치 스펙 & 렌더러
 * ========================================================================= */

export const BABY_CARE_META = Object.freeze({
  feed: {
    key: 'feed',
    minigameId: 'baby_feed',
    label: '🤱 어미젖 꾹꾹이',
    sub: '어미 품 꾹꾹',
    minigameTitle: '어미젖 꾹꾹이',
    minigameGuide: '어미 품에 파고들어 왼발·오른발 번갈아 꾹꾹! 떨어지는 발바닥 박자에 맞춰 눌러 주세요!',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'kitten_mew',
    resultQuotes: [
      '어미 품에 파고들어 배불리 꾹꾹 먹었어요!',
      '어미젖을 쭙쭙! 골골송이 포근하게 울려 퍼져요!',
      '어미 냄새가 좋아서 꼬리가 살랑살랑 흔들려요!',
    ],
  },
  touch: {
    key: 'touch',
    minigameId: 'baby_touch',
    label: '✋ 쭙쭙이·쓰다듬기',
    sub: '골골송 쓰다듬기',
    minigameTitle: '쭙쭙이 · 부드럽게 쓰다듬기',
    minigameGuide: '반짝이는 하트 부위를 찾아 너무 빠르지 않게 살살 문질러 주세요!',
    voiceKey: 'purr',
    fallbackVoice: 'kitten_mew',
    resultQuotes: [
      '손끝을 쭙쭙 빨며 작은 골골송을 불렀어요!',
      '따뜻한 손길이 좋아서 품에 꼭 파고들었어요!',
      '기분이 사르르 녹아 귀를 쫑긋거려요!',
    ],
  },
  sleep: {
    key: 'sleep',
    minigameId: 'baby_sleep',
    label: '👅 어미 그루밍 재우기',
    sub: '그루밍 낮잠',
    minigameTitle: '어미냥이 그루밍 재우기',
    minigameGuide: '아기 고양이 머리·볼·등을 손가락으로 살살 쓸어 핥아주며 재워 주세요!',
    voiceKey: 'purr',
    fallbackVoice: 'kitten_mew',
    resultQuotes: [
      '어미의 따뜻한 혀길에 새근새근 잠들었어요!',
      '하트와 별빛이 반짝이며 꿈나라로 갔어요!',
      '어미 품에 꼭 안겨 포근한 낮잠을 자요!',
    ],
  },
  sibling_play: {
    key: 'sibling_play',
    minigameId: 'sibling_play',
    label: '🐾 형제들이랑 놀기',
    sub: '수채화 형제놀이',
    minigameTitle: '형제들이랑 놀기',
    minigameGuide: '풀숲 5곳에서 톡톡 튀어나오는 수채화 형제들을 직접 터치해 낚아채 주세요!',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'kitten_mew',
    resultQuotes: [
      '형제들이랑 신나게 뒹굴었어요!',
      '꼬리를 바짝 세우고 아장아장 뛰어놀았어요!',
      '형제들과 엉켜 구르며 웃음꽃이 피었어요!',
    ],
  },
  album: {
    key: 'album',
    label: '📸 추억 앨범',
    sub: '성장 기록',
    type: 'album',
  },
});

const ACTION_ALIASES = Object.freeze({
  milk: 'feed',
  feed: 'feed',
  baby_feed: 'feed',
  pet: 'touch',
  touch: 'touch',
  baby_touch: 'touch',
  nap: 'sleep',
  sleep: 'sleep',
  baby_sleep: 'sleep',
  play_siblings: 'sibling_play',
  sibling_play: 'sibling_play',
  sibling: 'sibling_play',
  play: 'sibling_play',
});

function canonicalActionKey(actionKey) {
  return ACTION_ALIASES[actionKey] || actionKey;
}

/**
 * 1~4주차 아지트 버튼 스펙
 *  · 1주차(눈 감은 아기): 🤱 어미젖 꾹꾹이 · ✋ 쭙쌍이·쓰다듬기 · 👅 어미 그루밍 재우기 · 📸 추억 앨범
 *  · 2~4주차(눈 뜬 아기): 위 3종 + 🐾 형제들이랑 놀기 + 📸 추억 앨범
 */
export function getBabyAzitButtonSpecs(week = 1) {
  const w = Number(week);
  if (!isBabyPhase(w)) return [];
  const buttons = [
    { key: 'feed', type: 'care', label: BABY_CARE_META.feed.label, sub: BABY_CARE_META.feed.sub },
    { key: 'touch', type: 'care', label: BABY_CARE_META.touch.label, sub: BABY_CARE_META.touch.sub },
    { key: 'sleep', type: 'care', label: BABY_CARE_META.sleep.label, sub: BABY_CARE_META.sleep.sub },
  ];
  // 2~4주차(첫 개안 이후): 형제들이랑 놀기 해금
  if (w >= 2) {
    buttons.push({ key: 'sibling_play', type: 'care', label: BABY_CARE_META.sibling_play.label, sub: BABY_CARE_META.sibling_play.sub });
  }
  buttons.push({ key: 'album', type: 'album', label: BABY_CARE_META.album.label, sub: BABY_CARE_META.album.sub });
  return buttons;
}

/** 원문 규격의 독립 아지트 버튼 렌더러 (v2_rebuild 홈은 자체 독 DOM 을 쓰고 스펙만 공유) */
export function renderBabyAzitButtons(
  containerEl,
  state = {},
  { onOpenAlbum = null, onAfterCare = null, playVoice = null, mountEl = null, onAfterClose = null } = {}
) {
  if (!containerEl) return [];
  const doc = containerEl.ownerDocument || document;
  injectBabyMinigameStyles(doc);

  const specs = getBabyAzitButtonSpecs(state.week ?? 1);
  containerEl.innerHTML = '';
  if (specs.length === 0) return [];

  const bar = doc.createElement('div');
  bar.className = 'v321-azit-bar';

  for (const spec of specs) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'v321-azit-btn';
    btn.setAttribute('data-action', spec.key);
    btn.textContent = spec.label;

    btn.addEventListener('click', () => {
      if (spec.type === 'album') {
        if (typeof onOpenAlbum === 'function') onOpenAlbum(state);
        return;
      }
      launchBabyCareMinigame(state, spec.key, {
        mountEl: mountEl || doc.body,
        playVoice,
        onComplete: (record) => (typeof onAfterCare === 'function' ? onAfterCare(record) : null),
        onClose: onAfterClose,
      });
    });

    bar.appendChild(btn);
  }

  containerEl.appendChild(bar);
  return specs;
}

/* =========================================================================
 * 3. 간단한 WebAudio 감성 효과음 헬퍼
 * ========================================================================= */

function playSoftChime(freq = 520, duration = 0.09) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    playSoftChime._ac = playSoftChime._ac || new AudioCtx();
    const ctx = playSoftChime._ac;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.01);
  } catch (err) {
    /* 오디오 제한 환경 무시 */
  }
}

/* =========================================================================
 * 4. 4종 미니게임 실행기 — baby_minigames_v32.js 마운트 + 오버레이
 * ========================================================================= */

function pickQuote(list, rng = Math.random) {
  if (!Array.isArray(list) || !list.length) return '';
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}

export function launchBabyCareMinigame(
  state = {},
  actionKey,
  {
    mountEl = typeof document !== 'undefined' ? document.body : null,
    playVoice = null,
    rng = Math.random,
    onComplete = null,
    onCancel = null,
    onClose = null,
    sfxVolume = 80,
    muted = false,
    breed = null,
    eyesClosed = null,
  } = {}
) {
  if (!mountEl) return null;
  const key = canonicalActionKey(actionKey);
  const meta = BABY_CARE_META[key];
  if (!meta || meta.type === 'album') return null;

  const stateWeek = Math.max(1, Number(state.week ?? 1));
  if (!isBabyPhase(stateWeek)) return null;
  if (key === 'sibling_play' && stateWeek < 2) return null;

  injectBabyMinigameStyles(mountEl.ownerDocument || document);

  const overlay = document.createElement('div');
  overlay.className = 'v321-overlay';
  overlay.setAttribute('data-v321-minigame', key);
  overlay.setAttribute('data-minigame-id', meta.minigameId);
  overlay.setAttribute('data-baby-week', String(stateWeek));
  overlay.innerHTML = `
    <div class="v321-card v321-play-card" role="dialog" aria-modal="true" aria-label="${meta.minigameTitle}">
      <button type="button" class="v321-close" aria-label="닫기">✕</button>
      <div class="v321-play-head">
        <span class="v321-badge">아기 시절 ${stateWeek}주차</span>
        <h3 class="v321-title">${meta.minigameTitle}</h3>
      </div>
      <div class="v321-mount"></div>
      <div class="v321-progress-wrap">
        <div class="v321-progress-fill"></div>
      </div>
    </div>
  `;
  mountEl.appendChild(overlay);

  const mountNode = overlay.querySelector('.v321-mount');
  const progressFill = overlay.querySelector('.v321-progress-fill');

  let finished = false;
  let handle = null;

  const cleanupOverlay = () => {
    try {
      if (handle && typeof handle.unmount === 'function') handle.unmount();
      else if (typeof handle === 'function') handle();
    } catch (err) {
      /* 정리 실패 무시 */
    }
    handle = null;
    if (overlay.isConnected) overlay.remove();
  };

  const cancel = () => {
    if (finished) return;
    finished = true;
    cleanupOverlay();
    if (typeof onCancel === 'function') onCancel(key);
  };

  overlay.querySelector('.v321-close')?.addEventListener('click', cancel);

  const eyes = eyesClosed != null ? Boolean(eyesClosed) : Boolean(state.eyesClosed ?? stateWeek <= 1);
  const breedKey = breed || state.breed || state.lockedBreed || 'cheese';

  const finishMinigame = (res) => {
    if (finished) return;
    finished = true;
    const grade = res && res.grade && BABY_CARE_GRADE_WEIGHTS[res.grade] ? res.grade : 'good';
    const careWeight = Number((res && res.careWeight != null ? res.careWeight : BABY_CARE_GRADE_WEIGHTS[grade]).toFixed(2));
    const skipped = Boolean(res && res.skipped);
    const record = {
      actionKey: key,
      minigameId: (res && res.minigameId) || meta.minigameId,
      label: meta.label,
      grade,
      careWeight,
      skipped,
      score: res ? res.score : 0,
      maxScore: res ? res.maxScore : 0,
      // v3.3 P1-3 — 건너뛰기 결과창은 모듈의 무수치 감성 한 줄을 그대로 보여 준다
      quote: res && res.emotionLine ? res.emotionLine : pickQuote(meta.resultQuotes, rng),
      voiceKey: meta.voiceKey,
      week: stateWeek,
      babyPhase: isBabyPhase(stateWeek),
      breed: breedKey,
      eyesClosed: eyes,
      gradeLabel: res?.gradeLabel || '',
    };
    cleanupOverlay();
    playSoftChime(660, 0.16);

    if (typeof playVoice === 'function') {
      try {
        playVoice(meta.voiceKey);
      } catch (err) {
        /* 무시 */
      }
    }

    let commit = null;
    if (typeof onComplete === 'function') {
      try {
        commit = onComplete(record);
      } catch (err) {
        commit = null;
      }
    } else {
      commit = applyBabyCareCompletion(state, key, { grade, careWeight, rng, playVoice });
    }
    record.commit = commit;
    record.weekAdvanced = Boolean(commit && commit.weekAdvanced);

    renderBabyMinigameResultModal(state, record, {
      mountEl,
      onClose: (rec) => {
        if (typeof onClose === 'function') onClose(rec, commit);
      },
    });
  };

  const modCtx = {
    week: stateWeek,
    eyesClosed: eyes,
    breed: breedKey,
    sprite: breedKey,
    // v4.0 — 쭙쌍이 쓰다듬기(양손 꾹꾹이)가 그릴 내 품종 수채화 고양이 이미지
    catImageUrl: assetUrl(`assets/sprites/${breedSpritePrefix(breedKey)}_happy.webp`),
    difficulty: 1,
    muted: Boolean(muted),
    sfxVolume,
    voices: {
      play: (voiceKey) => {
        if (typeof playVoice === 'function') {
          try {
            playVoice(voiceKey);
          } catch (err) {
            /* 무시 */
          }
        }
      },
    },
    fx: {
      drawHanjiBackground: null,
      spawnFloatingText: null,
    },
    onProgress: (pct) => {
      const p = Math.max(0, Math.min(100, Math.round(Number(pct || 0) * 100)));
      progressFill.style.width = `${p}%`;
      overlay.setAttribute('data-progress', String(p));
    },
    cancel,
    done: finishMinigame,
  };

  try {
    handle = mountBabyMinigame(mountNode, meta.minigameId, modCtx);
  } catch (err) {
    cleanupOverlay();
    throw err;
  }

  // v3.3 P1-3 — 4종 아기 미니게임 모달에 '⚡ 건너뛰기' 버튼 부착 (0.5x 가중치 · 무수치 감성 한 줄)
  try {
    const card = overlay.querySelector('.v321-card');
    const skipBtn = attachBabySkipButton(
      card,
      meta.minigameId,
      (outcome) => {
        finishMinigame({
          minigameId: outcome.minigameId,
          grade: outcome.grade,
          careWeight: outcome.careWeight ?? BABY_SKIP_WEIGHT,
          skipped: true,
          emotionLine: outcome.emotionLine,
          score: 0,
          maxScore: 0,
          gradeLabel: '건너뛰기',
        });
      },
      () => {
        try {
          if (handle && typeof handle.unmount === 'function') handle.unmount();
          else if (typeof handle === 'function') handle();
        } catch (err) {
          /* 무시 */
        }
        handle = null;
      }
    );
    if (skipBtn) {
      skipBtn.style.display = 'block';
      skipBtn.style.margin = '10px auto 0';
    }
  } catch (err) {
    /* 건너뛰기 버튼 부착 실패해도 미니게임은 정상 진행 */
  }

  return {
    actionKey: key,
    minigameId: meta.minigameId,
    cancel,
    overlay,
    get finished() {
      return finished;
    },
  };
}

/* =========================================================================
 * 5. 완료 데이터 반영 & 1~4주차 무수치 감성 결과창
 * ========================================================================= */

/**
 * 원문 모듈과 같은 완료 반영 헬퍼 — 홈에서는 engine.babyCare 가 단일 원본이므로 onComplete 로 대체한다.
 * 이 함수는 독립 호출/테스트용으로 babyCareCounts 가중치(1.5/1.0/0.7)를 applyBabyMinigameOutcome 으로 누적한다.
 */
export function applyBabyCareCompletion(state = {}, actionKey, { grade = 'good', careWeight, rng = Math.random, playVoice = null } = {}) {
  const key = canonicalActionKey(actionKey);
  const meta = BABY_CARE_META[key];
  if (!meta || meta.type === 'album') return null;

  if (!state.babyCareCounts || typeof state.babyCareCounts !== 'object') {
    state.babyCareCounts = { feed: 0, touch: 0, sleep: 0 };
  }
  const outcome = applyBabyMinigameOutcome(state, meta.minigameId, { grade, careWeight });
  const quote = pickQuote(meta.resultQuotes, rng);
  if (typeof playVoice === 'function') {
    try {
      playVoice(meta.voiceKey);
    } catch (err) {
      /* 무시 */
    }
  }
  const careKey = key === 'sibling_play' ? 'touch' : key;
  return {
    actionKey: key,
    minigameId: meta.minigameId,
    label: meta.label,
    grade,
    careWeight: outcome ? outcome.weight : BABY_CARE_GRADE_WEIGHTS[grade] || 1,
    quote,
    voiceKey: meta.voiceKey,
    count: state.babyCareCounts[careKey],
    babyCareCounts: { ...state.babyCareCounts },
    outcome,
  };
}

/**
 * 1~4주차 무수치 감성 결과창 — 스탯·엽전·하트 외 숫자 없음. 감성 한 줄 + 하트 연출만 표시.
 */
export function renderBabyMinigameResultModal(state = {}, record, { mountEl = typeof document !== 'undefined' ? document.body : null, onClose = null } = {}) {
  if (!record || !mountEl) return null;
  const doc = mountEl.ownerDocument || document;
  injectBabyMinigameStyles(doc);

  const babyMode = record.babyPhase != null ? Boolean(record.babyPhase) : isBabyPhase(state.week ?? 1);
  const breedKey = record.breed || state.breed || state.lockedBreed || 'cheese';
  const spritePrefix = breedSpritePrefix(breedKey);
  const cut = record.eyesClosed || Number(record.week ?? state.week ?? 1) <= 1 ? 'happy' : 'hungry';
  const artUrl = assetUrl(`assets/sprites/${spritePrefix}_${cut}.webp`);

  const overlay = document.createElement('div');
  overlay.className = 'v321-overlay v321-result-overlay';
  overlay.setAttribute('data-v321-result', '1');
  overlay.setAttribute('data-action', record.actionKey || '');
  overlay.setAttribute('data-grade', record.grade || '');
  overlay.setAttribute('data-skipped', record.skipped ? '1' : '0');
  overlay.setAttribute('data-minigame-id', record.minigameId || '');
  overlay.innerHTML = `
    <div class="v321-card v321-result-card" role="dialog" aria-modal="true" aria-label="아기 돌봄 결과" data-baby-phase="${babyMode ? 'true' : 'false'}">
      <div class="v321-heart-rain" aria-hidden="true"><i>💗</i><i>💕</i><i>💖</i><i>✨</i><i>💕</i></div>
      <div class="v321-result-art"><img src="${artUrl}" alt="아기 고양이" /></div>
      <p class="v321-result-quote">${record.quote || ''}</p>
      <div class="v321-result-hearts" aria-hidden="true"><span>♥</span><span>♥</span><span>♥</span></div>
      <button type="button" class="v321-confirm-btn">좋아해요 ♥</button>
    </div>
  `;

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    if (overlay.isConnected) overlay.remove();
    if (typeof onClose === 'function') onClose(record);
  };

  overlay.querySelector('.v321-confirm-btn')?.addEventListener('click', close);
  mountEl.appendChild(overlay);

  return { babyMode, quote: record.quote, overlay, close };
}

export default {
  BABY_PHASE_MAX_WEEK,
  BABY_CARE_META,
  isBabyPhase,
  injectBabyMinigameStyles,
  getBabyAzitButtonSpecs,
  renderBabyAzitButtons,
  launchBabyCareMinigame,
  applyBabyCareCompletion,
  renderBabyMinigameResultModal,
};
