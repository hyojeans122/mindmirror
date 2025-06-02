import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon, BookOpen, Brain, Sparkles, FileText } from "lucide-react";
import Layout from "@/components/Layout";
import LoadingOverlay from "@/components/LoadingOverlay";
import { getDiaryByDate, getDiaryDates, getDiariesByDate } from '@/services/diary';
import { getAIAnalysisByDiaryId } from '@/services/aiAnalysisService';
import { analyzeJournal } from '@/services/aiService';
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import AIAnalysis, { AIAnalysisResult } from '@/components/AIAnalysis';
import type { Database } from '@/integrations/supabase/types';

// MindMirror 스타일 캘린더 페이지 - 날짜별 일기 조회 및 AI 분석
// Difficulty: Mid
// Learning Keywords: Calendar Component, Date Formatting, Data Fetching, AI Analysis Integration

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

const Calendar = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedEntry, setSelectedEntry] = useState<DiaryRow | null>(null);
  const [selectedDiaries, setSelectedDiaries] = useState<DiaryRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState<boolean>(false);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [diaryDates, setDiaryDates] = useState<Date[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const handleDateChange = async (newDate: Date | undefined) => {
    setDate(newDate);
    setAnalysisResult(null); // 날짜 변경 시 분석 결과 초기화
    setCurrentAnalysisId(null); // 분석 ID도 초기화
    
    if (newDate) {
      setIsLoading(true);
      try {
        const dateKey = format(newDate, "yyyy-MM-dd");
        const diaries = await getDiariesByDate(dateKey);
        setSelectedDiaries(diaries);
        
        // 첫 번째 일기를 기본 선택으로 설정 (AI 분석 호환성을 위해)
        const firstDiary = diaries.length > 0 ? diaries[0] : null;
        setSelectedEntry(firstDiary);
        
        // 첫 번째 일기가 있으면 AI 분석 결과도 조회
        if (firstDiary) {
          try {
            const savedAnalysisData = await getAIAnalysisByDiaryId(firstDiary.id);
            if (savedAnalysisData) {
              setAnalysisResult(savedAnalysisData.result);
              setCurrentAnalysisId(savedAnalysisData.analysisId);
              console.log('✅ 저장된 AI 분석 결과 로드 완료');
            } else {
              console.log('📭 저장된 AI 분석 결과 없음');
            }
          } catch (analysisError) {
            console.error('AI 분석 결과 조회 오류:', analysisError);
            // 분석 결과 조회 실패는 치명적이지 않으므로 계속 진행
          }
        }
      } catch (error) {
        console.error('일기 조회 오류:', error);
        setSelectedEntry(null);
        setSelectedDiaries([]);
        setAnalysisResult(null);
        setCurrentAnalysisId(null);
      } finally {
        setIsLoading(false);
      }
    } else {
      setSelectedEntry(null);
      setSelectedDiaries([]);
      setAnalysisResult(null);
      setCurrentAnalysisId(null);
    }
  };

  // AI 분석 실행
  const handleAnalyzeDiary = async () => {
    if (!selectedEntry || !user) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeJournal(selectedEntry.content, selectedEntry.id, user.id);
      setAnalysisResult(result);
      setCurrentAnalysisId(selectedEntry.id);
      setShowAnalysisModal(true);
      
      toast({
        title: "AI 분석 완료! 🧠",
        description: "일기에 대한 감정 분석과 성찰 질문이 생성되고 저장되었습니다.",
      });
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

  // 저장된 AI 분석 결과 보기
  const handleViewAnalysis = () => {
    if (analysisResult) {
      setShowAnalysisModal(true);
    }
  };

  // 일기가 작성된 날짜들 조회
  useEffect(() => {
    const loadDiaryDates = async () => {
      if (!user) return;
      
      try {
        const dateStrings = await getDiaryDates();
        // 문자열 날짜들을 Date 객체로 변환
        const dates = dateStrings.map(dateStr => new Date(dateStr + 'T00:00:00')); // 시간대 문제 방지
        setDiaryDates(dates);
        console.log('로드된 일기 날짜들:', dates); // 디버깅용
      } catch (error) {
        console.error('일기 날짜 조회 오류:', error);
      }
    };

    loadDiaryDates();
  }, [user]);

  // 특정 날짜에 일기가 있는지 확인하는 함수
  const hasDiaryOnDate = (date: Date): boolean => {
    return diaryDates.some(diaryDate => 
      format(diaryDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  useEffect(() => {
    if (date) {
      handleDateChange(date);
    }
  }, []);
  
  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-4 md:space-y-8 px-0 md:px-4">
        {/* 페이지 헤더 - 모바일 패딩 최소화 */}
        <div className="text-center space-y-2 px-2 md:px-0">
          <h1 className="text-3xl md:text-4xl font-bold text-mindmirror-primary">캘린더</h1>
          <p className="text-base md:text-lg text-mindmirror-text-light">
            지난 기록들을 돌아보며 마음의 변화를 느껴보세요
          </p>
        </div>
        
        {/* 캘린더와 일기 내용 그리드 - 모바일 완전 최적화 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 md:gap-6 lg:gap-8">
          {/* 캘린더 섹션 - 모바일 완전 최적화 */}
          <div className="lg:col-span-1">
            <div className="mindmirror-card border-0 md:border rounded-none md:rounded-lg p-2 md:p-6 space-y-2 md:space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base md:text-lg font-semibold text-mindmirror-text">
                  {format(date || new Date(), "yyyy년 MMMM", { locale: ko })}
                </h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDateChange(new Date())}
                  className="mindmirror-btn-secondary text-xs md:text-sm px-2 md:px-3"
                >
                  <CalendarIcon className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4" />
                  오늘
                </Button>
              </div>
              
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={handleDateChange}
                className="rounded-none md:rounded-lg border-0 md:border border-mindmirror-border/30 p-1 md:p-3 w-full"
                locale={ko}
                modifiers={{
                  hasDiary: diaryDates // 일기가 있는 날짜들
                }}
                modifiersStyles={{
                  hasDiary: {
                    position: 'relative'
                  }
                }}
                modifiersClassNames={{
                  hasDiary: 'has-diary-dot'
                }}
              />
            </div>
          </div>
          
          {/* 일기 내용 섹션 - 모바일 완전 최적화 */}
          <div className="lg:col-span-2">
            <div className="mindmirror-card border-0 md:border rounded-none md:rounded-lg p-2 md:p-6 space-y-4 md:space-y-6">
              <div className="border-b border-mindmirror-border/20 pb-3 md:pb-4">
                <h3 className="text-base md:text-xl font-semibold text-mindmirror-text">
                  {date ? format(date, "PPP", { locale: ko }) : "날짜를 선택하세요"}
                </h3>
                <p className="text-sm md:text-base text-mindmirror-text-light mt-1">
                  {isLoading 
                    ? "일기를 불러오는 중..." 
                    : selectedDiaries.length > 0
                      ? `이 날의 기록 (${selectedDiaries.length}개)`
                      : "선택한 날짜의 일기가 없습니다"
                  }
                </p>
              </div>
              
              {isLoading ? (
                <div className="flex justify-center items-center py-12 md:py-16">
                  <div className="animate-spin rounded-full h-6 w-6 md:h-8 md:w-8 border-b-2 border-mindmirror-primary"></div>
                </div>
              ) : selectedDiaries.length > 0 ? (
                <div className="space-y-4 md:space-y-6">
                  {/* 일기 목록 */}
                  {selectedDiaries.map((diary, index) => (
                    <div key={diary.id} className="space-y-3 md:space-y-4">
                      {/* 일기 내용 - 모바일 완전 최적화 */}
                      <div className="bg-mindmirror-secondary/30 rounded-none md:rounded-lg p-3 md:p-6 border-0 md:border border-mindmirror-border/20">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 md:mb-4 gap-2">
                          <h4 className="text-base md:text-lg font-medium text-mindmirror-text">{diary.title}</h4>
                          <span className="text-xs md:text-sm text-mindmirror-text-light">
                            {format(new Date(diary.created_at), "PPP p", { locale: ko })}
                          </span>
                        </div>
                        <div className="text-sm md:text-base text-mindmirror-text whitespace-pre-wrap leading-relaxed">
                          {diary.content}
                        </div>
                      </div>
                      
                      {/* 첫 번째 일기에만 AI 분석 결과 표시 - 모바일 완전 최적화 */}
                      {index === 0 && (
                        <div className="bg-mindmirror-secondary/20 rounded-none md:rounded-lg p-3 md:p-6 border-0 md:border border-mindmirror-border/20">
                          <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 md:mb-4 gap-3">
                            <h4 className="text-sm md:text-base font-medium text-mindmirror-text">AI 분석</h4>
                            {analysisResult ? (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={handleViewAnalysis}
                                className="text-green-700 border-green-700 hover:bg-green-700 hover:text-white w-full md:w-auto text-xs md:text-sm py-2 md:py-2"
                              >
                                분석 보기
                              </Button>
                            ) : (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={handleAnalyzeDiary}
                                disabled={isAnalyzing}
                                className="text-mindmirror-navy border-mindmirror-navy hover:bg-mindmirror-navy hover:text-white w-full md:w-auto text-xs md:text-sm py-2 md:py-2"
                              >
                                {isAnalyzing ? (
                                  <>
                                    <Brain className="mr-1 h-3 w-3 animate-pulse" />
                                    분석 중...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="mr-1 h-3 w-3" />
                                    AI 분석
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                          
                          {analysisResult ? (
                            <div className="space-y-2 md:space-y-3">
                              {/* 감정 태그들 */}
                              <div className="flex flex-wrap gap-1 md:gap-2">
                                {analysisResult.emotions.slice(0, 3).map((emotion, index) => (
                                  <span 
                                    key={index}
                                    className="px-2 md:px-3 py-1 bg-mindmirror-primary/10 text-mindmirror-primary rounded-full text-xs md:text-sm font-medium"
                                  >
                                    {emotion.name}
                                  </span>
                                ))}
                              </div>
                              
                              {/* 요약 미리보기 */}
                              <p className="text-xs md:text-sm text-mindmirror-text-light leading-relaxed">
                                {analysisResult.summary.length > 100 
                                  ? analysisResult.summary.substring(0, 100) + "..." 
                                  : analysisResult.summary
                                }
                              </p>
                              
                              <p className="text-xs text-mindmirror-text-light/70">
                                전체 분석 결과를 보려면 "분석 보기" 버튼을 클릭하세요.
                              </p>
                            </div>
                          ) : (
                            <p className="text-xs md:text-sm text-mindmirror-text-light">
                              이 일기에 대한 AI 감정 분석을 받아보세요. 감정 상태와 성찰 질문을 제공합니다.
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* 일기 사이 구분선 (마지막 일기가 아닌 경우) */}
                      {index < selectedDiaries.length - 1 && (
                        <div className="border-b border-mindmirror-border/10"></div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 md:py-16 text-center space-y-3 md:space-y-4 px-2 md:px-0">
                  <BookOpen className="h-12 w-12 md:h-16 md:w-16 text-mindmirror-text-light" />
                  <div className="space-y-2">
                    <h4 className="text-lg md:text-xl font-semibold text-mindmirror-text">일기가 없습니다</h4>
                    <p className="text-sm md:text-base text-mindmirror-text-light max-w-md">
                      선택한 날짜에 작성된 일기가 없습니다. 다른 날짜를 선택하거나 새 일기를 작성해보세요.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* 전역 로딩 오버레이 */}
      <LoadingOverlay isVisible={isAnalyzing} message="AI 분석 중입니다..." />
      
      {/* AI 분석 결과 모달 - 모바일 완전 최적화 */}
      {showAnalysisModal && analysisResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-0 md:p-4 z-50">
          <div className="bg-white rounded-none md:rounded-lg w-full h-full md:w-auto md:h-auto md:max-w-4xl md:max-h-[90vh] overflow-y-auto">
            <div className="p-3 md:p-6">
              <div className="flex justify-between items-center mb-3 md:mb-4">
                <h2 className="text-lg md:text-2xl font-bold text-mindmirror-navy">AI 분석 결과</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAnalysisModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-2"
                >
                  ✕
                </Button>
              </div>
              <AIAnalysis 
                result={analysisResult} 
                onBack={() => setShowAnalysisModal(false)}
                isLoading={false}
                aiAnalysisId={currentAnalysisId || undefined}
              />
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Calendar;
