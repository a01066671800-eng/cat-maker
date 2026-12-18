/* minigames/wall.js — 담벼락 점프 (탭 타이밍) · 퀄리티 개편판
   저녁 노을 한지 수채화 지붕·기와 담장 위를 오른쪽으로 달리다
   도자기 화분 · 굴뚝 · 빨래 바구니 · 지붕 틈 · 물웅덩이가 다가오면 한 번 탭해 뛰어넘는다.
   - 12.4초, 장애물 9개. 넘은 개수로 등급.
   - 착지 직전 탭은 살짝 미리 눌러도 먹히도록 입력 버퍼 0.16초.
   - 화면 전체 흔들림 없음(멀미 방지): 고양이 기울기·착지 스쿼시·먼지 파티클·콤보 연출로 손맛을 낸다. */
(function () {
  'use strict';
  const CM = (window.CM = window.CM || {});
  const U = CM.util;

  const W = 360;
  const H = 640;
  const GROUND = 540;
  const WALL_TOP = GROUND - 10; // 담장 상단 스트립 시작(로컬 y=10이 고양이 발밑 선)
  const WALL_H = H - WALL_TOP;

  const TUNING = {
    DURATION: 12.4,
    TOTAL: 9,
    SPAWN_FIRST: 1.5,
    SPAWN_GAP: 1.16,
    SPEED: 178,
    SPEED_GROW: 4.2,
    GRAVITY: 1680,
    JUMP_V: -560,
    BUFFER: 0.16,
    GRADE: [
      { min: 8, title: '대성공' },
      { min: 6, title: '성공' },
      { min: 4, title: '아쉬움' },
      { min: 0, title: '실패' }
    ]
  };

  /* ===================== 정적 배경 아트 (한 번 만들어 캐시) ===================== */
  let ART = null;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeCv(w, h, scale) {
    const cv = document.createElement('canvas');
    const s = scale || 1;
    cv.width = Math.round(w * s);
    cv.height = Math.round(h * s);
    const c = cv.getContext('2d');
    c.scale(s, s);
    return { cv, c, w, h };
  }

  /* 한지 질감: 미세한 종이 알갱이 + 섬유 결 */
  function grain(c, w, h, seed, alpha) {
    const R = rng(seed);
    c.save();
    const n = Math.round((w * h) / 70);
    for (let i = 0; i < n; i++) {
      const x = R() * w;
      const y = R() * h;
      c.fillStyle = R() < 0.5 ? 'rgba(255,240,220,' + alpha + ')' : 'rgba(18,14,30,' + alpha + ')';
      c.fillRect(x, y, 1 + R(), 1 + R());
    }
    c.strokeStyle = 'rgba(255,236,210,' + alpha * 0.8 + ')';
    c.lineWidth = 0.7;
    for (let i = 0; i < Math.round((w * h) / 2600); i++) {
      const x = R() * w;
      const y = R() * h;
      const len = 8 + R() * 30;
      const a = R() * Math.PI;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + R() * 3, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
      c.stroke();
    }
    c.restore();
  }

  function drawSparkle(c, x, y, r, a) {
    c.save();
    c.globalAlpha = a;
    c.fillStyle = '#fff3da';
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y);
    c.quadraticCurveTo(x, y, x, y - r);
    c.fill();
    c.restore();
  }

  function paintSky(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0f1629');
    g.addColorStop(0.2, '#1e2442');
    g.addColorStop(0.42, '#3b3256');
    g.addColorStop(0.6, '#724965');
    g.addColorStop(0.72, '#b96a66');
    g.addColorStop(0.8, '#e79a70');
    g.addColorStop(0.86, '#f3bd86');
    g.addColorStop(0.92, '#8f5a4c');
    g.addColorStop(1, '#46313a');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    const R = rng(11);
    /* 수채화 물 번짐 (아주 부드러운 원형 그라데이션) */
    const washes = [
      [40, 90, 170, '110,90,160', 0.24],
      [300, 60, 180, '70,95,170', 0.24],
      [250, 240, 220, '200,120,130', 0.14],
      [80, 330, 200, '240,160,120', 0.14],
      [180, 450, 250, '255,200,140', 0.22],
      [330, 420, 170, '255,210,150', 0.2]
    ];
    washes.forEach(function (bl) {
      const rg = c.createRadialGradient(bl[0], bl[1], 0, bl[0], bl[1], bl[2]);
      rg.addColorStop(0, 'rgba(' + bl[3] + ',' + bl[4] + ')');
      rg.addColorStop(0.45, 'rgba(' + bl[3] + ',' + bl[4] * 0.55 + ')');
      rg.addColorStop(0.8, 'rgba(' + bl[3] + ',' + bl[4] * 0.14 + ')');
      rg.addColorStop(1, 'rgba(' + bl[3] + ',0)');
      c.fillStyle = rg;
      c.beginPath();
      c.arc(bl[0], bl[1], bl[2], 0, Math.PI * 2);
      c.fill();
    });
    for (let i = 0; i < 26; i++) {
      const x = R() * w;
      const y = R() * h;
      const r = 18 + R() * 44;
      c.fillStyle = R() < 0.5 ? 'rgba(255,235,200,0.045)' : 'rgba(20,18,40,0.05)';
      c.beginPath();
      c.ellipse(x, y, r, r * (0.5 + R() * 0.4), R() * 3, 0, Math.PI * 2);
      c.fill();
    }

    /* 별 */
    for (let i = 0; i < 56; i++) {
      const x = R() * w;
      const y = R() * 300 * (0.35 + R() * 0.65);
      const a = 0.22 + R() * 0.6;
      const rad = 0.5 + R() * 1.1;
      c.fillStyle = 'rgba(255,240,214,' + a.toFixed(2) + ')';
      c.beginPath();
      c.arc(x, y, rad, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 5; i++) drawSparkle(c, R() * w, 26 + R() * 170, 2.4 + R() * 2.2, 0.7);

    /* 달 + 달무리 */
    const mx = 286;
    const my = 60;
    const glow = c.createRadialGradient(mx, my, 6, mx, my, 78);
    glow.addColorStop(0, 'rgba(255,238,200,0.5)');
    glow.addColorStop(0.45, 'rgba(255,220,180,0.16)');
    glow.addColorStop(1, 'rgba(255,210,160,0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(mx, my, 78, 0, Math.PI * 2);
    c.fill();
    const moonG = c.createRadialGradient(mx - 9, my - 10, 4, mx, my, 33);
    moonG.addColorStop(0, '#fff6e0');
    moonG.addColorStop(0.7, '#f3d9a8');
    moonG.addColorStop(1, '#e2ba83');
    c.fillStyle = moonG;
    c.beginPath();
    c.arc(mx, my, 29, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(190,150,110,0.25)';
    [[-10, -7, 7], [7, 5, 8], [-3, 12, 4], [10, -12, 3.5]].forEach(function (cr) {
      c.beginPath();
      c.arc(mx + cr[0], my + cr[1], cr[2], 0, Math.PI * 2);
      c.fill();
    });
    /* 달을 스치는 엷은 구름 */
    c.strokeStyle = 'rgba(243,220,200,0.32)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(mx - 54, my + 14);
    c.quadraticCurveTo(mx - 16, my + 6, mx + 36, my + 15);
    c.stroke();
    grain(c, w, h, 77, 0.05);
  }

  function paintCloud(c, w, h, rgb, a) {
    const blobs = [
      [w * 0.5, h * 0.58, w * 0.42, h * 0.28],
      [w * 0.28, h * 0.62, w * 0.25, h * 0.22],
      [w * 0.7, h * 0.62, w * 0.27, h * 0.22],
      [w * 0.44, h * 0.42, w * 0.25, h * 0.24],
      [w * 0.62, h * 0.46, w * 0.22, h * 0.2]
    ];
    blobs.forEach(function (b) {
      const g = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], Math.max(b[2], b[3]));
      g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
      g.addColorStop(0.65, 'rgba(' + rgb + ',' + a * 0.75 + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(b[0], b[1], b[2], b[3], 0, 0, Math.PI * 2);
      c.fill();
    });
    /* 노을빛 테두리 */
    const rg = c.createLinearGradient(0, h * 0.45, 0, h * 0.95);
    rg.addColorStop(0, 'rgba(255,190,150,0)');
    rg.addColorStop(1, 'rgba(255,190,150,' + a * 0.55 + ')');
    c.fillStyle = rg;
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.66, w * 0.36, h * 0.16, 0, 0, Math.PI * 2);
    c.fill();
  }

  /* 한옥 지붕 실루엣 하나 */
  function hanokRoof(c, cx, baseY, width, height, st) {
    const hw = width / 2;
    /* 지붕 아래 몸채 */
    c.fillStyle = st.wall;
    c.fillRect(cx - hw * 0.62, baseY - 2, hw * 1.24, height * 0.75 + 40);
    /* 지붕 */
    const body = c.createLinearGradient(0, baseY - height, 0, baseY + 4);
    body.addColorStop(0, st.top);
    body.addColorStop(1, st.bottom);
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(cx - hw * 1.08, baseY - height * 0.16);
    c.quadraticCurveTo(cx - hw * 0.62, baseY - height * 0.55, cx - hw * 0.3, baseY - height);
    c.lineTo(cx + hw * 0.3, baseY - height);
    c.quadraticCurveTo(cx + hw * 0.62, baseY - height * 0.55, cx + hw * 1.08, baseY - height * 0.16);
    c.quadraticCurveTo(cx + hw * 0.55, baseY + height * 0.08, cx, baseY + height * 0.03);
    c.quadraticCurveTo(cx - hw * 0.55, baseY + height * 0.08, cx - hw * 1.08, baseY - height * 0.16);
    c.closePath();
    c.fill();

    /* 기와 골 */
    if (st.rows) {
      c.strokeStyle = st.line;
      c.lineWidth = st.rowW || 1.2;
      for (let i = -5; i <= 5; i++) {
        const k = i / 5.5;
        c.beginPath();
        c.moveTo(cx + k * hw * 0.34, baseY - height + 2);
        c.quadraticCurveTo(cx + k * hw * 0.72, baseY - height * 0.5, cx + k * hw * 1.02, baseY - height * 0.12);
        c.stroke();
      }
    }
    /* 능선과 처마의 노을 하이라이트 */
    c.strokeStyle = st.rim;
    c.lineWidth = st.rimW || 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cx - hw * 1.08, baseY - height * 0.16);
    c.quadraticCurveTo(cx - hw * 0.62, baseY - height * 0.55, cx - hw * 0.3, baseY - height);
    c.lineTo(cx + hw * 0.3, baseY - height);
    c.quadraticCurveTo(cx + hw * 0.62, baseY - height * 0.55, cx + hw * 1.08, baseY - height * 0.16);
    c.stroke();
    /* 용마루 망와 */
    c.fillStyle = st.ridge;
    c.beginPath();
    c.ellipse(cx - hw * 0.3, baseY - height + 1, 4, 4, 0, 0, Math.PI * 2);
    c.ellipse(cx + hw * 0.3, baseY - height + 1, 4, 4, 0, 0, Math.PI * 2);
    c.fill();
    /* 처마 끝 와당 */
    if (st.tiles) {
      c.fillStyle = st.tileCol || st.rim;
      for (let i = -4; i <= 4; i++) {
        const k = i / 4.4;
        const tx = cx + k * hw * 0.98;
        const ty = baseY - height * 0.11 + Math.abs(k) * height * 0.09;
        c.beginPath();
        c.arc(tx, ty, 2.2, 0, Math.PI * 2);
        c.fill();
      }
    }
    /* 불 켜진 창 */
    if (st.windows) {
      const wy = baseY + height * 0.2;
      const wh = Math.min(20, height * 0.42);
      st.windows.forEach(function (wx) {
        const x = cx + wx * hw;
        const wg = c.createLinearGradient(0, wy, 0, wy + wh);
        wg.addColorStop(0, 'rgba(255, 214, 150, ' + (st.winA || 0.72) + ')');
        wg.addColorStop(1, 'rgba(232, 150, 96, ' + (st.winA || 0.72) * 0.8 + ')');
        c.fillStyle = wg;
        c.fillRect(x - 7, wy, 14, wh);
        c.strokeStyle = 'rgba(60, 34, 26, 0.55)';
        c.lineWidth = 1;
        c.strokeRect(x - 7, wy, 14, wh);
        c.beginPath();
        c.moveTo(x, wy);
        c.lineTo(x, wy + wh);
        c.moveTo(x - 7, wy + wh * 0.5);
        c.lineTo(x + 7, wy + wh * 0.5);
        c.stroke();
      });
    }
    /* 굴뚝 */
    if (st.chimney) {
      const chx = cx + st.chimney * hw;
      c.fillStyle = st.wall;
      c.fillRect(chx - 6, baseY - height - 18, 12, 26);
      c.fillStyle = st.rim;
      c.fillRect(chx - 7, baseY - height - 19, 14, 2.4);
    }
  }

  function paintFar(c, w, h) {
    const st = {
      top: '#39335a', bottom: '#2a2848', wall: '#232342',
      rim: 'rgba(255,190,140,0.34)', line: 'rgba(150,150,200,0.22)', rowW: 1,
      rows: true, tiles: false, ridge: '#3f3a60', windows: [-0.35, 0.3], winA: 0.55
    };
    const roofs = [
      [58, 196, 186, 86, 0],
      [212, 208, 150, 74, 0.22],
      [336, 190, 176, 92, -0.16],
      [455, 200, 140, 70, 0.1]
    ];
    roofs.forEach(function (r) {
      for (let k = -1; k <= 1; k++) {
        const cx = r[0] + k * w;
        if (cx < -180 || cx > w + 180) continue;
        hanokRoof(c, cx, r[1] + r[4] * 10, r[2], r[3], st);
      }
    });
    /* 먼 안개 */
    const haze = c.createLinearGradient(0, h - 90, 0, h);
    haze.addColorStop(0, 'rgba(240,160,120,0)');
    haze.addColorStop(1, 'rgba(240,160,120,0.22)');
    c.fillStyle = haze;
    c.fillRect(0, h - 90, w, 90);
    grain(c, w, h, 13, 0.05);
  }

  function paintMid(c, w, h) {
    const st = {
      top: '#262b4a', bottom: '#191e36', wall: '#171a30',
      rim: 'rgba(255,196,148,0.44)', line: 'rgba(120,136,186,0.34)', rowW: 1.25,
      rows: true, tiles: true, tileCol: 'rgba(255,200,150,0.35)', ridge: '#333a5e',
      windows: [-0.32, 0.24], winA: 0.8
    };
    const st2 = Object.assign({}, st, { chimney: 0.22 });
    const roofs = [
      [74, 214, 244, 112, st2],
      [282, 226, 210, 96, st],
      [430, 216, 230, 104, st2]
    ];
    roofs.forEach(function (r) {
      for (let k = -1; k <= 1; k++) {
        const cx = r[0] + k * w;
        if (cx < -220 || cx > w + 220) continue;
        hanokRoof(c, cx, r[1], r[2], r[3], r[4]);
      }
    });
    /* 담장 너머 고즈넉한 안개 */
    const haze = c.createLinearGradient(0, h - 60, 0, h);
    haze.addColorStop(0, 'rgba(20,20,44,0)');
    haze.addColorStop(1, 'rgba(20,20,44,0.5)');
    c.fillStyle = haze;
    c.fillRect(0, h - 60, w, 60);
    grain(c, w, h, 29, 0.05);
  }

  /* 달리는 담장: 기와 상판 + 막새 + 벽돌 담벽 (가로 360 주기로 이음매 없음) */
  function paintWall(c, w, h) {
    const PERIOD = 40; // 360/40 = 9칸 → 이음매 없음
    /* --- 상판(기와 능선) local y 2..30 --- */
    const surfG = c.createLinearGradient(0, 2, 0, 30);
    surfG.addColorStop(0, '#3b3f58');
    surfG.addColorStop(0.45, '#5a5f7b');
    surfG.addColorStop(1, '#2a2c40');
    c.fillStyle = surfG;
    c.fillRect(0, 2, w, 28);

    for (let i = 0; i < w / PERIOD; i++) {
      const x = i * PERIOD;
      c.fillStyle = 'rgba(14,14,26,0.75)';
      c.fillRect(x, 4, 5, 26);
      const rg = c.createLinearGradient(x + 5, 0, x + 37, 0);
      rg.addColorStop(0, '#1f2234');
      rg.addColorStop(0.35, '#3f445b');
      rg.addColorStop(0.55, '#6a7088');
      rg.addColorStop(0.72, '#484d65');
      rg.addColorStop(1, '#1b1d2d');
      c.fillStyle = rg;
      c.beginPath();
      c.moveTo(x + 5, 30);
      c.lineTo(x + 5, 12);
      c.quadraticCurveTo(x + 21, 2, x + 37, 12);
      c.lineTo(x + 37, 30);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(255,200,150,0.30)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x + 6, 11.5);
      c.quadraticCurveTo(x + 21, 2.2, x + 36, 11.5);
      c.stroke();
      c.strokeStyle = 'rgba(230,235,255,0.20)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x + 16, 10);
      c.quadraticCurveTo(x + 19, 7, x + 23, 9);
      c.stroke();
    }
    c.fillStyle = '#141522';
    c.fillRect(0, 30, w, 4);

    /* --- 막새(둥근 기와 끝) y=39 --- */
    for (let i = 0; i < w / PERIOD; i++) {
      const cx = i * PERIOD + 21;
      const cy = 39;
      c.fillStyle = 'rgba(10,10,18,0.55)';
      c.beginPath();
      c.arc(cx + 1.5, cy + 2.5, 12, 0, Math.PI * 2);
      c.fill();
      const tg = c.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, 12);
      tg.addColorStop(0, '#8a90ad');
      tg.addColorStop(0.55, '#50556f');
      tg.addColorStop(1, '#232638');
      c.fillStyle = tg;
      c.beginPath();
      c.arc(cx, cy, 11, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(220,226,245,0.35)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(cx, cy, 7, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = 'rgba(25,28,44,0.55)';
      c.beginPath();
      c.arc(cx, cy, 3.2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,205,155,0.5)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(cx, cy, 10, Math.PI * 0.95, Math.PI * 1.65);
      c.stroke();
    }

    /* --- 벽돌 담벽 y=50..h --- */
    const faceY = 50;
    const faceG = c.createLinearGradient(0, faceY, 0, h);
    faceG.addColorStop(0, '#3d2f31');
    faceG.addColorStop(0.35, '#54423f');
    faceG.addColorStop(1, '#231b21');
    c.fillStyle = faceG;
    c.fillRect(0, faceY, w, h - faceY);
    const shG = c.createLinearGradient(0, faceY, 0, faceY + 16);
    shG.addColorStop(0, 'rgba(8,8,16,0.75)');
    shG.addColorStop(1, 'rgba(8,8,16,0)');
    c.fillStyle = shG;
    c.fillRect(0, faceY, w, 16);

    const BW = 60;
    const BH = 20;
    const R = rng(31);
    let row = 0;
    for (let y = faceY + 6; y < h; y += BH, row++) {
      const off = row % 2 ? BW / 2 : 0;
      for (let col = -1; col <= w / BW + 1; col++) {
        const bx = col * BW + off;
        const v = R();
        const rr = 74 + Math.floor(v * 22);
        const gg = 56 + Math.floor(v * 16);
        const bb = 50 + Math.floor(v * 14);
        c.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
        c.fillRect(bx + 1, y + 1, BW - 2, BH - 2);
        c.fillStyle = 'rgba(255,214,170,0.10)';
        c.fillRect(bx + 1, y + 1, BW - 2, 1.5);
        c.fillStyle = 'rgba(10,8,12,0.35)';
        c.fillRect(bx + 1, y + BH - 3, BW - 2, 2);
        c.fillStyle = 'rgba(10,8,12,0.25)';
        c.fillRect(bx + BW - 2.5, y + 1, 2, BH - 2);
        if (v > 0.82) {
          c.fillStyle = 'rgba(150,128,110,0.22)';
          c.fillRect(bx + 5, y + 4, BW - 12, BH - 9);
        }
        if (v < 0.13) {
          c.fillStyle = 'rgba(110,128,96,0.28)';
          c.beginPath();
          c.ellipse(bx + 16 + v * 120, y + 6, 8, 3, -0.2, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.fillStyle = 'rgba(12,10,14,0.35)';
    for (let y = faceY + 6; y < h; y += BH) c.fillRect(0, y - 1, w, 1.5);
    const fade = c.createLinearGradient(0, h - 34, 0, h);
    fade.addColorStop(0, 'rgba(10,8,16,0)');
    fade.addColorStop(1, 'rgba(10,8,16,0.82)');
    c.fillStyle = fade;
    c.fillRect(0, h - 34, w, 34);
    grain(c, w, h, 91, 0.05);
  }

  function buildArt() {
    /* 큰 배경 레이어는 1x 논리 해상도로 구워 소프트웨어 래스터에서도 60fps를 지킨다.
       장애물처럼 작은 스프라이트만 2x로 굽는다. */
    const sky = makeCv(W, H, 1);
    paintSky(sky.c, W, H);
    const cl1 = makeCv(200, 90, 1);
    paintCloud(cl1.c, 200, 90, '78,60,102', 0.5);
    sky.c.drawImage(cl1.cv, 8, 148, 200, 90);
    const cl2 = makeCv(150, 70, 1);
    paintCloud(cl2.c, 150, 70, '110,78,108', 0.42);
    sky.c.drawImage(cl2.cv, 232, 248, 150, 70);

    const FAR_W = 420;
    const FAR_H = 250;
    const far = makeCv(FAR_W, FAR_H, 1);
    paintFar(far.c, FAR_W, FAR_H);

    const MID_W = 440;
    const MID_H = 240;
    const mid = makeCv(MID_W, MID_H, 1);
    paintMid(mid.c, MID_W, MID_H);

    const WALL_W = 360;
    const wall = makeCv(WALL_W, WALL_H, 1);
    paintWall(wall.c, WALL_W, WALL_H);

    /* 장애물 스프라이트 미리 굽기 (2x) — 매 프레임 경로·그라데이션 생성을 없앤다 */
    const ob = {};
    const pot = makeCv(96, 116, 2);
    drawPot(pot.c, 48, 104, 0);
    ob.pot = { img: pot.cv, ax: 48, ay: 104, w: 96, h: 116 };
    const ch = makeCv(96, 120, 2);
    drawChimney(ch.c, 48, 104, 0);
    ob.chimney = { img: ch.cv, ax: 48, ay: 104, w: 96, h: 120 };
    const bk = makeCv(96, 96, 2);
    drawBasket(bk.c, 48, 88, 0);
    ob.basket = { img: bk.cv, ax: 48, ay: 88, w: 96, h: 96 };
    const gp = makeCv(130, 76, 2);
    drawGap(gp.c, 65, 20, 88, 0);
    ob.gap = { img: gp.cv, ax: 65, ay: 20, w: 130, h: 76 };
    const pd = makeCv(104, 44, 2);
    drawPuddle(pd.c, 52, 10, 72, 0);
    ob.puddle = { img: pd.cv, ax: 52, ay: 10, w: 104, h: 44 };
    return { sky, far, mid, wall, ob, FAR_W, FAR_H, MID_W, MID_H, WALL_W };
  }

  /* 타일 레이어를 화면 가로 구간만 잘라 그린다(오버드로 줄여 60fps 유지) */
  function drawStrip(c, img, sx, y, tw, th, visH) {
    const vh = visH || th;
    const sy = img.height * (vh / th);
    const w1 = Math.min(W, sx + tw);
    if (w1 > 0) c.drawImage(img, 0, 0, img.width * (w1 / tw), sy, sx, y, w1, vh);
    const x2 = sx + tw;
    if (x2 < W) {
      const w2 = W - x2;
      c.drawImage(img, 0, 0, img.width * (w2 / tw), sy, x2, y, w2, vh);
    }
  }

  function getArt() {
    if (!ART) ART = buildArt();
    return ART;
  }

  /* ===================== 장애물 드로잉 ===================== */
  function shadowEllipse(c, x, y, rx, ry, a) {
    c.save();
    c.globalAlpha = a == null ? 0.42 : a;
    c.fillStyle = '#0b0a14';
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawPot(c, x, y, t) {
    shadowEllipse(c, x, y + 9, 24, 6.5);
    c.save();
    /* 매화 가지 */
    const sway = Math.sin(t * 2.1 + x * 0.05) * 0.05;
    c.save();
    c.translate(x, y - 40);
    c.rotate(sway);
    c.strokeStyle = '#5d4b3c';
    c.lineWidth = 2.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 2);
    c.quadraticCurveTo(-6, -14, -16, -26);
    c.moveTo(0, 0);
    c.quadraticCurveTo(4, -16, 8, -30);
    c.stroke();
    c.strokeStyle = '#6d5a46';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-9, -14);
    c.lineTo(-20, -16);
    c.moveTo(4, -16);
    c.lineTo(16, -20);
    c.stroke();
    const leaves = [[-16, -26, -0.7], [8, -30, 0.1], [18, -20, 0.8], [-20, -16, -1.1], [-6, -18, -0.3]];
    leaves.forEach(function (lf) {
      c.save();
      c.translate(lf[0], lf[1]);
      c.rotate(lf[2]);
      const lg = c.createLinearGradient(0, -5, 0, 5);
      lg.addColorStop(0, '#93b37a');
      lg.addColorStop(1, '#4c6c4a');
      c.fillStyle = lg;
      c.beginPath();
      c.ellipse(0, 0, 8.5, 3.8, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
    c.fillStyle = '#f4a9a2';
    [[-17, -27], [9, -32], [16, -19], [-8, -22], [2, -24]].forEach(function (bl) {
      c.beginPath();
      c.arc(bl[0], bl[1], 2.7, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = '#fbd6c8';
    [[-17, -27], [9, -32], [16, -19]].forEach(function (bl) {
      c.beginPath();
      c.arc(bl[0] - 0.8, bl[1] - 0.8, 1.1, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    /* 백자 청화 화분 */
    const bg = c.createLinearGradient(x - 22, 0, x + 22, 0);
    bg.addColorStop(0, '#f6f8fa');
    bg.addColorStop(0.35, '#e0e7f0');
    bg.addColorStop(0.75, '#a9b8cd');
    bg.addColorStop(1, '#7285a0');
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(x - 15, y - 40);
    c.bezierCurveTo(x - 25, y - 34, x - 23, y - 12, x - 12, y - 2);
    c.lineTo(x + 12, y - 2);
    c.bezierCurveTo(x + 23, y - 12, x + 25, y - 34, x + 15, y - 40);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(56,92,156,0.85)';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y - 32, 19, 4.5, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
    c.strokeStyle = 'rgba(56,92,156,0.55)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x - 21, y - 14);
    c.quadraticCurveTo(x, y - 8, x + 21, y - 14);
    c.stroke();
    c.fillStyle = 'rgba(56,92,156,0.7)';
    [[-8, -22, 0], [4, -20, 0.8], [12, -25, 1.6]].forEach(function (fl) {
      c.save();
      c.translate(x + fl[0], y + fl[1]);
      c.rotate(fl[2]);
      c.beginPath();
      c.ellipse(0, 0, 4.2, 2.5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 13, y - 34);
    c.quadraticCurveTo(x - 18, y - 24, x - 15, y - 14);
    c.stroke();
    c.fillStyle = '#e9eef4';
    c.beginPath();
    c.ellipse(x, y - 40, 15, 4.5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#5b4a3e';
    c.beginPath();
    c.ellipse(x, y - 40, 12, 3, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawChimney(c, x, y, t) {
    shadowEllipse(c, x, y + 9, 22, 6);
    c.save();
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.55 + i * 0.33) % 1;
      c.globalAlpha = (1 - k) * 0.32;
      c.fillStyle = '#f5dcc2';
      c.beginPath();
      c.arc(x + Math.sin(k * 6 + i) * 6 + k * 5, y - 72 - k * 34, 4 + k * 7, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const bg = c.createLinearGradient(x - 16, 0, x + 16, 0);
    bg.addColorStop(0, '#8a6352');
    bg.addColorStop(0.45, '#6d4a3f');
    bg.addColorStop(1, '#3e2a28');
    c.fillStyle = bg;
    c.fillRect(x - 15, y - 58, 30, 56);
    c.strokeStyle = 'rgba(28,18,16,0.45)';
    c.lineWidth = 1.2;
    for (let by = y - 49; by < y - 2; by += 9) {
      c.beginPath();
      c.moveTo(x - 15, by);
      c.lineTo(x + 15, by);
      c.stroke();
    }
    c.fillStyle = 'rgba(28,18,16,0.4)';
    let r = 0;
    for (let by = y - 58; by < y - 4; by += 9, r++) {
      c.fillRect(x - 6 + (r % 2) * 8, by, 1.2, 9);
      c.fillRect(x + 7 - (r % 2) * 8, by, 1.2, 9);
    }
    c.fillStyle = 'rgba(255,196,140,0.35)';
    c.fillRect(x - 15, y - 58, 2.2, 56);
    const cg = c.createLinearGradient(0, y - 65, 0, y - 56);
    cg.addColorStop(0, '#9b7764');
    cg.addColorStop(1, '#5b4038');
    c.fillStyle = cg;
    U.roundRect(c, x - 20, y - 64, 40, 8, 2.5);
    c.fill();
    c.fillStyle = 'rgba(255,210,160,0.4)';
    c.fillRect(x - 19, y - 64, 38, 1.5);
    c.fillStyle = 'rgba(20,12,12,0.8)';
    c.beginPath();
    c.ellipse(x, y - 30, 6, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,170,90,' + (0.5 + Math.sin(t * 5 + x) * 0.2).toFixed(2) + ')';
    c.beginPath();
    c.ellipse(x, y - 29, 3.2, 3.8, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawBasket(c, x, y, t) {
    shadowEllipse(c, x, y + 9, 27, 6.5);
    c.save();
    /* 빨래 */
    c.fillStyle = '#fff0d8';
    c.beginPath();
    c.moveTo(x - 17, y - 30);
    c.quadraticCurveTo(x - 14, y - 44, x - 6, y - 41);
    c.quadraticCurveTo(x - 2, y - 35, x - 3, y - 28);
    c.closePath();
    c.fill();
    c.fillStyle = '#e9aeb6';
    c.beginPath();
    c.moveTo(x + 1, y - 30);
    c.quadraticCurveTo(x + 5, y - 42, x + 14, y - 38);
    c.quadraticCurveTo(x + 18, y - 33, x + 15, y - 28);
    c.closePath();
    c.fill();
    c.fillStyle = '#8ea3c6';
    c.beginPath();
    c.moveTo(x - 9, y - 30);
    c.quadraticCurveTo(x - 2, y - 38, x + 6, y - 31);
    c.closePath();
    c.fill();
    /* 손잡이 */
    c.strokeStyle = '#8a623f';
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 22, y - 28);
    c.quadraticCurveTo(x - 4, y - 56, x + 16, y - 30);
    c.stroke();
    c.strokeStyle = 'rgba(255,220,170,0.45)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x - 22, y - 28);
    c.quadraticCurveTo(x - 4, y - 55, x + 16, y - 30);
    c.stroke();
    /* 바구니 몸통 */
    const bg = c.createLinearGradient(x - 26, 0, x + 26, 0);
    bg.addColorStop(0, '#d3a271');
    bg.addColorStop(0.45, '#b9855a');
    bg.addColorStop(1, '#7e5638');
    c.fillStyle = bg;
    c.beginPath();
    c.moveTo(x - 25, y - 29);
    c.lineTo(x + 25, y - 29);
    c.lineTo(x + 19, y - 2);
    c.lineTo(x - 19, y - 2);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(94,62,38,0.55)';
    c.lineWidth = 1.3;
    for (let k = 0; k < 3; k++) {
      const yy = y - 22 + k * 7;
      c.beginPath();
      c.moveTo(x - 24 + k * 1.5, yy);
      c.quadraticCurveTo(x, yy + 3, x + 24 - k * 1.5, yy);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,226,180,0.28)';
    c.lineWidth = 1.1;
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(x + k * 9, y - 27);
      c.lineTo(x + k * 7, y - 4);
      c.stroke();
    }
    c.fillStyle = '#8a623f';
    U.roundRect(c, x - 27, y - 32, 54, 5.5, 2.5);
    c.fill();
    c.fillStyle = 'rgba(255,215,160,0.45)';
    c.fillRect(x - 26, y - 32, 52, 1.3);
    c.restore();
  }

  function drawShard(c, x, y, dir, s) {
    s = s || 1;
    c.save();
    c.translate(x, y);
    c.scale(dir * s, s);
    c.rotate(0.1);
    const g = c.createLinearGradient(0, -6, 14, 8);
    g.addColorStop(0, '#8f94b0');
    g.addColorStop(0.5, '#5b607c');
    g.addColorStop(1, '#2b2d42');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -5);
    c.lineTo(16, -3);
    c.lineTo(11, 7);
    c.lineTo(2, 3);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(255,208,160,0.4)';
    c.beginPath();
    c.moveTo(0, -5);
    c.lineTo(16, -3);
    c.lineTo(15, -1.5);
    c.lineTo(1, -3.5);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawGap(c, x, y, w, t) {
    const hw = w / 2;
    c.save();
    /* 틈 주변 금 간 기와 */
    c.strokeStyle = 'rgba(12,10,18,0.75)';
    c.lineWidth = 1.8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - hw - 12, y + 2);
    c.lineTo(x - hw - 2, y + 8);
    c.lineTo(x - hw - 6, y + 13);
    c.stroke();
    c.beginPath();
    c.moveTo(x + hw + 12, y + 3);
    c.lineTo(x + hw + 2, y + 9);
    c.lineTo(x + hw + 6, y + 14);
    c.stroke();
    /* 깊은 틈 */
    const g = c.createLinearGradient(0, y - 6, 0, y + 46);
    g.addColorStop(0, '#07060d');
    g.addColorStop(0.55, '#181320');
    g.addColorStop(1, 'rgba(40,30,40,0.25)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - hw + 4, y - 4);
    c.lineTo(x - hw + 14, y - 1);
    c.lineTo(x - hw + 8, y + 4);
    c.lineTo(x - hw + 15, y + 10);
    c.lineTo(x - hw + 9, y + 16);
    c.lineTo(x - hw + 14, y + 42);
    c.lineTo(x + hw - 14, y + 42);
    c.lineTo(x + hw - 8, y + 15);
    c.lineTo(x + hw - 15, y + 9);
    c.lineTo(x + hw - 7, y + 3);
    c.lineTo(x + hw - 13, y - 2);
    c.lineTo(x + hw - 4, y - 4);
    c.closePath();
    c.fill();
    /* 안쪽 희미한 벽돌 */
    c.fillStyle = 'rgba(90,66,60,0.28)';
    for (let yy = y + 16; yy < y + 40; yy += 8) c.fillRect(x - hw + 15, yy, w - 30, 4);
    /* 부서진 기와 조각 */
    drawShard(c, x - hw + 5, y - 3, 1);
    drawShard(c, x + hw - 5, y - 3, -1);
    drawShard(c, x - hw + 16, y + 26, 1, 0.8);
    drawShard(c, x + hw - 18, y + 30, -1, 0.8);
    /* 노을빛 테두리 */
    c.strokeStyle = 'rgba(255,200,150,0.45)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x - hw + 5, y - 3.5);
    c.lineTo(x - hw + 14, y - 1);
    c.stroke();
    c.beginPath();
    c.moveTo(x + hw - 5, y - 3.5);
    c.lineTo(x + hw - 13, y - 2);
    c.stroke();
    c.restore();
  }

  function drawPuddle(c, x, y, w, t) {
    const rx = w * 0.54;
    const ry = 10;
    const py = y + 12;
    c.save();
    c.fillStyle = 'rgba(8,8,18,0.45)';
    c.beginPath();
    c.ellipse(x, py + 2.5, rx + 3, ry + 2, 0, 0, Math.PI * 2);
    c.fill();
    const g = c.createLinearGradient(0, py - ry, 0, py + ry);
    g.addColorStop(0, 'rgba(240,178,150,0.92)');
    g.addColorStop(0.45, 'rgba(150,118,160,0.92)');
    g.addColorStop(1, 'rgba(52,66,116,0.95)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, py, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    /* 달빛 반사 */
    c.fillStyle = 'rgba(255,240,210,0.75)';
    c.beginPath();
    c.ellipse(x + rx * 0.22, py - 2 + Math.sin(t * 3 + x) * 0.8, 8, 2.2, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255,238,205,0.55)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x, py, rx * 0.98, ry * 0.9, 0, 0, Math.PI * 2);
    c.stroke();
    const k = (t * 0.9 + x * 0.01) % 1;
    c.globalAlpha = (1 - k) * 0.55;
    c.strokeStyle = 'rgba(255,245,225,0.8)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(x - rx * 0.2, py, rx * 0.3 * (0.4 + k), 2.5 * (0.4 + k), 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  /* ===================== 게임 본체 ===================== */
  function create(host, setup) {
    let t = 0;
    let done = false;
    let obstacles = [];
    let spawned = 0;
    let nextSpawn = TUNING.SPAWN_FIRST;
    let catW = 110;
    let catH = 100;
    let airY = 0; // 지면에서 뜬 높이
    let vy = 0;
    let jumpBuffer = 0;
    let clears = 0;
    let hits = 0;
    let combo = 0;
    let comboBest = 0;
    let score = 0;
    let stumble = 0;
    let scroll = 0;
    let landK = 9; // 착지 후 경과(스쿼시 스프링)
    let takeoffK = 9;
    let comboFlash = 0;
    let puffs = [];
    let misses = 0;
    const CAT_X = 96;

    function layout() {
      const img = setup.image;
      const aspect = img ? img.height / img.width : 1;
      catH = 90;
      catW = catH / aspect;
      if (catW > 130) {
        catW = 130;
        catH = catW * aspect;
      }
    }

    function puffBurst(x, y, count, power, dir) {
      for (let i = 0; i < count; i++) {
        puffs.push({
          x: x + U.rand(-9, 9),
          y: y + U.rand(-2, 2),
          vx: U.rand(-38, 16) * (power || 1) + (dir || 0) * U.rand(-8, 8),
          vy: -U.rand(8, 40) * (power || 1),
          r: U.rand(2, 4),
          grow: U.rand(8, 16),
          life: 0,
          max: U.rand(0.32, 0.56),
          color: i % 3 === 0 ? '#d9c4ad' : '#f2e2ca'
        });
      }
    }

    function spawn() {
      if (spawned >= TUNING.TOTAL) return;
      const roll = Math.random();
      let type;
      let w;
      if (roll < 0.26) {
        type = 'gap';
        w = 88;
      } else if (roll < 0.46) {
        type = 'pot';
        w = 52;
      } else if (roll < 0.64) {
        type = 'chimney';
        w = 48;
      } else if (roll < 0.82) {
        type = 'basket';
        w = 62;
      } else {
        type = 'puddle';
        w = 72;
      }
      obstacles.push({ id: spawned, type: type, x: W + w * 0.6 + 20, w: w, passed: false, hit: false });
      spawned += 1;
    }

    function jump() {
      airY = 1;
      vy = TUNING.JUMP_V;
      takeoffK = 0;
      host.audio.play('whoosh');
      U.vibrate(8);
      puffBurst(CAT_X - 8, GROUND + 2, 5, 0.8, 1);
      /* v12: 발구름 강조 — 황토 먼지 + 집중한 표정 스티커 */
      host.burst(CAT_X - 10, GROUND + 2, { count: 7, colors: ['#d9c4ad', '#f2e2ca', '#c9b9a3'], maxSpeed: 90, grav: 180, minSize: 2, maxSize: 5 });
      host.emote('focus', CAT_X + 30, GROUND - 128, { r: 12, max: 0.45 });
    }

    function finishNow() {
      if (done) return;
      done = true;
      let grade = '실패';
      for (let i = 0; i < TUNING.GRADE.length; i++) {
        if (clears >= TUNING.GRADE[i].min) {
          grade = TUNING.GRADE[i].title;
          break;
        }
      }
      host.finish(grade, { clears: clears, hits: hits, misses: misses, total: TUNING.TOTAL, comboBest: comboBest, score: score });
    }

    function hitObstacle(ob) {
      ob.hit = true;
      ob.passed = true;
      hits += 1;
      combo = 0;
      comboFlash = 0;
      stumble = 0.55;
      host.audio.play('fail');
      host.audio.thud();
      U.vibrate([16, 30, 14]);
      host.popText(CAT_X, GROUND - 126, ob.type === 'puddle' ? '철퍽!' : '쿵!', '#a44638', 16);
      host.emote('pain', CAT_X + 26, GROUND - 150, { r: 13, max: 0.7 });
      puffBurst(CAT_X + 8, GROUND - 2, 6, 1.1, 1);
      host.burst(CAT_X + 12, GROUND - 24, { count: 11, colors: ['#7e9fb3', '#c9b9a3', '#a44638'], maxSpeed: 130 });
    }

    function clearObstacle(ob) {
      ob.passed = true;
      clears += 1;
      combo += 1;
      comboBest = Math.max(comboBest, combo);
      comboFlash = 1;
      const perfect = airY > 62;
      /* v12: 아슬아슬하게 넘었는지(니어미스) — 대사·표정만 달라지고 판정은 그대로 */
      const nearMiss = !perfect && airY > 0 && airY <= 44;
      const bonus = 100 + (combo - 1) * 25 + (perfect ? 50 : 0);
      score += bonus;
      host.audio.play('success');
      if (perfect) host.audio.pop(Math.min(4, combo));
      U.vibrate(perfect ? [10, 14, 16] : 12);
      const txt = perfect ? (combo >= 3 ? '완벽! ' + combo + '콤보' : '완벽!') : combo >= 3 ? '휙! ' + combo + '콤보' : '휙!';
      host.popText(CAT_X + 26, GROUND - 196, txt, perfect ? '#c0841a' : '#4d6940', perfect ? 17 : 15);
      host.popText(CAT_X + 70, GROUND - 170, '+' + bonus, '#6b7d52', 12);
      /* v12: 퍼펙트 착지 = '가뿐해!', 아슬아슬 통과 = '휴~!' 말풍선 */
      if (perfect || nearMiss || combo >= 3) {
        host.bubble(CAT_X + 66, GROUND - 214, perfect ? '가뿐해!' : nearMiss ? '휴~!' : `냥! ${combo}콤보`, {
          max: perfect ? 0.95 : 0.8,
          size: perfect ? 14 : 12
        });
        host.emote(perfect ? 'proud' : nearMiss ? 'wow' : 'joy', CAT_X + 18, GROUND - 150, { r: 12, max: 0.6 });
      }
      host.burst(ob.x, GROUND - 14, {
        count: perfect ? 12 : 8,
        colors: perfect ? ['#ffd27a', '#fff3d6', '#f0c268', '#9dbb85'] : ['#f0c268', '#fff3d6', '#9dbb85'],
        maxSpeed: perfect ? 140 : 110,
        grav: 260
      });
    }

    const game = {
      get stats() {
        const next = obstacles.filter(function (o) { return !o.passed; }).sort(function (a, b) { return a.x - b.x; })[0];
        return {
          t: t,
          clears: clears,
          hits: hits,
          spawned: spawned,
          done: done,
          airY: airY,
          nextX: next ? Math.round(next.x) : null,
          combo: combo,
          score: score
        };
      },
      start() {
        layout();
        getArt(); // 첫 진입에서 배경 아트를 미리 만들어 둔다
        host.tip('장애물이 발밑에 닿기 직전, 화면을 톡 누르세요', 3000);
      },
      update(dt) {
        t += dt;
        if (stumble > 0) stumble -= dt;
        if (jumpBuffer > 0) jumpBuffer -= dt;
        if (comboFlash > 0) comboFlash -= dt * 2.2;
        if (landK < 9) landK += dt;
        if (takeoffK < 9) takeoffK += dt;

        for (let i = puffs.length - 1; i >= 0; i--) {
          const p = puffs[i];
          p.life += dt;
          if (p.life >= p.max) {
            puffs.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 26 * dt;
          p.r += p.grow * dt;
        }

        if (t >= TUNING.DURATION || (spawned >= TUNING.TOTAL && obstacles.length === 0)) {
          finishNow();
          return;
        }
        if (spawned < TUNING.TOTAL && t >= nextSpawn) {
          spawn();
          nextSpawn += TUNING.SPAWN_GAP;
        }

        const speed = TUNING.SPEED + t * TUNING.SPEED_GROW;
        scroll += speed * dt;

        /* 점프 물리 */
        if (airY > 0 || vy < 0) {
          vy += TUNING.GRAVITY * dt;
          airY -= vy * dt;
          if (airY <= 0) {
            airY = 0;
            vy = 0;
            landK = 0;
            puffBurst(CAT_X - 2, GROUND + 2, 5, 0.7, 1);
            /* v12: 착지음·작은 먼지·발바닥 젤리 잔상(연출만) */
            host.audio.thud();
            host.burst(CAT_X, GROUND + 1, { count: 5, colors: ['#d9c4ad', '#f2e2ca'], maxSpeed: 70, grav: 200, minSize: 2, maxSize: 4.4 });
            if (jumpBuffer > 0) {
              jumpBuffer = 0;
              jump();
            }
          }
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const ob = obstacles[i];
          ob.x -= speed * dt;
          const near = Math.abs(ob.x - CAT_X) < ob.w / 2 + 16;
          if (near && !ob.passed) {
            if (airY > 30) clearObstacle(ob);
            else hitObstacle(ob);
          }
          if (ob.x < -100) obstacles.splice(i, 1);
        }
      },
      down() {
        if (done) return;
        if (airY <= 0) jump();
        else jumpBuffer = TUNING.BUFFER;
      },
      draw(c) {
        const A = getArt();
        c.save();
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'low';

        /* 1) 하늘 (한지 수채화 노을) — 담장에 가려지는 아래쪽은 잘라 그린다 */
        c.drawImage(A.sky.cv, 0, 0, W, 532, 0, 0, W, 532);

        /* 별 반짝임 몇 개 */
        for (let i = 0; i < 6; i++) {
          const sx2 = 26 + i * 58;
          const sy2 = 34 + ((i * 37) % 120);
          c.globalAlpha = 0.45 + Math.sin(t * 2 + i * 1.7) * 0.35;
          c.fillStyle = '#fff4dc';
          c.beginPath();
          c.arc(sx2, sy2, 1.3, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;

        /* 2) 먼 지붕 (패럴랙스 0.10) — 담장 위까지만 */
        const farX = -((scroll * 0.1) % A.FAR_W);
        drawStrip(c, A.far.cv, farX, 300, A.FAR_W, A.FAR_H, 232);
        /* 3) 중간 지붕 (패럴랙스 0.26) */
        const midX = -((scroll * 0.26) % A.MID_W);
        drawStrip(c, A.mid.cv, midX, 335, A.MID_W, A.MID_H, 197);

        /* 4) 달리는 기와 담장 (패럴랙스 1.0) */
        const wallX = -(scroll % A.WALL_W);
        drawStrip(c, A.wall.cv, wallX, WALL_TOP, A.WALL_W, WALL_H, WALL_H);

        /* 5) 장애물 — 미리 구운 스프라이트 + 최소한의 살아 있는 디테일 */
        for (let i = 0; i < obstacles.length; i++) {
          const ob = obstacles[i];
          const oa = A.ob[ob.type];
          if (!oa) continue;
          c.drawImage(oa.img, ob.x - oa.ax, GROUND - oa.ay, oa.w, oa.h);
          if (ob.type === 'chimney') {
            c.save();
            for (let k = 0; k < 2; k++) {
              const kf = (t * 0.55 + k * 0.5) % 1;
              c.globalAlpha = (1 - kf) * 0.3;
              c.fillStyle = '#f5dcc2';
              c.beginPath();
              c.arc(ob.x + Math.sin(kf * 6 + k) * 5 + kf * 4, GROUND - 72 - kf * 30, 4 + kf * 6, 0, Math.PI * 2);
              c.fill();
            }
            c.restore();
          } else if (ob.type === 'puddle') {
            const rk = (t * 0.9 + ob.x * 0.01) % 1;
            c.save();
            c.globalAlpha = (1 - rk) * 0.5;
            c.strokeStyle = 'rgba(255,245,225,0.85)';
            c.lineWidth = 1;
            c.beginPath();
            c.ellipse(ob.x - 12, GROUND + 11, 20 * (0.4 + rk), 2.2 * (0.4 + rk), 0, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }
        }

        /* 7) 속도감 있는 바람 결 (흐릿한 짧은 선) */
        c.save();
        c.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const k = ((t * (0.9 + i * 0.17) + i * 0.31) % 1);
          const lx = W + 30 - k * (W + 80);
          const ly = 300 + i * 34 + Math.sin(i * 5) * 10;
          c.globalAlpha = Math.sin(k * Math.PI) * 0.16;
          c.strokeStyle = '#ffe8cd';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(lx, ly);
          c.lineTo(lx + 34, ly - 3);
          c.stroke();
        }
        c.restore();

        /* 8) 고양이 그림자 */
        const airK = U.clamp(airY / 95, 0, 1);
        c.save();
        c.globalAlpha = 0.5 - airK * 0.28;
        c.fillStyle = '#0b0a14';
        c.beginPath();
        c.ellipse(CAT_X + 4, GROUND + 9, 36 - airK * 12, 8 - airK * 2.5, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();

        /* 9) 먼지 파티클 (고양이 뒤) */
        puffs.forEach(function (p) {
          c.save();
          c.globalAlpha = (1 - p.life / p.max) * 0.4;
          c.fillStyle = p.color;
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          c.fill();
          c.restore();
        });

        /* 10) 고양이 — 얼굴은 항상 진행 방향(오른쪽) */
        const running = airY <= 0;
        const bob = running ? Math.sin(t * 16) * 2.0 : 0;
        const landSquash = landK < 0.6 ? 0.2 * Math.exp(-landK * 9) * Math.cos(landK * 22) : 0;
        const takeStretch = takeoffK < 0.3 ? 0.1 * Math.exp(-takeoffK * 14) : 0;
        const sy = 1 - landSquash + takeStretch;
        const sxS = 1 + landSquash * 0.6 - takeStretch * 0.5;
        const tilt = U.clamp(vy / 600, -1, 1) * 0.19;
        const rot = airY > 0 ? tilt : Math.sin(t * 8) * 0.02;
        const stK = stumble > 0 ? stumble / 0.55 : 0;
        const wob = stK > 0 ? Math.sin(t * 44) * 0.1 * stK : 0;
        const dx = stK > 0 ? Math.sin(t * 46) * 4 * stK : 0;
        const faceFlip = CM.facing ? CM.facing.flipFor(setup, 1) : 1;

        c.save();
        c.translate(CAT_X + dx, GROUND - airY + bob);
        c.scale(faceFlip * sxS, sy);
        c.translate(0, -catH * 0.42);
        c.rotate(rot + wob);
        if (setup.image) {
          c.drawImage(setup.image, -catW / 2, -(catH * 0.58 - 2), catW, catH);
        } else {
          c.fillStyle = '#d8b48b';
          c.beginPath();
          c.ellipse(0, 0, catW * 0.34, catH * 0.42, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        /* 11) HUD — 진행 점 · 점수 · 콤보 */
        c.save();
        c.fillStyle = 'rgba(14,17,36,0.58)';
        U.roundRect(c, 20, 114, TUNING.TOTAL * 17 + 24, 26, 13);
        c.fill();
        c.strokeStyle = 'rgba(255,220,170,0.25)';
        c.lineWidth = 1;
        U.roundRect(c, 20, 114, TUNING.TOTAL * 17 + 24, 26, 13);
        c.stroke();
        for (let i = 0; i < TUNING.TOTAL; i++) {
          c.beginPath();
          c.arc(34 + i * 17, 127, 4.6, 0, Math.PI * 2);
          if (i < clears) c.fillStyle = '#a6d98b';
          else if (i < clears + hits) c.fillStyle = '#e06a5c';
          else c.fillStyle = 'rgba(255,255,255,0.18)';
          c.fill();
        }
        c.textAlign = 'right';
        c.font = '800 12px "Pretendard", sans-serif';
        c.fillStyle = 'rgba(14,17,36,0.5)';
        c.fillText('점수 ' + score, W - 22.5, 131.5);
        c.fillStyle = '#fff1d6';
        c.fillText('점수 ' + score, W - 24, 131);
        c.restore();

        if (combo >= 2) {
          const pop = 1 + Math.max(0, comboFlash) * 0.18;
          c.save();
          c.translate(W / 2, 158);
          c.scale(pop, pop);
          c.fillStyle = 'rgba(232,120,62,0.94)';
          U.roundRect(c, -48, -12, 96, 24, 12);
          c.fill();
          c.strokeStyle = 'rgba(255,236,200,0.55)';
          c.lineWidth = 1.4;
          U.roundRect(c, -48, -12, 96, 24, 12);
          c.stroke();
          c.fillStyle = '#fff8ef';
          c.font = '800 13px "Pretendard", sans-serif';
          c.textAlign = 'center';
          c.fillText(combo + '콤보!', 0, 4.5);
          c.restore();
        }

        host.drawTimer(U.clamp(1 - t / TUNING.DURATION, 0, 1), '#f2c078', 96);
        c.restore();
      }
    };

    host.setGame(game);
    return game;
  }

  CM.games = CM.games || {};
  CM.games.wall = create;
  CM.games.wall.TUNING = TUNING;
})();
