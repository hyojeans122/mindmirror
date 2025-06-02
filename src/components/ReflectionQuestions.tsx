import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, MessageCircle, Lightbulb, Heart, Target, Save, Edit3 } from "lucide-react";
import { saveReflectionAnswer, getReflectionAnswers, ReflectionAnswer } from "../services/reflectionService";

interface ReflectionQuestion {
  question: string;
  category: 'growth' | 'understanding' | 'future' | 'gratitude';
}

interface ReflectionQuestionsProps {
  questions: string[];
  emotions: Array<{ name: string; description: string }>;
  aiAnalysisId?: string; // AI 분석 ID 추가
  className?: string;
}

const ReflectionQuestions = ({ questions, emotions, aiAnalysisId, className = "" }: ReflectionQuestionsProps) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [savedAnswers, setSavedAnswers] = useState<{ [key: number]: ReflectionAnswer }>({});
  const [savingStates, setSavingStates] = useState<{ [key: number]: boolean }>({});

  // 컴포넌트 마운트 시 기존 답변 불러오기
  useEffect(() => {
    if (aiAnalysisId) {
      loadExistingAnswers();
    }
  }, [aiAnalysisId]);

  // 기존 답변 불러오기 함수
  const loadExistingAnswers = async () => {
    if (!aiAnalysisId) return;
    
    try {
      const existingAnswers = await getReflectionAnswers(aiAnalysisId);
      const answersMap: { [key: number]: ReflectionAnswer } = {};
      const answersTextMap: { [key: number]: string } = {};
      const answeredSet = new Set<number>();

      existingAnswers.forEach(answer => {
        answersMap[answer.question_index] = answer;
        if (answer.answer_text) {
          answersTextMap[answer.question_index] = answer.answer_text;
          answeredSet.add(answer.question_index);
        }
      });

      setSavedAnswers(answersMap);
      setAnswers(answersTextMap);
      setAnsweredQuestions(answeredSet);
    } catch (error) {
      console.error('기존 답변 불러오기 실패:', error);
    }
  };

  // 질문을 카테고리별로 분류
  const categorizeQuestions = (questions: string[]): ReflectionQuestion[] => {
    return questions.map((question, index) => {
      let category: ReflectionQuestion['category'] = 'understanding';
      
      // 키워드 기반 카테고리 분류
      if (question.includes('성장') || question.includes('배우') || question.includes('발전') || question.includes('개선')) {
        category = 'growth';
      } else if (question.includes('미래') || question.includes('내일') || question.includes('앞으로') || question.includes('계획')) {
        category = 'future';
      } else if (question.includes('감사') || question.includes('고마') || question.includes('소중')) {
        category = 'gratitude';
      }
      
      return { question, category };
    });
  };

  const getCategoryIcon = (category: ReflectionQuestion['category']) => {
    switch (category) {
      case 'growth':
        return <Target className="w-4 h-4" />;
      case 'understanding':
        return <MessageCircle className="w-4 h-4" />;
      case 'future':
        return <Lightbulb className="w-4 h-4" />;
      case 'gratitude':
        return <Heart className="w-4 h-4" />;
    }
  };

  const getCategoryLabel = (category: ReflectionQuestion['category']) => {
    switch (category) {
      case 'growth':
        return '성장';
      case 'understanding':
        return '이해';
      case 'future':
        return '미래';
      case 'gratitude':
        return '감사';
    }
  };

  const getCategoryColor = (category: ReflectionQuestion['category']) => {
    switch (category) {
      case 'growth':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'understanding':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'future':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'gratitude':
        return 'bg-pink-100 text-pink-800 border-pink-200';
    }
  };

  const categorizedQuestions = categorizeQuestions(questions);

  const handleQuestionClick = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  // 답변 텍스트 변경 핸들러
  const handleAnswerChange = (index: number, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [index]: value
    }));
  };

  // 답변 저장 함수
  const saveAnswer = async (index: number) => {
    if (!aiAnalysisId || !answers[index]?.trim()) return;

    setSavingStates(prev => ({ ...prev, [index]: true }));

    try {
      const question = categorizedQuestions[index];
      const savedAnswer = await saveReflectionAnswer(
        aiAnalysisId,
        index,
        question.question,
        answers[index].trim(),
        question.category
      );

      if (savedAnswer) {
        setSavedAnswers(prev => ({ ...prev, [index]: savedAnswer }));
        setAnsweredQuestions(prev => new Set([...prev, index]));
      }
    } catch (error) {
      console.error('답변 저장 실패:', error);
    } finally {
      setSavingStates(prev => ({ ...prev, [index]: false }));
    }
  };

  // 기존 답변 수정 모드 토글
  const toggleEditMode = (index: number) => {
    if (answeredQuestions.has(index)) {
      // 수정 모드: 답변됨 상태 해제
      setAnsweredQuestions(prev => {
        const newSet = new Set(prev);
        newSet.delete(index);
        return newSet;
      });
    }
  };

  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <Card className={`border-mindmirror-light-blue ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-mindmirror-blue" />
          성찰을 위한 질문들
          <Badge variant="secondary" className="ml-auto">
            {answeredQuestions.size}/{questions.length} 답변됨
          </Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          오늘의 감정과 경험을 바탕으로 생성된 질문들입니다. 각 질문을 클릭해서 깊이 생각해보세요.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {categorizedQuestions.map((item, index) => (
          <div key={index} className="border rounded-lg overflow-hidden">
            <button
              onClick={() => handleQuestionClick(index)}
              className="w-full p-4 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
            >
              <div className="flex items-start gap-3 flex-1">
                <div className="flex items-center gap-2 mt-1">
                  {getCategoryIcon(item.category)}
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getCategoryColor(item.category)}`}
                  >
                    {getCategoryLabel(item.category)}
                  </Badge>
                </div>
                <p className="text-sm font-medium leading-relaxed flex-1">
                  {item.question}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                {answeredQuestions.has(index) && (
                  <Badge variant="default" className="bg-green-100 text-green-800 text-xs">
                    ✓ 답변됨
                  </Badge>
                )}
                {expandedIndex === index ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </div>
            </button>
            
            {expandedIndex === index && (
              <div className="px-4 pb-4 bg-gray-50 border-t">
                <div className="pt-3 space-y-3">
                  <div className="text-xs text-gray-600">
                    <p className="font-medium mb-2">💭 생각해볼 포인트:</p>
                    <ul className="space-y-1 ml-4">
                      {item.category === 'growth' && (
                        <>
                          <li>• 오늘의 경험에서 배운 점은 무엇인가요?</li>
                          <li>• 앞으로 어떻게 발전시킬 수 있을까요?</li>
                        </>
                      )}
                      {item.category === 'understanding' && (
                        <>
                          <li>• 이 감정이 생긴 구체적인 이유는 무엇인가요?</li>
                          <li>• 비슷한 상황에서 어떻게 반응했었나요?</li>
                        </>
                      )}
                      {item.category === 'future' && (
                        <>
                          <li>• 내일은 어떻게 다르게 행동하고 싶나요?</li>
                          <li>• 장기적으로 어떤 변화를 원하시나요?</li>
                        </>
                      )}
                      {item.category === 'gratitude' && (
                        <>
                          <li>• 오늘 감사했던 작은 순간들은 무엇인가요?</li>
                          <li>• 이런 감사함을 더 자주 느끼려면?</li>
                        </>
                      )}
                    </ul>
                  </div>

                  {/* 답변 입력 영역 */}
                  {aiAnalysisId && (
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">
                          💬 나의 답변:
                        </label>
                        <Textarea
                          value={answers[index] || ''}
                          onChange={(e) => handleAnswerChange(index, e.target.value)}
                          placeholder="이 질문에 대한 당신의 생각을 자유롭게 적어보세요..."
                          className="min-h-[100px] resize-none"
                          disabled={answeredQuestions.has(index)}
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        {!answeredQuestions.has(index) ? (
                          <Button
                            size="sm"
                            onClick={() => saveAnswer(index)}
                            disabled={!answers[index]?.trim() || savingStates[index]}
                            className="text-xs"
                          >
                            <Save className="w-3 h-3 mr-1" />
                            {savingStates[index] ? '저장 중...' : '답변 저장'}
                          </Button>
                        ) : (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleEditMode(index)}
                              className="text-xs"
                            >
                              <Edit3 className="w-3 h-3 mr-1" />
                              수정하기
                            </Button>
                            <Badge variant="default" className="bg-green-100 text-green-800 text-xs px-2 py-1">
                              ✓ 저장됨
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        
        {answeredQuestions.size === questions.length && questions.length > 0 && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg text-center">
            <p className="text-sm font-medium text-green-800 mb-1">
              🎉 모든 질문에 답변하셨네요!
            </p>
            <p className="text-xs text-green-600">
              자신을 깊이 돌아보는 시간을 가져주셔서 감사합니다. 이런 성찰이 더 나은 내일을 만들어갈 거예요.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReflectionQuestions; 