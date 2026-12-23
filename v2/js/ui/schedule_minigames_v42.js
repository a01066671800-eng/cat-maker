// 〈길냥이 메이커〉 v4.2 — 4대 핵심 통합 미니게임 런처 + 스케줄 상황 선택 이벤트 + 아기 시절 짧은 수채화 선택 순간
// 파일명: js/ui/schedule_minigames_v42.js
//  · 사냥 → 사냥놀이(hunt_proto) · 영역 순찰 → 영역 다툼 v2.1(duel_proto) · 휴식 → 담요 꾹꾹이(blanket_proto)
//  · 동네 인사 / 훈련 → PM 실행창 안 2택 상황 선택 보너스 이벤트 (알맞은 선택 120~130% · 무시/시간초과 시 자동 100%)
//  · 1~4주 아기 시절: 어미젖 꾹꾹이(knead_proto)만 미니게임으로 두고, 나머지 돌봄(쓰다듬기·그루밍 재우기·형제놀이)은
//    수채화 그림 + 2택 선택 순간으로 교체 (작은 돌봄 가중치·기질 시드 보너스)
//  · 통합 모듈 규격: mount(container, mctx) → cleanup, mctx.done({ score, grade, bonus, stats })
import { el, assetUrl } from './dom.js';
// v4.3 — 영역 다툼 시작 화면 버프 간식(⚡ 캣닢 츄르 +15%) 표시·자동 소모
import { ensureActiveBuffs, duelBuffInfo, consumeDuelBuff } from '../core/buff_snacks_v43.js';

/* =========================================================================
 * 1. 스케줄 5대 활동 → v4.2 핵심 게임/상황 선택 메타
 * ========================================================================= */

export const V42_SCHEDULE_GAMES = Object.freeze({
  hunt_forage: Object.freeze({
    id: 'hunt_play',
    activityId: 'hunt_forage',
    emoji: '🎯',
    title: '사냥놀이',
    short: '사냥놀이',
    desc: '수풀이 흔들리면 톡! 독두꺼비·가시벌레는 피하세요 (20초)',
    module: '../minigames/integrated/hunt_play_v42.js',
    legacyKind: 'hunt',
    choice: false,
  }),
  patrol_clash: Object.freeze({
    id: 'duel_v2',
    activityId: 'patrol_clash',
    emoji: '⚔️',
    title: '영역 다툼 v2.1',
    short: '영역 다툼',
    desc: '큰 글씨 행동만! ✋ 기다려! 땐 손 떼기 — 반사 대결 (하트 5·HP 8/11/14)',
    module: '../minigames/integrated/duel_v2_v42.js',
    legacyKind: 'territory_fight',
    choice: false,
  }),
  rest_walk: Object.freeze({
    id: 'blanket_knead',
    activityId: 'rest_walk',
    emoji: '🛏️',
    title: '담요 꾹꾹이',
    short: '담요 꾹꾹이',
    desc: '싱글·더블·양발 동시·꾹~ 홀드 → 골골송 폭발 → 쓰담쓰담! (30초)',
    module: '../minigames/integrated/blanket_knead_v42.js',
    legacyKind: 'rest',
    choice: false,
  }),
  social_parttime: Object.freeze({
    id: 'social_event',
    activityId: 'social_parttime',
    emoji: '🤝',
    title: '동네 인사 · 상황 선택',
    short: '동네 인사',
    desc: '수채화 상황에서 알맞은 한 수를 고르면 120~130% 보너스! (그냥 두면 자동 100%)',
    module: null,
    legacyKind: 'pet',
    choice: true,
  }),
  train_groom: Object.freeze({
    id: 'train_event',
    activityId: 'train_groom',
    emoji: '🪮',
    title: '훈련 · 상황 선택',
    short: '훈련',
    desc: '수채화 상황에서 알맞은 한 수를 고르면 120~130% 보너스! (그냥 두면 자동 100%)',
    module: null,
    legacyKind: 'groom',
    choice: true,
  }),
});

export function scheduleGameInfo(activityId) {
  return V42_SCHEDULE_GAMES[activityId] || null;
}

