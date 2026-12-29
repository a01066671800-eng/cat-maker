/**
 * 〈길냥이 메이커〉 v4.0 → v4.0.6 — 프메식 3칸 스케줄 미니 실행창
 * 파일명: pm_stage_runner_v40.js (cat-maker/v2_rebuild/ 규격)
 *
 * 주요 기능:
 * - 스케줄 3칸 [실행] 시 화면 중앙 미니 실행창 모달 오픈 → 1칸 → 2칸 → 3칸 순서 진행 (각 10초 = SLOT_DURATION_MS 10000 · 3칸=30초)
 * - 상단 우측 `1x / 2x` 배속 토글(2x = 5초) + `⏸ 일시정지 / ▶ 재개` 토글 (10초 여유 동안 직접 플레이 버튼을 누를 시간 확보)
 * - 활동별 수채화 배경(계절 일치) + 활동에 맞는 내 고양이 포즈 스프라이트(hunt · angry · jump · happy · sleepy)
 *   · 10초 동안 페이즈별로 포즈·움직임·대사가 살아 움직인다(예: 사냥 hunt 질주 → jump 덮치기 → happy 냠냠)
 * - v4.0.6 — 활동별 캔버스/DOM 미니 이펙트:
 *   · 사냥(hunt_forage) = 수풀 사이 질주 + 흙먼지/잎/스파크
 *   · 영역순찰(patrol_clash) = 경계 레이더 스캔 + ❗ 경고 + 긴장 붉은 기운
 *   · 동네인사(social_parttime) = 하트/반짝/음표
 *   · 훈련·그루밍(train_groom) = 점프 링 + 별빛
 *   · 휴식·산책(rest_walk) = 쉼터 낮잠 + Zzz/별빛/초승달
 * - 고양이 대사(입장→중반→후반)·실시간 `+엽전`, `+스탯` 팝업·남은 시간 카운트다운(`⏱ 10.0초`)·진행바 연출
 * - v4.9 보상 배율 단일 테이블: 자동 진행 = 보상 70% · 그만두기 = 자동 70%
 * - 하단 버튼 `[✋ 직접 플레이 (B 100%~S 120%)]` → 등급별 보상 S 120% · A 110% · B 100% · C 90% · D 80% · F 60%
 *   복귀 시 `👑 직접 플레이 S 등급! 120% 보너스 (+20%)` 하이라이트 배너 + 실제 applyScheduleSlot 결과 한 줄 표시
 */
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
} from './reward_grades_v49.js';

export const SLOT_DURATION_MS = 10000;
export const AUTO_REWARD_PCT = AUTO_PCT_V49; // 70
export const AUTO_REWARD_MULT = AUTO_PCT_V49 / 100; // 0.7
export const MANUAL_REWARD_MULT = REWARD_PCT_V49.S / 100; // 1.2 (최고 등급 S)

export const MANUAL_REWARD_PCT = REWARD_PCT_V49.S;
// v4.6 — 상한(500) 초과분 앨범 조각 문구 · 상황 선택지 결정적 셔플
import { formatAlbumShardCompareTextV46 } from './album_shards_v46.js';
import { orderedChoiceOptionsV46, choiceOptionOrderV46 } from '../ui/schedule_minigames_v42.js';
// v4.8 — 자동진행 2택 상황 선택 '살아있는 결과 컷' (도장·파티클·바운스/움찔·수치 뱃지·오디오 · 탭 스킵)
import { mountEventResultCutV48, EVENT_RESULT_CUT_MS_V48 } from '../stage/event_result_fx_v48.js';

/** v4.9 — 실행 전 한 줄 보상 비교 합계(성장 능력치 양수 + 엽전) — 자동 70% vs 직접 B 100% ~ S 120% (상황 선택은 알맞은 선택 등급 %)
 *  · 실제 applyScheduleSlot 과 같은 scaleRewardDeltaV49 규칙(양수만 ×배율 · 100% 초과 최소 +1)을 그대로 쓴다.
 *  · 음수 트레이드오프(순응 -1 등)는 배율 대상이 아니므로 합계에서 뺀다.
 *  · 반환: { auto, b, s, direct, diff, pct }
 */
export function rewardCompareTotals(rewards = {}, pct = REWARD_PCT_V49.S) {
  const p = clampPctV49(pct);
  let auto = 0;
  let b = 0;
  let s = 0;
  let direct = 0;
  for (const [k, v] of Object.entries(rewards || {})) {
    if (typeof v !== 'number' || !(v > 0)) continue;
    if (!(k in STAT_LABELS) && k !== 'coins' && k !== 'gold') continue;
    const n = Math.round(v);
    auto += scaleRewardDeltaV49(n, AUTO_PCT_V49);
    b += scaleRewardDeltaV49(n, REWARD_PCT_V49.B);
    s += scaleRewardDeltaV49(n, REWARD_PCT_V49.S);
    direct += scaleRewardDeltaV49(n, p);
  }
  return { auto, b, s, direct, diff: direct - auto, pct: p, autoPct: AUTO_PCT_V49 };
}

/** v4.9 — 한 줄 보상 비교 문구
 *  · 직접 칸: `⚖️ 자동 +X (70%) / 직접 B +Y (100%) ~ S +Z (120%)`
 *  · 상황 선택 칸: `⚖️ 자동 +X (70%) / 알맞은 선택 S +Z (120%)`
 *  · 상한 초과분이 있으면 앨범 조각 전환을 이어 붙인다. */
export function formatRewardCompareText(totals, { choice = false, folded = false, stopSlot = 1, shards = null, choiceGrade = null } = {}) {
  if (!totals) return '';
  const shardTxt = shards ? formatAlbumShardCompareTextV46(shards, { choice, folded }) : '';
  const autoTxt = `자동 +${totals.auto} (${AUTO_PCT_V49}%)`;
  if (folded) {
    return `⚖️ ${autoTxt} · 이번 주 선택 상황은 ${stopSlot}칸 먼저 — 이 칸은 이야기로 흐름${shardTxt ? ` · ${shardTxt}` : ''}`;
  }
  if (choice) {
    const g = choiceGrade || gradeKeyV49(totals.pct) || (totals.pct >= 115 ? 'S' : 'A');
    return `⚖️ ${autoTxt} / 알맞은 선택 ${g} +${totals.direct} (${totals.pct}%)${shardTxt ? ` · ${shardTxt}` : ''}`;
  }
  return `⚖️ ${autoTxt} / 직접 B +${totals.b} (100%) ~ S +${totals.s} (120%)${shardTxt ? ` · ${shardTxt}` : ''}`;
}


const STAT_LABELS = {
  coins: '엽전',
  gold: '엽전',
  health: '체력',
  charm: '애교',
  wit: '눈치',
  wild: '야생',
  obedience: '순응',
  warmth: '온기',
  bond: '유대감',
  curiosity: '호기심'
};

/**
 * v4.0.6 — 스케줄 활동별 실행창 연출 프로필
 *  · pose: assets/sprites/{breed}_{pose}.webp (happy·sleepy·hungry·hunt·jump·angry)
 *  · poses: 10초 동안 페이즈별로 전환되는 포즈 순서(앞 포즈가 입장 기본값)
 *  · motions: 페이즈별 고양이 움직임(run·prowl·pounce·hop·rest·walk)
 *  · fx: 캔버스/DOM 미니 이펙트 종류(hunt·patrol·social·train·rest)
 *  · lines: [입장 대사, 중반 대사, 후반 대사]
 */
export const ACTIVITY_STAGE_PROFILES = Object.freeze({
  hunt_forage: {
    pose: 'hunt',
    poses: ['hunt', 'jump', 'happy'],
    motion: 'run',
    motions: ['run', 'pounce', 'hop'],
    fx: 'hunt',
    zzz: false,
    lines: ['냄새가 난다… 풀숲에 맛있는 먹이가 있는 모양이다.', '슥— 덮쳤다! 오늘 사냥에 성공한 것 같다.', '냠냠… 오늘 몫을 차지한 모양이다.']
  },
  patrol_clash: {
    pose: 'angry',
    poses: ['angry', 'jump', 'angry'],
    motion: 'prowl',
    motions: ['prowl', 'pounce', 'prowl'],
    fx: 'patrol',
    zzz: false,
    lines: ['이 골목은 제 영역이라는 눈치다. 잔뜩 긴장하고 있다.', '하악! 영역을 지켜 낸 모양이다.', '어슬렁… 자기 냄새로 표시를 마친 모양이다.']
  },
  train_groom: {
    pose: 'jump',
    poses: ['jump', 'happy', 'jump'],
    motion: 'hop',
    motions: ['hop', 'hop', 'hop'],
    fx: 'train',
    zzz: false,
    lines: ['빗질이 좋은 모양이다. 폴짝폴짝 기분이 좋아 보인다.', '반짝반짝 단정한 고양이가 됐다.', '한 번 더 폴짝! 오늘도 뽀송뽀송한 모양이다.']
  },
  social_parttime: {
    pose: 'happy',
    poses: ['happy', 'jump', 'happy'],
    motion: 'hop',
    motions: ['hop', 'hop', 'hop'],
    fx: 'social',
    zzz: false,
    lines: ['사람들에게 고개를 숙이며 인사하는 모양이다. 오늘도 심부름을 도와드린다.', '칭찬을 받고 엽전도 챙긴 모양이다.', '또 만나자는 듯 꼬리를 흔들며 다음 만남을 기약한다.']
  },
  rest_walk: {
    pose: 'sleepy',
    poses: ['sleepy', 'sleepy', 'happy'],
    motion: 'rest',
    motions: ['rest', 'rest', 'hop'],
    fx: 'rest',
    zzz: true,
    lines: ['처마 그늘이 포근한 모양이다. 배를 깔고 느긋하게 쉰다.', '쿨쿨… 꿈에서도 생선 냄새가 나는 모양이다.', '스르르… 꿈나라로 떠나는 눈치다.']
  },
  // v4.8.1 — 생선가게 서리 독립 활동 프로필
  fish_heist: {
    pose: 'hunt',
    poses: ['hunt', 'jump', 'happy'],
    motion: 'prowl',
    motions: ['prowl', 'pounce', 'hop'],
    fx: 'hunt',
    zzz: false,
    lines: ['생선 냄새가 솔솔… 살금살금 다가가는 눈치다.', '슥— 사장님 몰래 생선 서리에 성공한 모양이다.', '냠냠… 오늘 저녁은 생선 잔치인 모양이다.']
  }
});

/** v4.0.6 — 활동별 미니 이펙트 메타 (QA·연출 공용) */
export const ACTIVITY_STAGE_FX = Object.freeze({
  hunt_forage: Object.freeze({ type: 'hunt', badges: ['💨', '🍃', '✨'] }),
  patrol_clash: Object.freeze({ type: 'patrol', badges: ['❗', '👀', '⚡'] }),
  social_parttime: Object.freeze({ type: 'social', badges: ['💛', '✨', '🎵'] }),
  train_groom: Object.freeze({ type: 'train', badges: ['✨', '⭐', '🫧'] }),
  rest_walk: Object.freeze({ type: 'rest', badges: ['💤', '🌟', '🌙'] }),
  fish_heist: Object.freeze({ type: 'hunt', badges: ['🐟', '💦', '✨'] }), // v4.8.1 — 생선가게 서리 독립 활동
  default: Object.freeze({ type: 'default', badges: ['✨'] })
});

export const DEFAULT_ACTIVITY_THEMES = {
  // v4.0.5 — 스케줄 5대 활동
  hunt_forage: { label: '사냥 / 먹이수급', bgGradient: 'linear-gradient(180deg,#e4f0dc 0%,#c7dec0 100%)', motion: 'run', accent: '#4d8a4b' },
  patrol_clash: { label: '영역순찰 / 다툼', bgGradient: 'linear-gradient(180deg,#f3e2d8 0%,#dfc0ae 100%)', motion: 'prowl', accent: '#b5654a' },
  train_groom: { label: '훈련 / 그루밍', bgGradient: 'linear-gradient(180deg,#efe9fb 0%,#d8cff0 100%)', motion: 'hop', accent: '#8a7ab8' },
  social_parttime: { label: '동네 인사', bgGradient: 'linear-gradient(180deg,#fff3d6 0%,#f2d79c 100%)', motion: 'hop', accent: '#c99a3e' },
  rest_walk: { label: '휴식 / 산책', bgGradient: 'linear-gradient(180deg,#dce3f5 0%,#b8c5e3 100%)', motion: 'rest', accent: '#5f86ad' },
  fish_heist: { label: '생선가게 서리', bgGradient: 'linear-gradient(180deg,#e1f1f6 0%,#bedde8 100%)', motion: 'prowl', accent: '#3c859e' }, // v4.8.1 — 독립 활동 테마
  // 기존 키 호환
  sunbeam: { label: '햇볕 쬐기', bgGradient: 'linear-gradient(180deg,#fff3d6 0%,#f7d9a8 100%)', motion: 'walk', accent: '#e88b3a' },
  yarn: { label: '실타래 놀이', bgGradient: 'linear-gradient(180deg,#fde8ec 0%,#f7cbd4 100%)', motion: 'hop', accent: '#d95b76' },
  hunt: { label: '야생 사냥', bgGradient: 'linear-gradient(180deg,#e4f0dc 0%,#c7dec0 100%)', motion: 'hop', accent: '#4d8a4b' },
  butt_pat: { label: '궁디팡팡', bgGradient: 'linear-gradient(180deg,#fff0e2 0%,#f5d3b8 100%)', motion: 'hop', accent: '#d96b27' },
  star_walk: { label: '밤 산책', bgGradient: 'linear-gradient(180deg,#dce3f5 0%,#b8c5e3 100%)', motion: 'walk', accent: '#4f68a8' },
  fish: { label: '생선 서리', bgGradient: 'linear-gradient(180deg,#e1f1f6 0%,#bedde8 100%)', motion: 'hop', accent: '#3c859e' },
  default: { label: '오늘의 일정', bgGradient: 'linear-gradient(180deg,#fff9ef 0%,#f4e5cd 100%)', motion: 'walk', accent: '#b8763e' }
};

const FX_W = 344;
const FX_H = 222;

