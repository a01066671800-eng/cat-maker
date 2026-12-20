// 주간 의뢰 · 연속 서사 진행판 · v3.5 후반(17~52주) 성장 목표/라이벌 평가전/특별 주간 의뢰
import { el, clear } from './dom.js';
import { chainProgress } from '../data/story_chains.js';
import { STAT_LABEL } from '../core/store.js';

const STAT_KO = { ...STAT_LABEL, health: '건강', mood: '기분', fullness: '배부름', cleanliness: '청결', full: '배부름', clean: '청결' };

function statLine(label, cur, target, ok) {
  return `${label} ${Math.round(cur)}/${target} ${ok ? '✅' : '부족'}`;
}

function rewardText(reward = {}) {
  const parts = [];
  if (reward.coins) parts.push(`엽전 +${reward.coins}`);
  for (const [k, v] of Object.entries(reward.stats || {})) {
    if (!v) continue;
    const key = k === 'obed' ? 'obedience' : k === 'curious' ? 'curiosity' : k;
    parts.push(`${STAT_KO[key] || key} ${v > 0 ? '+' : ''}${v}`);
  }
  if (reward.title) parts.push(`칭호 「${reward.title}」`);
  if (reward.titleBadge) parts.push(`칭호 「${reward.titleBadge}」`);
  return parts.join(' · ');
}

