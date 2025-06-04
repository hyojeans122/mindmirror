// AI 분석 결과 데이터베이스 저장 및 조회 서비스
// AI 분석 후 결과를 Supabase에 영구 저장하고 과거 분석 결과를 조회하는 핵심 서비스
// Difficulty: Mid
// Learning Keywords: Supabase 저장, AI 결과 영속성, 데이터베이스 연동, 오류 처리

import { supabase } from '@/integrations/supabase/client';
import { AIAnalysisResult } from '@/components/AIAnalysis';
import type { Database, Json } from '@/integrations/supabase/types';

// 감정 데이터 타입 정의
interface EmotionData {
  primary: string;
  secondary: string[];
  descriptions: Array<{
    name: string;
    description: string;
  }>;
}

// 데이터베이스 저장용 AI 분석 결과 타입
export interface AIAnalysisRecord {
  id: string;
  diary_id: string;
  user_id: string;
  emotions: EmotionData;
  behavior_summary: string;
  reflection_questions: string[];
  encouragement_message: string;
  ai_model_used: string;
  created_at: string;
}

/**
 * AI 분석 결과를 데이터베이스에 저장
 * @param diaryId 일기 ID
 * @param analysisResult AI 분석 결과
 * @param userId 사용자 ID
 * @returns 저장된 분석 결과 ID
 */
export const saveAIAnalysis = async (
  diaryId: string,
  analysisResult: AIAnalysisResult,
  userId: string
): Promise<Database['public']['Tables']['ai_analyses']['Row']> => {
  try {
    console.log('💾 AI 분석 결과 저장 시작:', diaryId);

    // 기존 분석 결과가 있는지 확인
    const { data: existingAnalysis } = await supabase
      .from('ai_analyses')
      .select('*')
      .eq('diary_id', diaryId)
      .single();

    // AIAnalysisResult를 데이터베이스 형태로 변환
    const emotionsData: EmotionData = {
      primary: analysisResult.emotions[0]?.name || '평온',
      secondary: analysisResult.emotions.slice(1).map(e => e.name),
      descriptions: analysisResult.emotions
    };

    const reflectionQuestions = analysisResult.reflectionQuestions 
      ? [analysisResult.reflection, ...analysisResult.reflectionQuestions]
      : [analysisResult.reflection];

    let result: Database['public']['Tables']['ai_analyses']['Row'];
    
    if (existingAnalysis) {
      // 기존 분석 결과 업데이트
      const { data, error } = await supabase
        .from('ai_analyses')
        .update({
          emotions: emotionsData as unknown as Json,
          behavior_summary: analysisResult.summary,
          reflection_questions: reflectionQuestions as unknown as Json,
          encouragement_message: analysisResult.encouragement,
          ai_model_used: 'gpt-4o-mini'
        })
        .eq('diary_id', diaryId)
        .select()
        .single();
      
      if (error) throw error;
      result = data;
    } else {
      // 새로운 분석 결과 저장
      const { data, error } = await supabase
        .from('ai_analyses')
        .insert({
          diary_id: diaryId,
          user_id: userId,
          emotions: emotionsData as unknown as Json,
          behavior_summary: analysisResult.summary,
          reflection_questions: reflectionQuestions as unknown as Json,
          encouragement_message: analysisResult.encouragement,
          ai_model_used: 'gpt-4o-mini'
        })
        .select()
        .single();
      
      if (error) throw error;
      result = data;
    }

    console.log('✅ AI 분석 결과 저장 완료');
    
    // 일기의 is_analyzed 필드를 true로 업데이트
    try {
      const { error: updateError } = await supabase
        .from('diaries')
        .update({ is_analyzed: true })
        .eq('id', diaryId);
      
      if (updateError) {
        console.warn('⚠️ 일기 분석 상태 업데이트 실패 (분석 결과는 저장됨):', updateError);
      } else {
        console.log('✅ 일기 분석 상태 업데이트 완료');
      }
    } catch (updateError) {
      console.warn('⚠️ 일기 분석 상태 업데이트 실패 (분석 결과는 저장됨):', updateError);
    }

    return result;
  } catch (error) {
    console.error('AI 분석 결과 저장 실패:', error);
    throw error;
  }
};

