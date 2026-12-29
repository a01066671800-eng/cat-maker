// 아지트 홈 — 실시간 무대(AzitStage + SeasonWeatherFX) + 돌봄 + 미니게임 입구 + 업적/도감/상점
import { pickParticleKo } from '../core/particles_v49.js';
import { el, clear, assetUrl } from './dom.js';
import { AzitStage } from '../stage/azit_stage.js';
import { createAzitTouch } from '../stage/azit_touch_v47.js';
import { SeasonWeatherFX } from '../stage/season_weather_fx.js';
import { pickAzitLine } from '../data/azit_lines.js';
import { STAT_LABEL } from '../core/store.js';
import { openMinigamePicker } from './minigame.js';
import { openScheduleModal } from './schedule_ui.js';
import { openCareSheet } from './care_sheet_ui.js';
import { openMenuDrawer } from './menu_drawer_ui.js';
import { CARE_ACTIONS, getCareSheetState, ensureWeeklyCare, evaluateCareAction } from '../core/care_rules.js';
import { PACING_RULES } from '../core/pacing_and_gates.js';
import { getShopDisplayList, getItemPrice } from '../core/shop_single_source.js';
import { openShop } from './shop.js';
import { openAchievementsSheet } from './achievements.js';
import { openEncyclopediaSheet } from './encyclopedia.js';
import { achievementStatus } from '../core/achievements_rules.js';
import { encyclopediaProgress } from '../core/encyclopedia_rules.js';
// 6차 배치 — 일기장 · 주크박스 · 소품 반응 · 튜토리얼 (v4.2.4: 액세서리 제거)
import { openDiarySheet } from './diary_ui.js';
import { mountJukebox, JUKEBOX_TRACKS } from './jukebox_ui.js';
import { startTutorial } from './tutorial_launcher.js';
import { openDecorReactionsSheet } from './decor_reactions.js';
import { playPurr } from '../minigames/sfx_extra.js';
// 7차 확장 배치 — 동네 소문 게시판 · 추억의 편지/희귀 스냅함
import { openTownBoardSheet } from './town_board_ui.js';
import { openRareMomentsSheet } from './rare_moments_ui.js';
import { TOWN_BOARD_POSTS } from '../data/town_board_data.js';
import { NPC_REPLY_LETTERS } from '../data/npc_gifts_data.js';
import { RARE_MOMENTS } from '../data/rare_moments_data.js';
// 8차 최종 통합 — IAP·간식공방·상태이상·엔딩후·인연수첩·프로필·길냥이친구·설정·백업·기상특보·출석·FAQ·크레딧·음성·미니게임 해금
import { openIapShopSheet } from './iap_shop_ui.js';
import { openSnackCraftSheet } from './snack_craft_ui.js';
import { renderConditionBadge, openCarePlusSheet } from './care_plus_ui.js';
import { mountPostEndingBanner } from './post_ending_ui.js';
import { openNpcRelationSheet, DEFAULT_NPCS } from './npc_relation_ui.js';
import { openCatProfileSheet } from './cat_profile_ui.js';
import { openStrayFriendsSheet } from './stray_friends_ui.js';
import { openSettingsSheet } from './settings_ui.js';
import { openSaveBackupSheet } from './save_backup_ui.js';
import { mountWeatherBanner } from './weather_banner_ui.js';
import { openDailyBonusSheet } from './daily_bonus_ui.js';
import { openHelpFaqSheet } from './help_faq_ui.js';
import { openCreditsOverlay } from './credits_ui.js';
import { playCatVoice } from '../minigames/cat_voices.js';
import { SNACK_RECIPES, SNACK_INGREDIENTS } from '../data/snack_recipes_data.js';
import { MINIGAME_UNLOCK_SCHEDULE } from '../data/difficulty_scaling.js';
import { STRAY_FRIENDS } from '../data/stray_friends_data.js';
import { clearState } from '../core/store.js';
import { STAT_GAIN_SCALE } from '../core/engine.js';
import { clearMeta } from '../core/meta.js';
import { seasonBadge, weatherDisplay } from '../core/display.js';
import { confirmNewCatFlow, confirmWipeFlow, resetCountsFor } from './reset_flows.js';
// v2.5 — 보상형 광고는 SDK 연동 전까지 정직하게 '준비 중'으로만 표시
import { getRewardedAdButtonState } from '../core/coin_economy_rebalance.js';
// v2.6 P0 — 원터치 연속 돌봄 · 시트 자동 닫기 · HUD 엽전 0ms 동기화 (v4.0.6: 아지트 '⏭ 이번 주 마감' 버튼 제거 — 스케줄 실행으로 주 진행)
import { runOneTouchChainCare, buildCarePlan } from '../core/touch_budget_v26.js';
// v3.2 — 1~4주 무수치 심쿵 아기 시절(버튼 4개 · 주 3회 돌봄) + 2주 첫 개안 · 5주차 성장 리포트/프메 전환
import {
  isBabyPrologueWeek,
  BABY_ACTIONS_PER_WEEK,
  ensureBabyPrologueState,
} from '../core/baby_prologue_loop.js';
import {
  injectBabyPhaseStyles,
  applyBabyPhaseUiGuard,
  babyCareQuote,
} from '../core/baby_milestone_and_ui_v32.js';
// v3.2.1 — 1~4주차 아기 미니게임 4종 실연동 브리지 (버튼 스펙 · 미니게임 실행 · 무수치 감성 결과창)
import {
  getBabyAzitButtonSpecs,
  launchBabyCareMinigame,
  injectBabyMinigameStyles,
  renderBabyMinigameResultModal,
} from './baby_minigame_bridge_v32.js';
// v4.2 — 아기 시절(1~4주): 어미젖 꾹꾹이(knead_proto 통합)만 미니게임 유지 · 나머지 돌봄은 짧은 수채화 선택 순간으로 교체
import { launchIntegratedGame, openBabyStoryChoice } from './schedule_minigames_v42.js';
// v3.3 — 1~4주 같은 돌봄 주 2회 제한 · 아지트 고양이 톡톡 반응 무제한(카운트·시드 제외)
import { canPerformBabyCareAction, triggerHideoutPetReaction, neglectStatus } from '../core/v33_life_stat_balance.js';
// v3.4 — 아지트 꾸미기(구매 소품 배치 모달) · 4계절 육아 비밀 쉼터 배경 연동
import {
  openAzitDecorModal,
  preloadAzitShelterBackgrounds,
  bindAzitShelterBackground,
} from './azit_decor_ui_v34.js';
import { ensureAzitPropState } from '../stage/azit_prop_placement_v34.js';
// v3.5 — 수첩(꿈 아카이브 · 알림 배지 · 서사 다시보기 · 주간 일기)
import { openV35JournalSheet } from './v35_journal_ui.js';
// v4.0 — 졸업 고양이 선배 방문 배너 · 컨디션 위기감 경고/위기 배너
import { renderSeniorCatVisitorBanner, renderTensionBanner, evaluateConditionTension } from '../core/meta_town_and_tension_v40.js';

let babyHideoutPetLineIdx = -1;

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

const PROP_ANCHOR = {
  bowl: 'touch',
  cushion: 'cushion',
  scratcher: 'scratch',
  cattower: 'tower',
  fishing_rod: 'rod',
  catgrass: 'toy',
  lamp: 'touch',
  wind_chime: 'toy',
  toy: 'toy',
};

// v2.5 — 메인 화면 버튼: ① 「동네로 나가기 (AP 3)」 ② 「돌봄」 ③ 「추억 앨범」 ④ 「메뉴 ☰」 ⑤ 광고(준비 중)
//   + 상단 1줄 컴팩트 바 토글(▾) = 기본 클릭 요소 6개(조건부 배지 포함 최대 10개 이하).
//   상세 스탯/니즈 카드는 컴팩트 바를 탭했을 때만 펼쳐진다. 돌봄 6종은 돌봄 시트, 20개 메뉴는 드로어 안에 있다.

