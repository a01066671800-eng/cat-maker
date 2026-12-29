// 게임 엔진 — 알밤2호 비서의 9점대 코어 루프 상태머신(game_loop_fsm.js)을 상속해
// v2 상태(생활 게이지·앨범·연속 서사·컷신)를 얹는다. DOM 을 모르므로 브라우저 없이도 52주 시뮬레이션이 된다.
import { GameLoopStateMachine, LOOP_STATES } from './game_loop_fsm.js';
import {
  newState,
  clamp,
  statCap,
  seasonOf,
  seasonName,
  traitOf,
  growthStage,
  scaledStat,
  saveState,
  loadState,
  clearState,
  clampStaminaState,
  fillWeekTokens,
} from './store.js';
import { syncCollection, applyArchiveToState } from './collection.js';
import { buildWeeklySettleMessage } from '../data/settle_messages.js';
import { generateWeeklyQuests, bumpQuests, bumpQuestsAmount } from '../data/weekly_quests.js';
import { evaluateAlbum } from './album_rules.js';
import { judgeEnding, updateBadWeeks, endingStatsSnapshot } from './endings_rule.js';
import { ENDINGS as ENDINGS_TABLE } from '../data/endings_data.js';
import { TOWN_NODES, NODE_META, rollNodeEvent, npcLine } from '../data/town_map.js';
import { dueChainStep, dueChainSteps } from '../data/story_chains.js';
import { cutsceneFor } from '../data/cutscenes.js';
import { pickAzitLine } from '../data/azit_lines.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { breedById } from '../data/breeds.js';
import { SHOP_ITEMS_EXTRA } from '../data/shop_npc_extra_data.js';
import { loadMeta, recordRunStarted, recordEndingMeta, recordEventSeen, recordTap } from './meta.js';
import { checkAchievements, achievementStatus } from './achievements_rules.js';
import { applyNgPlusToState } from './ng_plus.js';
import { STORY_EVENT_CHAINS } from '../data/story_chains.js';
// 6차 확장 배치 — 축제 4종 · 주간 일기 템플릿 30종 · 평가전 라이벌 4마리 (v4.2.4: 액세서리 제거)
import { SEASON_FESTIVALS, getFestivalByWeek } from '../data/season_festivals_data.js';
import { pickWeeklyCatDiaryEntry } from '../data/prop_reactions_diary_data.js';
import { getRivalBySeason, evaluateRivalMatch } from '../data/rival_cats_data.js';
// v4.1 — 무사수행(타일 탐험 미니 RPG) · 수확제(계절 품평회) 상태 반영
import { getMusaCourse } from '../data/musa_expedition_data_v41.js';
// 7차 확장 배치 — 꿈 12종 · 동네 소문판 20종 · NPC 선물 7+7 · 희귀 순간 12종
import { DREAM_EVENTS, rollDreamEvent } from '../data/dream_events_data.js';
import { TOWN_BOARD_POSTS, boardPostsWithLikes, likedBoardIds } from './town_board_rules.js';
import {
  EXPLORE_GIFTS,
  NPC_REPLY_LETTERS,
  giftForNode,
  giftPairForNpc,
  GIFT_PROP_TO_SHOP_ITEM,
  GIFT_NPC_TO_V2_NPC,
  V2_NPC_TO_GIFT_NPC,
} from './npc_gifts_rules.js';
import { RARE_MOMENTS, matchRareMoments } from './rare_moments_rules.js';
// 8차 최종 통합 — 난이도·상태이상·수제간식·특수기상·출석·길냥이친구·꾹꾹이·챌린지·IAP
import {
  DIFFICULTY_TIERS,
  MINIGAME_UNLOCK_SCHEDULE,
  getDifficultyByWeek,
  getDifficultyProfile,
  getUnlockWeekFor,
  isMinigameUnlocked as isMinigameUnlockedAt,
  getUnlockedMinigames,
} from '../data/difficulty_scaling.js';
import { CAT_CONDITIONS, applyConditionTreatment } from '../data/care_plus_data.js';
import { SNACK_INGREDIENTS, SNACK_RECIPES, craftSnackRecipe, getSnackIngredientsByNode } from '../data/snack_recipes_data.js';
import { SPECIAL_WEATHERS, mapWeatherConditionId, WEATHER_INGREDIENT_MAP } from '../data/weather_events_data.js';
import { claimDailyBonus, canClaimDailyBonus, DAILY_SNACK_TO_ITEM } from '../data/daily_bonus_data.js';
import { STRAY_FRIENDS, getFriendBonusEffects } from '../data/stray_friends_data.js';
import { EVENT_FIRST_KNEADING, EVENT_HEALING_KNEADING, EVENT_SLOW_BLINK_KISS } from '../data/kneading_events_data.js';
import { CHALLENGE_MODES, getChallengeModeById, evaluateChallengeClear } from '../data/challenge_modes_data.js';
import { IAP_PRODUCTS, getAvailableIapProducts } from '../data/iap_shop_data.js';
import { getEpilogueDialogue, POST_ENDING_CONFIG } from '../data/post_ending_data.js';
import { KNEADING_EVENTS, matchKneadingEvent } from './kneading_rules.js';
// 9차 최종 완성 — 전설의 길고양이 '은빛 갈기' & 귀족 집냥이 '벨라' 돌발 조우
import { LEGENDARY_ENCOUNTERS, rollLegendaryEncounter, resolveLegendaryChoice } from '../data/legendary_encounter_data.js';
// v2.4 P0-2·P0-3·P0-4·P1-1·P1-2·P1-3 — 돌봄 주 3회 · 상점 단일 가격 소스 · 주간 페이싱 · 이미지 게이트 · 통합 쿨다운
import {
  WEEKLY_FUNCTIONAL_CARE_LIMIT,
  WEEKLY_CARE_DECAY,
  CARE_LIMIT_EXHAUSTED_MESSAGE,
  ensureWeeklyCare,
  resetWeeklyCare,
  evaluateCareAction,
  applyWeeklyCareDecay,
} from './care_rules.js';
import { getItemPrice as shopPriceOf, chargeItem, getItemDef, isItemOwned, SHOP_CATALOG, COIN_CAP } from './shop_single_source.js';
import {
  PACING_RULES,
  ensureWeeklyPacingState,
  canTriggerForcedChain,
  recordForcedChain,
  recordCoreTouch,
  recordSkip,
  recordActualTouch,
  getActualWeeklyTouches,
  canTriggerWithCooldown,
  recordCooldownTrigger,
  isImageAssetAllowed,
} from './pacing_and_gates.js';
// v2.5 — 엽전 적체 해소 밸런스 · 보상형 광고 정직한 '준비 중' 표기
import { COIN_INCOME_TABLE, getRewardedAdButtonState } from './coin_economy_rebalance.js';
// v2.5 — 한 주 실제 터치 8회 이하 페이싱 (건너뛰기 1회로 연쇄 전체 스킵)
import { skipAllWeeklyInterrupts as buildSkippedPacing } from './touch_budget_pacing.js';
// v2.6 — 사료 0개 즉시 구매·엽전 반복 소비처 · 품종 100% 고정 · 회차 내 사건 중복 금지 · 문구 정규화
import {
  REPEAT_CONSUMABLES,
  getCareSupplyStatus,
  applyConsumableEffects,
  feedOrBuyInCareSheet,
} from './food_and_sink_economy.js';
import { initRunBreedLock, guardBreedOnPatch, purchasePropSafely, getLockedBreed } from './breed_lock_guard.js';
// v3.6 — 플레이 중 고양이 이름 덮어쓰기 방지 가드
import { readCurrentCatName, lockInitialCatName, restoreCatNameIfCorrupted } from './cat_name_guard_v36.js';
// v3.6 — 방치 루트 판정 기준 명확화 · 총 개수 단일 소스
import { evaluateNeglectRouteV36, resolveCollectionCounts } from './v36_balance_and_cleanup.js';
import { ensureRunEventTracker, markEventUsed, polishGameText, polishSceneTexts, buildVariantScene } from './polish_and_unique_events.js';
// v3.0 — 프린세스 메이커식 주간 3칸 스케줄 육성 루프 + 계절 품평회
import {
  SCHEDULE_SLOT_COUNT,
  SCHEDULE_ACTIVITIES,
  ensureScheduleSlots as ensurePmScheduleSlots,
  setScheduleSlot as setPmScheduleSlot,
  pickMinigameForActivity as pickPmMinigame,
  getStageDifficultyAndReward as stageDifficultyAndReward,
  getUnlockedMinigames as getPmUnlockedMinigames,
  computeActivityGrowth as computePmActivityGrowth,
  LIGHTNING_SKIP_RATIO,
  getStagePaceScale,
  rememberLastWeekSchedule,
} from './pm_schedule_loop.js';
import { clearLastWeekScheduleMemory, boostRewardDelta, directSuccessStatBonusV411 } from './pm_balance_v31.js';
// v4.11 — 아지트 Lv.2~3 업그레이드 보유 효과 (잠자리 휴식 회복·주간 시작 기분 · 밥·물 결산 회복)
import { getAzitUpgradeEffectsV43 } from '../data/azit_upgrade_chains_v43.js';
// v4.9 — 보상 배율 단일 테이블/함수 (S 120 · A 110 · B 100 · C 90 · D 80 · F 60 · 자동 70)
import { REWARD_PCT_V49, AUTO_PCT_V49, gradeKeyV49, rewardPctV49, clampPctV49, scaleRewardDeltaV49 } from './reward_grades_v49.js';
import { pickParticleKo } from './particles_v49.js';
import { evaluateContest, contestForWeek } from './v3_bridge_and_polish.js';
// v3.1 — 엽전 폭증 억제(주간 유지비·소모품 순환) · 강제 서사 3주 간격 가드
import {
  ECONOMY_CONFIG as ECONOMY_CONFIG_V31,
  applyWeeklyEconomySettlement,
  calcWeeklyUpkeep,
  canTriggerForcedStory,
  recordForcedStoryWeek,
  pickV31ForcedStory,
  ensurePacingState as ensureForcedStoryPacing,
} from './economy_and_pacing_v31.js';
// v3.2 — 1~4주 무수치 심쿵 아기 시절(주 3회 돌봄 → 2주 첫 개안 → 5주 프메 육성 · 돌봄 성향별 첫 스탯/기질)
import {
  BABY_ACTIONS_PER_WEEK,
  isBabyPrologueWeek,
  ensureBabyPrologueState,
  performBabyCareAction as performBabyPrologueCare,
  graduateBabyToJuvenile,
  getVisibleUiConfig as getBabyVisibleUiConfig,
} from './baby_prologue_loop.js';
import { babyCareQuote } from './baby_milestone_and_ui_v32.js';
// v3.2.1 — 아기 미니게임 성적 가중치(대성공 1.5 / 성공 1.0 / 아쉬움 0.7)을 babyCareCounts 에 반영하는 원문 모듈
import { applyBabyMinigameOutcome } from '../minigames/baby_minigames_v32.js';
// v3.3 — 5주차 이후 생활 수치 100 포화 해소 · 1~4주 같은 돌봄 제한 · 아기 건너뛰기 (알밤2호(@albam2ho9) 비서 모듈)
import {
  applyWeeklyLifeBalance as applyV33WeeklyLifeBalance,
  applyActivityLifeDelta as applyV33ActivityLifeDelta,
  ensureLifeStats as ensureV33LifeStats,
  evaluateLifeHealthEndingBranch,
  canPerformBabyCareAction as canPerformV33BabyCareAction,
  applyLifeRecoveryItem as applyV33LifeRecoveryItem,
} from './v33_life_stat_balance.js';
// v3.3 — 사건 상한(+15/전설 +50·-20) · 강제 서사 가드 · 결산 장부 100% 일치 · 표시 정리 (대선(@daeseon9) 비서 모듈)
import {
  normalizeEventStatDelta,
  canOpenForcedNarrative,
  markForcedNarrativeTriggered,
  dismissForcedNarrative,
  settleWeeklyCoinsWithLedger,
} from './v33_polish_and_ledger_fix.js';
// v3.4 — 아지트 구매 소품 배치(기본 0개 · 구매 시 자동 배치) · 고양이 2배 확장 (알밤2호(@albam2ho9) 비서 모듈)
import {
  ensureAzitPropState,
  purchaseAzitProp,
  clearAzitPlacements,
  togglePlacedProp,
} from '../stage/azit_prop_placement_v34.js';
// v3.5 — 보상 배율 70/80/100/120 · 후반(17~52주) 성장 목표/라이벌 평가전/특별 주간 의뢰 (알밤2호(@albam2ho9) 비서 모듈)
import {
  REWARD_MULTIPLIERS,
  DIRECT_COIN_BONUS,
  normalizeOutcomeGrade,
  getRewardMultiplier,
  calculateScaledOutcome,
  applyScaledOutcomeToState,
  STAT_ALIAS as V35_STAT_ALIAS,
  ACTIVITY_SLOT_LABEL as V35_SLOT_LABEL,
  canonicalSlot as v35CanonicalSlot,
  readStateStat as v35ReadStat,
  getGrowthStage as getV35GrowthStage,
  STAGE_GOALS as V35_STAGE_GOALS,
  RIVAL_TRIALS as V35_RIVAL_TRIALS,
  SPECIAL_WEEKLY_QUESTS as V35_SPECIAL_QUESTS,
  ensureLateGameState,
  getDueRivalTrials,
  previewRivalTrial,
  onEnterWeekLateGame,
  resolveRivalTrial,
  evaluateLateGameWeekProgress,
} from './v35_rewards_and_late_game.js';
// v3.5 — 꿈 4주 간격·수첩 배지 · 강제 서사 주 1회/닫기 가드 · 개발용 문구 제거 (대선(@daeseon9) 비서 모듈)
import {
  DREAM_MIN_INTERVAL_WEEKS,
  ensureCleanupState as ensureV35NarrativeState,
  canAutoPopupDream,
  handleDreamEventV35,
  getDreamBadgeCount,
  markDreamRead,
  markAllDreamsRead,
  canOpenNarrativeV35,
  recordNarrativeShownV35,
  dismissNarrativeV35,
  replaceDevKeywords,
  scrubDevTextFromDom,
  findDevKeywordLeaks,
  pushNarrativeArchiveV46,
} from './v35_narrative_cleanup.js';
// v4.6 — 상한(500) 초과분 → 앨범 조각 / 미해금 엔딩 이름 힌트 전환
import { capOverflowFromAppliedV46, applyAlbumShardsV46, ensureAlbumShardStateV46 } from './album_shards_v46.js';
// v4.0 — 구역 민원 해결 · 3~4화 연작 스토리 · 대형 아지트 목표 180~950엽전 (대선(@daeseon9) 비서 모듈)
import {
  LONG_TERM_SHOP_GOALS_V40,
  ensureShopGoalsState,
  purchaseLongTermGoal,
  ensureDistrictState,
} from './district_requests_and_stories_v40.js';
// v4.0 — 졸업 고양이 메타 성장(graduatedCats · 전승 보너스 · 선배 방문) · 심플한 컨디션 위기감 (대선(@daeseon9) 비서 모듈)
import {
  saveGraduatedCat,
  loadGraduatedCats,
  computeMetaLegacyBonus,
  applyMetaLegacyBonusToNewRun,
  rollSeniorCatVisit,
  claimSeniorCatGift,
  ensureTensionState,
  evaluateConditionTension,
  recordActionFatigue,
} from './meta_town_and_tension_v40.js';
// v4.2 — 살림 위기(파산·방치) 경고 + '다른 동네 소문' 엔딩(moved_away)
import {
  evaluateHouseholdStrain,
  buildMovedAwayEnding,
  ensureHouseholdStrainState,
} from './moved_away_v42.js';
// v4.3 — 대회·대결 준비 버프 간식(activeBuffs)·특식 방치 -1주 회복
import {
  ensureActiveBuffs,
  activateBuff,
  consumeBuff,
  isBuffActive,
  recoverNeglectWeeks,
} from './buff_snacks_v43.js';
/** v3.1 — 미니게임 스탯 보상에 적용하는 52주 성장 페이스 배율(직접 플레이 최소 +1, ⚡ 건드리뛰기 35%는 반올림 결과가 0이면 미지급) */
const V31_MINIGAME_PACE_FACTOR = 0.14;

