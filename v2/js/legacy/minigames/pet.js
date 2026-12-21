/* minigames/pet.js — 쓰다듬기 교감 (문지르기)
   제미나이 부사수 모듈(pet_module_v2)에서 검증된 판정 로직을 가져와
   수채화 스프라이트·공통 실행기 위에 다시 얹었다.
   - 2.4초 슬라이딩 윈도 안에서 적정 속도로 1.4초 누적 → 교감 성공 1회
   - 과도한 문지름은 '싫어!' + 게이지 하락
   - 11초 안에 성공 3회면 대성공 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 11,
    WINDOW: 2.4,
    TARGET: 1.4,
    MIN_SPEED: 55,
    MAX_SPEED: 1500,
    OVER_LIMIT: 1.1,
    SUCCESS_GOAL: 3,
    GAUGE_TICK: 9,
    GAUGE_SUCCESS: 22,
    GAUGE_OVER: -26
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let catRect = { x: 0, y: 0, w: 1, h: 1 };
    let mood = 30;
    let successes = 0;
    let combo = 0;
    let validEvents = [];
    let accumulated = 0;
    let overTime = 0;
    let angryTimer = 0;
    let purring = false;
    let lastPointerActive = 0;
    let activeZone = null;
    let trackedZone = null;
    let hintUntil = 2.2;
    let hearts = [];

    const zones = [
      { id: 'chin', label: '턱', cx: 0.5, cy: 0.32, rx: 0.22, ry: 0.13 },
      { id: 'head', label: '머리', cx: 0.5, cy: 0.15, rx: 0.3, ry: 0.19 },
      { id: 'back', label: '등', cx: 0.52, cy: 0.55, rx: 0.36, ry: 0.22 },
      { id: 'belly', label: '배', cx: 0.44, cy: 0.79, rx: 0.3, ry: 0.17 }
    ];

    function layout() {
      const cw = Math.min(220, W * 0.62);
      const img = setup.image;
      const ratio = img ? img.height / img.width : 1.25;
      const chh = cw * ratio;
      catRect = { x: (W - cw) / 2, y: 430 - chh / 2, w: cw, h: chh };
    }

    function zoneAt(x, y) {
      for (const z of zones) {
        const zx = catRect.x + catRect.w * z.cx;
        const zy = catRect.y + catRect.h * z.cy;
        const rx = catRect.w * z.rx;
        const ry = catRect.h * z.ry;
        if (((x - zx) ** 2) / (rx * rx) + ((y - zy) ** 2) / (ry * ry) <= 1) return z;
      }
      return null;
    }

    function prune() {
      const cutoff = t - TUNING.WINDOW;
      validEvents = validEvents.filter((e) => e.t >= cutoff);
      accumulated = validEvents.reduce((a, e) => a + e.dt, 0);
    }

    function success(zone, x, y) {
      successes += 1;
      combo += 1;
      mood = U.clamp(mood + TUNING.GAUGE_SUCCESS, 0, 100);
      validEvents = [];
      accumulated = 0;
      host.audio.play('meow');
      host.audio.purr(false);
      U.vibrate(24);
      host.burst(x, y, { count: 12, colors: ['#e0703c', '#f6c3cc', '#f0c268'] });
      host.popText(x, y - 26, successes >= TUNING.SUCCESS_GOAL ? '골골송 만족!' : `${zone.label} 첫 교감 ♥`, '#c9532a', 15);
      for (let i = 0; i < 5; i++) {
        hearts.push({ x: x + U.rand(-20, 20), y: y + U.rand(-8, 8), life: 0, max: 1.1 });
      }
      if (successes >= TUNING.SUCCESS_GOAL && !done) {
        finishNow();
      }
    }

    function finishNow() {
      if (done) return;
      done = true;
      const grade = CM.host.gradeFrom(successes, [3, 2, 1]);
      host.audio.purr(false);
      host.finish(grade, { successes, gauge: Math.round(mood) });
    }

    /* ---------- 게임 훅 ---------- */
    const game = {
      /* QA·검증용 읽기 훅 — 진행도까지 알려 준다(게임 동작에는 영향 없음) */
      get stats() {
        const p = host.state.pointer;
        return {
          t: Math.round(t * 100) / 100,
          successes,
          mood: Math.round(mood),
          accumulated: Math.round(accumulated * 100) / 100,
          activeZone,
          pointerDown: !!p.down,
          pointerX: Math.round(p.x),
          pointerY: Math.round(p.y),
          speed: Math.round(p.speed),
          done,
          catRect: { x: Math.round(catRect.x), y: Math.round(catRect.y), w: Math.round(catRect.w), h: Math.round(catRect.h) },
          zones: zones.map((z) => ({
            id: z.id,
            x: Math.round(catRect.x + catRect.w * z.cx),
            y: Math.round(catRect.y + catRect.h * z.cy),
            rx: Math.round(catRect.w * z.rx),
            ry: Math.round(catRect.h * z.ry),
          })),
        };
      },
      start() {
        layout();
        host.tip('고양이의 머리·턱·등·배를 살살 문질러 보세요', 2600);
      },
      update(dt) {
        t += dt;
        if (angryTimer > 0) angryTimer -= dt;

        if (!done && t >= TUNING.DURATION) finishNow();

        const p = host.state.pointer;
        const rubbing = p.down && activeZone && angryTimer <= 0;
        const spd = p.speed;

        if (rubbing && spd > TUNING.MAX_SPEED) {
          overTime += dt;
          mood = Math.max(0, mood - 8 * dt);
          if (purring) {
            host.audio.purr(false);
            purring = false;
          }
          if (overTime >= TUNING.OVER_LIMIT) {
            angryTimer = 1.2;
            overTime = 0;
            validEvents = [];
            accumulated = 0;
            mood = U.clamp(mood + TUNING.GAUGE_OVER, 0, 100);
            host.audio.play('hiss');
            U.vibrate([18, 40, 22]);
            host.popText(p.x, p.y - 20, '싫어! 앙!', '#c9584b', 16);
            host.burst(p.x, p.y, { count: 10, colors: ['#c9584b', '#e0703c'], grav: 180 });
          }
        } else if (rubbing && spd >= TUNING.MIN_SPEED) {
          overTime = Math.max(0, overTime - dt);
          lastPointerActive = t;
          if (!purring) {
            host.audio.purr(true);
            purring = true;
          }
          validEvents.push({ t, dt });
          prune();
          mood = U.clamp(mood + TUNING.GAUGE_TICK * dt, 0, 100);
          if (Math.random() < 0.25) {
            host.burst(p.x, p.y, {
              count: 1,
              minSpeed: 8,
              maxSpeed: 30,
              minSize: 1.5,
              maxSize: 3,
              colors: ['#f6d7b0', '#fff6e2'],
              grav: 30
            });
          }
          if (accumulated >= TUNING.TARGET) {
            const z = zones.find((zz) => zz.id === activeZone) || zones[0];
            success(z, p.x, p.y);
          }
        } else {
          prune();
          if (purring) {
            host.audio.purr(false);
            purring = false;
          }
          if (!p.down) {
            const idle = t - lastPointerActive;
            if (idle > 1.1 && accumulated > 0) {
              accumulated = Math.max(0, accumulated - 1.3 * dt);
              const factor = Math.max(0.9, 1 - 1.3 * dt);
              validEvents.forEach((e) => (e.dt *= factor));
            }
          }
        }

        if (!p.down) activeZone = null;
        hearts = hearts.filter((h) => (h.life += dt) < h.max);
      },
      down(p, ptr) {
        if (done) return;
        const z = zoneAt(p.x, p.y);
        activeZone = z ? z.id : null;
        lastPointerActive = t;
        if (z) host.burst(p.x, p.y, { count: 3, minSpeed: 10, maxSpeed: 40, minSize: 1.5, maxSize: 3, colors: ['#fff6e2'], grav: 20 });
      },
      move(p, ptr) {
        if (done) return;
        const z = zoneAt(p.x, p.y);
        activeZone = z ? z.id : null;
        if (!z) return;
        lastPointerActive = t;
        trackedZone = z.id;
      },
      up() {
        if (purring) {
          host.audio.purr(false);
          purring = false;
        }
        activeZone = null;
        overTime = 0;
      },
      draw(c) {
        // 배경: 수채화 벤치 장면 + 따뜻한 워시
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.92);
          c.fillStyle = 'rgba(251,245,234,0.22)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fbf1e0', '#efe0c9');
        }
        // 바닥 그림자
        c.save();
        c.fillStyle = 'rgba(80,60,44,0.16)';
        c.beginPath();
        c.ellipse(W / 2, catRect.y + catRect.h * 0.96, catRect.w * 0.42, catRect.h * 0.07, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // 고양이
        const breathe = Math.sin(t * 2.2) * 0.006 + 1;
        const happy = successes > 0 && combo > 0 && angryTimer <= 0;
        const shakeX = angryTimer > 0 ? Math.sin(t * 42) * 1.6 : 0; // 고양이만 살짝 떨림(화면 흔들림 없음)
        c.save();
        c.translate(W / 2 + shakeX, catRect.y + catRect.h / 2);
        c.scale(1, breathe);
        c.rotate(angryTimer > 0 ? Math.sin(t * 36) * 0.03 : successTilt());
        if (setup.image) {
          c.drawImage(setup.image, -catRect.w / 2, -catRect.h / 2, catRect.w, catRect.h);
        } else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, 0, catRect.w * 0.4, catRect.h * 0.4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        // 터치 부위 하이라이트
        if (activeZone && host.state.pointer.down) {
          const z = zones.find((zz) => zz.id === activeZone);
          if (z) {
            const zx = catRect.x + catRect.w * z.cx;
            const zy = catRect.y + catRect.h * z.cy;
            const g = c.createRadialGradient(zx, zy, 4, zx, zy, catRect.w * z.rx);
            g.addColorStop(0, 'rgba(255,206,120,0.35)');
            g.addColorStop(1, 'rgba(255,206,120,0)');
            c.fillStyle = g;
            c.beginPath();
            c.ellipse(zx, zy, catRect.w * z.rx * 1.25, catRect.h * z.ry * 1.25, 0, 0, Math.PI * 2);
            c.fill();
          }
        }

        // 시작 힌트
        if (t < hintUntil) {
          c.save();
          c.globalAlpha = Math.max(0, 0.5 * (1 - t / hintUntil));
          c.fillStyle = '#5f5148';
          c.font = '700 12px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText('살살, 원을 그리듯 문질러 주세요', W / 2, catRect.y - 16);
          c.restore();
        }

        // 포인터 링 게이지
        if (host.state.pointer.down && activeZone) {
          const p = host.state.pointer;
          const ratio = U.clamp(accumulated / TUNING.TARGET, 0, 1);
          c.save();
          c.strokeStyle = overTime > 0.2 ? '#c9584b' : '#e0703c';
          c.lineWidth = 3.5;
          c.lineCap = 'round';
          c.beginPath();
          c.arc(p.x, p.y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
          c.stroke();
          c.restore();
        }

        // 하트
        hearts.forEach((h) => {
          const k = h.life / h.max;
          c.save();
          c.globalAlpha = 1 - k;
          c.fillStyle = '#e0703c';
          c.font = '700 15px sans-serif';
          c.textAlign = 'center';
          c.fillText('♥', h.x, h.y - k * 44);
          c.restore();
        });

        // 상단 게이지 (기분)
        const gx = 32;
        const gy = 78;
        const gw = W - 64;
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.82)';
        U.roundRect(c, gx, gy, gw, 16, 8);
        c.fill();
        const gg = c.createLinearGradient(gx, 0, gx + gw, 0);
        gg.addColorStop(0, '#f0c268');
        gg.addColorStop(1, '#e0703c');
        c.fillStyle = gg;
        U.roundRect(c, gx, gy, Math.max(6, (gw * mood) / 100), 16, 8);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '800 11px "Pretendard", sans-serif';
        c.textAlign = 'left';
        c.fillText(mood >= 100 ? '골골송 만족 · 더 안아줘' : '기분', gx, gy - 6);
        c.textAlign = 'right';
        for (let i = 0; i < TUNING.SUCCESS_GOAL; i++) {
          c.fillStyle = i < successes ? '#e0703c' : 'rgba(61,50,44,0.18)';
          c.font = '700 14px sans-serif';
          c.fillText('♥', gx + gw - i * 18, gy - 6);
        }
        c.restore();

        // 타이머
        host.drawTimer(1 - t / TUNING.DURATION, '#dd8f9d', 108);
      }
    };

    function successTilt() {
      if (angryTimer > 0) return 0;
      return Math.sin(t * 3.4) * 0.008 * (accumulated > 0.2 ? 1 : 0.3);
    }

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.pet = create;
  CM.games.pet.TUNING = TUNING;
})();
