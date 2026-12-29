// v3.6 — 이름 기본값 '나비' 하드코딩 제거 (cat_name_guard_v36 이 잠근 이름을 읽는다)
import { readCurrentCatName } from './cat_name_guard_v36.js';
// v4.11.1 — 보상형 광고 지급량·주당 제한을 단일 소스(COIN_INCOME_TABLE)와 연결 (값 25·3 그대로)
import { COIN_INCOME_TABLE } from './coin_economy_rebalance.js';
export const AD_COIN_REWARD = COIN_INCOME_TABLE.rewardedAdAmount; // v2.2 — 보상형 광고 1회 엽전 보상
export const AD_COIN_WEEKLY_LIMIT = COIN_INCOME_TABLE.rewardedAdWeeklyCap; // 주 3회까지
// game_loop_fsm.js — 9점대 코어 루프 상태머신 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커〉 9점대 코어 루프 상태머신
 * - 직전 전달한 STORY_EVENT_CHAINS / CUTSCENE_DATA 와 동일한 stats & storyFlags 구조 사용
 */
export const LOOP_STATES = Object.freeze({
  WEEK_OPENING: "WEEK_OPENING",       // 주간 날씨·계절·의뢰 갱신 + (해당 시) 컷신/스토리 체인 트리거
  HOME_CARE: "HOME_CARE",             // 아지트 실시간 돌봄 허브 (쓰다듬기/밥/소품/휴식)
  TOWN_MAP: "TOWN_MAP",               // 동네 지도 노드 선택 화면
  EXPLORE_EVENT: "EXPLORE_EVENT",     // 지역 탐험 인카운터 / 선택지 처리
  CUTSCENE_PLAY: "CUTSCENE_PLAY",     // 비주얼 노벨 컷신 재생
  WEEK_SETTLE: "WEEK_SETTLE",         // 주간 정산 (성장 체크, 의뢰 보상, 4주 주기 전면 광고)
  ENDING_SEQUENCE: "ENDING_SEQUENCE"  // 52주차 완료 시 12종 엔딩 판정
});

export const TIME_PHASES = ["morning", "afternoon", "night"];
export const WEATHERS = ["sunny", "cloudy", "rainy", "snowy"];

export class GameLoopStateMachine {
  constructor(initialState = {}) {
    this.state = {
      week: 1,
      maxWeeks: 52,
      phaseIndex: 0, // 0: morning, 1: afternoon, 2: night
      weather: "sunny",
      ap: 3,
      maxAp: 3,
      catBreed: initialState.catBreed || "cheese_tabby",
      catName: initialState.catName || readCurrentCatName(initialState) || "",
      stats: {
        obedience: 10,
        wild: 10,
        curiosity: 10,
        bond: 10,
        stamina: 80,
        ...(initialState.stats || {})
      },
      mood: 70,               // 0~100 (아지트 실시간 돌봄으로 상승, 높은 기분 시 탐험 대성공 확률↑)
      homeCareBonusLeft: 3,   // 주당 스탯 반영 가능한 아지트 교감 횟수
      storyFlags: { ...(initialState.storyFlags || {}) },
      inventory: {
        dryFood: 3,
        churu: 1,
        ...(initialState.inventory || {})
      },
      albumUnlocked: new Set(initialState.albumUnlocked || []),
      weeklyQuests: [],
      visitedNodesThisWeek: new Set(),
      iap: {
        adFree: false,
        ...(initialState.iap || {})
      },
      rewardedAdUsedThisWeek: {
        extraAp: false,
        staminaRecover: false
      },
      fsmState: LOOP_STATES.WEEK_OPENING,
      pendingCutsceneId: null,
      activeEvent: null
    };
  }

  getSeason() {
    const w = this.state.week;
    if (w <= 13) return "spring";
    if (w <= 26) return "summer";
    if (w <= 39) return "autumn";
    return "winter";
  }

  getGrowthStage() {
    const w = this.state.week;
    if (w <= 16) return "kitten";
    if (w <= 34) return "juvenile";
    return "adult";
  }

  getTimeOfDay() {
    return TIME_PHASES[this.state.phaseIndex] || "night";
  }

