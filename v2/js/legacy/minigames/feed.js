/* minigames/feed.js — 밥그릇 채우기 (드래그)
   사료 봉투를 집어 그릇 위로 끌어오면 사료가 쏟아진다. 손을 떼면 급식.
   - 시작하면 손가락 가이드가 봉투 → 그릇으로 움직이며 끌 곳을 알려준다
   - 그릇 위 적정량 띠에 채워지면 띠가 초록으로 빛난다
   - 360x640 논리 좌표 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    TARGET_MIN: 52,
    TARGET_MAX: 68,
    POUR_RATE: 42,
    PERFECT: 7,
    GOOD: 15,
    OK: 24,
    GRAB_RADIUS: 78
  };

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    const bowl = { x: W / 2, y: 486, rx: 88, ry: 30 };
    const bagHome = { x: W - 62, y: 556 };
    const bag = { x: bagHome.x, y: bagHome.y, held: false, tilt: 0 };
    let fill = 0;
    let pouring = false;
    let served = false;
    let t = 0;
    let done = false;
    let catMood = 'wait';
    let catW = 118;
    let catH = 128;
    let poured = 0;
    let guideT = 0;
    let nudge = 0;
    let inBandGlow = 0;

    const targetCenter = (TUNING.TARGET_MIN + TUNING.TARGET_MAX) / 2;

    function layout() {
      const img = setup.image;
      catW = 118;
      catH = img ? catW * (img.height / img.width) : 128;
    }

    function overBowl(p) {
      return (
        Math.abs(p.x - bowl.x) < bowl.rx + 10 &&
        p.y > bowl.y - 76 &&
        p.y < bowl.y + 40
      );
    }

    function serve(force) {
      if (served || done) return;
      if (poured <= 0.2 && !force) {
        // 붓지 않고 손을 뗀 경우 그냥 돌려보낸다
        bag.x = bagHome.x;
        bag.y = bagHome.y;
        bag.held = false;
        pouring = false;
        return;
      }
      pouring = false;
      bag.held = false;
      served = true;
      const diff = Math.abs(fill - targetCenter);
      let grade = '실패';
      let line = '';
      if (fill <= 2) {
        grade = '실패';
        line = '그릇이 텅 비었다…';
      } else if (diff <= TUNING.PERFECT) {
        grade = '대성공';
        line = '딱 알맞은 한 그릇!';
      } else if (diff <= TUNING.GOOD) {
        grade = '성공';
        line = '냠냠, 좋은 양이야';
      } else if (diff <= TUNING.OK) {
        grade = '아쉬움';
        line = fill > targetCenter ? '조금 많았지만 먹긴 했다' : '조금 모자랐다';
      } else {
        grade = '실패';
        line = fill > targetCenter ? '사료가 넘쳐 흘렀다' : '한참 모자랐다';
      }
      host.audio.play(grade === '실패' ? 'fail' : 'success');
      host.popText(bowl.x, bowl.y - 60, line, grade === '실패' ? '#8b7a6c' : '#c9532a', 15);
      if (grade !== '실패') {
        host.burst(bowl.x, bowl.y - 12, { count: 14, colors: ['#e0b070', '#f0c268', '#f6e2b8'] });
        U.heartBurst(4);
      }
      catMood = fill >= targetCenter ? 'full' : 'hungry';
      setTimeout(() => {
        if (done) return;
        done = true;
        host.finish(grade, { fill: Math.round(fill), target: targetCenter, served: true });
      }, 950);
    }

    function drawBag(c) {
      // 사료 봉투 (끌고 있을 때는 손가락보다 위에 떠서 붓는 모습)
      const drawY = bag.held ? bag.y - 92 : bag.y;
      c.save();
      c.translate(bag.x, drawY);
      c.rotate(bag.held ? -0.42 : 0);
      const bob = bag.held ? 0 : Math.sin(t * 2.6) * 2;
      c.translate(0, bob);
      // 그림자
      c.fillStyle = 'rgba(70,52,38,0.16)';
      c.beginPath();
      c.ellipse(0, 42, 34, 8, 0, 0, Math.PI * 2);
      c.fill();
      // 봉투 몸통
      c.fillStyle = '#e8d3ae';
      c.strokeStyle = '#b99b6f';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-30, -34);
      c.lineTo(30, -34);
      c.lineTo(34, 36);
      c.quadraticCurveTo(0, 44, -34, 36);
      c.closePath();
      c.fill();
      c.stroke();
      // 접힌 윗면
      c.fillStyle = '#f2e2c4';
      c.beginPath();
      c.moveTo(-30, -34);
      c.lineTo(-22, -46);
      c.lineTo(22, -46);
      c.lineTo(30, -34);
      c.closePath();
      c.fill();
      c.stroke();
      // 라벨
      c.fillStyle = '#fffdf6';
      c.beginPath();
      c.ellipse(0, -4, 20, 15, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#c58b3a';
      c.font = '800 15px "Pretendard", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('🐾', 0, -3);
      c.fillStyle = '#8a6a3f';
      c.font = '800 9px "Pretendard", sans-serif';
      c.fillText('사료', 0, 18);
      c.restore();
    }

    function drawGuide(c) {
      if (bag.held || served) return;
      const k = (t % 3.4) / 3.4;
      const fade = t < 9 ? 1 : Math.max(0, 1 - (t - 9) / 3);
      if (fade <= 0) return;
      c.save();
      c.globalAlpha = 0.85 * fade;
      // 점선 경로
      c.strokeStyle = 'rgba(224,112,60,0.55)';
      c.lineWidth = 2.5;
      c.setLineDash([6, 7]);
      c.beginPath();
      c.moveTo(bagHome.x - 16, bagHome.y - 46);
      c.quadraticCurveTo(W / 2 + 40, 400, bowl.x + 12, bowl.y - 54);
      c.stroke();
      c.setLineDash([]);
      // 움직이는 손가락
      const gx = U.lerp(bagHome.x - 16, bowl.x + 12, k);
      const gy = U.lerp(bagHome.y - 46, bowl.y - 54, k) - Math.sin(k * Math.PI) * 46;
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.beginPath();
      c.arc(gx, gy, 17, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(224,112,60,0.9)';
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = '#e0703c';
      c.font = '700 17px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('👆', gx, gy + 1);
      c.restore();
      if (nudge > 0) {
        c.save();
        c.globalAlpha = nudge;
        c.strokeStyle = '#e0703c';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(bagHome.x, bagHome.y, TUNING.GRAB_RADIUS * (0.85 + 0.15 * Math.sin(t * 8)), 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }

    const game = {
      /* QA·검증용 읽기 훅 — 진행도까지 알려 준다(게임 동작에는 영향 없음) */
      get stats() {
        return {
          t: Math.round(t * 100) / 100,
          fill: Math.round(fill * 10) / 10,
          poured: Math.round(poured * 100) / 100,
          held: bag.held,
          pouring,
          served,
          done,
          bag: { x: Math.round(bag.x), y: Math.round(bag.y) },
          bowl: { x: bowl.x, y: bowl.y, rx: bowl.rx, ry: bowl.ry },
        };
      },
      start() {
        layout();
        host.tip('사료 봉투를 그릇 위로 끌어다 놓고, 손을 떼면 급식!', 3200);
      },
      update(dt) {
        t += dt;
        guideT += dt;
        // 드래그 중 포인터가 사라졌는데 held 가 남아 있으면(일부 웹뷰의 pointerup 누락) 안전하게 급식 처리
        if (bag.held && host.state && host.state.pointer && !host.state.pointer.down) {
          serve(true);
        }
        // 시간 초과: 아무것도 붓지 않았어도 반드시 결과로 빠져나간다(이전엔 serve() 조기 반환으로 무한 대기=멈춤)
        if (!served && t >= TUNING.DURATION) serve(true);
        if (nudge > 0) nudge = Math.max(0, nudge - dt * 0.8);
        const inBand = fill >= TUNING.TARGET_MIN && fill <= TUNING.TARGET_MAX;
        inBandGlow = U.lerp(inBandGlow, inBand ? 1 : 0, Math.min(1, dt * 8));
        if (pouring && !served) {
          fill = U.clamp(fill + TUNING.POUR_RATE * dt, 0, 100);
          poured += dt;
          // 봉투 입구에서 그릇으로 떨어지는 알갱이
          if (Math.random() < 0.75 && fill < 100) {
            host.burst(bag.x + U.rand(-6, 6), bag.y - 80, {
              count: 1,
              colors: ['#d9a441', '#e8c07a', '#c08c33'],
              minSpeed: 20,
              maxSpeed: 60,
              minSize: 1.6,
              maxSize: 3.4,
              grav: 620
            });
          }
          if (Math.random() < 0.16) host.audio.play('pour');
        }
      },
      down(p) {
        if (served) return;
        // 모바일 손가락 오차 보정(hitPadding 18) — 봉투 주변을 살짝 벗어나도 집힌다
        if (Math.hypot(p.x - bag.x, p.y - bag.y) < TUNING.GRAB_RADIUS + 18) {
          bag.held = true;
          host.audio.play('click');
          U.vibrate(10);
        } else {
          // 봉투를 잡으라고 알려준다
          nudge = 1;
          host.popText(W / 2, bowl.y - 96, '아래 사료 봉투를 끌어오세요', '#c9532a', 13);
        }
      },
      move(p) {
        if (served || !bag.held) return;
        bag.x = U.clamp(p.x, 40, W - 40);
        bag.y = U.clamp(p.y, 250, H - 46);
        pouring = overBowl({ x: bag.x, y: bag.y });
      },
      up() {
        if (served) return;
        if (bag.held) serve();
        bag.held = false;
        pouring = false;
      },
      draw(c) {
        if (setup.bg) host.drawCoverImage(setup.bg, 0.5);
        host.wash('rgba(251,245,234,0.32)', 'rgba(239,224,201,0.72)');

        // 고양이 (그릇 뒤)
        const catY = 412;
        c.save();
        c.translate(W / 2, catY);
        c.translate(0, Math.sin(t * 2.4) * 3);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH, catW, catH);
        else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, -catH / 2, catW * 0.4, catH * 0.4, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        // 말풍선
        c.save();
        c.font = '800 12px "Pretendard", sans-serif';
        c.textAlign = 'center';
        const msg = served
          ? catMood === 'full'
            ? '냠냠!'
            : '더 줘…'
          : fill > TUNING.TARGET_MAX + 6
          ? '너무 많아!'
          : fill >= TUNING.TARGET_MIN && fill <= TUNING.TARGET_MAX
          ? '딱 좋아!'
          : '밥 주세요';
        const tw = c.measureText(msg).width + 24;
        c.fillStyle = 'rgba(255,252,246,0.95)';
        U.roundRect(c, W / 2 - tw / 2, 236, tw, 30, 15);
        c.fill();
        c.fillStyle = fill >= TUNING.TARGET_MIN && fill <= TUNING.TARGET_MAX ? '#4d6940' : '#5f5148';
        c.fillText(msg, W / 2, 256);
        c.restore();

        // ---- 그릇 ----
        c.save();
        c.fillStyle = 'rgba(80,60,44,0.16)';
        c.beginPath();
        c.ellipse(bowl.x, bowl.y + 26, bowl.rx * 0.98, 11, 0, 0, Math.PI * 2);
        c.fill();

        // 적정량 가로 띠 (그릇 위 두 줄 사이가 정답)
        const rimY = bowl.y - 6;
        const lineMin = rimY - 24;
        const lineMax = rimY - 46;
        c.save();
        c.globalAlpha = 0.55 + inBandGlow * 0.45;
        c.fillStyle = `rgba(109,138,92,${0.16 + inBandGlow * 0.18})`;
        U.roundRect(c, bowl.x - bowl.rx * 0.88, lineMax, bowl.rx * 1.76, lineMin - lineMax, 8);
        c.fill();
        c.strokeStyle = '#6d8a5c';
        c.lineWidth = 2;
        c.setLineDash([7, 6]);
        c.beginPath();
        c.moveTo(bowl.x - bowl.rx * 0.88, lineMin);
        c.lineTo(bowl.x + bowl.rx * 0.88, lineMin);
        c.moveTo(bowl.x - bowl.rx * 0.88, lineMax);
        c.lineTo(bowl.x + bowl.rx * 0.88, lineMax);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = '#4d6940';
        c.font = '800 10px "Pretendard", sans-serif';
        c.textAlign = 'left';
        c.fillText('적정량', bowl.x + bowl.rx * 0.9, lineMax + 8);
        c.restore();

        // 그릇 입구(뒤) + 안쪽 그림자
        c.fillStyle = '#e9dcc7';
        c.strokeStyle = '#c9b9a3';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(bowl.x, bowl.y - 6, bowl.rx, bowl.ry, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#dccdb5';
        c.beginPath();
        c.ellipse(bowl.x, bowl.y - 4, bowl.rx * 0.88, bowl.ry * 0.82, 0, 0, Math.PI * 2);
        c.fill();

        // 사료 더미 (입구 위로 솟는 모양)
        const pileH = (fill / 100) * 64;
        if (pileH > 1) {
          const moundBottom = bowl.y + 4;
          const moundTop = bowl.y - 14 - pileH;
          c.fillStyle = '#d9a441';
          c.beginPath();
          c.moveTo(bowl.x - bowl.rx * 0.8, moundBottom);
          c.quadraticCurveTo(bowl.x - bowl.rx * 0.72, moundTop + pileH * 0.35, bowl.x, moundTop);
          c.quadraticCurveTo(bowl.x + bowl.rx * 0.72, moundTop + pileH * 0.35, bowl.x + bowl.rx * 0.8, moundBottom);
          c.closePath();
          c.fill();
          // 알갱이 질감
          c.fillStyle = 'rgba(192,140,51,0.85)';
          for (let i = 0; i < 22; i++) {
            const r1 = ((i * 37) % 100) / 100;
            const r2 = ((i * 53) % 100) / 100;
            const px = bowl.x + (r1 - 0.5) * bowl.rx * 1.4;
            const py = moundTop + 4 + r2 * Math.max(4, pileH * 0.85);
            c.beginPath();
            c.arc(px, py, 1.9, 0, Math.PI * 2);
            c.fill();
          }
          // 봉우리 하이라이트
          c.fillStyle = 'rgba(255,225,160,0.5)';
          c.beginPath();
          c.ellipse(bowl.x - bowl.rx * 0.18, moundTop + pileH * 0.35, bowl.rx * 0.28, Math.max(4, pileH * 0.18), -0.3, 0, Math.PI * 2);
          c.fill();
        }

        // 그릇 앞면(입구 앞쪽) + 테두리
        c.fillStyle = '#f7efe0';
        c.beginPath();
        c.ellipse(bowl.x, bowl.y - 6, bowl.rx, bowl.ry, 0, 0, Math.PI);
        c.fill();
        c.strokeStyle = inBandGlow > 0.05 ? `rgba(109,138,92,${0.55 + inBandGlow * 0.45})` : '#c9b9a3';
        c.lineWidth = 3.2 + inBandGlow * 2;
        c.beginPath();
        c.ellipse(bowl.x, bowl.y - 6, bowl.rx, bowl.ry, 0, 0.05, Math.PI - 0.05);
        c.stroke();
        // 그릇 몸통
        c.fillStyle = 'rgba(239,228,210,0.95)';
        c.beginPath();
        c.ellipse(bowl.x, bowl.y + 2, bowl.rx * 0.98, bowl.ry * 1.1, 0, 0.08, Math.PI - 0.08);
        c.fill();
        c.strokeStyle = '#c9b9a3';
        c.lineWidth = 2.5;
        c.stroke();

        // 적정량 띠 (그릇 안쪽)
        c.save();
        c.globalAlpha = 0.35 + inBandGlow * 0.5;
        c.strokeStyle = '#6d8a5c';
        c.lineWidth = 2;
        c.setLineDash([5, 5]);
        c.beginPath();
        c.ellipse(bowl.x, bowl.y - 6, bowl.rx * 0.94, bowl.ry * 0.94, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
        c.restore();

        // 봉투 + 가이드
        drawBag(c);
        drawGuide(c);

        // 상단 안내 바
        c.save();
        c.fillStyle = 'rgba(255,252,246,0.85)';
        U.roundRect(c, 24, 74, W - 48, 20, 10);
        c.fill();
        c.fillStyle = '#5f5148';
        c.font = '800 11px "Pretendard", sans-serif';
        c.textAlign = 'center';
        c.fillText(poured > 0 ? '그릇 위에서 붓고 있어요' : '사료 봉투를 잡아 그릇으로 끌어오세요', W / 2, 88);
        c.restore();

        host.drawTimer(1 - t / TUNING.DURATION, '#d9a441', 104);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.feed = create;
  CM.games.feed.TUNING = TUNING;
})();
