/* core.js — 공통 유틸 (DOM·수치·저장소·연출)
   다른 모듈보다 먼저 로드된다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c == null || c === false) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  const qs = (sel, root) => (root || document).querySelector(sel);
  const qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function on(node, type, fn, opts) {
    if (!node) return () => {};
    node.addEventListener(type, fn, opts);
    return () => node.removeEventListener(type, fn, opts);
  }

  /* 저장소: 사파리 프라이빗 모드·file:// 등에서 localStorage가 막혀도 게임이 멈추지 않도록 */
  const memoryStore = new Map();
  const store = {
    available: (() => {
      try {
        const k = '__cm_test__';
        window.localStorage.setItem(k, '1');
        window.localStorage.removeItem(k);
        return true;
      } catch (e) {
        return false;
      }
    })(),
    get(key) {
      try {
        if (this.available) return window.localStorage.getItem(key);
      } catch (e) {}
      return memoryStore.has(key) ? memoryStore.get(key) : null;
    },
    set(key, value) {
      try {
        if (this.available) {
          window.localStorage.setItem(key, value);
          return true;
        }
      } catch (e) {}
      memoryStore.set(key, value);
      return false;
    },
    remove(key) {
      try {
        if (this.available) window.localStorage.removeItem(key);
      } catch (e) {}
      memoryStore.delete(key);
    }
  };

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  /* 화면 전체에 뜨는 짧은 알림 */
  function toast(text, ms) {
    const root = document.getElementById('toastRoot');
    if (!root) return;
    const node = el('div', { class: 'toast', text });
    root.appendChild(node);
    requestAnimationFrame(() => node.classList.add('show'));
    setTimeout(() => {
      node.classList.remove('show');
      setTimeout(() => node.remove(), 300);
    }, ms || 1600);
  }

  /* 고양이 머리 위 하트 */
  function heartBurst(count) {
    const layer = document.getElementById('fxLayer');
    const cat = document.getElementById('catLayer');
    if (!layer || !cat) return;
    const r = cat.getBoundingClientRect();
    const stage = document.getElementById('stage').getBoundingClientRect();
    const cx = r.left - stage.left + r.width / 2;
    const cy = r.top - stage.top + r.height * 0.25;
    for (let i = 0; i < (count || 5); i++) {
      const h = el('div', { class: 'fx-heart', text: '♥' });
      h.style.left = cx + rand(-34, 34) + 'px';
      h.style.top = cy + rand(-10, 14) + 'px';
      h.style.animationDelay = rand(0, 0.25) + 's';
      h.style.fontSize = randInt(13, 20) + 'px';
      layer.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }

  /* 계절 파티클 (벚꽃잎·반딧불·낙엽·눈·비) */
  let fxTimer = null;
  const FX_CLASS = { snow: 'fx-snow', petal: 'fx-petal', leaf: 'fx-leaf', firefly: 'fx-firefly', rain: 'fx-rain' };
  function startSeasonFx(kind) {
    stopSeasonFx();
    if (!kind) return;
    const layer = document.getElementById('fxLayer');
    if (!layer) return;
    const cls = FX_CLASS[kind] || 'fx-leaf';
    const rain = kind === 'rain';
    const spawn = () => {
      if (!layer.isConnected) return;
      const n = document.createElement('div');
      n.className = cls;
      n.style.left = rand(-5, 102) + '%';
      n.style.animationDuration = rain ? rand(0.7, 1.3) + 's' : rand(7, 15) + 's';
      n.style.animationDelay = rand(-2, 0) + 's';
      n.style.opacity = String(rand(0.4, 0.9));
      if (kind === 'firefly') n.style.animationDelay = rand(0, 6) + 's';
      layer.appendChild(n);
      setTimeout(() => n.remove(), rain ? 2600 : 17000);
    };
    const first = rain ? 14 : kind === 'firefly' ? 10 : 8;
    for (let i = 0; i < first; i++) spawn();
    fxTimer = setInterval(spawn, rain ? 120 : kind === 'firefly' ? 900 : 1400);
  }
  function stopSeasonFx() {
    if (fxTimer) clearInterval(fxTimer);
    fxTimer = null;
    const layer = document.getElementById('fxLayer');
    if (layer) layer.innerHTML = '';
  }

  /* 손끝 반응 파티클: 하트 · 음표 · 반짝이 · 발자국 (stage 좌표) */
  const FX_GLYPH = { heart: '♥', note: '♪', spark: '✦', paw: '🐾', coin: '🪙' };
  const FX_COLOR = { heart: '#e0703c', note: '#7e63a0', spark: '#d9a441', paw: '#8b7a6c', coin: '#c8952c' };
  function popFx(x, y, kind, count) {
    const layer = document.getElementById('fxLayer');
    if (!layer) return;
    const k = FX_GLYPH[kind] ? kind : 'spark';
    for (let i = 0; i < (count || 4); i++) {
      const n = el('div', { class: 'fx-pop', text: FX_GLYPH[k] });
      n.style.left = x + rand(-26, 26) + 'px';
      n.style.top = y + rand(-16, 10) + 'px';
      n.style.color = FX_COLOR[k];
      n.style.fontSize = randInt(12, 21) + 'px';
      n.style.animationDelay = rand(0, 0.18) + 's';
      layer.appendChild(n);
      setTimeout(() => n.remove(), 1500);
    }
  }

  /* 스탯 변화 플로팅 칩 (결산·자동 진행 연출) */
  function floatChip(x, y, text, tone) {
    const layer = document.getElementById('fxLayer');
    if (!layer) return;
    const n = el('div', { class: 'float-chip ' + (tone || 'up'), text });
    n.style.left = x + 'px';
    n.style.top = y + 'px';
    layer.appendChild(n);
    setTimeout(() => n.remove(), 2100);
  }

  /* 논리 좌표(360x640) 미니게임 캔버스 도우미 */
  function setupCanvas(canvas, logicalW, logicalH) {
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.imageSmoothingEnabled = false;
    const view = { w: logicalW || 360, h: logicalH || 640, scaleX: 1, scaleY: 1 };
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      view.scaleX = w / view.w;
      view.scaleY = h / view.h;
      ctx.setTransform(view.scaleX, 0, 0, view.scaleY, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    function toLogical(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / Math.max(1, rect.width)) * view.w,
        y: ((clientY - rect.top) / Math.max(1, rect.height)) * view.h
      };
    }
    resize();
    return { ctx, view, resize, toLogical };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  CM.util = {
    clamp, lerp, rand, randInt, pick, shuffle, el, qs, qsa, on,
    store, vibrate, toast, heartBurst, startSeasonFx, stopSeasonFx, popFx, floatChip,
    setupCanvas, roundRect
  };
})();
