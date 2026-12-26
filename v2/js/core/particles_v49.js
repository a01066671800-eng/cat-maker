// particles_v49.js — v4.9 한국어 조사 자동 선택 (예: `을(를)` 미치환 표기 제거)
//  · 마지막 글자의 받침 유무로 을/를 · 이/가 · 은/는 · 과/와 를 고른다.
//  · 한글 음절이 아니면(영문·숫자·기호) 받침 없음으로 본다.

export function hasBatchimKo(word) {
  const s = String(word || '').replace(/["'”’」』)\]]+\s*$/, '').trim();
  if (!s) return false;
  const c = s.charCodeAt(s.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return false;
  return (c - 0xac00) % 28 !== 0;
}

const PAIRS = Object.freeze({
  '을(를)': ['을', '를'],
  '를(을)': ['을', '를'],
  '이(가)': ['이', '가'],
  '가(이)': ['이', '가'],
  '은(는)': ['은', '는'],
  '는(은)': ['은', '는'],
  '과(와)': ['과', '와'],
  '와(과)': ['과', '와'],
});

/** word 뒤에 붙일 조사를 고른다. pair 예: '을(를)' → '을' 또는 '를' */
export function pickParticleKo(word, pair = '을(를)') {
  const p = PAIRS[pair] || PAIRS['을(를)'];
  return hasBatchimKo(word) ? p[0] : p[1];
}

/** word + 조사(을/를 등) */
export function withParticleKo(word, pair = '을(를)') {
  return `${word}${pickParticleKo(word, pair)}`;
}

/**
 * 문자열 안의 `{name}을(를)` / `${word}을(를)` 처럼 이미 치환된 단어 뒤에 남은 괄호 조사를 고른다.
 *  · 예: "담요 방석을(를) 하루 종일" → "담요 방석을 하루 종일"
 *  · 단어 경계는 직전 공백/여는 따옴표/「」 전까지로 본다.
 */
export function resolveLooseParticlesKo(text) {
  const s = String(text || '');
  if (!/(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\))/.test(s)) return s;
  return s.replace(/([가-힣A-Za-z0-9]+)\s?(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\))/g, (m, word, pair) => {
    return `${word}${pickParticleKo(word, pair)}`;
  });
}

export default { hasBatchimKo, pickParticleKo, withParticleKo, resolveLooseParticlesKo };
