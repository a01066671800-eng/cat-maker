// settle_messages.js — v2.3 주간 정산 멘트 다양화 모듈 (대선(@daeseon9)님 비서 원문 패치안 → v2 상태 키에 맞춰 통합)
// 계절(4계절 12종) · 날씨(6종) · 기분/건강 상태(6종) · 주요 활동(6종)을 조합하고
// 직전 주에 쓴 문구를 피해 매주 다른 정산 문장이 나오게 한다.

const SEASON_OPENERS = {
  spring: [
    '담벼락 너머로 분홍 꽃잎이 흩날리던 한 주였어요.',
    '따스한 봄볕 아래 낮잠 자느라 꼬리 끝까지 나른해진 한 주였네요.',
    '새싹 냄새를 따라 골목 구석구석을 킁킁대며 누빈 봄날의 일주일이었어요.',
  ],
  summer: [
    '아스팔트 열기를 피해 서늘한 그늘을 찾아다니던 여름 한 주였어요.',
    '매미 울음소리가 골목을 채우던 날들, 물그릇 앞이 제일 반가웠던 한 주네요.',
    '소나기가 지나간 뒤 젖은 흙냄새를 밟으며 부지런히 움직인 한 주였어요.',
  ],
  autumn: [
    '바스락거리는 낙엽을 앞발로 툭툭 건드리며 보낸 가을의 한 주였어요.',
    '높고 선선한 하늘 아래 털빛이 한층 포근해지던 일주일이었네요.',
    '해 질 녘 붉은 노을이 골목에 길게 드리우던 차분한 가을 한 주였어요.',
  ],
  winter: [
    '입김이 하얗게 피어오르는 차가운 골목에서도 씩씩하게 버텨 낸 한 주였어요.',
    '찬 바람을 피해 햇살 드는 담벼락 밑에 몸을 둥글게 말아 넣던 겨울 한 주네요.',
    '발끝이 시린 날에도 밥그릇과 따뜻한 손길 덕분에 마음이 데워진 한 주였어요.',
  ],
};

const WEATHER_FRAGMENTS = {
  clear: [
    '맑은 햇볕을 쬐며 기지개를 쭉 켤 수 있었던 날들이 많았고,',
    '구름 한 점 없는 하늘 덕분에 지붕 위 전망도 유난히 시원했고,',
  ],
  rain: [
    '빗방울 소리를 들으며 처마 밑에서 몸을 말리는 시간이 길었지만,',
    '촉촉한 빗길에 발자국을 남기며 조심스레 골목을 살폈고,',
  ],
  snow: [
    '소복이 쌓이는 눈송이를 앞발로 톡 건드려 보며 겨울을 실감했고,',
    '함박눈이 내려앉은 골목에서 하얀 발자국을 하나씩 찍어 나갔고,',
  ],
  wind: [
    '골목 모퉁이를 도는 바람에 수염이 바짝 서곤 했지만,',
    '세찬 바람 속에서도 볕이 드는 틈새를 기가 막히게 찾아냈고,',
  ],
  heat: [
    '후끈한 한낮에는 평상 밑 그늘에서 숨을 고르며 버텼고,',
    '무더위가 이어진 날에는 서늘한 그늘 자리가 제일 고마웠고,',
  ],
  cold: [
    '코끝이 쨍한 추위 속에서도 털을 바짝 세워 체온을 지켰고,',
    '살을 에는 찬 바람 속에서 따뜻한 밥그릇의 온기를 챙겼고,',
  ],
};

const CONDITION_TONES = {
  happy: [
    '무엇보다 기분이 한껏 들떠 골목길 걸음마다 콧노래가 절로 나왔답니다.',
    '덕분에 눈빛이 반짝반짝 빛나며 하루하루를 즐겁게 채웠어요.',
  ],
  calm: [
    '큰 탈 없이 무난하고 평온한 리듬으로 한 주를 잘 건너왔어요.',
    '차분하게 제 자리를 지키며 안정적인 일주일을 보냈네요.',
  ],
  tired: [
    '조금 지친 기색이 보여 다음 주에는 푹 쉬는 시간을 챙겨 주면 좋겠어요.',
    '바쁘게 움직인 만큼 낮잠 시간이 조금 더 필요한 한 주였어요.',
  ],
  hungry: [
    '배가 고파 밥그릇 쪽을 자꾸만 기웃거리던 모습이 마음에 걸리네요.',
    '기운을 차릴 수 있도록 다음 주엔 든든한 한 끼를 꼭 챙겨야겠어요.',
  ],
  sick: [
    '컨디션이 많이 떨어져 골목 구석에서 웅크린 시간이 길었어요. 돌봄이 시급해 보여요.',
    '몸이 무거워 보여 한시라도 빨리 따뜻한 휴식과 보살핌이 필요한 상태예요.',
  ],
  bonded: [
    '곁을 지켜 주는 손길과의 거리가 한 뼘 더 가까워져 눈만 마주쳐도 골골송이 새어 나왔어요.',
    '함께 보낸 시간 덕분에 서로를 향한 믿음이 한층 단단해진 느낌이에요.',
  ],
};

