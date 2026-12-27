// 비주얼 노벨풍 컷신 재생기 — 컷신 10종(기존 6 + 추가 4)을 타이핑 대사·표정·흔들림·BGM 전환과 함께 재생한다.
import { el } from './dom.js';
import { CUTSCENES, expressionSprite, resolveSpeaker } from '../data/cutscenes.js';
import { sceneBg, sceneBgFit, bgHasCat, warmBlanketArt, endingArtById } from '../data/art_map.js';
import { fillWeekTokens } from '../core/store.js';
import { withParticleKo } from '../core/particles_v49.js';

/** v4.10.1 — {CAT_NAME} 뒤 조사(를/을 등)를 이름 받침에 맞춰 자동 선택 */
function fillCatNameToken(text, name) {
  const n = name || '길냥이';
  return String(text || '')
    .replace(/\{CAT_NAME\}(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\))/g, (m, pair) => withParticleKo(n, pair))
    .replace(/\{CAT_NAME\}[을를]/g, withParticleKo(n, '을(를)'))
    .replace(/\{CAT_NAME\}[은는]/g, withParticleKo(n, '은(는)'))
    .replace(/\{CAT_NAME\}[이기]/g, withParticleKo(n, '이(가)'))
    .replace(/\{CAT_NAME\}[와과]/g, withParticleKo(n, '와(과)'))
    .replace(/\{CAT_NAME\}/g, n);
}
import { assetUrl } from './dom.js';

const BGM_SCENE = [
  [/storm|climax/i, 'playful'],
  [/seaside|horizon/i, 'summer'],
  [/spring|night_waltz/i, 'spring'],
  [/hanok|rain/i, 'home'],
  [/hope/i, 'spring'],
  [/finale|winter/i, 'winter'],
  [/autumn|nostalgic/i, 'autumn'],
  [/summer/i, 'summer'],
];
const SFX_MAP = [
  [/thunder|hit|heartbeat/i, 'thud'],
  [/rain/i, 'pour'],
  [/purr/i, 'purrPulse'],
  [/mew|meow/i, 'purrPulse'],
  [/chime|sparkle|bell|ending/i, 'sparkle'],
  [/wind|snow|ocean|breeze/i, 'whoosh'],
  [/page|brush|paper|creak/i, 'brush'],
  [/bird/i, 'chime'],
];
/** 추가 컷신 4종이 쓰는 효과음 키 → CM.audio 합성음 (없으면 위 정규식) */
const EXTRA_SFX = {
  sfx_rain_on_roof: 'pour',
  sfx_water_drop: 'splash',
  sfx_teacup_clink: 'chime',
  sfx_cat_purr_soft: 'purrPulse',
  sfx_wind_chime: 'chime',
  sfx_ocean_waves: 'whoosh',
  sfx_seagull_cry: 'meow',
  sfx_lighthouse_bell: 'chime',
  sfx_breeze_whoosh: 'whoosh',
  sfx_night_breeze: 'whoosh',
  sfx_soft_paw_jump: 'pop',
  sfx_sparkle_chime: 'sparkle',
  sfx_kitten_happy_chirp: 'meow',
  sfx_box_creak: 'brush',
  sfx_tiny_bell_ring: 'chime',
  sfx_paper_rustle: 'brush',
  sfx_warm_chime: 'sparkle',
};

function bgmFor(key) {
  if (!key) return null;
  for (const [re, scene] of BGM_SCENE) if (re.test(key)) return scene;
  return 'home';
}
function sfxName(key) {
  if (!key) return null;
  if (EXTRA_SFX[key]) return EXTRA_SFX[key];
  for (const [re, name] of SFX_MAP) if (re.test(key)) return name;
  return 'chime';
}

