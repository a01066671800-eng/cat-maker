// rare_moments_data.js — 계절·날씨·시간대·지역·액세서리 조합 히든 스냅 12종 (대선(@daeseon9)님 비서 모듈 원문)
// rare_moments_data.js
// 〈길냥이 메이커 2.0〉 계절·날씨·시간대·지역·액세서리 조합 히든 스냅 12종

export const RARE_MOMENTS = [
  {
    id: 'rare_spring_petal_nap',
    title: '벚꽃 담요 속 낮잠',
    hint: '봄날 맑은 오후, 꽃잎 목걸이를 두르고 공원 벤치를 찾아가 보세요.',
    condition: {
      season: 'spring',
      weather: 'clear',
      timeOfDay: 'afternoon',
      location: 'park',
      accessory: 'flower_necklace',
    },
    caption: '흩날리는 벚꽃 잎이 작은 등을 포근히 덮어 준 봄날의 한 장면.',
    bonusBond: 25,
  },
  {
    id: 'rare_spring_rain_teahouse',
    title: '처마 밑 붉은 스카프',
    hint: '봄비가 내리는 낮, 빨간 목도리를 매고 한옥 찻집 처마 아래에 서 보세요.',
    condition: {
      season: 'spring',
      weather: 'rain',
      timeOfDay: 'afternoon',
      location: 'hanok_teahouse',
      accessory: 'red_scarf',
    },
    caption: '빗소리 사이로 찻집의 따뜻한 불빛과 붉은 목도리가 선명하게 빛났다.',
    bonusBond: 30,
  },
  {
    id: 'rare_spring_morning_milk',
    title: '이슬 맺힌 등굣길',
    hint: '봄철 맑은 아침, 노란 방울을 달고 학교 앞 골목을 지나가 보세요.',
    condition: {
      season: 'spring',
      weather: 'clear',
      timeOfDay: 'morning',
      location: 'school_gate',
      accessory: 'yellow_bell',
    },
    caption: '딸랑이는 방울 소리에 아이들이 반갑게 인사를 건넨 아침.',
    bonusBond: 25,
  },
  {
    id: 'rare_summer_pier_sunset',
    title: '방파제 끝의 노을',
    hint: '여름 맑은 저녁, 밀짚모자를 쓰고 방파제 끝으로 걸어가 보세요.',
    condition: {
      season: 'summer',
      weather: 'clear',
      timeOfDay: 'evening',
      location: 'breakwater',
      accessory: 'straw_hat',
    },
    caption: '주황빛 바다를 바라보는 작은 밀짚모자 뒤로 긴 그림자가 졌다.',
    bonusBond: 30,
  },
  {
    id: 'rare_summer_night_convenience',
    title: '형광등 아래 야식 타임',
    hint: '여름 비 오는 밤, 파란 반다나를 두르고 편의점 앞을 찾아가 보세요.',
    condition: {
      season: 'summer',
      weather: 'rain',
      timeOfDay: 'night',
      location: 'convenience_store',
      accessory: 'blue_bandana',
    },
    caption: '유리창에 빗방울이 맺힌 밤, 따뜻한 온장고 앞의 조용한 휴식.',
    bonusBond: 25,
  },
  {
    id: 'rare_summer_market_ribbon',
    title: '어시장의 작은 수호자',
    hint: '여름 흐린 오전, 줄무늬 리본을 매고 재래시장 생선가게 앞에 들러 보세요.',
    condition: {
      season: 'summer',
      weather: 'cloudy',
      timeOfDay: 'morning',
      location: 'market',
      accessory: 'striped_ribbon',
    },
    caption: '얼음 상자 옆에서 시원한 바람을 쐬며 가게를 지키는 당당한 모습.',
    bonusBond: 25,
  },
  {
    id: 'rare_autumn_maple_alley',
    title: '단풍길 위의 산책자',
    hint: '가을 맑은 오후, 체크 베레모를 쓰고 뒷골목 담장 위를 걸어 보세요.',
    condition: {
      season: 'autumn',
      weather: 'clear',
      timeOfDay: 'afternoon',
      location: 'back_alley',
      accessory: 'check_beret',
    },
    caption: '담장 너머로 떨어진 단풍과 베레모가 그림엽서처럼 어우러졌다.',
    bonusBond: 30,
  },
  {
    id: 'rare_autumn_teahouse_moon',
    title: '보름달 뜬 다실 처마',
    hint: '가을 맑은 밤, 금빛 방울 목걸이를 하고 한옥 찻집 평상를 찾아가 보세요.',
    condition: {
      season: 'autumn',
      weather: 'clear',
      timeOfDay: 'night',
      location: 'hanok_teahouse',
      accessory: 'gold_bell',
    },
    caption: '둥근 달빛이 한지 창호지에 스며든 밤, 찻상 곁을 지키는 고요한 눈빛.',
    bonusBond: 35,
  },
  {
    id: 'rare_autumn_rain_clinic',
    title: '빗속의 작은 우비',
    hint: '가을비 내리는 저녁, 노란 우비 망토를 입고 동물병원 처마로 피신해 보세요.',
    condition: {
      season: 'autumn',
      weather: 'rain',
      timeOfDay: 'evening',
      location: 'vet_clinic',
      accessory: 'yellow_raincoat',
    },
    caption: '촉촉한 아스팔트 위로 떨어진 빗물과 앙증맞은 노란 망토 한 벌.',
    bonusBond: 30,
  },
  {
    id: 'rare_winter_snow_lighthouse',
    title: '첫눈과 등대의 불빛',
    hint: '겨울 눈 오는 밤, 빨간 목도리를 두르고 방파제 등대 아래에 서 보세요.',
    condition: {
      season: 'winter',
      weather: 'snow',
      timeOfDay: 'night',
      location: 'breakwater',
      accessory: 'red_scarf',
    },
    caption: '하얀 눈송이 사이로 회전하는 등대 불빛을 올려다보는 경이로운 순간.',
    bonusBond: 40,
  },
  {
    id: 'rare_winter_snow_grandma',
    title: '눈발 속 따뜻한 처마 평상',
    hint: '겨울 눈 오는 오후, 털모자를 쓰고 골목 끝 할머니 집을 찾아가 보세요.',
    condition: {
      season: 'winter',
      weather: 'snow',
      timeOfDay: 'afternoon',
      location: 'back_alley',
      accessory: 'knit_beanie',
    },
    caption: '머리 위에 소복이 쌓인 눈을 털어 주시던 손길이 유난히 따뜻했다.',
    bonusBond: 35,
  },
  {
    id: 'rare_winter_clear_dawn',
    title: '하얀 입김이 피어나는 새벽',
    hint: '겨울 맑은 아침, 별빛 망토를 두르고 공원 언덕에 올라가 보세요.',
    condition: {
      season: 'winter',
      weather: 'clear',
      timeOfDay: 'morning',
      location: 'park',
      accessory: 'starlight_cape',
    },
    caption: '차가운 겨울 아침 햇살 속에서 반짝이는 수염과 작은 발자국.',
    bonusBond: 35,
  },
];

export function checkRareMoments(context = {}, unlockedIds = []) {
  const { season, weather, timeOfDay, location, accessory } = context;
  return RARE_MOMENTS.filter((moment) => {
    if (unlockedIds.includes(moment.id)) return false;
    const c = moment.condition;
    return (
      (!c.season || c.season === season) &&
      (!c.weather || c.weather === weather) &&
      (!c.timeOfDay || c.timeOfDay === timeOfDay) &&
      (!c.location || c.location === location) &&
      (!c.accessory || c.accessory === accessory)
    );
  });
}

export default RARE_MOMENTS;
