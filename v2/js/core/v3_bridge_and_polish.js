// 〈길냥이 메이커 2.0〉 v3.0 — 프린세스 메이커식 육성 루프 ↔ v2_rebuild 자산 통합 브리지 & 폴리시
// (대선(@daeseon9) 님 비서 모듈 v3_bridge_and_polish.js 원문을 v2_rebuild 실제 에셋·상태 구조에 맞춰 적용)
//
//  1) 실플레이 피드백 5건 보장
//     · 새 앨범 이미지 해금 → 방금 얻은 새 사진으로 즉시 포커스/오픈(unlockAlbumAndOpen · openAlbumFocus)
//     · 모든 모달·상점·도감·팝업 닫기(✕) 버튼 우상단 동일 위치(12px·12px) 통일(installUnifiedCloseUI)
//     · 한 회차 품종 100% 고정(getLockedBreed 재사용) & 직전 3턴 배경·고양이 포즈 반복 금지(resolveNonRepeatingScene)
//     · 4주 간격 순차 해금 · 성장 단계별 난이도·보상 상승(pm_schedule_loop.js)
//  2) 오디오 브리지(BGM 장면 6 · 고양이 음성 7종) · 계절 품평회(봄/여름/가을/겨울) · 문구 정규화 · 상단 비간섭 토스트
import { seasonOf } from './store.js';
import { BREED_SPRITE_PREFIX, getLockedBreed as guardLockedBreed, normalizeSeasonKey } from './breed_lock_guard.js';
import { polishGameText, showSafeToast } from './polish_and_unique_events.js';
import { breedById } from '../data/breeds.js';
// v3.6 — 품평회 등급 규칙(동상 추가 · 번개 건너뛰기 최대 동상) 단일 소스
import { evaluateContestResultV36, CONTEST_RULES_V36 } from './v36_balance_and_cleanup.js';

/* =========================================================================
 * 1. 자산 매니페스트 브리지 (v2_rebuild 실제 파일 경로)
 * ========================================================================= */

export const BGM_SCENES = Object.freeze({
  spring: 'spring',
  summer: 'summer',
  autumn: 'autumn',
  winter: 'winter',
  contest: 'playful',
  home: 'home',
});

export const CAT_VOICES = Object.freeze({
  meow: 'assets/voices/meow.mp3',
  purr: 'assets/voices/purr.mp3',
  chatter: 'assets/voices/chatter.mp3',
  growl: 'assets/voices/growl.mp3',
  grumble: 'assets/voices/grumble.mp3',
  kitten_mew: 'assets/voices/kitten_mew.mp3',
  hiss: 'assets/voices/hiss.mp3',
});

/** v3 계절 품평회 4종 — 12·24·36·48주(각 계절 마지막 달)에 열린다 */
export const SEASON_CONTESTS = Object.freeze({
  spring: {
    id: 'contest_spring',
    season: 'spring',
    week: 12,
    emoji: '🌸',
    title: '봄꽃 골목 품평회',
    focusStats: ['bond', 'curiosity'],
    bgKey: 'bg_cherry_night',
  },
  summer: {
    id: 'contest_summer',
    season: 'summer',
    week: 24,
    emoji: '🌊',
    title: '여름 밤 야생 대항전',
    focusStats: ['wild', 'stamina'],
    bgKey: 'bg_alley_summer',
  },
  autumn: {
    id: 'contest_autumn',
    season: 'autumn',
    week: 36,
    emoji: '🍁',
    title: '가을 달빛 재롱잔치',
    focusStats: ['obedience', 'curiosity'],
    bgKey: 'bg_alley_autumn',
  },
  winter: {
    id: 'contest_winter',
    season: 'winter',
    week: 48,
    emoji: '❄️',
    title: '겨울 온기 종합 품평회',
    focusStats: ['bond', 'obedience', 'stamina'],
    bgKey: 'bg_alley_winter',
  },
});

export const CONTEST_WEEKS = Object.freeze([12, 24, 36, 48]);

export function contestForWeek(week = 1) {
  const w = Math.max(1, Math.floor(Number(week) || 1));
  if (!CONTEST_WEEKS.includes(w)) return null;
  const season = seasonOf(w).id;
  return SEASON_CONTESTS[season] || null;
}

export function contestForSeason(season = 'spring') {
  return SEASON_CONTESTS[normalizeSeasonKey(season)] || SEASON_CONTESTS.spring;
}

