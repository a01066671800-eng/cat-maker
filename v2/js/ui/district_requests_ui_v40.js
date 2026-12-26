// v4.0 — 동네 4개 구역 민원 해결 패널 · 3~4화 연작 스토리 모달 (대선(@daeseon9) 비서 모듈 UI 글루)
import { el, clear } from './dom.js';
import {
  DISTRICTS_V40,
  renderDistrictRequestPanel,
  resolveDistrictRequest,
  checkAndGetNextSerialEpisode,
  resolveSerialEpisodeChoice,
} from '../core/district_requests_and_stories_v40.js';

const REWARD_LABEL = {
  coins: '엽전',
  rep: '평판',
  obedience: '순응',
  wild: '야생',
  curiosity: '호기심',
  bond: '유대감',
  mood: '기분',
  stamina: '체력',
};

export function formatSerialReward(reward = {}) {
  const out = [];
  for (const [k, v] of Object.entries(reward)) {
    if (typeof v !== 'number' || !v) continue;
    const n = Number(v);
    const sign = k === 'coins' || k === 'rep' || ['obedience', 'wild', 'curiosity', 'bond', 'mood', 'stamina'].includes(k) ? '+' : '';
    out.push({ key: k, text: `${REWARD_LABEL[k] || k} ${n > 0 ? sign : ''}${n}` });
  }
  return out;
}

/**
 * 연작 스토리 한 화 모달 — 선택지 보상 적용 후, 평판이 다음 화 조건을 채웠으면 이어서 다음 화를 연다.
 * @param {object} shell
 * @param {{story:object, episode:object, totalEpisodes:number}} next
 * @param {{onDone?: Function}} [opts]
 */
export function openSerialEpisode(shell, next, opts = {}) {
  const e = shell.engine;
  const st = e.state;
  if (!next || !next.story || !next.episode) return null;
  const { story, episode, totalEpisodes } = next;

  const box = el('div', { class: 'v40-serial-story-box', 'data-v40-serial-episode': String(episode.ep), 'data-v40-serial-story': story.id }, [
    el('div', { class: 'v40-serial-kicker', text: `📖 ${story.title} · ${episode.ep}/${totalEpisodes}화` }),
    el('h4', { class: 'v40-serial-title', text: episode.title }),
    el('p', { class: 'v40-serial-body', text: episode.body }),
  ]);
  const choiceHost = el('div', { class: 'v40-serial-choices', 'data-v40-serial-choices': '1' });
  box.appendChild(choiceHost);

  let chosen = false;
  episode.choices.forEach((choice, idx) => {
    choiceHost.appendChild(
      el('button', {
        type: 'button',
        class: 'v40-serial-choice',
        'data-v40-serial-choice': String(idx),
        text: choice.label,
        onclick: () => {
          if (chosen) return;
          const res = resolveSerialEpisodeChoice(st, story.id, episode.ep, idx);
          if (!res.ok) {
            shell.toast(res.message || '이미 완료한 회차예요.', 1600);
            return;
          }
          chosen = true;
          e.save();
          shell.refresh();
          // 결과(선택한 행동 + 보상 칩)
          clear(choiceHost);
          box.appendChild(el('div', { class: 'v40-serial-kicker', text: `선택: ${res.choice.label}` }));
          box.appendChild(
            el(
              'div',
              { class: 'v40-serial-reward', 'data-v40-serial-reward': '1' },
              formatSerialReward(res.reward || {}).map((r) => el('span', { class: 'chip', 'data-reward-key': r.key, text: r.text }))
            )
          );
          if (res.isSeriesComplete) {
            box.appendChild(el('div', { class: 'v40-serial-kicker', text: `🎉 「${story.title}」 연작 완결!` }));
          }
          box.appendChild(
            el('button', {
              type: 'button',
              class: 'btn primary v40-serial-ok',
              'data-v40-serial-ok': '1',
              text: '확인',
              onclick: () => {
                shell.close();
                const nextEp = checkAndGetNextSerialEpisode(st, story.districtId);
                if (nextEp) {
                  // 평판이 오르며 바로 다음 화 조건을 채운 경우 순서대로 이어서
                  setTimeout(() => openSerialEpisode(shell, nextEp, opts), 180);
                } else if (typeof opts.onDone === 'function') {
                  opts.onDone();
                }
              },
            })
          );
        },
      })
    );
  });

  const sheet = el('div', { class: 'sheet v40-serial-sheet' }, [
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: '📖 연작 스토리' }),
      el('span', { class: 'badge-type', text: `${episode.ep}/${totalEpisodes}화` }),
    ]),
    el('div', { class: 'sheet-body' }, [box]),
  ]);
  shell.open(sheet, {
    dismissible: true,
    onClose: () => {
      if (!chosen && typeof opts.onDone === 'function') opts.onDone();
      else shell.refresh();
    },
  });
  return sheet;
}

/** 마을 화면의 '새 연작' 버튼에서 바로 열기 */
export function openNextSerialStory(shell, districtId = null, opts = {}) {
  const e = shell.engine;
  const next = checkAndGetNextSerialEpisode(e.state, districtId);
  if (!next) {
    shell.toast('아직 열린 연작 스토리가 없어요. 구역 민원으로 평판을 쌓아 보세요.', 2000);
    return false;
  }
  openSerialEpisode(shell, next, opts);
  return true;
}

/**
 * 구역 민원 해결 패널 시트 — 동네 화면 '🏘️ 구역 민원' 버튼에서 연다.
 */
export function openDistrictRequestSheet(shell, { districtId = 'market' } = {}) {
  const e = shell.engine;
  const st = e.state;
  let activeDistrict = districtId;

  const noteHost = el('div', { 'data-v40-district-note': '1' });
  const panelHost = el('div', { 'data-v40-district-panel-host': '1' });
  const body = el('div', { class: 'sheet-body' }, [noteHost, panelHost]);

  function setNote(res) {
    clear(noteHost);
    if (!res) return;
    noteHost.appendChild(el('div', { class: 'v40-district-note', text: res.message || '' }));
  }

  function renderPanel() {
    renderDistrictRequestPanel(panelHost, st, {
      activeDistrictId: activeDistrict,
      onSelectRequest: (req) => {
        const res = resolveDistrictRequest(st, req.id);
        if (!res.ok) {
          shell.toast(res.message || '지금은 할 수 없어요.', 1800);
          return;
        }
        activeDistrict = req.districtId;
        e.save();
        shell.refresh();
        setNote(res);
        shell.toast(res.message, 2200);
        // 연작 스토리: 평판 조건을 채웠으면 다음 화를 순서대로 연다 (다음 화 선택이 끝나면 구역 민원 시트로 복귀)
        const next = checkAndGetNextSerialEpisode(st, req.districtId);
        if (next) {
          openSerialEpisode(shell, next, {
            onDone: () => openDistrictRequestSheet(shell, { districtId: activeDistrict }),
          });
          return;
        }
        renderPanel();
      },
      onOpenSerialStory: (next) =>
        openSerialEpisode(shell, next, {
          onDone: () => openDistrictRequestSheet(shell, { districtId: activeDistrict }),
        }),
    });
  }

  const sheet = el('div', { class: 'sheet v40-district-sheet' }, [
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: '🏘️ 구역 민원' }),
      el('span', { class: 'badge-type', text: '동네 4개 구역' }),
    ]),
    body,
    el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => shell.close() })]),
  ]);

  renderPanel();
  shell.open(sheet, { dismissible: true, onClose: () => shell.refresh() });
  return sheet;
}

export default { openDistrictRequestSheet, openSerialEpisode, openNextSerialStory, formatSerialReward };
