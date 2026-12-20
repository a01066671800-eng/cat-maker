// 추억 앨범 — 72장 폴라로이드(기본 50 + 고유 스토리 22) + 아깝게 놓친 앨범 TOP3 · 다음 회차 추천 + 업적/도감 입구
import { el, clear, assetUrl } from './dom.js';
import { ALBUM_CATALOG } from '../data/album_catalog.js';
import { albumArt, albumArtOwnBreed, albumArtInfo, specialScenes } from '../data/art_map.js';
import { scaledStat } from '../core/store.js';
import { analyzeAlbumAndNextRun, renderAlbumHintCardHTML } from '../util/album_hint_guide.js';
import { openAchievementsSheet } from './achievements.js';
import { openEncyclopediaSheet } from './encyclopedia.js';

export function mountAlbum(shell, root, opts = {}) {
  const e = shell.engine;
  // 8차 — 새 앨범 해금 직후 열면 그 컷으로 자동 포커스 + 반짝임 하이라이트 (피드백 3)
  let focusPending = Array.isArray(opts.focusIds) && opts.focusIds.length ? opts.focusIds.slice() : (e.state.recentAlbumIds || []).slice();
  const head = el('div', { class: 'album-head' }, [
    el('h2', { text: '추억 앨범' }),
    el('span', { class: 'sub', text: '' }),
  ]);
  const grid = el('div', { class: 'polaroids' });
  const specials = el('div', { class: 'special-scenes' });
  const hint = el('div', { class: 'hint-card' });
  root.appendChild(el('div', { class: 'album' }, [head, specials, grid, hint]));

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

    clear(grid);
    for (const card of ALBUM_CATALOG) {
      const owned = got.has(card.id);
      // v2.6 P1 — 내 품종 전용 컷이 없으면 타 품종 단일 삽화 대신 [소프트 배경 + 내 품종 스프라이트] 합성
      const artInfo = owned ? albumArtInfo(card.id, e.breed.artSuffix) : { kind: 'none' };
      const ownBreedArt = artInfo.kind === 'illustration' && !!artInfo.own;
      const ph = el('div', { class: 'ph' });
      if (artInfo.kind === 'illustration') {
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

    // 놓친 앨범 힌트 (album_hint_guide.js)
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
    const result = analyzeAlbumAndNextRun({
      collectedIds: Array.from(got),
      currentStats,
      currentBreed: s.breed,
      catalog,
    });
    hint.innerHTML = '';
    const html = renderAlbumHintCardHTML({
      collectedIds: Array.from(got),
      currentStats,
      currentBreed: s.breed,
      catalog,
    })
      // 모듈은 넘겨받은 카탈로그 기준으로 세므로, 화면에는 실제 ALBUM_CATALOG 장수 기준 수집 수를 보여 준다
      .replace(`${result.collectedCount} / ${result.totalCount} 수집`, `${got.size} / ${ALBUM_CATALOG.length} 수집`);
    hint.innerHTML = html;

    // 새 앨범 자동 포커스: 방금 해금된 첫 컷으로 스크롤 + 반짝임 하이라이트
    if (focusPending.length) {
      const ids = focusPending.slice();
      let primaryNode = null;
      for (const id of ids) {
        const node = grid.querySelector(`.polaroid[data-album-id="${id}"]`);
        if (node) {
          node.classList.add('is-new-focus');
          primaryNode = node;
        }
      }
      // 가장 마지막에 해금된 컷으로 즉시 자동 스크롤 (반짝임 하이라이트는 새 컷 전부에)
      if (primaryNode && typeof primaryNode.scrollIntoView === 'function') {
        try {
          primaryNode.scrollIntoView({ block: 'center' });
        } catch (err) {
          /* 무시 */
        }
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
