// accessory_svg_v41.js — v4.1 액세서리 수채화풍 SVG 파츠 & 고양이 몸 부위별 배치 좌표
//
//  · 이모지 대신 깔끔한 수채화풍 인라인 SVG 파츠(부드러운 그라데이션·먹선·하이라이트)로
//    고양이 몸의 정확한 부위(머리 위 head · 눈/얼굴 face · 목/가슴 neck · 가슴 장식 chest · 등/어깨 back)에
//    자연스럽게 올려 준다.
//  · 배치 좌표는 고양이 스프라이트가 그려진 박스(box = {w,h,cut}) 대비 비율(xFrac=박스 왼쪽→오른쪽 0~1,
//    yFrac=박스 위→아래 0~1, wFrac=min(w,h) 대비 파츠 너비)이라 어떤 품종·포즈·성장 배율에도 함께 따라간다.
//  · 포즈별(sitting: happy·sleepy·hungry / action: jump·hunt·angry) 머리 위치가 달라 포즈 오버라이드로 보정한다.

/** 슬롯 기본 배치(앉은 자세 기준) */
export const ACCESSORY_SLOT_LAYOUT_V41 = Object.freeze({
  head: Object.freeze({ xFrac: 0.50, yFrac: 0.135, wFrac: 0.86 }),
  face: Object.freeze({ xFrac: 0.50, yFrac: 0.275, wFrac: 0.60 }),
  neck: Object.freeze({ xFrac: 0.50, yFrac: 0.445, wFrac: 0.74 }),
  chest: Object.freeze({ xFrac: 0.50, yFrac: 0.575, wFrac: 0.34 }),
  back: Object.freeze({ xFrac: 0.27, yFrac: 0.48, wFrac: 0.64 }),
});

/** 포즈별 오버라이드 — 앉은 자세(happy·sleepy·hungry)는 기본값, 움직이는 자세는 머리·목 위치가 다르다 */
export const ACCESSORY_POSE_LAYOUT_V41 = Object.freeze({
  happy: Object.freeze({}),
  sleepy: Object.freeze({}),
  hungry: Object.freeze({
    head: Object.freeze({ xFrac: 0.50, yFrac: 0.115, wFrac: 0.86 }),
    face: Object.freeze({ xFrac: 0.50, yFrac: 0.255, wFrac: 0.60 }),
    neck: Object.freeze({ xFrac: 0.50, yFrac: 0.43, wFrac: 0.74 }),
  }),
  jump: Object.freeze({
    head: Object.freeze({ xFrac: 0.23, yFrac: 0.335, wFrac: 0.54 }),
    face: Object.freeze({ xFrac: 0.23, yFrac: 0.375, wFrac: 0.42 }),
    // v4.1.1 — 달리기/점프 자세: 목 앵커가 입·턱 쪽에 붙던 오차 수정 (머리 뒤쪽 목·가슴 위로)
    neck: Object.freeze({ xFrac: 0.45, yFrac: 0.60, wFrac: 0.48 }),
    chest: Object.freeze({ xFrac: 0.42, yFrac: 0.69, wFrac: 0.22 }),
    back: Object.freeze({ xFrac: 0.52, yFrac: 0.34, wFrac: 0.50 }),
  }),
  hunt: Object.freeze({
    head: Object.freeze({ xFrac: 0.68, yFrac: 0.70, wFrac: 0.44 }),
    face: Object.freeze({ xFrac: 0.68, yFrac: 0.73, wFrac: 0.34 }),
    neck: Object.freeze({ xFrac: 0.60, yFrac: 0.67, wFrac: 0.42 }),
    chest: Object.freeze({ xFrac: 0.64, yFrac: 0.80, wFrac: 0.22 }),
    back: Object.freeze({ xFrac: 0.40, yFrac: 0.42, wFrac: 0.46 }),
  }),
  angry: Object.freeze({
    head: Object.freeze({ xFrac: 0.27, yFrac: 0.45, wFrac: 0.52 }),
    face: Object.freeze({ xFrac: 0.27, yFrac: 0.48, wFrac: 0.38 }),
    // v4.1.1 — 으르렁 자세도 목 앵커를 벌린 입에서 목덜미 쪽으로 살짝 내림
    neck: Object.freeze({ xFrac: 0.45, yFrac: 0.64, wFrac: 0.42 }),
    chest: Object.freeze({ xFrac: 0.42, yFrac: 0.69, wFrac: 0.22 }),
    back: Object.freeze({ xFrac: 0.54, yFrac: 0.42, wFrac: 0.48 }),
  }),
});

