// 아트 매핑 테이블 — 게임 데이터(앨범·엔딩·컷신 배경 키)를 실제 그림 파일로 잇는다.
// raw_art_v12 3차 배치(총 70장)가 들어온 뒤 tools/convert_art.py + tools/gen_art_manifest.py 로
// assets/art/{album,ending,special}/ 에 webp 가 만들어지고, 이 파일의 표만 보고 화면에 붙는다.
// (게임 로직·데이터는 손대지 않는다 — 그림이 늘면 이 표와 assets/art 만 바뀐다)
import {
  ALBUM_ART_FILES,
  ENDING_ART_FILES,
  SPECIAL_ART_FILES,
  ALBUM_U_FILES,
  DREAM_FILES,
  RARE_FILES,
  LEGENDARY_FILES,
  FESTIVAL_FILES,
  PROP_FILES,
  BG_FILES,
  ALBUM_U_VARIANTS,
  DREAM_VARIANTS,
  RARE_VARIANTS,
  FESTIVAL_VARIANTS,
  BG_VARIANTS,
  ALBUM_U_SINGLE_FILES,
  DREAM_SINGLE_FILES,
  RARE_SINGLE_FILES,
  FESTIVAL_SINGLE_FILES,
} from './art_manifest.js';

/* ---------------------------------------------------------------- 파일 찾기 */

const ART_DIRS = { album: ALBUM_ART_FILES, ending: ENDING_ART_FILES, special: SPECIAL_ART_FILES };

/**
 * v2.2 — 품종별 변형 파일(`{base}__{suffix}.webp`)이 있으면 그것을, 없으면 단일 파일(`{base}.webp`)을 돌려준다.
 *  · variants : manifest 의 `*_VARIANTS` (base → [접미사…])
 *  · singles  : 단일 파일만 있는 base 집합 (변형만 있는 base 는 단일 파일이 없다)
 */
function variantUrl(dir, base, suffix, variants, singles) {
  const list = variants && variants[base];
  if (list && suffix && list.includes(suffix)) return `assets/art/${dir}/${base}__${suffix}.webp`;
  if (singles && singles.has(base)) return `assets/art/${dir}/${base}.webp`;
  return null;
}
function singlesOf(files, variants) {
  const v = variants || {};
  return new Set((files || []).filter((b) => !v[b]));
}

/**
 * v2.4 P1-2 — 모든 이미지 품종·계절 게이트.
 *  · 품종 변형(variants)이 있는 그림은 '내 품종 변형'만 보여 준다.
 *  · 변형이 있는데 내 품종 변형이 없으면 null → 다른 품종이 그려진 단일 그림을 대신 쓰지 않는다.
 *  · 변형이 아예 없는 단일 그림(풍경·소품 등)은 그대로 허용한다.
 */
function gatedVariantUrl(dir, base, suffix, variants) {
  const list = variants && variants[base];
  if (list && list.length) {
    if (suffix) return list.includes(suffix) ? `assets/art/${dir}/${base}__${suffix}.webp` : null;
    // 품종을 지정하지 않은 감사용 호출은 대표 변형 1장(치즈)을 돌려준다
    const rep = list.includes('cheese') ? 'cheese' : list[0];
    return `assets/art/${dir}/${base}__${rep}.webp`;
  }
  return `assets/art/${dir}/${base}.webp`;
}

/** `{dir}:{base}` 또는 `{base}` → 해당 품종(artSuffix) 그림 경로. 없으면 null. */
function artPath(spec, suffix, defaultDir) {
  if (!spec) return null;
  const cut = spec.indexOf(':');
  const dir = cut >= 0 ? spec.slice(0, cut) : defaultDir;
  const base = cut >= 0 ? spec.slice(cut + 1) : spec;
  const list = (ART_DIRS[dir] || {})[base];
  if (!list || !suffix || !list.includes(suffix)) return null;
  return `assets/art/${dir}/${base}__${suffix}.webp`;
}

/** 그 base 그림에 실제로 있는 품종 접미사들(없으면 빈 배열) */
export function artSuffixesOf(spec, defaultDir = 'album') {
  if (!spec) return [];
  const cut = spec.indexOf(':');
  const dir = cut >= 0 ? spec.slice(0, cut) : defaultDir;
  const base = cut >= 0 ? spec.slice(cut + 1) : spec;
  return ((ART_DIRS[dir] || {})[base] || []).slice();
}

/* ---------------------------------------------------------------- 앨범 */

/** 앨범 카드 id → 원본 그림 base (기본 album/ · 'ending:base' 처럼 폴더 지정 가능) */
export const ALBUM_ART = {
  // 1차 배치(손맛·마음 9종)
  great8: 'a11_tonghaneun_son',
  bond20: 'a12_first_golgosong',
  great3: 'a19_sonkkeut_giujeok',
  mood90: 'a21_golgosong',
  bond45: 'a45_maeum_tonghan_nal',
  calm: 'a_calm_pyeonan_jam',
  contest: 'a_contest_pyeonggajeon',
  punch: 'a_punch_golmok_daejang',
  wall: 'a_wall_dambeolrak',
  // 3차 배치 앨범 13종
  first_meet: 'album_first_meet_box',
  week5: 'album_week5_morning',
  spring: 'album_spring_cherry_alley',
  summer: 'album_summer_start',
  autumn: 'album_autumn_leaves',
  winter: 'album_first_snow_prints',
  week52: 'album_week52_window',
  fish: 'album_fish_shop',
  conv: 'album_conv_night',
  roof: 'album_roof_stars',
  rain: 'album_rain_night_bus',
  typhoon: 'album_typhoon_night',
  lot: 'album_hill_52weeks',
  // 엔딩컷 재사용 — 아지트 풍경(아지트의 왕) · 동네 아이들
  decor_full: 'ending:end_king',
  outing3: 'ending:end_npc_kids',
  // v2.2 — 그동안 일러스트가 없어 '수채화 일러스트 준비 중'으로 비워 두었던 14장을 기존 7품종 수채화로 채운다
  vet: 'ending:end_npc_vet', // 동물병원 앞 — 수의사 곁의 조수
  friend: 'album:a_wall_dambeolrak', // 길냥이 친구 — 담벼락 위 길냥이
  clean92: 'ending:end_happy_blanket', // 반짝이는 털 — 따뜻한 아지트
  decor_box: 'album:album_first_meet_box', // 상자 집 — 첫 만남 상자
  decor_bed: 'album:a_calm_pyeonan_jam', // 방석 — 편안한 잠
  decor_tower: 'album:a_contest_pyeonggajeon', // 원목 2단 전망대 — 높이 오른 평가전 무대
  bond_fish: 'ending:end_npc_fish', // 생선가게의 식구
  bond_conv: 'ending:end_npc_conv', // 자판기 앞 단골
  bond_lot: 'ending:end_boss', // 공터의 새 대장
  bond_roof: 'album:album_roof_stars', // 지붕의 후계자 — 높은 지붕의 별
  bond_vet: 'ending:end_npc_vet', // 하얀 가운의 친구
  dad_clue1: 'ending:end_dad_secret', // 금빛 방울의 흔적 — 아빠냥이의 비밀
  dad_clue2: 'album:a_wall_dambeolrak', // 담장 위의 낯선 성묘 — 담벼락 위
  umbrella_reunion: 'special:sp_rain_eaves', // 기적의 재회 — 여름 장마 처마 밑
};

