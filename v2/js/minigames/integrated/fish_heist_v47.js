// 〈길냥이 메이커〉 v4.7 — 통합 미니게임 「생선가게 몰래 서리」 (fish_heist_v47.js)
//  · fish_heist_proto(2026-12-24 대선님 합격 프로토타입)를 본편 /v2/ 통합 규격으로 이식:
//    mount(container, mctx) → unmount · Shadow DOM · 현재 품종 스프라이트 · mctx.done({score, grade, bonus}) 정산
//  · 45초 · 기회 3개 · 전조("음?") · 시선 원뿔("!") · 페이크/더블 페이크 · 들킴 컷신 · 체크포인트(0/30/60%) ·
//    낚아채기 타이밍 링(PERFECT/GOOD/OK) · 도주 3연 도약 · S/A/B/C/F 등급
//  · v4.7 지시: 생선가게 사장님 비주얼을 일본풍(하치마키·조리복) → 한국 전통시장 사장님으로 전면 교체
//    (남청색 캡모자 · 체크 남방 · 방수 고무 앞치마 · 팔토시 · 빨간 고무장갑 · 고무장화 · 파란 플라스틱 물통 · 나무 빗자루)
//  · 아트는 기존 한지 수채화(assets/art/bg/ev_fish_market.webp · assets/sprites/{품종}_{컷}.webp)만 사용. 피클 내장 images 미사용.
import { assetUrl } from '../../ui/dom.js';

const GAME_CSS = `:root{
  --ink:#3b2615;
  --ink-soft:#7a5a3a;
  --cream:#fff6e4;
  --amber:#ffd45c;
  --amber-deep:#f0a02a;
  --brown:#6b4a26;
  --danger:#c8241a;
  --font:'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic','Nanum Gothic',sans-serif;
}
*{box-sizing:border-box; -webkit-tap-highlight-color:transparent;}
html,body{margin:0;padding:0;height:100%;overflow:hidden;background:#17110e;}
body{
  font-family:var(--font);
  color:var(--ink);
  touch-action:none;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;
  overscroll-behavior:none;
}
button{font-family:inherit;}
#app{
  width:100%;height:100vh;height:100dvh;
  display:flex;justify-content:center;align-items:stretch;
  background:radial-gradient(circle at 50% 30%, #3a2a20 0%, #17110e 75%);
}
#stage{
  position:relative;
  width:100%;max-width:460px;height:100vh;height:100dvh;
  overflow:hidden;
  background:#2b211c;
  box-shadow:0 0 60px rgba(0,0,0,.6);
  touch-action:none;
}
#game{
  position:absolute;inset:0;width:100%;height:100%;display:block;
  touch-action:none;
}
.hidden{display:none !important;}

.flash{
  position:absolute;inset:0;pointer-events:none;z-index:5;
  background:radial-gradient(circle at 50% 45%, rgba(255,80,50,0) 30%, rgba(255,60,40,.75) 100%);
  opacity:0;transition:opacity .08s linear;
}

/* ---------------- HUD ---------------- */
.hud{
  position:absolute;left:0;right:0;top:0;z-index:8;
  display:flex;align-items:flex-start;justify-content:space-between;gap:8px;
  padding:calc(8px + env(safe-area-inset-top,0px)) 10px 6px;
  pointer-events:none;
}
.hud>*{pointer-events:none;}
.hud-left{display:flex;flex-direction:column;gap:6px;align-items:flex-start;}
.hud-right{display:flex;align-items:flex-start;gap:8px;}
.hearts{display:flex;gap:3px;padding:4px 7px;border-radius:999px;background:rgba(38,24,16,.46);border:1px solid rgba(255,220,160,.22);}
.heart{display:inline-flex;width:19px;height:19px;color:#ff5b47;filter:drop-shadow(0 1px 1px rgba(40,10,5,.6));transition:transform .2s ease, opacity .2s ease, filter .2s ease;}
.heart svg{width:100%;height:100%;}
.heart.lost{color:#6e5f55;opacity:.55;transform:scale(.82);filter:none;}
.heart.pop{animation:heartPop .4s ease;}
@keyframes heartPop{0%{transform:scale(1.5) rotate(-14deg);}100%{transform:scale(.82);}}
.fish-slots{display:flex;gap:4px;}
.slot{
  width:42px;height:29px;border-radius:10px;
  background:rgba(255,246,230,.8);
  border:1.5px solid rgba(120,80,40,.36);
  display:flex;align-items:center;justify-content:center;
  opacity:.5;filter:grayscale(1) brightness(1.12);
  transition:opacity .2s ease, filter .25s ease, transform .25s ease, box-shadow .2s ease;
  padding:1px 3px;
}
.slot img{max-width:100%;max-height:100%;display:block;pointer-events:none;}
.slot.taken{opacity:1;filter:none;border-color:#d9931f;box-shadow:0 0 0 1.5px #ffd45c, 0 2px 10px rgba(255,180,60,.6);animation:slotPop .45s cubic-bezier(.2,1.7,.4,1);}
@keyframes slotPop{0%{transform:scale(.6) rotate(-10deg);}70%{transform:scale(1.22) rotate(4deg);}100%{transform:scale(1);}}
.slot.target{opacity:.92;filter:grayscale(.55) brightness(1.06);border-color:#e6a530;animation:slotPulse 1s ease-in-out infinite alternate;}
@keyframes slotPulse{from{box-shadow:0 0 0 0 rgba(255,200,80,.0);}to{box-shadow:0 0 0 3px rgba(255,200,80,.55);}}
.timer{display:flex;flex-direction:column;align-items:flex-end;gap:3px;padding:4px 8px 5px;border-radius:12px;background:rgba(38,24,16,.46);border:1px solid rgba(255,220,160,.22);}
.timer-top{display:flex;align-items:baseline;gap:2px;color:#fff3dc;font-weight:900;font-size:16px;line-height:1;text-shadow:0 1px 2px rgba(0,0,0,.6);font-variant-numeric:tabular-nums;}
.timer-sec{font-size:10.5px;font-weight:700;opacity:.85;}
.timer-bar{width:66px;height:5px;border-radius:99px;background:rgba(255,246,230,.25);overflow:hidden;}
#timeBar{height:100%;width:100%;border-radius:99px;background:linear-gradient(90deg,#8fd06a,#f2c14e);transition:background .2s linear;}
#timeBar.low{background:linear-gradient(90deg,#ff7a52,#e03325);}
.timer.low{animation:lowPulse .5s ease-in-out infinite alternate;}
.timer.low #timeVal{color:#ff8d78;}
@keyframes lowPulse{from{transform:scale(1);}to{transform:scale(1.06);}}
.mute-btn{
  width:36px;height:36px;border-radius:50%;padding:0;
  background:rgba(255,246,230,.86);border:1.5px solid rgba(90,60,30,.4);
  color:#4a3220;display:flex;align-items:center;justify-content:center;
  box-shadow:0 2px 6px rgba(0,0,0,.3);cursor:pointer;pointer-events:auto;
}
.mute-btn svg{width:19px;height:19px;}
.mute-btn .ico-off{display:none;}
.mute-btn.muted .ico-on{display:none;}
.mute-btn.muted .ico-off{display:block;}
.mute-btn.muted{background:rgba(120,104,90,.8);color:#efe4d6;}

/* ---------------- 거리 게이지 ---------------- */
.prog-wrap{
  position:absolute;right:5px;top:35%;height:35%;width:30px;z-index:7;
  display:flex;flex-direction:column;align-items:center;pointer-events:none;
  filter:drop-shadow(0 1px 2px rgba(0,0,0,.5));
}
.prog-cap{font-size:9.5px;font-weight:800;letter-spacing:1px;color:#ffe9c2;text-shadow:0 1px 2px rgba(0,0,0,.7);margin-bottom:3px;}
.prog-pct{font-size:10.5px;font-weight:800;color:#fff3dc;text-shadow:0 1px 2px rgba(0,0,0,.7);margin-top:3px;font-variant-numeric:tabular-nums;}
.prog-track{
  position:relative;flex:1;width:9px;border-radius:99px;
  background:rgba(255,246,230,.28);
  border:1.5px solid rgba(60,38,20,.55);
  box-shadow:inset 0 1px 2px rgba(0,0,0,.3);
}
.prog-fill{
  position:absolute;left:0;right:0;bottom:0;height:0%;border-radius:99px;
  background:linear-gradient(#ffe07a,#f08a2c);
  transition:height .08s linear;
}
.prog-tick{position:absolute;left:-4px;right:-4px;height:1.5px;background:rgba(60,38,20,.55);}
.prog-knob{
  position:absolute;left:50%;bottom:0%;width:21px;height:21px;margin-left:-10.5px;margin-bottom:-8px;
  color:#ffd45c;transition:bottom .08s linear;
}
.prog-knob svg{width:100%;height:100%;filter:drop-shadow(0 1px 1px rgba(50,25,5,.8));}

/* ---------------- 주인 말풍선 ---------------- */
.owner-bubble{
  position:absolute;right:4.5%;top:29%;z-index:9;max-width:74%;
  padding:8px 15px;border-radius:18px;
  background:#fff9ec;border:2.5px solid var(--ink);
  color:var(--ink);font-weight:900;font-size:22px;line-height:1.15;
  box-shadow:0 4px 0 rgba(59,38,21,.28), 0 8px 18px rgba(0,0,0,.25);
  transform:scale(.5) translateY(8px);transform-origin:85% 100%;
  opacity:0;pointer-events:none;white-space:nowrap;
  transition:transform .14s cubic-bezier(.2,1.6,.4,1), opacity .12s ease;
}
.owner-bubble.show{opacity:1;transform:scale(1) translateY(0);}
.owner-bubble::after{
  content:'';position:absolute;right:18px;bottom:-11px;width:18px;height:18px;
  background:#fff9ec;border-right:2.5px solid var(--ink);border-bottom:2.5px solid var(--ink);
  transform:rotate(45deg) skew(6deg,6deg);border-radius:0 0 5px 0;
}
.owner-bubble[data-kind="warn"]{color:#a84a12;font-size:25px;background:#fff4dc;border-color:#7a3f14;}
.owner-bubble[data-kind="warn"]::after{background:#fff4dc;border-color:#7a3f14;}
.owner-bubble[data-kind="look"]{
  font-size:34px;color:#fff6ec;background:#d6301f;border-color:#7d1810;padding:2px 17px 4px;
  box-shadow:0 4px 0 rgba(80,15,8,.45), 0 0 22px rgba(255,70,40,.75);
  animation:lookPop .22s cubic-bezier(.2,1.9,.4,1);
}
.owner-bubble[data-kind="look"]::after{background:#d6301f;border-color:#7d1810;}
@keyframes lookPop{0%{transform:scale(1.7) rotate(-8deg);}100%{transform:scale(1) rotate(0);}}
.owner-bubble[data-kind="fake"]{font-size:15px;font-weight:800;color:#7b6a58;background:#f4ecdf;border-color:#8e7c66;padding:5px 11px;}
.owner-bubble[data-kind="fake"]::after{background:#f4ecdf;border-color:#8e7c66;}
.owner-bubble[data-kind="caught"]{font-size:19px;color:#fff6ec;background:#c8241a;border-color:#7d1810;padding:7px 13px;box-shadow:0 4px 0 rgba(80,15,8,.45), 0 0 24px rgba(255,70,40,.8);}
.owner-bubble[data-kind="caught"]::after{background:#c8241a;border-color:#7d1810;}
.owner-bubble[data-kind="flee"]{font-size:19px;color:#fff6ec;background:#c8241a;border-color:#7d1810;}
.owner-bubble[data-kind="flee"]::after{background:#c8241a;border-color:#7d1810;}
.owner-bubble[data-kind="hmm"]{font-size:17px;color:#6b5a48;background:#fbf3e4;border-color:#8a7862;padding:5px 12px;}
.owner-bubble[data-kind="hmm"]::after{background:#fbf3e4;border-color:#8a7862;}

/* ---------------- 배너 ---------------- */
.banner{
  position:absolute;left:0;right:0;top:16.5%;z-index:10;text-align:center;pointer-events:none;
  opacity:0;transform:translateY(10px) scale(.92);
  transition:opacity .16s ease, transform .2s cubic-bezier(.2,1.5,.4,1);
}
.banner.show{opacity:1;transform:translateY(0) scale(1);}
.banner-main{
  font-size:31px;font-weight:900;color:#fff6e0;letter-spacing:-.5px;
  text-shadow:0 3px 0 rgba(58,32,12,.9), 0 0 22px rgba(255,170,60,.65), 0 6px 16px rgba(0,0,0,.5);
}
.banner-sub{margin-top:3px;font-size:13px;font-weight:800;color:#ffe9c2;text-shadow:0 2px 2px rgba(40,20,8,.85);}
.banner[data-kind="flee"] .banner-main{color:#ffe07a;font-size:36px;}
.banner[data-kind="perfect"] .banner-main{color:#ffe36e;font-size:29px;}
.banner[data-kind="caught"] .banner-main{color:#ffb4a4;font-size:29px;}

/* ---------------- 낚아채기 프롬프트 ---------------- */
.grab-tag{
  position:absolute;left:40%;top:70%;z-index:9;transform:translateX(-50%);
  display:flex;align-items:center;gap:4px;
  background:linear-gradient(#ffe07a,#f5ad2c);color:#4a2a10;
  font-weight:900;font-size:15.5px;padding:6px 13px 6px 9px;border-radius:999px;
  border:2px solid #7a4a14;box-shadow:0 3px 0 rgba(80,50,20,.45), 0 6px 14px rgba(0,0,0,.3);
  pointer-events:none;white-space:nowrap;
  animation:grabBounce .42s ease-in-out infinite alternate;
}
.grab-finger{display:inline-flex;width:20px;height:20px;}
.grab-finger svg{width:100%;height:100%;}
@keyframes grabBounce{from{transform:translateX(-50%) translateY(0) scale(1);}to{transform:translateX(-50%) translateY(-5px) scale(1.06);}}

/* ---------------- 하단 안내 ---------------- */
.tip{
  position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:6;
  display:flex;justify-content:center;align-items:center;gap:6px;pointer-events:none;
  transition:opacity .4s ease;
}
.tip.dim{opacity:.42;}
.tip-finger{display:inline-flex;width:29px;height:29px;animation:tipTap .9s ease-in-out infinite;}
.tip-finger svg{width:100%;height:100%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));}
@keyframes tipTap{0%,100%{transform:translateY(-3px) scale(1);}50%{transform:translateY(2px) scale(.93);}}
.tip-text{
  background:rgba(38,26,18,.66);color:#fff3dc;font-size:13px;font-weight:700;
  padding:6px 13px;border-radius:999px;border:1px solid rgba(255,220,160,.28);
  text-shadow:0 1px 1px rgba(0,0,0,.5);white-space:nowrap;
}

/* ---------------- 시작 화면 ---------------- */
.title-overlay{
  position:absolute;inset:0;z-index:12;pointer-events:auto;
  display:flex;flex-direction:column;justify-content:space-between;
  background:linear-gradient(180deg, rgba(18,12,10,.66) 0%, rgba(18,12,10,.18) 22%, rgba(18,12,10,0) 38%, rgba(18,12,10,0) 58%, rgba(18,12,10,.78) 100%);
  transition:opacity .35s ease, visibility .35s;
}
.title-overlay.hidden{display:flex !important;opacity:0;visibility:hidden;pointer-events:none;}
/* v4.8.1 — 예전엔 .title-overlay 가 pointer-events:none 이라 안쪽 [서리 시작] 버튼이 터치를 못 받았다(실기기 '실행 안됨' 원인) */
.title-overlay .title-cta, .title-overlay .start-btn, .title-overlay #startBtn, .title-overlay button{pointer-events:auto;}
.title-top{padding:calc(54px + env(safe-area-inset-top,0px)) 14px 0;text-align:center;}
.title-eyebrow{font-size:11px;font-weight:800;letter-spacing:1.4px;color:#ffe2b0;text-shadow:0 1px 3px rgba(0,0,0,.8);}
.title-main{
  margin:6px 0 4px;font-size:33px;line-height:1.12;font-weight:900;color:#fff7e8;letter-spacing:-1px;
  text-shadow:0 3px 0 rgba(66,36,12,.92), 0 0 26px rgba(255,170,70,.55), 0 8px 20px rgba(0,0,0,.55);
}
.title-main span{color:#ffd45c;}
.title-sub{font-size:12.5px;font-weight:700;color:#ffe9c2;text-shadow:0 1px 3px rgba(0,0,0,.8);letter-spacing:.2px;}
.title-cta{padding:0 16px calc(26px + env(safe-area-inset-bottom,0px));text-align:center;}
.title-rule{font-size:17.5px;font-weight:900;color:#fff7e6;text-shadow:0 2px 0 rgba(50,26,8,.9), 0 0 16px rgba(255,180,70,.5);letter-spacing:-.2px;}
.title-meta{margin-top:5px;font-size:12px;font-weight:700;color:#ffe6bd;text-shadow:0 1px 2px rgba(0,0,0,.8);}
.cta-pill{
  display:inline-flex;align-items:center;gap:7px;margin-top:13px;
  padding:10px 24px 10px 16px;border-radius:999px;
  background:linear-gradient(#ffe07a,#f0a02a);border:2.5px solid #6b4315;
  color:#3d2410;font-size:18px;font-weight:900;
  box-shadow:0 4px 0 #92601f, 0 12px 24px rgba(0,0,0,.4);
  animation:ctaPulse 1s ease-in-out infinite alternate;
}
.cta-finger{display:inline-flex;width:25px;height:25px;}
.cta-finger svg{width:100%;height:100%;}
@keyframes ctaPulse{from{transform:scale(1);}to{transform:scale(1.055);}}

/* ---------------- 결과 화면 ---------------- */
.result-overlay{
  position:absolute;inset:0;z-index:20;
  display:flex;align-items:center;justify-content:center;padding:16px;
  background:rgba(20,13,10,.58);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);
  opacity:0;visibility:hidden;transition:opacity .25s ease, visibility .25s;
  pointer-events:none;
}
.result-overlay.show{opacity:1;visibility:visible;pointer-events:auto;}
.result-card{
  width:100%;max-width:348px;max-height:100%;overflow-y:auto;position:relative;
  touch-action:pan-y;-webkit-overflow-scrolling:touch;
  padding:16px 17px 12px;border-radius:22px;text-align:center;
  background:
    radial-gradient(circle at 12% 8%, rgba(255,255,255,.75) 0%, rgba(255,255,255,0) 34%),
    radial-gradient(circle at 92% 96%, rgba(214,160,96,.28) 0%, rgba(214,160,96,0) 40%),
    linear-gradient(160deg,#fff9ec 0%, #f8e9cc 100%);
  border:2px solid #6b4a26;
  box-shadow:0 20px 48px rgba(0,0,0,.55), inset 0 0 0 4px rgba(255,255,255,.4);
  transform:scale(.9) translateY(14px);transition:transform .3s cubic-bezier(.2,1.5,.4,1);
}
.result-overlay.show .result-card{transform:scale(1) translateY(0);}
.card-eyebrow{font-size:11.5px;font-weight:800;letter-spacing:2px;color:#8a5a2a;}
.rank-wrap{display:flex;align-items:center;justify-content:center;gap:12px;margin:9px 0 8px;text-align:left;}
.rank-badge{
  width:74px;height:74px;flex:0 0 74px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;
  font-size:46px;font-weight:900;color:#fff;line-height:1;letter-spacing:-2px;
  border:3px solid rgba(255,255,255,.62);
  box-shadow:0 6px 0 rgba(0,0,0,.2), inset 0 -7px 12px rgba(0,0,0,.22), inset 0 6px 10px rgba(255,255,255,.28);
  transform:rotate(-7deg);text-shadow:0 2px 0 rgba(0,0,0,.22);
}
.rank-badge[data-rank="S"]{background:linear-gradient(155deg,#ffd45c,#e08a12 70%,#b86605);}
.rank-badge[data-rank="A"]{background:linear-gradient(155deg,#9db9cf,#587a94 70%,#3c5b73);}
.rank-badge[data-rank="B"]{background:linear-gradient(155deg,#d9a066,#9a6230 70%,#70461f);}
.rank-badge[data-rank="C"]{background:linear-gradient(155deg,#9fb59b,#61805d 70%,#46634a);}
.rank-badge[data-rank="F"]{background:linear-gradient(155deg,#9a938c,#5c5651 70%,#403c38);}
.rank-badge[data-rank="D"]{background:linear-gradient(155deg,#b8a27e,#84704f 70%,#5d4d35);}
.rank-cap{font-size:10px;font-weight:800;letter-spacing:1.6px;color:#a07a4e;}
.rank-title{font-size:20.5px;font-weight:900;color:#3b2615;line-height:1.2;letter-spacing:-.4px;}
.rank-sub{margin-top:2px;font-size:11.5px;font-weight:700;color:#7a5a3a;}
.result-fish{display:flex;justify-content:center;align-items:center;gap:6px;height:48px;margin:2px 0 4px;}
.result-fish img{height:42px;width:auto;max-width:104px;display:block;transition:opacity .2s, filter .2s;}
.result-fish img.ghost{opacity:.2;filter:grayscale(1);}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:6px 0 6px;}
.stat{background:rgba(255,255,255,.58);border:1px solid rgba(120,85,45,.24);border-radius:12px;padding:6px 8px 5px;}
.stat-cap{font-size:10.5px;font-weight:800;color:#8a6a4a;letter-spacing:.3px;}
.stat-val{font-size:16.5px;font-weight:900;color:#3b2615;font-variant-numeric:tabular-nums;}
.best-line{min-height:17px;font-size:12px;font-weight:800;color:#8a5a2a;}
.big-btn{
  display:block;width:100%;margin-top:7px;padding:12px 10px;border-radius:16px;cursor:pointer;
  border:2px solid #5e3a12;background:linear-gradient(#ffe07a,#f0a02a);
  color:#3d2410;font-size:19px;font-weight:900;letter-spacing:-.2px;
  box-shadow:0 4px 0 #8f5d1f, 0 8px 16px rgba(0,0,0,.18);
}
.big-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #8f5d1f;}
.result-row{display:flex;gap:8px;margin-top:8px;}
.mid-btn{
  flex:1;padding:9px 6px;border-radius:12px;cursor:pointer;
  border:1.5px solid #8a6238;background:rgba(255,255,255,.66);
  color:#5a3a1c;font-size:13px;font-weight:800;
}
.mid-btn.ghost{background:transparent;color:#7a5a3a;}
.mid-btn:active{transform:translateY(1px);}
.feedback-hint{margin-top:8px;font-size:11px;font-weight:700;color:#9a7a58;}

/* ---------------- 작은 화면 대응 ---------------- */
@media (max-height: 620px){
  .title-top{padding-top:calc(30px + env(safe-area-inset-top,0px));}
  .title-main{font-size:26px;}
  .title-sub{display:none;}
  .title-rule{font-size:15px;}
  .cta-pill{padding:7px 18px 7px 12px;font-size:15px;margin-top:8px;}
  .title-cta{padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));}
  .owner-bubble{top:24%;}
  .banner{top:13%;}
}


:host{display:block;width:100%;height:100%;}
#app{height:100% !important;min-height:0;background:radial-gradient(circle at 50% 30%, #3a2a20 0%, #17110e 75%);}
#stage{height:100% !important;max-height:none;max-width:460px;box-shadow:none;}
[hidden]{display:none !important;}
.count-overlay{position:absolute;inset:0;z-index:14;display:flex;align-items:center;justify-content:center;pointer-events:none;background:radial-gradient(circle at 50% 45%, rgba(255,244,200,0) 32%, rgba(40,24,12,.34) 100%);}
.count-num{font-size:128px;font-weight:900;line-height:1;color:#fff6d8;-webkit-text-stroke:6px #6b3d12;paint-order:stroke fill;text-shadow:0 8px 0 rgba(70,36,10,.55), 0 0 34px rgba(255,190,70,.95);letter-spacing:-4px;}
.count-num.go{color:#ffe066;font-size:96px;-webkit-text-stroke:6px #a34700;}
.count-num.tick{animation:countPop .5s cubic-bezier(.2,1.5,.45,1) both;}
@keyframes countPop{0%{transform:scale(2.1);opacity:0;}28%{transform:scale(.9);opacity:1;}48%{transform:scale(1.06);}100%{transform:scale(1);opacity:1;}}
.title-cat-row{display:flex;justify-content:center;margin:0 0 6px;}
.title-cat-row img{height:112px;width:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));animation:catBob 1.6s ease-in-out infinite alternate;}
@keyframes catBob{from{transform:translateY(0) rotate(-2deg);}to{transform:translateY(-6px) rotate(2deg);}}
.start-btn{display:flex;align-items:center;justify-content:center;gap:8px;font-size:21px;}
.start-btn .cta-finger{width:26px;height:26px;display:inline-flex;}
.start-btn .cta-finger svg{width:100%;height:100%;}
.tiny-note{margin-top:7px;font-size:11px;font-weight:700;color:#ffe6bd;text-shadow:0 1px 2px rgba(0,0,0,.8);}
.grade-table-line{font-size:11px;font-weight:800;color:#3b2615;background:rgba(255,248,232,.94);border:1.5px dashed #c79a5e;border-radius:12px;padding:5px 9px;margin:8px auto 0;text-align:center;line-height:1.38;max-width:340px;word-break:keep-all;}
.grade-table-line[hidden]{display:none !important;}
.reward-compare-line{font-weight:900;color:#8a3a0c;background:#fff1d6;border:1.5px solid #e8b06a;border-radius:10px;padding:4px 7px;margin-bottom:4px;font-size:11.5px;line-height:1.35;}
.result-compare{width:100%;font-size:11.5px;font-weight:800;color:#5a3d24;background:#fff4e0;border:1px solid #e8c894;border-radius:12px;padding:8px 10px;line-height:1.5;text-align:left;word-break:keep-all;box-sizing:border-box;margin-top:6px;}
.result-compare small{display:block;font-weight:700;font-size:10.5px;color:#8a6b49;margin-top:3px;line-height:1.4;}
.result-compare[hidden]{display:none !important;}
.again-btn[hidden]{display:none !important;}
@media (max-height: 640px){
  .title-cat-row img{height:84px;}
  .title-top{padding-top:calc(34px + env(safe-area-inset-top,0px));}
  .title-main{font-size:27px;}
  .title-rule{font-size:15px;}
}

/* ===== v4.10.1 한 화면 고정(100dvh) — 시작/결과 화면 ===== */
.title-overlay{
  justify-content:flex-start; height:100%; max-height:100dvh; overflow:hidden; box-sizing:border-box;
}
.title-top{ flex:0 0 auto; padding:calc(18px + env(safe-area-inset-top, 0px)) 14px 0; }
.title-cta{
  flex:1 1 auto; min-height:0; display:flex; flex-direction:column; overflow:hidden;
  padding:0 16px 0; text-align:center;
}
.title-cta-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; padding:4px 0 6px;
}
.title-actions{
  flex:0 0 auto; display:flex; flex-direction:column; align-items:center; width:100%;
  padding:6px 0 max(12px, env(safe-area-inset-bottom, 12px));
  background:linear-gradient(180deg, rgba(18,12,10,0), rgba(18,12,10,.84) 28%);
}
.title-actions .start-btn{ margin-top:0; }
.title-actions .tiny-note{ margin-top:5px; }
.result-overlay{
  align-items:stretch; justify-content:stretch; padding:0; height:100%; max-height:100dvh; overflow:hidden; box-sizing:border-box;
}
.result-card{
  margin:auto; max-height:calc(100% - 12px); height:auto; display:flex; flex-direction:column; overflow:hidden;
  padding:12px 14px 0;
}
.result-scroll{
  flex:1 1 auto; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
  display:flex; flex-direction:column; align-items:center; width:100%; padding-bottom:2px;
}
.result-actions{
  flex:0 0 auto; width:100%; display:flex; flex-direction:column; align-items:center;
  padding:6px 0 max(12px, env(safe-area-inset-bottom, 12px));
  border-top:1px solid rgba(150,110,60,.25);
  background:linear-gradient(180deg, rgba(248,233,204,0), rgba(248,233,204,.98) 24%);
}
.result-actions .big-btn{ margin-top:4px; }
.result-actions .result-row{ width:100%; margin-top:7px; }
.result-actions .feedback-hint{ margin-top:6px; }
@media (max-height:700px){
  .title-top{ padding-top:calc(10px + env(safe-area-inset-top, 0px)); }
  .title-main{ margin:4px 0 2px; font-size:27px; }
  .title-cat-row img{ height:80px; }
  .title-rule{ font-size:15px; }
  .title-meta{ font-size:11px; }
  .big-btn{ padding:10px 10px; font-size:17px; margin-top:5px; }
  .result-card{ padding-top:8px; }
  .rank-badge{ width:58px; height:58px; flex-basis:58px; font-size:36px; }
  .rank-title{ font-size:16.5px; }
  .result-fish{ height:36px; margin:0 0 2px; } .result-fish img{ height:32px; }
  .stats{ gap:4px; margin:4px 0; } .stat{ padding:4px 6px 3px; } .stat-val{ font-size:14px; }
  .result-actions .big-btn{ margin-top:2px; }
}
`;

