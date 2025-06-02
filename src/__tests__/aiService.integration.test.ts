// AI 서비스 통합 테스트
// Level 1 핵심 기능 테스트: AI 분석과 데이터베이스 저장의 통합 테스트
// Difficulty: Mid
// Learning Keywords: Integration Testing, AI Service Testing, End-to-End Testing

import { analyzeJournal } from '@/services/aiService';
import { AIAnalysisResult } from '@/components/AIAnalysis';

describe('AI Service Integration Tests', () => {
  
  describe('analyzeJournal 기본 기능', () => {
    it('일기 텍스트를 분석하여 올바른 형태의 결과를 반환해야 함', async () => {
      // Given: 분석할 일기 텍스트
      const diaryText = "오늘은 정말 좋은 하루였습니다. 친구들과 만나서 즐거운 시간을 보냈어요.";
      
      // When: AI 분석 실행 (저장 없이)
      const result: AIAnalysisResult = await analyzeJournal(diaryText);
      
      // Then: 올바른 형태의 분석 결과 반환
      expect(result).toBeDefined();
      expect(result.emotions).toBeDefined();
      expect(Array.isArray(result.emotions)).toBe(true);
      expect(result.emotions.length).toBeGreaterThan(0);
      
      // 각 감정이 올바른 구조를 가지는지 확인
      result.emotions.forEach(emotion => {
        expect(emotion).toHaveProperty('name');
        expect(emotion).toHaveProperty('description');
        expect(typeof emotion.name).toBe('string');
        expect(typeof emotion.description).toBe('string');
      });
      
      expect(result.summary).toBeDefined();
      expect(typeof result.summary).toBe('string');
      expect(result.summary.length).toBeGreaterThan(0);
      
      expect(result.reflection).toBeDefined();
      expect(typeof result.reflection).toBe('string');
      expect(result.reflection.length).toBeGreaterThan(0);
      
      expect(result.encouragement).toBeDefined();
      expect(typeof result.encouragement).toBe('string');
      expect(result.encouragement.length).toBeGreaterThan(0);
    }, 10000); // AI 응답 시간을 고려하여 10초 타임아웃
    
    it('빈 텍스트에 대해서도 기본 분석 결과를 반환해야 함', async () => {
      // Given: 빈 텍스트
      const diaryText = "";
      
      // When: AI 분석 실행
      const result: AIAnalysisResult = await analyzeJournal(diaryText);
      
      // Then: 기본 분석 결과 반환
      expect(result).toBeDefined();
      expect(result.emotions).toBeDefined();
      expect(result.emotions.length).toBeGreaterThan(0);
      expect(result.summary).toBeDefined();
      expect(result.reflection).toBeDefined();
      expect(result.encouragement).toBeDefined();
    }, 10000);
    
    it('매우 짧은 텍스트에 대해서도 적절한 분석 결과를 반환해야 함', async () => {
      // Given: 매우 짧은 텍스트
      const diaryText = "좋아";
      
      // When: AI 분석 실행
      const result: AIAnalysisResult = await analyzeJournal(diaryText);
      
      // Then: 적절한 분석 결과 반환
      expect(result).toBeDefined();
      expect(result.emotions.length).toBeGreaterThan(0);
      expect(result.summary.length).toBeGreaterThan(diaryText.length);
      expect(result.reflection.includes('?')).toBe(true); // 질문 형태인지 확인
    }, 10000);
  });
  
  describe('다양한 감정 텍스트 분석', () => {
    const testCases = [
      {
        name: '긍정적인 감정',
        text: '오늘은 승진 소식을 들어서 정말 기뻤습니다. 가족들도 축하해주었어요.',
        expectedEmotions: ['행복', '기쁨', '감사', '만족']
      },
      {
        name: '부정적인 감정',
        text: '오늘은 시험에서 떨어져서 정말 슬펐습니다. 많이 실망스러워요.',
        expectedEmotions: ['슬픔', '실망', '우울', '좌절']
      },
      {
        name: '복합적인 감정',
        text: '새로운 직장을 시작하게 되어 기쁘지만 동시에 걱정도 됩니다.',
        expectedEmotions: ['기쁨', '불안', '걱정', '설렘']
      }
    ];
    
    testCases.forEach(testCase => {
      it(`${testCase.name} 텍스트를 올바르게 분석해야 함`, async () => {
        // When: 특정 감정의 텍스트 분석
        const result = await analyzeJournal(testCase.text);
        
        // Then: 예상 감정 중 하나라도 포함되어야 함
        const detectedEmotions = result.emotions.map(e => e.name);
        const hasExpectedEmotion = testCase.expectedEmotions.some(expectedEmotion =>
          detectedEmotions.some(detected => 
            detected.includes(expectedEmotion) || expectedEmotion.includes(detected)
          )
        );
        
        expect(hasExpectedEmotion).toBe(true);
        expect(result.summary).toContain('오늘');
        expect(result.encouragement.length).toBeGreaterThan(10);
      }, 10000);
    });
  });
  
  describe('에러 처리', () => {
    it('매우 긴 텍스트도 처리할 수 있어야 함', async () => {
      // Given: 매우 긴 텍스트 (1000자 이상)
      const longText = '오늘은 정말 특별한 하루였습니다. '.repeat(50);
      
      // When: 긴 텍스트 분석
      const result = await analyzeJournal(longText);
      
      // Then: 정상적으로 처리되어야 함
      expect(result).toBeDefined();
      expect(result.emotions.length).toBeGreaterThan(0);
      expect(result.summary.length).toBeLessThan(longText.length); // 요약이어야 함
    }, 15000);
    
    it('특수 문자가 포함된 텍스트도 처리할 수 있어야 함', async () => {
      // Given: 특수 문자가 포함된 텍스트
      const specialText = "오늘은 @#$% 정말 이상한 하루였어요... ㅠㅠ 😢";
      
      // When: 특수 문자 텍스트 분석
      const result = await analyzeJournal(specialText);
      
      // Then: 정상적으로 처리되어야 함
      expect(result).toBeDefined();
      expect(result.emotions.length).toBeGreaterThan(0);
    }, 10000);
  });
}); 