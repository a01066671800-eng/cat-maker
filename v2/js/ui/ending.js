// 52주 엔딩 화면 — 폴라로이드 공유 카드 + 에필로그 편지 + 놓친 앨범 힌트 + 엔딩 선정 이유 + (따뜻한 이불) 전용 컷신
import { el, assetUrl } from './dom.js';
import { createEndingShareCard } from '../share/ending_share_card.js';
import { endingCoverArt, endingArt, endingArtFallback, endingBreedFolder, ENDING_ALBUM_KEY, warmBlanketArt } from '../data/art_map.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { ENDING_EPILOGUES } from '../data/ending_epilogues_data.js';
import { scaledStat, seasonName } from '../core/store.js';
import { getEndingReasons, endingStatsSnapshot } from '../core/endings_rule.js';
import { analyzeAlbumAndNextRun } from '../util/album_hint_guide.js';
import { openCreditsOverlay } from './credits_ui.js';
import { playCutscene } from './cutscene.js';
import { WARM_BLANKET_CUTSCENE_ID } from '../data/cutscenes.js';
import { confirmNewCatFlow } from './reset_flows.js';
import { APP_VERSION } from '../core/version.js';
// v4.2 — '다른 동네로 떠난 길냥이'(moved_away) 아련한 소문 카드
import { buildMovedAwayRumorLines } from '../core/moved_away_v42.js';

