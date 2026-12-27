// stage_art_catalog_v44.js — v4.4 자동 실행(스케줄 실행창) 활동 수채화 294장 (7품종 × 42장) 단일 목록
//
//  · 42장 구성: 사냥(hunt) 8 · 영역순찰(patrol) 8 · 동네 인사(social) 10 · 훈련(train) 8 · 휴식(rest) 8
//  · 품종 폴더 7종: cheese · black · calico · tuxedo · white · tabby · brown
//      (state.breed 코드값 → 폴더 매핑: mackerel→tabby, brown_tabby→brown, 나머지는 동일)
//  · 그림마다 계절 태그(spring/summer/autumn/winter)와 짧은 상황 캡션을 붙인다. (v4.4.1: 6장→41장으로 확대 — 전 활동 계절 가중치 작동)
//  · pickStageArtV44 — 현재 품종·활동·계절과 최근 노출 이력을 받아 겹치지 않게 한 장을 고른다.
//      · 계절 태그가 있는 그림은 현재 계절과 맞으면 가중치 ↑ (맞지 않으면 ↓)
//      · 최근 같은 활동에서 보여 준 그림(최대 N장)은 후보에서 제외 우선
//      · choiceEvent.artStem 이 있으면 그 그림으로 고정(상황 문구 ↔ 일러스트 매칭)
//  · 파일이 없을 때를 위해 cheese 동일 파일명 경로(cheesePath)를 함께 돌려준다 → 실행창 onerror 폴백.
//  · 새 재화·새 메뉴·새 미니게임 없음 — 표시 전용 데이터 모듈.

export const STAGE_ART_ACTIVITIES_V44 = Object.freeze(['hunt', 'patrol', 'social', 'train', 'rest']);

export const STAGE_ART_BREED_FOLDERS_V44 = Object.freeze(['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown']);

/** state.breed 코드값 → assets/art/stage/{폴더} */
export const STAGE_BREED_FOLDER_V44 = Object.freeze({
  cheese: 'cheese',
  mackerel: 'tabby',
  calico: 'calico',
  tuxedo: 'tuxedo',
  brown_tabby: 'brown',
  black: 'black',
  white: 'white',
});

/** 스케줄 활동 id → 수채화 활동 키 */
export const STAGE_ACTIVITY_KEY_V44 = Object.freeze({
  hunt_forage: 'hunt',
  fish_heist: 'hunt', // v4.8.1 — 생선가게 서리 독립 활동도 기존 사냥 수채화 재사용(새 그림 0)
  patrol_clash: 'patrol',
  social_parttime: 'social',
  train_groom: 'train',
  rest_walk: 'rest',
});

const ACTIVITY_LABELS_V44 = Object.freeze({
  hunt: '사냥 먹이수급',
  patrol: '영역 순찰',
  social: '동네 인사',
  train: '훈련 · 그루밍',
  rest: '휴식 · 산책',
});

/** 계절 태그가 있는 그림 — brief 의 hunt_01~04 · rest_06~07 등 */
function entry(activity, stem, seasons, caption) {
  return Object.freeze({
    stem,
    file: `${stem}.webp`,
    activity,
    seasons: Object.freeze(seasons || []),
    caption,
  });
}

