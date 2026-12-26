# 🀄 고양이 사천성 v2 — 독립 프로토타입 (2026-12-26)

〈길냥이 메이커〉의 기존 수채화 자산으로 만든 **모바일 세로형(390×844) 사천성(Shisen-Sho) 퍼즐** 독립 프로토타입의 **v2 난이도 업그레이드**.
v1 실플레이 피드백("너무 연결이 다 되는거 아냐?", "웅 너무 쉽네")에 맞춰 **패 종류를 8~10종 → 24종**으로 늘리고, 같은 패 6장 배치를 없애 **진짜 사천성다운 쫄깃한 판**으로 재설계했습니다.
**본편 `cat-maker/v2_rebuild/`, `github-pages/v2/`, 루트 v12.1, 다른 프로토타입 폴더는 전혀 건드리지 않았습니다.** `cat-sichuan-proto/`만 수정·배포합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/cat-sichuan-proto/?v=2
- 소스 원본: `/workspace/cat-maker/cat_sichuan_proto/` (배포 복사본: `/workspace/github-pages/cat-sichuan-proto/`)
- 화면: 모바일 **390×844** `100dvh` 풀화면(데스크톱 최대 520px 중앙) · **`?v=2` 캐시 버스터**
- 피클 내장 `images` 도구 미사용 · 새 그림·눈 덧그리기 0 — 아래 24종 모두 **기존 수채화 원본만 크롭·리사이즈**

## v2에서 바뀐 것 (v1 → v2)
| 항목 | v1 | v2 |
|---|---|---|
| 패 종류 | 8~10종 | **24종** (고양이 7 + 소품 17) · 단계별 **16 / 20 / 24종** |
| 같은 패 장수 | 6장(3쌍)·8장(4쌍) | **2장(1쌍) 또는 4장(2쌍)만** · 6장 이상 완전 제거 |
| 1단계 구성 | 8종 × 6장 | **4장 8종 + 2장 8종 = 16종 48장** (24쌍) |
| 2단계 구성 | 10종 × 6장 | **4장 10종 + 2장 10종 = 20종 60장** (30쌍) |
| 3단계 구성 | 10종 × 8장 | **4장 16종 + 2장 8종 = 24종 80장** (40쌍) |
| 초기 인접(바로 붙은) 같은 패 | 제한 없음 | **≤1쌍(1·2단계) / ≤2쌍(3단계)** |
| 초기 이을 수 있는 쌍 | 많음 | **2~5쌍(1단계) / 2~6쌍(2단계) / 2~7쌍(3단계)** · 0쌍 교착 금지 |
| 제한시간 | 2:30 / 3:20 / 4:00 | **3:00 / 4:00 / 5:00** (종류가 늘어난 만큼 여유) |
| 콤보 유지 | 4.5초 | **5.0초** |
| 최고 기록 키 | `catSichuan.best` / `.stage` | **`catSichuan.v2.best` / `.v2.stage`** (v1 기록과 분리 — 난이도가 완전히 달라졌으므로 v1 S 기록을 물려받지 않음. v1 키는 그대로 둠) |
| UI 표시 | — | 타이틀 **`v2 패 종류 확대 · 수채화 24종`** 뱃지 · HUD 단계 표시 옆 **`v2`** 태그 · 카드에 종류/시간 표시 |

## 패 24종 전체 목록 (모두 기존 수채화 원본)
**고양이 7품종** — v1과 동일: `v2_rebuild/assets/sprites/{cheese,black,calico,tuxedo,white,tabby,brown}_happy.webp` 머리 크롭(232×232 → 192×192 WebP)

