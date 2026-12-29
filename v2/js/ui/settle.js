// 주간 정산 시트 — 생활 게이지 변화·의뢰 보상·4주 주기 전면 광고 자리
import { el } from './dom.js';
import { NEED_LABEL, STAT_LABEL, fillWeekTokens } from '../core/store.js';
import { catSpriteEl } from './cat_sprite.js';
// v2.5 P1 — 정산 문구와 실제 반영 수치 100% 일치 검증 (표시 불일치 전수 제거)
import { verifyWeeklySettleConsistency } from '../core/display_consistency_fix.js';
// v2.6 P0 — 정산 진입 시 열린 시트 일괄 자동 닫기 · 정산 잔액과 HUD 0ms 동기화
import { closeAllOverlaySheets, syncCoinsImmediate } from '../core/touch_budget_v26.js';
import { polishGameText } from '../core/polish_and_unique_events.js';
// v4.0 — 엽전 상한 9999 표기
import { COIN_CAP } from '../core/shop_single_source.js';
// v4.2.1 — 방치 누적 단일 출처(주간 정산 상시 표시·50/80% 경고·회복법)
import { neglectStatus } from '../core/v33_life_stat_balance.js';
// v4.2.1 — 피로(컨디션) 경고를 정산 시트 안 배너로도 보여 준다(토스트가 제목을 가리지 않게)
import { evaluateConditionTension } from '../core/meta_town_and_tension_v40.js';

