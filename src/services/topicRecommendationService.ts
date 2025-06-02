// 일기 주제 추천 서비스
// 사용자가 무엇을 써야 할지 모를 때 도움을 주는 추천 시스템
// Difficulty: Easy
// Learning Keywords: Content Recommendation, User Engagement, Creative Writing Prompts

// 기본 추천 주제들 (카테고리별)
const topicCategories = {
  self_reflection: {
    name: "자기 성찰",
    topics: [
      "요즘 나한테 너무 가혹하게 대했던 부분이 있다면?",
      "스스로를 잘 돌보고 있다고 느끼는 날은 어떤 날이었지?",
      "누구도 몰랐지만, 스스로 자랑스러웠던 순간은 언제였어?",
      "지금 내가 나한테 해주고 싶은 한 마디는?",
      "최근에 내가 성장했다고 느꼈던 순간은?",
      "과거의 나에게 해주고 싶은 조언이 있다면?",
      "내가 가장 행복했던 순간은 언제였고, 그때 어떤 기분이었지?",
      "요즘 내 마음 속에서 가장 큰 부분을 차지하고 있는 것은?"
    ]
  },
  emotions: {
    name: "감정 탐색",
    topics: [
      "오늘 나를 가장 많이 웃게 만든 것은 무엇이었지?",
      "마지막으로 울었던 이유는 무엇이었고, 지금은 어떤 기분이야?",
      "요즘 가장 자주 느끼는 감정은 무엇이고, 왜 그럴까?",
      "누군가에게 고마움을 느꼈던 최근의 순간은?",
      "내가 화가 났을 때 나를 진정시키는 방법은?",
      "두려움을 느끼는 순간, 나는 어떻게 그것을 극복하려고 해?",
      "설렘을 느꼈던 가장 최근 기억은?",
      "마음이 편안해지는 순간들을 떠올려보면?"
    ]
  },
  relationships: {
    name: "관계와 소통",
    topics: [
      "최근에 누군가와 나눈 의미있는 대화가 있었다면?",
      "내가 누군가에게 도움을 받았던 순간을 기억해보자",
      "누군가를 위해 내가 했던 작은 친절한 행동은?",
      "가족이나 친구와의 관계에서 감사했던 순간은?",
      "누군가와의 갈등을 해결했던 경험이 있다면?",
      "내가 좋아하는 사람들의 공통점은 무엇일까?",
      "누군가에게 전하지 못한 고마운 마음이 있다면?",
      "혼자 있을 때와 사람들과 함께 있을 때, 어떤 기분의 차이가 있을까?"
    ]
  },
  daily_life: {
    name: "일상 속 발견",
    topics: [
      "오늘 하루 중 가장 기억에 남는 순간은?",
      "평범해 보이지만 특별했던 오늘의 작은 순간들",
      "오늘 새롭게 배운 것이나 깨달은 것이 있다면?",
      "오늘 마주쳤던 아름다운 것들 (풍경, 소리, 냄새 등)",
      "오늘 했던 일 중에서 가장 뿌듯했던 것은?",
      "평소와 다르게 해본 것이 있다면 어떤 기분이었어?",
      "오늘 먹은 음식 중에 기억에 남는 것과 그 이유는?",
      "오늘 날씨는 내 기분에 어떤 영향을 주었을까?"
    ]
  },
  future_dreams: {
    name: "꿈과 계획",
    topics: [
      "한 달 후의 나는 어떤 모습이길 바라?",
      "내가 꼭 해보고 싶은 것들 중 하나를 골라보자",
      "나만의 작은 목표를 하나 세워본다면?",
      "내일 하루를 완벽하게 보낼 수 있다면 어떻게 보내고 싶어?",
      "10년 후의 나에게 편지를 쓴다면 무엇을 말하고 싶어?",
      "내가 영감을 받는 사람이나 일들은 무엇이 있을까?",
      "새로운 것을 배우고 싶다면 무엇을 배우고 싶어?",
      "내가 세상에 남기고 싶은 긍정적인 영향은 무엇일까?"
    ]
  }
};

