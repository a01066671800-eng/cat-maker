// baby_milestone_and_ui_v32.js
// 〈길냥이 메이커 v3.2〉 1~4주 심쿵 아기 연출 · 무수치 UI 가드 · 5주차 성장 전환 리포트
// (대선(@daeseon9) 님 비서 모듈 baby_milestone_and_ui_v32.js 원문을 v2_rebuild 실제 스탯 키·앨범·품종 고정 구조에 맞춰 적용)
// Vanilla JS ES Module

import { seasonName } from './store.js';
import {
  BABY_PROLOGUE_END_WEEK,
  BABY_ACTIONS_PER_WEEK,
  TEMPERAMENTS,
  isBabyPrologueWeek,
  isBabyEyesClosed,
  ensureBabyPrologueState,
  computeBabyInitialStats,
  resolveBabyTemperament,
  graduateBabyToJuvenile,
} from './baby_prologue_loop.js';

export const BABY_PHASE_MAX_WEEK = BABY_PROLOGUE_END_WEEK; // 4
export const GRADUATION_WEEK = 5;

const SEASON_LABELS = Object.freeze({
  spring: '봄',
  summer: '여름',
  autumn: '가을',
  fall: '가을',
  winter: '겨울',
  봄: '봄',
  여름: '여름',
  가을: '가을',
  겨울: '겨울',
});

export function isBabyPhase(week = 1) {
  return isBabyPrologueWeek(week);
}

export function isEyesClosedWeek(week = 1) {
  return Number(week) === 1;
}

/* =========================================================================
 * 1. 1~4주차 무수치 UI 가드 (CSS + HUD 한 줄 감성 표기)
 * ========================================================================= */