const CARE_AP = { nap: 1 };
const chainCooldownCategory = 'event';
const STAT_KEYS = ['obedience', 'wild', 'curiosity', 'bond', 'stamina'];
const STAT_LABEL_KO = { obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대감', stamina: '체력' };
/**
 * 성장 능력치 4종(상한 500) 획득 배율 — 0.15배 과도한 축소를 걷어내고 500 스케일로 정상화.
 * 52주 완주 시 주력 스탯이 250~450대에 닿도록 원본 보상값의 절반을 적용한다.
 */
export const STAT_GAIN_SCALE = 0.5;
/** 7차 확률 — 꿈(방석 휴식·주간 정산) · 탐험 선물 줍기 */
const DREAM_NAP_CHANCE = 0.22;
const DREAM_SETTLE_CHANCE = 0.25;
const GIFT_FIND_CHANCE = 0.4;
/** 8차 — 4주 간격 특수 기상 발동 확률 · 탐험 재료 줍기 확률 · 길냥이 친구 조우 확률 */
const SPECIAL_WEATHER_CHANCE = 0.4;
const INGREDIENT_FIND_CHANCE = 0.38;
const STRAY_MEET_CHANCE = 0.28;
/** 9차 — 전설의 고양이 조우: 주당 11% · 최소 4주 간격 · 회차당 최대 2회 (52주 밸런스 보호) */
const LEGENDARY_CHANCE = 0.11;
const LEGENDARY_COOLDOWN_WEEKS = 4;
// v2.4 P1-3 — 조우도 통합 규칙(8주 쿨다운 · 회차 최대 3회)
const LEGENDARY_MAX_PER_RUN = 3;
const LEGENDARY_MIN_WEEK = 3;

/** v2 미니게임 16종의 기본 스탯 보상표(등급 배율·난이도 배율은 finishMinigame 에서 곱한다) */
export const MINIGAME_REWARD_TABLE = {
  pet: { bond: 6, obedience: 2 },
  hunt: { wild: 7, curiosity: 3 },
  feed: { obedience: 4, stamina: 2 },
  rest: { stamina: 10 },
  groom: { obedience: 3, curiosity: 2 },
  wall: { wild: 6, stamina: -2 },
  star_walk: { curiosity: 5, bond: 3, stamina: 2 },
  mouse_combo: { wild: 5, curiosity: 3, bond: 2 },
  fishing: { wild: 5, curiosity: 3, bond: 2 },
  memory_snack: { obedience: 4, curiosity: 3, bond: 3 },
  // 신규 6종 — 털실 점프 러너 · 햇살 명당 · 반딧불이 · 기와지붕 균형 · 궁디팡팡 · 실전 야생 사냥
  yarn_roll: { wild: 5, curiosity: 4, bond: 3 },
  sunbeam_spot: { obedience: 4, bond: 4, stamina: 3 },
  firefly_catch: { curiosity: 6, bond: 3 },
  roof_balance: { wild: 4, curiosity: 3, stamina: 3 },
  butt_pat: { bond: 6, obedience: 3 },
  real_hunt: { wild: 7, curiosity: 3, stamina: 1 },
  // 9차 신규 — 영역 다툼 & 사료 자리 차지하기 (야생 루트)
  territory_fight: { wild: 7, stamina: 2, curiosity: 2 },
  // v4.7 신규 — 생선가게 몰래 서리 (한국 전통시장 생선가게 잠입 · 야생·유대 중심)
  fish_heist: { wild: 6, bond: 4, curiosity: 2 },
  // v4.10 신규 — 냥냥팡(훈련/그루밍 매치3 → 순응·호기심) · 냥냥짝(동네 인사 패 잇기 → 유대감·순응)
  nyangnyang_pang: { obedience: 5, curiosity: 4 },
  nyangnyang_jjak: { bond: 5, obedience: 3 },
};

/** ES 모듈 미니게임이 자체 calcBonus 안에서 이미 곱한 난이도 보상 배수 — 엔진의 1.0/1.3/1.6/2.0 배수로 정규화하기 위해 나눈다 */
const MODULE_REWARD_MULT = {
  yarn_roll: [1, 1.2, 1.45, 1.75],
  sunbeam_spot: [1, 1.2, 1.45, 1.75],
  butt_pat: [1, 1.2, 1.45, 1.75],
  firefly_catch: [1, 1.3, 1.6, 2.0],
  roof_balance: [1, 1.3, 1.6, 2.0],
  real_hunt: [1, 1, 1, 1],
  territory_fight: [1, 1, 1, 1],
};

/** 기존 v12 미니게임 등급별 기본 엽전 (v4.9 — S/A/B/C/D/F + 옛 한글 등급 호환) */
const LEGACY_MINIGAME_COINS = { S: 8, A: 6, B: 5, C: 3, D: 2, F: 1, 대성공: 8, 성공: 5, 아쉬움: 2, 실패: 1, auto: 1 };
/** v2.5 — 미니게임 엽전 보상에 곱하는 최종 배율 (coin_economy_rebalance 단일 원본) */
const MINIGAME_COIN_SCALE = COIN_INCOME_TABLE.minigameCoinScale;

/** 상점 소품 id → 앨범 해금 조건(decor) 키. 나무 전망대는 앨범 decor_tower 가 'cat_tower' 를 본다. */
export const DECOR_KEY = {
  decor_cat_tower_mini: 'cat_tower',
};
export function decorKeyOf(itemId) {
  return DECOR_KEY[itemId] || itemId;
}
export function shopItemById(itemId) {
  return SHOP_ITEMS_EXTRA.find((i) => i.id === itemId) || null;
}

/**
 * 꿈 이벤트의 '아침 보너스(effects)' 를 다른 이벤트와 같은 규칙(_applyStatDelta, 500 스케일 그대로 · 최소 ±1)로 다듬는다.
 * 모달의 보너스 알약(dream_ui)도 이 값을 그대로 보여 줘 표시와 실제 적용이 일치한다.
 */
export function scaleDreamEffects(effects = {}) {
  const out = {};
  for (const [k, v] of Object.entries(effects)) {
    const n = Number(v) || 0;
    if (!n) continue;
    out[k] = n > 0 ? Math.max(1, Math.round(n * STAT_GAIN_SCALE)) : Math.min(-1, Math.round(n * STAT_GAIN_SCALE));
  }
  return out;
}

export class Engine extends GameLoopStateMachine {
  constructor(state) {
    // v3.6 — 고양이 이름 가드: 잠근 이름(_lockedCatName)을 우선 복원해 '나비' 기본값 덮어쓰기를 막는다
    const incomingName = readCurrentCatName(state) || '';
    super({
      catBreed: state?.breed,
      catName: incomingName,
      stats: state?.stats,
      storyFlags: state?.storyFlags,
      inventory: state?.inventory,
      iap: state?.iap,
    });
    const base = this.state;
    const s = Object.assign(newState({ catName: base.catName || incomingName, breed: state?.breed }), state || {});
    // v3.6 — 이름 잠금을 복원(세이브에 catName 이 없거나 다르면 잠근 이름으로 되돌림)
    if (state && state._lockedCatName) lockInitialCatName(s, state._lockedCatName);
    lockInitialCatName(s);
    restoreCatNameIfCorrupted(s);
    // 상태머신이 직접 쓰는 필드는 base 것을 그대로 쓴다(상속 메서드가 이 객체를 본다)
    s.week = state?.week ?? 1;
    s.phaseIndex = state?.phaseIndex ?? 0;
    s.ap = state?.ap ?? 3;
    s.weather = state?.weather ?? 'sunny';
    s.homeCareBonusLeft = state?.homeCareBonusLeft ?? 3;
    s.storyFlags = base.storyFlags;
    s.inventory = base.inventory;
    s.iap = base.iap;
    s.stats = base.stats;
    s.mood = clamp(state?.mood ?? 70);
    s.rewardedAdUsedThisWeek = state?.rewardedAdUsedThisWeek || { extraAp: false, staminaRecover: false, coin: 0 };
    s.maxAp = state?.maxAp ?? 3;
    s.maxWeeks = state?.maxWeeks ?? 52;
    this.state = s;
    clampStaminaState(this.state);
    ensureWeeklyCare(this.state);
    // v2.6 — 회차 시작 품종 100% 고정(state.breed = state.lockedBreed) · 회차 내 사건 중복 추적
    initRunBreedLock(this.state, state?.lockedBreed ?? state?.breed);
    ensureRunEventTracker(this.state);
    // v3.2 — 1~4주 심쿵 아기 시절 상태(babyCareCounts·eyesClosed·milestones) 보장
    ensureBabyPrologueState(this.state);
    // v3.3 — 생활 수치 미러·방치 주수·강제 서사 가드 상태 보장
    ensureV33LifeStats(this.state);
    // v3.4 — 아지트 소품 배치 상태 보장 (기본 소품 0개: ownedProps = [], placedProps = [])
    ensureAzitPropState(this.state);
    // v3.5 — 후반 목표/평가전/특별 의뢰 상태 · 꿈/서사 정리 상태 보장
    ensureLateGameState(this.state);
    ensureV35NarrativeState(this.state);
    // v4.0 — 구역 평판·연작 스토리·대형 목표·컨디션 위기감 상태 보장
    ensureDistrictState(this.state);
    ensureShopGoalsState(this.state);
    ensureTensionState(this.state);
    if (!('seniorVisit' in this.state)) this.state.seniorVisit = null;
    if (typeof this.state.metaBonusApplied !== 'boolean') this.state.metaBonusApplied = false;
    if (!this.state.v33NarrativeGuard || typeof this.state.v33NarrativeGuard !== 'object') {
      this.state.v33NarrativeGuard = { triggeredWeeks: {}, dismissedKeys: {} };
    }
    // v3.0 주간 3칸 스케줄 상태 보장
    ensurePmScheduleSlots(this.state);
    if (!Array.isArray(this.state.scheduleLog)) this.state.scheduleLog = [];
    if (!('scheduleExecuted' in this.state)) this.state.scheduleExecuted = false;
    if (!Array.isArray(this.state.recentVisualKeys)) this.state.recentVisualKeys = [];
    if (!('pendingContest' in this.state)) this.state.pendingContest = null;
    if (!this.state.cooldownTracker || typeof this.state.cooldownTracker !== 'object') this.state.cooldownTracker = {};
    if (!Array.isArray(this.state.ownedShopItems)) this.state.ownedShopItems = [];
    this.meta = loadMeta();
    this.state.pendingCutscene = cutsceneFor(s, this.meta);
    this.state.pendingChain = null;
    this._sim = false;
    this._newAchievements = [];
    this._capNotes = [];
  }

  /* ---------------------------------------------------------------- 기본 정보 */
  get season() {
    return seasonOf(this.state.week);
  }
  get seasonId() {
    return this.season.id;
  }
  get seasonLabel() {
    return this.season.label;
  }
  get phase() {
    return ['morning', 'afternoon', 'night'][this.state.phaseIndex] || 'night';
  }
  get phaseName() {
    return ['아침', '낮', '밤'][this.state.phaseIndex] || '밤';
  }
  get breed() {
    return breedById(this.state.breed);
  }
  get stage() {
    return growthStage(this.state.week);
  }
  get trait() {
    return traitOf(this.state);
  }
  get finished() {
    return !!this.state.ending || this.state.week > this.state.maxWeeks;
  }

  /** 8차 — 주차별 미니게임 난이도 1~4 (1~13주=1, 14~26=2, 27~39=3, 40~52=4) */
  get difficulty() {
    return getDifficultyByWeek(this.state.week);
  }
  get difficultyProfile() {
    return getDifficultyProfile(this.state.week) || DIFFICULTY_TIERS[1];
  }
  /** 난이도 보상 배수 1.0x → 1.3x → 1.6x → 2.0x */
  get rewardMultiplier() {
    return (DIFFICULTY_TIERS[this.difficulty] || DIFFICULTY_TIERS[1]).rewardMultiplier;
  }
  /** 이번 주 특수 기상 정의(없으면 null) */
  get specialWeatherDef() {
    const id = this.state.specialWeather;
    if (!id) return null;
    return SPECIAL_WEATHERS.find((w) => w.id === id) || null;
  }
  /** 지금 걸린 상태이상 정의(없으면 null) */
  get activeConditionDef() {
    const id = this.state.activeCondition;
    if (!id) return null;
    return CAT_CONDITIONS.find((c) => c.id === id) || null;
  }
  /** 미니게임 해금 스케줄(잠긴 게임은 unlockWeek 와 unlocked=false) — 17종 */
  minigameSchedule() {
    const w = this.state.week || 1;
    return MINIGAME_UNLOCK_SCHEDULE.map((item) => ({ ...item, unlocked: w >= item.unlockWeek }));
  }
  isMinigameUnlocked(kind) {
    return isMinigameUnlockedAt(kind, this.state.week || 1);
  }
  minigameUnlockWeek(kind) {
    return getUnlockWeekFor(kind);
  }
  unlockedMinigames() {
    return getUnlockedMinigames(this.state.week || 1);
  }

  /** 화면(무대)이 쓸 시간대 키: 무대 모듈은 morning/sunset/night/rainy 를 받는다 */
  stageTimeOfDay() {
    if (this.state.weather === 'rainy') return 'rainy';
    if (this.phase === 'morning') return 'morning';
    if (this.phase === 'afternoon') return 'sunset';
    return 'night';
  }

  /** v3.1 스케줄 성장 적용 — pm_balance_v31 이 이미 52주 페이스·보상 배율로 계산한 최종 델타를 상한(500·체력 100)과 함께 그대로 더한다 */
  _applyV31StatDelta(delta = {}) {
    const s = this.state;
    const actual = {};
    for (const [k, v] of Object.entries(delta)) {
      const n = Number(v) || 0;
      if (!n || typeof s.stats[k] !== 'number') continue;
      const before = s.stats[k];
      s.stats[k] = clamp(before + n, 0, statCap(k));
      const got = s.stats[k] - before;
      if (got) actual[k] = got;
      if (got !== n) {
        const cap = statCap(k);
        const label = STAT_LABEL_KO[k] || k;
        if (n > 0) this._capNotes.push({ key: k, label, cap, requested: n, applied: got, reason: `${label} 상한 ${cap} 도달로 +${got}만 반영` });
        else this._capNotes.push({ key: k, label, cap, requested: n, applied: got, reason: `${label} 하한 0 도달로 ${got}만 반영` });
      }
      if (got > 0 && STAT_KEYS.includes(k) && Array.isArray(s.quests)) bumpQuestsAmount(s.quests, `gain.${k}`, got);
    }
    return actual;
  }

  /** 스탯 변화 적용 — 성장 능력치 4종은 500 상한 스케일(STAT_GAIN_SCALE), 체력은 100 상한. 실제 반영한 변화량을 돌려준다. */
  _applyStatDelta(delta = {}) {
    const s = this.state;
    const scaled = {};
    for (const [k, v] of Object.entries(delta)) {
      const n = Number(v) || 0;
      if (!n) continue;
      scaled[k] = n > 0 ? Math.max(1, Math.round(n * STAT_GAIN_SCALE)) : Math.min(-1, Math.round(n * STAT_GAIN_SCALE));
    }
    // v2.3 — 상한에 막혀 덜 오르면 실제 반영분과 이유를 칩 옆에 보여 준다
    const before = {};
    for (const k of Object.keys(scaled)) if (typeof s.stats[k] === 'number') before[k] = s.stats[k];
    super._applyStatDelta(scaled);
    const actual = {};
    for (const [k, want] of Object.entries(scaled)) {
      if (typeof before[k] !== 'number') continue;
      const got = s.stats[k] - before[k];
      if (got) actual[k] = got;
      const cap = statCap(k);
      const label = STAT_LABEL_KO[k] || k;
      if (want > 0 && got < want) {
        this._capNotes.push({ key: k, label, cap, requested: want, applied: got, reason: `${label} 상한 ${cap} 도달로 +${got}만 반영` });
      } else if (want < 0 && got > want) {
        this._capNotes.push({ key: k, label, cap, requested: want, applied: got, reason: `${label} 하한 0 도달로 ${got}만 반영` });
      }
    }
    // 확장 주간 의뢰: 스탯 상승량 누적 트랙(gain.<stat>)
    if (this.state && Array.isArray(this.state.quests)) {
      for (const [k, v] of Object.entries(scaled)) {
        if (STAT_KEYS.includes(k) && v > 0) bumpQuestsAmount(this.state.quests, `gain.${k}`, actual[k] || 0);
      }
    }
    return actual;
  }

  /** 상점 아이템 효과처럼 눅이지 않고 바로 더하는 상승폭 — 실제 반영된 변화량을 돌려준다 */
  _applyDirectStatDelta(delta = {}) {
    const s = this.state;
    const actual = {};
    for (const [k, v] of Object.entries(delta)) {
      const n = Number(v) || 0;
      if (typeof s.stats[k] !== 'number') continue;
      const before = s.stats[k];
      s.stats[k] = clamp(Math.round(s.stats[k] + n), 0, statCap(k));
      const got = s.stats[k] - before;
      if (got) actual[k] = got;
    }
    return actual;
  }

  /* ---------------------------------------------------------------- 상점 */
  /** 기본 상점(사료·츄르) 구매 — 가격은 상점 단일 가격 소스(getItemPrice)에서만 나온다 */
  buy(item, opts = {}) {
    const s = this.state;
    const ch = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    if (ch && ch.rules?.forbidShopPurchase) return { ok: false, reason: 'CHALLENGE_FORBID' };
    const def = getItemDef(item);
    if (!def || def.source !== 'goods') return { ok: false, reason: 'NO_ITEM' };
    // 9차 — 벨라의 '4주간 사료비 0엽전' · 영역 다툼 사료 자리 할인은 getItemPrice 안에서만 계산한다
    const basePrice = shopPriceOf(item, { ...s, freeFoodWeeks: 0, territoryBuff: null, modifiers: {} });
    const charged = chargeItem(s, item, opts);
    if (!charged.ok) return { ok: false, reason: charged.reason === 'NO_COINS' ? 'NO_COINS' : charged.reason, price: charged.price };
    const payPrice = charged.price;
    const saved = basePrice - payPrice;
    if (saved > 0) s.weekFoodSaved = (s.weekFoodSaved || 0) + saved;
    s.inventory[item] = (s.inventory[item] || 0) + 1;
    this.save();
    return {
      ok: true, item, left: s.inventory[item], coins: s.coins, price: payPrice, saved,
      freeFood: (s.freeFoodWeeks || 0) > 0,
      territoryDiscount: saved > 0 && !(s.freeFoodWeeks || 0) ? Math.max(0, Math.min(0.5, Number(s.territoryBuff?.weeklyEffect?.foodCostDiscount) || 0)) : 0,
    };
  }

  /** 확장 상점 — 소품·특별 간식·장난감·앨범 프레임. 표시가와 차감액이 같은 단일 가격 소스만 쓴다 */
  buyShopItem(itemId) {
    const s = this.state;
    const ch = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    const def = getItemDef(itemId);
    if (ch && (ch.rules?.forbidShopPurchase || (ch.rules?.forbidPropPlacement && /^decor_/.test(itemId)))) {
      return { ok: false, reason: 'CHALLENGE_FORBID' };
    }
    if (!def) return { ok: false, reason: 'NO_ITEM' };
    if (isItemOwned(itemId, s)) return { ok: false, reason: 'OWNED', price: shopPriceOf(itemId, s) };
    const charged = chargeItem(s, itemId);
    if (!charged.ok) return { ok: false, reason: charged.reason === 'NO_COINS' ? 'NO_COINS' : charged.reason, price: charged.price };
    const price = charged.price;

    if (def.source === 'extra' && def.rawCategory === 'decor') {
      const key = decorKeyOf(itemId);
      // v2.6 P1 — 소품 구매(방석 65엽전 등)가 메인 고양이 품종을 바꾸지 못하게 구매 래퍼로 감싼다
      return purchasePropSafely(s, def, () => {
        s.decor = Array.isArray(s.decor) ? s.decor : [];
        if (!s.decor.includes(key)) s.decor.push(key);
        // v3.4 — 구매한 소품을 ownedProps 에 넣고 처음 1회 자동 배치("아지트에 놓였어요!")
        const propRes = purchaseAzitProp(s, itemId);
        guardBreedOnPatch(s, { decor: s.decor });
        if (def.statDelta) this._applyDirectStatDelta(def.statDelta);
        if (def.moodDelta) s.mood = clamp(s.mood + def.moodDelta);
        const fresh = evaluateAlbum(s);
        this.save();
        return {
          ok: true,
          item: def,
          price,
          decor: s.decor.slice(),
          coins: s.coins,
          newAlbum: fresh,
          breed: s.breed,
          ownedProps: s.ownedProps.slice(),
          placedProps: s.placedProps.slice(),
          autoPlaced: !!propRes.autoPlaced,
          toastMessage: propRes.ok ? propRes.toastMessage : null,
        };
      });
    }
    if (def.source === 'extra') {
      s.inventory[itemId] = (s.inventory[itemId] || 0) + 1;
      this.save();
      return { ok: true, item: def, price, left: s.inventory[itemId], coins: s.coins };
    }
    // v2.6 — 엽전 반복 소비처 7종(영양 사료·수제 간식·계절 소모품·이웃 선물 키트) 구매 → 재고에 쌓인다
    if (def.source === 'repeat') {
      s.inventory[itemId] = (s.inventory[itemId] || 0) + 1;
      this.save();
      return { ok: true, item: def, price, left: s.inventory[itemId], coins: s.coins, repeat: true };
    }
    if (def.source === 'frame') {
      s.ownedShopItems = Array.isArray(s.ownedShopItems) ? s.ownedShopItems : [];
      if (!s.ownedShopItems.includes(itemId)) s.ownedShopItems.push(itemId);
      this.save();
      return { ok: true, item: def, price, coins: s.coins, ownedShopItems: s.ownedShopItems.slice() };
    }
    return { ok: false, reason: 'NO_ITEM' };
  }

  /** 보유한 특별 간식·장난감·반복 소비처 사용 (간식은 1개 소모, 장난감은 재사용) */
  useItem(itemId) {
    const s = this.state;
    ensureActiveBuffs(s);
    // v2.6 — 반복 소비처(영양 사료·수제 간식·계절 소모품·이웃 선물 키트) 사용
    const repeatItem = REPEAT_CONSUMABLES[itemId];
    if (repeatItem) {
      const ownedRepeat = s.inventory[itemId] || 0;
      if (ownedRepeat <= 0) return { ok: false, reason: 'NO_ITEM' };
      s.inventory[itemId] = ownedRepeat - 1;
      applyConsumableEffects(s, repeatItem);
      // v4.3 — 수제 간식 특식도 방치 누적 -1주 회복 (0 하한 · 있을 때만)
      let neglect = { recovered: 0, before: Math.max(0, Number(s.neglectWeeks) || 0), after: Math.max(0, Number(s.neglectWeeks) || 0) };
      if (repeatItem.category === 'snack' || repeatItem.neglectRecover) {
        neglect = recoverNeglectWeeks(s, repeatItem.neglectRecover || 1);
      }
      if (repeatItem.category === 'food' || repeatItem.category === 'snack') bumpQuests(s.quests, 'care.feed');
      // v4.4.1 — 반복 소비 간식 3종(영양 사료·수제 참치 츄르·황태 수제 트릿)도 조기 return 전에 피로 streak 해제
      //          (문구: '낮잠·간식 돌봄/간식 먹이기로 쉬면 즉시 풀려요' 와 동작 일치)
      let fatigueCleared = false;
      if ((repeatItem.category === 'food' || repeatItem.category === 'snack') && (Number(s.consecutiveWorkCount) || 0) > 0) {
        s.consecutiveWorkCount = 0;
        fatigueCleared = true;
      }
      // v4.3.1 — 특식·간식 사용 횟수 (happy_chubby)
      if (repeatItem.category === 'snack') s.snackUsedCount = (Number(s.snackUsedCount) || 0) + 1;
      const freshRepeat = evaluateAlbum(s);
      this.save();
      return {
        ok: true, item: repeatItem, category: repeatItem.category, left: s.inventory[itemId], newAlbum: freshRepeat,
        neglectRecovered: neglect.recovered, neglectBefore: neglect.before, neglectAfter: neglect.after,
        fatigueCleared,
        tension: evaluateConditionTension(s),
      };
    }
    const item = shopItemById(itemId);
    if (!item || item.category === 'decor') return { ok: false, reason: 'NOT_USABLE' };
    const owned = s.inventory[item.id] || 0;
    if (owned <= 0) return { ok: false, reason: 'NO_ITEM' };
    // v4.3.2 — 버프 간식 중복 사용 가드: 이미 같은 버프가 활성 중이면 수량을 차감하지 않고 안내한다
    if (item.buff && item.category === 'consumable' && isBuffActive(s, item.buff)) {
      return { ok: false, reason: 'ALREADY_ACTIVE', buff: item.buff, message: '이미 적용 중 (다음 1판 후 사용 가능)' };
    }
    if (item.category === 'consumable') s.inventory[item.id] = owned - 1;
    // v4.4 — 간식(특식 포함)을 먹고 쉬는 것도 피로 streak 해제로 일관되게 처리
    let fatigueCleared = false;
    if (item.category === 'consumable' && (Number(s.consecutiveWorkCount) || 0) > 0) {
      s.consecutiveWorkCount = 0;
      fatigueCleared = true;
    }
    if (item.statDelta) this._applyDirectStatDelta(item.statDelta);
    if (typeof item.staminaHeal === 'number') {
      s.stats.stamina = clamp(s.stats.stamina + item.staminaHeal, 0, 100);
    }
    if (item.moodDelta) s.mood = clamp(s.mood + item.moodDelta);
    // v4.3 — 특식: 배부름 상승 + 방치 누적 -1주 회복 (있을 때만 안내 · 최대 0 하한)
    let fullGain = 0;
    if (item.fullDelta) {
      const beforeFull = Number(s.needs?.full) || 0;
      s.needs.full = clamp(beforeFull + Number(item.fullDelta), 0, 100);
      fullGain = Math.round(s.needs.full - beforeFull);
    }
    let neglect = { recovered: 0, before: Math.max(0, Number(s.neglectWeeks) || 0), after: Math.max(0, Number(s.neglectWeeks) || 0) };
    if (item.neglectRecover) neglect = recoverNeglectWeeks(s, item.neglectRecover);
    // v4.3 — 대회·대결 준비 버프 간식: 사용 즉시 state.activeBuffs[buff] = true
    let buffDef = null;
    // v4.3.2 — 버프 간식 중복 사용은 위에서 이미 차단(ALREADY_ACTIVE) — 여기서는 활성화만 한다
    if (item.buff && item.category === 'consumable') buffDef = activateBuff(s, item.buff);
    if (item.category === 'consumable') bumpQuests(s.quests, 'care.feed');
    else bumpQuests(s.quests, 'care.play_toy');
    // v4.3.1 — 특식·간식 사용 횟수 · 꽃향기 젤리/방치 회복 특식 사용 횟수 (happy_chubby · cafe_mascot)
    if (item.category === 'consumable') {
      s.snackUsedCount = (Number(s.snackUsedCount) || 0) + 1;
      if (item.id === 'item_flower_jelly' || item.neglectRecover) {
        s.flowerMealUsedCount = (Number(s.flowerMealUsedCount) || 0) + 1;
      }
    }
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      ok: true, item, category: item.category, left: s.inventory[item.id] || 0, newAlbum: fresh,
      fullGain,
      neglectRecovered: neglect.recovered, neglectBefore: neglect.before, neglectAfter: neglect.after,
      buffActivated: !!buffDef, buff: item.buff || null, buffChip: buffDef ? buffDef.chipText : null,
      fatigueCleared,
      tension: evaluateConditionTension(s),
    };
  }

  /** v4.3 — 한 판(영역 다툼·타이틀전)이 끝나면 활성 버프 간식을 소모한다 */
  consumeActiveBuff(buffId) {
    const s = this.state;
    const consumed = consumeBuff(s, buffId);
    if (consumed) this.save();
    return consumed;
  }

  /** v2.6 — 돌봄 시트·상점 공용 사료/간식 공급 현황 (엽전 부족 시에만 시트 내부 광고 노출) */
  careSupplyStatus() {
    return getCareSupplyStatus(this.state, {
      dryFood: shopPriceOf('dryFood', this.state),
      churu: shopPriceOf('churu', this.state),
    });
  }

  /** v2.6 — 사료·간식이 0개여도 엽전이 있으면 즉시 구매 후 급여 (단일 가격 소스 buy 경유)
   *  v4.4.1 — 원터치 연속 돌봄 실행 중의 자동 구매(auto:true)는 autoSpent 에만 기록한다 →
   *           '무지출 52주'는 상점·아지트 목표 '직접 구매' 0회 기준(totalSpent===0)으로 문구·동작 일치 */
  careWithInstantBuy(action) {
    const s = this.state;
    const itemId = action === 'churu' ? 'churu' : 'dryFood';
    if ((s.inventory[itemId] || 0) <= 0) {
      const price = shopPriceOf(itemId, s);
      if (Number(s.coins ?? 0) < price) {
        return { ok: false, reason: 'need_coins_for_food', showRewardedAdInSheet: true, price, coins: s.coins };
      }
      const bought = this.buy(itemId, { auto: true });
      if (!bought.ok) return { ok: false, reason: bought.reason || 'NO_COINS', showRewardedAdInSheet: true };
    }
    const res = this.care(action);
    if (res && res.ok) res.autoBought = true;
    return res;
  }

  /** v2.6 — 회차 내 사용 사건 id 목록 (중복 금지 추적) */
  usedEventIdsView() {
    return ensureRunEventTracker(this.state).slice();
  }

  /** 아지트에서 고양이를 쓰다듬었을 때(홈 화면 터치) → 확장 의뢰·업적 카운트 */
  recordCatTap() {
    const s = this.state;
    s.tapCount = (s.tapCount || 0) + 1;
    bumpQuests(s.quests, 'tap.cat');
    if (!this._sim) recordTap(this.meta, 1);
  }

  /** 아지트 소품 상호작용 → 확장 의뢰 카운트 */
  recordPropInteract() {
    bumpQuests(this.state.quests, 'prop.interact');
  }

  /* ---------------------------------------------------------------- v2.5 실제 터치 계측 · 일괄 건너뛰기 */
  /** 실제 화면 터치 1회를 이번 주 예산 장부에 남긴다 (열기·닫기·건너뛰기·정산·뒤 주 시작 포함) */
  recordActualTouch(kind = 'touch', label = '') {
    if (this._sim) return 0;
    return recordActualTouch(this.state, kind, label);
  }

  /** 이번 주 실제 화면 터치 총합 (QA·검증용) */
  actualWeeklyTouches() {
    return getActualWeeklyTouches(this.state);
  }

  /**
   * v2.5 P0 — 건너뛰기 1번으로 이번 주 강제 화면·연쇄를 한 번에 끝낸다.
   * 컷신·연속 서사·축제·꿈·꾹꾹이·전설 조우를 모두 정리하고, 이번 주에는 더 이상 강제 화면을 띄우지 않는다.
   */
  skipAllWeeklyInterrupts() {
    const s = this.state;
    const p = ensureWeeklyPacingState(s, s.week);
    if (!this._sim) recordActualTouch(s, 'skip_interrupt', '이번 주 건너뛰기');
    const cut = s.pendingCutscene || cutsceneFor(s, this.meta);
    if (cut && Array.isArray(s.seenCutscenes) && !s.seenCutscenes.includes(cut)) s.seenCutscenes.push(cut);
    s.pendingCutscene = null;
    if (s.pendingChain) {
      const pc = s.pendingChain;
      s.doneSteps = Array.isArray(s.doneSteps) ? s.doneSteps : [];
      if (!s.doneSteps.includes(pc.stepId)) s.doneSteps.push(pc.stepId);
      // v3.3 — 건너뛰기 시 같은 주·같은 체인 단계 재노출 가드
      dismissForcedNarrative(s, { week: s.week, chainId: pc.chainId, step: pc.stepId });
      // v3.5 — 1탭 건너뛰기 즉시 종료 · 수첩 다시보기용 가드에도 잠금
      dismissNarrativeV35(s, { id: pc.chainId }, { week: s.week, step: pc.stepId });
      this._archiveChainForJournal(pc, s.week);
    }
    s.pendingChain = null;
    s.chainQueue = [];
    if (s.pendingFestival || s.activeFestival) {
      this._autoFinishFestival();
      s.pendingFestival = null;
      s.activeFestival = null;
    }
    if (s.pendingDream) {
      const id = s.pendingDream.id;
      s.seenDreams = Array.isArray(s.seenDreams) ? s.seenDreams : [];
      if (id && !s.seenDreams.includes(id)) s.seenDreams.push(id);
      s.dreamLog = Array.isArray(s.dreamLog) ? s.dreamLog : [];
      s.dreamLog.push({ week: s.pendingDream.week || s.week, id, choice: 'skip' });
      s.pendingDream = null;
    }
    if (s.pendingKneading) {
      const id = s.pendingKneading.id || null;
      s.kneadingSeen = Array.isArray(s.kneadingSeen) ? s.kneadingSeen : [];
      if (id && !s.kneadingSeen.includes(id)) s.kneadingSeen.push(id);
      s.pendingKneading = null;
    }
    if (s.pendingLegendary) {
      const encId = s.pendingLegendary.encounter?.id || null;
      s.legendaryLog = Array.isArray(s.legendaryLog) ? s.legendaryLog : [];
      s.legendaryLog.push({ id: encId, choice: 'leave', week: s.week });
      if (encId) recordCooldownTrigger(s, this._legendaryEntry(encId), s.week, 'encounter');
      s.pendingLegendary = null;
    }
    const skipped = buildSkippedPacing(p, []);
    s.weeklyPacing = { ...p, skippedThisWeek: true, queuedInterrupts: [] };
    recordSkip(s, s.week);
    this.save();
    return { ok: true, skipped: true, skippedThisWeek: true, skippedIds: skipped.skippedIds };
  }

  /* ---------------------------------------------------------------- v4.2.1 — 강제 중단 주 1회 중재 */
  /** 이번 주 강제 중단(닫아야 진행되는 서사·축제·품평회·조우·꿈·꾹꾹이) 슬롯 상태 */
  weeklyForcedSlot() {
    const p = ensureWeeklyPacingState(this.state, this.state.week);
    const ids = Array.isArray(p.forcedChainIds) ? p.forcedChainIds : [];
    return { used: (Number(p.forcedChainCount) || 0) >= 1, count: Number(p.forcedChainCount) || 0, ids: ids.slice(), owner: ids[0] || null };
  }

  /** 이번 주 슬롯이 비어 있으면 key 를 주인으로 등록하고 true, 이미 다른 주인이 차지했으면 false */
  claimWeeklyForcedSlot(key) {
    const p = ensureWeeklyPacingState(this.state, this.state.week);
    if ((Number(p.forcedChainCount) || 0) >= 1) {
      return !!(Array.isArray(p.forcedChainIds) && p.forcedChainIds.includes(key));
    }
    if (!key) return false;
    recordForcedChain(this.state, key, this.state.week);
    return true;
  }

  /** 강제 화면을 '접힌 선택 보기'(수첩·정산 접힘 목록)로 보관 */
  archiveDeferredChronicle(entry = {}) {
    const s = this.state;
    const ns = ensureV35NarrativeState(s);
    const week = Number(entry.week ?? s.week) || s.week;
    const id = String(entry.id || `deferred_${week}_${ns.narrativeArchive.length + 1}`);
    if (!ns.narrativeArchive.some((n) => n && n.id === id && n.week === week)) {
      // v4.6 — 상한 120편 · 접힌 이야기(slot_choice:) 우선 보존 (52주 완주 후에도 밀리지 않음)
      pushNarrativeArchiveV46(ns, {
        id,
        week,
        title: fillWeekTokens(replaceDevKeywords(entry.title || '동네 이야기'), week),
        body: fillWeekTokens(replaceDevKeywords(entry.body || ''), week),
        isMilestone: false,
        deferred: true,
      });
    }
    return { id, week };
  }

  /**
   * v4.2.1 — 이번 주 강제 중단 후보 우선순위(높을수록 먼저):
   *  아기 마일스톤(개안·성장 전환) > 컷신 > 계절 축제 > 계절 품평회 > 연속 서사 > 전설 조우 > 꿈 > 꾹꾹이
   *  · 이번 주 슬롯 주인이 있으면 그 후보 1개만 남기고, 나머지는 접힌 선택 보기로 미룬다.
   *  · 슬롯이 비어 있으면 가장 중요한 1개가 슬롯을 차지하고 나머지는 미룬다.
   * 반환: 남긴 후보의 key (없으면 null)
   */
  arbitrateWeeklyForced() {
    const s = this.state;
    const week = s.week || 1;
    const flags = s.storyFlags || {};
    const candidates = [];
    if (week >= 2 && !flags.openedEyesCutsceneShown) candidates.push({ key: 'milestone:first_eyes', priority: 100, kind: 'eyes', defer: 'keep' });
    if (week >= 5 && s.babyGraduated && !flags.week5GraduatedShown) candidates.push({ key: 'milestone:week5_graduation', priority: 100, kind: 'graduation', defer: 'keep' });
    if (s.pendingCutscene) candidates.push({ key: `cutscene:${s.pendingCutscene}`, priority: 90, kind: 'cutscene', defer: 'cutscene' });
    if (s.pendingFestival || s.activeFestival) {
      const fid = s.pendingFestival || (s.activeFestival && s.activeFestival.id) || s.activeFestival;
      candidates.push({ key: `festival:${fid}`, priority: 80, kind: 'festival', defer: 'festival' });
    }
    if (s.pendingContest) candidates.push({ key: `contest:${s.pendingContest.id}`, priority: 75, kind: 'contest', defer: 'contest' });
    if (s.pendingChain) candidates.push({ key: `chain:${s.pendingChain.chainId}:${s.pendingChain.stepId}`, priority: 70, kind: 'chain', defer: 'chain' });
    if (s.pendingLegendary) candidates.push({ key: `encounter:${(s.pendingLegendary.encounter && s.pendingLegendary.encounter.id) || 'unknown'}`, priority: 60, kind: 'legendary', defer: 'legendary' });
    if (s.pendingDream) candidates.push({ key: `dream:${s.pendingDream.id}`, priority: 50, kind: 'dream', defer: 'dream' });
    if (s.pendingKneading) candidates.push({ key: `kneading:${s.pendingKneading.id}`, priority: 40, kind: 'kneading', defer: 'kneading' });
    // 주중 조건 도달 컷신(주 시작 예약 없이 조건만 맞은 경우) — 슬롯이 빈 경우에만 가장 낮은 우선순위로
    if (!s.pendingCutscene) {
      let midCut = null;
      try {
        midCut = cutsceneFor(s, this.meta);
      } catch (e) {
        midCut = null;
      }
      if (midCut) candidates.push({ key: `cutscene:${midCut}`, priority: 30, kind: 'cutscene', defer: 'cutscene' });
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.priority - a.priority);
    const slot = this.weeklyForcedSlot();
    let keptKey = null;
    if (slot.used) {
      const owned = candidates.find((c) => c.key === slot.owner);
      keptKey = owned ? owned.key : null;
    } else {
      keptKey = candidates[0].key;
      recordForcedChain(s, keptKey, week);
    }
    for (const c of candidates) {
      if (c.key === keptKey) continue;
      this._deferForcedCandidate(c);
    }
    this.save();
    return keptKey;
  }

  /** 슬롯을 차지하지 못한 강제 중단 후보를 접힌 선택 보기로 미룬다 */
  _deferForcedCandidate(c = {}) {
    const s = this.state;
    const week = s.week || 1;
    try {
      if (c.kind === 'festival') {
        const id = s.pendingFestival || (s.activeFestival && s.activeFestival.id);
        if (id) s.deferredFestival = id; // 다음 주에 다시 (beginWeek 가 집어 간다)
        s.pendingFestival = null;
        s.activeFestival = null;
      } else if (c.kind === 'contest') {
        const pc = s.pendingContest;
        const r = pc && pc.result ? pc.result : null;
        this.archiveDeferredChronicle({
          id: c.key,
          week,
          title: r ? `${r.emoji || '🏆'} ${r.title} — ${r.rank}` : '계절 품평회',
          body: r ? `${r.score}점 · 엽전 +${r.rewardCoins} (정산 반영) · 이번 주 강제 화면 한도(주 1회)라 접힌 선택 보기로 미뤘어요.` : '',
        });
        s.pendingContest = null;
      } else if (c.kind === 'chain') {
        const pc = s.pendingChain;
        const chain = pc ? this.chainOf(pc.chainId) : null;
        const step = chain && pc ? chain.steps.find((x) => x.id === pc.stepId) : null;
        this.archiveDeferredChronicle({
          id: c.key,
          week,
          title: chain ? chain.chainTitle : '연속 서사',
          body: step ? `${step.title} — 이번 주 강제 화면 한도(주 1회)라 접힌 선택 보기로 미뤘어요. 다음 빈 주에 이어서 열려요.` : '',
        });
        s.pendingChain = null;
        s.chainQueue = [];
      } else if (c.kind === 'legendary') {
        const enc = s.pendingLegendary && s.pendingLegendary.encounter;
        this.archiveDeferredChronicle({
          id: c.key,
          week,
          title: enc ? `전설의 조우 — ${enc.name || enc.title || enc.id}` : '전설의 조우',
          body: enc && enc.intro ? String(enc.intro).slice(0, 180) : '이번 주 강제 화면 한도(주 1회)라 접힌 선택 보기로 미뤘어요.',
        });
        this.dismissLegendary();
      } else if (c.kind === 'dream') {
        const p = s.pendingDream;
        const ns = ensureV35NarrativeState(s);
        if (p && p.id && !ns.unreadDreamIds.includes(p.id)) ns.unreadDreamIds.push(p.id);
        s.dreamLog = Array.isArray(s.dreamLog) ? s.dreamLog : [];
        if (p) s.dreamLog.push({ week: p.week || week, id: p.id, choice: 'journal' });
        if (s.dreamLog.length > 60) s.dreamLog = s.dreamLog.slice(-60);
        s.pendingDream = null;
      } else if (c.kind === 'kneading') {
        const p = s.pendingKneading;
        if (p && p.id) {
          s.kneadingSeen = Array.isArray(s.kneadingSeen) ? s.kneadingSeen : [];
          if (!s.kneadingSeen.includes(p.id)) s.kneadingSeen.push(p.id);
        }
        this.archiveDeferredChronicle({ id: c.key, week, title: '꾹꾹이 · 눈키스 순간', body: '이번 주 강제 화면 한도(주 1회)라 접힌 선택 보기로 미뤘어요.' });
        s.pendingKneading = null;
      } else if (c.kind === 'cutscene') {
        if (s.pendingCutscene) s.pendingCutscene = null;
      }
      // eyes / graduation: 플래그를 지우지 않고 다음 기회에 다시 시도한다
    } catch (e) {
      /* 무시 */
    }
  }

  /* ---------------------------------------------------------------- 주차 시작 */
  beginWeek() {
    const s = this.state;
    // v3.2 — 1~4주차는 무수치 심쿵 아기 시절: 특보·축제·연속 서사·전설 조우를 열지 않는다 (5주차부터 본격 프메 루프)
    const babyWeek = isBabyPrologueWeek(s.week);
    s.phaseIndex = 0;
    s.ap = s.maxAp;
    s.homeCareBonusLeft = 3;
    s.visitedThisWeek = [];
    s.rewardedAd = { extraAp: false, staminaRecover: false, coin: 0 };
    s.weekGroomed = false;
    s.weather = this._rollSeasonWeather(this.getSeason());
    // 8차 — 이번 주 특수 기상(6종) 추첨: 계절별로 어울리는 특보가 확률적으로 뜨고, UI 상단 배너로 보인다
    const sw = babyWeek ? null : this._rollSpecialWeather();
    s.specialWeather = sw ? sw.id : null;
    if (sw) {
      s.weatherLog = Array.isArray(s.weatherLog) ? s.weatherLog : [];
      s.weatherLog.push({ week: s.week, id: sw.id });
      if (s.weatherLog.length > 60) s.weatherLog = s.weatherLog.slice(-60);
    }
    // 방문한 계절 기록 (주크박스 해금 조건)
    s.visitedSeasons = Array.isArray(s.visitedSeasons) ? s.visitedSeasons : [];
    if (!s.visitedSeasons.includes(this.seasonId)) s.visitedSeasons.push(this.seasonId);
    s.weekMinStamina = s.stats.stamina;
    s.weekCoinStart = s.coins;
    s.weekSpent = 0;
    s.weekOutingStart = s.outingCount || 0;
    s.weekCareCount = 0;
    s.weekMinigameCount = 0;
    s.weekFoodSaved = 0;
    // v4.0 — 보유 대형 아지트 목표 주간 효과(한옥 쉼터: 매주 시작 기분 +5 · 명예 대장 현판: 매주 구역 평판 +2)
    {
      const ownedGoals = Array.isArray(s.ownedShopGoals) ? s.ownedShopGoals : [];
      let weeklyRepBonus = 0;
      let weeklyMoodBonus = 0;
      for (const id of ownedGoals) {
        const gdef = LONG_TERM_SHOP_GOALS_V40.find((x) => x.id === id);
        if (!gdef) continue;
        weeklyRepBonus += Number(gdef.weeklyRepBonus) || 0;
        weeklyMoodBonus += Number(gdef.weeklyMoodBonus) || 0;
      }
      // v4.11 — 아지트 잠자리(bed) 업그레이드 Lv.2~3 최고 보유 단계의 주간 시작 기분 보너스
      weeklyMoodBonus += Number(getAzitUpgradeEffectsV43(s).weeklyMood) || 0;
      if (weeklyMoodBonus) s.mood = clamp(Number(s.mood || 0) + weeklyMoodBonus, 0, 100);
      if (weeklyRepBonus) {
        ensureDistrictState(s);
        for (const d of ['market', 'cafe', 'garden', 'alley']) s.districtRep[d] = (Number(s.districtRep[d]) || 0) + weeklyRepBonus;
      }
    }
    // v4.0 — 졸업 고양이(선배) 아지트 방문: 이번 주 방문 1명 추첨(없으면 null) — 아지트 배너에서 응원 간식 수령
    try {
      const grads = loadGraduatedCats();
      s.seniorVisit = grads.length && !s.ending ? rollSeniorCatVisit(s) : null;
    } catch (e) {
      s.seniorVisit = null;
    }
    s.quests = generateWeeklyQuests(s.week, this.seasonId, s.storyFlags, s.breed);
    // v3.0 — 새 주가 시작되면 3칸 스케줄을 다시 편성할 수 있게 초기화(편성 내용은 유지)
    ensurePmScheduleSlots(s);
    s.scheduleExecuted = false;
    s.scheduleLog = [];
    s.weekScheduleCount = 0;
    // v4.1.1 — 새 주를 시작할 때 아지트에서 푹 쉰 것으로 보고 강행군 카운트를 초기화한다
    //          (휴식 칸이 없는 '균형형' 편성도 매주 위기(crisis) 말썽으로 파산하지 않게)
    s.consecutiveWorkCount = 0;
    s.fsmState = LOOP_STATES.HOME_CARE;
    s.activeEvent = null;
    // v2.4 P0-2·P0-4 — 주마다 돌봄 3회·핵심 터치 예산·강제 연쇄 카운터를 새로 센다
    resetWeeklyCare(s, s.week);
    ensureWeeklyPacingState(s, s.week);

    // v3.5 — 17주차/35주차 성장 단계 목표 해금 · 20/28/38/48주차 라이벌 평가전 예고 · 3주 간격 특별 주간 의뢰 배정
    const lateGame = onEnterWeekLateGame(s, s.week);

    const fresh = evaluateAlbum(s);
    // v3.2 — 1주차 첫 만남 컷신만 남기고, 2~4주 아기 시절에는 강제 컷신을 열지 않는다
    const cutscene = babyWeek && s.week !== 1 ? null : cutsceneFor(s, this.meta);
    s.pendingCutscene = cutscene || null;
    s.pendingChain = null;
    s.chainQueue = [];
    s.pendingFestival = null;
    s.activeFestival = null;
    if (cutscene) recordForcedChain(s, `cutscene:${cutscene}`);
    // v4.1.1 — 강제 서사 주당 최대 1회: 2주차 첫 개안(아기) · 5주차 성장 전환 리포트도 그 주의 1회에 포함
    if (babyWeek && s.week === 2 && !(s.storyFlags && s.storyFlags.openedEyesCutsceneShown)) {
      recordForcedChain(s, 'milestone:first_eyes', s.week);
    }
    if (!babyWeek && s.week === 5 && s.babyGraduated && !cutscene) {
      recordForcedChain(s, 'milestone:week5_graduation', s.week);
    }

    let chain = null;
    let legendary = null;
    if (!babyWeek) {
      // 4계절 특별 축제 (11·23·35·47주) — 같은 주 강제 연쇄 1개 제한: 컷신이 있는 주면 다음 주로 미룬다
      const festival =
        (s.deferredFestival && SEASON_FESTIVALS.find((f) => f.id === s.deferredFestival)) || getFestivalByWeek(s.week);
      const festivalDue = festival && !(s.festivalsDone || []).includes(festival.id);
      if (festivalDue) {
        if (!cutscene && canTriggerForcedChain(s, s.week).allowed) {
          s.pendingFestival = festival.id;
          s.deferredFestival = null;
          recordForcedChain(s, `festival:${festival.id}`);
          recordCooldownTrigger(s, { id: festival.id, category: 'festival' }, s.week, 'festival');
        } else if (festival.week <= s.week) {
          s.deferredFestival = festival.id; // 이번 주는 다른 강제 연쇄가 있어 다음 주로 연기
        }
      } else if (s.deferredFestival) {
        s.deferredFestival = null;
      }

      // 연속 서사 — 한 주에는 최대 1단계만 연다 (강제 스토리 연쇄 주당 1개)
      // v3.1 — 최소 3주 간격 가드(minGapWeeks: 3, 12주 창 최대 4회)로 12주 중 3~4회 이하만 강제 서사가 뜬다
      const chainList = dueChainSteps(s);
      const storyGate = canTriggerForcedStory(s, s.week);
      if (chainList.length && !cutscene && !s.pendingFestival && canTriggerForcedChain(s, s.week).allowed && storyGate.allowed) {
        const first = this._pickV31ChainStep(chainList);
        // v3.3 — 강제 서사 주 1회·닫기 재노출 0 가드 + v3.5 — 일반 돌발 서사 주 1회 이하(핵심 마일스톤 예외)
        const v35Narrative = { id: first.chain.chainId, title: first.chain.chainTitle, body: first.step.title, isMilestone: false };
        if (
          canOpenForcedNarrative(s, { week: s.week, chainId: first.chain.chainId, step: first.step.id }) &&
          canOpenNarrativeV35(s, v35Narrative, { week: s.week, step: first.step.id })
        ) {
          const entry = { chainId: first.chain.chainId, stepId: first.step.id };
          s.chainQueue = [entry];
          s.pendingChain = entry;
          chain = first;
          markForcedNarrativeTriggered(s, { week: s.week, chainId: first.chain.chainId, step: first.step.id });
          recordNarrativeShownV35(s, v35Narrative, { week: s.week, step: first.step.id });
          recordForcedChain(s, `chain:${first.chain.chainId}:${first.step.id}`);
          recordForcedStoryWeek(s, s.week, first.step.id);
        }
      }
      // 9차 — 새 주를 여는 밤에 11% 확률로 전설의 고양이가 골목에 나타난다 (v2.4: 통합 쿨다운 8주·최대 2회·주 1연쇄)
      legendary = this._rollLegendary('week');
    }
    return { cutscene: cutscene || null, chain: chain ? chain.step : null, festival: s.pendingFestival, newAlbum: fresh, legendary, lateGame };
  }

  /** 8차 — 이번 주 특수 기상 추첨 (챌린지 강제 기상 우선) */
  _rollSpecialWeather() {
    const s = this.state;
    const ch = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    const forced = ch?.startModifiers?.forcedWeatherId;
    if (forced) return SPECIAL_WEATHERS.find((w) => w.id === forced) || null;
    const pool = SPECIAL_WEATHERS.filter((w) => w.season === this.seasonId);
    if (!pool.length) return null;
    if (Math.random() > SPECIAL_WEATHER_CHANCE) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /** v3.1 — 강제 서사 주에 고를 연속 서사 단계: 이미 시작한(이어 가는) 연속 서사를 먼저 잇는다 */
  _pickV31ChainStep(chainList = []) {
    const s = this.state;
    const done = Array.isArray(s.doneSteps) ? s.doneSteps : [];
    const inProgress = (c) => c.chain.steps.some((st) => done.includes(st.id)) || Number(c.step.step) > 1;
    return chainList
      .slice()
      .sort((a, b) => {
        const pa = inProgress(a) ? 0 : 1;
        const pb = inProgress(b) ? 0 : 1;
        if (pa !== pb) return pa - pb;
        // 이어 가는 연속 서사는 더 깊이 진행된 단계(높은 장)를 먼저 마무리한다
        if (pa === 0) {
          const stepDiff = Number(b.step.step) - Number(a.step.step);
          if (stepDiff) return stepDiff;
        }
        return Number(a.step.step) - Number(b.step.step) || (a.step.triggerWeekRange?.[0] ?? 1) - (b.step.triggerWeekRange?.[0] ?? 1);
      })[0];
  }

  /** 새 게임 */
  static startNew({ catName, breed, useNgPlus = true, challengeMode = null } = {}) {
    clearState();
    // v3.1 — 새 회차를 시작하면 지난 회차의 '직전 주 기억'(localStorage)을 비운다
    try {
      clearLastWeekScheduleMemory();
    } catch (e) {
      /* 무시 */
    }
    const engine = new Engine(newState({ catName, breed }));
    engine.meta = loadMeta();
    let ng = { applied: [], locked: [] };
    if (useNgPlus) ng = applyNgPlusToState(engine.state, engine.meta);
    engine.ngPlusApplied = ng.applied;
    if (!engine._sim) recordRunStarted(engine.meta);
    // v4.0 — 졸업 고양이(graduatedCats) 전승 보너스: 새 회차 1회 적용(초기 엽전 +15/마리 최대 +120, 기본 스탯 +2/마리 최대 +10)
    let legacy = { applied: false, bonus: computeMetaLegacyBonus() };
    if (!engine._sim) {
      try {
        legacy = applyMetaLegacyBonusToNewRun(engine.state);
      } catch (e) {
        /* 저장소 제한 무시 */
      }
    }
    engine.metaLegacyApplied = !!legacy.applied;
    engine.metaLegacyBonus = legacy.bonus;
    engine.state.v40LegacyBonus = legacy.applied ? { coins: legacy.bonus.startCoinsBonus, stats: legacy.bonus.statBonus, count: legacy.bonus.graduateCount } : null;
    // v2.3 — 새 고양이를 시작해도 보존된 앨범·엔딩 기록을 이어 붙인다
    applyArchiveToState(engine.state, engine.meta);
    // 회차 수 (2회차 이상 히든 컷신 CS_10_HIDDEN_LETTER 조건)
    engine.state.playthroughCount = Math.max(engine.meta.totalClears || 0, engine.meta.runsStarted || 0);
    if (challengeMode) engine.applyChallengeMode(challengeMode);
    engine.beginWeek();
    // 1주차 첫 만남 컷신은 시작 화면에서 바로 재생
    engine.save();
    return engine;
  }

  static resume() {
    const saved = loadState();
    if (!saved) return null;
    return new Engine(saved);
  }

  save() {
    const s = this.state;
    // v3.6 — 저장 직전 이름 무결성 복구(잠근 이름과 다르면 되돌림)
    restoreCatNameIfCorrupted(s);
    // v2.6 P1 — 저장 직전에도 고정 품종을 강제 복원한다 (소품 구매·이벤트 보상이 품종을 덮어쓰지 못함)
    s.lockedBreed = getLockedBreed(s);
    // v2.3 — 체력은 저장 시점에도 0~100 으로 고정
    clampStaminaState(s);
    // v3.3 — 생활 수치 미러(lifeStats)를 실제 needs/stats 값으로 저장 직전 동기화
    ensureV33LifeStats(s);
    // 이번 주 최저 체력 갱신 (확장 의뢰: 체력 유지)
    s.weekMinStamina = Math.min(s.weekMinStamina ?? s.stats.stamina, s.stats.stamina);
    this._refreshSpecialQuests();
    this._checkAchievements();
    saveState({
      ...s,
      albumUnlocked: Array.isArray(s.albumUnlocked) ? s.albumUnlocked : Array.from(s.albumUnlocked || []),
    });
    // v2.3 — 새 고양이로 시작해도 앨범·도감·엔딩이 남도록 누적 아카이브에 합친다
    try {
      if (!this._sim && this.meta) this.meta = syncCollection(this.meta, s);
    } catch (e) {}
  }

  /** 조건형(특수) 확장 의뢰 진행도를 지금 상태에서 다시 계산한다 */
  _refreshSpecialQuests() {
    const s = this.state;
    if (!Array.isArray(s.quests)) return;
    for (const q of s.quests) {
      if (!q.special) continue;
      let val = null;
      if (q.special === 'visit_unique_locations') val = new Set(s.visitedThisWeek || []).size;
      else if (q.special === 'explore_count') val = (s.outingCount || 0) - (s.weekOutingStart || 0);
      else if (q.special === 'care_count') val = s.weekCareCount || 0;
      else if (q.special === 'minigame_count') val = s.weekMinigameCount || 0;
      else if (q.special === 'keep_stamina') val = Math.round(s.stats.stamina);
      else if (q.special === 'min_stamina_maintained') val = Math.round(s.weekMinStamina ?? s.stats.stamina);
      else if (q.special === 'earn_coin') {
        val = (s.weekSpent || 0) === 0 ? Math.max(0, s.coins - (s.weekCoinStart || 0)) : 0;
      }
      if (val === null) continue;
      q.progress = Math.min(q.need, Math.max(0, val));
      q.done = q.progress >= q.need;
    }
  }

  /** 업적 달성 검사 — 새로 달성한 것은 _newAchievements 에 쌓아 UI 가 토스트로 알린다 */
  _checkAchievements() {
    if (this._sim || !this.meta) return;
    const fresh = checkAchievements(this.state, this.meta);
    if (fresh.length) this._newAchievements.push(...fresh);
  }

  /** 화면이 가져가는 새 업적 알림 */
  takeNewAchievements() {
    const out = this._newAchievements || [];
    this._newAchievements = [];
    return out;
  }

  /* ---------------------------------------------------------------- v3.2 심쿵 아기 시절 (1~4주차) */
  /** 1~4주차 무수치 심쿵 아기 시절인가 */
  isBabyPrologue() {
    return isBabyPrologueWeek(this.state.week || 1);
  }

  /** 1~4주차 / 5주차~ 메인 UI 노출 정책 */
  babyVisibleUi() {
    return getBabyVisibleUiConfig(this.state.week || 1);
  }

  /** 아기 시절 상태 요약 (QA·UI용) */
  babyInfo() {
    const s = this.state;
    ensureBabyPrologueState(s);
    const total = s.babyCareCounts.feed + s.babyCareCounts.touch + s.babyCareCounts.sleep;
    return {
      babyMode: isBabyPrologueWeek(s.week),
      week: s.week,
      actionsThisWeek: s.babyActionsThisWeek,
      actionsPerWeek: BABY_ACTIONS_PER_WEEK,
      actionsRemaining: Math.max(0, BABY_ACTIONS_PER_WEEK - s.babyActionsThisWeek),
      careCounts: { ...s.babyCareCounts },
      careTotal: total,
      eyesClosed: !!s.eyesClosed,
      firstEyeOpenDone: !!s.firstEyeOpenDone,
      graduated: !!s.babyGraduated,
      temperament: s.temperament || null,
      temperamentLabel: s.temperamentLabel || null,
      graduation: s.babyGraduation || null,
      milestones: Array.isArray(s.milestones) ? s.milestones.slice() : [],
    };
  }

  /** v3.3 — 일반 돌발 사건·조우의 스탯 보상을 적용한다(양수 최대 +15, wild↔obedience 동시 상승 차단) */
  _applyEventStatDelta(rawDelta = {}, opts = {}) {
    const merged = {};
    for (const [k, v] of Object.entries(rawDelta || {})) {
      if (!STAT_KEYS.includes(k)) continue;
      const n = Number(v) || 0;
      if (!n) continue;
      merged[k] = n > 0 ? Math.max(1, Math.round(n * STAT_GAIN_SCALE)) : Math.min(-1, Math.round(n * STAT_GAIN_SCALE));
    }
    if (!Object.keys(merged).length) return {};
    // v3.3 모듈 normalizeEventStatDelta: 양수 +15 상한 · wild↔obedience 동시 양수 가드
    const capped = normalizeEventStatDelta(merged, opts);
    return this._applyV31StatDelta(capped);
  }

  /**
   * 1~4주차 아기 돌봄 1회 — feed(어미젖 꾹꾹이) | touch(양손 꾹꾹이 쓰다듬기) | sleep(어미 그루밍 재우기) | sibling_play(형제들이랑 놀기 · 2주차~)
   *  · v3.2.1: opts.grade(대성공/성공/아쉬움)·opts.careWeight 로 babyCareCounts 가중치(1.5/1.0/0.7) 반영
   *    - sibling_play 는 touch 70% + sleep 30% 로 분산 누적된다 (applyBabyMinigameOutcome)
   *  · 주간 3회를 채우면 다음 주로 전환(1→2주 첫 개안 마일스톤 · 4→5주 프메 육성/첫 스탯·기질 결정)
   *  · 아기 시절에는 숫자·스탯을 올리지 않고, 5주차 전환 시 돌봄 성향 비율로 첫 스탯을 부여한다
   */
  babyCare(actionId, opts = {}) {
    const s = this.state;
    ensureBabyPrologueState(s);
    if (!isBabyPrologueWeek(s.week)) return { ok: false, reason: 'not_baby_prologue' };
    const isSibling = actionId === 'sibling_play' || actionId === 'sibling' || actionId === 'play_siblings';
    const careType = isSibling ? 'sibling_play' : actionId;
    if (!['feed', 'touch', 'sleep', 'sibling_play'].includes(careType)) return { ok: false, reason: 'invalid_baby_action' };
    if (isSibling && Number(s.week) < 2) return { ok: false, reason: 'sibling_locked' };
    // v3.3 P0-2 — 1~4주 같은 돌봄 주당 최대 2회 제한 (세 번째 같은 돌봄은 잠금·안내)
    const babyLimit = canPerformV33BabyCareAction(s, careType);
    if (!babyLimit.allowed) {
      return {
        ok: false,
        reason: 'BABY_SAME_CARE_LIMIT',
        locked: true,
        message: babyLimit.reason,
        remainingTotal: babyLimit.remainingTotal,
        remainingSame: babyLimit.remainingSame,
        baby: this.babyInfo(),
      };
    }

    const minigameId = opts.minigameId || (careType === 'feed' ? 'baby_feed' : careType === 'touch' ? 'baby_touch' : careType === 'sleep' ? 'baby_sleep' : 'sibling_play');
    const grade = opts.grade && ['great', 'good', 'miss'].includes(opts.grade) ? opts.grade : 'good';

    // 무수치 돌봄이지만 생활 게이지는 조용히 돌봐 준다 (1~4주 아기가 지치지 않게)
    //  · 주간 전환(5주차 졸업)보다 먼저 적용해야 졸업 첫 스탯·기분이 돌봄의 최종값으로 정해진다
    if (careType === 'feed') {
      s.needs.full = clamp(s.needs.full + 18);
      s.needs.health = clamp(s.needs.health + 2);
    } else if (careType === 'touch') {
      s.mood = clamp(s.mood + 7);
      s.needs.clean = clamp(s.needs.clean + 2);
    } else if (careType === 'sleep') {
      s.needs.health = clamp(s.needs.health + 8);
      s.mood = clamp(s.mood + 4);
    } else if (careType === 'sibling_play') {
      s.mood = clamp(s.mood + 5);
      s.needs.health = clamp(s.needs.health + 2);
    }

    // v3.2.1 — 원문 모듈 applyBabyMinigameOutcome 으로 성적 가중치 누적 (sibling_play 는 touch 70% + sleep 30%)
    const outcome = applyBabyMinigameOutcome(s, minigameId, { grade, careWeight: opts.careWeight });
    const result = performBabyPrologueCare(s, careType, {
      careWeight: outcome ? outcome.weight : undefined,
      grade,
      countsApplied: true,
    });
    if (!result.ok) return { ...result, baby: this.babyInfo() };

    result.grade = grade;
    result.careWeight = outcome ? outcome.weight : 1;
    result.appliedWeights = outcome ? outcome.appliedWeights : null;
    result.minigameId = minigameId;

    const line = babyCareQuote(actionId);
    result.quote = line ? line.quote : result.reactionText;
    result.label = line ? line.label : actionId;
    result.voiceKey = line ? line.voiceKey : 'kitten_mew';
    s.weekCareCount = (s.weekCareCount || 0) + 1;
    s.fsmState = LOOP_STATES.HOME_CARE;

    if (result.weekAdvanced) {
      const finishedWeek = s.week - 1;
      s.history = Array.isArray(s.history) ? s.history : [];
      s.history.push({
        week: finishedWeek,
        season: seasonName(finishedWeek),
        stats: { ...s.stats },
        mood: s.mood,
        needs: { ...s.needs },
        coins: s.coins,
        babyCare: { ...s.babyCareCounts },
      });
      const freshAlbum = evaluateAlbum(s);
      const started = this.beginWeek();
      result.newAlbum = (freshAlbum || []).concat((started && started.newAlbum) || []);
      result.started = started;
    }
    this.save();
    result.baby = this.babyInfo();
    return result;
  }

  /* ---------------------------------------------------------------- 아지트 돌봄 */
  /**
   * v2.4 P0-2 — 기능성 돌봄 5종(밥·간식·장난감·빗질·낮잠)은 합산 주당 3회.
   * 쓰다듬기(pet)는 무제한 반응이지만 수치 효과는 주당 처음 3회까지만, 청결 감소 페널티는 없다.
   */
  care(action) {
    const s = this.state;
    s.fsmState = LOOP_STATES.HOME_CARE;
    const wc = ensureWeeklyCare(s);
    const verdict = evaluateCareAction(action, wc);
    if (!verdict.allowed) {
      if (verdict.reason === 'WEEKLY_CARE_LIMIT') {
        return { ok: false, reason: 'WEEKLY_CARE_LIMIT', message: verdict.message || CARE_LIMIT_EXHAUSTED_MESSAGE };
      }
      return { ok: false, reason: verdict.reason || 'UNKNOWN_ACTION' };
    }
    // 재고 확인은 횟수 차감 전에 한다
    if (action === 'feed' && (s.inventory.dryFood || 0) <= 0) return { ok: false, reason: 'NO_FOOD' };
    if (action === 'churu' && (s.inventory.churu || 0) <= 0) return { ok: false, reason: 'NO_CHURU' };
    if (action === 'nap' && s.ap <= 0) return { ok: false, reason: 'NO_AP' };

    const before = { ...s.stats };
    let result = { ok: true };
    let reactionOnly = false;

    if (verdict.reactionOnly) {
      // 쓰다듬기 4회차부터 — 반응·애니메이션만, 수치 효과 없음
      reactionOnly = true;
      result = { ok: true, reactionOnly: true, message: verdict.message };
    } else if (action === 'groom') {
      s.needs.clean = clamp(s.needs.clean + 14);
      s.mood = clamp(s.mood + 4);
      s.weekGroomed = true;
      s.daysWithoutGroom = 0;
      if (s.homeCareBonusLeft > 0) {
        this._applyStatDelta({ obedience: 2, bond: 2 });
        s.homeCareBonusLeft -= 1;
      }
    } else if (action === 'pet') {
      result = super.performHomeCare('pet');
      // v2.4 — 쓰다듬기로 청결이 떨어지는 페널티 제거
    } else if (action === 'play_toy') {
      result = super.performHomeCare('play_toy');
      s.needs.full = clamp(s.needs.full - 2);
    } else if (action === 'feed') {
      result = super.performHomeCare('feed', 'dryFood');
      s.needs.full = clamp(s.needs.full + 22);
      s.needs.health = clamp(s.needs.health + 3);
    } else if (action === 'churu') {
      result = super.performHomeCare('feed', 'churu');
      s.needs.full = clamp(s.needs.full + 14);
      s.mood = clamp(s.mood + 10);
    } else if (action === 'nap') {
      result = super.performHomeCare('nap');
      s.needs.health = clamp(s.needs.health + 6);
    } else {
      return { ok: false, reason: 'UNKNOWN_ACTION' };
    }

    // v4.4 — 피로 경고 해제 문구/동작 일치: 낮잠(nap)·간식(churu) 돌봄으로 쉬면 연속 강행군 streak 를 즉시 끊는다
    let fatigueCleared = false;
    if (!reactionOnly && (action === 'nap' || action === 'churu') && (Number(s.consecutiveWorkCount) || 0) > 0) {
      s.consecutiveWorkCount = 0;
      fatigueCleared = true;
    }
    if (!reactionOnly) {
      if (verdict.countFunctional) wc.functionalCount += 1;
      if (verdict.countPetStat) wc.petStatCount += 1;
    }

    const quests = reactionOnly ? [] : bumpQuests(s.quests, `care.${action}`);
    if (!reactionOnly) {
      s.weekCareCount = (s.weekCareCount || 0) + 1;
      // v2.4 P0-4 — 핵심 돌봄 터치는 한 주 3회까지 예산에 센다(평범한 한 주 6~8터치)
      const pacing = ensureWeeklyPacingState(s, s.week);
      if (pacing.touches.care < 3) recordCoreTouch(s, 'care', s.week);
    }
    if (action === 'churu' && !reactionOnly) bumpQuests(s.quests, 'care.feed');
    if (this.phase === 'night' && !reactionOnly) bumpQuests(s.quests, 'night.care');
    // 8차 — 이번 주 특수 기상의 돌봄 보정(유대·호기심·온순·야생)
    const weatherBonus = reactionOnly ? {} : this._applySpecialWeatherCareBonus();
    // 8차 — 꾹꾹이 · 눈키스(쓰다듬기 순간에 조건을 챙기면 발동)
    const kneading = reactionOnly ? null : this.checkKneadingEvent(action);
    const gained = Object.keys(s.stats).filter((k) => s.stats[k] !== before[k]);
    // 7차 — 아지트 방석 휴식(낮잠)에서 가끔 고양이의 꿈이 열린다
    const dream = action === 'nap' && !reactionOnly ? this.rollDream('nap', DREAM_NAP_CHANCE) : null;
    const fresh = reactionOnly ? [] : evaluateAlbum(s);
    this.save();
    return {
      ...result,
      reactionOnly,
      weeklyCare: { functionalCount: wc.functionalCount, functionalLimit: WEEKLY_FUNCTIONAL_CARE_LIMIT, petStatCount: wc.petStatCount },
      gained,
      questsDone: quests,
      newAlbum: fresh,
      dream,
      weatherBonus,
      kneading,
      fatigueCleared,
      tension: evaluateConditionTension(s),
      condition: this.activeConditionDef,
      line: pickAzitLine({
        trait: this.trait,
        anchor: action === 'play_toy' ? 'toy' : 'touch',
        stage: this.stage.id === 'baby' ? 'kitten' : this.stage.id,
      }),
    };
  }

  /* ---------------------------------------------------------------- 동네 탐험 */
  nodes() {
    return TOWN_NODES.map((n) => ({ ...n, ...(NODE_META[n.id] || {}) })).filter((n) => this.state.week >= (n.unlockWeek || 1));
  }

  /** 지도에서 지역 탭 → AP 소모하고 이벤트 하나가 열린다 */
  explore(nodeId) {
    const s = this.state;
    if (s.ap <= 0) return { ok: false, reason: 'NO_AP' };
    const node = TOWN_NODES.find((n) => n.id === nodeId);
    if (!node || s.week < (node.unlockWeek || 1)) return { ok: false, reason: 'LOCKED' };

    s.ap -= 1;
    // v2.4 P0-4 — 동네 탐험 1회 = 핵심 터치 1 (평범한 한 주 AP 3회)
    recordCoreTouch(s, 'ap', s.week);
    // 8차 — 상태이상·특수 기상·동반 산책 보정을 체력 소모에 반영
    const condDef = this.activeConditionDef;
    const swDef = this.specialWeatherDef;
    let cost = Math.round((node.baseStaminaCost || 8) * 0.8);
    if (condDef?.actionPenalty?.staminaCostExtra) cost += condDef.actionPenalty.staminaCostExtra;
    if (swDef?.careModifier?.staminaCostDelta) cost += swDef.careModifier.staminaCostDelta;
    const compBonus = this.companionWalkBonus();
    if (compBonus?.effects?.staminaCostMultiplier) cost = Math.round(cost * compBonus.effects.staminaCostMultiplier);
    cost = Math.max(1, cost);
    s.stats.stamina = clamp(s.stats.stamina - cost);
    s.visitedThisWeek = Array.from(new Set([...(s.visitedThisWeek || []), nodeId]));
    s.outingCount = (s.outingCount || 0) + 1;
    // 7개 지역 방문 기록 (업적: 모든 골목의 친구 · 도감: 방문 조건)
    s.visitedLocations = Array.isArray(s.visitedLocations) ? s.visitedLocations : [];
    if (!s.visitedLocations.includes(nodeId)) {
      s.visitedLocations.push(nodeId);
      bumpQuests(s.quests, 'newplace.visit');
    }
    const meta = NODE_META[nodeId] || {};
    if (meta.place) {
      s.placeVisits[meta.place] = (s.placeVisits[meta.place] || 0) + 1;
      s.npcBond[meta.npc] = clamp((s.npcBond[meta.npc] || 0) + 1, 0, 20);
    }

    const ctx = {
      week: s.week,
      season: this.seasonId,
      timeOfDay: this.phase,
      weather: s.weather,
      bond: s.stats.bond,
      seen: s.seenEvents,
      recent: s.eventLastSeen || {},
      counts: s.eventCounts || {},
      breed: s.breed,
      // v2.6 P1 — 회차 내 이미 본 사건 id (같은 사건 재등장 금지)
      usedIds: ensureRunEventTracker(s),
    };
    const event = rollNodeEvent(nodeId, ctx);
    // v2.6 P1 — 화면에 바로 띄우기 전에 문구·오타 정규화(영문 스탯 키·건너뛰여요 등)
    s.activeEvent = { ...polishSceneTexts(event), nodeId, timeOfDay: this.phase };
    s.fsmState = LOOP_STATES.EXPLORE_EVENT;
    bumpQuests(s.quests, `explore.${nodeId}`);
    bumpQuests(s.quests, 'npc.talk');
    const npc = npcLine(nodeId, s.npcBond[meta.npc] || 0);
    // 7차 — 탐험 중 선물 줍기(지역당 1종) → 그 지역 단골에게 전달하면 답례 편지·보상
    const gift = this.tryFindGift(nodeId);
    // 7차 — 계절·날씨·시간대·지역 조합이 맞으면 '희귀 순간' 히든 스냅 해금 (v4.2.4: 액세서리 조건 제거)
    const rareMoments = this._unlockRareMomentsAt(nodeId);
    // 8차 — 특수 기상·동반 산책 보너스 엽전
    let weatherCoins = 0;
    const wMult = swDef?.exploreBonus?.coinMultiplier || 1;
    if (wMult > 1) {
      weatherCoins = Math.max(1, Math.round((wMult - 1) * 4 * COIN_INCOME_TABLE.exploreCoinScale)); // v2.5 — 특수 기상 보너스 엽전 하향
      s.coins += weatherCoins;
    }
    let companionCoins = 0;
    if (compBonus?.effects?.coinMultiplier) {
      companionCoins = Math.max(1, Math.round((compBonus.effects.coinMultiplier - 1) * 2 * COIN_INCOME_TABLE.exploreCoinScale)); // v2.5 — 동반 산책 보너스 엽전 하향
      s.coins += companionCoins;
    }
    // 8차 — 탐험 재료 줍기 (특수 기상은 희귀 아이템 확률 보정)
    const ingredient = this.tryFindIngredient(nodeId, (swDef?.exploreBonus?.rareItemChance || 0) * 0.5);
    // 8차 — 길냥이 친구 조우/친밀도
    const friend = this.tryMeetStrayFriend(nodeId);
    // 8차 — 탐험 뒤 상태이상 발병 판정
    const condition = this.rollCondition({ trigger: 'explore', nodeId });
    // 9차 — 탐험 중 전설의 고양이 돌발 조우 (11% · 4주 쿨다운 · 최대 2회)
    const legendary = this._rollLegendary('explore');
    this.save();
    return {
      ok: true,
      event: s.activeEvent,
      npc,
      ap: s.ap,
      gift,
      rareMoments,
      ingredient,
      friend,
      condition,
      weatherCoins,
      companionCoins,
      specialWeather: s.specialWeather,
      staminaCost: cost,
      legendary,
    };
  }

  /** 이벤트 선택지 확정 */
  resolveEvent(choiceIndex) {
    const s = this.state;
    const event = s.activeEvent;
    if (!event) return { ok: false, reason: 'NO_EVENT' };
    const choice = event.choices ? event.choices[choiceIndex] : null;
    const before = { ...s.stats };
    const applied = [];
    this._capNotes = [];

    if (choice) {
      // v3.3 P0-3 — 일반 돌발 사건/조우의 스탯 보상은 한 번에 합쳐 양수 +15 상한 · wild↔obedience 동시 상승 차단
      const rawStatDelta = {};
      if (choice.statDelta) {
        for (const [k, v] of Object.entries(choice.statDelta)) {
          if (STAT_KEYS.includes(k)) rawStatDelta[k] = (Number(rawStatDelta[k]) || 0) + (Number(v) || 0);
        }
      }
      if (choice.effects) {
        // 확장 이벤트는 effects 안에 5스탯 키(obedience 등)가 섞여 올 수 있다 → 나눠서 적용
        const needEffects = {};
        for (const [k, v] of Object.entries(choice.effects)) {
          if (STAT_KEYS.includes(k)) rawStatDelta[k] = (Number(rawStatDelta[k]) || 0) + (Number(v) || 0);
          else needEffects[k] = v;
        }
        if (Object.keys(needEffects).length) applied.push(this.applyEffects(needEffects));
      }
      if (typeof choice.wild === 'number' && choice.wild) {
        rawStatDelta.wild = (Number(rawStatDelta.wild) || 0) + Number(choice.wild);
      }
      if (Object.keys(rawStatDelta).length) {
        const appliedStats = this._applyEventStatDelta(rawStatDelta, { encounterId: event.id || null });
        if (Object.keys(appliedStats).length) applied.push(appliedStats);
      }
      if (choice.coins) {
        // v2.5 — 탐험 엽전 보상 하향 (표시되는 applied 칩도 같은 값)
        const evCoins = Math.max(1, Math.round(choice.coins * COIN_INCOME_TABLE.exploreCoinScale));
        s.coins += evCoins;
        applied.push({ coins: evCoins });
      }
      if (choice.setFlag) s.storyFlags[choice.setFlag] = true;
      if (Array.isArray(choice.addFlags)) for (const f of choice.addFlags) s.storyFlags[f] = true;
      if (choice.giveItem) s.inventory[choice.giveItem] = (s.inventory[choice.giveItem] || 0) + 1;
      if (choice.unlockAlbum && !s.albumUnlocked.includes(choice.unlockAlbum)) s.albumUnlocked.push(choice.unlockAlbum);
    } else if (event.reward) {
      if (event.reward.statDelta) {
        const rewardStats = this._applyEventStatDelta(event.reward.statDelta, { encounterId: event.id || null });
        if (Object.keys(rewardStats).length) applied.push(rewardStats);
      }
      if (event.reward.coins) {
        const evCoins = Math.max(1, Math.round(event.reward.coins * COIN_INCOME_TABLE.exploreCoinScale));
        s.coins += evCoins;
        applied.push({ coins: evCoins });
      }
      if (event.reward.giveItem) s.inventory[event.reward.giveItem] = (s.inventory[event.reward.giveItem] || 0) + 1;
      if (event.reward.unlockAlbum && !s.albumUnlocked.includes(event.reward.unlockAlbum)) {
        s.albumUnlocked.push(event.reward.unlockAlbum);
      }
    }

    if (!s.seenEvents.includes(event.id)) s.seenEvents.push(event.id);
    // v2.6 P1 — 회차 내 사용 사건으로 기록 (같은 사건은 이 회차에 다시 뜨지 않는다)
    markEventUsed(s, event.id);
    // v2.2 — 중복 쿨다운: 어떤 주에 이 사건을 봤는지 기록한다(최근 6주 안에 본 사건은 다시 뽑지 않음)
    s.eventLastSeen = s.eventLastSeen || {};
    s.eventLastSeen[event.id] = s.week || 1;
    // v2.3 — 이번 회차 사건별 등장 횟수 (반복 상한 판정용)
    s.eventCounts = s.eventCounts || {};
    s.eventCounts[event.id] = (s.eventCounts[event.id] || 0) + 1;
    // v2.4 P1-3 — 꿈·조우와 같은 통합 쿨다운 트래커에도 기록한다 (8주 쿨다운 · 회차 3회)
    recordCooldownTrigger(s, { id: event.id, category: 'event' }, s.week || 1, 'event');
    if (!this._sim) recordEventSeen(this.meta, event.id);
    s.activeEvent = null;
    s.phaseIndex = Math.min(2, s.phaseIndex + 1);
    s.needs.full = clamp(s.needs.full - 3);
    s.stats.stamina = clamp(s.stats.stamina - 2);

    const quests = bumpQuests(s.quests, 'explore.any');
    if (event.fallback || event.type === 'breed') {
      quests.push(...bumpQuests(s.quests, 'event.random'));
    }
    const fresh = evaluateAlbum(s);
    if (s.ap <= 0) s.fsmState = LOOP_STATES.WEEK_SETTLE;
    else s.fsmState = LOOP_STATES.HOME_CARE;
    this.save();
    return {
      ok: true,
      choice,
      reply: polishGameText((choice && choice.reply) || (event.type === 'hidden_item' ? `${event.title} — 작은 보물을 챙겨 아지트로 돌아왔다.` : '조용히 골목을 한 바퀴 돌았다.')),
      applied,
      gained: Object.keys(s.stats).filter((k) => s.stats[k] !== before[k]),
      capNotes: this._capNotes.slice(),
      questsDone: quests,
      newAlbum: fresh,
      ap: s.ap,
      phase: this.phaseName,
    };
  }

  /** v12 효과 키 → v2 게이지 (v2.3 — 실제 반영된 변화량만 돌려준다) */
  applyEffects(effects = {}) {
    const s = this.state;
    const out = {};
    const before = {
      mood: s.mood,
      full: s.needs.full,
      clean: s.needs.clean,
      health: s.needs.health,
      stamina: s.stats.stamina,
      coins: s.coins,
    };
    for (const [k, v] of Object.entries(effects)) {
      const n = Number(v) || 0;
      if (k === 'mood') s.mood = clamp(s.mood + n);
      else if (k === 'full') s.needs.full = clamp(s.needs.full + n);
      else if (k === 'clean') s.needs.clean = clamp(s.needs.clean + n);
      else if (k === 'health') s.needs.health = clamp(s.needs.health + n);
      else if (k === 'fatigue') s.stats.stamina = clamp(s.stats.stamina + n, 0, 100);
      else if (k === 'coins') s.coins += n > 0 ? Math.round(n * COIN_INCOME_TABLE.exploreCoinScale) : n;
    }
    const after = {
      mood: s.mood,
      full: s.needs.full,
      clean: s.needs.clean,
      health: s.needs.health,
      stamina: s.stats.stamina,
      coins: s.coins,
    };
    for (const k of Object.keys(before)) {
      const d = Math.round(after[k] - before[k]);
      if (d) out[k] = d;
    }
    return out;
  }

  /* ---------------------------------------------------------------- 연속 서사 */
  dueChain() {
    const found = dueChainStep(this.state);
    if (!found) return null;
    this.state.pendingChain = { chainId: found.chain.chainId, stepId: found.step.id };
    return found;
  }

  resolveChain(choiceIndex) {
    const s = this.state;
    const pending = s.pendingChain;
    if (!pending) return { ok: false, reason: 'NO_CHAIN' };
    const chain = this.chainOf(pending.chainId);
    const step = chain && chain.steps.find((x) => x.id === pending.stepId);
    if (!step) return { ok: false, reason: 'NO_STEP' };
    const choice = step.choices ? step.choices[choiceIndex] : null;
    let applied = {};
    this._capNotes = [];
    if (choice) {
      if (choice.statDelta) applied = this._applyStatDelta(choice.statDelta);
      if (choice.setFlag) s.storyFlags[choice.setFlag] = true;
      if (choice.giveItem) s.inventory[choice.giveItem] = (s.inventory[choice.giveItem] || 0) + 1;
    }
    if (!s.doneSteps.includes(step.id)) s.doneSteps.push(step.id);
    // v3.3 — 정상 진행한 강제 서사도 주차·체인 단계를 소진 처리
    markForcedNarrativeTriggered(s, { week: s.week, chainId: pending.chainId, step: pending.stepId });
    // v3.5 — 일반 돌발 서사 주 1회 이하 소진 처리
    recordNarrativeShownV35(s, { id: pending.chainId, title: chain?.chainTitle || '', body: step.title || '', isMilestone: false }, { week: s.week, step: pending.stepId });
    // v2.4 P0-4 — 같은 주에 다음 연쇄를 이어서 열지 않는다(강제 스토리 연쇄 주당 1개). 남은 단계는 다음 주에 열린다.
    s.chainQueue = [];
    s.pendingChain = null;
    const fresh = evaluateAlbum(s);
    this.save();
    return { ok: true, choice, applied, capNotes: this._capNotes.slice(), reply: choice ? choice.reply : '', newAlbum: fresh };
  }

  /** v2.4 P0-4 — 연속 서사 건너뛰기: 선택 없이 이번 단계를 넘긴다 */
  skipChain(week = null) {
    const s = this.state;
    const pending = s.pendingChain;
    if (!pending) return { ok: false, reason: 'NO_CHAIN' };
    if (!s.doneSteps.includes(pending.stepId)) s.doneSteps.push(pending.stepId);
    dismissForcedNarrative(s, { week: week ?? s.week, chainId: pending.chainId, step: pending.stepId });
    dismissNarrativeV35(s, { id: pending.chainId }, { week: week ?? s.week, step: pending.stepId });
    this._archiveChainForJournal(pending, week ?? s.week);
    s.chainQueue = [];
    s.pendingChain = null;
    recordSkip(s, week ?? s.week);
    this.save();
    return { ok: true, skipped: true, stepId: pending.stepId };
  }

  /** v3.3 — X 닫기로 강제 연속 서사를 닫을 때 같은 주·체인 재노출을 막는다 */
  dismissChain() {
    const s = this.state;
    const pending = s.pendingChain;
    if (!pending) return { ok: false, reason: 'NO_CHAIN' };
    s.doneSteps = Array.isArray(s.doneSteps) ? s.doneSteps : [];
    if (!s.doneSteps.includes(pending.stepId)) s.doneSteps.push(pending.stepId);
    dismissForcedNarrative(s, { week: s.week, chainId: pending.chainId, step: pending.stepId });
    dismissNarrativeV35(s, { id: pending.chainId }, { week: s.week, step: pending.stepId });
    this._archiveChainForJournal(pending, s.week);
    s.chainQueue = [];
    s.pendingChain = null;
    recordSkip(s, s.week);
    this.save();
    return { ok: true, dismissed: true, stepId: pending.stepId };
  }

  /** v3.5 — 닫기/건너뛰기로 지나간 연속 서사도 수첩에서 다시 볼 수 있게 보관 */
  _archiveChainForJournal(pending, week = this.state.week) {
    if (!pending) return null;
    const chain = this.chainOf(pending.chainId);
    const step = chain && chain.steps ? chain.steps.find((x) => x.id === pending.stepId) : null;
    return recordNarrativeShownV35(
      this.state,
      {
        id: pending.chainId,
        title: chain?.chainTitle || pending.chainId,
        body: step?.title || step?.description || '',
        isMilestone: false,
      },
      { week, step: pending.stepId }
    );
  }

  /** v2.4 P0-4 — 탐험 사건 건너뛰기: 선택 효과 없이 사건을 닫는다 */
  skipEvent() {
    const s = this.state;
    const event = s.activeEvent;
    if (!event) return { ok: false, reason: 'NO_EVENT' };
    if (!s.seenEvents.includes(event.id)) s.seenEvents.push(event.id);
    markEventUsed(s, event.id);
    s.eventLastSeen = s.eventLastSeen || {};
    s.eventLastSeen[event.id] = s.week || 1;
    recordCooldownTrigger(s, { id: event.id, category: 'event' }, s.week || 1, 'event');
    s.activeEvent = null;
    s.phaseIndex = Math.min(2, s.phaseIndex + 1);
    if (s.ap <= 0) s.fsmState = LOOP_STATES.WEEK_SETTLE;
    else s.fsmState = LOOP_STATES.HOME_CARE;
    recordSkip(s, s.week);
    this.save();
    return { ok: true, skipped: true, ap: s.ap, phase: this.phaseName };
  }

  /** 선택지 중 야생 수치가 가장 큰 것을 고른다(시뮬레이션 전략용) */
  _wildestChoice(nodeWithChoices) {
    const choices = (nodeWithChoices && nodeWithChoices.choices) || [];
    let best = 0;
    let bestWild = -1;
    choices.forEach((c, i) => {
      const w = (c.statDelta && c.statDelta.wild) || c.wild || 0;
      if (w > bestWild) {
        bestWild = w;
        best = i;
      }
    });
    return best;
  }

  chainOf(id) {
    // 순환 import 를 피하려고 여기서만 지연 로딩한다
    return (this._chains || (this._chains = requireChains())).find((c) => c.chainId === id) || null;
  }

  /* ---------------------------------------------------------------- v3.0 주간 3칸 스케줄 */
  /** 이번 주 스케줄 현황 — 편성 3칸 · 해금 미니게임 · 성장 단계 · 난이도/보상 */
  scheduleInfo() {
    const s = this.state;
    const slots = ensurePmScheduleSlots(s);
    const week = Math.max(1, Number(s.week) || 1);
    const diff = stageDifficultyAndReward(s, 0);
    const unlock = getPmUnlockedMinigames(week);
    const usedMinigames = [];
    const plan = slots.map((activityId, idx) => {
      const activity = SCHEDULE_ACTIVITIES[activityId] || SCHEDULE_ACTIVITIES.rest_walk;
      const minigameId = pickPmMinigame(activity, week, idx, usedMinigames);
      usedMinigames.push(minigameId);
      const d = stageDifficultyAndReward(s, idx);
      return { slotIndex: idx, activityId: activity.id, activity, minigameId, difficulty: d.difficulty, rewardMultiplier: d.rewardMultiplier };
    });
    return {
      week,
      slots,
      plan,
      executed: !!s.scheduleExecuted,
      log: Array.isArray(s.scheduleLog) ? s.scheduleLog.slice() : [],
      stageId: diff.stageId,
      stageLabel: diff.stageLabel,
      difficulty: diff.difficulty,
      tierLabel: diff.tierLabel,
      rewardMultiplier: diff.rewardMultiplier,
      unlockedCount: unlock.unlocked.length,
      totalMinigames: unlock.total,
      unlocked: unlock.unlocked,
      upcoming: unlock.upcoming,
      newlyUnlockedThisWeek: unlock.newlyUnlockedThisWeek,
      nextUnlockWeek: unlock.nextUnlockWeek,
    };
  }

  /** 스케줄 슬롯 활동 변경 */
  setScheduleSlot(slotIndex, activityId) {
    const ok = setPmScheduleSlot(this.state, slotIndex, activityId);
    if (ok) this.save();
    return ok;
  }

  /** 사료가 0개여도 엽전으로 즉시 사료를 사서 급여(주간 돌봄 횟수와 무관한 즉시 보충) */
  quickBuyAndFeed() {
    const s = this.state;
    const price = shopPriceOf('dryFood', s);
    if ((s.inventory.dryFood || 0) <= 0) {
      const bought = this.buy('dryFood');
      if (!bought.ok) return { ok: false, reason: bought.reason || 'need_coins_for_food', price, coins: s.coins };
    }
    s.inventory.dryFood = Math.max(0, (s.inventory.dryFood || 0) - 1);
    s.needs.full = clamp(s.needs.full + 30, 0, 100);
    bumpQuests(s.quests, 'care.feed');
    this.save();
    return { ok: true, price, fullness: s.needs.full, foodCount: s.inventory.dryFood, coins: s.coins };
  }

  /** v3.3 — 상점·돌봄 아이템 생활 수치 회복(v33_life_stat_balance.LIFE_SHOP_ITEMS)을 엔진 상태에 적용 */
  applyLifeRecoveryItem(itemKey) {
    const res = applyV33LifeRecoveryItem(this.state, itemKey);
    if (res && res.ok) this.save();
    return res;
  }

  /**
   * v4.0 — 보유 대형 아지트 목표(LONG_TERM_SHOP_GOALS_V40)의 휴식 회복 보너스 합계
   *  · recoveryBonus → 휴식 슬롯 체력, moodBonus → 휴식 슬롯 기분에 추가됨 (상한 100)
   */
  v40RestGoalBonus() {
    const owned = Array.isArray(this.state.ownedShopGoals) ? this.state.ownedShopGoals : [];
    let stamina = 0;
    let mood = 0;
    for (const id of owned) {
      const g = LONG_TERM_SHOP_GOALS_V40.find((x) => x.id === id);
      if (!g) continue;
      stamina += Number(g.recoveryBonus) || 0;
      mood += Number(g.moodBonus) || 0;
    }
    // v4.11 — 아지트 잠자리(bed) 업그레이드 Lv.2~3 최고 보유 단계의 휴식 체력 회복 보너스
    const azitFx = getAzitUpgradeEffectsV43(this.state);
    stamina += Number(azitFx.restStamina) || 0;
    return { stamina: Math.min(30, stamina), mood: Math.min(25, mood) };
  }

  /** v4.0 — 대형 아지트 목표 구매(엽전 차감) → 아지트 ownedProps·placedProps에 바로 배치 */
  purchaseLongTermGoalV40(itemId) {
    const s = this.state;
    const ch = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    // v4.4.1 — 직접 구매 경로(buy/buyShopItem)와 같은 챌린지 상점 구매 잠금을 적용해 원장·판정 구멍을 막는다
    if (ch && ch.rules?.forbidShopPurchase) return { ok: false, reason: 'CHALLENGE_FORBID', message: '이번 챌린지에서는 상점 구매를 할 수 없어요.' };
    ensureShopGoalsState(s);
    const res = purchaseLongTermGoal(s, itemId);
    if (!res.ok) return res;
    ensureAzitPropState(s);
    if (!s.ownedProps.includes(itemId)) s.ownedProps.push(itemId);
    togglePlacedProp(s, itemId, true);
    this.save();
    return {
      ...res,
      placed: (s.placedProps || []).includes(itemId),
      ownedProps: s.ownedProps.slice(),
      placedProps: s.placedProps.slice(),
      toastMessage: `🏡 「${res.item.name}」${pickParticleKo(res.item.name, '을(를)')} 아지트에 들이고 놓았어요!`,
    };
  }

  /** v4.0 — 대형 아지트 목표 배치 토글 */
  toggleV40GoalPlacement(itemId) {
    const s = this.state;
    ensureAzitPropState(s);
    if (!s.ownedProps.includes(itemId)) return { ok: false, reason: 'not_owned', message: '아직 보유하지 않은 목표예요.' };
    const res = togglePlacedProp(s, itemId);
    if (res.ok) this.save();
    return res;
  }

  /** v4.0 — 지금 컨디션 위기 단계(normal/warning/crisis) */
  v40Tension() {
    return evaluateConditionTension(this.state);
  }

  /** v4.0 — 아지트 선배 고양이 방문 선물 수령 */
  claimSeniorVisitGift() {
    const s = this.state;
    if (!s.seniorVisit) return { ok: false };
    const res = claimSeniorCatGift(s, s.seniorVisit);
    if (res.ok) this.save();
    return res;
  }

  /**
   * 스케줄 1칸 실행 결과 반영 — 활동 성장(상한 500) · 엽전 · 사료 · 기분/생활 수치
   *  · 미니게임 자체 보상은 finishMinigame 이 따로 반영하고, 이 함수는 활동(스케줄) 보상만 반영한다
   */
  applyScheduleSlot({ activityId, minigameId = null, slotIndex = 0, scoreRatio = null, grade = null, skippedWithLightning = false, directPlayBoost = 1, rewardPct = null, rewardMode = null, rng = null, manualSummary = null } = {}) {
    const s = this.state;
    const slots = ensurePmScheduleSlots(s);
    const actId = SCHEDULE_ACTIVITIES[activityId] ? activityId : slots[slotIndex] || 'rest_walk';
    if (s.scheduleExecuted) {
      return { alreadyExecuted: true, slotIndex, activityId: actId };
    }
    ensureTensionState(s);
    // v4.9 — 보상 배율 단일 계산: B 100% 성장(원시 델타)을 먼저 구하고, 확정된 퍼센트(S 120 · A 110 · B 100 · C 90 · D 80 · F 60 · 자동 70)를
    //        양수 성장·엽전에만 곱한다. 예고 줄·비교 줄과 같은 scaleRewardDeltaV49 를 써서 오차 0.
    const g = computePmActivityGrowth({ state: s, activityId: actId, slotIndex, grade: 'B', skippedWithLightning: false, rng: typeof rng === 'function' ? rng : undefined });
    let pct;
    if (skippedWithLightning) pct = AUTO_PCT_V49;
    else if (rewardPct != null && Number.isFinite(Number(rewardPct))) pct = clampPctV49(rewardPct);
    else if (grade != null && String(grade).trim() !== '') pct = rewardPctV49(grade);
    else {
      const b = Number(directPlayBoost);
      pct = Number.isFinite(b) && b > 0 ? clampPctV49(Math.round(b * 100)) : REWARD_PCT_V49.B;
    }
    // v4.9 — 양수 성장·엽전에만 배율(음수 트레이드오프는 100% 유지) · 100% 초과는 최소 +1 보정
    for (const k of Object.keys(g.statDelta || {})) {
      if (Number(g.statDelta[k]) > 0) g.statDelta[k] = scaleRewardDeltaV49(g.statDelta[k], pct);
    }
    // v4.11 — 직접 성공(S·A·B) 보너스: 핵심 스탯에 +2/+3/+4 (놀이터 업그레이드 보유 시 +1/+2 추가)
    //  · 등급별 지급표·비교 줄·실제 지급이 모두 directSuccessStatBonusV411 하나를 쓴다 (오차 0)
    const directBonus = directSuccessStatBonusV411(s, actId, pct);
    if (directBonus.stat && directBonus.amount > 0) {
      const curBonusStat = Number(g.statDelta[directBonus.stat] || 0);
      g.statDelta[directBonus.stat] = (curBonusStat > 0 ? curBonusStat : 0) + directBonus.amount;
    }
    if (Number(g.coinGain) > 0) g.coinGain = scaleRewardDeltaV49(g.coinGain, pct);
    g.rewardRatio = Number((pct / 100).toFixed(2));
    const gradeKeyOut = gradeKeyV49(grade) || (pct === AUTO_PCT_V49 ? 'auto' : null);
    this._capNotes = [];
    // v3.3 P0-1 — 체력 변화는 생활 밸런스(v33_life_stat_balance)가 단일 경로로 관리(기존 rest_walk statDelta.stamina 중복 제거)
    const growthDelta = { ...(g.statDelta || {}) };
    delete growthDelta.stamina;
    const appliedStats = this._applyV31StatDelta(growthDelta);
    // v4.6 — 상한(500)에 막혀 버려진 성장분 → 앨범 조각 (자동 100% / 직접 130% 투트랙 그대로 · 실패 0%는 0)
    ensureAlbumShardStateV46(s);
    const overflowShards = capOverflowFromAppliedV46(growthDelta, appliedStats);
    const shardRes = overflowShards > 0 ? applyAlbumShardsV46(s, overflowShards) : null;
    if (g.coinGain > 0) s.coins = Math.max(0, Number(s.coins || 0) + g.coinGain);
    if (g.territoryWeeks > 0) s.territoryWeeks = Math.max(Number(s.territoryWeeks) || 0, g.territoryWeeks);
    let foodGain = 0;
    if (g.foodGain > 0) {
      s.inventory.dryFood = (s.inventory.dryFood || 0) + g.foodGain;
      foodGain = g.foodGain;
    }
    const moodBefore = Number(s.mood || 0);
    // v3.3 P0-1 — 스케줄 활동 생활 델타(배부름·청결·건강·체력)는 원문 ACTIVITY_LIFE_DELTAS 로 일원화
    //  · 기존 g.needsDelta(활동별 ±)와 중복 적용하지 않는다
    const lifeBefore = { full: Number(s.needs.full) || 0, clean: Number(s.needs.clean) || 0, health: Number(s.needs.health) || 0, stamina: Number(s.stats.stamina) || 0 };
    const lifeRes = applyV33ActivityLifeDelta(s, actId);
    const lifeDelta = {
      full: (Number(s.needs.full) || 0) - lifeBefore.full,
      clean: (Number(s.needs.clean) || 0) - lifeBefore.clean,
      health: (Number(s.needs.health) || 0) - lifeBefore.health,
      stamina: (Number(s.stats.stamina) || 0) - lifeBefore.stamina,
    };
    if (g.moodDelta) s.mood = clamp(Number(s.mood || 0) + g.moodDelta, 0, 100);
    // v4.0 — 컨디션 위기감: 휴식/산책 슬롯은 강행군 카운트를 끊고 보유 아지트 목표의 회복 보너스를 더한다
    //        휴식 없는 활동 슬롯은 recordActionFatigue('work')로 누적 → 위기(crisis)면 말썽 페널티(엽전·체력·기분)
    let tensionResult = null;
    let restGoalBonus = null;
    if (actId === 'rest_walk') {
      s.consecutiveWorkCount = 0;
      // v4.3.2 (C-1) — restCount 는 '직접 플레이한 담요 꾹꾹이(휴식 미니게임) 성공'만 센다.
      //  자동 100%·건너뛰기 휴식 슬롯은 카운트하지 않는다 (기본 편성만으로 sleep_monarch 가 다른 엔딩을 덮던 버그 수정).
      restGoalBonus = this.v40RestGoalBonus();
      if (restGoalBonus.stamina) s.stats.stamina = clamp(Number(s.stats.stamina) + restGoalBonus.stamina, 0, 100);
      if (restGoalBonus.mood) s.mood = clamp(Number(s.mood || 0) + restGoalBonus.mood, 0, 100);
      tensionResult = { tension: evaluateConditionTension(s), troubleOccurred: false, coinPenalty: 0, message: '' };
    } else {
      tensionResult = recordActionFatigue(s, 'work');
    }
    const act = g.activity;
    const mgId = minigameId || pickPmMinigame(act, s.week, slotIndex);
    const entry = {
      slotIndex,
      week: s.week,
      activityId: act.id,
      activityLabel: act.label,
      activityIcon: act.icon,
      minigameId: mgId,
      difficulty: g.difficulty,
      rewardMultiplier: g.rewardRatio,
      rewardPct: pct,
      rewardMode: rewardMode || (pct === AUTO_PCT_V49 ? 'auto' : 'manual'),
      difficultyRewardMultiplier: g.rewardMultiplier,
      rewardGrade: gradeKeyOut || g.gradeKey || normalizeOutcomeGrade(grade, skippedWithLightning),
      isDirectPlaySuccess: !!g.isDirectPlaySuccess,
      directCoinBonus: Number(g.directCoinBonus || 0),
      milestoneDelta: Number(g.milestoneDelta || 0),
      stageLabel: g.stageLabel,
      skippedWithLightning: !!skippedWithLightning || !!g.skippedWithLightning,
      grade: gradeKeyOut || grade || null,
      rewardRatio: g.rewardRatio,
      paceScale: g.paceScale,
      scoreRatio: pct / 100,
      appliedStats,
      coinGain: g.coinGain,
      foodGain,
      territoryWeeks: g.territoryWeeks || 0,
      moodDelta: Math.round(Number(s.mood || 0) - moodBefore),
      needsDelta: { full: lifeDelta.full, clean: lifeDelta.clean, health: lifeDelta.health },
      staminaDelta: lifeDelta.stamina,
      lifeDelta: { ...lifeDelta, raw: lifeRes.delta },
      // v4.0 — 컨디션 위기감 · v4.9 보상 퍼센트(단일 테이블) · 아지트 목표 휴식 보너스
      directPlayBoost: Number((pct / 100).toFixed(2)),
      directSuccessBonus: directBonus.stat && directBonus.amount > 0 ? { stat: directBonus.stat, amount: directBonus.amount, base: directBonus.base, azit: directBonus.azit } : null,
      restGoalBonus: restGoalBonus || null,
      tension: tensionResult ? tensionResult.tension : evaluateConditionTension(s),
      troubleOccurred: !!(tensionResult && tensionResult.troubleOccurred),
      troubleMessage: (tensionResult && tensionResult.message) || '',
      coinPenalty: (tensionResult && tensionResult.coinPenalty) || 0,
      // v4.6 — 상한 초과분 → 앨범 조각 누적 · 직접 플레이 미니게임 자체 엽전(정산 칸별 엽전 수입 표시용)
      albumShardsGained: shardRes ? shardRes.gained : 0,
      albumShardHintsUnlocked: shardRes ? shardRes.unlocked.slice() : [],
      manualCoins: Math.max(0, Math.round(Number(manualSummary && manualSummary.coinsGained) || 0)),
      manualDelta: manualSummary && manualSummary.delta && typeof manualSummary.delta === 'object' ? { ...manualSummary.delta } : null,
    };
    if (!Array.isArray(s.scheduleLog)) s.scheduleLog = [];
    s.scheduleLog = s.scheduleLog.filter((l) => l.slotIndex !== slotIndex).concat(entry).sort((a, b) => a.slotIndex - b.slotIndex);
    s.weekScheduleCount = s.scheduleLog.length;
    if (s.scheduleLog.length >= SCHEDULE_SLOT_COUNT) s.scheduleExecuted = true;
    if (Array.isArray(s.quests)) bumpQuestsAmount(s.quests, 'mg.score', Math.round((Number(scoreRatio) || 0.85) * 100));
    const fresh = evaluateAlbum(s);
    this.save();
    return { ...entry, newAlbum: fresh };
  }

  /** 계절 품평회 결과(결산 때 이미 보상 반영) — 닫기 전까지 보여 주기용 */
  pendingContestResult() {
    return this.state.pendingContest || null;
  }

  /** 계절 품평회 모달 닫기 */
  dismissPendingContest() {
    if (!this.state.pendingContest) return false;
    this.state.pendingContest = null;
    this.save();
    return true;
  }

  /* ---------------------------------------------------------------- 미니게임 */
  finishMinigame(kind, grade, extra = {}) {
    const s = this.state;
    const table = MINIGAME_REWARD_TABLE;
    // 8차 — 주차별 난이도(1~4)와 난이도 보상 배수(1.0x/1.3x/1.6x/2.0x)를 16종 전부에 적용
    const difficulty = Math.max(1, Math.min(4, Number(extra.difficulty) || this.difficulty));
    const tier = DIFFICULTY_TIERS[difficulty] || DIFFICULTY_TIERS[1];
    const diffMult = tier.rewardMultiplier;
    const pace = getStagePaceScale(s.week);
    // v4.9 — 보상 배율: S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 자동 70% (원문 모듈 calculateScaledOutcome 단일 경로)
    //  · 음수 소모(체력·배부름·청결 등)는 100% 그대로 유지
    //  · 직접 플레이 성공(S·A·B) 시에만 엽전 보너스·스냅·칭호 마일스톤 진행도 누적
    const skippedWithLightning = Boolean(extra.skippedWithLightning);
    const gradeKey = normalizeOutcomeGrade(grade, skippedWithLightning);
    const rawStats = {};
    for (const [k, v] of Object.entries(table[kind] || { bond: 2 })) {
      const base = Number(v) * diffMult * pace * V31_MINIGAME_PACE_FACTOR;
      if (base) rawStats[k] = base;
    }
    const moduleCoins = Math.round(extra.bonus?.coins || 0);
    let coinBase;
    if (moduleCoins > 0) {
      const mm = (MODULE_REWARD_MULT[kind] && MODULE_REWARD_MULT[kind][difficulty - 1]) || 1;
      coinBase = moduleCoins / mm;
    } else {
      coinBase = LEGACY_MINIGAME_COINS[grade] || 2;
    }
    const baseCoinRaw = coinBase * diffMult * MINIGAME_COIN_SCALE;
    // 직접 플레이(good/great)만 스냅 해금 — 호출부가 snapId 를 주지 않으면 미니게임 종류별 기본 스냅 id 사용
    const directSnapId = extra.snapId ?? (['S', 'A', 'B'].includes(gradeKey) ? `snap_${kind}` : null);
    const scaled = calculateScaledOutcome(
      { stats: rawStats, coins: baseCoinRaw, snapId: directSnapId, directCoinBonus: extra.directCoinBonus },
      gradeKey,
      skippedWithLightning
    );

    const delta = {};
    for (const [k, rawBase] of Object.entries(rawStats)) {
      const val = Number(scaled.stats[k] ?? 0);
      if (rawBase > 0) {
        // 직접 플레이 성공(S·A·B)은 최소 +1 보장, 그 외(C·D·F·auto)는 반올림 0이면 미지급
        delta[k] = scaled.isDirectPlaySuccess ? Math.max(1, val) : Math.max(0, val);
      } else {
        // 음수 소모는 보상 배율 미적용(100% 유지)
        delta[k] = Math.min(-1, val);
      }
    }
    // v3.1 — 상한(500 · 체력 100)만 클램프하고 계산된 델타를 그대로 반영한다
    const appliedDelta = this._applyV31StatDelta(delta);
    s.needs.clean = clamp(s.needs.clean - 3);
    s.needs.full = clamp(s.needs.full - 2);
    s.grades[kind] = grade;
    // v4.3.1 — 엔딩 추적 카운터: 사냥놀이 S(대성공) 횟수 · 휴식/담요 꾹꾹이 실행 횟수
    // v4.3.2 (C-1) — restCount 는 수동 휴식 미니게임(담요 꾹꾹이 등)을 '성공(대성공·성공)'으로 끝냈을 때만 +1
    if (gradeKey === 'S' && (kind === 'hunt' || kind === 'real_hunt')) s.huntSCount = (Number(s.huntSCount) || 0) + 1;
    if (kind === 'rest' && (gradeKey === 'S' || gradeKey === 'A' || gradeKey === 'B')) s.restCount = (Number(s.restCount) || 0) + 1;
    s.minigamePlays = (s.minigamePlays || 0) + 1;
    s.weekMinigameCount = (s.weekMinigameCount || 0) + 1;
    if (gradeKey === 'S') s.manualGreat = (s.manualGreat || 0) + 1;

    // 확장 미니게임: 점수·보너스 엽전 반영 (모듈의 bonus.coins 를 난이도 배수로 정규화)
    const score = Math.max(0, Math.round(extra.score || 0));
    if (score > 0) {
      s.miniGameHighScores = s.miniGameHighScores || {};
      s.miniGameHighScores[kind] = Math.max(s.miniGameHighScores[kind] || 0, score);
      bumpQuestsAmount(s.quests, 'mg.score', score);
    }
    // v3.5 — 엽전(기본×배율 + 직접 플레이 보너스) 반영 · 스냅/칭호 마일스톤은 직접 플레이(good/great)에만 누적
    const coinBonus = Math.max(0, Math.round(Number(scaled.coins || 0)));
    if (coinBonus > 0) s.coins += coinBonus;
    const scaledExtras = applyScaledOutcomeToState(s, { ...scaled, coins: 0 }, 'direct_play');

    // 8차 — 실전 야생 사냥: 잡은 먹이만큼 배부름 회복 + 수제 간식 재료 지급
    let foodGained = 0;
    let ingredientsGained = {};
    const foodGain = Math.max(0, Math.round(Number(extra.bonus?.foodGain) || 0));
    if (foodGain > 0) {
      s.needs.full = clamp(s.needs.full + foodGain);
      foodGained = foodGain;
    }
    const ingGain = extra.bonus?.ingredientsGain;
    if (ingGain && typeof ingGain === 'object') {
      for (const [id, n] of Object.entries(ingGain)) {
        const amt = Math.max(0, Math.round(Number(n) || 0));
        if (!amt) continue;
        this.addIngredient(id, amt);
        ingredientsGained[id] = (ingredientsGained[id] || 0) + amt;
      }
    }

    // 9차 — 영역 다툼 승리 보상: bonus.stats.fullness(즉시 배부름) + 사료 자리 2~3주 점유 버프
    const statFull = Math.max(0, Math.round(Number(extra.bonus?.stats?.fullness) || 0));
    if (statFull > 0) {
      s.needs.full = clamp(s.needs.full + statFull);
      foodGained += statFull;
    }
    let territory = null;
    const tw = Math.max(0, Math.round(Number(extra.bonus?.territoryWeeks) || 0));
    if (tw > 0) {
      const eff = extra.bonus?.weeklyEffect || {};
      const buff = {
        id: kind,
        name: extra.bonus?.territoryName || '뒷골목 사료 자리',
        weeksLeft: tw,
        weeklyEffect: {
          fullness: Math.max(0, Math.round(Number(eff.fullness) || 15)),
          foodCostDiscount: Math.min(0.5, Math.max(0, Number(eff.foodCostDiscount) || 0.3)),
        },
        setWeek: s.week,
      };
      // 기존 버프보다 약하면 더 좋은 쪽을 유지한다(주 수는 긴 쪽, 할인은 큰 쪽)
      const old = s.territoryBuff;
      if (old && old.weeksLeft > 0) {
        buff.weeksLeft = Math.max(buff.weeksLeft, old.weeksLeft);
        buff.weeklyEffect.foodCostDiscount = Math.max(buff.weeklyEffect.foodCostDiscount, old.weeklyEffect?.foodCostDiscount || 0);
      }
      s.territoryBuff = buff;
      territory = { ...buff, weeklyEffect: { ...buff.weeklyEffect } };
    }

    const quests = bumpQuests(s.quests, `minigame.${kind}`).concat(bumpQuests(s.quests, 'minigame.any'));
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      delta: appliedDelta,
      rawDelta: delta,
      questsDone: quests,
      newAlbum: fresh,
      coinsGained: coinBonus,
      baseCoins: scaled.baseCoins,
      directCoinBonus: scaled.directCoinBonus,
      isDirectPlaySuccess: scaled.isDirectPlaySuccess,
      snapUnlocked: scaled.snapUnlocked,
      snapId: scaled.snapId,
      milestoneDelta: scaled.milestoneDelta,
      titleMilestones: scaledExtras ? scaledExtras.titleMilestones : { ...(s.titleMilestones || {}) },
      score,
      rawGrade: extra.rawGrade || null,
      difficulty,
      rewardMultiplier: scaled.multiplier,
      multiplier: scaled.multiplier,
      rewardGrade: scaled.grade,
      difficultyRewardMultiplier: diffMult,
      paceScale: pace,
      skippedWithLightning,
      foodGained,
      ingredientsGained,
      territory,
    };
  }

  /* ---------------------------------------------------------------- 9차: 전설의 고양이 돌발 조우 */

  /** 지금 전설의 고양이 조우를 추첨할 수 있는지 (v2.4: 통합 쿨다운 8주·회차 2회·주 1연쇄) */
  canRollLegendary() {
    const s = this.state;
    if (s.ending || s.pendingLegendary) return false;
    if ((s.week || 1) < LEGENDARY_MIN_WEEK) return false;
    const logs = Array.isArray(s.legendaryLog) ? s.legendaryLog : [];
    if (logs.length >= LEGENDARY_MAX_PER_RUN) return false;
    // v2.4 P1-3 — 같은 조우 풀 8주 쿨다운 (기록된 마지막 조우 주차 기준)
    const lastWeek = logs.reduce((m, x) => Math.max(m, Number(x && x.week) || 0), 0);
    if (lastWeek && (s.week || 1) - lastWeek < PACING_RULES.DEFAULT_COOLDOWN_WEEKS) return false;
    if (!canTriggerForcedChain(s, s.week).allowed) return false;
    return true;
  }

  _legendaryEntry(encId) {
    return { id: encId, category: 'encounter', maxTriggers: LEGENDARY_MAX_PER_RUN, cooldownWeeks: PACING_RULES.DEFAULT_COOLDOWN_WEEKS };
  }

  _rollLegendary(trigger = 'week', opts = {}) {
    const s = this.state;
    const forced = !!(opts.force || opts.forceId);
    if (!forced && !this.canRollLegendary()) return null;
    if (opts.force && s.pendingLegendary) return s.pendingLegendary;
    let enc = rollLegendaryEncounter(s, { chance: LEGENDARY_CHANCE, ...opts });
    if (!enc) return null;
    if (!forced) {
      let entry = this._legendaryEntry(enc.encounter.id);
      if (!canTriggerWithCooldown(s, entry, s.week, 'encounter').allowed) {
        // 다른 전설 고양이가 아직 쿨다운을 비울 수 있으면 그쪽으로
        const alt = Object.values(LEGENDARY_ENCOUNTERS).find((e) => e.id !== enc.encounter.id && canTriggerWithCooldown(s, this._legendaryEntry(e.id), s.week, 'encounter').allowed);
        if (!alt) return null;
        enc = rollLegendaryEncounter(s, { ...opts, forceId: alt.id });
      }
    }
    const pending = { ...enc, trigger, week: s.week, rolledAt: Date.now() };
    s.pendingLegendary = pending;
    recordForcedChain(s, `encounter:${enc.encounter?.id || 'unknown'}`, s.week);
    this.save();
    return pending;
  }

  /** QA·강제 발동용 — 전설 고양이 조우를 지금 띄운다 (forceId: 'silver_mane' | 'bella') */
  rollLegendary(opts = {}) {
    return this._rollLegendary(opts.trigger || 'manual', { ...opts, forceId: opts.forceId, chance: opts.chance });
  }

  /** 선택지 확정 — 데이터 모듈의 보상(상태 직접 변경)을 적용하고 엔진 기록·저장까지 마무리 */
  resolveLegendary(choiceId) {
    const s = this.state;
    const pending = s.pendingLegendary;
    if (!pending) return { ok: false, reason: 'NO_ENCOUNTER' };
    const before = { ...s.stats };
    const coinsBefore = s.coins;
    const maxStBefore = s.maxStamina ?? 100;
    const res = resolveLegendaryChoice(s, pending, choiceId);
    if (!res.ok) return res;
    return this._finalizeLegendary(pending, res, before, coinsBefore, maxStBefore);
  }

  /** UI(legendary_encounter_ui)가 직접 resolveLegendaryChoice 를 부른 뒤 호출하는 마무리 훅 */
  noteLegendaryResolved(res) {
    const s = this.state;
    const pending = s.pendingLegendary;
    if (!pending || !pending.resolved) return null;
    return this._finalizeLegendary(pending, res || { ok: true, choice: pending.encounter?.choices?.find((c) => c.id === pending.selectedChoiceId), reply: null, log: pending.resultLog }, null, null, null);
  }

  _finalizeLegendary(pending, res, before, coinsBefore, maxStBefore) {
    const s = this.state;
    const encId = pending.encounter?.id || null;
    s.legendaryLog = Array.isArray(s.legendaryLog) ? s.legendaryLog : [];
    s.legendaryLog.push({ id: encId, choice: pending.selectedChoiceId, week: s.week });
    s.legendarySeen = Array.from(new Set([...(s.legendarySeen || []), encId].filter(Boolean)));
    recordCooldownTrigger(s, this._legendaryEntry(encId), s.week, 'encounter');
    s.pendingLegendary = null;
    const delta = {};
    if (before) {
      for (const k of Object.keys(s.stats)) {
        const d = Math.round((s.stats[k] || 0) - (before[k] || 0));
        if (d) delta[k] = d;
      }
    }
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      ok: true,
      choice: res.choice || null,
      reply: res.reply || null,
      log: res.log || pending.resultLog || null,
      delta,
      coinsDelta: coinsBefore == null ? 0 : (s.coins || 0) - coinsBefore,
      maxStaminaDelta: maxStBefore == null ? 0 : (s.maxStamina ?? 100) - maxStBefore,
      newAlbum: fresh,
      encounterId: encId,
      choiceId: pending.selectedChoiceId,
    };
  }

  /** 조용히 지나가기(선택 없이 닫기) — 기록만 남기고 보상은 없다 */
  dismissLegendary() {
    const s = this.state;
    const pending = s.pendingLegendary;
    if (!pending) return { ok: false, reason: 'NO_ENCOUNTER' };
    const encId = pending.encounter?.id || null;
    s.legendaryLog = Array.isArray(s.legendaryLog) ? s.legendaryLog : [];
    s.legendaryLog.push({ id: encId, choice: 'leave', week: s.week });
    recordCooldownTrigger(s, this._legendaryEntry(encId), s.week, 'encounter');
    s.pendingLegendary = null;
    this.save();
    return { ok: true, encounterId: encId, choice: 'leave' };
  }

  /* ---------------------------------------------------------------- 6차 배치: 계절 축제 · 평가전 라이벌 · 주간 일기 */

  /** 이번 주에 열린 축제 정보(시작 전이면 1단계를 보여 준다) */
  festivalInfo() {
    const s = this.state;
    const id = s.activeFestival ? s.activeFestival.id : s.pendingFestival;
    const festival = SEASON_FESTIVALS.find((f) => f.id === id) || null;
    if (!festival) return null;
    const stage = s.activeFestival ? s.activeFestival.stage : festival.stages[0].stage;
    const stageDef = festival.stages.find((st) => st.stage === stage) || festival.stages[0];
    return { festival, stageDef, stage: stageDef.stage, totalStages: festival.stages.length };
  }

  startFestival() {
    const s = this.state;
    const festival = SEASON_FESTIVALS.find((f) => f.id === s.pendingFestival) || null;
    if (!festival) return { ok: false, reason: 'NO_FESTIVAL' };
    s.activeFestival = { id: festival.id, stage: festival.stages[0].stage };
    return { ok: true, festival };
  }

  /** 축제 선택지 확정 — effects(5스탯·체력·엽전) 반영, 마지막 단계면 앨범·칭호 보상 */
  resolveFestival(choiceId) {
    const s = this.state;
    if (!s.activeFestival && s.pendingFestival) {
      const started = this.startFestival();
      if (!started.ok) return { ok: false, reason: 'NO_FESTIVAL' };
    }
    const info = this.festivalInfo();
    if (!info) return { ok: false, reason: 'NO_FESTIVAL' };
    const { festival, stageDef } = info;
    const choice = (stageDef.choices || []).find((c) => c.id === choiceId) || (stageDef.choices || [])[0];
    if (!choice) return { ok: false, reason: 'NO_CHOICE' };

    const applied = [];
    const fx = choice.effects || {};
    const statDelta = {};
    for (const k of ['obedience', 'wild', 'curiosity', 'bond']) {
      if (typeof fx[k] === 'number' && fx[k]) statDelta[k] = fx[k];
    }
    if (Object.keys(statDelta).length) {
      applied.push({ ...this._applyStatDelta(statDelta) });
    }
    if (typeof fx.stamina === 'number' && fx.stamina) {
      s.stats.stamina = clamp(s.stats.stamina + fx.stamina, 0, 100);
      applied.push({ stamina: fx.stamina });
    }
    if (fx.coins) {
      // v2.5 — 축제 엽전 보상 하향 (표시되는 applied 칩도 같은 값)
      const festCoins = Math.max(0, Math.round(fx.coins * COIN_INCOME_TABLE.festivalCoinScale));
      s.coins += festCoins;
      applied.push({ coins: festCoins });
    }
    for (const f of choice.addFlags || []) s.storyFlags[f] = true;
    if (!s.seenEvents.includes(`fest:${festival.id}`)) s.seenEvents.push(`fest:${festival.id}`);

    let finished = false;
    let reward = null;
    if (!choice.nextStage) {
      finished = true;
      s.festivalsDone = Array.from(new Set([...(s.festivalsDone || []), festival.id]));
      const album = festival.albumReward || null;
      if (album) {
        s.festivalAlbums = Array.isArray(s.festivalAlbums) ? s.festivalAlbums : [];
        const has = s.festivalAlbums.some((a) => (typeof a === 'string' ? a : a.id) === album.id);
        if (!has) s.festivalAlbums.push({ id: album.id, title: album.title, festivalId: festival.id });
      }
      const title = festival.titleReward ? this._addTitle(festival.titleReward, `축제:${festival.title}`) : null;
      reward = { album, title };
      s.pendingFestival = null;
      s.activeFestival = null;
    } else {
      s.activeFestival = { id: festival.id, stage: choice.nextStage };
    }
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      ok: true,
      festival,
      stage: stageDef.stage,
      choice,
      reply: choice.resultText,
      applied,
      finished,
      reward,
      nextStage: choice.nextStage || null,
      newAlbum: fresh,
    };
  }

  /** v2.4 P0-4 — 축제 건너뛰기: 기본 선택으로 축제를 마무리한다 */
  skipFestival() {
    const s = this.state;
    if (!s.pendingFestival && !s.activeFestival) return { ok: false, reason: 'NO_FESTIVAL' };
    this._autoFinishFestival();
    s.pendingFestival = null;
    s.activeFestival = null;
    recordSkip(s, s.week);
    this.save();
    return { ok: true, skipped: true };
  }

  /** 축제가 남은 채 주간 정산으로 넘어가면 기본 선택지로 마무리한다 */
  _autoFinishFestival() {
    const s = this.state;
    let guard = 0;
    while ((s.pendingFestival || s.activeFestival) && guard < 12) {
      guard += 1;
      if (!s.activeFestival) {
        const started = this.startFestival();
        if (!started.ok) {
          s.pendingFestival = null;
          break;
        }
      }
      const info = this.festivalInfo();
      const choice = info && info.stageDef && info.stageDef.choices && info.stageDef.choices[0];
      if (!choice) {
        s.pendingFestival = null;
        s.activeFestival = null;
        break;
      }
      this.resolveFestival(choice.id);
    }
  }

  /** 칭호 지급 (축제 · 평가전 보상) */
  _addTitle(titleDef, source = '') {
    const s = this.state;
    if (!titleDef || !titleDef.id) return null;
    s.titles = Array.isArray(s.titles) ? s.titles : [];
    const existing = s.titles.find((t) => t.id === titleDef.id);
    if (existing) return existing;
    const t = { id: titleDef.id, name: titleDef.name, source };
    s.titles.push(t);
    return t;
  }

  /** 이번 계절 평가전 라이벌과 대결 — 조건을 모두 넘기면 칭호 보상 + 평가전 S등급 */
  challengeRival(season = null) {
    const s = this.state;
    const rival = getRivalBySeason(season || this.seasonId);
    if (!rival) return { ok: false, reason: 'NO_RIVAL' };
    const res = evaluateRivalMatch(rival, s.stats);
    s.rivalMatches = s.rivalMatches && typeof s.rivalMatches === 'object' ? s.rivalMatches : {};
    s.rivalMatches[rival.id] = { passed: res.passed, at: s.week };
    let newTitle = null;
    if (res.passed) {
      s.rivalDefeated = Array.from(new Set([...(s.rivalDefeated || []), rival.id]));
      newTitle = this._addTitle(rival.rewardTitle, `평가전:${rival.name}`);
      s.evalGrade = 'S';
    }
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      ok: true,
      rival,
      passed: res.passed,
      unmet: res.unmet,
      reactionLine: res.reactionLine,
      rewardTitle: res.passed ? rival.rewardTitle : null,
      titleNew: newTitle,
      newAlbum: fresh,
    };
  }

  /* ---------------------------------------------------------------- v4.1: 무사수행 · 수확제 */

  /** 무사수행 출발 — 행동력(AP) 1 소모 · 코스 잠금 확인 */
  startMusaExpedition(courseId) {
    const s = this.state;
    if (s.ap <= 0) return { ok: false, reason: 'NO_AP' };
    const course = getMusaCourse(courseId);
    if (!course) return { ok: false, reason: 'NO_COURSE' };
    if (s.week < (course.unlockWeek || 1)) return { ok: false, reason: 'LOCKED', unlockWeek: course.unlockWeek };
    s.ap -= 1;
    recordCoreTouch(s, 'ap', s.week);
    s.musaExpedition = { courseId: course.id, week: s.week, startedAt: Date.now() };
    this.save();
    return { ok: true, ap: s.ap, course };
  }

  /** 무사수행 종료(완주·중도 종료 공통) — 모은 전리품을 안전하게 상태에 반영하고 저장 */
  finishMusaExpedition(result = {}) {
    const s = this.state;
    const applied = { coins: 0, items: {}, stats: {}, fame: 0 };
    const coins = Math.max(0, Math.min(99999, Math.round(Number(result.coins) || 0)));
    if (coins) {
      s.coins = Math.max(0, Math.round((Number(s.coins) || 0) + coins));
      applied.coins = coins;
    }
    for (const [itemId, qty] of Object.entries(result.items || {})) {
      const n = Math.max(0, Math.min(99, Math.round(Number(qty) || 0)));
      if (!n) continue;
      s.inventory = s.inventory || {};
      s.inventory[itemId] = (Number(s.inventory[itemId]) || 0) + n;
      applied.items[itemId] = n;
    }
    const statDelta = {};
    for (const [k, v] of Object.entries(result.stats || {})) {
      const n = Math.round(Number(v) || 0);
      if (n && STAT_KEYS.includes(k)) statDelta[k] = n;
    }
    if (Object.keys(statDelta).length) {
      // v4.1.1 — 상한(500·체력 100)에 막힌 증가분은 applied 에서 빠진다 (미리보기·요약 표시와 일치)
      const actualStats = this._applyDirectStatDelta(statDelta);
      applied.stats = actualStats;
    }
    const fame = Math.max(0, Math.round(Number(result.fame) || 0));
    if (fame) {
      s.fame = Math.max(0, (Number(s.fame) || 0) + fame);
      applied.fame = fame;
    }
    s.musaExpeditions = Array.isArray(s.musaExpeditions) ? s.musaExpeditions : [];
    s.musaExpeditions.push({
      courseId: result.courseId || null,
      courseName: result.courseName || null,
      week: s.week,
      completed: !!result.completed,
      defeated: !!result.defeated,
      clearedBoss: !!result.clearedBoss,
      coins,
      fame,
      position: Number(result.position) || 0,
      at: Date.now(),
    });
    if (s.musaExpeditions.length > 40) s.musaExpeditions = s.musaExpeditions.slice(-40);
    // v4.3.1 — 영역 확장 구역 대장냥 격파 횟수 (alley_detective)
    if (result.clearedBoss) s.areaBossClears = (Number(s.areaBossClears) || 0) + 1;
    s.musaExpedition = null;
    this.save();
    return { ok: true, applied, coins: s.coins, fame: s.fame || 0 };
  }

  /** 길냥이 타이틀전 결과 반영 — 상금·명성·트로피(state.trophies)·계절 출전 기록(state.titleMatchSeasons) 저장 */
  applyHarvestContestResult(result = {}) {
    const s = this.state;
    const season = String(result.season || 'spring').toLowerCase();
    const eventId = result.eventId || 'charm';
    s.titleMatchSeasons = s.titleMatchSeasons && typeof s.titleMatchSeasons === 'object' ? s.titleMatchSeasons : {};
    // v4.1.1 — 한 계절 1회 · 1종목만 출전: 이미 이번 계절에 출전했으면 상금·트로피를 다시 주지 않는다
    if (s.titleMatchSeasons[season] && !result.allowRepeatSeason) {
      return { ok: false, reason: 'ALREADY_ENTERED', entry: s.titleMatchSeasons[season], coinsTotal: s.coins, fameTotal: s.fame || 0, trophies: (s.trophies || []).slice() };
    }
    const reward = result.reward || {};
    const coins = Math.max(0, Math.round(Number(reward.coins) || 0));
    const fame = Math.max(0, Math.round(Number(reward.fame) || 0));
    if (coins) s.coins = Math.max(0, Math.round((Number(s.coins) || 0) + coins));
    if (fame) s.fame = Math.max(0, (Number(s.fame) || 0) + fame);
    s.trophies = Array.isArray(s.trophies) ? s.trophies : [];
    const MEDAL_RANK = { participant: 1, bronze: 2, silver: 3, gold: 4 };
    const now = Date.now();
    const incoming = {
      season,
      seasonLabel: result.seasonLabel || '',
      eventId,
      eventName: result.eventName || '길냥이 타이틀전',
      eventIcon: result.eventIcon || '🏆',
      rank: Number(result.rank) || 4,
      medal: reward.medal || '참가상',
      medalIcon: reward.medalIcon || '🎗️',
      tier: reward.tier || 'participant',
      score: Math.round(Number(result.totalScore) || 0),
      coins,
      fame,
      week: s.week,
      at: now,
    };
    // 같은 계절·종목 트로피는 중복 저장하지 않고 최고 등급만 업그레이드한다
    const existingIdx = s.trophies.findIndex((t) => t && t.season === season && t.eventId === eventId);
    let trophy;
    if (existingIdx >= 0) {
      const prev = s.trophies[existingIdx];
      const prevTier = prev.bestTier || prev.tier || 'participant';
      const better = (MEDAL_RANK[incoming.tier] || 1) > (MEDAL_RANK[prevTier] || 1);
      const bestRank = Math.min(Number(prev.bestRank ?? prev.rank) || 4, incoming.rank);
      const bestTier = better ? incoming.tier : prevTier;
      trophy = {
        ...prev,
        seasonLabel: incoming.seasonLabel || prev.seasonLabel,
        eventName: incoming.eventName || prev.eventName,
        eventIcon: incoming.eventIcon || prev.eventIcon,
        rank: better ? incoming.rank : Number(prev.bestRank ?? prev.rank) || incoming.rank,
        medal: better ? incoming.medal : prev.bestMedal || prev.medal,
        medalIcon: better ? incoming.medalIcon : prev.medalIcon || prev.bestMedalIcon || incoming.medalIcon,
        tier: bestTier,
        score: better ? incoming.score : Number(prev.bestScore ?? prev.score) || incoming.score,
        bestRank,
        bestTier,
        bestMedal: better ? incoming.medal : prev.bestMedal || prev.medal,
        bestMedalIcon: better ? incoming.medalIcon : prev.bestMedalIcon || prev.medalIcon || incoming.medalIcon,
        bestScore: Math.max(Number(prev.bestScore ?? prev.score) || 0, incoming.score),
        count: (Number(prev.count) || 1) + 1,
        lastRank: incoming.rank,
        lastMedal: incoming.medal,
        lastScore: incoming.score,
        upgraded: better,
        updatedAt: now,
        at: better ? now : prev.at || now,
      };
      s.trophies[existingIdx] = trophy;
    } else {
      trophy = {
        id: `trophy_${season}_${eventId}`,
        ...incoming,
        bestRank: incoming.rank,
        bestTier: incoming.tier,
        bestMedal: incoming.medal,
        bestMedalIcon: incoming.medalIcon,
        bestScore: incoming.score,
        count: 1,
        lastRank: incoming.rank,
        lastMedal: incoming.medal,
        lastScore: incoming.score,
        upgraded: false,
        updatedAt: now,
      };
      s.trophies.push(trophy);
    }
    if (s.trophies.length > 60) s.trophies = s.trophies.slice(-60);
    s.harvestContests = Array.isArray(s.harvestContests) ? s.harvestContests : [];
    s.harvestContests.push({ season: trophy.season, eventId: trophy.eventId, rank: incoming.rank, medal: incoming.medal, score: incoming.score, bestMedal: trophy.bestMedal, week: s.week, at: now });
    if (s.harvestContests.length > 40) s.harvestContests = s.harvestContests.slice(-40);
    // v4.1.1 — 이번 계절 타이틀전 출전 기록 (한 계절 1회 · 1종목 잠금의 근거)
    s.titleMatchSeasons[season] = {
      season,
      seasonLabel: incoming.seasonLabel,
      week: s.week,
      eventId,
      eventName: incoming.eventName,
      eventIcon: incoming.eventIcon,
      rank: incoming.rank,
      medal: incoming.medal,
      medalIcon: incoming.medalIcon,
      tier: incoming.tier,
      score: incoming.score,
      at: now,
    };
    this.save();
    return { ok: true, trophy, seasonRecord: s.titleMatchSeasons[season], coins, fame, coinsTotal: s.coins, fameTotal: s.fame || 0, trophies: s.trophies.slice() };
  }

  /** 주간 정산 한 줄 일기 — CAT_DIARY_TEMPLATES 30종에서 이번 주 계절에 맞는 한 줄 */
  _writeWeeklyDiary(season, week) {
    const s = this.state;
    s.diaryEntries = Array.isArray(s.diaryEntries) ? s.diaryEntries : [];
    if (s.diaryEntries.some((d) => d && d.week === week && d.season === season)) return null;
    // v4.4 — 최근 6주 일기를 '주차 접두사를 뗀 본문 + 템플릿 id' 로 비교해 연속 주차 동일 문장을 차단하고,
    //        아지트에 실제로 놓인 소품 이름을 일기에 반영한다
    const recentDiaryTexts = (s.diaryEntries || []).slice(-6).map((d) => (d && d.text) || '');
    const recentDiaryTemplates = (s.diaryEntries || []).slice(-6).map((d) => (d && d.templateId) || '').filter(Boolean);
    const placedNames = (Array.isArray(s.placedProps) ? s.placedProps : [])
      .map((id) => {
        const extra = SHOP_ITEMS_EXTRA.find((it) => it && it.id === id);
        if (extra && extra.name) return extra.name;
        return null;
      })
      .filter(Boolean);
    const picked = pickWeeklyCatDiaryEntry({
      week,
      season,
      tagHint: season,
      recentTexts: recentDiaryTexts,
      recentTemplateIds: recentDiaryTemplates,
      placedProps: placedNames,
    });
    const text = picked.text;
    const moodMap = { spring: '🌸', summer: '🌿', autumn: '🍁', winter: '❄️' };
    const entry = { week, season, title: `${week}주차의 한 줄 일기`, text, mood: moodMap[season] || '☀️', templateId: picked.templateId || '' };
    s.diaryEntries.push(entry);
    if (s.diaryEntries.length > 60) s.diaryEntries = s.diaryEntries.slice(-60);
    return entry;
  }

  /* ---------------------------------------------------------------- 7차 확장: 꿈 · 동네 소문판 · NPC 선물 · 희귀 순간 */

  /**
   * 고양이의 꿈 — 현재 주차·계절에 맞는 DREAM_EVENTS 12종 중 하나를 확률적으로 뽑아 pendingDream 에 둔다.
   * 주 1회 제한(dreamLog 기준) · 한 번 본 꿈은 가능하면 안 겹치게 고른다.
   */
  rollDream(trigger = 'settle', probability = DREAM_SETTLE_CHANCE) {
    const s = this.state;
    if (s.ending || s.pendingDream) return null;
    s.dreamLog = Array.isArray(s.dreamLog) ? s.dreamLog : [];
    // 같은 주에 이미 꿈을 꿨다면 다시 띄우지 않는다 (방석 휴식 연타 방지)
    if (s.dreamLog.some((d) => d && d.week === s.week)) return null;
    // v2.4 P0-4 — 같은 주에 이미 강제 스토리 연쇄가 있으면 꿈은 띄우지 않는다 (주당 1개)
    // v4.1.1 — 팝업하지 않은 꿈은 버리지 않고 꿈 수첩(수첩 > 꿈 수첩)에 선택해서 읽는 기록으로 남긴다
    const popupBlockedByCap = !canTriggerForcedChain(s, s.week).allowed;
    let ev = rollDreamEvent({ week: s.week, season: this.seasonId }, probability);
    if (!ev) return null;
    // v2.4 P1-2·P1-3 — 품종·계절 게이트 + 통합 쿨다운(8주·최대 3회)을 통과하는 꿈만 허용
    const allowedDream = (d) => canTriggerWithCooldown(s, { ...d, category: 'dream' }, s.week, 'dream').allowed;
    if (!allowedDream(ev)) {
      const pool = DREAM_EVENTS.filter((e) => (e.minWeek || 1) <= s.week && isImageAssetAllowed(e, { breed: s.breed, season: this.seasonId }) && allowedDream(e));
      if (!pool.length) return null;
      ev = pool[Math.floor(Math.random() * pool.length)];
    }
    // v3.5 — 꿈 자동 팝업 최소 간격: 간격이 덜 찼거나 이번 주에 이미 서사가 있으면 팝업 대신 수첩 아카이브 + 읽지 않음 배지
    const dreamOutcome = handleDreamEventV35(s, { id: ev.id, title: ev.title, body: ev.body || ev.text || '' }, { week: s.week });
    if (dreamOutcome.mode !== 'popup' || popupBlockedByCap) {
      // 자동 팝업 생략 (pendingDream 미설정 · 강제 연쇄 소모 없음) — 같은 주 중복·같은 꿈 연속 반복만 막는다
      s.dreamLog.push({ week: s.week, id: ev.id, choice: 'journal' });
      if (s.dreamLog.length > 60) s.dreamLog = s.dreamLog.slice(-60);
      recordCooldownTrigger(s, { ...ev, category: 'dream' }, s.week, 'dream');
      this.save();
      return null;
    }
    s.pendingDream = { id: ev.id, trigger, week: s.week };
    recordForcedChain(s, `dream:${ev.id}`, s.week);
    this.save();
    return ev;
  }

  /** 지금 대기 중인 꿈 정의(DREAM_EVENTS 항목) */
  pendingDreamEvent() {
    const p = this.state.pendingDream;
    if (!p) return null;
    return DREAM_EVENTS.find((d) => d.id === p.id) || null;
  }

  /** 꿈 선택지 확정 — 다음 날 아침 스탯 보너스(effects)와 addFlags 를 적용한다 */
  resolveDream(choiceIndex = 0) {
    const s = this.state;
    const pending = s.pendingDream;
    if (!pending) return { ok: false, reason: 'NO_DREAM' };
    const dream = DREAM_EVENTS.find((d) => d.id === pending.id) || null;
    if (!dream) {
      s.pendingDream = null;
      return { ok: false, reason: 'NO_DREAM' };
    }
    const choice = (dream.choices || [])[choiceIndex] || (dream.choices || [])[0];
    if (!choice) return { ok: false, reason: 'NO_CHOICE' };
    const applied = {};
    // 다른 이벤트(_applyStatDelta)와 같은 500 스케일 값 그대로 적용한다
    // v4.1.1 — applied 에는 실제 반영분만 (상한 500·100 도달 시 0 → '+유대' 표시 숨김)
    for (const [k, n] of Object.entries(scaleDreamEffects(choice.effects || {}))) {
      if (k === 'stamina') {
        const before = Number(s.stats.stamina || 0);
        s.stats.stamina = clamp(before + n, 0, 100);
        const got = Math.round(s.stats.stamina - before);
        if (got) applied.stamina = got;
      } else if (STAT_KEYS.includes(k)) {
        const before = Number(s.stats[k] || 0);
        s.stats[k] = clamp(before + n, 0, statCap(k));
        const got = Math.round(s.stats[k] - before);
        if (got) applied[k] = got;
      }
    }
    for (const f of choice.addFlags || []) s.storyFlags[f] = true;
    s.seenDreams = Array.isArray(s.seenDreams) ? s.seenDreams : [];
    if (!s.seenDreams.includes(dream.id)) s.seenDreams.push(dream.id);
    s.dreamLog = Array.isArray(s.dreamLog) ? s.dreamLog : [];
    s.dreamLog.push({ week: pending.week || s.week, id: dream.id, choice: choiceIndex });
    if (s.dreamLog.length > 60) s.dreamLog = s.dreamLog.slice(-60);
    // v2.4 P1-3 — 꿈도 통합 쿨다운 트래커에 기록 (8주 쿨다운 · 회차 최대 3회)
    recordCooldownTrigger(s, { id: dream.id, category: 'dream' }, pending.week || s.week, 'dream');
    s.pendingDream = null;
    const fresh = evaluateAlbum(s);
    this.save();
    return { ok: true, dream, choice, resultText: choice.resultText, applied, newAlbum: fresh };
  }

  /** v2.4 P0-4 — 꿈 건너뛰기: 보상 없이 닫는다 */
  skipDream() {
    const s = this.state;
    if (!s.pendingDream) return { ok: false, reason: 'NO_DREAM' };
    const id = s.pendingDream.id;
    s.seenDreams = Array.isArray(s.seenDreams) ? s.seenDreams : [];
    if (id && !s.seenDreams.includes(id)) s.seenDreams.push(id);
    s.dreamLog = Array.isArray(s.dreamLog) ? s.dreamLog : [];
    s.dreamLog.push({ week: s.pendingDream.week || s.week, id, choice: 'skip' });
    s.pendingDream = null;
    recordSkip(s, s.week);
    this.save();
    return { ok: true, skipped: true, id };
  }

  /* ---------------------------------------------------------------- v3.5 꿈 수첩 · 후반 목표/평가전 */
  /** v3.5 — 수첩 꿈 알림 배지 수 (4주 미만이라 자동 팝업되지 않고 수첩에 쌓인 꿈) */
  dreamBadgeCount() {
    return getDreamBadgeCount(this.state);
  }

  /** v3.5 — 수첩 꿈 모두 읽음 처리 (알림 배지 0) */
  markAllDreamsRead() {
    markAllDreamsRead(this.state);
    this.save();
    return 0;
  }

  /** v3.5 — 수첩(꿈 아카이브 · 강제 서사 아카이브 · 주간 일기) 뷰 */
  journalArchive() {
    const ns = ensureV35NarrativeState(this.state);
    return {
      dreams: ns.dreamArchive.slice(),
      unreadDreamIds: ns.unreadDreamIds.slice(),
      narratives: ns.narrativeArchive.slice(),
      diary: Array.isArray(this.state.diaryEntries) ? this.state.diaryEntries.slice() : [],
    };
  }

  /** v3.5 — 후반(17~52주) 성장 목표 · 라이벌 평가전 · 특별 주간 의뢰 · 칭호 마일스톤 현황 */
  lateGameStatus() {
    const s = this.state;
    ensureLateGameState(s);
    const stage = getV35GrowthStage(s.week || 1);
    const goal = V35_STAGE_GOALS[stage.id] || null;
    const topStats = ['obedience', 'wild', 'curiosity', 'bond']
      .map((k) => ({ key: k, value: Math.round(Number(s.stats?.[k] ?? 0)) }))
      .sort((a, b) => b.value - a.value);
    const dueTrials = getDueRivalTrials(s, s.week || 1);
    const q = s.activeWeeklyQuest;
    const qSlot = q ? v35CanonicalSlot(q.requiredSlot) || q.canonicalSlot : null;
    return {
      week: s.week,
      stage,
      goal,
      goalUnlocked: goal ? (s.unlockedStageGoals || []).includes(goal.id) : false,
      goalCompleted: goal ? (s.completedStageGoals || []).includes(goal.id) : false,
      topStats,
      rivalWins: Number(s.titleMilestones?.rival_wins || 0),
      titleMilestones: { ...(s.titleMilestones || { direct_play: 0, rival_wins: 0, quests_cleared: 0 }) },
      earnedTitles: (s.earnedTitles || []).slice(),
      dueTrials: dueTrials.map((t) => ({ ...t })),
      pendingRivalTrial: s.pendingRivalTrial ? { ...s.pendingRivalTrial } : null,
      trialPreviews: dueTrials.map((t) => previewRivalTrial(s, t.id)),
      activeWeeklyQuest: q ? { ...q, requiredSlotLabel: V35_SLOT_LABEL[qSlot] || q.requiredSlot } : null,
      completedRivalTrials: (s.completedRivalTrials || []).slice(),
      completedStageGoals: (s.completedStageGoals || []).slice(),
      notices: (s.lateGameNotices || []).slice(),
    };
  }

  /** v3.5 — 라이벌 평가전 도전 (trialId 생략 시 지금 대기 중인 평가전) */
  challengeRivalTrial(trialId = null) {
    const s = this.state;
    ensureLateGameState(s);
    const id = trialId || s.pendingRivalTrial?.id || getDueRivalTrials(s, s.week || 1)[0]?.id || null;
    if (!id) return { ok: false, reason: 'NO_TRIAL' };
    const res = resolveRivalTrial(s, id);
    if (res.ok) {
      evaluateAlbum(s);
      this.save();
    }
    return res;
  }

  /* ---- 동네 소문 게시판 20종 ---- */

  /** 지금 상태에서 해금된 소문 글 + 좋아요 반영본 */
  boardPosts() {
    return boardPostsWithLikes(this.state, this.seasonId);
  }

  boardLikedIds() {
    return likedBoardIds(this.state);
  }

  /** 소문 글 좋아요 토글 저장 */
  setBoardLike(postId, liked) {
    const s = this.state;
    s.boardLikes = s.boardLikes && typeof s.boardLikes === 'object' ? s.boardLikes : {};
    if (liked) s.boardLikes[postId] = true;
    else delete s.boardLikes[postId];
    this.save();
  }

  /* ---- NPC 선물 7종 & 답례 편지 7종 ---- */

  /** 이 지역(노드)에서 주울 수 있는 선물 정의 */
  giftForNode(nodeId) {
    return giftForNode(nodeId);
  }

  /** 탐험 중 선물 줍기 — 그 지역의 선물을 아직 줍지 않았으면 확률(또는 force)로 giftsFound 에 넣는다 */
  tryFindGift(nodeId, force = false) {
    const s = this.state;
    const gift = giftForNode(nodeId);
    if (!gift) return null;
    s.giftsFound = Array.isArray(s.giftsFound) ? s.giftsFound : [];
    s.giftsDelivered = Array.isArray(s.giftsDelivered) ? s.giftsDelivered : [];
    if (s.giftsFound.includes(gift.id) || s.giftsDelivered.includes(gift.id)) return null;
    if (!force && Math.random() > GIFT_FIND_CHANCE) return null;
    s.giftsFound.push(gift.id);
    return gift;
  }

  /** 이 단골 NPC에게 지금 전달할 수 있는 선물(주웠고 아직 전달 전) */
  pendingGiftForNpc(npcKey) {
    const s = this.state;
    const pair = giftPairForNpc(npcKey);
    if (!pair) return null;
    const found = (s.giftsFound || []).includes(pair.gift.id);
    const delivered = (s.giftsDelivered || []).includes(pair.gift.id);
    return found && !delivered ? pair.gift : null;
  }

  /** 단골 NPC에게 선물 전달 → 답례 편지(storyFlags.flag) · 유대/엽전/칭호/소품 보상 */
  giveNpcGift(npcKey) {
    const s = this.state;
    const pair = giftPairForNpc(npcKey);
    if (!pair || !pair.reply) return { ok: false, reason: 'NO_NPC' };
    const { gift, reply, v2Npc } = pair;
    s.giftsFound = Array.isArray(s.giftsFound) ? s.giftsFound : [];
    s.giftsDelivered = Array.isArray(s.giftsDelivered) ? s.giftsDelivered : [];
    if (!s.giftsFound.includes(gift.id)) return { ok: false, reason: 'NO_GIFT' };
    if (s.giftsDelivered.includes(gift.id)) return { ok: false, reason: 'ALREADY' };

    s.giftsDelivered.push(gift.id);
    s.storyFlags[reply.flag] = true;
    const r = reply.rewards || {};
    const applied = {};
    if (r.bond) {
      s.stats.bond = clamp((s.stats.bond || 0) + r.bond, 0, statCap('bond'));
      applied.bond = r.bond;
    }
    if (r.coins) {
      s.coins += r.coins;
      applied.coins = r.coins;
    }
    let newTitle = null;
    if (r.titleId) {
      newTitle = this._addTitle({ id: r.titleId, name: r.titleName }, `선물:${reply.npcName}`);
      if (newTitle) applied.title = newTitle.name;
    }
    // propId(모듈) → v2 상점 소품 id → decor 키 (이미 있으면 건너뜀)
    let decorKey = null;
    const shopItemId = GIFT_PROP_TO_SHOP_ITEM[r.propId];
    if (shopItemId) {
      decorKey = decorKeyOf(shopItemId);
      s.decor = Array.isArray(s.decor) ? s.decor : [];
      if (!s.decor.includes(decorKey)) {
        s.decor.push(decorKey);
        applied.decor = decorKey;
        const decorDef = shopItemById(shopItemId);
        applied.decorName = decorDef ? decorDef.name : decorKey;
      }
      // v3.4 — NPC 답례 소품도 아지트 보유·배치 목록에 넣는다 (이미 보유면 자동 배치 안 함)
      if (purchaseAzitProp(s, shopItemId).ok) applied.propPlaced = true;
    }
    if (v2Npc) s.npcBond[v2Npc] = clamp((s.npcBond[v2Npc] || 0) + 2, 0, 20);
    const fresh = evaluateAlbum(s);
    this.save();
    return { ok: true, gift, reply, applied, newTitle, decorKey, newAlbum: fresh };
  }

  /* ---- 희귀 순간(히든 스냅) 12종 ---- */

  /** 이 지역 방문(현재 계절·날씨·시간대)에서 조건이 맞는 희귀 순간을 해금한다 */
  _unlockRareMomentsAt(nodeId) {
    const s = this.state;
    const ready = matchRareMoments(s, nodeId, this.seasonId, this.phase);
    if (!ready.length) return [];
    s.rareMomentsUnlocked = Array.isArray(s.rareMomentsUnlocked) ? s.rareMomentsUnlocked : [];
    s.rareMomentsLog = Array.isArray(s.rareMomentsLog) ? s.rareMomentsLog : [];
    for (const m of ready) {
      s.rareMomentsUnlocked.push(m.id);
      s.rareMomentsLog.push({ id: m.id, week: s.week, season: this.seasonId, nodeId });
      if (m.bonusBond) s.stats.bond = clamp((s.stats.bond || 0) + m.bonusBond, 0, statCap('bond'));
    }
    return ready;
  }

  /** 꿈 선택지 시뮬레이션용 — wildest 성향은 wild 보너스가 큰 쪽 */
  _dreamChoiceFor(style, dream) {
    const choices = (dream && dream.choices) || [];
    if (!choices.length) return 0;
    if (style && style.choice === 'wildest') {
      let best = 0;
      let bw = -1;
      choices.forEach((c, i) => {
        const w = (c.effects && c.effects.wild) || 0;
        if (w > bw) {
          bw = w;
          best = i;
        }
      });
      return best;
    }
    return 0;
  }

  /* ---------------------------------------------------------------- 8차 최종 통합: 난이도·상태이상·간식·특수기상·출석·친구·꾹꾹이·IAP·챌린지 */

  /** 다회차 챌린지 모드 시작 보정 적용 (1회차 클리어 후 선택) */
  applyChallengeMode(modeId) {
    const mode = getChallengeModeById(modeId);
    if (!mode) return null;
    const s = this.state;
    s.challengeMode = mode.id;
    const sm = mode.startModifiers || {};
    if (typeof sm.coins === 'number') s.coins = sm.coins;
    if (sm.statsDelta) this._applyDirectStatDelta(sm.statsDelta);
    if (sm.maxWeekOverride) s.maxWeeks = sm.maxWeekOverride;
    if (mode.rules?.maxWeeks) s.maxWeeks = mode.rules.maxWeeks;
    if (sm.forcedWeatherId) s.forcedWeatherId = sm.forcedWeatherId;
    if (sm.clearPlacedProps) {
      s.decor = [];
      s.ownedProps = [];
      clearAzitPlacements(s);
    }
    return mode;
  }

  /** 이번 주 특수 기상의 돌봄 보정(유대·호기심·온순·야생 보너스) — 주 1회만 */
  _applySpecialWeatherCareBonus() {
    const s = this.state;
    const w = this.specialWeatherDef;
    if (!w) return {};
    if (s.lastWeatherBonusWeek === s.week) return {};
    const mod = w.careModifier || {};
    const delta = {};
    if (mod.bondBonus) delta.bond = mod.bondBonus;
    if (mod.curiosityBonus) delta.curiosity = mod.curiosityBonus;
    if (mod.obedienceBonus) delta.obedience = mod.obedienceBonus;
    if (mod.wildBonus) delta.wild = mod.wildBonus;
    if (Object.keys(delta).length) {
      this._applyStatDelta(delta);
      s.lastWeatherBonusWeek = s.week;
    }
    return delta;
  }

  /* ---- 컨디션/상태이상 6종 (care_plus_data.js) ---- */

  setCondition(conditionId) {
    const s = this.state;
    const def = CAT_CONDITIONS.find((c) => c.id === conditionId);
    if (!def) return null;
    s.activeCondition = def.id;
    s.conditionLog = Array.isArray(s.conditionLog) ? s.conditionLog : [];
    s.conditionLog.push({ id: def.id, week: s.week, cured: false });
    if (s.conditionLog.length > 60) s.conditionLog = s.conditionLog.slice(-60);
    return def;
  }

  clearCondition() {
    this.state.activeCondition = null;
    return true;
  }

  /** 탐험·주간 정산 뒤 상태이상 발병 판정 (이미 걸려 있으면 건너뜀) */
  rollCondition({ trigger = 'explore', nodeId = null } = {}) {
    const s = this.state;
    if (s.activeCondition || s.ending) return null;
    const season = this.seasonId;
    const phase = this.phase;
    const weather = s.weather;
    const ch = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    const riskMult = ch?.rules?.conditionRiskMultiplier || 1;
    const simNerf = this._sim ? 0.5 : 1;
    const cands = [];
    const add = (id, chance) => {
      if (chance > 0) cands.push({ id, chance: Math.min(0.9, chance * riskMult * simNerf) });
    };
    if ((weather === 'rainy' || weather === 'snowy') && s.stats.stamina <= 45) add('cond_mild_cold', 0.3);
    if (nodeId === 'alley' || nodeId === 'tiled_roof') add('cond_stomachache', 0.1);
    if ((nodeId === 'seaside' || nodeId === 'tiled_roof') && (s.stats.wild || 0) >= 175) add('cond_scratched_paw', 0.1);
    if (season === 'spring' && phase === 'afternoon') add('cond_spring_drowsiness', 0.08);
    if ((season === 'spring' || season === 'autumn') && (s.daysWithoutGroom || 0) >= 3) add('cond_matted_fur', 0.35);
    if (season === 'summer' && weather === 'sunny' && phase === 'afternoon') add('cond_heatstroke', 0.1);
    const sw = this.specialWeatherDef;
    const risk = sw?.careModifier?.conditionRisk;
    if (risk) add(mapWeatherConditionId(risk.id), risk.rate);
    for (const c of cands) {
      if (Math.random() < c.chance) return this.setCondition(c.id);
    }
    return null;
  }

  /** 모듈(openCarePlusSheet)이 이미 판정한 처치 결과를 상태에 반영 */
  commitConditionTreatment(res) {
    if (!res || !res.ok) return res;
    const s = this.state;
    s.coins = Math.max(0, s.coins - (res.spentCoins || 0));
    s.totalSpent = (s.totalSpent || 0) + (res.spentCoins || 0);
    s.weekSpent = (s.weekSpent || 0) + (res.spentCoins || 0);
    if (res.statEffects && Object.keys(res.statEffects).length) this._applyStatDelta(res.statEffects);
    s.conditionLog = Array.isArray(s.conditionLog) ? s.conditionLog : [];
    if (res.cured && s.activeCondition === res.conditionId) {
      s.activeCondition = null;
      const last = s.conditionLog[s.conditionLog.length - 1];
      if (last && last.id === res.conditionId) last.cured = true;
    }
    this.save();
    return { ...res, activeCondition: s.activeCondition, coins: s.coins };
  }

  /** 상태이상 처치 — 모듈의 applyConditionTreatment 로 확률·비용 판정, 스탯 효과 반영 */
  treatCondition(conditionId, treatmentId) {
    const s = this.state;
    const res = applyConditionTreatment(conditionId, treatmentId, s.coins);
    if (!res.ok) return res;
    s.coins = Math.max(0, s.coins - (res.spentCoins || 0));
    s.totalSpent = (s.totalSpent || 0) + (res.spentCoins || 0);
    s.weekSpent = (s.weekSpent || 0) + (res.spentCoins || 0);
    if (res.statEffects && Object.keys(res.statEffects).length) this._applyStatDelta(res.statEffects);
    s.conditionLog = Array.isArray(s.conditionLog) ? s.conditionLog : [];
    if (res.cured && s.activeCondition === conditionId) {
      s.activeCondition = null;
      const last = s.conditionLog[s.conditionLog.length - 1];
      if (last && last.id === conditionId) last.cured = true;
    }
    this.save();
    return { ...res, activeCondition: s.activeCondition, coins: s.coins };
  }

  /* ---- 수제 간식 재료·공방 (snack_recipes_data.js) ---- */

  addIngredient(id, n = 1) {
    const s = this.state;
    s.snackIngredients = s.snackIngredients && typeof s.snackIngredients === 'object' ? s.snackIngredients : {};
    s.snackIngredients[id] = (s.snackIngredients[id] || 0) + n;
    return s.snackIngredients[id];
  }

  /** 탐험 지역에서 그 지역 findSpot 재료를 확률적으로 줍는다 */
  tryFindIngredient(nodeId, extraChance = 0) {
    const pool = getSnackIngredientsByNode(nodeId);
    if (!pool.length) return null;
    const chance = Math.min(0.95, INGREDIENT_FIND_CHANCE + extraChance);
    if (Math.random() > chance) return null;
    const ing = pool[Math.floor(Math.random() * pool.length)];
    this.addIngredient(ing.id, 1);
    return ing;
  }

  /** 레시피 제조 — 재료 2종을 1개씩 소모하고 보너스를 반영 */
  applyCraftedSnack(recipe) {
    if (!recipe) return { ok: false, reason: 'NO_RECIPE' };
    const s = this.state;
    const bonuses = recipe.bonuses || {};
    if (Object.keys(bonuses).length) this._applyStatDelta(bonuses);
    s.craftedSnacks = Array.isArray(s.craftedSnacks) ? s.craftedSnacks : [];
    s.craftedSnacks.push(recipe.id);
    s.snacksEaten = (s.snacksEaten || 0) + 1;
    // v4.3.1 — 수제 간식도 특식·간식 사용 횟수에 합산
    s.snackUsedCount = (Number(s.snackUsedCount) || 0) + 1;
    const fresh = evaluateAlbum(s);
    this.save();
    return { ok: true, recipe, newAlbum: fresh };
  }

  craftSnack(recipeId) {
    const s = this.state;
    const recipe = SNACK_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return { ok: false, reason: 'NO_RECIPE' };
    s.snackIngredients = s.snackIngredients && typeof s.snackIngredients === 'object' ? s.snackIngredients : {};
    for (const ing of recipe.ingredients) {
      if ((s.snackIngredients[ing] || 0) < 1) return { ok: false, reason: 'NO_INGREDIENT', missing: ing };
    }
    for (const ing of recipe.ingredients) s.snackIngredients[ing] -= 1;
    return this.applyCraftedSnack(recipe);
  }

  /* ---- 일일 출석 보상 (daily_bonus_data.js) ---- */

  dailyBonusClaimable() {
    return canClaimDailyBonus(this.state.dailyBonus || {});
  }

  claimDaily() {
    const s = this.state;
    const res = claimDailyBonus(s.dailyBonus || {}, new Date());
    if (!res.ok) return res;
    s.dailyBonus = res.nextState;
    const r = res.reward || {};
    if (r.coins) s.coins += r.coins;
    if (r.snackId) {
      const itemId = DAILY_SNACK_TO_ITEM[r.snackId] || 'churu';
      s.inventory[itemId] = (s.inventory[itemId] || 0) + (r.amount || 1);
    }
    this.save();
    return { ...res, applied: { coins: r.coins || 0, snackId: r.snackId || null } };
  }

  /* ---- 인앱 상점 모의 구매 미리보기 (iap_shop_data.js) ---- */

  buyIapMock(productOrId) {
    const s = this.state;
    const p = typeof productOrId === 'string' ? IAP_PRODUCTS.find((x) => x.id === productOrId) : productOrId;
    if (!p) return { ok: false, reason: 'NO_PRODUCT' };
    s.iapOwned = Array.isArray(s.iapOwned) ? s.iapOwned : [];
    if (p.oneTimePurchase && s.iapOwned.includes(p.id)) return { ok: false, reason: 'OWNED' };
    s.iapOwned.push(p.id);
    s.iapPurchases = Array.isArray(s.iapPurchases) ? s.iapPurchases : [];
    s.iapPurchases.push({ id: p.id, at: Date.now() });
    for (const it of p.items || []) {
      if (it.type === 'coins' || it.type === 'coins_bonus') s.coins += Number(it.amount) || 0;
      else if (it.type === 'item') s.inventory[it.id] = (s.inventory[it.id] || 0) + (Number(it.amount) || 1);
      else if (it.type === 'perk' && it.id === 'no_ads_forever') {
        s.iap.adFree = true;
      } else if (it.type === 'prop') {
        s.iapOwnedProps = Array.from(new Set([...(s.iapOwnedProps || []), it.id]));
      } else if (it.type === 'bgm') {
        s.unlockedBgm = Array.from(new Set([...(s.unlockedBgm || []), it.id]));
      }
    }
    this.save();
    return { ok: true, product: p, coins: s.coins, owned: [...s.iapOwned] };
  }

  iapProductsView() {
    return getAvailableIapProducts(this.state.iapOwned || []);
  }

  /* ---- 길냥이 친구 6종 (stray_friends_data.js) ---- */

  /** 탐험 중 그 지역의 길냥이 친구를 처음 만나거나 친밀도를 올린다 */
  tryMeetStrayFriend(nodeId, force = false) {
    const s = this.state;
    const friend = STRAY_FRIENDS.find((f) => f.homeLocation === nodeId);
    if (!friend) return null;
    s.strayFriends = s.strayFriends && typeof s.strayFriends === 'object' ? s.strayFriends : {};
    const cur = Number(s.strayFriends[friend.id] || 0);
    if (cur === 0) {
      if (!force && Math.random() > STRAY_MEET_CHANCE) return null;
      s.strayFriends[friend.id] = 1;
      s.strayMeetLog = Array.isArray(s.strayMeetLog) ? s.strayMeetLog : [];
      s.strayMeetLog.push({ id: friend.id, week: s.week });
      if (friend.firstMeetEpisode?.rewardStat) this._applyStatDelta(friend.firstMeetEpisode.rewardStat);
      return { friend, met: true, level: 1, episode: friend.firstMeetEpisode };
    }
    if (cur < 3 && (force || Math.random() < STRAY_MEET_CHANCE)) {
      s.strayFriends[friend.id] = cur + 1;
      return { friend, met: false, level: cur + 1 };
    }
    return null;
  }

  setCompanion(friendId) {
    const s = this.state;
    if (!friendId) {
      s.activeCompanion = null;
      this.save();
      return null;
    }
    const friend = STRAY_FRIENDS.find((f) => f.id === friendId);
    if (!friend) return null;
    const level = Number(s.strayFriends?.[friendId] || 0);
    if (level < (friend.bonuses.walkTogether.minAffinity || 3)) return null;
    s.activeCompanion = friendId;
    this.save();
    return friend;
  }

  /** 동반 산책 중인 친구의 walkTogether 효과 (없으면 null) */
  companionWalkBonus() {
    const s = this.state;
    if (!s.activeCompanion) return null;
    const friend = STRAY_FRIENDS.find((f) => f.id === s.activeCompanion);
    if (!friend) return null;
    const info = getFriendBonusEffects(friend.id, Number(s.strayFriends?.[friend.id] || 0));
    return info && info.walkTogetherActive ? { friend, effects: info.walkTogetherActive.effects } : null;
  }

  /* ---- 꾹꾹이 · 눈키스 (kneading_events_data.js) ---- */

  checkKneadingEvent(action) {
    const s = this.state;
    if (action !== 'pet' || s.ending || s.pendingKneading) return null;
    // v4.1.1 — 강제 서사 주당 최대 1회: 이번 주에 이미 서사가 열렸으면 꾹꾹이는 다음 자유로운 주로 미룬다
    if (!canTriggerForcedChain(s, s.week).allowed) return null;
    const ev = matchKneadingEvent(s, { action, stageId: this.stage.id, phase: this.phase, weather: s.weather });
    if (!ev) return null;
    s.pendingKneading = { id: ev.id, week: s.week };
    recordForcedChain(s, `kneading:${ev.id}`, s.week);
    return ev;
  }

  pendingKneadingEvent() {
    const p = this.state.pendingKneading;
    if (!p) return null;
    return KNEADING_EVENTS.find((e) => e.id === p.id) || null;
  }

  /** v2.4 P0-4 — 꾹꾹이·눈키스도 건너뛸 수 있다 (보상 없이 닫기) */
  skipKneading() {
    const s = this.state;
    if (!s.pendingKneading) return { ok: false, reason: 'NO_KNEADING' };
    s.pendingKneading = null;
    this.save();
    return { ok: true, skipped: true };
  }

  /** 꾹꾹이/눈키스 선택지 확정 — 효과·칭호·일기장·플래그 반영 */
  resolveKneading(choiceIndex = 0) {
    const s = this.state;
    const pending = s.pendingKneading;
    if (!pending) return { ok: false, reason: 'NO_KNEADING' };
    const ev = KNEADING_EVENTS.find((e) => e.id === pending.id) || null;
    if (!ev) {
      s.pendingKneading = null;
      return { ok: false, reason: 'NO_KNEADING' };
    }
    const choice = (ev.choices || [])[choiceIndex] || (ev.choices || [])[0];
    if (!choice) return { ok: false, reason: 'NO_CHOICE' };
    const before = { ...s.stats };
    if (choice.effects && Object.keys(choice.effects).length) this._applyStatDelta(choice.effects);
    for (const f of choice.addFlags || []) s.storyFlags[f] = true;
    let title = null;
    if (choice.grantTitle) title = this._addTitle({ id: `title_${ev.id}`, name: choice.grantTitle }, `꾹꾹이:${ev.title}`);
    if (choice.diaryEntry) {
      s.diaryEntries = Array.isArray(s.diaryEntries) ? s.diaryEntries : [];
      if (!s.diaryEntries.some((d) => d && d.id === choice.diaryEntry.id)) {
        s.diaryEntries.push({
          id: choice.diaryEntry.id,
          week: s.week,
          season: this.seasonId,
          title: choice.diaryEntry.title,
          text: choice.diaryEntry.text,
          mood: '💛',
          source: 'kneading',
        });
        if (s.diaryEntries.length > 60) s.diaryEntries = s.diaryEntries.slice(-60);
      }
    }
    s.kneadingLog = Array.isArray(s.kneadingLog) ? s.kneadingLog : [];
    s.kneadingLog.push({ id: ev.id, choice: choice.id, week: s.week });
    s.pendingKneading = null;
    const fresh = evaluateAlbum(s);
    this.save();
    return {
      ok: true,
      event: ev,
      choice,
      reply: choice.resultText,
      title,
      gained: Object.keys(s.stats).filter((k) => s.stats[k] !== before[k]),
      newAlbum: fresh,
    };
  }

  /* ---- 엔딩 후 자유 아지트 · 프로필 · 인연 수첩 · 크레딧 ---- */

  epilogueDialogue(trigger = 'pet') {
    return getEpilogueDialogue({ stats: this.state.stats }, trigger);
  }

  profileStats() {
    const s = this.state;
    const hi = s.miniGameHighScores || {};
    const best = Object.values(hi).reduce((m, v) => Math.max(m, Number(v) || 0), 0);
    const ach = (() => {
      try {
        return achievementStatus(s, this.meta).filter((a) => a.done).length;
      } catch (e) {
        return (s.achievementsUnlocked || []).length;
      }
    })();
    return {
      catName: s.catName,
      breed: s.breed,
      breedLabel: this.breed.label,
      avatarImg: `assets/sprites/${this.breed.sprite}_happy.webp`,
      week: s.week,
      growthStage: this.stage.label,
      petCount: s.tapCount || 0,
      exploreCount: s.outingCount || 0,
      locationVisits: s.placeVisits || {},
      minigameBestScore: best,
      minigamePlayCount: s.minigamePlays || 0,
      snacksEaten: s.snacksEaten || 0,
      albumUnlocked: (s.albumUnlocked || []).length,
      albumTotal: ALBUM_CATALOG.length,
      achievementsUnlocked: ach,
      achievementsTotal: resolveCollectionCounts().achievementTotal,
      rareSnapsUnlocked: (s.rareMomentsUnlocked || []).length,
      rareSnapsTotal: 12,
    };
  }

  creditsData() {
    const s = this.state;
    const labels = { fish: '골목길', conv: '편의점 앞', lot: '공터', roof: '기와지붕', vet: '뒷산 정자', teahouse: '한옥 찻집 앞', seaside: '바닷가 방파제' };
    let favKey = null;
    let favMax = 0;
    for (const [k, v] of Object.entries(s.placeVisits || {})) {
      if ((v || 0) > favMax) {
        favMax = v;
        favKey = k;
      }
    }
    const friendsMet = STRAY_FRIENDS.filter((f) => (s.strayFriends?.[f.id] || 0) > 0).map((f) => f.name);
    return {
      catName: s.catName,
      breedLabel: this.breed.label,
      week: s.week,
      favoriteLocation: favKey ? labels[favKey] || favKey : '아직 탐험 전',
      endingTitle: s.ending?.title || '영원한 아지트의 동반자',
      earnedTitles: (s.titles || []).map((t) => t.name),
      friendsMet,
    };
  }

  /** 설정 병합 + 오디오 볼륨 반영 */
  applySettings(settings = {}) {
    const s = this.state;
    s.settings = { ...(s.settings || {}), ...(settings || {}) };
    try {
      const audio = window.CM && window.CM.audio;
      if (audio) {
        if (typeof s.settings.bgmVolume === 'number') audio.bgmVolume = Math.max(0, Math.min(1, (s.settings.bgmVolume / 100) * 0.55));
        if (typeof s.settings.sfxVolume === 'number' && audio.master && audio.ctx) {
          audio.master.gain.value = audio.muted ? 0 : Math.max(0, Math.min(1, s.settings.sfxVolume / 100 * 0.9));
        }
      }
    } catch (e) {
      /* 오디오 미지원 무시 */
    }
    this.save();
    return s.settings;
  }

  /* ---------------------------------------------------------------- 주간 정산 */
  settleWeek() {
    const s = this.state;
    const coinLedger = { start: s.coins || 0, festival: 0, quests: 0, contest: 0, lateGame: 0, base: 0, upkeep: 0, capCut: 0, feedRecover: 0, total: 0, end: 0, items: [], ledgerDiff: 0 };
    const ledgerItems = [];
    // 남은 축제가 있으면 기본 선택지로 마무리 (정산이 막히지 않게)
    const coinsBeforeFestival = s.coins || 0;
    this._autoFinishFestival();
    coinLedger.festival = (s.coins || 0) - coinsBeforeFestival;
    if (coinLedger.festival) ledgerItems.push({ label: '축제 수입', amount: coinLedger.festival });
    // 조건형 확장 의뢰는 주간 마감 직전의 상태로 판정한다(체력·방문·지출 등)
    this._refreshSpecialQuests();
    const seasonNow = this.seasonId;
    // v3.0 — 이번 주 스케줄 실행 결과 스냅숏(주간 결산 카드에 표시) + 다음 주 해금 체크용
    const scheduleSummary = Array.isArray(s.scheduleLog) ? s.scheduleLog.map((l) => ({ ...l })) : [];
    // v3.5 — 후반(17~52주) 특별 주간 의뢰 진행 & 성장 단계 목표 달성 검사 (엽전 변동은 장부에 기록)
    const lateBeforeCoins = Number(s.coins) || 0;
    const lateProgress = evaluateLateGameWeekProgress(s, scheduleSummary.map((l) => l.activityId));
    const lateCoins = (Number(s.coins) || 0) - lateBeforeCoins;
    if (lateCoins) {
      ledgerItems.push({
        label: lateProgress.stageGoalCompleted ? '성장 목표·특별 의뢰 보상' : '특별 주간 의뢰 보상',
        amount: lateCoins,
      });
      coinLedger.lateGame = lateCoins;
    }
    // v3.1 — 지난주 3칸 편성을 자동 기억(다음 주 "직전 주 유지" 원탭 복원용)
    if (Array.isArray(s.scheduleSlots) && s.scheduleSlots.length === SCHEDULE_SLOT_COUNT) {
      rememberLastWeekSchedule(s, s.scheduleSlots);
    }
    const scheduleWasExecuted = !!s.scheduleExecuted;
    const unlockedBeforeWeek = getPmUnlockedMinigames(s.week).unlocked.length;
    const winter = seasonNow === 'winter';
    let lifeBalance = null;
    if (isBabyPrologueWeek(s.week)) {
      // 1~4주 아기 시절은 무수치 아기 돌봄 밸런스(기존 주간 자연 감소)를 유지한다
      const decayed = applyWeeklyCareDecay(
        { full: s.needs.full, clean: s.needs.clean, energy: s.mood, health: s.needs.health },
        { winter }
      );
      s.needs.full = decayed.full;
      s.needs.clean = decayed.clean;
      s.mood = decayed.energy;
      s.needs.health = decayed.health;
      s.stats.stamina = clamp(s.stats.stamina + (winter ? WEEKLY_CARE_DECAY.staminaRecoverWinter : WEEKLY_CARE_DECAY.staminaRecover));
    } else {
      // v3.3 P0-1 — 5주차 이후 생활 수치 100 포화 해소:
      //  · 스케줄 활동 소모는 applyScheduleSlot 에서 즉시 반영됨 → 여기서는 주간 기본 소모 + 결핍/방치 판정
      // v4.2.1 — 그 주에 스케줄(3칸)을 실행했거나 돌봄(🥣)을 1회라도 했으면 '스케줄 실행 주'로 보고 방치로 세지 않는다
      // v4.3.2 (M-6) — 정의(v33_life_stat_balance: 스케줄·돌봄·외출·미니게임)와 실제 판정을 일치시킨다:
      //          이번 주 외출(outingsWeek>0)이나 손맛 미니게임(weekMinigameCount>0)을 했어도 '무행동 주'가 아니다.
      const outingsThisWeek = Math.max(0, (s.outingCount || 0) - (s.weekOutingStart || 0));
      const actedThisWeek = !!scheduleWasExecuted || (Number(s.weekCareCount) || 0) > 0 || outingsThisWeek > 0 || (Number(s.weekMinigameCount) || 0) > 0;
      lifeBalance = applyV33WeeklyLifeBalance(s, [], { acted: actedThisWeek });
      s.mood = clamp((Number(s.mood) || 0) - 5, 0, 100);
      s.lifeEfficiencyMultiplier = lifeBalance.efficiencyMultiplier;
    }
    // 8차 — 빗질을 거른 주가 이어지면 털 뭉침 조건이 될 수 있다
    s.daysWithoutGroom = s.weekGroomed ? 0 : (s.daysWithoutGroom || 0) + 1;
    // 8차 — 챌린지 '극한 겨울 생존': 매주 추가 체력 소모
    const chalNow = s.challengeMode ? getChallengeModeById(s.challengeMode) : null;
    if (chalNow?.rules?.staminaDrainPerWeek) s.stats.stamina = clamp(s.stats.stamina - chalNow.rules.staminaDrainPerWeek);
    updateBadWeeks(this.state, seasonNow);

    // 9차 — 사료 자리 점유 버프: 매주 자동 배부름 +15 & 사료비 할인 실적 기록 후 주수 차감
    let territory = null;
    if (s.territoryBuff && s.territoryBuff.weeksLeft > 0) {
      const tb = s.territoryBuff;
      const eff = tb.weeklyEffect || {};
      const addFull = Math.max(0, Math.round(Number(eff.fullness) || 0));
      if (addFull) s.needs.full = clamp(s.needs.full + addFull);
      territory = {
        name: tb.name,
        fullness: addFull,
        foodCostDiscount: Math.max(0, Math.min(0.5, Number(eff.foodCostDiscount) || 0)),
        saved: Math.round(s.weekFoodSaved || 0),
      };
      tb.weeksLeft -= 1;
      territory.weeksLeft = tb.weeksLeft;
      if (tb.weeksLeft <= 0) {
        s.territoryBuff = null;
        territory.expired = true;
      }
    }
    // 9차 — 벨라의 '4주간 사료비 0엽전' 남은 주수 차감
    let freeFoodWeekUsed = false;
    if ((s.freeFoodWeeks || 0) > 0) {
      s.freeFoodWeeks -= 1;
      freeFoodWeekUsed = true;
    }

    // 주간 의뢰 보상 정산
    const rewards = [];
    const rewardMult = s.modifiers?.questRewardMultiplier || 1;
    for (const q of s.quests) {
      if (!q.done || q.claimed) continue;
      q.claimed = true;
      if (q.reward?.coins) {
        const gain = Math.round(q.reward.coins * rewardMult);
        s.coins += gain;
        coinLedger.quests += gain;
        q.creditedCoins = gain;
      }
      if (q.reward?.stat) this._applyStatDelta(q.reward.stat);
      if (q.reward?.npc) s.npcBond[q.reward.npc] = clamp((s.npcBond[q.reward.npc] || 0) + 2, 0, 20);
      rewards.push(q);
    }
    if (coinLedger.quests) ledgerItems.push({ label: '주간 의뢰 보상', amount: coinLedger.quests });

    // v3.0 — 계절 품평회(봄·여름·가을·겨울): 12·24·36·48주 결산 때 점수·등급·보상을 확정한다
    // v3.6 — 번개 건너뛰기만으로 진행한 주차는 최대 동상(bronze)까지만 인정
    let contestResult = null;
    const contestDef = contestForWeek(s.week);
    if (contestDef) {
      const skippedWeek = scheduleSummary.length > 0 && scheduleSummary.every((l) => !!l.skippedWithLightning);
      contestResult = evaluateContest(s, contestDef.season, { skippedWeek });
      contestResult.skippedWeek = skippedWeek;
      s.coins += contestResult.rewardCoins;
      coinLedger.contest = contestResult.rewardCoins;
      s.contestHistory = Array.isArray(s.contestHistory) ? s.contestHistory : [];
      s.contestHistory.push({
        id: contestResult.contestId,
        season: contestResult.season,
        week: s.week,
        rank: contestResult.rank,
        score: contestResult.score,
        rewardCoins: contestResult.rewardCoins,
        title: contestResult.title,
      });
      if (contestResult.titleReward) {
        s.titles = Array.isArray(s.titles) ? s.titles : [];
        if (!s.titles.some((t) => t.id === contestResult.titleReward.id)) {
          s.titles.push({ id: contestResult.titleReward.id, name: contestResult.titleReward.name, source: contestResult.title });
        }
      }
    }

    // 골목의 인심 — 탐험을 적게 해도 최소한의 사료값은 생긴다 (v2.5: 주간 기본 수입은 이 한 곳에서만)
    const baseAllowance = COIN_INCOME_TABLE.weeklyBaseAllowance;
    s.coins += baseAllowance;
    coinLedger.base = baseAllowance;
    if (baseAllowance) ledgerItems.push({ label: '골목의 인심', amount: baseAllowance });
    // v3.1 — 주간 사료·돌봄 유지비 + 4주마다 소모품 순환 정산 (동네인사/알바 중심 수입으로 관리 긴장감)
    const coinsBeforeUpkeep = Number(s.coins) || 0;
    const v31Econ = applyWeeklyEconomySettlement(
      s,
      scheduleSummary.map((l) => ({ coinsEarned: l.coinGain || 0 })),
      0,
      { deductOnly: true, applyFeed: true }
    );
    // v3.3 P1-2 — 표시/장부 일치: 유지비·상한(COIN_CAP)·하한(0) 보정을 모두 항목으로 기록한다
    const upkeepRaw = -Number(v31Econ.upkeepCost || 0);
    const upkeepActual = (Number(s.coins) || 0) - coinsBeforeUpkeep;
    const upkeepAdjust = upkeepActual - upkeepRaw;
    if (upkeepRaw) ledgerItems.push({ label: '주간 사료·돌봄비', amount: upkeepRaw });
    if (upkeepAdjust) {
      ledgerItems.push({
        label: upkeepAdjust < 0 ? `보유 엽전 상한(${COIN_CAP}) 보정` : '보유 엽전 하한(0) 보정',
        amount: upkeepAdjust,
      });
    }
    coinLedger.upkeep = upkeepRaw;
    coinLedger.capCut = v31Econ.capCut || 0;
    coinLedger.upkeepAdjust = upkeepAdjust;
    coinLedger.feedRecover = v31Econ.feedRecover;
    coinLedger.cleanRecover = v31Econ.cleanRecover;
    coinLedger.upkeepDetail = v31Econ.upkeep;
    // v4.11.1 — 결산 표기용 밥·물 Lv.2~3 보너스 수치(기본 22/18 + 보너스 = 최대 회복량) — 실제 적용값은 feedRecover/cleanRecover 그대로
    coinLedger.feedRecoverMax = v31Econ.feedRecoverBase;
    coinLedger.cleanRecoverMax = v31Econ.cleanRecoverBase;
    coinLedger.baseFeedRecover = v31Econ.baseFeedRecover;
    coinLedger.baseCleanRecover = v31Econ.baseCleanRecover;
    coinLedger.azitBowl = v31Econ.azitBowl || null;

    // v3.3 P1-2 — 모듈 settleWeeklyCoinsWithLedger 로 항목 합계 === 실제 엽전 잔액 변화(ledgerDiff === 0) 보장
    const actualEndBeforeLedger = Math.round(Number(s.coins) || 0);
    const ledgerStart = Math.round(Number(coinLedger.start) || 0);
    let reconciled = settleWeeklyCoinsWithLedger({ coins: ledgerStart }, ledgerItems);
    if (reconciled.afterCoins !== actualEndBeforeLedger) {
      // 누락된 변동이 있으면 숨기지 않고 명시적 항목으로 보정한다
      const hiddenDiff = actualEndBeforeLedger - reconciled.afterCoins;
      ledgerItems.push({ label: hiddenDiff > 0 ? '기타 수입' : '기타 차감', amount: hiddenDiff });
      reconciled = settleWeeklyCoinsWithLedger({ coins: ledgerStart }, ledgerItems);
    }
    s.coins = reconciled.afterCoins;
    coinLedger.items = reconciled.items;
    coinLedger.ledgerDiff = reconciled.ledgerDiff;
    coinLedger.end = s.coins;
    coinLedger.total = coinLedger.end - coinLedger.start;
    // v2.4 P0-4 — 정산 확인 1터치(평범한 한 주 6~8터치의 마지막 1개)
    recordCoreTouch(s, 'settle', s.week);

    const fresh = evaluateAlbum(s);

    s.history.push({
      week: s.week,
      season: seasonNow,
      stats: { ...s.stats },
      mood: s.mood,
      needs: { ...s.needs },
      coins: s.coins,
    });
    // 6차 배치 — 주간 결산 시 고양이 시점 한 줄 일기 자동 기록
    this._writeWeeklyDiary(seasonNow, s.week);

    // v2.3 — 주간 정산 멘트를 계절·날씨·기분/건강·주요 활동에 맞게 조합한다(매주 같은 문장 반복 방지)
    const outingsWeek = Math.max(0, (s.outingCount || 0) - (s.weekOutingStart || 0));
    let mainActivity = 'balanced';
    if (s.weekMinigameCount > 0 && s.weekMinigameCount >= Math.max(outingsWeek, Math.ceil((s.weekCareCount || 0) / 2))) mainActivity = 'minigame';
    else if (outingsWeek >= 2) mainActivity = (s.stats.wild || 0) > (s.stats.bond || 0) ? 'hunt' : 'explore';
    else if ((s.weekCareCount || 0) >= 2) mainActivity = 'rest';
    const settleMsg = buildWeeklySettleMessage(
      {
        season: seasonNow,
        weather: s.weather,
        mood: s.mood,
        fullness: s.needs.full,
        stats: s.stats,
        statusEffect: s.activeCondition || null,
      },
      {
        weatherId: s.specialWeather || s.weather,
        mainActivity,
        weekKind: (lifeBalance && lifeBalance.weekKind) || null,
        lastSettleMessage: s.lastSettleMessage || '',
      }
    );
    s.lastSettleMessage = settleMsg.text;

    // v4.2 — 살림 위기(파산·방치) 긴장: (엽전<=0 AND 배부름<=35) 또는 기본 사료·돌봄비 미납이 연속 3주면
    //        '다른 동네로 떠난 길냥이'(moved_away) 아련한 소문 엔딩 — 1·2주차는 회복 안내 경고만
    const unpaidBasicCare = (Number(v31Econ.before || 0) - Number(v31Econ.upkeepCost || 0) - Number(v31Econ.extraSpend || 0)) < 0;
    ensureHouseholdStrainState(s);
    const householdStrain = evaluateHouseholdStrain(s, { unpaidBasicCare });
    s.householdStrain = householdStrain.warning || { level: 'safe', streak: householdStrain.streak };
    if (householdStrain.warning) s.lastHouseholdStrainWarning = { ...householdStrain.warning };
    if (householdStrain.status === 'moved_away') {
      s.ending = buildMovedAwayEnding(s);
      s.ending.finalStats = endingStatsSnapshot(s);
      s.seenEndings = Array.from(new Set([...(s.seenEndings || []), s.ending.id]));
      s.consecutiveWorkCount = 0; // v4.3.2 — 완주 직후 자유 아지트에 피로 경고가 남지 않게 즉시 해제
      s.fsmState = LOOP_STATES.ENDING_SEQUENCE;
      if (!this._sim) {
        this.meta = recordEndingMeta(s, s.ending);
        // v4.0/v4.2 — 엔딩을 본 고양이를 graduatedCats에 영구 저장(다음 회차 전승 보너스·선배 방문의 근거)
        try {
          saveGraduatedCat({
            id: `cat_${s.createdAt || Date.now()}`,
            name: s.catName,
            breed: s.breed,
            breedLabel: this.breed.label,
            image: `assets/sprites/${this.breed.sprite}_happy.webp`,
            endingId: s.ending.id,
            endingTitle: s.ending.title,
            tone: this.trait === 'wild' ? 'wild' : this.trait === 'curious' ? 'curious' : 'cozy',
          });
        } catch (e) {
          /* 저장소 제한 무시 */
        }
        this._checkAchievements();
      }
      const movedAlbum = evaluateAlbum(s);
      this.save();
      return {
        ending: s.ending,
        rewards,
        newAlbum: fresh.concat(movedAlbum),
        weeks: s.week,
        challengeResult: s.challengeResult || null,
        territory,
        freeFoodWeeks: s.freeFoodWeeks || 0,
        settleMessage: settleMsg,
        coinLedger,
        lifeBalance,
        lifeHealthBranch: s.lifeEndingBranch || null,
        schedule: { executed: scheduleWasExecuted, slots: scheduleSummary },
        contest: contestResult ? { ...contestResult, week: s.week } : null,
        lateGame: { ...lateProgress, coins: lateCoins, activeWeeklyQuest: s.activeWeeklyQuest || null, pendingRivalTrial: s.pendingRivalTrial || null },
        newlyUnlockedMinigames: [],
        unlockedCount: unlockedBeforeWeek,
        householdStrain,
        movedAway: true,
      };
    }
    if (s.week >= s.maxWeeks) {
      // v3.3 — 생활 수치 방치/건강 상태 분기도 함께 기록한다(기존 judgeEnding 엔딩과 함께 방치 시 나쁜 엔딩으로 수렴)
      // v3.6 — 방치 루트 판정 기준을 명시적으로 계산해 이유에 함께 남긴다
      const neglectRoute = evaluateNeglectRouteV36(s);
      s.neglectRoute = neglectRoute;
      const lifeBranch = evaluateLifeHealthEndingBranch(s);
      s.lifeEndingBranch = lifeBranch.branch;
      s.ending = judgeEnding(s);
      if (lifeBranch.branch === 'neglected_weak_ending' && s.ending.kind !== 'bad') {
        const badDef = ENDINGS_TABLE?.bad_sick || null;
        if (badDef) {
          const neglectReasonText = {
            cumulative_neglect_10_weeks: '누적 방치 10주 이상',
            consecutive_unattended_3_weeks: '연속 방치 3주 이상',
            low_health_after_neglect: '방치 후 건강 35 미만',
            low_bond_after_neglect: '방치 후 유대감 20 미만',
          }[neglectRoute.reason] || '생활 수치 방치';
          s.ending = {
            id: 'bad_sick',
            title: badDef.title,
            line: badDef.line,
            hint: badDef.hint,
            kind: badDef.kind,
            reason: '생활 수치 방치로 건강이 무너진 채 1년이 지났다.',
            reasons: [neglectReasonText, `방치 ${s.neglectWeeks || 0}주`, `건강 ${Math.round(s.needs.health)}/100`],
          };
        }
      }
      // v4.2.1 — 엔딩 카드 숫자와 '왜 이 엔딩' 문구가 같은 스냅샷을 읽는다(단일 출처)
      s.ending.finalStats = s.ending.finalStats || endingStatsSnapshot(s);
      s.seenEndings = Array.from(new Set([...(s.seenEndings || []), s.ending.id]));
      s.consecutiveWorkCount = 0; // v4.3.2 — 52주 완주 직후 피로 경고 즉시 해제(자유 아지트 잔존 제거)
      s.fsmState = LOOP_STATES.ENDING_SEQUENCE;
      // 8차 — 다회차 챌린지 클리어 판정 (1회차 이후 선택한 모드)
      if (s.challengeMode) {
        const cmode = getChallengeModeById(s.challengeMode);
        if (cmode) {
          const cres = evaluateChallengeClear(cmode.id, {
            week: s.week,
            stats: s.stats,
            coinsSpent: s.totalSpent || 0,
            propsUsed: s.propsUsed || 0,
            endingId: s.ending.id,
          });
          s.challengeResult = { modeId: cmode.id, cleared: !!cres.cleared, reason: cres.reason || null };
          if (cres.cleared) {
            s.challengeCleared = Array.from(new Set([...(s.challengeCleared || []), cmode.id]));
            this._addTitle({ id: cmode.reward.goldTitleId, name: cmode.reward.goldTitleName }, `챌린지:${cmode.title}`);
          }
        }
      }
      // 누적 기록(회차 수·엔딩·품종·사건 도감) → 뉴게임+ 특전·업적의 근거
      if (!this._sim) {
        this.meta = recordEndingMeta(s, s.ending);
        // v4.0 — 엔딩을 본 고양이를 graduatedCats에 영구 저장(다음 회차 전승 보너스·선배 방문의 근거)
        try {
          saveGraduatedCat({
            id: `cat_${s.createdAt || Date.now()}`,
            name: s.catName,
            breed: s.breed,
            breedLabel: this.breed.label,
            image: `assets/sprites/${this.breed.sprite}_happy.webp`,
            endingId: s.ending.id,
            endingTitle: s.ending.title,
            tone: this.trait === 'wild' ? 'wild' : this.trait === 'curious' ? 'curious' : 'cozy',
          });
        } catch (e) {
          /* 저장소 제한 무시 */
        }
        if (s.challengeCleared?.length) {
          this.meta.challengeCleared = Array.from(new Set([...(this.meta.challengeCleared || []), ...s.challengeCleared]));
          try {
            localStorage.setItem('catmaker.v2.meta', JSON.stringify(this.meta));
          } catch (e) {
            /* 무시 */
          }
        }
        this._checkAchievements();
      }
      const endingAlbum = evaluateAlbum(s);
      this.save();
      return {
        ending: s.ending,
        rewards,
        newAlbum: fresh.concat(endingAlbum),
        weeks: s.week,
        challengeResult: s.challengeResult || null,
        territory,
        freeFoodWeeks: s.freeFoodWeeks || 0,
        settleMessage: settleMsg,
        coinLedger,
        lifeBalance,
        lifeHealthBranch: s.lifeEndingBranch || null,
        schedule: { executed: scheduleWasExecuted, slots: scheduleSummary },
        contest: contestResult ? { ...contestResult, week: s.week } : null,
        lateGame: { ...lateProgress, coins: lateCoins, activeWeeklyQuest: s.activeWeeklyQuest || null, pendingRivalTrial: s.pendingRivalTrial || null },
        newlyUnlockedMinigames: [],
        unlockedCount: unlockedBeforeWeek,
      };
    }

    const finishedWeek = s.week;
    // v2.5 — 주가 넘어가기 전에 이번 주 실제 터치 장부를 보관한다 (정산 카드의 '다음 주' 탭도 이 장부에 붙는다)
    {
      const pNow = ensureWeeklyPacingState(s, finishedWeek);
      s.lastWeekTouchSummary = {
        week: finishedWeek,
        actualTouches: Number(pNow.actualTouches) || 0,
        touchLog: Array.isArray(pNow.touchLog) ? pNow.touchLog.slice() : [],
        forcedChainCount: Number(pNow.forcedChainCount) || 0,
        skippedThisWeek: !!pNow.skippedThisWeek,
      };
      s.touchHistory = Array.isArray(s.touchHistory) ? s.touchHistory : [];
      s.touchHistory.push(JSON.parse(JSON.stringify(s.lastWeekTouchSummary)));
      if (s.touchHistory.length > 60) s.touchHistory = s.touchHistory.slice(-60);
    }
    s.week += 1;
    // v3.2 — 아기 시절(1~4주)을 정규 정산 경로로 지나 5주차가 되면 돌봄 성향으로 첫 스탯·기질을 부여한다
    if (s.week === 5 && !s.babyGraduated) {
      try {
        graduateBabyToJuvenile(s);
      } catch (err) {
        /* 아기 상태가 없는 옛 세이브 무시 */
      }
    }
    const started = this.beginWeek();
    // v3.0 — 다음 주에 새로 열리는 미니게임(4주 간격 순차 해금) + 계절 품평회 모달 대기
    const nextUnlockInfo = getPmUnlockedMinigames(s.week);
    // v4.2.1 — 강제 중단 주 1회: 새 주 슬롯이 비어 있을 때만 품평회 모달이 그 주의 1회를 차지한다.
    //          이미 컷신·축제·연속 서사·조우가 슬롯을 썼으면 품평회는 접힌 선택 보기(수첩·정산 접힘 목록)로 미룬다.
    if (contestResult) {
      const contestKey = `contest:${contestResult.contestId}`;
      const pNext = ensureWeeklyPacingState(s, s.week);
      if ((Number(pNext.forcedChainCount) || 0) < 1) {
        recordForcedChain(s, contestKey, s.week);
        s.pendingContest = { id: contestResult.contestId, season: contestResult.season, week: finishedWeek, result: contestResult };
      } else {
        s.pendingContest = null;
        this.archiveDeferredChronicle({
          id: contestKey,
          week: s.week,
          title: `${contestResult.emoji || '🏆'} ${contestResult.title} — ${contestResult.rank}`,
          body: `${contestResult.score}점 · 엽전 +${contestResult.rewardCoins} (정산 반영) · 이번 주 강제 화면 한도(주 1회)라 접힌 선택 보기로 미뤘어요.`,
        });
      }
    }
    // 7차 — 주간 정산(새 주를 시작하던 밤)에 가끔 꿈이 찾아온다 → 다음 날 아침 스탯 보너스
    const dream = this.rollDream('settle', DREAM_SETTLE_CHANCE);
    this.save();
    return {
      finishedWeek,
      nextWeek: s.week,
      rewards,
      newAlbum: fresh.concat(started.newAlbum || []),
      interstitial: !s.iap.adFree && finishedWeek % 4 === 0,
      cutscene: started.cutscene,
      chain: started.chain,
      dream,
      legendary: started.legendary || s.pendingLegendary || null,
      territory,
      freeFoodWeekUsed,
      freeFoodWeeks: s.freeFoodWeeks || 0,
      settleMessage: settleMsg,
      coinLedger,
      lifeBalance,
      finishedWeekTouches: s.lastWeekTouchSummary,
      schedule: { executed: scheduleWasExecuted, slots: scheduleSummary },
      contest: contestResult ? { ...contestResult, week: finishedWeek } : null,
      lateGame: { ...lateProgress, coins: lateCoins, activeWeeklyQuest: s.activeWeeklyQuest || null, pendingRivalTrial: s.pendingRivalTrial || null },
      newlyUnlockedMinigames: nextUnlockInfo.newlyUnlockedThisWeek,
      unlockedCount: nextUnlockInfo.unlocked.length,
      unlockedCountBefore: unlockedBeforeWeek,
      householdStrain,
    };
  }

  /** v2.5 — 정산 카드의 '다음 주' 원탭은 방금 마감한 주의 마지막 터치로 센다 */
  recordSettleNextTouch(finishedWeek, nextWeek) {
    const s = this.state;
    if (this._sim) return 0;
    const h = s.lastWeekTouchSummary;
    if (h && h.week === finishedWeek) {
      h.actualTouches = (Number(h.actualTouches) || 0) + 1;
      h.touchLog.push({ kind: 'settle_next', label: `week${nextWeek}`, week: finishedWeek });
      const hist = Array.isArray(s.touchHistory) ? s.touchHistory : [];
      const last = hist[hist.length - 1];
      if (last && last.week === finishedWeek) {
        last.actualTouches = h.actualTouches;
        last.touchLog = h.touchLog.slice();
      }
    }
    s.settleNextTouches = (s.settleNextTouches || 0) + 1;
    return h ? h.actualTouches : 0;
  }

  /* ---------------------------------------------------------------- 보상형 광고 자리 */
  grantAd(type) {
    // v2.5 — 광고 SDK 연동 전에는 어떤 보상도 지급하지 않고 정직하게 '준비 중'만 알린다
    // v4.11.1 — 단일 소스 상태의 sdkConnected(ready)로 판단 · 남은 횟수는 fsm 이 주당 3회로 제한
    if (type === 'coin') {
      const st = getRewardedAdButtonState(this.state);
      if (!st.ready) {
        return { ok: false, reason: 'AD_NOT_CONNECTED', ready: false, message: st.notice, label: st.label };
      }
      if (st.remaining <= 0) return { ok: false, reason: 'AD_COIN_LIMIT', used: st.used, limit: st.limit };
    }
    const res = super.grantRewardedAd(type);
    if (res.ok) this.save();
    return res;
  }

  /** v2.5 — 보상형 광고 버튼 상태 (미연동 단계: ready:false · '남은 n/3회 (곧 열려요)' · 지급 0) */
  adCoinInfo() {
    const st = getRewardedAdButtonState(this.state);
    return {
      ...st,
      reward: st.amount,
      left: st.remaining,
    };
  }

  /** v2.5 — 이번 주 실제 터치 장부 (QA 표·디버그) */
  weeklyTouchSummary() {
    const p = ensureWeeklyPacingState(this.state, this.state.week);
    return {
      week: p.week,
      actualTouches: p.actualTouches,
      touchLog: p.touchLog.slice(),
      core: { ...p.touches },
      forcedChainCount: p.forcedChainCount,
      skippedThisWeek: p.skippedThisWeek,
    };
  }

  /**
   * v2.6 P0 — 시뮬레이션용 반복 소비처 지출 (일반 플레이: 매주 사료·수제 간식 1개, 4주마다 계절 소모품, 격주 선물 키트)
   *      실제 유저가 상점 '🍲 상비' 탭에서 사서 바로 쓰는 흐름을 그대로 흔내 낸다.
   */
  simSpendRepeatConsumables() {
    const s = this.state;
    if (!s || s.ending) return 0;
    // "일반 플레이": 생활비 완충 70엽전을 남기고, 그 위로 쌓이는 여유분을 상점 '🍲 상비'에서 반복 소비한다
    const BUFFER = 62;
    let bought = 0;
    const price = (id) => shopPriceOf(id, s);
    const afford = (id, buffer = 0) => (s.coins || 0) >= price(id) + buffer;
    const buyUse = (id) => {
      if (!afford(id, BUFFER)) return false;
      const r = this.buyShopItem(id);
      if (!r.ok) return false;
      const u = this.useItem(id);
      bought += 1;
      return !!(u && u.ok);
    };
    const w = s.week || 1;
    const season = this.seasonId;
    // 0) 넉넉한 플레이어는 사료를 4개까지 상비한다 (반복 소비에 밀려 굶지 않게)
    let stocked = 0;
    while ((s.inventory.dryFood || 0) < 4 && (s.coins || 0) >= price('dryFood') && stocked < 4) {
      if (!this.buy('dryFood').ok) break;
      stocked += 1;
    }
    // 1) 4주마다 그 계절의 계절 소모품 (여름 38 · 겨울 42 · 봄·가을 36) — 완충 44엽전을 남길 때만
    if (w % 4 === 0) {
      const sid = season === 'summer' ? 'season_cool_pack' : season === 'winter' ? 'season_hot_pack' : 'season_shed_care';
      if (afford(sid, 40)) buyUse(sid);
    }
    // 2) 4주마다 이웃 선물 키트 (인연 +12 · 30엽전) — 완충 44엽전
    if (w % 4 === 2 && afford('neighbor_gift_kit', 44)) buyUse('neighbor_gift_kit');
    // 3) 6주마다 황태 수제 트릿(26) — 완충 46엽전
    if (w % 6 === 0 && afford('pollack_treat', 46)) buyUse('pollack_treat');
    // 4) 여유가 생길 때마다 상비 간식 (영양 사료 22 ↔ 수제 참치 츄르 16) 최대 2개
    for (let i = 0; i < 2; i += 1) {
      const id = (w + i) % 2 === 0 ? 'nutritious_food' : 'handmade_churu';
      if (!buyUse(id)) break;
    }
    return bought;
  }

  /** v2.4 P1-1 — 시뮬레이션용: 여유가 있으면 선택적 지출처(프레임·소품·특별 간식)를 사 모은다 */
  simSpendOptionalSinks() {
    const s = this.state;
    if (!s || s.ending) return 0;
    let bought = 0;
    const items = Object.values(SHOP_CATALOG)
      .filter((d) => d.source !== 'goods')
      .sort((a, b) => shopPriceOf(a.id, s) - shopPriceOf(b.id, s));
    for (let pass = 0; pass < 3; pass += 1) {
      let picked = null;
      for (const d of items) {
        const price = shopPriceOf(d.id, s);
        if (s.coins < price) continue;
        if (d.oneTime && isItemOwned(d.id, s)) continue;
        if (!d.oneTime && d.source === 'extra' && (s.inventory[d.id] || 0) >= 1) continue;
        picked = d;
        break;
      }
      if (!picked) break;
      const res = this.buyShopItem(picked.id);
      if (!res.ok) break;
      bought += 1;
    }
    return bought;
  }

  /**
   * 52주 자동 시뮬레이션(검증·밸런스 튜닝용) — 화면 없이 엔진만 돌린다.
   * strategy 는 사람의 플레이 스타일을 흉내 낸다. 12종 엔딩 밸런스는 이걸로 측정한다.
   *   'balanced' 집+동네 고루 · 'home' 집돌봄만 · 'explore' 탐험 위주 · 'wild' 야생 돌파
   *   'npc_vet' · 'npc_fish' · 'npc_conv' · 'npc_roof' · 'npc_lot' 특정 인연 집중
   *   'neglect' 방치
   */
  simulate({ weeks = 52, strategy = 'balanced' } = {}) {
    // 시뮬레이션은 누적 기록(메타)·저장소를 건드리지 않는다
    this._sim = true;
    const style = SIM_STYLES[strategy] || SIM_STYLES.balanced;
    const log = [];
    let guard = 0;
    const rotateSeed = Math.floor(Math.random() * 5);
    let visitIdx = 0;

    while (!this.finished && guard < weeks * 12) {
      guard += 1;
      const s = this.state;
      const cut = cutsceneFor(s, this.meta);
      if (cut && !s.seenCutscenes.includes(cut)) {
        s.seenCutscenes.push(cut);
        log.push({ week: s.week, cutscene: cut });
      }
      // 8차 — 꾹꾹이/눈키스 대기 이벤트는 첫 선택지로 자동 해소
      if (s.pendingKneading) {
        const pk = this.pendingKneadingEvent();
        this.resolveKneading(0);
        log.push({ week: s.week, kneading: pk && pk.id });
        continue;
      }
      // 7차 — 고양이의 꿈: 정산·휴식으로 대기 중인 꿈 선택지를 자동으로 고른다
      if (s.pendingDream) {
        const dream = this.pendingDreamEvent();
        const idx = style.dreamChoice === 'last' ? Math.max(0, (dream && dream.choices ? dream.choices.length : 1) - 1) : this._dreamChoiceFor(style, dream);
        this.resolveDream(idx);
        log.push({ week: s.week, dream: dream && dream.id, choice: idx });
        continue;
      }
      // 9차 — 전설의 고양이 조우: 밸런스 보호를 위해 스탯 축을 크게 흔들지 않는 선택(특훈/ 귀족 사료)으로 자동 해소
      if (s.pendingLegendary) {
        const enc = s.pendingLegendary.encounter;
        let choiceId = null;
        if (enc && enc.id === 'silver_mane') choiceId = 'veteran_training';
        else if (enc && enc.id === 'bella' && (s.coins || 0) >= 50) choiceId = 'royal_feast';
        if (choiceId) {
          this.resolveLegendary(choiceId);
          log.push({ week: s.week, legendary: enc.id, choice: choiceId });
        } else {
          this.dismissLegendary();
          log.push({ week: s.week, legendary: enc && enc.id, choice: 'leave' });
        }
        continue;
      }
      // 6차 배치 — 4계절 축제: 열린 주에는 선택지를 하나씩 골라 단계를 진행
      if (s.pendingFestival || s.activeFestival) {
        if (!s.activeFestival) this.startFestival();
        const info = this.festivalInfo();
        if (info) {
          const choices = info.stageDef.choices || [];
          const choice = style.festivalChoice === 'last' ? choices[choices.length - 1] : choices[0];
          const fres = this.resolveFestival(choice.id);
          log.push({ week: s.week, festival: info.festival.id, stage: info.stageDef.stage, choice: choice.id });
          if (fres && fres.finished) log.push({ week: s.week, festivalDone: info.festival.id, title: fres.reward?.title?.name || null });
        } else {
          s.pendingFestival = null;
          s.activeFestival = null;
        }
        continue;
      }
      // 6차 배치 — 계절 평가전 라이벌: 스탯이 목표를 넘으면 그 주에 자동 도전
      {
        const rival = getRivalBySeason(this.seasonId);
        if (rival && !(s.rivalDefeated || []).includes(rival.id)) {
          const ev = evaluateRivalMatch(rival, s.stats);
          if (ev.passed) {
            const rr = this.challengeRival();
            if (rr.ok && rr.passed) log.push({ week: s.week, rival: rival.id, title: rival.rewardTitle?.name || null });
          }
        }
      }
      // v3.5 — 후반 라이벌 평가전: 승리 조건을 충족한 평가전만 자동 도전 (엔딩 분기 보호)
      if (s.pendingRivalTrial) {
        const pv = previewRivalTrial(s, s.pendingRivalTrial.id);
        if (pv.ok && pv.canWin) {
          const tr = this.challengeRivalTrial(s.pendingRivalTrial.id);
          if (tr.ok) log.push({ week: s.week, rivalTrial: tr.trialId, won: tr.won });
        }
      }
      if (s.pendingChain) {
        const chain = this.chainOf(s.pendingChain.chainId);
        const step = chain ? chain.steps.find((x) => x.id === s.pendingChain.stepId) : null;
        const chainMode = style.chainChoice || style.choice;
        const idx = chainMode === 'wildest' ? this._wildestChoice(step) : pickSimChoice(step, chainMode);
        this.resolveChain(idx);
        log.push({ week: s.week, chain: chain?.chainTitle, step: s.pendingChain?.stepId });
        continue;
      }
      if (style.care !== 'none' && (s.inventory.dryFood || 0) < 2 && s.coins >= shopPriceOf('dryFood', s)) this.buy('dryFood');

      if (s.ap > 0) {
        // 돌봄 — 스타일별로 챙기는 범위가 다르다 (v2.4: 기능성 돌봄은 주당 3회 예산 안에서 가장 급한 것부터)
        const care = SIM_CARE[style.care];
        if (care) {
          const wc = ensureWeeklyCare(s);
          // ① 체력이 바닥에 가까우면 낮잠(AP 1)으로 먼저 채운다
          // v2.4 — 겨울에는 체력 소모(탐험 3회≈18)가 회복(+8)을 넘으므로 미리 낮잠으로 채운다 (한파 엔딩 방지)
          const napThreshold = s.seasonId === 'winter' ? Math.min(60, care.nap * 2) : Math.min(20, care.nap);
          if (care.nap && s.stats.stamina < napThreshold && s.ap > 0 && wc.functionalCount < WEEKLY_FUNCTIONAL_CARE_LIMIT) {
            this.care('nap');
          }
          // ② 남은 예산 안에서 배부름→청결 순으로 기능성 돌봄
          for (let k = 0; k < 3 && wc.functionalCount < WEEKLY_FUNCTIONAL_CARE_LIMIT; k++) {
            if (care.feed && s.needs.full < care.feed) {
              if ((s.inventory.dryFood || 0) <= 0 && s.coins >= shopPriceOf('dryFood', s)) this.buy('dryFood');
              if ((s.inventory.dryFood || 0) > 0) {
                this.care('feed');
                continue;
              }
            }
            if (care.groom && s.needs.clean < care.groom) {
              this.care('groom');
              continue;
            }
            break;
          }
          // ③ 쓰다듬기 — 무제한 반응(수치 효과는 주 3회까지)
          if (care.pet && s.mood < care.pet) this.care('pet');
        }
        // 손맛 놀이(미니게임)를 즐기는 스타일 — 앨범·평가에 반영 (주 1회)
        if (style.minigame && (s.minigamePlays || 0) < s.week) {
          const kinds = Object.keys(MINIGAME_REWARD_TABLE);
          this.finishMinigame(kinds[s.week % kinds.length], '대성공');
        }
        // 탐험
        const nodeId = simNodeFor(this, style, rotateSeed, visitIdx);
        visitIdx += 1;
        // v2.4 — 겨울에 체력이 낮으면 무리해서 나가지 않고 아지트에서 쉰다 (한파 엔딩 방지)
        const winterRest = care && care.nap && s.seasonId === 'winter' && s.stats.stamina < 30;
        if (!nodeId || s.ap <= 0 || winterRest) {
          s.ap = 0; // 이번 주 마감
        } else {
          const res = this.explore(nodeId);
          if (res.ok && s.activeEvent) {
            const ev = s.activeEvent;
            const idx = style.choice === 'wildest' ? this._wildestChoice(ev) : pickSimChoice(ev, style.choice);
            this.resolveEvent(idx);
          } else {
            s.ap = 0;
          }
        }
      } else {
        const settled = this.settleWeek();
        log.push({ week: settled.finishedWeek || settled.weeks, ending: settled.ending?.id });
        if (settled.ending) break;
        // v2.4 P1-1 — 선택적 지출처(프레임·소품·특별 간식)를 사 모으는 스타일
        if (style.shopSink) this.simSpendOptionalSinks();
        // v2.6 — 엽전 반복 소비처(영양 사료·수제 간식·계절 소모품·선물 키트)를 사서 바로 쓰는 스타일
        if (style.repeatSink) this.simSpendRepeatConsumables();
      }
      // 체력이 바닥나면 낮잠
      const napAt = SIM_CARE[style.care] ? SIM_CARE[style.care].nap : 0;
      const napThreshold2 = s.seasonId === 'winter' ? Math.min(60, napAt * 2) : Math.min(20, napAt);
      if (napAt && s.stats.stamina < napThreshold2 && s.ap > 0) this.care('nap');
    }
    return { ending: this.state.ending, log };
  }
}