export function playCutscene(shell, cutsceneId) {
  const data = CUTSCENES[cutsceneId];
  if (!data) return Promise.resolve();
  const e = shell.engine;
  const spritePrefix = e.breed.sprite;

  const bgEl = el('div', { class: 'cs-bg' });
  const veil = el('div', { class: 'cs-veil' });
  const spriteEl = el('img', { class: 'cs-sprite', alt: '', style: { opacity: '0' } });
  const flash = el('div', { class: 'flash-white' });
  const titleEl = el('div', { class: 'cs-title', text: data.title });
  const progress = el('div', { class: 'cs-progress' });
  const speakerEl = el('div', { class: 'cs-speaker' });
  const textEl = el('div', { class: 'cs-text' });
  const nextHint = el('div', { class: 'cs-next' }, [el('span', { text: '탭해서 계속' }), el('span', { class: 'arrow', text: '▾' })]);

  const root = el('div', { class: 'cutscene' }, [
    bgEl,
    veil,
    spriteEl,
    flash,
    el('div', { class: 'cs-top' }, [
      titleEl,
      el('button', {
        class: 'cs-skip',
        text: '이번 주 건너뛰기 ⏭',
        onclick: () => {
          // v2.5 P0 — 건너뛰기 1번으로 이번 주 강제 화면·연쇄를 한 번에 건너뛴다
          if (e && typeof e.skipAllWeeklyInterrupts === 'function') e.skipAllWeeklyInterrupts();
          finish();
        },
      }),
    ]),
    el('div', { class: 'cs-dialogue' }, [
      progress,
      speakerEl,
      textEl,
      nextHint,
    ]),
  ]);

  document.body.appendChild(root);
  if (window.CM && window.CM.audio) window.CM.audio.unlock();

  let index = -1;
  let typing = null;
  let typedFull = '';
  let done = false;

  function frames() {
    return data.frames || [];
  }

  function renderProgress() {
    progress.innerHTML = '';
    frames().forEach((f, i) => {
      progress.appendChild(el('i', { class: i <= index ? 'on' : '' }));
    });
  }

  function applyEffects(frame) {
    const fx = frame.effects || {};
    if (fx.fade !== 'none') {
      bgEl.style.opacity = '0';
      setTimeout(() => {
        bgEl.style.opacity = '1';
      }, 30);
    }
    // v2.2 — 그림 안에 고양이가 그려진 컷(CS_07~10)은 블러 수채화(소프트) 판으로 바꿔 내 품종 스프라이트를 얹는다
    // v2.3 — frame.art 가 있으면 품종별 전용 삽화(따뜻한 이불 · 아빠냥이)를 쓴다
    const fit = sceneBgFit(frame.bg, e.seasonId);
    let src = fit.url;
    let bgCat = fit.cat;
    if (frame.art === 'warm_blanket') {
      const a = warmBlanketArt(e.breed.artSuffix);
      if (a) { src = a; bgCat = 'drawn'; }
    } else if (frame.art === 'father_secret') {
      const a = endingArtById('hidden_dad', e.breed.artSuffix);
      if (a) { src = a; bgCat = 'drawn'; }
    }
    if (bgEl.dataset.key !== src) {
      bgEl.dataset.key = src;
      bgEl.style.backgroundImage = `url("${assetUrl(src)}")`;
    }
    bgEl.dataset.bgCat = bgCat;
    // 표정 스프라이트 — 소프트 판이 없어 고양이가 그려진 원본을 그대로 쓰는 컷(drawn)·hideCatSprite 이면 덮지 않는다
    const bgHasDrawnCat = frame.hideCatSprite === true || bgCat === 'drawn' || (bgCat === 'none' && false);
    const spriteSrc = expressionSprite(frame.expression, spritePrefix);
    spriteEl.dataset.catSprite = bgHasDrawnCat ? 'hidden' : 'shown';
    if (spriteSrc && frame.expression !== 'hidden' && !bgHasDrawnCat) {
      spriteEl.src = assetUrl(spriteSrc);
      spriteEl.dataset.cut = frame.expression || 'calm';
      spriteEl.style.opacity = '0.96';
      spriteEl.style.transform = frame.expression === 'fierce' ? 'translateX(-50%) scale(1.06)' : 'translateX(-50%) scale(1)';
    } else {
      spriteEl.style.opacity = '0';
      spriteEl.removeAttribute('src');
    }
    // 화면 흔들림
    root.classList.remove('shake-light', 'shake-heavy');
    if (fx.shake === 'light' || fx.shake === 'heavy') {
      void root.offsetWidth;
      root.classList.add(`shake-${fx.shake}`);
    }
    // 페이드/플래시
    if (fx.fade === 'white_flash') {
      flash.classList.remove('go');
      void flash.offsetWidth;
      flash.classList.add('go');
    }
    if (fx.fade === 'black_in') {
      root.style.background = '#0b0908';
      setTimeout(() => {
        root.style.background = '#171310';
      }, 900);
    }
    // BGM 전환
    if (fx.bgm) {
      const scene = bgmFor(fx.bgm);
      if (scene) shell.setScene(scene);
    }
    if (fx.sfx && window.CM && window.CM.audio) {
      const name = sfxName(fx.sfx);
      if (name) window.CM.audio.play(name);
    }
  }

  function typeText(text) {
    typedFull = text;
    textEl.textContent = '';
    let i = 0;
    clearInterval(typing);
    typing = setInterval(() => {
      i += 1;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing);
        typing = null;
      }
    }, 22);
  }

  function showFrame(i) {
    const list = frames();
    if (i >= list.length) {
      finish();
      return;
    }
    index = i;
    const f = list[i];
    renderProgress();
    speakerEl.textContent = resolveSpeaker(f.speaker, e.state.catName);
    applyEffects(f);
    typeText(fillWeekTokens(fillCatNameToken(f.text || '', e.state.catName), e.state.week || 52));
  }

  function advance() {
    if (done) return;
    if (typing) {
      clearInterval(typing);
      typing = null;
      textEl.textContent = typedFull;
      return;
    }
    showFrame(index + 1);
  }

  function finish() {
    if (done) return;
    done = true;
    clearInterval(typing);
    root.remove();
    document.removeEventListener('keydown', onKey);
    shell.setScene(shell.audioSceneFor(shell.screen));
    resolve();
  }

  let resolve;
  const promise = new Promise((r) => (resolve = r));
  const onKey = (ev) => {
    if (ev.key === ' ' || ev.key === 'Enter') advance();
  };
  root.addEventListener('click', advance);
  document.addEventListener('keydown', onKey);

  showFrame(0);
  return promise;
}

export default playCutscene;
