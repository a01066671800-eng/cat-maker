// season_weather_fx.js — 계절별 아지트 배경 날씨 Canvas 파티클 (대선(@daeseon9)님 비서 모듈 원문)
// season_weather_fx.js
// 계절별 아지트 배경 날씨 Canvas 파티클 모듈 (ES Module)

const VALID_SEASONS = new Set(['spring', 'summer', 'autumn', 'winter']);

export class SeasonWeatherFX {
  constructor(options = {}) {
    this.canvas = null;
    this.ctx = null;
    this.season = VALID_SEASONS.has(options.season) ? options.season : 'spring';
    this.width = 390;
    this.height = 680;
    this.dpr = 1;

    this._rafId = null;
    this._lastTime = 0;
    this._running = false;
    this._pausedByVisibility = false;
    this._resizeObserver = null;

    // 파티클 풀 (GC 최소화)
    this._particles = [];
    this._raindrops = [];
    this._showerTimer = 0;
    this._showerActive = false;
    this._showerDuration = 0;
    this._showerOpacity = 0;

    this._onVisibilityChange = this._handleVisibilityChange.bind(this);
    this._onWindowResize = this._handleResize.bind(this);
    this._tick = this._loop.bind(this);
  }

  init(canvas) {
    if (!canvas) throw new Error('SeasonWeatherFX.init(canvas): canvas 요소가 필요합니다.');
    this.destroy();

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.canvas.style.pointerEvents = 'none';

    this._handleResize();

    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      this._resizeObserver = new ResizeObserver(() => this._handleResize());
      this._resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', this._onWindowResize, { passive: true });
    }

    document.addEventListener('visibilitychange', this._onVisibilityChange);

