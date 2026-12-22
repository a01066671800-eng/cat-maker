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
 * 포즈별 슬롯 기본 앵커 (스프라이트 박스 비율 기준)
 *  · bw 는 **긴 변 단위** = max(box.w, box.h) 대비 비율 (v4.2.3). 모든 스프라이트가 긴 변 460px 에 맞춰 그려져 있어
 *    품종·포즈가 달라도 같은 bw 면 같은 실제 크기가 된다. (품종별 dx/dy 는 ACCESSORY_BREED_OFFSET_V422)
 *  · happy  : 242×460 앉은 자세 — 눈 (0.34, 0.235)·(0.61, 0.205), 코 0.49, 턱 0.31, 목 0.37, 가슴 0.50
 *  · sleepy : 하품 앉은 자세 — 얼굴 중심 x 0.42, 턱 아래 목 0.46~0.52
 *  · hungry : 눈 뜬 아기(2~4주) — 얼굴 중심 x 0.41, 눈 y 0.345(기울기 +16°), 목 0.52
 *  · jump/hunt/angry : 움직이는 자세 — calico 스프라이트 실측(품종별 오프셋은 아래 표)
 */
export const ACCESSORY_SLOT_BASE_V422 = Object.freeze({
  happy: Object.freeze({
    head: Object.freeze({ x: 0.50, y: 0.12, bw: 0.326, rot: 0 }),
    face: Object.freeze({ x: 0.475, y: 0.22, bw: 0.288, rot: 0 }),
    neck: Object.freeze({ x: 0.50, y: 0.37, bw: 0.239, rot: 0 }),
    chest: Object.freeze({ x: 0.50, y: 0.50, bw: 0.084, rot: 0 }),
    back: Object.freeze({ x: 0.50, y: 0.425, bw: 0.489, rot: 0 }),
  }),
  sleepy: Object.freeze({
    head: Object.freeze({ x: 0.42, y: 0.135, bw: 0.374, rot: 0 }),
    face: Object.freeze({ x: 0.43, y: 0.2225, bw: 0.331, rot: 0 }),
    neck: Object.freeze({ x: 0.43, y: 0.46, bw: 0.287, rot: 0 }),
    chest: Object.freeze({ x: 0.43, y: 0.62, bw: 0.097, rot: 0 }),
    back: Object.freeze({ x: 0.44, y: 0.52, bw: 0.562, rot: 0 }),
  }),
  hungry: Object.freeze({
    head: Object.freeze({ x: 0.41, y: 0.11, bw: 0.440, rot: 6 }),
    face: Object.freeze({ x: 0.41, y: 0.345, bw: 0.357, rot: 0 }),
    neck: Object.freeze({ x: 0.42, y: 0.575, bw: 0.330, rot: 0 }),
    chest: Object.freeze({ x: 0.42, y: 0.71, bw: 0.107, rot: 0 }),
    back: Object.freeze({ x: 0.42, y: 0.62, bw: 0.605, rot: 0 }),
  }),
  jump: Object.freeze({
    head: Object.freeze({ x: 0.26, y: 0.30, bw: 0.205, rot: -8 }),
    face: Object.freeze({ x: 0.26, y: 0.4525, bw: 0.181, rot: 0 }),
    neck: Object.freeze({ x: 0.30, y: 0.62, bw: 0.164, rot: 0 }),
    chest: Object.freeze({ x: 0.36, y: 0.72, bw: 0.053, rot: 0 }),
    back: Object.freeze({ x: 0.46, y: 0.58, bw: 0.267, rot: 8 }),
  }),
  hunt: Object.freeze({
    head: Object.freeze({ x: 0.85, y: 0.78, bw: 0.22, rot: -4 }),
    face: Object.freeze({ x: 0.85, y: 0.85, bw: 0.194, rot: 0 }),
    neck: Object.freeze({ x: 0.80, y: 0.93, bw: 0.175, rot: 0 }),
    chest: Object.freeze({ x: 0.74, y: 0.95, bw: 0.0565, rot: 0 }),
    back: Object.freeze({ x: 0.55, y: 0.72, bw: 0.285, rot: -6 }),
  }),
  angry: Object.freeze({
    head: Object.freeze({ x: 0.145, y: 0.42, bw: 0.23, rot: -4 }),
    face: Object.freeze({ x: 0.145, y: 0.4975, bw: 0.203, rot: 0 }),
    neck: Object.freeze({ x: 0.20, y: 0.64, bw: 0.184, rot: 0 }),
    chest: Object.freeze({ x: 0.28, y: 0.74, bw: 0.059, rot: 0 }),
    back: Object.freeze({ x: 0.46, y: 0.56, bw: 0.30, rot: -4 }),
  }),
});

