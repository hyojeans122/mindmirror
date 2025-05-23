// Supabase 데이터베이스 상태 확인을 위한 디버깅 유틸리티
import { supabase } from '../integrations/supabase/client';

// 테이블 존재 여부 확인
export async function checkDatabaseSchema() {
  try {
    console.log('🔍 데이터베이스 스키마 확인 중...');
    
    // 1. profiles 테이블 확인
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(0);
    
    console.log('✅ profiles 테이블:', profilesData !== null ? '존재' : '없음');
    if (profilesError) console.log('❌ profiles 오류:', profilesError);
    
    // 2. diaries 테이블 확인
    const { data: diariesData, error: diariesError } = await supabase
      .from('diaries')
      .select('*')
      .limit(0);
    
    console.log('✅ diaries 테이블:', diariesData !== null ? '존재' : '없음');
    if (diariesError) console.log('❌ diaries 오류:', diariesError);
    
    // 3. ai_analyses 테이블 확인
    const { data: analysesData, error: analysesError } = await supabase
      .from('ai_analyses')
      .select('*')
      .limit(0);
    
    console.log('✅ ai_analyses 테이블:', analysesData !== null ? '존재' : '없음');
    if (analysesError) console.log('❌ ai_analyses 오류:', analysesError);
    
    // 4. user_settings 테이블 확인
    const { data: settingsData, error: settingsError } = await supabase
      .from('user_settings')
      .select('*')
      .limit(0);
    
    console.log('✅ user_settings 테이블:', settingsData !== null ? '존재' : '없음');
    if (settingsError) console.log('❌ user_settings 오류:', settingsError);
    
    return {
      profiles: !profilesError,
      diaries: !diariesError,
      ai_analyses: !analysesError,
      user_settings: !settingsError
    };
    
  } catch (error) {
    console.error('💥 스키마 확인 중 오류:', error);
    return null;
  }
}

// 현재 인증 상태 확인
export async function checkAuthStatus() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    console.log('👤 현재 사용자:', user);
    console.log('🔐 인증 오류:', error);
    return { user, error };
  } catch (error) {
    console.error('💥 인증 상태 확인 중 오류:', error);
    return null;
  }
}

// 전체 연결 상태 테스트
export async function testConnection() {
  console.log('🚀 Supabase 연결 테스트 시작...');
  
  await checkAuthStatus();
  await checkDatabaseSchema();
  
  console.log('✨ 연결 테스트 완료!');
} 