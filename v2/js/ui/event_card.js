// 동네 탐험 이벤트 · 연속 서사 시트
import { pickParticleKo } from '../core/particles_v49.js';
import { el } from './dom.js';
import { sceneBg, bgUrl, sceneBgFit, townBgFit, eventSpecialArt, eventBgFit, rareArt, rareArtInfo, rareArtOwnBreed, bgHasCat } from '../data/art_map.js';
import { catSpriteEl, catCutForResult, catCutForEvent } from './cat_sprite.js';
import { STAT_LABEL, fillWeekTokens } from '../core/store.js';
import { NODE_META, TOWN_NODES } from '../data/town_map.js';
import { filterCappedGainsV411 } from '../core/stat_display_v411.js';
import { assetUrl } from './dom.js';
// v2.6 P1 — 문구·오타 정규화 가드 (영문 스탯 키·건너뛰여요·띄어쓰기 깨짐)
import { polishGameText } from '../core/polish_and_unique_events.js';

const TYPE_LABEL = { encounter: '돌발 인연', hidden_item: '숨은 보물', npc_quest: '단골 의뢰', breed: '품종 에피소드' };
// v2.5 P0 — 결과 카드의 '계속'을 자동으로 진행해 결과 닫기 터치를 없앤다 (원하면 누르면 즉시 진행)
// v3.0 — 2.6초 강제 자동 진행 폐기(모든 전환은 플레이어의 '계속' 터치로)
const RESULT_AUTO_ADVANCE_MS = 0;

/** 9차 — 희귀 순간 해금 카드: 전용 폴라로이드 그림(assets/art/rare/) 1:1 표시
 *  v2.2 — 내 품종으로 그려진 판이 없으면(다른 품종 고양이가 그려진 그림) '내 고양이' 스프라이트 배지를 함께 단다. */
function rareArtCard(m, engine = null) {
  const suffix = engine?.breed?.artSuffix || null;
  // v2.6 P1 — 내 품종 변형이 없는 희귀 스냅은 타 품종 단일 그림 대신 소프트 배경 + 내 품종 스프라이트 합성
  const info = engine ? rareArtInfo(m.id, suffix) : { kind: 'none' };
  if (info.kind === 'none') return null;
  const own = info.kind === 'illustration' ? !!info.own : false;
  const node = el('div', { class: 'ev-rare-art', 'data-art': info.kind === 'illustration' ? info.src : info.softSrc, 'data-own-breed': own ? '1' : '0', 'data-kind': info.kind }, [
    info.kind === 'illustration'
      ? el('img', { src: assetUrl(info.src), alt: m.title, loading: 'lazy' })
      : el('div', { class: 'own-composite', 'data-soft': info.softSrc, 'data-single-breed': info.singleBreed || '', style: { backgroundImage: `url("${assetUrl(info.softSrc)}")` } }, [
          el('span', { class: 'own-breed-caption', text: '내 고양이와 함께' }),
          el('img', { class: 'own-breed-sprite', src: assetUrl(info.spriteSrc), alt: m.title, loading: 'lazy', 'data-own-sprite': '1' }),
        ]),
    el('div', { class: 'ev-rare-cap', text: `📸 ${m.title}` }),
  ]);
  if (engine && !own) node.appendChild(ownBreedBadge(engine));
  return node;
}

/** '내 고양이' 배지 — 단일 그림(다른 품종이 그려진 삽화)에 내 품종 스프라이트를 작게 얹어 내 품종과 잇는다 */
function ownBreedBadge(engine) {
  const sprite = `assets/sprites/${engine.breed.sprite}_happy.webp`;
  return el('span', { class: 'own-breed-badge', 'data-own-badge': '1' }, [
    el('img', { src: assetUrl(sprite), alt: '', 'aria-hidden': 'true' }),
    el('span', { text: `내 고양이 ${engine.state.catName || ''}`.trim() }),
  ]);
}

function statChips(applied = {}, coins = 0) {
  const chips = [];
  const push = (label, value, cls = '') => {
    if (!value) return;
    chips.push(el('span', { class: `chip ${cls}`.trim(), text: `${label} ${value > 0 ? '+' : ''}${value}` }));
  };
  for (const [k, v] of Object.entries(applied)) {
    if (!v) continue;
    const label = k === 'mood' ? '기분' : STAT_LABEL[k] || { full: '배부름', clean: '청결', health: '건강', coins: '엽전' }[k] || k;
    push(label, Math.round(v), k === 'coins' ? 'coin' : v < 0 ? 'bad' : '');
  }
  if (coins) push('엽전', coins, 'coin');
  return chips;
}

