// 〈길냥이 메이커 2.0〉 v3.0 → v4.0.6 — 프린세스 메이커식 주간 3칸 스케줄 UI
//  · 아지트 1터치 「📅 이번 주 스케줄」 → 3칸 편성(5대 활동) → 실행(10초 프메 실행창 + 17종 미니게임 직접 플레이)
//    → 활동 성장(상한 500) → 주간 결산 → 계절 품평회 → 52주 엔딩
//  · v4.0.6 — 중복 건너뛰기 정리: 시트의 '⏭ 바로 주 마감'(주 편성·실행 없이 스킵) 제거 — 스케줄을 실행해야 주가 진행된다
//  · 자동 진행(0.75초·2.6초 강제 넘김) 없음 — 모든 전환은 명시적 터치
import { el } from './dom.js';
import { STAT_LABEL } from '../core/store.js';
import { MINIGAMES, openMinigame, minigameBgKey } from './minigame.js';
import { catSpriteEl, catSpriteSrc } from './cat_sprite.js';
import { assetUrl } from './dom.js';
import { seasonBadge } from '../core/display.js';
// v4.0 → v4.9 — 프메식 3칸 스케줄 미니 실행창(각 10초 · 일시정지 · 자동 70% · [✋ 직접 플레이 (B 100%~S 120%)] · 1x/2x 배속 · 활동별 포즈/배경/대사/이펙트)
import { openPmStageRunner, ACTIVITY_STAGE_PROFILES, rewardCompareTotals, formatRewardCompareText } from '../core/pm_stage_runner_v40.js';
import { evaluateConditionTension } from '../core/meta_town_and_tension_v40.js';
import {
  SCHEDULE_ACTIVITIES,
  ACTIVITY_IDS,
  SCHEDULE_SLOT_COUNT,
  SCHEDULE_PRESETS_V31,
  ensureScheduleSlots,
  getStageDifficultyAndReward,
  computeActivityGrowth,
  scoreRatioOfGrade,
  skipMinigameWithLightning,
  minigameInfo,
  getUnlockedMinigames,
  LIGHTNING_SKIP_RATIO,
  applySchedulePreset,
  restoreLastWeekSchedule,
  getLastWeekSchedule,
} from '../core/pm_schedule_loop.js';
import { resolveNonRepeatingScene } from '../core/v3_bridge_and_polish.js';
import { seasonName } from '../core/store.js';
// v3.3 P0-1 — 스케줄 활동 생활 수치 미리보기(원문 ACTIVITY_LIFE_DELTAS)
import { getActivityLifeDelta } from '../core/v33_life_stat_balance.js';
import { capOfStatV411, currentOfStatV411 } from '../core/stat_display_v411.js';
// v4.2 — 4대 핵심 통합 미니게임(사냥놀이 · 영역 다툼 v2.1 · 담요 꾹꾹이) + 상황 선택 이벤트(동네 인사 · 훈련)
import { scheduleGameInfo, choiceEventFor, recordChoiceEventUse, openV42ScheduleGame, weeklyChoiceStopIndexV45 } from './schedule_minigames_v42.js';
// v4.4 — 자동 실행 활동 수채화 294장(품종 7종 × 활동 42장): 품종·활동·계절·최근 이력으로 한 장 고르기
import { pickStageArtV44, pushStageArtHistoryV44, stageActivityKeyV44 } from '../data/stage_art_catalog_v44.js';
// v4.9 — 보상 배율 단일 테이블/함수 (S 120 · A 110 · B 100 · C 90 · D 80 · F 60 · 자동/그만두기 70)
import {
  REWARD_PCT_V49,
  AUTO_PCT_V49,
  gradeKeyV49,
  rewardPctV49,
  clampPctV49,
  scaleRewardDeltaV49,
  scaleRewardMapV49,
  choiceGradeV49,
  choicePctV49,
} from '../core/reward_grades_v49.js';
// v4.6 — 상한(500) 초과분 → 앨범 조각 (편성 시트·실행창·실제 지급 단일 계산)
import { capOverflowShardsV46, slotAlbumShardPreviewV46 } from '../core/album_shards_v46.js';
// v4.11 — 직접 성공(S·A·B) 보너스 단일 원본 (등급표·비교 줄·예고·상한 초과분 모두 같은 함수)
import { directSuccessStatBonusV411 } from '../core/pm_balance_v31.js';

const STYLE_ID = 'v3-schedule-style';

function injectScheduleStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* ---------- 스케줄 시트 ---------- */
    .v3-schedule-sheet { max-height: 92dvh; display: flex; flex-direction: column; }
    .v3-sched-body { display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
    .v3-sched-meta { display: flex; flex-wrap: wrap; gap: 6px; }
    .v3-meta-chip { font-size: 11px; font-weight: 800; padding: 4px 9px; border-radius: 999px; background: #f6efe1; color: #5b4630; border: 1px solid #e6d8bf; }
    .v3-meta-chip.diff { background: #fff1df; color: #8a4a12; border-color: #e6b06a; }
    .v3-meta-chip.stage { background: #eef5ef; color: #2a6a43; border-color: #bcd9c4; }
    .v3-next-unlock { font-size: 11.5px; color: #6d5a47; font-weight: 700; }
    .v3-slot-list { display: flex; flex-direction: column; gap: 8px; }
    .v3-slot { width: 100%; text-align: left; border: 1.5px solid #e6d8bf; border-radius: 16px; background: #fffdf8; padding: 10px 12px; display: flex; gap: 10px; align-items: center; font-family: inherit; cursor: pointer; color: #33281f; box-shadow: 0 2px 6px rgba(90, 65, 35, 0.06); }
    .v3-slot:active { transform: scale(0.99); }
    .v3-slot.is-editing { border-color: #d98e55; background: #fff7ec; }
    .v3-slot-num { flex: 0 0 30px; width: 30px; height: 30px; border-radius: 50%; background: #f0e2c9; color: #7a4d1e; font-weight: 900; font-size: 14px; display: flex; align-items: center; justify-content: center; }
    .v3-slot-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .v3-slot-act { font-size: 14px; font-weight: 900; display: flex; align-items: center; gap: 4px; }
    .v3-slot-desc { font-size: 10.5px; color: #7a6653; line-height: 1.35; }
    .v3-slot-game { font-size: 11.5px; font-weight: 800; color: #7a4d1e; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
    .v3-slot-game .v3-slot-diff { font-size: 10px; font-weight: 700; color: #8a6a48; background: #f6efe1; border-radius: 999px; padding: 1px 6px; }
    .v3-slot-statline { font-size: 10px; color: #6b5a48; font-weight: 700; }
    /* v4.5 — 같은 주 선택 상황 1번 제한 안내 · 실행 전 한 줄 보상 비교 */
    .v3-choice-cap-guide { color: #8a4a12; font-weight: 800; }
    .v3-slot-compare { font-size: 10.5px; font-weight: 900; color: #8a3a0c; background: #fff1d6; border: 1px solid #e8b06a; border-radius: 8px; padding: 2px 7px; margin-top: 2px; align-self: flex-start; }
    .v3-slot-statline--folded { color: #6b543c; }
    .v3-slot-dual-guide { font-size: 10.5px; font-weight: 800; color: #7a4a1a; background: #fff4e2; border: 1px solid #e8c38f; border-radius: 10px; padding: 6px 9px; line-height: 1.35; }
    .v3-preset-bar { display: flex; flex-wrap: wrap; gap: 5px; }
    .v3-preset-btn { border: 1.5px solid #e2c79c; border-radius: 999px; background: #fff8ec; color: #5b4630; font-family: inherit; font-size: 11px; font-weight: 800; padding: 7px 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; }
    .v3-preset-btn.on { border-color: #d98e55; background: #ffe9cc; color: #7a3f12; box-shadow: 0 0 0 2px rgba(217, 142, 85, 0.18); }
    .v3-preset-btn:active { transform: scale(0.97); }
    .v3-preset-restore { border-style: dashed; }
    .v3-preset-btn.disabled, .v3-preset-btn:disabled { opacity: 0.45; }
    .v3-last-week { font-size: 10.5px; font-weight: 700; color: #6d5a47; padding: 2px 2px 0; }
    .v3-result-chips .chip.down { background: #fdeeea; border-color: #e5b3a6; color: #8a3b2a; }
    .v3-slot-edit { font-size: 10.5px; font-weight: 800; color: #b06a2c; flex: 0 0 auto; }
    .v3-activity-picker { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 8px; border-radius: 14px; background: #faf4e8; border: 1px dashed #d9c3a0; }
    .v3-activity-opt { text-align: left; border: 1.5px solid #e6d8bf; border-radius: 12px; background: #fffdf8; padding: 7px 8px; font-family: inherit; cursor: pointer; color: #33281f; display: flex; flex-direction: column; gap: 1px; }
    .v3-activity-opt.on { border-color: #d98e55; background: #fff3e2; }
    .v3-activity-opt.locked { opacity: 0.55; filter: grayscale(0.35); cursor: not-allowed; }
    .v3-activity-opt.v481-fish { border-color: #7fb6c9; background: #eef8fb; }
    .v3-activity-opt.v481-fish.on { border-color: #d98e55; background: #fff3e2; }
    .v3-activity-opt .lb { font-size: 12px; font-weight: 900; }
    .v3-activity-opt .sub { font-size: 9.5px; color: #7a6653; line-height: 1.3; }
    .v3-sched-supply { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 12px; background: #fff4e2; border: 1px solid #e8c38f; font-size: 11.5px; font-weight: 800; color: #7a4a1a; }
    .v3-quick-feed { border: 0; border-radius: 10px; background: #d98e55; color: #fff8ef; font-family: inherit; font-size: 11.5px; font-weight: 800; padding: 7px 10px; cursor: pointer; flex: 0 0 auto; }
    .v3-sched-done { padding: 9px 11px; border-radius: 12px; background: #eef5ef; border: 1px solid #bcd9c4; font-size: 12px; font-weight: 800; color: #2a6a43; }
    .v3-sched-unlocks { border: 1px solid #ece0cc; border-radius: 12px; background: #fbf6ec; padding: 8px 10px; }
    .v3-sched-unlocks summary { font-size: 11.5px; font-weight: 800; color: #6d5a47; cursor: pointer; }
    .v3-unlock-grid { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
    .v3-unlock-chip { font-size: 9.5px; font-weight: 700; padding: 2px 6px; border-radius: 999px; background: #fffdf8; border: 1px solid #e3d6bf; color: #4a3b30; }
    .v3-unlock-chip.locked { opacity: 0.55; color: #8a7a68; background: #f4eee2; }
    .v3-unlock-chip.new { background: #fff1df; border-color: #e6b06a; color: #8a4a12; }
    .v3-sched-foot { display: flex; gap: 8px; }
    .v3-sched-foot .btn { min-height: 46px; font-weight: 900; }

    /* ---------- 슬롯 인트로/결과 오버레이 ---------- */
    .v3-slot-intro-backdrop, .v3-slot-result-backdrop { position: fixed; inset: 0; z-index: 9720; background: rgba(18, 14, 10, 0.72); display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box; }
    .v3-slot-intro-card, .v3-slot-result-card { width: 100%; max-width: 420px; max-height: 92dvh; overflow-y: auto; background: #fffaf0; color: #33281f; border-radius: 22px; border: 2px solid #e2be84; box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35); overflow-x: hidden; }
    .v3-intro-art { position: relative; height: 168px; background-size: cover; background-position: center; display: flex; align-items: flex-end; justify-content: center; }
    .v3-intro-art img.v3-intro-cat { height: 82%; width: auto; object-fit: contain; filter: drop-shadow(0 5px 6px rgba(30, 20, 10, 0.4)); margin-bottom: 4px; }
    .v3-intro-art .v3-intro-slot-badge { position: absolute; left: 10px; top: 10px; background: rgba(255, 250, 240, 0.94); border: 1px solid #e2be84; border-radius: 999px; padding: 3px 10px; font-size: 11px; font-weight: 900; color: #7a4d1e; }
    .v3-intro-body { padding: 12px 14px 4px; display: flex; flex-direction: column; gap: 5px; }
    .v3-intro-kicker { font-size: 10.5px; font-weight: 800; color: #8a6a48; }
    .v3-intro-title { margin: 0; font-size: 20px; font-weight: 900; letter-spacing: -0.3px; }
    .v3-intro-desc { margin: 0; font-size: 11.5px; color: #6b5a48; line-height: 1.45; }
    .v3-intro-game { margin-top: 2px; font-size: 13px; font-weight: 900; color: #7a4d1e; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .v3-intro-game .unlock { font-size: 10px; font-weight: 700; color: #6d5a47; background: #f4ead8; border-radius: 999px; padding: 2px 7px; }
    .v3-intro-preview { font-size: 10.5px; font-weight: 700; color: #5b4630; }
    .v3-intro-actions { display: flex; gap: 8px; padding: 10px 14px 4px; }
    .v3-intro-actions .btn { min-height: 46px; font-weight: 900; }
    .v3-intro-cancel { display: block; width: 100%; border: 0; background: transparent; color: #8a745c; font-family: inherit; font-size: 11.5px; font-weight: 700; padding: 8px 0 12px; cursor: pointer; }
    .v3-result-head { padding: 16px 16px 6px; display: flex; flex-direction: column; gap: 4px; }
    .v3-result-head .kicker { font-size: 10.5px; font-weight: 800; color: #2a6a43; }
    .v3-result-head h3 { margin: 0; font-size: 18px; font-weight: 900; }
    .v3-result-chips { display: flex; flex-wrap: wrap; gap: 5px; padding: 4px 16px 12px; }
    .v3-result-chips .chip { font-size: 11.5px; font-weight: 800; padding: 4px 9px; border-radius: 999px; background: #f6efe1; border: 1px solid #e3d3b6; color: #4a3b30; }
    .v3-result-chips .chip.up { background: #eef7ec; border-color: #bcd9b4; color: #2a6a43; }
    .v3-result-chips .chip.coin { background: #fff5df; border-color: #e8c98c; color: #7a5216; }
    .v3-result-foot { padding: 0 14px 14px; display: flex; }
    .v3-result-foot .btn { min-height: 46px; font-weight: 900; }
    .mg-result-sheet .reward-chips .chip.sched-reward-chip { background: #eef7ec; border-color: #9cc79a; color: #245e36; }

    /* ---------- 계절 품평회 ---------- */
    .v3-contest-sheet { max-height: 92dvh; display: flex; flex-direction: column; }
    .v3-contest-art { position: relative; height: 150px; border-radius: 14px; background-size: cover; background-position: center; display: flex; align-items: flex-end; justify-content: center; overflow: hidden; margin-bottom: 8px; }
    .v3-contest-art .v3-contest-emoji { position: absolute; top: 8px; left: 10px; font-size: 24px; filter: drop-shadow(0 2px 3px rgba(0,0,0,0.35)); }
    .v3-contest-art img { height: 84%; width: auto; object-fit: contain; filter: drop-shadow(0 5px 6px rgba(20, 14, 8, 0.4)); }
    .v3-contest-sub { font-size: 11.5px; color: #6d5a47; font-weight: 700; margin-bottom: 6px; }
    .v3-contest-rows { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
    .v3-contest-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 10px; border-radius: 10px; background: #faf4e8; border: 1px solid #ecdfc9; font-size: 12px; font-weight: 800; color: #4a3b30; }
    .v3-contest-row .v { color: #7a4d1e; }
    .v3-contest-score { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-radius: 12px; background: #fff3e0; border: 1px solid #e6b06a; font-size: 13px; font-weight: 900; color: #7a4d1e; }
    .v3-contest-rank { display: inline-flex; align-items: center; gap: 4px; font-size: 15px; font-weight: 900; padding: 4px 12px; border-radius: 999px; background: #e8efdd; color: #2f5a2a; }
    .v3-contest-rank[data-rank="금상"] { background: #fff0c9; color: #8a5a00; }
    .v3-contest-rank[data-rank="은상"] { background: #eef1f7; color: #3d4f74; }
    .v3-contest-reward { margin-top: 8px; font-size: 11.5px; font-weight: 800; color: #5b4630; }
  `;
  document.head.appendChild(style);
}

const KIND_TO_GAME = Object.fromEntries(MINIGAMES.map((g) => [g.kind, g]));
/** v4.5 — 같은 주 화면을 멈추는 대화형 2택 상황 선택은 1번 */
const V45_WEEKLY_CHOICE_STOP = 1;

/** v4.0.5 — 스케줄 활동별 실행창 배경 키 (존재하는 실제 파일만 사용)
 *  · 휴식·훈련 → 아지트 쉼터(bg_azit_shelter_{season})
 *  · 사냥 → 공터/골목/바닷가(minigameBgKey · fishing=bg_seaside_morning)
 *  · 영역순찰 → 담벼락/기와지붕/골목, 동네인사 → 골목(bg_alley_{season}) */
const STAGE_SEASON_ALLEY_BG = { spring: 'bg_alley_spring', summer: 'bg_alley_summer', autumn: 'bg_alley_autumn', winter: 'bg_alley_winter' };
const STAGE_SEASON_SHELTER_BG = { spring: 'bg_azit_shelter_spring', summer: 'bg_azit_shelter_summer', autumn: 'bg_azit_shelter_autumn', winter: 'bg_azit_shelter_winter' };
export function activityStageBgKey(activityId, minigameId, gameMeta, season = 'spring') {
  const s = STAGE_SEASON_ALLEY_BG[season] ? season : 'spring';
  const kind = (gameMeta && gameMeta.kind) || minigameId || '';
  if (activityId === 'rest_walk' || activityId === 'train_groom') return STAGE_SEASON_SHELTER_BG[s];
  if (activityId === 'hunt_forage') {
    if (kind === 'fishing') return 'bg_seaside_morning';
    return minigameBgKey(gameMeta || { bg: 'bg_lot' }, s);
  }
  if (activityId === 'patrol_clash') {
    if (kind === 'wall') return 'bg_wall_climb';
    if (kind === 'roof_balance') return 'bg_rooftop_night';
    return STAGE_SEASON_ALLEY_BG[s];
  }
  // v4.8.1 — 생선가게 서리 독립 활동은 시장 생선가게 수채화(기존 에셋)로
  if (activityId === 'fish_heist') return 'ev_fish_market';
  if (activityId === 'social_parttime') {
    if (kind === 'fishing') return 'bg_seaside_afternoon';
    return STAGE_SEASON_ALLEY_BG[s];
  }
  return minigameBgKey(gameMeta || { bg: 'bg_alley' }, s);
}

/** 보상 배율 표기 — 1.0x · 1.25x · 1.5x · 1.75x */
function fmtMult(v) {
  const n = Number(v) || 1;
  return `${Number.isInteger(n * 10) ? n.toFixed(1) : n}x`;
}

/**
 * v4.1.1 — 보상 미리보기 (배율별 수치)
 *  · boost=1   → 🤖 자동 진행 100% (성공 기준)
 *  · v4.9 pct(70~120) → 실제 applyScheduleSlot 의 rewardPct 와 같은 규칙(scaleRewardDeltaV49 — 양수 성장·엽전만)
 */
/** v4.6 — 앞 칸의 실제 반영(성장·트레이드오프·엽전)을 예고용 그림자 상태에 그대로 적용 → 다음 칸 예고가 상한 근처에서도 실제와 일치 */
function shadowAdvanceV46(shadow, growth) {
  if (!shadow || !growth) return;
  for (const [k, v] of Object.entries(growth.statDelta || {})) {
    if (k === 'stamina') continue;
    const n = Math.round(Number(v) || 0);
    if (!n) continue;
    const cap = capOfStatV411(k);
    const cur = Number(shadow.stats[k]) || 0;
    const lim = Number.isFinite(cap) ? cap : Infinity;
    shadow.stats[k] = Math.max(0, Math.min(lim, cur + n));
  }
  shadow.coins = Math.max(0, (Number(shadow.coins) || 0) + Math.round(Number(growth.coinGain) || 0));
}

/**
 * v4.6 — 편성 시트 · 실행창 예고 · 실제 지급이 같은 엽전 굴림을 쓰도록 주차·칸 결정적 시드 난수를 돌려준다.
 *  · 기존에는 편성 시트가 rng 0.5(고정), 실행창이 Math.random() 이라 같은 칸인데 엽전이 ±1~2 달랐다(알밤2호 S-1 · 자체 검증 사소-1).
 *  · 이제 세 곳이 모두 이 시드(week + slot) 하나만 쓴다 → 비교 줄·예고 줄·실제 지급 오차 0.
 */
export function scheduleSlotRngV46(state, slotIndex = 0) {
  const week = Math.max(1, Number(state && state.week) || 1);
  const slot = Number(slotIndex) || 0;
  const key = `v46-slot|${week}|${slot}`;
  let seed = 2166136261 >>> 0;
  for (let i = 0; i < key.length; i += 1) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function _previewGrowth(activity, slotIndex, state) {
  // v4.6 — 주차·칸 결정적 시드: 렌더링마다 흔들리지 않고, 편성 시트 = 실행창 = 실제 지급(applyScheduleSlot)이 같은 값을 쓴다
  return computeActivityGrowth({ state, activityId: activity.id, slotIndex, grade: '성공', rng: scheduleSlotRngV46(state, slotIndex) });
}

function statPreviewParts(activity, slotIndex, state, pct = REWARD_PCT_V49.B) {
  const g = _previewGrowth(activity, slotIndex, state);
  const parts = [];
  // v4.11 — 직접 성공(S·A·B) 보너스: 핵심 스탯에 추가 (자동 70%·C·D·F 는 없음)
  const directBonus = directSuccessStatBonusV411(state, activity.id, pct);
  for (const [k, v] of Object.entries(g.statDelta)) {
    if (!v) continue;
    if (k === 'stamina') continue; // v3.3 — 체력은 ACTIVITY_LIFE_DELTAS 로 표시
    let n = Math.round(Number(v) || 0);
    if (pct !== 100 && n > 0) n = scaleRewardDeltaV49(n, pct);
    if (n > 0 && directBonus.amount > 0 && directBonus.stat === k) n += directBonus.amount;
    if (n > 0) {
      // v4.1.1 — 상한(500·체력 100)에 닿은 능력치는 증가 예고를 숨긴다 (남은 만큼만)
      const cap = capOfStatV411(k);
      if (Number.isFinite(cap)) {
        const cur = currentOfStatV411(state, k);
        if (cur >= cap) continue;
        n = Math.min(n, cap - cur);
      }
    }
    if (!n) continue;
    parts.push(`${STAT_LABEL[k] || k} ${n > 0 ? '+' : ''}${n}`);
  }
  // v3.3 P0-1 — 배부름·청결·건강·체력 생활 수치 변화를 함께 보여 준다 (배율 대상 아님)
  // v4.1.1 — 100 상한에 닿은 생활 수치·기분의 증가 예고는 숨긴다 (남은 만큼만)
  const lifeCap = (key, val) => {
    if (!val || val <= 0) return val;
    const cap = capOfStatV411(key);
    const cur = currentOfStatV411(state, key);
    if (cur >= cap) return 0;
    return Math.min(val, cap - cur);
  };
  const life = getActivityLifeDelta(activity.id) || {};
  const lifeFull = lifeCap('full', life.fullness);
  const lifeClean = lifeCap('clean', life.cleanliness);
  const lifeHealth = lifeCap('health', life.health);
  const lifeStamina = lifeCap('stamina', life.stamina);
  if (lifeFull) parts.push(`배부름 ${lifeFull > 0 ? '+' : ''}${lifeFull}`);
  if (lifeClean) parts.push(`청결 ${lifeClean > 0 ? '+' : ''}${lifeClean}`);
  if (lifeHealth) parts.push(`건강 ${lifeHealth > 0 ? '+' : ''}${lifeHealth}`);
  if (lifeStamina) parts.push(`체력 ${lifeStamina > 0 ? '+' : ''}${lifeStamina}`);
  let coins = Math.round(Number(g.coinGain) || 0);
  if (pct !== 100 && coins > 0) coins = scaleRewardDeltaV49(coins, pct);
  if (coins) parts.push(`엽전 +${coins}`);
  if (g.foodGain) parts.push(`사료 +${g.foodGain}`);
  const moodShown = lifeCap('mood', g.moodDelta || 0);
  if (moodShown) parts.push(`기분 +${moodShown}`);
  return parts.join(' · ');
}

function statPreviewLine(activity, slotIndex, state) {
  return statPreviewParts(activity, slotIndex, state, REWARD_PCT_V49.B);
}

function statPreviewLineDirect(activity, slotIndex, state, pct = REWARD_PCT_V49.S) {
  return statPreviewParts(activity, slotIndex, state, clampPctV49(pct));
}

function statPreviewLinePct(activity, slotIndex, state, pct = REWARD_PCT_V49.B) {
  return statPreviewParts(activity, slotIndex, state, clampPctV49(pct));
}

/** v4.5 — 실행 전 한 줄 보상 비교(자동 vs 직접·알맞은 선택)용 값 맵 — 예고 두 줄과 같은 계산(_previewGrowth rng 0.5 · 상한 clamp) */
function previewRewardMap(activity, slotIndex, state) {
  const g = _previewGrowth(activity, slotIndex, state);
  const rewards = {};
  for (const [k, v] of Object.entries(g.statDelta || {})) {
    if (k === 'stamina' || !v) continue;
    let n = Math.round(Number(v) || 0);
    if (n > 0) {
      const cap = capOfStatV411(k);
      if (Number.isFinite(cap)) {
        const cur = currentOfStatV411(state, k);
        if (cur >= cap) continue;
        n = Math.min(n, cap - cur);
      }
    }
    if (n) rewards[k] = n;
  }
  const coins = Math.round(Number(g.coinGain) || 0);
  if (coins) rewards.coins = coins;
  return rewards;
}

function shadowAdvanceForPctV49(shadow, growth, pct = AUTO_PCT_V49) {
  if (!shadow || !growth) return;
  shadowAdvanceV46(shadow, {
    statDelta: scaleRewardMapV49(growth.statDelta || {}, clampPctV49(pct)),
    coinGain: scaleRewardDeltaV49(growth.coinGain || 0, clampPctV49(pct)),
  });
}

/** v4.9 — 상황 선택 이벤트의 '알맞은 선택' 등급(S 120% 또는 A 110%)을 주차·칸으로 결정 */
function choiceGradeAt(activityId, week, slotIndex, state = null) {
  const ev = choiceEventFor(activityId, week, slotIndex, state);
  return choiceGradeV49(ev);
}
function choicePctAt(activityId, week, slotIndex, state = null) {
  return rewardPctV49(choiceGradeAt(activityId, week, slotIndex, state));
}

/** v4.9 — 등급별 지급표를 S 120% · A 110% · B 100% · C 90% · D 80% · F 60% 6개 조각으로 돌려준다 (시작 화면 한 줄 + 결과 화면 대조 공용) */
export function buildGradeTableParts(activity, slotIndex, state, rng = null) {
  const rngUse = typeof rng === 'function' ? rng : scheduleSlotRngV46(state, slotIndex);
  const fmt = (g, pct) => {
    const parts = [];
    // v4.11 — 직접 성공(S·A·B) 보너스: 핵심 스탯에 추가 (자동 70%·C·D·F 는 없음)
    const directBonus = directSuccessStatBonusV411(state, activity.id, pct);
    for (const [k, v] of Object.entries(g.statDelta || {})) {
      if (k === 'stamina' || !v) continue;
      let n = Math.round(Number(v) || 0);
      if (pct !== 100 && n > 0) n = scaleRewardDeltaV49(n, pct);
      if (n > 0 && directBonus.amount > 0 && directBonus.stat === k) n += directBonus.amount;
      // v4.10.1 — 상한(500)에 닿은 능력치는 남은 만큼만 (예고=실제 지급 일치 · 냥냥짝 B -1 불일치 수정)
      if (n > 0) {
        const cap = capOfStatV411(k);
        if (Number.isFinite(cap)) {
          const cur = currentOfStatV411(state, k);
          n = Math.min(n, Math.max(0, cap - cur));
        }
      }
      if (n) parts.push(`${STAT_LABEL[k] || k} ${n > 0 ? '+' : ''}${n}`);
    }
    let coins = Math.round(Number(g.coinGain) || 0);
    if (pct !== 100 && coins > 0) coins = scaleRewardDeltaV49(coins, pct);
    if (coins) parts.push(`엽전 +${coins}`);
    if (g.foodGain) parts.push(`사료 +${g.foodGain}`);
    return parts.join(' · ') || '변화 없음';
  };
  // v4.9 — B 100% 기준 성장(base)을 먼저 구하고 각 등급 퍼센트로 스케일 (실제 지급과 같은 함수·같은 rng)
  const base = computeActivityGrowth({ state, activityId: activity.id, slotIndex, grade: 'B', rng: rngUse });
  const byPct = {};
  for (const key of ['S', 'A', 'B', 'C', 'D', 'F']) byPct[key] = fmt(base, REWARD_PCT_V49[key]);
  return {
    okText: byPct.S,
    failText: byPct.F,
    byPct,
    okLabel: 'S(120%)',
    failLabel: 'F(60%)',
    line: '등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% (그만두기=자동 70%)',
  };
}

/** v4.9 — 통합 미니게임 시작 화면에 넣을 '등급별 지급표 한 줄' 문구 */
export function buildGradeTableLine(activity, slotIndex, state, rng = null) {
  return buildGradeTableParts(activity, slotIndex, state, rng).line;
}

/** v4.9 — 상한 클램프 전 원시 성장(preview.statDelta)으로 자동 70% / B 100% / S 120% / 직접 pct% 합계를 계산
 *  · 실제 applyScheduleSlot 과 같은 순서(scaleRewardDeltaV49 → 상한 클램프)라 상한 근처에서도 오차 0. */
function compareTotalsFromRawV46(rawGrowth, state, pct = REWARD_PCT_V49.S) {
  const p = clampPctV49(pct);
  // v4.11 — 직접 성공(S·A·B) 보너스: B 100% / S 120% / 직접 pct% 합계에 핵심 스탯 보너스를 더한다 (자동 70% 제외)
  const activityId = (rawGrowth && (rawGrowth.activityId || (rawGrowth.activity && rawGrowth.activity.id))) || null;
  const bonusB = directSuccessStatBonusV411(state, activityId, REWARD_PCT_V49.B);
  const bonusS = directSuccessStatBonusV411(state, activityId, REWARD_PCT_V49.S);
  const bonusD = directSuccessStatBonusV411(state, activityId, p);
  let auto = 0;
  let b = 0;
  let s = 0;
  let direct = 0;
  for (const [k, v] of Object.entries((rawGrowth && rawGrowth.statDelta) || {})) {
    if (k === 'stamina') continue;
    const n = Math.round(Number(v) || 0);
    if (n <= 0) continue;
    const cap = capOfStatV411(k);
    const finite = Number.isFinite(cap);
    const cur = finite ? currentOfStatV411(state, k) : 0;
    const remaining = finite ? Math.max(0, cap - cur) : Infinity;
    const clamp = (x) => (finite ? Math.min(x, remaining) : x);
    auto += clamp(scaleRewardDeltaV49(n, AUTO_PCT_V49));
    b += clamp(scaleRewardDeltaV49(n, REWARD_PCT_V49.B) + (bonusB.stat === k ? bonusB.amount : 0));
    s += clamp(scaleRewardDeltaV49(n, REWARD_PCT_V49.S) + (bonusS.stat === k ? bonusS.amount : 0));
    direct += clamp(scaleRewardDeltaV49(n, p) + (bonusD.stat === k ? bonusD.amount : 0));
  }
  const coins = Math.round(Number(rawGrowth && rawGrowth.coinGain) || 0);
  if (coins > 0) {
    auto += scaleRewardDeltaV49(coins, AUTO_PCT_V49);
    b += scaleRewardDeltaV49(coins, REWARD_PCT_V49.B);
    s += scaleRewardDeltaV49(coins, REWARD_PCT_V49.S);
    direct += scaleRewardDeltaV49(coins, p);
  }
  return { auto, b, s, direct, diff: direct - auto, pct: p, autoPct: AUTO_PCT_V49 };
}

/**
 * v4.9 — 한 칸 보상 예고 단일 번들 (편성 시트·실행창 예고·비교 줄 공용)
 *  · B 100% 기준 rewards(상한 클램프 반영) · 비교 합계(자동 70% / B 100% / S 120%) · 상한 초과분 앨범 조각 · 한 줄 문구를 한 번에 계산한다.
 */
export function buildSlotPreviewV46(activity, slotIndex, state, { directPct = REWARD_PCT_V49.S, choice = false, folded = false, stopSlot = 1, choiceGrade = null } = {}) {
  const rawGrowth = _previewGrowth(activity, slotIndex, state);
  const rawStats = rawGrowth.statDelta || {};
  const rewards = {};
  for (const [k, v] of Object.entries(rawStats)) {
    if (k === 'stamina' || !v) continue;
    let n = Math.round(Number(v) || 0);
    if (!n) continue;
    if (n > 0) {
      const cap = capOfStatV411(k);
      if (Number.isFinite(cap)) {
        const cur = currentOfStatV411(state, k);
        if (cur >= cap) continue;
        n = Math.min(n, cap - cur);
      }
    }
    rewards[k] = n;
  }
  const coins = Math.round(Number(rawGrowth.coinGain) || 0);
  if (coins) rewards.coins = coins;
  const pct = folded ? AUTO_PCT_V49 : clampPctV49(directPct);
  const totals = compareTotalsFromRawV46(rawGrowth, state, pct);
  const overflow = slotAlbumShardPreviewV46(rawStats, state, pct, directSuccessStatBonusV411(state, activity.id, pct));
  const text = formatRewardCompareText(totals, { choice, folded, stopSlot, shards: overflow, choiceGrade });
  return { rawGrowth, rewards, totals, overflow, text, pct };
}

/* =========================================================================
 * 1) 스케줄 편성 모달
 * ========================================================================= */

export function openScheduleModal(shell) {
  injectScheduleStyles();
  const e = shell.engine;
  const st = e.state;
  ensureScheduleSlots(st);
  if (typeof e.recordActualTouch === 'function') e.recordActualTouch('schedule_open', '이번 주 스케줄');

  let editingSlot = null;
  let footEl = null; // v4.1.1 — 실행 버튼 줄은 스크롤 본문 밖(시트 하단 고정)에 둔다
  const body = el('div', { class: 'sheet-body v3-sched-body' });
  const sheet = el('div', { class: 'sheet v3-schedule-sheet' }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: '📅 이번 주 스케줄' })]),
    body,
  ]);

  function render() {
    const info = e.scheduleInfo();
    const s = e.state;
    // v4.5 — 이번 주 3칸 중 화면을 멈추는 대화형 2택 상황 선택 칸(가장 앞선 choice 칸 · 없으면 -1)
    const stopIdx = weeklyChoiceStopIndexV45(info.slots);
    body.innerHTML = '';
    body.dataset.week = String(info.week);
    body.dataset.stage = info.stageLabel;
    body.dataset.difficulty = String(info.difficulty);
    body.dataset.reward = String(info.rewardMultiplier);
    body.dataset.unlocked = String(info.unlockedCount);

    // 메타 줄 — 주차·계절·성장 단계·난이도/보상 (v4.2: 미니게임 해금 개수 칩 제거)
    body.appendChild(
      el('div', { class: 'v3-sched-meta' }, [
        el('span', { class: 'v3-meta-chip', text: `${info.week}주차 · ${seasonBadge(e.seasonId)}` }),
        el('span', { class: 'v3-meta-chip stage', 'data-stage-chip': '1', text: `성장 단계 ${info.stageLabel}` }),
      ])
    );

    // v4.0 — 휴식 없는 강행군 경고/위기 배너(심플 한 줄)
    {
      const tension = evaluateConditionTension(s);
      if (tension.level !== 'normal') {
        body.appendChild(
          el('div', {
            class: `v40-sched-tension is-${tension.level}`,
            'data-v40-sched-tension': tension.level,
            style: tension.level === 'crisis'
              ? { padding: '8px 10px', borderRadius: '10px', background: '#fde8e8', color: '#9b1c1c', border: '1px solid #f8b4b4', fontSize: '11.5px', fontWeight: '800' }
              : { padding: '8px 10px', borderRadius: '10px', background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', fontSize: '11.5px', fontWeight: '800' },
            text: `${tension.level === 'crisis' ? '🚨' : '⚠️'} [${tension.label}] ${tension.message}`,
          })
        );
      }
    }
    body.appendChild(
      el('div', {
        class: 'v3-next-unlock',
        'data-v42-lineup': '1',
        text: '🎯 사냥놀이 · 🐟 생선가게 서리(5주+) · ⚔️ 영역 다툼 v2.1 · 🛏️ 담요 꾹꾹이 · 🧩 냥냥짝(동네 인사) · 💥 냥냥팡(훈련/그루밍)',
      })
    );
    // v4.9 — 실행 전 보상 차이를 숫자로 안내 (자동 70% vs 직접 B 100% ~ S 120%)
    body.appendChild(
      el('div', {
        class: 'v3-slot-dual-guide',
        'data-dual-reward-guide': '1',
        text: '🤖 자동 진행 = 보상 70% · ✋ 직접 플레이 = S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 그만두기 = 자동 70% (시작 직후 바로 그만두기 = F 60%)',
      })
    );
    // v4.5 — 같은 주 대화형 2택 선택은 1번만: 나머지 선택 칸은 이야기로 흐른다
    if (info.slots.filter((id) => { const g = scheduleGameInfo(id); return !!(g && g.choice); }).length > 1) {
      body.appendChild(
        el('div', {
          class: 'v3-last-week v3-choice-cap-guide',
          'data-choice-cap-guide': String(V45_WEEKLY_CHOICE_STOP),
          text: `💬 이번 주 대화형 상황 선택은 ${stopIdx + 1}칸에서 1번 · 나머지 선택 칸은 이야기로 흐르며 정산 뒤에 모여요`,
        })
      );
    }

    // v3.5 — 후반(17~52주) 성장 목표 · 특별 주간 의뢰 · 라이벌 평가전 안내 (있을 때만)
    const late = typeof e.lateGameStatus === 'function' ? e.lateGameStatus() : null;
    if (late && (late.activeWeeklyQuest || late.pendingRivalTrial || (late.goal && late.goalUnlocked && !late.goalCompleted))) {
      const lines = [];
      if (late.goal && late.goalUnlocked && !late.goalCompleted) lines.push(`🌱 성장 목표: ${late.goal.title}`);
      if (late.activeWeeklyQuest && !late.activeWeeklyQuest.completed) {
        const q = late.activeWeeklyQuest;
        lines.push(`✨ 특별 의뢰: ${q.title} (${q.requiredSlotLabel || q.requiredSlot} ${q.progress}/${q.requiredCount})`);
      }
      if (late.pendingRivalTrial) lines.push(`⚔️ 라이벌 평가전 대기: ${late.pendingRivalTrial.rivalName} — ${late.pendingRivalTrial.title}`);
      body.appendChild(el('div', { class: 'v3-last-week v35-late-banner', 'data-v35-late-banner': '1', text: lines.join(' · ') }));
    }

    // v3.1 — 원탭 프리셋 3종(야생 사냥형 · 순응 집냥이형 · 균형형) & 지난주 3칸 편성 기억
    const lastSlots = getLastWeekSchedule(s);
    const currentKey = JSON.stringify(info.slots);
    const presetBar = el('div', { class: 'v3-preset-bar', 'data-preset-bar': '1', 'data-current-slots': info.slots.join(',') }, [
      ...Object.values(SCHEDULE_PRESETS_V31).map((preset) => {
        const on = JSON.stringify(preset.slots) === currentKey;
        return el(
          'button',
          {
            type: 'button',
            class: `v3-preset-btn${on ? ' on' : ''}`,
            'data-preset': preset.id,
            'data-preset-on': on ? '1' : '0',
            title: preset.description,
            onclick: () => {
              if (info.executed) {
                shell.toast('이번 주 스케줄은 이미 실행했어요. 다음 주에 적용해요.', 1600);
                return;
              }
              const res = applySchedulePreset(e.state, preset.id);
              if (res.ok) {
                e.save();
                editingSlot = null;
                shell.refresh();
                render();
                shell.toast(`${preset.icon} ${preset.label} 편성을 적용했어요.`, 1500);
              }
            },
          },
          [el('span', { class: 'v3-preset-ico', text: preset.icon }), el('span', { text: preset.label })]
        );
      }),
      el('button', {
        type: 'button',
        class: `v3-preset-btn v3-preset-restore${lastSlots ? '' : ' disabled'}`,
        'data-preset': 'restore_last',
        'data-restore-last': '1',
        disabled: !lastSlots ? true : undefined,
        text: '↩ 직전 주 유지',
        onclick: () => {
          if (info.executed) {
            shell.toast('이번 주 스케줄은 이미 실행했어요. 다음 주에 적용해요.', 1600);
            return;
          }
          const slots = restoreLastWeekSchedule(e.state);
          if (!slots) {
            shell.toast('기억해 둔 지난주 편성이 아직 없어요.', 1500);
            return;
          }
          e.save();
          editingSlot = null;
          shell.refresh();
          render();
          shell.toast('지난주 3칸 편성을 그대로 불러왔어요.', 1500);
        },
      }),
    ]);
    body.appendChild(presetBar);
    body.appendChild(
      el('div', {
        class: 'v3-last-week',
        'data-last-week': lastSlots ? lastSlots.join(',') : '',
        text: lastSlots
          ? `🕮 지난주 편성: ${lastSlots.map((id) => `${SCHEDULE_ACTIVITIES[id]?.icon || ''} ${SCHEDULE_ACTIVITIES[id]?.label || id}`.trim()).join(' → ')}`
          : '🕮 지난주 편성: 아직 없음 (첫 주 결산 후 기억돼요)',
      })
    );

    if (info.executed) {
      body.appendChild(el('div', { class: 'v3-sched-done', 'data-sched-done': '1', text: '✅ 이번 주 스케줄 3칸을 모두 실행했어요. 주간 결산으로 넘어가요.' }));
    } else if (info.log.length > 0) {
      body.appendChild(el('div', { class: 'v3-sched-done', 'data-sched-resume': '1', text: `⏳ ${info.log.length}/3칸 실행 완료 — 이어서 남은 일정을 진행해요.` }));
    }

    // 3칸 슬롯
    const list = el('div', { class: 'v3-slot-list' });
    // v4.6 — 앞 칸 반영을 누적한 그림자 상태로 각 칸 예고를 계산 (상한 근처에서도 편성 시트 = 실행창 = 실제)
    const previewShadow = { week: s.week, stats: { ...(s.stats || {}) }, coins: s.coins, ownedProps: Array.isArray(s.ownedProps) ? s.ownedProps.slice() : [] };
    info.plan.forEach((p) => {
      const a = p.activity;
      // v4.2 — 활동별 핵심 놀이/상황 선택 메타 (17종 랜덤 미니게임 해금 표기 제거)
      const vg = scheduleGameInfo(a.id) || { id: p.minigameId, emoji: '🎮', title: p.minigameId, desc: '', choice: false };
      const slotGameId = vg.id;
      const slotBtn = el(
        'button',
        {
          type: 'button',
          class: `v3-slot${editingSlot === p.slotIndex ? ' is-editing' : ''}`,
          'data-slot': String(p.slotIndex),
          'data-activity-id': a.id,
          'data-minigame-id': slotGameId,
          'data-v42-game': slotGameId,
          'data-unlocked': '1',
          onclick: () => {
            editingSlot = editingSlot === p.slotIndex ? null : p.slotIndex;
            render();
          },
        },
        [
          el('span', { class: 'v3-slot-num', text: String(p.slotIndex + 1) }),
          el('span', { class: 'v3-slot-main' }, [
            el('span', { class: 'v3-slot-act', text: `${a.icon} ${a.label}` }),
            el('span', { class: 'v3-slot-desc', text: a.desc }),
            el('span', { class: 'v3-slot-game', 'data-minigame-id': slotGameId }, [
              `${vg.emoji} ${vg.title}${vg.choice ? ' · 2택 보너스' : ''}`,
            ]),
            el('span', { class: 'v3-slot-statline v3-slot-statline--auto', 'data-slot-auto-preview': statPreviewLinePct(a, p.slotIndex, previewShadow, AUTO_PCT_V49), 'data-slot-auto-pct': String(AUTO_PCT_V49), text: `🤖 자동 ${AUTO_PCT_V49}%: ${statPreviewLinePct(a, p.slotIndex, previewShadow, AUTO_PCT_V49)}` }),
            (() => {
              const isChoiceSlot = !!vg.choice;
              // v4.5 — 같은 주 대화형 2택 선택은 1칸만(가장 앞선 choice 칸), 나머지 choice 칸은 이야기로 흐른다
              const isFoldedSlot = isChoiceSlot && p.slotIndex !== stopIdx;
              if (isFoldedSlot) {
                return el('span', {
                  class: 'v3-slot-statline v3-slot-statline--direct v3-slot-statline--folded',
                  'data-slot-direct-preview': '',
                  'data-slot-direct-pct': String(AUTO_PCT_V49),
                  'data-slot-folded': '1',
                  text: `📖 이야기로 흐름 (자동 ${AUTO_PCT_V49}%): 이번 주 선택 상황은 ${stopIdx + 1}칸 먼저 — 이 칸은 정산 뒤에 접어 둬요`,
                });
              }
              // v4.9 — 직접 플레이는 최고 등급 S 120% · 상황 선택은 그 이벤트의 알맞은 선택 등급(S 120% 또는 A 110%)
              const directGrade = isChoiceSlot ? choiceGradeAt(a.id, s.week, p.slotIndex, s) : 'S';
              const directPct = rewardPctV49(directGrade);
              const directLine = statPreviewLineDirect(a, p.slotIndex, previewShadow, directPct);
              return el('span', {
                class: 'v3-slot-statline v3-slot-statline--direct',
                'data-slot-direct-preview': directLine,
                'data-slot-direct-pct': String(directPct),
                'data-slot-direct-grade': directGrade,
                text: isChoiceSlot ? `💬 알맞은 선택 ${directGrade} ${directPct}%: ${directLine}` : `👑 직접 ${directGrade} ${directPct}%: ${directLine}`,
              });
            })(),
            (() => {
              // v4.9 — 실행 전 한 줄 보상 비교: buildSlotPreviewV46 단일 계산(편성 시트 = 실행창 = 실제 지급)
              const isChoiceSlot = !!vg.choice;
              const isFoldedSlot = isChoiceSlot && p.slotIndex !== stopIdx;
              const cGrade = isChoiceSlot && !isFoldedSlot ? choiceGradeAt(a.id, s.week, p.slotIndex, s) : null;
              const directPct = isChoiceSlot ? (cGrade ? rewardPctV49(cGrade) : AUTO_PCT_V49) : REWARD_PCT_V49.S;
              const pv = buildSlotPreviewV46(a, p.slotIndex, previewShadow, { directPct, choice: isChoiceSlot, folded: isFoldedSlot, stopSlot: stopIdx + 1, choiceGrade: cGrade });
              shadowAdvanceForPctV49(previewShadow, pv.rawGrowth, AUTO_PCT_V49);
              return el('span', {
                class: 'v3-slot-statline v3-slot-compare',
                'data-reward-compare': '1',
                'data-auto': String(pv.totals.auto),
                'data-auto-pct': String(AUTO_PCT_V49),
                'data-b': String(pv.totals.b),
                'data-s': String(pv.totals.s),
                'data-direct': String(pv.totals.direct),
                'data-diff': String(pv.totals.diff),
                'data-pct': String(pv.pct),
                'data-folded': isFoldedSlot ? '1' : '0',
                'data-shards-auto': String(pv.overflow.auto),
                'data-shards-direct': String(pv.overflow.direct),
                text: pv.text,
              });
            })(),
          ]),
          el('span', { class: 'v3-slot-edit', text: editingSlot === p.slotIndex ? '접기 ▴' : '변경 ▾' }),
        ]
      );
      list.appendChild(slotBtn);
      if (editingSlot === p.slotIndex) {
        const picker = el('div', { class: 'v3-activity-picker', 'data-slot-picker': String(p.slotIndex) });
        ACTIVITY_IDS.forEach((id) => {
          const act = SCHEDULE_ACTIVITIES[id];
          const mgId = id === a.id ? p.minigameId : undefined;
          // v4.8.1 — 5주차 해금 활동(생선가게 서리)은 그 전에는 잠금 표시
          const lockedWeek = Number(act.unlockWeek) || 1;
          const locked = lockedWeek > (Number(s.week) || 1);
          picker.appendChild(
            el(
              'button',
              {
                type: 'button',
                class: `v3-activity-opt${id === a.id ? ' on' : ''}${locked ? ' locked' : ''}${id === 'fish_heist' ? ' v481-fish' : ''}`,
                'data-activity-id': id,
                'data-locked': locked ? '1' : '0',
                'data-slot-picker-for': String(p.slotIndex),
                disabled: locked ? true : undefined,
                onclick: () => {
                  if (locked) {
                    shell.toast(`🔒 ${lockedWeek}주차에 해금되는 활동이에요.`, 1600);
                    return;
                  }
                  e.setScheduleSlot(p.slotIndex, id);
                  editingSlot = null;
                  shell.refresh();
                  render();
                },
              },
              [
                el('span', { class: 'lb', text: `${act.icon} ${act.label}${locked ? ` 🔒 ${lockedWeek}주차 해금` : ''}` }),
                el('span', { class: 'sub', text: act.desc }),
              ]
            )
          );
        });
        list.appendChild(picker);
      }
    });
    body.appendChild(list);

    // 사료 0개일 때 엽전 즉시 구매·급여
    if ((s.inventory?.dryFood || 0) <= 0) {
      body.appendChild(
        el('div', { class: 'v3-sched-supply', 'data-quick-feed-row': '1' }, [
          el('span', { text: `🍚 사료가 0개예요 — 엽전으로 바로 사서 급여해요 (${s.coins}🪙)` }),
          el('button', {
            type: 'button',
            class: 'v3-quick-feed',
            'data-quick-feed': '1',
            text: '즉시 구매·급여',
            onclick: () => {
              const res = e.quickBuyAndFeed();
              if (res && res.ok) {
                shell.toast(`🍚 사료를 사서 바로 급여했어요! (배부름 ${res.fullness} · 엽전 ${res.coins})`, 1800);
                shell.refresh();
                render();
              } else {
                shell.toast('엽전이 모자라 사료를 바로 살 수 없어요.', 1800);
              }
            },
          }),
        ])
      );
    }

    // v4.2 — 17종 미니게임 해금 목록 제거 (핵심 3종 + 상황 선택 2종만 스케줄에 노출)

    // v4.0.6 — 하단 버튼은 실행 하나만(중복 건너뛰기 '⏭ 바로 주 마감' 제거: 스케줄을 실행해야 주가 진행된다)
    const resumeCount = Array.isArray(s.scheduleLog) ? s.scheduleLog.length : 0;
    const runBtn = el('button', {
      type: 'button',
      class: 'btn primary grow v3-run-week',
      'data-run-week': '1',
      text: info.executed ? '📊 주간 결산 보기' : resumeCount > 0 ? `▶ 이어서 ${SCHEDULE_SLOT_COUNT - resumeCount}칸 실행` : '▶ 이번 주 스케줄 실행',
      onclick: () => {
        shell.close();
        if (info.executed) {
          const engine = shell.engine;
          engine.state.fsmState = 'WEEK_SETTLE';
          engine.save();
          shell.refresh();
          import('./story_flow.js').then((m) => m.runPending(shell));
        } else {
          startScheduleExecution(shell, { startIndex: resumeCount });
        }
      },
    });
    // v4.1.1 — 보상 비교(자동 70%·직접 100~120%) 줄이 늘어나도 '▶ 이번 주 스케줄 실행' 버튼이 스크롤에 묻히지 않게 시트 하단에 고정한다
    if (footEl && footEl.parentNode) footEl.parentNode.removeChild(footEl);
    footEl = el('div', { class: 'sheet-foot v3-sched-foot' }, [runBtn]);
    sheet.appendChild(footEl);
  }

  render();
  shell.open(sheet, { dismissible: true, onClose: () => shell.refresh() });
  return sheet;
}

/* =========================================================================
 * 2) 슬롯 인트로 / 결과 카드
 * ========================================================================= */

function showSlotIntro(shell, info) {
  return new Promise((resolve) => {
    const { slotIndex, activity, minigame, difficulty, rewardMultiplier, stageLabel, scene, totalUnlocked } = info;
    let settled = false;
    const backdrop = el('div', { class: 'v3-slot-intro-backdrop', 'data-slot-intro': String(slotIndex) });
    const finish = (action) => {
      if (settled) return;
      settled = true;
      backdrop.remove();
      resolve({ action });
    };
    const card = el('div', { class: 'v3-slot-intro-card', 'data-activity-id': activity.id, 'data-minigame-id': minigame.id }, [
      el('div', { class: 'v3-intro-art', 'data-bg-key': scene.bgKey, style: { backgroundImage: `url("${assetUrl(scene.bgSrc)}")` } }, [
        el('span', { class: 'v3-intro-slot-badge', text: `${slotIndex + 1}번째 일정 · 요일 ${['월', '수', '토'][slotIndex] || ''}` }),
        el('img', { class: 'v3-intro-cat', src: assetUrl(scene.spriteSrc), alt: '', 'data-breed': scene.breed, 'data-cut': scene.cut }),
      ]),
      el('div', { class: 'v3-intro-body' }, [
        el('div', { class: 'v3-intro-kicker', text: `${stageLabel} 단계` }),
        el('h3', { class: 'v3-intro-title', text: `${activity.icon} ${activity.label}` }),
        el('p', { class: 'v3-intro-desc', text: activity.desc }),
        el('div', { class: 'v3-intro-game' }, [
          `🎮 ${minigame.emoji} ${minigame.title}`,
          el('span', { class: 'unlock', text: '직접 플레이 S 120% · A 110% · B 100%' }),
        ]),
        el('div', { class: 'v3-intro-preview', text: `예상 성장: ${statPreviewLine(activity, slotIndex, shell.engine.state)}` }),
      ]),
      el('div', { class: 'v3-intro-actions' }, [
        el('button', { type: 'button', class: 'btn primary grow v3-slot-play', 'data-slot-play': '1', text: '▶ 미니게임 시작', onclick: () => finish('play') }),
      ]),
      el('button', { type: 'button', class: 'v3-intro-cancel v3-slot-cancel', text: '나중에 하기 (아지트로)', onclick: () => finish('cancel') }),
    ]);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  });
}

function chipNodesFromEntry(entry) {
  const chips = [];
  for (const [k, v] of Object.entries(entry.appliedStats || {})) {
    if (v) chips.push({ text: `${STAT_LABEL[k] || k} ${v > 0 ? '+' : ''}${v}`, cls: v > 0 ? 'up' : 'down' });
  }
  if (entry.coinGain) chips.push({ text: `엽전 +${entry.coinGain}`, cls: 'coin' });
  if (entry.foodGain) chips.push({ text: `사료 +${entry.foodGain}`, cls: 'up' });
  if (entry.moodDelta) chips.push({ text: `기분 ${entry.moodDelta > 0 ? '+' : ''}${entry.moodDelta}`, cls: entry.moodDelta > 0 ? 'up' : '' });
  for (const [k, v] of Object.entries(entry.needsDelta || {})) {
    if (!v) continue;
    const label = { full: '배부름', clean: '청결', health: '건강' }[k] || k;
    chips.push({ text: `${label} ${v > 0 ? '+' : ''}${v}`, cls: v > 0 ? 'up' : v < 0 ? 'down' : '' });
  }
  // v3.3 P0-1 — 체력 생활 변화 칩
  if (entry.staminaDelta) {
    chips.push({ text: `체력 ${entry.staminaDelta > 0 ? '+' : ''}${entry.staminaDelta}`, cls: entry.staminaDelta > 0 ? 'up' : 'down' });
  }
  return chips;
}

function showSlotResult(shell, { slotIndex, activity, minigame, entry, minigameOut, skipped }) {
  return new Promise((resolve) => {
    const nextLabel = slotIndex < SCHEDULE_SLOT_COUNT - 1 ? `${slotIndex + 2}번째 일정으로 ▶` : '📊 주간 결산으로 ▶';
    const chips = [];
    for (const c of chipNodesFromEntry(entry)) chips.push(el('span', { class: `chip ${c.cls || ''}`.trim(), text: c.text }));
    for (const [k, v] of Object.entries((minigameOut && minigameOut.delta) || {})) {
      if (v) chips.push(el('span', { class: `chip ${v > 0 ? 'up' : 'down'}`.trim(), text: `${STAT_LABEL[k] || k} ${v > 0 ? '+' : ''}${v}` }));
    }
    if (minigameOut && minigameOut.coinsGained) chips.push(el('span', { class: 'chip coin', text: `미니게임 엽전 +${minigameOut.coinsGained}` }));
    const backdrop = el('div', { class: 'v3-slot-result-backdrop', 'data-slot-result': String(slotIndex) }, [
      el('div', { class: 'v3-slot-result-card' }, [
        el('div', { class: 'v3-result-head' }, [
          el('span', { class: 'kicker', text: `${slotIndex + 1}번째 일정 완료 ✨` }),
          el('h3', { text: `${activity.icon} ${activity.label} · ${minigame.emoji} ${minigame.title}` }),
        ]),
        el('div', { class: 'v3-result-chips', 'data-slot-result-chips': '1' }, chips),
        el('div', { class: 'v3-result-foot' }, [
          el('button', {
            type: 'button',
            class: 'btn primary grow v3-slot-next',
            'data-slot-next': '1',
            text: nextLabel,
            onclick: () => {
              backdrop.remove();
              resolve({ ok: true });
            },
          }),
        ]),
      ]),
    ]);
    document.body.appendChild(backdrop);
  });
}

/* =========================================================================
 * 3) 주간 스케줄 실행 — 프메식 3칸 미니 실행창(1칸→2칸→3칸) → 주간 결산
 *  · v4.9 자동 진행 = 70% 보상 · [✋ 직접 플레이 (B 100%~S 120%)] = 미니게임 등급별 보상(S 120% · A 110% · B 100% · C 90% · D 80% · F 60%)
 * ========================================================================= */
export async function startScheduleExecution(shell, { startIndex = 0 } = {}) {
  injectScheduleStyles();
  const e = shell.engine;
  const st = e.state;
  ensureScheduleSlots(st);
  if (typeof e.recordActualTouch === 'function') e.recordActualTouch('schedule_run', '이번 주 스케줄 실행');
  const total = SCHEDULE_SLOT_COUNT;
  const info = e.scheduleInfo();

  // 이번 실행에서 돌릴 칸(재개 시 startIndex 부터)을 프메 실행창 슬롯 스펙으로 변환
  const runnerSlots = [];
  const seasonNow = STAGE_SEASON_ALLEY_BG[e.seasonId] ? e.seasonId : 'spring';
  // v4.6 — 앞 칸 반영을 누적한 그림자 상태(편성 시트 예고와 같은 규칙)
  const previewShadow = { week: st.week, stats: { ...(st.stats || {}) }, coins: st.coins, ownedProps: Array.isArray(st.ownedProps) ? st.ownedProps.slice() : [] };
  // v4.5 — 이번 주 3칸 중 대화형 2택 상황 선택은 1칸만(가장 앞선 choice 칸). 재개(startIndex>0)해도 같은 기준
  const stopIdx = weeklyChoiceStopIndexV45(info.slots);
  for (let i = startIndex; i < total; i += 1) {
    const plan = info.plan[i];
    const activity = plan.activity;
    const stage = getStageDifficultyAndReward(st, i);
    // v4.6 — 예고·비교 줄·실제 applyScheduleSlot 이 모두 같은 주차·칸 시드 난수를 쓴다 (알밤2호 S-1 ±1~2엽전 불일치 해소)
    //  · 앞 칸의 반영을 누적한 그림자 상태(shadow)로 다음 칸 예고를 계산해 상한 근처에서도 편성 시트 = 실행창 = 실제
    const slotRng = scheduleSlotRngV46(st, i);
    const preview = computeActivityGrowth({ state: previewShadow, activityId: activity.id, slotIndex: i, grade: '성공', rng: scheduleSlotRngV46(st, i) });
    const rewardsPreview = {};
    const planStats = {};
    for (const [k, v] of Object.entries(preview.statDelta || {})) {
      if (k === 'stamina') continue; // 체력은 생활 델타(v33)로 적용되므로 아래 life 값으로 안내
      let n = Math.round(Number(v) || 0);
      if (!n) continue;
      if (n > 0) {
        // v4.1.1 — 상한에 닿은 능력치의 증가 예고는 0으로 (증가 표시 숨김)
        const cap = capOfStatV411(k);
        if (Number.isFinite(cap)) {
          const cur = currentOfStatV411(previewShadow, k);
          if (cur >= cap) continue;
          n = Math.min(n, cap - cur);
        }
      }
      rewardsPreview[k] = n; // 양수(성장)와 음수(시소 트레이드오프) 모두 실제 결과대로 표시
      planStats[k] = n;
    }
    // v4.10.1 (알밤2호 M-1) — `📋 이번 칸 예고 · 🤖 자동 70%` 줄은 실제 자동 지급과 같은 70% 배율 수치로 표시 (음수 트레이드오프는 그대로)
    const planParts = Object.entries(planStats).map(([k, v]) => {
      const shown = v > 0 ? scaleRewardDeltaV49(v, AUTO_PCT_V49) : v;
      if (!shown) return '';
      return `${STAT_LABEL[k] || k} ${shown > 0 ? '+' : ''}${shown}`;
    }).filter(Boolean);
    if (preview.coinGain) {
      rewardsPreview.coins = Math.round(Number(preview.coinGain));
      planStats.coins = rewardsPreview.coins;
      const autoCoins = rewardsPreview.coins > 0 ? scaleRewardDeltaV49(rewardsPreview.coins, AUTO_PCT_V49) : rewardsPreview.coins;
      if (autoCoins) planParts.push(`엽전 +${autoCoins}`);
    }
    if (preview.foodGain) planParts.push(`사료 +${Math.round(Number(preview.foodGain))}`);
    const capClamp = (key, val) => {
      const n = Math.round(Number(val) || 0);
      if (!n) return 0;
      if (n > 0) {
        const cap = capOfStatV411(key);
        const cur = currentOfStatV411(previewShadow, key);
        if (cur >= cap) return 0;
        return Math.min(n, cap - cur);
      }
      return n;
    };
    const moodShown = capClamp('mood', preview.moodDelta);
    if (moodShown) planParts.push(`기분 ${moodShown > 0 ? '+' : ''}${moodShown}`);
    const life = getActivityLifeDelta(activity.id) || {};
    const lifeFull = capClamp('full', life.fullness);
    const lifeClean = capClamp('clean', life.cleanliness);
    const lifeHealth = capClamp('health', life.health);
    const lifeStamina = capClamp('stamina', life.stamina);
    if (lifeFull) planParts.push(`배부름 ${lifeFull > 0 ? '+' : ''}${lifeFull}`);
    if (lifeClean) planParts.push(`청결 ${lifeClean > 0 ? '+' : ''}${lifeClean}`);
    if (lifeHealth) planParts.push(`건강 ${lifeHealth > 0 ? '+' : ''}${lifeHealth}`);
    if (lifeStamina) planParts.push(`체력 ${lifeStamina > 0 ? '+' : ''}${lifeStamina}`);

    const gameMeta = KIND_TO_GAME[plan.minigameId] || { bg: 'bg_alley' };
    const bgKey = activityStageBgKey(activity.id, plan.minigameId, gameMeta, seasonNow);
    const profile = ACTIVITY_STAGE_PROFILES[activity.id] || {};
    const poseCut = profile.pose || 'happy';
    // v4.2 — 활동별 핵심 통합 게임/상황 선택 메타
    const vg = scheduleGameInfo(activity.id) || { id: plan.minigameId, emoji: '🎮', title: plan.minigameId, desc: '', choice: false };
    const isChoiceSlot = !!vg.choice;
    // v4.5 — 같은 주 두 번째 이후 선택 칸은 막지 않고 이야기로 흐른다(자동 100% · 정산 뒤 '접어 둔 이야기')
    const isChoiceFolded = isChoiceSlot && i !== stopIdx;
    const slotChoiceEvent = isChoiceSlot ? choiceEventFor(activity.id, st.week, i, st) : null;
    // v4.3.2 (M-5) — 이번 주·이번 칸에서 쓰는 상황 이벤트를 기록 → 최근 2주 같은 상황 반복 방지·같은 주 미리보기와 일치
    if (slotChoiceEvent) recordChoiceEventUse(st, activity.id, st.week, i, slotChoiceEvent.id);
    const gradeParts = buildGradeTableParts(activity, i, st, scheduleSlotRngV46(st, i));
    // v4.4 — 이번 칸에 깔릴 활동 수채화: 상황 선택 칸은 그 상황 문구의 그림(artStem)으로 고정, 나머지는 최근 이력·계절 가중치로 고른다
    const recentStageKeys = Array.isArray(st.stageArtHistory) ? st.stageArtHistory : [];
    const forcedStem = slotChoiceEvent && slotChoiceEvent.artStem ? slotChoiceEvent.artStem : null;
    const stageArtPick = pickStageArtV44({
      breed: st.breed,
      activityId: activity.id,
      seasonId: seasonNow,
      recentKeys: recentStageKeys,
      forcedStem,
    });
    if (stageArtPick) {
      if (slotChoiceEvent) {
        // v4.5 — 상황 선택 칸은 그림의 원래 활동(휴식·순찰) 캡션이 아니라 이 상황의 문구·활동(훈련 등)으로 보여 준다
        stageArtPick.caption = slotChoiceEvent.prompt;
        stageArtPick.forcedActivityKey = stageActivityKeyV44(activity.id) || stageArtPick.activity;
      }
      stageArtPick.url = assetUrl(stageArtPick.path);
      stageArtPick.cheeseUrl = assetUrl(stageArtPick.cheesePath);
      st.stageArtHistory = pushStageArtHistoryV44(recentStageKeys, stageArtPick.stem);
    }
    // v4.9 — 실행 전 한 줄 보상 비교: ⚖️ 자동 +X (70%) / 직접 B +Y (100%) ~ S +Z (120%) (상황 선택은 알맞은 선택 등급 %) + 상한 초과분 앨범 조각
    const compareGrade = isChoiceSlot ? choiceGradeV49(slotChoiceEvent) : 'S';
    const comparePct = isChoiceFolded ? AUTO_PCT_V49 : rewardPctV49(compareGrade);
    const compareTotals = compareTotalsFromRawV46(preview, previewShadow, comparePct);
    // v4.9 — 상한(500) 초과분 → 앨범 조각 (자동 70% / 직접 comparePct% 투트랙)
    const overflowShards = slotAlbumShardPreviewV46(preview.statDelta || {}, previewShadow, comparePct, directSuccessStatBonusV411(previewShadow, activity.id, comparePct));
    const compareText = formatRewardCompareText(compareTotals, { choice: isChoiceSlot, folded: isChoiceFolded, stopSlot: stopIdx + 1, shards: overflowShards, choiceGrade: isChoiceSlot ? compareGrade : null });
    runnerSlots.push({
      id: activity.id,
      title: `${activity.icon} ${activity.label}`,
      activityId: activity.id,
      minigameId: plan.minigameId,
      v42GameId: vg.id,
      v42Choice: isChoiceSlot,
      choiceFolded: isChoiceFolded,
      choiceStopSlot: stopIdx >= 0 ? stopIdx + 1 : 0,
      choiceEvent: slotChoiceEvent,
      choiceGrade: isChoiceSlot ? compareGrade : null,
      directPct: comparePct,
      compareText,
      compareTotals,
      overflowShards,
      // v4.6 — 상황 선택지 표시 순서(week+slot+eventId 결정적 셔플)
      choiceOptions: slotChoiceEvent && slotChoiceEvent.options ? slotChoiceEvent.options.slice() : null,
      bgKey,
      bgUrl: assetUrl(`assets/art/bg/${bgKey}.webp`),
      stageArt: stageArtPick,
      catPose: poseCut,
      catImageUrl: assetUrl(catSpriteSrc(e, poseCut)),
      motion: profile.motion,
      poseSeq: profile.poses || [poseCut],
      motionSeq: profile.motions || [profile.motion],
      fx: profile.fx || activity.id,
      zzz: !!profile.zzz,
      // v4.6 — 상황 선택 칸은 그 상황 전용 고양이 대사(stageLines)로 수채화·상황 캡션과 일치(빗질 문구 반복 제거)
      catLines: slotChoiceEvent && Array.isArray(slotChoiceEvent.stageLines) ? slotChoiceEvent.stageLines.slice() : (profile.lines || []),
      planText: planParts.join(' · '),
      directText: statPreviewLineDirect(activity, i, previewShadow, comparePct == null ? REWARD_PCT_V49.S : comparePct),
      // v4.2.1 — 통합 미니게임 시작 화면용 '등급별 지급표 한 줄' (실제 지급 계산과 같은 함수·같은 rng)
      gradeTable: gradeParts.line,
      gradeTableParts: gradeParts,
      planStats,
      planCoins: rewardsPreview.coins || 0,
      rewards: rewardsPreview,
      rng: slotRng,
      _plan: plan,
      _slotIndex: i,
      _stage: stage,
      _gameMeta: gameMeta,
    });
    // v4.9 — 이 칸의 자동 70% 반영을 그림자 상태에 누적 → 다음 칸 예고가 실제와 일치
    shadowAdvanceForPctV49(previewShadow, preview, AUTO_PCT_V49);
  }
  if (!runnerSlots.length) {
    st.fsmState = 'WEEK_SETTLE';
    e.save();
    shell.refresh();
    const m = await import('./story_flow.js');
    m.runPending(shell);
    return { finished: true, week: st.week };
  }

  if (typeof e.save === 'function') e.save();
  return new Promise((resolve) => {
    let settled = false;
    openPmStageRunner({
      slots: runnerSlots,
      catImageUrl: assetUrl(catSpriteSrc(e, 'happy')),
      week: st.week,
      season: seasonNow,
      // v4.8 — 결과 컷 오디오도 본편 음소거/효과음 볼륨 설정을 그대로 존중
      audioState: () => ({
        muted: Boolean(window.CM && window.CM.audio && window.CM.audio.muted),
        sfxVolume: Number((e.state.settings && e.state.settings.sfxVolume) ?? 80),
      }),
      // v4.1 — 성장 배율 반영 (v4.2.4: 액세서리 오버레이 제거)
      growthScale: (e.stage && e.stage.scale) || 1,
      // [✋ 직접 플레이 (B 100%~S 120%)] → 해당 칸 미니게임 즉시 진입
      // [✋ 직접 플레이 (B 100%~S 120%)] → v4.2 통합 미니게임(사냥놀이 · 영역 다툼 v2.1 · 담요 꾹꾹이 · 생선가게 서리) 즉시 진입
      launchManualMinigame: async (slot) => {
        const plan = slot._plan;
        const vg = scheduleGameInfo(plan.activityId);
        if (!vg || !vg.module) {
          return { cleared: false, grade: 'auto', rewardPct: AUTO_PCT_V49, cancelled: true, skipped: false };
        }
        // v4.10.1 — 앞 칸들의 실제 반영 뒤 현재 상태 기준으로 등급별 지급표를 다시 계산 (상한 근처 -1 불일치 0)
        try {
          const liveParts = buildGradeTableParts(plan.activity, slot._slotIndex, e.state, scheduleSlotRngV46(e.state, slot._slotIndex));
          slot.gradeTableParts = liveParts;
          slot.gradeTable = liveParts.line;
        } catch (_) { /* 계산 실패 시 기존 값 유지 */ }
        // v4.8.1 — 생선가게 서리는 사냥/먹이수급에서 분리된 독립 활동으로 바로 진입(예전 선택 시트 제거)
        const payload = await openV42ScheduleGame(shell, plan.activityId, {
          difficulty: slot._stage.difficulty,
          week: st.week,
          scaleWrap: true,
          gradeTable: slot.gradeTable || '',
          gradeTableParts: slot.gradeTableParts || null,
          planDirectText: slot.directText || '',
          planAutoText: slot.planText || '',
          rewardCompare: slot.compareText || '',
        });
        if (!payload || payload.cancelled) {
          // v4.10.1 — 시작 직후 바로 그만두기 = F 60% 정산 (무임승차 악용 차단) · 충분히 한 뒤 그만두기 = 자동 70%
          if (payload && payload.earlyQuit) {
            return { cleared: false, grade: 'F', rewardPct: REWARD_PCT_V49.F, rewardMult: REWARD_PCT_V49.F / 100, cancelled: true, earlyQuit: true, skipped: false, payload };
          }
          // v4.9 — 그만두기 = 자동 진행과 같은 70%
          return { cleared: false, grade: 'auto', rewardPct: AUTO_PCT_V49, cancelled: true, skipped: false };
        }
        // v4.9 — 등급 키 그대로: S 120% · A 110% · B 100% · C 90% · D 80% · F 60%
        const gradeKey = gradeKeyV49(payload.rawGrade) || gradeKeyV49(payload.grade) || 'B';
        const rewardPct = rewardPctV49(gradeKey);
        return {
          cleared: ['S', 'A', 'B'].includes(gradeKey),
          grade: gradeKey,
          skipped: false,
          rewardPct,
          rewardMult: rewardPct / 100,
          payload,
        };
      },
      onSlotComplete: (res) => {
        const slot = res.slot;
        const plan = slot._plan;
        const i = slot._slotIndex;
        const mode = res.mode; // 'auto' | 'manual' | 'choice' | 'choice-fold'
        const isManual = mode === 'manual';
        // v4.5 — 같은 주 두 번째 이후 선택 칸은 'choice-fold'(막지 않고 이야기로 흘러감 · 자동 70%)
        const isChoiceFold = mode === 'choice-fold';
        const isChoice = mode === 'choice' || isChoiceFold;
        const outcome = res.manualOutcome || null;
        const choiceOutcome = res.choiceOutcome || null;
        const skipped = isManual && !!(outcome && outcome.skipped);
        // v4.9 — 미니게임을 열었다가 그만두기로 돌아온 경우는 실패가 아니라 자동 70%와 같은 결과로 처리 (v4.10.1: 시작 직후 바로 그만두기만 F 60%)
        const cancelled = isManual && !!(outcome && outcome.cancelled);
        const manualGradeKey = isManual && !cancelled ? (gradeKeyV49(outcome && outcome.grade) || 'B') : null;
        // v4.9 — 상황 선택: 알맞은 선택 = 그 이벤트 등급(S 120% 또는 A 110%) · 다른 선택/무시/시간초과 = 자동 70%
        let gradeKey = 'auto';
        let pct = AUTO_PCT_V49;
        if (mode === 'choice' && choiceOutcome && choiceOutcome.correct) {
          gradeKey = gradeKeyV49(choiceOutcome.grade) || choiceGradeV49(slot.choiceEvent) || 'S';
          pct = rewardPctV49(gradeKey);
        } else if (isManual && !cancelled) {
          gradeKey = manualGradeKey;
          pct = rewardPctV49(gradeKey);
        } else if (isManual && cancelled && outcome && outcome.earlyQuit) {
          // v4.10.1 — 시작 직후 바로 그만두기는 F 60%로 정산 (자동 70% 아님)
          gradeKey = 'F';
          pct = REWARD_PCT_V49.F;
        }
        // v4.6 — 직접 플레이 미니게임 자체 엽전(out.coinsGained)도 정산 칸별 엽전 수입에 누락되지 않게 함께 넣는다
        const manualOut = (outcome && outcome.payload && outcome.payload.out) || null;
        const entry = e.applyScheduleSlot({
          activityId: plan.activityId,
          minigameId: plan.minigameId,
          slotIndex: i,
          grade: gradeKey,
          rewardPct: pct,
          rewardMode: mode,
          skippedWithLightning: skipped,
          rng: slot.rng, // v4.6 — 편성 시트·예고와 같은 주차·칸 시드로 실제 결과 일치
          manualSummary: manualOut ? { coinsGained: manualOut.coinsGained || 0, delta: manualOut.delta || null } : null,
        });
        if (isChoiceFold && choiceOutcome && choiceOutcome.folded && slot.choiceEvent) {
          // v4.5 — 흘러간 선택 칸의 상황을 '접어 둔 이야기'(정산 접힘 목록·수첩)에 모아 둔다
          const ev = slot.choiceEvent;
          const actLabel = `${(plan.activity && plan.activity.icon) || ''} ${(plan.activity && plan.activity.label) || ''}`.trim();
          const title = `${ev.icon || '💬'} ${actLabel} · ${ev.short || '지나친 상황'}`;
          const body = `${ev.prompt} → ${choiceOutcome.optionLabel || '가만히 지나가기'}. ${choiceOutcome.reply || ''} (자동 ${AUTO_PCT_V49}% · 이번 주 선택 상황은 ${(slot.choiceStopSlot || stopIdx + 1)}칸)`.trim();
          if (typeof e.archiveDeferredChronicle === 'function') {
            e.archiveDeferredChronicle({ id: `slot_choice:${st.week}:${i}`, week: st.week, title, body });
            e.save();
          }
        }
        shell.announceAlbum((entry && entry.newAlbum) || []);
        if (entry && entry.troubleOccurred) shell.toast(`🚨 ${entry.troubleMessage}`, 2800);
        else if (entry && entry.tension && entry.tension.level === 'warning' && !skipped) shell.toast(`⚠️ ${entry.tension.message}`, 2200);
        else if (isChoice && !isChoiceFold && choiceOutcome && !choiceOutcome.correct) shell.toast(choiceOutcome.timedOut ? `⏳ 시간 초과 → ${choiceOutcome.optionLabel || '기본 선택지'} 자동 선택 (자동 ${AUTO_PCT_V49}%)` : `💬 다음엔 더 알맞은 선택을 해 봐요! (자동 ${AUTO_PCT_V49}%)`, 1800);
        shell.refresh();
        return entry; // v4.0.5 — 실행창 '실제 결과' 한 줄(data-actual-*)에 반영
      },
      onAllComplete: async () => {
        if (settled) return;
        settled = true;
        st.fsmState = 'WEEK_SETTLE';
        e.save();
        shell.refresh();
        const m = await import('./story_flow.js');
        m.runPending(shell);
        resolve({ finished: true, week: st.week });
      },
    });
  });
}

/* =========================================================================
 * 4) 계절 품평회 결과 모달 (12·24·36·48주 결산 후)
 * ========================================================================= */

export function openSeasonalContestModal(shell) {
  injectScheduleStyles();
  const e = shell.engine;
  const pending = e.pendingContestResult && e.pendingContestResult();
  if (!pending || !pending.result) return false;
  const res = pending.result;
  const st = e.state;

  const art = el('div', { class: 'v3-contest-art', 'data-contest-bg': res.bgKey, style: { backgroundImage: `url("${assetUrl(`assets/art/bg/${res.bgKey}.webp`)}")` } }, [
    el('span', { class: 'v3-contest-emoji', text: res.emoji }),
  ]);
  try {
    art.appendChild(catSpriteEl(e, { cut: 'happy', className: 'v3-contest-cat', role: 'contest-cat' }));
  } catch (err) {
    /* 스프라이트 미지원 무시 */
  }

  const rows = el(
    'div',
    { class: 'v3-contest-rows' },
    res.parts.map((p) =>
      el('div', { class: 'v3-contest-row', 'data-contest-stat': p.key }, [
        el('span', { text: `${p.label}${p.key === 'stamina' ? ' (×3)' : ''}` }),
        el('span', { class: 'v', text: `${p.raw} → ${p.weighted}점` }),
      ])
    )
  );

  const sheet = el('div', { class: 'sheet v3-contest-sheet', 'data-contest-id': res.contestId }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: `${res.emoji} ${res.title}` })]),
    el('div', { class: 'sheet-body' }, [
      art,
      el('div', { class: 'v3-contest-sub', text: `${pending.week}주차 결산 · ${seasonName(pending.week)} 계절 품평회 — 성장한 모습을 골목 이웃에게 선보였어요.` }),
      rows,
      el('div', { class: 'v3-contest-score' }, [
        el('span', { text: `품평회 점수 ${res.score}점` }),
        el('span', { class: 'v3-contest-rank', 'data-contest-rank': res.rank, text: `🏆 ${res.rank}` }),
      ]),
      el('div', {
        class: 'v3-contest-reward',
        'data-contest-reward': String(res.rewardCoins),
        text: `보상: 엽전 +${res.rewardCoins}${res.titleReward ? ` · 칭호 「${res.titleReward.name}」` : ''} — 엽전은 이번 결산에 이미 반영됐어요.`,
      }),
    ]),
    el('div', { class: 'sheet-foot' }, [
      el('button', {
        type: 'button',
        class: 'btn primary grow v3-contest-ok',
        'data-contest-ok': '1',
        text: '품평회 마치기',
        onclick: () => shell.close(),
      }),
    ]),
  ]);

  shell.open(sheet, {
    dismissible: false,
    onClose: () => {
      if (e.pendingContestResult && e.pendingContestResult()) e.dismissPendingContest();
      shell.refresh();
      import('./story_flow.js').then((m) => m.runPending(shell));
    },
  });
  return true;
}

export default { openScheduleModal, startScheduleExecution, openSeasonalContestModal };