/** 앨범 카드 그림 — 품종별 그림이 있으면 그것을, 고유 스토리 컷(album_u)은 내 품종 변형이 있으면 그것을,
 *  없으면 단일 그림을 돌려준다. 엔딩 카드는 엔딩컷. 없으면 null(UI가 수채화 폴백 카드를 그린다). */
export function albumArt(albumId, artSuffix) {
  if (ALBUM_ART[albumId]) return artPath(ALBUM_ART[albumId], artSuffix, 'album');
  if (ALBUM_U_SET.has(albumId)) return variantUrl('album_u', albumId, artSuffix, ALBUM_U_VARIANTS, ALBUM_U_SINGLES);
  if (ENDING_ART[albumId]) return artPath(ENDING_ART[albumId], artSuffix, 'ending');
  return null;
}

/** 이 앨범 카드 그림이 '내 품종'으로 그려진 그림인지 — album/ending/special(7품종) · album_u 품종 변형이면 true.
 *  단일 고유 컷(다른 품종 고양이가 그려진 그림)은 false → UI 가 '내 고양이' 스프라이트 배지를 함께 보여 준다. */
export function albumArtOwnBreed(albumId, artSuffix) {
  if (ALBUM_ART[albumId]) return !!artPath(ALBUM_ART[albumId], artSuffix, 'album');
  if (ENDING_ART[albumId]) return !!artPath(ENDING_ART[albumId], artSuffix, 'ending');
  if (ALBUM_U_SET.has(albumId)) {
    const list = ALBUM_U_VARIANTS[albumId];
    return !!(list && artSuffix && list.includes(artSuffix));
  }
  return false;
}

/* ------------------------------------------------ 고유 스토리 앨범 22장 (album_u · 품종별 변형 + 단일 컷) */
const ALBUM_U_SET = new Set(ALBUM_U_FILES);
const ALBUM_U_SINGLES = new Set(ALBUM_U_SINGLE_FILES);

/** 이 앨범 카드가 품종별 컷인지 단일 고유 컷인지 */
export function albumArtKind(albumId) {
  if (ALBUM_ART[albumId]) return 'breed';
  if (ALBUM_U_SET.has(albumId)) return 'unique';
  return null;
}

/* ---------------------------------------------------------------- 엔딩 */

/** 판정된 엔딩 id(core/endings_rule) → 앨범 카드 id 규칙 */
export const ENDING_ALBUM_KEY = {
  happy: 'ending_happy',
  normal: 'ending_normal',
  hidden_dad: 'ending_hidden_dad',
  wild: 'ending_wild',
  bad_hunger: 'ending_hunger',
  bad_sick: 'ending_sick',
  bad_cold: 'ending_cold',
  hidden: 'ending_hidden',
  npc_fish: 'ending_npc_fish',
  npc_conv: 'ending_npc_conv',
  npc_vet: 'ending_npc_vet',
  boss_street: 'ending_boss_street',
  // v4.2 — 살림 위기 엔딩(다른 동네로 떠난 길냥이): 떠난 발자국 그림 재사용
  moved_away: 'ending_moved_away',
  // v4.3.1 — 신규 엔딩 12종 (전용 수채화 assets/art/endings/end_{id}.webp)
  title_charm_star: 'ending_title_charm_star',
  title_martial_champ: 'ending_title_martial_champ',
  title_grandslam: 'ending_title_grandslam',
  legend_hunter: 'ending_legend_hunter',
  alley_detective: 'ending_alley_detective',
  sleep_monarch: 'ending_sleep_monarch',
  rich_azit_butler: 'ending_rich_azit_butler',
  allround_balance: 'ending_allround_balance',
  free_wanderer: 'ending_free_wanderer',
  happy_chubby: 'ending_happy_chubby',
  miser_safe_cat: 'ending_miser_safe_cat',
  cafe_mascot: 'ending_cafe_mascot',
};

/** 엔딩 앨범 카드 id → 원본 그림 base (기본 ending/) */
export const ENDING_ART = {
  ending_happy: 'end_happy_blanket', // 따뜻한 아지트
  ending_normal: 'end_normal_local', // 동네 명물
  ending_hidden_dad: 'end_dad_secret', // 아빠냥이의 비밀
  ending_wild: 'end_legend', // 골목의 왕 ← 길 위의 전설
  ending_hunger: 'end_depart', // 떠난 발자국 (굶주림)
  ending_hidden: 'end_star', // 추억 수집가 ← 별빛 산책자
  ending_npc_fish: 'end_npc_fish', // 생선가게 마스코트
  ending_npc_conv: 'end_npc_conv', // 편의점 단골 스타
  ending_npc_vet: 'end_npc_vet', // 수의사 곁의 조수
  ending_boss_street: 'end_boss', // 최강 길대장 ← 골목의 대장
  ending_sick: 'end_bad_sick', // 차가운 밤 (8차 배치에서 7품종 완성)
  ending_cold: 'end_bad_cold', // 한파의 밤 (8차 배치에서 7품종 완성)
  ending_moved_away: 'end_depart', // 다른 동네로 떠난 길냥이 (v4.2 — 떠난 발자국 일러스트 재사용)
};

/** v4.3.1 — 신규 엔딩 12종 전용 수채화의 치즈태비 원본(루트 경로 · v4.4.2 품종별 로드 실패 시 폴백) */
export const ENDING_SINGLE_ART = Object.freeze({
  ending_title_charm_star: 'assets/art/endings/end_title_charm_star.webp',
  ending_title_martial_champ: 'assets/art/endings/end_title_martial_champ.webp',
  ending_title_grandslam: 'assets/art/endings/end_title_grandslam.webp',
  ending_legend_hunter: 'assets/art/endings/end_legend_hunter.webp',
  ending_alley_detective: 'assets/art/endings/end_alley_detective.webp',
  ending_sleep_monarch: 'assets/art/endings/end_sleep_monarch.webp',
  ending_rich_azit_butler: 'assets/art/endings/end_rich_azit_butler.webp',
  ending_allround_balance: 'assets/art/endings/end_allround_balance.webp',
  ending_free_wanderer: 'assets/art/endings/end_free_wanderer.webp',
  ending_happy_chubby: 'assets/art/endings/end_happy_chubby.webp',
  ending_miser_safe_cat: 'assets/art/endings/end_miser_safe_cat.webp',
  ending_cafe_mascot: 'assets/art/endings/end_cafe_mascot.webp',
});

