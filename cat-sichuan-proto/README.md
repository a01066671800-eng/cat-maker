# 🀄 냥냥짝 v3 — 독립 프로토타입 (2026-12-26)

〈길냥이 메이커〉의 기존 수채화 자산으로 만든 **모바일 세로형(390×844) 냥냥짝(패 잇기) 퍼즐** 독립 프로토타입의 **v3 손맛·사운드 강화** 빌드.
대선님 피드백 — 냥냥팡에서 `"사운드가 박진감이 없고"`, `"손맛이 없다고 해야하나?"` → 이어서 **`"냥냥짝도"`** — 에 맞춰 v2의 보드·난이도(24종 수채화 패, 단계별 16/20/24종 · 3:00/4:00/5:00 · 2/4장만)는 **그대로 두고**, 아케이드 펀치감 사운드·경쾌한 BGM·타격감/진동/탄성 연출을 전면 업그레이드했습니다.
**본편 `cat-maker/v2_rebuild/`, `github-pages/v2/`, 루트 v12.1, 다른 프로토타입 폴더(`cat-match3-proto/` 포함)는 전혀 건드리지 않았습니다.** `cat-sichuan-proto/`만 수정·배포합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/cat-sichuan-proto/?v=3
- 소스 원본: `/workspace/cat-maker/cat_sichuan_proto/` (배포 복사본: `/workspace/github-pages/cat-sichuan-proto/`)
- 화면: 모바일 **390×844** `100dvh` 풀화면(데스크톱 최대 520px 중앙) · **`?v=3` 캐시 버스터**
- 피클 내장 `images` 도구 미사용 · 새 그림·눈 덧그리기 0 — 24종 모두 **기존 수채화 원본만 크롭·리사이즈**

## v3에서 바뀐 것 (v2 → v3)
| 항목 | v2 | v3 |
|---|---|---|
| 타일 탭 소리 | 짧은 트라이앵글 블립 | **맑고 탄탄한 마작패 '탁!'** — 밴드패스 노이즈 스냅 + 나무 몸통 톤(620→430Hz) + 클릭 + 로우 바디, 매 탭 미세 피치 변주 |
| 매칭 성공 | 단음 펜타토닉 | **저음 킥 펀치(168→46Hz) + 스냅 + 띠링/지글 + 콤보(×1→×12)마다 시원하게 치솟는 펜타토닉 음(×2부터 2음 상승)** |
| 콤보 3↑ / 5↑ | 없음 | **추가 화음 차임 + 반짝이 스윕**(3↑), 한 겹 더 화려한 화음+킥+스윕(5↑) |
| 오선택 | 낮은 소 1개 | **묵직하고 짧은 뚝/버저 튕김음** (톱니 190→120Hz + 사각 95Hz + 로우 노이즈 + 튕김 톤) |
| 힌트 / 섞기 / 시작 / 클리어 / 시간 초과 | 단순 1~2음 | 힌트 반짝 3음 · 섞기 리플 스윕+아르페지오 · 시작 4음+킥 · **클리어 화려한 팡파레**(8음 상승 런 → 최종 화음 → 스윕 → 킥, purr/kitten) · **시간 초과 긴장 종료음**(하강 톤 + 저역 붐) |
| BGM | 없음 | **경쾌한 동양풍 C 펜타토닉(C D E G A) 32스텝 8분음표 루프** — 마림바 멜로디 + 피치카토 베이스 + 둠(타이코)·뚝딱(우드블록)·셰이커. 기본 **112 BPM** |
| 시간 압박 | 색만 변경(비율 기준) | **남은 시간 ≤30초: 시간 숫자 붉은 맥박(.crit) + 게이지 붉은 펄스 + BGM 템포 112→150 BPM + 8분음표 '째깍' 긴장 틱** · "⏰ 30초! 템포 UP" 토스트 · 30초 초과 시 경고 해제·112 BPM 복귀 |
| 오디오 잠금 해제 | pointerdown 1곳 | pointerdown·touchstart·keydown capture + `AudioContext.resume()` (Promise catch) + 탭 숨김 시 BGM 정지→복귀 시 재개 |
| 햅틱 진동 | 없음 | **Android `navigator.vibrate`**(지원 시에만 안전 호출·try/catch·기록 로그): 선택 **6ms** / 매칭 **14ms** / 콤보 3↑ **[15,20,25]** / 오선택 **18ms** / 클리어 **[25,30,25,45]** |
| 연결 경로 연출 | 금빛 선 13px + 흰 코어 2.6px | **굵고 빛나는 금빛+흰색 코어 전류/광선 빔** — 3중 레이어(19px 헤일로 + 10.5px 금빛 + 4.6px 흰 코어) + 맥박 + 코어를 달리는 전류 펄스 2개 + 머리 글로우 + **꺾임 코너마다 번쩍이는 별 스파크 플래시**(회전 이중 별) |
| 매칭 타일 | 0.34s 팝(1.2배) | **스쿼시 앤 스트레치 + 미세 정지**: 0.94 → **1.16배 팡!**(16~30% 구간 정지) → 0.12 소멸. 별·**꽃잎 파티클**·발자국·링 추가 |
| 화면 흔들림 | 없음 | **콤보 3↑ 가벼운 보드 흔들림**(4px·0.26s) · 콤보 5↑ 6px · 클리어 시 정지 |
| 오선택 피드백 | 같은-종류 막힘만 타일 흔들림 | **부드러운 좌우 흔들림 + 붉은 테두리 번쩍(.wrong)** 두 패 모두 · 다른 종류 터치 시엔 매칭패 톡과 함께 선택만 부드럽게 이동 |
| 터치 즉응성 | 섞기 0.34s 동안 입력 무시 | 매칭 연출 중 논블로킹(그리드 즉시 갱신·팝 중에도 다음 선택 OK) + **섞기 연출 중 입력 버퍼링**(pendingTap → 잠금 해제 첫 프레임에 처리) |
| 표시 | 타이틀 v2 뱃지 · HUD v2 | 타이틀 **`v3 박진감 사운드 · 손맛 강화`** · HUD **`v3`** 태그 · `style.css?v=3` · `game.js?v=3` |
| 기록 키 | `catSichuan.v2.*` | **`catSichuan.v2.*` 유지** (난이도 동일 — 대선님 최고 기록 보존) |