/** 액세서리별 미세 보정 (포즈 기본 앵커 기준 상대값) — 앉은 자세(happy) 실측 기준 */
export const ACCESSORY_TWEAK_V422 = Object.freeze({
  // v4.2.3 — 목 장식 3종을 턱 아래(목·가슴선)로 내려 입·수염·입꼬리를 가리지 않게
  acc_bell_ribbon: { dx: 0, dy: 0.08, bwMul: 1.0 },
  acc_red_scarf: { dx: 0, dy: 0.16, bwMul: 1.09 },
  // v4.2.3 — 벚꽃 핀: 오른쪽 귀 밑동 바깥털에 꽂힌 모양(좌우 반전해 줄기가 얼굴 밖으로)
  acc_cherry_pin: { dx: 0.275, dy: 0.03, bwMul: 0.4667, rot: 10, flip: true },
  // v4.2.3 — 머리 장식을 정수리 위에 뜨지 않게 내려 얹힌 느낌으로
  acc_straw_hat: { dx: 0, dy: 0.005, bwMul: 1.267 },
  acc_maple_brooch: { dx: 0, dy: 0.0, bwMul: 1.0, rot: -4 },
  acc_pompom_beanie: { dx: 0, dy: 0.01, bwMul: 1.0 },
  acc_starlight_scarf: { dx: 0, dy: 0.165, bwMul: 1.045 },
  acc_golden_crown: { dx: 0, dy: 0.015, bwMul: 0.867 },
  // v4.2.3 — 동글 안경: 두 눈 중심·콧등에 밀착(기울기 -6°는 눈매 텔트에 맞춤)
  acc_round_glasses: { dx: 0, dy: 0.005, bwMul: 0.943, rot: 0 },
  acc_flower_crown: { dx: 0, dy: 0.02, bwMul: 1.233 },
  // v4.2.3 — 노을빛 어깨 망토: 고양이 뒤에 숨지 않고 양어깨 위에 걸쳐진 앞 레이어로(칼라가 턱 아래, 자락이 양쪽 어깨 밖까지)
  acc_shoulder_cape: { dx: 0, dy: 0.075, bwMul: 0.867 },
});

/**
 * v4.2.3 — 포즈별 액세서리 보정 (기본 TWEAK 위에 포즈별로 더한다)
 *  · dx/dy/bwMul/rot 은 기본값에 더하고, x/y/bw/rotAbs 는 그 포즈의 최종 절대값으로 덮어쓴다
 *  · 움직이는 자세(jump·hunt·angry)는 스프라이트마다 머리·몸 위치가 크게 달라 포즈·품종별로 따로 잡는다
 */
export const ACCESSORY_POSE_TWEAK_V422 = Object.freeze({
  // v4.2.3 — sleepy(하품) · hungry(아기) 모두 입을 크게 벌리므로 목 장식을 턱 아래로 더 내림
  acc_bell_ribbon: Object.freeze({ sleepy: Object.freeze({ dy: 0.03 }), hungry: Object.freeze({ dy: 0.01 }) }),
  acc_red_scarf: Object.freeze({ hungry: Object.freeze({ dy: 0.03 }) }),
  acc_pompom_beanie: Object.freeze({ hungry: Object.freeze({ dy: -0.04 }), jump: Object.freeze({ dy: -0.055 }), hunt: Object.freeze({ dy: -0.09 }), angry: Object.freeze({ dy: -0.09 }) }),
  acc_cherry_pin: Object.freeze({ jump: Object.freeze({ dx: 0.06, dy: -0.02 }), hunt: Object.freeze({ dx: 0.05 }), angry: Object.freeze({ dx: 0.10, dy: 0.02 }) }),
  acc_starlight_scarf: Object.freeze({ sleepy: Object.freeze({ dy: 0.035 }), hungry: Object.freeze({ dy: 0.035 }) }),
});

/**
 * v4.2.3 — 포즈·품종별 실측 "두 눈" 지표
 *   mx,my : 두 눈 중심(스프라이트 박스 비율) · dist : 두 눈 사이 간격(긴 변 = max(w,h) 대비) · tilt : 눈매 기울기(도, +면 오른쪽 눈이 아래)
 *   ref / refBox : 그 포즈의 기준(기본 앵커가 잡힌) 품종과 스프라이트 원본 픽셀 크기
 *   → 모든 액세서리 배치는 이 눈 중심을 기준으로 품종 배율(hs = dist/refDist)만큼 확대·이동한다.
 */
