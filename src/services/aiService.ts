import { AIAnalysisResult } from "@/components/AIAnalysis";
import { analyzeJournalEntry, getDefaultAnalysisResult, validateAnalysisResult } from "./openai";
import { saveAIAnalysis } from "./aiAnalysisService";

// 실제 OpenAI API를 사용한 일기 분석 서비스
// 기존 모킹 로직을 실제 AI 분석으로 교체
// Difficulty: Mid
// Learning Keywords: OpenAI 통합, AI 분석, 실제 API 연동, 오류 처리

/**
 * 일기 텍스트를 분석하여 감정, 요약, 성찰, 격려 메시지를 생성
 * OpenAI API 실패 시 기본 분석 결과로 fallback
 * 분석 완료 후 데이터베이스에 저장
 */
export const analyzeJournal = async (
  text: string, 
  diaryId?: string, 
  userId?: string
): Promise<AIAnalysisResult> => {
  console.log("🤖 AI 일기 분석 시작:", text.substring(0, 50) + "...");
  
  try {
    // OpenAI API를 통한 실제 AI 분석
    const openaiResult = await analyzeJournalEntry(text);
    
    // 응답 유효성 검증
    if (!validateAnalysisResult(openaiResult)) {
      console.warn("⚠️ AI 응답 유효성 검증 실패, 기본 결과 사용");
      const defaultResult = getDefaultAnalysisResult(text);
      const analysisResult = convertToAIAnalysisResult(defaultResult);
      
      // 데이터베이스에 저장 (diaryId와 userId가 있는 경우)
      if (diaryId && userId) {
        try {
          await saveAIAnalysis(diaryId, analysisResult, userId);
          console.log("✅ 기본 분석 결과 데이터베이스 저장 완료");
        } catch (saveError) {
          console.error("❌ 분석 결과 저장 실패:", saveError);
          // 저장 실패해도 분석 결과는 반환
        }
      }
      
      return analysisResult;
    }
    
    console.log("✅ OpenAI AI 분석 완료");
    const analysisResult = convertToAIAnalysisResult(openaiResult);
    
    // 데이터베이스에 저장 (diaryId와 userId가 있는 경우)
    if (diaryId && userId) {
      try {
        await saveAIAnalysis(diaryId, analysisResult, userId);
        console.log("✅ AI 분석 결과 데이터베이스 저장 완료");
      } catch (saveError) {
        console.error("❌ 분석 결과 저장 실패:", saveError);
        // 저장 실패해도 분석 결과는 반환
      }
    }
    
    return analysisResult;
    
  } catch (error) {
    console.error("❌ OpenAI 분석 실패, 기본 분석 사용:", error);
    
    // OpenAI API 실패 시 기본 분석 결과 제공
    const defaultResult = getDefaultAnalysisResult(text);
    const analysisResult = convertToAIAnalysisResult(defaultResult);
    
    // 데이터베이스에 저장 (diaryId와 userId가 있는 경우)
    if (diaryId && userId) {
      try {
        await saveAIAnalysis(diaryId, analysisResult, userId);
        console.log("✅ 기본 분석 결과 데이터베이스 저장 완료");
      } catch (saveError) {
        console.error("❌ 분석 결과 저장 실패:", saveError);
        // 저장 실패해도 분석 결과는 반환
      }
    }
    
    return analysisResult;
  }
};

/**
 * OpenAI 응답 형태를 기존 AIAnalysisResult 형태로 변환
 */
function convertToAIAnalysisResult(openaiResult: {
  emotions: string[];
  emotionDescription: string;
  behaviorSummary: string;
  reflectionQuestions: string[];
  encouragementMessage: string;
}): AIAnalysisResult {
  
  // emotions 배열을 감정 객체 형태로 변환
  const emotions = openaiResult.emotions.slice(0, 3).map((emotion, index) => ({
    name: emotion,
    description: index === 0 ? openaiResult.emotionDescription : `${emotion}의 감정을 느끼고 계시는군요.`
  }));
  
  // 감정이 부족하면 기본 감정 추가
  if (emotions.length === 0) {
    emotions.push({
      name: "평온",
      description: "일상에서 느끼는 안정적인 감정 상태를 보이고 있습니다."
    });
  }
  
  if (emotions.length === 1) {
    emotions.push({
      name: "성찰적",
      description: "자신의 내면을 돌아보며 생각을 정리하고 있습니다."
    });
  }
  
  return {
    emotions: emotions,
    summary: openaiResult.behaviorSummary,
    reflection: openaiResult.reflectionQuestions[0] || "오늘 하루를 돌아보며 어떤 점이 가장 기억에 남나요?",
    reflectionQuestions: openaiResult.reflectionQuestions.length > 1 ? openaiResult.reflectionQuestions : undefined,
    encouragement: openaiResult.encouragementMessage,
  };
}

