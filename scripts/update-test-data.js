// 기존 계정 일기 업데이트 스크립트
// 사용법: node scripts/update-test-data.js

import { createClient } from '@supabase/supabase-js';

// Supabase 설정
// 임시 테스트용 - 실제 값으로 교체해주세요
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://YOUR_PROJECT_ID.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_ROLE_KEY_HERE';

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Supabase 환경변수가 설정되지 않았습니다.');
  console.log('VITE_SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 설정해주세요.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// 대상 계정
const targetEmail = 'asd123pz@naver.com';

// 5월부터 6월 4일까지의 새로운 더미 일기 데이터 (2~3일 간격)
const newDiaries = [
  // 5월 일기들
  {
    title: "새로운 달의 시작",
    content: `5월이 시작되었다. 따뜻한 봄바람이 기분을 좋게 만든다.

오늘은 근처 공원을 산책하며 벚꽃의 마지막 모습을 감상했다. 꽃잎들이 바람에 흩날리는 모습이 참 아름다웠다.

새로운 한 달도 좋은 일들로 가득하길 바란다.`,
    entry_date: '2024-05-01',
    emotion: '희망적'
  },
  {
    title: "바쁜 일상",
    content: `요즘 정말 바쁘다. 일이 많아져서 하루가 어떻게 지나가는지 모르겠다.

그래도 바쁘다는 건 감사한 일이다. 할 일이 있고, 필요한 사람이라는 뜻이니까.

오늘은 일찍 들어가서 좋아하는 드라마를 보며 쉬어야겠다.`,
    entry_date: '2024-05-04',
    emotion: '피곤함'
  },
  {
    title: "친구와의 만남",
    content: `오랜만에 고등학교 친구를 만났다. 3년 만에 보는 얼굴이라 처음엔 어색했지만 금세 예전 같아졌다.

서로의 근황을 나누며 많은 이야기를 했다. 시간이 흘러도 변하지 않는 우정이 있다는 게 참 고맙다.

다음에는 더 자주 만나기로 약속했다.`,
    entry_date: '2024-05-06',
    emotion: '그리움'
  },
  {
    title: "운동의 즐거움",
    content: `오늘부터 헬스장을 다니기로 했다. 첫 날이라 많이 힘들었지만 운동 후의 개운함이 좋다.

건강한 몸을 만들기 위해 꾸준히 해보려고 한다. 목표는 3개월 후 10kg 감량!

의지박약인 내가 과연 할 수 있을까? 일단 시작이 반이라고 하니까.`,
    entry_date: '2024-05-09',
    emotion: '의욕'
  },
  {
    title: "비오는 주말",
    content: `주말 내내 비가 내렸다. 밖에 나가지 못해서 아쉽긴 하지만, 집에서 보내는 시간도 나쁘지 않다.

책도 읽고, 영화도 보고, 밀린 청소도 했다. 가끔은 이렇게 조용한 시간이 필요한 것 같다.

비 소리를 들으며 차를 마시는 시간이 참 평온하다.`,
    entry_date: '2024-05-11',
    emotion: '평온함'
  },
  {
    title: "새로운 취미",
    content: `요즘 사진 찍는 재미에 빠졌다. 스마트폰으로 시작했지만 점점 더 좋은 카메라가 갖고 싶어진다.

오늘은 한강에서 일몰 사진을 찍었다. 아직 실력은 부족하지만 조금씩 나아지고 있는 것 같다.

언젠가는 사진 전시회라도 열어볼까?`,
    entry_date: '2024-05-14',
    emotion: '설렘'
  },
  {
    title: "가족과의 시간",
    content: `오랜만에 부모님과 함께 시간을 보냈다. 바쁘다는 핑계로 자주 못 뵀는데 오늘은 꼭 가고 싶었다.

어머니가 해주신 된장찌개 맛이 정말 그리웠다. 역시 집밥이 최고다.

부모님 건강하시길 바라고, 더 자주 찾아뵈어야겠다.`,
    entry_date: '2024-05-17',
    emotion: '감사함'
  },
  {
    title: "스트레스 해소",
    content: `일주일 내내 쌓인 스트레스를 노래방에서 풀었다. 혼자 가서 2시간 동안 실컷 불렀다.

목이 쉴 때까지 소리 지르고 나니 속이 시원하다. 가끔은 이런 방법도 필요한 것 같다.

집에 와서 꿀차 한 잔으로 목을 달래며 하루를 마무리한다.`,
    entry_date: '2024-05-19',
    emotion: '후련함'
  },
  {
    title: "요리 도전",
    content: `오늘은 처음으로 파스타를 만들어봤다. 유튜브 보며 따라 했는데 생각보다 맛있게 나왔다.

요리하는 과정이 생각보다 재미있었다. 집중하다 보니 다른 생각이 안 들어서 좋았다.

다음에는 더 어려운 요리에 도전해볼까?`,
    entry_date: '2024-05-22',
    emotion: '성취감'
  },
  {
    title: "봄의 끝자락",
    content: `5월 말이 되니 벌써 여름 느낌이 난다. 봄이 이렇게 빨리 지나가다니 아쉽다.

오늘은 마지막 봄바람을 느끼며 동네 한 바퀴를 돌았다. 곧 무더운 여름이 올 텐데 미리 그립다.

계절의 변화를 보며 시간의 흐름을 실감한다.`,
    entry_date: '2024-05-25',
    emotion: '아쉬움'
  },
  {
    title: "새로운 목표",
    content: `5월이 끝나간다. 이번 달을 돌아보니 나름 알찬 시간을 보낸 것 같다.

6월에는 새로운 목표를 세워보려고 한다. 독서량 늘리기, 운동 꾸준히 하기, 새로운 사람들과 만나기.

작은 변화들이 모여서 더 나은 나를 만들 수 있을 것이라 믿는다.`,
    entry_date: '2024-05-28',
    emotion: '다짐'
  },
  {
    title: "월급날의 기쁨",
    content: `월급이 들어왔다! 한 달 동안 열심히 일한 보상을 받는 기분이다.

오늘은 평소에 아끼던 맛집에서 혼자만의 식사를 즐겼다. 가끔은 자신에게 선물하는 것도 필요하다.

저축도 하고, 소소한 행복도 챙기며 살아가야지.`,
    entry_date: '2024-05-30',
    emotion: '만족감'
  },

  // 6월 일기들
  {
    title: "6월의 시작",
    content: `어느덧 6월이다. 벌써 한 해의 절반이 지나가고 있다니 믿을 수 없다.

오늘부터는 새로운 마음가짐으로 시작해보려고 한다. 하반기는 더 의미 있게 보내고 싶다.

일찍 일어나서 아침 운동도 시작했다. 건강한 하루의 시작이다.`,
    entry_date: '2024-06-01',
    emotion: '활력'
  },
  {
    title: "여름의 전령",
    content: `날씨가 점점 더워지고 있다. 아침에도 반팔을 입게 되었다.

여름이 오는 게 실감난다. 벌써부터 에어컨이 그리워진다.

오늘은 시원한 아이스크림으로 더위를 달랬다. 여름 준비를 해야겠다.`,
    entry_date: '2024-06-04',
    emotion: '더움'
  }
];

// 사용자 찾기 함수
async function findUser(email) {
  console.log(`🔍 사용자 찾는 중: ${email}`);
  
  const { data, error } = await supabase.auth.admin.listUsers();
  
  if (error) {
    console.error('❌ 사용자 조회 실패:', error.message);
    return null;
  }

  const user = data.users.find(u => u.email === email);
  if (!user) {
    console.error(`❌ 사용자를 찾을 수 없습니다: ${email}`);
    return null;
  }

  console.log('✅ 사용자 찾기 완료:', user.email);
  return user;
}

// 기존 일기 삭제 함수
async function deleteExistingDiaries(userId) {
  console.log('🗑️ 기존 일기 삭제 중...');
  
  const { error } = await supabase
    .from('diaries')
    .delete()
    .eq('user_id', userId);

  if (error) {
    console.error('❌ 일기 삭제 실패:', error.message);
    return false;
  }

  console.log('✅ 기존 일기 삭제 완료');
  return true;
}

// 새로운 일기 생성 함수
async function createNewDiaries(userId) {
  console.log('📝 새로운 일기 생성 중...');
  
  const diariesToInsert = newDiaries.map(diary => ({
    ...diary,
    user_id: userId,
    created_at: new Date(diary.entry_date + 'T10:00:00Z').toISOString(),
    updated_at: new Date(diary.entry_date + 'T10:00:00Z').toISOString()
  }));

  const { data, error } = await supabase
    .from('diaries')
    .insert(diariesToInsert);

  if (error) {
    console.error('❌ 새 일기 생성 실패:', error.message);
    return false;
  }

  console.log(`✅ ${newDiaries.length}개의 새로운 일기 생성 완료`);
  return true;
}

// 메인 실행 함수
async function main() {
  console.log('🚀 일기 데이터 업데이트를 시작합니다...\n');

  try {
    // 1. 사용자 찾기
    const user = await findUser(targetEmail);
    if (!user) {
      console.log('❌ 사용자를 찾을 수 없어서 작업을 중단합니다.');
      return;
    }

    // 2. 기존 일기 삭제
    const deletionSuccess = await deleteExistingDiaries(user.id);
    if (!deletionSuccess) {
      console.log('❌ 기존 일기 삭제에 실패했습니다.');
      return;
    }

    // 3. 새로운 일기 생성
    const creationSuccess = await createNewDiaries(user.id);
    if (!creationSuccess) {
      console.log('❌ 새 일기 생성에 실패했습니다.');
      return;
    }

    console.log('\n🎉 일기 데이터 업데이트가 완료되었습니다!');
    console.log('\n📋 업데이트 정보:');
    console.log(`계정: ${targetEmail}`);
    console.log(`새로 생성된 일기 수: ${newDiaries.length}개`);
    console.log(`기간: 2024년 5월 1일 ~ 6월 4일`);
    console.log(`주기: 2~3일마다 1개씩`);

  } catch (error) {
    console.error('❌ 예상치 못한 오류가 발생했습니다:', error);
  }
}

// 스크립트 실행
main(); 