export const BABY_PHASE_UI_CSS = `
[data-baby-phase="true"] .stat-number,
[data-baby-phase="true"] .stat-value,
[data-baby-phase="true"] .difficulty-badge,
[data-baby-phase="true"] .reward-badge,
[data-baby-phase="true"] .coin-hud,
[data-baby-phase="true"] .token-badge,
[data-baby-phase="true"] [data-hud-numeric],
[data-baby-phase="true"] [data-hide-in-baby-phase="true"] {
  display: none !important;
}

.baby-phase-hud-line {
  display: none;
  align-items: center;
  justify-content: center;
  align-self: center;
  max-width: 100%;
  padding: 8px 18px;
  border-radius: 999px;
  background: rgba(255, 248, 238, 0.92);
  border: 1px solid rgba(214, 178, 140, 0.45);
  color: #5c4433;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
  box-shadow: 0 4px 14px rgba(92, 68, 51, 0.1);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  white-space: nowrap;
}

[data-baby-phase="true"] .baby-phase-hud-line {
  display: inline-flex;
}

/* v4.10.3 — 1~4주차 아지트 상단 진행 로드맵(1 / 52주 · 아기 1/4주 + 진행 막대 + 다음 해금 예고) */
.baby-phase-hud-line.baby-road {
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  width: min(100%, 370px);
  padding: 6px 12px 7px;
  border-radius: 15px;
  font-size: 12.5px;
  white-space: normal;
}
[data-baby-phase="true"] .baby-phase-hud-line.baby-road {
  display: flex;
}
.baby-road-head {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 3px 6px;
  line-height: 1.2;
}
.baby-road-week { font-size: 12.5px; font-weight: 900; color: #5c4433; white-space: nowrap; letter-spacing: -0.02em; }
.baby-road-dots { display: inline-flex; align-items: center; gap: 3px; }
.baby-road-dots i {
  display: block; width: 6px; height: 6px; border-radius: 999px;
  background: rgba(214, 178, 140, 0.55);
}
.baby-road-dots i.on { background: #e0707c; }
.baby-road-next {
  font-size: 9.5px; font-weight: 800; color: #9a5320;
  background: #fde4cf; border: 1px solid #f0c69a; border-radius: 999px;
  padding: 2px 7px; white-space: nowrap;
}
.baby-road-track {
  height: 4px; border-radius: 999px; overflow: hidden;
  background: rgba(214, 178, 140, 0.35);
}
.baby-road-track > i {
  display: block; height: 100%; min-width: 6px; border-radius: 999px;
  background: linear-gradient(90deg, #f0a35a, #e0707c);
  transition: width .25s ease;
}
/* 다음 해금 뱃지가 접히면 안 도도록 360px 대응 */
@media (max-width: 380px) {
  .baby-phase-hud-line.baby-road { padding: 5px 9px 6px; gap: 3px; }
  .baby-road-week { font-size: 12px; }
  .baby-road-next { font-size: 9px; padding: 2px 6px; }
}

/* v3.2 — 아지트 홈: 1~4주차에는 상단 수치/상세/조건 배지와 일반 독을 감추고 아기 독만 보여 준다 */
[data-baby-phase="true"] .azit-hud-toggle,
[data-baby-phase="true"] .azit-cond-row,
[data-baby-phase="true"] .azit-detail,
[data-baby-phase="true"] .azit-bottom:not(.baby-bottom) {
  display: none !important;
}
[data-baby-phase="false"] .baby-bottom {
  display: none !important;
}
[data-baby-phase="false"] .baby-phase-hud-line {
  display: none !important;
}

.v32-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9800;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(34, 24, 18, 0.56);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  box-sizing: border-box;
}

.v32-modal-card {
  position: relative;
  width: 100%;
  max-width: 360px;
  max-height: 90dvh;
  overflow-y: auto;
  border-radius: 22px;
  padding: 24px 20px 20px;
  background: linear-gradient(180deg, #fffaf2 0%, #fff3e4 100%);
  border: 1px solid rgba(209, 171, 132, 0.5);
  box-shadow: 0 18px 40px rgba(34, 24, 18, 0.22);
  color: #4a3525;
  text-align: center;
  box-sizing: border-box;
}

.v32-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 999px;
  background: rgba(92, 68, 51, 0.08);
  color: #5c4433;
  font-size: 16px;
  cursor: pointer;
}

.v32-modal-art {
  width: 168px;
  height: 168px;
  margin: 4px auto 14px;
  border-radius: 18px;
  overflow: hidden;
  background: #f9ebd8;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(209, 171, 132, 0.35);
}

.v32-modal-art img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 6px;
  box-sizing: border-box;
}

.v32-modal-badge {
  display: inline-block;
  margin-bottom: 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fde4cf;
  color: #9c5624;
  font-size: 12px;
  font-weight: 700;
}

.v32-modal-title {
  margin: 0 0 8px;
  font-size: 19px;
  line-height: 1.35;
  color: #3f2b1d;
}

.v32-modal-desc {
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.6;
  color: #674e3c;
  white-space: pre-line;
}

.v32-summary-box {
  margin: 12px 0 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.78);
  border: 1px dashed rgba(196, 152, 108, 0.55);
  font-size: 13px;
  line-height: 1.6;
  color: #523b2a;
  text-align: left;
}
.v32-summary-box strong { color: #3f2b1d; }

.v32-stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
  margin-top: 8px;
}
.v32-stat-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 9px;
  border-radius: 999px;
  background: #fff6e8;
  border: 1px solid #ecd7b8;
  font-size: 11.5px;
  font-weight: 700;
  color: #6d5a47;
}
.v32-stat-pill b { color: #8a4a12; font-size: 12.5px; }

.v32-primary-btn {
  width: 100%;
  padding: 12px 16px;
  border: none;
  border-radius: 14px;
  background: #d97c43;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
`;

export function injectBabyPhaseStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc?.head || doc.getElementById('v32-baby-phase-styles')) return;
  const style = doc.createElement('style');
  style.id = 'v32-baby-phase-styles';
  style.textContent = BABY_PHASE_UI_CSS;
  doc.head.appendChild(style);
}

export function formatBabyHudLine(state = {}) {
  const week = Math.max(1, Number(state.week ?? 1));
  const rawSeason = String(state.season || seasonName(week) || 'spring').toLowerCase();
  const seasonLabel = SEASON_LABELS[rawSeason] || '봄';
  const babyWeek = Math.max(1, Math.min(BABY_PROLOGUE_END_WEEK, week));
  return `${week} / 52주 · 아기 ${babyWeek}/${BABY_PROLOGUE_END_WEEK}주 · ${seasonLabel}`;
}

/** v4.10.3 — 1~4주차 다음 해금 예고 한 줄 (1주차엔 2주 눈뜸까지, 2~4주차엔 5주 스케줄·동네 오픈만) */
export function babyNextUnlockText(week = 1) {
  const w = Number(week) || 1;
  if (w <= 1) return '다음 해금 · 2주 눈뜸 → 5주 스케줄·동네 오픈';
  return '다음 해금 · 5주 스케줄·동네 오픈';
}

