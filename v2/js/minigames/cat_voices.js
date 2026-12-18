// cat_voices.js — 고양이 상황별 음성 7종 재생 매니저 (알밤2호(@albam2ho9)님 비서 모듈 원문, hiss 7번째 키 추가)
/**
 * 〈길냥이 메이커 2.0〉 고양이 상황별 음성 재생 매니저 (cat_voices.js)
 * - 외부 라이브러리 없는 바닐라 JS ES Module
 * - playCatVoice(key, { volume, muted }) 호출 시 assets/voices/{key}.mp3 우선 재생
 * - 파일 부재·재생 실패 시 상황별 WebAudio 합성 고양이 울음소리로 자동 폴백
 */

export const CAT_VOICE_KEYS = Object.freeze([
  "meow",
  "purr",
  "chatter",
  "growl",
  "grumble",
  "kitten_mew",
  "hiss" // 7번째: 하악질 — 영역 싸움 · 발톱 깎기 거절 · 기분 나쁜 터치
]);

const VOICE_BASE_PATH = "assets/voices";
const failedAssetKeys = new Set();
const activeHtmlAudios = new Set();
let sharedAudioCtx = null;

function normalizeVolume(vol) {
  if (typeof vol !== "number" || !Number.isFinite(vol)) return 0.8;
  const scaled = vol > 1 ? vol / 100 : vol;
  return Math.max(0, Math.min(1, scaled));
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!sharedAudioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    sharedAudioCtx = new AC();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function createNoiseBuffer(ac, durationSec) {
  const sampleRate = ac.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ac.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // 부드러운 브라운/핑크 계열 노이즈 섞기
    lastOut = (lastOut + 0.06 * white) / 1.06;
    data[i] = white * 0.45 + lastOut * 1.8;
  }
  return buffer;
}

function attachVibrato(ac, targetParam, startTime, duration, rateHz = 6.5, depthHz = 12) {
  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(rateHz, startTime);
  lfoGain.gain.setValueAtTime(depthHz, startTime);
  lfo.connect(lfoGain);
  lfoGain.connect(targetParam);
  lfo.start(startTime);
  lfo.stop(startTime + duration + 0.02);
}

/**
 * 상황별 WebAudio 합성 고양이 울음소리
 */