/** 스케줄 v4.2 — 직접 플레이 가능한 핵심 미니게임 3종(나머지 2종은 상황 선택 이벤트) */
export const V42_CORE_MINIGAME_IDS = Object.freeze(['hunt_play', 'duel_v2', 'blanket_knead']);

/** 원등급(S/A/B/C) → v2 등급명. S=대성공 · A/B=성공 · C(최하위·패배)=아쉬움(보상 0) */
export const V42_RAW_TO_V2_GRADE = Object.freeze({
  S: '대성공',
  A: '성공',
  B: '성공',
  C: '아쉬움',
});

/* =========================================================================
 * 2. 스케줄 2택 상황 선택 보너스 이벤트 (동네 인사 · 훈련)
 *    · 알맞은 선택 = bonusMult(1.3 또는 1.2) 배 보상 · 다른 선택/무시/시간초과 = 100%
 * ========================================================================= */

export const V42_CHOICE_EVENTS = Object.freeze({
  social_parttime: Object.freeze([
    Object.freeze({
      id: 'social_fish_box',
      icon: '🐟',
      prompt: '생선가게 할머니가 무거운 얼음 상자를 끌어당기고 계세요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.3,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 달려가 앞발로 문을 활짝 열어 드린다', correct: true, reply: '할머니가 “이 녀석 참 다정하네!” 하며 생선 한 토막을 건네셨어요.' }),
        Object.freeze({ key: 'b', label: '👀 멀리서 구경만 한다', correct: false, reply: '할머니가 혼자 힘으로 상자를 옮기셨어요. 다음엔 먼저 도와드려요!' }),
      ]),
    }),
    Object.freeze({
      id: 'social_tabby_greet',
      icon: '🤝',
      prompt: '골목 어귀에서 새로 온 아기 고양이가 쭈뼛거리며 울고 있어요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.2,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 냄새를 천천히 맡혀 주며 자리를 알려 준다', correct: true, reply: '아기 고양이의 꼬리가 살랑 올라갔어요. 골목 친구가 늘었어요!' }),
        Object.freeze({ key: 'b', label: '😾 하악 하고 자기 영역을 지킨다', correct: false, reply: '아기 고양이가 놀라서 담장 너머로 숨어 버렸어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'social_vet_wave',
      icon: '🧑‍⚕️',
      prompt: '동물병원 선생님이 골목을 지나다 우리 고양이를 보고 손을 흔들어요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.3,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 다가가 머리를 비비며 인사한다', correct: true, reply: '선생님이 “오늘도 씩씩하구나!” 하며 간식을 주셨어요.' }),
        Object.freeze({ key: 'b', label: '🙈 담벼락 뒤로 숨는다', correct: false, reply: '선생님이 어리둥절한 채 지나가셨어요.' }),
      ]),
    }),
  ]),
  train_groom: Object.freeze([
    Object.freeze({
      id: 'train_bowl_balance',
      icon: '🥣',
      prompt: '아지트 지붕에 밥그릇을 올려 두고 균형 감각을 익히는 연습이에요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.3,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 천천히 한 발씩 내딛으며 중심을 잡는다', correct: true, reply: '밥그릇이 살짝 흔들렸지만 멋지게 중심을 잡았어요!' }),
        Object.freeze({ key: 'b', label: '💨 한 번에 폴짝 뛰어넘어 버린다', correct: false, reply: '밥그릇이 데구루루… 다시 차분히 연습해 봐요.' }),
      ]),
    }),
    Object.freeze({
      id: 'train_brush_ritual',
      icon: '🪮',
      prompt: '빗질을 하기 전, 털이 엉킨 곳을 발견했어요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.2,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 끝부터 조심조심 풀어 준다', correct: true, reply: '뽀송뽀송한 털결이 반짝반짝 빛났어요!' }),
        Object.freeze({ key: 'b', label: '😹 눈감고 막 문질러 버린다', correct: false, reply: '털이 더 부스스해졌어요… 차분히 해요!' }),
      ]),
    }),
    Object.freeze({
      id: 'train_call_name',
      icon: '🔔',
      prompt: '이름을 부르면 달려오는 연습 — 방울 소리가 골목에 울려 퍼져요.',
      hint: '어떻게 할까요?',
      bonusMult: 1.3,
      options: Object.freeze([
        Object.freeze({ key: 'a', label: '🐾 방울 소리를 듣고 바로 달려간다', correct: true, reply: '“착하지!” 칭찬과 함께 맛있는 간식을 받았어요!' }),
        Object.freeze({ key: 'b', label: '😼 꼬리만 살랑 흔들고 무시한다', correct: false, reply: '한참 뒤에야 천천히 걸어갔어요.' }),
      ]),
    }),
  ]),
});