export const ACCESSORY_EYE_METRICS_V423 = Object.freeze({
  happy: Object.freeze({
    ref: 'brown', refBox: Object.freeze([250, 460]),
    breeds: Object.freeze({
      calico: { mx: 0.475, my: 0.220, dist: 0.1452, tilt: -11.9 },
      tabby: { mx: 0.500, my: 0.2175, dist: 0.1520, tilt: -13.3 },
      cheese: { mx: 0.485, my: 0.215, dist: 0.1450, tilt: -11.9 },
      white: { mx: 0.5025, my: 0.2225, dist: 0.1476, tilt: 5.8 },
      black: { mx: 0.475, my: 0.225, dist: 0.1440, tilt: -12.0 },
      tuxedo: { mx: 0.480, my: 0.2225, dist: 0.1428, tilt: -10.1 },
      brown: { mx: 0.510, my: 0.2275, dist: 0.1561, tilt: -13.0 },
    }),
  }),
  sleepy: Object.freeze({
    ref: 'calico', refBox: Object.freeze([287, 460]),
    breeds: Object.freeze({
      calico: { mx: 0.430, my: 0.2225, dist: 0.1296, tilt: -15.7 },
      tabby: { mx: 0.680, my: 0.275, dist: 0.1517, tilt: 7.6 },
      cheese: { mx: 0.465, my: 0.2125, dist: 0.1500, tilt: -17.4 },
      white: { mx: 0.695, my: 0.1625, dist: 0.1200, tilt: -17.0 },
      black: { mx: 0.705, my: 0.235, dist: 0.1220, tilt: -34.8 },
      tuxedo: { mx: 0.520, my: 0.235, dist: 0.1320, tilt: -13.1 },
      brown: { mx: 0.325, my: 0.230, dist: 0.1470, tilt: -24.1 },
    }),
  }),
  hungry: Object.freeze({
    ref: 'calico', refBox: Object.freeze([316, 460]),
    breeds: Object.freeze({
      calico: { mx: 0.410, my: 0.345, dist: 0.1710, tilt: 27.9 },
      tabby: { mx: 0.400, my: 0.2275, dist: 0.1700, tilt: 15.4 },
      cheese: { mx: 0.470, my: 0.2025, dist: 0.1485, tilt: -13.6 },
      white: { mx: 0.465, my: 0.3075, dist: 0.1606, tilt: -27.8 },
      black: { mx: 0.390, my: 0.3425, dist: 0.1863, tilt: -20.4 },
      tuxedo: { mx: 0.390, my: 0.325, dist: 0.1504, tilt: 11.5 },
      brown: { mx: 0.500, my: 0.2875, dist: 0.1790, tilt: -14.5 },
    }),
  }),
  jump: Object.freeze({
    ref: 'calico', refBox: Object.freeze([460, 255]),
    breeds: Object.freeze({
      calico: { mx: 0.2625, my: 0.4525, dist: 0.0983, tilt: -14.7 },
      tabby: { mx: 0.7025, my: 0.210, dist: 0.0893, tilt: -18.0 },
      cheese: { mx: 0.675, my: 0.1925, dist: 0.1150, tilt: -7.5 },
      white: { mx: 0.285, my: 0.3625, dist: 0.1000, tilt: -2.0 },
      black: { mx: 0.2725, my: 0.4225, dist: 0.1150, tilt: -1.6 },
      tuxedo: { mx: 0.715, my: 0.295, dist: 0.1000, tilt: 0 },
      brown: { mx: 0.2725, my: 0.465, dist: 0.1158, tilt: -6.7 },
    }),
  }),
  hunt: Object.freeze({
    ref: 'calico', refBox: Object.freeze([460, 427]),
    breeds: Object.freeze({
      calico: { mx: 0.8525, my: 0.850, dist: 0.1050, tilt: -5.1 },
      tabby: { mx: 0.840, my: 0.600, dist: 0.1010, tilt: -8.5 },
      cheese: { mx: 0.2175, my: 0.6825, dist: 0.1254, tilt: 4.4 },
      white: { mx: 0.350, my: 0.8325, dist: 0.1348, tilt: 2.0 },
      black: { mx: 0.340, my: 0.845, dist: 0.1500, tilt: 0 },
      tuxedo: { mx: 0.660, my: 0.755, dist: 0.1500, tilt: 0 },
      brown: { mx: 0.295, my: 0.790, dist: 0.1300, tilt: 3.7 },
    }),
  }),
  angry: Object.freeze({
    ref: 'calico', refBox: Object.freeze([460, 432]),
    breeds: Object.freeze({
      calico: { mx: 0.1575, my: 0.5225, dist: 0.1150, tilt: -1.0 },
      tabby: { mx: 0.225, my: 0.3075, dist: 0.1410, tilt: -6.0 },
      cheese: { mx: 0.2125, my: 0.375, dist: 0.1390, tilt: -8.3 },
      white: { mx: 0.3025, my: 0.500, dist: 0.1160, tilt: -8.7 },
      black: { mx: 0.2625, my: 0.545, dist: 0.1130, tilt: 0 },
      tuxedo: { mx: 0.3125, my: 0.435, dist: 0.1180, tilt: 0 },
      brown: { mx: 0.290, my: 0.470, dist: 0.1200, tilt: -4.8 },
    }),
  }),
});

