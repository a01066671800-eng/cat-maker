// 앱 껍데기 — HUD · 탭 · 화면 라우터 · 오버레이 · 토스트
import { el, clear } from './dom.js';
import { STAT_LABEL, NEED_LABEL, seasonName, statCap } from '../core/store.js';
import { playAchievementChime, playPolaroidShutter } from '../minigames/sfx_extra.js';
import { ambientSFX } from '../audio/ambient_sfx.js';
import { decorateSheet } from './sheet_kit.js';
import { t } from '../data/i18n_ui_data.js';
import { isBabyPrologueWeek } from '../core/baby_prologue_loop.js';
// v3.3 P1-2 — 개발용 문구·영문 키·깨진 글리프 렌더 후 정리
import { scrubDevStringsFromDom } from '../core/v33_polish_and_ledger_fix.js';
// v3.5 — 개발용 문구·영문 스탯 키·깨진 글리프 전수 정리
import { scrubDevTextFromDom } from '../core/v35_narrative_cleanup.js';
// v3.6 — G 표기·내부 모듈 ID(album_hint_guide 등) 렌더 후 일괄 정리
import { scrubV36Dom } from '../core/v36_balance_and_cleanup.js';

const AMBIENT_ICON = { rain: '🌧️', waves: '🌊', night: '🦗' };

/** 전체 음소거(CM.audio.muted)면 환경음도 울리지 않는다 */
function ambientAudioAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

function extraSfxAllowed() {
  return !(window.CM && window.CM.audio && window.CM.audio.muted);
}

const TABS = [
  { id: 'home', key: 'menu.azit', label: '아지트', icon: '🏠' },
  { id: 'town', key: 'menu.townMap', label: '동네', icon: '🗺️' },
  { id: 'quests', key: 'menu.quests', label: '의뢰', icon: '📜' },
  { id: 'album', key: 'menu.album', label: '앨범', icon: '📷' },
];
const TAB_LABEL_FALLBACK = { quests: '의뢰' };

export class Shell {
  constructor(root) {
    this.root = root;
    this.hudEl = root.querySelector('#hud');
    this.screenEl = root.querySelector('#screen');
    this.tabsEl = root.querySelector('#tabs');
    // 오버레이·토스트는 #app 바깥(형제)에 있다 — 문서 전체에서 찾는다
    this.overlayEl = document.querySelector('#overlay');
    this.toastEl = document.querySelector('#toast');
    this.engine = null;
    this.screen = 'home';
    this.screens = {};
    this.current = null; // { destroy() }
    this._toastTimer = null;
    this._audioScene = 'home';
    // 7차 — 첫 터치에서 환경음 AudioContext 잠금 해소 (모바일 자동재생 정책)
    document.addEventListener(
      'pointerdown',
      () => {
        try {
          if (ambientSFX.ctx && ambientSFX.ctx.state === 'suspended') ambientSFX.ctx.resume().catch(() => {});
        } catch (e) {
          /* 무시 */
        }
      },
      { capture: true, passive: true }
    );
  }

  use(engine) {
    this.engine = engine;
    if (window.CM && window.CM.audio) {
      window.CM.audio.setScene(this.audioSceneFor(this.screen));
    }
  }

  register(name, factory) {
    this.screens[name] = factory;
  }

  /** 설정 언어 (ko | en) — i18n_ui_data.js 의 t(key, lang) 로 메뉴 이름을 바꾼다 */
  get lang() {
    return (this.engine && this.engine.state && this.engine.state.settings && this.engine.state.settings.lang) || 'ko';
  }

  audioSceneFor(name) {
    if (name === 'home') return 'home';
    if (name === 'album' || name === 'quests') return 'home';
    const season = this.engine ? this.engine.seasonId : 'spring';
    return season;
  }

  setScene(scene) {
    this._audioScene = scene;
    if (window.CM && window.CM.audio) window.CM.audio.setScene(scene);
  }

