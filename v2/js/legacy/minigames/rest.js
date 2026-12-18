/* minigames/rest.js — 낮잠 재우기 (길게 누르기)
   고양이를 누르고 있으면 골골송이 커지며 잠이 든다. 한 번에 너무 오래 누르면
   몸을 뒤척이니, 손을 살짝 뗐다 다시 눌러 가며 재워야 한다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    CYCLE_HOLD: 2.0, // 한 번에 눌러야 하는 시간
    MIN_PRESS: 0.5, // 이보다 짧으면 무효
    GOAL: 3, // 사이클 3번이면 대성공
    TWITCH_HOLD: 3.1 // 이 이상 계속 누르면 뒤척임
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let cycles = 0;
    let hold = 0;
    let holding = false;
    let resting = false; // 방금 사이클을 마쳐 손을 떼야 하는 상태
    let twitch = 0;
    let zzz = [];
    let catW = 150;
    let catH = 110;
    let warmth = 0.35;

    function layout() {
      const img = setup.image;
      catW = 180;
      catH = img ? catW * (img.height / img.width) : 120;
    }

    function inCat(p) {
      return (
        ((p.x - W / 2) ** 2) / ((catW * 0.55) ** 2) + ((p.y - 440) ** 2) / ((catH * 0.75) ** 2) <= 1
      );
    }

    function completeCycle() {
      cycles += 1;
      resting = true;
      hold = 0;
      host.audio.play('sleep');
      U.vibrate(26);
      host.popText(W / 2, 380, cycles >= TUNING.GOAL ? '새근새근…' : '골골송 ♥', '#7e63a0', 16);
      for (let i = 0; i < 5; i++) zzz.push({ x: W / 2 + U.rand(-40, 40), y: 430 + U.rand(-10, 10), life: 0, max: 1.6 });
      host.burst(W / 2, 430, { count: 10, colors: ['#b9a7c9', '#e8ddf2', '#f6c3cc'], grav: 10, maxSpeed: 90 });
      if (cycles >= TUNING.GOAL && !done) finishNow();
    }

    function finishNow() {
      if (done) return;
      done = true;
      const grade = CM.host.gradeFrom(cycles, [3, 2, 1]);
      host.audio.purr(false);
      host.finish(grade, { cycles, seconds: Math.round(t) });
    }

    const game = {
      start() {
        layout();
        host.tip('고양이를 누르고 있으면 잠이 들어요. 손을 떼었다 다시 눌러 주세요', 3200);
      },
      update(dt) {
        t += dt;
        warmth = U.clamp(warmth + (holding ? dt * 0.14 : -dt * 0.05), 0.15, 1);
        if (holding) {
          if (!resting) {
            hold += dt;
            if (hold >= TUNING.CYCLE_HOLD) completeCycle();
            if (hold >= TUNING.TWITCH_HOLD && !twitch) {
              twitch = 1.1;
              host.popText(W / 2, 400, '뒤척…', '#8b7a6c', 14);
              host.audio.play('hiss');
            }
          }
        } else {
          hold = Math.max(0, hold - dt * 0.6);
        }
        if (twitch > 0) twitch -= dt;
        zzz = zzz.filter((z) => (z.life += dt) < z.max);
        if (t >= TUNING.DURATION) finishNow();
        if (holding && cycles === 0 && t > 1) host.audio.purr(true);
        else if (!holding) host.audio.purr(false);
      },
      down(p) {
        if (done) return;
        if (!inCat(p)) return;
        holding = true;
        resting = false;
        host.burst(p.x, p.y, { count: 4, colors: ['#e8ddf2', '#b9a7c9'], maxSpeed: 40 });
      },
      up() {
        holding = false;
        resting = false;
        hold = 0;
        host.audio.purr(false);
      },
      draw(c) {
        if (setup.bg) host.drawCoverImage(setup.bg, 0.5);
        const g = c.createRadialGradient(W / 2, 400, 40, W / 2, 400, 320);
        g.addColorStop(0, `rgba(255,244,226,${0.25 + warmth * 0.3})`);
        g.addColorStop(1, 'rgba(70,60,90,0.35)');
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);

        // 달
        c.save();
        c.fillStyle = 'rgba(255,248,230,0.85)';
        c.beginPath();
        c.arc(W - 62, 120, 30, 0, Math.PI * 2);
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        c.beginPath();
        c.arc(W - 78, 110, 28, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // 고양이
        c.save();
        c.translate(W / 2, 440);
        const breathe = 1 + Math.sin(t * 1.6) * 0.01;
        c.scale(1, breathe);
        if (twitch > 0) c.rotate(Math.sin(t * 30) * 0.02);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH / 2, catW, catH);
        else {
          c.fillStyle = '#cbb9a3';
          c.beginPath();
          c.ellipse(0, 0, catW * 0.4, catH * 0.4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        // 손길 링
        if (holding && !resting) {
          const ratio = U.clamp(hold / TUNING.CYCLE_HOLD, 0, 1);
          c.save();
          c.strokeStyle = 'rgba(185,167,201,0.95)';
          c.lineWidth = 5;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(W / 2, 430, catW * 0.62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          c.stroke();
          c.restore();
        }
        if (resting) {
          c.save();
          c.globalAlpha = 0.6 + Math.sin(t * 5) * 0.2;
          c.fillStyle = '#7e63a0';
          c.font = '800 12px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText('손을 떼었다 다시 눌러 주세요', W / 2, 330);
          c.restore();
        }

        // zzz
        zzz.forEach((z) => {
          const k = z.life / z.max;
          c.save();
          c.globalAlpha = 1 - k;
          c.fillStyle = '#7e63a0';
          c.font = `800 ${12 + k * 10}px "Pretendard", sans-serif`;
          c.textAlign = 'center';
          c.fillText('z', z.x + Math.sin(k * 6) * 12, z.y - k * 70);
          c.restore();
        });

        // 진행 표시 (하트 3개)
        c.save();
        c.textAlign = 'center';
        for (let i = 0; i < TUNING.GOAL; i++) {
          c.font = '700 20px sans-serif';
          c.fillStyle = i < cycles ? '#b9a7c9' : 'rgba(255,252,246,0.5)';
          c.fillText('♥', W / 2 - 34 + i * 34, 120);
        }
        c.restore();

        host.drawTimer(1 - t / TUNING.DURATION, '#8b74a6');
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.rest = create;
  CM.games.rest.TUNING = TUNING;
})();
