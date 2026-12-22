// accessory_art_v422.js — v4.2.2 액세서리 수채화 파츠(투명 WebP) & 몸 부위별 정밀 배치 좌표
//
//  · v4.1 인라인 SVG 스티커를 대신해 images 명령으로 만든 **수채화 투명 배경 파츠**(assets/art/accessories/*.webp)를
//    고양이 스프라이트 박스의 정확한 몸 부위에 얹는다.
//  · 모든 좌표는 "고양이 스프라이트 박스(box)의 가로·세로 대비 비율"이다.
//      xFrac : 박스 왼쪽 → 오른쪽 (0~1)
//      yFrac : 박스 위 → 아래 (0~1)
//      bw    : 파츠 이미지의 가로 폭 = bw × box.w  (세로는 이미지 원본 비율로 자동)
//  · 앉은 자세(happy·sleepy·hungry)는 눈·코·턱·가슴 실측 위치를, 움직이는 자세(jump·hunt·angry)는
//    각 스프라이트의 머리·목·몸통 위치를 포즈별 표로 보정한다.
//  · 품종별로 스프라이트 안 고양이 위치가 조금씩 달라(흰 고양이·검은 고양이 등) 품종 오프셋을 더한다.
//  · 아지트 무대 · 꾸미기 시트 미리보기 · 프메 실행창 · 타이틀전/영역 다툼 아바타 모두
//    이 모듈의 accessoryLayoutFor() 하나만 쓴다.

/** 액세서리별 수채화 파츠 이미지 (경로 · 원본 크기 · 세로/가로 비율) */
export const ACCESSORY_ART_V422 = Object.freeze({
  acc_bell_ribbon: { file: 'assets/art/accessories/acc_bell_ribbon.webp', w: 512, h: 369 },
  acc_red_scarf: { file: 'assets/art/accessories/acc_red_scarf.webp', w: 328, h: 512 },
  acc_cherry_pin: { file: 'assets/art/accessories/acc_cherry_pin.webp', w: 327, h: 512 },
  acc_straw_hat: { file: 'assets/art/accessories/acc_straw_hat.webp', w: 512, h: 377 },
  acc_maple_brooch: { file: 'assets/art/accessories/acc_maple_brooch.webp', w: 462, h: 512 },
  acc_pompom_beanie: { file: 'assets/art/accessories/acc_pompom_beanie.webp', w: 439, h: 512 },
  acc_starlight_scarf: { file: 'assets/art/accessories/acc_starlight_scarf.webp', w: 300, h: 512 },
  acc_golden_crown: { file: 'assets/art/accessories/acc_golden_crown.webp', w: 512, h: 401 },
  acc_round_glasses: { file: 'assets/art/accessories/acc_round_glasses.webp', w: 512, h: 233 },
  acc_flower_crown: { file: 'assets/art/accessories/acc_flower_crown.webp', w: 512, h: 272 },
  acc_shoulder_cape: { file: 'assets/art/accessories/acc_shoulder_cape.webp', w: 512, h: 332 },
});

/** 슬롯 z 순서 — 등/어깨(1) → 가슴(2) → 목(3) → 눈/얼굴(4) → 머리 위(5) */
export const ACCESSORY_SLOT_Z_V422 = Object.freeze({ back: 1, chest: 3, neck: 4, face: 5, head: 6 });
export const ACCESSORY_SLOT_LABEL_V422 = Object.freeze({ head: '머리 위', face: '눈/얼굴', neck: '목', chest: '가슴', back: '등/어깨' });

/**
 * 포즈별 슬롯 기본 앵커 (스프라이트 박스 비율 기준, calico 스프라이트 실측)
 *  · happy  : 242×460 앉은 자세 — 눈 (0.36, 0.235)·(0.64, 0.205), 코 (0.50, 0.235), 턱 0.31, 목 0.37, 가슴 0.50
 *  · sleepy : 하품 앉은 자세 — 얼굴 중심 x 0.44, 눈 y 0.245, 턱 0.45
 *  · hungry : 눈 뜬 아기(2~4주) — 얼굴 중심 x 0.43, 눈 y 0.345(기울기 +16°), 목 0.52
 *  · jump/hunt/angry : 움직이는 자세 — 머리·목·몸통 중심 실측
 */