const CONTEST_STAT_LABEL = { obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대감', stamina: '체력' };

/** 품평회 점수·등급·보상 계산(순수 함수) — v3.6: 동상 추가 · 번개 건너뛰기(skippedWeek) 주차는 최대 동상 */
export function evaluateContest(state, season = null, options = {}) {
  const seasonKey = normalizeSeasonKey(season || seasonOf(state?.week || 1).id);
  const contest = SEASON_CONTESTS[seasonKey];
  const stats = state?.stats || {};
  const parts = contest.focusStats.map((key) => {
    const raw = Number(stats[key] ?? 0);
    // 체력은 0~100 스케일이라 500 스케일 성장 스탯과 비교 가능하게 ×3
    const weighted = key === 'stamina' ? raw * 3 : raw;
    return { key, label: CONTEST_STAT_LABEL[key] || key, raw: Math.round(raw), weighted: Math.round(weighted) };
  });
  const score = parts.reduce((sum, p) => sum + p.weighted, 0);
  const skippedWeek = Boolean(options && (options.skippedWeek || options.skipped || options.lightningSkipped));
  const graded = evaluateContestResultV36({ rawScore: score, skipped: skippedWeek });
  const rank = graded.rankLabel;
  const rewardCoins = rank === '금상' ? 20 : rank === '은상' ? 12 : rank === '동상' ? 9 : 6;
  const title = {
    id: `title_contest_${seasonKey}`,
    name: `${contest.title} ${rank}`,
  };
  return {
    contestId: contest.id,
    season: seasonKey,
    title: contest.title,
    emoji: contest.emoji,
    bgKey: contest.bgKey,
    focusStats: contest.focusStats,
    parts,
    score,
    rank,
    rankKey: graded.rank,
    skippedWeek,
    cappedBySkip: graded.cappedBySkip,
    bronzeMinScore: CONTEST_RULES_V36.bronzeMinScore,
    rewardCoins,
    titleReward: rank === '금상' ? title : null,
    rankTitle: title,
  };
}

/* =========================================================================
 * 2. 문구 정규화 · 상단 비간섭 토스트 · 개발용 ID 노출 0
 * ========================================================================= */

const RAW_ID_LABELS = Object.freeze({
  evt_catgrass_planted: '아지트 캣그라스 화분 심기',
  evt_first_kneading: '첫 꾹꾹이 교감 순간',
  evt_healing_kneading: '위로의 밤 꾹꾹이',
  evt_slow_blink_kiss: '따뜻한 눈키스 인사',
  evt_butt_pat_secret: '꼬리 물음표 궁디팡팡 반응',
  evt_silver_mane: '전설의 길냥이 〈은빛 갈기〉 조우',
  evt_bella: '산책 나온 집냥이 〈벨라〉 조우',
});

export function polishText(input = '') {
  if (input == null) return '';
  const raw = String(input).trim();
  if (RAW_ID_LABELS[raw]) return RAW_ID_LABELS[raw];
  if (/^(evt|ach|end|quest|cut|bg|bgm)_/i.test(raw)) return '특별한 골목 이야기 해금';
  return polishGameText(raw);
}

export function showTopNonBlockingToast(message, { durationMs = 2000 } = {}) {
  return showSafeToast(polishText(message), { durationMs });
}

/* =========================================================================
 * 3. 한 회차 품종 100% 고정 · 직전 3턴 배경/고양이 포즈 반복 금지
 * ========================================================================= */

export function getLockedBreed(state = {}) {
  return guardLockedBreed(state);
}

/** 스케줄 슬롯/결산 연출용 실제 존재하는 배경 풀 (v2_rebuild assets/art/bg) */
const SCHEDULE_BG_POOLS = {
  hunt: (s) => ['bg_lot_morning', 'bg_lot_hunt', 'bg_alley_' + s, 'bg_lot_afternoon', 'bg_lot_night'],
  patrol: (s) => ['bg_alley_' + s, 'bg_roof_morning', 'bg_roof_afternoon', 'bg_lot_night', 'bg_roof_night'],
  social: (s) => ['bg_conv_morning', 'bg_conv_afternoon', 'bg_conv_night', 'bg_alley_' + s],
  train: (s) => ['bg_alley_' + s, 'bg_alley_morning', 'bg_alley_afternoon', 'bg_roof_morning'],
  rest: (s) => ['bg_alley_' + s, 'bg_alley_night', 'bg_rooftop_night', 'bg_roof_night'],
  event: (s) => ['bg_alley_' + s, 'bg_alley_afternoon', 'bg_alley_morning', 'bg_alley_night'],
  settle: (s) => ['bg_alley_' + s, 'bg_alley_night', 'bg_rooftop_night', 'bg_roof_night'],
  contest: (s) => ['bg_cherry_night', 'bg_alley_summer', 'bg_alley_autumn', 'bg_alley_winter'].filter(Boolean),
};

const CAT_CUT_POOL = {
  hunt: ['hunt', 'jump', 'happy', 'angry', 'hungry'],
  patrol: ['jump', 'angry', 'hunt', 'happy', 'sleepy'],
  social: ['happy', 'jump', 'sleepy', 'hungry', 'angry'],
  train: ['happy', 'sleepy', 'jump', 'hungry', 'angry'],
  rest: ['sleepy', 'happy', 'hungry', 'jump', 'angry'],
  event: ['happy', 'hunt', 'sleepy', 'jump', 'angry', 'hungry'],
  settle: ['happy', 'sleepy', 'hungry', 'jump'],
  contest: ['happy', 'jump', 'angry', 'hunt'],
};

/**
 * 직전 3턴과 같은 배경·고양이 포즈가 반복되지 않게 고른다.
 *  · 품종은 state.breed(고정)만 사용 — 타 품종 스프라이트 금지
 *  · state.recentVisualKeys 에 최근 3턴(bg 3 + cut 3)을 남긴다
 */
export function resolveNonRepeatingScene(state = {}, { context = 'event', slotIndex = 0 } = {}) {
  const breed = getLockedBreed(state);
  const season = seasonOf(state.week || 1).id;
  const ctx = SCHEDULE_BG_POOLS[context] ? context : 'event';
  if (!Array.isArray(state.recentVisualKeys)) state.recentVisualKeys = [];
  const recent = state.recentVisualKeys;
  const recentBgs = recent.filter((k) => k.startsWith('bg:')).map((k) => k.slice(3));
  const recentCuts = recent.filter((k) => k.startsWith('cut:')).map((k) => k.slice(4));
  const bgPool = SCHEDULE_BG_POOLS[ctx](season);
  const cutPool = CAT_CUT_POOL[ctx] || CAT_CUT_POOL.event;
  const w = Number(state.week || 1) || 1;
  const forcedContest = ctx === 'contest' ? SEASON_CONTESTS[season]?.bgKey : null;

  let bgKey = forcedContest || bgPool.find((k) => !recentBgs.includes(k));
  if (!bgKey) bgKey = bgPool[(w + slotIndex) % bgPool.length];
  let cut = cutPool.find((c) => !recentCuts.includes(c));
  if (!cut) cut = cutPool[(w + slotIndex) % cutPool.length];

  const nextRecent = [`bg:${bgKey}`, `cut:${cut}`, ...recent.filter((k) => k !== `bg:${bgKey}` && k !== `cut:${cut}`)].slice(0, 6);
  state.recentVisualKeys = nextRecent;

  const prefix = BREED_SPRITE_PREFIX[breed] || 'cheese';
  return {
    mode: 'watercolor_webp',
    breed,
    breedLabel: breedById(breed).label,
    season,
    context: ctx,
    slotIndex,
    bgKey,
    bgSrc: `assets/art/bg/${bgKey}.webp`,
    cut,
    spriteSrc: `assets/sprites/${prefix}_${cut}.webp`,
  };
}

/* =========================================================================
 * 4. 새 앨범 획득 → 방금 얻은 사진으로 즉시 포커스/오픈
 * ========================================================================= */

export function unlockAlbumAndOpen(state, albumEntry, uiHooks = {}) {
  if (!albumEntry || !albumEntry.id) return null;
  const lockedBreed = getLockedBreed(state);
  const normalizedEntry = {
    ...albumEntry,
    breed: lockedBreed,
    title: polishText(albumEntry.title || '추억의 한 장'),
    caption: polishText(albumEntry.caption || ''),
    acquiredWeek: state.week ?? 1,
  };
  if (!Array.isArray(state.recentAlbumIds)) state.recentAlbumIds = [];
  // 가장 마지막에 얻은 사진이 배열 끝 → 앨범 화면이 그 사진에 포커스한다
  state.recentAlbumIds = state.recentAlbumIds.filter((id) => id !== albumEntry.id).concat(albumEntry.id).slice(-10);
  if (typeof uiHooks.openAlbumModal === 'function') {
    uiHooks.openAlbumModal({ focusAlbumId: albumEntry.id, focusIds: [albumEntry.id], highlightNew: true, entry: normalizedEntry });
  }
  return { entry: normalizedEntry, focusIds: [albumEntry.id] };
}

/** 지금 가장 최근에 얻은 앨범 id (recentAlbumIds 끝) */
export function getNewestAlbumFocusId(state = {}) {
  const ids = Array.isArray(state.recentAlbumIds) ? state.recentAlbumIds : [];
  return ids.length ? ids[ids.length - 1] : null;
}

export function openAlbumFocus(shell, focusIds = null) {
  if (!shell || !shell.engine) return;
  const ids = Array.isArray(focusIds) && focusIds.length ? focusIds.slice() : (shell.engine.state.recentAlbumIds || []).slice();
  shell.mount('album', { focusIds: ids, focusNewest: true });
}

/* =========================================================================
 * 5. 오디오 브리지 (BGM 장면 6 · 고양이 음성 7종)
 * ========================================================================= */

export function createAudioBridge() {
  const audio = () => (typeof window !== 'undefined' && window.CM && window.CM.audio) || null;
  return {
    playSeasonBgm(seasonOrContestKey = 'spring', { force = false } = {}) {
      const key = seasonOrContestKey === 'contest' ? 'contest' : normalizeSeasonKey(seasonOrContestKey);
      const scene = BGM_SCENES[key] || 'spring';
      const a = audio();
      if (a && typeof a.setScene === 'function') {
        if (force || a.scene !== scene) a.setScene(scene);
      }
      return scene;
    },
    playCatVoice(voiceKey = 'meow') {
      const key = CAT_VOICES[voiceKey] ? voiceKey : 'meow';
      const vol = 0.8;
      import('../minigames/cat_voices.js')
        .then((m) => m.playCatVoice(key, { volume: vol, muted: false }))
        .catch(() => {});
      return CAT_VOICES[key];
    },
  };
}

/* =========================================================================
 * 6. 모든 모달·상점·도감·팝업 닫기(✕) 버튼 우상단 동일 위치 통일
 * ========================================================================= */

const UNIFIED_CLOSE_CSS = `
.v3-unified-close {
  position: absolute !important;
  top: 12px !important;
  right: 12px !important;
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  max-width: 40px !important;
  border-radius: 50% !important;
  border: 1.5px solid #d8c3a0 !important;
  background: rgba(255, 250, 240, 0.96) !important;
  color: #4e3a28 !important;
  font-size: 20px !important;
  font-weight: 800 !important;
  line-height: 1 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
  margin: 0 !important;
  cursor: pointer !important;
  z-index: 60 !important;
  box-shadow: 0 2px 8px rgba(90, 65, 35, 0.22) !important;
}
.v3-unified-close:active { transform: scale(0.94); background: #f6e6cb !important; }
.v3-close-host > .sheet-head,
.v3-close-host > .acc-head,
.v3-close-host > .cd-header,
.v3-close-host > .jb-head,
.v3-close-host > .iap-head,
.v3-close-host > .set-head,
.v3-close-host > .sbk-head,
.v3-close-host > .crf-head,
.v3-close-host > .sfu-head,
.v3-close-host > .cpn-head,
.v3-close-host > .sc-care-header,
.v3-close-host > header:first-child { padding-right: 58px !important; }
`;

const CLOSE_CLASS_SELECTOR = [
  '.sheet-x-btn',
  '[data-sheet-x]',
  '.acc-close',
  '.cd-close',
  '.jb-close',
  '.tb-close',
  '.rm-close',
  '.cpn-close',
  '.sfu-close',
  '.set-close',
  '.sbk-close',
  '.iap-close',
  '.crf-close',
  '.sc-drawer-close',
  '.sc-care-close',
  '.v3-close',
].join(',');

const PANEL_SELECTOR = [
  '.v2-sheet-panel',
  '.sheet',
  '.sc-care-sheet',
  '.sc-drawer-panel',
  '.acc-sheet',
  '.cd-sheet',
  '.jb-panel',
  '.tb-board',
  '.rm-sheet',
  '.cpn-sheet',
  '.sfu-sheet',
  '.set-sheet',
  '.sbk-sheet',
  '.iap-sheet',
  '.crf-sheet',
  '.v3-schedule-sheet',
  '.v3-contest-sheet',
  '.v3-slot-card',
].join(',');

export function injectV3BridgeStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || doc.getElementById('v3-bridge-style')) return;
  const style = doc.createElement('style');
  style.id = 'v3-bridge-style';
  style.textContent = UNIFIED_CLOSE_CSS;
  doc.head.appendChild(style);
}

