// event_result_fx_v48.js — v4.8 자동진행 2택 상황 선택 '살아있는 결과 컷'
//  대선님 실플레이 지적(3번째 핵심 부실 원인):
//   "자동진행하다 이벤트 떠서 뭔가를 선택하면 그냥 텍스트로 끝나니까 감흥이 없어"
//
//  선택 버튼을 탭한 직후 1.5초(1.2~1.8초)의 결과 컷을 띄운다.
//   · 등급 3단 연출
//       great/good (성공·대박) : 금빛 글로우 + 방사형 빛줄기 + 반짝이/발바닥/하트 파티클 버스트
//                                 + 현재 품종 원본 스프라이트(happy/jump) 스쿼시·스트레치 바운스
//                                 + Web Audio 팡파레/차임 + voices/ 기분 좋은 야옹 + 스탯/엽전 뱃지 카운트업
//       neutral (무난·안전·시간초과 자동선택) : 따뜻한 한지 빛 번짐 + 나뭇잎/먼지 파티클
//                                 + 기본 표정(hungry) 살짝 끄덕 + 우드블록/도리밍 + 간결한 뱃지
//       miss (삐끗·실패)       : 화면 짧은 흔들림 + 어두운 붉은/남색 비네트 플래시 + 땀방울/먹구름
//                                 + angry 원본 스프라이트 움찔·쭈그러듦 + 하강음/낮은 야옹 + 떨어지는 뱃지
//   · 선택지 상황 수채화(4:3 한지 수채화)에 상황 맞춤 짧은 도장이 "탁!" 찍힌다 (대성공!/잘 피했다!/앗, 들렸다!/시간 초과 …)
//   · 결과 컷 연출 중 화면 아무 곳이나 한 번 더 탭하면 즉시 다음 칸(터치 스킵) · 안 누르면 durationMs 뒤 자동 진행
//   · CM.audio.muted / sfxVolume 0 이면 무음 · prefers-reduced-motion: reduce 면 과한 흔들림·파티클 완화
//   · 스프라이트는 assets/sprites/{품종}_{happy,hungry,jump,angry}.webp 원본만 사용(덧그린 눈 금지)

import { scaleRewardDeltaV49 } from '../core/reward_grades_v49.js';

export const EVENT_RESULT_CUT_MS_V48 = 1500;

export const EVENT_RESULT_TIERS_V48 = Object.freeze(['great', 'good', 'neutral', 'miss']);

export const RESULT_TIER_FAMILY_V48 = Object.freeze({
  great: 'success',
  good: 'success',
  neutral: 'neutral',
  miss: 'miss',
});

/** 상황 맞춤 짧은 도장 — 성공/대박 (ok) */
export const STAMP_OK_V48 = Object.freeze({
  social_fish_box: '문 활짝!',
  social_tabby_greet: '새 친구!',
  social_vet_wave: '싹싹 인사!',
  social_bakery_smell: '냄새 성공!',
  social_conv_store: '간식 GET!',
  social_postman_bike: '앞발 답례!',
  social_kids_play: '신나게 놀기!',
  social_grandma_bench: '옆자리!',
  social_flower_shop: '꽃 한 송이!',
  social_umbrella_share: '우산 쏙!',
  train_bowl_balance: '균형 성공!',
  train_brush_ritual: '뽀송뽀송!',
  train_call_name: '바로 달려!',
  train_high_jump: '가뿐 착지!',
  train_claw_control: '발톱 정돈!',
  train_mirror_pose: '당당 자세!',
  train_string_dodge: '잘 피했다!',
  train_quiet_sit: '얌전 기다려!',
  train_morning_stretch: '쭉— 기지개!',
  train_puddle_step: '가뿐 점프!',
});

/** 상황 맞춤 짧은 도장 — 삐끗 (miss) */
export const STAMP_MISS_V48 = Object.freeze({
  social_fish_box: '멈칫…',
  social_tabby_greet: '하악…',
  social_vet_wave: '숨었다…',
  social_bakery_smell: '아쉽게…',
  social_conv_store: '모른 척…',
  social_postman_bike: '깜짝…',
  social_kids_play: '시무룩…',
  social_grandma_bench: '멀리서…',
  social_flower_shop: '꼼짝…',
  social_umbrella_share: '흠뻑…',
  train_bowl_balance: '데구루루…',
  train_brush_ritual: '부스스…',
  train_call_name: '꼬리만…',
  train_high_jump: '미끌…',
  train_claw_control: '부스럭…',
  train_mirror_pose: '첨벙…',
  train_string_dodge: '들켰다…',
  train_quiet_sit: '냠냠 먼저…',
  train_morning_stretch: '늦잠…',
  train_puddle_step: '첨벙…',
});

export const STAMP_TIMEOUT_V48 = '시간 초과';

const GRADE_RIBBON_V48 = Object.freeze({
  great: '👑 대성공!',
  good: '✨ 성공!',
  neutral: '⏳ 자동 선택',
  miss: '💧 삐끗!',
});

const CAT_CUT_V48 = Object.freeze({
  great: 'jump',
  good: 'happy',
  neutral: 'hungry', // 눈 뜬 기본 표정(원본)에 살짝 끄덕
  miss: 'angry',
});

// v4.8.2 (S-3) — 능력치 표준 용어 '야생'(STAT_LABEL.wild)으로 통일(결과 컷 뱃지 '−1 야생')
const STAT_KO_V48 = Object.freeze({
  obedience: '순응',
  wild: '야생',
  curiosity: '호기심',
  bond: '유대감',
  stamina: '체력',
});

const NEED_KO_V48 = Object.freeze({ full: '배부름', clean: '청결', health: '건강' });

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rand = (a, b) => a + Math.random() * (b - a);

/* =========================================================================
 * 순수 판정/문구 함수 (QA·단위 검증용 export)
 * ========================================================================= */

/** 결과 등급 3단(세부 4종) 판정 — v4.9: S(120%) = great · A(110%) = good · 시간초과·접힘 = neutral · 오답(자동 70%) = miss */
export function classifyChoiceResultV48(outcome) {
  if (!outcome || typeof outcome !== 'object') return 'neutral';
  if (outcome.correct) {
    const pct = outcome.pct != null ? Number(outcome.pct) : Math.round((Number(outcome.mult) || 1.2) * 100);
    return pct >= 120 ? 'great' : 'good';
  }
  if (outcome.timedOut || outcome.folded) return 'neutral';
  return 'miss';
}