/** v4.3.2 (M-5) — 같은 상황 선택이 짧은 간격에 반복되지 않게 최근 N주 쿨다운 */
export const V42_CHOICE_COOLDOWN_WEEKS = 2;

/** v4.3.2 (M-4) — 담요 꾹꾹이 골골송 츄르 보너스 상한 (blanket_knead_v42.js CHURU_CAP_V42 와 동일 값) */
export const V42_BLANKET_CHURU_CAP = 2;

/**
 * 주차·칸 번호로 상황 이벤트를 결정적으로 고른다 (v4.3.2: 최근 2주 쿨다운 적용).
 *  · state.choiceEventHistory 에 기록된 최근 사용을 피해 3종을 돌아가며 쓰고, 같은 주·같은 칸은 이미 고른 상황을 유지한다.
 */
export function choiceEventFor(activityId, week = 1, slotIndex = 0, state = null) {
  const list = V42_CHOICE_EVENTS[activityId];
  if (!Array.isArray(list) || !list.length) return null;
  const w = Math.max(1, Number(week) || 1);
  const slot = Number(slotIndex) || 0;
  const history = state && Array.isArray(state.choiceEventHistory) ? state.choiceEventHistory : [];
  const fixed = history.find((h) => h && Number(h.week) === w && h.activityId === activityId && Number(h.slotIndex) === slot);
  if (fixed) {
    const ev = list.find((e) => e.id === fixed.eventId);
    if (ev) return ev;
  }
  const recentIds = new Set(
    history
      .filter((h) => h && h.activityId === activityId && Number(h.week) < w && w - Number(h.week) <= V42_CHOICE_COOLDOWN_WEEKS)
      .map((h) => h.eventId)
  );
  let pool = list.filter((e) => !recentIds.has(e.id));
  if (!pool.length) pool = list.slice();
  const i = (w * 3 + slot * 5 + activityId.length) % pool.length;
  return pool[i];
}

/** 이번 주·이번 칸에서 실제로 쓰는 상황 이벤트를 쿨다운 기록에 남긴다 */
export function recordChoiceEventUse(state, activityId, week, slotIndex, eventId) {
  if (!state || !activityId || !eventId) return;
  const w = Math.max(1, Number(week) || 1);
  const slot = Number(slotIndex) || 0;
  if (!Array.isArray(state.choiceEventHistory)) state.choiceEventHistory = [];
  const exists = state.choiceEventHistory.some((h) => h && Number(h.week) === w && h.activityId === activityId && Number(h.slotIndex) === slot);
  if (exists) return;
  state.choiceEventHistory.push({ week: w, activityId, slotIndex: slot, eventId });
  if (state.choiceEventHistory.length > 24) state.choiceEventHistory = state.choiceEventHistory.slice(-24);
}

/* =========================================================================
 * 3. 통합 미니게임 런처 — 전체 화면 레이어 + Shadow DOM 호스트 + mctx.done
 * ========================================================================= */