/** v4.4.2 — 신규 12종 품종별 수채화 폴더(7품종). artSuffix(고등어태비='mackerel') → 폴더명('tabby') 별칭 */
export const ENDING_BREED_FOLDERS = Object.freeze(['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown']);
const ENDING_BREED_FOLDER_ALIAS = Object.freeze({
  cheese: 'cheese', cheese_tabby: 'cheese',
  mackerel: 'tabby', tabby: 'tabby', mackerel_tabby: 'tabby',
  calico: 'calico', tuxedo: 'tuxedo',
  brown: 'brown', brown_tabby: 'brown',
  black: 'black', white: 'white',
});
/** 품종 id 또는 artSuffix → 엔딩 수채화 폴더명 (알 수 없으면 치즈태비 폴백) */
export function endingBreedFolder(breed) {
  const k = String(breed || '').toLowerCase();
  return ENDING_BREED_FOLDER_ALIAS[k] || 'cheese';
}
const ENDING_SINGLE_STEM = Object.freeze(
  Object.fromEntries(Object.entries(ENDING_SINGLE_ART).map(([key, path]) => [key, path.split('/').pop()]))
);
/** v4.4.2 — 품종별 신규 엔딩 수채화: assets/art/endings/{folder}/end_{id}.webp (없는 엔딩이면 null) */
export function endingSingleBreedArt(albumKey, artSuffix) {
  const stem = ENDING_SINGLE_STEM[albumKey];
  if (!stem) return null;
  return `assets/art/endings/${endingBreedFolder(artSuffix)}/${stem}`;
}
/** v4.4.2 — 엔딩 그림 로드 실패(onerror) 시 1차 폴백: 신규 12종은 루트 치즈태비 원본, 기존 엔딩은 치즈태비 컷 */
export function endingArtFallback(albumKey, artSuffix) {
  if (ENDING_SINGLE_ART[albumKey]) return ENDING_SINGLE_ART[albumKey];
  return endingArt(albumKey, 'cheese');
}

/** v4.3.1 → v4.4.2 — 모든 엔딩 id 의 커버 그림 (신규 12종 품종별 수채화 → 기존 품종별 엔딩 컷 → 치즈태비 폴백) */
export function endingCoverArt(endingId, artSuffix) {
  const key = ENDING_ALBUM_KEY[endingId] || '';
  if (ENDING_SINGLE_ART[key]) return endingSingleBreedArt(key, artSuffix);
  return endingArt(key, artSuffix) || endingArt(key, 'cheese') || null;
}

/** v4.2.1 — 품종 변형이 없거나 접미사가 어긋나도 빈 칸 대신 대표 수채화 1장을 돌려준다 */
function endingFallbackArt(base) {
  const list = (ART_DIRS.ending || {})[base];
  if (!list || !list.length) return null;
  const rep = list.includes('cheese') ? 'cheese' : list[0];
  return `assets/art/ending/${base}__${rep}.webp`;
}

/** 엔딩 그림 — 없으면 null (v4.2.1: 품종 변형 누락 시 대표 변형으로 대체 → 빈 칸 0 · v4.3.1: 신규 12종 전용 수채화 우선 · v4.4.2: 신규 12종은 품종별 폴더) */
export function endingArt(endingAlbumKey, artSuffix) {
  if (ENDING_SINGLE_ART[endingAlbumKey]) return endingSingleBreedArt(endingAlbumKey, artSuffix);
  return artPath(ENDING_ART[endingAlbumKey], artSuffix, 'ending') || endingFallbackArt(ENDING_ART[endingAlbumKey]);
}

/** 엔딩 id 를 바로 넘겨도 되게 하는 편의 함수 */
export function endingArtById(endingId, artSuffix) {
  return endingArt(ENDING_ALBUM_KEY[endingId] || '', artSuffix);
}

/** v2.3 — '따뜻한 이불' 엔딩 전용 컷신 삽화 (골목 → 집 안 → 이불 위, 7품종 전부) */
export const WARM_BLANKET_ART = 'end_warm_blanket';
export function warmBlanketArt(artSuffix) {
  return artPath(WARM_BLANKET_ART, artSuffix, 'ending') || endingFallbackArt(WARM_BLANKET_ART);
}

/** 전용 컷이 없는 엔딩 (파스텔 폴백으로 그려지는 것들) */
export function endingsWithoutArt(artSuffix) {
  return Object.keys(ENDING_ALBUM_KEY).filter((id) => !endingArtById(id, artSuffix));
}

/* ---------------------------------------------------------------- 특별 장면 */

/**
 * 특별/평가전 8종 — 앨범의 '특별 장면' 띠와 사건·컷신 배경에 쓴다.
 * `when(state)` 는 해금 조건(주차·계절·인연), `event` 는 이 장면을 배경으로 쓰는 돌발 사건 id 목록.
 */
export const SPECIAL_ART = {
  contest1_baby: {
    base: 'sp_contest1_baby',
    title: '1차 아기 평가전',
    kind: '성장',
    hint: '4주를 채우면',
    when: (s) => (s.week || 1) >= 4,
  },
  contest2_boy: {
    base: 'sp_contest2_boy',
    title: '2차 소년 평가전',
    kind: '성장',
    hint: '16주를 채우면',
    when: (s) => (s.week || 1) >= 16,
  },
  contest3_youth: {
    base: 'sp_contest3_youth',
    title: '3차 청년 평가전',
    kind: '성장',
    hint: '34주를 채우면',
    when: (s) => (s.week || 1) >= 34,
  },
  contest4_final: {
    base: 'sp_contest4_final',
    title: '4차 최종 평가전',
    kind: '성장',
    hint: '52주를 채우면',
    when: (s) => (s.week || 1) >= 52,
  },
  cherry_walk: {
    base: 'sp_cherry_walk',
    title: '벚꽃길 산책',
    kind: '계절',
    hint: '봄(13주)을 지나면',
    when: (s) => (s.week || 1) >= 13,
    season: 'spring',
    event: ['r_cherry_night', 's_spring_petal', 's_spring_dandelion'],
  },
  rain_eaves: {
    base: 'sp_rain_eaves',
    title: '여름 장마, 처마 밑',
    kind: '계절',
    hint: '여름(26주)을 지나면',
    when: (s) => (s.week || 1) >= 26,
    season: 'summer',
    event: ['r_umbrella', 'r2_conv_umbrella', 'r_typhoon', 's_summer_shower'],
  },
  first_snow: {
    base: 'sp_first_snow',
    title: '겨울 첫눈',
    kind: '계절',
    hint: '겨울(40주)이 오면',
    when: (s) => (s.week || 1) >= 40,
    season: 'winter',
    event: ['r_snow_play', 'r2_first_snow_window', 'r_reunion', 's_winter_snowman', 's_winter_lights'],
  },
  grandma_reunion: {
    base: 'sp_grandma_reunion',
    title: '할머니와의 재회',
    kind: '인연',
    hint: '생선가게 할머니 인연 6 이상',
    when: (s) => (s.npcBond?.fish || 0) >= 6,
    event: ['r_old_lady', 'r2_grandma_soup'],
  },
};

/** 특별 장면 그림 — 해당 품종 그림이 없으면 null */
export function specialArt(key, artSuffix) {
  return artPath(SPECIAL_ART[key]?.base, artSuffix, 'special');
}

/** 이 품종으로 볼 수 있는 특별 장면 목록(해금 여부 포함) */
export function specialScenes(state, artSuffix) {
  return Object.entries(SPECIAL_ART).map(([key, meta]) => ({
    key,
    title: meta.title,
    kind: meta.kind,
    hint: meta.hint,
    art: specialArt(key, artSuffix),
    unlocked: !!(meta.when && meta.when(state || {})),
  }));
}