// ========================================
// 📝 기존 모킹 로직 (참고용으로 보관)
// ========================================

// AI 분석 결과를 모킹하는 함수 (현재는 사용하지 않음)
export const analyzeJournalLegacy = async (text: string): Promise<AIAnalysisResult> => {
  // 실제 애플리케이션에서는 이 부분이 OpenAI API와 통신하게 됩니다.
  console.log("Analyzing journal entry:", text.substring(0, 50) + "...");
  
  // API 호출을 시뮬레이션하기 위해 딜레이를 줍니다
  return new Promise((resolve) => {
    setTimeout(() => {
      // 텍스트에 기반한 간단한 감정 분석 로직
      let emotions = [];
      
      // 간단한 키워드 기반 분석 (실제 서비스에선 AI가 수행)
      if (text.includes("행복") || text.includes("좋았") || text.includes("기뻤")) {
        emotions.push({
          name: "행복",
          description: "긍정적인 순간을 경험하며 느끼는 만족감과 기쁨입니다."
        });
      }
      
      if (text.includes("우울") || text.includes("슬펐") || text.includes("아쉬웠")) {
        emotions.push({
          name: "슬픔",
          description: "상실이나 아쉬움에서 오는 감정으로, 마음이 무겁게 느껴집니다."
        });
      }
      
      if (text.includes("걱정") || text.includes("불안") || text.includes("두려")) {
        emotions.push({
          name: "불안",
          description: "미래에 대한 불확실성이나 위험에 대한 염려가 느껴집니다."
        });
      }
      
      if (text.includes("감사") || text.includes("고맙") || text.includes("고마운")) {
        emotions.push({
          name: "감사",
          description: "주변의 도움이나 상황에 대한 고마움을 느끼고 있습니다."
        });
      }
      
      if (text.includes("화") || text.includes("짜증") || text.includes("분노") || text.includes("화가")) {
        emotions.push({
          name: "분노",
          description: "상황이나 타인에 대한 강한 부정적 감정이 표출되고 있습니다."
        });
      }

      if (text.includes("혼란") || text.includes("복잡") || text.includes("모르겠")) {
        emotions.push({
          name: "혼란",
          description: "상황을 이해하거나 해석하는데 어려움을 느끼고 있습니다."
        });
      }
      
      // 기본 감정 추가 (입력에 명확한 감정이 없는 경우)
      if (emotions.length === 0) {
        emotions = [
          {
            name: "평온",
            description: "일상에서 느끼는 안정적인 감정 상태를 보이고 있습니다."
          },
          {
            name: "호기심",
            description: "주변 상황과 경험에 대한 관심과 궁금함이 느껴집니다."
          }
        ];
      }
      
      // 감정이 1개면 하나 더 추가
      if (emotions.length === 1) {
        const mainEmotion = emotions[0].name;
        if (["행복", "기쁨", "감사"].includes(mainEmotion)) {
          emotions.push({
            name: "만족",
            description: "현재 상황과 자신의 상태에 대한 긍정적인 평가가 느껴집니다."
          });
        } else if (["슬픔", "우울", "후회"].includes(mainEmotion)) {
          emotions.push({
            name: "성찰",
            description: "자신의 감정과 상황을 깊이 들여다보고 있습니다."
          });
        } else {
          emotions.push({
            name: "복합",
            description: "여러 감정이 혼합되어 있으며, 상황에 따라 다른 반응을 보이고 있습니다."
          });
        }
      }
      
      // 감정이 3개 이상이면 2개로 제한
      if (emotions.length > 2) {
        emotions = emotions.slice(0, 2);
      }
      
      const result: AIAnalysisResult = {
        emotions: emotions,
        summary: generateSummary(text),
        reflection: generateReflection(emotions),
        encouragement: generateEncouragement(emotions),
      };
      
      resolve(result);
    }, 2000); // 2초 딜레이
  });
};