export function tierFamilyV48(tier) {
  return RESULT_TIER_FAMILY_V48[tier] || 'neutral';
}

/** 상황 맞춤 도장 문구 */
export function stampTextV48(tier, outcome, event) {
  const id = (event && event.id) || (outcome && outcome.eventId) || '';
  if (tier === 'great' || tier === 'good') return STAMP_OK_V48[id] || (tier === 'great' ? '대성공!' : '성공!');
  if (tier === 'neutral') return STAMP_TIMEOUT_V48;
  return STAMP_MISS_V48[id] || '앗, 삐끗!';
}

export function gradeRibbonV48(tier) {
  return GRADE_RIBBON_V48[tier] || GRADE_RIBBON_V48.neutral;
}

/** 감성 한 줄 대사 (긴 결과 설명은 짧은 인용으로 압축) — v4.9 자동 70% · S 120% · A 110% */
export function resultLineV48(tier, outcome) {
  const pct = outcome && outcome.pct != null ? Number(outcome.pct) : Math.round((Number(outcome && outcome.mult) || 0.7) * 100);
  if (tier === 'great') return `알맞은 선택! S ${pct}% (+${pct - 100}%)`;
  if (tier === 'good') return `알맞은 선택! A ${pct}% (+${pct - 100}%)`;
  if (tier === 'neutral') return `시간 초과 → 자동 선택 · 보상 ${pct}%`;
  return `아쉬운 선택… 자동 진행 ${pct}%`;
}

/** 결과 설명을 첫 문장 위주 짧은 인용으로 압축 */
export function shortQuoteV48(text, max = 30) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const m = /^(.*?[.!?。])(?:\s|$)/.exec(s);
  const first = (m ? m[1] : s).trim();
  const t = first.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

/**
 * 실제 반영된 결과(entry)에서 뱃지 목록을 만든다.
 *  · appliedStats(+6 야생 등) · 엽전(+4 엽전) · 사료 · 기분 · 배부름/청결/건강 · 체력 · 앨범 조각
 *  · entry 가 없으면 slot.rewards × outcome.mult 로 폴백
 */
export function buildResultBadgesV48(entry, outcome, slot) {
  const badges = [];
  const e = entry && typeof entry === 'object' ? entry : {};
  const push = (key, text, dir, kind, value) => badges.push({ key, text, dir: dir || 'up', kind: kind || 'stat', value: Number(value) || 0 });
  const applied = e.appliedStats && typeof e.appliedStats === 'object' ? e.appliedStats : null;
  if (applied && Object.keys(applied).length) {
    for (const [k, v] of Object.entries(applied)) {
      const n = Math.round(Number(v) || 0);
      if (!n) continue;
      push(k, `${n > 0 ? '+' : ''}${n} ${STAT_KO_V48[k] || k}`, n > 0 ? 'up' : 'down', 'stat', n);
    }
  }
  if (Number(e.coinGain)) push('coins', `+${Math.round(Number(e.coinGain))} 엽전`, 'up', 'coin', Number(e.coinGain));
  if (Number(e.foodGain)) push('food', `+${Math.round(Number(e.foodGain))} 사료`, 'up', 'food', Number(e.foodGain));
  if (Number(e.moodDelta)) {
    const n = Math.round(Number(e.moodDelta));
    push('mood', `기분 ${n > 0 ? '+' : ''}${n}`, n > 0 ? 'up' : 'down', 'mood', n);
  }
  const needs = e.needsDelta && typeof e.needsDelta === 'object' ? e.needsDelta : {};
  for (const [k, v] of Object.entries(needs)) {
    const n = Math.round(Number(v) || 0);
    if (!n) continue;
    push(`need_${k}`, `${NEED_KO_V48[k] || k} ${n > 0 ? '+' : ''}${n}`, n > 0 ? 'up' : 'down', 'need', n);
  }
  if (Number(e.staminaDelta)) {
    const n = Math.round(Number(e.staminaDelta));
    push('staminaDelta', `체력 ${n > 0 ? '+' : ''}${n}`, n > 0 ? 'up' : 'down', 'stat', n);
  }
  if (Number(e.albumShardsGained)) {
    push('shards', `🧩 앨범 조각 +${Math.round(Number(e.albumShardsGained))}`, 'up', 'shard', Number(e.albumShardsGained));
  }
  // 폴백: 반영 entry 가 없을 때(단위 테스트·비정상 경로) 편성 보상 × v4.9 퍼센트(scaleRewardDeltaV49 단일 규칙)
  if (!badges.length && slot && slot.rewards && typeof slot.rewards === 'object') {
    const pct = outcome && outcome.pct != null ? Number(outcome.pct) : Math.round((Number(outcome && outcome.mult) || 0.7) * 100);
    for (const [k, v] of Object.entries(slot.rewards)) {
      if (k === 'coins') continue;
      const n = scaleRewardDeltaV49(Number(v) || 0, pct);
      if (!n) continue;
      push(k, `${n > 0 ? '+' : ''}${n} ${STAT_KO_V48[k] || (NEED_KO_V48[k] || k)}`, n > 0 ? 'up' : 'down', 'stat', n);
    }
    if (Number(slot.rewards.coins)) push('coins', `+${scaleRewardDeltaV49(Number(slot.rewards.coins), pct)} 엽전`, 'up', 'coin', 0);
  }
  // v4.9 — 오답/시간 초과는 자동 진행 70%. 결과가 분명하게 보이도록 한 줄 칩
  const tier = classifyChoiceResultV48(outcome || {});
  if (tier === 'miss') push('note', '자동 진행 · 70%', 'down', 'note', 0);
  else if (tier === 'neutral') push('note', '자동 선택 · 70%', 'up', 'note', 0);
  return badges;
}

/** 현재 품종 원본 스프라이트 경로에서 다른 표정 컷으로 교체 (다른 품종 폴백 없음) */
export function spriteUrlForCutV48(base, cut) {
  const b = String(base || '');
  if (!b) return '';
  const re = /_(happy|sleepy|hungry|hunt|jump|angry)\.webp/i;
  if (re.test(b)) return b.replace(re, `_${cut}.webp`);
  return b;
}

