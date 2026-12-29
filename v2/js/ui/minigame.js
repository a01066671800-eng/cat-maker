// 미니게임 10종을 v2 상태에 연결하는 다리 —
// 기존 6종은 v12 손맛 엔진(CM.games)을 그대로 쓰고, 확장 4종은 ES 모듈(minigames/*.js)을 바로 마운트한다.
import { el, assetUrl } from './dom.js';
import { STAT_LABEL } from '../core/store.js';
import { playCountdown } from '../minigames/minigame_fx_kit.js';
import { catSpriteEl } from './cat_sprite.js';
import { DIFFICULTY_TIERS } from '../data/difficulty_scaling.js';
// v4.0.6 — 미니게임 모달 안 '⚡ 번개 건너뛰기' 버튼 삭제(프메 실행창 자동 100%와 중복)
// v4.0 — 스케줄 [✋ 직접 해서 130% 받기] 진입 시 주차별 난이도 스케일(속도·함정) 래퍼
import { wrapMinigameWithDifficultyScaling, resolveDifficultyScaling } from '../minigames/suckle_feel_and_scaling_v40.js';

export const MINIGAMES = [
  { kind: 'pet', icon: '🖐️', label: '쓰다듬기 교감', hint: '문지르기', cut: 'happy', bg: 'bg_alley', scene: '아지트 처마 아래' },
  { kind: 'hunt', icon: '🐾', label: '사냥 연습', hint: '타이밍', cut: 'hunt', bg: 'bg_lot', scene: '공터 풀숲' },
  { kind: 'feed', icon: '🍚', label: '밥 먹이기', hint: '받아먹기', cut: 'hungry', bg: 'bg_alley', scene: '아지트 밥자리' },
  { kind: 'groom', icon: '🪮', label: '빗질 손질', hint: '쓸어내리기', cut: 'happy', bg: 'bg_alley', scene: '아지트 처마 아래' },
  { kind: 'wall', icon: '🧱', label: '담벼락 오르기', hint: '점프', cut: 'jump', bg: 'bg_alley', scene: '골목 담벼락' },
  { kind: 'rest', icon: '😴', label: '낮잠 재우기', hint: '호흡', cut: 'sleepy', bg: 'bg_alley', scene: '아지트 담요 자리' },
  // 확장 미니게임 2종 (ES 모듈)
  { kind: 'star_walk', icon: '🌙', label: '밤 산책 별 모으기', hint: '좌우 받기', cut: 'happy', bg: 'bg_rooftop_night', scene: '밤 골목', v2: true },
  { kind: 'mouse_combo', icon: '🐭', label: '쥐잡기 콤보', hint: '연속 터치', cut: 'hunt', bg: 'bg_alley', scene: '아지트 처마 아래', v2: true },
  // 6차 배치 확장 미니게임 2종 (ES 모듈) → 총 10종
  { kind: 'fishing', icon: '🎣', label: '방파제 낚시', hint: '입질 타이밍', cut: 'hunt', bg: 'bg_alley', scene: '바닷가 방파제', v2: true },
  { kind: 'memory_snack', icon: '🍡', label: '간식 순서 기억', hint: '순서 기억', cut: 'hungry', bg: 'bg_alley', scene: '아지트 처마 아래', v2: true },
  // 8차 최종 통합 — 신규 6종 (총 16종): 실전 야생 사냥 · 털실 러너 · 햇살 명당 · 반딧불이 · 기와지붕 균형 · 궁디팡팡
  { kind: 'real_hunt', icon: '🌿', label: '실전 야생 사냥', hint: '타이밍 사냥 · 먹이/재료', cut: 'hunt', bg: 'bg_lot', scene: '공터 풀숲', v2: true },
  { kind: 'yarn_roll', icon: '🧶', label: '털실 점프 러너', hint: '점프 · 2단 점프', cut: 'jump', bg: 'bg_alley', scene: '아지트 처마 아래', v2: true },
  { kind: 'sunbeam_spot', icon: '☀️', label: '햇살 명당 차지하기', hint: '햇살 원 안에 머물기', cut: 'happy', bg: 'bg_alley', scene: '아지트 처마 끝', v2: true },
  { kind: 'firefly_catch', icon: '✨', label: '반딧불이 리듬 터치', hint: '리듬 터치', cut: 'happy', bg: 'bg_rooftop_night', scene: '밤 하늘', v2: true },
  { kind: 'roof_balance', icon: '🏮', label: '기와지붕 바람 균형', hint: '좌우 균형 잡기', cut: 'jump', bg: 'bg_rooftop_night', scene: '기와지붕', v2: true },
  { kind: 'butt_pat', icon: '🍑', label: '궁디팡팡', hint: '꼬리 리듬 톡톡', cut: 'happy', bg: 'bg_alley', scene: '아지트 처마 아래', v2: true },
  // 9차 최종 완성 — 17번째 미니게임: 야생 루트 영역 다툼 & 사료 자리 차지하기 (9주차 해금)
  { kind: 'territory_fight', icon: '⚔️', label: '영역 다툼 · 사료 자리', hint: '가드 · 연타', cut: 'angry', bg: 'bg_lot', scene: '뒷골목', v2: true },
  // v4.7 — 18번째 · 5번째 정식 통합 미니게임: 생선가게 몰래 서리 (사냥 칸 직접 하기 · 여기서는 자유 연습/다시하기)
  { kind: 'fish_heist', icon: '🐟', label: '생선가게 몰래 서리', hint: '잠입 · 타이밍', cut: 'hunt', bg: 'bg_alley', scene: '생선시장', v2: true },
  // v4.10 — 19·20번째 정식 통합 미니게임: 냥냥팡(매치3 · 훈련/그루밍 칸) · 냥냥짝(패 잇기 · 동네 인사 칸) — 손맛 놀이 목록 맨 위 1탭 연습 카드
  { kind: 'nyangnyang_pang', icon: '💥', label: '냥냥팡', hint: '매치3 · 60초', cut: 'happy', bg: 'bg_alley', scene: '아지트 처마 아래', v2: true },
  { kind: 'nyangnyang_jjak', icon: '🧩', label: '냥냥짝', hint: '패 잇기 · 2꺾임', cut: 'happy', bg: 'bg_alley', scene: '한지 탁자 위', v2: true },
];

