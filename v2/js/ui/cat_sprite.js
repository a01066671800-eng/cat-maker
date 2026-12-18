// 내 고양이 스프라이트(품종·성장단계·표정)를 이벤트 카드·결산·결과 화면에 함께 보여 주는 도우미.
// 품종 스프라이트는 assets/sprites/{sprite}_{cut}.webp 6컷(happy·sleepy·hungry·hunt·jump·angry).
import { el, assetUrl } from './dom.js';
import { growthStage } from '../core/store.js';

export const CAT_SPRITE_CUTS = ['happy', 'sleepy', 'hungry', 'hunt', 'jump', 'angry'];

/** 내 고양이(품종) 스프라이트 경로 — cut 이 없으면 happy */
export function catSpriteSrc(engine, cut = 'happy') {
  const sp = (engine && engine.breed && engine.breed.sprite) || 'cheese';
  const c = CAT_SPRITE_CUTS.includes(cut) ? cut : 'happy';
  return `assets/sprites/${sp}_${c}.webp`;
}

/** 성장단계 배율(아기 0.72 → 어른 1.0) */
export function catStageScale(engine) {
  const week = (engine && engine.state && engine.state.week) || 1;
  return growthStage(week).scale || 1;
}

/** 선택지 결과(실제 반영된 스탯 변화)에 어울리는 표정 컷 */
export function catCutForResult(applied = {}) {
  const g = (k) => Number(applied && applied[k]) || 0;
  const positive = Math.max(g('bond'), g('curiosity'), g('obedience'));
  if (g('wild') > 0 && g('wild') >= positive) return 'hunt';
  if (g('obedience') < 0 || g('bond') < 0 || g('curiosity') < 0) return 'angry';
  if (g('stamina') < 0 && g('stamina') <= -Math.max(positive, g('wild'), 4)) return 'sleepy';
  if (g('stamina') < 0 && positive <= 0 && g('wild') <= 0) return 'sleepy';
  return 'happy';
}

/** 이벤트 종류에 맞는 인트로 표정 컷 */
export function catCutForEvent(event) {
  const type = event && event.type;
  if (type === 'hidden_item') return 'jump';
  if (type === 'breed') return 'happy';
  return 'happy';
}

/**
 * 내 고양이 스프라이트 엘리먼트.
 * data-cut · data-sprite · data-stage-scale 속성으로 QA·스타일이 지금 표정과 성장단계를 읽는다.
 */
export function catSpriteEl(engine, { cut = 'happy', className = 'cat-sprite', role = '', alt = '' } = {}) {
  const c = CAT_SPRITE_CUTS.includes(cut) ? cut : 'happy';
  const scale = catStageScale(engine);
  const stage = growthStage((engine && engine.state && engine.state.week) || 1);
  const img = el('img', {
    class: className,
    src: assetUrl(catSpriteSrc(engine, c)),
    alt: alt || (engine && engine.state && engine.state.catName) || '내 고양이',
    'data-cut': c,
    'data-sprite': (engine && engine.breed && engine.breed.sprite) || 'cheese',
    'data-stage': stage.id,
    'data-stage-scale': String(scale),
    'data-role': role || null,
    draggable: 'false',
  });
  try {
    img.style.setProperty('--cat-scale', String(scale));
  } catch (e) {
    /* 무시 */
  }
  return img;
}

export default { catSpriteSrc, catStageScale, catCutForResult, catCutForEvent, catSpriteEl };
