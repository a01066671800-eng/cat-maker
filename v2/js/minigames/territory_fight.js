// territory_fight.js — v4.0.3 영역 다툼 (대선(@daeseon9)님 비서 모듈 수령 → v2_rebuild 통합)
// 〈길냥이 메이커 2.0〉 5주차 이후 미니게임: 영역 다툼 (수채화 스프라이트 + 이펙트 강화판)
// 규격: mount(container, ctx = {}) -> cleanup 함수 반환, ctx.done({ score, grade, bonus })
// minigame_fx_kit.js(한지 밤 배경·파티클·플래시·흔들림·스프라이트 로더) / cat_voices.js(playCatVoice) 연동 · v4.0 난이도 래퍼 호환
import { drawHanjiBackdrop, createFxController, loadBreedSprite, breedSpritePrefix } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

const VALID_BREEDS = ['black', 'brown', 'calico', 'cheese', 'tabby', 'tuxedo', 'white'];
const BREED_ALIASES = {
  black: 'black', black_cat: 'black', allblack: 'black', 까망: 'black', 올블랙: 'black',
  brown: 'brown', choco: 'brown', chocolate: 'brown', tortie: 'brown', 갈색: 'brown', 브라운: 'brown',
  calico: 'calico', tricolor: 'calico', 삼색: 'calico', 삼색이: 'calico',
  cheese: 'cheese', ginger: 'cheese', orange: 'cheese', yellow: 'cheese', 치즈: 'cheese', 노랑: 'cheese',
  tabby: 'tabby', mackerel: 'tabby', tiger: 'tabby', stripe: 'tabby', 고등어: 'tabby', 태비: 'tabby',
  tuxedo: 'tuxedo', bicolor: 'tuxedo', 턱시도: 'tuxedo',
  white: 'white', snow: 'white', 하양: 'white', 흰냥: 'white', 백설: 'white',
};

const TERRITORY_SPOTS = {
  1: '골목 어귀 참치캔 자리',
  2: '편의점 뒤편 따끈한 사료 자리',
  3: '뒷골목 황금 사료 자리',
  4: '구름다리 아래 전설의 만찬 자리',
};

const SPRITE_CACHE = new Map();

function normalizeBreed(raw) {
  if (!raw) return 'cheese';
  const key = String(raw).trim().toLowerCase();
  if (VALID_BREEDS.includes(key)) return key;
  if (BREED_ALIASES[key]) return BREED_ALIASES[key];
  // v2 품종 id(brown_tabby 등)는 fx 키트의 접두사 매핑으로 보정
  const kitBreed = breedSpritePrefix(key);
  return VALID_BREEDS.includes(kitBreed) ? kitBreed : 'cheese';
}

function preloadSprite(basePath, breed, pose) {
  const src = `${basePath}/${breed}_${pose}.webp`;
  if (SPRITE_CACHE.has(src)) return SPRITE_CACHE.get(src);
  const entry = { img: null, loaded: false, error: false };
  SPRITE_CACHE.set(src, entry);
  if (basePath === 'assets/sprites') {
    // fx 키트의 품종 스프라이트 캐시 로더 사용 (assets/sprites/{breed}_{pose}.webp)
    loadBreedSprite(breed, pose).then((img) => {
      if (img) {
        entry.img = img;
        entry.loaded = true;
      } else {
        entry.error = true;
      }
    });
  } else {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { entry.img = img; entry.loaded = true; };
    img.onerror = () => { entry.error = true; };
    img.src = src;
  }
  return entry;
}

/** 수채화 스프라이트를 원본 비율 그대로 상자(boxW×boxH) 안에 맞춰 발바닥 기준(baseY)으로 그린다 */
function drawSpriteFit(c, img, x, baseY, boxW, boxH) {
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const k = Math.min(boxW / iw, boxH / ih);
  const w = iw * k;
  const h = ih * k;
  c.drawImage(img, x - w / 2, baseY - h, w, h);
  return true;
}