/* =========================================================================
 * 오디오 — 본편 CM.audio + voices/ 원본 mp3만 사용 · 음소거 존중
 * ========================================================================= */

function readAudioStateV48(getAudioState) {
  let muted = false;
  let sfxVolume = 80;
  try {
    const st = typeof getAudioState === 'function' ? getAudioState() : null;
    if (st && typeof st === 'object') {
      muted = !!st.muted;
      if (st.sfxVolume != null) sfxVolume = Number(st.sfxVolume);
    }
  } catch (_) { /* 무시 */ }
  try {
    const ca = typeof window !== 'undefined' && window.CM && window.CM.audio;
    if (ca && ca.muted) muted = true;
  } catch (_) { /* 무시 */ }
  if (!Number.isFinite(sfxVolume)) sfxVolume = 80;
  return { muted: muted || !(sfxVolume > 0), volume: clamp(sfxVolume / 100, 0, 1) };
}

function playResultAudioV48(tier, getAudioState, timers, onCue) {
  const st = readAudioStateV48(getAudioState);
  const cues = [];
  const emit = () => { try { if (typeof onCue === 'function') onCue(cues.slice()); } catch (_) { /* 무시 */ } };
  if (st.muted) return { played: false, cues };
  const A = (typeof window !== 'undefined' && window.CM && window.CM.audio) || null;
  const tone = (o) => {
    if (!A || typeof A._tone !== 'function') return;
    try { A._tone(o); cues.push('tone'); emit(); } catch (_) { /* 무시 */ }
  };
  const later = (ms, fn) => {
    const id = window.setTimeout(() => { timers.timeout.delete(id); fn(); }, ms);
    timers.timeout.add(id);
  };
  const voice = (key, rate = 1, vol = 0.85) => {
    try {
      const a = new Audio(`assets/voices/${key}.mp3`);
      a.preload = 'auto';
      try { a.playbackRate.value = clamp(rate, 0.6, 1.7); } catch (_) { /* 무시 */ }
      a.volume = clamp(vol * st.volume, 0, 1);
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      cues.push(`voice:${key}`);
      emit();
    } catch (_) { /* 무시 */ }
  };
  const call = (name) => {
    if (!A || typeof A[name] !== 'function') return;
    try { A[name](); cues.push(name); emit(); } catch (_) { /* 무시 */ }
  };

  if (tier === 'great') {
    call('great'); // 경쾌한 팡파레(도-미-솔-높은도) + 반짝임 노이즈
    later(170, () => { call('sparkle'); tone({ freq: 1318.5, to: 1760, type: 'triangle', dur: 0.16, gain: 0.06, delay: 0 }); });
    voice('meow', 1.18, 0.85);
  } else if (tier === 'good') {
    call('success');
    later(140, () => call('chime'));
    voice('meow', 1.05, 0.8);
  } else if (tier === 'neutral') {
    // 부드러운 우드블록/도리밍 2타 + 잔잔한 차임 + 아기 울음
    tone({ freq: 523.25, to: 466.16, type: 'triangle', dur: 0.07, gain: 0.09, delay: 0 });
    tone({ freq: 466.16, to: 415.3, type: 'triangle', dur: 0.08, gain: 0.07, delay: 0.1 });
    later(210, () => call('chime'));
    voice('kitten_mew', 0.95, 0.6);
  } else {
    // 코믹한 하강음 + 묵직한 착지 + 낮은 야옹/하악!
    tone({ freq: 330, to: 140, type: 'sawtooth', dur: 0.34, gain: 0.075, curve: 'lin', delay: 0 });
    call('fail');
    later(60, () => call('thud'));
    voice('meow', 0.72, 0.7);
    later(120, () => voice('hiss', 0.9, 0.35));
  }
  return { played: true, cues };
}

/* =========================================================================
 * 스타일 (1회 주입)
 * ========================================================================= */