/** 돌발 사건 id → 특별 장면 그림 (그 품종 그림이 있을 때만). 없으면 null → 기존 배경 사용 */
const SPECIAL_BY_EVENT = Object.entries(SPECIAL_ART).reduce((acc, [key, meta]) => {
  for (const id of meta.event || []) acc[id] = key;
  return acc;
}, {});

/** v2.2 — 계절 특별 장면은 그 계절에만 쓴다 (여름에 벚꽃길·겨울집 그림이 뜨지 않게) */
export function eventSpecialArt(eventId, artSuffix, season = null) {
  const key = SPECIAL_BY_EVENT[eventId];
  if (!key) return null;
  const meta = SPECIAL_ART[key];
  if (season && meta.season && meta.season !== season) return null;
  return specialArt(key, artSuffix);
}

/* ---------------------------------------------------------------- 배경·사건 */

/** 컷신 bg 키 → assets/art/bg 파일 키 */
export const CUTSCENE_BG = {
  alley_rain_dusk: 'ev_rain_umbrella',
  alley_box_closeup: 'onb_box_empty',
  alley_hand_reach: 'ev_friend_meet',
  alley_warm_sunrise: 'bg_alley_spring',
  hideout_evening_lamp: 'bg_alley_night',
  hideout_blanket_closeup: 'bg_alley_autumn',
  stormy_alley_night: 'ev_typhoon',
  stormy_rooftop_shelter: 'bg_rooftop_night',
  dawn_puddle_rainbow: 'bg_rain',
  sunset_rooftop_wide: 'bg_rooftop_night',
  sunset_rooftop_closeup: 'bg_rooftop_night',
  hillside_golden_hour: 'bg_alley_autumn',
  hillside_father_silhouette: 'ev_ending_family',
  hillside_sunset_alone: 'bg_alley_autumn',
  winter_starry_town: 'bg_alley_winter',
  winter_memory_montage: 'ev_first_snow',
  winter_starry_closeup: 'bg_alley_winter',
  // 8차 — 컷신 CS_01~CS_06 3컷씩 전용 삽화 18장 (bg_cs01_cut1 ~ bg_cs06_cut3)
  cs01_cut1: 'bg_cs01_cut1',
  cs01_cut2: 'bg_cs01_cut2',
  cs01_cut3: 'bg_cs01_cut3',
  cs02_cut1: 'bg_cs02_cut1',
  cs02_cut2: 'bg_cs02_cut2',
  cs02_cut3: 'bg_cs02_cut3',
  cs03_cut1: 'bg_cs03_cut1',
  cs03_cut2: 'bg_cs03_cut2',
  cs03_cut3: 'bg_cs03_cut3',
  cs04_cut1: 'bg_cs04_cut1',
  cs04_cut2: 'bg_cs04_cut2',
  cs04_cut3: 'bg_cs04_cut3',
  cs05_cut1: 'bg_cs05_cut1',
  cs05_cut2: 'bg_cs05_cut2',
  cs05_cut3: 'bg_cs05_cut3',
  cs06_cut1: 'bg_cs06_cut1',
  cs06_cut2: 'bg_cs06_cut2',
  cs06_cut3: 'bg_cs06_cut3',
  // 6차 배치 추가 컷신 4종(CS_07~CS_10) 의미 키 — v2.3: 다른 품종 고양이가 크게 그려진 소프트 블러 대신
  // 고양이 없는 중립 배경 + 내 품종 스프라이트로 재생한다 (거대한 다른 고양이 겹침 제거)
  teahouse_rain_eaves: 'bg_alley_rainy',
  teahouse_maru_warm: 'bg_alley_rainy',
  teahouse_eaves_dusk: 'bg_alley_rainy',
  seaside_sunset_walk: 'bg_alley_afternoon',
  seaside_lighthouse: 'bg_alley_afternoon',
  seaside_sunset_wide: 'bg_alley_afternoon',
  spring_night_blossom: 'bg_cherry_night',
  spring_night_path: 'bg_cherry_night',
  hideout_old_box: 'bg_alley_night',
  hideout_old_letter: 'bg_alley_night',
};

/** 9차 — 추가 컷신 4종(CS_07~CS_10) 전용 배경 4장 키 (bg_cs07_towel · bg_cs08_wind · bg_cs09_petal · bg_cs10_locket) */
export const CUTSCENE_EXTRA_KEYS = ['bg_cs07_towel', 'bg_cs08_wind', 'bg_cs09_petal', 'bg_cs10_locket'];

/** 컷신 CS_01~CS_06 전용 3컷 삽화 18장 키 순서 */
export const CUTSCENE_CUT_KEYS = [
  'cs01_cut1', 'cs01_cut2', 'cs01_cut3',
  'cs02_cut1', 'cs02_cut2', 'cs02_cut3',
  'cs03_cut1', 'cs03_cut2', 'cs03_cut3',
  'cs04_cut1', 'cs04_cut2', 'cs04_cut3',
  'cs05_cut1', 'cs05_cut2', 'cs05_cut3',
  'cs06_cut1', 'cs06_cut2', 'cs06_cut3',
];

/** 돌발 사건 bg 키 → assets/art/bg 파일 키 (계절은 아래 SEASON_BG 로 대체) */
const EVENT_BG = {
  alley: 'ev_rain_umbrella',
  street: 'bg_lot_hunt',
  conv: 'ev_night_food',
  lot: 'bg_lot_hunt',
  roof: 'bg_rooftop_night',
  vet: 'bg_vet_room',
  room: 'bg_alley_morning',
  fish: 'ev_fish_market',
  winter: 'bg_alley_winter',
  spring: 'bg_alley_spring',
  summer: 'bg_alley_summer',
  autumn: 'bg_alley_autumn',
};

const SEASON_BG = {
  spring: 'bg_alley_spring',
  summer: 'bg_alley_summer',
  autumn: 'bg_alley_autumn',
  winter: 'bg_alley_winter',
};

const bgSet = new Set(BG_FILES);

/* ------------------------------------------------ 고양이가 그림 안에 이미 그려진 배경 목록 */
/**
 * 이 배경 이미지 자체에 고양이가 그려져 있는지 — true 면 그 위에 내 고양이 스프라이트를 덮지 않는다(이중 겹침 방지).
 *  · 추가 컷신 CS_07~10 전용 삽화 4장 (처마 밑 수건의 턱시도 · 해변의 고등어 · 봄밤의 까망 · 낡은 상자의 하양)
 *  · 한옥 찻집·바닷가 방파제 전용 동네 배경 8장 (지역 삽화에 고양이가 함께 그려져 있다)
 *  · 돌발 사건 전용 그림 ev_* 중 고양이가 등장하는 장면
 * 나머지 배경(골목·편의점·공터·기와지붕·뒷산·컷신 CS_01~06·아지트 등)은 배경만 있어 내 고양이 스프라이트를 함께 보여 준다.
 */
