/* minigames/base.js — 미니게임 공통 실행기
   - 논리 좌표 360x640, dpr<=2, rAF + dt clamp
   - 입력: pointerdown/move/up 한 벌만 등록하고 각 게임에 넘긴다
   - 파티클·팝업·타이머 바 등 공통 연출 제공 */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const W = 360;
  const H = 640;
  const MAX_DT = 0.05;

  function createHost(opts) {
    const canvas = opts.canvas;
    const tipEl = opts.tipEl;
    const onFinish = opts.onFinish;
    const audio = CM.audio;
    const surface = U.setupCanvas(canvas, W, H);
    const ctx = surface.ctx;

    let game = null;
    let raf = null;
    let lastTs = 0;
    let destroyed = false;
    let finished = false;
    let timeScale = 1;

    const state = {
      w: W,
      h: H,
      t: 0,
      dt: 0,
      pointer: { x: W / 2, y: H / 2, down: false, lastX: 0, lastY: 0, lastTs: 0, speed: 0, samples: [] },
      particles: [],
      texts: [],
      bubbles: [],
      emotes: []
    };

    /* ---- 파티클/텍스트 ---- */
    function burst(x, y, opt) {
      const o = opt || {};
      const n = o.count || 12;
      const colors = o.colors || ['#e0703c', '#f0c268', '#f6c3cc', '#fff3d6'];
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + U.rand(-0.3, 0.3);
        const sp = U.rand(o.minSpeed || 40, o.maxSpeed || 150);
        state.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - (o.lift || 20),
          life: 0,
          max: U.rand(0.35, 0.8),
          size: U.rand(o.minSize || 2.5, o.maxSize || 6),
          color: colors[i % colors.length],
          shape: o.shape || (i % 3 === 0 ? 'star' : 'dot'),
          rot: U.rand(0, 6.28),
          vr: U.rand(-6, 6),
          grav: o.grav == null ? 220 : o.grav
        });
      }
    }
    function popText(x, y, text, color, size) {
      state.texts.push({ x, y, text, color: color || '#3d322c', size: size || 15, life: 0, max: 0.9 });
    }

    /* ---- v12: 말풍선·표정 스티커 ----
       미니게임 위에 얹는 짧은 대사 말풍선(꼬리 달린 둥근 판)과
       만화식 표정 스티커(웃음·하트눈·찡그림·집중·반짝·뿌듯). */
    function bubble(x, y, text, opt) {
      const o = opt || {};
      state.bubbles.push({
        x,
        y,
        text: String(text || ''),
        color: o.color || '#4a3b31',
        bg: o.bg || 'rgba(255, 252, 245, 0.97)',
        line: o.line || 'rgba(224, 112, 60, 0.45)',
        size: o.size || 13,
        life: 0,
        max: o.max || 1.0
      });
      if (state.bubbles.length > 2) state.bubbles.shift();
    }
    function emote(kind, x, y, opt) {
      const o = opt || {};
      state.emotes.push({
        kind: kind || 'joy',
        x,
        y,
        r: o.r || 15,
        life: 0,
        max: o.max || 0.75
      });
      if (state.emotes.length > 2) state.emotes.shift();
    }
    /* 슬로모션·히트스톱 — 시간 배율만 잠깐 바꾼다(점수·판정은 그대로) */
    function slowmo(scale, ms) {
      timeScale = Math.max(0.05, Math.min(1, scale || 0.3));
      clearTimeout(host._slowT);
      host._slowT = setTimeout(() => {
        timeScale = 1;
      }, Math.max(30, ms || 160));
    }
    /* 화면 전체 흔들림은 사용하지 않는다(멀미·어지럼 방지).
       기존 게임 코드와의 호환을 위한 빈 함수 — 캐릭터 자체의 탄성/파티클로만 반응한다. */
    function shake() {}

    function updateFx(dt) {
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.life += dt;
        if (p.life >= p.max) {
          state.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.grav * dt;
        p.vx *= 0.99;
        p.rot += p.vr * dt;
      }
      for (let i = state.texts.length - 1; i >= 0; i--) {
        const tx = state.texts[i];
        tx.life += dt;
        tx.y -= 34 * dt;
        if (tx.life >= tx.max) state.texts.splice(i, 1);
      }
      for (let i = state.bubbles.length - 1; i >= 0; i--) {
        const b = state.bubbles[i];
        b.life += dt;
        b.y -= 6 * dt;
        if (b.life >= b.max) state.bubbles.splice(i, 1);
      }
      for (let i = state.emotes.length - 1; i >= 0; i--) {
        const em = state.emotes[i];
        em.life += dt;
        em.y -= 10 * dt;
        if (em.life >= em.max) state.emotes.splice(i, 1);
      }
    }

    /* ---- 표정 스티커 그리기 ---- */
    function drawEmoteShape(c, em) {
      const t = em.life / em.max;
      const pop = t < 0.18 ? 0.62 + (t / 0.18) * 0.48 : t > 0.86 ? 1.14 - ((t - 0.86) / 0.14) * 0.2 : 1.1;
      const a = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;
      const r = em.r * pop;
      c.save();
      c.globalAlpha = Math.max(0, a);
      c.translate(em.x, em.y);
      /* 동글동글 스티커 바탕 */
      c.fillStyle = 'rgba(255, 252, 245, 0.96)';
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(189, 142, 104, 0.55)';
      c.lineWidth = Math.max(1, r * 0.12);
      c.stroke();
      c.strokeStyle = '#4a3b31';
      c.fillStyle = '#4a3b31';
      c.lineWidth = Math.max(1.2, r * 0.14);
      c.lineCap = 'round';
      const e = r * 0.3; // 눈 간격
      const ey = -r * 0.16;
      if (em.kind === 'joy' || em.kind === 'proud') {
        [-e, e].forEach((dx) => {
          c.beginPath();
          c.arc(dx, ey + r * 0.1, r * 0.22, Math.PI * 1.12, Math.PI * 1.88);
          c.stroke();
        });
        c.beginPath();
        c.arc(0, r * 0.18, r * 0.22, Math.PI * 0.15, Math.PI * 0.85);
        c.stroke();
        if (em.kind === 'proud') {
          c.fillStyle = 'rgba(224, 112, 60, 0.22)';
          [-e * 1.6, e * 1.6].forEach((dx) => {
            c.beginPath();
            c.arc(dx, r * 0.12, r * 0.18, 0, Math.PI * 2);
            c.fill();
          });
        }
      } else if (em.kind === 'love') {
        c.fillStyle = '#e0607f';
        [-e, e].forEach((dx) => {
          c.beginPath();
          c.moveTo(dx, ey + r * 0.2);
          c.bezierCurveTo(dx - r * 0.28, ey - r * 0.2, dx - r * 0.02, ey - r * 0.34, dx, ey - r * 0.06);
          c.bezierCurveTo(dx + r * 0.02, ey - r * 0.34, dx + r * 0.28, ey - r * 0.2, dx, ey + r * 0.2);
          c.fill();
        });
        c.strokeStyle = '#4a3b31';
        c.beginPath();
        c.arc(0, r * 0.2, r * 0.16, Math.PI * 0.1, Math.PI * 0.9);
        c.stroke();
      } else if (em.kind === 'pain') {
        [-e, e].forEach((dx, i) => {
          c.beginPath();
          c.moveTo(dx - r * 0.18, ey - r * 0.14 + i * 2);
          c.lineTo(dx + r * 0.18, ey + r * 0.12 + i * 2);
          c.moveTo(dx + r * 0.18, ey - r * 0.14 + i * 2);
          c.lineTo(dx - r * 0.18, ey + r * 0.12 + i * 2);
          c.stroke();
        });
        c.beginPath();
        c.arc(0, r * 0.42, r * 0.2, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      } else if (em.kind === 'focus') {
        [-e, e].forEach((dx) => {
          c.beginPath();
          c.arc(dx, ey, r * 0.13, 0, Math.PI * 2);
          c.fill();
        });
        c.beginPath();
        c.moveTo(-r * 0.16, r * 0.3);
        c.lineTo(r * 0.16, r * 0.3);
        c.stroke();
      } else { /* wow */
        [-e, e].forEach((dx) => {
          c.beginPath();
          c.arc(dx, ey, r * 0.16, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#fff';
          c.beginPath();
          c.arc(dx + r * 0.05, ey - r * 0.05, r * 0.05, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = '#4a3b31';
        });
        c.beginPath();
        c.ellipse(0, r * 0.34, r * 0.13, r * 0.16, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    /* ---- 말풍선 그리기 ---- */
    function drawBubbleShape(c, b) {
      const t = b.life / b.max;
      const pop = t < 0.14 ? 0.66 + (t / 0.14) * 0.36 : 1.02 - Math.min(0.02, (t - 0.14) * 0.03);
      const a = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1;
      c.save();
      c.globalAlpha = a;
      c.font = `900 ${b.size}px "Pretendard", "Jua", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const tw = c.measureText(b.text).width;
      const w = tw + b.size * 1.5;
      const h = b.size * 1.95;
      c.translate(b.x, b.y);
      c.scale(pop, pop);
      c.fillStyle = b.bg;
      c.strokeStyle = b.line;
      c.lineWidth = 1.6;
      U.roundRect(c, -w / 2, -h / 2, w, h, h / 2);
      c.fill();
      c.stroke();
      /* 꼬리 */
      c.beginPath();
      c.moveTo(-b.size * 0.34, h / 2 - 1);
      c.lineTo(b.size * 0.1, h / 2 + b.size * 0.62);
      c.lineTo(b.size * 0.4, h / 2 - 1);
      c.closePath();
      c.fillStyle = b.bg;
      c.fill();
      c.fillStyle = b.color;
      c.fillText(b.text, 0, 1);
      c.restore();
    }

    function drawFx() {
      state.particles.forEach((p) => {
        const a = 1 - p.life / p.max;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const ang = (Math.PI * 2 * i) / 5 - Math.PI / 2;
            const r1 = p.size;
            const r2 = p.size * 0.45;
            ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
            ctx.lineTo(Math.cos(ang + Math.PI / 5) * r2, Math.sin(ang + Math.PI / 5) * r2);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      state.texts.forEach((t) => {
        const a = 1 - t.life / t.max;
        ctx.save();
        ctx.globalAlpha = Math.max(0, a);
        ctx.font = `800 ${t.size}px "Pretendard", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255,252,246,0.92)';
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      });
      state.bubbles.forEach((b) => drawBubbleShape(ctx, b));
      state.emotes.forEach((em) => drawEmoteShape(ctx, em));
    }

    /* ---- 배경 ---- */
    function drawCoverImage(img, alpha) {
      if (!img) return false;
      const ir = img.width / img.height;
      const sr = W / H;
      let dw, dh;
      if (ir > sr) {
        dh = H;
        dw = H * ir;
      } else {
        dw = W;
        dh = W / ir;
      }
      ctx.save();
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();
      return true;
    }

    function wash(color1, color2) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, color1);
      g.addColorStop(1, color2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    /* ---- 상단 타이머 바 ---- */
    function drawTimer(ratio, color, yPos) {
      const w = 210;
      const x = (W - w) / 2;
      const y = yPos == null ? 100 : yPos;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(255,252,246,0.65)';
      U.roundRect(ctx, x, y, w, 7, 4);
      ctx.fill();
      ctx.fillStyle = color || '#6d8a5c';
      U.roundRect(ctx, x, y, Math.max(3, w * U.clamp(ratio, 0, 1)), 7, 4);
      ctx.fill();
      ctx.restore();
    }

    /* ---- 입력 (v3.6 모바일 터치/드래그 고착 수정) ----
       · 캔버스에 touch-action:none + non-passive touchstart/touchmove preventDefault 이중 방어
         → 브라우저가 스크롤 제스처로 가로채며 pointercancel 을 내는 현상 차단
       · pointerdown 에서 setPointerCapture, up/cancel/lostpointercapture/blur/visibilitychange 에서 해제·상태 초기화
       · 멀티터치는 첫 손가락(activePointerId)만 추적해 드래그 튐·멈춤 방지 */
    let activePointerId = null;

    function applyTouchGuards() {
      if (!canvas || !canvas.style) return;
      canvas.style.touchAction = 'none';
      canvas.style.userSelect = 'none';
      canvas.style.webkitUserSelect = 'none';
      canvas.style.webkitTouchCallout = 'none';
      canvas.style.msTouchAction = 'none';
    }
    applyTouchGuards();

    function hasCapture(pid) {
      try {
        return typeof canvas.hasPointerCapture === 'function' ? canvas.hasPointerCapture(pid) : false;
      } catch (_) {
        return false;
      }
    }
    function capturePointer(pid) {
      try {
        if (typeof canvas.setPointerCapture === 'function') canvas.setPointerCapture(pid);
      } catch (_) {
        /* 일부 안드로이드 웹뷰는 캡처를 거부할 수 있다 — 터치 이중 방어로 계속 동작 */
      }
    }
    function releasePointer(pid) {
      if (pid == null) return;
      try {
        if (typeof canvas.releasePointerCapture === 'function' && hasCapture(pid)) canvas.releasePointerCapture(pid);
      } catch (_) {
        /* 이미 해제된 포인터 무시 */
      }
    }

    function handleDown(e) {
      if (destroyed) return;
      // 앞선 드래그가 비정상 종료되어 포인터만 남아 있으면 정리한다
      if (activePointerId !== null && !state.pointer.down) activePointerId = null;
      // 이미 다른 손가락으로 누르고 있으면 두 번째 손가락은 무시(멀티터치 드래그 튐 방지)
      if (activePointerId !== null && e.pointerId != null && e.pointerId !== activePointerId) return;
      if (e.pointerType === 'mouse' && typeof e.button === 'number' && e.button !== 0) return;
      if (e.cancelable) e.preventDefault();
      applyTouchGuards();
      activePointerId = e.pointerId != null ? e.pointerId : 'primary';
      capturePointer(e.pointerId);
      const p = surface.toLogical(e.clientX, e.clientY);
      state.pointer.down = true;
      state.pointer.x = p.x;
      state.pointer.y = p.y;
      state.pointer.lastX = p.x;
      state.pointer.lastY = p.y;
      state.pointer.lastTs = e.timeStamp || performance.now();
      state.pointer.samples = [];
      state.pointer.speed = 0;
      if (game && game.down) game.down(p, state.pointer);
    }
    function handleMove(e) {
      if (destroyed) return;
      if (activePointerId !== null && e.pointerId != null && e.pointerId !== activePointerId) return;
      if (!state.pointer.down) {
        if (game && game.hover && e.pointerType !== 'touch') {
          const p = surface.toLogical(e.clientX, e.clientY);
          game.hover(p);
        }
        return;
      }
      if (e.cancelable) e.preventDefault();
      const p = surface.toLogical(e.clientX, e.clientY);
      const ts = e.timeStamp || performance.now();
      const dt = Math.max(0.001, (ts - state.pointer.lastTs) / 1000);
      const dist = Math.hypot(p.x - state.pointer.lastX, p.y - state.pointer.lastY);
      if (dt < 0.25) {
        const inst = dist / dt;
        state.pointer.samples.push(inst);
        if (state.pointer.samples.length > 5) state.pointer.samples.shift();
        state.pointer.speed =
          state.pointer.samples.reduce((a, b) => a + b, 0) / state.pointer.samples.length;
      }
      state.pointer.x = p.x;
      state.pointer.y = p.y;
      state.pointer.lastX = p.x;
      state.pointer.lastY = p.y;
      state.pointer.lastTs = ts;
      if (game && game.move) game.move(p, state.pointer);
    }
    function handleUp(e) {
      if (destroyed) return;
      if (activePointerId !== null && e && e.pointerId != null && e.pointerId !== activePointerId) return;
      const wasDown = state.pointer.down;
      const pid = activePointerId;
      activePointerId = null;
      releasePointer(pid);
      state.pointer.down = false;
      state.pointer.speed = 0;
      state.pointer.samples = [];
      if (wasDown && game && game.up) game.up(state.pointer);
    }
    // 화면 전환·앱 백그라운드·캡처 상실 시 드래그 상태가 영구 고착되지 않게 정리
    function handleLostCapture(e) {
      if (destroyed) return;
      if (activePointerId !== null && e && e.pointerId != null && e.pointerId !== activePointerId) return;
      handleUp(e || { pointerId: null });
    }
    function handleInterrupt() {
      if (destroyed) return;
      handleUp({ pointerId: null });
    }
    function handleVisibility() {
      if (dispatchedDocumentHidden()) handleInterrupt();
    }
    function dispatchedDocumentHidden() {
      try {
        return typeof document !== 'undefined' && document.hidden;
      } catch (_) {
        return false;
      }
    }
    // 안드로이드 구형 웹뷰/크롬 스크롤 가로채기 이중 방어
    function preventTouchScroll(e) {
      if (e.cancelable) e.preventDefault();
    }

    function loop(ts) {
      if (destroyed) return;
      if (!lastTs) lastTs = ts;
      const raw = ((ts - lastTs) / 1000) * timeScale;
      lastTs = ts;
      const dt = Math.min(Math.max(0, raw), MAX_DT);
      state.dt = dt;
      state.t += dt;
      if (game) {
        if (game.update) game.update(dt, state);
        ctx.save();
        if (game.draw) game.draw(ctx, state);
        ctx.restore();
        drawFx();
      }
      if (!destroyed) raf = requestAnimationFrame(loop);
    }

    function start() {
      surface.resize();
      applyTouchGuards();
      canvas.addEventListener('pointerdown', handleDown, { passive: false });
      canvas.addEventListener('pointermove', handleMove, { passive: false });
      canvas.addEventListener('pointerup', handleUp);
      canvas.addEventListener('pointercancel', handleUp);
      canvas.addEventListener('lostpointercapture', handleLostCapture);
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleUp);
      window.addEventListener('blur', handleInterrupt);
      document.addEventListener('visibilitychange', handleVisibility);
      canvas.addEventListener('touchstart', preventTouchScroll, { passive: false });
      canvas.addEventListener('touchmove', preventTouchScroll, { passive: false });
      window.addEventListener('resize', surface.resize);
      lastTs = 0;
      raf = requestAnimationFrame(loop);
      if (game && game.start) game.start();
    }

    function finish(grade, info) {
      if (finished || destroyed) return;
      finished = true;
      if (game && game.stop) game.stop();
      if (grade === '대성공' || grade === '성공') audio.play(grade === '대성공' ? 'great' : 'success');
      else audio.play('fail');
      setTimeout(() => {
        if (destroyed) return;
        destroy();
        onFinish({ grade, info: info || {} });
      }, 700);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      releasePointer(activePointerId);
      activePointerId = null;
      state.pointer.down = false;
      canvas.removeEventListener('pointerdown', handleDown);
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerup', handleUp);
      canvas.removeEventListener('pointercancel', handleUp);
      canvas.removeEventListener('lostpointercapture', handleLostCapture);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('blur', handleInterrupt);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('touchstart', preventTouchScroll);
      canvas.removeEventListener('touchmove', preventTouchScroll);
      window.removeEventListener('resize', surface.resize);
      if (audio) audio.purr(false);
    }

    const host = {
      W,
      H,
      ctx,
      canvas,
      surface,
      audio,
      state,
      start,
      tip(text, ms) {
        if (!tipEl) return;
        if (text) {
          tipEl.textContent = text;
          tipEl.classList.add('show');
          clearTimeout(this._tipT);
          this._tipT = setTimeout(() => tipEl.classList.remove('show'), ms || 2200);
        } else {
          tipEl.classList.remove('show');
        }
      },
      burst,
      popText,
      bubble,
      emote,
      slowmo,
      shake,
      drawCoverImage,
      wash,
      drawTimer,
      finish,
      destroy,
      isFinished() {
        return finished;
      },
      setGame(g) {
        game = g;
        window.__CM_GAME__ = g; // 자동 테스트용 읽기 훅 (게임에는 영향 없음)
        window.__CM_HOST__ = host; // 자동 테스트용 (게임 종료 신호를 직접 보낼 때)
      },
      get destroyed() {
        return destroyed;
      }
    };
    return host;
  }

  /* 등급 계산 도우미 */
  function gradeFrom(steps, thresholds) {
    const t = thresholds || [3, 2, 1];
    if (steps >= t[0]) return '대성공';
    if (steps >= t[1]) return '성공';
    if (steps >= t[2]) return '아쉬움';
    return '실패';
  }

  /* ---- 스프라이트 원래 얼굴 방향 (contact sheet: cat-maker/qa/sheet_*.png 실측) ----
     1 = 오른쪽을 봄, -1 = 왼쪽을 봄, 0 = 정면(대칭).
     품종마다 컷 그림의 방향이 달라 게임에서 원하는 방향에 맞춰 좌우 반전한다. */
  const NATIVE_FACE = {
    jump:  { cheese: 1, calico: -1, tabby: 1, tuxedo: 1, brown: -1, black: -1, white: -1 },
    hunt:  { cheese: -1, calico: 1, tabby: 1, tuxedo: 1, brown: -1, black: -1, white: -1 },
    angry: { cheese: -1, calico: -1, tabby: -1, tuxedo: -1, brown: -1, black: -1, white: -1 },
    happy: { cheese: 0, calico: 0, tabby: 0, tuxedo: 0, brown: 0, black: 0, white: 0 },
    hungry: { cheese: 0, calico: 0, tabby: 0, tuxedo: 0, brown: 0, black: 0, white: 0 },
    sleepy: { cheese: 0, calico: 0, tabby: 0, tuxedo: 0, brown: 0, black: 0, white: 0 },
    rival: { '*': -1 },
    baby: { '*': -1 }
  };
  function nativeFace(key, coatId) {
    const row = NATIVE_FACE[key];
    if (!row) return 1;
    if (row['*'] != null) return row['*'];
    return row[coatId] != null ? row[coatId] : 1;
  }
  /* setup(코트·컷)의 그림을 want(1=오른쪽, -1=왼쪽)로 보이게 하려면 곱할 scaleX.
     want를 0/생략하면 원래 방향 그대로(1). 정면 스프라이트는 want대로 살짝 반전해도 자연스럽다. */
  function flipFor(setup, want) {
    if (!want) return 1;
    const key = setup && setup.cut;
    const n = nativeFace(key, setup && setup.coatId);
    if (n === 0) return want < 0 ? -1 : 1;
    return n === (want > 0 ? 1 : -1) ? 1 : -1;
  }
  CM.facing = { NATIVE_FACE, nativeFace, flipFor };

  CM.host = { createHost, gradeFrom, W, H };
})();