// 시간대별 추천 주제 (선택적)
const timeBasedTopics = {
  morning: [
    "오늘 아침 일어났을 때의 첫 느낌은?",
    "오늘 하루에 대한 기대나 목표가 있다면?",
    "어젯밤 꾼 꿈이 기억난다면 어떤 꿈이었어?"
  ],
  afternoon: [
    "오전에 있었던 일 중 기억에 남는 것은?",
    "점심시간을 어떻게 보냈고, 어떤 기분이었어?",
    "오후에 집중하고 싶은 일이나 마음가짐이 있다면?"
  ],
  evening: [
    "오늘 하루를 한 문장으로 요약한다면?",
    "오늘 가장 의미있었던 순간은 언제였어?",
    "내일을 위해 오늘 정리하고 싶은 생각이나 감정은?"
  ]
};

// 계절별 추천 주제 (선택적)
const seasonalTopics = {
  spring: [
    "봄이 되면서 새롭게 시작하고 싶은 것이 있다면?",
    "꽃이 피는 이 계절에 내 마음도 어떻게 변화하고 있을까?"
  ],
  summer: [
    "여름의 뜨거운 에너지가 나에게 어떤 영향을 주고 있을까?",
    "올 여름에 꼭 해보고 싶은 특별한 경험이 있다면?"
  ],
  autumn: [
    "가을이 되면서 놓아주고 싶은 것들이 있다면?",
    "올 한 해를 돌아보며 가장 감사한 것은?"
  ],
  winter: [
    "겨울의 조용함 속에서 내 마음은 어떤 상태일까?",
    "올해를 마무리하며 내년에 대한 바람이 있다면?"
  ]
};

/**
 * 랜덤 주제 추천 함수
 */
export function getRandomTopic(): string {
  const allCategories = Object.values(topicCategories);
  const randomCategory = allCategories[Math.floor(Math.random() * allCategories.length)];
  const randomTopic = randomCategory.topics[Math.floor(Math.random() * randomCategory.topics.length)];
  return randomTopic;
}

/**
 * 카테고리별 주제 추천 함수
 */
export function getTopicByCategory(categoryKey: keyof typeof topicCategories): string {
  const category = topicCategories[categoryKey];
  if (!category) {
    return getRandomTopic();
  }
  const randomTopic = category.topics[Math.floor(Math.random() * category.topics.length)];
  return randomTopic;
}

/**
 * 여러 주제를 한번에 추천하는 함수 (사용자가 선택할 수 있도록)
 */
export function getMultipleTopics(count: number = 3): Array<{topic: string, category: string}> {
  const allCategories = Object.entries(topicCategories);
  const selectedTopics: Array<{topic: string, category: string}> = [];
  
  for (let i = 0; i < count; i++) {
    const randomCategoryEntry = allCategories[Math.floor(Math.random() * allCategories.length)];
    const [categoryKey, categoryData] = randomCategoryEntry;
    const randomTopic = categoryData.topics[Math.floor(Math.random() * categoryData.topics.length)];
    
    selectedTopics.push({
      topic: randomTopic,
      category: categoryData.name
    });
  }
  
  return selectedTopics;
}

/**
 * 시간대별 주제 추천 함수
 */
export function getTimeBasedTopic(): string {
  const hour = new Date().getHours();
  
  let timeTopics: string[];
  if (hour >= 6 && hour < 12) {
    timeTopics = timeBasedTopics.morning;
  } else if (hour >= 12 && hour < 18) {
    timeTopics = timeBasedTopics.afternoon;
  } else {
    timeTopics = timeBasedTopics.evening;
  }
  
  const randomTopic = timeTopics[Math.floor(Math.random() * timeTopics.length)];
  return randomTopic;
}

/**
 * 모든 카테고리 정보 반환
 */
export function getAllCategories() {
  return Object.entries(topicCategories).map(([key, data]) => ({
    key,
    name: data.name,
    topicCount: data.topics.length
  }));
} 