function ensureRunnerStyles() {
  if (document.getElementById('pm-stage-runner-v40-style')) return;
  const style = document.createElement('style');
  style.id = 'pm-stage-runner-v40-style';
  style.textContent = `
    .pm40-backdrop {
      position: fixed; inset: 0; z-index: 9990;
      background: rgba(38, 28, 20, 0.56);
      backdrop-filter: blur(3px);
      display: flex; align-items: stretch; justify-content: center;
      /* v4.10.1 — 한 화면 고정(100dvh): 실행창도 화면 안에 고정, 가운데만 스크롤 */
      padding: calc(6px + env(safe-area-inset-top, 0px)) 8px calc(6px + env(safe-area-inset-bottom, 0px));
      box-sizing: border-box; height: 100dvh; max-height: 100dvh;
      touch-action: manipulation;
      overflow: hidden;
    }
    .pm40-modal {
      width: 100%; max-width: 372px;
      flex: 1 1 auto; margin: 0 auto; height: 100%; max-height: calc(100dvh - 12px);
      background: #fffaf1;
      border: 2px solid #dfcaa8;
      border-radius: 22px;
      box-shadow: 0 18px 42px rgba(45, 30, 16, 0.28);
      padding: 12px 12px 0; box-sizing: border-box;
      display: flex; flex-direction: column; gap: 6px;
      font-family: inherit; color: #4d3826;
      user-select: none; -webkit-user-select: none;
      position: relative; overflow: hidden;
    }
    .pm40-body {
      flex: 1 1 auto; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
      display: flex; flex-direction: column; gap: 7px; padding: 1px 1px 2px;
    }
    .pm40-actions {
      flex: 0 0 auto; display: flex; flex-direction: column; gap: 4px;
      padding: 6px 0 max(10px, env(safe-area-inset-bottom, 10px));
      border-top: 1px solid rgba(190, 150, 100, 0.25);
      background: linear-gradient(180deg, rgba(255,250,241,0), rgba(255,250,241,.98) 22%);
    }
    .pm40-body .pm40-stage { flex: 0 0 auto; }
    @media (max-height: 700px) {
      .pm40-stage { max-height: 190px; aspect-ratio: auto; height: 190px; }
      .pm40-modal { padding-top: 10px; gap: 5px; }
      .pm40-manual-btn { padding: 11px 12px; font-size: 14.5px; }
      .pm40-plan-line { font-size: 9.5px; }
    }
    /* v4.2 — 상황 선택 보너스 이벤트(동네 인사 · 훈련) */
    .pm40-choice-layer {
      position: absolute; inset: 0; z-index: 30; border-radius: 22px;
      background: linear-gradient(180deg, rgba(255, 250, 241, 0.98) 0%, rgba(255, 243, 224, 0.98) 100%);
      display: flex; align-items: center; justify-content: center; padding: 14px; box-sizing: border-box;
      overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain;
      animation: pm40ChoiceIn 0.22s ease-out both;
    }
    .pm40-choice-layer[hidden] { display: none !important; }
    @keyframes pm40ChoiceIn { 0% { opacity: 0; transform: scale(0.95); } 100% { opacity: 1; transform: scale(1); } }
    .pm40-choice-card { position: relative; width: 100%; display: flex; flex-direction: column; gap: 7px; margin: auto 0; flex: 0 0 auto; }
    /* v4.4 — 상황 선택 카드에도 그 상황의 활동 수채화를 함께 (상황 문구 ↔ 일러스트 매칭) */
    .pm40-choice-art {
      align-self: center; width: min(200px, 62%); aspect-ratio: 4 / 3;
      border-radius: 14px; overflow: hidden; border: 1.5px solid #e2be84;
      box-shadow: 0 4px 10px rgba(90, 60, 30, 0.16); background: #f6e8cf;
    }
    .pm40-choice-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pm40-choice-cap { align-self: center; padding: 4px 12px; border-radius: 999px; background: #ffe9c2; border: 1.5px solid #eab26c; font-size: 12px; font-weight: 900; color: #8a4a12; }
    .pm40-choice-prompt { margin: 2px 0 0; font-size: 15px; font-weight: 900; color: #4d3826; line-height: 1.4; text-align: center; word-break: keep-all; }
    .pm40-choice-hint { font-size: 11px; font-weight: 800; color: #8a6a48; text-align: center; }
    .pm40-choice-opts { display: flex; flex-direction: column; gap: 8px; margin-top: 2px; }
    .pm40-choice-opt {
      width: 100%; padding: 13px 12px; border-radius: 15px; border: 1.5px solid #e2be84; text-align: left;
      background: linear-gradient(180deg, #fffdf8 0%, #ffefd8 100%); color: #5b3d20; font-family: inherit;
      font-size: 13.5px; font-weight: 900; line-height: 1.35; cursor: pointer; touch-action: manipulation;
      box-shadow: 0 3px 0 rgba(180, 130, 70, 0.22);
    }
    .pm40-choice-opt:active { transform: translateY(1px); }
    .pm40-choice-timer { height: 8px; border-radius: 999px; background: #f0dfc4; overflow: hidden; margin-top: 4px; }
    .pm40-choice-timer-fill { height: 100%; width: 100%; border-radius: 999px; background: linear-gradient(90deg, #ffc16b, #f08a24); transition: width 0.08s linear; }
    /* v4.6 — 카드가 화면에 보이기 전에는 타이머가 줄지 않고 '카드를 보면 시작'만 보인다 (카드 상단 가장자리에 붙어 일부만 보여도 읽힌다) */
    .pm40-choice-timer-state {
      position: absolute; top: -14px; left: 50%; transform: translateX(-50%); z-index: 3;
      padding: 4px 12px; border-radius: 999px; background: #fff3d6; border: 1.5px solid #eab26c;
      box-shadow: 0 3px 8px rgba(120, 70, 20, 0.18);
      font-size: 11px; font-weight: 900; color: #a8551a; text-align: center; line-height: 1.3; white-space: nowrap;
    }
    .pm40-choice-timer-state[hidden] { display: none !important; }
    .pm40-choice-note { font-size: 10.5px; font-weight: 800; color: #8a6a48; text-align: center; line-height: 1.3; }
    .pm40-choice-reply {
      padding: 8px 10px; border-radius: 12px; font-size: 11.5px; font-weight: 800; line-height: 1.35;
      background: #eef7ec; border: 1px solid #bcd9b4; color: #2a6a43;
    }
    .pm40-choice-reply[data-choice-outcome="other"], .pm40-choice-reply[data-choice-outcome="timeout"] {
      background: #fdf3e3; border-color: #e8c99a; color: #7a5216;
    }
    .pm40-choice-reply[hidden] { display: none !important; }
    .pm40-header {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .pm40-title {
      font-size: 14px; font-weight: 800; color: #5c4028;
    }
    .pm40-controls { display: flex; align-items: center; gap: 5px; flex: 0 0 auto; }
    .pm40-speed-btn, .pm40-pause-btn {
      border: 1.5px solid #d5ba93; background: #fff3df; color: #6e4e31;
      border-radius: 999px; padding: 4px 11px;
      font-size: 12px; font-weight: 800; cursor: pointer;
      font-family: inherit; touch-action: manipulation; white-space: nowrap;
    }
    .pm40-speed-btn[data-speed="2"] {
      background: #f28a49; border-color: #df7230; color: #fff;
    }
    .pm40-pause-btn[data-paused="1"] {
      background: #5c86c7; border-color: #466da9; color: #fff;
    }
    .pm40-bonus-banner {
      padding: 10px 12px; border-radius: 14px;
      background: linear-gradient(180deg, #fff1c9 0%, #ffd98a 100%);
      border: 2.5px solid #f08a24;
      box-shadow: 0 0 0 3px rgba(255, 176, 60, 0.28), 0 6px 14px rgba(180, 90, 16, 0.22);
      text-align: center;
      animation: pm40BonusPop 0.34s cubic-bezier(0.22, 1.4, 0.4, 1) both;
    }
    .pm40-bonus-banner[hidden] { display: none !important; }
    .pm40-bonus-main {
      font-size: 15px; font-weight: 900; color: #a8330c;
      letter-spacing: -0.3px; line-height: 1.25;
      text-shadow: 0 1px 0 #fff6da;
    }
    .pm40-bonus-sub { margin-top: 3px; font-size: 10.5px; font-weight: 800; color: #8a4a12; line-height: 1.3; }
    @keyframes pm40BonusPop {
      0% { opacity: 0; transform: scale(0.86) translateY(-4px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    .pm40-slots {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
    }
    .pm40-slot-pill {
      padding: 6px 6px; border-radius: 10px;
      background: #f5ead8; border: 1.5px solid #e4d2b6;
      font-size: 11px; font-weight: 700; text-align: center;
      color: #8a7158; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      transition: all 0.18s ease;
    }
    .pm40-slot-pill[data-state="active"] {
      background: #ffe8cd; border-color: #eb8c44; color: #6c3a14;
      transform: translateY(-1px);
    }
    .pm40-slot-pill[data-state="done"] {
      background: #e6f3df; border-color: #9ec48e; color: #3f6632;
    }
    .pm40-slot-pill[data-bonus="120"], .pm40-slot-pill[data-bonus="110"] {
      box-shadow: 0 0 0 2px rgba(240, 138, 36, 0.38);
    }
    .pm40-slot-pill[data-bonus="120"]::after, .pm40-slot-pill[data-bonus="110"]::after { content: ' 🔥'; }
    .pm40-stage {
      position: relative; width: 100%; height: auto; aspect-ratio: 4 / 3;
      border-radius: 16px; overflow: hidden;
      border: 2px solid #e6d3b5;
      background-size: cover; background-position: center;
    }
    /* v4.4 — 자동 실행 활동 수채화(768×576 = 4:3) 카드. 잘림·비율 왜곡 없이 꽉 채운다 */
    .pm40-stage-art {
      position: absolute; inset: 0; width: 100%; height: 100%;
      object-fit: cover; object-position: center; z-index: 0; display: block;
      transform-origin: center;
      animation: pm40ArtDrift 11s ease-in-out infinite alternate;
    }
    .pm40-stage-art[hidden] { display: none !important; }
    @keyframes pm40ArtDrift {
      0% { transform: scale(1.0); }
      100% { transform: scale(1.045); }
    }
    .pm40-scene-caption {
      font-size: 11px; font-weight: 800; color: #5c4028; line-height: 1.35;
      padding: 5px 10px; border-radius: 11px;
      background: rgba(255, 250, 240, 0.94); border: 1px solid rgba(200, 168, 124, 0.6);
      word-break: keep-all;
      display: flex; align-items: center; gap: 5px;
    }
    .pm40-scene-caption[hidden] { display: none !important; }
    .pm40-scene-caption .pm40-scene-tag {
      flex: 0 0 auto; font-size: 9.5px; font-weight: 900; color: #8a4a12;
      padding: 2px 7px; border-radius: 999px; background: #ffe9c2; border: 1px solid #eab26c;
    }
    .pm40-modal.is-paused .pm40-stage::after {
      content: ''; position: absolute; inset: 0; z-index: 6;
      background: rgba(40, 30, 20, 0.16); pointer-events: none;
    }
    .pm40-stage-wash {
      position: absolute; inset: 0; z-index: 1;
      background: radial-gradient(circle at 50% 35%, rgba(255,255,255,0.10), rgba(74,50,28,0.14));
      pointer-events: none;
    }
    .pm40-fx-canvas {
      position: absolute; inset: 0; z-index: 1;
      width: 100%; height: 100%; display: block;
      pointer-events: none;
    }
    .pm40-fx-dom {
      position: absolute; inset: 0; z-index: 3;
      pointer-events: none; overflow: hidden;
    }
    .pm40-fx-badge {
      position: absolute;
      font-size: 16px; font-weight: 900; line-height: 1;
      filter: drop-shadow(0 2px 2px rgba(40, 26, 10, 0.25));
      animation: pm40FxRise 1.25s ease-out forwards;
      will-change: transform, opacity;
    }
    @keyframes pm40FxRise {
      0% { opacity: 0; transform: translateY(8px) scale(0.7) rotate(-6deg); }
      22% { opacity: 1; transform: translateY(0) scale(1.08) rotate(3deg); }
      100% { opacity: 0; transform: translateY(-34px) scale(1.0) rotate(-4deg); }
    }
    .pm40-badge {
      position: absolute; top: 10px; left: 10px; z-index: 4;
      padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 250, 240, 0.92);
      border: 1px solid rgba(190, 155, 110, 0.45);
      font-size: 12px; font-weight: 800; color: #5c4028;
      max-width: 66%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .pm40-countdown {
      position: absolute; top: 10px; right: 10px; z-index: 4;
      padding: 4px 9px; border-radius: 999px;
      background: rgba(255, 246, 226, 0.95);
      border: 1.5px solid #eab26c;
      font-size: 12px; font-weight: 900; color: #8a4a12;
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .pm40-countdown[data-paused="1"] { background: #5c86c7; border-color: #466da9; color: #fff; }
    .pm40-progress-track {
      position: absolute; left: 10px; right: 10px; bottom: 10px; height: 10px; z-index: 5;
      border-radius: 999px; background: rgba(255,255,255,0.72);
      border: 1px solid rgba(160, 120, 70, 0.28);
      overflow: hidden; box-shadow: inset 0 1px 2px rgba(90, 60, 30, 0.15);
    }
    .pm40-progress-fill {
      width: 0%; height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #ffc16b, #ff7a4d);
      transition: width 0.06s linear;
    }
    .pm40-cat-wrap {
      position: absolute; bottom: 34px; left: 50%; z-index: 2;
      width: 112px; height: 112px;
      transform: translate(-50%, 0);
      display: flex; align-items: center; justify-content: center;
      pointer-events: none;
      will-change: transform;
    }
    .pm40-cat-img {
      width: 100%; height: 100%; object-fit: contain;
      filter: drop-shadow(0 6px 8px rgba(60,40,20,0.22));
    }
    .pm40-cat-img[hidden], .pm40-cat-fallback[hidden] { display: none !important; }
    .pm40-cat-wrap[hidden] { display: none !important; }
    .pm40-cat-fallback {
      width: 78px; height: 78px; border-radius: 50%;
      background: #f5d6a7; border: 2.5px solid #7a583b;
      display: flex; align-items: center; justify-content: center;
      font-size: 36px; box-shadow: 0 6px 10px rgba(60,40,20,0.18);
    }
    .pm40-zzz {
      position: absolute; right: 18px; top: 46px; z-index: 3;
      font-size: 15px; font-weight: 900; color: #5b6f9a;
      text-shadow: 0 1px 0 #fff;
      animation: pm40Zzz 1.6s ease-in-out infinite;
      pointer-events: none;
    }
    .pm40-zzz[hidden] { display: none !important; }
    @keyframes pm40Zzz {
      0%, 100% { opacity: 0.45; transform: translateY(2px) scale(0.92); }
      50% { opacity: 1; transform: translateY(-4px) scale(1.06); }
    }
    .pm40-cat-line {
      position: absolute; left: 10px; right: 10px; bottom: 26px; z-index: 4;
      padding: 4px 9px; border-radius: 12px;
      background: rgba(255, 252, 245, 0.92);
      border: 1px solid rgba(200, 168, 124, 0.55);
      font-size: 10.5px; font-weight: 800; color: #5c4028; text-align: center;
      line-height: 1.3; pointer-events: none;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .pm40-popup-layer {
      position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden;
    }
    .pm40-popup {
      position: absolute; left: 50%; top: 46%;
      transform: translate(-50%, 0);
      font-size: 15px; font-weight: 900;
      text-shadow: 0 2px 0 #fff, 0 -1px 0 #fff, 1px 0 0 #fff, -1px 0 0 #fff;
      white-space: nowrap;
      animation: pm40FloatUp 1.05s ease-out forwards;
    }
    @keyframes pm40FloatUp {
      0% { opacity: 0; transform: translate(-50%, 10px) scale(0.86); }
      20% { opacity: 1; transform: translate(-50%, -4px) scale(1.06); }
      100% { opacity: 0; transform: translate(-50%, -48px) scale(0.96); }
    }
    .pm40-plan-line {
      font-size: 10px; font-weight: 800; color: #6b543c; line-height: 1.35;
      padding: 0 2px; min-height: 13px;
    }
    /* v4.5 — 미니게임 중심성: 실행 전 한 줄 보상 비교(자동 +X / 직접 성공 시 +Y · 차이 +Z) */
    .pm40-plan-compare {
      font-size: 11px; font-weight: 900; color: #8a3a0c; line-height: 1.35;
      padding: 5px 9px; border-radius: 10px; background: #fff1d6; border: 1.5px solid #e8b06a;
      text-align: center; word-break: keep-all;
    }
    .pm40-plan-compare[hidden] { display: none !important; }
    .pm40-choice-compare {
      font-size: 11.5px; font-weight: 900; color: #8a3a0c; line-height: 1.35; text-align: center; word-break: keep-all;
      padding: 5px 9px; border-radius: 10px; background: #fff1d6; border: 1.5px solid #e8b06a;
    }
    .pm40-choice-compare[hidden] { display: none !important; }
    .pm40-last-result {
      font-size: 10px; font-weight: 800; color: #2a6a43; line-height: 1.35;
      padding: 4px 8px; border-radius: 10px;
      background: #eef7ec; border: 1px solid #bcd9b4;
    }
    .pm40-last-result[hidden] { display: none !important; }
    .pm40-last-result[data-bonus="120"], .pm40-last-result[data-bonus="110"] {
      background: linear-gradient(180deg, #fff6d9, #ffe3a6);
      border-color: #f0a23a; color: #8a3a0c;
    }
    /* v4.3.2 — 미니게임 결과 한 줄 대조: 예고 → 등급 → 실제 지급 */
    .pm40-result-compare {
      font-size: 9.5px; font-weight: 800; color: #6b4a2a; line-height: 1.4;
      padding: 4px 8px; border-radius: 10px; background: #fff4e0; border: 1px solid #e8c894;
      word-break: keep-all;
    }
    /* v4.10.3 — 예고 / 미니게임 자체 보상 / 최종 합계 분리 3줄 대조 */
    .pm40-result-compare .pm40-cmp-main { font-weight: 900; color: #5a3d22; }
    .pm40-result-compare .pm40-cmp-line { font-weight: 800; line-height: 1.45; padding-left: 6px; margin-top: 2px; }
    .pm40-result-compare .pm40-cmp-line--promise { color: #6b4a2a; }
    .pm40-result-compare .pm40-cmp-line--self { color: #9a5320; }
    .pm40-result-compare .pm40-cmp-line--total { color: #1f5a3a; font-weight: 900; }
    .pm40-result-compare[hidden] { display: none !important; }
    .pm40-result-compare small { display: block; font-weight: 700; font-size: 9px; color: #8a6b49; margin-top: 2px; }
    .pm40-manual-btn {
      width: 100%; border: 2px solid #ffd18b; border-radius: 15px;
      padding: 14px 14px;
      background: linear-gradient(180deg, #ff9e3d 0%, #f0601c 55%, #e04e12 100%);
      color: #fff; font-size: 15.5px; font-weight: 900; letter-spacing: -0.2px;
      box-shadow: 0 4px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30), 0 8px 18px rgba(200, 90, 20, 0.28);
      cursor: pointer; touch-action: manipulation; font-family: inherit;
      text-shadow: 0 1px 1px rgba(120, 40, 0, 0.35);
      animation: pm40ManualPulse 1.4s ease-in-out infinite;
    }
    .pm40-manual-btn:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30);
    }
    .pm40-manual-btn:disabled {
      opacity: 0.55; cursor: default; transform: none; animation: none;
    }
    @keyframes pm40ManualPulse {
      0%, 100% { box-shadow: 0 4px 0 #b8420c, 0 0 0 3px rgba(255, 170, 70, 0.30), 0 8px 18px rgba(200, 90, 20, 0.28); }
      50% { box-shadow: 0 4px 0 #b8420c, 0 0 0 6px rgba(255, 190, 90, 0.45), 0 8px 22px rgba(240, 110, 20, 0.40); }
    }
    .pm40-manual-hint {
      margin-top: -2px; font-size: 10.5px; font-weight: 800; color: #b0430e;
      text-align: center; line-height: 1.3;
    }
  `;
  document.head.appendChild(style);
}

