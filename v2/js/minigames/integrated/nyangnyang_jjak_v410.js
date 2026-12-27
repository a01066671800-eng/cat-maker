// 〈길냥이 메이커〉 v4.10 — 통합 미니게임 「냥냥짝」 (nyangnyang_jjak_v410.js)
//  · cat-sichuan-proto(냥냥짝 v3 · 대선님 합격 프로토타입)를 본편 /v2/ 통합 규격으로 이식:
//    mount(container, mctx) → unmount · Shadow DOM · mctx.done({score, grade, gradeTitle, bonus}) 정산
//  · 24종 수채화 패 · 같은 패 2/4장만 · 2번 이하 꺾임(외곽 통로) · 100% 풀이보장 + 자동 셔플 · 3단계(6×8/6×10/8×10)
//    v3 손맛(굵은 금빛+흰 코어 전류 빔 · 꺾임 별 스파크 · 스쿼시 팝 · 꽃잎 파티클 · 화면 흔들림 · 논블로킹 연타 · ≤30초 붐업)
//    사운드(마작패 '탁!' · 매칭 킥+펜타토닉 콤보 · 오선택 뚝) · 경쾌한 동양풍 BGM(112→150 BPM) · Android 햅틱
//  · 등급 S 120% · A 110% · B 100% · C 90% · D 80% · F 60% (v4.9 단일 곡선 · F 0% 없음)
//  · 스케줄 '동네 인사' 칸(5주차+) 직접 플레이 = 1단계 6×8 16종 기본 제공 · ☰ 메뉴 손맛 놀이 목록 연습 = 1·2·3단계 모두 선택
//  · 자산: assets/minigames/nyangnyang_jjak/tiles/*.webp (프로토타입 수채화 패 그대로) · voices 는 assets/voices/*.mp3
import { assetUrl } from '../../ui/dom.js';