/** v2.2 — 미니게임 배경은 계절에 맞춰 고른다(방 배경·다른 계절 그림 금지).
 *  bg_alley → 그 계절의 골목 아지트, bg_lot → 봄·여름 푸른 공터 / 가을 황금 공터 / 겨울 눈 덮인 골목. */
const SEASON_ALLEY_BG = { spring: 'bg_alley_spring', summer: 'bg_alley_summer', autumn: 'bg_alley_autumn', winter: 'bg_alley_winter' };
const LOT_SEASON_BG = { spring: 'bg_lot_morning', summer: 'bg_lot_morning', autumn: 'bg_lot_hunt', winter: 'bg_alley_winter' };
export function minigameBgKey(game, season = 'spring') {
  const s = SEASON_ALLEY_BG[season] || 'bg_alley_spring';
  if (game.bg === 'bg_alley') return s;
  if (game.bg === 'bg_lot') return LOT_SEASON_BG[season] || 'bg_lot_morning';
  return game.bg;
}
export function minigameSceneLabel(game, season = 'spring') {
  if (game.kind === 'hunt' && season === 'winter') return '눈 덮인 골목';
  return game.scene;
}

/** 확장 미니게임 kind → ES 모듈 경로 */
const V2_MINIGAME_MODULES = {
  star_walk: '../minigames/star_walk.js',
  mouse_combo: '../minigames/mouse_combo.js',
  fishing: '../minigames/fishing.js',
  memory_snack: '../minigames/memory_snack.js',
  real_hunt: '../minigames/real_hunt.js',
  yarn_roll: '../minigames/minigame_yarn_roll.js',
  sunbeam_spot: '../minigames/minigame_sunbeam_spot.js',
  firefly_catch: '../minigames/minigame_firefly_catch.js',
  roof_balance: '../minigames/minigame_roof_balance.js',
  butt_pat: '../minigames/minigame_butt_pat.js',
  territory_fight: '../minigames/territory_fight.js',
  fish_heist: '../minigames/integrated/fish_heist_v47.js', // v4.7 통합 미니게임 (연습 모드)
  nyangnyang_pang: '../minigames/integrated/nyangnyang_pang_v410.js', // v4.10 통합 미니게임 (연습 모드)
  nyangnyang_jjak: '../minigames/integrated/nyangnyang_jjak_v410.js', // v4.10 통합 미니게임 (연습 모드)
};
const V2_MINIGAME_TIPS = {
  star_walk: '좌우로 움직여 떨어지는 별과 별똥별을 받아내세요! (15초)',
  mouse_combo: '튀어나오는 장난감 쥐를 빠르게 연속 터치! 선인장은 피하세요! (15초)',
  fishing: '찌가 흔들리는 입질 순간에 맞춰 터치! 연속 성공 보너스! (15초)',
  memory_snack: '고양이가 원하는 간식 순서를 기억해 순서대로 눌러 주세요! (15초)',
  real_hunt: '풀숲이 바스락거리면 그 자리를 타이밍 맞춰 덮치세요! 독두꺼비·가시벌레는 피하세요! (18초)',
  yarn_roll: '화면을 탭해 점프! 굴러오는 실타래를 팡팡 튕겨내세요! (15초)',
  sunbeam_spot: '드래그로 고양이를 움직여 햇살 원 안에 머물며 온기를 채우세요! (15초)',
  firefly_catch: '반딧불이가 빛나는 리듬에 맞춰 터치하세요! (18초)',
  roof_balance: '화면 왼쪽/오른쪽을 톡톡 터치해 바람에 맞서 중심을 잡으세요! (15초)',
  butt_pat: '리듬 원이 맞춰질 때 궁디 존을 톡톡! 기분 75%면 골골송 절정! (15초)',
  territory_fight: '라이벌의 ! 예고에 [가드/회피] → 빈틈에 [냥냥펀치] 연타! 게이지 100%면 [할퀴기 필살]! 승리하면 2~3주 사료 자리를 차지합니다! (18초)',
  fish_heist: '꾹 눌러 살금살금 · 사장님이 돌아보기 전에 손 떼기! 45초 안에 생선 3마리(전갱이·고등어·특대 도미)를 훔쳐요!',
  nyangnyang_pang: '이웃한 고양이를 밀거나 두 번 탭해 바꿔 3마리 이상 팡! 4·5마리면 특수 블록 · 60초 · 5콤보 피버 ×2',
  nyangnyang_jjak: '같은 패 두 장을 선이 2번 이하로 꺾이는 길로 잇기! 1·2·3단계 선택 가능 · 100% 풀이보장 · 단계별 16·20·24종 수채화 패',
};

