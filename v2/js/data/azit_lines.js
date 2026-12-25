/* 자동 생성: cat-maker/v2_rebuild/tools/gen_data.py — 직접 고치지 말고 생성기를 고친다. */
// v4.8.3 — 아지트 반응 대사 30종을 3인칭 관찰자 묘사로 개편(고양이 1인칭 말하기 제거). 생성기(v12_data.py IDLE)는 루트 v12 보존을 위해 미변경.
// 아지트 상호작용 대사 30종 (순응형 tame 10 · 야생형 wild 10 · 호기심형 curious 10)
// anchor: touch(손길) · cushion(방석) · scratch(스크래처) · tower(나무 전망대) · rod(낚싯대) · toy(장난감)
import { HOME_CARE_DIALOGUES_EXTRA } from './narrative_expansion.js';

export const AZIT_LINES = [
  {
    "id": "idle_tame_01",
    "trait": "tame",
    "anchor": "touch",
    "action": "손길에 맞춰 고개를 슬며시 기울이며 골골거린다.",
    "text": "손바닥이 따뜻한 모양이다. 조금만 더 만져 주기를 바라는 눈치다."
  },
  {
    "id": "idle_tame_02",
    "trait": "tame",
    "anchor": "touch",
    "action": "배를 살짝 보이며 발라당 눕는다.",
    "text": "오늘은 기분이 아주 좋은 모양이다! 배를 쓰담쓰담해도 된다는 듯 발라당 눕는다."
  },
  {
    "id": "idle_tame_03",
    "trait": "tame",
    "anchor": "cushion",
    "action": "방석 한가운데 둥글게 말려 눈을 감는다.",
    "text": "포근해서 잠이 솔솔 오는 모양이다... 옆에 같이 앉아 주기를 바라는 눈치다."
  },
  {
    "id": "idle_tame_04",
    "trait": "tame",
    "anchor": "cushion",
    "action": "꾹꾹이를 한참 하더니 만족스럽게 자리를 잡는다.",
    "text": "여기서는 자기 냄새가 나서 마음이 제일 편한 모양이다."
  },
  {
    "id": "idle_tame_05",
    "trait": "tame",
    "anchor": "scratch",
    "action": "조심스레 앞발을 긁고는 이쪽을 올려다본다.",
    "text": "발톱 정리를 잘해 낸 모양이다. 어깨를 펴고 칭찬을 기다리는 눈치다."
  },
  {
    "id": "idle_tame_06",
    "trait": "tame",
    "anchor": "tower",
    "action": "꼭대기 칸에서 아래를 내려다보며 꼬리를 살랑인다.",
    "text": "높은 데서 보니 골목 어귀가 한눈에 다 보이는 모양이다."
  },
  {
    "id": "idle_tame_07",
    "trait": "tame",
    "anchor": "rod",
    "action": "깃털을 잡으려다 엉덩이를 씰룩이며 눈을 반짝인다.",
    "text": "앗, 놓치고 만 모양이다! 한 번만 더 천천히 흔들어 주기를 바란다."
  },
  {
    "id": "idle_tame_08",
    "trait": "tame",
    "anchor": "rod",
    "action": "깃털을 톡 건드리고는 뿌듯한 얼굴로 다가온다.",
    "text": "해냈다는 듯 깃털을 물고 온다! 역시 호흡이 척척 맞는 모양이다."
  },
  {
    "id": "idle_tame_09",
    "trait": "tame",
    "anchor": "toy",
    "action": "공을 앞발로 굴려 이쪽 발앞에 가져다 놓는다.",
    "text": "같이 놀고 싶은 모양이다! 공을 굴려 주면 바로 물어 올 듯하다."
  },
  {
    "id": "idle_tame_10",
    "trait": "tame",
    "anchor": "toy",
    "action": "인형을 꼭 껴안고 볼을 부빈다.",
    "text": "보들보들해서 꼭 친구 같은 모양이다. 아끼는 눈치다."
  },
  {
    "id": "idle_wild_01",
    "trait": "wild",
    "anchor": "touch",
    "action": "귀를 살짝 뒤로 젖히면서도 피하지는 않는다.",
    "text": "...흥, 딱 세 번까지만 허락한다는 눈치다."
  },
  {
    "id": "idle_wild_02",
    "trait": "wild",
    "anchor": "touch",
    "action": "손이 닿자 움찔하더니 슬쩍 시선을 피한다.",
    "text": "갑자기 만지면 놀라는 모양이다. 다음엔 손부터 내밀어 주기를 바란다."
  },
  {
    "id": "idle_wild_03",
    "trait": "wild",
    "anchor": "cushion",
    "action": "방석 가장자리에 웅크린 채 주변을 살핀다.",
    "text": "나쁘지 않은 모양이다. 그래도 언제든 뛸 수 있게 자세를 잡고 있는 눈치다."
  },
  {
    "id": "idle_wild_04",
    "trait": "wild",
    "anchor": "scratch",
    "action": "거칠고 힘차게 발톱을 세워 긁는다.",
    "text": "길에서 살아남으려면 발톱 관리가 필수라는 듯, 날카로운 발톱을 뽐낸다."
  },
  {
    "id": "idle_wild_05",
    "trait": "wild",
    "anchor": "scratch",
    "action": "스크래처에 턱을 괴고 낮게 쉰다.",
    "text": "영역 표시를 마친 모양이다. 이제 여기는 제 구역이라는 눈치다."
  },
  {
    "id": "idle_wild_06",
    "trait": "wild",
    "anchor": "tower",
    "action": "가장 높은 곳에서 팔짱 낀 듯 앞발을 모으고 감시한다.",
    "text": "위에서 보니 골목 끝까지 다 보여 속이 시원한 모양이다."
  },
  {
    "id": "idle_wild_07",
    "trait": "wild",
    "anchor": "rod",
    "action": "날카로운 눈빛으로 깃털의 움직임을 끝까지 쫓는다.",
    "text": "사냥감을 포착한 모양이다... 지금인 듯 깃털을 노려본다. 헛스윙은 자존심이 용납 못 하는 눈치다."
  },
  {
    "id": "idle_wild_08",
    "trait": "wild",
    "anchor": "rod",
    "action": "깃털을 낚아채 입에 물고 놓아주지 않는다.",
    "text": "제 전리품이라는 듯 깃털을 꽉 물고 놓지 않는다."
  },
  {
    "id": "idle_wild_09",
    "trait": "wild",
    "anchor": "toy",
    "action": "장난감을 앞발로 툭 쳐서 굴려보며 경계한다.",
    "text": "움직이는 게 수상한 모양이다... 진짜 쥐는 아닌 것 같다는 눈치다."
  },
  {
    "id": "idle_wild_10",
    "trait": "wild",
    "anchor": "toy",
    "action": "장난감 뒤에 숨어 눈만 빼꼼 내민다.",
    "text": "숨은 게 아니라 잠복 훈련 중이라는 눈치다."
  },
  {
    "id": "idle_curious_01",
    "trait": "curious",
    "anchor": "touch",
    "action": "손가락 냄새를 킁킁 맡더니 혀로 톡 핥아본다.",
    "text": "어라, 방금 간식을 만졌던 모양이다? 무슨 맛인지 궁금해하는 눈치다."
  },
  {
    "id": "idle_curious_02",
    "trait": "curious",
    "anchor": "touch",
    "action": "손 움직임을 따라 고개를 좌우로 갸우뚱거린다.",
    "text": "왜 이쪽 손만 움직이는지 궁금한 모양이다. 손가락 끝이 신기한 눈치다."
  },
  {
    "id": "idle_curious_03",
    "trait": "curious",
    "anchor": "cushion",
    "action": "방석 실밥을 앞발로 건드리며 고개를 박는다.",
    "text": "이 안에는 뭐가 들어 있을까 궁금한 모양이다. 폭신폭신한 비밀이 궁금한 눈치다."
  },
  {
    "id": "idle_curious_04",
    "trait": "curious",
    "anchor": "scratch",
    "action": "골판지 틈새를 들여다보며 발끝으로 톡톡 두드린다.",
    "text": "긁을 때마다 사각사각 소리가 난다! 안에서 누가 대답하는지 궁금한 눈치다."
  },
  {
    "id": "idle_curious_05",
    "trait": "curious",
    "anchor": "tower",
    "action": "기둥을 오르내리다 중간 구멍으로 얼굴을 쏙 내민다.",
    "text": "짜잔! 이 구멍이 비밀 통로인지 궁금한 모양이다. 저쪽으로도 갈 수 있을지 살핀다."
  },
  {
    "id": "idle_curious_06",
    "trait": "curious",
    "anchor": "tower",
    "action": "매달린 방울을 앞발로 톡 치고 소리에 귀를 기울인다.",
    "text": "딸랑딸랑! 어떻게 이런 소리가 나는지 궁금한 듯 한 번 더 쳐 본다."
  },
  {
    "id": "idle_curious_07",
    "trait": "curious",
    "anchor": "rod",
    "action": "깃털보다 낚싯대 막대기 끝의 줄을 더 유심히 본다.",
    "text": "깃털이 하늘을 나는 건 이 투명한 줄 때문이라고 알아낸 모양이다! 대단한 눈치다."
  },
  {
    "id": "idle_curious_08",
    "trait": "curious",
    "anchor": "rod",
    "action": "점프하다 말고 공중에서 방향을 바꿔 착지한다.",
    "text": "방금 바람 소리가 들린 모양이다. 깃털이 날아갈 때 휘파람을 분다는 걸 알아냈다."
  },
  {
    "id": "idle_curious_09",
    "trait": "curious",
    "anchor": "toy",
    "action": "오뚝이 장난감을 쓰러뜨렸다가 다시 일어나는 걸 멍하니 본다.",
    "text": "어? 분명히 넘어뜨렸는데 왜 자꾸 일어나는지 궁금한 눈치다. 마법인 것 같다고 생각한다."
  },
  {
    "id": "idle_curious_10",
    "trait": "curious",
    "anchor": "toy",
    "action": "굴러간 공을 따라 구석까지 들어가 한참 나오지 않는다.",
    "text": "아지트 구석에서 먼지 요정을 발견한 모양이다! 어, 공도 여기 있는 눈치다."
  }
];