function isCloseGlyphButton(btn) {
  return /^[✕×]$/.test((btn.textContent || '').trim());
}

/** 한 패널 안의 ✕ 닫기 버튼을 우상단 단일 버튼(.v3-unified-close)으로 정리 */
export function enforceModalCloseButton(panel, doc = typeof document !== 'undefined' ? document : null) {
  if (!panel || !doc) return null;
  injectV3BridgeStyles(doc);
  const panels = [panel, ...panel.querySelectorAll(PANEL_SELECTOR)];
  for (const host of panels) {
    host.classList.add('v3-close-host');
    try {
      if (doc.defaultView && doc.defaultView.getComputedStyle(host).position === 'static') host.style.position = 'relative';
    } catch (e) {
      if (!host.style.position) host.style.position = 'relative';
    }
    const buttons = Array.from(host.querySelectorAll('button')).filter(
      (b) => !b.closest('.v3-unified-close') && (b.matches(CLOSE_CLASS_SELECTOR) || isCloseGlyphButton(b))
    );
    if (!buttons.length) continue;
    const keep = buttons.find((b) => b.matches('.sheet-x-btn, [data-sheet-x]')) || buttons[0];
    for (const b of buttons) {
      if (b !== keep) b.remove();
    }
    keep.classList.add('v3-unified-close');
    keep.setAttribute('aria-label', keep.getAttribute('aria-label') || '닫기');
    keep.setAttribute('data-v3-unified-close', '1');
    // 다른 시트 스타일(sheet_kit 의 10px 등)을 누르고, 패널 테두리를 보정해 바깥 기준 우상단 12px·40px 동일 위치로 고정
    let bt = 0;
    let bl = 0;
    try {
      bt = host.clientTop || 0;
      bl = host.clientLeft || 0;
    } catch (e) {
      /* 무시 */
    }
    keep.style.setProperty('top', `${Math.max(0, 12 - bt)}px`, 'important');
    keep.style.setProperty('right', `${Math.max(0, 12 - bl)}px`, 'important');
    keep.style.setProperty('width', '40px', 'important');
    keep.style.setProperty('height', '40px', 'important');
  }
  return panel.querySelector('.v3-unified-close');
}

