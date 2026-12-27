
import { assetUrl } from '../../ui/dom.js';

const GAME_CSS = `:root{
  --ink:#4a3220;
  --ink-soft:#7a5a3c;
  --cream:#fff8e8;
  --cream-2:#fdefd2;
  --gold:#f5a623;
  --gold-deep:#d97b06;
  --pink:#ff7a9c;
  --pink-deep:#d95a7c;
  --peach:#f0934a;
  --peach-deep:#c96a1e;
  --lilac:#b388eb;
  --lilac-deep:#7d55c7;
  --font: 'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic','Nanum Gothic',sans-serif;
}
*{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}
html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#e2b78c;}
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
  background:radial-gradient(circle at 50% 22%, #f6d3a8 0%, #d9a271 70%);
}
#stage{
  position:relative;
  width:100%;max-width:460px;height:100vh;height:100dvh;
  overflow:hidden;
  background:#f9e4c8;
  box-shadow:0 0 60px rgba(90,45,10,.5);
  touch-action:none;
}
#game{
  position:absolute;inset:0;width:100%;height:100%;
  display:block;touch-action:none;
}
.hidden{display:none !important;}

/* ---------- FX glow layers ---------- */
.fx-glow,.fx-fever,.fx-flash{
  position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .28s ease;
  z-index:3;
}
.fx-glow.pet{
  opacity:1;
  background:radial-gradient(circle at 50% 34%, rgba(255,236,170,.30) 0%, rgba(255,196,90,.16) 46%, rgba(255,170,60,.05) 70%, rgba(255,170,60,0) 100%);
  box-shadow:inset 0 0 60px 18px rgba(255,196,80,.55);
  animation:petGlow .9s ease-in-out infinite alternate;
}
@keyframes petGlow{from{filter:brightness(.95);}to{filter:brightness(1.12);}}
.fx-fever.fever{
  opacity:1;
  box-shadow:
    inset 0 0 46px 12px rgba(255,178,50,.62),
    inset 0 0 130px 40px rgba(255,120,60,.24);
  animation:feverPulse .8s ease-in-out infinite alternate;
}
@keyframes feverPulse{from{filter:brightness(.94);}to{filter:brightness(1.14);}}
.fx-flash.burst{
  opacity:1;transition:none;
  background:radial-gradient(circle at 50% 34%, rgba(255,252,230,.95) 0%, rgba(255,236,170,.62) 34%, rgba(255,220,130,0) 70%);
  animation:flashOut .55s ease-out both;
}
@keyframes flashOut{0%{opacity:1;}100%{opacity:0;}}

/* ---------- HUD ---------- */
.hud{
  position:absolute;left:0;right:0;top:0;z-index:8;
  display:flex;align-items:center;gap:8px;
  padding:calc(8px + env(safe-area-inset-top,0px)) 10px 0;
  pointer-events:none;
}
.hud>*{pointer-events:auto;}
.hud-score{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-width:86px;padding:3px 12px 4px;
  background:rgba(255,248,232,.94);
  border:2px solid #d2a066;border-radius:16px;
  box-shadow:0 3px 0 rgba(120,75,25,.25), 0 6px 14px rgba(90,50,10,.14);
}
.hud-lbl{font-size:11px;font-weight:700;color:var(--ink-soft);letter-spacing:1px;}
#scoreVal{font-size:25px;font-weight:900;line-height:1.08;color:var(--ink);font-variant-numeric:tabular-nums;}
.hud-score.bump{animation:bump .22s ease-out;}
@keyframes bump{0%{transform:scale(1);}40%{transform:scale(1.16) rotate(-2deg);}100%{transform:scale(1);}}

.hud-timer{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;
  padding:4px 10px 5px;min-width:0;
  background:rgba(255,248,232,.92);
  border:2px solid #d2a066;border-radius:16px;
  box-shadow:0 3px 0 rgba(120,75,25,.25), 0 6px 14px rgba(90,50,10,.14);
}
.hud-timer-top{display:flex;align-items:baseline;gap:3px;line-height:1;}
#timeVal{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;color:var(--ink);}
.hud-sec{font-size:11px;font-weight:700;color:var(--ink-soft);}
.hud-bar{width:100%;height:8px;border-radius:8px;background:#ecdcc0;overflow:hidden;border:1px solid #d2a066;}
#timeBar{height:100%;width:100%;border-radius:8px;background:linear-gradient(90deg,#ffb35c,#ffd98a);transition:background .3s;}
#timeBar.low{background:linear-gradient(90deg,#e2562b,#ff9b3d);}

.hud-right{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:78px;}
.combo-badge{
  padding:2px 10px 3px;border-radius:14px;
  font-size:13px;font-weight:900;white-space:nowrap;
  background:rgba(255,248,232,.92);border:2px solid #d2a066;color:var(--ink-soft);
  box-shadow:0 2px 0 rgba(120,75,25,.25);
  transition:transform .12s ease;
}
.combo-badge.hot{
  background:linear-gradient(180deg,#fff2a8,#ffb84a);border-color:#d98914;color:#6b2f00;
  box-shadow:0 2px 0 #b8720c, 0 0 14px rgba(255,180,60,.9);
}
.combo-badge.pop{animation:comboPop .24s cubic-bezier(.2,1.6,.5,1);}
@keyframes comboPop{0%{transform:scale(1);}45%{transform:scale(1.35) rotate(-4deg);}100%{transform:scale(1);}}
.icon-btn{
  width:32px;height:32px;border-radius:50%;
  border:2px solid #d2a066;background:rgba(255,248,232,.94);
  display:flex;align-items:center;justify-content:center;
  padding:0;cursor:pointer;box-shadow:0 2px 0 rgba(120,75,25,.25);
}
.icon-btn svg{width:19px;height:19px;}
.icon-btn.off{opacity:.65;}

/* ---------- Purr gauge ---------- */
.purr-panel{
  position:absolute;left:12px;right:12px;z-index:9;
  top:calc(62px + env(safe-area-inset-top,0px));
  height:42px;padding:2px 10px 5px;
  display:flex;flex-direction:column;gap:1px;
  background:rgba(255,250,238,.94);
  border:2px solid #d2a066;border-radius:16px;
  box-shadow:0 3px 0 rgba(120,75,25,.22), 0 5px 12px rgba(90,50,10,.12);
}
.purr-panel.bump{animation:purrBump .26s ease-out;}
@keyframes purrBump{0%{transform:scale(1);}36%{transform:scale(1.035);}100%{transform:scale(1);}}
.purr-panel.pet-mode{border-color:#e59b2a;box-shadow:0 3px 0 rgba(150,90,10,.28), 0 0 18px rgba(255,190,70,.75);}
.purr-top{display:flex;align-items:center;justify-content:space-between;height:16px;font-size:11.5px;font-weight:900;color:#7a5230;line-height:1;}
.purr-ico{font-size:12px;}
.purr-title b{color:#d9660a;font-size:12.5px;margin-left:2px;}
.wave-tag{
  font-size:10.5px;font-weight:900;color:#a04a1c;
  padding:1px 8px 2px;border-radius:9px;
  background:#ffe6bd;border:1.5px solid #e2b06a;
}
.wave-tag.w2{background:#ffd9c2;border-color:#e58f62;color:#8a3a12;}
.wave-tag.w3{background:linear-gradient(180deg,#fff0a0,#ffbe3a);border-color:#d98a12;color:#6b2d00;box-shadow:0 0 10px rgba(255,180,40,.8);}
.purr-bar{
  position:relative;flex:1;border-radius:10px;overflow:hidden;
  background:#e9d5b1;border:1.5px solid #c9975c;
}
#purrFill{
  height:100%;width:0%;border-radius:9px;
  background:linear-gradient(90deg,#ffb84f 0%,#ffe7a6 48%,#fffaf0 82%,#ffffff 100%);
  box-shadow:inset 0 -2px 4px rgba(200,130,40,.4), inset 0 2px 3px rgba(255,255,255,.95);
  transition:width .16s ease-out;
}
.purr-bar .purr-shine{
  position:absolute;inset:0;pointer-events:none;border-radius:9px;
  background:linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 45%);
}

/* ---------- Tags ---------- */
.fever-tag,.fin-tag{
  position:absolute;z-index:7;left:50%;transform:translateX(-50%);
  top:calc(108px + env(safe-area-inset-top,0px));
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
.fin-tag{
  background:linear-gradient(180deg,#ffd9b8,#ff8a4a);
  color:#5a1300;border:2px solid #c8461a;
  box-shadow:0 0 16px rgba(255,110,40,.8), 0 3px 0 #8f2a12;
  animation:finalTag .45s ease-in-out infinite alternate;
}
@keyframes finalTag{from{transform:translateX(-50%) scale(.95);}to{transform:translateX(-50%) scale(1.08);}}

/* ---------- Phase A pads ---------- */
.pads{
  position:absolute;left:12px;right:12px;z-index:10;
  bottom:calc(14px + env(safe-area-inset-bottom,0px));
  height:132px;display:flex;gap:12px;
}
.pad{
  flex:1;position:relative;height:100%;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
  border-radius:28px;cursor:pointer;font-family:inherit;
  touch-action:none;user-select:none;-webkit-user-select:none;
  padding:0 0 4px;
  transition:transform .06s ease, box-shadow .06s ease, filter .1s ease;
}
.pad-L{
  border:3px solid #fff0f5;
  background:radial-gradient(130px 96px at 50% 30%, #ffe0ea 0%, #ffa5c6 42%, #ff749f 78%, #ef5588 100%);
  color:#8f2249;
  box-shadow:0 6px 0 #d45481, 0 12px 22px rgba(170,60,95,.35), 0 0 22px rgba(255,140,180,.5), inset 0 2px 0 rgba(255,255,255,.85);
}
.pad-R{
  border:3px solid #fff3e0;
  background:radial-gradient(130px 96px at 50% 30%, #ffeed4 0%, #ffbe78 42%, #ff9640 78%, #ef7c24 100%);
  color:#7a390a;
  box-shadow:0 6px 0 #d47a30, 0 12px 22px rgba(170,95,30,.35), 0 0 22px rgba(255,175,85,.5), inset 0 2px 0 rgba(255,255,255,.85);
}
.pad-paw{width:38px;height:38px;display:block;fill:rgba(255,255,255,.95);filter:drop-shadow(0 2px 2px rgba(120,40,40,.3));pointer-events:none;}
.pad-lbl{font-size:21px;font-weight:900;letter-spacing:3px;line-height:1.1;pointer-events:none;text-shadow:0 1px 0 rgba(255,255,255,.7);}
.pad.pressed,.pad:active{transform:translateY(5px) scale(.975);}
.pad-L.pressed,.pad-L:active{box-shadow:0 1px 0 #d6698b, 0 4px 10px rgba(170,60,95,.3), inset 0 3px 8px rgba(200,80,120,.28);}
.pad-R.pressed,.pad-R:active{box-shadow:0 1px 0 #d68a42, 0 4px 10px rgba(170,95,30,.3), inset 0 3px 8px rgba(200,110,40,.28);}
.pad.glow{animation:padGlow .36s ease-out;}
@keyframes padGlow{
  0%{filter:brightness(1.32) saturate(1.15);transform:scale(1.045) translateY(-2px);}
  100%{filter:brightness(1);transform:scale(1);}
}
.pad.glow-strong{animation:padGlowStrong .42s ease-out;}
@keyframes padGlowStrong{
  0%{filter:brightness(1.55) saturate(1.2) drop-shadow(0 0 18px #ffe066);transform:scale(1.07) translateY(-3px);}
  100%{filter:brightness(1);transform:scale(1);}
}

/* ---------- Phase B petting pad (쓰담쓰담) ---------- */
.pet-wrap{
  position:absolute;left:12px;right:12px;z-index:11;
  top:var(--pet-top,482px);
  bottom:calc(14px + env(safe-area-inset-bottom,0px));
  display:flex;
  animation:petIn .34s cubic-bezier(.2,1.35,.45,1) both;
}
@keyframes petIn{0%{transform:scale(.94) translateY(16px);opacity:0;}100%{transform:scale(1) translateY(0);opacity:1;}}
.pet-pad{
  flex:1;width:100%;height:100%;border-radius:30px;cursor:pointer;font-family:inherit;
  border:none;background:transparent;padding:0;margin:0;
  display:flex;flex-direction:column;align-items:stretch;justify-content:flex-end;gap:10px;
  touch-action:none;user-select:none;-webkit-user-select:none;
  color:#7a3c00;
}

/* --- big center petting target (dead space becomes the button!) --- */
.pet-zone{
  position:relative;flex:1;min-height:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  border-radius:28px;
  background:radial-gradient(ellipse 58% 62% at 50% 46%, rgba(255,247,214,.82) 0%, rgba(255,222,140,.42) 46%, rgba(255,205,100,.10) 70%, rgba(255,200,90,0) 100%);
  animation:zoneGlow 1s ease-in-out infinite alternate;
}
@keyframes zoneGlow{from{filter:brightness(.97);}to{filter:brightness(1.08);}}
.pet-ripples{
  position:absolute;left:50%;top:calc(50% - 18px);width:0;height:0;pointer-events:none;
}
.pet-ripples i{
  position:absolute;left:-62px;top:-62px;width:124px;height:124px;border-radius:50%;
  border:4px solid rgba(255,170,40,.85);
  box-shadow:0 0 14px rgba(255,190,60,.65), inset 0 0 10px rgba(255,190,60,.35);
  animation:rippleOut 1.5s ease-out infinite;
}
.pet-ripples i:nth-child(2){animation-delay:.75s;}
@keyframes rippleOut{
  0%{transform:scale(.86);opacity:.9;}
  70%{opacity:.35;}
  100%{transform:scale(1.62);opacity:0;}
}
.pet-ring-wrap{
  position:relative;width:118px;height:118px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
}
.pet-ring{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform:rotate(-90deg);}
.pet-ring .ring-bg{
  fill:rgba(255,250,235,.78);stroke:rgba(214,160,80,.5);stroke-width:11;
}
.pet-ring .ring-fill{
  fill:none;stroke:url(#petRingGrad);stroke-width:11;stroke-linecap:round;
  stroke-dasharray:326.73;stroke-dashoffset:326.73;
  transition:stroke-dashoffset .13s ease-out;
  filter:drop-shadow(0 0 7px rgba(255,190,60,.9));
}
.pet-heart{
  font-size:40px;line-height:1;display:block;margin-top:-2px;
  filter:drop-shadow(0 3px 3px rgba(140,80,10,.35));
  animation:heartBounce .5s ease-in-out infinite alternate;
  will-change:transform;
}
@keyframes heartBounce{
  from{transform:translateY(0) rotate(-7deg) scale(1);}
  to{transform:translateY(-6px) rotate(7deg) scale(1.08);}
}
.pet-pct{
  margin-top:5px;font-size:15px;font-weight:900;line-height:1.1;letter-spacing:.3px;
  color:#fff9e6;-webkit-text-stroke:2.5px #8a4a10;paint-order:stroke fill;
  font-variant-numeric:tabular-nums;
}
.pet-tap-badge{
  position:absolute;top:-16px;right:-34px;
  padding:5px 12px 6px;border-radius:14px;
  font-size:19px;font-weight:900;letter-spacing:.5px;line-height:1;
  color:#fff;background:linear-gradient(180deg,#ff7f9f,#ef4d7a);
  border:2.5px solid #fff6e4;
  box-shadow:0 3px 0 #b83260, 0 0 16px rgba(255,110,140,.85);
  text-shadow:0 1.5px 0 rgba(120,20,50,.5);
  transform:rotate(-10deg);
  animation:tapBadgeBounce .5s ease-in-out infinite alternate;
  transition:opacity .3s ease, transform .3s cubic-bezier(.3,1.4,.5,1);
  pointer-events:none;
}
@keyframes tapBadgeBounce{
  from{transform:rotate(-10deg) scale(.92) translateY(0);}
  to{transform:rotate(-4deg) scale(1.12) translateY(-5px);}
}
.pet-guide{
  display:flex;align-items:center;gap:4px;
  padding:3px 14px 4px;border-radius:999px;
  font-size:15.5px;font-weight:900;letter-spacing:.2px;line-height:1.2;white-space:nowrap;
  color:#7a3c00;background:rgba(255,250,232,.92);
  border:2px solid #e8ad4e;
  box-shadow:0 2px 0 rgba(170,110,30,.3), 0 4px 10px rgba(150,90,10,.18);
  transition:opacity .3s ease;
}
.guide-hand{display:inline-block;font-size:17px;line-height:1;animation:handBob .45s ease-in-out infinite alternate;}
@keyframes handBob{from{transform:translateY(-2px);}to{transform:translateY(3px) scale(1.14);}}

/* once the player starts petting, soften the first-timer cues */
.pet-wrap.started .pet-tap-badge{opacity:0;transform:scale(.4) rotate(-24deg);}
.pet-wrap.started .pet-ripples{display:none;}
.pet-wrap.started .guide-hand{animation:none;}
.pet-wrap.started .pet-guide{opacity:.78;}

/* --- bottom 💛 쓰담쓰담! pad --- */
.pet-pad-face{
  flex:none;min-height:136px;border-radius:30px;
  border:4px solid #fff8e0;
  background:radial-gradient(circle at 50% 22%, #fffefa 0%, #fff0c4 42%, #ffcc66 78%, #ffb02e 100%);
  box-shadow:0 7px 0 #c9861a, 0 14px 26px rgba(160,100,10,.42), 0 0 34px rgba(255,200,90,.85), inset 0 2px 0 rgba(255,255,255,.8);
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:12px 16px 14px;
  transition:transform .08s ease, box-shadow .08s ease;
  animation:padBreathe 1s ease-in-out infinite alternate;
}
@keyframes padBreathe{
  from{transform:scale(1);box-shadow:0 7px 0 #c9861a, 0 14px 26px rgba(160,100,10,.42), 0 0 26px rgba(255,200,90,.75), inset 0 2px 0 rgba(255,255,255,.8);}
  to{transform:scale(1.028) translateY(-2px);box-shadow:0 7px 0 #c9861a, 0 16px 30px rgba(160,100,10,.46), 0 0 46px rgba(255,205,95,1), inset 0 2px 0 rgba(255,255,255,.9);}
}
.pet-pad.pressed .pet-pad-face,.pet-pad:active .pet-pad-face{
  animation:none;
  transform:translateY(5px) scale(.985);
  box-shadow:0 2px 0 #c9861a, 0 6px 14px rgba(160,100,10,.4), 0 0 24px rgba(255,200,90,.7), inset 0 4px 10px rgba(200,140,30,.28);
}
.pet-pad.pat .pet-ring-wrap{animation:ringKick .2s ease-out;}
.pet-pad.pat .pet-pad-face{filter:brightness(1.08);}
@keyframes ringKick{0%{transform:scale(1);}40%{transform:scale(1.13);}100%{transform:scale(1);}}
.pet-top{display:flex;align-items:center;gap:8px;line-height:1.15;}
.pet-ico{font-size:32px;line-height:1;display:block;filter:drop-shadow(0 2px 2px rgba(140,80,10,.3));}
.pet-txt{font-size:33px;font-weight:900;letter-spacing:1px;line-height:1.15;text-shadow:0 2px 0 rgba(255,255,255,.75);}
.pet-sub{font-size:13px;font-weight:900;color:#a56a1e;letter-spacing:.4px;line-height:1.3;margin-top:7px;}
.pet-bar{width:78%;height:12px;border-radius:8px;background:#e2bd7c;border:1.5px solid #b9833a;overflow:hidden;margin-top:9px;box-shadow:inset 0 1px 2px rgba(140,90,20,.35);}
#petFill{display:block;height:100%;width:0%;border-radius:8px;background:linear-gradient(90deg,#fff3c2,#ffffff 70%);box-shadow:inset 0 -2px 3px rgba(190,130,40,.35), 0 0 8px rgba(255,255,255,.9);transition:width .1s linear;}

/* ---------- Countdown ---------- */
.count-overlay{
  position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;
  pointer-events:none;
  background:radial-gradient(circle at 50% 40%, rgba(255,250,228,0) 30%, rgba(90,55,25,.22) 100%);
}
.count-num{
  font-size:132px;font-weight:900;line-height:1;
  color:#fff6d8;
  -webkit-text-stroke:6px #6b3d12;
  paint-order:stroke fill;
  text-shadow:0 8px 0 rgba(80,45,10,.5), 0 0 34px rgba(255,190,90,.95);
  letter-spacing:-4px;
}
.count-num.go{color:#ffe066;font-size:96px;-webkit-text-stroke:6px #a34700;letter-spacing:0;}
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
  padding:calc(10px + env(safe-area-inset-top,0px)) 14px calc(12px + env(safe-area-inset-bottom,0px));
}
.start-overlay{
  background:linear-gradient(180deg, rgba(255,251,238,.46) 0%, rgba(255,247,228,.62) 42%, rgba(255,243,216,.86) 100%);
  overflow-y:auto;
}
.start-inner{
  width:100%;max-width:400px;display:flex;flex-direction:column;align-items:center;gap:8px;
  margin:auto 0;
}
.hero-frame{
  width:min(70%, 272px);aspect-ratio:1/1;
  border-radius:26px;overflow:hidden;position:relative;
  border:4px solid #fff7e4;
  box-shadow:0 6px 0 rgba(150,95,40,.35), 0 14px 28px rgba(90,50,10,.32), 0 0 30px rgba(255,200,120,.55);
  background:#f7e3c4;
  transform:rotate(-1.2deg);
}
.hero-frame img{width:100%;height:100%;object-fit:cover;display:block;}
.hero-frame::after{
  content:'';position:absolute;inset:0;pointer-events:none;
  box-shadow:inset 0 0 26px rgba(140,80,30,.24);
  border-radius:22px;
}
.title{
  margin:0;font-size:46px;font-weight:900;letter-spacing:2px;line-height:1.05;
  color:#fff8e2;
  -webkit-text-stroke:5px #6b3d12;
  paint-order:stroke fill;
  text-shadow:0 5px 0 rgba(78,45,12,.55), 0 0 26px rgba(255,205,90,.65);
  transform:rotate(-2deg);
}
.panel{
  width:100%;background:rgba(255,249,234,.93);
  border:2px solid #d2a066;border-radius:18px;
  box-shadow:0 4px 0 rgba(120,80,30,.18), 0 8px 18px rgba(90,50,10,.12);
  padding:7px 10px 9px;
}
.panel-cap{font-size:11px;font-weight:900;color:#8a6238;letter-spacing:1px;text-align:center;margin-bottom:4px;}

/* ---------- Visual pattern legend (compact 2x2 chips) ---------- */
.legend-panel{padding:7px 8px 8px;}
.legend-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px;}
.legend-chip{
  display:flex;align-items:center;gap:6px;min-width:0;
  padding:4px 6px 5px;border-radius:12px;
  background:rgba(255,255,255,.64);border:1.5px solid #e2c48e;
  box-shadow:0 2px 0 rgba(140,95,40,.12);
}
.chip-art{flex:none;width:44px;height:28px;position:relative;display:flex;align-items:center;justify-content:center;}
.dot{display:block;width:17px;height:17px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 0 rgba(120,60,30,.25);}
.dot-l{background:radial-gradient(circle at 35% 30%,#fff,#ffc4d8 45%,#ff7fa6);}
.dot-r{background:radial-gradient(circle at 35% 30%,#fff,#ffe0ba 45%,#f59a4a);}
.art-dots{gap:3px;}
.art-dual{gap:0;}
.dot-g{width:15px;height:15px;background:radial-gradient(circle at 35% 30%,#fff8d0,#ffe066 40%,#f7ad1e 80%,#c97a06);box-shadow:0 0 8px rgba(255,190,60,.9);}
.art-dual .link{display:block;width:11px;height:3px;border-radius:2px;background:linear-gradient(90deg,#ffe066,#ffb627);box-shadow:0 0 6px rgba(255,180,40,.9);}
.art-ribbon .ribbon{
  display:block;width:15px;height:25px;border-radius:8px;
  background:linear-gradient(180deg,#efe4ff 0%,#c3a1f2 55%,#9a6ee0 100%);
  border:2px solid #fff;box-shadow:0 0 8px rgba(170,120,240,.75), 0 2px 0 rgba(110,70,180,.35);
}
.art-purr .heart{font-size:20px;line-height:1;filter:drop-shadow(0 2px 3px rgba(200,120,20,.4));}
.chip-txt{display:flex;flex-direction:column;line-height:1.15;min-width:0;}
.chip-txt b{font-size:11.5px;font-weight:900;color:#5d3a1c;white-space:nowrap;letter-spacing:-.4px;}
.chip-txt small{font-size:9.5px;font-weight:800;color:#95714b;white-space:nowrap;letter-spacing:-.3px;}

/* breed pills */
.breed-row{display:flex;justify-content:space-between;gap:2px;}
.breed{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;
  padding:2px 0 3px;border-radius:12px;border:2px solid transparent;background:transparent;
  cursor:pointer;font-family:inherit;min-width:0;
}
.breed img{width:40px;height:40px;object-fit:cover;border-radius:10px;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(90,50,10,.2));border:1.5px solid rgba(210,160,100,.55);}
.breed span{font-size:10px;font-weight:800;color:#7a5a3c;line-height:1;white-space:nowrap;}
.breed.sel{background:linear-gradient(180deg,#fff0b8,#ffd66b);border-color:#d98d12;box-shadow:0 2px 0 #b8730c;}

.big-btn{
  border:none;cursor:pointer;font-family:inherit;font-weight:900;
  border-radius:999px;color:#fff;
  text-shadow:0 2px 0 rgba(110,45,0,.55);
  transition:transform .08s ease, filter .12s ease;
  touch-action:manipulation;
}
.big-btn:active{transform:scale(.955) translateY(2px);}
.start-btn{
  width:100%;padding:13px 10px 14px;font-size:27px;letter-spacing:1px;
  background:linear-gradient(180deg,#ffb85c 0%,#ff8c3a 55%,#f06a1a 100%);
  border:3px solid #fff3cf;
  box-shadow:0 6px 0 #b35300, 0 12px 24px rgba(120,60,0,.38), 0 0 26px rgba(255,160,60,.6);
  animation:btnGlow 1.3s ease-in-out infinite alternate;
}
@keyframes btnGlow{from{filter:brightness(.97);}to{filter:brightness(1.09);}}
.play-tri{display:inline-block;font-size:22px;margin-right:4px;transform:translateY(-1px);}
.tiny-note{font-size:11.5px;font-weight:700;color:#6b4c2c;text-shadow:0 1px 0 rgba(255,250,235,.85);text-align:center;}
.grade-table-line{font-size:11px;font-weight:800;color:#5a3d24;background:rgba(255,248,232,.94);border:1.5px dashed #c79a5e;border-radius:12px;padding:5px 9px;text-align:center;line-height:1.35;max-width:100%;word-break:keep-all;}
.grade-table-line[hidden]{display:none !important;}

/* ---------- Result ---------- */
.result-overlay{background:rgba(70,42,20,.5);backdrop-filter:blur(2px);}
.result-card{
  width:100%;max-width:380px;background:linear-gradient(180deg,#fffdf5 0%,#fff3d8 100%);
  border:3px solid #d2a066;border-radius:26px;
  box-shadow:0 8px 0 rgba(110,70,25,.35), 0 20px 40px rgba(0,0,0,.4);
  padding:16px 16px 13px;display:flex;flex-direction:column;align-items:center;gap:8px;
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
.rank-badge.rank-B{background:radial-gradient(circle at 35% 30%,#ffb3c9,#f06a92 75%,#c0416c);box-shadow:0 0 0 4px #f06a92;}
.rank-badge.rank-C{background:radial-gradient(circle at 35% 30%,#cfd6dd,#8b98a5 75%,#5e6b78);box-shadow:0 0 0 4px #8b98a5;}
.rank-badge.rank-D{background:radial-gradient(circle at 35% 30%,#d8c7ad,#9a8568 75%,#6f5e48);box-shadow:0 0 0 4px #9a8568;}
.rank-text{display:flex;flex-direction:column;gap:1px;}
.rank-cap{font-size:11px;font-weight:800;color:#9a7448;letter-spacing:1px;}
.rank-title{font-size:22px;font-weight:900;color:var(--ink);line-height:1.15;}
.score-block{display:flex;flex-direction:column;align-items:center;gap:0;margin-top:1px;}
.score-cap{font-size:12px;font-weight:800;color:#9a7448;letter-spacing:2px;}
.final-score{
  font-size:56px;font-weight:900;line-height:1.05;color:#d9660a;
  text-shadow:0 3px 0 rgba(140,70,0,.25);font-variant-numeric:tabular-nums;
}
.max-combo{font-size:14px;font-weight:800;color:#7a5a3c;}
.max-combo b{color:#d9660a;font-size:17px;}
.purr-result{
  display:flex;align-items:center;gap:5px;padding:6px 16px 7px;border-radius:16px;
  background:linear-gradient(180deg,#fff8dc,#ffe8b4);border:2px solid #e2b160;
  font-size:16px;font-weight:900;color:#7a4a12;
  box-shadow:0 3px 0 rgba(160,110,30,.22);
}
.purr-result-ico{font-size:20px;}
.purr-result b{font-size:21px;color:#d9660a;}
.purr-result-sub{font-size:12.5px;font-weight:800;color:#9a7448;}
.purr-result-sub b{font-size:14px;color:#b05a12;}
.stat-row{display:flex;gap:6px;width:100%;}
.stat{
  flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;
  padding:4px 4px 6px;border-radius:13px;background:rgba(255,255,255,.75);border:1.5px solid #e2c48e;
}
.stat-cap{font-size:10px;font-weight:900;letter-spacing:.5px;}
.stat b{font-size:20px;font-weight:900;line-height:1.05;}
.stat-perfect .stat-cap{color:#c9800c;}
.stat-perfect b{color:#c9800c;}
.stat-good .stat-cap{color:#3f8a3a;}
.stat-good b{color:#3f8a3a;}
.stat-miss .stat-cap{color:#9a8a78;}
.stat-miss b{color:#7a6a58;}
.again-btn{
  width:100%;padding:12px 10px 13px;font-size:25px;letter-spacing:1px;
  background:linear-gradient(180deg,#ffb85c 0%,#ff8c3a 55%,#f06a1a 100%);
  border:3px solid #fff3cf;
  box-shadow:0 6px 0 #b35300, 0 10px 20px rgba(120,60,0,.32);
}
.link-btn{
  border:none;background:none;font-family:inherit;font-size:13px;font-weight:800;
  color:#8a6238;text-decoration:underline;cursor:pointer;padding:2px 10px;
}
.feedback-hint{font-size:12px;font-weight:700;color:#a1855f;line-height:1.3;text-align:center;}
/* v4.3.2 — 결과 화면 한 줄 대조 + 츄르 상한 안내 */
.result-compare{width:100%;font-size:11.5px;font-weight:800;color:#6b4a2a;background:#fff4e0;border:1px solid #e8c894;border-radius:12px;padding:8px 10px;line-height:1.5;text-align:left;word-break:keep-all;box-sizing:border-box;}
.result-compare small{display:block;font-weight:700;font-size:10.5px;color:#8a6b49;margin-top:3px;line-height:1.4;}
.churu-cap-note{font-size:10.5px;font-weight:800;color:#b0551a;margin-left:2px;}

@media (max-height:760px){
  .hero-frame{width:min(56%, 206px);}
  .title{font-size:38px;}
  .legend-chip{padding:3px 5px 4px;}
  .chip-art{width:38px;height:24px;}
  .dot{width:14px;height:14px;}
  .dot-g{width:12px;height:12px;}
  .chip-txt b{font-size:10.5px;}
  .chip-txt small{font-size:9px;}
}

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

    <!-- warm cozy glow layers -->
    <div id="fxGlow" class="fx-glow"></div>
    <div id="fxFever" class="fx-fever"></div>
    <div id="fxFlash" class="fx-flash"></div>

    <!-- HUD -->
    <div id="hud" class="hud hidden">
      <div class="hud-score">
        <span class="hud-lbl">점수</span>
        <span id="scoreVal">0</span>
      </div>
      <div class="hud-timer">
        <div class="hud-timer-top"><span id="timeVal">30.0</span><span class="hud-sec">초</span></div>
        <div class="hud-bar"><div id="timeBar"></div></div>
      </div>
      <div class="hud-right">
        <div id="comboBadge" class="combo-badge">콤보 0</div>
        <button id="muteBtn" class="icon-btn" aria-label="소리 켜기/끄기"></button>
      </div>
    </div>

    <!-- Purr gauge -->
    <div id="purrPanel" class="purr-panel hidden">
      <div class="purr-top">
        <span class="purr-title"><span class="purr-ico">🎵</span> 골골송 게이지 <b id="purrPct">0%</b></span>
        <span id="waveTag" class="wave-tag">1단계</span>
      </div>
      <div class="purr-bar">
        <div id="purrFill"></div>
        <div class="purr-shine"></div>
      </div>
    </div>

    <div id="feverTag" class="fever-tag hidden">골골송 피버! <b>3단계</b></div>
    <div id="finTag" class="fin-tag hidden">마지막 5초!</div>

    <!-- Phase A pads (multi-touch aware) -->
    <div id="pads" class="pads hidden">
      <button id="padL" class="pad pad-L" type="button" aria-label="왼발 꾹꾹">
        <svg class="pad-paw" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="43" rx="14.5" ry="11.5"/><ellipse cx="13.5" cy="31" rx="6.2" ry="8.2" transform="rotate(-24 13.5 31)"/><ellipse cx="24.5" cy="17.5" rx="6.2" ry="8.6" transform="rotate(-8 24.5 17.5)"/><ellipse cx="40" cy="17.5" rx="6.2" ry="8.6" transform="rotate(8 40 17.5)"/><ellipse cx="50.5" cy="31" rx="6.2" ry="8.2" transform="rotate(24 50.5 31)"/></svg>
        <span class="pad-lbl">왼발</span>
      </button>
      <button id="padR" class="pad pad-R" type="button" aria-label="오른발 꾹꾹">
        <svg class="pad-paw" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="43" rx="14.5" ry="11.5"/><ellipse cx="13.5" cy="31" rx="6.2" ry="8.2" transform="rotate(-24 13.5 31)"/><ellipse cx="24.5" cy="17.5" rx="6.2" ry="8.6" transform="rotate(-8 24.5 17.5)"/><ellipse cx="40" cy="17.5" rx="6.2" ry="8.6" transform="rotate(8 40 17.5)"/><ellipse cx="50.5" cy="31" rx="6.2" ry="8.2" transform="rotate(24 50.5 31)"/></svg>
        <span class="pad-lbl">오른발</span>
      </button>
    </div>

    <!-- Phase B: 골골송 폭발! 쓰담쓰담 보너스 (big center target + bottom 쓰담쓰담 pad, tappable anywhere) -->
    <div id="petWrap" class="pet-wrap hidden">
      <button id="petPad" class="pet-pad" type="button" aria-label="쓰담쓰담 — 화면 아래 아무 곳이나 연타하거나 꾹 누르세요">
        <span class="pet-zone" aria-hidden="true">
          <span class="pet-ripples"><i></i><i></i></span>
          <span class="pet-ring-wrap">
            <svg class="pet-ring" viewBox="0 0 120 120">
              <defs>
                <linearGradient id="petRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#fff3a8"/>
                  <stop offset="0.5" stop-color="#ffb23a"/>
                  <stop offset="1" stop-color="#ff7a8c"/>
                </linearGradient>
              </defs>
              <circle class="ring-bg" cx="60" cy="60" r="52"/>
              <circle id="petRingFill" class="ring-fill" cx="60" cy="60" r="52"/>
            </svg>
            <span class="pet-heart">💛</span>
            <span class="pet-pct" id="petPct">0%</span>
            <span class="pet-tap-badge" id="petTapBadge">TAP!</span>
          </span>
          <span class="pet-guide"><span class="guide-hand">👇</span> 여기 연타! · 꾹 눌러!</span>
        </span>
        <span class="pet-pad-face">
          <span class="pet-top"><span class="pet-ico">💛</span><span class="pet-txt">쓰담쓰담!</span></span>
          <span class="pet-sub">연타하거나 꾹 누르세요!</span>
          <span class="pet-bar"><span id="petFill"></span></span>
        </span>
      </button>
    </div>

    <!-- Countdown -->
    <div id="countOverlay" class="count-overlay hidden"><div id="countNum" class="count-num">3</div></div>

    <!-- Start overlay -->
    <div id="startOverlay" class="overlay start-overlay">
      <div class="start-inner">
        <div class="start-head">
        <div class="hero-frame"><img id="heroCat" alt="" draggable="false"></div>
        <h1 class="title">담요 꾹꾹이</h1>
        </div>
        <div class="start-scroll" data-start-scroll="1">

        <div class="panel legend-panel">
          <div class="legend-grid">
            <div class="legend-chip chip-single">
              <span class="chip-art art-dots"><i class="dot dot-l"></i><i class="dot dot-r"></i></span>
              <span class="chip-txt"><b>싱글·더블</b><small>왼-왼-오 리듬!</small></span>
            </div>
            <div class="legend-chip chip-dual">
              <span class="chip-art art-dual"><i class="dot dot-g"></i><i class="link"></i><i class="dot dot-g"></i></span>
              <span class="chip-txt"><b>양발 동시 꾹!</b><small>두 패드를 함께!</small></span>
            </div>
            <div class="legend-chip chip-hold">
              <span class="chip-art art-ribbon"><i class="ribbon"></i></span>
              <span class="chip-txt"><b>꾹~ 홀드</b><small>끝까지 누르기!</small></span>
            </div>
            <div class="legend-chip chip-purr">
              <span class="chip-art art-purr"><i class="heart">💛</i></span>
              <span class="chip-txt"><b>골골송 보상!</b><small>100% → 쓰담쓰담!</small></span>
            </div>
          </div>
        </div>

        <div class="panel breed-panel">
          <div class="panel-cap">고양이 고르기</div>
          <div id="breedRow" class="breed-row"></div>
        </div>

        <div class="grade-table-line" id="gradeTableLine" data-grade-table="1" hidden></div>
        </div>
        <div class="start-actions" data-start-actions="1">
        <button id="startBtn" class="big-btn start-btn" type="button"><span class="play-tri">▶</span> 시작하기</button>
        <div class="tiny-note">30초 한 판 · 골골송 100% → 쓰담쓰담 보너스!</div>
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
            <div id="rankTitle" class="rank-title">골골송 마스터</div>
          </div>
        </div>
        <div class="score-block">
          <div class="score-cap">최종 점수</div>
          <div id="finalScore" class="final-score">0</div>
          <div class="max-combo">최고 콤보 <b id="maxCombo">0</b></div>
        </div>
        <div class="purr-result">
          <span class="purr-result-ico">🎵</span>
          <span>골골송 <b id="purrCount">0</b>회</span>
          <span class="purr-result-sub">(간식 츄르 <b id="snackCount">0</b>개<span id="churuCapNote" class="churu-cap-note" data-churu-cap-note="1"></span>)</span>
        </div>
        <div class="stat-row">
          <div class="stat stat-perfect"><span class="stat-cap">PERFECT</span><b id="perfectCount">0</b></div>
          <div class="stat stat-good"><span class="stat-cap">GOOD</span><b id="goodCount">0</b></div>
          <div class="stat stat-miss"><span class="stat-cap">MISS</span><b id="missCount">0</b></div>
        </div>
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

/** v4.3.2 (M-4) — 골골송 츄르 보너스 지급 상한 (schedule_minigames_v42.js V42_BLANKET_CHURU_CAP 과 동일 값 · 표시=지급 일치) */
export const CHURU_CAP_V42 = 2;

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
  container.dataset.v42Game = 'blanket_knead';
  container.dataset.v42Phase = 'boot';
// ---------------------------------------------------------------- constants
const BREEDS = [
  { id: 'calico', name: '삼색' },
  { id: 'cheese', name: '치즈' },
  { id: 'tuxedo', name: '턱시도' },
  { id: 'black',  name: '까망' },
  { id: 'tabby',  name: '태비' },
  { id: 'brown',  name: '갈색' },
  { id: 'white',  name: '흰둥이' },
];

const ROUND_TIME = 30;
const TRAVEL = 1.08;              // note fall time (s)
const COUNT_STEPS = 4;            // 3, 2, 1, 꾹꾹!
const COUNT_STEP_DUR = 0.55;      // 2.2s total
const PERFECT_WIN = 0.15;         // s
const GOOD_WIN = 0.30;            // s
const PET_DUR = 4.2;              // 골골송 폭발! 쓰담쓰담 window (s)
const PET_AUTO = 40;              // % auto fill over the window
const PET_FILL = 11;              // % per pat
const PET_HOLD_STEP = 0.125;      // s per auto-pat while holding
const HOLD_TICK = 0.15;           // s per sustained score tick while holding a 꾹~ hold note
const HOLD_TICK_SCORE = 30;
const HOLD_TICK_PURR = 1.2;
const HOLD_END_SCORE = 150;
const HOLD_END_PURR = 8;
const HOLD_RELEASE_GRACE = 0.30;  // release within this of the tail still completes

const WAVES = [
  { beat: 0.61, tag: '1단계 · 몽글몽글' },     // ~98 BPM : 싱글 + 왼-왼-오 / 오-오-왼 콤보
  { beat: 0.55, tag: '2단계 · 신나는 꾹꾹' },   // ~109 BPM : + 양발 동시 꾹! + 꾹~ 홀드
  { beat: 0.49, tag: '3단계 · 골골송 피버!' },  // ~122 BPM : 골골송 피버 믹스
];

// pattern blocks on the beat grid (lane 0 = 왼발, 1 = 오른발; 'dual' = 양발 동시, 'hold' = 꾹~ 홀드)
const POOLS = [
  // Wave 1 — singles + syncopated double combos (NO boring L-R-L-R)
  [
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 1, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 1 } ] },   // 왼-왼-오
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 1, kind: 'single', lane: 1 }, { at: 1.5, kind: 'single', lane: 0 } ] },   // 오-오-왼
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.75, kind: 'single', lane: 1 }, { at: 1.5, kind: 'single', lane: 1 }, { at: 2.25, kind: 'single', lane: 0 } ] }, // 왼-오-오-왼
    { len: 3.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.75, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 0 } ] }, // 오-왼-왼
  ],
  // Wave 2 — adds 양발 동시 꾹! + 꾹~ 홀드
  [
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.75, kind: 'single', lane: 0 }, { at: 1.5, kind: 'dual' } ] },
    { len: 4.0, ev: [ { at: 0, kind: 'hold', lane: 0, span: 1.5 }, { at: 2.5, kind: 'single', lane: 1 }, { at: 3.0, kind: 'single', lane: 1 } ] },
    { len: 4.0, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.25, kind: 'hold', lane: 1, span: 1.5 } ] },
    { len: 3.5, ev: [ { at: 0, kind: 'dual' }, { at: 1.0, kind: 'single', lane: 0 }, { at: 1.5, kind: 'single', lane: 1 }, { at: 2.0, kind: 'single', lane: 1 } ] },
  ],
  // Wave 3 — lively cozy fever mix
  [
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.0, kind: 'single', lane: 1 }, { at: 1.75, kind: 'dual' } ] },
    { len: 3.75, ev: [ { at: 0, kind: 'hold', lane: 0, span: 1.5 }, { at: 2.25, kind: 'dual' } ] },
    { len: 3.5, ev: [ { at: 0, kind: 'single', lane: 1 }, { at: 0.5, kind: 'single', lane: 0 }, { at: 1.25, kind: 'dual' }, { at: 2.0, kind: 'single', lane: 1 } ] },
    { len: 3.75, ev: [ { at: 0, kind: 'single', lane: 0 }, { at: 0.5, kind: 'single', lane: 1 }, { at: 1.0, kind: 'single', lane: 0 }, { at: 1.5, kind: 'hold', lane: 1, span: 1.25 } ] },
  ],
];

const RANKS = [
  { min: 9500, key: 'S', title: '골골송 마스터' },
  { min: 6500, key: 'A', title: '담요 꾹꾹 달인' },
  { min: 3500, key: 'B', title: '담요 단짝' },
  { min: 1500, key: 'C', title: '꾹꾹이 새싹' },
  { min: 0,    key: 'D', title: '담요 구경 냥이' },
];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];
const PET_LINES = ['쓰담! +120', '골골~ +120', '꾹꾹! +120', '행복 +120', '몽글! +120'];

const LANE_COL = [
  { main: '#ff7fa6', light: '#ffd9e4', deep: '#d9547d', ink: '#9a2f52' },   // 왼발 : rose
  { main: '#f59a4a', light: '#ffe4c2', deep: '#c96a1e', ink: '#8a4512' },   // 오른발 : peach
];
const GOLD = { main: '#f7ad1e', light: '#fff4bd', deep: '#b96a06', ink: '#7a3a00' };
const LILAC = { main: '#b388eb', light: '#f0e4ff', deep: '#7d55c7', ink: '#4e2f86' };
const PAL = {
  pink:  ['#ff8fb1', '#ffb3c9', '#ff6f96', '#ffd6e2', '#ffffff'],
  cream: ['#fffdf2', '#fff6e2', '#ffe9cc', '#ffe0c4'],
  gold:  ['#ffe066', '#ffb627', '#fff6c2', '#ff9420'],
  heart: ['#ff6f91', '#ff8fa3', '#ff4d7d', '#ffa6b8'],
  petal: ['#ffd1dc', '#fff3b8', '#ffb7c9', '#ffe066', '#ffffff'],
  peach: ['#ffb87a', '#ffd6ae', '#f59a4a', '#fff0dc'],
  lilac: ['#d9c2ff', '#b388eb', '#f0e4ff', '#9a6ee0'],
};

// ---------------------------------------------------------------- dom
const $ = (id) => root.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');
const elScore = $('scoreVal'), elScoreBox = elScore.parentElement;
const elTime = $('timeVal'), elTimeBar = $('timeBar');
const elCombo = $('comboBadge');
const elMute = $('muteBtn');
const elHud = $('hud');
const elFxGlow = $('fxGlow'), elFxFever = $('fxFever'), elFxFlash = $('fxFlash');
const elFeverTag = $('feverTag'), elFinTag = $('finTag');
const elPurrPanel = $('purrPanel'), elPurrFill = $('purrFill'), elPurrPct = $('purrPct'), elWaveTag = $('waveTag');
const elPads = $('pads'), elPadL = $('padL'), elPadR = $('padR');
const elPetWrap = $('petWrap'), elPetPad = $('petPad'), elPetFill = $('petFill');
const elPetRingFill = $('petRingFill'), elPetPct = $('petPct');
const PET_RING_C = 2 * Math.PI * 52;
const elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elStart = $('startOverlay'), elResult = $('resultOverlay');
const elBreedRow = $('breedRow'), elHeroCat = $('heroCat');
const elStartBtn = $('startBtn'), elConfirmBtn = $('confirmBtn');
let lastRank = null;
const elRankBadge = $('rankBadge'), elRankTitle = $('rankTitle');
const elFinalScore = $('finalScore'), elMaxCombo = $('maxCombo');
const elPurrCount = $('purrCount'), elSnackCount = $('snackCount'), elChuruCapNote = $('churuCapNote');
const elResultCompare = $('resultCompare');
const elPerfectCount = $('perfectCount'), elGoodCount = $('goodCount'), elMissCount = $('missCount');

// safe-area probe
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);';
root.appendChild(probe);
const satPx = () => parseFloat(getComputedStyle(probe).paddingTop) || 0;
const sabPx = () => parseFloat(getComputedStyle(probe).paddingBottom) || 0;

// ---------------------------------------------------------------- assets
const IMG = {};
let assetsOk = false;
const frameKey = (breed, part) => `b_${breed}_${part}`;
const thumbKey = (breed) => `thumb_${breed}`;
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
  mk('bg', 'assets/art/minigames/blanket/bg_blanket_room.webp');
  BREEDS.forEach((b) => {
    ['base', 'L', 'R', 'both'].forEach((part) => {
      const fname = part === 'base' ? `blanket_${b.id}.webp` : `blanket_${b.id}_${part}.webp`;
      mk(frameKey(b.id, part), `assets/art/minigames/blanket/${fname}`);
    });
    mk(thumbKey(b.id), `assets/art/minigames/blanket/blanket_${b.id}_thumb.webp`);
  });
  return Promise.all(jobs).then((rs) => {
    assetsOk = rs.every((r) => r.ok);
    if (assetsOk) onAssetsReady();
  });
}

// ---------------------------------------------------------------- view + layout
let vw = 390, vh = 844, dpr = 2;
const L = {
  scene: { x: 12, y: 112, w: 366, h: 366, cx: 195, cy: 295 },
  laneX: [100.5, 289.5], laneTop: 490, hitY: 688, padTop: 698, padBottom: 830,
};
const sf = () => Math.max(0.86, Math.min(1.16, vw / 390));

function resize() {
  const r = stage.getBoundingClientRect();
  vw = Math.max(1, r.width); vh = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  const sat = satPx(), sab = sabPx();
  const sceneY = 62 + sat + 42 + 8;          // below purr panel
  const padBottom = vh - 14 - sab;
  const padTop = padBottom - 132;
  const avail = padTop - sceneY;
  const maxScene = Math.min(vw - 24, 380);
  let s = Math.min(maxScene, avail - 186);
  s = Math.max(150, s);
  L.scene = { x: (vw - s) / 2, y: sceneY, w: s, h: s, cx: vw / 2, cy: sceneY + s / 2 };
  L.laneTop = sceneY + s + 12;
  L.hitY = padTop - 42;
  L.padTop = padTop; L.padBottom = padBottom;
  stage.style.setProperty('--pet-top', Math.round(L.laneTop - 8) + 'px');
  const pw = (vw - 24 - 12) / 2;
  L.laneX = [12 + pw / 2, 12 + pw + 12 + pw / 2];
}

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
function routeOut(node, pan) {
  if (pan && AC.createStereoPanner) {
    const p = AC.createStereoPanner(); p.pan.value = pan;
    node.connect(p); p.connect(master);
  } else node.connect(master);
}
function beep({ freq = 440, type = 'sine', t = 0, dur = 0.2, vol = 0.15, slide = null, attack = 0.006, pan = 0 }) {
  if (!AC || muted || !master) return;
  const t0 = AC.currentTime + t;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  routeOut(g, pan);
  o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise({ t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.005, pan = 0 }) {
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
  src.connect(flt); flt.connect(g);
  routeOut(g, pan);
  src.start(t0); src.stop(t0 + dur + 0.04);
}
function purrRumble({ t = 0, dur = 0.3, vol = 0.06, f0 = 190, f1 = 120 }) {
  // cozy low purr: filtered noise + soft low triangle
  noise({ t, dur, vol, type: 'lowpass', f0, f1, q: 1.4 });
  beep({ freq: (f0 + f1) / 2, type: 'triangle', t, dur: dur * 0.85, vol: vol * 0.9, slide: f1 });
}
const sfx = {
  tick() { beep({ freq: 660, type: 'sine', dur: 0.09, vol: 0.15 }); beep({ freq: 1320, type: 'sine', dur: 0.05, vol: 0.04 }); },
  go() {
    beep({ freq: 880, type: 'triangle', dur: 0.3, vol: 0.18 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.07, dur: 0.34, vol: 0.15 });
    noise({ dur: 0.3, vol: 0.035, type: 'highpass', f0: 4200, q: 0.5 });
  },
  ui() { beep({ freq: 760, type: 'sine', dur: 0.06, vol: 0.07 }); },
  beat() {   // cozy kalimba tick + tiny purr breath
    beep({ freq: 523.25, type: 'triangle', dur: 0.075, vol: 0.042 });
    beep({ freq: 1046.5, type: 'sine', dur: 0.04, vol: 0.015 });
    noise({ dur: 0.03, vol: 0.014, type: 'lowpass', f0: 260, q: 1.2 });
  },
  boop(combo, lane) {
    const i = Math.max(0, Math.min(PENTA.length - 1, combo - 1));
    const f = PENTA[i];
    const pan = lane === 0 ? -0.35 : 0.35;
    beep({ freq: f, type: 'triangle', dur: 0.24, vol: 0.15, pan });
    beep({ freq: f * 2, type: 'sine', dur: 0.16, vol: 0.05, pan });
    // soft blanket thump
    noise({ dur: 0.07, vol: 0.07, type: 'bandpass', f0: 520, f1: 190, q: 0.9, pan });
  },
  golden() {
    [1046.5, 1318.51, 1567.98, 2093.0, 2637.02].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.05, dur: 0.36, vol: 0.11 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.05, dur: 0.22, vol: 0.032 });
    });
    noise({ dur: 0.4, vol: 0.028, type: 'highpass', f0: 5200, q: 0.4 });
  },
  halfDual(lane) {
    const pan = lane === 0 ? -0.4 : 0.4;
    beep({ freq: 659.25, type: 'triangle', dur: 0.12, vol: 0.12, pan });
    beep({ freq: 1318.5, type: 'sine', dur: 0.08, vol: 0.04, pan });
    noise({ dur: 0.06, vol: 0.06, type: 'bandpass', f0: 480, f1: 200, q: 0.9, pan });
  },
  dual() {
    // big deep blanket squash + golden chime + purr
    noise({ dur: 0.2, vol: 0.16, type: 'lowpass', f0: 340, f1: 90, q: 1.1 });
    beep({ freq: 130.8, type: 'triangle', dur: 0.22, vol: 0.14, slide: 98 });
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.035, dur: 0.42, vol: 0.12 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.035, dur: 0.26, vol: 0.04 });
    });
    purrRumble({ t: 0.02, dur: 0.4, vol: 0.07, f0: 200, f1: 130 });
  },
  holdStart() {
    purrRumble({ dur: 0.42, vol: 0.085, f0: 150, f1: 270 });
    beep({ freq: 196, type: 'triangle', dur: 0.3, vol: 0.1, slide: 294 });
    beep({ freq: 783.99, type: 'sine', dur: 0.12, vol: 0.05 });
  },
  holdTick(n) {
    const f = [659.25, 698.46, 783.99, 880.0, 987.77, 1046.5][n % 6];
    beep({ freq: f, type: 'sine', dur: 0.07, vol: 0.055 });
    noise({ dur: 0.06, vol: 0.03, type: 'lowpass', f0: 220, q: 1.2 });
  },
  holdEnd() {
    [880.0, 1174.66, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.32, vol: 0.12 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.045, dur: 0.2, vol: 0.035 });
    });
    purrRumble({ t: 0.05, dur: 0.36, vol: 0.06, f0: 210, f1: 140 });
  },
  miss() {
    noise({ dur: 0.1, vol: 0.05, type: 'bandpass', f0: 900, f1: 300, q: 1.1 });
    beep({ freq: 200, slide: 140, type: 'sine', dur: 0.14, vol: 0.06 });
  },
  empty() { beep({ freq: 380, type: 'sine', dur: 0.05, vol: 0.035 }); },
  purrBurst() {
    beep({ freq: 260, slide: 1040, type: 'sine', dur: 0.2, vol: 0.2 });
    purrRumble({ t: 0.02, dur: 0.6, vol: 0.09, f0: 180, f1: 120 });
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: 0.05 + i * 0.055, dur: 0.34, vol: 0.115 });
      beep({ freq: f * 2, type: 'sine', t: 0.05 + i * 0.055, dur: 0.22, vol: 0.035 });
    });
    noise({ dur: 0.35, vol: 0.04, type: 'highpass', f0: 4600, q: 0.5 });
  },
  pet(n) {
    const f = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0][n % 6];
    // soft fur pat
    noise({ dur: 0.09, vol: 0.07, type: 'bandpass', f0: 980, f1: 420, q: 0.8 });
    purrRumble({ dur: 0.22, vol: 0.05, f0: 170, f1: 125 });
    beep({ freq: f, type: 'triangle', dur: 0.16, vol: 0.11 });
    beep({ freq: f * 1.5, type: 'sine', dur: 0.1, vol: 0.045 });
  },
  petChirp() {
    beep({ freq: 880, slide: 1320, type: 'sine', dur: 0.09, vol: 0.13 });
    beep({ freq: 1175, slide: 1760, type: 'sine', t: 0.09, dur: 0.11, vol: 0.13 });
    beep({ freq: 1046.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.08 });
    beep({ freq: 1318.5, type: 'triangle', t: 0.19, dur: 0.3, vol: 0.07 });
    purrRumble({ t: 0.1, dur: 0.4, vol: 0.05, f0: 190, f1: 130 });
  },
  bonus() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
      beep({ freq: f, type: 'triangle', t: i * 0.06, dur: 0.3, vol: 0.11 });
      beep({ freq: f * 2, type: 'sine', t: i * 0.06, dur: 0.2, vol: 0.03 });
    });
  },
  fever() { [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => beep({ freq: f, type: 'triangle', t: i * 0.045, dur: 0.3, vol: 0.12 })); },
  fanfare() {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    seq.forEach((f, i) => { beep({ freq: f, type: 'triangle', t: i * 0.085, dur: 0.36, vol: 0.14 }); beep({ freq: f * 2, type: 'sine', t: i * 0.085, dur: 0.24, vol: 0.038 }); });
    beep({ freq: 1046.5, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.13 });
    beep({ freq: 1567.98, type: 'triangle', t: 0.55, dur: 0.7, vol: 0.09 });
    noise({ t: 0.55, dur: 0.5, vol: 0.036, type: 'highpass', f0: 4800, q: 0.4 });
  },
};

// ---------------------------------------------------------------- mute
const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#d2a066"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#5a3d24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#d2a066"/><path d="M17 9l5 6M22 9l-5 6" stroke="#b03a2b"/></svg>';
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
elMute.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); muted = !muted; applyMute(); });
elMute.addEventListener('click', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- state
let state = 'title';        // title | countdown | play | result
let ready = false;
let breed = __breedFromCtx();
let time = 0;               // global animation clock
let lastTs = 0;

let playPhase = 'knead';    // knead | pet
let wave = 1;
let timeLeft = ROUND_TIME;
let score = 0, combo = 0, maxCombo = 0;
let perfects = 0, goods = 0, misses = 0;
let purr = 0;               // 골골송 게이지 0..100
let purrCount = 0;          // 골골송 폭발 횟수
let snacks = 0;             // 츄르 간식 보너스 개수
let lastJudgeLog = [];

// knead / notes
let autoSchedule = true;
let rhythmT = 0, beatTickT = 0;
let beatDur = WAVES[0].beat;
let nextBlockT = 0, blockLastName = -1, singleCounter = 0;
let notes = [];
let nextNoteId = 1;
let hitFrame = { part: 'base', t: 0, big: false };
let squash = 0, squashDir = 0, squashT = 0;
let laneFlash = [0, 0];
let activeHold = null;
let holdKick = 0;

// pet bonus (Phase B)
let petT = 0, petFillVal = 0, petProgress = 0, pets = 0, petHolding = false, petHoldTimer = 0;
let petDrained = false, petDrainedAt = 0, petKick = 0;
let petPointers = new Set();

// fx
let hitstop = 0;
let shakeT = 0, shakeDur = 0, shakeMag = 0;
let burstT = 9;
let splashT = 9;
let countT = 0, countIdx = -1;
let particles = [], popups = [], ambient = [];

// ---------------------------------------------------------------- helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
const wcfg = () => WAVES[Math.min(WAVES.length, wave) - 1];
const noteSpeed = () => (L.hitY - L.laneTop) / TRAVEL;
const noteY = (n) => L.hitY - (n.hitT - rhythmT) * noteSpeed();
function vibrate(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------------------------------------------------------------- UI builder
function buildStartUI() {
  elBreedRow.innerHTML = '';
  BREEDS.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = 'breed' + (b.id === breed ? ' sel' : '');
    btn.type = 'button';
    btn.dataset.breed = b.id;
    btn.innerHTML = `<img src="assets/art/minigames/blanket/blanket_${b.id}_thumb.webp" alt="${b.name}" draggable="false"><span>${b.name}</span>`;
    btn.addEventListener('click', () => selectBreed(b.id));
    elBreedRow.appendChild(btn);
  });
  elHeroCat.src = `assets/art/minigames/blanket/blanket_${breed}.webp`;
}
function selectBreed(id) {
  breed = id;
  try { localStorage.setItem('blanket_breed', id); } catch (e) {}
  elBreedRow.querySelectorAll('.breed').forEach((n) => n.classList.toggle('sel', n.dataset.breed === id));
  elHeroCat.src = `assets/art/minigames/blanket/blanket_${breed}.webp`;
  sfx.ui();
}

// ---------------------------------------------------------------- HUD
function addScore(v, bump) {
  score += v;
  elScore.textContent = String(Math.max(0, Math.round(score)));
  if (bump) { elScoreBox.classList.remove('bump'); void elScoreBox.offsetWidth; elScoreBox.classList.add('bump'); }
}
function refreshCombo(pop) {
  elCombo.textContent = '콤보 ' + combo;
  elCombo.classList.toggle('hot', combo >= 5);
  if (pop) { elCombo.classList.remove('pop'); void elCombo.offsetWidth; elCombo.classList.add('pop'); }
}
function setPurr(v, bumpPanel) {
  purr = clamp(v, 0, 100);
  elPurrFill.style.width = purr.toFixed(1) + '%';
  elPurrPct.textContent = Math.round(purr) + '%';
  if (bumpPanel) { elPurrPanel.classList.remove('bump'); void elPurrPanel.offsetWidth; elPurrPanel.classList.add('bump'); }
}
function addPurr(v, bump) { setPurr(purr + v, bump); }
function setWaveTag() {
  const cfg = wcfg();
  elWaveTag.textContent = cfg.tag;
  elWaveTag.className = 'wave-tag' + (wave === 2 ? ' w2' : wave >= 3 ? ' w3' : '');
}
function resetHud() {
  addScore(-score, false);
  combo = 0; refreshCombo(false);
  setPurr(0, false);
  elTime.textContent = ROUND_TIME.toFixed(1);
  elTimeBar.style.width = '100%';
  elTimeBar.classList.remove('low');
  elFxFever.classList.remove('fever');
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elWaveTag.textContent = WAVES[0].tag; elWaveTag.className = 'wave-tag';
}
function logJudge(quality, kind, lane, golden) {
  lastJudgeLog.push({ quality, kind, lane, golden: !!golden, combo, purr: Math.round(purr), t: time });
  if (lastJudgeLog.length > 120) lastJudgeLog.shift();
}
function padGlow(lane, strong) {
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.remove('glow', 'glow-strong'); void pad.offsetWidth;
  pad.classList.add(strong ? 'glow-strong' : 'glow');
}

// ---------------------------------------------------------------- particles / popups
function spawnParticles(kind, x, y, n, opts = {}) {
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const sp = rand(opts.spMin ?? 60, opts.spMax ?? 240);
    particles.push({
      kind,
      x: x + rand(-4, 4), y: y + rand(-4, 4),
      vx: Math.cos(ang) * sp + (opts.vx ?? 0), vy: Math.sin(ang) * sp - (opts.up ?? 70),
      g: opts.g ?? 420, drag: opts.drag ?? 1.6,
      rot: rand(0, Math.PI * 2), vr: rand(-7, 7),
      size: rand(opts.sMin ?? 5, opts.sMax ?? 10),
      t: 0, dur: rand(opts.dMin ?? 0.35, opts.dMax ?? 0.65),
      color: opts.colors ? pick(opts.colors) : '#ffffff',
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
    size, vy: opts.vy ?? 58, kind: opts.kind || null,
  });
}
function shakeIt(mag, dur) { shakeMag = Math.max(shakeMag, mag); shakeDur = Math.max(shakeDur, dur); shakeT = Math.max(shakeT, dur); }

// ---------------------------------------------------------------- flow
function clearPointers() {
  padPointers[0].clear(); padPointers[1].clear();
  elPadL.classList.remove('pressed'); elPadR.classList.remove('pressed');
  petPointers.clear(); elPetPad.classList.remove('pressed'); petHolding = false;
  activeHold = null;
}
function showTitle() {
  state = 'title';
  container.dataset.v42Phase = 'title';
  notes = []; particles = []; popups = [];
  playPhase = 'knead';
  timeLeft = ROUND_TIME; hitstop = 0; shakeT = 0; burstT = 9;
  clearPointers();
  elResult.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.add('hidden');
  elPurrPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elFxFever.classList.remove('fever');
  elPurrPanel.classList.remove('pet-mode');
  elStart.classList.remove('hidden');
}
function startCountdown() {
  initAudio(); resumeAudio();
  state = 'countdown';
  container.dataset.v42Phase = 'countdown';
  playPhase = 'knead';
  wave = 1;
  autoSchedule = true;
  notes = []; particles = []; popups = [];
  score = 0; combo = 0; maxCombo = 0; perfects = 0; goods = 0; misses = 0; lastJudgeLog = [];
  purrCount = 0; snacks = 0; pets = 0; petProgress = 0; petFillVal = 0; petT = 0;
  petDrained = false; petDrainedAt = 0; petKick = 0; petHolding = false; petHoldTimer = 0;
  timeLeft = ROUND_TIME;
  resetScheduler();
  hitFrame = { part: 'base', t: 0, big: false }; squash = 0; squashT = 0; laneFlash = [0, 0];
  holdKick = 0; hitstop = 0; shakeT = 0; burstT = 9; splashT = 9;
  clearPointers();
  resetHud();
  elResult.classList.add('hidden');
  elStart.classList.add('hidden');
  elHud.classList.remove('hidden');
  elPurrPanel.classList.remove('hidden');
  elPurrPanel.classList.remove('pet-mode');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elPads.classList.add('hidden');
  elCountOverlay.classList.remove('hidden');
  elFeverTag.classList.add('hidden');
  elFxFever.classList.remove('fever');
  elFxGlow.classList.remove('pet');
  countT = 0; countIdx = -1;
  updateCountdown(0);
}
function updateCountdown(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS - 1, Math.floor(countT / COUNT_STEP_DUR));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '꾹꾹!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sfx.tick(); else sfx.go();
  }
  if (countT >= COUNT_STEPS * COUNT_STEP_DUR) {
    elCountOverlay.classList.add('hidden');
    state = 'play';
    playPhase = 'knead';
    elPads.classList.remove('hidden');
    elPurrPanel.classList.remove('pet-mode');
    resetScheduler();
    scheduleNotes();
  }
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
  note.textContent = '※ 지급에는 담요 꾹꾹이 자체 보상(유대감·체력 등)이 더해지고, 골골송 츄르 보너스는 최대 2개까지 지급돼요. 실제 반영은 결과 확인 후 실행창에 표시됩니다.';
  el.append(main, note);
  el.hidden = false;
  el.dataset.resultCompareGrade = key;
  container.dataset.resultCompare = `예고 → ${key} → ${paid}`;
}

function endRound() {
  state = 'result';
  playingCleanup();
  sfx.fanfare();
  let rank = RANKS[RANKS.length - 1];
  for (const r of RANKS) { if (score >= r.min) { rank = r; break; } }
  lastRank = rank;
  container.dataset.v42Phase = 'result';
  container.dataset.v42Grade = rank.key;
  elRankBadge.textContent = rank.key;
  elRankBadge.className = 'rank-badge rank-' + rank.key;
  elRankTitle.textContent = rank.title;
  elMaxCombo.textContent = String(maxCombo);
  elPurrCount.textContent = String(purrCount);
  // v4.3.2 (M-4) — 화면에 표시하는 츄르 개수 = 실제 지급 개수(상한 CHURU_CAP_V42)로 통일
  const churuShown = Math.max(0, Math.min(CHURU_CAP_V42, snacks));
  elSnackCount.textContent = String(churuShown);
  if (elChuruCapNote) {
    elChuruCapNote.textContent = snacks > CHURU_CAP_V42 ? ` · 최대 ${CHURU_CAP_V42}개까지 지급` : '';
    elChuruCapNote.hidden = !(snacks > CHURU_CAP_V42);
  }
  renderResultCompare(rank.key, rank.title);
  elPerfectCount.textContent = String(perfects);
  elGoodCount.textContent = String(goods);
  elMissCount.textContent = String(misses);
  elResult.classList.remove('hidden');
  const target = Math.round(score);
  const t0 = performance.now();
  elFinalScore.textContent = '0';
  const tickUp = (now) => {
    if (state !== 'result') return;
    const k = clamp((now - t0) / 650, 0, 1);
    elFinalScore.textContent = String(Math.round(target * easeOutCubic(k)));
    if (k < 1) raf(tickUp);
  };
  raf(tickUp);
}
function playingCleanup() {
  elHud.classList.add('hidden');
  elPurrPanel.classList.add('hidden');
  elPads.classList.add('hidden');
  elPetWrap.classList.add('hidden');
  resetPetUI();
  elFeverTag.classList.add('hidden');
  elFinTag.classList.add('hidden');
  elFxGlow.classList.remove('pet');
  elFxFever.classList.remove('fever');
  elPurrPanel.classList.remove('pet-mode');
  clearPointers();
  notes = [];
}

// ---------------------------------------------------------------- Phase A : 담요 꾹꾹이 리듬
function resetScheduler() {
  rhythmT = 0;
  beatDur = wcfg().beat;
  nextBlockT = TRAVEL + 0.85;
  beatTickT = nextBlockT;
  blockLastName = -1;
  singleCounter = 0;
  notes = [];
  activeHold = null;
  holdKick = 0;
}
function pickBlock() {
  const pool = POOLS[Math.min(POOLS.length, wave) - 1];
  let idx = Math.floor(Math.random() * pool.length);
  if (pool.length > 1 && idx === blockLastName) {
    idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  blockLastName = idx;
  return pool[idx];
}
function scheduleNotes() {
  if (!autoSchedule) return;
  if (state !== 'play' || playPhase !== 'knead') return;
  beatDur = wcfg().beat;
  let guard = 0;
  while (nextBlockT - rhythmT <= TRAVEL + beatDur * 1.2 && guard++ < 6) {
    const blk = pickBlock();
    for (const e of blk.ev) {
      const hitT = nextBlockT + e.at * beatDur;
      if (hitT - rhythmT > timeLeft) continue;      // don't spawn notes that land after the round
      const kind = e.kind;
      let golden = false;
      if (kind === 'single') {
        singleCounter++;
        const every = wave >= 3 ? 4 : 5;
        golden = singleCounter % every === 0;
      }
      notes.push({
        id: nextNoteId++, kind,
        lane: kind === 'dual' ? -1 : e.lane,
        hitT,
        span: kind === 'hold' ? (e.span || 1.5) : 0,
        holdDur: kind === 'hold' ? (e.span || 1.5) * beatDur : 0,
        golden, judged: false, result: null, seed: Math.random() * 10,
        pushed: [false, false], pushQ: [null, null],
      });
    }
    nextBlockT += blk.len * beatDur;
  }
}
function findCandidate(lane) {
  let best = null, bestDt = 1e9;
  for (const n of notes) {
    if (n.judged) continue;
    if (n.kind === 'dual') {
      if (n.pushed[lane]) continue;
      const dt = Math.abs(n.hitT - rhythmT);
      if (dt <= GOOD_WIN && noteY(n) <= L.hitY + 30 && dt < bestDt) { best = n; bestDt = dt; }
    } else {
      if (n.lane !== lane) continue;
      const dt = Math.abs(n.hitT - rhythmT);
      if (dt <= GOOD_WIN && noteY(n) <= L.hitY + 30 && dt < bestDt) { best = n; bestDt = dt; }
    }
  }
  return best ? { note: best, dt: bestDt } : { note: null, dt: 1e9 };
}
function tapPad(lane) {
  if (state !== 'play' || playPhase !== 'knead') return;
  initAudio(); resumeAudio();
  const cand = findCandidate(lane);
  if (cand.note) {
    const n = cand.note;
    const quality = cand.dt <= PERFECT_WIN ? 'PERFECT' : 'GOOD';
    if (n.kind === 'dual') {
      n.pushed[lane] = true;
      n.pushQ[lane] = quality;
      padGlow(lane, true);
      laneFlash[lane] = 1;
      sfx.halfDual(lane);
      spawnParticles('spark', L.laneX[lane], L.hitY - 18, 5, { colors: PAL.gold, sMin: 4, sMax: 8, up: 90, g: 140, dMax: 0.5 });
      if (n.pushed[0] && n.pushed[1]) hitDual(n);
      else popup('한 발 더!', L.laneX[lane], L.hitY - 54, { color: '#fff0a0', stroke: '#7a3a00', size: 19, dur: 0.5, vy: 24 });
      return;
    }
    if (n.kind === 'hold') { startHold(n, quality, lane); return; }
    hitSingle(n, quality);
    return;
  }
  // empty boop: no penalty, gentle feedback
  sfx.empty();
  const x = L.laneX[lane], y = L.hitY;
  padGlow(lane, false);
  spawnParticles('puff', x, y, 3, { colors: PAL.cream, sMin: 6, sMax: 10, up: 40, g: 220, dMax: 0.4 });
  popups.push({ text: '톡', x, y: y - 30, t: 0, dur: 0.45, color: '#fff8e2', stroke: '#9a6a52', size: 18, vy: 24, kind: null });
}
function hitSingle(n, quality) {
  n.judged = true; n.result = quality;
  const perfect = quality === 'PERFECT';
  const lane = n.lane, gold = n.golden;
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = (perfect ? 100 : 60) * (gold ? 2 : 1);
  addScore(gain, true);
  addPurr((perfect ? 11 : 7) * (gold ? 1.5 : 1), true);
  refreshCombo(true);
  logJudge(quality, 'single', lane, gold);

  hitFrame = { part: lane === 0 ? 'L' : 'R', t: 0.26, big: false };
  squash = 1; squashDir = lane === 0 ? -1 : 1; squashT = 0.22;
  laneFlash[lane] = 1;

  const x = L.laneX[lane], y = L.hitY;
  const S = L.scene;
  hitstop = Math.max(hitstop, gold ? 0.055 : perfect ? 0.03 : 0.015);
  shakeIt(gold ? 6.5 : perfect ? 2.6 : 1.4, gold ? 0.2 : 0.12);
  vibrate(gold ? 22 : 10);
  padGlow(lane, gold);

  const cols = gold ? PAL.gold : (lane === 0 ? PAL.pink : PAL.peach);
  spawnParticles('paw', x, y - 20, gold ? 10 : 5, { colors: cols, sMin: 7, sMax: 13, up: 120, g: 300, dMax: 0.6 });
  spawnParticles('spark', x, y - 20, gold ? 14 : 5, { colors: gold ? PAL.gold : PAL.cream, sMin: 4, sMax: 9, up: 70, g: 160, dMax: 0.55 });
  // knitted wool puff from the blanket
  for (let i = 0; i < (gold ? 4 : 2); i++) {
    particles.push({
      kind: 'puff', x: S.cx + rand(-S.w * 0.22, S.w * 0.22), y: S.y + S.h * 0.72,
      vx: rand(-40, 40), vy: rand(-150, -80), g: 30, drag: 1.4,
      rot: 0, vr: rand(-2, 2), size: rand(7, 13), t: 0, dur: rand(0.5, 0.75), color: pick(PAL.cream),
    });
  }
  popup(quality, x, y - 66, {
    color: perfect ? (gold ? '#fff0a0' : '#fffaf0') : '#d9f0ff',
    stroke: perfect ? (gold ? '#7a3a00' : '#8a3a1e') : '#3a4a6a',
    size: perfect ? 28 : 25, dur: 0.72, vy: 42,
  });
  popups.push({ text: '+' + gain, x, y: y - 38, t: 0, dur: 0.62, color: gold ? '#ffe066' : '#fff8e2', stroke: gold ? '#7a3a00' : LANE_COL[lane].ink, size: 20, vy: 36, kind: null });
  if (gold) {
    sfx.golden(); sfx.boop(combo, lane);
    popup('골든 꾹!', S.cx, S.y + 26, { color: '#ffe066', stroke: '#7a3a00', size: 24, dur: 0.9, vy: 24 });
  } else {
    sfx.boop(combo, lane);
  }
  if (combo > 0 && combo % 10 === 0) {
    popup(`x${combo} 콤보!`, S.cx, S.y + S.h * 0.86, { color: '#ff8a3e', stroke: '#fff6d8', size: 28, dur: 1.05, vy: 34 });
  }
  notes = notes.filter((v) => v !== n);
}
function hitDual(n) {
  n.judged = true;
  const quality = (n.pushQ[0] === 'PERFECT' && n.pushQ[1] === 'PERFECT') ? 'PERFECT' : 'GOOD';
  n.result = quality;
  const perfect = quality === 'PERFECT';
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = perfect ? 250 : 150;
  addScore(gain, true);
  addPurr(perfect ? 24 : 16, true);
  refreshCombo(true);
  logJudge(quality, 'dual', 2, true);

  hitFrame = { part: 'both', t: 0.44, big: true };
  squash = 1.4; squashDir = 0; squashT = 0.26;
  laneFlash[0] = 1; laneFlash[1] = 1;
  hitstop = Math.max(hitstop, 0.06);
  shakeIt(8.5, 0.26);
  vibrate([16, 26, 20]);
  padGlow(0, true); padGlow(1, true);
  sfx.dual();

  const y = L.hitY, S = L.scene;
  for (const lx of L.laneX) {
    spawnParticles('spark', lx, y - 20, 12, { colors: PAL.gold, sMin: 6, sMax: 13, up: 120, g: 200, dMax: 0.7 });
    spawnParticles('paw', lx, y - 20, 5, { colors: PAL.gold, sMin: 6, sMax: 11, up: 100, g: 260, dMax: 0.6 });
  }
  spawnParticles('puff', S.cx, S.cy + S.h * 0.2, 18, { colors: PAL.cream, sMin: 9, sMax: 17, spMin: 60, spMax: 260, up: 110, g: 210, drag: 2, dMax: 0.85 });
  spawnParticles('heart', S.cx, S.cy - 4, 10, { colors: PAL.heart, sMin: 8, sMax: 13, spMin: 70, spMax: 220, up: 120, g: 50, drag: 1.8, dMax: 1.0 });
  spawnParticles('spark', S.cx, S.cy, 16, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 100, spMax: 300, up: 60, g: 120, drag: 1.6, dMax: 0.85 });

  popup('양발 꾹! ✨', vw / 2, y - 74, { color: '#ffe066', stroke: '#7a3a00', size: 31, dur: 0.95, vy: 32 });
  popups = popups.filter((p) => p.text !== '한 발 더!');
  popup('+' + gain, vw / 2, y - 40, { color: '#fff8e2', stroke: '#7a3a00', size: 21, dur: 0.65, vy: 30 });
  popups.push({ text: '담요 푹~', x: S.cx, y: S.y + S.h * 0.88, t: 0, dur: 0.9, color: '#fff6d8', stroke: '#8a4a1e', size: 22, vy: 20, kind: null });

  notes = notes.filter((v) => v !== n);
  maybeStartPet();
}
function startHold(n, quality, lane) {
  n.judged = true; n.result = quality;
  const perfect = quality === 'PERFECT';
  combo += 1;
  maxCombo = Math.max(maxCombo, combo);
  if (perfect) perfects++; else goods++;

  const gain = perfect ? 100 : 60;
  addScore(gain, true);
  addPurr(perfect ? 10 : 7, true);
  refreshCombo(true);
  logJudge(quality, 'holdStart', lane, false);

  hitFrame = { part: lane === 0 ? 'L' : 'R', t: 0.26, big: false };
  squash = 1; squashDir = lane === 0 ? -1 : 1; squashT = 0.2;
  laneFlash[lane] = 1;

  const x = L.laneX[lane];
  hitstop = Math.max(hitstop, perfect ? 0.03 : 0.015);
  shakeIt(2.6, 0.12);
  vibrate(12);
  padGlow(lane, false);
  sfx.holdStart();
  spawnParticles('spark', x, L.hitY - 20, 8, { colors: PAL.lilac, sMin: 5, sMax: 10, up: 90, g: 140, dMax: 0.6 });
  popup(quality, x, L.hitY - 64, {
    color: perfect ? '#fffaf0' : '#d9f0ff',
    stroke: perfect ? '#4e2f86' : '#3a4a6a',
    size: perfect ? 27 : 24, dur: 0.65, vy: 40,
  });
  popup('꾹~ 홀드!', x, L.hitY - 40, { color: '#f4e8ff', stroke: '#4e2f86', size: 21, dur: 0.8, vy: 26 });

  notes = notes.filter((v) => v !== n);
  activeHold = {
    note: n, lane, quality,
    startT: rhythmT, endT: n.hitT + n.holdDur,
    lastTickT: rhythmT, ticks: 0, gainAcc: 0,
  };
}
function updateHold() {
  if (!activeHold) return;
  const h = activeHold;
  const x = L.laneX[h.lane];
  while (rhythmT >= h.lastTickT + HOLD_TICK && rhythmT < h.endT + 0.0001) {
    h.lastTickT += HOLD_TICK;
    h.ticks++;
    h.gainAcc += HOLD_TICK_SCORE;
    addScore(HOLD_TICK_SCORE, false);
    addPurr(HOLD_TICK_PURR, false);
    holdKick = 1;
    laneFlash[h.lane] = Math.max(laneFlash[h.lane], 0.5);
    spawnParticles('spark', x + rand(-14, 14), L.hitY - 14, 2, { colors: PAL.lilac, sMin: 3, sMax: 6, up: 60, g: 110, dMax: 0.45 });
    sfx.holdTick(h.ticks);
    if (h.ticks % 2 === 0) {
      popups = popups.filter((p) => p.kind !== 'holdtick');
      popups.push({ text: '+' + (HOLD_TICK_SCORE * 2), x: x + (h.ticks % 4 === 0 ? -52 : 52), y: L.hitY - 30, t: 0, dur: 0.5, color: '#f0e6ff', stroke: '#4e2f86', size: 17, vy: 24, kind: 'holdtick' });
    }
  }
  if (rhythmT >= h.endT) completeHold();
}
function completeHold() {
  const h = activeHold; if (!h) return;
  activeHold = null;
  maxCombo = Math.max(maxCombo, combo);
  addScore(HOLD_END_SCORE, true);
  addPurr(HOLD_END_PURR, true);
  refreshCombo(true);
  logJudge('HOLD!', 'holdEnd', h.lane, false);

  hitFrame = { part: h.lane === 0 ? 'L' : 'R', t: 0.34, big: false };
  squash = 1.12; squashDir = h.lane === 0 ? -1 : 1; squashT = 0.22;
  laneFlash[h.lane] = 1;
  sfx.holdEnd();
  vibrate(16);
  const x = L.laneX[h.lane];
  spawnParticles('heart', x, L.hitY - 20, 6, { colors: PAL.heart, sMin: 7, sMax: 12, spMin: 40, spMax: 130, up: 110, g: 50, drag: 1.7, dMax: 0.95 });
  spawnParticles('spark', x, L.hitY - 20, 10, { colors: PAL.lilac.concat(PAL.gold), sMin: 5, sMax: 10, spMin: 60, spMax: 190, up: 80, g: 120, dMax: 0.7 });
  popup('꾹~ 성공!', x, L.hitY - 60, { color: '#f0e4ff', stroke: '#4e2f86', size: 25, dur: 0.9, vy: 32 });
  popup('+' + HOLD_END_SCORE, x, L.hitY - 36, { color: '#fff8e2', stroke: '#4e2f86', size: 19, dur: 0.65, vy: 26 });
  maybeStartPet();
}
function breakHold() {
  const h = activeHold; if (!h) return;
  activeHold = null;
  combo = 0; refreshCombo(true);
  misses++;
  logJudge('MISS', 'holdBreak', h.lane, false);
  shakeIt(1.6, 0.1);
  sfx.miss();
  const x = L.laneX[h.lane];
  popup('앗! 홀드 놓침', x, L.hitY - 56, { color: '#d8cfc4', stroke: '#5a4636', size: 21, dur: 0.85, vy: 26 });
  spawnParticles('puff', x, L.hitY - 10, 5, { colors: PAL.cream, sMin: 6, sMax: 10, up: 50, g: 180, dMax: 0.5 });
}
function missNote(n) {
  n.judged = true; n.result = 'MISS';
  misses++;
  combo = 0;
  refreshCombo(true);
  logJudge('MISS', n.kind, n.kind === 'dual' ? 2 : n.lane, n.golden);
  const x = n.kind === 'dual' ? vw / 2 : L.laneX[n.lane];
  popup('MISS', x, L.hitY - 56, { color: '#c9c2b8', stroke: '#5a4636', size: 24, dur: 0.7, vy: 34 });
  sfx.miss();
  shakeIt(1.6, 0.1);
}
function maybeStartPet() {
  if (state === 'play' && playPhase === 'knead' && purr >= 100 && timeLeft > 1.6 && !activeHold) startPetBonus();
}
function updateKnead(dt) {
  rhythmT += dt;
  const cfg = wcfg();
  while (rhythmT >= beatTickT) {
    sfx.beat();
    beatTickT += cfg.beat;
  }
  scheduleNotes();
  if (activeHold) updateHold();
  for (const n of notes) {
    if (!n.judged && rhythmT > n.hitT + GOOD_WIN) missNote(n);
  }
  notes = notes.filter((n) => !n.judged);
  maybeStartPet();
}

// ---------------------------------------------------------------- Phase B : 골골송 폭발! → 쓰담쓰담 보너스
function applyPetProgress(p) {
  petProgress = p;
  elPetFill.style.width = p.toFixed(1) + '%';
  elPetRingFill.style.strokeDashoffset = (PET_RING_C * (1 - p / 100)).toFixed(2);
  elPetPct.textContent = Math.round(p) + '%';
}
function resetPetUI() {
  elPetWrap.classList.remove('started');
  elPetPad.classList.remove('pat', 'pressed');
  applyPetProgress(0);
}
function startPetBonus() {
  if (playPhase !== 'knead' || state !== 'play') return;
  playPhase = 'pet';
  setPurr(100, true);
  notes = [];
  activeHold = null;
  clearPointers();
  petT = 0; petFillVal = 0; pets = 0; petHolding = false; petHoldTimer = 0;
  petDrained = false; petDrainedAt = 0; petKick = 0;
  burstT = 0; splashT = 0;
  hitstop = Math.max(hitstop, 0.045);
  shakeIt(7.5, 0.28);
  elPads.classList.add('hidden');
  resetPetUI();
  elPetWrap.classList.remove('hidden');
  elPetWrap.style.animation = 'none'; void elPetWrap.offsetWidth; elPetWrap.style.animation = '';
  elFxGlow.classList.add('pet');
  elPurrPanel.classList.add('pet-mode');
  elFeverTag.classList.add('hidden');
  elWaveTag.textContent = '쓰담쓰담!';
  elWaveTag.className = 'wave-tag w3';
  popups = [];
  sfx.purrBurst();
  vibrate([18, 30, 26]);
  const S = L.scene;
  popup('골골송 폭발! ✨', S.cx, S.y + S.h * 0.14, { color: '#fff8d8', stroke: '#a3550a', size: 35, dur: 0.85, vy: 20 });
  spawnParticles('spark', S.cx, S.cy, 26, { colors: PAL.gold, sMin: 6, sMax: 13, spMin: 120, spMax: 360, up: 50, g: 120, drag: 1.6, dMax: 0.9 });
  spawnParticles('heart', S.cx, S.cy - 10, 14, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 100, spMax: 260, up: 120, g: 60, drag: 1.8, dMax: 1.0 });
  spawnParticles('puff', S.cx, S.cy + S.h * 0.18, 18, { colors: PAL.cream, sMin: 9, sMax: 17, spMin: 80, spMax: 280, up: 120, g: 220, drag: 2, dMax: 0.9 });
}
function pet() {
  if (state !== 'play' || playPhase !== 'pet' || petDrained) return;
  pets++;
  petFillVal = Math.min(140, petFillVal + PET_FILL);
  const auto = PET_AUTO * clamp(petT / PET_DUR, 0, 1);
  applyPetProgress(clamp(Math.max(auto, petFillVal), 0, 100));
  elPetWrap.classList.add('started');
  addScore(120, true);
  petKick = 1; splashT = 0;
  const S = L.scene;
  // popups flank the center ring, tagged so fast taps replace each other cleanly
  const line = PET_LINES[(pets - 1) % PET_LINES.length];
  popups = popups.filter((p) => !(p.kind === 'pet' && p.t > 0.16));
  const gx = pets % 2 ? vw * 0.2 : vw * 0.8;
  popups.push({ kind: 'pet', text: line, x: gx, y: L.scene.y + L.scene.h + 44 + (pets % 2) * 30, t: 0, dur: 0.62, color: '#fff8e2', stroke: '#a3550a', size: 21, vy: 26 });
  if (pets > 0 && pets % 4 === 0) {
    popups.push({ text: pick(['골골골~', '몽글몽글!', '쓰담쓰담!']), x: S.cx + rand(-40, 40), y: S.cy - S.h * 0.34, t: 0, dur: 0.7, color: '#ffe066', stroke: '#8a4300', size: 22, vy: 30, kind: null });
  }
  // hearts + wool puffs at the blanket
  spawnParticles('heart', S.cx + rand(-S.w * 0.22, S.w * 0.22), S.cy + S.h * 0.16, 3, { colors: PAL.heart, sMin: 7, sMax: 12, spMin: 30, spMax: 110, up: 120, g: 30, drag: 1.7, dMax: 0.95 });
  spawnParticles('puff', S.cx + rand(-S.w * 0.24, S.w * 0.24), S.cy + S.h * 0.24, 4, { colors: PAL.cream, sMin: 7, sMax: 13, spMin: 30, spMax: 130, up: 70, g: 120, drag: 1.8, dMax: 0.7 });
  spawnParticles('spark', S.cx, S.cy, 3, { colors: PAL.gold, sMin: 4, sMax: 8, spMin: 50, spMax: 160, up: 70, g: 90, dMax: 0.6 });
  sfx.pet(pets);
  shakeIt(1.8, 0.08);
  elPetPad.classList.remove('pat'); void elPetPad.offsetWidth; elPetPad.classList.add('pat');
  if (petProgress >= 100 && !petDrained) finishPet();
}
function finishPet() {
  if (petDrained) return;
  petDrained = true; petDrainedAt = petT;
  addScore(200, true);
  sfx.petChirp();
  popup('쓰담 대성공! +200', vw / 2, L.scene.cy - L.scene.h * 0.36, { color: '#ffe066', stroke: '#7a3a00', size: 26, dur: 1.1, vy: 30 });
  spawnParticles('heart', L.scene.cx, L.scene.cy, 16, { colors: PAL.heart, sMin: 8, sMax: 14, spMin: 80, spMax: 240, up: 110, g: 40, drag: 1.8, dMax: 1.1 });
  spawnParticles('spark', L.scene.cx, L.scene.cy, 14, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 90, spMax: 260, up: 70, g: 100, dMax: 0.9 });
}
function updatePet(dt) {
  petT += dt;
  if (petHolding && !petDrained) {
    petHoldTimer += dt;
    while (petHoldTimer >= PET_HOLD_STEP) { petHoldTimer -= PET_HOLD_STEP; pet(); if (petDrained) break; }
  }
  if (!petDrained) {
    const autoP = clamp(PET_AUTO * clamp(petT / PET_DUR, 0, 1), 0, 100);
    if (autoP > petProgress) applyPetProgress(clamp(Math.max(petFillVal, autoP), 0, 100));
  }
  // ambient hearts + wool fluff during the bonus
  if (Math.random() < dt * 5) {
    const S = L.scene;
    particles.push({
      kind: 'heart', x: S.cx + rand(-S.w * 0.3, S.w * 0.3), y: S.cy + rand(-S.h * 0.05, S.h * 0.25),
      vx: rand(-18, 18), vy: rand(-70, -34), g: -20, drag: 0.8, rot: rand(-0.3, 0.3), vr: rand(-1, 1),
      size: rand(6, 11), t: 0, dur: rand(0.8, 1.35), color: pick(PAL.heart),
    });
  }
  if (Math.random() < dt * 12) {
    particles.push({
      kind: 'puff', x: rand(24, vw - 24), y: L.laneTop - 10, vx: rand(-14, 14), vy: rand(60, 130), g: 60, drag: 0.4,
      rot: rand(-0.3, 0.3), vr: rand(-1, 1), size: rand(5, 10), t: 0, dur: rand(0.9, 1.3), color: pick(PAL.cream),
    });
  }
  if (petT >= PET_DUR || (petDrained && petT >= petDrainedAt + 0.55)) endPetBonus();
}
function endPetBonus() {
  playPhase = 'knead';
  purrCount++;
  addScore(300, true);
  if (petDrained) { snacks++; addScore(100, true); }
  sfx.bonus(); sfx.petChirp();
  popup(petDrained ? '회복 + 간식(츄르) 보너스! +300' : '회복 보너스! +300', vw / 2, L.scene.cy - L.scene.h * 0.38, { color: '#ffe066', stroke: '#7a3a00', size: 23, dur: 1.3, vy: 28 });
  const S = L.scene;
  spawnParticles('spark', S.cx, S.cy, 16, { colors: PAL.gold, sMin: 6, sMax: 12, spMin: 80, spMax: 260, up: 60, g: 100, dMax: 0.85 });
  spawnParticles('heart', S.cx, S.cy - 10, 8, { colors: PAL.heart, sMin: 8, sMax: 13, spMin: 60, spMax: 180, up: 100, g: 30, dMax: 1.0 });

  // reset gauge & escalate wave
  setPurr(0, false);
  wave = Math.min(WAVES.length, wave + 1);
  setWaveTag();
  if (wave >= WAVES.length) {
    elFxFever.classList.add('fever');
    elFeverTag.classList.remove('hidden');
    elFeverTag.innerHTML = '골골송 피버! <b>3단계</b>';
    sfx.fever();
    popup('3단계 · 골골송 피버!', S.cx, S.y + 20, { color: '#ffd83d', stroke: '#7a3200', size: 26, dur: 1.15, vy: 22 });
  } else {
    popup(`${wave}단계 · 신나는 꾹꾹!`, S.cx, S.y + 20, { color: '#fff0c2', stroke: '#8a4300', size: 24, dur: 1.1, vy: 22 });
  }

  elPetWrap.classList.add('hidden');
  elPads.classList.remove('hidden');
  elPurrPanel.classList.remove('pet-mode');
  elFxGlow.classList.remove('pet');
  elFeverTag.classList.toggle('hidden', wave < WAVES.length);
  resetPetUI();
  clearPointers();

  // restart Phase A smoothly on the new wave
  resetScheduler();   // resets rhythmT, nextBlockT, beatTickT and beatDur for the new wave
  hitFrame = { part: 'base', t: 0, big: false };
  scheduleNotes();
}

// ---------------------------------------------------------------- update
function updatePlay(dt) {
  timeLeft -= dt;
  const remain = Math.max(0, timeLeft);
  elTime.textContent = remain.toFixed(1);
  elTimeBar.style.width = (remain / ROUND_TIME * 100).toFixed(2) + '%';
  elTimeBar.classList.toggle('low', remain <= 5);
  if (remain <= 5 && elFinTag.classList.contains('hidden')) {
    elFinTag.classList.remove('hidden');
    if (playPhase === 'knead') popup('마지막 5초!', vw / 2, L.scene.y + 24, { color: '#ffe066', stroke: '#7a3a00', size: 24, dur: 1.0, vy: 20 });
  }
  if (remain <= 0) { endRound(); return; }

  if (playPhase === 'knead') updateKnead(dt);
  else updatePet(dt);
}

function updateFX(dt) {
  if (burstT < 1) burstT += dt;
  if (splashT < 1) splashT += dt;
  if (hitFrame.t > 0) hitFrame.t = Math.max(0, hitFrame.t - dt);
  if (squashT > 0) { squashT -= dt; if (squashT <= 0) { squash = 0; squashT = 0; } }
  laneFlash[0] = Math.max(0, laneFlash[0] - dt * 4.5);
  laneFlash[1] = Math.max(0, laneFlash[1] - dt * 4.5);
  if (holdKick > 0) holdKick = Math.max(0, holdKick - dt * 5.5);
  if (petKick > 0) petKick = Math.max(0, petKick - dt * 5.5);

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
  if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) { shakeT = 0; shakeDur = 0; shakeMag = 0; } }
  updateAmbient(dt);
}

// ---------------------------------------------------------------- ambient life
function newAmbient(anywhere) {
  const kind = Math.random() < 0.62 ? 'petal' : 'mote';
  return {
    kind,
    x: anywhere ? rand(0, 1) : rand(-0.05, 0.45),
    y: anywhere ? rand(0, 1) : rand(0.1, 0.4),
    vx: rand(0.012, 0.03), vy: rand(0.01, 0.024),
    rot: rand(0, 6), vr: rand(-1.4, 1.4), size: kind === 'petal' ? rand(3.5, 6.5) : rand(2, 4),
    ph: rand(0, 6), color: kind === 'petal' ? pick(PAL.petal) : '#fff6dc', tw: rand(0.6, 1.4),
  };
}
function makeAmbient() {
  ambient = [];
  for (let i = 0; i < 9; i++) ambient.push(newAmbient(true));
}
function updateAmbient(dt) {
  for (let i = 0; i < ambient.length; i++) {
    const a = ambient[i];
    a.x += a.vx * dt + Math.sin(time * 1.2 + a.ph) * 0.006 * dt;
    a.y += a.vy * dt;
    a.rot += a.vr * dt;
    if (a.x > 1.08 || a.y > 1.02) ambient[i] = newAmbient(false);
  }
}

// ---------------------------------------------------------------- drawing helpers
function roundRectPath(c, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}
function drawPawShape(c, x, y, size, rot, color, alpha) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath(); c.ellipse(0, size * 0.2, size * 0.4, size * 0.33, 0, 0, Math.PI * 2); c.fill();
  const toes = [[-0.44, -0.08, -0.35], [-0.16, -0.4, -0.12], [0.16, -0.4, 0.12], [0.44, -0.08, 0.35]];
  for (const [dx, dy, rr] of toes) {
    c.beginPath(); c.ellipse(dx * size, dy * size, size * 0.15, size * 0.2, rr, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function drawHeartShape(c, x, y, s, rot, alpha, color) {
  c.save();
  c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0.42);
  c.bezierCurveTo(-0.95, -0.28, -0.5, -1.05, 0, -0.46);
  c.bezierCurveTo(0.5, -1.05, 0.95, -0.28, 0, 0.42);
  c.fill();
  c.restore();
}
function drawSparkShape(c, x, y, r, rot, alpha, color) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = alpha; c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.36;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- drawing
function drawBg() {
  const bg = IMG.bg;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const s = Math.max(vw / bg.naturalWidth, vh / bg.naturalHeight);
    const dw = bg.naturalWidth * s, dh = bg.naturalHeight * s;
    ctx.drawImage(bg, (vw - dw) / 2, (vh - dh) / 2, dw, dh);
  }
  // soft warm vignette
  const g = ctx.createRadialGradient(vw / 2, vh * 0.36, vw * 0.2, vw / 2, vh * 0.42, vh * 0.72);
  g.addColorStop(0, 'rgba(255,248,230,0)');
  g.addColorStop(1, 'rgba(150,95,50,.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vw, vh);
}
function drawAmbient() {
  for (const a of ambient) {
    const px = a.x * vw, py = a.y * vh;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(a.rot);
    if (a.kind === 'petal') {
      ctx.globalAlpha = 0.78; ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(0, 0, a.size, a.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const k = 0.5 + 0.5 * Math.sin(time * a.tw * 2 + a.ph);
      ctx.globalAlpha = 0.2 + 0.5 * k; ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.arc(0, 0, a.size * (0.7 + k * 0.4), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function currentFramePart() {
  if (state === 'title' || state === 'result') return 'base';
  if (activeHold) return activeHold.lane === 0 ? 'L' : 'R';
  if (hitFrame.t > 0) return hitFrame.part;
  return 'base';
}
function frameImage() {
  const part = currentFramePart();
  const im = IMG[frameKey(breed, part)];
  if (im && im.complete && im.naturalWidth > 0) return im;
  const base = IMG[frameKey(breed, 'base')];
  return base && base.complete && base.naturalWidth > 0 ? base : null;
}

function drawScene() {
  const S = L.scene;
  const img = frameImage();
  if (!img) return;
  const petting = playPhase === 'pet' && state === 'play';
  const fever = state === 'play' && wave >= WAVES.length && playPhase === 'knead';
  const holding = !!activeHold && state === 'play';

  // golden cozy glow behind card
  const glowK = petting ? (0.62 + 0.22 * Math.sin(time * 6) + petKick * 0.25) : fever ? 0.3 : holding ? 0.24 : state === 'title' ? 0.28 : 0.12;
  const glowR = S.w * 0.86;
  const gg = ctx.createRadialGradient(S.cx, S.cy, S.w * 0.2, S.cx, S.cy, glowR);
  if (petting) {
    gg.addColorStop(0, `rgba(255,226,140,${0.62 * glowK})`);
    gg.addColorStop(0.55, `rgba(255,190,70,${0.34 * glowK})`);
    gg.addColorStop(1, 'rgba(255,180,60,0)');
  } else {
    gg.addColorStop(0, `rgba(255,236,200,${0.5 * glowK})`);
    gg.addColorStop(1, 'rgba(255,220,170,0)');
  }
  ctx.save();
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.arc(S.cx, S.cy, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // squash & bob transform
  let sx = 1, sy = 1, ox = 0, oy = 0, rot = 0;
  if (squashT > 0) {
    const k = squashT / 0.26;
    const amt = squash * Math.max(0, k);
    sx *= 1 + 0.05 * amt; sy *= 1 - 0.045 * amt;
    ox += (squashDir || 0) * 7 * amt;
    oy += 5 * amt;
  }
  if (holding) {
    const bob = Math.sin(time * 11) * 2.2;
    oy += bob;
    sy *= 1 - 0.03 * (0.6 + 0.4 * Math.sin(time * 11)) - holdKick * 0.02;
    sx *= 1 + 0.024 * (0.6 + 0.4 * Math.sin(time * 11)) + holdKick * 0.02;
    rot = (activeHold.lane === 0 ? -1 : 1) * 0.008;
  } else if (petting) {
    const bob = Math.sin(time * 10.5) * 2.6 + petKick * 5.5;
    oy += bob;
    sy *= 1 + 0.02 * Math.sin(time * 10.5) + petKick * 0.04;
    sx *= 1 - 0.016 * Math.sin(time * 10.5) - petKick * 0.03;
    rot = Math.sin(time * 5.2) * 0.008;
  } else if (state === 'title') {
    sy *= 1 + Math.sin(time * 2.2) * 0.012;
    sx *= 1 - Math.sin(time * 2.2) * 0.006;
  }

  ctx.save();
  ctx.translate(S.cx + ox, S.cy + oy);
  ctx.rotate(rot);
  ctx.scale(sx, sy);
  const hw = S.w / 2, hh = S.h / 2;

  // drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(90,50,20,.42)';
  ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  roundRectPath(ctx, -hw - 5, -hh - 5, S.w + 10, S.h + 10, 30);
  ctx.fillStyle = '#fff7e6';
  ctx.fill();
  ctx.restore();

  // frame border
  roundRectPath(ctx, -hw - 5, -hh - 5, S.w + 10, S.h + 10, 30);
  ctx.lineWidth = 3.5; ctx.strokeStyle = petting ? '#e8a53a' : holding ? '#b388eb' : '#d2a066';
  ctx.stroke();

  // clipped watercolor scene
  ctx.save();
  roundRectPath(ctx, -hw, -hh, S.w, S.h, 24);
  ctx.clip();
  const zoom = 1.06;
  ctx.drawImage(img, -hw * zoom, -hh * zoom, S.w * zoom, S.h * zoom);

  // knead side-flash
  for (let lane = 0; lane < 2; lane++) {
    if (laneFlash[lane] > 0) {
      const k = laneFlash[lane];
      const fx = lane === 0 ? -hw * 0.55 : hw * 0.55;
      const fg = ctx.createRadialGradient(fx, hh * 0.35, 8, fx, hh * 0.35, S.w * 0.62);
      const c = lane === 0 ? '255,140,180' : '255,175,100';
      fg.addColorStop(0, `rgba(${c},${0.45 * k})`);
      fg.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = fg;
      ctx.fillRect(-hw, -hh, S.w, S.h);
    }
  }
  // hold lilac wash
  if (holding) {
    const k = 0.14 + 0.05 * Math.sin(time * 8) + holdKick * 0.08;
    const wg = ctx.createLinearGradient(0, -hh, 0, hh);
    wg.addColorStop(0, `rgba(200,170,255,${k})`);
    wg.addColorStop(0.5, `rgba(210,170,250,${k * 0.3})`);
    wg.addColorStop(1, `rgba(180,130,240,${k * 0.8})`);
    ctx.fillStyle = wg;
    ctx.fillRect(-hw, -hh, S.w, S.h);
  }
  // petting warm honey wash overlay
  if (petting) {
    const k = 0.16 + 0.05 * Math.sin(time * 5) + petKick * 0.1;
    const wg = ctx.createLinearGradient(0, -hh, 0, hh);
    wg.addColorStop(0, `rgba(255,224,130,${k})`);
    wg.addColorStop(0.55, `rgba(255,200,90,${k * 0.35})`);
    wg.addColorStop(1, `rgba(255,180,70,${k * 0.8})`);
    ctx.fillStyle = wg;
    ctx.fillRect(-hw, -hh, S.w, S.h);
  }
  // inner vignette
  ctx.save();
  const vg = ctx.createRadialGradient(0, 0, S.w * 0.34, 0, 0, S.w * 0.72);
  vg.addColorStop(0, 'rgba(120,70,30,0)');
  vg.addColorStop(1, 'rgba(120,70,30,.2)');
  ctx.fillStyle = vg;
  ctx.fillRect(-hw, -hh, S.w, S.h);
  ctx.restore();
  ctx.restore(); // clip

  // washi tape corners for storybook feel
  ctx.save();
  ctx.globalAlpha = 0.9;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * (hw - 6), -hh - 2);
    ctx.rotate(side * -0.62);
    ctx.fillStyle = side < 0 ? 'rgba(255,190,205,.85)' : 'rgba(255,216,150,.85)';
    ctx.fillRect(-19, -6, 38, 12);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1;
    ctx.strokeRect(-19, -6, 38, 12);
    ctx.restore();
  }
  ctx.restore();

  ctx.restore(); // transform

  // burst ring (골골송 폭발!)
  if (burstT < 0.62 && state === 'play') {
    const k = clamp(burstT / 0.62, 0, 1);
    ctx.save();
    ctx.translate(S.cx, S.cy);
    const r = lerp(S.w * 0.12, S.w * 0.85, easeOutCubic(k));
    ctx.globalAlpha = (1 - k) * 0.95;
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = lerp(16, 2, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,80,.9)'; ctx.lineWidth = lerp(9, 1, k);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.strokeStyle = '#fff8d8'; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      const r0 = lerp(S.w * 0.18, S.w * 0.52, k), r1 = r0 + lerp(26, 6, k);
      ctx.lineWidth = lerp(7, 2, k);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawHitZones() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  for (let lane = 0; lane < 2; lane++) {
    const col = LANE_COL[lane];
    const x = L.laneX[lane];
    const lg = ctx.createLinearGradient(0, L.laneTop, 0, L.hitY);
    lg.addColorStop(0, 'rgba(255,250,238,0.03)');
    lg.addColorStop(0.6, hexA(col.light, 0.30));
    lg.addColorStop(1, hexA(col.light, 0.55));
    ctx.save();
    const lw = 74 * sfv;
    roundRectPath(ctx, x - lw / 2, L.laneTop - 10, lw, L.hitY - L.laneTop + 14, 26);
    ctx.fillStyle = lg;
    ctx.fill();
    ctx.setLineDash([7 * sfv, 9 * sfv]);
    ctx.strokeStyle = hexA(col.main, 0.45); ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(x, L.laneTop + 6); ctx.lineTo(x, L.hitY - 30); ctx.stroke();
    ctx.restore();

    // hit target paw medallion
    const fl = Math.max(laneFlash[lane], activeHold && activeHold.lane === lane ? 0.55 + 0.35 * Math.sin(time * 11) : 0);
    const R = (36 + fl * 8) * sfv;
    ctx.save();
    ctx.translate(x, L.hitY);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, R * 1.9);
    g.addColorStop(0, hexA(col.light, 0.6 + fl * 0.35));
    g.addColorStop(0.55, hexA(col.main, 0.32 + fl * 0.35));
    g.addColorStop(1, hexA(col.main, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,250,240,${0.5 + Math.min(1, fl) * 0.35})`;
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = fl > 0.05 ? '#ffffff' : hexA(col.main, 0.9);
    ctx.stroke();
    // pulse ring when a note is near
    const near = laneHasNearNote(lane);
    if (near.note && !near.note.judged && Math.abs(near.note.hitT - rhythmT) < GOOD_WIN) {
      const k = 1 - Math.abs(near.note.hitT - rhythmT) / GOOD_WIN;
      ctx.beginPath(); ctx.arc(0, 0, R + 4 + k * 10, 0, Math.PI * 2);
      ctx.strokeStyle = hexA('#ffffff', 0.5 + k * 0.5); ctx.lineWidth = 3 + k * 2;
      ctx.stroke();
    }
    drawPawShape(ctx, 0, 0, 40 * sfv, 0, col.deep, 0.72 + Math.min(1, fl) * 0.28);
    ctx.restore();

    if (fl > 0.02) {
      const k = 1 - Math.min(1, fl);
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl) * 0.9;
      ctx.strokeStyle = col.main; ctx.lineWidth = 5 * Math.min(1, fl) + 1;
      ctx.beginPath(); ctx.arc(x, L.hitY, R + 6 + k * 30, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
}
function laneHasNearNote(lane) {
  let best = null, bestDt = 1e9;
  for (const n of notes) {
    if (n.judged || n.kind === 'dual') continue;
    if (n.lane !== lane) continue;
    const dt = Math.abs(n.hitT - rhythmT);
    if (dt < bestDt) { best = n; bestDt = dt; }
  }
  if (activeHold && activeHold.lane === lane) {
    return { note: activeHold.note, dt: 0 };
  }
  return { note: best, dt: bestDt };
}

