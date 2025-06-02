// AI 분석 결과 데이터베이스 저장 서비스 테스트
// Level 1 핵심 기능 테스트: 데이터 저장, 조회, 오류 처리
// Difficulty: Mid
// Learning Keywords: Supabase Testing, Database Integration Test, Mock Testing

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { saveAIAnalysis, getAIAnalysisByDiaryId, getUserAIAnalyses } from '@/services/aiAnalysisService';
import { AIAnalysisResult } from '@/components/AIAnalysis';

// Supabase 클라이언트 모킹
jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
      eq: jest.fn(),
      single: jest.fn(),
      order: jest.fn(),
      limit: jest.fn()
    }))
  }
}));

describe('AI Analysis Service - Database Operations', () => {
  const mockDiaryId = 'test-diary-id';
  const mockUserId = 'test-user-id';
  const mockAnalysisResult: AIAnalysisResult = {
    emotions: [
      { name: '행복', description: '기쁜 감정을 느끼고 있습니다.' },
      { name: '평온', description: '마음이 안정적입니다.' }
    ],
    summary: '오늘은 좋은 하루였습니다.',
    reflection: '어떤 점이 가장 기억에 남나요?',
    reflectionQuestions: ['질문1', '질문2'],
    encouragement: '오늘도 수고하셨습니다.'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveAIAnalysis', () => {
    it('새로운 AI 분석 결과를 성공적으로 저장해야 함', async () => {
      // Given: 기존 분석 결과가 없고 저장이 성공하는 상황
      const { supabase } = await import('@/integrations/supabase/client');
      
      // 기존 분석 결과 조회 시 null 반환 (새로운 저장)
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: null, error: null })
          })
        }),
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: { id: 'new-analysis-id' }, error: null })
          })
        })
      });

      // When: AI 분석 결과 저장 시도
      const result = await saveAIAnalysis(mockDiaryId, mockAnalysisResult, mockUserId);

      // Then: 성공적으로 저장되고 ID 반환
      expect(result).toBe('new-analysis-id');
      expect(supabase.from).toHaveBeenCalledWith('ai_analyses');
    });

    it('데이터베이스 오류 시 적절한 에러를 던져야 함', async () => {
      // Given: 데이터베이스 오류 상황
      const { supabase } = await import('@/integrations/supabase/client');
      
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ 
              data: null, 
              error: { message: 'Database connection error' } 
            })
          })
        })
      });

      // When & Then: 오류가 적절히 던져져야 함
      await expect(saveAIAnalysis(mockDiaryId, mockAnalysisResult, mockUserId))
        .rejects.toThrow('AI 분석 결과 저장에 실패했습니다');
    });
  });

  describe('getAIAnalysisByDiaryId', () => {
    it('존재하는 일기의 AI 분석 결과를 성공적으로 조회해야 함', async () => {
      // Given: 저장된 분석 결과가 있는 상황
      const mockDbResult = {
        data: {
          id: 'analysis-id',
          diary_id: mockDiaryId,
          user_id: mockUserId,
          emotions: {
            primary: '행복',
            secondary: ['평온'],
            descriptions: [
              { name: '행복', description: '기쁜 감정을 느끼고 있습니다.' }
            ]
          },
          behavior_summary: '오늘은 좋은 하루였습니다.',
          reflection_questions: ['어떤 점이 가장 기억에 남나요?'],
          encouragement_message: '오늘도 수고하셨습니다.',
          ai_model_used: 'gpt-3.5-turbo',
          created_at: '2024-01-01T00:00:00Z'
        },
        error: null
      };

      const { supabase } = await import('@/integrations/supabase/client');
      
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue(mockDbResult)
          })
        })
      });

      // When: 분석 결과 조회
      const result = await getAIAnalysisByDiaryId(mockDiaryId);

      // Then: 올바른 형태로 변환되어 반환
      expect(result).not.toBeNull();
      expect(result?.emotions).toHaveLength(1);
      expect(result?.summary).toBe('오늘은 좋은 하루였습니다.');
      expect(result?.encouragement).toBe('오늘도 수고하셨습니다.');
    });

    it('분석 결과가 없을 때 null을 반환해야 함', async () => {
      // Given: 분석 결과가 없는 상황 (PGRST116 에러)
      const { supabase } = await import('@/integrations/supabase/client');
      
      (supabase.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ 
              data: null, 
              error: { code: 'PGRST116' } 
            })
          })
        })
      });

      // When: 분석 결과 조회
      const result = await getAIAnalysisByDiaryId(mockDiaryId);

      // Then: null 반환
      expect(result).toBeNull();
    });
  });

  describe('getUserAIAnalyses', () => {
    it('사용자의 AI 분석 결과 목록을 성공적으로 조회해야 함', async () => {
      // Given: 사용자의 분석 결과가 있는 상황
      const mockDbResult = {
        data: [{
          id: 'analysis-1',
          diary_id: 'diary-1',
          user_id: mockUserId,
          emotions: { primary: '행복', secondary: [], descriptions: [] },
          behavior_summary: '좋은 하루',
          reflection_questions: ['질문1'],
          encouragement_message: '수고하셨습니다',
          ai_model_used: 'gpt-3.5-turbo',
          created_at: '2024-01-01T00:00:00Z',
          diaries: {
            title: '테스트 일기',
            entry_date: '2024-01-01'
          }
        }],
        error: null
      };

      const mockSelect = jest.fn().mockReturnValue({ 
        eq: jest.fn().mockReturnValue({ 
          order: jest.fn().mockReturnValue({ 
            limit: jest.fn().mockResolvedValue(mockDbResult) 
          }) 
        }) 
      });

      const { supabase } = await import('@/integrations/supabase/client');
      
      (supabase.from as jest.Mock).mockReturnValue({
        select: mockSelect
      });

      // When: 사용자 분석 결과 목록 조회
      const result = await getUserAIAnalyses(mockUserId);

      // Then: 올바른 형태로 반환
      expect(result).toHaveLength(1);
      expect(result[0].diary_title).toBe('테스트 일기');
      expect(result[0].user_id).toBe(mockUserId);
    });
  });
}); 