/* 순환 참조를 피하기 위한 작은 우회 (story_chains 는 기존 5세트 + 확장 3세트) */
function requireChains() {
  return STORY_EVENT_CHAINS;
}

/* ---------------------------------------------------------------- 시뮬레이션 스타일 */

/** 사람의 플레이 스타일 → 자동 시뮬레이션 규칙 */
export const SIM_STYLES = {
  balanced: { care: 'full', explore: 'rotate', choice: 'safe', chainChoice: 'wildest', minigame: false },
  home: { care: 'full', explore: 'none', choice: 'safe', minigame: false },
  explore: { care: 'active', explore: 'rotate', choice: 'safe', chainChoice: 'wildest', minigame: true },
  wild: { care: 'active', explore: 'vacant_lot', choice: 'wildest', minigame: false },
  npc_fish: { care: 'full', explore: 'alley', choice: 'flag:FISH_SHOP_HELPER', minigame: false },
  npc_conv: { care: 'full', explore: 'convenience', choice: 'flag:MINJI_COMFORTED', chainChoice: 'minji_decline', minigame: false },
  npc_vet: { care: 'full', explore: ['mountain_pavilion', 'mountain_pavilion', 'vacant_lot'], choice: 'flag:VET_PARTNER', minigame: false },
  npc_roof: { care: 'active', explore: ['tiled_roof', 'tiled_roof', 'vacant_lot'], choice: 'flag:ROOF_PATROL_ALLY', chainChoice: 'safe_no_minji', minigame: false },
  npc_lot: { care: 'active', explore: ['vacant_lot', 'vacant_lot', 'vacant_lot', 'teahouse'], choice: 'wildest', chainChoice: 'flag:FATHER_CLUE_FOUND', minigame: false },
  minji_home: { care: 'full', explore: 'convenience', choice: 'flag:MINJI_COMFORTED', chainChoice: 'minji_home', minigame: false },
  reckless: { care: 'nonap', explore: 'rotate', choice: 'wildest', minigame: false },
  collector: { care: 'active', explore: 'rotate', choice: 'safe', chainChoice: 'flag:FATHER_CLUE_DISMISSED', minigame: true },
  shopper: { care: 'active', explore: 'rotate', choice: 'safe', chainChoice: 'wildest', minigame: true, shopSink: true },
  // v2.6 — 일반 플레이(반복 소비처 지출 포함): 균형 루프 + 상점 '🍲 상비' 반복 구매
  repeat: { care: 'full', explore: 'rotate', choice: 'safe', chainChoice: 'wildest', minigame: false, repeatSink: true },
  sickly: { care: 'feed', explore: 'none', choice: 'safe', minigame: false },
  neglect: { care: 'none', explore: 'none', choice: 'safe', minigame: false },
};

