/* minigames/hunt.js — 사냥 연습 (탭)
   제미나이 부사수 모듈(gemini_hunt_v1.html)의 검증된 규칙을 우리 구조로 옮겼다.
   - 11초 동안 표적 10마리(평가전 12마리), 한 표적은 한 번만 판정
   - 판정 반경 = 표적 지름의 1.35배, 화면 밖으로 나가지 않음
   - 명중 시 고양이가 표적으로 튀어오르는 연출 + 파티클 + 소리 + 진동 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 11,
    TOTAL: 10,
    EVAL_TOTAL: 12,
    SPAWN_INTERVAL: 1.08,
    MIN_DIST: 92,
    HIT_MULT: 1.22,
    MOUSE_R: 17,
    BT_R: 16,
    MOUSE_SPEED: [106, 154],
    BT_SPEED: [90, 130],
    MOUSE_LIFE: 2.9,
    BT_LIFE: 3.1,
    WAVE_AMP: 22,
    POUNCE: 0.22,
    GRADE: [
      { min: 9, title: '대성공' },
      { min: 7, title: '성공' },
      { min: 5, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;
    const isEval = setup.config.kind === 'eval';

    const TOTAL = isEval ? TUNING.EVAL_TOTAL : TUNING.TOTAL;
    const horizon = 470; // 고양이가 서 있는 바닥선

    let t = 0;
    let done = false;
    let targets = [];
    let spawned = 0;
    let nextSpawn = 0.25;
    let hits = 0;
    let combo = 0;
    let comboMax = 0;
    let score = 0;
    let cat = { x: W / 2, y: horizon - 40, tx: W / 2, ty: horizon - 40, pounce: 0, targetX: 0, targetY: 0, tilt: 0, missTimer: 0, face: 1 };
    let catW = 120;
    let catH = 150;

    function layout() {
      const img = setup.image;
      catW = 132;
      catH = img ? catW * (img.height / img.width) : 150;
      cat.x = W / 2;
      cat.y = horizon - catH * 0.52;
    }

    function spawn() {
      if (spawned >= TOTAL) return;
      const isMouse = Math.random() < 0.58;
      const r = isMouse ? TUNING.MOUSE_R : TUNING.BT_R;
      const minY = isMouse ? 430 : 190;
      const maxY = isMouse ? 500 : 370;
      let x = W / 2;
      let y = (minY + maxY) / 2;
      for (let attempt = 0; attempt < 24; attempt++) {
        const cx = U.rand(40, W - 40);
        const cy = U.rand(minY, maxY);
        let ok = true;
        for (const tg of targets) {
          if (Math.hypot(cx - tg.x, cy - tg.y) < TUNING.MIN_DIST) {
            ok = false;
            break;
          }
        }
        if (ok) {
          x = cx;
          y = cy;
          break;
        }
      }
      const dir = Math.random() < 0.5 ? -1 : 1;
      const speed = isMouse ? U.rand(...TUNING.MOUSE_SPEED) : U.rand(...TUNING.BT_SPEED);
      spawned += 1;
      targets.push({
        id: spawned,
        type: isMouse ? 'mouse' : 'butterfly',
        x,
        y,
        baseY: y,
        vx: dir * speed,
        r,
        age: 0,
        life: isMouse ? TUNING.MOUSE_LIFE : TUNING.BT_LIFE,
        phase: U.rand(0, Math.PI * 2),
        caught: false,
        sparkle: 0
      });
    }

    function updateTargets(dt) {
      for (let i = targets.length - 1; i >= 0; i--) {
        const g = targets[i];
        g.age += dt;
        g.sparkle += dt;
        if (g.caught || g.age > g.life) {
          targets.splice(i, 1);
          continue;
        }
        g.x += g.vx * dt;
        if (g.x < 34) {
          g.x = 34;
          g.vx = Math.abs(g.vx);
        } else if (g.x > W - 34) {
          g.x = W - 34;
          g.vx = -Math.abs(g.vx);
        }
        if (g.type === 'butterfly') {
          g.phase += 4.1 * dt;
          g.y = g.baseY + Math.sin(g.phase) * TUNING.WAVE_AMP;
        } else {
          g.phase += 26 * dt;
        }
      }
    }

    function pounceTo(x, y) {
      cat.pounce = TUNING.POUNCE;
      cat.homeX = cat.x;
      cat.homeY = cat.y;
      cat.targetX = x;
      cat.targetY = y;
      cat.face = x >= cat.x ? 1 : -1; // 덩어 잡는 쪽을 바라본다
    }

    function hitTest(px, py) {
      let best = null;
      let bestD = Infinity;
      for (const g of targets) {
        const R = g.r * 2 * TUNING.HIT_MULT;
        const d = Math.hypot(px - g.x, py - g.y);
        if (d <= R && d < bestD) {
          bestD = d;
          best = g;
        }
      }
      return best;
    }

    function onHit(g, p) {
      g.caught = true;
      hits += 1;
      combo += 1;
      comboMax = Math.max(comboMax, combo);
      score += 100 + (combo - 1) * 25;
      pounceTo(g.x, g.y);
      host.audio.play('meow');
      host.audio.pop(Math.min(4, Math.max(0, combo - 1)));
      U.vibrate(combo >= 5 ? [20, 26, 34] : 22);
      host.burst(g.x, g.y, {
        count: 14,
        colors: g.type === 'butterfly' ? ['#f0a92e', '#f6c3cc', '#fff3d6', '#e0703c'] : ['#9a938a', '#c9b9a3', '#fff3d6'],
        maxSpeed: 170
      });
      host.popText(g.x, g.y - 18, combo >= 3 ? `냥! ${combo}연속` : '냥!', '#c9532a', combo >= 5 ? 18 : 15);
      /* v12: 포식 순간 0.2초 슬로모션 + 깃털·꽃가루 확산 + '잡았다!' 말풍선·표정 */
      host.slowmo(0.35, 150);
      host.burst(g.x, g.y, {
        count: 8,
        colors: ['#fff3d6', '#f0c268', '#f6c3cc'],
        maxSpeed: 90,
        grav: -30,
        shape: 'star',
        minSize: 2,
        maxSize: 4.4
      });
      host.bubble(U.clamp(g.x, 62, W - 62), Math.max(150, g.y - 46), combo >= 3 ? `잡았다! ${combo}연속` : '잡았다!', {
        max: 0.85,
        size: combo >= 5 ? 14 : 12.5
      });
      host.emote(combo >= 5 ? 'proud' : 'joy', cat.x + 54, cat.y - catH * 0.36, { r: 15, max: 0.7 });
    }

    function onMiss(p) {
      combo = 0;
      score = Math.max(0, score - 20);
      cat.missTimer = 0.35;
      host.audio.play('fail');
      U.vibrate(14);
      host.popText(p.x, p.y - 8, '헛발질!', '#8b7a6c', 14);
      host.burst(p.x, p.y, { count: 6, colors: ['#c9b9a3', '#9a938a'], maxSpeed: 70 });
      /* v12: 놓친 순간의 표정·대사 */
      host.bubble(U.clamp(p.x, 62, W - 62), Math.max(150, p.y - 44), '아깝다...', { max: 0.7, size: 12 });
      host.emote('pain', cat.x + 50, cat.y - catH * 0.34, { r: 14, max: 0.65 });
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (hits >= g.min) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { hits, comboMax, score, total: TOTAL });
    }

    const game = {
      get targets() {
        return targets;
      },
      get stats() {
        return { t, hits, combo, comboMax, score, done };
      },
      start() {
        layout();
        host.tip('움직이는 쥐와 나비를 손끝으로 잡아 보세요', 2600);
      },
      update(dt) {
        t += dt;
        if (t >= TUNING.DURATION || (spawned >= TOTAL && targets.length === 0)) {
          finishNow();
          return;
        }
        if (spawned < TOTAL && t >= nextSpawn) {
          spawn();
          nextSpawn += TUNING.SPAWN_INTERVAL;
        }
        updateTargets(dt);

        // 고양이 연출
        if (cat.pounce > 0) {
          cat.pounce -= dt;
          const k = 1 - Math.max(0, cat.pounce) / TUNING.POUNCE;
          const arc = Math.sin(k * Math.PI) * 0.55;
          cat.x = U.lerp(cat.homeX, cat.targetX, k);
          cat.y = U.lerp(cat.homeY, cat.targetY, k) - arc * 34;
        } else {
          cat.x = U.lerp(cat.x, W / 2, Math.min(1, dt * 6));
          cat.y = U.lerp(cat.y, horizon - catH * 0.52, Math.min(1, dt * 6));
        }
        cat.tilt = cat.missTimer > 0 ? Math.sin(t * 40) * 0.05 : Math.sin(t * 1.8) * 0.012;
        if (cat.missTimer > 0) cat.missTimer -= dt;
      },
      down(p) {
        if (done) return;
        const g = hitTest(p.x, p.y);
        if (g) onHit(g, p);
        else onMiss(p);
      },
      draw(c) {
        // 배경
        if (setup.bg) {
          host.drawCoverImage(setup.bg);
          const grad = c.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0, 'rgba(255,250,240,0.32)');
          grad.addColorStop(0.45, 'rgba(255,250,240,0.04)');
          grad.addColorStop(1, 'rgba(60,40,30,0.18)');
          c.fillStyle = grad;
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fdf3e2', '#d9e4c8');
        }

        // 표적
        targets.forEach((g) => (g.type === 'mouse' ? drawMouse(c, g) : drawButterfly(c, g)));

        // 고양이 — 표적을 덩어는 쪽으로 순간적으로 몸을 돌린다
        const flip = CM.facing ? CM.facing.flipFor(setup, cat.face) : 1;
        c.save();
        c.translate(cat.x, cat.y);
        c.rotate(cat.tilt);
        c.scale(flip, 1);
        if (setup.image) {
          c.drawImage(setup.image, -catW / 2, -catH / 2, catW, catH);
        } else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, 0, catW * 0.4, catH * 0.35, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        drawHud(c);
      }
    };

    function drawMouse(c, g) {
      const dir = g.vx >= 0 ? 1 : -1;
      c.save();
      c.translate(g.x, g.y);
      c.scale(dir, 1);
      c.fillStyle = 'rgba(60,45,30,0.18)';
      c.beginPath();
      c.ellipse(0, 13, 16, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#c9a08e';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-13, 4);
      c.quadraticCurveTo(-26, -2 + Math.sin(g.phase * 0.6) * 5, -30, 5);
      c.stroke();
      c.fillStyle = '#a89a8a';
      c.beginPath();
      c.ellipse(0, 2, 16, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#c2a795';
      c.beginPath();
      c.arc(9, -7, 6.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e8a9a0';
      c.beginPath();
      c.arc(9, -7, 3.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#3d322c';
      c.beginPath();
      c.arc(12, -1, 2.1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e08b9b';
      c.beginPath();
      c.arc(17, 3, 2.4, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    function drawButterfly(c, g) {
      const flap = 0.5 + 0.5 * Math.abs(Math.sin(g.phase * 2.4));
      c.save();
      c.translate(g.x, g.y);
      c.fillStyle = 'rgba(60,50,30,0.10)';
      c.beginPath();
      c.ellipse(0, 46, 11 * flap, 3.5, 0, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.scale(flap, 1);
      c.fillStyle = '#efb03a';
      c.beginPath();
      c.ellipse(-9, -4, 11, 8, -0.35, 0, Math.PI * 2);
      c.ellipse(9, -4, 11, 8, 0.35, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e8842c';
      c.beginPath();
      c.ellipse(-7, 6, 8, 6, 0.3, 0, Math.PI * 2);
      c.ellipse(7, 6, 8, 6, -0.3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fff3d6';
      c.beginPath();
      c.arc(-10, -4, 2.8, 0, Math.PI * 2);
      c.arc(10, -4, 2.8, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.fillStyle = '#4a3a2c';
      c.beginPath();
      c.ellipse(0, 1, 2.4, 9.5, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#4a3a2c';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-1, -8);
      c.quadraticCurveTo(-5, -15, -7, -14);
      c.moveTo(1, -8);
      c.quadraticCurveTo(5, -15, 7, -14);
      c.stroke();
      c.restore();
    }

    function drawHud(c) {
      const top = 70;
      // 남은 시간
      const bw = W - 92;
      c.save();
      c.fillStyle = 'rgba(255,252,246,0.8)';
      U.roundRect(c, 26, top, bw, 9, 5);
      c.fill();
      const ratio = U.clamp(1 - t / TUNING.DURATION, 0, 1);
      c.fillStyle = ratio > 0.3 ? '#6d8a5c' : '#c9584b';
      U.roundRect(c, 26, top, Math.max(4, bw * ratio), 9, 5);
      c.fill();
      c.restore();

      // 명중 발자국 (숫자 대신 점)
      const baseY = top + 26;
      for (let i = 0; i < TOTAL; i++) {
        const x = 34 + i * (i < 10 ? 16 : 13);
        c.beginPath();
        c.arc(x, baseY, 4.4, 0, Math.PI * 2);
        c.fillStyle = i < hits ? '#e0703c' : 'rgba(61,50,44,0.16)';
        c.fill();
      }

      // 콤보
      if (combo >= 3) {
        c.save();
        c.fillStyle = 'rgba(224,112,60,0.92)';
        U.roundRect(c, W / 2 - 46, baseY + 12, 92, 26, 13);
        c.fill();
        c.fillStyle = '#fff8ef';
        c.font = '800 14px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText(`${combo}연속!`, W / 2, baseY + 30);
        c.restore();
      }
    }

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.hunt = create;
  CM.games.hunt.TUNING = TUNING;
})();