let _v42StyleInjected = false;
function injectV42Styles() {
  if (_v42StyleInjected || typeof document === 'undefined') return;
  _v42StyleInjected = true;
  const style = document.createElement('style');
  style.id = 'v42-schedule-game-style';
  style.textContent = `
    .v42-game-layer { background: #1d1712; }
    .v42-game-top {
      display: flex; align-items: center; gap: 8px; flex: 0 0 auto;
      padding: calc(6px + env(safe-area-inset-top)) 12px 6px;
      color: #f2e5d3; font-size: 12px; background: #1d1712;
    }
    .v42-game-top .v42-g-name { font-weight: 800; font-size: 12.5px; }
    .v42-game-top .v42-g-step { color: #bda98d; font-size: 11px; }
    .v42-game-top .v42-g-quit {
      margin-left: auto; border: 1px solid rgba(255, 240, 220, 0.35);
      background: rgba(30, 22, 16, 0.6); color: #f2e5d3; border-radius: 999px;
      padding: 6px 12px; font-family: inherit; font-size: 11.5px; font-weight: 800;
      cursor: pointer; touch-action: manipulation;
    }
    .v42-game-frame {
      flex: 1 1 auto; min-height: 0; display: flex; justify-content: center;
      padding: 0 0 env(safe-area-inset-bottom); box-sizing: border-box;
    }
    .v42-game-host { width: 100%; max-width: 460px; height: 100%; min-height: 0; position: relative; }

    /* v4.2 — 1~4주 아기 시절 짧은 수채화 선택 순간 */
    .v42-baby-story-overlay {
      position: fixed; inset: 0; z-index: 10060; display: flex; align-items: center; justify-content: center;
      padding: 14px; box-sizing: border-box; background: rgba(32, 22, 16, 0.62);
      -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
    }
    .v42-baby-story-card {
      width: 100%; max-width: 372px; max-height: 92dvh; overflow-y: auto; background: #fffaf2;
      border: 1.5px solid rgba(209, 171, 132, 0.65); border-radius: 24px; padding: 12px 12px 14px;
      box-shadow: 0 18px 42px rgba(32, 22, 16, 0.3); color: #4a3525; text-align: center; box-sizing: border-box;
      animation: v42StoryPop 0.28s cubic-bezier(0.2, 1.2, 0.4, 1) both;
    }
    @keyframes v42StoryPop { 0% { transform: scale(0.92) translateY(8px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
    .v42-baby-story-art {
      position: relative; height: 190px; border-radius: 18px; background-size: cover; background-position: center 30%;
      overflow: hidden; border: 1px solid rgba(209, 171, 132, 0.5);
    }
    .v42-baby-story-badge {
      position: absolute; left: 10px; top: 10px; padding: 4px 10px; border-radius: 999px;
      background: rgba(255, 250, 240, 0.94); border: 1px solid #e2be84; font-size: 11px; font-weight: 900; color: #7a4d1e;
    }
    .v42-baby-story-text { margin: 12px 4px 10px; font-size: 14px; font-weight: 800; line-height: 1.5; word-break: keep-all; }
    .v42-baby-story-opts { display: flex; flex-direction: column; gap: 8px; }
    .v42-baby-story-opt {
      width: 100%; padding: 13px 12px; border-radius: 16px; border: 1.5px solid #e2be84;
      background: linear-gradient(180deg, #fff8ea 0%, #ffedd2 100%); color: #5b3d20; font-family: inherit;
      font-size: 13.5px; font-weight: 900; cursor: pointer; line-height: 1.35; text-align: left;
      box-shadow: 0 3px 0 rgba(180, 130, 70, 0.22);
    }
    .v42-baby-story-opt:active { transform: translateY(1px); }
    .v42-baby-story-note { margin: 10px 0 4px; font-size: 10.5px; font-weight: 700; color: #8a745c; }
    .v42-baby-story-skip { border: 0; background: transparent; color: #8a745c; font-family: inherit; font-size: 12px; font-weight: 700; padding: 6px 10px; cursor: pointer; }
  `;
  document.head.appendChild(style);
}

function rawToV2Grade(raw) {
  const k = String(raw || 'C').trim().toUpperCase().slice(0, 1);
  return V42_RAW_TO_V2_GRADE[k] || '아쉬움';
}

/**
 * 통합 게임 1판 실행 (전체 화면 레이어).
 * @returns {Promise<{cancelled:boolean, rawGrade?:string, v2Grade?:string, score?:number, bonus?:object, out?:object}>}
 */
