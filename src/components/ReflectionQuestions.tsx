import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, MessageCircle, Lightbulb, Heart, Target, Save, Edit3 } from "lucide-react";
import { saveReflectionAnswer, getReflectionAnswers, ReflectionAnswer } from "../services/reflectionService";

// MindMirror 성찰 질문 컴포넌트 - 가독성과 가로 확장성 최적화
// Difficulty: Mid
// Learning Keywords: Interactive Components, State Management, Mobile Optimization, Accessibility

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
    <div className={`w-full ${className} max-md:w-screen`}>
      {/* 헤더 - 가로 확장 최대화 */}
      <div className="mb-6 max-md:mb-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3 max-md:gap-2 max-md:mb-2">
          <h3 className="text-lg font-medium text-slate-700 max-md:text-base">
            성찰을 위한 질문들
          </h3>
          <Badge variant="secondary" className="self-start md:self-center text-xs bg-slate-100 text-slate-600">
            {answeredQuestions.size}/{questions.length} 답변됨
          </Badge>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed max-md:text-xs">
          오늘의 감정과 경험을 바탕으로 생성된 질문들입니다. 각 질문을 클릭해서 깊이 생각해보세요.
        </p>
      </div>

      {/* 질문 목록 - 박스 제거하고 단순한 구분선으로 변경 */}
      <div className="space-y-0">
        {categorizedQuestions.map((item, index) => (
          <div key={index} className="border-b border-slate-200 py-4">
            <button
              onClick={() => handleQuestionClick(index)}
              className="w-full text-left hover:bg-slate-50 transition-colors flex items-center justify-between px-2 py-2 -mx-2 rounded max-md:px-3 max-md:-mx-3 max-md:hover:bg-transparent"
            >
              <div className="flex items-start gap-3 flex-1 max-md:gap-2">
                <Badge 
                  variant="outline" 
                  className="text-xs bg-slate-50 text-slate-600 border-slate-300 mt-1 max-md:text-xs"
                >
                  {getCategoryLabel(item.category)}
                </Badge>
                <p className="text-sm font-medium leading-relaxed flex-1 pr-2 text-slate-800 max-md:text-xs max-md:pr-1">
                  {item.question}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-2 flex-shrink-0 max-md:gap-1 max-md:ml-1">
                {answeredQuestions.has(index) && (
                  <span className="text-xs text-slate-500 hidden md:inline">✓</span>
                )}
                {expandedIndex === index ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 max-md:w-3 max-md:h-3" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 max-md:w-3 max-md:h-3" />
                )}
              </div>
            </button>
            
            {expandedIndex === index && (
              <div className="mt-4 pl-0 max-md:mt-3">
                <div className="space-y-4 max-md:space-y-3">
                  {/* 생각해볼 포인트 - 단순화 */}
                  <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded max-md:p-2 max-md:mx-3">
                    <p className="font-medium mb-2 max-md:mb-1">💭 생각해볼 포인트:</p>
                    <ul className="space-y-1 ml-4 max-md:ml-2">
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

                  {/* 답변 입력 영역 - 단순화 */}
                  {aiAnalysisId && (
                    <div className="space-y-3 max-md:space-y-2 max-md:mx-3">
                      <div>
                        <label className="text-sm font-medium text-slate-700 mb-2 block max-md:text-xs max-md:mb-1">
                          💬 나의 답변:
                        </label>
                        <Textarea
                          value={answers[index] || ''}
                          onChange={(e) => handleAnswerChange(index, e.target.value)}
                          placeholder="이 질문에 대한 당신의 생각을 자유롭게 적어보세요..."
                          className="min-h-[100px] resize-none w-full border-slate-200 focus:border-mindmirror-primary text-sm p-3 max-md:min-h-[80px] max-md:text-xs max-md:p-2"
                          disabled={answeredQuestions.has(index)}
                        />
                      </div>
                      
                      <div className="flex flex-col md:flex-row gap-2 max-md:gap-1">
                        {!answeredQuestions.has(index) ? (
                          <Button
                            size="sm"
                            onClick={() => saveAnswer(index)}
                            disabled={!answers[index]?.trim() || savingStates[index]}
                            className="text-xs w-full md:w-auto py-2 bg-mindmirror-primary hover:bg-mindmirror-accent text-white max-md:py-1"
                          >
                            {savingStates[index] ? '저장 중...' : '답변 저장'}
                          </Button>
                        ) : (
                          <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto max-md:gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => toggleEditMode(index)}
                              className="text-xs w-full md:w-auto py-2 border-slate-300 text-slate-600 hover:bg-slate-50 max-md:py-1"
                            >
                              수정하기
                            </Button>
                            <span className="text-xs text-slate-500 py-2 px-3 self-start md:self-center">
                              ✓ 저장됨
                            </span>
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
        
        {/* 완료 메시지 - 단순화 */}
        {answeredQuestions.size === questions.length && questions.length > 0 && (
          <div className="mt-6 p-4 text-center border-t border-slate-200 max-md:mt-4 max-md:p-3 max-md:mx-3">
            <p className="text-sm font-medium text-slate-700 mb-1 max-md:text-xs">
              🎉 모든 질문에 답변하셨네요!
            </p>
            <p className="text-xs text-slate-600">
              자신을 깊이 돌아보는 시간을 가져주셔서 감사합니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReflectionQuestions; 