/**
 * v4.2.3 — 움직이는 자세(jump·hunt·angry)의 품종별 몸 앵커 (박스 비율, 절대값)
 *   head : 머리 위(모자·왕관·화관이 얹히는 자리) · neck : 목(목도리·리본이 감기는 자리, 턱 아래)
 *   chest: 가슴(브로치) · back : 등·어깨(망토가 걸치는 몸통 중심)
 *   크기는 ACCESSORY_EYE_METRICS_V423 의 눈 간격 배율(hs)을 그대로 따라간다.
 */
export const ACCESSORY_ACTION_ANCHORS_V423 = Object.freeze({
  jump: Object.freeze({
    calico: { head: { x: 0.24, y: 0.30 }, neck: { x: 0.34, y: 0.60 }, chest: { x: 0.46, y: 0.62 }, back: { x: 0.50, y: 0.58 } },
    tabby: { head: { x: 0.67, y: 0.15 }, neck: { x: 0.66, y: 0.52 }, chest: { x: 0.63, y: 0.56 }, back: { x: 0.48, y: 0.46 } },
    cheese: { head: { x: 0.63, y: 0.13 }, neck: { x: 0.62, y: 0.50 }, chest: { x: 0.60, y: 0.55 }, back: { x: 0.42, y: 0.46 } },
    white: { head: { x: 0.27, y: 0.25 }, neck: { x: 0.33, y: 0.52 }, chest: { x: 0.42, y: 0.55 }, back: { x: 0.52, y: 0.48 } },
    black: { head: { x: 0.26, y: 0.30 }, neck: { x: 0.35, y: 0.56 }, chest: { x: 0.45, y: 0.59 }, back: { x: 0.55, y: 0.52 } },
    tuxedo: { head: { x: 0.69, y: 0.20 }, neck: { x: 0.69, y: 0.48 }, chest: { x: 0.62, y: 0.56 }, back: { x: 0.45, y: 0.50 } },
    brown: { head: { x: 0.26, y: 0.33 }, neck: { x: 0.35, y: 0.62 }, chest: { x: 0.48, y: 0.61 }, back: { x: 0.55, y: 0.56 } },
  }),
  hunt: Object.freeze({
    calico: { head: { x: 0.84, y: 0.72 }, neck: { x: 0.74, y: 0.84 }, chest: { x: 0.66, y: 0.82 }, back: { x: 0.50, y: 0.58 } },
    tabby: { head: { x: 0.82, y: 0.42 }, neck: { x: 0.76, y: 0.74 }, chest: { x: 0.66, y: 0.74 }, back: { x: 0.45, y: 0.40 } },
    cheese: { head: { x: 0.24, y: 0.50 }, neck: { x: 0.32, y: 0.82 }, chest: { x: 0.44, y: 0.78 }, back: { x: 0.58, y: 0.50 } },
    white: { head: { x: 0.37, y: 0.68 }, neck: { x: 0.42, y: 0.90 }, chest: { x: 0.50, y: 0.86 }, back: { x: 0.60, y: 0.52 } },
    black: { head: { x: 0.34, y: 0.68 }, neck: { x: 0.42, y: 0.88 }, chest: { x: 0.50, y: 0.84 }, back: { x: 0.58, y: 0.48 } },
    tuxedo: { head: { x: 0.64, y: 0.60 }, neck: { x: 0.56, y: 0.84 }, chest: { x: 0.50, y: 0.80 }, back: { x: 0.42, y: 0.45 } },
    brown: { head: { x: 0.32, y: 0.62 }, neck: { x: 0.40, y: 0.86 }, chest: { x: 0.50, y: 0.82 }, back: { x: 0.55, y: 0.45 } },
  }),
  angry: Object.freeze({
    calico: { head: { x: 0.17, y: 0.44 }, neck: { x: 0.21, y: 0.82 }, chest: { x: 0.30, y: 0.78 }, back: { x: 0.46, y: 0.50 } },
    tabby: { head: { x: 0.22, y: 0.20 }, neck: { x: 0.22, y: 0.65 }, chest: { x: 0.30, y: 0.62 }, back: { x: 0.50, y: 0.38 } },
    cheese: { head: { x: 0.21, y: 0.27 }, neck: { x: 0.20, y: 0.70 }, chest: { x: 0.30, y: 0.66 }, back: { x: 0.52, y: 0.42 } },
    white: { head: { x: 0.31, y: 0.41 }, neck: { x: 0.31, y: 0.83 }, chest: { x: 0.38, y: 0.76 }, back: { x: 0.52, y: 0.48 } },
    black: { head: { x: 0.26, y: 0.45 }, neck: { x: 0.26, y: 0.85 }, chest: { x: 0.34, y: 0.78 }, back: { x: 0.52, y: 0.48 } },
    tuxedo: { head: { x: 0.31, y: 0.36 }, neck: { x: 0.31, y: 0.75 }, chest: { x: 0.38, y: 0.70 }, back: { x: 0.52, y: 0.44 } },
    brown: { head: { x: 0.29, y: 0.38 }, neck: { x: 0.31, y: 0.77 }, chest: { x: 0.38, y: 0.72 }, back: { x: 0.50, y: 0.45 } },
  }),
});

