import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Clock, CheckCircle, PenTool, RefreshCw, BookOpen, ChevronDown, Loader2, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createDiary, getTodayDateString, getDiariesByDate, getTodayDiariesCount } from '@/services/diary';
import { getRandomTopic, getMultipleTopics, getTimeBasedTopic } from '@/services/topicRecommendationService';
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import type { Database } from '@/integrations/supabase/types';
import { storage } from '../utils/storage';

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

// 통합된 일기 작성 컴포넌트 - 앱 개발을 위해 단일 컴포넌트로 통합
// 여러 일기 작성 지원, 주제 추천, 자동 저장 기능 포함
// Difficulty: Easy  
// Learning Keywords: Unified Component, React Native Ready, Mobile Compatibility

interface SimpleJournalEntryProps {
  onAnalyze: (text: string, diaryId?: string) => void;
  isLoading: boolean;
  onDiaryCreated?: () => void;
}

// 비회원용 서비스 소개 섹션 컴포넌트
// AI 일기 서비스의 핵심 기능 3가지를 간단히 소개
const ServiceIntroSection = () => (
  <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 mb-8">
    <div className="text-center mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-2">✨ MindMirror와 함께하는 AI 일기</h2>
      <p className="text-gray-600 text-sm">당신의 마음을 들여다보는 특별한 경험</p>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 기능 1: AI 일기 작성 */}
      <div className="text-center p-4 bg-white/70 rounded-lg">
        <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </div>
        <h3 className="font-medium text-gray-800 mb-1">자유로운 기록</h3>
        <p className="text-xs text-gray-600">언제든 마음의 소리를 편안하게 적어보세요</p>
      </div>

      {/* 기능 2: AI 감정 분석 */}
      <div className="text-center p-4 bg-white/70 rounded-lg">
        <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <h3 className="font-medium text-gray-800 mb-1">AI 감정 분석</h3>
        <p className="text-xs text-gray-600">당신의 감정을 AI가 세심하게 분석해드려요</p>
      </div>

      {/* 기능 3: 성찰 질문 */}
      <div className="text-center p-4 bg-white/70 rounded-lg">
        <div className="w-12 h-12 mx-auto mb-3 bg-purple-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="font-medium text-gray-800 mb-1">깊은 성찰</h3>
        <p className="text-xs text-gray-600">맞춤형 질문으로 내면을 더 깊이 탐구해보세요</p>
      </div>
    </div>

    <div className="text-center mt-6">
      <p className="text-xs text-gray-500">🔒 로그인하면 모든 기능을 안전하게 이용할 수 있어요</p>
    </div>
  </div>
);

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
  const navigate = useNavigate();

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

  // 임시 저장된 내용 복원 (크로스 플랫폼 호환)
  useEffect(() => {
    const loadSavedDraft = async () => {
      try {
        const savedDraft = await storage.getItem("journalDraft");
        if (savedDraft) {
          setText(savedDraft);
        }
      } catch (error) {
        console.error('임시 저장 내용 복원 실패:', error);
      }
    };

    loadSavedDraft();

    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // 자동 저장 - 15분 단위로만 (크로스 플랫폼 호환)
  useEffect(() => {
    if (text.length > 0) {
      const timer = setTimeout(async () => {
        try {
          await storage.setItem("journalDraft", text);
        } catch (error) {
          console.error('자동 저장 실패:', error);
        }
      }, 15 * 60 * 1000); // 15분 = 900,000ms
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

    if (!user) {
      toast({
        title: "로그인이 필요해요! 🔐",
        description: "소중한 기록을 안전하게 저장하려면 로그인해주세요.",
        variant: "destructive",
      });
      navigate('/login');
      return null;
    }

    setIsSaving(true);
    try {
      const diaryData = {
        title: `${new Date().toLocaleDateString('ko-KR')} 일기 #${todayDiariesCount + 1}`,
        content: text.trim(),
        entry_date: getTodayDateString(),
        user_id: user.id
      };

      console.log('일기 저장 시도:', diaryData); // 디버깅용

      const savedDiary = await createDiary(diaryData);
      
      // 임시 저장 내용 삭제 (크로스 플랫폼 호환)
      try {
        await storage.removeItem("journalDraft");
      } catch (error) {
        console.error('임시 저장 내용 삭제 실패:', error);
      }
      setText(""); // 일기 저장 후 텍스트 초기화
      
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

    if (!user) {
      toast({
        title: "AI 분석을 위해 로그인해주세요! 🧠",
        description: "맞춤형 감정 분석과 성찰 질문을 받으려면 로그인이 필요해요.",
        variant: "destructive",
      });
      navigate('/login');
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
    <div className="w-full mx-auto px-6 py-8 space-y-6 max-md:px-4 max-md:py-2 max-md:space-y-3" style={{margin: '0 auto'}}>
      {/* 비회원일 때만 서비스 소개 섹션 표시 */}
      {!user && <ServiceIntroSection />}

      {/* 주제 추천 섹션 - 첫번째 섹션 */}
      <div className="mindmirror-card rounded-lg p-6 max-md:border-0 max-md:rounded-none max-md:p-3 max-md:pr-6">
        <div className="flex items-center justify-between max-md:mb-3">
          {showTopicRecommendation && recommendedTopics.length > 0 ? (
            <h4 className="text-sm font-medium text-mindmirror-text max-md:text-xs">추천 주제</h4>
          ) : (
            <div className="w-4"></div>
          )}
          <div className="flex gap-3 max-md:gap-1 items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={handleGetTopicRecommendation}
              className={`px-3 py-2 h-9 max-md:text-xs max-md:px-2 max-md:py-1 max-md:h-7 transition-colors ${
                text.length === 0 && !selectedTopic && !showTopicRecommendation
                  ? 'bg-[#535353] text-white border-[#535353] hover:bg-[#404040] hover:border-[#404040]'
                  : 'text-[#c5c5c5] hover:text-[#c5c5c5]'
              }`}
            >
              주제 추천
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleGetRandomTopic}
              className={`px-3 py-2 h-9 max-md:text-xs max-md:px-2 max-md:py-1 max-md:h-7 transition-colors ${
                text.length === 0 && !selectedTopic && !showTopicRecommendation
                  ? 'bg-[#535353] text-white border-[#535353] hover:bg-[#404040] hover:border-[#404040]'
                  : 'text-[#c5c5c5] hover:text-[#c5c5c5]'
              }`}
            >
              랜덤 주제
            </Button>
          </div>
        </div>

        {/* 주제 추천 결과 표시 */}
        {showTopicRecommendation && (
          <div className="space-y-3 max-md:space-y-2 mt-4 max-md:mt-3">
            {/* 선택된 주제 표시 */}
            {selectedTopic && (
              <div className="p-3 bg-mindmirror-secondary rounded-md border border-mindmirror-border max-md:p-2">
                <p className="text-sm text-mindmirror-text max-md:text-xs">
                  {selectedTopic}
                </p>
              </div>
            )}

            {/* 추천 주제 목록 */}
            {recommendedTopics.length > 0 && (
              <div className="space-y-2 max-md:space-y-1">
                {recommendedTopics.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectTopic(item.topic)}
                    className="w-full text-left p-3 bg-white hover:bg-gray-50 border border-gray-200 rounded-md transition-colors max-md:p-2"
                  >
                    <div className="text-sm max-md:text-xs">
                      <span className="font-medium text-mindmirror-accent">{item.category}</span>
                      <p className="text-mindmirror-text mt-1">{item.topic}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 메인 텍스트 영역 - 두번째 섹션 (글쓰기) */}
      <div className="mindmirror-card rounded-lg p-6 max-md:border-0 max-md:rounded-none max-md:p-3 max-md:pr-6">
        <div className="space-y-4 max-md:space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-mindmirror-text max-md:text-base">
              {user ? `오늘 ${todayDiariesCount + 1}번째 기록` : '일기 작성하기'}
            </h2>
            {wordCount < 50 && (
              <div className="flex items-center gap-2 text-sm text-mindmirror-text-light max-md:gap-1 max-md:text-xs">
                <span>{wordCount}자</span>
              </div>
            )}
          </div>
          
          {/* 텍스트 영역 - 모바일에서 화면 전체 가로 확장 */}
          <div className="w-full max-md:px-0">
            <Textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                selectedTopic 
                  ? `선택한 주제에 대해 자유롭게 써보세요: ${selectedTopic}`
                  : "오늘 하루는 어떠셨나요? 무엇이든 자유롭게 써보세요..."
              }
              className="w-full min-h-[500px] resize-none border focus:ring-0 focus:border-mindmirror-primary focus:outline-none focus-visible:ring-offset-0 text-base leading-relaxed px-4 py-4 bg-white max-md:min-h-[calc(100vh-350px)] max-md:border-0 max-md:focus:ring-0 max-md:focus:border-0 max-md:focus:outline-none max-md:text-sm max-md:px-4 max-md:py-3 max-md:bg-transparent max-md:w-full max-md:rounded-none"
              style={{
                '--tw-ring-offset-width': '0px',
                'outline': '1px solid transparent',
                'outlineOffset': '2px'
              } as React.CSSProperties}
              disabled={isLoading}
            />
          </div>
          
          {/* 하단 버튼들 - AI분석이 위, 저장하기가 아래 */}
          <div className="flex flex-col gap-3 max-md:gap-2">
            <Button
              onClick={handleAnalyze}
              disabled={!isReadyForAnalysis || isLoading || isSaving}
              className="w-full bg-mindmirror-primary hover:bg-mindmirror-accent text-white text-base py-3 disabled:opacity-50 disabled:cursor-not-allowed max-md:text-sm max-md:py-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  저장 중...
                </>
              ) : isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  분석 중...
                </>
              ) : (
                <>
                  {!user ? (
                    <>
                      <LogIn className="w-4 h-4 mr-2" />
                      로그인하여 AI 분석하기
                    </>
                  ) : isReadyForAnalysis ? (
                    'AI 분석하기'
                  ) : (
                    'AI 분석 (50자 이상 필요)'
                  )}
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={handleSaveDiary}
              disabled={text.trim().length === 0 || isSaving || isLoading}
              className="w-full border-mindmirror-border text-mindmirror-text hover:bg-mindmirror-secondary text-base py-3 max-md:text-sm max-md:py-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  저장 중...
                </>
              ) : (
                <>
                  {!user ? (
                    <>
                      <LogIn className="w-4 h-4 mr-2" />
                      로그인하여 저장하기
                    </>
                  ) : (
                    '저장하기'
                  )}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 오늘 작성한 일기들 요약 - 세번째 섹션 */}
      {todayDiaries.length > 0 && (
        <div className="mindmirror-card rounded-lg p-6 max-md:border-0 max-md:rounded-none max-md:p-3 max-md:pr-6">
          <h3 className="text-base font-medium text-mindmirror-text mb-3 max-md:text-sm max-md:mb-2">
            오늘 작성한 일기 ({todayDiaries.length}개)
          </h3>
          <div className="space-y-2 max-md:space-y-1">
            {todayDiaries.map((diary) => (
              <div key={diary.id} className="border border-gray-200 rounded-md bg-gray-50">
                <button
                  onClick={() => toggleDiaryExpansion(diary.id)}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-100 transition-colors max-md:p-2"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-gray-900 truncate max-md:text-xs">
                      {diary.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(diary.created_at), 'HH:mm', { locale: ko })} 작성
                    </p>
                  </div>
                  <ChevronDown 
                    className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ml-2 ${
                      expandedDiaries.has(diary.id) ? 'transform rotate-180' : ''
                    }`} 
                  />
                </button>
                
                {expandedDiaries.has(diary.id) && (
                  <div className="px-3 pb-3 border-t border-gray-200 max-md:px-2 max-md:pb-2">
                    <p className="text-sm text-gray-700 leading-relaxed mt-2 whitespace-pre-wrap max-md:text-xs">
                      {diary.content.length > 200 
                        ? `${diary.content.substring(0, 200)}...` 
                        : diary.content
                      }
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleJournalEntry; 