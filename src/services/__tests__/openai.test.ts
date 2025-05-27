// OpenAI API 서비스 테스트
// Level 1 (핵심 비즈니스 로직) - 반드시 테스트 필수
// Difficulty: Mid
// Learning Keywords: API 테스트, Jest Mock, 에러 핸들링 테스트

import { validateAnalysisResult, getDefaultAnalysisResult } from '../openai';

// Mock fetch for testing
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe('OpenAI API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validateAnalysisResult', () => {
    test('✅ 성공: 유효한 분석 결과', () => {
      // Given: 완전한 분석 결과
      const validResult = {
        emotions: ['행복', '만족'],
        emotionDescription: '좋은 감정입니다',
        behaviorSummary: '생산적인 하루였습니다',
        reflectionQuestions: ['질문1', '질문2'],
        encouragementMessage: '잘했어요!'
      };

      // When & Then: 유효성 검증 통과
      expect(validateAnalysisResult(validResult)).toBe(true);
    });

    test('❌ 실패: 필수 필드 누락', () => {
      // Given: 불완전한 분석 결과
      const invalidResult = {
        emotions: ['행복'],
        emotionDescription: '좋은 감정입니다'
        // behaviorSummary, reflectionQuestions, encouragementMessage 누락
      } as any;

      // When & Then: 유효성 검증 실패
      expect(validateAnalysisResult(invalidResult)).toBe(false);
    });

    test('❌ 실패: emotions가 배열이 아닌 경우', () => {
      // Given: emotions가 문자열인 경우
      const invalidResult = {
        emotions: '행복', // 배열이 아님
        emotionDescription: '좋은 감정입니다',
        behaviorSummary: '생산적인 하루였습니다',
        reflectionQuestions: ['질문1'],
        encouragementMessage: '잘했어요!'
      } as any;

      // When & Then: 유효성 검증 실패
      expect(validateAnalysisResult(invalidResult)).toBe(false);
    });

    test('❌ 실패: reflectionQuestions가 배열이 아닌 경우', () => {
      // Given: reflectionQuestions가 문자열인 경우
      const invalidResult = {
        emotions: ['행복'],
        emotionDescription: '좋은 감정입니다',
        behaviorSummary: '생산적인 하루였습니다',
        reflectionQuestions: '질문1', // 배열이 아님
        encouragementMessage: '잘했어요!'
      } as any;

      // When & Then: 유효성 검증 실패
      expect(validateAnalysisResult(invalidResult)).toBe(false);
    });
  });

  describe('getDefaultAnalysisResult', () => {
    test('✅ 성공: 기본 분석 결과 생성', () => {
      // Given: 임의의 일기 내용
      const diaryContent = '테스트 일기 내용';

      // When: 기본 분석 결과 생성
      const result = getDefaultAnalysisResult(diaryContent);

      // Then: 기본 분석 결과 검증
      expect(result.emotions).toEqual(['평온함', '성찰적인', '기대감']);
      expect(result.emotionDescription).toContain('일기를 쓰는 것만으로도');
      expect(result.behaviorSummary).toContain('자신만의 시간을 가졌습니다');
      expect(result.reflectionQuestions).toHaveLength(3);
      expect(result.encouragementMessage).toContain('수고하셨습니다');
    });

    test('✅ 성공: 유효성 검증 통과', () => {
      // Given & When: 기본 분석 결과 생성
      const result = getDefaultAnalysisResult('테스트');

      // Then: 생성된 결과가 유효한지 확인
      expect(validateAnalysisResult(result)).toBe(true);
    });

    test('✅ 성공: 빈 내용도 처리 가능', () => {
      // Given: 빈 일기 내용
      const result = getDefaultAnalysisResult('');

      // Then: 기본 값으로 처리됨
      expect(result.emotions).toBeDefined();
      expect(result.reflectionQuestions).toHaveLength(3);
      expect(validateAnalysisResult(result)).toBe(true);
    });
  });

  describe('fetch 모킹 테스트', () => {
    test('✅ fetch 모킹이 정상 동작', () => {
      // Given: fetch 모킹 설정
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ test: 'success' })
      } as Response);

      // When & Then: 모킹 검증
      expect(fetch).toBeDefined();
      expect(mockFetch).toBeDefined();
    });
  });
}); 