// jelly note body (shared by single / dual / hold heads)
function drawJelly(x, y, r, col, golden, seed, nearK, sfv) {
  ctx.save();
  ctx.translate(x, y);
  const glowR = r * (golden ? 2.1 : 1.65);
  const glow = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, glowR);
  glow.addColorStop(0, hexA(col.light, golden ? 0.95 : 0.6 + nearK * 0.3));
  glow.addColorStop(0.5, hexA(col.main, golden ? 0.5 : 0.24 + nearK * 0.2));
  glow.addColorStop(1, hexA(col.main, 0));
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();

  if (golden) {
    ctx.save();
    ctx.rotate(time * 1.4 + seed);
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#fff3b0';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, -r * 1.72); ctx.lineTo(r * 0.16, -r * 1.32); ctx.lineTo(-r * 0.16, -r * 1.32); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  const wob = 1 + Math.sin(time * 9 + seed) * 0.025;
  ctx.save();
  ctx.scale(wob, 2 - wob);
  const body = ctx.createRadialGradient(-r * 0.3, -r * 0.38, r * 0.12, 0, 0, r * 1.05);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.32, col.light);
  body.addColorStop(0.78, col.main);
  body.addColorStop(1, col.deep);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.92)';
  ctx.stroke();
  ctx.globalAlpha = 0.75; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.3, r * 0.17, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  drawPawShape(ctx, 0, 0, r * 1.02, 0, '#ffffff', 0.88);
  ctx.restore();

  if (golden) {
    drawSparkShape(ctx, r * 0.85, -r * 0.78, 8 * sfv * (0.7 + 0.3 * Math.sin(time * 10 + seed)), time * 2, 0.95, '#fff7c2');
    drawSparkShape(ctx, -r * 0.8, r * 0.62, 6 * sfv * (0.7 + 0.3 * Math.cos(time * 9 + seed)), -time, 0.9, '#ffffff');
  }
  ctx.restore();
}