function ensureV48Styles() {
  if (typeof document === 'undefined' || document.getElementById('event-result-fx-v48-style')) return;
  const style = document.createElement('style');
  style.id = 'event-result-fx-v48-style';
  style.textContent = `
    /* ===== v4.8 자동진행 2택 결과 컷 ===== */
    .v48-cut-layer {
      position: absolute; inset: 0; z-index: 40; border-radius: 22px;
      display: flex; align-items: center; justify-content: center;
      padding: 16px 14px; box-sizing: border-box; overflow: hidden;
      cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent;
      background: radial-gradient(circle at 50% 36%, #fffbe8 0%, #ffe9a8 46%, #f6cf7c 100%);
      animation: v48LayerIn 0.16s ease-out both;
    }
    .v48-cut-layer[hidden] { display: none !important; }
    .v48-cut-layer[data-tier="good"] { background: radial-gradient(circle at 50% 36%, #fffdf2 0%, #ffefc2 50%, #f8dfa4 100%); }
    .v48-cut-layer[data-tier="neutral"] { background: radial-gradient(circle at 50% 36%, #fffaf0 0%, #f7ecd6 55%, #ecdcbf 100%); }
    .v48-cut-layer[data-tier="miss"] { background: linear-gradient(180deg, #3a2e44 0%, #2b2233 55%, #211a29 100%); color: #ffe9df; }
    @keyframes v48LayerIn { 0% { opacity: 0; transform: scale(0.97); } 100% { opacity: 1; transform: scale(1); } }

    .v48-cut-rays {
      position: absolute; inset: -42%; z-index: 1; pointer-events: none;
      background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255, 214, 90, 0.55) 0deg 7deg, rgba(255, 214, 90, 0) 7deg 20deg);
      -webkit-mask-image: radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.55) 30%, transparent 62%);
      mask-image: radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.55) 30%, transparent 62%);
      animation: v48RaysSpin 8s linear infinite, v48RaysPop 0.36s ease-out both;
    }
    .v48-cut-layer[data-tier="good"] .v48-cut-rays { opacity: 0.62; }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-rays,
    .v48-cut-layer[data-tier="miss"] .v48-cut-rays { display: none; }
    @keyframes v48RaysSpin { to { transform: rotate(360deg); } }
    @keyframes v48RaysPop { from { opacity: 0; } to { opacity: 1; } }

    .v48-cut-vignette { position: absolute; inset: 0; z-index: 2; pointer-events: none; opacity: 0;
      background: radial-gradient(ellipse at 50% 46%, rgba(255, 60, 60, 0) 30%, rgba(150, 20, 40, 0.55) 70%, rgba(20, 14, 48, 0.86) 100%); }
    .v48-cut-layer[data-tier="miss"] .v48-cut-vignette { animation: v48VignetteFlash 1.25s ease-out both; }
    @keyframes v48VignetteFlash { 0% { opacity: 0; } 12% { opacity: 1; } 55% { opacity: 0.78; } 100% { opacity: 0.55; } }

    .v48-cut-wrap { position: relative; z-index: 3; width: 100%; max-width: 300px; display: flex; flex-direction: column; align-items: center; gap: 8px; }

    .v48-cut-art { position: relative; width: min(236px, 72vw); aspect-ratio: 4 / 3; margin-bottom: 12px; }
    .v48-cut-art-frame {
      position: absolute; inset: 0; border-radius: 15px; overflow: hidden; background: #f6e8cf;
      border: 2.5px solid #e2be84; box-shadow: 0 8px 18px rgba(90, 60, 30, 0.2); transform-origin: 50% 60%;
    }
    .v48-cut-art-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .v48-cut-layer[data-tier="great"] .v48-cut-art-frame {
      border-color: #ffcf4d;
      box-shadow: 0 0 0 3px rgba(255, 207, 77, 0.85), 0 0 30px 10px rgba(255, 183, 46, 0.6), 0 10px 22px rgba(120, 70, 10, 0.28);
      animation: v48ArtPulseGreat 0.5s cubic-bezier(0.22, 1.4, 0.4, 1) both;
    }
    .v48-cut-layer[data-tier="good"] .v48-cut-art-frame {
      border-color: #f4c368;
      box-shadow: 0 0 0 2px rgba(255, 222, 140, 0.85), 0 0 20px 6px rgba(255, 200, 90, 0.5), 0 8px 18px rgba(120, 70, 10, 0.22);
      animation: v48ArtPulseGood 0.42s ease-out both;
    }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-art-frame {
      border-color: #d9c09a;
      box-shadow: 0 0 0 2px rgba(255, 246, 224, 0.75), 0 0 18px 4px rgba(255, 236, 196, 0.55), 0 8px 16px rgba(90, 60, 30, 0.18);
    }
    .v48-cut-layer[data-tier="miss"] .v48-cut-art-frame {
      border-color: #8a6a78;
      box-shadow: 0 0 0 2px rgba(120, 40, 60, 0.55), 0 0 24px 8px rgba(150, 30, 60, 0.5), 0 10px 20px rgba(10, 5, 20, 0.5);
      animation: v48ArtWince 0.42s ease-out both;
    }
    @keyframes v48ArtPulseGreat {
      0% { transform: scale(0.9); opacity: 0.4; }
      55% { transform: scale(1.045); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes v48ArtPulseGood {
      0% { transform: scale(0.94); opacity: 0.5; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes v48ArtWince {
      0% { transform: translateX(0) scale(1); }
      25% { transform: translateX(-5px) rotate(-1.1deg) scale(0.985); }
      50% { transform: translateX(4px) rotate(0.8deg) scale(1.01); }
      75% { transform: translateX(-2px) rotate(-0.4deg); }
      100% { transform: translateX(0) rotate(0deg) scale(1); }
    }

    .v48-cut-shine { position: absolute; inset: 0; border-radius: 15px; overflow: hidden; pointer-events: none; z-index: 2; }
    .v48-cut-shine::after {
      content: ''; position: absolute; top: -25%; left: -75%; width: 46%; height: 150%;
      transform: rotate(18deg);
      background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0));
      animation: v48ShineSweep 0.75s ease-out 0.14s both;
    }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-shine::after,
    .v48-cut-layer[data-tier="miss"] .v48-cut-shine::after { display: none; }
    @keyframes v48ShineSweep { 0% { left: -75%; opacity: 0; } 20% { opacity: 1; } 100% { left: 130%; opacity: 0; } }

    .v48-cut-ribbon {
      position: absolute; left: -6px; top: -9px; z-index: 6;
      padding: 3px 10px 4px; border-radius: 999px;
      font-size: 12px; font-weight: 900; letter-spacing: -0.2px; line-height: 1.2; white-space: nowrap;
      background: linear-gradient(180deg, #fff3c4 0%, #ffd35e 100%);
      border: 1.5px solid #e09a1e; color: #8a3a0c;
      box-shadow: 0 3px 8px rgba(120, 60, 10, 0.28);
      transform: rotate(-4deg); transform-origin: 0 100%;
      animation: v48RibbonIn 0.3s cubic-bezier(0.2, 1.5, 0.4, 1) 0.05s both;
    }
    .v48-cut-layer[data-tier="good"] .v48-cut-ribbon { background: linear-gradient(180deg, #fff8dc 0%, #ffe28f 100%); }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-ribbon { background: linear-gradient(180deg, #fffaf0 0%, #efe0c4 100%); border-color: #c9ae86; color: #6e4e2c; }
    .v48-cut-layer[data-tier="miss"] .v48-cut-ribbon { background: linear-gradient(180deg, #4a3a52 0%, #33283e 100%); border-color: #a4667c; color: #ffd9d2; box-shadow: 0 3px 8px rgba(0, 0, 0, 0.4); }
    @keyframes v48RibbonIn { 0% { opacity: 0; transform: translateX(-8px) rotate(-10deg) scale(0.7); } 100% { opacity: 1; transform: translateX(0) rotate(-4deg) scale(1); } }

    .v48-cut-stamp {
      position: absolute; right: 5px; top: 7px; z-index: 5;
      padding: 4px 10px 5px; border: 3px solid currentColor; border-radius: 12px;
      font-size: 23px; font-weight: 900; letter-spacing: -0.6px; line-height: 1.05;
      color: #c8321e; background: rgba(255, 248, 230, 0.88);
      transform: rotate(-8deg); text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
      box-shadow: 0 3px 10px rgba(120, 30, 10, 0.25), inset 0 0 0 2px rgba(255, 255, 255, 0.4);
      white-space: nowrap; max-width: 86%; text-align: center; overflow: hidden; text-overflow: ellipsis;
      opacity: 0; animation: v48StampSlam 0.34s cubic-bezier(0.2, 1.5, 0.4, 1) 0.1s both;
    }
    .v48-cut-stamp::after {
      content: ''; position: absolute; inset: -9px; border-radius: 16px; border: 2px solid currentColor; opacity: 0;
      animation: v48InkRing 0.42s ease-out 0.18s both; pointer-events: none;
    }
    @keyframes v48StampSlam {
      0% { opacity: 0; transform: rotate(-14deg) scale(2.3); filter: blur(2px); }
      55% { opacity: 1; transform: rotate(-8deg) scale(0.92); filter: blur(0); }
      75% { transform: rotate(-8deg) scale(1.06); }
      100% { opacity: 1; transform: rotate(-8deg) scale(1); }
    }
    @keyframes v48InkRing { 0% { opacity: 0.85; transform: scale(0.88); } 100% { opacity: 0; transform: scale(1.32); } }
    .v48-cut-layer[data-tier="great"] .v48-cut-stamp { color: #c22a12; background: rgba(255, 246, 214, 0.94); font-size: 24px; }
    .v48-cut-layer[data-tier="good"] .v48-cut-stamp { color: #b8451c; }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-stamp { color: #7a5a2a; border-style: dashed; background: rgba(255, 250, 238, 0.92); font-size: 21px; }
    .v48-cut-layer[data-tier="miss"] .v48-cut-stamp {
      color: #ffd0c4; border-color: #ff9a86; background: rgba(46, 18, 28, 0.72); text-shadow: none;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35), inset 0 0 0 2px rgba(255, 255, 255, 0.08);
      animation: v48StampSlamMiss 0.4s ease-out 0.08s both;
    }
    @keyframes v48StampSlamMiss {
      0% { opacity: 0; transform: translateY(-16px) rotate(-14deg) scale(1.5); }
      55% { opacity: 1; transform: translateY(2px) rotate(-8deg) scale(0.94); }
      100% { opacity: 1; transform: translateY(0) rotate(-8deg) scale(1); }
    }

    .v48-cut-cat { position: absolute; right: -16px; bottom: -22px; z-index: 6; width: 106px; height: 106px; pointer-events: none; transform-origin: 50% 92%; }
    .v48-cut-cat img { width: 100%; height: 100%; object-fit: contain; display: block; filter: drop-shadow(0 6px 6px rgba(60, 30, 10, 0.3)); }
    .v48-cut-layer[data-tier="great"] .v48-cut-cat { animation: v48CatBounce 0.62s cubic-bezier(0.24, 1.3, 0.36, 1) both; }
    .v48-cut-layer[data-tier="good"] .v48-cut-cat { animation: v48CatBounce 0.56s cubic-bezier(0.24, 1.25, 0.36, 1) both; }
    .v48-cut-layer[data-tier="neutral"] .v48-cut-cat { animation: v48CatNod 1.1s ease-in-out both; }
    .v48-cut-layer[data-tier="miss"] .v48-cut-cat { animation: v48CatCower 0.5s ease-out both; }
    @keyframes v48CatBounce {
      0% { opacity: 0; transform: translateY(14px) scale(0.78, 0.62); }
      30% { opacity: 1; transform: translateY(-22px) scale(0.92, 1.12); }
      55% { transform: translateY(2px) scale(1.08, 0.9); }
      75% { transform: translateY(-7px) scale(0.98, 1.04); }
      100% { opacity: 1; transform: translateY(0) scale(1, 1); }
    }
    @keyframes v48CatNod {
      0% { opacity: 0; transform: translateY(8px) rotate(0deg); }
      22% { opacity: 1; transform: translateY(0) rotate(-5deg); }
      50% { transform: rotate(4deg); }
      74% { transform: rotate(-2deg); }
      100% { opacity: 1; transform: rotate(0deg); }
    }
    @keyframes v48CatCower {
      0% { opacity: 0; transform: translate(4px, -10px) scale(1.08, 1.08); }
      38% { opacity: 1; transform: translate(-6px, 10px) scale(0.86, 0.8) rotate(-7deg); }
      70% { transform: translate(-3px, 6px) scale(0.9, 0.86) rotate(-4deg); }
      100% { opacity: 1; transform: translate(-2px, 7px) scale(0.9, 0.85) rotate(-5deg); }
    }

    .v48-cut-particles { position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden; }
    .v48-cut-particle {
      position: absolute; line-height: 1; opacity: 0; will-change: transform, opacity;
      font-size: var(--fs, 18px);
      filter: drop-shadow(0 2px 2px rgba(60, 30, 10, 0.25));
      animation: v48ParticleBurst var(--pd, 1s) ease-out var(--pdelay, 0s) both;
    }
    @keyframes v48ParticleBurst {
      0% { opacity: 0; transform: translate(0, 0) scale(0.3) rotate(0deg); }
      18% { opacity: 1; transform: translate(calc(var(--dx) * 0.35), calc(var(--dy) * 0.35 - 8px)) scale(1.15) rotate(20deg); }
      100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.85) rotate(var(--rot, 120deg)); }
    }
    .v48-cut-cloud { position: absolute; top: 3px; left: 50%; z-index: 4; font-size: 30px; pointer-events: none;
      transform: translateX(-50%); opacity: 0; filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.4));
      animation: v48CloudIn 0.45s ease-out 0.06s both; }
    @keyframes v48CloudIn { 0% { opacity: 0; transform: translate(-50%, -18px) scale(0.7); } 100% { opacity: 0.95; transform: translate(-50%, 0) scale(1); } }

    .v48-cut-line {
      font-size: 15px; font-weight: 900; color: #6a3410; text-align: center; line-height: 1.3;
      word-break: keep-all; text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7);
      animation: v48LineIn 0.26s ease-out 0.1s both;
    }
    .v48-cut-quote {
      font-size: 11.5px; font-weight: 800; color: #6b543c; text-align: center; line-height: 1.35;
      word-break: keep-all; animation: v48LineIn 0.26s ease-out 0.18s both;
    }
    .v48-cut-layer[data-tier="miss"] .v48-cut-line { color: #ffe9df; text-shadow: 0 1px 2px rgba(0, 0, 0, 0.55); }
    .v48-cut-layer[data-tier="miss"] .v48-cut-quote { color: #e6cfd6; }
    @keyframes v48LineIn { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }

    .v48-cut-badges { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
    .v48-badge {
      display: inline-flex; align-items: center; padding: 5px 10px; border-radius: 999px;
      font-size: 13px; font-weight: 900; letter-spacing: -0.2px; line-height: 1.2;
      background: #fff6df; border: 1.5px solid #e8b964; color: #7a4a10;
      box-shadow: 0 3px 8px rgba(120, 70, 10, 0.2);
      font-variant-numeric: tabular-nums; opacity: 0;
      animation: v48BadgePop 0.32s cubic-bezier(0.2, 1.6, 0.4, 1) var(--bdelay, 0s) both;
    }
    .v48-badge[data-dir="down"] { background: #fde9e4; border-color: #e09a8a; color: #9a3020; }
    .v48-badge[data-kind="coin"] { background: #fff2c9; border-color: #e6b24a; color: #7a5216; }
    .v48-badge[data-kind="shard"] { background: #eef2fb; border-color: #aab8de; color: #3a4a7a; }
    .v48-badge[data-kind="note"] { background: #f6efe1; border-color: #d9c6a4; color: #7a5a3a; }
    .v48-cut-layer[data-tier="miss"] .v48-badge {
      background: rgba(70, 40, 52, 0.88); border-color: #b4566a; color: #ffd9d2;
      animation-name: v48BadgeDrop;
    }
    .v48-cut-layer[data-tier="miss"] .v48-badge[data-kind="note"] { background: rgba(120, 40, 52, 0.85); border-color: #ff9a86; color: #ffe2da; }
    .v48-cut-layer[data-tier="neutral"] .v48-badge { animation-name: v48BadgePopSoft; }
    @keyframes v48BadgePop {
      0% { opacity: 0; transform: translateY(10px) scale(0.6); }
      60% { opacity: 1; transform: translateY(-3px) scale(1.12); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes v48BadgePopSoft {
      0% { opacity: 0; transform: translateY(8px) scale(0.8); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes v48BadgeDrop {
      0% { opacity: 0; transform: translateY(-12px) scale(0.7); }
      55% { opacity: 1; transform: translateY(4px) scale(1.06); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    .v48-cut-skip {
      margin-top: 1px; font-size: 10.5px; font-weight: 800; color: #8a6a48; opacity: 0.9;
      animation: v48LineIn 0.3s ease-out 0.36s both;
    }
    .v48-cut-layer[data-tier="miss"] .v48-cut-skip { color: #c9b2bd; }

    /* 결과 컷 중 화면 짧은 흔들림(셰이크) — 모달 자체에 적용 */
    .pm40-modal.v48-shaking { animation: v48HostShake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
    @keyframes v48HostShake {
      10%, 90% { transform: translate(-2px, 1px) rotate(-0.3deg); }
      20%, 80% { transform: translate(4px, -2px) rotate(0.4deg); }
      30%, 50%, 70% { transform: translate(-5px, 2px) rotate(-0.5deg); }
      40%, 60% { transform: translate(5px, -1px) rotate(0.4deg); }
      100% { transform: none; }
    }

    /* prefers-reduced-motion: reduce — 과한 흔들림·회전·파티클 완화 */
    .v48-cut-layer.v48-reduced { animation: none; }
    .v48-reduced .v48-cut-rays { animation: none; opacity: 0.28; }
    .v48-reduced .v48-cut-cat,
    .v48-reduced .v48-cut-stamp,
    .v48-reduced .v48-cut-ribbon,
    .v48-reduced .v48-cut-art-frame,
    .v48-reduced .v48-cut-line,
    .v48-reduced .v48-cut-quote,
    .v48-reduced .v48-cut-skip,
    .v48-reduced .v48-cut-shine::after { animation: none !important; opacity: 1 !important; }
    .v48-reduced .v48-cut-stamp::after { display: none; }
    .v48-reduced .v48-cut-badge { animation: none !important; opacity: 1 !important; }
    .v48-reduced .v48-cut-particles,
    .v48-reduced .v48-cut-vignette,
    .v48-reduced .v48-cut-cloud { display: none; }
  `;
  document.head.appendChild(style);
}