/** 하위 호환 — v4.2.2 품종별 가로 오프셋 표 (happy/sleepy/hungry) */
export const ACCESSORY_BREED_DX_V422 = Object.freeze({
  happy: Object.freeze({ calico: 0, tabby: -0.005, cheese: 0, white: 0.012, black: 0.006, tuxedo: 0.016, brown: 0.004 }),
  sleepy: Object.freeze({ calico: 0, tabby: 0.24, cheese: 0.04, white: 0.25, black: 0.27, tuxedo: 0.09, brown: -0.09 }),
  hungry: Object.freeze({ calico: 0, tabby: 0.12, cheese: -0.02, white: 0.06, black: 0.15, tuxedo: 0.06, brown: 0.09 }),
  jump: Object.freeze({}),
  hunt: Object.freeze({}),
  angry: Object.freeze({}),
});

/** v4.2.3 — 눈/얼굴(안경) 슬롯 전용 품종 가로 오프셋(두 눈 중심 실측 기준) */
export const ACCESSORY_BREED_FACE_DX_V422 = Object.freeze({
  happy: Object.freeze({ calico: 0, brown: 0.035, white: 0.0275, black: 0, tabby: 0.025, tuxedo: 0.005, cheese: 0.01 }),
});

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
 * @param {{ breed?: string, hasLongScarf?: boolean }} ctx
 * @returns {{ xFrac:number, yFrac:number, bw:number, z:number, rot:number, flip:boolean }}
 */