export function launchIntegratedGame(shell, gameKey, opts = {}) {
  injectV42Styles();
  return new Promise((resolve) => {
    const e = shell.engine;
    const st = e.state;
    const meta = {
      hunt_play: { title: '🎯 사냥놀이', module: '../minigames/integrated/hunt_play_v42.js', legacyKind: 'hunt' },
      duel_v2: { title: '⚔️ 영역 다툼 v2.1', module: '../minigames/integrated/duel_v2_v42.js', legacyKind: 'territory_fight' },
      blanket_knead: { title: '🛏️ 담요 꾹꾹이', module: '../minigames/integrated/blanket_knead_v42.js', legacyKind: 'rest' },
      knead_baby: { title: '🤱 어미젖 꾹꾹이', module: '../minigames/integrated/knead_baby_v42.js', legacyKind: null },
    }[gameKey];
    if (!meta) {
      resolve({ cancelled: true, error: true });
      return;
    }

    const difficulty = Math.max(1, Math.min(4, Number(opts.difficulty) || (e.difficulty || 1)));
    const week = Number(opts.week) || Number(st.week) || 1;
    const sfxVol = (st.settings && st.settings.sfxVolume != null) ? Number(st.settings.sfxVolume) : 80;
    const muted = Boolean(window.CM && window.CM.audio && (window.CM.audio.muted || sfxVol === 0));
    // v4.3 — 영역 다툼 버프 활성 시 +15% 공격 파워를 mctx 로 넘기고, 한 판이 끝나면 자동 소모
    ensureActiveBuffs(st);
    const duelBuff = gameKey === 'duel_v2' ? duelBuffInfo(st) : null;
    const hadDuelBuff = !!(duelBuff && duelBuff.active);

    let unmount = null;
    let settled = false;
    let lastMute = muted;
    let moduleChuruCap = V42_BLANKET_CHURU_CAP;

    const hostEl = el('div', { class: 'v42-game-host', 'data-v42-host': gameKey });
    const layer = el('div', { class: 'game-layer v42-game-layer', 'data-v42-game': gameKey }, [
      el('div', { class: 'v42-game-top' }, [
        el('span', { class: 'v42-g-name', text: opts.topTitle || meta.title }),
        el('span', { class: 'v42-g-step', text: opts.topStep || `${week}주 · 직접 플레이 130%` }),
        el('button', {
          type: 'button',
          class: 'v42-g-quit',
          'data-v42-quit': '1',
          text: '그만두기',
          onclick: () => quit(),
        }),
      ]),
      el('div', { class: 'v42-game-frame' }, [hostEl]),
    ]);
    document.body.appendChild(layer);
    if (window.CM && window.CM.audio) {
      try { window.CM.audio.setScene('playful'); } catch (err) { /* 무시 */ }
    }

    function cleanup() {
      try {
        if (typeof unmount === 'function') unmount();
        else if (unmount && typeof unmount.unmount === 'function') unmount.unmount();
      } catch (err) { /* 무시 */ }
      unmount = null;
      layer.remove();
      try { shell.setScene(shell.audioSceneFor(shell.screen)); } catch (err) { /* 무시 */ }
    }

    function quit() {
      if (settled) return;
      settled = true;
      cleanup();
      shell.toast('놀이를 그만두었어요.');
      resolve({ cancelled: true, kind: gameKey });
    }

    import(meta.module)
      .then((mod) => {
        if (settled) return;
        if (mod && Number(mod.CHURU_CAP_V42) > 0) moduleChuruCap = Number(mod.CHURU_CAP_V42);
        let mountFn = mod.mount;
        // 스케줄 직접 플레이(주차 난이도 스케일) — 아기 돌봄은 스케일 없음
        if (opts.scaleWrap && typeof window !== 'undefined') {
          mountFn = (container, mctx) => mod.mount(container, mctx);
        }
        try {
          unmount = mountFn(hostEl, {
            difficulty,
            week,
            breed: st.breed,
            sprite: e.breed && e.breed.sprite,
            // v4.2.1 — 내 고양이 이름(라이벌 이름 중복 회피) · 시작 화면 등급별 지급표 한 줄
            catName: st.catName || '',
            gradeTable: opts.gradeTable || '',
            // v4.3.2 — 미니게임 결과 화면 '예고 → 등급 → 실제 지급' 한 줄 대조용 데이터
            gradeTableParts: opts.gradeTableParts || null,
            planDirectText: opts.planDirectText || '',
            planAutoText: opts.planAutoText || '',
            muted,
            sfxVolume: sfxVol,
            onMuteChange: (m) => { lastMute = !!m; },
            // v4.3 — 영역 다툼 버프 간식 (시작 화면 칩 + 공격 파워 숫자 + 데미지 +15%)
            buffFight: hadDuelBuff,
            buffChip: hadDuelBuff ? duelBuff.chips.join(' · ') : '',
            buffPowerBase: hadDuelBuff ? duelBuff.basePower : 100,
            buffPowerBuffed: hadDuelBuff ? duelBuff.buffedPower : 100,
            buffPercent: hadDuelBuff ? Math.round(duelBuff.percent * 100) : 0,
            done: (res) => {
              if (settled) return;
              settled = true;
              const raw = String((res && res.grade) || 'C').toUpperCase().slice(0, 1);
              const v2Grade = rawToV2Grade(raw);
              let out = null;
              if (meta.legacyKind) {
                try {
                  out = e.finishMinigame(meta.legacyKind, v2Grade, { score: res && res.score, difficulty });
                } catch (err) { out = null; }
              }
              // v4.3 — 영역 다툼 한 판 종료 → 버프 간식 자동 소모
              let buffConsumed = [];
              if (gameKey === 'duel_v2' && hadDuelBuff) {
                buffConsumed = consumeDuelBuff(st);
                if (buffConsumed.length) {
                  try { e.save(); } catch (err) { /* 무시 */ }
                }
              }
              // 담요 꾹꾹이 — 골골송 보너스 츄르 적립 (상한은 모듈 상수 CHURU_CAP_V42 와 동일 값 · 결과 문구도 같은 값으로 표시)
              let churuBonus = 0;
              if (gameKey === 'blanket_knead' && res && res.bonus) {
                churuBonus = Math.min(moduleChuruCap, Math.max(0, Number(res.bonus.snacks) || 0));
                if (churuBonus > 0) {
                  st.inventory = st.inventory || {};
                  st.inventory.churu = (Number(st.inventory.churu) || 0) + churuBonus;
                  try { e.save(); } catch (err) { /* 무시 */ }
                }
              }
              if (out && out.newAlbum && out.newAlbum.length) shell.announceAlbum(out.newAlbum);
              cleanup();
              resolve({
                cancelled: false,
                kind: gameKey,
                rawGrade: raw,
                v2Grade,
                gradeTitle: (res && res.gradeTitle) || '',
                score: Math.round(Number((res && res.score) || 0)),
                bonus: (res && res.bonus) || {},
                stats: (res && res.stats) || {},
                difficulty,
                out,
                churuBonus,
                buffConsumed,
                muted: lastMute,
              });
            },
          });
        } catch (err) {
          if (!settled) {
            settled = true;
            cleanup();
            shell.toast('미니게임을 불러오지 못했어요.');
            resolve({ cancelled: true, kind: gameKey, error: true });
          }
        }
        if (unmount) layer.dataset.v42Mounted = '1';
      })
      .catch(() => {
        if (settled) return;
        settled = true;
        cleanup();
        shell.toast('미니게임을 불러오지 못했어요.');
        resolve({ cancelled: true, kind: gameKey, error: true });
      });
  });
}