| # | id | 이름 | 테두리색 | 원본 수채화 |
|---|---|---|---|---|
| 1 | cheese | 치즈 | 주황 #E8912A | sprites/cheese_happy.webp |
| 2 | black | 까망이 | 보라 #6E5BA8 | sprites/black_happy.webp |
| 3 | calico | 삼색이 | 산호 #DD6A4E | sprites/calico_happy.webp |
| 4 | tuxedo | 턱시도 | 청록 #2D8C86 | sprites/tuxedo_happy.webp |
| 5 | white | 흰둥이 | 하늘 #3E82C9 | sprites/white_happy.webp |
| 6 | tabby | 태비 | 올리브 #6A8C35 | sprites/tabby_happy.webp |
| 7 | brown | 갈색 | 황갈 #8A5426 | sprites/brown_happy.webp |
| 8 | churu | 츄르 | 핑크 #D4447A | v2_rebuild art/azit_props/touch_churu.webp |
| 9 | lamp | 한지등 | 황금 #B88714 | v2_rebuild art/azit_props/decor_hanji_lamp.webp |
| 10 | crucian | 붕어 | 청람 #3B7FA0 | v2_rebuild art/minigames/hunt/prey_crucian.webp |
| 11 | carp | 황금잉어 | 주황 #C97A12 | v2_rebuild art/minigames/hunt/prey_golden_carp.webp |
| 12 | sparrow | 참새 | 갈색 #8F7048 | v2_rebuild art/minigames/hunt/prey_sparrow.webp |
| 13 | mouse | 쥐 | 자줏빛 회색 #8E6F78 | v2_rebuild art/minigames/hunt/prey_mouse.webp |
| 14 | grasshopper | 메뚜기 | 초록 #4E8E2A | v2_rebuild art/minigames/hunt/prey_grasshopper.webp |
| 15 | bug | 풍뎅이 | 진홍 #A62B2B | v2_rebuild art/minigames/hunt/hazard_bug.webp |
| 16 | toad | 두꺼비 | 자주 #673A9E | v2_rebuild art/minigames/hunt/hazard_toad.webp |
| 17 | catgrass | 캣그라스 | 짙은 초록 #2F7D52 | v2_rebuild art/azit_props/decor_catgrass_pot.webp |
| 18 | cloudbed | 구름방석 | 살구 #C08B72 | v2_rebuild art/azit_props/decor_cloud_blanket.webp |
| 19 | yarn | 털실 | 자홍 #B23A9A | assets_v2/item_yarn_ball@2x.webp |
| 20 | umbrella | 우산 | 파랑 #3D66BC | assets_v2/item_umbrella@2x.webp |
| 21 | collar | 목걸이 | 빨강 #B53028 | assets_v2/item_collar@2x.webp |
| 22 | box | 종이박스 | 황토 #9A6C37 | assets_v2/item_box@2x.webp |
| 23 | blanket | 담요 | 겨자 #D2A51E | assets_v2/item_blanket@2x.webp |
| 24 | stove | 난로 | 숯검정 #463D36 | assets_v2/m2/item_stove@2x.webp |

- v2_rebuild 자산을 먼저 전수 조사해 투명 배경·실루엣이 뚜렷한 사냥감·들짐승·아지트 소품 11종을 넣었고, 44px 타일에서도 한눈에 구별되는 생활 소품 6종(털실·우산·목걸이·종이박스·담요·난로)은 기존 `cat-maker/assets_v2/`의 M2 수채화 아이템(동일 화풍·투명 배경)에서 보강했습니다.
- 생성 방식: 알파 bbox 크롭 → 192×192 투명 WebP에 4% 여백으로 비율 유지 축소. 덧그림·색 보정·가짜 눈 없음.
- 44px(3단계 compact, 이름 뱃지 숨김)에서도 구별되도록 색 테두리 + 파스텔 배경 원 + 서로 다른 실루엣만 선별. 고양이의 다른 표정/자세는 섞지 않았습니다.

## 단계 구성 (v2)
| 단계 | 이름 | 격자 | 타일(짝) | 제한시간 | 패 종류 | 구성 | 초기 조건 | 타일 크기 |
|---|---|---|---|---|---|---|---|---|
| 1 | 입문 | 6×8 | 48장(24쌍) | 3:00 | **16종** | 4장 8종(치즈·까망이·삼색이·턱시도·흰둥이·태비·갈색·츄르) + 2장 8종(한지등·붕어·황금잉어·참새·쥐·메뚜기·풍뎅이·두꺼비) | 가능쌍 2~5 · 인접 ≤1 | 59px |
| 2 | 산책 | 6×10 | 60장(30쌍) | 4:00 | **20종** | 4장 10종(+한지등·붕어) + 2장 10종(+황금잉어·캣그라스·구름방석·털실·우산) | 가능쌍 2~6 · 인접 ≤1 | 59px |
| 3 | 도전 | 8×10 | 80장(40쌍) | 5:00 | **24종** | 4장 16종(+황금잉어·참새·쥐·메뚜기·풍뎅이·두꺼비) + 2장 8종(캣그라스·구름방석·털실·우산·목걸이·종이박스·담요·난로) | 가능쌍 2~7 · 인접 ≤2 | 44px (라벨 숨김) |

