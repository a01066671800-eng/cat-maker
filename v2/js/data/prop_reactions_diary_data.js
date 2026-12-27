// prop_reactions_diary_data.js — 소품 반응 18종 + 고양이 일기 템플릿 30종 (대선(@daeseon9)님 비서 모듈 원문)
// prop_reactions_and_diary_data.js
// 아지트 새 소품 6종 특별 반응 18종 + 주간 결산 고양이 시점 일기장 템플릿 30종

export const PROP_REACTIONS_EXTRA = {
  // 1. 무드등
  mood_lamp: [
    '은은한 노란 불빛 아래 웅크리니 눈꺼풀이 스르르 감기는 모양이다…',
    '불빛에 비친 그림자가 커다랗다! 혹시 사실은 호랑이인지 궁금해하는 눈치다.',
    '어두운 밤도 이 조명이 켜져 있으면 하나도 무섭지 않은 모양이다.',
  ],
  // 2. 2단 나무 전망대
  cat_tower_2tier: [
    '높은 곳에 올라오니 골목 지붕이 한눈에 다 보인다! 여기가 왕좌라는 눈치다.',
    '1단에서 기지개 켜고, 2단에서 낮잠을 자는 모양이다! 오늘 동선이 완벽하다는 눈치다.',
    '후다닥 오르락내리락! 이 정도 점프쯤은 식은 죽 먹기라는 듯하다.',
  ],
  // 3. 체크 방석
  check_cushion: [
    '폭신폭신… 이 체크무늬 방석은 제 엉덩이를 위해 만들어진 게 분명하다는 눈치다.',
    '꾹꾹이 하기에 딱 좋은 탄력인 모양이다! 5분만 더 누르다가 잠들 것 같다.',
    '방석에 자기 털을 조금 묻혀 둬야 진짜 제 구역이 완성된다고 여기는 모양이다!',
  ],
  // 4. 물레 급수기
  water_fountain: [
    '졸졸졸 흐르는 물소리가 신기한 모양이다! 앞발로 살짝 건드려 봐도 될지 궁금해한다.',
    '고여 있는 물보다 훨씬 시원하고 달콤한 모양이다! 꿀꺽꿀꺽!',
    '물방울이 동글동글 튀는 걸 구경하다 보니 시간 가는 줄 모르는 모양이다.',
  ],
  // 5. 캣그라스
  cat_grass: [
    '아삭아삭! 신선한 풀 내음이 입안 가득 퍼진다. 뱃속이 편안해지는 기분인 모양이다!',
    '살랑거리는 풀잎을 보고 있으면 괜히 코를 파묻고 싶어지는 모양이다.',
    '골목 어귀 화분 주인이 정성껏 키워 준 샐러드인 모양이다! 오늘치 비타민 충전을 마친 눈치다!',
  ],
  // 6. 놋쇠 풍경
  brass_windchime: [
    '딸랑~ 바람이 불 때마다 맑은 소리가 나서 귀가 쫑긋거리는 모양이다!',
    '이 반짝이는 종을 톡 치면 찻집 주인이 바로 나와 보려나 싶은 눈치다! 딸랑!',
    '은은한 놋쇠 소리를 듣고 있으면 골목 밖 소음도 잠시 잊히는 모양이다.',
  ],
};