export function mountQuests(shell, root) {
  const e = shell.engine;
  const list = el('div');
  const late = el('div', { class: 'v35-late-section', 'data-v35-late': '1' });
  const chains = el('div');
  root.appendChild(
    el('div', { class: 'quests' }, [
      el('div', { class: 'town-head' }, [
        el('h2', { text: `${e.state.week}주차 의뢰` }),
        el('span', { class: 'sub', text: `달성 ${(e.state.quests || []).filter((q) => q.done).length} / ${(e.state.quests || []).length}` }),
      ]),
      late,
      list,
      el('div', { class: 'section-title' }, ['이어지는 이야기', el('span', { text: '초반의 선택이 몇 주 뒤에 돌아옵니다' })]),
      chains,
      el('div', { class: 'town-tip', text: '의뢰 보상은 주간 정산에서 한꺼번에 들어옵니다. 연속 서사는 정해진 주차에 자동으로 열립니다.' }),
    ])
  );

  let trialResult = null;

  function renderLate() {
    clear(late);
    const info = typeof e.lateGameStatus === 'function' ? e.lateGameStatus() : null;
    if (!info) return;
    const stageLine = el('div', { class: 'town-tip', 'data-v35-late-stage': info.stage.id, text: `🌱 성장 단계 ${info.stage.label} (${info.week}주차) · 후반 목표는 17주차와 35주차에 열려요` });
    if (!info.goal && !info.activeWeeklyQuest && !(info.dueTrials || []).length) {
      late.appendChild(stageLine);
      return;
    }
    late.appendChild(stageLine);

    // 1) 성장 단계 목표
    if (info.goal) {
      const g = info.goal;
      const req = g.requirements || {};
      const stateText = info.goalCompleted ? '달성 ✅' : info.goalUnlocked ? '진행 중' : '17주차·35주차에 열려요';
      const rows = [];
      if (req.minTop2Stat) {
        const second = info.topStats[1] || { value: 0 };
        rows.push(statLine('주요 스탯 2위', second.value, req.minTop2Stat, second.value >= req.minTop2Stat));
      }
      if (req.minTop1Stat) {
        const first = info.topStats[0] || { value: 0 };
        rows.push(statLine('주력 스탯 1위', first.value, req.minTop1Stat, first.value >= req.minTop1Stat));
      }
      if (req.minRivalWins) rows.push(statLine('라이벌 평가전 승리', info.rivalWins, req.minRivalWins, info.rivalWins >= req.minRivalWins));
      late.appendChild(
        el('div', { class: 'card v35-goal', 'data-goal-id': g.id, 'data-goal-unlocked': info.goalUnlocked ? '1' : '0', 'data-goal-completed': info.goalCompleted ? '1' : '0' }, [
          el('div', { class: 'qtext', text: `🌱 성장 목표: ${g.title} — ${stateText}` }),
          el('div', { class: 'qmeta', text: g.description }),
          el('div', { class: 'qmeta', 'data-goal-progress': '1', text: rows.join(' · ') }),
          el('div', { class: 'qmeta', text: `보상: ${rewardText(g.reward)}` }),
        ])
      );
    }

    // 2) 특별 주간 의뢰 (3주 간격)
    if (info.activeWeeklyQuest) {
      const q = info.activeWeeklyQuest;
      const done = !!q.completed;
      late.appendChild(
        el('div', { class: 'card v35-special-quest', 'data-quest-id': q.id, 'data-quest-completed': done ? '1' : '0', 'data-quest-progress': `${q.progress}/${q.requiredCount}` }, [
          el('div', { class: 'qtext', text: `✨ 특별 주간 의뢰: ${q.title}${done ? ' — 완료 ✅' : ''}` }),
          el('div', { class: 'qmeta', text: `${q.requiredSlotLabel || q.requiredSlot} ${q.requiredCount}회 중 ${q.progress}회 · ${q.assignedWeek}~${q.expiresWeek}주차` }),
          el('div', { class: 'qmeta', text: `보상: ${rewardText(q.reward)}` }),
        ])
      );
    }

    // 3) 라이벌 평가전 (20·28·38·48주차)
    if ((info.trialPreviews || []).length) {
      late.appendChild(el('div', { class: 'section-title' }, ['⚔️ 라이벌 평가전', el('span', { text: `${info.trialPreviews.length}개 대기` })]));
      for (const pv of info.trialPreviews) {
        if (!pv || !pv.ok) continue;
        const t = pv.trial;
        const doneNow = (info.completedRivalTrials || []).includes(t.id);
        const card = el('div', {
          class: 'card v35-rival-trial',
          'data-trial-id': t.id,
          'data-trial-week': String(t.week),
          'data-can-win': pv.canWin ? '1' : '0',
          'data-trial-completed': doneNow ? '1' : '0',
        }, [
          el('div', { class: 'qtext', text: `⚔️ ${t.title}` }),
          el('div', { class: 'qmeta', text: `상대: ${t.rivalName} · ${t.week}주차 평가전` }),
          el('div', { class: 'qmeta', 'data-trial-conditions': '1', text: `${statLine(STAT_KO[pv.primary.stat] || pv.primary.stat, pv.primary.current, pv.primary.target, pv.primary.ok)} · ${statLine(STAT_KO[pv.secondary.stat] || pv.secondary.stat, pv.secondary.current, pv.secondary.target, pv.secondary.ok)}` }),
          el('div', { class: 'qmeta', text: `승리 보상: ${rewardText(t.winReward)}` }),
          el('button', {
            type: 'button',
            class: 'btn primary v35-trial-btn',
            'data-trial-id': t.id,
            text: '⚔️ 평가전 도전',
            onclick: () => {
              const res = e.challengeRivalTrial(t.id);
              trialResult = res;
              if (res && res.ok) shell.toast(res.message, 2600);
              render();
              shell.refresh();
            },
          }),
        ]);
        late.appendChild(card);
      }
    }

    // 3-b) 방금 치른 라이벌 평가전 결과 (완료된 평가전은 대기 목록에서 빠지므로 별도 표시)
    if (trialResult && trialResult.ok) {
      late.appendChild(
        el('div', {
          class: `result-box v35-trial-result${trialResult.won ? ' win' : ' lose'}`,
          'data-trial-result': trialResult.trialId,
          'data-trial-id': trialResult.trialId,
          'data-trial-won': trialResult.won ? '1' : '0',
          text: `${trialResult.won ? '🏆 승리!' : '💦 패배…'} ${trialResult.message}${trialResult.titleAwarded ? ` · 칭호 「${trialResult.titleAwarded}」` : ''}`,
        })
      );
    }

    // 4) 칭호 마일스톤 진행도
    const tm = info.titleMilestones || {};
    late.appendChild(
      el('div', {
        class: 'town-tip v35-milestones',
        'data-v35-milestones': '1',
        'data-direct-play': String(tm.direct_play || 0),
        'data-rival-wins': String(tm.rival_wins || 0),
        'data-quests-cleared': String(tm.quests_cleared || 0),
        text: `🏅 칭호 마일스톤 — 직접 플레이 ${tm.direct_play || 0} · 평가전 승리 ${tm.rival_wins || 0} · 특별 의뢰 ${tm.quests_cleared || 0}${(info.earnedTitles || []).length ? ` · 보유 칭호 ${info.earnedTitles.join(', ')}` : ''}`,
      })
    );
  }

  function render() {
    const qs = e.state.quests || [];
    renderLate();
    clear(list);
    if (!qs.length) {
      list.appendChild(el('div', { class: 'card' }, [el('p', { text: '이번 주 의뢰가 없습니다. 다음 주에 새로 발급됩니다.' })]));
    }
    for (const q of qs) {
      const pct = Math.round((q.progress / q.need) * 100);
      list.appendChild(
        el('div', { class: `quest${q.done ? ' done' : ''}` }, [
          el('span', { class: 'qico', text: q.done ? '✅' : '📜' }),
          el('div', { class: 'qbody' }, [
            el('div', { class: 'qtext', text: q.text }),
            el('div', { class: 'qprog' }, [el('i', { style: { width: `${pct}%` } })]),
            el('div', { class: 'qmeta', text: q.done ? '완료 · 정산에서 보상 지급' : `${q.progress} / ${q.need}` }),
          ]),
          el('span', { class: 'qreward', text: `+${q.reward?.coins || 0}🪙` }),
        ])
      );
    }

    clear(chains);
    for (const c of chainProgress(e.state)) {
      chains.appendChild(
        el('div', { class: 'quest' }, [
          el('span', { class: 'qico', text: c.done >= c.total ? '🌙' : c.done ? '📖' : '🕯️' }),
          el('div', { class: 'qbody' }, [
            el('div', { class: 'qtext', text: c.title }),
            el('div', { class: 'qmeta', text: `${c.done} / ${c.total} 장 · ${c.done >= c.total ? '완결' : c.done ? '이어지는 중' : '아직 시작 전'}` }),
          ]),
        ])
      );
    }
  }

  render();
  return { update: render, destroy() {} };
}

export default mountQuests;
