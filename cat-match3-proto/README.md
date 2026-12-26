# 🔥 냥냥팡 (매치3 퍼즐) — 독립 프로토타입 v2 (2026-12-26)

〈길냥이 메이커〉의 기존 수채화 고양이 자산만으로 만든 **냥냥팡 모바일 세로형(390×844) 매치3 퍼즐**의 **v2 손맛 · 사운드 · 시인성 개편**입니다.
v1 피드백 — "사운드가 박진감이 없고", "빗금친 고양이가 뭔지 잘 안보여", "손맛이 없다" — 를 3대 목표로 뜯어고쳤습니다.
**`v2_rebuild/`, `github-pages/v2/`, `cat-sichuan-proto/`, 루트 `v12.1`은 건드리지 않았고 `cat-match3-proto/`만 수정했습니다.**

- 라이브: **https://a01066671800-eng.github.io/cat-maker/cat-match3-proto/?v=2** (`style.css?v=2` · `game.js?v=2`)
- 화면: 모바일 **390×844** `100dvh` 풀화면 · 데스크톱 최대 520px 중앙 · **v2 표시**(타이틀 태그 v2 칩 · HUD 점수판 v2 칩)

## v2에서 바뀐 것

### 1) 사운드 박진감 (Web Audio 아케이드 펀치 + 신스 BGM)
- 마스터 체인: `master gain → DynamicsCompressor → destination`, SFX 버스와 BGM 버스 분리(찢어짐 방지).
- **매치 팝**: 저음 킥 펀치(120→45Hz) + 쫀득한 버블 스냅(상승 사인 + 밴드패스 노이즈) + 밝은 벨/차임(3배음).
  - 콤보 `×1 → ×8+`: C장조 펜타토닉을 따라 치솟는 피치, 2콤보↑ 5도 하모니, 3콤보↑ 옥타브 아래 몸통, 5콤보↑ 고음, **6콤보↑ 반짝이 글리산도**.
- **줄폭탄**: 레이저 "쓔우웅" 스윕(사우톱+밴드패스) + 폭발 서브베이스(105→30Hz) — 가로/세로 미세 음정 차이.
- **냥폭탄**: 묵직한 붐(150→36Hz) + 유리/별 파편 차임 6연발.
- **무지개 츄르**: 12음 펜타토닉 아르페지오 스윕 + 대폭발(120→28Hz) + 고음 잔향.
- **BGM 루프**: 킥·하이햇·클랩·베이스·마림바 신스 루프 — 일반 **112bpm** / 피버 **152bpm 업템포** / 마지막 10초 **140bpm 허리 + 째깍** / 일시정지·타이틀·결과·음소거에서 정지. 음소거 버튼과 연동.
- 첫 사용자 터치(`pointerdown` capture)에서 `AudioContext.resume()` 즉시 실행.

### 2) 특수 블록 시인성 (빗금 오버레이 완전 폐기)
- **가로 줄폭탄(`row`)**: 금빛/네온 주황 글로우 테두리 + 흐르는 광선 하이라이트 + **하단 ◄ ► 화살표 뱃지**(고양이 얼굴 비가림).
- **세로 줄폭탄(`col`)**: 시원한 시안/하늘빛 테두리 + 세로 광선 + **우측 ▲ ▼ 화살표 뱃지** — 가로와 색·방향이 확 다름.
- **냥폭탄(`bomb`)**: 붉은-황금 폭발 링 맥박 + 우하단 **💥 3×3 뱃지**.
- **무지개 츄르**: 더 크고 눈부신 회전 무지개 후광 + 궤도 반짝이 별 3개.
- **발동 순간**: 가로=금빛 · 세로=시안 **굵은 레이저 빔(0.28s)** 이 보드를 꿰뚫고, 냥폭탄은 3겹 충격파 링·무지개는 확장 링.
- 보드 래퍼 DOM 클래스 `sp-row` · `sp-col` · `sp-bomb` · `sp-rainbow`(+`data-specials`)로 현재 특수 블록 상태를 반영.

