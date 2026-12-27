/* 자동 생성: cat-maker/v2_rebuild/tools/gen_data.py — 직접 고치지 말고 생성기를 고친다. */
// 폴라로이드 추억 앨범 72종 (v12 album.json 50종 + 고유 일러스트 스토리 22종 · cond 로 해금)
export const ALBUM_CATALOG = [
  {
    "id": "first_meet",
    "kind": "시작",
    "title": "첫 만남",
    "diary": "골목 상자 안에서 처음 마주친 눈. 그날부터 내 하루에 네가 생겼다.",
    "hint": "1주차에 자동으로 남는 사진",
    "cond": {
      "week": 1
    }
  },
  {
    "id": "album_first_eye_open",
    "kind": "시작",
    "title": "세상에 처음 본 당신",
    "diary": "감겨 있던 작은 눈꺼풀이 천천히 열렸다. 세상에 태어나 처음 본 것은 다정하게 지켜봐 준 당신이었다.",
    "hint": "2주차 첫 눈맞춤 순간에 열리는 사진",
    "cond": {
      "flag": "babyFirstEyeOpen"
    }
  },
  {
    "id": "week5",
    "kind": "시작",
    "title": "골목의 아침",
    "diary": "5주가 지났다. 이제 이 골목의 냄새를 네가 먼저 알아본다.",
    "hint": "5주차가 되면",
    "cond": {
      "week": 5
    }
  },
  {
    "id": "spring",
    "kind": "계절",
    "title": "벚꽃이 지는 골목",
    "diary": "꽃잎이 바닥에 쌓였다. 네 발자국이 그 위에 작은 길을 냈다.",
    "hint": "봄(1~13주)에",
    "cond": {
      "season": "봄"
    }
  },
  {
    "id": "summer",
    "kind": "계절",
    "title": "여름의 시작",
    "diary": "아스팔트가 뜨겁다. 그늘을 찾아 걷는 너를 따라 나도 땀을 흘렸다.",
    "hint": "여름(14~26주)이 오면",
    "cond": {
      "season": "여름"
    }
  },
  {
    "id": "autumn",
    "kind": "계절",
    "title": "가을 골목",
    "diary": "낙엽이 발밑에서 바스락거린다. 너는 그 소리가 좋은지 자꾸 밟았다.",
    "hint": "가을(27~39주)이 오면",
    "cond": {
      "season": "가을"
    }
  },
  {
    "id": "winter",
    "kind": "계절",
    "title": "첫눈",
    "diary": "첫눈이 왔다. 코끝에 눈송이가 앉자 너는 고개를 세차게 흔들었다.",
    "hint": "겨울(40~52주)이 오면",
    "cond": {
      "season": "겨울"
    }
  },
  {
    "id": "week52",
    "kind": "시작",
    "title": "오십이 주",
    "diary": "한 해가 지났다. 골목은 그대로인데, 너는 처음의 네가 아니다.",
    "hint": "52주차가 되면",
    "cond": {
      "week": 52
    }
  },
  {
    "id": "fish",
    "kind": "외출",
    "title": "생선가게 할머니",
    "diary": "할머니는 네 이름을 아직 모르지만, 벌써 세 번째로 참치를 떼어 주셨다.",
    "hint": "생선가게 앞에 처음 나가면",
    "cond": {
      "place": "fish"
    }
  },
  {
    "id": "conv",
    "kind": "외출",
    "title": "편의점 골목의 밤",
    "diary": "자판기 불빛 아래에서 알바생과 눈이 마주쳤다. 다음엔 이름을 물어볼까.",
    "hint": "편의점 골목에 처음 나가면",
    "cond": {
      "place": "conv"
    }
  },
  {
    "id": "lot",
    "kind": "외출",
    "title": "햇살 공터",
    "diary": "풀밭에 배를 대고 누웠다. 세상에서 제일 편한 자세를 찾은 날.",
    "hint": "햇살 공터에 처음 나가면",
    "cond": {
      "place": "lot"
    }
  },
  {
    "id": "roof",
    "kind": "외출",
    "title": "높은 지붕의 별",
    "diary": "골목 전체가 발아래였다. 별을 일곱 개 세고 잠이 들었다.",
    "hint": "높은 지붕에 처음 오르면",
    "cond": {
      "place": "roof"
    }
  },
  {
    "id": "vet",
    "kind": "외출",
    "title": "동물병원 앞",
    "diary": "유리문 너머에서 하얀 가운이 손을 흔들었다. 무섭지 않았다.",
    "hint": "동물병원 앞에 처음 나가면",
    "cond": {
      "place": "vet"
    }
  },
  {
    "id": "outing3",
    "kind": "외출",
    "title": "동네의 얼굴들",
    "diary": "이제는 골목을 걸으면 아는 냄새가 먼저 인사를 한다.",
    "hint": "동네 외출을 3번 하면",
    "cond": {
      "outingCount": 3
    }
  },
  {
    "id": "friend",
    "kind": "외출",
    "title": "길냥이 친구",
    "diary": "담장 위에서 만난 녀석과 코를 맞췄다. 말 없이 통하는 게 있다.",
    "hint": "야생 300/500 이상이 되면",
    "cond": {
      "stat": {
        "key": "wild",
        "min": 300
      }
    }
  },
  {
    "id": "rain",
    "kind": "외출",
    "title": "비 오는 날",
    "diary": "비를 피해 처마 밑에 앉아 빗줄기를 바라봤다. 빗소리가 유난히 컸다.",
    "hint": "빗방울 피하기에서 대성공",
    "cond": {
      "grade": {
        "activity": "rain",
        "grade": "대성공"
      }
    }
  },
  {
    "id": "wall",
    "kind": "손맛",
    "title": "담벼락 위에서",
    "diary": "지붕 틈을 한 번에 뛰어넘었다. 심장이 아직도 두근거린다.",
    "hint": "담벼락 점프에서 대성공",
    "cond": {
      "grade": {
        "activity": "wall",
        "grade": "대성공"
      }
    }
  },
  {
    "id": "punch",
    "kind": "손맛",
    "title": "골목 대장",
    "diary": "예비 동작을 읽고 받아쳤다. 오늘부터 이 골목의 위쪽은 내 자리다.",
    "hint": "영역 싸움에서 대성공",
    "cond": {
      "grade": {
        "activity": "punch",
        "grade": "대성공"
      }
    }
  },
  {
    "id": "contest",
    "kind": "손맛",
    "title": "평가전 무대",
    "diary": "사람들이 둘러섰다. 떨렸지만 고개를 들었다. 나는 이 골목의 고양이다.",
    "hint": "평가전에서 S등급",
    "cond": {
      "eval": "S"
    }
  },
  {
    "id": "great3",
    "kind": "손맛",
    "title": "손끝의 기적",
    "diary": "세 번 연속 완벽했다. 손끝이 네 마음을 읽은 것 같았다.",
    "hint": "직접 플레이로 대성공 3회",
    "cond": {
      "manualGreat": 3
    }
  },
  {
    "id": "great8",
    "kind": "손맛",
    "title": "통하는 손",
    "diary": "이제는 네가 먼저 머리를 들이민다. 손이 기억하는 게 있다.",
    "hint": "직접 플레이로 대성공 8회",
    "cond": {
      "manualGreat": 8
    }
  },
  {
    "id": "mood90",
    "kind": "마음",
    "title": "골골송",
    "diary": "발밑에 몸을 비비며 골골송이 멈추지 않는다. 오늘은 내가 자랑스럽다.",
    "hint": "기분 90/100 이상일 때",
    "cond": {
      "stat": {
        "key": "mood",
        "min": 90
      }
    }
  },
  {
    "id": "clean92",
    "kind": "마음",
    "title": "반짝이는 털",
    "diary": "햇살에 털 한 올 한 올이 빛난다. 오늘은 유난히 윤기가 흐른다.",
    "hint": "청결 92/100 이상일 때",
    "cond": {
      "stat": {
        "key": "clean",
        "min": 92
      }
    }
  },
  {
    "id": "calm",
    "kind": "마음",
    "title": "편안한 잠",
    "diary": "피로가 다 가셨다. 새근새근 잠든 얼굴을 한참 봤다.",
    "hint": "피로 8/100 이하(체력 92 이상)일 때",
    "cond": {
      "stat": {
        "key": "fatigue",
        "max": 8
      }
    }
  },
  {
    "id": "typhoon",
    "kind": "계절",
    "title": "태풍의 밤",
    "diary": "바람이 골목을 뒤집었다. 처마 밑 평상에 나란히 앉아 아침을 기다렸다.",
    "hint": "여름 태풍의 밤(24주차 무렵)",
    "cond": {
      "week": 24
    }
  },
  {
    "id": "decor_box",
    "kind": "아지트",
    "title": "상자 집",
    "diary": "상자를 세워 두었더니 하루 종일 들어갔다 나왔다. 문이 마음에 든 모양이다.",
    "hint": "상자 집을 아지트에 배치",
    "cond": {
      "decor": "box_house"
    }
  },
  {
    "id": "decor_bed",
    "kind": "아지트",
    "title": "방석",
    "diary": "방석 위에서 몸이 쏙 꺼졌다. 이제 여기가 네 자리다.",
    "hint": "방석을 아지트에 배치",
    "cond": {
      "decor": "cushion"
    }
  },
  {
    "id": "decor_tower",
    "kind": "아지트",
    "title": "원목 2단 전망대",
    "diary": "꼭대기에 올라가 세상을 내려다본다. 오늘은 네가 이 골목의 주인이다.",
    "hint": "원목 2단 전망대를 아지트에 배치",
    "cond": {
      "decor": "cat_tower"
    }
  },
  {
    "id": "decor_full",
    "kind": "아지트",
    "title": "나만의 아지트",
    "diary": "상자, 방석, 담요, 나무 전망대. 네 물건이 넷이 되었다. 이제 진짜 아지트다.",
    "hint": "아지트 아이템 4개를 배치",
    "cond": {
      "decorCount": 4
    }
  },
  {
    "id": "ending_happy",
    "kind": "엔딩",
    "title": "따뜻한 아지트",
    "diary": "골목 끝에서 만난 사람이, 이제 너의 사람이 되었다.",
    "hint": "해피 엔딩",
    "cond": {
      "ending": "happy"
    }
  },
  {
    "id": "ending_normal",
    "kind": "엔딩",
    "title": "동네 명물",
    "diary": "골목의 모두가 너를 알아본다. 오늘도 잘 살아냈다.",
    "hint": "노멀 엔딩",
    "cond": {
      "ending": "normal"
    }
  },
  {
    "id": "ending_wild",
    "kind": "엔딩",
    "title": "골목의 왕",
    "diary": "누구의 것도 아닌, 골목 전체가 너의 영역이다.",
    "hint": "야생 엔딩",
    "cond": {
      "ending": "wild"
    }
  },
  {
    "id": "ending_hunger",
    "kind": "엔딩",
    "title": "떠난 발자국",
    "diary": "빈 밥그릇만 남았다. 너는 다른 골목으로 걸어갔다.",
    "hint": "굶주림 배드 엔딩",
    "cond": {
      "ending": "bad_hunger"
    }
  },
  {
    "id": "ending_sick",
    "kind": "엔딩",
    "title": "차가운 밤",
    "diary": "손을 써 보기도 전에, 온기가 떠났다.",
    "hint": "병 배드 엔딩",
    "cond": {
      "ending": "bad_sick"
    }
  },
  {
    "id": "ending_cold",
    "kind": "엔딩",
    "title": "한파의 밤",
    "diary": "겨울이 너무 길었다. 눈 위에 남은 발자국이 이내 지워졌다.",
    "hint": "겨울 한파 배드 엔딩",
    "cond": {
      "ending": "bad_cold"
    }
  },
  {
    "id": "ending_hidden",
    "kind": "엔딩",
    "title": "추억 수집가",
    "diary": "사진첩을 한 장씩 넘길 때마다 그날의 냄새가 났다. 봄, 여름, 가을, 겨울—우리는 사계절을 온전히 함께 보냈다.",
    "hint": "추억 앨범(엔딩 컷 제외) 76% 이상 + 사계절 완주",
    "cond": {
      "ending": "hidden"
    }
  },
  {
    "id": "bond_fish",
    "kind": "인연",
    "title": "생선가게의 식구",
    "diary": "할머니가 신문지 깐 자리를 내어 주었다. 이제 생선가게 계단이 제일 편한 자리다.",
    "hint": "생선가게 할머니와의 인연을 완성하면",
    "cond": {
      "npcBond": "fish"
    }
  },
  {
    "id": "bond_conv",
    "kind": "인연",
    "title": "자판기 앞 단골",
    "diary": "새벽 두 시 자판기 불빛. 알바생이 손을 흔들면 꼬리가 저절로 올라간다.",
    "hint": "편의점 야간 알바와의 인연을 완성하면",
    "cond": {
      "npcBond": "conv"
    }
  },
  {
    "id": "bond_lot",
    "kind": "인연",
    "title": "공터의 새 대장",
    "diary": "공터 한가운데 담벼락 위. 이제 이 높은 자리가 내 것이다.",
    "hint": "공터 대장 얼룩이와의 인연을 완성하면",
    "cond": {
      "npcBond": "lot"
    }
  },
  {
    "id": "bond_roof",
    "kind": "인연",
    "title": "지붕의 후계자",
    "diary": "별이 쏟아지는 지붕 위, 구름이 옆자리에 나란히 앉았다.",
    "hint": "지붕의 노장 구름과의 인연을 완성하면",
    "cond": {
      "npcBond": "roof"
    }
  },
  {
    "id": "bond_vet",
    "kind": "인연",
    "title": "하얀 가운의 친구",
    "diary": "병원 문이 무섭지 않다. 하얀 가운의 손등이 먼저 인사를 건넨다.",
    "hint": "동물병원 수의사와의 인연을 완성하면",
    "cond": {
      "npcBond": "vet"
    }
  },
  {
    "id": "dad_clue1",
    "kind": "인연",
    "title": "금빛 방울의 흔적",
    "diary": "골목 구석에서 발견한 낡은 금빛 방울. 어르신이 전설의 아빠냥을 닮았다고 했다.",
    "hint": "20주차 무렵, 골목의 복선을 따라가면",
    "cond": {
      "flag": "dadClue1"
    }
  },
  {
    "id": "dad_clue2",
    "kind": "인연",
    "title": "담장 위의 낯선 성묘",
    "diary": "추운 저녁 담장 위에서 생선 한 토막을 내려놓은 위풍당당한 실루엣.",
    "hint": "38주차 무렵, 담장 위를 올려다보면",
    "cond": {
      "flag": "dadClue2"
    }
  },
  {
    "id": "umbrella_reunion",
    "kind": "인연",
    "title": "기적의 재회",
    "diary": "여름날 노란 우산을 기울여 주던 그 사람이 겨울 끝자락 다시 골목에 나타났다.",
    "hint": "비 오는 날 우산을 씌워 준 인연이 이어지면",
    "cond": {
      "flag": "umbrella2"
    }
  },
  {
    "id": "ending_npc_fish",
    "kind": "엔딩",
    "title": "생선가게 마스코트",
    "diary": "할머니의 발밑, 신문지 깐 자리가 이제 네 자리다.",
    "hint": "생선가게 할머니와의 인연 엔딩",
    "cond": {
      "ending": "npc_fish"
    }
  },
  {
    "id": "ending_npc_conv",
    "kind": "엔딩",
    "title": "편의점 단골 스타",
    "diary": "새벽 두 시의 불빛 아래, 알바생과 나누는 인사가 하루의 시작이 되었다.",
    "hint": "편의점 야간 알바와의 인연 엔딩",
    "cond": {
      "ending": "npc_conv"
    }
  },
  {
    "id": "ending_npc_vet",
    "kind": "엔딩",
    "title": "수의사 곁의 조수",
    "diary": "하얀 가운의 손이 머리를 쓸어 준다. 이제 아픈 곳을 말없이 알아봐 주는 사이가 되었다.",
    "hint": "동물병원 수의사와의 인연 엔딩",
    "cond": {
      "ending": "npc_vet"
    }
  },
  {
    "id": "ending_boss_street",
    "kind": "엔딩",
    "title": "최강 길대장",
    "diary": "공터의 대장을 넘어 지붕의 노장까지 인정했다. 이 골목의 가장 높은 자리가 네 것이다.",
    "hint": "공터 대장과 지붕 노장의 인연 + 평가전 석권",
    "cond": {
      "ending": "boss_street"
    }
  },
  {
    "id": "ending_hidden_dad",
    "kind": "엔딩",
    "title": "아빠냥이의 비밀",
    "diary": "노을 진 옥상에서, 멀리서 지켜보던 아빠냥이가 마침내 다가와 코를 맞댔다.",
    "hint": "20·38주차 복선 + 높은 야생과 호기심",
    "cond": {
      "ending": "hidden_dad"
    }
  },
  {
    "id": "ending_moved_away",
    "kind": "엔딩",
    "title": "다른 동네로 떠난 길냥이",
    "diary": "며칠 뒤, 옆 동네 시장 생선가게 할머니에게서 소문이 들렸다. 우리 냥이가 그곳 햇볕 좋은 처마 밑에서 제법 씩씩하게 잘 지낸다더라…",
    "hint": "살림이 빠듯한 주 3주 연속 (엽전 0 + 배부름 35 이하·기본 돌봄비 미납)",
    "cond": {
      "ending": "moved_away"
    }
  },
  {
    "id": "bond20",
    "kind": "마음",
    "title": "첫 골골송",
    "diary": "손끝에서 짜 주는 간식을 먹으며 처음으로 낮은 골골송이 울렸다. 이제 이 사람이 조금은 편한가 보다.",
    "hint": "유대감 100/500 이상이 되면",
    "cond": {
      "stat": {
        "key": "bond",
        "min": 100
      }
    }
  },
  {
    "id": "bond45",
    "kind": "마음",
    "title": "마음이 통한 날",
    "diary": "내가 먼저 다가가 눈을 맞춘다. 말이 없어도 통하는 게 있다.",
    "hint": "유대감 225/500 이상이 되면",
    "cond": {
      "stat": {
        "key": "bond",
        "min": 225
      }
    }
  },
  {
    "id": "album_u01_winter_shelter_box",
    "kind": "서사",
    "title": "겨울 쉼터 상자 속 귤과 고양이",
    "diary": "상자 안에 담요를 깔아 주었더니, 그 겨울 내내 네가 가장 좋아하는 자리가 되었다. 귤 냄새까지 포근했다.",
    "hint": "연속 서사 「골목 한켠의 작은 겨울집」을 마치면",
    "cond": {
      "chain": "CHAIN_WINTER_SHELTER"
    }
  },
  {
    "id": "album_u02_busking_guitar_case",
    "kind": "서사",
    "title": "버스킹 기타 케이스 위 낮잠",
    "diary": "저녁 무렵 공터 벤치 옆, 기타 케이스가 네 낮잠 자리가 되었다. 청년의 노래가 끝나도 네 가슴은 일렁였다.",
    "hint": "연속 서사 「기타 소리 따라 흐르는 인연」을 마치면",
    "cond": {
      "chain": "CHAIN_STREET_MUSICIAN"
    }
  },
  {
    "id": "album_u03_grandpa_garden_butterfly",
    "kind": "서사",
    "title": "할아버지 화분 텃밭의 나비",
    "diary": "할아버지 화분 텃밭에 나비가 날아들었다. 앞발을 뻗는 너를 보며 할아버지도 환하게 웃으셨다.",
    "hint": "연속 서사 「할아버지의 작은 화분 텃밭」을 마치면",
    "cond": {
      "chain": "CHAIN_NEIGHBOR_GARDEN"
    }
  },
  {
    "id": "album_u04_rainy_umbrella_tent",
    "kind": "서사",
    "title": "비 오는 날 처마 밑 우산 천막",
    "diary": "비 오는 골목, 처마 밑 우산 천막 아래로 쏙 들어가 비를 피했다. 한 고양이의 하루가 빗소리 속에서 잠시 숨을 돌렸다.",
    "hint": "연속 서사 「골목 대장 얼룩이의 왕좌」를 마치면",
    "cond": {
      "chain": "CHAIN_RIVAL_EOLRUK"
    }
  },
  {
    "id": "album_u05_oden_cart_steam",
    "kind": "서사",
    "title": "밤 골목 오뎅 포장마차 따뜻한 김",
    "diary": "새벽 편의점 불빛 옆, 오뎅 수레의 따뜻한 김이 네 코끝에 맴돌았다. 한 모금의 온기가 밤을 견디게 했다.",
    "hint": "연속 서사 「새벽 2시, 편의점 불빛 아래」를 마치면",
    "cond": {
      "chain": "CHAIN_MINJI_CONVENIENCE"
    }
  },
  {
    "id": "album_u06_phonebooth_snow_refuge",
    "kind": "돌발",
    "title": "낡은 공중전화 부스 안의 작은 피난처",
    "diary": "눈 내리는 밤, 낡은 공중전화 부스 안이 작은 피난처가 되었다. 누군가 채워 둔 온기 덕분에 겨울 밤이 무섭지 않았다.",
    "hint": "돌발 사건 「길고양이 급식소의 온수팩」을 겪으면",
    "cond": {
      "event": "s_winter_feeding"
    }
  },
  {
    "id": "album_u07_bakery_morning_scent",
    "kind": "돌발",
    "title": "동네 빵집 아침 식빵 굽는 향기",
    "diary": "동네 빵집 아궁이 굴뚝에서 아침 냄새가 번져 나왔다. 고소한 향을 따라 발걸음을 옮기다 보니, 어느새 골목 끝이었다.",
    "hint": "돌발 사건 「할머니의 정성 어린 북어국 냄새」를 겪으면",
    "cond": {
      "event": "r2_grandma_soup"
    }
  },
  {
    "id": "album_u08_teahouse_teacup",
    "kind": "돌발",
    "title": "한옥 찻집 평상 위 찻잔과 햇살",
    "diary": "한옥 찻집 평상 위, 찻잔 옆에 얌전히 앉아 햇살을 받았다. 대추차 향이 하루를 천천히 데워 주었다.",
    "hint": "한옥 찻집 앞 「찻집 주인의 따뜻한 대추차 향기」를 겪으면",
    "cond": {
      "event": "TEA_01_OWNER_WARM_MILK"
    }
  },
  {
    "id": "album_u09_keyboard_loaf",
    "kind": "돌발",
    "title": "골목 벤치 위 식빵 굽기",
    "diary": "골목 벤치 한가운데에 식빵처럼 앉아 버렸다. 옆에 놓인 종이컵의 따스한 김을 두고, 너는 세상에서 제일 편안한 표정을 지었다.",
    "hint": "돌발 사건 「골목 벤치 위 긴급 점검」을 겪으면",
    "cond": {
      "event": "extra_evt_01"
    }
  },
  {
    "id": "album_u10_robot_vacuum_captain",
    "kind": "돌발",
    "title": "골목 배달 로봇 위에 올라탄 선장",
    "diary": "윙윙거리는 배달 로봇 위에 올라탄 채 골목을 한 바퀴. 오늘 네가 이 골목의 선장이다.",
    "hint": "돌발 사건 「골목 배달 로봇 위의 선장」을 겪으면",
    "cond": {
      "event": "extra_evt_15"
    }
  },
  {
    "id": "album_u11_scarf_buried_nose",
    "kind": "서사",
    "title": "낡은 목도리에 파묻힌 코",
    "diary": "할머니가 떠 주신 목도리에 코를 파묻으면, 붉은 털실에 담긴 1년의 온기가 스며든다.",
    "hint": "연속 서사 「붉은 털실에 담긴 시간」을 마치면",
    "cond": {
      "chain": "CHAIN_GRANDMA_SCARF"
    }
  },
  {
    "id": "album_u12_window_sparrow_chatter",
    "kind": "서사",
    "title": "처마 끝 참새 구경",
    "diary": "처마 끝 참새가 뾰족하게 울면 너도 평상 끝에 앞발을 걸치고 더듬더듬 대답했다. 그 새가 처음 만난 봄의 친구다.",
    "hint": "연속 서사 「비 오는 날의 작은 생명」을 마치면",
    "cond": {
      "chain": "CHAIN_RAIN_SPARROW"
    }
  },
  {
    "id": "album_u13_cherry_blossom_nose",
    "kind": "돌발",
    "title": "벚꽃 잎이 코끝에 내려앉은 순간",
    "diary": "밤 벚꽃 아래, 꽃잎 한 장이 코끝에 내려앉았다. 고개를 갸웃하는 네 얼굴이 봄밤보다 환했다.",
    "hint": "돌발 사건 「밤 벚꽃 아래」를 겪으면",
    "cond": {
      "event": "r_cherry_night"
    }
  },
  {
    "id": "album_u14_bell_collar_mirror",
    "kind": "서사",
    "title": "방울 목걸이와 돌확 물에 비친 모습",
    "diary": "아빠냥이가 남긴 낡은 청동 방울을 끈에 달아 목에 걸어 보았다. 돌확 물에 비친 자기 모습에 앞발로 방울을 톡 건드려 보았다. 아빠냥이처럼 당당하게.",
    "hint": "연속 서사 「오래된 뱃지, 아빠의 기억」을 마치면",
    "cond": {
      "chain": "CHAIN_FATHER_TRACES"
    }
  },
  {
    "id": "album_u15_paper_boat_basin",
    "kind": "돌발",
    "title": "대야 속 종이배와 물장난",
    "diary": "대야에 띄운 종이배를 앞발로 살짝 밀어 보았다. 잔물결 위로 아침 햇살이 반짝였다.",
    "hint": "돌발 사건 「아지트 물그릇 찹찹 실험」을 겪으면",
    "cond": {
      "event": "extra_evt_10"
    }
  },
  {
    "id": "album_u16_lighthouse_boots",
    "kind": "돌발",
    "title": "등대지기 장화 옆 웅크리기",
    "diary": "등대지기의 장화 옆에 웅크려 앉았다. 바닷바람은 차가웠지만, 생선 굽는 냄새와 파도 소리가 따뜻했다.",
    "hint": "바닷가 방파제 「등대지기의 방금 낚은 전갱이 한 마리」를 겪으면",
    "cond": {
      "event": "SEA_01_LIGHTHOUSE_FISH"
    }
  },
  {
    "id": "album_u17_turntable_lp_spin",
    "kind": "돌발",
    "title": "찻집 축음기 위 돌아가는 LP판 구경",
    "diary": "돌아가는 LP판을 보며 고개를 꺾은 채 한참을 서 있었다. 세상에 저렇게 둥근 물건이 또 있을까.",
    "hint": "돌발 사건 「찻집 평상의 낡은 축음기」를 겪으면",
    "cond": {
      "event": "extra_evt_02"
    }
  },
  {
    "id": "album_u18_puddle_sky_step",
    "kind": "돌발",
    "title": "비 온 뒤 물웅덩이 속 하늘 밟기",
    "diary": "비 온 뒤 물웅덩이에 하늘이 담겨 있었다. 조심스레 앞발을 내딛자 구름이 찰랑하고 흔들렸다.",
    "hint": "돌발 사건 「얼어붙은 웅덩이 스케이트」를 겪으면",
    "cond": {
      "event": "s_winter_ice_puddle"
    }
  },
  {
    "id": "album_u19_curtain_sunbeam_peek",
    "kind": "돌발",
    "title": "골목 빨래 줄 커튼 틈새 숨바꼭질",
    "diary": "햇살이 부풀어 오른 커튼 사이로 빼꼼 얼굴을 내밀었다. 숨바꼭질은 언제나 네가 이긴다.",
    "hint": "돌발 사건 「골목 빨래 줄의 하얀 커튼」을 겪으면",
    "cond": {
      "event": "extra_evt_13"
    }
  },
  {
    "id": "album_u20_telescope_stargazing",
    "kind": "돌발",
    "title": "밤하늘 별자리 망원경 옆",
    "diary": "망원경 옆에 나란히 앉아 밤하늘을 올려다봤다. 별이 쏟아지는 지붕에서, 네가 제일 밝게 빛났다.",
    "hint": "돌발 사건 「별 쏟아지는 지붕」을 겪으면",
    "cond": {
      "event": "r_night_sky"
    }
  },
  {
    "id": "album_kneading",
    "kind": "마음",
    "title": "작은 앞발의 꾹꾹이",
    "diary": "담요 방석 위에서 작은 앞발로 꾹꾹, 리듬을 새겼다. 오늘도 네 곁이 세상에서 제일 안전한 곳이다.",
    "hint": "꾹꾹이 순간을 맞으면",
    "cond": {
      "flagAny": [
        "first_kneading_seen",
        "healing_kneading_seen"
      ]
    }
  },
  {
    "id": "album_slow_blink",
    "kind": "마음",
    "title": "천천히 눈 감는 눈키스",
    "diary": "저녁 아지트, 눈을 지그시 감았다가 천천히 떠 보였다. 말보다 깊은 인사를 너는 안다.",
    "hint": "눈키스 순간을 맞으면",
    "cond": {
      "flag": "slow_blink_kiss_seen"
    }
  }
];

export const ALBUM_TOTAL = ALBUM_CATALOG.length;

export function albumCard(id) {
  return ALBUM_CATALOG.find((c) => c.id === id) || null;
}

// v4.3.1 — 엔딩 도감 25종 표시 순서 (앨범 상단 '엔딩 수집 N / 25' · 제목·힌트는 endings_data/endings_rule 이 단일 출처)
export const ENDING_DEX_IDS = [
  "happy",
  "normal",
  "wild",
  "hidden",
  "hidden_dad",
  "boss_street",
  "npc_fish",
  "npc_conv",
  "npc_vet",
  "title_grandslam",
  "title_charm_star",
  "title_martial_champ",
  "legend_hunter",
  "alley_detective",
  "sleep_monarch",
  "rich_azit_butler",
  "allround_balance",
  "free_wanderer",
  "cafe_mascot",
  "happy_chubby",
  "miser_safe_cat",
  "moved_away",
  "bad_hunger",
  "bad_sick",
  "bad_cold"
];

export default ALBUM_CATALOG;
