# 🀄 고양이 사천성 — 독립 프로토타입 (2026-12-26)

〈길냥이 메이커〉의 기존 수채화 자산으로 만든 **모바일 세로형(390×844) 사천성(Shisen-Sho) 퍼즐** 독립 프로토타입.
**본편 `cat-maker/v2_rebuild/`, `github-pages/v2/`, 루트 v12.1, 다른 프로토타입 폴더는 전혀 건드리지 않았습니다.**
이 폴더 하나만 GitHub Pages 새 경로로 올라갑니다. 빌드 없음 — 정적 파일만으로 동작합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/cat-sichuan-proto/
- 소스 원본: `/workspace/cat-maker/cat_sichuan_proto/` (배포 복사본: `/workspace/github-pages/cat-sichuan-proto/`)
- 화면: 모바일 **390×844** `100dvh` 풀화면(데스크톱 최대 520px 중앙)
- 피클 내장 `images` 도구 미사용 — 아래 표의 기존 수채화 원본만 잘라·리사이즈

## 3줄 플레이 가이드 (타이틀 화면에도 표시)
1. **같은 패 두 장**을 선이 **2번 이하로 꺾이는 길**(바깥 테두리 통로 포함)로 이어 주세요.
2. 빠르게 이으면 **콤보·점수 상승**, 이을 쌍이 없으면 **자동으로 섞여요**.
3. 시간 안에 다 지우면 **S~D 등급** 판정. 힌트·섞기 버튼이 아래에 있어요.

## 진짜 사천성 규칙 (검증 포함)
- 격자를 `(R+2)×(C+2)`로 두고 **테두리 1칸 외곽 통로**까지 지나갈 수 있음. 타일 칸은 통과 불가.
- 경로 탐색 `findPath()`: 0-1 BFS(방향 상태 + 꺾임 수 0·1·2 버킷) → 꺾이는 점만 남긴 폴리라인 반환. **꺾임 ≤ 2(최대 3직선)**.
- **100% 풀이 보장 보드 생성** `generateGrid()`: 종류별 짝을 균등 배분해 무작위 배치 → 그리디로 한 쌍씩 지워 **끝까지 비워지는지 완주 검증**(성공한 제거 순서 자체가 풀이 증명). 실패하면 재배치(최대 800회).
- **남은 쌍 실시간 계산** `countAvailablePairs()` → HUD `N쌍`, 매칭 직후 0이면 680ms 뒤 **부드러운 자동 셔플**(타일 뒤집기 애니메이션).
- **재섞기** `reshuffleRemaining()`: 남은 타일 종류만 다시 배치, 완주 검증 통과 + 최소 1쌍 보장할 때까지 재시도. 수동 섞기는 스테이지당 3회(자동 셔플은 무제한·횟수 무관).
- 자체 검증 `qa.selfTest()` 13종: 직선/1꺾임/외곽 2꺾임/3꺾임 봉쇄 null, **랜덤 보드 40개(쌍 2,876개)에서 `findPath` ↔ 독립 기준탐색(refReachable) 완전 일치**, 반환 경로 유효성(≤2꺾임·타일 통과 0·격자 안), 스테이지 3종 × 6판 생성(풀이보장·균형·초기가능), 재섞기 12회, 교착 2×2 판별.

## 스테이지 구성
| 단계 | 이름 | 격자 | 타일 | 제한시간 | 패 종류 | 타일 크기(390×844) |
|---|---|---|---|---|---|---|
| 1 | 입문 | 6×8 | 48장(24쌍) | 2:30 | 고양이 7품종 + 츄르 (8종 × 3쌍) | 59px |
| 2 | 산책 | 6×10 | 60장(30쌍) | 3:20 | + 한지등 + 붕어 (10종 × 3쌍) | 59px |
| 3 | 도전 | 8×10 | 80장(40쌍) | 4:00 | + 한지등 + 황금잉어 (10종 × 4쌍) | 44px (라벨 숨김) |