    this._resetParticlesForSeason();
    this._running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
    return this;
  }

  setSeason(season) {
    if (!VALID_SEASONS.has(season)) {
      console.warn(`[SeasonWeatherFX] 지원하지 않는 계절입니다: ${season}`);
      return;
    }
    if (this.season === season) return;
    this.season = season;
    this._resetParticlesForSeason();
  }

  destroy() {
    this._running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    window.removeEventListener('resize', this._onWindowResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);

    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this._particles = [];
    this._raindrops = [];
    this.canvas = null;
    this.ctx = null;
  }

  _handleVisibilityChange() {
    if (document.hidden) {
      this._pausedByVisibility = true;
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    } else if (this._running && this._pausedByVisibility) {
      this._pausedByVisibility = false;
      this._lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._tick);
    }
  }

  _handleResize() {
    if (!this.canvas) return;
    const rect = (this.canvas.parentElement || this.canvas).getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width || 390));
    this.height = Math.max(1, Math.round(rect.height || 680));
    // 모바일 배터리/성능 보호를 위해 DPR 최대 2 제한
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  _resetParticlesForSeason() {
    this._particles.length = 0;
    this._raindrops.length = 0;
    this._showerActive = false;
    this._showerOpacity = 0;
    this._showerTimer = 6 + Math.random() * 8; // 여름 첫 소나기 대기

    if (this.season === 'spring') {
      const count = 18;
      for (let i = 0; i < count; i++) {
        this._particles.push(this._createPetal(true));
      }
    } else if (this.season === 'summer') {
      const fireflyCount = 14;
      for (let i = 0; i < fireflyCount; i++) {
        this._particles.push(this._createFirefly());
      }
      const rainCount = 26;
      for (let i = 0; i < rainCount; i++) {
        this._raindrops.push(this._createRaindrop(true));
      }
    } else if (this.season === 'autumn') {
      const count = 14;
      for (let i = 0; i < count; i++) {
        this._particles.push(this._createLeaf(true));
      }
    } else if (this.season === 'winter') {
      const count = 26;
      for (let i = 0; i < count; i++) {
        this._particles.push(this._createSnowflake(true));
      }
    }
  }

  _createPetal(randomY = false) {
    const colors = ['rgba(255, 198, 211, 0.58)', 'rgba(255, 222, 230, 0.52)', 'rgba(247, 179, 196, 0.50)'];
    return {
      x: Math.random() * (this.width + 40) - 20,
      y: randomY ? Math.random() * this.height : -16 - Math.random() * 40,
      vx: -10 - Math.random() * 14,
      vy: 22 + Math.random() * 18,
      size: 4.5 + Math.random() * 4,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.6,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 1.2 + Math.random() * 1.1,
      color: colors[(Math.random() * colors.length) | 0],
    };
  }

  _createFirefly() {
    return {
      x: Math.random() * this.width,
      y: this.height * (0.18 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 10,
      radius: 2 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 1.5 + Math.random() * 1.8,
      driftTimer: 1 + Math.random() * 3,
    };
  }

  _createRaindrop(randomY = false) {
    return {
      x: Math.random() * (this.width + 60) - 10,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 80,
      len: 12 + Math.random() * 14,
      speed: 320 + Math.random() * 140,
      alpha: 0.12 + Math.random() * 0.14,
    };
  }

  _createLeaf(randomY = false) {
    const colors = [
      'rgba(219, 108, 67, 0.56)',
      'rgba(232, 154, 66, 0.54)',
      'rgba(191, 82, 58, 0.52)',
      'rgba(214, 174, 84, 0.50)',
    ];
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 40,
      vy: 16 + Math.random() * 14,
      size: 6 + Math.random() * 4.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.1,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 16 + Math.random() * 16,
      color: colors[(Math.random() * colors.length) | 0],
    };
  }

  _createSnowflake(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -10 - Math.random() * 30,
      vy: 18 + Math.random() * 20,
      radius: 1.6 + Math.random() * 2.6,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.9 + Math.random() * 0.9,
      alpha: 0.35 + Math.random() * 0.35,
    };
  }

  _loop(now) {
    if (!this._running || !this.ctx) return;
    // 백그라운드 복귀 시 급격한 점프 방지 (최대 50ms)
    const dt = Math.min((now - this._lastTime) / 1000, 0.05);
    this._lastTime = now;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.season === 'spring') this._updateAndDrawSpring(ctx, dt);
    else if (this.season === 'summer') this._updateAndDrawSummer(ctx, dt);
    else if (this.season === 'autumn') this._updateAndDrawAutumn(ctx, dt);
    else if (this.season === 'winter') this._updateAndDrawWinter(ctx, dt);

    this._rafId = requestAnimationFrame(this._tick);
  }

  _updateAndDrawSpring(ctx, dt) {
    for (let i = 0; i < this._particles.length; i++) {
      const p = this._particles[i];
      p.swayPhase += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.swayPhase) * 16) * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;

      if (p.y > this.height + 20 || p.x < -30) {
        Object.assign(p, this._createPetal(false));
        if (Math.random() < 0.35) {
          p.x = this.width + 15;
          p.y = Math.random() * this.height * 0.6;
        }
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.3, p.size * 0.7, p.size * 0.8, 0, p.size * 0.6);
      ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.3, 0, -p.size);
      ctx.fill();
      ctx.restore();
    }
  }

  _updateAndDrawSummer(ctx, dt) {
    // 간헐적 소나기 타이머 (가끔 4~6초간 은은하게 내림)
    this._showerTimer -= dt;
    if (!this._showerActive && this._showerTimer <= 0) {
      this._showerActive = true;
      this._showerDuration = 4.5 + Math.random() * 2.5;
    }
    if (this._showerActive) {
      this._showerDuration -= dt;
      this._showerOpacity = Math.min(1, this._showerOpacity + dt * 1.2);
      if (this._showerDuration <= 0) {
        this._showerActive = false;
        this._showerTimer = 10 + Math.random() * 10;
      }
    } else if (this._showerOpacity > 0) {
      this._showerOpacity = Math.max(0, this._showerOpacity - dt * 0.9);
    }

    if (this._showerOpacity > 0.01) {
      ctx.lineWidth = 1.1;
      for (let i = 0; i < this._raindrops.length; i++) {
        const r = this._raindrops[i];
        r.x -= r.speed * 0.14 * dt;
        r.y += r.speed * dt;
        if (r.y > this.height + 20) {
          r.x = Math.random() * (this.width + 60) - 10;
          r.y = -20 - Math.random() * 40;
        }
        ctx.strokeStyle = `rgba(165, 206, 224, ${(r.alpha * this._showerOpacity).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.14, r.y + r.len);
        ctx.stroke();
      }
    }

    // 반딧불이 (shadowBlur 대신 동심원 알파로 저부하 글로우 구현)
    for (let i = 0; i < this._particles.length; i++) {
      const f = this._particles[i];
      f.phase += f.pulseSpeed * dt;
      f.driftTimer -= dt;
      if (f.driftTimer <= 0) {
        f.vx = (Math.random() - 0.5) * 16;
        f.vy = (Math.random() - 0.5) * 12;
        f.driftTimer = 1.5 + Math.random() * 2.5;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;

      if (f.x < 10) f.vx = Math.abs(f.vx);
      if (f.x > this.width - 10) f.vx = -Math.abs(f.vx);
      if (f.y < this.height * 0.12) f.vy = Math.abs(f.vy);
      if (f.y > this.height * 0.9) f.vy = -Math.abs(f.vy);

      const glow = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(f.phase));
      ctx.fillStyle = `rgba(218, 245, 140, ${(glow * 0.28).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(244, 255, 188, ${glow.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _updateAndDrawAutumn(ctx, dt) {
    for (let i = 0; i < this._particles.length; i++) {
      const l = this._particles[i];
      l.swayPhase += 1.4 * dt;
      l.x += Math.sin(l.swayPhase) * l.swayAmp * dt;
      l.y += l.vy * dt;
      l.angle += l.spin * dt;

      if (l.y > this.height + 24) {
        Object.assign(l, this._createLeaf(false));
      }

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.fillStyle = l.color;
      // 둥근 낙엽 실루엣 (수채 톤 — 각진 별 모양 대신 부드러운 잎)
      const s = l.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.72, s * 0.78, s * 0.34, 0, s);
      ctx.bezierCurveTo(-s * 0.78, s * 0.34, -s * 0.85, -s * 0.72, 0, -s);
      ctx.closePath();
      ctx.fill();
      // 잎맥
      ctx.strokeStyle = 'rgba(255, 244, 226, 0.35)';
      ctx.lineWidth = Math.max(0.6, s * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.9);
      ctx.lineTo(0, s * 0.9);
      ctx.stroke();
      ctx.restore();
    }
  }

  _updateAndDrawWinter(ctx, dt) {
    for (let i = 0; i < this._particles.length; i++) {
      const s = this._particles[i];
      s.swayPhase += s.swaySpeed * dt;
      s.x += Math.sin(s.swayPhase) * 12 * dt;
      s.y += s.vy * dt;

      if (s.y > this.height + 10) {
        Object.assign(s, this._createSnowflake(false));
      }

      ctx.fillStyle = `rgba(255, 252, 248, ${s.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export default SeasonWeatherFX;
