# 길냥이 메이커 2.0 (v2_rebuild)

기존 v12(`cat-maker/app/`, `cat-maker/github-pages/`, 피클 미니앱 `2817c550`)는 **손대지 않고 그대로** 두고,
9점대 리빌드를 별도 폴더에서 새로 세운 트리입니다. 정적 파일만으로 동작합니다(빌드 없음).

```
cat-maker/v2_rebuild/
├─ index.html               # 진입점 (클래식 스크립트로 v12 미니게임 엔진 → 모듈 부트)
├─ css/style.css            # 390×844 세로 기준 한지 크림 톤 UI
├─ js/
│  ├─ boot.js               # 세이브 확인 → 시작 화면 또는 이어하기
│  ├─ core/
│  │  ├─ engine.js          # GameLoopStateMachine 상속 · 52주 진행·돌봄·탐험·정산·엔딩
│  │  ├─ game_loop_fsm.js   # (수령 모듈) 9점대 코어 루프 상태머신
│  │  ├─ store.js           # 상태·저장소·스탯 다리(순응/야생/호기심/유대/체력 ↔ 기분/배부름/청결/건강/엽전)
│  │  ├─ album_rules.js     # 앨범 50종 해금 판정
│  │  ├─ endings_rule.js    # 엔딩 12종 판정
│  │  ├─ town_board_rules.js # (7차) 동네 소문판 20종 조건 어댑터
│  │  ├─ npc_gifts_rules.js  # (7차) NPC 선물 7종·답례 편지 7종 NPC/지역 매핑
│  │  └─ rare_moments_rules.js # (7차) 희귀 순간 12종 계절·날씨·시간·지역·액세서리 매핑
│  ├─ audio/ambient_sfx.js  # (7차) WebAudio 환경음 rain/waves/night 생성기
│  ├─ data/                 # 게임 데이터 (대부분 자동 생성)
│  │  ├─ breeds.js          # 7품종
│  │  ├─ azit_lines.js      # 아지트 대사 30종 (v12)
│  │  ├─ npc_lines.js       # 단골 NPC 심화 대사 20종 (v12)
│  │  ├─ season_events.js   # 돌발 사건 40종 (v12 events.json)
│  │  ├─ album_catalog.js   # 앨범 50종 (v12 album.json)
│  │  ├─ endings_data.js    # 엔딩 12종 (v12 balance.json)
│  │  ├─ town_map_data.js   # (수령 모듈) 5지역 25종 탐험 이벤트
│  │  ├─ town_map.js        # 조건 판정·뱃지·이벤트 선택·NPC 대사 연결
│  │  ├─ story_chains_data.js # (수령 모듈) 연속 서사 5세트
│  │  ├─ story_chains.js    # 주차·플래그로 단계 꺼내기
│  │  ├─ cutscene_data.js   # (수령 모듈) 컷신 6종
│  │  ├─ cutscenes.js       # 컷신 트리거·표정 스프라이트 매핑
│  │  ├─ weekly_quests.js   # 주간 의뢰 생성·진행
│  │  ├─ art_map.js         # 앨범/엔딩/배경 그림 매핑 (2차 배치 대비 분리)
│  │  └─ art_manifest.js    # assets/art 실제 파일 목록 (자동 생성)
│  ├─ stage/
│  │  ├─ azit_stage.js      # 실시간 아지트 무대 — 야외 골목 비밀 아지트(수채화 골목·처마·등불·계절/시간대/비) + 수채화 스프라이트·파티클·진동
│  │  └─ season_weather_fx.js # 계절 파티클(야외 무대 전체에 내림)
│  ├─ ui/                   # shell·home·town·quests·album·cutscene·event_card·settle·ending·minigame·story_flow
│  ├─ share/ending_share_card.js # (수령 모듈) 720×960 폴라로이드 공유 카드
│  ├─ util/album_hint_guide.js   # (수령 모듈) 놓친 앨범 TOP3 · 다음 회차 추천
│  └─ legacy/               # v12 그대로 복사: core.js · audio.js · minigames/*.js
├─ assets/
│  ├─ bgm/                  # v12 BGM 6곡
│  ├─ voices/               # 고양이 상황별 음성 7종 mp3 (meow·purr·chatter·growl·grumble·kitten_mew·hiss)
│  ├─ sprites/              # 품종별 6컷 webp 42장 (미니게임·시작화면·컷신 표정)
│  └─ art/
│     ├─ album/             # 수채화 통일일러스트 앨범컷 154장 (22장면 × 7품종 · 긴 변 768px webp)
│     ├─ ending/            # 엔딩컷 98장 (14장면 × 7품종 — 엔딩 12종 + 앨범 2종)
│     ├─ special/           # 특별/평가전 컷 56장 (8장면 × 7품종 · 앨범 '특별 장면' · 돌발 사건 그림)
│     ├─ album_u/           # 고유 스토리 앨범 22장 (album_u01~u20 + 꾹꾹이 + 눈키스 · 품종 무관 단일 컷)
│     ├─ dream/             # 꿈 이벤트 전용 일러스트 10장 (dream_01~dream_10)
│     └─ bg/                # 배경 62장 = 기존 24 + 동네 20(5지역×아침/낮/밤/비) + 컷신 18(CS_01~06 × 3컷)
├─ tools/                   # 데이터·아트 생성기와 브라우저 QA
└─ docs/                    # 설계·아트맵·QA 기록, shots/(스크린샷)
```

> **8차 아트 통합(2026-12-18)**: `raw_art_v12` 378장 전부를 변환·매핑해 `assets/art` 총 **402 webp(약 41MB)** 로 연결했습니다.
> 앨범 카탈로그는 72종(기본 50 + 고유 스토리 22)이며, 상세 매핑은 `docs/ASSET_MAP.md` 참고.

## 실행

```bash
cd cat-maker/v2_rebuild
python3 -m http.server 8099
# 브라우저에서 http://127.0.0.1:8099/  (모바일 390×844 기준)
```

ES Module + `fetch` 없이 상대 경로만 쓰므로 어떤 정적 서버/Pages 에도 그대로 올릴 수 있습니다.

## 무엇이 들어 있나

- **아지트 홈**: 화면 상단 56%가 Canvas 2D 무대. 고양이는 **수채화 품종 스프라이트**(`assets/sprites/`, 7품종×6컷)로
  그려지고 스스로 걷고(idle↔walk↔interact↔approach) 소품 5종(밥그릇·방석·스크래처·캣타워·낚싯대)과 상호작용합니다.
  걷기 바운스·숨쉬기·착지 스쿼시·좌우 반전·상태별 표정 전환(eat/sleep/play/idle)에, 쓰다듬으면 하트·별·골골송 음표가
  터지고 진동이 옵니다. 계절×시간대(아침/노을/밤/비)로 창밖 풍경·조명·한지 톤이 바뀌고, 계절 파티클은 창밖에만 보입니다.
- **동네 지도 탐험**: 골목길·편의점 앞·공터·기와지붕·뒷산 정자 5개 노드, 아침/낮/밤 3페이즈에 행동력 3.
  시간·계절·날씨·유대감 조건으로 25종 이벤트가 열리고(뱃지 `!` 의뢰 · `?` 돌발 · `✨` 숨은 보물),
  25종을 다 본 뒤에는 v12 돌발 사건 40종이 같은 지역에서 이어집니다.
- **컷신 재생기**: 6종(첫 만남·첫 골골송·장마 위기·평가전·아빠냥이의 비밀·마지막 밤)을 타이핑 대사,
  표정 스프라이트, 화면 흔들림, 페이드/플래시, BGM 전환과 함께 재생.
- **주간 의뢰·성장·앨범·엔딩**: 매주 2~3개 의뢰(돌봄/탐험/미니게임/인연), 52주 4계절·4단계 성장,
  앨범 50종, 엔딩 12종 — 플레이 스타일(집돌봄·균형·탐험·야생·특정 인연 집중…)에 따라 12종이 고르게 갈립니다
  (`docs/QA_REPORT.md` 의 스타일별 측정표). 4주마다 전면 광고 **자리표시자**, 보상형 광고 훅(AP+1/체력 회복), IAP 훅(`adFree`) 유지.
- **미니게임 10종**: v12 `minigames/*.js` 6종(쓰다듬기/사냥/밥/빗질/담벼락/낮잠)을 그대로 복사해 손맛·효과음 그대로 연결하고, 확장 ES 모듈 4종(밤 산책 별 모으기 · 쥐잡기 콤보 · 방파제 낚시 · 간식 순서 기억)을 더했습니다.
- **엔딩 공유 카드**: 720×960 폴라로이드 카드 생성 → `navigator.share` 또는 다운로드.
- **9점대 확장 배치 (2026-12-18 5차)**: 알밤2호·대선 비서에게 받은 확장 콘텐츠 12종을 통합했습니다.
  - **동네 지도 7개 지역 · 35종 이벤트**: 기존 5곳 + `teahouse`(한옥 찻집 앞, 10주) · `seaside`(바닷가 방파제, 14주) + 이벤트 10종. 단골 NPC 2명 추가(찻집 주인·등대지기, 4단계 대사).
  - **돌발 사건 60종**(기존 40 + 추가 20) · **품종 고유 성격 이벤트 14종**(7품종×2, 탐험 중 발화)
  - **아지트 대사 70종**(기존 30 + 확장 40, 성장단계·기질별) · **연속 서사 8세트**(기존 5 + 겨울 쉼터·버스킹 청년·화분 텃밭 3세트)
  - **미니게임 8종**: 기존 6종 + `밤 산책 별 모으기`(Canvas) · `쥐잡기 콤보`(DOM 3×3). 결과는 스탯·엽전·의뢰에 반영
  - **아지트 상점 확장 12종**: 소품 6종(캣타워 → 앨범 `decor_tower`, 소품 4개 → `decor_full`) + 특별 간식·장난감 6종(구매·사용)
  - **업적 & 칭호 24종**(아지트/앨범 메뉴, 달성률 표시 · `allLocationsCount: 7`) · **길냥이 도감/상식 30종**(아지트 책장 시트, 카테고리별 · 방문 조건을 7개 지역 키로 매핑)
  - **엔딩 에필로그 편지 13종**(엔딩 화면에서 열람) · **주간 의뢰 추가 20종**(계절·품종·탐험·돌봄) · **뉴게임+ 특전 6종**(누적 기록으로 2회차 시작 시 자동 적용·안내, 누적 기록은 `catmaker.v2.meta`에 별도 보관)
- **9점대 확장 배치 2탄 (2026-12-18 6차)**: 알밤2호·대선 비서에게 받은 확장 콘텐츠 10종을 통합했습니다.
  - **컷신 10종**: 기존 6종 + `CS_07_TEAHOUSE_RAIN`(한옥 찻집 처마 밑 비) · `CS_08_SEASIDE_SUNSET`(바닷가 방파제 노을) · `CS_09_SPRING_NIGHT`(봄밤 벚꽃 산책) · `CS_10_HIDDEN_LETTER`(2회차 이상 히든 — 아빠냥이의 낡은 목걸이/편지). `teahouse_owner`→`tea_master` 등 NPC 키를 기존 스토어 키에 맞춰 매핑
  - **고양이 주간 일기장**: 한지 노트 모달 시트(`ui/diary_ui.js`) — 주간 정산 때 `CAT_DIARY_TEMPLATES` 30종에서 계절에 맞는 한 줄을 자동 기록(`state.diaryEntries`, 실패 시 52줄)
  - **아지트 주크박스**: BGM 6곡 감상실(`ui/jukebox_ui.js`) — 방문 계절·미니게임 1회·엔딩 1회로 해금, 재생 시 기존 `CM.audio.setScene()` 으로 실제 BGM 전환
  - **첫 1주차 인터랙티브 튜토리얼 3단계**(`ui/tutorial_overlay.js`) — 아지트 돌봄 → 동네 탐험 → 주간 의뢰 버튼을 실제로 스포트라이트, 아지트 메뉴 `❓ 튜토리얼`로 다시 보기
  - **고양이 액세서리 8종**: 방울 리본·빨간 목도리·벚꽃 핀·밀짚모자·단풍 브로치·털방울 모자·별빛 스카프·황금 왕관 — 구매·착용 시트(`ui/accessory_ui.js`), 같은 슬롯 교체, 무대 위 고양이를 따라다니는 오버레이 배지
  - **4계절 특별 축제 4종**: 11주 벚꽃 야시장 · 23주 바닷가 불꽃놀이 · 35주 한옥 달맞이 · 47주 첫눈 붕어빵 축제 (2~3단계 선택지 · 축제 앨범 · 칭호 보상, `ui/festival.js`)
  - **상점 소품 반응 18종**(소품 6종×3) — 보유 소품을 터치해 반응을 보고(`ui/decor_reactions.js`) 소품별 효과음 재생 · **주간 일기 템플릿 30종**
  - **WebAudio 효과음 6종**(`minigames/sfx_extra.js`): 골골송·물방울·놋쇠 풍경·폴라로이드 셔터·축제 불꽃·업적 종소리 — 업적·새 앨범·축제·소품·캣터치에 연결
  - **미니게임 10종**: 기존 8종 + `방파제 낚시`(Canvas 15초) · `간식 순서 기억`(DOM 2×2 15초) · 주간 의뢰 2종 추가
  - **계절 평가전 라이벌 4마리**: 봄 꽃님 · 여름 태풍 · 가을 단풍 신사 · 겨울 백설 대장 (`ui/rival.js`, 동네 지도 카드 → VS 연출 → 승리 시 칭호·평가전 S등급)
  - **제미나이 수채화 프롬프트 28종**은 `js/data/extra_art_prompts.js` 로 보관(teahouse 4 · seaside 4 · festival 6 · hideout_props 10 · cutscene_special 4, `{breed}` 치환형 · 1:1/4:3)
- **9점대 확장 배치 3~4탄 (2026-12-18 7차)**: 알밤2호·대선 비서에게 받은 3~4탄 모듈 9종을 통합했습니다.
  - **고양이의 꿈 12종** (`data/dream_events_data.js` · `ui/dream_ui.js`): 아지트 낮잠(방석 휴식) 버튼·주간 정산 때 확률 발동(주 1회). 밤하늘·수채화 구름 몽환 모달에서 2개 선택지 → 다음 날 아침 스탯 보너스 적용(다른 이벤트와 같은 0.15× 배율, 모달 알약에도 실제 적용값 표시)·`dream_*` 플래그
  - **동네 소문 게시판 20종** (`data/town_board_data.js` · `ui/town_board_ui.js`): 7개 지역 방문·스탯·주차·계절·액세서리 착용 조건으로 해금. 동네 지도·아지트 메뉴의 `📌 소문판` → 코르크 보드 시트에서 읽고 하트(좋아요) 토글(세이브 저장)
  - **환경 앰비언트 사운드** (`audio/ambient_sfx.js`): 오디오 파일 0용량. 비 오는 날 아지트 `rain`, 밤 아지트 `night`, 14주차~ 동네 지도(바닷가) `waves` 자동 재생 + HUD `🎧` 버튼 토글 + 전체 음소거(🔊) 연동
  - **고양이 추천 이름 20종** (`data/cat_names_data.js`): 온보딩 이름 입력의 `🎲 추천 이름` 버튼. 품종 키 매핑 `cheese_tabby`→cheese · `mackerel_tabby`→mackerel · `calico`/`tortoiseshell`→calico · `all_black`→black · `cream_white`→white · `tuxedo`→tuxedo · `brown_tabby`→치즈·카오스
  - **NPC 선물 교환 14종** (`data/npc_gifts_data.js`): 탐험 중 지역별 선물 7종(솔방울·조개껍질·네잎클로버·들꽃·유리구슬·단풍잎·바다유리) 줍기 → 동네 지도 단골 카드의 `🎁 선물 전달` → 답례 편지 + 유대·엽전·칭호·소품·`npc_gift_*` 플래그. NPC 매핑 `grandma`→기와지붕(골목 할머니) · `kids`→공터(동네 아이들)
  - **희귀 순간(히든 스냅) 12종** (`data/rare_moments_data.js` · `ui/rare_moments_ui.js`): 계절·날씨·시간대·지역·착용 액세서리 조합을 만족하며 탐험하면 자동 해금(+유대). 액세서리 8종 키로 어댑터 매핑(8종 모두 사용) · 지역 키 매핑(`hanok_teahouse`→teahouse, `breakwater`→seaside, `back_alley`→tiled_roof 등) · 날씨 `clear/rain/cloudy/snow`→`sunny/rainy/cloudy/snowy` · 저녁 `evening`→낮(`afternoon`)
  - **추억함 시트** (`ui/rare_moments_ui.js`): 아지트 메뉴 `💌 추억함` → `📸 희귀 스냅 (n/12)` · `✉️ 답례 편지 (n/7)` 탭. 잠긴 항목은 힌트, 해금 항목은 폴라로이드 스냅/편지 감상

- **9점대 확장 배치 5탄 = 8차 최종 완전체 통합 (2026-12-18 8차 · 5~13탄 나머지 전부)**: 알밤2호·대선 비서에게서 받은 5~13탄 나머지 모듈과 대선님 실플레이 피드백 5건, 추가 피드백(실전 야생 사냥·하악질)을 모두 합쳤습니다.
  - **미니게임 16종 · 4주 간격 순차 해금 · 난이도/보상 스케일링**: 기존 10종 + `털실 점프 러너`(`minigame_yarn_roll.js`) · `햇살 명당 차지하기`(`minigame_sunbeam_spot.js`) · `반딧불이 리듬 터치`(`minigame_firefly_catch.js`) · `기와지붕 바람 균형`(`minigame_roof_balance.js`) · `궁디팡팡`(`minigame_butt_pat.js`, 기분 75%+ 시 꼬리 물음표 `?` 연출) · `실전 야생 사냥`(`real_hunt.js`, 갈색태비 발바닥 색 추가).
    - 해금: 1주(3종) → 5주(+3: 낮잠·빗질·실전 야생 사냥) → 9주(+2) → 13주(+2) → 17주(+2) → 21주(+1) → 25주(+1) → 29주(+1) → 33주(+1). 잠긴 게임은 선택창에 `🔒 N주차 해금` 배지로 표시.
    - 난이도 `ctx.difficulty` 1~4(1~13주·14~26주·27~39주·40~52주)와 보상 배수 `1.0x→1.3x→1.6x→2.0x`를 16종 선택창·실행·`finishMinigame`(기존 10종 포함)에 적용.
    - `real_hunt` 반환 `bonus.foodGain`(배부름 회복)과 `bonus.ingredientsGain`(`ing_anchovy`·`ing_salmon`·`ing_chicken`·`ing_catnip`)을 `state.snackIngredients` 에 실제 반영.
  - **상태이상 6종 & 돌봄 처치** (`data/care_plus_data.js` · `ui/care_plus_ui.js`): 감기·배탈·발바닥 까짐·춘곤증·털 뭉침·더위 먹음. 아지트 상단 배지 → 3단계(휴식/상비약/동물병원) 처치 모달, 효과는 0.15× 스케일.
  - **수제 간식 공방 8종** (`data/snack_recipes_data.js` · `ui/snack_craft_ui.js`): 탐험 재료 8종(7개 지역 `findSpot` 매핑) → 2재료 레시피 8종(`recipe_anchovy_latte` 이름/재료 정합성 정리) → 스탯 보너스 0.15× 반영.
  - **인앱 상점 미리보기 5종** (`data/iap_shop_data.js` · `ui/iap_shop_ui.js`): 모의 구매(결제 없음)로 엽전·간식·액세서리·광고 제거 훅 반영.
  - **엔딩 후 자유 아지트 & 에필로그 16종** (`data/post_ending_data.js` · `ui/post_ending_ui.js`): 52주 엔딩 후 아지트 상단 배너 · 추억 회상 대화 · NG+ 시작 · 쓰다듬기 시 에필로그 대사(`getEpilogueDialogue`) · 엔딩 화면 `🎬 추억 크레딧 보기`(`ui/credits_ui.js`).
  - **단골 NPC 인연 수첩 7명** (`ui/npc_relation_ui.js`), **내 고양이 수첩** (`ui/cat_profile_ui.js`, 업적 24종·앨범 50종·희귀스냅 12종 달성률).
  - **동네 고양이 친구 6종** (`data/stray_friends_data.js` · `ui/stray_friends_ui.js`): 품종 키를 v2 7품종에 매핑, 탐험 중 조우·친밀도 1~3, 친밀도 3이면 동반 산책(엽전 1.25배 등) 선택.
  - **환경설정 · 세이브 백업/복원 · FAQ 8종 · 한/영 i18n** (`ui/settings_ui.js` · `ui/save_backup_ui.js` — 실제 키 `catmaker.v2.save` · `ui/help_faq_ui.js` · `data/i18n_ui_data.js`): 설정에서 한/영 전환 시 탭 이름이 함께 바뀜.
  - **특수 기상 6종** (`data/weather_events_data.js` · `ui/weather_banner_ui.js`): 주간 특보 칩(아지트·동네 지도) → 상세 모달, 돌봄 보정(주 1회)·탐험 엽전 보너스·상태이상 위험 키 매핑.
  - **7일 출석 스탬프** (`data/daily_bonus_data.js` · `ui/daily_bonus_ui.js`): 1일 1회 보상, 7일차 `무지개 방울` → 액세서리 매핑.
  - **다회차 챌린지 모드 6종** (`data/challenge_modes_data.js`): 1회차 클리어 후 온보딩에서 선택 가능(제한 없음 + 해금 모드), 시작 보정·상점 금지 등 규칙·클리어 판정·황금 칭호.
  - **꾹꾹이 2종 · 눈키스(Slow Blink)** (`data/kneading_events_data.js` · `core/kneading_rules.js` · `ui/kneading_ui.js`): 쓰다듬기 순간 조건 발동, 선택지·0.15× 효과·칭호·일기장 기록, 한지 수채화 프롬프트 2종을 `extra_art_prompts.js`(30종)에 추가.
  - **고양이 음성 7종** (`minigames/cat_voices.js`): `meow·purr·chatter·growl·grumble·kitten_mew·hiss(하악질 — 고주파 화이트/핑크노이즈 밴드패스 합성)`. `assets/voices/*.mp3` 우선 재생, 없으면 WebAudio 합성 폴백. 아지트 터치·돌봄·상태이상 나쁜 기분 터치에 연결.
  - **닫기 버튼 통일** (`ui/sheet_kit.js`): 모든 모달/시트(18종 메뉴 시트 + 신규 모듈 시트)에 상단 우측 고정 40×40 `✕` + 하단 `닫기` + 바깥 어두운 영역 클릭 닫기.
  - **새 앨범 자동 포커스**: 새 앨범 해금 시 HUD `📷 N` 버튼/앨범 탭으로 열면 방금 해금된 컷으로 자동 스크롤 + `✨ NEW` 반짝임 하이라이트.
  - **엔딩 밸런스 유지**: 꿈·특수기상·상태이상·수제간식·꾹꾹이 효과에 0.15× 스케일 적용, 13스타일×3회 엔딩 분화 12/12 유지.

## 검증

`tools/qa_v2.py` 하나로 재현됩니다(정적 서버를 스스로 띄우고 Playwright 390×844로 실제 플레이).

```bash
python3 cat-maker/v2_rebuild/tools/qa_v2.py
```

최근 결과(2026-12-18 8차 최종 통합 적용): **콘솔 에러 0 · 페이지 예외 0 · 4xx/5xx 0**, ES 모듈 **123개 전부 로드**, `expansion`~`expansion4` 전부 통과, 스크린샷 **125장**(`docs/shots/`, `A1~A37` 신규), 고양이 자율 이동 확인(x 6회 이상 변화, `walk`/`interact`/`idle` 전이),
1주차 컷신 → 연속 서사 → 튜토리얼 3단계 → 아지트 → 동네 탐험 → 의뢰 → 앨범 → 미니게임 → 주간 정산 → 엔딩·공유 카드까지 스크린샷 88장
(`docs/shots/`). 7차 확장 검증(`expansion3` 항목)으로 온보딩 `🎲 추천 이름`(품종 매핑 7종·20이름) · 꿈 모달 발동·선택·보너스·주 1회 제한 · 동네 소문 게시판 열람·좋아요 저장/재열람 · NPC 선물 전달(답례 편지·칭호·소품·유대/엽전) · 희귀 순간 자동 해금(기와지붕·가을·맑음·낮·단풍 브로치) · 추억함 두 탭 열람 · 환경음 `rain/night/waves` 자동 재생·HUD 토글·음소거 연동 · 52주 시뮬레이션(꿈·선물 포함)을 확인합니다.
6차 확장 검증(`expansion2` 항목)으로 추가 컷신 4종(CS_07 실제 재생 포함)·축제 4종 UI 진행·일기장 열람·주크박스(실제 BGM 장면 전환)·액세서리 구매/착용/슬롯 교체/오버레이 추적·소품 반응 18종·평가전 라이벌 패배→승리·칭호 보상·신규 미니게임 2종 실제 15초 플레이(총 10종)·52주 시뮬레이션(축제 4·라이벌·일기 52줄·추가 컷신)을 확인합니다. 5차 확장 검증(`expansion` 항목)으로 신규 지역 2곳 진입(한옥 찻집 앞 `TEA_02` · 바닷가 방파제 `SEA_03`),
신규 미니게임 2종 실제 15초 플레이 완료, 상점 소품 구매 → `decor_tower`·`decor_full` 해금, 업적 24종·도감 30종 열람(카테고리 10/10/10),
에필로그 편지 표시, 52주 시뮬레이션 완주(신규 연속 서사 3세트 9단계 완결 · 돌발 사건 16종 경험 · 확장 의뢰 1개/주), 뉴게임+ 6종 특전 자동 적용을 확인합니다.
52주 시뮬레이션은 `Engine.simulate()`로 52주 완주 후 엔딩 판정까지 확인합니다.
수채화 통일일러스트는 `art_audit` 로 **70장 전부 매핑·로드 확인**(매핑 밖 파일 0 · 없는 파일 참조 0)하고,
품종별 앨범·새 엔딩 7종·사건 그림까지 화면에서 직접 확인합니다.
무대는 4품종×계절/시간대에서 스프라이트 6컷 로드·실제 렌더를 확인하고(`stage_sprites`),
엔딩은 스타일 13종×3회 시뮬레이션으로 12종 전부 출현 + `judgeEnding` 12/12 도달 검증(`ending_reachability`)을 봅니다.

## 데이터·아트 다시 만들기

```bash
python3 cat-maker/v2_rebuild/tools/stage_preview.py      # 무대 28장(품종×계절×시간대) 개발 프리뷰
python3 cat-maker/v2_rebuild/tools/balance_v2.py --runs 8 # 엔딩 밸런스 측정
python3 cat-maker/v2_rebuild/tools/gen_data.py          # v12 데이터 → js/data (대사·사건·앨범·엔딩)
python3 cat-maker/v2_rebuild/tools/convert_art.py       # raw_art_v12 → assets/art (768px webp)
python3 cat-maker/v2_rebuild/tools/gen_art_manifest.py  # 변환된 그림 목록 → js/data/art_manifest.js
python3 cat-maker/v2_rebuild/tools/extract_modules.py   # 수령 모듈 원문 → js/... (원문 재추출용)
```

## 아직 남은 것

- 앨범 카탈로그 72종 중 58종에 수채화 일러스트가 붙어 있습니다(기본 24종 × 7품종 · 엔딩 카드 12종 · 고유 스토리 22종).
  원본 그림이 없는 기본 앨범 14종(`vet`·`friend`·`clean92`·`decor_box`·`decor_bed`·`decor_tower`·`bond_*` 5종·`dad_clue1/2`·`umbrella_reunion`)은
  폴라로이드 폴백 카드로 표시됩니다. 그림 원본을 `raw_art_v12/` 규칙대로 넣고 변환 스크립트만 다시 돌리면 자동으로 붙습니다.
- 꿈 이벤트 `DREAM_11`·`DREAM_12` 는 아직 전용 일러스트가 없어 모달이 그림 없이 정상 표시됩니다.
- 전면 광고·IAP 는 자리표시자입니다(실제 SDK 연동 없음).
- 피클 미니앱/GitHub Pages 배포는 이번 범위 밖입니다(기존 v12 그대로 유지).

## 9차 최종 완성 (2026-12-18) — 미니게임 17종 · fx 키트 · 전설 고양이 조우

- **17번째 미니게임 `영역 다툼 · 사료 자리`** (`js/minigames/territory_fight.js`, 9주차 해금): 승리하면 `territoryBuff`(S 3주 · A/B 2주, 매주 배부름 +15 · 사료비 30~50% 할인)가 저장되어 `settleWeek()`마다 자동 적용·차감되고 아지트 홈 배지·주간 정산 시트에 표시됩니다.
- **전 미니게임 fx 키트** (`js/minigames/minigame_fx_kit.js`): 수채화 한지 배경 · 실제 품종 스프라이트(`assets/sprites/{sprite}_{cut}.webp`) · 파티클/플로팅 텍스트 · 화면 흔들림/플래시 · 3-2-1-GO! 카운트다운 · `cat_voices`(meow·purr·hiss·growl)를 기존 v2 10종 + 신규 territory_fight + DOM 미니게임 2종에 적용.
- **전설 고양이 조우** (`js/data/legendary_encounter_data.js` · `js/ui/legendary_encounter_ui.js`): 은빛 갈기 / 벨라가 주간 전환·탐험에서 11%(4주 쿨다운 · 회차 2회)로 나타나 야생+45·순응+45·유대+40·체력 최대치+20·성향 반전·4주 사료비 0엽전 보상을 주고 `story_flow.js`가 모달로 띄웁니다.
- **검증**: `qa_v2.py`를 `--part 1`(243초) / `--part 2`(101초)로 분할 — 둘 다 exit 0 · 콘솔/페이지 에러 0 · 4xx/5xx 0 · 모듈 127종 로드. `docs/QA_REPORT.md` 9차 절 참고.

```bash
python3 cat-maker/v2_rebuild/tools/qa_v2.py --part 1   # 온보딩~7차 확장 (약 245초)
python3 cat-maker/v2_rebuild/tools/qa_v2.py --part 2   # 8~9차 최종 통합 + 아트 378장 검증 (약 125초)
```

## 8차 아트 통합 (2026-12-18) — 수채화 통일일러스트 378장 전량 적용

- **변환**: `raw_art_v12/` 378장(album 154 · ending 98 · special 56 · album_u 22 · bg 38 · dream 10) → `assets/art/` webp **402장**
  (긴 변 768px · quality 82 · 총 41MB). 기존 bg 24장은 레거시로 유지.
- **기본 앨범·엔딩·특별**: 기본 앨범 24종(22 장면 + 엔딩컷 2종 재사용) · 엔딩 12종(새로 `bad_sick`·`bad_cold` 7품종 추가) · 특별 장면 8종
  모두 **7품종 전부** 연결 → 어느 품종으로 플레이해도 폴백 없이 보입니다. 앨범의 엔딩 카드 12종도 엔딩컷을 그대로 표시합니다.
- **고유 스토리 앨범 22종**: `album_u01`~`album_u20` 을 **연속 서사 8세트**(u01·u02·u03·u05·u11·u12·u14·u04)와 **돌발 사건 12종**
  (u06~u10·u13·u15~u20)에 1:1 매핑, `album_kneading`·`album_slow_blink` 는 꾹꾹이/눈키스 이벤트에 연결. 앨범 카탈로그 **72종**으로 확장
  (`core/album_rules.js` 에 `chain`·`event`·`flagAny` cond 추가). 그림 22장은 서로 겹치지 않는 1:1 고유 컷.
- **컷신**: `CS_01`~`CS_06` 을 3프레임씩으로 정리하고 전용 3컷 삽화 `bg_cs01_cut1`~`bg_cs06_cut3` **18장을 1:1 연결**.
- **동네 배경**: `bg_*` 20종(5지역×아침/낮/밤/비)을 **동네 지도판**(노드 핀 7개 포함)·**탐험 이벤트 시트**에 시간대/날씨 자동 적용
  (`art_map.townBgUrl`, `weather === 'rainy'` 우선).
- **꿈 일러스트**: `dream_01`~`dream_10` 을 `DREAM_01`~`DREAM_10` 몽환 모달 상단에 표시(`dream_ui.js` `.drm-art`).
- **꾹꾹이·눈키스**: 두 모달 상단에 전용 일러스트 표시(`kneading_ui.js` `.kd-art`) + 앨범 카드 해금.
- **검증**: `qa_v2.py --part 1` / `--part 2` 둘 다 **exit 0** — 콘솔 0 · 예외 0 · 4xx/5xx 0 · `art378` 전 항목 통과
  (컷신 18컷 1:1 · 꿈 10 · 동네 20 · 고유 앨범 22장 로드 · 매핑 누락 0 · HEAD 402/402 200). 스크린샷 `100`~`108` · `docs/QA_REPORT.md` 8차 아트 절.

## v2.1 (2026-12-19) — 성장 능력치 500 상한 복구 · 화면 속 내 고양이 스프라이트 전수 보강

- **능력치 500 스케일 복구** (`core/store.js` `STAT_MAX`·`STAT_SCALE`·`statCap`·`migrateStatScale`, `core/engine.js` `STAT_GAIN_SCALE=0.5`, `core/game_loop_fsm.js`):
  - `obedience`·`wild`·`curiosity`·`bond` 4종 상한 **500** (컨디션 `full/clean/health/mood`·`stamina` 는 0~100 유지). 옛 100 스케일 세이브는 `loadState` 에서 ×5 로 자동 이전(`statScale`).
  - 0.15× 축소를 걷어내고 원본 보상값의 **0.5배**로 500 스케일 정상화 — 52주 시뮬레이션에서 주력 스탯이 250~450대(집중 루트 500 도달)로 자라고, 13스타일×3회에서 **엔딩 12/12 출현**.
  - `endings_rule.js`·`album_catalog.js`(이미 500 기준)·`album_rules.js`(`scaledStat` 항등)·`rival_cats_data.js`·`challenge_modes_data.js`·`town_map_data.js`/`town_extra_data.js`(minBond)·`town_board_data.js`·`cat_encyclopedia_data.js`·`achievements_data.js`·`accessories_data.js`·`kneading_events_data.js`·`care_plus_data.js`·`cutscenes.js`·`ng_plus.js`·`legendary_encounter_data.js`·`npc_gifts_data.js`·`rare_moments_data.js` 등 평가전·결산·도감·칭호·해금 조건 전부 500 기준으로 동기화.
  - 아지트 홈 스탯 게이지(`ui/shell.js` `statBars`)는 `값 / 상한(500) × 100%` 로 표시하고 4종은 `250/500` 형식, 체력은 `50` 형식.
  - 이벤트·결과·주간 결산에 보이는 스탯 칩은 실제 반영값(0.5배 반영 후)을 보여 준다.
- **내 고양이 스프라이트 전수 보강** (`ui/cat_sprite.js` 신규 · `data/art_map.js` `BG_WITH_CAT`/`bgHasCat`):
  - **동네 탐험 이벤트 카드**(`ui/event_card.js`): 고양이가 없는 배경(골목·편의점·공터·기와지붕·뒷산·컷신 배경 등) 위 바닥 중앙에 **현재 품종 스프라이트 + 그림자 + 성장단계 배율**을 표시. 인트로(이벤트 종류별 표정) → 선택지 결과(실제 스탯 변화에 맞춘 표정: 야생↑ hunt · 부정 angry · 체력 소모 sleepy · 그 외 happy).
  - **연속 서사 시트**: 그림에 고양이가 이미 있는 삽화(`ev_rain_umbrella`·`ev_night_food`·`ev_grandma_snack`)는 숨김, 나머지 배경은 내 고양이 표시.
  - **컷신**(`ui/cutscene.js` · `data/cutscenes.js`): `CS_07~CS_10` 전용 삽화(`bg_cs07_towel`~`bg_cs10_locket`)는 그림 안에 고양이가 이미 그려져 있어 `hideCatSprite` 로 스프라이트를 덮지 않음(이중 겹침 제거). `CS_01~CS_06` 은 배경에 고양이가 없으므로 기존처럼 표정 스프라이트 표시(단 `expression: hidden` 컷 제외).
  - **한옥 찻집·바닷가 전용 동네 배경 8장**(`bg_teahouse_*`·`bg_seaside_*`)과 고양이가 나오는 `ev_*` 배경은 `BG_WITH_CAT` 으로 분류 → 이벤트 카드에서 스프라이트를 겹치지 않는다. 전용 사건 일러스트(`sp_*__{품종}`)·희귀 스냅·꿈·축제·전설·엔딩 컷은 이미 고양이가 그려진 그림이라 그대로 사용.
  - **주간 결산 시트**(`ui/settle.js`): 내 고양이 스프라이트 + 이름 표시(밤 마감은 sleepy). **미니게임 결과 카드**(`ui/minigame.js`): 결과 등급·종목에 맞는 표정 스프라이트. **축제**(`ui/festival.js`): 결과 화면에도 축제 그림 유지, 그림이 없는 단계는 계절 배경+내 고양이. **내 고양이 수첩**(`ui/cat_profile_ui.js`): 아바타를 품종 스프라이트로 표시.
- **QA**: `tools/qa_v2.py` 에 `v21` 검증 블록 추가(스탯 500 상한·마이그레이션·게이지 `/500` %·이벤트 카드 스프라이트 표시/숨김·CS_07~10 숨김·CS_01 표시·결산 스프라이트·52주 시뮬 스탯 분포). `--part 1` / `--part 2` 모두 **exit 0**.

## v2.2 (2026-12-19) — 뮤즈 37주차 중간 피드백 4대 약점 수정

대선님이 전달해 주신 **뮤즈 37주차 중간 피드백(7.6점)의 4가지 약점**을 `v2_rebuild`에서 고치고 `/v2/`에 재배포했습니다.

### 1) 집고양이 잔재 제거 — 세계관 100% 길냥이
- `js/**` 143개 파일에서 소파·무릎·현관·부엌·찬장·세탁기·거실·창턱·창문·창가·창밖·침대·이불·캣타워·거울·서랍·로봇청소기·난로·실내 등 **집고양이 전제 어휘 0건**(`qa_v2.py v22.banned_scan`, 인앱 응원 「집사 응원」만 예외). 꿈·꾹꾹이·일기·엔딩 에필로그·도감·업적·칭호·챌린지·시즌 축제·NPC 편지·소문판·이벤트 60종까지 전수 교체.
- 쓰다듬기 미니게임 배경: `bg_room_warm`(집 안 창가) → **계절별 골목 아지트 배경**(`bg_alley_{spring|summer|autumn|winter}`, 사냥 연습은 `bg_lot_morning`/`bg_lot_hunt`/`bg_alley_winter`) — `ui/minigame.js` `minigameBgKey()`.
- 상점 소품 설명·이름을 골목 처마·쉼터 기준으로 수정(원목 2단 나무 전망대·처마 해먹·캣그라스 처마 양지 등).
- 아지트 무대 소품 배치: 전망대·방석·스크래처가 먼 쪽(y 314~316)에 커다랗게 떠 보이던 것을 **바닥 길가(y 366~436)로 내려** 놓고, 방석은 고양이 뒤로 날개처럼 보이던 두 겹 타원 → **납작한 타원 깔개**로 다시 그림(`stage/azit_stage.js` `DEFAULT_PROPS`·`_drawProp`).

### 2) 사건 반복 방지 · 선택지별 결과 문장
- **중복 쿨다운**: `eventLastSeen[id] = 주차` 기록(주간 정산 시 초기화되지 않는 누적 기록) + `random_events.js` `EVENT_COOLDOWN_WEEKS = 6` · `pickRandomEvent(week, seen, recent)` → **최근 6주 안에 본 사건은 다시 뽑지 않음**. 동네 지역 이벤트 5종을 다 보고 쿨다운 중이면 돌발 사건 60종 풀로 넘어간다. 52주 시뮬 2,700여 이벤트에서 같은 사건 재등장 간격 최소 6주(위반 0).
- **계절 경계 누수 수정**: `weeksMatchSeason()` — 주차 조건이 지금 계절 안일 때만 뽑는다(여름 첫 주에 봄 벚꽃이 뜨던 `Math.abs(w-week)<=1` 문제) + `eventSpecialArt(…, season)` 계절 가드(여름에 `sp_cherry_walk`, 여름에 `sp_first_snow` → null).
- **선택지별 결과 문장**: 탐험 이벤트 35종 55개 선택지에 `reply` 신규 작성 + 품종 성격 이벤트 14종 28개 선택지에 `result` 신규(`convertBreedEvent` → `reply: c.result`). `event_card.js` `flavorFor()` 는 선택지의 `reply` 가 있으면 그것을 그대로 출력(지배 스탯별 범용 문장은 reply 없는 옛 데이터용 폴백). QA: 결과 문장 누락 0 · 중복 0 · 화면 결과 문장이 선택지 `reply` 와 일치.

### 3) 품종·계절 이미지 불일치 · 앨범 '준비 중' 제거
- **품종별 변형 그림 도입**: 품종 무관 단일컷이던 `album_u`(스토리 앨범 22장) 중 **12종(u01~u12)·7품종 = 84장**을 `images --edit` 로 다시 그려 `album_u/{id}__{품종}.webp` 로 저장(치즈태비 플레이 중 삼색이·까망 고양이가 나오지 않음 — `albumArtOwnBreed()`). 남은 단일 그림(엔딩·전설·희귀·꿈·축제 등 61~62장)은 **「내 고양이」 스프라이트 배지**(`own-breed-badge`)를 카드 모서리에 얹어 내 품종과 잇는다(앨범 10장·희귀 순간 카드).
- **찻집·바닷가 동네 배경 8장 · 컷신 CS_07~10 삽화 4장**: 그림 속에 다른 품종 고양이가 그려져 있던 원본 대신 **블러 수채화(소프트) 판**(`bg_*/__soft.webp`) + **내 품종 스프라이트**로 재생(`townBgFit`, `sceneBgFit`, `bgSoftUrl`). 컷신 CS_07~10 은 `hideCatSprite` 대신 소프트 배경 + 내 고양이 표정 스프라이트.
- **연속 서사 시트 배경**: 고양이가 그려진 `ev_*`(우산·야식·할머니 간식) 대신 **고양이 없는 동네 배경 + 내 품종 스프라이트**(사슬별 장소 배경 · 계절은 현재 계절의 `bg_alley_{season}`).
- **앨범 '수채화 일러스트 준비 중' 0건**: 비어 있던 14장(vet·friend·clean92·decor_box·decor_bed·decor_tower·bond_fish·bond_conv·bond_lot·bond_roof·bond_vet·dad_clue1·dad_clue2·umbrella_reunion)을 기존 7품종 수채화로 채우고 placeholder 코드·문구를 제거 — 앨범 72장 전부 그림 표시.
- **감정 유지 보완**: `album_u09~u19` 중 집 안 장면 6장(u09 벤치 식빵·u10 골목 배달 로봇·u12 처마 끝 참새·u14 돌확 물에 비친 모습·u17 찻집 축음기·u19 골목 빨래 줄 커튼)은 `images --edit` 로 야외 장면으로 재테마하고 카탈로그 문구를 새 장면에 맞췄다.

### 4) 엽전 수급 밸런스 — 보상형 광고 엽전 +25
- **수입 축소**: 확장 주간 의뢰 `rewardCoin` 140~260 → **14~26**(×0.1), 미니게임 엽전 `MINIGAME_COIN_SCALE = 0.35`, 특수 기상·동반 산책 보너스 엽전 축소, 정산 「골목의 인심」 3 → **2**.
- **지출 확대**: 사료 `dryFood` 2 → **7엽전**, 츄르 `churu` 4 → **12엽전** (영역 다툼 사료 자리 할인 50% → 4엽전·절약 3엽전).
- **보상형 광고 (+25엽전, 주 3회)**: `game_loop_fsm.js` `grantRewardedAd('coin')` · `engine.adCoinInfo()` · HUD 「📺+25」 버튼(`ui/shell.js` `openCoinAd()` 모의 광고 자리 → 「보상 받기 +25」). 이번 주 한도가 남아 있을 때만 버튼이 뜬다.
- **검증(52주 시뮬 13스타일×2회)**: 엔딩 **12/12 출현** · 종료 엽전 평균 **301**(최소 142 ~ 최대 527) · 37주차 엽전 평균 **222**(최대 370 — 피드백 당시 1,679개) · 파산(사료 구매 실패) 0 · 엔딩 도달 막힘 0.

### QA · 검증
- `tools/qa_v2.py` 에 **`v22` 검증 블록** 추가: 결과 문장 전수·중복 0, 계절 불일치 0(52주×120회), 앨범 72장 그림·내 품종 비율, 미니게임 배경 계절, 변형 그림 HEAD 200, **집고양이 금칙어 0건(143파일)**, 52주 시뮬 엔딩 12/12·평균 종료 엽전 60~480·37주차 엽전≤700·6주 쿨다운 위반 0, 보상형 광고 +25·주 3회 한도, 아지트 소품 바닥 좌표, 앨범 빈칸·준비중 0, 찻집 이벤트 소프트 배경+내 품종, 선택지 결과 문장 화면 일치.
- `--part 1` **exit 0**(268초) · `--part 2` **exit 0**(174초) · `verify_live_v2.py` **17/17 ALL PASS**.

## v2.4.1 (2026-12-20) — 아지트 100dvh 풀화면 개편 · 풀화면 메뉴 모달

메인 아지트가 상단 56%(반토막)만 차지하고 아래 절반을 베이지색 스탯·버튼 박스가 덮던 구조를 걷어내고, 골목 배경·고양이·소품·계절/날씨 파티클 캔버스가 **화면 전체(100dvh × 100% 폭)**를 채우는 풀화면 아지트로 개편했다.

### 1) 아지트 풀화면 (`stage/azit_stage.js` · `ui/home.js` · `ui/shell.js` · `css/style.css`)
- **월드 = 390 × worldH 균일 스케일**: `_handleResize` 가 화면 높이를 그대로 월드 높이로 잡고 `ctx` 를 가로·세로 같은 배율로 변환한다(늘리기 없음). 390×480 수채화 골목 씬(배경 캐시)은 `cover` 로 확대(중앙 정렬)해 화면 전체를 채운다 — 세로 844 기준 빚꽃 수관·골목·돌바닥이 화면 끝까지 이어진다.
- **바닥 밴드(화면 63%~74%)**: 고양이·소품이 서는 띠를 화면 높이 비율로 잡아 하단 버튼(78%~)에 가리지 않는다. 소품 5종은 `yFrac`(0.675~0.728) 비율 배치, 고양이·소품·이펙트는 `entityScale 1.22` 로 살짝 키워 풀화면 비율에 맞춤. 터치 판정(고양이 r=44×es, 소품 radius×es)과 빗줄기·눈·먼지·처마 물방울도 월드 높이 기준으로 갱신.
- **QA 헬퍼**: `stage.worldToClient(x, y)` (월드→화면 픽셀), `stage.worldH / floorTop / floorBottom / entityScale` 노출.
- **상단 유리 헤더(`.azit-top`)**: 주차(1주)·계절·시간대·기상 칩(`.stage-chip` 유지)·AP 점·엽전(`.hud-coins`) 을 한 줄 유리 바에, 그 아래 얇은 스탯 요약 카드(이름·품종·단계·기질 / 순응·야생·호기심·유대감·체력 + 배부름·청결·건강·기분 4칩). 특보·상태이상·엔딩 배너는 조건부 줄(`.azit-cond-row.on`)에만 나온다. 홈에서는 상단 `#hud` 를 숨기고(`#app.is-home #hud{display:none}`) 홈 헤더가 그 역할을 한다(다른 화면은 기존 HUD·하단 「← 아지트」 그대로).
- **하단 플로팅 버튼(`.azit-bottom`)**: 반투명 유리 버튼으로 `동네로 나가기 (AP N)` · `돌봄` · `추억 앨범` · `메뉴 ☰` · 조건부 `광고` 5개만 유지(조건부 배지 포함 ≤10). 말풍선(`.bubble`)은 도크 바로 위에 뜬다. 액세서리 오버레이 좌표는 `worldH`·`entityScale` 기준으로 추적하고, 배지(`.azit-acc-badge`)는 상단 헤더 아래로 이동.

### 2) 메뉴 드로어 풀화면 모달 (`ui/menu_drawer_ui.js`)
- 왼쪽 15%가 비치던 `min(340px, 88vw)` 반쪽 패널 → **`width:100%; height:100dvh`** 풀화면 모달(안전영역 패딩, 열림 페이드-슬라이드, 닫기 버튼·Esc·배경 클릭). 20개 메뉴 4그룹 구성은 그대로.

### 3) 검증 (`tools/qa_v2_v24.py` §9 신규 · `qa_v2.py` · `verify_live_v2.py`)
- `qa_v2_v24.py` 9)에 풀화면 실측 추가: `stage-wrap`·`#stageCanvas`·`#app` = 390×844(=뷰포트), `#hud` 숨김, `worldH=844`, 상단 오버레이 143px·하단 도크 159px, 고양이 상단 58.5%~발끝 70.0%, 소품 67.5~72.7%, 클릭 요소 5개, 스탯 5·니즈 4, 유리 배경 `rgba(...,0.6)`/`blur(14px)`, 드로어 390×844(0,0)·20개·4그룹·닫힘.
- 캔버스 터치 좌표를 `worldToClient` 로 바꿈(`qa_v2.py` 04_home_tap · `qa_v2_expansion4.py` 하악질 · `verify_live_v2.py` 라이브 터치).
- 결과: `qa_v2.py --part 1` **exit 0**(console·page·4xx 0, expansion~v24 전부 ok) · `--part 2` **exit 0** · `qa_v2_v24.py` **exit 0** (`docs/qa_out/part1_v241.json`·`part2_v241.json`·`v24_v241.json`), 스크린샷 `docs/shots/164_v241_fullscreen_home.png`·`165_v241_fullscreen_drawer.png`.

## v2.5 (2026-12-20) — 주 8터치 이하 · 메뉴 풀스크린 무겹침 · 표시 일치 · 엽전 밸런스 · 아지트 비주얼

뮤즈 v2.4 검수(7.8점) 지적을 반영해 알밤2호(@albam2ho9)·대선(@daeseon9) 두 비서 모듈을 v2_rebuild 구조에 맞춰 통합했다. `APP_VERSION = 'v2.5'`.

### 1) P0 메뉴 풀스크린 & 닫기 고정 (`js/ui/menu_drawer_ui.js`, `css/style.css`)
- `.sc-drawer-overlay { position: fixed; inset: 0; z-index: 9999; width: 100%; height: 100dvh; max-height: 100dvh; overflow: hidden; }` + 오픈 시 `html/body` 스크롤 잠금(닫힘 시 복원). 내부 `.sc-drawer-panel`( flex column ) · `.sc-drawer-header` `flex-shrink: 0`(52px, `✕` 닫기) · `.sc-drawer-body` 만 `overflow-y:auto`.
- 메뉴는 2열 컴팩트 그리드(항목 40px) — 390×844 · 360×780 · 412×915 에서 **20개 항목이 스크롤 없이 한 화면**(body scrollHeight = clientHeight), 360×640 에서는 body 만 스크롤되고 헤더·닫기 고정. 항목 `elementFromPoint` 20/20, 헤더·상태창·하단 버튼과 겹침 0.

### 2) P0 한 주 실제 터치 8회 이하 · P1 강제 연쇄 주 1개 이하 (`js/core/touch_budget_pacing.js`, `js/core/pacing_and_gates.js`, `js/core/engine.js`, `js/ui/*`)
- `WEEKLY_TOUCH_BUDGET=8` · `MAX_CHOICE_COUNT=2` · `MAX_FORCED_INTERRUPTS_PER_WEEK=1`.
- 실제 터치 장부(`weeklyPacing.actualTouches/touchLog`, 정산 시 `lastWeekTouchSummary`→`touchHistory` 보관, 정산 카드의 '다음 주' 원탭은 마감한 주의 마지막 1터치) — 평범한 한 주 DOM 실측 **8회**: 돌봄 열기 1 + 기능성 3탭 3 + 자동 닫힘 0 + 동네로 나가기 1 + 지역 선택 1(중간 확인 모달 생략) + 선택 1 + 결과 자동 진행 0 + 정산 자동 표시 0 + `다음 주 시작` 원탭 1.
- 돌봄 시트는 연속 클릭 + 기능성 3회 소진 시 750ms 뒤 자동 닫힘(`resolveCareSheetAfterAction`), 탐험 결과 카드는 2.6초 뒤 자동 진행(탭하면 즉시).
- 건너뛰기 1회(`engine.skipAllWeeklyInterrupts`)로 그 주의 컷신·연쇄·축제·꿈·꾹꾹이·전설 대기열을 한 번에 정리하고 `skippedThisWeek=true`(이후 `canTriggerForcedChain` → `SKIPPED_BY_USER`). 선택지는 `clampChoicesToTwo` 로 최대 2개, 52주 감사에서 주당 강제 연쇄 ≤1 · 같은 주 꿈 중복 0.
- 컷신이 주 중반 조건으로 열릴 때도 `canTriggerForcedChain` 가드 적용.

### 3) P1 표시 불일치 전수 제거 (`js/core/display_consistency_fix.js`, `encyclopedia_rules.js`, `achievements_rules.js`, `reset_flows.js`, `confirm_reset_ui.js`, `settle.js`, `care_rules.js`)
- 도감·업적 해금 조건 `formatUnlockCondition()` 단일 매핑 — `evt_catgrass_planted` 등 개발용 ID 노출 0(도감 30종 라벨·시트 DOM 검사), `깃발`·`(bond)` 같은 내부 표기 제거. `achievements_rules` 문구는 `sanitizeDisplayText()` 적용.
- 주간 정산: `verifyWeeklySettleConsistency()` 로 문구=`실제 반영` 검사(`data-settle-verify="ok"`), 엽전 변동 내역(`coinLedger` 의뢰+인심+축제=합계)을 표시하고 합계=실제 엽전 변동(`data-ledger-ok="1"`). 의뢰 보상 표시는 실제 지급액(`creditedCoins`)과 동일, "(엽전 변동에 포함)" 명시.
- 초기화 확인창 2종('새 고양이 시작'·'전체 초기화')은 `getResetPreservationSummary(counts, mode)` 한 곳에서 보존 수량·문구를 만든다. 낮잠 라벨 `낮잠 (행동력 1 소모)`.
- 품종 교차 fallback 차단: `resolveCatSceneVisual()` — 다른 품종·다른 계절컷이면 합성(`assets/sprites/{내 품종}_{cut}.webp` + `assets/art/bg/bg_alley_{season}.webp`). 갈색 태비·어린 고양이(20주, `stage=juvenile`, scale 0.94) 이벤트 스프라이트 `brown_happy.webp` 실측, 갈색 태비 앨범 72장 교차 품종 0.

### 4) P1 엽전 적체 해소 (`js/core/coin_economy_rebalance.js`, `core/shop_single_source.js`, `data/weekly_quests.js`, `engine.js`, `ui/home.js`, `ui/shell.js`)
- `COIN_INCOME_TABLE`: 주간 의뢰 ×0.5 · 확장 의뢰 ×0.4 · 축제 ×0.35 · 탐험/날씨/동반 ×0.5 · 미니게임 ×0.25(1→4 난이도 2배 비율 유지) · '골목의 인심' +2 유지.
- 선택 지출처 가격 균형: `item_catnip_ball 90 · toy_laser_pointer 110 · acc_starlight_scarf 140 · acc_golden_crown 170 · frame_hanji_gold 75 · frame_polaroid_star 115 · decor_hanji_lamp 130 · decor_ceramic_fountain 165 · decor_cat_tower_mini 210` (`SHOP_PRICE_TABLE`=단일 소스, 표시가=차감액 24/24). 기본 사료 4 · 츄르 12 유지.
- 보상형 광고는 SDK 연동 전까지 **`📺 보상형 광고 +25 엽전 (준비 중)`** 비활성 표시(`getRewardedAdButtonState` → `disabled:true, ready:false`), `grantAd('coin')` → `{ok:false, reason:'AD_NOT_CONNECTED'}` 엽전 변동 0. 집사 응원 IAP '준비 중' 유지.
- 24주/52주 실측(평균): 균형 w24 108 → w52 196 · 탐험 w24 172 → w52 354 · 쇼퍼 w52 47(지출 448). (v2.4.1 은 균형 52주 452/441 · 탐험 603/696)

### 5) 아지트 풀화면 비주얼 (`js/ui/home.js`, `css/style.css`, `js/stage/azit_stage.js`)
- **1줄 컴팩트 HUD 기본**: `1주 · 봄 · 아침 · 맑음 | AP 3 | 엽전 12 | ▾` (`.azit-hud-toggle` 38px, `.azit-top` 46px) — 탭하면 상세 카드(스탯 5·니즈 4) 펼침(146px) → 다시 접힘. 메인 클릭 요소 6개(≤10), 조건부 배너(특보·엔딩·상태이상)는 컴팩트 바 아래에만.
- **하단 회색 덮개 제거**: `.azit-bottom::before` 그라데이션 `none`, 버튼·말풍선 `backdrop-filter:none`(종이 톤 `rgba(255,251,243,0.94)`), 캔버스 `_paintAlleyGround` 의 58% 하드 경계 그라데이션 제거(양끝 0 소프트), 한지 워시 0.10→0.05, 낮 비네트 0.22→0.09. 캔버스 58% 경계 픽셀 차 0.5.
- **수채화 지면 그림자·소품 재작도**: `_softEllipse`·`_drawGroundShadow`(넓은 펜움브라→중간→접지 핵 4겹) 고양이·소품 5종에 적용, `_drawProp` 5종(급식소 그릇·방석·스크래처·나무 궤짝 쉼터·낚싯대)을 그라데이션 수채화 음영 + 펜 외곽선 + 하이라이트 + 섬유결/밧줄/기와 묘사로 다시 그림(위치·판정·y정렬 유지).

### QA · 검증
- 신규 `tools/qa_v2_v25.py`: 메뉴 4비율 실측 · 컴팩트 HUD · 8터치 DOM 실측 · 스킵 1회 연쇄 전체 정리 · 선택지 2개/강제 1개 가드 + 52주 감사 · 돌봄 30회 0/100 경계 · 상점 24종 표시가=차감액 · 엔딩 3경로 52주 + 쿨다운 6범주 8주/3회 · 표시 일치(도감·업적 ID 0, 정산 ledger, 초기화 단일 계산, 낮잠 라벨, 갈색 태비 합성) · 엽전 24/52주 · 아지트 비주얼.
- `qa_v2_v24.py` 의 v2.5 변경 반영(광고 준비 중·상점 상한 210·하단 blur none), `verify_live_v2.py` 에 컴팩트 HUD·드로어 풀스크린 실측 추가. 스크린샷 `docs/shots/170~172_v25_*.png`, 결과 `docs/qa_out/part1_v25.json`·`part2_v25.json`·`v24_v25.json`·`v25.json`.

## v2.6 (2026-12-20) — 일반 8터치 · 사료 구매 · 품종 고정 · 엽전 순환 · 3경로 52주 완주 검증

뮤즈 v2.5 검수(7.8점)의 P0/P1·미확인 항목을 해소하도록 알밤2호(@albam2ho9) `touch_budget_v26.js`·`food_and_sink_economy.js`, 대선(@daeseon9) `breed_lock_guard.js`·`polish_and_unique_events.js` 4모듈을 v2_rebuild 구조에 통합했다. `APP_VERSION = 'v2.6'`.

### 1) P0 터치 예산 (`js/core/touch_budget_v26.js`, `js/ui/home.js`, `js/ui/care_sheet_ui.js`, `js/ui/settle.js`)
- **`⏭ 이번 주 마감` 버튼**(`.home-endweek-btn`, `endWeekNow`) — AP 가 남아 있어도 즉시 주 마감·정산. 메인 버튼: 동네로 나가기 · 이번 주 마감 · 돌봄 · 추억 앨범 · 메뉴 ☰ (+HUD 토글) = 6개(특보 배너 포함 최대 7개 ≤ 7). 보상형 광고 버튼은 메인에서 제거.
- **원터치 연속 돌봄**(`.sc-care-oneshot`) — 돌봄 시트에서 1탭으로 남은 기능성 돌봄(최대 3회)을 부족 수치 순으로 일괄 적용하고 실행 즉시 시트 자동 닫힘(닫기 터치 0). 개별 돌봄 3탭 → 750ms 자동 닫힘 유지.
- **시트 일괄 닫기** `closeAllOverlaySheets` — 주 마감/정산 진입 시 열린 돌봄 시트·상점·드로어를 모두 닫는다. **HUD 0ms 동기화** `syncCoinsImmediate` — `openSettle` 이 `settleWeek()` 직후 같은 호출 스택에서 `[data-hud-coins]`·`.hud-coins`·`.azit-coins` 를 정산 잔액과 같은 값으로 칠한다(지연 불일치 0).
- DOM 클릭 실측(검증표 §1): 최소 경로 A(탐험 1회+마감+다음 주) **6** · 최소 경로 B(탐험 0) **2** · 일반 C(원터치 돌봄+탐험+마감+다음 주, AP 3) **8** · 일반 C2(같은 흐름, AP 1 자동 정산) **6** · 일반 D(개별 돌봄 3탭+탐험+자동 정산+다음 주) **8** — 모두 ≤ 8.

### 2) P0 사료 0개 복구 · 엽전 반복 소비처 (`js/core/food_and_sink_economy.js`, `js/core/shop_single_source.js`, `js/core/engine.js`, `js/ui/care_sheet_ui.js`, `js/ui/shop.js`)
- 돌봄 시트에 **공급 줄**(`🍚 사료 1개 구매 · 4🪙`, `🍥 츄르 1개 구매 · 12🪙`) — 사료 0개여도 엽전으로 즉시 구매. 밥 버튼은 재고 0이면 `careWithInstantBuy` 로 사서 바로 급여(배부름 0 진행 불능 차단).
- **보상형 광고(+25엽전, 준비 중)** 는 엽전이 사료값(4엽전)보다 부족할 때만 돌봄/상점 시트 내부에 조건부 노출(메인 버튼 없음, `aria-disabled`, SDK 미연동 → 지급 0).
- 상점 **`🍲 상비` 탭 7종**(`source:'repeat'`, 단일 가격 소스): 영양 사료 22 · 수제 참치 츄르 16 · 황태 수제 트릿 26 · 여름 쿨매트 젤팩 38 · 겨울 아지트 핫팩 42 · 환절기 털갈이 티슈 36 · 동네 이웃 선물 키트 30. 상점 24종 → **31종**(표시가=차감액 전수). 24주 모델 `repeatSpent 72` 추가.
- 52주 '일반 플레이'(균형 루프 + 상비 반복 소비, 6회 평균) 잔액 **78.7엽전**(73~88), 1·12·24·37·52주차 잔액 18.3 / 79.7 / 77.0 / 74.2 / 78.7 — 목표 40~90 달성. 비사용자(쇼퍼·탐험) 적체는 v2.5 수준 유지.

### 3) P1 품종 100% 고정 (`js/core/breed_lock_guard.js`, `js/core/engine.js`, `js/data/art_map.js`, `js/ui/album.js`·`rare_moments_ui.js`·`event_card.js`·`kneading_ui.js`·`decor_reactions.js`, `assets/art/props/*`, 신규 `__soft.webp` 16장)
- `state.breed = state.lockedBreed` 를 회차 시작·저장·불러오기·소품 구매 래퍼(`purchasePropSafely`)·상태 패치(`guardBreedOnPatch`)에서 강제. 삼색이 시작 → **방석(decor_knitted_rug, 65엽전)** 구매 → 아지트·상점·사건·앨범·도감·미니게임 전 구간 품종 변경 **0건**.
- 단일 품종 삽화(앨범 고유 11장 · 희귀 스냅 4장 · 겨울 눈사람 1장 · 꾹꾹이/눈키스)는 그대로 보여 주지 않고 **품종 무관 블러 배경(`__soft.webp`) + 내 품종 스프라이트** 합성(`albumArtInfo`·`rareArtInfo`·`kneadingArtInfo`). 소품 일러스트 10장은 고양이를 지운 품종 무관 일러스트로 교체(원본 백업 `docs/art_orig_props_v25/`) + 카드에 내 고양이 스프라이트 배지.
- 덕분에 7품종 × 앨범 72장 · 희귀 12종 교차 품종 fallback **0**(합성 34/일러스트 554).

### 4) P1 문구 정리 · 토스트 위치 · 회차 내 사건 중복 금지 (`js/core/polish_and_unique_events.js`, `js/data/town_map.js`, `random_events.js`, `weekly_quests.js`, `extra_weekly_quests_data.js`, `js/ui/event_card.js`, `css/style.css`, `js/ui/cat_profile_ui.js`)
- `체력(stamina)`·`순종도(obedience)`·`야생성(wild)`·`(curiosity)`·`(mood)`·`건너뛰여요`·`수의사 선생님네가/할머니네가`·`G→엽전` 전수 치환 — 52주 주간 의뢰 문구 검사 0건.
- 토스트를 상단 안전 영역(`top: max(12px, env(safe-area-inset-top))`, 아지트 홈 52px) + `pointer-events: none` 으로 고정 → 건너뛰기/선택지 버튼을 가리지 않음(`elementFromPoint` 로 버튼 히트 확인).
- `state.usedEventIds` 로 같은 사건 재등장 차단 — 미사용 사건이 1개라도 남으면 반드시 미사용만 추출, 전체 풀(지역 이벤트 + 돌발 60종)을 1회씩 다 본 뒤에만 변형 선택지(`variantMode`, 제목 "(새로운 시선)")로 순환하며 8주 쿨다운·회차 3회 상한 유지. 52주 감사에서 비변형 중복 0 · 최소 간격 8주 · 유리구슬 사건 1회.
- **이야기 쿨다운 확인 화면**: 아지트 ☰ 메뉴 → **수첩(내 고양이 수첩)** 하단 `⏳ 이야기 쿨다운 (8주 · 최대 3회)` 블록 — `state.cooldownTracker` 의 사건·꿈·축제·조우별 `n/3회 · 남은 주/최대 도달` 표시.
- 미니게임 **`⚡ 번개 건너뛰기`**(`.g-skip-fast`) 버튼 추가 — 바로 최소 등급(아쉬움) 결과로 마감.

### QA · 검증
- 신규 `tools/qa_v2_v26.py` (**exit 0**): 모듈 4종·터치 5경로 DOM 실측 · 사료 0 복구/시트 내 구매/광고 조건부/0ms 동기화 · 52주 곡선(6회) · 반복 소비처 7종 구매→사용 · 품종 고정(모듈 7품종×84 + DOM 앨범 72·도감 10·이벤트·미니게임·스프라이트 요청 감사) · 엔딩 3경로 52주 DOM(따뜻한 이불/편의점 단골 스타/골목의 왕) + 보존 수량 확인창 · 쿨다운 수첩 · 문구 정규화 · 토스트 · 사건 중복.
- `qa_v2.py --part 1` **exit 0** · `--part 2` **exit 0** · `qa_v2_v24.py` **exit 0** · `qa_v2_v25.py` **exit 0** (v2.6 변경 반영: 버전·상점 31종·메인 광고 제거/이번 주 마감·토스트 12/52px·단일 삽화 합성 검사). 결과 `docs/qa_out/part1_v26.json`·`part2_v26.json`·`v24_v26.log`·`v25_v26.log`·`v26_v26.log`, 스크린샷 `docs/shots/260~264_v26_*.png`.
- 검증표: `/workspace/deliverables/길냥이메이커_v2_6_뮤즈검증표_2026-12-20.md`

## v3.0 (2026-12-20) — 프린세스 메이커식 주간 3칸 스케줄 육성 복구 + 782장 일러스트·17종 미니게임·피드백 5건 총합 통합

방향을 대선님이 원래 원하신 **프린세스 메이커식 주간 스케줄 육성 시뮬레이션**으로 되돌렸습니다. `APP_VERSION = 'v3.0'`.
AP 동네 탐험 중심 루프와 0.75초·2.6초 강제 자동 진행(돌봄 시트 자동 닫힘·사건 결과 자동 넘김)은 폐기하고, 한 주 = **스케줄 3칸 편성 → 실행(슬롯 연출 + 17종 미니게임 + ⚡ 번개 건너뛰기) → 성장(상한 500) → 주간 결산 → 계절 품평회 → 52주 엔딩**으로 흐릅니다. 동네 지도 탐험은 「동네로 나가기 (AP N)」 보조 탐험으로 남겨 두었습니다.

### 1) 새 모듈 (`js/core/pm_schedule_loop.js` · `js/core/v3_bridge_and_polish.js` · `js/ui/schedule_ui.js`)
- **알밤2호(@albam2ho9) 비서 `pm_schedule_loop.js`** → v2_rebuild 실제 키로 적용:
  - `SCHEDULE_ACTIVITIES` 5대 활동 — 사냥/먹이수급(야생·호기심·사료/배부름) · 영역순찰/다툼(야생·순응) · 동네인사/알바(유대·순응·엽전) · 훈련/그루밍(순응·호기심·청결·기분) · 휴식/산책(유대·기분·체력).
  - `MINIGAME_UNLOCK_TABLE` 17종 = `difficulty_scaling.js` 의 실제 키(pet·feed·hunt·rest·groom·real_hunt·wall·star_walk·mouse_combo·fishing·memory_snack·yarn_roll·sunbeam_spot·firefly_catch·roof_balance·butt_pat·territory_fight), **4주 간격 해금(1·5·9·13·17·21·25·29·33주)** → 1주 3종 · 12주 9종 · 24주 14종 · 36주 17종. 같은 주 3칸은 서로 다른 미니게임으로 배정.
  - **성장 단계** `GROWTH_STAGES`(아기 1~16주 → 청소년 17~34주 → 성체 35~52주) + 12주마다 난이도·보상 한 단계 상승(1주 난이도 1·1.0x → 12주 2·1.25x → 24주 3·1.5x → 36주 4·1.75x).
  - **⚡ 번개 건너뛰기**: 슬롯 인트로에서 바로 건너뛰면 기본 성공 78%(`LIGHTNING_SKIP_RATIO`)로 치환, 미니게임 안 ⚡ 버튼은 최소 등급(아쉬움)으로 마감.
  - `STAT_CAP = 500` 유지 · 사료 0개일 때 스케줄 시트·돌봄 시트·상점에서 엽전으로 즉시 구매·급여(`quickBuyAndFeed` · `careWithInstantBuy` · `feedCatNow`).
- **대선(@daeseon9) 비서 `v3_bridge_and_polish.js`** → v2_rebuild 실제 에셋에 맞춰 적용:
  - `resolveNonRepeatingScene` — 한 회차 고정 품종(`state.breed`)만 사용, 실제 배경(`assets/art/bg/bg_*.webp`)과 6컷 스프라이트 중 **직전 3턴과 같은 배경·포즈 금지**(`recentVisualKeys` 최근 3턴).
  - `SEASON_CONTESTS` 봄·여름·가을·겨울 품평회(12·24·36·48주 결산) — `evaluateContest()` 점수(체력 ×3 가중)·금상/은상/참가상·엽전 보상(20/12/6)·금상 칭호.
  - `installUnifiedCloseUI()` — 문서 전체 MutationObserver 로 **모든 모달·상점·도감·팝업 닫기(✕)를 우상단 12px·40px 원형 버튼 하나로 통일**(테두리 보정 포함, 중복 ✕ 제거).
  - `createAudioBridge()`(계절 BGM 장면 6 · 고양이 음성 7종) · `polishText()`(개발용 ID 노출 0) · `unlockAlbumAndOpen()`.
- **`js/ui/schedule_ui.js`** — 「📅 이번 주 스케줄」 시트(3칸 편성·활동 변경·해금 목록·사료 즉시 구매·실행/바로 주 마감) · 슬롯 인트로(배경+내 고양이+예상 성장) · 슬롯 결과 · 계절 품평회 모달. **자동 진행 타이머 0**(모든 전환은 명시적 터치).

### 2) 엔진·화면 통합
- `engine.js` — `scheduleInfo()` · `setScheduleSlot()` · `applyScheduleSlot()`(활동 성장은 `_applyStatDelta` → 상한 500·체력 100 자동 클램프, 엽전·사료·기분·생활 수치 반영) · `quickBuyAndFeed()` · `pendingContestResult()`/`dismissPendingContest()`. `settleWeek()` 가 스케줄 3칸 요약·다음 주 새 미니게임 해금·계절 품평회(보상은 결산 `coinLedger.contest` 에 포함)를 돌려준다.
- `store.js` — `scheduleSlots`(기본 사냥·훈련·휴식) · `scheduleExecuted` · `scheduleLog` · `contestHistory` · `pendingContest` · `recentVisualKeys` (옛 세이브 호환 보정).
- `home.js` — 메인 1터치 버튼 **📅 이번 주 스케줄 · 🎮 미니게임 · 🥣 돌봄 · 📸 추억 앨범 · ☰ 메뉴 + 동네로 나가기(보조) · ⏭ 이번 주 마감 + HUD 토글 = 8개(≤10)**.
- `minigame.js` — `openMinigame(shell, game, { difficulty, continueLabel, onFinished, afterMinigame })` Promise 규격. 스케줄 실행 중에는 결과 카드에 미니게임 보상 + **스케줄 보상 칩**을 함께 보여 주고 「다음 일정/주간 결산」 버튼으로 이어진다.
- `album.js` — 새 앨범 포커스: 「📷 방금 얻은 새 사진」 배너 + 가장 최근 해금 카드로 즉시 스크롤(`data-newest-focus`, `.is-new-focus`, 스크린 #screen scrollTop 실측).
- `settle.js` — 주간 정산에 「📅 이번 주 스케줄 결산」 3칸 결과 · 새 미니게임 해금 · 계절 품평회 한 줄, `coinLedger.contest` 포함 ledger 표시.
- `story_flow.js` — 계절 품평회 모달을 결산 후 대기열에 추가. `event_card.js`·`care_sheet_ui.js` 의 2.6초·0.75초 강제 자동 진행 제거.
- `boot.js` — 부팅 시 `installUnifiedCloseUI()` · `version.js` `APP_VERSION = 'v3.0'` · `difficulty_scaling.js` 난이도 구간 [1,12,24,36]·배율 1.0/1.25/1.5/1.75.

### QA · 검증
- 신규 `tools/qa_v2_v30.py` (**ALL PASS**, 실패 0): 모듈(17종 키 매핑·4주 간격·난이도/보상·성장 단계·직전 3턴 반복 금지·사료 0 즉시 구매) · 1주차 아지트 풀화면(390×844·클릭 8≤10) · 3칸 편성/변경/해금 목록(3/17→14/17) · 실행(⚡ 건너뛰기 2칸 + 미니게임 1칸 실행 후 내부 ⚡) → 성장(야생 +13·호기심 +11·유대 +16 등) → 주간 결산(스케줄 3칸 행·ledger ok) · 1/12/24주차 해금 3→9→14·난이도 1→2→3·보상 1.0x→1.25x→1.5x · 새 앨범 포커스 배너+스크롤(`bond20` inView·scrollTop 5845) · 계절 품평회(12주 봄꽃 골목 품평회 · 은상 462점 · ledger contest ok) · 닫기 ✕ 5종 패널 전부 12px/40px 단일 버튼 · 삼색이 시작 → 방석(65엽전) 구매 후 품종 고정(새로고침 후에도 calico) → 52주 3경로 엔딩(따뜻한 이불·편의점 단골 스타·골목의 왕) · 콘솔 0·예외 0·4xx 0.
- 결과 `deliverables/길냥이메이커_v3_검증_2026-12-20/qa_v30_result.json`, 핵심 스크린샷 같은 폴더 `01_아지트_스케줄버튼` ~ `10_엔딩_골목의왕`.
- `verify_live_v2.py` 라이브 검증 통과(§배포 로그) · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).

## v3.1 (2026-12-20) — 번개 35% · 순응↔야생 시소 · 52주 성장 페이스 · 엽전 60~100 · 강제 서사 3주 간격 가드 · 프리셋/직전 주 기억

v3.0 스케줄 육성의 밸런스 긴장감을 되살렸습니다. `APP_VERSION = 'v3.1'`.
두 피클 비서의 v3.1 모듈 원문(알밤2호 `pm_balance_v31.js` · 대선 `economy_and_pacing_v31.js`)을 v2_rebuild 실제 스탯 키(`wild`·`obedience`·`curiosity`·`bond`·`stamina`·`mood`)와 스케줄 키 5종에 맞춰 통합했습니다.

### 1) 새 모듈
- **`js/core/pm_balance_v31.js`** (알밤2호 비서 `pm_balance_v31.js` → v2 키 매핑)
  - **⚡ 번개 건너뛰기 35%**: `LIGHTNING_SKIP_RATIO = 0.35` · 직접 플레이 `DIRECT_PLAY_MIN/MAX = 1.0/1.3` — `resolvePlayRewardRatio({ grade })` 대성공 1.30 · 성공 1.15 · 아쉬움 1.00 · 건너뛰기 0.35.
  - **순응 ↔ 야생 시소**: `BALANCE_ACTIVITIES_V31` — 사냥/먹이수급(야생↑·순응↓·호기심 소폭·사료+1) · 영역순찰/다툼(야생↑↑·순응↓·영역 1주) · 훈련/그루밍(순응↑·야생↓) · 동네인사/알바(순응↑·유대↑·엽전 6~8) · 휴식/산책(체력·기분 회복 · 유대 소폭). **음수 트레이드오프는 보상 배율을 곱하지 않아 건너뛰기로 페널티를 피할 수 없습니다.**
  - **52주 성장 페이스**: `PACE_SCALE_BY_STAGE` 아기 0.40(1~16주) → 청소년 0.44(17~34주) → 성체 0.48(35~52주). 미니게임 스탯 보상에도 같은 페이스(`V31_MINIGAME_PACE_FACTOR = 0.14` × 단계 페이스)를 적용해 12주차 특화 스탯 120~170 · 52주차 350~450에 맞췄습니다. 직접 성공은 최소 +1, ⚡ 건너뛰기(0.35×)는 반올림 결과가 0이면 스탯을 주지 않습니다.
  - **프리셋 3종 & 직전 주 기억**: `SCHEDULE_PRESETS_V31`(`야생 사냥형`·`순응 집냥이형`·`균형형`) · `rememberLastWeekSchedule`(주간 결산 때 저장·localStorage 백업) · `restoreLastWeekSchedule`(직전 주 유지) · `applySchedulePreset` · `matchPresetOf` · `mountPresetAndMemoryBar` · 새 회차 시작 시 `clearLastWeekScheduleMemory`.
- **`js/core/economy_and_pacing_v31.js`** (대선 비서 `economy_and_pacing_v31.js` → v2 스케줄 키·상태 매핑)
  - **엽전 수입 테이블** `SCHEDULE_COIN_TABLE`: 동네인사/알바 6~8엽전(핵심 수입원) · 사냥/영역순찰 2 · 훈련/그루밍 0~1 · 휴식 0. 직접 플레이는 테이블 값, ⚡ 건너뛰기는 그 35%. `rollScheduleCoins()`.
  - **주간 유지비** `calcWeeklyUpkeep()`: 주간 사료·돌봄비 5(≤12주)/6(≤30주)/7(>30주) · 겨울 +1 · 영역 확보 −1 · 보유 엽전 60/70/80/90/100/110/120/130/140 이상일 때 소모품 자동 보충 +1~+18 · 4주마다 소모품 순환 −8 · 사료 재고가 있으면 1개를 주간 급여로 쓰고 −4(`foodStockDiscount`). `maxCoinCap = 150`.
  - **주간 정산** `applyWeeklyEconomySettlement()`: 유지비·소모품 차감 + 유지비에 포함된 주간 사료 급여(배부름 +22)와 돌봄(청결 +18). 엔진은 슬롯 엽전이 이미 들어오므로 `deductOnly` 모드로 차감만 하고 원장(`coinLedger.upkeep`)에 남깁니다.
  - **강제 서사 3주 간격 가드** `PACING_CONFIG`: `minGapWeeks: 3` · `firstEventMinWeek: 3` · `windowWeeks: 12` · `maxEventsInWindow: 4`. `canTriggerForcedStory()` / `recordForcedStoryWeek()` 로 게임의 강제 서사(연속 서사) 트리거를 제어하고, `MEANINGFUL_FORCED_STORIES` 4종(비 오는 골목의 갈림길·할머니 댁의 작은 보자기·수의사 선생님의 골목 방문·소문난 생선가게의 스카우트) · `rollForcedStory` · `resolveForcedStoryChoice` · `pickV31ForcedStory` · `simulateEconomyCheck` 를 함께 제공합니다.
- **`js/core/pm_schedule_loop.js`**: `SCHEDULE_ACTIVITIES` 의 수치 원본을 `BALANCE_ACTIVITIES_V31` 로 교체, `scoreRatioOfGrade`·`skipMinigameWithLightning`·`computeActivityGrowth` 가 v3.1 배율/페이스를 사용.

### 2) 엔진·화면 통합
- `engine.js` — `applyScheduleSlot()`: v3.1 최종 델타를 `_applyV31StatDelta()` 로 상한(500·체력 100)과 함께 직접 반영(퀘스트 `gain.*` 누적 포함), 영역 주수(`territoryWeeks`) 기록. `finishMinigame()`: 미니게임 스탯에도 52주 페이스·번개 35% 적용. `settleWeek()`: 지난주 3칸 자동 기억 + 주간 유지비 정산(`coinLedger.upkeep` · `capCut` · `feedRecover` · `cleanRecover`). `beginWeek()`: 강제 서사 최소 3주 간격 가드 + `_pickV31ChainStep()`(이어 가는 연속 서사·깊은 장 우선으로 52주 안에 4장 연속 서사 완결 — 민지 집 초대 엔딩 유지).
- `coin_economy_rebalance.js` — v3.1: `weeklyBaseAllowance` 2→0(골목의 인심 고정 수입 폐지, 수입은 스케줄 중심) · `minigameCoinScale` 0.25→0.06.
- `store.js` — `lastScheduleSlots` · `activePreset` · `pacing`.
- `schedule_ui.js` — 스케줄 시트 상단 **원탭 프리셋 바**(야생 사냥형/순응 집냥이형/균형형/직전 주 유지) + 「지난주 편성」 표시, 예상 성장 줄에 음수 트레이드오프(순응 -1 등) 표시, 결과 칩 `down` 스타일, 건너뛰기 35% 표기.
- `minigame.js` — 번개 건너뛰기 시 `skippedWithLightning: true` 전달(미니게임 보상도 35% · 문구 「보상 35%」).
- `settle.js` — 엽전 원장에 주간 유지비(−) 포함(`ledgerOk` 공식 갱신) + 「🏠 주간 사료·돌봄비 … — 주간 사료 급여로 배부름 +N」 줄.
- `version.js` — `APP_VERSION = 'v3.1'`.

### 3) QA 실측 (390×844 · 시드 12345 고정)
- 신규 `tools/qa_v2_v31.py` (**ALL PASS**, 실패 0 · 콘솔 0 · 예외 0 · 4xx/5xx 0): 모듈(번개 35% vs 직접 100~130% · 시소 · 52주 페이스 · 프리셋/직전 주 기억 · 엽전 테이블/유지비 · 3주 간격 가드) · 1주차 아지트(클릭 8≤10) · 스케줄 시트 프리셋 4버튼 원탭 3종 동작 · 실행(⚡ 35% 결과 칩) · 결산(유지비·ledgerOk=1) · 다음 주 「지난주 편성」 표시 + 프리셋→「직전 주 유지」 원탭 복원 · 12/24주차 해금·난이도 · 품평회 · 닫기 버튼 통일 · 품종 고정 · 엔딩 화면(`v3.1`) · **12주·52주 3루트 시뮬레이션**.
- **12주 3루트**: 야생 사냥형 야생 **145**·순응 41 / 순응 집냥이형 순응 **151**·유대 **129**·야생 60 / 균형형 순응 139·야생 82·유대 117 — 시소 분화 확인(야생 차 84 · 순응 차 110), 유대 500 포화 0. 12주차 엽전 **67 / 72 / 92** (목표 60~100). 강제 서사 **[3,6,9,12] = 4회**.
- **52주 3루트**: 야생 사냥형 야생 **436** → 엔딩 **골목의 왕** · 엽전 79 / 순응 집냥이형 순응 **439**·유대 **429** → 엔딩 **따뜻한 이불** · 엽전 69 / 균형형 순응 379·유대 377 → 따뜻한 이불 · 엽전 93. 강제 서사 16회(52주, 간격 ≥3주).
- **번개 35% vs 직접(같은 상태·활동, 1주차)**: 사냥 직접 성공 야생+1·호기심+1 → 건너뛰기 0·0(순응 −1 페널티는 유지), 사료 1→0, 엽전 2→1 / 동네인사 직접 유대+2·엽전 7 → 건너뛰기 유대+1·엽전 2 / 훈련 직접 순응+2 → 1 / 영역순찰 야생+2 → 1 / 휴식 체력+6 → 2.
- **엔진 레벨(미니게임 「사냥 연습」 성공 직접 vs ⚡ 건너뛰기, 같은 상태)**: 1주차 미니게임 스탯 직접 야생+1·호기심+1 → 건너뛰기 0·0 · 슬롯 보상 야생+1 → 0 · 엽전 2 → 1 / 40주차 슬롯 보상 야생+2 → +1 (배율 1.15x vs 0.35x).
- 결과 `deliverables/길냥이메이커_v3_1_검증_2026-12-20/qa_v31_result.json` · 스크린샷 `01`~`12`(프리셋 원탭 · 직전 주 기억 복원 포함).
- 참고: `qa_v2_v30.py`(v3.0 고정 기대값)는 버전·번개 0.78·구 simulate 기반 엔딩 검사에서 의도적으로 실패하며 `qa_v2_v31.py` 로 대체합니다.

## v3.2 (2026-12-20) — 1~4주 무수치 심쿵 아기 시절(1주 눈감음 → 2주 첫 개안) + 5주차 프메 육성 통일 + 아지트 고양이 정지·축소·소품 배치

1~4주차는 숫자 없는 **심쿵 아기 시절**로, 5주차부터 본격적인 프린세스 메이커식 스케줄 육성이 시작됩니다. `APP_VERSION = 'v3.2'`.
두 피클 비서의 v3.2 모듈 원문(알밤2호 `baby_prologue_loop.js` · 대선 `baby_milestone_and_ui_v32.js`)을 v2_rebuild 실제 스탯 키(`obedience`·`wild`·`curiosity`·`bond`·`stamina`·`mood`, 성장 4종 500 스케일)와 화면 구조에 맞춰 통합했습니다.

### 1) 새 모듈
- **`js/core/baby_prologue_loop.js`** (알밤2호 비서 `baby_prologue_loop.js` → v2 키 매핑)
  - `isBabyPrologueWeek(week)`(week ≤ 4) · `ensureBabyPrologueState`(`babyCareCounts {feed, touch, sleep}` · `babyActionsThisWeek` · `eyesClosed` · `milestones`) · `getVisibleUiConfig`(1~4주 무수치 · 5주차~ `📅 이번 주 스케줄` 단일 · `showDuplicateMinigameButton: false`).
  - `performBabyCareAction(state, 'feed'|'touch'|'sleep')`: 1주 3회 돌봄 → 자동 주간 전환(`advanceBabyWeek`) · 1주차 `eyesClosed: true` → 2주차 진입 시 첫 개안 마일스톤(`first_eye_open`, `storyFlags.babyFirstEyeOpen`) · 4→5주차 `graduateBabyToJuvenile(state)`.
  - **돌봄 성향 → 5주차 첫 스탯·기질**(`computeBabyInitialStats` · `resolveBabyTemperament`): 만지기 우세 → **애교쟁이**(순응·유대) / 먹기 우세 → **씩씩이**(야생·체력) / 자기 우세 → **총명이**(호기심·기분). 성장 4종은 500 스케일(66~190대), 체력·기분은 0~100.
- **`js/core/baby_milestone_and_ui_v32.js`** (대선 비서 `baby_milestone_and_ui_v32.js` → v2_rebuild 스프라이트·앨범·품종 고정에 맞춰 적용)
  - `applyBabyPhaseUiGuard` — `data-baby-phase="true"` 로 상단 숫자·난이도·보상·엽전 배지·복잡 메뉴·일반 독을 숨기고 **`1주 · 봄 · 아기 시절`** 감성 한 줄만 표시(5주차 진입 시 자동 해제).
  - `drawBabyEyesClosedOverlay` — 1주차 눈 감은 아기: 수채화 스프라이트(happy)의 실제 눈 위치(높이 23.4%·좌우 ±14.5%)에 맞춘 감은 눈 호 · 볼 홍조 · `꼬물… 💤` 숨결 연출.
  - `OPEN_EYES_CUTSCENE` / `triggerOpenEyesCutsceneIfNeeded` — 2주차 첫 눈뜸 심쿵 모달("드디어 두 눈을 떴어요! … 세상에 처음 본 건 당신이에요.") + 전용 앨범 카드 `album_first_eye_open`(「세상에 처음 본 당신」) 해금. 컷신 그림은 내 품종의 눈 뜬 아기 스프라이트.
  - `babyCareQuote` — 먹기(우유 핥기)·만지기(손가락 쭙쩝이)·자기(포대기 낮잠) 감성 대사 + 아기 고양이 음성(`kitten_mew`).
  - `renderWeek5GraduationModal` — 5주차 성장 전환 축하 리포트: 가장 많이 해준 돌봄 요약 · 결정된 기질 · 첫 육성 스탯 6종(순응·야생·호기심·유대감·체력·기분) 공개.
- **`js/ui/baby_mode_ui.js`** — 위 모달들을 shell·`assetUrl`·`playCatVoice` 와 연결하고 Promise 로 감싼 UI 다리(`showOpenEyesCutscene` · `showWeek5GraduationModal`).

### 2) 엔진·화면 통합
- `engine.js` — `isBabyPrologue()` · `babyVisibleUi()` · `babyInfo()` · `babyCare(actionId)` 추가. 1~4주차 `beginWeek()` 는 특보·축제·연속 서사·전설 조우·강제 컷신을 열지 않고(1주차 첫 만남 컷신만), 주간 전환은 `babyCare()` 가 전담(생활 게이지 보듬기 → 3회째 전환 → 앨범 판정 → 다음 주 `beginWeek()`). `settleWeek()` 로 5주차를 넘기는 예외 경로도 졸업 처리. 옛 v3.1 세이브(5주차 이후)는 졸업 완료로 간주.
- `home.js` — 1~4주차: 상단 `baby-phase-hud-line` 한 줄 + 아기 독 4버튼(`🍼 먹기` · `✋ 만지기` · `😴 자기` · `📸 추억 앨범`) + `이번 주 돌봄 ♥♥♡` 하트 3칸. 고양이 톡 = 만지기. 5주차~: **`🎮 미니게임` 중복 버튼 제거**, `📅 이번 주 스케줄`(전폭) · `🥣 돌봄` · `📸 추억 앨범` · `☰ 메뉴` + 동네/마감(HUD 토글 포함 8클릭 이하).
- `menu_drawer_ui.js` — ☰ 메뉴 '수집' 그룹에 **`🎮 연습 미니게임`**(`practice_minigames`) 추가 → `openMinigamePicker`(총 21항목).
- `story_flow.js` · `boot.js` — 2주차 첫 개안 컷신 · 5주차 성장 리포트 모달을 1회만 순서대로 처리(부팅 재개 포함). 1~4주차에는 기존 튜토리얼을 띄우지 않음.
- `shell.js` — 아지트 밖 화면(추억 앨범 등)의 상단 HUD 도 1~4주차에는 `2주 · 봄 · 아기 시절` 한 줄만(엽전·AP 숫자 없음).
- `data/album_catalog.js` — `album_first_eye_open` 카드 추가(총 73장, `cond.flag: babyFirstEyeOpen`). `ui/album.js` — 이 카드는 내 품종의 눈 뜬 아기 스프라이트로 그림.
- **아지트 무대(`js/stage/azit_stage.js`) — 대선님 추가 지시**
  - **억지 움직임 제거**: 자율 배회·걸음 바운스·점프·스쿼시·좌우 반전·둥둥 탭 홉을 없애고 고양이는 중앙 바닥(195, worldH×0.70)에 **차분히 앉아 있음**. 아주 미세한 호흡(±0.9%)과 눈 깜빡임만 유지. 소품·바닥 터치 시 고양이는 움직이지 않고 소품만 잠깐 흔들리며 반응.
  - **크기 20% 축소**: `CAT_SCALE = 0.80` — 고양이 배율 `entityScale 1.22 × 0.80 = 0.976`(그려지는 높이 97.6→78.1px, 너비 51.4→41.1px). 소품 배율은 1.22 유지.
  - **소품 5종 한 줄 배치·겹침 0**: 나무 전망대(44) · 강아지풀 낚싯대(138) · 밥그릇(134, 앞줄) · 방석(226, 앞줄) · 스크래처(340) — 고양이 양옆으로 겹침 없이 시원하게 보임(월드 px 경계 겹침 0 실측).
  - **아기 시절 컷**: 1주차 `happy`(감은 눈) + 오버레이 → 2~4주차 `hungry`(눈을 반짝 뜬 아기) 고정. 1주차 eye-blush·꼬물 표시는 스프라이트 실제 눈 위치에 정렬.
- `version.js` — `APP_VERSION = 'v3.2'`.

### 3) QA 실측 (390×844)
- 신규 `tools/qa_v2_v32.py` (**ALL PASS** · 콘솔 0 · 예외 0 · 4xx/5xx 0):
  - **1주차**: 상단 `1주 · 봄 · 아기 시절` 한 줄(문자 그대로 숫자 0 · HUD 토글/상세/조건 배지 숨김) · 버튼 4개(`🍼 먹기·✋ 만지기·😴 자기·📸 추억 앨범`) · 스케줄/미니게임/메뉴/돌봄/동네/마감 없음 · `data-eyes-closed=true` · 고양이 (195,591) idle 고정 · 호흡 살아 있음 · 스탯 무변화(70/70/80/60/82).
  - **2주차 첫 개안**: 1주차 3회(만지기·먹기·자기) → 주 2 전환 + 모달 제목 `드디어 두 눈을 떴어요!` · 문구 `세상에 처음 본 건 당신이에요` · 아트 로드 · `album_first_eye_open` 해금 → 닫으면 눈 뜬 아기(`hungry` 컷) · `2주 · 봄 · 아기 시절` · 모달 1회만.
  - **성향 분기(5주차)**: 만지기 위주(8·2·2) → **애교쟁이** 순응 **154** · 야생 87 · 호기심 106 · 유대감 **162** · 체력 77 · 기분 80 / 먹기 위주(8·2·2) → **씩씩이** 순응 98 · 야생 **156** · 호기심 101 · 유대감 99 · 체력 **90** · 기분 76 / 자기 위주(2·2·8, 모듈) → **총명이** 호기심 160 · 기분 88. 차이(먹기−만지기): 순응 −56 · 야생 +69 · 유대 −63 · 체력 +13.
  - **5주차 메인**: `data-baby-phase=false` · 스탯 HUD 복귀 · `📅 이번 주 스케줄`(전폭 · schedule-row 자식 1) · `🎮 미니게임` 버튼 DOM 자체 없음 · `🥣 돌봄`·`📸 추억 앨범`·`☰ 메뉴`·동네/마감 · 클릭 7≤10 · 품종 고정 · 겹침 0.
  - **☰ 메뉴 21항목** 안 `🎮 연습 미니게임` → 손맛 놀이 17종 시트 · **5주차 3칸 ⚡ 건너뛰기 → 주간 정산 → 6주차** PM 루프 계속.
  - **아지트 실측**: 고양이 배율 0.976(기존의 80%) · 크기 41.1×78.1px · 소품 5종 경계 겹침 0 · 화면 이탈 0 · 1.15초 동안 x·y 변화 0.
- 결과 `deliverables/길냥이메이커_v3_2_검증_2026-12-20/qa_v32_result.json` · 스크린샷: `01_1주차_아지트` · `02_2주차_첫개안_컷신` · `03_2주차_첫개안후_아지트` · `03b_2주차_첫눈맞춤_앨범카드` · `A_04_5주차_성장리포트_모달` · `05_5주차_메인아지트` · `06_5주차_메뉴드로어_연습미니게임` · `07_5주차_주간정산` · `08_삼색이_1주차_아기` · `B_04_5주차_성장리포트_모달(먹기 위주)`.
- `verify_live_v2.py` — v3.2 라이브 동선(아기 4주 → 5주차)으로 갱신 · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).
- 참고: `qa_v2_v31.py`(v3.1 고정 기대값)는 1주차 아지트가 v3.2 아기 시절로 바뀌어 의도적으로 실패하며 `qa_v2_v32.py` 로 대체합니다.

---

## v3.2.1 (2026-12-20) — 1~4주차 아기 미니게임 4종(우유·쭙쭙이·재우기·형제놀이) 실연동 + 무수치 감성 결과창

1~4주차 아기 돌봄 버튼이 말풍선만 띄우고 끝나던 문제를 고쳐, 누르면 **실제 아기 미니게임**(Canvas)이 열리고 완료하면 **무수치 감성 결과창(하트 연출 + 감성 한 줄)**을 띄운 뒤 하트 1칸이 채워지도록 했습니다. `APP_VERSION = 'v3.2.1'`.
두 피클 비서의 모듈 원문(알밤2호 `baby_minigames_v32.js` · 대선 `baby_minigame_bridge_v32.js`)을 v2_rebuild 실제 상태 키(`babyCareCounts` feed/touch/sleep · `week` · `eyesClosed` · `engine.babyCare`)와 에셋·fx 키트에 맞춰 통합했습니다.

### 1) 아기 미니게임 4종 — `js/minigames/baby_minigames_v32.js`
- **`🍼 우유 먹이기` (`mountBabyFeedMinigame`)** — 한지 수채화 배경 위 내 품종 아기 고양이(1주차 눈 감음 오버레이 / 2~4주차 눈 뜬 아기)에게 젖병을 물리는 5모금 타이밍 게임. 우유방울 바늘이 가운데 분홍 영역(24~76%)에 올 때 쭙쭙! 성공 시 젖병이 입가로 쏙 들어오고 하트·"쭙쭙!" 파티클 + `kitten_mew` 음성.
- **`✋ 쭙쭙이·쓰다듬기` (`mountBabyTouchMinigame`)** — 7.5초 안에 Canvas를 문지르거나 톡톡 터치해 온기 100% 채우기. 손길마다 분홍 글로우·하트·음표·"♪♡"가 피어오르고 `purr`/`kitten_mew` 음성. 온기 게이지 바.
- **`😴 토닥토닥 재우기` (`mountBabySleepMinigame`)** — 밤하늘 한지 배경(초승달·별·Zzz)과 달빛 고리. 약 0.78초 박자에 맞춰 6회 토닥이기(판정 ±430ms). 토닥일 때마다 아기가 꿀렁·별 파티클·"토닥♥" 연출 + `purr` 음성.
- **`🐾 형제들이랑 놀기` (`mountSiblingPlayMinigame`)** — **2주차 첫 개안 이후(2~4주차) 해금**. 종이상자 앞에서 수채화 아기 형제 3마리(치즈·고등어·삼색)가 꼬물거리다 💫 반짝일 때 톡톡 건드려 함께 놀기(10초·목표 8회). 내 아기 고양이도 맨 앞에서 함께 어울림.
- 공통: `minigame_fx_kit.js`의 `drawHanjiBackdrop`·`createFxController`(버스트·플로팅 텍스트·흔들림)·`loadBreedSprite`/`drawBreedSprite`(내 품종 수채화 아기 고양이) + `cat_voices.js`(아기 고양이 음성) 연동. `ctx.done({ minigameId, careKey, grade, score, maxScore, careWeight })` 규격.
- **성적 가중치**: `BABY_CARE_GRADE_WEIGHTS` — 대성공(`great`) **1.5** / 성공(`good`) **1.0** / 아쉬움(`miss`) **0.7**. `applyBabyMinigameOutcome(state, minigameId, outcome)`이 `babyCareCounts`에 누적하며, `sibling_play`는 `touch 70% + sleep 30%`로 분산 누적하고 `state.siblingPlayCount`를 올립니다.
- `getAvailableBabyMinigames(week, eyesClosed)` — 1주차 눈 감은 시기에는 `sibling_play` 제외(3종), 2~4주차 개안 후 4종.

### 2) 브리지 — `js/ui/baby_minigame_bridge_v32.js`
- **버튼 스펙 `getBabyAzitButtonSpecs(week)`**
  - 1주차: `🍼 우유 먹이기` · `✋ 쭙쭙이·쓰다듬기` · `😴 토닥토닥 재우기` · `📸 추억 앨범`
  - 2~4주차: 위 3종 + **`🐾 형제들이랑 놀기`** + `📸 추억 앨범` (홈 하단 독은 2~4주차 4버튼 2×2 그리드 + 앨범 전폭)
- **실행기 `launchBabyCareMinigame`** — 버튼 클릭 시 오버레이(`.v321-overlay[data-v321-minigame]`) 안에 실제 미니게임을 마운트하고 진행 바를 갱신. 완료 시 대성공/성공/아쉬움을 기록하고 감성 결과창을 띄웁니다. 닫기(✕)로 중도 취소하면 카운트되지 않습니다.
- **무수치 감성 결과창 `renderBabyMinigameResultModal`** — 스탯·엽전·숫자를 일절 표시하지 않고, 내 품종 아기 고양이 그림 + 감성 한 줄(예: "배불리 우유를 쭙쭙 마셨어요!", "형제들이랑 신나게 뒹굴었어요!") + 하트 연출(♥♥♥ · 떠오르는 하트 5개)만 보여 줍니다.
- `applyBabyCareCompletion` — 원문 규격의 독립 완료 반영 헬퍼(홈에서는 `engine.babyCare`가 단일 원본).
- 홈 `onBabyCare()` (buttons·고양이 터치 모두) → 미니게임 열기 → 완료 시 `engine.babyCare(actionId, { grade, careWeight, minigameId })` → `babyCareCounts` 가중치 반영 · 하트 1칸 → 결과창 닫으면 3회째에 2주차 첫 개안 모달(또는 5주차 성장 리포트)로 이어짐.

### 3) 코어 변경
- `baby_prologue_loop.js` — `BABY_MAIN_ACTIONS` 새 라벨 + `sibling_play`(unlockWeek 2) · `getBabyMainActions(week)` · `performBabyCareAction(state, actionType, { careWeight, grade, countsApplied })` (가중치 누적 · `sibling_play` 지원 · 3회째 주간 전환/첫 개안/5주차 졸업).
- `engine.js` — `babyCare(actionId, opts)` 가 `applyBabyMinigameOutcome`으로 성적 가중치를 반영하고 `sibling_play`(2주차~, touch 70%+sleep 30%, 기분·건강 보듬기)를 처리. 결과에 `grade`·`careWeight`·`appliedWeights`·`minigameId`를 담아 반환.
- `baby_milestone_and_ui_v32.js` — `BABY_CARE_ACTIONS.play`(형제들이랑 놀기 대사) + `CARE_KEY_TO_ACTION` 매핑.
- `home.js` — 아기 독을 브리지 스펙으로 동적 렌더(주차별 버튼) · `injectBabyMinigameStyles` · `onBabyCare` 미니게임 실행·커밋·결과창 후 주간 전환 처리.
- `css/style.css` — 1주차 3버튼 라벨 줄바꿈 · 2~4주차 4버튼 2×2 그리드.
- `version.js` — `APP_VERSION = 'v3.2.1'`.

### 4) QA 실측 (390×844)
- 신규 `tools/qa_v2_v32.py` (**ALL PASS** · 실패 0 · 콘솔 0 · 예외 0 · 4xx/5xx 0):
  - **모듈**: `v3.2.1` · 가중치 `great 1.5 / good 1.0 / miss 0.7` · `applyBabyMinigameOutcome`(형제놀이 great → touch 1.05 + sleep 0.45 · siblingPlayCount 1) · 1주차 형제놀이 잠금/2주차 해금 · 브리지 버튼 스펙(1주 4개 · 2~4주 5개) · 감성 문구 풀.
  - **1주차**: `🍼 우유 먹이기`·`✋ 쭙쭙이·쓰다듬기`·`😴 토닥토닥 재우기` 버튼 클릭 → 각 미니게임 오버레이(Canvas 330×275 · 품종 수채화 스프라이트 로드 · 한지 배경/파티클 렌더 확인) → 대성공 플레이 → **무수치 감성 결과창(숫자 0 · 스탯/엽전 문구 0 · 하트 연출 · 품종 그림)** → 하트 1칸(`1.5` 가중치) → 3회 완료 시 **2주차 첫 개안 모달**.
  - **2주차**: `🐾 형제들이랑 놀기` 버튼 신규 노출 → 실제 Canvas 플레이·대성공 → 무수치 결과창 → 하트 1칸 · `babyCareCounts` `{feed:1.5, touch:2.55, sleep:1.95}` · `siblingPlayCount 1` · 주차 유지.
  - **성향 분기(5주차)**: 모든 미니게임 대성공(1.5배) 기준 — 만지기 위주(12·3·3) → **애교쟁이** 순응 **154** · 야생 87 · 호기심 106 · 유대감 **162** · 체력 77 · 기분 80 / 먹기 위주(3·12·3) → **씩씩이** 순응 98 · 야생 **156** · 호기심 101 · 유대감 99 · 체력 **90** · 기분 76 (v3.2 8·2·2 비율과 동일 결과).
  - **5주차 이후 PM 회귀**: 📅 이번 주 스케줄 단일 · 🎮 미니게임 중복 없음 · ☰ 메뉴 21항목 · 3칸 ⚡ 건너뛰기 → 주간 정산 → 6주차.
- 결과 `deliverables/길냥이메이커_v3_2_1_검증_2026-12-20/qa_v32_result.json` · 스크린샷: `A_아기우유_플레이중`·`A_아기우유_결과창` · `A_아기쭙쭙_플레이중`·`A_아기쭙쭙_결과창` · `A_아기재우기_플레이중`·`A_아기재우기_결과창` · `C_아기형제_플레이중`·`C_아기형제_결과창` · `03_2주차_첫개안후_아지트` · `C_2주차_형제버튼_아지트` · `01_1주차_아지트` · `A_04_5주차_성장리포트_모달` · `B_04_5주차_성장리포트_모달(먹기 위주)`.
- `verify_live_v2.py` — v3.2.1 라이브 동선(고양이 터치 → 쭙쭙이 미니게임 · 주차별 3종 미니게임 + 2주차 형제놀이 실플레이 → 5주차 성장 리포트)으로 갱신 · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).

---

## v3.3 (2026-12-20) — 생활수치 포화해소 · 같은 돌봄 제한 · 사건 상한/전설 +50 · 장부/표시 일치 · 아기 건너뛰기

5주차 이후 배부름·청결·건강·체력이 100에 붙어 있던 포화를 풀고, 1~4주차 같은 돌봄 반복 제한·아기 미니게임 번개 건너뛰기·사건 보상 상한·전설 조우 +50/-20·결산 장부/성장 단계 표시 일치·강제 서사 닫기 재노출 방지를 통합했습니다. `APP_VERSION = 'v3.3'`.

### 1) 새 모듈
- **`js/core/v33_life_stat_balance.js`** (알밤2호 비서 원문 통합)
  - `WEEKLY_BASE_DRAIN`(-11/-9/-7) · `ACTIVITY_LIFE_DELTAS`(hunt/patrol/train/part_time/rest/walk/care) · `LIFE_SHOP_ITEMS`(dry_kibble·churu_snack·warm_bath_kit·catnip_tonic)
  - `applyWeeklyLifeBalance` (주간 기본 소모 → 결핍 1개당 건강 -6·방치 주 누적 / 양호 시 건강 +3 · 경고·활동 효율 0.7/1.0) · `applyActivityLifeDelta` · `applyLifeRecoveryItem` · `evaluateLifeHealthEndingBranch` · `simulate52WeeksLifeBalance`
  - `BABY_SAME_ACTION_MAX_PER_WEEK = 2` (`canPerformBabyCareAction`/`recordBabyCareAction`/`resetBabyWeeklyCareLimits`) · `triggerHideoutPetReaction`(무제한 대사 4종 · 카운트/시드 미변경)
  - `BABY_SKIP_WEIGHT = 0.5` · `BABY_SKIP_EMOTION_LINES` 4종 · `buildBabySkipOutcome` · `attachBabySkipButton`
- **`js/core/v33_polish_and_ledger_fix.js`** (대선(@daeseon9) 비서 원문 통합)
  - `normalizeEventStatDelta` (일반 사건 양수 +15 상한 · wild↔obedience 동시 상승 차단 · 전설 silver_mane/bella +50/-20)
  - `canOpenForcedNarrative` / `markForcedNarrativeTriggered` / `dismissForcedNarrative` (강제 서사 주 1회·닫기/스킵 재노출 0, `state.v33NarrativeGuard`)
  - `openSingleNewGameConfirm` (확인창 단일 인스턴스) · `settleWeeklyCoinsWithLedger` (항목 합계만으로 엽전 정산 · `ledgerDiff === 0` · 하한 보정 항목)
  - `getGrowthStageByWeek` (1~4 아기 / 5~16 꼬마냥 / 17~34 청소년냥 / 35~52 어른냥) · `syncGrowthStageDisplay` · `sanitizeV33DisplayText` · `scrubDevStringsFromDom`

### 2) 엔진·화면 통합
- `engine.js` — `applyScheduleSlot()` 이 v33 생활 델타(배부름·청결·건강·체력)를 즉시 반영하고 기존 중복 `needsDelta`/`rest stamina` 를 제거. `settleWeek()` 은 5주차 이후 `applyWeeklyLifeBalance`(기본 소모 + 건강 규칙)로 전환, 결산 장부를 `settleWeeklyCoinsWithLedger` 로 100% 일치(상한 150·하한 0 보정도 명시 항목). `resolveEvent()` 는 `_applyEventStatDelta` 로 0.5배 환산 뒤 +15 상한·동시 상승 차단. `babyCare()` 는 같은 돌봄 2회 후 3회째 차단. `dismissChain()`·`skipChain()`·`skipAllWeeklyInterrupts()`·`resolveChain()` 에 서사 가드 연결. 52주 엔딩에서 방치 분기(`neglected_weak_ending`)는 나쁜 엔딩으로 수렴.
- `baby_prologue_loop.js` — `performBabyCareAction` 이 같은 돌봄 주 2회 제한을 검사하고 `recordBabyCareAction` 으로 주간 카운터 갱신, `advanceBabyWeek` 에서 초기화.
- `legendary_encounter_data.js` — 은빛 갈기 '야성의 비기' 야생 +50·순응 -20, 벨라 '예법' 순응 +50·야생 -20 로 데이터·효과 요약·적용·로그 텍스트 전면 수정(기존 +225/-75 제거, 특훈 +15/+15·교감 유대 +50 로 정리).
- `pm_schedule_loop.js` · `store.js` — 성장 단계 라벨을 `아기 / 꼬마냥 / 청소년냥 / 어른냥` 으로 통일(내부 id 호환 유지).
- `baby_minigame_bridge_v32.js` — 4종 아기 미니게임 모달에 `⚡ 건너뛰기` 부착(0.5x 가중치 · `data-skipped="1"` · 무수치 감성 한 줄).
- `home.js` — 1~4주 아지트 고양이 톡톡은 대사 반응만 무제한(미니게임·카운트·시드 제외), 같은 돌봄 2회 후 버튼 잠금(`이번 주 2/2 완료`). `AP` → `행동력`.
- `schedule_ui.js` · `minigame.js` · `settle.js` · `menu_drawer_ui.js` · `iap_shop_ui.js` · `town.js` · `cat_profile_ui.js` · `event_card.js` · `festival.js` · `reset_flows.js` · `onboard.js` · `confirm_reset_ui.js` · `shell.js` — 난이도/보상 배율 문구·집사 응원 준비 중 배지/문구 제거, 결산 장부 렌더를 `ledger.items` 기반으로 통일(5주차 `-45` = 사료·돌봄비 `-19` + 상한 보정 `-26` 로 설명), 강제 연속 서사/축제 X 닫기 소진, 새 시작 확인창을 1회로 통합(보존 수량 숫자 유지), 렌더 후 DOM 개발용 문구 정리.
- `css/style.css` — 같은 돌봄 2/2 잠금 버튼 비활성 스타일.
- `version.js` — `APP_VERSION = 'v3.3'`.

### 3) 52주 수치 곡선 실측 (엔진 `Engine.startNew` · 시드 12345 · 1·5·13·26·39·52주차 시작 시점)
| 루트 | 주차 | 배부름 | 청결 | 건강 | 체력 | 엽전 | 엔딩 |
|---|---|---|---|---|---|---|---|
| balanced | 1 | 78 | 74 | 84 | 82 | 12 | — |
| balanced | 5 | 100 | 82 | 100 | 82 | 12 | — |
| balanced | 13 | 94 | 74 | 100 | 65 | 84 | — |
| balanced | 26 | 90 | 79 | 100 | 64 | 85 | — |
| balanced | 39 | 89 | 74 | 100 | 59 | 88 | — |
| balanced | 52 | 91 | 73 | 100 | 48 | 97 | 따뜻한 이불(happy) |
| neglect | 1 | 78 | 74 | 84 | 82 | 12 | — |
| neglect | 5 | 100 | 82 | 100 | 82 | 12 | — |
| neglect | 13 | 28 | 18 | 10 | 0 | 82 | — |
| neglect | 26 | 22 | 18 | 0 | 0 | 85 | — |
| neglect | 39 | 22 | 18 | 0 | 0 | 102 | — |
| neglect | 52 | 22 | 18 | 0 | 0 | 92 | 차가운 밤(bad_sick) |
| item_assisted | 1 | 78 | 74 | 84 | 82 | 12 | — |
| item_assisted | 5 | 100 | 82 | 100 | 82 | 12 | — |
| item_assisted | 13 | 82 | 82 | 100 | 55 | 88 | — |
| item_assisted | 26 | 100 | 97 | 100 | 80 | 88 | — |
| item_assisted | 39 | 91 | 82 | 100 | 76 | 102 | — |
| item_assisted | 52 | 82 | 97 | 100 | 69 | 92 | 따뜻한 이불(happy) |

- 48주(5~52주) × 3루트 결산 장부 `ledgerDiff === 0` 전부 통과. balanced 전 구간 범위: 배부름 76~97 · 청결 71~84 · 체력 48~79(건강은 결핍 0주로 100 유지). neglect 범위: 배부름 22~91 · 청결 18~67 · 건강 0~100 · 체력 0~59(방치 46주). item_assisted 아이템 사용 100회(말린 사료 32 · 따뜻한 목욕 키트 24 · 캣닙 토닉 44).

### 4) QA 실측 (390×844)
- 신규 `tools/qa_v2_v33.py` **ALL PASS 51/51** (실패 0 · 콘솔 0 · 예외 0 · 4xx/5xx 0):
  - 모듈 상수/순수 함수 · 성장 단계 라벨 · `sanitizeV33DisplayText` · 단일 새 시작 확인창 · `settleWeeklyCoinsWithLedger` · `simulate52WeeksLifeBalance` 엔딩 분기.
  - 1주차 아지트 톡톡 3회 연속 다른 대사(카운트/시드 0 · 미니게임 미오픈) · ⚡ 건너뛰기 버튼 · 0.5x 가중치 · 무수치 결과창(숫자·스탯 0) · 같은 돌봄 2회 후 3회째 잠금/엔진 차단 · 잠금 상태에서도 톡톡 무제한 · 3번째 다른 돌봄 → 2주차 첫 개안.
  - 2~4주 건너뛰기 9회 → 5주차 성장 리포트 · 5주차 아지트/스케줄 모달 `꼬마냥`·`행동력`·생활 수치 미리보기 · 난이도/보상/AP/bond/obedience/깨진 글리프/집사 응원 준비 중 0건 · 메뉴 드로어 21항목 · 연습 미니게임 17종.
  - 5주차 3칸 ⚡ 실행 → 결산 `data-ledger-ok="1"` · `ledgerDiff 0` · 100 포화 해소 · 6주차 복귀. 13주차 아지트/HUD/스케줄 모달 `아기` 0건.
  - 사건 정규화(합성 400/80 → +15·동시 상승 0) · 실제 사건 95개 이벤트 175선택지+7보상 전수 스캔 위반 0 · 전설 은빛 갈기/벨라 +50/-20 실제 적용·모달 표기 · 강제 서사 X 닫기/건너뛰기 재노출 0 · 새 시작 확인창 1회(확인 후 온보딩 바로 시작).
- 결과 `deliverables/길냥이메이커_v3_3_검증_2026-12-20/qa_v33_result.json` · 스크린샷 15장 동일 폴더.
- `verify_live_v2.py` — v3.3 라이브 동선(톡톡 반응 무제한 · 아기 미니게임 4종 12회 + ⚡ 버튼 확인 · 5주차 `꼬마냥`/`행동력` 표기)으로 갱신 · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).

## v3.4 (2026-12-20) — 4계절 육아 비밀 쉼터 배경 · 고양이 2배 · 구매 소품 배치 시스템

대선님 지시("아지트는 실제 고양이가 육아할만한 장소로 변경" · 고양이 2배 · 상점 소품은 산 것만 배치)에 따라 아지트 무대를 4계절 육아 비밀 쉼터로 전면 개편했습니다. `APP_VERSION = 'v3.4'`.

### 1) 새 모듈 · 에셋
- **`js/stage/azit_prop_placement_v34.js`** (알밤2호(@albam2ho9) 비서 모듈 원문 통합)
  - `BASE_CAT_SCALE = 0.80` → **`CAT_SCALE = 1.60`**(2배) · `CAT_STAGE_ANCHOR`(x 0.50 · y 0.70 · 화면 390×844 기준 고양이 중심 195,591)
  - `AZIT_PROP_CATALOG` — 상점 아지트 소품 6종(손뜨개 체크 방석·도자기 물레 급수기·원목 2단 나무 전망대·싱싱한 캣그라스 화분·한지 달빛 무드등·물고기 놋쇠 풍경) + 원문 호환 키 5종(cushion·feeder·scratcher·tower·fishing_rod)
  - `PROP_SLOTS` 7개 — 커진 고양이(가로 ~180px) 좌·우 앞뒤 모서리(`left_front` 0.175/0.742 · `right_front` 0.825/0.742 · `left_back` 0.15/0.655 · `right_back` 0.85/0.655) · 앞 모서리(`center_front_edge`) · 처마 매다는 소품(`eave_left` 0.14/0.275 · `eave_right` 0.74/0.245)
  - `ensureAzitPropState`(기본 소품 0개 `ownedProps = []`, `placedProps = []`) · `purchaseAzitProp`(구매 시 ownedProps 추가 + 최초 1회 자동 배치 + "🏡 …이(가) 아지트에 놓였어요!") · `togglePlacedProp`(놓기/치우기) · `getAzitStageProps` · `getCatRenderMetrics` · `migrateAzitPropsFromDecor`(옛 세이브 호환) · `clearAzitPlacements`
- **`js/ui/azit_decor_ui_v34.js`** (대선(@daeseon9) 비서 모듈 원문 통합)
  - **`openAzitDecorModal`** — 구매 완료한 소품만 목록 표시 · 각 소품 `[치우기]` / `[아지트에 놓기]` 토글 즉시 `state.placedProps`·`azitStage.setPlacedProps` 실시간 반영 · 미구매 시 "상점에서 아늑한 소품을 사면 여기에 놓을 수 있어요" + `상점 바로가기` 버튼
  - `AZIT_SHELTER_BACKGROUNDS`(`bg_azit_shelter_{spring,summer,autumn,winter}.webp`) ↔ `EXPLORE_ALLEY_BACKGROUNDS`(`bg_alley_*`, 동네 탐험 전용) 완전 분리 · `getAzitShelterBackground` · `preloadAzitShelterBackgrounds` · `bindAzitShelterBackground`
- **`assets/art/bg/bg_azit_shelter_{spring,summer,autumn,winter}.webp`** — 이미지 생성으로 새로 만든 4계절 수채화 쉼터(720×1280 · 고양이·사람·글자 없음 · 담벼락 처마 아래 낡은 나무 사과 상자와 접힌 담요 · 넉넉한 빈 흙바닥). spring 원본에서 --edit 으로 여름(담쟁이·수국)·가을(은행잎·노을)·겨울(처마 눈·한지 등불)을 파생해 구도 통일.

### 2) 무대·엔진·화면 통합
- `azit_stage.js` — 아지트 배경을 `bg_azit_shelter_{season}` 로 전면 교체(세로 9:16 일러스트를 화면 세로 창에 cover → 세로 잘림 0), 계절·시간대 전환 시 450ms 크로스페이드. `DEFAULT_PROPS = []`(기본 소품 0개) · `setPlacedProps(state | ids)` 로 배치된 소품만 그림 · `setSeason` · `setBackgroundImage` · `CAT_SCALE = 1.60` · 캣그라스 화분·한지 무드등·물고기 풍경 수채화 소품 드로잉 추가(매다는 소품은 그림자 없이 바람에 흔들림).
- `store.js` — `newState` 에 `ownedProps: []`, `placedProps: []` 추가 · `loadState` 에서 옛 세이브는 `decor` 에서 한 번 이전.
- `engine.js` — 생성 시 `ensureAzitPropState` · `buyShopItem(decor_*)` 가 `purchaseAzitProp` 호출(자동 배치 + `toastMessage` 반환) · NPC 답례 소품도 보유·배치에 반영 · `clearPlacedProps` 챌린지는 ownedProps·placedProps 비움.
- `shop.js` — 소품 구매 토스트를 "🏡 …아지트에 놓였어요!" 로 바꾸고 구매 직후 무대에 반영.
- `home.js` — 아지트 생성 시 `preloadAzitShelterBackgrounds`·`bindAzitShelterBackground` 연동, 갱신마다 `stage.setPlacedProps(state)`. 메뉴 드로어 `azit_decor` → `openAzitDecorModal` 연결(아지트 꾸미기). `PROP_ANCHOR` 에 catgrass·lamp·wind_chime 추가.
- `menu_drawer_ui.js` — 꾸미기 그룹 맨 앞에 `🏡 아지트 꾸미기`(드로어 22항목).
- `breed_lock_guard.js` — `NEUTRAL_BG_ASSETS.azit` → `bg_azit_shelter_spring.webp`.
- `art_manifest.js` — BG 목록에 쉼터 4장 추가(ART_FILE_COUNT 786).
- `version.js` — `APP_VERSION = 'v3.4'`.

### 3) QA 실측 (390×844)
- 신규 `tools/qa_v2_v34.py` **ALL PASS 37/37** (실패 0 · 콘솔 오류 0 · 페이지 예외 0 · 4xx/5xx 0):
  - 모듈 상수/순수 함수(CAT_SCALE 1.60 · 카탈로그 6종+호환 5종 · 기본 0개 · 구매 자동 배치·토스트 · 토글 · 슬롯 7개 범위 · 배경 분리 · 쉼터 4장 720×1280 로드).
  - 1주차 아지트: `bg_azit_shelter_spring` 로드·캔버스 렌더 · 소품 0개 · 고양이 2배(catEntityScale 1.952) · 상단 HUD/하단 독 미가림 · 캔버스 안.
  - 5주차 빈 쉼터 → 동네 → 상점 소품 탭 6종 → 방석(65)·도자기 물레 급수기(165) 구매(엽전 230 차감 · '아지트에 놓였어요!' 토스트) → 아지트에 그 2종만 배치 → 메뉴 드로어 22항목 → 꾸미기 모달 2종 [치우기] → 즉시 1종 → [아지트에 놓기] → 즉시 2종 복귀. 소품 6종 전부 배치 시 6종 모두 서로 다른 슬롯.
  - 미구매 모달 안내 문구 + 상점 바로가기 → 상점 소품 탭 연결.
  - 봄(5주)·여름(20주)·가을(33주)·겨울(46주) 쉼터 배경 로드·렌더(평균 색상 4종 모두 다름) · 아지트는 `bg_alley_*` 미사용. 2배 고양이에 착용 액세서리 오버레이 정렬(목 59%).
- 결과 `deliverables/길냥이메이커_v3_4_검증_2026-12-20/qa_v34_result.json` · 스크린샷 18장 동일 폴더.
- `verify_live_v2.py` — v3.4 라이브 동선(쉼터 배경·0소품·2배 고양이 · 상점 2종 구매·배치 · 꾸미기 모달 토글 · 4계절 배경 · 드로어 22항목)으로 갱신 · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).

## v3.5 (2026-12-21) — 보상 배율(70/80/100/120) · 후반(17~52주) 성장 목표/라이벌 평가전/특별 의뢰 · 꿈 4주 간격/서사 완화 · 개발용 문구 전수 제거

대선님 확정 보상 배율과 후반 반복감 해소(알밤2호(@albam2ho9) 비서 모듈 `v35_rewards_and_late_game.js`), 강제 서사·꿈 화면 완화와 개발용 문구 전수 제거(대선(@daeseon9) 비서 모듈 `v35_narrative_cleanup.js`)를 통합했습니다. `APP_VERSION = 'v3.5'` (새 일러스트 추가 없음).

### 1) 새 모듈
- **`js/core/v35_rewards_and_late_game.js`** (알밤2호 비서 원문 통합)
  - `BABY_SKIP_WEIGHT = 0.70` · `REWARD_MULTIPLIERS = { skip: 0.70, miss: 0.80, good: 1.00, great: 1.20 }` · `DIRECT_PLAY_GRADES = good/great`
  - `normalizeOutcomeGrade`(한글 대성공/성공/아쉬움/실패·영문 S/A/B/C·skip 포함) · `getRewardMultiplier`
  - `calculateScaledOutcome`: 양수 스탯·기본 엽전에 배율 적용, **음수 소모(체력·배부름·청결·건강)는 100% 유지**, 직접 플레이(good/great)만 엽전 보너스(게임 경제에 맞춘 +1/+2)·스냅 해금·칭호 마일스톤(+1/+2) 누적
  - `applyScaledOutcomeToState` — `titleMilestones{direct_play,rival_wins,quests_cleared}` · `unlockedSnaps` 반영
  - **후반(17~52주)**: `getGrowthStage`(5~16 꼬마냥 / 17~34 청소년냥 / 35~52 어른냥) · `STAGE_GOALS`(17주차 `goal_adolescent_34`·35주차 `goal_adult_52`) · `RIVAL_TRIALS`(20·28·38·48주차 4종) · `SPECIAL_WEEKLY_QUESTS`(3주 간격 4종) · `onEnterWeekLateGame` · `resolveRivalTrial`/`previewRivalTrial` · `evaluateLateGameWeekProgress`
  - 원문 키(`obed`·`curious`·`health`·`hunt/patrol/part_time/care`) → v2_rebuild 실제 키(`obedience`·`curiosity`·`needs.health`·`hunt_forage/patrol_clash/social_parttime/rest_walk`)로 정규화, 스탯 상한 500·체력/기분/건강 100 클램프, 칭호는 `state.titles`에도 지급
- **`js/core/v35_narrative_cleanup.js`** (대선 비서 원문 통합)
  - `DREAM_MIN_INTERVAL_WEEKS = 4` · `canAutoPopupDream` · `handleDreamEventV35`(4주 미만은 팝업 대신 `dreamArchive` 적재 + `unreadDreamIds` 배지) · `getDreamBadgeCount` · `markAllDreamsRead`
  - `canOpenNarrativeV35` / `recordNarrativeShownV35` / `dismissNarrativeV35` / `bindNarrativeQuickExit` — 핵심 마일스톤 외 일반 돌발 서사 주 1회 이하 · X/건너뛰기 즉시 종료·같은 주차 재노출 차단 · `narrativeArchive` 다시보기 보관
  - `replaceDevKeywords` · `scrubDevTextFromDom` · `observeDevTextCleanup` · `DEV_LEAK_PATTERNS`/`findDevKeywordLeaks` — `bond`→유대감 · `obedience`→순응 · `curiosity`→호기심 · `wild`→야생미 · `stamina`→체력 · `AP`→활동력 · `난이도`/`보상 x`/`준비 중`/깨진 글리프(`□`·`U+FFFD`) 정리
- **`js/ui/v35_journal_ui.js`** — 수첩 시트(🌙 꿈 수첩 아카이브 + 읽지 않음 배지 · 모두 읽음 · 📖 이야기 수첩 · 📓 주간 일기)

### 2) 엔진·화면 통합
- `pm_balance_v31.js` · `pm_schedule_loop.js` — `LIGHTNING_SKIP_RATIO = 0.70` · `GRADE_REWARD_RATIO = {대성공 1.20, 성공 1.00, 아쉬움 0.80, 실패 0.80}` · `computeBalancedGrowthV31` 이 `calculateScaledOutcome` 단일 경로로 양수 스탯·엽전 배율 적용(음수 시소 감소 100% 유지). `scoreRatio <= 0.70` 은 건너뛰기로 판정.
- `engine.js` — `finishMinigame` 이 v35 `calculateScaledOutcome` 으로 스탯·엽전·직접 플레이 보너스·스냅·마일스톤 반영(결과에 `rewardMultiplier`·`rewardGrade`·`directCoinBonus`·`isDirectPlaySuccess`·`snapUnlocked`·`milestoneDelta`). `applyScheduleSlot` 결과에 `rewardMultiplier`(v35 배율)·`rewardGrade`·`isDirectPlaySuccess` 기록. `beginWeek` 가 `onEnterWeekLateGame` 호출(17·35주차 목표 해금, 평가전 예고, 3주 간격 특별 의뢰 배정). `settleWeek` 가 `evaluateLateGameWeekProgress` 로 특별 의뢰·성장 목표 판정 후 보상 엽전을 결산 장부(`성장 목표·특별 의뢰 보상`/`특별 주간 의뢰 보상`)에 기록해 ledgerDiff 0 유지. `rollDream` 이 v35 4주 간격을 적용하고 4주 미만 꿈은 팝업 없이 수첩 아카이브+배지로 보내며 쿨다운 기록. `dismissChain`/`skipChain`/`skipAllWeeklyInterrupts` 가 v35 가드 잠금 + 수첩 아카이브 보관. `lateGameStatus()` · `challengeRivalTrial()` · `dreamBadgeCount()` · `markAllDreamsRead()` · `journalArchive()` 추가. `simulate` 는 승리 조건을 충족한 평가전만 자동 도전.
- `store.js` — v3.5 상태 필드(`unlockedStageGoals`·`completedStageGoals`·`completedRivalTrials`·`earnedTitles`·`titleMilestones`·`activeWeeklyQuest`·`pendingRivalTrial`·`lateGameNotices`·`rivalTrialLog`·`lateGameHistory`·`unlockedSnaps`·`v35Narrative`) 추가 및 옛 세이브 보정.
- `ui/quests.js` — 의뢰 화면 상단에 🌱 성장 목표(진행 조건·보상), ✨ 특별 주간 의뢰(필요 활동·진행·보상), ⚔️ 라이벌 평가전 카드(조건 대조표 + `평가전 도전` 버튼 + 승패 결과/칭호), 🏅 칭호 마일스톤 진행도 표시.
- `ui/settle.js` — 결산 시트에 v3.5 특별 의뢰 완료·성장 목표 달성 안내.
- `ui/schedule_ui.js` — 스케줄 모달 상단에 후반 목표·특별 의뢰·평가전 대기 배너 표시. ⚡ 번개 건너뛰기 결과 `보상 70%`.
- `ui/minigame.js` — 번개 건너뛰기 토스트·결과 문구 70%로 갱신.
- `ui/menu_drawer_ui.js` · `ui/home.js` — 수첩 메뉴에 꿈 알림 배지(`꿈 N`) 표시, 수첩 → `openV35JournalSheet`.
- `ui/shell.js` · `boot.js` — 렌더 후 `scrubDevTextFromDom(document.body)` + `observeDevTextCleanup(document.body)` 로 동적 모달까지 개발용 문구·깨진 글리프 정리.
- `core/coin_economy_rebalance.js` · `ui/shell.js` · `ui/shop.js` · `ui/care_sheet_ui.js` · `ui/home.js` · `core/care_rules.js` · `core/player_text.js` — `(준비 중)`→`(곧 열려요)`, `AP`→`행동력`, `stamina`→`체력` 등 정적 문구 정리.
- `v33_life_stat_balance.js` — `BABY_SKIP_WEIGHT = 0.70` (v3.5 번개 건너뛰기 70%).
- `version.js` — `APP_VERSION = 'v3.5'`.

### 3) QA 실측 (390×844)
- 신규 `tools/qa_v2_v35.py` **ALL PASS 60/60** (실패 0 · 콘솔 오류 0 · 페이지 예외 0 · 4xx/5xx 0):
  - **모듈**: 배율 0.70/0.80/1.00/1.20 상수·`calculateScaledOutcome` 실측(양수 스탯 7/8/10/12, 엽전 70/80/101/122, 음수 -7/-3 유지) · 직접 플레이만 엽전 보너스(+1/+2)·스냅·마일스톤(+1/+2) · `applyScaledOutcomeToState` · 성장 단계 경계 · 17/35주차 목표·20/28/38/48 평가전·특별 의뢰 4종 · 17→20주차/35→38주차 진입 시퀀스 · 평가전 승리/패배·재도전 차단 · 주간 정산 검사(특별 의뢰 +65 · 목표 +120/250 · 칭호) · 꿈 모듈 5→9주 시퀀스 · 서사 주 1회/핵심 예외/즉시 잠금 · 문구 치환/DOM 정리.
  - **52주 완주 시뮬레이션(시드 12345)**: balanced 52주 → `happy`(정상), neglect 52주 → `bad_sick`(방치 쇠약) 분기 유지 · 48주×2루트 ledgerDiff 0. balanced 루트에서 17·35주차 목표 해금, 청소년냥/어른냥 목표 달성(20·35주차), 평가전 4전 4승, 특별 주간 의뢰 7회 완료, 칭호 6종(지붕 질주자·골목의 기대주·시장터 인기스타·동네를 제패한 묘생·밤골목 파수꾼·동네의 전설), 마일스톤 direct_play 144 · rival_wins 4 · quests_cleared 7.
  - **엔진 실측**: `finishMinigame`·`applyScheduleSlot` 모두 skip 0.70 / miss 0.80 / good 1.00 / great 1.20 · 직접 플레이만 보너스/스냅/마일스톤 · 미니게임 엽전 great 3 · good 1 · skip 0 · miss 0 · 음수 소모(체력·배부름 -2·청결 -3) 4등급 동일.
  - **후반 엔진 훅**: beginWeek(17주차) 목표 해금+특별 의뢰 배정 → settleWeek(17주차) hunt x2 완료 +65엽전·장부 기록·ledgerDiff 0 · 20주차 평가전 예고→도전 승리(+80·칭호 「지붕 질주자」·rival_wins 1)→정산에서 청소년냥 목표 +120 · 35주차 어른냥 목표+특별 의뢰(part_time x2)+85·목표 +250·칭호 「동네를 제패한 묘생」·ledgerDiff 0 · 38주차 의뢰 교체.
  - **꿈·서사**: `rollDream` 5주 팝업 → 6·7·8주 자동 팝업 0(수첩 배지 1·2·3) → 9주 팝업, dreamArchive 5편, 모두 읽음 0 · `dismissChain`/`skipAllWeeklyInterrupts`/`skipChain` 즉시 종료·v3.3·v3.5 가드 잠금·수첩 아카이브 보관.
  - **브라우저 UI 실플레이**: 5주차 스케줄 3칸 ⚡ 번개 건너뛰기 → 결과 카드 `보상 70%` · 엔진 기록 0.70 · 결산 ledgerDiff 0 · 6주차. 17주차 의뢰 화면 목표/특별 의뢰/마일스톤 → 결산에서 특별 의뢰·성장 목표 달성(+185, 칭호 「골목의 기대주」, ledgerDiff 0). 20주차 평가전 카드 → 도전 승리 결과(칭호 「지붕 질주자」·wild 168·bond 150·rivalWins 1). 35주차 어른냥 목표/특별 의뢰 카드. 메뉴 드로어 `수첩 꿈 2` 배지(항목 22개 유지) → 수첩 꿈 아카이브 3편·읽지 않음 2·모두 읽음 0. 연속 서사 X 닫기·1탭 건너뛰기 즉시 종료·같은 주 재노출 0. 아지트·스케줄·의뢰·동네 화면 개발용 문구 0건.
- 결과 `deliverables/길냥이메이커_v3_5_검증_2026-12-21/qa_v35_result.json` · 스크린샷 12장 동일 폴더.
- `verify_live_v2.py` — v3.5 라이브 동선(버전 v3.5 · v3.5 모듈/꿈 4주 간격 · 20주차 후반 의뢰 화면 · 개발용 문구 0건)으로 갱신 · `/v2/` 재배포(루트 `index.html`·루트 `assets/` 무변경).

## v3.6 (2026-12-21) — 모바일 터치·드래그 3종 수정 / 밥 먹이기 멈춤 / 고양이 이름 가드 / 엽전 상한 150·문구·카운트 통일

알밤2호(@albam2ho9) 비서 모듈(`setupMobilePointerCanvas`·`createDragInteractionGuard`·`cat_name_guard_v36.js`)과 대선(@daeseon9) 비서 모듈(`v36_balance_and_cleanup.js`)을 v2_rebuild 실제 구조에 맞춰 적용했습니다. `APP_VERSION = 'v3.6'`.

### 1) 모바일 터치/드래그 (근본 원인 수정)
- **원인**: `legacy/minigames/base.js` 캔버스에 `touch-action:none`·`setPointerCapture`가 없어 브라우저가 스크롤 제스처로 가로채며 `pointercancel`을 발생 → `pointer.down=false` 로 드래그가 끊김. `feed.js` 는 시간 초과(12초) 시 `serve()` 가 `poured<=0.2` 에서 조기 반환되어 **영구 정지(멈춤)** 했고, 포인터가 사라져도 `bag.held` 가 남았습니다.
- `legacy/minigames/base.js` — 캔버스 `touch-action:none`/userSelect/touchCallout 가드, `pointerdown` setPointerCapture · `pointerup`/`pointercancel`/`lostpointercapture`/`blur`/`visibilitychange` 해제·상태 초기화, 첫 손가락(activePointerId)만 추적, `touchstart`/`touchmove` non-passive `preventDefault` 이중 방어.
- `legacy/minigames/feed.js` — `serve(force)` 로 시간 초과에도 반드시 결과('그릇이 텅 비었다…' 실패) 도달, `bag.held && !pointer.down` 안전 급식, 봉투 집기 `hitPadding +18`, QA 읽기 훅 `stats`.
- `legacy/minigames/pet.js` — QA 읽기 훅 `stats`(zones·accumulated·successes).
- `css/style.css` — `.game-layer`/`.game-frame`/canvas `touch-action:none` · `overscroll-behavior:contain` · user-select none. `js/minigames/*.js` 전수 확인(드래그 게임 `sunbeam_spot`·`star_walk`·아기 `v321-canvas` 는 이미 none, `minigame_fx_kit` 카운트다운 오버레이에 none 추가).

### 2) 고양이 이름(`삼색이` → `나비`) 덮어쓰기
- **원인**: `'나비'` 는 `store.newState({catName='나비'})`, `game_loop_fsm` `initialState.catName || "나비"`, 온보딩 `value || '나비'` 기본값에서만 나오며 플레이 중 이름을 바꾸는 코드는 없었습니다. 다만 `catName` 이 빠지거나 빈 세이브/백업 복원/상태 재생성 시 `newState` 기본값 `'나비'` 가 조용히 들어가고 `Engine.save()` 가 그것을 다시 저장해 **영구 덮어씀** (누가·언제 바꿨는지 아무 기록도 없음).
- 신규 `js/core/cat_name_guard_v36.js` — `lockInitialCatName`(회차 시작 `_lockedCatName` 잠금) · `restoreCatNameIfCorrupted` · `safeApplyCatPatch`(비명시 패치 차단) · `installCatNameMutationTrap`(QA).
- `store.js` — `newState` 가 `catName`·`_lockedCatName` 을 잠그고, `loadState` 는 `catName → _lockedCatName → cat.name → name` 순으로 이름을 찾아 복원. `engine.js` 생성자·`save()` 에서 잠근 이름 복구. `game_loop_fsm.js` 의 `"나비"` 하드코딩 제거. `onboard.js` 공백 입력 시 기본값 처리.

### 3) 엽전 상한 150 · 문구/카운트 단일 소스 · 판정 보정
- 신규 `js/core/v36_balance_and_cleanup.js` — `COIN_CAP`·`clampCoin`·`normalizeShopCatalog`·`resolveCollectionCounts`·`sanitizeUiTextV36`·`scrubV36Dom`·`evaluateNeglectRouteV36`·`evaluateContestResultV36`.
- `shop_single_source.js` — `COIN_CAP = 150` 단일 소스, 최고가 재조정 `decor_ceramic_fountain 165→145` · `decor_cat_tower_mini 210→150` · `acc_golden_crown 170→150`(전 품목 ≤150), `getItemPrice` 상한 클램프. `coin_economy_rebalance.js` · `economy_and_pacing_v31.js`(`maxCoinCap: COIN_CAP`) · `accessories_data.js`·`shop_npc_extra_data.js` 원본 가격 동기화.
- `ng_plus_data.js` — `+200G(또는 +20 엽전)` → 상한 150엽전 설명, `ng_plus.js` 초기 엽전을 `COIN_CAP` 에서 클램프. `achievements_data.js` — `album_hint_guide`/골드/G 문구 정리(`10,000G`·`100G` → 엽전 기준 재작성).
- `onboard.js`·`display_consistency_fix.js`·`engine.profileStats` — 앨범 73장·엔딩 12종·업적 24종·도감 30종을 실제 배열 길이 단일 소스로 표기(72장/구표기 제거). `shell.js`·`boot.js` 렌더 후 `scrubV36Dom`.
- `v3_bridge_and_polish.js` `evaluateContest` — 동상 추가(180점) · 번개 건너뛰기 주차(`skippedWeek`)는 은상 이상 차단 → 최대 동상. `v33_life_stat_balance.js` — `consecutiveNeglectWeeks` 누적, 방치 루트 기준(6주차 이후 · 누적 10주 · 연속 3주 · 저건강+방치)을 `evaluateNeglectRouteV36` 로 명시, 엔딩 이유 문구에 기준 표기.

### 4) QA 실측 (390×844 · hasTouch · CDP 실제 터치)
- 신규 `tools/qa_v2_v36.py` **ALL PASS 26/26** · 회귀 `tools/qa_v2_v35.py` **ALL PASS 60/60**.
- 모바일 터치 드래그 실측: `쓰다듬기 교감` 대성공 · `빗질 손질` 대성공 · `밥 먹이기` 대성공 — 모두 `touch-action:none` · `pointercancel 0` · 진행도 상승 · 결과창 도달.
- 상점 최고가 150엽전 · G/album_hint_guide 미노출 · 앨범 73/엔딩 12 일치 · 24주차 이름 `삼색이` 유지 · 이름 가드(세이브 누락 복원·패치 차단·트랩).

## v3.6.1 (2026-12-21) — 1~4주차 아기 미니게임 3종 전면 리메이크 · 추억 앨범 '← 아지트로' 버튼 확대 · 5주차 이후 상태창 상시 노출

`APP_VERSION = 'v3.6'` 유지(패치 배포). 알밤2호(@albam2ho9) 비서(우유 먹이기·쭙쌍이 쓰다듬기)와 대선(@daeseon9) 비서(토닥토닥 재우기)의 리메이크 코드를 `js/minigames/baby_minigames_v32.js` 에 v2_rebuild 규격(`great/good/miss` · `ctx` · `dataset`)으로 통합했습니다.

### 1) 아기 미니게임 3종 리메이크 (`js/minigames/baby_minigames_v32.js`)
- **🍼 `mountBabyFeedMinigame`(우유 먹이기)**: 10모금(우유 100%→0%) 원형 타이밍 링 · `PERFECT(완벽한 쭙쭙!)/GOOD(꿀꺽!)/조금 천천히!` 판정 · `COMBO xN` · `navigator.vibrate` · 캔버스 쫀득 펀치 스케일 · 좌/우 앞발 꾹꾹이 · 젖병 기울기·우유 잔량 감소 · 방울/하트 파티클 · WebAudio 쭙쭙 효과음. `root.dataset.round/hits/finished/grade`.
- **✋ `mountBabyTouchMinigame`(쭙쌍이 쓰다듬기)**: 3개 부위(볼·턱 밑·배/등) 중 3.5초마다 바뀌는 반짝이는 하트 스팟 찾기 · 과속(>1.55px/ms) 시 "앗, 너무 세요!" 0.8초 삐짐 + 온기 -5 + 화면 셰이크 · 적정 속도 시 쭙쭙이 리플·COMBO·진동·하트/음표 파티클 · 14초 제한 · 100% 시 '쭙쭙! 골골송 대성공'. `root.dataset.warmth/finished/grade`.
- **😴 `mountBabySleepMinigame`(토닥토닥 재우기)**: 0.8초 자장가 리듬 수축 링 + 졸음 게이지(0→100%) · 좌/우 토닥 버튼/캔버스 터치 · `포근!(PERFECT) +14%` / `새근새근(GOOD) +10%` / `앗, 뒤척였어요!(MISS) -6%` · 졸음 단계(0%→35% 하품→70% 눈 스르르→100% Zzz + 별빛 버스트) · 최소 8회 교감·최대 12박자. `root.dataset.pats/goodPats/sleepPhase/finished/grade`.
- 공통: 기존 import(`drawHanjiBackdrop`·`createFxController`·`loadBreedSprite`·`drawBreedSprite`·`breedSpritePrefix`·`playCatVoice`·`drawBabyEyesClosedOverlay`) · `BABY_CARE_GRADE_WEIGHTS(great 1.5/good 1.0/miss 0.7)` · `BABY_MINIGAME_META` · `mountSiblingPlayMinigame` · `mountBabyMinigame` 유지. 세 게임 모두 `ctx.muted`/`sfxVolume`·`ctx.onProgress`·고양이 음성(`sayVoice`) 연동, `canvas.v321-canvas`·`data-baby-mg` 속성 유지.
- 모달 닫기 `.v321-close` 44×44 터치 타깃으로 확대, 안내 문구 갱신.

### 2) 추억 앨범 '← 아지트로' 버튼 확대 (`js/ui/album.js` · `js/ui/shell.js` · `css/style.css`)
- **원인**: 하단 서브화면 바 CSS 가 `#tabs.subnav ...` 선택자인데 `#tabs` 에 `subnav` 클래스가 실제로 붙지 않아 스타일이 적용되지 않고 기본 탭(.tab, 11px·투명 배경) 크기로만 보였습니다.
- `shell.js` `renderChrome` — 홈이 아닌 화면에서 `#tabs` 에 `subnav` 클래스 부여/해제. 하단 버튼 라벨 `← 아지트로` · `data-back-to-azit="1"` · `aria-label`.
- `album.js` — 앨범 상단에 스크롤 중에도 고정(sticky)되는 `← 아지트로` 버튼(`.album-back-btn`, `data-album-back="1"`, 최소 높이 46px · 진한 갈색 #3a291e / 크림색 #fff8ec · 대비 13.1:1) 추가.
- `css/style.css` — 하단 `.subnav-back` 46px 높이·15px 굵은 글씨·고대비 스타일, 서브화면 바 높이 60px. 모든 서브화면(앨범·동네·의뢰) 공통 적용.
- 시트 공통 닫기(`sheet_kit.js` `.sheet-x-btn`/`.sheet-close-bottom`, `style.css` `.sheet-head .close`)도 최소 44px 터치 타깃으로 일관성 확대.

### 3) 5주차 이후 아지트 상태창 상시 노출 (`js/ui/home.js` · `css/style.css`)
- `home.js` — 접힘/펼침 토글 제거: 상단 바(`[data-hud-toggle]`)를 비대화형 `div`(`.azit-hud-static`)로 바꾸고 캐럿(▾) 삭제, `[data-hud-detail]` 상태창은 `hidden` 없이 항상 펼침. 1~4주차 아기 시절은 기존대로 `[data-baby-phase="true"]` CSS 가드로 수치 없는 `1주 · 봄 · 아기 시절` 한 줄만 유지.
- `css/style.css` — `.azit-statcard` 를 컴팩트(패딩 6/7px, 간격 4px, 작은 폰트) · 반투명(`rgba(255,251,243,0.5)` + `blur(9px) saturate(1.12)`)으로 다듬어 고양이·소품을 덜 가리도록 배치. 390×844 실측 상단 HUD 전체 높이 132px(상세 카드 82px).

### 4) QA 실측 (`tools/qa_v2_v361.py`, 390×844 · has_touch · CDP 실제 터치)
- 로컬·라이브 **ALL PASS 24/24** · 콘솔 오류 0 · 페이지 예외 0 · 4xx/5xx 0.
- 🍼 우유 먹이기: 원형 타이밍 링 10모금 터치 → hits 10/10 · `great` · feed 가중치 +1.5.
- ✋ 쭙쌍이 쓰다듬기: 볼 스팟 → 3.5초 후 턱 밑 스팟 전환 감지·이동 → 온기 100% · `great` · touch 가중치 +1.5 · 과속 페널티 단위 실측(온기 상승→과속 시 감소) 통과.
- 😴 토닥토닥 재우기: 0.8초 박자 좌/우 토닥 8회 연속 PERFECT → 졸음 100% · `great` · sleep 가중치 +1.5.
- 추억 앨범: 상단·하단 `← 아지트로` 모두 높이 46px · 화면 내 노출 · 대비 13.12:1 · 터치 시 아지트(home) 복귀. 동네 서브화면 하단 버튼 동일 확인.
- 5주차 아지트: 스탯 5·생활수치 4 상시 노출 · 상단 바/상태창 터치해도 접히지 않음 · 아기 시절(1주차) 수치 HUD 숨김 유지.
- 회귀: `tools/qa_v2_v36.py` ALL PASS 26/26 · `tools/qa_v2_v35.py` ALL PASS 60/60.
- 결과·스크린샷: `deliverables/길냥이메이커_v3_6_1_검증_2026-12-21/`(라이브) · `.../local/`(로컬) · `.../regression_v36`, `.../regression_v35`.

## v4.0 (2026-12-21) — 프메 미니 실행창 · 양손 꾹꾹이 아기 쓰다듬기 · 구역 민원·연작 스토리 · 대형 아지트 목표 · 메타 성장 · 컨디션 위기감

`APP_VERSION = 'v4.0'`. 알밤2호(@albam2ho9) 비서(`pm_stage_runner_v40.js` · `suckle_feel_and_scaling_v40.js`)와 대선(@daeseon9) 비서(`district_requests_and_stories_v40.js` · `meta_town_and_tension_v40.js`)의 v4.0 모듈 4종을 `js/core/`·`js/minigames/`에 그대로 넣고 실제 게임 루프에 연결했습니다.

### 1) 1~4주차 ✋ 쭙쌍이 쓰다듬기 → 양손 꾹꾹이 (`js/minigames/suckle_feel_and_scaling_v40.js`)
- `mountBabySuckleTouchMinigame` 이 `baby_touch` 마운트로 연결: 화면 하단 **[🐾 왼발 꾹] / [🐾 오른발 꾹]** 양손 패드(`touch-action:none`, `setPointerCapture`), 교대 탭 콤보, **내 품종 수채화 고양이**(`catImageUrl = assets/sprites/{breed}_happy.webp`) 스쿼시&틸트 스프링 물리, 핑크 발바닥 도장·우유 방울·확산 링·진동·WebAudio 효과음.
- 성적 가중치는 `BABY_CARE_GRADE_WEIGHTS(great 1.5 / good 1.0 / miss 0.7)` 유지 · 100% 온기 → `great`.
- **난이도 실연동**: `resolveDifficultyScaling` 이 `difficulty_scaling.js` 의 `DIFFICULTY_TIERS` 객체(`weekRange` 1~11 / 12~23 / 24~35 / 36~52 · speed 1.0/1.2/1.45/1.75 · trap 0.8/1.0/1.25/1.5)를 그대로 읽음. `wrapMinigameWithDifficultyScaling` 으로 스케줄 직접 플레이 미니게임 mount 를 감싸 ctx에 스케일 주입(레거시 게임 config 에도 전달).

### 2) 5주차 이후 📅 이번 주 스케줄 → 프메식 3칸 미니 실행창 (`js/core/pm_stage_runner_v40.js` · `js/ui/schedule_ui.js`)
- `startScheduleExecution` 이 슬롯 인트로 반복 대신 **`openPmStageRunner`** 를 연다: 3칸(1→2→3)이 2.5초씩 자동 진행(**100% 보상**), 활동별 수채화 배경 + 내 고양이 아장아장/펄쩍 + 실시간 `+엽전/+스탯` 팝업, 상단 **1x/2x 배속** 토글.
- **[✋ 직접 해서 130% 받기]** → 실행창을 잠시 숨기고 해당 칸 미니게임을 난이도 스케일 래퍼로 실행 → 클리어 시 `applyScheduleSlot(directPlayBoost 1.3)` 로 **성장·엽전 1.3배**(음수 트레이드오프·생활 수치는 유지) 후 실행창 복귀 → 다음 칸으로 이어짐. 미니게임 안 ⚡ 건너뛰기는 70%, 아쉬움은 80%.
- 3칸 완료 → `WEEK_SETTLE` → 주간 정산.

### 3) 동네 4개 구역 민원 · 3~4화 연작 스토리 (`js/core/district_requests_and_stories_v40.js` · `js/ui/district_requests_ui_v40.js` · `js/ui/town.js`)
- 동네 지도에 **🏘️ 구역 민원 · 연작 스토리** 입구(4개 구역 평판 요약). 패널은 `renderDistrictRequestPanel` 그대로: 시장·카페·화단·뒷골목 탭 + 민원 카드 12종(필요 스탯·보상·체력 소모).
- 민원 해결 → 엽전 + 구역 평판 상승(스탯 500 상한 유지, 기분은 `state.mood`) → 평판이 문턱을 넘으면 **`SERIAL_STORIES_V40`** 4편(4/4/3/4화)이 1화→2화→… 순서대로 발생해 선택지 보상을 주고, 완료 후 민원 패널로 복귀. 동네 화면에도 열린 연작 배지가 뜬다.

### 4) 엽전 상한 9999 해제 · 대형 아지트 목표 5종 (`js/core/shop_single_source.js` · `js/ui/shop.js` · `js/stage/azit_prop_placement_v34.js` · `js/stage/azit_stage.js`)
- `COIN_CAP = COIN_CAP_V40 = 9999`(단일 소스) — 150 상한 해제. 상점 **🏡 아지트 목표** 탭에 **포근한 손뜨개 둥지 180 · 햇살 창가 해먹 280 · 고급 한옥 쉼터 450 · 2층 원목 캣타워 700 · 동네 명예 대장 현판 950엽전** 5종.
- 구매 시 `ownedShopGoals` + `ownedProps` + 아지트 자동 배치(무대에 새 수채화풍 소품으로 렌더), 탭에서 **치우기/아지트에 놓기** 토글(☰ 메뉴 > 아지트 꾸미기에서도 가능). 휴식 슬롯 체력·기분 보너스, 주간 기분·평판 보너스, 민원 엽전 배수 효과 연결.

### 5) 졸업 고양이 메타 성장 · 선배 방문 (`js/core/meta_town_and_tension_v40.js`)
- 52주 엔딩 도달 시 **`saveGraduatedCat`** → `localStorage.graduatedCats` 에 영구 저장(이름·품종·엔딩·스프라이트·기질). 새 회차 `Engine.startNew` 에서 **`applyMetaLegacyBonusToNewRun`** 1회 적용(마리당 엽전 +15 최대 +120 · 기본 스탯 +2 최대 +10)하고 시작 토스트로 알림.
- 매주 `beginWeek` 마다 **`rollSeniorCatVisit`** → 아지트 상단에 선배 고양이 방문 배너(대사 + 🎁 엽전·기분 선물) → 수령 시 `claimSeniorCatGift`(엽전 +13~ 및 기분 +6). 1~4주차 아기 시절에는 상단 조건줄이 숨겨지는 기존 가드를 그대로 둔다(5주차부터 노출).

### 6) 컨디션 위기감 (`evaluateConditionTension` · `recordActionFatigue` · `renderTensionBanner`)
- 휴식(`rest_walk`) 없이 활동 슬롯을 3연속 실행하면 **⚠️ 피로 누적 경고**(아지트 배너 · 스케줄 시트 한 줄), 5연속 또는 체력 ≤15·기분 ≤25 면 **🚨 컨디션 급락 위기** → 말썽 페널티(화분 변상 -12엽전 · 체력 -10 · 기분 -12). 휴식 슬롯을 실행하면 연속 카운트가 0으로 회복.

### 7) QA · 배포
- 신규 `tools/qa_v2_v40.py`: 390×844 · `has_touch` · CDP 실제 터치 — 모듈 실측(4모듈 export·난이도 구간·엽전 상한·목표 5종·연작 4편) · 아기 쭙쌍이 양손 패드/틸트/대성공 · 프메 3칸 실행창(1x/2x·직접 130% 진입·스케일 1.2/1.0·자동 3칸→주간 정산) · 직접 클리어 1.3배(엔진·실행창 단독) · 구역 민원 패널→1화→2화 연작 · 대형 목표 5종 구매·배치·토글·무대 렌더 · 피로 경고·위기 페널티·휴식 회복 · 엔딩→졸업 저장→전승 보너스→선배 방문 수령 · 콘솔 0/예외 0/4xx 0.
- 로컬·라이브 **ALL PASS 44/44**. 스크린샷·결과: `deliverables/길냥이메이커_v4_0_검증_2026-12-21/{local,live}/`.
- ⚠️ v3.6.1 이전 QA(`qa_v2_v361.py`·`qa_v2_v35.py` 등)는 아기 쓰다듬기 미니게임이 v4.0 양손 꾹꾹이로 교체되고 스케줄 실행이 프메 3칸 실행창으로 바뀐 것 때문에 의도적으로 실패합니다 → `qa_v2_v40.py` 를 사용하세요.

## v4.0.1 (2026-12-21) — 🤱👅🐾 아기 미니게임 3종 수채화 리메이크 (어미젖 꾹꾹이 · 어미냥이 그루밍 재우기 · 형제들이랑 놀기)

`APP_VERSION = 'v4.0'` 유지(패치 배포 — `qa_v2_v40.py` 버전 게이트와 맞춤). 알밤2호(@albam2ho9) 님 비서가 보내온 `baby_minigames_v32.js` 교체용 3종 코드(어미·아기 수채화 감성 + 조작 방식 완전 분리, 도형 고양이 0건)를 v2_rebuild 규격에 통합했습니다.

### 1) 아기 미니게임 3종 (`js/minigames/baby_minigames_v32.js`)
- **🤱 `mountBabyFeedMinigame`(어미젖 꾹꾹이 — 기존 우유 먹이기 대체)**: 젖병·도형 고양이 제거. 어미(`_sleepy`/`_happy`, 큼직) 품에 아기(`_hungry`→`_happy`, 작게)가 파고든 수채화 구도 + `bg_azit_shelter_spring.webp`. 하단 **[🐾 왼발 꾹]/[🐾 오른발 꾹]** 패드(높이 56px)로 14박자 `왼발→오른발` 리듬 노트·수축 링을 박자에 맞춰 눌러 **PERFECT/GOOD/MISS** 판정, 스쿼시&틸트·발바닥 도장·우유방울·하트·진동·WebAudio.
- **👅 `mountBabySleepMinigame`(어미냥이 그루밍 재우기 — 기존 토닥토닥 재우기 대체)**: 좌/우 버튼·도형 고양이 제거. 캔버스를 손가락으로 직접 쓱쓱 문지르는 그루밍 스트로크(분홍 궤적·하트·별빛·Zzz) — 어미(`_happy`→`_sleepy`) 곁에서 아기(`_hungry`→`_happy`→`_sleepy`)가 졸음 0→100%, 너무 빠르면(>920px/s) 잠투정(`_angry`) + 졸음 -4 · 14초 제한.
- **🐾 `mountSiblingPlayMinigame`(형제들이랑 놀기)**: 5개 풀숲 스팟에서 랜덤 3품종 형제(`_jump`/`_hunt`)가 톡톡 튀어나오면 직접 터치해 낚아채기(14초 · 12회 목표) + 내 아기(`_jump`/`_happy`) 수채화 스프라이트.
- 공통: `resolveSpriteBreed`(7품종+한글 별칭) · `touch-action:none` · `setPointerCapture` · `root.dataset`(`baby-mg` · `data-baby-care` · `finished/grade/score/maxScore/elapsed`) · `ctx.done({ minigameId, careKey, grade, score, maxScore, careWeight })` · `ctx.muted/sfxVolume/onProgress` · `BABY_CARE_GRADE_WEIGHTS(great 1.5 / good 1.0 / miss 0.7)` · 기존 export(`BABY_MINIGAME_META`·`getAvailableBabyMinigames`·`applyBabyMinigameOutcome`·`mountBabyTouchMinigame`·`mountBabyMinigame`) 유지.

### 2) 1~4주차 아지트 버튼·모달 문구 통일
- `js/ui/baby_minigame_bridge_v32.js` — feed `🤱 어미젖 꾹꾹이`(어미 품 꾹꾹) · sleep `👅 어미 그루밍 재우기`(그루밍 낮잠) · sibling_play `수채화 형제놀이`, 모달 제목·안내·결과 감성 한 줄 갱신.
- `js/core/baby_prologue_loop.js` · `js/core/baby_milestone_and_ui_v32.js` · `js/core/v33_life_stat_balance.js` — 버튼 라벨·기질 하이라이트·돌봄 반응·건너뛰기 한 줄에서 우유/포대기/토닥토닥 문구를 어미젖/그루밍 표현으로 정리. `data-baby-action` / `data-baby-care="feed"|"sleep"` 식별자 유지.

### 3) QA · 배포
- 신규 `tools/qa_v2_v401.py` (390×844 · `has_touch` · CDP 실제 터치): 정적/모듈 실측 · 1주차 아지트 버튼 · 어미젖 꾹꾹이 14박자 리듬 실플레이 · 그루밍 재우기(과속 잠투정 + 스트로크 0→100%) · 2주차 형제놀이 터치 낚아채기 · 결과창 · `babyCareCounts` 가중치 · 콘솔 0/예외 0/4xx 0.
- `tools/qa_v2_v40.py` **ALL PASS 44/44** 회귀 확인. 스크린샷·결과: `deliverables/길냥이메이커_v4_0_1_검증_2026-12-21/{local,live}/`.

## v4.0.3 (2026-12-21) — 🍑🏮🧶🌙⚔️ 5주차 이후 미니게임 5종 도형 고양이 제거 · 수채화 스프라이트·이펙트 교체

`APP_VERSION = 'v4.0'` 유지(패치 배포 — `qa_v2_v40.py` 버전 게이트와 맞춤). 알밤2호(@albam2ho9) 님 비서(`minigame_butt_pat.js` · `minigame_roof_balance.js` · `minigame_yarn_roll.js`)와 대선(@daeseon9) 님 비서(`star_walk.js` · `territory_fight.js`)가 보내온 교체 모듈 5종을 v2_rebuild 규격으로 통합했습니다. 5개 파일 모두 `minigame_fx_kit.js`·`cat_voices.js` 정적 import, `mount(container, ctx)` / `unmount()` / `ctx.done({ score, grade, bonus })`, `touch-action:none`, `wrapMinigameWithDifficultyScaling` 래퍼 호환을 유지하며 도형 고양이(`drawCat`·벡터 귀/수염 폴백)는 **0건**입니다. 스프라이트는 `loadBreedSprite()` 로 실제 수채화 `assets/sprites/{breed}_{pose}.webp` 를 읽어 원본 비율 그대로 `drawSpriteFit()` 으로 그립니다(발바닥 기준 · 스쿼시&틸트).

### 1) 궁디팡팡 (`js/minigames/minigame_butt_pat.js`)
- `_happy` / `_jump` / `_angry` 수채화 스프라이트 + 스쿼시&틸트 스프링 물리, `drawHanjiBackdrop(warm)` 한지 배경.
- 리듬 원이 궁디 존에 맞춰질 때 터치 → PERFECT/GOOD/엇박자 판정, 팡팡 하트·별빛 스파크·충격파·발바닥 도장·플로팅 텍스트(`fx.spawnBurst`·`fx.triggerShake`·`fx.renderFx`), 골골송(`playCatVoice('purr'/'grumble')`).

### 2) 지붕 위 균형 잡기 (`js/minigames/minigame_roof_balance.js`)
- `_hunt` / `_jump` / `_angry` 수채화 스프라이트가 기와지붕 위에서 기울기(balance)만큼 함께 기움, 캔버스 왼쪽/오른쪽 터치로 돌풍에 맞서 균형 유지(15초).
- `drawHanjiBackdrop(night)` 한지 밤하늘·초승달·기와 용마루, 별빛 스파크·충격파·휘청 흔들림(`fx.triggerShake`), 울음·하악질 보이스.

### 3) 실타래 굴리기 (`js/minigames/minigame_yarn_roll.js`)
- `_jump` / `_happy` 수채화 스프라이트 점프/착지 스쿼시&틸트, 2단 점프, 굴러오는 실타래를 팡팡 튕기면 실타래 궤적(트레일)·발바닥 도장·별빛 스파크·플로팅 텍스트(`fx.spawnBurst`·`fx.triggerShake`).
- `drawHanjiBackdrop(warm)` 한지 배경 + 나무 마루.

### 4) 별빛 산책 (`js/minigames/star_walk.js`)
- `_happy` / `_jump` 수채화 스프라이트 + 좌우 탭/드래그 이동·틸트·스쿼시, `drawHanjiBackdrop(night)` 한지 밤하늘·반짝이는 별.
- 별·별똥별을 받으면 별빛 궤적·확산 링·반짝 파티클·콤보 팝업 + `fx.spawnBurst`, 5콤보마다 `playCatVoice('meow')`, 15초.

### 5) 영역 다툼 · 사료 자리 (`js/minigames/territory_fight.js`)
- 내 품종(`_hunt`/`_angry`)과 난이도별 라이벌 품종(`_angry`/`_hunt`) 수채화 스프라이트 상시 렌더(로딩 중엔 수채화 오라만 표시, 도형 폴백 없음).
- 라이벌 `!` 예고에 가드/회피 → 빈틈에 냥냥펀치 연타 → 게이지 100% 할퀴기 필살. 할퀴기 슬래시 궤적·충격파·타격 스파크·히트 플래시·화면 흔들림(`fx.triggerFlash`·`fx.triggerShake`·`fx.spawnBurst`·`fx.renderFx`), 승리 시 2~3주 사료 자리 점유(18초).

### 6) UI 문구 동기화 · QA · 배포
- `js/ui/minigame.js` `V2_MINIGAME_TIPS` 4건을 새 조작·내용에 맞게 갱신(궁디 존·좌우 터치·탭 점프·별똥별, 15초).
- 신규 `tools/qa_v2_v403.py`: 정적 실측(5파일 import·mount/unmount·ctx.done·drawCat 0건·수채화 스프라이트/fx/보이스) + `wrapMinigameWithDifficultyScaling` 래퍼 5종 마운트 실측 + 390×844 `has_touch` CDP 실제 터치로 5종 각각 선택창 진입 → 플레이 → 완료 결과·보상 반영.
- 로컬 **ALL PASS 32/32** · `qa_v2_v40.py` **44/44** · `qa_v2_v401.py` **28/28** 회귀 확인 · 콘솔 0/예외 0/4xx·5xx 0. 스크린샷·결과: `deliverables/길냥이메이커_v4_0_3_검증_2026-12-21/{local,live}/`.

## v4.0.4 (2026-12-21) — 🐾🎬 어미젖 꾹꾹이 왼발·오른발 2프레임 꾹꾹이 애니메이션 (7품종 × 2장 = 14장)

`APP_VERSION = 'v4.0'` 유지(패치 배포). `어미젖 꾹꾹이`에서 아기 고양이가 왼발·오른발을 번갈아 **꾹!** 누르는 느낌이 살도록, 기존 7품종 `mom_suckle_{breed}.webp`를 `--edit` 베이스로 편집해 **왼발 꾹(`_L`) / 오른발 꾹(`_R`) 2프레임(총 14장)** 을 생성하고 `baby_minigames_v32.js`에 교대 애니메이션으로 통합했습니다.

### 1) 14장 `--edit` 프레임 생성 (`assets/art/baby_scenes/mom_suckle_{breed}_{L,R}.webp`)
- `images ... --edit`로 7품종(`calico`·`cheese`·`tuxedo`·`white`·`black`·`brown`·`tabby`) 각각 2장 생성 → 768×768 WebP(q84) 저장(104~136KB/장).
- 어미·배경·니트 담요·나무 상자·조명·구도는 원본 그대로, 아기 앞발만 꾹꾹이 포즈로 변경. 원본(base) 대비 전체 평균 diff < 5.0, 변화는 아기 앞발 주변에 국소적.
- `_L`: 화면 왼쪽 앞발을 어미 배에 꾹 누르며 다른 앞발(핑크 젖꼭지 패드)을 머리 왼쪽으로 높이 듦 / `_R`: 오른쪽 앞발을 어미 배에 꾹 누르며 다른 앞발을 머리 오른쪽으로 높이 듦. 품종별 `_L`↔`_R` 픽셀 차이 2,500~13,000px.

### 2) `js/minigames/baby_minigames_v32.js` 통합 (`mountBabyFeedMinigame`)
- `mom_suckle_{breed}.webp`와 함께 `_L`·`_R` 2장을 `assets.load()`로 **프리로드**.
- 왼발 꾹/오른발 꾹 패드 입력(`judgePress`) 시 `activePose = 'L'/'R'`, `activePoseUntil = elapsed + POSE_HOLD_MS(320ms)`, `posePress = 1` 설정.
- 320ms 동안 `_L`/`_R` 프레임을 그리며 좌/우로 살짝 기울임·눌림 반동(±6px 이동 · ±0.014rad 틸트 · 스쿼시 1.8%/2.8% · `posePress` 스프링 감쇠 0.86) → 만료 시 기본 `mom_suckle_{breed}.webp`로 복귀.
- `root.dataset.pose`('L'/'R'/'rest') 추가. 기존 젤리 리듬 노트·판정 틀·팡팡 이펙트·14박자·`root.dataset` 규격은 그대로 유지.

### 3) QA · 배포
- 신규 `tools/qa_v2_v404.py`: 정적 실측(`_L`/`_R` 프리로드·activePose·POSE_HOLD_MS 320·poseDir·dataset.pose) + 14장 에셋 실측(768×768·L/R 차이·base 대비 평균 diff) + 390×844 `has_touch` CDP 실제 터치로 왼발 꾹 → `dataset.pose=='L'` → 320ms 후 'rest' / 오른발 꾹 → `'R'` → 'rest' + L/R 캔버스 픽셀 차이 + 14박자 full play great·`feed +1.5`.
- 로컬: `qa_v2_v404.py` **17/17 PASS** · `qa_v2_v401.py` **28/28 PASS** · `qa_v2_v40.py` **44/44 PASS** · `qa_v2_v403.py` **32/32 PASS** (콘솔 0·예외 0·4xx/5xx 0).
- 라이브(`https://a01066671800-eng.github.io/cat-maker/v2/`): `qa_v2_v404.py` **17/17 PASS** · `qa_v2_v401.py` **28/28 PASS** · `qa_v2_v40.py` **44/44 PASS** · `qa_v2_v403.py` **32/32 PASS** (콘솔 0·예외 0·4xx/5xx 0). `qa_v2_v401.py` 1차 라이브 실행은 알려진 형제놀이 타이밍 플레이크로 23/25 → 재실행 28/28 PASS.
- 스크린샷·결과: `deliverables/길냥이메이커_v4_0_4_검증_2026-12-21/{local,live}/` (live: `01_어미젖꾹꾹이_왼발꾹_L프레임_순간_390x844.png`, `02_어미젖꾹꾹이_오른발꾹_R프레임_순간_390x844.png`, 캔버스 캡처 `01b/02b`, `qa_v404_live_result.json` 등).

## v4.0.5 (2026-12-21) — ⏱️🔥🛍️ 프메 실행창 5초 여유·⏸ 일시정지·활동별 매칭 + 직접 플레이 130% 보너스 강조 + 아지트 상점 바로가기

`APP_VERSION = 'v4.0'` 유지(패치 배포). 대선님 실플레이 피드백 2건(① 미니 실행창이 너무 빨리 지나가 직접 하기 어렵다 ② 미니게임 130% 보상이 더 크게 보여야 한다) + 추가 요청 2건(아지트 상점 바로가기 · 미니 실행창을 스케줄 활동에 맞게)을 반영했습니다.

### 1) `js/core/pm_stage_runner_v40.js` — 5초 여유 · ⏸ 일시정지 · 카운트다운
- `SLOT_DURATION_MS` 2500 → **5000ms (5초)**. 1x 기준 한 칸을 천천히 보며 [✋ 직접 해서 130% 받기]를 누를 여유 확보, 2x 배속은 2.5초로 유지.
- 헤더 `1x/2x` 옆에 **`⏸ 일시정지 / ▶ 재개`** 토글 추가 — 정지 중 카운트다운·진행바·고양이 움직임이 멈추고 재개하면 이어짐.
- 무대 우상단 **`⏱ 5.0초`** 카운트다운(0.1초 단위) + 진행바 10px 강화, `stage.dataset.remainingMs` 노출.
- `[✋ 직접 해서 130% 받기]` 버튼 15.5px·큰 패딩·주황 그라디언트·펄스 글로우 + 아래 `🔥 직접 플레이로 클리어하면 성장·엽전 130% (+30% 추가)!` 힌트.

### 2) 직접 플레이 130% 보너스 강조 (결과 카드 · 실행창 복귀 · 주간 정산)
- **미니게임 결과 카드 상단**(`js/ui/minigame.js` renderResult, `.mg-direct-bonus-box`): 직접 플레이 성공/대성공일 때만 `🔥 직접 플레이 130% 보너스 적용! (+30% 추가)` + 부제(기본 100% 대비 +30%) — 15.5px·250px+ 하이라이트 박스. ⚡ 번개 건너뛰기(0.7배)·실패에는 미표시.
- **실행창 복귀**(`.pm40-bonus-banner`): 직접 클리어 후 복귀하는 순간 `🔥 직접 플레이 130% 보너스 적용! (+30% 추가)` 배너 + 완료 칸 pill `🔥` 표시 + `✅ N칸 실제 결과 · … 🔥 130% 보너스` 한 줄(`data-actual-*`).
- **주간 정산 카드**(`js/ui/settle.js`, `.v40-settle-bonus-box`): 스케줄 결산 블록 상단에 같은 문구의 하이라이트 박스 + 직접 플레이 칸에만 `🔥 130%` 배지(`data-slot-boost="130"`, `data-direct-bonus-slots="1"`).

### 3) 미니 실행창을 스케줄 활동에 맞게 (`ACTIVITY_STAGE_PROFILES` · `activityStageBgKey`)
- **포즈 스프라이트**: 사냥/먹이수급=`{breed}_hunt.webp` · 영역순찰/다툼=`{breed}_angry.webp` · 훈련/그루밍=`{breed}_jump.webp` · 동네인사/알바=`{breed}_happy.webp` · 휴식/산책=`{breed}_sleepy.webp`(+💤 Zzz). 활동별 움직임(run·prowl·hop·rest)도 분리.
- **배경 매핑**(존재 파일 실측): 휴식·훈련=`bg_azit_shelter_{계절}` · 사냥=`bg_lot_morning`/`bg_lot_hunt`/겨울 `bg_alley_winter`/낚시 `bg_seaside_morning` · 영역순찰=담벼락 `bg_wall_climb`/기와지붕 `bg_rooftop_night`/골목 `bg_alley_{계절}` · 동네인사=`bg_alley_{계절}`.
- **실시간 연출·일치**: 활동별 고양이 대사 2줄(입장→중반 교체) · `📋 이번 칸 예고` 한 줄(성장 스탯 ±·엽전·사료·기분·생활 수치) · 실시간 `+스탯/+엽전` 팝업. 편성 시 엽전 굴림 rng를 미리 뽑아 예고·팝업과 실제 `applyScheduleSlot` 결과가 **정확히 일치**(engine.applyScheduleSlot `rng` 옵션 추가).

### 4) 아지트 상점 바로가기 (`js/ui/home.js`, `css/style.css`)
- 상단 HUD **`🪙 {coins}` 엽전 칩** 터치 → 아지트 상점 바로 열림(`role=button`, `data-shop-shortcut="hud-coins"`).
- 하단 버튼 줄을 **4칸**(`돌봄 · 추억 앨범 · 🛍️ 상점 · 메뉴`)으로 배치(`home-main-row four`, `data-shop-shortcut="dock"`), 390×844에서 줄바꿈 없음(11px/8.5px nowrap 실측).

### 5) QA · 배포
- 신규 `tools/qa_v2_v405.py` (27/27): 모듈·프로필·배경 파일 실측 + 390×844 실제 터치로 상점 바로가기 2종 → 9주차 3칸 편성 → 5초·일시정지 → territory_fight 실제 승리 → 결과 카드 130% 배지 → 복귀 배너 + 실제 결과 일치 → 주간 정산 130% 박스 + 자동 2·3칸 예고==실제.
- `tools/qa_v2_v40.py` 갱신 (51/51): 5000ms 상수 · 상점 바로가기 2종(스크린샷 포함) · 활동별 포즈/배경 매칭 · 일시정지 토글 · 복귀 130% 배너 + 실제 결과 · B-3 130% 비교에 고정 rng 적용.
- 로컬 ALL PASS: `qa_v2_v405.py` 27/27 · `qa_v2_v40.py` 51/51 · `qa_v2_v401.py` 28/28(1차 23/25 알려진 형제놀이 타이밍 플레이크 후 재실행) · `qa_v2_v403.py` 32/32 · `qa_v2_v404.py` 17/17.
- 라이브 ALL PASS(`https://a01066671800-eng.github.io/cat-maker/v2/`): `qa_v2_v405.py` 27/27 · `qa_v2_v40.py` 51/51 · `qa_v2_v401.py` 28/28 · `qa_v2_v403.py` 32/32 · `qa_v2_v404.py` 17/17 (콘솔 0·예외 0·4xx/5xx 0).
- 스크린샷·결과: `deliverables/길냥이메이커_v4_0_5_검증_2026-12-21/{local,live}/` (live: `01_아지트_상점바로가기_HUD엽전칩_하단버튼_390x844.png`, `02_상점바로가기_HUD엽전칩_터치_390x844.png`, `03_상점바로가기_하단상점버튼_터치_390x844.png`, `04_프메실행창_5초여유_활동매칭_영역순찰_390x844.png`, `05_미니게임결과카드_130보너스배지_390x844.png`, `06_실행창복귀_130보너스_하이라이트_390x844.png`, `07_실행창_휴식칸_쉼터배경_sleepy_Zzz_390x844.png`, `08_주간정산_130보너스_하이라이트_390x844.png`, `00_아지트_상점바로가기_버튼_390x844.png`(qa_v2_v40), `qa_v405_live_result.json` · `qa_v40_live_result.json` 등).

## v4.0.6 (2026-12-21) — ⏳🎮 휴식 게임 리메이크 · 중복 건너뛰기 정리 · 프메 실행창 10초 · 활동별 화면 연출

`APP_VERSION = 'v4.0'` 유지(패치 배포). 대선님 실플레이 피드백 4건(① 휴식 게임이 너무 쉽고 재미없다 ② 건너뛰기가 너무 많고 버튼 한 번으로도 넘어가 버린다 ③ 자동 진행이 너무 짧아 한 주가 15초면 끝난다 ④ 자동 진행 때 스케줄에 맞는 화면을 출력해 달라)을 반영했습니다.

### 1) 휴식 게임 리메이크 — `js/legacy/minigames/rest.js` (낮잠 재우기)
- **16초** 동안 진행. 고양이를 **꾹 누르면 링이 차오르고(1.5초)**, 링이 **골드 타이밍 존(72~100%)** 에 들어왔을 때 손을 떼면 **골골송 성공** → 깊은 잠 게이지 상승 + 콤보 증가(+6 + min(콤보, 6)점).
- 너무 일찍 떼면 `아직 잠이 덜 왔어…`(콤보 리셋·-1), 너무 오래 누르면(124% 초과) `뒤척…`(콤보 리셋·-6·잠시 링 정지).
- **방해 요소 3종**: 모기(🦟)·소음(🔊)·방해꾼(새)이 등장 → **톡 쳐서 쫓아내면** +4+min(콤보, 4)점·콤보 증가, 제한 시간 안에 못 쫓으면 `깼다…`(깊은 잠 -12·콤보 리셋). 방해물이 있는 동안에는 링이 멈춰 있어 손을 떼고 쫓아낸 뒤 이어서 누르면 된다.
- **난이도 연동**: 주차 스케일 `speedMultiplier`(방해물 제한 시간 2.7초 ÷ 배속) · `trapMultiplier`(출몰 주기 3.3초 ÷ 함정 배수) · `difficulty`. 뒤로 갈수록 방해물이 잦고 짧아진다.
- **등급**: 최종 `깊은 잠 %` 로 대성공(70+)·성공(45+)·아쉬움(20+)·실패 — 손놀림(타이밍·콤보·쫓기)에 따라 실제로 갈린다.
- **수채화 고양이 스프라이트 3포즈**(`assets/sprites/{breed}_{sleepy,happy,angry}.webp`)만 사용 — **도형 고양이 폴백 0건**(로드 전엔 달빛 오라만 표시). 방해물·뒤척임엔 `_angry`, 골골송엔 `_happy`, 평소엔 `_sleepy` 로 전환.
- 깊은 잠 게이지 바 + 성공/대성공 경계 눈금, 콤보 표시, 남은 시간 바, zzz·반짝·파문·하트 이펙트.
- `js/minigames/minigame_sunbeam_spot.js` — 도형 고양이 폴백 제거(수채화 3포즈), **구름 방해**(햇살을 가리면 유효 햇살 55%·획득 40% → 톡 치면 +25점), 0.5초 체류 콤보, 난이도별 구름 주기·지속·반경·햇살 속도 상향, 등급 기준 상향. `js/minigames/star_walk.js` — 별 낙하 속도·출현 빈도·등급 기준 상향.

### 2) 중복 건너뛰기 정리
- `js/ui/home.js`: 아지트 메인의 **`⏭ 이번 주 마감` 버튼 삭제**(스케줄을 편성·실행해야 주가 진행). 하단은 `동네로 나가기` 한 줄 전체 버튼으로 깔끔 정렬.
- `js/ui/schedule_ui.js`: 스케줄 시트의 **`⏭ 바로 주 마감` 버튼 삭제**(주 편성·실행 없이 주를 넘기던 중복 경로) · `showSlotIntro`의 `⚡ 번개 건너뛰기` 버튼 제거.
- `js/ui/minigame.js`: 미니게임 모달 상단 **`⚡ 번개 건너뛰기` 버튼 삭제**(남은 버튼: 그만두기만). 레거시 미니게임 config에 `difficulty` 전달 + 결과 `score` 전달.
- `js/ui/baby_minigame_bridge_v32.js`: 아기 미니게임 모달의 **`⚡ 건너뛰기` 버튼 부착 삭제**(X 닫기만).
- 프메 실행창의 자동 진행 100%는 그대로 유지(미니게임 내부 스킵 중복 제거).

### 3) 자동 진행 1칸 10초 — `js/core/pm_stage_runner_v40.js`
- `SLOT_DURATION_MS` 5000 → **10000ms (10초 · 3칸=30초)**. `2x 배속`은 5초/칸 유지. `⏸ 일시정지 / ▶ 재개`·`⏱ 10.0초` 카운트다운·진행바 유지.

### 4) 자동 진행 중 스케줄 활동별 화면 연출 강화 (`pm_stage_runner_v40.js` · `schedule_ui.js`)
- **배경**: `activityStageBgKey` 그대로 계절 일치 — 휴식·훈련=아지트 쉼터(`bg_azit_shelter_{계절}`), 사냥=공터(`bg_lot_morning`/`bg_lot_hunt`·겨울 `bg_alley_winter`·낚시 `bg_seaside_morning`), 영역순찰=골목(`bg_alley_{계절}`)·담벼락·기와지붕, 동네인사=골목·바닷가.
- **포즈·움직임 페이즈 전환**(10초): 입장(0~40%) → 중반(40~78%) → 후반(78~100%) — 사냥 `hunt(run) → jump(pounce) → happy(hop)`, 영역순찰 `angry(prowl) → jump(pounce) → angry(prowl)`, 인사 `happy(hop) → jump(pounce) → happy(hop)`, 훈련 `jump(hop) → happy(hop) → jump(hop)`, 휴식 `sleepy(rest) → sleepy(rest) → happy(hop)`(+후반 기지개에 Zzz 숨김). 대사도 3줄(입장→중반→후반)로 교체.
- **캔버스 미니 이펙트**(`.pm40-fx-canvas`) + **DOM 배지**(`.pm40-fx-dom .pm40-fx-badge`): 사냥=수풀 사이 질주 + 흙먼지·잎·스파크·💨🍃✨ / 영역순찰=경계 레이더 스캔 빔 + ❗경고·링·붉은 긴장 기운·👀⚡ / 동네인사=하트·반짝·음표·💛🎵 / 훈련=점프 링 펄스 + 별빛·✨⭐🫧 / 휴식=쉼터 낮잠 + Zzz·별빛·초승달·💤🌟🌙.
- `ACTIVITY_STAGE_FX`·`stage.dataset(fxType·poseSeq·motionSeq·phase·fxSpawned·fxParticles)` 노출(QA·접근성).

### 5) QA · 배포
- 갱신 `tools/qa_v2_v405.py` (**44/44**): 정적 실측(10000ms·프로필·FX·rest 리메이크·건너뛰기 제거) + 390×844 실제 터치로 ① 아지트 `이번 주 마감` 제거·정렬·상점 바로가기 ② 스케줄 시트 `바로 주 마감` 제거 ③ 10초 실행창·일시정지·페이즈 전환(angry→jump→angry)·캔버스/DOM 이펙트 ④ 영역 다툼 모달 `번개 건너뛰기` 0건·실제 승리 ⑤ 복귀 2칸 휴식 연출 → **리메이크 휴식 게임 실제 플레이**(꾹 누르기→골드 존에서 떼기 9회·콤보 x12·방해물 3회 쫓기→대성공 130%) ⑥ 3칸 사냥(hunt>jump) 2x 완료 → 주간 정산 직접 2칸 130% 배지·예고==실제.
- 갱신 `tools/qa_v2_v40.py` (**54/54**): 10000ms 상수 · 아지트 `이번 주 마감` 제거 · 미니게임 모달 `번개 건너뛰기` 0건 · 건너뛰기 없이 쥐잡기 콤보 직접 플레이(대성공) → 130% 배지·복귀 · 10초 일시정지 · 직접 칸 등급 배율(성공 130%/아쉬움 80%)·자동 100%·스킵 0건.
- `tools/qa_v2_v401.py` 형제놀이 자동 터치의 결과 버튼 오터치 레이스 가드(목표 12 달성 후 탭 중단·종료 직후 탭 중단) 추가.
- 로컬 ALL PASS: `qa_v2_v405.py` 44/44 · `qa_v2_v40.py` 54/54 · `qa_v2_v401.py` 28/28 · `qa_v2_v403.py` 32/32 · `qa_v2_v404.py` 17/17.
- 라이브 ALL PASS(`https://a01066671800-eng.github.io/cat-maker/v2/`, 커밋 `f2cca63` + `47e1e59`): `qa_v2_v405.py` 44/44 · `qa_v2_v40.py` 54/54 · `qa_v2_v401.py` 28/28 · `qa_v2_v403.py` 32/32 · `qa_v2_v404.py` 17/17 (콘솔 0·예외 0·4xx/5xx 0). `qa_v2_v401.py` 라이브 1·2차는 알려진 형제놀이 레이스(23/25) → 가드 반영 후 28/28.
- 스크린샷·결과: `deliverables/길냥이메이커_v4_0_6_검증_2026-12-21/{local,live}/` (live: `01_아지트_이번주마감제거_버튼정렬_390x844.png`, `02_프메실행창_10초_활동연출_영역순찰_390x844.png`, `03_프메실행창_영역순찰_페이즈1_덮치기_390x844.png`, `03b_프메실행창_영역순찰_페이즈2_경계_390x844.png`, `04_미니게임모달_영역다툼_건너뛰기제거_390x844.png`, `05_미니게임결과카드_130보너스배지_390x844.png`, `06_실행창복귀_휴식칸_쉼터배경_sleepy_Zzz_390x844.png`, `07_실행창_휴식칸_별빛_Zzz_후반대사_390x844.png`, `08_휴식게임_리메이크_진입_캔버스_390x844.png`, `09_휴식게임_방해물_등장_쫓아내기_390x844.png`, `10_휴식게임_골골송_콤보_390x844.png`, `11_휴식게임_결과_130보너스_390x844.png`, `12_실행창_사냥칸_수풀질주_이펙트_390x844.png`, `12b_실행창_사냥칸_페이즈1_덮치기_390x844.png`, `13_주간정산_직접2칸_130보너스_하이라이트_390x844.png`, `04b_직접플레이_쥐잡기콤보_결과카드_390x844.png`, `qa_v405_live_result.json` · `qa_v40_live_result.json` · `qa_v401/v403/v404_live_result.json` 등).

## v4.1 (2026-12-22) — 🗺️🎀🏆 무사수행 RPG · 액세서리 실제 착용(수채화 SVG) · 수확제 품평회

`APP_VERSION = 'v4.1'`. 프린세스 메이커의 핵심 3대 요소 — **무사수행(타일 탐험 미니 RPG)** · **외형/액세서리 실제 착용** · **수확제(계절 품평회 종목별 승부)** — 를 설계·구현·검증·배포했습니다.

### 1) 무사수행 — `js/data/musa_expedition_data_v41.js` + `js/ui/musa_expedition_v41.js` + `js/ui/town.js`
- 동네 상단에 눈에 띄는 **`⚔️ 무사수행 떠나기 (AP 1)`** 입구 카드 추가(기존 동네 지도·의뢰·상점·손맛 놀이·구역 민원 그대로 유지). 출발 시 `engine.startMusaExpedition()` 이 **행동력(AP) 1** 을 소모.
- **4개 테마 코스**: 골목길(1주차) · 시장 뒷골목(3주차) · 공원 숲(6주차) · 지붕 능선(10주차). 각 코스 **9칸 타일 보드** `🚩 시작 → 🐾 일반 → 🎁 보물상자 → 🛒 숨은 상인 → ⚔️ 야생 전투 → 🐾 일반 → ⚔️ 야생 전투 → 👑 구역 보스 → 🏁 완주` (3×3 뱀꼬리 배치, 현재 칸에 수채화 내 고양이 마커).
- **이동**: `🐾 한 칸 발걸음` / `🎲 주사위 (1~2칸)` · **HUD**: ❤️ HP · 🪙 획득 엽전 · 🧿 부적 · 📍 칸 위치 · AP · 🎒 전리품 실시간 표시.
- **타일 이벤트**: 🐾 발자국(엽전 1~4) · 🎁 보물상자(엽전 6~14 / 간식(츄르·염소우유) / **미보유 액세서리**) · 🛒 숨은 상인(할인 츄르 8🪙·할인 염소우유 24🪙·행운 부적 20🪙, 지갑에서 즉시 차감) · 👑 구역 보스(특별 엽전 + 명성 + 스탯).
- **턴제 미니 배틀**: `할퀴기`(야생) · `회피반격`(호기심 · 이번 턴 피해 절반 + 반격) · `위협포효`(순응 · 적 공격 약화) 3스킬. 적 성향 **야생형·순응형·호기심형** 상성(강함 ×1.5 / 보통 ×1.0 / 약함 ×0.7) · 적 의도(할퀴기·빠른 견제·무거운 공격·방어 태세) 표시 · 부적 보호막 12. 모든 적·보스는 `assets/sprites/{품종}_{포즈}.webp` 수채화 스프라이트만 사용(도형 고양이 0건).
- **안전 반영**: 모달 종료(마치기·그만두기·✕) 시 `engine.finishMusaExpedition()` 이 선언 횟수와 무관하게 1회만 정산 — 엽전·간식(`inventory`)·액세서리(`ownedAccessories` + 스탯 보너스)·스탯·명성(`fame`)을 상한/0 클램프 후 `save()` + `shell.refresh()`, `musaExpeditions` 기록 저장.

### 2) 액세서리 실제 착용 — 수채화 SVG 파츠 & 성장 단계
- `js/data/accessory_svg_v41.js`: 액세서리 **11종 전부**를 이모지가 아닌 **깔끔한 수채화풍 인라인 SVG 파츠**(그라데이션·먹선·하이라이트, viewBox 비율)로 제작. `accessories_data.js` 에 **동글 안경(face·눈/얼굴 70🪙) · 봄꽃 화관(head 95🪙) · 노을빛 어깨 망토(back·등/어깨 120🪙)** 3종을 추가해 **5부위(head·face·neck·chest·back)** 를 갖췄고 `shop_single_source.js` 가격표·슬롯 라벨을 맞췄습니다.
- `js/ui/accessory_ui.js`: `renderAccessoryOverlay()` 가 이제 SVG 파츠를 만들고, `layoutAccessoryLayer()` 가 **고양이 스프라이트 실제 박스** 기준 비율(부위별 x/y/크기 + 포즈별 오버라이드 happy·sleepy·hungry·jump·hunt·angry)로 배치합니다. 액세서리 시트 상단에는 **내 고양이 수채화 미리보기**를 새로 넣어 착용 즉시 5부위 파츠가 몸에 올라간 모습을 보여 줍니다.
- `js/stage/azit_stage.js`: **성장 단계(아기 0.72 → 꼬마냥 0.84 → 청소년냥 0.94 → 어른냥 1.0)** 를 `setGrowthStage()` 로 반영(`catEntityScale = ENTITY_SCALE × CAT_SCALE 1.60 × 성장 배율`) · 신난 꼬마냥·청소년냥은 깡충(jump) 자세, 어른냥은 단정한 앉은(happy) 자세 · `getCatBox()` 로 그려진 스프라이트 박스를 제공. `home.js` 는 매 프레임 `layoutAccessoryLayer()` 로 파츠를 고양이 몸에 붙이고, 우측 상단 **`🎀 액세서리`** 바로가기 버튼을 추가했습니다.
- `js/core/pm_stage_runner_v40.js` + `schedule_ui.js`: 프메 미니 실행창에도 **착용 액세서리 SVG 파츠**(`.pm40-cat-wrap .azit-acc-overlay`)와 성장 배율을 전달해, 점프→행복 포즈 전환 때마다 파츠 앵커가 함께 이동합니다.
- `js/ui/shop.js`: 🎀 꾸미기 탭에서 **액세서리 구매 즉시 그 부위에 자동 착용**(같은 슬롯 교체) + 보유 액세서리 `🎀 착용하기 / 착용 중 · 변경` 버튼 → 미리보기 시트. 메뉴 드로어 항목명도 **`🎀 액세서리 꾸미기`** 로 변경.

### 3) 수확제 — `js/data/harvest_contest_data_v41.js` + `js/ui/harvest_contest_v41.js` + `festival.js` · `town.js`
- 동네 상단 **`🏆 수확제 (계절 품평회)`** 입구 + **11·23·35·47주 계절 축제 마무리 화면의 `🏆 수확제 품평회 이어서 보기`** 버튼으로 같은 계절 추천 종목 품평회로 바로 연결(봄→애교 · 여름→무술 · 가을→퀴즈 · 겨울→길냥이 왕).
- **4종목**: ① 🌸 꽃단장 애교 대회(순응 0.55 + 유대 0.45 + **액세서리 착용 ×8, 최대 +32**) ② 🐾 영역 사냥 무술제(야생 0.6 + 체력 0.4) ③ 🧭 골목 탐험 퀴즈(호기심 0.6 + 기분 0.4) ④ 👑 종합 길냥이 왕(6스탯 균형 + 최저 스탯 균형 보너스 + 액세서리 +4/개).
- 계절 4종 × **수채화 라이벌 3마리(12마리)** — 도입 화면에서 내 고양이와 나란히 소개. **3라운드(예선→표현→피날레)** 동안 점수 게이지가 0.85초 트랜지션으로 차오르며 누적 점수·실시간 순위(🥇🥈🥉) 갱신. 같은 주차·스탯·종목이면 결과가 결정적으로 동일(`simulateHarvestContest` 순수 함수).
- **보상**: 1등 금상 🥇(+120엽전 · 명성 +30) / 2등 은상 🥈(+70) / 3등 동상 🥉(+35) / 4등 참가상 🎗️(+15) → `engine.applyHarvestContestResult()` 가 `state.trophies` 에 **계절·종목 트로피**를 저장(같은 계절·종목은 중복 저장 없이 **최고 등급 업그레이드** + `count`), `state.fame`·`harvestContests` 기록.
- **트로피 확인**: 품평회 종목 선택 화면 상단 진열장 + **☰ 메뉴 > 수첩** 의 `🏆 수확제 트로피` 섹션(`v35_journal_ui.js`).

### 4) QA · 배포
- 신규 **`tools/qa_v2_v41.py` (85/85 PASS)** — 390×844 · `has_touch` · CDP 실제 터치:
  - 정적/모듈 실측(APP_VERSION v4.1 · 4코스 9칸 · 스킬 3종 상성 ×1.5/×0.7 · 숨은 상인 · 적/보스/라이벌 스프라이트 파일 존재 · 4종목·상금·액세서리 보너스·시뮬레이션 · SVG 11종 5부위 · 정적 소스 가드 · 도형 고양이 0건).
  - 동네 상단 입구 2종 + 기존 내비/구역 민원 유지 → 무사수행 코스 선택 → 출발(AP 3→2) → 🎲 주사위 2칸 → 🎁 액세서리 → 그만두기(안전 반영) → 재출발(AP 2→1) → 한 칸씩 9칸 완주: 발자국 +3🪙 → 보물상자(방울 리본) → 숨은 상인 츄르 8🪙(지갑 300→292) → 야생 전투 턴제(위협포효 32→17·HP 94→90 → 회피반격 격파 +8🪙) → 2차 전투(할퀴기 ×1.5 38→6·HP 90→84 → 격파 +10🪙) → 구역 보스 3턴(방어 경감 56→42 → 42→19·HP 84→78 → 격파 +35🪙·명성 +12) → 🏁 완주(+10🪙·명성 +5) → 지갑 300→358 · 명성 17 · 야생 +6/순응 +2/호기심 +2/유대 +10(액세서리) · 츄르 +1 · 액세서리 +1 · 기록 저장.
  - 상점 🎀 꾸미기 11종 → 5부위(방울 리본·동글 안경·봄꽃 화관·단풍 브로치·노을빛 어깨 망토) 구매 즉시 착용(지갑 500→70) → 미리보기·아지트 고양이 몸에 SVG 파츠 5부위 정확 배치(이모지 0, 앵커 오차 ≤3px, 부위 순서 검증) → 고양이 확대 컷 저장.
  - 성장 단계 4단계 크기(1.405→1.640→1.835→1.952)·자세(jump/happy) → 프메 미니 실행창 액세서리 5부위(jump→happy 포즈 전환 추적·성장 배율 0.94).
  - 수확제 4종목 전부 실제 터치로 3라운드 게이지·실시간 순위·최종 결과 → 겨울 기준 애교 1위 금상(120🪙·명성 30) · 무술 3위 동상 · 퀴즈 2위 은상 · 길냥이 왕 1위 금상 → `state.trophies` 4개·수첩/품평회 진열 확인.
  - 11주차 봄 축제(벚꽃 야시장) 마무리 → `🏆 수확제 품평회 이어서 보기` → 봄 추천 종목(꽃단장 애교 대회 · 라이벌 꽃님·개나리·진달래) 소개 화면 즉시 오픈.
  - 콘솔 오류 0 · 페이지 예외 0 · 4xx/5xx 0.
- 기존 회귀 호환: `qa_v2_v40.py`·`qa_v2_v405.py` 버전 배지 v4.1 허용, `qa_v2_v40.py` town 터치에 `scroll_into_view_if_needed` 추가(상단 입구 2종으로 밀린 구역 민원 버튼 대응).
- 로컬 ALL PASS: `qa_v2_v41.py` **85/85** · `qa_v2_v405.py` **44/44** · `qa_v2_v40.py` **54/54** · `qa_v2_v401.py` **28/28** · `qa_v2_v403.py` **32/32** · `qa_v2_v404.py` **17/17** (콘솔 0·예외 0·4xx/5xx 0).
- 라이브 ALL PASS(`https://a01066671800-eng.github.io/cat-maker/v2/`, 커밋 `b03b46c`): `qa_v2_v41.py` **85/85** · `qa_v2_v405.py` **44/44** · `qa_v2_v40.py` **54/54** · `qa_v2_v401.py` **28/28** · `qa_v2_v403.py` **32/32** · `qa_v2_v404.py` **17/17** (콘솔 0·예외 0·4xx/5xx 0).
- 스크린샷·결과: `deliverables/길냥이메이커_v4_1_검증_2026-12-22/{local,live}/` (`01_동네_상단_무사수행_수확제_입구_390x844.png` … `24_축제에서_수확제_품평회_연결_390x844.png`, `14b_아지트_고양이_액세서리_확대.png`, `qa_v41_result.json` 등).

## v4.1.1 (2026-12-22) — ⚔️🏆 '영역 확장' · '길냥이 타이틀전'(3종목 · 계절 1회) 개편 + 뮤즈 v4.1 감점 5항목 마감 정비

`APP_VERSION = 'v4.1.1'` · `index.html <title>` = **길냥이 메이커 v4.1.1**(`2.0` 표기 제거). 대선님 확정 용어 개편(무사수행 → **영역 확장**, 수확제/계절 품평회 → **길냥이 타이틀전**)과 뮤즈 v4.1 감점표(7.8점) 5항목을 반영했습니다. 새 시스템·새 일러스트 없음 · 메인 화면 버튼 수 그대로(아기 5개 · 5주차 이후 8개, v4.1과 동일).

### 1) `무사수행` → `영역 확장` 전면 개편
- `js/data/musa_expedition_data_v41.js` · `js/ui/musa_expedition_v41.js` · `js/ui/town.js` 유저 노출 문구 전수 교체: 타일 `⚔️ 텃세 대결` · `👑 구역 대장냥`, 전투 카드 `우리 고양이`, 완주 `내 구역 확보!`, 패배 `영역 확장 실패…`, 동네 입구 `⚔️ 영역 확장 떠나기 (AP 1)`.
- 유저 노출 7개 파일(무사수행·타이틀전 데이터/UI, town, festival, 수첩)에서 `무사수행 · 수확제 · 품평회 · 야생 전투 · 구역 보스 · 나 · 용사` **0건**(기존 세이브 키·함수명·`data-*` 속성은 하위호환 유지).
- 전투 HP 소수점 표기(`92.80000000000001/92.80000000000001`) 제거 — 최대 HP·피해 정수 반올림.

### 2) `수확제` → `길냥이 타이틀전` (3종목 · 계절 1회)
- **3종목**: ① 🌸 애교 대회(순응+유대+액세서리) ② 🐾 무술제(야생+체력) ③ 👑 길냥이 왕(6스탯 균형) — 탐험 퀴즈 종목 제거.
- **개최 주기**: 계절 축제 주간 **11주 봄 · 23주 여름 · 35주 가을 · 47주 겨울**에만 개최(1~4주 아기 제외, `TITLE_MATCH_WEEKS_V41`). 동네 입구는 비개최 주에도 버튼 유지 + `다음 타이틀전: N주차` 안내, 입장 시 `NOT_HOST_WEEK` / `BABY_WEEK` 안내 화면.
- **한 계절 1회 · 1종목만**: `state.titleMatchSeasons.{spring,summer,autumn,winter}` 에 출전 기록 저장(구 세이브 자동 보정) · `canEnterTitleMatch()` · `engine.applyHarvestContestResult()` 중복 출전 거부(`ALREADY_ENTERED`) · 결과 화면의 '다른 종목 도전' 버튼 삭제.
- 계절 타이틀 `봄/여름/가을/겨울 길냥이 타이틀전 · 벚꽃/불꽃/달맞이/첫눈 무대`, 수첩 트로피 섹션 `🏆 길냥이 타이틀전 트로피`.
- `js/ui/festival.js`: 축제 완료 뒤 자동 연결 삭제 — 주 버튼 `축제 마치기` + 보조 버튼 `🏆 길냥이 타이틀전 보러 가기`(누르면 3종목 선택 화면만 열림, 종목 소개 강제 진입 ×).

### 3) 뮤즈 v4.1 감점 5항목 (대선님 확정안)
1. **스케줄 기본값 유지 + 100%/130% 숫자 병기 + 실패 보상 0** — 자동 진행 기본 유지. 편성 시트 각 칸에 `🤖 자동 100%: …` / `✋ 직접 130%: …`(같은 기준값의 ×1.3 반올림, 동네인사 엽전 +7→+9 · 사냥 +2→+3) + 안내문 `자동 진행 = 보상 100% · 직접 플레이 성공 = 성장·엽전 130% (+30%) · 직접 실패·0점 = 보상 0`, 실행 버튼은 시트 하단 고정. 실행창은 배지 `자동 100%` · 예고 한 줄에 `🤖 자동 100%` + `✋ 직접 130%면: …` · 힌트 `실패·0점은 보상 0`. `calculateScaledOutcome` 에서 아쉬움/실패/C/0점은 **성장·엽전 0**(음수 시소 소모는 100% 유지, 사료는 유지). 미니게임을 열었다가 그만두기로 돌아오면 실패가 아니라 자동 100% 처리. 실패해도 진행 정지·굶김·게임오버 없음.
2. **강제 서사 주당 최대 1회** — `PACING_CONFIG` 최소 간격 3→**6주** · 12주 창 최대 4→**2회**, 꿈 자동 팝업 간격 4→**8주**. 꾹꾹이(`checkKneadingEvent`)도 `canTriggerForcedChain` 게이트 + 기록, 2주차 첫 개안·5주차 성장 전환도 그 주의 1회로 계산. 52주 자동 시뮬 4개 편성 실측: 강제 서사 주당 최대 **2회 → 1회**, 서사 있는 주 **32~35/52 → 22~26/52**, 평균 **0.63~0.73 → 0.42~0.50회/주**. 주에 밀린 꿈은 꿈 수첩에, 초과 서사는 주간 정산 뒤 접힌 `📖 이번 주에 미뤄 둔 이야기 N편 (원할 때 펼쳐 보기)` + '수첩에서 펼쳐 보기' 버튼으로만 노출.
3. **액세서리 표시 일관성** — 점프/으르렁 자세 목 앵커 오차 수정(`jump neck (0.45, 0.60, 0.48)` · `angry neck (0.45, 0.64, 0.42)` — 입 근처 → 목덜미). 공용 헬퍼 `decorateAvatarHost()` 로 **영역 확장 텃세 대결 카드** · **타이틀전 소개/라운드/결과 카드**의 내 고양이 아바타에 아지트·실행창과 같은 `layoutAccessoryLayer` 배치로 파츠 표시(리본·꽃관 2부위 실측). 표시 장면: 아지트 메인·꾸미기/상점 미리보기·프메 실행창(점프 포함)·영역 확장 텃세 대결·타이틀전 3화면. 미표시(의도): 영역 확장 보드 미니 마커(34px)·정산 컷·서사/컷신·축제/이벤트 아트·미니게임 내 캔버스·앨범·엔딩(별도 일러스트/사진 연출 — 개선 후보로 기록).
4. **엽전 경제 압박 완화 + 상한 증가 표시 숨김** — 골목의 인심 주 **4엽전** 복원 · 기본 사료·모래비 5/6/7→**4/5/6** · 소모품 8→**6** · 주간 수면 체력 회복 **+15** · 비휴식 활동 체력 소모 7/6→**4/3** · 새 주 시작 시 강행군 카운트 초기화(휴식 칸 없는 '균형형' 편성이 매주 위기 말썽으로 파산하던 버그 수정). **52주 자동 수지 시뮬(영역 확장·타이틀전 0회, 기본 돌봄+주간 스케줄 자동 100%)**: v4.1은 '균형형' 편성이 `bad_sick`(30주 엽전 0) → v4.1.1은 4개 편성(기본·균형·순종·야생) 모두 **파산 0 · 최저 엽전 16 · 건강 100 · 엔딩 happy/normal/wild · 최종 엽전 177~438**. 상한 도달 수치(유대 500 · 기분/배부름/청결/건강/체력 100)는 편성 예고·드림 선택지·민원 연작 보상·희귀 순간·영역 확장 요약에서 증가 표시를 숨김(남은 만큼만 표시) — `stat_display_v411.js` · `resolveDream`/`resolveSerialEpisodeChoice`/`finishMusaExpedition` 실제 반영분 반환.
5. **개발용·불일치 문구 & 토스트 겹침 정리** — `해금 n/17종` → `미니게임 n종 열림`/`열린 놀이 n종`(`schedule_ui`·`minigame`·`settle`), `수채화 SVG 파츠`·`폴라로이드 720×960` 제거, 영역 확장 전리품 내부 키(`churu` 등) → `🍥 츄르`/`🥛 염소우유`, 평가전 제목 `청소년냥/어른냥` 접두어 제거(어른냥 주차 불일치 0). 토스트: 동네/시트 = HUD·시트 위쪽 바깥(`safe + 68px` / `safe + 8px`), 메인 아지트 = 실제 `.azit-top` 높이 아래(측정), 중앙(엔딩형) 오버레이 = 하단 배치 — 네 상황 모두 겹침 0 실측.

### 4) QA · 배포
- 신규 **`tools/qa_v2_v411.py` (60/60 PASS · 로컬·라이브)** — 390×844 · `has_touch` · CDP 실제 터치: 정적/모듈 실측(버전·용어 0건·3종목·개최 주차/가드·앵커·밸런스 상수·실패 0원·상한 헬퍼·개발 문구 0건) + 동네 게이트(5주 비개최) + 영역 확장 코스 선택→보드→텃세 대결(액세서리 2부위 실측)→종료 토스트 + 타이틀전 11주 개최(3종목→소개→3라운드→결과·트로피·`titleMatchSeasons.spring` 기록) + 같은 계절 재출전 차단(게이트/시트/엔진) + 비개최 주(20주→23주차, 3주 아기→11주차) + 축제 선택 버튼 + 스케줄 편성 100%/130% 병기→실행창→정산 + 엔진 실패 0원/직접 130% 실측 + 상한 표시 숨김 + 토스트 4상황 비겹침 + 어른냥(40주) 평가전 문구 + 런타임 문구 스캔 + 52주 수지·서사 시뮬 4편성 + 콘솔 0/예외 0/4xx·5xx 0.
- 회귀 최신화: `qa_v2_v405.py`·`qa_v2_v40.py` 버전 허용에 `v4.1.1` 추가. 로컬 ALL PASS: `qa_v2_v411.py` 60/60 · `qa_v2_v405.py` 44/44 · `qa_v2_v40.py` 54/54 · `qa_v2_v401.py` 28/28 · `qa_v2_v403.py` 32/32 · `qa_v2_v404.py` 17/17.
- 라이브 ALL PASS(`https://a01066671800-eng.github.io/cat-maker/v2/`, 커밋 `c285aee` + `ffc74d8`): `qa_v2_v411.py` **60/60** (콘솔 0·예외 0·4xx/5xx 0).
- 스크린샷·결과: `deliverables/길냥이메이커_v4_1_1_검증_2026-12-22/{local,live}/` (`01_메인_아지트` · `02_동네_비개최주_영역확장_타이틀전` · `03_토스트_동네_HUD비겹침` · `04_영역확장_코스선택` · `05_영역확장_텃세대결_액세서리` · `06_동네_타이틀전_개최주` · `07_타이틀전_3종목_선택` · `08_타이틀전_소개_라이벌_액세서리` · `09_타이틀전_3라운드_점수게이지_액세서리` · `10_타이틀전_결과_트로피` · `11_타이틀전_출전완료_안내` · `12_축제_타이틀전_선택버튼` · `13_스케줄_자동100_직접130_비교` · `14_실행창_자동100_직접130_예고` · `15_주간정산` · `16_상한도달_유대증가표시_숨김` · `17_토스트_시트열림_비겹침` · `18_토스트_엔딩형_하단배치_비겹침` · `qa_v411_live_result.json`).

## v4.2 (2026-12-22) — 4대 핵심 통합 미니게임(사냥놀이 · 어미젖 꾹꾹이 · 담요 꾹꾹이 · 영역 다툼 v2.1) + 상황 선택 보너스 + '다른 동네로 떠난 길냥이' 엔딩

`APP_VERSION = 'v4.2'` · `index.html <title>` = **길냥이 메이커 v4.2**. 대선님이 직접 검증한 독립 프로토타입 4종을 `/v2/` 에 통합하고, 아기 시절·본편 5종 스케줄의 보릿고개를 실제 놀이/선택으로 채웠습니다. 메인 화면 버튼 수 유지(아기 5 · 5주차 이후 8).

### 1) 4대 핵심 미니게임 통합 (`js/minigames/integrated/*_v42.js` · `js/ui/schedule_minigames_v42.js`)
- **어미젖 꾹꾹이** (1~4주차 돌봄 · `knead_proto` v2): L/R 리듬 → `우유가 퐁!` → `mom_drink` 프레임 + 대형 `TAP!` + `👇 여기 연타! · 꾹 눌러!` + 비겹침 `쪽쪽!` 패드.
- **사냥놀이** (5주차+ `사냥` · `hunt_proto`): 수채화 들판 + 먹잇감 5종/위험물 2종 · 시작+`3→2→1→사냥!` 카운트다운 · 점프 덮치기 · 히트스톱 · 5콤보 피버 ×2 · **독두꺼비(보라)/가시벌레(붉은) 위험 테두리 링 + `!`** 추가.
- **담요 꾹꾹이** (5주차+ `휴식` · `blanket_proto`): 7품종 `_L/_R/_both` · 싱글·양발 동시 `양발 꾹!`·`꾹~ 홀드!` · 골골송 폭발 → `쓰담쓰담!` 보너스(체력 회복 + 츄르 보너스).
- **영역 다툼 v2.1** (5주차+ `영역 순찰` · `duel_proto` `fc739de`): 석양 골목 + 수채화 버스트 · 대형 `막기!/냥펀치!/회피!/✋ 기다려!` 콜아웃 + 버튼 큐 글로우 · HP 8/11/14(난이도 1/2/3) · 러시 2~3연타 · 5콤보 필살(5타 상한 · 러시 중 끼어들기 수정).
- 공통: `mount(container, ctx)` → cleanup · `ctx.done({score, grade, bonus, stats})` · **시작 버튼 + 카운트다운** · **음소거 상태를 메인 `CM.audio.setMuted` 와 동기화** · 전용 전체 화면 레이어(`.game-layer.v42-game-layer`) + 상단 `그만두기`(자동 100% 안전 처리).
- 자산은 프로토타입 원본(수채화 배경·투명 누끼·프레임)을 `assets/art/minigames/{hunt,knead,blanket,duel}/` 로 복사해 쓰고 품종 스프라이트는 기존 `assets/sprites/` 를 재사용.
- 등급 매핑: 프로토타입 S/A/B/C → `/v2/` `대성공/성공/성공/아쉬움`(아쉬움=0점 → 보상 0, v4.1.1 규칙 유지).

### 2) 아기 시절·스케줄 5종의 상황 선택 보너스
- 1~4주차: `쭙쌙이 쓰다듬기`·`그루밍 재우기`·`형제들과 놀기` 미니게임 루프를 폐지하고 **짧은 수채화 2택 선택 순간**(각 2종 · 정답 `careWeight 1.5` / 오답 `1.0`)으로 교체.
- 5주차+ `동네 인사`·`훈련`: PM 실행창 안에서 **2택 상황 선택 카드**가 10% 시점에 뜨고 86% 시점에 시간초과 → 정답 **120~130% 보너스** · 무시/시간초과 = 자동 100%.
- `영역 확장`·`길냥이 타이틀전`·구역 민원·연작 스토리·액세서리·추억 앨범·`graduatedCats` 기존 기둥은 그대로.

### 3) 살림 위기 긴장 + '다른 동네로 떠난 길냥이' 엔딩 (`js/core/moved_away_v42.js`)
- 조건(주간 결산): `(엽전 ≤ 0 AND 배부름 ≤ 35)` 또는 기본 사료·돌봄비 미납 — **연속 3주**.
- 1주차 `⚠️ 살림이 빠듯해요! (1/3주)` · 2주차 `⚠️ 이대로면 떠나갈지 몰라요! (2/3주)` (정산 배너 + 아지트 배지 + `사냥놀이·구역 민원` 회복 안내) · 3주차 `moved_away — 다른 동네로 떠난 길냥이`: 기질·성향별 2~3줄 **소문 카드**(*"며칠 뒤, 옆 동네 시장 생선가게 할머니에게서 소문이 들려왔다…"*).
- `ENDINGS`·`ENDING_ACHE` 등록 · `ALBUM_CATALOG` `ending_moved_away`(일러스트 `end_depart__*`) · `ENDING_EPILOGUES.moved_away` · `graduatedCats` 저장 · `seenEndings` 기록.
- 버그 수정: `albumCondMet` 의 엔딩 컷 조건이 객체 `state.ending` 을 문자열과 비교해 엔딩 앨범 컷이 열리지 않던 문제 → id/`seenEndings` 비교로 수정(모든 엔딩 도감 컷 해금).

### 4) 문구 정리
- `동네인사 / 알바` → **`동네 인사`**(밸런스·실행창·경제·보상 라벨 전수) · `열린 놀이 N종`/`해금 N/17종`/`미니게임 N종 열림`/정산 해금 배너 제거 · 메인 버튼 수 유지.

### 5) 검증 (`tools/qa_v2_v42.py` · 390×844 DPR2 CDP 터치)
- 정적/모듈 실측 15항목: 버전/title · 모듈 4종 mount · 위험 테두리/결과 확인/카운트다운/_both · 음소거 동기화 · moved_away 단위 판정/회복 리셋 · 엔딩 등록·앨범 해금 · 상황 선택 6종(정답 1개·120~130%) · 아기 선택 순간 · 5활동 매핑 · '알바'/'종 열림' 0건 · 신규 자산 30종 HTTP 200.
- 52주 시뮬: 균형 4편성 52주 완주 · **부당 moved_away 0 · 살림 위기 0회** / 무모한 지출+방치 → 1/3 → 2/3 → 3주 연속 `moved_away` · 소문 3줄+ · 앨범 등록.
- 실제 플레이: 1주차 어미젖 꾹꾹이(시작→3·2·1→리듬→우유 퐁→쪽쪽! 터치) → 수채화 2택 → 2주차 → 5주차 스케줄 시트 문구 → 사냥놀이(위험 테두리·포획·130%) → 담요 꾹꾹이(양발 꾹·골골송 폭발→쓰담쓰담·체력 회복·130%·츄르) → 훈련 상황 선택(정답 130%) → 정산 → 6주차 영역 다툼 v2.1(대형 콜아웃·승리·130%) → 동네 인사 시간초과 자동 100% → 살림 경고 1/3 → 2/3 → 소문 엔딩 카드 → 앨범/graduatedCats.
- 콘솔 오류 0 · 페이지 예외 0 · 4xx/5xx 0 · 로드 이미지 `naturalWidth > 0`.
- 스크린샷·결과: `deliverables/길냥이메이커_v4_2_검증_2026-12-22/{local,live}/` (`01_아지트_v42_390x844.png` · `02_어미젖꾹꾹이_통합_390x844.png` · `03_사냥놀이_위험테두리_통합_390x844.png` · `04_담요꾹꾹이_통합_390x844.png` · `05_영역다툼_대형안내_통합_390x844.png` · `06_스케줄_문구정리_알바제거_390x844.png` · `07_다른동네소문_엔딩_390x844.png` · `qa_v42_result.json`).

## v4.4 (2026-12-23) — 자동 실행 활동 수채화 294장(7품종 × 42장) + 뮤즈 v4.3.2 지적 3건 + 알밤2호·자체 검증 잔여 5건 통합

`APP_VERSION = 'v4.4'` · `index.html <title>` = **길냥이 메이커 v4.4** · 캐시 쿼리 `?v=440`. 새 메뉴·새 재화·새 미니게임 0 · 메인 버튼 수 유지(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·4개 독립 프로토타입 무변경 · 피클 `images` 명령 미사용(294장은 이미 생성된 스테이징 원본 그대로 복사).

### 1) 자동 실행(스케줄 실행창) 활동 수채화 294장 통합
- `assets/art/stage/{cheese,black,calico,tuxedo,white,tabby,brown}/` — 품종별 42장(768×576 WebP · `hunt` 8 · `patrol` 8 · `social` 10 · `train` 8 · `rest` 8). 치즈는 `batch1`(hunt·patrol 16) + `batch2`(social·train·rest 26), 나머지 6품종은 `breeds/{breed}` 원본과 MD5 일치.
- 신규 `js/data/stage_art_catalog_v44.js` — 42장 목록(활동·계절 태그 `spring/summer/autumn/winter`·짧은 상황 캡션) · `state.breed` → 폴더 매핑(`mackerel→tabby`, `brown_tabby→brown`, 나머지 동일) · `pickStageArtV44`(최근 같은 활동 4장 회피 · 계절 일치 4배·무태그 2배·불일치 1배 가중 · 상황 선택 `artStem` 고정 · `cheesePath` 폴백 경로) · `pushStageArtHistoryV44`.
- `js/ui/schedule_ui.js` — 실행할 칸마다 수채화 선택 → `state.stageArtHistory`(최대 16) 기록 → 슬롯 `stageArt` 로 전달. `js/core/store.js` 에 `stageArtHistory` 기본값·옛 세이브 보정.
- `js/core/pm_stage_runner_v40.js` — 무대를 4:3(`aspect-ratio: 4/3`) 수채화 카드로: `<img class="pm40-stage-art">` `object-fit: cover` + 은은한 줌 연출 + 아래 `🖼️ N칸 · 활동 | 짧은 상황 캡션`(`data-scene-caption`). 수채화 로드 시 그림 속 고양이가 주인공이라 스프라이트 레이어 숨김. `onerror` → 1차 `cheese` 동일 파일명(`data-stage-art-fallback="cheese"`), 그것도 없으면 기존 배경+스프라이트 폴백. 상황 선택 카드에도 그 상황의 수채화(200px 4:3) 표시.
- QA 데이터 속성: `data-stage-art`, `data-stage-art-state(loaded|fallback-cheese|none)`, `data-stage-art-stem/breed/activity/forced/season-match`, `data-scene-caption`, `data-choice-art`.

### 2) 뮤즈 v4.3.2 지적 3건
1. **2택 선택지 3주 기계 반복 해소** — `js/ui/schedule_minigames_v42.js` `V42_CHOICE_EVENTS`를 활동별 10종(동네 인사 10 · 훈련 10 = 총 20상황 · 2택 40개)으로 확장, 모든 상황에 수채화 1:1 `artStem`(social_01~10 · train_01~08, 훈련 2종은 랜덤). `choiceEventFor` = 최근 **6주** + 활동별 최근 **4회** 쿨다운 + 가중 랜덤(미등장 3 · 등장 1), 상태+주차+칸 씨앗의 결정적 난수(미리보기 = 실제 실행). 20주 연속 실측: 고유 10종 전부 등장 · 최단 재등장 **7주** · 최근 6주 반복 0 · 3주 고정주기 아님. 기록 상한 24→120.
2. **타이틀전 난이도 적정선** — `js/data/harvest_contest_data_v41.js` 라이벌 전력 `v4.3.1`(과다)↔`v4.3.2`(과소) 중간: 봄 **44/40/36** · 여름 **55/51/47** · 가을 **64/60/56** · 겨울 **72/68/64**. 52주 시뮬(무버프/버프 도달표 · 12+8+8+6+4회) 실측은 아래 표.
3. **후반 엽전 남음(인플레이션) 완화** — 버프 간식 `item_catnip_churu`·`item_flower_jelly` **40→60엽전** (`shop_single_source.js`·`shop_npc_extra_data.js`), `economy_and_pacing_v31.js` `calcWeeklyUpkeep` 의 잔고 연동 자동 보충 지출을 큰 잔고 구간(170+)에서 한 단계씩 강화(200:19 · 250:21 · 320:24 · 400:28 · 500:40 · 650:54 · 800:70). **아지트 3단계 업그레이드 정가·할인 구조는 그대로**(Lv.2 보유 시 Lv.3 -20%). 60~130 구간은 기존과 동일해 초·중반 체감 밸런스 불변.

### 3) 알밤2호 & 자체 검증 잔여 5건
1. **`js/ui/shop.js` 가방 섹션 버프 가드** — `buffActive` 인 버프 간식의 `사용` 버튼 `disabled` + `🌸 적용 중` + 줄 아래 `🌸 적용 중 — 다음 1판 후 해제` 배지(`data-bag-use`, `data-buff-active`, `data-buff-active-badge`). 비활성 버프는 그대로 사용 가능.
2. **피로 경고 해제 문구/동작 일치** — `js/core/engine.js` `care('nap')`·`care('churu')`·소비간식 `useItem` 성공 시 `consecutiveWorkCount = 0` (기존 `rest_walk` 슬롯과 동일). `meta_town_and_tension_v40.js` 문구 `(해제: 휴식/산책 슬롯 1칸 실행 또는 낮잠·간식 돌봄/간식 먹이기로 쉬면 즉시 풀려요)`.
3. **수첩 일기 중복 회피** — `js/data/prop_reactions_diary_data.js` `stripDiaryWeekPrefix` 로 `{week}주차:` 접두사를 제거한 본문 + 템플릿 id 로 최근 6주와 비교(`pickWeeklyCatDiaryEntry` → `templateId` 저장). 겨울 후보가 5종뿐이라 8종 미만이면 일상·소품 태그를 풀에 합쳐 겨울 12주 연속 실측: 5주 내 동일 문장 0(고유 11/12).
4. **`js/data/achievements_data.js` '간식 재벌'** — `보유 엽전을 150개 이상 모았습니다. (보유 상한 9999엽전)`.
5. **엔딩 도감 25장 스크롤 UX** — `js/ui/album.js`: 헤더 `🏆 엔딩 도감 · 엔딩 수집 N / 25` + `펼쳐 보기 ▾`(기본 접힘, 카드 미렌더) → 펼치면 카테고리 탭 **전체 25 / 해피·우승 7 / 스타일 6 / 인연 3 / 히든·배드 9** + 필터 그리드 + 대표 컷 안내. `data-ending-dex-open/toggle/body/tab/card/ending-cat`.

### 4) 검증(`tools/qa_v2_v440.py` · 390×844 · 로컬·라이브)
- **52/52 PASS (로컬)** · 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0.
- 294장 전수 HTTP 200 · WebP 768×576 디코드 · 품종 폴더 42장씩 중복 0 · 7품종×5활동 35조합 커버 · 최근 4장 회피 연속중복 0 · 봄 사냥 200회 중 봄 태그 53회 > 타계절 40회.
- 자동 실행 실측: 고등어→`tabby` 4:3 로드·캡션·스프라이트 숨김 → 2칸 훈련 `train_04_high_jump`(상황 선택 카드 그림 일치 · 정답 130%) → 3칸 동네 인사 `social_04_bakery_smell`(그림·프롬프트 일치) · 세 칸 모두 다른 그림 · `stageArtHistory` 3장. 삼색이→`calico` 폴더 `patrol_05_lantern_night`. `tabby` 요청 차단 시 `cheese` 동일 파일명 폴백(`fallback-cheese`) 로드 확인.
- 52주 시뮬(파산 0 · 미납 0 전 편성):

| 편성(52주) | 최종 엽전 min/중앙/max | 수입 평균 | 지출 평균 | 비고 |
|---|---|---|---|---|
| 균형 자동 100% (12회) | 305 / **320** / 343 | 1267 | 978 | 엔딩 `allround_balance` |
| 균형 직접 130% (8회) | 368 / **379** / 415 | 1444 | 1090 | `allround_balance` |
| 기본 자동 (8회) | 157 / 162 / 189 | 885 | 766 | `normal` |
| 순종 직접 130% (8회) | 390 / 406 / 424 | 1347 | 806 | `happy` |
| 야생 자동 (8회) | 288 / 311 / 325 | 1150 | 895 | `wild` |
| 탐욕 출전(순종 직접+4계절 금상 상금 480, 6회) | 527 / **536** / 560 | 1822 | 1148 | 금상 4개 · `title_grandslam` |
| 탐욕 출전+버프 (4회) | 528 / 533 / 544 | 1829 | 1159 | `title_charm_star` |
| 탐욕 야생 출전 (4회) | 461 / 468 / 479 | 1726 | 1310 | `title_martial_champ` |

- 타이틀전 도달표(52주 · 무버프 → 버프 +15%):
  - **균형 자동**: 봄 무술 59.6·왕 51.0 금상 → 여름 무술 61.0·왕 61.1 금상 → 가을 무술 64.0·왕 69.6 금상 → 겨울 **왕 79.4 금상(1종목)**, 무술 65.7 3위·버프 75.6 1위, 애교 54.1 4위.
  - **균형 직접**: 봄 무술 60.4·왕 53.6 금상 / 여름 무술 61.6·왕 66.2 금상 / 가을 무술 67.8·왕 80.0 금상 / 겨울 무버프 **왕 92.6 금상 · 무술 70.2 2위 · 애교 67.9 3위**, 버프 시 애교 78.1 · 무술 80.7 · 왕 106.5 **3종목 모두 1위**.
  - **순종 직접(집중 육성)**: 봄 무술 63.5·왕 58.1 금상 / 여름 무술 62.6·왕 67.5 금상 / 가을 왕 74.7 금상(무술 61.4 2위→버프 70.6 1위, 애교 53.5 4위→버프 61.5 2위) / 겨울 애교 75.4·왕 83.0 금상 → 시즌별 금상 + 길냥이 왕 금상으로 **그랜드슬램** 도달(`title_grandslam`, 탐욕 시뮬 6/6).
  - (시드별 난수로 회차마다 ±1~2 차이. 위 수치는 `qa_v440_result.json` 1회차 실측.)
- 스크린샷·결과: `deliverables/길냥이메이커_v4_4_검증_2026-12-23/{local,live}/` (`01_자동실행_수채화_사냥_고등어` · `02_상황선택_수채화_일러스트매칭` · `03_자동실행_수채화_동네인사` · `04_품종전환_삼색이_순찰수채화` · `05_onerror_폴백_cheese수채화` · `06_가방_버프적용중_사용비활성` · `07_피로경고_배너_낮잠간식문구` · `07b_피로경고_낮잠후_해제` · `08_업적_간식재벌_9999` · `09_엔딩도감_기본접힘` · `10_엔딩도감_펼침_카테고리탭` · `qa_v440_result.json`/`qa_v440_live_result.json`).

## v4.4.1 (2026-12-24) — v4.4 버그·마감 8건 일괄 수정 (3사 공통 확인 항목)

`APP_VERSION = 'v4.4.1'` · `index.html <title>` = **길냥이 메이커 v4.4.1** · 캐시 쿼리 **`?v=441`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=441`. 새 메뉴·새 재화·새 시스템 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6, 조건부 특보 칩 별도) · 루트 `cat-maker/` v12.1·4개 독립 프로토타입 무변경 · 피클 내장 `images` 명령 미사용.

### 1) 업적 엽전 판정 단일 출처 (`간식 재벌`·`소박한 행복` 달성 불가 수정)
- `js/data/achievements_data.js` — `ach_rich_butler`(간식 재벌) `(s.gold ?? 0) >= 150`, `ach_minimalist`(소박한 행복) `week>=52 && (s.gold ?? 999) <= 100`. 어댑터 `js/core/achievements_rules.js` `achievementState()` 가 넘기는 `gold: state.coins` 한 곳만 읽는다(`s.coins` 참조 0).
- 실측: 150🪙 이상 `간식 재벌` 달성 · 149🪙 미달성 · 52주 80🪙 `소박한 행복` 달성 · 52주 150🪙 미달성 · UI 업적 시트에서 200🪙 보유 시 `간식 재벌 달성`, 52주 80🪙 시 `소박한 행복 달성`.

### 2) `아지트 목표` 구매 지출 원장 반영 (`무지출 52주` 오달성 차단 · 정의 정리)
- `js/core/district_requests_and_stories_v40.js` `purchaseLongTermGoal()` — 엽전 차감과 함께 `totalSpent`·`weekSpent`에 `item.price` 누적(`chargeItem`과 동일 규칙). `js/core/engine.js` `purchaseLongTermGoalV40()` 에 챌린지 `forbidShopPurchase` 잠금도 직접 구매 경로와 같게 적용.
- 지출 원장 정의: `totalSpent`/`weekSpent` = **상점·아지트 목표 직접 구매** 누적. **원터치 연속 돌봄의 자동 츄르·사료 구매는 `autoSpent` 로 분리**(`chargeItem(state,itemId,{auto:true})` · `engine.buy(item,{auto:true})` · `careWithInstantBuy`)해 `무지출 52주` 판정과 모순되지 않게 한다. 주간 자동 보충 유지비는 원래 원장 밖.
- `ach_no_spend_52` 문구를 기준과 일치: `상점·아지트 목표에서 직접 구매한 적 없이(자동 보충·원터치 자동 구매 제외) 52주를 완주했습니다.` (`store.js` `totalSpent/weekSpent/autoSpent` 주석·옛 세이브 보정 포함.)
- 실측: `week=52, coins=1000, totalSpent=0` → 아지트 목표 `포근한 손뜨개 둥지` 180🪙 구매 → coins 820 · **totalSpent 180 · weekSpent 180** · 업적 시트 `무지출 52주` **미달성**. 자동 구매 12🪙는 `autoSpent` 12·totalSpent 0 유지. 사료 4🪙 직접 구매는 totalSpent 4.

### 3) 아기 1~4주 돌봄 2택 순간 연속 반복 해소
- `js/ui/schedule_minigames_v42.js` `babyStoryMomentFor()` — `(week + seq) % 2` 제거. **활동별 누적 사용 횟수 + 최근 사용 ID 회피**(`state.babyStoryLog=[{week,actionId,storyId}]` · `store.js` 기본값·옛 세이브 보정) 기반. `openBabyStoryChoice()` 가 실제 선택 시에만 기록(나중에 하기 제외).
- 실측(빈 저장소 → 1~4주 실제 UI 돌봄 12회): 기록 8건 — 1주차 touch `touch_blanket` → 2주차 touch `touch_palm`(다름) → 4주차 `touch_blanket` · sleep `sleep_lullaby`→`sleep_groom`→`sleep_lullaby` · sibling `sibling_tail`→`sibling_sunbeam`. **연속 동일 순간 0건**(UI 로그·state 로그 모두).

### 4) 같은 활동 주 2칸 편성 시 선택지 중복·쿨다운 위반 수정
- `js/ui/schedule_minigames_v42.js` `choiceEventFor()` — `prior` 필터를 `week < w` 에서 **같은 주 앞선 칸(`week === w && slotIndex < slot`) 포함**으로 변경. 같은 주 두 칸은 서로 다른 상황, 뒤 주 쿨다운 계산에도 앞 칸이 반영된다. 밀집 편성에서 6주 쿨다운 풀이 비면 이번 주 사용 상황을 빼고 가장 오래전 사용 상황부터 고르는 폴백 추가.
- 실측: 표준 1칸×48주 최단 재등장 **7주**·위반 0 · 4주마다 같은 활동 2칸(60택) 같은 주 중복 **0**·6주 쿨다운 위반 **0**·최단 7주 · 매주 2칸(96택) 같은 주 중복 **0**·최단 5주(10종·주2칸 이론 최대 간격). 실제 UI 실행(훈련 2칸)에서 두 칸 이벤트 서로 다름 확인.
- **v4.5 문구 정리(알밤2호 S-2)**: 활동별 상황 풀은 10종이라 매주 2칸(주 2픽·48주 96택) 밀집 편성에서는 6주(12픽) 쿨다운이 물리적으로 불가(10<12) → **같은 주 중복 0 · 최소 9픽 간격(≈4.5~5주)** 이 실제 보장치다. 표준 1칸/주 편성에서만 최근 6주 회피가 지켜져 최단 7주가 된다. `schedule_minigames_v42.js`·`version.js` 주석도 같은 기준으로 정리.

### 5) `train_morning_stretch`·`train_puddle_step` `artStem` 연결
- `V42_CHOICE_EVENTS.train_groom` 의 `artStem: null` 2종 해소 — 훈련 수채화 8장은 다른 8상황과 1:1이라, 문구와 가장 맞는 기존 수채화를 지정: `train_morning_stretch → rest_08_belly_stretch`(아침 마루 기지개), `train_puddle_step → patrol_04_rainy_patrol`(빗물 웅덩이 뛰어넘기). 웅덩이 문구·정답 선택지 문구도 그림(뛰어오르기)에 맞춰 정리. `train_08_quiet_sit` 캡션을 상황 문구(`밥그릇`)에 맞춤.
- 실측: 20상황·40택 전부 `artStem` 존재·카탈로그 1:1·문구↔캡션 키워드 불일치 **0** · 48주×2활동 **96택 전수**에서 상황 그림 고정(`forcedStem`) = `artStem` · 불일치 **0/96**. UI: 훈련 2칸 '아침 기지개' → `rest_08_belly_stretch` 고정·캡션 `마루에서 기지개를 쭉…` ↔ 문구 일치, '웅덩이' → `patrol_04_rainy_patrol` 고정.

### 6) 반복 소비 간식 3종 피로 경고 즉시 해제
- `js/core/engine.js` `useItem()` repeat 분기 — `handmade_churu`(수제 참치 츄르)·`pollack_treat`(황태 수제 트릿)·`nutritious_food`(영양 사료) 사용 시 조기 return 전에 `consecutiveWorkCount = 0` · `fatigueCleared` 반환. 문구 `낮잠·간식 돌봄/간식 먹이기로 쉬면 즉시 풀려요` 와 동작 일치.
- 실측: 세 품목 각각 streak 4→0 · 경고 warning→normal · UI 홈 배너 표시→품목 사용 즉시 소멸(3종 모두).

### 7) `schedule_open` 이중 계측 제거
- `js/ui/home.js` 스케줄 버튼 핸들러의 `recordActualTouch('schedule_open')` 삭제, `js/ui/schedule_ui.js` `openScheduleModal()` 1곳만 기록.
- 실측: 홈 스케줄 버튼 1회 → `weeklyPacing.touchLog` 에 `schedule_open` **정확히 1건**·`actualTouches` 1.

### 8) 수채화 42장 계절 태그 확대
- `js/data/stage_art_catalog_v44.js` 계절 태그 6장(`hunt_01~04`·`rest_06~07`) → **41/42장**(`patrol_01_wall_watch` 만 중립). 각 그림 파일명·묘사에 맞춰 spring/summer/autumn/winter 지정 — hunt 8 · patrol 7 · social 10 · train 8 · rest 8, **5활동 모두 4계절 태그 보유**.
- 실측: 5활동×4계절 가중 선택 400회씩 — 해당 계절 그림 선택률이 무가중 비율(baseline)을 **20/20 조합 모두 상회**.

### 검증 (`tools/qa_v2_v441.py` · 390×844)
- **로컬 49/49 PASS** · 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 활동 수채화 294장 HTTP 200/768×576.
- 1주차 메인 버튼 4개 · 5주차+ 메인 버튼 6개(+조건부 특보 칩 1 = 7) 유지.
- **라이브 49/49 PASS** (`https://a01066671800-eng.github.io/cat-maker/v2/?v=441`, 커밋 `47bccfc`): 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0 — 로컬과 동일 49항목 전부 통과.
- 스크린샷·결과: `deliverables/길냥이메이커_v4_4_1_검증_2026-12-24/{local,live}/` (`01_아기1주차_돌봄순간` · `02_아기2주차_다른돌봄순간` · `03_업적_간식재벌_달성` · `04_아지트목표_구매_무지출미달성` · `05_훈련_기지개_상황수채화_일치` · `qa_v441_result.json`/`qa_v441_live_result.json`).

## v4.4.2 (2026-12-24) — 신규 엔딩 12종 품종별 수채화 84장(7품종 × 12종) 통합·배포

`APP_VERSION = 'v4.4.2'` · `index.html <title>` = **길냥이 메이커 v4.4.2** · 캐시 쿼리 **`?v=442`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=442`. 새 메뉴·새 재화·새 시스템 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·4개 독립 프로토타입 무변경 · 피클 내장 `images` 명령 미사용(이미 생성된 72장 원본을 그대로 복사).

### 1) 신규 엔딩 12종 × 6품종 = 72장 통합 (+ 치즈태비 12장 = 84장)
- `assets/art/endings/{black,calico,tuxedo,white,tabby,brown}/end_*.webp` — Gemini Pro로 생성 완료된 `downloads/v44_ending_art/breeds/{breed}/` 12장씩(총 72장 · 768×576 WebP)을 원본 MD5 그대로 복사.
- `assets/art/endings/cheese/end_*.webp` — 기존 치즈태비 원본 12장을 복제. **루트 `assets/art/endings/end_*.webp` 12장은 그대로 유지**(기존 경로 깨짐 0 · v4.3.1/v4.4 단일 수채화 경로 폴백).
- 폴더명은 `tabby`(고등어태비), 내부 `artSuffix`는 `mackerel` → `art_map.js` `endingBreedFolder()` 별칭으로 연결(`mackerel`·`tabby` → `tabby`, `brown_tabby`·`brown` → `brown`, `cheese_tabby` → `cheese`, 미지 값 → `cheese`).
- 12종 stem: `end_title_charm_star` · `end_title_martial_champ` · `end_title_grandslam` · `end_legend_hunter` · `end_alley_detective` · `end_sleep_monarch` · `end_rich_azit_butler` · `end_allround_balance` · `end_free_wanderer` · `end_happy_chubby` · `end_miser_safe_cat` · `end_cafe_mascot`.

### 2) 품종별 엔딩 분기 연결
- `js/data/art_map.js` — `ENDING_BREED_FOLDERS`(7품종) · `endingBreedFolder()` · `endingSingleBreedArt(albumKey, artSuffix)` · `endingArtFallback(albumKey, artSuffix)` 추가. `endingCoverArt()`·`endingArt()` 가 신규 12종에 대해 `assets/art/endings/{folder}/end_{id}.webp` 를 돌려준다. 기존 엔딩 13종은 종전대로 `assets/art/ending/{base}__{suffix}.webp` 유지.
- `js/ui/ending.js` — 엔딩 연출 화면이 현재 `e.breed.artSuffix` 에 맞는 품종 폴더 수채화를 자동 로드. `onerror` 2단 폴백: ① 루트 치즈태비 원본(`assets/art/endings/end_{id}.webp`) → ② 기존 `assets/art/ending/end_normal_local__cheese.webp`. QA용 `data-ending-breed`·`data-ending-art-src`·`data-fallbackTried`·`data-fallbackLevel`.
- `js/ui/album.js` — 추억 앨범 엔딩 도감 25종 카드가 현재 품종 폴더 수채화를 자동 로드(해금된 카드만 `img` 렌더 · `loading="lazy"` · `onerror` → 루트 치즈태비 원본 폴백). 카드에 `data-ending-art-src`·`data-ending-breed`, 이미지에 `data-ending-dex-art` 추가.
- **"※ 신규 12종 엔딩 일러스트는 치즈태비 대표 컷으로 표시됩니다" 안내 문구(`ending-dex-note`) 제거** — 이제 7품종 전수 전용 수채화를 지원한다.

### 3) 검증 (`tools/qa_v2_v442.py` · 390×844 · has_touch · DPR2 · 로컬·라이브)
- **로컬 42/42 PASS** · 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0.
- **라이브 42/42 PASS** (`https://a01066671800-eng.github.io/cat-maker/v2/?v=442`, 커밋 `2b22ac6`): 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0 — 로컬과 동일 42항목 전부 통과.
- **84장(7품종×12종) + 루트 치즈 원본 12장 = 96장 전수 HTTP 200 · 768×576 WebP 디코드** · 폴더 내 중복 0 · 같은 엔딩 12종이 7품종에서 모두 다른 그림(12/12) · 다운로드 원본 MD5 일치(6품종) · `cheese/` = 루트 원본 일치.
- `art_map` 품종→폴더 매핑 **84조합 전부 일치**(cover·art·single·fallback) · 별칭(mackerel→tabby · brown_tabby→brown · unknown→cheese) · 기존 엔딩 13종 경로 유지 · `endingsWithoutArt` 신규 누락 0.
- 실제 UI 7품종(치즈태비·고등어태비·삼색이·턱시도·갈색태비·까망·하양): 시작 품종 상태 확인 → 엔딩 도감 25종 펼침 → **품종별 신규 12종 이미지 전부 해당 폴더 경로 · naturalWidth×naturalHeight 768×576 · '대표 컷' 문구 없음** → 엔딩 연출 화면 1종씩(`title_charm_star`→`title_martial_champ`→`title_grandslam`→`legend_hunter`→`alley_detective`→`sleep_monarch`→`cafe_mascot`) 해당 품종 폴더 이미지 768×576 로드.
- `onerror` 폴백: 별도 컨텍스트에서 `endings/tabby/end_title_grandslam.webp` 요청 차단 → 도감·엔딩 연출 화면 모두 루트 `endings/end_title_grandslam.webp`(치즈태비 원본 · 768×576 · `fallbackTried=1`) 로드.
- 메인 버튼 수 유지: 1주차 4개 · 5주차+ 6개.
- 스크린샷·결과: `deliverables/길냥이메이커_v4_4_2_검증_2026-12-24/{local,live}/` (`01_엔딩도감_고등어태비_신규12종_390x844.png` · `02_엔딩화면_까망_수면의제왕_390x844.png` · `03_엔딩도감_삼색이_신규12종_390x844.png` · `04_엔딩화면_하양_카페마스코트_390x844.png` · `qa_v442_result.json`/`qa_v442_live_result.json`).

## v4.5 (2026-12-24) — 미니게임 중심성·체감 중단 개선 + 알밤2호 사소 3건 + 뮤즈 잔여 캡션·썸네일

`APP_VERSION = 'v4.5'` · `index.html <title>` = **길냥이 메이커 v4.5** · 캐시 쿼리 **`?v=450`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=450`. 새 엔딩·새 메뉴·새 재화·새 시스템 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·독립 프로토타입 무변경 · 피클 내장 `images` 명령 미사용(새 이미지 생성 0 · 기존 수채화만 사용).

### 1) 미니게임 중심성 — 실행 전 한 줄 보상 비교 · 시간 초과 자동 선택 결과 한 줄 (뮤즈 -0.6)
- `js/core/pm_stage_runner_v40.js` — `rewardCompareTotals(rewards, pct)` · `formatRewardCompareText(totals, { choice, folded, stopSlot })` 추가. 합계 = **성장 능력치 양수 + 엽전** (음수 트레이드오프 제외 · 실제 `applyScheduleSlot` 과 같은 `boostRewardDelta` 규칙). 문구 `⚖️ 자동 +X / 직접 성공 시 +Y (차이 +Z)` · 상황 선택 칸은 `알맞은 선택 시` · 접힌 칸은 `이야기로 흐름`.
- 표시 위치(기존 카드 안 · 새 팝업/버튼 없음): ① 스케줄 편성 슬롯 카드(`.v3-slot-compare` `data-reward-compare`) ② 실행창 사전 예고 줄(`.pm40-plan-compare`) ③ 상황 선택 카드(`.pm40-choice-compare`) ④ 직접 플레이 시작 화면(`hunt_play_v42`·`duel_v2_v42`·`blanket_knead_v42` 의 `#gradeTableLine` 맨 위 `.reward-compare-line`).
- 실패 보상 0 유지: `calculateScaledOutcome(miss)` → 성장·엽전 0(음수 트레이드오프만 유지) · 문구 `실패·0점은 보상 0!` / `직접 실패·0점 = 보상 0` / `C(실패) → …0` 그대로.
- **시간 초과 결과 한 줄**: 자동 실행 중 2택 상황 카드를 86%까지 고르지 않으면 고양이가 대신 **정답 아닌 선택지**를 골라 100%로 진행하고, `⏳ 시간 초과 → [선택지명] 자동 선택 (보상 100%)` 한 줄을 선택 카드 뒤 `choiceReplyEl`·확정 결과 줄(`lastResultEl`)·토스트에 표시(`data-auto-option`·`data-auto-choice`).

### 2) 체감 중단 축소 — 같은 주 대화형 2택 선택은 1번, 나머지는 접힌 이야기로 (뮤즈 -0.6)
- `js/ui/schedule_minigames_v42.js` `weeklyChoiceStopIndexV45(activityIds)` = 이번 주 3칸 중 **가장 앞선 상황 선택 칸 1개**만 대화형으로 남기고(상수 `V42_WEEKLY_INTERACTIVE_CHOICE_STOPS = 1`), 나머지 선택 칸은 실행창에서 카드를 띄우지 않고 자동 100%로 흐른다. 재개(`startIndex>0`)도 같은 기준(앞 칸이 이미 그 1번이면 남은 선택 칸은 접힘).
- 접힌 칸은 `slot.choiceFolded` → 실행창 `data-choice-folded="1"`, pill `data-choice="folded"`, 안내 `📖 이번 주 선택 상황은 N칸 먼저 — 이 칸은 자동 100%로 흐르고 이야기는 정산 뒤에 접어 둬요`. 칸이 끝나면 `mode='choice-fold'`(배율 1.0)로 반영하고, 그 상황(문구 → 자동 선택지 → 답변)을 `engine.archiveDeferredChronicle({id:'slot_choice:{week}:{slot}'})` 로 보관 → **주간 정산 '📖 이번 주에 접어 둔 이야기'**(`data-archive-folded="1"` · 제목+요약 본문)와 수첩 '이야기 수첩'에 모여 보인다.
- 스케줄 편성 시트에도 `💬 이번 주 대화형 상황 선택은 N칸에서 1번 · 나머지 선택 칸은 이야기로 흐르며 정산 뒤에 모여요` 안내(`data-choice-cap-guide`) · 접힌 칸 예고 `📖 이야기로 흐름 (자동 100%)`.
- **전후 계측(48주 = 5~52주 · 균형형 = 사냥·훈련·인사 2선택 칸/주)**: v4.4.2 자체 실행 검증 실플레이 로그(`work_v442_audit/play52_progress.json`) 기준 — **이전** 강제 중단 124회(강제 오버레이 23회 + 칸별 2택 선택 101회) = **2.58회/주** · **이후** 같은 일정·같은 오버레이 23회 + 대화형 선택 최대 1회/주 48회 = **71회 = 1.48회/주(−42.7%)**, 남은 53개 선택 상황은 막지 않고 접힌 이야기로 정산에 모임. 실제 UI(8주차 3칸)에서 선택 카드 1번 + 접힘 1번 + 정산 접힘 1편 확인.

### 3) 알밤2호 `v4.4.2` 사소 3건
- **S-1 지출 원장**: `js/ui/musa_expedition_v41.js` `buyOffer()`(무사 수행 숨은 상인)·`js/data/legendary_encounter_data.js` `resolveLegendaryChoice()`(전설 조우 코인 선택)가 엽전 차감 시 `totalSpent`·`weekSpent`도 누적 → 그 경로로만 소비해도 `무지출 52주` 달성 불가. 실측: 숨은 상인 할인 츄르 8🪙 → coins 92 · totalSpent 8 · weekSpent 8 / 은빛 갈기 야성 비기 40🪙 → coins 60 · totalSpent 40 · weekSpent 40(UI 클릭·엔진 경로 둘 다).
- **S-2 쿨다운 문구**: `schedule_minigames_v42.js`·`version.js`·README 주석을 실제 수학에 맞춤(활동별 10종 풀 · 2칸/주 밀집은 최소 9픽≈4.5~5주 · 같은 주 중복 0 · 1칸/주는 최근 6주 회피=최단 7주). 실측 96택 최소 간격 9픽 · 같은 주 중복 0.
- **S-3 도감 2단 폴백**: `js/ui/album.js` 엔딩 도감 `onerror` 를 엔딩 화면과 같은 2단으로(품종 폴더 → 루트 치즈태비 원본 [`fallbackLevel=cheese`] → `assets/art/ending/end_normal_local__cheese.webp` [`fallbackLevel=none`]) + 썸네일 `loading:'eager'`(지연 로딩 빈칸 제거).

### 4) 뮤즈 `v4.4.2` 잔여 2건 — 썸네일 전수 점검 · 상황 캡션 정합
- **엔딩 도감/엔딩 커버 25종×7품종 = 175조합** (기존 13종 `assets/art/ending/{base}__{suffix}.webp` + 신규 12종 `assets/art/endings/{folder}/end_*.webp`, `moved_away`·`bad_hunger` 는 같은 `end_depart` 그림 공유 → 고유 URL 168개): HTTP 200 · 768×576 디코드 168/168 · **headless Chromium 도감 DOM 7품종×25종 = 175/175 `naturalWidth 768×576` · complete · eager · 폴백 0 · 깨진 썸네일 0**. 2단 폴백도 별도 컨텍스트에서 실동작 확인.
- **상황 캡션·활동 태그 정합**: 실행창(`pm_stage_runner_v40.js`)이 상황 선택 칸에서 그림의 원래 활동(휴식/순찰) 대신 **이 칸의 활동(훈련 등)과 상황 문구**를 캡션·태그로 표시(`stageArt.caption=ev.prompt` · `forcedActivityKey`). `train_morning_stretch`(rest_08_belly_stretch) → `2칸 · 훈련 아침 아지트 마루…`, `train_puddle_step`(patrol_04_rainy_patrol) → `2칸 · 훈련 비 온 뒤 골목, 발밑에 작은 웅덩이…`. 그림에 맞춰 캡션·문구를 다듬음(`stage_art_catalog_v44.js`): rest_08 `…기지개를 길게 쭉, 하루를 여는 몸풀기` · patrol_04 `…뛰어넘어 젖은 골목을 지난다` · social_01 얼음→생선 상자 · social_03 창문 너머 · social_04 앞발 올리고 냄새 · social_05 동네 가게 아저씨 · social_07 골목 · social_08 평상·옆자리 · social_09 꽃에 물 주기 · train_01 지붕→마루. 20상황 40택 문구↔캡션 키워드 불일치 0 · 20상황 모두 `short` 제목(접힌 이야기 제목)·`autoChoiceOption` 연결.

### 5) 검증 (`tools/qa_v2_v450.py` · 390×844 · has_touch · DPR2 · 빈 localStorage)
- **로컬 62/62 PASS** · 콘솔 error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 · 5주차+ 6.
- 핵심 캡처(로컬): `deliverables/길냥이메이커_v4_5_검증_2026-12-24/local/` — `01_실행전_한줄보상비교_스케줄` · `02_시간초과_자동선택_결과한줄` · `03_잔여선택칸_이야기흐름` · `04_접힌이야기_정산모음` · `05_훈련_기지개_캡션수채화_일치` · `06_엔딩도감_25종_썸네일검증` (+ `_raw/` 선택 카드 비교·직접 플레이 시작 화면 비교·웅덩이 캡션·2단 폴백 · `qa_v450_result.json`).
- **라이브 62/62 PASS** (`https://a01066671800-eng.github.io/cat-maker/v2/?v=450`, 커밋 `705b729`): console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 — 로컬과 동일 62항목 전부 통과. 라이브 캡처·결과: `deliverables/길냥이메이커_v4_5_검증_2026-12-24/live/` (동일 6장 + `_raw/` + `qa_v450_live_result.json`).

## v4.6 (2026-12-24) — 재미·마감 집중 개선 (v4.5 삼중 검증 공통 + 뮤즈 v4.5 핵심 5건)

`APP_VERSION = 'v4.6'` · `index.html <title>` = **길냥이 메이커 v4.6** · 캐시 쿼리 **`?v=460`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=460`. 새 화면·새 메뉴·새 재화·새 팝업 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·독립 프로토타입 무변경 · 피클 내장 `images` 미사용(새 이미지 0).

### 1) 상황 선택지 정답 위치 셔플 (뮤즈 재미 ①)
- `js/ui/schedule_minigames_v42.js` — `choiceOptionOrderV46(event, week, slotIndex)` · `orderedChoiceOptionsV46(...)`: 표시 순서를 **`week + slot + eventId` 결정적 시드 Fisher–Yates 셔플**. 정답·보상 매핑은 옵션 객체 그대로(클릭은 옵션 객체를 넘김) → 보상 규칙 불변. 시간 초과 자동 선택(`autoChoiceOption` = 정답 아닌 한 수)도 표시 위치와 무관하게 같은 옵션을 고른다.
- 실행창(`pm_stage_runner_v40.js`) 선택 카드가 `orderedChoiceOptionsV46` 순서로 버튼을 만들고 `card.dataset.choiceOrder`(예: `1>0`)로 순서를 기록. 선택 칸에는 그 상황 전용 대사(`stageLines` 3줄 × 20상황)를 넘겨 빗질 문구 반복 제거.
- **48주 실측(5~52주 · 균형형)**: 대화형 선택 48회 중 첫 번째가 유리 24회 = **50.0%**(v4.5 이전 20/20 = 100%) · 전체 96택 49/96 = 51.0% · `ab`/`ba` 순서 48/48 분포.

### 2) 선택 카드 타이머 — 화면에 보인 뒤 시작 · 축제 다단계 이어짐 (뮤즈 재미 ③)
- `pm_stage_runner_v40.js` — 카드가 **화면에 60% 이상 보이면**(`IntersectionObserver` threshold 0.6 + `getBoundingClientRect` 즉시 확인) 그때부터 7.6초 타이머 시작. 카드 표시 전/일부만 보일 때는 칸 시간까지 정지, 타이머 바 100% 유지, 카드 상단에 **`👀 카드를 보면 시작`** 알림(`data-choice-timer-state`). 이미 화면 안에 있는 상태로 열리면 즉시 시작. 모달이 화면보다 길어질 때를 대비해 `.pm40-backdrop` 스크롤 허용(`margin:auto`).
- 시간 초과 → 기존 규칙대로 정답 아닌 선택지 자동 선택 · 보상 100% · 결과 한 줄 유지.
- `js/ui/festival.js` — 2~3단계 계절 축제에서 `다음 장면 ▶` 버튼 클릭 제거: 고른 결과 한 줄(`data-festival-prev-reply`)을 다음 장면 선택지 위에 이어 표시(단계·보상·앨범·완료 판정 불변).

### 3) 한 줄 보상 비교 100% 일치 · C등급 안내 · 정산 칸별 엽전 (알밤2호 S-1 · 자체 검증 사소-1)
- `js/ui/schedule_ui.js` — **`scheduleSlotRngV46(state, slotIndex)`**(주차·칸 결정적 시드 난수)로 편성 시트·실행창 예고·`applyScheduleSlot` 실제 지급이 같은 엽전 굴림을 쓴다(기존 편성 시트 `rng 0.5` ↔ 실행창 `Math.random()` 원인 제거). **`buildSlotPreviewV46`** 가 rewards·비교 합계·상한 초과 조각·한 줄 문구를 한 번에 계산하고, 앞 칸 반영을 누적한 그림자 상태(`shadowAdvanceV46`)로 상한 근처에서도 `compareTotalsFromRawV46`(배율 먼저 → 상한 클램프, 실제와 같은 순서)가 오차 0.
- 문구 `⚖️ 자동 +X / 직접 성공 시 +Y (차이 +Z · C등급은 자동보다 적을 수 있음)` · 선택 칸 `알맞은 선택 시` · 접힌 칸 `이야기로 흐름`. 실패·0점 보상 0 유지.
- `js/ui/settle.js` — 칸별 엽전 수입을 `data-slot-coins`/`data-slot-minigame-coins`/`data-slot-total-coins`로 빠짐없이 표시(직접 미니게임 엽전 `manualCoins` 포함) + `칸별 합계 💰 엽전 +N🪙` 행. `applyScheduleSlot` 에 `manualSummary` 추가.

### 4) 수첩 접힌 이야기 우선 보존 (자체 검증 사소-2)
- `js/core/v35_narrative_cleanup.js` — `pushNarrativeArchiveV46` · `NARRATIVE_ARCHIVE_CAP_V46 = 120`(기존 60) · 접힌 이야기(`slot_choice:`) 우선 보존(상한 넘으면 일반 서사부터 정리). `engine.archiveDeferredChronicle`·`recordNarrativeShownV35` 공용. 52주 접힌 이야기 54편 + 연작 8편 = **62편 전부 보존**(5·6·8(2칸)·52주 포함).

### 5) 상한(500) 초과분 → 앨범 조각 · 미해금 엔딩 이름 힌트 (뮤즈 재미 ② · -0.5 → -0.2)
- `js/core/album_shards_v46.js` (신규 core 모듈, 새 화면·재화 아님) — `capOverflowShardsV46` · `slotAlbumShardPreviewV46` · `formatAlbumShardCompareTextV46` · `applyAlbumShardsV46` · `albumShardStatusV46`.
- 상한을 넘겨 버려지던 성장분을 **앨범 조각**으로 누적(`state.albumShards`). 자동 100% / 직접 120~130% 투트랙 그대로(130%→조각도 130%) · 실패 0%.
- 기존 한 줄 비교에 `🧩 상한 초과분 → 앨범 조각 자동 +A / 직접 +B` 이어 붙임 · 기존 앨범 화면 상단에 `🧩 상한 초과 앨범 조각 N개 · 미해금 엔딩 이름 힌트 K개 열림 — 30개마다 다음 힌트` 한 줄 + **30개마다 미해금 엔딩 이름 힌트**(도감 잠긴 카드 `???` → `🔮 {제목}` · `🧩 이름 힌트 열림`, `state.endingHintUnlocked`). 정산 칸별 `🧩 앨범 조각 +N` 표시.

### 6) 뮤즈 v4.5 마감 잔여 2건
- **훈련 캡션**: 20상황에 전용 고양이 대사(`stageLines`) — 실타래·방울·발톱 상황에서 빗질 문구 반복 0(실제로 빗질 상황 `train_brush_ritual`만 빗질 대사). 훈련 기본 대사 오타(`가뻐졌어요`→`가벼워졌어요`) 수정.
- **계절 문구**: `ending_epilogues_data.js` 타이틀전 에필로그의 계절 고정 문구 제거(`벚꽃 무대 위의 애교 스타`→`골목 무대 위의 애교 스타` · `가을바람이 부는 무술제 무대`→`무술제의 한복판`).
- **마지막 밤 문장 절단 점검**: 390×844에서 `CUTSCENE_06_FINAL_NIGHT` 3번째 컷 95자가 3줄·문서 높이 74=74·화면 안(하단 792≤844)으로 절단 없음 확인. `.cs-text` 줄바꿈 방어(`overflow-wrap:anywhere`)·`.cs-dialogue flex:0 0 auto` 추가.

### 7) 검증 (`tools/qa_v2_v460.py` · 390×844 · has_touch · DPR2 · 빈 localStorage)
- **로컬 64/64 PASS** (`deliverables/길냥이메이커_v4_6_검증_2026-12-24/local/qa_v460_result.json`, 100.1s) · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 / 5주차+ 6.
- **라이브 64/64 PASS** (`https://a01066671800-eng.github.io/cat-maker/v2/?v=460`, 커밋 `1dcb536`, 86.9s) — 로컬과 동일 64항목 전부 통과.
- 핵심 캡처(라이브): `deliverables/길냥이메이커_v4_6_검증_2026-12-24/live/` — `01_선택지셔플_두번째유리_390x844.png` · `02_선택카드_타이머대기_390x844.png` · `03_보상비교줄_C등급안내_일치_390x844.png` · `04_수첩_접힌이야기_보존_390x844.png` · `05_상한초과분_앨범조각_힌트_390x844.png` (+ `_raw/` 실행창 비교줄 일치 · 타이머 시작 · 상한 한줄예고 · 정산 칸별 엽전 · 축제 이어짐 · 엔딩 마지막 밤 컷신).
- 실측 핵심: 첫 선택지 유리 비율 대화형 24/48 = 50.0% · 전체 49/96 = 51.0% · 비교 줄↔실제 지급 오차 0(일반 8주 + 상한 30주, 자동·직접 두 트랙 모두) · 수첩 접힌 이야기 54/54 보존(총 62편) · 상한 초과 10조각 → 앨범 화면 반영(35조각에서 이름 힌트 1개) · 실패 0 보상 0.

## v4.7 (2026-12-24) — 합격 프로토타입 2종 본편 통합·배포 (① 아지트 살아있는 고양이 교감 ② 생선가게 몰래 서리 + 사장님 한국 전통시장 비주얼)

`APP_VERSION = 'v4.7'` · `index.html <title>` = **길냥이 메이커 v4.7** · 캐시 쿼리 **`?v=470`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=470`. 새 최상위 버튼·새 재화·새 화면 0(도구 막대는 5주차+ 기존 하단 도크 안 한 줄) · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·독립 프로토타입(`hideout_touch_proto/`·`fish_heist_proto/`·`hunt_proto/`) 무변경 · 피클 내장 `images` 미사용(새 이미지 0 · 기존 한지 수채화·합격 에셋만 재사용).

### 1) 아지트 살아있는 고양이 교감 (`hideout_touch_proto` → 본편 아지트)
- **신규 `js/stage/azit_touch_v47.js`** — `createAzitTouch(stage, deps)`: 부위별 반응(머리·턱·등 드래그 쓰다듬기 → 골골송·감은 눈, 궁디팡팡 연타 콤보(10회 또는 6회+빠르기 → 삐침), 배 밀당(신뢰 55·기분 40 이상 → 발라당, 미만 → 하악!·앞발 스와이프), 발끝 잔심부름, 눈 0.85초 홀드 → 눈키스 2.05초, 22초 방치 시 졸기).
- **도구 막대** `.azit-tools-v47` (5주차+ 하단 도크 안 · `data-azit-tool="hand|wand|churu"`): ✋ 손길 / 🪶 낚싯대(깃털 흔들면 따라와 멈추면 덮치기) / 🍥 츄르(입가에 대면 냠냠 9번). 1~4주차 아기 시절에는 숨김(`[data-baby-phase="true"]`)·컨트롤러 미연결 → 예전 아기 터치 반응 그대로.
- **본편 연동(필수 항목)**: 탭 → `e.recordCatTap()` + 1.2초 스로틀로 `e.care('pet')`(기존 주간 한도·꾹꾹이 흐름 그대로) · 낚싯대 덮치기 → `e.care('play_toy')`(주간 돌봄 한도 공유) · 츄르 → `e.care('churu')`, **재고 0이면 `e.buy('churu')` 직접 구매 → 지출 원장 `totalSpent`·`weekSpent` 누적**(부족 시 안내 · 원터치 자동 구매 `autoSpent` 아님) · 신뢰도 `state.azitTrust`(0~100, 저장) → **주당 상한 6까지 유대(bond) 스탯 반영**(밸런스 보호) · 기분은 `state.mood`에 반영.
- **품종 스프라이트 일관성**: 현재 품종 원본(`assets/sprites/{품종}_{happy,hungry,sleepy,jump,hunt,angry}.webp`)만 사용. 대기=hungry(눈 뜬 원본) · 감은 눈/눈키스=`happy` 원본과의 **짧은 크로스페이드**(덧그린 눈 절대 금지 — 교감 컨트롤러가 붙으면 `drawBabyEyesClosedOverlay` 미사용) · 삐침/자랑/갸웃은 해당 품종 원본에 스쿼시·스트레치·기울기(calico/cheese 폴백 0) · 발라당 플롭·하악 스와이프·궁디팡팡 스쿼시는 스프링 물리.
- **Web Audio 골골송**(브라운 노이즈 115Hz + 24Hz AM + 몸통 31Hz) · 효과음은 본편 음소거(`CM.audio.muted` · `sfxVolume 0`) 존중 + 상단 음소거 토글 미사용(기존 토글 유지).
- `js/stage/azit_stage.js` — `setTouchController` · `getDrawnCatBox(cut)` · 포인터 move/up/cancel 훅 · `_drawCat` 스프링/크로스페이드 · `_render` 오버레이(파티클·홀드링·도구·글로우). 도구 이미지는 합격 프로토타입 에셋 재사용(`assets/art/azit_props/touch_feather_rod.webp`·`touch_churu.webp`).
- `js/ui/home.js` — 컨트롤러 생성·`window.__azitTouch`/`shell.lastTouch` QA 훅 · 도구 버튼 · `refreshTouchTools()`(츄르 재고 라벨).

### 2) 생선가게 몰래 서리 — 5번째 정식 통합 미니게임 (`fish_heist_proto` → `/v2/`)
- **신규 `js/minigames/integrated/fish_heist_v47.js`** — Shadow DOM `mount(container, mctx)`: 45초 · 기회 3 · 전조("음?") · 시선 원뿔("!" 빨간 경보) · 페이크/더블 페이크 · 들킴 컷신(기회 -1·뒤로 튕김) · 체크포인트 0/30/60% · 낚아채기 타이밍 링(PERFECT/GOOD/OK) · 도주 3연 도약 · S/A/B/C/F 등급 · 결과 카드 저장(share).
- **진입 경로**: ① 5주차+ 편성 시트 → 실행창 `✋ 직접 해서 130% 받기` → **놀이 선택 시트**(🎯 사냥놀이 / 🐟 생선가게 몰래 서리, 같은 사냥 칸 비교 줄 그대로) → 선택한 놀이로 실행(`openV47HuntGameChooser` · `openV42ScheduleGame(..., { gameKey })`) ② ☰ 메뉴 > 손맛 놀이 목록(`MINIGAMES` 18번째 · 5주차 해금 `MINIGAME_UNLOCK_SCHEDULE slot 18`) → **연습 모드**(`mctx.practice=true`): [↻ 한 판 더]는 보상 없이 재시작, [✅ 결과 확인 · 돌아가기]에서 **정산 1회**(중복 지급 0) · [처음으로].
- **품종 연동**: 현재 키우는 고양이 품종(`mctx.sprite`)의 원본 6컷만 사용(`CAT_SPRITE_CUT`: curious→hungry · hunt→hunt · guard→hunt 납작 스쿼시 · jump→jump · angry→angry · sulk→angry 웅크림 · happy→happy). 배경은 기존 한지 수채화 `assets/art/bg/ev_fish_market.webp`.
- **보상 본편 연동**: 원등급 → v2 등급 `V42_RAW_TO_V2_GRADE`: S→대성공 · A/B→성공 · C/F→아쉬움. 결과 화면 한 줄 대조 `🔎 예고(직접 130%): … → 획득 등급 X(제목) → 이 등급 지급: …` + `SCHEDULE_MODE`에서는 [✅ 정산하고 돌아가기]만(한 판 더 없음 → 중복 지급 차단). `launchIntegratedGame` → `e.finishMinigame('fish_heist', v2Grade, { score, difficulty, bonus })` — `MINIGAME_REWARD_TABLE.fish_heist = { wild: 6, bond: 4, curiosity: 2 }` + **성공(S·A·B) 시 `bonus.foodGain = 훔친 생선 수(최대 3)` 포만감 반영 · 실패(C·F)는 0** — 사냥 칸 자체 보상은 기존 단일 계산 그대로(직접 성공 130% · 실패·0점 0 · 순응 −1 트레이드오프 유지).
- **사장님 비주얼 한국 전통시장 풍 교체 (대선님 지시: "일본느낌이야")** — 통합 모듈의 `drawOwner`/`drawOwnerPose`만 전면 교체(독립 프로토타입 `fish_heist_proto/` 무변경): 하치마키·일본풍 조리복 제거 → **남청색 캡모자**(뒤: 뒤통수·조절끈·버클 / 앞: 챙·챙 그늘·물고기 자수) · **회색 체크 남방** · **짙은 청록 방수 고무 앞치마**(목 일자 스트랩·주머니·물고기 스티치·젖은 광택) · **팔토시** · **빨간 고무장갑** · **짙은 고무장화** · **파란 플라스틱 물통(바가지)** · **나무 빗자루** — 뒷모습 / "음?"(3/4 고개) / "!"(정면) / "야!!"(화난 정면·빗자루 스윙) 4포즈 일관.

### 3) 변경 파일
- 신규: `js/stage/azit_touch_v47.js` · `js/minigames/integrated/fish_heist_v47.js` · `tools/qa_v2_v470.py` · `assets/art/azit_props/touch_feather_rod.webp` · `touch_churu.webp`
- 수정: `js/stage/azit_stage.js` · `js/ui/home.js` · `js/ui/schedule_minigames_v42.js` · `js/ui/schedule_ui.js` · `js/ui/minigame.js` · `js/core/engine.js` · `js/core/pm_schedule_loop.js` · `js/data/difficulty_scaling.js` · `js/core/version.js` · `css/style.css` · `index.html`(`?v=470` · title) · `README.md`

### 4) 검증 (`tools/qa_v2_v470.py` · 390×844 · has_touch · DPR2 · 빈 localStorage)
- **로컬 86/86 PASS** (`deliverables/길냥이메이커_v4_7_검증_2026-12-24/local/qa_v470_result.json`) · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 / 5주차+ 6.
- 아지트 교감 실측: 머리 쓰다듬기 → 감은 눈 원본(happy) + 골골송 purr 0.84 + 기분 80→93 · 궁디팡팡 ×5 · 배 터치 신뢰 34(<55) → 하악! · 신뢰 70(≥55) → 발라당 · 눈키스 홀드 → +신뢰 5 · 낚싯대 덮치기 → `play_toy` 1회(functional 0→1) · 츄르 재고 0 → 엽전 120→108 · totalSpent 0→12 · `churu` 1회 · 새로고침 후 신뢰·원장 유지.
- 생선가게 몰래 서리 실측: 선택 시트 2종 → 갈색태비(brown) 스프라이트 진입 → 카운트다운 → 홀드 전진(27%) → 전조 "음?" → "!" 경보(front·고양이 얼음) → 들킴(기회 2·"야!! 이 도둑고양이야!"·배너 "들켰다!") → 체크포인트 복귀(30%) → 3마리 서리(등급 A) → 결과 대조 → 정산 130% → 야생 150→153 · 호기심 140→143 · 순응 160→159 · 엽전 120→124 · 미니게임 정산 1회 → 9주차 진행. 연습 모드: [한 판 더] 재시작 시 지급 0 · 확인 시 단일 정산 시뮬레이션과 성장·엽전 완전 일치 · F(빈손) → 성장·엽전 0.
- v4.6 회귀: 셔플 48주 대화형 50.0% · 전체 51.0% · 단일 보상 계산 오차 0 · 상한 초과 조각(자동 9/직접 13) · 수첩 120편(접힌 54) · 타이머 대기("👀 카드를 보면 시작" → 보이자 시작 → 정답 130% → 정산 일치) · 수채화 294장(7×42) · 엔딩 84장(7×12).

## v4.8 (2026-12-25) — 🎬 자동진행 2택 이벤트 결과 연출 리빌드 ('선택하면 그냥 텍스트로 끝나서 감흥이 없어')

`APP_VERSION = 'v4.8'` · `index.html <title>` = **길냥이 메이커 v4.8** · 캐시 쿼리 **`?v=480`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=480`. 새 최상위 버튼·새 재화·새 화면 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `cat-maker/` v12.1·독립 프로토타입 폴더 무변경 · 피클 내장 `images` 미사용(새 이미지 0 · 기존 한지 수채화 294장·품종별 원본 스프라이트 6컷·`voices/` 음성만 재사용) · **덧그린 눈 금지**(결과 컷은 캔버스/눈 그리기 0 · 원본 스프라이트 컷만 교체).

### 1) 신규 `js/stage/event_result_fx_v48.js` — 선택 직후 1.5초 '살아있는 결과 컷'
자동진행 중 2택 상황 선택(동네 인사 · 훈련)의 선택지를 탭하면 결과 텍스트 한 줄만 찍고 지나가던 흐름을, **선택 직후 `EVENT_RESULT_CUT_MS_V48 = 1500ms`의 결과 컷**으로 전면 교체. `.pm40-modal` 안을 덮는 `.v48-cut-layer[data-result-fx-v48]` 레이어(같은 4:3 한지 수채화 카드 + 도장 + 고양이 + 한 줄 + 뱃지 + 스킵 힌트).
- **결과 등급 3단 (`classifyChoiceResultV48`)**: `great`(정답·130%) / `good`(정답·120%) / `neutral`(시간 초과 자동 선택 · 100%) / `miss`(오답 · 100%).
  - **✨ 대박/유리한 선택 (`great`/`good`)**: 카드 금빛 글로우(`v48ArtPulseGreat`) + 방사형 빛줄기(`v48RaysSpin`) + 반짝이·발바닥·하트 파티클 버스트(`v48ParticleBurst` 14/8개) + 흰빛 스윕(`v48ShineSweep`) · 현재 품종 원본 스프라이트 **`jump`/`happy`가 톡! 튀어 오르는 스쿼시·스트레치 바운스(`v48CatBounce`)** · Web Audio 팡파레(`CM.audio.great`)+스파클 / 성공 차임(`success`→`chime`)+`voices/meow.mp3`(높낮이↑) · **큼직한 수치 뱃지가 순차 팡! 팡! + 카운트업(0→실수치)**.
  - **🍃 무난/안전 (`neutral` · 시간 초과 자동 선택)**: 따뜻한 한지 빛 번짐 + 나뭇잎/먼지 파티클 6개 · 기본 표정 원본(`hungry`)이 살짝 끄덕(`v48CatNod`) · 부드러운 우드블록/도리밍 2타 + 차임 + `voices/kitten_mew.mp3` · 간결한 변화 뱃지 + `자동 선택 · 100%` 칩.
  - **💦 삐끗/아쉬움 (`miss`)**: 모달 **화면 짧은 흔들림(`.pm40-modal.v48-shaking` → `v48HostShake`)** + 어두운 붉은/남색 **비네트 플래시(`v48VignetteFlash`)** + **땀방울/먹구름**(`v48CloudIn`) · 원본 **`angry` 스프라이트가 뒤로 움찔/쭈그러듦(`v48CatCower`)** · 코믹 하강음+묵직한 착지(`fail`·`thud`)+낮은 야옹(`meow` 0.72배속)/하악(`hiss`) · **감소 뱃지가 살짝 떨어지는 연출(`v48BadgeDrop`)** + `보너스 없음 · 100%` 칩.
- **선택지 수채화 시너지**: 선택 당시와 같은 4:3 한지 수채화 카드 위에 **상황 맞춤 짧은 도장이 "탁!" 찍힘**(`v48StampSlam` + 잉크 링 `v48InkRing`): `STAMP_OK_V48` 20종(예: `잘 피했다!`·`가뿐 점프!`·`문 활짝!`) / `STAMP_MISS_V48` 20종(예: `앗, 들켰다!`·`데구루루…`·`첨벙…`) / 시간 초과 `시간 초과`. 등급 리본 `👑 대성공!` · `✨ 성공!` · `⏳ 자동 선택` · `💧 삐끗!`.
- **긴 결과 설명 압축**: 핵심 한 줄(`resultLineV48` — `알맞은 선택! 성장·엽전 130% (+30%)` 등) + 첫 문장 30자 인용(`shortQuoteV48`) + **실제 반영 수치 뱃지**(`buildResultBadgesV48` — `applyScheduleSlot` 반환 entry 그대로: `+3 순응`·`-1 야성`·`+2 호기심`·`기분 +4`·`배부름 -5`·`+4 엽전`·`앨범 조각 +N` … 뱃지 숫자 == 실제 지급 100% 일치).
- **터치 스킵**: 결과 컷 연출 중 화면 아무 곳이나 한 번 더 탭(`pointerdown`/`click`) → 즉시 다음 칸(`resultCutSkipped=1`). 안 누르면 **1.5초 뒤 자동 진행**.
- **시간 초과 자동 선택에도 동일 적용**: `⏳ 자동 선택` 리본 + `시간 초과` 도장 + `neutral` 연출(무감흥 방지). 같은 주 두 번째 선택 칸(`choiceFolded`, 이야기로 흐름)은 기존대로 카드·컷 없이 자동 100%.
- **오디오 존중**: `CM.audio.muted` 또는 `state.settings.sfxVolume === 0`이면 완전 무음(`audioPlayed=0`). Web Audio는 본편 `CM.audio` 합성음, 음성은 `assets/voices/*.mp3`만 사용.
- **`prefers-reduced-motion: reduce`**: `.v48-reduced` — 호스트 흔들림·파티클·빛줄기 회전·바운스/슬램 애니메이션을 정적으로 완화(`shake=0`, 파티클 0).

### 2) 본편 연동 (`js/core/pm_stage_runner_v40.js` · `js/ui/schedule_ui.js`)
- `resolveChoice()` 끝에 `startResultCut(slot, choiceResolved, 'correct'|'miss'|'timeout')` — 선택 즉시 **단일 계산 경로 `commitSlotResult()`로 실제 반영을 먼저 확정**(`entry = committed.actual`)해 뱃지가 실제 지급과 100% 일치(중복 지급 0), 정답 보너스 배너(`showBonusBanner`)·기존 결과 한 줄(`[data-choice-reply]` — v4.6 문구 그대로)도 유지.
- 결과 컷 동안 칸 시간 정지(`resultCutActive`) → 컷 종료(자동 1.5초 · 탭 스킵 `endResultCut`) 시 `advanceSlot()`으로 다음 칸 전환. `applySlotTheme`·`cleanup`에서 컷 핸들·타이머·흔들림 클래스 정리.
- `schedule_ui.js` → `openPmStageRunner({ ..., audioState })`로 본편 음소거/효과음 볼륨 전달.
- QA 훅: `.pm40-modal[data-result-cut=active|done]` `[data-result-cut-tier]` `[data-result-cut-via]` `[data-result-cut-skipped]`, 레이어 `[data-tier]` `[data-stamp]` `[data-cat-cut]` `[data-particles]` `[data-badges]` `[data-badge-texts]` `[data-audio-played]` `[data-audio-cues]` `[data-reduced-motion]`, 요소 `[data-v48-art]` `[data-v48-stamp]` `[data-v48-ribbon]` `[data-v48-cat-img]` `[data-v48-line]` `[data-v48-quote]` `[data-v48-badge]` `[data-v48-particle]` `[data-v48-skip]`.

### 3) 변경 파일
- 신규: `js/stage/event_result_fx_v48.js` · `tools/qa_v2_v480.py`
- 수정: `js/core/pm_stage_runner_v40.js` · `js/ui/schedule_ui.js` · `js/core/version.js` · `index.html`(`?v=480` · title) · `README.md`

### 4) 검증 (`tools/qa_v2_v480.py` · 390×844 · has_touch · DPR2 · 빈 localStorage)
- **로컬 87/87 PASS** (`deliverables/길냥이메이커_v4_8_검증_2026-12-25/local/qa_v480_result.json`) · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 / 5주차+ 6.
- v4.8 실측: 대기 화면 4:3 수채화 로드 · 타이머 running → 정답 탭 → `tier=great` `👑 대성공!` `가뿐 점프!` 도장 · 빛줄기·파티클 14개 · `brown_jump.webp` 바운스(`v48CatBounce`) · `great`+`voice:meow`+`sparkle` · 뱃지 7개 카운트업(초기 `+0` → `+3 순응` …)·**뱃지 == applyScheduleSlot 실제 반영** · 1.5초 뒤 자동 다음 칸(`pills done/done/active`) · good(120%) `✨ 성공!` `잘 피했다!` `brown_happy` · miss `💧 삐끗!` `앗, 들켰다!` `v48-shaking`·비네트·먹구름·`brown_angry` 움찔·`v48BadgeDrop`·`fail`+낮은 야옹/하악·보상 100% 실제 반영 · 시간 초과 `⏳ 자동 선택` `시간 초과` `brown_hungry` 끄덕·나뭇잎 6개·우드블록+차임+`kitten_mew` · 탭 스킵 22ms 즉시 전환 · `CM.audio.muted`/`sfxVolume 0` → `audioPlayed=0` · reduced-motion → `v48-reduced`·흔들림 0·파티클 0.
- 회귀: v4.6(셔플 48주 35~65% · 단일 계산 오차 0 · 실패 0 · 앨범 조각 · 수첩 120편 · 타이머 대기 `👀 카드를 보면 시작` → 시작 → 정답 → 결과 컷 → 정산 일치) · v4.7(아지트 교감 도구 3종·컨트롤러·머리 쓰다듬기 반응 · 손맛 놀이 '생선가게 몰래 서리' 연습 마운트·품종 연동) · 수채화 294장(7×42) · 엔딩 84장(7×12).

## v4.8.1 (2026-12-25) — 🚑 [긴급수정] 생선가게 몰래 서리 '실행 안 됨' 원인 수정 + 먹이수급에서 완전 분리 + 아지트 쓰다듬기 실터치 수정

대선님 실플레이 제보 **"서리게임 실행 안됨 그리고 먹이수급에 같이 묶여있어"** + 자체 검증팀 실기기 터치 재현 2건.
`APP_VERSION = 'v4.8.1'` · `<title>길냥이 메이커 v4.8.1` · 캐시 쿼리 **`?v=481`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=481`.
새 최상위 버튼·새 재화·새 화면 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 피클 내장 `images` 미사용 · 덧그린 눈 0.

### 1) 근본 원인 — 타이틀 [서리 시작] 버튼이 터치를 못 받았다 (`js/minigames/integrated/fish_heist_v47.js`)
- v4.7 이식 때 프로토타입의 "타이틀 아무 곳이나 탭 → 시작"을 **명시적 [서리 시작] 버튼**(`#startBtn` → `startCountdown()`)으로 바꾸면서, Shadow CSS `.title-overlay{ pointer-events:none; }`(216~217행)를 그대로 두었다. 버튼·`.title-cta` 어디에도 `pointer-events:auto`가 없어 **버튼이 터치를 하나도 못 받았고**(`shadowRoot.elementFromPoint(버튼 중심)` → `CANVAS#game`), 통과한 `pointerdown`은 `onPointerDown()` 이 `title` 모드라 `return` → 시작 불가("실행 안 됨").
- 기존 v4.7/v4.8 QA는 `__fishHeistV47.qa.startNow()` / JS `.click()`으로 우회해 이 버그를 통과시켰다.
- **수정**: `.title-overlay{pointer-events:auto}`(숨김 `.hidden`은 `none`) + `.title-overlay .title-cta, .title-overlay .start-btn, .title-overlay #startBtn, .title-overlay button{pointer-events:auto}` · `elTitle` `pointerdown`(버튼 바깥 제목·수채화 탭)으로도 시작 · stage `onPointerDown` 이 `#titleOverlay` 탭을 무시 · 결과 상태 훅 `confirmVisible/againVisible` 이 `visibility:hidden`에서도 true이던 오탐 수정(`.show` + `visibility` + `offsetParent` 확인).
- **캐시 대응**: 통합 모듈 동적 import 에 `?v=481` 부착(`minigame.js`·`schedule_minigames_v42.js`) — 폰에 남은 구버전 `fish_heist_v47.js` 모듈 캐시를 피한다.

### 2) 먹이수급에서 완전 분리 — 6번째 독립 스케줄 활동 `🐟 생선가게 서리`
- `pm_balance_v31.js`: `BALANCE_ACTIVITIES_V31.fish_heist` 신규 — 라벨 **생선가게 서리** · 성장 `{ wild:2, curiosity:3, bond:2, obedience:-2 }` · 기분 +2 · 엽전 2(사냥/먹이수급과 동일) · 생활 델타 배부름 -4·청결 -5·체력 -4(`v33_life_stat_balance.js`) · 무대 프로필/FX/테마(`pm_stage_runner_v40.js` ✨ badges `🐟💦✨`) · 수채화는 기존 `hunt` 8장 재사용 · 결산 라벨(`v35_rewards_and_late_game.js`) · 홈 라벨 '서리'(`home.js`) · 배경 `ev_fish_market`.
- **5주차 해금 가드**: `SCHEDULE_ACTIVITIES.fish_heist.unlockWeek = 5` · `setScheduleSlot` 5주차 미만 차단 · `ensureScheduleSlots` 미해금 칸은 사냥/먹이수급으로 복원 · 편성 시트 활동 선택에 `🔒 5주차 해금` 잠금 카드.
- **사냥 칸은 🎯 사냥놀이 전용**: v4.7의 '사냥 칸 안에서 놀이 고르기(🎯 사냥놀이 / 🐟 생선가게)' 시트(`openV47HuntGameChooser`·`V47_HUNT_GAME_CHOICES`) 제거 → 사냥/먹이수급 칸 직접 하기 = 사냥놀이 바로 실행, 🐟 생선가게 서리 칸 직접 하기 = 생선가게 몰래 서리 바로 실행(선택 시트 0).
- **☰ 메뉴 > 손맛 놀이 목록**: 맨 위 전용 카드(`.mg-card--featured[data-mg-kind="fish_heist"]` · "먹이수급과 별개 활동!" · "한 번 탭하면 바로 시작 ▶") — 스크롤 없이 화면 안에서 **1탭 즉시 실행**(5주차 전 잠금 표시). 격자 17종 + 전용 카드 = 기존 18종 유지(중복 0).

### 3) 아지트 5주차+ 쓰다듬기(드래그) 실기기 터치 수정 (`js/stage/azit_stage.js`)
- `#stageCanvas` 인라인 `touch-action: manipulation` 때문에 Android Chrome 이 쓰다듬기 드래그를 스크롤 제스처로 판정해 첫 `pointermove` 뒤 `pointercancel` 을 보내 반응이 끊기던 문제.
- **교감 컨트롤러 활성(5주차+)일 때만 `touch-action: none`**(`_applyTouchAction()` — `setTouchController`·`setBabyPhase`·`init` 에서 적용). 1~4주 아기 시절·교감 없음은 기존 `manipulation` 유지.

### 4) 변경 파일
- 수정: `js/minigames/integrated/fish_heist_v47.js` · `js/ui/minigame.js` · `js/ui/schedule_minigames_v42.js` · `js/ui/schedule_ui.js` · `js/core/pm_balance_v31.js` · `js/core/pm_schedule_loop.js` · `js/core/pm_stage_runner_v40.js` · `js/core/v33_life_stat_balance.js` · `js/core/economy_and_pacing_v31.js` · `js/core/v35_rewards_and_late_game.js` · `js/data/stage_art_catalog_v44.js` · `js/ui/home.js` · `js/stage/azit_stage.js` · `js/core/version.js` · `css/style.css` · `index.html`(?v=481 · title) · `README.md`
- 신규: `tools/qa_v2_v481.py`

### 5) 검증 (`tools/qa_v2_v481.py` · 390×844 · has_touch · DPR2 · 빈 localStorage · **모든 핵심 조작 실제 `page.touchscreen.tap`/CDP touch — JS `.click()` 없음**)
- **로컬 55/55 PASS** (`deliverables/길냥이메이커_v4_8_1_긴급수정_2026-12-25/local/qa_v481_result.json`) · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0.
- 메뉴 흐름: 전용 카드 1탭 → 연습 모드 마운트(`practice=true`·brown) → `elementFromPoint`=버튼 → [서리 시작] 실탭 → 카운트다운 → 플레이 → CDP 홀드 1.2s 전진 36%(hunt) → 손 떼기 정지 → 실탭 낚아채기 3회 → S등급·3마리 → [결과 확인] 실탭 → 결과 카드 → [아지트로] 실탭 → 홈.
- 스케줄 흐름: 편성 6종에 🐟 생선가게 서리 별도 항목 → 슬롯1 편성 → 사냥 칸은 🎯 사냥놀이 전용 확인 → 실행 → [✋ 직접 해서 130% 받기] 실탭 → 선택 시트 없이 생선가게 마운트(`practice=false`) → 타이틀 제목(버튼 바깥) 실탭 시작 → 홀드 전진 33.5% → 3마리 S → [정산하고 돌아가기] 실탭 → 성장 실반영(야생 150→153·호기심 140→143·유대 150→153·순응 160→159·엽전 120→126) → 결산 1칸 `🐟 생선가게 서리` 130%.
- 분리 회귀: 사냥/먹이수급 칸 직접 하기 → 선택 시트 0 · 🎯 사냥놀이 바로 마운트 → 그만두기 → 실행창 복귀.
- v4.7 회귀: 1주차 버튼 4·도구 막대 숨김·touch-action manipulation / 주8 버튼 6·도구 3종·**CDP touch move 연속 쓰다듬기 → pointercancel 0 · stroke 1 · 머리 쓰다듬기 · 기분 80→86 · purr 0.406** / touch-action none.
- v4.8 회귀: 2택 선택(실탭) → 결과 컷 `tier=great` · `👑 대성공!` · `가뿐 점프!` · 파티클 14 · `jump` → 1.5초 뒤 자동 종료 → 다음 칸 진행.

## v4.8.2 (2026-12-25) — 🛠️ 알밤2호 마감 5건 (소규모 버그·문구) · 새 기능·화면·이미지 0

알밤2호 비서가 올려 준 소규모 버그·문구 마감 5건(S-키보드 · S-1 · S-2 · S-3 · S-4)을 수정·검증·배포.
`APP_VERSION = 'v4.8.2'` · `<title>길냥이 메이커 v4.8.2` · 캐시 쿼리 **`?v=482`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=482`.
새 최상위 버튼·새 재화·새 화면 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 피클 내장 `images` 미사용 · 루트 `v12.1`·독립 프로토타입 무변경.

### 1) 키보드 Enter — Shadow DOM 리타게팅 (`js/minigames/integrated/fish_heist_v47.js`)
- window `keydown`/`keyup` 리스너에서 Shadow DOM 안 버튼의 `e.target` 은 host(DIV)로 리타게팅돼 `e.target.tagName === 'BUTTON'` 예외를 못 타고 `preventDefault()` → 포커스된 [서리 시작] 버튼의 Enter/Space 가 먹히지 않았다.
- `isKeyOnUiControl(e)` 신설 — `(typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target` 기준으로 `BUTTON/INPUT/SELECT/TEXTAREA`·`closest('button, input, select, textarea, a[href], [contenteditable]')` 판별 → UI 컨트롤 포커스 시 네이티브 클릭(Enter/Space) 허용.
- `startCountdown()` 진입 시 `root.activeElement.blur()` — 키보드로 시작한 뒤 숨은 버튼에 포커스가 남아 게임 키 입력(Space/↑ 홀드)이 막히지 않게.

### 2) S-1 돌봄 한도 소진 후 츄르 구매 선행 버그 (`js/ui/home.js` · `js/stage/azit_touch_v47.js`)
- `azitRequestChuruFeed()`: 재고 0일 때 `e.buy('churu')`(12엽전 차감·재고 +1)를 먼저 실행 후 `e.care('churu')`가 `WEEKLY_CARE_LIMIT` 로 실패하던 순서 버그 → `evaluateCareAction('churu', ensureWeeklyCare(e.state))` 사전 검사로 **구매 전에 차단**(엽전 차감 0 · 재고 변화 0 · 한도 안내만). 예상 밖 실패 시 방금 산 츄르는 재고·엽전·지출 원장 환불 롤백.
- `azit_touch_v47.js`: `churuStart()` 에서 새 터치마다 `churu.blocked = false`(같은 도구 재시도가 조용히 막히던 오작동 수정) · 먹인 뒤 구매 여부와 무관하게 `onStockChange()` 호출로 도구 라벨(`🍥 츄르 ×N`) 동기화.

### 3) S-2 주간 결산 breakdown 분리 표기 (`js/core/economy_and_pacing_v31.js` · `js/ui/settle.js`)
- `calcWeeklyUpkeep()` 의 `surplusCareCost`(보유 엽전 연동 자동 특식·장난감·소모품 지출)가 기본 식비와 한 줄에 합산돼 설명 없이 빠지던 문제 — **경제 공식·실제 차감 금액은 그대로**, `breakdownText` 만 분리:
  `기본 주간 사료·돌봄비 -N엽전 · 사료 1개를 급여로 써서 식비 N엽전 절감 · 여유분 특식·장난감 자동지출(보유 엽전 비례) -N엽전 · 소모품 순환 -N엽전 · 합계 -N엽전`.
- 분리 필드 `basicNetCost`/`surplusNetCost` 추가(합 invariant: basicNet + surplusNet + consumable === totalCost) · settle `.v3-settle-upkeep[data-settle-upkeep-base|surplus|surplus-net|consumable|food-stock]`.

### 4) S-3 오타 `야성` → 표준 용어 `야생` (`js/stage/event_result_fx_v48.js` 외)
- `STAT_KO_V48.wild: '야성'` → `'야생'`(결과 컷 뱃지 `-1 야생` 등).
- 플레이어 능력치 문구 통일: `endings_rule.js` · `album_catalog.js` · `endings_data.js` · `tools/gen_data.py` 힌트의 `야성 275` → `야생 275`.
- 스토리 문맥 유지(건드리지 않음): `legendary_encounter_data.js` 제목 `야성의 비기 전수받기`(같은 파일 보상 문구는 이미 `야생 +`) · `snack_recipes_data.js` 간식 이름 `야성 충전 닭가슴살 캣닢 져키`.

### 5) S-4 그만두기 안내 문구 오류 (`js/core/pm_stage_runner_v40.js`)
- `formatResultCompare()` — 미니게임 취소(`outcome.cancelled`)는 실제 자동 100% 지급인데 `등급: 아쉬움 → 실패(성장·엽전 0%)`로 표기되던 문제 → `outcome.cancelled` 분기로 `→ 그만둠 → 자동 진행(성장·엽전 100%) 실제: …` + 안내(그만둠은 실패가 아니라 자동 100% 결과) · `isFail=false` · `[data-result-cancelled]="1"` `[data-result-compare-grade]="그만둠"`.

### 6) 변경 파일
- 수정: `js/minigames/integrated/fish_heist_v47.js` · `js/ui/home.js` · `js/stage/azit_touch_v47.js` · `js/core/economy_and_pacing_v31.js` · `js/ui/settle.js` · `js/stage/event_result_fx_v48.js` · `js/core/pm_stage_runner_v40.js` · `js/core/endings_rule.js` · `js/data/album_catalog.js` · `js/data/endings_data.js` · `js/ui/minigame.js`(?v=482) · `js/ui/schedule_minigames_v42.js`(?v=482) · `js/core/version.js` · `index.html`(?v=482 · title) · `README.md` · `tools/gen_data.py`
- 신규: `tools/qa_v2_v482.py`

### 7) 검증 (`tools/qa_v2_v482.py` · 390×844 · has_touch · DPR2 · 빈 localStorage · 핵심 조작 전부 실제 `page.touchscreen.tap`/CDP touch/실제 keyboard)
- **로컬 57/57 PASS** (`deliverables/길냥이메이커_v4_8_2_마감_2026-12-25/local/qa_v482_result.json`) · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 / 5주차+ 6.
- ① 생선가게 [서리 시작] 실탭 → 카운트다운 · 타이틀 버튼 포커스(host DIV 리타게팅 재현) + 실제 Enter → 카운트다운 진입 · Space 홀드 전진 회귀.
- ② 아지트 돌봄 3/3 소진 + 츄르 재고 0 → 츄르 터치: 엽전 120 그대로 · 재고 0 · totalSpent 0 · `이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요` 안내 · 같은 도구 재시도 안내 재표시 · 재고 1개 정상 먹이 라벨 `츄르 ×1`→`츄르` 동기화 · CDP touch 드래그 `pointercancel 0` 회귀.
- ③ 주간 결산 `기본 주간 사료·돌봄비 0엽전 · … · 여유분 특식·장난감 자동지출(보유 엽전 비례) -16엽전 · 소모품 순환 -6엽전 · 합계 -22엽전` == 원장 `주간 사료·돌봄비 -22` (ledgerOk=1 diff=0) · 52주×엽전 1,476케이스 합 invariant.
- ④ 결과 컷 뱃지 `-1 야생` · `야성` 0 · buildResultBadgesV48 단위 `-1 야생`.
- ⑤ 그만두기 → `그만둠 → 자동 진행(성장·엽전 100%) 실제: 야생 +1 · 순응 -1 · 호기심 +1 · 엽전 +2 · 사료 +1` · 엔진 실반영 야생 150→151 · 엽전 120→122 · 결산 칸도 100% 성공.

## v4.8.3 (2026-12-25) — 🐾 고양이 1인칭 말투 제거 · 3인칭 관찰자 묘사 개편

대선님 실플레이 피드백 — **"고양이가 말은 안했으면 좋겠어"** · **"예를들면 아지트에서 만지거나 놀아줄때 차라리 좋아하는것 같다 싫어하는것 같다 이런식으로 3자가 이야기 하듯 하는게 나을꺼 같아"**.
고양이 화자로 작성된 한국어 대사를 전면 제거하고 `~모양이다 · ~눈치다 · ~것 같다 · ~보인다 · ~한다`의 담백하고 따뜻한 **3인칭 관찰자 묘사**로 교체.
`APP_VERSION = 'v4.8.3'` · `<title>길냥이 메이커 v4.8.3` · 캐시 쿼리 **`?v=483`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=483`.
새 기능·화면·메뉴·이미지 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `v12.1`·독립 프로토타입 무변경 · 피클 내장 `images` 미사용.

### 1) 유지한 것
- **비언어 고양이 울음·효과음**: `야옹~`, `골골골…`, `하악!`, `챱챱`, `냠냠`, `냥!`, `톡!`, `…쿨쿨` 등은 의성어·효과음으로 유지.
- **사람 NPC 대사**: 생선가게 사장님(`야!! 이 도둑고양이야!`, `거기 서!! 이 도둑고양이야!`, `야!! 내 생선!!`) · 할머니·아이·빵집 주인·집배원·단골 이웃·선생님·등대지기 등 사람 캐릭터 대사 그대로.
- **시스템 안내·UI·보상 문구**: `이번 주 돌봄을 마쳤어요. 다음 주에 또 만나요` · `🍥 츄르 1개 샀어요 (−12🪙)` · 스케줄/정산/결산/도감 설명 · 교감 도구 안내 팁 유지.

### 2) 개편 대상 (고양이 1인칭 → 3인칭 관찰자 묘사)
- `js/stage/azit_touch_v47.js` — `LINES` 24키 70여 문장(머리·턱·등·궁디·배·눈키스·발끝·낚싯대·츄르·깨기·하품) + 츄르 다 먹음 `text:` 1건.
  - `다 먹었다! 만족~` → `다 먹고 만족스러운 듯 입맛을 다신다.`
  - `하악!! 배는 안 돼!` → `하악! 그 부위는 싫은 눈치다. 귀를 뒤로 젖힌다.`
- `js/core/pm_stage_runner_v40.js` — 활동 진행 한 줄 6종×3(사냥/먹이수급·영역순찰·훈련/그루밍·동네 인사·휴식/산책·생선가게 서리).
  - `처마 그늘은 포근해… 조금만 쉴게…` → `처마 그늘이 포근한 모양이다. 배를 깔고 느긋하게 쉰다.`
- `js/stage/event_result_fx_v48.js` — 결과 컷 도장 2건(`같이 놀자!`→`신나게 놀기!` · `앗, 들켰다!`→`들켰다…`).
- `js/ui/home.js` — 시스템 안내 문구 1건 정리(`다음 주에 또 놀자!`→`다음 주에 또 놀아 주세요!`).
- `js/data/azit_lines.js` 30종 + `js/data/narrative_expansion.js` `HOME_CARE_DIALOGUES_EXTRA` 40종 = 아지트 반응 대사 70종.
  - `손바닥이 따뜻해서 좋아요. 조금만 더 만져 주세요.` → `손바닥이 따뜻한 모양이다. 조금만 더 만져 주기를 바라는 눈치다.`
  - (azit_lines.js 는 `tools/gen_data.py` 생성물이지만 루트 v12 보존을 위해 `v12_data.py` IDLE 은 건드리지 않고 v2_rebuild 데이터만 직접 개편 — 헤더에 명시.)
- `js/data/prop_reactions_diary_data.js` — 소품 반응 18종 + 수첩 일기 36종(`{week}주차:` 유지).
- `js/data/ending_epilogues_data.js` — 엔딩 에필로그 `catComment` 26종. (보호자 편지 `letter`·엔딩 제목·수집 설명은 그대로.)
- `js/data/weather_events_data.js` — 기상 특별 대사 `specialLine` 6종.
- `js/data/post_ending_data.js` — 엔딩 후 에필로그 대화 16종 중 1인칭 8종(EPI_02·03·05·07·09·13·14·16).
- `js/ui/schedule_minigames_v42.js` — 자동진행 2택 상황 20종 `stageLines` 60줄 + 프롬프트 2·응답 1.
  - `한 방울도 안 튀겼어! 발놀림이 날래!` → `한 방울도 안 튀긴 채 가뿐히 뛰어넘은 것 같다. 발놀림이 날래다!`
- `js/data/cutscene_data.js` — 컷신 고양이 대사 2줄(52주 마무리 · 아빠냥이 재회).
- `js/data/legendary_encounter_data.js` — 전설 조우 은빛 갈기·벨라 인사/작별/선택 응답 10여 줄.
- `js/data/rival_cats_data.js` 12줄 · `js/data/harvest_contest_data_v41.js` 타이틀전 라이벌 12줄.
- `js/core/meta_town_and_tension_v40.js` 졸업 선배 고양이 한마디 9종 · `js/core/baby_milestone_and_ui_v32.js` 아기 1주차 대사 5종 ·
  `js/ui/musa_expedition_v41.js` 숨은 상인 멘트 · `js/data/stage_art_catalog_v44.js` 캡션 4건 · `js/minigames/fishing.js` 1건.

### 3) 검증 (`tools/qa_v2_v483.py` · 390×844 · has_touch · DPR2 · 빈 localStorage · 실제 `page.touchscreen.tap`/CDP touch/실제 keyboard)
- **로컬 56/56 PASS** · console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0 · 메인 버튼 1주차 4 / 5주차+ 6.
- 정적: `?v=483` 통일(v482 0) · 고양이 대사 영역 1인칭 어미·표현 **0** · 사람 NPC·시스템 대사 유지 · 옛 1인칭 대표 문구 잔여 0 · v4.8.2 마커 유지.
- 단위: 아지트 70 · 확장 40 · 엔딩 26 · 날씨 6 · 에필로그 16 · 2택 stageLines 60 · 활동 18 · 일기 36 · 소품 18 · 전설/라이벌/타이틀전/컷신/스탬프 전수 1인칭 0.
- ① 아지트 교감 실터치: 머리 CDP 드래그 `pointercancel 0` · 말풍선 `머리 위 손길이 다정한 모양이다. 눈이 절로 감긴다.` · 궁디팡팡 · 배 하악 `하악! 그 부위는 싫은 눈치다…` · 츄르 `다 먹고 만족스러운 듯 입맛을 다신다.` · 낚싯대 `냥! 덮치는 데 성공한 모양이다.`
- ② 자동진행 칸(휴식/산책·사냥/먹이수급) 활동 한 줄 4줄 수집 — 전부 3인칭 묘사 · 1인칭 0.
- ③ v4.8 결과 컷(대성공): `가뿐 점프!` · 인용 `한 방울도 안 튀긴 채 가뿐히 뛰어넘은 것 같다.` · 뱃지 `-1 야생` · 1.5초 자동 진행.
- ④ v4.8.1/v4.8.2 회귀: 생선가게 [서리 시작] 실터치·키보드 Enter 시작·Space 홀드 · 사장님 NPC 대사 유지 · 츄르 한도 선검사(차감 0·안내) · 그만두기 자동 100% · 결산 breakdown 분리 표기(합계=원장).
- 변경 파일: 위 2)의 파일 전부 + `js/core/version.js` · `index.html`(?v=483 · title) · `js/ui/minigame.js`(?v=483) · `js/ui/schedule_minigames_v42.js`(?v=483) · `README.md` · 신규 `tools/qa_v2_v483.py`.

## v4.8.4 (2026-12-26) — 🛠️ v4.8.3 삼중 재검증 마감 (M-1 · S-1~S-4 · 야성→야생) · 새 기능/화면/이미지 0

v4.8.3(커밋 `371122f` · `?v=483`) 삼중 재검증(뮤즈 8.95 · 알밤2호 · 자체 52주 실행 검증)에서 모인 마지막 잔여 이슈를 한 번에 마감.
`APP_VERSION = 'v4.8.4'` · `<title>길냥이 메이커 v4.8.4` · 캐시 쿼리 **`?v=484`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=484`.
새 기능·화면·메뉴·이미지 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `v12.1`·독립 프로토타입 무변경 · 피클 내장 `images` 미사용.

### 1) 수정 내역
- **(M-1 / 중간) 엔딩 후 자유 아지트 「💬 추억 회상 대화」 모달 고양이 1인칭 3줄** — `js/ui/post_ending_ui.js` `DEFAULT_REMINISCE_LINES` (`home.js` 가 `reminisceLines` 없이 `mountPostEndingBanner` 를 불러 이 기본값이 그대로 노출되던 것).
  - `처음 비 오던 골목에서 만났던 날 기억나? 그땐 네 손길도 낯설어서 한참을 망설였는데 말이야.` → `처음 비 오던 골목에서 만난 날이 떠오르는 모양이다. 그땐 손길도 낯설어 한참을 망설였다.`
  - `함께 사계절을 보내면서 시장 생선가게도, 방파제 등대도 전부 내 소중한 동네가 되었어.` → `사계절을 함께 보내며 시장 생선가게도, 방파제 등대도 이제는 제 소중한 동네가 된 눈치다.`
  - `52주가 지났어도 내 아지트는 언제나 여기야. 오늘도 나랑 같이 햇볕 쬐면서 쉴래?` → `52주가 지났어도 아지트는 늘 이 자리인 모양이다. 오늘도 같이 햇볕을 쬐며 쉬고 싶은 눈치다.`
  - 모달 표기: 3인칭 서술이므로 따옴표 대사(`"…"`) 제거 · 작은 라벨 `${catName}` → `${catName}의 기억`.
- **(S-1) 고양이 NPC 직접 인용 대사 3곳 → 3인칭 묘사** (사람 NPC 대사는 유지)
  - `js/core/district_requests_and_stories_v40.js` 뒷골목 대장 1화·4화 `"신참, 이 골목 규칙은 알고 다니나?"` / `"이제 이 구역 반쪽은 네 몫이다, 파트너."` → `새로 온 신참이 이 골목 규칙을 알고 다니는지 묻는 눈치입니다.` / `이제 이 구역 반쪽은 파트너 몫이라는 눈치입니다.`
  - `js/data/town_map_data.js` 얼룩이 `'오늘 밤 동네 경계 순찰, 너도 같이 돌겠냐?'` → `오늘 밤 동네 경계 순찰을 같이 돌겠느냐고 묻는 눈치다.`
- **(S-2) 컷신 52주 마지막 밤 `{CAT_NAME}` 대사 1줄** — `js/data/cutscene_data.js`: `너와 나의 이야기가` → `너와 이 아이의 이야기가`.
- **(S-3) 3인칭 문장 내 잔여 표현 6곳**
  - `js/data/ending_epilogues_data.js` catComment — `간식을 제일 많이 줘서 봐주는 모양이다!` → `간식을 제일 많이 주니까 그쯤은 눈감아 주는 모양이다!` · `고등어 한 마리만 더 주시면` → `…더 주면` · `우리 골목 냄새가` → `이 골목 냄새가` · `배를 쓰다듬어도 된단다…` → `배를 쓰다듬어도 된다는 눈치다…`
  - `js/data/prop_reactions_diary_data.js` diary_25 — `오늘도 우리 구역은` → `오늘도 이 구역은`
  - `js/ui/schedule_minigames_v42.js` 우산 2택 reply — `우산을 내 쪽으로` → `우산을 이쪽으로`
- **(S-4) 유지비 0인 주 `합계 -0엽전`** — `js/core/economy_and_pacing_v31.js` `breakdownText`: `totalCost > 0 ? '합계 -N엽전' : '합계 0엽전'` (공식·차감액 불변).
- **(야성 → 야생 전수 표준화)** `js/data/legendary_encounter_data.js` 보상 줄 `은빛 갈기의 야성 비기를…` → `은빛 갈기의 야생 비기를…` · 선택지 제목 `야성의 비기 전수받기` → `야생의 비기 전수받기` · `js/data/snack_recipes_data.js` 간식 이름 `야성 충전 닭가슴살 캣닢 져키` → `야생 충전 닭가슴살 캣닢 져키`. (v2_rebuild 런타임 JS 내 `야성` 0.)
- 버전·캐시: `js/core/version.js`(`v4.8.4`·주석) · `index.html`(타이틀 · `?v=484` 11곳) · 동적 import `js/ui/minigame.js` · `js/ui/schedule_minigames_v42.js` `?v=484`.

### 2) 검증 (`tools/qa_v2_v484.py` · 390×844 · has_touch · DPR2 · 빈 localStorage · 실제 `page.touchscreen.tap` / CDP touch / 실제 keyboard — JS `.click()` 우회 0)
- **로컬 PASS → `main` 커밋·푸시 → GitHub Pages `built` → 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=484` 동일 스크립트 PASS** (상세 수치는 `deliverables/길냥이메이커_v4_8_4_마감_2026-12-26/report.md`).
- 정적: `?v=484` 통일(구버전 0) · `야성` 0(런타임 JS) · 수정 표면 1인칭 잔여 0 · 옛 문구 잔여 0 · 사람 NPC·시스템 대사 유지 · v4.8.1~v4.8.3 회귀 마커 유지.
- 단위: `DEFAULT_REMINISCE_LINES` 3줄 · `catComment` 26 · `diary_25` · 우산 reply · 전설 보상·제목 · 컷신 `{CAT_NAME}` · 뒷골목 대장·얼룩이 문구 전수 1인칭 0.
- 실행: 엔딩 주입 → 자유 아지트 배너 → `💬 추억 회상 대화` 실터치 → 3줄 다음 넘김 실터치 → 모달 3줄 1인칭 0(스크린샷) · 전설 조우 `은빛 갈기` 실터치 → 보상 줄 `야생` 표기(스크린샷) · 유지비 0 결산 실터치 → `합계 0엽전`(스크린샷) · 아지트 CDP 쓰다듬기 `pointercancel 0` · 생선가게 서리 시작·키보드 Enter·Space 홀드 · 츄르 한도 선검사 · 그만두기 100% · 결산 분리 표기 · 결과 컷 `-1 야생` 뱃지.
- console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0.

## v4.9 (2026-12-26) — ⚖️ 보상 배율 단일 곡선(S 120 · A 110 · B 100 · C 90 · D 80 · F 60 · 자동/그만두기 70%) · 생선가게 서리 C/D/F 문구 일치 · 후반 경제 소폭 조정 · 문구 마감

대선님 확정 배율 곡선으로 전 미니게임·전 화면의 보상 계산을 **단일 함수/테이블**로 교체하고, 잔여 문구·표기를 마감한 빌드.
`APP_VERSION = 'v4.9'` · `<title>길냥이 메이커 v4.9` · 캐시 쿼리 **`?v=490`** · 라이브 `https://a01066671800-eng.github.io/cat-maker/v2/?v=490`.
새 메뉴·새 화면·새 재화 0 · 메인 버튼 수 그대로(1주차 4 · 5주차+ 6) · 루트 `v12.1`·독립 프로토타입 무변경 · 피클 내장 `images` 미사용.

### 1) 수정 내역
- **보상 배율 단일 테이블 — 신규 `js/core/reward_grades_v49.js`**
  - `REWARD_PCT_V49 = { S:120, A:110, B:100, C:90, D:80, F:60, auto:70 }` · `DIRECT_SUCCESS_GRADES_V49 = ['S','A','B']`
  - `gradeKeyV49()` (S~F · auto · 대성공→S·성공→B·아쉬움→D·실패→F 별칭) · `rewardPctV49()` · `scaleRewardDeltaV49(base, pct)` — **반올림 단일 규칙**: 100%는 그대로, 100% 초과는 `Math.max(base+1, Math.round(base*pct/100))`, 100% 미만은 `Math.max(0, Math.round(...))`, 음수(활동 트레이드오프)는 불변. `scaleRewardMapV49()` · `choiceGradeV49()` (상황 선택 알맞은 선택 = S 120% 또는 A 110%) · `gradeTableLineV49()` = `등급 보상 · S 120% · A 110% · B 100% · C 90% · D 80% · F 60% (그만두기=자동 70%)`.
  - 기존 `자동 100% / 직접 성공 130% / 실패 0` 체계 전면 교체 — `js/core/v35_rewards_and_late_game.js`(REWARD_MULTIPLIERS·calculateScaledOutcome: F 도 60% 지급·zeroedForFail 제거) · `js/core/pm_balance_v31.js`(GRADE_REWARD_RATIO·boostRewardDelta) · `js/core/engine.js`(applyScheduleSlot 은 B 100% 기준 성장에 퍼센트 배율만 적용, finishMinigame 등급 키) · `js/core/album_shards_v46.js`.
- **표시·예고 전수 동기화** — `js/ui/schedule_ui.js`(편성 안내 줄 `🤖 자동 진행 = 보상 70% · ✋ 직접 플레이 = S 120% · A 110% · B 100% · C 90% · D 80% · F 60% · 그만두기 = 자동 70%` · 칸별 `🤖 자동 70%:` / `👑 직접 S 120%:` / `💬 알맞은 선택 {S|A} {pct}%:` · 비교 줄 `⚖️ 자동 +X (70%) / 직접 B +Y (100%) ~ S +Z (120%)` · 등급표 parts 6단) · `js/core/pm_stage_runner_v40.js`(실행창 예고·비교·[B 100%~S 120%] 버튼·등급 힌트·결과 배너·대조 줄·그만두기=자동 70% 안내) · `js/ui/schedule_minigames_v42.js`(상황 선택 이벤트 20종 `bonusGrade` S/A) · `js/stage/event_result_fx_v48.js`(결과 컷 뱃지 70%·S 120/A 110 판정) · `js/ui/minigame.js`(직접 플레이 결과 카드) · `js/ui/settle.js`(정산 배지·보너스 박스·`칸별 합계`).
- **생선가게 서리 (`js/minigames/integrated/fish_heist_v47.js`)** — S `전설의 골목 도둑냥! (120%)` · A `날쌘 생선 도둑! (110%)` · B `배부른 서리 성공 (100%)` · C `아슬아슬 도망! (90%)` · **D 신설** `아슬아슬 도망! (80%)`(한 마리) · F `들켜서 서둘러 도망… (60%)`(0마리, 0%·빈손 문구 없음) · 훔친 생선만큼 포만감 · 결과 대조 줄 `이 등급 지급 {pct}%` · **`순응 -2` 활동 벌점 제거**(`pm_balance_v31.js` fish_heist statDeltas).
- **다른 통합 미니게임 D 등급 추가** — `hunt_play_v42.js`(D 0점 미만 구간) · `duel_v2_v42.js`(패배 시 아슬아슬 C / 밀림 D) · `blanket_knead_v42.js` · `knead_baby_v42.js` RANKS D + 등급표 기본 문구 6단 교체.
- **후반 경제 소폭 조정 (`js/core/economy_and_pacing_v31.js`)** — 큰 잔고 자동지출 상향(250:24 · 320:28 · 400:34 · 500:46 · 650:60 · 800:78 · 1000+:96, 기존 250:21·320:24·400:28·500:40·650:54·800:70) + 41주+ 기본 돌봄비 7(기존 6). 60~200 구간·초중반 불변, 52주 완주 실측 가능. 전/후 비교: `deliverables/길냥이메이커_v4_9_밸런스마감_2026-12-26/economy_compare_v49.json`.
- **문구·표기 마감** — 정산 `'이번 주에 접어 둔 이야기'` `{WEEK}` 미치환 수정(아카이브 저장 시 `fillWeekTokenV49` · 정산/수첩 렌더 `fillWeekTokens`) · `을(를)` 조사 자동 선택 신규 `js/core/particles_v49.js`(`pickParticleKo`/`withParticleKo`, diary_35 는 자연어로 수정, 토스트·마을·상점·전설/타이틀전 잔여 `을(를)/은(는)/이(가)/와(과)` 정리) · `js/ui/post_ending_ui.js` `DEFAULT_REMINISCE_LINES` 2번째 줄 `제` 제거·미사용 `speaker` 제거·3줄 `~모양이다` 어미 통일 · 뒷골목 대장 4화 `파트너에게 양보하는 눈치입니다` · 타이틀전 라이벌 고양이 한 줄 따옴표 제거(3인칭 묘사) · 용어 통일 `순종도`→`순응` · `유대`→`유대감`.
- 버전·캐시: `js/core/version.js`(`v4.9`·주석) · `index.html`(타이틀 · `?v=490` 11곳) · 동적 import `js/ui/minigame.js` · `js/ui/schedule_minigames_v42.js` `?v=490`.

### 2) 검증 (`tools/qa_v2_v490.py` · 390×844 · has_touch · DPR2 · 실제 `page.touchscreen.tap` / CDP touch / 실제 keyboard — JS `.click()` 우회 0)
- 정적: `?v=490` 통일 · 배율 테이블 · 주석 제외 보상 파일 15개 옛 문구(`130%`·`자동 100%`·`성장·엽전 0`·`빈손`·`보상 0%`·`(0%)`) 잔여 0 · D 등급 지원 · 서리 문구 · 추억 회상 · `{WEEK}` · 조사 · 용어 통일.
- 단위: `REWARD_PCT_V49` · `gradeKeyV49` 별칭 · `scaleRewardDeltaV49` 반올림 단일 규칙(불일치 0) · `rewardCompareTotals` · `calculateScaledOutcome` 전 등급(S~F·auto) 표대로 지급 · `buildGradeTableParts` · `calcWeeklyUpkeep`(유지비 0/후반) · `simulateEconomyCheck` · 2택 이벤트 20종 `bonusGrade` · 조사 선택 · diary_35 · `fillWeekTokens`.
- 실행(실터치): 편성 시트 새 배율 예고 · 자동 3칸 실행 → 칸별 예고(70%) == 실제 지급(오차 0) · 정산 70% 배지·`칸별 합계`·`{WEEK}` 치환 · 생선가게 서리 직접 플레이 S/D/C/F 각 1주(문구·배율·순응 벌점 없음·정산 보너스 박스) · 그만두기 자동 70% 안내·적용 · 유지비 0 주 `합계 0엽전` · 츄르 한도/재고 0 선검사 · 아지트 쓰다듬기 CDP 드래그 `pointercancel 0` · 추억 회상 3줄 `~모양이다` 통일.
- console.error 0 · pageerror 0 · HTTP 4xx/5xx 0 · 가로 오버플로 0.
