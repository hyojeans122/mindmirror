// Jest 테스트 설정 파일
// 전역 테스트 설정과 모킹 설정
// Difficulty: Easy
// Learning Keywords: Jest 설정, 테스트 환경, 전역 모킹

// import.meta.env 모킹 설정
Object.defineProperty(global, 'import', {
  value: {
    meta: {
      env: {
        VITE_OPENAI_API_KEY: 'test-api-key',
        VITE_SUPABASE_URL: 'test-supabase-url', 
        VITE_SUPABASE_ANON_KEY: 'test-supabase-key'
      }
    }
  }
});

// fetch API 전역 모킹 (Node.js 환경에서 없으므로)
global.fetch = jest.fn();

// console 메서드 모킹 (테스트 중 로그 출력 방지)
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}; 