// ambient_sfx.js — WebAudio 환경 앰비언트 사운드 생성기 rain/waves/night (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 WebAudio 환경 앰비언트 사운드 생성기 (ambient_sfx.js)
 * - 외부 오디오 파일 없이 WebAudio 필터 노이즈·LFO로 rain / waves / night 구현
 */
export class AmbientSFX {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.currentMode = null;
    this.volume = 0.28;
    this._cleanupFns = [];
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _createPinkNoiseBuffer(seconds = 4) {
    const sr = this.ctx.sampleRate;
    const length = sr * seconds;
    const buffer = this.ctx.createBuffer(1, length, sr);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  _startNoiseSource(buffer) {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.start();
    this._cleanupFns.push(() => {
      try { src.stop(); src.disconnect(); } catch (_) {}
    });
    return src;
  }

  play(mode, volume = this.volume) {
    if (!["rain", "waves", "night"].includes(mode)) return;
    if (this.currentMode === mode) {
      this.setVolume(volume);
      return;
    }
    this.stop(80);
    this._ensureContext();
    this.volume = volume;
    this.currentMode = mode;

    const now = this.ctx.currentTime;
    const noiseBuf = this._createPinkNoiseBuffer(4);

    if (mode === "rain") {
      const src = this._startNoiseSource(noiseBuf);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1150;
      bp.Q.value = 0.65;

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3400;

      src.connect(bp);
      bp.connect(lp);
      lp.connect(this.masterGain);
    } else if (mode === "waves") {
      const src = this._startNoiseSource(noiseBuf);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;

      const swellGain = this.ctx.createGain();
      swellGain.gain.value = 0.55;

      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.11;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 0.42;

      lfo.connect(lfoGain);
      lfoGain.connect(swellGain.gain);
      lfo.start();
      this._cleanupFns.push(() => {
        try { lfo.stop(); lfo.disconnect(); } catch (_) {}
      });

      src.connect(lp);
      lp.connect(swellGain);
      swellGain.connect(this.masterGain);
    } else if (mode === "night") {
      // 은은한 밤바람 바닥음 + 풀벌레/귀뚜라미 펄스
      const src = this._startNoiseSource(noiseBuf);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 380;
      const windGain = this.ctx.createGain();
      windGain.gain.value = 0.25;
      src.connect(lp);
      lp.connect(windGain);
      windGain.connect(this.masterGain);

      const triggerChirp = () => {
        if (this.currentMode !== "night" || !this.ctx) return;
        const t = this.ctx.currentTime;
        const baseFreq = 3850 + Math.random() * 550;
        for (let i = 0; i < 3; i++) {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = baseFreq;
          const start = t + i * 0.065;
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(0.055, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 0.052);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(start);
          osc.stop(start + 0.055);
        }
      };
      const timer = setInterval(() => {
        if (Math.random() < 0.72) triggerChirp();
      }, 1500);
      this._cleanupFns.push(() => clearInterval(timer));
    }

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.6);
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain && this.currentMode) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.2);
    }
  }

  stop(fadeMs = 300) {
    if (!this.ctx || !this.masterGain) {
      this.currentMode = null;
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeMs / 1000);
    const fns = this._cleanupFns.splice(0);
    setTimeout(() => fns.forEach((fn) => fn()), fadeMs + 20);
    this.currentMode = null;
  }

  toggle(mode, volume = this.volume) {
    if (this.currentMode === mode) {
      this.stop();
      return null;
    }
    this.play(mode, volume);
    return mode;
  }

  getCurrentMode() {
    return this.currentMode;
  }
}

export const ambientSFX = new AmbientSFX();
