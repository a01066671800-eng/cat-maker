// 추억 앨범 — 74장 폴라로이드(기본 50 + 고유 스토리 22 + v4.3.1 확장) + v4.3.1 엔딩 도감 25종(해금 수채화·미해금 힌트) + 아까워 놓친 앨범 TOP3 · 다음 회차 추천 + 업적/도감 입구
import { el, clear, assetUrl } from './dom.js';
import { ALBUM_CATALOG, ENDING_DEX_IDS } from '../data/album_catalog.js';
import { ENDINGS } from '../data/endings_data.js';
import { endingHint } from '../core/endings_rule.js';
import { albumArt, albumArtOwnBreed, albumArtInfo, specialScenes, endingCoverArt, endingArtFallback, ENDING_ALBUM_KEY, endingBreedFolder } from '../data/art_map.js';
import { scaledStat } from '../core/store.js';
import { analyzeAlbumAndNextRun, renderAlbumHintCardHTML } from '../util/album_hint_guide.js';
import { openAchievementsSheet } from './achievements.js';
import { openEncyclopediaSheet } from './encyclopedia.js';
// v4.6 — 상한(500) 초과분 → 앨범 조각 / 미해금 엔딩 이름 힌트 (기존 앨범 화면 안에만 표시)
import { albumShardStatusV46 } from '../core/album_shards_v46.js';

