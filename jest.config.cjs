// Jest 설정 파일 (CommonJS 형식)
// TypeScript와 ES6 모듈, Vite 환경 지원
// Difficulty: Easy
// Learning Keywords: Jest 설정, TypeScript 테스트, ES6 모듈, Vite 환경

module.exports = {
  // TypeScript 지원
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  
  // ES 모듈 지원
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  
  // 테스트 파일 패턴
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.tsx'
  ],
  
  // 모듈 해석 설정 (올바른 옵션명)
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  
  // 설정 파일들
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  
  // 환경 변수 모킹
  globals: {
    'ts-jest': {
      useESM: true
    },
    'import.meta': {
      env: {
        VITE_OPENAI_API_KEY: 'test-api-key',
        VITE_SUPABASE_URL: 'test-supabase-url',
        VITE_SUPABASE_ANON_KEY: 'test-supabase-key'
      }
    }
  },
  
  // 커버리지 설정
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/vite-env.d.ts'
  ],
  
  // 변환 설정 - tsconfig.test.json 사용
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: 'tsconfig.test.json',
      useESM: false
    }],
  },
  
  // 모듈 확장자
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
}; 