/** 스타일별 돌봄 기준선 (null = 돌봄 없음) */
export const SIM_CARE = {
  full: { feed: 62, groom: 55, pet: 58, nap: 28 },
  active: { feed: 62, groom: 50, pet: 45, nap: 20 },
  nonap: { feed: 62, groom: 50, pet: 45, nap: 0 },
  light: { feed: 38, groom: 0, pet: 0, nap: 10 },
  feed: { feed: 72, groom: 0, pet: 0, nap: 0 },
  none: null,
};

/** 선택지 고르기 — 'safe'(첫 번째) · 'wildest' · 'flag:FLAG_NAME' */
function pickSimChoice(holder, mode = 'safe') {
  const choices = (holder && holder.choices) || [];
  if (!choices.length) return 0;
  const stepId = String((holder && holder.id) || '');
  const isMinjiChain = stepId.startsWith('CHAIN_3');
  if (mode === 'minji_home' || mode === 'minji_decline') {
    // v2.3 — 민지 체인: 신뢰 → 위로 → (수락 | 거절) 플래그를 차례로 고른다
    if (isMinjiChain) {
      const wanted = mode === 'minji_home'
        ? ['ENDING_BONUS_MINJI_HOME', 'MINJI_COMFORTED', 'MINJI_TRUSTED']
        : ['MINJI_LIFELONG_FRIEND', 'MINJI_COMFORTED', 'MINJI_TRUSTED'];
      for (const flag of wanted) {
        const i = choices.findIndex((c) => c && c.setFlag === flag);
        if (i >= 0) return i;
      }
    }
    return pickSimChoice(holder, 'wildest');
  }
  if (mode === 'safe_no_minji') {
    // 다른 체인은 safe(첫 선택), 민지 체인은 민지와 얕게 지나가는 선택(거절 루트)으로 빠진다
    if (isMinjiChain) {
      const i = choices.findIndex((c) => c && (c.setFlag === 'MINJI_SHY_ONLY' || c.setFlag === 'MINJI_LIFELONG_FRIEND'));
      if (i >= 0) return i;
    }
    return 0;
  }
  if (typeof mode === 'string' && mode.startsWith('flag:')) {
    const flag = mode.slice(5);
    const i = choices.findIndex((c) => c && c.setFlag === flag);
    if (i >= 0) return i;
    // 그 플래그 선택지가 없는 이벤트는 가장 과감한 선택으로 간다
    return pickSimChoice(holder, 'wildest');
  }
  if (mode === 'wildest') {
    // v2.3 — flag: 대체 경로가 실제로 가장 과감한 선택을 고르도록 wildest 분기를 구현한다
    let best = 0;
    let bestWild = -1;
    choices.forEach((c, i) => {
      const w = (c && c.statDelta && c.statDelta.wild) || (c && c.wild) || 0;
      if (w > bestWild) {
        bestWild = w;
        best = i;
      }
    });
    return best;
  }
  if (mode === 'bond') {
    let best = 0;
    let bestBond = -1;
    choices.forEach((c, i) => {
      const b = (c && c.statDelta && c.statDelta.bond) || 0;
      if (b > bestBond) {
        bestBond = b;
        best = i;
      }
    });
    return best;
  }
  return 0;
}

/** 스타일에 맞는 다음 방문 지역 — 열리지 않은 지역이면 null(그 주는 마감) */
function simNodeFor(engine, style, rotateSeed = 0, visitIdx = 0) {
  const nodes = engine.nodes();
  if (!nodes.length || style.explore === 'none') return null;
  if (Array.isArray(style.explore)) {
    const id = style.explore[visitIdx % style.explore.length];
    return nodes.find((n) => n.id === id)?.id || null;
  }
  if (style.explore !== 'rotate') {
    return nodes.find((n) => n.id === style.explore)?.id || null;
  }
  const visits = engine.state.placeVisits || {};
  const score = (n) => (visits[n.place] || 0) * 10 + ((n.id.length + rotateSeed) % 5);
  return [...nodes].sort((a, b) => score(a) - score(b))[0].id;
}

export { LOOP_STATES };
export default Engine;
