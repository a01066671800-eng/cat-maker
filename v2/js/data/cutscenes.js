// 컷신 10종 — cutscene_data.js(기존 6종) + cutscene_data_extra.js(6차 배치 4종)의 프레임을 게임 상태에 맞춰 꺼내는 층.
import { CUTSCENE_DATA } from './cutscene_data.js';
import { bgHasCat, bgSoftUrl } from './art_map.js';
import { CUTSCENE_DATA_EXTRA } from './cutscene_data_extra.js';

/** 추가 컷신 4종(CS_07~CS_10)의 컷별 배경 키 — art_map.js CUTSCENE_BG 에 의미 키로 매핑해 둔다 */
const EXTRA_BG = {
  CS_07_TEAHOUSE_RAIN: ['teahouse_rain_eaves', 'teahouse_rain_eaves', 'teahouse_maru_warm', 'teahouse_maru_warm', 'teahouse_eaves_dusk'],
  CS_08_SEASIDE_SUNSET: ['seaside_sunset_walk', 'seaside_sunset_walk', 'seaside_lighthouse', 'seaside_lighthouse', 'seaside_sunset_wide'],
  CS_09_SPRING_NIGHT: ['spring_night_blossom', 'spring_night_blossom', 'spring_night_blossom', 'spring_night_blossom', 'spring_night_path'],
  CS_10_HIDDEN_LETTER: ['hideout_old_box', 'hideout_old_box', 'hideout_old_letter', 'hideout_old_letter', 'hideout_old_box'],
};

/**
 * 추가 컷신 모듈은 `lines[]` (speaker·expr·text·fx) 구조라서,
 * v2 컷신 재생기가 읽는 `frames[]` (cut·bg·speaker·text·expression·effects) 로 정규화한다.
 */
export function normalizeExtraCutscene(cs) {
  const bgs = EXTRA_BG[cs.id] || [];
  const frames = (cs.lines || []).map((line, i) => {
    const fx = line.fx || {};
    const bgKey = bgs[i] || bgs[bgs.length - 1] || 'bg_room_warm';
    return {
      cut: i + 1,
      bg: bgKey,
      // CS_07~CS_10 전용 삽화(bg_cs07_towel ~ bg_cs10_locket)는 그림 안에 고양이가 그려져 있지만,
      // v2.2 부터는 블러 수채화(소프트) 판 + 내 품종 스프라이트로 재생한다 → 스프라이트 겹침 금지 아님
      hideCatSprite: bgHasCat(bgKey) && !bgSoftUrl(bgKey),
      speaker: line.speaker,
      text: line.text,
      expression: line.expr || 'calm',
      effects: {
        fade: fx.fade || 'none',
        shake: fx.shake || 'none',
        bgm: line.bgm || cs.bgm || 'bgm_home',
        sfx: fx.sfx || null,
      },
    };
  });
  return { ...cs, frames };
}

/** 기존 6종 + 추가 4종 = 10종 */
export const CUTSCENES = {
  ...CUTSCENE_DATA,
  ...Object.fromEntries(Object.entries(CUTSCENE_DATA_EXTRA).map(([id, cs]) => [id, normalizeExtraCutscene(cs)])),
};

/**
 * v2.3 P0-1 — '따뜻한 이불' 엔딩 전용 컷신 (골목 → 집 안 → 이불 위).
 * 52주 루프의 자동 컷신(cutsceneFor)에는 넣지 않고, 엔딩 화면에서만 재생한다.
 * 3번째 컷은 품종별 전용 삽화(end_warm_blanket__{품종})를 frame.art 로 얹는다.
 */
export const WARM_BLANKET_CUTSCENE_ID = 'CUTSCENE_11_WARM_BLANKET';
export const WARM_BLANKET_CUTSCENE = {
  id: WARM_BLANKET_CUTSCENE_ID,
  title: '골목에서 집 안으로, 그리고 따뜻한 이불 위',
  frames: [
    {
      cut: 1,
      bg: 'bg_alley_winter',
      speaker: '내레이션',
      text: '한겨울 밤, 정장을 입은 민지가 골목 끝 편의점 앞에서 {CAT_NAME}를 부른다. “드디어 정규직 합격했어! 이제 자취방도 넓어졌는데, 나랑 같이 살래?”',
      expression: 'curious',
      effects: { fade: 'in_slow', shake: 'none', bgm: 'bgm_warm_home', sfx: 'sfx_wind_gentle' },
    },
    {
      cut: 2,
      bg: 'bg_room_warm',
      speaker: '{CAT_NAME}',
      text: '냐아~ (민지의 코트 품에서 내려와, 따뜻한 불빛이 넘치는 집 안으로 첫발을 내딛는다. 창밖에 함박눈이 소리 없이 내린다.)',
      expression: 'happy',
      effects: { fade: 'none', shake: 'none', bgm: 'bgm_warm_home', sfx: 'sfx_soft_chime' },
    },
    {
      cut: 3,
      bg: 'bg_room_warm',
      art: 'warm_blanket',
      speaker: '내레이션',
      text: '그리고 세상에서 가장 포근한 이불 위. 민지의 손길이 등을 조용히 쓸어 준다. 찬 바람은 이제 문밖에 멀어졌다 — 이곳이 네 집이다.',
      expression: 'hidden',
      effects: { fade: 'white_flash', shake: 'none', bgm: 'bgm_warm_home', sfx: 'sfx_sparkle_chime' },
    },
  ],
};
CUTSCENES[WARM_BLANKET_CUTSCENE_ID] = WARM_BLANKET_CUTSCENE;