const CUT_OF = { pet: 'happy', hunt: 'hunt', feed: 'hungry', groom: 'happy', wall: 'jump', rest: 'sleepy' };

// v4.9 — 확장 미니게임 등급은 S 120% · A 110% · B 100% · C 90% · D 80% · F 60% 키를 그대로 쓴다
const V2_GRADE = { S: 'S', A: 'A', B: 'B', C: 'C', D: 'D', F: 'F' };
const GRADE_KO_V49 = { S: '대성공', A: '성공', B: '성공', C: '아쉬움', D: '아쉬움', F: '실패', 대성공: '대성공', 성공: '성공', 아쉬움: '아쉬움', 실패: '실패' };
const GRADE_PCT_V49 = { S: 120, A: 110, B: 100, C: 90, D: 80, F: 60, 대성공: 120, 성공: 100, 아쉬움: 80, 실패: 60 };

export function openMinigame(shell, game, opts = {}) {
  return new Promise((resolve) => {
    if (game.v2) {
      openV2Minigame(shell, game, opts, resolve);
      return;
    }
    openLegacyMinigame(shell, game, opts, resolve);
  });
}

function finishPayload(shell, opts, resolve, payload) {
  if (!payload || payload.cancelled) {
    if (typeof opts.onFinished === 'function') opts.onFinished(payload || { cancelled: true });
    resolve(payload || { cancelled: true });
    return;
  }
  if (typeof opts.onFinished === 'function') opts.onFinished(payload);
  resolve(payload);
}

