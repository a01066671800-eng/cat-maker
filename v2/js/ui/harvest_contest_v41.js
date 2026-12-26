// harvest_contest_v41.js — v4.1.1 길냥이 타이틀전 (계절 1회 · 3종목 승부) UI
//   (파일명·주요 export 는 하위호환 유지)
//
//  · 봄(11주)·여름(23주)·가을(35주)·겨울(47주) 축제 주간에만 열린다 — 1~4주 아기 시절 제외.
//  · 한 계절당 1회 · 1종목만 출전 (state.titleMatchSeasons[season] 에 기록).
//  · 종목: ① 🌸 애교 대회(순응+유대) ② 🐾 무술제(야생+체력) ③ 👑 길냥이 왕(6스탯 균형) — v4.2.4: 액세서리 보너스 제거
//  · 종목 선택 → 수채화 라이벌 3마리와 3라운드 점수 게이지 애니메이션 → 실시간 순위 승부
//  · 1등 금상(트로피+120엽전+명성) / 2등 은상(+70) / 3등 동상(+35) / 4등 참가상(+15)
//  · 결과는 engine.applyHarvestContestResult 로 state.trophies·state.titleMatchSeasons 에 저장
import { el, clear, assetUrl } from './dom.js';
import { decorateSheet } from './sheet_kit.js';
import {
  HARVEST_EVENTS_V41,
  HARVEST_SEASONS_V41,
  HARVEST_ROUNDS_V41,
  HARVEST_REWARDS_V41,
  TITLE_MATCH_WEEKS_V41,
  TITLE_MATCH_WEEK_LIST_V41,
  getHarvestEvent,
  getHarvestSeason,
  computeHarvestPower,
  simulateHarvestContest,
  canEnterTitleMatch,
  nextTitleMatchInfo,
  titleMatchEntryOf,
  rivalPowerSummary,
} from '../data/harvest_contest_data_v41.js';
import { playFestivalFirework, playAchievementChime, playBrassWindchime } from '../minigames/sfx_extra.js';
// v4.3 — 대회 준비 버프 간식(⚡ 캣닢 츄르 · 🌸 꽃향기 젤리) 활성 표시·자동 소모
import { ensureActiveBuffs, BUFF_SNACKS_V43, consumeTitleMatchBuff } from '../core/buff_snacks_v43.js';

/** 계절 축제(11·23·35·47주)에 어울리는 계절 대표 종목 */
export const HARVEST_SEASON_SUGGESTION_V41 = Object.freeze({
  spring: 'charm',
  summer: 'martial',
  autumn: 'king',
  winter: 'king',
});

function sfx(fn, ...args) {
  try {
    if (window.CM && window.CM.audio && window.CM.audio.muted) return;
    if (typeof fn === 'function') fn(...args);
  } catch (err) {
    /* 오디오 미지원 무시 */
  }
}

function breedSpriteOf(engine, fallback = 'calico') {
  return (engine && engine.breed && engine.breed.sprite) || fallback;
}

export function spriteUrlFor(sprite, pose = 'happy') {
  return assetUrl(`assets/sprites/${sprite || 'calico'}_${pose || 'happy'}.webp`);
}

/** 보유 트로피 목록 DOM — 타이틀전 창과 수첩(v35_journal_ui) 이 함께 쓴다 */
export function buildTrophyList(trophies = [], opts = {}) {
  const list = el('div', { class: 'hc-trophies', 'data-hc-trophy-list': '1' });
  const rows = (Array.isArray(trophies) ? trophies : []).slice().reverse().slice(0, opts.limit || 12);
  for (const t of rows) {
    const tierCls = t.tier || 'participant';
    list.appendChild(
      el('div', { class: 'hc-trophy-item v35-trophy-item', 'data-hc-trophy': t.id || '', 'data-trophy-event': t.eventId || '', 'data-trophy-season': t.season || '', 'data-trophy-rank': String(t.rank || ''), 'data-trophy-tier': tierCls }, [
        el('span', { class: 'ht-medal', text: t.medalIcon || '🏆' }),
        el('b', { text: `${t.eventIcon || '🏆'} ${t.eventName || '길냥이 타이틀전'}` }),
        el('span', { text: `· ${t.medal || ''}${t.score ? ` (${t.score}점)` : ''}` }),
        el('span', { class: 'ht-meta', text: `${t.seasonLabel || ''}${t.week ? ` · ${t.week}주차` : ''}` }),
      ])
    );
  }
  return list;
}