  mount(name, opts = {}) {
    if (!this.screens[name]) return;
    if (this.current && this.current.destroy) {
      try {
        this.current.destroy();
      } catch (e) {}
    }
    clear(this.screenEl);
    this.screen = name;
    // v2.4.1 — 아지트(홈)는 100dvh 풀화면: 상단 HUD·하단 탭을 숨기고 홈 자체 유리 헤더를 쓴다
    if (this.root && this.root.classList) this.root.classList.toggle('is-home', name === 'home');
    this.screenEl.scrollTop = 0;
    const factory = this.screens[name];
    this.current = factory(this, this.screenEl, opts) || null;
    this.renderChrome();
    this.setScene(this.audioSceneFor(name));
    this.syncAmbient();
  }

  refresh() {
    this.renderChrome();
    if (this.current && this.current.update) this.current.update();
    // v3.3 P1-2 — 화면·오버레이에 남은 개발용 문구/옛 성장 단계 표기를 렌더 직후 정리
    try {
      const week = this.engine && this.engine.state ? this.engine.state.week || 1 : 1;
      scrubDevStringsFromDom(this.root, week);
      const overlayEl = document.getElementById('overlay');
      if (overlayEl) scrubDevStringsFromDom(overlayEl, week);
      scrubDevTextFromDom(document.body);
      scrubV36Dom(document.body);
    } catch (e) {
      /* 정리 실패 무시 */
    }
    // 업적 달성 알림 (엔진이 모아 둔 새 업적)
    if (this.engine && typeof this.engine.takeNewAchievements === 'function') {
      const fresh = this.engine.takeNewAchievements();
      if (fresh.length) {
        const first = fresh[0];
        this.toast(`🏆 업적 달성: ${first.title}${fresh.length > 1 ? ` 외 ${fresh.length - 1}` : ''}`, 2600);
        if (extraSfxAllowed()) {
          try {
            playAchievementChime();
          } catch (e) {
            /* 오디오 미지원 무시 */
          }
        }
      }
    }
  }

  /* ---------------------------------------------------------------- 7차: 환경 앰비언트 사운드 */

  /** 지금 화면·날씨·시간대·지역에 맞는 환경음 모드 (rain / waves / night / 없음) */
  ambientModeFor() {
    const e = this.engine;
    if (!e) return null;
    const s = e.state;
    if (s.ambientOn === false || !ambientAudioAllowed()) return null;
    if (this.screen === 'home') {
      if (s.weather === 'rainy') return 'rain';
      if (e.phase === 'night') return 'night';
      return null;
    }
    if (this.screen === 'town') {
      if (s.weather === 'rainy') return 'rain';
      if (e.phase === 'night') return 'night';
      // 바닷가 방파제가 열리는 14주차부터는 동네 지도에 잔잔한 파도 소리
      if ((s.week || 1) >= 14) return 'waves';
      return null;
    }
    return null;
  }

  /** 환경음 재생/정지 동기화 — 음소거·토글 연동 */
  syncAmbient() {
    const mode = this.ambientModeFor();
    try {
      if (!mode) {
        if (ambientSFX.getCurrentMode()) ambientSFX.stop(180);
        return null;
      }
      if (ambientSFX.getCurrentMode() !== mode) ambientSFX.play(mode, 0.22);
      else ambientSFX.setVolume(0.22);
    } catch (e) {
      /* 오디오 미지원 환경 무시 */
    }
    return mode;
  }

  /** HUD 환경음 버튼 — 켜고 끄기 */
  toggleAmbient() {
    const s = this.engine && this.engine.state;
    if (!s) return;
    s.ambientOn = s.ambientOn === false;
    try {
      if (!s.ambientOn) ambientSFX.stop(120);
    } catch (e) {
      /* 무시 */
    }
    if (this.engine && typeof this.engine.save === 'function') this.engine.save();
    this.syncAmbient();
    this.renderChrome();
    this.toast(s.ambientOn ? '🎧 환경음 켜짐' : '🔇 환경음 꺼짐', 1400);
  }