export function synthesizeCatVoice(key, rawVolume = 0.8) {
  const ac = getAudioContext();
  const volume = normalizeVolume(rawVolume);
  if (!ac || volume <= 0) return false;

  const now = ac.currentTime;
  const master = ac.createGain();
  master.gain.setValueAtTime(volume, now);
  master.connect(ac.destination);

  switch (key) {
    case "meow": {
      // 기본 야옹: 부드러운 피치 아치 + 모음 포르만트(F1/F2) + 미세 비브라토
      const dur = 0.56;
      const osc1 = ac.createOscillator();
      const osc2 = ac.createOscillator();
      osc1.type = "sawtooth";
      osc2.type = "triangle";

      osc1.frequency.setValueAtTime(410, now);
      osc1.frequency.exponentialRampToValueAtTime(610, now + 0.16);
      osc1.frequency.exponentialRampToValueAtTime(360, now + dur);

      osc2.frequency.setValueAtTime(820, now);
      osc2.frequency.exponentialRampToValueAtTime(1220, now + 0.16);
      osc2.frequency.exponentialRampToValueAtTime(720, now + dur);

      attachVibrato(ac, osc1.frequency, now + 0.08, dur - 0.08, 6.2, 11);

      const f1 = ac.createBiquadFilter();
      f1.type = "bandpass";
      f1.Q.setValueAtTime(3.2, now);
      f1.frequency.setValueAtTime(720, now);
      f1.frequency.exponentialRampToValueAtTime(1250, now + 0.18);
      f1.frequency.exponentialRampToValueAtTime(640, now + dur);

      const f2 = ac.createBiquadFilter();
      f2.type = "bandpass";
      f2.Q.setValueAtTime(4.0, now);
      f2.frequency.setValueAtTime(1550, now);
      f2.frequency.exponentialRampToValueAtTime(2250, now + 0.18);
      f2.frequency.exponentialRampToValueAtTime(1350, now + dur);

      const env = ac.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.06);
      env.gain.setValueAtTime(0.24, now + 0.3);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      const osc2Gain = ac.createGain();
      osc2Gain.gain.setValueAtTime(0.35, now);

      osc1.connect(f1);
      osc1.connect(f2);
      osc2.connect(osc2Gain);
      osc2Gain.connect(f1);

      f1.connect(env);
      f2.connect(env);
      env.connect(master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
      return true;
    }

    case "purr": {
      // 기분 좋을 때 골골골: 26Hz 진폭 변조(LFO) + 저역 공명 + 숨소리 노이즈
      const dur = 1.15;
      const osc = ac.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(54, now);

      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(260, now);
      lp.Q.setValueAtTime(1.8, now);

      const amGain = ac.createGain();
      amGain.gain.setValueAtTime(0.14, now);

      const lfo = ac.createOscillator();
      const lfoDepth = ac.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(26, now);
      lfoDepth.gain.setValueAtTime(0.11, now);
      lfo.connect(lfoDepth);
      lfoDepth.connect(amGain.gain);

      const noise = ac.createBufferSource();
      noise.buffer = createNoiseBuffer(ac, dur);
      const noiseBp = ac.createBiquadFilter();
      noiseBp.type = "bandpass";
      noiseBp.frequency.setValueAtTime(320, now);
      noiseBp.Q.setValueAtTime(1.5, now);
      const noiseGain = ac.createGain();
      noiseGain.gain.setValueAtTime(0.06, now);

      const env = ac.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(1.0, now + 0.14);
      env.gain.setValueAtTime(0.95, now + 0.48);
      env.gain.linearRampToValueAtTime(0.45, now + 0.62);
      env.gain.linearRampToValueAtTime(0.95, now + 0.78);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(lp);
      lp.connect(amGain);
      amGain.connect(env);

      noise.connect(noiseBp);
      noiseBp.connect(noiseGain);
      noiseGain.connect(env);

      env.connect(master);

      osc.start(now);
      lfo.start(now);
      noise.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);
      noise.stop(now + dur + 0.02);
      return true;
    }

    case "chatter": {
      // 새·장난감을 보고 채터링: 짧고 스타카토한 "까까까깍" 4연타
      const offsets = [0, 0.085, 0.17, 0.27];
      offsets.forEach((offset, idx) => {
        const t = now + offset;
        const pulseDur = idx === offsets.length - 1 ? 0.075 : 0.052;

        const osc = ac.createOscillator();
        osc.type = "square";
        const baseFreq = 980 - idx * 45 + (Math.random() - 0.5) * 40;
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(480, t + pulseDur);

        const bp = ac.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1750, t);
        bp.Q.setValueAtTime(2.6, t);

        const noise = ac.createBufferSource();
        noise.buffer = createNoiseBuffer(ac, pulseDur);
        const nFilter = ac.createBiquadFilter();
        nFilter.type = "highpass";
        nFilter.frequency.setValueAtTime(1400, t);
        const nGain = ac.createGain();
        nGain.gain.setValueAtTime(0.09, t);

        const env = ac.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(0.24, t + 0.008);
        env.gain.exponentialRampToValueAtTime(0.001, t + pulseDur);

        osc.connect(bp);
        bp.connect(env);
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(env);
        env.connect(master);

        osc.start(t);
        noise.start(t);
        osc.stop(t + pulseDur + 0.01);
        noise.stop(t + pulseDur + 0.01);
      });
      return true;
    }

    case "growl": {
      // 화날 때 롸우!: 거친 저음 톱니파 + 포르만트 + 하악질 노이즈 버스트
      const dur = 0.62;
      const osc = ac.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(235, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(125, now + dur);

      attachVibrato(ac, osc.frequency, now, dur, 22, 18);

      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(620, now);
      bp.frequency.exponentialRampToValueAtTime(920, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(480, now + dur);
      bp.Q.setValueAtTime(2.0, now);

      const noise = ac.createBufferSource();
      noise.buffer = createNoiseBuffer(ac, dur);
      const nBp = ac.createBiquadFilter();
      nBp.type = "bandpass";
      nBp.frequency.setValueAtTime(2100, now);
      nBp.Q.setValueAtTime(1.1, now);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.16, now);

      const env = ac.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.34, now + 0.05);
      env.gain.setValueAtTime(0.28, now + 0.28);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(bp);
      bp.connect(env);
      noise.connect(nBp);
      nBp.connect(nGain);
      nGain.connect(env);
      env.connect(master);

      osc.start(now);
      noise.start(now);
      osc.stop(now + dur + 0.02);
      noise.stop(now + dur + 0.02);
      return true;
    }

    case "grumble": {
      // 투덜투덜 거림: 닫힌 입 공명의 2음절 중저음 웅얼거림
      const syllables = [
        { offset: 0, dur: 0.22, fStart: 220, fEnd: 170 },
        { offset: 0.25, dur: 0.28, fStart: 240, fEnd: 155 }
      ];
      syllables.forEach((s) => {
        const t = now + s.offset;
        const osc = ac.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(s.fStart, t);
        osc.frequency.exponentialRampToValueAtTime(s.fEnd, t + s.dur);
        attachVibrato(ac, osc.frequency, t, s.dur, 13, 8);

        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(640, t);
        lp.Q.setValueAtTime(2.8, t);

        const env = ac.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(0.24, t + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, t + s.dur);

        osc.connect(lp);
        lp.connect(env);
        env.connect(master);

        osc.start(t);
        osc.stop(t + s.dur + 0.02);
      });
      return true;
    }

    case "kitten_mew": {
      // 새끼 시절 삐약: 높고 가녀린 고주파 아치 + 맑은 포르만트
      const dur = 0.3;
      const osc = ac.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(820, now + dur);

      const overtone = ac.createOscillator();
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(1720, now);
      overtone.frequency.exponentialRampToValueAtTime(2360, now + 0.09);
      overtone.frequency.exponentialRampToValueAtTime(1640, now + dur);

      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.setValueAtTime(2.2, now);

      const overtoneGain = ac.createGain();
      overtoneGain.gain.setValueAtTime(0.25, now);

      const env = ac.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(bp);
      overtone.connect(overtoneGain);
      overtoneGain.connect(bp);
      bp.connect(env);
      env.connect(master);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + dur + 0.02);
      overtone.stop(now + dur + 0.02);
      return true;
    }

    case "hiss": {
      // 하악질: 카아악! 고주파 화이트/핑크 노이즈 밴드패스 + 날카로운 어택, 끝에서 피치가 떨어지는 기식
      const dur = 0.62;
      const white = ac.createBufferSource();
      white.buffer = createNoiseBuffer(ac, dur + 0.05);
      const pink = ac.createBufferSource();
      pink.buffer = createNoiseBuffer(ac, dur + 0.05);
      pink.playbackRate.setValueAtTime(0.62, now);

      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2400, now);
      hp.Q.setValueAtTime(0.7, now);

      const bpHigh = ac.createBiquadFilter();
      bpHigh.type = "bandpass";
      bpHigh.frequency.setValueAtTime(5600, now);
      bpHigh.frequency.linearRampToValueAtTime(3800, now + dur);
      bpHigh.Q.setValueAtTime(1.6, now);

      const bpMid = ac.createBiquadFilter();
      bpMid.type = "bandpass";
      bpMid.frequency.setValueAtTime(2900, now);
      bpMid.frequency.exponentialRampToValueAtTime(4300, now + 0.1);
      bpMid.frequency.linearRampToValueAtTime(3100, now + dur);
      bpMid.Q.setValueAtTime(2.1, now);

      const env = ac.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.34, now + 0.02);
      env.gain.setValueAtTime(0.27, now + 0.18);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      const body = ac.createOscillator();
      body.type = "sawtooth";
      body.frequency.setValueAtTime(1950, now);
      body.frequency.exponentialRampToValueAtTime(1120, now + dur);
      const bodyGain = ac.createGain();
      bodyGain.gain.setValueAtTime(0.06, now);

      white.connect(hp);
      hp.connect(bpHigh);
      bpHigh.connect(env);
      pink.connect(bpMid);
      bpMid.connect(env);
      body.connect(bodyGain);
      bodyGain.connect(env);
      env.connect(master);

      white.start(now);
      pink.start(now);
      body.start(now);
      white.stop(now + dur + 0.02);
      pink.stop(now + dur + 0.02);
      body.stop(now + dur + 0.02);
      return true;
    }

    default:
      // 알 수 없는 키가 들어오면 기본 meow로 안전하게 처리
      return synthesizeCatVoice("meow", rawVolume);
  }
}