- **신규 패는 대부분 딱 2장(1쌍)뿐** — 같은 패 6장은 완전히 사라졌고, 4장이어도 2쌍까지.
- 보드 생성 `generateGrid()`: 무작위 배치 중 ① 인접 같은 패 ≤ `maxAdjacent` ② 초기 가능 쌍 `minAvail~maxAvail` ③ 완주 풀이보장 — 세 조건을 모두 만족하는 첫 판을 채택(최대 1,800회 시도, 그래도 없으면 풀이보장만으로 안전망).
- **풀이 보장 = 제거 순서 증명서**: `findSolution()`이 그리디로 한 쌍씩 지워 끝까지 비운 제거 순서를 찾으면 `SOLUTIONS`(WeakMap)에 저장. `selfTest`는 그 순서를 한 수씩 되짚어 같은 종류·`findPath` 통과(≤2꺾임)를 확인해 전부 지워지는지 검증.
- 재섞기 `reshuffleRemaining()`은 남은 타일 종류만 다시 배치, 풀이보장(증명서 포함) + 최소 1쌍. 수동 섞기 3회/스테이지, 자동 셔플 무제한·횟수 무관.

## 진짜 사천성 규칙 (v1 그대로, 변경 없음)
- 격자를 `(R+2)×(C+2)`로 두고 **테두리 1칸 외곽 통로**까지 지나갈 수 있음. 타일 칸은 통과 불가.
- 경로 탐색 `findPath()`: 0-1 BFS(방향 상태 + 꺾임 수 0·1·2 버킷) → 꺾이는 점만 남긴 폴리라인 반환. **꺾임 ≤ 2(최대 3직선)**.
- `countAvailablePairs()` 실시간 계산 → HUD `N쌍`, 매칭 직후 0이면 680ms 뒤 **부드러운 자동 셔플**.
- `countAdjacentPairs()`: 상하좌우 바로 붙은 같은 패 쌍 수 — v2 난이도 검증용.

## 손맛 · 연출 (v1 유지)
- 금빛 경로선(Canvas `#fx`) · 별/반짝이/고양이 발자국 파티클 · 콤보 배수(1→×1.0, 2→×1.5, … 5+→×3.0) · 콤보 유지 게이지 **5.0초**.
- Web Audio 합성 효과음 + 기존 음성(`kitten_mew`·`meow`·`purr`·`grumble`·`chatter`) · 음소거 토글(localStorage `catSichuan.muted`).
- 힌트(무제한, 사용 횟수만 기록·등급 반영, 시간 페널티 없음) · 섞기 3회 · 다시 · 일시정지.
- 결과 카드: 등급 S/A/B/C/D — 클리어 시 남은 시간 40% 이상 & 힌트 ≤1 → **S**, 25% 이상 & 힌트 ≤4 → **A**, 10% 이상 → **B**, 그 외 클리어 → **C**, 시간 초과 → **D**. 총점 = 매칭 점수 + 남은 시간×10.
- 단계별 최고 기록은 **`catSichuan.v2.best`**(단계 번호 키 `'1'·'2'·'3'`), 선택 단계는 **`catSichuan.v2.stage`**에 저장.

## 파일 구성
```
cat_sichuan_proto/
├ index.html   화면 구조 (HUD v2 태그·보드+FX 캔버스·컨트롤·타이틀 v2 뱃지/단계 카드/일시정지/결과) · ?v=2
├ style.css    한지·원목 톤, 마작패 타일·애니메이션·오버레이 (v2 뱃지 스타일 포함)
├ game.js      규칙 엔진·v2 보드 로스터/생성/증명서·입력·Web Audio·Canvas FX·결과·QA 훅 (단일 파일, 의존성 0)
├ assets/tiles/*.webp   24종 (192×192) — 고양이 7 + 소품 17
├ assets/voices/*.mp3   v2_rebuild 원본 5종
├ README.md
└ tools/
  ├ qa_local.py     Playwright 390×844 실터치 QA v2 (59 체크, 로컬/라이브)
  └ probe.py        개발용 빠른 스모크
```

