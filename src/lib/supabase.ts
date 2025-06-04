import { createClient } from '@supabase/supabase-js';

// CONTRIBUTING.md 기준에 따른 수동 생성 Supabase 클라이언트
// 반드시 이 인스턴스만 사용하고, client.ts는 사용 금지
// ⚠️ 보안: 하드코딩된 키 제거, 환경 변수만 사용
// Difficulty: Easy
// Learning Keywords: Supabase 클라이언트, 세션 지속성, 단일 인스턴스 패턴, 환경 변수 보안

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 환경 변수 검증 - 누락된 경우 명확한 에러 메시지 제공
if (!SUPABASE_URL) {
  throw new Error('VITE_SUPABASE_URL 환경 변수가 설정되지 않았습니다. .env 파일을 확인하세요.');
}

if (!SUPABASE_ANON_KEY) {
  throw new Error('VITE_SUPABASE_ANON_KEY 환경 변수가 설정되지 않았습니다. .env 파일을 확인하세요.');
}

// CONTRIBUTING.md 규칙에 따른 필수 설정이 포함된 Supabase 클라이언트
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // 세션 지속성 - 브라우저 재시작 후에도 로그인 상태 유지
    persistSession: true,
    // 자동 토큰 갱신 - 토큰 만료 전 자동으로 갱신
    autoRefreshToken: true,
    // URL에서 세션 정보 감지 - OAuth 리디렉션 처리용
    detectSessionInUrl: true,
    // 🔒 보안: 디버그 로깅 비활성화 - 토큰 정보 콘솔 노출 방지
    debug: false,
  },
  // 🔒 보안: 전역 디버그 모드 비활성화
  global: {
    headers: {
      'x-client-info': 'mindmirror-web@1.0.0'
    }
  }
}); 