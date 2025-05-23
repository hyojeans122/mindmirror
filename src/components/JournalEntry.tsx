import { useState, useEffect, useRef, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, checkTodayDiaryExists } from '@/services/diary';

// 일기 작성 컴포넌트 - 제목 없이 내용만 작성
// Difficulty: Easy  
// Learning Keywords: React State, Local Storage, Auto Save, Database Integration

interface JournalEntryProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

const JournalEntry = ({ onAnalyze, isLoading }: JournalEntryProps) => {
  const [entry, setEntry] = useState<string>("");
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [todayDiaryExists, setTodayDiaryExists] = useState<boolean>(false);
  const { toast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const checkTodayDiary = async () => {
      try {
        const exists = await checkTodayDiaryExists();
        setTodayDiaryExists(exists);
        
        if (exists) {
          toast({
            title: "오늘 일기를 이미 작성하셨습니다",
            description: "하루에 하나의 일기만 작성할 수 있습니다. 기존 일기를 수정하시려면 캘린더에서 확인해주세요.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error('오늘 일기 확인 오류:', error);
      }
    };

    checkTodayDiary();

    const savedEntry = localStorage.getItem("journalDraft");
    if (savedEntry) {
      setEntry(savedEntry);
      setLastSaved("저장됨");
    }

    if (textareaRef.current) {
      textareaRef.current.focus();
    }

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [toast]);

  useEffect(() => {
    if (entry.trim() === "") return;

    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }

    setIsAutoSaving(true);
    
    autoSaveTimerRef.current = window.setTimeout(() => {
      localStorage.setItem("journalDraft", entry);
      setLastSaved(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
      setIsAutoSaving(false);
    }, 1500);

    return () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [entry]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setEntry(e.target.value);
  };

  const handleSaveDiary = async () => {
    if (entry.trim().length < 20) {
      toast({
        title: "너무 짧은 일기입니다",
        description: "최소 20자 이상 작성해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (todayDiaryExists) {
      toast({
        title: "이미 오늘 일기를 작성하셨습니다",
        description: "하루에 하나의 일기만 작성할 수 있습니다.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const diaryData = {
        title: `${new Date().toLocaleDateString('ko-KR')} 일기`,
        content: entry.trim(),
        entry_date: getTodayDateString(),
      };

      const savedDiary = await createDiary(diaryData);
      
      toast({
        title: "일기가 저장되었습니다!",
        description: "AI 분석을 요청하시겠어요?",
      });

      localStorage.removeItem("journalDraft");
      setTodayDiaryExists(true);
      
      console.log('저장된 일기:', savedDiary);
    } catch (error) {
      console.error('일기 저장 오류:', error);
      toast({
        title: "일기 저장에 실패했습니다",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (entry.trim().length < 20) {
      toast({
        title: "너무 짧은 일기입니다",
        description: "AI 분석을 위해 최소 20자 이상 작성해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!todayDiaryExists) {
      await handleSaveDiary();
    }
    
    onAnalyze(entry);
  };

  return (
    <div className="flex flex-col space-y-4 animate-fade-in max-w-3xl mx-auto w-full">
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-medium text-mindmirror-navy">오늘의 일기</h2>
          <span className="text-xs text-muted-foreground">
            {isAutoSaving ? "저장 중..." : lastSaved ? `마지막 저장: ${lastSaved}` : ""}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          오늘 하루를 자유롭게 기록해보세요. 무슨 일이 있었나요? 어떤 감정을 느꼈나요?
        </p>
      </div>
      
      <div className="paper min-h-[350px] w-full">
        <Textarea
          ref={textareaRef}
          value={entry}
          onChange={handleChange}
          placeholder="오늘 하루는 어땠나요? 자유롭게 적어보세요..."
          className="border-none shadow-none resize-none min-h-[300px] bg-transparent p-0 pl-10 focus-visible:ring-0 focus-visible:ring-offset-0"
          disabled={todayDiaryExists}
        />
      </div>
      
      <div className="flex justify-between">
        <Button 
          onClick={handleSaveDiary} 
          disabled={isSaving || todayDiaryExists || entry.trim().length < 20} 
          variant="outline"
          className="border-mindmirror-blue text-mindmirror-blue hover:bg-mindmirror-blue hover:text-white"
        >
          {isSaving ? "저장 중..." : "일기 저장"}
        </Button>
        
        <Button 
          onClick={handleAnalyze} 
          disabled={isLoading || entry.trim().length < 20} 
          className="bg-mindmirror-blue hover:bg-mindmirror-navy text-white"
        >
          AI에게 분석 요청
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {todayDiaryExists && (
        <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-700">
            오늘 일기를 이미 작성하셨습니다. 
            <span className="block mt-1">작성된 일기는 캘린더에서 확인하실 수 있습니다.</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default JournalEntry;
