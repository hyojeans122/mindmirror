import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Heart, Brain, Clock, TrendingUp, Lightbulb, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, checkTodayDiaryExists } from '@/services/diary';
import { useAuth } from "@/contexts/AuthContext";

// 일기 작성 컴포넌트 - 사용자 행동 유도 전략 적용
// UX 전략: 단계별 가이드, 감정적 연결, 진행 상황 표시, 개인화된 메시지
// Difficulty: Mid
// Learning Keywords: User Engagement, Progressive Disclosure, Emotional Design, Behavioral Psychology

interface JournalEntryProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

const JournalEntry = ({ onAnalyze, isLoading }: JournalEntryProps) => {
  const [text, setText] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [showMotivation, setShowMotivation] = useState(false);
  const [todayDiaryExists, setTodayDiaryExists] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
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
      minLength: 20
    },
    {
      title: "📝 하루의 이야기", 
      description: "오늘 있었던 특별한 일이나 기억에 남는 순간을 적어보세요.",
      placeholder: "예: 점심시간에 동료와 나눈 대화가 인상깊었어요. 새로운 프로젝트에 대해...",
      minLength: 50
    },
    {
      title: "💭 감정과 생각",
      description: "오늘 느꼈던 감정들과 그때의 생각을 솔직하게 표현해보세요.",
      placeholder: "예: 처음엔 걱정이 많았지만, 차근차근 해결해나가면서 자신감이 생겼어요...",
      minLength: 80
    },
    {
      title: "🌟 마무리와 내일",
      description: "오늘을 돌아보며 느낀 점과 내일에 대한 기대를 적어보세요.",
      placeholder: "예: 오늘 하루도 나름대로 의미있었고, 내일은 더 좋은 하루가 되길 바라요...",
      minLength: 100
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

  // 단계 진행 처리
  useEffect(() => {
    const progress = getProgress();
    
    if (progress >= 100 && currentStep < steps.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        setShowMotivation(true);
        
        // 동기부여 메시지 자동 숨김
        setTimeout(() => setShowMotivation(false), 3000);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [text, currentStep]);

  // AI 분석 가능 여부
  const canAnalyze = text.length >= 100;

  // 일기 저장 함수
  const handleSaveDiary = async () => {
    if (text.trim().length < 20) {
      toast({
        title: "너무 짧은 일기입니다",
        description: "최소 20자 이상 작성해주세요.",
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
        title: "일기가 저장되었습니다!",
        description: "AI 분석을 요청하시겠어요?",
      });

      localStorage.removeItem("journalDraft");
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
        title: "더 많이 작성해주세요",
        description: "AI 분석을 위해 최소 100자 이상 작성해주세요.",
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
      title: "임시 저장되었습니다",
      description: "작성 중인 내용이 안전하게 보관되었어요.",
    });
  };

  // 초기화 및 자동 저장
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

    const savedEntry = localStorage.getItem("journalDraft");
    if (savedEntry) {
      setText(savedEntry);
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

  // 자동 저장
  useEffect(() => {
    if (text.trim() === "") return;

    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = window.setTimeout(() => {
      localStorage.setItem("journalDraft", text);
    }, 1500);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [text]);

  const currentStepData = steps[currentStep];
  const progress = getProgress();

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
          {/* 진행률 표시 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">작성 진행률</span>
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
                ? `${currentStepData.minLength - text.length}자 더 작성하면 다음 단계로 진행됩니다`
                : "✅ 이 단계를 완료했어요! 계속 작성해보세요"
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
              className="min-h-[200px] resize-none border-mindmirror-light-blue/30 focus:border-mindmirror-blue"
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
                💡 <strong>팁:</strong> 최소 100자 이상 작성하시면 AI가 더 정확한 감정 분석을 제공할 수 있어요. 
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

export default JournalEntry;
