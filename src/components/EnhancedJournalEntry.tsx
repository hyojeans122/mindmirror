import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Heart, Brain, Clock, TrendingUp, Lightbulb, Star, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, checkTodayDiaryExists } from '@/services/diary';
import { useAuth } from "@/contexts/AuthContext";

// 향상된 일기 작성 컴포넌트 - 사용자 행동 유도 전략 적용
// UX 전략: 단계별 가이드, 감정적 연결, 진행 상황 표시, 개인화된 메시지
// Difficulty: Mid
// Learning Keywords: User Engagement, Progressive Disclosure, Emotional Design, Behavioral Psychology

interface EnhancedJournalEntryProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

const EnhancedJournalEntry = ({ onAnalyze, isLoading }: EnhancedJournalEntryProps) => {
  const [text, setText] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [showMotivation, setShowMotivation] = useState(false);
  const [todayDiaryExists, setTodayDiaryExists] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([false, false, false, false]);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const { user } = useAuth();

  // 단계별 가이드 메시지
  const steps = [
    {
      title: "🌅 오늘의 시작",
      description: "오늘 아침에 일어났을 때 기분은 어땠나요?",
      placeholder: "예: 오늘 아침에 일어나니 햇살이 좋아서 기분이 좋았어요...",
      minLength: 30,
      emoji: "🌅"
    },
    {
      title: "📝 하루의 이야기", 
      description: "오늘 있었던 특별한 일이나 기억에 남는 순간을 적어보세요.",
      placeholder: "예: 점심시간에 동료와 나눈 대화가 인상깊었어요. 새로운 프로젝트에 대해...",
      minLength: 80,
      emoji: "📝"
    },
    {
      title: "💭 감정과 생각",
      description: "오늘 느꼈던 감정들과 그때의 생각을 솔직하게 표현해보세요.",
      placeholder: "예: 처음엔 걱정이 많았지만, 차근차근 해결해나가면서 자신감이 생겼어요...",
      minLength: 120,
      emoji: "💭"
    },
    {
      title: "🌟 마무리와 내일",
      description: "오늘을 돌아보며 느낀 점과 내일에 대한 기대를 적어보세요.",
      placeholder: "예: 오늘 하루도 나름대로 의미있었고, 내일은 더 좋은 하루가 되길 바라요...",
      minLength: 150,
      emoji: "🌟"
    }
  ];

  // 동기부여 메시지들
  const motivationMessages = [
    "✨ 훌륭해요! 자신의 감정을 기록하는 것은 정말 소중한 일이에요.",
    "🎯 계속 써보세요! 당신의 이야기가 점점 더 풍성해지고 있어요.",
    "💪 대단해요! 이렇게 솔직하게 표현하는 것이 성장의 첫걸음이에요.",
    "🌈 멋져요! 당신만의 특별한 하루가 기록되고 있어요.",
    "🚀 거의 다 왔어요! AI가 당신의 감정을 분석할 준비가 되었어요."
  ];

  // 텍스트 길이에 따른 진행률 계산
  const getProgress = () => {
    const currentStepData = steps[currentStep];
    if (!currentStepData) return 100;
    
    const progress = Math.min((text.length / currentStepData.minLength) * 100, 100);
    return progress;
  };

  // 전체 진행률 계산
  const getOverallProgress = () => {
    const totalSteps = steps.length;
    const completedCount = completedSteps.filter(Boolean).length;
    const currentProgress = getProgress();
    
    return ((completedCount * 100) + currentProgress) / totalSteps;
  };

  // 단계 완료 체크
  useEffect(() => {
    const progress = getProgress();
    
    if (progress >= 100 && !completedSteps[currentStep]) {
      const newCompletedSteps = [...completedSteps];
      newCompletedSteps[currentStep] = true;
      setCompletedSteps(newCompletedSteps);
      
      setShowMotivation(true);
      setTimeout(() => setShowMotivation(false), 3000);
      
      // 다음 단계로 자동 진행
      if (currentStep < steps.length - 1) {
        setTimeout(() => {
          setCurrentStep(prev => prev + 1);
        }, 1500);
      }
    }
  }, [text, currentStep, completedSteps]);

  // AI 분석 가능 여부
  const canAnalyze = text.length >= 150 && completedSteps.filter(Boolean).length >= 2;

  // 일기 저장 함수
  const handleSaveDiary = async () => {
    if (text.trim().length < 50) {
      toast({
        title: "조금 더 작성해주세요",
        description: "최소 50자 이상 작성해주세요.",
        variant: "destructive",
      });
      return false;
    }

    if (todayDiaryExists) {
      toast({
        title: "이미 오늘 일기를 작성하셨습니다",
        description: "하루에 하나의 일기만 작성할 수 있습니다.",
        variant: "destructive",
      });
      return false;
    }

    setIsSaving(true);
    try {
      const diaryData = {
        title: `${new Date().toLocaleDateString('ko-KR')} 일기`,
        content: text.trim(),
        entry_date: getTodayDateString(),
      };

      await createDiary(diaryData);
      
      toast({
        title: "일기가 저장되었습니다! 🎉",
        description: "AI 분석을 요청하시겠어요?",
      });

      // 임시 저장 데이터 정리 (새로운 키와 이전 키 모두)
      const today = getTodayDateString();
      const draftKey = `journal_draft_${today}`;
      localStorage.removeItem(draftKey);
      localStorage.removeItem("journalDraft"); // 이전 키도 정리
      
      setTodayDiaryExists(true);
      return true;
    } catch (error) {
      console.error('일기 저장 오류:', error);
      toast({
        title: "일기 저장에 실패했습니다",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // AI 분석 요청 함수
  const handleAnalyze = async () => {
    if (!canAnalyze) {
      toast({
        title: "조금 더 작성해주세요",
        description: "AI 분석을 위해 더 자세히 작성해주세요. 최소 2단계 이상 완료해야 합니다.",
        variant: "destructive",
      });
      return;
    }

    if (!todayDiaryExists) {
      const saved = await handleSaveDiary();
      if (!saved) return;
    }
    
    onAnalyze(text);
  };

  // 임시 저장 함수
  const handleTempSave = () => {
    localStorage.setItem("journalDraft", text);
    toast({
      title: "임시 저장되었습니다 💾",
      description: "작성 중인 내용이 안전하게 보관되었어요.",
    });
  };

  // 디바운스 기반 자동 저장 함수
  const autoSave = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    autoSaveTimerRef.current = window.setTimeout(() => {
      if (text.trim().length > 0) {
        try {
          const today = getTodayDateString();
          const draftKey = `journal_draft_${today}`;
          const draftData = {
            content: text,
            currentStep,
            completedSteps,
            timestamp: new Date().toISOString(),
          };
          localStorage.setItem(draftKey, JSON.stringify(draftData));
          
          // 자동 저장 완료 알림 (조용한 알림)
          toast({
            title: "자동 저장됨 💾",
            description: "작성 중인 내용이 자동으로 저장되었습니다.",
            duration: 2000,
          });
        } catch (error) {
          console.error('자동 저장 실패:', error);
        }
      }
    }, 2500); // 2.5초 후 자동 저장
  };

  // 텍스트 변경 시 자동 저장 트리거
  useEffect(() => {
    if (text.length > 0) {
      autoSave();
    }
    
    // 컴포넌트 언마운트 시 타이머 정리
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [text]);

  // 초기화 및 저장된 데이터 복원
  useEffect(() => {
    const checkTodayDiary = async () => {
      try {
        const exists = await checkTodayDiaryExists();
        setTodayDiaryExists(exists);
      } catch (error) {
        console.error('오늘 일기 확인 오류:', error);
      }
    };

    checkTodayDiary();

    // 저장된 일기 초안 복원 (새로운 데이터 구조 지원)
    try {
      const today = getTodayDateString();
      const draftKey = `journal_draft_${today}`;
      const savedDraft = localStorage.getItem(draftKey);
      
      if (savedDraft) {
        try {
          const draftData = JSON.parse(savedDraft);
          if (draftData.content) {
            setText(draftData.content);
            if (draftData.currentStep !== undefined) {
              setCurrentStep(draftData.currentStep);
            }
            if (draftData.completedSteps) {
              setCompletedSteps(draftData.completedSteps);
            }
            
            toast({
              title: "저장된 초안을 복원했습니다 📝",
              description: "이전에 작성하던 내용을 불러왔어요.",
              duration: 3000,
            });
          }
        } catch (parseError) {
          // 이전 형식의 데이터인 경우 (단순 문자열)
          setText(savedDraft);
        }
      } else {
        // 이전 키로 저장된 데이터 확인 (하위 호환성)
        const oldSavedEntry = localStorage.getItem("journalDraft");
        if (oldSavedEntry) {
          setText(oldSavedEntry);
          // 이전 데이터를 새로운 형식으로 마이그레이션
          localStorage.removeItem("journalDraft");
        }
      }
    } catch (error) {
      console.error('저장된 초안 복원 실패:', error);
    }

    if (textareaRef.current) {
      textareaRef.current.focus();
    }

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);

  const currentStepData = steps[currentStep];
  const progress = getProgress();
  const overallProgress = getOverallProgress();

  if (todayDiaryExists) {
    return (
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="text-yellow-600">
              <Clock className="h-12 w-12 mx-auto mb-2" />
              <h3 className="text-lg font-semibold">오늘 일기를 이미 작성하셨습니다</h3>
              <p className="text-sm mt-2">
                하루에 하나의 일기만 작성할 수 있습니다.<br />
                작성된 일기는 캘린더에서 확인하실 수 있습니다.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 환영 메시지 */}
      <Card className="bg-gradient-to-r from-mindmirror-light-blue/20 to-mindmirror-beige border-mindmirror-light-blue/30">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-mindmirror-navy">
                <Heart className="h-5 w-5 text-red-400" />
                {user ? `${user.email?.split('@')[0]}님의 오늘` : "오늘의 일기"}
              </CardTitle>
              <CardDescription className="mt-1">
                하루를 돌아보며 감정을 기록하고 AI의 따뜻한 분석을 받아보세요
              </CardDescription>
            </div>
            <div className="text-right">
              <Badge variant="secondary" className="bg-mindmirror-navy/10 text-mindmirror-navy">
                {new Date().toLocaleDateString('ko-KR', { 
                  month: 'long', 
                  day: 'numeric',
                  weekday: 'short'
                })}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 전체 진행률 */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-medium text-green-800">전체 진행률</h3>
              <span className="text-sm font-bold text-green-700">
                {Math.round(overallProgress)}%
              </span>
            </div>
            <Progress value={overallProgress} className="h-3" />
            <div className="flex justify-between text-xs">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-1">
                  {completedSteps[index] ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                  )}
                  <span className={completedSteps[index] ? "text-green-600" : "text-gray-500"}>
                    {step.emoji}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 단계별 가이드 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              {currentStepData.title}
            </CardTitle>
            <Badge variant="outline">
              {currentStep + 1} / {steps.length}
            </Badge>
          </div>
          <CardDescription>
            {currentStepData.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* 현재 단계 진행률 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">현재 단계 진행률</span>
              <span className="font-medium text-mindmirror-navy">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress 
              value={progress} 
              className="h-2"
            />
            <p className="text-xs text-gray-500">
              {currentStepData.minLength - text.length > 0 
                ? `${currentStepData.minLength - text.length}자 더 작성하면 이 단계를 완료할 수 있어요`
                : "✅ 이 단계를 완료했어요! 다음 단계로 진행됩니다"
              }
            </p>
          </div>

          {/* 동기부여 메시지 */}
          {showMotivation && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 animate-fade-in">
              <p className="text-sm text-green-700 font-medium">
                {motivationMessages[currentStep]}
              </p>
            </div>
          )}

          {/* 일기 작성 영역 */}
          <div className="space-y-3">
            <Textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={currentStepData.placeholder}
              className="min-h-[250px] resize-none border-mindmirror-light-blue/30 focus:border-mindmirror-blue"
              disabled={isLoading || isSaving}
            />
            
            {/* 작성 통계 */}
            <div className="flex justify-between text-xs text-gray-500">
              <span>{text.length}자 작성됨</span>
              <span>
                {text.split(' ').filter(word => word.length > 0).length}개 단어
              </span>
            </div>
          </div>

          {/* 액션 버튼들 */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleAnalyze}
              disabled={!canAnalyze || isLoading || isSaving}
              className="flex-1 bg-mindmirror-blue hover:bg-mindmirror-navy"
            >
              {isLoading ? (
                <>
                  <Brain className="mr-2 h-4 w-4 animate-pulse" />
                  AI가 분석 중...
                </>
              ) : isSaving ? (
                <>
                  <Clock className="mr-2 h-4 w-4 animate-spin" />
                  저장 중...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI 감정 분석 받기
                  {canAnalyze && <Star className="ml-2 h-4 w-4 text-yellow-400" />}
                </>
              )}
            </Button>
            
            {text.length > 0 && (
              <Button
                variant="outline"
                onClick={handleTempSave}
                className="border-mindmirror-light-blue text-mindmirror-navy hover:bg-mindmirror-light-blue/10"
              >
                <Clock className="mr-2 h-4 w-4" />
                임시 저장
              </Button>
            )}
          </div>

          {/* 도움말 */}
          {!canAnalyze && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700">
                💡 <strong>팁:</strong> 최소 2단계 이상 완료하고 150자 이상 작성하시면 AI가 더 정확한 감정 분석을 제공할 수 있어요. 
                솔직하고 자세하게 적을수록 더 좋은 인사이트를 받을 수 있습니다.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 오늘의 영감 */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-5 w-5 text-purple-600" />
            <div>
              <p className="font-medium text-purple-900">오늘의 영감</p>
              <p className="text-sm text-purple-700">
                "매일 조금씩 기록하는 것이 큰 변화를 만듭니다. 당신의 감정도 소중한 데이터예요."
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedJournalEntry; 