let closeObserverInstalled = false;
let closeObserverTimer = null;

/** 문서 전체의 모달·팝업이 열릴 때마다 닫기 버튼을 우상단 동일 위치로 정리 */
export function unifyCloseButtons(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !doc.body) return;
  injectV3BridgeStyles(doc);
  const hosts = new Set();
  doc.querySelectorAll(CLOSE_CLASS_SELECTOR).forEach((btn) => {
    const host = btn.closest(PANEL_SELECTOR);
    if (host) hosts.add(host);
  });
  doc.querySelectorAll(PANEL_SELECTOR).forEach((panel) => {
    if (Array.from(panel.querySelectorAll('button')).some((b) => b.matches(CLOSE_CLASS_SELECTOR) || isCloseGlyphButton(b))) hosts.add(panel);
  });
  hosts.forEach((host) => {
    // 바깥 패널(예: .sheet)만 있고 닫기 버튼이 바로 밑에 없으면 건너뛴다
    if (!Array.from(host.querySelectorAll('button')).some((b) => b.matches(CLOSE_CLASS_SELECTOR) || isCloseGlyphButton(b))) return;
    enforceModalCloseButton(host, doc);
  });
}

export function installUnifiedCloseUI(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !doc.body || closeObserverInstalled) return;
  closeObserverInstalled = true;
  injectV3BridgeStyles(doc);
  unifyCloseButtons(doc);
  try {
    const obs = new MutationObserver(() => {
      clearTimeout(closeObserverTimer);
      closeObserverTimer = setTimeout(() => unifyCloseButtons(doc), 30);
    });
    obs.observe(doc.body, { childList: true, subtree: true });
  } catch (e) {
    /* MutationObserver 미지원 무시 */
  }
}

/** 새 닫기 버튼을 직접 만들 때 쓰는 헬퍼 */
export function makeUnifiedCloseButton(onClose, doc = typeof document !== 'undefined' ? document : null) {
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'v3-close v3-unified-close';
  btn.setAttribute('aria-label', '닫기');
  btn.title = '닫기';
  btn.textContent = '✕';
  btn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (typeof onClose === 'function') onClose();
  });
  return btn;
}

export default {
  BGM_SCENES,
  CAT_VOICES,
  SEASON_CONTESTS,
  CONTEST_WEEKS,
  contestForWeek,
  contestForSeason,
  evaluateContest,
  polishText,
  showTopNonBlockingToast,
  getLockedBreed,
  resolveNonRepeatingScene,
  unlockAlbumAndOpen,
  getNewestAlbumFocusId,
  openAlbumFocus,
  createAudioBridge,
  injectV3BridgeStyles,
  enforceModalCloseButton,
  unifyCloseButtons,
  installUnifiedCloseUI,
  makeUnifiedCloseButton,
};
