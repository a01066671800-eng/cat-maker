// v2.4 P1-4 — 화면에 보이는 개발용 문구를 플레이어 언어로 바꾸는 공용 치환 규칙.
//  · HUD·상점·설정·도움말 등 화면 문구에 남은 개발 용어를 한곳에서 관리한다.
//  · sanitizePlayerText() 는 동적으로 넘어오는 문자열에도 같은 규칙을 적용한다.
export const PLAYER_TEXT_REPLACEMENTS = Object.freeze({
  'HUD의 새 앨범': '새 추억 사진',
  'HUD의 「새 앨범」': '「추억 앨범」',
  'Canvas 30fps': '',
  'Canvas 렌더링을 30fps로 제한': '화면 움직임을 아껴',
  '모의 구매 모드': '곧 열려요',
  '모의 구매': '곧 열려요',
  '모의 광고': '보상형 광고',
  '테스트용 모의': '곧 열릴 예정인',
  stamina: '체력',
  NPC: '동네 이웃',
  'NG+': '새 고양이로 이어하기',
  '뉴게임+': '새 고양이로 이어하기',
});

/** 개발 용어를 플레이어 언어로 바꾼다. (빈 문자열이 된 조각은 정리한다) */
export function sanitizePlayerText(text = '') {
  let result = String(text);
  for (const [devTerm, playerTerm] of Object.entries(PLAYER_TEXT_REPLACEMENTS)) {
    result = result.split(devTerm).join(playerTerm);
  }
  return result.replace(/\s{2,}/g, ' ').trim();
}

export default { PLAYER_TEXT_REPLACEMENTS, sanitizePlayerText };