- **고양이 7품종** 얼굴 = `v2_rebuild/assets/sprites/{cheese,black,calico,tuxedo,white,tabby,brown}_happy.webp` 원본 수채화의 **머리 부분 사각 크롭**(232×232 → 192×192 WebP). 덧그린 눈·수정 없음.
- **품종별 파스텔 배경 원 + 색 테두리 + 이름 뱃지**로 한눈에 구별: 치즈(주황)·까망이(보라)·삼색이(산호)·턱시도(청록)·흰둥이(하늘)·태비(올리브)·갈색(황갈). 소품: 츄르(`azit_props/touch_churu`)·한지등(`azit_props/decor_hanji_lamp`)·붕어/황금잉어(`minigames/hunt/prey_crucian|prey_golden_carp`) — 모두 원본 수채화.
- **상아/한지 마작패 타일**: CSS 그라데이션 + 아래쪽 입체 그림자 + 색 테두리. 선택 `.sel`(금색 링·들림), 힌트 `.hint`(초록 펄스), 제거 `.pop`(번쩍 팡), 교착/오답 `.shake`, 섞기 `.swap`(Y축 뒤집기).

## 손맛 · 연출
- **금빛 경로선**: 매칭되면 Canvas(`#fx`)에 실제 꺾이는 경로를 0.19초 그려 내고(외곽 글로우 13px → 6.5px → 흰 심 2.6px + 빛나는 선두), 약 0.68초 동안 잠깐 머문 뒤 사라짐. 힌트는 초록 점선(1.5초).
- **파티클**: 경로를 따라 별·반짝이·**고양이 발자국**이 남고, 두 타일 위치에서 별 폭발 + 발자국 + 확장 링. 콤보가 오를수록 입자 수·색(금→주황·분홍) 증가.
- **점수/콤보**: 매칭 100점 × 배수(콤보 1→×1.0, 2→×1.5, 3→×2.0, 4→×2.5, 5+→×3.0). 콤보는 **4.5초 유지 게이지**(HUD `×N` + 게이지 바), 콤보 시 "+150 · 콤보 ×3!" 플로팅 텍스트.
- **소리** (Web Audio 실시간 합성 + 기존 수채화 음성): 타일 딸깍/선택/해제/오답, 매칭 펜타토닉 딩동(콤보 오를수록 음 상승 + 2음 아르페지오), 힌트 반짝, 섞기 휘리릭, 시작/클리어 팡파레, 실패 하강음. 음성 `kitten_mew`(시작) `meow`(콤보 3·6·9, 최고기록) `purr`(클리어) `grumble`(실패). 우측 상단 **음소거 토글**(localStorage `catSichuan.muted`).
- **힌트**(무제한·사용 횟수는 등급에 반영), **섞기**(3회), **다시**(즉시 새 판), **일시정지**(시간·콤보·연출 정지, 계속하기/다시 하기/단계 선택).
- **결과 카드**: 등급 인장 S/A/B/C/D(도장 찍히는 애니메이션) + 등급 제목, 총점(매칭 점수 + 남은 시간×10초 보너스), 남은 시간·최대 콤보·힌트·섞기(자동 포함), `최고 기록 갱신!` 뱃지, 단계별 최고 기록(localStorage `catSichuan.best`), `다음 단계 ▶` / `다시 하기` / `단계 선택`.
- **등급 기준**: 클리어 시 남은 시간 40% 이상 & 힌트 ≤1 → **S**, 25% 이상 & 힌트 ≤4 → **A**, 10% 이상 → **B**, 그 외 클리어 → **C**, 시간 초과 → **D**.
- **타이틀**: 한지 배경 · 고양이 7품종 얼굴 줄 · 단계 카드 3장(최고 등급·점수 뱃지) · 3줄 가이드 · 큰 `[게임 시작]` 버튼(`pointer-events:auto`, 60px). 첫 터치에서 AudioContext 잠금 해제.