export const BG_WITH_CAT = new Set([
  'bg_cs07_towel',
  'bg_cs08_wind',
  'bg_cs09_petal',
  'bg_cs10_locket',
  'bg_teahouse_morning',
  'bg_teahouse_afternoon',
  'bg_teahouse_night',
  'bg_teahouse_rainy',
  'bg_seaside_morning',
  'bg_seaside_afternoon',
  'bg_seaside_night',
  'bg_seaside_rainy',
  'ev_ending_family',
  'ev_ending_runaway',
  'ev_ending_wild',
  'ev_first_snow',
  'ev_friend_meet',
  'ev_grandma_snack',
  'ev_night_food',
  'ev_rain_umbrella',
  'ev_typhoon',
  'ev_vet_carrier',
]);

/** `assets/art/bg/bg_alley_rainy.webp` · `bg_alley_rainy` · `cs07_towel` 같은 키를 파일 키로 정규화 */
export function bgKeyOf(pathOrKey = '') {
  let k = String(pathOrKey || '');
  const cut = k.lastIndexOf('/');
  if (cut >= 0) k = k.slice(cut + 1);
  k = k.replace(/\.(webp|png|jpg|jpeg)$/i, '');
  if (CUTSCENE_BG[k]) {
    // 컷신 의미 키(예: teahouse_rain_eaves) → 실제 bg 파일 키
    k = CUTSCENE_BG[k];
  }
  return k;
}

/** 접미사(__suffix)를 떼어 낸 배경 파일 키 (예: bg_teahouse_rainy__soft → bg_teahouse_rainy) */
export function bgBaseKey(pathOrKey = '') {
  let k = bgKeyOf(pathOrKey);
  const i = k.indexOf('__');
  if (i >= 0) k = k.slice(0, i);
  return k;
}

/** `bg_teahouse_rainy__cheese` 같은 변형 파일 키 → 접미사. 없으면 null */
export function bgSuffixOf(pathOrKey = '') {
  let k = String(pathOrKey || '');
  const cut = k.lastIndexOf('/');
  if (cut >= 0) k = k.slice(cut + 1);
  k = k.replace(/\.(webp|png|jpg|jpeg)$/i, '');
  const i = k.indexOf('__');
  return i >= 0 ? k.slice(i + 2) : null;
}

/** 배경 파일 키·경로가 '고양이 이미 그려진 그림'인지 (품종 변형·소프트 변형은 고양이 없음으로 본다) */
export function bgHasCat(pathOrKey) {
  const k = bgKeyOf(pathOrKey);
  const i = k.indexOf('__');
  if (i >= 0) return false; // 변형(__cheese · __soft)은 그림 속 고양이를 내 품종으로 바꾸거나 지운 판
  return BG_WITH_CAT.has(k);
}

/** 고양이가 그려진 배경의 '블러 수채화(소프트)' 판 — 있으면 경로, 없으면 null (v2.2) */
export function bgSoftUrl(pathOrKey) {
  const key = bgKeyOf(pathOrKey);
  const base = bgBaseKey(key);
  const list = BG_VARIANTS[base];
  if (list && list.includes('soft')) return `assets/art/bg/${base}__soft.webp`;
  return null;
}

/* ------------------------------------------------ 동네 배경 28종 (7지역 × 아침/낮/밤/비) */

/** 동네 지역 7곳 → 배경 28종의 7개 지역 키 (9차 배치에서 찻집·바닷가도 전용 배경을 받았다) */
export const TOWN_BG_AREA = {
  alley: 'alley',
  convenience: 'conv',
  vacant_lot: 'lot',
  tiled_roof: 'roof',
  mountain_pavilion: 'mtn',
  teahouse: 'teahouse',
  seaside: 'seaside',
};

export const TOWN_BG_AREAS = ['alley', 'conv', 'lot', 'roof', 'mtn', 'teahouse', 'seaside'];
export const TOWN_BG_MOODS = ['morning', 'afternoon', 'night', 'rainy'];

/** 지금 시간대/날씨에 맞는 분위기 키 — 비 오면 rainy, 아니면 아침/낮/밤 */
export function townBgMood(ctx = {}) {
  if (ctx.weather === 'rainy' || ctx.weather === 'rain') return 'rainy';
  if (typeof ctx.phase === 'string' && TOWN_BG_MOODS.includes(ctx.phase)) return ctx.phase;
  const byIndex = ['morning', 'afternoon', 'night'][ctx.phaseIndex ?? 0] || 'morning';
  return byIndex;
}

/** v2.3 — 계절별 골목 대표 배경 (동네 지도·사건 공용) */
export const SEASON_ALLEY_BG = {
  spring: 'bg_alley_spring',
  summer: 'bg_alley_summer',
  autumn: 'bg_alley_autumn',
  winter: 'bg_alley_winter',
};
export function seasonAlleyBg(season) {
  return SEASON_ALLEY_BG[season] || 'bg_alley_morning';
}

/** 지역 + {phase 또는 phaseIndex, weather} → bg_* 파일 키 (v2.3: 골목길은 계절 우선) */
export function townBgKey(nodeId, ctx = {}) {
  const area = TOWN_BG_AREA[nodeId] || 'alley';
  // v2.3 — 골목 지도 배경이 겨울에도 봄 골목으로 고정되지 않도록 계절 배경을 우선한다 (단 비 오면 비 골목)
  if (area === 'alley' && ctx.season && ctx.weather !== 'rainy' && ctx.weather !== 'rain') {
    const sk = seasonAlleyBg(ctx.season);
    if (bgSet.has(sk)) return sk;
  }
  const key = `bg_${area}_${townBgMood(ctx)}`;
  if (bgSet.has(key)) return key;
  // 혹시 모를 누락 분위기는 같은 지역의 다른 분위기 → 골목길 순으로 안전하게 떨어진다
  const same = TOWN_BG_MOODS.map((m) => `bg_${area}_${m}`).find((k) => bgSet.has(k));
  return same || 'bg_alley_morning';
}

/**
 * 동네 배경 URL — v2.2: 고양이가 그려진 지역 배경(찻집·바닷가)은
 *  ① 내 품종 변형(__{artSuffix}) → ② 블러 수채화 소프트 판(__soft) → ③ 원본 순으로 고른다.
 *  반환값: { url, cat: 'breed' | 'soft' | 'none' } — cat !== 'none' 이면 그 위에 내 고양이 스프라이트를 얹지 않는다.
 */
export function townBgFit(nodeId, ctx = {}, artSuffix = null) {
  const key = townBgKey(nodeId, ctx);
  if (!BG_WITH_CAT.has(key)) return { url: `assets/art/bg/${key}.webp`, cat: 'none' };
  const list = BG_VARIANTS[key] || [];
  if (artSuffix && list.includes(artSuffix)) return { url: `assets/art/bg/${key}__${artSuffix}.webp`, cat: 'breed' };
  if (list.includes('soft')) return { url: `assets/art/bg/${key}__soft.webp`, cat: 'soft' };
  return { url: `assets/art/bg/${key}.webp`, cat: 'drawn' };
}

export function townBgUrl(nodeId, ctx = {}, artSuffix = null) {
  return townBgFit(nodeId, ctx, artSuffix).url;
}

