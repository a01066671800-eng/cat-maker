// real_hunt.js — 실전 야생 사냥 미니게임 (알밤2호(@albam2ho9)님 비서 모듈 원문, 갈색태비 발바닥 색 추가)
/**
 * 〈길냥이 메이커 2.0〉 실전 야생 사냥 미니게임 (minigame_real_hunt.js)
 * - 외부 라이브러리 없는 바닐라 Canvas + WebAudio ES Module
 * - mount(container, ctx) / unmount() / ctx.done({ score, grade, bonus })
 * - ctx.difficulty (1~4) 연동
 * - 9차 — minigame_fx_kit(한지 숲 배경·품종 스프라이트·파티클·플로팅 텍스트·흔들림) + cat_voices 연동
 */
import { drawHanjiBackdrop, createFxController, loadBreedSprite, drawBreedSprite } from './minigame_fx_kit.js';
import { playCatVoice } from './cat_voices.js';

const GAME_DURATION = 18.0;

const PREY_CATALOG = {
  grasshopper: {
    id: "grasshopper",
    name: "메뚜기",
    type: "prey",
    points: 80,
    food: 1,
    ingredient: "ing_catnip",
    color: "#689f38",
    accent: "#aed581",
    stayMult: 1.05
  },
  mouse: {
    id: "mouse",
    name: "들쥐",
    type: "prey",
    points: 120,
    food: 2,
    ingredient: "ing_chicken",
    color: "#8d6e63",
    accent: "#d7ccc8",
    stayMult: 0.92
  },
  sparrow: {
    id: "sparrow",
    name: "참새",
    type: "prey",
    points: 150,
    food: 2,
    ingredient: "ing_chicken",
    color: "#a1887f",
    accent: "#ffe0b2",
    stayMult: 0.8
  },
  crucian: {
    id: "crucian",
    name: "작은 붕어",
    type: "prey",
    points: 160,
    food: 3,
    ingredient: "ing_anchovy",
    color: "#78909c",
    accent: "#cfd8dc",
    stayMult: 0.86,
    waterOnly: true
  },
  toad: {
    id: "toad",
    name: "독두꺼비",
    type: "hazard",
    points: -110,
    color: "#7b1fa2",
    accent: "#ce93d8",
    stayMult: 1.1
  },
  bug: {
    id: "bug",
    name: "가시벌레",
    type: "hazard",
    points: -80,
    color: "#c62828",
    accent: "#ff8a65",
    stayMult: 1.0
  }
};

const BREED_PAW_COLORS = {
  cheese: { fur: "#f4a261", pad: "#ffcdb2" },
  brown: { fur: "#9c7858", pad: "#e8b89a" }, // 갈색태비(v2 brown_tabby) 추가
  tuxedo: { fur: "#2f3542", pad: "#ffb4a2" },
  calico: { fur: "#e9c46a", pad: "#ffb5a7" },
  mackerel: { fur: "#8d99ae", pad: "#f4acb7" },
  russian: { fur: "#6c757d", pad: "#cdb4db" },
  black: { fur: "#212529", pad: "#e5989b" },
  white: { fur: "#f8f9fa", pad: "#ffcad4" }
};

let activeCleanup = null;

export function unmount() {
  if (typeof activeCleanup === "function") {
    activeCleanup();
    activeCleanup = null;
  }
}

