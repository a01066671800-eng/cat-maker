
import { assetUrl } from '../../ui/dom.js';

const GAME_CSS = `:root{
  --ink:#4a3220;
  --ink-soft:#7a5a3c;
  --cream:#fff8e8;
  --cream-2:#fdefd2;
  --gold:#f5a623;
  --gold-deep:#d97b06;
  --leaf:#5b8c3a;
  --danger:#c5362b;
  --font: 'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic','Nanum Gothic',sans-serif;
}
*{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}
html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#25381c;}
body{
  font-family:var(--font);
  color:var(--ink);
  touch-action:none;
  user-select:none;
  -webkit-user-select:none;
  -webkit-touch-callout:none;
  overscroll-behavior:none;
}
#app{
  width:100%;height:100vh;height:100dvh;
  display:flex;justify-content:center;align-items:stretch;
  background:
    radial-gradient(circle at 50% 20%, #3f5e2d 0%, #25381c 70%);
}
#stage{
  position:relative;
  width:100%;max-width:460px;height:100vh;height:100dvh;
  overflow:hidden;
  background:#cfe3b4;
  box-shadow:0 0 60px rgba(0,0,0,.55);
  touch-action:none;
}
#game{
  position:absolute;inset:0;width:100%;height:100%;
  display:block;touch-action:none;
}
.hidden{display:none !important;}

/* ---------- FX glow layers ---------- */
.fx-glow,.fx-final{
  position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s ease;
  z-index:3;
}
.fx-glow.fever{
  opacity:1;
  box-shadow:
    inset 0 0 46px 14px rgba(255,190,40,.78),
    inset 0 0 130px 40px rgba(255,120,0,.32);
  animation:feverPulse .75s ease-in-out infinite alternate;
}
@keyframes feverPulse{
  from{filter:brightness(.92);}
  to{filter:brightness(1.18);}
}
.fx-final.final{
  opacity:1;
  box-shadow:
    inset 0 0 38px 10px rgba(230,70,40,.55),
    inset 0 0 120px 30px rgba(255,140,0,.22);
  animation:finalPulse .5s ease-in-out infinite alternate;
}
@keyframes finalPulse{
  from{opacity:.45;}
  to{opacity:1;}
}

/* ---------- HUD ---------- */
.hud{
  position:absolute;left:0;right:0;top:0;z-index:8;
  display:flex;align-items:center;gap:8px;
  padding:calc(8px + env(safe-area-inset-top,0px)) 10px 6px;
  pointer-events:none;
}
.hud>*{pointer-events:auto;}
.hud-score{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-width:86px;padding:4px 12px 5px;
  background:rgba(255,248,232,.93);
  border:2px solid #c79a5e;border-radius:16px;
  box-shadow:0 3px 0 rgba(90,60,20,.25), 0 6px 14px rgba(0,0,0,.15);
}
.hud-lbl{font-size:11px;font-weight:700;color:var(--ink-soft);letter-spacing:1px;}
#scoreVal{font-size:25px;font-weight:900;line-height:1.08;color:var(--ink);font-variant-numeric:tabular-nums;}
.hud-score.bump{animation:bump .22s ease-out;}
@keyframes bump{0%{transform:scale(1);}40%{transform:scale(1.16) rotate(-2deg);}100%{transform:scale(1);}}

.hud-timer{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;
  padding:5px 10px 6px;min-width:0;
  background:rgba(255,248,232,.9);
  border:2px solid #c79a5e;border-radius:16px;
  box-shadow:0 3px 0 rgba(90,60,20,.25), 0 6px 14px rgba(0,0,0,.15);
}
.hud-timer-top{display:flex;align-items:baseline;gap:3px;line-height:1;}
#timeVal{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;color:var(--ink);}
.hud-sec{font-size:11px;font-weight:700;color:var(--ink-soft);}
.hud-bar{width:100%;height:8px;border-radius:8px;background:#e6d4b0;overflow:hidden;border:1px solid #c79a5e;}
#timeBar{height:100%;width:100%;border-radius:8px;background:linear-gradient(90deg,#7bb14a,#b8d959);transition:background .3s;}
#timeBar.low{background:linear-gradient(90deg,#e2562b,#f5a623);}

.hud-right{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:78px;}
.combo-badge{
  padding:2px 10px 3px;border-radius:14px;
  font-size:13px;font-weight:900;white-space:nowrap;
  background:rgba(255,248,232,.9);border:2px solid #c79a5e;color:var(--ink-soft);
  box-shadow:0 2px 0 rgba(90,60,20,.25);
  transition:transform .12s ease;
}
.combo-badge.hot{
  background:linear-gradient(180deg,#ffe066,#ffa41b);border-color:#c96a00;color:#5a2c00;
  box-shadow:0 2px 0 #b85c00, 0 0 14px rgba(255,180,30,.9);
}
.combo-badge.pop{animation:comboPop .24s cubic-bezier(.2,1.6,.5,1);}
@keyframes comboPop{0%{transform:scale(1);}45%{transform:scale(1.35) rotate(-4deg);}100%{transform:scale(1);}}
.icon-btn{
  width:34px;height:34px;border-radius:50%;
  border:2px solid #c79a5e;background:rgba(255,248,232,.93);
  display:flex;align-items:center;justify-content:center;
  padding:0;cursor:pointer;box-shadow:0 2px 0 rgba(90,60,20,.25);
}
.icon-btn svg{width:20px;height:20px;}
.icon-btn.off{opacity:.65;}

.fever-tag,.final-tag{
  position:absolute;z-index:7;left:50%;transform:translateX(-50%);
  top:calc(66px + env(safe-area-inset-top,0px));
  padding:4px 16px 5px;border-radius:16px;
  font-weight:900;font-size:17px;pointer-events:none;white-space:nowrap;
}
.fever-tag{
  background:linear-gradient(180deg,#fff3a8,#ffb627);
  color:#6b2d00;border:2px solid #d97b06;
  box-shadow:0 0 18px rgba(255,170,20,.95), 0 3px 0 #b85c00;
  animation:feverTag .6s ease-in-out infinite alternate;
}
.fever-tag b{font-size:19px;}
@keyframes feverTag{from{transform:translateX(-50%) scale(.96) rotate(-1.5deg);}to{transform:translateX(-50%) scale(1.06) rotate(1.5deg);}}
.final-tag{
  top:calc(100px + env(safe-area-inset-top,0px));
  background:linear-gradient(180deg,#ffd0a8,#ff6a3d);
  color:#5a1300;border:2px solid #b8361a;
  box-shadow:0 0 16px rgba(255,90,30,.8), 0 3px 0 #8f2a12;
  animation:finalTag .45s ease-in-out infinite alternate;
}
@keyframes finalTag{from{transform:translateX(-50%) scale(.95);}to{transform:translateX(-50%) scale(1.08);}}

/* ---------- Countdown ---------- */
.count-overlay{
  position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;
  pointer-events:none;
  background:radial-gradient(circle at 50% 45%, rgba(255,250,225,.0) 30%, rgba(40,60,25,.28) 100%);
}
.count-num{
  font-size:132px;font-weight:900;line-height:1;
  color:#fff6d8;
  -webkit-text-stroke:6px #6b3d12;
  paint-order:stroke fill;
  text-shadow:0 8px 0 rgba(80,45,10,.55), 0 0 34px rgba(255,200,60,.95);
  letter-spacing:-4px;
}
.count-num.go{color:#ffe066;font-size:104px;-webkit-text-stroke:6px #a34700;}
.count-num.tick{animation:countPop .55s cubic-bezier(.2,1.5,.45,1) both;}
@keyframes countPop{
  0%{transform:scale(2.1);opacity:0;}
  28%{transform:scale(.9);opacity:1;}
  48%{transform:scale(1.06);}
  100%{transform:scale(1);opacity:1;}
}

/* ---------- Overlays (start / result) ---------- */
.overlay{
  position:absolute;inset:0;z-index:15;
  display:flex;align-items:center;justify-content:center;
  padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(14px + env(safe-area-inset-bottom,0px));
}
.start-overlay{
  background:linear-gradient(180deg, rgba(255,251,235,.28) 0%, rgba(255,247,225,.50) 46%, rgba(255,244,214,.78) 100%);
  overflow-y:auto;
}
.start-inner{
  width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center;gap:9px;
  margin:auto 0;
}
.hero-cat{height:118px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:-6px;}
.hero-cat img{height:100%;width:auto;display:block;filter:drop-shadow(0 6px 8px rgba(40,30,10,.28));animation:heroBob 2.2s ease-in-out infinite;}
@keyframes heroBob{0%,100%{transform:scaleY(1) translateY(0);}50%{transform:scaleY(1.025) translateY(1px);}}
.title{
  margin:0;font-size:54px;font-weight:900;letter-spacing:2px;line-height:1.05;
  color:#fff8e2;
  -webkit-text-stroke:5px #5d3512;
  paint-order:stroke fill;
  text-shadow:0 5px 0 rgba(78,45,12,.6), 0 0 26px rgba(255,205,80,.55);
  transform:rotate(-2deg);
}
.rule{
  margin:0;padding:5px 14px 6px;border-radius:18px;
  background:rgba(255,248,232,.9);border:1.5px solid #c79a5e;
  font-size:13px;font-weight:800;color:#6b4526;text-align:center;line-height:1.35;
  box-shadow:0 2px 0 rgba(90,60,20,.18);
}
.panel{
  width:100%;background:rgba(255,249,234,.9);
  border:2px solid #c79a5e;border-radius:18px;
  box-shadow:0 4px 0 rgba(100,65,20,.18), 0 8px 18px rgba(40,30,10,.14);
  padding:7px 10px 9px;
}
.panel-cap{font-size:11px;font-weight:900;color:#8a6238;letter-spacing:1px;text-align:center;margin-bottom:4px;}
.breed-row{display:flex;justify-content:space-between;gap:2px;}
.breed{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;
  padding:3px 0 3px;border-radius:12px;border:2px solid transparent;background:transparent;
  cursor:pointer;font-family:inherit;
}
.breed img{width:38px;height:44px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.18));}
.breed span{font-size:10px;font-weight:800;color:#7a5a3c;line-height:1;}
.breed.sel{background:linear-gradient(180deg,#fff0b8,#ffd66b);border-color:#d98d12;box-shadow:0 2px 0 #b8730c;}
.breed.sel span{color:#6b3600;}

.legend-panel{display:flex;gap:6px;padding:7px 8px 8px;}
.legend-col{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;}
.legend-cap{font-size:11px;font-weight:900;letter-spacing:.5px;padding:1px 9px 2px;border-radius:10px;}
.legend-cap.good{background:#e2f0c9;color:#3f6b1f;}
.legend-cap.bad{background:#ffd9d2;color:#a3281c;}
.legend-row{display:flex;justify-content:center;align-items:flex-end;gap:2px;flex-wrap:nowrap;}
.leg{display:flex;flex-direction:column;align-items:center;width:34px;}
.leg img{height:28px;width:34px;object-fit:contain;}
.leg b{font-size:9.5px;font-weight:900;line-height:1.05;margin-top:1px;white-space:nowrap;}
.leg b.plus{color:#3f6b1f;}
.leg b.minus{color:#a3281c;}

.big-btn{
  border:none;cursor:pointer;font-family:inherit;font-weight:900;
  border-radius:999px;color:#fff;
  text-shadow:0 2px 0 rgba(110,45,0,.55);
  transition:transform .08s ease, filter .12s ease;
  touch-action:manipulation;
}
.big-btn:active{transform:scale(.955) translateY(2px);}
.start-btn{
  width:100%;padding:14px 10px 15px;font-size:27px;letter-spacing:1px;
  background:linear-gradient(180deg,#ffc24d 0%,#ff9022 55%,#f0700a 100%);
  border:3px solid #fff3cf;
  box-shadow:0 6px 0 #b35300, 0 12px 24px rgba(120,60,0,.4), 0 0 26px rgba(255,170,40,.6);
  animation:btnGlow 1.3s ease-in-out infinite alternate;
}
@keyframes btnGlow{from{filter:brightness(.97);}to{filter:brightness(1.09);}}
.play-tri{display:inline-block;font-size:22px;margin-right:4px;transform:translateY(-1px);}
.tiny-note{font-size:11.5px;font-weight:700;color:#6b4c2c;text-shadow:0 1px 0 rgba(255,250,235,.8);}

/* ---------- Result ---------- */
/* v4.3.2 — 결과 화면 한 줄 대조: 예고 보상 → 획득 등급 → 이 등급 지급 */
.result-compare{width:100%;font-size:11.5px;font-weight:800;color:#6b4a2a;background:#fff4e0;border:1px solid #e8c894;border-radius:12px;padding:8px 10px;line-height:1.5;text-align:left;word-break:keep-all;box-sizing:border-box;}
.result-compare small{display:block;font-weight:700;font-size:10.5px;color:#8a6b49;margin-top:3px;line-height:1.4;}
.result-overlay{background:rgba(38,52,22,.5);backdrop-filter:blur(2px);}
.result-card{
  width:100%;max-width:380px;background:linear-gradient(180deg,#fffdf4 0%,#fff4da 100%);
  border:3px solid #c79a5e;border-radius:26px;
  box-shadow:0 8px 0 rgba(90,60,20,.35), 0 20px 40px rgba(0,0,0,.4);
  padding:16px 16px 13px;display:flex;flex-direction:column;align-items:center;gap:9px;
  animation:cardIn .38s cubic-bezier(.2,1.4,.45,1) both;
}
@keyframes cardIn{0%{transform:scale(.75) translateY(20px);opacity:0;}100%{transform:scale(1) translateY(0);opacity:1;}}
.rank-wrap{display:flex;align-items:center;gap:12px;}
.rank-badge{
  width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:46px;font-weight:900;line-height:1;color:#fff;
  border:4px solid #fff3cf;flex:none;
  text-shadow:0 3px 0 rgba(60,30,0,.4);
}
.rank-badge.rank-S{background:radial-gradient(circle at 35% 30%,#ffe680,#f5a623 70%,#c96a00);box-shadow:0 0 0 4px #f5a623, 0 0 26px rgba(255,180,40,.95);}
.rank-badge.rank-A{background:radial-gradient(circle at 35% 30%,#ffc48a,#ef7d2a 75%,#c2510a);box-shadow:0 0 0 4px #ef7d2a;}
.rank-badge.rank-B{background:radial-gradient(circle at 35% 30%,#c8e6a0,#6fa43d 75%,#457221);box-shadow:0 0 0 4px #6fa43d;}
.rank-badge.rank-C{background:radial-gradient(circle at 35% 30%,#cfd6dd,#8b98a5 75%,#5e6b78);box-shadow:0 0 0 4px #8b98a5;}
.rank-badge.rank-D{background:radial-gradient(circle at 35% 30%,#d8c7ad,#9a8568 75%,#6f5e48);box-shadow:0 0 0 4px #9a8568;}
.rank-text{display:flex;flex-direction:column;gap:1px;}
.rank-cap{font-size:11px;font-weight:800;color:#9a7448;letter-spacing:1px;}
.rank-title{font-size:22px;font-weight:900;color:var(--ink);line-height:1.15;}
.score-block{display:flex;flex-direction:column;align-items:center;gap:0;margin-top:1px;}
.score-cap{font-size:12px;font-weight:800;color:#9a7448;letter-spacing:2px;}
.final-score{
  font-size:58px;font-weight:900;line-height:1.05;color:#d9660a;
  text-shadow:0 3px 0 rgba(140,70,0,.25);font-variant-numeric:tabular-nums;
}
.max-combo{font-size:14px;font-weight:800;color:#7a5a3c;}
.max-combo b{color:#d9660a;font-size:17px;}
.caught-title{font-size:11px;font-weight:900;color:#9a7448;letter-spacing:1px;margin-top:1px;}
.caught-row{display:flex;justify-content:center;gap:5px;flex-wrap:wrap;min-height:46px;}
.caught-item{
  display:flex;flex-direction:column;align-items:center;
  width:50px;padding:2px 0 3px;border-radius:12px;background:rgba(255,255,255,.75);
  border:1.5px solid #e2c48e;
}
.caught-item img{width:38px;height:34px;object-fit:contain;}
.caught-item span{font-size:12px;font-weight:900;color:#5a3d24;line-height:1.1;}
.caught-item.zero{opacity:.28;}
.again-btn{
  width:100%;padding:13px 10px 14px;font-size:25px;letter-spacing:1px;
  background:linear-gradient(180deg,#8fd05a 0%,#5ba636 55%,#3f8a22 100%);
  border:3px solid #f2fbd8;
  box-shadow:0 6px 0 #2c6415, 0 10px 20px rgba(30,80,10,.35);
}
.link-btn{
  border:none;background:none;font-family:inherit;font-size:13px;font-weight:800;
  color:#8a6238;text-decoration:underline;cursor:pointer;padding:2px 10px;
}
.feedback-hint{font-size:12px;font-weight:700;color:#a1855f;line-height:1.3;text-align:center;}
.grade-table-line{font-size:11px;font-weight:800;color:#5a3d24;background:rgba(255,248,232,.94);border:1.5px dashed #c79a5e;border-radius:12px;padding:5px 9px;text-align:center;line-height:1.35;max-width:100%;word-break:keep-all;}
.grade-table-line[hidden]{display:none !important;}

/* ===== v4.10.1 한 화면 고정(100dvh) — 시작/결과 화면 ===== */
.start-overlay, .result-overlay{
  position:absolute; inset:0; display:flex; flex-direction:column;
  align-items:stretch; justify-content:flex-start;
  padding:0; height:100%; max-height:100dvh; overflow:hidden; box-sizing:border-box;
}
.start-inner{
  width:100%; max-width:400px; margin:0 auto; height:100%; max-height:100dvh;
  padding:calc(8px + env(safe-area-inset-top, 0px)) 12px 0;
  display:flex; flex-direction:column; align-items:stretch; justify-content:flex-start;
  gap:5px; overflow:hidden;
}
.start-head{ flex:0 0 auto; display:flex; flex-direction:column; align-items:center; gap:4px; width:100%; }
.start-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; align-items:center; gap:6px; width:100%; padding:2px 2px 6px;
}
.start-actions{
  flex:0 0 auto; width:100%; display:flex; flex-direction:column; align-items:center; gap:2px;
  padding:5px 0 max(10px, env(safe-area-inset-bottom, 10px));
  background:linear-gradient(180deg, rgba(255,247,225,0), rgba(255,247,225,.92) 28%);
}
.start-actions .start-btn{ margin-top:0; }
.start-actions .tiny-note{ margin-top:2px; }
.result-card{
  width:100%; max-width:382px; margin:auto; max-height:calc(100% - 12px); height:auto;
  overflow:hidden; display:flex; flex-direction:column; align-items:stretch;
  padding:12px 14px 0; gap:5px;
}
/* v4.10.2 (뮤즈④) — 본문/설명은 안쪽 스크롤(min-height:0 · overflow-y:auto), 버튼은 하단 고정 + 버튼 3D 그림자(6px)가 설명 힌트를 가리지 않게 간격 10px */
.result-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; align-items:center; gap:7px; width:100%; padding-bottom:8px;
}
.result-actions{
  flex:0 0 auto; width:100%; display:flex; flex-direction:column; align-items:center; gap:10px;
  padding:8px 0 max(12px, env(safe-area-inset-bottom, 12px));
  border-top:1px solid rgba(150,110,60,.22);
  background:linear-gradient(180deg, rgba(255,244,218,0), rgba(255,244,218,.98) 24%);
}
.result-actions .big-btn{ margin-top:2px; }
@media (max-height:700px){
  .start-inner{ padding-top:calc(4px + env(safe-area-inset-top, 0px)); gap:4px; }
  .title{ font-size:36px; }
  .hero-cat{ height:72px; }
  .hero-frame{ width:min(34%, 132px); }
  .rule{ font-size:11.5px; padding:3px 10px 4px; }
  .panel{ padding:5px 8px 6px; }
  .start-btn{ padding:10px 10px 11px; font-size:21px; }
  .tiny-note{ font-size:10.5px; }
  .result-card{ padding-top:8px; gap:3px; }
  .result-banner{ font-size:22px; }
  .rank-badge{ width:56px; height:56px; font-size:34px; }
  .rank-title{ font-size:17px; }
  .final-score{ font-size:40px; }
  .result-actions .big-btn{ padding:10px 10px 11px; font-size:19px; }
}
`;
const GAME_HTML = `<div id="app">
  <div id="stage">
    <canvas id="game"></canvas>

    <!-- fever / final pulse glows -->
    <div id="fxGlow" class="fx-glow"></div>
    <div id="fxFinal" class="fx-final"></div>

    <!-- HUD -->
    <div id="hud" class="hud hidden">
      <div class="hud-score">
        <span class="hud-lbl">점수</span>
        <span id="scoreVal">0</span>
      </div>
      <div class="hud-timer">
        <div class="hud-timer-top"><span id="timeVal">20.0</span><span class="hud-sec">초</span></div>
        <div class="hud-bar"><div id="timeBar"></div></div>
      </div>
      <div class="hud-right">
        <div id="comboBadge" class="combo-badge">콤보 0</div>
        <button id="muteBtn" class="icon-btn" aria-label="소리 켜기/끄기"></button>
      </div>
    </div>
    <div id="feverTag" class="fever-tag hidden">피버 타임! <b>x2</b></div>
    <div id="finalTag" class="final-tag hidden">마지막 5초!</div>

    <!-- Countdown -->
    <div id="countOverlay" class="count-overlay hidden"><div id="countNum" class="count-num">3</div></div>

    <!-- Start overlay -->
    <div id="startOverlay" class="overlay start-overlay">
      <div class="start-inner">
        <div class="start-head">
        <div class="hero-cat"><img id="heroCat" alt="" draggable="false"></div>
        <h1 class="title">사냥놀이</h1>
        <p class="rule">수풀이 흔들리면 톡! 독두꺼비·가시벌레는 피하세요</p>
        </div>
        <div class="start-scroll" data-start-scroll="1">

        <div class="panel breed-panel">
          <div class="panel-cap">고양이 고르기</div>
          <div id="breedRow" class="breed-row"></div>
        </div>

        <div class="panel legend-panel">
          <div class="legend-col">
            <div class="legend-cap good">잡으면 점수</div>
            <div class="legend-row" id="legendPrey"></div>
          </div>
          <div class="legend-col">
            <div class="legend-cap bad">피하기!</div>
            <div class="legend-row" id="legendHazard"></div>
          </div>
        </div>

        <div class="grade-table-line" id="gradeTableLine" data-grade-table="1" hidden></div>
        </div>
        <div class="start-actions" data-start-actions="1">
        <button id="startBtn" class="big-btn start-btn"><span class="play-tri">▶</span> 사냥 시작</button>
        <div class="tiny-note">20초 한 판 · 콤보 5부터 피버 타임 x2</div>
        </div>
      </div>
    </div>

    <!-- Result overlay -->
    <div id="resultOverlay" class="overlay result-overlay hidden">
      <div class="result-card">
        <div class="result-scroll" data-result-scroll="1">
        <div class="rank-wrap">
          <div id="rankBadge" class="rank-badge">S</div>
          <div class="rank-text">
            <div class="rank-cap">이번 판 등급</div>
            <div id="rankTitle" class="rank-title">전설의 사냥꾼</div>
          </div>
        </div>
        <div class="score-block">
          <div class="score-cap">최종 점수</div>
          <div id="finalScore" class="final-score">0</div>
          <div class="max-combo">최고 콤보 <b id="maxCombo">0</b></div>
        </div>
        <div class="caught-title">오늘 잡은 먹잇감</div>
        <div id="caughtRow" class="caught-row"></div>
        <div id="resultCompare" class="result-compare" data-result-compare="1" hidden></div>
        </div>
        <div class="result-actions" data-result-actions="1">
        <button id="confirmBtn" class="big-btn again-btn" type="button">✅ 결과 확인 · 돌아가기</button>
        <div class="feedback-hint">직접 플레이 보상은 결과 확인 후 적용됩니다</div>
        </div>
      </div>
    </div>
  </div>
</div>`;

