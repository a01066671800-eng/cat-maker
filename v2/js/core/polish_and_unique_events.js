// 〈길냥이 메이커 2.0〉 v2.6 P1 — 문구/오타 정규화 · 토스트 상단 안전 영역 · 회차 내 사건 중복 방지
// (대선(@daeseon9) 님 비서 모듈 원문을 v2_rebuild 텍스트·상태 구조에 맞춰 적용)
//
//  1) 영문 스탯 키(stamina 등) 노출 · "건너뛰여요" 오타 · "수의사 선생님네가/할머니네가" 띄어쓰기 깨짐 전수 치환
//  2) 토스트를 상단 안전 영역 + pointer-events: none 으로 두어 건너뛰기/선택지 버튼을 가리지 않는다
//  3) 회차별 state.usedEventIds 로 같은 사건(숨은 보물 유리구슬 등) 재등장을 막고,
//     풀의 모든 사건을 소진했을 때만 변형 선택지(variantMode)로 순환을 허용한다

/* =========================================================================
 * 1) 문구 / 오타 / 띄어쓰기 전수 정규화
 * ========================================================================= */

const REGEX_REPLACEMENTS = [
  // 영문 스탯 키 노출 방지 — "체력(stamina)" → "체력", 단독 영문 키도 한글로
  [/체력\s*\(\s*stamina\s*\)/gi, '체력'],
  [/순종도\s*\(\s*obedience\s*\)/gi, '순응'],
  [/순응도?\s*\(\s*obedience\s*\)/gi, '순응'],
  [/야생성\s*\(\s*wild\s*\)/gi, '야생'],
  [/호기심\s*\(\s*curiosity\s*\)/gi, '호기심'],
  [/기분\s*\(\s*mood\s*\)/gi, '기분'],
  [/유대감?\s*\(\s*bond\s*\)/gi, '유대감'],
  [/\bstamina\b/gi, '체력'],
  [/\bobedience\b/gi, '순응'],
  [/\bcuriosity\b/gi, '호기심'],
  [/\bbond\b/gi, '유대감'],
  [/\bwild\b/gi, '야생'],

  // 오타 치환
  [/건너\s*뛰여요/g, '건너뛰어요'],
  [/건너뛰여/g, '건너뛰어'],
  [/건너\s*뛰기/g, '건너뛰기'],
  [/됬/g, '됐'],
  [/햇어요/g, '했어요'],
  [/갯수/g, '개수'],
  [/엽젼/g, '엽전'],
  [/행돌력/g, '행동력'],

  // 띄어쓰기·조사 깨짐 교정
  [/수의사\s*선생님네가/g, '수의사 선생님 댁에'],
  [/수의사선생님/g, '수의사 선생님'],
  [/할머니네가/g, '할머니 댁에'],
  [/할머니네집/g, '할머니 댁'],
  [/아저씨네가/g, '아저씨 댁에'],
  [/이웃집네가/g, '이웃집에'],

  // v2 화폐 단위 혼용 (골드/원 표기 → 엽전)
  [/(\d+)\s*G\b/g, '$1엽전'],
  [/골드를/g, '엽전을'],
  [/골드\s*\+\s*(\d+)/g, '엽전 +$1'],
];

/** 게임 텍스트 정규화 — 영문 스탯 키·오타·띄어쓰기 깨짐을 한 곳에서 치환 */
export function polishGameText(input = '') {
  if (input == null) return '';
  let text = String(input);
  for (const [pattern, replacement] of REGEX_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/[ \t]{2,}/g, ' ').replace(/^ | $/g, '');
}

/** 장면(사건·서사) 텍스트 묶음 정규화 */
export function polishSceneTexts(scene = {}) {
  const out = { ...scene };
  if (out.title) out.title = polishGameText(out.title);
  if (out.body) out.body = polishGameText(out.body);
  if (out.text) out.text = polishGameText(out.text);
  if (out.description) out.description = polishGameText(out.description);
  if (out.reply) out.reply = polishGameText(out.reply);
  if (Array.isArray(out.choices)) {
    out.choices = out.choices.map((c) => ({
      ...c,
      label: polishGameText(c.label || ''),
      reply: c.reply ? polishGameText(c.reply) : c.reply,
      resultText: c.resultText ? polishGameText(c.resultText) : c.resultText,
    }));
  }
  return out;
}

/* =========================================================================
 * 2) 토스트 상단 안전 영역 & pointer-events: none 레이어 규칙
 * ========================================================================= */

