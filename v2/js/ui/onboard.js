// 시작 화면 — 이름과 품종을 고른다 (7품종) · 이어 받은 누적 기록이 있으면 뉴게임+ 특전 안내
import { el, assetUrl } from './dom.js';
import { BREEDS } from '../data/breeds.js';
import { Engine } from '../core/engine.js';
import { loadMeta } from '../core/meta.js';
import { evaluateNgPlusPerks } from '../data/ng_plus_data.js';
import { showNgPlusNotice } from './ng_plus_notice.js';
import { CAT_RECOMMENDED_NAMES } from '../data/cat_names_data.js';
import { getUnlockedChallengeModes, CHALLENGE_MODES } from '../data/challenge_modes_data.js';
import { hasPreservedProgress, collectionCounts } from '../core/collection.js';
import { openResetConfirmModal } from './confirm_reset_ui.js';
import { APP_VERSION } from '../core/version.js';
// v3.6 — 이름 가드(기본값 '나비' 덮어쓰기 방지) ·총 개수 단일 소스
import { normalizeCatName, DEFAULT_FALLBACK_CAT_NAME } from '../core/cat_name_guard_v36.js';
import { resolveCollectionCounts } from '../core/v36_balance_and_cleanup.js';

/**
 * cat_names_data.js 의 품종 키(cheese_tabby · mackerel_tabby · tortoiseshell · all_black · cream_white …)를
 * v2 품종 id(cheese · mackerel · calico · tuxedo · brown_tabby · black · white)에 맞춰 묶는다.
 */
export const NAME_BREED_MAP = {
  cheese: ['cheese_tabby'],
  mackerel: ['mackerel_tabby'],
  calico: ['calico', 'tortoiseshell'], // tortoiseshell → calico
  tuxedo: ['tuxedo'],
  brown_tabby: ['cheese_tabby', 'tortoiseshell'],
  black: ['all_black'],
  white: ['cream_white'],
};

/** 품종 id 에 맞는 추천 이름 목록 (매핑 밖이면 20종 전체) */
export function recommendedNamesForBreed(breedId) {
  const keys = NAME_BREED_MAP[breedId] || [];
  const list = CAT_RECOMMENDED_NAMES.filter((n) => keys.includes(n.breed));
  return list.length ? list : CAT_RECOMMENDED_NAMES;
}