/** 선택지에 대사가 없을 때(25종 탐험 데이터) 결과 문장을 만들어 준다. */
export function flavorFor(choice, event) {
  if (!choice) return '조용히 골목을 한 바퀴 돌았다.';
  if (choice.reply) return choice.reply;
  const d = choice.statDelta || {};
  const best = Object.entries(d).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] || [];
  const key = best[0];
  const plus = (best[1] || 0) > 0;
  const byStat = {
    wild: plus ? '등 털이 바짝 서고 발끝에 힘이 들어간다. 골목의 냄새가 한층 선명해졌다.' : '몸을 낮추고 조용히 물러섰다. 오늘은 굳이 나설 때가 아니었다.',
    bond: plus ? '가슴 한쪽이 포근해진다. 이 동네에 나를 아는 누군가가 있다는 것만으로 충분했다.' : '조금 서운한 마음이 남았지만, 골목은 언제나 다시 이어진다.',
    curiosity: plus ? '궁금증이 하나 풀렸다. 다음엔 저 너머에 뭐가 있는지도 보러 가야겠다.' : '고개를 갸웃했지만 더는 캐묻지 않았다.',
    obedience: plus ? '한결 편안한 표정이 된다. 오늘은 사람도, 골목도 무섭지 않았다.' : '잠시 고집을 부렸지만 곧 마음을 풀었다.',
    stamina: plus ? '따뜻한 기운이 몸에 퍼진다. 다시 걸을 힘이 생겼다.' : '숨이 조금 가빠졌지만 뿌듯한 표정이다.',
  };
  return byStat[key] || '작은 일이었지만 오늘의 기억 한 칸이 채워졌다.';
}