/** 동네 배경 28종 이름 전부 */
export function townBgKeys() {
  const out = [];
  for (const a of TOWN_BG_AREAS) for (const m of TOWN_BG_MOODS) out.push(`bg_${a}_${m}`);
  return out;
}

/* ------------------------------------------------ 꿈 일러스트 12장 (dream_01~dream_12) */

/** 꿈 이벤트 id → 원본 그림 base (9차 배치에서 DREAM_11·12 추가 → 꿈 12종 100% 완성) */
export const DREAM_ART = {
  DREAM_01_FLOATING_ANCHOVY: 'dream_01_silver_anchovy_milkyway',
  DREAM_02_GIANT_BOX: 'dream_02_parcel_box_maze',
  DREAM_03_TALKING_MOON: 'dream_03_full_moon_whisper',
  DREAM_04_WARM_KNEES: 'dream_04_warm_lap_cloud',
  DREAM_05_PAPER_BUTTERFLY: 'dream_05_hanji_butterfly_field',
  DREAM_06_RAIN_CONCERT: 'dream_06_raindrop_ensemble',
  DREAM_07_LIGHTHOUSE_FISH: 'dream_07_fishing_lighthouse_beam',
  DREAM_08_RED_YARN_MAZE: 'dream_08_red_yarn_mountain',
  DREAM_09_SHADOW_DUEL: 'dream_09_shadow_chase',
  DREAM_10_TEAHOUSE_STEAM: 'dream_10_teacup_steam_story',
  DREAM_11_SNOW_PAW_STAMPS: 'dream_11_first_snow_secret_map',
  DREAM_12_TWO_SUNS: 'dream_12_twin_window_sunbeams',
};
const dreamSet = new Set(DREAM_FILES);
const DREAM_SINGLES = new Set(DREAM_SINGLE_FILES);

export function dreamArt(dreamId, artSuffix = null) {
  const base = DREAM_ART[dreamId];
  if (!base || !dreamSet.has(base)) return null;
  return gatedVariantUrl('dream', base, artSuffix, DREAM_VARIANTS);
}
/** 꿈 그림이 내 품종으로 그려진 그림인지 (변형 없으면 false → 내 고양이 배지) */
export function dreamArtOwnBreed(dreamId, artSuffix) {
  const base = DREAM_ART[dreamId];
  const list = base ? DREAM_VARIANTS[base] : null;
  return !!(list && artSuffix && list.includes(artSuffix));
}

/* ------------------------------------------------ 희귀 스냅 12종 (9차 · rare_01~rare_12) */

/** 희귀 스냅 id(RARE_MOMENTS) → 원본 그림 base (1:1 매칭) */
export const RARE_ART = {
  rare_spring_petal_nap: 'rare_02_spring_flower_nap',
  rare_spring_rain_teahouse: 'rare_03_rainy_eave_drops',
  rare_spring_morning_milk: 'rare_11_morning_dew_clover',
  rare_summer_pier_sunset: 'rare_05_summer_straw_hat_shade',
  rare_summer_night_convenience: 'rare_09_fan_breeze_ribbon',
  rare_summer_market_ribbon: 'rare_08_paper_balloon_bounce',
  rare_autumn_maple_alley: 'rare_01_autumn_leaf_walker',
  rare_autumn_teahouse_moon: 'rare_07_citron_tea_mug',
  rare_autumn_rain_clinic: 'rare_06_acorn_pillow_forest',
  rare_winter_snow_lighthouse: 'rare_04_snowflake_nose_tip',
  rare_winter_snow_grandma: 'rare_10_persimmon_basket_peek',
  rare_winter_clear_dawn: 'rare_12_paper_pinwheel_hill',
};
const rareSet = new Set(RARE_FILES);
const RARE_SINGLES = new Set(RARE_SINGLE_FILES);

/** 희귀 스냅 폴라로이드 그림 — 없으면 null(UI 가 기존 그라데이션 자리표시) */
export function rareArt(momentId, artSuffix = null) {
  const base = RARE_ART[momentId];
  if (!base || !rareSet.has(base)) return null;
  return gatedVariantUrl('rare', base, artSuffix, RARE_VARIANTS);
}
export function rareArtOwnBreed(momentId, artSuffix) {
  const base = RARE_ART[momentId];
  const list = base ? RARE_VARIANTS[base] : null;
  return !!(list && artSuffix && list.includes(artSuffix));
}

/** 희귀 스냅 id → 파일 키(폴더 포함 · 감사용) */
export function rareArtKey(momentId) {
  const base = RARE_ART[momentId];
  return base ? `rare/${base}` : null;
}

/* ------------------------------------------------ 전설 조우 2종 (9차 · legendary_*) */

/** 전설 고양이 id → 원본 그림 base */
export const LEGENDARY_ART = {
  silver_mane: 'legendary_silver_mane',
  bella: 'legendary_bella',
};
const legendarySet = new Set(LEGENDARY_FILES);

/** 전설 고양이 조우 모달 상단 그림 — 없으면 null */
export function legendaryArt(encounterId) {
  const base = LEGENDARY_ART[encounterId];
  if (!base || !legendarySet.has(base)) return null;
  return `assets/art/legendary/${base}.webp`;
}

/* ------------------------------------------------ 4계절 축제 6종 (9차 · festival/fest_*) */

/** 축제 id → 단계별(1·2·3) 축제 일러스트 base. 6장을 4계절 11단계에 나눠 1:1로 잇는다 */
export const FESTIVAL_ART = {
  fest_spring_cherry_market: {
    1: 'fest_spring_cherry',
    2: 'fest_spring_picnic',
    3: 'fest_spring_cherry',
  },
  fest_summer_beach_fireworks: {
    1: 'fest_summer_lantern',
    2: 'fest_summer_lantern',
    3: 'fest_summer_lantern',
  },
  fest_autumn_hanok_moon: {
    1: 'fest_autumn_maple',
    2: 'fest_autumn_harvest',
  },
  fest_winter_snow_bungeoppang: {
    1: 'fest_winter_snowman',
    2: 'fest_winter_snowman',
    3: 'fest_winter_snowman',
  },
};
const festivalSet = new Set(FESTIVAL_FILES);
const FESTIVAL_SINGLES = new Set(FESTIVAL_SINGLE_FILES);

/** 축제 id + 단계 → 축제 일러스트 경로. 없으면 null(기존 계절 배경 유지) */
export function festivalArt(festivalId, stage = 1, artSuffix = null) {
  const base = FESTIVAL_ART[festivalId]?.[stage];
  if (!base || !festivalSet.has(base)) return null;
  return gatedVariantUrl('festival', base, artSuffix, FESTIVAL_VARIANTS);
}

/* ------------------------------------------------ 아지트 소품 도감 10종 (9차 · props/prop_*) */

/** 소품 키 → 원본 그림 base (shop·decor 반응·소품 도감이 함께 본다) */
export const PROP_ART = {
  mood_lamp: 'prop_hanji_moon_lamp',
  cat_grass: 'prop_catgrass_pot',
  cat_tower_2tier: 'prop_wood_cattower',
  check_cushion: 'prop_knit_cushion',
  water_fountain: 'prop_ceramic_fountain',
  catnip_pillow: 'prop_matatabi_pillow',
  box_house: 'prop_box_fortress',
  name_tag: 'prop_embroidered_tag',
  feather_wand: 'prop_bamboo_wand',
  window_hammock: 'prop_window_hammock',
};
const propSet = new Set(PROP_FILES);