function drawDualNote(n, y, sfv) {
  const R = 27 * sfv;
  const dt = n.hitT - rhythmT;
  const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
  const appear = 1 - clamp((y - L.laneTop) / 70, 0, 1);
  const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;
  const r = R * pop * (1 + nearK * 0.08);
  const x0 = L.laneX[0], x1 = L.laneX[1];

  // glowing golden bridge linking both lanes
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,190,60,.95)'; ctx.shadowBlur = 18;
  ctx.strokeStyle = 'rgba(255,196,60,.95)'; ctx.lineWidth = 11 * sfv;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.shadowBlur = 8;
  ctx.strokeStyle = '#fff7cc'; ctx.lineWidth = 4 * sfv;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.restore();
  // pulsing heart at the bridge centre
  const hs = (11 + nearK * 3) * sfv * (0.9 + 0.1 * Math.sin(time * 8));
  drawHeartShape(ctx, vw / 2, y - 1 * sfv, hs, 0, 0.95, '#ff7f9f');

  drawJelly(x0, y, r, GOLD, true, n.seed, nearK, sfv);
  drawJelly(x1, y, r, GOLD, true, n.seed + 1.7, nearK, sfv);

  // ring marker on an already-pushed side
  for (let lane = 0; lane < 2; lane++) {
    if (!n.pushed[lane]) continue;
    ctx.save();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * sfv;
    ctx.beginPath(); ctx.arc(L.laneX[lane], y, r + 5 * sfv, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawHoldNote(n, yHead, sfv) {
  const sp = noteSpeed();
  const yTailRaw = L.hitY - (n.hitT + n.holdDur - rhythmT) * sp;
  const x = L.laneX[n.lane];
  const rw = 30 * sfv;
  const top = Math.max(L.laneTop - 16, yTailRaw);
  const bot = Math.min(L.hitY + 30, yHead);
  if (bot - top < 2 && yHead < L.laneTop - 60) return;
  const col = LILAC;
  const dt = n.hitT - rhythmT;
  const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
  const appear = 1 - clamp((yHead - L.laneTop) / 70, 0, 1);
  const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;

  // glowing stretched jelly ribbon
  ctx.save();
  ctx.shadowColor = 'rgba(170,120,240,.85)'; ctx.shadowBlur = 16;
  const grad = ctx.createLinearGradient(0, top, 0, Math.max(bot, top + 20));
  grad.addColorStop(0, hexA(col.light, 0.60));
  grad.addColorStop(0.55, hexA(col.main, 0.86));
  grad.addColorStop(1, hexA(col.light, 0.95));
  roundRectPath(ctx, x - rw / 2, top, rw, Math.max(10, bot - top), rw / 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.stroke();
  ctx.shadowBlur = 0;

  // animated moving stripes inside the ribbon
  ctx.save();
  roundRectPath(ctx, x - rw / 2, top, rw, Math.max(10, bot - top), rw / 2);
  ctx.clip();
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3 * sfv; ctx.lineCap = 'round';
  const off = (time * 90) % 26;
  for (let yy = top - 26 + off; yy < bot + 30; yy += 26) {
    ctx.beginPath(); ctx.moveTo(x - rw / 2 + 4, yy + 10); ctx.lineTo(x + rw / 2 - 4, yy - 4); ctx.stroke();
  }
  ctx.restore();

  // tail cap sparkle (only once the tail has entered the lane)
  if (yTailRaw >= L.laneTop - 16) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, yTailRaw, rw * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSparkShape(ctx, x, yTailRaw, 9 * sfv * (0.8 + 0.2 * Math.sin(time * 9 + n.seed)), time * 1.5, 0.95, '#fff3b0');
  }
  ctx.restore();

  // lilac jelly head with paw print
  if (yHead > L.laneTop - 70) {
    const r = 27 * sfv * pop * (1 + nearK * 0.08);
    drawJelly(x, yHead, r, col, false, n.seed, nearK, sfv);
  }
}

function drawActiveHold() {
  if (!activeHold || state !== 'play') return;
  const h = activeHold;
  const sfv = sf();
  const sp = noteSpeed();
  const x = L.laneX[h.lane];
  const rw = 32 * sfv;
  const yTailRaw = L.hitY - Math.max(0, h.endT - rhythmT) * sp;
  const yTail = Math.max(L.laneTop - 2, yTailRaw);
  const col = LILAC;
  const pulse = 0.5 + 0.5 * Math.sin(time * 14);
  const bot = L.hitY + 12;

  ctx.save();
  ctx.beginPath(); ctx.rect(0, L.laneTop - 4, vw, (L.hitY + 110) - (L.laneTop - 4)); ctx.clip();

  // pulsing purr arcs around the pressed paw
  for (let i = 0; i < 3; i++) {
    const k = ((time * 1.4 + i / 3) % 1);
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.5;
    ctx.strokeStyle = '#e6d2ff'; ctx.lineWidth = 3.5 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(x, L.hitY, 34 * sfv + k * 52, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // lilac jelly cushion pressed at the hit line (ribbon is drawn on top of it)
  const rr = (30 + pulse * 2.5) * sfv;
  drawJelly(x, L.hitY, rr, col, false, 1.3, 0.7, sfv);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4 * sfv;
  ctx.beginPath(); ctx.arc(x, L.hitY, rr + 5 * sfv, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // glowing stretched jelly ribbon pressing down into the hit line (drawn over the cushion)
  ctx.save();
  ctx.shadowColor = 'rgba(180,130,250,.95)'; ctx.shadowBlur = 18 + pulse * 10;
  const grad = ctx.createLinearGradient(0, yTail, 0, bot);
  grad.addColorStop(0, hexA(col.light, 0.80));
  grad.addColorStop(0.45, hexA(col.main, 0.95));
  grad.addColorStop(1, hexA(col.main, 1));
  roundRectPath(ctx, x - rw / 2, yTail, rw, Math.max(14, bot - yTail), rw / 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3.5 * sfv; ctx.strokeStyle = 'rgba(255,255,255,.96)'; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.save();
  roundRectPath(ctx, x - rw / 2, yTail, rw, Math.max(14, bot - yTail), rw / 2);
  ctx.clip();
  ctx.globalAlpha = 0.55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5 * sfv; ctx.lineCap = 'round';
  const off = (time * 140) % 26;
  for (let yy = yTail - 26 + off; yy < bot + 30; yy += 26) {
    ctx.beginPath(); ctx.moveTo(x - rw / 2 + 3, yy + 12); ctx.lineTo(x + rw / 2 - 3, yy - 4); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // tail cap sparkle (once the tail is inside the lane)
  if (yTailRaw >= L.laneTop - 2) {
    ctx.save(); ctx.globalAlpha = 0.96; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, yTailRaw, rw * 0.42, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    drawSparkShape(ctx, x, yTailRaw, 9 * sfv * (0.8 + 0.2 * Math.sin(time * 9)), time * 1.5, 0.95, '#fff3b0');
  }

  ctx.restore();
}

function drawNotes() {
  if (state !== 'play' || playPhase !== 'knead') return;
  const sfv = sf();
  const list = notes.filter((n) => !n.judged).map((n) => ({ n, y: noteY(n) })).sort((a, b) => a.y - b.y);
  // notes emerge cleanly from the top edge of the lane (below the scene card)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, L.laneTop - 4, vw, vh - (L.laneTop - 4));
  ctx.clip();
  // hold ribbons first (behind singles/duals)
  for (const { n, y } of list) {
    if (n.kind !== 'hold') continue;
    if (y < L.laneTop - 24 || y > L.hitY + 46) continue;
    drawHoldNote(n, y, sfv);
  }
  const R = 28 * sfv;
  for (const { n, y } of list) {
    if (n.kind === 'hold') continue;
    if (y < L.laneTop - 20 || y > L.hitY + 40) continue;
    if (n.kind === 'dual') { drawDualNote(n, y, sfv); continue; }
    const col = n.golden ? GOLD : LANE_COL[n.lane];
    const appear = 1 - clamp((y - L.laneTop) / 70, 0, 1);
    const pop = appear > 0 ? lerp(0.75, 1, easeOutCubic(appear)) : 1;
    const dt = n.hitT - rhythmT;
    const nearK = clamp(1 - Math.abs(dt) / GOOD_WIN, 0, 1);
    const r = R * pop * (1 + nearK * 0.08);
    drawJelly(L.laneX[n.lane], y, r, col, n.golden, n.seed, nearK, sfv);
  }
  ctx.restore();
}

function drawPetPadFX() {
  if (state !== 'play' || playPhase !== 'pet') return;
  // little heart & wool puff fountain above the petting pad
  const cx = vw / 2;
  const topY = L.padTop - 2;
  ctx.save();
  const g = ctx.createRadialGradient(cx, topY, 8, cx, topY, 130);
  g.addColorStop(0, 'rgba(255,246,205,.75)');
  g.addColorStop(0.5, 'rgba(255,215,120,.32)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, topY, 150, 60, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const k = ((time * 0.9 + i * 0.19) % 1);
    const dx = Math.sin(i * 2.3 + time * 1.6) * 70;
    const yy = topY - Math.sin(Math.PI * k) * (34 + (i % 3) * 12);
    const a = Math.sin(Math.PI * k) * 0.85;
    if (i % 2 === 0) drawHeartShape(ctx, cx + dx, yy, 7 * sf(), i * 0.4, a, '#ff8fb1');
    else drawSparkShape(ctx, cx + dx, yy, 7 * sf(), i * 0.4, a, '#fff3b0');
  }
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    const k = p.t / p.dur;
    const a = 1 - clamp((k - 0.62) / 0.38, 0, 1);
    ctx.save();
    if (p.kind === 'paw') {
      drawPawShape(ctx, p.x, p.y, p.size * (1 + k * 0.4), p.rot, p.color, a * 0.95);
    } else if (p.kind === 'heart') {
      drawHeartShape(ctx, p.x, p.y, p.size * 0.62, p.rot, a * 0.95, p.color);
    } else if (p.kind === 'spark') {
      drawSparkShape(ctx, p.x, p.y, p.size * (1 + k * 0.3), p.rot, a, p.color);
    } else if (p.kind === 'puff') {
      ctx.globalAlpha = a * 0.72; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + k * 0.9), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'petal') {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = a; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
function drawPopups() {
  for (const p of popups) {
    const k = p.t / p.dur;
    const y = p.y - easeOutCubic(k) * p.vy;
    const scale = k < 0.16 ? easeOutBack(clamp(k / 0.16, 0, 1)) : 1;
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
  if (state !== 'title') {
    drawHitZones();
    drawScene();
    drawNotes();
    drawActiveHold();
    drawPetPadFX();
  }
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
  if (!ready) return;

  if (state === 'play' && hitstop > 0) {
    hitstop -= dt;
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
const padPointers = [new Set(), new Set()];
function padPress(lane, pid) {
  if (state !== 'play' || playPhase !== 'knead') return;
  if (padPointers[lane].has(pid)) return;
  padPointers[lane].add(pid);
  const pad = lane === 0 ? elPadL : elPadR;
  pad.classList.add('pressed');
  tapPad(lane);
}
function padRelease(lane, pid) {
  if (!padPointers[lane].has(pid)) return;
  padPointers[lane].delete(pid);
  if (padPointers[lane].size === 0) {
    const pad = lane === 0 ? elPadL : elPadR;
    pad.classList.remove('pressed');
    if (activeHold && activeHold.lane === lane) {
      if (rhythmT >= activeHold.endT - HOLD_RELEASE_GRACE) completeHold();
      else breakHold();
    }
  }
}
function bindPad(el, lane) {
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    initAudio(); resumeAudio();
    try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    padPress(lane, ev.pointerId);
  }, { passive: false });
  el.addEventListener('pointerup', (ev) => { ev.preventDefault(); padRelease(lane, ev.pointerId); }, { passive: false });
  el.addEventListener('pointercancel', (ev) => { padRelease(lane, ev.pointerId); }, { passive: false });
  el.addEventListener('lostpointercapture', (ev) => { padRelease(lane, ev.pointerId); });
  el.addEventListener('click', (ev) => ev.preventDefault());
  el.addEventListener('contextmenu', (ev) => ev.preventDefault());
}
bindPad(elPadL, 0);
bindPad(elPadR, 1);
winOn('pointerup', (ev) => { padRelease(0, ev.pointerId); padRelease(1, ev.pointerId); });
winOn('pointercancel', (ev) => { padRelease(0, ev.pointerId); padRelease(1, ev.pointerId); });

// Phase B 쓰담쓰담 pad
elPetPad.addEventListener('pointerdown', (ev) => {
  ev.preventDefault(); ev.stopPropagation();
  if (state !== 'play' || playPhase !== 'pet') return;
  initAudio(); resumeAudio();
  try { elPetPad.setPointerCapture(ev.pointerId); } catch (e) {}
  petPointers.add(ev.pointerId);
  elPetPad.classList.add('pressed');
  petHolding = true; petHoldTimer = 0;
  pet();
}, { passive: false });
function releasePet(ev) {
  if (ev && ev.pointerId !== undefined) {
    petPointers.delete(ev.pointerId);
    if (petPointers.size > 0) return;
  }
  petHolding = false;
  elPetPad.classList.remove('pressed');
}
elPetPad.addEventListener('pointerup', (ev) => { if (ev.cancelable) ev.preventDefault(); releasePet(ev); }, { passive: false });
elPetPad.addEventListener('pointercancel', releasePet, { passive: false });
elPetPad.addEventListener('lostpointercapture', (ev) => { releasePet(ev); });
elPetPad.addEventListener('click', (ev) => ev.preventDefault());
elPetPad.addEventListener('contextmenu', (ev) => ev.preventDefault());
winOn('pointerup', (ev) => { if (playPhase !== 'pet') return; releasePet(ev); });
winOn('pointercancel', (ev) => { if (playPhase !== 'pet') return; releasePet(ev); });
winOn('blur', () => {
  petPointers.clear(); elPetPad.classList.remove('pressed'); petHolding = false;
});

// keyboard (desktop convenience): A/← 왼발, D/→ 오른발, Space 쓰담쓰담
winOn('keydown', (ev) => {
  if (ev.repeat) return;
  if (state !== 'play') return;
  if (playPhase === 'knead') {
    if (ev.key === 'a' || ev.key === 'A' || ev.key === 'ArrowLeft') { ev.preventDefault(); padPress(0, 'kbL'); }
    else if (ev.key === 'd' || ev.key === 'D' || ev.key === 'ArrowRight') { ev.preventDefault(); padPress(1, 'kbR'); }
  } else if (playPhase === 'pet') {
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); pet(); }
  }
});
winOn('keyup', (ev) => {
  if (ev.key === 'a' || ev.key === 'A' || ev.key === 'ArrowLeft') padRelease(0, 'kbL');
  else if (ev.key === 'd' || ev.key === 'D' || ev.key === 'ArrowRight') padRelease(1, 'kbR');
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function bindUI() {
  elStartBtn.addEventListener('click', () => { if (!ready) return; initAudio(); resumeAudio(); sfx.ui(); startCountdown(); });
  // v4.2 — 결과 확인 → mctx.done (골골송 횟수·층르 보너스 포함)
  elConfirmBtn.addEventListener('click', () => {
    if (state !== 'result') return;
    const rank = lastRank || { key: 'D', title: '담요 구경 냥이' };
    finishGame({
      score: Math.max(0, Math.round(score)),
      grade: rank.key,
      gradeTitle: rank.title,
      bonus: { maxCombo, purrCount, snacks, churuGranted: Math.min(CHURU_CAP_V42, snacks), perfects, goods, misses },
      stats: { bond: 1, stamina: 1 },
    });
  });
}

// ---------------------------------------------------------------- boot
function onAssetsReady() {
  ready = true;
  buildStartUI();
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
  winOn('resize', () => { resize(); });
  winOn('orientationchange', () => later(() => { resize(); }, 120));
  docOn('pointerdown', () => { initAudio(); resumeAudio(); }, { passive: true });
  raf(frame);
}

// ---------------------------------------------------------------- QA / debug hook
const debugApi = {
  get ready() { return ready; },
  get assetsOk() { return assetsOk; },
  get state() { return state; },
  get playPhase() { return playPhase; },
  get breed() { return breed; },
  get score() { return Math.round(score); },
  get combo() { return combo; },
  get maxCombo() { return maxCombo; },
  get wave() { return wave; },
  get timeLeft() { return timeLeft; },
  get purr() { return purr; },
  get purrCount() { return purrCount; },
  get snacks() { return snacks; },
  get perfects() { return perfects; },
  get goods() { return goods; },
  get misses() { return misses; },
  get rhythmT() { return rhythmT; },
  get beatDur() { return wcfg().beat; },
  get petT() { return petT; },
  get petProgress() { return petProgress; },
  get pets() { return pets; },
  get petHolding() { return petHolding; },
  get petDrained() { return petDrained; },
  get holding() { return !!activeHold; },
  get holdTicks() { return activeHold ? activeHold.ticks : 0; },
  get holdRemain() { return activeHold ? activeHold.endT - rhythmT : 0; },
  get frame() { return currentFramePart(); },
  get hitY() { return L.hitY; },
  get laneTop() { return L.laneTop; },
  get laneX() { return [L.laneX[0], L.laneX[1]]; },
  get sceneRect() { const S = L.scene; return { x: S.x, y: S.y, w: S.w, h: S.h, cx: S.cx, cy: S.cy }; },
  get padRect() { const r = elPadL.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get padRRect() { const r = elPadR.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get petPadRect() { const r = elPetPad.getBoundingClientRect(); const s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; },
  get stageRect() { const r = stage.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; },
  get notes() {
    return notes.filter((n) => !n.judged).map((n) => ({
      id: n.id, kind: n.kind, lane: n.lane, y: noteY(n), hitT: n.hitT, golden: n.golden,
      dt: n.hitT - rhythmT, span: n.span, holdDur: n.holdDur,
      pushed: n.pushed.slice(), yTail: n.kind === 'hold' ? L.hitY - (n.hitT + n.holdDur - rhythmT) * noteSpeed() : null,
    }));
  },
  get judgeLog() { return lastJudgeLog.slice(); },
  get lastJudge() { return lastJudgeLog.length ? lastJudgeLog[lastJudgeLog.length - 1] : null; },
  get popupsText() { return popups.map((p) => p.text); },
  get imageStats() {
    const out = {};
    Object.keys(IMG).forEach((k) => { out[k] = IMG[k].naturalWidth || 0; });
    return out;
  },
  start() { startCountdown(); },
  tapPad(lane) { tapPad(lane); },
  press(lane, pid) { padPress(lane, pid === undefined ? (lane === 0 ? 'dbgL' : 'dbgR') : pid); },
  release(lane, pid) { padRelease(lane, pid === undefined ? (lane === 0 ? 'dbgL' : 'dbgR') : pid); },
  debugSpawn(kind, lane = 0, lead = 0.55, spanBeats = 1.5, goldenArg = false) {
    if (state !== 'play' || playPhase !== 'knead') return false;
    const beat = beatDur;
    notes.push({
      id: nextNoteId++, kind,
      lane: kind === 'dual' ? -1 : (lane ? 1 : 0),
      hitT: rhythmT + lead,
      span: kind === 'hold' ? spanBeats : 0,
      holdDur: kind === 'hold' ? spanBeats * beat : 0,
      golden: kind === 'dual' ? true : (kind === 'single' && !!goldenArg),
      judged: false, result: null, seed: Math.random() * 10,
      pushed: [false, false], pushQ: [null, null],
    });
    return true;
  },
  debugFillPurr(v) {
    if (state === 'play' && playPhase === 'knead') { setPurr(v, true); maybeStartPet(); return true; }
    return false;
  },
  debugSetAuto(v) {
    autoSchedule = !!v;
    if (autoSchedule && state === 'play' && playPhase === 'knead') { resetScheduler(); scheduleNotes(); }
    return autoSchedule;
  },
  debugSetTime(t) { if (state === 'play') timeLeft = Math.max(0.05, t); },
  debugClear() { notes = []; return true; },
  debugEndPet() { if (state === 'play' && playPhase === 'pet') endPetBonus(); },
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
  try { (window.__v42Games = window.__v42Games || {})['blanket_knead'] = debugApi; window['__blanket'] = debugApi; } catch (e) {}
  return unmount;
}

export default { mount };