export function openEventSheet(shell, event, npc = null, extras = {}) {
  const { gift = null, rareMoments = [], ingredient = null, friend = null, condition = null, weatherCoins = 0 } = extras || {};
  const node = TOWN_NODES.find((n) => n.id === event.nodeId);
  const meta = NODE_META[event.nodeId] || {};
  // 계절 특별 장면(벚꽃길·장마·첫눈·할머니 재회)이 이 품종 그림으로 있고 지금 계절에 맞을 때만 사건 그림으로 쓴다
  const season = shell.engine.seasonId;
  const eState = shell.engine.state;
  // v2.3 — 이미지 메타데이터 게이트: 품종·계절·장소·시간대·날씨가 맞지 않으면 중립 배경 + 내 품종 스프라이트
  const fitArt = eventBgFit(event, { season, phase: shell.engine.phase, weather: eState.weather }, shell.engine.breed.artSuffix);
  const bg = fitArt.url;
  const showCat = fitArt.cat === 'none' || fitArt.cat === 'soft';

  const body = el('div', { class: 'sheet-body' });
  const foot = el('div', { class: 'sheet-foot' });

  /** 카드 이미지 영역 — 배경 + (고양이 없는 배경이면) 내 고양이 스프라이트를 그림자와 함께 바닥 중앙에 */
  function artBlock(cut) {
    const art = el('div', {
      class: `ev-art${showCat ? ' has-cat' : ''}`,
      'data-bg': bg,
      'data-cat-sprite': showCat ? 'shown' : 'hidden',
      style: { backgroundImage: `url("${assetUrl(bg)}")` },
    });
    if (showCat) {
      art.appendChild(el('span', { class: 'ev-cat-shadow', 'aria-hidden': 'true' }));
      art.appendChild(catSpriteEl(shell.engine, { cut, className: 'ev-cat-sprite', role: 'event-cat' }));
    }
    return art;
  }

  const sheet = el('div', { class: 'sheet' }, [
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: node ? node.name : '동네' }),
      el('span', { class: 'badge-type', text: TYPE_LABEL[event.type] || '탐험' }),
      el('button', {
        class: 'ev-skip-btn',
        text: '건너뛰기 ⏭',
        title: '이 사건을 건너뛰어요',
        onclick: () => {
          shell.engine.recordActualTouch('skip_event', event.id || 'event');
          const res = shell.engine.skipEvent();
          shell.close();
          shell.refresh();
          if (res && res.ok) shell.toast('사건을 건너뛰었어요.', 1200);
          import('./story_flow.js').then((m) => m.runPending(shell));
        },
      }),
    ]),
    body,
    foot,
  ]);

  function drawIntro() {
    body.innerHTML = '';
    body.appendChild(artBlock(catCutForEvent(event)));
    body.appendChild(el('div', { class: 'ev-desc', text: polishGameText(event.description || event.text || '') }));
    if (npc) {
      // v4.10.3 (알밤2호 S-1) — 이름/대사 사이 간격: 공백만 있는 별도 텍스트 노드(' ')는 DOM trim(공백만 있는 노드는 건너뜀)에 지워지지 않는다
      body.appendChild(
        el('div', { class: 'ev-npc' }, [
          el('span', { class: 'glyph', text: npc.glyph || '💬' }),
          el('div', {}, [el('b', { class: 'ev-npc-name', text: `${npc.name}` }), ' ', el('span', { class: 'ev-npc-line', text: npc.text })]),
        ])
      );
    }
    if (gift) {
      body.appendChild(el('div', { class: 'ev-gift', text: `🎁 선물을 주웠어요: ${gift.emoji} ${gift.name} — ${gift.description}` }));
    }
    if (ingredient) {
      body.appendChild(el('div', { class: 'ev-gift', text: `🍳 수제 간식 재료를 주웠어요: ${ingredient.emoji} ${ingredient.name} (아지트 간식 공방에서 사용)` }));
    }
    if (friend) {
      body.appendChild(
        el('div', {
          class: 'ev-gift ev-friend',
          text: friend.met
            ? `🐾 길냥이 친구 「${friend.friend.name}」 첫 만남! — ${friend.episode?.title || ''} ${friend.episode?.summary || ''}`
            : `🐾 ${friend.friend.name}${pickParticleKo(friend.friend.name, '와(과)')} 한층 더 가까워졌어요! (친밀도 Lv.${friend.level}/3)`,
        })
      );
    }
    if (condition) {
      body.appendChild(el('div', { class: 'ev-rare', text: `${condition.emoji} ${condition.name} 증상이 나타났어요 — ${condition.symptomDesc} (아지트 상단 배지에서 치료)` }));
    }
    if (weatherCoins) {
      body.appendChild(el('div', { class: 'ev-gift', text: `🌈 특수 기상 보너스로 엽전 +${weatherCoins}을 얻었어요!` }));
    }
    for (const m of rareMoments || []) {
      // v4.1.1 — 유대가 상한(500)이면 증가 표시를 숨긴다
      const bondGain = Number(filterCappedGainsV411(eState, { bond: m.bonusBond || 0 }).bond || 0);
      body.appendChild(el('div', { class: 'ev-rare', text: `📸 희귀 순간 해금! 「${m.title}」 — ${m.caption}${bondGain > 0 ? ` (유대감 +${bondGain})` : ''}` }));
      const artCard = rareArtCard(m, shell.engine);
      if (artCard) body.appendChild(artCard);
    }
    if (event.choices && event.choices.length) {
      const list = el('div', { class: 'choice-list' });
      // v2.4 P0-4 — 선택지는 복재 2개 이하로만 보여 준다
      event.choices.slice(0, 2).forEach((c, i) => {
        list.appendChild(
          el('button', {
            class: 'choice',
            text: polishGameText(c.label),
            onclick: () => choose(i),
          })
        );
      });
      body.appendChild(list);
    }
  }

  function choose(i) {
    shell.engine.recordActualTouch('explore_choice', event.id || 'event');
    const res = shell.engine.resolveEvent(i);
    if (!res.ok) return;
    body.innerHTML = '';
    const appliedAll = res.applied && res.applied.length ? Object.assign({}, ...res.applied) : {};
    body.appendChild(artBlock(showCat ? catCutForResult(appliedAll) : 'happy'));
    const replyText = res.choice
      ? flavorFor(res.choice, event)
      : res.reply || (event.type === 'hidden_item' ? `${event.title} — 작은 보물을 챙겨 아지트로 돌아왔다.` : '조용히 골목을 한 바퀴 돌았다.');
    body.appendChild(el('div', { class: 'result-box' }, [el('p', { class: 'reply', text: polishGameText(replyText) })]));
    if (gift) {
      body.appendChild(el('div', { class: 'ev-gift', text: `🎁 선물을 주웠어요: ${gift.emoji} ${gift.name} — 동네 이웃에게 전하면 답례 편지를 받을 수 있어요.` }));
    }
    for (const m of rareMoments || []) {
      // v4.1.1 — 유대가 상한(500)이면 증가 표시를 숨긴다
      const bondGain = Number(filterCappedGainsV411(eState, { bond: m.bonusBond || 0 }).bond || 0);
      body.appendChild(el('div', { class: 'ev-rare', text: `📸 희귀 순간 해금! 「${m.title}」 — ${m.caption}${bondGain > 0 ? ` (유대감 +${bondGain})` : ''}` }));
      const artCard = rareArtCard(m, shell.engine);
      if (artCard) body.appendChild(artCard);
    }
    const chips = statChips(res.applied && res.applied.length ? Object.assign({}, ...res.applied) : {}, 0);
    if (chips.length) body.appendChild(el('div', { class: 'reward-chips' }, chips));
    if (res.capNotes && res.capNotes.length) {
      body.appendChild(el('div', { class: 'cap-notes' }, res.capNotes.map((n) => el('span', { class: 'cap-note', text: `⚠️ ${n.reason}` }))));
    }
    if (res.ap !== undefined) {
      body.appendChild(el('div', { class: 'town-tip', text: `행동력 ${res.ap} 남음 · 지금은 ${res.phase}` }));
    }
    function proceed() {
      shell.close();
      shell.announceAlbum(res.newAlbum || []);
      if (res.questsDone && res.questsDone.length) shell.toast(`📜 의뢰 달성: ${res.questsDone[0].text}`, 2200);
      shell.refresh();
      import('./story_flow.js').then((m) => m.runPending(shell));
    }
    foot.innerHTML = '';
    foot.appendChild(
      el('button', {
        class: 'btn primary grow ev-continue-btn',
        text: '계속',
        onclick: proceed,
      })
    );
    // v3.0 — 강제 자동 진행 폐기: '계속' 버튼을 눌러야 다음으로 간다
    if (RESULT_AUTO_ADVANCE_MS > 0) {
      setTimeout(() => {
        if (sheet.isConnected) proceed();
      }, RESULT_AUTO_ADVANCE_MS);
    }
  }

  drawIntro();
  foot.appendChild(
    el('button', {
      class: 'btn ghost',
      text: '돌아가기',
      onclick: () => shell.close(),
    })
  );
  shell.open(sheet, { dismissible: false });
}

