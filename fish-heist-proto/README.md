# 🐟 생선가게 몰래 서리 — 독립 프로토타입 (2026-12-24)

〈길냥이 메이커〉 새 미니게임 **「생선가게 몰래 서리」** 독립 프로토타입(`fish-heist-proto`).
**본편(`/v2/`)과 루트 `v12.1`은 전혀 건드리지 않았고**, 이 폴더 하나만 GitHub Pages 새 경로로 올라갑니다. 빌드 없음 — 정적 파일만으로 동작합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/fish-heist-proto/
- 소스 원본: `/workspace/cat-maker/fish_heist_proto/` (deploy 복사본: `/workspace/github-pages/fish-heist-proto/`)
- 화면: 모바일 **390×844** 100dvh 풀화면(데스크톱 최대 460px 중앙)

## 3줄 플레이 가이드
1. **꾹 누르고 있으면** 고양이가 살금살금 좌판 쪽으로 기어 갑니다. 손을 떼면 그 자리에서 얼음!
2. 주인이 **"음?"** 하고 고개를 갸웃하면(0.45~0.75초 전조) **바로 손을 떼세요.** **"!"** 하고 돌아보는 동안 움직이면 들킵니다.
3. 좌판 앞에 닿으면 물고기 위에 타이밍 링이 뜹니다. **금색 링에 겹칠 때 탭!** → 45초 안에 생선 3마리(전갱이 → 고등어 → 특대 도미)를 훔치면 등급 판정!

## 게임 규칙
- **한 판 45초 · 기회(하트) 3개 · 생선 3마리 3연속 라운드** (1번째 전갱이 → 2번째 고등어 → 3번째 특대 도미)
- **홀드(누르고 있기)**: `prog 30%/s`로 전진, `calico_hunt` 포즈로 포복, 발소리 톡톡·먼지·터치 링
- **손 떼기**: `calico_guard` 포즈로 납작 엎드려 숨죽임. 주인이 `warn`/`look`일 때 심장박동(Web Audio)과 캔버스 "…" 표시
- **주인 3단계**: 등 돌림(`back`, 안전) → **"음?" 갸웃 전조**(`warn`, 머리만 돌아 우측 어깨 너머로 훔쳐봄 + 땀방울 + 우드블록 똑딱) → **"!" 확 돌아봄**(`look`, 앞모습 + 빨간 시선 원뿔 + 휙! 경보)
- **들킴 판정**: `look` 중에 손가락이 눌려 있으면 들킴. 전조(`warn`)까지 버티다가 돌아보기 직전에 떼는 게 정석. `look` 시작 직후 0.12초의 입력 유예(반응 여유) 있음.
- **페인트(페이크) 패턴**: 라운드가 올라갈수록 `"음?"`(…)만 하고 안 돌아보거나(`…뭐야`), 짧은 등돌림 뒤 한 번 더 `"음?"` 후 진짜 돌아봄(더블 페이크). `fake 10% → 30% → 40%`, `double 0% → 18% → 30%`, 안전창 `1.9~2.3s → 1.6~2.1s → 1.35~1.8s`
- **들킴 연출**: 화면 흔들림 + 붉은 플래시 + 주인 `angry` 빗자루 휘두름 + **"야!! 이 도둑고양이야!"** + 고양이 `angry` → `jump`로 뒤로 튕겨남 → `sulk` 착지(쿵). 기회 −1, **직전 체크포인트(0% / 30% / 60%)로 튕겨남**, 타이머는 컷신 동안 정지
- **낚아채기**: 거리 100% 도달 → 좌판 위 대상 생선에 타이밍 링 등장(`지금 탭!`) — 링이 금색 목표 링에 겹칠 때 탭.
  - `PERFECT`(반경 오차 ≤5.2px): **"완벽한 앞발! +1.5초"** · `GOOD`(≤13px): +0.6초 · `OK`: 보너스 없음 (어느 쪽이든 생선은 잡힘)