  // 1) 주차 시작: 날씨·의뢰 세팅 및 고정 컷신/연속 서사 체크
  startWeek({ questGenerator, cutsceneChecker, chainChecker }) {
    this.state.phaseIndex = 0;
    this.state.ap = this.state.maxAp;
    this.state.homeCareBonusLeft = 3;
    this.state.visitedNodesThisWeek.clear();
    this.state.rewardedAdUsedThisWeek = { extraAp: false, staminaRecover: false };
    this.state.weather = this._rollSeasonWeather(this.getSeason());

    // 주간 의뢰 2~3개 생성
    this.state.weeklyQuests = questGenerator
      ? questGenerator(this.state.week, this.getSeason(), this.state.storyFlags)
      : [];

    // 컷신 조건 우선 확인 (예: 1주 첫 만남, 38주 평가전 직전, 52주 마지막 밤 등)
    const cutsceneId = cutsceneChecker ? cutsceneChecker(this.state) : null;
    if (cutsceneId) {
      this.state.pendingCutsceneId = cutsceneId;
      this.state.fsmState = LOOP_STATES.CUTSCENE_PLAY;
      return { transition: LOOP_STATES.CUTSCENE_PLAY, cutsceneId };
    }

    // 연속 서사 체인 확인
    const chainEvent = chainChecker ? chainChecker(this.state) : null;
    if (chainEvent) {
      this.state.activeEvent = chainEvent;
      this.state.fsmState = LOOP_STATES.EXPLORE_EVENT;
      return { transition: LOOP_STATES.EXPLORE_EVENT, event: chainEvent };
    }

    this.state.fsmState = LOOP_STATES.HOME_CARE;
    return { transition: LOOP_STATES.HOME_CARE };
  }

  // 2) 아지트 실시간 상호작용 (쓰다듬기, 간식, 휴식)
  performHomeCare(actionType, itemKey = null) {
    if (this.state.fsmState !== LOOP_STATES.HOME_CARE) {
      throw new Error("HOME_CARE 상태에서만 호출할 수 있습니다.");
    }

    let delta = { bond: 1 };
    if (actionType === "pet") {
      this.state.mood = Math.min(100, this.state.mood + 8);
      delta = { bond: 4, obedience: 2 };
    } else if (actionType === "play_toy") {
      this.state.mood = Math.min(100, this.state.mood + 10);
      this.state.stats.stamina = Math.max(0, this.state.stats.stamina - 4);
      delta = { curiosity: 4, wild: 2 };
    } else if (actionType === "feed" && itemKey && this.state.inventory[itemKey] > 0) {
      this.state.inventory[itemKey] -= 1;
      const heal = itemKey === "churu" ? 25 : 12;
      this.state.stats.stamina = Math.min(100, this.state.stats.stamina + heal);
      this.state.mood = Math.min(100, this.state.mood + 12);
      delta = { bond: itemKey === "churu" ? 8 : 4 };
    } else if (actionType === "nap") {
      // 아지트 휴식은 AP 1 소모하여 체력 대폭 회복
      if (this.state.ap <= 0) return { ok: false, reason: "NO_AP" };
      this.state.ap -= 1;
      this.state.phaseIndex = Math.min(2, this.state.phaseIndex + 1);
      this.state.stats.stamina = Math.min(100, this.state.stats.stamina + 35);
      return this._afterApConsumed({ ok: true, action: "nap" });
    }

    if (this.state.homeCareBonusLeft > 0) {
      this._applyStatDelta(delta);
      this.state.homeCareBonusLeft -= 1;
    }
    return { ok: true, mood: this.state.mood, homeCareBonusLeft: this.state.homeCareBonusLeft };
  }

  // 3) 동네 지도 이동 & 탐험 시작
  openTownMap() {
    this.state.fsmState = LOOP_STATES.TOWN_MAP;
    return { transition: LOOP_STATES.TOWN_MAP, timeOfDay: this.getTimeOfDay(), ap: this.state.ap };
  }

  exploreNode(nodeId, eventResolver) {
    if (this.state.ap <= 0) return { ok: false, reason: "NO_AP" };

    this.state.ap -= 1;
    this.state.stats.stamina = Math.max(0, this.state.stats.stamina - 10);
    this.state.visitedNodesThisWeek.add(nodeId);

    const event = eventResolver(nodeId, {
      week: this.state.week,
      season: this.getSeason(),
      timeOfDay: this.getTimeOfDay(),
      weather: this.state.weather,
      bond: this.state.stats.bond,
      storyFlags: this.state.storyFlags,
      mood: this.state.mood
    });

    this.state.activeEvent = event;
    this.state.fsmState = LOOP_STATES.EXPLORE_EVENT;
    return { ok: true, event };
  }