export function mount(container, ctx = {}) {
  const difficulty = Math.max(1, Math.min(4, Number(ctx.difficulty) || 1));
  const DURATION = Number(ctx.duration) || 18.0;
  const playerBreed = normalizeBreed(ctx.breed || ctx.cat?.breed || ctx.state?.breed);
  const spriteBase = (ctx.spriteBasePath || 'assets/sprites').replace(/\/+$/, '');

  const diffCfg = {
    1: { rivalHp: 120, warnTime: 1.05, atkInterval: [2.1, 2.9], openTime: 2.2, rivalName: '동네 떠돌이 삼색이', rivalBreed: 'calico' },
    2: { rivalHp: 165, warnTime: 0.88, atkInterval: [1.8, 2.5], openTime: 2.0, rivalName: '하수구 날쌘 고등어', rivalBreed: 'tabby' },
    3: { rivalHp: 215, warnTime: 0.72, atkInterval: [1.5, 2.2], openTime: 1.8, rivalName: '뒷골목 흉터 치즈', rivalBreed: 'cheese' },
    4: { rivalHp: 270, warnTime: 0.60, atkInterval: [1.25, 1.85], openTime: 1.6, rivalName: '구름다리 골목 대장', rivalBreed: 'black' },
  }[difficulty];

  const rivalBreed = normalizeBreed(ctx.rivalBreed || diffCfg.rivalBreed);

  // 내 품종 & 라이벌 품종 수채화 스프라이트 사전 프리로드 (도형 폴백 완전 제거)
  const playerSprites = {
    hunt: preloadSprite(spriteBase, playerBreed, 'hunt'),
    angry: preloadSprite(spriteBase, playerBreed, 'angry'),
  };
  const rivalSprites = {
    angry: preloadSprite(spriteBase, rivalBreed, 'angry'),
    hunt: preloadSprite(spriteBase, rivalBreed, 'hunt'),
  };

  const fx = createFxController();
  const voiceVol = typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8;
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: voiceVol, muted: false }).catch(() => {});
    } catch (err) { /* 무시 */ }
  };

  // DOM 구성 (모바일 터치 규격 touch-action: none)
  container.innerHTML = '';
  const root = document.createElement('div');
  root.style.cssText = `
    position: relative; width: 100%; max-width: 390px; margin: 0 auto;
    background: #14121d; border-radius: 16px; overflow: hidden;
    font-family: system-ui, -apple-system, sans-serif; color: #fff;
    user-select: none; -webkit-user-select: none; touch-action: none;
    box-shadow: 0 10px 28px rgba(0,0,0,0.45);
  `;
  root.dataset.minigame = 'territory_fight';
  root.dataset.difficulty = String(difficulty);

  const canvas = document.createElement('canvas');
  canvas.width = 390;
  canvas.height = 320;
  canvas.style.cssText = 'display:block; width:100%; height:auto; background:#1b1726; touch-action: none;';
  root.appendChild(canvas);

  const controls = document.createElement('div');
  controls.style.cssText = `
    display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: 8px;
    padding: 10px 12px 14px; background: #1e1a2b; border-top: 1px solid rgba(255,255,255,0.08);
    touch-action: none;
  `;

  const makeBtn = (label, sub, bg, border) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = `
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      padding: 10px 6px; border-radius: 12px; border: 2px solid ${border};
      background: ${bg}; color: #fff; font-weight: 700; cursor: pointer;
      touch-action: none;
      transition: transform 0.06s ease, filter 0.12s ease, opacity 0.15s ease;
    `;
    btn.innerHTML = `<span style="font-size:14px;line-height:1.2;">${label}</span>
                     <span style="font-size:11px;opacity:0.85;margin-top:2px;">${sub}</span>`;
    return btn;
  };

  const btnGuard = makeBtn('🛡️ 가드/회피', '예고 시 방어', '#2b4c7e', '#5a8dee');
  const btnPunch = makeBtn('🐾 냥냥펀치', '연타 반격', '#c95b2b', '#ff8c52');
  const btnSpecial = makeBtn('⚡ 할퀴기 필살', '게이지 0%', '#4a2559', '#d966ff');

  controls.append(btnGuard, btnPunch, btnSpecial);
  root.appendChild(controls);
  container.appendChild(root);

  const g = canvas.getContext('2d');

  // WebAudio 합성기
  let audioCtx = null;
  const ensureAudio = () => {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  const playNoise = (dur, filterType, freqStart, freqEnd, vol = 0.25) => {
    const ac = ensureAudio();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    src.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), ac.currentTime + dur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  };

  const sfx = {
    alert() {
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, ac.currentTime);
      osc.frequency.setValueAtTime(880, ac.currentTime + 0.06);
      gain.gain.setValueAtTime(0.14, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.16);
    },
    hiss() {
      playNoise(0.28, 'bandpass', 3200, 1200, 0.28);
      say('hiss');
    },
    punch() {
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(52, ac.currentTime + 0.09);
      gain.gain.setValueAtTime(0.32, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.1);
      playNoise(0.06, 'lowpass', 1400, 300, 0.18);
    },
    slash() {
      playNoise(0.18, 'highpass', 4200, 900, 0.34);
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(540, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ac.currentTime + 0.16);
      gain.gain.setValueAtTime(0.22, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.17);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.17);
    },
    guard(perfect) {
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(perfect ? 880 : 420, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(perfect ? 1320 : 280, ac.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.13);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.13);
    },
    hitSelf() {
      playNoise(0.15, 'lowpass', 900, 180, 0.28);
    },
  };

  // 게임 상태
  const state = {
    timeLeft: DURATION,
    score: 0,
    combo: 0,
    maxCombo: 0,
    specialGauge: 0,
    playerHp: 100,
    rivalHp: diffCfg.rivalHp,
    rivalMaxHp: diffCfg.rivalHp,

    rivalPhase: 'idle', // 'idle' | 'warn' | 'open' | 'ko'
    phaseTimer: 1.05,
    warnTotal: diffCfg.warnTime,

    guardTimer: 0,
    guardCooldown: 0,
    playerDash: 0,
    playerAngryTimer: 0,
    rivalHurt: 0,
    playerHurt: 0,

    hitStop: 0,
    shake: 0,
    hitFlash: 0,
    hitFlashColor: '#ffffff',
    auraPhase: 0,
    bannerText: '사료 자리를 지켜라!',
    bannerTimer: 1.4,

    slashes: [],
    shockwaves: [],
    sparks: [],
    popups: [],
    finished: false,
  };

  const randRange = (a, b) => a + Math.random() * (b - a);

  const spawnSparks = (x, y, count, color = '#ffd84d') => {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = randRange(80, 280);
      state.sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: randRange(0.22, 0.5),
        maxLife: 0.5,
        size: randRange(2.2, 4.8),
        color,
      });
    }
  };

  const spawnShockwave = (x, y, maxR = 64, color = '#ffe066') => {
    state.shockwaves.push({
      x, y,
      r: 10,
      maxR,
      life: 0.28,
      maxLife: 0.28,
      color,
    });
  };

  const spawnSlash = (x, y, heavy = false) => {
    const baseAngle = randRange(-0.75, -0.15);
    state.slashes.push({
      x, y,
      angle: baseAngle,
      heavy,
      life: heavy ? 0.36 : 0.24,
      maxLife: heavy ? 0.36 : 0.24,
    });
    if (heavy) {
      state.slashes.push({
        x, y,
        angle: baseAngle + 1.15,
        heavy: true,
        life: 0.36,
        maxLife: 0.36,
      });
    }
  };

  const addPopup = (x, y, text, color = '#ffe066', scale = 1) => {
    state.popups.push({ x, y, text, color, scale, life: 0.75, maxLife: 0.75 });
  };

  const setBanner = (text, dur = 1.0) => {
    state.bannerText = text;
    state.bannerTimer = dur;
  };

  const onGuard = () => {
    if (state.finished || state.guardCooldown > 0) return;
    ensureAudio();

    if (state.rivalPhase === 'warn') {
      const perfect = state.phaseTimer <= state.warnTotal * 0.55;
      state.rivalPhase = 'open';
      state.phaseTimer = diffCfg.openTime + (perfect ? 0.4 : 0);
      state.guardCooldown = 0.25;
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);

      const pts = perfect ? 140 : 90;
      state.score += pts;
      state.specialGauge = Math.min(100, state.specialGauge + (perfect ? 28 : 18));
      state.shake = perfect ? 7 : 4;
      state.hitFlash = perfect ? 0.14 : 0.08;
      state.hitFlashColor = '#66e3ff';

      sfx.guard(perfect);
      spawnShockwave(195, 175, perfect ? 88 : 62, '#66e3ff');
      spawnSparks(195, 165, perfect ? 18 : 10, perfect ? '#66e3ff' : '#ffd84d');
      addPopup(195, 130, perfect ? '퍼펙트 회피! +140' : '가드 성공! +90', '#66e3ff', perfect ? 1.2 : 1.0);
      setBanner(perfect ? '완벽한 빈틈! 지금 연타!' : '반격 찬스! 냥냥펀치!', 1.1);
      fx.triggerShake(perfect ? 7 : 4, perfect ? 220 : 160);
      fx.triggerFlash(perfect ? '#bfe9ff' : '#e6f7ff', perfect ? 0.3 : 0.16, perfect ? 60 : 25);
      fx.spawnBurst(195, 165, perfect ? 'star' : 'spark', perfect ? 16 : 10);
      if (perfect) say('meow');
    } else {
      state.guardTimer = 0.45;
      state.guardCooldown = 0.65;
      sfx.guard(false);
    }
  };

  const onPunch = () => {
    if (state.finished) return;
    ensureAudio();

    const isOpen = state.rivalPhase === 'open';
    const isWarn = state.rivalPhase === 'warn';
    const dmg = isOpen ? 16 + Math.min(10, state.combo) : isWarn ? 4 : 7;

    state.rivalHp = Math.max(0, state.rivalHp - dmg);
    state.playerDash = 0.14;
    state.rivalHurt = 0.18;

    if (isOpen) {
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const pts = 55 + state.combo * 8;
      state.score += pts;
      state.specialGauge = Math.min(100, state.specialGauge + 12);
      state.hitStop = 0.045;
      state.shake = 8;
      state.hitFlash = 0.08;
      state.hitFlashColor = '#fff3a1';
      sfx.punch();
      spawnSlash(278 + randRange(-18, 18), 168 + randRange(-18, 18), false);
      spawnShockwave(278, 172, 54, '#ffd84d');
      spawnSparks(278, 168, 14, '#ffd84d');
      fx.triggerShake(6, 150);
      fx.triggerFlash('#fff3c4', 0.14, 30);
      fx.spawnBurst(278, 168, 'slash', 10);
      if (state.combo % 4 === 0) say('meow');
      addPopup(278, 118, `냥냥펀치! -${dmg}`, '#ffd84d', 1.05);
    } else {
      state.score += 18;
      state.specialGauge = Math.min(100, state.specialGauge + 5);
      state.shake = 3;
      sfx.punch();
      spawnSparks(278, 168, 6, '#ffffff');
      fx.spawnBurst(278, 168, 'spark', 5);
      addPopup(278, 130, `견제 -${dmg}`, '#d8d8e8', 0.85);
    }

    checkRivalKO();
  };

  const onSpecial = () => {
    if (state.finished || state.specialGauge < 100) return;
    ensureAudio();

    state.specialGauge = 0;
    const isOpen = state.rivalPhase === 'open';
    const dmg = isOpen ? 58 : 40;
    state.rivalHp = Math.max(0, state.rivalHp - dmg);
    state.combo += 3;
    state.maxCombo = Math.max(state.maxCombo, state.combo);

    const pts = (isOpen ? 380 : 260) + state.combo * 12;
    state.score += pts;

    state.hitStop = 0.11;
    state.shake = 16;
    state.hitFlash = 0.2;
    state.hitFlashColor = '#ff77cc';
    state.playerDash = 0.28;
    state.playerAngryTimer = 0.65;
    state.rivalHurt = 0.36;

    sfx.slash();
    sfx.hiss();
    spawnSlash(278, 165, true);
    spawnShockwave(278, 165, 108, '#ff77cc');
    spawnShockwave(278, 165, 72, '#ffd84d');
    spawnSparks(278, 165, 30, '#ffd84d');
    spawnSparks(278, 165, 16, '#ff66b2');
    addPopup(278, 102, `필살 할퀴기!! -${dmg}`, '#ff77cc', 1.32);
    setBanner('💥 치명적 할퀴기 작렬!', 1.0);
    fx.triggerShake(14, 320);
    fx.triggerFlash('#ffd1e8', 0.4, 110);
    fx.spawnBurst(278, 165, 'slash', 22);
    fx.spawnBurst(278, 165, 'star', 12);
    say('hiss');

    if (state.rivalHp > 0) {
      state.rivalPhase = 'open';
      state.phaseTimer = Math.max(state.phaseTimer, 1.3);
    }
    checkRivalKO();
  };

  const checkRivalKO = () => {
    if (state.rivalHp <= 0 && !state.finished) {
      state.rivalPhase = 'ko';
      const timeBonus = Math.round(state.timeLeft * 65);
      state.score += 350 + timeBonus;
      state.hitStop = 0.14;
      state.shake = 18;
      state.hitFlash = 0.22;
      state.hitFlashColor = '#ffd84d';
      sfx.slash();
      spawnShockwave(278, 168, 120, '#ffd84d');
      spawnSparks(278, 168, 38, '#ffd84d');
      setBanner('🏆 영역 점령 성공!!', 1.5);
      fx.triggerShake(16, 420);
      fx.triggerFlash('#ffe066', 0.5, 140);
      fx.spawnBurst(278, 168, 'star', 24);
      fx.spawnBurst(278, 168, 'slash', 16);
      say('purr');
      setTimeout(() => finishGame(true), 650);
    }
  };

  const finishGame = (koWin = false) => {
    if (state.finished) return;
    state.finished = true;

    const finalScore = Math.round(state.score);
    let grade = 'C';
    if (koWin && finalScore >= 1800) grade = 'S';
    else if (koWin || finalScore >= 1350) grade = 'A';
    else if (finalScore >= 850 && state.playerHp > 0) grade = 'B';

    const won = grade === 'S' || grade === 'A' || grade === 'B';
    if (won) say('purr');
    const territoryWeeks = grade === 'S' ? 3 : won ? 2 : 0;
    const territoryName = won ? TERRITORY_SPOTS[difficulty] : null;

    const bonus = won
      ? {
          coins: grade === 'S' ? 90 + difficulty * 25 : grade === 'A' ? 60 + difficulty * 18 : 35 + difficulty * 12,
          stats: {
            wild: grade === 'S' ? 8 : grade === 'A' ? 6 : 4,
            stamina: grade === 'S' ? 5 : 3,
            fullness: 15,
          },
          territoryWeeks,
          territoryName,
          weeklyEffect: {
            fullness: 15,
            foodCostDiscount: grade === 'S' ? 0.5 : 0.3,
          },
        }
      : {
          coins: 15,
          stats: { wild: 2, stamina: 0, fullness: 0 },
          territoryWeeks: 0,
          territoryName: null,
        };

    ctx.done?.({ score: finalScore, grade, bonus });
  };

  const bindTap = (el, fn) => {
    const handler = (e) => {
      e.preventDefault();
      el.style.transform = 'scale(0.94)';
      setTimeout(() => { el.style.transform = 'scale(1)'; }, 70);
      fn();
    };
    el.addEventListener('pointerdown', handler, { passive: false });
    return () => el.removeEventListener('pointerdown', handler);
  };

  const unbindFns = [
    bindTap(btnGuard, onGuard),
    bindTap(btnPunch, onPunch),
    bindTap(btnSpecial, onSpecial),
  ];

  let rafId = 0;
  let lastTs = performance.now();

  const update = (dt) => {
    if (state.finished) return;
    fx.updateFx(dt);

    state.auraPhase += dt * 3.5;

    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      state.shake = Math.max(0, state.shake - dt * 18);
      state.hitFlash = Math.max(0, state.hitFlash - dt * 1.6);
      return;
    }

    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      finishGame(false);
      return;
    }

    state.guardTimer = Math.max(0, state.guardTimer - dt);
    state.guardCooldown = Math.max(0, state.guardCooldown - dt);
    state.playerDash = Math.max(0, state.playerDash - dt);
    state.playerAngryTimer = Math.max(0, state.playerAngryTimer - dt);
    state.rivalHurt = Math.max(0, state.rivalHurt - dt);
    state.playerHurt = Math.max(0, state.playerHurt - dt);
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    state.shake = Math.max(0, state.shake - dt * 28);
    state.hitFlash = Math.max(0, state.hitFlash - dt * 2.2);

    state.phaseTimer -= dt;
    if (state.rivalPhase === 'idle' && state.phaseTimer <= 0) {
      state.rivalPhase = 'warn';
      state.phaseTimer = diffCfg.warnTime;
      state.warnTotal = diffCfg.warnTime;
      sfx.alert();
      sfx.hiss();
      setBanner('⚠️ 라이벌 공격 예고! [가드/회피]!', 0.85);
    } else if (state.rivalPhase === 'warn' && state.phaseTimer <= 0) {
      if (state.guardTimer > 0) {
        state.rivalPhase = 'open';
        state.phaseTimer = diffCfg.openTime;
        state.score += 80;
        sfx.guard(false);
        spawnShockwave(125, 175, 60, '#66e3ff');
        addPopup(120, 130, '방어 성공!', '#66e3ff', 1.0);
      } else {
        state.playerHp = Math.max(10, state.playerHp - (12 + difficulty * 3));
        state.combo = 0;
        state.playerHurt = 0.28;
        state.playerAngryTimer = 0.45;
        state.shake = 11;
        state.hitFlash = 0.16;
        state.hitFlashColor = '#ff3b5c';
        sfx.hitSelf();
        fx.triggerShake(8, 240);
        fx.triggerFlash('#ffd1dc', 0.22, 40);
        fx.spawnBurst(112, 180, 'dust', 10);
        spawnShockwave(112, 180, 56, '#ff4d6d');
        spawnSparks(112, 180, 14, '#ff4d6d');
        addPopup(112, 120, '으악! 긁혔다!', '#ff5c77', 1.05);
        state.rivalPhase = 'idle';
        state.phaseTimer = randRange(diffCfg.atkInterval[0], diffCfg.atkInterval[1]);
      }
    } else if (state.rivalPhase === 'open' && state.phaseTimer <= 0) {
      state.rivalPhase = 'idle';
      state.phaseTimer = randRange(diffCfg.atkInterval[0], diffCfg.atkInterval[1]);
    }

    state.slashes = state.slashes.filter((s) => {
      s.life -= dt;
      return s.life > 0;
    });
    state.shockwaves = state.shockwaves.filter((w) => {
      w.life -= dt;
      return w.life > 0;
    });
    state.sparks = state.sparks.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      return p.life > 0;
    });
    state.popups = state.popups.filter((pp) => {
      pp.life -= dt;
      pp.y -= 36 * dt;
      return pp.life > 0;
    });

    const ready = state.specialGauge >= 100;
    btnSpecial.style.opacity = ready ? '1' : '0.68';
    btnSpecial.style.filter = ready ? 'drop-shadow(0 0 8px #d966ff)' : 'none';
    btnSpecial.lastElementChild.textContent = ready
      ? '✨ 발동 가능!'
      : `게이지 ${Math.floor(state.specialGauge)}%`;
  };

  // 로딩 중 수채화 오라 (도형 고양이 드로잉 완전 제거)
  const drawLoadingAura = (x, y, size, tint = 'rgba(255, 224, 102, 0.45)') => {
    const pulse = 0.85 + Math.sin(state.auraPhase) * 0.15;
    const grad = g.createRadialGradient(x, y, 4, x, y, size * 0.52 * pulse);
    grad.addColorStop(0, tint);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, size * 0.52 * pulse, 0, Math.PI * 2);
    g.fill();
  };

  const drawFighterSprite = ({
    x, y, spriteSet, primaryPose, fallbackPose,
    facingRight, hurt, dashing, phaseTag, tintAura,
  }) => {
    const primary = spriteSet[primaryPose];
    const fallback = spriteSet[fallbackPose];
    const active = primary?.loaded ? primary : (fallback?.loaded ? fallback : null);

    const ox = dashing ? (facingRight ? 34 : -34) : 0;
    const jx = hurt > 0 ? randRange(-6, 6) : 0;
    const jy = hurt > 0 ? randRange(-3, 3) : 0;

    // 바닥 그림자
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.beginPath();
    g.ellipse(x + ox, y + 36, 36, 9, 0, 0, Math.PI * 2);
    g.fill();

    const size = 104;
    g.save();
    g.translate(x + ox + jx, y + jy);
    if (!facingRight) g.scale(-1, 1);

    // 대시·피격 스쿼시/틸트
    if (dashing) {
      g.rotate(0.12);
      g.scale(1.12, 0.92);
    } else if (hurt > 0) {
      g.rotate(-0.14);
      g.scale(0.92, 1.08);
    } else if (phaseTag === 'open') {
      g.rotate(-0.08);
    }

    if (active && active.img && active.img.naturalWidth > 0) {
      if (hurt > 0) g.filter = 'brightness(1.35) saturate(1.4)';
      // 수채화 스프라이트 (원본 비율 유지 · 발바닥 기준)
      drawSpriteFit(g, active.img, 0, 34, 116, size);
      g.filter = 'none';
    } else {
      drawLoadingAura(0, -16, size, tintAura);
    }
    g.restore();
  };

  const render = () => {
    g.save();
    fx.applyShake(g);
    if (state.shake > 0.2) {
      g.translate(randRange(-state.shake, state.shake), randRange(-state.shake, state.shake));
    }

    // 배경 (밤 골목 — 수채화 한지 night 테마)
    drawHanjiBackdrop(g, 390, 320, 'night');
    // 바닥
    g.fillStyle = 'rgba(28, 22, 34, 0.62)';
    g.fillRect(0, 220, 390, 100);

    // 중앙 황금 사료 그릇
    g.fillStyle = '#e0a938';
    g.beginPath();
    g.ellipse(195, 226, 26, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8c5319';
    g.beginPath();
    g.ellipse(195, 223, 20, 6, 0, 0, Math.PI * 2);
    g.fill();

    // 내 품종 수채화 고양이 (_hunt / _angry)
    const playerPose = state.playerAngryTimer > 0 ? 'angry' : 'hunt';
    drawFighterSprite({
      x: 102,
      y: 192,
      spriteSet: playerSprites,
      primaryPose: playerPose,
      fallbackPose: playerPose === 'angry' ? 'hunt' : 'angry',
      facingRight: true,
      hurt: state.playerHurt,
      dashing: state.playerDash > 0,
      phaseTag: 'normal',
      tintAura: 'rgba(255, 216, 77, 0.45)',
    });

    // 라이벌 품종 수채화 고양이 (_angry / _hunt)
    const rivalPose = state.rivalPhase === 'warn' || state.rivalHurt > 0 ? 'angry' : 'hunt';
    drawFighterSprite({
      x: 286,
      y: 192,
      spriteSet: rivalSprites,
      primaryPose: rivalPose,
      fallbackPose: rivalPose === 'angry' ? 'hunt' : 'angry',
      facingRight: false,
      hurt: state.rivalHurt,
      dashing: false,
      phaseTag: state.rivalPhase,
      tintAura: 'rgba(255, 92, 119, 0.45)',
    });

    // 가드 쉴드
    if (state.guardTimer > 0) {
      g.strokeStyle = 'rgba(102, 227, 255, 0.85)';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(114, 174, 48, -0.9, 0.9);
      g.stroke();
    }

    // 라이벌 공격 예고 (! + 붉은 축소 링)
    if (state.rivalPhase === 'warn') {
      const ratio = Math.max(0, state.phaseTimer / state.warnTotal);
      g.strokeStyle = '#ff3b5c';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(286, 172, 26 + ratio * 44, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = '#ff3b5c';
      g.font = '900 30px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('!', 286, 112);
    } else if (state.rivalPhase === 'open') {
      g.fillStyle = '#66e3ff';
      g.font = '800 14px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('💫 빈틈! 연타 찬스!', 286, 114);
    }

    // 충격파 링
    for (const w of state.shockwaves) {
      const p = 1 - w.life / w.maxLife;
      g.globalAlpha = Math.max(0, 1 - p);
      g.strokeStyle = w.color;
      g.lineWidth = 4 * (1 - p * 0.7);
      g.beginPath();
      g.arc(w.x, w.y, w.r + (w.maxR - w.r) * p, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;

    // 발톱 할퀴기 슬래시 궤적
    for (const s of state.slashes) {
      const p = s.life / s.maxLife;
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.angle);
      g.globalAlpha = p;
      const len = s.heavy ? 124 : 78;
      for (let k = -1; k <= 1; k++) {
        g.strokeStyle = s.heavy ? '#ff77cc' : '#fff3a1';
        g.lineWidth = (s.heavy ? 5.5 : 3.4) * p;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-len / 2, k * (s.heavy ? 15 : 10));
        g.lineTo(len / 2, k * (s.heavy ? 15 : 10));
        g.stroke();
      }
      g.restore();
    }

    // 타격 스파크
    for (const sp of state.sparks) {
      g.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      g.fillStyle = sp.color;
      g.beginPath();
      g.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // 히트 플래시 오버레이
    if (state.hitFlash > 0) {
      g.globalAlpha = Math.min(0.32, state.hitFlash);
      g.fillStyle = state.hitFlashColor;
      g.fillRect(0, 0, 390, 320);
      g.globalAlpha = 1;
    }

    // 데미지·점수 팝업
    for (const pp of state.popups) {
      g.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      g.fillStyle = pp.color;
      g.font = `800 ${Math.round(14 * pp.scale)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillText(pp.text, pp.x, pp.y);
    }
    g.globalAlpha = 1;

    // fx 키트 파티클·플로팅 텍스트·플래시 렌더
    fx.renderFx(g, 390, 320);

    // 상단 HUD
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(0, 0, 390, 56);

    g.fillStyle = '#3a334d';
    g.fillRect(14, 12, 130, 10);
    g.fillStyle = '#52d681';
    g.fillRect(14, 12, 130 * (state.playerHp / 100), 10);
    g.fillStyle = '#fff';
    g.font = '700 11px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText('내 고양이', 14, 38);

    g.fillStyle = '#3a334d';
    g.fillRect(246, 12, 130, 10);
    g.fillStyle = '#ff526b';
    g.fillRect(246, 12, 130 * (state.rivalHp / state.rivalMaxHp), 10);
    g.fillStyle = '#fff';
    g.textAlign = 'right';
    g.fillText(diffCfg.rivalName, 376, 38);

    g.textAlign = 'center';
    g.fillStyle = state.timeLeft <= 4 ? '#ff5c77' : '#ffd84d';
    g.font = '900 18px system-ui, sans-serif';
    g.fillText(`${state.timeLeft.toFixed(1)}s`, 195, 22);
    g.fillStyle = '#e4e0f2';
    g.font = '700 12px system-ui, sans-serif';
    g.fillText(`${state.score}점${state.combo > 1 ? ` · ${state.combo}콤보` : ''}`, 195, 42);

    if (state.bannerTimer > 0) {
      g.fillStyle = 'rgba(20, 16, 32, 0.78)';
      g.fillRect(45, 64, 300, 26);
      g.fillStyle = '#ffe066';
      g.font = '800 13px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(state.bannerText, 195, 81);
    }

    g.restore();
  };

  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    update(dt);
    render();
    if (!state.finished) rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return function unmount() {
    state.finished = true;
    cancelAnimationFrame(rafId);
    unbindFns.forEach((fn) => fn());
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    container.innerHTML = '';
  };
}

export function unmount(cleanupFn) {
  if (typeof cleanupFn === 'function') cleanupFn();
}

export default { mount, unmount };