const ASSET_BASE = 'assets/minigames/nyangnyang_jjak/';
const GAME_CSS = String.raw`/* ==========================================================================
   냥냥짝 · 길냥이 메이커 독립 프로토타입 — 모바일 세로(390×844) 우선
   따뜻한 한지 + 원목 탁자 + 상아 마작패 타일
   ========================================================================== */
:host{
  --ink:#4a3220;
  --ink-soft:#7c5f42;
  --wood:#8a5a2b;
  --gold:#f2b23c;
  --tint:#d3b587;
  --cell:56px;
}
*{ box-sizing:border-box; -webkit-font-smoothing:antialiased; }
.nj-root{
  margin:0; padding:0; height:100%;
  overflow:hidden; overscroll-behavior:none;
  background:#2a1c11;
}
.nj-root{
  font-family:"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,-apple-system,sans-serif;
  color:var(--ink);
  -webkit-tap-highlight-color:transparent;
  -webkit-user-select:none; user-select:none;
  touch-action:manipulation;
  -webkit-touch-callout:none;
}
button{ font-family:inherit; color:inherit; }
button:focus-visible{ outline:3px solid #e28a2b; outline-offset:2px; }
.hidden{ display:none !important; }

#app{
  position:relative;
  width:100%; max-width:520px;
  height:100vh; height:100dvh;
  margin:0 auto; overflow:hidden;
  display:flex; flex-direction:column;
  background:
    radial-gradient(120% 55% at 50% -10%, rgba(255,253,244,.98), rgba(255,253,244,0) 62%),
    radial-gradient(90% 46% at 10% 30%, rgba(255,255,255,.5), transparent 56%),
    radial-gradient(90% 50% at 94% 82%, rgba(204,163,104,.4), transparent 62%),
    repeating-linear-gradient(112deg, rgba(150,112,64,.05) 0 2px, transparent 2px 8px),
    repeating-linear-gradient(24deg, rgba(120,88,50,.045) 0 1px, transparent 1px 11px),
    linear-gradient(180deg, #faf1de 0%, #f0e0c2 52%, #e2caa2 100%);
  box-shadow:0 0 60px rgba(0,0,0,.55);
}

/* ===================== HUD ===================== */
.hud{
  flex:none; z-index:10;
  display:flex; flex-direction:column; gap:6px;
  padding:calc(8px + env(safe-area-inset-top)) 10px 4px;
}
.hud-top{ display:flex; align-items:center; gap:8px; }
.round-btn{
  width:38px; height:38px; flex:none; padding:0;
  border-radius:14px; border:2px solid #c9a877; cursor:pointer;
  background:linear-gradient(180deg,#fffbf1,#f5e6ca);
  box-shadow:0 2px 0 #c9a877, 0 3px 6px rgba(90,60,25,.18);
  display:flex; align-items:center; justify-content:center; color:var(--ink);
  position:relative; z-index:2;
}
.round-btn:active{ transform:translateY(1px); box-shadow:0 1px 0 #c9a877; }
.round-btn svg{ width:20px; height:20px; fill:currentColor; }
.round-btn .ico-off{ display:none; }
.round-btn[aria-pressed="true"] .ico-on{ display:none; }
.round-btn[aria-pressed="true"] .ico-off{ display:block; }
.stage-pill{
  display:flex; align-items:center; gap:6px; height:38px; padding:0 12px;
  border-radius:14px; background:rgba(255,250,238,.86); border:2px solid #d3b587;
  box-shadow:0 2px 0 rgba(201,168,119,.6);
}
.stage-num{ font-weight:900; color:#b4551e; font-size:16px; letter-spacing:-.02em; }
.stage-name{ font-size:12.5px; color:var(--ink-soft); font-weight:700; }
.ver-tag{
  font-size:9.5px; font-weight:900; line-height:1; letter-spacing:.01em; color:#fff;
  padding:3px 5px 3px; border-radius:7px; background:linear-gradient(180deg,#e28a2b,#c9661a);
  box-shadow:0 1px 0 rgba(130,70,15,.55); align-self:center;
}
.score-pill{
  margin-left:auto; display:flex; align-items:baseline; gap:6px;
  height:38px; padding:0 13px; border-radius:14px;
  background:linear-gradient(180deg,#fffdf6,#f8ecd3); border:2px solid #d3b587;
  box-shadow:0 2px 0 rgba(201,168,119,.6);
}
.score-cap{ font-size:11px; color:var(--ink-soft); font-weight:700; }
#scoreVal{ font-size:20px; font-weight:900; color:#a04a15; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
#scoreVal.bump{ animation:scoreBump .22s ease-out; }
@keyframes scoreBump{ 0%{transform:scale(1);} 45%{transform:scale(1.18); color:#e06b1f;} 100%{transform:scale(1);} }

.hud-bottom{ display:flex; align-items:center; gap:7px; }
.time-box{ flex:1; display:flex; align-items:center; gap:8px; min-width:0; }
.time-track{
  flex:1; height:14px; border-radius:99px; overflow:hidden;
  background:#e2cba6; border:2px solid #c9a877;
  box-shadow:inset 0 2px 3px rgba(90,55,20,.25);
}
.time-fill{
  height:100%; width:100%; border-radius:99px;
  background:linear-gradient(90deg,#84d094,#4fae6c);
  transition:background .3s;
}
.time-fill.warn{ background:linear-gradient(90deg,#f3c25a,#e89a2c); }
.time-fill.danger{ background:linear-gradient(90deg,#f07a5a,#d24a3a); }
.time-val{ display:inline-block; font-size:14px; font-weight:900; color:var(--ink); font-variant-numeric:tabular-nums; min-width:38px; text-align:right; }
/* v3 시간 압박: 남은 시간 30초 이하 — 붉은 맥박 + 게이지 경고 */
.time-val.crit{ color:#d6331f; animation:timePulse .62s ease-in-out infinite; }
@keyframes timePulse{ 0%,100%{ transform:scale(1); text-shadow:0 0 0 rgba(226,60,40,0); } 50%{ transform:scale(1.18); text-shadow:0 0 12px rgba(236,70,45,.85); } }
.time-track.crit{ border-color:#e0523c; animation:trackPulse .62s ease-in-out infinite; }
@keyframes trackPulse{ 0%,100%{ box-shadow:inset 0 2px 3px rgba(90,55,20,.25), 0 0 0 rgba(224,70,50,0); } 50%{ box-shadow:inset 0 2px 3px rgba(90,55,20,.25), 0 0 0 3px rgba(224,70,50,.55), 0 0 16px rgba(236,70,45,.75); } }
.time-box.crit .time-fill{ filter:saturate(1.15) brightness(1.06); }
.left-pill{
  display:flex; align-items:baseline; gap:2px; height:28px; padding:0 9px;
  border-radius:99px; background:rgba(255,250,238,.86); border:2px solid #d3b587;
  font-size:10.5px; color:var(--ink-soft); font-weight:700;
}
.left-pill strong{ font-size:15px; color:var(--ink); font-weight:900; font-variant-numeric:tabular-nums; }
.combo-pill{
  display:flex; align-items:center; gap:5px; height:28px; padding:0 9px;
  border-radius:99px; background:rgba(255,250,238,.86); border:2px solid #d3b587;
  opacity:.6; transition:opacity .18s, background .18s, transform .18s, box-shadow .18s;
}
.combo-pill.on{
  opacity:1; background:linear-gradient(180deg,#fff4d2,#ffd97a); border-color:#e2a63a;
  box-shadow:0 0 12px rgba(255,190,60,.65);
}
.combo-pill.pop{ animation:comboPop .24s cubic-bezier(.2,.9,.3,1.4); }
@keyframes comboPop{ 0%{transform:scale(1);} 45%{transform:scale(1.22) rotate(-2deg);} 100%{transform:scale(1);} }
.combo-x{ font-size:15px; font-weight:900; color:#b4551e; font-variant-numeric:tabular-nums; min-width:22px; text-align:center; }
.combo-track{ width:30px; height:8px; border-radius:99px; background:#e6cfa6; overflow:hidden; }
.combo-fill{ height:100%; width:0%; background:linear-gradient(90deg,#ffb347,#ff7b3d); border-radius:99px; }

/* ===================== BOARD ===================== */
.board-area{
  flex:1; min-height:0; position:relative;
  display:flex; align-items:center; justify-content:center;
  padding:0 0 4px;
}
.board-wrap{
  position:relative; padding:10px; border-radius:24px;
  will-change:transform;
  background:
    radial-gradient(120% 120% at 50% 0%, rgba(255,251,240,.62), rgba(236,213,174,.42) 66%, rgba(214,181,131,.48)),
    repeating-linear-gradient(92deg, rgba(130,90,45,.05) 0 2px, transparent 2px 9px);
  box-shadow:inset 0 0 0 2px rgba(184,142,88,.4), inset 0 2px 6px rgba(255,255,255,.5), 0 12px 26px rgba(102,70,32,.22);
  transition:opacity .2s;
}
.board{
  position:relative; z-index:1;
  display:grid;
  grid-auto-flow:row;
}
#fx{
  position:absolute; inset:0; width:100%; height:100%;
  pointer-events:none; z-index:6;
}

.tile{
  position:relative; width:var(--cell); height:var(--cell);
  margin:0; padding:0; border:0; appearance:none;
  border-radius:calc(var(--cell) * .22);
  background:linear-gradient(155deg,#fffef9 0%,#fbf2df 46%,#efdfc0 100%);
  border:calc(var(--cell) * .048) solid var(--tint);
  box-shadow:
    0 calc(var(--cell) * .042) 0 rgba(112,80,42,.62),
    0 calc(var(--cell) * .075) calc(var(--cell) * .10) rgba(70,45,20,.26),
    inset 0 1px 0 rgba(255,255,255,.95),
    inset 0 -1px 0 rgba(150,110,62,.28);
  overflow:hidden; cursor:pointer;
  display:flex; align-items:center; justify-content:center;
  touch-action:manipulation; -webkit-tap-highlight-color:transparent;
  transition:transform .09s ease, box-shadow .12s ease, filter .12s ease;
}
/* 파스텔 품종 배경 원 */
.tile::before{
  content:''; position:absolute; left:7%; right:7%; top:5%; bottom:15%;
  border-radius:50%;
  background:radial-gradient(circle at 50% 44%, var(--bg) 0%, var(--bg) 50%, rgba(255,255,255,0) 76%);
  opacity:.96;
}
.tile .face{
  position:relative; z-index:1;
  width:90%; height:90%; object-fit:contain; pointer-events:none;
  transform:translateY(-5%);
  filter:drop-shadow(0 1px 1.5px rgba(86,56,26,.28));
}
.tile .tname{
  position:absolute; z-index:2; left:50%; bottom:5%;
  transform:translateX(-50%);
  font-size:calc(var(--cell) * .18); line-height:1;
  padding:2.5% 9% 4%; border-radius:999px;
  background:var(--tint); color:#fff; font-weight:900; letter-spacing:-.03em;
  white-space:nowrap; box-shadow:0 1px 2px rgba(60,40,20,.4);
  text-shadow:0 1px 0 rgba(0,0,0,.22);
}
.board.compact .tname{ display:none; }
.board.compact .tile .face{ width:94%; height:94%; }

.tile.sel{
  transform:translateY(calc(var(--cell) * -.07)) scale(1.06);
  z-index:4;
  box-shadow:0 0 0 3px #ffd54a, 0 0 18px 4px rgba(255,200,60,.9), 0 calc(var(--cell) * .08) 0 rgba(112,80,42,.55);
  filter:brightness(1.08);
}
.tile.hint{ z-index:3; animation:hintPulse .52s ease-in-out infinite alternate; }
@keyframes hintPulse{
  from{ box-shadow:0 0 0 2px #4cc98e, 0 0 10px 2px rgba(70,210,150,.6); transform:scale(1.02); }
  to{ box-shadow:0 0 0 5px #58d69a, 0 0 22px 8px rgba(70,220,160,.95); transform:scale(1.07); }
}
.tile.pop{ pointer-events:none; z-index:5; animation:tilePop .36s cubic-bezier(.2,.85,.3,1.15) forwards; }
@keyframes tilePop{
  0%{ transform:scale(.94); filter:brightness(1.1); }
  16%{ transform:scale(1.16) rotate(-2.5deg); filter:brightness(1.95) saturate(1.3); box-shadow:0 0 24px 9px rgba(255,214,100,.95); }
  30%{ transform:scale(1.16) rotate(-1.5deg); filter:brightness(1.9) saturate(1.25); box-shadow:0 0 22px 8px rgba(255,214,100,.9); }
  100%{ transform:scale(.12) rotate(7deg); opacity:0; filter:brightness(2.3); }
}
.tile.gone{ visibility:hidden; pointer-events:none; }
.tile.shake{ animation:tileShake .3s ease; z-index:3; }
@keyframes tileShake{ 0%,100%{transform:translateX(0);} 25%{transform:translateX(-4px) rotate(-2deg);} 60%{transform:translateX(4px) rotate(2deg);} 80%{transform:translateX(-2px);} }
/* v3 오선택: 부드러운 좌우 흔들림 + 붉은 테두리 번쩍 */
.tile.wrong{ z-index:4; animation:tileWrong .44s ease; }
@keyframes tileWrong{
  0%,100%{ transform:translateX(0); border-color:var(--tint); }
  12%{ transform:translateX(-5px) rotate(-3deg); border-color:#e4402c; box-shadow:0 0 0 3px #e4402c, 0 0 18px 6px rgba(228,64,44,.92); }
  26%{ transform:translateX(5px) rotate(3deg); border-color:#e4402c; box-shadow:0 0 0 3px #e4402c, 0 0 18px 6px rgba(228,64,44,.88); }
  42%{ transform:translateX(-4px) rotate(-2.5deg); border-color:#ff6a4d; }
  56%{ transform:translateX(4px) rotate(2.5deg); border-color:#e4402c; box-shadow:0 0 0 3px #e4402c, 0 0 14px 4px rgba(228,64,44,.8); }
  72%{ transform:translateX(-3px) rotate(-1.5deg); border-color:#ff6a4d; }
  88%{ transform:translateX(2px); border-color:#e4402c; }
}
.tile.swap{ animation:tileSwap .32s ease; }
@keyframes tileSwap{ 0%{ transform:rotateY(0); } 46%{ transform:rotateY(88deg) scale(.95); } 56%{ transform:rotateY(92deg) scale(.95); } 100%{ transform:rotateY(0); } }

/* ===================== TOAST / FLOAT TEXT ===================== */
.toast{
  position:absolute; left:50%; bottom:3px; z-index:8;
  transform:translateX(-50%) translateY(8px);
  max-width:94%; padding:6px 14px; border-radius:99px;
  font-size:12.5px; font-weight:800; color:#fff; white-space:nowrap;
  background:rgba(74,50,32,.88); box-shadow:0 4px 10px rgba(40,25,10,.3);
  opacity:0; transition:opacity .2s, transform .2s; pointer-events:none;
}
.toast.on{ opacity:1; transform:translateX(-50%) translateY(0); }
.toast.good{ background:rgba(43,125,82,.92); }

.float-txt{
  position:absolute; z-index:7; transform:translate(-50%,-50%);
  pointer-events:none; display:flex; flex-direction:column; align-items:center;
  white-space:nowrap; animation:floatUp .82s cubic-bezier(.2,.8,.3,1) forwards;
}
.ft-gain{ font-size:22px; font-weight:900; color:#fff; letter-spacing:-.02em; text-shadow:0 2px 0 #c96a12, 0 0 12px rgba(255,190,60,.95); }
.float-txt.combo .ft-gain{ font-size:27px; color:#fff6c8; text-shadow:0 2px 0 #c9500f, 0 0 16px rgba(255,150,40,.98); }
.ft-combo{ font-size:12.5px; font-weight:900; color:#fff; background:#e8590c; padding:2px 8px; border-radius:99px; box-shadow:0 2px 6px rgba(140,50,0,.4); }
@keyframes floatUp{
  0%{ opacity:0; transform:translate(-50%,-30%) scale(.6); }
  18%{ opacity:1; transform:translate(-50%,-72%) scale(1.14); }
  100%{ opacity:0; transform:translate(-50%,-200%) scale(1); }
}

/* ===================== CONTROLS ===================== */
.controls{
  flex:none; z-index:10;
  display:flex; gap:8px;
  padding:6px 12px calc(10px + env(safe-area-inset-bottom));
}
.ctrl-btn{
  flex:1; height:56px; padding:0;
  border-radius:18px; border:2px solid #c9a877; cursor:pointer;
  background:linear-gradient(180deg,#fffbf1,#f3e3c4);
  box-shadow:0 3px 0 #c39a63, 0 5px 10px rgba(90,60,25,.2);
  display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px;
  font-size:12.5px; font-weight:800; color:var(--ink);
  position:relative; z-index:2;
}
.ctrl-btn:active{ transform:translateY(2px); box-shadow:0 1px 0 #c39a63; }
.ctrl-ico{ width:21px; height:21px; color:#8a5a2b; }
.ctrl-btn em{ font-style:normal; font-weight:900; color:#b4551e; }
.ctrl-btn.used{ opacity:.5; }
.ctrl-btn.flash{ animation:ctrlFlash .35s ease; }
@keyframes ctrlFlash{ 0%{ box-shadow:0 0 0 0 rgba(76,201,142,.9), 0 3px 0 #c39a63; } 100%{ box-shadow:0 0 0 14px rgba(76,201,142,0), 0 3px 0 #c39a63; } }

/* ===================== OVERLAYS ===================== */
.overlay{
  position:absolute; inset:0; z-index:30;
  display:flex; align-items:center; justify-content:center;
  padding:calc(14px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));
}
.title-overlay{
  background:
    radial-gradient(110% 62% at 50% 0%, rgba(255,251,240,.97), rgba(247,235,210,.93) 55%, rgba(231,204,161,.97)),
    repeating-linear-gradient(112deg, rgba(150,112,64,.05) 0 2px, transparent 2px 8px);
  overflow-y:auto;
}
.title-inner{
  width:100%; max-width:420px; margin:auto;
  display:flex; flex-direction:column; align-items:center; gap:9px; text-align:center;
}
.brand-chip{
  font-size:11.5px; font-weight:800; letter-spacing:.01em; color:#8a5a2b;
  padding:5px 12px; border-radius:99px; background:rgba(255,250,238,.88); border:1.5px solid #d6b888;
}
.ver-chip{
  font-size:11.5px; font-weight:800; letter-spacing:.01em; color:#fff;
  padding:4px 12px 4px; border-radius:99px; margin-top:-4px;
  background:linear-gradient(180deg,#e28a2b,#c9661a); box-shadow:0 2px 0 rgba(130,70,15,.4), 0 4px 10px rgba(180,100,30,.25);
}
.ver-chip b{ font-weight:900; letter-spacing:.02em; }
.title-faces{ display:flex; justify-content:center; align-items:flex-end; height:66px; margin-top:1px; }
.title-faces img{
  width:50px; height:50px; object-fit:contain; margin:0 -3px;
  filter:drop-shadow(0 4px 4px rgba(110,75,35,.3));
  animation:faceFloat 2.6s ease-in-out infinite alternate;
}
.title-faces img:nth-child(2n){ animation-delay:-.9s; }
.title-faces img:nth-child(3n){ animation-delay:-1.6s; }
@keyframes faceFloat{ from{ transform:translateY(0) rotate(-3deg); } to{ transform:translateY(-5px) rotate(3deg); } }
.title-main{
  margin:0; font-family:"Nanum Myeongjo","Noto Serif KR","AppleMyungjo","Batang",Georgia,serif;
  font-size:44px; line-height:1.05; font-weight:900; letter-spacing:-.025em; color:#6b3b14;
  text-shadow:0 2px 0 #fff8e8, 0 5px 10px rgba(120,70,20,.26);
}
.title-sub{ margin:0; font-size:13px; line-height:1.5; color:var(--ink-soft); font-weight:700; }

.stage-select{ display:grid; grid-template-columns:repeat(3,1fr); gap:7px; width:100%; margin-top:2px; }
.stage-card{
  position:relative; padding:8px 4px 7px; cursor:pointer;
  border-radius:17px; border:2px solid #d3b587;
  background:linear-gradient(180deg,#fffcf4,#f4e6cb);
  box-shadow:0 3px 0 rgba(195,154,99,.55);
  display:flex; flex-direction:column; align-items:center; gap:1px;
  transition:transform .12s, box-shadow .12s, border-color .12s, background .12s;
}
.stage-card.sel{
  border-color:#e28a2b; background:linear-gradient(180deg,#fff7de,#ffe6ae);
  box-shadow:0 0 0 2px #ffcf6e, 0 4px 0 #d99a3d, 0 6px 14px rgba(200,130,40,.3);
  transform:translateY(-2px);
}
.sc-no{ font-size:10.5px; font-weight:900; color:#b4551e; letter-spacing:.02em; }
.sc-name{ font-size:17px; font-weight:900; color:#5a3312; line-height:1.15; }
.sc-meta{ font-size:10px; line-height:1.22; color:var(--ink-soft); font-weight:700; white-space:nowrap; }
.sc-best{ margin-top:2px; font-size:10px; font-weight:800; color:#2f8a5c; min-height:13px; white-space:nowrap; }
.sc-best.none{ color:#a8917a; }

.guide{
  list-style:none; margin:2px 0 0; padding:9px 12px; width:100%;
  border-radius:16px; background:rgba(255,250,238,.76); border:1.5px dashed #cfae7c;
  display:flex; flex-direction:column; gap:5px; text-align:left;
}
.guide li{ display:flex; gap:8px; align-items:flex-start; font-size:12px; line-height:1.42; color:#5d4329; font-weight:600; }
.guide .g-ic{
  flex:none; width:17px; height:17px; margin-top:1px; border-radius:50%;
  background:#e9b45c; color:#fff; font-size:10.5px; font-weight:900;
  display:flex; align-items:center; justify-content:center;
}
.guide b{ color:#a04a15; }

.start-btn{
  width:100%; height:60px; margin-top:2px; cursor:pointer;
  border:none; border-radius:22px;
  background:linear-gradient(180deg,#ffc65c 0%, #f79a2e 55%, #e8801a 100%);
  color:#fff; font-size:22px; font-weight:900; letter-spacing:.01em;
  box-shadow:0 5px 0 #b85f10, 0 10px 18px rgba(190,110,25,.4), inset 0 2px 0 rgba(255,255,255,.55);
  display:flex; align-items:center; justify-content:center; gap:10px;
  text-shadow:0 2px 2px rgba(140,70,10,.45);
  pointer-events:auto; position:relative; z-index:3; touch-action:manipulation;
  animation:startGlow 1.9s ease-in-out infinite;
}
.start-btn:active{ transform:translateY(3px); box-shadow:0 2px 0 #b85f10, 0 4px 10px rgba(190,110,25,.4); }
.start-btn svg{ width:24px; height:24px; fill:#fff; filter:drop-shadow(0 1px 1px rgba(140,70,10,.5)); }
@keyframes startGlow{ 0%,100%{ filter:brightness(1); } 50%{ filter:brightness(1.08); } }
.title-foot{ margin:0; font-size:10.5px; color:#8a6c4a; font-weight:700; }

/* 일시정지 */
.pause-overlay{ background:rgba(60,40,20,.55); -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px); }
.pause-card, .result-card{
  width:100%; max-width:372px; padding:18px 16px 16px;
  border-radius:26px; border:2px solid #d3b587;
  background:linear-gradient(180deg,#fffaf0,#f5e7cc);
  box-shadow:0 14px 40px rgba(30,18,6,.45), inset 0 0 0 4px rgba(255,255,255,.5);
  display:flex; flex-direction:column; gap:10px;
  animation:cardIn .3s cubic-bezier(.2,.9,.3,1.12);
}
@keyframes cardIn{ from{ transform:scale(.86) translateY(14px); opacity:0; } to{ transform:none; opacity:1; } }
.pause-card{ text-align:center; align-items:stretch; }
.pause-ico{ font-size:34px; line-height:1; margin:2px auto -4px; }
.pause-card h2{ margin:0; font-size:22px; font-weight:900; color:#5a3312; }
.pause-card p{ margin:0 0 4px; font-size:12.5px; color:var(--ink-soft); font-weight:700; }

.result-overlay{ background:rgba(56,37,18,.58); -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px); }
.result-head{ display:flex; align-items:center; gap:12px; }
.stamp{
  flex:none; width:78px; height:78px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  font-family:Georgia,"Nanum Myeongjo",serif; font-size:47px; font-weight:900; color:#fff;
  border:4px solid rgba(255,255,255,.78);
  box-shadow:0 4px 10px rgba(0,0,0,.25), inset 0 0 0 3px rgba(0,0,0,.08);
  transform:rotate(-8deg);
  animation:stampIn .46s cubic-bezier(.2,.8,.3,1.3) .08s both;
}
@keyframes stampIn{
  0%{ transform:rotate(-32deg) scale(2.5); opacity:0; }
  70%{ transform:rotate(-8deg) scale(.92); opacity:1; }
  100%{ transform:rotate(-8deg) scale(1); opacity:1; }
}
.stamp.rank-s{ background:radial-gradient(circle at 35% 28%,#ffdf7a,#e2921a); }
.stamp.rank-a{ background:radial-gradient(circle at 35% 28%,#ff9f7a,#d94f2a); }
.stamp.rank-b{ background:radial-gradient(circle at 35% 28%,#8fd3a8,#358f5f); }
.stamp.rank-c{ background:radial-gradient(circle at 35% 28%,#9bb8d8,#4d6f96); }
.stamp.rank-d{ background:radial-gradient(circle at 35% 28%,#b9a89a,#7a6252); }
.result-titles{ min-width:0; text-align:left; }
.result-kicker{ font-size:11.5px; font-weight:900; color:#b4551e; letter-spacing:.03em; }
.result-titles h2{ margin:2px 0; font-size:20px; font-weight:900; color:#5a3312; letter-spacing:-.02em; line-height:1.16; }
.rank-cond{ font-size:10.5px; color:var(--ink-soft); font-weight:700; line-height:1.35; }
.result-score{
  display:flex; align-items:baseline; gap:8px; padding:7px 12px;
  border-radius:14px; background:rgba(255,255,255,.62); border:1.5px solid #e0c79c;
}
.rs-cap{ font-size:12px; font-weight:800; color:var(--ink-soft); }
#finalScore{ font-size:31px; font-weight:900; color:#a04a15; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
.best-badge{
  margin-left:auto; font-size:10.5px; font-weight:900; color:#fff;
  background:#e07b2a; padding:4px 8px; border-radius:99px;
  animation:badgePop .4s .45s both;
}
@keyframes badgePop{ from{ transform:scale(.4); opacity:0; } to{ transform:scale(1); opacity:1; } }
.result-stats{ display:grid; grid-template-columns:repeat(4,1fr); gap:5px; margin:0; }
.result-stats > div{ background:rgba(255,255,255,.58); border-radius:12px; padding:5px 2px; text-align:center; border:1px solid #e6d1ac; }
.result-stats dt{ font-size:9.5px; color:var(--ink-soft); font-weight:800; }
.result-stats dd{ margin:1px 0 0; font-size:14px; font-weight:900; color:#5a3312; font-variant-numeric:tabular-nums; }
.result-breakdown{ font-size:11.5px; color:var(--ink-soft); font-weight:700; text-align:center; }
.result-best{ margin:0; min-height:15px; font-size:11.5px; font-weight:800; color:#2f8a5c; text-align:center; }

.btn{
  width:100%; height:48px; padding:0 10px; cursor:pointer;
  border-radius:16px; border:2px solid #c9a877;
  background:linear-gradient(180deg,#fffbf1,#f3e3c4); color:var(--ink);
  font-size:15px; font-weight:900;
  box-shadow:0 3px 0 #c39a63, 0 4px 8px rgba(90,60,25,.16);
  display:flex; align-items:center; justify-content:center; gap:6px;
  position:relative; z-index:2;
}
.btn:active{ transform:translateY(2px); box-shadow:0 1px 0 #c39a63; }
.btn.primary{
  height:52px; font-size:17px; color:#fff; border-color:#d67e1a;
  background:linear-gradient(180deg,#ffc65c,#f08a1e);
  box-shadow:0 4px 0 #b85f10, 0 6px 12px rgba(190,110,25,.35);
  text-shadow:0 1px 2px rgba(140,70,10,.5);
}
.btn.ghost{ background:rgba(255,255,255,.35); border-style:dashed; box-shadow:none; color:var(--ink-soft); font-size:13.5px; }
.result-actions{ display:flex; flex-direction:column; gap:8px; margin-top:2px; }
.ra-row{ display:flex; gap:8px; }
.ra-row .btn{ flex:1; height:44px; font-size:13.5px; }
.ra-row .btn.primary{ height:52px; font-size:17px; }

/* ===================== RESPONSIVE ===================== */
@media (max-height: 720px){
  .title-main{ font-size:37px; }
  .title-faces{ height:52px; }
  .title-faces img{ width:40px; height:40px; }
  .title-inner{ gap:6px; }
  .guide li{ font-size:11px; }
  .guide{ padding:7px 10px; }
  .start-btn{ height:52px; font-size:20px; }
  .stage-card{ padding:6px 3px 5px; }
  .sc-name{ font-size:15px; }
  .title-sub{ font-size:12px; }
  .ctrl-btn{ height:50px; }
}
@media (max-height: 620px){
  .title-faces{ display:none; }
  .guide{ display:none; }
}
@media (prefers-reduced-motion: reduce){
  .title-faces img, .start-btn, .tile.hint{ animation:none; }
  .tile.pop{ animation-duration:.02s; }
  .tile.wrong{ animation-duration:.2s; }
  .time-val.crit, .time-track.crit{ animation:none; }
  .stamp{ animation-duration:.02s; }
  .float-txt{ animation-duration:.4s; }
}

/* ===== v4.10 본편 통합(Shadow DOM) 보정 ===== */
:host{ display:block; width:100%; height:100%; }
.nj-root{ position:relative; width:100%; height:100%; }
#app{ height:100% !important; min-height:0; }
.stamp.rank-f{ background:radial-gradient(circle at 35% 28%,#cdbcae,#6b5344); }
.title-grade{ width:100%; padding:7px 10px; border-radius:12px; background:rgba(255,250,238,.94); border:1.5px solid #d9b784; box-shadow:0 2px 0 rgba(195,154,99,.3); font-size:11px; font-weight:800; color:#6b4520; line-height:1.42; text-align:center; word-break:keep-all; }
.title-grade .rc-line{ font-weight:900; color:#8a3a0c; }
.sched-stage-note{ width:100%; padding:9px 12px; border-radius:14px; background:linear-gradient(180deg,#fff7de,#ffe6ae); border:2px solid #e6b567; box-shadow:0 3px 0 rgba(195,154,99,.45); font-size:13px; font-weight:900; color:#6b3b14; }
.result-compare{ padding:8px 10px; border-radius:12px; background:#fff6e2; border:1.5px solid #e2c28f; font-size:10.5px; font-weight:800; color:#5a3a1a; line-height:1.5; text-align:left; word-break:keep-all; }
.result-compare small{ display:block; margin-top:4px; font-weight:700; color:#8a6a48; font-size:9.5px; line-height:1.45; }

/* ===== v4.10.1 한 화면 고정(100dvh) — 시작/결과 화면 ===== */
.title-overlay, .result-overlay{
  position:absolute; inset:0; z-index:30; display:flex; flex-direction:column;
  align-items:stretch; justify-content:flex-start;
  padding:0; height:100%; max-height:100dvh; overflow:hidden; box-sizing:border-box;
}
.title-inner{
  width:100%; max-width:420px; margin:0 auto; height:100%; max-height:100dvh;
  padding:calc(10px + env(safe-area-inset-top, 0px)) 14px 0;
  display:flex; flex-direction:column; align-items:stretch; justify-content:flex-start;
  gap:6px; overflow:hidden; text-align:center;
}
.title-head{ flex:0 0 auto; display:flex; flex-direction:column; align-items:center; gap:4px; width:100%; }
.title-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; align-items:center; gap:6px; width:100%; padding:2px 2px 6px;
}
.title-actions{
  flex:0 0 auto; width:100%; display:flex; flex-direction:column; align-items:center; gap:4px;
  padding:6px 0 max(10px, env(safe-area-inset-bottom, 10px));
  background:linear-gradient(180deg, rgba(240,224,194,0), rgba(240,224,194,.96) 26%);
}
.title-actions .start-btn{ margin-top:0; }
.title-actions .title-foot{ margin-top:0; }
.result-card{
  width:100%; max-width:372px; margin:auto; max-height:calc(100% - 12px); height:auto;
  padding:12px 14px 0; display:flex; flex-direction:column; gap:6px; overflow:hidden;
}
.result-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; gap:8px; width:100%; padding-bottom:2px;
}
.result-actions{
  flex:0 0 auto; margin-top:4px; gap:7px;
  padding:6px 0 max(12px, env(safe-area-inset-bottom, 12px));
  border-top:1px solid rgba(201,168,119,.35);
  background:linear-gradient(180deg, rgba(245,231,204,0), rgba(245,231,204,.98) 24%);
}
@media (max-height:700px){
  .title-inner{ padding-top:calc(6px + env(safe-area-inset-top, 0px)); gap:4px; }
  .title-head{ gap:2px; }
  .brand-chip, .ver-chip{ font-size:10.5px; padding:3px 10px; }
  .title-faces{ height:46px; } .title-faces img{ width:38px; height:38px; }
  .title-main{ font-size:36px; }
  .title-sub{ font-size:11.5px; line-height:1.35; }
  .stage-card{ padding:5px 3px 4px; } .sc-name{ font-size:14px; } .sc-meta{ font-size:9.5px; }
  .guide{ padding:6px 9px; gap:4px; } .guide li{ font-size:11px; line-height:1.34; }
  .start-btn{ height:52px; font-size:20px; }
  .result-card{ padding-top:8px; padding-left:12px; padding-right:12px; max-height:calc(100% - 8px); gap:4px; }
  .stamp{ width:60px; height:60px; font-size:36px; }
  .result-titles h2{ font-size:17px; }
  #finalScore{ font-size:26px; }
  .result-stats dd{ font-size:12.5px; }
  .btn.primary{ height:46px; font-size:16px; } .ra-row .btn{ height:40px; font-size:13px; }
  .result-scroll{ gap:6px; }
}
`;