export const STAGE_ART_ENTRIES_V44 = Object.freeze([
  /* ---- 사냥 hunt (8) ---- */
  entry('hunt', 'hunt_01_spring_butterfly', ['spring'], '봄날의 나비를 쫓아 폴짝! 사냥 본능 발동'),
  entry('hunt', 'hunt_02_summer_cicada', ['summer'], '여름 담장 위, 매미 소리를 따라 발끝을 세운다'),
  entry('hunt', 'hunt_03_autumn_grasshopper', ['autumn'], '가을 풀숲의 메뚜기 한 마리, 몸을 낮춰 포식 준비'),
  entry('hunt', 'hunt_04_winter_mouse', ['winter'], '눈 덮인 한옥 마당, 쥐의 발자국을 찾아낸다'),
  entry('hunt', 'hunt_05_rain_eaves', ['summer'], '비 내리는 처마 아래, 빗소리 속 숨죽인 사냥'),
  entry('hunt', 'hunt_06_moonlight_stalk', ['autumn'], '달빛 어린 밤 골목, 살금살금 먹잇감을 노린다'),
  entry('hunt', 'hunt_07_pond_fish', ['summer'], '연못가 돌 위에서 물고기를 낚아챌 타이밍을 노린다'),
  entry('hunt', 'hunt_08_treasure_catch', ['spring'], '오늘의 수확은 생선 한 마리! 보물처럼 물고 있구나'),

  /* ---- 영역 순찰 patrol (8) ---- */
  entry('patrol', 'patrol_01_wall_watch', [], '기와 담장 위에 올라 골목 구석구석을 살핀다'),
  entry('patrol', 'patrol_02_newcomer_standoff', ['autumn'], '새로 온 고양이와 담장 앞에서 팽팽한 기 싸움'),
  entry('patrol', 'patrol_03_roof_sunset', ['autumn'], '노을진 지붕 위, 제 영역을 한눈에 내려다본다'),
  // v4.5 — train_puddle_step(빗물 웅덩이 뛰어넘기) 고정 그림과도 어울리게 활동 중립 문구로 정리
  entry('patrol', 'patrol_04_rainy_patrol', ['summer'], '빗물 웅덩이를 가볍게 뛰어넘어 젖은 골목을 지난다'),
  entry('patrol', 'patrol_05_lantern_night', ['winter'], '홍등이 켜진 야시장 골목, 밤 순찰은 지금부터'),
  entry('patrol', 'patrol_06_scent_mark', ['autumn'], '돌기둥에 냄새를 남기며 제 영역을 표시한다'),
  entry('patrol', 'patrol_07_dog_alert', ['spring'], '멀리서 들린 개소리에 담장 위로 몸을 낮춰 경계'),
  entry('patrol', 'patrol_08_boss_pride', ['summer'], '제 영역 최고 자리에서 여유롭게 영역을 과시한다'),

  /* ---- 동네 인사 social (10) — 2택 상황 선택 social_01~10 과 1:1 (v4.5: 그림에 맞춰 캡션·문구 정합) ---- */
  entry('social', 'social_01_fish_box', ['spring'], '생선가게 할머니가 무거운 생선 상자를 들고 계세요.'),
  entry('social', 'social_02_tabby_greet', ['spring'], '골목 어귀에서 새로 온 아기 고양이가 쭈뼛거리고 있어요.'),
  entry('social', 'social_03_vet_wave', ['spring'], '동물병원 선생님이 창문 너머로 손을 흔들어 주세요.'),
  entry('social', 'social_04_bakery_smell', ['winter'], '빵집 창가에서 갓 구운 빵 냄새가 솔솔 풍겨 와요.'),
  entry('social', 'social_05_conv_store', ['autumn'], '동네 가게 아저씨가 문가에서 따뜻한 간식을 내밀어요.'),
  entry('social', 'social_06_postman_bike', ['spring'], '집배원 아저씨의 자전거가 골목을 지나며 손을 흔들어요.'),
  entry('social', 'social_07_kids_play', ['summer'], '골목에서 꼬마 친구들이 풀잎을 흔들며 불러요.'),
  entry('social', 'social_08_grandma_bench', ['autumn'], '골목 어귀 평상, 할머니 곁에 앉은 고양이'),
  entry('social', 'social_09_flower_shop', ['spring'], '꽃집 앞 진한 꽃내음, 주인이 꽃에 물을 주고 있어요.'),
  entry('social', 'social_10_umbrella_share', ['summer'], '갑자기 내리는 비, 골목에 우산을 든 사람이 서 있어요.'),

  /* ---- 훈련 · 그루밍 train (8) — 2택 상황 선택 train_01~08 과 1:1 ---- */
  entry('train', 'train_01_bowl_balance', ['spring'], '마루에 밥그릇을 올려 두고 균형 감각을 익히는 중'),
  entry('train', 'train_02_brush_ritual', ['spring'], '살랑살랑 털을 빗어 주면 더 뽀송한 고양이가 된다'),
  entry('train', 'train_03_call_name', ['summer'], '방울 소리를 듣고 이름을 부르면 폴짝 달려오기!'),
  entry('train', 'train_04_high_jump', ['autumn'], '담장을 훌쩍 뛰어넘는 점프 연습에 한창이다'),
  entry('train', 'train_05_claw_control', ['summer'], '마루 발톱 긁개 앞에서 앞발 쓰는 법을 익힌다'),
  entry('train', 'train_06_mirror_pose', ['summer'], '물동이에 비친 자기 모습을 보며 당당한 자세 연습'),
  entry('train', 'train_07_string_dodge', ['spring'], '굴러오는 실타래를 가볍게 뛰어 넘어 본다'),
  entry('train', 'train_08_quiet_sit', ['winter'], '밥그릇 앞에서도 얌전히 기다리는 예절 연습 중'),

  /* ---- 휴식 · 산책 rest (8) ---- */
  entry('rest', 'rest_01_sunbeam_maru', ['spring'], '햇살 좋은 마루 위, 배를 보이고 버티는 낮잠'),
  entry('rest', 'rest_02_box_cozy', ['autumn'], '종이 상자 속이 얼마나 포근한지, 꾹 참고 잠든다'),
  entry('rest', 'rest_03_cloud_blanket', ['winter'], '구름 같은 담요에 파묻혀 곤히 잠든 오후'),
  entry('rest', 'rest_04_rain_listen', ['summer'], '처마 끝 빗소리를 들으며 마루에서 멍때리기'),
  entry('rest', 'rest_05_star_gaze', ['winter'], '별이 쏟아지는 지붕 위, 초승달을 바라보며 휴식'),
  entry('rest', 'rest_06_cherry_nap', ['spring'], '벚꽃잎 흩날리는 담장 아래 봄잠 한숨'),
  entry('rest', 'rest_07_autumn_leaves', ['autumn'], '낙엽이 깔린 마당에서 낙엽 이불 덮고 낮잠'),
  // v4.5 — train_morning_stretch 고정 그림과도 어울리게(마루 기지개 실루엣) 문구 정리
  entry('rest', 'rest_08_belly_stretch', ['spring'], '마루에서 기지개를 길게 쭉, 하루를 여는 몸풀기'),
]);

