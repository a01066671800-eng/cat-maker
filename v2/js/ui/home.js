// 아지트 홈 — 실시간 무대(AzitStage + SeasonWeatherFX) + 돌봄 + 미니게임 입구 + 업적/도감/상점
import { el, clear, assetUrl } from './dom.js';
import { AzitStage } from '../stage/azit_stage.js';
import { SeasonWeatherFX } from '../stage/season_weather_fx.js';
import { pickAzitLine } from '../data/azit_lines.js';
import { STAT_LABEL } from '../core/store.js';
import { openMinigame, MINIGAMES } from './minigame.js';
import { openShop } from './shop.js';
import { openAchievementsSheet } from './achievements.js';
import { openEncyclopediaSheet } from './encyclopedia.js';
import { achievementStatus } from '../core/achievements_rules.js';
import { encyclopediaProgress } from '../core/encyclopedia_rules.js';
// 6차 배치 — 액세서리 · 일기장 · 주크박스 · 소품 반응 · 튜토리얼
import { openAccessorySheet, renderAccessoryOverlay } from './accessory_ui.js';
import { openDiarySheet } from './diary_ui.js';
import { mountJukebox, JUKEBOX_TRACKS } from './jukebox_ui.js';
import { startTutorial } from './tutorial_launcher.js';
import { openDecorReactionsSheet } from './decor_reactions.js';
import { getAccessoryById } from '../data/accessories_data.js';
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

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

const PROP_ANCHOR = {
  bowl: 'touch',
  cushion: 'cushion',
  scratcher: 'scratch',
  cattower: 'tower',
  fishing_rod: 'rod',
  toy: 'toy',
};

const CARE = [
  { id: 'pet', icon: '🖐️', label: '쓰다듬기', sub: '유대·순응' },
  { id: 'feed', icon: '🍚', label: '밥 주기', sub: '배부름', item: 'dryFood' },
  { id: 'churu', icon: '🍥', label: '간식', sub: '기분', item: 'churu' },
  { id: 'play_toy', icon: '🎣', label: '장난감', sub: '호기심' },
  { id: 'groom', icon: '🪮', label: '빗질', sub: '청결' },
  { id: 'nap', icon: '😴', label: '낮잠', sub: '체력 · AP1' },
];