const GAME_HTML = `<div id="app">
  <div id="stage" aria-label="생선가게 몰래 서리">
    <canvas id="game" aria-label="생선가게 좌판과 사장님, 몰래 다가가는 고양이"></canvas>
    <div id="fxFlash" class="flash" aria-hidden="true"></div>

    <!-- HUD -->
    <div id="hud" class="hud hidden">
      <div class="hud-left">
        <div id="hearts" class="hearts" aria-label="기회 3번">
          <span class="heart" data-i="0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6S4.4 15.7 4.4 10.3A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.6 2.6c0 5.4-7.6 10.3-7.6 10.3z" fill="currentColor"/></svg></span>
          <span class="heart" data-i="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6S4.4 15.7 4.4 10.3A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.6 2.6c0 5.4-7.6 10.3-7.6 10.3z" fill="currentColor"/></svg></span>
          <span class="heart" data-i="2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6S4.4 15.7 4.4 10.3A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.6 2.6c0 5.4-7.6 10.3-7.6 10.3z" fill="currentColor"/></svg></span>
        </div>
        <div id="fishSlots" class="fish-slots" aria-label="훔친 생선 0 / 3"></div>
      </div>
      <div class="hud-right">
        <div class="timer">
          <div class="timer-top"><span id="timeVal">45.0</span><span class="timer-sec">초</span></div>
          <div class="timer-bar"><div id="timeBar"></div></div>
        </div>
        <button id="muteBtn" class="mute-btn" type="button" aria-label="소리 켜기/끄기" aria-pressed="false">
          <svg class="ico-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z" fill="currentColor"/><path d="M15.2 8.6a4.8 4.8 0 0 1 0 6.8M17.7 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <svg class="ico-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5H4z" fill="currentColor"/><path d="M15.5 9.3l5 5.4M20.5 9.3l-5 5.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>

    <!-- 거리 게이지 -->
    <div id="progWrap" class="prog-wrap hidden" aria-hidden="true">
      <div class="prog-cap">거리</div>
      <div class="prog-track">
        <div id="progFill" class="prog-fill"></div>
        <div class="prog-tick" style="bottom:30%"></div>
        <div class="prog-tick" style="bottom:60%"></div>
        <div id="progKnob" class="prog-knob">
          <svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.2" rx="5.4" ry="4.4" fill="currentColor"/><ellipse cx="5.4" cy="10.8" rx="2.2" ry="2.9" transform="rotate(-22 5.4 10.8)" fill="currentColor"/><ellipse cx="9.5" cy="6.2" rx="2.1" ry="2.9" transform="rotate(-6 9.5 6.2)" fill="currentColor"/><ellipse cx="14.5" cy="6.2" rx="2.1" ry="2.9" transform="rotate(6 14.5 6.2)" fill="currentColor"/><ellipse cx="18.6" cy="10.8" rx="2.2" ry="2.9" transform="rotate(22 18.6 10.8)" fill="currentColor"/></svg>
        </div>
      </div>
      <div id="progPct" class="prog-pct">0%</div>
    </div>

    <!-- 사장님 말풍선 -->
    <div id="ownerBubble" class="owner-bubble" role="status" aria-live="polite"></div>

    <!-- 배너 -->
    <div id="banner" class="banner"><div id="bannerMain" class="banner-main"></div><div id="bannerSub" class="banner-sub"></div></div>

    <!-- 낚아채기 프롬프트 -->
    <div id="grabTag" class="grab-tag hidden"><span class="grab-finger" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path d="M19 40V23.5a2.6 2.6 0 0 1 5.2 0V30l.2-12.8a2.6 2.6 0 0 1 5.2 0V30l.2-8.6a2.6 2.6 0 0 1 5.2 0V32c0 5-3.4 8.6-8.6 8.6h-1.5c-3 0-5.4-1.3-7.2-3.9l-4.3-6.3a2.3 2.3 0 0 1 3.8-2.6L19 30" fill="#ffd45c" stroke="#5a3a12" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>
    </span>지금 탭!</div>

    <!-- 하단 안내 -->
    <div id="tip" class="tip hidden">
      <span class="tip-finger" aria-hidden="true">
        <svg viewBox="0 0 48 48"><path d="M19 40V23.5a2.6 2.6 0 0 1 5.2 0V30l.2-12.8a2.6 2.6 0 0 1 5.2 0V30l.2-8.6a2.6 2.6 0 0 1 5.2 0V32c0 5-3.4 8.6-8.6 8.6h-1.5c-3 0-5.4-1.3-7.2-3.9l-4.3-6.3a2.3 2.3 0 0 1 3.8-2.6L19 30" fill="#fff3dc" stroke="#4a2e16" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>
      </span>
      <span class="tip-text">꾹 눌러 살금살금 · 돌아보기 전 손 떼기!</span>
    </div>

    <!-- 카운트다운 -->
    <div id="countOverlay" class="count-overlay hidden"><div id="countNum" class="count-num">3</div></div>

    <!-- 시작 화면 -->
    <div id="titleOverlay" class="title-overlay">
      <div class="title-top">
        <div class="title-eyebrow">길냥이 메이커 · 미니게임</div>
        <h1 class="title-main">생선가게 <span>몰래 서리</span></h1>
        <div class="title-sub">한국 전통시장 생선가게 잠입 작전</div>
      </div>
      <div class="title-cta">
        <div class="title-cta-scroll" data-title-scroll="1">
          <div class="title-cat-row"><img id="titleCat" alt="" draggable="false"></div>
          <div class="title-rule">꾹 눌러 살금살금 · 돌아보기 전 손 떼기!</div>
          <div class="title-meta">45초 안에 생선 3마리 · 기회 3번</div>
          <div id="gradeTableLine" class="grade-table-line" data-grade-table="1" hidden></div>
        </div>
        <div class="title-actions" data-title-actions="1">
          <button id="startBtn" class="big-btn start-btn" type="button"><span class="cta-finger" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M19 40V23.5a2.6 2.6 0 0 1 5.2 0V30l.2-12.8a2.6 2.6 0 0 1 5.2 0V30l.2-8.6a2.6 2.6 0 0 1 5.2 0V32c0 5-3.4 8.6-8.6 8.6h-1.5c-3 0-5.4-1.3-7.2-3.9l-4.3-6.3a2.3 2.3 0 0 1 3.8-2.6L19 30" fill="#fff6e2" stroke="#4a2e16" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg></span> 서리 시작</button>
          <div class="tiny-note">등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 그만두기=자동 70%</div>
        </div>
      </div>
    </div>

    <!-- 결과 화면 -->
    <div id="resultOverlay" class="result-overlay" aria-hidden="true">
      <div class="result-card">
        <div class="result-scroll" data-result-scroll="1">
          <div class="card-eyebrow">🐟 생선가게 몰래 서리</div>
          <div class="rank-wrap">
            <div id="rankBadge" class="rank-badge" data-rank="S">S</div>
            <div class="rank-text">
              <div class="rank-cap">이번 판 등급</div>
              <div id="rankTitle" class="rank-title">전설의 골목 도둑냥!</div>
              <div id="rankSub" class="rank-sub"></div>
            </div>
          </div>
          <div id="resultFish" class="result-fish"></div>
          <div class="stats">
            <div class="stat"><div class="stat-cap">훔친 생선</div><div class="stat-val"><span id="statStolen">0</span> / 3</div></div>
            <div class="stat"><div class="stat-cap">들킨 횟수</div><div class="stat-val"><span id="statCaught">0</span> 번</div></div>
            <div class="stat"><div class="stat-cap">남은 시간</div><div class="stat-val"><span id="statTime">0.0</span> 초</div></div>
            <div class="stat"><div class="stat-cap">완벽한 앞발</div><div class="stat-val"><span id="statPerfect">0</span> 번</div></div>
          </div>
          <div id="bestLine" class="best-line"></div>
          <div id="resultCompare" class="result-compare" data-result-compare="1" hidden></div>
        </div>
        <div class="result-actions" data-result-actions="1">
          <button id="confirmBtn" class="big-btn again-btn" type="button">✅ 정산하고 돌아가기</button>
          <button id="againBtn" class="big-btn again-btn" type="button" hidden>↻ 한 판 더</button>
          <div class="result-row">
            <button id="shareBtn" class="mid-btn" type="button">📸 결과 카드 저장</button>
            <button id="titleBtn" class="mid-btn ghost" type="button" hidden>처음으로</button>
          </div>
          <div id="feedbackHint" class="feedback-hint">직접 플레이 보상은 결과 확인 후 적용됩니다</div>
        </div>
      </div>
    </div>
  </div>
</div>`;