function openLegacyMinigame(shell, game, opts = {}, resolve = () => {}) {
  const e = shell.engine;
  const CM = window.CM;
  if (!CM || !CM.games || !CM.games[game.kind]) {
    shell.toast('미니게임을 불러오지 못했어요.');
    resolve({ cancelled: true });
    return;
  }
  const difficulty = Math.max(1, Math.min(4, Number(opts.difficulty) || e.difficulty));
  // v4.0 —난이도 스케일(속도·함정)을 legacy 미니게임 config 에도 전달
  const v40Scale = opts.scaleWrap ? resolveDifficultyScaling({ difficulty, week: e.state.week }) : null;
  if (v40Scale) {
    window.__V40_LAST_SCALE__ = { kind: game.kind, mode: 'legacy', speedMultiplier: v40Scale.speedMultiplier, trapMultiplier: v40Scale.trapMultiplier, difficulty, week: e.state.week };
  }
  const canvas = el('canvas', { id: 'gameCanvas' });
  const tip = el('div', { class: 'game-tip', text: '화면을 문지르거나 탭해서 놀이를 시작하세요.' });
  const season = e.seasonId || 'spring';
  const sceneLabel = minigameSceneLabel(game, season);
  const layer = el('div', { class: 'game-layer' }, [
    el('div', { class: 'game-top' }, [
      el('span', { class: 'g-name', text: game.label }),
      el('span', { class: 'g-step', text: `${e.state.week}주 · ${sceneLabel}` }),
      // v4.0.6 — '⚡ 번개 건너뛰기' 버튼 삭제(직접 플레이 모달 안 중복 스킵 정리)
      el('button', {
        class: 'g-quit',
        text: '그만두기',
        onclick: () => {
          cancelled = true;
          if (host) host.destroy();
          layer.remove();
          shell.toast('놀이를 그만두었어요.');
          shell.setScene(shell.audioSceneFor(shell.screen));
          finishPayload(shell, opts, resolve, { cancelled: true, kind: game.kind });
        },
      }),
    ]),
    el('div', { class: 'game-frame' }, [canvas]),
    tip,
  ]);
  document.body.appendChild(layer);
  if (CM.audio) CM.audio.setScene('playful');
  let cancelled = false;

  const spriteUrl = assetUrl(`assets/sprites/${e.breed.sprite}_${CUT_OF[game.kind] || 'happy'}.webp`);
  const bgKey = minigameBgKey(game, season);
  const bgUrl = assetUrl(`assets/art/bg/${bgKey}.webp`);
  let host = null;

  Promise.all([loadImage(spriteUrl), loadImage(bgUrl), playCountdown(layer, { stepMs: 450, goMs: 300 })]).then(([sprite, bg]) => {
    if (cancelled || !layer.isConnected) return;
    host = CM.host.createHost({
      canvas,
      tipEl: tip,
      onFinish: (res) => {
        const grade = res.grade || '아쉬움';
        const out = e.finishMinigame(game.kind, grade, { difficulty, score: res.info?.score });
        host.destroy();
        host = null;
        showResult(shell, layer, game, grade, out, null, { skipped: false, difficulty, gradeNorm: grade });
      },
    });
    CM.games[game.kind](host, {
      image: sprite,
      bg,
      sprites: {},
      config: {
        name: game.label,
        kind: game.kind,
        scene: sceneLabel,
        difficulty,
        ...(v40Scale ? { speedMultiplier: v40Scale.speedMultiplier, trapMultiplier: v40Scale.trapMultiplier, scaling: v40Scale } : {}),
      },
      ...(v40Scale ? { speedMultiplier: v40Scale.speedMultiplier, trapMultiplier: v40Scale.trapMultiplier } : {}),
      coatId: e.breed.sprite,
      cut: CUT_OF[game.kind] || 'happy',
      stage: e.state.week,
    });
    host.start();
  });

  function cleanup() {
    if (host) host.destroy();
    layer.remove();
    shell.setScene(shell.audioSceneFor(shell.screen));
  }

  function showResult(shell, layer, game, grade, out, extra, meta = {}) {
    renderResult(shell, layer, game, grade, out, cleanup, extra, opts, (payload) => finishPayload(shell, opts, resolve, payload), meta);
  }
}

