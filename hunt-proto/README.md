# 사냥놀이 — 독립 프로토타입 (2026-12-22)

〈길냥이 메이커〉 20초 아케이드 미니게임 **사냥놀이** 방향성을 한 판으로 판단하기 위한 세로형(390×844 기준, `100dvh`, 데스크톱 최대 460px 중앙) 단독 프로토타입.
빌드 없음 — 정적 파일만으로 동작합니다.

- 라이브: https://a01066671800-eng.github.io/cat-maker/hunt-proto/
- 소스 원본: `/workspace/cat-maker/hunt_proto/` (deploy 복사본: `/workspace/github-pages/hunt-proto/`)

## 흐름
1. **시작 화면**: 제목 · 한 줄 규칙 · 고양이 7종 선택(기본 삼색) · 먹잇감/위험물 범례 · `▶ 사냥 시작`
2. **카운트다운**: `3 → 2 → 1 → 사냥!` (0.55초×4 = 2.2초, WebAudio 틱)
3. **20초 라운드**
   - 0~7초 워밍업(쉬운 먹잇감) → 7~14초 액티브(참새·독두꺼비·가시벌레 등장) → 14~20초 클라이맥스(황금잉어 러시 + 마지막 5초 긴장 펄스)
   - 수풀 흔들림/물결 파문/잎 flutter로 0.45~0.65초 예고 후 출현
   - 콤보 5부터 **피버 타임 x2** (금빛 화면 글로우 · 스폰 가속 · 황금잉어 확률↑), 위험물 탭 시 콤보 리셋 + 감점
   - 빈 공중 탭은 감점·콤보 리셋 없이 고양이가 그냥 냥펀치 (관대한 규칙)
4. **결과 화면**: 등급(S/A/B/C) · 최종 점수 · 최고 콤보 · 잡은 먹잇감 수 · `↻ 한 판 더` · `고양이 바꾸기`

## 조작
- 화면을 직접 탭(`pointerdown`, `touch-action:none`). 히트박스는 표시 크기의 1.30~1.42배.
- HUD 우측 스피커 버튼으로 소리 켜기/끄기 (모든 효과음 WebAudio 합성, 외부 음원 없음).

## 아트
- 배경 `assets/bg_hunting_ground.webp` (수채화, 9:16) + 투명 컷아웃 7종(`prey_grasshopper`, `prey_mouse`, `prey_sparrow`, `prey_crucian`, `prey_golden_carp`, `hazard_toad`, `hazard_bug`) — 모두 이미지 생성 후 `tools/cutout.py`(OpenCV)로 흰 배경 제거.
- 고양이 스프라이트 7종×4상태(`happy/hunt/jump/angry`)는 `/workspace/cat-maker/v2_rebuild/assets/sprites/` 원본 그대로 복사.

## QA 도구
- `tools/qa_local.py local|live` : Playwright 390×844 스크린샷 + 자동 플레이 + 콘솔/404 검증
- `tools/qa_func.py` : 콤보·피버·황금잉어 x2·빈 탭·위험물·결과 등급·한 판 더/고양이 바꾸기 기능 검증
- `tools/cutout.py` : 원본 아트(`raw/`) → 투명 webp
- 디버그 훅 `window.__hunt` (읽기 전용 상태 스냅샷 + QA용 `debugSpawn/tap`)