// 텍스트에서 요약 생성 (레거시 - 참고용)
function generateSummary(text: string): string {
  // 실제로는 AI가 처리하지만, 여기서는 간단한 요약을 반환합니다
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  let summary = "";
  
  if (sentences.length > 3) {
    // 첫 문장과 마지막 문장으로 요약
    summary = sentences[0] + ". ";
    if (sentences.length > 1) {
      summary += "..." + sentences[sentences.length - 1] + ".";
    }
  } else {
    // 문장이 적으면 그대로 반환
    summary = text;
  }
  
  const commonActivities = [
    "오늘은 일을 마치고",
    "친구를 만나서 시간을 보냈고",
    "새로운 도전을 시작했으며",
    "휴식을 취하면서 생각을 정리했습니다",
    "책을 읽으며 시간을 보냈습니다",
    "운동을 하며 건강을 챙겼습니다"
  ];
  
  return summary.length > 100 ? summary : summary + " " + commonActivities[Math.floor(Math.random() * commonActivities.length)];
}

// 감정에 기반한 질문 생성 (레거시 - 참고용)
function generateReflection(emotions: { name: string; description: string }[]): string {
  const reflectionQuestions = {
    "행복": [
      "이 행복한 순간에서, 당신에게 가장 의미 있었던 부분은 무엇인가요?",
      "이런 행복을 더 자주 경험하려면 어떤 선택을 해야 할까요?"
    ],
    "슬픔": [
      "이 감정을 통해 당신이 정말 가치를 두는 것은 무엇인지 알 수 있나요?",
      "이 슬픔이 당신에게 어떤 가르침을 줄 수 있을까요?"
    ],
    "불안": [
      "불안 뒤에 숨겨진 당신의 진짜 걱정은 무엇인가요?",
      "이 상황에서 당신이 실제로 통제할 수 있는 것은 무엇인가요?"
    ],
    "감사": [
      "이 감사함을 더 자주 느끼기 위해 어떤 실천을 할 수 있을까요?",
      "감사함을 느끼는 순간, 당신의 가치관에 대해 무엇을 배우게 되나요?"
    ],
    "분노": [
      "이 감정 뒤에 있는 당신의 충족되지 않은 욕구나 기대는 무엇인가요?",
      "이 상황을 다른 관점에서 바라본다면 어떻게 보일까요?"
    ],
    "평온": [
      "이 평온한 상태를 유지하기 위해 당신이 하고 있는 것은 무엇인가요?",
      "일상에서 더 자주 이런 평온함을 느끼려면 어떻게 해야 할까요?"
    ],
    "혼란": [
      "이 혼란스러운 상황에서, 당신이 확실히 알고 있는 것은 무엇인가요?",
      "이 복잡한 상황을 단순화하는 방법이 있을까요?"
    ],
    "호기심": [
      "이 호기심이 당신을 어떤 새로운 경험으로 이끌 수 있을까요?",
      "더 깊이 탐색해보고 싶은 부분은 무엇인가요?"
    ],
    "만족": [
      "이 만족감이 당신의 어떤 가치와 연결되어 있나요?",
      "이런 만족스러운 순간들을 더 자주 만들려면 어떻게 해야 할까요?"
    ]
  };
  
  // 감정에 맞는 질문 선택
  for (const emotion of emotions) {
    const questions = reflectionQuestions[emotion.name as keyof typeof reflectionQuestions];
    if (questions) {
      return questions[Math.floor(Math.random() * questions.length)];
    }
  }
  
  // 기본 질문
  const defaultQuestions = [
    "오늘 경험한 일들 중에서, 당신에게 가장 의미 있었던 순간은 무엇이었나요?",
    "이 경험에서 자신에 대해 어떤 새로운 점을 발견했나요?",
    "다음에 비슷한 상황이 생긴다면, 어떻게 대응하고 싶나요?"
  ];
  
  return defaultQuestions[Math.floor(Math.random() * defaultQuestions.length)];
}