export const TOAST_SAFE_AREA_CSS = `
.catmaker-toast-layer,
#toast {
  position: fixed;
  top: max(12px, env(safe-area-inset-top, 12px));
  left: 50%;
  transform: translateX(-50%);
  width: min(92vw, 360px);
  text-align: center;
  z-index: 900;
  pointer-events: none !important;
}
.catmaker-toast-item,
#toast {
  pointer-events: none !important;
  user-select: none;
}
`;

export function injectToastSafeAreaStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || doc.getElementById('catmaker-toast-safe-style')) return;
  const style = doc.createElement('style');
  style.id = 'catmaker-toast-safe-style';
  style.textContent = TOAST_SAFE_AREA_CSS;
  doc.head.appendChild(style);
}

/** v2.6 — 토스트를 상단 안전 영역에 띄우고 버튼 클릭을 막지 않는다 (기본 #toast 사용) */
export function showSafeToast(rawMessage, { durationMs = 2000, doc = typeof document !== 'undefined' ? document : null } = {}) {
  if (!doc) return null;
  injectToastSafeAreaStyles(doc);
  const node = doc.getElementById('toast');
  if (node) {
    node.textContent = polishGameText(rawMessage);
    node.classList.add('show');
    clearTimeout(showSafeToast._timer);
    showSafeToast._timer = setTimeout(() => node.classList.remove('show'), durationMs);
    return node;
  }
  return null;
}

/* =========================================================================
 * 3) 회차 내 사건 중복 금지 (usedEventIds 추적 & 전량 소진 시에만 변형 허용)
 * ========================================================================= */

export function ensureRunEventTracker(state) {
  if (!state) return [];
  if (!Array.isArray(state.usedEventIds)) state.usedEventIds = [];
  return state.usedEventIds;
}

export function resetRunEventTracker(state) {
  if (state) state.usedEventIds = [];
  return [];
}

export function markEventUsed(state, eventId) {
  if (!state || !eventId) return;
  const used = ensureRunEventTracker(state);
  if (!used.includes(eventId)) used.push(eventId);
}

export function isEventUsed(state, eventId) {
  return ensureRunEventTracker(state).includes(eventId);
}

/** 변형 선택지 — 원래 선택지를 살짝 비틀어 '처음 보는' 2지선다로 다시 보여 준다 */
export function buildVariantScene(ev) {
  const base = Array.isArray(ev.choices) && ev.choices.length ? ev.choices : [{ label: '가만히 지켜본다', statDelta: { bond: 1 }, reply: '조용히 곁을 지켰다.' }];
  const variantChoices = (Array.isArray(ev.variantChoices) && ev.variantChoices.length
    ? ev.variantChoices
    : base.slice(0, 2).map((c, idx) => ({
        ...c,
        label: idx === 0 ? `새로운 방법으로 살펴보기 (${c.label || '살펴보기'})` : '조용히 지나치기',
      }))
  ).slice(0, 2);
  return {
    ...ev,
    title: polishGameText(ev.variantTitle || `${ev.title} (새로운 시선)`),
    choices: variantChoices,
    variantMode: true,
  };
}

/**
 * 한 회차 내 동일 사건 중복 등장 원천 차단
 *  · 미사용 사건이 1개라도 남아 있으면 반드시 미사용 사건만 추출
 *  · 풀의 모든 사건을 1회씩 다 본 경우에만 변형 선택지(variantMode)로 재등장 허용
 */
export function pickUniqueEvent(pool = [], state = {}, rng = Math.random) {
  if (!Array.isArray(pool) || pool.length === 0) return null;
  const used = ensureRunEventTracker(state);
  const unused = pool.filter((evt) => evt && evt.id && !used.includes(evt.id));
  if (unused.length > 0) {
    const picked = unused[Math.floor(rng() * unused.length)];
    markEventUsed(state, picked.id);
    return polishSceneTexts({ ...picked, variantMode: false });
  }
  const fallback = pool[Math.floor(rng() * pool.length)];
  return polishSceneTexts(buildVariantScene(fallback));
}

export default {
  polishGameText,
  polishSceneTexts,
  TOAST_SAFE_AREA_CSS,
  injectToastSafeAreaStyles,
  showSafeToast,
  ensureRunEventTracker,
  resetRunEventTracker,
  markEventUsed,
  isEventUsed,
  buildVariantScene,
  pickUniqueEvent,
};