/** 확장 미니게임 2종 — ES 모듈의 mount(container, ctx) 규격으로 직접 실행 */
function openV2Minigame(shell, game, opts = {}, resolve = () => {}) {
  const e = shell.engine;
  const hostEl = el('div', { class: 'v2-game-host' });
  const tip = el('div', { class: 'game-tip', text: V2_MINIGAME_TIPS[game.kind] || '미니게임을 즐겨 보세요! (15초)' });
  let unmount = null;
  let finished = false;

  const layer = el('div', { class: 'game-layer' }, [
    el('div', { class: 'game-top' }, [
      el('span', { class: 'g-name', text: game.label }),
      el('span', { class: 'g-step', text: `${e.state.week}주 · ${minigameSceneLabel(game, e.seasonId || 'spring')}` }),
      // v4.0.6 — '⚡ 번개 건너뛰기' 버튼 삭제(직접 플레이 모달 안 중복 스킵 정리)
      el('button', {
        class: 'g-quit',
        text: '그만두기',
        onclick: () => quit(),
      }),
    ]),
    el('div', { class: 'game-frame v2-frame' }, [hostEl]),
    tip,
  ]);
  document.body.appendChild(layer);
  if (window.CM && window.CM.audio) window.CM.audio.setScene('playful');

  function cleanup() {
    try {
      if (typeof unmount === 'function') unmount();
      else if (unmount && typeof unmount.unmount === 'function') unmount.unmount();
    } catch (err) {
      /* 정리 실패 무시 */
    }
    unmount = null;
    layer.remove();
    shell.setScene(shell.audioSceneFor(shell.screen));
  }

  function quit() {
    if (finished) return;
    if (layer.isConnected) shell.toast('놀이를 그만두었어요.');
    finished = true;
    cleanup();
    finishPayload(shell, opts, resolve, { cancelled: true, kind: game.kind });
  }

  const modulePath = V2_MINIGAME_MODULES[game.kind] || '../minigames/star_walk.js';
  const difficulty = Math.max(1, Math.min(4, Number(opts.difficulty) || e.difficulty));
  const profile = DIFFICULTY_TIERS[difficulty] || e.difficultyProfile;
  // v4.10 — sfxVolume 0(음소거)도 그대로 전달해 통합 미니게임이 본편 음소거를 존중
  const sfxVol = (e.state.settings && e.state.settings.sfxVolume != null) ? Number(e.state.settings.sfxVolume) : 80;
  // 9차 — 모든 미니게임 시작 전 fx_kit 카운트다운 3-2-1-GO! (끝난 뒤 실제 모듈이 출발) + 로드 실패 시 빼고 진행
  Promise.all([
    import(`${modulePath}?v=41111`),
    playCountdown(layer, { stepMs: 450, goMs: 300 }),
  ])
    .then(([mod]) => {
      if (finished || !layer.isConnected) return;
      // v4.0 — 스케줄 직접 플레이: 모듈 mount 를 wrapMinigameWithDifficultyScaling 으로 감싸 ctx에 스케일 주입
      let mountFn = mod.mount;
      if (opts.scaleWrap) {
        const sc = resolveDifficultyScaling({ difficulty, week: e.state.week });
        mountFn = wrapMinigameWithDifficultyScaling(mod.mount);
        hostEl.dataset.v40Scaled = '1';
        hostEl.dataset.v40Speed = String(sc.speedMultiplier);
        hostEl.dataset.v40Trap = String(sc.trapMultiplier);
        window.__V40_LAST_SCALE__ = { kind: game.kind, mode: 'v2', speedMultiplier: sc.speedMultiplier, trapMultiplier: sc.trapMultiplier, difficulty, week: e.state.week };
      }
      unmount = mountFn(hostEl, {
        // 8차 — 16종 전부에 난이도(1~4)·보상 배수·품종 색을 자동 전달 (피드백 2)
        difficulty,
        week: e.state.week,
        difficultyLabel: profile && profile.label,
        breed: e.state.breed,
        sprite: e.breed.sprite,
        catColor: e.breed.tone,
        muted: Boolean(window.CM && window.CM.audio && window.CM.audio.muted),
        sfxVolume: sfxVol,
        alreadyCountedDown: true,
        practice: true, // v4.7 — 연습/다시하기 모드(스케줄 보상 없이 미니게임 자체 보상만·한 판 더 허용)
        done: (res) => {
          if (finished) return;
          finished = true;
          const raw = res.grade || 'C';
          // v4.9 — 등급 키 그대로(S 120 · A 110 · B 100 · C 90 · D 80 · F 60)
          const grade = V2_GRADE[String(raw).toUpperCase()] || 'C';
          const out = e.finishMinigame(game.kind, grade, { score: res.score, bonus: res.bonus, rawGrade: raw, difficulty });
          try {
            if (typeof unmount === 'function') unmount();
            else if (unmount && typeof unmount.unmount === 'function') unmount.unmount();
          } catch (err) {
            /* 무시 */
          }
          unmount = null;
          const parts = [`점수 ${res.score}`, `등급 ${raw}`];
          if (out.coinsGained) parts.push(`엽전 +${out.coinsGained}`);
          if (out.foodGained) parts.push(`배부름 +${out.foodGained}`);
          if (out.territory) {
            const disc = Math.round((out.territory.weeklyEffect?.foodCostDiscount || 0) * 100);
            parts.push(`🍽️ ${out.territory.name} 점유 ${out.territory.weeksLeft}주 (매주 배부름 +${out.territory.weeklyEffect?.fullness ?? 15} · 사료비 ${disc}% 할인)`);
          }
          const ing = Object.entries(out.ingredientsGained || {});
          if (ing.length) {
            const names = { ing_anchovy: '멸치', ing_salmon: '연어', ing_chicken: '닭가슴살', ing_catnip: '캣닢', ing_sweet_potato: '고구마', ing_pumpkin: '단호박', ing_goat_milk: '산양유', ing_egg_yolk: '노른자' };
            parts.push(`재료 ${ing.map(([k, n]) => `${names[k] || k} ${n}`).join(' · ')}`);
          }
          renderResult(shell, layer, game, grade, out, cleanup, parts.join(' · '), opts, (payload) => finishPayload(shell, opts, resolve, payload), { skipped: false, difficulty, rawGrade: raw, gradeNorm: grade });
        },
      });
    })
    .catch(() => {
      if (!finished) shell.toast('미니게임을 불러오지 못했어요.');
      cleanup();
      finishPayload(shell, opts, resolve, { cancelled: true, kind: game.kind, error: true });
    });
}