- **컷신**: 슬로모션(0.35×) 점프 → **"탁! 반짝!"** 히트스톱·별·비늘 파티클·슬롯 팝 → 주인 **"야!! 내 생선!!"** → **"도주!!"** 3연 도약(물고기를 입에 물고) → 다음 라운드
- **등급** (훔친 생선 수 · 들킨 횟수 · 남은 시간)
  - **S** 전설의 골목 도둑냥! — 3마리 · 들킨 0번 · 남은 시간 ≥ 12초
  - **A** 날쌘 생선 도둑! — 3마리 · 들킨 ≤1번 · 남은 시간 ≥ 4초
  - **B** 배부른 서리 성공 — 3마리 (그 외)
  - **C** 들켰지만 도망 성공! — 1~2마리 (시간 초과 또는 기회 소진)
  - **F** 💦 빈손으로 쫓겨남 — 0마리
- **결과 화면**: 등급 인장·제목·생선 3마리·훔친 생선/들킨 횟수/남은 시간/완벽한 앞발·최고 기록(localStorage)·**↻ 한 판 더**·**📸 결과 카드 저장**(750×1050 PNG 다운로드/Web Share)·**처음으로**
- **첫 3초 직관 튜토리얼**: 시작 팝업·카운트다운 없이, 시작 화면에서 손가락 아이콘과 한 줄 **"꾹 눌러 살금살금 · 돌아보기 전 손 떼기!"**만 보여 주고 **첫 터치(꾹 누르기) 즉시 출발**하며 바로 체험. 하단 한 줄 안내는 라운드 1에서 4초 뒤 흐려짐.

## 오디오 (Web Audio API 실시간 합성 + 기존 음성 mp3)
- 첫 터치에서 `AudioContext` 생성·resume. 우측 상단 음소거 토글(localStorage `fishHeist.muted`).
- **합성**: 살금 살금 발소리(저역 노이즈+저음 톰, 좌우 번갈아), 전조 우드블록 똑딱(전조 길이에 맞춰 점점 급해짐), 휙! 돌아봄(노이즈 스윕 + 1320Hz 핑 + 저역 쿵), 들킴(타격 + 삐- 소리 + 코믹 하강음), 낚아채기 탁!·반짝!(클릭+플링+아르페지오, PERFECT는 한 옥타브 위 반짝임 추가), 도주 슬라이드 휘슬, 라운드 시작 벨, 성공 팡파레, 실패 하강음, 심장박동(얼음 상태 + 주인 시선), 착지 쿵
- **재사용 음성**(`assets/voices/`, v2_rebuild 원본 그대로): `kitten_mew`(시작·링 등장) `meow`(낚아채기) `hiss`(들킴) `chatter`(도주) `purr`(성공) `grumble`(실패)

## 아트 — 피클 내장 `images` 명령 미사용. 기존 한지 수채화 재사용 + 캔버스 일러스트
| 파일 | 출처 |
|---|---|
| `assets/bg_market.webp` | v2_rebuild `art/bg/ev_fish_market.webp` (한지 수채화 생선시장 골목, 768×512 → 세로 cover 크롭) |
| `assets/cat/calico_curious.webp` | `cat-maker/assets_v2/cat_emo_curious@2x.webp` **원본 수채화 그대로** — 시작 대기 고양이(뜬 눈) |
| `assets/cat/calico_hunt.webp` | v2_rebuild `sprites/calico_hunt.webp` — 살금살금 포복(잠입·타이밍 대기) |
| `assets/cat/calico_guard.webp` | `cat-maker/assets_v2/cat_emo_guard@2x.webp` — 납작 엎드려 얼음(숨죽임) |
| `assets/cat/calico_jump.webp` | v2_rebuild `sprites/calico_jump.webp` — 낚아채기 도약·도주·들킴 튕겨남 |
| `assets/cat/calico_angry.webp` | v2_rebuild `sprites/calico_angry.webp` — 들킴 놀람 |
| `assets/cat/calico_sulk.webp` | `cat-maker/assets_v2/cat_emo_sulk@2x.webp` — 들킨 뒤 착지·실패 |
| `assets/cat/calico_happy.webp` | v2_rebuild `sprites/calico_happy.webp` — 3마리 성공 |
| `assets/voices/*.mp3` | v2_rebuild `assets/voices/` 7종 |

