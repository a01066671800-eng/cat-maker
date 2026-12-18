/* minigames/suckle.js — 쭙쭙이 / 꾹꾹이 (아기 시절 · 양손 탭)
   화면 아래 좌·우 발바닥 패드를 양손 엄지로 번갈아 꾹꾹 누른다.
   - 박자에 맞춰 누르면 찰떡 보너스, 좌↔우를 번갈아 누르면 콤보 보너스
   - 누를 때마다 아기 고양이가 좌/우로 확 기울며 꾸욱 눌리는 스쿼시&틸트
   - 누른 발바닥·고양이 주변에 핑크 발바닥 도장 · 우유방울 · 하트 · 확산 링 파동
   - 좌우 교대 콤보가 쌓일수록 '골골골~'/'꾸욱!' 텍스트, 게이지 반짝임, 진동·흔들림이 커진다 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const TUNING = {
    DURATION: 12,
    BEAT: 0.92,
    WINDOW: 0.24, // 박자 판정 ±초
    GAIN_ON_BEAT: 9,
    GAIN_OFF_BEAT: 4.5,
    GAIN_ALT: 1.15,
    GAIN_SAME: 0.7,
    GRADE: [
      { min: 80, title: '대성공' },
      { min: 58, title: '성공' },
      { min: 36, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  const PAD = [
    { cx: 96, cy: 574, w: 150, h: 104, label: '왼발' },
    { cx: 264, cy: 574, w: 150, h: 104, label: '오른발' }
  ];

  const PINK = ['#ff8fa3', '#ff6f91', '#ffb3c1', '#ff9db0'];
  const MILK = ['#fffdf6', '#fff6e0', '#f2f8ff'];
  const HEART = ['#ff6f91', '#ff8fa3', '#ff4d7d', '#ffa6b8'];
  const GOLD = ['#f0c268', '#ffe08a', '#ffd34d'];

  /* ---- 커스텀 파티클 그리기 도우미 ---- */
  function drawPawStamp(c, x, y, size, rot, alpha, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    /* 볼록한 발바닥 중심 */
    c.beginPath();
    c.ellipse(0, size * 0.2, size * 0.4, size * 0.33, 0, 0, Math.PI * 2);
    c.fill();
    /* 발가락 네 개 */
    const toes = [
      [-0.43, -0.08, -0.35],
      [-0.16, -0.38, -0.12],
      [0.16, -0.38, 0.12],
      [0.43, -0.08, 0.35]
    ];
    toes.forEach(([dx, dy, rr]) => {
      c.beginPath();
      c.ellipse(dx * size, dy * size, size * 0.15, size * 0.2, rr, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  }

  function drawMilkDrop(c, x, y, r, rot, alpha, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -r * 1.65);
    c.bezierCurveTo(r * 0.95, -r * 0.4, r, r * 0.25, 0, r);
    c.bezierCurveTo(-r, r * 0.25, -r * 0.95, -r * 0.4, 0, -r * 1.65);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.beginPath();
    c.arc(-r * 0.3, -r * 0.15, r * 0.26, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawHeart(c, x, y, s, rot, alpha, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0.42);
    c.bezierCurveTo(-0.95, -0.28, -0.5, -1.05, 0, -0.46);
    c.bezierCurveTo(0.5, -1.05, 0.95, -0.28, 0, 0.42);
    c.fill();
    c.restore();
  }

  function drawSpark(c, x, y, r, rot, alpha, color) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const b = a + Math.PI / 4;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.lineTo(Math.cos(b) * r * 0.3, Math.sin(b) * r * 0.3);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function create(host, setup) {
    const ctx = host.ctx;
    const W = host.W;
    const H = host.H;

    let t = 0;
    let done = false;
    let gauge = 0;
    let combo = 0;
    let best = 0;
    let lastSide = -1;
    let beatsHit = 0;
    let taps = 0;
    let catW = 170;
    let catH = 150;
    let knead = [0, 0]; // 왼발/오른발 누르는 정도
    let beatPhase = 0;

    /* 스쿼시 & 틸트 스프링 */
    const CAT_Y = 388; // 고양이 발(회전 피벗)
    let tilt = 0; // 라디안, - = 왼쪽 기울임 / + = 오른쪽 기울임
    let tiltVel = 0;
    let squash = 0; // 0..1.3 눌림 정도

    /* 연출 상태 */
    let gaugePulse = 0;
    let comboPop = 0;
    let bowlRipple = 0;
    let fx = []; // ring · paw · milk · heart · spark
    let floaters = []; // 커지는 플로팅 텍스트

    function layout() {
      const img = setup.image;
      catW = 176;
      catH = img ? catW * (img.height / img.width) : 150;
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (const g of TUNING.GRADE) {
        if (gauge >= g.min) {
          grade = g.title;
          break;
        }
      }
      host.finish(grade, { gauge: Math.round(gauge), taps, beatsHit, bestCombo: best });
    }

    function sideOf(p) {
      for (let i = 0; i < PAD.length; i++) {
        const pad = PAD[i];
        if (Math.abs(p.x - pad.cx) <= pad.w / 2 && Math.abs(p.y - pad.cy) <= pad.h / 2) return i;
      }
      return -1;
    }

    function spawnHeart(ox, oy) {
      const fromCat = ox == null;
      const x = fromCat ? W / 2 + U.rand(-62, 62) : ox + U.rand(-20, 20);
      const y = fromCat ? 286 + U.rand(-62, 28) : oy;
      fx.push({
        kind: 'heart',
        x,
        y,
        vy: U.rand(-74, -38) * (1 + Math.min(0.5, combo * 0.03)),
        phase: U.rand(0, 6.28),
        rot: U.rand(-0.45, 0.45),
        size: U.rand(9, 16) + Math.min(8, combo * 0.6),
        color: U.pick(HEART),
        life: 0,
        max: U.rand(0.7, 1.15)
      });
    }

    function spawnPressFx(side, p, onBeat, alt) {
      const pad = PAD[side];
      const px = p && typeof p.x === 'number' ? U.clamp(p.x, 16, W - 16) : pad.cx;
      const py = p && typeof p.y === 'number' ? U.clamp(p.y, 16, H - 16) : pad.cy - 8;
      const power = 1 + Math.min(0.75, combo * 0.055);

      /* 1) 확산 링 파동 — 누른 발바닥 + 고양이 무대 */
      fx.push({ kind: 'ring', x: px, y: py, r0: 16, r1: (98 + combo * 3) * power, lw: 8, color: '#ff8fa3', life: 0, max: 0.58 });
      fx.push({ kind: 'ring', x: px, y: py, r0: 10, r1: (68 + combo * 2) * power, lw: 4, color: '#fff3d6', life: 0, max: 0.44 });
      fx.push({
        kind: 'ring', x: W / 2, y: 286, r0: 62, r1: (134 + combo * 4) * power,
        lw: onBeat ? 7 : 4, color: alt ? '#ffb3c1' : '#ffe3b0', life: 0, max: 0.62
      });

      /* 2) 핑크 발바닥 도장 — 누른 자리에 크게 + 고양이 주변에 여러 개 */
      fx.push({
        kind: 'paw', x: px, y: py - 4, vx: 0, vy: -18,
        rot: side === 0 ? -0.32 : 0.32, vr: side === 0 ? -0.25 : 0.25,
        size: 44 + Math.min(18, combo * 1.4), color: U.pick(PINK), life: 0, max: 0.82
      });
      const nPaw = (onBeat ? 3 : 2) + Math.min(4, Math.floor(combo / 2));
      for (let i = 0; i < nPaw; i++) {
        const a = U.rand(0, Math.PI * 2);
        const rad = U.rand(70, 122);
        const x = U.clamp(W / 2 + Math.cos(a) * rad, 18, W - 18);
        const y = U.clamp(286 + Math.sin(a) * rad * 0.8, 122, 422);
        fx.push({
          kind: 'paw', x, y,
          vx: Math.cos(a) * 26, vy: Math.sin(a) * 20 - 10,
          vr: U.rand(-1.2, 1.2), rot: U.rand(-0.8, 0.8),
          size: U.rand(15, 24) * (1 + Math.min(0.5, combo * 0.03)),
          color: U.pick(PINK), life: 0, max: U.rand(0.5, 0.8)
        });
      }

      /* 3) 우유방울 — 누른 자리 · 고양이 주변 · 우유그릇에서 튀어 오른다 */
      const nMilk = (onBeat ? 10 : 6) + Math.min(10, combo);
      for (let i = 0; i < nMilk; i++) {
        const fromCat = i % 3 === 0;
        const ox = fromCat ? W / 2 + U.rand(-42, 42) : px + U.rand(-28, 28);
        const oy = fromCat ? 330 + U.rand(-24, 24) : py - U.rand(4, 24);
        const ang = fromCat ? U.rand(-Math.PI * 0.9, -Math.PI * 0.1) : U.rand(-Math.PI * 0.82, -Math.PI * 0.18);
        const sp = U.rand(90, 190) * power;
        fx.push({
          kind: 'milk', x: ox, y: oy,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 40,
          rot: 0, size: U.rand(2.6, 6.2) * (1 + Math.min(0.5, combo * 0.03)),
          color: U.pick(MILK), life: 0, max: U.rand(0.55, 0.85)
        });
      }
      for (let i = 0; i < 3; i++) {
        fx.push({
          kind: 'milk', x: W / 2 + U.rand(-38, 38), y: 452,
          vx: U.rand(-50, 50), vy: U.rand(-150, -80),
          rot: 0, size: U.rand(2.4, 4.4), color: U.pick(MILK), life: 0, max: U.rand(0.4, 0.6)
        });
      }

      /* 4) 하트 파티클 — 고양이 주변 + 누른 자리 위로 */
      const nHeart = (onBeat ? 4 : 2) + Math.min(6, Math.floor(combo / 2) + (alt ? 1 : 0));
      for (let i = 0; i < nHeart; i++) spawnHeart();
      spawnHeart(px, py - 28);

      /* 5) 게이지 반짝임 스파클 */
      const fillW = Math.max(6, (W - 52) * (gauge / 100));
      const nSpark = 3 + Math.min(7, combo);
      for (let i = 0; i < nSpark; i++) {
        fx.push({
          kind: 'spark', x: 26 + fillW + U.rand(-22, 22), y: U.rand(72, 100),
          vx: U.rand(-34, 34), vy: U.rand(-52, -12), vr: U.rand(-5, 5), rot: U.rand(0, 3),
          size: U.rand(3, 7.5) * (1 + Math.min(0.6, combo * 0.04)),
          color: U.pick(GOLD), life: 0, max: U.rand(0.35, 0.65)
        });
      }
    }

    function press(side, p) {
      taps += 1;
      const onBeat = beatPhase < TUNING.WINDOW || beatPhase > TUNING.BEAT - TUNING.WINDOW;
      const alt = lastSide >= 0 && lastSide !== side;
      const same = lastSide === side;
      let gain = onBeat ? TUNING.GAIN_ON_BEAT : TUNING.GAIN_OFF_BEAT;
      gain *= alt ? TUNING.GAIN_ALT : TUNING.GAIN_SAME;
      if (alt) {
        combo += 1;
        best = Math.max(best, combo);
      } else if (same) {
        combo = Math.max(0, combo - 1);
      }
      if (onBeat) beatsHit += 1;
      gauge = U.clamp(gauge + gain, 0, 100);
      lastSide = side;
      knead[side] = 1;

      /* 스쿼시 & 틸트 — 왼발 → 왼쪽 기울임, 오른발 → 오른쪽 기울임 */
      const dir = side === 0 ? -1 : 1;
      tiltVel += dir * (5.4 + Math.min(3.0, combo * 0.4));
      squash = Math.max(squash, 0.86 + Math.min(0.25, combo * 0.025));
      gaugePulse = 1;
      comboPop = 1;
      bowlRipple = 1;

      /* 플로팅 텍스트 — 교대 콤보가 쌓일수록 커진다. 가운데 텍스트는 한 번에 하나만 */
      floaters = floaters.filter((f) => !f.center);
      let text, color;
      if (alt) {
        const core = combo % 2 === 0 ? '골골골~' : '꾸욱!';
        text = combo >= 4 ? `${core} ${combo}콤보` : core;
        color = onBeat ? '#c2445e' : '#a65a6a';
      } else if (onBeat) {
        text = '꾹! 찰떡';
        color = '#8a6317';
      } else {
        text = same ? '꾹…' : '꾸욱!';
        color = '#8b7a6c';
      }
      const sizeBase = alt ? 15 + Math.min(13, combo * 1.1) : onBeat ? 14 : 12;
      const size = sizeBase + (onBeat ? 2 : 0);
      const milestone = alt && combo >= 5 && combo % 5 === 0 && !done;
      if (!milestone) {
        floaters.push({
          x: W / 2 + (side === 0 ? -26 : 26),
          y: 166,
          vy: -44,
          text,
          color,
          size,
          life: 0,
          max: 0.95,
          center: true
        });
      }
      floaters.push({
        x: PAD[side].cx + U.rand(-8, 8),
        y: PAD[side].cy - 70,
        vy: -36,
        text: alt ? '골골골~' : '꾸욱!',
        color,
        size: Math.max(12, size * 0.6),
        life: 0,
        max: 0.7
      });

      spawnPressFx(side, p, onBeat, alt);

      /* 5콤보마다 한 번씩 크게 터지는 기념 연출 — 가운데 텍스트를 대신한다 */
      if (milestone) {
        floaters.push({
          x: W / 2, y: 152, vy: -24, text: `골골골~ ${combo}콤보!`,
          color: '#d6336c', size: 25, life: 0, max: 1.15, center: true
        });
        for (let i = 0; i < 7; i++) spawnHeart();
        fx.push({ kind: 'ring', x: W / 2, y: 286, r0: 40, r1: 178, lw: 7, color: '#ff6f91', life: 0, max: 0.7 });
      }

      /* v12: 말풍선·표정 스티커 — 콤보에 따라 고양이가 짧게 대답한다(점수·판정 변화 없음) */
      if (milestone) {
        host.bubble(W / 2, 196, '행복해!', { max: 1.1, size: 15 });
        host.emote('love', W / 2 + 64, 240, { r: 16, max: 0.85 });
        host.audio.purrPulse(900);
      } else if (alt && combo >= 3) {
        host.bubble(W / 2, 196, combo % 4 === 0 ? '골골~' : '쪽!', { max: 0.68, size: 13 });
        if (combo % 2 === 0) host.emote('joy', W / 2 - 62, 242, { r: 13, max: 0.6 });
      } else if (onBeat && !same) {
        host.bubble(W / 2, 196, '쪽!', { max: 0.5, size: 12 });
      }

      /* v12: 교대 콤보는 도-레-미-솔-라로 올라가는 짧은 팝, 그 밖에는 기존 소리 */
      if (alt) host.audio.pop(Math.min(4, Math.max(0, combo - 1)));
      else host.audio.play(onBeat ? 'pour' : 'click');

      /* 진동 — 교대 콤보가 쌓일수록 더 길고 또렷하게 */
      const vibLen = Math.round((onBeat ? 14 : 8) + Math.min(28, combo * 2.2));
      if (combo >= 3) U.vibrate([Math.max(6, Math.round(vibLen * 0.45)), 18, vibLen]);
      else U.vibrate(vibLen);

      /* 화면 흔들림 없음 — 고양이 스쿼시·기울임과 하트·링 파티클로만 반응 */

      if (gauge >= 100 && !done) finishNow();
    }

    function updateFx(dt) {
      for (let i = fx.length - 1; i >= 0; i--) {
        const f = fx[i];
        f.life += dt;
        if (f.life >= f.max) {
          fx.splice(i, 1);
          continue;
        }
        if (f.kind === 'milk') {
          f.vy += 460 * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.rot = Math.atan2(f.vy, f.vx) + Math.PI / 2;
        } else if (f.kind === 'heart') {
          f.y += f.vy * dt;
          f.x += Math.sin(f.life * 7 + f.phase) * 16 * dt;
        } else if (f.kind === 'paw') {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.rot += f.vr * dt;
        } else if (f.kind === 'spark') {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.vy += 40 * dt;
          f.rot += f.vr * dt;
        }
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.life += dt;
        f.y += f.vy * dt;
        if (f.life >= f.max) floaters.splice(i, 1);
      }
    }

    function drawFxLayer(c) {
      fx.forEach((f) => {
        const k = f.life / f.max;
        if (f.kind === 'ring') {
          const ease = 1 - Math.pow(1 - k, 2.4);
          const r = f.r0 + (f.r1 - f.r0) * ease;
          c.save();
          c.globalAlpha = (1 - k) * 0.85;
          c.strokeStyle = f.color;
          c.lineWidth = Math.max(1, f.lw * (1 - k * 0.65));
          c.beginPath();
          c.arc(f.x, f.y, r, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        } else if (f.kind === 'paw') {
          const pop = k < 0.2 ? 0.55 + (k / 0.2) * 0.65 : 1.2 - Math.min(0.2, (k - 0.2) * 0.5);
          const alpha = k > 0.65 ? Math.max(0, (1 - k) / 0.35) : 1;
          drawPawStamp(c, f.x, f.y, f.size * pop, f.rot, alpha * 0.92, f.color);
        } else if (f.kind === 'milk') {
          const alpha = k > 0.75 ? Math.max(0, (1 - k) / 0.25) : 1;
          drawMilkDrop(c, f.x, f.y, f.size, f.rot, alpha, f.color);
        } else if (f.kind === 'heart') {
          const alpha = k > 0.6 ? Math.max(0, (1 - k) / 0.4) : 1;
          const s = f.size * (0.7 + Math.min(1, k * 4) * 0.45);
          drawHeart(c, f.x, f.y, s, f.rot, alpha, f.color);
        } else if (f.kind === 'spark') {
          const alpha = k > 0.5 ? Math.max(0, (1 - k) / 0.5) : 1;
          drawSpark(c, f.x, f.y, f.size * (0.7 + (1 - k) * 0.6), f.rot, alpha, f.color);
        }
      });
      floaters.forEach((f) => {
        const k = f.life / f.max;
        const pop = k < 0.16 ? 0.55 + (k / 0.16) * 0.7 : 1.25 - Math.min(0.25, (k - 0.16) * 0.55);
        const alpha = k > 0.68 ? Math.max(0, (1 - k) / 0.32) : 1;
        c.save();
        c.globalAlpha = alpha;
        c.font = `900 ${Math.max(10, Math.round(f.size * pop))}px "Pretendard", sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.lineWidth = Math.max(3, f.size * 0.22);
        c.strokeStyle = 'rgba(255,252,246,0.95)';
        c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color;
        c.fillText(f.text, f.x, f.y);
        c.restore();
      });
    }

    const game = {
      get stats() {
        return {
          t,
          gauge: Math.round(gauge),
          combo,
          taps,
          beatsHit,
          done,
          beatPhase: Math.round(beatPhase * 100) / 100,
          tilt: Math.round(tilt * 1000) / 1000,
          squash: Math.round(squash * 1000) / 1000
        };
      },
      start() {
        layout();
        host.tip('양손 엄지로 왼발·오른발을 번갈아 꾹꾹 눌러 보세요', 3400);
      },
      update(dt) {
        t += dt;
        /* 스프링 스쿼시&틸트 */
        const K = 85;
        const D = 9.5;
        tiltVel += (-K * tilt - D * tiltVel) * dt;
        tilt += tiltVel * dt;
        tilt = U.clamp(tilt, -0.42, 0.42);
        squash = Math.max(0, squash - dt * 2.3);
        gaugePulse = Math.max(0, gaugePulse - dt * 3.4);
        comboPop = Math.max(0, comboPop - dt * 4.2);
        bowlRipple = Math.max(0, bowlRipple - dt * 2.2);
        updateFx(dt);
        knead[0] = Math.max(0, knead[0] - dt * 3.4);
        knead[1] = Math.max(0, knead[1] - dt * 3.4);
        if (done) return;
        if (t >= TUNING.DURATION) {
          finishNow();
          return;
        }
        beatPhase += dt;
        if (beatPhase >= TUNING.BEAT) beatPhase -= TUNING.BEAT;
      },
      down(p) {
        if (done) return;
        const side = sideOf(p);
        if (side < 0) return;
        press(side, p);
      },
      draw(c) {
        if (setup.bg) {
          host.drawCoverImage(setup.bg, 0.92);
          c.fillStyle = 'rgba(251,245,234,0.26)';
          c.fillRect(0, 0, W, H);
        } else {
          host.wash('#fbf1e0', '#efd9bd');
        }

        /* 무대 글로우 (누를 때마다 따뜻하게 번쩍) */
        const glowA = 0.10 + squash * 0.22 + gaugePulse * 0.10;
        const gr = c.createRadialGradient(W / 2, 292, 30, W / 2, 292, 175);
        gr.addColorStop(0, `rgba(255, 214, 170, ${glowA})`);
        gr.addColorStop(0.6, `rgba(255, 190, 205, ${glowA * 0.55})`);
        gr.addColorStop(1, 'rgba(255, 190, 205, 0)');
        c.fillStyle = gr;
        c.beginPath();
        c.arc(W / 2, 292, 175, 0, Math.PI * 2);
        c.fill();

        /* 고양이 그림자 (기울면 같이 쏠림) */
        c.save();
        c.globalAlpha = 0.16;
        c.fillStyle = '#3d2a20';
        c.beginPath();
        c.ellipse(W / 2 + tilt * 60, CAT_Y + 8, catW * 0.34 * (1 - Math.abs(tilt) * 0.5), 12, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        /* 아기 고양이 — 누른 쪽으로 확 기울며 꾸욱 눌리는 스쿼시 & 틸트 */
        const breathe = 1 + Math.sin(t * 2.6) * 0.012;
        const ang = tilt + Math.sin(t * 2.1) * 0.012;
        c.save();
        c.translate(W / 2, CAT_Y + squash * 9);
        c.rotate(ang);
        c.scale(1 + squash * 0.17, (1 - squash * 0.21) * breathe);
        if (setup.image) c.drawImage(setup.image, -catW / 2, -catH + 4, catW, catH);
        else {
          c.fillStyle = '#e8c8a0';
          c.beginPath();
          c.ellipse(0, -catH * 0.45, catW * 0.34, catH * 0.38, 0, 0, Math.PI * 2);
          c.fill();
        }

        /* 앞발 (좌우 번갈아 꾹꾹 눌림) — 고양이 변형 안에서 함께 기울어짐 */
        [0, 1].forEach((i) => {
          const k = knead[i];
          const px = i === 0 ? -40 : 40;
          const py = -42 + k * 9;
          c.save();
          c.globalAlpha = 0.30 + k * 0.6;
          c.fillStyle = k > 0.3 ? '#ffd0b0' : '#f3d7ae';
          c.beginPath();
          c.ellipse(px, py, 20 + k * 6, 14 + k * 4, 0, 0, Math.PI * 2);
          c.fill();
          if (k > 0.05) {
            c.globalAlpha = k * 0.85;
            c.strokeStyle = '#ff8fa3';
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(px, py, 24 + k * 5, 17 + k * 4, 0, 0, Math.PI * 2);
            c.stroke();
          }
          c.restore();
        });
        c.restore();

        /* 우유그릇 */
        c.save();
        c.fillStyle = 'rgba(90,70,50,0.14)';
        c.beginPath();
        c.ellipse(W / 2, 480, 84, 15, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f7efe0';
        c.strokeStyle = '#c9b9a3';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(W / 2, 458, 78, 22, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#fffdf6';
        c.beginPath();
        c.ellipse(W / 2, 456, 66, 16, 0, 0, Math.PI * 2);
        c.fill();
        /* 우유 표면 잔물결 */
        if (bowlRipple > 0) {
          for (let i = 0; i < 2; i++) {
            const rr = Math.max(0, (1 - bowlRipple) * 40 - i * 14);
            c.globalAlpha = bowlRipple * 0.7;
            c.strokeStyle = '#e8d7bd';
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(W / 2, 456, 18 + rr, 4 + rr * 0.24, 0, 0, Math.PI * 2);
            c.stroke();
          }
        }
        c.restore();

        /* 박자 링 */
        const beatK = beatPhase / TUNING.BEAT;
        c.save();
        c.globalAlpha = 0.55;
        c.strokeStyle = '#d9a441';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(W / 2, 282, 108 + beatK * 26, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        /* 좌·우 발바닥 패드 */
        PAD.forEach((pad, i) => {
          const glow = knead[i];
          c.save();
          c.translate(pad.cx, pad.cy + glow * 4);
          const sc = 1 - glow * 0.05;
          c.scale(sc, sc);
          if (glow > 0.02) {
            c.shadowColor = 'rgba(255, 143, 163, 0.85)';
            c.shadowBlur = 18 + glow * 16;
          }
          c.fillStyle = glow > 0.02 ? 'rgba(255, 226, 214, 0.98)' : 'rgba(255, 252, 246, 0.82)';
          U.roundRect(c, -pad.w / 2, -pad.h / 2, pad.w, pad.h, 26);
          c.fill();
          c.shadowBlur = 0;
          c.strokeStyle = i === 0 ? 'rgba(224,112,60,0.55)' : 'rgba(217,164,65,0.6)';
          c.lineWidth = 2.5 + glow * 3;
          U.roundRect(c, -pad.w / 2, -pad.h / 2, pad.w, pad.h, 26);
          c.stroke();
          /* 발바닥 모양 */
          c.fillStyle = glow > 0.02 ? '#ff6f91' : '#c9a982';
          c.beginPath();
          c.ellipse(0, 8, 22, 18, 0, 0, Math.PI * 2);
          c.fill();
          [-18, -6, 6, 18].forEach((dx) => {
            c.beginPath();
            c.ellipse(dx, -16 - Math.abs(dx) * 0.12, 7, 9, 0, 0, Math.PI * 2);
            c.fill();
          });
          c.fillStyle = '#5f5148';
          c.font = '900 12px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText(pad.label, 0, 38);
          c.restore();
        });

        /* 콤보·게이지 */
        c.save();
        if (gaugePulse > 0.02) {
          c.save();
          c.globalAlpha = gaugePulse * 0.5;
          c.fillStyle = '#ffd36b';
          U.roundRect(c, 18, 70, W - 36, 34, 17);
          c.fill();
          c.restore();
        }
        c.fillStyle = 'rgba(255,252,246,0.86)';
        U.roundRect(c, 26, 78, W - 52, 18, 9);
        c.fill();
        const g = c.createLinearGradient(26, 0, W - 26, 0);
        g.addColorStop(0, '#f0c268');
        g.addColorStop(1, '#e0703c');
        const fillW = Math.max(6, (W - 52) * (gauge / 100));
        c.save();
        U.roundRect(c, 26, 78, fillW, 18, 9);
        c.clip();
        c.fillStyle = g;
        c.fillRect(26, 78, fillW, 18);
        /* 지나가는 광택 */
        const shX = 26 + ((t * 150) % (W - 52 + 50)) - 30;
        c.globalAlpha = 0.35 + gaugePulse * 0.35;
        c.fillStyle = '#fffdf6';
        c.beginPath();
        c.moveTo(shX, 78);
        c.lineTo(shX + 16, 78);
        c.lineTo(shX + 6, 96);
        c.lineTo(shX - 10, 96);
        c.closePath();
        c.fill();
        c.restore();
        /* 게이지 끝 반짝이 */
        if (gaugePulse > 0.05) {
          const tipX = 26 + fillW;
          for (let i = 0; i < 3; i++) {
            const a = t * 5 + i * 2.1;
            drawSpark(c, tipX + Math.cos(a) * 3, 87 + Math.sin(a) * 7, 4.5 + gaugePulse * 4, a, gaugePulse, i === 1 ? '#fffdf6' : '#ffe08a');
          }
        }
        c.fillStyle = '#5f5148';
        c.font = '800 11px "Pretendard", sans-serif';
        c.textAlign = 'left';
        c.fillText('배부름', 32, 72);
        c.save();
        c.translate(W - 32, 72);
        if (comboPop > 0 && combo > 1) c.scale(1 + comboPop * 0.35, 1 + comboPop * 0.35);
        c.fillStyle = combo > 1 ? '#c2445e' : '#5f5148';
        c.textAlign = 'right';
        c.fillText(combo > 1 ? `${combo}콤보!` : `${Math.round(gauge)}%`, 0, 0);
        c.restore();
        c.restore();

        /* 박자 안내 (지금!) */
        if (beatPhase < TUNING.WINDOW || beatPhase > TUNING.BEAT - TUNING.WINDOW) {
          c.save();
          c.globalAlpha = 0.9;
          c.fillStyle = '#b9542a';
          c.font = '900 14px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText('지금!', W / 2, 512);
          c.restore();
        }

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#d9a441', 108);

        /* v12: 5콤보 '그르렁 피버' — 황금빛 수채화 비네팅(연출만, 점수는 그대로) */
        if (combo >= 5 && !done) {
          const k = Math.min(1, (combo - 4) / 5) * (0.6 + Math.sin(t * 6.2) * 0.16);
          c.save();
          const vg = c.createRadialGradient(W / 2, 296, 132, W / 2, 296, 342);
          vg.addColorStop(0, 'rgba(255, 214, 120, 0)');
          vg.addColorStop(1, `rgba(255, 190, 74, ${(0.32 * k).toFixed(3)})`);
          c.fillStyle = vg;
          c.fillRect(0, 0, W, H);
          c.restore();
        }

        /* 파티클·플로팅 텍스트 */
        drawFxLayer(c);
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.suckle = create;
  CM.games.suckle.TUNING = TUNING;
})();