// v4.2 — Shadow DOM 안에서 프로토타입 화면이 프레임 높이에 꽉 차도록 하는 보정 규칙
const V42_EXTRA_CSS = `
:host { display: block; width: 100%; height: 100%; }
#app { height: 100% !important; min-height: 0; }
#stage { height: 100% !important; max-height: none; max-width: 460px; box-shadow: none; }
`;

export function mount(container, mctx = {}) {
  const root = container.shadowRoot || container.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${GAME_CSS}\n${V42_EXTRA_CSS}</style>${GAME_HTML}`;

  /* ---- v4.2 런타임: 수명·정리·타이머·rAF·리스너·완료 콜백 ---- */
  let __alive = true;
  let __finished = false;
  const __timers = new Set();
  const __intervals = new Set();
  const __rafs = new Set();
  const __listeners = [];
  const later = (fn, ms) => { const id = window.setTimeout(() => { __timers.delete(id); if (__alive) fn(); }, ms); __timers.add(id); return id; };
  const clearLater = (id) => { __timers.delete(id); window.clearTimeout(id); };
  const repeat = (fn, ms) => { const id = window.setInterval(() => { if (__alive) fn(); }, ms); __intervals.add(id); return id; };
  const clearRepeat = (id) => { __intervals.delete(id); window.clearInterval(id); };
  const raf = (cb) => { const id = window.requestAnimationFrame((ts) => { __rafs.delete(id); if (__alive) cb(ts); }); __rafs.add(id); return id; };
  const cancelRaf = (id) => { __rafs.delete(id); window.cancelAnimationFrame(id); };
  const winOn = (t, fn, o) => { window.addEventListener(t, fn, o); __listeners.push(() => window.removeEventListener(t, fn, o)); };
  const docOn = (t, fn, o) => { document.addEventListener(t, fn, o); __listeners.push(() => document.removeEventListener(t, fn, o)); };
  const finishGame = (payload) => { if (__finished) return; __finished = true; try { mctx.done?.(payload); } catch (e) { /* 무시 */ } };
  const __breedFromCtx = () => {
    const raw = String(mctx.sprite || mctx.breed || '').trim().toLowerCase();
    const map = { mackerel: 'tabby', tabby: 'tabby', brown_tabby: 'brown', brown: 'brown', calico: 'calico', cheese: 'cheese', tuxedo: 'tuxedo', black: 'black', white: 'white' };
    const b = map[raw] || raw;
    return BREEDS.some((x) => x.id === b) ? b : 'calico';
  };
  container.dataset.v42Game = 'hunt_play';
  container.dataset.v42Phase = 'boot';
// ---------------------------------------------------------------- constants
const BG_W = 756, BG_H = 1344;
const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];
const CAT_STATES = ['happy', 'hunt', 'jump', 'angry'];
const SPRITE_NAMES = ['prey_grasshopper', 'prey_mouse', 'prey_sparrow', 'prey_crucian', 'prey_golden_carp', 'hazard_toad', 'hazard_bug'];

const KINDS = {
  grasshopper: { name: '메뚜기', base: 80,  habitat: 'grass', w: 78,  h: 50, hit: 1.38, good: true },
  mouse:       { name: '들쥐',   base: 110, habitat: 'grass', w: 46,  h: 74, hit: 1.40, good: true },
  sparrow:     { name: '참새',   base: 120, habitat: 'air',   w: 86,  h: 88, hit: 1.38, good: true },
  crucian:     { name: '붕어',   base: 150, habitat: 'water', w: 94,  h: 55, hit: 1.38, good: true },
  golden_carp: { name: '황금잉어', base: 300, habitat: 'water', w: 106, h: 57, hit: 1.42, good: true },
  toad:        { name: '독두꺼비', base: -120, habitat: 'grass', w: 74, h: 58, hit: 1.30, good: false },
  bug:         { name: '가시벌레', base: -100, habitat: 'grass', w: 70, h: 48, hit: 1.30, good: false },
};
const PREY_ORDER = ['grasshopper', 'mouse', 'sparrow', 'crucian', 'golden_carp'];

// spots in normalised background-image coordinates (x: 0-1, y: 0-1)
const GRASS_SPOTS = [
  { x: 0.19, y: 0.43, s: 1.00, tuft: 1 },   // tall reeds upper
  { x: 0.19, y: 0.60, s: 1.05, tuft: 1 },   // reeds lower
  { x: 0.42, y: 0.42, s: 0.94, tuft: 1 },   // flower patch
  { x: 0.58, y: 0.405, s: 0.94, tuft: 1 },
  { x: 0.76, y: 0.40, s: 0.94, tuft: 1 },
  { x: 0.40, y: 0.535, s: 0.90, tuft: 0 },
  { x: 0.52, y: 0.525, s: 0.90, tuft: 0 },
  { x: 0.68, y: 0.585, s: 0.94, tuft: 1 },  // stepping stone
  { x: 0.78, y: 0.61, s: 0.90, tuft: 1 },
  { x: 0.80, y: 0.51, s: 0.90, tuft: 1 },   // right bush
  { x: 0.20, y: 0.795, s: 1.00, tuft: 1 },
  { x: 0.30, y: 0.885, s: 1.00, tuft: 1 },
  { x: 0.42, y: 0.675, s: 0.94, tuft: 1 },  // bank tuft
  { x: 0.28, y: 0.665, s: 0.94, tuft: 0 },
];
const WATER_SPOTS = [
  { x: 0.60, y: 0.745, s: 1.00 },
  { x: 0.725, y: 0.795, s: 1.06 },
  { x: 0.78, y: 0.855, s: 1.00 },
  { x: 0.62, y: 0.87, s: 1.00 },
  { x: 0.52, y: 0.705, s: 0.92 },
];
// sparrow flight lanes (normalised)
const AIR_LANES = [
  { x0: 0.17, y0: 0.41, x1: 0.84, y1: 0.37, arc: -0.05 },
  { x0: 0.85, y0: 0.39, x1: 0.18, y1: 0.36, arc: -0.045 },
  { x0: 0.20, y0: 0.53, x1: 0.82, y1: 0.48, arc: -0.065 },
  { x0: 0.82, y0: 0.50, x1: 0.21, y1: 0.52, arc: -0.05 },
];
const CAT_HOME = { x: 0.46, y: 1.004 };

const ROUND_TIME = 20;
const COUNT_STEPS = 4;      // 3, 2, 1, 사냥!
const COUNT_STEP_DUR = 0.55;
const RANKS = [
  { min: 3200, key: 'S', title: '전설의 사냥꾼' },
  { min: 1900, key: 'A', title: '노련한 사냥꾼' },
  { min: 900,  key: 'B', title: '어엿한 냥이' },
  { min: 400,  key: 'C', title: '견습 냥이' },
  { min: 0,    key: 'D', title: '풀숲 산책 냥이' },
];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];

// ---------------------------------------------------------------- dom
const stage = root.getElementById('stage');
const canvas = root.getElementById('game');
const ctx = canvas.getContext('2d');
const $ = (id) => root.getElementById(id);
const elScore = $('scoreVal'), elScoreBox = elScore.parentElement;
const elTime = $('timeVal'), elTimeBar = $('timeBar');
const elCombo = $('comboBadge');
const elMute = $('muteBtn');
const elHud = $('hud');
const elGlow = $('fxGlow'), elFinal = $('fxFinal');
const elFeverTag = $('feverTag'), elFinalTag = $('finalTag');
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elStart = $('startOverlay'), elResult = $('resultOverlay');
const elBreedRow = $('breedRow'), elHeroCat = $('heroCat');
const elLegendPrey = $('legendPrey'), elLegendHazard = $('legendHazard');
const elStartBtn = $('startBtn'), elConfirmBtn = $('confirmBtn');
let lastRank = null;
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elFinalScore = $('finalScore'), elMaxCombo = $('maxCombo'), elCaughtRow = $('caughtRow');
const elResultCompare = $('resultCompare');

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;

function loadImage(src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(true);
    im.onerror = () => { console.error('image failed: ' + src); resolve(false); };
    im.src = src;
    return im;
  });
}
function loadAll() {
  const jobs = [];
  const mk = (key, src) => { const im = new Image(); IMG[key] = im; jobs.push(new Promise((res) => { im.onload = () => res({ key, ok: true }); im.onerror = () => { console.error('image failed: ' + src); res({ key, ok: false }); }; im.src = src; })); };
  mk('bg', 'assets/art/minigames/hunt/bg_hunting_ground.webp');
  SPRITE_NAMES.forEach((n) => mk(n, `assets/art/minigames/hunt/${n}.webp`));
  BREEDS.forEach((b) => CAT_STATES.forEach((s) => mk(`cat_${b.id}_${s}`, `assets/sprites/${b.id}_${s}.webp`)));
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

// ---------------------------------------------------------------- view mapping
let vw = 390, vh = 844, dpr = 1;
const view = { s: 1, dx: 0, dy: 0, dw: 0, dh: 0 };
let touchMode = false;

function resize() {
  const r = stage.getBoundingClientRect();
  vw = Math.max(1, r.width); vh = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  const s = Math.max(vw / BG_W, vh / BG_H);
  view.s = s; view.dw = BG_W * s; view.dh = BG_H * s;
  view.dx = (vw - view.dw) / 2; view.dy = (vh - view.dh) / 2;
}
function imgToStage(nx, ny) {
  return { x: view.dx + nx * view.dw, y: view.dy + ny * view.dh };
}
const sf = () => Math.max(0.86, Math.min(1.16, vw / 390));

// ---------------------------------------------------------------- audio
let AC = null, master = null, noiseBuf = null, muted = (mctx.muted != null ? Boolean(mctx.muted) : Boolean(window.CM && window.CM.audio && window.CM.audio.muted)) || Number(mctx.sfxVolume) === 0 || mctx.sfxVolume === 0;
function initAudio() {
  if (AC) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    AC = new Ctx();
    master = AC.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.5), AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function resumeAudio() { if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); }
function beep({ freq = 440, type = 'sine', t = 0, dur = 0.2, vol = 0.15, slide = null, attack = 0.006 }) {
  if (!AC || muted || !master) return;
  const t0 = AC.currentTime + t;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise({ t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.005 }) {
  if (!AC || muted || !master || !noiseBuf) return;
  const t0 = AC.currentTime + t;
  const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const flt = AC.createBiquadFilter(); flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f0, t0);
  if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(flt); flt.connect(g); g.connect(master);
  src.start(t0); src.stop(t0 + dur + 0.04);
}
const sfx = {
  rustle() { noise({ dur: 0.2, vol: 0.085, type: 'bandpass', f0: 2500, f1: 1700, q: 0.7 }); },
  waterAmb() { noise({ dur: 0.16, vol: 0.045, type: 'lowpass', f0: 900, f1: 500, q: 0.5 }); },
  waterOut() { noise({ dur: 0.22, vol: 0.11, type: 'lowpass', f0: 1500, f1: 460, q: 0.6 }); beep({ freq: 880, slide: 360, type: 'sine', dur: 0.13, vol: 0.07 }); },
  flutter() { noise({ dur: 0.14, vol: 0.06, type: 'bandpass', f0: 1500, f1: 2400, q: 1.4 }); noise({ t: 0.12, dur: 0.12, vol: 0.05, type: 'bandpass', f0: 1700, f1: 2500, q: 1.4 }); },
  whoosh() { noise({ dur: 0.13, vol: 0.09, type: 'bandpass', f0: 520, f1: 1900, q: 1.3 }); },
  chime(combo) {
    const i = Math.max(0, Math.min(PENTA.length - 1, combo - 1));
    const f = PENTA[i];
    beep({ freq: f, type: 'triangle', dur: 0.3, vol: 0.17 });
    beep({ freq: f * 2, type: 'sine', dur: 0.22, vol: 0.06 });
    beep({ freq: f * 3, type: 'sine', dur: 0.1, vol: 0.025 });
  },
  golden() {
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.055, dur: 0.38, vol: 0.115 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.055, dur: 0.25, vol: 0.035 });
    });
    noise({ dur: 0.45, vol: 0.03, type: 'highpass', f0: 5200, q: 0.4 });
  },
  hazard() {
    beep({ freq: 235, slide: 62, type: 'sawtooth', dur: 0.28, vol: 0.2 });
    beep({ freq: 120, slide: 70, type: 'square', dur: 0.2, vol: 0.07 });
    noise({ dur: 0.2, vol: 0.17, type: 'lowpass', f0: 520, f1: 200, q: 0.6 });
  },
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.16 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.045 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.16 });
    noise({ dur: 0.3, vol: 0.04, type: 'highpass', f0: 4200, q: 0.5 });
  },
  fever() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.3, vol: 0.13 })); },
  fanfare() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.085, dur: 0.36, vol: 0.15 }); beep({ freq: f * 2, type: 'sine', t: i * 0.085, dur: 0.24, vol: 0.04 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.14 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.1 });
    noise({ t: 0.55, dur: 0.5, vol: 0.04, type: 'highpass', f0: 4800, q: 0.4 });
  },
  miss() { noise({ dur: 0.09, vol: 0.05, type: 'bandpass', f0: 950, f1: 320, q: 1.2 }); },
};

// ---------------------------------------------------------------- state
let state = 'title';       // title | countdown | play | result
let ready = false;
let breed = __breedFromCtx();
let time = 0;              // global animation time (frozen during hitstop)
let lastTs = 0;

let score = 0, combo = 0, maxCombo = 0, fever = false;
let elapsed = 0, nextSpawn = 0, finalStarted = false, lastSecTick = 6;
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let countT = 0, countIdx = -1;
let entities = [], particles = [], popups = [], slashes = [], ambient = [];
let caughtCounts = { grasshopper: 0, mouse: 0, sparrow: 0, crucian: 0, golden_carp: 0 };
let nextId = 1;

const cat = {
  mode: 'idle',   // idle | lunge | angry | happy
  t: 0, dur: 0.3,
  fromX: 0, fromY: 0, toX: 0, toY: 0, flip: 1, slash: false,
  angryT: 0,
  ghosts: [],
};

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ---------------------------------------------------------------- audio toggling
const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#c79a5e"/><path d="M17 9l5 6M22 9l-5 6" stroke="#b03a2b"/></svg>';
function applyMute() {
  elMute.innerHTML = muted ? ICON_OFF : ICON_ON;
  elMute.classList.toggle('off', muted);
  if (master && AC) master.gain.setTargetAtTime(muted ? 0 : 0.9, AC.currentTime, 0.02);
  // v4.2 — 메인 게임 효과음/음소거 설정과 동기화 (인게임 스피커 버튼 → 메인 설정에도 반영)
  try { if (window.CM && window.CM.audio && typeof window.CM.audio.setMuted === 'function') window.CM.audio.setMuted(muted); } catch (e) { /* 무시 */ }
  try { if (typeof mctx.onMuteChange === 'function') mctx.onMuteChange(muted); } catch (e) { /* 무시 */ }
  container.dataset.v42Muted = muted ? '1' : '0';
}
elMute.innerHTML = ICON_ON;
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- UI builder
function buildStartUI() {
  // breed pills
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.type = 'button';
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/sprites/${b.id}_happy.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elHeroCat.src = `assets/sprites/${breed}_happy.webp`;
  // legend
  const mkLeg = (key, text, cls) => `<div class="leg"><img src="assets/art/minigames/hunt/${key}.webp" alt=""><b class="${cls}">${text}</b></div>`;
  elLegendPrey.innerHTML =
    mkLeg('prey_grasshopper', '+80', 'plus') + mkLeg('prey_mouse', '+110', 'plus') +
    mkLeg('prey_sparrow', '+120', 'plus') + mkLeg('prey_crucian', '+150', 'plus') +
    mkLeg('prey_golden_carp', '+300', 'plus');
  elLegendHazard.innerHTML = mkLeg('hazard_toad', '-120', 'minus') + mkLeg('hazard_bug', '-100', 'minus');
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('hunt_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
  elHeroCat.src = `assets/sprites/${breed}_happy.webp`;
}

// ---------------------------------------------------------------- HUD
function setScore(v, bump) {
  score = v;
  elScore.textContent = String(Math.max(0, Math.round(score)));
  if (bump) { elScoreBox.classList.remove('bump'); void elScoreBox.offsetWidth; elScoreBox.classList.add('bump'); }
}
function refreshCombo(pop) {
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 5);
  if (pop) { elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop'); }
}
function setFever(on) {
  if (fever === on) return;
  fever = on;
  elGlow.classList.toggle('fever', on);
  elFeverTag.classList.toggle('hidden', !on);
}
function resetHud() {
  setScore(0, false);
  refreshCombo(false);
  setFever(false);
  elTime.textContent = ROUND_TIME.toFixed(1);
  elTimeBar.style.width = '100%';
  elTimeBar.classList.remove('low');
  elFinal.classList.remove('final');
  elFinalTag.classList.add('hidden');
}

// ---------------------------------------------------------------- particles / popups
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind,
      x: x + rand(-4, 4), y: y + rand(-4, 4),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (opts.up ?? 70),
      g: opts.g ?? 420, drag: opts.drag ?? 1.6,
      rot: rand(0, Math.PI * 2), vr: rand(-7, 7),
      size: rand(opts.sMin ?? 5, opts.sMax ?? 10),
      t: 0, dur: rand(opts.dMin ?? 0.35, opts.dMax ?? 0.65),
      color: opts.colors ? pick(opts.colors) : '#ffffff',
      round: !!opts.round,
    });
  }
}
const PAL = {
  leaf: ['#6fa33f', '#8cc253', '#4f7d2b', '#b7d76a'],
  petal: ['#ffd1dc', '#fff3b8', '#ffb7c9', '#ffe066', '#ffffff'],
  drop: ['#cdeeff', '#9ed8ff', '#ffffff', '#7fc4f2'],
  feather: ['#8a6a4a', '#d9c3a0', '#5a4632', '#fff6e2'],
  gold: ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  toxic: ['#8a3fc0', '#c15be0', '#ff9f1c', '#5a1f7a'],
  dust: ['#e8d7b0', '#cbb68a', '#fff3d6'],
};
function popup(text, x, y, opts = {}) {
  const size = opts.size ?? 26;
  const half = (text.length * size * 0.62) / 2;
  const cx = clamp(x, Math.min(half + 10, vw / 2), Math.max(vw - half - 10, vw / 2));
  popups.push({
    text, x: cx, y, t: 0, dur: opts.dur ?? 0.95,
    color: opts.color ?? '#fff8e2', stroke: opts.stroke ?? '#5a3311',
    size, vy: opts.vy ?? 58, pop: opts.pop ?? 1,
  });
}
function addSlash(x, y, ang) {
  slashes.push({ x, y, ang, t: 0, dur: 0.24 });
}

// ---------------------------------------------------------------- game flow
function showTitle() {
  state = 'title';
  container.dataset.v42Phase = 'title';
  entities = []; particles = []; popups = []; slashes = [];
  cat.mode = 'idle'; cat.ghosts = [];
  elapsed = 0; hitstop = 0; shakeT = 0;
  setFever(false);
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elFeverTag.classList.add('hidden');
  elFinalTag.classList.add('hidden');
  elStart.classList.remove('hidden');
}
function startCountdown() {
  initAudio(); resumeAudio();
  state = 'countdown';
  container.dataset.v42Phase = 'countdown';
  entities = []; particles = []; popups = []; slashes = [];
  score = 0; combo = 0; maxCombo = 0; caughtCounts = { grasshopper: 0, mouse: 0, sparrow: 0, crucian: 0, golden_carp: 0 };
  elapsed = 0; nextSpawn = 0.15; finalStarted = false; lastSecTick = 6; hitstop = 0; shakeT = 0;
  cat.mode = 'idle'; cat.t = 0; cat.angryT = 0; cat.ghosts = [];
  resetHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elHud.classList.remove('hidden');
  elCountOverlay.classList.remove('hidden');
  countT = 0; countIdx = -1;
  // first tick
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '사냥!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    container.dataset.v42Phase = 'play';
    elapsed = 0; nextSpawn = 0.12;
  }
}
/* v4.3.2 (M-3) — 미니게임 결과 화면 한 줄 대조: 예고 보상 → 획득 등급 → 이 등급 지급 */
function renderResultCompare(gradeKey, gradeTitle) {
  const el = elResultCompare;
  if (!el) return;
  const parts = mctx.gradeTableParts || null;
  const key = String(gradeKey || 'D').toUpperCase();
  const pct = { S: 120, A: 110, B: 100, C: 90, D: 80, F: 60 }[key] || 80;
  const paid = parts && parts.byPct ? parts.byPct[key] : `성장·엽전 ${pct}%`;
  // v4.10.2 (뮤즈⑤) — 예고는 획득 등급의 지급표 행(byPct[key])으로: 예고 == 이 등급 지급 == 실제 반영
  const hasParts = !!(parts && parts.byPct);
  const plan = String(mctx.planDirectText || mctx.planAutoText || '');
  const promised = hasParts ? parts.byPct[key] : plan;
  el.textContent = '';
  const main = document.createElement('div');
  main.textContent = `🔎 예고${hasParts ? `(${key} ${pct}% 지급표)` : (plan ? '(직접 B 100%~S 120%)' : '')}${promised ? `: ${promised}` : ''} → 획득 등급 ${key}(${gradeTitle}) → 이 등급 지급 ${pct}%: ${paid}`;
  const note = document.createElement('small');
  note.textContent = '※ 지급에는 사냥놀이 자체 보상(야생·호기심 등)이 더해지고, 사냥 활동 고유의 순응 -1 같은 트레이드오프는 등급과 무관하게 유지돼요. 실제 반영은 결과 확인 후 실행창에 표시됩니다.';
  el.append(main, note);
  el.hidden = false;
  el.dataset.resultCompareGrade = key;
  container.dataset.resultCompare = `예고 → ${key} → ${paid}`;
}

function endRound() {
  state = 'result';
  setFever(false);
  elHud.classList.add('hidden');
  elFinal.classList.remove('final');
  elFinalTag.classList.add('hidden');
  entities = [];
  cat.mode = 'happy'; cat.t = 0;
  sfx.fanfare();
  // rank
  let rank = RANKS[RANKS.length - 1];
  for (const r of RANKS) { if (score >= r.min) { rank = r; break; } }
  lastRank = rank;
  container.dataset.v42Phase = 'result';
  container.dataset.v42Grade = rank.key;
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  renderResultCompare(rank.key, rank.title);
  elMaxCombo.textContent = String(maxCombo);
  // caught icons
  elCaughtRow.innerHTML = '';
  PREY_ORDER.forEach((k) => {
    const n = caughtCounts[k] || 0;
    const div = document.createElement('div');
    div.className = 'caught-item' + (n === 0 ? ' zero' : '');
    div.innerHTML = `<img src="assets/art/minigames/hunt/${'prey_' + k}.webp" alt=""><span>×${n}</span>`;
    elCaughtRow.appendChild(div);
  });
  elResult.classList.remove('hidden');
  // count-up
  const target = Math.round(score);
  const t0 = performance.now();
  elFinalScore.textContent = '0';
  const tickUp = (now) => {
    if (state !== 'result') return;
    const k = clamp((now - t0) / 650, 0, 1);
    const e = easeOutCubic(k);
    elFinalScore.textContent = String(Math.round(target * e));
    if (k < 1) raf(tickUp);
  };
  raf(tickUp);
}

// ---------------------------------------------------------------- spawning
function getPhase(e) {
  if (e < 7) return { name: 'warm', interval: 0.95, life: 2.05, tele: 0.60, maxConc: 3, hazard: 0, sparrow: 0.05, gold: 0.015 };
  if (e < 14) return { name: 'active', interval: 0.72, life: 1.65, tele: 0.52, maxConc: 4, hazard: 0.17, sparrow: 0.18, gold: 0.07 };
  return { name: 'climax', interval: 0.53, life: 1.40, tele: 0.45, maxConc: 5, hazard: 0.20, sparrow: 0.20, gold: 0.17 };
}
function isSpotFree(normList, i) { return !entities.some((e) => e.spotList === normList && e.spotIdx === i); }
function pickFreeSpot(list) {
  const free = [];
  for (let i = 0; i < list.length; i++) if (isSpotFree(list[i], i)) free.push(i);
  if (!free.length) return -1;
  return pick(free);
}
function pickKind(ph) {
  const hasAir = entities.some((e) => e.habitat === 'air');
  if (Math.random() < ph.gold) return 'golden_carp';
  if (!hasAir && Math.random() < ph.sparrow) return 'sparrow';
  if (Math.random() < ph.hazard) return Math.random() < 0.55 ? 'toad' : 'bug';
  const r = Math.random();
  if (r < 0.5) return 'grasshopper';
  if (r < 0.86) return 'mouse';
  return 'crucian';
}
function spawnEntity() {
  const ph = getPhase(elapsed);
  let kind = null, list = null, idx = -1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const k = pickKind(ph);
    const def = KINDS[k];
    if (def.habitat === 'air') {
      if (!entities.some((e) => e.habitat === 'air')) { kind = k; list = AIR_LANES; idx = Math.floor(Math.random() * AIR_LANES.length); break; }
    } else if (def.habitat === 'water') {
      const i = pickFreeSpot(WATER_SPOTS);
      if (i >= 0) { kind = k; list = WATER_SPOTS; idx = i; break; }
    } else {
      const i = pickFreeSpot(GRASS_SPOTS);
      if (i >= 0) { kind = k; list = GRASS_SPOTS; idx = i; break; }
    }
  }
  if (!kind) return false;
  const def = KINDS[kind];
  const spot = list[idx];
  const s = sf() * (spot.s || 1);
  const e = {
    id: nextId++, kind, def, hazard: !def.good, habitat: def.habitat,
    spotList: list, spotIdx: idx,
    normX: spot.x, normY: spot.y,
    w: def.w * s, h: def.h * s,
    hitR: Math.max(def.w, def.h) * s * 0.5 * def.hit,
    phase: 'tele', t: 0,
    teleDur: ph.tele + rand(-0.05, 0.07),
    lifeDur: ph.life * rand(0.86, 1.14),
    retreatDur: 0.16,
    dead: false, seed: Math.random() * 10,
    bx: 0, by: 0, cx: 0, cy: 0,
    lane: def.habitat === 'air' ? spot : null,
    bobPhase: Math.random() * 6,
  };
  if (e.habitat === 'air') {
    const p0 = imgToStage(spot.x0, spot.y0);
    e.bx = p0.x; e.by = p0.y; e.cx = p0.x; e.cy = p0.y;
    sfx.flutter();
  } else {
    const p = imgToStage(spot.x, spot.y);
    e.bx = p.x; e.by = p.y;
    const c = entityCenter(e); e.cx = c.x; e.cy = c.y;
    if (e.habitat === 'water') sfx.waterAmb(); else sfx.rustle();
  }
  entities.push(e);
  return true;
}
function entityCenter(e) {
  if (e.habitat === 'air') return { x: e.cx, y: e.cy };
  if (e.habitat === 'water') return { x: e.bx, y: e.by - e.h * 0.28 };
  return { x: e.bx, y: e.by - e.h * 0.5 };
}
function reflowEntities() {
  // after resize, recompute stage positions from normalised spots
  entities.forEach((e) => {
    if (e.habitat === 'air') return; // handled by lane t next frame
    const p = imgToStage(e.normX, e.normY);
    e.bx = p.x; e.by = p.y;
    const c = entityCenter(e); e.cx = c.x; e.cy = c.y;
  });
}

// ---------------------------------------------------------------- gameplay events
function catHomePoint() { return imgToStage(CAT_HOME.x, CAT_HOME.y); }
function lungeTo(tx, ty, slash) {
  const hp = catHomePoint();
  cat.mode = 'lunge'; cat.t = 0; cat.dur = 0.30;
  cat.fromX = hp.x; cat.fromY = hp.y - 66 * sf();
  cat.toX = tx; cat.toY = ty + 6;
  cat.flip = tx < hp.x ? -1 : 1;
  cat.slash = slash;
  cat.ghosts = [];
  sfx.whoosh();
  if (slash) addSlash(tx, ty, Math.atan2(ty - (hp.y - 66 * sf()), tx - hp.x));
}
function catchPrey(e) {
  e.dead = true;
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  const wasFever = fever;
  const nowFever = combo >= 5;
  let gain = e.def.base * (nowFever ? 2 : 1);
  setScore(score + gain, true);
  caughtCounts[e.kind] = (caughtCounts[e.kind] || 0) + 1;
  refreshCombo(true);
  const c = entityCenter(e);
  const golden = e.kind === 'golden_carp';
  hitstop = Math.max(hitstop, golden ? 0.062 : 0.045);
  shakeIt(golden ? 7.5 : 3.4, golden ? 0.22 : 0.15);

  // particles by habitat
  if (e.habitat === 'water') {
    spawnParticles('drop', c.x, c.y, golden ? 18 : 13, { colors: PAL.drop, round: true, sMin: 4, sMax: 9, up: 110, g: 520 });
    spawnParticles('spark', c.x, c.y, golden ? 12 : 4, { colors: golden ? PAL.gold : PAL.drop, sMin: 5, sMax: 10, up: 60, g: 120, dMax: 0.5 });
  } else if (e.habitat === 'air') {
    spawnParticles('feather', c.x, c.y, 11, { colors: PAL.feather, sMin: 5, sMax: 9, up: 40, g: 150, drag: 2.4 });
    spawnParticles('petal', c.x, c.y, 5, { colors: PAL.petal, sMin: 4, sMax: 7, up: 30, g: 160 });
  } else {
    spawnParticles('leaf', c.x, c.y, 12, { colors: PAL.leaf, sMin: 5, sMax: 10, up: 80, g: 360 });
    spawnParticles('petal', c.x, c.y, 5, { colors: PAL.petal, sMin: 4, sMax: 7, up: 60, g: 260 });
  }
  if (golden) {
    spawnParticles('spark', c.x, c.y, 22, { colors: PAL.gold, sMin: 6, sMax: 12, up: 90, g: 140, drag: 1.8, dMax: 0.8 });
    spawnParticles('petal', c.x, c.y, 10, { colors: PAL.gold, sMin: 5, sMax: 9, up: 120, g: 200 });
  }

  // popups
  if (golden) {
    popup(`대박! +${gain}`, c.x, c.y - 22, { color: '#ffe066', stroke: '#7a3a00', size: 32, dur: 1.1 });
    sfx.golden();
  } else {
    popup(`+${gain}`, c.x, c.y - 16, { color: nowFever ? '#ffe066' : '#fff8e2', stroke: nowFever ? '#7a3a00' : '#5a3311', size: 27 });
    sfx.chime(combo);
  }
  if (combo === 5 || combo === 10 || combo === 15 || combo === 20) {
    popup(`x${combo} 콤보!`, c.x, c.y - 54, { color: '#ff8a1e', stroke: '#fff6d8', size: 30, dur: 1.15, vy: 44 });
  }
  if (!wasFever && nowFever) {
    setFever(true);
    sfx.fever();
    popup('피버 타임! x2', vw / 2, vh * 0.30, { color: '#ffd83d', stroke: '#7a3200', size: 34, dur: 1.3, vy: 36 });
    spawnParticles('spark', vw / 2, vh * 0.30, 16, { colors: PAL.gold, sMin: 6, sMax: 12, up: 40, g: 80, dMax: 0.9 });
  }
  lungeTo(c.x, c.y, true);
}
function hitHazard(e) {
  e.dead = true;
  combo = 0;
  setFever(false);
  const gain = e.def.base; // negative
  setScore(Math.max(0, score + gain), true);
  refreshCombo(true);
  const c = entityCenter(e);
  hitstop = Math.max(hitstop, 0.055);
  shakeIt(9.5, 0.3);
  spawnParticles('puff', c.x, c.y, 15, { colors: PAL.toxic, sMin: 6, sMax: 13, up: 60, g: 120, drag: 2.2, dMax: 0.7 });
  spawnParticles('spark', c.x, c.y, 8, { colors: ['#c15be0', '#ff9f1c'], sMin: 5, sMax: 9, up: 70, g: 200 });
  popup(`${gain} 앗!`, c.x, c.y - 16, { color: '#ff5347', stroke: '#fff3d6', size: 29 });
  sfx.hazard();
  cat.mode = 'angry'; cat.t = 0; cat.angryT = 0.55; cat.lungeActive = false;
  // popup near cat too
  popup('으악!', vw / 2, vh - 168 * sf(), { color: '#ff5347', stroke: '#fff3d6', size: 24, dur: 0.8 });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }

function tapAt(px, py) {
  if (state !== 'play') return;
  let best = null, bestD = 1e9;
  for (const e of entities) {
    if (e.phase !== 'out' || e.dead) continue;
    const c = entityCenter(e);
    const d = Math.hypot(px - c.x, py - c.y);
    if (d < e.hitR && d < bestD) { best = e; bestD = d; }
  }
  if (best) {
    if (best.hazard) hitHazard(best); else catchPrey(best);
  } else {
    // generous empty tap: cat still pounces, no combo break
    lungeTo(px, py, false);
    sfx.miss();
  }
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  elapsed += dt;
  // final 5 seconds tension
  if (elapsed >= 15 && !finalStarted) {
    finalStarted = true;
    elFinal.classList.add('final');
    elFinalTag.classList.remove('hidden');
  }
  // timer
  const remain = Math.max(0, ROUND_TIME - elapsed);
  elTime.textContent = remain.toFixed(1);
  elTimeBar.style.width = (remain / ROUND_TIME * 100).toFixed(2) + '%';
  elTimeBar.classList.toggle('low', remain <= 5);
  const secCeil = Math.ceil(remain);
  if (secCeil < lastSecTick) {
    lastSecTick = secCeil;
    if (secCeil > 0 && secCeil <= 5) sfx.tick();
  }
  if (remain <= 0) { endRound(); return; }

  // spawns
  const ph = getPhase(elapsed);
  nextSpawn -= dt;
  if (nextSpawn <= 0) {
    const alive = entities.filter((e) => !e.dead && e.phase !== 'retreat').length;
    if (alive < ph.maxConc) spawnEntity();
    let iv = ph.interval;
    if (fever) iv *= 0.78;
    if (elapsed >= 15) iv *= 0.9;
    nextSpawn = iv * rand(0.82, 1.15);
  }

  // entities
  for (const e of entities) {
    e.t += dt;
    if (e.phase === 'tele' && e.t >= e.teleDur) {
      e.phase = 'out'; e.t = 0;
      if (e.habitat === 'water' && !e.dead) {
        // audible pop handled lightly
      }
    } else if (e.phase === 'out') {
      const dur = e.habitat === 'air' ? e.lifeDur + 0.25 : e.lifeDur;
      if (e.t >= dur) {
        if (e.habitat === 'air') { e.dead = true; }
        else { e.phase = 'retreat'; e.t = 0; }
      }
      if (e.habitat === 'air' && !e.dead) {
        const u = clamp(e.t / (e.lifeDur + 0.25), 0, 1);
        const L = e.lane;
        const a = imgToStage(L.x0, L.y0), b = imgToStage(L.x1, L.y1);
        const x = lerp(a.x, b.x, u);
        const y = lerp(a.y, b.y, u) + Math.sin(Math.PI * u) * L.arc * view.dh + Math.sin(time * 17 + e.bobPhase) * 5;
        e.cx = x; e.cy = y;
      }
    } else if (e.phase === 'retreat' && e.t >= e.retreatDur) {
      e.dead = true;
    }
  }
  entities = entities.filter((e) => !e.dead);

  // golden carp ambient sparkles
  for (const e of entities) {
    if (e.kind === 'golden_carp' && e.phase === 'out' && Math.random() < dt * 14) {
      const c = entityCenter(e);
      particles.push({ kind: 'spark', x: c.x + rand(-e.w * 0.45, e.w * 0.45), y: c.y + rand(-e.h * 0.3, e.h * 0.3), vx: rand(-12, 12), vy: rand(-46, -14), g: -20, drag: 0.6, rot: rand(0, 6), vr: rand(-4, 4), size: rand(4, 8), t: 0, dur: rand(0.4, 0.75), color: pick(PAL.gold), round: false });
    }
  }
}

function updateFX(dt) {
  // popups
  for (const p of popups) p.t += dt;
  popups = popups.filter((p) => p.t < p.dur);
  // particles
  for (const p of particles) {
    p.t += dt;
    p.vx *= Math.exp(-p.drag * dt);
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  particles = particles.filter((p) => p.t < p.dur);
  // slashes
  for (const s of slashes) s.t += dt;
  slashes = slashes.filter((s) => s.t < s.dur);
  // cat
  if (cat.mode === 'lunge') {
    cat.t += dt / cat.dur;
    if (cat.t >= 1) { cat.mode = 'idle'; cat.t = 0; cat.ghosts = []; }
  } else if (cat.mode === 'angry') {
    cat.t += dt;
    if (cat.t >= cat.angryT) { cat.mode = 'idle'; cat.t = 0; }
  }
  // shake
  if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  // ambient
  updateAmbient(dt);
}

// ---------------------------------------------------------------- ambient life
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 7; i++) ambient.push(newAmbigPetal(true));
  ambient.push({ type: 'butterfly', x: rand(0.3, 0.7), y: rand(0.35, 0.5), tx: rand(0.3, 0.7), ty: rand(0.33, 0.5), t: 0, change: rand(1, 3), ph: rand(0, 6), hue: pick(['#ffd95a', '#fff1b0', '#ffb0c8']) });
  ambient.push({ type: 'butterfly', x: rand(0.15, 0.4), y: rand(0.5, 0.65), tx: rand(0.2, 0.5), ty: rand(0.45, 0.62), t: 0, change: rand(1, 3), ph: rand(0, 6), hue: pick(['#ffffff', '#cfe8ff']) });
  for (let i = 0; i < 5; i++) ambient.push({ type: 'shimmer', spot: i, t: rand(0, 1), dur: rand(0.7, 1.4), dx: rand(-0.04, 0.04), dy: rand(-0.02, 0.02), size: rand(3, 6) });
  for (let i = 0; i < 4; i++) ambient.push({ type: 'grass', x: rand(0.1, 0.9), y: rand(0.42, 0.85), ph: rand(0, 6), n: 4 + Math.floor(rand(0, 3)) });
}
function newAmbigPetal(anywhere) {
  return {
    type: Math.random() < 0.55 ? 'petal' : 'leaf',
    x: anywhere ? rand(0, 1) : rand(-0.05, 0.4),
    y: anywhere ? rand(0.15, 0.85) : rand(0.15, 0.45),
    vx: rand(0.012, 0.035), vy: rand(0.008, 0.022),
    rot: rand(0, 6), vr: rand(-1.6, 1.6),
    size: rand(3.5, 7), ph: rand(0, 6),
    color: Math.random() < 0.55 ? pick(PAL.petal) : pick(PAL.leaf),
  };
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    if (a.type === 'petal' || a.type === 'leaf') {
      a.x += a.vx * dt + Math.sin(time * 1.3 + a.ph) * 0.008 * dt;
      a.y += a.vy * dt;
      a.rot += a.vr * dt;
      if (a.x > 1.08 || a.y > 1.02) ambient[i] = newAmbigPetal(false);
    } else if (a.type === 'butterfly') {
      a.t += dt; a.change -= dt;
      if (a.change <= 0) { a.tx = clamp(a.x + rand(-0.14, 0.14), 0.12, 0.88); a.ty = clamp(a.y + rand(-0.1, 0.1), 0.3, 0.68); a.change = rand(1.4, 3.2); }
      a.x += (a.tx - a.x) * Math.min(1, dt * 1.1) + Math.sin(time * 2.4 + i) * 0.0012;
      a.y += (a.ty - a.y) * Math.min(1, dt * 1.1) + Math.cos(time * 3.1 + i) * 0.0012;
    } else if (a.type === 'shimmer') {
      a.t += dt;
      if (a.t > a.dur) { a.t = 0; a.dur = rand(0.7, 1.5); a.dx = rand(-0.05, 0.05); a.dy = rand(-0.025, 0.025); a.size = rand(3, 6.5); }
    }
  }
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, view.dx, view.dy, view.dw, view.dh);
  }
}
function fitSprite(img, cx, cy, boxW, boxH, o = {}) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const k = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip || 1) * (o.sx || 1), o.sy || 1);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawBgGrassSprite(key, cx, cy, boxW, boxH, o = {}) {
  // anchor bottom at cy, box height boxH
  fitSprite(IMG[key], cx, cy - boxH / 2, boxW, boxH, o);
}

function drawAmbient() {
  for (const a of ambient) {
    if (a.type === 'petal' || a.type === 'leaf') {
      const p = imgToStage(a.x, a.y);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a.rot);
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = a.color;
      ctx.beginPath();
      if (a.type === 'petal') ctx.ellipse(0, 0, a.size, a.size * 0.55, 0, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, a.size * 1.25, a.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = 'rgba(90,60,30,.65)'; ctx.lineWidth = 0.8;
      if (a.type === 'leaf') { ctx.beginPath(); ctx.moveTo(-a.size * 1.1, 0); ctx.lineTo(a.size * 1.1, 0); ctx.stroke(); }
      ctx.restore();
    } else if (a.type === 'butterfly') {
      const p = imgToStage(a.x, a.y);
      const flap = Math.abs(Math.sin(time * 11 + a.x * 40));
      ctx.save();
      ctx.translate(p.x, p.y + Math.sin(time * 6 + a.ph) * 3);
      ctx.rotate(Math.sin(time * 3 + a.x * 9) * 0.25);
      ctx.globalAlpha = 0.9;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * (0.35 + flap * 0.75), 1);
        ctx.fillStyle = a.hue;
        ctx.beginPath(); ctx.ellipse(5.5, -3, 6, 4.2, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(4, 2.5, 4, 3.2, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(90,60,20,.45)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath(); ctx.ellipse(0, 0, 1.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (a.type === 'shimmer') {
      const sp = WATER_SPOTS[a.spot % WATER_SPOTS.length];
      const p = imgToStage(sp.x + a.dx, sp.y + a.dy);
      const k = Math.sin((a.t / a.dur) * Math.PI);
      if (k <= 0) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = k * 0.75;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const s = a.size * (0.6 + k * 0.5);
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0); ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
      ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0); ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
      ctx.fill();
      ctx.restore();
    } else if (a.type === 'grass') {
      const p = imgToStage(a.x, a.y);
      const sway = Math.sin(time * 1.7 + a.ph) * 0.14;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = 'rgba(70,115,45,.55)';
      ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (let i = 0; i < a.n; i++) {
        const off = (i - (a.n - 1) / 2) * 5.5;
        const h = 15 + (i % 2) * 6;
        ctx.beginPath();
        ctx.moveTo(off, 0);
        ctx.quadraticCurveTo(off + sway * 12, -h * 0.6, off + sway * 24 + off * 0.3, -h);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function drawTelegraph(e) {
  const k = clamp(e.t / e.teleDur, 0, 1);
  if (e.habitat === 'water') {
    // expanding ripples + sparkles
    for (let i = 0; i < 3; i++) {
      const rk = (k * 1.4 + i * 0.3) % 1;
      const rx = lerp(8, e.w * 0.62, rk);
      ctx.save();
      ctx.globalAlpha = (1 - rk) * 0.85;
      ctx.strokeStyle = 'rgba(245,252,255,.95)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (Math.random() < 0.25) spawnParticles('spark', e.bx + rand(-14, 14), e.by, 1, { colors: PAL.drop, sMin: 3, sMax: 6, up: 50, g: 240, dMax: 0.4 });
  } else if (e.habitat === 'air') {
    // leaf flutter warning at entry
    const a = e.lane;
    const p0 = imgToStage(a.x0, a.y0);
    ctx.save();
    ctx.translate(p0.x, p0.y);
    for (let i = 0; i < 3; i++) {
      const rk = (k + i * 0.33) % 1;
      ctx.globalAlpha = (1 - rk) * 0.8;
      ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 12 + rk * 30, 8 + rk * 20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (Math.random() < 0.3) spawnParticles('leaf', p0.x, p0.y, 1, { colors: PAL.leaf, sMin: 4, sMax: 7, up: 40, g: 160, dMax: 0.45 });
  } else {
    // rustling grass blades + dust
    const n = 7;
    ctx.save();
    ctx.translate(e.bx, e.by + 2);
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 6.2;
      const h = 20 + (i % 3) * 7 + k * 8;
      const sw = Math.sin(time * 34 + i * 1.7 + e.seed) * (4 + k * 12);
      const g = ctx.createLinearGradient(0, 0, 0, -h);
      g.addColorStop(0, 'rgba(52,98,32,.95)');
      g.addColorStop(1, 'rgba(150,196,80,.95)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(off, 0);
      ctx.quadraticCurveTo(off + sw * 0.35, -h * 0.6, off + sw, -h);
      ctx.stroke();
    }
    ctx.restore();
    if (Math.random() < 0.35) {
      particles.push({ kind: 'leaf', x: e.bx + rand(-16, 16), y: e.by - rand(2, 14), vx: rand(-26, 26), vy: rand(-70, -28), g: 260, drag: 1.4, rot: rand(0, 6), vr: rand(-8, 8), size: rand(3.5, 6), t: 0, dur: rand(0.3, 0.5), color: pick(PAL.leaf), round: false });
    }
  }
}

function drawGrassTuftOverlay(x, y, w, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  const sway = Math.sin(time * 3 + seed) * 0.06;
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * (w * 0.16);
    const h = 11 + (i % 2) * 5;
    ctx.strokeStyle = i % 2 ? 'rgba(74,122,40,.92)' : 'rgba(110,160,60,.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(off, 3);
    ctx.quadraticCurveTo(off + sway * 10, -h * 0.5, off + off * 0.25 + sway * 20, -h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEntity(e) {
  const def = e.def;
  const key = e.hazard ? 'hazard_' + e.kind : 'prey_' + e.kind;
  const sprite = IMG[key];

  if (e.hazard && e.phase !== 'retreat') {
    // soft warning aura
    const c = entityCenter(e);
    const pulse = 0.5 + 0.5 * Math.sin(time * 9 + e.seed);
    const g = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, Math.max(e.w, e.h) * 0.8);
    const col = e.kind === 'toad' ? 'rgba(150,50,200,' : 'rgba(220,40,30,';
    g.addColorStop(0, col + (0.30 + pulse * 0.18) + ')');
    g.addColorStop(1, col + '0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(e.w, e.h) * 0.8, 0, Math.PI * 2); ctx.fill();
    // v4.2 — 위험물(독두꺼비=보라 · 가시벌레=붉은) 둘레에 한눈에 구분되는 위험 테두리 링
    if (e.phase === 'out' || e.phase === 'retreat') {
      const ringR = Math.max(e.w, e.h) * 0.60 * (1 + 0.055 * Math.sin(time * 6.2 + e.seed));
      const isToad = e.kind === 'toad';
      ctx.save();
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = isToad
        ? `rgba(170, 74, 236, ${0.66 + pulse * 0.30})`
        : `rgba(236, 54, 40, ${0.66 + pulse * 0.30})`;
      ctx.shadowColor = isToad ? 'rgba(150, 50, 220, 0.95)' : 'rgba(230, 50, 30, 0.95)';
      ctx.shadowBlur = 12;
      ctx.setLineDash([8, 5]);
      ctx.lineDashOffset = -time * 30;
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = isToad ? 'rgba(255, 238, 255, 0.85)' : 'rgba(255, 246, 226, 0.85)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, ringR + 5.5, 0, Math.PI * 2);
      ctx.stroke();
      // 작은 경고 표식
      ctx.shadowBlur = 0;
      ctx.font = '900 15px "Noto Sans KR","Apple SD Gothic Neo",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(60, 20, 30, 0.9)';
      ctx.strokeText('!', c.x + ringR * 0.78, c.y - ringR * 0.78);
      ctx.fillStyle = isToad ? '#f3d5ff' : '#ffe3d6';
      ctx.fillText('!', c.x + ringR * 0.78, c.y - ringR * 0.78);
      ctx.restore();
    }
  }

  if (e.kind === 'golden_carp' && e.phase === 'out') {
    // golden glow
    const c = entityCenter(e);
    const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, e.w * 0.85);
    g.addColorStop(0, 'rgba(255,225,110,.85)');
    g.addColorStop(0.5, 'rgba(255,190,50,.42)');
    g.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(c.x, c.y, e.w * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (e.phase === 'tele') return; // telegraph drawn separately

  if (e.phase === 'out') {
    const inK = clamp(e.t / 0.15, 0, 1);
    const pop = easeOutBack(inK);
    const total = e.habitat === 'air' ? e.lifeDur + 0.25 : e.lifeDur;
    const outK = clamp((e.t - (total - 0.22)) / 0.22, 0, 1); // last 0.22s quiver before leaving
    const quiver = Math.sin(time * 40 + e.seed) * 0.05 * outK;
    const c = entityCenter(e);

    if (e.habitat === 'water') {
      // ripple under fish
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by + 3, e.w * 0.4 * pop, e.w * 0.13 * pop, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      // clip above waterline so fish emerges from the water
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, vw, e.by + 4); ctx.clip();
      const rise = (1 - inK) * e.h * 0.7;
      const cy = e.by - e.h * 0.28 + rise;
      const rot = -0.06 + Math.sin(time * 9 + e.seed) * 0.06 + quiver;
      fitSprite(sprite, e.bx, cy, e.w * pop, e.h * pop, { rot, flip: e.normX > 0.7 ? -1 : 1 });
      ctx.restore();
    } else if (e.habitat === 'air') {
      // shadow on meadow below
      const shY = c.y + e.h * 0.62;
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#1e3312';
      ctx.beginPath(); ctx.ellipse(c.x, shY, e.w * 0.34, e.h * 0.10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // motion streaks
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const dir = e.lane.x1 > e.lane.x0 ? 1 : -1;
      for (let i = 0; i < 2; i++) {
        const yy = c.y - 8 + i * 18;
        ctx.beginPath(); ctx.moveTo(c.x - dir * (e.w * 0.42), yy); ctx.lineTo(c.x - dir * (e.w * 0.75), yy + 2); ctx.stroke();
      }
      ctx.restore();
      const rot = Math.sin(time * 15 + e.seed) * 0.09 + 0.02;
      fitSprite(sprite, c.x, c.y, e.w * pop, e.h * pop, { rot, flip: dir < 0 ? -1 : 1, sy: 1 + Math.sin(time * 22 + e.seed) * 0.06 });
    } else {
      const bounce = inK < 1 ? 0 : Math.sin(clamp((e.t - 0.15) / 0.22, 0, 1) * Math.PI) * 3.5 * (e.t < 0.37 ? 1 : 0);
      const cy = e.by - e.h * 0.5 - bounce;
      const rot = Math.sin(time * 5 + e.seed) * 0.04 + quiver;
      fitSprite(sprite, e.bx, cy, e.w * pop, e.h * pop, { rot });
      if (e.habitat === 'grass' && e.def && e.kind !== 'mouse') drawGrassTuftOverlay(e.bx, e.by + 3, e.w * 0.8, e.seed);
      else if (e.kind === 'mouse') drawGrassTuftOverlay(e.bx, e.by + 4, e.w * 0.9, e.seed);
    }
    // tiny sparkle marker on golden once in a while
  } else if (e.phase === 'retreat') {
    const k = clamp(e.t / e.retreatDur, 0, 1);
    const c = entityCenter(e);
    if (e.habitat === 'water') {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, vw, e.by + 4); ctx.clip();
      fitSprite(sprite, e.bx, e.by - e.h * 0.28 + k * e.h * 0.55, e.w * (1 - k * 0.4), e.h * (1 - k * 0.4), { rot: 0.08, alpha: 1 - k * 0.6, flip: e.normX > 0.7 ? -1 : 1 });
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(e.bx, e.by + 3, e.w * 0.35 * (0.6 + k * 0.5), e.w * 0.11 * (0.6 + k * 0.5), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else {
      fitSprite(sprite, e.bx, e.by - e.h * 0.5 * (1 - k * 0.3) + k * e.h * 0.22, e.w * (1 - k * 0.35), e.h * (1 - k * 0.35), { alpha: 1 - k * 0.7 });
      drawGrassTuftOverlay(e.bx, e.by + 3, e.w * 0.8, e.seed);
    }
  }
}

function catSpriteKey(st) { return `cat_${breed}_${st}`; }

function drawCat() {
  const hp = catHomePoint();
  const s = sf();
  if (cat.mode === 'lunge') {
    const p = clamp(cat.t, 0, 1);
    let q, atTarget = false;
    if (p < 0.36) { q = easeOutCubic(p / 0.36); }
    else if (p < 0.52) { q = 1; atTarget = true; }
    else { q = 1 - easeInOutCubic((p - 0.52) / 0.48); }
    const x = lerp(cat.fromX, cat.toX, q);
    const y = lerp(cat.fromY, cat.toY, q) - Math.sin(Math.PI * q) * 16;
    // ghosts (afterimage)
    const jumpW = 168 * s, jumpH = 94 * s;
    cat.ghosts.push({ x, y, flip: cat.flip, a: 0.34 });
    if (cat.ghosts.length > 4) cat.ghosts.shift();
    for (const g of cat.ghosts) { g.a *= 0.72; fitSprite(IMG[catSpriteKey('jump')], g.x - cat.flip * 14, g.y, jumpW, jumpH, { flip: cat.flip, alpha: g.a * 0.55, rot: cat.flip * 0.05 }); }
    const dir = Math.atan2(cat.toY - cat.fromY, Math.abs(cat.toX - cat.fromX) + 1e-3);
    const rot = clamp(dir * 0.5, -0.45, 0.45) * (p < 0.5 ? 1 : 0.4) * (cat.toX >= cat.fromX ? 1 : -1) * 0.8;
    const stretch = 1 + (atTarget ? 0.10 : 0.16 * Math.sin(p * Math.PI));
    fitSprite(IMG[catSpriteKey('jump')], x, y, jumpW * stretch, jumpH / Math.sqrt(stretch), { flip: cat.flip, rot: rot + Math.sin(time * 40) * 0.02 });
    return;
  }
  if (cat.mode === 'angry') {
    const k = cat.t / cat.angryT;
    const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
    const rot = Math.sin(time * 54) * (1 - k) * 0.10;
    fitSprite(IMG[catSpriteKey('angry')], hp.x + sh, hp.y - 64 * s, 136 * s, 128 * s, { rot });
    // dizzy stars
    for (let i = 0; i < 3; i++) {
      const a = time * 9 + i * (Math.PI * 2 / 3);
      const sx = hp.x + Math.cos(a) * 42 * s, sy = hp.y - 132 * s + Math.sin(a) * 10 * s;
      drawStar(sx, sy, 8 * s, '#ffe066', (1 - k) * 0.95 + 0.05);
    }
    return;
  }
  if (cat.mode === 'happy') {
    // seated smiling cat after the round
    fitSprite(IMG[catSpriteKey('happy')], hp.x, hp.y - 64 * s, 96 * s, 128 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    return;
  }
  // idle crouched hunter — breathing + subtle sway
  const breathe = Math.sin(time * 2.4) * 0.022 + 1;
  fitSprite(IMG[catSpriteKey('hunt')], hp.x, hp.y - 68.5 * s, 152 * s, 137 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.2) * 0.012 });
}

function drawStar(x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.42;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawSlashes() {
  for (const s of slashes) {
    const k = s.t / s.dur;
    const e = easeOutCubic(clamp(k / 0.6, 0, 1));
    const fade = 1 - clamp((k - 0.45) / 0.55, 0, 1);
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.ang);
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr = lerp(16, 56, e) - i * 9;
      const spread = 0.95 - i * 0.1;
      ctx.strokeStyle = i === 1 ? '#fff8dc' : '#ffd257';
      ctx.lineWidth = (5.5 - i) * fade;
      ctx.shadowColor = 'rgba(255,200,60,.9)'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, rr), -spread + k * 1.1, spread * 0.55 + k * 1.1);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles() {
  for (const p of particles) {
    const k = p.t / p.dur;
    const a = 1 - clamp((k - 0.6) / 0.4, 0, 1);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.kind === 'spark') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const rr = i % 2 === 0 ? p.size : p.size * 0.36;
        const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = a * 0.75;
      ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'drop' || p.round) {
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = a * 0.7; ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(-p.size * 0.18, -p.size * 0.18, p.size * 0.22, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,65,35,.7)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-p.size * 1.4, 0); ctx.lineTo(p.size * 1.4, 0); ctx.stroke();
    } else if (p.kind === 'petal') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else { // leaf
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(50,85,25,.65)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-p.size * 1.1, 0); ctx.lineTo(p.size * 1.1, 0); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPopups() {
  for (const p of popups) {
    const k = p.t / p.dur;
    const y = p.y - easeOutCubic(k) * p.vy;
    const scale = k < 0.16 ? easeOutBack(k / 0.16) : 1;
    const alpha = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(p.x, y);
    ctx.scale(scale, scale);
    ctx.font = `900 ${p.size}px "Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, p.size * 0.22);
    ctx.strokeStyle = p.stroke;
    ctx.strokeText(p.text, 0, 0);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, 0, 0);
    ctx.restore();
  }
}

