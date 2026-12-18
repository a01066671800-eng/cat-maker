/* minigames/firststep.js — 첫 걸음마 균형 잡기 (아기 시절 · 탭)
   아기 냥이가 좌우로 기운다. 기우는 쪽을 눌러 균형을 잡는다. 균형을 유지한 시간으로 등급. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    TILT_DRIFT: 0.55,
    TILT_PUSH: 1.25,
    TILT_MAX: 1.0,
    STABLE: 0.4,
    GRADE: [
      { min: 0.72, title: '대성공' },
      { min: 0.52, title: '성공' },
      { min: 0.3, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let tilt = 0;
    let drift = 0.2;
    let stableT = 0;
    let fall = 0;
    let fallen = 0;
    let catW = 130;
    let catH = 120;
    let pressFx = 0;

    function layout() {
      const img = setup.image;
      catW = 130;
      catH = img ? catW * (img.height / img.width) : 118;
    }

    function finishNow() {
      if (done) return;
      done = true;
      const ratio = U.clamp(stableT / TUNING.DURATION, 0, 1);
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (ratio >= g.min) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { stable: Math.round(stableT * 10) / 10, falls: fallen, ratio: Math.round(ratio * 100) });
    }

    const game = {
      get stats() {
        return { t, tilt: Math.round(tilt * 100) / 100, stable: Math.round(stableT * 10) / 10, falls: fallen, done };
      },
      start() {
        layout();
        drift = Math.random() < 0.5 ? -0.2 : 0.2;
        host.tip('기우는 쪽을 눌러 아기의 균형을 잡아 주세요', 3000);
      },
      update(dt) {
        t += dt;
        if (done) return;
        if (t >= TUNING.DURATION) {
          finishNow();
          return;
        }
        /* 기울기가 서서히 한쪽으로 쏠렸다가 방향이 바뀐다 */
        if (Math.random() < dt * 0.7) drift = (Math.random() < 0.5 ? -1 : 1) * U.rand(0.25, 0.7);
        tilt += drift * TUNING.TILT_DRIFT * dt;
        tilt *= 0.995;
        if (Math.abs(tilt) < TUNING.STABLE) {
          stableT += dt;
          if (fall > 0) fall -= dt;
        } else {
          fall += dt;
          if (fall > 1.4) {
            fallen += 1;
            fall = 0;
            tilt = 0;
            host.audio.play('fail');
            host.popText(W / 2, 320, '데굴!', '#a44638', 16);
          }
        }
        if (Math.abs(tilt) > TUNING.TILT_MAX) tilt = Math.sign(tilt) * TUNING.TILT_MAX;
        if (pressFx > 0) pressFx -= dt;
      },
      down(p) {
        if (done) return;
        const left = p.x < W / 2;
        tilt += (left ? 1 : -1) * TUNING.TILT_PUSH * 0.28;
        pressFx = 0.25;
        host.audio.play('tap');
        U.vibrate(8);
        host.burst(left ? 90 : W - 90, 470, { count: 5, colors: ['#e4d3bd', '#fff3d6'], maxSpeed: 60 });
      },
      draw(c) {
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.9);
          c.fillStyle = 'rgba(251,245,234,0.3)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fdf3e2', '#e4d3bd');
        }

        /* 바닥 */
        c.save();
        c.fillStyle = 'rgba(120,92,66,0.18)';
        c.beginPath();
        c.ellipse(W / 2, 500, 150, 26, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        /* 아기 (기운 각도) */
        c.save();
        c.translate(W / 2 + tilt * 46, 452);
        c.rotate(tilt * 0.32);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH, catW, catH);
        else {
          c.fillStyle = '#e8c8a0';
          c.beginPath();
          c.ellipse(0, -catH * 0.5, catW * 0.34, catH * 0.5, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        /* 균형 게이지 */
        const gx = 52;
        const gy = 150;
        const gw = W - 104;
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.9)';
        U.roundRect(c, gx, gy, gw, 14, 7);
        c.fill();
        /* 안정 구간 */
        c.fillStyle = 'rgba(109,138,92,0.35)';
        U.roundRect(c, gx + gw / 2 - gw * 0.2, gy, gw * 0.4, 14, 7);
        c.fill();
        const px = gx + gw / 2 + (tilt / TUNING.TILT_MAX) * (gw / 2);
        c.fillStyle = Math.abs(tilt) < TUNING.STABLE ? '#4d6940' : '#c9584b';
        c.beginPath();
        c.arc(U.clamp(px, gx, gx + gw), gy + 7, 9, 0, Math.PI * 2);
        c.fill();
        c.restore();

        /* 좌우 탭 영역 */
        c.save();
        c.globalAlpha = pressFx > 0 ? 0.9 : 0.55;
        c.fillStyle = 'rgba(255,252,246,0.7)';
        U.roundRect(c, 26, 540, W / 2 - 40, 64, 18);
        c.fill();
        U.roundRect(c, W / 2 + 14, 540, W / 2 - 40, 64, 18);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '900 13px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText('← 왼쪽', W / 4 + 2, 580);
        c.fillText('오른쪽 →', (W / 4) * 3 - 2, 580);
        c.restore();

        /* 안정 시간 */
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.85)';
        U.roundRect(c, 26, 78, W - 52, 30, 15);
        c.fill();
        c.fillStyle = '#4d6940';
        c.font = '800 12px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText(`균형 유지 ${stableT.toFixed(1)}초 · 넘어짐 ${fallen}`, W / 2, 98);
        c.restore();

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#9dbb85', 122);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.first_step = create;
  CM.games.first_step.TUNING = TUNING;
})();
