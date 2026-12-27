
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
  --sig-attack:#e23b2e;
  --sig-opening:#f2a51a;
  --sig-rush:#7b4bd6;
  --sig-wait:#1a9d98;
  --font: 'Noto Sans KR','Noto Sans CJK KR','Noto Sans CJK KR Regular','Apple SD Gothic Neo','Malgun Gothic','Nanum Gothic','Noto Color Emoji',sans-serif;
}
*{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}
html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#241610;}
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
  background:radial-gradient(circle at 50% 22%, #5a3b29 0%, #241610 74%);
}
#stage{
  position:relative;
  width:100%;max-width:460px;height:100vh;height:100dvh;
  overflow:hidden;
  background:#d9b88d;
  box-shadow:0 0 60px rgba(0,0,0,.6);
  touch-action:none;
}
#game{
  position:absolute;inset:0;width:100%;height:100%;
  display:block;touch-action:none;
}
.hidden{display:none !important;}

/* ---------- FX layers ---------- */
.fx-edge{
  position:absolute;inset:0;pointer-events:none;z-index:3;opacity:0;
  transition:opacity .18s ease;
}
.fx-edge.sig-attack{
  opacity:1;
  box-shadow:inset 0 0 46px 10px rgba(226,59,46,.55), inset 0 0 140px 30px rgba(226,59,46,.20);
}
.fx-edge.sig-opening{
  opacity:1;
  box-shadow:inset 0 0 46px 10px rgba(255,200,50,.58), inset 0 0 140px 30px rgba(255,170,20,.20);
}
.fx-edge.sig-rush{
  opacity:1;
  box-shadow:inset 0 0 46px 10px rgba(140,90,240,.60), inset 0 0 140px 30px rgba(120,70,220,.24);
}
.fx-edge.sig-wait{
  opacity:1;
  box-shadow:inset 0 0 46px 10px rgba(40,170,165,.58), inset 0 0 140px 30px rgba(20,120,120,.24);
}
.fx-edge.sig-perfect{
  opacity:1;
  box-shadow:inset 0 0 62px 14px rgba(255,244,180,.95), inset 0 0 150px 40px rgba(255,200,60,.42);
}
.fx-edge.sig-finisher{
  opacity:1;
  box-shadow:inset 0 0 58px 12px rgba(255,210,70,.85), inset 0 0 150px 36px rgba(255,140,20,.36);
}
.fx-damage{
  position:absolute;inset:0;pointer-events:none;z-index:4;opacity:0;
  transition:opacity .16s ease;
  box-shadow:inset 0 0 70px 18px rgba(220,40,30,.72), inset 0 0 170px 54px rgba(120,10,10,.42);
}
.fx-damage.on{opacity:1;transition:opacity .05s ease;}
.fx-flash{
  position:absolute;inset:0;pointer-events:none;z-index:5;opacity:0;
  background:radial-gradient(circle at 56% 62%, #fffdf0 0%, rgba(255,244,196,.9) 42%, rgba(255,220,120,0) 80%);
  transition:opacity .24s ease;
}
.fx-flash.on{opacity:1;transition:opacity .03s ease;}

/* ---------- HUD ---------- */
.hud{
  position:absolute;left:0;right:0;top:0;z-index:8;
  display:flex;flex-direction:column;gap:6px;
  padding:calc(8px + env(safe-area-inset-top,0px)) 10px 0;
  pointer-events:none;
}
.hud>*{pointer-events:auto;}
.hud-row1{display:flex;align-items:center;gap:8px;}
.hearts-card{
  display:flex;align-items:center;justify-content:center;gap:2px;
  padding:4px 9px 5px;min-width:0;
  background:rgba(255,248,232,.93);
  border:2px solid #c79a5e;border-radius:16px;
  box-shadow:0 3px 0 rgba(90,60,20,.25), 0 6px 14px rgba(0,0,0,.15);
}
.hp-heart{
  font-size:19px;line-height:1;color:#e8483a;text-shadow:0 1px 0 #8f1f14;
  display:inline-block;transition:color .2s ease, transform .15s ease;
}
.hp-heart.off{color:#d8c6a4;text-shadow:none;transform:scale(.9);}
.hp-heart.pop{animation:heartPop .3s cubic-bezier(.2,1.6,.4,1);}
@keyframes heartPop{0%{transform:scale(1);}45%{transform:scale(1.45) rotate(-8deg);}100%{transform:scale(1);}}
.hp-heart.break{animation:heartBreak .42s ease;}
@keyframes heartBreak{0%{transform:scale(1.25);}35%{transform:scale(1.55) rotate(14deg);}100%{transform:scale(.9);}}
.hearts-card.shake{animation:cardShake .32s ease;}
@keyframes cardShake{0%,100%{transform:translateX(0);}20%{transform:translateX(-5px) rotate(-2deg);}45%{transform:translateX(5px) rotate(2deg);}70%{transform:translateX(-3px);}}

.hud-right{margin-left:auto;display:flex;align-items:center;gap:6px;}
.combo-badge{
  padding:3px 10px 4px;border-radius:14px;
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
@keyframes comboPop{0%{transform:scale(1);}45%{transform:scale(1.32) rotate(-4deg);}100%{transform:scale(1);}}
.icon-btn{
  width:36px;height:36px;border-radius:50%;
  border:2px solid #c79a5e;background:rgba(255,248,232,.93);
  display:flex;align-items:center;justify-content:center;
  padding:0;cursor:pointer;box-shadow:0 2px 0 rgba(90,60,20,.25);
}
.icon-btn svg{width:21px;height:21px;}
.icon-btn.off{opacity:.7;}

.rival-plate{
  background:rgba(255,248,232,.93);
  border:2px solid #c79a5e;border-radius:16px;
  padding:5px 10px 7px;
  box-shadow:0 3px 0 rgba(90,60,20,.25), 0 6px 14px rgba(0,0,0,.15);
  display:flex;flex-direction:column;gap:4px;
}
.rival-top{display:flex;align-items:center;gap:6px;line-height:1;}
.stage-pill{
  font-size:10.5px;font-weight:900;color:#fff8e2;
  background:#b0552a;border-radius:9px;padding:2px 6px 3px;letter-spacing:.5px;
}
.rival-name{font-size:13.5px;font-weight:900;color:var(--ink);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.rival-hp-num{font-size:14px;font-weight:900;color:#c5362b;font-variant-numeric:tabular-nums;}
.rival-bar{height:11px;border-radius:8px;background:#e6d4b0;overflow:hidden;border:1px solid #c79a5e;}
#rivalBar{
  height:100%;width:100%;border-radius:8px;
  background:linear-gradient(90deg,#e2562b,#f5a623 58%,#ffd257);
  box-shadow:inset 0 -2px 0 rgba(120,30,0,.25);
  transition:width .28s cubic-bezier(.2,1.2,.4,1);
}
#rivalBar.low{background:linear-gradient(90deg,#a82419,#e2562b);}
.rival-plate.hurt{animation:plateHurt .3s ease;}
@keyframes plateHurt{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}60%{transform:translateX(5px);}}

/* ---------- KO banner ---------- */
.ko-banner{
  position:absolute;left:50%;top:31%;transform:translate(-50%,-50%) rotate(-3deg);
  z-index:11;pointer-events:none;white-space:nowrap;
  font-size:38px;font-weight:900;letter-spacing:.5px;line-height:1.05;
  color:#fff8e2;
  -webkit-text-stroke:5px #8a3d06;
  paint-order:stroke fill;
  text-shadow:0 5px 0 rgba(80,35,5,.55), 0 0 30px rgba(255,200,60,.95);
  animation:koBanner .55s cubic-bezier(.2,1.6,.45,1) both;
}
@keyframes koBanner{
  0%{transform:translate(-50%,-50%) scale(2.2) rotate(-9deg);opacity:0;}
  55%{transform:translate(-50%,-50%) scale(.92) rotate(-2deg);opacity:1;}
  100%{transform:translate(-50%,-50%) scale(1.04) rotate(-3deg);opacity:1;}
}

/* ---------- Countdown ---------- */
.count-overlay{
  position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;
  pointer-events:none;
  background:radial-gradient(circle at 50% 48%, rgba(255,250,225,0) 30%, rgba(46,26,12,.34) 100%);
}
.count-num{
  font-size:132px;font-weight:900;line-height:1;
  color:#fff6d8;
  -webkit-text-stroke:6px #6b3d12;
  paint-order:stroke fill;
  text-shadow:0 8px 0 rgba(80,45,10,.55), 0 0 34px rgba(255,200,60,.95);
  letter-spacing:-4px;
}
.count-num.go{color:#ffe066;font-size:102px;-webkit-text-stroke:6px #a34700;letter-spacing:0;}
.count-num.tick{animation:countPop .55s cubic-bezier(.2,1.5,.45,1) both;}
@keyframes countPop{
  0%{transform:scale(2.1);opacity:0;}
  28%{transform:scale(.9);opacity:1;}
  48%{transform:scale(1.06);}
  100%{transform:scale(1);opacity:1;}
}

/* ---------- Action dock ---------- */
.dock{
  position:absolute;left:0;right:0;bottom:0;z-index:9;
  display:grid;grid-template-columns:repeat(3,1fr);gap:8px;
  padding:24px 10px calc(10px + env(safe-area-inset-bottom,0px));
  background:linear-gradient(180deg, rgba(40,22,12,0) 0%, rgba(40,22,12,.34) 32%, rgba(40,22,12,.58) 100%);
}
.act-btn{
  position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  height:88px;border-radius:22px;border:3px solid #fff5dd;cursor:pointer;font-family:inherit;
  touch-action:none;color:#fff;text-shadow:0 2px 0 rgba(60,25,0,.55);
  transition:transform .06s ease, filter .12s ease;
}
.act-btn:active,.act-btn.down{transform:scale(.94) translateY(3px);filter:brightness(1.1);}
/* ---- matching-button cue ring / hold dim / mash ---- */
.act-btn::after{
  content:'';position:absolute;inset:-7px;border-radius:27px;pointer-events:none;opacity:0;
  border:4px solid #fffbe6;
  box-shadow:0 0 0 2px rgba(40,20,8,.35), 0 0 22px 5px var(--cue-glow), inset 0 0 14px var(--cue-glow);
  transition:opacity .12s ease;
}
.act-btn::before{
  content:'✋';position:absolute;left:50%;top:32px;transform:translate(-50%,-50%) scale(.9);
  font-size:27px;line-height:1;opacity:0;pointer-events:none;
  filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));
}
.act-block{--cue:#ff6a55;--cue-glow:rgba(255,88,66,.95);}
.act-punch{--cue:#ffd23c;--cue-glow:rgba(255,206,54,.95);}
.act-dodge{--cue:#b28cff;--cue-glow:rgba(150,110,255,.95);}
.dock.cue-strong .act-btn.cue{animation:cueBtnStrong .5s ease-in-out infinite alternate;}
.dock.cue-strong .act-btn.cue::after{opacity:1;animation:cueRingStrong .5s ease-in-out infinite alternate;}
.dock.cue-mid .act-btn.cue::after{opacity:.72;border-width:3px;animation:cueRingMid .62s ease-in-out infinite alternate;}
.dock.cue-min .act-btn.cue::after{opacity:.55;border-width:2px;box-shadow:none;animation:none;}
.act-btn.cue.cuehot::after{border-color:#fffbe6;box-shadow:0 0 0 3px #ffd83d, 0 0 26px 8px #ffe066;}
@keyframes cueRingStrong{
  from{transform:scale(1);box-shadow:0 0 0 2px rgba(40,20,8,.35), 0 0 14px 3px var(--cue-glow), inset 0 0 10px var(--cue-glow);}
  to{transform:scale(1.045);box-shadow:0 0 0 3px #fffbe6, 0 0 30px 10px var(--cue-glow), inset 0 0 20px var(--cue-glow);}
}
@keyframes cueRingMid{
  from{transform:scale(1);}
  to{transform:scale(1.03);}
}
@keyframes cueBtnStrong{
  from{filter:brightness(1) drop-shadow(0 0 0px transparent);}
  to{filter:brightness(1.16) drop-shadow(0 0 14px var(--cue-glow));}
}
.dock.hold .act-btn{filter:grayscale(.65) brightness(.66) saturate(.45);}
.dock.hold .act-btn .act-emoji{opacity:0;}
.dock.hold .act-btn::before{opacity:.9;animation:holdShimmer .6s ease-in-out infinite alternate;}
.dock.hold{background:linear-gradient(180deg, rgba(12,58,56,0) 0%, rgba(12,58,56,.42) 32%, rgba(8,42,40,.74) 100%);}
@keyframes holdShimmer{
  from{opacity:.4;transform:translate(-50%,-50%) scale(.86);}
  to{opacity:.98;transform:translate(-50%,-50%) scale(1.06);}
}
.dock.mash-on .act-btn{animation:mashBtn .28s ease-in-out infinite alternate;}
.dock.mash-on .act-btn::after{opacity:.9;border-width:3px;border-color:#fffbe6;box-shadow:0 0 0 3px #ffd83d, 0 0 22px 8px rgba(255,210,60,.9);animation:cueRingMid .24s ease-in-out infinite alternate;}
@keyframes mashBtn{
  from{filter:brightness(1);}
  to{filter:brightness(1.18) drop-shadow(0 0 14px rgba(255,210,60,.95));}
}
.act-emoji{font-size:27px;line-height:1;filter:drop-shadow(0 2px 1px rgba(0,0,0,.28));transition:opacity .1s ease;}
.act-label{font-size:21px;font-weight:900;letter-spacing:1px;line-height:1.05;}
.act-block{
  background:linear-gradient(180deg,#ff9a78 0%,#e8483a 52%,#c22c20 100%);
  box-shadow:0 6px 0 #7c1c12, 0 10px 20px rgba(60,10,0,.45);
}
.act-punch{
  background:linear-gradient(180deg,#ffe25c 0%,#ffb21e 52%,#ee8f00 100%);
  box-shadow:0 6px 0 #9c5600, 0 10px 20px rgba(90,45,0,.45);
  text-shadow:0 2px 0 rgba(110,50,0,.6);
}
.act-dodge{
  background:linear-gradient(180deg,#b79bfa 0%,#8355de 52%,#5e33b8 100%);
  box-shadow:0 6px 0 #371a78, 0 10px 20px rgba(30,10,80,.45);
}

/* ---------- Overlays (start / result) ---------- */
.overlay{
  position:absolute;inset:0;z-index:15;
  display:flex;align-items:center;justify-content:center;
  padding:calc(12px + env(safe-area-inset-top,0px)) 14px calc(14px + env(safe-area-inset-bottom,0px));
}
.start-overlay{
  background:linear-gradient(180deg, rgba(255,250,235,.46) 0%, rgba(255,247,225,.26) 46%, rgba(255,244,214,0) 78%);
  overflow-y:auto;
  /* v4.2.1 — 시작 화면 레이아웃 균형: 넘치는 경우만 스크롤되고, 남으면 위·아래 여백이 균등하도록 가운데 정렬 */
  align-items:center;
  justify-content:center;
  padding-top:calc(10px + env(safe-area-inset-top,0px));
  padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));
}
.start-inner{
  width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center;gap:8px;
  margin:auto 0;
}
.title{
  margin:0;font-size:52px;font-weight:900;letter-spacing:3px;line-height:1.05;
  color:#fff8e2;
  -webkit-text-stroke:5px #5d3512;
  paint-order:stroke fill;
  text-shadow:0 5px 0 rgba(78,45,12,.6), 0 0 26px rgba(255,205,80,.6);
  transform:rotate(-2deg);
}
.rule{
  margin:0;padding:4px 14px 5px;border-radius:18px;
  background:rgba(255,248,232,.9);border:1.5px solid #c79a5e;
  font-size:12.5px;font-weight:800;color:#6b4526;text-align:center;line-height:1.35;
  box-shadow:0 2px 0 rgba(90,60,20,.18);
}
.panel{
  width:100%;background:rgba(255,249,234,.9);
  border:2px solid #c79a5e;border-radius:18px;
  box-shadow:0 4px 0 rgba(100,65,20,.18), 0 8px 18px rgba(40,30,10,.14);
  padding:6px 10px 8px;
}
.panel-cap{font-size:11px;font-weight:900;color:#8a6238;letter-spacing:1px;text-align:center;margin-bottom:4px;}

.rule-panel{padding:5px 8px 7px;}
.rule-panel .panel-cap{margin-bottom:5px;}
.rule-row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;}
.rule-item{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;}
.rule-act{
  width:100%;text-align:center;font-size:12px;font-weight:900;letter-spacing:-.2px;
  padding:5px 1px 6px;border-radius:11px;white-space:nowrap;line-height:1.15;color:#fff;
  border:2px solid #fff6e0;text-shadow:0 1px 0 rgba(60,25,0,.5);
  box-shadow:0 2px 0 rgba(80,40,10,.35);
}
.ra-block{background:linear-gradient(180deg,#ff7d64,#d93325);box-shadow:0 2px 0 #8c1f14;}
.ra-punch{background:linear-gradient(180deg,#ffd452,#e89a0a);color:#5e3a00;text-shadow:0 1px 0 rgba(255,246,210,.6);box-shadow:0 2px 0 #9a6200;}
.ra-dodge{background:linear-gradient(180deg,#a98af5,#6b3fc9);box-shadow:0 2px 0 #371a78;}
.ra-wait{background:linear-gradient(180deg,#4fc9c2,#17807c);box-shadow:0 2px 0 #0a4644;}
.rule-cue{font-size:9.5px;font-weight:800;color:#7a5a3c;white-space:nowrap;line-height:1.1;}

.breed-row{display:flex;justify-content:space-between;gap:2px;}
.breed{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;
  padding:3px 0 2px;border-radius:12px;border:2px solid transparent;background:transparent;
  cursor:pointer;font-family:inherit;
}
.breed img{width:36px;height:40px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.18));}
.breed span{font-size:10px;font-weight:800;color:#7a5a3c;line-height:1;}
.breed.sel{background:linear-gradient(180deg,#fff0b8,#ffd66b);border-color:#d98d12;box-shadow:0 2px 0 #b8730c;}
.breed.sel span{color:#6b3600;}

.rival-row{display:flex;justify-content:center;gap:6px;}
.rival{
  flex:1;display:flex;align-items:center;justify-content:center;gap:4px;
  padding:3px 3px 3px;border-radius:13px;border:2px solid #e2c995;background:rgba(255,255,255,.55);
  cursor:pointer;font-family:inherit;min-width:0;
}
.rival img{width:32px;height:34px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.18));}
.rival .rival-chip-txt{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05;min-width:0;}
.rival b{font-size:11.5px;font-weight:900;color:#6b4526;white-space:nowrap;}
.rival i{font-style:normal;font-size:9px;font-weight:800;color:#a08050;white-space:nowrap;}
.rival.sel{background:linear-gradient(180deg,#ffe9c2,#ffc978);border-color:#d98d12;box-shadow:0 2px 0 #b8730c;}
.rival.sel b{color:#6b3600;}
.rival.sel i{color:#8a5a1c;}

.big-btn{
  border:none;cursor:pointer;font-family:inherit;font-weight:900;
  border-radius:999px;color:#fff;
  text-shadow:0 2px 0 rgba(110,45,0,.55);
  transition:transform .08s ease, filter .12s ease;
  touch-action:manipulation;
}
.big-btn:active{transform:scale(.955) translateY(2px);}
.start-btn{
  width:100%;padding:13px 10px 14px;font-size:26px;letter-spacing:1px;
  background:linear-gradient(180deg,#ffc24d 0%,#ff9022 55%,#f0700a 100%);
  border:3px solid #fff3cf;
  box-shadow:0 6px 0 #b35300, 0 12px 24px rgba(120,60,0,.4), 0 0 26px rgba(255,170,40,.6);
  animation:btnGlow 1.3s ease-in-out infinite alternate;
}
@keyframes btnGlow{from{filter:brightness(.97);}to{filter:brightness(1.09);}}
.play-tri{display:inline-block;font-size:21px;margin-right:4px;transform:translateY(-1px);}
.tiny-note{font-size:11px;font-weight:800;color:#5f4224;text-shadow:0 1px 0 rgba(255,250,235,.85);text-align:center;background:rgba(255,248,232,.82);border:1.5px solid rgba(199,154,94,.8);padding:2px 12px 3px;border-radius:12px;}

/* ---------- Result ---------- */
.result-overlay{background:rgba(36,24,12,.5);backdrop-filter:blur(2px);}
.result-card{
  width:100%;max-width:382px;background:linear-gradient(180deg,#fffdf4 0%,#fff4da 100%);
  border:3px solid #c79a5e;border-radius:26px;
  box-shadow:0 8px 0 rgba(90,60,20,.35), 0 20px 40px rgba(0,0,0,.4);
  padding:13px 16px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;
  animation:cardIn .38s cubic-bezier(.2,1.4,.45,1) both;
}
@keyframes cardIn{0%{transform:scale(.75) translateY(20px);opacity:0;}100%{transform:scale(1) translateY(0);opacity:1;}}
.result-banner{
  font-size:29px;font-weight:900;letter-spacing:.5px;line-height:1.1;text-align:center;
  color:#fff8e2;
  -webkit-text-stroke:4.5px #8a3d06;
  paint-order:stroke fill;
  text-shadow:0 4px 0 rgba(80,35,5,.45), 0 0 18px rgba(255,200,60,.65);
  transform:rotate(-1.5deg);
}
.result-banner.lose{-webkit-text-stroke-color:#5a2a20;text-shadow:0 4px 0 rgba(60,20,10,.45);}
.rank-wrap{display:flex;align-items:center;gap:12px;}
.rank-badge{
  width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:44px;font-weight:900;line-height:1;color:#fff;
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
.rank-title{font-size:20px;font-weight:900;color:var(--ink);line-height:1.15;}

.rival-line{
  display:flex;align-items:center;gap:7px;width:100%;justify-content:center;
  background:rgba(255,255,255,.72);border:1.5px solid #e2c48e;border-radius:14px;padding:3px 10px 3px 6px;
}
.rival-line img{width:36px;height:38px;object-fit:contain;}
.rival-line span{font-size:13.5px;font-weight:900;color:#5a3d24;white-space:nowrap;}
.rival-line.win{border-color:#d98d12;background:linear-gradient(180deg,#fff3cf,#ffe3a0);}
.rival-line.lose{border-color:#c9a9a0;background:#f3e6df;}

.stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%;}
.stat{
  background:rgba(255,255,255,.78);border:1.5px solid #e2c48e;border-radius:14px;
  padding:5px 2px 6px;display:flex;flex-direction:column;align-items:center;gap:1px;
}
.stat-cap{font-size:10.5px;font-weight:900;color:#9a7448;letter-spacing:.3px;white-space:nowrap;}
.stat-val{font-size:24px;font-weight:900;color:#d9660a;line-height:1.05;font-variant-numeric:tabular-nums;}
.stat-val small{font-size:12px;color:#a08050;font-weight:800;}

.next-btn{
  width:100%;padding:12px 10px 13px;font-size:24px;letter-spacing:1px;
  background:linear-gradient(180deg,#8fd05a 0%,#5ba636 55%,#3f8a22 100%);
  border:3px solid #f2fbd8;
  box-shadow:0 6px 0 #2c6415, 0 10px 20px rgba(30,80,10,.35);
}
.again-btn{
  width:100%;padding:12px 10px 13px;font-size:24px;letter-spacing:1px;
  background:linear-gradient(180deg,#8fd05a 0%,#5ba636 55%,#3f8a22 100%);
  border:3px solid #f2fbd8;
  box-shadow:0 6px 0 #2c6415, 0 10px 20px rgba(30,80,10,.35);
}
.again-btn.secondary{
  padding:9px 10px 10px;font-size:18px;
  background:linear-gradient(180deg,#ffc24d 0%,#ff9a2a 55%,#ec7a10 100%);
  border:3px solid #fff3cf;
  box-shadow:0 4px 0 #a84e00, 0 8px 16px rgba(120,60,0,.3);
}
.link-btn{
  border:none;background:none;font-family:inherit;font-size:13px;font-weight:800;
  color:#8a6238;text-decoration:underline;cursor:pointer;padding:1px 10px;
}
.feedback-hint{font-size:11.5px;font-weight:700;color:#a1855f;line-height:1.3;text-align:center;}
.grade-table-line{font-size:11px;font-weight:800;color:#5a3d24;background:rgba(255,248,232,.94);border:1.5px dashed #c79a5e;border-radius:12px;padding:5px 9px;text-align:center;line-height:1.35;max-width:100%;word-break:keep-all;}
.grade-table-line[hidden]{display:none !important;}
/* v4.3 — ⚡ 캣닢 츄르 버프 간식 +15% */
.buff-panel{
  width:100%;padding:6px 9px 7px;border-radius:14px;
  background:linear-gradient(180deg,#f2fbe6 0%,#dff2c8 100%);
  border:2px solid #8fbd62;box-shadow:0 3px 0 rgba(70,110,30,.25);
  display:flex;flex-direction:column;gap:2px;align-items:center;
}
.buff-panel[hidden]{display:none !important;}
.buff-row{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;}
.buff-chip{font-size:12px;font-weight:900;color:#2f5d22;background:#fffaf0;border:1.5px solid #9fc47e;border-radius:999px;padding:2px 8px;white-space:nowrap;}
.buff-num{font-size:12px;font-weight:900;color:#2f5d22;white-space:nowrap;}
.buff-used-line{font-size:11.5px;font-weight:900;color:#2f5d22;background:#eef7e2;border:1.5px solid #9fc47e;border-radius:999px;padding:3px 10px;text-align:center;}
.buff-used-line[hidden]{display:none !important;}
/* v4.3.2 — 결과 화면 한 줄 대조: 예고 보상 → 획득 등급 → 이 등급 지급 */
.result-compare{width:100%;font-size:11.5px;font-weight:800;color:#6b4a2a;background:#fff4e0;border:1px solid #e8c894;border-radius:12px;padding:8px 10px;line-height:1.5;text-align:left;word-break:keep-all;box-sizing:border-box;}
.result-compare small{display:block;font-weight:700;font-size:10.5px;color:#8a6b49;margin-top:3px;line-height:1.4;}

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

    <!-- signal / damage edge tints -->
    <div id="fxEdge" class="fx-edge"></div>
    <div id="fxDamage" class="fx-damage"></div>
    <div id="fxFlash" class="fx-flash"></div>

    <!-- HUD -->
    <div id="hud" class="hud hidden">
      <div class="hud-row1">
        <div id="heartsCard" class="hearts-card">
          <span class="hp-heart">♥</span><span class="hp-heart">♥</span><span class="hp-heart">♥</span><span class="hp-heart">♥</span><span class="hp-heart">♥</span>
        </div>
        <div class="hud-right">
          <div id="comboBadge" class="combo-badge">콤보 0</div>
          <button id="muteBtn" class="icon-btn" aria-label="소리 켜기/끄기"></button>
        </div>
      </div>
      <div class="rival-plate">
        <div class="rival-top">
          <span id="stagePill" class="stage-pill">1/3</span>
          <span id="rivalName" class="rival-name">동네 떠돌이 삼색이</span>
          <span id="rivalHpNum" class="rival-hp-num">4</span>
        </div>
        <div class="rival-bar"><div id="rivalBar"></div></div>
      </div>
    </div>

    <!-- KO banner -->
    <div id="koBanner" class="ko-banner hidden">승리! 영역 확보!</div>

    <!-- Countdown -->
    <div id="countOverlay" class="count-overlay hidden"><div id="countNum" class="count-num">3</div></div>

    <!-- Bottom action dock -->
    <div id="dock" class="dock hidden">
      <button class="act-btn act-block" data-act="block" type="button">
        <span class="act-emoji">🛡️</span><span class="act-label">막기</span>
      </button>
      <button class="act-btn act-punch" data-act="punch" type="button">
        <span class="act-emoji">🐾</span><span class="act-label">냥펀치</span>
      </button>
      <button class="act-btn act-dodge" data-act="dodge" type="button">
        <span class="act-emoji">⚡</span><span class="act-label">회피</span>
      </button>
    </div>

    <!-- Start overlay -->
    <div id="startOverlay" class="overlay start-overlay">
      <div class="start-inner">
        <div class="start-head">
        <h1 class="title">영역 다툼</h1>
        <p class="rule">큰 글씨 행동이 뜨면 그 버튼만! ✋ 기다려! 땐 손 떼기!</p>
        </div>
        <div class="start-scroll" data-start-scroll="1">

        <div class="panel rule-panel">
          <div class="panel-cap">큰 글씨 = 눌러야 할 행동</div>
          <div class="rule-row">
            <div class="rule-item">
              <span class="rule-act ra-block">🛡️ 막기!</span>
              <span class="rule-cue">상대 공격!</span>
            </div>
            <div class="rule-item">
              <span class="rule-act ra-punch">🐾 냥펀치!</span>
              <span class="rule-cue">빈틈 발견!</span>
            </div>
            <div class="rule-item">
              <span class="rule-act ra-dodge">⚡ 회피!</span>
              <span class="rule-cue">필살 돌진!</span>
            </div>
            <div class="rule-item">
              <span class="rule-act ra-wait">✋ 기다려!</span>
              <span class="rule-cue">손 떼세요!</span>
            </div>
          </div>
        </div>

        <div class="panel breed-panel">
          <div class="panel-cap">내 고양이 고르기</div>
          <div id="breedRow" class="breed-row"></div>
        </div>

        <div class="panel rival-panel">
          <div class="panel-cap">오늘의 라이벌</div>
          <div id="rivalRow" class="rival-row"></div>
        </div>

        <div class="buff-panel" id="buffPanel" data-duel-buff-chip="1" hidden>
          <div class="panel-cap">대결 준비 버프</div>
          <div class="buff-row">
            <span class="buff-chip" id="buffChip">⚡ 캣닢 츄르 +15%</span>
            <span class="buff-num" id="buffNum">공격 파워 100 → 115 (+15%)</span>
          </div>
        </div>

        <div class="grade-table-line" id="gradeTableLine" data-grade-table="1" hidden></div>
        </div>
        <div class="start-actions" data-start-actions="1">
        <button id="startBtn" class="big-btn start-btn" type="button"><span class="play-tri">▶</span> 대결 시작</button>
        <div class="tiny-note">청기백기 한 판 · 하트 5개 · 링이 닫힐 때 누르면 퍼펙트!</div>
        </div>
      </div>
    </div>

    <!-- Result overlay -->
    <div id="resultOverlay" class="overlay result-overlay hidden">
      <div class="result-card">
        <div class="result-scroll" data-result-scroll="1">
        <div id="resultBanner" class="result-banner">승리! 영역 확보!</div>
        <div class="rank-wrap">
          <div id="rankBadge" class="rank-badge">S</div>
          <div class="rank-text">
            <div class="rank-cap">이번 판 등급</div>
            <div id="rankTitle" class="rank-title">무결점 골목 지배자</div>
          </div>
        </div>
        <div class="rival-line">
          <img id="resultRivalImg" alt="" draggable="false">
          <span id="resultRivalText">동네 떠돌이 삼색이 격파!</span>
        </div>
        <div class="stat-grid">
          <div class="stat">
            <div class="stat-cap">최고 콤보</div>
            <div class="stat-val" id="statMaxCombo">0</div>
          </div>
          <div class="stat">
            <div class="stat-cap">퍼펙트 반격</div>
            <div class="stat-val" id="statPerfect">0</div>
          </div>
          <div class="stat">
            <div class="stat-cap">남은 하트</div>
            <div class="stat-val" id="statHearts">4</div>
          </div>
        </div>
        <div class="buff-used-line" id="buffUsedLine" data-duel-buff-used="1" hidden></div>
        <div id="resultCompare" class="result-compare" data-result-compare="1" hidden></div>
        </div>
        <div class="result-actions" data-result-actions="1">
        <button id="confirmBtn" class="big-btn next-btn" type="button">✅ 결과 확인 · 돌아가기</button>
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
  container.dataset.v42Game = 'duel_v2';
  container.dataset.v42Phase = 'boot';
// ---------------------------------------------------------------- constants
const BG_W = 756, BG_H = 1344;
const FONT = '"Noto Sans KR","Noto Sans CJK KR","Noto Sans CJK KR Regular","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];
const POSES = ['happy', 'hunt', 'jump', 'angry'];

const STAGES = [
  { id: 'calico', breed: 'calico', name: '삼색이', title: '동네 떠돌이 삼색이', tag: '입문', hp: 8,
    win: [0.98, 1.28], gap: [0.62, 0.92], feint: 0, feintFinale: 0.6,
    waitFrom: 0.75, waitChance: 0.24, rushHits: 2, rushWin: [0.82, 1.02],
    weights: { attack: 0.42, opening: 0.34, rush: 0.24 } },
  { id: 'tabby', breed: 'tabby', name: '고등어', title: '날쌘 고등어', tag: '중급', hp: 11,
    win: [0.84, 1.08], gap: [0.50, 0.78], feint: 0.24, feintFinale: 0.30,
    waitFrom: 1.0, waitChance: 0.28, rushHits: 2, rushWin: [0.74, 0.92],
    weights: { attack: 0.36, opening: 0.32, rush: 0.32 } },
  { id: 'black', breed: 'black', name: '까망이', title: '골목 대장 까망이', tag: '고급', hp: 14,
    win: [0.74, 0.96], gap: [0.42, 0.66], feint: 0.34, feintFinale: 0.38,
    waitFrom: 1.0, waitChance: 0.32, rushHits: 3, rushWin: [0.66, 0.82],
    weights: { attack: 0.34, opening: 0.30, rush: 0.36 } },
];

// v4.2.1 — 내 고양이 이름과 라이벌 이름이 같으면(기본 이름 '삼색이' 등) 다른 라이벌 이름으로 자동 교체
{
  const myName = String(mctx.catName || '').trim();
  const ALT_NAMES = {
    calico: { name: '얼룩이', title: '동네 떠돌이 얼룩이' },
    tabby: { name: '참치', title: '날쌘 참치' },
    black: { name: '흑돌이', title: '골목 대장 흑돌이' },
  };
  if (myName) {
    for (const stg of STAGES) {
      if (stg.name === myName || stg.title === myName) {
        const alt = ALT_NAMES[stg.id];
        if (alt && alt.name !== myName) {
          stg.name = alt.name;
          stg.title = alt.title;
        }
      }
    }
  }
}

// big = PRIMARY GIANT CALLOUT (the action to press), sub = small secondary cue label
const SIGNALS = {
  attack:  { sub: '상대 공격!', big: '막기!',     act: 'block', actLabel: '🛡️ 막기',   color: '#e23b2e', hi: '#ff9a80', dark: '#5c120c', edge: 'sig-attack' },
  opening: { sub: '빈틈 발견!', big: '냥펀치!',   act: 'punch', actLabel: '🐾 냥펀치', color: '#f2a51a', hi: '#ffe066', dark: '#5e3a00', edge: 'sig-opening' },
  rush:    { sub: '필살 돌진!', big: '회피!',     act: 'dodge', actLabel: '⚡ 회피',   color: '#7b4bd6', hi: '#c9b0ff', dark: '#2a125e', edge: 'sig-rush' },
  wait:    { sub: '손 떼세요!', big: '✋ 기다려!', act: 'wait',  actLabel: '✋ 기다려!', color: '#1a9d98', hi: '#9ff0e6', dark: '#0a3d3b', edge: 'sig-wait' },
};
const SIGNAL_KEYS = ['attack', 'opening', 'rush', 'wait'];
const ACTION_KEYS = ['attack', 'opening', 'rush'];
const MAX_HEARTS = 5;
const WAIT_WINDOW = 1.1;
const FINISHER_DUR = 2.2;
const FINISHER_HITS = 5;

const PERFECT_AT = 0.68;
const COUNT_STEPS = 4;
const COUNT_STEP_DUR = 0.55;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];

// arena homes in normalised background-image coords (feet)
const PLAYER_HOME = { x: 0.262, y: 0.752 };
const RIVAL_HOME  = { x: 0.672, y: 0.752 };
const LANTERNS = [
  { x: 0.241, y: 0.302, r: 0.080 }, { x: 0.352, y: 0.312, r: 0.074 }, { x: 0.463, y: 0.323, r: 0.074 },
  { x: 0.546, y: 0.333, r: 0.062 }, { x: 0.639, y: 0.335, r: 0.062 }, { x: 0.700, y: 0.360, r: 0.050 },
  { x: 0.590, y: 0.360, r: 0.050 },
];

// ---------------------------------------------------------------- dom
const stage = root.getElementById('stage');
const canvas = root.getElementById('game');
const ctx = canvas.getContext('2d');
const $ = (id) => root.getElementById(id);
const elEdge = $('fxEdge'), elDamage = $('fxDamage'), elFlash = $('fxFlash');
const elHud = $('hud');
const elHeartsCard = $('heartsCard');
const heartEls = Array.from(root.querySelectorAll('.hp-heart'));
const elCombo = $('comboBadge'), elMute = $('muteBtn');
const elStagePill = $('stagePill'), elRivalName = $('rivalName'), elRivalHpNum = $('rivalHpNum'), elRivalBar = $('rivalBar');
const elRivalPlate = root.querySelector('.rival-plate');
const elKoBanner = $('koBanner');
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elDock = $('dock');
const elStart = $('startOverlay'), elBreedRow = $('breedRow'), elRivalRow = $('rivalRow'), elStartBtn = $('startBtn');
const elResult = $('resultOverlay'), elResultBanner = $('resultBanner');
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elResultRivalImg = $('resultRivalImg'), elResultRivalText = $('resultRivalText');
const elStatMaxCombo = $('statMaxCombo'), elStatPerfect = $('statPerfect'), elStatHearts = $('statHearts');
const elConfirmBtn = $('confirmBtn');
const elBuffPanel = $('buffPanel'), elBuffChip = $('buffChip'), elBuffNum = $('buffNum'), elBuffUsedLine = $('buffUsedLine');
const elResultCompare = $('resultCompare');
const dockBtns = Array.from(root.querySelectorAll('.act-btn'));

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;
const TINT = {};

function loadAll() {
  const jobs = [];
  const mk = (key, src) => {
    const im = new Image();
    IMG[key] = im;
    jobs.push(new Promise((res) => {
      im.onload = () => res({ key, ok: true });
      im.onerror = () => { console.error('image failed: ' + src); res({ key, ok: false }); };
      im.src = src;
    }));
  };
  mk('bg', 'assets/art/minigames/duel/bg_alley_duel.webp');
  ['fx_burst', 'fx_claw', 'fx_paw'].forEach((k) => mk(k, `assets/art/minigames/duel/${k}.webp`));
  BREEDS.forEach((b) => POSES.forEach((p) => mk(`cat_${b.id}_${p}`, `assets/sprites/${b.id}_${p}.webp`)));
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

function tinted(key, color) {
  const ck = key + '|' + color;
  if (TINT[ck]) return TINT[ck];
  const im = IMG[key];
  if (!im || !im.naturalWidth) return null;
  const c = document.createElement('canvas');
  c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  TINT[ck] = c;
  return c;
}

// ---------------------------------------------------------------- view mapping
let vw = 390, vh = 844, dpr = 1;
const view = { s: 1, dx: 0, dy: 0, dw: 0, dh: 0 };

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

function metrics() {
  const s = sf();
  const p = imgToStage(PLAYER_HOME.x, PLAYER_HOME.y);
  const r = imgToStage(RIVAL_HOME.x, RIVAL_HOME.y);
  return { s, px: p.x, py: p.y, rx: r.x, ry: r.y, rcy: r.y - 82 * s, pcy: p.y - 74 * s };
}

// ---------------------------------------------------------------- audio (all synthesized)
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
function resumeAudio() {
  if (!AC || AC.state !== 'suspended') return;
  try {
    const pr = AC.resume();
    if (pr && typeof pr.catch === 'function') pr.catch(() => {});
  } catch (e) {}
}
function beep({ freq = 440, type = 'sine', t = 0, dur = 0.2, vol = 0.15, slide = null, attack = 0.006 }) {
  if (!AC || muted || !master) return;
  try {
    const f = Math.max(1, Number(freq) || 440);
    const d = Math.max(0.02, dur);
    const t0 = AC.currentTime + t;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(attack, d * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + d + 0.03);
  } catch (e) {}
}
function noise({ t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.005 }) {
  if (!AC || muted || !master || !noiseBuf) return;
  try {
    const d = Math.max(0.02, dur);
    const t0 = AC.currentTime + t;
    const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const flt = AC.createBiquadFilter(); flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(Math.max(1, f0), t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + d);
    const g = AC.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(attack, d * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + d + 0.04);
  } catch (e) {}
}
const sfx = {
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.16 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.045 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.16 });
    noise({ dur: 0.3, vol: 0.04, type: 'highpass', f0: 4200, q: 0.5 });
  },
  cue(type) {
    if (type === 'attack') {
      // low hiss / growl — red attack coming
      beep({ freq: 215, slide: 140, type: 'sawtooth', dur: 0.2, vol: 0.13 });
      beep({ freq: 108, slide: 86, type: 'square', dur: 0.18, vol: 0.05 });
      noise({ dur: 0.24, vol: 0.11, type: 'bandpass', f0: 2900, f1: 1300, q: 0.9 });
    } else if (type === 'opening') {
      // bright meow-chirp ping — opening!
      beep({ freq: 780, slide: 1180, type: 'triangle', dur: 0.11, vol: 0.16 });
      beep({ freq: 1180, slide: 860, type: 'triangle', t: 0.1, dur: 0.15, vol: 0.15 });
      beep({ freq: 1568, type: 'sine', dur: 0.13, vol: 0.07, t: 0.02 });
    } else if (type === 'wait') {
      // soft hiss — hold still, do not press
      beep({ freq: 420, slide: 320, type: 'sine', dur: 0.24, vol: 0.10 });
      beep({ freq: 210, slide: 160, type: 'triangle', dur: 0.2, vol: 0.06 });
      noise({ dur: 0.26, vol: 0.055, type: 'bandpass', f0: 2600, f1: 1100, q: 0.8 });
    } else {
      // rising zip — rush!
      beep({ freq: 380, slide: 1150, type: 'sawtooth', dur: 0.2, vol: 0.10 });
      noise({ dur: 0.22, vol: 0.09, type: 'bandpass', f0: 600, f1: 3400, q: 1.2 });
    }
  },
  feint() {
    [1250, 1568, 1320, 1760].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.065, dur: 0.1, vol: 0.12 }));
    noise({ t: 0.05, dur: 0.16, vol: 0.035, type: 'bandpass', f0: 3400, f1: 2400, q: 1.6 });
  },
  perfect() {
    [1318.5, 1568, 2093].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.035, dur: 0.36, vol: 0.14 }));
    beep({ freq: 1046.5, type: 'sine', dur: 0.45, vol: 0.07 });
    noise({ dur: 0.32, vol: 0.03, type: 'highpass', f0: 5600, q: 0.5 });
  },
  parry(perfect) {
    beep({ freq: 1568, type: 'triangle', dur: 0.22, vol: 0.17 });
    beep({ freq: 2093, type: 'triangle', dur: 0.16, vol: 0.09 });
    beep({ freq: 3136, type: 'sine', dur: 0.1, vol: 0.04 });
    noise({ dur: 0.09, vol: 0.12, type: 'highpass', f0: 5200, q: 0.7 });
    if (perfect) sfx.perfect();
  },
  punch(perfect) {
    noise({ dur: 0.13, vol: 0.17, type: 'lowpass', f0: 1500, f1: 300, q: 0.7 });
    beep({ freq: 185, slide: 70, type: 'sine', dur: 0.15, vol: 0.22 });
    noise({ t: 0.01, dur: 0.05, vol: 0.10, type: 'bandpass', f0: 3200, f1: 2000, q: 1.2 });
    if (perfect) sfx.perfect();
  },
  dodge(perfect) {
    noise({ dur: 0.2, vol: 0.11, type: 'bandpass', f0: 2200, f1: 320, q: 1.0 });
    beep({ freq: 620, slide: 980, type: 'sine', dur: 0.14, vol: 0.07 });
    if (perfect) sfx.perfect();
  },
  combo(n) {
    const i = Math.max(0, Math.min(PENTA.length - 1, (n - 1) % PENTA.length));
    const f = PENTA[i];
    beep({ freq: f, type: 'triangle', dur: 0.26, vol: 0.12 });
    beep({ freq: f * 2, type: 'sine', dur: 0.18, vol: 0.04 });
  },
  wrong() {
    beep({ freq: 250, slide: 90, type: 'sawtooth', dur: 0.24, vol: 0.19 });
    noise({ dur: 0.16, vol: 0.15, type: 'bandpass', f0: 1500, f1: 400, q: 0.9 });
  },
  swipe() { noise({ dur: 0.18, vol: 0.15, type: 'bandpass', f0: 420, f1: 2600, q: 1.1 }); },
  ko() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.07, dur: 0.42, vol: 0.15 }); beep({ freq: f * 2, type: 'sine', t: i * 0.07, dur: 0.26, vol: 0.05 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.52, dur: 0.8, vol: 0.14 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.52, dur: 0.8, vol: 0.10 });
    noise({ t: 0.52, dur: 0.6, vol: 0.045, type: 'highpass', f0: 4800, q: 0.4 });
  },
  defeat() {
    [392, 329.6, 261.6, 196].forEach((f, i) => beep({ freq: f, type: 'sawtooth', t: i * 0.13, dur: 0.3, vol: 0.11 }));
    noise({ t: 0.15, dur: 0.4, vol: 0.12, type: 'lowpass', f0: 600, f1: 160, q: 0.6 });
    beep({ freq: 98, slide: 55, type: 'sine', t: 0.15, dur: 0.5, vol: 0.16 });
  },
  blip() { beep({ freq: 520, type: 'sine', dur: 0.045, vol: 0.06 }); },
  holdSuccess() {
    [659.25, 880, 1174.66].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.06, dur: 0.3, vol: 0.14 }));
    beep({ freq: 1567.98, type: 'sine', t: 0.12, dur: 0.34, vol: 0.06 });
    noise({ dur: 0.22, vol: 0.03, type: 'highpass', f0: 5200, q: 0.5 });
  },
  tricked() {
    [392, 311.13, 246.94].forEach((f, i) => beep({ freq: f, type: 'square', t: i * 0.07, dur: 0.16, vol: 0.06 }));
  },
  rushBell(n) {
    const f = [783.99, 987.77, 1174.66][Math.min(2, Math.max(0, n - 1))];
    beep({ freq: f, type: 'triangle', dur: 0.34, vol: 0.16 });
    beep({ freq: f * 2, type: 'sine', dur: 0.24, vol: 0.065 });
    beep({ freq: f * 3, type: 'sine', dur: 0.16, vol: 0.028 });
    noise({ dur: 0.12, vol: 0.03, type: 'highpass', f0: 5200, q: 0.6 });
  },
  finisherStart() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.22, vol: 0.13 }));
    noise({ dur: 0.3, vol: 0.05, type: 'bandpass', f0: 900, f1: 4200, q: 1.1 });
  },
  mash(n) {
    const f = PENTA[Math.min(PENTA.length - 1, (n - 1) % PENTA.length)];
    beep({ freq: f, type: 'triangle', dur: 0.14, vol: 0.15 });
    beep({ freq: f * 2, type: 'sine', dur: 0.09, vol: 0.05 });
    noise({ dur: 0.07, vol: 0.10, type: 'bandpass', f0: 2600, f1: 1400, q: 1.1 });
  },
  heal() {
    beep({ freq: 659.25, type: 'sine', dur: 0.22, vol: 0.12 });
    beep({ freq: 987.77, type: 'sine', t: 0.1, dur: 0.32, vol: 0.12 });
    beep({ freq: 1318.51, type: 'sine', t: 0.2, dur: 0.3, vol: 0.06 });
  },
};

// ---------------------------------------------------------------- state
let state = 'title';       // title | countdown | play | result
let ready = false;
let breed = __breedFromCtx();
// v4.2 — 주차 난이도(1~4)에 따라 라이벌 체력 8/11/14 스테이지 고정
let stageIdx = Math.max(0, Math.min(STAGES.length - 1, (Number(mctx.difficulty) || 1) - 1));
let time = 0;              // animation clock (slow-mo aware; frozen during hitstop)
let lastTs = 0;

let hearts = MAX_HEARTS, rivalHp = 0, rivalMaxHp = 0;
// v4.3 — ⚡ 매운 캣닢 츄르 버프: 영역 다툼 1판 공격 파워/데미지 +15%
const buffFight = !!mctx.buffFight;
const buffPct = buffFight ? (Number(mctx.buffPercent) || 15) : 0;
let buffDmgCarry = 0;
let combo = 0, maxCombo = 0, perfects = 0, hitsTaken = 0, successes = 0, moves = 0, moveIdx = 0;
let roundT = 0, gapT = 0, lastType = null;
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let camPunch = 0;
let countT = 0, countIdx = -1;

let tele = null;       // active telegraph
let ko = null;         // KO finishing-pounce sequence
let defeat = null;     // defeat sequence
let resultInfo = null;
let forcedNext = null; // QA hook

// v2 mechanics: rush (연속 공격!) · finisher (필살 냥냥 연타!) · button-cue DOM cache
let rushActive = false, rushDone = false, rushIdx = 0, rushTotal = 0, rushFailed = false, pendingRush = 0;
let pendingFinisher = false, finisherUsed = false, finisher = null;
let cueKey = '';

let particles = [], popups = [], impacts = [], ambient = [];
let edgeKey = '';

const P = { mode: 'idle', t: 0, dur: 0, hitFlash: 0, ghosts: [] };
const R = { mode: 'idle', t: 0, dur: 0, hitFlash: 0, ghosts: [] };

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function weightedPick(w) {
  let r = Math.random(), acc = 0;
  for (const k of ACTION_KEYS) { acc += w[k] || 0; if (r <= acc) return k; }
  return 'attack';
}
// v4.3 — 버프 활성 시 공격 데미지 +15% (소수점 누적 후 내림 → 한 판 전체가 정확히 +15%)
function applyRivalDamage(base) {
  if (!buffFight) { rivalHp = Math.max(0, rivalHp - base); return; }
  buffDmgCarry += base * (1 + buffPct / 100);
  const dmg = Math.floor(buffDmgCarry + 1e-9);
  if (dmg <= 0) return;
  buffDmgCarry -= dmg;
  rivalHp = Math.max(0, rivalHp - dmg);
}

// ---------------------------------------------------------------- audio toggle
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
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); initAudio(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- UI builders (start screen)
function buildStartUI() {
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/sprites/${b.id}_happy.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elRivalRow.innerHTML = '';
  STAGES.forEach((st, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rival' + (i === stageIdx ? ' sel' : '');
    btn.dataset.stage = String(i);
    btn.innerHTML = `<img src="assets/sprites/${st.breed}_angry.webp" alt="${st.name}" draggable="false"><span class="rival-chip-txt"><b>${st.name}</b><i>${st.tag} · 체력 ${st.hp}</i></span>`;
    btn.addEventListener('click', () => selectStage(i));
    elRivalRow.appendChild(btn);
  });
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('duel_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
}
function selectStage(i) {
  if (i < 0 || i >= STAGES.length) return;
  stageIdx = i;
  elRivalRow.querySelectorAll('.rival').forEach((n) => n.classList.toggle('sel', Number(n.dataset.stage) === i));
  const st = STAGES[stageIdx];
  if (state === 'title') { rivalMaxHp = st.hp; rivalHp = st.hp; }
  updateHud();
}

// ---------------------------------------------------------------- HUD
function updateHud() {
  const st = STAGES[stageIdx];
  elStagePill.textContent = (stageIdx + 1) + '/' + STAGES.length;
  elRivalName.textContent = st.title;
  elRivalHpNum.textContent = String(rivalHp);
  elRivalBar.style.width = (rivalMaxHp ? (rivalHp / rivalMaxHp) * 100 : 0).toFixed(1) + '%';
  elRivalBar.classList.toggle('low', rivalHp > 0 && rivalHp <= rivalMaxHp * 0.34);
  heartEls.forEach((h, i) => h.classList.toggle('off', i >= hearts));
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 3);
}
function popCombo() {
  elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop');
}
function plateHurt() {
  elRivalPlate.classList.remove('hurt'); void elRivalPlate.offsetWidth; elRivalPlate.classList.add('hurt');
}
function heartBreak(idx) {
  const h = heartEls[idx];
  if (!h) return;
  h.classList.remove('break'); void h.offsetWidth; h.classList.add('break');
  elHeartsCard.classList.remove('shake'); void elHeartsCard.offsetWidth; elHeartsCard.classList.add('shake');
}
let edgeTimer = null, flashTimer = null, dmgTimer = null;
function damageFlash() {
  elDamage.classList.add('on');
  clearLater(dmgTimer);
  dmgTimer = later(() => elDamage.classList.remove('on'), 180);
}
function flashFx(strength) {
  elFlash.style.opacity = String(clamp(strength, 0, 1));
  elFlash.classList.add('on');
  clearLater(flashTimer);
  flashTimer = later(() => { elFlash.classList.remove('on'); elFlash.style.opacity = ''; }, 70);
}
function updateEdge() {
  let cls = '';
  if (state === 'play' && !ko && !defeat) {
    if (tele && tele.phase === 'open') {
      const p = tele.t / tele.window;
      cls = (tele.type !== 'wait' && p >= PERFECT_AT) ? 'sig-perfect' : SIGNALS[tele.type].edge;
    } else if (finisher) {
      cls = 'sig-finisher';
    }
  }
  if (cls !== edgeKey) {
    edgeKey = cls;
    elEdge.className = 'fx-edge' + (cls ? ' ' + cls : '');
  }
}
function resetCueUi() {
  cueKey = '';
  dockBtns.forEach((b) => b.classList.remove('cue', 'cuehot', 'mash'));
  elDock.classList.remove('hold', 'mash-on');
}
function updateCueDom() {
  let key = '', hot = false;
  if (state === 'play' && !ko && !defeat) {
    if (finisher) {
      key = 'mash';
    } else if (tele && tele.phase === 'open') {
      key = SIGNALS[tele.type].act;
      hot = key !== 'wait' && (tele.t / tele.window) >= PERFECT_AT;
    }
  }
  const ck = key + (hot ? '|h' : '');
  if (ck === cueKey) return;
  cueKey = ck;
  dockBtns.forEach((b) => {
    const on = (key === 'block' || key === 'punch' || key === 'dodge') && b.dataset.act === key;
    b.classList.toggle('cue', on);
    b.classList.toggle('cuehot', on && hot);
    b.classList.toggle('mash', key === 'mash');
  });
  elDock.classList.toggle('hold', key === 'wait');
  elDock.classList.toggle('mash-on', key === 'mash');
}

// ---------------------------------------------------------------- FX spawning
const PAL = {
  gold: ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  red: ['#ff8a6e', '#e23b2e', '#ffd257', '#fff1d0'],
  purple: ['#c9b0ff', '#7b4bd6', '#e6dcff', '#a98af5'],
  blue: ['#cdeeff', '#9ed8ff', '#ffffff', '#7fc4f2'],
  teal: ['#9ff0e6', '#1a9d98', '#e6fffb', '#4fc9c2'],
  cream: ['#fff8e2', '#ffe9b0', '#ffd66b', '#ffffff'],
  dust: ['#e8d7b0', '#cbb68a', '#fff3d6', '#b89a72'],
};
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind: kind === 'petal' ? 'petal' : kind,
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
function popup(text, x, y, opts = {}) {
  const size = opts.size ?? 26;
  const half = (text.length * size * 0.62) / 2;
  const cx = clamp(x, Math.min(half + 8, vw / 2), Math.max(vw - half - 8, vw / 2));
  popups.push({
    text, x: cx, y, t: 0, dur: opts.dur ?? 0.95,
    color: opts.color ?? '#fff8e2', stroke: opts.stroke ?? '#5a3311',
    size, vy: opts.vy ?? 58,
  });
}
function addImpact(key, x, y, opts = {}) {
  impacts.push({
    key, x, y, t: 0, dur: opts.dur ?? 0.42, size: opts.size ?? 140,
    rot: opts.rot ?? 0, vr: opts.vr ?? 0, alpha: opts.alpha ?? 1,
    delay: opts.delay ?? 0, sx: opts.sx ?? 1,
  });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }
function clearFX() {
  particles = []; popups = []; impacts = [];
  P.ghosts = []; R.ghosts = [];
  P.hitFlash = 0; R.hitFlash = 0;
  edgeKey = ''; elEdge.className = 'fx-edge';
  elDamage.classList.remove('on');
}

// ---------------------------------------------------------------- ambient life (motes + leaves + lantern glow)
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 9; i++) ambient.push(newMote(true));
  for (let i = 0; i < 5; i++) ambient.push(newLeaf(true));
}
function newMote(any) {
  return { type: 'mote', x: rand(0.05, 0.95), y: any ? rand(0.28, 0.85) : rand(0.58, 0.9), vx: rand(-0.02, 0.035), vy: rand(-0.03, -0.008), size: rand(2.0, 4.6), ph: rand(0, 6), sp: rand(1.2, 2.6) };
}
function newLeaf(any) {
  return { type: 'leaf', x: any ? rand(0, 1) : -0.06, y: any ? rand(0.1, 0.7) : rand(0.05, 0.3), vx: rand(0.02, 0.045), vy: rand(0.02, 0.04), rot: rand(0, 6), vr: rand(-1.4, 1.4), size: rand(4, 7), ph: rand(0, 6), color: pick(['#e2a23c', '#c8742c', '#d9a15a', '#b8692a']) };
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    if (a.type === 'mote') {
      a.x += a.vx * dt + Math.sin(time * a.sp + a.ph) * 0.01 * dt;
      a.y += a.vy * dt + Math.cos(time * a.sp * 0.8 + a.ph) * 0.008 * dt;
      if (a.y < 0.16 || a.x < -0.05 || a.x > 1.05) ambient[i] = newMote(false);
    } else {
      a.x += a.vx * dt + Math.sin(time * 1.4 + a.ph) * 0.012 * dt;
      a.y += a.vy * dt;
      a.rot += a.vr * dt;
      if (a.x > 1.08 || a.y > 1.03) ambient[i] = newLeaf(false);
    }
  }
}

// ---------------------------------------------------------------- game flow
function showTitle() {
  state = 'title';
  container.dataset.v42Phase = 'title';
  tele = null; ko = null; defeat = null; resultInfo = null; forcedNext = null; finisher = null;
  rushActive = false; rushDone = false; rushIdx = 0; rushTotal = 0; rushFailed = false; pendingRush = 0;
  pendingFinisher = false; finisherUsed = false;
  clearFX(); resetCueUi();
  P.mode = 'idle'; P.t = 0; R.mode = 'idle'; R.t = 0;
  hitstop = 0; shakeT = 0; camPunch = 0;
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elDock.classList.add('hidden');
  elKoBanner.classList.add('hidden');
  elStart.classList.remove('hidden');
  rivalMaxHp = STAGES[stageIdx].hp; rivalHp = rivalMaxHp;
}
function startCountdown() {
  initAudio(); resumeAudio();
  const st = STAGES[stageIdx];
  state = 'countdown';
  container.dataset.v42Phase = 'countdown';
  clearFX(); resetCueUi();
  P.mode = 'idle'; P.t = 0; R.mode = 'idle'; R.t = 0;
  hearts = MAX_HEARTS; rivalMaxHp = st.hp; rivalHp = st.hp;
  combo = 0; maxCombo = 0; perfects = 0; hitsTaken = 0; successes = 0; moves = 0; moveIdx = 0; lastType = null;
  tele = null; ko = null; defeat = null; resultInfo = null; forcedNext = null; finisher = null;
  rushActive = false; rushDone = false; rushIdx = 0; rushTotal = 0; rushFailed = false; pendingRush = 0;
  pendingFinisher = false; finisherUsed = false;
  roundT = 0; gapT = 0.45; hitstop = 0; shakeT = 0; camPunch = 0;
  elDock.classList.remove('cue-strong', 'cue-mid', 'cue-min');
  elDock.classList.add(['cue-strong', 'cue-mid', 'cue-min'][stageIdx] || 'cue-strong');
  updateHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elKoBanner.classList.add('hidden');
  elDock.classList.remove('hidden');
  elHud.classList.remove('hidden');
  elCountOverlay.classList.remove('hidden');
  countT = 0; countIdx = -1;
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '승부!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    roundT = 0; gapT = 0.45;
  }
}

// ---------------------------------------------------------------- telegraph logic (청기백기)
function beginTelegraph() {
  const st = STAGES[stageIdx];
  let type, feint = false, win = 0, counter = false, rushTag = null;
  const force = forcedNext; forcedNext = null;
  const hpFrac = rivalHp / rivalMaxHp;
  const isRushHit = rushActive && rushIdx < rushTotal;

  if (force) {
    type = SIGNALS[force.type] ? force.type : 'attack';
    feint = !!force.feint && type !== 'wait';
    counter = !!force.counter;
    win = force.window || (type === 'wait' ? WAIT_WINDOW : rand(st.win[0], st.win[1]));
    if (isRushHit) { rushIdx++; rushTag = { idx: rushIdx, total: rushTotal }; }
  } else if (isRushHit) {
    rushIdx++;
    rushTag = { idx: rushIdx, total: rushTotal };
    type = pick(ACTION_KEYS);
    win = rand(st.rushWin[0], st.rushWin[1]);
  } else {
    // 기다려! — stage 1 lightly once rival HP <= 6 (waitFrom 0.75), regularly in stage 2 & 3
    const canWait = moveIdx > 0 && lastType !== 'wait' && hpFrac <= st.waitFrom;
    if (canWait && Math.random() < st.waitChance) {
      type = 'wait';
      win = WAIT_WINDOW;
    } else {
      type = weightedPick(st.weights);
      win = rand(st.win[0], st.win[1]);
      let fp = st.feint;
      if (stageIdx === 0) fp = hpFrac <= 0.5 ? st.feintFinale : 0;   // stage 1: lightly, only in the finale
      if (moveIdx === 0) fp = 0;                                        // first move is always honest
      feint = Math.random() < fp;
    }
  }
  if (type === 'wait') feint = false;
  moveIdx++; lastType = type; moves++;
  if (feint) {
    const falseType = pick(ACTION_KEYS.filter((k) => k !== type));
    tele = { type: falseType, trueType: type, phase: 'flash', t: 0, flashDur: 0.42, window: Math.max(0.6, win * 0.92), feint: true, after: 0, result: null, counter: false, rush: rushTag };
  } else {
    tele = { type, trueType: type, phase: 'open', t: 0, window: win, feint: false, after: 0, result: null, counter, rush: rushTag };
    sfx.cue(type);
    if (rushTag) sfx.rushBell(rushTag.idx);
  }
  updateCueDom();
}
function swapFeint() {
  const m = metrics(); const s = m.s;
  tele.type = tele.trueType;
  tele.phase = 'open';
  tele.t = 0;
  popup('페이크!', lerp(m.px, m.rx, 0.5), m.rcy - 44 * s, { color: '#e6dcff', stroke: '#371a78', size: 34 * s, dur: 0.85, vy: 42 });
  spawnParticles('spark', m.rx, m.rcy, 12, { colors: PAL.purple, sMin: 5, sMax: 10, up: 60, g: 140, dMax: 0.5 });
  sfx.feint();
  const tType = tele.type; const ref = tele;
  later(() => { if (state === 'play' && tele === ref && tele.phase === 'open' && tele.type === tType) sfx.cue(tType); }, 120);
}

function press(act) {
  if (state !== 'play' || ko || defeat) return;
  if (finisher) { mashHit(); return; }
  if (!tele || tele.phase === 'flash') { sfx.blip(); return; }
  if (tele.phase !== 'open') return;
  if (tele.type === 'wait') { resolveMove('tricked'); return; }   // panic-tap during 기다려! → 속았다!
  if (SIGNALS[tele.type].act !== act) { resolveMove('wrong'); return; }
  const p = tele.t / tele.window;
  resolveMove(p >= PERFECT_AT ? 'perfect' : 'good');
}

function resolveMove(outcome) {
  if (!tele || tele.phase === 'resolve') return;
  const m = metrics(); const s = m.s;
  tele.phase = 'resolve'; tele.t = 0; tele.result = outcome;

  if (outcome === 'hold') {
    // ✋ 기다려! 성공 — 참았다! 반격 찬스! (bonus dmg 1 + combo 1 + guaranteed counter opening)
    successes++; combo++; if (combo > maxCombo) maxCombo = combo;
    applyRivalDamage(1);
    updateHud(); popCombo(); plateHurt();
    camPunch = Math.max(camPunch, 0.5);
    R.mode = 'stagger'; R.t = 0; R.dur = 0.62;
    popup('참았다! 반격 찬스!', lerp(m.rx, m.px, 0.35), m.rcy - 66 * s, { color: '#9ff0e6', stroke: '#0a3d3b', size: 30 * s, dur: 1.0, vy: 42 });
    spawnParticles('spark', m.rx, m.rcy, 16, { colors: PAL.teal, sMin: 5, sMax: 11, up: 60, g: 120, dMax: 0.6 });
    sfx.holdSuccess(); sfx.combo(combo);
    if (combo === 5 && !finisherUsed) { finisherUsed = true; pendingFinisher = true; }
    checkRushTrigger();
    if (rivalHp <= 0) { startKO(); return; }
    forcedNext = { type: 'opening', feint: false, window: 1.15, counter: true };
    tele.after = 0.5;
    updateEdge(); updateCueDom();
    return;
  }

  if (outcome === 'good' || outcome === 'perfect') {
    const perfect = outcome === 'perfect';
    const type = tele.type;
    successes++; combo++; if (combo > maxCombo) maxCombo = combo; if (perfect) perfects++;
    applyRivalDamage(perfect ? 2 : 1);
    updateHud(); popCombo(); plateHurt();
    hitstop = Math.max(hitstop, perfect ? 0.065 : 0.038);
    camPunch = Math.max(camPunch, perfect ? 1 : 0.35);
    flashFx(perfect ? 0.85 : 0.3);
    R.mode = 'recoil'; R.t = 0; R.dur = 0.34; R.hitFlash = 0.09;
    tele.after = perfect ? 0.5 : 0.42;

    if (type === 'attack') {
      P.mode = 'block'; P.t = 0; P.dur = 0.42;
      const fx = lerp(m.px, m.rx, 0.55), fy = m.rcy - 2 * s;
      addImpact('fx_burst', fx, fy, { size: (perfect ? 205 : 150) * s, dur: 0.44, rot: rand(-0.25, 0.25) });
      spawnParticles('spark', fx, fy, perfect ? 22 : 13, { colors: perfect ? PAL.gold.concat(PAL.blue) : PAL.blue, sMin: 5, sMax: 11, up: 60, g: 160, dMax: 0.6 });
      if (perfect) spawnParticles('spark', fx, fy, 12, { colors: PAL.gold, sMin: 6, sMax: 12, up: 95, g: 140, dMax: 0.7 });
      spawnParticles('puff', fx, fy, 8, { colors: PAL.cream, sMin: 6, sMax: 12, up: 30, g: 40, drag: 2.4, dMax: 0.45 });
      popup(perfect ? '퍼펙트!' : '철벽 막기!', m.rx, m.rcy - 46 * s, { color: perfect ? '#ffe066' : '#ffffff', stroke: perfect ? '#7a3a00' : '#3a1f10', size: (perfect ? 34 : 27) * s });
      sfx.parry(perfect);
      shakeIt(perfect ? 6.5 : 3.4, perfect ? 0.2 : 0.13);
    } else if (type === 'opening') {
      P.mode = 'punch'; P.t = 0; P.dur = perfect ? 0.52 : 0.46;
      const fx = m.rx - 6 * s, fy = m.rcy + 4 * s;
      if (perfect) addImpact('fx_burst', fx, fy, { size: 176 * s, dur: 0.46, rot: rand(-0.3, 0.3) });
      addImpact('fx_paw', fx, fy, { size: (perfect ? 148 : 120) * s, dur: 0.48, rot: rand(-0.25, 0.25), vr: rand(-0.6, 0.6) });
      spawnParticles('spark', fx, fy, perfect ? 24 : 13, { colors: perfect ? PAL.gold : PAL.cream, sMin: 5, sMax: 11, up: 70, g: 180, dMax: 0.6 });
      spawnParticles('petal', fx, fy, perfect ? 14 : 8, { colors: perfect ? PAL.gold.concat(PAL.red) : PAL.cream, sMin: 5, sMax: 9, up: 110, g: 220, dMax: 0.7 });
      popup(perfect ? '퍼펙트!' : '냥펀치!', m.rx, m.rcy - 46 * s, { color: perfect ? '#ffe066' : '#fff8e2', stroke: perfect ? '#7a3a00' : '#5a3311', size: (perfect ? 34 : 27) * s });
      sfx.punch(perfect);
      shakeIt(perfect ? 8 : 4.4, perfect ? 0.24 : 0.15);
    } else {
      P.mode = 'dodge'; P.t = 0; P.dur = 0.5;
      R.mode = 'whiff'; R.t = 0; R.dur = 0.62;
      tele.after = perfect ? 0.66 : 0.56;
      const fx = m.px + 14 * s, fy = m.pcy;
      if (perfect) addImpact('fx_burst', fx, fy + 4 * s, { size: 150 * s, dur: 0.36 });
      spawnParticles('spark', m.px, fy, perfect ? 18 : 10, { colors: PAL.purple, sMin: 5, sMax: 10, up: 40, g: 80, dMax: 0.5 });
      popup(perfect ? '퍼펙트 회피!' : '휘리릭!', m.px + 16 * s, m.pcy - 50 * s, { color: perfect ? '#ffe066' : '#e6dcff', stroke: perfect ? '#7a3a00' : '#371a78', size: (perfect ? 32 : 27) * s });
      sfx.dodge(perfect);
      shakeIt(perfect ? 4 : 2.2, 0.14);
    }
    sfx.combo(combo);
    if (combo === 3 || combo === 8 || combo === 12) {
      popup(`${combo} 콤보!`, lerp(m.rx, m.px, 0.4), m.rcy - 96 * s, { color: '#ff8a1e', stroke: '#fff6d8', size: 28 * s, dur: 1.05, vy: 44 });
    }
    if (combo === 5 && !finisherUsed && rivalHp > 0) {
      finisherUsed = true; pendingFinisher = true;
      popup('필살 냥냥 연타 찬스!', lerp(m.rx, m.px, 0.35), m.rcy - 100 * s, { color: '#ffe066', stroke: '#7a3a00', size: 27 * s, dur: 0.95, vy: 36 });
    }
    checkRushTrigger();
    if (rivalHp <= 0) { startKO(); return; }
  } else {
    // wrong button / too late / tricked (기다려! panic-tap) → claw swipe
    const tricked = outcome === 'tricked';
    if (tele.rush) rushFailed = true;
    hearts = Math.max(0, hearts - 1); hitsTaken++; combo = 0;
    updateHud(); heartBreak(hearts);
    P.mode = 'hit'; P.t = 0; P.dur = 0.62; P.hitFlash = 0.09;
    R.mode = 'swipe'; R.t = 0; R.dur = 0.52;
    addImpact('fx_claw', m.px + 4 * s, m.pcy - 4 * s, { size: 195 * s, dur: 0.44, rot: rand(-0.32, 0.08) });
    spawnParticles('spark', m.px, m.pcy, 12, { colors: tricked ? PAL.teal : PAL.red, sMin: 5, sMax: 10, up: 60, g: 220, dMax: 0.55 });
    popup(tricked ? '앗, 속았다!' : (outcome === 'late' ? '늦었다!' : '틀렸다!'), m.px, m.pcy - 62 * s, { color: tricked ? '#9ff0e6' : '#ff5347', stroke: tricked ? '#0a3d3b' : '#fff3d6', size: 31 * s });
    sfx.swipe(); if (tricked) sfx.tricked(); else sfx.wrong();
    shakeIt(9.5, 0.32); camPunch = Math.max(camPunch, 0.2);
    damageFlash();
    tele.after = 1.0;   // generous recovery invulnerability
    if (hearts <= 0) startDefeat();
  }
  updateEdge(); updateCueDom();
}

function checkRushTrigger() {
  if (rushDone || rushActive || pendingRush > 0) return;
  if (rivalHp > 0 && rivalHp <= rivalMaxHp * 0.5) pendingRush = STAGES[stageIdx].rushHits;
}
function finishRush() {
  if (!rushActive) return;
  rushActive = false; rushDone = true;
  const m = metrics(); const s = m.s;
  if (!rushFailed) {
    popup('연속 공격 돌파!', lerp(m.rx, m.px, 0.4), m.rcy - 104 * s, { color: '#ffe066', stroke: '#7a3a00', size: 28 * s, dur: 1.0, vy: 40 });
    if (hearts < MAX_HEARTS) {
      hearts++;
      updateHud();
      const h = heartEls[hearts - 1];
      if (h) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
      popup('♥ +1', m.px, m.pcy - 76 * s, { color: '#ff8a7a', stroke: '#6a150c', size: 26 * s, dur: 0.9, vy: 46 });
      sfx.heal();
    }
  }
}
function afterTele() {
  if (rushActive && rushIdx >= rushTotal) finishRush();
  // never start the finisher mid-rush: let the remaining rush hits play out first
  if (pendingFinisher && !rushActive) { pendingFinisher = false; startFinisher(); return; }
  if (!forcedNext && pendingRush > 0) {
    rushActive = true; rushTotal = pendingRush; pendingRush = 0; rushIdx = 0; rushFailed = false;
  }
  const st = STAGES[stageIdx];
  if (rushActive) { gapT = forcedNext ? 0.4 : 0.3; return; }
  gapT = forcedNext ? 0.34 : rand(st.gap[0], st.gap[1]);
}
function startFinisher() {
  finisher = { t: 0, dur: FINISHER_DUR, hits: 0, maxHits: FINISHER_HITS, tapCd: 0, over: false };
  tele = null;
  sfx.finisherStart();
  updateCueDom(); updateEdge();
}
function mashHit() {
  if (!finisher || finisher.tapCd > 0 || finisher.over || finisher.hits >= finisher.maxHits) return;
  finisher.tapCd = 0.08;
  finisher.hits++;
  const m = metrics(); const s = m.s;
  combo++; if (combo > maxCombo) maxCombo = combo;
  applyRivalDamage(1);
  updateHud(); popCombo(); plateHurt();
  const fx = m.rx - 4 * s + rand(-14, 14) * s, fy = m.rcy + rand(-10, 10) * s;
  addImpact('fx_paw', fx, fy, { size: (118 + finisher.hits * 8) * s, dur: 0.34, rot: rand(-0.35, 0.35) });
  addImpact('fx_burst', fx, fy, { size: (90 + finisher.hits * 10) * s, dur: 0.28 });
  spawnParticles('spark', fx, fy, 10, { colors: PAL.gold, sMin: 4, sMax: 10, up: 60, g: 180, dMax: 0.45 });
  R.mode = 'recoil'; R.t = 0; R.dur = 0.18; R.hitFlash = 0.06;
  camPunch = Math.max(camPunch, 0.32); shakeIt(2.4 + finisher.hits * 0.4, 0.1);
  sfx.mash(finisher.hits); sfx.combo(combo);
  checkRushTrigger();
  if (rivalHp <= 0) { finisher.over = true; finisher.dur = Math.min(finisher.dur, finisher.t + 0.26); }
  else if (finisher.hits >= finisher.maxHits) finisher.dur = Math.min(finisher.dur, finisher.t + 0.28);
}
function endFinisher() {
  finisher = null;
  updateCueDom();
  if (rivalHp <= 0) { startKO(); return; }
  afterTele();
}

function startKO() {
  ko = { t: 0, dur: 1.6, impactAt: 0.42, landed: false };
  if (tele) { tele.phase = 'resolve'; tele.after = 999; }
  finisher = null; forcedNext = null; pendingFinisher = false; pendingRush = 0;
  updateEdge(); updateCueDom();
}
function updateKO(dt) {
  ko.t += dt;
  if (!ko.landed && ko.t >= ko.impactAt) {
    ko.landed = true;
    const m = metrics(); const s = m.s;
    addImpact('fx_burst', m.rx, m.rcy - 4 * s, { size: 280 * s, dur: 0.62, rot: rand(-0.2, 0.2) });
    addImpact('fx_paw', m.rx - 4 * s, m.rcy + 6 * s, { size: 190 * s, dur: 0.62, rot: rand(-0.3, 0.3) });
    spawnParticles('spark', m.rx, m.rcy, 34, { colors: PAL.gold, sMin: 6, sMax: 14, up: 90, g: 200, dMax: 0.9 });
    spawnParticles('petal', m.rx, m.rcy, 22, { colors: PAL.gold.concat(PAL.red, PAL.cream), sMin: 5, sMax: 11, up: 130, g: 260, dMax: 1.0 });
    spawnParticles('puff', m.rx, m.rcy, 12, { colors: PAL.cream, sMin: 8, sMax: 18, up: 20, g: 20, drag: 2.4, dMax: 0.7 });
    shakeIt(13, 0.45); hitstop = Math.max(hitstop, 0.095); camPunch = 1; flashFx(0.95);
    R.hitFlash = 0.12;
    sfx.ko();
    elKoBanner.classList.remove('hidden');
  }
  if (ko.t >= ko.dur) showResult(true);
}
function startDefeat() {
  defeat = { t: 0, dur: 1.35 };
  tele.after = 999;
  sfx.defeat();
  updateEdge();
}
function updateDefeat(dt) {
  defeat.t += dt;
  if (defeat.t >= defeat.dur) showResult(false);
}

function computeRank(won) {
  // v4.9 — 패배도 C(90%, 아슬아슬) / D(80%, 밀렸음)로 나눠 S 120 · A 110 · B 100 · C 90 · D 80
  if (!won) {
    if (rivalMaxHp > 0 && rivalHp <= Math.max(1, Math.floor(rivalMaxHp * 0.34))) return { key: 'C', title: '아슬아슬! 거의 이겼다' };
    return { key: 'D', title: '아직 영역은 내 것 아님' };
  }
  if (hitsTaken === 0) return { key: 'S', title: '무결점 골목 지배자' };
  if (hitsTaken <= 1) return { key: 'A', title: '노련한 영역 사수꾼' };
  return { key: 'B', title: '당당한 승리자' };
}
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
  note.textContent = '※ 지급에는 영역 다툼 자체 보상(야생·체력 등)이 더해지고, 영역순찰 고유의 순응 -1 같은 트레이드오프는 등급과 무관하게 유지돼요. 실제 반영은 결과 확인 후 실행창에 표시됩니다.';
  el.append(main, note);
  el.hidden = false;
  el.dataset.resultCompareGrade = key;
  container.dataset.resultCompare = `예고 → ${key} → ${paid}`;
}

function showResult(won) {
  state = 'result';
  ko = null; defeat = null; tele = null; finisher = null; forcedNext = null;
  rushActive = false; rushDone = false; rushIdx = 0; rushTotal = 0; rushFailed = false; pendingRush = 0;
  pendingFinisher = false;
  updateEdge(); resetCueUi();
  elDamage.classList.remove('on');
  elKoBanner.classList.add('hidden');
  elHud.classList.add('hidden');
  elDock.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  const st = STAGES[stageIdx];
  const rank = computeRank(won);
  resultInfo = { won, rank: rank.key, rankTitle: rank.title, stage: stageIdx, rival: st.name, rivalTitle: st.title, rivalHp, maxCombo, perfects, hearts, hitsTaken, moves, successes };
  P.mode = won ? 'happy' : 'idle'; P.t = 0; P.dur = 9999;
  R.mode = won ? 'idle' : 'gloat'; R.t = 0; R.dur = 9999;
  elResultBanner.textContent = won ? '승리! 영역 확보!' : '패배… 영역을 빼앗겼다';
  elResultBanner.classList.toggle('lose', !won);
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  renderResultCompare(rank.key, rank.title);
  elResultRivalImg.src = `assets/sprites/${st.breed}_angry.webp`;
  elResultRivalText.textContent = won ? `${st.title} 격파!` : `${st.title}에게 패배…`;
  elResultRivalText.parentElement.className = 'rival-line ' + (won ? 'win' : 'lose');
  elStatMaxCombo.textContent = String(maxCombo);
  elStatPerfect.textContent = String(perfects);
  elStatHearts.innerHTML = hearts + '<small> / ' + MAX_HEARTS + '</small>';
  // v4.3 — 버프 간식 적용 결과 표시 (v4.3.2: 수치 전/후 + 소모 완료 문구)
  if (buffFight && elBuffUsedLine) {
    elBuffUsedLine.hidden = false;
    const baseP = Number(mctx.buffPowerBase) || 100;
    const buffedP = Number(mctx.buffPowerBuffed) || Math.round(baseP * (1 + buffPct / 100));
    elBuffUsedLine.textContent = `${mctx.buffChip || '⚡ 캣닢 츄르 +15%'} 버프 소모 완료 · 공격 파워 ${baseP} → ${buffedP} (+${buffPct}%) 반영 · 다음 판부터 일반 파워`;
  }
  container.dataset.v42Phase = 'result';
  container.dataset.v42Grade = rank.key;
  container.dataset.v42Won = won ? '1' : '0';
  elResult.classList.remove('hidden');
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  if (ko) { updateKO(dt); return; }
  if (defeat) { updateDefeat(dt); return; }
  if (finisher) {
    finisher.t += dt;
    if (finisher.tapCd > 0) finisher.tapCd -= dt;
    if (finisher.t >= finisher.dur) endFinisher();
    updateEdge(); updateCueDom();
    return;
  }
  roundT += dt;
  if (tele) {
    tele.t += dt;
    if (tele.phase === 'flash') {
      if (tele.t >= tele.flashDur) swapFeint();
    } else if (tele.phase === 'open') {
      if (tele.t >= tele.window) resolveMove(tele.type === 'wait' ? 'hold' : 'late');
    } else if (tele.phase === 'resolve') {
      tele.after -= dt;
      if (tele.after <= 0) {
        tele = null;
        afterTele();
      }
    }
  } else {
    gapT -= dt;
    if (gapT <= 0) beginTelegraph();
  }
  updateEdge();
  updateCueDom();
}

function updateFX(dt, rdt) {
  for (const p of popups) p.t += dt;
  popups = popups.filter((p) => p.t < p.dur);
  for (const p of particles) {
    p.t += dt;
    p.vx *= Math.exp(-p.drag * dt);
    p.vy += p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  particles = particles.filter((p) => p.t < p.dur);
  for (const im of impacts) im.t += dt;
  impacts = impacts.filter((im) => im.t < im.dur + im.delay);
  // actor timers
  if (P.mode !== 'idle') {
    P.t += dt;
    if (P.mode !== 'happy' && P.mode !== 'defeat' && P.t >= P.dur) { P.mode = 'idle'; P.t = 0; P.ghosts = []; }
  }
  if (R.mode !== 'idle') {
    R.t += dt;
    if (R.mode !== 'gloat' && R.t >= R.dur) { R.mode = 'idle'; R.t = 0; R.ghosts = []; }
  }
  if (P.hitFlash > 0) P.hitFlash = Math.max(0, P.hitFlash - rdt);
  if (R.hitFlash > 0) R.hitFlash = Math.max(0, R.hitFlash - rdt);
  if (shakeT > 0) { shakeT -= rdt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  if (camPunch > 0) camPunch = Math.max(0, camPunch - rdt / 0.26);
  updateAmbient(dt);
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, view.dx, view.dy, view.dw, view.dh);
  }
}
function fitSprite(img, cx, cy, boxW, boxH, o = {}) {
  if (!img) return;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const k = Math.min(boxW / iw, boxH / ih);
  const w = iw * k, h = ih * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (o.rot) ctx.rotate(o.rot);
  ctx.scale((o.flip || 1) * (o.sx || 1), o.sy || 1);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function drawActor(key, cx, cy, w, h, o = {}) {
  fitSprite(IMG[key], cx, cy, w, h, o);
  if (o.flash && o.flash > 0) {
    const t = tinted(key, '#ffffff');
    if (t) fitSprite(t, cx, cy, w, h, { flip: o.flip, sx: o.sx, sy: o.sy, rot: o.rot, alpha: clamp(o.flash / 0.09, 0, 1) * 0.82 * (o.alpha != null ? o.alpha : 1) });
  }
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
function drawShadow(cx, cy, w, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.27);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.5);
  g.addColorStop(0, `rgba(38,22,10,${alpha})`);
  g.addColorStop(0.55, `rgba(38,22,10,${alpha * 0.55})`);
  g.addColorStop(1, 'rgba(38,22,10,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawLanternGlow() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  LANTERNS.forEach((L, i) => {
    const p = imgToStage(L.x, L.y);
    const rad = L.r * view.dw * (1.06 + 0.05 * Math.sin(time * 2.2 + i * 1.7));
    const a = 0.17 + 0.045 * Math.sin(time * 3.1 + i * 2.3);
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
    g.addColorStop(0, `rgba(255,208,124,${(a * 1.9).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(255,170,70,${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function drawAmbient() {
  for (const a of ambient) {
    const p = imgToStage(a.x, a.y);
    if (a.type === 'mote') {
      const k = clamp(0.45 + 0.4 * Math.sin(time * a.sp * 2 + a.ph), 0.1, 0.9);
      ctx.save();
      ctx.globalAlpha = k;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, a.size * 3.2);
      g.addColorStop(0, 'rgba(255,244,200,.95)');
      g.addColorStop(0.4, 'rgba(255,210,120,.45)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, a.size * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(a.rot);
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(0, 0, a.size * 1.25, a.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,45,15,.55)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-a.size * 1.1, 0); ctx.lineTo(a.size * 1.1, 0); ctx.stroke();
      ctx.restore();
    }
  }
}

function drawTelegraph(m) {
  if (!tele || state !== 'play' || ko || defeat) return;
  const s = m.s, cx = m.rx, cy = m.rcy;
  const sig = SIGNALS[tele.type];
  const Rr = 78 * s;
  const flash = tele.phase === 'flash';
  const inResolve = tele.phase === 'resolve';
  let p = 0;
  if (tele.phase === 'open') p = clamp(tele.t / tele.window, 0, 1);
  const isWait = tele.type === 'wait';
  const hot = tele.phase === 'open' && p >= PERFECT_AT && !isWait;
  const fade = inResolve ? clamp(1 - tele.t / 0.16, 0, 1) : 1;
  if (fade <= 0) return;

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const hi = hot ? sig.hi : sig.color;

  if (flash) {
    // fuzzed glitchy false ring (no timing ring yet)
    ctx.strokeStyle = sig.color;
    ctx.shadowColor = sig.color; ctx.shadowBlur = 14 * s;
    ctx.lineWidth = 5 * s;
    ctx.setLineDash([10 * s, 13 * s]);
    ctx.lineDashOffset = -time * 70;
    ctx.beginPath(); ctx.arc(cx + Math.sin(time * 70) * 2 * s, cy, Rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    return;
  }

  if (isWait) {
    // ✋ 기다려! — cool teal dashed octagon stop ring + gray inner ring + hold-progress arc
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = hi; ctx.shadowBlur = 16 * s;
    ctx.strokeStyle = hi;
    ctx.lineWidth = 6.5 * s;
    ctx.setLineDash([14 * s, 10 * s]);
    ctx.lineDashOffset = -time * 22;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * (Rr + 4 * s), y = Math.sin(a) * (Rr + 4 * s);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(214,228,228,.7)';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.arc(0, 0, Rr - 14 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,255,251,.9)'; ctx.lineWidth = 5 * s;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (Rr - 24 * s), Math.sin(a) * (Rr - 24 * s));
      ctx.lineTo(Math.cos(a) * (Rr - 8 * s), Math.sin(a) * (Rr - 8 * s));
      ctx.stroke();
    }
    ctx.restore();
    if (tele.phase === 'open') {
      ctx.save();
      ctx.shadowColor = '#9ff0e6'; ctx.shadowBlur = 20 * s;
      ctx.strokeStyle = '#e8fffb'; ctx.lineWidth = 8 * s;
      ctx.beginPath(); ctx.arc(cx, cy, Rr + 28 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
      ctx.strokeStyle = sig.hi; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.arc(cx, cy, Rr + 36 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // ---- fixed shape ring (color + shape + word) ----
  ctx.shadowColor = hi; ctx.shadowBlur = 16 * s;
  if (tele.type === 'attack') {
    // red spiky star ring
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 0.5);
    ctx.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const spike = (i % 2 === 0) ? Rr + (11 + 3 * Math.sin(time * 20)) * s : Rr;
      const x = Math.cos(a) * spike, y = Math.sin(a) * spike;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineWidth = 5.5 * s; ctx.strokeStyle = hi; ctx.stroke();
    ctx.restore();
  } else if (tele.type === 'opening') {
    // yellow dashed ring + orbiting 4-point stars
    ctx.save();
    ctx.lineWidth = 6 * s; ctx.strokeStyle = hi;
    ctx.setLineDash([15 * s, 11 * s]); ctx.lineDashOffset = -time * 46;
    ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const a = time * 1.7 + i * (Math.PI * 2 / 5);
      drawStar(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, 9.5 * s, hi, 0.95);
    }
  } else {
    // purple chevron speed ring
    ctx.save();
    ctx.lineWidth = 3.2 * s; ctx.strokeStyle = sig.color;
    ctx.beginPath(); ctx.arc(cx, cy, Rr + 13 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + time * 0.9;
      const rr = Rr + 4 * s - ((time * 36) % (14 * s));
      ctx.save(); ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.rotate(a + Math.PI);
      ctx.beginPath();
      ctx.moveTo(-6 * s, -7 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(-6 * s, 7 * s);
      ctx.strokeStyle = hi; ctx.lineWidth = 4.2 * s; ctx.stroke();
      ctx.restore();
    }
  }

  // ---- shrinking timing ring ----
  if (tele.phase === 'open') {
    const rr = lerp(Rr + 32 * s, Rr, p);
    ctx.save();
    if (hot) {
      ctx.shadowColor = '#fff3a8'; ctx.shadowBlur = 26 * s;
      ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 9 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 4.5 * s;
      ctx.globalAlpha = fade * (0.7 + 0.3 * Math.sin(time * 30));
      ctx.beginPath(); ctx.arc(cx, cy, rr + 7 * s, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.shadowColor = sig.hi; ctx.shadowBlur = 18 * s;
      ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = sig.hi; ctx.lineWidth = 2.2 * s;
      ctx.beginPath(); ctx.arc(cx, cy, rr + 5 * s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBadge(m) {
  if (!tele || state !== 'play' || ko || defeat) return;
  if (tele.phase === 'resolve') return;
  const s = m.s, sig = SIGNALS[tele.type];
  const flash = tele.phase === 'flash';
  const p = tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0;
  const isWait = tele.type === 'wait';
  const hot = tele.phase === 'open' && p >= PERFECT_AT && !isWait;
  const bigTxt = flash ? sig.big + '?' : sig.big;
  let subTxt = sig.sub;
  if (tele.counter) subTxt = '반격 찬스!';
  else if (tele.rush) subTxt = `연속 공격! ${tele.rush.idx}/${tele.rush.total}`;

  const mainSize = Math.round(44 * s);
  ctx.save();
  ctx.font = `900 ${mainSize}px ${FONT}`;
  const tw = ctx.measureText(bigTxt).width;
  const bw = Math.max(tw + 44 * s, 126 * s), bh = 66 * s;
  const cx = clamp(m.rx, bw / 2 + 8, vw - bw / 2 - 8);
  const cyBase = m.rcy - 128 * s;
  const pop = easeOutBack(clamp(tele.t / 0.22, 0, 1));
  const sc = (0.5 + 0.5 * pop) * (hot ? 1 + 0.055 * Math.sin(time * 30) : 1) * (isWait ? 1 + 0.02 * Math.sin(time * 6) : 1);
  const jx = flash ? Math.sin(time * 70) * 2.5 * s : 0;

  ctx.translate(cx + jx, cyBase);
  ctx.scale(sc, sc);
  ctx.globalAlpha = flash ? 0.86 + 0.1 * Math.sin(time * 40) : 1;
  ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  // --- small secondary ribbon above the giant callout
  if (!flash) {
    const subSize = Math.round(14 * s);
    ctx.font = `900 ${subSize}px ${FONT}`;
    const sw = ctx.measureText(subTxt).width + 24 * s, sh = 25 * s;
    const sy = -bh / 2 - 17 * s;
    ctx.save();
    ctx.shadowColor = 'rgba(20,10,4,.45)'; ctx.shadowBlur = 6 * s; ctx.shadowOffsetY = 2 * s;
    ctx.fillStyle = '#fff8e2';
    ctx.beginPath(); roundRect(-sw / 2, sy - sh / 2, sw, sh, sh / 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = sig.color; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); roundRect(-sw / 2, sy - sh / 2, sw, sh, sh / 2); ctx.stroke();
    ctx.fillStyle = sig.dark;
    ctx.fillText(subTxt, 0, sy + 0.5 * s);
  }

  // --- PRIMARY GIANT ACTION CALLOUT card
  const rr = 22 * s;
  ctx.save();
  ctx.shadowColor = hot ? '#ffe066' : sig.hi;
  ctx.shadowBlur = hot ? 30 * s : 18 * s;
  ctx.shadowOffsetY = 4 * s;
  ctx.fillStyle = sig.color;
  ctx.beginPath(); roundRect(-bw / 2, -bh / 2, bw, bh, rr); ctx.fill();
  ctx.restore();
  // top gloss
  ctx.save();
  ctx.beginPath(); roundRect(-bw / 2 + 4 * s, -bh / 2 + 4 * s, bw - 8 * s, bh * 0.42, rr - 4 * s); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh * 0.46);
  ctx.restore();
  // thick cream border + dark outer outline
  ctx.lineWidth = 5 * s; ctx.strokeStyle = '#fff8e2';
  ctx.beginPath(); roundRect(-bw / 2, -bh / 2, bw, bh, rr); ctx.stroke();
  ctx.lineWidth = 2 * s; ctx.strokeStyle = 'rgba(30,14,6,.6)';
  ctx.beginPath(); roundRect(-bw / 2 - 2 * s, -bh / 2 - 2 * s, bw + 4 * s, bh + 4 * s, rr + 2 * s); ctx.stroke();

  // giant action word with thick dark outline
  ctx.font = `900 ${mainSize}px ${FONT}`;
  ctx.lineWidth = 9 * s; ctx.strokeStyle = sig.dark;
  ctx.strokeText(bigTxt, 0, 2 * s);
  ctx.fillStyle = '#fffdf2';
  ctx.fillText(bigTxt, 0, 2 * s);

  // '지금!' chip on the top-right corner in the perfect zone
  if (hot) {
    const k = 1 + 0.08 * Math.sin(time * 34);
    ctx.save();
    ctx.translate(bw / 2 - 2 * s, -bh / 2 - 4 * s);
    ctx.rotate(0.1);
    ctx.scale(k, k);
    ctx.font = `900 ${Math.round(16 * s)}px ${FONT}`;
    const gw = ctx.measureText('지금!').width + 22 * s, gh = 26 * s;
    ctx.fillStyle = '#ffd83d';
    ctx.strokeStyle = '#fffbe6'; ctx.lineWidth = 2.5 * s;
    ctx.shadowColor = 'rgba(255,210,60,.95)'; ctx.shadowBlur = 14 * s;
    ctx.beginPath(); roundRect(-gw / 2, -gh / 2, gw, gh, gh / 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#7a3200';
    ctx.fillText('지금!', 0, 1 * s);
    ctx.restore();
  }
  ctx.restore();
}
function roundRect(x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPlayer(m) {
  const s = m.s, px = m.px, feet = m.py;
  const base = `cat_${breed}_`;
  const cy0 = feet - 74 * s;

  // KO finishing pounce
  if (ko && state === 'play') {
    if (ko.t < ko.impactAt) {
      const q = clamp(ko.t / ko.impactAt, 0, 1);
      const e = easeOutCubic(q);
      const tx = m.rx - 28 * s, ty = m.rcy + 2 * s;
      const x = lerp(px, tx, e);
      const y = lerp(cy0, ty, e) - Math.sin(Math.PI * q) * 22 * s;
      P.ghosts.push({ x, y, a: 0.4 }); if (P.ghosts.length > 5) P.ghosts.shift();
      for (const g of P.ghosts) { g.a *= 0.75; fitSprite(IMG[base + 'jump'], g.x - 18 * s, g.y, 178 * s, 120 * s, { flip: -1, alpha: g.a * 0.55 }); }
      const stretch = 1 + 0.16 * Math.sin(Math.PI * q);
      drawActor(base + 'jump', x, y, 188 * s * stretch, 126 * s / Math.sqrt(stretch), { flip: -1, rot: 0.1 - 0.16 * e });
    } else {
      const bob = Math.abs(Math.sin(time * 5.5)) * 9 * s;
      drawActor(base + 'happy', lerp(px, m.rx - 70 * s, 0.9), cy0 + 4 * s - bob, 112 * s, 142 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    }
    return;
  }
  // defeat slump
  if (defeat) {
    if (defeat.t < 0.3) {
      const k = defeat.t / 0.3;
      const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
      drawActor(base + 'angry', px + sh + 8 * s * (1 - k), cy0, 150 * s, 152 * s, { flip: -1, rot: Math.sin(time * 54) * (1 - k) * 0.08, flash: P.hitFlash });
    } else {
      const sh = Math.sin(time * 38) * 0.8 * s;
      drawActor(base + 'angry', px + sh, cy0 + 8 * s, 146 * s, 140 * s, { flip: -1, rot: 0.13, sy: 0.94, alpha: 0.92 });
    }
    return;
  }

  if (P.mode === 'punch' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const tx = m.rx - 32 * s, ty = m.rcy + 4 * s;
    let q;
    if (k < 0.34) q = easeOutCubic(k / 0.34);
    else if (k < 0.56) q = 1;
    else q = 1 - easeInOutCubic((k - 0.56) / 0.44);
    const x = lerp(px, tx, q);
    const y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 14 * s;
    P.ghosts.push({ x, y, a: 0.36 }); if (P.ghosts.length > 4) P.ghosts.shift();
    for (const g of P.ghosts) { g.a *= 0.72; fitSprite(IMG[base + 'jump'], g.x - 16 * s, g.y, 170 * s, 114 * s, { flip: -1, alpha: g.a * 0.5 }); }
    const stretch = 1 + (k < 0.34 ? 0.12 * Math.sin((k / 0.34) * Math.PI) : 0);
    const dir = k < 0.34 ? 1 : k < 0.56 ? 0 : -1;
    drawActor(base + 'jump', x, y, 176 * s * stretch, 122 * s / Math.sqrt(stretch), { flip: -1, rot: dir * 0.06 + Math.sin(time * 40) * 0.02 });
    return;
  }
  if (P.mode === 'block' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const q = Math.sin(Math.min(1, k * 1.6) * Math.PI);
    drawActor(base + 'hunt', px - 5 * s * q, cy0 + 2 * s * q, 160 * s, 144 * s, { sy: 1 - 0.05 * q, sx: 1 + 0.03 * q, rot: -0.03 * q });
    return;
  }
  if (P.mode === 'dodge' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const q = Math.sin(Math.PI * k);
    const x = px - 52 * s * easeOutCubic(q);
    P.ghosts.push({ x, y: cy0, a: 0.26 }); if (P.ghosts.length > 3) P.ghosts.shift();
    for (const g of P.ghosts) { g.a *= 0.7; fitSprite(IMG[base + 'hunt'], g.x + 6 * s, g.y, 160 * s, 144 * s, { alpha: g.a * 0.4 }); }
    drawActor(base + 'hunt', x, cy0 - 6 * s * q, 160 * s, 144 * s, { rot: -0.18 * q, sy: 1 + 0.04 * q });
    return;
  }
  if (P.mode === 'hit' && P.t < P.dur) {
    const k = clamp(P.t / P.dur, 0, 1);
    const sh = Math.sin(time * 62) * (1 - k) * 6 * s;
    drawActor(base + 'angry', px + sh + 8 * s * (1 - k), cy0, 150 * s, 152 * s, { flip: -1, rot: Math.sin(time * 54) * (1 - k) * 0.08, flash: P.hitFlash });
    return;
  }
  if (P.mode === 'happy') {
    const bob = Math.abs(Math.sin(time * 5)) * 8 * s;
    drawActor(base + 'happy', px, cy0 + 8 * s - bob, 106 * s, 136 * s, { sx: 1 + Math.sin(time * 3) * 0.015 });
    return;
  }
  // idle crouched hunter facing right
  const breathe = Math.sin(time * 2.4) * 0.022 + 1;
  drawActor(base + 'hunt', px, cy0, 162 * s, 146 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.2) * 0.012 });
}

function drawRival(m) {
  const s = m.s, rx = m.rx, feet = m.ry;
  const rbreed = STAGES[stageIdx].breed;
  const base = `cat_${rbreed}_`;
  const cy0 = feet - 80 * s;

  // KO knock-back
  if (ko && state === 'play' && ko.t >= ko.impactAt) {
    const e = easeOutCubic(clamp((ko.t - ko.impactAt) / 0.55, 0, 1));
    drawActor(base + 'angry', rx + 72 * s * e, cy0 - 26 * s * e + 16 * s * e * e, 144 * s, 160 * s, { rot: 0.85 * e, alpha: 1 - 0.7 * e, flash: R.hitFlash });
    for (let i = 0; i < 3; i++) {
      const a = time * 8 + i * 2.094;
      drawStar(rx + 42 * s * e + Math.cos(a) * 26 * s, cy0 - 84 * s * e + Math.sin(a) * 8 * s, 8 * s, '#ffe066', 0.95);
    }
    return;
  }
  // defeat: rival gloats after the swipe
  if (defeat && defeat.t >= 0.45) {
    const bob = Math.abs(Math.sin(time * 5)) * 7 * s;
    drawActor(base + 'happy', rx, cy0 + 6 * s - bob, 106 * s, 136 * s, {});
    return;
  }
  if (R.mode === 'recoil' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    const e = Math.sin(Math.PI * Math.min(1, k * 1.25));
    drawActor(base + 'angry', rx + 28 * s * e, cy0 - 4 * s * e, 144 * s, 160 * s, { rot: 0.16 * e + Math.sin(time * 50) * 0.03 * (1 - k), sx: 1 - 0.05 * e, flash: R.hitFlash });
    return;
  }
  if (R.mode === 'stagger' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    const wob = Math.sin(k * Math.PI * 5) * 0.2 * (1 - k * 0.35);
    drawActor(base + 'happy', rx + Math.sin(time * 42) * 3 * s, cy0 + 6 * s, 112 * s, 140 * s, { rot: wob, alpha: 0.96 });
    for (let i = 0; i < 3; i++) {
      const a = time * 9 + i * 2.094;
      drawStar(rx + Math.cos(a) * 36 * s, cy0 - 78 * s + Math.sin(a) * 8 * s, 7.5 * s, '#9ff0e6', 0.95);
    }
    return;
  }
  if (R.mode === 'swipe' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    let q;
    if (k < 0.38) q = easeOutCubic(k / 0.38);
    else if (k < 0.55) q = 1;
    else q = 1 - easeInOutCubic((k - 0.55) / 0.45);
    const tx = m.px + 96 * s, ty = feet - 76 * s;
    const x = lerp(rx, tx, q), y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 12 * s;
    drawActor(base + 'jump', x, y, 166 * s, 110 * s, { rot: (k < 0.5 ? 1 : -1) * 0.08 * (1 - Math.abs(k - 0.5) * 2) });
    return;
  }
  if (R.mode === 'whiff' && R.t < R.dur) {
    const k = clamp(R.t / R.dur, 0, 1);
    let q;
    if (k < 0.32) q = easeOutCubic(k / 0.32);
    else if (k < 0.62) q = 1;
    else q = 1 - easeInOutCubic((k - 0.62) / 0.38);
    const tx = m.px + 82 * s, ty = feet - 80 * s;
    const x = lerp(rx, tx, q), y = lerp(cy0, ty, q) - Math.sin(Math.PI * q) * 16 * s;
    const wob = (k > 0.32 && k < 0.62) ? 0.22 : 0.04;
    drawActor(base + 'jump', x, y, 166 * s, 110 * s, { rot: wob + Math.sin(time * 50) * 0.02 });
    return;
  }
  if (R.mode === 'gloat') {
    const bob = Math.abs(Math.sin(time * 5)) * 7 * s;
    drawActor(base + 'happy', rx, cy0 + 6 * s - bob, 106 * s, 136 * s, {});
    return;
  }

  // telegraph postures
  if (state === 'play' && tele && (tele.phase === 'flash' || tele.phase === 'open')) {
    const sig = tele.type;
    const p = tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0;
    const hot = tele.phase === 'open' && p >= PERFECT_AT;
    const jx = tele.phase === 'flash' ? Math.sin(time * 70) * 2.2 * s : 0;
    if (sig === 'attack') {
      const pull = 11 * s + (hot ? Math.sin(time * 46) * 3 * s : 0);
      drawActor(base + 'angry', rx + pull + jx, cy0 - 4 * s, 148 * s, 160 * s, { rot: 0.07 + (hot ? Math.sin(time * 40) * 0.02 : 0), sy: 1 + Math.sin(time * 9) * 0.02 });
      return;
    }
    if (sig === 'opening') {
      const bob = Math.abs(Math.sin(time * 7)) * 10 * s;
      drawActor(base + 'happy', rx - 4 * s + jx, cy0 + 4 * s - bob, 106 * s, 136 * s, { rot: Math.sin(time * 6) * 0.09 });
      return;
    }
    if (sig === 'wait') {
      // bait pose: bristling stare/hiss — player must keep hands off
      const vib = Math.sin(time * 34) * 1.8 * s;
      drawActor(base + 'angry', rx + 8 * s + vib, cy0 - 2 * s, 148 * s, 162 * s, { rot: 0.045 + Math.sin(time * 6) * 0.015, sy: 1 + Math.sin(time * 5) * 0.028 });
      return;
    }
    const vib = Math.sin(time * 54) * (hot ? 3.2 : 1.8) * s;
    drawActor(base + 'jump', rx + 10 * s + vib + jx, cy0 + 12 * s, 174 * s, 114 * s, { rot: 0.06 });
    return;
  }
  // idle angry beast (faces left toward the player)
  const breathe = Math.sin(time * 2.2 + 1) * 0.02 + 1;
  drawActor(base + 'angry', rx, cy0, 144 * s, 160 * s, { sy: breathe, sx: 1 / Math.sqrt(breathe), rot: Math.sin(time * 1.1) * 0.012 });
}

function drawShieldArc(m) {
  if (state !== 'play' || ko || defeat) return;
  if (!(P.mode === 'block' && P.t < P.dur)) return;
  const k = clamp(P.t / P.dur, 0, 1);
  const s = m.s;
  const cxx = m.px + 12 * s, cyy = m.pcy - 2 * s;
  ctx.save();
  ctx.globalAlpha = clamp(1 - k * 1.05, 0, 1) * 0.95;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#9ed8ff'; ctx.shadowBlur = 18 * s;
  ctx.strokeStyle = '#cdeeff'; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.arc(cxx, cyy, (56 + k * 14) * s, -0.85, 0.85); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(cxx, cyy, (56 + k * 14) * s, -0.8, 0.8); ctx.stroke();
  ctx.restore();
}

function drawImpacts() {
  for (const im of impacts) {
    if (im.t < im.delay) continue;
    const tt = im.t - im.delay;
    const k = clamp(tt / im.dur, 0, 1);
    const sc = k < 0.24 ? easeOutBack(k / 0.24) : 1;
    const alpha = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    fitSprite(IMG[im.key], im.x, im.y, im.size * sc * im.sx, im.size * sc * im.sx, { rot: im.rot + im.vr * tt, alpha: clamp(alpha, 0, 1) * im.alpha });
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
      ctx.globalAlpha = a * 0.7;
      ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.round) {
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'petal' || p.kind === 'leaf') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
function drawFinisher(m) {
  if (!finisher || state !== 'play' || ko || defeat) return;
  const s = m.s;
  const k = clamp(finisher.t / finisher.dur, 0, 1);
  const rem = 1 - k;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  // top banner
  const by = 132 * s;
  const inK = easeOutBack(clamp(finisher.t / 0.22, 0, 1));
  ctx.save();
  ctx.translate(vw / 2, by);
  ctx.scale(0.6 + 0.4 * inK, 0.6 + 0.4 * inK);
  ctx.font = `900 ${Math.round(29 * s)}px ${FONT}`;
  ctx.lineWidth = 8 * s; ctx.strokeStyle = '#7a3a00';
  ctx.strokeText('필살 냥냥 연타!', 0, 0);
  ctx.fillStyle = '#ffe066';
  ctx.fillText('필살 냥냥 연타!', 0, 0);
  ctx.restore();
  // timer bar
  const bw = 230 * s, bh = 14 * s, bx = vw / 2 - bw / 2, byy = 156 * s;
  ctx.fillStyle = 'rgba(40,22,10,.65)';
  ctx.beginPath(); roundRect(bx, byy, bw, bh, bh / 2); ctx.fill();
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, '#ffe066'); grad.addColorStop(1, '#ff8a1e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  roundRect(bx + 2 * s, byy + 2 * s, Math.max(bh - 4 * s, (bw - 4 * s) * rem), bh - 4 * s, (bh - 4 * s) / 2);
  ctx.fill();
  // big mash callout
  const cy = m.rcy - 136 * s;
  const pulse = 1 + 0.09 * Math.sin(time * 22);
  ctx.save();
  ctx.translate(vw / 2, cy);
  ctx.scale(pulse, pulse);
  ctx.font = `900 ${Math.round(54 * s)}px ${FONT}`;
  ctx.shadowColor = 'rgba(255,210,60,.95)'; ctx.shadowBlur = 24 * s;
  ctx.lineWidth = 12 * s; ctx.strokeStyle = '#7a3a00';
  ctx.strokeText('🐾 연타!', 0, 0);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fffbe6';
  ctx.fillText('🐾 연타!', 0, 0);
  ctx.restore();
  // hit pips
  const pipY = cy + 56 * s, pipGap = 34 * s, pipStart = vw / 2 - pipGap * (finisher.maxHits - 1) / 2;
  for (let i = 0; i < finisher.maxHits; i++) {
    const on = i < finisher.hits;
    ctx.beginPath();
    ctx.arc(pipStart + i * pipGap, pipY, 11 * s, 0, Math.PI * 2);
    ctx.fillStyle = on ? '#ffe066' : 'rgba(60,34,14,.45)';
    ctx.fill();
    ctx.lineWidth = 2.5 * s; ctx.strokeStyle = on ? '#7a3a00' : 'rgba(255,248,226,.75)';
    ctx.stroke();
  }
  ctx.font = `900 ${Math.round(18 * s)}px ${FONT}`;
  ctx.lineWidth = 5 * s; ctx.strokeStyle = '#5a2c00';
  ctx.strokeText(`${finisher.hits} / ${finisher.maxHits}`, vw / 2, pipY + 30 * s);
  ctx.fillStyle = '#fff8e2';
  ctx.fillText(`${finisher.hits} / ${finisher.maxHits}`, vw / 2, pipY + 30 * s);
  ctx.restore();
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
    ctx.font = `900 ${p.size}px ${FONT}`;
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
  const m = metrics();
  ctx.save();
  ctx.translate(ox, oy);
  if (camPunch > 0) {
    const k = camPunch * camPunch;
    const cx = (m.px + m.rx) / 2, cy = m.rcy + 16 * m.s;
    const z = 1 + 0.075 * k;
    ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  }
  drawBg();
  drawLanternGlow();
  drawAmbient();
  drawShadow(m.px, m.py - 2 * m.s, 146 * m.s, 0.30);
  drawShadow(m.rx, m.ry - 2 * m.s, 136 * m.s, 0.30);
  drawTelegraph(m);
  drawRival(m);
  drawPlayer(m);
  drawShieldArc(m);
  drawImpacts();
  drawParticles();
  drawBadge(m);
  drawFinisher(m);
  drawPopups();
  ctx.restore();
}

// ---------------------------------------------------------------- main loop
function frame(ts) {
  raf(frame);
  if (!lastTs) lastTs = ts;
  let dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!ready) return;

  if (state === 'play' && hitstop > 0) {
    hitstop -= dt;   // frozen frame for impact punch (real-time decay)
    render();
    return;
  }
  let gdt = dt;
  if (state === 'play' && ko && ko.t < ko.impactAt) gdt = dt * 0.4;   // slow-mo finish pounce
  time += gdt;
  if (state === 'countdown') updateCountdown(dt);
  else if (state === 'play') updatePlay(gdt);
  updateFX(gdt, dt);
  render();
}

// ---------------------------------------------------------------- input
function onDockDown(ev) {
  ev.preventDefault();
  ev.stopPropagation();
  const btn = ev.currentTarget;
  const act = btn.dataset.act;
  initAudio(); resumeAudio();
  press(act);
  btn.classList.add('down');
  later(() => btn.classList.remove('down'), 110);
}
dockBtns.forEach((btn) => {
  btn.addEventListener('pointerdown', onDockDown, { passive: false });
  btn.addEventListener('click', (e) => e.preventDefault());
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
});
canvas.addEventListener('pointerdown', (ev) => { ev.preventDefault(); initAudio(); resumeAudio(); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
docOn('keydown', (ev) => {
  if (ev.repeat) return;
  if (state !== 'play' || ko || defeat) return;
  const k = ev.key.toLowerCase();
  let act = null;
  if (k === '1' || k === 'a') act = 'block';
  else if (k === '2' || k === 's') act = 'punch';
  else if (k === '3' || k === 'd') act = 'dodge';
  if (act) { initAudio(); resumeAudio(); press(act); }
});

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready || state !== 'title') return; initAudio(); resumeAudio(); startCountdown(); });
  // v4.2 — 결과 확인 → mctx.done (승리/패배·등급·콤보·퍼펙트·하트)
  elConfirmBtn.addEventListener('click', () => {
    if (state !== 'result' || !resultInfo) return;
    const st = STAGES[resultInfo.stage];
    const baseScore = (resultInfo.won ? 1000 : 0) + st.hp * 40 + resultInfo.maxCombo * 25 + resultInfo.perfects * 30 + resultInfo.hearts * 20 - resultInfo.hitsTaken * 25;
    const buffScore = buffFight ? Math.round(baseScore * (buffPct / 100)) : 0;
    finishGame({
      score: Math.max(0, Math.round(baseScore + buffScore)),
      grade: resultInfo.rank,
      gradeTitle: resultInfo.rankTitle,
      bonus: {
        won: resultInfo.won, maxCombo: resultInfo.maxCombo, perfects: resultInfo.perfects,
        hearts: resultInfo.hearts, hitsTaken: resultInfo.hitsTaken, rival: resultInfo.rival,
        rivalTitle: resultInfo.rivalTitle, stage: resultInfo.stage, rivalHp: st.hp,
        buffFight, buffPct, buffScore, baseScore: Math.round(baseScore),
      },
      stats: { wild: 1 },
    });
  });
}

// ---------------------------------------------------------------- boot
function onAssetsReady() {
  ready = true;
  buildStartUI();
  resize();
  makeAmbient();
  showTitle();
  updateHud();
}
function boot() {
  root.querySelectorAll('.breed-panel, .rival-panel').forEach((n) => { n.style.display = 'none'; });
  // v4.2.1 — 등급별 지급표 한 줄 (schedule_ui 가 넘겨준 실제 지급 계산)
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
  // v4.3 — ⚡ 캣닢 츄르 버프 활성 시 시작 화면에 버프 칩 + 실제 공격 파워 상승 숫자 표시
  if (buffFight && elBuffPanel) {
    elBuffPanel.hidden = false;
    const chipTxt = mctx.buffChip || '⚡ 캣닢 츄르 +15%';
    const baseP = Number(mctx.buffPowerBase) || 100;
    const buffedP = Number(mctx.buffPowerBuffed) || Math.round(baseP * (1 + buffPct / 100));
    const numTxt = `공격 파워 ${baseP} → ${buffedP} (+${buffPct}%)`;
    if (elBuffChip) elBuffChip.textContent = chipTxt;
    if (elBuffNum) elBuffNum.textContent = numTxt;
    container.dataset.duelBuff = '1';
    container.dataset.duelBuffChip = chipTxt;
    container.dataset.duelBuffPower = `${baseP}->${buffedP}`;
  }
  container.dataset.v42Phase = 'loading';
  /* v4.2 — 품종은 게임 상태(mctx)에서 고정 */
  resize();
  makeAmbient();
  bindUI();
  buildStartUI();
  loadAll().then(() => { if (!assetsOk) console.warn('assets incomplete'); });
  winOn('resize', () => { resize(); });
  winOn('orientationchange', () => later(() => { resize(); }, 120));
  docOn('pointerdown', () => { initAudio(); resumeAudio(); }, { passive: true });
  raf(frame);
}

// QA / debug hook (read-only snapshot + QA helpers)
const debugApi = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get stage() { return stageIdx; },
  get stageName() { return STAGES[stageIdx].name; },
  get stageTitle() { return STAGES[stageIdx].title; },
  get breed() { return breed; },
  get rivalHp() { return rivalHp; },
  get rivalMaxHp() { return rivalMaxHp; },
  get hearts() { return hearts; },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get perfects() { return perfects; },
  get hitsTaken() { return hitsTaken; },
  get muted() { return muted; },
  get ko() { return ko ? { t: ko.t, landed: ko.landed } : null; },
  get defeat() { return defeat ? { t: defeat.t } : null; },
  get lastResult() { return resultInfo ? Object.assign({}, resultInfo) : null; },
  get maxHearts() { return MAX_HEARTS; },
  get finisherUsed() { return finisherUsed; },
  get finisher() {
    if (!finisher) return null;
    return { t: finisher.t, dur: finisher.dur, hits: finisher.hits, maxHits: finisher.maxHits, tapCd: finisher.tapCd, over: !!finisher.over };
  },
  get rush() { return { active: rushActive, done: rushDone, idx: rushIdx, total: rushTotal, failed: rushFailed, pending: pendingRush }; },
  get cueUi() {
    return {
      dock: elDock.className,
      hold: elDock.classList.contains('hold'),
      mashOn: elDock.classList.contains('mash-on'),
      buttons: dockBtns.map((b) => ({ act: b.dataset.act, cls: b.className })),
    };
  },
  get badgeInfo() {
    if (!tele) return null;
    const sig = SIGNALS[tele.type];
    return { big: sig.big, sub: sig.sub, act: sig.act, actLabel: sig.actLabel, color: sig.color, text: tele.phase === 'flash' ? sig.big + '?' : sig.big };
  },
  get waitRule() {
    const st = STAGES[stageIdx];
    return { waitFrom: st.waitFrom, waitChance: st.waitChance, hpFrac: rivalMaxHp ? rivalHp / rivalMaxHp : 0, rushHits: st.rushHits };
  },
  get tele() {
    if (!tele) return null;
    return {
      type: tele.type, trueType: tele.trueType, phase: tele.phase, t: tele.t, window: tele.window,
      flashDur: tele.flashDur, progress: tele.phase === 'open' ? clamp(tele.t / tele.window, 0, 1) : 0,
      feint: tele.feint, result: tele.result, after: tele.after, counter: !!tele.counter,
      rush: tele.rush ? { idx: tele.rush.idx, total: tele.rush.total } : null,
    };
  },
  get fxCounts() { return { particles: particles.length, popups: popups.length, impacts: impacts.length }; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get imageStats() { const out = {}; Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; }); return out; },
  start() { startCountdown(); },
  pickStage(i) { selectStage(i); },
  pickBreed(id) { if (BREEDS.some((b) => b.id === id)) selectBreed(id); },
  forceNext(o) { forcedNext = o ? Object.assign({}, o) : null; },
  press(act) { press(act); },
  title() { showTitle(); },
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
  try { (window.__v42Games = window.__v42Games || {})['duel_v2'] = debugApi; window['__duel'] = debugApi; } catch (e) {}
  return unmount;
}

export default { mount };