export const CAT_DIARY_TEMPLATES = [
  // 1~10: 일상 · 돌봄 · 유대
  { id: 'diary_01', tag: 'bond', text: '{week}주차: 찻집 주인이 턱밑을 긁어 주는 손길이 꽤 익숙해진 모양이다. 그새 골골송이 절로 흘러나왔다.' },
  { id: 'diary_02', tag: 'care', text: '{week}주차: 오늘 밥그릇이 아주 깨끗하게 비워졌다. 맛있는 밥을 챙겨 주는 골목 이웃이 있어서 다행인 모양이다.' },
  { id: 'diary_03', tag: 'rest', text: '{week}주차: 아지트 햇볕 아래서 한참을 뒹굴거렸다. 아무 걱정 없이 눈을 붙일 수 있는 게 제일 좋은 모양이다.' },
  { id: 'diary_04', tag: 'bond', text: '{week}주차: 골목 어귀를 지나던 발걸음이 아지트 앞에 멈출 때마다 그 냄새부터 맡게 된다. 이상하게 안심이 되는 모양이다.' },
  { id: 'diary_05', tag: 'grooming', text: '{week}주차: 골목 이웃이 빗질을 해 줘서 엉킨 털이 싹 풀렸다. 조금 쑥스럽지만 기분은 최고인 모양이다!' },
  { id: 'diary_06', tag: 'curiosity', text: '{week}주차: 지붕 위로 날아가는 참새를 보며 한참 채터링을 했다. 언젠간 꼭 잡을 수 있을 거라 여기는 모양이다.' },
  { id: 'diary_07', tag: 'wild', text: '{week}주차: 골목 끝까지 달려갔다 왔더니 발바닥이 묵직하다. 체력이 나날이 단단해지는 느낌인 모양이다!' },
  { id: 'diary_08', tag: 'obedience', text: '{week}주차: 예전 같으면 경계했을 소리에도 오늘은 차분하게 기다렸다. 골목 이웃이 칭찬해 줘서 뿌듯했던 모양이다.' },
  { id: 'diary_09', tag: 'economy', text: '{week}주차: 상점 주머니에 엽전이 제법 쌓였다. 다음엔 어떤 근사한 간식을 사 달라고 조를지 고민 중인 모양이다.' },
  { id: 'diary_10', tag: 'mood', text: '{week}주차: 오늘은 유독 기분이 가벼웠는지 꼬리를 물음표 모양으로 세우고 하루 종일 돌아다녔다.' },

  // 11~20: 계절 · 날씨 · 탐험
  { id: 'diary_11', tag: 'spring', text: '{week}주차: 바람에 꽃내음이 섞여 들어온다. 코끝이 간질간질한 걸 보니 완연한 봄인 모양이다.' },
  { id: 'diary_12', tag: 'summer', text: '{week}주차: 날이 더워져서 시원한 바닥을 찾아 배를 깔고 누웠다. 물그릇이 가득 차 있어서 다행인 모양이다.' },
  { id: 'diary_13', tag: 'autumn', text: '{week}주차: 낙엽이 바스락거리는 소리가 재밌어서 몇 번이나 밟고 뛰어다녔다. 가을 냄새가 좋은 모양이다.' },
  { id: 'diary_14', tag: 'winter', text: '{week}주차: 바깥 공기가 꽤 차가워졌지만 아지트 안은 포근하다. {prop} 덕분에 이 겨울이 제일 따뜻한 모양이다.' },
  { id: 'diary_15', tag: 'explore', text: '{week}주차: 시장 골목에서 고소한 생선 냄새를 맡았다. 사장님이 오늘도 반갑게 인사를 건네 주셨다.' },
  { id: 'diary_16', tag: 'explore', text: '{week}주차: 편의점 자동문 앞에서 잠깐 몸을 녹였다. 밤늦게도 불이 켜져 있는 따뜻한 곳인 모양이다.' },
  { id: 'diary_17', tag: 'explore', text: '{week}주차: 동물병원 앞을 지나가다 원장님과 눈이 마주쳤다. 주사는 무섭지만 원장님 손길은 다정한 모양이다.' },
  { id: 'diary_18', tag: 'explore', text: '{week}주차: 놀이터에서 꼬마 친구들과 한바탕 뛰어놀았다. 가끔은 시끄럽지만 다들 꽤 좋아하는 모양이다.' },
  { id: 'diary_19', tag: 'weather', text: '{week}주차: 비가 부슬부슬 내려서 처마 끝 빗방울만 구경했다. 비 오는 날의 낮잠은 유독 달콤한 모양이다.' },
  { id: 'diary_20', tag: 'minigame', text: '{week}주차: 골목 친구와 함께한 놀이가 너무 신나서 펄쩍펄쩍 뛰었다. 다음 주에는 기록을 더 깨 보고 싶은 모양이다!' },

  // 21~30: 소품 · 성장 · 감성 회고
  { id: 'diary_21', tag: 'prop', text: '{week}주차: 아지트에 놓인 소품들을 하나씩 건드려 보았다. 이 작은 쉼터가 점점 진짜 제 자리 같아지는 모양이다.' },
  { id: 'diary_22', tag: 'health', text: '{week}주차: 이번 주는 체력 관리가 잘 돼서 하루 종일 눈이 반짝반짝하다. 튼튼한 게 최고라는 모양이다!' },
  { id: 'diary_23', tag: 'tired', text: '{week}주차: 조금 무리했는지 하품이 자꾸 나온다. 다음 주에는 무리하지 말고 푹 쉬어야겠다는 눈치다.' },
  { id: 'diary_24', tag: 'growth', text: '{week}주차: 돌확 물에 비친 자기 모습을 보니 처음 골목에 왔을 때보다 털에 윤기가 도는 것 같다.' },
  { id: 'diary_25', tag: 'night', text: '{week}주차: 모두가 잠든 밤, 조용히 아지트를 순찰했다. 오늘도 이 구역은 평화로운 모양이다.' },
  { id: 'diary_26', tag: 'event', text: '{week}주차: 예상치 못한 사건이 있었지만 골목 친구와 함께라서 무사히 넘겼다. 역시 둘이면 든든한 모양이다.' },
  { id: 'diary_27', tag: 'quest', text: '{week}주차: 이번 주 목표를 멋지게 해냈다! 정산 때 받을 보상이 벌써부터 기대되는 눈치다.' },
  { id: 'diary_28', tag: 'memory', text: '{week}주차: 처음 만났을 때의 어색함은 이제 온데간데없다. 함께 보낸 계절이 벌써 이만큼이나 쌓인 모양이다.' },
  { id: 'diary_29', tag: 'dream', text: '{week}주차: 꿈속에서 끝없이 펼쳐진 참치캔 언덕을 달렸다. 깨고 나니 아쉬워서 입맛을 다시는 모양이다.' },
  { id: 'diary_30', tag: 'bond', text: '{week}주차: 내일은 또 어떤 하루가 기다리고 있을지 궁금해하는 눈치다. 골목 어디라도 재밌을 것 같다♥' },

  // 31~36: v4.3.2 — 겨울·배치 소품 반영 일기 (48~52주 동일 문구 방지 + 실제 놓인 소품 이름)
  { id: 'diary_31', tag: 'winter', text: '{week}주차: 아침마다 유리창에 김이 서린다. {prop} 곁에 몸을 둥글게 말고 한참을 뒹굴었다.' },
  { id: 'diary_32', tag: 'winter', text: '{week}주차: 눈발이 사납게 불던 밤, {prop}에서 꾹꾹이 삼매경에 빠졌다. 파고들수록 따뜻한 모양이다.' },
  { id: 'diary_33', tag: 'winter', text: '{week}주차: 발끝이 시린 날에도 아지트 안은 봄처럼 따뜻하다. {prop} 앞에서 기지개를 쭉 켰다.' },
  { id: 'diary_34', tag: 'winter', text: '{week}주차: 겨울 밤은 유난히 길다. {prop}에 턱을 얹고 골목 불빛을 세다가 스르르 잠들었다.' },
  { id: 'diary_35', tag: 'prop', text: '{week}주차: 아지트에 놓인 {prop} 앞을 하루 종일 톡톡 건드려 보았다. 제 자리가 점점 더 아늑해지는 모양이다.' },
  { id: 'diary_36', tag: 'prop', text: '{week}주차: 오늘의 최애 자리는 {prop} 앞인 모양이다! 꾹꾹이 한 판 하고 곤히 잤다.' },
];

