/* minigames/tumble.js — 형제들과 뒹굴기 (아기 시절 · 탭)
   형제 냥이들이 화면을 굴러다닌다. 톡톡 치면 데굴데굴 굴러가고 기분이 좋아진다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    GOAL: 8,
    SIBLINGS: 3,
    RADIUS: 46,
    GRADE: [
      { min: 8, title: '대성공' },
      { min: 6, title: '성공' },
      { min: 4, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  const COLORS = [
    { body: '#e8b478', ear: '#c98d5c' },
    { body: '#b8b0a4', ear: '#8d857a' },
    { body: '#f3ead8', ear: '#d8c8ae' }
  ];

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let hits = 0;
    let misses = 0;
    let combo = 0;
    let best = 0;
    let sibs = [];
    let catW = 150;
    let catH = 130;
    let purr = 0;

    function layout() {
      const img = setup.image;
      catW = 160;
      catH = img ? catW * (img.height / img.width) : 140;
    }

    function spawn(i) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      sibs.push({
        i,
        x: U.rand(60, W - 60),
        y: U.rand(180, 420),
        vx: dir * U.rand(70, 130),
        vy: U.rand(-60, 60),
        r: U.rand(24, 32),
        rot: 0,
        spin: dir * U.rand(2, 4),
        hit: 0
      });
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
      host.finish(grade, { hits, misses, bestCombo: best });
    }

    function tapSibling(p) {
      let target = null;
      let bestD = Infinity;
      for (const s of sibs) {
        const d = Math.hypot(p.x - s.x, p.y - s.y);
        if (d < TUNING.RADIUS && d < bestD) {
          bestD = d;
          target = s;
        }
      }
      if (!target) {
        misses += 1;
        combo = 0;
        host.popText(p.x, p.y - 10, '허공!', '#8b7a6c', 13);
        host.audio.play('fail');
        return;
      }
      hits += 1;
      combo += 1;
      best = Math.max(best, combo);
      purr = 0.6;
      target.hit = 0.5;
      target.vx *= -1.4;
      target.vy = U.rand(-160, 160);
      target.spin = target.vx > 0 ? 9 : -9;
      host.audio.play('meow');
      U.vibrate(14);
      host.popText(target.x, target.y - 34, combo >= 3 ? `데굴! ${combo}연속` : '데굴!', '#4d6940', 15);
      host.burst(target.x, target.y, { count: 10, colors: ['#f6c3cc', '#f0c268', '#fff3d6'], maxSpeed: 130 });
      if (hits >= TUNING.GOAL && !done) finishNow();
    }

    function drawSibling(c, s) {
      const col = COLORS[s.i % COLORS.length];
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.rot);
      c.fillStyle = 'rgba(80,60,44,0.12)';
      c.beginPath();
      c.ellipse(0, s.r * 0.85, s.r * 0.9, s.r * 0.24, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = col.body;
      c.beginPath();
      c.ellipse(0, 0, s.r, s.r * 0.86, 0, 0, Math.PI * 2);
      c.fill();
      /* 귀 */
      c.beginPath();
      c.moveTo(-s.r * 0.62, -s.r * 0.5);
      c.lineTo(-s.r * 0.28, -s.r * 1.02);
      c.lineTo(-s.r * 0.06, -s.r * 0.56);
      c.closePath();
      c.moveTo(s.r * 0.62, -s.r * 0.5);
      c.lineTo(s.r * 0.28, -s.r * 1.02);
      c.lineTo(s.r * 0.06, -s.r * 0.56);
      c.closePath();
      c.fillStyle = col.ear;
      c.fill();
      /* 눈·코 */
      c.fillStyle = '#3d322c';
      c.beginPath();
      c.arc(-s.r * 0.28, -s.r * 0.1, 2.6, 0, Math.PI * 2);
      c.arc(s.r * 0.28, -s.r * 0.1, 2.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e08b9b';
      c.beginPath();
      c.arc(0, s.r * 0.18, 2.6, 0, Math.PI * 2);
      c.fill();
      /* 꼬리 */
      c.strokeStyle = col.ear;
      c.lineWidth = 3.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(s.r * 0.86, s.r * 0.1);
      c.quadraticCurveTo(s.r * 1.5, s.r * 0.3, s.r * 1.3, -s.r * 0.4);
      c.stroke();
      c.restore();
    }

    const game = {
      get stats() {
        return { t, hits, misses, aim: sibs.map((s) => [Math.round(s.x), Math.round(s.y)]), done };
      },
      start() {
        layout();
        for (let i = 0; i < TUNING.SIBLINGS; i++) spawn(i);
        host.tip('굴러다니는 형제 냥이를 톡톡 쳐 보세요', 2800);
      },
      update(dt) {
        t += dt;
        if (done) return;
        if (t >= TUNING.DURATION) {
          finishNow();
          return;
        }
        if (purr > 0) purr -= dt;
        sibs.forEach((s) => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.rot += s.spin * dt;
          if (s.x < 40 || s.x > W - 40) {
            s.vx *= -1;
            s.x = U.clamp(s.x, 40, W - 40);
          }
          if (s.y < 160 || s.y > 470) {
            s.vy *= -1;
            s.y = U.clamp(s.y, 160, 470);
          }
          s.vy += U.rand(-16, 16) * dt;
          s.spin *= 0.995;
          if (Math.abs(s.spin) < 0.6) s.spin = (s.vx > 0 ? 1 : -1) * U.rand(1.4, 3);
        });
      },
      down(p) {
        if (done) return;
        tapSibling(p);
      },
      draw(c) {
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.9);
          c.fillStyle = 'rgba(251,245,234,0.3)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fdf3e2', '#e9d6bd');
        }

        /* 아기 고양이 (구경) */
        c.save();
        c.translate(W / 2, 512);
        const bounce = purr > 0 ? Math.sin(t * 22) * 4 : Math.sin(t * 2.4) * 2;
        c.translate(0, bounce);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH, catW, catH);
        c.restore();

        sibs.forEach((s) => drawSibling(c, s));

        /* 진행 */
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.85)';
        U.roundRect(c, 24, 78, W - 48, 30, 15);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '800 12px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText(`톡톡 ${hits} / ${TUNING.GOAL}`, W / 2, 98);
        for (let i = 0; i < TUNING.GOAL; i++) {
          const x = 44 + i * ((W - 88) / TUNING.GOAL);
          c.beginPath();
          c.arc(x, 122, 4.2, 0, Math.PI * 2);
          c.fillStyle = i < hits ? '#e0703c' : 'rgba(61,50,44,0.16)';
          c.fill();
        }
        c.restore();

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#dd8f9d', 138);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.tumble = create;
  CM.games.tumble.TUNING = TUNING;
})();