function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);
  const sh = shakeT > 0 ? shakeMag * (shakeT / Math.max(shakeDur, 0.001)) : 0;
  const ox = sh ? rand(-1, 1) * sh : 0, oy = sh ? rand(-1, 1) * sh : 0;
  ctx.save();
  ctx.translate(ox, oy);
  drawBg();
  drawAmbient();
  // telegraphs under entities
  for (const e of entities) if (e.phase === 'tele') drawTelegraph(e);
  // entities sorted: ground/water first, air last
  const ground = entities.filter((e) => e.phase !== 'tele' && e.habitat !== 'air').sort((a, b) => a.by - b.by);
  const air = entities.filter((e) => e.phase !== 'tele' && e.habitat === 'air');
  ground.forEach(drawEntity);
  air.forEach(drawEntity);
  // cat
  drawCat();
  // slashes & FX
  drawSlashes();
  drawParticles();
  drawPopups();
  ctx.restore();
}

// ---------------------------------------------------------------- main loop
function frame(ts) {
  raf(frame);
  if (!lastTs) lastTs = ts;
  let dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!ready) { return; }

  if (state === 'play' && hitstop > 0) {
    hitstop -= dt;
    // frozen frame for punchy impact; keep rendering
    render();
    return;
  }

  time += dt;
  if (state === 'countdown') updateCountdown(dt);
  else if (state === 'play') updatePlay(dt);
  updateFX(dt);
  render();
}

