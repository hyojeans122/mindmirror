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
  
  // 모듈 해석 설정
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  
  // 설정 파일들
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  
  // 변환 설정 - 최신 ts-jest 설정 방식 사용
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: 'tsconfig.test.json',
      useESM: false
    }],
  },
  
  // 전역 변수 설정 (import.meta.env 모킹)
  globals: {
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
    '!src/vite-env.d.ts',
    '!src/setupTests.ts',
    '!src/integrations/supabase/types.ts', // 바이너리 파일 제외
    '!src/components/ui/**/*', // UI 컴포넌트 제외 (shadcn/ui)
    '!src/**/*.stories.{ts,tsx}', // 스토리북 파일 제외
    '!src/**/*.config.{ts,tsx}' // 설정 파일 제외
  ],
  
  // 모듈 확장자
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  
  // 커버리지 임계값 설정 (현재 개발 단계에 맞게 조정)
  coverageThreshold: {
    global: {
      branches: 30,
      functions: 30,
      lines: 30,
      statements: 30
    },
    // 핵심 로직이 구현되면 더 높은 임계값 적용 예정
    // 'src/services/**/*.ts': {
    //   branches: 90,
    //   functions: 90,
    //   lines: 90,
    //   statements: 90
    // },
    // 'src/lib/auth/**/*.ts': {
    //   branches: 90,
    //   functions: 90,
    //   lines: 90,
    //   statements: 90
    // }
  }
}; 