export function mountHome(shell, root) {
  const e = shell.engine;
  const s = e.state;

  /** v4.0.5 — 아지트 원탭 상점 바로가기(상단 🪙 엽전 칩 · 하단 🛍️ 상점 버튼) */
  function openShopShortcut() {
    if (typeof e.recordActualTouch === 'function') e.recordActualTouch('shop_open', '상점 바로가기');
    openShop(shell);
  }

  /* ---------------------------------------------------------------- v2.5 풀화면 아지트
   *  · 골목 배경 · 고양이 · 소품 · 계절/날씨 파티클 캔버스가 100dvh 전체를 꽉 채운다.
   *  · 상단: 평소에는 1줄 컴팩트 바(1주 · 봄 · 아침 · 맑음 | AP 3 | 엽전 12 | ▾)만 얇게 띄우고,
   *    바(또는 ▾)를 탭했을 때만 상세 스탯·니즈 카드가 펼쳐진다.
   *  · 하단: 플로팅 버튼(동네로 나가기 · 돌봄 · 추억 앨범 · 메뉴 ☰ · 광고 준비 중)
   */
  const chipSeason = el('span', { text: seasonBadge(e.seasonId) });
  const chipPhase = el('span', { text: `🕒 ${e.phaseName}` });
  const chipWeather = el('span', { text: '' });
  const chipHost = el('div', { class: 'stage-chip azit-chips' }, [chipSeason, chipPhase, chipWeather]);

  const weekEl = el('div', { class: 'azit-week' });
  const apDots = el('span', { class: 'ap-dots azit-ap-dots' });
  const coinsEl = el('div', {
    class: 'hud-coins azit-coins',
    role: 'button',
    tabindex: '0',
    'data-shop-shortcut': 'hud-coins',
    'aria-label': '엽전 — 탭해서 상점 열기',
  });
  coinsEl.addEventListener('click', () => openShopShortcut());
  coinsEl.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      openShopShortcut();
    }
  });
  // v3.6.1 — 상태창은 5주차 이후 항상 펼침(접힘 토글 제거): 위아래로 눌러야 나오지 않고 그냥 계속 보인다
  const hudToggle = el(
    'div',
    {
      class: 'azit-glass azit-headbar azit-hud-toggle azit-hud-static',
      'data-hud-toggle': '1',
      'data-hud-static': '1',
    },
    [weekEl, chipHost, el('span', { class: 'azit-sep', text: '|' }), apDots, el('span', { class: 'azit-sep', text: '|' }), coinsEl]
  );

  const headEl = el('div', { class: 'cat-head azit-cat-head' });
  const barsHost = el('div', { class: 'azit-bars' });
  const needsHost = el('div', { class: 'azit-needs' });
  const detailCard = el('div', { class: 'azit-glass azit-statcard azit-detail', 'data-hud-detail': '1' }, [headEl, barsHost, needsHost]);

  // 8차 — 엔딩 후 자유 아지트 배너 · 특수 기상 특보 칩 · 상태이상 배지 호스트 (조건이 있을 때만 표시)
  const postEndingHost = el('div', { class: 'post-ending-host azit-cond' });
  const weatherHost = el('div', { class: 'weather-banner-host azit-cond' });
  const conditionHost = el('div', { class: 'condition-badge-host azit-cond' });
  // v4.0 — 선배 고양이 방문 배너 · 컨디션 위기 배너 호스트
  const seniorHost = el('div', { class: 'v40-senior-host', 'data-v40-senior-host': '1' });
  const tensionHost = el('div', { class: 'v40-tension-host', 'data-v40-tension-host': '1' });
  const condRow = el('div', { class: 'azit-cond-row' }, [postEndingHost, weatherHost, conditionHost, seniorHost, tensionHost]);

  // v3.2 — 1~4주차 무수치 HUD: 숫자 없이 아기 시절 한 줄
  // v4.10.3 — 현재 주차·단계를 한눈에: `1 / 52주 · 아기 1/4주` + 진행 막대 + 다음 해금 예고 뱃지
  const babyRoadWeek = el('b', { class: 'baby-road-week', 'data-baby-road-week': '1', text: '1 / 52주 · 아기 1/4주' });
  const babyRoadDots = el(
    'span',
    { class: 'baby-road-dots', 'aria-hidden': 'true' },
    [0, 1, 2, 3].map((i) => el('i', { class: i < 1 ? 'on' : '' }))
  );
  const babyRoadNext = el('span', { class: 'baby-road-next', 'data-baby-next': '1', text: '다음 해금 · 2주 눈뜸 → 5주 스케줄·동네 오픈' });
  const babyRoadFill = el('i', { style: { width: '2%' } });
  const babyHudLine = el('div', { class: 'baby-phase-hud-line baby-road', 'data-baby-hud-line': '1', 'data-baby-road': '1' }, [
    el('div', { class: 'baby-road-head' }, [babyRoadWeek, babyRoadDots, babyRoadNext]),
    el('div', { class: 'baby-road-track', 'aria-hidden': 'true' }, [babyRoadFill]),
  ]);

  const topBar = el('header', { class: 'azit-top' }, [babyHudLine, hudToggle, condRow, detailCard]);

  // v3.6.1 — 접힘/펼침 토글 없음: 5주차 이후 상태창(스탯·생활수치)은 기본으로 항상 펼쳐진다
  //   (1~4주차 아기 시절에는 CSS 가드([data-baby-phase="true"] .azit-detail)가 이 상태창을 숨긴다)
  detailCard.hidden = false;
  hudToggle.classList.add('is-static');

  const bubble = el('div', { class: 'bubble' });
  // v3.0 — 프린세스 메이커식 주간 3칸 스케줄 육성: 1터치 진입 버튼(스케줄·돌봄·앨범·상점·메뉴 + 동네로 나가기)
  // v3.2 — 메인 중복 '🎮 미니게임' 버튼 제거(연습용 미니게임은 ☰ 메뉴 안) · 📅 이번 주 스케줄 중심 통일
  const scheduleBtn = el('button', { class: 'btn primary home-schedule-btn', 'data-tutorial': 'schedule' });
  const careBtn = el('button', { class: 'btn home-care-btn', 'data-tutorial': 'care' });
  const albumBtn = el('button', { class: 'btn home-album-btn' });
  // v4.0.5 — 아지트 하단 🛍️ 상점 바로가기(원탭으로 상점 시트 오픈)
  const shopBtn = el('button', { type: 'button', class: 'btn home-shop-btn', 'data-shop-shortcut': 'dock' });
  const menuBtn = el('button', { class: 'btn home-menu-btn' });
  const goBtn = el('button', { class: 'btn home-go-town grow', 'data-tutorial': 'explore' });
  // v4.0.6 — 중복 건너뛰기 정리: '⏭ 이번 주 마감' 버튼 삭제(스케줄을 편성·실행해야 주가 진행된다)
  const schedRow = el('div', { class: 'home-schedule-row' }, [scheduleBtn]);
  const menuRow = el('div', { class: 'home-main-row four' }, [careBtn, albumBtn, shopBtn, menuBtn]);
  const actions = el('div', { class: 'home-actions' }, [goBtn]);
  // v4.7 — 아지트 교감 도구 막대(손길 · 낚싯대 · 츄르): 5주차+ 메인 도크에 한 줄 추가(최상위 버튼 수 불변)
  const touchToolBtns = {};
  const touchChuruLb = el('span', { class: 'azit-tool-lb', text: '츄르' });
  const touchToolsBar = el('div', { class: 'azit-tools-v47', 'data-azit-tools': '1', 'aria-label': '고양이 교감 도구' }, [
    (touchToolBtns.hand = el('button', { type: 'button', class: 'azit-tool-btn is-on', 'data-azit-tool': 'hand', title: '손길 — 부위별 쓰다듬기 (머리·턱·등·엉덩이·배)' }, [el('span', { class: 'azit-tool-ic', text: '✋' }), el('span', { class: 'azit-tool-lb', text: '손길' })])),
    (touchToolBtns.wand = el('button', { type: 'button', class: 'azit-tool-btn', 'data-azit-tool': 'wand', title: '낚싯대 — 깃뚈을 흔들면 따라와 덮쳐요' }, [el('span', { class: 'azit-tool-ic', text: '🪶' }), el('span', { class: 'azit-tool-lb', text: '낚싯대' })])),
    (touchToolBtns.churu = el('button', { type: 'button', class: 'azit-tool-btn', 'data-azit-tool': 'churu', title: '츄르 — 입가에 대면 냠냠 (재고 0이면 엽전 구매)' }, [el('span', { class: 'azit-tool-ic', text: '🍥' }), touchChuruLb])),
  ]);
  const dock = el('div', { class: 'azit-bottom' }, [bubble, touchToolsBar, schedRow, menuRow, actions]);

  // v3.2 — 1~4주차 심쿵 아기 독: 돌봄 버튼(주차별 · 2~4주차 형제들이랑 놀기 포함) + 📸 추억 앨범
  // v3.2.1 — 버튼을 누르면 실제 아기 미니게임이 열린다 (브리지 스펙을 따라 매 갱신 시 동적 렌더)
  const babyBubble = el('div', { class: 'bubble baby-bubble' });
  const babyHearts = el('div', { class: 'baby-care-progress', 'data-baby-progress': '1', 'aria-label': '이번 주 돌봄' });
  // v4.10.3 — `이번 주 돌봄 ♥ ♡ ♡` 바로 아래 짧은 진행 안내 한 줄
  const babyCareHint = el('div', { class: 'baby-care-hint', 'data-baby-care-hint': '1', text: '돌봄 3번 채우면 자동으로 다음 주로 넘어가요' });
  const babyCareRow = el('div', { class: 'baby-care-row' });
  const babyAlbumBtn = el('button', { type: 'button', class: 'btn baby-album-btn', 'data-baby-action': 'album' });
  const babyDock = el('div', { class: 'azit-bottom baby-bottom' }, [babyBubble, babyHearts, babyCareHint, babyCareRow, babyAlbumBtn]);

  const stageWrap = el('div', { class: 'stage-wrap stage-full' }, [
    el('canvas', { id: 'stageCanvas' }),
    el('canvas', { id: 'fxCanvas' }),
    topBar,
    dock,
    babyDock,
  ]);

  const homeRoot = el('div', { class: 'home home-full' }, [stageWrap]);
  root.appendChild(homeRoot);
  injectBabyPhaseStyles(document);
  injectBabyMinigameStyles(document);
  ensureBabyPrologueState(e.state);

  /** 1~4주차 심쿵 아기 시절인가 */
  function isBabyNow() {
    return isBabyPrologueWeek(e.state.week || 1);
  }

  /** 고양이 상황별 음성 재생 (7종: meow·purr·chatter·growl·grumble·kitten_mew·hiss) */
  function voice(key) {
    shell.noteVoice(key);
    try {
      if (window.CM && window.CM.audio && window.CM.audio.muted) return;
      const vol = ((e.state.settings && e.state.settings.sfxVolume) || 80) / 100;
      playCatVoice(key, { volume: vol, muted: false }).catch(() => {});
    } catch (err) {
      /* 음성 미지원 환경 무시 */
    }
  }

  /* ---------------------------------------------------------------- 무대 */
  const weather = new SeasonWeatherFX({ season: e.seasonId }).init(root.querySelector('#fxCanvas'));
  const stage = new AzitStage({
    season: e.seasonId,
    timeOfDay: e.stageTimeOfDay(),
    breed: e.breed.id,
    weatherFX: weather,
  }).init(root.querySelector('#stageCanvas'));

  // v3.4 — 4계절 육아 비밀 쉼터 배경 프리로드·크로스페이드 연동 (대선(@daeseon9) 비서 모듈)
  //        기본 소품 0개 — 상점에서 구매해 placedProps 에 놓인 소품만 무대에 그린다
  ensureAzitPropState(e.state);
  preloadAzitShelterBackgrounds().then(() => {
    if (stage) stage._backdropKey = '';
  });
  bindAzitShelterBackground(stage, { initialSeason: e.seasonId, basePath: 'assets/art/bg/', fadeDurationMs: 450 });
  stage.setPlacedProps(e.state);

  stage.setBabyPhase({ babyMode: isBabyPrologueWeek(e.state.week || 1), eyesClosed: !!e.state.eyesClosed });
  stage.setMood(moodFor(e));
  shell.lastStage = stage; // QA·검증용 (무대 인스턴스)

  /* ---------------------------------------------------------------- v4.7 아지트 살아있는 고양이 교감 (hideout_touch_proto 이식) */
  const AZIT_TOUCH_BOND_WEEKLY_CAP = 6; // 주당 친밀 → 유대감(bond) 반영 상한(밸런스 보호)
  let azitTouchBondAccum = 0;

  function ensureAzitTouchState() {
    const st = e.state;
    if (!Number.isFinite(Number(st.azitTrust))) st.azitTrust = 34;
    st.azitTrust = Math.max(0, Math.min(100, Number(st.azitTrust)));
    if (Number(st.azitTouchBondWeek) !== Number(st.week || 1)) {
      st.azitTouchBondWeek = Number(st.week || 1);
      st.azitTouchBond = 0;
    }
    if (!Number.isFinite(Number(st.azitTouchBond))) st.azitTouchBond = 0;
  }
  ensureAzitTouchState();

  function refreshTouchTools() {
    const stock = Math.max(0, Number(e.state.inventory.churu || 0));
    touchChuruLb.textContent = stock > 0 ? `츄르 ×${stock}` : '츄르';
    const cur = (typeof touchCtrl !== 'undefined' && touchCtrl) ? touchCtrl.getTool() : 'hand';
    Object.keys(touchToolBtns).forEach((k) => touchToolBtns[k].classList.toggle('is-on', k === cur));
    touchToolsBar.dataset.tool = cur;
  }

  function azitTouchSay(text) { say(text, s.catName); }

  function afterAzitCare(res) {
    if (!res || !res.ok) return;
    try { if (res.questsDone && res.questsDone.length) shell.toast(`📜 의뢰 달성: ${res.questsDone[0].text}`); } catch (err) { /* 무시 */ }
    try { if (res.newAlbum && res.newAlbum.length && shell.announceAlbum) shell.announceAlbum(res.newAlbum); } catch (err) { /* 무시 */ }
    try { shell.refresh(); } catch (err) { /* 무시 */ }
    if (res.kneading || res.dream) { import('./story_flow.js').then((m) => m.runPending(shell)).catch(() => {}); }
  }

  /** 츄르 1통 먹이기 — 기존 돌봄 churu 경로(주간 한도·재고 소진·부족 시 엽전 직접 구매 → totalSpent 원장) */
  function azitRequestChuruFeed() {
    ensureAzitTouchState();
    // v4.8.2 (S-1) — 돌봄 한도(주 3회)·가능 여부를 **구매보다 먼저** 검사한다.
    //   예전에는 재고 0일 때 e.buy('churu')를 먼저 실행해 12엽전 차감·재고 +1 후 e.care('churu')가 WEEKLY_CARE_LIMIT 로 실패했다.
    let verdict = null;
    try { verdict = evaluateCareAction('churu', ensureWeeklyCare(e.state)); } catch (err) { verdict = null; }
    if (verdict && verdict.allowed === false) {
      return {
        ok: false,
        reason: verdict.reason || 'WEEKLY_CARE_LIMIT',
        message: verdict.message || '이번 주 돌봄을 마쳤어요 — 다음 주에 또 줘요',
      };
    }
    const stock = Number(e.state.inventory.churu || 0);
    let bought = false;
    let price = 0;
    if (stock <= 0) {
      let buyRes = null;
      try { buyRes = e.buy('churu'); } catch (err) { buyRes = null; }
      if (!buyRes || !buyRes.ok) {
        const msg = buyRes && buyRes.reason === 'NO_COINS'
          ? `엽전이 모자라 츄르를 살 수 없어요 (필요 ${getItemPrice('churu', e.state)}🪙)`
          : '지금은 츄르를 살 수 없어요';
        return { ok: false, reason: (buyRes && buyRes.reason) || 'BUY_FAIL', message: msg };
      }
      bought = true;
      price = buyRes.price;
    }
    let careRes = null;
    try { careRes = e.care('churu'); } catch (err) { careRes = null; }
    if (!careRes || !careRes.ok) {
      const r = careRes && careRes.reason;
      // 사전 검사 뒤라도 예상 밖 실패가 나면 방금 산 츄르는 되돌려 엽전·재고가 어긋나지 않게 한다
      if (bought) {
        try {
          e.state.inventory.churu = Math.max(0, Number(e.state.inventory.churu || 0) - 1);
          e.state.coins = (Number(e.state.coins) || 0) + price;
          e.state.totalSpent = Math.max(0, (Number(e.state.totalSpent) || 0) - price);
          e.state.weekSpent = Math.max(0, (Number(e.state.weekSpent) || 0) - price);
          if (typeof e.save === 'function') e.save();
        } catch (err) { /* 무시 */ }
      }
      const msg = r === 'WEEKLY_CARE_LIMIT'
        ? (careRes.message || '이번 주 돌봄을 다 마쳤어요 — 다음 주에 또 줘요')
        : r === 'NO_CHURU' ? '간식이 없어요' : '지금은 먹일 수 없어요';
      return { ok: false, reason: r || 'CARE_FAIL', message: msg };
    }
    try { if (typeof e.recordActualTouch === 'function') e.recordActualTouch('care', 'churu'); } catch (err) { /* 무시 */ }
    afterAzitCare(careRes);
    return { ok: true, bought, price, left: Number(e.state.inventory.churu || 0) };
  }

  /** 낚싯대 놀이 — 기존 돌봄 play_toy 경로(주간 한도 공유) */
  function azitRequestPlayToy() {
    let res = null;
    try { res = e.care('play_toy'); } catch (err) { res = null; }
    if (!res || !res.ok) {
      const msg = res && res.reason === 'WEEKLY_CARE_LIMIT'
        ? (res.message || '이번 주 놀이는 다 했어요 — 다음 주에 또 놀아 주세요!')
        : '지금은 놀아줄 수 없어요';
      return { ok: false, reason: (res && res.reason) || 'CARE_FAIL', message: msg };
    }
    try { if (typeof e.recordActualTouch === 'function') e.recordActualTouch('care', 'play_toy'); } catch (err) { /* 무시 */ }
    afterAzitCare(res);
    return { ok: true };
  }

  /** 교감 이벤트 → 기존 돌봄 연동 (쓰다듬기 탭은 1.2초 스로틀로 `pet` 1회 · 주간 한도는 엔진이 관리) */
  function azitTouchCareTick(kind) {
    if (kind === 'tap') {
      const now = Date.now();
      if (now - lastTap < 1200) return;
      lastTap = now;
      e.recordCatTap();
      let tapRes = null;
      try { tapRes = e.care('pet'); } catch (err) { tapRes = null; }
      if (tapRes && tapRes.ok) {
        if (e.state.ending) {
          const epi = e.epilogueDialogue('pet');
          if (epi) say(epi.line, s.catName);
        }
        if (tapRes.kneading) {
          // v4.6과 같은 흐름: 새로고침만 하고 꾹꾹이 모달은 기존 runPending 경로가 띄운다
          try { shell.refresh(); } catch (err) { /* 무시 */ }
        }
        if (tapRes.newAlbum && tapRes.newAlbum.length && shell.announceAlbum) shell.announceAlbum(tapRes.newAlbum);
      }
      return;
    }
    if (kind === 'kiss') { try { e.recordCatTap(); } catch (err) { /* 무시 */ } return; }
    if (kind === 'churu' || kind === 'love' || kind === 'satisfied') {
      try { e.save(); } catch (err) { /* 무시 */ }
    }
  }

  /** 친밀(신뢰) → 주당 상한까지 유대(bond) 스탯 반영 */
  function azitTouchBondGain(pts) {
    ensureAzitTouchState();
    if (e.state.azitTouchBond >= AZIT_TOUCH_BOND_WEEKLY_CAP) return;
    azitTouchBondAccum += Number(pts) || 0;
    const want = Math.floor(azitTouchBondAccum / 2);
    if (want <= 0) return;
    const give = Math.min(want, AZIT_TOUCH_BOND_WEEKLY_CAP - e.state.azitTouchBond);
    if (give <= 0) { azitTouchBondAccum = 0; return; }
    azitTouchBondAccum -= give * 2;
    e.state.azitTouchBond += give;
    try { e._applyDirectStatDelta({ bond: give }); } catch (err) { /* 무시 */ }
    try { shell.refresh(); } catch (err) { /* 무시 */ }
  }

  const touchCtrl = createAzitTouch(stage, {
    getMood: () => Number(e.state.mood) || 0,
    setMood: (v) => { e.state.mood = Math.max(0, Math.min(100, Math.round(v))); },
    getTrust: () => { ensureAzitTouchState(); return Number(e.state.azitTrust) || 0; },
    setTrust: (v) => { ensureAzitTouchState(); e.state.azitTrust = Math.max(0, Math.min(100, Math.round(v))); },
    onTrustGain: (d) => azitTouchBondGain(d),
    onCareTick: azitTouchCareTick,
    say: azitTouchSay,
    isMuted: () => Boolean(window.CM && window.CM.audio && window.CM.audio.muted) || ((Number((e.state.settings && e.state.settings.sfxVolume) ?? 80) || 0) <= 0),
    requestChuruFeed: azitRequestChuruFeed,
    requestPlayToy: azitRequestPlayToy,
    onStockChange: () => { try { refreshTouchTools(); } catch (err) { /* 무시 */ } },
    onInteractEnd: () => { try { e.save(); } catch (err) { /* 무시 */ } },
    onToolChange: () => { try { refreshTouchTools(); } catch (err) { /* 무시 */ } },
  });
  shell.lastTouch = touchCtrl; // QA·검증용
  window.__azitTouch = touchCtrl;
  Object.keys(touchToolBtns).forEach((k) => {
    touchToolBtns[k].addEventListener('click', (ev) => {
      ev.stopPropagation();
      touchCtrl.setTool(k);
      refreshTouchTools();
      if (k === 'churu') {
        const stock = Number(e.state.inventory.churu || 0);
        if (stock > 0) say(`🍥 츄르 ${stock}개 있어요 — 고양이 입가에 대 보세요`, s.catName);
        else say(`츄르가 없어요 — 입가에 대면 엽전으로 1개 살게요 (${getItemPrice('churu', e.state)}🪙)`, s.catName);
      }
    });
  });
  refreshTouchTools();

  let bubbleTimer = null;
  function say(text, who = null) {
    const target = isBabyNow() ? babyBubble : bubble;
    const other = target === babyBubble ? bubble : babyBubble;
    other.classList.remove('show');
    target.innerHTML = '';
    if (who) target.appendChild(el('span', { class: 'who', text: `${who}` }));
    target.appendChild(document.createTextNode(text));
    target.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => target.classList.remove('show'), 4200);
  }

  let lastTap = 0;
  stage.onTapCat(() => {
    const now = Date.now();
    // v3.3 P0-2 — 1~4주차 아기 시절: 고양이를 톡톡 쓰다듬으면 대사 반응만 무제한(미니게임·주간 카운트·스탯 시드 제외)
    if (isBabyNow()) {
      if (now - lastTap > 500) {
        lastTap = now;
        babyHideoutPetLineIdx += 1;
        const react = triggerHideoutPetReaction(e.state, babyHideoutPetLineIdx);
        say(react.line, s.catName);
        voice(s.week <= 1 ? 'kitten_mew' : 'purr');
        if (window.CM && window.CM.audio) window.CM.audio.purrPulse(600);
        suppressStageActions = true;
        try {
          stage.playFeedback('pet');
        } catch (err) {
          /* 무시 */
        } finally {
          suppressStageActions = false;
        }
      }
      return;
    }
    if (now - lastTap > 1200) {
      // v2.4 P0-2 — 직접 쓰다듬기: 반응은 무제한, 수치 효과는 주당 처음 3회까지만 (청결 패널티 없음)
      e.recordCatTap();
      const tapRes = e.care('pet');
      lastTap = now;
      if (tapRes && tapRes.ok) {
        if (e.state.ending) {
          const epi = e.epilogueDialogue('pet');
          if (epi) say(epi.line, s.catName);
        } else if (tapRes.line) {
          say(tapRes.line.text.replace('{CAT_NAME}', s.catName), s.catName);
        }
        if (tapRes.kneading) shell.refresh();
      }
    }
    // 8차 — 상황별 고양이 음성: 기분 나쁜 상태 터치·상태이상이면 하악질(hiss), 평소엔 골골/야옹
    if (e.state.activeCondition && (e.state.mood < 40 || e.state.activeCondition === 'cond_scratched_paw')) voice('hiss');
    else if (e.state.mood >= 75) voice('purr');
    else if (e.state.mood < 30) voice('grumble');
    else voice('meow');
    if (window.CM && window.CM.audio) window.CM.audio.purrPulse(700);
    if (sfxAllowed()) {
      try {
        playPurr(null, 0.7);
      } catch (err) {
        /* 무시 */
      }
    }
  });

  // v3.2 — 아기 돌봄 반응(playFeedback) 중에는 주간이 넘어가도 소품 효과 핸들러가 끼어들지 않게 잠근다
  let suppressStageActions = false;
  stage.onAction((ev) => {
    // v3.2 — 1~4주차 아기 시절에는 소품/바닥 반응을 UI에 연결하지 않는다 (수치·일상 대사 비노출)
    if (suppressStageActions || isBabyNow()) return;
    const stg = e.stage.id === 'baby' ? 'kitten' : e.stage.id;
    if (ev.type === 'prop_interact') {
      const anchor = PROP_ANCHOR[ev.propId] || 'touch';
      const line = pickAzitLine({ trait: e.trait, anchor, stage: stg });
      say(line.text, s.catName);
      applyPropEffect(e, ev.actionType);
      e.recordPropInteract();
      if (ev.actionType === 'play') voice('chatter');
      else if (ev.actionType === 'eat') voice(e.stage.id === 'baby' ? 'kitten_mew' : 'meow');
      else if (ev.actionType === 'scratch') voice('grumble');
      else voice('meow');
      if (window.CM && window.CM.audio) {
        const sfx = { sleep: 'sleep', eat: 'pour', play: 'pop', scratch: 'brush', climb: 'whoosh' }[ev.actionType];
        if (sfx) window.CM.audio.play(sfx);
      }
      shell.refresh();
    } else if (ev.type === 'move_to_prop') {
      const anchor = PROP_ANCHOR[ev.propId] || 'touch';
      const line = pickAzitLine({ trait: e.trait, anchor, stage: stg });
      say(line.text, s.catName);
    } else if (ev.type === 'touch_floor') {
      const line = pickAzitLine({ trait: e.trait, anchor: 'touch', stage: stg });
      say(line.text, s.catName);
    }
  });

  /* ---------------------------------------------------------------- v3.2.1 심쿵 아기 돌봄 → 실제 미니게임 4종 */
  function renderBabyDock() {
    const st = e.state;
    const done = Math.max(0, Math.min(BABY_ACTIONS_PER_WEEK, Number(st.babyActionsThisWeek) || 0));
    babyHearts.innerHTML = '';
    babyHearts.appendChild(el('span', { class: 'baby-care-progress-label', text: '이번 주 돌봄' }));
    for (let i = 0; i < BABY_ACTIONS_PER_WEEK; i += 1) {
      babyHearts.appendChild(el('i', { class: `baby-heart${i < done ? ' on' : ''}`, text: i < done ? '♥' : '♡' }));
    }
    // v4.10.3 — 돌봄 진행을 한 줄로 알려 준다 (0회면 3번 기준 문구 그대로)
    const remainCare = Math.max(0, BABY_ACTIONS_PER_WEEK - done);
    babyCareHint.textContent = remainCare <= 0
      ? '이번 주 돌봄 완료! 다음 주가 열려요'
      : remainCare === BABY_ACTIONS_PER_WEEK
        ? '돌봄 3번 채우면 자동으로 다음 주로 넘어가요'
        : `돌봄 ${remainCare}번 더 채우면 자동으로 다음 주로 넘어가요`;
    babyCareHint.classList.toggle('is-done', remainCare <= 0);
    const specs = getBabyAzitButtonSpecs(st.week || 1).filter((sp) => sp.type === 'care');
    babyCareRow.innerHTML = '';
    babyCareRow.classList.toggle('four', specs.length >= 4);
    for (const spec of specs) {
      const limit = canPerformBabyCareAction(st, spec.key);
      const sameLocked = !limit.allowed && (limit.remainingTotal ?? 0) > 0;
      const btn = el('button', {
        type: 'button',
        class: `btn baby-care-btn${!limit.allowed ? ' is-locked' : ''}`,
        'data-baby-action': spec.key,
        'data-limited': sameLocked ? '1' : '0',
        'data-lock-reason': limit.reason || '',
        disabled: !limit.allowed ? true : undefined,
        title: limit.reason || '',
      });
      btn.append(
        el('span', { class: 'lb', text: spec.label }),
        el('span', { class: 'sub', text: sameLocked ? '이번 주 2/2 완료' : limit.allowed ? spec.sub || '' : limit.reason || '' })
      );
      btn.dataset.remaining = String(Math.max(0, BABY_ACTIONS_PER_WEEK - done));
      btn.onclick = () => onBabyCare(spec.key);
      babyCareRow.appendChild(btn);
    }
    babyAlbumBtn.innerHTML = '';
    babyAlbumBtn.append(el('span', { class: 'lb', text: '📸 추억 앨범' }), el('span', { class: 'sub', text: '성장 기록' }));
    babyAlbumBtn.onclick = () => {
      shell.mount('album', { focusIds: Array.isArray(st.recentAlbumIds) ? st.recentAlbumIds.slice() : [], focusNewest: true });
    };
  }

  // v4.2 — 아기 돌봄: 어미젖 꾹꾹이(knead_proto 통합 미니게임)만 플레이, 나머지 3종은 짧은 수채화 2택 선택 순간
  //   → 무수치 감성 결과창 → 하트 1칸 (기존 브리지의 결과 반영·주차 전환 흐름 그대로)
  function finishBabyCareResult(actionId, record) {
    const st = e.state;
    const res = e.babyCare(actionId, {
      grade: record.grade,
      careWeight: record.careWeight,
      minigameId: record.minigameId,
    });
    if (!res || !res.ok) return null;
    const fallbackQuote = babyCareQuote(actionId);
    say(res.quote || record.quote || (fallbackQuote && fallbackQuote.quote) || res.reactionText, st.catName);
    shell.noteVoice(res.voiceKey || 'kitten_mew');
    // 고양이는 땅에 가만히 앉아 있고, 소품·파티클만 잔잔히 반응한다
    suppressStageActions = true;
    try {
      if (actionId === 'touch' || actionId === 'sibling_play') stage.playFeedback('pet');
      else if (actionId === 'feed') stage.playFeedback('feed');
      else if (actionId === 'sleep') stage.playFeedback('nap');
    } finally {
      suppressStageActions = false;
    }
    if (window.CM && window.CM.audio) {
      const sfx = { feed: 'pour', touch: 'sparkle', sleep: 'sleep', sibling_play: 'sparkle' }[actionId];
      if (sfx) window.CM.audio.play(sfx);
    }
    if (sfxAllowed()) {
      try {
        playPurr(null, 0.5);
      } catch (err) {
        /* 무시 */
      }
    }
    shell.refresh();

    const breedKey = record.breed || (e.breed && e.breed.sprite) || 'cheese';
    const fullRecord = {
      ...record,
      actionKey: actionId,
      babyPhase: true,
      week: Number(st.week) || 1,
      breed: breedKey,
      eyesClosed: Boolean(st.eyesClosed),
      commit: res,
      weekAdvanced: Boolean(res.weekAdvanced),
    };
    renderBabyMinigameResultModal(st, fullRecord, {
      mountEl: document.body,
      onClose: () => {
        shell.refresh();
        if (res.weekAdvanced) {
          const nw = res.nextWeek;
          if (nw === 2) shell.toast('🍼 2주차 — 드디어 눈을 뜨나 봐요!', 1900);
          else if (nw === 5) shell.toast('🎉 5주차 — 아기 시절 졸업, 본격 육성 시작!', 1900);
          else shell.toast(`🍼 ${nw}주차 · 아기 시절`, 1600);
          // 2주차 첫 개안 컷신 · 5주차 성장 전환 리포트는 story_flow 가 모달로 띄운다
          setTimeout(() => {
            import('./story_flow.js').then((m) => m.runPending(shell));
          }, 320);
        }
      },
    });
    return res;
  }

  async function onBabyCare(actionId) {
    const st = e.state;
    if (!isBabyPrologueWeek(st.week || 1)) return;
    if (document.querySelector('.v321-overlay') || document.querySelector('.v42-baby-story-overlay')) return;
    if (document.querySelector('.v42-game-layer')) return;
    if (actionId === 'sibling_play' && Number(st.week || 1) < 2) return;
    // v3.3 P0-2 — 같은 돌봄 주당 2회 제한: 3회째는 실행 전 잠금 안내
    const babyLimit = canPerformBabyCareAction(st, actionId);
    if (!babyLimit.allowed) {
      shell.toast(babyLimit.reason || '같은 돌봄은 한 주에 최대 2번까지 할 수 있어요.', 2000);
      shell.refresh();
      return;
    }
    if (Number(st.babyActionsThisWeek || 0) >= BABY_ACTIONS_PER_WEEK) return;
    if (typeof e.recordActualTouch === 'function') e.recordActualTouch('baby_care', actionId);

    const sfxVol = (st.settings && st.settings.sfxVolume) || 80;
    const muted = Boolean(window.CM && window.CM.audio && window.CM.audio.muted);
    const breedKey = (e.breed && (e.breed.sprite || e.breed.id)) || st.breed || 'cheese';

    if (actionId === 'feed') {
      // 🤱 어미젖 꾹꾹이 — knead_proto v2 통합 미니게임 (시작 버튼 → 3·2·1 → 꾹꾹이 리듬 → 우유 퐁 → 쪽쪽!)
      const payload = await launchIntegratedGame(shell, 'knead_baby', {
        difficulty: 1,
        week: st.week,
        topTitle: '🤱 어미젖 꾹꾹이',
        topStep: `아기 시절 ${st.week}주차 · 어미젖 꾹꾹이`,
      });
      shell.refresh();
      if (!payload || payload.cancelled) return;
      const gradeKey = payload.v2Grade === '대성공' ? 'great' : payload.v2Grade === '성공' ? 'good' : 'miss';
      const careWeight = gradeKey === 'great' ? 1.5 : gradeKey === 'good' ? 1.0 : 0.7;
      finishBabyCareResult('feed', {
        minigameId: 'baby_feed',
        label: '🤱 어미젖 꾹꾹이',
        grade: gradeKey,
        careWeight,
        score: payload.score || 0,
        quote: gradeKey === 'great' ? '어미젖을 든든히 먹고 꾹꾹! 행복한 골골송이 울려 퍼져요!' : gradeKey === 'good' ? '어미 품에 파고들어 배불리 꾹꾹 먹었어요!' : '조금 아쉬웠지만 어미 품이 포근했어요. 다음엔 더 잘할 수 있어요!',
        voiceKey: 'kitten_mew',
        breed: breedKey,
      });
      return;
    }

    // ✋ 쓰다듬기 · 👅 그루밍 재우기 · 🐾 형제들이랑 놀기 → 짧은 수채화 2택 선택 순간 (알맞은 선택 = 돌봄 가중치 1.5)
    const choice = await openBabyStoryChoice(shell, actionId);
    shell.refresh();
    if (!choice || choice.cancelled) return;
    finishBabyCareResult(actionId, {
      minigameId: actionId === 'sibling_play' ? 'sibling_play' : `baby_${actionId}`,
      label: actionId === 'touch' ? '✋ 쭙쭙이·쓰다듬기' : actionId === 'sleep' ? '👅 어미 그루밍 재우기' : '🐾 형제들이랑 놀기',
      grade: choice.grade,
      careWeight: choice.careWeight,
      score: 0,
      quote: choice.quote,
      voiceKey: actionId === 'sibling_play' ? 'kitten_mew' : 'purr',
      breed: breedKey,
    });
  }

  /* ---------------------------------------------------------------- 화면 갱신 */
  function update() {
    const st = e.state;
    ensureBabyPrologueState(st);
    const babyMode = isBabyPrologueWeek(st.week || 1);
    // v3.2 — 1~4주차 무수치 가드(data-baby-phase) + `1주 · 봄 · 아기 시절` 한 줄
    const phaseGuard = applyBabyPhaseUiGuard(st, homeRoot);
    homeRoot.classList.toggle('baby-mode', babyMode);
    if (babyMode) renderBabyDock();
    // v2.3 — 계절 아이콘·특수 기상 우선 날씨 표기를 매 갱신마다 맞춘다 (겨울 🌸·함박눈 특보에 '맑음' 방지)
    chipSeason.textContent = seasonBadge(e.seasonId);
    chipPhase.textContent = `🕒 ${e.phaseName}`;
    const wxNow = weatherDisplay(st);
    chipWeather.textContent = `${wxNow.icon} ${wxNow.label}`;
    chipWeather.dataset.special = wxNow.special ? '1' : '0';
    // v2.5 — 1줄 컴팩트 바: 1주 · 봄 · 아침 · 맑음 | AP 3 | 엽전 12 | ▾
    clear(weekEl);
    weekEl.appendChild(el('b', { class: 'wk', text: `${st.week}주` }));
    clear(apDots);
    apDots.dataset.ap = String(st.ap);
    apDots.title = `행동력 ${st.ap}/${st.maxAp}`;
    apDots.appendChild(el('span', { class: 'ap-lb', text: '행동력' }));
    apDots.appendChild(el('span', { class: 'ap-num', text: String(st.ap) }));
    for (let i = 0; i < st.maxAp; i += 1) apDots.appendChild(el('i', { class: `ap-dot${i < st.ap ? ' on' : ''}` }));
    coinsEl.dataset.coins = String(st.coins);
    coinsEl.title = '엽전 — 탭해서 상점 열기';
    clear(coinsEl);
    coinsEl.append(el('span', { class: 'coin', text: '🪙' }), String(st.coins));
    // 8차 — 엔딩 후 자유 아지트 배너 · 특수 기상 특보 칩 · 상태이상 배지
    postEndingHost.innerHTML = '';
    if (st.ending) {
      mountPostEndingBanner(postEndingHost, {
        catName: st.catName,
        endingTitle: st.ending.title,
        cycleCount: st.playthroughCount || 1,
        onStartNewGamePlus: () => {
          // v2.3 — 새 회차도 앨범·도감·엔딩 보존 수량 확인창을 거친다
          confirmNewCatFlow(shell);
        },
        requestConfirm: true,
      });
      postEndingHost.appendChild(
        el('button', { class: 'btn ghost post-ending-credits-btn', text: '🎬 추억 크레딧 보기', onclick: () => openCredits(shell) })
      );
    }
    if (st.specialWeather) mountWeatherBanner(weatherHost, { weatherId: st.specialWeather, week: st.week });
    else weatherHost.innerHTML = '';
    renderConditionBadge(conditionHost, st.activeCondition, () => openCare(shell));
    // v4.2.1 — 방치 누적 상시 표시: 정의·현재치·회복법을 메인에서 바로 확인 (스케줄 실행 주는 방치로 세지 않음)
    {
      const ng = neglectStatus(st);
      const ngCls = ng.level === 'critical' || ng.level === 'danger' ? ' is-danger' : ng.level === 'caution' ? ' is-caution' : '';
      conditionHost.appendChild(
        el('div', {
          class: `territory-badge v421-neglect-badge${ngCls}`,
          'data-neglect-badge': '1',
          'data-neglect-weeks': String(ng.weeks),
          'data-neglect-limit': String(ng.limit),
          'data-neglect-pct': String(ng.pct),
          'data-neglect-level': ng.level,
          text: `🕯️ 방치 ${ng.weeks}/${ng.limit}주 (${ng.pct}%) · 무행동 주만 누적 · 잘 돌본 주 1번=방치 -1주`,
        })
      );
    }
    // v4.2 — 살림 위기 배지: 1/3주 살림이 빠듯해요! · 2/3주 이대로면 떠나갈지 몰라요! (사냥놀이·구역 민원으로 회복)
    if (st.householdStrain && (st.householdStrain.level === 'tight' || st.householdStrain.level === 'danger')) {
      const sw = st.householdStrain;
      conditionHost.appendChild(
        el('div', {
          class: `territory-badge v42-strain-badge is-${sw.level}`,
          'data-strain-badge': sw.level,
          'data-strain-streak': String(sw.streak || 0),
          style: sw.level === 'danger'
            ? { background: '#fde8e8', borderColor: '#f0a3a3', color: '#9b1c1c', fontWeight: '900' }
            : { background: '#fef3c7', borderColor: '#fcd34d', color: '#8a4a0e', fontWeight: '900' },
          text: `${sw.label || `⚠️ 살림이 빠듯해요! (${sw.streak || 1}/3주)`} — 사냥놀이·구역 민원으로 엽전을 회복하세요`,
        })
      );
    }
    // 9차 — 사료 자리 점유 버프 · 벨라의 무료 사료 배지
    if (st.territoryBuff && st.territoryBuff.weeksLeft > 0) {
      const tb = st.territoryBuff;
      const disc = Math.round((tb.weeklyEffect?.foodCostDiscount || 0) * 100);
      conditionHost.appendChild(
        el('div', {
          class: 'territory-badge',
          text: `🍽️ ${tb.name} 점유 · ${tb.weeksLeft}주 남음 (매주 배부름 +${tb.weeklyEffect?.fullness ?? 15} · 사료비 ${disc}% 할인)`,
        })
      );
    }
    if ((st.freeFoodWeeks || 0) > 0) {
      conditionHost.appendChild(
        el('div', { class: 'territory-badge free-food', text: `🥣 벨라의 최고급 사료 · ${st.freeFoodWeeks}주간 사료비 0엽전` })
      );
    }
    // v4.0 — 졸업 고양이(선배) 아지트 방문 배너 + 응원 간식 수령
    seniorHost.innerHTML = '';
    if (st.seniorVisit && !st.seniorVisit.claimed) {
      renderSeniorCatVisitorBanner(seniorHost, st.seniorVisit, () => {
        const res = typeof e.claimSeniorVisitGift === 'function' ? e.claimSeniorVisitGift() : { ok: false };
        if (res && res.ok) shell.toast(`🎁 ${st.seniorVisit.senior.name}의 응원 간식! 엽전 +${res.coins} · 기분 +${res.mood}`, 2200);
        shell.refresh();
      });
    }
    // v4.0 — 휴식 없는 강행군 경고/위기 배너 (v4.3.2: 엔딩 후 자유 아지트에서는 피로 경고를 띄우지 않는다)
    tensionHost.innerHTML = '';
    if (!st.ending) renderTensionBanner(tensionHost, evaluateConditionTension(st));
    // 조건부 배지(엔딩 배너·특보·상태이상·점유·선배 방문·위기감)가 하나라도 있을 때만 줄을 보인다
    const hasCond = !!(
      postEndingHost.childElementCount ||
      weatherHost.childElementCount ||
      conditionHost.childElementCount ||
      seniorHost.childElementCount ||
      tensionHost.childElementCount
    );
    condRow.classList.toggle('on', hasCond);
    headEl.innerHTML = '';
    headEl.appendChild(el('span', { class: 'name', text: st.catName }));
    headEl.appendChild(el('span', { class: 'meta', text: `${e.breed.label} · ${e.stage.label}` }));
    headEl.appendChild(el('span', { class: 'trait', text: `기질 ${e.trait === 'tame' ? '순응' : e.trait === 'wild' ? '야생' : '호기심'}` }));

    clear(barsHost);
    barsHost.appendChild(shell.statBars());
    clear(needsHost);
    needsHost.appendChild(shell.needChips());

    // v3.0 — 메인 버튼: 📅 이번 주 스케줄 · 🥣 돌봄 · 📸 추억 앨범 · 🛍️ 상점 · ☰ 메뉴 + 🗺 동네로 나가기(보조 탐험)
    // v4.0.6 — '⏭ 이번 주 마감' 버튼 삭제(스케줄을 편성·실행해야 주가 진행된다)
    const schedInfo = typeof e.scheduleInfo === 'function' ? e.scheduleInfo() : null;
    scheduleBtn.innerHTML = '';
    scheduleBtn.dataset.executed = st.scheduleExecuted ? '1' : '0';
    scheduleBtn.append(
      el('span', { class: 'lb', text: '📅 이번 주 스케줄' }),
      el('span', {
        class: 'sub',
        text: st.scheduleExecuted
          ? '✅ 3칸 실행 완료 · 주간 결산'
          : schedInfo
            ? `${schedInfo.stageLabel} · ${schedInfo.slots.map((id) => ({ hunt_forage: '사냥', fish_heist: '서리', patrol_clash: '순찰', social_parttime: '인사', train_groom: '훈련', rest_walk: '휴식' }[id] || '일정')).join('·')}`
            : '3칸 편성',
      })
    );
    scheduleBtn.onclick = () => {
      // v4.4.1 — schedule_open 계측은 openScheduleModal 안 1곳에서만 기록(이중 계측 제거)
      openScheduleModal(shell);
    };

    // v3.2 — 메인 중복 '🎮 미니게임' 버튼은 제거하고 '📅 이번 주 스케줄' 하나로 통일
    //        (연습용 미니게임 목록은 ☰ 메뉴 > 연습 미니게임 안에만 있다)
    goBtn.textContent = `동네로 나가기 (행동력 ${st.ap})`;
    goBtn.disabled = st.ap <= 0;
    goBtn.classList.toggle('is-disabled', st.ap <= 0);
    goBtn.onclick = () => {
      if (st.ap <= 0) return;
      e.recordActualTouch('town_open', '동네로 나가기');
      shell.mount('town');
    };

    const wcState = getCareSheetState(e.state.weeklyCare || {}, st.inventory || {});
    careBtn.innerHTML = '';
    careBtn.append(
      el('span', { class: 'lb', text: '🥣 돌봄' }),
      el('span', { class: 'sub', text: wcState.functionalExhausted ? '이번 주 완료' : `이번 주 ${wcState.functionalRemaining}/${wcState.functionalLimit}회 남음` })
    );
    careBtn.onclick = () => openCareSheetNow();

    const newAlbums = Array.isArray(st.recentAlbumIds) ? st.recentAlbumIds.length : 0;
    const dailyReady = e.dailyBonusClaimable();
    albumBtn.innerHTML = '';
    albumBtn.append(el('span', { class: 'lb', text: '📸 추억 앨범' }), el('span', { class: 'sub', text: `${(st.albumUnlocked || []).length}장 수집${newAlbums ? ` · 새 사진 ${newAlbums}` : ''}` }));
    albumBtn.onclick = () => {
      // v3.0 피드백 3 — 새 앨범이 있으면 첫 카드가 아니라 방금 얻은 새 사진으로 즉시 포커스
      shell.mount('album', { focusIds: Array.isArray(st.recentAlbumIds) ? st.recentAlbumIds.slice() : [], focusNewest: true });
    };

    shopBtn.innerHTML = '';
    shopBtn.append(el('span', { class: 'lb', text: '🛍️ 상점' }), el('span', { class: 'sub', text: '소품·간식' }));
    shopBtn.onclick = () => openShopShortcut();

    menuBtn.innerHTML = '';
    menuBtn.append(el('span', { class: 'lb', text: '☰ 메뉴' }));
    const hasNews = newAlbums > 0 || dailyReady || (typeof e.dreamBadgeCount === 'function' && e.dreamBadgeCount() > 0);
    if (hasNews) menuBtn.appendChild(el('span', { class: 'home-news-dot', 'data-news-dot': '1', 'aria-label': '새 소식' }));
    menuBtn.onclick = () => openMenuDrawerNow();

    stage.setStage({
      season: e.seasonId,
      timeOfDay: e.stageTimeOfDay(),
      breed: e.breed.id,
    });
    // v3.4 — 배치된 소품(placedProps)만 무대에 반영 (토글·구매 직후 즉시)
    stage.setPlacedProps(st);
    // v3.2 — 1~4주차: 차분히 앉아 눈 감은(1주) / 눈 뜬(2~4주) 아기 · 5주차~: 프메 모드
    stage.setBabyPhase({ babyMode, eyesClosed: phaseGuard.eyesClosed });
    // v4.1 — 성장 단계(아기→꼬마냥→청소년냥→어른냥) 크기·자세 반영
    const growth = typeof e.stage === 'object' ? e.stage : null;
    if (growth && typeof stage.setGrowthStage === 'function') stage.setGrowthStage(growth);
    stageWrap.dataset.growthStage = growth ? growth.id : '';
    stageWrap.dataset.growthScale = growth ? String(growth.scale) : '';
    stage.setMood(moodFor(e));

    // v4.7 — 아지트 교감: 아기 시절(1~4주)에는 예전 터치 반응 그대로, 5주차+만 살아있는 교감 + 도구 막대
    const touchOn = !babyMode;
    touchToolsBar.hidden = !touchOn;
    if (stage.setTouchController) {
      const want = touchOn ? touchCtrl : null;
      if (stage.touch !== want) stage.setTouchController(want);
    }
    ensureAzitTouchState();
    if (touchOn) refreshTouchTools();
  }

  /** v2.4 P0-2 — 돌봄 실행 + 돌봄 시트에 돌려줄 결과
   *  v2.6 — 사료/간식 0개여도 엽전이 있으면 즉시 구매 후 급여(careWithInstantBuy) · 원터치 연속 돌봄은 터치 1회만 센다 */
  function performCare(careId, { recordTouch = true } = {}) {
    if (recordTouch) e.recordActualTouch('care', careId);
    const needBuy = (careId === 'feed' || careId === 'churu') && (e.state.inventory[careId === 'feed' ? 'dryFood' : 'churu'] || 0) <= 0;
    const res = needBuy ? e.careWithInstantBuy(careId) : e.care(careId);
    const wc = e.state.weeklyCare || {};
    if (!res.ok) {
      if (res.reason === 'WEEKLY_CARE_LIMIT') {
        return { ok: false, reason: res.reason, message: res.message || '이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요', weeklyState: wc, inventory: e.state.inventory };
      }
      if (res.reason === 'need_coins_for_food') {
        shell.toast('엽전이 모자라요 — 보상형 광고는 곧 열려요.', 1800);
        return { ok: false, reason: res.reason, showRewardedAdInSheet: true, message: '엽전이 모자라요', weeklyState: wc, inventory: e.state.inventory };
      }
      if (res.reason === 'NO_FOOD') shell.toast('밥이 떨어졌어요. 돌봄 시트에서 엽전으로 바로 살 수 있어요.');
      else if (res.reason === 'NO_CHURU') shell.toast('간식이 없어요.');
      else if (res.reason === 'NO_AP') shell.toast('행동력이 부족해요.');
      const msg = res.reason === 'NO_FOOD' ? '밥이 떨어졌어요' : res.reason === 'NO_CHURU' ? '간식이 없어요' : res.reason === 'NO_AP' ? '행동력이 부족해요' : '지금은 할 수 없어요';
      return { ok: false, reason: res.reason, message: msg, weeklyState: wc, inventory: e.state.inventory };
    }
    if (res.line) say(res.line.text, s.catName);
    if (stage && typeof stage.playFeedback === 'function') stage.playFeedback(careId);
    if (window.CM && window.CM.audio) {
      const sfx = { pet: 'purrPulse', feed: 'pour', churu: 'sparkle', play_toy: 'pop', groom: 'brush', nap: 'sleep' }[careId];
      if (sfx) window.CM.audio.play(sfx);
    }
    // 8차 — 상황별 고양이 음성: 발톱/빗질 거절(상태이상·기분 나쁨)은 하악질(hiss)로
    if (careId === 'groom' && (e.state.activeCondition === 'cond_scratched_paw' || e.state.mood < 30)) voice('hiss');
    else if (careId === 'pet') voice(e.state.mood >= 60 ? 'purr' : 'meow');
    else if (careId === 'feed' || careId === 'churu') voice(e.stage.id === 'baby' ? 'kitten_mew' : 'purr');
    else if (careId === 'play_toy') voice('chatter');
    else if (careId === 'groom') voice('meow');
    else voice('purr');
    if (res.reactionOnly) {
      shell.refresh();
      return { ok: true, reactionOnly: true, message: res.message || '기분 좋게 꼬리를 흔들어요.', weeklyState: e.state.weeklyCare, inventory: e.state.inventory };
    }
    if (res.weatherBonus && Object.keys(res.weatherBonus).length) {
      const w = e.specialWeatherDef;
      if (w) shell.toast(`${w.emoji} ${w.title} 돌봄 보정 적용!`);
    }
    if (res.questsDone && res.questsDone.length) shell.toast(`📜 의뢰 달성: ${res.questsDone[0].text}`);
    shell.announceAlbum(res.newAlbum || []);
    shell.refresh();
    if (res.kneading) {
      // 8차 — 꾹꾹이 · 눈키스 특별 이벤트 모달
      import('./story_flow.js').then((m) => m.runPending(shell));
    } else if (res.dream) {
      // 7차 — 낮잠(방석 휴식) 꿈 모달 → 닫으면 이어서 대기 화면(주간 정산 등) 처리
      import('./story_flow.js').then((m) => m.runPending(shell));
    } else if (careId === 'nap' && e.state.ap <= 0) {
      e.state.fsmState = 'WEEK_SETTLE';
      import('./story_flow.js').then((m) => m.runPending(shell));
    }
    const done = 0;
    return {
      ok: true,
      message: (e.state.weeklyCare?.functionalCount || 0) >= 3 ? '이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요' : '돌봄 완료!',
      weeklyState: e.state.weeklyCare,
      inventory: e.state.inventory,
    };
  }

  /** v2.5 — 메인 「돌봄」 버튼 → 돌봄 6종 바텀시트 (열기 1터치 · 연속 클릭 · 3회 소진 시 자동 닫힘)
   *  v2.6 — 원터치 연속 돌봄(1탭 · 자동 닫힘) · 시트 내 엽전 즉시 구매 · 엽전 부족 시에만 광고 노출 */
  function openCareSheetNow() {
    e.recordActualTouch('care_open', '돌봄');
    let ctrl = null;
    ctrl = openCareSheet({
      container: document.body,
      weeklyCareState: e.state.weeklyCare || {},
      inventory: e.state.inventory || {},
      continuousMode: true,
      autoCloseDelay: 750,
      onAction: (careId) => performCare(careId),
      getSupply: () => (typeof e.careSupplyStatus === 'function' ? e.careSupplyStatus() : null),
      onBuySupply: (itemId) => {
        const label = itemId === 'dryFood' ? '사료' : '츄르';
        const res = e.buy(itemId);
        if (!res || !res.ok) return { ok: false, message: `엽전이 모자라요 (${res && res.price ? res.price : ''}🪙 필요)` };
        shell.refresh();
        return { ok: true, message: `🍚 ${label} 1개 구매! (남은 엽전 ${res.coins})` };
      },
      onClickAd: () => shell.openCoinAd(),
      onOneTouchChain: () => {
        // 터치 1회 · 남은 기능성 돌봄을 한 번에 적용 · 실행 즉시 시트 자동 닫힘
        e.recordActualTouch('care_chain', '원터치 연속 돌봄');
        const priceDry = getItemPrice('dryFood', e.state);
        const priceChuru = getItemPrice('churu', e.state);
        const planState = { ...e.state, __dryFoodPrice: priceDry, __churuPrice: priceChuru };
        const remaining = Math.max(0, Number(e.state.weeklyCare?.functionalLimit ?? 3) - Number(e.state.weeklyCare?.functionalCount ?? 0));
        const plan = buildCarePlan(planState, remaining);
        const results = [];
        let pendingKnead = false;
        let pendingDream = false;
        const albums = [];
        const out = runOneTouchChainCare({
          state: e.state,
          plan: plan.length ? plan : null,
          applyCareAction: (careId) => {
            const r = performCare(careId, { recordTouch: false });
            results.push(r);
            if (r && r.kneading) pendingKnead = true;
            if (r && r.dream) pendingDream = true;
            if (r && Array.isArray(r.newAlbum)) albums.push(...r.newAlbum);
            return r;
          },
          closeCareSheet: () => (ctrl ? ctrl.close() : null),
        });
        const done = out.executed;
        shell.toast(done > 0 ? `✨ 원터치 연속 돌봄 ${done}회 완료!` : '이번 주 돌봄을 마쳤어요.', 1700);
        shell.announceAlbum(albums);
        shell.refresh();
        if (pendingKnead || pendingDream) import('./story_flow.js').then((m) => m.runPending(shell));
      },
      onClose: () => shell.refresh(),
    });
    return ctrl;
  }

  /** v2.4 P0-1 — 메인 「메뉴 ☰」 버튼 → 20개 메뉴 4그룹 드로어 */
  function openMenuDrawerNow() {
    const st = e.state;
    let highlightMenuId = null;
    const dreamBadge = typeof e.dreamBadgeCount === 'function' ? e.dreamBadgeCount() : 0;
    if (e.dailyBonusClaimable()) highlightMenuId = 'attendance';
    else if (dreamBadge > 0) highlightMenuId = 'notebook';
    else if (Array.isArray(st.recentAlbumIds) && st.recentAlbumIds.length) highlightMenuId = 'diary';
    // v4.11.1 — 메뉴 드로어 하단 보상형 광고 진입점(남은 n/3회 · 눌러도 가짜 지급 없이 안내)
    // v4.11.1.1 — 부족 시점에만 노출: 돌봄 공급 단일 부족 판정(careSupplyStatus().showRewardedAdInSheet)일 때만 진입점을 넘긴다
    const supplyNow = typeof e.careSupplyStatus === 'function' ? e.careSupplyStatus() : null;
    const shortfallNow = !!(supplyNow && supplyNow.showRewardedAdInSheet);
    const adInfo = shortfallNow && typeof e.adCoinInfo === 'function' ? e.adCoinInfo() : null;
    return openMenuDrawer({
      container: document.body,
      highlightMenuId,
      badges: dreamBadge > 0 ? { notebook: `꿈 ${dreamBadge}` } : null,
      adEntry: adInfo ? { ...adInfo, onClick: () => shell.openCoinAd() } : null,
      onSelect: (id) => {
        switch (id) {
          case 'practice_minigames': return openMinigamePicker(shell);
          case 'diary': return openDiary(shell);
          case 'notebook': return openV35JournalSheet(shell);
          case 'rumor_board': return openBoard(shell);
          case 'memory_box': return openRareMoments(shell);
          case 'attendance': return openDaily(shell);
          case 'bonds': return openNpcRelation(shell);
          case 'codex': return openEncyclopediaSheet(shell);
          case 'achievements': return openAchievementsSheet(shell);
          case 'titles': return openTitlesSheet(shell);
          case 'friends': return openFriends(shell);
          case 'snack_craft': return openSnackCraft(shell);
          case 'azit_decor': return openAzitDecor(shell, stageWrap, stage);
          case 'props': return openDecorReactionsSheet(shell);
          case 'jukebox': return openJukebox(shell);
          case 'butler_support': return openIapShop(shell);
          case 'settings': return openSettings(shell);
          case 'backup': return openBackup(shell);
          case 'tutorial': return startTutorial(shell);
          case 'faq': return openHelpFaq(shell);
          case 'credits': return openCredits(shell);
          default: return null;
        }
      },
    });
  }

  update();

  return {
    update,
    destroy() {
      clearTimeout(bubbleTimer);
      try { if (touchCtrl && touchCtrl.destroy) touchCtrl.destroy(); } catch (err) { /* 무시 */ }
      try { if (window.__azitTouch === touchCtrl) window.__azitTouch = null; } catch (err) { /* 무시 */ }
      stage.destroy();
      weather.destroy();
    },
  };
}