const GAME_HTML = String.raw`<div id="app">

  <!-- ===== HUD ===== -->
  <header id="hud" class="hud hidden" aria-label="게임 정보">
    <div class="hud-top">
      <button id="pauseBtn" class="round-btn" type="button" aria-label="일시정지">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.4"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.4"/></svg>
      </button>
      <div class="stage-pill">
        <span class="stage-num" id="stageNo">1단계</span>
        <span class="stage-name" id="stageName">입문</span>
        <span class="ver-tag" aria-label="버전 3">v3</span>
      </div>
      <div class="score-pill">
        <span class="score-cap">점수</span>
        <strong id="scoreVal">0</strong>
      </div>
      <button id="muteBtn" class="round-btn" type="button" aria-label="소리 끄기" aria-pressed="false">
        <svg class="ico-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z"/><path d="M15.2 8.6a4.8 4.8 0 0 1 0 6.8M17.7 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <svg class="ico-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z"/><path d="M15.5 9.3l5 5.4M20.5 9.3l-5 5.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
      </button>
    </div>
    <div class="hud-bottom">
      <div class="time-box" id="timeBox">
        <div class="time-track" id="timeTrack" aria-hidden="true"><div class="time-fill" id="timeFill"></div></div>
        <span class="time-val" id="timeVal">2:30</span>
      </div>
      <div class="left-pill" aria-label="남은 짝"><strong id="leftVal">24</strong><span>쌍</span></div>
      <div class="combo-pill" id="comboPill" aria-label="콤보">
        <span class="combo-x" id="comboVal">×1</span>
        <div class="combo-track" aria-hidden="true"><div class="combo-fill" id="comboFill"></div></div>
      </div>
    </div>
  </header>

  <!-- ===== BOARD ===== -->
  <main id="boardArea" class="board-area">
    <div id="boardWrap" class="board-wrap">
      <div id="board" class="board" role="grid" aria-label="냥냥짝 패판"></div>
      <canvas id="fx" aria-hidden="true"></canvas>
    </div>
    <div id="toast" class="toast" role="status" aria-live="polite"></div>
  </main>

  <!-- ===== CONTROLS ===== -->
  <footer id="controls" class="controls hidden">
    <button id="hintBtn" class="ctrl-btn" type="button" aria-label="힌트">
      <svg class="ctrl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a6.9 6.9 0 0 0-4.1 12.5c.6.5 1 1.2 1.1 2h6c.1-.8.5-1.5 1.1-2A6.9 6.9 0 0 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.6 20h4.8M10.4 22h3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
      <span>힌트</span>
    </button>
    <button id="shuffleBtn" class="ctrl-btn" type="button" aria-label="섞기">
      <svg class="ctrl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h3.2c4.6 0 6 9 10.6 9h3.2M17.3 13.3l3.4 3.2-3.4 3.2M3.5 16.5h3.2c1.9 0 3.2-1.4 4.4-3.2M13.3 9.9c1-1.3 2.3-2.4 4-2.4h3.2M17.3 4.3l3.4 3.2-3.4 3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>섞기 <em id="shuffleLeft">3</em></span>
    </button>
    <button id="restartBtn" class="ctrl-btn" type="button" aria-label="다시 하기">
      <svg class="ctrl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 4.4v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span>다시</span>
    </button>
  </footer>

  <!-- ===== TITLE OVERLAY ===== -->
  <section id="titleOverlay" class="overlay title-overlay" aria-label="시작 화면">
    <div class="title-inner">
      <div class="title-head">
        <div class="brand-chip">🐾 길냥이 메이커 · 수채화 퍼즐 미니게임</div>
        <div class="ver-chip"><b>v3</b> 박진감 사운드 · 손맛 강화</div>
        <div class="title-faces" aria-hidden="true">
          <img src="assets/minigames/nyangnyang_jjak/tiles/cheese.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/black.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/calico.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/tuxedo.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/white.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/tabby.webp" alt=""><img src="assets/minigames/nyangnyang_jjak/tiles/brown.webp" alt="">
        </div>
        <h1 class="title-main">냥냥짝</h1>
        <p class="title-sub" id="titleSub">수채화 길냥이·소품 24종 패를 잇는<br>한지 탁자 위 냥냥짝 퍼즐</p>
      </div>
      <div class="title-scroll" data-title-scroll="1">
      <div class="stage-select" id="stageSelect" role="radiogroup" aria-label="단계 선택">
        <button class="stage-card sel" type="button" data-stage="0" role="radio" aria-checked="true">
          <span class="sc-no">1단계</span><span class="sc-name">입문</span>
          <span class="sc-meta">6×8 · 48장<br>16종 · 3:00</span>
          <span class="sc-best none" data-best="1">미도전</span>
        </button>
        <button class="stage-card" type="button" data-stage="1" role="radio" aria-checked="false">
          <span class="sc-no">2단계</span><span class="sc-name">산책</span>
          <span class="sc-meta">6×10 · 60장<br>20종 · 4:00</span>
          <span class="sc-best none" data-best="2">미도전</span>
        </button>
        <button class="stage-card" type="button" data-stage="2" role="radio" aria-checked="false">
          <span class="sc-no">3단계</span><span class="sc-name">도전</span>
          <span class="sc-meta">8×10 · 80장<br>24종 · 5:00</span>
          <span class="sc-best none" data-best="3">미도전</span>
        </button>
      </div>
      <div id="schedStageNote" class="sched-stage-note hidden">1단계 입문 · 6×8 48장 · 16종 패 · 3:00</div>

      <ul class="guide">
        <li><span class="g-ic">①</span><span>같은 패 두 장을 <b>선이 2번 이하로 꺾이는 길</b>로 이어 주세요 (바깥 테두리 통로도 OK)</span></li>
        <li><span class="g-ic">②</span><span id="guideTypeLi">패는 <b>24종</b> — 대부분 <b>딱 2장뿐</b>! 빠르게 이으면 <b>콤보</b>·점수 쑥쑥</span></li>
        <li><span class="g-ic">③</span><span>막히면 <b>자동으로 섞여요</b> · 시간 안에 다 지우면 <b>S~F 등급</b> 판정</span></li>
      </ul>

      <div id="gradeTableLine" class="title-grade" data-grade-table="1" hidden></div>
      </div>
      <div class="title-actions" data-title-actions="1">
        <button id="startBtn" class="start-btn" type="button">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4l12-7.2-12-7.2z"/></svg>
          게임 시작
        </button>
        <p class="title-foot" id="titleFoot">고양이 7품종 + 소품 17종 = 24종 패 · 한 손 터치용 세로 화면</p>
      </div>
    </div>
  </section>

  <!-- ===== PAUSE OVERLAY ===== -->
  <section id="pauseOverlay" class="overlay pause-overlay hidden" aria-label="일시정지">
    <div class="pause-card">
      <div class="pause-ico" aria-hidden="true">⏸</div>
      <h2>잠시 멈춤</h2>
      <p>시간이 멈춰 있어요. 천천히 쉬어 가세요 🐾</p>
      <button id="resumeBtn" class="btn primary" type="button">▶ 계속하기</button>
      <div class="ra-row">
        <button id="pauseRestartBtn" class="btn" type="button">↻ 다시 하기</button>
        <button id="pauseTitleBtn" class="btn ghost" type="button">단계 선택</button>
      </div>
    </div>
  </section>

  <!-- ===== RESULT OVERLAY ===== -->
  <section id="resultOverlay" class="overlay result-overlay hidden" aria-label="결과">
    <div class="result-card">
      <div class="result-scroll" data-result-scroll="1">
        <div class="result-head">
          <div class="stamp rank-s" id="rankStamp">S</div>
          <div class="result-titles">
            <span class="result-kicker" id="resultKicker">1단계 클리어!</span>
            <h2 id="rankTitle">전설의 냥냥짝 고양이!</h2>
            <div class="rank-cond" id="rankCond">남은 시간 40% 이상 · 힌트 1회 이하</div>
          </div>
        </div>
        <div class="result-score">
          <span class="rs-cap">총점</span><strong id="finalScore">0</strong>
          <span class="best-badge hidden" id="newBest">최고 기록 갱신!</span>
        </div>
        <dl class="result-stats">
          <div><dt>남은 시간</dt><dd id="rsTime">0:00</dd></div>
          <div><dt>최대 콤보</dt><dd id="rsCombo">×1</dd></div>
          <div><dt>힌트</dt><dd id="rsHint">0회</dd></div>
          <div><dt>섞기</dt><dd id="rsShuffle">0회</dd></div>
        </dl>
        <div class="result-breakdown" id="resultBreakdown">매칭 점수 0 + 시간 보너스 0</div>
        <p class="result-best" id="resultBest"></p>
        <div id="resultCompare" class="result-compare" data-result-compare="1" hidden></div>
      </div>
      <div class="result-actions" data-result-actions="1">
        <button id="confirmBtn" class="btn primary" type="button">✅ 정산하고 돌아가기</button>
        <button id="nextStageBtn" class="btn primary" type="button">다음 단계 ▶</button>
        <div class="ra-row">
          <button id="retryBtn" class="btn" type="button">↻ 다시 하기</button>
          <button id="toTitleBtn" class="btn ghost" type="button">단계 선택</button>
        </div>
      </div>
    </div>
  </section>

</div>`;