export function mount(container, ctx = {}) {
  unmount();
  if (!container) return;

  const difficulty = Math.max(1, Math.min(4, Number(ctx.difficulty) || 1));
  const muted = Boolean(ctx.muted);
  // v2 품종 id(brown_tabby 등)도 갈색태비 팔레트로 받도록 별칭 처리
  const breedKey = String(ctx.breed || "").replace("_tabby", "");
  const pawPalette = BREED_PAW_COLORS[ctx.breed] || BREED_PAW_COLORS[breedKey] || BREED_PAW_COLORS.cheese;

  // 난이도 파라미터 (1~4)
  const diffCfg = {
    1: { spawnInterval: [0.85, 1.3], rustleTime: 0.72, stayTime: 1.38, maxActive: 2, hazardChance: 0.14 },
    2: { spawnInterval: [0.7, 1.08], rustleTime: 0.62, stayTime: 1.16, maxActive: 3, hazardChance: 0.2 },
    3: { spawnInterval: [0.55, 0.9], rustleTime: 0.52, stayTime: 0.96, maxActive: 3, hazardChance: 0.25 },
    4: { spawnInterval: [0.42, 0.72], rustleTime: 0.44, stayTime: 0.8, maxActive: 4, hazardChance: 0.3 }
  }[difficulty];

  // DOM 구성
  container.innerHTML = "";
  const root = document.createElement("div");
  root.dataset.difficulty = String(difficulty);
  root.dataset.minigame = 'real_hunt';
  root.style.cssText = [
    "position:relative",
    "width:100%",
    "max-width:460px",
    "margin:0 auto",
    "user-select:none",
    "-webkit-user-select:none",
    "touch-action:manipulation",
    "font-family:'Pretendard','Apple SD Gothic Neo',sans-serif"
  ].join(";");

  const canvas = document.createElement("canvas");
  canvas.style.cssText = [
    "display:block",
    "width:100%",
    "height:auto",
    "border-radius:16px",
    "box-shadow:0 8px 24px rgba(45,60,35,0.16)",
    "background:#e9f1df",
    "cursor:crosshair"
  ].join(";");

  const W = 440;
  const H = 560;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  root.appendChild(canvas);
  container.appendChild(root);

  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  // 9차 — fx 키트 + 실제 품종 수채화 스프라이트
  const fx = createFxController();
  let spriteImg = null;
  loadBreedSprite(ctx.breed || ctx.sprite || 'cheese', 'hunt').then((img) => {
    spriteImg = img;
  });
  const say = (key) => {
    try {
      if (muted) return;
      playCatVoice(key, { volume: typeof ctx.sfxVolume === 'number' ? Math.max(0, Math.min(1, ctx.sfxVolume / 100)) : 0.8, muted: false }).catch(() => {});
    } catch (err) {
      /* 무시 */
    }
  };

  // WebAudio 사운드 엔진
  let audioCtx = null;
  function ensureAudio() {
    if (muted || typeof window === "undefined") return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playRustle() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const len = Math.floor(ac.sampleRate * 0.14);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const hp = ac.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400, now);
    hp.Q.setValueAtTime(1.6, now);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
  }

  function playHit(critical = false) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(critical ? 580 : 440, now);
    osc.frequency.exponentialRampToValueAtTime(critical ? 980 : 720, now + 0.11);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    if (critical) {
      const osc2 = ac.createOscillator();
      const g2 = ac.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(1180, now + 0.04);
      g2.gain.setValueAtTime(0.14, now + 0.04);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc2.connect(g2);
      g2.connect(ac.destination);
      osc2.start(now + 0.04);
      osc2.stop(now + 0.21);
    }
  }

  function playHazard() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.linearRampToValueAtTime(95, now + 0.24);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  function playMiss() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playFinish() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  // 6개 사냥 스팟 (5개 풀숲 + 1개 물웅덩이)
  const spots = [
    { id: 0, x: 105, y: 200, kind: "bush", radius: 48 },
    { id: 1, x: 245, y: 175, kind: "bush", radius: 46 },
    { id: 2, x: 355, y: 230, kind: "bush", radius: 46 },
    { id: 3, x: 95, y: 345, kind: "bush", radius: 50 },
    { id: 4, x: 225, y: 315, kind: "bush", radius: 48 },
    { id: 5, x: 340, y: 385, kind: "pond", radius: 56 }
  ].map((s) => ({
    ...s,
    state: "idle", // idle | rustling | emerged
    stateTime: 0,
    rustleDur: 0,
    stayDur: 0,
    target: null,
    popProgress: 0
  }));

  // 게임 상태
  let timeLeft = GAME_DURATION;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let stunTimer = 0;
  let nextSpawnTimer = 0.35;
  let finished = false;
  let doneCalled = false;
  let finishDelayTimer = 0;
  let rafId = null;
  let lastTs = 0;

  const catches = {
    grasshopper: 0,
    mouse: 0,
    sparrow: 0,
    crucian: 0,
    hazardHits: 0,
    misses: 0
  };

  const floaters = [];
  const pawSwipes = [];

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function addFloater(x, y, text, color = "#2e7d32") {
    // 9차 — fx_kit 플로팅 텍스트
    fx.spawnFloatingText(x, y, text, color, 16);
  }

  function pickTargetForSpot(spot) {
    if (spot.kind === "pond") {
      // 물웅덩이에서는 주로 작은 붕어, 가끔 독두꺼비
      if (Math.random() < diffCfg.hazardChance * 0.8) {
        return PREY_CATALOG.toad;
      }
      return PREY_CATALOG.crucian;
    }

    if (Math.random() < diffCfg.hazardChance) {
      return Math.random() < 0.55 ? PREY_CATALOG.toad : PREY_CATALOG.bug;
    }

    const r = Math.random();
    if (r < 0.36) return PREY_CATALOG.grasshopper;
    if (r < 0.72) return PREY_CATALOG.mouse;
    return PREY_CATALOG.sparrow;
  }

  function spawnOne() {
    const activeCount = spots.filter((s) => s.state !== "idle").length;
    if (activeCount >= diffCfg.maxActive) return;

    const idleSpots = spots.filter((s) => s.state === "idle");
    if (idleSpots.length === 0) return;

    const spot = idleSpots[Math.floor(Math.random() * idleSpots.length)];
    const target = pickTargetForSpot(spot);

    spot.state = "rustling";
    spot.stateTime = 0;
    spot.rustleDur = diffCfg.rustleTime * randRange(0.88, 1.14);
    spot.stayDur = diffCfg.stayTime * (target.stayMult || 1);
    spot.target = target;
    spot.popProgress = 0;
    playRustle();
  }

  function computeGrade(finalScore) {
    const totalCaught = catches.grasshopper + catches.mouse + catches.sparrow + catches.crucian;
    if (finalScore >= 1450 || totalCaught >= 11) return "S";
    if (finalScore >= 950 || totalCaught >= 8) return "A";
    if (finalScore >= 500 || totalCaught >= 5) return "B";
    return "C";
  }

  function buildBonusPayload(finalScore, grade) {
    const totalCaught = catches.grasshopper + catches.mouse + catches.sparrow + catches.crucian;

    // 잡은 횟수·종류에 비례한 실제 먹이 및 수제 간식 재료 수급
    const foodGain =
      catches.grasshopper * 1 +
      catches.mouse * 2 +
      catches.sparrow * 2 +
      catches.crucian * 3;

    const ingredientsGain = {};
    if (catches.crucian > 0) {
      ingredientsGain.ing_anchovy = catches.crucian;
      if (catches.crucian >= 2) {
        ingredientsGain.ing_salmon = Math.floor(catches.crucian / 2);
      }
    }
    const meatCount = catches.mouse + catches.sparrow;
    if (meatCount > 0) {
      ingredientsGain.ing_chicken = meatCount;
    }
    if (catches.grasshopper > 0) {
      ingredientsGain.ing_catnip = Math.max(1, Math.floor(catches.grasshopper / 2));
    }

    const gradeCoinBonus = { S: 45, A: 30, B: 15, C: 5 }[grade] || 5;
    const coins = Math.max(5, Math.round(totalCaught * 7 + finalScore / 60 + gradeCoinBonus));

    return {
      coins,
      stats: {
        wild: Math.min(18, 2 + totalCaught + Math.floor(maxCombo / 2)),
        stamina: Math.min(14, 1 + Math.floor(totalCaught * 0.8)),
        fullness: Math.min(25, foodGain * 2)
      },
      foodGain,
      ingredientsGain,
      summary: {
        totalCaught,
        maxCombo,
        catches: { ...catches }
      }
    };
  }

  function triggerDone() {
    if (doneCalled) return;
    doneCalled = true;
    const finalScore = Math.max(0, Math.round(score));
    const grade = computeGrade(finalScore);
    const bonus = buildBonusPayload(finalScore, grade);
    if (typeof ctx.done === "function") {
      ctx.done({ score: finalScore, grade, bonus });
    }
  }

  function handlePointerDown(ev) {
    if (finished) {
      triggerDone();
      return;
    }
    if (stunTimer > 0) return;

    const rect = canvas.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const py = ((ev.clientY - rect.top) / rect.height) * H;

    pawSwipes.push({ tx: px, ty: py, life: 0.22, maxLife: 0.22 });

    // 튀어나온 스팟 판정
    let hitSpot = null;
    for (const s of spots) {
      if (s.state === "emerged" && s.target) {
        const ty = s.y - 18 * s.popProgress;
        const dist = Math.hypot(px - s.x, py - ty);
        if (dist <= s.radius + 10) {
          hitSpot = s;
          break;
        }
      }
    }

    if (!hitSpot) {
      // 바스락거리는 중에 너무 일찍 덮친 경우 체크
      const earlySpot = spots.find(
        (s) => s.state === "rustling" && Math.hypot(px - s.x, py - s.y) <= s.radius
      );
      if (earlySpot) {
        earlySpot.state = "idle";
        earlySpot.target = null;
        combo = 0;
        catches.misses += 1;
        playMiss();
        say('hiss');
        fx.triggerShake(4, 150);
        fx.spawnBurst(px, py, 'dust', 8);
        addFloater(px, py - 10, "너무 일렀어요! 놓침", "#795548");
      } else {
        playMiss();
      }
      return;
    }

    const target = hitSpot.target;
    if (target.type === "hazard") {
      score = Math.max(0, score + target.points);
      combo = 0;
      stunTimer = 0.65;
      catches.hazardHits += 1;
      playHazard();
      say('hiss');
      fx.triggerShake(7, 240);
      fx.triggerFlash('#ffb4a8', 0.28, 60);
      fx.spawnBurst(hitSpot.x, hitSpot.y, 'dust', 12);
      addFloater(hitSpot.x, hitSpot.y - 32, `${target.name} 앗! ${target.points}`, "#c62828");
    } else {
      // 튀어나온 직후 0.42초 이내 덮치면 크리티컬
      const isCrit = hitSpot.stateTime <= 0.42;
      combo += 1;
      if (combo > maxCombo) maxCombo = combo;
      const comboBonus = Math.min(80, (combo - 1) * 15);
      const critBonus = isCrit ? 45 : 0;
      const gained = target.points + comboBonus + critBonus;
      score += gained;
      catches[target.id] += 1;

      playHit(isCrit);
      if (isCrit || combo % 3 === 0) say(isCrit ? 'purr' : 'meow');
      fx.spawnBurst(hitSpot.x, hitSpot.y, isCrit ? 'star' : 'spark', isCrit ? 16 : 10);
      fx.triggerShake(isCrit ? 5 : 3, 150);
      fx.triggerFlash(isCrit ? '#fff3c4' : '#ffffff', isCrit ? 0.24 : 0.12, isCrit ? 45 : 20);
      const label = isCrit
        ? `CRIT! ${target.name} +${gained}`
        : `${target.name} +${gained}`;
      addFloater(hitSpot.x, hitSpot.y - 34, label, isCrit ? "#ef6c00" : "#2e7d32");
    }

    hitSpot.state = "idle";
    hitSpot.target = null;
    hitSpot.popProgress = 0;
  }

  canvas.addEventListener("pointerdown", handlePointerDown);

  // 그리기 헬퍼
  function drawBackground() {
    // 9차 — 수채화 한지 숲 테마 배경 (공터 풀숲)
    drawHanjiBackdrop(g, W, H, 'forest');

    // 먼 언덕 실루엣
    g.fillStyle = "#b5cf94";
    g.beginPath();
    g.moveTo(0, 145);
    g.quadraticCurveTo(110, 105, 230, 138);
    g.quadraticCurveTo(350, 165, W, 122);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();

    // 공터 흙길
    g.fillStyle = "rgba(218, 198, 155, 0.45)";
    g.beginPath();
    g.ellipse(210, 310, 165, 130, -0.15, 0, Math.PI * 2);
    g.fill();

    // 풀잎 포인트
    g.strokeStyle = "rgba(92, 130, 62, 0.35)";
    g.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const gx = 35 + ((i * 67) % (W - 70));
      const gy = 160 + ((i * 89) % (H - 220));
      g.beginPath();
      g.moveTo(gx, gy);
      g.quadraticCurveTo(gx - 4, gy - 10, gx - 8, gy - 14);
      g.moveTo(gx, gy);
      g.quadraticCurveTo(gx + 5, gy - 12, gx + 8, gy - 15);
      g.stroke();
    }
  }

  function drawTarget(spot) {
    const t = spot.target;
    if (!t) return;
    const pop = spot.popProgress;
    const tx = spot.x;
    const ty = spot.y - 22 * pop;

    g.save();
    g.translate(tx, ty);

    if (t.id === "mouse") {
      // 들쥐
      g.fillStyle = t.color;
      g.beginPath();
      g.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.accent;
      g.beginPath();
      g.arc(-11, -10, 6, 0, Math.PI * 2);
      g.arc(9, -10, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#222";
      g.beginPath();
      g.arc(-6, -1, 2.2, 0, Math.PI * 2);
      g.arc(5, -1, 2.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f48fb1";
      g.beginPath();
      g.arc(0, 4, 2.5, 0, Math.PI * 2);
      g.fill();
    } else if (t.id === "sparrow") {
      // 참새
      g.fillStyle = t.color;
      g.beginPath();
      g.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.accent;
      g.beginPath();
      g.ellipse(0, 5, 11, 8, 0, 0, Math.PI * 2);
      g.fill();
      // 부리
      g.fillStyle = "#ffb300";
      g.beginPath();
      g.moveTo(-4, 0);
      g.lineTo(4, 0);
      g.lineTo(0, 6);
      g.closePath();
      g.fill();
      // 눈
      g.fillStyle = "#1b1b1b";
      g.beginPath();
      g.arc(-6, -3, 2.2, 0, Math.PI * 2);
      g.arc(6, -3, 2.2, 0, Math.PI * 2);
      g.fill();
    } else if (t.id === "grasshopper") {
      // 메뚜기
      g.fillStyle = t.color;
      g.beginPath();
      g.ellipse(0, 2, 16, 8, -0.2, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = t.accent;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(4, 2);
      g.lineTo(14, -10);
      g.lineTo(18, 6);
      g.stroke();
      g.fillStyle = "#1b5e20";
      g.beginPath();
      g.arc(-9, -1, 2, 0, Math.PI * 2);
      g.fill();
    } else if (t.id === "crucian") {
      // 작은 붕어
      g.fillStyle = t.color;
      g.beginPath();
      g.ellipse(-2, 0, 18, 10, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(14, 0);
      g.lineTo(24, -8);
      g.lineTo(24, 8);
      g.closePath();
      g.fill();
      g.fillStyle = t.accent;
      g.beginPath();
      g.ellipse(-4, 3, 10, 5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#111";
      g.beginPath();
      g.arc(-11, -2, 2.2, 0, Math.PI * 2);
      g.fill();
    } else if (t.id === "toad") {
      // 독두꺼비 (위험!)
      g.fillStyle = t.color;
      g.beginPath();
      g.ellipse(0, 3, 19, 14, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = t.accent;
      g.beginPath();
      g.arc(-7, -2, 3, 0, Math.PI * 2);
      g.arc(7, -1, 3.2, 0, Math.PI * 2);
      g.arc(0, 6, 2.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffeb3b";
      g.beginPath();
      g.arc(-7, -9, 4, 0, Math.PI * 2);
      g.arc(7, -9, 4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#111";
      g.fillRect(-8, -10, 2, 2);
      g.fillRect(6, -10, 2, 2);
    } else if (t.id === "bug") {
      // 가시벌레 (위험!)
      g.fillStyle = t.color;
      g.beginPath();
      g.arc(0, 2, 13, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = t.accent;
      g.lineWidth = 2.5;
      for (let a = 0; a < 8; a++) {
        const ang = (Math.PI * 2 * a) / 8;
        g.beginPath();
        g.moveTo(Math.cos(ang) * 10, 2 + Math.sin(ang) * 10);
        g.lineTo(Math.cos(ang) * 19, 2 + Math.sin(ang) * 19);
        g.stroke();
      }
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(-4, -1, 2, 0, Math.PI * 2);
      g.arc(4, -1, 2, 0, Math.PI * 2);
      g.fill();
    }

    // 위험 표시 뱃지
    if (t.type === "hazard") {
      g.fillStyle = "#ff1744";
      g.font = "bold 12px sans-serif";
      g.textAlign = "center";
      g.fillText("⚠ 피하세요!", 0, -22);
    }

    g.restore();
  }

  function drawSpot(spot) {
    const shake =
      spot.state === "rustling" ? Math.sin(spot.stateTime * 42) * 4.5 : 0;

    if (spot.kind === "pond") {
      // 물웅덩이
      g.save();
      g.fillStyle = "#81c3d7";
      g.beginPath();
      g.ellipse(spot.x, spot.y + 8, 52, 26, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#d9f0f7";
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(spot.x + shake * 0.5, spot.y + 8, 36, 15, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      if (spot.state === "emerged") {
        drawTarget(spot);
      } else if (spot.state === "rustling") {
        g.fillStyle = "#0277bd";
        g.font = "bold 12px sans-serif";
        g.textAlign = "center";
        g.fillText("첨벙...", spot.x, spot.y - 18);
      }
      return;
    }

    // 뒤쪽 덤불
    g.save();
    g.translate(spot.x + shake, spot.y);
    g.fillStyle = "#4d7c3f";
    g.beginPath();
    g.arc(-18, 0, 20, 0, Math.PI * 2);
    g.arc(18, 0, 20, 0, Math.PI * 2);
    g.arc(0, -10, 24, 0, Math.PI * 2);
    g.fill();
    g.restore();

    if (spot.state === "emerged") {
      drawTarget(spot);
    }

    // 앞쪽 덤불 잎
    g.save();
    g.translate(spot.x + shake * 0.8, spot.y + 10);
    g.fillStyle = "#689f4e";
    g.beginPath();
    g.arc(-20, 2, 17, 0, Math.PI * 2);
    g.arc(20, 2, 17, 0, Math.PI * 2);
    g.arc(0, 4, 21, 0, Math.PI * 2);
    g.fill();
    g.restore();

    if (spot.state === "rustling") {
      g.fillStyle = "#33691e";
      g.font = "bold 12px sans-serif";
      g.textAlign = "center";
      g.fillText("바스락!", spot.x, spot.y - 34);
    }
  }

  function drawPawSwipes() {
    for (const p of pawSwipes) {
      const alpha = p.life / p.maxLife;
      const progress = 1 - alpha;
      const curY = H - 20 + (p.ty - (H - 20)) * Math.min(1, progress * 2.2);
      const curX = W / 2 + (p.tx - W / 2) * Math.min(1, progress * 2.2);

      g.save();
      g.globalAlpha = alpha;
      // 뻗는 팔
      g.strokeStyle = pawPalette.fur;
      g.lineWidth = 18;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(W / 2, H + 10);
      g.lineTo(curX, curY);
      g.stroke();

      // 고양이 앞발 젤리
      g.fillStyle = pawPalette.fur;
      g.beginPath();
      g.arc(curX, curY, 16, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = pawPalette.pad;
      g.beginPath();
      g.arc(curX, curY + 3, 7, 0, Math.PI * 2);
      g.arc(curX - 8, curY - 6, 3.2, 0, Math.PI * 2);
      g.arc(curX, curY - 9, 3.2, 0, Math.PI * 2);
      g.arc(curX + 8, curY - 6, 3.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  function drawHUD() {
    // 상단 바
    g.fillStyle = "rgba(255, 255, 255, 0.88)";
    g.fillRect(14, 14, W - 28, 72);
    g.strokeStyle = "rgba(85, 118, 60, 0.25)";
    g.lineWidth = 1.5;
    g.strokeRect(14, 14, W - 28, 72);

    g.fillStyle = "#2d3a24";
    g.font = "bold 16px sans-serif";
    g.textAlign = "left";
    g.fillText(`점수 ${Math.max(0, Math.round(score))}`, 28, 42);

    g.font = "13px sans-serif";
    g.fillStyle = "#556b45";
    const totalCaught = catches.grasshopper + catches.mouse + catches.sparrow + catches.crucian;
    g.fillText(`사냥 ${totalCaught}마리 · 콤보 ${combo}`, 28, 68);

    // 남은 시간
    g.textAlign = "right";
    g.font = "bold 18px sans-serif";
    g.fillStyle = timeLeft <= 5 ? "#d32f2f" : "#2d3a24";
    g.fillText(`${Math.max(0, timeLeft).toFixed(1)}s`, W - 28, 44);

    // 타이머 바
    const barW = 130;
    const ratio = Math.max(0, timeLeft / GAME_DURATION);
    g.fillStyle = "#e0e8d5";
    g.fillRect(W - 28 - barW, 56, barW, 8);
    g.fillStyle = timeLeft <= 5 ? "#ef5350" : "#689f38";
    g.fillRect(W - 28 - barW, 56, barW * ratio, 8);

    // 하단 안내 & 실시간 수급 미리보기
    g.fillStyle = "rgba(38, 52, 28, 0.78)";
    g.fillRect(14, H - 56, W - 28, 42);
    g.fillStyle = "#f4f8ee";
    g.font = "12px sans-serif";
    g.textAlign = "center";
    if (stunTimer > 0) {
      g.fillStyle = "#ffab91";
      g.fillText("독에 스쳐 잠시 움찔! (잠깐 대기)", W / 2, H - 30);
    } else {
      g.fillText("풀숲이 바스락거린 뒤 튀어나오는 먹잇감을 덮치세요! (두꺼비·벌레 주의)", W / 2, H - 30);
    }
  }

  function drawResultOverlay() {
    g.fillStyle = "rgba(25, 34, 18, 0.68)";
    g.fillRect(0, 0, W, H);

    const cardW = 320;
    const cardH = 220;
    const cx = (W - cardW) / 2;
    const cy = (H - cardH) / 2;

    g.fillStyle = "#fbfcf6";
    g.fillRect(cx, cy, cardW, cardH);
    g.strokeStyle = "#7cb342";
    g.lineWidth = 3;
    g.strokeRect(cx, cy, cardW, cardH);

    const finalScore = Math.max(0, Math.round(score));
    const grade = computeGrade(finalScore);
    const totalCaught = catches.grasshopper + catches.mouse + catches.sparrow + catches.crucian;

    g.fillStyle = "#2e7d32";
    g.font = "bold 22px sans-serif";
    g.textAlign = "center";
    g.fillText(`야생 사냥 완료! (${grade}등급)`, W / 2, cy + 48);

    g.fillStyle = "#333";
    g.font = "bold 17px sans-serif";
    g.fillText(`최종 점수: ${finalScore}점 · 사냥 ${totalCaught}마리`, W / 2, cy + 88);

    g.fillStyle = "#556b45";
    g.font = "13px sans-serif";
    g.fillText(
      `들쥐 ${catches.mouse} · 참새 ${catches.sparrow} · 메뚜기 ${catches.grasshopper} · 붕어 ${catches.crucian}`,
      W / 2,
      cy + 124
    );
    g.fillText("수확한 먹이와 재료를 아지트로 가져갑니다!", W / 2, cy + 162);
  }

  function update(dt) {
    fx.updateFx(dt);
    if (finished) {
      finishDelayTimer += dt;
      if (finishDelayTimer >= 1.35) {
        triggerDone();
      }
      return;
    }

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      finished = true;
      playFinish();
      return;
    }

    if (stunTimer > 0) {
      stunTimer = Math.max(0, stunTimer - dt);
    }

    nextSpawnTimer -= dt;
    if (nextSpawnTimer <= 0) {
      spawnOne();
      nextSpawnTimer = randRange(diffCfg.spawnInterval[0], diffCfg.spawnInterval[1]);
    }

    for (const s of spots) {
      if (s.state === "idle") continue;
      s.stateTime += dt;

      if (s.state === "rustling") {
        if (s.stateTime >= s.rustleDur) {
          s.state = "emerged";
          s.stateTime = 0;
          s.popProgress = 0;
        }
      } else if (s.state === "emerged") {
        s.popProgress = Math.min(1, s.stateTime / 0.14);
        if (s.stateTime >= s.stayDur) {
          if (s.target && s.target.type === "prey") {
            combo = 0;
          }
          s.state = "idle";
          s.target = null;
          s.popProgress = 0;
        }
      }
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      floaters[i].life -= dt;
      floaters[i].y -= 28 * dt;
      if (floaters[i].life <= 0) floaters.splice(i, 1);
    }

    for (let i = pawSwipes.length - 1; i >= 0; i--) {
      pawSwipes[i].life -= dt;
      if (pawSwipes[i].life <= 0) pawSwipes.splice(i, 1);
    }
  }

  function render() {
    g.save();
    fx.applyShake(g);
    drawBackground();
    for (const s of spots) {
      drawSpot(s);
    }
    // 9차 — 바닥 아래에서 앞발을 뻗는 실제 품종 고양이
    const tNow = performance.now() / 1000;
    drawBreedSprite(g, spriteImg, W / 2, H - 2, {
      width: 128,
      bounceAmp: 2.5,
      bouncePhase: tNow * 4,
    });
    drawPawSwipes();

    for (const f of floaters) {
      g.save();
      g.globalAlpha = Math.max(0, f.life / f.maxLife);
      g.fillStyle = f.color;
      g.font = "bold 14px sans-serif";
      g.textAlign = "center";
      g.fillText(f.text, f.x, f.y);
      g.restore();
    }

    drawHUD();
    fx.renderFx(g, W, H);
    g.restore();
    if (finished) {
      drawResultOverlay();
    }
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    update(dt);
    render();

    if (!doneCalled) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  rafId = window.requestAnimationFrame(loop);

  activeCleanup = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    canvas.removeEventListener("pointerdown", handlePointerDown);
    if (audioCtx && audioCtx.state !== "closed") {
      audioCtx.close().catch(() => {});
    }
    container.innerHTML = "";
  };
}

export default { mount, unmount };