/** 연속 서사 단계 시트 */
/**
 * v2.2 — 연속 서사 배경은 '고양이가 그려진 전용 일러스트(ev_*)' 대신 고양이 없는 동네 배경 + 내 품종 스프라이트로 보여 준다.
 *  · 계절을 타는 사슬은 지금 계절의 골목 배경(bg_alley_{season})을 쓴다 → 어느 장에서도 계절이 어긋나지 않는다.
 *  · 편의점 밤·기와지붕 밤처럼 장소가 분명한 장은 그 장소 배경으로.
 */
const SEASON_ALLEY_BG = { spring: 'bg_alley_spring', summer: 'bg_alley_summer', autumn: 'bg_alley_autumn', winter: 'bg_alley_winter' };
const CHAIN_ART = {
  CHAIN_RAIN_SPARROW: 'bg_alley_rainy',
  CHAIN_MINJI_CONVENIENCE: 'bg_conv_night',
  CHAIN_FATHER_TRACES: 'bg_rooftop_night',
};
function chainBgKey(chainId, season = 'spring') {
  if (CHAIN_ART[chainId]) return CHAIN_ART[chainId];
  return SEASON_ALLEY_BG[season] || 'bg_alley_morning';
}

export function openChainSheet(shell, chain, step) {
  const body = el('div', { class: 'sheet-body' });
  const foot = el('div', { class: 'sheet-foot' });
  const sheet = el('div', { class: 'sheet' }, [
    el('div', { class: 'sheet-head' }, [
      el('h3', { text: chain.chainTitle }),
      el('span', { class: 'badge-type', text: `${step.step}장` }),
      el('button', {
        class: 'ev-skip-btn',
        text: '건너뛰기 ⏭',
        title: '이번 연속 서사 단계를 건너뛰어요',
        onclick: () => {
          // v2.5 P0 — 건너뛰기 1번으로 이번 주 강제 화면·연쇄를 한 번에 건너뛴다
          shell.engine.skipAllWeeklyInterrupts();
          shell.close();
          shell.refresh();
          shell.toast('이번 주 이야기는 건너뛰었어요. 다음 주에 또 이어질 수 있어요.', 1600);
          import('./story_flow.js').then((m) => m.runPending(shell));
        },
      }),
    ]),
    body,
    foot,
  ]);

  const chainBg = bgUrl(chainBgKey(chain.chainId, shell.engine.seasonId));
  // 고양이 없는 동네 배경 위에 내 품종 스프라이트를 얹는다 (고양이가 그려진 배경이면 겹치지 않게 안전장치)
  const chainShowCat = !bgHasCat(chainBg);
  function chainArt(cut) {
    const art = el('div', {
      class: `ev-art${chainShowCat ? ' has-cat' : ''}`,
      'data-bg': chainBg,
      'data-cat-sprite': chainShowCat ? 'shown' : 'hidden',
      style: { backgroundImage: `url("${assetUrl(chainBg)}")` },
    });
    if (chainShowCat) {
      art.appendChild(el('span', { class: 'ev-cat-shadow', 'aria-hidden': 'true' }));
      art.appendChild(catSpriteEl(shell.engine, { cut, className: 'ev-cat-sprite', role: 'chain-cat' }));
    }
    return art;
  }

  function drawIntro() {
    body.innerHTML = '';
    body.appendChild(chainArt('happy'));
    const week = shell.engine.state.week || 1;
    body.appendChild(el('h3', { text: fillWeekTokens(step.title, week), style: { margin: '0 0 6px', fontSize: '15px' } }));
    body.appendChild(el('div', { class: 'ev-desc', text: fillWeekTokens(step.description, week) }));
    const list = el('div', { class: 'choice-list' });
    // v2.4 P0-4 — 선택지 2개 이하
    step.choices.slice(0, 2).forEach((c, i) => {
      list.appendChild(
        el('button', {
          class: 'choice',
          html: `<span class="tag">${i + 1}</span>${c.label}`,
          onclick: () => choose(i),
        })
      );
    });
    body.appendChild(list);
  }

  function choose(i) {
    shell.engine.recordActualTouch('chain_choice', step.id || 'chain');
    const res = shell.engine.resolveChain(i);
    const choice = step.choices[i];
    body.innerHTML = '';
    body.appendChild(chainArt(chainShowCat ? catCutForResult((res && res.applied) || {}) : 'happy'));
    body.appendChild(el('div', { class: 'result-box' }, [el('p', { class: 'reply', text: fillWeekTokens((res.choice && res.choice.reply) || '', shell.engine.state.week || 1) })]));

    const chips = statChips((res && res.applied) || choice.statDelta || {});
    if (chips.length) body.appendChild(el('div', { class: 'reward-chips' }, chips));
    if (res && res.capNotes && res.capNotes.length) {
      body.appendChild(el('div', { class: 'cap-notes' }, res.capNotes.map((n) => el('span', { class: 'cap-note', text: `⚠️ ${n.reason}` }))));
    }
    if (choice.setFlag) {
      body.appendChild(el('div', { class: 'town-tip', text: '이 선택은 몇 주 뒤에 다시 돌아옵니다.' }));
    }
    function proceed() {
      shell.close();
      shell.announceAlbum(res.newAlbum || []);
      shell.refresh();
      import('./story_flow.js').then((m) => m.runPending(shell));
    }
    foot.innerHTML = '';
    foot.appendChild(
      el('button', {
        class: 'btn primary grow ev-continue-btn',
        text: '계속',
        onclick: proceed,
      })
    );
    if (RESULT_AUTO_ADVANCE_MS > 0) {
      setTimeout(() => {
        if (sheet.isConnected) proceed();
      }, RESULT_AUTO_ADVANCE_MS);
    }
  }

  drawIntro();
  shell.open(sheet, {
    dismissible: false,
    // v3.3 P1-1 — X 닫기로 연속 서사를 닫아도 같은 주·체인이 다시 열리지 않게 소진 처리
    onClose: () => {
      const eng = shell.engine;
      if (eng && eng.state && eng.state.pendingChain) {
        eng.dismissChain();
        shell.refresh();
      }
    },
  });
}

export { statChips };
