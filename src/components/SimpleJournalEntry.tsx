import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Clock, CheckCircle, PenTool } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, checkTodayDiaryExists } from '@/services/diary';
import { useAuth } from "@/contexts/AuthContext";

// MindMirror 스타일 일기 작성 컴포넌트 - Dieter Rams 디자인 원칙 적용
// "기능을 보고 즉시 이해할 수 있는 직관적 UI"
// Difficulty: Easy
// Learning Keywords: Minimal Design, User Focus, Functional Interface, Clean UX, MindMirror Style

interface SimpleJournalEntryProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

const SimpleJournalEntry = ({ onAnalyze, isLoading }: SimpleJournalEntryProps) => {
  const [text, setText] = useState("");
  const [todayDiaryExists, setTodayDiaryExists] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { user } = useAuth();

  // 오늘 일기 존재 확인
  useEffect(() => {
    const checkTodayDiary = async () => {
      if (!user) return;
      
      try {
        const exists = await checkTodayDiaryExists();
        setTodayDiaryExists(exists);
      } catch (error) {
        console.error('오늘 일기 확인 오류:', error);
      }
    };

    checkTodayDiary();
  }, [user]);

  // 임시 저장된 내용 복원
  useEffect(() => {
    const savedDraft = localStorage.getItem("journalDraft");
    if (savedDraft && !todayDiaryExists) {
      setText(savedDraft);
    }

    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [todayDiaryExists]);

  // 자동 저장
  useEffect(() => {
    if (text.length > 10) {
      const timer = setTimeout(() => {
        localStorage.setItem("journalDraft", text);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [text]);

  // 일기 저장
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
        title: "오늘 일기를 이미 작성하셨습니다",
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
        title: "일기가 저장되었습니다",
        description: "AI 분석을 시작합니다.",
      });

      localStorage.removeItem("journalDraft");
      setTodayDiaryExists(true);
      return true;
    } catch (error) {
      console.error('일기 저장 오류:', error);
      toast({
        title: "일기 저장에 실패했습니다",
        description: "다시 시도해주세요.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // AI 분석 요청
  const handleAnalyze = async () => {
    if (text.trim().length < 50) {
      toast({
        title: "조금 더 작성해주세요",
        description: "AI 분석을 위해 최소 50자 이상 작성해주세요.",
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

  // 오늘 일기가 이미 있는 경우
  if (todayDiaryExists) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mindmirror-card min-h-[200px] flex items-center justify-center">
          <div className="text-center space-y-4">
            <CheckCircle className="h-12 w-12 mx-auto text-mindmirror-primary" />
            <div>
              <h3 className="text-xl font-semibold text-mindmirror-text">오늘 일기를 작성하셨습니다</h3>
              <p className="text-mindmirror-text-light mt-2">
                캘린더에서 작성된 일기를 확인하거나, 내일 다시 찾아와 주세요.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const wordCount = text.length;
  const isReadyForAnalysis = wordCount >= 50;
  
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* 일기 작성 영역 */}
      <div className="mindmirror-card space-y-6">
        {/* 헤더 */}
        <div className="flex items-center gap-3 pb-4 border-b border-mindmirror-border/20">
          <PenTool className="w-5 h-5 text-mindmirror-primary" />
          <h3 className="text-lg font-semibold text-mindmirror-text">오늘의 기록</h3>
        </div>

        {/* 텍스트 영역 */}
        <div className="relative">
          <Textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="오늘 하루는 어떠셨나요?&#10;&#10;느꼈던 감정이나 특별했던 순간, 생각해본 일들을 자유롭게 적어보세요. 길게 쓰셔도 좋고, 짧게 쓰셔도 좋습니다.&#10;&#10;여기는 오직 당신만의 공간입니다."
            className="min-h-[400px] resize-none border-mindmirror-border/30 bg-transparent text-base leading-relaxed placeholder:text-mindmirror-text-light/60 focus:border-mindmirror-primary transition-colors"
            disabled={isLoading || isSaving}
          />
        </div>

        {/* 상태 표시 */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center gap-4">
            <span className="text-mindmirror-text-light">{wordCount}자</span>
            {isReadyForAnalysis && (
              <span className="flex items-center gap-1 text-mindmirror-primary">
                <CheckCircle className="w-4 h-4" />
                AI 분석 준비완료
              </span>
            )}
          </div>
          
          {!isReadyForAnalysis && (
            <span className="text-mindmirror-text-light">
              {50 - wordCount}자 더 작성하면 AI 분석이 가능해요
            </span>
          )}
        </div>

        {/* 액션 버튼 */}
        <div className="flex justify-center pt-4">
          <Button
            onClick={handleAnalyze}
            disabled={!isReadyForAnalysis || isLoading || isSaving}
            className="mindmirror-btn px-8 py-3 text-base"
          >
            {isLoading ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                AI가 분석하고 있어요...
              </>
            ) : isSaving ? (
              <>
                <Clock className="mr-2 h-5 w-5 animate-spin" />
                저장하고 있어요...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                AI 분석받기
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 도움말 */}
      <div className="text-center">
        <p className="text-sm text-mindmirror-text-light">
          💡 작성한 내용은 자동으로 임시 저장되며, AI 분석 시 정식으로 저장됩니다
        </p>
      </div>
    </div>
  );
};

export default SimpleJournalEntry; 