function renderResult(shell, layer, game, grade, out, cleanup, extra, opts = {}, finish = null, meta = {}) {
  const chips = Object.entries(out.delta || {})
    .filter(([, v]) => v)
    .map(([k, v]) => el('span', { class: `chip${v < 0 ? ' bad' : ''}`, text: `${STAT_LABEL[k] || k} ${v > 0 ? '+' : ''}${v}` }));
  if (out.coinsGained) chips.push(el('span', { class: 'chip coin', text: `엽전 +${out.coinsGained}` }));
  // v3.0 스케줄 실행 — 미니게임 보상과 함께 활동(스케줄) 보상을 같은 결과 카드에 표시
  if (typeof opts.afterMinigame === 'function') {
    let extraLines = null;
    try {
      extraLines = opts.afterMinigame(out, {
        grade: meta.gradeNorm || grade,
        rawGrade: meta.rawGrade || null,
        skipped: !!meta.skipped,
        difficulty: meta.difficulty || out.difficulty,
      });
    } catch (err) {
      extraLines = null;
    }
    if (Array.isArray(extraLines)) {
      extraLines.filter(Boolean).forEach((line) => chips.push(el('span', { class: 'chip sched-reward-chip', text: String(line) })));
    }
  }
  // 결과 카드에도 내 고양이(품종·성장단계) 스프라이트 — 잘했으면 happy·야생 컷, 아쉬우면 sleepy/angry
  const gradeStr = String(grade || '');
  const gradeKey = V2_GRADE[gradeStr.toUpperCase()] || gradeStr;
  const gradeKo = GRADE_KO_V49[gradeStr] || GRADE_KO_V49[gradeKey] || gradeStr;
  const gradePct = GRADE_PCT_V49[gradeStr] || GRADE_PCT_V49[gradeKey] || (out && out.rewardMultiplier ? Math.round(out.rewardMultiplier * 100) : 100);
  const resultCut = gradeKo === '실패' ? 'angry' : gradeKo === '대성공' ? (game.cut || 'happy') : (game.cut === 'hunt' || game.cut === 'jump' ? game.cut : 'happy');
  // v4.9 — 직접 플레이 등급 보상 배지 (S 120% · A 110% · B 100% · C 90% · D 80% · F 60%)
  const directBonusApplied = !!opts.directPlayBonus && !meta.skipped && gradePct > 100;
  const directBonusBox = directBonusApplied
    ? el('div', {
        class: 'mg-direct-bonus-box',
        'data-direct-bonus': String(gradePct),
        'data-bonus-percent': String(gradePct),
        role: 'status',
      }, [
        el('div', { class: 'mg-direct-bonus-main', text: `👑 직접 플레이 ${gradeKey} 등급! ${gradePct}% 보너스 (+${gradePct - 100}%)` }),
        el('div', { class: 'mg-direct-bonus-sub', text: `B 100% 기준 대비 +${gradePct - 100}% — 이번 일정의 성장 스탯과 엽전에 ${gradePct}%가 적용돼요!` }),
      ])
    : null;
  const catArt = el('div', { class: 'mg-result-cat', 'data-cat-sprite': 'shown' }, [
    el('span', { class: 'mg-result-cat-shadow', 'aria-hidden': 'true' }),
    catSpriteEl(shell.engine, { cut: resultCut, className: 'mg-result-cat-sprite', role: 'minigame-result-cat' }),
  ]);
  // v4.10.1 — 100dvh 한 화면 고정: 결과 시트도 좌우 여백을 남기고 화면 안에(overflow 없이) 들어오게
  const panel = el('div', { class: 'sheet mg-result-sheet', style: { margin: 'auto', width: 'calc(100% - 16px)', borderRadius: '18px' } }, [
    el('div', { class: 'sheet-head' }, [el('h3', { text: `${game.label} 결과` }), el('span', { class: 'badge-type', text: `${gradeKo} ${gradePct}%` })]),
    el('div', { class: 'sheet-body' }, [
      // v4.0.5 — 스케줄 [✋ 직접 해서 130% 받기] 로 성공 완료한 결과 카드 상단에 130% 보너스 하이라이트 박스
      directBonusBox,
      catArt,
      el('p', { class: 'ev-desc', text: gradeKo === '대성공' ? '완벽한 손맛! 고양이가 만족스러워합니다.' : gradeKo === '실패' ? '조금 아쉬웠지만 다음에 더 잘할 수 있어요.' : '좋은 교감이었어요.' }),
      extra ? el('div', { class: 'result-box', text: extra }) : null,
      el('div', { class: 'reward-chips' }, chips),
      (out.newAlbum || []).length ? el('div', { class: 'town-tip', text: `📷 새 앨범: ${out.newAlbum.map((c) => c.title).join(', ')}` }) : null,
    ]),
    el('div', { class: 'sheet-foot' }, [
      el('button', {
        class: 'btn primary grow mg-result-continue',
        'data-result-continue': opts.onFinished ? '1' : '0',
        text: opts.onFinished ? opts.continueLabel || '계속 ▶' : '아지트로',
        onclick: () => {
          const payload = {
            kind: game.kind,
            grade: meta.skipped ? 'auto' : gradeKey,
            skipped: !!meta.skipped,
            difficulty: meta.difficulty || out.difficulty,
            rawGrade: meta.rawGrade || null,
            score: out.score || 0,
            out,
          };
          cleanup();
          shell.announceAlbum(out.newAlbum || []);
          if (opts.onFinished) {
            // v3.0 스케줄 실행: 결과 확인 후 다음 일정/주간 결산으로 이어진다 (홈으로 이동하지 않음)
            if (typeof finish === 'function') finish(payload);
          } else {
            // v2.4 — 손맛 놀이는 동네 화면 안에서 열리므로 '아지트로'는 홈으로 돌아간다
            shell.mount('home');
            if (typeof finish === 'function') finish(payload);
          }
        },
      }),
    ]),
  ]);
  layer.innerHTML = '';
  layer.style.background = 'rgba(24, 18, 12, 0.82)';
  layer.style.alignItems = 'center';
  layer.appendChild(panel);
  shell.refresh();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** v2.4 — 손맛 놀이 선택 시트 (아지트 메인에서 빼고 동네 화면 안으로 옮겼다) */
export function openMinigamePicker(shell) {
  const e = shell.engine;
  const schedule = e.minigameSchedule();
  const byId = Object.fromEntries(schedule.map((x) => [x.id, x]));
  const unlockedCount = schedule.filter((x) => x.unlocked).length;
  const next = schedule.find((x) => !x.unlocked);
  const diff = e.difficulty;
  const prof = e.difficultyProfile;
  const fishGame = MINIGAMES.find((g) => g.kind === 'fish_heist');
  // v4.10 — 냥냥팡 · 냥냥짝: 손맛 놀이 목록 맨 위 1탭 연습 카드 (주차 제한 없이 언제든 연습)
  const puzzleFeatured = [
    { kind: 'nyangnyang_pang', emoji: '💥', label: '냥냥팡', sub: '60초 수채화 고양이 매치3! 3마리 이상 팡 · 4·5마리 특수 블록 · 5콤보 피버 ×2' },
    { kind: 'nyangnyang_jjak', emoji: '🧩', label: '냥냥짝', sub: '같은 패 두 장을 2번 이하 꺾임 길로 잇기! 1·2·3단계 모두 선택 가능' },
  ].map((f) => {
    const g = MINIGAMES.find((x) => x.kind === f.kind);
    return el(
      'button',
      {
        type: 'button',
        class: 'care-btn mg-card mg-card--featured',
        'data-mg-kind': f.kind,
        'data-featured': '1',
        'data-unlocked': '1',
        onclick: () => {
          shell.close();
          openMinigame(shell, g);
        },
      },
      [
        el('span', { class: 'ico', text: f.emoji }),
        el('span', { class: 'mg-feat-body' }, [
          el('span', { class: 'lb', text: f.label }),
          el('span', { class: 'sub', text: f.sub }),
          el('span', { class: 'mg-feat-go', text: '한 번 탭하면 바로 시작 ▶' }),
        ]),
      ]
    );
  });
  const gridGames = MINIGAMES.filter((g) => g.kind !== 'fish_heist' && g.kind !== 'nyangnyang_pang' && g.kind !== 'nyangnyang_jjak');
  const fishInfo = byId['fish_heist'] || { unlockWeek: 5, unlocked: true, title: fishGame.label, emoji: fishGame.icon, category: '' };
  const fishLocked = !fishInfo.unlocked;
  const featuredFish = el(
    'button',
    {
      type: 'button',
      class: `care-btn mg-card mg-card--featured${fishLocked ? ' locked' : ''}`,
      'data-mg-kind': 'fish_heist',
      'data-featured': '1',
      'data-unlocked': fishLocked ? '0' : '1',
      disabled: fishLocked ? true : undefined,
      onclick: () => {
        if (fishLocked) return;
        shell.close();
        openMinigame(shell, fishGame);
      },
    },
    [
      el('span', { class: 'ico', text: '🐟' }),
      el('span', { class: 'mg-feat-body' }, [
        el('span', { class: 'lb', text: '생선가게 몰래 서리' }),
        el('span', { class: 'sub', text: '먹이수급과 별개 활동! 꾹 눌러 살금살금 · 돌아보기 전 손 떼기! 45초' }),
        fishLocked
          ? el('span', { class: 'mg-lock-badge', text: `🔒 ${fishInfo.unlockWeek}주차 해금` })
          : el('span', { class: 'mg-feat-go', text: '한 번 탭하면 바로 시작 ▶' }),
      ]),
    ]
  );
  const body = el('div', { class: 'sheet-body mg-picker-body' }, [
    el('div', { class: 'mg-picker-head' }, [
      el('div', { class: 'mg-diff-line', 'data-difficulty': String(diff), text: `성장 단계 ${e.stage && e.stage.label ? e.stage.label : '꼬마냥'}` }),
      el('div', { class: 'mg-unlock-line', text: '🎮 자유 연습 놀이터 — 스케줄의 핵심 놀이 3종은 이번 주 스케줄에서!' }),
    ]),
    el('p', { class: 'ev-desc', text: '4주 간격으로 하나씩 열리는 손맛 미니게임이에요. 주차와 성장 단계가 오를수록 더 화려한 도전이 열립니다.' }),
    // v4.10 — 냥냥팡 · 냥냥짝 맨 위 1탭 연습 카드 → 그 아래 생선가게 몰래 서리 카드
    ...puzzleFeatured,
    featuredFish,
    el(
      'div',
      { class: 'care-grid mg-grid', style: { marginTop: '12px' } },
      gridGames.map((g) => {
        const info = byId[g.kind] || { unlockWeek: 1, unlocked: true, title: g.label, emoji: g.icon, category: '' };
        const locked = !info.unlocked;
        const subNode = locked
          ? el('span', { class: 'mg-lock-badge', text: `🔒 ${info.unlockWeek}주차 해금` })
          : el('span', { class: 'sub', text: g.hint });
        return el(
          'button',
          {
            class: `care-btn mg-card${locked ? ' locked' : ''}`,
            'data-mg-kind': g.kind,
            'data-unlocked': locked ? '0' : '1',
            disabled: locked ? true : undefined,
            onclick: () => {
              if (locked) return;
              shell.close();
              openMinigame(shell, g);
            },
          },
          [
            el('span', { class: 'ico', text: g.icon }),
            el('span', { class: 'lb', text: g.label }),
            el('span', { class: 'sub mg-cat', text: info.category || g.hint }),
            subNode,
          ]
        );
      })
    ),
  ]);
  shell.open(
    el('div', { class: 'sheet mg-picker-sheet' }, [
      el('div', { class: 'sheet-head' }, [
        el('h3', { text: '손맛 놀이' }),
        el('span', { class: 'badge-type', text: '자유 연습' }),
      ]),
      body,
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
    ])
  );
}

export default openMinigame;