export const ACCESSORY_SLOT_BASE_V422 = Object.freeze({
  happy: Object.freeze({
    head: Object.freeze({ x: 0.50, y: 0.12, bw: 0.60, rot: 0 }),
    face: Object.freeze({ x: 0.50, y: 0.22, bw: 0.53, rot: -4 }),
    neck: Object.freeze({ x: 0.50, y: 0.37, bw: 0.44, rot: 0 }),
    chest: Object.freeze({ x: 0.50, y: 0.50, bw: 0.155, rot: 0 }),
    back: Object.freeze({ x: 0.50, y: 0.425, bw: 0.90, rot: 0 }),
  }),
  sleepy: Object.freeze({
    head: Object.freeze({ x: 0.44, y: 0.135, bw: 0.60, rot: 0 }),
    face: Object.freeze({ x: 0.44, y: 0.245, bw: 0.53, rot: -3 }),
    neck: Object.freeze({ x: 0.46, y: 0.455, bw: 0.46, rot: 0 }),
    chest: Object.freeze({ x: 0.46, y: 0.60, bw: 0.155, rot: 0 }),
    back: Object.freeze({ x: 0.46, y: 0.50, bw: 0.90, rot: 0 }),
  }),
  hungry: Object.freeze({
    head: Object.freeze({ x: 0.43, y: 0.11, bw: 0.64, rot: 6 }),
    face: Object.freeze({ x: 0.43, y: 0.345, bw: 0.52, rot: 16 }),
    neck: Object.freeze({ x: 0.44, y: 0.52, bw: 0.48, rot: 0 }),
    chest: Object.freeze({ x: 0.44, y: 0.66, bw: 0.155, rot: 0 }),
    back: Object.freeze({ x: 0.44, y: 0.58, bw: 0.88, rot: 0 }),
  }),
  jump: Object.freeze({
    head: Object.freeze({ x: 0.292, y: 0.18, bw: 0.32, rot: -10 }),
    face: Object.freeze({ x: 0.292, y: 0.427, bw: 0.16, rot: -18 }),
    neck: Object.freeze({ x: 0.33, y: 0.535, bw: 0.24, rot: 0 }),
    chest: Object.freeze({ x: 0.35, y: 0.66, bw: 0.082, rot: 0 }),
    back: Object.freeze({ x: 0.52, y: 0.52, bw: 0.38, rot: 8 }),
  }),
  hunt: Object.freeze({
    head: Object.freeze({ x: 0.82, y: 0.59, bw: 0.32, rot: -6 }),
    face: Object.freeze({ x: 0.842, y: 0.855, bw: 0.195, rot: -10 }),
    neck: Object.freeze({ x: 0.70, y: 0.735, bw: 0.19, rot: 0 }),
    chest: Object.freeze({ x: 0.73, y: 0.88, bw: 0.085, rot: 0 }),
    back: Object.freeze({ x: 0.50, y: 0.56, bw: 0.40, rot: -8 }),
  }),
  angry: Object.freeze({
    head: Object.freeze({ x: 0.21, y: 0.35, bw: 0.34, rot: -6 }),
    face: Object.freeze({ x: 0.2075, y: 0.522, bw: 0.195, rot: -12 }),
    neck: Object.freeze({ x: 0.30, y: 0.58, bw: 0.19, rot: 0 }),
    chest: Object.freeze({ x: 0.36, y: 0.74, bw: 0.085, rot: 0 }),
    back: Object.freeze({ x: 0.52, y: 0.47, bw: 0.40, rot: -6 }),
  }),
});

/**
 * 액세서리별 미세 보정 (포즈 기본 앵커 기준 상대값)
 *  · dx/dy : 박스 비율 가감 · bwMul : 기본 폭 배율 · rot : 추가 회전(도) · rotAdd: 포즈 회전에 더함
 */
export const ACCESSORY_TWEAK_V422 = Object.freeze({
  acc_bell_ribbon: { dx: 0, dy: 0.005, bwMul: 1.0 },
  acc_red_scarf: { dx: 0, dy: 0.085, bwMul: 0.92 },
  acc_cherry_pin: { dx: 0.19, dy: 0.025, bwMul: 0.40, rot: 14 },
  acc_straw_hat: { dx: 0, dy: -0.045, bwMul: 1.06 },
  acc_maple_brooch: { dx: 0, dy: 0.0, bwMul: 1.0, rot: -4 },
  acc_pompom_beanie: { dx: 0, dy: -0.075, bwMul: 0.80 },
  acc_starlight_scarf: { dx: 0, dy: 0.09, bwMul: 0.86 },
  acc_golden_crown: { dx: 0, dy: -0.058, bwMul: 0.77 },
  acc_round_glasses: { dx: 0, dy: 0, bwMul: 1.0, rot: 0 },
  acc_flower_crown: { dx: 0, dy: 0.04, bwMul: 1.07 },
  acc_shoulder_cape: { dx: 0, dy: 0.012, bwMul: 0.92 },
});