export const TRAIT_LABEL = { tame: '순응', wild: '야생', curious: '호기심' };

// 7차 확장 — 아지트 반응 대사 40종(성장단계×기질, narrative_expansion.js)을 같은 모양으로 맞춘다
const EXTRA_ANCHOR = { pet: 'touch', feed: 'bowl', play_toy: 'toy', idle: 'touch', nap: 'cushion' };
export const AZIT_LINES_EXTRA = HOME_CARE_DIALOGUES_EXTRA.map((x) => ({
  id: x.id,
  trait: x.trait,
  anchor: EXTRA_ANCHOR[x.action] || 'touch',
  action: x.action,
  stage: x.stage,
  text: x.line,
}));

/** 기존 30 + 확장 40 = 아지트 대사 70종 */
export const ALL_AZIT_LINES = [...AZIT_LINES, ...AZIT_LINES_EXTRA];

/** 지금 기질(trait)과 소품(anchor)에 맞는 대사를 고른다. 없으면 기질만, 그것도 없으면 전체에서 고른다. */
export function pickAzitLine({ trait = 'tame', anchor = 'touch', stage = null } = {}) {
  const pool0 = stage ? ALL_AZIT_LINES.filter((l) => !l.stage || l.stage === stage) : AZIT_LINES;
  const byTrait = pool0.filter((l) => l.trait === trait);
  const exact = byTrait.filter((l) => l.anchor === anchor);
  const pool = exact.length ? exact : byTrait.length ? byTrait : pool0.length ? pool0 : AZIT_LINES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export default AZIT_LINES;