/* ---------------------------------------------------------------- 7차 배치 시트 열기 */

function openBoard(shell) {
  const e = shell.engine;
  return openTownBoardSheet(document.body, {
    posts: e.boardPosts(),
    likedIds: e.boardLikedIds(),
    onToggleLike: (postId, isLiked) => {
      e.setBoardLike(postId, isLiked);
    },
    onClose: () => shell.refresh(),
  });
}

function openRareMoments(shell) {
  const e = shell.engine;
  const s = e.state;
  const flags = Object.keys(s.storyFlags || {}).filter((k) => s.storyFlags[k]);
  return openRareMomentsSheet(document.body, {
    unlockedFlags: flags,
    unlockedMomentIds: s.rareMomentsUnlocked || [],
    onClose: () => shell.refresh(),
    artSuffix: e.breed.artSuffix,
  });
}

/* ---------------------------------------------------------------- 6차 배치 시트 열기 */

/** v3.4 — 아지트 꾸미기 모달 (구매 완료한 소품만 · [아지트에 놓기]/[치우기] 실시간 반영) */
function openAzitDecor(shell, stageWrap, stage, initialPreviewId = null) {
  const e = shell.engine;
  const stg = stage || shell.lastStage;
  ensureAzitPropState(e.state);
  const cb = stg && typeof stg.getCatBox === 'function' ? stg.getCatBox() : null;
  const cutNow = (cb && cb.cut) || 'happy';
  return openAzitDecorModal(e.state, {
    mountEl: document.body,
    azitStage: stg,
    initialPreviewId,
    getPrice: (id) => getItemPrice(id, e.state),
    onBuy: (id) => {
      const res = e.buyShopItem(id);
      if (res && res.ok) {
        e.save();
        shell.refresh();
      }
      return res;
    },
    catSpriteUrl: assetUrl(`assets/sprites/${e.breed.sprite}_${cutNow}.webp`),
    season: e.seasonId,
    onOpenShop: () => openShop(shell),
    onUpdate: () => {
      e.save();
      shell.refresh();
    },
    onToast: (msg) => shell.toast(msg, 1500),
    onClose: () => {
      e.save();
      shell.refresh();
    },
  });
}