export function mount(container, mctx = {}) {
  const root = container.shadowRoot || container.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${GAME_CSS}</style>${GAME_HTML}`;

  let __alive = true;
  let __finished = false;
  const __rafs = new Set();
  const __listeners = [];
  const winOn = (t, fn, o) => { window.addEventListener(t, fn, o); __listeners.push(() => window.removeEventListener(t, fn, o)); };
  const docOn = (t, fn, o) => { document.addEventListener(t, fn, o); __listeners.push(() => document.removeEventListener(t, fn, o)); };
  const raf = (cb) => { const id = window.requestAnimationFrame((ts) => { __rafs.delete(id); if (__alive) cb(ts); }); __rafs.add(id); return id; };
  const finishGame = (payload) => { if (__finished) return; __finished = true; try { if (typeof mctx.done === 'function') mctx.done(payload); } catch (e) { /* 무시 */ } };
  container.dataset.v42Game = 'fish_heist';
  container.dataset.v42Phase = 'boot';



// ============================================================ constants
const DW = 390;                      // design width (fixed); design height H = 390 * cssH / cssW
const FONT = "'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
const TOTAL_TIME = 45;
const MAX_HEARTS = 3;
const SPEED = 30;                    // % per second while holding
const RING_PERIOD = 0.95;            // grab timing ring cycle (s)
const RING_SWEET = 0.55;             // u in [0,1) at which the ring matches the target
const RING_R0 = 84, RING_R1 = 10;
const ringRadius = (u) => RING_R0 - (RING_R0 - RING_R1) * u;
const RING_TARGET_R = ringRadius(RING_SWEET);
const SWITCH_DUR = 0.16;             // owner pose flip duration

const ROUNDS = [
  { key: 'aji',      name: '전갱이',    label: '1번째 · 전갱이!',    safe: [1.9, 2.3],  warn: [0.62, 0.75], look: [1.00, 1.15], ret: 0.34, fake: 0.10, dbl: 0.00 },
  { key: 'mackerel', name: '고등어',    label: '2번째 · 고등어!',    safe: [1.6, 2.1],  warn: [0.52, 0.64], look: [1.05, 1.25], ret: 0.32, fake: 0.30, dbl: 0.18 },
  { key: 'bream',    name: '특대 도미', label: '3번째 · 특대 도미!', safe: [1.35, 1.8], warn: [0.46, 0.58], look: [1.10, 1.35], ret: 0.30, fake: 0.40, dbl: 0.30 },
];

const FISH = [
  { key: 'aji',      name: '전갱이',    len: 64, cTop: '#3f6483', cMid: '#93b6c8', cBelly: '#f2f6f1', cStripe: '#3c6d63', cFin: '#6b8ea3', line: '#f0cf62', bars: 7, barH: 0.10 },
  { key: 'mackerel', name: '고등어',    len: 82, cTop: '#2a4f6e', cMid: '#7ea7c0', cBelly: '#f5f5ec', cStripe: '#1d3a52', cFin: '#4f7a96', line: '#9fd0e2', bars: 10, barH: 0.155 },
  { key: 'bream',    name: '특대 도미', len: 96, cTop: '#cf4f58', cMid: '#ee9791', cBelly: '#fbe7d9', cStripe: '#c0454e', cFin: '#e0746e', line: '#ffe3b0', bars: 0, barH: 0 },
];

// v4.9 — 등급 문구와 보상 배율 100% 일치 (S 120 · A 110 · B 100 · C 90 · D 80 · F 60)
const RANKS = {
  S: { seal: 'S', title: '전설의 골목 도둑냥! (120%)', sub: '들킨 적도, 망설임도 없었다' },
  A: { seal: 'A', title: '날쌘 생선 도둑! (110%)', sub: '발끝까지 프로의 솜씨' },
  B: { seal: 'B', title: '배부른 서리 성공 (100%)', sub: '생선 세 마리, 냠냠!' },
  C: { seal: 'C', title: '아슬아슬 도망! (90%)', sub: '생선 두 마리 챙기고 살금살금 빠져나왔다' },
  D: { seal: 'D', title: '아슬아슬 도망! (80%)', sub: '한 마리 건졌으니 오늘은 이만큼' },
  F: { seal: 'F', title: '들켜서 서둘러 도망… (60%)', sub: '다음엔 꼭! 숨을 죽이고 노려보자' },
};
// v4.10.1 — F 등급 원인별 문구 분기: 들킴(caught_out) = '들켜서 서둘러 도망…' · 시간 초과(timeout) = 별도 문구
const RANK_F_TIMEOUT_V4101 = { seal: 'F', title: '시간 초과! 빈손으로 발길을 돌렸다 (60%)', sub: '다음엔 꼭! 숨을 죽이고 노려보자' };
function rankInfoV4101(rank, reason) {
  if (rank === 'F' && reason === 'timeout') return RANK_F_TIMEOUT_V4101;
  return RANKS[rank] || RANKS.F;
}
const RANK_ORDER = { S: 6, A: 5, B: 4, C: 3, D: 2, F: 1 };

const CAT_POSES = {
  curious: { img: 'curious', w: 78,  h: 114, baseFlip: 1 },   // 품종 hungry 원본 (눈 뜬 앉은 자세)
  hunt:    { img: 'hunt',    w: 112, h: 104, baseFlip: 1 },   // 품종 hunt 원본 (포복)
  guard:   { img: 'guard',   w: 108, h: 100, baseFlip: 1 },   // 품종 hunt 원본을 납작 스쿼시(세로 0.58) — 얼음 자세
  jump:    { img: 'jump',    w: 128, h: 71,  baseFlip: 1 },   // 품종 jump 원본
  angry:   { img: 'angry',   w: 108, h: 101, baseFlip: 1 },   // 품종 angry 원본
  sulk:    { img: 'sulk',    w: 86,  h: 82,  baseFlip: 1 },   // 품종 angry 원본을 살짝 웅크려 삐침
  happy:   { img: 'happy',   w: 58,  h: 110, baseFlip: 1 },   // 품종 happy 원본
};
const CAT_SPRITE_CUT = { curious: 'hungry', hunt: 'hunt', guard: 'hunt', jump: 'jump', angry: 'angry', sulk: 'angry', happy: 'happy' };
const CAT_POSE_TX = { guard: { sx: 1.12, sy: 0.58, rot: 0 }, sulk: { sx: 0.95, sy: 0.92, rot: 0.05 } };
const CAT_KEYS = ['curious', 'hunt', 'guard', 'jump', 'angry', 'sulk', 'happy'];

// ============================================================ dom
const $ = (id) => root.getElementById(id);
const stage = $('stage');
const canvas = $('game');
const ctx = canvas.getContext('2d');
const elTitle = $('titleOverlay');
const elHud = $('hud');
const elHearts = $('hearts');
const elFishSlots = $('fishSlots');
const elTimeVal = $('timeVal');
const elTimeBar = $('timeBar');
const elTimerBox = elTimeVal.closest('.timer');
const elMute = $('muteBtn');
const elProgWrap = $('progWrap');
const elProgFill = $('progFill');
const elProgKnob = $('progKnob');
const elProgPct = $('progPct');
const elBubble = $('ownerBubble');
const elBanner = $('banner');
const elBannerMain = $('bannerMain');
const elBannerSub = $('bannerSub');
const elGrabTag = $('grabTag');
const elTip = $('tip');
const elFlash = $('fxFlash');
const elResult = $('resultOverlay');
const elRankBadge = $('rankBadge');
const elRankTitle = $('rankTitle');
const elRankSub = $('rankSub');
const elResultFish = $('resultFish');
const elStatStolen = $('statStolen');
const elStatCaught = $('statCaught');
const elStatTime = $('statTime');
const elStatPerfect = $('statPerfect');
const elBestLine = $('bestLine');
const elAgainBtn = $('againBtn');
const elShareBtn = $('shareBtn');
const elTitleBtn = $('titleBtn');
const elStartBtn = $('startBtn'), elCountOverlay = $('countOverlay'), elCountNum = $('countNum');
const elConfirmBtn = $('confirmBtn'), elResultCompare = $('resultCompare'), elFeedbackHint = $('feedbackHint');
const elTitleCat = $('titleCat'), elGradeLine = $('gradeTableLine');
const SCHEDULE_MODE = !mctx.practice;

// ============================================================ rng
let rngState = 0x9e3779b9;
function rnd() {
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function seedRng(v) { rngState = (v >>> 0) || 1; for (let i = 0; i < 6; i++) rnd(); }
const randRange = (a, b) => a + (b - a) * rnd();
const randRangeF = (a, b) => a + (b - a) * Math.random();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const easeOut = (u) => 1 - Math.pow(1 - u, 3);
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// ============================================================ state
let W = 390, H = 844, k = 1, cssW = 390, cssH = 844;
let layerBack = null, layerFront = null;

const L = { owner: { x: 0, y: 0 }, fish: [], way: [], ice: [] };

const IMG = {};
const imageStats = {};
const BREED_SPRITE_MAP = { mackerel: 'tabby', tabby: 'tabby', brown_tabby: 'brown', brown: 'brown', calico: 'calico', cheese: 'cheese', tuxedo: 'tuxedo', black: 'black', white: 'white' };
function breedSpritePrefix() {
  const raw = String(mctx.sprite || mctx.breed || '').trim().toLowerCase();
  return BREED_SPRITE_MAP[raw] || 'calico';
}
const fishSprites = [];        // { canvas, w, h, def, thumb }
let fishThumbs = ['', '', ''];

let assetsReady = false;
let layersBuilt = false;

const G = {
  mode: 'title',           // title | playing | grabReady | grabCut | flee | caught | result
  modeT: 0,
  round: 0,
  stolen: 0,
  hearts: MAX_HEARTS,
  caught: 0,
  perfects: 0,
  timeLeft: TOTAL_TIME,
  prog: 0,
  holding: false,
  fishTaken: [false, false, false],
  t: 0,
  shake: 0,
  flash: 0,
  timeScale: 1,
  cut: null,
  ring: { t: 0 },
  grabQ: '',
  result: null,
  resultShowT: 0,
  resultShown: false,
  footT: 0,
  stepAlt: 0,
  stepCount: 0,
  heartT: 0,
  warnCount: 0,
  lookCount: 0,
  shareCount: 0,
  newBest: false,
  savedBest: null,
};

const cat = { x: 0, y: 0, pose: 'guard', flip: 1, flipTarget: 1, sx: 1, sy: 1, rot: 0, bob: 0, hop: 0, holdFish: -1, tx: 0, ty: 0, flipVel: 0 };

const owner = {
  phase: 'idle',           // idle(title/result) | back | warn | look | ret | grab | caught
  t: 0, dur: 0, isFake: false,
  turn: 0, turnTarget: 0,
  prevPose: 'back', curPose: 'back', switchT: 9,
  grace: 0,
  bubbleT: 0,
  swingT: 0,
  plan: [],
  spec: null,
  script: [],
};

const input = { down: false, id: null, x: 0, y: 0, hasPos: false };

const parts = [];

// ============================================================ audio
let actx = null, master = null, noiseBuf = null, muted = false;
muted = Boolean(mctx.muted != null ? mctx.muted : (window.CM && window.CM.audio && window.CM.audio.muted)) || mctx.sfxVolume === 0 || mctx.sfxVolume === '0';

function initAudio() {
  if (actx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    actx = new Ctx();
    master = actx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    master.connect(actx.destination);
    const n = Math.floor(actx.sampleRate * 1.0);
    noiseBuf = actx.createBuffer(1, n, actx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { actx = null; }
}
function unlockAudio() {
  initAudio();
  if (actx && actx.state === 'suspended') { try { actx.resume().catch(() => {}); } catch (e) {} }
}
function tone(o) {
  if (!actx || muted || !master) return;
  const { freq = 440, to = null, type = 'sine', t = 0, dur = 0.2, vol = 0.15, attack = 0.006 } = o;
  try {
    const t0 = actx.currentTime + t;
    const osc = actx.createOscillator(), g = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.04);
  } catch (e) {}
}
function noise(o) {
  if (!actx || muted || !master || !noiseBuf) return;
  const { t = 0, dur = 0.15, vol = 0.12, type = 'bandpass', f0 = 1000, f1 = null, q = 1, attack = 0.004 } = o;
  try {
    const t0 = actx.currentTime + t;
    const src = actx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const flt = actx.createBiquadFilter(); flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  } catch (e) {}
}
function playVoice(name, vol = 0.4, rate = 1) {
  if (muted) return;
  try {
    const a = new Audio('assets/voices/' + name + '.mp3');
    a.volume = clamp(vol, 0, 1); a.playbackRate = rate; a.preload = 'auto';
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

function sndStep(alt) {
  noise({ dur: 0.045, vol: 0.05, type: 'lowpass', f0: 420, q: 0.8 });
  tone({ freq: alt ? 128 : 112, to: 62, type: 'sine', dur: 0.07, vol: 0.085 });
}
function sndTick(hi, t = 0, vol = 0.10) {
  const f = hi ? 980 : 770;
  tone({ freq: f, to: f * 0.82, type: 'triangle', t, dur: 0.05, vol });
  noise({ t, dur: 0.02, vol: 0.035, type: 'bandpass', f0: 2400, q: 2 });
}
function sndWarn(dur) {
  const n = Math.max(3, Math.round(dur / 0.145));
  for (let i = 0; i < n; i++) {
    const t = i * (dur / n) * 0.96;
    sndTick(i % 2 === 1, t, 0.075 + 0.03 * (i / n));
  }
}
function sndLook() {
  noise({ dur: 0.22, vol: 0.16, type: 'bandpass', f0: 380, f1: 1900, q: 1.2 });
  tone({ freq: 1320, to: 1560, type: 'sine', dur: 0.10, vol: 0.12 });
  tone({ freq: 70, to: 48, type: 'sine', dur: 0.16, vol: 0.19 });
}
function sndFake() {
  tone({ freq: 520, to: 380, type: 'triangle', dur: 0.16, vol: 0.07 });
  tone({ freq: 390, to: 300, type: 'sine', t: 0.08, dur: 0.14, vol: 0.05 });
}
function sndCaught() {
  noise({ dur: 0.14, vol: 0.3, type: 'lowpass', f0: 200, q: 0.7 });
  tone({ freq: 360, to: 110, type: 'sawtooth', dur: 0.38, vol: 0.13 });
  for (let i = 0; i < 3; i++) tone({ freq: 1500 + i * 200, to: 1900 + i * 150, type: 'square', t: 0.02 + i * 0.09, dur: 0.07, vol: 0.045 });
  tone({ freq: 120, to: 52, type: 'sine', t: 0.02, dur: 0.2, vol: 0.26 });
}
function sndGrab(q) {
  noise({ dur: 0.03, vol: 0.16, type: 'highpass', f0: 1800, q: 0.7 });
  tone({ freq: 520, to: 1320, type: 'sine', dur: 0.1, vol: 0.15 });
  [1046.5, 1318.5, 1568.0].forEach((f, i) => tone({ freq: f, type: 'triangle', t: 0.05 + i * 0.055, dur: 0.16, vol: 0.09 }));
  if (q === 'perfect') {
    [2093.0, 2637.0].forEach((f, i) => tone({ freq: f, type: 'sine', t: 0.2 + i * 0.055, dur: 0.22, vol: 0.085 }));
    noise({ t: 0.2, dur: 0.3, vol: 0.04, type: 'highpass', f0: 5200, q: 0.7 });
  }
}
function sndOwnerYell() {
  tone({ freq: 320, to: 240, type: 'sawtooth', dur: 0.18, vol: 0.11 });
  noise({ t: 0.02, dur: 0.08, vol: 0.09, type: 'bandpass', f0: 900, q: 1.2 });
}
function sndFlee() {
  noise({ dur: 0.26, vol: 0.11, type: 'bandpass', f0: 500, f1: 1700, q: 1 });
  tone({ freq: 420, to: 900, type: 'sine', dur: 0.16, vol: 0.075 });
  tone({ freq: 900, to: 560, type: 'sine', t: 0.16, dur: 0.18, vol: 0.065 });
  sndOwnerYell();
}
function sndRoundStart() {
  tone({ freq: 659.3, type: 'triangle', dur: 0.16, vol: 0.085 });
  tone({ freq: 880, type: 'triangle', t: 0.09, dur: 0.2, vol: 0.085 });
}
function sndFanfare() {
  [[523.3, 0], [659.3, 0.09], [784, 0.18], [1046.5, 0.27], [1318.5, 0.37], [1568, 0.47]].forEach(([f, t]) => {
    tone({ freq: f, type: 'triangle', t, dur: 0.34, vol: 0.105 });
    tone({ freq: f * 2, type: 'sine', t, dur: 0.26, vol: 0.035 });
  });
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone({ freq: f, type: 'sine', t: 0.62 + i * 0.05, dur: 0.5, vol: 0.055 }));
  noise({ t: 0.5, dur: 0.5, vol: 0.035, type: 'highpass', f0: 5000, q: 0.7 });
}
function sndFail() {
  [[392, 0], [329.6, 0.16], [261.6, 0.32], [196, 0.5]].forEach(([f, t]) => tone({ freq: f, to: f * 0.94, type: 'triangle', t, dur: 0.34, vol: 0.095 }));
}
function sndHeartbeat(strong) {
  const v = strong ? 0.15 : 0.10;
  tone({ freq: 72, to: 44, type: 'sine', dur: 0.1, vol: v });
  tone({ freq: 64, to: 40, type: 'sine', t: 0.13, dur: 0.11, vol: v * 0.7 });
}
function sndBell() {
  tone({ freq: 988, type: 'sine', dur: 0.3, vol: 0.075 });
  tone({ freq: 1319, type: 'sine', t: 0.07, dur: 0.35, vol: 0.055 });
}
function sndThud() {
  noise({ dur: 0.09, vol: 0.16, type: 'lowpass', f0: 240, q: 0.8 });
  tone({ freq: 96, to: 50, type: 'sine', dur: 0.12, vol: 0.18 });
}
function sndWhooshSmall() {
  noise({ dur: 0.18, vol: 0.09, type: 'bandpass', f0: 600, f1: 1600, q: 1.2 });
  tone({ freq: 1500, to: 2100, type: 'sine', dur: 0.12, vol: 0.055 });
}
function sndPress() {
  tone({ freq: 560, to: 760, type: 'sine', dur: 0.07, vol: 0.085 });
}

// ============================================================ assets
function loadImage(key, src) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => { imageStats[key] = true; resolve(true); };
    im.onerror = () => { imageStats[key] = false; console.error('image failed: ' + src); resolve(false); };
    im.src = src;
    IMG[key] = im;
  });
}
function loadAssets() {
  const jobs = [];
  jobs.push(loadImage('bg', 'assets/art/bg/ev_fish_market.webp'));
  const prefix = breedSpritePrefix();
  CAT_KEYS.forEach((kname) => jobs.push(loadImage('cat_' + kname, `assets/sprites/${prefix}_${CAT_SPRITE_CUT[kname]}.webp`)));
  return Promise.all(jobs).then(() => {
    assetsReady = true;
    buildFishSprites();
    computeLayout();
    buildLayers();
    resize();
    setupV47UI();
  });
}

// ============================================================ layout
const OWNER_SCALE = 0.88;
function computeLayout() {
  L.owner = { x: W * 0.805, y: H * 0.578 };
  // three fish piled on the blue basin (basin interior: x 105..250, y 498..535 in 390x844)
  L.fish = [
    { x: W * 0.385, y: H * 0.612, len: 64, ang: -0.14, face: -1 },
    { x: W * 0.505, y: H * 0.604, len: 82, ang: -0.02, face: -1 },
    { x: W * 0.565, y: H * 0.650, len: 96, ang: -0.05, face: 1 },
  ];
  L.way = [
    { p: 0,   x: W * 0.500, y: H * 0.917 },
    { p: 30,  x: W * 0.742, y: H * 0.856 },
    { p: 60,  x: W * 0.815, y: H * 0.770 },
    { p: 100, x: W * 0.595, y: H * 0.752 },
  ];
  // inner water surface of the basin (rough parallelogram following its rim)
  L.ice = [
    [W * 0.277, H * 0.607], [W * 0.636, H * 0.594], [W * 0.604, H * 0.631], [W * 0.316, H * 0.626],
  ];
  L.cone = { ax: L.owner.x - 6, ay: L.owner.y - 132 * OWNER_SCALE, base: Math.PI * 0.53, half: 0.30, len: H * 0.62 };
}

function pathPos(p) {
  const way = L.way;
  p = clamp(p, 0, 100);
  for (let i = 0; i < way.length - 1; i++) {
    const a = way[i], b = way[i + 1];
    if (p <= b.p || i === way.length - 2) {
      const u = (p - a.p) / (b.p - a.p);
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), dx: b.x - a.x, dy: b.y - a.y, seg: i };
    }
  }
  const last = way[way.length - 1];
  return { x: last.x, y: last.y, dx: 0, dy: 0, seg: way.length - 2 };
}
function checkpointFor(p) {
  if (p >= 60) return 60;
  if (p >= 30) return 30;
  return 0;
}

// ============================================================ prerender: fish sprites
function drawFishShape(c, def, Lg, withEye) {
  const hl = Lg / 2;
  const Hh = Lg * 0.17;

  // tail fin
  c.beginPath();
  c.moveTo(-hl * 0.66, 0);
  c.quadraticCurveTo(-hl * 0.84, -Lg * 0.05, -hl * 0.99, -Lg * 0.145);
  c.quadraticCurveTo(-hl * 0.86, 0, -hl * 0.99, Lg * 0.145);
  c.quadraticCurveTo(-hl * 0.84, Lg * 0.05, -hl * 0.66, 0);
  c.closePath();
  c.fillStyle = def.cFin; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(40,45,52,.5)'; c.lineWidth = Math.max(1, Lg * 0.014); c.stroke();

  // dorsal fin
  c.beginPath();
  c.moveTo(hl * 0.28, -Lg * 0.125);
  c.quadraticCurveTo(hl * 0.02, -Lg * 0.27, -hl * 0.5, -Lg * 0.055);
  c.closePath();
  c.fillStyle = def.cFin; c.fill(); c.globalAlpha = 0.9;
  c.beginPath(); c.moveTo(-hl * 0.06, -Lg * 0.12); c.quadraticCurveTo(-hl * 0.08, -Lg * 0.21, -hl * 0.3, -Lg * 0.1);
  c.lineTo(-hl * 0.06, -Lg * 0.12); c.closePath(); c.globalAlpha = 0.55; c.fillStyle = def.cTop; c.fill(); c.globalAlpha = 1;

  // body
  const body = new Path2D();
  body.moveTo(hl * 0.92, 0);
  body.bezierCurveTo(hl * 0.72, -Hh * 1.02, -hl * 0.10, -Hh * 1.10, -hl * 0.70, -Hh * 0.26);
  body.lineTo(-hl * 0.70, Hh * 0.26);
  body.bezierCurveTo(-hl * 0.10, Hh * 1.10, hl * 0.70, Hh * 0.96, hl * 0.92, 0);
  body.closePath();

  const g = c.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, def.cTop);
  g.addColorStop(0.44, def.cMid);
  g.addColorStop(0.80, def.cBelly);
  g.addColorStop(1, def.cBelly);
  c.fillStyle = g; c.fill(body);

  // clipped details: bars, lateral line, sheen
  c.save();
  c.clip(body);
  if (def.bars > 0) {
    c.strokeStyle = def.cStripe; c.lineCap = 'round';
    for (let i = 0; i < def.bars; i++) {
      const u = i / (def.bars - 1);
      const x = lerp(-hl * 0.56, hl * 0.52, u);
      c.globalAlpha = 0.50;
      c.lineWidth = Lg * 0.036;
      c.beginPath();
      c.moveTo(x, -Hh * 1.05);
      c.quadraticCurveTo(x + Lg * 0.045, -Hh * 0.50, x - Lg * 0.012, Hh * (0.05 + def.barH));
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // lateral line
  c.strokeStyle = def.line; c.lineWidth = Lg * 0.022; c.globalAlpha = 0.7;
  c.beginPath(); c.moveTo(hl * 0.55, -Hh * 0.06); c.quadraticCurveTo(0, Hh * 0.06, -hl * 0.66, 0); c.stroke();
  c.globalAlpha = 1;
  // belly sheen
  c.fillStyle = 'rgba(255,255,255,.36)';
  c.beginPath(); c.ellipse(hl * 0.08, Hh * 0.62, hl * 0.55, Hh * 0.30, -0.02, 0, Math.PI * 2); c.fill();
  // top highlight sheen
  c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = Lg * 0.026; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hl * 0.42, -Hh * 0.63); c.quadraticCurveTo(hl * 0.05, -Hh * 0.86, -hl * 0.28, -Hh * 0.66); c.stroke();
  c.restore();

  // body outline
  c.strokeStyle = 'rgba(34,42,50,.58)'; c.lineWidth = Math.max(1.1, Lg * 0.016); c.lineJoin = 'round'; c.stroke(body);

  // pectoral fin
  c.beginPath();
  c.moveTo(hl * 0.22, Hh * 0.18);
  c.quadraticCurveTo(hl * 0.10, Hh * 0.72, hl * 0.02, Hh * 0.52);
  c.quadraticCurveTo(hl * 0.10, Hh * 0.28, hl * 0.22, Hh * 0.18);
  c.closePath();
  c.fillStyle = def.cFin; c.globalAlpha = 0.85; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(40,45,52,.45)'; c.lineWidth = Math.max(0.9, Lg * 0.012); c.stroke();

  if (withEye) {
    // gill arc
    c.strokeStyle = 'rgba(40,45,52,.42)'; c.lineWidth = Math.max(1, Lg * 0.016);
    c.beginPath(); c.arc(hl * 0.52, 0, Lg * 0.115, -1.0, 1.0); c.stroke();
    // eye
    const ex = hl * 0.66, ey = -Hh * 0.22;
    c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(ex, ey, Lg * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(34,42,50,.7)'; c.lineWidth = Math.max(1, Lg * 0.014); c.stroke();
    c.fillStyle = '#1c232a'; c.beginPath(); c.arc(ex + Lg * 0.01, ey, Lg * 0.034, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - Lg * 0.004, ey - Lg * 0.014, Lg * 0.012, 0, Math.PI * 2); c.fill();
    if (def.key === 'bream') {
      c.strokeStyle = '#f6c453'; c.lineWidth = Lg * 0.018; c.beginPath(); c.arc(ex, ey, Lg * 0.062, 0, Math.PI * 2); c.stroke();
    }
    // mouth
    c.strokeStyle = 'rgba(40,30,25,.62)'; c.lineWidth = Math.max(1, Lg * 0.018); c.lineCap = 'round';
    c.beginPath(); c.moveTo(hl * 0.90, Lg * 0.02); c.lineTo(hl * 0.80, Lg * 0.045); c.stroke();
  }
}

function buildFishSprites() {
  fishSprites.length = 0;
  fishThumbs = ['', '', ''];
  FISH.forEach((def, i) => {
    const sp = buildFishSprite(def, def.len, 2.2, true);
    fishSprites.push(sp);
    fishThumbs[i] = sp.canvas.toDataURL('image/png');
  });
  // fill DOM slots
  elFishSlots.innerHTML = FISH.map((f, i) => '<div class="slot" data-i="' + i + '"><img alt="' + f.name + '" src="' + fishThumbs[i] + '" draggable="false"></div>').join('');
  elResultFish.innerHTML = FISH.map((f, i) => '<img alt="' + f.name + '" data-i="' + i + '" src="' + fishThumbs[i] + '" draggable="false">').join('');
}

function buildFishSprite(def, len, pxScale, withEye) {
  const w = Math.ceil(len * 1.12), h = Math.ceil(len * 0.62);
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * pxScale); cv.height = Math.round(h * pxScale);
  const c = cv.getContext('2d');
  c.scale(pxScale, pxScale);
  c.translate(w / 2, h / 2 + h * 0.01);
  drawFishShape(c, def, len, withEye);
  return { canvas: cv, w, h, def };
}

// ============================================================ prerender: layers & props
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ell(c, x, y, rx, ry, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

let grainPattern = null;
function makeGrain() {
  const n = 96;
  const cv = document.createElement('canvas');
  cv.width = n; cv.height = n;
  const c = cv.getContext('2d');
  const im = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = Math.floor(Math.random() * 255);
    im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = Math.floor(Math.random() * 30);
  }
  c.putImageData(im, 0, 0);
  return cv;
}
let grainCv = null;

function buildLayers() {
  if (!assetsReady || !W || !H) return;
  const lw = Math.max(2, Math.round(W * k)), lh = Math.max(2, Math.round(H * k));

  // ---- back layer
  layerBack = document.createElement('canvas'); layerBack.width = lw; layerBack.height = lh;
  let c = layerBack.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);

  // background image, cover
  const bg = IMG.bg;
  if (bg && bg.naturalWidth) {
    const sc = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
    const dw = bg.naturalWidth * sc, dh = bg.naturalHeight * sc;
    c.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, W, H);
  }

  // warm sunset grade + deep alley floor
  let g = c.createRadialGradient(W * 0.76, H * 0.10, 10, W * 0.76, H * 0.10, W * 0.95);
  g.addColorStop(0, 'rgba(255,206,140,0.24)'); g.addColorStop(0.55, 'rgba(255,180,110,0.06)'); g.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, H * 0.60, 0, H);
  g.addColorStop(0, 'rgba(26,18,14,0)'); g.addColorStop(1, 'rgba(24,17,14,0.44)');
  c.fillStyle = g; c.fillRect(0, H * 0.60, W, H * 0.40);
  g = c.createLinearGradient(0, 0, 0, H * 0.13);
  g.addColorStop(0, 'rgba(20,13,10,0.50)'); g.addColorStop(1, 'rgba(20,13,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H * 0.13);
  // side vignette
  g = c.createLinearGradient(0, 0, W * 0.09, 0);
  g.addColorStop(0, 'rgba(18,12,10,0.34)'); g.addColorStop(1, 'rgba(18,12,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, W * 0.09, H);
  g = c.createLinearGradient(W, 0, W * 0.91, 0);
  g.addColorStop(0, 'rgba(18,12,10,0.34)'); g.addColorStop(1, 'rgba(18,12,10,0)');
  c.fillStyle = g; c.fillRect(W * 0.91, 0, W * 0.09, H);

  // --- frosty ice bed inside the fish basin (soft, follows the basin)
  const q = L.ice;
  c.save();
  c.beginPath(); c.moveTo(q[0][0], q[0][1]);
  c.quadraticCurveTo(lerp(q[0][0], q[1][0], 0.5), q[0][1] - 3, q[1][0], q[1][1]);
  c.lineTo(q[2][0], q[2][1]);
  c.quadraticCurveTo(lerp(q[3][0], q[2][0], 0.5), q[3][1] + 3, q[3][0], q[3][1]);
  c.closePath();
  let ig = c.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
  ig.addColorStop(0, 'rgba(232,247,251,0.80)'); ig.addColorStop(0.55, 'rgba(196,226,236,0.62)'); ig.addColorStop(1, 'rgba(150,196,212,0.55)');
  c.fillStyle = ig; c.fill();
  c.restore();
  drawIceDetails(c, q);
  // shadow of the fish pile falling on the basin front
  const pileCx = W * 0.475, pileCy = H * 0.638;
  let pg = c.createRadialGradient(pileCx, pileCy, 6, pileCx, pileCy, W * 0.36);
  pg.addColorStop(0, 'rgba(12,36,52,0.46)'); pg.addColorStop(1, 'rgba(12,36,52,0)');
  c.save(); c.translate(pileCx, pileCy); c.scale(1, 0.42); c.translate(-pileCx, -pileCy);
  c.fillStyle = pg; c.beginPath(); c.arc(pileCx, pileCy, W * 0.36, 0, Math.PI * 2); c.fill(); c.restore();

  // --- soft shadows at hiding spots
  const spots = [[0.50, 0.918, 66, 15], [0.742, 0.862, 42, 11], [0.815, 0.778, 42, 11], [0.595, 0.762, 56, 13]];
  spots.forEach(([fx, fy, rx, ry]) => {
    const sx = W * fx, sy = H * fy;
    const sg = c.createRadialGradient(sx, sy, 2, sx, sy, rx);
    sg.addColorStop(0, 'rgba(20,14,10,0.34)'); sg.addColorStop(1, 'rgba(20,14,10,0)');
    c.save(); c.translate(sx, sy); c.scale(1, ry / rx); c.translate(-sx, -sy);
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, rx, 0, Math.PI * 2); c.fill(); c.restore();
  });

  // --- paw print trail along the route
  drawPawTrail(c);

  // --- paper grain
  if (!grainCv) grainCv = makeGrain();
  if (!grainPattern) grainPattern = c.createPattern(grainCv, 'repeat');
  c.save(); c.globalAlpha = 0.5; c.globalCompositeOperation = 'overlay'; c.fillStyle = grainPattern; c.fillRect(0, 0, W, H); c.restore();

  // ---- front layer (props in front of the cat + foreground vignette)
  layerFront = document.createElement('canvas'); layerFront.width = lw; layerFront.height = lh;
  c = layerFront.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);

  // start crate (right of the start point)
  drawCrate(c, W * 0.845, H * 0.930, W * 0.270, H * 0.090, -0.035);
  // checkpoint props at the right edge
  drawBasketStack(c, W * 0.972, H * 0.880, 0.82);
  drawBarrel(c, W * 0.985, H * 0.800, 0.82);

  // foreground bottom vignette
  g = c.createLinearGradient(0, H * 0.86, 0, H);
  g.addColorStop(0, 'rgba(16,11,9,0)'); g.addColorStop(1, 'rgba(16,11,9,0.55)');
  c.fillStyle = g; c.fillRect(0, H * 0.86, W, H * 0.14);

  layersBuilt = true;
}

function drawIceDetails(c, q) {
  c.save();
  c.beginPath(); c.moveTo(q[0][0], q[0][1]);
  c.quadraticCurveTo(lerp(q[0][0], q[1][0], 0.5), q[0][1] - 3, q[1][0], q[1][1]);
  c.lineTo(q[2][0], q[2][1]);
  c.quadraticCurveTo(lerp(q[3][0], q[2][0], 0.5), q[3][1] + 3, q[3][0], q[3][1]);
  c.closePath();
  c.clip();
  // frost strokes
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const fx = lerp(q[0][0], q[1][0], (i * 0.173 + 0.06) % 1);
    const fy = lerp(q[0][1], q[3][1], (i * 0.291 + 0.12) % 1);
    c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 13 + (i % 4) * 4, fy - 3 + (i % 3) * 1.5); c.stroke();
  }
  // ice cubes
  for (let i = 0; i < 5; i++) {
    const fx = lerp(q[0][0], q[1][0], 0.10 + i * 0.19);
    const fy = lerp(q[0][1], q[3][1], 0.24 + ((i * 37) % 10) / 22);
    c.save(); c.translate(fx, fy); c.rotate(0.15 * ((i % 3) - 1));
    c.fillStyle = 'rgba(255,255,255,0.42)'; rr(c, -6, -4, 12, 8, 2); c.fill();
    c.strokeStyle = 'rgba(150,196,214,0.55)'; c.lineWidth = 1; c.stroke();
    c.restore();
  }
  c.restore();
  // front rim frost highlight
  c.save();
  c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(q[3][0], q[3][1] + 1); c.lineTo(q[2][0], q[2][1] + 1); c.stroke();
  c.restore();
}

function drawPawTrail(c) {
  let acc = 5;
  let flip = 1;
  for (let d = 6; d <= 96; d += 6.5) {
    const pos = pathPos(d);
    const len = Math.hypot(pos.dx, pos.dy) || 1;
    const nx = -pos.dy / len, ny = pos.dx / len;
    const off = 7 * flip;
    const x = pos.x + nx * off, y = pos.y + ny * off + 4;
    const ang = Math.atan2(pos.dy, pos.dx) + Math.PI / 2;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = 'rgba(255,240,214,' + (0.30 - d * 0.0012) + ')';
    ell(c, 0, 2.6, 3.4, 2.7); c.fill();
    for (let t = -1; t <= 1; t++) { ell(c, t * 3, -1.4 - (t === 0 ? 1 : 0), 1.35, 1.6); c.fill(); }
    c.restore();
    flip = -flip;
    acc += 6.5;
  }
}

function drawCrate(c, cx, cy, w, h, rot) {
  c.save();
  c.translate(cx, cy); c.rotate(rot);
  const x = -w / 2, y = -h / 2;
  // ground shadow
  c.fillStyle = 'rgba(15,10,8,0.42)'; ell(c, 2, h * 0.52, w * 0.56, h * 0.14); c.fill();
  // top face (a sliver above the front face)
  const topH = h * 0.24;
  let tg = c.createLinearGradient(0, y - topH, 0, y + 4);
  tg.addColorStop(0, '#c8975e'); tg.addColorStop(1, '#9c6c3b');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(x + 3, y + 2); c.lineTo(x + 12, y - topH); c.lineTo(x + w - 2, y - topH); c.lineTo(x + w - 8, y + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(66,40,18,.55)'; c.lineWidth = 1.4; c.stroke();
  // fish tail peeking over the top
  c.save(); c.translate(x + w * 0.64, y - topH + 1); c.rotate(-0.35);
  c.fillStyle = '#8fb1c4'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-7, -15, -2, -26); c.quadraticCurveTo(4, -16, 11, -22); c.quadraticCurveTo(9, -9, 9, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(34,42,50,.5)'; c.lineWidth = 1; c.stroke();
  c.restore();
  // front face planks
  let fg = c.createLinearGradient(0, y, 0, y + h);
  fg.addColorStop(0, '#b57e46'); fg.addColorStop(0.55, '#96622f'); fg.addColorStop(1, '#734a23');
  c.fillStyle = fg; rr(c, x + 3, y + 2, w - 8, h, 4); c.fill();
  c.strokeStyle = 'rgba(60,36,16,.7)'; c.lineWidth = 1.6; c.stroke();
  // plank gaps
  c.strokeStyle = 'rgba(58,34,14,.5)'; c.lineWidth = 1.3;
  for (let i = 1; i < 4; i++) { const py = y + 2 + (h * i) / 4; c.beginPath(); c.moveTo(x + 5, py); c.lineTo(x + w - 7, py); c.stroke(); }
  // highlight slats
  c.strokeStyle = 'rgba(255,222,170,.30)'; c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) { const py = y + 2 + (h * i) / 4 + 3; c.beginPath(); c.moveTo(x + 8, py); c.lineTo(x + w - 10, py); c.stroke(); }
  // vertical corner posts
  c.fillStyle = '#6d4620'; rr(c, x + 1, y + 2, 8, h, 2); c.fill(); rr(c, x + w - 14, y + 2, 8, h, 2); c.fill();
  c.fillStyle = 'rgba(255,220,170,.22)'; c.fillRect(x + 3, y + 6, 2, h - 8);
  // nails
  c.fillStyle = 'rgba(50,30,14,.8)';
  [[x + 5, y + 8], [x + w - 10, y + 8], [x + 5, y + h - 4], [x + w - 10, y + h - 4]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 1.5, 0, 7); c.fill(); });
  // "생선" stamp
  c.save(); c.translate(x + w * 0.5, y + h * 0.52); c.rotate(-0.03);
  c.fillStyle = 'rgba(255,238,205,.82)'; rr(c, -19, -11, 38, 22, 4); c.fill();
  c.strokeStyle = 'rgba(150,40,30,.7)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = 'rgba(160,42,30,.88)'; c.font = '900 13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('생선', 0, 1);
  c.restore();
  c.restore();
}

function drawBasketStack(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy); c.scale(s, s);
  const w = 86, h = 30;
  c.fillStyle = 'rgba(15,10,8,0.38)'; ell(c, -6, h * 0.95, w * 0.52, 11); c.fill();
  for (let i = 0; i < 2; i++) {
    const y = i * -20;
    let g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, '#c79a5c'); g.addColorStop(1, '#84572a');
    c.fillStyle = g; ell(c, 0, y, w / 2, h / 2); c.fill();
    c.strokeStyle = 'rgba(70,42,18,.7)'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(90,56,24,.45)'; c.lineWidth = 1.2;
    for (let j = -2; j <= 2; j++) { c.beginPath(); c.ellipse(0, y, (w / 2) * Math.abs(j) / 2.6, (h / 2) * Math.abs(j) / 2.6, 0, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = 'rgba(255,230,180,.25)'; ell(c, -10, y - 7, 22, 5); c.fill();
  }
  // silver fish peeking from the top basket
  c.save(); c.translate(-14, -44); c.rotate(-0.5);
  c.fillStyle = '#a9c6d5'; c.beginPath(); c.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5f8398'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-34, -7); c.lineTo(-32, 0); c.lineTo(-34, 7); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(34,42,50,.45)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2); c.stroke();
  c.restore();
  c.restore();
}

function drawBarrel(c, cx, cy, s) {
  c.save();
  c.translate(cx, cy); c.scale(s, s);
  const w = 72, h = 84;
  c.fillStyle = 'rgba(15,10,8,0.38)'; ell(c, -8, h * 0.46, w * 0.52, 12); c.fill();
  let g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#6b4523'); g.addColorStop(0.45, '#a9743e'); g.addColorStop(1, '#6f4823');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-w * 0.42, -h / 2); c.lineTo(w * 0.42, -h / 2); c.lineTo(w * 0.48, 0); c.lineTo(w * 0.42, h / 2); c.lineTo(-w * 0.42, h / 2); c.lineTo(-w * 0.48, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(56,32,12,.72)'; c.lineWidth = 1.6; c.stroke();
  // staves
  c.strokeStyle = 'rgba(56,32,12,.4)'; c.lineWidth = 1.1;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 11, -h / 2 + 2); c.lineTo(i * 12.5, h / 2 - 2); c.stroke(); }
  // hoops
  c.strokeStyle = '#4a4038'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-w * 0.45, -h * 0.26); c.lineTo(w * 0.45, -h * 0.26); c.stroke();
  c.beginPath(); c.moveTo(-w * 0.46, h * 0.24); c.lineTo(w * 0.46, h * 0.24); c.stroke();
  c.strokeStyle = 'rgba(255,235,200,.22)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(-w * 0.44, -h * 0.29); c.lineTo(w * 0.44, -h * 0.29); c.stroke();
  // top rim
  c.fillStyle = '#7a5229'; ell(c, 0, -h / 2, w * 0.42, 9); c.fill();
  c.fillStyle = '#3d2a18'; ell(c, 0, -h / 2, w * 0.34, 6.5); c.fill();
  c.strokeStyle = 'rgba(56,32,12,.7)'; c.lineWidth = 1.5; ell(c, 0, -h / 2, w * 0.42, 9); c.stroke();
  c.restore();
}

// ============================================================ owner drawing
// v4.7 — 한국 전통시장(수산시장) 생선가게 사장님 (대선님 지시: 일본풍 하치마키·조리복 제거)
//   · 챙 있는 남청색 캡모자(뒤: 뒤통수+조절끈, 앞: 모자 챙 + 챙 그늘)
//   · 회색·베이지 체크 남방 + 짙은 청록 방수 고무 앞치마(목 일자 스트랩·주머니·젖은 광택) + 팔토시
//   · 빨간 고무장갑(양손) + 짙은 회색 고무장화
//   · 파란 플라스틱 물통(바가지) + 나무 빗자루
const OWNER_COL = {
  skin: '#f2c69e', skinLight: '#f9d9b8', skinDark: '#dba57c',
  hair: '#3b3530', hairLight: '#5a5249', hairGrey: '#9a938a',
  cap: '#2b4066', capDark: '#1f3050', capBrim: '#182640', capLight: '#44608c',
  shirt: '#d9d2c1', shirtLine: 'rgba(108,100,86,.42)', shirtDark: '#b7ae9b',
  sleeve: '#9cb6ca', sleeveDark: '#7d99af', sleeveLight: '#c3d6e2',
  apron: '#2e4f63', apronDark: '#20394a', apronLight: '#3f6b86', strap: '#3a627b',
  glove: '#d9382a', gloveLight: '#f06452', gloveDark: '#a3271c',
  boot: '#2c3138', bootLight: '#454d58', bootSole: '#14161a',
  pants: '#484d56',
  bucket: '#3b7fc4', bucketLight: '#62a6e4', bucketDark: '#275b93',
};

function poseForPhase(ph) {
  if (ph === 'warn') return 'warn';
  if (ph === 'look') return 'front';
  if (ph === 'caught') return 'angry';
  return 'back';
}

function ownerPlaid(c, x, y, w, h, r, base, line) {
  c.save();
  c.beginPath();
  rr(c, x, y, w, h, r);
  c.fillStyle = base;
  c.fill();
  c.clip();
  c.strokeStyle = line;
  c.lineWidth = 1.4;
  for (let i = -h; i < w + 4; i += 8) {
    c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + h); c.stroke();
  }
  for (let j = 5; j < h; j += 8) {
    c.beginPath(); c.moveTo(x, y + j); c.lineTo(x + w, y + j); c.stroke();
  }
  c.restore();
}

function drawOwner(c, tNow) {
  const ox = L.owner.x, oy = L.owner.y;
  // ground shadow
  c.save();
  c.fillStyle = 'rgba(14,10,8,0.42)';
  c.beginPath(); c.ellipse(ox, oy + 3, 42, 11, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  // pose flip animation
  let pose = owner.curPose;
  let sx = 1;
  if (owner.switchT < SWITCH_DUR && owner.prevPose !== owner.curPose) {
    const u = owner.switchT / SWITCH_DUR;
    sx = Math.max(0.10, Math.abs(Math.cos(Math.PI * u)));
    pose = u < 0.5 ? owner.prevPose : owner.curPose;
  }
  let rot = 0, jx = 0, jy = 0;
  if (pose === 'angry') {
    const a = Math.max(0, 1 - owner.t / 0.5);
    rot = Math.sin(tNow * 46) * 0.035 * (0.4 + a);
    jx = Math.sin(tNow * 58) * 2.2 * a;
  } else if (pose === 'warn') {
    rot = -0.035 + Math.sin(tNow * 3.2) * 0.012;
  } else if (pose === 'back') {
    jy = Math.sin(tNow * 2.1) * 1.1;
  } else if (pose === 'front') {
    rot = Math.sin(tNow * 5.5) * 0.014;
  }

  c.save();
  c.translate(ox + jx, oy + jy);
  c.rotate(rot);
  c.scale(sx * OWNER_SCALE, OWNER_SCALE);
  drawOwnerPose(c, pose, tNow);
  c.restore();
}

// 파란 플라스틱 물통(바가지) — 사장님 옆에 항상 놓여 있는 한국 시장 소품
function drawBlueBucket(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // handle
  c.strokeStyle = '#1c3c62'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -30, 17.5, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  // body
  const bg = c.createLinearGradient(0, -32, 0, 2);
  bg.addColorStop(0, OWNER_COL.bucketLight); bg.addColorStop(0.45, OWNER_COL.bucket); bg.addColorStop(1, OWNER_COL.bucketDark);
  c.fillStyle = bg;
  c.beginPath(); c.moveTo(-18, -30); c.lineTo(-13, -1); c.quadraticCurveTo(0, 5, 13, -1); c.lineTo(18, -30); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(18,42,76,.62)'; c.lineWidth = 1.5; c.stroke();
  // rim
  c.fillStyle = OWNER_COL.bucketLight;
  c.beginPath(); c.ellipse(0, -30, 18.5, 5.2, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(18,42,76,.68)'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = 'rgba(170,220,248,.9)';
  c.beginPath(); c.ellipse(0, -29.4, 14, 3.2, 0, 0, Math.PI * 2); c.fill();
  // body rib shine
  c.fillStyle = 'rgba(255,255,255,.22)';
  rr(c, -11, -24, 4.4, 17, 2.2); c.fill();
  c.restore();
}

function ownerArm(c, shx, shy, hx, hy) {
  const mx = (shx + hx) / 2 + (hx - shx) * 0.1, my = (shy + hy) / 2 + 2;
  // outline pass
  c.strokeStyle = 'rgba(56,40,26,.58)'; c.lineWidth = 15.2; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(shx, shy); c.lineTo(mx, my); c.lineTo(hx, hy); c.stroke();
  // shirt upper sleeve
  const ux = lerp(shx, mx, 0.58), uy = lerp(shy, my, 0.58);
  c.strokeStyle = OWNER_COL.shirt; c.lineWidth = 12.2;
  c.beginPath(); c.moveTo(shx, shy); c.lineTo(ux, uy); c.stroke();
  // arm sleeve (팔토시) elbow → wrist
  const ex = lerp(shx, mx, 0.42), ey = lerp(shy, my, 0.42);
  c.strokeStyle = OWNER_COL.sleeve; c.lineWidth = 12.0;
  c.beginPath(); c.moveTo(ex, ey); c.lineTo(mx, my); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = OWNER_COL.sleeveDark; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(ex, ey + 4.6); c.lineTo(mx, my + 4.6); c.lineTo(hx, hy + 4.6); c.stroke();
  // sleeve elastic band
  const ang = Math.atan2(hy - my, hx - mx);
  c.save(); c.translate(lerp(mx, hx, 0.42), lerp(my, hy, 0.42)); c.rotate(ang + Math.PI / 2);
  c.fillStyle = 'rgba(40,62,84,.55)'; rr(c, -6.2, -1.6, 12.4, 3.2, 1.6); c.fill();
  c.restore();
  // light pass
  c.strokeStyle = 'rgba(255,250,238,.4)'; c.lineWidth = 2.0;
  c.beginPath(); c.moveTo(shx - 2, shy - 3); c.lineTo(mx - 2, my - 3); c.stroke();
  // red rubber glove
  ownerGlove(c, hx, hy, ang);
}

function ownerGlove(c, x, y, ang) {
  c.save();
  c.translate(x, y);
  c.rotate((ang || 0) + Math.PI / 2);
  // cuff (red rubber glove opening)
  c.fillStyle = OWNER_COL.gloveDark;
  rr(c, -6.8, -9.4, 13.6, 5.2, 2.4); c.fill();
  // glove palm
  c.fillStyle = OWNER_COL.glove;
  c.beginPath(); c.arc(0, 0.4, 7.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(92,20,12,.66)'; c.lineWidth = 1.3; c.stroke();
  // rubber highlight
  c.fillStyle = OWNER_COL.gloveLight;
  c.beginPath(); c.arc(-2.3, -1.8, 2.6, 0, Math.PI * 2); c.fill();
  // thumb
  c.fillStyle = OWNER_COL.glove;
  c.beginPath(); c.ellipse(6.2, 2.2, 2.6, 3.6, 0.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(92,20,12,.6)'; c.lineWidth = 1.1; c.stroke();
  c.restore();
}

function drawBroom(c, x0, y0, x1, y1) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#5d3a1a'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = '#9a6a36'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = 'rgba(255,228,176,.5)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0 - 0.8, y0 - 1.4); c.lineTo(x1 - 0.8, y1 - 1.4); c.stroke();
  c.translate(x1, y1); c.rotate(ang);
  // bristles
  for (let i = -5; i <= 5; i++) {
    const sy = i * 2.4, ey = i * 3.7;
    c.strokeStyle = i % 2 ? '#cf9c45' : '#aa7a32'; c.lineWidth = 2.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(4, sy); c.quadraticCurveTo(22, sy * 1.08, 40 + (i % 3), ey); c.stroke();
  }
  // cap + tie
  c.fillStyle = '#6b4526'; rr(c, -5, -7.5, 11, 15, 3); c.fill();
  c.strokeStyle = 'rgba(40,24,10,.6)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#5b3c20'; rr(c, 3, -8.5, 5, 17, 2); c.fill();
  c.restore();
}

// 남청색 캡모자 — 뒤통수에서 본 모습 (뒤: 조절끈·버클, 이음선, 꼭지)
function drawCapBack(c, hy) {
  c.save();
  c.translate(0, hy - 2);
  c.rotate(0.015);
  // crown dome (upper half)
  c.fillStyle = OWNER_COL.cap;
  c.beginPath(); c.arc(0, 0, 25.5, Math.PI, 0); c.closePath(); c.fill();
  // crown seams
  c.strokeStyle = 'rgba(12,20,36,.5)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(0, -25.2); c.quadraticCurveTo(-9, -16, -17, -5); c.moveTo(0, -25.2); c.quadraticCurveTo(9, -16, 17, -5); c.stroke();
  // low band
  c.fillStyle = OWNER_COL.capDark;
  rr(c, -25.5, -9, 51, 13.5, 5.5); c.fill();
  // back opening arch (shows hair)
  c.fillStyle = OWNER_COL.hair;
  c.beginPath(); c.moveTo(-11, 2); c.quadraticCurveTo(0, -9, 11, 2); c.closePath(); c.fill();
  // adjuster strap + buckle
  c.fillStyle = '#121a2a'; rr(c, -10, -3.4, 20, 5.4, 2.2); c.fill();
  c.fillStyle = '#c9b27a'; rr(c, -3.2, -3.8, 6.4, 4.4, 1.4); c.fill();
  c.fillStyle = '#8f7a48'; rr(c, -1.2, -2.4, 2.4, 1.8, 0.6); c.fill();
  // top button
  c.fillStyle = OWNER_COL.capLight; c.beginPath(); c.arc(0, -25.2, 3.2, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(12,20,36,.6)'; c.lineWidth = 1.2; c.stroke();
  // outline
  c.strokeStyle = 'rgba(14,22,38,.66)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, 0, 25.5, Math.PI, 0); c.closePath(); c.stroke();
  rr(c, -25.5, -9, 51, 13.5, 5.5); c.stroke();
  c.restore();
}

// 남청색 캡모자 — 앞모습 (챙 + 이음선 + 물고기 자수 마크)
function drawCapFront(c, hy, tilt = 0) {
  c.save();
  c.translate(0, hy - 5);
  c.rotate(tilt);
  // crown
  const cg = c.createLinearGradient(0, -26, 0, 4);
  cg.addColorStop(0, OWNER_COL.capLight); cg.addColorStop(0.55, OWNER_COL.cap); cg.addColorStop(1, OWNER_COL.capDark);
  c.fillStyle = cg;
  c.beginPath(); c.arc(0, 0, 25.8, Math.PI, 0); c.closePath(); c.fill();
  // seams
  c.strokeStyle = 'rgba(12,20,36,.5)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(0, -25.6); c.lineTo(0, -2); c.moveTo(-10, -24.2); c.quadraticCurveTo(-15, -13, -17, -2); c.moveTo(10, -24.2); c.quadraticCurveTo(15, -13, 17, -2); c.stroke();
  // small stitched fish mark on the crown
  c.save(); c.translate(0, -12); c.rotate(-0.06); c.globalAlpha = 0.92;
  c.fillStyle = '#f1e2b8';
  ell(c, 1.4, 0, 5.4, 2.7); c.fill();
  c.beginPath(); c.moveTo(-4, 0); c.lineTo(-8.4, -2.8); c.lineTo(-7.6, 0); c.lineTo(-8.4, 2.8); c.closePath(); c.fill();
  c.fillStyle = '#2b4066'; c.beginPath(); c.arc(3.6, -0.5, 0.9, 0, Math.PI * 2); c.fill();
  c.restore();
  // brim (챙) — 앞으로 튀어나온 곡면
  const bg2 = c.createLinearGradient(0, 2, 0, 15);
  bg2.addColorStop(0, OWNER_COL.capBrim); bg2.addColorStop(1, '#0f1a30');
  c.fillStyle = bg2;
  c.beginPath();
  c.moveTo(-29, 1.2);
  c.quadraticCurveTo(0, 16.5, 29, 1.2);
  c.quadraticCurveTo(0, 5.4, -29, 1.2);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(8,14,26,.75)'; c.lineWidth = 1.6; c.stroke();
  // brim top highlight
  c.strokeStyle = 'rgba(126,158,212,.6)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-20, 2.8); c.quadraticCurveTo(0, 10.6, 20, 2.8); c.stroke();
  // crown outline
  c.strokeStyle = 'rgba(14,22,38,.68)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, 0, 25.8, Math.PI, 0); c.closePath(); c.stroke();
  // top button
  c.fillStyle = OWNER_COL.capLight; c.beginPath(); c.arc(0, -25.6, 3.0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(12,20,36,.6)'; c.lineWidth = 1.2; c.stroke();
  c.restore();
}

function drawOwnerPose(c, pose, tNow) {
  const by = pose === 'back' ? Math.sin(tNow * 2.1) * 1.2 : 0;
  const hy = -134;

  // 파란 플라스틱 물통(바가지) — 사장님 왼발 옆
  drawBlueBucket(c, -50, -2, 0.86);

  // ---- legs & dark rubber boots (all poses)
  c.fillStyle = OWNER_COL.pants;
  rr(c, -21, -60, 18, 44, 6); c.fill();
  rr(c, 3, -60, 18, 44, 6); c.fill();
  c.strokeStyle = 'rgba(18,20,26,.5)'; c.lineWidth = 1.2; c.stroke();
  // rubber boots
  c.fillStyle = OWNER_COL.boot;
  rr(c, -24, -23, 24, 23, 7); c.fill();
  rr(c, 1, -23, 24, 23, 7); c.fill();
  // boot gloss
  c.fillStyle = 'rgba(255,255,255,.16)';
  rr(c, -19, -20, 5, 11, 2.5); c.fill(); rr(c, 6, -20, 5, 11, 2.5); c.fill();
  // sole
  c.fillStyle = OWNER_COL.bootSole;
  rr(c, -25, -7, 26, 7, 3); c.fill(); rr(c, 0, -7, 26, 7, 3); c.fill();
  c.strokeStyle = 'rgba(10,12,16,.6)'; c.lineWidth = 1.2;
  rr(c, -24, -23, 24, 23, 7); c.stroke(); rr(c, 1, -23, 24, 23, 7); c.stroke();

  if (pose === 'back' || pose === 'warn') {
    // ---- torso (back): check shirt + apron neck strap + waist tie bow
    ownerPlaid(c, -29, -114 + by, 58, 64, 14, OWNER_COL.shirt, OWNER_COL.shirtLine);
    c.strokeStyle = 'rgba(70,60,46,.5)'; c.lineWidth = 1.4; c.stroke();
    // shirt yoke seam
    c.strokeStyle = 'rgba(96,88,74,.5)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-24, -100 + by); c.quadraticCurveTo(0, -92 + by, 24, -100 + by); c.stroke();
    // apron neck strap (loop around neck, seen on back)
    c.strokeStyle = OWNER_COL.strap; c.lineWidth = 4.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-13, -113 + by); c.quadraticCurveTo(0, -107 + by, 13, -113 + by); c.stroke();
    // apron waist tie band + bow at back
    c.fillStyle = OWNER_COL.apronDark; rr(c, -28, -74 + by, 56, 8, 3); c.fill();
    c.strokeStyle = 'rgba(14,26,36,.55)'; c.lineWidth = 1.2; rr(c, -28, -74 + by, 56, 8, 3); c.stroke();
    c.fillStyle = OWNER_COL.apron;
    c.beginPath(); c.ellipse(-8, -64 + by, 8.5, 4.8, -0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(8, -64 + by, 8.5, 4.8, 0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = OWNER_COL.apronDark; c.beginPath(); c.ellipse(0, -64 + by, 3.6, 4.4, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = OWNER_COL.apron; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-2, -61 + by); c.quadraticCurveTo(-6, -54 + by, -9, -47 + by); c.moveTo(2, -61 + by); c.quadraticCurveTo(6, -54 + by, 9, -47 + by); c.stroke();

    if (pose === 'back') {
      // arms sorting fish
      const hx1 = -35, hy1 = -64 + Math.sin(tNow * 2.6) * 2.5;
      const hx2 = 36, hy2 = -62 + Math.sin(tNow * 2.6 + 1.4) * 7;
      ownerArm(c, -27, -103 + by, hx1, hy1);
      ownerArm(c, 27, -103 + by, hx2, hy2);

      // wooden broom leaning beside him (left)
      drawBroom(c, -42, -4, -40, -112);

      // head (back): neck, ears, hair dome, cap back
      c.fillStyle = OWNER_COL.skinDark; rr(c, -7, -121 + by, 14, 14, 4); c.fill();
      c.fillStyle = OWNER_COL.skin; ell(c, -25.5, hy + 2, 5, 8); c.fill();
      c.strokeStyle = 'rgba(100,60,30,.5)'; c.lineWidth = 1.2; c.stroke();
      ell(c, 25.5, hy + 2, 5, 8); c.fill(); c.stroke();
      const hg = c.createRadialGradient(-8, hy - 8, 4, 0, hy, 29);
      hg.addColorStop(0, OWNER_COL.hairLight); hg.addColorStop(0.6, OWNER_COL.hair); hg.addColorStop(1, '#2b2723');
      c.fillStyle = hg; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
      // grey-flecked hair strokes at the nape
      c.strokeStyle = 'rgba(28,24,20,.4)'; c.lineWidth = 1.2; c.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8 - 2, hy + 6); c.quadraticCurveTo(i * 9 + 2, hy + 14, i * 7, hy + 22); c.stroke(); }
      c.strokeStyle = 'rgba(190,184,174,.5)'; c.lineWidth = 1.1;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8 + 4, hy + 14); c.lineTo(i * 7 + 3, hy + 21); c.stroke(); }
      drawCapBack(c, hy);
      c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.stroke();
    } else {
      // ---- WARN pose: body turned slightly, head peeking over right shoulder
      const hx1 = -35, hy1 = -66;
      ownerArm(c, -27, -103 + by, hx1, hy1);
      ownerArm(c, 29, -102 + by, 40, -80 + Math.sin(tNow * 8) * 1.5);

      c.fillStyle = OWNER_COL.skinDark; rr(c, -5, -121, 14, 14, 4); c.fill();
      // 3/4 head: skin base
      c.fillStyle = OWNER_COL.skin; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
      // short grey-flecked hair along the back-left edge (thin crescent, 3/4 view)
      c.fillStyle = OWNER_COL.hair;
      c.beginPath();
      c.arc(0, hy, 25.3, Math.PI * 0.52, Math.PI * 1.50);
      c.arc(3, hy, 23.4, Math.PI * 1.48, Math.PI * 0.54, true);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(200,194,182,.55)'; c.lineWidth = 1.3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-21.5, hy + 4); c.quadraticCurveTo(-20.5, hy + 11, -21, hy + 17); c.stroke();
      c.beginPath(); c.moveTo(-16, hy - 14); c.quadraticCurveTo(-19, hy - 8, -20.5, hy - 2); c.stroke();
      // ear
      c.fillStyle = OWNER_COL.skin; ell(c, -8.5, hy + 5, 4.0, 6.4); c.fill();
      c.strokeStyle = 'rgba(100,60,30,.55)'; c.lineWidth = 1.2; c.stroke();
      // cap (3/4): crown + brim peeking to the right
      c.save(); c.translate(0, hy - 11); c.rotate(-0.14);
      c.fillStyle = OWNER_COL.cap;
      c.beginPath(); c.arc(0, 0, 25.4, Math.PI * 0.9, Math.PI * 2.04); c.closePath(); c.fill();
      c.fillStyle = OWNER_COL.capDark; rr(c, -25.2, -4.4, 48, 10.6, 4.6); c.fill();
      // brim sticking out to the right (he turned his head)
      c.fillStyle = OWNER_COL.capBrim;
      c.beginPath(); c.moveTo(6, -1.4); c.quadraticCurveTo(26, 1.4, 35, 6.2); c.quadraticCurveTo(24, 10.4, 5, 5.4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(10,16,30,.7)'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = OWNER_COL.capLight; c.beginPath(); c.arc(0, -25.2, 2.8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(14,22,38,.66)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, 25.4, Math.PI * 0.9, Math.PI * 2.04); c.stroke();
      c.restore();
      // brim shadow over the eye
      c.fillStyle = 'rgba(24,28,44,.16)';
      c.beginPath(); c.moveTo(0, hy - 5); c.quadraticCurveTo(18, hy - 2, 26, hy + 4); c.quadraticCurveTo(14, hy + 7, 0, hy + 2); c.closePath(); c.fill();
      // eyebrow raised
      c.strokeStyle = '#4a4038'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(8, hy - 8); c.lineTo(21, hy - 10); c.stroke();
      // eye (profile looking right)
      c.fillStyle = '#fffdf4'; ell(c, 15.5, hy, 5.2, 5.6); c.fill();
      c.strokeStyle = 'rgba(50,32,20,.7)'; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = '#2a1e17'; c.beginPath(); c.arc(17.6, hy + 0.4, 2.5, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(16.8, hy - 0.8, 0.9, 0, 7); c.fill();
      // nose (rounder ajusshi nose)
      c.fillStyle = '#eaa982'; ell(c, 24.5, hy + 5.6, 5.2, 4.8); c.fill();
      c.strokeStyle = 'rgba(120,70,35,.55)'; c.lineWidth = 1.3; c.stroke();
      // cheek
      c.fillStyle = 'rgba(232,120,100,.4)'; ell(c, 13, hy + 9, 4.4, 3.6); c.fill();
      // grey-flecked mustache + mouth
      c.strokeStyle = '#5a5046'; c.lineWidth = 4.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(21, hy + 12); c.quadraticCurveTo(15, hy + 11, 9.5, hy + 13.5); c.stroke();
      c.strokeStyle = 'rgba(200,194,182,.55)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(19, hy + 11.2); c.quadraticCurveTo(14, hy + 10.4, 11, hy + 12.2); c.stroke();
      c.fillStyle = '#5a2620'; ell(c, 19.5, hy + 16.5, 2.7, 2.2); c.fill();
      // sweat drop
      const drip = (tNow * 22) % 7;
      c.save(); c.translate(27.5, hy - 19 + drip);
      c.fillStyle = '#a9d9f0'; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(4.4, 0, 0, 4.4); c.quadraticCurveTo(-4.4, 0, 0, -6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(50,100,130,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(-1.2, 0.4, 1.1, 0, 7); c.fill();
      c.restore();
      // head outline
      c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, Math.PI * 0.44, Math.PI * 1.60); c.stroke();
    }
    return;
  }

  // ================= FRONT / ANGRY pose =================
  // torso: check shirt
  ownerPlaid(c, -29, -114, 58, 64, 14, OWNER_COL.shirt, OWNER_COL.shirtLine);
  c.strokeStyle = 'rgba(70,60,46,.5)'; c.lineWidth = 1.4; c.stroke();
  // apron bib front (waterproof rubber, wet sheen)
  const ag = c.createLinearGradient(0, -106, 0, -48);
  ag.addColorStop(0, OWNER_COL.apronLight); ag.addColorStop(0.5, OWNER_COL.apron); ag.addColorStop(1, OWNER_COL.apronDark);
  c.fillStyle = ag; rr(c, -22, -104, 44, 58, 8); c.fill();
  c.strokeStyle = 'rgba(10,26,36,.66)'; c.lineWidth = 1.5; c.stroke();
  // wet sheen streaks on the rubber apron
  c.save(); c.beginPath(); rr(c, -22, -104, 44, 58, 8); c.clip();
  c.strokeStyle = 'rgba(220,244,255,.28)'; c.lineWidth = 3.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, -96); c.quadraticCurveTo(-8, -82, -11, -64); c.stroke();
  c.strokeStyle = 'rgba(220,244,255,.18)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(9, -92); c.quadraticCurveTo(13, -78, 10, -62); c.stroke();
  c.restore();
  // neck strap (vertical straps from bib top up around neck)
  c.strokeStyle = OWNER_COL.strap; c.lineWidth = 5.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-15, -104); c.lineTo(-11, -116); c.moveTo(15, -104); c.lineTo(11, -116); c.stroke();
  // waist tie sides
  c.strokeStyle = OWNER_COL.apronDark; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-22, -62); c.lineTo(-27, -58); c.moveTo(22, -62); c.lineTo(27, -58); c.stroke();
  // pocket + stitched fish print
  c.strokeStyle = 'rgba(10,26,36,.62)'; c.lineWidth = 1.6; rr(c, -13, -76, 26, 14, 3); c.stroke();
  c.save(); c.translate(0, -89); c.rotate(-0.06); c.globalAlpha = 0.86;
  c.fillStyle = '#f1dcae'; ell(c, 1.4, 0, 7.4, 3.5); c.fill();
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-11.4, -3.3); c.lineTo(-10.4, 0); c.lineTo(-11.4, 3.3); c.closePath(); c.fill();
  c.fillStyle = '#2e4f63'; c.beginPath(); c.arc(4.4, -0.6, 1.1, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 1; c.restore();

  const angry = pose === 'angry';
  const swing = angry ? Math.max(0, 1 - owner.t / 0.55) : 0;
  // broom + arms
  if (angry) {
    const sw = Math.sin(Math.min(1, owner.t / 0.22) * Math.PI);
    const bx = lerp(34, -50, Math.min(1, owner.t / 0.16));
    const byy = lerp(-116, -30, Math.min(1, owner.t / 0.16));
    ownerArm(c, -27, -103, -18 - sw * 6, -72 + sw * 6);
    ownerArm(c, 27, -103, 20 + sw * 4, -78 + sw * 4);
    drawBroom(c, 30, -82, bx, byy);
    if (owner.t < 0.4) {
      c.strokeStyle = 'rgba(255,240,210,' + (0.8 - owner.t * 1.8) + ')'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(-16, -68, 46, Math.PI * 0.62, Math.PI * 0.98); c.stroke();
      c.beginPath(); c.arc(-16, -68, 58, Math.PI * 0.68, Math.PI * 0.94); c.stroke();
    }
  } else {
    // leaning on the broom across the waist, tapping the ground
    const bob = Math.sin(tNow * 7) * 2;
    ownerArm(c, -27, -103, -20, -60);
    ownerArm(c, 27, -103, 22, -72 + bob * 0.3);
    drawBroom(c, -50, -50, 48 + Math.sin(tNow * 7) * 2.5, -80 + bob);
  }

  // head (front)
  c.fillStyle = OWNER_COL.skinDark; rr(c, -7, -121, 14, 14, 4); c.fill();
  c.fillStyle = OWNER_COL.skin; ell(c, -25.5, hy + 2, 5, 8); c.fill();
  c.strokeStyle = 'rgba(100,60,30,.5)'; c.lineWidth = 1.2; c.stroke();
  ell(c, 25.5, hy + 2, 5, 8); c.fill(); c.stroke();
  const sg = c.createRadialGradient(-8, hy - 10, 5, 0, hy, 31);
  sg.addColorStop(0, OWNER_COL.skinLight); sg.addColorStop(1, OWNER_COL.skinDark);
  c.fillStyle = sg; c.beginPath(); c.arc(0, hy, 25, 0, Math.PI * 2); c.fill();
  // hair at the temples (short, grey-flecked)
  c.fillStyle = OWNER_COL.hair;
  c.beginPath(); c.arc(0, hy, 25.2, Math.PI * 1.06, Math.PI * 1.32); c.lineTo(-21, hy + 2); c.closePath(); c.fill();
  c.beginPath(); c.arc(0, hy, 25.2, Math.PI * 1.68, Math.PI * 1.94); c.lineTo(21, hy + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(190,184,174,.5)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-23.4, hy - 3); c.lineTo(-22.6, hy + 4); c.moveTo(23.4, hy - 3); c.lineTo(22.6, hy + 4); c.stroke();
  // cap front (챙 + crown + fish mark)
  drawCapFront(c, hy, angry ? -0.05 : 0.0);
  // brim shadow band across the forehead
  c.fillStyle = 'rgba(20,26,44,.26)';
  c.beginPath(); c.moveTo(-24, hy - 2.2); c.quadraticCurveTo(0, hy + 8.4, 24, hy - 2.2); c.quadraticCurveTo(0, hy + 1.8, -24, hy - 2.2); c.closePath(); c.fill();
  // head outline
  c.strokeStyle = 'rgba(60,40,25,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, hy, 25, 0.25 * Math.PI, 0.75 * Math.PI); c.stroke();
  // eyebrows
  c.strokeStyle = '#4a4038'; c.lineWidth = 4.8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-19, hy - 3); c.lineTo(-5, hy + 1.5); c.stroke();
  c.beginPath(); c.moveTo(19, hy - 3); c.lineTo(5, hy + 1.5); c.stroke();
  // eyes
  const ex = 10.5, ey = hy + 6.4;
  const pry = angry ? 1.8 : 1.5;
  c.fillStyle = '#fffdf4';
  ell(c, -ex, ey, 6.4, angry ? 5.6 : 6.2); c.fill();
  ell(c, ex, ey, 6.4, angry ? 5.6 : 6.2); c.fill();
  c.strokeStyle = 'rgba(50,32,20,.72)'; c.lineWidth = 1.4;
  ell(c, -ex, ey, 6.4, angry ? 5.6 : 6.2); c.stroke();
  ell(c, ex, ey, 6.4, angry ? 5.6 : 6.2); c.stroke();
  const dart = angry ? 0 : Math.sin(tNow * 4.6) * 1.2;
  c.fillStyle = '#2a1e17';
  c.beginPath(); c.arc(-ex + dart, ey + pry, 2.9, 0, 7); c.fill();
  c.beginPath(); c.arc(ex - dart, ey + pry, 2.9, 0, 7); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(-ex + dart - 1, ey + pry - 1, 1.0, 0, 7); c.fill();
  c.beginPath(); c.arc(ex - dart - 1, ey + pry - 1, 1.0, 0, 7); c.fill();
  // nose (round bulbous)
  c.fillStyle = '#e58f77'; ell(c, 0, hy + 13, 5.8, 4.8); c.fill();
  c.strokeStyle = 'rgba(140,70,50,.55)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-1.8, hy + 11.4, 1.5, 0, 7); c.fill();
  // cheeks
  c.fillStyle = 'rgba(232,120,100,.40)';
  ell(c, -16.5, hy + 14, 5, 3.8); c.fill(); ell(c, 16.5, hy + 14, 5, 3.8); c.fill();
  // grey-flecked mustache
  c.strokeStyle = '#5a5046'; c.lineWidth = 5.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, hy + 17); c.quadraticCurveTo(-9, hy + 15, -16.5, hy + 19); c.stroke();
  c.beginPath(); c.moveTo(0, hy + 17); c.quadraticCurveTo(9, hy + 15, 16.5, hy + 19); c.stroke();
  c.strokeStyle = 'rgba(205,198,186,.55)'; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(-3, hy + 16); c.quadraticCurveTo(-9, hy + 14.8, -14, hy + 17.6); c.stroke();
  c.beginPath(); c.moveTo(3, hy + 16); c.quadraticCurveTo(9, hy + 14.8, 14, hy + 17.6); c.stroke();
  // mouth
  if (angry) {
    c.fillStyle = '#6b1f1a'; ell(c, 0, hy + 23.4, 7.4, 4.6); c.fill();
    c.fillStyle = '#d86a5c'; ell(c, 0, hy + 25.0, 4.4, 2.0); c.fill();
  } else {
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-6, hy + 22.8); c.quadraticCurveTo(0, hy + 24.4, 6, hy + 22.8); c.stroke();
  }
  // stubble shade
  c.fillStyle = 'rgba(80,55,40,.10)'; ell(c, 0, hy + 21, 11.5, 7); c.fill();
}

// ============================================================ fish draw & ring
function drawFishAll(c, tNow) {
  for (let i = 0; i < 3; i++) {
    if (G.fishTaken[i]) continue;
    const f = L.fish[i], sp = fishSprites[i];
    if (!sp) continue;
    const wob = Math.sin(tNow * 1.4 + i * 1.7);
    // soft contact shadow under the fish
    c.save();
    c.translate(f.x + 2, f.y + 8); c.rotate(f.ang);
    c.fillStyle = 'rgba(14,38,52,0.30)';
    c.beginPath(); c.ellipse(0, 0, f.len * 0.43, f.len * 0.13, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    c.save();
    c.translate(f.x + wob * 1.4, f.y + Math.cos(tNow * 1.1 + i) * 1.1);
    c.rotate(f.ang + Math.sin(tNow * 0.9 + i) * 0.02);
    c.scale(f.face, 1);
    c.drawImage(sp.canvas, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
    c.restore();
  }
  // target highlights (drawn unflipped so sparkle rotations are clean)
  if (G.mode !== 'result' && G.mode !== 'title') drawTargetSparkle(c, tNow);
  else if (G.mode === 'title') drawTargetSparkle(c, tNow, true);
}

function drawTargetSparkle(c, tNow, dim) {
  const i = G.round;
  if (G.fishTaken[i]) return;
  const f = L.fish[i];
  const pulse = 0.5 + 0.5 * Math.sin(tNow * 4.2);
  c.save();
  const gr = c.createRadialGradient(f.x, f.y, 6, f.x, f.y, 56);
  const a0 = dim ? 0.20 + 0.10 * pulse : 0.30 + 0.18 * pulse;
  gr.addColorStop(0, 'rgba(255,224,120,' + a0 + ')'); gr.addColorStop(1, 'rgba(255,200,80,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(f.x, f.y, 56, 0, Math.PI * 2); c.fill();
  for (let s = 0; s < 3; s++) {
    const ang = tNow * 0.8 + s * (Math.PI * 2 / 3) + i;
    const rr2 = 40 + 5 * Math.sin(tNow * 3 + s);
    const tw = 0.55 + 0.45 * Math.sin(tNow * 5 + s * 2.1);
    drawStar4(c, f.x + Math.cos(ang) * rr2, f.y + Math.sin(ang) * rr2 * 0.7, 7 + 3 * tw, 0.55 + 0.4 * tw, tNow * (1 + s * 0.3), '#ffe58a');
  }
  drawStar4(c, f.x + 12, f.y - 8, 5 + 2.5 * pulse, 0.6 + 0.4 * pulse, -tNow * 1.2, '#fffbe6');
  c.restore();
}

function drawGrabRing(c, tNow) {
  if (G.mode !== 'grabReady') return;
  const f = L.fish[G.round];
  const u = (G.ring.t % RING_PERIOD) / RING_PERIOD;
  const r = ringRadius(u);
  const dr = Math.abs(r - RING_TARGET_R);
  c.save();
  // dark halo for contrast
  c.fillStyle = 'rgba(20,14,10,.28)'; c.beginPath(); c.arc(f.x, f.y, RING_R0 + 10, 0, Math.PI * 2); c.fill();
  // target ring
  c.strokeStyle = 'rgba(255,226,120,.95)'; c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = -tNow * 30;
  c.beginPath(); c.arc(f.x, f.y, RING_TARGET_R, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);
  // shrinking ring
  let col = '#ffffff', glow = 8;
  if (dr <= 5.2) { col = '#8dff9a'; glow = 18; }
  else if (dr <= 13) { col = '#ffe36e'; glow = 12; }
  c.strokeStyle = col; c.lineWidth = 4.5; c.shadowColor = col; c.shadowBlur = glow;
  c.beginPath(); c.arc(f.x, f.y, r, 0, Math.PI * 2); c.stroke();
  c.shadowBlur = 0;
  // tiny tick marks at cardinal points
  c.fillStyle = 'rgba(255,240,200,.9)';
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2 + Math.PI / 4;
    c.beginPath(); c.arc(f.x + Math.cos(a) * RING_TARGET_R, f.y + Math.sin(a) * RING_TARGET_R, 2.2, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// ============================================================ cat draw
function drawCat(c, tNow) {
  const sp = CAT_POSES[cat.pose] || CAT_POSES.hunt;
  const im = IMG['cat_' + sp.img];
  if (!im || !im.naturalWidth) return;
  const tx = CAT_POSE_TX[cat.pose] || null;

  // shadow on the ground (stays on floor even when hopping)
  c.save();
  c.fillStyle = 'rgba(16,11,8,0.34)';
  const shScale = 1 - Math.min(0.35, cat.hop / 120);
  c.beginPath(); c.ellipse(cat.x, cat.y + 2, sp.w * 0.34 * shScale, Math.max(7, sp.w * 0.085) * shScale, 0, 0, Math.PI * 2); c.fill();
  c.restore();

  // frozen-hiding aura while guard
  if (cat.pose === 'guard' && (owner.phase === 'look' || owner.phase === 'warn')) {
    c.save();
    const rg = c.createRadialGradient(cat.x, cat.y - 18, 4, cat.x, cat.y - 18, 62);
    rg.addColorStop(0, 'rgba(30,42,60,0.30)'); rg.addColorStop(1, 'rgba(30,42,60,0)');
    c.fillStyle = rg; c.beginPath(); c.ellipse(cat.x, cat.y - 10, 62, 40, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  c.save();
  c.translate(cat.x, cat.y - cat.hop);
  c.rotate(cat.rot + (tx ? tx.rot : 0));
  c.scale(cat.flip * sp.baseFlip * cat.sx * (tx ? tx.sx : 1), cat.sy * (tx ? tx.sy : 1));
  c.drawImage(im, -sp.w / 2, -sp.h - cat.bob, sp.w, sp.h);

  // fish held in mouth
  if (cat.holdFish >= 0 && fishSprites[cat.holdFish]) {
    const fs = fishSprites[cat.holdFish];
    let mx = sp.w * 0.26, my = -sp.h * 0.30;
    if (cat.pose === 'jump') { mx = sp.w * 0.24; my = -sp.h * 0.58; }
    else if (cat.pose === 'happy') { mx = sp.w * 0.22; my = -sp.h * 0.30; }
    const sc = 0.72;
    c.save();
    c.translate(mx, my - cat.bob);
    c.rotate(-0.28);
    c.scale(sc, sc);
    c.drawImage(fs.canvas, -fs.w / 2, -fs.h / 2, fs.w, fs.h);
    c.restore();
  }
  c.restore();

  // floating "…" while frozen and owner is looking (canvas cue)
  if (cat.pose === 'guard' && owner.phase === 'look' && G.mode === 'playing') {
    c.save();
    c.globalAlpha = 0.9;
    c.font = '900 15px ' + FONT; c.textAlign = 'center';
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,250,235,.92)'; c.fillStyle = '#3b4c63';
    const tx2 = cat.x + 26 * (cat.flip >= 0 ? 1 : -1), ty = cat.y - 58 - ((tNow * 10) % 5);
    c.strokeText('…', tx2, ty); c.fillText('…', tx2, ty);
    c.restore();
  }
}

function drawSpeedLines(c) {
  if (G.mode !== 'flee') return;
  c.save();
  c.strokeStyle = 'rgba(255,246,224,0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * 14;
    const x0 = cat.x + 46 - off * 0.3, y0 = cat.y - 46 + off * 0.9 + cat.hop * 0.4;
    const len = 26 + ((i * 7) % 14);
    c.globalAlpha = 0.35 + 0.25 * Math.sin(G.t * 30 + i);
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + len, y0 - len * 0.85); c.stroke();
  }
  c.restore();
}

// ============================================================ vision cone
function drawVisionCone(c, tNow) {
  if (owner.phase !== 'look' || owner.curPose !== 'front') return;
  const pr = Math.min(1, owner.t / 0.13);
  const cn = L.cone;
  const base = cn.base + Math.sin(tNow * 2.2) * 0.055;
  const half = cn.half + 0.012 * Math.sin(tNow * 8);
  const len = cn.len * pr;
  const ax = cn.ax, ay = cn.ay;
  c.save();
  const g = c.createRadialGradient(ax, ay, 6, ax, ay, len);
  g.addColorStop(0, 'rgba(255,100,66,0.42)');
  g.addColorStop(0.45, 'rgba(255,72,52,0.20)');
  g.addColorStop(1, 'rgba(255,60,45,0)');
  c.beginPath(); c.moveTo(ax, ay); c.arc(ax, ay, len, base - half, base + half); c.closePath();
  c.fillStyle = g; c.fill();
  // edges
  c.strokeStyle = 'rgba(255,128,96,0.8)'; c.lineWidth = 2.2; c.setLineDash([8, 6]); c.lineDashOffset = -tNow * 46;
  c.beginPath();
  c.moveTo(ax, ay); c.lineTo(ax + Math.cos(base - half) * len, ay + Math.sin(base - half) * len);
  c.moveTo(ax, ay); c.lineTo(ax + Math.cos(base + half) * len, ay + Math.sin(base + half) * len);
  c.stroke(); c.setLineDash([]);
  // scanning arcs
  for (let i = 0; i < 2; i++) {
    const rr2 = ((tNow * 0.9 + i * 0.5) % 1) * len + 24;
    if (rr2 > len) continue;
    c.globalAlpha = (1 - rr2 / len) * 0.55;
    c.strokeStyle = '#ffd4bc'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(ax, ay, rr2, base - half * 0.9, base + half * 0.9); c.stroke();
  }
  c.restore();
  // red alert vignette
  const vg = c.createRadialGradient(W / 2, H * 0.48, W * 0.30, W / 2, H * 0.48, H * 0.62);
  vg.addColorStop(0, 'rgba(200,30,20,0)'); vg.addColorStop(1, 'rgba(200,30,20,0.24)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}

// ============================================================ particles & floats
function addP(o) {
  if (parts.length > 280) parts.shift();
  parts.push(Object.assign({ type: 'dust', age: 0, life: 0.6, vx: 0, vy: 0, grav: 0, rot: 0, vr: 0, r: 4, color: '#fff', drag: 0 }, o));
}
function spawnDust(x, y, n = 1) {
  for (let i = 0; i < n; i++) {
    addP({ type: 'dust', x: x + randRangeF(-7, 7), y: y + randRangeF(-3, 2), vx: randRangeF(-16, 16), vy: randRangeF(-24, -6), life: randRangeF(0.35, 0.62), r: randRangeF(5, 11) });
  }
}
function spawnStar(x, y, o = {}) {
  addP(Object.assign({ type: 'star', x, y, vx: randRangeF(-46, 46), vy: randRangeF(-70, -16), grav: 70, life: randRangeF(0.45, 0.9), r: randRangeF(5, 10), rot: randRangeF(0, 6), vr: randRangeF(-7, 7), color: '#ffd45c' }, o));
}
function spawnScale(x, y) {
  const cols = ['#e9f2f6', '#f7c8c0', '#ffe08a', '#bcd6e4'];
  addP({ type: 'scale', x: x + randRangeF(-14, 14), y: y + randRangeF(-8, 8), vx: randRangeF(-95, 95), vy: randRangeF(-140, -40), grav: 360, life: randRangeF(0.5, 0.95), r: randRangeF(3, 6), rot: randRangeF(0, 6), vr: randRangeF(-12, 12), color: cols[Math.floor(Math.random() * cols.length)] });
}
function spawnRing(x, y, o = {}) {
  addP(Object.assign({ type: 'ring', x, y, life: 0.42, r0: 12, r1: 96, color: '#fff3c4', width: 4.5 }, o));
}
function addFloat(text, x, y, o = {}) {
  addP(Object.assign({ type: 'text', text, x, y, vy: -24, life: 0.95, size: 22, color: '#fff7d6', stroke: '#3f250f', weight: 900 }, o));
}
function spawnConfetti() {
  const cols = ['#ffd45c', '#ff8a6b', '#8fd0a8', '#9fd0e2', '#fff3dc', '#f0a02a'];
  for (let i = 0; i < 42; i++) {
    addP({ type: 'confetti', x: randRangeF(0, W), y: randRangeF(-H * 0.1, H * 0.2), vx: randRangeF(-30, 30), vy: randRangeF(60, 170), grav: 40, life: randRangeF(1.1, 2.1), r: randRangeF(4, 7), rot: randRangeF(0, 6), vr: randRangeF(-8, 8), color: cols[i % cols.length] });
  }
}

function drawStar4(c, x, y, r, alpha, rot, color) {
  c.save();
  c.translate(x, y); c.rotate(rot || 0); c.globalAlpha *= alpha;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr2 = i % 2 === 0 ? r : r * 0.34;
    const a = i * Math.PI / 4 - Math.PI / 2;
    const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
  c.restore();
}

function updateParts(dt) {
  const pdt = dt * G.timeScale;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.age += pdt;
    if (p.age >= p.life) { parts.splice(i, 1); continue; }
    if (p.type === 'ring') continue;
    p.x += p.vx * pdt; p.y += p.vy * pdt;
    p.vy += (p.grav || 0) * pdt;
    p.rot += (p.vr || 0) * pdt;
  }
}

function drawFx(c) {
  for (const p of parts) {
    const u = p.age / p.life;
    const a = Math.max(0, 1 - u);
    c.save();
    if (p.type === 'dust') {
      c.globalAlpha = a * 0.5; c.fillStyle = '#eadfcd';
      c.beginPath(); c.arc(p.x, p.y, p.r * (0.6 + u * 1.25), 0, Math.PI * 2); c.fill();
    } else if (p.type === 'star') {
      const sc = (0.7 + 0.4 * Math.sin(p.age * 22)) * (1 - u * 0.45);
      drawStar4(c, p.x, p.y, p.r * sc, a, p.rot, p.color);
    } else if (p.type === 'scale') {
      c.globalAlpha = a * 0.95; c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.color; c.beginPath(); c.ellipse(0, 0, p.r, p.r * 0.46, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(60,70,80,.35)'; c.lineWidth = 0.8; c.stroke();
    } else if (p.type === 'ring') {
      const rr2 = lerp(p.r0, p.r1, easeOut(u));
      c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = p.color; c.lineWidth = p.width * (1 - u * 0.6);
      c.beginPath(); c.arc(p.x, p.y, rr2, 0, Math.PI * 2); c.stroke();
    } else if (p.type === 'confetti') {
      c.globalAlpha = Math.min(1, a * 2); c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.color; c.fillRect(-p.r / 2, -p.r * 0.8, p.r, p.r * 1.6);
    } else if (p.type === 'text') {
      const pop = 1 + 0.32 * Math.max(0, 1 - p.age / 0.13);
      c.globalAlpha = u > 0.68 ? Math.max(0, (1 - u) / 0.32) : 1;
      c.translate(p.x, p.y);
      c.scale(pop, pop);
      c.font = p.weight + ' ' + p.size + 'px ' + FONT;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = Math.max(4, p.size * 0.24); c.strokeStyle = p.stroke;
      c.strokeText(p.text, 0, -p.vy * p.age);
      c.fillStyle = p.color;
      c.fillText(p.text, 0, -p.vy * p.age);
    }
    c.restore();
  }
}

function drawTouchRing(c, tNow) {
  if (!input.down || !input.hasPos) return;
  const sr = stage.getBoundingClientRect();
  const x = ((input.x - sr.left) / sr.width) * W;
  const y = ((input.y - sr.top) / sr.height) * H;
  if (y < H * 0.72) return; // only show in the lower hold area
  c.save();
  c.globalAlpha = G.holding ? 0.75 : 0.4;
  c.strokeStyle = '#ffe9b8'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(x, y, 28 + Math.sin(tNow * 6) * 2, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,233,184,' + (G.holding ? 0.22 : 0.1) + ')';
  c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ============================================================ banners & bubbles
let bannerT = 0;
function showBanner(main, sub, dur, kind) {
  elBannerMain.textContent = main;
  elBannerSub.textContent = sub || '';
  elBanner.dataset.kind = kind || '';
  elBanner.classList.add('show');
  bannerT = dur;
}
function hideBanner() { elBanner.classList.remove('show'); bannerT = 0; }

function showBubble(kind, text, dur) {
  elBubble.dataset.kind = kind;
  elBubble.textContent = text;
  elBubble.classList.add('show');
  owner.bubbleT = dur;
}
function hideBubble() {
  elBubble.classList.remove('show');
  owner.bubbleT = 0;
}

// ============================================================ HUD helpers
const hudCache = { time: '', hearts: -1, slots: '', progPct: -1, progH: -1, muted: null };
function syncHearts(pulseIdx) {
  const kids = elHearts.children;
  for (let i = 0; i < kids.length; i++) {
    const lost = i >= G.hearts;
    kids[i].classList.toggle('lost', lost);
    if (pulseIdx === true && lost) {
      kids[i].classList.remove('pop'); void kids[i].offsetWidth; kids[i].classList.add('pop');
    }
  }
  elHearts.setAttribute('aria-label', '기회 ' + G.hearts + '번');
}
function syncSlots() {
  const kids = elFishSlots.children;
  for (let i = 0; i < kids.length; i++) {
    const taken = G.fishTaken[i];
    kids[i].classList.toggle('taken', taken);
    const isTarget = !taken && i === G.round && (G.mode === 'playing' || G.mode === 'grabReady' || G.mode === 'caught' || G.mode === 'flee' || G.mode === 'grabCut');
    kids[i].classList.toggle('target', isTarget);
  }
  const n = G.fishTaken.filter(Boolean).length;
  elFishSlots.setAttribute('aria-label', '훔친 생선 ' + n + ' / 3');
}
function syncHud() {
  const tStr = G.timeLeft.toFixed(1);
  if (tStr !== hudCache.time) {
    hudCache.time = tStr;
    elTimeVal.textContent = tStr;
    elTimeBar.style.width = clamp(G.timeLeft / TOTAL_TIME * 100, 0, 100) + '%';
    const low = G.timeLeft <= 5;
    elTimeBar.classList.toggle('low', low);
    elTimerBox.classList.toggle('low', low);
  }
  if (G.hearts !== hudCache.hearts) {
    hudCache.hearts = G.hearts;
    syncHearts(false);
  }
  const prog = Math.round(G.prog);
  if (prog !== hudCache.progPct) {
    hudCache.progPct = prog;
    elProgFill.style.height = prog + '%';
    elProgKnob.style.bottom = prog + '%';
    elProgPct.textContent = prog + '%';
  }
  const flash = G.flash > 0.01 ? G.flash : 0;
  elFlash.style.opacity = flash.toFixed(3);
}

function updateMuteUi() {
  elMute.classList.toggle('muted', muted);
  elMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
}

// ============================================================ game flow
let stateReady = false;
const COUNT_STEPS_V47 = 4;
const COUNT_DUR_V47 = 0.5;
let countT = 0, countIdx = -1;

function startCountdown() {
  if (G.mode !== 'title' && G.mode !== 'result') return;
  // v4.8.2 — 키보드 Enter/Space 로 시작한 뒤 포커스가 숨은 버튼에 남아 게임 키 입력이 막히지 않게 포커스를 풀어 둔다
  try { const ae = root.activeElement; if (ae && typeof ae.blur === 'function') ae.blur(); } catch (err) { /* 무시 */ }
  unlockAudio(); sndPress();
  input.down = false; input.id = null;
  elTitle.classList.add('hidden');
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  G.mode = 'countdown'; G.modeT = 0; G.holding = false;
  countT = 0; countIdx = -1;
  elCountOverlay.classList.remove('hidden');
  elHud.classList.remove('hidden');
  elProgWrap.classList.remove('hidden');
  elTip.classList.remove('hidden', 'dim');
  countTick(0);
  container.dataset.v42Phase = 'countdown';
}
function countTick(dt) {
  countT += dt;
  const idx = Math.min(COUNT_STEPS_V47 - 1, Math.floor(countT / COUNT_DUR_V47));
  if (idx !== countIdx) {
    countIdx = idx;
    const labels = ['3', '2', '1', '출발!'];
    elCountNum.textContent = labels[idx];
    elCountNum.classList.toggle('go', idx === 3);
    elCountNum.classList.remove('tick'); void elCountNum.offsetWidth; elCountNum.classList.add('tick');
    if (idx < 3) sndTick(false, 0, 0.09); else sndRoundStart();
  }
  if (countT >= COUNT_STEPS_V47 * COUNT_DUR_V47) {
    elCountOverlay.classList.add('hidden');
    startGame();
  }
}

function startGame() {
  unlockAudio();
  sndPress();
  elTitle.classList.add('hidden');
  elCountOverlay.classList.add('hidden');
  elHud.classList.remove('hidden');
  elProgWrap.classList.remove('hidden');
  elTip.classList.remove('hidden', 'dim');
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  G.round = 0; G.stolen = 0; G.hearts = MAX_HEARTS; G.caught = 0; G.perfects = 0;
  G.timeLeft = TOTAL_TIME; G.prog = 0; G.fishTaken = [false, false, false];
  G.result = null; G.resultShown = false; G.resultShowT = 0;
  G.shake = 0; G.flash = 0; G.timeScale = 1; G.grabQ = '';
  G.stepCount = 0; G.warnCount = 0; G.lookCount = 0;
  input.down = false; input.id = null;
  G.holding = false;
  elBubble.dataset.last = '';
  syncHearts(false);
  beginRound(0, true);
  playVoice('kitten_mew', 0.32, 1.05);
}

function beginRound(i, isFirst) {
  G.round = i; G.prog = 0;
  G.mode = 'playing'; G.modeT = 0;
  G.holding = input.down;
  G.footT = 0.06; G.heartT = 0.25;
  cat.holdFish = -1; cat.hop = 0; cat.rot = 0; cat.flip = 1; cat.flipTarget = 1; cat.sx = 1; cat.sy = 1; cat.bob = 0;
  snapCat();
  cat.pose = G.holding ? 'hunt' : 'guard';
  ownerReset();
  hideGrabTag();
  hideBubble();
  showBanner(ROUNDS[i].label, i === 0 ? '꾹 눌러 살금살금 · 돌아보기 전 손 떼기!' : (i === 1 ? '이번엔 고등어다!' : '특대 도미, 마지막 한 마리!'), 1.2, 'round');
  sndRoundStart();
  G.flash = 0;
  syncSlots();
}

function ownerReset() {
  owner.phase = 'back'; owner.t = 0; owner.turn = 0; owner.turnTarget = 0;
  owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
  owner.grace = 0; owner.isFake = false; owner.swingT = 0;
  startBack();
}

function schedulePlan() {
  const R = ROUNDS[G.round];
  owner.plan = [];
  if (rnd() < R.fake) {
    owner.plan.push('warnFake');
    if (rnd() < R.dbl) owner.plan.push('warnReal');
  } else {
    owner.plan.push('warnReal');
  }
}
function startBack(durOverride) {
  const R = ROUNDS[G.round];
  owner.phase = 'back'; owner.t = 0; owner.turnTarget = 0; owner.isFake = false;
  let spec = null;
  if (owner.script.length) { spec = owner.script.shift(); owner.spec = spec; } else { owner.spec = null; }
  if (spec) {
    owner.dur = spec.safe != null ? spec.safe : randRange(R.safe[0], R.safe[1]);
    owner.plan = spec.kind === 'fake' ? ['warnFake'] : spec.kind === 'fake2' ? ['warnFake', 'warnReal'] : ['warnReal'];
  } else {
    owner.dur = durOverride != null ? durOverride : randRange(R.safe[0], R.safe[1]);
    owner.plan = []; schedulePlan();
  }
}
function startWarn() {
  const R = ROUNDS[G.round];
  const kind = owner.plan.shift() || 'warnReal';
  owner.isFake = kind === 'warnFake';
  owner.phase = 'warn'; owner.t = 0;
  owner.dur = owner.spec && owner.spec.warn != null ? owner.spec.warn : randRange(R.warn[0], R.warn[1]) * (owner.isFake ? 0.94 : 1);
  owner.turnTarget = 0.62;
  showBubble('warn', '음?', Math.max(0.5, owner.dur * 0.9));
  sndWarn(owner.dur);
  G.warnCount++;
}
function startLook() {
  const R = ROUNDS[G.round];
  owner.phase = 'look'; owner.t = 0; owner.isFake = false;
  owner.dur = owner.spec && owner.spec.look != null ? owner.spec.look : randRange(R.look[0], R.look[1]);
  owner.turnTarget = 1;
  owner.grace = 0.12;
  showBubble('look', '!', 0.85);
  sndLook();
  G.lookCount++;
}
function startReturn() {
  const R = ROUNDS[G.round];
  owner.phase = 'ret'; owner.t = 0;
  owner.dur = owner.spec && owner.spec.ret != null ? owner.spec.ret : R.ret;
  owner.turnTarget = 0;
  hideBubble();
}
function fakeEnd() {
  showBubble('fake', '…뭐야', 0.8);
  sndFake();
  owner.phase = 'back'; owner.t = 0; owner.turnTarget = 0; owner.isFake = false;
  owner.dur = owner.plan.length ? 0.42 : randRange(0.55, 0.9);
  if (!owner.plan.length) { owner.spec = null; schedulePlan(); }
}

function ownerUpdate(dt) {
  owner.t += dt;
  if (owner.phase === 'back') {
    if (owner.t >= owner.dur) startWarn();
  } else if (owner.phase === 'warn') {
    if (owner.t >= owner.dur) { if (owner.isFake) fakeEnd(); else startLook(); }
  } else if (owner.phase === 'look') {
    if (owner.t >= owner.dur) startReturn();
  } else if (owner.phase === 'ret') {
    if (owner.t >= owner.dur) startBack();
  }
}

function snapCat() {
  const pos = pathPos(G.prog);
  cat.x = pos.x; cat.y = pos.y; cat.tx = pos.x; cat.ty = pos.y;
}

function updateCat(dt, moving) {
  const pos = pathPos(G.prog);
  const kk = Math.min(1, dt * 16);
  cat.x += (pos.x - cat.x) * kk;
  cat.y += (pos.y - cat.y) * kk;
  cat.flipTarget = pos.dx < -10 ? -1 : 1;
  cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 13);
  if (cat.pose === 'hunt') {
    if (moving) {
      cat.bob = Math.abs(Math.sin(G.t * 13)) * 3.4;
      cat.sx = 1 + Math.sin(G.t * 13) * 0.022;
      cat.sy = 1 - Math.sin(G.t * 13) * 0.018;
      cat.rot = Math.sin(G.t * 13) * 0.014;
    } else {
      const ph = (G.ring.t % RING_PERIOD) / RING_PERIOD;
      cat.bob = Math.abs(Math.sin(ph * Math.PI)) * 4;
      cat.sx = 1; cat.sy = 1; cat.rot = 0;
    }
  } else if (cat.pose === 'guard') {
    cat.bob = Math.sin(G.t * 2.6) * 0.8;
    cat.sx = 1 + Math.sin(G.t * 2.6) * 0.012;
    cat.sy = 1 + Math.sin(G.t * 2.6) * 0.02;
    cat.rot = 0;
  } else if (cat.pose === 'curious') {
    cat.bob = Math.sin(G.t * 2.2) * 1.0;
    cat.sx = 1 + Math.sin(G.t * 2.2) * 0.012;
    cat.sy = 1;
    cat.rot = Math.sin(G.t * 1.1) * 0.018;
  } else if (cat.pose === 'happy') {
    cat.bob = Math.abs(Math.sin(G.t * 5.5)) * 4.5;
    cat.sx = 1 + Math.sin(G.t * 5.5) * 0.02;
    cat.sy = 1 - Math.sin(G.t * 5.5) * 0.02;
    cat.rot = Math.sin(G.t * 2.75) * 0.05;
  } else if (cat.pose === 'sulk') {
    cat.bob = Math.sin(G.t * 1.8) * 0.8;
    cat.sx = 1; cat.sy = 1; cat.rot = 0;
  }
}

function stepTitle(dt) {
  cat.pose = 'curious';
  cat.x = L.way[0].x; cat.y = H * 0.824; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.holdFish = -1;
  updateCat(dt, false);
}

function stepPlaying(dt) {
  G.modeT += dt;
  ownerUpdate(dt);
  if (owner.phase === 'look') {
    if (owner.grace > 0) owner.grace = Math.max(0, owner.grace - dt);
    if (G.holding && owner.grace <= 0) { triggerCaught(); return; }
  }
  const canMove = G.holding;
  if (canMove) {
    G.prog = Math.min(100, G.prog + SPEED * dt);
    G.footT -= dt;
    if (G.footT <= 0) {
      G.footT = 0.235;
      G.stepAlt = 1 - G.stepAlt;
      sndStep(G.stepAlt);
      spawnDust(cat.x - 14 * cat.flip, cat.y + 2, 1);
      if (G.stepCount++ === 0) vibrate(6);
    }
    cat.pose = 'hunt';
    if (G.prog >= 100) { G.prog = 100; enterGrabReady(); return; }
  } else {
    cat.pose = 'guard';
    if (owner.phase === 'warn' || owner.phase === 'look') {
      G.heartT -= dt;
      if (G.heartT <= 0) { G.heartT = owner.phase === 'look' ? 0.46 : 0.58; sndHeartbeat(owner.phase === 'look'); }
    } else {
      G.heartT = 0.2;
    }
  }
  updateCat(dt, canMove);
  G.timeLeft -= dt;
  if (G.timeLeft <= 0) { G.timeLeft = 0; endGame('timeout'); return; }
  if (G.modeT > 4.0 && !elTip.classList.contains('dim')) elTip.classList.add('dim');
}

function enterGrabReady() {
  const wasWarn = owner.phase === 'warn';
  G.mode = 'grabReady'; G.modeT = 0; G.ring.t = 0;
  cat.pose = 'hunt'; cat.flipTarget = -1;
  owner.phase = 'grab'; owner.turnTarget = 0;
  if (wasWarn) { showBubble('fake', '…뭐야', 0.8); sndFake(); } else hideBubble();
  const tf = L.fish[G.round];
  elGrabTag.style.left = (tf.x / W * 100).toFixed(1) + '%';
  elGrabTag.style.top = ((tf.y + 66) / H * 100).toFixed(1) + '%';
  elGrabTag.classList.remove('hidden');
  sndBell();
  playVoice('kitten_mew', 0.35, 1.2);
  spawnStar(L.fish[G.round].x, L.fish[G.round].y - 30, { r: 9, life: 0.8 });
}

function stepGrabReady(dt) {
  G.modeT += dt;
  G.ring.t += dt;
  G.timeLeft -= dt;
  if (G.timeLeft <= 0) { G.timeLeft = 0; endGame('timeout'); return; }
  updateCat(dt, false);
}

function grabNow() {
  if (G.mode !== 'grabReady') return;
  const u = (G.ring.t % RING_PERIOD) / RING_PERIOD;
  const r = ringRadius(u);
  const dr = Math.abs(r - RING_TARGET_R);
  const q = dr <= 5.2 ? 'perfect' : dr <= 13 ? 'good' : 'ok';
  startGrabCut(q);
}

function startGrabCut(q) {
  const fi = G.round;
  const f = L.fish[fi];
  G.mode = 'grabCut'; G.modeT = 0; G.grabQ = q;
  owner.phase = 'grab'; owner.turnTarget = 0; hideBubble();
  elGrabTag.classList.add('hidden');
  G.cut = {
    q, fi,
    from: { x: cat.x, y: cat.y },
    fish: { x: f.x, y: f.y },
    stall: { x: L.way[3].x, y: L.way[3].y },
    caught: false, reacted: false,
  };
  cat.pose = 'jump';
  G.timeScale = 0.35;
  sndWhooshSmall();
  vibrate(10);
}

function doCatchImpact(cut) {
  cut.caught = true;
  G.stolen = Math.min(3, G.stolen + 1);
  G.fishTaken[cut.fi] = true;
  const f = cut.fish;
  G.flash = 0.34; G.shake = 0.55;
  spawnRing(f.x, f.y, { r0: 12, r1: 96, life: 0.42, color: '#fff3c4', width: 4.5 });
  for (let i = 0; i < 20; i++) spawnStar(f.x + randRangeF(-20, 20), f.y + randRangeF(-14, 14), {});
  for (let i = 0; i < 14; i++) spawnScale(f.x, f.y);
  addFloat('탁! 반짝!', f.x, f.y - 34, { size: 26, color: '#fff7d6', stroke: '#3f250f', life: 0.95, vy: -24 });
  if (cut.q === 'perfect') {
    G.perfects++;
    G.timeLeft = Math.min(TOTAL_TIME, G.timeLeft + 1.5);
    addFloat('완벽한 앞발! +1.5초', f.x, f.y - 68, { size: 18, color: '#ffe36e', stroke: '#5a3005', life: 1.2, vy: -18 });
  } else if (cut.q === 'good') {
    G.timeLeft = Math.min(TOTAL_TIME, G.timeLeft + 0.6);
    addFloat('좋아! +0.6초', f.x, f.y - 68, { size: 17, color: '#ffe36e', stroke: '#5a3005', life: 1.0, vy: -18 });
  }
  sndGrab(cut.q);
  playVoice('meow', 0.42, 1.1);
  vibrate([10, 24, 16]);
  syncSlots();
}

function ownerReactGrab() {
  owner.phase = 'caught'; owner.t = 0; owner.turnTarget = 1; owner.swingT = 0;
  showBubble('caught', '야!! 내 생선!!', 0.72);
  sndOwnerYell();
  G.shake = Math.max(G.shake, 0.5);
}

function stepGrabCut(dt) {
  G.modeT += dt;
  const t = G.modeT;
  const c = G.cut;
  if (t > 0.24) G.timeScale = 1;
  if (t < 0.32) {
    const u = easeOut(Math.min(1, t / 0.32));
    cat.pose = 'jump';
    cat.flipTarget = c.fish.x < c.from.x ? -1 : 1;
    cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 26);
    cat.x = lerp(c.from.x, c.fish.x, u);
    cat.y = lerp(c.from.y, c.fish.y + 34, u) - Math.sin(u * Math.PI) * 40;
    cat.hop = 0; cat.rot = -0.2 * Math.sin(u * Math.PI) * (cat.flip < 0 ? -1 : 1);
    cat.sx = 1 + 0.16 * Math.sin(u * Math.PI); cat.sy = cat.sx; cat.bob = 0;
    if (!c.caught && t >= 0.17) doCatchImpact(c);
  } else if (t < 0.62) {
    const u = easeInOut(Math.min(1, (t - 0.32) / 0.30));
    cat.pose = 'jump';
    cat.x = lerp(c.fish.x, c.stall.x, u);
    cat.y = lerp(c.fish.y + 34, c.stall.y, u) - Math.sin(u * Math.PI) * 24;
    cat.rot = 0.1 * Math.sin(u * Math.PI);
    cat.sx = 1; cat.sy = 1;
    cat.holdFish = c.fi;
    if (!c.reacted && t >= 0.42) { c.reacted = true; ownerReactGrab(); }
  } else {
    startFlee();
  }
}

function startFlee() {
  G.mode = 'flee'; G.modeT = 0;
  G.cut = { fi: G.round, from: { x: cat.x, y: cat.y }, to: { x: L.way[0].x, y: L.way[0].y } };
  cat.pose = 'jump'; cat.holdFish = G.round; cat.flipTarget = -1;
  showBubble('flee', '거기 서!! 이 도둑고양이야!', 1.1);
  showBanner('도주!!', '냠냠! 한 마리 더!', 0.85, 'flee');
  sndFlee(); playVoice('chatter', 0.45, 1.15);
  G.shake = Math.max(G.shake, 0.4);
  G.footT = 0.08;
  hideGrabTag();
}

function stepFlee(dt) {
  G.modeT += dt;
  const c = G.cut;
  const D = 0.95;
  const u = Math.min(1, G.modeT / D);
  const e = easeInOut(u);
  cat.pose = 'jump';
  cat.flipTarget = -1;
  cat.flip += (cat.flipTarget - cat.flip) * Math.min(1, dt * 20);
  cat.x = lerp(c.from.x, c.to.x, e) + Math.sin(u * Math.PI * 3) * 14;
  cat.y = lerp(c.from.y, c.to.y, e);
  cat.hop = Math.abs(Math.sin(u * Math.PI * 3)) * 42;
  cat.rot = Math.sin(u * Math.PI * 6) * 0.10;
  cat.sx = 1; cat.sy = 1; cat.holdFish = c.fi;
  G.footT -= dt;
  if (G.footT <= 0) { G.footT = 0.12; spawnDust(cat.x + randRangeF(-8, 8), cat.y + 2, 2); }
  if (u >= 1) finishFlee();
}

function finishFlee() {
  cat.hop = 0; cat.rot = 0; cat.flip = 1; cat.flipTarget = 1;
  spawnDust(cat.x, cat.y + 2, 4);
  if (G.stolen >= 3) { endGame('win'); return; }
  beginRound(G.stolen, false);
}

function triggerCaught() {
  if (G.mode !== 'playing') return;
  G.hearts = Math.max(0, G.hearts - 1);
  G.caught++;
  G.holding = false;
  G.mode = 'caught'; G.modeT = 0;
  G.shake = 1.0; G.flash = 0.6;
  const cp = checkpointFor(G.prog);
  G.cut = { cp, to: pathPos(cp), from: { x: cat.x, y: cat.y }, landed: false };
  owner.phase = 'caught'; owner.t = 0; owner.turnTarget = 1; owner.swingT = 0;
  showBubble('caught', '야!! 이 도둑고양이야!', 1.5);
  showBanner('들켰다!', '기회 −1 · 뒤로 튕겨남', 1.0, 'caught');
  sndCaught(); playVoice('hiss', 0.5, 1.05);
  vibrate([30, 40, 60]);
  cat.pose = 'angry'; cat.flipTarget = 1; cat.rot = 0; cat.sx = 1.05; cat.sy = 1.05; cat.bob = 0; cat.hop = 0; cat.holdFish = -1;
  syncHearts(true);
  hudCache.hearts = G.hearts;
  syncSlots();
  G.heartT = 0.3;
}

function stepCaught(dt) {
  G.modeT += dt;
  const c = G.cut;
  const t = G.modeT;
  const D = 1.58;
  if (t < 0.22) {
    cat.pose = 'angry';
    cat.rot = Math.sin(t * 90) * 0.05;
    cat.sx = 1.06 + Math.sin(t * 70) * 0.03; cat.sy = 1.06 - Math.sin(t * 70) * 0.03;
  } else if (t < 0.74) {
    const u = (t - 0.22) / 0.52;
    const e = easeOut(u);
    cat.pose = 'jump';
    cat.flip += (1 - cat.flip) * Math.min(1, dt * 22);
    cat.x = lerp(c.from.x, c.to.x, e);
    cat.y = lerp(c.from.y, c.to.y, e) - Math.sin(u * Math.PI) * 42;
    cat.rot = -0.28 * Math.sin(u * Math.PI);
    cat.sx = 1; cat.sy = 1; cat.bob = 0;
    if (!c.landed && u >= 0.86) {
      c.landed = true;
      spawnDust(c.to.x, c.to.y + 2, 5);
      G.shake = Math.max(G.shake, 0.36);
      sndThud();
    }
  } else {
    if (!c.landed) {
      c.landed = true;
      spawnDust(c.to.x, c.to.y + 2, 5);
      G.shake = Math.max(G.shake, 0.36);
      sndThud();
    }
    cat.pose = 'sulk'; cat.rot = 0; cat.bob = Math.sin(G.t * 1.8) * 0.8;
  }
  if (t >= D) {
    if (G.hearts <= 0) { endGame('caught_out'); return; }
    // resume at checkpoint
    G.prog = c.cp;
    G.mode = 'playing'; G.modeT = 0;
    snapCat();
    cat.pose = 'guard'; cat.rot = 0; cat.sx = 1; cat.sy = 1; cat.hop = 0;
    owner.phase = 'back'; owner.t = 0; owner.turn = 0; owner.turnTarget = 0;
    owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
    owner.plan = []; owner.spec = null;
    startBack(randRange(2.0, 2.4));
    hideBubble();
    showBanner('휴… 살금살금', '다시 기회! 손을 떼면 얼음', 0.9, 'round');
    G.heartT = 0.35;
  }
}

function computeRank() {
  const t = G.timeLeft;
  if (G.stolen >= 3) {
    if (G.caught === 0 && t >= 12) return 'S';
    if (G.caught <= 1 && t >= 4) return 'A';
    return 'B';
  }
  if (G.stolen === 2) return 'C'; // 아슬아슬 도망! (90%)
  if (G.stolen === 1) return 'D'; // 아슬아슬 도망! (80%)
  return 'F'; // 들켜서 서둘러 도망… (60%)
}

function endGame(reason) {
  if (G.mode === 'result') return;
  G.mode = 'result'; G.modeT = 0;
  G.holding = false;
  G.resultShown = false; G.resultShowT = 0;
  const rank = computeRank();
  G.result = { reason, rank, timeLeft: G.timeLeft, stolen: G.stolen, caught: G.caught, perfects: G.perfects };
  hideBubble(); hideGrabTag(); hideBanner();
  owner.phase = 'idle'; owner.turnTarget = 0; owner.curPose = 'back';
  if (reason === 'win') {
    cat.pose = 'happy'; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.rot = 0; cat.holdFish = -1;
    G.shake = 0.3;
    spawnConfetti();
    sndFanfare(); playVoice('purr', 0.4, 1.0);
  } else {
    cat.pose = 'sulk'; cat.flip = 1; cat.flipTarget = 1; cat.hop = 0; cat.rot = 0; cat.holdFish = -1;
    sndFail(); playVoice('grumble', 0.45, 1.0);
  }
  fillResult();
  // best record
  let prev = null;
  try { prev = JSON.parse(localStorage.getItem('fishHeistV47.best') || 'null'); } catch (e) {}
  G.savedBest = prev;
  const cur = { rank, caught: G.caught, timeLeft: G.timeLeft, stolen: G.stolen };
  const better = !prev || RANK_ORDER[rank] > RANK_ORDER[prev.rank] || (rank === prev.rank && G.caught < prev.caught);
  G.newBest = better;
  if (better) { try { localStorage.setItem('fishHeistV47.best', JSON.stringify(cur)); } catch (e) {} }
  updateBestLine();
  G.resultShowT = 0;
}

function updateBestLine() {
  const prev = G.savedBest;
  if (G.newBest) elBestLine.textContent = '🏆 최고 기록 갱신! ' + G.result.rank + '등급';
  else if (prev) elBestLine.textContent = '최고 기록: ' + prev.rank + '등급 (들킨 ' + prev.caught + '번)';
  else elBestLine.textContent = '';
}

/* v4.7 — 결과 화면 한 줄 대조: 예고 보상 → 획득 등급 → 이 등급 지급 (hunt_play v4.3.2 규격) */
const PCT_BY_RANK_V49 = { S: 120, A: 110, B: 100, C: 90, D: 80, F: 60 };
function renderResultCompareV47(gradeKey, gradeTitle) {
  const el = elResultCompare;
  if (!el) return;
  const parts = mctx.gradeTableParts || null;
  const key = String(gradeKey || 'F').toUpperCase();
  const pct = PCT_BY_RANK_V49[key] || 60;
  const paid = parts && parts.byPct ? parts.byPct[key] : `성장·엽전 ${pct}%`;
  // v4.10.2 (뮤즈⑤) — 예고는 획득 등급의 지급표 행(byPct[key])으로: 예고 == 이 등급 지급 == 실제 반영
  const hasParts = !!(parts && parts.byPct);
  const plan = String(mctx.planDirectText || mctx.planAutoText || '');
  const promised = hasParts ? parts.byPct[key] : plan;
  el.textContent = '';
  const main = document.createElement('div');
  main.textContent = `🔎 예고${hasParts ? `(${key} ${pct}% 지급표)` : (plan ? '(직접 B 100%~S 120%)' : '')}${promised ? `: ${promised}` : ''} → 획득 등급 ${key}(${gradeTitle}) → 이 등급 지급 ${pct}%: ${paid}`;
  const note = document.createElement('small');
  note.textContent = '※ 지급에는 생선가게 몰래 서리 자체 보상(야생·유대감 등 · 훔친 생선만큼 포만감)이 더해지고, 등급 배율은 성장·엽전에만 적용돼요. F 등급도 60%는 챙겨요. 실제 반영은 결과 확인 후 실행창에 표시됩니다.';
  el.append(main, note);
  el.hidden = false;
  el.dataset.resultCompareGrade = key;
  container.dataset.resultCompare = `예고 → ${key} → ${paid}`;
}

function fillResult() {
  const r = G.result;
  const R = rankInfoV4101(r.rank, r.reason);
  elRankBadge.textContent = R.seal;
  elRankBadge.dataset.rank = r.rank;
  elRankTitle.textContent = R.title;
  elRankSub.textContent = R.sub;
  elStatStolen.textContent = String(G.stolen);
  elStatCaught.textContent = String(G.caught);
  elStatTime.textContent = G.timeLeft.toFixed(1);
  elStatPerfect.textContent = String(G.perfects);
  const imgs = elResultFish.querySelectorAll('img');
  imgs.forEach((im, i) => im.classList.toggle('ghost', !G.fishTaken[i]));
  elResult.dataset.rank = r.rank;
  elResult.dataset.reason = r.reason;
  container.dataset.v47ResultRank = r.rank;
  container.dataset.v47ResultReason = r.reason;
  renderResultCompareV47(r.rank, R.title);
}

function showResultOverlay() {
  G.resultShown = true;
  elResult.classList.add('show');
  elResult.setAttribute('aria-hidden', 'false');
  try { (SCHEDULE_MODE ? elConfirmBtn : elAgainBtn).focus({ preventScroll: true }); } catch (e) {}
  container.dataset.v42Phase = 'result';
  container.dataset.v47ResultVisible = '1';
}

function stepResult(dt) {
  G.modeT += dt;
  G.resultShowT += dt;
  if (!G.resultShown && G.resultShowT >= 0.75) showResultOverlay();
  // idle cat animation
  if (cat.pose === 'happy') {
    cat.bob = Math.abs(Math.sin(G.t * 5.5)) * 4.5;
    cat.sx = 1 + Math.sin(G.t * 5.5) * 0.02; cat.sy = 1 - Math.sin(G.t * 5.5) * 0.02; cat.rot = Math.sin(G.t * 2.75) * 0.05;
  } else if (cat.pose === 'sulk') {
    cat.bob = Math.sin(G.t * 1.8) * 0.8;
  }
}

function restart() {
  unlockAudio();
  if (G.mode !== 'result') return;
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  G.round = 0; G.stolen = 0; G.hearts = MAX_HEARTS; G.caught = 0; G.perfects = 0;
  G.timeLeft = TOTAL_TIME; G.prog = 0; G.fishTaken = [false, false, false];
  G.result = null; G.resultShown = false; G.resultShowT = 0;
  G.shake = 0; G.flash = 0; G.timeScale = 1; G.grabQ = '';
  input.down = false; input.id = null; G.holding = false;
  G.stepCount = 0;
  elTip.classList.remove('dim');
  syncHearts(false);
  syncSlots();
  beginRound(0, false);
  sndPress();
}

function backToTitle() {
  elResult.classList.remove('show');
  elResult.setAttribute('aria-hidden', 'true');
  elHud.classList.add('hidden');
  elProgWrap.classList.add('hidden');
  elTip.classList.add('hidden');
  elGrabTag.classList.add('hidden');
  hideBubble(); hideBanner();
  elCountOverlay.classList.add('hidden');
  elTitle.classList.remove('hidden');
  G.mode = 'title'; G.modeT = 0; G.holding = false; G.prog = 0; G.result = null;
  G.shake = 0; G.flash = 0; G.timeScale = 1;
  owner.phase = 'idle'; owner.turnTarget = 0; owner.turn = 0; owner.prevPose = 'back'; owner.curPose = 'back'; owner.switchT = 9;
  cat.holdFish = -1; cat.hop = 0; cat.rot = 0;
  snapCat();
}

// ============================================================ input
function onPointerDown(ev) {
  const tgt = ev.target;
  if (tgt && tgt.closest && (tgt.closest('button') || tgt.closest('#titleOverlay'))) return;
  if (G.mode === 'result') return; // overlay buttons only
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  ev.preventDefault();
  unlockAudio();
  input.x = ev.clientX; input.y = ev.clientY; input.hasPos = true;
  if (G.mode === 'title' || G.mode === 'countdown') return;
  if (G.mode === 'result') return;
  if (input.down) return;
  input.down = true; input.id = ev.pointerId;
  if (G.mode === 'grabReady') { grabNow(); return; }
  if (G.mode === 'playing') {
    G.holding = true;
    cat.pose = 'hunt';
    G.footT = Math.min(G.footT, 0.04);
    // immediate catch if pressing while owner is looking (no grace left)
    if (owner.phase === 'look' && owner.grace <= 0) triggerCaught();
    return;
  }
  // grabCut / flee / caught : ignored for gameplay
}
function onPointerMove(ev) {
  input.x = ev.clientX; input.y = ev.clientY;
}
function onPointerUp(ev) {
  if (input.id != null && ev.pointerId !== input.id) return;
  input.down = false; input.id = null; input.hasPos = false;
  if (G.mode === 'playing') {
    G.holding = false;
    if (cat.pose === 'hunt') cat.pose = 'guard';
  } else if (G.mode === 'grabReady') {
    // no-op: tap already handled at pointerdown
  }
  G.holding = false;
}
function releaseAll() {
  input.down = false; input.id = null; input.hasPos = false;
  G.holding = false;
}

stage.addEventListener('pointerdown', onPointerDown, { passive: false });
winOn('pointermove', onPointerMove, { passive: true });
winOn('pointerup', onPointerUp, { passive: false });
winOn('pointercancel', onPointerUp, { passive: false });
winOn('blur', releaseAll);
docOn('visibilitychange', () => { if (document.hidden) releaseAll(); });
stage.addEventListener('contextmenu', (e) => e.preventDefault());
docOn('gesturestart', (e) => e.preventDefault());

// keyboard fallback (desktop)
// v4.8.2 — Shadow DOM 안 버튼은 window 리스너에서 e.target 이 host 로 리타게팅된다(host 는 DIV).
//          composedPath()[0](실제 포커스 원소) 기준으로 판별해야 포커스된 버튼의 Enter/Space 가 정상 동작(click)한다.
function isKeyOnUiControl(e) {
  const origin = (typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
  if (!origin) return false;
  const el = origin.nodeType === 1 ? origin : origin.parentElement || null;
  if (!el) return false;
  if (['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(String(el.tagName || '').toUpperCase())) return true;
  if (typeof el.closest === 'function' && el.closest('button, input, select, textarea, a[href], [contenteditable="true"]')) return true;
  return false;
}
winOn('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
    if (isKeyOnUiControl(e)) return;
    e.preventDefault();
    onPointerDown({ target: stage, pointerType: 'key', button: 0, pointerId: 99, clientX: cssW / 2, clientY: cssH * 0.62, preventDefault() {} });
  }
});
winOn('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') {
    if (isKeyOnUiControl(e)) return;
    onPointerUp({ pointerId: 99 });
  }
});

elMute.addEventListener('pointerdown', (e) => { e.stopPropagation(); }, { passive: true });
elMute.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.85;
  try { if (typeof mctx.onMuteChange === 'function') mctx.onMuteChange(muted); } catch (err) {}
  updateMuteUi();
  if (!muted) sndPress();
});
elStartBtn.addEventListener('click', (e) => { e.stopPropagation(); startCountdown(); });
// v4.8.1 — 시작 화면 버튼 바깥(수채화·제목 영역)을 탭해도 자연스럽게 시작(프로토타입의 '아무 곳이나 탭' 복원)
elTitle.addEventListener('pointerdown', (e) => {
  if (G.mode !== 'title') return;
  const tgt = e.target;
  if (tgt && tgt.closest && tgt.closest('button')) return;
  e.preventDefault();
  startCountdown();
});
elAgainBtn.addEventListener('click', (e) => { e.stopPropagation(); restart(); });
elTitleBtn.addEventListener('click', (e) => { e.stopPropagation(); backToTitle(); });
elShareBtn.addEventListener('click', (e) => { e.stopPropagation(); shareCard(); });
elConfirmBtn.addEventListener('click', (e) => { e.stopPropagation(); confirmResultV47(); });
[elStartBtn, elAgainBtn, elTitleBtn, elShareBtn, elConfirmBtn].forEach((b) => b.addEventListener('pointerdown', (e) => e.stopPropagation()));

function confirmResultV47() {
  if (G.mode !== 'result' || __finished) return;
  const r = G.result || { rank: 'F', reason: 'timeout' };
  const rank = r.rank || 'F';
  const R = rankInfoV4101(rank, r.reason);
  const okGrade = rank === 'S' || rank === 'A' || rank === 'B';
  const score = Math.max(0, Math.round(G.stolen * 500 + G.timeLeft * 10 + G.perfects * 60 - G.caught * 120));
  finishGame({
    score,
    grade: rank,
    gradeTitle: R.title,
    bonus: {
      stolen: G.stolen, caught: G.caught, perfects: G.perfects,
      timeLeft: Math.round(G.timeLeft * 10) / 10,
      // v4.9 — 훔친 생선만큼 포만감(0~3). F(0마리)는 자동으로 0
      foodGain: Math.max(0, Math.min(3, G.stolen)),
    },
    stats: { wild: 1 },
  });
}
function hideGrabTag() { elGrabTag.classList.add('hidden'); }function hideGrabTag() { elGrabTag.classList.add('hidden'); }

// ============================================================ result share card
function roundRectPath(c, x, y, w, h, r) { rr(c, x, y, w, h, r); }

function buildShareCard() {
  const CW = 750, CH = 1050;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const c = cv.getContext('2d');
  const r = G.result || { rank: 'B' };

  // paper bg
  let g = c.createLinearGradient(0, 0, 0, CH);
  g.addColorStop(0, '#fff8ea'); g.addColorStop(1, '#f1dcb8');
  c.fillStyle = g; c.fillRect(0, 0, CW, CH);
  // watercolor blobs
  const blobs = [[90, 110, 190, 'rgba(255,164,120,.22)'], [660, 180, 220, 'rgba(120,170,190,.20)'], [120, 930, 230, 'rgba(240,190,90,.24)'], [640, 900, 200, 'rgba(230,120,110,.16)']];
  blobs.forEach(([x, y, rad, col]) => {
    const rg = c.createRadialGradient(x, y, 10, x, y, rad);
    rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  });
  // frame
  c.strokeStyle = 'rgba(107,74,38,.55)'; c.lineWidth = 4; roundRectPath(c, 26, 26, CW - 52, CH - 52, 30); c.stroke();
  c.strokeStyle = 'rgba(107,74,38,.25)'; c.lineWidth = 2; roundRectPath(c, 38, 38, CW - 76, CH - 76, 22); c.stroke();

  // header
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#8a5a2a'; c.font = '800 24px ' + FONT;
  c.fillText('길냥이 메이커 · 미니게임 프로토타입', CW / 2, 88);
  c.fillStyle = '#3b2615'; c.font = '900 62px ' + FONT;
  c.fillText('생선가게 몰래 서리', CW / 2, 162);

  // scene strip
  const sx0 = 70, sy0 = 214, sw = CW - 140, sh = 250;
  c.save();
  roundRectPath(c, sx0, sy0, sw, sh, 22); c.clip();
  const bg = IMG.bg;
  if (bg && bg.naturalWidth) {
    const sc = Math.max(sw / bg.naturalWidth, sh / bg.naturalHeight);
    c.drawImage(bg, sx0 + (sw - bg.naturalWidth * sc) / 2 - 40, sy0 + (sh - bg.naturalHeight * sc) / 2, bg.naturalWidth * sc, bg.naturalHeight * sc);
  } else { c.fillStyle = '#6b4a2e'; c.fillRect(sx0, sy0, sw, sh); }
  c.fillStyle = 'rgba(20,14,10,.18)'; c.fillRect(sx0, sy0, sw, sh);
  // fish on the strip
  const fishXs = [250, 380, 515];
  FISH.forEach((def, i) => {
    if (!G.fishTaken[i]) return;
    const sp = buildFishSprite(def, 150, 2, true);
    c.drawImage(sp.canvas, fishXs[i] - sp.w / 2, sy0 + sh / 2 - sp.h / 2 + 6, sp.w, sp.h);
  });
  c.restore();
  c.strokeStyle = 'rgba(70,45,22,.65)'; c.lineWidth = 4; roundRectPath(c, sx0, sy0, sw, sh, 22); c.stroke();

  // rank seal
  const R = RANKS[r.rank] || RANKS.B;
  const cx = CW / 2, cy = 560;
  const sealCols = { S: ['#ffd45c', '#e08a12', '#b86605'], A: ['#9db9cf', '#587a94', '#3c5b73'], B: ['#d9a066', '#9a6230', '#70461f'], C: ['#9fb59b', '#61805d', '#46634a'], F: ['#9a938c', '#5c5651', '#403c38'] }[r.rank] || ['#d9a066', '#9a6230', '#70461f'];
  c.save();
  c.translate(cx, cy); c.rotate(-0.06);
  const sg = c.createLinearGradient(-70, -70, 70, 70);
  sg.addColorStop(0, sealCols[0]); sg.addColorStop(0.7, sealCols[1]); sg.addColorStop(1, sealCols[2]);
  c.fillStyle = 'rgba(60,35,12,.18)'; c.beginPath(); c.arc(0, 7, 84, 0, Math.PI * 2); c.fill();
  c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 84, 0, Math.PI * 2); c.fill();
  c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke();
  c.fillStyle = '#fff'; c.font = '900 112px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 0; c.shadowOffsetY = 4;
  c.fillText(R.seal, 0, 6);
  c.shadowOffsetY = 0;
  c.restore();

  // rank title & sub
  c.fillStyle = '#3b2615'; c.font = '900 46px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(R.title, CW / 2, 690);
  c.fillStyle = '#7a5a3a'; c.font = '700 24px ' + FONT;
  c.fillText(R.sub, CW / 2, 736);

  // stats row
  const stats = [['훔친 생선', G.stolen + ' / 3'], ['들킨 횟수', G.caught + '번'], ['남은 시간', G.timeLeft.toFixed(1) + '초'], ['완벽한 앞발', G.perfects + '번']];
  stats.forEach(([cap, val], i) => {
    const bx = 70 + i * 155, by = 782, bw = 145, bh = 92;
    c.fillStyle = 'rgba(255,255,255,.62)'; roundRectPath(c, bx, by, bw, bh, 16); c.fill();
    c.strokeStyle = 'rgba(120,85,45,.3)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8a6a4a'; c.font = '800 19px ' + FONT; c.fillText(cap, bx + bw / 2, by + 30);
    c.fillStyle = '#3b2615'; c.font = '900 30px ' + FONT; c.fillText(val, bx + bw / 2, by + 66);
  });

  // footer
  c.fillStyle = '#8a5a2a'; c.font = '800 22px ' + FONT;
  const now = new Date();
  const dateStr = now.getFullYear() + '.' + String(now.getMonth() + 1).padStart(2, '0') + '.' + String(now.getDate()).padStart(2, '0');
  c.fillText('꾹 눌러 살금살금 · 돌아보기 전 손 떼기!', CW / 2, 936);
  c.fillStyle = '#a07a52'; c.font = '700 19px ' + FONT;
  c.fillText(dateStr + ' · 45초 한 판 · 기회 3번', CW / 2, 974);
  return cv;
}

function shareCard() {
  try {
    const cv = buildShareCard();
    G.shareCount++;
    const doDownload = (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = '생선가게_몰래서리_결과.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    if (cv.toBlob) {
      cv.toBlob((blob) => {
        if (!blob) return;
        const file = (typeof File !== 'undefined') ? new File([blob], '생선가게_몰래서리_결과.png', { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({ files: [file], title: '생선가게 몰래 서리', text: '등급 ' + (G.result ? G.result.rank : '') + ' — 생선가게 몰래 서리!' }).catch(() => doDownload(blob));
        } else {
          doDownload(blob);
        }
      }, 'image/png');
    }
  } catch (e) { console.warn('share failed', e); }
}

// ============================================================ ambient step / loop
function stepAmbient(dt) {
  G.t += dt;
  // owner visual pose switching & turn tween
  owner.switchT += dt;
  const vp = poseForPhase(owner.phase);
  if (vp !== owner.curPose) { owner.prevPose = owner.curPose; owner.curPose = vp; owner.switchT = 0; }
  owner.turn += (owner.turnTarget - owner.turn) * Math.min(1, dt * 14);
  // bubble timer
  if (owner.bubbleT > 0) { owner.bubbleT -= dt; if (owner.bubbleT <= 0) elBubble.classList.remove('show'); }
  // banner timer
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) elBanner.classList.remove('show'); }
  // fx decay
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 2.4);
  if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.2);
  if (G.timeScale < 1 && G.mode !== 'grabCut') G.timeScale = Math.min(1, G.timeScale + dt * 4);
  updateParts(dt);
  syncHud();
}

function step(dt) {
  stepAmbient(dt);
  container.dataset.v42Phase = G.mode;
  switch (G.mode) {
    case 'countdown': countTick(dt); break;
    case 'title': stepTitle(dt); break;
    case 'playing': stepPlaying(dt); break;
    case 'grabReady': stepGrabReady(dt); break;
    case 'grabCut': stepGrabCut(dt); break;
    case 'flee': stepFlee(dt); break;
    case 'caught': stepCaught(dt); break;
    case 'result': stepResult(dt); break;
  }
}

function render() {
  const c = ctx;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, W, H);
  c.save();
  if (G.shake > 0.01) {
    const m = G.shake * 9;
    c.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  if (layersBuilt && layerBack) c.drawImage(layerBack, 0, 0, W, H);
  drawFishAll(c, G.t);
  drawGrabRing(c, G.t);
  drawCat(c, G.t);
  drawSpeedLines(c);
  if (layersBuilt && layerFront) c.drawImage(layerFront, 0, 0, W, H);
  drawOwner(c, G.t);
  drawVisionCone(c, G.t);
  drawFx(c);
  drawTouchRing(c, G.t);
  c.restore();
}

let lastTs = 0, frameCount = 0;
function frame(ts) {
  if (!__alive) return;
  raf(frame);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (!(dt > 0)) dt = 0.016;
  dt = Math.min(dt, 0.05);
  frameCount++;
  if (assetsReady) {
    step(dt);
    render();
  }
}

// ============================================================ resize
function resize() {
  const r = stage.getBoundingClientRect();
  cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
  W = DW;
  H = W * cssH / cssW;
  k = (cssW * Math.min(window.devicePixelRatio || 1, 3)) / W;
  canvas.width = Math.max(2, Math.round(cssW * Math.min(window.devicePixelRatio || 1, 3)));
  canvas.height = Math.max(2, Math.round(cssH * Math.min(window.devicePixelRatio || 1, 3)));
  computeLayout();
  buildLayers();
  if (G.mode === 'title') { cat.x = L.way[0].x; cat.y = H * 0.824; }
  else if (G.mode === 'playing' || G.mode === 'grabReady') snapCat();
}
let resizeT = 0;
winOn('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 60); });
if (window.visualViewport) { const vvEl = window.visualViewport; const vvFn = () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 60); }; vvEl.addEventListener('resize', vvFn); __listeners.push(() => vvEl.removeEventListener('resize', vvFn)); }

// ============================================================ v4.7 UI setup (title/result)
function setupV47UI() {
  try {
    if (elTitleCat) elTitleCat.src = `assets/sprites/${breedSpritePrefix()}_${CAT_SPRITE_CUT.curious}.webp`;
    if (SCHEDULE_MODE) {
      elConfirmBtn.textContent = '✅ 정산하고 돌아가기';
      elAgainBtn.hidden = true; elTitleBtn.hidden = true;
      if (elFeedbackHint) elFeedbackHint.textContent = '직접 플레이 보상은 결과 확인 후 적용됩니다';
    } else {
      elConfirmBtn.textContent = '✅ 결과 확인 · 돌아가기';
      elConfirmBtn.classList.remove('big-btn');
      elConfirmBtn.classList.add('mid-btn');
      const row = elShareBtn && elShareBtn.parentElement;
      if (row && elConfirmBtn.parentElement !== row) row.insertBefore(elConfirmBtn, elShareBtn);
      elAgainBtn.hidden = false; elTitleBtn.hidden = true;
      if (elFeedbackHint) elFeedbackHint.textContent = '연습 한 판은 결과 확인 후 한 번만 정산돼요 · [한 판 더]는 보상 없이 다시 시작해요';
    }
    const gt = elGradeLine;
    if (gt) {
      const txt = String(mctx.gradeTable || '');
      const cmpTxt = String(mctx.rewardCompare || '');
      gt.innerHTML = '';
      if (cmpTxt) {
        const cmp = document.createElement('div');
        cmp.className = 'reward-compare-line';
        cmp.dataset.rewardCompare = '1';
        cmp.textContent = cmpTxt;
        gt.appendChild(cmp);
        container.dataset.rewardCompare = cmpTxt;
      }
      if (txt) {
        const line = document.createElement('div');
        line.textContent = txt;
        gt.appendChild(line);
        container.dataset.gradeTable = txt;
      }
      gt.hidden = !(cmpTxt || txt);
    }
  } catch (e) { /* 무시 */ }
}

// ============================================================ boot
function boot() {
  seedRng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  updateMuteUi();
  computeLayout();
  snapCat();
  cat.pose = 'curious';
  setupV47UI();
  loadAssets().then(() => {
    stateReady = true;
  });
  raf(frame);
}

// ============================================================ debug / QA hook (v4.7)
const debugApi = {
  get ready() { return stateReady; },
  imageStats,
  get spritePrefix() { return breedSpritePrefix(); },
  get practiceMode() { return !SCHEDULE_MODE; },
  get state() {
    const ringU = G.mode === 'grabReady' ? (G.ring.t % RING_PERIOD) / RING_PERIOD : 0;
    return {
      mode: G.mode,
      phase: owner.phase,
      ownerT: +owner.t.toFixed(2),
      ownerDur: +owner.dur.toFixed(2),
      ownerPose: owner.curPose,
      ownerTurn: +owner.turn.toFixed(2),
      prog: +G.prog.toFixed(1),
      round: G.round,
      roundName: ROUNDS[Math.min(2, G.round)].name,
      stolen: G.stolen,
      hearts: G.hearts,
      caught: G.caught,
      perfects: G.perfects,
      timeLeft: +G.timeLeft.toFixed(2),
      holding: G.holding,
      catPose: cat.pose,
      catX: +cat.x.toFixed(1), catY: +cat.y.toFixed(1),
      catFlip: +cat.flip.toFixed(2),
      ringU: +ringU.toFixed(3),
      grabQ: G.grabQ,
      rank: G.result ? G.result.rank : '',
      rankTitle: G.result ? rankInfoV4101(G.result.rank, G.result.reason).title : '',
      reason: G.result ? G.result.reason : '',
      bubbles: elBubble.classList.contains('show') ? elBubble.textContent : '',
      bubbleKind: elBubble.classList.contains('show') ? (elBubble.dataset.kind || '') : '',
      banner: elBanner.classList.contains('show') ? elBannerMain.textContent : '',
      fishTaken: G.fishTaken.slice(),
      titleVisible: !elTitle.classList.contains('hidden'),
      hudVisible: !elHud.classList.contains('hidden'),
      countVisible: !elCountOverlay.classList.contains('hidden'),
      countText: elCountNum.textContent,
      grabTagVisible: !elGrabTag.classList.contains('hidden'),
      resultVisible: elResult.classList.contains('show'),
      resultCompare: (elResultCompare && !elResultCompare.hidden) ? elResultCompare.textContent : '',
      // v4.8.1 — result-overlay 가 visibility:hidden 인 상태에서도 offsetParent 가 살아 있어 오탐 → 실제 표시 상태까지 확인
      confirmVisible: elResult.classList.contains('show') && getComputedStyle(elResult).visibility !== 'hidden' && !elConfirmBtn.hidden && elConfirmBtn.offsetParent !== null && getComputedStyle(elConfirmBtn).visibility !== 'hidden',
      againVisible: elResult.classList.contains('show') && getComputedStyle(elResult).visibility !== 'hidden' && !elAgainBtn.hidden && elAgainBtn.offsetParent !== null && getComputedStyle(elAgainBtn).visibility !== 'hidden',
      gradeTable: (elGradeLine && !elGradeLine.hidden) ? elGradeLine.textContent : '',
      rewardCompare: container.dataset.rewardCompare || '',
      muted,
      audioState: actx ? actx.state : 'none',
      particles: parts.length,
      shake: +G.shake.toFixed(2),
      stepCount: G.stepCount,
      warnCount: G.warnCount,
      lookCount: G.lookCount,
      shareCount: G.shareCount,
      newBest: G.newBest,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      overflowY: document.documentElement.scrollHeight - window.innerHeight,
      W: +W.toFixed(1), H: +H.toFixed(1), frameCount,
    };
  },
  qa: {
    setSeed(s) { seedRng(s); },
    scriptNext(arr) { owner.script = (arr || []).map((x) => Object.assign({}, x)); },
    clearScript() { owner.script = []; },
    setProg(p) { G.prog = clamp(p, 0, 100); snapCat(); if (G.prog >= 100 && G.mode === 'playing') enterGrabReady(); },
    setTime(t) { G.timeLeft = Math.max(0, t); },
    setHearts(n) { G.hearts = clamp(n | 0, 0, MAX_HEARTS); hudCache.hearts = -1; },
    setRing(u) { G.ring.t = clamp(u, 0, 0.999) * RING_PERIOD; },
    grabNow() { grabNow(); },
    forceWarn() { if (G.mode === 'playing') { owner.spec = null; owner.plan = ['warnReal']; startWarn(); } },
    forceLook() { if (G.mode === 'playing') { owner.spec = null; owner.plan = []; startLook(); } },
    startNow() {
      if (G.mode === 'title' || G.mode === 'result') { input.down = false; startGame(); G.holding = false; cat.pose = 'guard'; }
      else if (G.mode === 'countdown') { countT = 999; countTick(0); G.holding = false; cat.pose = 'guard'; }
    },
    layout() { return { owner: Object.assign({}, L.owner), fish: L.fish.map((f) => Object.assign({}, f)), way: L.way.map((w) => Object.assign({}, w)), W, H }; },
    cardDataURL() { try { return buildShareCard().toDataURL('image/png'); } catch (e) { return ''; } },
  },
};

boot();
container.__v42Api = debugApi;
try {
  (window.__v42Games = window.__v42Games || {})['fish_heist'] = debugApi;
  window.__fishHeistV47 = debugApi;
  window.__fishHeist = debugApi;
} catch (e) {}

function unmount() {
  if (!__alive) return;
  __alive = false;
  try { __rafs.forEach((id) => window.cancelAnimationFrame(id)); } catch (e) {}
  __rafs.clear();
  __listeners.forEach((fn) => { try { fn(); } catch (e) {} });
  __listeners.length = 0;
  try { if (resizeT) clearTimeout(resizeT); } catch (e) {}
  try { if (actx && typeof actx.close === 'function') actx.close(); } catch (e) {}
  actx = null;
  try { root.innerHTML = ''; } catch (e) {}
  container.dataset.v42Phase = 'unmounted';
}
return unmount;

}
export default { mount };