const ACTIVITY_CLOSERS = {
  explore: [
    '새로운 골목 구석을 탐험하며 얻은 경험이 큰 밑거름이 되었어요.',
    '발길 닿는 곳마다 작은 발견이 이어져 호기심이 쑥 자랐네요.',
  ],
  hunt: [
    '날랜 몸놀림으로 야생의 감각을 날카롭게 다진 한 주였어요.',
    '사냥과 훈련에 집중한 덕분에 다리 힘과 눈썰미가 눈에 띄게 좋아졌어요.',
  ],
  social: [
    '동네 사람들과 눈인사를 나누며 골목의 정을 듬뿍 받았어요.',
    '사람들의 다정한 손길에 익숙해지며 한결 부드러운 표정이 되었네요.',
  ],
  rest: [
    '아지트에서 푹 쉬며 체력과 마음을 차곡차곡 회복했어요.',
    '무리하지 않고 숨을 고른 덕분에 다음 주를 맞을 준비가 든든해요.',
  ],
  minigame: [
    '재미난 놀이에 푹 빠져 시간 가는 줄 모르고 꼬리를 흔들었어요.',
    '손발이 척척 맞는 놀이 시간 덕분에 스트레스도 말끔히 날아갔네요.',
  ],
  balanced: [
    '휴식과 모험이 알맞게 어우러져 빈틈없는 한 주가 완성되었어요.',
    '골목 생활의 크고 작은 순간들이 차곡차곡 일기장에 쌓였답니다.',
  ],
};

/* v4.3.2 — 무행동(방치) 주 전용 담담한 문구: 긍정적인 "부지런히 움직인 한 주" 문장이 나오지 않게 분기 */
const NEGLECT_OPENERS = {
  spring: [
    '봄날이 조용히 지나갔지만, 골목을 제대로 누비지 못한 한 주였어요.',
    '분홍 꽃잎만 흩날리고 우리 고양이의 하루는 제자리를 맴돈 한 주였네요.',
  ],
  summer: [
    '그늘만 찾아 숨은 채로 여름 한 주가 흘러갔어요.',
    '소나기가 지나갔지만, 스케줄도 돌봄도 없이 조용히 지나간 한 주였네요.',
  ],
  autumn: [
    '낙엽만 바스락거리고, 우리 고양이는 아무 일도 없이 한 주를 보냈어요.',
    '가을 햇살은 따사로웠지만 손길이 닿지 않아 한 주가 그냥 흘러갔네요.',
  ],
  winter: [
    '찬 바람만 불고, 아지트 안에서 조용히 시간만 보낸 한 주였어요.',
    '겨울 한 주가 조용히 지나갔어요. 따뜻한 손길이 그리운 한 주였네요.',
  ],
};

const NEGLECT_LINES = [
  '스케줄도 돌봄도 외출도 없이 하루하루가 조용히 넘어갔어요.',
  '밥그릇 곁을 맴돌다가 무슨 일이 있었나 싶을 만큼 아무 일도 없이 지나간 한 주였네요.',
  '골목은 늘 그대로인데, 우리 고양이의 한 주는 제자리를 맴돌았어요.',
];

const NEGLECT_TONES = {
  happy: '방치 주가 하나 늘었어요. 다음 주엔 밥 한 끼와 스케줄 한 칸이라도 챙겨 주세요.',
  calm: '방치 주가 하나 늘었어요. 다음 주엔 밥 한 끼와 스케줄 한 칸이라도 챙겨 주세요.',
  bonded: '방치 주가 하나 늘었어요. 다음 주엔 밥 한 끼와 스케줄 한 칸이라도 챙겨 주세요.',
  tired: '기운이 떨어져 보여요. 방치 주가 하나 늘었으니 다음 주엔 돌봄과 휴식을 꼭 챙겨 주세요.',
  hungry: '배가 고픈 채로 시간을 보냈어요. 방치 주가 하나 늘었으니 다음 주엔 돌봄을 꼭 챙겨 주세요.',
  sick: '기운이 많이 떨어져 보여요. 방치 주가 하나 늘었으니 지금 바로 돌봄과 휴식이 필요해요.',
};