### v2에서 그대로인 것 (충돌 금지 · 회귀 0)
- 패 **24종** 수채화(고양이 7 + 소품 17) · 단계별 **16 / 20 / 24종** · 같은 패 **2장 또는 4장만**(6장 이상 0)
- 단계 구성 6×8·48장·3:00 / 6×10·60장·4:00 / 8×10·80장·5:00 · 초기 가능쌍 2~5 / 2~6 / 2~7 · 인접 ≤1 / ≤1 / ≤2 · **100% 풀이보장(제거 순서 증명서)**
- 냥냥짝 규칙(0-1 BFS, 2회 이하 꺾임, 외곽 1칸 통로) · 자동 셔플 · 힌트 · 섞기 3회 · 다시 · 일시정지 · S~D 등급 · 총점 = 매칭 점수 + 남은 시간×10 · 콤보 5.0초 창 · ×1.0→×3.0 배수
- 보드 여백 `M`만 10→14px (굵어진 빔·글로우가 화면 가장자리에서 잘리지 않도록 — 타일 크기 1단계 59→57px, 3단계 44→43px)

## 사운드 설계 메모 (Web Audio)
- 마스터 버스: `GainNode(0.9) → DynamicsCompressor(threshold −14dB, ratio 6) → destination` — 펀치감 있는 소리가 찌그러지지 않게 리미팅.
- 모든 합성은 `ctx.currentTime` 기준 절대 시각 스케줄(`at`)을 지원해 BGM 룩어헤드 스케줄러가 60ms 간격으로 0.24초 앞까지 예약.
- 음소거: `master.gain`을 `setTargetAtTime(0/0.9, 0.012s)`로 부드럽게 — BGM·효과음·음성 전부 함께 음소거, BGM 스케줄러는 음소거 중 쉼(해제 시 자동 재개).
- BGM 멜로디(32스텝, C 펜타토닉): `E5 – D5 C5 | A4 – C5 D5 | E5 – G5 E5 | D5 – C5 – | A4 – C5 D5 | E5 – D5 C5 | A4 C5 A4 G4 | A4 – – –`, 베이스 `C3·G3 | A2·E3 | C3·G3 | G2·D3` (4마디).
- 시간 초과·일시정지·결과·타이틀에서 BGM 정지, 시작·다시 하기·계속하기·탭 복귀에서 재생.

