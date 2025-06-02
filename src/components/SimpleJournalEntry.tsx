import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Clock, CheckCircle, PenTool, RefreshCw, BookOpen, ChevronDown, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, getDiariesByDate, getTodayDiariesCount } from '@/services/diary';
import { getRandomTopic, getMultipleTopics, getTimeBasedTopic } from '@/services/topicRecommendationService';
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Database } from '@/integrations/supabase/types';

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

// MindMirror 스타일 일기 작성 컴포넌트 - Dieter Rams 디자인 원칙 적용
// "기능을 보고 즉시 이해할 수 있는 직관적 UI"
// Difficulty: Easy
// Learning Keywords: Minimal Design, User Focus, Functional Interface, Clean UX, MindMirror Style

interface SimpleJournalEntryProps {
  onAnalyze: (text: string, diaryId?: string) => void;
  isLoading: boolean;
  onDiaryCreated?: () => void;
}

const SimpleJournalEntry = ({ onAnalyze, isLoading, onDiaryCreated }: SimpleJournalEntryProps) => {
  const [text, setText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  
  // 오늘 작성한 일기들 상태
  const [todayDiaries, setTodayDiaries] = useState<DiaryRow[]>([]);
  const [todayDiariesCount, setTodayDiariesCount] = useState(0);
  
  // 주제 추천 상태
  const [showTopicRecommendation, setShowTopicRecommendation] = useState(false);
  const [recommendedTopics, setRecommendedTopics] = useState<Array<{category: string; topic: string}>>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  
  // 드롭다운 상태 - 각 일기별로 열림/닫힘 상태 관리
  const [expandedDiaries, setExpandedDiaries] = useState<Set<string>>(new Set());

  const { user } = useAuth();

  // 오늘 일기들 확인
  useEffect(() => {
    const checkTodayDiaries = async () => {
      if (!user) return;
      
      try {
        const count = await getTodayDiariesCount();
        setTodayDiariesCount(count);
        const diaries = await getDiariesByDate(getTodayDateString());
        setTodayDiaries(diaries);
      } catch (error) {
        console.error('오늘 일기 확인 오류:', error);
      }
    };

    checkTodayDiaries();
  }, [user]);

  // 임시 저장된 내용 복원
  useEffect(() => {
    const savedDraft = localStorage.getItem("journalDraft");
    if (savedDraft) {
      setText(savedDraft);
    }

    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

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
  const handleSaveDiary = async (): Promise<string | null> => {
    if (text.trim().length === 0) {
      toast({
        title: "내용을 입력해주세요",
        description: "일기 내용을 작성해주세요.",
        variant: "destructive",
      });
      return null;
    }

    setIsSaving(true);
    try {
      const diaryData = {
        title: `${new Date().toLocaleDateString('ko-KR')} 일기 #${todayDiariesCount + 1}`,
        content: text.trim(),
        entry_date: getTodayDateString(),
      };

      console.log('일기 저장 시도:', diaryData); // 디버깅용

      const savedDiary = await createDiary(diaryData);
      
      toast({
        title: "일기가 저장되었습니다",
        description: "AI 분석을 시작합니다.",
      });

      localStorage.removeItem("journalDraft");
      
      // 일기 목록 업데이트
      const updatedCount = await getTodayDiariesCount();
      setTodayDiariesCount(updatedCount);
      const updatedDiaries = await getDiariesByDate(getTodayDateString());
      setTodayDiaries(updatedDiaries);
      
      if (onDiaryCreated) {
        onDiaryCreated();
      }
      
      return savedDiary.id;
    } catch (error) {
      console.error('handleSaveDiary: 상세 에러 정보:', {
        error,
        message: error instanceof Error ? error.message : '알 수 없는 오류',
        stack: error instanceof Error ? error.stack : undefined
      });
      
      toast({
        title: "일기 저장에 실패했습니다",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
      return null;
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

    const diaryId = await handleSaveDiary();
    if (!diaryId) return;
    
    onAnalyze(text, diaryId);
  };

  // 주제 추천 함수들
  const handleGetTopicRecommendation = () => {
    const topics = getMultipleTopics(3);
    setRecommendedTopics(topics);
    setSelectedTopic('');
    setShowTopicRecommendation(true);
  };

  const handleSelectTopic = (topic: string) => {
    setSelectedTopic(topic);
    setRecommendedTopics([]); // 다른 주제들 숨김
  };

  const handleGetRandomTopic = () => {
    const topic = getRandomTopic();
    setSelectedTopic(topic);
    setRecommendedTopics([]); // 추천 목록 숨김
    setShowTopicRecommendation(true);
  };

  const wordCount = text.length;
  const isReadyForAnalysis = wordCount >= 50;
  
  // 드롭다운 토글 함수
  const toggleDiaryExpansion = (diaryId: string) => {
    setExpandedDiaries(prev => {
      const newSet = new Set(prev);
      if (newSet.has(diaryId)) {
        newSet.delete(diaryId);
      } else {
        newSet.add(diaryId);
      }
      return newSet;
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-0 md:px-6 py-2 md:py-8 space-y-3 md:space-y-6">
      {/* 주제 추천 섹션 - 최상단으로 이동, 모바일 완전 최적화 */}
      <div className="mindmirror-card border-0 md:border rounded-none md:rounded-lg p-2 md:p-6">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          {/* "글감이 필요하신가요?" 텍스트 제거하고 추천 결과 표시 영역으로 변경 */}
          {showTopicRecommendation && recommendedTopics.length > 0 ? (
            <h4 className="text-xs md:text-sm font-medium text-mindmirror-text">추천 주제</h4>
          ) : (
            <div className="w-4"></div>
          )}
          <div className="flex gap-1 md:gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGetTopicRecommendation}
              className="text-mindmirror-text hover:text-mindmirror-primary border-mindmirror-border/50 hover:border-mindmirror-primary/50 text-xs px-2 py-1 md:px-3 md:py-2"
            >
              <Sparkles className="h-3 w-3 mr-1" />
              주제 추천
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGetRandomTopic}
              className="text-mindmirror-text hover:text-mindmirror-primary border-mindmirror-border/50 hover:border-mindmirror-primary/50 text-xs px-2 py-1 md:px-3 md:py-2"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              랜덤 주제
            </Button>
          </div>
        </div>

        {/* 추천 주제 목록 또는 선택된 주제 - 모바일 완전 최적화 */}
        {showTopicRecommendation && (
          <div className="space-y-1 md:space-y-2 pt-2 md:pt-3 border-t border-mindmirror-border/20">
            {selectedTopic ? (
              // 선택된 주제 표시
              <div className="p-2 md:p-4 border border-mindmirror-primary/30 rounded-none md:rounded-md bg-mindmirror-primary/5">
                <div className="flex justify-between items-center">
                  <p className="text-xs md:text-sm text-mindmirror-text flex-1 pr-2">
                    {selectedTopic}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedTopic('');
                      setShowTopicRecommendation(false);
                    }}
                    className="text-mindmirror-text-light ml-2 flex-shrink-0 p-1 md:p-2"
                  >
                    ✕
                  </Button>
                </div>
              </div>
            ) : recommendedTopics.length > 0 ? (
              // 추천 주제 목록
              <>
                {recommendedTopics.map((topicData, index) => (
                  <div
                    key={index}
                    className="p-2 md:p-3 border border-mindmirror-border/30 rounded-none md:rounded-md cursor-pointer hover:border-mindmirror-primary/50 transition-colors group"
                    onClick={() => handleSelectTopic(topicData.topic)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs md:text-sm text-mindmirror-text group-hover:text-mindmirror-primary transition-colors flex-1">
                        {topicData.topic}
                      </p>
                      <span className="ml-2 text-xs text-mindmirror-text-light bg-mindmirror-bg border border-mindmirror-border/30 px-1 md:px-2 py-1 rounded-full flex-shrink-0">
                        {topicData.category}
                      </span>
                    </div>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTopicRecommendation(false)}
                  className="w-full text-mindmirror-text-light text-xs md:text-sm py-1 md:py-2"
                >
                  닫기
                </Button>
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* 일기 작성 영역 - 모바일에서 가로 확장 완전 최대화 */}
      <div className="mindmirror-card border-0 md:border rounded-none md:rounded-lg p-0 md:p-6 space-y-4 md:space-y-6">
        {/* 헤더 - 아이콘 제거, 모바일 최적화 */}
        <div className="flex items-center gap-2 md:gap-3 p-2 md:p-0 pb-3 md:pb-4 border-b border-mindmirror-border/20">
          <h3 className="text-base md:text-lg font-semibold text-mindmirror-text">
            {todayDiaries.length > 0 ? `오늘의 ${todayDiaries.length + 1}번째 기록` : '오늘의 기록'}
          </h3>
        </div>

        {/* 텍스트 영역 - 모바일에서 가로 확장 완전 최대화 */}
        <div className="relative px-0 md:px-0">
          <Textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="오늘 하루는 어떠셨나요?&#10;&#10;느꼈던 감정이나 특별했던 순간, 생각해본 일들을 자유롭게 적어보세요. 길게 쓰셔도 좋고, 짧게 쓰셔도 좋습니다.&#10;&#10;여기는 오직 당신만의 공간입니다."
            className="min-h-[300px] md:min-h-[400px] resize-none border-0 bg-transparent text-sm md:text-base leading-relaxed placeholder:text-mindmirror-text-light/60 focus:border-0 focus:ring-0 focus:outline-none transition-colors rounded-none w-full p-2 md:p-0"
            disabled={isLoading || isSaving}
          />
        </div>

        {/* 상태 표시 - 모바일 최적화 */}
        <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm px-2 md:px-0">
          {!isReadyForAnalysis && (
            <>
              <span className="text-mindmirror-text-light">{wordCount}자</span>
              <span className="text-mindmirror-text-light">
                AI 분석을 위해 50자 이상 작성해주세요
              </span>
            </>
          )}
        </div>

        {/* 액션 버튼 - 아이콘 제거, 모바일 최적화 */}
        <div className="flex justify-center pt-2 md:pt-4 px-2 md:px-0">
          <Button
            onClick={handleAnalyze}
            disabled={!isReadyForAnalysis || isLoading || isSaving}
            size="lg"
            className="w-full max-w-md bg-mindmirror-primary hover:bg-mindmirror-accent text-white font-medium py-3 px-4 md:px-6 rounded-lg transition-colors text-sm md:text-base"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-2 animate-spin" />
                분석 중...
              </>
            ) : isSaving ? (
              <>
                <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-2 animate-spin" />
                저장 중...
              </>
            ) : (
              'AI 분석하기'
            )}
          </Button>
        </div>
      </div>

      {/* 오늘 작성한 일기들 섹션 - 최하단, 모바일 완전 최적화 */}
      {todayDiaries.length > 0 && (
        <div className="mindmirror-card border-0 md:border rounded-none md:rounded-lg p-2 md:p-6">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            <BookOpen className="h-3 w-3 md:h-4 md:w-4 text-mindmirror-text-light" />
            <h4 className="text-xs md:text-sm font-medium text-mindmirror-text">
              오늘 작성한 일기 ({todayDiaries.length}개)
            </h4>
          </div>
          <div className="space-y-2 md:space-y-3">
            {todayDiaries.map((diary) => {
              const isExpanded = expandedDiaries.has(diary.id);
              return (
                <div key={diary.id} className="border border-mindmirror-border/30 rounded-none md:rounded-md">
                  <div 
                    className="p-2 md:p-3 cursor-pointer hover:bg-mindmirror-bg/50 transition-colors"
                    onClick={() => toggleDiaryExpansion(diary.id)}
                  >
                    <div className="flex items-center justify-between mb-1 md:mb-2">
                      <h5 className="text-xs md:text-sm font-medium text-mindmirror-text">{diary.title}</h5>
                      <div className="flex items-center gap-1 md:gap-2">
                        <span className="text-xs text-mindmirror-text-light">
                          {format(new Date(diary.created_at), 'HH:mm', { locale: ko })}
                        </span>
                        <ChevronDown className={`h-3 w-3 text-mindmirror-text-light transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                    {!isExpanded && (
                      <p className="text-xs text-mindmirror-text-light line-clamp-2">
                        {diary.content.length > 80 
                          ? diary.content.substring(0, 80) + "..." 
                          : diary.content
                        }
                      </p>
                    )}
                  </div>
                  {isExpanded && (
                    <div className="px-2 md:px-3 pb-2 md:pb-3 border-t border-mindmirror-border/20">
                      <div className="pt-2 md:pt-3 text-xs md:text-sm text-mindmirror-text leading-relaxed whitespace-pre-wrap">
                        {diary.content}
                      </div>
                      <div className="flex justify-between items-center mt-2 md:mt-3 pt-1 md:pt-2 border-t border-mindmirror-border/10">
                        <span className="text-xs text-mindmirror-text-light">
                          {diary.content.length}자
                        </span>
                        <span className="text-xs text-mindmirror-text-light">
                          {format(new Date(diary.created_at), 'yyyy.MM.dd HH:mm', { locale: ko })}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleJournalEntry; 