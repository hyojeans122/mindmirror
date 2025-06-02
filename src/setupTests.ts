// Jest 테스트 환경 설정
// 전역 mocks, polyfills, 테스트 유틸리티 설정
// Difficulty: Easy
// Learning Keywords: Jest Setup, Global Mocks, Test Environment

// import.meta.env 전역 모킹
Object.defineProperty(globalThis, 'import', {
  value: {
    meta: {
      env: {
        VITE_OPENAI_API_KEY: 'test-api-key',
        VITE_SUPABASE_URL: 'https://test.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'test-supabase-anon-key'
      }
    }
  }
});

// fetch API 모킹 (Node.js 환경에서 브라우저 API 사용)
import 'whatwg-fetch';

// Jest DOM 확장 (React Testing Library 지원)
import '@testing-library/jest-dom';

// 콘솔 에러/경고 필터링 (테스트 중 불필요한 로그 제거)
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is deprecated')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('componentWillReceiveProps has been renamed')
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
}); 