function pickNonRepeating(pool = [], lastText = '') {
  if (!pool.length) return '';
  if (pool.length === 1) return pool[0];
  const filtered = pool.filter((item) => !lastText.includes(item));
  const candidates = filtered.length ? filtered : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function resolveSeasonKey(season) {
  const map = {
    봄: 'spring', spring: 'spring',
    여름: 'summer', summer: 'summer',
    가을: 'autumn', autumn: 'autumn', fall: 'autumn',
    겨울: 'winter', winter: 'winter',
  };
  return map[String(season || '').toLowerCase()] || 'spring';
}

function resolveWeatherKey(state, weekSummary) {
  const raw = String(weekSummary?.weatherId || state?.specialWeather || state?.weather || 'clear').toLowerCase();
  if (raw.includes('snow') || raw.includes('눈') || raw.includes('blizzard')) return 'snow';
  if (raw.includes('rain') || raw.includes('비') || raw.includes('shower')) return 'rain';
  if (raw.includes('wind') || raw.includes('바람') || raw.includes('gale') || raw.includes('typhoon')) return 'wind';
  if (raw.includes('heat') || raw.includes('폭염') || raw.includes('더위') || raw.includes('tropical')) return 'heat';
  if (raw.includes('cold') || raw.includes('한파') || raw.includes('추위') || raw.includes('cold_snap')) return 'cold';
  return 'clear';
}

function resolveConditionKey(state) {
  const stamina = state?.stats?.stamina ?? 100;
  const mood = state?.mood ?? 50;
  const fullness = state?.fullness ?? state?.needs?.full ?? 70;
  const bond = state?.stats?.bond ?? 0;

  if (state?.statusEffect || state?.activeCondition || stamina <= 20) return 'sick';
  if (fullness <= 25) return 'hungry';
  if (stamina <= 40) return 'tired';
  if (bond >= 375 && mood >= 70) return 'bonded';
  if (mood >= 72) return 'happy';
  return 'calm';
}

function resolveActivityKey(weekSummary) {
  const main = String(weekSummary?.mainActivity || '').toLowerCase();
  if (main.includes('explore') || main.includes('탐험')) return 'explore';
  if (main.includes('hunt') || main.includes('사냥') || main.includes('훈련')) return 'hunt';
  if (main.includes('social') || main.includes('교감') || main.includes('인사')) return 'social';
  if (main.includes('rest') || main.includes('휴식') || main.includes('낮잠')) return 'rest';
  if (main.includes('game') || main.includes('놀이') || main.includes('미니')) return 'minigame';
  return 'balanced';
}

/**
 * 주간 정산 멘트 생성 함수
 * @param {object} state - { season, weather, mood, fullness, stats, statusEffect, activeCondition }
 * @param {object} [weekSummary] - { weatherId, mainActivity, lastSettleMessage }
 * @returns {{ text: string, meta: { season: string, weather: string, condition: string, activity: string } }}
 */
export function buildWeeklySettleMessage(state = {}, weekSummary = {}) {
  const season = resolveSeasonKey(state.season);
  const weather = resolveWeatherKey(state, weekSummary);
  const condition = resolveConditionKey(state);
  const activity = resolveActivityKey(weekSummary);
  const prev = weekSummary?.lastSettleMessage || state?.lastSettleMessage || '';

  const opener = pickNonRepeating(SEASON_OPENERS[season], prev);
  const weatherLine = pickNonRepeating(WEATHER_FRAGMENTS[weather], prev);
  const toneLine = pickNonRepeating(CONDITION_TONES[condition], prev);
  const closer = pickNonRepeating(ACTIVITY_CLOSERS[activity], prev);

  // v4.3.2 — 무행동(방치) 주는 긍정 서사 대신 담담한 문구로
  if (weekSummary && weekSummary.weekKind === 'neglect') {
    const nOpener = pickNonRepeating(NEGLECT_OPENERS[season], prev);
    const nMid = pickNonRepeating(NEGLECT_LINES, prev);
    const nTone = pickNonRepeating([NEGLECT_TONES[condition] || NEGLECT_TONES.calm], prev);
    const text = `${nOpener} ${nMid} ${nTone}`.replace(/\s+/g, ' ').trim();
    return { text, meta: { season, weather, condition, activity: 'neglect', weekKind: 'neglect' } };
  }

  const text = `${opener} ${weatherLine} ${closer} ${toneLine}`.replace(/\s+/g, ' ').trim();

  return {
    text,
    meta: { season, weather, condition, activity },
  };
}

export default { buildWeeklySettleMessage };