export const ACCESSORY_SLOT_Z_V41 = Object.freeze({ back: 1, chest: 2, neck: 3, face: 4, head: 5 });
export const ACCESSORY_SLOT_LABEL_V41 = Object.freeze({ head: '머리 위', face: '눈/얼굴', neck: '목', chest: '가슴', back: '등/어깨' });

/**
 * 액세서리별 SVG 파츠 — viewBox 는 파츠 고유 비율. widthFrac 은 슬롯 기본 너비 배율(없으면 1).
 * anchor 는 슬롯 기본값을 덮어쓰는 개별 위치(예: 벚꽃 핀은 오른쪽 귀 옆).
 */
export const ACCESSORY_SVG_V41 = Object.freeze({
  acc_bell_ribbon: {
    slot: 'neck',
    viewBox: '0 0 120 74',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 74" role="img" aria-label="방울 리본">
  <defs>
    <linearGradient id="g_ribbon_pink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd3df"/><stop offset="0.55" stop-color="#f59cb8"/><stop offset="1" stop-color="#e1779b"/>
    </linearGradient>
    <radialGradient id="g_bell_gold" cx="0.38" cy="0.32" r="0.8">
      <stop offset="0" stop-color="#fff4bf"/><stop offset="0.5" stop-color="#f2c14e"/><stop offset="1" stop-color="#c98a24"/>
    </radialGradient>
    <linearGradient id="g_band_cream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffaf1"/><stop offset="1" stop-color="#f0dcc0"/>
    </linearGradient>
  </defs>
  <path d="M6 30 Q60 12 114 30 Q60 56 6 30 Z" fill="url(#g_band_cream)" stroke="#b99a76" stroke-opacity="0.55" stroke-width="1.5"/>
  <path d="M8 30 Q60 44 112 30" fill="none" stroke="#e3a8bc" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
  <path d="M58 33 C44 12 18 10 14 25 C10 40 36 46 58 37 Z" fill="url(#g_ribbon_pink)" stroke="#c96d8c" stroke-opacity="0.6" stroke-width="1.4"/>
  <path d="M62 33 C76 12 102 10 106 25 C110 40 84 46 62 37 Z" fill="url(#g_ribbon_pink)" stroke="#c96d8c" stroke-opacity="0.6" stroke-width="1.4"/>
  <path d="M24 22 C34 26 42 30 50 33" fill="none" stroke="#fff0f5" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  <path d="M96 22 C86 26 78 30 70 33" fill="none" stroke="#fff0f5" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  <path d="M52 38 C47 50 42 58 34 66 C44 66 52 58 57 44 Z" fill="#eb8fae" stroke="#c96d8c" stroke-opacity="0.5" stroke-width="1.2"/>
  <path d="M68 38 C73 50 78 58 86 66 C76 66 68 58 63 44 Z" fill="#eb8fae" stroke="#c96d8c" stroke-opacity="0.5" stroke-width="1.2"/>
  <circle cx="60" cy="42" r="12.5" fill="url(#g_bell_gold)" stroke="#9b6a1d" stroke-opacity="0.65" stroke-width="1.5"/>
  <path d="M49 41 Q60 46 71 41" fill="none" stroke="#9b6a1d" stroke-opacity="0.6" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="60" cy="49.5" r="2.4" fill="#8e5c17"/>
  <path d="M53 34 Q57 30 63 31" fill="none" stroke="#fff9dc" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>
  <circle cx="60" cy="36" r="1.5" fill="#fff9dc" opacity="0.95"/>
</svg>`,
  },

  acc_red_scarf: {
    slot: 'neck',
    viewBox: '0 0 120 86',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 86" role="img" aria-label="빨간 목도리">
  <defs>
    <linearGradient id="g_scarf_red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ef6b55"/><stop offset="0.55" stop-color="#d24a3a"/><stop offset="1" stop-color="#ad3428"/>
    </linearGradient>
    <pattern id="p_scarf_knit" width="9" height="9" patternUnits="userSpaceOnUse">
      <path d="M0 4.5 Q4.5 1 9 4.5" fill="none" stroke="#ffb6a4" stroke-opacity="0.35" stroke-width="1.4"/>
    </pattern>
  </defs>
  <path d="M10 26 Q60 6 110 26 Q112 42 104 48 Q60 30 16 48 Q8 42 10 26 Z" fill="url(#g_scarf_red)" stroke="#8f2b21" stroke-opacity="0.6" stroke-width="1.6"/>
  <path d="M10 26 Q60 6 110 26 Q112 42 104 48 Q60 30 16 48 Q8 42 10 26 Z" fill="url(#p_scarf_knit)"/>
  <path d="M20 22 Q60 8 100 22" fill="none" stroke="#ffc7b8" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
  <path d="M66 42 C70 54 74 64 74 80 L94 76 C92 62 88 50 82 38 Z" fill="url(#g_scarf_red)" stroke="#8f2b21" stroke-opacity="0.6" stroke-width="1.5"/>
  <path d="M74 80 L94 76 L95 81 L76 84 Z" fill="#e9b9a8" opacity="0.9"/>
  <path d="M77 58 L88 55 M79 65 L90 62 M81 71 L92 68" stroke="#ffb6a4" stroke-opacity="0.5" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="48" cy="33" r="3.4" fill="#fff3e6" opacity="0.85"/>
</svg>`,
  },

  acc_cherry_pin: {
    slot: 'head',
    anchor: { xFrac: 0.71, yFrac: 0.175, wFrac: 0.30 },
    viewBox: '0 0 80 80',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" role="img" aria-label="벚꽃 핀">
  <defs>
    <radialGradient id="g_cherry_petal" cx="0.4" cy="0.5" r="0.7">
      <stop offset="0" stop-color="#fff2f6"/><stop offset="0.55" stop-color="#fbc4d6"/><stop offset="1" stop-color="#f191b4"/>
    </radialGradient>
  </defs>
  <path d="M56 44 L72 66" stroke="#c9a86a" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <g transform="translate(34 36)">
    <path d="M0 0 C-8 -20 -22 -22 -22 -32 C-22 -42 -6 -38 0 -22 C6 -38 22 -42 22 -32 C22 -22 8 -20 0 0 Z" fill="url(#g_cherry_petal)" stroke="#d9709a" stroke-opacity="0.55" stroke-width="1.3"/>
    <path d="M0 0 C-8 -20 -22 -22 -22 -32 C-22 -42 -6 -38 0 -22 C6 -38 22 -42 22 -32 C22 -22 8 -20 0 0 Z" fill="url(#g_cherry_petal)" stroke="#d9709a" stroke-opacity="0.55" stroke-width="1.3" transform="rotate(72)"/>
    <path d="M0 0 C-8 -20 -22 -22 -22 -32 C-22 -42 -6 -38 0 -22 C6 -38 22 -42 22 -32 C22 -22 8 -20 0 0 Z" fill="url(#g_cherry_petal)" stroke="#d9709a" stroke-opacity="0.55" stroke-width="1.3" transform="rotate(144)"/>
    <path d="M0 0 C-8 -20 -22 -22 -22 -32 C-22 -42 -6 -38 0 -22 C6 -38 22 -42 22 -32 C22 -22 8 -20 0 0 Z" fill="url(#g_cherry_petal)" stroke="#d9709a" stroke-opacity="0.55" stroke-width="1.3" transform="rotate(216)"/>
    <path d="M0 0 C-8 -20 -22 -22 -22 -32 C-22 -42 -6 -38 0 -22 C6 -38 22 -42 22 -32 C22 -22 8 -20 0 0 Z" fill="url(#g_cherry_petal)" stroke="#d9709a" stroke-opacity="0.55" stroke-width="1.3" transform="rotate(288)"/>
    <circle cx="0" cy="0" r="5" fill="#f7d46c" stroke="#c9972c" stroke-opacity="0.6" stroke-width="1.2"/>
    <path d="M-13 -22 L-9 -27 M13 -22 L9 -27 M0 -30 L0 -36 M-4 3 L-7 1" stroke="#d9709a" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
  </g>
</svg>`,
  },

  acc_straw_hat: {
    slot: 'head',
    viewBox: '0 0 150 96',
    widthFrac: 1.08,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 96" role="img" aria-label="밀짚모자">
  <defs>
    <linearGradient id="g_straw_crown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbe6ae"/><stop offset="0.6" stop-color="#ecc97a"/><stop offset="1" stop-color="#d4a955"/>
    </linearGradient>
    <linearGradient id="g_straw_brim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6dd9c"/><stop offset="1" stop-color="#c99a4b"/>
    </linearGradient>
    <linearGradient id="g_straw_ribbon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e88fa8"/><stop offset="1" stop-color="#cf6c8a"/>
    </linearGradient>
  </defs>
  <ellipse cx="75" cy="66" rx="70" ry="20" fill="url(#g_straw_brim)" stroke="#a87a35" stroke-opacity="0.55" stroke-width="1.6"/>
  <path d="M39 62 C40 32 55 14 75 14 C95 14 110 32 111 62 C92 70 58 70 39 62 Z" fill="url(#g_straw_crown)" stroke="#a87a35" stroke-opacity="0.6" stroke-width="1.6"/>
  <path d="M40 57 C58 64 92 64 110 57 L111 66 C92 73 58 73 39 66 Z" fill="url(#g_straw_ribbon)" stroke="#a94c68" stroke-opacity="0.55" stroke-width="1.2"/>
  <path d="M100 62 C110 66 118 74 122 82 C112 82 104 76 96 68 Z" fill="#e88fa8" stroke="#a94c68" stroke-opacity="0.5" stroke-width="1.1"/>
  <path d="M50 34 C58 26 66 22 74 21" fill="none" stroke="#fff7dc" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
  <path d="M47 46 C62 52 88 52 103 46 M45 52 C62 58 88 58 105 52" fill="none" stroke="#c0903f" stroke-opacity="0.45" stroke-width="1.3"/>
  <path d="M12 68 C40 78 110 78 138 68" fill="none" stroke="#a87a35" stroke-opacity="0.35" stroke-width="1.3"/>
  <ellipse cx="58" cy="30" rx="10" ry="5" fill="#fffbe8" opacity="0.45" transform="rotate(-24 58 30)"/>
</svg>`,
  },

  acc_maple_brooch: {
    slot: 'chest',
    viewBox: '0 0 84 84',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 84" role="img" aria-label="단풍 브로치">
  <defs>
    <linearGradient id="g_maple_leaf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6a85c"/><stop offset="0.55" stop-color="#dd7a3a"/><stop offset="1" stop-color="#b4512a"/>
    </linearGradient>
    <radialGradient id="g_maple_gem" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#e3a33c"/>
    </radialGradient>
  </defs>
  <g transform="translate(42 44)">
    <path d="M0 -30 L7 -16 L20 -20 L14 -6 L30 -2 L16 8 L20 22 L6 14 L0 30 L-6 14 L-20 22 L-16 8 L-30 -2 L-14 -6 L-20 -20 L-7 -16 Z" fill="url(#g_maple_leaf)" stroke="#8c3d1f" stroke-opacity="0.6" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M0 -26 L0 24 M0 0 L14 -10 M0 4 L-14 -8 M0 10 L12 16 M0 12 L-12 16" stroke="#8c3d1f" stroke-opacity="0.45" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="6.5" fill="url(#g_maple_gem)" stroke="#9b6420" stroke-opacity="0.65" stroke-width="1.3"/>
    <path d="M-3 -2 Q-1 -4 2 -3" fill="none" stroke="#fffbe8" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
  </g>
</svg>`,
  },

  acc_pompom_beanie: {
    slot: 'head',
    viewBox: '0 0 140 106',
    widthFrac: 0.96,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 106" role="img" aria-label="털방울 모자">
  <defs>
    <linearGradient id="g_beanie_wool" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d8c3ee"/><stop offset="0.55" stop-color="#b498d8"/><stop offset="1" stop-color="#8f72bd"/>
    </linearGradient>
    <radialGradient id="g_beanie_pom" cx="0.4" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#fff4fb"/><stop offset="0.6" stop-color="#f3c7e0"/><stop offset="1" stop-color="#d79cc4"/>
    </radialGradient>
  </defs>
  <circle cx="70" cy="16" r="14" fill="url(#g_beanie_pom)" stroke="#b07aa6" stroke-opacity="0.5" stroke-width="1.4"/>
  <path d="M36 76 C34 44 50 22 70 22 C90 22 106 44 104 76 C86 84 54 84 36 76 Z" fill="url(#g_beanie_wool)" stroke="#6f559c" stroke-opacity="0.55" stroke-width="1.6"/>
  <path d="M34 70 C54 78 86 78 106 70 L107 84 C86 92 54 92 33 84 Z" fill="#e8dcf7" stroke="#6f559c" stroke-opacity="0.5" stroke-width="1.4"/>
  <path d="M40 78 L44 90 M52 80 L54 92 M64 81 L65 93 M78 81 L77 93 M90 80 L88 92 M100 78 L96 90" stroke="#9b7fc4" stroke-opacity="0.55" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M46 44 C52 32 60 27 68 25" fill="none" stroke="#f3eaFF" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
  <path d="M54 38 C50 46 48 54 48 62 M70 32 C68 42 68 52 68 60 M86 38 C90 46 92 54 92 62" fill="none" stroke="#7b5a9d" stroke-opacity="0.28" stroke-width="1.6" stroke-linecap="round"/>
</svg>`,
  },

  acc_starlight_scarf: {
    slot: 'neck',
    viewBox: '0 0 124 88',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 124 88" role="img" aria-label="별빛 스카프">
  <defs>
    <linearGradient id="g_night_scarf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#56679f"/><stop offset="0.5" stop-color="#3c4a80"/><stop offset="1" stop-color="#2a3462"/>
    </linearGradient>
    <radialGradient id="g_night_glow" cx="0.5" cy="0.5" r="0.6">
      <stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <path d="M10 26 Q62 6 114 26 Q116 44 106 50 Q62 32 14 50 Q6 42 10 26 Z" fill="url(#g_night_scarf)" stroke="#1e274b" stroke-opacity="0.7" stroke-width="1.6"/>
  <path d="M70 44 C76 56 78 66 78 82 L98 79 C96 64 92 52 84 40 Z" fill="url(#g_night_scarf)" stroke="#1e274b" stroke-opacity="0.7" stroke-width="1.5"/>
  <path d="M18 30 Q62 14 106 30" fill="none" stroke="#9fb6f0" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
  <path d="M14 40 Q62 26 110 40" fill="none" stroke="#c9d6ff" stroke-width="1.2" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.7"/>
  <circle cx="34" cy="28" r="7" fill="url(#g_night_glow)" opacity="0.8"/>
  <path d="M34 23 L36 27 L40 27.6 L37 30 L37.8 34 L34 32 L30.2 34 L31 30 L28 27.6 L32 27 Z" fill="#fff3b0"/>
  <circle cx="62" cy="24" r="6" fill="url(#g_night_glow)" opacity="0.75"/>
  <path d="M62 20 L63.4 23 L66.6 23.4 L64.2 25.5 L64.9 28.6 L62 27 L59.1 28.6 L59.8 25.5 L57.4 23.4 L60.6 23 Z" fill="#fff3b0"/>
  <circle cx="88" cy="30" r="5.5" fill="url(#g_night_glow)" opacity="0.75"/>
  <path d="M88 26.6 L89.2 29.2 L92 29.6 L90 31.4 L90.5 34 L88 32.8 L85.5 34 L86 31.4 L84 29.6 L86.8 29.2 Z" fill="#fff3b0"/>
  <circle cx="80" cy="66" r="1.6" fill="#fff3b0"/>
  <circle cx="88" cy="60" r="1.2" fill="#fff3b0"/>
  <circle cx="86" cy="73" r="1.2" fill="#fff3b0"/>
  <path d="M52 22 L55 24 M100 24 L103 26" stroke="#dfe8ff" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
</svg>`,
  },

  acc_golden_crown: {
    slot: 'head',
    viewBox: '0 0 140 96',
    widthFrac: 0.92,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 96" role="img" aria-label="황금 왕관">
  <defs>
    <linearGradient id="g_crown_gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe89a"/><stop offset="0.5" stop-color="#f3c348"/><stop offset="1" stop-color="#c28a22"/>
    </linearGradient>
    <radialGradient id="g_crown_gem_red" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#ffd0cf"/><stop offset="1" stop-color="#d64545"/>
    </radialGradient>
    <radialGradient id="g_crown_gem_blue" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#d6ecff"/><stop offset="1" stop-color="#4a7fc9"/>
    </radialGradient>
  </defs>
  <path d="M20 72 L14 34 L40 52 L52 20 L70 46 L88 20 L100 52 L126 34 L120 72 C100 80 40 80 20 72 Z" fill="url(#g_crown_gold)" stroke="#8a5c14" stroke-opacity="0.65" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M22 66 C44 73 96 73 118 66 L119 76 C96 83 44 83 21 76 Z" fill="#e6b037" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.4"/>
  <circle cx="52" cy="19" r="6" fill="#ffe89a" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.4"/>
  <circle cx="88" cy="19" r="6" fill="#ffe89a" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.4"/>
  <circle cx="70" cy="12" r="5" fill="#ffe89a" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.4"/>
  <circle cx="70" cy="56" r="7" fill="url(#g_crown_gem_red)" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.3"/>
  <circle cx="42" cy="60" r="4.6" fill="url(#g_crown_gem_blue)" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.2"/>
  <circle cx="98" cy="60" r="4.6" fill="url(#g_crown_gem_blue)" stroke="#8a5c14" stroke-opacity="0.6" stroke-width="1.2"/>
  <path d="M27 40 L38 50" stroke="#fff7cf" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
  <path d="M58 30 L62 40" stroke="#fff7cf" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
  <circle cx="70" cy="53" r="2" fill="#fff3e0" opacity="0.9"/>
</svg>`,
  },

  acc_round_glasses: {
    slot: 'face',
    viewBox: '0 0 140 62',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 62" role="img" aria-label="동글 안경">
  <defs>
    <linearGradient id="g_glass_lens" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#cfe6f7" stop-opacity="0.32"/><stop offset="1" stop-color="#9cc4e8" stop-opacity="0.4"/>
    </linearGradient>
    <linearGradient id="g_glass_frame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8b6b4d"/><stop offset="1" stop-color="#5d4631"/>
    </linearGradient>
  </defs>
  <path d="M4 22 Q20 16 34 26" fill="none" stroke="url(#g_glass_frame)" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M136 22 Q120 16 106 26" fill="none" stroke="url(#g_glass_frame)" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="47" cy="34" r="23" fill="url(#g_glass_lens)" stroke="url(#g_glass_frame)" stroke-width="4"/>
  <circle cx="93" cy="34" r="23" fill="url(#g_glass_lens)" stroke="url(#g_glass_frame)" stroke-width="4"/>
  <path d="M68 30 Q70 26 72 30" fill="none" stroke="url(#g_glass_frame)" stroke-width="4" stroke-linecap="round"/>
  <path d="M34 23 Q40 17 50 17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  <path d="M80 23 Q86 17 96 17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
  <path d="M36 43 Q42 49 50 50" fill="none" stroke="#e8f5ff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
  <path d="M82 43 Q88 49 96 50" fill="none" stroke="#e8f5ff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
</svg>`,
  },

  acc_flower_crown: {
    slot: 'head',
    viewBox: '0 0 150 72',
    widthFrac: 1.04,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 72" role="img" aria-label="봄꽃 화관">
  <defs>
    <linearGradient id="g_garland_leaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#a9d08e"/><stop offset="1" stop-color="#5f9151"/>
    </linearGradient>
    <radialGradient id="g_garland_pink" cx="0.4" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#fff2f7"/><stop offset="1" stop-color="#f28cb2"/>
    </radialGradient>
    <radialGradient id="g_garland_yellow" cx="0.4" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#f4cc4e"/>
    </radialGradient>
    <radialGradient id="g_garland_blue" cx="0.4" cy="0.4" r="0.7">
      <stop offset="0" stop-color="#eef6ff"/><stop offset="1" stop-color="#8fb6ea"/>
    </radialGradient>
  </defs>
  <path d="M12 42 Q42 16 75 16 Q108 16 138 42" fill="none" stroke="url(#g_garland_leaf)" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
  <g fill="url(#g_garland_leaf)" stroke="#3f6b36" stroke-opacity="0.5" stroke-width="1">
    <ellipse cx="24" cy="30" rx="9" ry="4.5" transform="rotate(-42 24 30)"/>
    <ellipse cx="126" cy="30" rx="9" ry="4.5" transform="rotate(42 126 30)"/>
    <ellipse cx="52" cy="18" rx="9" ry="4.5" transform="rotate(-18 52 18)"/>
    <ellipse cx="98" cy="18" rx="9" ry="4.5" transform="rotate(18 98 18)"/>
    <ellipse cx="75" cy="12" rx="10" ry="4.6"/>
  </g>
  <g>
    <g transform="translate(30 34)">
      <circle cx="0" cy="-8" r="6" fill="url(#g_garland_pink)"/><circle cx="8" cy="-2" r="6" fill="url(#g_garland_pink)"/><circle cx="5" cy="7" r="6" fill="url(#g_garland_pink)"/><circle cx="-5" cy="7" r="6" fill="url(#g_garland_pink)"/><circle cx="-8" cy="-2" r="6" fill="url(#g_garland_pink)"/><circle cx="0" cy="0" r="3.6" fill="#f7d46c"/>
    </g>
    <g transform="translate(56 24)">
      <circle cx="0" cy="-8" r="6.5" fill="url(#g_garland_yellow)"/><circle cx="8" cy="-2" r="6.5" fill="url(#g_garland_yellow)"/><circle cx="5" cy="7" r="6.5" fill="url(#g_garland_yellow)"/><circle cx="-5" cy="7" r="6.5" fill="url(#g_garland_yellow)"/><circle cx="-8" cy="-2" r="6.5" fill="url(#g_garland_yellow)"/><circle cx="0" cy="0" r="3.8" fill="#e08a34"/>
    </g>
    <g transform="translate(75 12)">
      <circle cx="0" cy="-9" r="7" fill="url(#g_garland_pink)"/><circle cx="9" cy="-2" r="7" fill="url(#g_garland_pink)"/><circle cx="5.5" cy="8" r="7" fill="url(#g_garland_pink)"/><circle cx="-5.5" cy="8" r="7" fill="url(#g_garland_pink)"/><circle cx="-9" cy="-2" r="7" fill="url(#g_garland_pink)"/><circle cx="0" cy="0" r="4" fill="#f7d46c"/>
    </g>
    <g transform="translate(95 24)">
      <circle cx="0" cy="-8" r="6.5" fill="url(#g_garland_blue)"/><circle cx="8" cy="-2" r="6.5" fill="url(#g_garland_blue)"/><circle cx="5" cy="7" r="6.5" fill="url(#g_garland_blue)"/><circle cx="-5" cy="7" r="6.5" fill="url(#g_garland_blue)"/><circle cx="-8" cy="-2" r="6.5" fill="url(#g_garland_blue)"/><circle cx="0" cy="0" r="3.8" fill="#f7d46c"/>
    </g>
    <g transform="translate(120 34)">
      <circle cx="0" cy="-8" r="6" fill="url(#g_garland_pink)"/><circle cx="8" cy="-2" r="6" fill="url(#g_garland_pink)"/><circle cx="5" cy="7" r="6" fill="url(#g_garland_pink)"/><circle cx="-5" cy="7" r="6" fill="url(#g_garland_pink)"/><circle cx="-8" cy="-2" r="6" fill="url(#g_garland_pink)"/><circle cx="0" cy="0" r="3.6" fill="#f7d46c"/>
    </g>
  </g>
  <path d="M22 26 Q44 12 66 11" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
</svg>`,
  },

  acc_shoulder_cape: {
    slot: 'back',
    viewBox: '0 0 140 124',
    widthFrac: 1.0,
    svg: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 124" role="img" aria-label="노을빛 어깨 망토">
  <defs>
    <linearGradient id="g_cape_sunset" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#f9b56a"/><stop offset="0.5" stop-color="#e97a5b"/><stop offset="1" stop-color="#a9527a"/>
    </linearGradient>
    <linearGradient id="g_cape_trim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe1a6"/><stop offset="1" stop-color="#f2b45f"/>
    </linearGradient>
    <radialGradient id="g_cape_button" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#d99a2b"/>
    </radialGradient>
  </defs>
  <path d="M30 22 C46 8 94 8 110 22 C122 50 132 84 128 118 C104 108 80 112 64 108 C46 114 22 112 10 118 C10 82 18 46 30 22 Z" fill="url(#g_cape_sunset)" stroke="#7c3557" stroke-opacity="0.55" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M12 110 C24 104 44 106 64 101 C84 106 106 104 127 110 L128 118 C104 108 80 112 64 108 C46 114 22 112 10 118 Z" fill="url(#g_cape_trim)" stroke="#b4772e" stroke-opacity="0.5" stroke-width="1.2"/>
  <path d="M30 24 C46 12 94 12 110 24" fill="none" stroke="#ffe7c2" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
  <path d="M52 30 L42 102 M70 28 L70 100 M88 30 L98 102" stroke="#7c3557" stroke-opacity="0.22" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="70" cy="24" r="7" fill="url(#g_cape_button)" stroke="#9a6417" stroke-opacity="0.6" stroke-width="1.4"/>
  <path d="M22 52 C24 44 28 36 34 30" fill="none" stroke="#fff0d8" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
  <path d="M110 88 L120 90 L116 100" fill="none" stroke="#ffe1a6" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
</svg>`,
  },
});

/** 슬롯·포즈·액세서리 개별 앵커를 합친 최종 배치 비율 */
export function accessoryLayoutFor(slot, cut = 'happy', accessory = null) {
  const def = accessory ? ACCESSORY_SVG_V41[accessory.id] : null;
  const base = ACCESSORY_SLOT_LAYOUT_V41[slot] || ACCESSORY_SLOT_LAYOUT_V41.neck;
  const pose = ACCESSORY_POSE_LAYOUT_V41[cut] || {};
  const poseOverride = pose[slot] || {};
  const own = (def && def.anchor) || {};
  const merged = { ...base, ...poseOverride, ...own };
  const widthMul = Number((def && def.widthFrac) || 1) || 1;
  return {
    xFrac: merged.xFrac,
    yFrac: merged.yFrac,
    wFrac: merged.wFrac * widthMul,
    z: ACCESSORY_SLOT_Z_V41[slot] || 3,
  };
}

/** 액세서리 SVG 원본(문자열) — 없으면 null */
export function accessorySvgRaw(id) {
  const def = ACCESSORY_SVG_V41[id];
  return def ? def.svg.trim() : null;
}

/** 액세서리 viewBox 비율(h/w) — 배치 높이 계산용 */
export function accessoryAspect(id) {
  const def = ACCESSORY_SVG_V41[id];
  if (!def) return 1;
  const parts = String(def.viewBox || '0 0 100 100').split(/\s+/).map(Number);
  const w = parts[2] || 100;
  const h = parts[3] || 100;
  return h / w;
}

export function hasAccessorySvg(id) {
  return !!ACCESSORY_SVG_V41[id];
}

export default ACCESSORY_SVG_V41;