- **고양이는 전부 원본 수채화 그대로 — 덧그린 눈 없음.** 좌우 반전(`scaleX -1`)만 사용(이동 방향에 맞춤).
- **캔버스로 새로 그린 것(한지 수채화 감성에 맞춘 벡터/그라데이션 일러스트)**:
  - 생선가게 주인 아저씨 — 3포즈(등 돌림: 수건 머리띠 매듭·앞치마 X끈·능숙하게 생선 손질 / **"음?" 갸웃**: 3/4 얼굴 훔쳐봄·눈썹 치켜올림·땀방울 / **"!" 앞모습**: 치켜뜬 눈·콧수염·앞치마 생선 무늬·빗자루). 포즈 전환은 종이인형 뒤집기(scaleX) 플립 0.16초.
  - 좌판 물고기 3마리(전갱이·고등어·특대 도미) — 은빛 그라데이션 몸통·고등어 줄무늬·측선·지느러미·비늘 광택. 2.2× 해상도로 미리 렌더해 선명하게 표시. HUD 슬롯·결과 카드·공유 카드에도 같은 그림 재사용.
  - 파란 대야 안 살얼음 + 물고기 그림자, 좌판 생선 더미 발밑 그림자, 빨간 시선 원뿔(점선 경계·스캔 호·붉은 비네트)
  - 출발/체크포인트 소품: "생선" 낙관 상자가 그려진 나무 상자, 어시장 바구니 더미, 나무 통
  - 길을 따라 흐릿한 고양이 발자국, 종이 질감 그레인, 상·하단 그라데이션

## 파일 구성
```
fish_heist_proto/
├ index.html   화면 구조(HUD·거리게이지·말풍선·배너·타이밍 프롬프트·시작/결과 오버레이)
├ style.css    모바일 390×844 100dvh 풀화면, 등급 인장/결과 카드 스타일
├ game.js      게임 루프·주인 상태기계·입력·Web Audio·캔버스 렌더·공유 카드·QA 훅 (단일 파일, 의존성 0)
├ assets/      bg_market.webp · cat/*.webp(7) · voices/*.mp3(7)
└ tools/
  ├ qa_local.py    Playwright 390×844 로컬/라이브 전 경로 검증 (40 체크 + 스크린샷)
  └ qa_viewports.py 360×640 · 390×844 · 430×932 · 1280×900 · 844×390 스모크 (5 체크)
```

## 디버그/QA 훅 `window.__fishHeist`
- `state`(읽기 전용 스냅샷): `mode, phase, ownerT, ownerDur, ownerPose, prog, round, roundName, stolen, hearts, caught, perfects, timeLeft, holding, catPose, catX/Y, ringU, grabQ, rank, rankTitle, reason, bubbles, bubbleKind, banner, fishTaken, titleVisible, hudVisible, grabTagVisible, resultVisible, muted, audioState, particles, shake, stepCount, warnCount, lookCount, shareCount, overflowX/Y, W, H, frameCount`
- `imageStats`(에셋 8종 로드 결과)
- `qa`: `setSeed(n)` · `scriptNext([{kind:'look'|'fake'|'fake2', safe, warn, look, ret}])`(주인 사이클 예약) · `clearScript()` · `setProg(p)` · `setTime(t)` · `setHearts(n)` · `startNow()` · `layout()` · `cardDataURL()`

