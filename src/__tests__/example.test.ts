// MVP TDD 규칙 예시 테스트 파일
// Level 1 코드(핵심 로직)의 테스트 작성 예시
// Difficulty: Easy
// Learning Keywords: Jest 테스트, TDD, MVP 테스트 패턴

import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// 타입 정의 추가
interface AIAnalysisResult {
  emotions: string[];
  summary: string;
  confidence: number;
}

interface MockAIService {
  analyze: jest.MockedFunction<(text: string) => Promise<AIAnalysisResult>>;
}

// ✅ Level 1: 반드시 테스트해야 하는 핵심 로직 예시

describe('인증 로직 테스트 (Level 1)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('authenticateUser', () => {
    // 실제 구현 시 이 함수를 import해서 사용
    const authenticateUser = async (token: string) => {
      if (!token) {
        throw new Error('토큰이 필요합니다');
      }
      if (token === 'invalid') {
        throw new Error('유효하지 않은 토큰입니다');
      }
      return { success: true, userId: 'user123' };
    };

    it('유효한 토큰으로 인증 성공', async () => {
      // Given: 유효한 토큰
      const validToken = 'valid-token';

      // When: 인증 실행
      const result = await authenticateUser(validToken);

      // Then: 성공 결과 확인
      expect(result.success).toBe(true);
      expect(result.userId).toBe('user123');
    });

    it('빈 토큰으로 인증 시 에러 발생', async () => {
      // Given: 빈 토큰
      const emptyToken = '';

      // When & Then: 에러 발생 확인
      await expect(authenticateUser(emptyToken))
        .rejects.toThrow('토큰이 필요합니다');
    });

    it('유효하지 않은 토큰으로 인증 시 에러 발생', async () => {
      // Given: 무효한 토큰
      const invalidToken = 'invalid';

      // When & Then: 에러 발생 확인
      await expect(authenticateUser(invalidToken))
        .rejects.toThrow('유효하지 않은 토큰입니다');
    });
  });
});

describe('데이터 변경 로직 테스트 (Level 1)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createJournalEntry', () => {
    // 실제 구현 시 이 함수를 import해서 사용
    const createJournalEntry = async (entry: any) => {
      if (!entry.content || entry.content.trim() === '') {
        return { success: false, error: '일기 내용은 필수입니다' };
      }
      if (!entry.userId) {
        return { success: false, error: '사용자 ID가 필요합니다' };
      }
      if (entry.content.length > 5000) {
        return { success: false, error: '일기 내용이 너무 깁니다 (최대 5000자)' };
      }
      
      return { 
        success: true, 
        data: { 
          id: 'entry-123', 
          content: entry.content,
          userId: entry.userId,
          createdAt: new Date().toISOString()
        } 
      };
    };

    it('유효한 일기 데이터로 일기 생성 성공', async () => {
      // Given: 유효한 일기 데이터
      const validEntry = {
        content: '오늘은 좋은 하루였다',
        mood: 'happy',
        userId: 'user123'
      };

      // When: 일기 생성 실행
      const result = await createJournalEntry(validEntry);

      // Then: 결과 검증
      expect(result.success).toBe(true);
      expect(result.data.id).toBeDefined();
      expect(result.data.content).toBe(validEntry.content);
      expect(result.data.userId).toBe(validEntry.userId);
      expect(result.data.createdAt).toBeDefined();
    });

    it('빈 내용으로 일기 생성 시 에러 반환', async () => {
      // Given: 무효한 일기 데이터
      const invalidEntry = { content: '', mood: 'happy', userId: 'user123' };

      // When: 일기 생성 실행
      const result = await createJournalEntry(invalidEntry);

      // Then: 에러 검증
      expect(result.success).toBe(false);
      expect(result.error).toBe('일기 내용은 필수입니다');
    });

    it('사용자 ID 없이 일기 생성 시 에러 반환', async () => {
      // Given: 사용자 ID가 없는 데이터
      const entryWithoutUserId = { content: '내용', mood: 'happy' };

      // When: 일기 생성 실행
      const result = await createJournalEntry(entryWithoutUserId);

      // Then: 에러 검증
      expect(result.success).toBe(false);
      expect(result.error).toBe('사용자 ID가 필요합니다');
    });

    it('최대 길이 초과 시 에러 반환', async () => {
      // Given: 최대 길이를 초과하는 내용
      const tooLongContent = 'a'.repeat(5001);
      const entry = {
        content: tooLongContent,
        mood: 'neutral',
        userId: 'user123'
      };

      // When: 일기 생성 실행
      const result = await createJournalEntry(entry);

      // Then: 에러 검증
      expect(result.success).toBe(false);
      expect(result.error).toBe('일기 내용이 너무 깁니다 (최대 5000자)');
    });

    it('최대 길이 경계값 테스트', async () => {
      // Given: 정확히 최대 길이인 내용
      const maxLengthContent = 'a'.repeat(5000);
      const entry = {
        content: maxLengthContent,
        mood: 'neutral',
        userId: 'user123'
      };

      // When: 일기 생성 실행
      const result = await createJournalEntry(entry);

      // Then: 성공 검증
      expect(result.success).toBe(true);
      expect(result.data.content).toBe(maxLengthContent);
    });
  });
});