const ENTRY_BY_STEM_V44 = Object.freeze(Object.fromEntries(STAGE_ART_ENTRIES_V44.map((e) => [e.stem, e])));

export function stageArtByStemV44(stem) {
  return ENTRY_BY_STEM_V44[String(stem || '')] || null;
}

/** state.breed → 수채화 품종 폴더 (모르면 cheese) */
export function stageBreedFolderV44(breedId) {
  return STAGE_BREED_FOLDER_V44[String(breedId || '')] || 'cheese';
}

/** 스케줄 활동 id → 수채화 활동 키 (모르면 null) */
export function stageActivityKeyV44(activityId) {
  return STAGE_ACTIVITY_KEY_V44[String(activityId || '')] || null;
}

/** 에셋 상대 경로 (assets/... → 화면에서는 assetUrl 로 절대화) */
export function stageArtPathV44(folder, file) {
  return `assets/art/stage/${folder}/${file}`;
}

/** 한 장의 완성된 표시 정보 — 실행창(PM runner)이 그대로 쓴다 */
export function buildStageArtViewV44(entryObj, breedId, { forced = false } = {}) {
  if (!entryObj) return null;
  const folder = stageBreedFolderV44(breedId);
  return {
    stem: entryObj.stem,
    file: entryObj.file,
    activity: entryObj.activity,
    seasons: entryObj.seasons.slice(),
    caption: entryObj.caption,
    breed: String(breedId || 'cheese'),
    folder,
    path: stageArtPathV44(folder, entryObj.file),
    cheesePath: stageArtPathV44('cheese', entryObj.file),
    forced: !!forced,
    isCheeseFallbackTarget: folder !== 'cheese',
  };
}