## QA 훅 `window.__catSichuan`
- `state`: v1 필드 + **`adjacentPairs`, `typeCount`, `stageTypeCount`**
- `imageStats()`: 모든 타일 이미지 로드 결과 (24종)
- `qa`: `selfTest()` · `startStage(i)` · `toTitle()` · `availablePairs()` · `setTime(t)` · `setSeed(n)` · `hintNow()` · `shuffleNow()` · `autoShuffleNow()` · `armDeadlockTrap()` · `tileRect(r,c)` · `hintClassCount()` · `stageCards()` + **`adjacentPairs()` · `typeCounts()` · `stages()` · `tiles()`**

## QA 실행
```
python3 tools/qa_local.py local     # 로컬 서버 + 59 체크 + 스크린샷 → deliverables/고양이_사천성_v2_2026-12-26/local/
python3 tools/qa_local.py live      # GitHub Pages 라이브 동일 검증 → deliverables/고양이_사천성_v2_2026-12-26/live/
```
QA는 **`page.touchscreen.tap` 실터치만** 사용합니다(JS `.click()` 우회 없음). 390×844 · dsf 2 · `has_touch=True` · `is_mobile=True`.
검증 범위(v2): 이미지 24종 로드 100%, 오버플로 0, 타이틀 v2 뱃지·단계 카드(16/20/24종·3:00/4:00/5:00), `[게임 시작]` 실터치, **1단계 16종·2/4장만·초기 가능쌍 2~5·인접 ≤1**, 힌트 실터치·경로선, 꺾이는 쌍 실터치 매칭(점수·콤보·경로선·파티클·제거), 3연속 콤보(450점), 다른 종류 선택 이동·해제, 섞기, 일시정지·계속, 실터치만으로 21쌍 제거(2/4장 유지), 교착 2×2 → 자동 셔플, 클리어 S 결과 카드·`catSichuan.v2.best` 저장·v1 키 분리, 다시 하기(16종·가능쌍 2~5·인접 ≤1 재확인), 음소거, 타이틀 최고 기록 뱃지, **2단계 20종(4장 10+2장 10)·가능쌍 2~6·인접 ≤1·4:00**, 시간 초과 D, **3단계 24종(4장 16+2장 8)·가능쌍 2~7·인접 ≤2·5:00**·힌트·실터치 매칭, 새로고침 후 기록 유지, 콘솔/페이지/HTTP 에러 0, 360×640 소형 화면 스모크.
`qa.selfTest()` 16항목: 직선/1꺾임/외곽 2꺾임/3꺾임 봉쇄 null, 랜덤 보드 40개(쌍 2,876개) `findPath` ↔ 독립 기준탐색 완전 일치, 경로 유효성, **패 24종(단계별 16/20/24)**, **모든 패 2장 또는 4장(6장 이상 0)**, 이미지·이름·색 24종 고유, **단계별 보드 6판씩(풀이보장·2/4장만·초기 가능쌍 2~5/2~6/2~7·인접 ≤1/≤1/≤2)**, 재섞기 12회(증명서 포함), 교착 2×2 판별.

## 알려진 범위
- 이 폴더는 **독립 프로토타입**이며 본편 `/v2/`에는 아직 연결하지 않았습니다(합격 후 통합).
- BGM·광고·보상·서버 저장 없음. 기록은 브라우저 localStorage(`catSichuan.v2.*`)에만 저장.
- v1 최고 기록(`catSichuan.best`)은 지우지 않고 그대로 두되 v2에는 이어받지 않습니다(난이도가 크게 바뀌어 별도 기록).
- 아이폰 사파리 실기기에서의 오디오 잠금 해제·터치감은 Playwright(Chromium) 검증 범위 밖입니다.
