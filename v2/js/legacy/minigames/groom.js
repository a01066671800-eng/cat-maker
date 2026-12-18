/* minigames/groom.js — 몸단장 (드래그)
   빗을 대고 털의 엉킨 자리(먼지 뭉치)를 쓸어 내린다.
   - 화면의 먼지 자리에 빗을 대고 문지르면 하나씩 정리된다(느린 손길도 인정 = 힐링 톤)
   - 12초 안에 4곳을 정리하면 대성공, 3곳 성공, 2곳 아쉬움
   - 기존 미니게임(pet·feed·rest 등)의 판정·난이도는 건드리지 않고 새로 추가한 활동 전용 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    SPOTS: 4,
    RUB_TIME: 0.55,
    SPOT_RADIUS: 0.16,
    GOAL: [4, 3, 2]
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let cleaned = 0;
    let catRect = { x: 0, y: 0, w: 1, h: 1 };
    let active = null;
    let rub = 0;
    let hintUntil = 2.4;
    let brush = { x: W / 2, y: H * 0.45, on: false };
    /* v12: 연출 상태 */
    let cleanCombo = 0;
    let lastCleanT = -9;
    let rubSfxT = 0;
    let shineT = 0;

    /* 털 위 엉킨 자리 — 고양이 몸 안쪽 비율 좌표 */
    const spots = [
      { cx: 0.42, cy: 0.28, done: 0 },
      { cx: 0.62, cy: 0.46, done: 0 },
      { cx: 0.46, cy: 0.63, done: 0 },
      { cx: 0.6, cy: 0.78, done: 0 }
    ];

    function layout() {
      const cw = Math.min(230, W * 0.64);
      const img = setup.image;
      const ratio = img ? img.height / img.width : 1.25;
      const chh = cw * ratio;
      catRect = { x: (W - cw) / 2, y: 400 - chh / 2, w: cw, h: chh };
    }

    function spotPos(sp) {
      return { x: catRect.x + catRect.w * sp.cx, y: catRect.y + catRect.h * sp.cy };
    }

    function spotAt(x, y) {
      for (const sp of spots) {
        if (sp.done) continue;
        const p = spotPos(sp);
        if (Math.hypot(p.x - x, p.y - y) <= catRect.w * TUNING.SPOT_RADIUS) return sp;
      }
      return null;
    }

    function finishNow() {
      if (done) return;
      done = true;
      const grade = CM.host.gradeFrom(cleaned, TUNING.GOAL);
      host.finish(grade, { spots: cleaned, gauge: Math.round((cleaned / TUNING.SPOTS) * 100) });
    }

    const game = {
      /* QA·검증용 읽기 훅 — 엉킨 자리 위치까지 알려 준다(게임 동작에는 영향 없음) */
      get stats() {
        return {
          t: Math.round(t * 100) / 100,
          cleaned,
          total: TUNING.SPOTS,
          done,
          spotList: spots.map((sp) => {
            const p = spotPos(sp);
            return { x: Math.round(p.x), y: Math.round(p.y), done: !!sp.done };
          }),
          catRect: { x: Math.round(catRect.x), y: Math.round(catRect.y), w: Math.round(catRect.w), h: Math.round(catRect.h) }
        };
      },
      start() {
        layout();
        host.tip('빗을 대고 엉킨 털을 살살 쓸어 내려 주세요', 2600);
      },
      update(dt) {
        t += dt;
        if (!done && t >= TUNING.DURATION) finishNow();
        if (shineT > 0) shineT -= dt;
        const p = host.state.pointer;
        brush.on = !!p.down;
        if (p.down) {
          brush.x = p.x;
          brush.y = p.y;
        }
        if (p.down && active) {
          rub += dt;
          /* v12: 문지르는 손길을 따라 비눗방울·반짝이가 흩날린다 */
          if (Math.random() < 0.34) {
            host.burst(p.x, p.y, {
              count: 1,
              minSpeed: 8,
              maxSpeed: 30,
              minSize: 1.4,
              maxSize: 3.6,
              colors: ['#e7d6bd', '#fffaf0', '#f6ecd9'],
              grav: 14
            });
          }
          if (Math.random() < 0.22) {
            host.burst(p.x, p.y, { count: 1, minSpeed: 4, maxSpeed: 18, minSize: 1.2, maxSize: 2.4, colors: ['#fff3d6', '#ffe08a'], grav: -26, shape: 'star' });
          }
          /* v12: 드래그하는 동안 사각사각 빗질 소리(너무 촘촘하지 않게 0.18초 간격) */
          rubSfxT -= dt;
          if (rubSfxT <= 0) {
            host.audio.play('brush');
            rubSfxT = 0.18;
          }
          if (rub >= TUNING.RUB_TIME) {
            active.done = 1;
            cleaned += 1;
            rub = 0;
            active = null;
            /* v12: 1.6초 안에 연달아 정리하면 콤보 — 말풍선·표정이 달라진다 */
            cleanCombo = t - lastCleanT <= 1.6 ? cleanCombo + 1 : 1;
            lastCleanT = t;
            shineT = 0.5;
            host.audio.play('meow');
            host.audio.sparkle();
            U.vibrate(cleaned >= TUNING.SPOTS ? 16 : 10);
            host.burst(brush.x, brush.y, { count: 12, colors: ['#f6ecd9', '#f0c268', '#f6c3cc'] });
            host.popText(brush.x, brush.y - 26, cleaned >= TUNING.SPOTS ? '반짝반짝!' : '털 정리 ♥', '#7c6a4f', 15);
            const say = cleaned >= TUNING.SPOTS ? '반짝반짝!' : cleanCombo >= 2 ? '개운해!' : '보송보송';
            host.bubble(U.clamp(brush.x, 60, W - 60), Math.max(150, brush.y - 62), say, { max: 0.9, size: 13 });
            host.emote(cleaned >= TUNING.SPOTS ? 'proud' : 'joy', U.clamp(brush.x + 42, 24, W - 24), Math.max(140, brush.y - 30), { r: 13, max: 0.7 });
            if (cleaned >= TUNING.SPOTS) finishNow();
          }
        } else {
          rub = Math.max(0, rub - dt * 1.5);
        }
      },
      down(p) {
        if (done) return;
        active = spotAt(p.x, p.y);
        rub = 0;
      },
      move(p) {
        if (done) return;
        active = spotAt(p.x, p.y);
      },
      up() {
        active = null;
        rub = 0;
      },
      draw(c) {
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.92);
          c.fillStyle = 'rgba(251,245,234,0.26)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fbf3e6', '#efe2cc');
        }
        /* 바닥 그림자 */
        c.save();
        c.fillStyle = 'rgba(80,60,44,0.16)';
        c.beginPath();
        c.ellipse(W / 2, catRect.y + catRect.h * 0.97, catRect.w * 0.42, catRect.h * 0.06, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        /* 고양이 */
        const breathe = Math.sin(t * 2.1) * 0.007 + 1;
        /* v12: 정리가 끝난 순간 살짝 반짝이고 몸을 흔든다(표정·애니메이션 피드백) */
        const wiggle = shineT > 0 ? Math.sin((0.5 - shineT) * 34) * 0.02 * (shineT / 0.5) : 0;
        c.save();
        c.translate(W / 2, catRect.y + catRect.h / 2);
        c.scale(1, breathe);
        c.rotate(Math.sin(t * 2.6) * 0.01 + wiggle);
        if (setup.image) c.drawImage(setup.image, -catRect.w / 2, -catRect.h / 2, catRect.w, catRect.h);
        else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, 0, catRect.w * 0.4, catRect.h * 0.4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
        if (shineT > 0) {
          const k = shineT / 0.5;
          c.save();
          c.globalAlpha = k * 0.55;
          c.strokeStyle = '#ffe9a8';
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(W / 2, catRect.y + catRect.h * 0.5, catRect.w * (0.46 + (1 - k) * 0.08), catRect.h * (0.44 + (1 - k) * 0.08), 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }

        /* 엉킨 털 자리 */
        spots.forEach((sp) => {
          if (sp.done) return;
          const p = spotPos(sp);
          const r = catRect.w * 0.1;
          c.save();
          c.globalAlpha = 0.85;
          c.fillStyle = 'rgba(160, 132, 96, 0.55)';
          c.beginPath();
          c.arc(p.x, p.y, r, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = 'rgba(255, 250, 240, 0.9)';
          c.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(p.x, p.y, r * (0.4 + i * 0.28), t * 1.6 + i, t * 1.6 + i + Math.PI * 1.1);
            c.stroke();
          }
          c.restore();
        });

        /* 빗 커서 */
        if (brush.on) {
          c.save();
          c.translate(brush.x, brush.y);
          c.rotate(-0.5);
          c.fillStyle = '#b6834f';
          U.roundRect(c, -30, -4, 26, 9, 4);
          c.fill();
          c.fillStyle = 'rgba(255,252,246,0.95)';
          U.roundRect(c, 4, -10, 26, 20, 5);
          c.fill();
          c.strokeStyle = '#a99477';
          c.lineWidth = 1.4;
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.moveTo(9 + i * 5, -8);
            c.lineTo(9 + i * 5, 8);
            c.stroke();
          }
          c.restore();
        }

        /* 진행 링 */
        if (brush.on && active) {
          const ratio = U.clamp(rub / TUNING.RUB_TIME, 0, 1);
          c.save();
          c.strokeStyle = '#7c9a6a';
          c.lineWidth = 3.5;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(brush.x, brush.y, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          c.stroke();
          c.restore();
        }

        /* 시작 힌트 */
        if (t < hintUntil) {
          c.save();
          c.globalAlpha = Math.max(0, 0.55 * (1 - t / hintUntil));
          c.fillStyle = '#5f5148';
          c.font = '700 12px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText('엉킨 털에 빗을 대고 살살', W / 2, catRect.y - 14);
          c.restore();
        }

        /* 상단 게이지 (청결) */
        const gx = 32;
        const gy = 78;
        const gw = W - 64;
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.82)';
        U.roundRect(c, gx, gy, gw, 16, 8);
        c.fill();
        const gg = c.createLinearGradient(gx, 0, gx + gw, 0);
        gg.addColorStop(0, '#b9d8c4');
        gg.addColorStop(1, '#6d8a5c');
        c.fillStyle = gg;
        U.roundRect(c, gx, gy, Math.max(6, (gw * cleaned) / TUNING.SPOTS), 16, 8);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '800 11px "Pretendard", sans-serif';
        c.textAlign = 'left';
        c.fillText(cleaned >= TUNING.SPOTS ? '반짝이는 털' : '청결', gx, gy - 6);
        c.textAlign = 'right';
        c.fillText(`${cleaned} / ${TUNING.SPOTS}`, gx + gw, gy - 6);
        c.restore();

        host.drawTimer(1 - t / TUNING.DURATION, '#8fae7e', 108);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.groom = create;
  CM.games.groom.TUNING = TUNING;
})();
