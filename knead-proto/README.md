# 어미젖 꾹꾹이 — 독립 프로토타입 (2026-12-22)

〈길냥이 메이커〉 미니게임 **어미젖 꾹꾹이**를 "꾹꾹이 리듬게임 → 성공하면 우유 퐁 → 쪽쪽 마시기" 30초 두 단계 리듬 루프로 재해석한 세로형(390×844 기준, `100dvh`, 데스크톱 최대 460px 중앙) 단독 프로토타입.
빌드 없음 — 정적 파일만으로 동작합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/knead-proto/
- 소스 원본: `/workspace/cat-maker/knead_proto/` (deploy 복사본: `/workspace/github-pages/knead-proto/`)

## 흐름 (30초 한 판)
1. **시작 화면**: 수채화 둥지 배경 · 제목 `어미젖 꾹꾹이` · 2단계 규칙 바 · 고양이 7종(삼색/치즈/턱시도/까망/태비/갈색/흰둥이) · `▶ 시작하기`
2. **카운트다운**: `3 → 2 → 1 → 꾹꾹!` (0.55초×4 = 2.2초, WebAudio 틱)
3. **Phase A — 꾹꾹이 리듬**: 왼발/오른발 두 레인으로 핑크·골드 젤리 발바닥 노트가 떨어지고, 아래 `왼발`/`오른발` 패드를 박자에 맞춰 탭.
   - 탭할 때마다 수채화 그림이 `_L` ↔ `_R` 프레임으로 물리적으로 바뀌며 쿠션처럼 눌립니다.
   - `PERFECT`(±0.145s) / `GOOD`(±0.29s) / `MISS`, 콤보, `🥛 우유 게이지`(0→100%).
   - 4박마다 골든 젤리(충전 1.7배·점수 2배). 10콤보마다 콤보 팝업.
   - 웨이브(단계)별 템포: 1단계 96BPM → 2단계 110BPM(+ 골든 더블쌍) → 3단계 124BPM 피버(골든 더블쌍·골든 잦음).
4. **Phase B — 우유가 퐁! → 쪽쪽 마시기** (~4.5초): 게이지 100%가 되면 크림-골드 버스트와 함께 하단 패드가 하나의 커다란 `🥛 쪽쪽!` 패드로 바뀝니다.
   - 탭 또는 **꾹 누르기(홀드)**로 쪽쪽 마시기(홀드 0.125초마다 자동 꿀꺽). `꿀꺽! +120` 등 +120점, 방울 수 +1, 마시기 게이지 상승.
   - 우유줄기·하트·우유비·꿀꺽 보빙·골든 글로우, 우유 마시는 전용 수채화 프레임(`mom_drink_{breed}`).
   - 4.5초가 지나거나 다 비우면 `완뽁! 냠냠 대성공 +200` → `배부름 보너스! +300`, 우유 1병 적립, 다음 단계로 상승 후 다시 Phase A.
5. **결과 화면**: 등급(S 행복한 아기냥 / A 든든한 아기냥 / B 배부른 아기냥 / C 칭얼대는 아기냥) · 최종 점수 · 최고 콤보 · `🥛 마신 우유: N병 (N방울)` · PERFECT/GOOD/MISS · `↻ 한 판 더` · `고양이 바꾸기`

## 조작
- 하단 패드/마시기 패드 직접 탭(`pointerdown`, `touch-action:none`). 키보드: `A/←` 왼발, `D/→` 오른발, `Space` 쪽쪽.
- HUD 우측 스피커 버튼으로 소리 켜기/끄기 (모든 효과음 WebAudio 합성, 외부 음원 없음).

## 아트
- 장면 `assets/sprites/mom_suckle_{breed}.webp` / `_L.webp` / `_R.webp` — `/workspace/cat-maker/v2_rebuild/assets/art/baby_scenes/` 기존 수채화 원본 그대로.
- 마시기 프레임 `assets/sprites/mom_drink_{breed}.webp` — 각 품종 기본 프레임을 `images --edit`로 편집(입가 우유방울·혀·앞발 내린 자세). 원본 `assets/raw/mom_drink_*_raw*.png`.
- 배경 `assets/bg_nest.webp` — 756×1344 수채화 둥지 배경(`images` 생성, 원본 `assets/raw/bg_nest_raw.png`).

## QA 도구
- `tools/qa_local.py local|live` : Playwright 390×844 DPR2 스크린샷 01~06 + 실전 봇 플레이 + 콘솔/404 검증
- `tools/qa_func.py` : PERFECT/GOOD/MISS, 프레임 스왑 `_L↔_R`, 게이지, Phase B 탭·홀드·드레인, 웨이브 상승·BPM, 골든 더블쌍, 결과·한 판 더·고양이 바꾸기 검증
- 디버그 훅 `window.__knead` (읽기 전용 상태 스냅샷 + QA용 `debugSpawn/debugFillMilk/debugSetTime/debugSetAuto`)
