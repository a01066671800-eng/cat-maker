/* minigames/butterfly.js — 나비·먼지 잡기 (아기 시절 · 탭)
   코앞을 팔랑팔다니는 나비와 먼지 솜방울을 톡 쳐서 잡는다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    GOAL: 8,
    COUNT: 4,
    RADIUS: 40,
    GRADE: [
      { min: 8, title: '대성공' },
      { min: 6, title: '성공' },
      { min: 4, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let caught = 0;
    let miss = 0;
    let combo = 0;
    let best = 0;
    let items = [];
    let catW = 150;
    let catH = 130;

    function layout() {
      const img = setup.image;
      catW = 170;
      catH = img ? catW * (img.height / img.width) : 140;
    }

    function spawn(i) {
      const fly = Math.random() < 0.55;
      items.push({
        i,
        fly,
        x: U.rand(40, W - 40),
        y: U.rand(200, 420),
        phase: U.rand(0, Math.PI * 2),
        speed: U.rand(0.7, 1.5) * (fly ? 1.2 : 0.7),
        r: fly ? 15 : 9,
        vx: U.rand(-40, 40),
        vy: U.rand(-30, 30),
        respawn: 0
      });
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (caught >= g.min) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { caught, miss, bestCombo: best });
    }

    function hitTest(p) {
      let bestItem = null;
      let bestD = Infinity;
      for (const it of items) {
        if (it.respawn > 0) continue;
        const d = Math.hypot(p.x - it.x, p.y - it.y);
        if (d < TUNING.RADIUS && d < bestD) {
          bestD = d;
          bestItem = it;
        }
      }
      return bestItem;
    }

    const game = {
      get stats() {
        return { t, caught, miss, aim: items.filter((i) => i.respawn <= 0).map((i) => [Math.round(i.x), Math.round(i.y), i.fly]), done };
      },
      start() {
        layout();
        for (let i = 0; i < TUNING.COUNT; i++) spawn(i);
        host.tip('팔랑거리는 나비와 먼지 솜방울을 톡 쳐서 잡아 보세요', 2800);
      },
      update(dt) {
        t += dt;
        if (done) return;
        if (t >= TUNING.DURATION) {
          finishNow();
          return;
        }
        items.forEach((it) => {
          if (it.respawn > 0) {
            it.respawn -= dt;
            if (it.respawn <= 0) {
              it.x = U.rand(40, W - 40);
              it.y = U.rand(200, 420);
            }
            return;
          }
          it.phase += dt * it.speed * 3;
          it.x += it.vx * dt + Math.cos(it.phase) * 26 * dt;
          it.y += it.vy * dt + Math.sin(it.phase * 1.7) * 22 * dt;
          if (it.x < 30 || it.x > W - 30) {
            it.vx *= -1;
            it.x = U.clamp(it.x, 30, W - 30);
          }
          if (it.y < 170 || it.y > 450) {
            it.vy *= -1;
            it.y = U.clamp(it.y, 170, 450);
          }
        });
      },
      down(p) {
        if (done) return;
        const it = hitTest(p);
        if (!it) {
          miss += 1;
          combo = 0;
          host.popText(p.x, p.y - 8, '텅!', '#8b7a6c', 13);
          host.audio.play('fail');
          return;
        }
        caught += 1;
        combo += 1;
        best = Math.max(best, combo);
        it.respawn = 0.9;
        host.audio.play('success');
        U.vibrate(12);
        host.popText(it.x, it.y - 26, it.fly ? '나비 잡았다!' : '솜방울 톡!', '#4d6940', 14);
        host.burst(it.x, it.y, {
          count: 10,
          colors: it.fly ? ['#f0c268', '#f6c3cc', '#e8842c'] : ['#fff6e2', '#e4d3bd'],
          maxSpeed: 120,
          grav: 120
        });
        if (caught >= TUNING.GOAL && !done) finishNow();
      },
      draw(c) {
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.9);
          c.fillStyle = 'rgba(255,246,226,0.34)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fdf6e2', '#e8e0c4');
        }

        /* 아기 고양이 */
        c.save();
        const lean = Math.sin(t * 1.8) * 0.02;
        c.translate(W / 2, 520);
        c.rotate(lean);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH, catW, catH);
        c.restore();

        /* 나비·먼지 */
        items.forEach((it) => {
          if (it.respawn > 0) return;
          if (it.fly) {
            const flap = 0.4 + 0.6 * Math.abs(Math.sin(it.phase * 2.6));
            c.save();
            c.translate(it.x, it.y);
            c.scale(flap, 1);
            c.fillStyle = 'rgba(240,194,104,0.95)';
            c.beginPath();
            c.ellipse(-8, -3, 9, 7, -0.4, 0, Math.PI * 2);
            c.ellipse(8, -3, 9, 7, 0.4, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#e8842c';
            c.beginPath();
            c.ellipse(-6, 5, 6, 5, 0.3, 0, Math.PI * 2);
            c.ellipse(6, 5, 6, 5, -0.3, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#5a4230';
            c.beginPath();
            c.ellipse(0, 1, 2, 7, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
          } else {
            c.save();
            const a = 0.55 + Math.sin(it.phase * 2) * 0.2;
            c.globalAlpha = a;
            c.fillStyle = '#fffaf0';
            c.shadowColor = 'rgba(255,240,200,0.9)';
            c.shadowBlur = 8;
            c.beginPath();
            c.arc(it.x, it.y, it.r, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
        });

        /* 진행 */
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.85)';
        U.roundRect(c, 24, 78, W - 48, 30, 15);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '800 12px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText(`잡은 것 ${caught} / ${TUNING.GOAL}`, W / 2, 98);
        for (let i = 0; i < TUNING.GOAL; i++) {
          const x = 44 + i * ((W - 88) / TUNING.GOAL);
          c.beginPath();
          c.arc(x, 122, 4.2, 0, Math.PI * 2);
          c.fillStyle = i < caught ? '#d9a441' : 'rgba(61,50,44,0.16)';
          c.fill();
        }
        c.restore();

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#d9a441', 138);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.butterfly = create;
  CM.games.butterfly.TUNING = TUNING;
})();