/* =========================================================================
 * 마운트
 * ========================================================================= */

function prefersReducedMotionV48() {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) { return false; }
}

/**
 * 결과 컷을 host(모달) 안에 띄운다.
 * @param {object} opts
 * @param {HTMLElement} opts.host        - 덮을 컨테이너(.pm40-modal · position:relative)
 * @param {object} opts.slot             - 실행 슬롯(choiceEvent · stageArt · catImageUrl)
 * @param {object} opts.outcome          - choiceResolved (correct · timedOut · mult · optionLabel · reply · eventId)
 * @param {object} [opts.entry]          - 실제 반영된 applyScheduleSlot 결과
 * @param {string} [opts.catImageUrl]    - 현재 품종 스프라이트 기준 URL
 * @param {Function} [opts.getAudioState]- () => { muted, sfxVolume }
 * @param {number} [opts.durationMs]     - 자동 진행까지(기본 1500ms)
 * @param {Function} [opts.onSkip]       - 결과 컷 중 화면 탭 → 즉시 다음 칸
 * @param {Function} [opts.onDone]       - 자동 종료
 * @returns {{ element, tier, family, stamp, destroy, skip }}
 */
export function mountEventResultCutV48(opts = {}) {
  ensureV48Styles();
  const host = opts.host;
  const slot = opts.slot || {};
  const outcome = opts.outcome || {};
  const event = slot.choiceEvent || null;
  const tier = classifyChoiceResultV48(outcome);
  const family = tierFamilyV48(tier);
  const stampText = stampTextV48(tier, outcome, event);
  const ribbonText = gradeRibbonV48(tier);
  const catCut = CAT_CUT_V48[tier] || 'hungry';
  const reduced = !!opts.reducedMotion || prefersReducedMotionV48();
  const durationMs = Math.max(200, Number(opts.durationMs) || EVENT_RESULT_CUT_MS_V48);

  const timers = { timeout: new Set(), raf: new Set() };
  let finished = false;
  let destroyed = false;

  const layer = document.createElement('div');
  layer.className = 'v48-cut-layer' + (reduced ? ' v48-reduced' : '');
  layer.dataset.resultFxV48 = '1';
  layer.dataset.tier = tier;
  layer.dataset.family = family;
  layer.dataset.stamp = stampText;
  layer.dataset.catCut = catCut;
  layer.dataset.reducedMotion = reduced ? '1' : '0';
  layer.setAttribute('role', 'button');
  layer.setAttribute('aria-label', `${ribbonText} ${stampText} — 탭하면 바로 다음 칸`);

  // 방사형 빛줄기 (성공 계열)
  const rays = document.createElement('div');
  rays.className = 'v48-cut-rays';
  rays.dataset.v48Rays = '1';
  layer.appendChild(rays);

  // 어두운 비네트 플래시 (삐끗)
  const vignette = document.createElement('div');
  vignette.className = 'v48-cut-vignette';
  vignette.dataset.v48Vignette = '1';
  layer.appendChild(vignette);

  // 파티클 레이어
  const particleBox = document.createElement('div');
  particleBox.className = 'v48-cut-particles';
  particleBox.dataset.v48Particles = '1';
  const particleDefs = {
    great: ['✨', '✨', '⭐', '🐾', '💛', '✨', '🐾', '🌟', '✨', '💛', '⭐', '🐾', '✨', '🌟'],
    good: ['✨', '🐾', '💛', '✨', '⭐', '🐾', '✨', '💛'],
    neutral: ['🍃', '🍂', '🫧', '🍃', '✨', '🍃'],
    miss: ['💧', '💦', '💧', '💢', '💧', '💦'],
  };
  const particles = reduced ? [] : (particleDefs[tier] || particleDefs.neutral);
  particles.forEach((emoji, i) => {
    const sp = document.createElement('span');
    sp.className = 'v48-cut-particle';
    sp.dataset.v48Particle = '1';
    sp.textContent = emoji;
    // 성공: 카드 중앙에서 사방으로 / 무난: 위에서 살랑 / 삐끗: 위에서 뚝뚝 떨어짐
    if (tier === 'great' || tier === 'good') {
      const ang = (Math.PI * 2 * i) / particles.length + rand(-0.22, 0.22);
      const dist = rand(78, 138);
      sp.style.left = `${50 + Math.cos(ang) * 10}%`;
      sp.style.top = `${40 + Math.sin(ang) * 8}%`;
      sp.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(0)}px`);
      sp.style.setProperty('--dy', `${(Math.sin(ang) * dist - 12).toFixed(0)}px`);
    } else if (tier === 'neutral') {
      sp.style.left = `${rand(8, 88)}%`;
      sp.style.top = `${rand(16, 70)}%`;
      sp.style.setProperty('--dx', `${rand(-24, 24).toFixed(0)}px`);
      sp.style.setProperty('--dy', `${rand(-26, 18).toFixed(0)}px`);
    } else {
      sp.style.left = `${rand(12, 88)}%`;
      sp.style.top = `${rand(4, 32)}%`;
      sp.style.setProperty('--dx', `${rand(-10, 10).toFixed(0)}px`);
      sp.style.setProperty('--dy', `${rand(90, 190).toFixed(0)}px`);
    }
    sp.style.setProperty('--rot', `${rand(-160, 160).toFixed(0)}deg`);
    sp.style.setProperty('--fs', `${rand(13, 24).toFixed(0)}px`);
    sp.style.setProperty('--pd', `${rand(0.85, 1.35).toFixed(2)}s`);
    sp.style.setProperty('--pdelay', `${rand(0, 0.24).toFixed(2)}s`);
    particleBox.appendChild(sp);
  });
  layer.appendChild(particleBox);

  // 먹구름 (삐끗)
  if (tier === 'miss' && !reduced) {
    const cloud = document.createElement('div');
    cloud.className = 'v48-cut-cloud';
    cloud.dataset.v48Cloud = '1';
    cloud.textContent = '☁️';
    layer.appendChild(cloud);
  }

  const wrap = document.createElement('div');
  wrap.className = 'v48-cut-wrap';

  // 4:3 한지 수채화 카드 + 도장
  const art = document.createElement('div');
  art.className = 'v48-cut-art';
  const frame = document.createElement('div');
  frame.className = 'v48-cut-art-frame';
  const artInfo = slot.stageArt || {};
  const artUrl = artInfo.url || artInfo.cheeseUrl || '';
  if (artUrl) {
    const img = document.createElement('img');
    img.alt = artInfo.caption || '상황 수채화';
    img.dataset.v48Art = '1';
    img.dataset.folder = artInfo.folder || '';
    img.dataset.stem = artInfo.stem || '';
    img.onerror = () => {
      if (img.dataset.fallback !== 'cheese' && artInfo.folder !== 'cheese' && artInfo.cheeseUrl && img.src !== artInfo.cheeseUrl) {
        img.dataset.fallback = 'cheese';
        img.src = artInfo.cheeseUrl;
      } else {
        frame.hidden = true;
      }
    };
    img.src = artUrl;
    frame.appendChild(img);
  } else {
    frame.hidden = true;
  }
  art.appendChild(frame);
  const shine = document.createElement('div');
  shine.className = 'v48-cut-shine';
  art.appendChild(shine);

  const ribbon = document.createElement('span');
  ribbon.className = 'v48-cut-ribbon';
  ribbon.dataset.v48Ribbon = '1';
  ribbon.textContent = ribbonText;
  art.appendChild(ribbon);

  const stamp = document.createElement('span');
  stamp.className = 'v48-cut-stamp';
  stamp.dataset.v48Stamp = '1';
  stamp.textContent = stampText;
  art.appendChild(stamp);

  // 현재 품종 원본 스프라이트 (표정 컷 교체)
  const catBase = spriteUrlForCutV48(slot.catImageUrl || opts.catImageUrl || '', catCut);
  if (catBase) {
    const cat = document.createElement('div');
    cat.className = 'v48-cut-cat';
    cat.dataset.v48Cat = catCut;
    const cimg = document.createElement('img');
    cimg.dataset.v48CatImg = '1';
    cimg.dataset.cut = catCut;
    cimg.alt = '내 고양이';
    cimg.src = catBase;
    cimg.onerror = () => { cat.hidden = true; };
    cat.appendChild(cimg);
    art.appendChild(cat);
  }

  wrap.appendChild(art);

  const lineEl = document.createElement('div');
  lineEl.className = 'v48-cut-line';
  lineEl.dataset.v48Line = '1';
  lineEl.textContent = resultLineV48(tier, outcome);
  wrap.appendChild(lineEl);

  const quoteEl = document.createElement('div');
  quoteEl.className = 'v48-cut-quote';
  quoteEl.dataset.v48Quote = '1';
  const quote = tier === 'neutral'
    ? shortQuoteV48(outcome.optionLabel ? `→ ${outcome.optionLabel}` : (outcome.reply || ''), 30)
    : shortQuoteV48(outcome.reply || '', 30);
  quoteEl.textContent = quote || '';
  if (quote) wrap.appendChild(quoteEl);

  // 수치 뱃지 (실제 반영 결과 · 차례로 팡! 팡! + 카운트업)
  const badges = buildResultBadgesV48(opts.entry, outcome, slot);
  const badgeBox = document.createElement('div');
  badgeBox.className = 'v48-cut-badges';
  badgeBox.dataset.v48Badges = '1';
  badges.forEach((b, i) => {
    const sp = document.createElement('span');
    sp.className = 'v48-badge';
    sp.dataset.v48Badge = '1';
    sp.dataset.kind = b.kind;
    sp.dataset.dir = b.dir;
    sp.dataset.finalText = b.text;
    sp.dataset.value = String(b.value);
    const delay = (0.12 + i * 0.07).toFixed(2);
    sp.style.setProperty('--bdelay', `${delay}s`);
    sp.textContent = b.text;
    badgeBox.appendChild(sp);
    if (!reduced && b.value !== 0 && /^[+-]?\d+/.test(b.text)) {
      startCountUpV48(sp, b.text, Math.round((0.12 + i * 0.07) * 1000) + 60, timers);
    }
  });
  if (badges.length) wrap.appendChild(badgeBox);

  const skipHint = document.createElement('div');
  skipHint.className = 'v48-cut-skip';
  skipHint.dataset.v48Skip = '1';
  skipHint.textContent = '탭하면 바로 다음 칸 ▶';
  wrap.appendChild(skipHint);

  layer.appendChild(wrap);

  // 오디오 (음소거 존중) — 호출 결과를 데이터 속성에 남긴다
  const audio = playResultAudioV48(tier, opts.getAudioState, timers, (cuesNow) => { layer.dataset.audioCues = cuesNow.join(','); });
  layer.dataset.audioPlayed = audio.played ? '1' : '0';
  layer.dataset.audioCues = audio.cues.join(',');
  layer.dataset.particles = String(particles.length);
  layer.dataset.badges = String(badges.length);
  layer.dataset.badgeTexts = badges.map((b) => b.text).join(' | ');
  layer.dataset.shake = tier === 'miss' && !reduced ? '1' : '0';

  // 화면 흔들림 (삐끗 · reduced-motion 이면 생략)
  if (tier === 'miss' && !reduced && host) {
    host.classList.remove('v48-shaking');
    // reflow 후 다시 붙여 애니메이션 재시작
    void host.offsetWidth;
    host.classList.add('v48-shaking');
    const shakeOff = window.setTimeout(() => {
      timers.timeout.delete(shakeOff);
      try { host.classList.remove('v48-shaking'); } catch (_) { /* 무시 */ }
    }, 460);
    timers.timeout.add(shakeOff);
  }

  const cleanupTimers = () => {
    timers.timeout.forEach((id) => window.clearTimeout(id));
    timers.timeout.clear();
    timers.raf.forEach((id) => cancelAnimationFrame(id));
    timers.raf.clear();
  };

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    cleanupTimers();
    try { layer.remove(); } catch (_) { /* 무시 */ }
    if (host) { try { host.classList.remove('v48-shaking'); } catch (_) { /* 무시 */ } }
  };

  const finish = (via) => {
    if (finished || destroyed) return;
    finished = true;
    layer.dataset.finishedBy = via;
    if (via === 'skip') {
      try { opts.onSkip && opts.onSkip({ tier, stamp: stampText }); } catch (_) { /* 무시 */ }
    } else {
      try { opts.onDone && opts.onDone({ tier, stamp: stampText }); } catch (_) { /* 무시 */ }
    }
  };
  const skip = () => finish('skip');

  // 탭(터치 스킵): 레이어 어디든 한 번 더 탭하면 즉시 다음 칸
  layer.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    skip();
  }, { passive: false });
  layer.addEventListener('click', () => skip());

  host.appendChild(layer);

  // 자동 진행 (안 누르면 durationMs 뒤)
  const autoId = window.setTimeout(() => {
    timers.timeout.delete(autoId);
    finish('auto');
  }, durationMs);
  timers.timeout.add(autoId);

  return {
    element: layer,
    tier,
    family,
    stamp: stampText,
    badges,
    destroy,
    skip,
  };
}

function startCountUpV48(el, finalText, delayMs, timers) {
  const m = /^([+-]?)(\d+)(.*)$/.exec(finalText);
  if (!m) return;
  const sign = m[1] || '';
  const num = parseInt(m[2], 10);
  const rest = m[3] || '';
  // ±1 처럼 작은 수치는 0이 잠깐 보이지 않게 카운트업 생략(팝 애니메이션은 그대로)
  if (!(num > 1)) return;
  el.textContent = `${sign}0${rest}`;
  el.dataset.counting = '1';
  const dur = 280;
  const startId = window.setTimeout(() => {
    timers.timeout.delete(startId);
    const begin = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const step = (now) => {
      const u = Math.min(1, (now - begin) / dur);
      const v = Math.round(num * (1 - Math.pow(1 - u, 2)));
      el.textContent = `${sign}${v}${rest}`;
      if (u < 1) {
        const id = requestAnimationFrame(step);
        timers.raf.add(id);
      } else {
        el.textContent = finalText;
        delete el.dataset.counting;
        el.dataset.counted = '1';
      }
    };
    const id = requestAnimationFrame(step);
    timers.raf.add(id);
  }, Math.max(0, delayMs));
  timers.timeout.add(startId);
}

export default {
  EVENT_RESULT_CUT_MS_V48,
  classifyChoiceResultV48,
  stampTextV48,
  buildResultBadgesV48,
  mountEventResultCutV48,
};
