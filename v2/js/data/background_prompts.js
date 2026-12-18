// background_prompts.js — 배경·컷신 전용 한지 수채화 프롬프트 38종 (알밤2호(@albam2ho9)님 비서 모듈 원문, 참고용)
/**
 * 〈길냥이 메이커 2.0〉 배경·컷신 전용 한지 수채화 프롬프트 38종
 * - 공통 규격: 고양이/동물 없음, 한지 질감, wet-on-wet 번짐, 검은 외곽선·글자 없음
 * - 배경 20종(4:3) + 컷신 삽화·소품 클로즈업 18종(4:3)
 */
export const HANJI_STYLE_BASE =
  "traditional Korean hanji paper texture, soft watercolor painting, wet-on-wet watercolor bleeding, gentle organic pigment wash, no black outlines, no ink lines, no text, no letters, no signage text, no cats, no animals, peaceful atmospheric illustration, aspect ratio 4:3";

// ============================================================================
// 1. 동네 지도 배경 20종 (5개 지역 × 4가지 분위기)
// ============================================================================
export const TOWN_BG_PROMPTS = [
  // [1] 골목길 (alley)
  {
    id: "BG_ALLEY_MORNING",
    nodeId: "alley",
    mood: "morning",
    prompt: `Quiet Korean old residential alley at dawn, warm pale apricot sunlight slanting over low brick walls and potted plants, morning mist fading on damp stone pavement, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ALLEY_AFTERNOON",
    nodeId: "alley",
    mood: "afternoon",
    prompt: `Sunlit quiet Korean neighborhood alley in golden afternoon, soft shadows of telephone poles and geranium flowerpots along weathered red brick wall, warm breeze feel, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ALLEY_NIGHT",
    nodeId: "alley",
    mood: "night",
    prompt: `Serene Korean backstreet alley at night, single warm amber streetlamp glowing softly over empty stone steps and wooden gate, deep indigo and lavender night wash, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ALLEY_RAINY",
    nodeId: "alley",
    mood: "rainy",
    prompt: `Rainy Korean neighborhood alley, wet slate tiles reflecting soft sky gray, raindrops dripping from tiled eaves onto small puddle and terracotta pots, cool misty blue-gray palette, ${HANJI_STYLE_BASE}`
  },

  // [2] 편의점 앞 (convenience)
  {
    id: "BG_CONV_MORNING",
    nodeId: "convenience",
    mood: "morning",
    prompt: `Front of a quiet Korean corner convenience store in early morning, empty folded outdoor parasol and clean wooden bench under pale rose morning sky, blank frosted glass window without text, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_CONV_AFTERNOON",
    nodeId: "convenience",
    mood: "afternoon",
    prompt: `Sunny afternoon outside a cozy neighborhood convenience store in Korea, warm cream parasol casting soft shade over plastic table and vending machine silhouette with blank surface, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_CONV_NIGHT",
    nodeId: "convenience",
    mood: "night",
    prompt: `Late night corner convenience store exterior in Korea, warm glowing glass storefront spilling soft golden light onto sidewalk, empty table under night indigo sky, no readable text or logos, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_CONV_RAINY",
    nodeId: "convenience",
    mood: "rainy",
    prompt: `Rainy evening outside a Korean convenience store, warm interior light reflecting on wet asphalt sidewalk, rain streaming down wide striped awning, soft bokeh watercolor wash, ${HANJI_STYLE_BASE}`
  },

  // [3] 공터 (vacant_lot)
  {
    id: "BG_LOT_MORNING",
    nodeId: "vacant_lot",
    mood: "morning",
    prompt: `Empty grassy vacant lot in a Korean neighborhood at sunrise, morning dew glistening on wild clover and old wooden crates, soft pastel peach and mint wash, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_LOT_AFTERNOON",
    nodeId: "vacant_lot",
    mood: "afternoon",
    prompt: `Sun-drenched quiet vacant lot in Korea, tall wildflowers, worn rubber tire and low stone fence bathed in warm afternoon ochre and sage green, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_LOT_NIGHT",
    nodeId: "vacant_lot",
    mood: "night",
    prompt: `Moonlit quiet vacant lot in a Korean town, silvery moonlight over swaying tall grass and distant low rooftops, calm ultramarine and muted violet watercolor, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_LOT_RAINY",
    nodeId: "vacant_lot",
    mood: "rainy",
    prompt: `Rain-soaked neighborhood vacant lot, muddy path with rainwater puddles reflecting overcast sky, drooping green weeds and wet wooden fence, soft slate-green wash, ${HANJI_STYLE_BASE}`
  },

  // [4] 기와지붕 (tiled_roof)
  {
    id: "BG_ROOF_MORNING",
    nodeId: "tiled_roof",
    mood: "morning",
    prompt: `View across traditional Korean giwa tiled rooftops at sunrise, gentle pink and gold dawn light over curved dark gray roof tiles and distant chimney silhouettes, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ROOF_AFTERNOON",
    nodeId: "tiled_roof",
    mood: "afternoon",
    prompt: `High vantage point on weathered Korean hanok tiled roof in clear late afternoon, warm amber sunlight washing over overlapping roof ridges and distant city hills, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ROOF_NIGHT",
    nodeId: "tiled_roof",
    mood: "night",
    prompt: `Quiet Korean tiled rooftops under starry night sky, crescent moon and soft glowing town windows far below, deep Prussian blue and warm lantern glow, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_ROOF_RAINY",
    nodeId: "tiled_roof",
    mood: "rainy",
    prompt: `Rainy Korean giwa tiled roof, glistening wet dark clay tiles with delicate rainwater trails dripping from curved eaves into misty town air, ${HANJI_STYLE_BASE}`
  },

  // [5] 뒷산 정자 (mountain_pavilion)
  {
    id: "BG_MTN_MORNING",
    nodeId: "mountain_pavilion",
    mood: "morning",
    prompt: `Traditional wooden Korean mountain pavilion surrounded by pine trees in misty morning, soft golden sunbeams filtering through fog onto stone steps, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_MTN_AFTERNOON",
    nodeId: "mountain_pavilion",
    mood: "afternoon",
    prompt: `Peaceful Korean hillside wooden pavilion on a clear afternoon, dappled sunlight through oak leaves onto wooden railing overlooking distant valley, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_MTN_NIGHT",
    nodeId: "mountain_pavilion",
    mood: "night",
    prompt: `Secluded wooden pavilion on a Korean hill at night, pale moonlight illuminating empty wooden floor and pine silhouettes, serene twilight indigo wash, ${HANJI_STYLE_BASE}`
  },
  {
    id: "BG_MTN_RAINY",
    nodeId: "mountain_pavilion",
    mood: "rainy",
    prompt: `Misty Korean mountain pavilion in gentle rain, wet wooden eaves framing blurred green pine forest and drifting mountain fog, tranquil celadon and gray wash, ${HANJI_STYLE_BASE}`
  }
];

