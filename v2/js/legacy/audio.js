/* audio.js — WebAudio 합성음 + 계절·상황별 BGM(<audio loop>)
   - 효과음은 코드로 합성한다.
   - 배경음악은 화면에 맞는 곡을 <audio loop> 하나로 재생하고, 첫 터치 뒤 시작한다.
       타이틀/기본 = bgm_home · 봄 = bgm_spring · 여름 = bgm_summer · 가을 = bgm_autumn
       겨울·엔딩 = bgm_winter · 미니게임·사건·외출·평가전 = bgm_playful
     같은 곡이 이미 재생 중이면 처음부터 다시 틀지 않고 이어서 재생한다(짧은 페이드로만 전환).
   - 재생이 막히거나 파일을 못 읽으면(미니앱 원격 음원 실패 포함) bgm_home → WebAudio 오르골 폴백.
   - 광고 중에는 멈추고, 광고가 닫히면 이어서 재생한다.
   - 음소거(🔊)·BGM ON/OFF(🎵) 설정은 저장된다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const { store } = CM.util;

  const KEY = 'catmaker.m1.muted';
  const BGM_KEY = 'catmaker.m1.bgm';

  /* 곡 파일 — 키는 화면 장면(scene)과 1:1 */
  const TRACKS = {
    home: 'bgm_home.mp3',
    spring: 'bgm_spring.mp3',
    summer: 'bgm_summer.mp3',
    autumn: 'bgm_autumn.mp3',
    winter: 'bgm_winter.mp3',
    playful: 'bgm_playful.mp3'
  };
  const SEASON_TRACK = { '봄': 'spring', '여름': 'summer', '가을': 'autumn', '겨울': 'winter' };
  /* 번들은 assets/ 에 넣지만, 80파일 한도가 있는 피클 미니앱은 GitHub Pages의
     assets/ 를 절대 URL로 불러 쓴다(build_miniapp.py가 window.__CM_BGM_BASE__ 주입). */
  const BGM_BASE = (typeof window.__CM_BGM_BASE__ === 'string' && window.__CM_BGM_BASE__) || 'assets/';
  const FADE_OUT_MS = 170;
  const FADE_IN_MS = 320;
  const VOLUME = 0.55;

  const Engine = {
    ctx: null,
    master: null,
    muted: store.get(KEY) === '1',
    /* 기본 ON: 첫 터치 뒤 <audio loop>로 배경음악이 흐른다. 사용자가 끄면 '0'이 저장된다. */
    bgmOn: store.get(BGM_KEY) !== '0',
    bgmEl: null,
    bgmMode: 'off', // 'audio' | 'fallback' | 'off'
    bgmVolume: VOLUME,
    bgmTimer: null,
    bgmStep: 0,
    scene: 'title',       // 지금 화면이 요구하는 장면
    wantTrack: 'home',    // 그 장면의 곡
    currentTrack: null,   // <audio>에 실제로 물려 있는 곡
    adPaused: false,      // 광고·숨김 등으로 잠시 멈춤
    _seq: 0,              // 곡 전환 순서(늦게 도착한 swap 무시)
    _fadeTimer: null,
    _fadeGen: 0,
    _homeTried: false,    // 원격 음원 실패 시 로컬 폴백을 한 번만
    _blocked: false,      // 자동재생 차단됨(첫 터치 대기)
    _everPlayed: false,
    _wasPlaying: false,   // 화면 숨김 전 재생 중이었는지
    _pre: {},
    _prefetched: false,
    purrNodes: null,
    unlocked: false,

    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        this.master.connect(this.ctx.destination);
      } catch (e) {
        this.ctx = null;
      }
      return this.ctx;
    },

    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      const ctx = this.ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },

    setMuted(m) {
      this.muted = !!m;
      store.set(KEY, m ? '1' : '0');
      if (this.master && this.ctx) {
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.linearRampToValueAtTime(m ? 0 : 0.9, this.ctx.currentTime + 0.08);
      }
      if (m) {
        this.purr(false);
        /* 전체 음소거: BGM도 멈춘다(되돌리면 이어서 재생) */
        this._stopBgmAudio();
        this._stopFallback();
        this.bgmMode = 'off';
      } else if (this.bgmOn) {
        this._applyBgm();
      }
      return this.muted;
    },

    toggle() {
      return this.setMuted(!this.muted);
    },

    /* ---- 배경음악: 장면별 실제 음원(<audio loop> 한 개) + WebAudio 오르골 폴백 ---- */
    setBgm(on) {
      this.bgmOn = !!on;
      store.set(BGM_KEY, on ? '1' : '0');
      if (on) {
        this._homeTried = false;
        this._applyBgm();
        this._prefetchSoon();
      } else {
        this._stopBgmAudio();
        this._stopFallback();
        this.bgmMode = 'off';
      }
      return this.bgmOn;
    },

    toggleBgm() {
      return this.setBgm(!this.bgmOn);
    },

    /* 화면이 바뀔 때 UI가 부른다.
       'title' | 'ending' | 'playful' | 'season'(지금 계절) | 'spring' | 'summer' | 'autumn' | 'winter' */
    setScene(scene) {
      this.scene = scene || 'season';
      const key = this._resolveScene(this.scene);
      this.wantTrack = key;
      if (!this.bgmOn || this.muted || this.adPaused) return key;
      /* 첫 터치 전에는 재생을 시도하지 않는다(모바일 자동재생 정책) */
      if (this.unlocked) this._switchTrack(key);
      return key;
    },

    _resolveScene(scene) {
      const s = scene || 'season';
      if (s === 'season') return this._seasonKey();
      if (s === 'ending') return 'winter'; // 겨울밤 곡을 엔딩에도 쓴다
      return TRACKS[s] ? s : 'home';
    },

    _seasonKey() {
      try {
        const se = CM.state && typeof CM.state.season === 'function' ? CM.state.season() : null;
        if (se && se.name && SEASON_TRACK[se.name]) return SEASON_TRACK[se.name];
      } catch (e) {}
      return 'spring';
    },

    /* 첫 터치 전에 곡을 미리 받아 두면 화면 전환 때 빈틈이 없다 */
    warm() {
      const a = this._ensureBgmEl();
      if (!a) return;
      const key = this.wantTrack || 'home';
      if (this.currentTrack !== key) {
        this.currentTrack = key;
        this._setSrc(a, key);
      }
    },

    _setSrc(a, key) {
      const file = TRACKS[key] || TRACKS.home;
      let url = BGM_BASE + file;
      try {
        url = new URL(url, window.location.href).href;
      } catch (e) {}
      try {
        a.src = url;
        a.load();
      } catch (e) {}
    },

    _ensureBgmEl() {
      if (this.bgmEl) return this.bgmEl;
      if (typeof document === 'undefined' || !document.body) return null;
      try {
        const a = document.createElement('audio');
        a.id = 'bgmAudio';
        a.loop = true;
        a.preload = 'auto';
        a.playsInline = true;
        a.setAttribute('playsinline', '');
        a.setAttribute('aria-hidden', 'true');
        a.style.display = 'none';
        a.volume = 0;
        a.addEventListener('playing', () => {
          this.bgmMode = 'audio';
          this._stopFallback();
          if (!this.bgmOn || this.muted || this.adPaused) {
            try { a.pause(); } catch (e) {}
            return;
          }
          this._blocked = false;
          this._everPlayed = true;
          this._fadeTo(a, this.bgmVolume, FADE_IN_MS);
        });
        a.addEventListener('error', () => {
          /* 음원을 못 받으면(미니앱 원격 실패·오프라인 등) 로컬 bgm_home → 오르골 폴백 */
          const cur = this.currentTrack;
          if (cur && cur !== 'home' && !this._homeTried) {
            this._homeTried = true;
            this.currentTrack = null;
            this._switchTrack('home');
            return;
          }
          this.currentTrack = null;
          this.bgmMode = 'off';
          if (this.bgmOn && !this.muted) this._startFallback();
        });
        document.body.appendChild(a);
        this.bgmEl = a;
      } catch (e) {
        this.bgmEl = null;
      }
      return this.bgmEl;
    },

    /* 지금 장면의 곡으로 맞춘다. 같은 곡이면 건드리지 않는다(끊김 없음). */
    _switchTrack(key) {
      if (!this.bgmOn || this.muted || this.adPaused) return;
      const a = this._ensureBgmEl();
      if (!a) {
        this._startFallback();
        return;
      }
      if (this.currentTrack === key) {
        if (a.paused) this._playEl(a);
        else if (a.volume < this.bgmVolume - 0.01) this._fadeTo(a, this.bgmVolume, FADE_IN_MS);
        return;
      }
      const seq = ++this._seq;
      const swap = () => {
        if (seq !== this._seq) return;
        this.currentTrack = key;
        this._setSrc(a, key);
        try {
          a.currentTime = 0;
        } catch (e) {}
        this._playEl(a);
      };
      if (!a.paused && a.volume > 0.02) {
        this._fadeTo(a, 0, FADE_OUT_MS);
        setTimeout(swap, FADE_OUT_MS + 30);
      } else {
        swap();
      }
    },

    _playEl(a) {
      this.bgmMode = 'audio';
      let p = null;
      try {
        p = a.play();
      } catch (e) {
        this._startFallback();
        return;
      }
      if (p && typeof p.then === 'function') {
        p.catch(() => {
          if (!this.bgmOn || this.muted) return;
          if (!this.unlocked) {
            this._blocked = true; // 첫 터치 뒤 다시 시도
            return;
          }
          this._startFallback();
        });
      }
    },

    /* 볼륨 페이드 — 전환·복귀가 뚝 끊기지 않게 */
    _fadeTo(el, to, ms) {
      const gen = ++this._fadeGen;
      const from = typeof el.volume === 'number' ? el.volume : 0;
      const t0 = Date.now();
      if (this._fadeTimer) clearInterval(this._fadeTimer);
      if (!(ms > 0)) {
        try { el.volume = to; } catch (e) {}
        return;
      }
      this._fadeTimer = setInterval(() => {
        if (gen !== this._fadeGen) {
          clearInterval(this._fadeTimer);
          this._fadeTimer = null;
          return;
        }
        const r = Math.min(1, (Date.now() - t0) / ms);
        try {
          el.volume = Math.max(0, Math.min(1, from + (to - from) * r));
        } catch (e) {}
        if (r >= 1) {
          clearInterval(this._fadeTimer);
          this._fadeTimer = null;
        }
      }, 40);
    },

    _applyBgm() {
      if (!this.bgmOn || this.muted || this.adPaused) {
        this._stopBgmAudio();
        this._stopFallback();
        this.bgmMode = 'off';
        return;
      }
      if (!this.unlocked) return;
      this._switchTrack(this.wantTrack || 'home');
    },

    _stopBgmAudio() {
      this._fadeGen += 1;
      if (this._fadeTimer) {
        clearInterval(this._fadeTimer);
        this._fadeTimer = null;
      }
      const a = this.bgmEl;
      if (a) {
        try {
          a.volume = 0;
          if (!a.paused) a.pause();
        } catch (e) {}
      }
    },

    /* ---- 광고·백그라운드: 멈췄다가 이어서 재생 ---- */
    pauseForAd() {
      if (this.adPaused) return;
      this.adPaused = true;
      this._stopBgmAudio();
      this._stopFallback();
    },

    resumeAfterAd() {
      if (!this.adPaused) return;
      this.adPaused = false;
      if (this.bgmOn && !this.muted) this._applyBgm();
    },

    pauseForHidden() {
      if (!this.bgmEl || this.bgmEl.paused) return;
      this._wasPlaying = true;
      this._stopBgmAudio();
    },

    resumeFromHidden() {
      if (!this._wasPlaying) return;
      this._wasPlaying = false;
      if (this.bgmOn && !this.muted && !this.adPaused) this._applyBgm();
    },

    /* WebAudio 오르골 코드 루프 — <audio> 재생 실패 시 폴백 */
    _startFallback() {
      if (!this.bgmOn || this.muted || this.adPaused) return;
      this._stopBgmAudio();
      this.bgmMode = 'fallback';
      const ctx = this.ensure();
      if (!ctx || this.bgmTimer) return;
      const CHORDS = [
        [261.63, 329.63, 392.0], // C
        [196.0, 246.94, 293.66], // G
        [220.0, 261.63, 329.63], // Am
        [174.61, 220.0, 261.63]  // F
      ];
      const bar = () => {
        if (!this.bgmOn || this.muted) return;
        const chord = CHORDS[this.bgmStep % CHORDS.length];
        this.bgmStep += 1;
        chord.forEach((f, i) => {
          this._tone({ freq: f, type: 'triangle', dur: 2.4, gain: 0.028, delay: i * 0.18 });
          this._tone({ freq: f * 2, type: 'sine', dur: 1.6, gain: 0.014, delay: 0.5 + i * 0.26 });
        });
        const mel = chord[2] * 2;
        this._tone({ freq: mel, type: 'sine', dur: 1.1, gain: 0.018, delay: 1.4 });
      };
      bar();
      this.bgmTimer = setInterval(bar, 3200);
    },

    _stopFallback() {
      if (this.bgmTimer) clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    },

    /* 다음 곡들을 브라우저 캐시에 미리 받아 둔다(첫 전환의 빈틈 방지) */
    _prefetchSoon() {
      if (this._prefetched || typeof Audio === 'undefined') return;
      this._prefetched = true;
      /* 미니게임 곡은 화면 전환 직후 바로 필요하므로 먼저 받아 둔다(나머지 계절 곡은 전환 때 받는다) */
      const order = ['playful'].filter(Boolean);
      let i = 0;
      const step = () => {
        if (i >= order.length || !this.bgmOn || this.muted) return;
        const key = order[i++];
        if (!this._pre[key]) {
          try {
            const el = new Audio();
            el.preload = 'auto';
            el.muted = true;
            let url = BGM_BASE + (TRACKS[key] || TRACKS.home);
            try { url = new URL(url, window.location.href).href; } catch (e) {}
            el.src = url;
            el.load();
            this._pre[key] = el;
          } catch (e) {}
        }
        setTimeout(step, 900);
      };
      setTimeout(step, 1500);
    },

    /* 상태 점검용(테스트·디버그) */
    bgmInfo() {
      const a = this.bgmEl;
      return {
        on: this.bgmOn,
        muted: this.muted,
        mode: this.bgmMode,
        hasEl: !!a,
        paused: a ? a.paused : null,
        readyState: a ? a.readyState : null,
        currentTime: a ? Math.round(a.currentTime * 100) / 100 : null,
        src: a ? a.currentSrc || a.src : null,
        volume: a ? Math.round(a.volume * 100) / 100 : null,
        scene: this.scene,
        track: this.currentTrack,
        want: this.wantTrack,
        adPaused: this.adPaused,
        switches: this._seq,
        fallback: !!this.bgmTimer
      };
    },

    _tone({ freq = 440, to = null, type = 'sine', dur = 0.15, gain = 0.18, delay = 0, curve = 'exp' }) {
      const ctx = this.ensure();
      if (!ctx || this.muted) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (to && to !== freq) {
        if (curve === 'exp') osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
        else osc.frequency.linearRampToValueAtTime(to, t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.03, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },

    _noise({ dur = 0.2, gain = 0.12, from = 800, to = 2000, type = 'bandpass', q = 1, delay = 0 }) {
      const ctx = this.ensure();
      if (!ctx || this.muted) return;
      const t0 = ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(from, t0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, to), t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    },

    /* ---- 실제 소리들 ---- */
    tap() {
      this._tone({ freq: 640, to: 720, type: 'triangle', dur: 0.07, gain: 0.09 });
    },
    click() {
      this._tone({ freq: 380, to: 440, type: 'sine', dur: 0.06, gain: 0.07 });
    },
    coin() {
      this._tone({ freq: 1046, type: 'triangle', dur: 0.09, gain: 0.10 });
      this._tone({ freq: 1568, type: 'triangle', dur: 0.12, gain: 0.08, delay: 0.07 });
    },
    success() {
      [523.25, 659.25, 783.99].forEach((f, i) =>
        this._tone({ freq: f, type: 'triangle', dur: 0.22, gain: 0.10, delay: i * 0.075 })
      );
    },
    great() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        this._tone({ freq: f, type: 'triangle', dur: 0.28, gain: 0.11, delay: i * 0.07 })
      );
      this._noise({ dur: 0.35, gain: 0.05, from: 2400, to: 5200, q: 1.4, delay: 0.05 });
    },
    fail() {
      this._tone({ freq: 240, to: 150, type: 'sawtooth', dur: 0.22, gain: 0.07, curve: 'lin' });
    },
    meow() {
      this._tone({ freq: 520, to: 780, type: 'triangle', dur: 0.12, gain: 0.16 });
      this._tone({ freq: 780, to: 460, type: 'triangle', dur: 0.18, gain: 0.14, delay: 0.11 });
    },
    hiss() {
      this._noise({ dur: 0.22, gain: 0.10, from: 1500, to: 2600, q: 0.9 });
    },
    purr(on) {
      const ctx = this.ensure();
      if (!ctx) return;
      if (!on) {
        if (this.purrNodes) {
          const { gain, oscs } = this.purrNodes;
          const t = ctx.currentTime;
          try {
            gain.gain.cancelScheduledValues(t);
            gain.gain.setValueAtTime(gain.gain.value, t);
            gain.gain.linearRampToValueAtTime(0.0001, t + 0.12);
            setTimeout(() => {
              oscs.forEach((o) => {
                try {
                  o.stop();
                  o.disconnect();
                } catch (e) {}
              });
            }, 160);
          } catch (e) {}
          this.purrNodes = null;
        }
        return;
      }
      if (this.purrNodes || this.muted) return;
      const t = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.18);
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 55;
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 110;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 22;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.master);
      osc1.start(t);
      osc2.start(t);
      lfo.start(t);
      this.purrNodes = { gain, oscs: [osc1, osc2, lfo] };
    },
    sleep() {
      [392, 329.6, 261.6].forEach((f, i) =>
        this._tone({ freq: f, type: 'sine', dur: 0.5, gain: 0.07, delay: i * 0.16 })
      );
    },
    pour() {
      this._noise({ dur: 0.28, gain: 0.09, from: 1400, to: 3200, q: 1.6 });
    },
    brush() {
      this._noise({ dur: 0.16, gain: 0.06, from: 900, to: 2600, q: 0.8 });
    },
    whoosh() {
      this._noise({ dur: 0.14, gain: 0.05, from: 500, to: 1800, q: 1.2 });
    },
    chime() {
      [659.25, 987.77].forEach((f, i) =>
        this._tone({ freq: f, type: 'sine', dur: 0.6, gain: 0.08, delay: i * 0.12 })
      );
    },
    /* ---- v12: 미니게임·아지트 손맛용 짧은 합성음 ---- */
    /* 콤보 단계(step 0~)에 따라 펜타토닉(도-레-미-솔-라)으로 올라가는 짧은 팝 */
    pop(step) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
      const i = Math.max(0, Math.min(scale.length - 1, Math.round(step || 0)));
      this._tone({ freq: scale[i] * 0.5, to: scale[i], type: 'sine', dur: 0.09, gain: 0.10 });
    },
    /* 짧은 골골송 한 번(0.7초) — 아지트 소품 반응 */
    purrPulse(ms) {
      if (this.muted) return;
      this.purr(true);
      clearTimeout(this._purrT);
      this._purrT = setTimeout(() => this.purr(false), Math.max(250, ms || 760));
    },
    /* 낮고 묵직한 착지음 */
    thud() {
      this._tone({ freq: 150, to: 70, type: 'triangle', dur: 0.09, gain: 0.12 });
      this._noise({ dur: 0.07, gain: 0.05, from: 400, to: 160, q: 0.9 });
    },
    /* 물이 튀는 소리 */
    splash() {
      this._noise({ dur: 0.12, gain: 0.08, from: 2400, to: 700, q: 1.2 });
      this._tone({ freq: 900, to: 1400, type: 'sine', dur: 0.07, gain: 0.05 });
    },
    /* 반짝이(청결·정리 완료) */
    sparkle() {
      this._tone({ freq: 1318.5, type: 'triangle', dur: 0.10, gain: 0.08 });
      this._tone({ freq: 1760, type: 'triangle', dur: 0.14, gain: 0.06, delay: 0.06 });
    },
    play(name) {
      const fn = this[name];
      if (typeof fn === 'function') fn.call(this);
    }
  };

  /* 첫 터치에서 오디오 잠금 해제 + 배경음악 시작 (모바일 브라우저는 제스처 안에서 play()를 허용) */
  document.addEventListener(
    'pointerdown',
    () => {
      Engine.unlock();
      if (Engine.bgmOn && !Engine.muted) Engine._applyBgm();
      Engine._prefetchSoon();
    },
    { capture: true, passive: true }
  );

  /* 앱을 뒤로 보내면 멈추고, 돌아오면 이어서 재생 */
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') Engine.pauseForHidden();
      else Engine.resumeFromHidden();
    });
  }

  /* 첫 곡을 미리 받아 두면 첫 터치에서 바로 들린다 */
  if (typeof document !== 'undefined') {
    if (document.body) Engine.warm();
    else document.addEventListener('DOMContentLoaded', () => Engine.warm());
  }

  CM.audio = Engine;
})();