export function openHarvestContest(shell, options = {}) {
  const e = shell.engine;
  const s = e.state;
  let seasonId = options.season || e.seasonId || 'spring';
  let season = getHarvestSeason(seasonId);
  let phase = 'notice'; // notice | select | intro | contest | result
  let event = null;
  let sim = null;
  let revealedRounds = 0;
  let resultApplied = null;
  let animTimer = null;

  const sheet = el('div', { class: 'sheet harvest-sheet', 'data-v41-harvest-sheet': '1' });
  const titleEl = el('h3', { text: `🏆 ${season.title}` });
  const badgeEl = el('span', { class: 'badge-type', text: `${season.icon} ${season.label}` });
  const body = el('div', { class: 'sheet-body', 'data-hc-body': '1' });
  const foot = el('div', { class: 'sheet-foot', 'data-hc-foot': '1' });

  sheet.append(el('div', { class: 'sheet-head' }, [titleEl, badgeEl]), body, foot);

  shell.open(sheet, {
    dismissible: false,
    kit: false,
    onClose: () => {
      if (animTimer) {
        clearTimeout(animTimer);
        animTimer = null;
      }
      if (typeof shell.refresh === 'function') shell.refresh();
    },
  });
  // 상단 우측 ✕ 닫기 버튼만 통일 부착(하단 닫기 풋터는 자체 버튼을 쓴다)
  decorateSheet({ panel: sheet, overlay: shell.overlayEl, close: () => shell.close(), dismissOnBackdrop: false, bottomClose: false });

  function setSeason(id) {
    seasonId = id;
    season = getHarvestSeason(seasonId);
    titleEl.textContent = `🏆 ${season.title}`;
    badgeEl.textContent = `${season.icon} ${season.label}`;
  }

  function gateNow() {
    return canEnterTitleMatch(s, s.week, seasonId);
  }

  function mySprite() {
    return spriteUrlFor(breedSpriteOf(e, 'calico'), 'happy');
  }

  /* ---------------------------------------------------------------- 입장 안내 (비개최 주 · 출전 완료) */

  function renderNotice(gate) {
    phase = 'notice';
    clear(body);
    clear(foot);
    setSeason(seasonId);
    const nextInfo = nextTitleMatchInfo(s, s.week);
    const seasonHost = TITLE_MATCH_WEEKS_V41[seasonId] ?? TITLE_MATCH_WEEKS_V41.spring;
    const entered = gate && gate.entry ? gate.entry : titleMatchEntryOf(s, seasonId);

    titleEl.textContent = '🏆 길냥이 타이틀전';
    badgeEl.textContent = `${season.icon} ${season.label}`;

    const noticeText = entered
      ? `이번 ${season.label} 타이틀전은 이미 출전했어요 — ${entered.medal || '참가'} · ${entered.eventName || '타이틀전'}. 한 계절에는 1종목만 출전할 수 있어요. ${nextInfo.label}`
      : `길냥이 타이틀전은 계절 축제 주간에만 열려요. ${season.label} 타이틀전은 ${seasonHost}주차 — ${nextInfo.label}`;
    body.appendChild(el('div', { class: 'v41-empty', 'data-hc-notice': gate ? gate.reason : 'NOT_HOST_WEEK', 'data-hc-next-week': nextInfo.week == null ? '' : String(nextInfo.week), text: noticeText }));
    body.appendChild(
      el('p', {
        class: 'hc-intro',
        text: `개최 주차: ${TITLE_MATCH_WEEK_LIST_V41.join(' · ')}주차 (계절 축제 주간) · 계절마다 1회, 3종목 중 1종목만 출전 · 1~4주 아기 시절은 제외`,
      })
    );
    body.appendChild(el('p', { class: 'hc-intro', text: `3종목 — ${HARVEST_EVENTS_V41.map((ev) => `${ev.icon} ${ev.name}`).join(' · ')}` }));

    const trophies = Array.isArray(s.trophies) ? s.trophies : [];
    body.appendChild(el('h4', { class: 'v35-journal-section-title', 'data-hc-trophy-count': String(trophies.length), text: `🏆 보유 트로피 ${trophies.length}개 · 명성 ${s.fame || 0}` }));
    if (!trophies.length) {
      body.appendChild(el('div', { class: 'v41-empty', 'data-hc-trophy-empty': '1', text: '아직 보유한 트로피가 없어요. 계절 축제 주간에 타이틀전에 출전해 금상을 노려 보세요!' }));
    } else {
      body.appendChild(buildTrophyList(trophies, { limit: 8 }));
    }
    foot.appendChild(el('button', { type: 'button', class: 'btn ghost grow', 'data-hc-close': '1', text: '닫기', onclick: () => shell.close() }));
  }

  /* ---------------------------------------------------------------- 종목 선택 */

  function renderSelect() {
    const gate = gateNow();
    if (!gate.ok) {
      renderNotice(gate);
      return;
    }
    phase = 'select';
    clear(body);
    clear(foot);
    setSeason(seasonId);
    body.appendChild(el('p', { class: 'hc-intro', text: `${season.icon} ${season.intro} 계절 맞춤 3종목 중 하나를 골라 라이벌 3마리와 3라운드 승부를 펼쳐보세요. 이번 ${season.label} 타이틀전은 1종목만 출전할 수 있어요.` }));

    // v4.3 — 지금 켜져 있는 버프 간식이 있으면 종목 선택 화면에도 표시
    ensureActiveBuffs(s);
    const activeDefs = ['fight', 'charm'].map((k) => BUFF_SNACKS_V43[k]).filter((d) => s.activeBuffs[d.id]);
    if (activeDefs.length) {
      body.appendChild(
        el('div', { class: 'hc-power', 'data-hc-buff-banner': '1' }, activeDefs.map((d) =>
          el('span', { class: 'chip hc-buff-chip', 'data-hc-active-buff': d.id, text: `${d.chipText} — ${d.targetLabel}` })
        ))
      );
    }

    // 보유 트로피 진열장
    const trophies = Array.isArray(s.trophies) ? s.trophies : [];
    body.appendChild(el('h4', { class: 'v35-journal-section-title', 'data-hc-trophy-count': String(trophies.length), text: `🏆 보유 트로피 ${trophies.length}개 · 명성 ${s.fame || 0}` }));
    if (!trophies.length) {
      body.appendChild(el('div', { class: 'v41-empty', 'data-hc-trophy-empty': '1', text: '아직 보유한 트로피가 없어요. 첫 타이틀전에 출전해 금상을 노려 보세요!' }));
    } else {
      body.appendChild(buildTrophyList(trophies, { limit: 8 }));
    }

    const grid = el('div', { class: 'hc-events', 'data-hc-events': '1' });
    const suggested = HARVEST_SEASON_SUGGESTION_V41[seasonId];
    for (const ev of HARVEST_EVENTS_V41) {
      const power = computeHarvestPower(ev, s);
      // v4.3.2 (M-2) — 라이벌 최고·평균 전력과 내 예상 순위를 종목 카드에 표시
      const rs = rivalPowerSummary(seasonId, s, ev.id);
      const card = el('button', { type: 'button', class: 'hc-event-card', 'data-hc-event': ev.id, 'data-hc-power': String(power.total), 'data-hc-rival-max': String(rs.max), 'data-hc-rival-avg': String(rs.avg), 'data-hc-expected-rank': String(rs.expectedRank) }, [
        el('span', { class: 'he-ico', text: ev.icon }),
        el('b', { class: 'he-name', text: ev.name }),
        el('span', { class: 'he-tag', text: `${ev.tagline}${ev.id === suggested ? ' · 이번 계절 추천' : ''}` }),
        el('span', { class: 'he-desc', text: ev.desc }),
        el('span', { class: 'he-score', text: `내 예상 점수 ${power.total}` }),
        el('span', {
          class: 'he-rival',
          'data-hc-rival-line': '1',
          text: `라이벌 최고 ${rs.max} · 평균 ${rs.avg} → 예상 ${rs.expectedRank}위${rs.expectedRank === 1 ? ' (금상!)' : ''}`,
        }),
      ]);
      card.addEventListener('click', () => beginIntro(ev.id));
      grid.appendChild(card);
    }
    body.appendChild(grid);
    foot.appendChild(el('button', { type: 'button', class: 'btn ghost grow', 'data-hc-close': '1', text: '닫기', onclick: () => shell.close() }));
  }

  /* ---------------------------------------------------------------- 종목 소개 */

  function beginIntro(eventId) {
    const gate = gateNow();
    if (!gate.ok) {
      renderNotice(gate);
      return;
    }
    event = getHarvestEvent(eventId) || HARVEST_EVENTS_V41[0];
    sim = simulateHarvestContest({
      eventId: event.id,
      seasonId,
      state: s,
      week: s.week,
      rng: typeof options.rng === 'function' ? options.rng : null,
    });
    revealedRounds = 0;
    resultApplied = null;
    phase = 'intro';
    renderIntro();
  }

  function renderIntro() {
    clear(body);
    clear(foot);
    const power = sim.power;
    body.appendChild(el('h4', { class: 'v35-journal-section-title', text: `${event.icon} ${event.name} · ${season.label} 타이틀전` }));
    body.appendChild(el('p', { class: 'hc-intro', text: event.desc }));
    const powerChips = [
      el('span', { class: 'chip', text: `기본 ${power.base}` }),
      power.balanceBonus ? el('span', { class: 'chip', text: `균형 +${power.balanceBonus}` }) : null,
    ];
    if (power.buffActive) {
      powerChips.push(
        el('span', { class: 'chip hc-buff-chip', 'data-hc-buff-chip': event.id, 'data-buff-percent': String(power.buffPercent), text: power.buffLabel }),
        el('span', { class: 'chip hc-buff-bonus', 'data-hc-buff-bonus': String(power.buffBonus), text: `버프 +${power.buffBonus} (+${power.buffPercent}%)` })
      );
    }
    powerChips.push(
      el('span', {
        class: 'chip hc-power-total',
        'data-hc-power-total': String(power.total),
        'data-hc-power-subtotal': String(power.subtotal),
        text: `총점 파워 ${power.buffActive ? `${power.subtotal} → ${power.total}` : power.total}`,
      })
    );
    body.appendChild(el('div', { class: 'hc-power', 'data-hc-power-chips': '1' }, powerChips));

    // v4.3.2 (M-2) — 라이벌 전력(최고/평균) vs 내 예상 파워(예상 순위) 한 줄
    {
      const rs = rivalPowerSummary(seasonId, s, event.id);
      body.appendChild(
        el('div', {
          class: 'hc-rival-power-line',
          'data-hc-intro-rival': `${rs.max}|${rs.avg}|${rs.expectedRank}`,
          style: { padding: '7px 10px', borderRadius: '10px', background: '#fff4e0', border: '1px solid #e8c894', fontSize: '12px', fontWeight: '800', color: '#6b4a2a', lineHeight: '1.5' },
          text: `⚔️ 라이벌 최고 ${rs.max} · 평균 ${rs.avg} ／ 내 예상 파워 ${rs.myPower} → 예상 ${rs.expectedRank}위${rs.expectedRank === 1 ? ' (🥇 금상)!' : ''}`,
        })
      );
    }

    // 내 고양이 vs 수채화 라이벌 3마리
    const vs = el('div', { class: 'hc-rivals-preview', 'data-hc-rivals': '1' });
    vs.appendChild(
      el('div', { class: 'hc-rival-mini', 'data-hc-rival': 'player' }, [
        el('span', { class: 'hc-avatar', 'data-hc-player-avatar': '1', 'data-cut': 'happy' }, [
          el('img', { src: mySprite(), alt: s.catName || '우리 고양이' }),
        ]),
        el('b', { text: s.catName || '내 고양이' }),
        el('span', { text: '우리 고양이' }),
      ])
    );
    for (const r of season.rivals) {
      vs.appendChild(
        el('div', { class: 'hc-rival-mini', 'data-hc-rival': r.id }, [
          el('img', { src: spriteUrlFor(r.sprite, r.pose), alt: r.name, 'data-rival-sprite': `${r.sprite}_${r.pose}` }),
          el('b', { text: r.name }),
          el('span', { class: 'hc-rival-power', 'data-rival-power': String(r.power), text: `전력 ${r.power}` }),
          // v4.9 — 라이벌 고양이의 한 줄은 3인칭 관찰 묘사이므로 따옴표(대사 표시) 없이 보여 준다
          el('span', { class: 'hc-rival-line', 'data-hc-rival-line': '1', text: r.line }),
        ])
      );
    }
    body.appendChild(vs);
    body.appendChild(
      el('p', {
        class: 'hc-intro',
        text: `3라운드(${HARVEST_ROUNDS_V41.map((r) => r.name).join(' → ')}) 동안 점수가 쌓여요. 1등 금상은 🏆 트로피 + ${HARVEST_REWARDS_V41[0].coins}엽전 + 명성 ${HARVEST_REWARDS_V41[0].fame}!`,
      })
    );

    foot.appendChild(el('button', { type: 'button', class: 'btn ghost', 'data-hc-back': '1', text: '← 종목 다시 고르기', onclick: () => renderSelect() }));
    foot.appendChild(el('button', { type: 'button', class: 'btn primary grow', 'data-hc-start': '1', text: '🏁 타이틀전 시작!', onclick: () => startRounds() }));
  }

  /* ---------------------------------------------------------------- 3라운드 점수 게이지 */

  function cumulativeOf(entry, throughRound) {
    return entry.rounds.slice(0, throughRound).reduce((a, b) => a + b, 0);
  }

  function rankingThrough(roundCount) {
    return sim.entries
      .map((entry) => ({ entry, total: cumulativeOf(entry, roundCount) }))
      .sort((a, b) => b.total - a.total || (a.entry.isPlayer ? -1 : 1))
      .map((row, idx) => ({ ...row, rank: idx + 1 }));
  }

  function startRounds() {
    phase = 'contest';
    revealedRounds = 0;
    renderContest(true);
  }

  function startNextRound() {
    if (revealedRounds >= HARVEST_ROUNDS_V41.length) {
      renderResult();
      return;
    }
    renderContest(true);
  }

  function renderContest(animateNewRound = false) {
    clear(body);
    clear(foot);
    if (animTimer) {
      clearTimeout(animTimer);
      animTimer = null;
    }
    const targetRound = Math.min(HARVEST_ROUNDS_V41.length, revealedRounds + 1);
    const round = HARVEST_ROUNDS_V41[targetRound - 1];
    const roundEmoji = (event.roundEmojis && event.roundEmojis[targetRound - 1]) || '';
    const judgeLine = event.judgeLines[targetRound - 1] || '';
    const prevRanking = revealedRounds > 0 ? rankingThrough(revealedRounds) : null;
    const nextRanking = rankingThrough(targetRound);
    const maxTotal = Math.max(1, ...nextRanking.map((r) => r.total));
    const prevTotalOf = (id) => {
      if (revealedRounds === 0) return 0;
      const prev = prevRanking.find((r) => r.entry.id === id);
      return prev ? prev.total : 0;
    };
    const nextRankOf = (id) => (nextRanking.find((r) => r.entry.id === id) || {}).rank || 4;
    const prevRankOf = (id) => {
      if (!prevRanking) return nextRankOf(id);
      const prev = prevRanking.find((r) => r.entry.id === id);
      return prev ? prev.rank : 4;
    };

    body.appendChild(el('div', { class: 'hc-round-title', 'data-hc-round-title': String(targetRound), text: `${targetRound}라운드 · ${roundEmoji} ${round.name}` }));
    body.appendChild(el('div', { class: 'hc-round-sub', 'data-hc-judge-line': '1', text: judgeLine }));

    const lanes = el('div', { class: 'hc-lanes', 'data-hc-lanes': '1', 'data-hc-round': String(targetRound) });
    // 현재 순위 순서로 레인 배치(라운드가 넘어갈 때마다 실시간 순위 갱신)
    for (const row of nextRanking) {
      const entry = row.entry;
      const sprite = entry.isPlayer ? mySprite() : spriteUrlFor(entry.sprite, entry.pose);
      const prevTotal = prevTotalOf(entry.id);
      const newTotal = row.total;
      const roundScore = entry.rounds[targetRound - 1] || 0;
      const rankNow = nextRankOf(entry.id);
      const rankPrev = prevRankOf(entry.id);
      const laneImg = entry.isPlayer
        ? el('span', { class: 'hc-avatar', 'data-hc-player-avatar': '1', 'data-cut': 'happy' }, [
            el('img', { src: sprite, alt: entry.name, 'data-lane-sprite': 'player' }),
          ])
        : el('img', { src: sprite, alt: entry.name, 'data-lane-sprite': `${entry.sprite}_${entry.pose}` });
      const lane = el('div', {
        class: `hc-lane${entry.isPlayer ? ' is-player' : ''}`,
        'data-hc-lane': entry.id,
        'data-hc-rank': String(rankNow),
        'data-hc-prev-rank': String(rankPrev),
        'data-hc-total': String(newTotal),
        'data-hc-round-score': String(roundScore),
        style: { order: String(rankNow) },
      }, [
        el('span', { class: 'hl-rank', text: rankNow === 1 ? '🥇' : rankNow === 2 ? '🥈' : rankNow === 3 ? '🥉' : '4' }),
        laneImg,
        el('div', { class: 'hl-body' }, [
          el('div', { class: 'hl-name', text: `${entry.isPlayer ? '⭐ ' : ''}${entry.name}` }),
          el('div', { class: 'hl-gauge' }, [
            el('i', {
              'data-hc-gauge': entry.id,
              style: { width: `${Math.max(4, Math.round((prevTotal / maxTotal) * 100))}%` },
            }),
          ]),
        ]),
        el('div', { class: 'hl-score', 'data-hc-score': entry.id }, [
          `${newTotal}`,
          el('small', { text: `+${roundScore}` }),
        ]),
      ]);
      lanes.appendChild(lane);
    }
    body.appendChild(lanes);
    body.appendChild(
      el('p', {
        class: 'hc-intro',
        'data-hc-live-rank': nextRanking.map((r) => `${r.rank}위 ${r.entry.name}`).join(' · '),
        text: `중간 순위: ${nextRanking.map((r) => `${r.rank}위 ${r.entry.name}(${r.total})`).join(' · ')}`,
      })
    );

    const isFinalRound = targetRound >= HARVEST_ROUNDS_V41.length;
    const nextBtn = el('button', {
      type: 'button',
      class: 'btn primary grow',
      'data-hc-next': String(targetRound),
      'data-hc-final': isFinalRound ? '1' : '0',
      disabled: true,
      text: isFinalRound ? '🏆 최종 결과 발표' : `${targetRound + 1}라운드 ▶`,
    });
    nextBtn.addEventListener('click', () => {
      if (nextBtn.disabled) return;
      if (isFinalRound) {
        revealedRounds = targetRound;
        renderResult();
      } else {
        revealedRounds = targetRound;
        renderContest(true);
      }
    });
    foot.appendChild(nextBtn);

    // 게이지 애니메이션 — 다음 프레임에 실제 누적 점수 폭으로 늘린다 (0.85s 트랜지션)
    const animate = () => {
      for (const row of nextRanking) {
        const fill = lanes.querySelector(`[data-hc-gauge="${row.entry.id}"]`);
        if (fill) fill.style.width = `${Math.max(6, Math.round((row.total / maxTotal) * 100))}%`;
      }
    };
    if (animateNewRound) {
      requestAnimationFrame(() => setTimeout(animate, 60));
    } else {
      animate();
    }
    lanes.dataset.hcAnimated = '0';
    animTimer = setTimeout(() => {
      if (lanes.dataset.hcRound !== String(targetRound)) return;
      lanes.dataset.hcAnimated = '1';
      nextBtn.disabled = false;
    }, 1000);
    lanes.dataset.hcRound = String(targetRound);
    revealedRounds = targetRound;
  }

  /* ---------------------------------------------------------------- 최종 결과 · 상금/트로피 저장 */

  function renderResult() {
    phase = 'result';
    clear(body);
    clear(foot);
    const finalRanking = sim.ranking || sim.entries;
    const me = finalRanking.find((r) => r.isPlayer) || finalRanking[0];
    const reward = sim.reward;

    if (!resultApplied) {
      // 결과 첫 공개 시 한 번만 engine.state 에 상금·명성·트로피·계절 출전 기록을 반영한다
      resultApplied = e.applyHarvestContestResult({
        season: seasonId,
        seasonLabel: season.label,
        eventId: event.id,
        eventName: event.name,
        eventIcon: event.icon,
        rank: me.rank,
        reward,
        totalScore: me.total,
      });
      // v4.3 — 한 판이 끝났으니 이 종목에 적용된 버프 간식을 자동 소모 (결과 저장 성공 시에만)
      if (resultApplied && resultApplied.ok) {
        const consumed = consumeTitleMatchBuff(s, event.id);
        if (consumed.length) {
          resultApplied.buffConsumed = consumed.slice();
          try { if (typeof e.save === 'function') e.save(); } catch (err) { /* 무시 */ }
        }
      }
      if (me.rank === 1) sfx(playFestivalFirework);
      else sfx(playBrassWindchime);
      if (typeof shell.refresh === 'function') shell.refresh();
    }

    body.appendChild(el('div', { class: 'hc-round-title', 'data-hc-result-title': '1', text: `${event.icon} ${season.label} ${event.name} 최종 결과` }));
    const list = el('div', { class: 'hc-result', 'data-hc-result': '1' });
    for (const entry of finalRanking) {
      const rw = HARVEST_REWARDS_V41.find((r) => r.rank === entry.rank) || HARVEST_REWARDS_V41[HARVEST_REWARDS_V41.length - 1];
      const sprite = entry.isPlayer ? mySprite() : spriteUrlFor(entry.sprite, entry.pose);
      const rowImg = entry.isPlayer
        ? el('span', { class: 'hc-avatar hc-avatar--sm', 'data-hc-player-avatar': '1', 'data-cut': 'happy' }, [
            el('img', { src: sprite, alt: entry.name }),
          ])
        : el('img', { src: sprite, alt: entry.name, style: { width: '38px', height: '38px', objectFit: 'contain' } });
      list.appendChild(
        el('div', { class: `hc-result-row${entry.isPlayer ? ' is-player' : ''}`, 'data-hc-result-row': entry.id, 'data-hc-result-rank': String(entry.rank) }, [
          el('span', { class: 'hr-medal', text: rw.medalIcon }),
          rowImg,
          el('span', { class: 'hr-name', text: `${entry.isPlayer ? '⭐ ' : ''}${entry.name}${entry.isPlayer ? ` · ${rw.medal}` : ''}` }),
          el('span', { class: 'hr-total', text: `${entry.total}점` }),
        ])
      );
    }
    body.appendChild(list);

    const box = el('div', { class: 'hc-reward-box', 'data-hc-reward': '1', 'data-hc-player-rank': String(me.rank) }, [
      el('span', { class: 'hb-medal', text: reward.medalIcon }),
      el('b', { class: 'hb-title', text: `${season.label} ${event.name} · ${reward.medal}!` }),
      el('div', { class: 'hb-chips', 'data-hc-reward-chips': '1' }, [
        el('span', { class: 'chip', 'data-hc-reward-coins': String(reward.coins), text: `🪙 엽전 +${reward.coins}` }),
        el('span', { class: 'chip', 'data-hc-reward-fame': String(reward.fame), text: `✨ 명성 +${reward.fame}` }),
        el('span', { class: 'chip', text: `🏆 트로피 ${reward.medal}` }),
        el('span', { class: 'chip', text: `총점 ${me.total}` }),
        sim.power && sim.power.buffActive
          ? el('span', { class: 'chip hc-buff-chip', 'data-hc-result-buff': '1', 'data-hc-buff-consumed': (resultApplied && resultApplied.buffConsumed ? resultApplied.buffConsumed.join(',') : ((sim.power.buffDefs || []).map((d) => d.id).join(','))), text: `${(sim.power.buffDefs || []).map((d) => d.consumeLabel || `${d.icon} ${d.name} 버프 소모 완료`).join(' · ') || `${sim.power.buffLabel} 버프 소모 완료`} · 총점 ${sim.power.subtotal} → ${sim.power.total}` })
          : null,
      ]),
    ]);
    body.appendChild(box);
    body.appendChild(
      el('p', {
        class: 'hc-intro',
        'data-hc-season-locked': seasonId,
        text: `🏆 보유 트로피 ${(s.trophies || []).length}개 · 지갑 ${s.coins}🪙 · 명성 ${s.fame || 0} — 이번 ${season.label} 타이틀전 출전 완료! 트로피는 ☰ 메뉴 > 수첩에서도 언제든 볼 수 있어요.`,
      })
    );

    foot.appendChild(
      el('button', {
        type: 'button',
        class: 'btn primary grow',
        'data-hc-finish': '1',
        text: '확인',
        onclick: () => shell.close(),
      })
    );
    if (typeof shell.refresh === 'function') shell.refresh();
  }

  /* ---------------------------------------------------------------- 시작 */

  if (options.eventId) {
    beginIntro(options.eventId);
  } else if (gateNow().ok) {
    renderSelect();
  } else {
    renderNotice(gateNow());
  }

  return {
    close: () => shell.close(),
    getState: () => ({ phase, seasonId, eventId: event && event.id, sim, resultApplied }),
  };
}

export default openHarvestContest;