/** 스케줄 활동 → 통합 게임 실행 (schedule_ui 의 launchManualMinigame 에서 호출) */
export async function openV42ScheduleGame(shell, activityId, opts = {}) {
  const g = V42_SCHEDULE_GAMES[activityId];
  if (!g || !g.module) return { cancelled: true };
  const res = await launchIntegratedGame(shell, g.id, {
    ...opts,
    topTitle: `${g.emoji} ${g.title}`,
    topStep: opts.topStep || `${opts.week || shell.engine.state.week}주 · ${g.short} 직접 플레이 130%`,
  });
  return res;
}

/* =========================================================================
 * 4. 1~4주 아기 시절 — 짧은 수채화 선택 순간 (쓰다듬기 · 그루밍 재우기 · 형제들이랑 놀기)
 *    기존 미니게임 루프를 걷어내고 2택 선택으로 작은 돌봄 보너스(대성공 1.5 · 성공 1.0)를 준다.
 * ========================================================================= */

export const BABY_STORY_MOMENTS = Object.freeze({
  touch: Object.freeze([
    Object.freeze({
      id: 'touch_palm',
      title: '쭙쭙이 · 손끝 인사',
      scene: 'mom_suckle',
      text: '손가락을 내미니 아기 고양이가 꼬물꼬물 다가와 냄새를 맡아요.',
      options: Object.freeze([
        Object.freeze({ label: '✋ 손끝을 살살 흔들어 준다', correct: true, reply: '아기 고양이가 손끝을 쭙쭙 빨며 작은 골골송을 불렀어요!' }),
        Object.freeze({ label: '🤚 손바닥으로 꾹 눌러 준다', correct: false, reply: '아기 고양이가 살짝 놀랐지만 이내 볼을 부비며 기대요.' }),
      ]),
    }),
    Object.freeze({
      id: 'touch_blanket',
      title: '부드러운 담요 위',
      scene: 'mom_suckle',
      text: '폭신한 담요 위에서 아기 고양이가 눈을 깜빡이며 기다리고 있어요.',
      options: Object.freeze([
        Object.freeze({ label: '🫳 등을 천천히 쓸어 준다', correct: true, reply: '등줄기를 따라 따뜻한 손길이 지나가자 몸이 사르르 풀렸어요!' }),
        Object.freeze({ label: '🎾 공을 굴려 놀아 준다', correct: false, reply: '아기 고양이가 공을 쫓다가 힘없이 털썩 주저앉았어요.' }),
      ]),
    }),
  ]),
  sleep: Object.freeze([
    Object.freeze({
      id: 'sleep_groom',
      title: '어미 그루밍 · 재우기',
      scene: 'mom_groom',
      text: '어미냥이가 아기 고양이의 머리를 살살 핥아 주려고 해요.',
      options: Object.freeze([
        Object.freeze({ label: '👅 어미처럼 이마를 살살 쓸어 준다', correct: true, reply: '하트와 별빛이 반짝이며 아기 고양이가 새근새근 잠들었어요!' }),
        Object.freeze({ label: '💡 불을 환하게 켜 둔다', correct: false, reply: '눈이 부셨는지 아기 고양이가 자꾸 뒤척여요.' }),
      ]),
    }),
    Object.freeze({
      id: 'sleep_lullaby',
      title: '포근한 골골송 자장가',
      scene: 'mom_groom',
      text: '아기 고양이가 하품을 하며 비벼 대다가 슬슬 졸기 시작해요.',
      options: Object.freeze([
        Object.freeze({ label: '🎵 낮은 목소리로 골골송을 불러 준다', correct: true, reply: '낮고 따뜻한 진동이 울리자 눈꺼풀이 스르르 감겼어요!' }),
        Object.freeze({ label: '📦 상자 안에서 뛰어 놀게 둔다', correct: false, reply: '한참 신나게 놀다가 겨우 지쳐서 잠이 들었어요.' }),
      ]),
    }),
  ]),
  sibling_play: Object.freeze([
    Object.freeze({
      id: 'sibling_tail',
      title: '형제들과 꼬리 숨바꼭질',
      scene: 'mom_groom',
      text: '형제 아기 고양이들이 상자 앞에서 꼬물꼬물 모여 있어요.',
      options: Object.freeze([
        Object.freeze({ label: '🐾 꼬리를 살랑 흔들어 같이 놀아 준다', correct: true, reply: '형제들과 엉켜 구르며 웃음꽃이 활짝 피었어요!' }),
        Object.freeze({ label: '🛑 상자 뚜껑을 닫아 잠들게 한다', correct: false, reply: '형제들이 아쉬워하며 눈만 끔뻑거렸어요.' }),
      ]),
    }),
    Object.freeze({
      id: 'sibling_sunbeam',
      title: '햇살 명당 쟁탈전',
      scene: 'mom_suckle',
      text: '형제들이 햇살이 드는 자리를 하나 두고 아장아장 모여들었어요.',
      options: Object.freeze([
        Object.freeze({ label: '☀️ 몸을 낮추고 가만히 옆에 나란히 눕는다', correct: true, reply: '햇살 아래 나란히 누워 서로의 온기를 나눴어요!' }),
        Object.freeze({ label: '💥 먼저 달려가 햇살을 독차지한다', correct: false, reply: '형제들이 시무룩해졌지만 금세 다시 어울렸어요.' }),
      ]),
    }),
  ]),
});

