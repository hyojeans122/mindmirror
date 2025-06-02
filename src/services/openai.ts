// OpenAI API 연동 서비스
// 일기 내용을 분석하여 감정, 행동 요약, 성찰 질문, 격려 메시지를 생성
// Difficulty: Mid
// Learning Keywords: OpenAI API, AI 분석, 감정 분석, 프롬프트 엔지니어링

interface OpenAIResponse {
  emotions: string[];
  emotionDescription: string;
  behaviorSummary: string;
  reflectionQuestions: string[];
  encouragementMessage: string;
}

interface OpenAIApiResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

// 환경 변수에서 API 키 가져오기
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn('⚠️ VITE_OPENAI_API_KEY가 설정되지 않았습니다. AI 분석 기능이 제한됩니다.');
}

// OpenAI API 호출 기본 설정
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

/**
 * 일기 내용을 분석하는 프롬프트 생성
 * 감정, 행동 요약, 성찰 질문, 격려 메시지를 JSON 형태로 요청
 */
const createAnalysisPrompt = (diaryContent: string): string => {
  return `다음 일기를 분석해서 JSON 형태로 응답해주세요. 한국어로 답변하고, 친근하고 따뜻한 톤으로 작성해주세요.

일기 내용:
"${diaryContent}"

다음 형식으로 JSON 응답해주세요:
{
  "emotions": ["감정1", "감정2", "감정3"],
  "emotionDescription": "감정에 대한 따뜻한 설명 (2-3문장)",
  "behaviorSummary": "오늘 하루 행동과 경험에 대한 요약 (2-3문장)",
  "reflectionQuestions": [
    "성찰을 돕는 질문 1 (성장 관점)",
    "성찰을 돕는 질문 2 (감정 이해)",
    "성찰을 돕는 질문 3 (미래 계획)",
    "성찰을 돕는 질문 4 (감사 표현)",
    "성찰을 돕는 질문 5 (관계 성찰)"
  ],
  "encouragementMessage": "개인화된 따뜻하고 격려하는 메시지 (2-3문장)"
}

감정은 구체적이고 미묘한 감정을 포함해주세요 (예: 뿌듯함, 아쉬움, 설렘, 안도감 등).
성찰 질문은 다음 관점에서 각각 1개씩 만들어주세요:
1. 성장 관점: 오늘의 경험에서 배운 점이나 성장한 부분
2. 감정 이해: 느낀 감정의 원인이나 의미 탐구
3. 미래 계획: 오늘의 경험을 바탕으로 한 앞으로의 계획
4. 감사 표현: 오늘 감사했던 것들이나 긍정적 측면
5. 관계 성찰: 타인과의 관계나 소통에 대한 생각

격려 메시지는 다음 가이드라인을 따라 작성해주세요:
- 일기 내용의 구체적인 상황과 감정을 언급하여 개인화된 메시지로 작성
- 사용자의 노력과 용기를 인정하고 격려하는 내용 포함
- 미래에 대한 희망적인 메시지와 자신감을 주는 내용
- 따뜻하고 진정성 있는 어투로 마치 가까운 친구가 해주는 말처럼 작성
- 일기를 쓴 행위 자체에 대한 긍정적 평가 포함
- 구체적인 상황에 맞는 격려보다는 보편적이면서도 개인적인 격려 제공`;
};

/**
 * OpenAI API를 호출하여 일기 분석 수행
 */
export const analyzeJournalEntry = async (diaryContent: string): Promise<OpenAIResponse> => {
  // API 키 확인
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다. 환경 변수를 확인해주세요.');
  }

  // 빈 내용 체크
  if (!diaryContent.trim()) {
    throw new Error('분석할 일기 내용이 없습니다.');
  }

  try {
    console.log('🤖 OpenAI API 호출 시작...');
    
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo', // 비용 효율적인 모델 사용
        messages: [
          {
            role: 'system',
            content: '당신은 따뜻하고 공감적인 심리 상담사입니다. 사용자의 일기를 분석해서 감정을 이해하고, 성찰을 돕는 질문과 격려를 제공합니다.',
          },
          {
            role: 'user',
            content: createAnalysisPrompt(diaryContent),
          },
        ],
        max_tokens: 1000,
        temperature: 0.7, // 창의적이지만 일관된 응답
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ OpenAI API 에러:', response.status, errorData);
      throw new Error(`OpenAI API 호출 실패: ${response.status} ${response.statusText}`);
    }

    const data: OpenAIApiResponse = await response.json();
    console.log('✅ OpenAI API 응답 받음');

    // AI 응답 파싱
    const aiResponse = data.choices[0]?.message?.content;
    if (!aiResponse) {
      throw new Error('OpenAI API로부터 응답을 받지 못했습니다.');
    }

    // JSON 파싱 시도
    try {
      const parsedResponse: OpenAIResponse = JSON.parse(aiResponse);
      console.log('📊 AI 분석 결과:', parsedResponse);
      return parsedResponse;
    } catch (parseError) {
      console.error('❌ AI 응답 파싱 실패:', aiResponse);
      throw new Error('AI 응답을 해석할 수 없습니다. 다시 시도해주세요.');
    }

  } catch (error) {
    console.error('❌ AI 분석 중 오류 발생:', error);
    
    // 네트워크 오류 처리
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('네트워크 연결을 확인해주세요.');
    }
    
    // 기타 오류는 그대로 전달
    throw error;
  }
};

/**
 * AI 분석 결과의 유효성 검증
 */
export const validateAnalysisResult = (result: OpenAIResponse): boolean => {
  const requiredFields = ['emotions', 'emotionDescription', 'behaviorSummary', 'reflectionQuestions', 'encouragementMessage'];
  
  for (const field of requiredFields) {
    if (!(field in result)) {
      console.error(`❌ AI 응답에 필수 필드 누락: ${field}`);
      return false;
    }
  }

  // emotions와 reflectionQuestions는 배열이어야 함
  if (!Array.isArray(result.emotions) || !Array.isArray(result.reflectionQuestions)) {
    console.error('❌ emotions와 reflectionQuestions는 배열이어야 합니다.');
    return false;
  }

  return true;
};

/**
 * 오프라인 또는 API 실패 시 기본 분석 결과 제공
 */
export const getDefaultAnalysisResult = (diaryContent: string): OpenAIResponse => {
  console.log('🔄 기본 분석 결과 제공');
  
  return {
    emotions: ['평온함', '성찰적인', '기대감'],
    emotionDescription: '오늘 하루를 돌아보며 여러 감정을 느끼셨군요. 일기를 쓰는 것만으로도 자신을 돌아보는 좋은 시간이었습니다.',
    behaviorSummary: '하루 동안의 경험과 생각을 일기로 기록하며 자신만의 시간을 가졌습니다. 이런 기록 습관은 자기 이해에 도움이 됩니다.',
    reflectionQuestions: [
      '오늘의 경험에서 어떤 점이 나를 성장시켰다고 생각하나요?',
      '오늘 느낀 감정 중에서 가장 인상 깊었던 것은 무엇이고, 그 이유는 무엇인가요?',
      '오늘의 경험을 바탕으로 내일은 어떤 하루를 만들어가고 싶나요?',
      '오늘 하루 중 감사했던 순간이나 사람이 있다면 무엇인가요?',
      '오늘 누군가와 나눈 대화나 만남에서 느낀 점이 있나요?'
    ],
    encouragementMessage: '일기를 쓰는 것만으로도 자신과 마주하는 용기를 보여주셨어요. 매일의 기록이 더 나은 내일을 만드는 디딤돌이 될 거예요. 오늘도 수고하셨습니다!'
  };
}; 