function openDiary(shell) {
  const e = shell.engine;
  return openDiarySheet({
    container: document.body,
    entries: e.state.diaryEntries || [],
    catName: e.state.catName || '아기 고양이',
    onClose: () => shell.refresh(),
  });
}

function openJukebox(shell) {
  const e = shell.engine;
  const s = e.state;
  const visitedSeasons = new Set([...(s.visitedSeasons || []), e.seasonId]);
  const seasonTrack = { spring: 'bgm_spring', summer: 'bgm_summer', autumn: 'bgm_autumn', winter: 'bgm_winter' };
  const unlocked = [];
  for (const [season, track] of Object.entries(seasonTrack)) if (visitedSeasons.has(season)) unlocked.push(track);
  if ((s.minigamePlays || 0) >= 1) unlocked.push('bgm_play');
  const endings = new Set([...(s.seenEndings || []), ...((e.meta && e.meta.unlockedEndings) || [])]);
  if (endings.size >= 1 || s.ending) unlocked.push('bgm_ending');
  const valid = new Set(JUKEBOX_TRACKS.map((t) => t.id));
  const SCENE_OF = { bgm_spring: 'spring', bgm_summer: 'summer', bgm_autumn: 'autumn', bgm_winter: 'winter', bgm_play: 'playful', bgm_ending: 'winter' };
  return mountJukebox({
    container: document.body,
    unlockedTracks: unlocked.filter((id) => valid.has(id)),
    onPlayTrack: (trackId) => {
      const audio = window.CM && window.CM.audio;
      if (!audio) return;
      if (audio.ensure) audio.ensure();
      if (audio.unlock) audio.unlock();
      if (!audio.bgmOn && audio.setBgm) audio.setBgm(true);
      audio.setScene(SCENE_OF[trackId] || 'home');
    },
    onStopTrack: () => {
      if (window.CM && window.CM.audio) window.CM.audio.setScene(shell.audioSceneFor(shell.screen));
    },
    onClose: () => {
      if (window.CM && window.CM.audio) window.CM.audio.setScene(shell.audioSceneFor(shell.screen));
    },
  });
}