/** 품종별 가로 오프셋(박스 가로 비율) — 같은 포즈라도 스프라이트 안 고양이 중심이 조금씩 다르다 */
export const ACCESSORY_BREED_DX_V422 = Object.freeze({
  happy: Object.freeze({ calico: 0, tabby: -0.005, cheese: 0, white: 0.012, black: 0.006, tuxedo: 0.016, brown: 0.004 }),
  sleepy: Object.freeze({ calico: 0, tabby: 0.135, cheese: 0.06, white: 0.115, black: 0.19, tuxedo: 0.06, brown: -0.015 }),
  hungry: Object.freeze({ calico: 0, tabby: 0.04, cheese: 0.05, white: 0.09, black: 0.12, tuxedo: 0.04, brown: 0.10 }),
  jump: Object.freeze({}),
  hunt: Object.freeze({}),
  angry: Object.freeze({}),
});

/** 품종 오프셋을 허용하는 "얼굴 중심 기준" 보정이 필요한 자세 */
const BREED_DX_CUTS = new Set(['happy', 'sleepy', 'hungry']);

/** 엔진 품종 id → 스프라이트 접두사(품종 오프셋 표 키) */
export const BREED_ALIAS_V422 = Object.freeze({
  mackerel: 'tabby',
  brown_tabby: 'brown',
  calico: 'calico', cheese: 'cheese', tuxedo: 'tuxedo', black: 'black', white: 'white',
});
export function normalizeBreedKey(breed) {
  if (!breed) return null;
  return BREED_ALIAS_V422[breed] || breed;
}

/** 목에 두르는 긴 스카프 2종 — 가슴 브로치와 동시 착용 시 브로치를 옆으로 비켜 준다 */
export const LONG_NECK_IDS_V422 = Object.freeze(['acc_red_scarf', 'acc_starlight_scarf']);

/** 액세서리 수채화 파츠 경로 — 없으면 null */
export function accessoryArtPath(id) {
  const def = ACCESSORY_ART_V422[id];
  return def ? def.file : null;
}

export function accessoryArtDef(id) {
  return ACCESSORY_ART_V422[id] || null;
}

export function hasAccessoryArt(id) {
  return !!ACCESSORY_ART_V422[id];
}

/** 파츠 세로/가로 비율 (h/w) — label 용 */
export function accessoryArtAspect(id) {
  const d = ACCESSORY_ART_V422[id];
  return d ? d.h / d.w : 1;
}

/**
 * 슬롯·포즈·액세서리·품종을 합친 최종 배치.
 * @param {string} slot head|face|neck|chest|back
 * @param {string} cut happy|sleepy|hungry|jump|hunt|angry
 * @param {object} accessory ACCESSORIES_DATA 항목 (id 필요)
 * @param {{ breed?: string }} ctx
 * @returns {{ xFrac:number, yFrac:number, bw:number, z:number, rot:number }}
 */
export function accessoryLayoutFor(slot, cut = 'happy', accessory = null, ctx = {}) {
  const id = accessory && accessory.id;
  const pose = ACCESSORY_SLOT_BASE_V422[cut] || ACCESSORY_SLOT_BASE_V422.happy;
  const base = pose[slot] || pose.neck;
  const tw = (id && ACCESSORY_TWEAK_V422[id]) || {};
  const breed = normalizeBreedKey(ctx && ctx.breed);
  let bdx = 0;
  if (breed && BREED_DX_CUTS.has(cut)) {
    const table = ACCESSORY_BREED_DX_V422[cut] || {};
    bdx = Number(table[breed]) || 0;
  }
  let xFrac = base.x + (tw.dx || 0) + bdx;
  let yFrac = base.y + (tw.dy || 0);
  // 동시 착용 조합: 긴 목 스카프 + 가슴 브로치 → 브로치가 스카프 꼬리에 가리지 않게 가슴 오른쪽으로 비켜
  if (slot === 'chest' && ctx && ctx.hasLongScarf) {
    const sitting = cut === 'happy' || cut === 'sleepy' || cut === 'hungry';
    xFrac += sitting ? 0.105 : 0.08;
    yFrac += sitting ? 0.035 : 0.0;
  }
  const bw = base.bw * (tw.bwMul || 1);
  const rot = (base.rot || 0) + (tw.rot || 0);
  return {
    xFrac,
    yFrac,
    bw,
    z: ACCESSORY_SLOT_Z_V422[slot] || 3,
    rot,
  };
}

export default {
  ACCESSORY_ART_V422,
  ACCESSORY_SLOT_BASE_V422,
  ACCESSORY_TWEAK_V422,
  ACCESSORY_BREED_DX_V422,
  ACCESSORY_SLOT_Z_V422,
  ACCESSORY_SLOT_LABEL_V422,
  accessoryArtPath,
  accessoryArtDef,
  hasAccessoryArt,
  accessoryArtAspect,
  accessoryLayoutFor,
};