// 감정에 기반한 격려 메시지 생성 (레거시 - 참고용)
function generateEncouragement(emotions: { name: string; description: string }[]): string {
  const encouragements = {
    "행복": [
      "이 행복한 순간을 충분히 음미하세요. 당신이 만들어낸 이 기쁨이 내일의 에너지가 될 거예요.",
      "행복을 느끼는 당신의 마음이 정말 아름답습니다. 이런 순간들이 삶을 더욱 풍요롭게 만들어가고 있어요."
    ],
    "슬픔": [
      "슬픔도 당신이라는 사람의 깊이를 보여주는 소중한 감정입니다. 이 마음을 온전히 느끼는 것도 용기예요.",
      "지금의 슬픔이 당신을 더 따뜻하고 지혜로운 사람으로 만들어 갈 거예요. 충분히 슬퍼해도 괜찮아요."
    ],
    "불안": [
      "불안한 마음도 자연스러운 감정이에요. 이런 감정을 느끼는 자신을 있는 그대로 받아들여보세요.",
      "걱정되는 마음 뒤에는 소중한 것을 지키려는 당신의 마음이 있어요. 그 마음을 알아주세요."
    ],
    "감사": [
      "감사하는 마음을 가진 당신이 정말 특별해요. 이런 마음가짐이 더 많은 좋은 일들을 불러올 거예요.",
      "감사할 줄 아는 당신의 마음이 주변 사람들에게도 따뜻함을 전하고 있을 거예요."
    ],
    "분노": [
      "화가 나는 것도 당연해요. 이 감정을 통해 당신이 소중히 여기는 가치를 알 수 있어요.",
      "분노 뒤에 숨은 당신의 진심을 들여다보세요. 그 마음을 이해하고 보살펴주세요."
    ],
    "평온": [
      "평온한 마음을 유지하고 있는 당신이 대단해요. 이런 안정감이 일상의 소중한 힘이 되고 있어요.",
      "마음의 평화를 찾은 당신의 모습이 아름답습니다. 이런 순간들이 삶의 든든한 기반이 되어줄 거예요."
    ],
    "혼란": [
      "복잡한 상황 속에서도 자신을 돌아보는 당신이 정말 대단해요. 이 혼란도 성장의 과정이에요.",
      "혼란스러워하는 것도 괜찮아요. 이런 고민하는 시간들이 더 명확한 답을 찾게 해줄 거예요."
    ],
    "호기심": [
      "새로운 것에 대한 관심과 열린 마음이 정말 멋져요. 이런 호기심이 삶을 더욱 풍성하게 만들어갈 거예요.",
      "궁금해하고 탐구하는 당신의 마음이 앞으로도 많은 발견과 성장을 가져다줄 거예요."
    ],
    "만족": [
      "현재에 만족할 줄 아는 당신의 지혜가 정말 소중해요. 이런 마음가짐이 진정한 행복의 열쇠예요.",
      "만족스러워하는 당신의 모습이 보기 좋아요. 이런 긍정적인 에너지가 더 좋은 일들을 만들어낼 거예요."
    ]
  };
  
  // 감정에 맞는 격려 선택
  for (const emotion of emotions) {
    const messages = encouragements[emotion.name as keyof typeof encouragements];
    if (messages) {
      return messages[Math.floor(Math.random() * messages.length)];
    }
  }
  
  // 기본 격려 메시지
  const defaultMessages = [
    "오늘도 자신과 마주하며 성장하고 있는 당신이 정말 대단해요. 이런 기록 하나하나가 더 나은 내일을 만들어가고 있어요.",
    "일기를 쓰며 자신을 돌아보는 시간을 가진 것만으로도 충분히 의미 있어요. 당신의 이런 노력이 정말 소중합니다.",
    "매일매일 자신과 솔직하게 마주하는 당신의 용기에 박수를 보내요. 이런 성찰이 삶을 더욱 풍요롭게 만들어갈 거예요."
  ];
  
  return defaultMessages[Math.floor(Math.random() * defaultMessages.length)];
}
