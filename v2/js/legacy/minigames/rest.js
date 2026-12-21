/* minigames/rest.js — v4.0.6 낮잠 재우기 (리메이크: 방해 요소 + 타이밍/콤보 + 난이도 연동)
   흐름:
   1) 고양이를 꾹 누르고 있으면 잠결 링이 차오른다(1.5초). 링이 '골드 타이밍 존(72~100%)'에 들어왔을 때
      손을 떼면 골골송 성공 → 깊은 잠 게이지 상승 + 콤보 증가.
   2) 너무 일찍 떼면 '아직…', 너무 오래 누르고 있으면 '뒤척…' → 콤보 리셋·게이지 하락.
   3) 모기(🦟)·소음(🔊)·방해꾼(새) 이 나타나면 손을 떼고 톡 쳐서 쫓아낸다. 방해물이 있는 동안에는
      링이 멈춰 있어 다시 눌러도 진행되지 않고, 제한 시간(난이도 스케일에 따라 짧아짐) 안에 쫓아내지
      못하면 고양이가 깨서 게이지가 크게 떨어진다.
   4) 16초 뒤 '깊은 잠 게이지'로 대성공/성공/아쉬움/실패 등급이 갈린다.
   · 수채화 고양이 스프라이트(assets/sprites/{breed}_{pose}.webp: sleepy·happy·angry)만 사용 — 도형 고양이 0건.
   · 난이도 연동: setup.config.speedMultiplier(방해물 제한 시간 단축) · trapMultiplier(방해물 출몰 주기 단축) · difficulty. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 16,
    CYCLE_TIME: 1.5, // 링이 한 바퀴 차는 시간(초)
    SWEET_START: 0.72, // 골드 타이밍 존 시작(비율)
    OVERFILL: 1.24, // 이 이상 계속 누르면 뒤척임
    START_SLEEP: 10, // 시작 깊은 잠 게이지
    DISTURB_INTERVAL_BASE: 3.3, // 방해물 출몰 기본 주기(초) ÷ trapMultiplier
    DISTURB_TIME_BASE: 2.7, // 방해물 제한 시간(초) ÷ speedMultiplier
    FIRST_DISTURB_AT: 1.25, // 첫 방해물 등장 시각(초)
    LAST_DISTURB_BEFORE_END: 2.2, // 종료 직전 이 시간 안에는 새 방해물을 띄우지 않음
    GRADE_THRESHOLDS: [70, 45, 20], // 깊은 잠 게이지 → 대성공/성공/아쉬움 (미만은 실패)
    DISTURB_TAP_RADIUS: 42
  };

  const DISTURB_TYPES = [
    { type: 'mosquito', label: '모기', icon: '🦟' },
    { type: 'noise', label: '소음', icon: '🔊' },
    { type: 'knock', label: '방해꾼', icon: '🐦' }
  ];

  const DISTURB_SPOTS = [
    { x: 52, y: 318 },
    { x: 308, y: 318 },
    { x: 180, y: 258 },
    { x: 52, y: 486 },
    { x: 308, y: 486 }
  ];

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;
    const cfg = (setup && setup.config) || {};
    const speedMult = Math.max(0.5, Number(cfg.speedMultiplier) || 1);
    const trapMult = Math.max(0.4, Number(cfg.trapMultiplier) || 1);
    const difficulty = Math.max(1, Math.min(4, Number(cfg.difficulty) || 1));

    let t = 0;
    let done = false;
    let sleep = TUNING.START_SLEEP;
    let combo = 0;
    let maxCombo = 0;
    let cycles = 0;
    let shooed = 0;
    let missed = 0;
    let holding = false;
    let holdProgress = 0; // 0..OVERFILL
    let overholdLock = 0; // 뒤척임 직후 잠깐 링이 차지 않는다
    let twitchTimer = 0;
    let happyTimer = 0;
    let disturb = null;
    let disturbCooldown = TUNING.FIRST_DISTURB_AT;
    let zzz = [];
    let sparkles = [];
    let ripples = [];
    let holdWarm = 0.3;
    let lastPose = 'sleepy';
    let fxSeen = {};

    // 수채화 스프라이트 3포즈 프리로드 (sleepy=기본 / happy=골골송 / angry=방해·뒤척임)
    const sprites = { sleepy: (setup && setup.image) || null, happy: null, angry: null };
    const baseSrc = setup && setup.image && setup.image.src ? setup.image.src : '';
    if (baseSrc) {
      ['happy', 'angry'].forEach((pose) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = baseSrc.replace(/_[a-z]+\.webp(\?.*)?$/i, `_${pose}.webp$1`);
        sprites[pose] = img;
      });
    }
    function spriteReady(img) {
      return !!(img && img.complete && img.naturalWidth > 0);
    }

    let catW = 172;
    let catH = 128;
    const CAT_CX = W / 2;
    const CAT_CY = 438;
    function layout() {
      const img = sprites.sleepy;
      catW = 172;
      catH = img && img.naturalWidth > 0 ? catW * (img.naturalHeight / img.naturalWidth) : 126;
      catH = Math.max(96, Math.min(190, catH));
    }

    function inCat(p) {
      return (
        ((p.x - CAT_CX) ** 2) / ((catW * 0.56) ** 2) + ((p.y - CAT_CY) ** 2) / ((catH * 0.62) ** 2) <= 1
      );
    }

    function pushZzz(n) {
      for (let i = 0; i < n; i += 1) {
        zzz.push({ x: CAT_CX + U.rand(10, 56), y: CAT_CY - 46 + U.rand(-14, 12), life: 0, max: U.rand(1.1, 1.7) });
      }
    }
    function pushSparkle(x, y, n, color) {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = U.rand(30, 120);
        sparkles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, life: 0, max: U.rand(0.4, 0.8), size: U.rand(2, 4.4), color: color || '#ffe38a' });
      }
    }
    function pushRipple(x, y, color) {
      ripples.push({ x, y, life: 0, max: 0.42, color: color || '#b9a7c9' });
    }

    function spawnDisturbance() {
      const spotPool = DISTURB_SPOTS.filter((s) => !fxSeen[s.x + ':' + s.y] || true);
      const spot = spotPool[Math.floor(Math.random() * spotPool.length)];
      const meta = DISTURB_TYPES[Math.floor(Math.random() * DISTURB_TYPES.length)];
      // 고양이 쪽에서 살짝 다가오는 느낌의 시작 위치 보정
      const side = spot.x < CAT_CX ? -1 : spot.x > CAT_CX ? 1 : 0;
      const timeLimit = Math.max(1.0, TUNING.DISTURB_TIME_BASE / speedMult);
      disturb = {
        type: meta.type,
        label: meta.label,
        icon: meta.icon,
        x: spot.x + U.rand(-8, 8),
        y: spot.y + U.rand(-8, 8),
        side,
        timeLeft: timeLimit,
        maxTime: timeLimit,
        spawnAt: t,
        wobble: Math.random() * 6.28
      };
      host.audio && host.audio.play && host.audio.play('pop', 1);
      host.popText(W / 2, 316, `${meta.label}! 톡 쳐서 쫓아내!`, '#c0442c', 14);
      host.burst(disturb.x, disturb.y, { count: 6, colors: ['#f3d9a4', '#e7b76a'], maxSpeed: 50, grav: 60 });
      U.vibrate(14);
    }

    function shooDisturbance() {
      if (!disturb) return;
      const d = disturb;
      shooed += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      const gain = 4 + Math.min(combo, 4);
      sleep = Math.min(100, sleep + gain);
      happyTimer = Math.max(happyTimer, 0.5);
      disturb = null;
      // 다음 방해물까지의 쿨다운 — 난이도(trapMultiplier)와 진행도에 따라 짧아진다
      const ratio = Math.min(1, t / TUNING.DURATION);
      disturbCooldown = Math.max(1.2, (TUNING.DISTURB_INTERVAL_BASE / trapMult) * (1 - ratio * 0.22));
      host.audio && host.audio.play && host.audio.play('sparkle');
      host.popText(d.x, d.y - 34, `${d.label} 쫓아냈다! +${gain}`, '#2f7a4b', 15);
      host.burst(d.x, d.y, { count: 12, colors: ['#cfe8c0', '#ffe38a', '#b9d7f0'], maxSpeed: 140 });
      pushRipple(d.x, d.y, '#9fd08a');
      pushSparkle(d.x, d.y, 8, '#ffe38a');
      U.vibrate(22);
    }

    function missDisturbance() {
      if (!disturb) return;
      const d = disturb;
      missed += 1;
      combo = 0;
      sleep = Math.max(0, sleep - 12);
      disturb = null;
      twitchTimer = 0.95;
      overholdLock = 0.45;
      holdProgress = 0;
      const ratio = Math.min(1, t / TUNING.DURATION);
      disturbCooldown = Math.max(1.2, (TUNING.DISTURB_INTERVAL_BASE / trapMult) * (1 - ratio * 0.22));
      host.audio && host.audio.play && host.audio.play('hiss');
      host.popText(W / 2, 360, `${d.label}에 깼다… 깊은 잠 -12`, '#b03a2a', 15);
      host.burst(CAT_CX, CAT_CY - 20, { count: 12, colors: ['#b7b0a4', '#d8d2c6', '#e0c9a8'], grav: 140, maxSpeed: 90 });
      pushRipple(CAT_CX, CAT_CY, '#c98a7a');
      U.vibrate(34);
    }

    function completeCycle() {
      cycles += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      const gain = 6 + Math.min(combo, 6);
      sleep = Math.min(100, sleep + gain);
      holdProgress = 0;
      happyTimer = 0.55;
      host.audio && host.audio.play && host.audio.play('sleep');
      U.vibrate(24);
      host.popText(W / 2, 372, combo > 1 ? `골골송 ♥ x${combo}  (+${gain})` : `골골송 ♥  (+${gain})`, '#6e5aa8', 16);
      host.burst(CAT_CX, CAT_CY - 10, { count: 10, colors: ['#b9a7c9', '#e8ddf2', '#f6c3cc', '#ffe38a'], grav: 12, maxSpeed: 90 });
      pushZzz(4);
      pushSparkle(CAT_CX, CAT_CY - 30, 8, '#ffe38a');
      pushRipple(CAT_CX, CAT_CY, '#b9a7c9');
    }

    function earlyRelease() {
      combo = 0;
      sleep = Math.max(0, sleep - 1);
      holdProgress = 0;
      host.popText(W / 2, 388, '아직 잠이 덜 왔어…', '#8b7a6c', 13);
    }

    function overholdTwitch() {
      combo = 0;
      sleep = Math.max(0, sleep - 6);
      holdProgress = 0;
      twitchTimer = 0.85;
      overholdLock = 0.5;
      host.audio && host.audio.play && host.audio.play('hiss');
      host.popText(W / 2, 376, '뒤척… 너무 오래 눌렀어!', '#8b5a4c', 14);
      host.burst(CAT_CX, CAT_CY - 16, { count: 8, colors: ['#c9b6a0', '#a58e78'], grav: 130, maxSpeed: 80 });
      U.vibrate(28);
    }

    function currentPose() {
      if (twitchTimer > 0 || disturb) return 'angry';
      if (happyTimer > 0) return 'happy';
      return 'sleepy';
    }

    function finishNow() {
      if (done) return;
      done = true;
      const score = Math.round(sleep);
      const grade = CM.host.gradeFrom(score, TUNING.GRADE_THRESHOLDS);
      host.audio && host.audio.purr && host.audio.purr(false);
      host.finish(grade, { cycles, shooed, missed, maxCombo, sleep: score, score, seconds: Math.round(t) });
    }

    /* ---------------- 그리기 도우미 ---------------- */
    function drawMoonAndStars(c) {
      // 초승달
      c.save();
      c.globalAlpha = 0.9;
      c.fillStyle = 'rgba(255, 246, 214, 0.92)';
      c.beginPath();
      c.arc(W - 60, 128, 26, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.arc(W - 73, 119, 24, 0, Math.PI * 2);
      c.fill();
      c.restore();
      // 별
      for (let i = 0; i < 14; i += 1) {
        const sx = ((i * 53 + 29) % (W - 24)) + 12;
        const sy = 112 + ((i * 31 + 17) % 150);
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.4));
        c.save();
        c.globalAlpha = tw * 0.85;
        c.fillStyle = '#fff3bf';
        c.beginPath();
        c.arc(sx, sy, 1.3 + (i % 3) * 0.6, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    function drawRug(c) {
      c.save();
      // 포근한 담요 자리
      const grad = c.createRadialGradient(CAT_CX, CAT_CY + 46, 10, CAT_CX, CAT_CY + 46, 150);
      grad.addColorStop(0, 'rgba(255, 235, 200, 0.38)');
      grad.addColorStop(1, 'rgba(255, 220, 170, 0)');
      c.fillStyle = grad;
      c.beginPath();
      c.ellipse(CAT_CX, CAT_CY + 46, 150, 52, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(196, 152, 130, 0.42)';
      c.beginPath();
      c.ellipse(CAT_CX, CAT_CY + 48, 128, 36, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255, 224, 178, 0.75)';
      c.lineWidth = 3;
      c.setLineDash([9, 7]);
      c.beginPath();
      c.ellipse(CAT_CX, CAT_CY + 48, 120, 31, 0, 0, Math.PI * 2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }

    function drawCatSprite(c) {
      const pose = currentPose();
      lastPose = pose;
      const img = sprites[pose] && spriteReady(sprites[pose]) ? sprites[pose] : spriteReady(sprites.sleepy) ? sprites.sleepy : null;
      // 도형 고양이 폴백 금지 — 스프라이트 로드 전에는 부드러운 달빛 오라만 그린다
      if (!img) {
        const glow = c.createRadialGradient(CAT_CX, CAT_CY, 8, CAT_CX, CAT_CY, catW * 0.62);
        glow.addColorStop(0, 'rgba(255, 244, 214, 0.34)');
        glow.addColorStop(1, 'rgba(255, 244, 214, 0)');
        c.fillStyle = glow;
        c.beginPath();
        c.arc(CAT_CX, CAT_CY, catW * 0.62, 0, Math.PI * 2);
        c.fill();
        return;
      }
      c.save();
      c.translate(CAT_CX, CAT_CY);
      const breathe = 1 + Math.sin(t * 1.7) * 0.012;
      c.scale(1, breathe);
      if (twitchTimer > 0) c.rotate(Math.sin(t * 34) * 0.028);
      else if (holding && !disturb) c.rotate(Math.sin(t * 6.2) * 0.012);
      else c.rotate(Math.sin(t * 1.1) * 0.008);
      const sway = Math.sin(t * 1.4) * 3;
      c.drawImage(img, -catW / 2 + sway * 0.4, -catH / 2, catW, catH);
      c.restore();
      // 골골송 하트 파문
      if (happyTimer > 0) {
        c.save();
        c.globalAlpha = Math.min(1, happyTimer / 0.55) * 0.85;
        c.fillStyle = '#ef8fb0';
        for (let i = 0; i < 3; i += 1) {
          const k = 1 - happyTimer / 0.55;
          const hx = CAT_CX + Math.sin(i * 2.1 + t * 3) * (30 + k * 20);
          const hy = CAT_CY - catH * 0.48 - k * 30 - i * 12;
          const s = 5 + i;
          c.beginPath();
          c.moveTo(hx, hy + s * 0.9);
          c.bezierCurveTo(hx - s * 1.25, hy - s * 0.1, hx - s * 0.65, hy - s * 1.15, hx, hy - s * 0.38);
          c.bezierCurveTo(hx + s * 0.65, hy - s * 1.15, hx + s * 1.25, hy - s * 0.1, hx, hy + s * 0.9);
          c.fill();
        }
        c.restore();
      }
    }

    function drawHoldRing(c) {
      const R = 88;
      c.save();
      c.translate(CAT_CX, CAT_CY);
      // 트랙
      c.strokeStyle = 'rgba(255, 252, 246, 0.45)';
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 0, R, 0, Math.PI * 2);
      c.stroke();
      // 골드 타이밍 존
      const a0 = -Math.PI / 2 + Math.PI * 2 * TUNING.SWEET_START;
      const a1 = -Math.PI / 2 + Math.PI * 2 * 1.0;
      c.strokeStyle = 'rgba(240, 190, 90, 0.92)';
      c.lineWidth = 9;
      c.beginPath();
      c.arc(0, 0, R, a0, a1);
      c.stroke();
      // 진행 아크
      const p = Math.min(1, holdProgress);
      if (p > 0.001) {
        const inSweet = holdProgress >= TUNING.SWEET_START && disturb == null;
        c.strokeStyle = inSweet ? '#ffcf5c' : '#b9a7c9';
        c.lineWidth = inSweet ? 11 : 9;
        c.beginPath();
        c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
        c.stroke();
        if (inSweet) {
          c.shadowColor = 'rgba(255, 207, 92, 0.9)';
          c.shadowBlur = 16;
          c.beginPath();
          c.arc(0, 0, R, -Math.PI / 2 + Math.PI * 2 * TUNING.SWEET_START, -Math.PI / 2 + Math.PI * 2 * p);
          c.stroke();
        }
      }
      c.restore();

      // 타이밍 안내 문구
      c.save();
      c.textAlign = 'center';
      c.font = '800 13px "Pretendard", "Apple SD Gothic Neo", sans-serif';
      if (disturb) {
        c.fillStyle = '#ffe0d2';
        c.fillText('방해물을 톡 쳐서 쫓아내!', W / 2, CAT_CY - 124);
      } else if (holding && holdProgress >= TUNING.SWEET_START) {
        const a = 0.75 + Math.sin(t * 14) * 0.25;
        c.globalAlpha = a;
        c.fillStyle = '#ffe38a';
        c.fillText('지금! 손을 떼면 골골송 ♥', W / 2, CAT_CY - 124);
      } else if (holding) {
        c.fillStyle = '#f4ecff';
        c.fillText('골드 존까지 꾹 눌러…', W / 2, CAT_CY - 124);
      } else {
        c.fillStyle = 'rgba(255, 252, 246, 0.88)';
        c.fillText('고양이를 꾹 눌러 잠재우자', W / 2, CAT_CY - 124);
      }
      c.restore();
    }

    function drawDisturbance(c) {
      if (!disturb) return;
      const d = disturb;
      const ratio = Math.max(0, Math.min(1, d.timeLeft / d.maxTime));
      const wob = Math.sin(t * 16 + d.wobble);
      const x = d.x + wob * 3;
      const y = d.y + Math.cos(t * 13 + d.wobble) * 2;
      c.save();
      // 종이 원 바탕
      c.fillStyle = 'rgba(255, 250, 240, 0.92)';
      c.beginPath();
      c.arc(x, y, 27, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(200, 150, 110, 0.55)';
      c.lineWidth = 1.5;
      c.stroke();
      // 남은 시간 링
      c.lineWidth = 4.5;
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      c.beginPath();
      c.arc(x, y, 32, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = ratio > 0.45 ? '#e0753c' : '#cf3b2a';
      c.beginPath();
      c.arc(x, y, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      c.stroke();

      c.save();
      c.translate(x, y);
      const pulse = 1 + Math.sin(t * 11) * 0.05;
      c.scale(pulse, pulse);
      if (d.type === 'mosquito') {
        // 모기 — 몸통 · 날개 · 침
        c.fillStyle = '#4a4038';
        c.beginPath();
        c.ellipse(0, 2, 8, 4.2, -0.3, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(190, 214, 232, 0.85)';
        c.beginPath();
        c.ellipse(-4, -4, 8, 3.4, -0.6 + wob * 0.12, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(4, -4, 8, 3.4, 0.6 - wob * 0.12, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#3a312a';
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(7, 1);
        c.lineTo(14, -2);
        c.stroke();
        c.beginPath();
        c.moveTo(-2, 5);
        c.lineTo(-6, 10);
        c.moveTo(1, 5);
        c.lineTo(4, 10);
        c.stroke();
      } else if (d.type === 'noise') {
        // 소음 — 스피커 + 음파
        c.fillStyle = '#5b6b7a';
        c.beginPath();
        c.moveTo(-9, -3);
        c.lineTo(-4, -3);
        c.lineTo(3, -9);
        c.lineTo(3, 9);
        c.lineTo(-4, 3);
        c.lineTo(-9, 3);
        c.closePath();
        c.fill();
        c.strokeStyle = '#5b6b7a';
        c.lineWidth = 2;
        c.lineCap = 'round';
        for (let i = 0; i < 3; i += 1) {
          const rr = 6 + i * 4.5 + Math.sin(t * 9 + i) * 1.2;
          c.globalAlpha = 0.85 - i * 0.2;
          c.beginPath();
          c.arc(2, 0, rr, -0.7, 0.7);
          c.stroke();
        }
        c.globalAlpha = 1;
      } else {
        // 방해꾼 — 지나가는 새
        c.fillStyle = '#7a8fb0';
        c.beginPath();
        c.ellipse(0, 1, 9, 6.4, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(7, -4, 4.6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#e6a03c';
        c.beginPath();
        c.moveTo(11, -4);
        c.lineTo(16, -2.6);
        c.lineTo(11, -1.4);
        c.closePath();
        c.fill();
        c.fillStyle = '#4f6285';
        c.beginPath();
        c.ellipse(-3, -2, 7.5, 3.4, 0.5 + wob * 0.22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#2a2a33';
        c.beginPath();
        c.arc(8.2, -5.2, 1, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      // 라벨
      c.font = '800 11px "Pretendard", "Apple SD Gothic Neo", sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(60, 36, 20, 0.7)';
      c.strokeText(d.label, x, y + 49);
      c.fillStyle = '#fff6e6';
      c.fillText(d.label, x, y + 49);
      // 꼬리 안내 (아래 방향 화살표)
      c.fillStyle = 'rgba(255, 246, 230, 0.9)';
      c.beginPath();
      c.moveTo(x - 5, y + 20);
      c.lineTo(x + 5, y + 20);
      c.lineTo(x, y + 26);
      c.closePath();
      c.fill();
      c.restore();
    }

    function drawHud(c) {
      // 남은 시간 바
      host.drawTimer(1 - t / TUNING.DURATION, '#8b74a6', 94);
      // 깊은 잠 게이지
      const bx = 64;
      const bw = W - 128;
      const by = 112;
      c.save();
      c.fillStyle = 'rgba(255, 252, 246, 0.62)';
      U.roundRect(c, bx, by, bw, 11, 6);
      c.fill();
      const grad = c.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, '#a998dc');
      grad.addColorStop(1, '#6f95d8');
      c.fillStyle = grad;
      U.roundRect(c, bx, by, Math.max(6, (bw * Math.min(100, sleep)) / 100), 11, 6);
      c.fill();
      // 등급 경계 눈금 (성공 45 · 대성공 70)
      c.fillStyle = 'rgba(255, 255, 255, 0.85)';
      [TUNING.GRADE_THRESHOLDS[1], TUNING.GRADE_THRESHOLDS[0]].forEach((m) => {
        const mx = bx + (bw * m) / 100;
        c.fillRect(mx - 1, by - 2, 2, 15);
      });
      c.textAlign = 'center';
      c.font = '800 12px "Pretendard", "Apple SD Gothic Neo", sans-serif';
      c.fillStyle = '#fff8ea';
      c.strokeStyle = 'rgba(60, 40, 26, 0.55)';
      c.lineWidth = 3;
      const gaugeText = `깊은 잠 ${Math.round(sleep)}%  ·  🎯 ${TUNING.GRADE_THRESHOLDS[0]}% 대성공`;
      c.strokeText(gaugeText, W / 2, by - 8);
      c.fillText(gaugeText, W / 2, by - 8);
      // 콤보
      if (combo > 1) {
        c.font = '900 15px "Pretendard", "Apple SD Gothic Neo", sans-serif';
        c.fillStyle = '#ffe38a';
        c.strokeStyle = 'rgba(90, 50, 16, 0.65)';
        c.lineWidth = 3.5;
        const ct = `🔥 콤보 x${combo}`;
        c.strokeText(ct, W / 2, by + 32);
        c.fillText(ct, W / 2, by + 32);
      }
      // 하단 진행 요약
      c.font = '800 11px "Pretendard", "Apple SD Gothic Neo", sans-serif';
      c.fillStyle = 'rgba(255, 248, 234, 0.9)';
      c.strokeStyle = 'rgba(50, 36, 24, 0.6)';
      c.lineWidth = 3;
      const sum = `골골송 ${cycles} · 방해물 쫓기 ${shooed} · 놓침 ${missed}`;
      c.strokeText(sum, W / 2, H - 18);
      c.fillText(sum, W / 2, H - 18);
      c.restore();
    }

    const game = {
      start() {
        layout();
        host.tip('고양이를 꾹 눌러 달래고, 골드 존에서 손을 떼면 골골송! 모기·소음은 톡 쳐서 쫓아내요.', 4600);
        host.audio && host.audio.purr && host.audio.purr(false);
      },
      getState() {
        return {
          t,
          duration: TUNING.DURATION,
          sleep,
          combo,
          maxCombo,
          cycles,
          shooed,
          missed,
          holding,
          holdProgress,
          overholdLock,
          disturbance: disturb ? { type: disturb.type, label: disturb.label, x: Math.round(disturb.x), y: Math.round(disturb.y), timeLeft: Number(disturb.timeLeft.toFixed(2)), maxTime: disturb.maxTime } : null,
          pose: lastPose,
          spriteLoaded: { sleepy: spriteReady(sprites.sleepy), happy: spriteReady(sprites.happy), angry: spriteReady(sprites.angry) },
          difficulty: { speedMultiplier: speedMult, trapMultiplier: trapMult, difficulty },
          finished: done
        };
      },
      update(dt) {
        if (done) return;
        t += dt;
        holdWarm = U.clamp(holdWarm + (holding ? dt * 0.14 : -dt * 0.05), 0.15, 1);

        if (twitchTimer > 0) twitchTimer = Math.max(0, twitchTimer - dt);
        if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);
        if (overholdLock > 0) overholdLock = Math.max(0, overholdLock - dt);

        // 방해물 등장 & 타이머
        if (disturb) {
          disturb.timeLeft -= dt;
          if (disturb.timeLeft <= 0) missDisturbance();
        } else if (t >= TUNING.FIRST_DISTURB_AT && t < TUNING.DURATION - TUNING.LAST_DISTURB_BEFORE_END) {
          disturbCooldown -= dt;
          if (disturbCooldown <= 0) spawnDisturbance();
        }

        // 홀드 링 진행 — 방해물이 있거나 뒤척임 직후에는 멈춘다(진행도 유지)
        if (holding && !disturb && overholdLock <= 0) {
          holdProgress += dt / TUNING.CYCLE_TIME;
          if (holdProgress >= TUNING.OVERFILL) overholdTwitch();
        }

        // 이펙트 갱신
        for (let i = zzz.length - 1; i >= 0; i -= 1) {
          zzz[i].life += dt;
          if (zzz[i].life >= zzz[i].max) zzz.splice(i, 1);
        }
        for (let i = sparkles.length - 1; i >= 0; i -= 1) {
          const s = sparkles[i];
          s.life += dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 90 * dt;
          if (s.life >= s.max) sparkles.splice(i, 1);
        }
        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          ripples[i].life += dt;
          if (ripples[i].life >= ripples[i].max) ripples.splice(i, 1);
        }

        const purrOn = holding && !disturb && overholdLock <= 0 && combo >= 0;
        if (host.audio && host.audio.purr) {
          if (purrOn) host.audio.purr(true);
          else host.audio.purr(false);
        }

        if (t >= TUNING.DURATION) finishNow();
      },
      down(p) {
        if (done) return;
        // 1) 방해물을 톡 쳐서 쫓아내기 (고양이보다 우선 판정 — 살짝 빗나가도 넉넉히)
        if (disturb) {
          const dx = p.x - disturb.x;
          const dy = p.y - disturb.y;
          if (Math.hypot(dx, dy) <= TUNING.DISTURB_TAP_RADIUS) {
            shooDisturbance();
            return;
          }
        }
        // 2) 고양이 꾹 누르기
        if (inCat(p)) {
          holding = true;
          host.burst(p.x, p.y, { count: 3, colors: ['#e8ddf2', '#b9a7c9'], maxSpeed: 36, grav: 10 });
          pushRipple(p.x, p.y, '#d8cdea');
        }
      },
      up() {
        if (done) return;
        if (!holding) return;
        holding = false;
        host.audio && host.audio.purr && host.audio.purr(false);
        if (disturb) return; // 방해물에 놀라 잠시 손을 뗀 것 — 진행도는 그대로 유지
        if (holdProgress <= 0.05) {
          holdProgress = 0;
          return;
        }
        if (holdProgress >= TUNING.SWEET_START && holdProgress <= TUNING.OVERFILL) completeCycle();
        else earlyRelease();
      },
      draw(c) {
        if (setup.bg) host.drawCoverImage(setup.bg, 0.6);
        else host.wash('#33305a', '#5b558a');
        // 밤/그늘 톤
        const dusk = c.createLinearGradient(0, 0, 0, H);
        dusk.addColorStop(0, 'rgba(30, 28, 68, 0.62)');
        dusk.addColorStop(0.55, 'rgba(46, 40, 86, 0.34)');
        dusk.addColorStop(1, 'rgba(60, 42, 40, 0.46)');
        c.fillStyle = dusk;
        c.fillRect(0, 0, W, H);
        // 고양이 주변 온기
        const warm = c.createRadialGradient(CAT_CX, CAT_CY, 30, CAT_CX, CAT_CY, 260);
        warm.addColorStop(0, `rgba(255, 236, 200, ${0.16 + holdWarm * 0.2})`);
        warm.addColorStop(1, 'rgba(255, 220, 180, 0)');
        c.fillStyle = warm;
        c.fillRect(0, 0, W, H);

        drawMoonAndStars(c);
        drawRug(c);

        // 방해물이 있으면 화면 가장자리 긴장 붉은 기운
        if (disturb) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 9);
          const edge = c.createRadialGradient(CAT_CX, CAT_CY, 150, CAT_CX, CAT_CY, 360);
          edge.addColorStop(0, 'rgba(200, 70, 40, 0)');
          edge.addColorStop(1, `rgba(200, 70, 40, ${0.12 + pulse * 0.12})`);
          c.fillStyle = edge;
          c.fillRect(0, 0, W, H);
        }

        drawCatSprite(c);
        drawHoldRing(c);

        // zzz
        zzz.forEach((z) => {
          const k = z.life / z.max;
          c.save();
          c.globalAlpha = Math.max(0, 1 - k);
          c.fillStyle = '#c9c3f0';
          c.strokeStyle = 'rgba(40, 32, 70, 0.5)';
          c.lineWidth = 2.5;
          c.font = `900 ${13 + k * 13}px "Pretendard", sans-serif`;
          c.textAlign = 'center';
          const tx = z.x + Math.sin(k * 6) * 14;
          const ty = z.y - k * 64;
          c.strokeText('z', tx, ty);
          c.fillText('z', tx, ty);
          c.restore();
        });

        // 반짝 파티클
        sparkles.forEach((s) => {
          const a = 1 - s.life / s.max;
          c.save();
          c.globalAlpha = Math.max(0, a);
          c.fillStyle = s.color;
          c.beginPath();
          c.arc(s.x, s.y, s.size * (0.6 + a * 0.5), 0, Math.PI * 2);
          c.fill();
          c.restore();
        });

        // 파문
        ripples.forEach((r) => {
          const k = r.life / r.max;
          c.save();
          c.globalAlpha = Math.max(0, 1 - k);
          c.strokeStyle = r.color;
          c.lineWidth = 3 * (1 - k * 0.6);
          c.beginPath();
          c.arc(r.x, r.y, 12 + k * 52, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        });

        drawDisturbance(c);
        drawHud(c);
      }
    };

    host.setGame(game);
    window.__CM_REST_GET_STATE__ = () => game.getState();
    return game;
  }

  CM.games = CM.games || {};
  CM.games.rest = create;
  CM.games.rest.TUNING = TUNING;
  CM.games.rest.DISTURB_TYPES = DISTURB_TYPES;
})();
