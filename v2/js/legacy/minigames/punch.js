/* minigames/punch.js — 영역 싸움 냥펀치 (좌/우 탭)
   상대 고양이의 예비 동작을 읽고 받아친다.
   - 상대가 하악질(이빨) → 왼쪽 가드
   - 상대가 앞발을 든다(빈틈) → 오른쪽 반격
   - 8라운드, 정확히 읽은 수로 등급. 틀리면 하트 1개를 잃는다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    ROUNDS: 8,
    IDLE: 0.45,
    TELL: 1.0,
    RESOLVE: 0.55,
    HP: 5,
    GRADE: [
      { min: 7, title: '대성공' },
      { min: 5, title: '성공' },
      { min: 3, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let phase = 'idle';
    let phaseT = 0;
    let round = 0;
    let kind = 'hiss';
    let correct = 0;
    let mistakes = 0;
    let hp = TUNING.HP;
    let answered = false;
    let lastResult = null;
    let resultT = 0;
    let hurt = 0;
    let enemyRecoil = 0;
    let flash = 0;
    let catW = 128;
    let catH = 118;
    let shakeT = 0;
    /* v12: 연출용 연속 정확 카운트(점수·판정에는 관여하지 않는다) */
    let streak = 0;
    let bestStreak = 0;
    let hitFx = null;

    function layout() {
      const img = setup.image;
      catW = 96;
      catH = img ? catW * (img.height / img.width) : 130;
    }

    function nextRound() {
      round += 1;
      if (round > TUNING.ROUNDS || hp <= 0) {
        finishNow();
        return;
      }
      kind = Math.random() < 0.5 ? 'hiss' : 'paw';
      phase = 'idle';
      phaseT = 0;
      answered = false;
      lastResult = null;
    }

    function answer(zone) {
      if (done || answered || phase === 'idle' || phase === 'resolve') return;
      answered = true;
      const want = kind === 'hiss' ? 'guard' : 'counter';
      const labels = { guard: '가드', counter: '반격' };
      if (zone === want) {
        correct += 1;
        lastResult = { ok: true, text: kind === 'hiss' ? '막았다!' : '받아쳤다!' };
        host.audio.play(kind === 'hiss' ? 'success' : 'great');
        U.vibrate(kind === 'hiss' ? 14 : [12, 18, 20]);
        host.burst(W / 2, 300, { count: 12, colors: ['#f0c268', '#e0703c', '#fff3d6'], maxSpeed: 150 });
        enemyRecoil = 0.4;
        /* v12: 발바닥 임팩트 스탬프 + 별·스파크 + 대사·표정 + 히트스톱
           (판정·라운드·점수는 그대로, 연출만 더한다) */
        streak += 1;
        bestStreak = Math.max(bestStreak, streak);
        const ix = kind === 'hiss' ? W / 2 - 20 : W / 2 + 24;
        const iy = kind === 'hiss' ? 340 : 322;
        hitFx = { x: ix, y: iy, life: 0, max: 0.3, rot: kind === 'hiss' ? -0.3 : 0.35 };
        host.burst(ix, iy, {
          count: 9,
          colors: ['#ffd27a', '#fff3d6', '#e0703c', '#c9584b'],
          maxSpeed: 190,
          shape: 'star',
          minSize: 2.4,
          maxSize: 5.4,
          grav: 90
        });
        host.bubble(W / 2 + (kind === 'hiss' ? -54 : 54), 236, kind === 'hiss' ? '냥냥!' : '파바박!', { max: 0.7, size: 13 });
        host.emote(streak >= 3 ? 'proud' : 'joy', kind === 'hiss' ? W / 2 + 96 : W / 2 - 96, 430, { r: 14, max: 0.7 });
        if (streak >= 3) {
          host.bubble(W / 2, 200, '필살 솜방망이!', { max: 1.0, size: 14 });
          host.audio.pop(Math.min(4, streak));
        }
        host.slowmo(0.4, 90);
        phase = 'resolve';
        phaseT = 0;
      } else {
        mistakes += 1;
        hp -= 1;
        streak = 0;
        flash = 0.22;
        shakeT = 0.3;
        lastResult = { ok: false, text: `${labels[zone]}는 빈틈이었어!` };
        host.audio.play('fail');
        U.vibrate([20, 30, 24]);
        host.popText(W / 2, 430, '아야!', '#c9584b', 17);
        host.emote('pain', W / 2 + 34, 424, { r: 14, max: 0.75 });
        phase = 'resolve';
        phaseT = 0;
      }
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (correct >= g.min) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { correct, mistakes, hp, rounds: TUNING.ROUNDS });
    }

    const game = {
      get stats() {
        return { t, round, correct, mistakes, hp, phase, kind, done };
      },
      start() {
        layout();
        host.tip('하악질이면 왼쪽 가드 · 앞발을 들면 오른쪽 반격!', 3600);
        nextRound();
      },
      update(dt) {
        t += dt;
        if (done) return;
        phaseT += dt;
        if (hurt > 0) hurt -= dt;
        if (enemyRecoil > 0) enemyRecoil -= dt;
        if (flash > 0) flash -= dt;
        if (shakeT > 0) shakeT -= dt;
        if (hitFx) {
          hitFx.life += dt;
          if (hitFx.life >= hitFx.max) hitFx = null;
        }

        if (phase === 'idle' && phaseT >= TUNING.IDLE) {
          phase = 'tell';
          phaseT = 0;
          host.audio.play(kind === 'hiss' ? 'hiss' : 'whoosh');
        } else if (phase === 'tell') {
          /* 예비 동작 중 남은 시간이 0.35초 미만이면 '지금!' 표시 */
          if (phaseT >= TUNING.TELL) {
            if (!answered) {
              mistakes += 1;
              hp -= 1;
              flash = 0.22;
              shakeT = 0.3;
              lastResult = { ok: false, text: kind === 'hiss' ? '가드가 늦었다!' : '빈틈을 놓쳤다!' };
              host.audio.play('fail');
              U.vibrate(24);
            }
            phase = 'resolve';
            phaseT = 0;
          }
        } else if (phase === 'resolve' && phaseT >= TUNING.RESOLVE) {
          if (hp <= 0 || round >= TUNING.ROUNDS) finishNow();
          else nextRound();
        }
        if (t > 16 && !done) finishNow();
      },
      down(p) {
        if (done) return;
        answer(p.x < W / 2 ? 'guard' : 'counter');
      },
      draw(c) {
        /* 배경 */
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.92);
          const g = c.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, 'rgba(30,30,50,0.35)');
          g.addColorStop(0.5, 'rgba(30,30,50,0.08)');
          g.addColorStop(1, 'rgba(20,18,24,0.5)');
          c.fillStyle = g;
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#4a5568', '#232a36');
        }

        /* 상대 고양이 — 왼쪽에 서서 오른쪽(플레이어 쪽)을 향한다 */
        const tellK = phase === 'tell' ? U.clamp(phaseT / TUNING.TELL, 0, 1) : 0;
        const enX = W / 2 - 34;
        const enY = 252 + (enemyRecoil > 0 ? -26 * (enemyRecoil / 0.4) : 0);
        c.save();
        c.translate(enX, enY);
        if (kind === 'hiss' && phase === 'tell') {
          c.rotate(Math.sin(t * 40) * 0.03);
          c.scale(1 + tellK * 0.07, 1 + tellK * 0.07);
        } else if (kind === 'paw' && phase === 'tell') {
          c.rotate(-0.1 * tellK);
        }
        c.scale(-1, 1);
        const rival = setup.sprites && setup.sprites.rival;
        if (rival) {
          const rw = catW * 1.5;
          const rh = rw * (rival.height / rival.width);
          c.drawImage(rival, -rw / 2, -rh / 2, rw, rh);
        } else {
          c.filter = 'saturate(0.55) brightness(0.72)';
          if (setup.image) c.drawImage(setup.image, -catW / 2, -catH / 2, catW, catH);
          else {
            c.fillStyle = '#6a6a74';
            c.beginPath();
            c.ellipse(0, 0, catW * 0.36, catH * 0.4, 0, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();

        /* 상대 이름표 */
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.85)';
        U.roundRect(c, enX - 52, 136, 104, 26, 13);
        c.fill();
        c.fillStyle = '#3d322c';
        c.font = '800 12px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText('골목 대장', enX, 154);
        c.restore();

        /* 예비 동작 표시 */
        if (phase === 'tell' || phase === 'idle') {
          const show = phase === 'tell';
          const label = kind === 'hiss' ? '하악질!' : '앞발 들기!';
          const color = kind === 'hiss' ? '#c9584b' : '#d9a441';
          const hint = kind === 'hiss' ? '← 가드' : '반격 →';
          if (show) {
            c.save();
            c.globalAlpha = U.clamp(phaseT * 4, 0, 1);
            const wob = 1 + Math.sin(t * 18) * 0.03;
            c.translate(enX, 372);
            c.scale(wob, wob);
            c.fillStyle = 'rgba(255,252,246,0.95)';
            U.roundRect(c, -66, -22, 132, 44, 22);
            c.fill();
            c.strokeStyle = color;
            c.lineWidth = 3;
            U.roundRect(c, -66, -22, 132, 44, 22);
            c.stroke();
            c.fillStyle = color;
            c.font = '900 16px "Pretendard", sans-serif';
            c.textAlign = 'center';
            c.fillText(label, 0, 0);
            c.font = '800 11px "Pretendard", sans-serif';
            c.fillStyle = '#5f5148';
            c.fillText(hint, 0, 15);
            /* 남은 시간 게이지 */
            const left = 1 - phaseT / TUNING.TELL;
            c.fillStyle = 'rgba(61,50,44,0.15)';
            U.roundRect(c, -50, 24, 100, 5, 3);
            c.fill();
            c.fillStyle = color;
            U.roundRect(c, -50, 24, Math.max(3, 100 * left), 5, 3);
            c.fill();
            c.restore();
          }
        }

        /* 플레이어 고양이 — 오른쪽에 서서 왼쪽(상대 쪽)을 향한다 */
        c.save();
        c.translate(W / 2 + 34, 470);
        const hurtWob = flash > 0 ? Math.sin(t * 50) * 0.08 * (flash / 0.22) : Math.sin(t * 2.4) * 0.015;
        c.rotate(hurtWob);
        const pFace = CM.facing ? CM.facing.flipFor(setup, -1) : 1; // 상대 고양이(왼쪽)를 향함
        c.scale(pFace, 1);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH / 2, catW, catH);
        else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, 0, catW * 0.36, catH * 0.4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        /* 결과 문구 */
        if (lastResult && (phase === 'resolve' || resultT > 0)) {          c.save();
          c.font = '900 18px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.lineWidth = 5;
          c.strokeStyle = 'rgba(255,252,246,0.92)';
          c.strokeText(lastResult.text, W / 2, 404);
          c.fillStyle = lastResult.ok ? '#3f5c33' : '#a44638';
          c.fillText(lastResult.text, W / 2, 404);
          c.restore();
        }

        /* v12: 솜방망이 발바닥 임팩트 스탬프 */
        if (hitFx) {
          const k = hitFx.life / hitFx.max;
          const pop = k < 0.25 ? 0.7 + (k / 0.25) * 0.55 : 1.25 - Math.min(0.25, (k - 0.25) * 0.6);
          const a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
          const s = 22 * pop;
          c.save();
          c.globalAlpha = Math.max(0, a * 0.92);
          c.translate(hitFx.x, hitFx.y);
          c.rotate(hitFx.rot);
          c.fillStyle = 'rgba(255, 248, 236, 0.96)';
          c.strokeStyle = 'rgba(224, 112, 60, 0.85)';
          c.lineWidth = 2.2;
          c.beginPath();
          c.ellipse(0, s * 0.2, s * 0.44, s * 0.36, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          [-0.44, -0.16, 0.16, 0.44].forEach((dx, i) => {
            const rr = i === 0 || i === 3 ? 0.12 : 0.15;
            c.beginPath();
            c.ellipse(dx * s, -s * 0.34, s * rr, s * rr * 1.25, dx * 0.6, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          });
          c.restore();
        }

        /* 하트 (체력) */
        c.save();
        c.textAlign = 'left';
        for (let i = 0; i < TUNING.HP; i++) {
          c.font = '700 17px sans-serif';
          c.fillStyle = i < hp ? '#e0703c' : 'rgba(255,252,246,0.28)';
          c.fillText('♥', 28 + i * 21, 88);
        }
        c.textAlign = 'right';
        c.fillStyle = '#fff6ea';
        c.font = '800 12px "Pretendard", sans-serif';
        c.fillText(`${Math.min(round, TUNING.ROUNDS)} / ${TUNING.ROUNDS} 라운드`, W - 28, 86);
        c.restore();

        /* 존 */
        const zones = [
          { x: W * 0.25, label: '가드', icon: '🛡', want: 'guard', hot: kind === 'hiss' },
          { x: W * 0.75, label: '반격', icon: '🐾', want: 'counter', hot: kind === 'paw' }
        ];
        zones.forEach((z) => {
          const active = phase === 'tell';
          const chosen = lastResult && phase === 'resolve' && ((z.want === 'guard' && lastResult.ok && kind === 'hiss') || (z.want === 'counter' && lastResult.ok && kind === 'paw'));
          c.save();
          c.globalAlpha = active ? 1 : 0.8;
          c.fillStyle = chosen ? 'rgba(109,138,92,0.9)' : 'rgba(255,252,246,0.78)';
          U.roundRect(c, z.x - 72, 552, 144, 62, 20);
          c.fill();
          c.strokeStyle = active && z.hot ? 'rgba(224,112,60,0.95)' : 'rgba(120,96,74,0.4)';
          c.lineWidth = active && z.hot ? 3 : 1.6;
          U.roundRect(c, z.x - 72, 552, 144, 62, 20);
          c.stroke();
          c.textAlign = 'center';
          c.fillStyle = '#5f5148';
          c.font = '800 22px sans-serif';
          c.fillText(z.icon, z.x, 580);
          c.font = '900 13px "Pretendard", sans-serif';
          c.fillText(z.label, z.x, 602);
          c.restore();
        });

        /* 피격 플래시 — 은은하게 */
        if (flash > 0) {
          c.save();
          c.globalAlpha = flash * 0.35;
          c.fillStyle = '#c9584b';
          c.fillRect(0, 0, W, H);
          c.restore();
        }

        host.drawTimer(U.clamp(1 - t / 16, 0, 1), '#c98d5c', 104);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.punch = create;
  CM.games.punch.TUNING = TUNING;
})();