/** 품종에 맞는 이름 하나를 무작위 선택 (지금 적힌 이름은 피한다) */
export function pickRecommendedName(breedId, currentName = '') {
  const list = recommendedNamesForBreed(breedId);
  if (!list.length) return null;
  let pool = list.filter((n) => n.name !== currentName);
  if (!pool.length) pool = list;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function renderOnboard(shell) {
  shell.hudEl.innerHTML = '';
  shell.tabsEl.innerHTML = '';
  const screen = shell.screenEl;
  screen.innerHTML = '';

  let breed = localStorage.getItem('catmaker.v2.lastBreed') || 'cheese';
  let name = normalizeCatName(localStorage.getItem('catmaker.v2.lastName') || '') || DEFAULT_FALLBACK_CAT_NAME;

  const nameInput = el('input', { type: 'text', maxlength: '8', value: name, placeholder: '고양이 이름' });
  const recNote = el('div', { class: 'note name-suggest-note' });
  const recBtn = el('button', { type: 'button', class: 'btn ghost name-recommend-btn', text: '🎲 추천 이름' });
  recBtn.addEventListener('click', () => {
    const pick = pickRecommendedName(breed, nameInput.value);
    if (!pick) return;
    nameInput.value = pick.name;
    localStorage.setItem('catmaker.v2.lastName', pick.name);
    recNote.textContent = `추천 이름 “${pick.name}” (${pick.breedLabel}) — ${pick.meaning}`;
  });
  function drawSuggestNote() {
    const list = recommendedNamesForBreed(breed);
    recNote.textContent = `추천 이름 ${list.length}종: ${list.map((n) => n.name).join(' · ')} — 🎲 버튼을 누르면 하나 골라 드려요.`;
  }
  const grid = el('div', { class: 'breed-grid' });
  const note = el('div', { class: 'note' });

  function drawBreeds() {
    grid.innerHTML = '';
    for (const b of BREEDS) {
      const btn = el('button', { class: `breed-card${b.id === breed ? ' on' : ''}` }, [
        el('img', { src: assetUrl(`assets/sprites/${b.sprite}_happy.webp`), alt: b.label }),
        el('div', { text: b.label }),
      ]);
      btn.addEventListener('click', () => {
        breed = b.id;
        drawBreeds();
        note.textContent = b.pitch;
        drawSuggestNote();
      });
      grid.appendChild(btn);
    }
  }
  drawBreeds();
  note.textContent = (BREEDS.find((b) => b.id === breed) || BREEDS[0]).pitch;
  drawSuggestNote();

  // 누적 기록이 있으면 이번 회차에 적용될 뉴게임+ 특전을 미리 알려 준다
  let ngPlusNote = '';
  let totalClears = 0;
  try {
    const meta = loadMeta();
    totalClears = meta.totalClears || 0;
    const { unlocked } = evaluateNgPlusPerks(meta);
    if (unlocked.length) {
      ngPlusNote = `✨ 새 고양이로 이어하기 특전 ${unlocked.length}종 준비됨 — 누적 클리어 ${meta.totalClears}회 · 엔딩 ${(meta.unlockedEndings || []).length}종 · 업적 ${(meta.unlockedAchievements || []).length}개. 시작하면 자동 적용됩니다.`;
    }
  } catch (e) {
    ngPlusNote = '';
  }

  // 8차 — 1회차 클리어 후 새 회차 시작 시 다회차 챌린지 모드 6종 중 선택 가능
  let challengeMode = null;
  const challengeHost = el('div', { class: 'challenge-mode-section' });
  function drawChallengeModes() {
    challengeHost.innerHTML = '';
    const unlockedModes = getUnlockedChallengeModes(totalClears);
    if (!unlockedModes.length) {
      challengeHost.appendChild(
        el('div', {
          class: 'note challenge-mode-locked-note',
          text: `🔒 다회차 챌린지 모드 ${CHALLENGE_MODES.length}종 — 1회차 엔딩을 클리어하면 새 회차에서 선택할 수 있어요.`,
        })
      );
      return;
    }
    challengeHost.appendChild(el('label', { text: `다회차 챌린지 모드 (${unlockedModes.length}/${CHALLENGE_MODES.length} 해금) — 선택 안 함도 가능` }));
    const grid = el('div', { class: 'challenge-mode-grid' });
    const noneBtn = el('button', { type: 'button', class: `challenge-mode-btn none${challengeMode === null ? ' on' : ''}`, 'data-challenge-mode': '' }, [
      el('b', { text: '🌱 제한 없음' }),
      el('span', { text: '기본 52주 육성' }),
    ]);
    noneBtn.addEventListener('click', () => {
      challengeMode = null;
      drawChallengeModes();
    });
    grid.appendChild(noneBtn);
    for (const mode of unlockedModes) {
      const btn = el('button', { type: 'button', class: `challenge-mode-btn${challengeMode === mode.id ? ' on' : ''}`, 'data-challenge-mode': mode.id }, [
        el('b', { text: `${mode.emoji} ${mode.title}` }),
        el('span', { text: mode.rules?.description || mode.subtitle }),
      ]);
      btn.addEventListener('click', () => {
        challengeMode = challengeMode === mode.id ? null : mode.id;
        drawChallengeModes();
      });
      grid.appendChild(btn);
    }
    challengeHost.appendChild(grid);
  }
  drawChallengeModes();

  const startBtn = el('button', {
    class: 'btn primary onboard-start-btn',
    text: '이 아이와 52주를 시작하기',
    onclick: () => {
      const n = normalizeCatName(nameInput.value) || normalizeCatName(localStorage.getItem('catmaker.v2.lastName') || '') || DEFAULT_FALLBACK_CAT_NAME;
      localStorage.setItem('catmaker.v2.lastName', n);
      localStorage.setItem('catmaker.v2.lastBreed', breed);
      const begin = () => {
        const engine = Engine.startNew({ catName: n, breed, challengeMode });
        shell.use(engine);
        shell.mount('home');
        // v4.0 — 졸업 고양이(graduatedCats) 전승 보너스가 적용됐으면 알린다
        if (engine.metaLegacyApplied && engine.metaLegacyBonus) {
          try {
            shell.toast(`🐾 ${engine.metaLegacyBonus.summary}`, 3000);
          } catch (e) {
            /* 무시 */
          }
        }
        const go = () => import('./story_flow.js').then((m) => m.runPending(shell));
        if ((engine.ngPlusApplied || []).length) {
          // 2회차 이상: 누적 기록으로 해금된 뉴게임+ 특전을 알리고 시작
          showNgPlusNotice(shell, engine, go);
        } else {
          go();
        }
      };
      // v3.3 P1-1 — 새 시작 확인창 2회 연속 중복 제거: 직전 확인창(confirmNewCatFlow)을 이미 거쳤으면 여기서 다시 묻지 않는다
      let skipOnboardConfirm = false;
      try {
        skipOnboardConfirm = sessionStorage.getItem('catmaker.v2.skipOnboardNewConfirm') === '1';
        if (skipOnboardConfirm) sessionStorage.removeItem('catmaker.v2.skipOnboardNewConfirm');
      } catch (e) {}
      if (skipOnboardConfirm) {
        begin();
        return;
      }
      // v2.3 P0-2 — 타이틀에서 새로 시작하는 경로도 보존 수량 확인창을 거친다 (보존 기록이 없으면 바로 시작)
      if (hasPreservedProgress(null)) {
        openResetConfirmModal({
          mode: 'preserve',
          counts: collectionCounts(null),
          title: '새로운 고양이로 시작할까요?',
          confirmText: '새 고양이 시작',
        }).then((ok) => {
          if (ok) begin();
        });
      } else {
        begin();
      }
    },
  });

  screen.appendChild(
    el('div', { class: 'onboard' }, [
      el('div', { class: 'brand' }, [
        el('div', { class: 'logo', text: '🐈' }),
        el('h1', { text: '길냥이 메이커 2.0' }),
        el('p', { class: 'app-version-line', text: `골목에서 만난 작은 인연과 52주 · ${APP_VERSION}` }),
        el('span', { class: 'app-version-badge', text: APP_VERSION }),
      ]),
      el('div', {}, [el('label', { text: '고양이 이름' }), el('div', { class: 'name-row' }, [nameInput, recBtn]), recNote]),
      el('div', {}, [el('label', { text: '품종' }), grid, note]),
      challengeHost,
      startBtn,
      (() => {
        const cc = resolveCollectionCounts();
        return el('div', { class: 'note', 'data-collection-counts': '1', text: `봄·여름·가을·겨울 1년 동안 아지트 돌봄 · 동네 탐험(7개 지역) · 주간 의뢰 · 연속 서사 8세트로 ${cc.endingTotal}종 엔딩과 ${cc.albumTotal}장 앨범 · 업적 ${cc.achievementTotal}종 · 도감 ${cc.codexTotal}종을 모읍니다. (${APP_VERSION})` });
      })(),
      ngPlusNote ? el('div', { class: 'note ngp-note', text: ngPlusNote }) : null,
    ])
  );
}

export default renderOnboard;