## QA 실행
```
python3 tools/qa_local.py local     # 로컬 서버 + 40 체크 + 스크린샷 → deliverables/.../local/
python3 tools/qa_local.py live      # GitHub Pages 라이브 + 40 체크 + 스크린샷 → deliverables/.../live/
python3 tools/qa_viewports.py       # 5 뷰포트 스모크
```

### 검증 결과 (2026-12-24)
- **`qa_local.py local` 40/40 PASS** — 390×844(dsf2, mobile touch): 이미지 8/8 로드, 오버플로 0, 콘솔·페이지·HTTP 에러 0
  - 시작 대기(title·curious·한 줄 안내) → 첫 터치 즉시 시작+AudioContext running → 홀드 전진(prog 33.5·hunt·발소리 5회) → 손 떼기 정지(38.5→38.5·guard) → 전조(warn·"음?"·warn 포즈) → 돌아봄(look·"!"·front·원뿔·얼음 고양이 안 들킴) → 다시 back(기회 3 유지)
  - 들킴(caught·기회 2·"야!! 이 도둑고양이야!"·들켰다 배너·빗자루 angry·jump) → **체크포인트 60%** 복귀(재터치 전 정지 유지)
  - 타이밍 링 등장(grabReady·지금 탭!) → PERFECT 탭(perfects 1·stolen 1·+1.5초) → 컷신 타이머 정지 → 도주(flee·"거기 서!!"·jump) → 2라운드 고등어(prog 0)
  - 2·3라운드 → 3마리·들킴 1 → **등급 A "날쌘 생선 도둑!"** → 결과 카드(3/3·1번·3번·최고 기록) → **결과 카드 PNG 844KB 다운로드** → 한 판 더
  - 무피격 3마리 → **등급 S "전설의 골목 도둑냥!"** / 1마리+시간 초과 → **C "들켰지만 도망 성공!"** / 빈손 시간 초과 → **F "💦 빈손으로 쫓겨남"**
  - 들킴 3연속: 체크포인트 **0% → 30%** 단계 확인 → 기회 3 소진 → F(caught_out) / 자연 난수 사이클에서도 라운드1 첫 경고에 걸림(안전창 1.9~2.3s+전조 0.62~0.75s < 100% 도달 3.33s)
  - 음소거 ON/OFF(진행 영향 없음) · 결과 → 처음으로 복귀
- **`qa_viewports.py` 5/5 PASS** — 360×640 · 390×844 · 430×932 · 1280×900(460px 중앙) · 844×390 가로: 오버플로 0, 시작 화면·HUD·거리게이지 화면 안, 터치 시작 동작, 에러 0
- **자연 난수 봇 4시드**(스크립트 없이 안전창 홀드/전조 끝에 손 떼기/링 탭): 4/4 완주 — S×3(남은 시간 32.8~33.0초, 완벽한 앞발 3) · A×1(들킴 1번)
- **`qa_local.py live` 42/42 PASS** — https://a01066671800-eng.github.io/cat-maker/fish-heist-proto/?v=1 (커밋 `676f9fb`): 이미지 8/8, 콘솔·페이지·HTTP 에러 0, 라이브 에셋(배경·고양이·음성) 200, 위 로컬 40체크 전 경로 동일 재현 + 라이브 URL·에셋 2체크
- 라이브 스크린샷: `/workspace/deliverables/생선가게_몰래서리_프로토타입_2026-12-24/live/`
  - `01_시작대기_좌판·주인·고양이_390x844.png` · `02_살금살금_전진중_390x844.png` · `03_주인_뒤돌아봄_경보_390x844.png`(+`03b_주인_음_전조`) · `04_들킴_코믹반응_390x844.png` · `05_고등어_낚아채기_완벽한앞발_390x844.png`(+`05a_타이밍링_지금탭`, `05b_낚아채고_도주`, `06_2라운드_고등어`, `07_고등어_낚아채는순간`) · `08_결과_A등급_390x844.png` · `10_결과_S등급_390x844.png` · `09_결과카드_공유용.png`