describe('외부 API 호출 테스트 (Level 1)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('analyzeWithAI', () => {
    // Mock AI 서비스 (타입 안전하게 정의)
    const mockAIService: MockAIService = {
      analyze: jest.fn<(text: string) => Promise<AIAnalysisResult>>()
    };

    const analyzeWithAI = async (text: string) => {
      if (!text || text.trim() === '') {
        return { error: '분석할 텍스트가 필요합니다' };
      }

      try {
        const result = await mockAIService.analyze(text);
        return {
          emotions: result.emotions || ['neutral'],
          summary: result.summary || '분석 완료',
          confidence: result.confidence || 0.8
        };
      } catch (error) {
        return {
          emotions: ['neutral'],
          summary: '분석할 수 없음',
          error: 'AI 분석 실패'
        };
      }
    };

    it('정상적인 텍스트로 AI 분석 성공', async () => {
      // Given: AI 응답 Mock 설정
      const mockResponse: AIAnalysisResult = {
        emotions: ['happy', 'grateful'],
        summary: '긍정적인 하루',
        confidence: 0.9
      };
      mockAIService.analyze.mockResolvedValue(mockResponse);

      // When: AI 분석 실행
      const result = await analyzeWithAI('좋은 하루였다');

      // Then: 결과 검증
      expect(result.emotions).toEqual(['happy', 'grateful']);
      expect(result.summary).toBe('긍정적인 하루');
      expect(result.confidence).toBe(0.9);
      expect(mockAIService.analyze).toHaveBeenCalledWith('좋은 하루였다');
    });

    it('빈 텍스트로 AI 분석 시 에러 반환', async () => {
      // Given: 빈 텍스트
      const emptyText = '';

      // When: AI 분석 실행
      const result = await analyzeWithAI(emptyText);

      // Then: 에러 검증
      expect(result.error).toBe('분석할 텍스트가 필요합니다');
      expect(mockAIService.analyze).not.toHaveBeenCalled();
    });

    it('AI 서비스 실패 시 기본값 반환', async () => {
      // Given: AI 서비스 실패 Mock
      mockAIService.analyze.mockRejectedValue(new Error('API 한도 초과'));

      // When: AI 분석 실행
      const result = await analyzeWithAI('테스트 내용');

      // Then: 기본값 반환 확인
      expect(result.emotions).toEqual(['neutral']);
      expect(result.summary).toBe('분석할 수 없음');
      expect(result.error).toBe('AI 분석 실패');
    });
  });
});

describe('복잡한 비즈니스 로직 테스트 (Level 1)', () => {
  describe('calculateEmotionScore', () => {
    // 실제 구현 시 이 함수를 import해서 사용
    const calculateEmotionScore = (emotions: any[]) => {
      if (emotions.length === 0) return 0;
      if (emotions.some(e => e.intensity > 8)) return 'high';
      if (emotions.every(e => e.intensity < 3)) return 'low';
      return 'medium';
    };

    it('빈 감정 배열의 경우 0 반환', () => {
      // Given: 빈 배열
      const emotions: any[] = [];

      // When: 감정 점수 계산
      const result = calculateEmotionScore(emotions);

      // Then: 0 반환 확인
      expect(result).toBe(0);
    });

    it('강도 8 초과 감정이 있으면 high 반환', () => {
      // Given: 높은 강도 감정 포함
      const emotions = [
        { type: 'joy', intensity: 9 },
        { type: 'excitement', intensity: 7 }
      ];

      // When: 감정 점수 계산
      const result = calculateEmotionScore(emotions);

      // Then: high 반환 확인
      expect(result).toBe('high');
    });

    it('모든 감정이 강도 3 미만이면 low 반환', () => {
      // Given: 낮은 강도 감정들
      const emotions = [
        { type: 'calm', intensity: 2 },
        { type: 'peace', intensity: 1 }
      ];

      // When: 감정 점수 계산
      const result = calculateEmotionScore(emotions);

      // Then: low 반환 확인
      expect(result).toBe('low');
    });

    it('중간 강도 감정들의 경우 medium 반환', () => {
      // Given: 중간 강도 감정들
      const emotions = [
        { type: 'content', intensity: 5 },
        { type: 'satisfied', intensity: 6 }
      ];

      // When: 감정 점수 계산
      const result = calculateEmotionScore(emotions);

      // Then: medium 반환 확인
      expect(result).toBe('medium');
    });

    it('혼합 강도에서 높은 강도가 우선', () => {
      // Given: 혼합 강도 감정들 (높은 강도 포함)
      const emotions = [
        { type: 'joy', intensity: 9 },
        { type: 'calm', intensity: 2 }
      ];

      // When: 감정 점수 계산
      const result = calculateEmotionScore(emotions);

      // Then: high 반환 확인 (높은 강도 우선)
      expect(result).toBe('high');
    });
  });
});

// 🟡 Level 2: 권장 테스트 예시 (시간 여유 시 작성)
describe('유틸리티 함수 테스트 (Level 2)', () => {
  describe('formatDate', () => {
    const formatDate = (date: Date, format: string) => {
      if (format === 'YYYY-MM-DD') {
        return date.toISOString().split('T')[0];
      }
      return date.toLocaleDateString();
    };

    it('YYYY-MM-DD 형식으로 날짜 포맷팅', () => {
      // Given: 특정 날짜
      const date = new Date('2024-01-15');

      // When: 포맷팅 실행
      const result = formatDate(date, 'YYYY-MM-DD');

      // Then: 올바른 형식 확인
      expect(result).toBe('2024-01-15');
    });
  });
}); 