export function applyBabyPhaseUiGuard(state = {}, rootEl = null) {
  const doc = (rootEl && rootEl.ownerDocument) || (typeof document !== 'undefined' ? document : null);
  if (doc) injectBabyPhaseStyles(doc);

  const week = Math.max(1, Number(state.week ?? 1));
  const babyMode = isBabyPhase(week);
  const eyesClosed = babyMode && isEyesClosedWeek(week) && !state.firstEyeOpenDone;

  state.eyesClosed = eyesClosed;

  if (rootEl && typeof rootEl.setAttribute === 'function') {
    rootEl.setAttribute('data-baby-phase', babyMode ? 'true' : 'false');
    rootEl.setAttribute('data-eyes-closed', eyesClosed ? 'true' : 'false');
    rootEl.setAttribute('data-baby-week', String(week));

    const hudEl =
      (rootEl.querySelector && (rootEl.querySelector('.baby-phase-hud-line') || rootEl.querySelector('[data-baby-hud-line]'))) ||
      null;

    if (hudEl) {
      if (!babyMode) {
        hudEl.textContent = '';
      } else {
        const roadWeek = hudEl.querySelector ? hudEl.querySelector('[data-baby-road-week]') : null;
        if (roadWeek) {
          // v4.10.3 — 구조화된 진행 로드맵(주차 라벨 + 진행 막대 + 단계 점 + 다음 해금 예고) 갱신
          roadWeek.textContent = formatBabyHudLine(state);
          const nextEl = hudEl.querySelector('[data-baby-next]');
          if (nextEl) nextEl.textContent = babyNextUnlockText(week);
          const fillEl = hudEl.querySelector('.baby-road-track > i');
          if (fillEl) fillEl.style.width = `${Math.max(2, Math.round((week / 52) * 100))}%`;
          const dots = hudEl.querySelectorAll ? [...hudEl.querySelectorAll('.baby-road-dots i')] : [];
          dots.forEach((d, i) => d.classList.toggle('on', i < Math.min(week, BABY_PROLOGUE_END_WEEK)));
          hudEl.dataset.babyWeek = String(week);
        } else {
          hudEl.textContent = formatBabyHudLine(state);
        }
      }
    }
  }

  return { babyMode, eyesClosed, hudLine: babyMode ? formatBabyHudLine(state) : null };
}

/* =========================================================================
 * 2. 1주차 눈 감은 아기 대사 & 캔버스 오버레이 연출
 *    · v2_rebuild 수채화 스프라이트(happy)의 눈 위치 실측값에 맞춘 좌표:
 *      눈 중심 y = 상자 높이의 23.4%, 좌우 오프셋 = 상자 너비의 ±14.5%
 * ========================================================================= */

export const BABY_QUOTES_WEEK1 = Object.freeze([
  '삐약… 따뜻한 손길이 느껴지는 모양이다.',
  '아직 앞은 안 보이지만 냄새로 다 아는 모양이다.',
  '꼬물꼬물… 어미 품 안이 제일 포근한 모양이다.',
  '삐이… 배고픈 건지 졸린 건지 모르는 눈치다.',
  '손가락 끝에서 어미 젖 냄새가 나는 것 같다.',
]);

export function pickBabyWeek1Quote(rng = Math.random) {
  return BABY_QUOTES_WEEK1[Math.floor(rng() * BABY_QUOTES_WEEK1.length)];
}

/**
 * 캔버스 아기 고양이 위에 감은 눈/꼬물거림 오버레이를 덧그립니다.
 * catBox: { x, y, width, height } — 스프라이트가 실제로 그려진 상자(x 중심 · y 는 발바닥 기준 하단)
 * opts: { blush = true, label = true, intensity = 1 }
 */