/** 소품 키 → 일러스트 경로. 없으면 null */
export function propArt(key) {
  const base = PROP_ART[key];
  if (!base || !propSet.has(base)) return null;
  return `assets/art/props/${base}.webp`;
}

/** 소품 도감 10종 메타(제목·설명 순서) */
export const PROP_DEX = [
  { key: 'mood_lamp', title: '한지 달빛 무드등', desc: '은은한 노란빛이 아지트 밤을 포근하게 밝혀 주는 작은 한지 등.' },
  { key: 'cat_grass', title: '싱싱한 캣그라스 화분', desc: '처마 아래 양지의 초록 새싹을 아삭아삭, 기분 전환과 소화에 좋은 화분.' },
  { key: 'cat_tower_2tier', title: '원목 2단 나무 전망대', desc: '처마보다 한 뼘 높이에서 골목을 내려다보기 좋은 튼튼한 편백나무 전망대.' },
  { key: 'check_cushion', title: '손뜨개 체크 방석', desc: '골목 할머니 스타일의 포근한 털실 방석. 낮잠 효율이 올라간다.' },
  { key: 'water_fountain', title: '도자기 물레 급수기', desc: '맑은 물이 졸졸 흘러 호기심과 수분 섭취를 함께 채워 주는 그릇.' },
  { key: 'catnip_pillow', title: '마따따비 인형 쿠션', desc: '개박하 향이 솔솔, 두 앞발로 끌어안고 뒹굴기 좋은 어항 모양 인형.' },
  { key: 'box_house', title: '종이박스 비밀기지', desc: '담요와 꼬마 전등을 넣어 만든 아지트 속 아지트.' },
  { key: 'name_tag', title: '자수 이름표 목걸이', desc: '작은 놋쇠 방울과 꽃 자수가 달린 포근한 천 목걸이.' },
  { key: 'feather_wand', title: '대나무 깃털 낚싯대', desc: '꿩 깃털이 깃털처럼 팔랑이는 대나무 장난감 낚싯대.' },
  { key: 'window_hammock', title: '처마 해먹', desc: '노을 구름과 동네 지붕을 내려다보며 늘어지는 처마 끝 해먹.' },
];

/* ------------------------------------------------ 꾹꾹이 · 눈키스 일러스트 2장 (album_u) */

export const KNEADING_ART = {
  event_first_kneading: 'album_kneading',
  event_healing_kneading: 'album_kneading',
  event_slow_blink_kiss: 'album_slow_blink',
};

export function kneadingArt(eventId, artSuffix = null) {
  const base = KNEADING_ART[eventId];
  if (!base || !ALBUM_U_SET.has(base)) return null;
  return variantUrl('album_u', base, artSuffix, ALBUM_U_VARIANTS, ALBUM_U_SINGLES);
}

export function artUrl(relPath) {
  return new URL(`../../assets/art/${relPath}`, import.meta.url).href;
}

export function bgUrl(key, suffix = null) {
  let file = bgSet.has(key) ? key : 'bg_alley_morning';
  if (suffix) {
    const list = BG_VARIANTS[file];
    if (list && list.includes(suffix)) return `assets/art/bg/${file}__${suffix}.webp`;
  }
  return `assets/art/bg/${file}.webp`;
}

/** 컷신·사건 배경 — 어떤 키가 와도 배경 한 장은 나오게 한다. (고양이가 그려진 그림이면 소프트 판으로 → 내 고양이 스프라이트와 함께) */
export function sceneBgFit(key, season = 'spring') {
  const fallback = SEASON_BG[season] || 'bg_alley_morning';
  if (!key) return { url: bgUrl(fallback), cat: 'none', key: fallback };
  const mapped = CUTSCENE_BG[key] || EVENT_BG[key] || key;
  if (!bgSet.has(mapped)) return { url: bgUrl(fallback), cat: 'none', key: fallback };
  if (BG_WITH_CAT.has(mapped)) {
    const list = BG_VARIANTS[mapped] || [];
    if (list.includes('soft')) return { url: `assets/art/bg/${mapped}__soft.webp`, cat: 'soft', key: mapped };
    return { url: bgUrl(mapped), cat: 'drawn', key: mapped };
  }
  return { url: bgUrl(mapped), cat: 'none', key: mapped };
}

export function sceneBg(key, season = 'spring', suffix = null) {
  const fit = sceneBgFit(key, season);
  if (suffix && fit.cat === 'none') {
    const list = BG_VARIANTS[fit.key];
    if (list && list.includes(suffix)) return `assets/art/bg/${fit.key}__${suffix}.webp`;
  }
  return fit.url;
}

/**
 * v2.3 — 돌발 사건 배경 메타데이터 게이트.
 *  사건 데이터의 bg 키를 장소·계절·날씨·시간대 메타데이터에 맞춰 검증하고,
 *  지금 상태와 맞는 그림이 없으면 다른 계절·품종 이미지 대신 '중립 배경(현재 계절 골목) + 내 품종 스프라이트'로 대체한다.
 *  · 반환값 cat: 'none' → 내 고양이 스프라이트를 배경 위에 얹는다 / 'breed' → 내 품종이 그려진 전용 그림
 */
export function eventBgFit(event = {}, ctx = {}, artSuffix = null) {
  const season = ctx.season || 'spring';
  const phase = ctx.phase || 'morning';
  const weather = ctx.weather || 'sunny';
  const fallbackKey = seasonAlleyBg(season);
  const fallback = { url: `assets/art/bg/${fallbackKey}.webp`, cat: 'none', key: fallbackKey, gated: false };
  if (!event) return fallback;
  // ① 계절 특별 장면 — 그 계절·내 품종 그림이 있을 때만
  const special = eventSpecialArt(event.id, artSuffix, season);
  if (special) return { url: special, cat: 'breed', key: special, gated: true, special: true };

  // ② 지역 탐험 사건 — 지역·시간대·날씨 배경(pin)·계절 반영
  if (event.nodeId) {
    const fit = townBgFit(event.nodeId, { phase, weather, season }, artSuffix);
    // 고양이가 그려진 원본(drawn)은 다른 품종이므로 쓰지 않는다
    if (fit.cat === 'drawn') return fallback;
    return { ...fit, gated: true };
  }

  const key = event.bg || null;
  if (!key) return fallback;
  const seasonKeyOf = { spring: 'bg_alley_spring', summer: 'bg_alley_summer', autumn: 'bg_alley_autumn', winter: 'bg_alley_winter' };
  if (Object.prototype.hasOwnProperty.call(seasonKeyOf, key)) {
    if (key !== season) return fallback; // 다른 계절 그림은 절대 보여 주지 않는다
    return { url: `assets/art/bg/${seasonKeyOf[key]}.webp`, cat: 'none', key: seasonKeyOf[key], gated: true };
  }
  if (key === 'cherry_night') {
    if (season !== 'spring' || phase !== 'night') return fallback;
    return { url: 'assets/art/bg/bg_cherry_night.webp', cat: 'none', key: 'bg_cherry_night', gated: true };
  }
  if (key === 'rain') {
    if (weather !== 'rainy') return fallback;
    return { url: 'assets/art/bg/bg_rain.webp', cat: 'none', key: 'bg_rain', gated: true };
  }
  if (key === 'night') {
    if (phase !== 'night') return fallback;
    return { url: 'assets/art/bg/bg_alley_night.webp', cat: 'none', key: 'bg_alley_night', gated: true };
  }
  if (key === 'lot') {
    const f = townBgFit('vacant_lot', { phase, weather, season }, artSuffix);
    return { ...f, gated: true };
  }
  if (key === 'conv') {
    const f = townBgFit('convenience', { phase, weather, season }, artSuffix);
    return { ...f, gated: true };
  }
  if (key === 'roof') {
    const f = townBgFit('tiled_roof', { phase, weather, season }, artSuffix);
    return { ...f, gated: true };
  }
  if (key === 'vet') return { url: 'assets/art/bg/bg_vet_room.webp', cat: 'none', key: 'bg_vet_room', gated: true };
  // alley · street · 그 밖의 키는 현재 계절 골목(중립)으로
  return fallback;
}