// ---------------------------------------------------------------- input
function onPointerDown(ev) {
  if (state !== 'play') return;
  ev.preventDefault();
  initAudio(); resumeAudio();
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left), py = (ev.clientY - r.top);
  tapAt(px, py);
}
canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
canvas.addEventListener('touchstart', (e) => { if (state === 'play') e.preventDefault(); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready) return; initAudio(); resumeAudio(); startCountdown(); });
  // v4.2 — 결과 화면의 '한 판 더/고양이 바꾸기' 대신 [결과 확인 · 돌아가기] → mctx.done
  elConfirmBtn.addEventListener('click', () => {
    if (state !== 'result') return;
    const rank = lastRank || { key: 'D', title: '풀숲 산책 냥이' };
    const caughtTotal = Object.values(caughtCounts).reduce((a, b) => a + b, 0);
    finishGame({
      score: Math.max(0, Math.round(score)),
      grade: rank.key,
      gradeTitle: rank.title,
      bonus: { maxCombo, caught: { ...caughtCounts }, caughtTotal },
      stats: { wild: 1 },
    });
  });
}

// ---------------------------------------------------------------- boot
function onAssetsReady() {
  ready = true;
  buildStartUI();
  // v4.2.1 — 등급별 지급표 한 줄 (실제 지급 계산과 같은 값 · schedule_ui 가 넘겨준다)
  {
    const gt = root.getElementById('gradeTableLine');
    if (gt) {
      const txt = mctx.gradeTable || '등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% (그만두기=자동 70%)';
      gt.textContent = '';
      // v4.5 — 시작 화면(실행 전)에 한 줄 보상 비교: ⚖️ 자동 +X / 직접 성공 시 +Y (차이 +Z)
      const cmpTxt = String(mctx.rewardCompare || '');
      if (cmpTxt) {
        const cmp = document.createElement('div');
        cmp.className = 'reward-compare-line';
        cmp.dataset.rewardCompare = '1';
        cmp.style.cssText = 'font-weight:900;color:#8a3a0c;background:#fff1d6;border:1.5px solid #e8b06a;border-radius:10px;padding:5px 8px;margin-bottom:4px;font-size:11.5px;line-height:1.35;';
        cmp.textContent = cmpTxt;
        gt.appendChild(cmp);
        container.dataset.rewardCompare = cmpTxt;
      }
      const gtLine = document.createElement('div');
      gtLine.textContent = txt;
      gt.appendChild(gtLine);
      gt.hidden = false;
      container.dataset.gradeTable = txt;
    }
  }
  resetHud();
  resize();
  makeAmbient();
  showTitle();
}
function boot() {
  root.querySelectorAll('.breed-panel, .rival-panel').forEach((n) => { n.style.display = 'none'; });
  container.dataset.v42Phase = 'loading';
  /* v4.2 — 품종은 게임 상태(mctx)에서 고정 */
  resize();
  makeAmbient();
  bindUI();
  buildStartUI();
  loadAll().then(() => { if (!assetsOk) console.warn('assets incomplete'); });
  winOn('resize', () => { resize(); reflowEntities(); });
  winOn('orientationchange', () => later(() => { resize(); reflowEntities(); }, 120));
  docOn('pointerdown', () => { initAudio(); resumeAudio(); }, { passive: true });
  raf(frame);
}