export function mountAlbum(shell, root, opts = {}) {
  const e = shell.engine;
  // 8차 — 새 앨범 해금 직후 열면 그 컷으로 자동 포커스 + 반짝임 하이라이트 (피드백 3)
  let focusPending = Array.isArray(opts.focusIds) && opts.focusIds.length ? opts.focusIds.slice() : (e.state.recentAlbumIds || []).slice();
  // v3.6.1 — 추억 앨범 상단에 크고 눈에 띄는 '← 아지트로' 버튼 (모바일 390×844 · 최소 44px 높이)
  const backRow = el('div', { class: 'album-topbar' }, [
    el('button', {
      type: 'button',
      class: 'album-back-btn',
      'data-album-back': '1',
      'aria-label': '아지트로 돌아가기',
      text: '← 아지트로',
      onclick: () => shell.mount('home'),
    }),
  ]);
  const head = el('div', { class: 'album-head' }, [
    el('h2', { text: '추억 앨범' }),
    el('span', { class: 'sub', text: '' }),
  ]);
  // v3.0 피드백 3 — 방금 얻은 새 사진으로 즉시 포커스(배너 + 해당 카드로 스크롤)
  const focusBanner = el('div', { class: 'album-focus-banner' });
  // v4.4 — 엔딩 도감 25장: 기본 접힘 + 카테고리 탭으로 스크롤 부담 축소
  // v4.6 — 상한(500) 초과분 앨범 조각 현황 한 줄 (기존 앨범 화면 안 · 새 화면/재화 없음)
  const shardLine = el('div', { class: 'album-shard-line', 'data-album-shards': '0', 'data-album-shard-hints': '0' });
  const endingDex = el('section', { class: 'ending-dex', 'data-ending-dex': '1' });
  const grid = el('div', { class: 'polaroids' });
  const specials = el('div', { class: 'special-scenes' });
  const hint = el('div', { class: 'hint-card' });
  root.appendChild(el('div', { class: 'album' }, [backRow, head, focusBanner, shardLine, endingDex, specials, grid, hint]));

  const ENDING_KIND_LABEL = { happy: '해피', hidden: '히든', bittersweet: '아련', bad: '배드', npc: '인연' };
  // v4.4 — 엔딩 도감 25장: 기본 접힘 + 카테고리 탭(전체 / 해피·우승 / 스타일 / 인연 / 히든·배드)으로 스크롤 부담 축소
  const ENDING_DEX_TABS = [
    { id: 'all', label: '전체' },
    { id: 'win', label: '해피·우승' },
    { id: 'style', label: '스타일' },
    { id: 'bond', label: '인연' },
    { id: 'hidden', label: '히든·배드' },
  ];
  const ENDING_DEX_CAT = {
    // 해피·우승 — 기존 해피 3종 + 골목 대장 + 타이틀전 우승 3종
    happy: 'win', normal: 'win', wild: 'win', boss_street: 'win',
    title_grandslam: 'win', title_charm_star: 'win', title_martial_champ: 'win',
    // 스타일 — 플레이 스타일·스탯 조합 6종
    legend_hunter: 'style', alley_detective: 'style', sleep_monarch: 'style',
    rich_azit_butler: 'style', allround_balance: 'style', free_wanderer: 'style',
    // 인연 — NPC 3종
    npc_fish: 'bond', npc_conv: 'bond', npc_vet: 'bond',
    // 히든·배드 — 히든·재미 5종 + 아련 1종 + 배드 3종
    hidden: 'hidden', hidden_dad: 'hidden', happy_chubby: 'hidden', miser_safe_cat: 'hidden', cafe_mascot: 'hidden',
    moved_away: 'hidden', bad_hunger: 'hidden', bad_sick: 'hidden', bad_cold: 'hidden',
  };
  let dexOpen = false; // v4.4 — 기본 접힘
  let dexTab = 'all';

  /** v4.3.1 → v4.4 — 앨범 안 엔딩 도감. 헤더의 '엔딩 수집 N / 25' 는 접혀 있어도 보이고, 펼치면 탭으로 걸러 본다 */
  function renderEndingDex(s) {
    const seen = new Set([...(s.seenEndings || []), ...((e.meta && e.meta.unlockedEndings) || [])]);
    if (s.ending && s.ending.id) seen.add(s.ending.id);
    const shardStatus = albumShardStatusV46(s);
    const shardHints = new Set(shardStatus.unlocked);
    const ids = ENDING_DEX_IDS.filter((id) => ENDINGS[id]);
    const ownedCount = ids.filter((id) => seen.has(id)).length;
    clear(endingDex);
    endingDex.dataset.endingDexOpen = dexOpen ? '1' : '0';
    endingDex.dataset.endingDexTab = dexTab;

    const headBar = el('div', { class: 'ending-dex-headbar' }, [
      el('div', { class: 'section-title ending-dex-title', 'data-ending-dex-head': '1' }, [
        '🏆 엔딩 도감',
        el('span', { class: 'ending-dex-progress', 'data-ending-dex-progress': '1', text: `엔딩 수집 ${ownedCount} / ${ids.length}` }),
      ]),
      el('button', {
        type: 'button',
        class: 'ending-dex-toggle',
        'data-ending-dex-toggle': '1',
        'aria-expanded': dexOpen ? 'true' : 'false',
        text: dexOpen ? '접기 ▴' : '펼쳐 보기 ▾',
        onclick: () => {
          dexOpen = !dexOpen;
          renderEndingDex(e.state);
        },
      }),
    ]);
    endingDex.appendChild(headBar);

    if (!dexOpen) return; // v4.4 — 기본 접힘: 25장 카드를 렌더하지 않아 스크롤이 짧아진다

    const body = el('div', { class: 'ending-dex-body', id: 'ending-dex-body', 'data-ending-dex-body': '1' });
    const tabs = el('div', { class: 'ending-dex-tabs', 'data-ending-dex-tabs': '1', role: 'tablist' }, ENDING_DEX_TABS.map((tab) => {
      const count = tab.id === 'all' ? ids.length : ids.filter((id) => (ENDING_DEX_CAT[id] || 'hidden') === tab.id).length;
      return el('button', {
        type: 'button',
        class: `ending-dex-tab${dexTab === tab.id ? ' is-active' : ''}`,
        'data-ending-dex-tab': tab.id,
        'data-active': dexTab === tab.id ? '1' : '0',
        'aria-pressed': dexTab === tab.id ? 'true' : 'false',
        text: `${tab.label} ${count}`,
        onclick: () => {
          dexTab = tab.id;
          renderEndingDex(e.state);
        },
      });
    }));
    body.appendChild(tabs);

    const shownIds = dexTab === 'all' ? ids : ids.filter((id) => (ENDING_DEX_CAT[id] || 'hidden') === dexTab);
    const dexGrid = el('div', { class: 'ending-dex-grid' });
    for (const id of shownIds) {
      const info = ENDINGS[id];
      const unlocked = seen.has(id);
      const art = endingCoverArt(id, e.breed.artSuffix);
      const ph = el('div', { class: 'ph' });
      if (unlocked && art) {
        // v4.5 — 엔딩 화면과 같은 2단 폴백(품종 폴더 → 루트 치즈태비 원본 → end_normal_local__cheese) + eager 로딩(원거리 지연 로딩 빈칸 방지)
        ph.appendChild(el('img', { src: assetUrl(art), alt: info.title, loading: 'eager', decoding: 'async', 'data-ending-dex-art': id, onerror: (ev) => {
          const img = ev && ev.currentTarget;
          if (!img) return;
          if (!img.dataset.fallbackTried) {
            img.dataset.fallbackTried = '1';
            img.dataset.fallbackLevel = 'cheese';
            img.src = assetUrl(endingArtFallback(ENDING_ALBUM_KEY[id] || '', e.breed.artSuffix) || 'assets/art/ending/end_normal_local__cheese.webp');
          } else if (img.dataset.fallbackLevel === 'cheese') {
            img.dataset.fallbackLevel = 'none';
            img.src = assetUrl('assets/art/ending/end_normal_local__cheese.webp');
          }
        } }));
      } else {
        ph.appendChild(el('span', { class: 'wash', text: '🔒' }));
      }
      const kindLabel = ENDING_KIND_LABEL[info.kind] || info.kind;
      const shardHint = !unlocked && shardHints.has(id);
      dexGrid.appendChild(
        el('div', {
          class: `ending-dex-card${unlocked ? ' unlocked' : ' locked'}`,
          'data-ending-dex-card': id,
          'data-ending-cat': ENDING_DEX_CAT[id] || 'hidden',
          'data-ending-unlocked': unlocked ? '1' : '0',
          'data-ending-shard-hint': shardHint ? '1' : '0',
          'data-ending-art-src': unlocked && art ? art : '',
          'data-ending-breed': endingBreedFolder(e.breed.artSuffix),
        }, [
          ph,
          // v4.6 — 앨범 조각으로 연 '이름 힌트'는 미해금 카드의 제목을 보여 준다
          el('div', { class: 'cap', text: unlocked ? info.title : shardHint ? `🔮 ${info.title}` : '??? (잠긴 엔딩)' }),
          el('div', { class: 'kind', text: `${kindLabel} 엔딩 · ${unlocked ? '수집 완료' : shardHint ? '미해금 · 🧩 이름 힌트 열림' : '미해금'}` }),
          el('div', { class: 'dex-line', text: unlocked ? info.line : endingHint(id) }),
        ])
      );
    }
    body.appendChild(dexGrid);
    // v4.4.2 — 7품종 전수 전용 수채화 지원으로 '치즈태비 대표 컷' 안내 문구 제거
    endingDex.appendChild(body);
  }

  function render() {
    const s = e.state;
    const got = new Set(s.albumUnlocked || []);
    // v2.4 P1-1 — 상점에서 산 앨범 프레임을 사진 카드에 입힌다
    const ownedFrames = Array.isArray(s.ownedShopItems) ? s.ownedShopItems : [];
    const frameClass = ownedFrames.includes('frame_hanji_gold')
      ? ' frame-hanji-gold'
      : ownedFrames.includes('frame_polaroid_star')
        ? ' frame-polaroid-star'
        : '';
    head.innerHTML = '';
    head.appendChild(el('h2', { text: '추억 앨범' }));
    head.appendChild(el('span', { class: 'sub', text: `${got.size} / ${ALBUM_CATALOG.length}장 수집` }));
    head.appendChild(el('span', { class: 'head-spacer' }));
    head.appendChild(el('button', { class: 'menu-chip', text: '🏆 업적', onclick: () => openAchievementsSheet(shell) }));
    head.appendChild(el('button', { class: 'menu-chip', text: '📖 도감', onclick: () => openEncyclopediaSheet(shell) }));

    // v4.6 — 상한(500) 초과분 앨범 조각 현황 한 줄 (기존 앨범 화면 안)
    {
      const sh = albumShardStatusV46(s);
      shardLine.dataset.albumShards = String(sh.total);
      shardLine.dataset.albumShardHints = String(sh.hints);
      shardLine.dataset.albumShardCost = String(sh.cost);
      shardLine.textContent = sh.total > 0
        ? `🧩 상한 초과 앨범 조각 ${sh.total}개 · 미해금 엔딩 이름 힌트 ${sh.hints}개 열림 — ${sh.cost}개마다 다음 힌트 (${sh.toNext}개 남음)`
        : `🧩 앨범 조각 0개 — 능력치 상한(500)을 넘긴 성장은 여기 모여 ${sh.cost}개마다 미해금 엔딩 이름 힌트로 열려요`;
    }
    // v4.3.1 — 엔딩 도감 25종 + '엔딩 수집 N / 25'
    renderEndingDex(s);

    clear(grid);
    for (const card of ALBUM_CATALOG) {
      const owned = got.has(card.id);
      // v3.2 — 첫 눈맞춤 전용 앨범 카드: 내 품종의 눈 뜬 아기 스프라이트로 그린다
      const isFirstEyeCard = card.id === 'album_first_eye_open';
      // v2.6 P1 — 내 품종 전용 컷이 없으면 타 품종 단일 삽화 대신 [소프트 배경 + 내 품종 스프라이트] 합성
      const artInfo = owned && !isFirstEyeCard ? albumArtInfo(card.id, e.breed.artSuffix) : { kind: 'none' };
      const ownBreedArt = artInfo.kind === 'illustration' && !!artInfo.own;
      const ph = el('div', { class: 'ph' });
      if (isFirstEyeCard && owned) {
        ph.appendChild(
          el('div', { class: 'baby-eye-album-art', 'data-baby-eye-album': '1' }, [
            el('span', { class: 'baby-eye-sparkle', text: '✨' }),
            el('img', { src: assetUrl(`assets/sprites/${e.breed.sprite}_hungry.webp`), alt: card.title, loading: 'lazy' }),
          ])
        );
      } else if (artInfo.kind === 'illustration') {
        ph.appendChild(el('img', { src: assetUrl(artInfo.src), alt: card.title, loading: 'lazy' }));
      } else if (artInfo.kind === 'composite') {
        // 단일 삽화(타 품종 고양이) → 블러 배경 + 내 고양이 스프라이트 합성 + '내 고양이' 배지
        ph.appendChild(
          el('div', { class: 'own-composite', 'data-soft': artInfo.softSrc, 'data-single-breed': artInfo.singleBreed || '', style: { backgroundImage: `url("${assetUrl(artInfo.softSrc)}")` } }, [
            el('span', { class: 'own-breed-caption', text: '내 고양이와 함께' }),
            el('img', { class: 'own-breed-sprite', src: assetUrl(artInfo.spriteSrc), alt: card.title, loading: 'lazy', 'data-own-sprite': '1' }),
          ])
        );
        ph.appendChild(
          el('span', { class: 'own-breed-badge album-own-badge', 'data-own-badge': '1' }, [
            el('img', { src: assetUrl(`assets/sprites/${e.breed.sprite}_happy.webp`), alt: '', 'aria-hidden': 'true' }),
            el('span', { text: '내 고양이' }),
          ])
        );
      } else {
        ph.appendChild(el('span', { class: 'wash', text: owned ? '🐾' : '🔒' }));
      }
      const node = el('div', { class: `polaroid${owned ? '' : ' locked'}${owned ? frameClass : ''}`, 'data-album-id': card.id, 'data-own-breed': ownBreedArt ? '1' : '0', 'data-frame': frameClass ? frameClass.trim().replace('frame-', '') : null }, [
        ph,
        el('div', { class: 'cap', text: card.title }),
        el('div', { class: 'kind', text: card.kind }),
        owned ? el('div', { class: 'hintline', text: card.diary }) : el('div', { class: 'hintline', text: card.hint }),
      ]);
      grid.appendChild(node);
    }

    // 특별 장면 띠 (평가전 4 · 계절 3 · 인연 1) — 이 품종 그림이 있는 장면만 보여 준다
    specials.innerHTML = '';
    const scenes = specialScenes(s, e.breed.artSuffix).filter((sc) => sc.art);
    if (scenes.length) {
      specials.appendChild(
        el('div', { class: 'section-title' }, [
          '특별 장면',
          el('span', { text: `${scenes.filter((sc) => sc.unlocked).length} / ${scenes.length} 열림` }),
        ])
      );
      const strip = el('div', { class: 'scene-strip' });
      for (const sc of scenes) {
        const opened = sc.unlocked;
        const ph = el('div', { class: 'ph' });
        if (opened) ph.appendChild(el('img', { src: assetUrl(sc.art), alt: sc.title, loading: 'lazy' }));
        else ph.appendChild(el('span', { class: 'wash', text: '🔒' }));
        strip.appendChild(
          el('div', { class: `scene-card${opened ? '' : ' locked'}` }, [
            ph,
            el('div', { class: 'cap', text: sc.title }),
            el('div', { class: 'kind', text: sc.hint }),
          ])
        );
      }
      specials.appendChild(strip);
    }

    // 놓친 앨범 힌트 (album_hint_guide.js) — v4.3.2: 74장 전체의 cond 를 읽어 근접도 TOP 3 계산
    const catalog = ALBUM_CATALOG.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.kind,
      hint: c.hint,
      cond: c.cond || null,
    }));
    const currentStats = {
      obedience: scaledStat(s, 'obedience'),
      wild: scaledStat(s, 'wild'),
      curiosity: scaledStat(s, 'curiosity'),
      bond: scaledStat(s, 'bond'),
      stamina: Math.round(Number(s.stats.stamina) || 0),
      mood: scaledStat(s, 'mood'),
      clean: scaledStat(s, 'clean'),
      full: scaledStat(s, 'full'),
    };
    const hintContext = {
      npcBond: s.npcBond || {},
      week: s.week || 1,
      outingCount: s.outingCount || 0,
      manualGreat: s.manualGreat || 0,
      decorCount: (Array.isArray(s.decor) ? s.decor.length : 0) || (Array.isArray(s.ownedProps) ? s.ownedProps.length : 0),
      placedProps: Array.isArray(s.placedProps) ? s.placedProps : [],
    };
    const result = analyzeAlbumAndNextRun({
      collectedIds: Array.from(got),
      currentStats,
      currentBreed: s.breed,
      catalog,
      context: hintContext,
    });
    hint.innerHTML = '';
    const html = renderAlbumHintCardHTML({
      collectedIds: Array.from(got),
      currentStats,
      currentBreed: s.breed,
      catalog,
      context: hintContext,
    })
      // 모듈은 넘겨받은 카탈로그 기준으로 세므로, 화면에는 실제 ALBUM_CATALOG 장수 기준 수집 수를 보여 준다
      .replace(`${result.collectedCount} / ${result.totalCount} 수집`, `${got.size} / ${ALBUM_CATALOG.length} 수집`);
    hint.innerHTML = html;

    // v3.0 피드백 3 — 새 앨범 자동 포커스: 첫 페이지(맨 위)가 아니라 '방금 얻은' 새 사진으로 즉시 스크롤 + 반짝임
    focusBanner.innerHTML = '';
    if (focusPending.length) {
      const ids = focusPending.slice();
      // 가장 마지막에 얻은 사진(recentAlbumIds 끝)을 최우선 포커스 대상으로
      const newestId = opts.focusNewest ? ids[ids.length - 1] : ids[ids.length - 1];
      let primaryNode = null;
      for (const id of ids) {
        const node = grid.querySelector(`.polaroid[data-album-id="${id}"]`);
        if (node) {
          node.classList.add('is-new-focus');
          node.dataset.newFocus = '1';
          if (id === newestId) primaryNode = node;
          if (!primaryNode) primaryNode = node;
        }
      }
      if (primaryNode) {
        const focusId = primaryNode.dataset.albumId || newestId;
        grid.dataset.newestFocus = focusId;
        focusBanner.dataset.focusAlbumId = focusId;
        focusBanner.appendChild(
          el('div', { class: 'album-focus-banner-inner', 'data-album-focus-banner': '1' }, [
            el('span', { class: 'album-focus-kicker', text: '📷 방금 얻은 새 사진' }),
            el('b', { class: 'album-focus-title', text: primaryNode.querySelector('.cap')?.textContent || '' }),
            el('button', {
              type: 'button',
              class: 'album-focus-jump',
              text: '사진 보기 ▾',
              onclick: () => {
                try {
                  primaryNode.scrollIntoView({ block: 'center', behavior: 'smooth' });
                } catch (err) {
                  /* 무시 */
                }
              },
            }),
          ])
        );
        // 렌더 직후(레이아웃 계산 후) 방금 얻은 사진 카드로 즉시 스크롤
        const scrollToNewest = () => {
          try {
            primaryNode.scrollIntoView({ block: 'center' });
            const scroller = root.closest('#screen');
            if (scroller && typeof primaryNode.getBoundingClientRect === 'function') {
              const pr = primaryNode.getBoundingClientRect();
              const sr = scroller.getBoundingClientRect();
              if (pr.top < sr.top + 40 || pr.bottom > sr.bottom - 40) {
                scroller.scrollTop += pr.top - sr.top - Math.max(60, (sr.height - pr.height) / 2);
              }
            }
          } catch (err) {
            /* 무시 */
          }
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(scrollToNewest));
        else setTimeout(scrollToNewest, 0);
      }
      focusPending = [];
      e.state.recentAlbumIds = [];
      if (typeof e.save === 'function') e.save();
    }
  }

  render();
  return { update: render, destroy() {} };
}

export default mountAlbum;
