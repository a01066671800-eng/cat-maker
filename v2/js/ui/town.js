// 동네 지도 탐험 — 5개 지역 노드 · 아침/낮/밤 3페이즈(AP 3)
import { el, clear, assetUrl } from './dom.js';
import { nodeBadges, NODE_META, TOWN_NODES } from '../data/town_map.js';
import { townBgUrl } from '../data/art_map.js';
import { openEventSheet } from './event_card.js';
import { npcLine } from '../data/town_map.js';
import { PHASES } from '../core/store.js';
import { seasonBadge, weatherDisplay } from '../core/display.js';
import { getRivalBySeason } from '../data/rival_cats_data.js';
import { openRivalSheet } from './rival.js';
// 7차 확장 배치 — 동네 소문 게시판 · NPC 선물 전달(답례 편지)
import { openTownBoardSheet } from './town_board_ui.js';
import { TOWN_BOARD_POSTS } from '../data/town_board_data.js';
import { playPolaroidShutter } from '../minigames/sfx_extra.js';
import { mountWeatherBanner } from './weather_banner_ui.js';
// v2.4 P0-1 — 아지트 메인에서 빠진 의뢰 · 상점 · 손맛 놀이를 동네 화면 안으로 통합한다
import { openShop } from './shop.js';
import { openMinigamePicker } from './minigame.js';
import { t } from '../data/i18n_ui_data.js';
// v4.0 — 동네 4개 구역 민원 해결 패널 · 3~4화 연작 스토리
import { DISTRICTS_V40, checkAndGetNextSerialEpisode } from '../core/district_requests_and_stories_v40.js';
import { openDistrictRequestSheet, openSerialEpisode } from './district_requests_ui_v40.js';
// v4.1.1 — 영역 확장(타일 탐험 RPG) · 길냥이 타이틀전(계절 1회 · 3종목) 입구
import { openMusaExpedition } from './musa_expedition_v41.js';
import { openHarvestContest } from './harvest_contest_v41.js';
import { TITLE_MATCH_WEEKS_V41, TITLE_MATCH_MIN_WEEK_V41, titleMatchEntryOf, nextTitleMatchInfo, getHarvestSeason } from '../data/harvest_contest_data_v41.js';

const SEASON_ICON = { spring: '🌸', summer: '🌊', autumn: '🍁', winter: '❄️' };

