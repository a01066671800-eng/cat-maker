// minigame_territory_fight.js
// 〈길냥이 메이커 2.0〉 야생 루트 전용: 화려한 영역 다툼 & 사료 자리 차지하기 (18초)
// 규격: mount(container, ctx) / unmount() / ctx.done({ score, grade, bonus })
// 9차 — minigame_fx_kit(한지 배경·품종 스프라이트·파티클·플로팅 텍스트·화면 흔들림·플래시) + cat_voices 연동
import { drawHanjiBackdrop, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

const TERRITORY_SPOTS = {
  1: '골목 어귀 참치캔 자리',
  2: '편의점 뒤편 따끈한 사료 자리',
  3: '뒷골목 황금 사료 자리',
  4: '구름다리 아래 전설의 만찬 자리',
};

export function mount(container, ctx = {}) {
  const difficulty = Math.max(1, Math.min(4, Number(ctx.difficulty) || 1));
  const DURATION = 18.0;

  // 난이도별 밸런스 파라미터
  const diffCfg = {
    1: { rivalHp: 120, warnTime: 1.05, atkInterval: [2.1, 2.9], openTime: 2.2, rivalName: '동네 떠돌이 삼색이' },
    2: { rivalHp: 165, warnTime: 0.88, atkInterval: [1.8, 2.5], openTime: 2.0, rivalName: '하수구 날쌘 고등어' },
    3: { rivalHp: 215, warnTime: 0.72, atkInterval: [1.5, 2.2], openTime: 1.8, rivalName: '뒷골목 흉터 치즈' },
    4: { rivalHp: 270, warnTime: 0.60, atkInterval: [1.25, 1.85], openTime: 1.6, rivalName: '구름다리 골목 대장' },
  }[difficulty];

  // DOM 구성 (모바일 390px 기준)
  container.innerHTML = '';
  const root = document.createElement('div');
  root.style.cssText = `
    position: relative; width: 100%; max-width: 390px; margin: 0 auto;
    background: #14121d; border-radius: 16px; overflow: hidden;
    font-family: system-ui, -apple-system, sans-serif; color: #fff;
    user-select: none; -webkit-user-select: none; touch-action: manipulation;
    box-shadow: 0 10px 28px rgba(0,0,0,0.45);
  `;

  const canvas = document.createElement('canvas');
  canvas.width = 390;
  canvas.height = 320;
  canvas.style.cssText = 'display:block; width:100%; height:auto; background:#1b1726;';
  root.appendChild(canvas);

  const controls = document.createElement('div');
  controls.style.cssText = `
    display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: 8px;
    padding: 10px 12px 14px; background: #1e1a2b; border-top: 1px solid rgba(255,255,255,0.08);
  `;

  const makeBtn = (label, sub, bg, border) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = `
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      padding: 10px 6px; border-radius: 12px; border: 2px solid ${border};
      background: ${bg}; color: #fff; font-weight: 700; cursor: pointer;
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

  // 9차 — fx 키트(파티클·플로팅 텍스트·화면 흔들림·플래시) + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let playerSprite = null;
  let rivalSprite = null;
  loadBreedSprite(ctx.breed || ctx.sprite || 'cheese', 'hunt').then((img) => {
    playerSprite = img;
  });
  loadBreedSprite('tabby', 'angry').then((img) => {
    rivalSprite = img;
  });
  const voiceVol = typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8;
  const say = (key) => {
    try {
      if (ctx.muted) return;
      playCatVoice(key, { volume: voiceVol, muted: false }).catch(() => {});
    } catch (err) {
      /* 음성 미지원 무시 */
    }
  };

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
      // 고양이 하악질 (밴드패스 노이즈)
      playNoise(0.28, 'bandpass', 3200, 1200, 0.28);
    },
    punch() {
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, ac.currentTime);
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
      // 필살 할퀴기 타격음
      playNoise(0.18, 'highpass', 4200, 900, 0.34);
      const ac = ensureAudio();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, ac.currentTime);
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
    specialGauge: 0, // 0 ~ 100
    playerHp: 100,
    rivalHp: diffCfg.rivalHp,
    rivalMaxHp: diffCfg.rivalHp,

    // 라이벌 FSM: 'idle' | 'warn' | 'open' | 'ko'
    rivalPhase: 'idle',
    phaseTimer: 1.1,
    warnTotal: diffCfg.warnTime,

    // 플레이어 상태
    guardTimer: 0,
    guardCooldown: 0,
    playerDash: 0,
    rivalHurt: 0,
    playerHurt: 0,

    // 연출
    hitStop: 0,
    shake: 0,
    bannerText: '사료 자리를 지켜라!',
    bannerTimer: 1.4,

    slashes: [],
    sparks: [],
    popups: [],
    finished: false,
  };

  const randRange = (a, b) => a + Math.random() * (b - a);

  const spawnSparks = (x, y, count, color = '#ffd84d') => {
    // 9차 — fx_kit 파티클(spark·star)로 일원화
    fx.spawnBurst(x, y, 'spark', Math.max(4, Math.min(24, count)));
    if (count >= 12) fx.spawnBurst(x, y, 'star', Math.min(10, Math.round(count / 3)));
  };

  const spawnSlash = (x, y, heavy = false) => {
    const baseAngle = randRange(-0.7, -0.2);
    state.slashes.push({
      x, y,
      angle: baseAngle,
      heavy,
      life: heavy ? 0.34 : 0.22,
      maxLife: heavy ? 0.34 : 0.22,
    });
  };

  const addPopup = (x, y, text, color = '#ffe066', scale = 1) => {
    // 9차 — fx_kit 플로팅 텍스트 사용
    fx.spawnFloatingText(x, y, text, color, Math.round(15 * scale));
  };

  const setBanner = (text, dur = 1.0) => {
    state.bannerText = text;
    state.bannerTimer = dur;
  };

  // 액션: 가드/회피
  const onGuard = () => {
    if (state.finished || state.guardCooldown > 0) return;
    ensureAudio();

    if (state.rivalPhase === 'warn') {
      // 예고 중 타이밍 맞춰 가드 성공 -> 빈틈 열림!
      const perfect = state.phaseTimer <= state.warnTotal * 0.55;
      state.rivalPhase = 'open';
      state.phaseTimer = diffCfg.openTime + (perfect ? 0.4 : 0);
      state.guardCooldown = 0.25;
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);

      const pts = perfect ? 140 : 90;
      state.score += pts;
      state.specialGauge = Math.min(100, state.specialGauge + (perfect ? 28 : 18));
      state.shake = perfect ? 6 : 3;

      sfx.guard(perfect);
      say('meow');
      fx.triggerShake(perfect ? 6 : 3, 180);
      fx.triggerFlash(perfect ? '#bfe9ff' : '#fff3c4', perfect ? 0.3 : 0.16, perfect ? 50 : 20);
      spawnSparks(195, 160, perfect ? 16 : 9, perfect ? '#66e3ff' : '#ffd84d');
      addPopup(195, 130, perfect ? '퍼펙트 회피! +140' : '가드 성공! +90', '#66e3ff', perfect ? 1.2 : 1.0);
      setBanner(perfect ? '완벽한 빈틈! 지금 연타!' : '반격 찬스! 냥냥펀치!', 1.1);
    } else {
      // 평상시 가드 자세
      state.guardTimer = 0.45;
      state.guardCooldown = 0.65;
      sfx.guard(false);
    }
  };

  // 액션: 냥냥펀치 연타
  const onPunch = () => {
    if (state.finished) return;
    ensureAudio();

    const isOpen = state.rivalPhase === 'open';
    const isWarn = state.rivalPhase === 'warn';
    const dmg = isOpen ? 16 + Math.min(10, state.combo) : isWarn ? 4 : 7;

    state.rivalHp = Math.max(0, state.rivalHp - dmg);
    state.playerDash = 0.12;
    state.rivalHurt = 0.16;

    if (isOpen) {
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const pts = 55 + state.combo * 8;
      state.score += pts;
      state.specialGauge = Math.min(100, state.specialGauge + 12);
      state.hitStop = 0.045;
      state.shake = 7;
      fx.triggerShake(6, 170);
      fx.triggerFlash('#fff3c4', 0.14, 30);
      sfx.punch();
      if (state.combo % 4 === 0) say('meow');
      spawnSlash(275 + randRange(-18, 18), 165 + randRange(-18, 18), false);
      spawnSparks(275, 165, 12, '#ffd84d');
      addPopup(275, 120, `냥냥펀치! -${dmg}`, '#ffd84d', 1.05);
    } else {
      state.score += 18;
      state.specialGauge = Math.min(100, state.specialGauge + 5);
      state.shake = 2.5;
      sfx.punch();
      spawnSparks(275, 165, 5, '#ffffff');
      addPopup(275, 130, `견제 -${dmg}`, '#d8d8e8', 0.85);
    }

    checkRivalKO();
  };

  // 액션: 할퀴기 필살기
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

    // 화려한 히트스톱 + 3연속 슬래시 + 화면 흔들림
    state.hitStop = 0.11;
    state.shake = 15;
    state.playerDash = 0.25;
    state.rivalHurt = 0.35;

    sfx.slash();
    sfx.hiss();
    say('hiss');
    fx.triggerShake(14, 320);
    fx.triggerFlash('#ffd1e8', 0.4, 110);
    spawnSlash(275, 160, true);
    spawnSparks(275, 160, 28, '#ffd84d');
    spawnSparks(275, 160, 14, '#ff66b2');
    addPopup(275, 105, `필살 할퀴기!! -${dmg}`, '#ff77cc', 1.3);
    setBanner('💥 치명적 할퀴기 작렬!', 1.0);

    // 필살기 적중 시 라이벌을 빈틈 상태로 밀어냄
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
      state.shake = 16;
      fx.triggerShake(16, 420);
      fx.triggerFlash('#ffe066', 0.5, 140);
      sfx.slash();
      say('purr');
      spawnSparks(275, 160, 36, '#ffd84d');
      setBanner('🏆 영역 점령 성공!!', 1.5);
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

    ctx.done?.({
      score: finalScore,
      grade,
      bonus,
    });
  };

  // 입력 바인딩
  const bindTap = (el, fn) => {
    const handler = (e) => {
      e.preventDefault();
      el.style.transform = 'scale(0.94)';
      setTimeout(() => { el.style.transform = 'scale(1)'; }, 70);
      fn();
    };
    el.addEventListener('pointerdown', handler);
    return () => el.removeEventListener('pointerdown', handler);
  };

  const unbindFns = [
    bindTap(btnGuard, onGuard),
    bindTap(btnPunch, onPunch),
    bindTap(btnSpecial, onSpecial),
  ];

  // 메인 루프
  let rafId = 0;
  let lastTs = performance.now();

  const update = (dt) => {
    if (state.finished) return;
    fx.updateFx(dt);

    // 히트스톱 중에는 물리/타이머 정지, 흔들림만 감쇠
    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      state.shake = Math.max(0, state.shake - dt * 18);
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
    state.rivalHurt = Math.max(0, state.rivalHurt - dt);
    state.playerHurt = Math.max(0, state.playerHurt - dt);
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    state.shake = Math.max(0, state.shake - dt * 28);

    // 라이벌 AI 페이즈
    state.phaseTimer -= dt;
    if (state.rivalPhase === 'idle' && state.phaseTimer <= 0) {
      state.rivalPhase = 'warn';
      state.phaseTimer = diffCfg.warnTime;
      state.warnTotal = diffCfg.warnTime;
      sfx.alert();
      sfx.hiss();
      say('growl');
      setBanner('⚠️ 라이벌 공격 예고! [가드/회피]!', 0.85);
    } else if (state.rivalPhase === 'warn' && state.phaseTimer <= 0) {
      // 회피 못 하면 피격
      if (state.guardTimer > 0) {
        state.rivalPhase = 'open';
        state.phaseTimer = diffCfg.openTime;
        state.score += 80;
        sfx.guard(false);
        addPopup(120, 130, '방어 성공!', '#66e3ff', 1.0);
      } else {
        state.playerHp = Math.max(10, state.playerHp - (12 + difficulty * 3));
        state.combo = 0;
        state.playerHurt = 0.25;
        state.shake = 10;
        sfx.hitSelf();
        spawnSparks(110, 175, 12, '#ff4d6d');
        addPopup(110, 120, '으악! 긁혔다!', '#ff5c77', 1.05);
        state.rivalPhase = 'idle';
        state.phaseTimer = randRange(diffCfg.atkInterval[0], diffCfg.atkInterval[1]);
      }
    } else if (state.rivalPhase === 'open' && state.phaseTimer <= 0) {
      state.rivalPhase = 'idle';
      state.phaseTimer = randRange(diffCfg.atkInterval[0], diffCfg.atkInterval[1]);
    }

    // 파티클·이펙트 업데이트
    state.slashes = state.slashes.filter((s) => {
      s.life -= dt;
      return s.life > 0;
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

    // 필살기 버튼 UI 갱신
    const ready = state.specialGauge >= 100;
    btnSpecial.style.opacity = ready ? '1' : '0.68';
    btnSpecial.style.filter = ready ? 'drop-shadow(0 0 8px #d966ff)' : 'none';
    btnSpecial.lastElementChild.textContent = ready
      ? '✨ 발동 가능!'
      : `게이지 ${Math.floor(state.specialGauge)}%`;
  };

  // 고양이 캐릭터 간략 드로잉
  const drawCat = (x, y, color, facingRight, hurt, dashing, stateTag) => {
    g.save();
    const ox = dashing ? (facingRight ? 26 : -26) : 0;
    const jx = hurt > 0 ? randRange(-5, 5) : 0;
    g.translate(x + ox + jx, y);
    if (!facingRight) g.scale(-1, 1);

    // 그림자
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath();
    g.ellipse(0, 42, 34, 9, 0, 0, Math.PI * 2);
    g.fill();

    // 꼬리
    g.strokeStyle = color;
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-24, 18);
    g.quadraticCurveTo(-48, -6, -34, -22);
    g.stroke();

    // 몸통 + 머리
    g.fillStyle = hurt > 0 ? '#ff8a9e' : color;
    g.beginPath();
    g.ellipse(0, 14, 28, 26, 0, 0, Math.PI * 2);
    g.fill();

    // 귀
    g.beginPath();
    g.moveTo(-18, -12); g.lineTo(-24, -36); g.lineTo(-4, -22);
    g.moveTo(4, -22); g.lineTo(22, -36); g.lineTo(18, -12);
    g.fill();

    g.beginPath();
    g.arc(0, -10, 22, 0, Math.PI * 2);
    g.fill();

    // 눈 표정
    g.fillStyle = '#1a1625';
    if (stateTag === 'open') {
      // 어지러운 X 눈
      g.lineWidth = 2.5;
      g.strokeStyle = '#1a1625';
      g.beginPath();
      g.moveTo(4, -15); g.lineTo(12, -8);
      g.moveTo(12, -15); g.lineTo(4, -8);
      g.stroke();
    } else {
      g.beginPath();
      g.arc(8, -12, 3.5, 0, Math.PI * 2);
      g.fill();
      // 날카로운 눈썹
      g.strokeStyle = '#1a1625';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(2, -19); g.lineTo(14, -15);
      g.stroke();
    }

    g.restore();
  };

  const render = () => {
    g.save();
    fx.applyShake(g);
    if (state.shake > 0.2) {
      g.translate(randRange(-state.shake, state.shake), randRange(-state.shake, state.shake));
    }

    // 배경 (9차 — 수채화 한지 밤 골목 테마 + 바닥 + 사료 그릇)
    drawHanjiBackdrop(g, 390, 320, 'night');
    g.fillStyle = 'rgba(28, 22, 34, 0.62)';
    g.fillRect(0, 220, 390, 100);

    // 중앙 황금 사료 그릇 (쟁탈 목표)
    g.fillStyle = '#e0a938';
    g.beginPath();
    g.ellipse(195, 226, 26, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8c5319';
    g.beginPath();
    g.ellipse(195, 223, 20, 6, 0, 0, Math.PI * 2);
    g.fill();

    // 플레이어 고양이 & 라이벌 고양이 (9차 — 실제 품종 수채화 스프라이트, 로드 전엔 도형 폴백)
    const tNow = performance.now() / 1000;
    const drewPlayer = drawBreedSprite(g, playerSprite, 102 + (state.playerDash > 0 ? 22 : 0), 224, {
      width: 116,
      bounceAmp: state.playerDash > 0 ? 10 : 1.5,
      bouncePhase: tNow * 5,
      flipX: false,
    });
    if (!drewPlayer) drawCat(102, 182, '#f4b860', true, state.playerHurt, state.playerDash > 0, 'normal');
    const drewRival = drawBreedSprite(g, rivalSprite, 286, 226, {
      width: 116,
      bounceAmp: state.rivalHurt > 0 ? 9 : 1.5,
      bouncePhase: tNow * 4,
      flipX: true,
      alpha: state.rivalPhase === 'ko' ? 0.45 : 1,
    });
    if (!drewRival) drawCat(286, 182, '#8b93a8', false, state.rivalHurt, false, state.rivalPhase);

    // 가드 쉴드
    if (state.guardTimer > 0) {
      g.strokeStyle = 'rgba(102, 227, 255, 0.8)';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(110, 176, 46, -0.9, 0.9);
      g.stroke();
    }

    // 라이벌 공격 예고 (! + 붉은 축소 링)
    if (state.rivalPhase === 'warn') {
      const ratio = Math.max(0, state.phaseTimer / state.warnTotal);
      g.strokeStyle = '#ff3b5c';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(286, 172, 26 + ratio * 42, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = '#ff3b5c';
      g.font = '900 30px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('!', 286, 114);
    } else if (state.rivalPhase === 'open') {
      g.fillStyle = '#66e3ff';
      g.font = '800 14px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText('💫 빈틈! 연타 찬스!', 286, 116);
    }

    // fx_kit 파티클·플로팅 텍스트·플래시 오버레이 (자체 sparks/popups 배열은 비어 있음)
    fx.renderFx(g, 390, 320);

    // 발톱 할퀴기 슬래시 이펙트
    for (const s of state.slashes) {
      const p = s.life / s.maxLife;
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.angle);
      g.globalAlpha = p;
      const len = s.heavy ? 110 : 72;
      for (let k = -1; k <= 1; k++) {
        g.strokeStyle = s.heavy ? '#ff77cc' : '#fff3a1';
        g.lineWidth = (s.heavy ? 5 : 3.2) * p;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-len / 2, k * (s.heavy ? 14 : 10));
        g.lineTo(len / 2, k * (s.heavy ? 14 : 10));
        g.stroke();
      }
      g.restore();
    }

    // 금색 스파크
    for (const sp of state.sparks) {
      g.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      g.fillStyle = sp.color;
      g.beginPath();
      g.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // 데미지·점수 팝업
    for (const pp of state.popups) {
      g.globalAlpha = Math.max(0, pp.life / pp.maxLife);
      g.fillStyle = pp.color;
      g.font = `800 ${Math.round(14 * pp.scale)}px system-ui, sans-serif`;
      g.textAlign = 'center';
      g.fillText(pp.text, pp.x, pp.y);
    }
    g.globalAlpha = 1;

    // 상단 HUD: 타이머, 점수, HP바
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(0, 0, 390, 56);

    // 플레이어 HP
    g.fillStyle = '#3a334d';
    g.fillRect(14, 12, 130, 10);
    g.fillStyle = '#52d681';
    g.fillRect(14, 12, 130 * (state.playerHp / 100), 10);
    g.fillStyle = '#fff';
    g.font = '700 11px system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText('내 고양이', 14, 38);

    // 라이벌 HP
    g.fillStyle = '#3a334d';
    g.fillRect(246, 12, 130, 10);
    g.fillStyle = '#ff526b';
    g.fillRect(246, 12, 130 * (state.rivalHp / state.rivalMaxHp), 10);
    g.fillStyle = '#fff';
    g.textAlign = 'right';
    g.fillText(diffCfg.rivalName, 376, 38);

    // 중앙 타이머 & 점수
    g.textAlign = 'center';
    g.fillStyle = state.timeLeft <= 4 ? '#ff5c77' : '#ffd84d';
    g.font = '900 18px system-ui, sans-serif';
    g.fillText(`${state.timeLeft.toFixed(1)}s`, 195, 22);
    g.fillStyle = '#e4e0f2';
    g.font = '700 12px system-ui, sans-serif';
    g.fillText(`${state.score}점${state.combo > 1 ? ` · ${state.combo}콤보` : ''}`, 195, 42);

    // 상단 배너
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