  /* ---------------------------------------------------------------- HUD */
  /**
   * v2.4 P0-1 — HUD 는 읽기 전용 상태 요약(주차·계절·행동력·엽전)만 보여 준다.
   * 버튼(앨범·광고·환경음·소리)은 아지트 메인의 「추억 앨범」「광고」「메뉴 ☰ > 설정」으로 옮겼다.
   * 하단 탭 4개도 메뉴 드로어·아지트 버튼으로 통합하고, 홈이 아닌 화면에만 '← 아지트' 줄을 둔다.
   */
  renderChrome() {
    const e = this.engine;
    if (!e) return;
    const s = e.state;
    this.syncAmbient();

    clear(this.hudEl);
    // v3.2 — 1~4주차 아기 시절: 상단 HUD 에 숫자 없이 `1주 · 봄 · 아기 시절` 한 줄만
    if (isBabyPrologueWeek(s.week || 1)) {
      this.hudEl.setAttribute('data-baby-phase', 'true');
      this.hudEl.appendChild(
        el('div', { class: 'hud-week baby-hud-line', 'data-baby-hud-line': '1', text: `${s.week}주 · ${seasonName(s.week)} · 아기 시절` })
      );
      clear(this.tabsEl);
      if (this.screen === 'home') {
        this.tabsEl.style.display = 'none';
        this.tabsEl.classList.remove('subnav');
        return;
      }
      this.tabsEl.style.display = 'flex';
      // v3.6.1 — 서브화면 하단 바에 subnav 클래스를 실제로 붙여 큰 '← 아지트로' 버튼 CSS 가 적용되게 한다
      this.tabsEl.classList.add('subnav');
      this.tabsEl.appendChild(
        el('button', {
          type: 'button',
          class: 'tab subnav-back',
          'data-back-to-azit': '1',
          'aria-label': '아지트로 돌아가기',
          text: '← 아지트로',
          onclick: () => this.mount('home'),
        })
      );
      const babyTitles = { album: '추억 앨범' };
      this.tabsEl.appendChild(el('span', { class: 'subnav-title', text: `🏠 ${babyTitles[this.screen] || ''}` }));
      return;
    }
    this.hudEl.setAttribute('data-baby-phase', 'false');
    this.hudEl.appendChild(
      el('div', { class: 'hud-week' }, [
        el('b', { text: `${s.week}주` }),
        el('span', { text: `${seasonName(s.week)} · ${e.phaseName}` }),
      ])
    );
    this.hudEl.appendChild(
      el('div', { class: 'hud-phase' }, [
        el('span', { text: e.stage.label }),
        el(
          'span',
          { class: 'ap-dots', title: `행동력 ${s.ap}/${s.maxAp}`, 'data-ap': String(s.ap) },
          Array.from({ length: s.maxAp }, (_, i) => el('i', { class: `ap-dot${i < s.ap ? ' on' : ''}` }))
        ),
      ])
    );
    this.hudEl.appendChild(el('div', { class: 'hud-spacer' }));
    this.hudEl.appendChild(
      el('div', { class: 'hud-coins', 'data-coins': String(s.coins), title: NEED_LABEL.coins }, [el('span', { class: 'coin', text: '🪙' }), `${s.coins}`])
    );
    try {
      scrubDevStringsFromDom(this.root, s.week || 1);
      scrubDevTextFromDom(document.body);
      scrubV36Dom(document.body);
    } catch (e) {
      /* 정리 실패 무시 */
    }

    clear(this.tabsEl);
    if (this.screen === 'home') {
      this.tabsEl.style.display = 'none';
      this.tabsEl.classList.remove('subnav');
      return;
    }
    this.tabsEl.style.display = 'flex';
    // v3.6.1 — 서브화면 하단 바에 subnav 클래스를 실제로 붙여 큰 '← 아지트로' 버튼 CSS 가 적용되게 한다
    this.tabsEl.classList.add('subnav');
    const titles = { town: 'menu.townMap', quests: 'menu.quests', album: 'menu.album' };
    const backLabel = t('menu.azit', this.lang);
    this.tabsEl.appendChild(
      el('button', {
        type: 'button',
        class: 'tab subnav-back',
        'data-back-to-azit': '1',
        'aria-label': '아지트로 돌아가기',
        text: `← ${backLabel === 'menu.azit' || backLabel === '아지트' ? '아지트로' : backLabel}`,
        onclick: () => this.mount('home'),
      })
    );
    const titleLabel = t(titles[this.screen] || '', this.lang);
    this.tabsEl.appendChild(el('span', { class: 'subnav-title', text: `🏠 ${titleLabel === (titles[this.screen] || '') ? ({ town: '동네', quests: '의뢰', album: '추억 앨범' })[this.screen] || '' : titleLabel}` }));
  }