// QA / debug hook (read-only snapshot + start helper)
const debugApi = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get score() { return score; },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get fever() { return fever; },
  get elapsed() { return elapsed; },
  get phase() { return state === 'play' ? getPhase(elapsed).name : state; },
  get caught() { return Object.assign({}, caughtCounts); },
  get entities() {
    return entities.filter((e) => e.phase === 'out' && !e.dead).map((e) => {
      const c = entityCenter(e);
      return { id: e.id, kind: e.kind, hazard: e.hazard, x: c.x, y: c.y, r: e.hitR, w: e.w, h: e.h, habitat: e.habitat, t: e.t };
    });
  },
  get tele(){ return entities.filter(e=>e.phase==='tele').length; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get imageStats() {
    const out = {};
    Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; });
    return out;
  },
  start() { startCountdown(); },
  tap(x, y) { tapAt(x, y); },
  debugSpawn(kind) { // QA helper: force a spawn of given kind now (respects spot logic)
    const def = KINDS[kind];
    if (!def) return false;
    const ph = getPhase(elapsed);
    let list = def.habitat === 'water' ? WATER_SPOTS : def.habitat === 'air' ? AIR_LANES : GRASS_SPOTS;
    let idx;
    if (def.habitat === 'air') idx = Math.floor(Math.random() * AIR_LANES.length);
    else { idx = pickFreeSpot(list); if (idx < 0) return false; }
    const spot = list[idx];
    const s = sf() * (spot.s || 1);
    const e = { id: nextId++, kind, def, hazard: !def.good, habitat: def.habitat, spotList: list, spotIdx: idx, normX: spot.x, normY: spot.y,
      w: def.w * s, h: def.h * s, hitR: Math.max(def.w, def.h) * s * 0.5 * def.hit, phase: 'out', t: 0,
      teleDur: 0.5, lifeDur: 2.4, retreatDur: 0.16, dead: false, seed: Math.random() * 10, bx: 0, by: 0, cx: 0, cy: 0,
      lane: def.habitat === 'air' ? spot : null, bobPhase: Math.random() * 6 };
    if (e.habitat === 'air') { const p0 = imgToStage(spot.x0, spot.y0); e.bx = p0.x; e.by = p0.y; e.cx = p0.x; e.cy = p0.y; }
    else { const p = imgToStage(spot.x, spot.y); e.bx = p.x; e.by = p.y; const c = entityCenter(e); e.cx = c.x; e.cy = c.y; }
    entities.push(e);
    return true;
  },
};


  /* ---- v4.2 정리 ---- */
  function unmount() {
    if (!__alive) return;
    __alive = false;
    __rafs.forEach((id) => { try { window.cancelAnimationFrame(id); } catch (e) {} });
    __rafs.clear();
    __timers.forEach((id) => { try { window.clearTimeout(id); } catch (e) {} });
    __timers.clear();
    __intervals.forEach((id) => { try { window.clearInterval(id); } catch (e) {} });
    __intervals.clear();
    __listeners.forEach((fn) => { try { fn(); } catch (e) {} });
    __listeners.length = 0;
    try { if (AC && typeof AC.close === 'function') AC.close(); } catch (e) {}
    try { root.innerHTML = ''; } catch (e) {}
    container.dataset.v42Phase = 'unmounted';
  }

  boot();
  container.__v42Api = debugApi;
  try { (window.__v42Games = window.__v42Games || {})['hunt_play'] = debugApi; window['__hunt'] = debugApi; } catch (e) {}
  return unmount;
}

export default { mount };