function resolveTheme(slot) {
  const key = slot.activityId || slot.minigameId || slot.id || 'default';
  const base = DEFAULT_ACTIVITY_THEMES[key] || DEFAULT_ACTIVITY_THEMES.default;
  const profile = ACTIVITY_STAGE_PROFILES[key] || {};
  const pose = slot.catPose || profile.pose || 'happy';
  const motion = slot.motion || profile.motion || base.motion;
  const poseSeq = Array.isArray(slot.poseSeq) && slot.poseSeq.length ? slot.poseSeq.slice() : (Array.isArray(profile.poses) && profile.poses.length ? profile.poses.slice() : [pose]);
  const motionSeq = Array.isArray(slot.motionSeq) && slot.motionSeq.length ? slot.motionSeq.slice() : (Array.isArray(profile.motions) && profile.motions.length ? profile.motions.slice() : [motion]);
  const fxMeta = ACTIVITY_STAGE_FX[key] || ACTIVITY_STAGE_FX.default;
  return {
    key,
    label: slot.title || slot.label || base.label,
    bgUrl: slot.bgUrl || slot.backgroundUrl || '',
    bgGradient: slot.bgGradient || base.bgGradient,
    motion,
    motions: motionSeq,
    accent: slot.accent || base.accent,
    pose,
    poses: poseSeq,
    catImageUrl: slot.catImageUrl || '',
    stageArt: slot.stageArt || null, // v4.4 — 활동 수채화 294장 (품종·활동·계절·최근 이력 반영)
    lines: Array.isArray(slot.catLines) && slot.catLines.length ? slot.catLines : (profile.lines || []),
    zzz: typeof slot.zzz === 'boolean' ? slot.zzz : !!profile.zzz,
    fxType: slot.fx || profile.fx || fxMeta.type,
    fxBadges: Array.isArray(slot.fxBadges) && slot.fxBadges.length ? slot.fxBadges : fxMeta.badges
  };
}

/** 페이즈(0~n-1) 경계 — 3단계: 0~40% · 40~78% · 78~100% / 2단계: 0~50% · 50~100% */
function phaseIndexFor(ratio, count) {
  if (count <= 1) return 0;
  if (count === 2) return ratio < 0.5 ? 0 : 1;
  if (ratio < 0.4) return 0;
  if (ratio < 0.78) return 1;
  return 2;
}

function lineIndexFor(ratio, count) {
  if (count <= 1) return 0;
  if (count === 2) return ratio < 0.5 ? 0 : 1;
  if (ratio < 0.4) return 0;
  if (ratio < 0.78) return 1;
  return 2;
}

function scaleRewards(baseRewards = {}, pct = REWARD_PCT_V49.B) {
  // v4.9 — 퍼센트 정수(70/100/110/120…)를 받아 양수만 단일 규칙으로, 음수 트레이드오프는 그대로
  return scaleRewardMapV49(baseRewards || {}, clampPctV49(pct));
}

function formatPopupEntries(rewards = {}) {
  const list = [];
  for (const [k, v] of Object.entries(rewards)) {
    if (typeof v !== 'number' || v === 0) continue;
    const label = STAT_LABELS[k] || k;
    const sign = v > 0 ? '+' : '';
    const isCoin = k === 'coins' || k === 'gold';
    list.push({
      text: isCoin ? `🪙 ${label} ${sign}${v}` : `${label} ${sign}${v}`,
      color: isCoin ? '#d97706' : v > 0 ? '#e0583c' : '#5b6b7a'
    });
  }
  return list;
}

