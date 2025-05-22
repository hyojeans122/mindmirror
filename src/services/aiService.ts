
import { AIAnalysisResult } from "@/components/AIAnalysis";

// AI 분석 결과를 모킹하는 함수
export const analyzeJournal = async (text: string): Promise<AIAnalysisResult> => {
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

// 텍스트에서 요약 생성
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

// 감정에 기반한 질문 생성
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

// 감정에 기반한 격려 메시지 생성
function generateEncouragement(emotions: { name: string; description: string }[]): string {
  const encouragements = {
    "행복": [
      "이 행복한 순간들을 기억하고, 어려울 때 이 기억이 당신에게 힘이 될 거예요.",
      "당신의 기쁨이 느껴져요. 이런 순간들이 당신의 삶에 더 많아지길 바랍니다."
    ],
    "슬픔": [
      "슬픔도 우리 삶의 일부예요. 이 감정을 느끼는 것은 당신이 진실되게 살고 있다는 증거입니다.",
      "지금 느끼는 슬픔은 언젠가 지나갈 거예요. 그 과정에서 당신은 더 강해질 거예요."
    ],
    "불안": [
      "불안함 속에서도 한 걸음씩 나아가는 당신의 용기가 대단해요.",
      "이 불안한 감정도 당신을 보호하려는 마음의 신호일 수 있어요. 그 메시지에 귀 기울여보세요."
    ],
    "감사": [
      "감사함을 느낄 줄 아는 당신의 마음이 아름답습니다.",
      "감사하는 마음은 더 많은 감사할 일들을 당신의 삶에 불러올 거예요."
    ],
    "분노": [
      "화가 난다는 것은 당신에게 중요한 가치가 있다는 증거예요. 그 에너지를 긍정적인 방향으로 활용해보세요.",
      "당신의 감정은 모두 타당해요. 그 감정을 알아차리고 이해하는 것이 첫 단계입니다."
    ],
    "평온": [
      "이 평온함을 만끽하세요. 당신은 이 순간을 충분히 누릴 자격이 있어요.",
      "평온함 속에서 당신만의 내면의 목소리를 더 선명하게 들을 수 있을 거예요."
    ],
    "혼란": [
      "혼란스러운 시기는 성장의 시작점일 수 있어요. 이 과정을 통해 새로운 깨달음을 얻게 될 거예요.",
      "때로는 모든 답을 알지 못해도 괜찮아요. 하루하루 한 걸음씩 나아가는 것으로 충분합니다."
    ],
    "호기심": [
      "당신의 호기심이 새로운 가능성의 문을 열어줄 거예요. 그 호기심을 따라가 보세요.",
      "질문을 두려워하지 않는 당신의 태도가 풍요로운 경험으로 이어질 거예요."
    ],
    "만족": [
      "지금 이 순간에 만족할 줄 아는 당신의 모습이 아름답습니다.",
      "작은 것에도 만족할 줄 아는 마음이 행복의 비결일지도 모르겠어요."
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
  const defaultEncouragements = [
    "오늘 하루도 잘 마무리했네요. 당신의 노력과 성장을 응원합니다.",
    "자신의 감정을 마주하는 용기 있는 모습이 멋져요. 내일도 당신을 응원합니다.",
    "지금 이 순간의 당신도 충분히 가치 있고 소중한 사람이에요."
  ];
  
  return defaultEncouragements[Math.floor(Math.random() * defaultEncouragements.length)];
}