/**
 * 활동 수채화 한 장 고르기.
 * @param {object} opts
 * @param {string} opts.breed       state.breed 코드값 (cheese · mackerel · calico · tuxedo · brown_tabby · black · white)
 * @param {string} opts.activityId  스케줄 활동 id 또는 수채화 활동 키 (hunt/patrol/social/train/rest)
 * @param {string} [opts.seasonId]  spring|summer|autumn|winter
 * @param {string[]} [opts.recentKeys] 최근 노출한 stem 목록(오래된 순)
 * @param {string} [opts.forcedStem] 상황 선택 일러스트 고정 stem
 * @param {number} [opts.avoid]     최근 몇 장을 피할지 (기본 4)
 * @param {function} [opts.rng]     가중 랜덤용 난수 (기본 Math.random)
 */
export function pickStageArtV44({
  breed = 'cheese',
  activityId = '',
  seasonId = '',
  recentKeys = [],
  forcedStem = null,
  avoid = 4,
  rng = Math.random,
} = {}) {
  // 1) 상황 선택 일러스트 고정
  if (forcedStem) {
    const forcedEntry = stageArtByStemV44(forcedStem);
    if (forcedEntry) return buildStageArtViewV44(forcedEntry, breed, { forced: true });
  }
  const activity = STAGE_ACTIVITY_KEY_V44[activityId] || (STAGE_ART_ACTIVITIES_V44.includes(activityId) ? activityId : null);
  if (!activity) return null;
  const pool = STAGE_ART_ENTRIES_V44.filter((e) => e.activity === activity);
  if (!pool.length) return null;

  // 2) 최근 같은 활동 이력 제외 (모두 겹치면 덜 최근 것부터 남긴다)
  const recent = (Array.isArray(recentKeys) ? recentKeys : []).map(String);
  const recentActivityStems = recent.filter((s) => ENTRY_BY_STEM_V44[s] && ENTRY_BY_STEM_V44[s].activity === activity);
  const avoidN = Math.max(0, Math.min(avoid, pool.length - 1));
  const recentBlocked = new Set(recentActivityStems.slice(-avoidN));
  let candidates = pool.filter((e) => !recentBlocked.has(e.stem));
  if (!candidates.length) candidates = pool.slice();

  // 3) 계절 가중치 — 현재 계절과 맞으면 4배, 계절 태그 없는 그림 2배, 안 맞는 계절 그림 1배
  const season = String(seasonId || '').toLowerCase();
  const weights = candidates.map((e) => {
    if (!e.seasons.length) return 2;
    return season && e.seasons.includes(season) ? 4 : 1;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = Math.max(0, Math.min(0.9999999, Number(rng()) || 0)) * total;
  let picked = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) { picked = candidates[i]; break; }
  }
  const view = buildStageArtViewV44(picked, breed);
  return { ...view, forced: false };
}

/** 최근 이력 갱신 — 오래된 것부터 잘라 최대 maxLen 개만 유지 */
export function pushStageArtHistoryV44(history, stem, maxLen = 16) {
  const list = Array.isArray(history) ? history.slice() : [];
  const idx = list.indexOf(stem);
  if (idx >= 0) list.splice(idx, 1);
  list.push(stem);
  return list.slice(-Math.max(1, maxLen));
}

export function stageActivityLabelV44(activityKey) {
  return ACTIVITY_LABELS_V44[activityKey] || '';
}

export default STAGE_ART_ENTRIES_V44;
