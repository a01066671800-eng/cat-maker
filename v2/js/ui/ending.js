// 52주 엔딩 화면 — 폴라로이드 공유 카드 + 에필로그 편지 + 놓친 앨범 힌트 + 엔딩 선정 이유 + (따뜻한 이불) 전용 컷신
import { el, assetUrl } from './dom.js';
import { createEndingShareCard } from '../share/ending_share_card.js';
import { endingArt, ENDING_ALBUM_KEY, warmBlanketArt } from '../data/art_map.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { ENDING_EPILOGUES } from '../data/ending_epilogues_data.js';
import { scaledStat, seasonName } from '../core/store.js';
import { getEndingReasons } from '../core/endings_rule.js';
import { analyzeAlbumAndNextRun } from '../util/album_hint_guide.js';
import { openCreditsOverlay } from './credits_ui.js';
import { playCutscene } from './cutscene.js';
import { WARM_BLANKET_CUTSCENE_ID } from '../data/cutscenes.js';
import { confirmNewCatFlow } from './reset_flows.js';
import { APP_VERSION } from '../core/version.js';

export function openEnding(shell, ending) {
  const e = shell.engine;
  const s = e.state;
  const got = new Set(s.albumUnlocked || []);
  const isWarm = ending.id === 'happy';
  const warmArt = isWarm ? warmBlanketArt(e.breed.artSuffix) : null;
  const art = warmArt || endingArt(ENDING_ALBUM_KEY[ending.id] || '', e.breed.artSuffix);
  const reasons = Array.isArray(ending.reasons) && ending.reasons.length ? ending.reasons : getEndingReasons(ending.id, s);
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

  const page = el('div', { class: 'ending' }, [
    el('div', { class: 'kicker', text: `52 WEEKS · ENDING · ${APP_VERSION}` }),
    el('h1', { text: ending.title }),
    el('div', { class: 'ending-meta', text: `${seasonName(52)} · ${e.phaseName} · ${e.breed.label} ${s.catName}` }),
    el('div', { class: 'line', text: ending.line }),
    el('div', { class: 'frame', 'data-ending-art': isWarm ? 'warm_blanket' : ending.id }, [
      art
        ? el('img', { src: assetUrl(art), alt: ending.title })
        : el('div', { style: { aspectRatio: '4/3', display: 'grid', placeItems: 'center', fontSize: '40px', background: 'linear-gradient(150deg,#f4dcc9,#d9e4d4)' } }, ['🐾']),
    ]),
    reasonsBox,
    warmSection,
    el('div', { class: 'stats' }, [
      el('div', {}, [el('b', { text: `${got.size}` }), '앨범']),
      el('div', {}, [el('b', { text: `${s.stats.bond}` }), '유대감']),
      el('div', {}, [el('b', { text: `${s.coins}` }), '엽전']),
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
      shareHost.appendChild(el('div', { class: 'section-title' }, ['공유 카드', el('span', { text: '폴라로이드 720×960' })]));
      shareHost.appendChild(preview);
      shareHost.appendChild(row);
    })
    .catch(() => {
      shareHost.appendChild(el('div', { class: 'town-tip', text: '공유 카드를 만들지 못했어요.' }));
    });

  /* ---- 놓친 앨범 TOP3 ---- */
  const catalog = ALBUM_CATALOG.filter((c) => c.cond && c.cond.stat && typeof c.cond.stat.min === 'number').map((c) => ({
    id: c.id,
    title: c.title,
    category: c.kind,
    hint: c.hint,
    requirements: { [c.cond.stat.key]: c.cond.stat.min || 50 },
  }));
  const currentStats = {
    wild: scaledStat(s, 'wild'),
    bond: scaledStat(s, 'bond'),
    obedience: scaledStat(s, 'obedience'),
    curiosity: scaledStat(s, 'curiosity'),
    stamina: s.stats.stamina,
    mood: s.mood,
    clean: s.needs.clean,
    humanBond: scaledStat(s, 'bond'),
    charm: scaledStat(s, 'bond'),
    courage: s.stats.wild,
    agility: s.stats.wild,
    wisdom: s.stats.curiosity,
  };
  const analysis = analyzeAlbumAndNextRun({ collectedIds: Array.from(got), currentStats, currentBreed: s.breed, catalog });
  const missed = el('div', { class: 'card', style: { marginTop: '14px', textAlign: 'left' } }, [
    el('h3', { text: '아깝게 놓친 앨범 TOP 3' }),
  ]);
  if (!analysis.missedTop3.length) {
    missed.appendChild(el('p', { text: '모든 앨범을 모았습니다! 🐾' }));
  } else {
    for (const [i, item] of analysis.missedTop3.entries()) {
      missed.appendChild(
        el('p', { style: { margin: '6px 0 0' } }, [
          el('b', { text: `${i + 1}. ${item.title} ` }),
          el('span', { text: `근접도 ${item.closenessPercent}% · ${item.hint}` }),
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
