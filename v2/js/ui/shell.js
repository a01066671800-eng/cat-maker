// 앱 껍데기 — HUD · 탭 · 화면 라우터 · 오버레이 · 토스트
import { el, clear } from './dom.js';
import { STAT_LABEL, NEED_LABEL, seasonName, statCap } from '../core/store.js';
import { playAchievementChime, playPolaroidShutter } from '../minigames/sfx_extra.js';
import { ambientSFX } from '../audio/ambient_sfx.js';
import { decorateSheet } from './sheet_kit.js';
import { t } from '../data/i18n_ui_data.js';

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
  renderChrome() {
    const e = this.engine;
    if (!e) return;
    const s = e.state;
    // 7차 — 환경음 모드를 먼저 맞춰 HUD 버튼 아이콘에 반영
    this.syncAmbient();

    clear(this.hudEl);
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
          { class: 'ap-dots', title: `행동력 ${s.ap}/${s.maxAp}` },
          Array.from({ length: s.maxAp }, (_, i) => el('i', { class: `ap-dot${i < s.ap ? ' on' : ''}` }))
        ),
      ])
    );
    this.hudEl.appendChild(el('div', { class: 'hud-spacer' }));
    // 8차 — 새로 해금된 앨범이 있으면 HUD 에 바로가기 버튼: 누르면 그 앨범 컷으로 자동 포커스한다 (피드백 3)
    const recentAlbums = Array.isArray(s.recentAlbumIds) ? s.recentAlbumIds : [];
    if (recentAlbums.length) {
      this.hudEl.appendChild(
        el('button', {
          class: 'hud-new-album-btn',
          'data-recent-count': recentAlbums.length,
          'aria-label': `새 앨범 ${recentAlbums.length}장 보기`,
          title: `새 앨범 ${recentAlbums.length}장 보기`,
          text: `📷 ${recentAlbums.length}`,
          onclick: () => this.openNewAlbum(),
        })
      );
    }
    this.hudEl.appendChild(
      el('div', { class: 'hud-coins', title: NEED_LABEL.coins }, [el('span', { class: 'coin', text: '🪙' }), `${s.coins}`])
    );
    // v2.2 — 보상형 광고로 엽전 +25 (주 3회). 이번 주 한도가 남아 있으면 HUD 에 버튼을 띄운다
    const adInfo = typeof e.adCoinInfo === 'function' ? e.adCoinInfo() : { left: 0, used: 0, limit: 3, reward: 25 };
    if (adInfo.left > 0) {
      this.hudEl.appendChild(
        el('button', {
          class: 'hud-icon-btn hud-ad-coin-btn',
          'data-ad-coin-left': String(adInfo.left),
          title: `광고 보고 엽전 +${adInfo.reward} 받기 (이번 주 ${adInfo.used}/${adInfo.limit}회)`,
          text: `📺+${adInfo.reward}`,
          onclick: () => this.openCoinAd(),
        })
      );
    }
    // 7차 — 환경 앰비언트 사운드 토글 버튼 (비·파도·밤벌레)
    const ambMode = ambientSFX.getCurrentMode();
    const ambOn = s.ambientOn !== false && ambientAudioAllowed();
    this.hudEl.appendChild(
      el('button', {
        class: `hud-icon-btn hud-ambient-btn${ambOn ? ' on' : ''}`,
        'data-ambient-mode': ambOn && ambMode ? ambMode : '',
        title: ambOn ? `환경음 켜짐${ambMode ? ` (${ambMode})` : ''} — 눌러서 끄기` : '환경음 꺼짐 — 눌러서 켜기',
        text: ambOn ? (ambMode && AMBIENT_ICON[ambMode]) || '🎧' : '🔕',
        onclick: () => this.toggleAmbient(),
      })
    );
    this.hudEl.appendChild(
      el('button', {
        class: 'hud-icon-btn',
        title: '소리',
        text: window.CM && window.CM.audio && window.CM.audio.muted ? '🔇' : '🔊',
        onclick: () => {
          if (!window.CM || !window.CM.audio) return;
          window.CM.audio.toggleMute();
          this.syncAmbient();
          this.renderChrome();
        },
      })
    );

    clear(this.tabsEl);
    const questsLeft = (s.quests || []).filter((q) => !q.done).length;
    const newAlbum = (s.albumUnlocked || []).length;
    for (const tab of TABS) {
      const tabLabel = tab.key ? t(tab.key, this.lang) : tab.label;
      const btn = el('button', { class: `tab${this.screen === tab.id ? ' on' : ''}` }, [
        el('span', { class: 'ico', text: tab.icon }),
        el('span', { text: tabLabel === tab.key ? TAB_LABEL_FALLBACK[tab.id] || tab.label : tabLabel }),
      ]);
      if (tab.id === 'quests' && questsLeft) btn.appendChild(el('span', { class: 'dot', text: String(questsLeft) }));
      if (tab.id === 'album' && newAlbum) btn.appendChild(el('span', { class: 'dot', text: String(Math.min(99, newAlbum)) }));
      // 6차 배치 — 첫 1주차 튜토리얼 3단계가 실제 버튼을 가리킬 수 있게
      if (tab.id === 'quests') btn.setAttribute('data-tutorial', 'quest');
      if (tab.id === 'town') btn.setAttribute('data-tutorial', 'explore');
      btn.addEventListener('click', () => {
        if (this.screen === tab.id) return;
        this.mount(tab.id);
      });
      this.tabsEl.appendChild(btn);
    }
  }

  /** 새 앨범으로 앨범 탭을 열면서 방금 해금된 컷으로 자동 포커스 */
  /** v2.2 — 보상형 광고(모의) 보고 엽전 +25 받기 · 주 3회 한도 */
  openCoinAd() {
    const e = this.engine;
    const info = typeof e.adCoinInfo === 'function' ? e.adCoinInfo() : { left: 0, used: 0, limit: 3, reward: 25 };
    if (info.left <= 0) {
      this.toast('이번 주 광고 보상은 모두 받았어요 🐾');
      return;
    }
    const sheet = el('div', { class: 'sheet ad-coin-sheet' }, [
      el('div', { class: 'sheet-head' }, [
        el('h3', { text: '📺 보상형 광고' }),
        el('span', { class: 'badge-type', text: `이번 주 ${info.used}/${info.limit}회` }),
      ]),
      el('div', { class: 'sheet-body' }, [
        el('div', { class: 'ad-coin-slot', 'data-ad-slot': 'mock', text: '광고가 재생되는 자리입니다 (모의 광고)' }),
        el('p', { class: 'ev-desc', text: `짧은 광고를 끝까지 보면 엽전 +${info.reward}을 받아요. 이번 주에 ${info.left}번 더 받을 수 있어요.` }),
      ]),
      el('div', { class: 'sheet-foot' }, [
        el('button', { class: 'btn ghost grow', text: '닫기', onclick: () => this.close() }),
        el('button', {
          class: 'btn primary grow ad-coin-claim',
          text: `보상 받기 +${info.reward}`,
          onclick: () => {
            const res = e.grantAd('coin');
            this.close();
            if (res.ok) {
              this.toast(`📺 광고 보상! 엽전 +${res.granted} (현재 ${res.coins})`, 2200);
              this.refresh();
            } else {
              this.toast('이번 주 광고 보상은 모두 받았어요 🐾');
            }
          },
        }),
      ]),
    ]);
    this.open(sheet);
  }

  openNewAlbum(focusIds = null) {
    const s = this.engine && this.engine.state;
    const ids = focusIds || (s && Array.isArray(s.recentAlbumIds) ? s.recentAlbumIds.slice() : []);
    this.mount('album', { focusIds: ids });
  }

  /* ---------------------------------------------------------------- 오버레이 */
  open(contents, { center = false, dismissible = true, onClose = null, kit = true } = {}) {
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
    this.toast(`📷 새 앨범: ${first.title}${more} — HUD의 「새 앨범」을 누르면 바로 보여요`, 2800);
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