export function drawBabyEyesClosedOverlay(ctx, catBox, timeMs = performance.now(), opts = {}) {
  if (!ctx || !catBox || !catBox.width || !catBox.height) return;

  const blush = opts.blush !== false;
  const label = opts.label !== false;
  const intensity = opts.intensity ?? 1;

  const wobbleY = Math.sin(timeMs * 0.0045) * 0.6;
  const wobbleAngle = Math.sin(timeMs * 0.003) * 0.006;

  const cx = catBox.x;
  const cy = catBox.y - catBox.height * (1 - 0.234) + wobbleY;
  const eyeOffsetX = catBox.width * 0.145;
  const eyeR = Math.max(2.6, catBox.width * 0.06);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wobbleAngle);

  // 부드러운 감은 눈 호 (양쪽) — 스프라이트의 감은 눈 곡선 위에 겹쳐 자는 아기 느낌
  ctx.strokeStyle = `rgba(74, 53, 37, ${(0.62 * intensity).toFixed(2)})`;
  ctx.lineWidth = Math.max(1.2, catBox.width * 0.032);
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(dir * eyeOffsetX, 0, eyeR, 0.16 * Math.PI, 0.84 * Math.PI, false);
    ctx.stroke();
  }

  // 포근한 볼 홍조
  if (blush) {
    ctx.fillStyle = `rgba(244, 152, 146, ${(0.3 * intensity).toFixed(2)})`;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * (eyeOffsetX + catBox.width * 0.075), eyeR * 1.85, eyeR * 1.25, eyeR * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 꼬물… 💤 표시
  if (label) {
    const pulse = 0.55 + 0.35 * Math.sin(timeMs * 0.005);
    ctx.fillStyle = `rgba(120, 92, 66, ${pulse.toFixed(2)})`;
    ctx.font = `600 ${Math.max(9, Math.round(catBox.height * 0.125))}px -apple-system, "Apple SD Gothic Neo", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('꼬물… 💤', 0, -catBox.height * 0.235);
  }

  ctx.restore();
}

/* =========================================================================
 * 3. 아기 시절 돌봄 3종 (먹기 · 만지기 · 자기) 감성 텍스트 & 음성 연결
 *    · 원문 키 milk/pet/nap ↔ baby_prologue_loop 의 feed/touch/sleep 매핑
 * ========================================================================= */

export const BABY_CARE_ACTIONS = Object.freeze({
  milk: {
    key: 'milk',
    actionId: 'feed',
    label: '어미젖 꾹꾹이',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'kitten_mew',
    quotes: [
      '챱챱… 어미젖이 입가에 묻었어요.',
      '작은 앞발로 어미 품을 꾹꾹 누르며 젖을 먹어요.',
      '배가 동글동글해져서 기분이 좋아졌어요!',
    ],
    statSeed: { stamina: 2, bond: 2 },
  },
  pet: {
    key: 'pet',
    actionId: 'touch',
    label: '손가락 쭙쭙이',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'purr',
    quotes: [
      '쭙쭙… 손가락을 꽉 잡고 놓지 않으려 해요.',
      '작은 골골송이 손끝으로 잔잔하게 전해져요.',
      '따뜻한 손길에 귀를 쫑긋거리며 기대요.',
    ],
    statSeed: { bond: 3, obedience: 1 },
  },
  nap: {
    key: 'nap',
    actionId: 'sleep',
    label: '어미 그루밍 재우기',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'purr',
    quotes: [
      '어미의 혀길에 새근새근 깊은 낮잠에 빠졌어요.',
      '작은 앞발을 얼굴에 대고 꼼지락거리다 잠들었어요.',
      '꿈속에서도 맛있는 걸 먹는지 입을 오물거려요.',
    ],
    statSeed: { stamina: 3, curiosity: 1 },
  },
  // v3.2.1 — 2~4주차 첫 개안 후 해금: 형제들이랑 놀기 (touch 70% + sleep 30% 가중치는 엔진·미니게임 모듈이 반영)
  play: {
    key: 'play',
    actionId: 'sibling_play',
    label: '형제들이랑 놀기',
    voiceKey: 'kitten_mew',
    fallbackVoice: 'purr',
    quotes: [
      '형제들이랑 신나게 뒹굴었어요!',
      '꼬리를 바짝 세우고 아장아장 뛰어놀았어요.',
      '형제들과 엉켜 구르며 웃음꽃이 피었어요!',
    ],
    statSeed: { bond: 2, curiosity: 2, wild: 2 },
  },
});

export const CARE_KEY_TO_ACTION = Object.freeze({
  feed: 'milk',
  touch: 'pet',
  sleep: 'nap',
  milk: 'milk',
  pet: 'pet',
  nap: 'nap',
  sibling_play: 'play',
  sibling: 'play',
  play_siblings: 'play',
  play: 'play',
});

export function ensureBabyCareState(state = {}) {
  ensureBabyPrologueState(state);
  return state.babyCareCounts;
}

/** 돌봄 1회의 감성 대사·음성 키 (엔진의 babyCare() 가 호출) */
export function babyCareQuote(actionIdOrKey, rng = Math.random) {
  const key = CARE_KEY_TO_ACTION[actionIdOrKey] || actionIdOrKey;
  const action = BABY_CARE_ACTIONS[key];
  if (!action) return null;
  const quote = action.quotes[Math.floor(rng() * action.quotes.length)];
  return { actionKey: action.key, actionId: action.actionId, label: action.label, quote, voiceKey: action.voiceKey, fallbackVoice: action.fallbackVoice };
}

/**
 * 원문 모듈과 동일한 돌봄 실행 커리큘럼(횟수 누적 + 감성 대사).
 * v2_rebuild 엔진은 baby_prologue_loop.performBabyCareAction 으로 카운트·주간 전환을 처리하고
 * 이 모듈의 babyCareQuote 로 대사·음성을 붙인다. 이 함수는 독립 호출용으로 남겨 둔다.
 */
export function performBabyCareAction(state = {}, actionKey, { rng = Math.random, playVoice = null, onQuote = null } = {}) {
  const action = BABY_CARE_ACTIONS[actionKey];
  if (!action) return null;
  ensureBabyPrologueState(state);
  const counts = state.babyCareCounts;
  counts[action.actionId] = (counts[action.actionId] ?? 0) + 1;

  for (const [statKey, delta] of Object.entries(action.statSeed)) {
    state.babySeedStats[statKey] = (state.babySeedStats[statKey] ?? 0) + delta;
  }

  const quote = action.quotes[Math.floor(rng() * action.quotes.length)];
  if (typeof playVoice === 'function') playVoice(action.voiceKey, { fallback: action.fallbackVoice });
  if (typeof onQuote === 'function') onQuote(quote, action);

  return { actionKey, actionId: action.actionId, label: action.label, quote, voiceKey: action.voiceKey, count: counts[action.actionId] };
}

/* =========================================================================
 * 4. 2주차 첫 눈뜸 심쿵 컷신 & 전용 앨범 해금
 * ========================================================================= */

export const OPEN_EYES_CUTSCENE = Object.freeze({
  id: 'baby_open_eyes_week2',
  albumId: 'album_first_eye_open',
  badge: '2주차 · 소중한 첫 순간',
  title: '드디어 두 눈을 떴어요!',
  description: '감겨 있던 작은 눈꺼풀이 천천히 열렸어요.\n세상에 처음 본 건 당신이에요.',
  buttonText: '첫 눈맞춤 기억하기',
});

export function triggerOpenEyesCutsceneIfNeeded(
  state = {},
  {
    getLockedBreed = null,
    resolveBreedArtUrl = null,
    unlockAlbumAndOpen = null,
    playVoice = null,
    mountEl = typeof document !== 'undefined' ? document.body : null,
    onClose = null,
  } = {}
) {
  ensureBabyPrologueState(state);
  const week = Number(state.week ?? 1);

  if (week < 2 || state.storyFlags.openedEyesCutsceneShown) return { triggered: false };
  if (!mountEl) return { triggered: false };

  state.eyesClosed = false;
  state.firstEyeOpenDone = true;
  state.storyFlags.babyFirstEyeOpen = true;
  state.storyFlags.openedEyesCutsceneShown = true;

  const breed = typeof getLockedBreed === 'function' ? getLockedBreed(state) : state.breed || state.lockedBreed || 'cheese';
  const albumEntryId = OPEN_EYES_CUTSCENE.albumId;
  const artUrl = typeof resolveBreedArtUrl === 'function' ? resolveBreedArtUrl(breed, 'baby_open_eyes') : null;

  // 전용 앨범 카드 해금 (+ 앨범 목록에 새 사진으로 표시)
  state.albumUnlocked = Array.isArray(state.albumUnlocked) ? state.albumUnlocked : [];
  if (!state.albumUnlocked.includes(albumEntryId)) state.albumUnlocked.push(albumEntryId);
  state.recentAlbumIds = Array.isArray(state.recentAlbumIds) ? state.recentAlbumIds.slice() : [];
  if (!state.recentAlbumIds.includes(albumEntryId)) state.recentAlbumIds.push(albumEntryId);
  state.recentAlbumIds = state.recentAlbumIds.slice(-10);

  if (typeof playVoice === 'function') playVoice('kitten_mew', { fallback: 'kitten_mew' });

  injectBabyPhaseStyles(mountEl.ownerDocument || document);

  const backdrop = document.createElement('div');
  backdrop.className = 'v32-modal-backdrop v32-open-eyes-backdrop';
  backdrop.setAttribute('data-v32-open-eyes', '1');
  backdrop.setAttribute('data-album-id', albumEntryId);
  backdrop.innerHTML = `
    <div class="v32-modal-card" role="dialog" aria-modal="true" aria-label="첫 눈뜸">
      <button type="button" class="v32-modal-close" aria-label="닫기">✕</button>
      <span class="v32-modal-badge">${OPEN_EYES_CUTSCENE.badge}</span>
      <div class="v32-modal-art">
        ${artUrl ? `<img src="${artUrl}" alt="처음 눈을 뜬 아기 고양이" />` : '<span style="font-size:52px;">🐱✨</span>'}
      </div>
      <h3 class="v32-modal-title">${OPEN_EYES_CUTSCENE.title}</h3>
      <p class="v32-modal-desc">${OPEN_EYES_CUTSCENE.description}</p>
      <button type="button" class="v32-primary-btn v32-open-eyes-btn">${OPEN_EYES_CUTSCENE.buttonText}</button>
    </div>
  `;

  const closeModal = () => {
    if (!backdrop.isConnected) return;
    backdrop.remove();
    if (typeof unlockAlbumAndOpen === 'function') unlockAlbumAndOpen(albumEntryId, { breed, stage: 'baby', title: '세상에 처음 본 당신' });
    if (typeof onClose === 'function') onClose({ albumEntryId, breed });
  };

  backdrop.querySelector('.v32-modal-close')?.addEventListener('click', closeModal);
  backdrop.querySelector('.v32-open-eyes-btn')?.addEventListener('click', closeModal);
  mountEl.appendChild(backdrop);

  return { triggered: true, albumEntryId, breed };
}

/* =========================================================================
 * 5. 5주차 성장 전환 리포트 모달
 * ========================================================================= */

const CARE_SUMMARY_COPY = Object.freeze({
  feed: { highlight: '어미젖을 제일 많이 꾹꾹 먹었어요' },
  touch: { highlight: '손가락 쭙쭙이와 쓰다듬기를 제일 많이 해줬어요' },
  sleep: { highlight: '어미 그루밍으로 포근하게 재워줬어요' },
});

/** 1~4주 돌봄 요약 + 실제 부여된 기질·첫 육성 스탯 (graduateBabyToJuvenile 결과가 단일 원본) */
export function summarizeBabyCareAndTrait(state = {}) {
  ensureBabyPrologueState(state);
  const counts = { ...state.babyCareCounts };
  const grad = state.babyGraduation;

  if (grad && grad.initialStats) {
    return {
      topCareKey: grad.topCareKey,
      counts,
      ratios: grad.ratios,
      highlightText: grad.highlightText || CARE_SUMMARY_COPY[grad.topCareKey]?.highlight || '',
      traitLabel: grad.temperament?.label || '애교쟁이',
      temperament: grad.temperament || TEMPERAMENTS.affectionate,
      initialStats: { ...grad.initialStats },
    };
  }

  const { ratios, initialStats } = computeBabyInitialStats(counts);
  const { temperament, topCareKey } = resolveBabyTemperament(counts);
  return {
    topCareKey,
    counts,
    ratios,
    highlightText: CARE_SUMMARY_COPY[topCareKey]?.highlight || temperament.highlight,
    traitLabel: temperament.label,
    temperament,
    initialStats,
  };
}

export function renderWeek5GraduationModal(
  state = {},
  {
    getLockedBreed = null,
    resolveBreedArtUrl = null,
    mountEl = typeof document !== 'undefined' ? document.body : null,
    onConfirm = null,
    onClose = null,
  } = {}
) {
  ensureBabyPrologueState(state);
  const week = Number(state.week ?? 1);

  if (week < GRADUATION_WEEK || state.storyFlags.week5GraduatedShown || !state.babyGraduated) return { rendered: false };
  if (!mountEl) return { rendered: false };

  state.storyFlags.week5GraduatedShown = true;
  state.eyesClosed = false;

  const summary = summarizeBabyCareAndTrait(state);
  const breed = typeof getLockedBreed === 'function' ? getLockedBreed(state) : state.breed || state.lockedBreed || 'cheese';
  const artUrl = typeof resolveBreedArtUrl === 'function' ? resolveBreedArtUrl(breed, 'juvenile_idle') : null;
  const st = summary.initialStats;

  injectBabyPhaseStyles(mountEl.ownerDocument || document);

  const backdrop = document.createElement('div');
  backdrop.className = 'v32-modal-backdrop v32-graduation-backdrop';
  backdrop.setAttribute('data-v32-graduation-modal', '1');
  backdrop.setAttribute('data-temperament', summary.temperament.id || '');
  backdrop.setAttribute('data-care-top', summary.topCareKey || '');
  backdrop.setAttribute('data-stat-obedience', String(st.obedience));
  backdrop.setAttribute('data-stat-wild', String(st.wild));
  backdrop.setAttribute('data-stat-curiosity', String(st.curiosity));
  backdrop.setAttribute('data-stat-bond', String(st.bond));
  backdrop.setAttribute('data-stat-stamina', String(st.stamina));
  backdrop.setAttribute('data-stat-mood', String(st.mood));
  backdrop.innerHTML = `
    <div class="v32-modal-card" role="dialog" aria-modal="true" aria-label="5주차 성장 전환 리포트">
      <button type="button" class="v32-modal-close" aria-label="닫기">✕</button>
      <span class="v32-modal-badge">5주차 · 아기 시절 졸업</span>
      <div class="v32-modal-art">
        ${artUrl ? `<img src="${artUrl}" alt="자라난 꼬마 고양이" />` : '<span style="font-size:52px;">🐾🎉</span>'}
      </div>
      <h3 class="v32-modal-title">어엿한 꼬마 고양이로 자랐어요!</h3>
      <p class="v32-modal-desc">1~4주 동안의 다정한 돌봄 덕분에\n이제 본격적인 스케줄 육성을 시작할 수 있어요.</p>
      <div class="v32-summary-box" data-v32-graduation-summary="1">
        <div><strong>돌봄 기억:</strong> ${summary.highlightText}</div>
        <div><strong>결정된 기질:</strong> ${summary.traitLabel} — ${summary.temperament.description || ''}</div>
        <div class="v32-stat-grid">
          <div class="v32-stat-pill" data-grad-stat="obedience"><span>순응</span><b>${st.obedience}</b></div>
          <div class="v32-stat-pill" data-grad-stat="wild"><span>야생</span><b>${st.wild}</b></div>
          <div class="v32-stat-pill" data-grad-stat="curiosity"><span>호기심</span><b>${st.curiosity}</b></div>
          <div class="v32-stat-pill" data-grad-stat="bond"><span>유대감</span><b>${st.bond}</b></div>
          <div class="v32-stat-pill" data-grad-stat="stamina"><span>체력</span><b>${st.stamina}</b></div>
          <div class="v32-stat-pill" data-grad-stat="mood"><span>기분</span><b>${st.mood}</b></div>
        </div>
      </div>
      <button type="button" class="v32-primary-btn v32-graduation-btn">본격 육성 시작하기</button>
    </div>
  `;

  let closed = false;
  const finish = (how) => {
    if (closed) return;
    closed = true;
    backdrop.remove();
    applyBabyPhaseUiGuard(state, mountEl);
    const info = { summary, breed, how };
    if (how === 'confirm' && typeof onConfirm === 'function') onConfirm(info);
    if (typeof onClose === 'function') onClose(info);
  };

  backdrop.querySelector('.v32-modal-close')?.addEventListener('click', () => finish('close'));
  backdrop.querySelector('.v32-graduation-btn')?.addEventListener('click', () => finish('confirm'));
  mountEl.appendChild(backdrop);

  return { rendered: true, summary, breed };
}

export default {
  BABY_PHASE_MAX_WEEK,
  GRADUATION_WEEK,
  BABY_PHASE_UI_CSS,
  BABY_QUOTES_WEEK1,
  BABY_CARE_ACTIONS,
  OPEN_EYES_CUTSCENE,
  isBabyPhase,
  isEyesClosedWeek,
  isBabyEyesClosed,
  injectBabyPhaseStyles,
  formatBabyHudLine,
  babyNextUnlockText,
  applyBabyPhaseUiGuard,
  pickBabyWeek1Quote,
  drawBabyEyesClosedOverlay,
  babyCareQuote,
  ensureBabyCareState,
  performBabyCareAction,
  triggerOpenEyesCutsceneIfNeeded,
  summarizeBabyCareAndTrait,
  renderWeek5GraduationModal,
};
