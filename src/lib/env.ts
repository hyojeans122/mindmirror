// 환경 변수 관리 유틸리티
// Difficulty: Easy
// Learning Keywords: TypeScript, 환경변수, Vite, API 키 관리

/**
 * 애플리케이션에서 사용하는 환경 변수 정의
 * 
 * 환경 변수 파일 (.env, .env.local, .env.development 등)에 다음 변수들을 정의해야 합니다:
 * 
 * # Supabase 환경 변수
 * VITE_SUPABASE_URL=https://your-project-url.supabase.co
 * VITE_SUPABASE_ANON_KEY=your-anon-key-here
 * 
 * # OpenAI API 키
 * VITE_OPENAI_API_KEY=your-openai-api-key-here
 * 
 * # 애플리케이션 환경
 * VITE_APP_ENV=development # production, staging, development
 * 
 * # 사용자 데이터 암호화 키 (32바이트 무작위 문자열)
 * VITE_DATA_ENCRYPTION_KEY=your-32-byte-encryption-key
 * 
 * # 애널리틱스 (선택 사항)
 * VITE_ANALYTICS_ID=your-analytics-id-here
 */

// 환경 변수 타입 정의
export interface AppEnvironment {
  // Supabase 관련
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  
  // OpenAI 관련
  OPENAI_API_KEY?: string;
  
  // 애플리케이션 환경
  APP_ENV: 'development' | 'staging' | 'production';
  
  // 데이터 보안
  DATA_ENCRYPTION_KEY?: string;
  
  // 애널리틱스
  ANALYTICS_ID?: string;
}

// 환경 변수 값 가져오기 (기본값 제공)
export const env: AppEnvironment = {
  // Supabase 관련
  SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || '',
  SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  
  // OpenAI 관련
  OPENAI_API_KEY: import.meta.env.VITE_OPENAI_API_KEY,
  
  // 애플리케이션 환경
  APP_ENV: (import.meta.env.VITE_APP_ENV as AppEnvironment['APP_ENV']) || 'development',
  
  // 데이터 보안
  DATA_ENCRYPTION_KEY: import.meta.env.VITE_DATA_ENCRYPTION_KEY,
  
  // 애널리틱스
  ANALYTICS_ID: import.meta.env.VITE_ANALYTICS_ID,
};

/**
 * 환경 변수가 올바르게 설정되었는지 확인
 * 필수 환경 변수가 없는 경우 경고 로그 출력
 */
export function validateEnv(): boolean {
  const missingVars: string[] = [];
  
  // 필수 환경 변수 확인
  if (!env.SUPABASE_URL) missingVars.push('VITE_SUPABASE_URL');
  if (!env.SUPABASE_ANON_KEY) missingVars.push('VITE_SUPABASE_ANON_KEY');
  
  // 누락된 환경 변수가 있으면 경고 출력
  if (missingVars.length > 0) {
    console.error(
      `⚠️ 필수 환경 변수가 누락되었습니다: ${missingVars.join(', ')}\n` +
      `환경 변수 파일(.env 또는 .env.local)을 확인해주세요.`
    );
    return false;
  }
  
  // 개발 환경에서만 출력하는 로그
  if (env.APP_ENV === 'development') {
    console.log('✅ 환경 변수가 정상적으로 로드되었습니다.');
    
    // 선택적 환경 변수에 대한 경고
    if (!env.OPENAI_API_KEY) {
      console.warn('⚠️ OpenAI API 키가 설정되지 않았습니다. AI 분석 기능이 제한될 수 있습니다.');
    }
    
    if (!env.DATA_ENCRYPTION_KEY && env.APP_ENV !== 'development') {
      console.warn('⚠️ 데이터 암호화 키가 설정되지 않았습니다. 민감한 사용자 데이터가 암호화되지 않습니다.');
    }
  }
  
  return true;
}

// 환경 변수 값을 안전하게 가져오는 유틸리티 함수
export function getEnv<K extends keyof AppEnvironment>(key: K): AppEnvironment[K] {
  return env[key];
} 