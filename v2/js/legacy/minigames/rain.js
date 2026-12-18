/* minigames/rain.js — 빗방울 피하기 (좌우 드래그)
   쏟아지는 빗줄기를 피해 고양이를 좌우로 움직인다. 가끔 처마가 나타나면 그 밑으로
   들어가 몸을 말려야 한다. 젖은 정도가 적을수록 좋은 등급. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    WET_MAX: 100,
    WET_HIT: 3,
    DRY_RATE: 30,
    DROP_SPEED: [330, 470],
    DROP_EVERY: 0.07,
    SHELTER_EVERY: 3.6,
    SHELTER_LIFE: 2.8,
    GRADE: [
      { max: 20, title: '대성공' },
      { max: 40, title: '성공' },
      { max: 65, title: '아쉬움' },
      { max: 101, title: '실패' }
    ]
  };

  const FLOOR = 542;

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let wet = 0;
    let catX = W / 2;
    let catW = 100;
    let catH = 96;
    let drops = [];
    let shelter = null;
    let nextShelter = 2.2;
    let spawnAcc = 0;
    let dryGlow = 0;
    let hits = 0;
    let dodges = 0;
    let splashes = [];
    let drag = false;
    let face = 1; // 고양이가 향하는 좌우 방향 (+1 오른쪽, -1 왼쪽)
    let lean = 0;
    let hurt = 0;
    /* v12: 아슬아슬 회피(그레이징) 연출 상태 */
    let graze = 0;
    let shoutT = 0;

    function layout() {
      const img = setup.image;
      catW = 100;
      catH = img ? catW * (img.height / img.width) : 112;
    }

    function underShelter() {
      return shelter && Math.abs(catX - shelter.x) < shelter.w / 2 - 6;
    }

    function addDrop() {
      drops.push({
        x: U.rand(8, W - 8),
        y: -20,
        v: U.rand(TUNING.DROP_SPEED[0], TUNING.DROP_SPEED[1]),
        len: U.rand(10, 20),
        r: U.rand(2.4, 4.2)
      });
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (wet <= g.max) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { wet: Math.round(wet), hits, dodges });
    }

    const game = {
      get stats() {
        return { t, wet, hits, dodges, done, catX: Math.round(catX), shelter: !!shelter };
      },
      start() {
        layout();
        host.tip('손가락으로 고양이를 좌우로 끌어 비를 피하세요', 3000);
      },
      update(dt) {
        t += dt;
        if (hurt > 0) hurt -= dt;
        if (shoutT > 0) shoutT -= dt;
        lean = U.lerp(lean, drag ? face * 0.06 : 0, Math.min(1, dt * 10));
        if (done) return;
        if (t >= TUNING.DURATION) {
          finishNow();
          return;
        }

        /* 키보드/탭 없이도 미세하게 흔들리지 않도록 drag 중에만 이동 */

        /* 처마 등장 */
        if (!shelter && t >= nextShelter) {
          shelter = { x: U.rand(60, W - 60), w: 96, life: TUNING.SHELTER_LIFE };
          nextShelter = t + TUNING.SHELTER_EVERY;
          host.audio.play('chime');
          host.popText(shelter.x, 280, '처마 밑!', '#3f5c33', 14);
        }
        if (shelter) {
          shelter.life -= dt;
          if (shelter.life <= 0) shelter = null;
        }

        /* 비 */
        spawnAcc += dt;
        while (spawnAcc >= TUNING.DROP_EVERY) {
          spawnAcc -= TUNING.DROP_EVERY;
          addDrop();
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.y += d.v * dt;
          if (d.y > H + 30) {
            drops.splice(i, 1);
            dodges += 1;
            continue;
          }
          /* 고양이 몸통과 충돌 */
          const bodyTop = FLOOR - catH * 0.92;
          const dx = Math.abs(d.x - catX);
          if (d.y > bodyTop && d.y < FLOOR && dx < catW * 0.3) {
            wet = U.clamp(wet + TUNING.WET_HIT, 0, TUNING.WET_MAX);
            hits += 1;
            graze = 0;
            splashes.push({ x: d.x, y: d.y, life: 0, max: 0.4 });
            host.burst(d.x, d.y, { count: 4, colors: ['#9dc3d6', '#dcf0ff'], maxSpeed: 60, grav: 200, shape: 'dot', minSize: 1.6, maxSize: 3.2 });
            hurt = 0.25;
            host.audio.play('pour');
            host.emote('pain', catX + 30, FLOOR - catH * 1.05, { r: 12, max: 0.55 });
            if (shoutT <= 0) {
              host.bubble(catX, FLOOR - catH * 1.32, '앗 차거!', { max: 0.7, size: 12 });
              shoutT = 1.1;
            }
            drops.splice(i, 1);
          } else if (d.y > bodyTop - 6 && d.y < FLOOR && dx < catW * 0.52) {
            /* v12: 간발의 차 회피 — 물방울이 옆으로 튀고 짧은 대사(먹은 피해는 그대로) */
            if (Math.random() < 0.5) {
              host.burst(catX + (d.x > catX ? 1 : -1) * catW * 0.34, d.y, { count: 2, colors: ['#dcf0ff', '#9dc3d6'], maxSpeed: 70, grav: 220, shape: 'dot', minSize: 1.4, maxSize: 2.8 });
            }
            graze += 1;
            dodges += 1;
            if (graze === 5 && shoutT <= 0) {
              host.bubble(catX, FLOOR - catH * 1.32, '이 정도씀야!', { max: 0.95, size: 13 });
              host.emote('proud', catX - 32, FLOOR - catH * 1.02, { r: 13, max: 0.7 });
              host.audio.play('splash');
              shoutT = 1.4;
            }
            drops.splice(i, 1);
          }
        }

        /* 처마 밑에서 마름 */
        if (underShelter()) {
          wet = U.clamp(wet - TUNING.DRY_RATE * dt, 0, TUNING.WET_MAX);
          dryGlow = U.lerp(dryGlow, 1, Math.min(1, dt * 6));
          if (Math.random() < dt * 3) {
            host.burst(catX + U.rand(-30, 30), FLOOR - catH * 0.6, {
              count: 1,
              minSpeed: 6,
              maxSpeed: 22,
              colors: ['#fff6e2', '#dcf0ff'],
              grav: -20,
              minSize: 1.4,
              maxSize: 2.6
            });
          }
        } else {
          dryGlow = U.lerp(dryGlow, 0, Math.min(1, dt * 6));
        }
        splashes = splashes.filter((s) => (s.life += dt) < s.max);
      },
      down(p) {
        if (done) return;
        drag = true;
        if (p.x > catX + 1) face = 1;
        else if (p.x < catX - 1) face = -1;
        catX = U.clamp(p.x, catW * 0.34 + 6, W - catW * 0.34 - 6);
      },
      move(p) {
        if (done) return;
        drag = true;
        if (p.x > catX + 1) face = 1;
        else if (p.x < catX - 1) face = -1;
        catX = U.clamp(p.x, catW * 0.34 + 6, W - catW * 0.34 - 6);
      },
      up() {
        drag = false;
      },
      draw(c) {
        /* 배경 */
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.9);
          c.fillStyle = 'rgba(58,80,102,0.34)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#8fa6b6', '#5d7385');
        }

        /* 비구름 (M2 일러스트) */
        const cloud = setup.sprites && setup.sprites.cloud;
        if (cloud) {
          const cw = 300;
          const ch = cw * (cloud.height / cloud.width);
          for (let i = 0; i < 2; i++) {
            const x = ((t * (12 + i * 7) + i * 190) % (W + 260)) - 130;
            c.save();
            c.globalAlpha = 0.55 - i * 0.15;
            c.filter = 'blur(1px)';
            c.drawImage(cloud, x - cw / 2, -30 + i * 26, cw, ch);
            c.restore();
          }
        }

        /* 바닥 물웅덩이 */
        c.save();
        c.fillStyle = 'rgba(120,150,170,0.45)';
        U.roundRect(c, 0, FLOOR + 6, W, H - FLOOR, 6);
        c.fill();
        c.strokeStyle = 'rgba(220,240,255,0.35)';
        c.lineWidth = 2.4;
        for (let i = 0; i < 3; i++) {
          const y = FLOOR + 26 + i * 18;
          c.beginPath();
          c.moveTo(20 + i * 40, y);
          c.quadraticCurveTo(W / 2, y - 6, W - 30 - i * 30, y);
          c.stroke();
        }
        c.restore();

        /* 처마 */
        if (shelter) {
          c.save();
          const a = U.clamp(shelter.life / 0.6, 0, 1);
          c.globalAlpha = a;
          c.fillStyle = 'rgba(120,92,70,0.9)';
          U.roundRect(c, shelter.x - shelter.w / 2, 296, shelter.w, 16, 5);
          c.fill();
          c.fillStyle = 'rgba(90,66,48,0.9)';
          for (let i = 0; i < 4; i++) c.fillRect(shelter.x - shelter.w / 2 + i * (shelter.w / 4) + 8, 312, 8, 40);
          const g = c.createLinearGradient(0, 328, 0, FLOOR);
          g.addColorStop(0, 'rgba(255,246,226,0.28)');
          g.addColorStop(1, 'rgba(255,246,226,0)');
          c.fillStyle = g;
          c.fillRect(shelter.x - shelter.w / 2, 328, shelter.w, FLOOR - 328);
          c.restore();
        }

        /* 빗줄기 */
        c.save();
        c.strokeStyle = 'rgba(214,236,255,0.8)';
        c.lineWidth = 2;
        c.lineCap = 'round';
        drops.forEach((d) => {
          c.beginPath();
          c.moveTo(d.x, d.y);
          c.lineTo(d.x - 2, d.y + d.len);
          c.stroke();
        });
        c.restore();

        /* 고양이 — 움직이는 좌우 방향에 맞춰 얼굴을 돌린다 */
        const bob = Math.sin(t * 9) * 1.6;
        const flip = CM.facing ? CM.facing.flipFor(setup, face) : face < 0 ? -1 : 1;
        c.save();
        c.translate(catX, FLOOR + bob);
        const wob = (drag ? Math.sin(t * 14) * 0.03 : Math.sin(t * 3) * 0.015) + lean * 0.5 +
          (hurt > 0 ? Math.sin(t * 52) * 0.05 * (hurt / 0.25) : 0);
        c.rotate(wob);
        c.scale(flip, 1);
        if (setup.image) {
          c.drawImage(setup.image, -catW / 2, -catH, catW, catH);
        } else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, -catH * 0.5, catW * 0.34, catH * 0.5, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        /* 마르는 반짝임 */
        if (dryGlow > 0.05) {
          c.save();
          c.globalAlpha = dryGlow * 0.16;
          c.fillStyle = '#fff6e2';
          c.beginPath();
          c.ellipse(catX, FLOOR - catH * 0.42, catW * 0.34, catH * 0.34, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }

        /* 젖은 정도 게이지 */
        const gx = 32;
        const gy = 78;
        const gw = W - 64;
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.82)';
        U.roundRect(c, gx, gy, gw, 16, 8);
        c.fill();
        const ratio = wet / TUNING.WET_MAX;
        c.fillStyle = ratio < 0.35 ? '#6f9fb8' : ratio < 0.62 ? '#d9a441' : '#c9584b';
        U.roundRect(c, gx, gy, Math.max(6, gw * ratio), 16, 8);
        c.fill();
        c.fillStyle = '#3d322c';
        c.font = '800 11px "Pretendard", sans-serif';
        c.textAlign = 'left';
        c.fillText('젖은 정도', gx + 8, gy - 6);
        c.textAlign = 'right';
        c.fillText(ratio < 0.35 ? '말라 있어요' : ratio < 0.62 ? '축축해요' : '흠뻑 젖었어요', gx + gw, gy - 6);
        c.restore();

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#7e9fb3', 118);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.rain = create;
  CM.games.rain.TUNING = TUNING;
})();