export const EXTRA_CUTSCENE_IDS = Object.keys(CUTSCENE_DATA_EXTRA);

/** 추가 컷신 4종의 발동 조건 (원문 triggerCondition 을 v2 상태 키로 매핑) */
export function extraCutsceneReady(id, state = {}, meta = {}) {
  const s = state.stats || {};
  const flags = state.storyFlags || {};
  const visited = state.visitedLocations || [];
  const seen = state.seenCutscenes || [];
  if (id && seen.includes(id)) return false;

  switch (id) {
    case 'CS_07_TEAHOUSE_RAIN': {
      // 원문: visitedNodes.includes('teahouse') && weather === 'rain' && npcAffinity.teahouse_owner >= 2
      // teahouse_owner → 기존 스토어 NPC 키 tea_master, weather 'rain' → v2 'rainy'
      return visited.includes('teahouse') && state.weather === 'rainy' && (state.npcBond?.tea_master || 0) >= 2;
    }
    case 'CS_08_SEASIDE_SUNSET': {
      // 원문: visitedNodes.includes('seaside') && timeOfDay === 'sunset' && stats.curiosity >= 40 (500 스케일 200)
      // v2 낮(afternoon = phaseIndex 1)이 무대의 '노을(sunset)' 시간대다
      return visited.includes('seaside') && (state.phaseIndex ?? 0) === 1 && (s.curiosity || 0) >= 200;
    }
    case 'CS_09_SPRING_NIGHT': {
      // 원문: season === 'spring' && stats.bond >= 60 && stats.wild >= 35 (500 스케일 300·175)
      const spring = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].includes(state.week || 1);
      return spring && (s.bond || 0) >= 300 && (s.wild || 0) >= 175;
    }
    case 'CS_10_HIDDEN_LETTER': {
      // 원문: playthroughCount >= 2 && storyFlags.daddyCatSecretFound === true && stats.bond >= 75 (500 스케일 375)
      // daddyCatSecretFound → 아빠냥이 서사 완주 플래그 FATHER_LEGACY_INHERITED, 2회차 이상 → 누적 클리어 1+ 또는 시작 2회+
      const playthroughs = Math.max(meta.totalClears || 0, meta.runsStarted || 0, state.playthroughCount || 0);
      const secret = flags.daddyCatSecretFound === true || flags.FATHER_LEGACY_INHERITED === true;
      return playthroughs >= 2 && secret && (s.bond || 0) >= 375;
    }
    default:
      return false;
  }
}

/** 상태 → 지금 재생할 컷신 id (이미 본 것은 건너뛴다) — 기존 6종 + 추가 4종 = 총 10종 */
export function cutsceneFor(state, meta = {}) {
  const seen = state.seenCutscenes || [];
  const flag = state.storyFlags || {};
  const week = state.week || 1;
  const bond = state.stats?.bond || 0;

  if (week === 1 && !seen.includes('CUTSCENE_01_FIRST_MEETING')) return 'CUTSCENE_01_FIRST_MEETING';
  if (bond >= 175 && !seen.includes('CUTSCENE_02_FIRST_PURR')) return 'CUTSCENE_02_FIRST_PURR';
  if (week >= 20 && week <= 24 && !seen.includes('CUTSCENE_03_MONSOON_CRISIS')) return 'CUTSCENE_03_MONSOON_CRISIS';
  if (flag.FATHER_LEGACY_INHERITED && !seen.includes('CUTSCENE_05_FATHER_SECRET')) return 'CUTSCENE_05_FATHER_SECRET';
  if (week === 38 && !seen.includes('CUTSCENE_04_BEFORE_TRIAL')) return 'CUTSCENE_04_BEFORE_TRIAL';
  if (week === 52 && !seen.includes('CUTSCENE_06_FINAL_NIGHT')) return 'CUTSCENE_06_FINAL_NIGHT';

  // 6차 배치 추가 컷신 4종
  for (const id of EXTRA_CUTSCENE_IDS) {
    if (extraCutsceneReady(id, state, meta)) return id;
  }
  return null;
}

/** 표정 키 → 품종 스프라이트 컷 (assets/sprites/{breed}_{cut}.webp) */
export const EXPRESSION_CUT = {
  scared: 'angry',
  curious: 'happy',
  bliss: 'sleepy',
  fierce: 'hunt',
  proud: 'happy',
  emotional: 'sleepy',
  calm: 'happy',
  determined: 'hunt',
  hidden: null,
};

export function expressionSprite(expression, spritePrefix) {
  const cut = EXPRESSION_CUT[expression];
  if (!cut) return null;
  return `assets/sprites/${spritePrefix}_${cut}.webp`;
}

/** 컷신 안에서 쓰는 화자 이름 치환 */
export function resolveSpeaker(speaker, catName) {
  if (!speaker) return '내레이션';
  return speaker.replace('{CAT_NAME}', catName || '길냥이');
}