function formatActualSummary(res) {
  const a = res && res.actual ? res.actual : null;
  const out = (res && res.manualOutcome && res.manualOutcome.payload && res.manualOutcome.payload.out) || null;
  const parts = [];
  const combined = {};
  const stats = a && a.appliedStats && typeof a.appliedStats === 'object' ? a.appliedStats : null;
  if (stats) {
    for (const [k, v] of Object.entries(stats)) {
      if (!Number(v)) continue;
      combined[k] = (combined[k] || 0) + Number(v);
    }
  } else if (res && res.rewards) {
    for (const [k, v] of Object.entries(res.rewards)) {
      if (!Number(v)) continue;
      const label = k === 'coins' || k === 'gold' ? '엽전' : STAT_LABELS[k] || k;
      parts.push(`${label} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    }
  }
  // v4.3.2 — 직접 플레이 미니게임 자체 보상(out.delta)을 합쳐 '실제 지급'을 보여 준다
  if (out && out.delta && typeof out.delta === 'object') {
    for (const [k, v] of Object.entries(out.delta)) {
      if (!Number(v)) continue;
      combined[k] = (combined[k] || 0) + Number(v);
    }
  }
  for (const [k, v] of Object.entries(combined)) {
    if (!Number(v)) continue;
    if (k === 'stamina') continue; // 체력은 활동 생활 델타 + 미니게임 체력 보상 합산으로 아래에서 한 번만 표시
    parts.push(`${STAT_LABELS[k] || k} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
  }
  if (a) {
    const coinsTotal = Math.round(Number(a.coinGain) || 0) + Math.round(Number((out && out.coinsGained) || 0));
    const foodTotal = Math.round(Number(a.foodGain) || 0) + Math.round(Number((out && out.foodGained) || 0));
    if (coinsTotal) parts.push(`엽전 +${coinsTotal}`);
    if (foodTotal) parts.push(`사료 +${foodTotal}`);
    const staminaTotal = Math.round(Number(a.staminaDelta) || 0) + Math.round(Number((out && out.delta && out.delta.stamina) || 0));
    if (staminaTotal) parts.push(`체력 ${staminaTotal > 0 ? '+' : ''}${staminaTotal}`);
    if (a.moodDelta) parts.push(`기분 ${a.moodDelta > 0 ? '+' : ''}${Math.round(a.moodDelta)}`);
    const nd = a.needsDelta || {};
    const needLabels = { full: '배부름', clean: '청결', health: '건강' };
    for (const [k, v] of Object.entries(nd)) {
      if (!Number(v)) continue;
      parts.push(`${needLabels[k] || k} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    }
    // v4.6 — 상한(500) 초과분 → 앨범 조각
    if (Number(a.albumShardsGained) > 0) parts.push(`🧩 앨범 조각 +${Math.round(Number(a.albumShardsGained))}`);
  }
  const pct = res && res.rewardPct != null ? Number(res.rewardPct) : Math.round((Number(res && res.rewardMultiplier) || 1) * 100);
  if (res && (res.mode === 'manual' || res.mode === 'choice') && pct > 100) parts.push(`🔥 ${pct}% 보너스`);
  else if (pct !== 100) parts.push(`${pct}%`);
  return parts.join(' · ');
}

/** v4.10.3 — 등급표 한 줄 문자열('순응 +1 · 유대감 +2 · 엽전 +6')을 맵으로 되읽어 합계=예고+자체 검산에 쓴다 */
const REWARD_LINE_KEY_OF = { 순응: 'obedience', 야생: 'wild', 호기심: 'curiosity', 유대감: 'bond', 체력: 'stamina', 엽전: 'coins', 사료: 'food' };
function parseRewardLineParts(text = '') {
  const out = {};
  const re = /(순응|야생|호기심|유대감|체력|엽전|사료)\s*([+-]?\d+)/g;
  let m;
  while ((m = re.exec(String(text || '')))) {
    const k = REWARD_LINE_KEY_OF[m[1]];
    if (!k) continue;
    out[k] = (out[k] || 0) + Number(m[2]);
  }
  return out;
}
function rewardMapsEqual(a = {}, b = {}) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const av = Math.round(Number(a[k]) || 0);
    const bv = Math.round(Number(b[k]) || 0);
    if (av !== bv) return false;
  }
  return true;
}
/** v4.11.1 — 보상 맵을 '순응 +1 · 야생 +2 · 엽전 +3' 순서로 되돌려 표기 (3줄 대조 직접 성공 보너스 분리 표시용) */
const REWARD_LINE_ORDER_V4111 = ['obedience', 'wild', 'curiosity', 'bond', 'stamina', 'coins', 'food'];
function rewardMapToLineV4111(map = {}) {
  const labelOf = (k) => (k === 'coins' || k === 'gold' ? '엽전' : k === 'food' ? '사료' : k === 'stamina' ? '체력' : STAT_LABELS[k] || k);
  return REWARD_LINE_ORDER_V4111
    .filter((k) => Number(map[k]))
    .map((k) => `${labelOf(k)} ${Number(map[k]) > 0 ? '+' : ''}${Math.round(Number(map[k]))}`)
    .join(' · ');
}

/** v4.3.2 (M-3) — 미니게임 결과 화면 한 줄 대조: 예고 보상 → 획득 등급 → 실제 지급 (+ 예고에 없던 항목 이유) */
function formatResultCompare(res) {
  if (!res || res.mode !== 'manual' || !res.manualOutcome) return null;
  const slot = res.slot || {};
  const outcome = res.manualOutcome || {};
  const payload = outcome.payload || {};
  const out = payload.out || null;
  const a = res.actual || null;
  const combined = {};
  for (const [k, v] of Object.entries((a && a.appliedStats) || {})) {
    if (Number(v)) combined[k] = (combined[k] || 0) + Number(v);
  }
  for (const [k, v] of Object.entries((out && out.delta) || {})) {
    if (Number(v)) combined[k] = (combined[k] || 0) + Number(v);
  }
  const planStats = slot.planStats || {};
  const planKeys = new Set(Object.keys(planStats));
  const extra = [];
  const tradeoff = [];
  for (const [k, v] of Object.entries(combined)) {
    if (!Number(v)) continue;
    if (!planKeys.has(k)) extra.push(`${STAT_LABELS[k] || k} ${Number(v) > 0 ? '+' : ''}${Math.round(Number(v))}`);
    if (Number(v) < 0 && (k === 'obedience' || k === 'wild')) tradeoff.push(`${STAT_LABELS[k] || k} ${Math.round(Number(v))}`);
  }
  const gradeNorm = outcome.grade || '';
  const raw = payload.rawGrade || '';
  const title = payload.gradeTitle || '';
  const gradeKey = gradeKeyV49(gradeNorm) || gradeKeyV49(raw) || '';
  const gradeLabel = gradeKey
    ? `${gradeKey} ${rewardPctV49(gradeKey)}%${title ? ` (${title})` : ''}`
    : `${gradeNorm}${raw ? `(${raw}${title ? ' ' + title : ''})` : ''}`;
  const pct = res.rewardPct != null ? Number(res.rewardPct) : Math.round((Number(res.rewardMultiplier) || 1) * 100);
  // v4.9 — '그만두기'는 실패가 아니라 자동 진행과 같은 70% 지급(직접 플레이 보상 없음). F 등급도 60% 지급.
  const cancelled = !!outcome.cancelled;
  const summary = formatActualSummary(res);
  // v4.10.2 (뮤즈⑤) — 예고는 "이번 판에 실제로 받은 등급/배율"의 지급표 행으로 계산 (직접 S 120% 미리보기를 예고로 쓰지 않는다)
  //   · 시작 직후 바로 그만두기(F 60%) → 등급표 F 행 · 충분히 하고 그만두기(자동 70%) → 자동 70% 예고 줄
  const byPct = slot.gradeTableParts && slot.gradeTableParts.byPct ? slot.gradeTableParts.byPct : null;
  let expectLabel;
  let plan;
  if (cancelled && pct !== REWARD_PCT_V49.F) {
    expectLabel = `자동 ${pct}% 기준`;
    plan = slot.planText || slot.directText || '';
  } else {
    const keyUse = cancelled ? 'F' : gradeKey;
    if (byPct && keyUse && byPct[keyUse]) {
      expectLabel = `등급표 ${keyUse} ${pct}%`;
      plan = byPct[keyUse];
    } else if (slot.v42Choice) {
      expectLabel = '알맞은 선택 보너스 기준';
      plan = slot.directText || slot.planText || '';
    } else {
      expectLabel = '직접 B 100%~S 120% 기준';
      plan = slot.directText || slot.planText || '';
    }
  }
  const notes = [];
  if (cancelled) notes.push(pct === REWARD_PCT_V49.F
    ? `시작 직후 바로 그만둠은 F ${pct}% 정산 — 충분히 플레이한 뒤 그만두면 자동 ${AUTO_PCT_V49}%`
    : `그만둠은 실패가 아니라 자동 진행과 같은 ${pct}% 결과(직접 플레이 보너스 없음)`);
  if (tradeoff.length) notes.push(`${tradeoff.join(' · ')} 같은 활동 고유의 트레이드오프(등급과 무관하게 유지)`);

  // v4.10.3 (뮤즈 #3) — 예고(등급표) / 미니게임 자체 보상 / 최종 합계(실제 = 예고 + 자체)를 분리한 3줄 대조
  //   · 미니게임 자체 보상(out.delta + out.coinsGained + out.foodGained)을 별도 줄로 밝혀
  //     예고(등급표)와 실제의 차이가 한눈에 읽히게 한다.
  //   · 상한(500) 클램프가 걸린 칸은 최종 합계가 예고+자체보다 작을 수 있고(eq=false), 앨범 조각 안내가 붙는다.
  if (!cancelled && out) {
    const labelOf = (k) => (k === 'coins' || k === 'gold' ? '엽전' : k === 'food' ? '사료' : k === 'stamina' ? '체력' : STAT_LABELS[k] || k);
    const selfMap = {};
    for (const [k, v] of Object.entries(out.delta || {})) {
      const n = Math.round(Number(v) || 0);
      if (n) selfMap[k] = (selfMap[k] || 0) + n;
    }
    const selfCoins = Math.round(Number(out.coinsGained) || 0);
    if (selfCoins) selfMap.coins = (selfMap.coins || 0) + selfCoins;
    const selfFood = Math.round(Number(out.foodGained) || 0);
    if (selfFood) selfMap.food = (selfMap.food || 0) + selfFood;
    const selfParts = Object.entries(selfMap)
      .filter(([, v]) => Number(v))
      .map(([k, v]) => `${labelOf(k)} ${v > 0 ? '+' : ''}${v}`);
    const promiseMap = parseRewardLineParts(plan || '');
    const totalMap = {};
    for (const [k, v] of Object.entries(combined)) {
      if (k === 'stamina' || !Number(v)) continue;
      totalMap[k] = (totalMap[k] || 0) + Math.round(Number(v));
    }
    if (a) {
      const coinsTotal = Math.round(Number(a.coinGain) || 0) + selfCoins;
      if (coinsTotal) totalMap.coins = (totalMap.coins || 0) + coinsTotal;
      const foodTotal = Math.round(Number(a.foodGain) || 0) + selfFood;
      if (foodTotal) totalMap.food = (totalMap.food || 0) + foodTotal;
    }
    const expectMap = {};
    for (const [k, v] of Object.entries(promiseMap)) if (k !== 'stamina' && Number(v)) expectMap[k] = (expectMap[k] || 0) + Number(v);
    for (const [k, v] of Object.entries(selfMap)) if (k !== 'stamina' && Number(v)) expectMap[k] = (expectMap[k] || 0) + Number(v);
    const eq = rewardMapsEqual(expectMap, totalMap);
    if (!eq) notes.push('상한(500) 등으로 일부 성장분이 제한돼 실제 합계가 예고+자체와 다를 수 있어요');
    if (Number((a && a.albumShardsGained) || 0) > 0) notes.push(`상한(500)에 닿아 남은 성장분은 앨범 조각 +${Math.round(Number(a.albumShardsGained))}로 전환`);
    const head = `🔎 예고→등급→합계 · 등급: ${gradeLabel}`;
    // v4.11.1 — 직접 성공(S·A·B) 핵심 스탯 보너스 분리 표기: 예고(등급표) 줄을 '기본 성장 + 직접 성공 보너스'로 나눠 보여 준다
    //   · promiseMap(예고 전체) 과 eq(오차 0) 계산은 그대로 — 표시만 분리한다.
    //   · 상한(500)으로 예고 값이 잘렸으면 보너스 표시분도 잘린 값 안에서 나눈다 (기본 + 보너스 = 예고 값).
    const directBonus = a && a.directSuccessBonus && Number(a.directSuccessBonus.amount) > 0 ? a.directSuccessBonus : null;
    let promiseText = `예고(${expectLabel}): ${plan || '예고 없음'}`;
    let bonusShown = 0;
    let bonusBaseShown = 0;
    if (directBonus && directBonus.stat) {
      const statTotal = Number(promiseMap[directBonus.stat]) || 0;
      if (statTotal > 0) {
        bonusShown = Math.min(Math.round(Number(directBonus.amount) || 0), Math.round(statTotal));
        bonusBaseShown = Math.round(statTotal) - bonusShown;
        if (bonusShown > 0) {
          const baseMap = { ...promiseMap, [directBonus.stat]: bonusBaseShown };
          const baseText = rewardMapToLineV4111(baseMap) || '없음';
          const statLabel = STAT_LABELS[directBonus.stat] || directBonus.stat;
          promiseText = `예고(${expectLabel}): 기본 성장 ${baseText} + 직접 성공 보너스 ${statLabel} +${bonusShown}`;
        }
      }
    }
    const lines = [
      { kind: 'promise', text: promiseText, bonus: bonusShown ? { stat: directBonus.stat, amount: bonusShown, base: bonusBaseShown, bonusBase: Number(directBonus.base) || 0, bonusAzit: Number(directBonus.azit) || 0 } : null },
      { kind: 'self', text: `미니게임 자체 보상: ${selfParts.length ? selfParts.join(' · ') : '없음'}` },
      { kind: 'total', text: `최종 합계(실제)${eq ? ' = 예고 + 자체' : ''}: ${summary || '변경 없음'}` },
    ];
    return {
      text: [head, ...lines.map((l) => l.text)].join('\n'),
      head,
      lines,
      eq,
      bonus: bonusShown ? { stat: directBonus.stat, amount: bonusShown, base: bonusBaseShown, bonusBase: Number(directBonus.base) || 0, bonusAzit: Number(directBonus.azit) || 0 } : null,
      breakdown: { promise: promiseMap, self: selfMap, total: totalMap, expect: expectMap },
      note: notes.length ? `※ ${notes.join(' / ')}` : '',
    };
  }
  // 그만두기·자체 보상 없는 경로 — 기존 한 줄 대조 그대로
  const directBonusFlat = a && a.directSuccessBonus && Number(a.directSuccessBonus.amount) > 0 ? a.directSuccessBonus : null;
  const bonusSuffix = directBonusFlat
    ? ` · 직접 성공 보너스 ${STAT_LABELS[directBonusFlat.stat] || directBonusFlat.stat} +${Math.round(Number(directBonusFlat.amount))}`
    : '';
  const text = cancelled
    ? (pct === REWARD_PCT_V49.F
        ? `🔎 예고→등급→실제 · 예고(${expectLabel}): ${plan || '예고 없음'} → 바로 그만둠(시작 직후) → F ${pct}% 정산 실제: ${summary || '변경 없음'}`
        : `🔎 예고→등급→실제 · 예고(${expectLabel}): ${plan || '예고 없음'} → 그만둠 → 자동 진행(성장·엽전 ${pct}%) 실제: ${summary || '변경 없음'}`)
    : `🔎 예고→등급→실제 · 예고(${expectLabel}): ${plan || '예고 없음'}${bonusSuffix} → 등급: ${gradeLabel} → 실제: ${summary || '변경 없음'}`;
  if (extra.length) notes.push(`예고에 없던 항목(${extra.join(' · ')})은 미니게임 자체 보상`);
  if (Number((a && a.albumShardsGained) || 0) > 0) notes.push(`상한(500)에 닿아 남은 성장분은 앨범 조각 +${Math.round(Number(a.albumShardsGained))}로 전환`);
  return { text, note: notes.length ? `※ ${notes.join(' / ')}` : '' };
}

/* =========================================================================
 * v4.0.6 — 활동별 캔버스 미니 이펙트 (10초 내내 생동감 있게)
 * ========================================================================= */
function createStageFxState() {
  return {
    type: 'default',
    t: 0,
    particles: [],
    seed: Math.random() * 100,
    dustAcc: 0,
    leafAcc: 0,
    sparkAcc: 0,
    heartAcc: 0,
    starAcc: 0,
    zzzAcc: 0,
    alertAcc: 0,
    noteAcc: 0,
    ringAcc: 0,
    badgeAcc: 0,
    spawnedCount: 0
  };
}

function pushFxParticle(fx, p) {
  fx.particles.push(p);
  if (fx.particles.length > 140) fx.particles.splice(0, fx.particles.length - 140);
}

function spawnInitialFx(fx, type) {
  const rand = (a, b) => a + Math.random() * (b - a);
  if (type === 'hunt') {
    for (let i = 0; i < 6; i += 1) pushFxParticle(fx, { kind: 'dust', x: rand(60, FX_W - 60), y: FX_H - 44 + rand(-4, 8), vx: rand(-26, 26), vy: rand(-18, -4), life: 0.5, max: 0.5, size: rand(2.6, 5.2), color: '#e6d2ad', grav: 8, rot: 0, vr: 0 });
    for (let i = 0; i < 3; i += 1) pushFxParticle(fx, { kind: 'leaf', x: rand(20, FX_W - 20), y: rand(70, FX_H - 70), vx: rand(-34, 34), vy: rand(-22, -4), life: 0.8, max: 0.8, size: rand(3, 5), color: '#7fae5c', grav: 26, rot: rand(0, 6.28), vr: rand(-4, 4) });
  } else if (type === 'patrol') {
    for (let i = 0; i < 2; i += 1) pushFxParticle(fx, { kind: 'alert', x: rand(40, FX_W - 40), y: rand(52, 92), vx: 0, vy: -10, life: 0.9, max: 0.9, size: 15, color: '#e4573d', grav: 0, rot: 0, vr: 0 });
  } else if (type === 'social') {
    for (let i = 0; i < 3; i += 1) pushFxParticle(fx, { kind: 'heart', x: rand(40, FX_W - 40), y: rand(70, FX_H - 70), vx: rand(-12, 12), vy: rand(-32, -18), life: 1.1, max: 1.1, size: rand(6, 10), color: '#ef7d9c', grav: -4, rot: rand(-0.3, 0.3), vr: rand(-1, 1) });
  } else if (type === 'train') {
    for (let i = 0; i < 4; i += 1) pushFxParticle(fx, { kind: 'star', x: rand(40, FX_W - 40), y: rand(50, FX_H - 70), vx: rand(-10, 10), vy: rand(-26, -10), life: 0.9, max: 0.9, size: rand(5, 9), color: '#ffe38a', grav: -2, rot: rand(0, 6.28), vr: rand(-3, 3) });
  } else if (type === 'rest') {
    for (let i = 0; i < 3; i += 1) pushFxParticle(fx, { kind: 'zzz', x: FX_W / 2 + rand(24, 64), y: rand(96, 150), vx: rand(4, 12), vy: rand(-16, -8), life: 1.4, max: 1.4, size: rand(11, 16), color: '#7b8fc4', grav: 0, rot: 0, vr: 0 });
    for (let i = 0; i < 5; i += 1) pushFxParticle(fx, { kind: 'star', x: rand(16, FX_W - 16), y: rand(24, 96), vx: 0, vy: -3, life: 1.2, max: 1.2, size: rand(3, 6), color: '#fff2b0', grav: 0, rot: rand(0, 6.28), vr: 0.6 });
  } else {
    for (let i = 0; i < 2; i += 1) pushFxParticle(fx, { kind: 'star', x: rand(30, FX_W - 30), y: rand(50, 120), vx: 0, vy: -8, life: 0.9, max: 0.9, size: 6, color: '#ffe38a', grav: 0, rot: 0, vr: 2 });
  }
}

function updateStageFx(fx, type, dt, ratio, nowMs, cx, cy) {
  fx.t += dt;
  const t = nowMs * 0.001;
  const rand = (a, b) => a + Math.random() * (b - a);

  // 스폰 누적기
  if (type === 'hunt') {
    fx.dustAcc += dt;
    fx.leafAcc += dt;
    fx.sparkAcc += dt;
    while (fx.dustAcc >= 0.09) {
      fx.dustAcc -= 0.09;
      pushFxParticle(fx, { kind: 'dust', x: cx + rand(-16, 16), y: FX_H - 44 + rand(-6, 8), vx: rand(-30, 30), vy: rand(-22, -6), life: 0.46, max: 0.46, size: rand(2.4, 5.4), color: '#e8d6b3', grav: 10, rot: 0, vr: 0 });
    }
    while (fx.leafAcc >= 0.34) {
      fx.leafAcc -= 0.34;
      pushFxParticle(fx, { kind: 'leaf', x: rand(16, FX_W - 16), y: rand(60, FX_H - 76), vx: rand(-42, 42), vy: rand(-26, -8), life: 0.8, max: 0.8, size: rand(2.8, 5.0), color: Math.random() < 0.5 ? '#7fae5c' : '#b6cf7c', grav: 30, rot: rand(0, 6.28), vr: rand(-5, 5) });
    }
    while (fx.sparkAcc >= 0.52) {
      fx.sparkAcc -= 0.52;
      pushFxParticle(fx, { kind: 'spark', x: cx + rand(-46, 46), y: rand(56, FX_H - 90), vx: rand(-18, 18), vy: rand(-32, -10), life: 0.62, max: 0.62, size: rand(8, 13), color: '#ffd45e', grav: 4, rot: rand(0, 6.28), vr: rand(-4, 4) });
    }
  } else if (type === 'patrol') {
    fx.alertAcc += dt;
    fx.ringAcc += dt;
    while (fx.alertAcc >= 0.5) {
      fx.alertAcc -= 0.5;
      const leftSide = Math.random() < 0.5;
      pushFxParticle(fx, { kind: 'alert', x: leftSide ? rand(24, 76) : rand(FX_W - 76, FX_W - 24), y: rand(48, 96), vx: 0, vy: -12, life: 0.85, max: 0.85, size: 15, color: '#e4573d', grav: 0, rot: 0, vr: 0 });
    }
    while (fx.ringAcc >= 0.42) {
      fx.ringAcc -= 0.42;
      pushFxParticle(fx, { kind: 'ring', x: cx, y: cy, vx: 0, vy: 0, life: 0.7, max: 0.7, size: 16, color: '#ffb37a', grav: 0, rot: 0, vr: 0 });
    }
  } else if (type === 'social') {
    fx.heartAcc += dt;
    fx.sparkAcc += dt;
    fx.noteAcc += dt;
    while (fx.heartAcc >= 0.3) {
      fx.heartAcc -= 0.3;
      pushFxParticle(fx, { kind: 'heart', x: rand(30, FX_W - 30), y: rand(70, FX_H - 74), vx: rand(-14, 14), vy: rand(-34, -18), life: 1.1, max: 1.1, size: rand(5.5, 10), color: Math.random() < 0.5 ? '#ef7d9c' : '#f79b8c', grav: -6, rot: rand(-0.3, 0.3), vr: rand(-1.2, 1.2) });
    }
    while (fx.sparkAcc >= 0.42) {
      fx.sparkAcc -= 0.42;
      pushFxParticle(fx, { kind: 'spark', x: rand(20, FX_W - 20), y: rand(50, FX_H - 80), vx: rand(-8, 8), vy: rand(-22, -8), life: 0.62, max: 0.62, size: rand(7, 11), color: '#ffd45e', grav: 0, rot: rand(0, 6.28), vr: rand(-3, 3) });
    }
    while (fx.noteAcc >= 0.58) {
      fx.noteAcc -= 0.58;
      pushFxParticle(fx, { kind: 'note', x: rand(36, FX_W - 36), y: rand(70, FX_H - 84), vx: rand(-10, 10), vy: rand(-24, -12), life: 0.9, max: 0.9, size: rand(12, 15), color: '#c99a3e', grav: -2, rot: 0, vr: 0 });
    }
  } else if (type === 'train') {
    fx.starAcc += dt;
    fx.sparkAcc += dt;
    fx.ringAcc += dt;
    while (fx.starAcc >= 0.2) {
      fx.starAcc -= 0.2;
      pushFxParticle(fx, { kind: 'star', x: cx + rand(-66, 66), y: rand(48, FX_H - 66), vx: rand(-16, 16), vy: rand(-34, -14), life: 0.82, max: 0.82, size: rand(5, 10), color: Math.random() < 0.5 ? '#ffe38a' : '#fff6cf', grav: 2, rot: rand(0, 6.28), vr: rand(-4, 4) });
    }
    while (fx.sparkAcc >= 0.36) {
      fx.sparkAcc -= 0.36;
      pushFxParticle(fx, { kind: 'spark', x: rand(24, FX_W - 24), y: rand(52, FX_H - 76), vx: rand(-8, 8), vy: rand(-22, -8), life: 0.6, max: 0.6, size: rand(6, 10), color: '#ffe38a', grav: 0, rot: rand(0, 6.28), vr: rand(-3, 3) });
    }
    while (fx.ringAcc >= 0.5) {
      fx.ringAcc -= 0.5;
      pushFxParticle(fx, { kind: 'ring', x: cx, y: cy, vx: 0, vy: 0, life: 0.6, max: 0.6, size: 14, color: '#cbb6ff', grav: 0, rot: 0, vr: 0 });
    }
  } else if (type === 'rest') {
    fx.zzzAcc += dt;
    fx.starAcc += dt;
    while (fx.zzzAcc >= 0.5) {
      fx.zzzAcc -= 0.5;
      pushFxParticle(fx, { kind: 'zzz', x: cx + rand(22, 62), y: rand(102, 150), vx: rand(4, 12), vy: rand(-18, -9), life: 1.35, max: 1.35, size: rand(10, 15), color: '#7b8fc4', grav: 0, rot: 0, vr: 0 });
    }
    while (fx.starAcc >= 0.28) {
      fx.starAcc -= 0.28;
      pushFxParticle(fx, { kind: 'star', x: rand(12, FX_W - 12), y: rand(20, 104), vx: 0, vy: -3, life: 1.15, max: 1.15, size: rand(3, 6.5), color: Math.random() < 0.5 ? '#fff2b0' : '#d7e3ff', grav: 0, rot: rand(0, 6.28), vr: 0.8 });
    }
  } else {
    fx.sparkAcc += dt;
    while (fx.sparkAcc >= 0.5) {
      fx.sparkAcc -= 0.5;
      pushFxParticle(fx, { kind: 'spark', x: rand(24, FX_W - 24), y: rand(50, 130), vx: 0, vy: -12, life: 0.7, max: 0.7, size: 8, color: '#ffd45e', grav: 0, rot: 0, vr: 2 });
    }
  }

  void t;
  void ratio;

  // 파티클 이동
  for (let i = fx.particles.length - 1; i >= 0; i -= 1) {
    const p = fx.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      fx.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.grav || 0) * dt;
    p.rot += (p.vr || 0) * dt;
  }
}

function renderStageFx(ctx, fx, type, ratio, nowMs, cx, cy) {
  if (!ctx) return;
  ctx.clearRect(0, 0, FX_W, FX_H);
  const t = nowMs * 0.001;
  const W = FX_W;
  const H = FX_H;

  // ---- 활동별 배경 레이어 ----
  if (type === 'hunt') {
    // 수풀 사이 질주 — 아래쪽 풀잎 물결 + 좌우 덤불
    ctx.save();
    ctx.fillStyle = 'rgba(94, 144, 78, 0.34)';
    ctx.beginPath();
    ctx.ellipse(20, H - 14, 44, 36, 0, 0, Math.PI * 2);
    ctx.ellipse(W - 18, H - 16, 46, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(84, 136, 70, 0.62)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i += 1) {
      const gx = ((i * 31 + fx.seed * 13) % (W + 24)) - 12;
      const sway = Math.sin(t * 2.6 + i * 0.9) * 7;
      ctx.lineWidth = 2.6;
      for (let k = -1; k <= 1; k += 1) {
        ctx.beginPath();
        ctx.moveTo(gx + k * 5, H);
        ctx.quadraticCurveTo(gx + k * 5 + sway * 0.35, H - 14, gx + k * 6 + sway, H - 24 - Math.abs(k) * 5);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (type === 'patrol') {
    // 경계 레이더 스캔 빔 + 긴장 붉은 기운
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
    ctx.fillStyle = `rgba(196, 66, 42, ${0.045 + pulse * 0.055})`;
    ctx.fillRect(0, 0, W, H);
    const sweepAng = Math.sin(t * 1.7) * 0.95;
    ctx.translate(cx, cy);
    ctx.rotate(sweepAng);
    const grad = ctx.createLinearGradient(0, 0, 150, 0);
    grad.addColorStop(0, 'rgba(255, 150, 96, 0.34)');
    grad.addColorStop(1, 'rgba(255, 150, 96, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 150, -0.34, 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 196, 132, ${0.35 + pulse * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 58 + pulse * 10, -0.34, 0.34);
    ctx.stroke();
    ctx.restore();
  } else if (type === 'social') {
    // 따뜻한 보케 반짝임
    ctx.save();
    for (let i = 0; i < 8; i += 1) {
      const bx = ((i * 53 + fx.seed * 7) % W);
      const by = 36 + ((i * 37) % (H - 110));
      const a = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.9 + i));
      ctx.fillStyle = `rgba(255, 228, 160, ${a})`;
      ctx.beginPath();
      ctx.arc(bx, by, 18 + (i % 3) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (type === 'train') {
    // 점프 리듬 링 펄스
    ctx.save();
    const k = (t * 0.9) % 1;
    ctx.strokeStyle = `rgba(202, 184, 255, ${0.5 * (1 - k)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, H - 46, 34 + k * 46, 10 + k * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    const k2 = (t * 0.9 + 0.5) % 1;
    ctx.strokeStyle = `rgba(255, 232, 150, ${0.42 * (1 - k2)})`;
    ctx.beginPath();
    ctx.ellipse(cx, H - 46, 34 + k2 * 46, 10 + k2 * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (type === 'rest') {
    // 밤하늘 별빛 + 초승달
    ctx.save();
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, 'rgba(28, 36, 78, 0.44)');
    sky.addColorStop(0.6, 'rgba(52, 58, 108, 0.20)');
    sky.addColorStop(1, 'rgba(40, 40, 76, 0.08)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i += 1) {
      const sx = ((i * 47 + fx.seed * 11) % W);
      const sy = 14 + ((i * 29 + fx.seed * 5) % 110);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.3));
      ctx.fillStyle = `rgba(255, 246, 196, ${0.35 + tw * 0.55})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    // 초승달
    ctx.fillStyle = 'rgba(255, 246, 210, 0.9)';
    ctx.beginPath();
    ctx.arc(W - 44, 38, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(W - 51, 33, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- 파티클 ----
  for (const p of fx.particles) {
    const k = p.life / (p.max || 1);
    const alpha = Math.max(0, Math.min(1, k));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'dust') {
      ctx.fillStyle = p.color || '#e8d6b3';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.2 - k * 0.4), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color || '#7fae5c';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark' || p.kind === 'star') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color || '#ffd45e';
      const s = p.size;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const ang = (Math.PI / 4) * i;
        const rad = i % 2 === 0 ? s : s * 0.32;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#fffbe6';
      ctx.fill();
    } else if (p.kind === 'heart') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const s = p.size;
      ctx.fillStyle = p.color || '#ef7d9c';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.9);
      ctx.bezierCurveTo(-s * 1.25, -s * 0.1, -s * 0.65, -s * 1.15, 0, -s * 0.38);
      ctx.bezierCurveTo(s * 0.65, -s * 1.15, s * 1.25, -s * 0.1, 0, s * 0.9);
      ctx.fill();
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = p.color || '#7b8fc4';
      ctx.font = `900 ${p.size}px "Pretendard", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('z', p.x, p.y);
    } else if (p.kind === 'alert') {
      ctx.fillStyle = p.color || '#e4573d';
      ctx.beginPath();
      ctx.arc(p.x, p.y - p.size * 0.55, p.size * 0.86, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 252, 245, 0.95)';
      ctx.font = `900 ${p.size}px "Pretendard", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', p.x, p.y - p.size * 0.5);
    } else if (p.kind === 'note') {
      ctx.fillStyle = p.color || '#c99a3e';
      ctx.font = `900 ${p.size}px "Pretendard", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♪', p.x, p.y);
    } else if (p.kind === 'ring') {
      const prog = 1 - k;
      ctx.strokeStyle = p.color || '#ffb37a';
      ctx.lineWidth = 2.4 * k + 0.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + prog * 58, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  void ratio;
}

/**
 * 프메식 3칸 스케줄 미니 실행창 모달 오픈
 * @param {Object} options
 * @param {HTMLElement} [options.host=document.body]
 * @param {Array<Object>} options.slots - 최대 3칸 스케줄 배열 [{ id, activityId, title, minigameId, bgUrl, bgKey, catPose, catImageUrl, catLines, planText, rewards: { coins, wild, ... } }]
 * @param {string} [options.catImageUrl] - 내 고양이 수채화 이미지 URL(기본 폴백)
 * @param {number} [options.week] - 현재 주차
 * @param {Function} [options.launchManualMinigame] - async (slot, slotIndex) => ({ cleared: boolean, grade?: string, rewardMult?: number, result?: any })
 * @param {Function} [options.onSlotComplete] - (slotResult, slotIndex) => (applyScheduleSlot 결과 entry를 반환할 수 있다 — 실행창 '실제 결과' 한 줄에 사용)
 * @param {Function} [options.onAllComplete] - (summary) => void
 * @returns {{ close: Function, unmount: Function }}
 */
export function openPmStageRunner(options = {}) {
  ensureRunnerStyles();

  const host = options.host || document.body;
  const slots = Array.isArray(options.slots) ? options.slots.slice(0, 3) : [];
  if (slots.length === 0) {
    options.onAllComplete?.({ slotResults: [], totalRewards: {}, manualCount: 0 });
    return { close() {}, unmount() {} };
  }

  let speedMult = 1;
  let paused = false;
  let currentIdx = 0;
  let slotElapsedMs = 0;
  let nextPopupIdx = 0;
  let pausedForManual = false;
  let closed = false;
  let rafId = null;
  let lastFrame = performance.now();
  let currentSlotLines = [];
  let currentLineIdx = -1;
  let currentPhase = -1;
  let bonusCount = 0;
  let currentTheme = null;
  let fxState = createStageFxState();
  let fxDomSpawned = 0;
  const pendingTimers = new Set();
  /** v4.6 — 선택 카드 타이머 시작/대기 상태 표시 (대기 중엔 '👀 카드를 보면 시작' · 타이머 바는 100% 유지) */
  const setChoiceTimerState = (state) => {
    if (stage) stage.dataset.choiceTimer = state;
    if (modal) modal.dataset.choiceTimer = state;
    if (choiceLayer) choiceLayer.dataset.choiceTimer = state;
    const hint = choiceLayer && choiceLayer.querySelector ? choiceLayer.querySelector('[data-choice-timer-state]') : null;
    if (hint) {
      hint.hidden = state !== 'waiting';
      hint.textContent = state === 'waiting' ? '👀 카드를 보면 시작' : '';
    }
    if (choiceLayer && choiceLayer._timerFill && state === 'waiting') choiceLayer._timerFill.style.width = '100%';
  };
  const disconnectChoiceObserver = () => {
    if (choiceObserver) {
      try { choiceObserver.disconnect(); } catch (_) { /* 무시 */ }
      choiceObserver = null;
    }
  };
  const armChoiceTimer = () => {
    if (choiceArmed || choiceResolved || closed) return;
    choiceArmed = true;
    choiceElapsedMs = 0;
    disconnectChoiceObserver();
    setChoiceTimerState('running');
  };
  /** 화면 안 실보임 비율 (0~1) — 60% 이상이면 타이머 시작 */
  const visibleRatioOf = (node) => {
    if (!node || typeof node.getBoundingClientRect !== 'function') return 0;
    const r = node.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 390;
    const vh = window.innerHeight || document.documentElement.clientHeight || 844;
    const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
    const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    return (w * h) / Math.max(1, r.width * r.height);
  };
  const watchChoiceVisibility = (card) => {
    if (!card) { armChoiceTimer(); return; }
    // 이미 화면 안에 보이는 상태로 열렸으면 즉시 시작
    if (visibleRatioOf(card) >= CHOICE_VISIBLE_RATIO) { armChoiceTimer(); return; }
    setChoiceTimerState('waiting');
    if (typeof IntersectionObserver !== 'function') { armChoiceTimer(); return; }
    disconnectChoiceObserver();
    choiceObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= CHOICE_VISIBLE_RATIO) { armChoiceTimer(); break; }
      }
    }, { threshold: [0, CHOICE_VISIBLE_RATIO, 0.8, 1] });
    choiceObserver.observe(card);
  };
  // v4.2 — 상황 선택 보너스 이벤트 상태 (동네 인사 · 훈련 칸)
  let choiceShown = false;
  let choiceResolved = null;
  // v4.6 — 선택 카드가 화면에 60% 이상 보인 뒤에만 타이머 시작 (스크롤 중 시간 초과 방지)
  let choiceArmed = false;
  let choiceElapsedMs = 0;
  let choiceObserver = null;
  // v4.8 — 선택 직후 1.5초 결과 컷(진행 중엔 칸 시간 정지 · 컷 종료/탭 스킵 시 바로 다음 칸)
  let resultCutActive = false;
  let resultCutHandle = null;
  let choiceCommitted = false;
  const CHOICE_SHOW_RATIO = 0.1;
  const CHOICE_DEADLINE_RATIO = 0.86;
  const CHOICE_WINDOW_MS = (CHOICE_DEADLINE_RATIO - CHOICE_SHOW_RATIO) * SLOT_DURATION_MS; // 7600ms
  const CHOICE_VISIBLE_RATIO = 0.6;
  const choiceWeek = Math.max(1, Number(options.week) || 1);
  // v4.1 — 실행창 고양이 성장 배율 (v4.2.4: 액세서리 레이어 제거)
  const growthScale = Math.max(0.5, Math.min(1.2, Number(options.growthScale) || 1));
  // v4.4 — 활동 수채화 로드 토큰(슬롯 전환 시 늦게 도착한 onload/onerror 무시) · 계절 표기
  let stageArtSeq = 0;
  const seasonNow = String((options.season || options.seasonId || '') || '').toLowerCase();
  const artActivityLabel = (k) => ({ hunt: '사냥', patrol: '순찰', social: '동네 인사', train: '훈련', rest: '휴식' }[k] || '활동');

  const slotResults = [];
  const totalRewards = {};
  let currentSlotPopups = [];

  const later = (fn, ms) => {
    const id = window.setTimeout(() => {
      pendingTimers.delete(id);
      fn();
    }, ms);
    pendingTimers.add(id);
    return id;
  };

  // DOM 생성
  const backdrop = document.createElement('div');
  backdrop.className = 'pm40-backdrop';

  const modal = document.createElement('div');
  modal.className = 'pm40-modal';

  const header = document.createElement('div');
  header.className = 'pm40-header';

  const titleEl = document.createElement('div');
  titleEl.className = 'pm40-title';
  titleEl.textContent = options.week ? `${options.week}주차 스케줄 실행` : '주간 스케줄 실행';

  const controls = document.createElement('div');
  controls.className = 'pm40-controls';

  const speedBtn = document.createElement('button');
  speedBtn.type = 'button';
  speedBtn.className = 'pm40-speed-btn';
  speedBtn.dataset.speed = '1';
  speedBtn.textContent = '1x 배속';

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'pm40-pause-btn';
  pauseBtn.dataset.paused = '0';
  pauseBtn.setAttribute('aria-pressed', 'false');
  pauseBtn.textContent = '⏸ 일시정지';

  controls.append(speedBtn, pauseBtn);
  header.append(titleEl, controls);

  // v4.9 — 직접 플레이 등급 보너스 하이라이트 배너(직접 클리어 후 복귀 시 표시)
  const bonusBanner = document.createElement('div');
  bonusBanner.className = 'pm40-bonus-banner';
  bonusBanner.dataset.directBonusBanner = '1';
  bonusBanner.dataset.bonusPercent = '120';
  bonusBanner.hidden = true;
  const bonusMain = document.createElement('div');
  bonusMain.className = 'pm40-bonus-main';
  bonusMain.textContent = '👑 직접 플레이 S 등급! 120% 보너스 (+20%)';
  const bonusSub = document.createElement('div');
  bonusSub.className = 'pm40-bonus-sub';
  bonusBanner.append(bonusMain, bonusSub);

  const slotsBar = document.createElement('div');
  slotsBar.className = 'pm40-slots';
  const slotPills = slots.map((s, idx) => {
    const t = resolveTheme(s);
    const pill = document.createElement('div');
    pill.className = 'pm40-slot-pill';
    pill.dataset.state = idx === 0 ? 'active' : 'pending';
    pill.dataset.activityId = s.activityId || s.id || '';
    pill.dataset.minigameId = s.minigameId || '';
    pill.dataset.v42Game = s.v42GameId || '';
    if (s.choiceEvent) pill.dataset.choice = '1';
    pill.dataset.catPose = t.pose;
    pill.dataset.poseSeq = t.poses.join('>');
    pill.dataset.bgKey = s.bgKey || '';
    pill.dataset.fxType = t.fxType;
    pill.dataset.catLine = (t.lines && t.lines[0]) || '';
    pill.textContent = `${idx + 1}. ${t.label}`;
    slotsBar.appendChild(pill);
    return pill;
  });

  const stage = document.createElement('div');
  stage.className = 'pm40-stage';

  // v4.4 — 활동 전용 수채화(품종별 42장). 로드되면 그림 속 고양이가 주인공이므로 스프라이트 레이어는 숨긴다.
  //        해당 품종 파일이 없으면 cheese 동일 파일명 → 그래도 없으면 기존 배경+스프라이트로 안전 폴백.
  const stageArtImg = document.createElement('img');
  stageArtImg.className = 'pm40-stage-art';
  stageArtImg.alt = '';
  stageArtImg.decoding = 'async';
  stageArtImg.dataset.stageArt = '1';
  stageArtImg.hidden = true;

  const wash = document.createElement('div');
  wash.className = 'pm40-stage-wash';

  // v4.0.6 — 활동별 캔버스 미니 이펙트 + DOM 배지 레이어
  const fxCanvas = document.createElement('canvas');
  fxCanvas.className = 'pm40-fx-canvas';
  fxCanvas.dataset.fxCanvas = '1';
  fxCanvas.width = FX_W * 2;
  fxCanvas.height = FX_H * 2;
  const fxCtx = fxCanvas.getContext('2d');
  if (fxCtx) fxCtx.setTransform(2, 0, 0, 2, 0, 0);

  const fxDom = document.createElement('div');
  fxDom.className = 'pm40-fx-dom';
  fxDom.dataset.fxDom = '1';

  const badge = document.createElement('div');
  badge.className = 'pm40-badge';

  const countdownEl = document.createElement('div');
  countdownEl.className = 'pm40-countdown';
  countdownEl.dataset.remainingMs = String(SLOT_DURATION_MS);
  countdownEl.textContent = `⏱ ${(SLOT_DURATION_MS / 1000).toFixed(1)}초`;

  const catWrap = document.createElement('div');
  catWrap.className = 'pm40-cat-wrap';

  const catImg = document.createElement('img');
  catImg.className = 'pm40-cat-img';
  catImg.alt = '내 고양이';
  const catFallback = document.createElement('div');
  catFallback.className = 'pm40-cat-fallback';
  catFallback.textContent = '🐱';
  catFallback.hidden = true;
  catImg.onerror = () => {
    catImg.hidden = true;
    catFallback.hidden = false;
  };
  catImg.onload = () => {
    catImg.hidden = false;
    catFallback.hidden = true;
  };
  if (options.catImageUrl) catImg.src = options.catImageUrl;
  else catFallback.hidden = false;
  catWrap.append(catImg, catFallback);

  const zzzEl = document.createElement('div');
  zzzEl.className = 'pm40-zzz';
  zzzEl.textContent = '💤 Zzz';
  zzzEl.hidden = true;

  const catLineEl = document.createElement('div');
  catLineEl.className = 'pm40-cat-line';
  catLineEl.dataset.catLine = '1';

  const popupLayer = document.createElement('div');
  popupLayer.className = 'pm40-popup-layer';

  const progressTrack = document.createElement('div');
  progressTrack.className = 'pm40-progress-track';
  const progressFill = document.createElement('div');
  progressFill.className = 'pm40-progress-fill';
  progressTrack.appendChild(progressFill);

  stage.append(stageArtImg, wash, fxCanvas, fxDom, badge, countdownEl, catWrap, zzzEl, catLineEl, popupLayer, progressTrack);

  // v4.4 — 수채화 아래 붙는 짧은 상황 캡션 (그림 ↔ 상황 매칭)
  const sceneCaptionEl = document.createElement('div');
  sceneCaptionEl.className = 'pm40-scene-caption';
  sceneCaptionEl.dataset.sceneCaption = '1';
  sceneCaptionEl.hidden = true;
  const sceneCaptionTag = document.createElement('span');
  sceneCaptionTag.className = 'pm40-scene-tag';
  const sceneCaptionText = document.createElement('span');
  sceneCaptionText.className = 'pm40-scene-text';
  sceneCaptionEl.append(sceneCaptionTag, sceneCaptionText);

  const planLineEl = document.createElement('div');
  planLineEl.className = 'pm40-plan-line';
  planLineEl.dataset.planLine = '1';

  // v4.9 — 실행 전 보상 차이를 숫자로: 자동 70% 예고 바로 아래에 직접 B 100%~S 120% 예고를 나란히
  const planDirectEl = document.createElement('div');
  planDirectEl.className = 'pm40-plan-line pm40-plan-line--direct';
  planDirectEl.dataset.planDirectLine = '1';

  // v4.5 — 한 줄 보상 비교: ⚖️ 자동 +X / 직접 성공 시 +Y (차이 +Z)
  const planCompareEl = document.createElement('div');
  planCompareEl.className = 'pm40-plan-compare';
  planCompareEl.dataset.rewardCompare = '1';
  planCompareEl.hidden = true;

  const lastResultEl = document.createElement('div');
  lastResultEl.className = 'pm40-last-result';
  lastResultEl.dataset.lastResult = '1';
  lastResultEl.hidden = true;

  // v4.3.2 — 미니게임 결과 화면 한 줄 대조 (예고 → 등급 → 실제)
  const lastCompareEl = document.createElement('div');
  lastCompareEl.className = 'pm40-result-compare';
  lastCompareEl.dataset.resultCompare = '1';
  lastCompareEl.hidden = true;

  // v4.2 — 상황 선택 결과 한 줄 (선택 직후 카드 대신 표시)
  const choiceReplyEl = document.createElement('div');
  choiceReplyEl.className = 'pm40-choice-reply';
  choiceReplyEl.dataset.choiceReply = '1';
  choiceReplyEl.hidden = true;

  // v4.2 — 상황 선택 카드 레이어 (모달 전체 덮음)
  const choiceLayer = document.createElement('div');
  choiceLayer.className = 'pm40-choice-layer';
  choiceLayer.dataset.pm40ChoiceLayer = '1';
  choiceLayer.hidden = true;

  const manualBtn = document.createElement('button');
  manualBtn.type = 'button';
  manualBtn.className = 'pm40-manual-btn';
  manualBtn.textContent = '✋ 직접 플레이 (B 100%~S 120%)';

  const manualHint = document.createElement('div');
  manualHint.className = 'pm40-manual-hint';
  manualHint.textContent = '✋ 직접 플레이 등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 그만두기=자동 70% (시작 직후 바로 그만두기=F 60%)';

  // v4.10.1 — 한 화면 고정(100dvh): 가운데(body)만 스크롤, [직접 플레이] 버튼·힌트는 하단 고정
  const bodyEl = document.createElement('div');
  bodyEl.className = 'pm40-body';
  bodyEl.dataset.pm40Body = '1';
  bodyEl.append(stage, sceneCaptionEl, planLineEl, planDirectEl, planCompareEl, choiceReplyEl, lastResultEl, lastCompareEl);
  const actionsEl = document.createElement('div');
  actionsEl.className = 'pm40-actions';
  actionsEl.dataset.pm40Actions = '1';
  actionsEl.append(manualBtn, manualHint);
  modal.append(header, bonusBanner, slotsBar, bodyEl, actionsEl, choiceLayer);
  backdrop.appendChild(modal);
  host.appendChild(backdrop);

  const spawnPopup = (text, color) => {
    const el = document.createElement('div');
    el.className = 'pm40-popup';
    el.textContent = text;
    el.style.color = color || '#e0583c';
    el.style.left = `${44 + Math.random() * 14}%`;
    popupLayer.appendChild(el);
    later(() => el.remove(), 1080);
  };

  const spawnFxBadge = (theme, immediate = false) => {
    const badges = theme.fxBadges && theme.fxBadges.length ? theme.fxBadges : ['✨'];
    const text = badges[(fxState.spawnedCount + Math.floor(Math.random() * badges.length)) % badges.length];
    const el = document.createElement('span');
    el.className = 'pm40-fx-badge';
    el.dataset.fxBadge = theme.fxType;
    el.textContent = text;
    el.style.left = `${10 + Math.random() * 76}%`;
    el.style.top = `${22 + Math.random() * 42}%`;
    el.style.animationDelay = immediate ? '0ms' : '0ms';
    fxDom.appendChild(el);
    fxState.spawnedCount += 1;
    fxDomSpawned += 1;
    stage.dataset.fxSpawned = String(fxState.spawnedCount);
    later(() => el.remove(), 1300);
  };

  const updateCountdown = () => {
    const remaining = Math.max(0, SLOT_DURATION_MS - slotElapsedMs);
    stage.dataset.remainingMs = String(Math.round(remaining));
    countdownEl.dataset.remainingMs = String(Math.round(remaining));
    if (paused) {
      countdownEl.textContent = `⏸ ${(remaining / 1000).toFixed(1)}초`;
      countdownEl.dataset.paused = '1';
    } else {
      countdownEl.textContent = `⏱ ${(remaining / 1000).toFixed(1)}초`;
      countdownEl.dataset.paused = '0';
    }
  };

  const poseUrlFor = (theme, pose) => {
    const base = theme.catImageUrl || options.catImageUrl || '';
    if (!base) return '';
    if (pose === theme.pose) return base;
    const re = new RegExp(`_${theme.pose}\\.webp`);
    if (re.test(base)) return base.replace(re, `_${pose}.webp`);
    return base.replace(/_[a-z]+\.webp/, `_${pose}.webp`);
  };

  const applyPosePhase = (idx, theme, phaseIdx) => {
    const poses = theme.poses || [theme.pose];
    const motions = theme.motions || [theme.motion];
    const pose = poses[Math.min(poses.length - 1, phaseIdx)] || theme.pose;
    const motion = motions[Math.min(motions.length - 1, phaseIdx)] || theme.motion;
    currentPhase = phaseIdx;
    stage.dataset.phase = String(phaseIdx);
    stage.dataset.phaseCount = String(poses.length);
    stage.dataset.catPose = pose;
    stage.dataset.motion = motion;
    catImg.dataset.cut = pose;
    catImg.dataset.phase = String(phaseIdx);
    const url = poseUrlFor(theme, pose);
    if (url && catImg.getAttribute('src') !== url) catImg.src = url;
    else if (!url && options.catImageUrl && catImg.getAttribute('src') !== options.catImageUrl) catImg.src = options.catImageUrl;
    // 휴식 칸은 끝 페이즈(기지개 happy)에 Zzz 를 잠시 숨긴다
    if (theme.fxType === 'rest' && poses.length >= 3) zzzEl.hidden = phaseIdx >= 2;
  };

  const applySlotTheme = (idx) => {
    const slot = slots[idx];
    const theme = resolveTheme(slot);
    currentTheme = theme;
    slotElapsedMs = 0;
    nextPopupIdx = 0;
    currentLineIdx = -1;
    currentPhase = -1;
    progressFill.style.width = '0%';
    stage.dataset.paused = paused ? '1' : '0';
    countdownEl.dataset.paused = paused ? '1' : '0';

    // v4.4 — 활동 수채화 카드: 있으면 그림을 먼저 보여 주고, 없으면 기존 배경+스프라이트로 폴백
    const art = theme.stageArt;
    stageArtSeq += 1;
    const artSeq = stageArtSeq;
    stageArtImg.onerror = null;
    stageArtImg.onload = null;
    if (art && art.url) {
      stage.style.backgroundImage = theme.bgGradient;
      stage.dataset.stageArtStem = art.stem || '';
      stage.dataset.stageArtFile = art.file || '';
      stage.dataset.stageArtBreed = art.folder || '';
      stage.dataset.stageArtActivity = art.activity || '';
      stage.dataset.stageArtForced = art.forced ? '1' : '0';
      stage.dataset.stageArtSeasonMatch = (art.seasons || []).includes(seasonNow) ? '1' : '0';
      stage.dataset.stageArtState = 'loading';
      delete stage.dataset.stageArtFallback;
      stageArtImg.dataset.folder = art.folder || '';
      stageArtImg.dataset.stem = art.stem || '';
      delete stageArtImg.dataset.fallback;
      stageArtImg.alt = art.caption || '활동 수채화';
      stageArtImg.onload = () => {
        if (artSeq !== stageArtSeq) return;
        stageArtImg.hidden = false;
        stage.dataset.stageArtState = stageArtImg.dataset.fallback === 'cheese' ? 'fallback-cheese' : 'loaded';
        // 수채화 속 고양이가 주인공 — 스프라이트 레이어는 겹치지 않게 숨긴다
        catWrap.hidden = true;
      };
      stageArtImg.onerror = () => {
        if (artSeq !== stageArtSeq) return;
        if (stageArtImg.dataset.fallback !== 'cheese' && art.folder !== 'cheese' && art.cheeseUrl) {
          // 1차 폴백: cheese 동일 파일명
          stageArtImg.dataset.fallback = 'cheese';
          stage.dataset.stageArtFallback = 'cheese';
          stageArtImg.src = art.cheeseUrl;
          return;
        }
        // 2차 폴백: 기존 배경 + 포즈 스프라이트
        stageArtImg.hidden = true;
        stage.dataset.stageArtState = 'none';
        catWrap.hidden = false;
        stage.style.backgroundImage = theme.bgUrl ? `url("${theme.bgUrl}"), ${theme.bgGradient}` : theme.bgGradient;
      };
      stageArtImg.hidden = true;
      stageArtImg.src = art.url;
      sceneCaptionEl.hidden = !art.caption;
      // v4.5 — 상황 선택 칸은 그림의 원래 활동이 아니라 이 칸의 활동(훈련 등) 라벨로 표시
      sceneCaptionTag.textContent = `${idx + 1}칸 · ${artActivityLabel(art.forcedActivityKey || art.activity)}`;
      sceneCaptionText.textContent = art.caption || '';
      sceneCaptionEl.dataset.stem = art.stem || '';
      sceneCaptionEl.dataset.breed = art.folder || '';
    } else {
      delete stage.dataset.stageArtStem;
      delete stage.dataset.stageArtFile;
      delete stage.dataset.stageArtBreed;
      delete stage.dataset.stageArtActivity;
      delete stage.dataset.stageArtForced;
      delete stage.dataset.stageArtSeasonMatch;
      delete stage.dataset.stageArtFallback;
      stage.dataset.stageArtState = 'none';
      stageArtImg.hidden = true;
      stageArtImg.removeAttribute('src');
      catWrap.hidden = false;
      stage.style.backgroundImage = theme.bgUrl
        ? `url("${theme.bgUrl}"), ${theme.bgGradient}`
        : theme.bgGradient;
      sceneCaptionEl.hidden = true;
      delete sceneCaptionEl.dataset.stem;
      delete sceneCaptionEl.dataset.breed;
    }
    badge.textContent = `${idx + 1}칸 · ${theme.label} · 자동 ${AUTO_PCT_V49}%`;

    // v4.0.5 → v4.0.6 — 활동별 포즈 스프라이트·배경·움직임·이펙트 메타
    stage.dataset.activityId = slot.activityId || slot.id || '';
    stage.dataset.minigameId = slot.minigameId || '';
    stage.dataset.bgKey = slot.bgKey || '';
    stage.dataset.basePose = theme.pose;
    stage.dataset.poseSeq = theme.poses.join('>');
    stage.dataset.motionSeq = theme.motions.join('>');
    stage.dataset.fxType = theme.fxType;
    stage.dataset.fx = theme.fxType;
    stage.dataset.fxSpawned = '0';

    // FX 초기화 + 첫 프레임부터 바로 보이도록 초기 파티클/배지 스폰
    fxState = createStageFxState();
    fxState.type = theme.fxType;
    fxDom.innerHTML = '';
    fxDomSpawned = 0;
    spawnInitialFx(fxState, theme.fxType);
    spawnFxBadge(theme, true);
    spawnFxBadge(theme, true);
    renderStageFx(fxCtx, fxState, theme.fxType, 0, performance.now(), FX_W / 2, FX_H - 70);

    const poseUrl = poseUrlFor(theme, theme.pose) || options.catImageUrl || '';
    if (poseUrl) {
      if (catImg.getAttribute('src') !== poseUrl) catImg.src = poseUrl;
      catImg.hidden = false;
      catFallback.hidden = true;
    }
    applyPosePhase(idx, theme, 0);

    zzzEl.hidden = !theme.zzz;
    stage.dataset.zzzOn = theme.zzz ? '1' : '0';

    currentSlotLines = Array.isArray(slot.catLines) && slot.catLines.length ? slot.catLines.slice() : (theme.lines || []);
    catLineEl.textContent = currentSlotLines[0] || '';
    catLineEl.dataset.lineIndex = '0';

    slotPills.forEach((pill, i) => {
      pill.dataset.state = i < idx ? 'done' : i === idx ? 'active' : 'pending';
    });

    const autoRewards = scaleRewards(slot.rewards || {}, AUTO_PCT_V49);
    currentSlotPopups = formatPopupEntries(autoRewards);

    // v4.0.5 — 이번 칸 예고 한 줄(스케줄 편성에서 고른 활동·얻는 스탯/엽전)
    let planText = slot.planText || '';
    if (!planText) {
      const entries = formatPopupEntries(autoRewards);
      planText = entries.length ? entries.map((x) => x.text.replace('🪙 ', '')).join(' · ') : theme.label;
    }
    planLineEl.textContent = `📋 이번 칸 예고: ${planText} · 🤖 자동 ${AUTO_PCT_V49}%`;
    planLineEl.dataset.planStats = JSON.stringify(slot.planStats || slot.rewards || {});
    planLineEl.dataset.planCoins = String(slot.planCoins != null ? slot.planCoins : (slot.rewards && slot.rewards.coins) || 0);
    // v4.9 — 직접 플레이 등급 예고 (schedule_ui 가 계산해 넘긴 directText)
    //  · 일반 칸은 최고 등급 S 120% · 상황 선택 칸은 그 이벤트의 보너스 등급(S 120% 또는 A 110%)
    const directText = slot.directText || '';
    const choiceGrade = slot.v42Choice && slot.choiceEvent ? choiceGradeV49(slot.choiceEvent) : null;
    const directPct = slot.v42Choice && slot.choiceEvent ? rewardPctV49(choiceGrade) : REWARD_PCT_V49.S;
    const directGrade = choiceGrade || 'S';
    planDirectEl.textContent = directText ? `${slot.v42Choice ? `💬 알맞은 선택 ${directGrade} ${directPct}%면` : `👑 직접 ${directGrade} ${directPct}%면`}: ${directText}` : '';
    planDirectEl.dataset.planDirect = directText;
    planDirectEl.dataset.planDirectPct = String(directPct);
    planDirectEl.hidden = !directText;
    if (slot.choiceFolded) {
      // v4.5 — 이야기로 흐르는 선택 칸은 '알맞은 선택 %' 줄 대신 접힘 표시(한 줄 비교에 이미 안내)
      planDirectEl.hidden = true;
      planDirectEl.textContent = '';
    }
    // v4.9 — 한 줄 보상 비교 예고 (schedule_ui 가 계산해 넘긴 compareText · 없으면 슬롯 보상으로 즉석 계산)
    {
      const cmp = slot.compareTotals || rewardCompareTotals(slot.rewards || {}, directPct);
      const cmpText = slot.compareText || formatRewardCompareText(cmp, { choice: !!slot.v42Choice, folded: !!slot.choiceFolded, stopSlot: slot.choiceStopSlot || 1, shards: slot.overflowShards || null, choiceGrade: slot.v42Choice ? directGrade : null });
      planCompareEl.textContent = cmpText || '';
      planCompareEl.hidden = !cmpText;
      planCompareEl.dataset.auto = String(cmp.auto);
      planCompareEl.dataset.autoPct = String(AUTO_PCT_V49);
      planCompareEl.dataset.b = String(cmp.b != null ? cmp.b : '');
      planCompareEl.dataset.s = String(cmp.s != null ? cmp.s : '');
      planCompareEl.dataset.direct = String(cmp.direct);
      planCompareEl.dataset.diff = String(cmp.diff);
      planCompareEl.dataset.pct = String(directPct);
      planCompareEl.dataset.folded = slot.choiceFolded ? '1' : '0';
      planCompareEl.dataset.shardsAuto = String((slot.overflowShards && slot.overflowShards.auto) || 0);
      planCompareEl.dataset.shardsDirect = String((slot.overflowShards && slot.overflowShards.direct) || 0);
    }

    updateCountdown();
    // v4.2 — 상황 선택 이벤트 칸: 직접 플레이 버튼 대신 선택 카드가 칸 진행 중에 뜬다
    choiceShown = false;
    choiceResolved = null;
    choiceArmed = false;
    choiceElapsedMs = 0;
    resultCutActive = false;
    choiceCommitted = false;
    if (resultCutHandle) {
      try { resultCutHandle.destroy(); } catch (_) { /* 무시 */ }
      resultCutHandle = null;
    }
    modal.classList.remove('v48-shaking');
    disconnectChoiceObserver();
    delete stage.dataset.choiceTimer;
    delete modal.dataset.choiceTimer;
    choiceLayer.hidden = true;
    choiceLayer.innerHTML = '';
    choiceLayer._timerFill = null;
    choiceLayer._card = null;
    choiceReplyEl.hidden = true;
    delete modal.dataset.choiceOutcome;
    delete modal.dataset.choiceBonus;
    delete stage.dataset.choiceOutcome;
    delete stage.dataset.choicePrompt;
    if (slot.choiceEvent) {
      manualBtn.hidden = true;
      manualBtn.disabled = true;
      const cGrade = choiceGradeV49(slot.choiceEvent);
      const cpct = rewardPctV49(cGrade);
      if (slot.choiceFolded) {
        // v4.5 — 같은 주 두 번째 선택 칸: 막지 않고 이야기로 흐른다(자동 70%) → 정산 뒤 '접어 둔 이야기'
        manualHint.textContent = `📖 이번 주 선택 상황은 ${slot.choiceStopSlot || 1}칸 먼저 — 이 칸은 자동 ${AUTO_PCT_V49}%로 흐르고 이야기는 정산 뒤에 접어 둬요`;
        stage.dataset.choiceEvent = '1';
        stage.dataset.choiceFolded = '1';
        slotPills[idx].dataset.choice = 'folded';
      } else {
        manualHint.textContent = `💬 상황 선택: 알맞게 고르면 ${cGrade} ${cpct}% 보너스 · 그냥 두면 자동 ${AUTO_PCT_V49}%`;
        stage.dataset.choiceEvent = '1';
        delete stage.dataset.choiceFolded;
        slotPills[idx].dataset.choice = '1';
      }
    } else {
      manualBtn.hidden = false;
      manualHint.textContent = '✋ 직접 플레이 등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 그만두기=자동 70% (시작 직후 바로 그만두기=F 60%)';
      manualBtn.disabled = !options.launchManualMinigame && !slot.onManual;
      delete stage.dataset.choiceEvent;
      delete stage.dataset.choiceFolded;
      delete slotPills[idx].dataset.choice;
    }
  };

  const showBonusBanner = (res) => {
    bonusCount += 1;
    const pct = res.rewardPct != null ? Number(res.rewardPct) : Math.round((Number(res.rewardMultiplier) || MANUAL_REWARD_MULT) * 100);
    const cancelled = !!(res.manualOutcome && res.manualOutcome.cancelled);
    const gKey = gradeKeyV49(res.manualOutcome && res.manualOutcome.grade) || (res.rewardGrade && gradeKeyV49(res.rewardGrade)) || (pct > 100 ? 'S' : '');
    bonusBanner.hidden = false;
    bonusBanner.dataset.bonusPercent = String(pct);
    bonusBanner.dataset.bonusSlot = String(res.slotIndex);
    bonusBanner.dataset.bonusCount = String(bonusCount);
    const isChoice = res.mode === 'choice';
    modal.dataset.directBonus = isChoice ? '' : String(pct);
    if (isChoice) modal.dataset.choiceBonus = String(pct);
    const earlyQuit = cancelled && pct === REWARD_PCT_V49.F;
    if (earlyQuit) {
      bonusMain.textContent = `🏳️ 바로 그만두기 → F ${pct}% 정산`;
      bonusSub.textContent = `${res.slotIndex + 1}칸 · ${resolveTheme(res.slot).label} — 시작 직후 바로 나가면 F 60%로 정산돼요 (충분히 플레이한 뒤 그만두면 자동 70%)`;
    } else if (cancelled) {
      bonusMain.textContent = `🤖 그만두기 → 자동 진행 ${pct}%`;
      bonusSub.textContent = `${res.slotIndex + 1}칸 · ${resolveTheme(res.slot).label} — 그만두기는 자동 진행과 같은 ${pct}% 보상이에요`;
    } else if (isChoice) {
      bonusMain.textContent = pct > 100
        ? `💬 좋은 선택! ${gKey} ${pct}% 보너스 적용! (+${pct - 100}%)`
        : `💬 상황 선택 → 자동 ${pct}%`;
      bonusSub.textContent = `${res.slotIndex + 1}칸 · ${resolveTheme(res.slot).label} — B 100% 기준 대비 ${pct >= 100 ? '+' : ''}${pct - 100}% 성장·엽전이 반영됐어요!`;
    } else {
      bonusMain.textContent = pct > 100
        ? `👑 직접 플레이 ${gKey} 등급! ${pct}% 보너스 (+${pct - 100}%)`
        : `✋ 직접 플레이 ${gKey ? `${gKey} 등급 · ` : ''}보상 ${pct}%`;
      bonusSub.textContent = `${res.slotIndex + 1}칸 · ${resolveTheme(res.slot).label} — B 100% 기준 대비 ${pct >= 100 ? '+' : ''}${pct - 100}% 성장·엽전이 반영됐어요!`;
    }
    const pill = slotPills[res.slotIndex];
    if (pill) pill.dataset.bonus = String(pct);
  };

  /* ---- v4.2 — 상황 선택 이벤트 카드(동네 인사 · 훈련) ---- */
  const buildChoiceLayer = (slot) => {
    const ev = slot.choiceEvent;
    if (!ev) return;
    choiceLayer.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'pm40-choice-card';
    // v4.4 — 상황 선택 카드 상단에 그 상황의 수채화(품종별) 표시 · 없으면 cheese 동일 파일명 폴백
    const choiceArt = slot.stageArt;
    let choiceArtBox = null;
    if (choiceArt && choiceArt.url) {
      choiceArtBox = document.createElement('div');
      choiceArtBox.className = 'pm40-choice-art';
      choiceArtBox.dataset.choiceArt = choiceArt.stem || '';
      const cImg = document.createElement('img');
      cImg.alt = choiceArt.caption || '상황 수채화';
      cImg.dataset.choiceArtImg = '1';
      cImg.dataset.folder = choiceArt.folder || '';
      cImg.onerror = () => {
        if (cImg.dataset.fallback !== 'cheese' && choiceArt.folder !== 'cheese' && choiceArt.cheeseUrl) {
          cImg.dataset.fallback = 'cheese';
          cImg.src = choiceArt.cheeseUrl;
        } else {
          choiceArtBox.hidden = true;
        }
      };
      cImg.src = choiceArt.url;
      choiceArtBox.appendChild(cImg);
    }
    const cap = document.createElement('div');
    cap.className = 'pm40-choice-cap';
    cap.textContent = `💬 상황 선택 보너스 ${ev.icon || ''}`.trim();
    const prompt = document.createElement('p');
    prompt.className = 'pm40-choice-prompt';
    prompt.textContent = ev.prompt || '';
    const hint = document.createElement('div');
    hint.className = 'pm40-choice-hint';
    hint.textContent = ev.hint || '어떻게 할까요?';
    const optBox = document.createElement('div');
    optBox.className = 'pm40-choice-opts';
    const timerTrack = document.createElement('div');
    timerTrack.className = 'pm40-choice-timer';
    const timerFill = document.createElement('div');
    timerFill.className = 'pm40-choice-timer-fill';
    timerFill.dataset.choiceTimerFill = '1';
    timerTrack.appendChild(timerFill);
    // v4.6 — 카드가 화면에 보이기 전에는 타이머가 줄지 않고 이 문구만 보인다
    const timerState = document.createElement('div');
    timerState.className = 'pm40-choice-timer-state';
    timerState.dataset.choiceTimerState = '1';
    timerState.textContent = '👀 카드를 보면 시작';
    timerState.hidden = true;
    const note = document.createElement('div');
    note.className = 'pm40-choice-note';
    const cGradeCard = choiceGradeV49(ev);
    const pct = rewardPctV49(cGradeCard);
    note.textContent = `알맞은 선택 = ${cGradeCard} 보상 ${pct}% · 무시/시간초과 = 자동 ${AUTO_PCT_V49}%`;
    // v4.9 — 선택 카드 안에 한 줄 보상 비교: ⚖️ 자동 +X (70%) / 알맞은 선택 S +Y (120%) (+ 상한 초과 앨범 조각)
    const compareEl = document.createElement('div');
    compareEl.className = 'pm40-choice-compare';
    compareEl.dataset.rewardCompare = '1';
    {
      const cmp = slot.compareTotals || rewardCompareTotals(slot.rewards || {}, pct);
      compareEl.textContent = formatRewardCompareText(cmp, { choice: true, shards: slot.overflowShards || null, choiceGrade: cGradeCard });
      compareEl.dataset.auto = String(cmp.auto);
      compareEl.dataset.direct = String(cmp.direct);
      compareEl.dataset.diff = String(cmp.diff);
      compareEl.dataset.shardsAuto = String((slot.overflowShards && slot.overflowShards.auto) || 0);
      compareEl.dataset.shardsDirect = String((slot.overflowShards && slot.overflowShards.direct) || 0);
    }
    // v4.6 — 선택지 표시 순서를 week+slot+eventId 결정적 시드로 섞는다 (정답·보상 매핑은 옵션 객체 그대로)
    const slotIndexForOrder = slot._slotIndex != null ? slot._slotIndex : currentIdx;
    const displayOpts = orderedChoiceOptionsV46(ev, choiceWeek, slotIndexForOrder);
    const displayOrder = choiceOptionOrderV46(ev, choiceWeek, slotIndexForOrder);
    card.dataset.choiceOrder = displayOrder.join('>');
    displayOpts.forEach((o, oi) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pm40-choice-opt';
      b.dataset.choiceOpt = String(oi);
      b.dataset.choiceKey = o.key || '';
      b.dataset.choiceCorrect = o.correct ? '1' : '0';
      b.textContent = o.label;
      b.addEventListener('click', () => {
        if (choiceResolved || closed) return;
        resolveChoice(slot, o, false);
      });
      optBox.appendChild(b);
    });
    if (choiceArtBox) card.appendChild(choiceArtBox);
    card.append(cap, prompt, hint, optBox, compareEl, timerTrack, timerState, note);
    choiceLayer.appendChild(card);
    choiceLayer._timerFill = timerFill;
    choiceLayer._card = card;
  };

  /** v4.5 — 시간 초과·자동 흐름 때 대신 고르는 선택지(정답이 아닌 한 수 · 없으면 첫 선택지) */
  const autoOptionOf = (ev) => {
    const opts = (ev && Array.isArray(ev.options)) ? ev.options : [];
    if (!opts.length) return null;
    return opts.find((o) => o && !o.correct) || opts[0];
  };

  const resolveChoice = (slot, option, timedOut) => {
    const ev = slot.choiceEvent || {};
    // v4.5 — 시간 초과면 고양이가 대신 고른 선택지를 결과 줄에 명시한다: '시간 초과 → [선택지명] 자동 선택'
    const autoOpt = timedOut ? autoOptionOf(ev) : null;
    const picked = option || autoOpt || null;
    const isCorrect = !timedOut && !!(picked && picked.correct);
    const cGrade = choiceGradeV49(ev);
    const correctPct = rewardPctV49(cGrade);
    const pct = isCorrect ? correctPct : AUTO_PCT_V49;
    const mult = pct / 100;
    choiceResolved = {
      eventId: ev.id || '',
      correct: isCorrect,
      timedOut: !!timedOut,
      autoSelected: !!timedOut,
      autoOptionKey: autoOpt ? (autoOpt.key || '') : '',
      mult,
      pct,
      grade: isCorrect ? cGrade : 'auto',
      optionLabel: picked ? picked.label : '',
      reply: picked ? (picked.reply || '') : ''
    };
    const outcome = isCorrect ? 'correct' : timedOut ? 'timeout' : 'other';
    modal.dataset.choiceOutcome = outcome;
    stage.dataset.choiceOutcome = outcome;
    disconnectChoiceObserver();
    choiceArmed = false;
    setChoiceTimerState('done');
    choiceLayer.hidden = true;
    choiceLayer._timerFill = null;
    choiceReplyEl.hidden = false;
    choiceReplyEl.dataset.choiceOutcome = outcome;
    choiceReplyEl.dataset.choiceMult = String(mult);
    choiceReplyEl.dataset.choicePct = String(pct);
    if (timedOut) {
      choiceReplyEl.dataset.autoOption = choiceResolved.optionLabel || '';
      modal.dataset.autoChoice = choiceResolved.optionLabel || '';
      stage.dataset.autoChoice = choiceResolved.optionLabel || '';
    } else {
      delete choiceReplyEl.dataset.autoOption;
      delete modal.dataset.autoChoice;
      delete stage.dataset.autoChoice;
    }
    if (isCorrect) choiceReplyEl.textContent = `✨ 좋은 선택! (${cGrade} ${pct}%) — ${choiceResolved.reply}`;
    else if (timedOut) choiceReplyEl.textContent = `⏳ 시간 초과 → ${choiceResolved.optionLabel || '기본 선택지'} 자동 선택 (자동 ${AUTO_PCT_V49}%)`;
    else choiceReplyEl.textContent = `💬 ${choiceResolved.reply || '다음엔 더 알맞은 선택을 해 봐요!'} (자동 ${AUTO_PCT_V49}%)`;
    // v4.8 — 결과 텍스트 한 줄로 끝나던 흐름을 '살아있는 결과 컷'으로 전면 업그레이드
    startResultCut(slot, choiceResolved, timedOut ? 'timeout' : isCorrect ? 'correct' : 'miss');
  };

  const commitSlotResult = (idx, mode, pctArg, extra = {}) => {
    const slot = slots[idx];
    // v4.9 — 퍼센트 정수(70·100·110·120…) 기준. 2 이하 값이 오면 옛 배율(1.2 등)로 보고 변환
    const rawP = Number(pctArg);
    const pct = clampPctV49(Number.isFinite(rawP) && rawP > 0 && rawP <= 2 ? Math.round(rawP * 100) : rawP);
    const mult = pct / 100;
    const finalRewards = scaleRewards(slot.rewards || {}, pct);
    for (const [k, v] of Object.entries(finalRewards)) {
      totalRewards[k] = (totalRewards[k] || 0) + v;
    }
    const res = {
      slotIndex: idx,
      slot,
      mode, // 'auto' | 'manual' | 'choice' | 'choice-fold'
      rewardPct: pct,
      rewardMultiplier: mult,
      rewards: finalRewards,
      ...extra
    };
    let actual = null;
    try {
      actual = options.onSlotComplete?.(res, idx) ?? null;
    } catch (_) {
      actual = null;
    }
    if (actual && typeof actual === 'object') res.actual = actual;
    slotResults.push(res);

    // v4.0.5 — 실제 applyScheduleSlot 결과 한 줄 (편성 예고·팝업과 같은 값인지 한눈에)
    const summary = formatActualSummary(res);
    lastResultEl.hidden = false;
    lastResultEl.dataset.slotIndex = String(idx);
    lastResultEl.dataset.mode = mode;
    lastResultEl.dataset.rewardMultiplier = String(mult);
    lastResultEl.dataset.rewardPct = String(pct);
    lastResultEl.dataset.bonus = pct > 100 ? String(pct) : '0';
    if (actual && typeof actual === 'object') {
      lastResultEl.dataset.actualStats = JSON.stringify(actual.appliedStats || {});
      lastResultEl.dataset.actualCoins = String(actual.coinGain ?? '');
      lastResultEl.dataset.actualFood = String(actual.foodGain ?? '');
      lastResultEl.dataset.actualMood = String(actual.moodDelta ?? '');
      lastResultEl.dataset.actualStamina = String(actual.staminaDelta ?? '');
      lastResultEl.dataset.actualNeeds = JSON.stringify(actual.needsDelta || {});
    }
    lastResultEl.textContent = `✅ ${idx + 1}칸 실제 결과 · ${summary || '반영 완료'}`;
    // v4.5 — 시간 초과 자동 선택 / 접힌 이야기 결과를 확정 결과 한 줄에도 남긴다 (v4.9 자동 70%)
    if (extra.choiceOutcome && extra.choiceOutcome.timedOut) {
      lastResultEl.textContent += ` · ⏳ 시간 초과 → ${extra.choiceOutcome.optionLabel || '기본 선택지'} 자동 선택 (${AUTO_PCT_V49}%)`;
      lastResultEl.dataset.autoChoice = extra.choiceOutcome.optionLabel || '';
    }
    if (extra.choiceOutcome && extra.choiceOutcome.folded) {
      lastResultEl.textContent += ` · 📖 이야기는 정산 뒤에 접어 둬요 (자동 ${AUTO_PCT_V49}%)`;
    }
    const cmp = formatResultCompare(res);
    if (cmp) {
      lastCompareEl.hidden = false;
      const cmpCancelled = !!(res.manualOutcome && res.manualOutcome.cancelled);
      const cmpEarlyQuit = cmpCancelled && res.rewardPct === REWARD_PCT_V49.F;
      lastCompareEl.dataset.resultCompareGrade = cmpCancelled ? (cmpEarlyQuit ? 'F' : '그만둠') : String((res.manualOutcome && res.manualOutcome.grade) || '');
      lastCompareEl.dataset.resultCancelled = cmpCancelled ? '1' : '0';
      lastCompareEl.textContent = '';
      if (cmp.lines && cmp.lines.length) {
        // v4.10.3 — 예고(등급표) · 미니게임 자체 보상 · 최종 합계(실제 = 예고 + 자체) 분리 3줄
        lastCompareEl.dataset.resultCompareMode = 'breakdown';
        lastCompareEl.dataset.resultCompareEq = cmp.eq ? '1' : '0';
        lastCompareEl.dataset.resultComparePromise = JSON.stringify(cmp.breakdown.promise);
        lastCompareEl.dataset.resultCompareSelf = JSON.stringify(cmp.breakdown.self);
        lastCompareEl.dataset.resultCompareTotal = JSON.stringify(cmp.breakdown.total);
        // v4.11.1 — 직접 성공 보너스 분리 표시 데이터(기본 성장 + 직접 성공 보너스 +N = 예고)
        if (cmp.bonus) {
          lastCompareEl.dataset.resultCompareBonus = JSON.stringify(cmp.bonus);
          lastCompareEl.dataset.resultCompareBonusText = `기본 ${cmp.bonus.base} + 직접 성공 보너스 ${cmp.bonus.amount}`;
        } else {
          delete lastCompareEl.dataset.resultCompareBonus;
          delete lastCompareEl.dataset.resultCompareBonusText;
        }
        const headEl = document.createElement('div');
        headEl.className = 'pm40-cmp-main';
        headEl.textContent = cmp.head;
        lastCompareEl.appendChild(headEl);
        for (const ln of cmp.lines) {
          const row = document.createElement('div');
          row.className = `pm40-cmp-line pm40-cmp-line--${ln.kind}`;
          row.dataset.resultComparePart = ln.kind;
          row.textContent = ln.text;
          if (ln.bonus) {
            row.dataset.resultCompareBonusStat = String(ln.bonus.stat || '');
            row.dataset.resultCompareBonusAmount = String(ln.bonus.amount || 0);
          }
          lastCompareEl.appendChild(row);
        }
      } else {
        lastCompareEl.dataset.resultCompareMode = 'line';
        delete lastCompareEl.dataset.resultCompareEq;
        delete lastCompareEl.dataset.resultComparePromise;
        delete lastCompareEl.dataset.resultCompareSelf;
        delete lastCompareEl.dataset.resultCompareTotal;
        const main = document.createElement('div');
        main.className = 'pm40-cmp-main';
        main.textContent = cmp.text;
        lastCompareEl.appendChild(main);
      }
      if (cmp.note) {
        const note = document.createElement('small');
        note.textContent = cmp.note;
        lastCompareEl.appendChild(note);
      }
    } else {
      lastCompareEl.hidden = true;
      lastCompareEl.textContent = '';
    }
    return res;
  };

  /* ---- v4.8 — 자동진행 2택 '살아있는 결과 컷' (선택 → 1.5초 연출 → 자동 다음 칸 · 탭하면 즉시 다음 칸) ---- */
  const audioStateV48 = () => {
    try {
      if (typeof options.audioState === 'function') return options.audioState() || {};
      const ca = window.CM && window.CM.audio;
      return { muted: Boolean(ca && ca.muted), sfxVolume: 80 };
    } catch (_) {
      return { muted: false, sfxVolume: 80 };
    }
  };
  const endResultCut = (skipped) => {
    if (closed || !resultCutActive) return;
    resultCutActive = false;
    modal.dataset.resultCut = 'done';
    modal.dataset.resultCutSkipped = skipped ? '1' : '0';
    if (resultCutHandle) {
      try { resultCutHandle.destroy(); } catch (_) { /* 무시 */ }
      resultCutHandle = null;
    }
    modal.classList.remove('v48-shaking');
    advanceSlot();
  };
  const startResultCut = (slot, outcome, via) => {
    if (closed || resultCutActive || !slot || !outcome) return;
    const idx = currentIdx;
    let committed = null;
    if (!choiceCommitted) {
      // 실제 반영 결과를 먼저 확정(기존 단일 계산 경로 그대로) → 뱃지 숫자가 실제 지급과 100% 일치
      committed = commitSlotResult(idx, 'choice', outcome.pct != null ? outcome.pct : outcome.mult, { choiceOutcome: outcome });
      choiceCommitted = true;
      if (outcome.correct) showBonusBanner(committed);
    }
    resultCutActive = true;
    modal.dataset.resultCut = 'active';
    modal.dataset.resultCutVia = via || '';
    delete modal.dataset.resultCutSkipped;
    resultCutHandle = mountEventResultCutV48({
      host: modal,
      slot,
      outcome,
      entry: committed && (committed.actual || committed),
      catImageUrl: slot.catImageUrl || options.catImageUrl || '',
      getAudioState: audioStateV48,
      durationMs: EVENT_RESULT_CUT_MS_V48,
      onSkip: () => endResultCut(true),
      onDone: () => endResultCut(false),
    });
    modal.dataset.resultCutTier = resultCutHandle.tier;
    modal.dataset.resultCutStamp = resultCutHandle.stamp;
  };

  const finishAll = () => {
    if (closed) return;
    const manualCount = slotResults.filter((r) => r.mode === 'manual').length;
    cleanup();
    options.onAllComplete?.({
      slotResults,
      totalRewards,
      manualCount
    });
  };

  const advanceSlot = () => {
    if (closed) return;
    if (currentIdx + 1 < slots.length) {
      currentIdx += 1;
      applySlotTheme(currentIdx);
    } else {
      finishAll();
    }
  };

  const onToggleSpeed = () => {
    speedMult = speedMult === 1 ? 2 : 1;
    speedBtn.dataset.speed = String(speedMult);
    speedBtn.textContent = `${speedMult}x 배속`;
  };

  const onTogglePause = () => {
    if (closed || pausedForManual) return;
    paused = !paused;
    pauseBtn.dataset.paused = paused ? '1' : '0';
    pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    pauseBtn.textContent = paused ? '▶ 재개' : '⏸ 일시정지';
    modal.classList.toggle('is-paused', paused);
    modal.dataset.paused = paused ? '1' : '0';
    stage.dataset.paused = paused ? '1' : '0';
    lastFrame = performance.now();
    updateCountdown();
  };

  const onManualClick = async () => {
    if (closed || pausedForManual) return;
    const slot = slots[currentIdx];
    const runner = slot.onManual || options.launchManualMinigame;
    if (typeof runner !== 'function') return;

    pausedForManual = true;
    manualBtn.disabled = true;
    backdrop.style.display = 'none';

    try {
      const outcome = await runner(slot, currentIdx);
      if (closed) return;
      // v4.9 — 직접 플레이 결과 등급(S 120·A 110·B 100·C 90·D 80·F 60) · 그만두기(cancelled)=자동 70%
      // v4.10.1 — 시작 직후 바로 그만두기(earlyQuit)는 F 60%로 정산
      const cancelled = !!outcome?.cancelled;
      let pct;
      if (cancelled) pct = (outcome?.earlyQuit && outcome?.rewardPct != null && Number.isFinite(Number(outcome.rewardPct))) ? clampPctV49(outcome.rewardPct) : AUTO_PCT_V49;
      else if (outcome?.rewardPct != null && Number.isFinite(Number(outcome.rewardPct))) pct = clampPctV49(outcome.rewardPct);
      else if (outcome?.rewardMult != null && Number.isFinite(Number(outcome.rewardMult))) pct = clampPctV49(Math.round(Number(outcome.rewardMult) * 100));
      else pct = rewardPctV49(outcome?.grade || 'B');
      const committed = commitSlotResult(currentIdx, 'manual', pct, { manualOutcome: outcome });
      showBonusBanner(committed);
    } catch (_) {
      if (closed) return;
      commitSlotResult(currentIdx, 'auto', AUTO_PCT_V49);
    } finally {
      if (!closed) {
        pausedForManual = false;
        backdrop.style.display = 'flex';
        lastFrame = performance.now();
        advanceSlot();
      }
    }
  };

  speedBtn.addEventListener('click', onToggleSpeed);
  pauseBtn.addEventListener('click', onTogglePause);
  manualBtn.addEventListener('click', onManualClick);

  const tick = (now) => {
    if (closed) return;
    const rawDt = Math.min(50, now - lastFrame);
    lastFrame = now;

    if (!pausedForManual) {
      const curCfg = slots[currentIdx];
      // v4.6 — 선택 카드가 아직 화면에 보이지 않아 타이머가 대기 중이면 칸 시간도 멈춘다 (스크롤 중 시간 초과 방지)
      const choiceWaiting = !!(choiceShown && !choiceResolved && !choiceArmed && curCfg && curCfg.choiceEvent && !curCfg.choiceFolded);
      if (!paused && !choiceWaiting && !resultCutActive) {
        const dt = rawDt * speedMult;
        const dtSec = dt / 1000;
        slotElapsedMs += dt;
        const ratio = Math.min(1, slotElapsedMs / SLOT_DURATION_MS);
        progressFill.style.width = `${Math.round(ratio * 100)}%`;
        updateCountdown();

        // v4.2 — 상황 선택 보너스 이벤트: 칸 10% 시점에 카드 팝업 → 카드가 화면에 보인 뒤 7.6초까지 미해결 시 자동 100%
        // v4.5 — 같은 주 두 번째 이후 선택 칸(choiceFolded)은 카드를 띄우지 않고 이야기로 흘러간다
        // v4.6 — 카드가 화면에 60% 이상 보이면(IntersectionObserver) 그때부터 타이머 시작 · 이미 보이면 즉시 시작
        if (curCfg && curCfg.choiceEvent && !curCfg.choiceFolded) {
          if (!choiceShown && ratio >= CHOICE_SHOW_RATIO) {
            choiceShown = true;
            buildChoiceLayer(curCfg);
            choiceLayer.hidden = false;
            stage.dataset.choicePrompt = '1';
            requestAnimationFrame(() => { if (!closed && choiceShown && !choiceResolved) watchChoiceVisibility(choiceLayer._card); });
          }
          if (choiceShown && !choiceResolved && choiceArmed) {
            choiceElapsedMs += dt;
            const cp = Math.min(1, Math.max(0, choiceElapsedMs / CHOICE_WINDOW_MS));
            if (choiceLayer._timerFill) choiceLayer._timerFill.style.width = `${Math.round((1 - cp) * 100)}%`;
            if (choiceElapsedMs >= CHOICE_WINDOW_MS) resolveChoice(curCfg, null, true);
          }
        }

        const theme = currentTheme || resolveTheme(slots[currentIdx]);

        // v4.0.6 — 페이즈별 포즈·움직임 전환 (10초 동안 생동감 있게)
        const nPoses = theme.poses.length;
        const phaseIdx = phaseIndexFor(ratio, nPoses);
        if (phaseIdx !== currentPhase) applyPosePhase(currentIdx, theme, phaseIdx);

        // v4.0.5 → v4.0.6 — 활동별 고양이 수채화 이미지 움직임(사냥 질주·덮치기 · 다툼 으르렁 · 훈련 폴짝 · 휴식 스르르 · 인사 통통)
        const motion = theme.motions[Math.min(theme.motions.length - 1, currentPhase)] || theme.motion;
        const phase = now * 0.005 * speedMult;
        let xOffset;
        let yOffset;
        let flip = 1;
        let tilt;
        let scale = 1;
        if (motion === 'rest') {
          xOffset = Math.sin(now * 0.0016) * 6;
          yOffset = Math.sin(now * 0.003) * 2.5 + 2;
          tilt = Math.sin(now * 0.0022) * 2.2;
          scale = 1 + Math.sin(now * 0.003) * 0.012;
        } else if (motion === 'run') {
          xOffset = Math.sin(phase * 1.35) * 58;
          yOffset = -Math.abs(Math.sin(phase * 1.35 * 2.1)) * 14;
          flip = Math.cos(phase * 1.35) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 1.35 * 2.2) * 7;
        } else if (motion === 'prowl') {
          xOffset = Math.sin(phase * 0.9) * 44;
          yOffset = -Math.abs(Math.sin(phase * 0.9 * 2.1)) * 8;
          flip = Math.cos(phase * 0.9) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 0.9 * 2.2) * 8;
        } else if (motion === 'pounce') {
          xOffset = Math.sin(phase * 1.5) * 46;
          yOffset = -Math.abs(Math.sin(phase * 1.5)) * 30;
          flip = Math.cos(phase * 1.5) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 1.5 * 2.4) * 9;
          scale = 1.02 + Math.abs(Math.sin(phase * 1.5)) * 0.04;
        } else if (motion === 'hop') {
          xOffset = Math.sin(phase) * 34;
          yOffset = -Math.abs(Math.sin(phase * 1.9)) * 26;
          flip = Math.cos(phase) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 2.2) * 5;
        } else {
          xOffset = Math.sin(phase) * 46;
          yOffset = -Math.abs(Math.sin(phase * 2.6)) * 8;
          flip = Math.cos(phase) >= 0 ? 1 : -1;
          tilt = Math.sin(phase * 2.2) * 5;
        }
        catWrap.style.transform = `translate(calc(-50% + ${xOffset.toFixed(1)}px), ${yOffset.toFixed(1)}px) scale(${(scale * growthScale).toFixed(3)}) scaleX(${flip}) rotate(${tilt.toFixed(1)}deg)`;
        stage.dataset.growthScale = String(growthScale);
        stage.dataset.catOffsetX = String(Math.round(xOffset));

        // v4.0.6 — 활동별 캔버스/DOM 미니 이펙트 업데이트·렌더
        const fxCx = FX_W / 2 + Math.max(-58, Math.min(58, xOffset)) * 0.55;
        const fxCz = FX_H - 64 + Math.max(-26, Math.min(6, yOffset));
        updateStageFx(fxState, theme.fxType, dtSec, ratio, now, fxCx, fxCz);
        renderStageFx(fxCtx, fxState, theme.fxType, ratio, now, fxCx, fxCz);
        stage.dataset.fxParticles = String(fxState.particles.length);
        // DOM 배지 스폰(약 0.72초마다)
        fxState.badgeAcc += dtSec;
        if (fxState.badgeAcc >= 0.72) {
          fxState.badgeAcc = 0;
          spawnFxBadge(theme, false);
        }

        // 대사: 입장 → 중반 → 후반 (2줄이면 50%, 3줄이면 42%·80%)
        const lineIdx = lineIndexFor(ratio, currentSlotLines.length);
        if (lineIdx !== currentLineIdx) {
          currentLineIdx = lineIdx;
          catLineEl.textContent = currentSlotLines[lineIdx] || '';
          catLineEl.dataset.lineIndex = String(lineIdx);
        }

        // 실시간 +엽전, +스탯 팝업
        if (currentSlotPopups.length > 0) {
          const triggerRatio = (nextPopupIdx + 1) / (currentSlotPopups.length + 1);
          if (nextPopupIdx < currentSlotPopups.length && ratio >= triggerRatio) {
            const item = currentSlotPopups[nextPopupIdx];
            spawnPopup(item.text, item.color);
            nextPopupIdx += 1;
          }
        }

        if (slotElapsedMs >= SLOT_DURATION_MS) {
          const curSlot = slots[currentIdx];
          if (curSlot && curSlot.choiceEvent && curSlot.choiceFolded) {
            // v4.5 — 이야기로 흐르는 선택 칸: 막지 않고 자동 선택지로 100% 진행 → 정산 뒤 '접어 둔 이야기'
            const ev = curSlot.choiceEvent || {};
            const autoOpt = autoOptionOf(ev);
            const foldedOutcome = {
              eventId: ev.id || '',
              correct: false,
              timedOut: false,
              folded: true,
              autoSelected: true,
              autoOptionKey: autoOpt ? (autoOpt.key || '') : '',
              mult: AUTO_REWARD_MULT,
              optionLabel: autoOpt ? autoOpt.label : '',
              reply: autoOpt ? (autoOpt.reply || '') : '',
            };
            choiceResolved = foldedOutcome;
            const committed = commitSlotResult(currentIdx, 'choice-fold', AUTO_PCT_V49, { choiceOutcome: foldedOutcome });
            if (committed.rewardMultiplier >= 1.2) showBonusBanner(committed);
          } else if (curSlot && curSlot.choiceEvent) {
            // v4.8 — 선택 결과 컷이 진행 중이면 컷이 끝날 때(자동 1.5초 · 탭 스킵) 다음 칸으로 넘긴다
            if (!resultCutActive) {
              if (!choiceResolved) resolveChoice(curSlot, null, true);
              else startResultCut(curSlot, choiceResolved, 'timeout');
            }
          } else {
            commitSlotResult(currentIdx, 'auto', AUTO_PCT_V49);
            advanceSlot();
          }
          if (curSlot && curSlot.choiceEvent && curSlot.choiceFolded) advanceSlot();
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  function cleanup() {
    if (closed) return;
    closed = true;
    if (rafId != null) cancelAnimationFrame(rafId);
    disconnectChoiceObserver();
    if (resultCutHandle) {
      try { resultCutHandle.destroy(); } catch (_) { /* 무시 */ }
      resultCutHandle = null;
    }
    resultCutActive = false;
    try { modal.classList.remove('v48-shaking'); } catch (_) { /* 무시 */ }
    pendingTimers.forEach((id) => window.clearTimeout(id));
    pendingTimers.clear();
    speedBtn.removeEventListener('click', onToggleSpeed);
    pauseBtn.removeEventListener('click', onTogglePause);
    manualBtn.removeEventListener('click', onManualClick);
    backdrop.remove();
  }

  applySlotTheme(0);
  rafId = requestAnimationFrame(tick);

  return {
    close: cleanup,
    unmount: cleanup
  };
}