export function mountTown(shell, root) {
  const e = shell.engine;

  const mapBoard = el('div', { class: 'map-board' });
  const phaseStrip = el('div', { class: 'phase-strip' });
  const tip = el('div', { class: 'town-tip' });
  const head = el('div', { class: 'town-head' }, [
    el('h2', { text: '동네 지도' }),
    el('span', { class: 'sub town-season-chip', text: `${seasonBadge(e.seasonId)} · 지역을 눌러 직접 걸어가 보세요` }),
  ]);

  const npcHost = el('div');
  const rivalHost = el('div', { class: 'rival-host' });
  const weatherHost = el('div');
  const swHost = el('div', { class: 'weather-banner-host town-weather-banner' });
  const boardHost = el('div', { class: 'board-host' });
  // v4.1.1 — 동네 상단: 영역 확장 떠나기(AP 1) · 길냥이 타이틀전 입구
  const v41Host = el('div', { class: 'v41-town-gates', 'data-v41-town-gates': '1' });
  // v4.0 — 구역 민원 · 연작 스토리 입구
  const districtHost = el('div', { class: 'board-host v40-district-host', 'data-v40-district-host': '1' });
  // v2.4 — 동네 안 탭: 지도 · 의뢰 · 상점 · 손맛 놀이 (언어 설정을 따른다)
  const navLabel = (key, fallback) => {
    const v = t(key, shell.lang);
    return v === key ? fallback : v;
  };
  const townNav = el('div', { class: 'town-nav' }, [
    el('button', { class: 'town-nav-btn on', 'data-town-nav': 'map', text: `🗺️ ${navLabel('menu.townMap', '지도')}` }),
    el('button', { class: 'town-nav-btn', 'data-town-nav': 'quests', 'data-tutorial': 'quest', text: `📜 ${navLabel('menu.quests', '의뢰')}`, onclick: () => shell.mount('quests') }),
    el('button', { class: 'town-nav-btn', 'data-town-nav': 'shop', text: `🏪 ${navLabel('menu.shop', '상점')}`, onclick: () => openShop(shell) }),
    el('button', { class: 'town-nav-btn', 'data-town-nav': 'minigame', text: '🎮 손맛 놀이', onclick: () => openMinigamePicker(shell) }),
  ]);
  root.appendChild(el('div', { class: 'town' }, [head, townNav, v41Host, mapBoard, phaseStrip, rivalHost, boardHost, districtHost, tip, swHost, weatherHost, npcHost]));

  function renderV41Gates() {
    const s = e.state;
    clear(v41Host);
    const noAp = (s.ap || 0) <= 0;
    const musaBtn = el('button', {
      type: 'button',
      class: 'v41-gate v41-gate--musa',
      'data-v41-musa-gate': '1',
      disabled: noAp ? true : undefined,
      title: noAp ? '행동력이 부족해요 — 다음 주에 다시 떠나요' : '행동력 1을 써서 영역 확장을 떠납니다',
    }, [
      el('span', { class: 'ico', text: '⚔️' }),
      el('span', { class: 'txt' }, [
        el('b', { text: '영역 확장 떠나기 (AP 1)' }),
        el('span', {
          text: noAp
            ? '행동력이 부족해요 — 이번 주를 마치거나 다음 주에 다시 떠나요'
            : `${e.season.name} · 4개 코스(골목길·시장 뒷골목·공원 숲·지붕 능선) · 보물상자·숨은 상인·구역 대장냥 · 명성 ${s.fame || 0}`,
        }),
      ]),
      el('span', { class: 'arr', text: '›' }),
    ]);
    musaBtn.addEventListener('click', () => {
      if (noAp) {
        shell.toast('행동력이 부족해요. 이번 주를 마치거나 다음 주에 다시 떠나요.', 1800);
        return;
      }
      openMusaExpedition(shell, {});
    });
    v41Host.appendChild(musaBtn);

    // v4.1.1 — 길냥이 타이틀전: 계절 축제 주간(11·23·35·47주)에만 개최 · 계절당 1회·1종목
    const trophies = Array.isArray(s.trophies) ? s.trophies.length : 0;
    const seasonIdNow = e.seasonId;
    const hostWeek = TITLE_MATCH_WEEKS_V41[seasonIdNow] ?? TITLE_MATCH_WEEKS_V41.spring;
    const entry = titleMatchEntryOf(s, seasonIdNow);
    const isHostNow = s.week === hostWeek;
    const nextInfo = nextTitleMatchInfo(s, s.week);
    const eligibleNow = isHostNow && !entry && s.week >= TITLE_MATCH_MIN_WEEK_V41;
    let gateTitle;
    let gateSub;
    if (eligibleNow) {
      gateTitle = '길냥이 타이틀전 출전하기';
      gateSub = `${SEASON_ICON[seasonIdNow] || '🌸'} ${e.season.name} 타이틀전 — 3종목(애교·무술·길냥이 왕) 중 1종목 선택 · 보유 트로피 ${trophies}개`;
    } else if (entry) {
      gateTitle = `길냥이 타이틀전 출전 완료 · ${entry.medal || '참가'}`;
      gateSub = `${SEASON_ICON[seasonIdNow] || '🌸'} ${e.season.name} ${entry.eventName || '타이틀전'} · ${nextInfo.label} · 보유 트로피 ${trophies}개`;
    } else {
      gateTitle = '길냥이 타이틀전';
      gateSub = `${nextInfo.label}${nextInfo.season ? ` (${SEASON_ICON[nextInfo.season] || ''} ${getHarvestSeason(nextInfo.season).label} 축제 주간)` : ''} · 보유 트로피 ${trophies}개`;
    }
    const harvestBtn = el('button', {
      type: 'button',
      class: `v41-gate v41-gate--harvest${eligibleNow ? '' : ' is-away'}${entry ? ' is-done' : ''}`,
      'data-v41-harvest-gate': '1',
      'data-title-match-state': eligibleNow ? 'open' : entry ? 'done' : 'closed',
      'data-title-match-next': nextInfo.week == null ? '' : String(nextInfo.week),
      title: eligibleNow
        ? '길냥이 타이틀전 — 3종목 중 하나를 골라 트로피와 상금을 노려요'
        : nextInfo.label,
    }, [
      el('span', { class: 'ico', text: '🏆' }),
      el('span', { class: 'txt' }, [
        el('b', { text: gateTitle }),
        el('span', { text: gateSub }),
      ]),
      el('span', { class: 'arr', text: '›' }),
    ]);
    harvestBtn.addEventListener('click', () => {
      if (!eligibleNow) {
        shell.toast(
          entry
            ? `이번 ${e.season.name} 타이틀전은 이미 출전했어요. ${nextInfo.label}`
            : `길냥이 타이틀전은 계절 축제 주간에만 열려요. ${nextInfo.label}`,
          2000
        );
      }
      openHarvestContest(shell, { season: seasonIdNow });
    });
    v41Host.appendChild(harvestBtn);
  }

  function render() {
    const s = e.state;
    renderV41Gates();
    const seasonChip = head.querySelector('.town-season-chip');
    if (seasonChip) seasonChip.textContent = `${seasonBadge(e.seasonId)} · 지역을 눌러 직접 걸어가 보세요`;
    const badges = nodeBadges({
      week: s.week,
      season: e.seasonId,
      timeOfDay: e.phase,
      weather: s.weather,
      bond: s.stats.bond,
      seen: s.seenEvents,
      recent: s.eventLastSeen || {},
      counts: s.eventCounts || {},
    });

    clear(mapBoard);
    // 8차 — 동네 배경 20종(5지역 × 아침/낮/밤/비)을 지금 시간대·날씨에 맞춰 자동 적용
    // v2.3 — 계절도 넘겨 겨울·가을·여름 골목이 봄 골목으로 고정되지 않게 한다
    const bgCtx = { phase: e.phase, weather: s.weather, season: e.seasonId };
    const artSuffix = e.breed?.artSuffix || null;
    const boardBg = townBgUrl('alley', bgCtx, artSuffix);
    mapBoard.style.backgroundImage = `url("${assetUrl(boardBg)}")`;
    mapBoard.dataset.bg = boardBg;
    mapBoard.dataset.phase = e.phase;
    mapBoard.dataset.season = e.seasonId;
    mapBoard.dataset.weather = s.weather || 'sunny';
    mapBoard.classList.add('has-bg');
    mapBoard.appendChild(el('div', { class: 'hill' }));
    mapBoard.appendChild(el('div', { class: 'road' }));
    // 잠긴 곳도 지도에 남겨 두어 '언제 열리는지' 보이게 한다
    const nodes = TOWN_NODES;
    for (const node of nodes) {
      const meta = NODE_META[node.id] || {};
      const visited = (s.visitedThisWeek || []).includes(node.id);
      const locked = s.week < (node.unlockWeek || 1);
      const pinBg = townBgUrl(node.id, bgCtx, artSuffix);
      const pin = el('span', {
        class: 'pin',
        text: locked ? '🔒' : meta.icon || '📍',
        'data-bg': pinBg,
        style: {
          backgroundImage: `linear-gradient(rgba(255,251,241,0.30), rgba(255,251,241,0.30)), url("${assetUrl(pinBg)}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        },
      });
      const btn = el(
        'button',
        {
          class: `node${locked ? ' locked' : ''}${visited ? ' visited' : ''}${s.ap <= 0 ? ' no-ap' : ''}`,
          style: { left: `${meta.x || 50}%`, top: `${meta.y || 50}%` },
          title: locked ? `${node.unlockWeek}주차에 열립니다` : s.ap <= 0 ? '행동력을 모두 썼어요 — 이번 주를 마감하세요' : node.desc,
        },
        [
          pin,
          el('span', { class: 'label', text: node.name }),
        ]
      );
      // v2.3 — 행동력(AP) 0이면 탐험 버튼 자체를 막는다 (사건이 열리지 않는다)
      if (s.ap <= 0 || locked) btn.disabled = true;
      if (!locked && badges[node.id]) btn.appendChild(el('span', { class: 'badge', text: badges[node.id] }));
      btn.addEventListener('click', () => visit(node, locked));
      mapBoard.appendChild(btn);
    }

    clear(phaseStrip);
    PHASES.forEach((p, i) => {
      const cls = i === s.phaseIndex ? 'on' : i < s.phaseIndex ? 'done' : '';
      phaseStrip.appendChild(el('div', { class: `phase-pill ${cls}` }, [`${p.icon} ${p.name}`]));
    });

    // 6차 배치 — 계절 평가전 라이벌 카드 (봄·여름·가을·겨울 4대 평가전)
    clear(rivalHost);
    const rival = getRivalBySeason(e.seasonId);
    if (rival) {
      const won = (s.rivalDefeated || []).includes(rival.id);
      rivalHost.appendChild(
        el('div', { class: `rival-card${won ? ' won' : ''}` }, [
          el('div', { class: 'rc-body' }, [
            el('div', { class: 'rc-top' }, [
              el('span', { class: 'rc-ico', text: won ? '🏆' : '⚔️' }),
              el('b', { class: 'rc-name', text: `${SEASON_ICON[rival.season] || ''} ${e.season.name} 평가전 · ${rival.name}` }),
            ]),
            el('div', { class: 'rc-sub', text: won ? `승리 완료 · 칭호 「${rival.rewardTitle.name}」` : rival.introLine }),
          ]),
          el('button', {
            class: 'btn small primary rival-open',
            text: won ? '기록 보기' : '도전하기',
            onclick: () => openRivalSheet(shell, rival),
          }),
        ])
      );
    }

    tip.innerHTML = '';
    if (s.ap <= 0) {
      tip.appendChild(document.createTextNode('오늘의 행동력을 다 썼어요. 아지트로 돌아가 주를 마감할 수 있어요. '));
      tip.appendChild(
        el('button', {
          class: 'btn small primary',
          text: '이번 주 마감',
          onclick: () => {
            s.fsmState = 'WEEK_SETTLE';
            import('./story_flow.js').then((m) => m.runPending(shell));
          },
        })
      );
    } else {
      tip.textContent = `행동력 ${s.ap}번 남음 · ${e.seasonLabel} · 체력 ${Math.round(s.stats.stamina)}`;
    }

    // 오늘의 날씨 카드 — 탐험 손익을 미리 알려 준다 (v2.3: 특수 기상 특보가 있으면 기본 날씨보다 우선)
    const wxSpecial = weatherDisplay(s);
    const wxBase = {
      sunny: { ico: '☀️', text: '맑음 — 탐험 체력 소모가 적고 좋은 인연이 잘 열립니다.' },
      cloudy: { ico: '☁️', text: '흐림 — 무난한 하루. 숨은 보물을 노려 보세요.' },
      rainy: { ico: '🌧️', text: '비 — 비 오는 날에만 열리는 인연이 있습니다. 체력 소모가 조금 큽니다.' },
      snowy: { ico: '❄️', text: '눈 — 겨울 풍경과 첫눈 이벤트. 체력 관리에 주의하세요.' },
    }[s.weather] || { ico: '🌤️', text: '고요한 하루입니다.' };
    const wx = wxSpecial.special ? { ico: wxSpecial.icon, text: wxSpecial.text } : wxBase;
    weatherHost.innerHTML = '';
    weatherHost.appendChild(el('div', { class: 'weather-card', 'data-special-weather': wxSpecial.special ? '1' : '0' }, [el('span', { class: 'ico', text: wx.ico }), el('div', { text: wx.text })]));
    // 8차 — 특수 기상 특보 칩(상세 효과 모달 포함)
    if (s.specialWeather) mountWeatherBanner(swHost, { weatherId: s.specialWeather, week: s.week });
    else swHost.innerHTML = '';

    // 7차 — 동네 소문 게시판 입구 (동네 사람들이 남긴 글 20종 중 해금된 것)
    clear(boardHost);
    const posts = e.boardPosts();
    const boardBtn = el('button', { class: 'board-open-btn', 'data-board-count': String(posts.length) }, [
      el('span', { class: 'ico', text: '📌' }),
      el('span', { class: 'txt' }, [
        el('b', { text: `동네 소문 게시판 ${posts.length}/${TOWN_BOARD_POSTS.length}` }),
        el('span', { text: '동네 사람들이 남긴 웅성거림을 읽고 하트를 눌러 보세요' }),
      ]),
      el('span', { class: 'arr', text: '›' }),
    ]);
    boardBtn.addEventListener('click', () => {
      openTownBoardSheet(document.body, {
        posts: e.boardPosts(),
        likedIds: e.boardLikedIds(),
        onToggleLike: (postId, isLiked) => e.setBoardLike(postId, isLiked),
        onClose: () => shell.refresh(),
      });
    });
    boardHost.appendChild(boardBtn);

    // v4.0 — 구역 민원 해결 패널 + 해금된 연작 스토리 배지
    clear(districtHost);
    const repLine = DISTRICTS_V40.map((d) => `${d.icon}${d.shortName} ${Number((s.districtRep || {})[d.id]) || 0}`).join(' · ');
    const districtBtn = el('button', { class: 'board-open-btn v40-district-open-btn', 'data-v40-district-open': '1' }, [
      el('span', { class: 'ico', text: '🏘️' }),
      el('span', { class: 'txt' }, [
        el('b', { text: '구역 민원 · 연작 스토리' }),
        el('span', { text: `평판 ${repLine}` }),
      ]),
      el('span', { class: 'arr', text: '›' }),
    ]);
    districtBtn.addEventListener('click', () => openDistrictRequestSheet(shell, {}));
    districtHost.appendChild(districtBtn);
    for (const d of DISTRICTS_V40) {
      const next = checkAndGetNextSerialEpisode(s, d.id);
      if (!next) continue;
      const storyBtn = el(
        'button',
        {
          class: 'board-open-btn v40-serial-open-btn',
          'data-v40-serial-open': next.story.id,
          'data-v40-serial-ep': String(next.episode.ep),
        },
        [
          el('span', { class: 'ico', text: '📖' }),
          el('span', { class: 'txt' }, [
            el('b', { text: `새 연작: ${next.episode.title}` }),
            el('span', { text: `${next.story.title} · ${next.episode.ep}/${next.totalEpisodes}화` }),
          ]),
          el('span', { class: 'arr', text: '›' }),
        ]
      );
      storyBtn.addEventListener('click', () => openSerialEpisode(shell, next, { onDone: () => shell.refresh() }));
      districtHost.appendChild(storyBtn);
    }

    // 단골들 — 인연 수치와 지금 들려주는 말
    npcHost.innerHTML = '';
    npcHost.appendChild(el('div', { class: 'section-title' }, ['단골들', el('span', { text: '지역을 다닐수록 인연이 쌓입니다' })]));
    const grid = el('div', { class: 'npc-grid' });
    for (const node of TOWN_NODES) {
      const meta = NODE_META[node.id] || {};
      if (!meta.npc) continue;
      const bond = s.npcBond[meta.npc] || 0;
      const line = npcLine(node.id, bond);
      if (!line) continue;
      const pips = el('div', { class: 'pips' }, Array.from({ length: 5 }, (_, i) => el('i', { class: bond >= (i + 1) * 4 ? 'on' : '' })));
      const pendingGift = e.pendingGiftForNpc(meta.npc);
      const card = el('div', { class: `npc-card${pendingGift ? ' has-gift' : ''}` }, [
        el('div', { class: 'top' }, [el('span', { class: 'glyph', text: line.glyph }), el('span', { class: 'nm', text: line.name })]),
        pips,
        el('div', { class: 'line', text: line.text }),
      ]);
      if (pendingGift) {
        // 7차 — 탐험에서 주운 선물을 전할 수 있으면 전달 버튼을 보여 준다
        card.appendChild(
          el('button', {
            class: 'btn small primary gift-btn',
            'data-gift-id': pendingGift.id,
            text: `🎁 ${pendingGift.emoji} ${pendingGift.name} 전달`,
            onclick: () => deliverGift(meta.npc),
          })
        );
      }
      grid.appendChild(card);
    }
    npcHost.appendChild(grid);
  }

  function deliverGift(npcKey) {
    const res = e.giveNpcGift(npcKey);
    if (!res.ok) {
      shell.toast(res.reason === 'NO_GIFT' ? '전달할 선물이 없어요.' : res.reason === 'ALREADY' ? '이미 선물을 전했어요.' : '지금은 전할 수 없어요.');
      return;
    }
    shell.refresh();
    openGiftReplySheet(shell, res);
  }

  function visit(node, locked) {
    if (locked) {
      shell.toast(`${node.unlockWeek}주차에 열리는 곳이에요.`);
      return;
    }
    // v2.3 — AP 0 가드: 행동력이 없으면 탐험 사건을 열지 않는다
    if ((e.state.ap || 0) <= 0) {
      shell.toast('오늘의 행동력을 모두 썼어요. 이번 주를 마감하거나 다음 주에 다시 나와요.');
      return;
    }
    // v2.5 P0 — 지역을 누르면 중간 확인 모달 없이 바로 이벤트 카드가 열린다 (탐험 1회 = 지역 터치 1)
    e.recordActualTouch('explore_region', node.id);
    const res = e.explore(node.id);
    if (!res.ok) {
      if (res.reason === 'NO_AP') shell.toast('행동력이 부족해요. 아지트에서 쉬거나 주를 마감하세요.');
      return;
    }
    shell.refresh();
    openEventSheet(shell, res.event, res.npc, {
      gift: res.gift || null,
      rareMoments: res.rareMoments || [],
      ingredient: res.ingredient || null,
      friend: res.friend || null,
      condition: res.condition || null,
      specialWeather: res.specialWeather || null,
      weatherCoins: res.weatherCoins || 0,
      companionCoins: res.companionCoins || 0,
    });
    const msgs = [];
    if (res.gift) msgs.push(`🎁 선물 획득: ${res.gift.emoji} ${res.gift.name}`);
    if (res.ingredient) msgs.push(`🍳 재료 획득: ${res.ingredient.emoji} ${res.ingredient.name}`);
    if (res.friend) msgs.push(res.friend.met ? `🐾 길냥이 친구 「${res.friend.friend.name}」 첫 만남!` : `🐾 ${res.friend.friend.name} 친밀도 UP (Lv.${res.friend.level})`);
    if (res.condition) msgs.push(`${res.condition.emoji} ${res.condition.name} 증상이 나타났어요 — 아지트에서 치료하세요`);
    if (res.weatherCoins) msgs.push(`🌈 특수 기상 보너스 엽전 +${res.weatherCoins}`);
    if (res.rareMoments && res.rareMoments.length) {
      msgs.push(`📸 희귀 순간 해금: ${res.rareMoments[0].title} (+유대감 ${res.rareMoments[0].bonusBond})`);
      if (sfxAllowed()) {
        try {
          playPolaroidShutter();
        } catch (err) {
          /* 오디오 미지원 무시 */
        }
      }
    }
    if (msgs.length) shell.toast(msgs.join(' · '), 2800);
  }

  render();
  return {
    update: render,
    destroy() {},
  };
}

export default mountTown;

/** 선물 전달 후 단골 NPC의 답례 편지 시트 (보상 칩 포함) */
function openGiftReplySheet(shell, res) {
  const { reply, gift, applied, newTitle } = res;
  const chips = el('div', { class: 'reward-chips' }, [
    applied.bond ? el('span', { class: 'chip', text: `유대감 +${applied.bond}` }) : null,
    applied.coins ? el('span', { class: 'chip coin', text: `엽전 +${applied.coins}` }) : null,
    newTitle ? el('span', { class: 'chip', text: `🏅 칭호 ${newTitle.name}` }) : null,
    applied.decor ? el('span', { class: 'chip', text: `🪴 소품 ${applied.decorName || applied.decor}` }) : null,
  ]);
  const sheet = el('div', { class: 'sheet gift-reply-sheet' }, [
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: `🎁 ${gift.name} 전달 완료` }),
      el('span', { class: 'badge-type', text: '답례 편지' }),
    ]),
    el('div', { class: 'sheet-body' }, [
      el('div', { class: 'gift-letter' }, [
        el('div', { class: 'gift-from', text: `From. ${reply.npcName}` }),
        el('h4', { class: 'gift-letter-title', text: reply.letterTitle }),
        el('p', { class: 'gift-letter-body', text: reply.letterBody }),
      ]),
      chips,
      el('div', { class: 'town-tip', text: '답례 편지는 아지트의 💌 추억함 → ✉️ 답례 편지 탭에 보관됩니다.' }),
    ]),
    el('div', { class: 'sheet-foot' }, [
      el('button', { class: 'btn primary grow', text: '소중히 접어두기', onclick: () => shell.close() }),
    ]),
  ]);
  shell.open(sheet);
}

function sfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}