export function mount(container, mctx = {}) {
  const root = container.shadowRoot || container.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${GAME_CSS}</style><div class="nj-root">${GAME_HTML}</div>`;

  let __alive = true;
  let __finished = false;
  const __listeners = [];
  const winOn = (t, fn, o) => { window.addEventListener(t, fn, o); __listeners.push(() => window.removeEventListener(t, fn, o)); };
  const docOn = (t, fn, o) => { document.addEventListener(t, fn, o); __listeners.push(() => document.removeEventListener(t, fn, o)); };
  const finishGame = (payload) => { if (__finished) return; __finished = true; try { if (typeof mctx.done === 'function') mctx.done(payload); } catch (e) { /* 무시 */ } };
  container.dataset.v42Game = 'nyangnyang_jjak';
  container.dataset.v42Phase = 'boot';


  /* ======================= 데이터 ======================= */
  /* v2: 패 종류 24종 — 고양이 7품종 얼굴 + 기존 수채화 소품·먹이·사냥감·장난감·생활 소품 17종.
     모두 v2_rebuild/assets(또는 기존 assets_v2)의 실제 수채화 원본만 크롭·리사이즈 (덧그림 0). */
  const TYPES = [
    // ① 길냥이 7품종 (v1 그대로 — v2_rebuild sprites happy 머리 크롭)
    { id: 'cheese',    name: '치즈',    tint: '#E8912A', bg: '#FFE2B3', img: ASSET_BASE + 'tiles/cheese.webp' },
    { id: 'black',     name: '까망이',  tint: '#6E5BA8', bg: '#D8D0F2', img: ASSET_BASE + 'tiles/black.webp' },
    { id: 'calico',    name: '삼색이',  tint: '#DD6A4E', bg: '#FFD6C6', img: ASSET_BASE + 'tiles/calico.webp' },
    { id: 'tuxedo',    name: '턱시도',  tint: '#2D8C86', bg: '#C2E8E3', img: ASSET_BASE + 'tiles/tuxedo.webp' },
    { id: 'white',     name: '흰둥이',  tint: '#3E82C9', bg: '#D3E7FB', img: ASSET_BASE + 'tiles/white.webp' },
    { id: 'tabby',     name: '태비',    tint: '#6A8C35', bg: '#DCE9B9', img: ASSET_BASE + 'tiles/tabby.webp' },
    { id: 'brown',     name: '갈색',    tint: '#8A5426', bg: '#EAD0AE', img: ASSET_BASE + 'tiles/brown.webp' },
    // ② v1부터 있던 소품 4종
    { id: 'churu',     name: '츄르',    tint: '#D4447A', bg: '#FFDCE9', img: ASSET_BASE + 'tiles/churu.webp' },
    { id: 'lamp',      name: '한지등',  tint: '#B88714', bg: '#FFF0BF', img: ASSET_BASE + 'tiles/lamp.webp' },
    { id: 'crucian',   name: '붕어',    tint: '#3B7FA0', bg: '#D6EDF5', img: ASSET_BASE + 'tiles/crucian.webp' },
    { id: 'carp',      name: '황금잉어', tint: '#C97A12', bg: '#FFE6B8', img: ASSET_BASE + 'tiles/carp.webp' },
    // ③ v2 신규 — 사냥감·벌레·들짐승 (v2_rebuild minigames/hunt + azit_props)
    { id: 'sparrow',   name: '참새',    tint: '#8F7048', bg: '#F1E4D0', img: ASSET_BASE + 'tiles/sparrow.webp' },
    { id: 'mouse',     name: '쥐',      tint: '#8E6F78', bg: '#EFE1E4', img: ASSET_BASE + 'tiles/mouse.webp' },
    { id: 'grasshopper', name: '메뚜기', tint: '#4E8E2A', bg: '#E1F1C6', img: ASSET_BASE + 'tiles/grasshopper.webp' },
    { id: 'bug',       name: '풍뎅이',  tint: '#A62B2B', bg: '#F9D5D0', img: ASSET_BASE + 'tiles/bug.webp' },
    { id: 'toad',      name: '두꺼비',  tint: '#673A9E', bg: '#E5D3F6', img: ASSET_BASE + 'tiles/toad.webp' },
    { id: 'catgrass',  name: '캣그라스', tint: '#2F7D52', bg: '#D0EEDB', img: ASSET_BASE + 'tiles/catgrass.webp' },
    { id: 'cloudbed',  name: '구름방석', tint: '#C08B72', bg: '#FDEBDF', img: ASSET_BASE + 'tiles/cloudbed.webp' },
    // ④ v2 신규 — 장난감·생활 소품 (기존 assets_v2 아이템 수채화)
    { id: 'yarn',      name: '털실',    tint: '#B23A9A', bg: '#F6D6F0', img: ASSET_BASE + 'tiles/yarn.webp' },
    { id: 'umbrella',  name: '우산',    tint: '#3D66BC', bg: '#D7E1FA', img: ASSET_BASE + 'tiles/umbrella.webp' },
    { id: 'collar',    name: '목걸이',  tint: '#B53028', bg: '#FAD2CA', img: ASSET_BASE + 'tiles/collar.webp' },
    { id: 'box',       name: '종이박스', tint: '#9A6C37', bg: '#F2E1C5', img: ASSET_BASE + 'tiles/box.webp' },
    { id: 'blanket',   name: '담요',    tint: '#D2A51E', bg: '#FFF1C2', img: ASSET_BASE + 'tiles/blanket.webp' },
    { id: 'stove',     name: '난로',    tint: '#463D36', bg: '#E3D9CE', img: ASSET_BASE + 'tiles/stove.webp' },
  ];
  const TYPE_IX = {};
  TYPES.forEach((t, i) => { TYPE_IX[t.id] = i; });

  /* v2 난이도 곡선 — 같은 패는 최대 4장(2쌍). 신규 패는 대부분 딱 2장(1쌍)뿐! 같은 패 6장은 완전 제거.
     double: 4장(2쌍) / single: 2장(1쌍) — 단계마다 4장 패가 줄고 2장 패·종류 수가 늘어난다.
     초기 배치 조건: 인접(바로 붙은) 같은 패 ≤ maxAdjacent, 처음 이을 수 있는 쌍 minAvail~maxAvail, 100% 풀이보장. */
  const STAGES = [
    { no: 1, name: '입문', cols: 6, rows: 8,  time: 180, shuffleMax: 3, minAvail: 2, maxAvail: 5, maxAdjacent: 1,
      double: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu'],
      single: ['lamp', 'crucian', 'carp', 'sparrow', 'mouse', 'grasshopper', 'bug', 'toad'] },
    { no: 2, name: '산책', cols: 6, rows: 10, time: 240, shuffleMax: 3, minAvail: 2, maxAvail: 6, maxAdjacent: 1,
      double: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu', 'lamp', 'crucian'],
      single: ['carp', 'sparrow', 'mouse', 'grasshopper', 'bug', 'toad', 'catgrass', 'cloudbed', 'yarn', 'umbrella'] },
    { no: 3, name: '도전', cols: 8, rows: 10, time: 300, shuffleMax: 3, minAvail: 2, maxAvail: 7, maxAdjacent: 2,
      double: ['cheese', 'black', 'calico', 'tuxedo', 'white', 'tabby', 'brown', 'churu', 'lamp', 'crucian', 'carp', 'sparrow', 'mouse', 'grasshopper', 'bug', 'toad'],
      single: ['catgrass', 'cloudbed', 'yarn', 'umbrella', 'collar', 'box', 'blanket', 'stove'] },
  ];
  STAGES.forEach((st) => {
    st.types = st.double.concat(st.single);
    st.pairs = st.double.length * 2 + st.single.length;
    st.tiles = st.pairs * 2;
  });

  const COMBO_WINDOW = 5.0;   // 초 — v2: 패가 많아진 만큼 여유 있게 (v1 4.5 → 5.0) 이 안에 다음 매칭을 하면 콤보 유지
  const LS_PREFIX = 'catSichuan.v2.';   // v2 최고 기록·단계 선택은 v1 키(catSichuan.best / catSichuan.stage)와 분리
  const M = 14;               // boardWrap 여백(px) — v3: 굵은 빔·글로우가 보드 바깥에서 잘리지 않게 10→14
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

  /* ======================= 냥냥짝 규칙 엔진 ======================= */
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

  const SOLUTIONS = new WeakMap();   // 검증된 제거 순서(풀이 증명) — 보드 배열 객체 → [{a,b}, ...]

  /** 그리디로 실제 한 쌍씩 지워 끝까지 비워 보며, 성공하면 제거 순서(풀이 증명)를 반환 · 실패 시 null */
  function greedySolve(grid, R, C, rng) {
    const g = grid.map((row) => row.slice());
    const seq = [];
    let n = 0;
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (g[r][c] !== -1) n++;
    let guard = 0;
    while (n > 0) {
      if (++guard > 5000) return null;
      const pr = findAnyPair(g, R, C, rng);
      if (!pr) return null;
      g[pr.a.r][pr.a.c] = -1; g[pr.b.r][pr.b.c] = -1;
      seq.push({ a: { r: pr.a.r, c: pr.a.c }, b: { r: pr.b.r, c: pr.b.c } });
      n -= 2;
    }
    return seq;
  }

  /** v2: 한 번의 무작위 그리디 순서에 기대지 않고 tries번 다른 순서로 완주를 시도한다
   *  (패가 24종으로 늘어나 한 순서로는 막힐 수 있어서 — 한 번이라도 끝까지 비우면 그 순서가 풀이 증명). */
  function findSolution(grid, R, C, rng, tries) {
    const k = tries || 1;
    for (let i = 0; i < k; i++) { const seq = greedySolve(grid, R, C, rng); if (seq) return seq; }
    return null;
  }
  function verifySolvable(grid, R, C, rng, tries) { return !!findSolution(grid, R, C, rng, tries); }

  /** selfTest 전용 — 제거 순서를 한 수씩 되짚어 '같은 종류 · findPath 경로 존재(≤2꺾임)'를 확인하고 전부 비워지는지 검증 */
  function validateSolution(grid, R, C, seq) {
    if (!seq) return false;
    const g = grid.map((row) => row.slice());
    let n = 0;
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) if (g[r][c] !== -1) n++;
    for (const st of seq) {
      if (!st || !st.a || !st.b) return false;
      const v = g[st.a.r] && g[st.a.r][st.a.c];
      if (v == null || v === -1 || v !== g[st.b.r][st.b.c]) return false;
      if (!findPath(g, R, C, st.a, st.b)) return false;
      g[st.a.r][st.a.c] = -1; g[st.b.r][st.b.c] = -1;
      n -= 2;
    }
    return n === 0;
  }

  /** v2: 단계 로스터대로 타일 목록 생성 — double(4장=2쌍) + single(2장=1쌍). 같은 패 6장 이상 없음 */
  function buildTileBag(stage) {
    const list = [];
    for (const id of stage.double) { const t = TYPE_IX[id]; list.push(t, t, t, t); }
    for (const id of stage.single) { const t = TYPE_IX[id]; list.push(t, t); }
    return list;
  }

  /** 바로 옆(상하좌우 인접)에 같은 패가 붙은 쌍의 수 — v2 난이도 검증용 */
  function countAdjacentPairs(grid, R, C) {
    let n = 0;
    for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) {
      const t = grid[r][c]; if (t === -1) continue;
      if (c < C && grid[r][c + 1] === t) n++;
      if (r < R && grid[r + 1][c] === t) n++;
    }
    return n;
  }

  /**
   * v2 보드 생성: 무작위 배치 중 아래 3조건을 모두 만족하는 첫 판을 채택.
   *  1) 바로 붙은 같은 패(인접 쌍) ≤ stage.maxAdjacent  (0~2쌍 이하)
   *  2) 처음 이을 수 있는 쌍 stage.minAvail ~ stage.maxAvail  (0쌍 교착 금지 · 너무 쉽지도 않게)
   *  3) 그리디 완주 검증(verifySolvable) 통과 — 100% 풀이 보장
   * 조건을 만족하는 판은 수백 번 중 몇 %라 넉넉히 시도하고, 그래도 없으면 풀이보장만으로 안전망 반환.
   */
  function generateGrid(stage, rng) {
    const R = stage.rows, C = stage.cols;
    const list = buildTileBag(stage);
    const ma = stage.maxAdjacent != null ? stage.maxAdjacent : 2;
    const lo = stage.minAvail != null ? stage.minAvail : 1;
    const hi = stage.maxAvail != null ? stage.maxAvail : 999;
    for (let attempt = 0; attempt < 1800; attempt++) {
      shuffleArr(list, rng);
      const g = emptyGrid(R, C);
      let k = 0;
      for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) g[r][c] = list[k++];
      if (countAdjacentPairs(g, R, C) > ma) continue;
      const avail = countAvailablePairs(g, R, C);
      if (avail < lo || avail > hi) continue;
      const sol = findSolution(g, R, C, rng, 4);
      if (sol) { SOLUTIONS.set(g, sol); return g; }
    }
    // 안전망: 엄격 조건을 못 찾는 드문 경우에도 풀이보장 + 최소 1쌍은 반드시 지킨다
    for (let attempt = 0; attempt < 600; attempt++) {
      shuffleArr(list, rng);
      const g = emptyGrid(R, C);
      let k = 0;
      for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) g[r][c] = list[k++];
      const sol = findSolution(g, R, C, rng, 4);
      if (sol && countAvailablePairs(g, R, C) >= 1) { SOLUTIONS.set(g, sol); return g; }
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
      const sol = findSolution(g, R, C, rng, 3);
      if (!sol) continue;
      SOLUTIONS.set(g, sol);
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

  /* ======================= 사운드 v3 (Web Audio 아케이드 펀치감 + 경쾌한 펜타토닉 BGM + 햅틱) ======================= */
  const HAPTIC = { tap: 6, match: 14, combo3: [15, 20, 25], error: 18, clear: [25, 30, 25, 45] };
  const hapticLog = [];
  /** navigator.vibrate 안전 래퍼 — 미지원/예외 환경에서는 조용히 no-op, 호출 기록은 QA용 로그로 남김 */
  function safeVibrate(pattern, nav, noLog) {
    const n = nav || (typeof navigator !== 'undefined' ? navigator : null);
    let ok = false;
    try { if (n && typeof n.vibrate === 'function') ok = n.vibrate(pattern) !== false; } catch (e) { ok = false; }
    if (!noLog) { hapticLog.push({ p: Array.isArray(pattern) ? pattern.slice() : pattern, ok }); if (hapticLog.length > 60) hapticLog.shift(); }
    return ok;
  }
  const DANGER_TIME = 30;           // 초 — 남은 시간 ≤30초: 시간 경고 맥박 + BGM 템포 업 + 긴장 째깍
  const VERSION = 'v3';
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /* BGM: C 펜타토닉(C D E G A) 32스텝 = 4마디 8분음표 루프(0 = 쉼). 경쾌한 동양풍 마림바 + 피치카토 베이스 + 가벼운 퍼커션 */
  const BGM_MEL = [
    76, 0, 74, 72, 69, 0, 72, 74,   76, 0, 79, 76, 74, 0, 72, 0,
    69, 0, 72, 74, 76, 0, 74, 72,   69, 72, 69, 67, 69, 0, 0, 0,
  ];
  const BGM_BASS = [
    48, 0, 0, 0, 55, 0, 0, 0,   45, 0, 0, 0, 52, 0, 0, 0,
    48, 0, 0, 0, 55, 0, 0, 0,   43, 0, 0, 0, 50, 0, 0, 0,
  ];
  const BGM_BASE_BPM = 112, BGM_HURRY_BPM = 150, BGM_STEPS = 32;

  const Sound = (() => {
    let ctx = null, master = null, comp = null, muted = false, errors = 0;
    let bgmOn = false, bgmTimer = null, bgmStep = 0, bgmNext = 0, bgmEnergy = 'normal', bgmScheduled = 0;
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
        comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 6;
        comp.attack.value = 0.003; comp.release.value = 0.16;
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.9;
        master.connect(comp); comp.connect(ctx.destination);
      } catch (e) { errors++; ctx = null; }
      return ctx;
    }
    function unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') {
        try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { errors++; }
      }
    }
    function setMuted(m) {
      muted = !!m;
      if (master && ctx) {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.012);
        } catch (e) { errors++; }
      }
    }
    function tone(freq, opt) {
      const c = ensure(); if (!c || muted) return;
      const o = opt || {};
      const t0 = o.at != null ? o.at : c.currentTime + (o.t || 0);
      const dur = o.dur || 0.15, type = o.type || 'sine', gain = o.gain == null ? 0.15 : o.gain;
      const atk = Math.max(0.001, Math.min(o.attack != null ? o.attack : 0.006, dur * 0.5));
      try {
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, freq), t0);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0003, gain), t0 + atk);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(master);
        osc.start(t0); osc.stop(t0 + dur + 0.06);
      } catch (e) { errors++; }
    }
    function noise(opt) {
      const c = ensure(); if (!c || muted) return;
      const o = opt || {};
      const t0 = o.at != null ? o.at : c.currentTime + (o.t || 0);
      const dur = o.dur || 0.05, gain = o.gain == null ? 0.08 : o.gain;
      try {
        const n = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, n, c.sampleRate);
        const d = buf.getChannelData(0);
        const pw = o.pow || 1.5;
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, pw);
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = o.type || 'bandpass';
        f.frequency.setValueAtTime(Math.max(40, o.freq || 2400), t0);
        if (o.toFreq) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.toFreq), t0 + dur);
        f.Q.value = o.q == null ? 0.9 : o.q;
        const g = c.createGain();
        g.gain.setValueAtTime(gain, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(f); f.connect(g); g.connect(master);
        src.start(t0); src.stop(t0 + dur + 0.02);
      } catch (e) { errors++; }
    }
    /** 저음 킥 펀치: 사인 스윕 165→46Hz + 짧은 로우 노이즈 타격 */
    function kick(opt) {
      const o = opt || {};
      const g = o.gain == null ? 0.42 : o.gain;
      tone(o.from || 168, { at: o.at, t: o.t || 0, dur: o.dur || 0.17, type: 'sine', gain: g, to: o.to || 46, attack: 0.002 });
      noise({ at: o.at, t: o.t || 0, dur: 0.035, gain: g * 0.32, type: 'lowpass', freq: 900, pow: 2 });
    }
    /** 반짝이 스윕: 빠르게 상승하는 고음 사인 + 하이패스 노이즈 샤인 */
    function sweep(t, dur, n, gain, base) {
      const b = base || 1568;
      for (let k = 0; k < n; k++) {
        const f = b * Math.pow(2, (k / n) * 1.7);
        tone(f, { t: t + (k / n) * dur, dur: 0.13, type: 'sine', gain: gain || 0.05, attack: 0.002 });
      }
      noise({ t, dur: dur + 0.1, gain: (gain || 0.05) * 0.7, type: 'highpass', freq: 5200, toFreq: 9500, pow: 1.1 });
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
    // 맑고 탄탄한 나무 마작패 '탁!'
    function sfxTap() {
      const p = 1 + (Math.random() - 0.5) * 0.08;
      noise({ dur: 0.028, gain: 0.15, type: 'bandpass', freq: 2300 * p, q: 1.5, pow: 2.2 });
      tone(620 * p, { dur: 0.055, type: 'triangle', gain: 0.16, to: 430 * p, attack: 0.002 });
      tone(1240 * p, { dur: 0.016, type: 'square', gain: 0.035, attack: 0.001 });
      noise({ dur: 0.06, gain: 0.05, type: 'lowpass', freq: 420, pow: 2 });
    }
    function sfxSelect() {
      sfxTap();
      tone(880, { t: 0.01, dur: 0.1, type: 'triangle', gain: 0.1, attack: 0.003 });
      tone(1318.5, { t: 0.02, dur: 0.12, type: 'sine', gain: 0.06, attack: 0.003 });
    }
    function sfxDeselect() {
      tone(430, { dur: 0.06, type: 'triangle', gain: 0.08, to: 280 });
      noise({ dur: 0.045, gain: 0.06, type: 'bandpass', freq: 1300, q: 1.2, pow: 2 });
    }
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093, 2349.3]; // C5→D7 펜타토닉 ×1~×12
    function sfxMatch(combo) {
      const cb = Math.max(1, combo | 0);
      const i = Math.min(cb - 1, PENTA.length - 1);
      const f = PENTA[i];
      kick({ gain: 0.42 });                                                           // 저음 킥 펀치
      noise({ dur: 0.045, gain: 0.14, type: 'highpass', freq: 2800, pow: 2 });        // 스냅
      tone(f, { dur: 0.22, type: 'triangle', gain: 0.19, attack: 0.004 });            // 맑은 타격음(콤보마다 상승)
      tone(f * 2, { t: 0.03, dur: 0.3, type: 'sine', gain: 0.1, attack: 0.004 });     // 띠링
      tone(f * 1.5, { t: 0.02, dur: 0.16, type: 'sine', gain: 0.06, attack: 0.003 });
      tone(f * 3, { t: 0.02, dur: 0.22, type: 'sine', gain: 0.045, attack: 0.004 });  // 반짝 지글
      if (cb >= 2) {
        const f2 = PENTA[Math.min(i + 1, PENTA.length - 1)];
        tone(f2, { t: 0.085, dur: 0.2, type: 'triangle', gain: 0.12, attack: 0.004 });
        tone(f2 * 2, { t: 0.085, dur: 0.22, type: 'sine', gain: 0.06, attack: 0.004 });
      }
      if (cb >= 3) {                                                                  // 콤보 3↑: 추가 화음 차임 + 반짝이 스윕
        [1, 1.25, 1.5, 2].forEach((r, k) => tone(f * r, { t: 0.12 + k * 0.012, dur: 0.36, type: 'sine', gain: 0.055, attack: 0.006 }));
        sweep(0.13, 0.42, 6, 0.048);
      }
      if (cb >= 5) {                                                                  // 콤보 5↑: 한 겹 더 화려하게
        const f5 = PENTA[Math.min(i + 2, PENTA.length - 1)];
        [1, 1.5, 2, 2.5].forEach((r, k) => tone(f5 * r, { t: 0.2 + k * 0.01, dur: 0.42, type: 'triangle', gain: 0.06, attack: 0.006 }));
        sweep(0.2, 0.5, 9, 0.056, f5 * 2);
        kick({ t: 0.16, gain: 0.26, from: 130 });
      }
    }
    // 묵직하고 짧은 뚝/버저 튕김음 (안 이어짐)
    function sfxError() {
      tone(190, { dur: 0.12, type: 'sawtooth', gain: 0.14, to: 120, attack: 0.003 });
      tone(95, { dur: 0.13, type: 'square', gain: 0.08, to: 80, attack: 0.003 });
      noise({ dur: 0.06, gain: 0.1, type: 'lowpass', freq: 380, pow: 2 });
      tone(300, { t: 0.07, dur: 0.09, type: 'triangle', gain: 0.05, to: 160, attack: 0.002 });
    }
    function sfxHint() {
      tone(1318.5, { dur: 0.1, gain: 0.11, type: 'sine' });
      tone(1760, { t: 0.08, dur: 0.14, gain: 0.11, type: 'sine' });
      tone(2637, { t: 0.14, dur: 0.16, gain: 0.05, type: 'sine' });
      noise({ t: 0.02, dur: 0.16, gain: 0.03, type: 'highpass', freq: 6000 });
    }
    function sfxShuffle() {
      noise({ dur: 0.3, gain: 0.09, type: 'bandpass', freq: 600, toFreq: 3000, q: 1.1, pow: 1.1 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone(f, { t: 0.05 + k * 0.055, dur: 0.13, type: 'triangle', gain: 0.1, attack: 0.003 }));
      for (let k = 0; k < 4; k++) noise({ t: 0.03 + k * 0.07, dur: 0.022, gain: 0.07, type: 'bandpass', freq: 1900, q: 1.5, pow: 2 });
    }
    function sfxStart() {
      kick({ gain: 0.3 });
      [392, 523.25, 659.25, 783.99].forEach((f, k) => tone(f, { t: 0.02 + k * 0.075, dur: 0.18, type: 'triangle', gain: 0.13, attack: 0.003 }));
      tone(1567.98, { t: 0.26, dur: 0.24, type: 'sine', gain: 0.07 });
      noise({ t: 0.26, dur: 0.22, gain: 0.04, type: 'highpass', freq: 6000 });
    }
    // 화려한 팡파레: 상승 펜타토닉 런 + 최종 화음 + 반짝이 스윕
    function sfxClear() {
      kick({ gain: 0.4 });
      [523.25, 659.25, 783.99, 880, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
        tone(f, { t: i * 0.075, dur: 0.28, type: 'triangle', gain: 0.16, attack: 0.004 });
        tone(f * 2, { t: i * 0.075, dur: 0.22, type: 'sine', gain: 0.06, attack: 0.004 });
      });
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => tone(f, { t: 0.62 + k * 0.015, dur: 0.9, type: 'triangle', gain: 0.11, attack: 0.008 }));
      kick({ t: 0.6, gain: 0.34 });
      sweep(0.5, 0.62, 10, 0.05, 1568);
      noise({ t: 0.62, dur: 0.5, gain: 0.05, type: 'highpass', freq: 6500, pow: 1 });
      voice('purr', 0.5);
      setTimeout(() => voice('kitten', 0.4), 300);
    }
    // 시간 초과: 긴장감 있는 종료음
    function sfxFail() {
      tone(440, { dur: 0.3, gain: 0.13, type: 'triangle', to: 196 });
      tone(330, { t: 0.18, dur: 0.42, gain: 0.1, type: 'triangle', to: 150 });
      tone(110, { t: 0.1, dur: 0.6, gain: 0.16, type: 'sine', to: 55 });
      noise({ t: 0.05, dur: 0.5, gain: 0.05, type: 'lowpass', freq: 600, toFreq: 150, pow: 1 });
      voice('grumble', 0.4);
    }
    function sfxNewBest() {
      kick({ gain: 0.24 });
      [783.99, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, { t: i * 0.075, dur: 0.24, gain: 0.1, type: 'triangle', attack: 0.003 }));
      sweep(0.1, 0.4, 7, 0.045, 1568);
      voice('meow', 0.4);
    }

    /* ---- 경쾌한 동양풍 펜타토닉 BGM 루프 (마림바 + 피치카토 + 가벼운 퍼커션) ---- */
    function marimba(f, at, gain, dur) {
      tone(f, { at, dur: dur || 0.26, type: 'sine', gain: gain || 0.06, attack: 0.004 });
      tone(f * 4, { at, dur: 0.05, type: 'sine', gain: (gain || 0.06) * 0.28, attack: 0.002 });
      tone(f * 2, { at, dur: 0.09, type: 'triangle', gain: (gain || 0.06) * 0.2, attack: 0.002 });
    }
    function pizz(f, at, gain) {
      tone(f, { at, dur: 0.2, type: 'triangle', gain: gain || 0.075, attack: 0.004 });
      tone(f * 2, { at, dur: 0.07, type: 'sawtooth', gain: (gain || 0.075) * 0.12, attack: 0.002 });
    }
    function taiko(at, gain) {
      tone(104, { at, dur: 0.12, type: 'sine', gain: gain || 0.09, to: 56, attack: 0.002 });
      noise({ at, dur: 0.03, gain: (gain || 0.09) * 0.4, type: 'lowpass', freq: 500, pow: 2 });
    }
    function woodblock(at, gain) {
      tone(1040, { at, dur: 0.035, type: 'triangle', gain: gain || 0.045, attack: 0.001 });
      noise({ at, dur: 0.02, gain: (gain || 0.045) * 0.5, type: 'bandpass', freq: 3200, q: 1.4, pow: 2 });
    }
    function shaker(at, gain) {
      noise({ at, dur: 0.026, gain: gain || 0.02, type: 'highpass', freq: 6000, pow: 1.4 });
    }
    function bgmStepDur() { return 60 / (bgmEnergy === 'hurry' ? BGM_HURRY_BPM : BGM_BASE_BPM) / 2; }
    function playBgmStep(step, at) {
      const m = BGM_MEL[step], b = BGM_BASS[step];
      if (m) marimba(midi(m), at, 0.062, 0.26);
      if (b) pizz(midi(b), at, 0.075);
      const s8 = step % 8;
      if (s8 === 0 || s8 === 4) taiko(at, 0.085);
      if (s8 === 2 || s8 === 6) woodblock(at, 0.04);
      if (s8 % 2 === 1) shaker(at, 0.02);
      if (s8 === 0 && m) marimba(midi(m - 12), at, 0.035, 0.3);
      if (bgmEnergy === 'hurry') {
        // 긴장 째깍: 8분음표마다 또각또각 시계 소리 + 셰이커 강화
        tone(step % 2 === 0 ? 1760 : 1568, { at, dur: 0.022, type: 'square', gain: 0.045, attack: 0.001 });
        if (s8 % 4 === 0) shaker(at, 0.03);
      }
    }
    function bgmPump() {
      const c = ensure(); if (!c) return;
      if (!bgmOn || muted) return;
      const now = c.currentTime;
      if (c.state !== 'running') { if (bgmNext < now) bgmNext = now + 0.08; return; }
      if (bgmNext < now) bgmNext = now + 0.06;
      let guard = 0;
      while (bgmNext < now + 0.24 && guard++ < 12) {
        try { playBgmStep(bgmStep, bgmNext); bgmScheduled++; } catch (e) { errors++; }
        bgmNext += bgmStepDur();
        bgmStep = (bgmStep + 1) % BGM_STEPS;
      }
    }
    function bgmStart() {
      const c = ensure(); if (!c) return;
      bgmOn = true; bgmStep = 0; bgmNext = 0; bgmEnergy = 'normal';
      if (!bgmTimer) bgmTimer = setInterval(bgmPump, 60);
      bgmPump();
    }
    function bgmStop() {
      bgmOn = false;
      if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    }
    function setEnergy(e) { bgmEnergy = e === 'hurry' ? 'hurry' : 'normal'; }
    function audioStats() {
      return {
        ctxState: ctx ? ctx.state : 'none', errors, muted,
        bgm: { on: bgmOn, energy: bgmEnergy, step: bgmStep, scheduled: bgmScheduled, bpm: bgmEnergy === 'hurry' ? BGM_HURRY_BPM : BGM_BASE_BPM },
        haptics: hapticLog.length,
      };
    }

    return {
      dispose() {
        bgmStop();
        const before = audioStats();
        try { if (ctx && typeof ctx.close === 'function') ctx.close(); } catch (e) { errors++; }
        return Object.assign({ closed: true }, before, { ctxStateAfter: ctx ? ctx.state : 'none' });
      },
      unlock, setMuted, isMuted: () => muted, audioStats,
      bgmStart, bgmStop, setEnergy,
      tap: sfxTap, select: sfxSelect, deselect: sfxDeselect, error: sfxError,
      hint: sfxHint, shuffle: sfxShuffle, match: sfxMatch,
      start: sfxStart, clear: sfxClear, fail: sfxFail, newBest: sfxNewBest,
      meow(vol) { voice('meow', vol == null ? 0.34 : vol); },
      voice(name, vol) { voice(name, vol); },
    };
  })();

  /* ======================= DOM ======================= */
  const $ = (id) => root.getElementById(id);
  const app = $('app');
  const boardArea = $('boardArea'), boardWrap = $('boardWrap'), board = $('board'), fx = $('fx');
  const fxCtx = fx.getContext('2d');
  const toastEl = $('toast');
  const hud = $('hud'), controls = $('controls');
  const pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn');
  const stageNoEl = $('stageNo'), stageNameEl = $('stageName');
  const scoreEl = $('scoreVal'), timeFill = $('timeFill'), timeVal = $('timeVal');
  const timeBoxEl = root.querySelector('.time-box'), timeTrackEl = root.querySelector('.time-track');
  const leftVal = $('leftVal'), comboPill = $('comboPill'), comboVal = $('comboVal'), comboFill = $('comboFill');
  const hintBtn = $('hintBtn'), shuffleBtn = $('shuffleBtn'), restartBtn = $('restartBtn'), shuffleLeftEl = $('shuffleLeft');
  const titleOverlay = $('titleOverlay'), pauseOverlay = $('pauseOverlay'), resultOverlay = $('resultOverlay');
  const stageSelect = $('stageSelect'), startBtn = $('startBtn'), titleFoot = $('titleFoot');
  const resumeBtn = $('resumeBtn'), pauseRestartBtn = $('pauseRestartBtn'), pauseTitleBtn = $('pauseTitleBtn');
  const rankStamp = $('rankStamp'), resultKicker = $('resultKicker'), rankTitle = $('rankTitle'), rankCond = $('rankCond');
  const finalScore = $('finalScore'), newBest = $('newBest'), rsTime = $('rsTime'), rsCombo = $('rsCombo');
  const rsHint = $('rsHint'), rsShuffle = $('rsShuffle'), resultBreakdown = $('resultBreakdown'), resultBest = $('resultBest');
  const nextStageBtn = $('nextStageBtn'), retryBtn = $('retryBtn'), toTitleBtn = $('toTitleBtn');
  const gradeTableLine = $('gradeTableLine'), resultCompareEl = $('resultCompare'), confirmBtn = $('confirmBtn'), schedStageNote = $('schedStageNote');
  const SCHEDULE_MODE = !mctx.practice;
  const GRADES_JJAK = {
    S: { title: '전설의 냥냥짝 고양이! (120%)', pct: 120 },
    A: { title: '눈썰미 대장냥 (110%)', pct: 110 },
    B: { title: '산뜻한 승부였어요 (100%)', pct: 100 },
    C: { title: '아슬아슬 클리어! (90%)', pct: 90 },
    D: { title: '시간 초과… 한 번 더! (80%)', pct: 80 },
    F: { title: '시간 초과… 다시 도전! (60%)', pct: 60 },
  };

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
    // v3 손맛·압박
    pendingTap: null,         // 섞기 연출 중 버퍼링된 탭
    shakeT: 0, shakeMag: 0, shakeDur: 0,
    timeCrit: false, hurry: false, hurryAnnounced: false,
  };
  const G = { cell: 56, gap: 3, boardW: 0, boardH: 0, cols: 0, rows: 0, fxW: 0, fxH: 0 };
  let tileEls = [];          // [rows+2][cols+2]
  let toastTimer = null, hintTimer = null, clearTimer = null, stuckTimer = null;
  let lastSecText = -1;
  let best = LS.get(LS_PREFIX + 'best', {}) || {};
  let muted = (mctx.muted != null ? Boolean(mctx.muted) : Boolean(window.CM && window.CM.audio && window.CM.audio.muted)) || Number(mctx.sfxVolume == null ? 80 : mctx.sfxVolume) === 0;
  let selectedStage = clamp(LS.get(LS_PREFIX + 'stage', 0) | 0, 0, STAGES.length - 1);
  S.stageIndex = selectedStage;
  if (SCHEDULE_MODE) { selectedStage = 0; S.stageIndex = 0; }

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
      el.classList.remove('sel', 'hint', 'pop', 'gone', 'shake', 'wrong', 'swap');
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
    Sound.unlock();
    // 섞기 연출(340ms) 중 입력은 버리고 말고 버퍼에 담아 두었다가 잠금이 풀리는 첫 프레임에 바로 처리
    if (S.clock < S.swappingUntil) { S.pendingTap = { r, c }; return; }
    const t = S.grid[r][c];
    if (t === -1) return;
    clearHintHighlight();
    const sel = S.selected;
    if (!sel) {
      S.selected = { r, c }; setSel(r, c, true);
      Sound.select(); safeVibrate(HAPTIC.tap);
      return;
    }
    if (sel.r === r && sel.c === c) {
      setSel(sel.r, sel.c, false); S.selected = null; Sound.deselect();
      return;
    }
    if (S.grid[sel.r][sel.c] !== t) {
      // 다른 종류 → 새 타일로 선택 이동 (마작패 톡 + 짧은 진동)
      setSel(sel.r, sel.c, false);
      S.selected = { r, c }; setSel(r, c, true);
      Sound.select(); safeVibrate(HAPTIC.tap);
      return;
    }
    // 같은 종류: 매칭 연출 중에도 입력을 막지 않는 논블로킹 처리 (grid 는 즉시 갱신)
    const path = findPath(S.grid, S.rows, S.cols, sel, { r, c });
    if (!path) {
      wrongTile(sel.r, sel.c); wrongTile(r, c);
      Sound.error(); safeVibrate(HAPTIC.error);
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
  /** v3 오선택: 좌우로 부드럽게 흔들리며 붉은 테두리 번쩍 */
  function wrongTile(r, c) {
    const el = tileEls[r] && tileEls[r][c]; if (!el) return;
    el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong');
    setTimeout(() => el.classList.remove('wrong'), 480);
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
    if (S.combo >= 3) { safeVibrate(HAPTIC.combo3); shake(S.combo >= 5 ? 6 : 4, 0.26); }
    else safeVibrate(HAPTIC.match);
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
    if (S.particles.length > 620) return;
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
  /** v3 꽃잎 파티클 — 매칭 순간 시원하게 흩날림 */
  function addPetal(x, y, opt) {
    const o = opt || {};
    const cols = ['#ffd6e0', '#ffe9c2', '#ffc2cf', '#fff2d0', '#ffd9a8', '#fff7e6'];
    addParticle({
      kind: 'petal', x, y,
      vx: o.vx != null ? o.vx : (Math.random() - 0.5) * 130,
      vy: o.vy != null ? o.vy : -30 - Math.random() * 80,
      g: 190,
      life: o.life != null ? o.life : 0.6 + Math.random() * 0.35,
      max: 0, size: o.size != null ? o.size : 4.5 + Math.random() * 3.5,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 9,
      color: cols[(Math.random() * cols.length) | 0],
    });
  }
  /** v3 가변 화면 흔들림 — 콤보 3↑/5↑·클리어에서 보드가 가볍게 흔들림 */
  function shake(mag, time) {
    S.shakeMag = Math.max(S.shakeT > 0 ? S.shakeMag : 0, mag);
    S.shakeT = Math.max(S.shakeT, time || 0.26);
    S.shakeDur = Math.max(S.shakeDur || 0, time || 0.26);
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
    // v3 꿍임 코너 별 스파크: 경로가 꿍이는 자리마다 반짝 별이 팡
    for (let ci = 1; ci < pts.length - 1; ci++) {
      const cp = pts[ci];
      for (let k = 0; k < 3; k++) {
        const ang = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 110;
        addStar(cp.x, cp.y, { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 20, g: 120, life: 0.42 + Math.random() * 0.3, colors: ['#ffffff', '#fff3b0', '#ffd84d'], size: 5 + Math.random() * 5 });
      }
      addRing(cp.x, cp.y);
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
      for (let i = 0; i < 6 + Math.min(boost, 4); i++) addPetal(c.x, c.y);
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
        const dp = Math.min(1, p / 0.24);
        const e = 1 - Math.pow(1 - dp, 3);
        const alpha = p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38);
        const part = polyPartial(a.pts, Math.max(0.01, a.len * e));
        const pulse = 1 + 0.1 * Math.sin(p * Math.PI * 9);
        fxCtx.save();
        fxCtx.lineCap = 'round'; fxCtx.lineJoin = 'round'; fxCtx.globalAlpha = alpha;
        // v3 굵고 빛나는 금빛+흰색 코어 전류/광선 빔 (3중 레이어 + 맥박)
        fxCtx.shadowColor = 'rgba(255,190,60,0.98)'; fxCtx.shadowBlur = 24;
        fxCtx.strokeStyle = 'rgba(255,182,46,0.34)'; fxCtx.lineWidth = 19 * pulse; strokePoly(fxCtx, part);
        fxCtx.shadowBlur = 14;
        fxCtx.strokeStyle = 'rgba(255,206,72,0.94)'; fxCtx.lineWidth = 10.5 * pulse; strokePoly(fxCtx, part);
        fxCtx.shadowBlur = 0;
        fxCtx.strokeStyle = '#fffdf0'; fxCtx.lineWidth = 4.6; strokePoly(fxCtx, part);
        fxCtx.strokeStyle = 'rgba(255,255,255,0.95)'; fxCtx.lineWidth = 1.9; strokePoly(fxCtx, part);
        if (p < 0.78) {
          // 머리 헤드 글로우 + 코어 위를 달리는 전류 펄스 2개
          const head = part[part.length - 1];
          fxCtx.fillStyle = '#ffffff'; fxCtx.shadowColor = '#ffd257'; fxCtx.shadowBlur = 16;
          fxCtx.beginPath(); fxCtx.arc(head.x, head.y, 6.5 * pulse, 0, Math.PI * 2); fxCtx.fill();
          const tA = (p * 2.8) % 1, tB = (p * 2.8 + 0.5) % 1;
          for (const tt of [tA, tB]) {
            const q = pointAt(a.pts, a.len * e * tt);
            fxCtx.beginPath(); fxCtx.arc(q.x, q.y, 3.6, 0, Math.PI * 2); fxCtx.fill();
          }
        }
        // 꿍임 코너마다 번쩍이는 별 스파크 플래시
        if (p < 0.55 && a.pts.length > 2) {
          const cp = p / 0.55;
          const cAlpha = Math.max(0, 1 - cp);
          const grow = 1 - Math.pow(1 - cp, 2);
          for (let ci = 1; ci < a.pts.length - 1; ci++) {
            const c = a.pts[ci];
            fxCtx.save();
            fxCtx.translate(c.x, c.y);
            fxCtx.globalAlpha = alpha * cAlpha;
            fxCtx.shadowColor = '#ffd257'; fxCtx.shadowBlur = 18;
            fxCtx.fillStyle = '#ffe38a';
            fxCtx.rotate((p + ci) * 3.2);
            drawStar(fxCtx, 10 + 14 * grow);
            fxCtx.fillStyle = '#ffffff';
            fxCtx.rotate(-(p + ci) * 6.4);
            drawStar(fxCtx, 5 + 8 * grow);
            fxCtx.restore();
          }
        }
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
      } else if (pt.kind === 'petal') {
        ctx.globalAlpha = Math.min(1, k * 1.5) * 0.95;
        ctx.fillStyle = pt.color;
        ctx.rotate(pt.rot);
        ctx.scale(1, 0.5 + 0.4 * Math.abs(Math.sin(pt.rot * 1.7)));
        ctx.beginPath(); ctx.ellipse(0, 0, pt.size * (0.55 + 0.45 * k), pt.size, 0, 0, Math.PI * 2); ctx.fill();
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
    applyTimePressure();
  }
  function isTimeCrit(t) { return t > 0 && t <= DANGER_TIME; }
  /** v3 시간 압박: 남은 시간 ≤30초 → 시간 숫자·게이지 붉은 맥박 + BGM 템포 업(긴장 째깍) */
  function applyTimePressure() {
    const crit = S.mode === 'playing' && isTimeCrit(S.timeLeft);
    if (crit !== !!S.timeCrit) {
      S.timeCrit = crit;
      timeVal.classList.toggle('crit', crit);
      if (timeTrackEl) timeTrackEl.classList.toggle('crit', crit);
      if (timeBoxEl) timeBoxEl.classList.toggle('crit', crit);
    }
    if (crit !== !!S.hurry) {
      S.hurry = crit;
      Sound.setEnergy(crit ? 'hurry' : 'normal');
      if (crit && !S.hurryAnnounced) { S.hurryAnnounced = true; toast('⏰ 30초! 템포 UP — 서둘러요!'); }
    }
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
    LS.set(LS_PREFIX + 'stage', S.stageIndex);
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
    S.pendingTap = null; S.shakeT = 0; S.shakeMag = 0; S.shakeDur = 0;
    if (boardWrap) boardWrap.style.transform = '';
    S.timeCrit = false; S.hurry = false; S.hurryAnnounced = false;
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
    toast(st.types.length + '종 패 중 같은 두 장을 2번 이하로 꺾어 이어 보세요!', true);
    Sound.start();
    Sound.bgmStart();
    Sound.voice('kitten', 0.32);
  }

  function endStage(cleared) {
    clearTimeout(clearTimer); clearTimeout(stuckTimer); clearTimeout(hintTimer);
    clearHintHighlight();
    if (S.selected) { setSel(S.selected.r, S.selected.c, false); S.selected = null; }
    S.finishing = false;
    S.pathAnims.length = 0; S.particles.length = 0;
    S.pendingTap = null; S.shakeT = 0; S.shakeMag = 0; S.shakeDur = 0;
    if (boardWrap) boardWrap.style.transform = '';
    Sound.bgmStop();
    S.mode = 'result';
    applyTimePressure();
    const st = STAGES[S.stageIndex];
    const ratio = S.timeTotal > 0 ? S.timeLeft / S.timeTotal : 0;
    let rank, rtitle, cond;
    if (!cleared) {
      const clearedPairs = Math.max(0, Math.round((st.pairs || 0) - S.remaining / 2));
      if (clearedPairs <= Math.floor((st.pairs || 0) * 0.2)) { rank = 'F'; rtitle = GRADES_JJAK.F.title; cond = '제한 시간이 다 됐어요 · 남은 패가 너무 많아요'; }
      else { rank = 'D'; rtitle = GRADES_JJAK.D.title; cond = '제한 시간이 다 됐어요'; }
    }
    else if (ratio >= 0.40 && S.hintsUsed <= 1) { rank = 'S'; rtitle = GRADES_JJAK.S.title; cond = '남은 시간 40% 이상 · 힌트 1회 이하'; }
    else if (ratio >= 0.25 && S.hintsUsed <= 4) { rank = 'A'; rtitle = GRADES_JJAK.A.title; cond = '남은 시간 25% 이상 · 힌트 4회 이하'; }
    else if (ratio >= 0.10) { rank = 'B'; rtitle = GRADES_JJAK.B.title; cond = '남은 시간 10% 이상'; }
    else { rank = 'C'; rtitle = GRADES_JJAK.C.title; cond = '시간이 거의 다 됐어요'; }

    const matchScore = S.score;
    const timeBonus = cleared ? Math.round(Math.max(0, S.timeLeft) * 10) : 0;
    const final = matchScore + timeBonus;
    S.score = final;

    const key = String(st.no);
    const prevBest = best[key] || null;
    const isBest = cleared && (!prevBest || final > prevBest.score);
    if (isBest) {
      best[key] = { score: final, rank, timeLeft: Math.round(Math.max(0, S.timeLeft)), date: new Date().toISOString().slice(0, 10) };
      LS.set(LS_PREFIX + 'best', best);
    }
    const nextIdx = cleared && S.stageIndex + 1 < STAGES.length ? S.stageIndex + 1 : -1;
    S.result = {
      cleared, rank, rankTitle: rtitle, cond, matchScore, timeBonus, finalScore: final,
      maxCombo: S.maxCombo, timeLeft: Math.max(0, S.timeLeft), hintsUsed: S.hintsUsed,
      shufflesUsed: st.shuffleMax - S.shufflesLeft, autoShuffles: S.autoShuffles,
      isBest, prevBest, stageNo: st.no, stageIndex: S.stageIndex, nextStage: nextIdx, final,
    };
    renderResult();
    if (cleared) { safeVibrate(HAPTIC.clear); Sound.clear(); if (isBest && prevBest) setTimeout(() => Sound.newBest(), 500); }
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
    renderResultCompareJjak(r.rank, r.rankTitle);
    nextStageBtn.classList.add('hidden'); // v4.10 — 연습 단계 이동은 타이틀 단계 카드에서 · 스케줄은 1단계 고정
    if (r.nextStage >= 0) nextStageBtn.textContent = '다음 단계 ▶ (' + (r.nextStage + 1) + '단계 ' + STAGES[r.nextStage].name + ')';
    retryBtn.textContent = r.cleared ? '↻ 다시 하기' : '↻ 다시 도전';
    resultOverlay.classList.remove('hidden');
  }

  function pauseGame() {
    if (S.mode !== 'playing') return;
    S.mode = 'paused';
    S.pendingTap = null;
    Sound.bgmStop();
    pauseOverlay.classList.remove('hidden');
    Sound.deselect();
  }
  function resumeGame() {
    if (S.mode !== 'paused') return;
    S.mode = 'playing';
    pauseOverlay.classList.add('hidden');
    Sound.bgmStart();
    Sound.setEnergy(S.hurry ? 'hurry' : 'normal');
    Sound.tap();
  }

  function toTitle() {
    clearTimeout(clearTimer); clearTimeout(stuckTimer); clearTimeout(hintTimer);
    S.mode = 'title';
    S.pathAnims.length = 0; S.particles.length = 0;
    S.pendingTap = null; S.shakeT = 0; S.shakeMag = 0; S.shakeDur = 0;
    if (boardWrap) boardWrap.style.transform = '';
    Sound.bgmStop();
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
    applyTimePressure();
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
    const footDefault = SCHEDULE_MODE ? '스케줄 동네 인사 칸 = 1단계 16종 패 고정 · 연습 1~3단계 최대 24종' : '고양이 7품종 + 소품 17종 = 24종 패 · 한 손 터치용 세로 화면';
    titleFoot.textContent = b ? ('선택한 단계 최고 기록 · ' + b.rank + '등급 · ' + b.score.toLocaleString('ko-KR') + '점') : footDefault;
  }


  /* ======================= v4.10 본편 통합 — 예고→등급→지급 대조 · 정산 · 타이틀 안내 ======================= */
  function renderResultCompareJjak(gradeKey, gradeTitle){
    const el = resultCompareEl;
    if (!el) return;
    const key = GRADES_JJAK[String(gradeKey || 'F').toUpperCase()] ? String(gradeKey || 'F').toUpperCase() : 'F';
    const G = GRADES_JJAK[key];
    container.dataset.resultGrade = key;
    container.dataset.resultPct = String(G.pct);
    if (!SCHEDULE_MODE){ el.hidden = true; container.dataset.resultCompare = ''; return; }
    const parts = mctx.gradeTableParts || null;
    const paid = parts && parts.byPct ? parts.byPct[key] : `성장·엽전 ${G.pct}%`;
    // v4.10.2 (뮤즈⑤) — 예고는 획득 등급의 지급표 행(byPct[key])으로: 예고 == 이 등급 지급 == 실제 반영
    const hasParts = !!(parts && parts.byPct);
    const plan = String(mctx.planDirectText || mctx.planAutoText || '');
    const promised = hasParts ? parts.byPct[key] : plan;
    el.textContent = '';
    const main = document.createElement('div');
    main.textContent = `🔎 예고${hasParts ? `(${key} ${G.pct}% 지급표)` : (plan ? '(직접 B 100%~S 120%)' : '')}${promised ? `: ${promised}` : ''} → 획득 등급 ${key}(${gradeTitle || G.title}) → 이 등급 지급 ${G.pct}%: ${paid}`;
    const note = document.createElement('small');
    note.textContent = '※ 지급에는 냥냥짝 자체 보상(유대감·순응·엽전)이 더해지고, 등급 배율은 성장·엽전에만 적용돼요. F 등급도 60%는 챙겨요. 실제 반영은 결과 확인 후 실행창에 표시됩니다.';
    el.append(main, note);
    el.hidden = false;
    el.dataset.resultCompareGrade = key;
    container.dataset.resultCompare = `예고 → ${key} → ${paid}`;
  }
  function confirmResultJjak(){
    if (S.mode !== 'result' || __finished) return;
    const r = S.result || { rank: 'F', finalScore: 0, maxCombo: 0, timeLeft: 0, stageNo: 1 };
    const key = GRADES_JJAK[r.rank] ? r.rank : 'F';
    const G = GRADES_JJAK[key];
    finishGame({
      score: Math.max(0, Math.round(r.finalScore || 0)),
      grade: key,
      gradeTitle: G.title,
      bonus: { cleared: !!r.cleared, maxCombo: r.maxCombo || 0, timeLeft: Math.round((r.timeLeft || 0) * 10) / 10, stageNo: r.stageNo || 1 },
      stats: { game: 'nyangnyang_jjak' },
    });
  }
  function setupV410UI(){
    try {
      container.dataset.rewardCompare = String(mctx.rewardCompare || '');
      container.dataset.practice = SCHEDULE_MODE ? '0' : '1';
      const gt = gradeTableLine;
      if (gt) {
        const txt = String(mctx.gradeTable || '');
        const cmpTxt = String(mctx.rewardCompare || '');
        gt.innerHTML = '';
        if (cmpTxt) { const d = document.createElement('div'); d.className = 'rc-line'; d.dataset.rewardCompare = '1'; d.textContent = cmpTxt; gt.appendChild(d); }
        if (txt) { const d = document.createElement('div'); d.className = 'gt-line'; d.dataset.gradeTableText = '1'; d.textContent = txt; gt.appendChild(d); container.dataset.gradeTable = txt; }
        gt.hidden = !(cmpTxt || txt);
      }
      if (SCHEDULE_MODE) {
        stageSelect.classList.add('hidden');
        if (schedStageNote) schedStageNote.classList.remove('hidden');
        // v4.10.1 — 스케줄(1단계 16종 고정)와 연습(최대 24종) 표기 혼선 정리
        try {
          const ts = $('titleSub'); if (ts) ts.innerHTML = '1단계 16종 패를 잇는<br>한지 탁자 위 냥냥짝 퍼즐 (연습 1~3단계 최대 24종)';
          const gl = $('guideTypeLi'); if (gl) gl.innerHTML = '패는 <b>16종</b>(연습 1~3단계 최대 24종) — 대부분 <b>딱 2장뿐</b>! 빠르게 이으면 <b>콤보</b>·점수 쑥쑥';
        } catch (e) { /* 무시 */ }
        confirmBtn.textContent = '✅ 정산하고 돌아가기';
        confirmBtn.classList.remove('hidden');
        nextStageBtn.classList.add('hidden');
        retryBtn.classList.add('hidden');
        toTitleBtn.classList.add('hidden');
      } else {
        confirmBtn.textContent = '✅ 결과 확인 · 돌아가기';
        confirmBtn.classList.remove('primary');
        nextStageBtn.classList.add('hidden');
        retryBtn.classList.remove('hidden');
        toTitleBtn.classList.remove('hidden');
        container.dataset.gradeTable = '';
      }
    } catch (e) { /* 무시 */ }
  }

  /* ======================= 이벤트 바인딩 ======================= */
  titleOverlay.addEventListener('click', (e) => {
    const card = e.target.closest ? e.target.closest('.stage-card') : null;
    if (card) {
      S.stageIndex = clamp(+card.dataset.stage | 0, 0, STAGES.length - 1);
      selectedStage = S.stageIndex;
      LS.set(LS_PREFIX + 'stage', S.stageIndex);
      Sound.unlock(); Sound.tap();
      renderTitle();
      return;
    }
    if (e.target.closest && e.target.closest('#startBtn') && (SCHEDULE_MODE || !e.target.closest('.stage-card'))) {
      Sound.unlock();
      startStage(SCHEDULE_MODE ? 0 : S.stageIndex);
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
  confirmBtn.addEventListener('click', () => { if (S.mode === 'result') confirmResultJjak(); });

  muteBtn.addEventListener('click', () => {
    muted = !muted;
    try { if (typeof mctx.onMuteChange === 'function') mctx.onMuteChange(muted); } catch (e) {}
    Sound.setMuted(muted);
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
    if (!muted) { Sound.unlock(); Sound.tap(); }
  });

  // 첫 제스처에서 오디오 잠금 해제 (AudioContext.resume 보장)
  winOn('pointerdown', () => Sound.unlock(), { capture: true, passive: true });
  winOn('touchstart', () => Sound.unlock(), { capture: true, passive: true });
  winOn('keydown', () => Sound.unlock(), { capture: true });
  // 탭 전환: 숨김 동안 BGM 정지 → 복귀 시 이어서
  docOn('visibilitychange', () => {
    if (document.hidden) { if (S.mode === 'playing') Sound.bgmStop(); }
    else if (S.mode === 'playing') { Sound.unlock(); Sound.bgmStart(); Sound.setEnergy(S.hurry ? 'hurry' : 'normal'); }
  });

  // 화면 크기/회전 변경
  let resizeTimer = null;
  winOn('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (S.mode === 'playing' || S.mode === 'paused') layoutBoard();
    }, 80);
  });

  /* ======================= 메인 루프 ======================= */
  let lastTs = performance.now();
  function tick(ts) {
    if (!__alive) return;
    if (__alive) requestAnimationFrame(tick);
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
        // 섞기 잠금이 풀리는 첫 프레임에 버퍼링된 탭을 즉시 처리
        if (S.pendingTap && S.clock >= S.swappingUntil) {
          const pt = S.pendingTap; S.pendingTap = null;
          onTileTap(pt.r, pt.c);
        }
      }
    }
    // v3 화면 흔들림 (보드 래퍼만 이동 — HUD·컨트롤 고정)
    if (S.shakeT > 0) {
      S.shakeT = Math.max(0, S.shakeT - dt);
      const k = S.shakeT / (S.shakeDur || 0.26);
      const tx = Math.sin(S.clock * 0.09) * S.shakeMag * k;
      const ty = Math.cos(S.clock * 0.125) * S.shakeMag * k;
      boardWrap.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px)';
      if (S.shakeT <= 0) { boardWrap.style.transform = ''; S.shakeMag = 0; S.shakeDur = 0; }
    }
    drawFx(dt);
  }
  if (__alive) requestAnimationFrame(tick);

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
      adjacentPairs: S.grid ? countAdjacentPairs(S.grid, S.rows, S.cols) : 0,
      typeCount: S.grid ? (() => { const m = {}; for (let r = 1; r <= S.rows; r++) for (let c = 1; c <= S.cols; c++) { const t = S.grid[r][c]; if (t !== -1) m[TYPES[t].id] = (m[TYPES[t].id] || 0) + 1; } return m; })() : null,
      stageTypeCount: STAGES[S.stageIndex].types.length,
      version: VERSION,
      timeCrit: !!S.timeCrit, hurry: !!S.hurry, shakeT: S.shakeT, pendingTap: S.pendingTap,
      timeValCrit: timeVal.classList.contains('crit'),
      wrongClassCount: root.querySelectorAll('#board .tile.wrong').length,
      popClassCount: root.querySelectorAll('#board .tile.pop').length,
      haptics: hapticLog.length, audio: Sound.audioStats(),
    };
  }

  function imageStats() {
    const map = new Map();
    PRELOAD.forEach((p) => map.set(p.src, p.im.complete && p.im.naturalWidth > 0));
    root.querySelectorAll('img').forEach((im) => {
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
    // 8.5) v2 패 로스터: 24종(고양이 7 + 소품 17) · 단계별 16/20/24종 · 모든 패 2장 또는 4장
    {
      const all = new Set();
      STAGES.forEach((st) => st.types.forEach((id) => all.add(id)));
      const rosterOk = TYPES.length === 24 && all.size === 24 && STAGES[0].types.length === 16 && STAGES[1].types.length === 20 && STAGES[2].types.length === 24;
      T('패 종류 24종 (고양이 7 + 소품 17) · 단계별 16/20/24종', rosterOk, `total=${TYPES.length} used=${all.size} stages=${STAGES.map((s) => s.types.length).join('/')}`);
      const bagOk = STAGES.every((st) => st.double.every((id) => TYPE_IX[id] != null) && st.single.every((id) => TYPE_IX[id] != null)
        && st.double.length * 4 + st.single.length * 2 === st.rows * st.cols && st.pairs * 2 === st.rows * st.cols
        && st.double.every((id) => !st.single.includes(id)));
      T('모든 패는 2장 또는 4장 (6장 이상 없음) · 타일 수 = 격자', bagOk, STAGES.map((s) => `${s.no}단계 ${s.double.length}×4+${s.single.length}×2=${s.tiles}`).join(' | '));
      T('24종 전부 서로 다른 수채화 이미지·이름·색 정의', TYPES.every((t) => t.img && t.name && t.tint && t.bg) && new Set(TYPES.map((t) => t.img)).size === 24 && new Set(TYPES.map((t) => t.name)).size === 24,
        `imgs=${new Set(TYPES.map((t) => t.img)).size} names=${new Set(TYPES.map((t) => t.name)).size}`);
    }
    // 9) 스테이지별 보드 생성 6판: 풀이 보장 + 2/4장 구성 + 초기 가능 쌍/인접 쌍 제한
    for (let si = 0; si < STAGES.length; si++) {
      const st = STAGES[si];
      let ok = 0, bad = '', availList = [], adjList = [];
      for (let k = 0; k < 6; k++) {
        const g = generateGrid(st, makeRng(1000 + si * 100 + k));
        if (!g) { bad = 'generate null'; continue; }
        const counts = new Map(); let n = 0;
        for (let r = 1; r <= st.rows; r++) for (let c = 1; c <= st.cols; c++) { const t = g[r][c]; if (t !== -1) { n++; counts.set(t, (counts.get(t) || 0) + 1); } }
        const vals = [...counts.values()];
        const only24 = vals.every((v) => v === 2 || v === 4);
        const expOk = st.double.every((id) => counts.get(TYPE_IX[id]) === 4) && st.single.every((id) => counts.get(TYPE_IX[id]) === 2) && counts.size === st.types.length;
        const seqOk = validateSolution(g, st.rows, st.cols, SOLUTIONS.get(g));
        const avail = countAvailablePairs(g, st.rows, st.cols);
        const adj = countAdjacentPairs(g, st.rows, st.cols);
        availList.push(avail); adjList.push(adj);
        if (n === st.rows * st.cols && only24 && expOk && seqOk && avail >= st.minAvail && avail <= st.maxAvail && adj <= st.maxAdjacent) ok++;
        else bad = `n=${n} only24=${only24} exp=${expOk} seq=${seqOk} avail=${avail}(${st.minAvail}~${st.maxAvail}) adj=${adj}(<=${st.maxAdjacent})`;
      }
      T(st.no + '단계 보드 6판 (풀이보장 · 2/4장만 · 초기 가능쌍 ' + st.minAvail + '~' + st.maxAvail + ' · 인접 ≤' + st.maxAdjacent + ')',
        ok === 6, ok === 6 ? `cols=${st.cols} rows=${st.rows} types=${st.types.length} avail=[${availList.join(',')}] adj=[${adjList.join(',')}]` : bad);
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
        if (res && validateSolution(res.grid, st.rows, st.cols, SOLUTIONS.get(res.grid)) && countAvailablePairs(res.grid, st.rows, st.cols) > 0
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
    // 12) v3 가드: 사운드·BGM·햅틱·시간 압박·버전/기록 키
    {
      const sfxNames = ['tap', 'select', 'deselect', 'error', 'hint', 'shuffle', 'match', 'start', 'clear', 'fail', 'newBest', 'meow', 'voice'];
      T('v3 사운드 효과음 API 13종 (탁 클릭·선택·매칭·오선택·힌트·섞기·시작·클리어·실패·신기록·음성)', sfxNames.every((k) => typeof Sound[k] === 'function'), sfxNames.join(','));
      T('v3 BGM 컨트롤 (시작·정지·템포 전환·상태 조회)', typeof Sound.bgmStart === 'function' && typeof Sound.bgmStop === 'function' && typeof Sound.setEnergy === 'function' && typeof Sound.audioStats === 'function',
        JSON.stringify(Sound.audioStats().bgm));
      const hOk = HAPTIC.tap === 6 && HAPTIC.match === 14 && HAPTIC.error === 18
        && JSON.stringify(HAPTIC.combo3) === '[15,20,25]' && JSON.stringify(HAPTIC.clear) === '[25,30,25,45]';
      T('v3 햅틱 진동 패턴 (탭 6 · 매칭 14 · 콤보3 [15,20,25] · 오선택 18 · 클리어 [25,30,25,45])', hOk, JSON.stringify(HAPTIC));
      const mockCalls = [];
      const okMissing = safeVibrate(6, {}, true) === false;
      const okMock = safeVibrate([15, 20, 25], { vibrate(p) { mockCalls.push(p); return true; } }, true) === true && JSON.stringify(mockCalls[0]) === '[15,20,25]';
      let threw = false;
      try { safeVibrate(18, { vibrate() { throw new Error('x'); } }, true); } catch (e) { threw = true; }
      T('v3 햅틱 안전 호출 (미지원 환경 no-op · 예외 무시 · 지원 시 패턴 전달)', okMissing && okMock && !threw, `missing=${okMissing} mock=${okMock} threw=${threw}`);
      const pentaSet = new Set([0, 2, 4, 7, 9]);
      const melOk = BGM_MEL.length === BGM_STEPS && BGM_MEL.every((m) => m === 0 || pentaSet.has(((m % 12) + 12) % 12));
      const bassOk = BGM_BASS.length === BGM_STEPS && BGM_BASS.every((m) => m === 0 || pentaSet.has(((m % 12) + 12) % 12));
      T('v3 BGM 펜타토닉 32스텝 루프 (C D E G A 음계) · 기본 112 → 긴장 150 BPM', melOk && bassOk && BGM_BASE_BPM === 112 && BGM_HURRY_BPM === 150,
        `mel=${BGM_MEL.filter(Boolean).length} bass=${BGM_BASS.filter(Boolean).length} bpm=${BGM_BASE_BPM}->${BGM_HURRY_BPM}`);
      T('v3 시간 압박: 남은 시간 ≤30초에서 경고 맥박 + BGM 템포 업', DANGER_TIME === 30 && isTimeCrit(30) === true && isTimeCrit(30.01) === false && isTimeCrit(0) === false,
        `DANGER_TIME=${DANGER_TIME}`);
      const tagTxt = (root.querySelector('.ver-tag') || {}).textContent || '';
      T('v3 버전 표시 · 기록 키 catSichuan.v2.* 유지 · 본편 통합 모듈', VERSION === 'v3' && LS_PREFIX === 'catSichuan.v2.' && tagTxt.trim() === 'v3' && typeof mount === 'function',
        `version=${VERSION} tag=${tagTxt.trim()} ls=${LS_PREFIX} module=nyangnyang_jjak_v410`);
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

  /** QA 전용: 지금 판에서 같은 종류인데 길이 막혀 이을 수 없는 쌍 찾기 (오선택 피드백 검증용) */
  function qaBlockedPair() {
    if (!S.grid) return null;
    const by = new Map();
    for (let r = 1; r <= S.rows; r++) for (let c = 1; c <= S.cols; c++) {
      const t = S.grid[r][c]; if (t === -1) continue;
      if (!by.has(t)) by.set(t, []);
      by.get(t).push({ r, c });
    }
    for (const arr of by.values()) {
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
        if (!findPath(S.grid, S.rows, S.cols, arr[i], arr[j])) return { a: arr[i], b: arr[j], type: TYPES[S.grid[arr[i].r][arr[i].c]].id };
      }
    }
    return null;
  }

  const debugApi = {
    get ready() { try { return imageStats().failed.length === 0; } catch (e) { return true; } },
    get state() {
      const base = snapshot();
      return Object.assign(base, {
        practice: !SCHEDULE_MODE, grade: S.result ? S.result.rank : '', gradeTitle: S.result ? S.result.rankTitle : '',
        resultCompare: (resultCompareEl && !resultCompareEl.hidden) ? resultCompareEl.textContent : '',
        gradeTable: (gradeTableLine && !gradeTableLine.hidden) ? gradeTableLine.textContent : '',
        rewardCompare: container.dataset.rewardCompare || '',
        titleGradeVisible: !!(gradeTableLine && !gradeTableLine.hidden),
        stageCardsVisible: !stageSelect.classList.contains('hidden'),
        stageNote: schedStageNote && !schedStageNote.classList.contains('hidden') ? schedStageNote.textContent : '',
      });
    },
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
      blockedPair: qaBlockedPair,
      audio() { return Sound.audioStats(); },
      haptics() { return { supported: (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'), log: hapticLog.slice(), patterns: HAPTIC }; },
      clearHaptics() { hapticLog.length = 0; },
      v3() { return { version: VERSION, dangerTime: DANGER_TIME, baseBpm: BGM_BASE_BPM, hurryBpm: BGM_HURRY_BPM, lsPrefix: LS_PREFIX, squash: 1.16 }; },
      tileRect(r, c) {
        const el = tileEls[r] && tileEls[r][c]; if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: b.left, y: b.top, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2 };
      },
      hintClassCount() { return root.querySelectorAll('.tile.hint').length; },
      stageCards() { return Array.from(stageSelect.children).map((c) => ({ sel: c.classList.contains('sel'), best: c.querySelector('.sc-best').textContent })); },
      adjacentPairs() { return S.grid ? countAdjacentPairs(S.grid, S.rows, S.cols) : 0; },
      typeCounts() { const m = {}; if (S.grid) for (let r = 1; r <= S.rows; r++) for (let c = 1; c <= S.cols; c++) { const t = S.grid[r][c]; if (t !== -1) { const id = TYPES[t].id; m[id] = (m[id] || 0) + 1; } } return m; },
      stages() { return STAGES.map((st) => ({ no: st.no, name: st.name, cols: st.cols, rows: st.rows, time: st.time, pairs: st.pairs, tiles: st.tiles, types: st.types.slice(), double: st.double.slice(), single: st.single.slice(), minAvail: st.minAvail, maxAvail: st.maxAvail, maxAdjacent: st.maxAdjacent })); },
      tiles() { return TYPES.map((t) => ({ id: t.id, name: t.name, img: t.img })); },
    },
  };
  container.__v42Api = debugApi;
  try {
    (window.__v42Games = window.__v42Games || {})['nyangnyang_jjak'] = debugApi;
    window.__nyangnyangJjak = debugApi;
  } catch (e) {}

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
    setupV410UI();
    renderTitle();
  }
  boot();


function unmount() {
  if (!__alive) return;
  __alive = false;
  try { S.mode = 'unmounted'; } catch (e) {}
  __listeners.forEach((fn) => { try { fn(); } catch (e) {} });
  __listeners.length = 0;
  try { clearTimeout(toastTimer); clearTimeout(hintTimer); clearTimeout(clearTimer); clearTimeout(stuckTimer); } catch (e) {}
  try {
    const st = Sound.dispose();
    window.__v42LastAudioCleanup = Object.assign({ game: 'nyangnyang_jjak', at: Date.now() }, st);
  } catch (e) {}
  try { root.innerHTML = ''; } catch (e) {}
  container.dataset.v42Phase = 'unmounted';
  try { if (window.__nyangnyangJjak) delete window.__nyangnyangJjak; } catch (e) {}
  try { if (window.__v42Games) delete window.__v42Games.nyangnyang_jjak; } catch (e) {}
  }
  return unmount;
}
export default { mount };