/**
 * 고양이 상황별 음성 재생
 * @param {"meow"|"purr"|"chatter"|"growl"|"grumble"|"kitten_mew"|"hiss"} key
 * @param {{ volume?: number, muted?: boolean }} [options]
 * @returns {Promise<{ source: "mp3"|"webaudio"|"muted", key: string }>}
 */
export async function playCatVoice(key, options = {}) {
  const { volume = 0.8, muted = false } = options || {};
  if (muted) {
    return { source: "muted", key };
  }

  const safeKey = CAT_VOICE_KEYS.includes(key) ? key : "meow";
  const normVol = normalizeVolume(volume);
  if (normVol <= 0) {
    return { source: "muted", key: safeKey };
  }

  // 이전에 파일 로드에 실패한 키이거나 Audio API가 없는 환경이면 즉시 WebAudio 폴백
  if (failedAssetKeys.has(safeKey) || typeof Audio === "undefined") {
    synthesizeCatVoice(safeKey, normVol);
    return { source: "webaudio", key: safeKey };
  }

  const src = `${VOICE_BASE_PATH}/${safeKey}.mp3`;

  return new Promise((resolve) => {
    const audio = new Audio(src);
    audio.volume = normVol;
    let settled = false;

    const cleanup = () => {
      audio.removeEventListener("error", onFail);
      audio.removeEventListener("ended", onEnded);
    };

    const onFail = () => {
      if (settled) return;
      settled = true;
      cleanup();
      activeHtmlAudios.delete(audio);
      failedAssetKeys.add(safeKey);
      synthesizeCatVoice(safeKey, normVol);
      resolve({ source: "webaudio", key: safeKey });
    };

    const onEnded = () => {
      cleanup();
      activeHtmlAudios.delete(audio);
    };

    audio.addEventListener("error", onFail, { once: true });
    audio.addEventListener("ended", onEnded, { once: true });

    try {
      activeHtmlAudios.add(audio);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (settled) return;
            settled = true;
            resolve({ source: "mp3", key: safeKey });
          })
          .catch(() => {
            onFail();
          });
      } else {
        settled = true;
        resolve({ source: "mp3", key: safeKey });
      }
    } catch {
      onFail();
    }
  });
}

/**
 * 재생 중인 mp3 오디오 정지
 */
export function stopCatVoices() {
  for (const audio of activeHtmlAudios) {
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  activeHtmlAudios.clear();
}

/**
 * mp3 존재 여부 사전 확인 및 프리로드 (선택 사용)
 */
export function preloadCatVoices(keys = CAT_VOICE_KEYS) {
  if (typeof Audio === "undefined") return;
  for (const key of keys) {
    if (failedAssetKeys.has(key)) continue;
    const audio = new Audio(`${VOICE_BASE_PATH}/${key}.mp3`);
    audio.preload = "auto";
    audio.addEventListener(
      "error",
      () => {
        failedAssetKeys.add(key);
      },
      { once: true }
    );
  }
}