/* ------------------------------------------------ v2.6 P1 — 품종 100% 고정: 단일 품종 삽화 합성 대체 */

/**
 * 품종별 변형이 없는 '단일 삽화'에 그려진 고양이의 품종 (접미사 기준).
 *  · 이 삽화를 다른 품종으로 플레이할 때는 그대로 보여 주지 않고 → 블러 소프트 배경 + 내 품종 스프라이트 합성
 */
export const SINGLE_ART_BREED = Object.freeze({
  'album_u/album_kneading': 'cheese',
  'album_u/album_slow_blink': 'mackerel',
  'album_u/album_u12_window_sparrow_chatter': 'black',
  'album_u/album_u13_cherry_blossom_nose': 'white',
  'album_u/album_u14_bell_collar_mirror': 'mackerel',
  'album_u/album_u15_paper_boat_basin': 'cheese',
  'album_u/album_u16_lighthouse_boots': 'mackerel',
  'album_u/album_u17_turntable_lp_spin': 'calico',
  'album_u/album_u18_puddle_sky_step': 'tuxedo',
  'album_u/album_u19_curtain_sunbeam_peek': 'black',
  'album_u/album_u20_telescope_stargazing': 'white',
  'rare/rare_09_fan_breeze_ribbon': 'calico',
  'rare/rare_10_persimmon_basket_peek': 'cheese',
  'rare/rare_11_morning_dew_clover': 'mackerel',
  'rare/rare_12_paper_pinwheel_hill': 'calico',
  'festival/fest_winter_snowman': 'calico',
});

const SPRITE_PREFIX_BY_SUFFIX = { cheese: 'cheese', mackerel: 'tabby', calico: 'calico', tuxedo: 'tuxedo', brown: 'brown', brown_tabby: 'brown', black: 'black', white: 'white' };

/** artSuffix('cheese' · 'mackerel' · 'brown' …) → 내 품종 스프라이트 경로 */
export function ownBreedSprite(suffix, cut = 'happy') {
  const prefix = SPRITE_PREFIX_BY_SUFFIX[String(suffix || '')] || 'cheese';
  return `assets/sprites/${prefix}_${cut}.webp`;
}

/** 앨범 카드 — 내 품종 전용 그림이면 illustration, 단일 삽화(타 품종 그림)면 soft+내 스프라이트 composite */
export function albumArtInfo(albumId, artSuffix) {
  const own = albumArt(albumId, artSuffix);
  const ownBreed = albumArtOwnBreed(albumId, artSuffix);
  if (own && ownBreed) return { kind: 'illustration', src: own, own: true };
  if (own) {
    const base = own.replace(/^assets\/art\//, '').replace(/\.webp$/, '');
    return {
      kind: 'composite',
      src: own,
      softSrc: `assets/art/${base}__soft.webp`,
      spriteSrc: ownBreedSprite(artSuffix),
      singleBreed: SINGLE_ART_BREED[base] || null,
      own: false,
    };
  }
  return { kind: 'none' };
}

/** 희귀 스냅 — 내 품종 변형이 없으면 단일 삽화(타 품종) 대신 soft+내 스프라이트 composite */
export function rareArtInfo(momentId, artSuffix) {
  const own = rareArt(momentId, artSuffix);
  if (own) return { kind: 'illustration', src: own, own: true };
  const base = RARE_ART[momentId];
  if (!base || !rareSet.has(base)) return { kind: 'none' };
  return {
    kind: 'composite',
    src: `assets/art/rare/${base}.webp`,
    softSrc: `assets/art/rare/${base}__soft.webp`,
    spriteSrc: ownBreedSprite(artSuffix),
    singleBreed: SINGLE_ART_BREED[`rare/${base}`] || null,
    own: false,
  };
}

/** 꾹꾹이·눈키스 — 전용 단일 삽화라 항상 soft+내 스프라이트 composite (타 품종 그림 그대로 노출 금지) */
export function kneadingArtInfo(eventId, artSuffix) {
  const base = KNEADING_ART[eventId];
  if (!base || !ALBUM_U_SET.has(base)) return { kind: 'none' };
  const list = ALBUM_U_VARIANTS[base];
  if (list && artSuffix && list.includes(artSuffix)) return { kind: 'illustration', src: `assets/art/album_u/${base}__${artSuffix}.webp`, own: true };
  return {
    kind: 'composite',
    src: `assets/art/album_u/${base}.webp`,
    softSrc: `assets/art/album_u/${base}__soft.webp`,
    spriteSrc: ownBreedSprite(artSuffix),
    singleBreed: SINGLE_ART_BREED[`album_u/${base}`] || null,
    own: false,
  };
}

/** 아지트 소품 도감 — v2.6에서 고양이를 지운 품종 무관 일러스트로 교체 (내 품종 스프라이트 배지를 함께 붙인다) */
export function propArtInfo(key, artSuffix) {
  const art = propArt(key);
  if (!art) return { kind: 'none' };
  return { kind: 'neutral', src: art, spriteSrc: ownBreedSprite(artSuffix), own: false };
}

/** 아직 그림이 없는 앨범/엔딩 (다음 배치 대상 목록) */
export function pendingArt(artSuffix = null) {
  return {
    album: Object.entries(ALBUM_ART)
      .filter(([id]) => !artPath(ALBUM_ART[id], artSuffix || artSuffixesOf(ALBUM_ART[id])[0], 'album'))
      .map(([id]) => id),
    albumBreedsMissing: Object.keys(ALBUM_ART).filter((id) => artSuffixesOf(ALBUM_ART[id]).length < 7),
    ending: Object.keys(ENDING_ALBUM_KEY).filter((id) => !endingArtById(id, artSuffix)),
    special: Object.keys(SPECIAL_ART).filter((k) => !specialArt(k, artSuffix)),
  };
}
