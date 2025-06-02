import { supabase } from '../lib/supabase';

// 성찰 질문 답변 타입 정의
export interface ReflectionAnswer {
  id: string;
  ai_analysis_id: string;
  user_id: string;
  question_index: number;
  question_text: string;
  answer_text: string | null;
  category: 'understanding' | 'growth' | 'future' | 'gratitude';
  is_answered: boolean;
  created_at: string;
  updated_at: string;
}

// 성찰 질문 답변 저장/업데이트 함수
export const saveReflectionAnswer = async (
  aiAnalysisId: string,
  questionIndex: number,
  questionText: string,
  answerText: string,
  category: string = 'understanding'
): Promise<ReflectionAnswer | null> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('사용자 인증이 필요합니다');

    // UPSERT: 기존 답변이 있으면 업데이트, 없으면 새로 생성
    const { data, error } = await supabase
      .from('reflection_answers')
      .upsert({
        ai_analysis_id: aiAnalysisId,
        user_id: user.id,
        question_index: questionIndex,
        question_text: questionText,
        answer_text: answerText,
        category,
        is_answered: true,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'ai_analysis_id,question_index'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('성찰 질문 답변 저장 실패:', error);
    return null;
  }
};

// 특정 AI 분석의 모든 성찰 질문 답변 조회
export const getReflectionAnswers = async (aiAnalysisId: string): Promise<ReflectionAnswer[]> => {
  try {
    const { data, error } = await supabase
      .from('reflection_answers')
      .select('*')
      .eq('ai_analysis_id', aiAnalysisId)
      .order('question_index');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('성찰 질문 답변 조회 실패:', error);
    return [];
  }
};

// 특정 질문의 답변 조회
export const getReflectionAnswer = async (
  aiAnalysisId: string, 
  questionIndex: number
): Promise<ReflectionAnswer | null> => {
  try {
    const { data, error } = await supabase
      .from('reflection_answers')
      .select('*')
      .eq('ai_analysis_id', aiAnalysisId)
      .eq('question_index', questionIndex)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116은 데이터 없음 에러
    return data || null;
  } catch (error) {
    console.error('성찰 질문 답변 조회 실패:', error);
    return null;
  }
};

// 답변 삭제 함수
export const deleteReflectionAnswer = async (
  aiAnalysisId: string, 
  questionIndex: number
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('reflection_answers')
      .delete()
      .eq('ai_analysis_id', aiAnalysisId)
      .eq('question_index', questionIndex);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('성찰 질문 답변 삭제 실패:', error);
    return false;
  }
}; 