// star_walk.js — v4.0.3 별빛 산책 (대선(@daeseon9)님 비서 모듈 수령 → v2_rebuild 통합)
// 〈길냥이 메이커 2.0〉 5주차 이후 미니게임: 별빛 산책 (수채화 스프라이트 + 이펙트 강화판)
// 규격: mount(container, ctx = {}) -> cleanup 함수 반환, ctx.done({ score, grade, bonus })
// minigame_fx_kit.js(파티클·흔들림·스프라이트 로더) / cat_voices.js(playCatVoice) 연동 · v4.0 난이도 래퍼 호환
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
  const DURATION = Number(ctx.duration) || 15.0;
  const breed = normalizeBreed(ctx.breed || ctx.cat?.breed || ctx.state?.breed);
  const spriteBase = (ctx.spriteBasePath || 'assets/sprites').replace(/\/+$/, '');

  // 필요 포즈 사전 프리로드 (도형 고양이 폴백 없음)
  const sprites = {
    happy: preloadSprite(spriteBase, breed, 'happy'),
    jump: preloadSprite(spriteBase, breed, 'jump'),
  };

  const fx = createFxController();
  const voiceVol = typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8;
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: voiceVol, muted: false }).catch(() => {});
    } catch (err) { /* 무시 */ }
  };

  // DOM 구성
  container.innerHTML = '';
  const root = document.createElement('div');
  root.style.cssText = `
    position: relative; width: 100%; max-width: 390px; margin: 0 auto;
    background: #101326; border-radius: 16px; overflow: hidden;
    font-family: system-ui, -apple-system, sans-serif; color: #fff;
    user-select: none; -webkit-user-select: none; touch-action: none;
    box-shadow: 0 12px 30px rgba(8, 10, 28, 0.5);
  `;
  root.dataset.minigame = 'star_walk';
  root.dataset.difficulty = String(difficulty);

  const canvas = document.createElement('canvas');
  canvas.width = 390;
  canvas.height = 400;
  canvas.style.cssText = 'display:block; width:100%; height:auto; touch-action: none;';
  root.appendChild(canvas);

  const hintBar = document.createElement('div');
  hintBar.style.cssText = `
    padding: 8px 12px; background: rgba(16, 20, 42, 0.95);
    border-top: 1px solid rgba(255,255,255,0.08);
    font-size: 12px; color: #c7d2fe; text-align: center; letter-spacing: -0.2px;
  `;
  hintBar.textContent = '좌우 드래그로 이동 · 화면 탭으로 별빛 점프!';
  root.appendChild(hintBar);
  container.appendChild(root);

  const g = canvas.getContext('2d');

  // WebAudio 폴백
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

  const playStarTone = (combo, isComet = false) => {
    try {
      if (combo > 0 && combo % 5 === 0) say('meow');
    } catch {}
    const ac = ensureAudio();
    if (!ac) return;
    const base = isComet ? 880 : 560 + Math.min(10, combo) * 42;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = isComet ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(base, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, ac.currentTime + 0.14);
    gain.gain.setValueAtTime(0.16, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.16);
  };

  const playJumpTone = () => {
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(480, ac.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.11);
  };

  // 배경 별 장식
  const bgStars = Array.from({ length: 34 }, () => ({
    x: Math.random() * 390,
    y: Math.random() * 290,
    r: 0.8 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    spd: 1.5 + Math.random() * 2.2,
  }));

  const GROUND_Y = 326;
  const state = {
    timeLeft: DURATION,
    score: 0,
    combo: 0,
    maxCombo: 0,
    caughtCount: 0,
    finished: false,

    // 플레이어 물리
    px: 195,
    py: GROUND_Y,
    targetX: 195,
    vx: 0,
    vy: 0,
    facing: 1,
    tilt: 0,
    scaleX: 1,
    scaleY: 1,
    jumpPoseTimer: 0,
    auraPhase: 0,

    // 오브젝트 & 이펙트
    stars: [],
    spawnTimer: 0.2,
    trails: [],
    particles: [],
    rings: [],
    popups: [],
    shake: 0,
  };

  const rand = (a, b) => a + Math.random() * (b - a);

  const spawnStar = () => {
    const isComet = Math.random() < 0.20 + difficulty * 0.04;
    const isHigh = Math.random() < 0.35;
    state.stars.push({
      x: rand(34, 356),
      y: -22,
      // v4.0.6 — 별빛 방해물 속도·출현 빈도 상향(난이도 연동 강화)
      vx: isComet ? rand(-55, 55) : rand(-18, 18),
      vy: (isComet ? 178 : 128) + difficulty * 20,
      r: isComet ? 15 : 12,
      rot: rand(0, Math.PI * 2),
      rotSpd: rand(-3.5, 3.5),
      isComet,
      targetY: isHigh ? rand(215, 275) : GROUND_Y,
      pulse: rand(0, Math.PI * 2),
    });
  };

  const emitStarCatchFx = (x, y, isComet, combo) => {
    const count = isComet ? 20 : 12;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + rand(-0.2, 0.2);
      const spd = rand(55, isComet ? 210 : 155);
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        life: rand(0.32, 0.62),
        maxLife: 0.62,
        size: rand(2.2, isComet ? 5.2 : 4.0),
        color: isComet ? '#ffd166' : (i % 2 === 0 ? '#fff3a1' : '#9bf6ff'),
      });
    }
    state.rings.push({
      x, y,
      r: 8,
      maxR: isComet ? 56 : 40,
      life: 0.36,
      maxLife: 0.36,
      color: isComet ? '#ffd166' : '#a5f3fc',
    });
    fx.spawnBurst(x, y, isComet ? 'star' : 'spark', isComet ? 18 : 10);
    if (isComet) fx.triggerShake(4, 180);
  };

  const addPopup = (x, y, text, color = '#ffe066', scale = 1) => {
    state.popups.push({ x, y, text, color, scale, life: 0.78, maxLife: 0.78 });
  };

  const triggerJump = () => {
    if (state.finished) return;
    if (state.py >= GROUND_Y - 4) {
      state.vy = -370;
      state.scaleX = 0.84;
      state.scaleY = 1.2;
      state.jumpPoseTimer = 0.48;
      playJumpTone();
    }
  };

  // 포인터/터치 입력 (touch-action: none)
  let activePointer = null;
  let downX = 0;
  let downY = 0;
  let moved = false;

  const toCanvasX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    return Math.max(32, Math.min(358, ((clientX - rect.left) / rect.width) * canvas.width));
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    ensureAudio();
    activePointer = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    downX = e.clientX;
    downY = e.clientY;
    moved = false;
    state.targetX = toCanvasX(e.clientX);
  };

  const onPointerMove = (e) => {
    if (activePointer !== e.pointerId) return;
    e.preventDefault();
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) moved = true;
    state.targetX = toCanvasX(e.clientX);
  };

  const onPointerUp = (e) => {
    if (activePointer !== e.pointerId) return;
    e.preventDefault();
    if (!moved || e.clientY - downY < -18) {
      triggerJump();
    }
    activePointer = null;
  };

  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', onPointerUp, { passive: false });
  canvas.addEventListener('pointercancel', onPointerUp, { passive: false });

  const finishGame = () => {
    if (state.finished) return;
    state.finished = true;

    const finalScore = Math.round(state.score);
    let grade = 'C';
    // v4.0.6 — 별 속도·콤보 밸런스에 맞춰 실력별 등급 상향 조정
    if (finalScore >= 1950) grade = 'S';
    else if (finalScore >= 1400) grade = 'A';
    else if (finalScore >= 800) grade = 'B';

    const bonus = {
      coins: grade === 'S' ? 24 : grade === 'A' ? 18 : grade === 'B' ? 12 : 6,
      stats: {
        bond: grade === 'S' ? 8 : grade === 'A' ? 6 : 4,
        curiosity: grade === 'S' ? 7 : grade === 'A' ? 5 : 3,
        mood: grade === 'S' ? 14 : grade === 'A' ? 10 : 6,
      },
      caughtStars: state.caughtCount,
      maxCombo: state.maxCombo,
    };

    if (grade === 'S' || grade === 'A') say('purr');
    ctx.done?.({ score: finalScore, grade, bonus });
  };

  let rafId = 0;
  let lastTs = performance.now();

  const update = (dt) => {
    if (state.finished) return;
    fx.updateFx(dt);

    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      finishGame();
      return;
    }

    state.auraPhase += dt * 3.5;
    state.shake = Math.max(0, state.shake - dt * 24);
    state.jumpPoseTimer = Math.max(0, state.jumpPoseTimer - dt);

    // 수평 이동 & 방향 반전
    const dx = state.targetX - state.px;
    const prevVx = state.vx;
    state.vx = dx * 10.5;
    state.px += state.vx * dt;
    state.px = Math.max(32, Math.min(358, state.px));

    if (Math.abs(state.vx) > 18) {
      state.facing = state.vx >= 0 ? 1 : -1;
    }

    // 점프 & 착지 스쿼시 물리
    const wasAir = state.py < GROUND_Y - 1;
    state.vy += 980 * dt;
    state.py += state.vy * dt;
    if (state.py >= GROUND_Y) {
      state.py = GROUND_Y;
      if (wasAir && state.vy > 140) {
        state.scaleX = 1.18;
        state.scaleY = 0.84;
      }
      state.vy = 0;
    }

    // 틸트 & 스쿼시 스프링 복원
    const targetTilt = Math.max(-0.22, Math.min(0.22, state.vx * 0.00055));
    state.tilt += (targetTilt - state.tilt) * Math.min(1, dt * 14);
    state.scaleX += (1 - state.scaleX) * Math.min(1, dt * 12);
    state.scaleY += (1 - state.scaleY) * Math.min(1, dt * 12);

    // 별빛 궤적(트레일) 기록
    const speedMag = Math.hypot(state.vx, state.vy);
    if (speedMag > 35 || state.jumpPoseTimer > 0) {
      state.trails.push({
        x: state.px,
        y: state.py - 32,
        r: rand(5, 9),
        life: 0.34,
        maxLife: 0.34,
        color: state.combo >= 4 ? '#ffd166' : '#a5f3fc',
      });
    }
    state.trails = state.trails.filter((t) => {
      t.life -= dt;
      return t.life > 0;
    });

    // 별 스폰 및 충돌
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnStar();
      state.spawnTimer = Math.max(0.34, 0.8 - difficulty * 0.09);
    }

    const catCenterY = state.py - 44;
    const nextStars = [];
    for (const s of state.stars) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.rotSpd * dt;
      s.pulse += dt * 5;
      if (s.x < 22 || s.x > 368) s.vx *= -1;

      const dist = Math.hypot(s.x - state.px, s.y - catCenterY);
      if (dist < s.r + 34) {
        state.combo += 1;
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        state.caughtCount += 1;
        state.jumpPoseTimer = 0.42;
        state.scaleX = 1.16;
        state.scaleY = 0.86;
        if (s.isComet) state.shake = 5;

        const basePts = s.isComet ? 160 : 80;
        const pts = basePts + Math.min(10, state.combo) * 15;
        state.score += pts;

        playStarTone(state.combo, s.isComet);
        emitStarCatchFx(s.x, s.y, s.isComet, state.combo);
        const label = s.isComet
          ? `🌟 별똥별 +${pts}`
          : state.combo >= 3
            ? `✨ ${state.combo}콤보 +${pts}`
            : `⭐ +${pts}`;
        addPopup(s.x, s.y - 12, label, s.isComet ? '#ffd166' : '#fff3a1', s.isComet ? 1.18 : 1.0);
        continue;
      }

      if (s.y > 372) {
        state.combo = 0;
        continue;
      }
      nextStars.push(s);
    }
    state.stars = nextStars;

    // 파티클·링·팝업 갱신
    state.particles = state.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      return p.life > 0;
    });
    state.rings = state.rings.filter((r) => {
      r.life -= dt;
      return r.life > 0;
    });
    state.popups = state.popups.filter((pp) => {
      pp.life -= dt;
      pp.y -= 34 * dt;
      return pp.life > 0;
    });

    void prevVx;
  };

  // 로딩 중 수채화 실루엣/오라 (도형 고양이 드로잉 절대 금지)
  const drawWatercolorAura = (x, y, size) => {
    const pulse = 0.85 + Math.sin(state.auraPhase) * 0.15;
    const grad = g.createRadialGradient(x, y, 4, x, y, size * 0.55 * pulse);
    grad.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
    grad.addColorStop(0.55, 'rgba(253, 230, 138, 0.25)');
    grad.addColorStop(1, 'rgba(165, 243, 252, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, size * 0.55 * pulse, 0, Math.PI * 2);
    g.fill();
  };

  const drawWatercolorCat = () => {
    const useJump = state.jumpPoseTimer > 0 || state.py < GROUND_Y - 6 || state.combo >= 4;
    const primary = useJump ? sprites.jump : sprites.happy;
    const fallback = useJump ? sprites.happy : sprites.jump;
    const active = primary.loaded ? primary : (fallback.loaded ? fallback : null);

    // 바닥 그림자
    const airRatio = Math.max(0.45, 1 - (GROUND_Y - state.py) / 140);
    g.fillStyle = `rgba(6, 8, 22, ${0.42 * airRatio})`;
    g.beginPath();
    g.ellipse(state.px, GROUND_Y + 6, 30 * airRatio, 7 * airRatio, 0, 0, Math.PI * 2);
    g.fill();

    // 수채화 스프라이트 (원본 비율 유지 · 발바닥 기준)
    const drawW = 94;
    const drawH = 104;
    g.save();
    g.translate(state.px, state.py);
    g.rotate(state.tilt);
    g.scale(state.facing * state.scaleX, state.scaleY);

    if (active && active.img && active.img.naturalWidth > 0) {
      drawSpriteFit(g, active.img, 0, 0, drawW, drawH);
    } else {
      drawWatercolorAura(0, -drawH * 0.45, drawH);
    }
    g.restore();
  };

  const drawStarShape = (x, y, r, rot, isComet) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);

    // 외곽 광채
    const glow = g.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
    glow.addColorStop(0, isComet ? 'rgba(255, 209, 102, 0.65)' : 'rgba(255, 243, 161, 0.45)');
    glow.addColorStop(1, 'rgba(255, 243, 161, 0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, r * 2.1, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = isComet ? '#ffd166' : '#fff3a1';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      if (i === 0) g.moveTo(sx, sy);
      else g.lineTo(sx, sy);
    }
    g.closePath();
    g.fill();
    g.restore();
  };

  const render = () => {
    g.save();
    fx.applyShake(g);
    if (state.shake > 0.2) {
      g.translate(rand(-state.shake, state.shake), rand(-state.shake, state.shake));
    }

    // 수채화 한지 밤하늘 테마 배경
    drawHanjiBackdrop(g, 390, 400, 'night');

    // 반짝이는 배경 별
    const nowSec = performance.now() / 1000;
    for (const bs of bgStars) {
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(nowSec * bs.spd + bs.phase));
      g.fillStyle = `rgba(224, 242, 254, ${alpha})`;
      g.beginPath();
      g.arc(bs.x, bs.y, bs.r, 0, Math.PI * 2);
      g.fill();
    }

    // 산책길 언덕 바닥
    g.fillStyle = '#181c38';
    g.beginPath();
    g.moveTo(0, 340);
    g.quadraticCurveTo(195, 315, 390, 340);
    g.lineTo(390, 400);
    g.lineTo(0, 400);
    g.closePath();
    g.fill();

    // 별빛 궤적(트레일)
    for (const t of state.trails) {
      const p = t.life / t.maxLife;
      g.globalAlpha = p * 0.55;
      g.fillStyle = t.color;
      g.beginPath();
      g.arc(t.x, t.y, t.r * p, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // 떨어지는 별
    for (const s of state.stars) {
      drawStarShape(s.x, s.y, s.r, s.rot, s.isComet);
    }

    // 수채화 고양이 스프라이트
    drawWatercolorCat();

    // 확산 링
    for (const r of state.rings) {
      const p = 1 - r.life / r.maxLife;
      g.globalAlpha = Math.max(0, 1 - p);
      g.strokeStyle = r.color;
      g.lineWidth = 3 * (1 - p * 0.6);
      g.beginPath();
      g.arc(r.x, r.y, r.r + (r.maxR - r.r) * p, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;

    // 반짝 파티클
    for (const pt of state.particles) {
      g.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      g.fillStyle = pt.color;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // 콤보 플로팅 텍스트
    for (const pp of state.popups) {
      g.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      g.fillStyle = pp.color;
      g.font = `800 ${Math.round(14 * pp.scale)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillText(pp.text, pp.x, pp.y);
    }
    g.globalAlpha = 1;

    // fx 키트 파티클·플로팅 텍스트 렌더
    fx.renderFx(g, 390, 400);

    // 상단 HUD
    g.fillStyle = 'rgba(10, 12, 28, 0.55)';
    g.fillRect(0, 0, 390, 48);

    g.textAlign = 'left';
    g.fillStyle = '#e0e7ff';
    g.font = '800 14px system-ui, sans-serif';
    g.fillText(`⭐ ${state.score}점`, 14, 29);

    g.textAlign = 'center';
    g.fillStyle = state.timeLeft <= 4 ? '#ff6b81' : '#ffd166';
    g.font = '900 18px system-ui, sans-serif';
    g.fillText(`${state.timeLeft.toFixed(1)}s`, 195, 30);

    g.textAlign = 'right';
    g.fillStyle = state.combo >= 3 ? '#9bf6ff' : '#cbd5e1';
    g.font = '700 13px system-ui, sans-serif';
    g.fillText(state.combo > 1 ? `✨ ${state.combo}콤보` : `별 ${state.caughtCount}개`, 376, 29);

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
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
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