// MVP 테스트 데이터 생성 스크립트
// 사용법: node scripts/create-test-data.js

import { createClient } from '@supabase/supabase-js';

// Supabase 설정 (환경변수에서 가져오기)
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // 서비스 역할 키 필요

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Supabase 환경변수가 설정되지 않았습니다.');
  console.log('VITE_SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 설정해주세요.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// 테스트 계정 정보
const testAccount = {
  email: 'test@naver.com',
  password: 'asdasdasd123',
  full_name: '테스트 사용자'
};

// 5월부터 현재까지의 더미 일기 데이터
const dummyDiaries = [
  // 5월 일기들
  {
    title: "새로운 시작",
    content: `오늘 새로운 프로젝트를 시작했다. 조금 긴장되지만 설레는 마음이 더 크다.

새로운 환경에 적응하는 것은 항상 어렵지만, 그만큼 성장할 수 있는 기회라고 생각한다.

동료들도 친절하고 분위기가 좋아서 다행이다. 열심히 해보자!`,
    entry_date: '2024-05-03',
    emotion: '기대감'
  },
  {
    title: "바쁜 하루",
    content: `오늘은 정말 바빴다. 회의가 연달아 있었고, 새로운 업무도 배워야 했다.

머리가 복잡하지만 하나씩 차근차근 해나가면 될 것 같다.

저녁에는 친구와 맛있는 저녁을 먹으며 스트레스를 풀었다. 역시 좋은 사람들과 함께하는 시간이 최고다.`,
    entry_date: '2024-05-15',
    emotion: '피곤함'
  },
  {
    title: "주말 휴식",
    content: `오랜만에 여유로운 주말을 보냈다. 아침에 늦잠을 자고, 좋아하는 카페에서 책을 읽었다.

날씨도 좋아서 공원을 산책하며 봄의 향기를 만끽했다.

이런 소소한 행복이 일상의 활력소가 되는 것 같다.`,
    entry_date: '2024-05-26',
    emotion: '평온함'
  },

  // 6월 일기들
  {
    title: "비오는 날의 감성",
    content: `하루 종일 비가 내렸다. 창밖을 바라보며 커피를 마시는 시간이 참 좋았다.

비 오는 날이면 왠지 모르게 감성적이 되는 것 같다. 예전 추억들이 주마등처럼 스쳐 지나간다.

오늘은 좋아하는 음악을 들으며 일기를 써본다.`,
    entry_date: '2024-06-08',
    emotion: '감성적'
  },
  {
    title: "친구들과의 만남",
    content: `오랜만에 대학교 친구들과 만났다. 시간이 흘러도 우리의 우정은 변하지 않는 것 같아서 고맙다.

각자의 근황을 나누며 많은 이야기를 했다. 모두 각자의 자리에서 열심히 살아가고 있어서 자극이 되었다.

다음에는 더 자주 만나기로 약속했다.`,
    entry_date: '2024-06-20',
    emotion: '행복함'
  },

  // 7월 일기들
  {
    title: "더운 여름날",
    content: `요즘 날씨가 정말 덥다. 에어컨 없이는 살 수 없을 것 같다.

그래도 여름 과일들이 맛있어서 기분이 좋다. 수박, 복숭아, 포도... 생각만 해도 군침이 돈다.

오늘은 시원한 빙수를 먹으러 가야겠다.`,
    entry_date: '2024-07-12',
    emotion: '더위먹음'
  },
  {
    title: "휴가 계획",
    content: `드디어 휴가를 신청했다! 오랜만에 여행을 떠날 생각에 벌써부터 설렌다.

바다가 보고 싶어서 부산으로 가기로 했다. 맛있는 음식도 먹고, 예쁜 카페도 가고, 해변에서 여유롭게 시간을 보내고 싶다.

휴가가 빨리 왔으면 좋겠다.`,
    entry_date: '2024-07-25',
    emotion: '설렘'
  },

  // 8월 일기들
  {
    title: "휴가 첫날",
    content: `드디어 휴가 첫날! 부산에 도착해서 숙소에 짐을 풀고 바로 해변으로 향했다.

오랜만에 보는 바다가 너무 아름다웠다. 파도 소리를 들으며 걷는 것만으로도 마음이 평온해진다.

저녁에는 회를 먹으며 맥주 한 잔. 이게 바로 휴가의 맛이지!`,
    entry_date: '2024-08-05',
    emotion: '자유로움'
  },
  {
    title: "직장 복귀",
    content: `즐거웠던 휴가가 끝나고 다시 일상으로 돌아왔다. 조금 아쉽지만 또 다른 시작이다.

휴가 동안 충분히 쉬었으니 이제 다시 열심히 일해보자. 새로운 목표도 세우고 싶다.

다음 휴가까지 건강하게 버텨보자!`,
    entry_date: '2024-08-19',
    emotion: '의욕'
  },

  // 9월 일기들
  {
    title: "가을의 시작",
    content: `어느덧 가을이 시작되었다. 아침저녁으로 쌀쌀해져서 긴팔을 꺼내 입었다.

단풍이 물들기 시작하는 것을 보니 계절의 변화를 실감한다. 가을은 참 아름다운 계절인 것 같다.

오늘은 단풍구경을 하러 산에 가볼까 생각 중이다.`,
    entry_date: '2024-09-10',
    emotion: '여유로움'
  },
  {
    title: "새로운 취미",
    content: `요즘 요리에 관심이 생겼다. 유튜브로 레시피를 보며 간단한 요리를 시도해보고 있다.

처음에는 실패도 많았지만, 점점 나아지고 있다. 직접 만든 음식을 먹을 때의 뿌듯함은 정말 특별하다.

다음에는 친구들을 초대해서 직접 만든 요리를 대접해보고 싶다.`,
    entry_date: '2024-09-28',
    emotion: '성취감'
  },

  // 10월 일기들
  {
    title: "독서의 계절",
    content: `가을이 되니 책 읽고 싶은 마음이 든다. 오랜만에 서점에 가서 관심 있던 책들을 샀다.

카페에서 커피 한 잔과 함께 책을 읽는 시간이 참 좋다. 책 속 이야기에 빠져들면 시간 가는 줄 모른다.

올해 안에 10권은 읽어보고 싶다.`,
    entry_date: '2024-10-14',
    emotion: '평온함'
  },

  // 11월 일기들
  {
    title: "연말 준비",
    content: `벌써 11월이라니, 시간이 정말 빠르다. 올해도 어느덧 마무리가 다가오고 있다.

올해를 돌아보니 여러 가지 일들이 있었다. 좋은 일도, 힘든 일도 있었지만 모두 소중한 경험이었다.

연말까지 남은 시간 동안 후회 없이 보내고 싶다.`,
    entry_date: '2024-11-20',
    emotion: '회고적'
  },

  // 12월 일기들
  {
    title: "연말 분위기",
    content: `거리마다 크리스마스 장식이 가득하다. 연말 분위기가 물씬 난다.

올해 마지막 달이라는 게 실감이 안 난다. 한 해를 정리하고 새해 계획도 세워야겠다.

가족, 친구들과 함께하는 시간을 더 소중히 여기고 싶다.`,
    entry_date: '2024-12-10',
    emotion: '따뜻함'
  },

  // 최근 일기
  {
    title: "새해를 앞두고",
    content: `2024년의 마지막 날들을 보내고 있다. 올해는 정말 많은 일이 있었다.

성장도 했고, 새로운 사람들도 만났고, 소중한 경험들도 많이 했다.

내년에는 더 발전된 모습이 되고 싶다. 건강하고 행복한 한 해가 되기를 바란다.`,
    entry_date: '2024-12-25',
    emotion: '희망적'
  }
];

// 사용자 생성 함수
async function createTestUser() {
  console.log('🔐 테스트 사용자 생성 중...');
  
  const { data, error } = await supabase.auth.admin.createUser({
    email: testAccount.email,
    password: testAccount.password,
    email_confirm: true, // 이메일 인증 건너뛰기
    user_metadata: {
      full_name: testAccount.full_name
    }
  });

  if (error) {
    console.error('❌ 사용자 생성 실패:', error.message);
    return null;
  }

  console.log('✅ 테스트 사용자 생성 완료:', data.user.email);
  return data.user;
}

// 프로필 생성 함수
async function createUserProfile(userId) {
  console.log('👤 사용자 프로필 생성 중...');
  
  const { data, error } = await supabase
    .from('profiles')
    .insert([
      {
        id: userId,
        full_name: testAccount.full_name,
        updated_at: new Date().toISOString()
      }
    ]);

  if (error) {
    console.error('❌ 프로필 생성 실패:', error.message);
    return false;
  }

  console.log('✅ 사용자 프로필 생성 완료');
  return true;
}

// 일기 생성 함수
async function createDiaries(userId) {
  console.log('📝 테스트 일기 생성 중...');
  
  const diariesToInsert = dummyDiaries.map(diary => ({
    ...diary,
    user_id: userId,
    created_at: new Date(diary.entry_date).toISOString(),
    updated_at: new Date(diary.entry_date).toISOString()
  }));

  const { data, error } = await supabase
    .from('diaries')
    .insert(diariesToInsert);

  if (error) {
    console.error('❌ 일기 생성 실패:', error.message);
    return false;
  }

  console.log(`✅ ${dummyDiaries.length}개의 테스트 일기 생성 완료`);
  return true;
}

// 메인 실행 함수
async function main() {
  console.log('🚀 MVP 테스트 데이터 생성을 시작합니다...\n');

  try {
    // 1. 사용자 생성
    const user = await createTestUser();
    if (!user) {
      console.log('❌ 사용자 생성에 실패하여 작업을 중단합니다.');
      return;
    }

    // 2. 프로필 생성
    const profileCreated = await createUserProfile(user.id);
    if (!profileCreated) {
      console.log('⚠️  프로필 생성에 실패했지만 계속 진행합니다.');
    }

    // 3. 일기 생성
    const diariesCreated = await createDiaries(user.id);
    if (!diariesCreated) {
      console.log('❌ 일기 생성에 실패했습니다.');
      return;
    }

    console.log('\n🎉 MVP 테스트 데이터 생성이 완료되었습니다!');
    console.log('\n📋 테스트 계정 정보:');
    console.log(`이메일: ${testAccount.email}`);
    console.log(`비밀번호: ${testAccount.password}`);
    console.log(`생성된 일기 수: ${dummyDiaries.length}개`);
    console.log(`기간: 2024년 5월 ~ 12월`);

  } catch (error) {
    console.error('❌ 예상치 못한 오류가 발생했습니다:', error);
  }
}

// 스크립트 실행
main(); 