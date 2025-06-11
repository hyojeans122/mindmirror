import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, eachDayOfInterval } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon2, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import AIAnalysis from '@/components/AIAnalysis';
import LoadingOverlay from '@/components/LoadingOverlay';
import DiaryDetailModal from '@/components/DiaryDetailModal';
import { getDiariesByDateRange } from '@/services/diary';
import { getAIAnalysisByDiaryId } from '@/services/aiAnalysisService';
import { analyzeJournal } from '@/services/aiService';
import type { Database } from '@/integrations/supabase/types';
import type { AIAnalysisResult } from '@/components/AIAnalysis';

// MindMirror 스타일 캘린더 페이지 - 날짜별 일기 조회 및 AI 분석
// Difficulty: Mid
// Learning Keywords: Calendar Component, Date Formatting, Data Fetching, AI Analysis Integration

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

// 확장된 일기 타입 (is_analyzed 필드 포함)
interface ExtendedDiaryRow extends Omit<DiaryRow, 'is_analyzed'> {
  is_analyzed?: boolean;
}

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [diariesByDate, setDiariesByDate] = useState<Record<string, ExtendedDiaryRow[]>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState<boolean>(false);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  
  // 일기 상세 모달 상태
  const [selectedDiary, setSelectedDiary] = useState<ExtendedDiaryRow | null>(null);
  const [showDiaryModal, setShowDiaryModal] = useState<boolean>(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  // 캘린더에 표시할 모든 날짜들 생성 (현재 월 + 앞뒤 여백)
  const calendarDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentDate)),
    end: endOfWeek(endOfMonth(currentDate))
  });

  // 월 변경 함수들
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToCurrentMonth = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // 날짜 클릭 핸들러
  const handleDateClick = (clickedDate: Date) => {
    setSelectedDate(clickedDate);
  };

  // 일기 카드 클릭 핸들러
  const handleDiaryClick = async (diary: ExtendedDiaryRow) => {
    // AI 분석 여부 확인
    try {
      const analysisData = await getAIAnalysisByDiaryId(diary.id);
      const extendedDiary = {
        ...diary,
        is_analyzed: !!analysisData
      };
      setSelectedDiary(extendedDiary);
      setShowDiaryModal(true);
    } catch (error) {
      console.error('분석 상태 확인 오류:', error);
      // 오류가 발생해도 모달은 표시 (분석 버튼은 안 보임)
      setSelectedDiary({ ...diary, is_analyzed: false });
      setShowDiaryModal(true);
    }
  };

  // 현재 월의 일기들 로드
  const loadDiariesForCurrentMonth = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const startDate = format(startOfMonth(currentDate), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(currentDate), 'yyyy-MM-dd');
      
      // 월 전체 기간의 일기들을 한번에 조회
      const monthDiaries = await getDiariesByDateRange(startDate, endDate);
      
      // 날짜별로 그룹화
      const groupedDiaries: Record<string, ExtendedDiaryRow[]> = {};
      monthDiaries.forEach(diary => {
        const dateKey = diary.entry_date;
        if (!groupedDiaries[dateKey]) {
          groupedDiaries[dateKey] = [];
        }
        groupedDiaries[dateKey].push(diary as ExtendedDiaryRow);
      });
      
      setDiariesByDate(groupedDiaries);
    } catch (error) {
      console.error('월별 일기 조회 오류:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // AI 분석 처리
  const handleAnalyze = async (text: string, diaryId?: string) => {
    if (!user || !diaryId) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeJournal(text, diaryId, user.id);
      setAnalysisResult(result);
      setCurrentAnalysisId(diaryId);
      setShowAnalysisModal(true);
      
      // 성공 토스트 제거 - 분석 결과 모달이 바로 표시되므로 불필요한 알림
    } catch (error) {
      console.error('AI 분석 오류:', error);
      toast({
        title: "AI 분석 실패",
        description: "분석 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 컴포넌트 마운트 시 및 월 변경 시 일기 로드
  useEffect(() => {
    loadDiariesForCurrentMonth();
  }, [user, currentDate]);

  // 캘린더 페이지 전용 CSS 클래스 추가/제거
  useEffect(() => {
    document.body.classList.add('calendar-page');
    return () => {
      document.body.classList.remove('calendar-page');
    };
  }, []);

  // 비회원용 빈 상태 컴포넌트
  const GuestEmptyState = () => (
    <div className="text-center py-8 max-md:py-6">
      <CalendarIcon2 className="h-16 w-16 text-gray-300 mx-auto mb-4 max-md:h-12 max-md:w-12" />
      <h3 className="text-lg font-semibold text-gray-700 mb-2 max-md:text-base">아직 기록된 일기가 없습니다</h3>
      <p className="text-gray-500 text-sm max-md:text-xs mb-4">
        로그인하고 첫 번째 일기를 작성해보세요
      </p>
      <Button 
        onClick={() => window.location.href = '/auth'}
        className="bg-mindmirror-navy hover:bg-mindmirror-navy/90 max-md:text-sm"
      >
        <Plus className="h-4 w-4 mr-2" />
        일기 작성하러 가기
      </Button>
    </div>
  );

  return (
    <Layout>
      <div className="w-full mx-auto space-y-8 max-md:space-y-4 max-md:px-0">
        {/* 페이지 헤더 */}
        <div className="text-center space-y-2 max-md:px-3">
          <h1 className="text-4xl font-bold text-mindmirror-primary max-md:text-3xl">캘린더</h1>
          <p className="text-lg text-mindmirror-text-light max-md:text-base">
            지난 기록들을 돌아보며 마음의 변화를 느껴보세요
          </p>
        </div>
        
        {/* 캘린더와 일기 내용 그리드 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 max-md:gap-0">
          {/* 캘린더 섹션 */}
          <div className="lg:col-span-1">
            <div className="mindmirror-card rounded-lg p-6 space-y-4 max-md:border-0 max-md:rounded-none max-md:p-3 max-md:mx-2 max-md:space-y-2">
              <h2 className="text-xl font-semibold text-mindmirror-text text-center max-md:text-lg">
                {format(currentDate, 'yyyy년 M월', { locale: ko })}
              </h2>
              
              {/* 캘린더 네비게이션 */}
              <div className="flex justify-between items-center px-4 max-md:px-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousMonth}
                  className="p-2 max-md:p-1"
                >
                  <ChevronLeft className="h-4 w-4 max-md:h-3 max-md:w-3" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToCurrentMonth}
                  className="text-sm px-4 max-md:text-xs max-md:px-2"
                >
                  오늘
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextMonth}
                  className="p-2 max-md:p-1"
                >
                  <ChevronRight className="h-4 w-4 max-md:h-3 max-md:w-3" />
                </Button>
              </div>

              {/* 요일 헤더 */}
              <div className="grid grid-cols-7 gap-0 border-b border-mindmirror-border/20 pb-2 max-md:pb-1">
                {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
                  <div key={day} className="text-center py-2 max-md:py-1">
                    <span className={`text-sm font-medium max-md:text-xs ${
                      index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-mindmirror-text'
                    }`}>
                      {day}
                    </span>
                  </div>
                ))}
              </div>

              {/* 캘린더 그리드 */}
              <div className="grid grid-cols-7 gap-0">
                {calendarDays.map((day, index) => {
                  const dayStr = format(day, 'yyyy-MM-dd');
                  const hasEntry = diariesByDate[dayStr]?.length > 0;
                  const isToday = isSameDay(day, new Date());
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                  
                  return (
                    <div
                      key={index}
                      className={`
                        relative aspect-square cursor-pointer border border-mindmirror-border/10 
                        hover:bg-mindmirror-secondary/50 transition-colors flex items-center justify-center
                        ${isToday ? 'bg-mindmirror-primary/10 border-mindmirror-primary/30' : ''}
                        ${isSelected ? 'bg-mindmirror-primary/20 border-mindmirror-primary' : ''}
                        ${!isCurrentMonth ? 'text-mindmirror-text-light/40' : 'text-mindmirror-text'}
                        ${hasEntry ? 'has-diary-dot' : ''}
                      `}
                      onClick={() => handleDateClick(day)}
                    >
                      <span className={`text-sm ${isToday ? 'font-bold' : ''} max-md:text-xs`}>
                        {format(day, 'd')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
          {/* 일기 내용 및 작성 섹션 */}
          <div className="lg:col-span-2 space-y-6 max-md:space-y-3 max-md:px-0">
            {!user ? (
              // 비회원 상태
              <div className="mindmirror-card rounded-lg p-8 max-md:border-0 max-md:rounded-none max-md:p-6 max-md:mx-2">
                <GuestEmptyState />
              </div>
            ) : selectedDate ? (
              // 로그인 사용자 - 선택된 날짜의 일기들 표시
              <div className="space-y-4 max-md:space-y-3">
                <div className="mindmirror-card rounded-lg p-6 max-md:border-0 max-md:rounded-none max-md:p-3 max-md:mx-2">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 max-md:gap-2 max-md:mb-3">
                    <h3 className="text-xl font-semibold text-mindmirror-text max-md:text-lg">
                      {format(selectedDate, 'M월 d일 (E)', { locale: ko })}
                    </h3>
                  </div>
                  
                  {(() => {
                    const dayStr = format(selectedDate, 'yyyy-MM-dd');
                    const dayDiaries = diariesByDate[dayStr] || [];
                    
                    if (dayDiaries.length === 0) {
                      return (
                        <div className="text-center py-12 text-mindmirror-text-light max-md:py-8">
                          <CalendarIcon2 className="h-12 w-12 mx-auto mb-4 opacity-50 max-md:h-8 max-md:w-8 max-md:mb-3" />
                          <p className="text-base max-md:text-sm">이 날에는 작성된 일기가 없습니다.</p>
                          <p className="text-sm mt-2 max-md:text-xs max-md:mt-1">새로운 일기를 작성해보세요!</p>
                        </div>
                      );
                    }
                    
                    // 같은 날짜 내에서 시간순 정렬 적용 (최신 시간이 위로)
                    const sortedDayDiaries = [...dayDiaries].sort((a, b) => {
                      const aTime = new Date(a.created_at);
                      const bTime = new Date(b.created_at);
                      
                      // 단순히 created_at 시간 기준으로 내림차순 정렬 (최신이 위로)
                      return bTime.getTime() - aTime.getTime();
                    });
                    
                    return (
                      <div className="space-y-4 max-md:space-y-2">
                        {sortedDayDiaries.map((diary) => (
                          <div 
                            key={diary.id} 
                            className="border border-mindmirror-border/30 rounded-lg p-4 hover:border-mindmirror-border/50 transition-colors cursor-pointer hover:bg-gray-50 max-md:rounded-none max-md:p-2"
                            onClick={() => handleDiaryClick(diary)}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3 max-md:gap-2 max-md:mb-2">
                              <h4 className="font-medium text-mindmirror-text text-base max-md:text-sm">
                                {diary.title}
                              </h4>
                              <span className="text-sm text-mindmirror-text-light self-start md:self-center max-md:text-xs">
                                {format(new Date(diary.created_at), 'HH:mm')}
                              </span>
                            </div>
                            <p className="text-sm text-mindmirror-text leading-relaxed whitespace-pre-wrap line-clamp-3 max-md:text-xs">
                              {diary.content.length > 100 ? 
                                `${diary.content.substring(0, 100)}...` : 
                                diary.content
                              }
                            </p>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : (
              // 로그인 사용자 - 기본 상태 (날짜 선택 유도)
              <div className="mindmirror-card rounded-lg p-8 max-md:border-0 max-md:rounded-none max-md:p-6 max-md:mx-2">
                <div className="text-center space-y-4 max-md:space-y-3">
                  <CalendarIcon2 className="h-16 w-16 mx-auto text-mindmirror-text-light opacity-50 max-md:h-12 max-md:w-12" />
                  <div>
                    <h3 className="text-xl font-medium text-mindmirror-text mb-2 max-md:text-lg max-md:mb-1">
                      날짜를 선택해주세요
                    </h3>
                    <p className="text-base text-mindmirror-text-light max-md:text-sm">
                      캘린더에서 날짜를 클릭하면 해당 날의 일기를 확인하거나 새로 작성할 수 있습니다.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* 전역 로딩 오버레이 */}
      <LoadingOverlay isVisible={isAnalyzing} message="AI 분석 중입니다..." />
      
      {/* AI 분석 결과 모달 - 모바일에서 화면 꽉 채우기 */}
      {showAnalysisModal && analysisResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 max-md:p-0">
          <div className="bg-white rounded-lg w-auto h-auto max-w-4xl max-h-[90vh] overflow-y-auto max-md:w-screen max-md:h-screen max-md:rounded-none max-md:max-w-none max-md:max-h-none">
            <div className="p-6 max-md:p-3 max-md:h-full max-md:flex max-md:flex-col">
              <div className="flex justify-between items-center mb-4 max-md:mb-3">
                <h2 className="text-2xl font-bold text-mindmirror-navy max-md:text-lg">AI 분석 결과</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAnalysisModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  ✕
                </Button>
              </div>
              <div className="max-md:flex-1 max-md:overflow-y-auto">
                <AIAnalysis 
                  result={analysisResult} 
                  onBack={() => setShowAnalysisModal(false)}
                  isLoading={false}
                  aiAnalysisId={currentAnalysisId || undefined}
                />
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 일기 상세 보기 모달 */}
      {showDiaryModal && selectedDiary && (
        <DiaryDetailModal
          diary={selectedDiary}
          isOpen={showDiaryModal}
          onClose={() => setShowDiaryModal(false)}
          currentPage="calendar"
          onDiaryDeleted={() => {
            // 일기 삭제 후 캘린더 새로고침
            loadDiariesForCurrentMonth();
          }}
        />
      )}
    </Layout>
  );
};

export default Calendar;
