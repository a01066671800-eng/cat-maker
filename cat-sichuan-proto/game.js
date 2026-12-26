/* ==========================================================================
   고양이 사천성 · 길냥이 메이커 독립 프로토타입 (Shisen-Sho)
   - 진짜 사천성 규칙: 격자 바깥 1칸 외곽 통로까지 허용, 2회 이하 꺾임(최대 3직선)
   - 100% 풀이 보장 보드 생성(그리디 완주 검증) + 막히면 자동 셔플
   - DOM 타일(터치) + Canvas FX(금빛 꺾임 경로선·발자국/별 파티클)
   - Web Audio 실시간 합성 효과음 + 기존 수채화 음성 mp3
   의존성 0 · 빌드 없음
   ========================================================================== */
(() => {
  'use strict';

  /* ======================= 데이터 ======================= */
  const TYPES = [
    { id: 'cheese',  name: '치즈',   tint: '#E8912A', bg: '#FFE2B3', img: 'assets/tiles/cheese.webp' },
    { id: 'black',   name: '까망이', tint: '#6E5BA8', bg: '#D8D0F2', img: 'assets/tiles/black.webp' },
    { id: 'calico',  name: '삼색이', tint: '#DD6A4E', bg: '#FFD6C6', img: 'assets/tiles/calico.webp' },
    { id: 'tuxedo',  name: '턱시도', tint: '#2D8C86', bg: '#C2E8E3', img: 'assets/tiles/tuxedo.webp' },
    { id: 'white',   name: '흰둥이', tint: '#3E82C9', bg: '#D3E7FB', img: 'assets/tiles/white.webp' },
    { id: 'tabby',   name: '태비',   tint: '#6A8C35', bg: '#DCE9B9', img: 'assets/tiles/tabby.webp' },
    { id: 'brown',   name: '갈색',   tint: '#8A5426', bg: '#EAD0AE', img: 'assets/tiles/brown.webp' },
    { id: 'churu',   name: '츄르',   tint: '#D4447A', bg: '#FFDCE9', img: 'assets/tiles/churu.webp' },
    { id: 'lamp',    name: '한지등', tint: '#B88714', bg: '#FFF0BF', img: 'assets/tiles/lamp.webp' },
    { id: 'crucian', name: '붕어',   tint: '#3B7FA0', bg: '#D6EDF5', img: 'assets/tiles/crucian.webp' },
    { id: 'carp',    name: '황금잉어', tint: '#C97A12', bg: '#FFE6B8', img: 'assets/tiles/carp.webp' },
  ];
  const TYPE_IX = {};
  TYPES.forEach((t, i) => { TYPE_IX[t.id] = i; });

  const STAGES = [
    { no: 1, name: '입문', cols: 6, rows: 8,  time: 150, shuffleMax: 3,
      types: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu'] },
    { no: 2, name: '산책', cols: 6, rows: 10, time: 200, shuffleMax: 3,
      types: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu', 'lamp', 'crucian'] },
    { no: 3, name: '도전', cols: 8, rows: 10, time: 240, shuffleMax: 3,
      types: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu', 'lamp', 'carp'] },
  ];

  const COMBO_WINDOW = 4.5;   // 초 — 이 안에 다음 매칭을 하면 콤보 유지
  const M = 10;               // boardWrap 여백(px) — 경로선이 보드 바깥을 지날 공간
  const LANE = 5.5;           // 외곽 통로 선의 보드 가장자리 밖 거리(px)
  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  /* ======================= 유틸 ======================= */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function shuffleArr(arr, rng) {
    const r = rng || Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function makeRng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ======================= 사천성 규칙 엔진 ======================= */
  function emptyGrid(R, C) {
    const g = [];
    for (let r = 0; r < R + 2; r++) g.push(new Array(C + 2).fill(-1));
    return g;
  }

  function simplifyPath(cells) {
    if (cells.length <= 2) return cells.slice();
    const sgn = (v) => (v > 0 ? 1 : (v < 0 ? -1 : 0));
    const out = [cells[0]];
    for (let i = 1; i < cells.length - 1; i++) {
      const dr1 = sgn(cells[i].r - cells[i - 1].r), dc1 = sgn(cells[i].c - cells[i - 1].c);
      const dr2 = sgn(cells[i + 1].r - cells[i].r), dc2 = sgn(cells[i + 1].c - cells[i].c);
      if (dr1 !== dr2 || dc1 !== dc2) out.push(cells[i]);
    }
    out.push(cells[cells.length - 1]);
    return out;
  }

  /**
   * 두 타일 a,b(내부 좌표 1..R / 1..C)를 잇는 경로를 찾는다.
   * 빈 칸(-1)과 외곽 1칸 테두리(0, R+1 / 0, C+1)만 지나갈 수 있고,
   * 방향 전환은 2회 이하. 찾으면 꺾이는 점과 양 끝 [{r,c},...] 반환, 없으면 null.
   */
  function findPath(grid, R, C, a, b) {
    const H = R + 2, W = C + 2;
    if (a.r === b.r && a.c === b.c) return null;
    const buckets = [[], [], []];
    const dist = [0, 1, 2, 3].map(() => { const m = []; for (let r = 0; r < H; r++) m.push(new Uint8Array(W).fill(3)); return m; });
    const prev = [0, 1, 2, 3].map(() => { const m = []; for (let r = 0; r < H; r++) m.push(new Array(W).fill(null)); return m; });

    for (let d = 0; d < 4; d++) {
      const nr = a.r + DIRS[d][0], nc = a.c + DIRS[d][1];
      if (nr < 0 || nr >= H || nc < 0 || nc >= W) continue;
      if (nr === b.r && nc === b.c) return [{ r: a.r, c: a.c }, { r: b.r, c: b.c }];
      if (grid[nr][nc] !== -1) continue;
      dist[d][nr][nc] = 0;
      prev[d][nr][nc] = null;
      buckets[0].push({ r: nr, c: nc, d });
    }
    for (let t = 0; t <= 2; t++) {
      const q = buckets[t];
      for (let qi = 0; qi < q.length; qi++) {
        const cur = q[qi];
        if (dist[cur.d][cur.r][cur.c] !== t) continue;
        for (let nd = 0; nd < 4; nd++) {
          const nt = t + (nd === cur.d ? 0 : 1);
          if (nt > 2) continue;
          const nr = cur.r + DIRS[nd][0], nc = cur.c + DIRS[nd][1];
          if (nr < 0 || nr >= H || nc < 0 || nc >= W) continue;
          if (nr === b.r && nc === b.c) {
            const cells = [{ r: b.r, c: b.c }, { r: cur.r, c: cur.c }];
            let st = prev[cur.d][cur.r][cur.c];
            while (st) { cells.push({ r: st.r, c: st.c }); st = prev[st.d][st.r][st.c]; }
            cells.push({ r: a.r, c: a.c });
            cells.reverse();
            const simp = simplifyPath(cells);
            if (simp.length - 2 <= 2) return simp;
            continue;
          }
          if (grid[nr][nc] !== -1) continue;
          if (nt < dist[nd][nr][nc]) {
            dist[nd][nr][nc] = nt;
            prev[nd][nr][nc] = { r: cur.r, c: cur.c, d: cur.d };
            buckets[nt].push({ r: nr, c: nc, d: nd });
          }
        }
      }
    }
    return null;
  }

  function groupByType(grid, R, C) {
    const byType = new Map();
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) {
      const t = grid[r][c]; if (t === -1) continue;
      let arr = byType.get(t); if (!arr) { arr = []; byType.set(t, arr); }
      arr.push({ r, c });
    }
    return byType;
  }

  function collectPairs(grid, R, C) {
    const byType = groupByType(grid, R, C);
    const out = [];
    for (const arr of byType.values()) {
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
        const path = findPath(grid, R, C, arr[i], arr[j]);
        if (path) out.push({ a: arr[i], b: arr[j], path, turns: path.length - 2 });
      }
    }
    return out;
  }
  function countAvailablePairs(grid, R, C) { return collectPairs(grid, R, C).length; }

  function findAnyPair(grid, R, C, rng) {
    const byType = groupByType(grid, R, C);
    const types = Array.from(byType.keys());
    if (rng) shuffleArr(types, rng);
    for (const t of types) {
      const arr = byType.get(t);
      const idx = [];
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) idx.push([i, j]);
      if (rng) shuffleArr(idx, rng);
      for (const [i, j] of idx) {
        const path = findPath(grid, R, C, arr[i], arr[j]);
        if (path) return { a: arr[i], b: arr[j], path, turns: path.length - 2, type: t };
      }
    }
    return null;
  }

  /** 그리디로 실제 한 쌍씩 지워 끝까지 비워지는지 — 성공하면 그 자체가 풀이 증명 */
  function verifySolvable(grid, R, C, rng) {
    const g = grid.map((row) => row.slice());
    let n = 0;
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (g[r][c] !== -1) n++;
    let guard = 0;
    while (n > 0) {
      if (++guard > 5000) return false;
      const pr = findAnyPair(g, R, C, rng);
      if (!pr) return false;
      g[pr.a.r][pr.a.c] = -1; g[pr.b.r][pr.b.c] = -1;
      n -= 2;
    }
    return true;
  }

  function generateGrid(stage, rng) {
    const R = stage.rows, C = stage.cols;
    const types = stage.types.map((id) => TYPE_IX[id]);
    const total = R * C, pairs = total / 2;
    const list = [];
    const base = Math.floor(pairs / types.length), rem = pairs % types.length;
    types.forEach((t, i) => { const p = base + (i < rem ? 1 : 0); for (let k = 0; k < p; k++) list.push(t, t); });
    for (let attempt = 0; attempt < 800; attempt++) {
      shuffleArr(list, rng);
      const g = emptyGrid(R, C);
      let k = 0;
      for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) g[r][c] = list[k++];
      if (verifySolvable(g, R, C, rng)) return g;
    }
    return null;
  }

  /** 남은 타일들의 종류만 다시 배치 — 풀이 보장(완주 검증) + 최소 1쌍 존재할 때까지 재시도 */
  function reshuffleRemaining(grid, R, C, rng) {
    const pos = [];
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (grid[r][c] !== -1) pos.push({ r, c });
    if (pos.length < 2) return null;
    const types = pos.map((p) => grid[p.r][p.c]);
    for (let attempt = 0; attempt < 500; attempt++) {
      shuffleArr(types, rng);
      let changed = false;
      for (let i = 0; i < pos.length; i++) if (types[i] !== grid[pos[i].r][pos[i].c]) { changed = true; break; }
      if (!changed) continue;
      const g = grid.map((row) => row.slice());
      pos.forEach((p, i) => { g[p.r][p.c] = types[i]; });
      if (!verifySolvable(g, R, C, rng)) continue;
      const changes = pos.map((p, i) => ({ r: p.r, c: p.c, type: types[i] }));
      return { grid: g, changes };
    }
    return null;
  }

  /* ---- 자체 검증용 독립 기준 탐색 (selfTest 전용) ---- */
  function refLineClear(grid, r1, c1, r2, c2) {
    if (r1 === r2) {
      const a = Math.min(c1, c2), b = Math.max(c1, c2);
      for (let c = a + 1; c < b; c++) if (grid[r1][c] !== -1) return false;
      return true;
    }
    if (c1 === c2) {
      const a = Math.min(r1, r2), b = Math.max(r1, r2);
      for (let r = a + 1; r < b; r++) if (grid[r][c1] !== -1) return false;
      return true;
    }
    return false;
  }
  function refOneTurn(grid, p, q) {
    if ((p.r === q.r || p.c === q.c) && refLineClear(grid, p.r, p.c, q.r, q.c)) return true;
    const corners = [{ r: p.r, c: q.c }, { r: q.r, c: p.c }];
    for (const k of corners) {
      if ((k.r === p.r && k.c === p.c) || (k.r === q.r && k.c === q.c)) continue;
      if (grid[k.r][k.c] !== -1) continue;
      if (refLineClear(grid, p.r, p.c, k.r, k.c) && refLineClear(grid, k.r, k.c, q.r, q.c)) return true;
    }
    return false;
  }
  function refReachable(grid, R, C, a, b) {
    if (refOneTurn(grid, a, b)) return true;
    for (let r = 0; r <= R + 1; r++) for (let c = 0; c <= C + 1; c++) {
      if ((r === a.r && c === a.c) || grid[r][c] !== -1) continue;
      if ((r === a.r || c === a.c) && refLineClear(grid, a.r, a.c, r, c)) {
        if (refOneTurn(grid, { r, c }, b)) return true;
      }
    }
    return false;
  }
  function pathValid(grid, R, C, a, b, path) {
    if (!path || path.length < 2) return false;
    if (path[0].r !== a.r || path[0].c !== a.c || path[path.length - 1].r !== b.r || path[path.length - 1].c !== b.c) return false;
    if (path.length - 2 > 2) return false;
    for (let i = 1; i < path.length; i++) {
      const p0 = path[i - 1], p1 = path[i];
      if (p0.r !== p1.r && p0.c !== p1.c) return false;
      const dr = Math.sign(p1.r - p0.r), dc = Math.sign(p1.c - p0.c);
      let r = p0.r + dr, c = p0.c + dc;
      while (r !== p1.r || c !== p1.c) {
        if (r < 0 || r > R + 1 || c < 0 || c > C + 1) return false;
        if (grid[r][c] !== -1) return false;
        r += dr; c += dc;
      }
    }
    return true;
  }

  /* ======================= 사운드 (Web Audio 합성 + 기존 음성 mp3) ======================= */
  const Sound = (() => {
    let ctx = null, master = null, muted = false;
    const VOICE_FILES = {
      meow: 'assets/voices/meow.mp3', purr: 'assets/voices/purr.mp3',
      kitten: 'assets/voices/kitten_mew.mp3', grumble: 'assets/voices/grumble.mp3', chatter: 'assets/voices/chatter.mp3',
    };
    const lastVoice = {};

    function ensure() {
      if (ctx) return ctx;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(ctx.destination);
      } catch (e) { ctx = null; }
      return ctx;
    }
    function unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') { try { c.resume(); } catch (e) {} }
    }
    function setMuted(m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : 1;
    }
    function tone(freq, opt) {
      const c = ensure(); if (!c || muted) return;
      const o = opt || {};
      const t0 = c.currentTime + (o.t || 0);
      const dur = o.dur || 0.15, type = o.type || 'sine', gain = o.gain || 0.15;
      try {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(master);
        osc.start(t0); osc.stop(t0 + dur + 0.04);
      } catch (e) {}
    }
    function noise(dur, gain, freq, t) {
      const c = ensure(); if (!c || muted) return;
      try {
        const n = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, n, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 2400; f.Q.value = 0.8;
        const g = c.createGain(); g.gain.value = gain || 0.08;
        src.connect(f); f.connect(g); g.connect(master);
        src.start(c.currentTime + (t || 0));
      } catch (e) {}
    }
    function voice(name, vol) {
      if (muted) return;
      const now = Date.now();
      if (lastVoice[name] && now - lastVoice[name] < 240) return;
      lastVoice[name] = now;
      try {
        const a = new Audio(VOICE_FILES[name]);
        a.volume = clamp(vol == null ? 0.45 : vol, 0, 1);
        a.play().catch(() => {});
      } catch (e) {}
    }
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

    return {
      unlock, setMuted, isMuted: () => muted,
      tap() { tone(760, { dur: 0.045, type: 'triangle', gain: 0.07 }); noise(0.03, 0.04, 3200); },
      select() { tone(880, { dur: 0.07, gain: 0.12 }); tone(1318.5, { t: 0.02, dur: 0.06, gain: 0.06 }); },
      deselect() { tone(560, { dur: 0.06, gain: 0.07, type: 'triangle' }); },
      error() { tone(210, { dur: 0.13, gain: 0.06, type: 'sawtooth', to: 150 }); },
      hint() { tone(1318.5, { dur: 0.12, gain: 0.1 }); tone(1760, { t: 0.09, dur: 0.16, gain: 0.09 }); },
      shuffle() { noise(0.28, 0.07, 900); tone(320, { dur: 0.22, gain: 0.06, type: 'triangle', to: 880 }); },
      match(combo) {
        const f = PENTA[Math.min(combo - 1, PENTA.length - 1)];
        tone(f, { dur: 0.2, type: 'triangle', gain: 0.16 });
        tone(f * 2, { t: 0.04, dur: 0.28, gain: 0.08 });
        tone(f * 1.5, { t: 0.02, dur: 0.18, gain: 0.05 });
        if (combo >= 2) {
          const f2 = PENTA[Math.min(combo, PENTA.length - 1)];
          tone(f2 * 2, { t: 0.09, dur: 0.24, gain: 0.09 });
          tone(f2 * 3, { t: 0.12, dur: 0.2, gain: 0.04 });
        }
      },
      start() { tone(392, { dur: 0.1, gain: 0.1, type: 'triangle' }); tone(523.25, { t: 0.09, dur: 0.12, gain: 0.12 }); tone(659.25, { t: 0.18, dur: 0.2, gain: 0.13 }); },
      clear() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, { t: i * 0.09, dur: 0.32, gain: 0.14, type: 'triangle' });
          tone(f * 2, { t: i * 0.09, dur: 0.24, gain: 0.05 });
        });
        voice('purr', 0.5);
        setTimeout(() => voice('kitten', 0.4), 280);
      },
      fail() {
        tone(440, { dur: 0.3, gain: 0.1, type: 'triangle', to: 196 });
        tone(330, { t: 0.18, dur: 0.4, gain: 0.08, type: 'triangle', to: 150 });
        voice('grumble', 0.4);
      },
      newBest() {
        [783.99, 1046.5, 1318.5, 1568].forEach((f, i) => tone(f, { t: i * 0.08, dur: 0.22, gain: 0.09 }));
        voice('meow', 0.4);
      },
      meow(vol) { voice('meow', vol == null ? 0.34 : vol); },
      voice(name, vol) { voice(name, vol); },
    };
  })();

  /* ======================= DOM ======================= */
  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const boardArea = $('boardArea'), boardWrap = $('boardWrap'), board = $('board'), fx = $('fx');
  const fxCtx = fx.getContext('2d');
  const toastEl = $('toast');
  const hud = $('hud'), controls = $('controls');
  const pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn');
  const stageNoEl = $('stageNo'), stageNameEl = $('stageName');
  const scoreEl = $('scoreVal'), timeFill = $('timeFill'), timeVal = $('timeVal');
  const leftVal = $('leftVal'), comboPill = $('comboPill'), comboVal = $('comboVal'), comboFill = $('comboFill');
  const hintBtn = $('hintBtn'), shuffleBtn = $('shuffleBtn'), restartBtn = $('restartBtn'), shuffleLeftEl = $('shuffleLeft');
  const titleOverlay = $('titleOverlay'), pauseOverlay = $('pauseOverlay'), resultOverlay = $('resultOverlay');
  const stageSelect = $('stageSelect'), startBtn = $('startBtn'), titleFoot = $('titleFoot');
  const resumeBtn = $('resumeBtn'), pauseRestartBtn = $('pauseRestartBtn'), pauseTitleBtn = $('pauseTitleBtn');
  const rankStamp = $('rankStamp'), resultKicker = $('resultKicker'), rankTitle = $('rankTitle'), rankCond = $('rankCond');
  const finalScore = $('finalScore'), newBest = $('newBest'), rsTime = $('rsTime'), rsCombo = $('rsCombo');
  const rsHint = $('rsHint'), rsShuffle = $('rsShuffle'), resultBreakdown = $('resultBreakdown'), resultBest = $('resultBest');
  const nextStageBtn = $('nextStageBtn'), retryBtn = $('retryBtn'), toTitleBtn = $('toTitleBtn');

  /* ======================= 상태 ======================= */
  const S = {
    mode: 'title',            // title | playing | paused | result
    stageIndex: 0,
    cols: 0, rows: 0,
    grid: null,
    remaining: 0,
    selected: null,           // {r,c}
    score: 0, combo: 0, maxCombo: 0, comboGauge: 0, lastGain: 0,
    timeLeft: 0, timeTotal: 0,
    hintsUsed: 0, shufflesLeft: 0, autoShuffles: 0,
    hintPair: null,
    availablePairs: 0,
    lastPath: null,
    pathAnims: [], particles: [],
    result: null,
    finishing: false,
    clock: 0, frameCount: 0,
    seed: (Math.random() * 1e9) | 0, runCount: 0,
    rng: Math.random,
    swappingUntil: 0,
  };
  const G = { cell: 56, gap: 3, boardW: 0, boardH: 0, cols: 0, rows: 0, fxW: 0, fxH: 0 };
  let tileEls = [];          // [rows+2][cols+2]
  let toastTimer = null, hintTimer = null, clearTimer = null, stuckTimer = null;
  let lastSecText = -1;
  let best = LS.get('catSichuan.best', {}) || {};
  let muted = LS.get('catSichuan.muted', false) === true;
  let selectedStage = clamp(LS.get('catSichuan.stage', 0) | 0, 0, STAGES.length - 1);
  S.stageIndex = selectedStage;

  /* ======================= 프리로드 ======================= */
  const PRELOAD = TYPES.map((t) => { const im = new Image(); im.src = t.img; return { src: t.img, im }; });

  /* ======================= 레이아웃 / 타일 ======================= */
  function layoutBoard() {
    const cols = S.cols, rows = S.rows;
    if (!cols || !rows) return;
    const areaRect = boardArea.getBoundingClientRect();
    const gap = cols >= 8 ? 2 : 3;
    const availW = areaRect.width, availH = areaRect.height;
    const cw = Math.floor((availW - 2 * M - (cols - 1) * gap) / cols);
    const ch = Math.floor((availH - 2 * M - (rows - 1) * gap - 24) / rows);
    const cell = Math.max(28, Math.min(cw, ch, 78));
    G.cell = cell; G.gap = gap; G.cols = cols; G.rows = rows;
    G.boardW = cols * cell + (cols - 1) * gap;
    G.boardH = rows * cell + (rows - 1) * gap;
    boardWrap.style.setProperty('--cell', cell + 'px');
    boardWrap.style.padding = M + 'px';
    board.style.gridTemplateColumns = `repeat(${cols}, ${cell}px)`;
    board.style.gridAutoRows = cell + 'px';
    board.style.gap = gap + 'px';
    board.classList.toggle('compact', cell < 50);

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    G.fxW = G.boardW + 2 * M; G.fxH = G.boardH + 2 * M;
    fx.width = Math.round(G.fxW * dpr); fx.height = Math.round(G.fxH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S.pathAnims.length = 0;
  }

  function centerOf(pr, pc) {
    let x, y;
    if (pc <= 0) x = M - LANE; else if (pc >= G.cols + 1) x = M + G.boardW + LANE; else x = M + (pc - 1) * (G.cell + G.gap) + G.cell / 2;
    if (pr <= 0) y = M - LANE; else if (pr >= G.rows + 1) y = M + G.boardH + LANE; else y = M + (pr - 1) * (G.cell + G.gap) + G.cell / 2;
    return { x, y };
  }

  function buildDOM() {
    board.innerHTML = '';
    tileEls = [];
    for (let r = 0; r < S.rows + 2; r++) tileEls.push(new Array(S.cols + 2).fill(null));
    const frag = document.createDocumentFragment();
    for (let r = 1; r <= S.rows; r++) for (let c = 1; c <= S.cols; c++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.dataset.r = String(r); btn.dataset.c = String(c);
      btn.setAttribute('role', 'gridcell');
      btn.innerHTML = '<img class="face" alt="" draggable="false"><span class="tname"></span>';
      frag.appendChild(btn);
      tileEls[r][c] = btn;
    }
    board.appendChild(frag);
    board.dataset.cols = String(S.cols); board.dataset.rows = String(S.rows);
    refreshAllTiles();
  }

  function applyType(btn, ti) {
    const T = TYPES[ti];
    btn.dataset.type = T.id;
    btn.style.setProperty('--tint', T.tint);
    btn.style.setProperty('--bg', T.bg);
    const img = btn.querySelector('.face');
    const src = T.img;
    if (img.getAttribute('src') !== src) img.src = src;
    btn.querySelector('.tname').textContent = T.name;
    btn.setAttribute('aria-label', T.name + ' 패');
  }

  function refreshAllTiles() {
    for (let r = 1; r <= S.rows; r++) for (let c = 1; c <= S.cols; c++) {
      const el = tileEls[r][c]; if (!el) continue;
      const t = S.grid[r][c];
      el.classList.remove('sel', 'hint', 'pop', 'gone', 'shake', 'swap');
      if (t === -1) { el.classList.add('gone'); }
      else { applyType(el, t); }
    }
  }

  /* ======================= 입력 ======================= */
  board.addEventListener('pointerdown', (e) => {
    const el = e.target.closest ? e.target.closest('.tile') : null;
    if (!el || !board.contains(el)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    onTileTap(+el.dataset.r, +el.dataset.c);
  }, { passive: false });
  // 키보드 접근성(Enter/Space) — 실제 click(detail 0)만
  board.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    const el = e.target.closest ? e.target.closest('.tile') : null;
    if (!el || !board.contains(el)) return;
    onTileTap(+el.dataset.r, +el.dataset.c);
  });

  function onTileTap(r, c) {
    if (S.mode !== 'playing' || S.finishing) return;
    if (S.clock < S.swappingUntil) return;
    const t = S.grid[r][c];
    if (t === -1) return;
    clearHintHighlight();
    const sel = S.selected;
    if (!sel) {
      S.selected = { r, c }; setSel(r, c, true); Sound.tap(); Sound.select();
      return;
    }
    if (sel.r === r && sel.c === c) {
      setSel(sel.r, sel.c, false); S.selected = null; Sound.deselect();
      return;
    }
    if (S.grid[sel.r][sel.c] !== t) {
      setSel(sel.r, sel.c, false);
      S.selected = { r, c }; setSel(r, c, true);
      Sound.error(); Sound.tap();
      return;
    }
    const path = findPath(S.grid, S.rows, S.cols, sel, { r, c });
    if (!path) {
      shakeTile(sel.r, sel.c); shakeTile(r, c);
      Sound.error();
      setSel(sel.r, sel.c, false);
      S.selected = { r, c }; setSel(r, c, true);
      toast('길이 막혔어요! 2번 이하로 꺾여야 이어져요');
      return;
    }
    setSel(sel.r, sel.c, false);
    S.selected = null;
    doMatch(sel, { r, c }, path);
  }

  function setSel(r, c, on) {
    const el = tileEls[r] && tileEls[r][c]; if (!el) return;
    el.classList.toggle('sel', !!on);
  }
  function shakeTile(r, c) {
    const el = tileEls[r] && tileEls[r][c]; if (!el) return;
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 320);
  }

  /* ======================= 매칭 ======================= */
  function doMatch(a, b, path) {
    S.hintPair = null;
    if (S.combo > 0 && S.comboGauge > 0) S.combo += 1; else S.combo = 1;
    S.maxCombo = Math.max(S.maxCombo, S.combo);
    S.comboGauge = 1;
    const mult = 1 + 0.5 * (Math.min(S.combo, 5) - 1);
    const gain = Math.round(100 * mult);
    S.score += gain;
    S.lastGain = gain;
    S.grid[a.r][a.c] = -1; S.grid[b.r][b.c] = -1;
    S.remaining -= 2;

    popTile(a.r, a.c); popTile(b.r, b.c);
    const pts = path.map((p) => centerOf(p.r, p.c));
    S.lastPath = pts;
    addPathAnim(pts, 'match', 680);
    spawnMatchParticles(pts, a, b, S.combo);
    floatGain(a, b, gain, S.combo);

    Sound.match(S.combo);
    if (S.combo === 3 || S.combo === 6 || S.combo === 9) Sound.meow(0.34);

    scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
    updateHud(true);
    updateComboHud(true);

    if (S.remaining <= 0) {
      S.finishing = true;
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => { if (S.mode === 'playing') endStage(true); }, 640);
    } else {
      checkStuck();
    }
  }

  /** 매칭 직후: 이을 수 있는 쌍이 0이면 잠시 뒤 자동 셔플 */
  function checkStuck() {
    S.availablePairs = countAvailablePairs(S.grid, S.rows, S.cols);
    if (S.availablePairs > 0) return;
    toast('이을 수 있는 쌍이 없어요! 자동으로 섞을게요 🐾');
    clearTimeout(stuckTimer);
    stuckTimer = setTimeout(() => {
      if (S.mode === 'playing' && !S.finishing && S.remaining > 0 && countAvailablePairs(S.grid, S.rows, S.cols) === 0) doShuffle(true);
    }, 680);
  }

  function popTile(r, c) {
    const el = tileEls[r][c]; if (!el) return;
    el.classList.remove('sel', 'hint');
    el.classList.add('pop');
    const done = () => { el.classList.remove('pop'); el.classList.add('gone'); };
    el.addEventListener('animationend', done, { once: true });
    setTimeout(done, 420);
  }

  /* ======================= 힌트 / 섞기 ======================= */
  function doHint() {
    if (S.mode !== 'playing' || S.finishing) return;
    clearHintHighlight();
    if (S.selected) { setSel(S.selected.r, S.selected.c, false); S.selected = null; }
    const pair = findAnyPair(S.grid, S.rows, S.cols, S.rng);
    if (!pair) { toast('지금은 이을 쌍이 없어요'); return; }
    S.hintPair = { a: pair.a, b: pair.b };
    S.hintsUsed++;
    const ea = tileEls[pair.a.r][pair.a.c], eb = tileEls[pair.b.r][pair.b.c];
    if (ea) ea.classList.add('hint');
    if (eb) eb.classList.add('hint');
    addPathAnim(pair.path.map((p) => centerOf(p.r, p.c)), 'hint', 1500);
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => clearHintHighlight(), 3300);
    hintBtn.classList.remove('flash'); void hintBtn.offsetWidth; hintBtn.classList.add('flash');
    Sound.hint();
    updateHud(true);
  }

  function clearHintHighlight() {
    clearTimeout(hintTimer);
    if (S.hintPair) {
      const ea = tileEls[S.hintPair.a.r] && tileEls[S.hintPair.a.r][S.hintPair.a.c];
      const eb = tileEls[S.hintPair.b.r] && tileEls[S.hintPair.b.r][S.hintPair.b.c];
      if (ea) ea.classList.remove('hint');
      if (eb) eb.classList.remove('hint');
      S.hintPair = null;
      S.pathAnims = S.pathAnims.filter((a) => a.kind !== 'hint');
    }
  }

  function doShuffle(auto) {
    if (S.mode !== 'playing' || S.finishing || S.remaining <= 0) return;
    if (!auto && S.shufflesLeft <= 0) { toast('섞기를 다 썼어요!'); Sound.error(); return; }
    clearTimeout(stuckTimer);
    clearHintHighlight();
    if (S.selected) { setSel(S.selected.r, S.selected.c, false); S.selected = null; }
    const res = reshuffleRemaining(S.grid, S.rows, S.cols, S.rng);
    if (!res) { toast('섞지 못했어요… 잠시 후 다시 시도해 주세요'); return; }
    S.grid = res.grid;
    S.availablePairs = countAvailablePairs(S.grid, S.rows, S.cols);
    if (auto) S.autoShuffles++; else S.shufflesLeft--;
    S.swappingUntil = S.clock + 340;
    res.changes.forEach((ch) => {
      const el = tileEls[ch.r][ch.c]; if (!el) return;
      el.classList.remove('hint', 'sel', 'swap');
      void el.offsetWidth;
      el.classList.add('swap');
    });
    setTimeout(() => {
      res.changes.forEach((ch) => {
        const el = tileEls[ch.r] && tileEls[ch.r][ch.c];
        if (!el) return;
        applyType(el, ch.type);
      });
    }, 150);
    setTimeout(() => {
      res.changes.forEach((ch) => {
        const el = tileEls[ch.r] && tileEls[ch.r][ch.c];
        if (el) el.classList.remove('swap');
      });
    }, 340);
    Sound.shuffle();
    if (!auto) toast('패를 새로 섞었어요! (' + S.shufflesLeft + '번 남음)');
    else toast('자동으로 섞었어요! 이어서 가요 🐾', true);
    updateHud(true);
  }

  /* ======================= FX: 경로선 + 파티클 ======================= */
  function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return L; }
  function pointAt(pts, d) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const seg = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (acc + seg >= d && seg > 0) {
        const k = (d - acc) / seg;
        return { x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k };
      }
      acc += seg;
    }
    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
  }
  function polyPartial(pts, maxLen) {
    const out = [{ x: pts[0].x, y: pts[0].y }];
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const seg = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (acc + seg <= maxLen) { out.push({ x: p1.x, y: p1.y }); acc += seg; }
      else {
        const k = seg > 0 ? (maxLen - acc) / seg : 0;
        out.push({ x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k });
        return out;
      }
    }
    return out;
  }
  function strokePoly(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }
  function addPathAnim(pts, kind, dur) {
    S.pathAnims.push({ pts, kind, dur: dur || 560, t0: S.clock, len: polyLen(pts) });
    if (S.pathAnims.length > 6) S.pathAnims.shift();
  }

  function addParticle(p) {
    if (S.particles.length > 420) return;
    S.particles.push(p);
  }
  function addStar(x, y, opt) {
    const o = opt || {};
    const cols = o.colors || ['#ffd84d', '#fff3b0', '#ffe28a', '#ffc04a'];
    addParticle({
      kind: 'star', x, y,
      vx: o.vx != null ? o.vx : (Math.random() - 0.5) * 46,
      vy: o.vy != null ? o.vy : (Math.random() - 0.6) * 40,
      g: o.g != null ? o.g : 70,
      life: o.life != null ? o.life : 0.45 + Math.random() * 0.35,
      max: 0, size: o.size != null ? o.size : 4.5 + Math.random() * 5,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 6,
      color: cols[(Math.random() * cols.length) | 0],
    });
  }
  function addDot(x, y, opt) {
    const o = opt || {};
    addParticle({
      kind: 'dot', x, y,
      vx: o.vx != null ? o.vx : (Math.random() - 0.5) * 60,
      vy: o.vy != null ? o.vy : (Math.random() - 0.5) * 60,
      g: o.g != null ? o.g : 40,
      life: o.life != null ? o.life : 0.35 + Math.random() * 0.3,
      max: 0, size: o.size != null ? o.size : 2 + Math.random() * 2.6,
      rot: 0, vr: 0, color: o.color || '#fff6c8',
    });
  }
  function addPaw(x, y, opt) {
    const o = opt || {};
    addParticle({
      kind: 'paw', x, y,
      vx: o.vx != null ? o.vx : (Math.random() - 0.5) * 16,
      vy: o.vy != null ? o.vy : -16 - Math.random() * 14,
      g: -6,
      life: o.life != null ? o.life : 0.85 + Math.random() * 0.3,
      max: 0, size: o.size != null ? o.size : 6.5 + Math.random() * 3,
      rot: (Math.random() - 0.5) * 0.7, vr: (Math.random() - 0.5) * 1.2,
      color: o.color || '#c98232',
    });
  }
  function addRing(x, y) {
    addParticle({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, life: 0.36, max: 0, size: 10, rot: 0, vr: 0, color: '#ffe08a' });
  }

  function spawnMatchParticles(pts, a, b, combo) {
    const boost = Math.min(combo, 6);
    const warm = combo >= 2 ? ['#ffd84d', '#fff3b0', '#ff9f43', '#ff7aa8', '#ffe28a'] : ['#ffd84d', '#fff3b0', '#ffe28a', '#ffc04a'];
    const L = polyLen(pts);
    const step = Math.max(10, 24 - boost * 2);
    let d = 6;
    while (d < L) {
      const p = pointAt(pts, d);
      addStar(p.x + (Math.random() - 0.5) * 9, p.y + (Math.random() - 0.5) * 9, { colors: warm, size: 4 + Math.random() * 4.5 });
      if (Math.random() < 0.24) addPaw(p.x + (Math.random() - 0.5) * 6, p.y + (Math.random() - 0.5) * 6, { size: 5.5 + Math.random() * 2.5 });
      if (Math.random() < 0.5) addDot(p.x + (Math.random() - 0.5) * 12, p.y + (Math.random() - 0.5) * 12, { size: 1.6 + Math.random() * 2 });
      d += step;
    }
    [a, b].forEach((t) => {
      const c = centerOf(t.r, t.c);
      const n = 9 + boost * 2;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
        const sp = 60 + Math.random() * 130;
        addStar(c.x, c.y, { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 30, g: 150, life: 0.5 + Math.random() * 0.35, colors: warm, size: 4.5 + Math.random() * 5 });
      }
      for (let i = 0; i < 5; i++) {
        const ang = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 80;
        addDot(c.x, c.y, { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 90, size: 1.8 + Math.random() * 2.4 });
      }
      addPaw(c.x, c.y, { size: 7.5 + Math.random() * 2.5, life: 0.95 });
      addRing(c.x, c.y);
    });
  }

  function drawPaw(ctx, s) {
    ctx.beginPath(); ctx.ellipse(0, s * 0.22, s * 0.52, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    const toes = [[-0.52, -0.28, 0.2], [-0.19, -0.52, 0.21], [0.19, -0.52, 0.21], [0.52, -0.28, 0.2]];
    for (const [tx, ty, tr] of toes) {
      ctx.beginPath(); ctx.ellipse(tx * s, ty * s, tr * s, tr * s * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawStar(ctx, s) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? s : s * 0.36;
      const ang = i * Math.PI / 4 - Math.PI / 2;
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  }

  function drawPathAnims(now) {
    for (let i = S.pathAnims.length - 1; i >= 0; i--) {
      const a = S.pathAnims[i];
      const p = (now - a.t0) / a.dur;
      if (p >= 1) { S.pathAnims.splice(i, 1); continue; }
      if (a.kind === 'match') {
        const dp = Math.min(1, p / 0.28);
        const e = 1 - Math.pow(1 - dp, 3);
        const alpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
        const part = polyPartial(a.pts, Math.max(0.01, a.len * e));
        fxCtx.save();
        fxCtx.lineCap = 'round'; fxCtx.lineJoin = 'round'; fxCtx.globalAlpha = alpha;
        fxCtx.shadowColor = 'rgba(255,190,60,0.95)'; fxCtx.shadowBlur = 16;
        fxCtx.strokeStyle = 'rgba(255,196,64,0.38)'; fxCtx.lineWidth = 13; strokePoly(fxCtx, part);
        fxCtx.shadowBlur = 0;
        fxCtx.strokeStyle = 'rgba(255,208,84,0.94)'; fxCtx.lineWidth = 6.5; strokePoly(fxCtx, part);
        fxCtx.strokeStyle = '#fffbe8'; fxCtx.lineWidth = 2.6; strokePoly(fxCtx, part);
        const head = part[part.length - 1];
        fxCtx.fillStyle = '#fffef2'; fxCtx.shadowColor = '#ffd257'; fxCtx.shadowBlur = 14;
        fxCtx.beginPath(); fxCtx.arc(head.x, head.y, 4.5, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.restore();
      } else {
        const blink = 0.55 + 0.35 * Math.sin(p * Math.PI * 10);
        fxCtx.save();
        fxCtx.lineCap = 'round'; fxCtx.lineJoin = 'round';
        fxCtx.globalAlpha = blink * (1 - Math.pow(p, 5));
        fxCtx.setLineDash([7, 7]); fxCtx.lineDashOffset = -p * 140;
        fxCtx.strokeStyle = '#2fae7a'; fxCtx.lineWidth = 4;
        fxCtx.shadowColor = 'rgba(70,220,160,0.9)'; fxCtx.shadowBlur = 10;
        strokePoly(fxCtx, a.pts);
        fxCtx.restore();
      }
    }
  }

  function drawFx(dt) {
    const ctx = fxCtx;
    ctx.clearRect(0, 0, G.fxW, G.fxH);
    drawPathAnims(S.clock);
    // particles
    for (let i = S.particles.length - 1; i >= 0; i--) {
      const pt = S.particles[i];
      if (pt.max === 0) pt.max = pt.life;
      if (S.mode === 'playing' && !S.finishing) {
        pt.life -= dt;
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.vy += pt.g * dt; pt.vx *= 0.985; pt.rot += pt.vr * dt;
      }
      if (pt.life <= 0) { S.particles.splice(i, 1); continue; }
      const k = Math.max(0, Math.min(1, pt.life / pt.max));
      ctx.save();
      ctx.translate(pt.x, pt.y);
      if (pt.kind === 'star') {
        ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.fillStyle = pt.color;
        ctx.shadowColor = 'rgba(255,200,80,0.9)'; ctx.shadowBlur = 8;
        ctx.rotate(pt.rot); drawStar(ctx, pt.size * (0.6 + 0.4 * k));
      } else if (pt.kind === 'paw') {
        ctx.globalAlpha = Math.min(1, k * 1.7) * 0.9;
        ctx.fillStyle = pt.color;
        ctx.rotate(pt.rot); drawPaw(ctx, pt.size * (0.75 + 0.25 * k));
      } else if (pt.kind === 'ring') {
        const age = 1 - k;
        ctx.globalAlpha = k * 0.85;
        ctx.strokeStyle = pt.color; ctx.lineWidth = 3 * k + 0.5;
        ctx.beginPath(); ctx.arc(0, 0, pt.size + age * 30, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.globalAlpha = Math.min(1, k * 1.4);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(0, 0, pt.size * (0.5 + 0.5 * k), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ======================= 플로팅 텍스트 / 토스트 ======================= */
  function floatGain(a, b, gain, combo) {
    const pa = centerOf(a.r, a.c), pb = centerOf(b.r, b.c);
    const x = (pa.x + pb.x) / 2, y = (pa.y + pb.y) / 2;
    const el = document.createElement('div');
    el.className = 'float-txt' + (combo >= 2 ? ' combo' : '');
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.innerHTML = '<span class="ft-gain">+' + gain + '</span>' + (combo >= 2 ? '<span class="ft-combo">콤보 ×' + combo + '!</span>' : '');
    boardWrap.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }
  function toast(msg, good) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('good', !!good);
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2200);
  }

  /* ======================= HUD ======================= */
  function updateHud(full) {
    const st = STAGES[S.stageIndex];
    if (full) {
      stageNoEl.textContent = st.no + '단계';
      stageNameEl.textContent = st.name;
      scoreEl.textContent = S.score.toLocaleString('ko-KR');
      leftVal.textContent = String(Math.max(0, S.remaining / 2));
      shuffleLeftEl.textContent = String(S.shufflesLeft);
      shuffleBtn.classList.toggle('used', S.shufflesLeft <= 0);
      updateComboHud(false);
    }
    updateTimeHud(full);
  }
  function updateTimeHud(force) {
    const frac = S.timeTotal > 0 ? clamp(S.timeLeft / S.timeTotal, 0, 1) : 0;
    timeFill.style.width = (frac * 100).toFixed(1) + '%';
    const cls = frac <= 0.12 ? 'danger' : (frac <= 0.3 ? 'warn' : '');
    if (timeFill.dataset.c !== cls) { timeFill.dataset.c = cls; timeFill.className = 'time-fill ' + cls; }
    const sec = Math.ceil(Math.max(0, S.timeLeft));
    if (force || sec !== lastSecText) { lastSecText = sec; timeVal.textContent = fmtTime(sec); }
  }
  function updateComboHud(pop) {
    const on = S.combo >= 2;
    comboPill.classList.toggle('on', on);
    comboVal.textContent = '×' + Math.max(1, S.combo);
    comboFill.style.width = (S.combo > 0 ? clamp(S.comboGauge, 0, 1) * 100 : 0).toFixed(1) + '%';
    if (pop && on) { comboPill.classList.remove('pop'); void comboPill.offsetWidth; comboPill.classList.add('pop'); }
  }
  function updateComboGauge() {
    comboFill.style.width = (S.combo > 0 ? clamp(S.comboGauge, 0, 1) * 100 : 0).toFixed(1) + '%';
  }

  /* ======================= 게임 흐름 ======================= */
  function startStage(idx) {
    S.stageIndex = clamp(idx | 0, 0, STAGES.length - 1);
    selectedStage = S.stageIndex;
    LS.set('catSichuan.stage', S.stageIndex);
    const st = STAGES[S.stageIndex];
    S.cols = st.cols; S.rows = st.rows;
    S.runCount++;
    S.rng = makeRng((S.seed ^ (S.stageIndex * 7919 + S.runCount * 104729)) >>> 0);
    let g = generateGrid(st, S.rng);
    if (!g) { S.rng = Math.random; g = generateGrid(st, S.rng); }
    S.grid = g;
    S.remaining = st.rows * st.cols;
    S.selected = null; S.hintPair = null;
    S.score = 0; S.combo = 0; S.maxCombo = 0; S.comboGauge = 0; S.lastGain = 0;
    S.timeTotal = st.time; S.timeLeft = st.time;
    S.hintsUsed = 0; S.autoShuffles = 0; S.shufflesLeft = st.shuffleMax;
    S.result = null; S.finishing = false; S.lastPath = null;
    S.pathAnims.length = 0; S.particles.length = 0;
    S.swappingUntil = 0; S.clock = 0;
    S.availablePairs = countAvailablePairs(S.grid, S.rows, S.cols);
    S.mode = 'playing';

    titleOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    controls.classList.remove('hidden');

    clearTimeout(hintTimer); clearTimeout(clearTimer); clearTimeout(stuckTimer);
    layoutBoard();
    buildDOM();
    updateHud(true);
    toast('같은 패 두 장을 2번 이하로 꺾여 이어 보세요!', true);
    Sound.start();
    Sound.voice('kitten', 0.32);
  }

  function endStage(cleared) {
    clearTimeout(clearTimer); clearTimeout(stuckTimer); clearTimeout(hintTimer);
    clearHintHighlight();
    if (S.selected) { setSel(S.selected.r, S.selected.c, false); S.selected = null; }
    S.finishing = false;
    S.pathAnims.length = 0; S.particles.length = 0;
    S.mode = 'result';
    const st = STAGES[S.stageIndex];
    const ratio = S.timeTotal > 0 ? S.timeLeft / S.timeTotal : 0;
    let rank, rtitle, cond;
    if (!cleared) { rank = 'D'; rtitle = '시간 초과… 한 번 더!'; cond = '제한 시간이 다 됐어요'; }
    else if (ratio >= 0.40 && S.hintsUsed <= 1) { rank = 'S'; rtitle = '전설의 사천성 고양이!'; cond = '남은 시간 40% 이상 · 힌트 1회 이하'; }
    else if (ratio >= 0.25 && S.hintsUsed <= 4) { rank = 'A'; rtitle = '눈썰미 대장냥'; cond = '남은 시간 25% 이상 · 힌트 4회 이하'; }
    else if (ratio >= 0.10) { rank = 'B'; rtitle = '산뜻한 승부였어요'; cond = '남은 시간 10% 이상'; }
    else { rank = 'C'; rtitle = '아슬아슬 클리어!'; cond = '시간이 거의 다 됐어요'; }

    const matchScore = S.score;
    const timeBonus = cleared ? Math.round(Math.max(0, S.timeLeft) * 10) : 0;
    const final = matchScore + timeBonus;
    S.score = final;

    const key = String(st.no);
    const prevBest = best[key] || null;
    const isBest = cleared && (!prevBest || final > prevBest.score);
    if (isBest) {
      best[key] = { score: final, rank, timeLeft: Math.round(Math.max(0, S.timeLeft)), date: new Date().toISOString().slice(0, 10) };
      LS.set('catSichuan.best', best);
    }
    const nextIdx = cleared && S.stageIndex + 1 < STAGES.length ? S.stageIndex + 1 : -1;
    S.result = {
      cleared, rank, rankTitle: rtitle, cond, matchScore, timeBonus, finalScore: final,
      maxCombo: S.maxCombo, timeLeft: Math.max(0, S.timeLeft), hintsUsed: S.hintsUsed,
      shufflesUsed: st.shuffleMax - S.shufflesLeft, autoShuffles: S.autoShuffles,
      isBest, prevBest, stageNo: st.no, stageIndex: S.stageIndex, nextStage: nextIdx, final,
    };
    renderResult();
    if (cleared) { Sound.clear(); if (isBest && prevBest) setTimeout(() => Sound.newBest(), 500); }
    else Sound.fail();
  }

  function renderResult() {
    const r = S.result, st = STAGES[r.stageIndex];
    rankStamp.textContent = r.rank;
    rankStamp.className = 'stamp rank-' + r.rank.toLowerCase();
    resultKicker.textContent = r.cleared ? (st.no + '단계 ' + st.name + ' 클리어!') : (st.no + '단계 · 시간 초과');
    rankTitle.textContent = r.rankTitle;
    rankCond.textContent = r.cond;
    finalScore.textContent = r.finalScore.toLocaleString('ko-KR');
    newBest.classList.toggle('hidden', !r.isBest);
    rsTime.textContent = fmtTime(Math.ceil(r.timeLeft));
    rsCombo.textContent = '×' + r.maxCombo;
    rsHint.textContent = r.hintsUsed + '회';
    rsShuffle.textContent = r.shufflesUsed + '회' + (r.autoShuffles ? ' (자동 ' + r.autoShuffles + ')' : '');
    resultBreakdown.textContent = '매칭 점수 ' + r.matchScore.toLocaleString('ko-KR') + ' + 시간 보너스 ' + r.timeBonus.toLocaleString('ko-KR');
    const b = best[String(st.no)];
    resultBest.textContent = b ? (st.no + '단계 최고 기록 · ' + b.rank + ' · ' + b.score.toLocaleString('ko-KR') + '점') : '';
    nextStageBtn.classList.toggle('hidden', r.nextStage < 0);
    if (r.nextStage >= 0) nextStageBtn.textContent = '다음 단계 ▶ (' + (r.nextStage + 1) + '단계 ' + STAGES[r.nextStage].name + ')';
    retryBtn.textContent = r.cleared ? '↻ 다시 하기' : '↻ 다시 도전';
    resultOverlay.classList.remove('hidden');
  }

  function pauseGame() {
    if (S.mode !== 'playing') return;
    S.mode = 'paused';
    pauseOverlay.classList.remove('hidden');
    Sound.deselect();
  }
  function resumeGame() {
    if (S.mode !== 'paused') return;
    S.mode = 'playing';
    pauseOverlay.classList.add('hidden');
    Sound.tap();
  }

  function toTitle() {
    clearTimeout(clearTimer); clearTimeout(stuckTimer); clearTimeout(hintTimer);
    S.mode = 'title';
    S.pathAnims.length = 0; S.particles.length = 0;
    S.grid = null; S.remaining = 0; S.selected = null; S.hintPair = null;
    tileEls = [];
    board.innerHTML = '';
    fxCtx.clearRect(0, 0, G.fxW, G.fxH);
    hud.classList.add('hidden');
    controls.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    titleOverlay.classList.remove('hidden');
    toastEl.classList.remove('on');
    renderTitle();
  }

  function renderTitle() {
    Array.from(stageSelect.children).forEach((card, i) => {
      const on = i === S.stageIndex;
      card.classList.toggle('sel', on);
      card.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    for (const card of stageSelect.children) {
      const ix = +card.dataset.stage;
      const no = STAGES[ix].no;
      const b = best[String(no)];
      const el = card.querySelector('.sc-best');
      if (b) { el.textContent = '최고 ' + b.rank + ' · ' + b.score.toLocaleString('ko-KR'); el.classList.remove('none'); }
      else { el.textContent = '미도전'; el.classList.add('none'); }
    }
    const b = best[String(STAGES[S.stageIndex].no)];
    titleFoot.textContent = b ? ('선택한 단계 최고 기록 · ' + b.rank + '등급 · ' + b.score.toLocaleString('ko-KR') + '점') : '고양이 7품종 + 소품 패 · 한 손 터치용 세로 화면';
  }

  /* ======================= 이벤트 바인딩 ======================= */
  titleOverlay.addEventListener('click', (e) => {
    const card = e.target.closest ? e.target.closest('.stage-card') : null;
    if (card) {
      S.stageIndex = clamp(+card.dataset.stage | 0, 0, STAGES.length - 1);
      selectedStage = S.stageIndex;
      LS.set('catSichuan.stage', S.stageIndex);
      Sound.unlock(); Sound.tap();
      renderTitle();
      return;
    }
    if (e.target.closest && e.target.closest('#startBtn')) {
      Sound.unlock();
      startStage(S.stageIndex);
    }
  });

  pauseBtn.addEventListener('click', () => pauseGame());
  resumeBtn.addEventListener('click', () => resumeGame());
  pauseRestartBtn.addEventListener('click', () => { pauseOverlay.classList.add('hidden'); startStage(S.stageIndex); });
  pauseTitleBtn.addEventListener('click', () => toTitle());

  hintBtn.addEventListener('click', () => { Sound.unlock(); doHint(); });
  shuffleBtn.addEventListener('click', () => { Sound.unlock(); doShuffle(false); });
  restartBtn.addEventListener('click', () => { if (S.mode === 'playing' || S.mode === 'paused') startStage(S.stageIndex); });

  nextStageBtn.addEventListener('click', () => { if (S.result && S.result.nextStage >= 0) startStage(S.result.nextStage); });
  retryBtn.addEventListener('click', () => startStage(S.stageIndex));
  toTitleBtn.addEventListener('click', () => toTitle());

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    LS.set('catSichuan.muted', muted);
    Sound.setMuted(muted);
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
    if (!muted) { Sound.unlock(); Sound.tap(); }
  });

  // 첫 제스처에서 오디오 잠금 해제
  window.addEventListener('pointerdown', () => Sound.unlock(), { capture: true, passive: true });

  // 화면 크기/회전 변경
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (S.mode === 'playing' || S.mode === 'paused') layoutBoard();
    }, 80);
  });

  /* ======================= 메인 루프 ======================= */
  let lastTs = performance.now();
  function tick(ts) {
    requestAnimationFrame(tick);
    const dtMs = Math.min(64, Math.max(0, ts - lastTs));
    lastTs = ts;
    const dt = dtMs / 1000;
    S.frameCount++;
    if (S.mode === 'playing') {
      S.clock += dtMs;
      if (!S.finishing) {
        S.timeLeft = Math.max(0, S.timeLeft - dt);
        if (S.timeLeft <= 0) endStage(false);
      }
      if (S.mode === 'playing') {
        if (S.combo > 0) {
          S.comboGauge = Math.max(0, S.comboGauge - dt / COMBO_WINDOW);
          if (S.comboGauge <= 0) { S.combo = 0; updateComboHud(false); }
          else updateComboGauge();
        }
        updateTimeHud(false);
      }
    }
    drawFx(dt);
  }
  requestAnimationFrame(tick);

  /* ======================= QA 훅 / 자체 검증 ======================= */
  function snapshot() {
    return {
      mode: S.mode, stageIndex: S.stageIndex, stageNo: STAGES[S.stageIndex].no,
      cols: S.cols, rows: S.rows, remaining: S.remaining, score: S.score,
      combo: S.combo, maxCombo: S.maxCombo, comboGauge: S.comboGauge,
      timeLeft: S.timeLeft, timeTotal: S.timeTotal,
      hintsUsed: S.hintsUsed, shufflesLeft: S.shufflesLeft, autoShuffles: S.autoShuffles,
      availablePairs: S.availablePairs, selected: S.selected, hintPair: S.hintPair,
      lastPath: S.lastPath, pathAnims: S.pathAnims.length, particles: S.particles.length,
      result: S.result, muted: Sound.isMuted(), finishing: S.finishing, lastGain: S.lastGain,
      titleVisible: !titleOverlay.classList.contains('hidden'),
      hudVisible: !hud.classList.contains('hidden'),
      resultVisible: !resultOverlay.classList.contains('hidden'),
      pauseVisible: !pauseOverlay.classList.contains('hidden'),
      controlsVisible: !controls.classList.contains('hidden'),
      grid: S.grid ? S.grid.slice(1, S.rows + 1).map((row) => row.slice(1, S.cols + 1)) : null,
      cell: G.cell, gap: G.gap, boardW: G.boardW, boardH: G.boardH,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
      W: window.innerWidth, H: window.innerHeight,
      frameCount: S.frameCount, clock: S.clock, toast: toastEl.textContent,
      best: best,
    };
  }

  function imageStats() {
    const map = new Map();
    PRELOAD.forEach((p) => map.set(p.src, p.im.complete && p.im.naturalWidth > 0));
    document.querySelectorAll('img').forEach((im) => {
      const s = im.getAttribute('src');
      if (s) map.set(s, im.complete && im.naturalWidth > 0);
    });
    const failed = [];
    let loaded = 0;
    map.forEach((ok, src) => { if (ok) loaded++; else failed.push(src); });
    return { total: map.size, loaded, failed };
  }

  function selfTest() {
    const results = [];
    const T = (name, cond, detail) => results.push({ name, pass: !!cond, detail: detail || '' });
    const build = (lines) => {
      const R = lines.length, C = lines[0].length, g = emptyGrid(R, C);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const ch = lines[r][c];
        if (ch !== '.') g[r + 1][c + 1] = ch.charCodeAt(0) - 64;
      }
      return { g, R, C };
    };
    const fp = (lines, ar, ac, br, bc) => {
      const { g, R, C } = build(lines);
      return { path: findPath(g, R, C, { r: ar, c: ac }, { r: br, c: bc }), g, R, C };
    };

    // 1) 직선 인접
    let o = fp(['AA'], 1, 1, 1, 2);
    T('직선 인접 = 꺾임 0', o.path && o.path.length === 2, o.path ? 'turns=' + (o.path.length - 2) : 'null');
    // 2) 직선 사이 빈칸
    o = fp(['A..A'], 1, 1, 1, 4);
    T('직선 빈칸 = 꺾임 0', o.path && o.path.length === 2, o.path ? 'turns=' + (o.path.length - 2) : 'null');
    // 3) 1꺾임
    o = fp(['A..', '...', '..A'], 1, 1, 3, 3);
    T('1꺾임 L 경로', o.path && o.path.length === 3 && pathValid(o.g, o.R, o.C, { r: 1, c: 1 }, { r: 3, c: 3 }, o.path), o.path ? 'turns=' + (o.path.length - 2) : 'null');
    // 4) 가운데 막힘 → 외곽 통로 경유 2꺾임
    o = fp(['ABA'], 1, 1, 1, 3);
    T('가운데 막힘 → 외곽 통로 2꺾임', o.path && o.path.length === 4 && pathValid(o.g, o.R, o.C, { r: 1, c: 1 }, { r: 1, c: 3 }, o.path), o.path ? 'turns=' + (o.path.length - 2) : 'null');
    // 5) 봉쇄된 대각 코너 → 필요 3꺾임 이상 = null
    o = fp(['ABB', 'B.B', 'BBA'], 1, 1, 3, 3);
    T('3꺾임 필요/봉쇄 → null', o.path === null, o.path ? 'turns=' + (o.path.length - 2) : 'null');
    // 6) 다른 타일 통과 금지 (직선 막힘 + 외곽으로도 못 감)
    {
      const { g, R, C } = build(['ABBB', 'B..B', 'BBBA']);
      const p = findPath(g, R, C, { r: 1, c: 1 }, { r: 3, c: 4 });
      T('다른 패 통과 금지 (봉쇄 → null)', p === null, p ? JSON.stringify(p) : 'null');
    }
    // 7) 서로 다른 종류는 애초에 매칭 대상이 아님 (같은 좌표/타입 가드는 게임 로직)
    // 8) 랜덤 보드 40개 × 모든 같은 종류 쌍: findPath ↔ 독립 기준탐색 완전 일치 + 경로 유효성
    {
      const trng = makeRng(20261226);
      let total = 0, mismatch = 0, invalid = 0, reachable = 0;
      for (let bi = 0; bi < 40; bi++) {
        const R = 4 + Math.floor(trng() * 4), C = 4 + Math.floor(trng() * 4);
        const g = emptyGrid(R, C);
        const nt = 3 + Math.floor(trng() * 2);
        for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (trng() < 0.72) g[r][c] = Math.floor(trng() * nt);
        for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) {
          if (g[r][c] === -1) continue;
          for (let r2 = r; r2 <= R; r2++) for (let c2 = 1; c2 <= C; c2++) {
            if (r2 === r && c2 <= c) continue;
            if (g[r2][c2] !== g[r][c]) continue;
            total++;
            const pth = findPath(g, R, C, { r, c }, { r: r2, c: c2 });
            const ref = refReachable(g, R, C, { r, c }, { r: r2, c: c2 });
            if (!!pth !== ref) mismatch++;
            if (pth) { reachable++; if (!pathValid(g, R, C, { r, c }, { r: r2, c: c2 }, pth)) invalid++; }
          }
        }
      }
      T('랜덤 보드 40개 규칙 대조 (findPath ↔ 독립 기준탐색)', total > 1000 && mismatch === 0, 'pairs=' + total + ' reachable=' + reachable + ' mismatch=' + mismatch);
      T('반환 경로 유효성 (≤2꺾임·타일 통과 0·격자 안)', invalid === 0, 'invalid=' + invalid);
    }
    // 9) 스테이지별 보드 생성 6판: 풀이 보장 + 균형 + 초기 가능 쌍
    for (let si = 0; si < STAGES.length; si++) {
      const st = STAGES[si];
      let ok = 0, bad = '';
      for (let k = 0; k < 6; k++) {
        const g = generateGrid(st, makeRng(1000 + si * 100 + k));
        if (!g) { bad = 'generate null'; continue; }
        const counts = new Map(); let n = 0;
        for (let r = 1; r <= st.rows; r++) for (let c = 1; c <= st.cols; c++) { const t = g[r][c]; if (t !== -1) { n++; counts.set(t, (counts.get(t) || 0) + 1); } }
        const vals = [...counts.values()];
        const even = vals.every((v) => v % 2 === 0);
        const balanced = vals.every((v) => v === vals[0]);
        const seqOk = (function () {
          // 스스로 풀이 증명: 별도 rng로 한 쌍씩 지워 끝까지 비우기
          const g2 = g.map((row) => row.slice()); let left = n, ok2 = true;
          while (left > 0) {
            const pr = findAnyPair(g2, st.rows, st.cols, makeRng(left * 31 + k + 1));
            if (!pr) { ok2 = false; break; }
            g2[pr.a.r][pr.a.c] = -1; g2[pr.b.r][pr.b.c] = -1; left -= 2;
          }
          return ok2;
        })();
        const solvable = seqOk;
        const avail = countAvailablePairs(g, st.rows, st.cols);
        if (n === st.rows * st.cols && even && balanced && solvable && seqOk && avail > 0) ok++;
        else bad = `n=${n} even=${even} bal=${balanced} solv=${solvable} seq=${seqOk} avail=${avail}`;
      }
      T(st.no + '단계 보드 생성 6판 (풀이보장·균형·초기가능)', ok === 6, ok === 6 ? `cols=${st.cols} rows=${st.rows} types=${st.types.length}` : bad);
    }
    // 10) 남은 패 재섞기: 풀이 보장 + 쌍 존재 + 타일 수 유지
    {
      let ok = 0, n = 0, bad = '';
      for (let k = 0; k < 12; k++) {
        const st = STAGES[k % 3]; const rng = makeRng(500 + k);
        const g = generateGrid(st, rng);
        if (!g) { bad = 'gen null'; continue; }
        let left = st.rows * st.cols;
        while (left > 10) {
          const pr = findAnyPair(g, st.rows, st.cols, rng);
          if (!pr) break;
          g[pr.a.r][pr.a.c] = -1; g[pr.b.r][pr.b.c] = -1; left -= 2;
        }
        const res = reshuffleRemaining(g, st.rows, st.cols, rng);
        n++;
        if (res && verifySolvable(res.grid, st.rows, st.cols, makeRng(k + 99)) && countAvailablePairs(res.grid, st.rows, st.cols) > 0
          && res.changes.length === left && res.changes.every((ch) => res.grid[ch.r][ch.c] === ch.type)) ok++;
        else bad = 'left=' + left + ' res=' + !!res;
      }
      T('남은 패 재섞기 12회 (풀이보장·쌍 존재·타일 유지)', ok === n && n === 12, ok + '/' + n + (bad ? ' ' + bad : ''));
    }
    // 11) 교착 2×2 판별
    {
      const { g, R, C } = build(['AB', 'BA']);
      T('교착 2×2 판별 (가능한 쌍 0)', countAvailablePairs(g, R, C) === 0 && findAnyPair(g, R, C, null) === null, 'count=' + countAvailablePairs(g, R, C));
    }
    const passed = results.filter((r) => r.pass).length;
    return { total: results.length, passed, failed: results.filter((r) => !r.pass), results };
  }

  function qaAvailablePairs() {
    if (!S.grid) return [];
    return collectPairs(S.grid, S.rows, S.cols).map((p) => ({ a: p.a, b: p.b, turns: p.turns }));
  }

  /** QA 전용: 남은 패를 '2×2 교착(A B/B A) + 이을 수 있는 C 쌍' 6장으로 재배치 */
  function qaArmDeadlockTrap() {
    if (S.mode !== 'playing' || !S.grid) return null;
    const R = S.rows, C = S.cols;
    const ids = STAGES[S.stageIndex].types.map((id) => TYPE_IX[id]);
    const A = ids[0], B = ids[1], Cc = ids[2];
    for (let br = 1; br <= R - 1; br++) for (let bc = 1; bc <= C - 2; bc++) {
      const block = [{ r: br, c: bc, t: A }, { r: br, c: bc + 1, t: B }, { r: br + 1, c: bc, t: B }, { r: br + 1, c: bc + 1, t: A }];
      const extras = [{ r: br, c: bc + 2, t: Cc }, { r: br + 1, c: bc + 2, t: Cc }];
      const g = emptyGrid(R, C);
      [...block, ...extras].forEach((x) => { g[x.r][x.c] = x.t; });
      const pairs = collectPairs(g, R, C);
      if (pairs.length !== 1) continue;
      if (pairs[0].a.r === extras[0].r && pairs[0].a.c === extras[0].c && pairs[0].b.r === extras[1].r && pairs[0].b.c === extras[1].c) {
        S.grid = g;
        S.remaining = 6;
        S.availablePairs = 1;
        S.selected = null; clearHintHighlight();
        S.pathAnims.length = 0; S.particles.length = 0;
        for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) {
          const el = tileEls[r][c]; if (!el) continue;
          el.classList.remove('sel', 'hint', 'pop', 'shake', 'swap');
          if (g[r][c] === -1) el.classList.add('gone');
          else { el.classList.remove('gone'); applyType(el, g[r][c]); }
        }
        updateHud(true);
        return { pair: [{ r: extras[0].r, c: extras[0].c }, { r: extras[1].r, c: extras[1].c }] };
      }
    }
    return null;
  }

  window.__catSichuan = {
    get state() { return snapshot(); },
    imageStats,
    qa: {
      selfTest,
      startStage,
      toTitle,
      availablePairs: qaAvailablePairs,
      setTime(t) { S.timeLeft = Math.max(0, +t || 0); updateTimeHud(true); },
      setSeed(n) { S.seed = (n >>> 0) | 0; },
      hintNow: doHint,
      autoShuffleNow() { doShuffle(true); },
      shuffleNow() { doShuffle(false); },
      armDeadlockTrap: qaArmDeadlockTrap,
      tileRect(r, c) {
        const el = tileEls[r] && tileEls[r][c]; if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: b.left, y: b.top, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2 };
      },
      hintClassCount() { return document.querySelectorAll('.tile.hint').length; },
      stageCards() { return Array.from(stageSelect.children).map((c) => ({ sel: c.classList.contains('sel'), best: c.querySelector('.sc-best').textContent })); },
    },
  };

  /* ======================= 초기화 ======================= */
  function boot() {
    Sound.setMuted(muted);
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
    S.mode = 'title';
    titleOverlay.classList.remove('hidden');
    hud.classList.add('hidden');
    controls.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    renderTitle();
  }
  boot();
})();