// ============================================================================
// 2. 컷신용 삽화·소품 클로즈업 18종 (6종 컷신 × 3컷)
// ============================================================================
export const CUTSCENE_ILLUST_PROMPTS = [
  // ① 첫 만남 (CS_01_FIRST_MEET)
  {
    id: "CS_01_CUT_1",
    cutsceneId: "CS_01_FIRST_MEET",
    focus: "empty_box_rain",
    prompt: `Close-up of a damp cardboard box tucked beside an old brick wall under light spring drizzle, soft muted gray and beige watercolor, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_01_CUT_2",
    cutsceneId: "CS_01_FIRST_MEET",
    focus: "warm_towel_hand_shadow",
    prompt: `Close-up still life of a folded soft cream cotton towel and a small ceramic bowl of warm water on wooden floor, gentle morning light, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_01_CUT_3",
    cutsceneId: "CS_01_FIRST_MEET",
    focus: "sunlit_window_sill",
    prompt: `Warm sunlit wooden windowsill inside a cozy hideout room, dust motes floating in golden ray beside a small potted sprout, hopeful pastel wash, ${HANJI_STYLE_BASE}`
  },

  // ② 첫 골골송 (CS_02_FIRST_PURR)
  {
    id: "CS_02_CUT_1",
    cutsceneId: "CS_02_FIRST_PURR",
    focus: "knitted_blanket_corner",
    prompt: `Close-up of a soft hand-knitted oatmeal wool blanket crumpled warmly on a sunlit cushion, gentle tactile paper grain, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_02_CUT_2",
    cutsceneId: "CS_02_FIRST_PURR",
    focus: "dust_motes_afternoon_sun",
    prompt: `Abstract dreamy close-up of warm amber afternoon sunlight streaming across tatami and wooden floor, soft golden halo bleeding into hanji paper, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_02_CUT_3",
    cutsceneId: "CS_02_FIRST_PURR",
    focus: "ceramic_tea_cup_and_feather",
    prompt: `Minimalist still life of a small warm ceramic dish and a single soft feather resting on a woven straw mat in sunset glow, ${HANJI_STYLE_BASE}`
  },

  // ③ 장마 위기 (CS_03_MONSOON_CRISIS)
  {
    id: "CS_03_CUT_1",
    cutsceneId: "CS_03_MONSOON_CRISIS",
    focus: "heavy_storm_clouds",
    prompt: `Dramatic dark indigo and slate-blue monsoon storm clouds gathering over silent Korean rooftops, heavy wet-on-wet pigment bleed, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_03_CUT_2",
    cutsceneId: "CS_03_MONSOON_CRISIS",
    focus: "overflowing_alley_drain",
    prompt: `Close-up of heavy summer rain splashing onto stone alley steps and swirling around fallen green leaves in a puddle, dynamic misty splashes, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_03_CUT_3",
    cutsceneId: "CS_03_MONSOON_CRISIS",
    focus: "clearing_sky_rainbow_light",
    prompt: `Post-rain Korean sky breaking open with soft silver-gold sunlight through parting clouds, wet roof eaves glistening calmly, ${HANJI_STYLE_BASE}`
  },

  // ④ 평가전 (CS_04_PRE_EVALUATION)
  {
    id: "CS_04_CUT_1",
    cutsceneId: "CS_04_PRE_EVALUATION",
    focus: "autumn_wind_crossroad",
    prompt: `Wide atmospheric view of a quiet Korean alley crossroads at dusk with crisp autumn leaves swirling in golden wind, tense yet poetic mood, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_04_CUT_2",
    cutsceneId: "CS_04_PRE_EVALUATION",
    focus: "worn_wooden_fence_scratch",
    prompt: `Close-up of a weathered wooden fence post bathed in sharp twilight amber light, subtle texture of old wood grain and fallen maple leaf, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_04_CUT_3",
    cutsceneId: "CS_04_PRE_EVALUATION",
    focus: "moon_rising_above_wall",
    prompt: `Clean full autumn moon rising slowly behind a dark tiled wall silhouette, calm silver-blue watercolor gradient, ${HANJI_STYLE_BASE}`
  },

  // ⑤ 아빠냥이 비밀 (CS_05_FATHER_SECRET)
  {
    id: "CS_05_CUT_1",
    cutsceneId: "CS_05_FATHER_SECRET",
    focus: "old_collar_bell_keepsake",
    prompt: `Close-up still life of a faded red braided cord and a tiny tarnished brass bell resting inside an old wooden eaves hollow, nostalgic sepia-amber wash, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_05_CUT_2",
    cutsceneId: "CS_05_FATHER_SECRET",
    focus: "faded_paw_print_stone",
    prompt: `Close-up of an old mossy garden stone beside a quiet mountain path with soft afternoon shadows of bamboo leaves, timeless serene feel, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_05_CUT_3",
    cutsceneId: "CS_05_FATHER_SECRET",
    focus: "distant_hill_ridge_dusk",
    prompt: `Panoramic view of gentle Korean mountain ridges fading into violet and rose twilight mist, peaceful memory atmosphere, ${HANJI_STYLE_BASE}`
  },

  // ⑥ 마지막 밤 (CS_06_FINAL_NIGHT)
  {
    id: "CS_06_CUT_1",
    cutsceneId: "CS_06_FINAL_NIGHT",
    focus: "snowy_alley_lantern",
    prompt: `Quiet snowy Korean alley on the final winter night, soft snow falling gently under a warm paper-like streetlamp glow, hushed indigo and cream tones, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_06_CUT_2",
    cutsceneId: "CS_06_FINAL_NIGHT",
    focus: "warm_hideout_cushion_props",
    prompt: `Close-up of a cozy indoor hideout corner with collected keepsakes—a blue glass marble, dried feather, and soft wool cushion—lit by warm hearth-like glow, ${HANJI_STYLE_BASE}`
  },
  {
    id: "CS_06_CUT_3",
    cutsceneId: "CS_06_FINAL_NIGHT",
    focus: "dawn_horizon_new_year",
    prompt: `First pale golden-rose light of a new dawn breaking over quiet snow-covered Korean rooftops, open hopeful sky, ${HANJI_STYLE_BASE}`
  }
];