export function mountHome(shell, root) {
  const e = shell.engine;
  const s = e.state;

  const chipSeason = el('span', { text: seasonBadge(e.seasonId) });
  const chipPhase = el('span', { text: `🕒 ${e.phaseName}` });
  const chipWeather = el('span', { text: '' });
  const bubble = el('div', { class: 'bubble' });
  const stageWrap = el('div', { class: 'stage-wrap' }, [
    el('canvas', { id: 'stageCanvas' }),
    el('canvas', { id: 'fxCanvas' }),
    el('div', { class: 'stage-chip' }, [chipSeason, chipPhase, chipWeather]),
    bubble,
  ]);

  const careGrid = el('div', { class: 'care-grid', 'data-tutorial': 'care' });
  const actions = el('div', { class: 'home-actions' });
  const headEl = el('div', { class: 'cat-head' });
  const barsHost = el('div');
  const needsHost = el('div');
  const menuRow = el('div', { class: 'home-menu-row' });
  // 8차 — 엔딩 후 자유 아지트 배너 · 특수 기상 특보 칩 · 상태이상 배지 호스트
  const postEndingHost = el('div', { class: 'post-ending-host' });
  const weatherHost = el('div', { class: 'weather-banner-host' });
  const conditionHost = el('div', { class: 'condition-badge-host' });

  const body = el('div', { class: 'home-body' }, [
    postEndingHost,
    weatherHost,
    conditionHost,
    headEl,
    barsHost,
    needsHost,
    menuRow,
    careGrid,
    actions,
  ]);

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

  root.appendChild(el('div', { class: 'home' }, [stageWrap, body]));

  /* ---------------------------------------------------------------- 무대 */
  const weather = new SeasonWeatherFX({ season: e.seasonId }).init(root.querySelector('#fxCanvas'));
  const stage = new AzitStage({
    season: e.seasonId,
    timeOfDay: e.stageTimeOfDay(),
    breed: e.breed.id,
    weatherFX: weather,
  }).init(root.querySelector('#stageCanvas'));

  stage.setMood(moodFor(e));
  shell.lastStage = stage; // QA·검증용 (무대 인스턴스)
  shell.currentStageWrap = stageWrap; // 액세서리 오버레이가 붙는 무대 래퍼

  let bubbleTimer = null;
  function say(text, who = null) {
    bubble.innerHTML = '';
    if (who) bubble.appendChild(el('span', { class: 'who', text: `${who}` }));
    bubble.appendChild(document.createTextNode(text));
    bubble.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 4200);
  }

  let lastTap = 0;
  // 착용 액세서리 오버레이가 무대 위 고양이를 따라다니게 한다 (슬롯별 머리·목·가슴 높이)
  let accFollowRaf = null;
  function followAccessories() {
    accFollowRaf = null;
    const layer = stageWrap.querySelector('.azit-acc-overlay');
    const ids = e.state.equippedAccessories || [];
    if (layer && ids.length) {
      const items = layer.querySelectorAll('.azit-acc-item');
      const cat = stage.cat;
      if (cat) {
        const sleeping = cat.state === 'interact' && cat.interactType === 'sleep';
        items.forEach((node, i) => {
          const acc = getAccessoryById(ids[i]);
          if (!acc) return;
          let dy = acc.slot === 'head' ? 72 : acc.slot === 'neck' ? 46 : 34;
          if (sleeping) dy -= 8;
          node.style.left = `${((cat.x / 390) * 100).toFixed(2)}%`;
          node.style.top = `${(((cat.y - dy) / 480) * 100).toFixed(2)}%`;
        });
        accFollowRaf = requestAnimationFrame(followAccessories);
      }
    }
  }
  function startFollowAccessories() {
    if (accFollowRaf === null) accFollowRaf = requestAnimationFrame(followAccessories);
  }

  stage.onTapCat(() => {
    const now = Date.now();
    if (now - lastTap > 1200) {
      e.state.mood = Math.min(100, e.state.mood + 1);
      e.recordCatTap();
      lastTap = now;
    }
    const stg = e.stage.id === 'baby' ? 'kitten' : e.stage.id;
    // 8차 — 엔딩 후 자유 아지트에서는 에필로그 대사(getEpilogueDialogue)를 보여 준다
    if (e.state.ending) {
      const epi = e.epilogueDialogue('pet');
      if (epi) say(epi.line, s.catName);
    } else {
      const line = pickAzitLine({ trait: e.trait, anchor: 'touch', stage: stg });
      say(line.text.replace('{CAT_NAME}', s.catName), s.catName);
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

  stage.onAction((ev) => {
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

  /* ---------------------------------------------------------------- 화면 갱신 */
  function update() {
    const st = e.state;
    // v2.3 — 계절 아이콘·특수 기상 우선 날씨 표기를 매 갱신마다 맞춘다 (겨울 🌸·함박눈 특보에 '맑음' 방지)
    chipSeason.textContent = seasonBadge(e.seasonId);
    chipPhase.textContent = `🕒 ${e.phaseName}`;
    const wxNow = weatherDisplay(st);
    chipWeather.textContent = `${wxNow.icon} ${wxNow.label}`;
    chipWeather.dataset.special = wxNow.special ? '1' : '0';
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
    headEl.innerHTML = '';
    headEl.appendChild(el('span', { class: 'name', text: st.catName }));
    headEl.appendChild(el('span', { class: 'meta', text: `${e.breed.label} · ${e.stage.label}` }));
    headEl.appendChild(el('span', { class: 'trait', text: `기질 ${e.trait === 'tame' ? '순응' : e.trait === 'wild' ? '야생' : '호기심'}` }));

    clear(barsHost);
    barsHost.appendChild(shell.statBars());
    clear(needsHost);
    needsHost.appendChild(shell.needChips());

    // 확장 메뉴: 업적·도감 (아지트/앨범 메뉴에서 목록·달성률 확인)
    clear(menuRow);
    const achDone = achievementStatus(st, e.meta).filter((a) => a.done).length;
    const encProg = encyclopediaProgress(st, e.meta);
    menuRow.appendChild(
      el('button', { class: 'menu-chip', text: `🏆 업적 ${achDone}/24`, onclick: () => openAchievementsSheet(shell) })
    );
    menuRow.appendChild(
      el('button', { class: 'menu-chip', text: `📖 도감 ${encProg.unlocked}/${encProg.total}`, onclick: () => openEncyclopediaSheet(shell) })
    );
    // 6차 배치 메뉴: 꾸미기 · 일기 · 주크박스 · 소품 반응 · 튜토리얼 · 칭호
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🎀 꾸미기', onclick: () => openAccessories(shell, stageWrap) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '📓 일기', onclick: () => openDiary(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🎵 주크박스', onclick: () => openJukebox(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🪴 소품', onclick: () => openDecorReactionsSheet(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '❓ 튜토리얼', onclick: () => startTutorial(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: `🏅 칭호 ${(st.titles || []).length}`, onclick: () => openTitlesSheet(shell) }));
    // 7차 배치 메뉴: 동네 소문 게시판 · 추억함(답례 편지 + 희귀 스냅)
    const boardCount = e.boardPosts().length;
    const lettersDone = NPC_REPLY_LETTERS.filter((l) => st.storyFlags && st.storyFlags[l.flag]).length;
    const momentsDone = (st.rareMomentsUnlocked || []).length;
    menuRow.appendChild(el('button', { class: 'menu-chip', text: `📌 소문판 ${boardCount}/${TOWN_BOARD_POSTS.length}`, onclick: () => openBoard(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: `💌 추억함 ${lettersDone + momentsDone}/${NPC_REPLY_LETTERS.length + RARE_MOMENTS.length}`, onclick: () => openRareMoments(shell) }));
    // 8차 최종 메뉴: 수첩 · 길냥이 친구 · 간식 공방 · 응원 상점 · 출석 · 인연 수첩 · 설정 · 백업 · FAQ · 크레딧
    const friendsMet = Object.values(st.strayFriends || {}).filter((v) => v > 0).length;
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '📔 수첩', onclick: () => openProfile(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: `🐾 친구 ${friendsMet}/${STRAY_FRIENDS.length}`, onclick: () => openFriends(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🍳 간식공방', onclick: () => openSnackCraft(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🛍️ 집사 응원', onclick: () => openIapShop(shell) }));
    const dailyReady = e.dailyBonusClaimable();
    menuRow.appendChild(el('button', { class: `menu-chip${dailyReady ? ' daily-ready' : ''}`, text: `🎁 출석${dailyReady ? ' ●' : ''}`, onclick: () => openDaily(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '📒 인연', onclick: () => openNpcRelation(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '⚙️ 설정', onclick: () => openSettings(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '💾 백업', onclick: () => openBackup(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '❓ FAQ', onclick: () => openHelpFaq(shell) }));
    menuRow.appendChild(el('button', { class: 'menu-chip', text: '🎬 크레딧', onclick: () => openCredits(shell) }));

    careGrid.innerHTML = '';
    for (const c of CARE) {
      const left = c.item ? st.inventory[c.item] || 0 : null;
      const dim = c.item ? left <= 0 : false;
      const btn = el('button', { class: `care-btn${dim ? ' dim' : ''}` }, [
        el('span', { class: 'ico', text: c.icon }),
        el('span', { class: 'lb', text: c.label }),
        el('span', { class: 'sub', text: left !== null ? `${c.item === 'dryFood' ? '남은 사료' : '남은 간식'} ${left}` : c.sub }),
      ]);
      btn.addEventListener('click', () => doCare(c, btn));
      careGrid.appendChild(btn);
    }

    actions.innerHTML = '';
    const settleBtn =
      st.ap <= 0
        ? el('button', {
            class: 'btn primary grow',
            text: '이번 주 마감하기',
            onclick: () => {
              st.fsmState = 'WEEK_SETTLE';
              import('./story_flow.js').then((m) => m.runPending(shell));
            },
          })
        : el('button', {
            class: 'btn primary grow',
            text: `동네로 나가기 (AP ${st.ap})`,
            onclick: () => shell.mount('town'),
          });
    actions.appendChild(
      el('button', {
        class: 'btn ghost',
        text: '🎮 손맛 놀이',
        onclick: () => openMinigamePicker(shell),
      })
    );
    actions.appendChild(
      el('button', {
        class: 'btn ghost',
        text: '🏪 상점',
        onclick: () => openShop(shell),
      })
    );
    if (settleBtn.setAttribute) settleBtn.setAttribute('data-tutorial', 'explore');
    actions.appendChild(settleBtn);

    stage.setStage({
      season: e.seasonId,
      timeOfDay: e.stageTimeOfDay(),
      breed: e.breed.id,
    });
    stage.setMood(moodFor(e));
    // 6차 배치 — 착용 중인 액세서리를 무대 위 고양이 좌표에 겹쳐 표시
    renderAccessoryOverlay(stageWrap, e.state.equippedAccessories || []);
    startFollowAccessories();
  }

  function doCare(c, btn) {
    const res = e.care(c.id);
    if (!res.ok) {
      if (res.reason === 'NO_FOOD') shell.toast('밥이 떨어졌어요. 동네 탐험에서 얻어 오세요.');
      else if (res.reason === 'NO_CHURU') shell.toast('간식이 없어요.');
      else if (res.reason === 'NO_AP') shell.toast('행동력이 부족해요.');
      return;
    }
    if (res.line) say(res.line.text, s.catName);
    if (stage && typeof stage.playFeedback === 'function') stage.playFeedback(c.id);
    if (window.CM && window.CM.audio) {
      const sfx = { pet: 'purrPulse', feed: 'pour', churu: 'sparkle', play_toy: 'pop', groom: 'brush', nap: 'sleep' }[c.id];
      if (sfx) window.CM.audio.play(sfx);
    }
    // 8차 — 상황별 고양이 음성: 발톱/빗질 거절(상태이상·기분 나쁨)은 하악질(hiss)로
    if (c.id === 'groom' && (e.state.activeCondition === 'cond_scratched_paw' || e.state.mood < 30)) voice('hiss');
    else if (c.id === 'pet') voice(e.state.mood >= 60 ? 'purr' : 'meow');
    else if (c.id === 'feed' || c.id === 'churu') voice(e.stage.id === 'baby' ? 'kitten_mew' : 'purr');
    else if (c.id === 'play_toy') voice('chatter');
    else if (c.id === 'groom') voice('meow');
    else voice('purr');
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
    } else if (c.id === 'nap' && e.state.ap <= 0) {
      e.state.fsmState = 'WEEK_SETTLE';
      import('./story_flow.js').then((m) => m.runPending(shell));
    }
  }

  update();

  return {
    update,
    destroy() {
      clearTimeout(bubbleTimer);
      if (accFollowRaf !== null) cancelAnimationFrame(accFollowRaf);
      accFollowRaf = null;
      if (shell.currentStageWrap === stageWrap) shell.currentStageWrap = null;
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

function openAccessories(shell, stageWrap) {
  const e = shell.engine;
  const stageEl = shell.currentStageWrap || stageWrap;
  return openAccessorySheet({
    container: document.body,
    gameState: e.accessoryStateView(),
    ownedIds: e.state.ownedAccessories || [],
    equippedIds: e.state.equippedAccessories || [],
    stageElement: stageEl,
    onBuy: (acc) => {
      e.recordAccessoryBuy(acc);
      if (sfxAllowed() && window.CM && window.CM.audio) window.CM.audio.play('coin');
      shell.refresh();
    },
    onEquipChange: (ids) => {
      e.setEquippedAccessories(ids);
      if (sfxAllowed() && window.CM && window.CM.audio) window.CM.audio.play('pop');
      shell.refresh();
    },
    onClose: () => shell.refresh(),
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

function openMinigamePicker(shell) {
  const e = shell.engine;
  const schedule = e.minigameSchedule();
  const byId = Object.fromEntries(schedule.map((x) => [x.id, x]));
  const unlockedCount = schedule.filter((x) => x.unlocked).length;
  const next = schedule.find((x) => !x.unlocked);
  const diff = e.difficulty;
  const prof = e.difficultyProfile;
  const body = el('div', { class: 'sheet-body mg-picker-body' }, [
    el('div', { class: 'mg-picker-head' }, [
      el('div', { class: 'mg-diff-line', 'data-difficulty': String(diff), text: `난이도 ${diff} · ${prof.label} — 보상 ${prof.rewardMultiplier}x` }),
      el('div', { class: 'mg-unlock-line', text: `해금 ${unlockedCount}/${schedule.length}종${next ? ` · 다음: ${next.unlockWeek}주차 「${next.title}」` : ' · 전부 해금!'}` }),
    ]),
    el('p', { class: 'ev-desc', text: '4주 간격으로 순차 해금되는 손맛 미니게임 17종입니다. 주차·성장 단계에 따라 난이도(1~4)와 보상(1.0x→2.0x)이 함께 올라갑니다.' }),
    el(
      'div',
      { class: 'care-grid mg-grid', style: { marginTop: '12px' } },
      MINIGAMES.map((g) => {
        const info = byId[g.kind] || { unlockWeek: 1, unlocked: true, title: g.label, emoji: g.icon, category: '' };
        const locked = !info.unlocked;
        const subNode = locked
          ? el('span', { class: 'mg-lock-badge', text: `🔒 ${info.unlockWeek}주차 해금` })
          : el('span', { class: 'sub', text: g.hint });
        return el(
          'button',
          {
            class: `care-btn mg-card${locked ? ' locked' : ''}`,
            'data-mg-kind': g.kind,
            'data-unlocked': locked ? '0' : '1',
            disabled: locked ? true : undefined,
            onclick: () => {
              if (locked) return;
              shell.close();
              openMinigame(shell, g);
            },
          },
          [
            el('span', { class: 'ico', text: g.icon }),
            el('span', { class: 'lb', text: g.label }),
            el('span', { class: 'sub mg-cat', text: info.category || g.hint }),
            subNode,
          ]
        );
      })
    ),
  ]);
  shell.open(
    el('div', { class: 'sheet mg-picker-sheet' }, [
      el('div', { class: 'sheet-head' }, [
        el('h3', { text: `손맛 놀이 ${unlockedCount}/${schedule.length}` }),
        el('span', { class: 'badge-type', text: `난이도 ${diff} · 보상 ${prof.rewardMultiplier}x` }),
      ]),
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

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
      .map(([k, v]) => `${({ obedience: '순응', wild: '야생', curiosity: '호기심', bond: '유대', stamina: '체력' })[k] || k} +${Math.max(1, Math.round(v * STAT_GAIN_SCALE))}`)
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
  return openIapShopSheet({
    container: document.body,
    ownedProductIds: e.state.iapOwned || [],
    onMockPurchase: (product) => {
      const out = e.buyIapMock(product);
      if (out.ok) {
        shell.toast(`🛍️ 모의 구매 완료: ${product.title} (결제 없음)`);
        shell.refresh();
      }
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
  return openCatProfileSheet(document.body, ps);
}

function openFriends(shell) {
  const e = shell.engine;
  return openStrayFriendsSheet({
    container: document.body,
    affinityMap: e.state.strayFriends || {},
    activeCompanionId: e.state.activeCompanion,
    onToggleCompanion: (friend) => {
      const res = e.setCompanion(friend ? friend.id : null);
      if (friend && res) shell.toast(`🐾 ${friend.name}와(과) 함께 산책을 떠나요!`);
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
    onChange: (next) => {
      e.applySettings(next);
      shell.refresh();
    },
    onReplayTutorial: () => startTutorial(shell),
    onNewCat: () => confirmNewCatFlow(shell),
    onResetAll: () => confirmWipeFlow(shell),
    onClose: () => shell.refresh(),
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
