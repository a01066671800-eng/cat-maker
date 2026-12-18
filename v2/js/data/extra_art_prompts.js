// extra_art_prompts.js — 제미나이 수채화 신규 장면 프롬프트 28종 (알밤2호(@albam2ho9)님 비서 모듈 원문)
/**
 * 〈길냥이 메이커 2.0〉 제미나이 수채화 통일러스트 신규 장면 프롬프트 28종 (EXTRA_ART_PROMPTS)
 * - 치환 변수: {breed} (7품종 묘종명/외형 키워드)
 * - 공통 스타일: Korean hanji paper wet-on-wet watercolor, no outlines, no text, warm storytelling
 */
const HANJI_STYLE_BASE =
  "Korean traditional hanji mulberry paper texture, soft wet-on-wet watercolor painting, delicate ink wash bleeding naturally into fibers, no black outlines, no lineart, no text, no watermark, cozy storybook lighting";

export const EXTRA_ART_PROMPTS = [
  // ── 1. 신규 지역: 한옥 찻집 앞 (teahouse) 4종 ──────────────────────────────
  {
    id: "ART_EX_01_TEAHOUSE_RAIN_EAVES",
    category: "teahouse",
    aspectRatio: "4:3",
    title: "한옥 찻집 처마 밑 비 피하기",
    prompt: `A {breed} cat sitting peacefully under wooden eaves of a traditional Korean hanok teahouse during gentle afternoon rain, raindrops dripping from curved roof tiles, warm amber paper lantern glowing softly inside, misty courtyard bamboo, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_02_TEAHOUSE_MARU_NAP",
    category: "teahouse",
    aspectRatio: "1:1",
    title: "찻집 처마 평상 햇살 낮잠",
    prompt: `A {breed} cat curled up asleep on a sunlit wooden maru veranda of a Korean teahouse, steaming celadon teacup beside a folded linen cloth, dappled plum blossom shadows on the wood grain, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_03_TEAHOUSE_JARS",
    category: "teahouse",
    aspectRatio: "4:3",
    title: "장독대와 찻잎 말리는 마당",
    prompt: `A curious {breed} cat peeking around glossy brown onggi earthenware jars in a traditional teahouse backyard, woven bamboo trays drying green tea leaves in golden afternoon light, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_04_TEAHOUSE_SNOW",
    category: "teahouse",
    aspectRatio: "1:1",
    title: "눈 내리는 날 찻집 처마",
    prompt: `A {breed} cat gazing out through traditional hanji lattice sliding doors at softly falling winter snow in a quiet courtyard, warm glowing brazier reflection on fur, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },

  // ── 2. 신규 지역: 바닷가 방파제 (seaside) 4종 ───────────────────────────────
  {
    id: "ART_EX_05_SEASIDE_SUNSET_WALK",
    category: "seaside",
    aspectRatio: "4:3",
    title: "방파제 첫 노을 산책",
    prompt: `A {breed} cat walking bravely along a stone coastal breakwater at vivid coral and tangerine sunset, distant white lighthouse glowing on the horizon, gentle sea spray and silhouettes of seagulls, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_06_SEASIDE_SHELLS",
    category: "seaside",
    aspectRatio: "1:1",
    title: "모래사장 조개껍질 탐험",
    prompt: `A playful {breed} cat sniffing pastel seashells and small pebbles on wet coastal sand as translucent turquoise waves gently recede, sparkling morning sunlight, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_07_SEASIDE_BOAT_NAP",
    category: "seaside",
    aspectRatio: "4:3",
    title: "어선 그물 옆 낮잠",
    prompt: `A {breed} cat dozing atop coiled hemp ropes beside weathered wooden fishing boats moored at a calm Korean harbor, soft morning sea fog and pastel sky reflections on water, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_08_SEASIDE_NIGHT_LIGHTHOUSE",
    category: "seaside",
    aspectRatio: "1:1",
    title: "등대 불빛 아래 밤바다",
    prompt: `A {breed} cat sitting on a mossy harbor bollard looking up at a sweeping golden beam from a seaside lighthouse under a deep indigo starry sky, shimmering silver moonlight on calm waves, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },

  // ── 3. 계절 축제 장면 (festival) 6종 ──────────────────────────────────────
  {
    id: "ART_EX_09_FEST_SPRING_CHERRY",
    category: "festival",
    aspectRatio: "4:3",
    title: "봄밤 벚꽃 야시장",
    prompt: `A {breed} cat standing beneath overflowing pink cherry blossom trees at night, warm streetlamp glow illuminating drifting petals along a quiet Korean stone alley, dreamy festive bokeh, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_10_FEST_SPRING_PICNIC",
    category: "festival",
    aspectRatio: "1:1",
    title: "봄꽃 소풍 돗자리",
    prompt: `A {breed} cat sitting happily on a pastel woven picnic mat covered with fallen cherry petals, a small basket of strawberries and warm sunlight filtering through blossoms, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_11_FEST_SUMMER_LANTERN",
    category: "festival",
    aspectRatio: "4:3",
    title: "여름밤 연등과 풍등 축제",
    prompt: `A {breed} cat perched on a stone wall watching dozens of warm glowing sky lanterns floating upward into a deep twilight summer sky over tiled rooftops, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_12_FEST_AUTUMN_MAPLE",
    category: "festival",
    aspectRatio: "4:3",
    title: "가을 한옥마을 단풍제",
    prompt: `A {breed} cat trotting through a carpet of crimson maple and golden ginkgo leaves along a traditional Korean stone wall during an autumn village festival, crisp amber sunlight, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_13_FEST_AUTUMN_HARVEST",
    category: "festival",
    aspectRatio: "1:1",
    title: "보름달 아래 송편과 감",
    prompt: `A {breed} cat admiring a round luminous harvest full moon from a wooden porch, ripe orange persimmons in a woven basket nearby, serene autumn night breeze, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_14_FEST_WINTER_SNOWMAN",
    category: "festival",
    aspectRatio: "1:1",
    title: "첫눈 날의 작은 눈고양이",
    prompt: `A {breed} cat gently touching a tiny cute snow-cat sculpture decorated with a red knitted scarf and two berries in a snowy alley, rosy winter twilight, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },

  // ── 4. 아지트 소품과 고양이 교감 (hideout_props) 10종 ───────────────────────
  {
    id: "ART_EX_15_PROP_HANJI_MOON_LAMP",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "한지 달빛 무드등 곁의 휴식",
    prompt: `A {breed} cat resting its chin softly near a round glowing hanji paper moon mood lamp on a warm wooden floor, dreamy golden-cream light halo in a cozy dark room, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_16_PROP_CATGRASS_POT",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "캣그라스 화분 앞 호기심",
    prompt: `A {breed} cat leaning forward to nibble fresh vibrant green catgrass growing in a handcrafted white ceramic pot by a sunlit windowsill, tiny morning dust motes, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_17_PROP_WOOD_CATTOWER",
    category: "hideout_props",
    aspectRatio: "4:3",
    title: "원목 2단 나무 전망대",
    prompt: `A {breed} cat sitting proudly on the top platform of a warm two-tier natural oak wood cat tower wrapped with sisal rope, looking down with bright curious eyes in a cozy sunlit room, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_18_PROP_KNIT_CUSHION",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "손뜨개 방석 위 식빵 굽기",
    prompt: `A {breed} cat loafing contentedly in the center of a chunky pastel cream hand-knitted wool cushion, soft afternoon shadows across a cozy tatami-style rug, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_19_PROP_CERAMIC_FOUNTAIN",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "도자기 급수기 물 마시기",
    prompt: `A {breed} cat delicately lapping sparkling clear water from a handmade pastel celadon ceramic water fountain shaped like a lotus leaf, gentle ripples and soft indoor light, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_20_PROP_MATATABI_PILLOW",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "마따따비 인형 끌어안기",
    prompt: `A blissful {breed} cat hugging a small fish-shaped linen catnip pillow with both front paws while lying on its back on a warm woven blanket, playful dreamy expression, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_21_PROP_BOX_FORTRESS",
    category: "hideout_props",
    aspectRatio: "4:3",
    title: "종이박스 비밀기지 아지트",
    prompt: `A {breed} cat peeking out of a cozy handmade cardboard box fort lined with soft flannel blankets and fairy lights, looking playful and safe inside the hideout, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_22_PROP_EMBROIDERED_TAG",
    category: "hideout_props",
    aspectRatio: "1:1",
    title: "자수 이름표 목걸이 선물",
    prompt: `A {breed} cat wearing a soft fabric collar with a tiny brass bell and floral embroidery charm, sitting neatly beside an open linen gift pouch, gentle warm light, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_23_PROP_BAMBOO_WAND",
    category: "hideout_props",
    aspectRatio: "4:3",
    title: "대나무 깃털 낚싯대 놀이",
    prompt: `A {breed} cat leaping mid-air with outstretched paws toward colorful pheasant feathers dangling from a slender bamboo wand toy in a bright cozy room, dynamic joyful motion, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_24_PROP_WINDOW_HAMMOCK",
    category: "hideout_props",
    aspectRatio: "4:3",
    title: "처마 해먹의 노을 감상",
    prompt: `A {breed} cat lounging stretched out in a soft canvas window hammock overlooking warm pastel sunset clouds and distant neighborhood rooftops, serene evening atmosphere, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },

  // ── 5. 추가 컷신(CS_07~CS_10) 연동 스페셜 일러스트 4종 ─────────────────────
  {
    id: "ART_EX_25_CS07_TEAHOUSE_TOWEL",
    category: "cutscene_special",
    aspectRatio: "4:3",
    title: "찻집 주인의 따뜻한 수건",
    prompt: `A slightly damp {breed} cat being gently wrapped in a fluffy warm cotton towel on a wooden teahouse porch while rain falls outside in the misty garden, steaming teacup nearby, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_26_CS08_SEASIDE_WIND",
    category: "cutscene_special",
    aspectRatio: "4:3",
    title: "바닷바람을 맞으며 선 고양이",
    prompt: `A {breed} cat standing heroically with fur ruffled by sea breeze at the tip of a sunset breakwater, glowing lighthouse tower behind and golden ocean waves below, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  {
    id: "ART_EX_27_CS09_CHERRY_PETAL_NOSE",
    category: "cutscene_special",
    aspectRatio: "1:1",
    title: "코끝에 내려앉은 밤 벚꽃",
    prompt: `Close-up portrait of a {breed} cat looking back affectionately under night cherry blossoms, a single soft pink petal resting on its nose, warm golden streetlight bokeh, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_28_CS10_HIDDEN_LOCKET",
    category: "cutscene_special",
    aspectRatio: "4:3",
    title: "낡은 상자 속 방울 목걸이와 편지",
    prompt: `A {breed} cat gently touching an aged leather collar with a tarnished brass bell resting atop a folded yellowed handwritten letter inside an open wooden keepsake box, soft nostalgic golden light, ${HANJI_STYLE_BASE}, aspect ratio 4:3`
  },
  // ── 9. 꾹꾹이 & 눈키스 (kneading_events_data.js 의 프롬프트 2종 추가) ─────────
  {
    id: "ART_EX_29_KNEADING_HANJI",
    category: "kneading",
    aspectRatio: "1:1",
    title: "담요 위 작은 앞발의 꾹꾹이",
    prompt: `A cute {breed} cat sitting on a cozy cream knitted lap blanket, gently kneading with alternating front paws, eyes half-closed in pure bliss, soft golden lamp light illuminating whiskers and pink paw pads, warm comforting indoor evening mood, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  },
  {
    id: "ART_EX_30_SLOW_BLINK_KISS_HANJI",
    category: "kneading",
    aspectRatio: "1:1",
    title: "저녁 처마 끝의 눈키스(Slow Blink)",
    prompt: `Close-up of a serene {breed} cat sitting in a quiet evening hideout near a window at dusk, giving a gentle affectionate slow blink with eyes softly half-closed, warm amber sunset and soft lantern glow on its fur, calm poetic atmosphere, ${HANJI_STYLE_BASE}, aspect ratio 1:1`
  }
];

/** 꾹꾹이 · 눈키스 한지 수채화 프롬프트 (kneading_events_data.js 와 같은 id) */
export const KNEADING_ART_PROMPT = EXTRA_ART_PROMPTS.find((p) => p.id === 'ART_EX_29_KNEADING_HANJI') || null;
export const SLOW_BLINK_ART_PROMPT = EXTRA_ART_PROMPTS.find((p) => p.id === 'ART_EX_30_SLOW_BLINK_KISS_HANJI') || null;