  /** 새 앨범으로 앨범 탭을 열면서 방금 해금된 컷으로 자동 포커스 */
  /**
   * v2.5 — 보상형 광고는 SDK 연동 전까지 '준비 중'만 정직하게 알린다 (가짜 지급 없음)
   * v4.11.1 — 남은 횟수 n/3 를 표시하고, 미연동·소진 시에도 조용히 먹통 되지 않도록 안내 메시지를 돌려준다.
   *   · 반환값 { ok, reason, message, info } → 돌봄 시트처럼 자체 토스트를 쓰는 화면도 같은 안내를 보여 줄 수 있다.
   */
  openCoinAd() {
    const e = this.engine;
    const info = typeof e.adCoinInfo === 'function'
      ? e.adCoinInfo()
      : { ready: false, sdkConnected: false, remaining: 0, limit: 3, used: 0, amount: 25, notice: '광고는 아직 연동 전이에요.' };
    const remaining = Math.max(0, Number(info.remaining ?? 0) || 0);
    const limit = Number(info.limit ?? 3) || 3;
    const used = Number(info.used ?? Math.max(0, limit - remaining)) || 0;
    if (!info.ready || remaining <= 0) {
      const exhausted = remaining <= 0 && used >= limit;
      const msg = exhausted
        ? `📺 이번 주 보상형 광고 ${used}/${limit}회 모두 사용 — 다음 주에 다시 열려요`
        : `📺 광고는 아직 연동 전이에요 · 남은 ${remaining}/${limit}회 · 지금은 엽전 지급·횟수 차감 없음`;
      this.toast(msg, 2800);
      return { ok: false, reason: exhausted ? 'AD_COIN_LIMIT' : 'AD_NOT_CONNECTED', message: msg, info };
    }
    const sheet = el('div', { class: 'sheet ad-coin-sheet' }, [
      el('div', { class: 'sheet-head' }, [
        el('h3', { text: '📺 보상형 광고' }),
        el('span', { class: 'badge-type', text: `남은 ${remaining}/${limit}회` }),
      ]),
      el('div', { class: 'sheet-body' }, [
        el('p', { class: 'ev-desc', text: info.notice || `광고를 보면 +${info.amount ?? 25}엽전을 받을 수 있어요. (이번 주 남은 ${remaining}/${limit}회)` }),
      ]),
      el('div', { class: 'sheet-foot' }, [el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => this.close() })]),
    ]);
    this.open(sheet);
    return { ok: true, info };
  }

  openNewAlbum(focusIds = null) {
    const s = this.engine && this.engine.state;
    const ids = focusIds || (s && Array.isArray(s.recentAlbumIds) ? s.recentAlbumIds.slice() : []);
    this.mount('album', { focusIds: ids });
  }

  /* ---------------------------------------------------------------- 오버레이 */
  open(contents, { center = false, dismissible = true, onClose = null, kit = true } = {}) {
    // v4.2.1 — 시트를 열 때 남아 있던 토스트(피로 경고 등)가 새 시트 제목을 가리지 않게 바로 내린다
    if (this.toastEl) {
      this.toastEl.classList.remove('show');
      clearTimeout(this._toastTimer);
    }
    clear(this.overlayEl);
    this.overlayEl.classList.toggle('center', center);
    this.overlayEl.hidden = false;
    this.overlayEl.appendChild(contents);
    this._onClose = onClose;
    // 8차 — 모든 시트에 상단 우측 ✕ + 하단 닫기 + 바깥 어두운 영역 클릭 닫기 통일 (피드백 4)
    if (kit && contents && contents.classList && contents.classList.contains('sheet')) {
      decorateSheet({ panel: contents, overlay: this.overlayEl, close: () => this.close(), dismissOnBackdrop: dismissible });
    }
  }

  close() {
    this.overlayEl.hidden = true;
    this.overlayEl.classList.remove('center');
    clear(this.overlayEl);
    if (this._onClose) {
      const fn = this._onClose;
      this._onClose = null;
      fn();
    }
    this.refresh();
  }

  get overlayOpen() {
    return !this.overlayEl.hidden;
  }

  toast(msg, ms = 1900) {
    if (!this.toastEl) return;
    // v4.1.1 — 토스트가 상단 HUD(아지트 헤더)·시트 제목·엔딩 제목·하단 버튼을 가리지 않도록 위치를 계산한다.
    //   · 시트/오버레이가 열려 있으면 CSS 규칙(시트 위쪽 여백 / 중앙 오버레이는 하단)을 그대로 쓴다.
    //   · 메인 아지트에서는 실제 헤더 높이(.azit-top)를 재서 그 바로 아래에 띄운다.
    try {
      const t = this.toastEl;
      t.style.top = '';
      t.style.bottom = '';
      const overlayOpen = this.overlayEl && !this.overlayEl.hidden;
      if (!overlayOpen && document.querySelector('#app.is-home')) {
        const anchor = document.querySelector('.azit-top');
        if (anchor) {
          const b = anchor.getBoundingClientRect();
          if (b.height > 0) t.style.top = `${Math.round(b.bottom + 8)}px`;
        }
      }
    } catch (err) {
      /* 위치 계산 실패 시 CSS 기본값을 쓴다 */
    }
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  /* ---------------------------------------------------------------- 공통 조각 */
  statBars() {
    const s = this.engine.state;
    return el(
      'div',
      { class: 'stat-grid' },
      Object.entries(STAT_LABEL).map(([key, label]) => {
        const v = Math.round(s.stats[key] || 0);
        const cap = statCap(key); // 성장 능력치 4종은 500, 체력은 100
        const pct = Math.max(0, Math.min(100, (v / cap) * 100));
        return el('div', { class: 'stat-cell', 'data-stat': key, 'data-cap': String(cap) }, [
          el('div', { class: 'lb', text: label }),
          el('div', { class: 'bar' }, [el('i', { style: { width: `${pct}%` } })]),
          el('div', { class: 'v', text: cap === 100 ? String(v) : `${v}/${cap}` }),
        ]);
      })
    );
  }

  needChips() {
    const s = this.engine.state;
    const rows = [
      ['full', s.needs.full],
      ['clean', s.needs.clean],
      ['health', s.needs.health],
      ['mood', s.mood],
    ];
    return el(
      'div',
      { class: 'need-row' },
      rows.map(([key, v]) =>
        el('div', { class: `need-chip${v < 30 ? ' low' : ''}` }, [
          el('b', { text: String(Math.round(v)) }),
          NEED_LABEL[key],
        ])
      )
    );
  }

  /** 새로 열린 앨범을 토스트로 알리고, 자동 포커스 대상으로 기억한다 */
  announceAlbum(cards = []) {
    if (!cards || !cards.length) return;
    const ids = cards.map((c) => c.id).filter(Boolean);
    this.focusAlbumIds = ids;
    if (this.engine && this.engine.state) {
      const cur = Array.isArray(this.engine.state.recentAlbumIds) ? this.engine.state.recentAlbumIds.slice() : [];
      for (const id of ids) if (!cur.includes(id)) cur.push(id);
      this.engine.state.recentAlbumIds = cur.slice(-10);
    }
    const first = cards[0];
    const more = cards.length > 1 ? ` 외 ${cards.length - 1}장` : '';
    this.toast(`📷 새 추억 사진이 도착했어요: ${first.title}${more} — 「추억 앨범」에서 바로 볼 수 있어요`, 2800);
    if (extraSfxAllowed()) {
      try {
        playPolaroidShutter();
      } catch (e) {
        /* 오디오 미지원 무시 */
      }
    }
    if (this.engine) this.renderChrome();
  }

  /** 고양이 음성 재생 기록(마지막 키) — 각 화면이 playCatVoice 와 함께 남긴다 */
  noteVoice(key) {
    this.lastVoice = key;
    if (this.engine && this.engine.state) this.engine.state.lastVoice = key;
  }
}

export default Shell;