### 3) 손맛(게임 필 · 타격감 · 리듬감)
- **히트스톱**: 일반 3매치는 0, 4·5매치 생성 45ms, 줄폭탄 45ms, 냥폭탄 50ms, 무지개 55ms, 5콤보↑ 35→55ms — 짧게 '탁' 멈췄다 터짐(+낮은 thump음).
- **스쿼시 & 스트레치**: 터질 때 **1.18배 팡!** 부풀었다가 소멸, 낙하 착지 시 납작(0.85)→복원 통통 바운스, 선택 타일 1.12배 스프링 맥박.
- **화면 흔들림 차등**: 3매치 1.8(미세) → 4매치 생성 5 → 줄폭탄 8 → 냥폭탄 12 → 무지개/피버 14, 빠르게 잦아드는 `f²` 감쇠.
- **템포 20~30% 경쾌**: 교체 130→95ms, 연쇄 간격 235→170ms, 낙하 200+→150+ms, 인트로 낙하 250→190ms.
- **스와이프 즉응**: 임계 `max(16px, cell×0.35) ≈ 18px`, 손가락 떼기 전 `pointermove`에서 바로 교체.
- **Android 햅틱(`navigator.vibrate`, 지원 시에만 안전 호출)**: 매치 12ms / 4매치·폭탄 `[20,25,35]` / 피버·무지개 `[25,30,25,30,45]` / 무효 8ms.

## 게임 규칙 (v1 그대로)
- 7×7 · 60초 · 스와이프/탭 두 번 교체 · 4가로→`row` · 4세로→`col` · L/T 5칸→`bomb`(3×3) · 5직선→`RAINBOW`.
- 연쇄 콤보, 5콤보부터 8초 피버(점수 ×2, 황금빛 배경), 4초 무입력 자동 힌트, [힌트] 버튼, 교착 자동 셔플.
- 점수 `(제거×100 + 특수 생성×200) × 콤보 × (피버?2:1)` · S/A/B/C/D · `localStorage` 키 `catMatch3.v1.best` · `catMatch3.v1.muted`.
- 결과 카드: 등급 스탬프 · 점수 · NEW BEST · 최대 콤보 · 특수 블록 · 지운 고양이 · 최고 기록.

## 파일 구성
```
cat-match3-proto/
  index.html   타이틀(v2 칩) · HUD(v2 칩) · 보드 캔버스 · 레전드 5장 · 일시정지/결과 카드
  style.css    한지·원목 톤 UI + v2 배지/레전드 색(주황 가로 · 시안 세로 · 붉은 3×3 · 무지개)
  game.js      규칙 엔진 + 캔버스 렌더/스킨 + Web Audio(펀치 SFX + 신스 BGM) + 햅틱 + QA API
  assets/tiles/*.webp   수채화 고양이 6품종 + 무지개 츄르 7종 (기존 자산 복사)
  assets/voices/*.mp3   meow · purr · kitten_mew · chatter · grumble 5종
```

## 검증
- `window.__catMatch3.qa.selfTest()` — **33/33 PASS** (기존 25 + v2 특수 블록 DOM 클래스 · 레이저 스펙 · 햅틱 패턴 · 진동 가드 · 히트스톱 · BGM 스펙 · 손맛 상수 · 사운드 API 8항목).
- Playwright 실터치 QA(390×844, `touchscreen.tap` + CDP 터치 스와이프만, JS `.click()` 0) — 로컬/라이브 **71/71 PASS**.
  - 이름 변경(냥냥팡) 후 라이브 스모크 결과·스크린샷: `/workspace/deliverables/냥냥팡_냥냥짝_이름변경_2026-12-26/live/`
- QA 훅 `window.__catMatch3.qa`: `selfTest, tileRect, board, boardRaw, availableMoves, invalidSwap, loadBoard, setTime, setScore, setSeed, fxStats, soundCounts, images, runs, movesCount, simulate, searchFeverFixture, feverFixture, fixtures, parse, analyze, audio, haptics, specialDom, hitstop, hapticForStep, haptic, safeVibrate, bgmSpec, laserSpec`.