## 파일 구성
```
cat_sichuan_proto/
├ index.html   화면 구조 (HUD v3 태그·timeBox/timeTrack id·보드+FX 캔버스·컨트롤·타이틀 v3 뱃지/단계 카드/일시정지/결과) · ?v=3
├ style.css    한지·원목 톤, 마작패 타일·스쿼시 팝(.tile.pop 1.16 정지)·오선택(.tile.wrong)·30초 맥박(.crit)·오버레이
├ game.js      규칙 엔진(v2 그대로)·v3 Sound(효과음 11종+BGM 32스텝+햅틱)·Canvas FX(굵은 빔·코너 별·꽃잎)·흔들림·입력 버퍼·QA 훅 (단일 파일, 의존성 0)
├ assets/tiles/*.webp   24종 (192×192) — 고양이 7 + 소품 17
├ assets/voices/*.mp3   v2_rebuild 원본 5종
├ README.md
└ tools/
  ├ qa_local.py     Playwright 390×844 실터치 QA v3 (78 체크, 로컬/라이브)
  └ probe.py        개발용 빠른 스모크
```

## QA 훅 `window.__catSichuan`
- `state`: v2 필드 + **`version`, `timeCrit`, `hurry`, `shakeT`, `pendingTap`, `timeValCrit`, `wrongClassCount`, `popClassCount`, `haptics`, `audio`**
- `imageStats()`, `qa.v3()` → `{version, dangerTime, baseBpm, hurryBpm, lsPrefix, squash}`
- `qa.audio()` → `{ctxState, errors, muted, bgm:{on, energy, step, scheduled, bpm}, haptics}`
- `qa.haptics()` → `{supported, log:[{p, ok}], patterns}` · `qa.clearHaptics()`
- `qa.blockedPair()` → 같은 종류인데 길이 막힌 쌍(오선택 검증용)
- 기존: `selfTest()` · `startStage(i)` · `toTitle()` · `availablePairs()` · `setTime(t)` · `setSeed(n)` · `hintNow()` · `shuffleNow()` · `autoShuffleNow()` · `armDeadlockTrap()` · `tileRect(r,c)` · `hintClassCount()` · `stageCards()` · `adjacentPairs()` · `typeCounts()` · `stages()` · `tiles()`

## QA 실행
```
python3 tools/qa_local.py local     # 로컬 서버 + 78 체크 + 스크린샷 → deliverables/냥냥짝_v3_2026-12-26/local/
python3 tools/qa_local.py live      # GitHub Pages 라이브 동일 검증 → deliverables/냥냥짝_v3_2026-12-26/live/

- 이름 변경(냥냥짝) 후 라이브 스모크 결과·스크린샷: `/workspace/deliverables/냥냥팡_냥냥짝_이름변경_2026-12-26/live/`
```
QA는 **`page.touchscreen.tap` 실터치만** 사용합니다(JS `.click()` 우회 없음). 390×844 · dsf 2 · `has_touch=True` · `is_mobile=True`.
`qa.selfTest()` **23항목** = 기존 16항목(직선/1꺾임/외곽 2꺾임/3꺾임 null·랜덤 40판 규칙 대조·경로 유효성·패 24종·2/4장만·단계별 6판 풀이보장/가능쌍/인접·재섞기 12회·교착 2×2) + **v3 가드 7항목**(효과음 API 13종·BGM 컨트롤·햅틱 패턴 5종·햅틱 안전 호출(미지원/예외/모의)·BGM 펜타토닉 32스텝 112→150 BPM·시간 압박 ≤30초 판정·v3 표시/?v=3/`catSichuan.v2.` 유지).

## 알려진 범위
- 이 폴더는 **독립 프로토타입**이며 본편 `/v2/`에는 아직 연결하지 않았습니다(합격 후 통합).
- 광고·보상·서버 저장 없음. 기록은 브라우저 localStorage(`catSichuan.v2.*`)에만 저장.
- 아이폰 사파리 실기기에서의 오디오 잠금 해제·진동(미지원)은 Playwright(Chromium) 검증 범위 밖입니다 — vibrate 미지원 환경에서는 조용히 무시합니다.
- BGM·효과음은 실음원 mp3가 아니라 전부 Web Audio 실시간 합성입니다(음성 5종만 mp3).