/** 주차·순서로 아기 수채화 선택 순간 고르기 */
export function babyStoryMomentFor(actionId, week = 1, seq = 0) {
  const list = BABY_STORY_MOMENTS[actionId];
  if (!Array.isArray(list) || !list.length) return null;
  const i = (Math.max(1, Number(week) || 1) + Number(seq || 0)) % list.length;
  return list[i];
}

/**
 * 1~4주 아기 시절 — 짧은 수채화 선택 순간 모달.
 * @returns {Promise<{cancelled?:boolean, grade?:'great'|'good', careWeight?:number, quote?:string, actionId?:string, correct?:boolean}>}
 */
export function openBabyStoryChoice(shell, actionId, opts = {}) {
  injectV42Styles();
  return new Promise((resolve) => {
    const e = shell.engine;
    const st = e.state;
    const moment = opts.moment || babyStoryMomentFor(actionId, st.week, st.babyActionsThisWeek || 0);
    if (!moment) { resolve({ cancelled: true }); return; }

    const breedKey = (e.breed && e.breed.sprite) || 'calico';
    // 수채화 장면 — 기존 아기 장면 원본 재사용 (mom_suckle_{품종} / mom_groom_{품종})
    const sceneImg = assetUrl(`assets/art/baby_scenes/${moment.scene}_${breedKey}.webp`);
    let settled = false;

    const overlay = el('div', { class: 'v42-baby-story-overlay', 'data-v42-baby-story': actionId, 'data-story-id': moment.id });
    const close = (payload) => {
      if (settled) return;
      settled = true;
      overlay.remove();
      resolve(payload);
    };

    const card = el('div', { class: 'v42-baby-story-card', role: 'dialog', 'aria-modal': 'true' }, [
      el('div', {
        class: 'v42-baby-story-art',
        style: { backgroundImage: `url("${sceneImg}")` },
      }, [
        el('span', { class: 'v42-baby-story-badge', text: `아기 시절 ${st.week}주차 · ${moment.title}` }),
      ]),
      el('p', { class: 'v42-baby-story-text', text: moment.text }),
      el('div', { class: 'v42-baby-story-opts' },
        moment.options.map((o) => el('button', {
          type: 'button',
          class: 'v42-baby-story-opt',
          'data-correct': o.correct ? '1' : '0',
          text: o.label,
          onclick: () => close({
            cancelled: false,
            actionId,
            storyId: moment.id,
            correct: !!o.correct,
            grade: o.correct ? 'great' : 'good',
            careWeight: o.correct ? 1.5 : 1.0,
            quote: o.reply,
          }),
        }))
      ),
      el('div', { class: 'v42-baby-story-note', text: '알맞은 선택을 하면 돌봄이 한 결 더 깊어져요 · 건너뛰어도 괜찮아요' }),
      el('button', { type: 'button', class: 'v42-baby-story-skip', text: '나중에 하기', onclick: () => close({ cancelled: true }) }),
    ]);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  });
}

export default {
  V42_SCHEDULE_GAMES,
  V42_CORE_MINIGAME_IDS,
  V42_RAW_TO_V2_GRADE,
  V42_CHOICE_EVENTS,
  BABY_STORY_MOMENTS,
  scheduleGameInfo,
  choiceEventFor,
  launchIntegratedGame,
  openV42ScheduleGame,
  babyStoryMomentFor,
  openBabyStoryChoice,
};