## 파일 구성
```
cat_sichuan_proto/
├ index.html   화면 구조 (HUD·보드+FX 캔버스·컨트롤·타이틀/일시정지/결과 오버레이)
├ style.css    한지·원목 톤, 마작패 타일·애니메이션·오버레이 (390×844 우선, 360×640 대응)
├ game.js      규칙 엔진·보드 생성/검증·입력·Web Audio·Canvas FX·결과·QA 훅 (단일 파일, 의존성 0)
├ assets/tiles/*.webp   11종 (192×192) — 고양이 7품종 얼굴 + 츄르·한지등·붕어·황금잉어
├ assets/voices/*.mp3   v2_rebuild 원본 5종 (meow·purr·kitten_mew·grumble·chatter)
└ tools/
  ├ qa_local.py     Playwright 390×844 실터치 QA (로컬/라이브, 49+ 체크 + 스크린샷)
  └ probe.py        개발용 빠른 스모크
```

## QA 훅 `window.__catSichuan`
- `state`: `mode, stageIndex, stageNo, cols, rows, remaining, score, combo, maxCombo, comboGauge, timeLeft, timeTotal, hintsUsed, shufflesLeft, autoShuffles, availablePairs, selected, hintPair, lastPath, pathAnims, particles, result{rank,rankTitle,cond,matchScore,timeBonus,finalScore,maxCombo,timeLeft,hintsUsed,shufflesUsed,autoShuffles,isBest,nextStage,...}, muted, finishing, lastGain, titleVisible, hudVisible, resultVisible, pauseVisible, controlsVisible, grid, cell, gap, boardW, boardH, overflowX, overflowY, W, H, frameCount, clock, toast, best`
- `imageStats()`: 모든 타일 이미지 로드 결과
- `qa`: `selfTest()` · `startStage(i)` · `toTitle()` · `availablePairs()` · `setTime(t)` · `setSeed(n)` · `hintNow()` · `shuffleNow()` · `autoShuffleNow()` · `armDeadlockTrap()`(2×2 A B/B A 교착 + C 쌍 1조로 재배치 — 자동 셔플 검증용) · `tileRect(r,c)` · `hintClassCount()` · `stageCards()`

## QA 실행
```
python3 tools/qa_local.py local     # 로컬 서버 + 49 체크 + 스크린샷 → deliverables/…/local/
python3 tools/qa_local.py live      # GitHub Pages 라이브 동일 검증 → deliverables/…/live/
```
QA는 **`page.touchscreen.tap` 실터치만** 사용합니다(JS `.click()` 우회 없음). 390×844 · dsf 2 · `has_touch=True` · `is_mobile=True`.
검증 범위: 이미지 11종 로드, 오버플로 0, `[게임 시작]` 실터치, 힌트 실터치·반짝임·경로선, 꺾이는 쌍 실터치 매칭(점수/콤보/경로선/파티클/타일 제거), 3연속 콤보, 다른 종류 선택 이동·선택 해제, 섞기 실터치, 일시정지(시간 정지)·계속하기, 실터치만으로 21쌍 제거, 교착 2×2 → 자동 셔플, 클리어 S 결과 카드·localStorage 최고 기록, 다시 하기, 일시정지→다시 하기, 음소거 토글, 일시정지→단계 선택→타이틀 뱃지, 2단계(60장)·매칭·시간 초과 D, 3단계(80장·10종×8장), 새로고침 후 기록 유지, 콘솔/페이지/HTTP 에러 0, 360×640 소형 화면 스모크.

## 알려진 범위
- 이 폴더는 **독립 프로토타입**이며 본편 `/v2/`에는 아직 연결하지 않았습니다(합격 후 통합).
- BGM·광고·보상·서버 저장 없음. 기록은 브라우저 localStorage에만 저장.
- 아이폰 사파리 실기기에서의 오디오 잠금 해제·터치감은 Playwright(Chromium) 검증 범위 밖입니다.