export function openSettle(shell) {
  const engine = shell.engine;
  // v2.6 P0 — 돌봄 시트·상점 등 열려 있는 시트를 모두 닫고 정산으로 들어간다 (시트가 정산 위에 겹쳐 남지 않게)
  closeAllOverlaySheets([], shell);
  const before = {
    needs: { ...engine.state.needs },
    mood: engine.state.mood,
    stamina: engine.state.stats.stamina,
    coins: engine.state.coins,
  };
  const res = engine.settleWeek();
  // v2.6 P0 — 정산 합계(266 vs 268 같은) 지연 불일치 0: 같은 호출 스택에서 HUD 잔액을 즉시 같은 값으로 맞춘다
  syncCoinsImmediate(engine.state, 0);
  if (res.ending) {
    import('./ending.js').then((m) => m.openEnding(shell, res.ending));
    return;
  }
  const s = engine.state;

  // 실제 반영된 변화량(정산 전 스냅숏 → 정산 직후 상태) — 표시되는 모든 수치의 유일한 원본
  const actualDelta = {
    full: Math.round(s.needs.full - before.needs.full),
    clean: Math.round(s.needs.clean - before.needs.clean),
    health: Math.round(s.needs.health - before.needs.health),
    mood: Math.round(s.mood - before.mood),
    stamina: Math.round(s.stats.stamina - before.stamina),
    coins: Math.round(s.coins - before.coins),
  };
  const settleVerify = verifyWeeklySettleConsistency((res.settleMessage && res.settleMessage.text) || '', actualDelta);
  const rows = [];
  const row = (label, value, delta, unit = '') => {
    const d = Math.round(delta);
    rows.push(
      el('div', { class: 'settle-row' }, [
        el('span', { class: 'k', text: label }),
        el('span', { class: 'v', text: `${Math.round(value)}${unit}` }),
        el('span', { class: `d ${d > 0 ? 'up' : d < 0 ? 'down' : ''}`, text: d ? `${d > 0 ? '+' : ''}${d}` : '—' }),
      ])
    );
  };
  row('배부름', s.needs.full, actualDelta.full);
  row('청결', s.needs.clean, actualDelta.clean);
  row('건강', s.needs.health, actualDelta.health);
  row('기분', s.mood, actualDelta.mood);
  row('체력', s.stats.stamina, actualDelta.stamina);
  row('엽전', s.coins, actualDelta.coins);

  const rewardList = (res.rewards || []).map((q) =>
    el('div', { class: 'settle-row' }, [
      el('span', { class: 'k', text: '의뢰' }),
      el('span', { class: 'v', text: polishGameText(q.text), style: { fontWeight: '500', fontSize: '11.5px' } }),
      el('span', { class: 'd up', text: `+${q.creditedCoins ?? q.reward?.coins ?? 0}🪙 (엽전 변동에 포함)` }),
    ])
  );
  // v2.5 · v3.3 P1-2 — 엽전 변동 내역 합계 = 실제 엽전 변동 (모든 차감·보정 항목을 빠짐없이 표시, ledgerDiff === 0)
  const ledger = res.coinLedger || null;
  const ledgerItems = ledger && Array.isArray(ledger.items) && ledger.items.length
    ? ledger.items
    : ledger
      ? [
          ledger.quests ? { label: '주간 의뢰 보상', amount: ledger.quests } : null,
          ledger.base ? { label: '골목의 인심', amount: ledger.base } : null,
          ledger.festival ? { label: '축제 수입', amount: ledger.festival } : null,
          ledger.contest ? { label: '계절 품평회 보상', amount: ledger.contest } : null,
          ledger.upkeep ? { label: '주간 사료·돌봄비', amount: ledger.upkeep } : null,
          ledger.capCut ? { label: `보유 엽전 상한(${COIN_CAP}) 보정`, amount: ledger.capCut } : null,
        ].filter(Boolean)
      : [];
  const ledgerSum = ledgerItems.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
  const ledgerText = ledger
    ? `엽전 내역 · ${ledgerItems.length ? ledgerItems.map((it) => `${it.label} ${Number(it.amount) >= 0 ? '+' : ''}${Number(it.amount)}`).join(' · ') : '변동 없음'} = ${actualDelta.coins >= 0 ? '+' : ''}${actualDelta.coins}🪙`
    : null;
  const ledgerSumOk = ledger
    ? ledgerSum === actualDelta.coins && (ledger.ledgerDiff == null || ledger.ledgerDiff === 0)
    : null;
  const upkeepDetail = ledger && ledger.upkeepDetail ? ledger.upkeepDetail : null;
  // v4.11.1 — 결산 표기: 밥·물 Lv.2 / Lv.3 보너스 실수치를 기본 회복량·최대 회복량과 분리해 보여 준다 (적용 공식·실제 수치는 그대로)
  const azitBowl = ledger && ledger.azitBowl && Number(ledger.azitBowl.tier) >= 2 ? ledger.azitBowl : null;
  const recoverFeedActual = Number(ledger && ledger.feedRecover) || 0;
  const recoverCleanActual = Number(ledger && ledger.cleanRecover) || 0;
  const recoverFeedMax = Number(ledger && ledger.feedRecoverMax) || 0;
  const recoverCleanMax = Number(ledger && ledger.cleanRecoverMax) || 0;
  const recoverBaseFeed = Number(ledger && ledger.baseFeedRecover) || 22;
  const recoverBaseClean = Number(ledger && ledger.baseCleanRecover) || 18;
  let recoverText = '';
  if (azitBowl) {
    const bowlCapped = recoverFeedActual < recoverFeedMax || recoverCleanActual < recoverCleanMax;
    recoverText = ` — 주간 사료 급여로 배부름 +${recoverFeedActual} · 청결 +${recoverCleanActual}`
      + ` (기본 배부름 +${recoverBaseFeed} · 청결 +${recoverBaseClean} + 🥣 밥·물 Lv.${azitBowl.tier}「${azitBowl.name}」 보너스 배부름 +${azitBowl.weeklyFull} · 청결 +${azitBowl.weeklyClean}`
      + ` = 최대 배부름 +${recoverFeedMax} · 청결 +${recoverCleanMax}${bowlCapped ? ' · 현재 수치·상한 100 반영' : ''})`;
  } else if (recoverFeedActual || recoverCleanActual) {
    recoverText = ` — 주간 사료 급여로 배부름 +${recoverFeedActual}${recoverCleanActual ? ` · 청결 +${recoverCleanActual}` : ''}`;
  }

  // 주간 결산 — 내 고양이 스프라이트를 함께 보여 준다(늦은 밤 마감이면 졸린 표정)
  const settleCut = engine.phase === 'night' ? 'sleepy' : 'happy';
  const catArt = el('div', { class: 'settle-cat', 'data-cat-sprite': 'shown' }, [
    el('span', { class: 'settle-cat-shadow', 'aria-hidden': 'true' }),
    catSpriteEl(engine, { cut: settleCut, className: 'settle-cat-sprite', role: 'settle-cat' }),
    el('span', { class: 'settle-cat-name', text: s.catName || '내 고양이' }),
  ]);

  // v4.2 — 살림 위기(파산·방치) 경고 배너: 1/3주 살림이 빠듯해요 · 2/3주 이대로면 떠나갈지 몰라요
  const strainWarn = res.householdStrain && res.householdStrain.warning ? res.householdStrain.warning : null;
  const strainBanner = strainWarn
    ? el('div', {
        class: `v42-strain-warning is-${strainWarn.level}`,
        'data-strain-warning': strainWarn.level,
        'data-strain-streak': String(strainWarn.streak),
        style: strainWarn.level === 'danger'
          ? { padding: '10px 12px', borderRadius: '12px', background: '#fde8e8', color: '#9b1c1c', border: '1.5px solid #f0a3a3', fontSize: '12px', fontWeight: '800', lineHeight: '1.45' }
          : { padding: '10px 12px', borderRadius: '12px', background: '#fef3c7', color: '#8a4a0e', border: '1.5px solid #fcd34d', fontSize: '12px', fontWeight: '800', lineHeight: '1.45' },
      }, [
        el('div', { class: 'v42-strain-title', text: strainWarn.label }),
        el('div', { class: 'v42-strain-msg', text: strainWarn.message }),
      ])
    : null;

  // v4.2.1 — 방치 누적 상시 표시(정의·현재치·회복법) + 50%/80% 위험 구간 경고 (단일 출처: v33 neglectStatus)
  const lb421 = res.lifeBalance || {};
  const neglect421 = lb421.neglect || neglectStatus(s);
  const weekKind421 = lb421.weekKind || null;
  const neglectWarnLevel421 = neglect421.warn80 ? '80' : neglect421.warn50 ? '50' : 'none';
  const neglectBox421 = el('div', {
    class: `v421-neglect-box is-${neglect421.level}`,
    'data-neglect-weeks': String(neglect421.weeks),
    'data-neglect-limit': String(neglect421.limit),
    'data-neglect-pct': String(neglect421.pct),
    'data-neglect-level': neglect421.level,
    'data-neglect-week-kind': weekKind421 || '',
    'data-neglect-recovered': String(lb421.recoveredNeglect || 0),
  }, [
    el('div', { class: 'v421-neglect-head', 'data-neglect-counter': '1', text: `🕯️ 방치 누적 ${neglect421.weeks} / ${neglect421.limit}주 (${neglect421.pct}%) — ${neglect421.label}` }),
    el('div', { class: 'v421-neglect-def', 'data-neglect-definition': '1', text: `방치 주 = 스케줄(3칸)도 돌봄(🥣)도 외출·미니게임(손맛 놀이)도 하지 않고 넘긴 무행동 주 · 스케줄을 실행한 주는 방치로 세지 않아요(결핍 주).` }),
    el('div', {
      class: 'v421-neglect-week',
      'data-neglect-week-line': '1',
      text: weekKind421 === 'neglect'
        ? `이번 주: 무행동 → 방치 +1주 (누적 ${neglect421.weeks}주${neglect421.warn50 ? '' : '·생활 수치 결핍 시 건강 하락'})`
        : weekKind421 === 'deficit'
          ? `이번 주: 스케줄 실행(방치 아님) · 생활 수치 결핍 주 +1 (누적 결핍 ${neglect421.deficitWeeks}주)`
          : `이번 주: 잘 돌본 주 ✓${lb421.recoveredNeglect ? ` → 방치 -${lb421.recoveredNeglect}주 회복` : ''}`,
    }),
    el('div', {
      class: 'v421-neglect-recovery',
      'data-neglect-recovery': '1',
      text: `회복법: ${neglect421.recoveryRule}${neglect421.weeks > 0 ? ` · 지금 ${neglect421.weeks}주 → 잘 돌본 주 ${neglect421.needGoodWeeks}번이면 0주` : ''}`,
    }),
    neglect421.warn50
      ? el('div', {
          class: `v421-neglect-warning is-${neglectWarnLevel421}`,
          'data-neglect-warning': neglectWarnLevel421,
          text: neglect421.warn80
            ? `🚨 방치 누적 ${neglect421.weeks}/${neglect421.limit}주 (${neglect421.pct}%, 80% 구간 돌파) — 임계까지 ${neglect421.remaining}주! 이대로면 '차가운 밤' 엔딩으로 이어져요. 회복: 잘 돌본 주 1번 = 방치 -1주 → 잘 돌본 주 ${neglect421.needGoodWeeks}번이면 0주.`
            : `⚠️ 방치 누적 ${neglect421.weeks}/${neglect421.limit}주 (${neglect421.pct}%, 50% 구간 진입) — 방치가 ${neglect421.limit}주에 닿으면 '차가운 밤' 엔딩. 회복: 잘 돌본 주 1번 = 방치 -1주 → 잘 돌본 주 ${neglect421.needGoodWeeks}번이면 0주.`,
        })
      : null,
  ]);

  // v4.2.1 — 피로(컨디션) 경고 배너: 토스트가 정산 제목을 가리지 않게 시트 안에서 한 번 더 보여 준다
  const tension421 = evaluateConditionTension(s);
  const tensionBanner421 = tension421.level !== 'normal'
    ? el('div', {
        class: `v40-tension-banner is-${tension421.level}`,
        'data-settle-tension': tension421.level,
        text: `${tension421.level === 'crisis' ? '🚨' : '⚠️'} [${tension421.label}] ${tension421.message}`,
      })
    : null;

  const body = el('div', { class: 'sheet-body' }, [
    el('div', { class: 'settle' }, [
      catArt,
      strainBanner,
      tensionBanner421,
      neglectBox421,
      el('div', { class: 'wk', text: `${res.finishedWeek}주차 마감 · 다음은 ${res.nextWeek}주차` }),
      el('h2', { text: `${res.finishedWeek}주를 함께 보냈어요` }),
      settleVerify.text
        ? el('div', {
            class: 'settle-msg',
            'data-settle-week': String(res.finishedWeek),
            'data-settle-verify': settleVerify.ok ? 'ok' : 'mismatch',
            'data-settle-delta': settleVerify.verifiedDeltaText,
            text: settleVerify.text,
          })
        : null,
      el('div', { class: 'settle-rows', 'data-settle-actual': JSON.stringify(actualDelta), 'data-hud-coins-sync': String(s.coins), 'data-ledger-diff': ledger && ledger.ledgerDiff != null ? String(ledger.ledgerDiff) : '' }, [...rows, ...rewardList]),
      ledgerText ? el('div', { class: 'town-tip settle-ledger', 'data-ledger-ok': ledgerSumOk ? '1' : '0', 'data-ledger-diff': ledger && ledger.ledgerDiff != null ? String(ledger.ledgerDiff) : '', text: ledgerText }) : null,
      upkeepDetail
        ? el('div', {
            class: 'town-tip v3-settle-upkeep',
            'data-settle-upkeep': String(upkeepDetail.totalCost),
            'data-settle-upkeep-base': String(upkeepDetail.basicNetCost != null ? upkeepDetail.basicNetCost : ''),
            'data-settle-upkeep-surplus': String(upkeepDetail.surplusCareCost != null ? upkeepDetail.surplusCareCost : ''),
            'data-settle-upkeep-surplus-net': String(upkeepDetail.surplusNetCost != null ? upkeepDetail.surplusNetCost : ''),
            'data-settle-upkeep-consumable': String(upkeepDetail.consumableCost != null ? upkeepDetail.consumableCost : ''),
            'data-settle-upkeep-food-stock': String(upkeepDetail.foodStockDiscount != null ? upkeepDetail.foodStockDiscount : ''),
            'data-settle-bowl-tier': String(azitBowl ? azitBowl.tier : 0),
            'data-settle-bowl-name': azitBowl ? azitBowl.name : '',
            'data-settle-feed-recover': String(recoverFeedActual),
            'data-settle-clean-recover': String(recoverCleanActual),
            'data-settle-feed-max': String(recoverFeedMax),
            'data-settle-clean-max': String(recoverCleanMax),
            'data-settle-feed-bonus': String(azitBowl ? azitBowl.weeklyFull : 0),
            'data-settle-clean-bonus': String(azitBowl ? azitBowl.weeklyClean : 0),
            text: `🏠 ${upkeepDetail.breakdownText}${recoverText}`,
          })
        : null,
      res.interstitial
        ? el('div', { class: 'ad-slot' }, [
            el('b', { text: '잠깐 쉬어가는 시간' }),
            el('span', { text: '다음 주에도 골목에서 만나요 — 잠시 숨을 고르는 시간이에요.' }),
          ])
        : null,
      (res.newAlbum || []).length
        ? el('div', { class: 'town-tip', text: `📷 새 앨범 ${res.newAlbum.length}장이 열렸습니다.` })
        : null,
      // v3.0 — 이번 주 3칸 스케줄 실행 결과 요약 (v4.9: 등급 보상 S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 자동 70%)
      res.schedule && res.schedule.slots && res.schedule.slots.length
        ? (() => {
            const pctOfSlot = (slot) => {
              if (slot.rewardPct != null && Number.isFinite(Number(slot.rewardPct))) return Number(slot.rewardPct);
              return Math.round((Number(slot.directPlayBoost) || 1) * 100);
            };
            const boostedSlots = res.schedule.slots.filter((slot) => pctOfSlot(slot) > 100);
            // v4.10 — 동네 인사(냥냥짝)·훈련/그루밍(냥냥팡) 칸이 직접 플레이 미니게임이 되어 '상황 선택' 구분은 rewardMode === 'choice' 만
            const choiceBoosted = boostedSlots.filter((slot) => slot.rewardMode === 'choice');
            const manualBoosted = boostedSlots.filter((slot) => slot.rewardMode !== 'choice');
            const maxPct = boostedSlots.reduce((m, slot) => Math.max(m, pctOfSlot(slot)), 100);
            const pctList = (arr) => [...new Set(arr.map(pctOfSlot))].sort((a, b) => b - a).map((p) => `${p}%`).join('·');
            return el(
              'div',
              {
                class: 'v3-settle-schedule',
                'data-settle-schedule': String(res.schedule.slots.length),
                'data-direct-bonus-slots': String(boostedSlots.length),
              },
              [
                el('div', { class: 'v3-settle-schedule-title', text: '📅 이번 주 스케줄 결산' }),
                boostedSlots.length
                  ? el('div', { class: 'v40-settle-bonus-box', 'data-direct-bonus': String(maxPct), 'data-bonus-percent': String(maxPct), role: 'status' }, [
                      el('div', {
                        class: 'v40-settle-bonus-main',
                        text: manualBoosted.length
                          ? `👑 직접 플레이 ${pctList(manualBoosted)} 보너스 적용!`
                          : `💬 좋은 선택 ${pctList(choiceBoosted)} 보너스 적용!`,
                      }),
                      el('div', {
                        class: 'v40-settle-bonus-sub',
                        text: [manualBoosted.length ? `직접 플레이 ${manualBoosted.length}칸(${pctList(manualBoosted)})` : '', choiceBoosted.length ? `상황 선택 ${choiceBoosted.length}칸(${pctList(choiceBoosted)})` : ''].filter(Boolean).join(' · ') + ' · B 100% 기준 대비 추가 성장·엽전 보너스가 반영됐어요!',
                      }),
                    ])
                  : null,
                ...res.schedule.slots.map((slot) => {
                  // v4.10.1 (알밤2호 S-2) — 칸별 성장 표시 = 스케줄 성장(appliedStats) + 미니게임 자체 성장(manualDelta) 합산
                  const combinedStats = {};
                  for (const [k, v] of Object.entries(slot.appliedStats || {})) {
                    if (Number(v)) combinedStats[k] = (combinedStats[k] || 0) + Number(v);
                  }
                  for (const [k, v] of Object.entries(slot.manualDelta || {})) {
                    if (Number(v)) combinedStats[k] = (combinedStats[k] || 0) + Number(v);
                  }
                  const statText = Object.entries(combinedStats)
                    .filter(([, v]) => v)
                    .map(([k, v]) => `${STAT_LABEL[k] || k} ${v > 0 ? '+' : ''}${v}`)
                    .join(' · ');
                  // v4.6 — 칸별 엽전 수입(스케줄 엽전 + 직접 미니게임 엽전)과 상한 초과 앨범 조각을 빠짐없이 표시
                  const slotCoins = Math.round(Number(slot.coinGain) || 0);
                  const manualCoins = Math.round(Number(slot.manualCoins) || 0);
                  const shardGain = Math.round(Number(slot.albumShardsGained) || 0);
                  const parts = [
                    statText,
                    slotCoins || manualCoins ? `엽전 +${slotCoins + manualCoins}${manualCoins ? ` (미니게임 +${manualCoins})` : ''}` : '',
                    shardGain ? `🧩 앨범 조각 +${shardGain}` : '',
                    slot.foodGain ? `사료 +${slot.foodGain}` : '',
                  ].filter(Boolean).join(' · ');
                  const boostPct = pctOfSlot(slot);
                  const mode = String(slot.rewardMode || (boostPct === 70 ? 'auto' : 'manual'));
                  const gradeTxt = slot.grade === 'auto' || mode === 'auto' || mode === 'choice-fold' ? '' : String(slot.grade || '');
                  const badgeIcon = mode === 'auto' ? '🤖' : mode === 'choice-fold' ? '📖' : mode === 'choice' ? '💬' : '✋';
                  return el(
                    'div',
                    {
                      class: 'settle-row v3-settle-slot',
                      'data-slot-boost': String(boostPct),
                      'data-slot-pct': String(boostPct),
                      'data-slot-mode': mode,
                      'data-slot-grade': String(slot.grade || ''),
                      'data-slot-activity': String(slot.activityId || ''),
                      'data-slot-coins': String(slotCoins),
                      'data-slot-minigame-coins': String(manualCoins),
                      'data-slot-total-coins': String(slotCoins + manualCoins),
                      'data-slot-manual-delta': JSON.stringify(slot.manualDelta || {}),
                      'data-slot-combined-stats': JSON.stringify(combinedStats),
                      'data-slot-album-shards': String(shardGain),
                    },
                    [
                      el('span', { class: 'k', text: `${slot.activityIcon || ''} ${slot.activityLabel || '일정'}`.trim() }),
                      el('span', { class: 'v', text: `${slot.skippedWithLightning ? '⚡ ' : ''}${parts || '기분 회복'}`, style: { fontWeight: '600', fontSize: '11px' } }),
                      el('span', { class: 'd up' }, [
                        gradeTxt ? el('span', { class: 'v40-slot-grade', text: gradeTxt }) : null,
                        // v4.10.3 (R-4) — 공백 전용 텍스트 노드(' ')는 DOM trim 에서 살아남아 'F ✋ 60%' 로 떨어지게 한다 (+ CSS margin-left 2px)
                        gradeTxt ? ' ' : null,
                        boostPct !== 100 || mode !== 'manual'
                          ? el('span', {
                              class: 'v40-slot-bonus',
                              'data-slot-bonus': String(boostPct),
                              text: `${badgeIcon} ${boostPct}%`,
                            })
                          : null,
                      ]),
                    ]
                  );
                }),
                (() => {
                  const tot = res.schedule.slots.reduce((n, sl) => n + Math.round(Number(sl.coinGain) || 0) + Math.round(Number(sl.manualCoins) || 0), 0);
                  const shardTot = res.schedule.slots.reduce((n, sl) => n + Math.round(Number(sl.albumShardsGained) || 0), 0);
                  if (!tot && !shardTot) return null;
                  return el('div', {
                    class: 'settle-row v3-settle-slot-total',
                    'data-settle-slot-coins': String(tot),
                    'data-settle-slot-shards': String(shardTot),
                  }, [
                    el('span', { class: 'k', text: '칸별 합계' }),
                    el('span', { class: 'v', text: `💰 엽전 +${tot}🪙 (엽전 잔액 반영)${shardTot ? ` · 🧩 앨범 조각 +${shardTot}` : ''}`, style: { fontWeight: '700', fontSize: '11px' } }),
                    el('span', { class: 'd up', text: `${res.schedule.slots.length}칸` }),
                  ]);
                })(),
              ]
            );
          })()
        : null,
      // v4.2 — 17종 미니게임 해금 안내 배너 제거 (스케줄은 핵심 3종 + 상황 선택 2종으로 운영)
      null,
      // v4.1.1 — 강제로 띄우지 않은 이야기(꿈·서사)는 주간 결산 뒤 '원하면 펼쳐 보는' 접힌 목록으로만 조용히 안내
      (() => {
        const arc = typeof engine.journalArchive === 'function' ? engine.journalArchive() : null;
        if (!arc) return null;
        const wk = res.finishedWeek;
        const dreams = (arc.dreams || []).filter((d) => d && d.week === wk);
        const stories = (arc.narratives || []).filter((n) => n && n.week === wk);
        const total = dreams.length + stories.length;
        if (!total) return null;
        return el('details', { class: 'settle-archive', 'data-settle-archive': String(total) }, [
          el('summary', { text: `📖 이번 주에 접어 둔 이야기 ${total}편 (주 정산 뒤 한꺼번에 모음 · 펼쳐 보기)` }),
          ...dreams.map((d) => el('div', { class: 'settle-archive-item', 'data-archive-kind': 'dream', text: `🌙 ${d.title || '꿈'}` })),
          // v4.5 — 흘러간 선택 칸의 접힌 이야기도 제목 + 한 줄 요약으로 모아 보여 준다
          ...stories.map((n) => el('div', { class: 'settle-archive-item', 'data-archive-kind': 'story', 'data-archive-id': n.id || '', 'data-archive-folded': n.id && String(n.id).startsWith('slot_choice:') ? '1' : '0' }, [
            el('div', { class: 'settle-archive-title', text: `📖 ${fillWeekTokens(n.title || '이야기', n.week || wk)}` }),
            n.body
              ? el('div', { class: 'settle-archive-body', text: fillWeekTokens(n.body, n.week || wk), style: { fontWeight: '500', fontSize: '10.5px', color: '#6b5a48', lineHeight: '1.4', marginTop: '2px' } })
              : null,
          ])),
          el('button', {
            type: 'button',
            class: 'btn ghost small settle-archive-open',
            'data-settle-archive-open': '1',
            text: '수첩에서 펼쳐 보기',
            onclick: () => {
              import('./v35_journal_ui.js').then((m) => m.openV35JournalSheet(shell));
            },
          }),
        ]);
      })(),
      res.contest
        ? el('div', { class: 'town-tip v3-settle-contest', 'data-settle-contest': res.contest.rank, text: `${res.contest.emoji} ${res.contest.title} — ${res.contest.rank} (${res.contest.score}점 · 엽전 +${res.contest.rewardCoins})` })
        : null,
      // v3.5 — 후반(17~52주) 특별 주간 의뢰 · 성장 단계 목표 달성 결산
      res.lateGame && (res.lateGame.questCompleted || res.lateGame.stageGoalCompleted)
        ? el('div', {
            class: 'town-tip v35-late-settle',
            'data-v35-settle-quest': res.lateGame.questCompleted ? res.lateGame.questCompleted.id : '',
            'data-v35-settle-goal': res.lateGame.stageGoalCompleted ? res.lateGame.stageGoalCompleted.id : '',
            'data-v35-settle-coins': String(res.lateGame.coins || 0),
            text: [
              res.lateGame.questCompleted ? `✨ 특별 주간 의뢰 완료: ${res.lateGame.questCompleted.title}` : '',
              res.lateGame.stageGoalCompleted ? `🌱 성장 목표 달성: ${res.lateGame.stageGoalCompleted.title} — 칭호 「${res.lateGame.stageGoalCompleted.reward?.title || ''}」` : '',
              res.lateGame.coins ? `엽전 +${res.lateGame.coins}` : '',
            ].filter(Boolean).join(' · '),
          })
        : null,
      // 9차 — 사료 자리 점유 버프 정산 표시
      res.territory
        ? el('div', {
            class: 'town-tip territory-settle-tip',
            text: `🍽️ ${res.territory.name} 버프 — 배부름 +${res.territory.fullness}${res.territory.saved ? ` · 사료비 ${res.territory.saved}🪙 절약` : ''} · ${res.territory.expired ? '이번 주로 점유 종료' : `${res.territory.weeksLeft}주 남음`}`,
          })
        : null,
      res.freeFoodWeekUsed
        ? el('div', { class: 'town-tip free-food-settle-tip', text: `🥣 벨라의 최고급 사료 — 이번 주 사료비 0엽전 (${res.freeFoodWeeks}주 남음)` })
        : null,
      el('div', { class: 'town-tip', text: '아지트로 돌아가 고양이와 다음 한 주를 준비해 보세요.' }),
    ]),
  ]);

  const foot = el('div', { class: 'sheet-foot' }, [
    el('button', {
      class: 'btn primary grow settle-next-btn',
      text: `${res.nextWeek}주차로 (다음 주 시작)`,
      onclick: () => {
        // v2.5 — 정산 카드 안에서 다음 주 시작까지 원탭 (방금 마감한 주의 마지막 터치 1회)
        if (typeof shell.engine.recordSettleNextTouch === 'function') shell.engine.recordSettleNextTouch(res.finishedWeek, res.nextWeek);
        else shell.engine.recordActualTouch('settle_next', `week${res.nextWeek}`);
        shell.close();
        shell.announceAlbum(res.newAlbum || []);
        shell.mount('home');
        import('./story_flow.js').then((m) => m.runPending(shell));
      },
    }),
  ]);

  shell.open(el('div', { class: 'sheet' }, [el('div', { class: 'sheet-head' }, [el('h3', { text: '주간 정산' })]), body, foot]), { dismissible: false });
}

export default openSettle;