function openTitlesSheet(shell) {
  const titles = shell.engine.state.titles || [];
  const body = el('div', { class: 'sheet-body' }, [
    el('p', { class: 'ev-desc', text: '계절 축제와 계절 평가전에서 얻은 칭호입니다.' }),
    titles.length
      ? el(
          'div',
          { class: 'title-list' },
          titles.map((t) => el('div', { class: 'settle-row title-row' }, [el('span', { class: 'k', text: '🏅' }), el('span', { class: 'v', text: t.name, style: { fontWeight: '700' } }), el('span', { class: 'd', text: t.source || '' })]))
        )
      : el('div', { class: 'town-tip', text: '아직 보유한 칭호가 없어요. 11·23·35·47주의 계절 축제와 동네 지도의 계절 평가전에서 칭호를 얻을 수 있습니다.' }),
  ]);
  shell.open(
    el('div', { class: 'sheet title-sheet' }, [
      el('div', { class: 'sheet-head' }, [el('h3', { text: `🏅 칭호 ${titles.length}종` })]),
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

function moodFor(e) {
  const s = e.state;
  if (s.needs.full < 32) return 'hungry';
  if (s.stats.stamina < 28) return 'sleepy';
  if (s.mood >= 82) return 'playful';
  if (s.mood >= 68) return 'happy';
  return 'calm';
}

function applyPropEffect(e, actionType) {
  const s = e.state;
  if (actionType === 'eat') s.needs.full = Math.min(100, s.needs.full + 6);
  else if (actionType === 'sleep') s.stats.stamina = Math.min(100, s.stats.stamina + 4);
  else if (actionType === 'play') s.mood = Math.min(100, s.mood + 4);
  else if (actionType === 'scratch') s.needs.clean = Math.max(0, s.needs.clean - 2);
  else if (actionType === 'climb') s.stats.stamina = Math.max(0, s.stats.stamina - 1);
}

/* v2.4 — 손맛 놀이 선택 시트(openMinigamePicker)는 minigame.js 로 옮겨 동네 화면에서 연다 */

/* ---------------------------------------------------------------- 8차 최종 통합 시트 열기 */

function openCare(shell) {
  const e = shell.engine;
  const condId = e.state.activeCondition;
  if (!condId) {
    shell.toast('지금은 컨디션이 양호해요 🐾');
    return;
  }
  return openCarePlusSheet(document.body, {
    conditionId: condId,
    coins: e.state.coins,
    onTreat: (result) => {
      const out = e.commitConditionTreatment(result);
      if (out && out.ok) {
        if (out.cured) shell.toast(`✨ ${result.treatment.label} — 컨디션 회복 완료!`);
        else shell.toast(`🐾 조금 나아졌어요. 엽전 ${out.spentCoins || 0}🪙 사용`);
        shell.refresh();
      }
    },
    onClose: () => shell.refresh(),
  });
}

function openSnackCraft(shell) {
  const e = shell.engine;
  const ingName = Object.fromEntries(SNACK_INGREDIENTS.map((i) => [i.id, `${i.emoji} ${i.name}`]));
  const recipes = SNACK_RECIPES.map((r) => ({
    id: r.id,
    name: `${r.emoji} ${r.name}`,
    desc: r.description,
    effectText: Object.entries(r.bonuses || {})
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${({ obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대감', stamina: '체력' })[k] || k} +${Math.max(1, Math.round(v * STAT_GAIN_SCALE))}`)
      .join(' · '),
    ingredients: r.ingredients.map((id) => ({ id, name: ingName[id] || id, count: 1 })),
  }));
  return openSnackCraftSheet({
    container: document.body,
    recipes,
    inventory: e.state.snackIngredients || {},
    onCraft: (recipeUi) => {
      const def = SNACK_RECIPES.find((r) => r.id === recipeUi.id);
      const out = e.applyCraftedSnack(def);
      shell.toast(`🍪 '${def.name}' 완성! ${def.reactionLine.slice(0, 22)}…`);
      shell.announceAlbum(out.newAlbum || []);
      shell.refresh();
    },
    onClose: () => shell.refresh(),
  });
}

function openIapShop(shell) {
  const e = shell.engine;
  // v2.4 P1-4 — 실연동 전 결제는 '준비 중'으로만 표시한다 (모의 구매 없음)
  return openIapShopSheet({
    container: document.body,
    ownedProductIds: e.state.iapOwned || [],
    onMockPurchase: () => {
      shell.toast('🛍️ 집사 응원 상점은 앱 출시와 함께 열려요.');
    },
    onClose: () => shell.refresh(),
  });
}

function openDaily(shell) {
  const e = shell.engine;
  return openDailyBonusSheet(document.body, {
    bonusState: e.state.dailyBonus,
    onClaim: (res) => {
      const out = e.claimDaily();
      if (out.ok) {
        shell.toast(`🎁 ${out.reward.day}일차 출석 보상: ${out.reward.desc}`);
        shell.refresh();
      }
    },
    onClose: () => shell.refresh(),
  });
}

function openProfile(shell) {
  const e = shell.engine;
  const ps = e.profileStats();
  ps.avatarImg = ps.avatarImg ? assetUrl(ps.avatarImg) : null;
  // v2.6 — 이야기 쿨다운(8주 · 회차 최대 3회) 확인 위치: 메뉴 ☰ → 수첩(내 고양이 수첩)의 '⏳ 이야기 쿨다운' 블록
  ps.cooldownSummary = buildCooldownSummary(e);
  return openCatProfileSheet(document.body, ps);
}

/** v2.6 — state.cooldownTracker 를 화면용으로 요약 (사건·꿈·축제·조우 공통 8주 · 3회) */
function buildCooldownSummary(e) {
  const s = e.state || {};
  const tracker = s.cooldownTracker || {};
  const week = s.week || 1;
  const cdWeeks = PACING_RULES.DEFAULT_COOLDOWN_WEEKS;
  const maxTrig = PACING_RULES.DEFAULT_MAX_TRIGGERS;
  const entries = Object.entries(tracker)
    .map(([key, rec]) => {
      const [cat, ...rest] = key.split(':');
      const id = rest.join(':');
      const lastWeek = Number(rec?.lastWeek ?? -999);
      const count = Number(rec?.count ?? 0);
      const since = week - lastWeek;
      const remaining = Math.max(0, cdWeeks - since);
      const left = Math.max(0, maxTrig - count);
      const status = left <= 0 ? `최대 ${maxTrig}회 도달` : remaining > 0 ? `쿨다운 ${remaining}주 남음` : '다음 탐험부터 가능';
      return { key, cat, id, count, lastWeek, since, remaining, left, status };
    })
    .sort((a, b) => (b.lastWeek || 0) - (a.lastWeek || 0))
    .slice(0, 10);
  return { week, cooldownWeeks: cdWeeks, maxTriggers: maxTrig, totalTracked: Object.keys(tracker).length, entries };
}

function openFriends(shell) {
  const e = shell.engine;
  return openStrayFriendsSheet({
    container: document.body,
    affinityMap: e.state.strayFriends || {},
    activeCompanionId: e.state.activeCompanion,
    onToggleCompanion: (friend) => {
      const res = e.setCompanion(friend ? friend.id : null);
      if (friend && res) shell.toast(`🐾 ${friend.name}${pickParticleKo(friend.name, '와(과)')} 함께 산책을 떠나요!`);
      shell.refresh();
    },
    onClose: () => shell.refresh(),
  });
}

const NPC_ID_TO_V2 = { grandma: 'roof', fish: 'fish', conv: 'conv', vet: 'vet', kids: 'lot', tea_master: 'tea_master', lighthouse_keeper: 'lighthouse_keeper' };

function openNpcRelation(shell) {
  const e = shell.engine;
  const s = e.state;
  const npcRelations = {};
  for (const npc of DEFAULT_NPCS) {
    const v2Key = NPC_ID_TO_V2[npc.id] || npc.id;
    const bond = Number(s.npcBond?.[v2Key] || 0);
    npcRelations[npc.id] = { level: Math.min(5, Math.ceil(bond / 4)), maxLevel: 5 };
  }
  const flags = Object.keys(s.storyFlags || {}).filter((k) => s.storyFlags[k]);
  return openNpcRelationSheet(document.body, {
    npcRelations,
    unlockedFlags: flags,
    onOpenLetter: (reply) => showGiftLetter(shell, reply),
    onClose: () => shell.refresh(),
  });
}

function showGiftLetter(shell, reply) {
  if (!reply) return;
  shell.open(
    el('div', { class: 'sheet gift-reply-sheet' }, [
      el('div', { class: 'sheet-head' }, [
        el('h3', { text: `✉️ ${reply.npcName}의 답례 편지` }),
        el('span', { class: 'badge-type', text: '인연 수첩' }),
      ]),
      el('div', { class: 'sheet-body' }, [
        el('div', { class: 'gift-letter' }, [
          el('div', { class: 'gift-from', text: `From. ${reply.npcName}` }),
          el('h4', { class: 'gift-letter-title', text: reply.letterTitle }),
          el('p', { class: 'gift-letter-body', text: reply.letterBody }),
        ]),
      ]),
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

function openSettings(shell) {
  const e = shell.engine;
  return openSettingsSheet({
    container: document.body,
    settings: e.state.settings || {},
    storageKey: 'catmaker_v2_settings',
    ambientOn: e.state.ambientOn !== false,
    soundOn: !(window.CM && window.CM.audio && window.CM.audio.muted),
    onChange: (next) => {
      e.applySettings(next);
      shell.refresh();
    },
    onToggleAmbient: (on) => {
      e.state.ambientOn = !!on;
      e.save();
      shell.syncAmbient();
      shell.refresh();
    },
    onToggleSound: (on) => {
      if (!window.CM || !window.CM.audio) return;
      const muted = !!window.CM.audio.muted;
      if (on === muted) window.CM.audio.toggleMute();
      shell.syncAmbient();
      shell.refresh();
    },
    onReplayTutorial: () => startTutorial(shell),
    onNewCat: () => confirmNewCatFlow(shell),
    onResetAll: () => confirmWipeFlow(shell),
    onClose: () => {
      shell.refresh();
      shell.renderChrome();
    },
  });
}

function openBackup(shell) {
  const e = shell.engine;
  return openSaveBackupSheet({
    container: document.body,
    storageKey: 'catmaker.v2.save',
    getSaveData: () => e.state,
    getCounts: () => resetCountsFor(shell),
    onRestore: (parsed) => {
      import('../core/engine.js').then((m) => {
        const resumed = m.Engine.resume();
        if (resumed) {
          shell.use(resumed);
          shell.mount('home');
          shell.toast('💾 세이브를 복원했어요.');
        }
      });
    },
    onReset: () => {
      // v2.3 — 전체 초기화는 보존 기록(앨범·도감·엔딩)까지 삭제한다
      clearState();
      clearMeta();
      location.reload();
    },
    onClose: () => shell.refresh(),
  });
}

function openHelpFaq(shell) {
  return openHelpFaqSheet(document.body, { onClose: () => shell.refresh() });
}

function openCredits(shell) {
  const e = shell.engine;
  const data = e.creditsData();
  return openCreditsOverlay({
    container: document.body,
    ...data,
    onClose: () => shell.refresh(),
  });
}

export default mountHome;