/** v4.4 — 일기 중복 판정용: '[40주차] ...' / '40주차: ...' 접두사를 떼고 본문만 남긴다 */
export function stripDiaryWeekPrefix(text) {
  return String(text || '').replace(/^\s*(?:\[\s*)?\d+\s*주차(?:\s*\])?\s*[:.\-]?\s*/, '').trim();
}

// v4.9 — 받침 유무로 조사 자동 선택 (diary_35 의 `{prop}을(를)` 미치환 표기 제거)
function hasBatchimDiary(word) {
  const s = String(word || '').replace(/["'”’」』)\]]+\s*$/, '').trim();
  if (!s) return false;
  const c = s.charCodeAt(s.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return false;
  return (c - 0xac00) % 28 !== 0;
}

function fillDiaryText(template, week, propsPool = []) {
  const pool = Array.isArray(propsPool) && propsPool.length ? propsPool : ['담요 방석'];
  const prop = pool[Math.abs(Number(week) || 1) % pool.length];
  const withParticle = String(template || '')
    .replace(/\{prop\}을\(를\)/g, `${prop}${hasBatchimDiary(prop) ? '을' : '를'}`)
    .replace(/\{prop\}이\(가\)/g, `${prop}${hasBatchimDiary(prop) ? '이' : '가'}`)
    .replace(/\{prop\}은\(는\)/g, `${prop}${hasBatchimDiary(prop) ? '은' : '는'}`)
    .replace(/\{prop\}과\(와\)/g, `${prop}${hasBatchimDiary(prop) ? '과' : '와'}`);
  return withParticle.replaceAll('{week}', String(week)).replaceAll('{prop}', prop);
}

/**
 * 주간 결산 상태에 맞춰 고양이 일기 한 줄을 생성합니다.
 * v4.4 — 중복 회피를 '주차 접두사를 뗀 본문'과 '템플릿 id' 두 축으로 판정한다.
 *        (v4.3.2 는 '{week}주차:' 가 붙은 완성 문장을 비교해 주차가 다르면 항상 불일치 → 회피 필터가 무력했음)
 */
export function pickWeeklyCatDiaryEntry({
  week = 1,
  season = 'spring',
  tagHint = null,
  recentTexts = [],
  recentTemplateIds = [],
  placedProps = [],
} = {}) {
  let pool = tagHint
    ? CAT_DIARY_TEMPLATES.filter((t) => t.tag === tagHint || t.tag === season)
    : CAT_DIARY_TEMPLATES.slice();
  // v4.4 — 최근 6주 회피(6장)를 감안해 계절 후보가 8종 미만이면(겨울 5종 등) 일상·소품 태그를 함께 풀에 넣는다
  if (pool.length < 8) {
    const extraTags = ['rest', 'bond', 'prop', 'care', 'growth', 'night', 'mood', 'curiosity', 'explore', 'weather', 'health', 'memory', 'event', 'quest', 'dream'];
    pool = CAT_DIARY_TEMPLATES.filter((t) => t.tag === tagHint || t.tag === season || extraTags.includes(t.tag));
  }
  const recentIds = new Set((Array.isArray(recentTemplateIds) ? recentTemplateIds : []).filter(Boolean));
  const recentBodies = new Set(
    (Array.isArray(recentTexts) ? recentTexts : [])
      .map((t) => stripDiaryWeekPrefix(t))
      .filter(Boolean)
  );
  const isFresh = (t) => {
    if (recentIds.has(t.id)) return false;
    const body = stripDiaryWeekPrefix(fillDiaryText(t.text, week, placedProps));
    return !recentBodies.has(body);
  };
  let candidates = pool.filter(isFresh);
  if (!candidates.length) candidates = pool.filter((t) => !recentIds.has(t.id));
  if (!candidates.length) candidates = pool.slice();
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || CAT_DIARY_TEMPLATES[0];
  return { text: fillDiaryText(chosen.text, week, placedProps), templateId: chosen.id };
}

/** 이전 호출부 호환 — 일기 문장 문자열만 돌려준다 */
export function pickWeeklyCatDiary(opts = {}) {
  return pickWeeklyCatDiaryEntry(opts).text;
}

export default {
  PROP_REACTIONS_EXTRA,
  CAT_DIARY_TEMPLATES,
  stripDiaryWeekPrefix,
  pickWeeklyCatDiaryEntry,
  pickWeeklyCatDiary,
};