  // 4) 인카운터 선택지 확정
  resolveExploreChoice(choiceIndex) {
    const event = this.state.activeEvent;
    if (!event) return null;

    const choice = event.choices ? event.choices[choiceIndex] : null;
    if (choice) {
      if (choice.statDelta) this._applyStatDelta(choice.statDelta);
      if (choice.setFlag) this.state.storyFlags[choice.setFlag] = true;
      if (choice.giveItem) {
        this.state.inventory[choice.giveItem] = (this.state.inventory[choice.giveItem] || 0) + 1;
      }
      if (choice.unlockAlbum) this.state.albumUnlocked.add(choice.unlockAlbum);
    } else if (event.reward) {
      // 숨겨진 아이템 등 단일 보상형
      if (event.reward.statDelta) this._applyStatDelta(event.reward.statDelta);
      if (event.reward.giveItem) {
        this.state.inventory[event.reward.giveItem] = (this.state.inventory[event.reward.giveItem] || 0) + 1;
      }
      if (event.reward.unlockAlbum) this.state.albumUnlocked.add(event.reward.unlockAlbum);
    }

    this.state.activeEvent = null;
    this.state.phaseIndex = Math.min(2, this.state.phaseIndex + 1);
    return this._afterApConsumed({ ok: true, choice });
  }

  // 5) 보상형 광고 훅 (AP 추가 또는 체력 긴급 회복 · v2.2 엽전 +25)
  grantRewardedAd(rewardType) {
    if (rewardType === "extra_ap" && !this.state.rewardedAdUsedThisWeek.extraAp) {
      this.state.rewardedAdUsedThisWeek.extraAp = true;
      this.state.ap += 1;
      return { ok: true, ap: this.state.ap };
    }
    if (rewardType === "stamina_recover" && !this.state.rewardedAdUsedThisWeek.staminaRecover) {
      this.state.rewardedAdUsedThisWeek.staminaRecover = true;
      this.state.stats.stamina = Math.min(100, this.state.stats.stamina + 40);
      return { ok: true, stamina: this.state.stats.stamina };
    }
    // v2.2 — 엽전 +25 (주 3회까지, 주가 바뀌면 다시 찬다)
    if (rewardType === "coin") {
      const ad = this.state.rewardedAd || (this.state.rewardedAd = { extraAp: false, staminaRecover: false, coin: 0 });
      const used = Number(ad.coin) || 0;
      if (used >= AD_COIN_WEEKLY_LIMIT) {
        return { ok: false, reason: "AD_COIN_LIMIT", used, limit: AD_COIN_WEEKLY_LIMIT };
      }
      ad.coin = used + 1;
      this.state.coins = (this.state.coins || 0) + AD_COIN_REWARD;
      return { ok: true, name: "coin", coins: this.state.coins, granted: AD_COIN_REWARD, used: ad.coin, remaining: AD_COIN_WEEKLY_LIMIT - ad.coin };
    }
    return { ok: false, reason: "ALREADY_USED_THIS_WEEK" };
  }

  // 6) AP 소진 체크 및 주간 정산 진입
  _afterApConsumed(payload) {
    if (this.state.ap <= 0) {
      this.state.fsmState = LOOP_STATES.WEEK_SETTLE;
      return { ...payload, transition: LOOP_STATES.WEEK_SETTLE };
    }
    this.state.fsmState = LOOP_STATES.HOME_CARE;
    return { ...payload, transition: LOOP_STATES.HOME_CARE };
  }

  // 7) 주간 정산 → 4주마다 전면 광고 체크 → 다음 주 또는 52주 엔딩
  settleWeek() {
    const shouldShowInterstitial = !this.state.iap.adFree && this.state.week % 4 === 0;
    const isFinalWeek = this.state.week >= this.state.maxWeeks;

    if (isFinalWeek) {
      this.state.fsmState = LOOP_STATES.ENDING_SEQUENCE;
      return { transition: LOOP_STATES.ENDING_SEQUENCE, showInterstitial: false };
    }

    this.state.week += 1;
    this.state.fsmState = LOOP_STATES.WEEK_OPENING;
    return {
      transition: LOOP_STATES.WEEK_OPENING,
      nextWeek: this.state.week,
      showInterstitial
    };
  }

  _applyStatDelta(delta) {
    for (const [k, v] of Object.entries(delta)) {
      if (typeof this.state.stats[k] === "number") {
        // 성장 능력치 4종은 500 상한, 체력은 100 상한
        const cap = k === "stamina" ? 100 : 500;
        this.state.stats[k] = Math.max(0, Math.min(cap, this.state.stats[k] + v));
      }
    }
  }

  _rollSeasonWeather(season) {
    const table = {
      spring: ["sunny", "sunny", "cloudy", "rainy"],
      summer: ["sunny", "rainy", "rainy", "cloudy"],
      autumn: ["sunny", "cloudy", "sunny", "rainy"],
      winter: ["cloudy", "snowy", "sunny", "snowy"]
    };
    const pool = table[season] || WEATHERS;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}