export function openEnding(shell, ending) {
  const e = shell.engine;
  const s = e.state;
  const got = new Set(s.albumUnlocked || []);
  const isWarm = ending.id === 'happy';
  const warmArt = isWarm ? warmBlanketArt(e.breed.artSuffix) : null;
  const endingAlbumKey = ENDING_ALBUM_KEY[ending.id] || '';
  // v4.4.2 — 신규 12종은 현재 품종 폴더(assets/art/endings/{breed}/) 수채화, 없으면 치즈태비 폴백
  const art = warmArt || endingCoverArt(ending.id, e.breed.artSuffix) || endingArt(endingAlbumKey, 'cheese');
  // v4.2.1 — 엔딩 카드 숫자·이유 문구가 같은 최종 스냅샷(ending.finalStats) 하나만 읽는다 (445 vs 449 불일치 제거)
  const finalStats = ending.finalStats || endingStatsSnapshot(s);
  const bondShown = Number(finalStats.bond ?? Math.round(Number(s.stats.bond) || 0));
  const rawReasons = Array.isArray(ending.reasons) && ending.reasons.length ? ending.reasons.slice() : getEndingReasons(ending.id, s);
  const reasons = rawReasons.map((r) =>
    String(r)
      .replace(/(유대감?\s*)(\d+)(\s*\/\s*500)/g, (m, a, _n, b) => `${a}${bondShown}${b}`)
      .replace(/(유대감?\s*)(\d+)(\s*\/\s*500)/g, (m, a, _n, b) => `${a}${bondShown}${b}`)
  );
  const reasonText = String(ending.reason || '').replace(/(유대감?\s*)(\d+)(\s*\/\s*500)/g, (m, a, _n, b) => `${a}${bondShown}${b}`);
  const body = el('div', { class: 'sheet-body' });
  const shareHost = el('div', { class: 'share-preview' });
  const epilogueHost = el('div', { class: 'epilogue-host' });
  const epilogue = ENDING_EPILOGUES[ending.id] || ENDING_EPILOGUES.normal || null;
  if (epilogue) {
    const btn = el('button', {
      class: 'btn ghost grow epilogue-btn',
      text: '💌 에필로그 편지 읽기',
      onclick: () => {
        btn.remove();
        epilogueHost.appendChild(
          el('div', { class: 'epilogue-letter' }, [
            el('div', { class: 'ep-kicker', text: 'EPILOGUE LETTER' }),
            el('h3', { class: 'ep-title', text: epilogue.title }),
            el('p', { class: 'ep-letter', text: epilogue.letter }),
            el('div', { class: 'ep-cat', text: `— ${s.catName}: ${epilogue.catComment}` }),
          ])
        );
      },
    });
    epilogueHost.appendChild(el('div', { class: 'btn-row' }, [btn]));
  }

  // v2.3 — 왜 이 엔딩이 나왔는지 핵심 조건 2~3개를 명확히 보여 준다
  const reasonsBox = el('div', { class: 'ending-reasons card', 'data-ending-id': ending.id }, [
    el('h3', { text: '왜 이 엔딩이 나왔나요?' }),
    el('div', { class: 'ending-reason-chips' }, reasons.slice(0, 3).map((r) => el('span', { class: 'ending-reason-chip', text: r }))),
  ]);

  // v2.3 — '따뜻한 이불' 전용 연출: 골목 → 집 안 → 이불 위 (전용 삽화 + 컷신 재생)
  let warmSection = null;
  if (isWarm) {
    const frames = [
      { src: 'assets/art/bg/bg_alley_winter.webp', cap: '① 골목에서 — 민지가 손을 내민다' },
      { src: 'assets/art/bg/bg_room_warm.webp', cap: '② 집 안으로 — 따뜻한 불빛' },
      { src: art || 'assets/art/bg/bg_room_warm.webp', cap: '③ 이불 위에서 — 포근한 잠' },
    ];
    warmSection = el('div', { class: 'ending-warm-cutscene', 'data-warm-cutscene': '1' }, [
      el('div', { class: 'section-title' }, ['따뜻한 이불 전용 컷신', el('span', { text: '골목 → 집 안 → 이불 위' })]),
      el('div', { class: 'warm-strip' }, frames.map((f) => el('figure', { class: 'warm-frame' }, [el('img', { src: assetUrl(f.src), alt: f.cap, loading: 'lazy' }), el('figcaption', { text: f.cap })]))),
      el('div', { class: 'btn-row' }, [
        el('button', {
          class: 'btn primary grow ending-warm-cutscene-btn',
          text: '🎬 따뜻한 이불 전용 컷신 보기',
          onclick: () => playCutscene(shell, WARM_BLANKET_CUTSCENE_ID),
        }),
      ]),
    ]);
  }

  // v4.2 — '다른 동네로 떠난 길냥이'(moved_away): 혈혈단신 'GAME OVER'가 아닌, 기질·성향별 2~3줄 소문 카드
  const isMovedAway = ending.id === 'moved_away';
  const rumorLines = isMovedAway
    ? (Array.isArray(ending.rumorLines) && ending.rumorLines.length ? ending.rumorLines : buildMovedAwayRumorLines(s))
    : [];
  const movedAwaySection = isMovedAway
    ? el('div', { class: 'ending-rumor-card', 'data-moved-away-rumor': '1', role: 'region' }, [
        el('div', { class: 'rumor-kicker', text: '🗞️ 옆 동네에서 들려온 소문' }),
        el('h3', { class: 'rumor-title', text: '다른 동네로 떠난 길냥이' }),
        ...rumorLines.map((line, i) => el('p', { class: 'rumor-line', 'data-rumor-line': String(i), text: line })),
        el('div', { class: 'rumor-sign', text: `— ${s.catName || '우리 냥이'}의 소문은 이렇게 이어집니다 · ${ending.movedWeek || s.week}주차` }),
      ])
    : null;

  const page = el('div', { class: 'ending' }, [
    el('div', { class: 'kicker', text: `${isMovedAway ? ending.movedWeek || s.week : 52} WEEKS · ENDING · ${APP_VERSION}` }),
    el('h1', { text: ending.title }),
    el('div', { class: 'ending-meta', text: `${seasonName(isMovedAway ? ending.movedWeek || s.week : 52)} · ${e.phaseName} · ${e.breed.label} ${s.catName}` }),
    el('div', { class: 'line', text: ending.line }),
    movedAwaySection,
    el('div', { class: 'frame', 'data-ending-art': isWarm ? 'warm_blanket' : ending.id, 'data-ending-breed': endingBreedFolder(e.breed.artSuffix), 'data-ending-art-src': art || '' }, [
      art
        ? el('img', { src: assetUrl(art), alt: ending.title, loading: 'eager', decoding: 'async', onerror: (ev) => {
            // v4.4.2 — 1차: 품종별 → 루트 치즈태비 원본(신규 12종) 또는 치즈태비 컷, 2차: 기존 end_normal_local__cheese
            const img = ev && ev.currentTarget;
            if (!img) return;
            if (!img.dataset.fallbackTried) {
              img.dataset.fallbackTried = '1';
              img.dataset.fallbackLevel = 'cheese';
              img.src = assetUrl(endingArtFallback(endingAlbumKey, e.breed.artSuffix) || 'assets/art/ending/end_normal_local__cheese.webp');
            } else if (img.dataset.fallbackLevel === 'cheese') {
              img.dataset.fallbackLevel = 'none';
              img.src = assetUrl('assets/art/ending/end_normal_local__cheese.webp');
            }
          } })
        : el('div', { style: { aspectRatio: '4/3', display: 'grid', placeItems: 'center', fontSize: '40px', background: 'linear-gradient(150deg,#f4dcc9,#d9e4d4)' } }, ['🐾']),
    ]),
    reasonsBox,
    warmSection,
    el('div', { class: 'stats', 'data-ending-stats': '1', 'data-ending-bond': String(bondShown) }, [
      el('div', {}, [el('b', { text: `${got.size}` }), '앨범']),
      el('div', {}, [el('b', { text: `${bondShown}` }), '유대감']),
      el('div', {}, [el('b', { text: `${Math.round(Number(finalStats.coins ?? s.coins) || 0)}` }), '엽전']),
    ]),
    epilogueHost,
    shareHost,
    body,
  ]);

  const sheet = el('div', { class: 'sheet' }, [page]);
  shell.open(sheet, { center: true, dismissible: false });

  /* ---- 공유 카드 생성 ---- */
  createEndingShareCard({
    catName: s.catName,
    breedLabel: e.breed.label,
    endingTitle: ending.title,
    endingDesc: ending.line,
    albumCount: got.size,
    albumTotal: ALBUM_CATALOG.length,
    weeks: 52,
    imageSrc: art ? assetUrl(art) : '',
  })
    .then((card) => {
      const preview = el('img', { src: card.dataUrl, alt: '엔딩 공유 카드' });
      const row = el('div', { class: 'btn-row' }, [
        el('button', {
          class: 'btn primary grow',
          text: '공유 카드 보내기',
          onclick: async () => {
            const res = await card.share();
            if (res && res.cancelled) shell.toast('공유를 취소했어요.');
          },
        }),
        el('button', {
          class: 'btn ghost grow',
          text: '이미지 저장',
          onclick: () => {
            card.download();
            shell.toast('공유 카드를 저장했어요.');
          },
        }),
      ]);
      shareHost.innerHTML = '';
      shareHost.appendChild(el('div', { class: 'section-title' }, ['공유 카드', el('span', { text: '폴라로이드 카드' })]));
      shareHost.appendChild(preview);
      shareHost.appendChild(row);
    })
    .catch(() => {
      shareHost.appendChild(el('div', { class: 'town-tip', text: '공유 카드를 만들지 못했어요.' }));
    });

  /* ---- 놓친 앨범 TOP3 (v4.3.2: 74장 전체 cond 기준 + 현행 스탯 키) ---- */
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
  const analysis = analyzeAlbumAndNextRun({ collectedIds: Array.from(got), currentStats, currentBreed: s.breed, catalog, context: hintContext });
  const missed = el('div', { class: 'card', style: { marginTop: '14px', textAlign: 'left' } }, [
    el('h3', { text: '아깝게 놓친 앨범 TOP 3' }),
  ]);
  if (!analysis.missedTop3.length) {
    missed.appendChild(el('p', { text: '모든 앨범을 모았습니다! 🐾' }));
  } else {
    for (const [i, item] of analysis.missedTop3.entries()) {
      // v4.10.2 (뮤즈③) — 제목·근접도를 한 텍스트 노드로: DOM 정리(trim)가 노드 경계 공백을 지워 '기적근접도'처럼 붙던 것 수정
      missed.appendChild(
        el('p', { style: { margin: '6px 0 0' } }, [
          `${i + 1}. ${item.title} · 근접도 ${item.closenessPercent}% · ${item.hint}`,
        ])
      );
    }
  }
  const rec = analysis.nextRunRecommendation;
  missed.appendChild(
    el('p', { style: { marginTop: '10px', color: '#8a5a2b' } }, [el('b', { text: `다음 회차 추천: ${rec.breedLabel} · ${rec.focusLabel}` }), el('br'), el('span', { text: rec.reason })])
  );
  body.appendChild(missed);

  body.appendChild(
    el('div', { class: 'btn-row' }, [
      el('button', {
        class: 'btn ghost grow ending-credits-btn',
        text: '🎬 추억 크레딧 보기',
        onclick: () => {
          // 8차 — 엔딩 화면에서 추억 크레딧 오버레이 연결
          openCreditsOverlay({ container: document.body, ...e.creditsData(), onClose: () => {} });
        },
      }),
      el('button', {
        class: 'btn ghost grow ending-free-azit-btn',
        text: '🏠 자유 아지트로',
        onclick: () => {
          // 52주 엔딩 후 자유 아지트 모드(에필로그 대사·포스트엔딩 배너·NG+ 시작)
          shell.close();
          shell.mount('home');
        },
      }),
    ])
  );
  body.appendChild(
    el('div', { class: 'btn-row' }, [
      el('button', {
        class: 'btn ghost grow',
        text: '앨범 다시 보기',
        onclick: () => {
          shell.close();
          shell.mount('album');
        },
      }),
      el('button', {
        class: 'btn primary grow ending-new-cat-btn',
        text: '새 고양이 키우기',
        onclick: () => {
          // v2.3 — 앨범·도감·엔딩 보존 수량을 숫자로 보여 주는 확인창을 거친다 (취소 시 기존 기록 100% 유지)
          confirmNewCatFlow(shell, { state: s });
        },
      }),
    ])
  );
}

export default openEnding;