export function accessoryLayoutFor(slot, cut = 'happy', accessory = null, ctx = {}) {
  const id = accessory && accessory.id;
  const cm = ACCESSORY_EYE_METRICS_V423[cut] || ACCESSORY_EYE_METRICS_V423.happy;
  const pose = ACCESSORY_SLOT_BASE_V422[cut] || ACCESSORY_SLOT_BASE_V422.happy;
  const base = pose[slot] || pose.neck;
  const tw = (id && ACCESSORY_TWEAK_V422[id]) || {};
  const ptAll = (id && ACCESSORY_POSE_TWEAK_V422[id] && ACCESSORY_POSE_TWEAK_V422[id][cut]) || {};
  const breed = normalizeBreedKey(ctx && ctx.breed) || cm.ref;
  const pt = Object.assign({}, ptAll, (ptAll.byBreed && ptAll.byBreed[breed]) || {});
  const refEm = cm.breeds[cm.ref];
  const em = cm.breeds[breed] || refEm;
  const hs = em.dist / refEm.dist;
  const box = ctx && ctx.box;
  const bw0 = box && box.w ? Math.max(1, box.w) : cm.refBox[0];
  const bh0 = box && box.h ? Math.max(1, box.h) : cm.refBox[1];
  const unit = Math.max(bw0, bh0);
  const ax = bw0 / unit, ay = bh0 / unit;
  const refUnit = Math.max(cm.refBox[0], cm.refBox[1]);
  const axRef = cm.refBox[0] / refUnit, ayRef = cm.refBox[1] / refUnit;
  const z = ACCESSORY_SLOT_Z_V422[slot] || 3;
  const flip = pt.flip != null ? !!pt.flip : !!tw.flip;

  if (slot === 'face') {
    // 안경류 — 두 눈 중심(mx,my)에 맞추고 눈매 기울기(tilt)를 그대로 따른다
    let xFrac = em.mx + ((tw.dx || 0) + (pt.dx || 0)) * (axRef / ax);
    let yFrac = em.my + ((tw.dy || 0) + (pt.dy || 0)) * (ayRef / ay);
    if (pt.x != null) xFrac = pt.x;
    if (pt.y != null) yFrac = pt.y;
    let bw = base.bw * (tw.bwMul || 1) * (pt.bwMul || 1) * hs;
    if (pt.bw != null) bw = pt.bw * hs;
    let rot = em.tilt * (tw.tiltK != null ? tw.tiltK : 1) + (tw.rot || 0) + (pt.rot || 0);
    if (pt.rotAbs != null) rot = pt.rotAbs;
    return { xFrac, yFrac, bw, z, rot, flip };
  }

  const act = ACCESSORY_ACTION_ANCHORS_V423[cut] && ACCESSORY_ACTION_ANCHORS_V423[cut][breed];
  let xFrac, yFrac, rot;
  if (act && act[slot]) {
    // 움직이는 자세 — 품종별 실측 몸 앵커 + 포즈별 미세 보정(액션용)
    const a = act[slot];
    xFrac = a.x + (pt.dx || 0);
    yFrac = a.y + (pt.dy || 0);
    if (pt.x != null) xFrac = pt.x;
    if (pt.y != null) yFrac = pt.y;
    rot = (a.rot || 0) + (pt.rot || 0);
    if (pt.rotAbs != null) rot = pt.rotAbs;
  } else {
    let bx = base.x + (tw.dx || 0) + (pt.dx || 0);
    let by = base.y + (tw.dy || 0) + (pt.dy || 0);
    // 동시 착용 조합: 긴 목 스카프 + 가슴 브로치 → 브로치가 스카프에 가리지 않게 가슴 오른쪽(망토 자락 위)으로 비켜
    if (slot === 'chest' && ctx && ctx.hasLongScarf) {
      const sitting = cut === 'happy' || cut === 'sleepy' || cut === 'hungry';
      bx += sitting ? 0.19 : 0.08;
      by += sitting ? 0.02 : 0.0;
    }
    // 긴 변(unit) 공간에서 기준 눈 중심 → 이 품종의 눈 중심으로 hs 배율 이동
    const ux = em.mx * ax + (bx - refEm.mx) * axRef * hs;
    const uy = em.my * ay + (by - refEm.my) * ayRef * hs;
    xFrac = ux / ax;
    yFrac = uy / ay;
    if (pt.x != null) xFrac = pt.x;
    if (pt.y != null) yFrac = pt.y;
    rot = (base.rot || 0) + (tw.rot || 0) + (pt.rot || 0);
    if (pt.rotAbs != null) rot = pt.rotAbs;
  }
  let bw = base.bw * (tw.bwMul || 1) * (pt.bwMul || 1) * hs;
  if (pt.bw != null) bw = pt.bw * hs;
  return { xFrac, yFrac, bw, z, rot, flip };
}

export default {
  ACCESSORY_ART_V422,
  ACCESSORY_SLOT_BASE_V422,
  ACCESSORY_TWEAK_V422,
  ACCESSORY_EYE_METRICS_V423,
  ACCESSORY_ACTION_ANCHORS_V423,
  ACCESSORY_POSE_TWEAK_V422,
  ACCESSORY_BREED_DX_V422,
  ACCESSORY_BREED_FACE_DX_V422,
  ACCESSORY_SLOT_Z_V422,
  ACCESSORY_SLOT_LABEL_V422,
  accessoryArtPath,
  accessoryArtDef,
  hasAccessoryArt,
  accessoryArtAspect,
  accessoryLayoutFor,
};