/**
 * 특정 일기의 AI 분석 결과 조회
 * @param diaryId 일기 ID
 * @returns AI 분석 결과와 분석 ID 또는 null
 */
export const getAIAnalysisByDiaryId = async (diaryId: string): Promise<{ result: AIAnalysisResult; analysisId: string } | null> => {
  try {
    console.log('🔍 AI 분석 결과 조회:', diaryId);

    const { data, error } = await supabase
      .from('ai_analyses')
      .select('*')
      .eq('diary_id', diaryId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // 분석 결과가 없는 경우
        console.log('📭 해당 일기의 AI 분석 결과가 없습니다');
        return null;
      }
      throw error;
    }

    // JSON 타입 안전하게 처리
    const emotions = data.emotions as unknown as EmotionData;
    const reflectionQuestions = data.reflection_questions as unknown as string[];

    // 데이터베이스 형태를 AIAnalysisResult로 변환
    const analysisResult: AIAnalysisResult = {
      emotions: emotions.descriptions || [
        {
          name: emotions.primary || '평온',
          description: '감정 분석 결과입니다.'
        }
      ],
      summary: data.behavior_summary,
      reflection: reflectionQuestions[0] || '오늘 하루를 돌아보며 어떤 점이 가장 기억에 남나요?',
      reflectionQuestions: reflectionQuestions.length > 1 ? reflectionQuestions : undefined,
      encouragement: data.encouragement_message
    };

    console.log('✅ AI 분석 결과 조회 완료');
    return {
      result: analysisResult,
      analysisId: data.id
    };

  } catch (error) {
    console.error('❌ AI 분석 결과 조회 실패:', error);
    return null;
  }
};

/**
 * 사용자의 모든 AI 분석 결과 조회 (최신순)
 * @param userId 사용자 ID
 * @param limit 조회할 개수 (기본: 10)
 * @returns AI 분석 결과 목록
 */
export const getUserAIAnalyses = async (
  userId: string, 
  limit: number = 10
): Promise<Array<{
  id: string;
  diary_id: string;
  user_id: string;
  emotions: EmotionData;
  behavior_summary: string;
  reflection_questions: string[];
  encouragement_message: string;
  ai_model_used: string;
  created_at: string;
  diary_title: string;
  diary_date: string;
}>> => {
  try {
    console.log('📊 사용자 AI 분석 결과 목록 조회:', { userId, limit });

    const { data, error } = await supabase
      .from('ai_analyses')
      .select(`
        *,
        diaries!inner(
          title,
          entry_date
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const results = data.map(item => ({
      id: item.id,
      diary_id: item.diary_id,
      user_id: item.user_id,
      emotions: item.emotions as unknown as EmotionData,
      behavior_summary: item.behavior_summary,
      reflection_questions: item.reflection_questions as unknown as string[],
      encouragement_message: item.encouragement_message,
      ai_model_used: item.ai_model_used,
      created_at: item.created_at || '',
      diary_title: item.diaries.title,
      diary_date: item.diaries.entry_date
    }));

    console.log('✅ 사용자 AI 분석 결과 목록 조회 완료:', results.length);
    return results;

  } catch (error) {
    console.error('❌ 사용자 AI 분석 결과 목록 조회 실패:', error);
    return [];
  }
};

/**
 * AI 분석 결과 삭제
 * @param analysisId 분석 결과 ID
 * @returns 삭제 성공 여부
 */
export const deleteAIAnalysis = async (analysisId: string): Promise<boolean> => {
  try {
    console.log('🗑️ AI 분석 결과 삭제:', analysisId);

    const { error } = await supabase
      .from('ai_analyses')
      .delete()
      .eq('id', analysisId);

    if (error) throw error;

    console.log('✅ AI 분석 결과 삭제 완료');
    return true;

  } catch (error) {
    console.error('❌ AI 분석 결과 삭제 실패:', error);
    return false;
  }
}; 