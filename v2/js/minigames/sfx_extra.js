// sfx_extra.js — 한지 수채화 감성 WebAudio 효과음 6종 (대선(@daeseon9)님 비서 모듈 원문)
// sfx_extra.js
// 한지 수채화 감성 WebAudio 효과음 6종 합성 모듈 (외부 에셋 없음)

let sharedAudioCtx = null;

function getAudioContext(externalCtx) {
  if (externalCtx) return externalCtx;
  if (!sharedAudioCtx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/** 1) 골골송 (부드러운 저주파 진동) */
export function playPurr(audioCtx, duration = 0.9) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(28, now);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(14, now);
  lfoGain.gain.setValueAtTime(6, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(160, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.15);
  gain.gain.setValueAtTime(0.08, now + duration - 0.2);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + duration);
  lfo.stop(now + duration);
}

/** 2) 물방울 (맑은 피치 상승 사인파) */
export function playWaterDrop(audioCtx) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(1280, now + 0.09);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.17);
}

/** 3) 놋쇠 풍경 소리 (은은한 배음 + 긴 잔향) */
export function playBrassWindchime(audioCtx) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  const partials = [
    { freq: 1046.5, amp: 0.09, dur: 1.4 },
    { freq: 1568.0, amp: 0.05, dur: 1.1 },
    { freq: 2349.3, amp: 0.03, dur: 0.8 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(p.amp, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + p.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.02);
  }
}

/** 4) 폴라로이드 셔터 (찰칵 + 짧은 모터감) */
export function playPolaroidShutter(audioCtx) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // 두 번째 미세 클릭
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(320, now + 0.06);
  clickOsc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
  clickGain.gain.setValueAtTime(0.08, now + 0.06);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now + 0.06);
  clickOsc.stop(now + 0.12);
}

/** 5) 축제 불꽃 (상승 휘파람 + 부드러운 폭죽 파열음) */
export function playFestivalFirework(audioCtx) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  // 상승 휘파람
  const whistle = ctx.createOscillator();
  const wGain = ctx.createGain();
  whistle.type = 'sine';
  whistle.frequency.setValueAtTime(420, now);
  whistle.frequency.exponentialRampToValueAtTime(1350, now + 0.28);
  wGain.gain.setValueAtTime(0.001, now);
  wGain.gain.linearRampToValueAtTime(0.06, now + 0.05);
  wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  whistle.connect(wGain);
  wGain.connect(ctx.destination);
  whistle.start(now);
  whistle.stop(now + 0.31);

  // 파열음 (0.3초 뒤)
  const burstStart = now + 0.3;
  const len = Math.floor(ctx.sampleRate * 0.45);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(950, burstStart);
  lp.frequency.exponentialRampToValueAtTime(220, burstStart + 0.42);

  const bGain = ctx.createGain();
  bGain.gain.setValueAtTime(0.2, burstStart);
  bGain.gain.exponentialRampToValueAtTime(0.001, burstStart + 0.44);

  src.connect(lp);
  lp.connect(bGain);
  bGain.connect(ctx.destination);
  src.start(burstStart);
}

/** 6) 업적 달성 종소리 (따뜻한 3화음 아르페지오) */
export function playAchievementChime(audioCtx) {
  const ctx = getAudioContext(audioCtx);
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.085;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.56);
  });
}

export default {
  playPurr,
  playWaterDrop,
  playBrassWindchime,
  playPolaroidShutter,
  playFestivalFirework,
  playAchievementChime,
};
