import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon, BookOpen, Brain, Sparkles, FileText } from "lucide-react";
import Layout from "@/components/Layout";
import { getDiaryByDate } from '@/services/diary';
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
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState<boolean>(false);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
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
        const diary = await getDiaryByDate(dateKey);
        setSelectedEntry(diary);
        
        // 일기가 있으면 AI 분석 결과도 조회
        if (diary) {
          const savedAnalysisData = await getAIAnalysisByDiaryId(diary.id);
          if (savedAnalysisData) {
            setAnalysisResult(savedAnalysisData.result);
            setCurrentAnalysisId(savedAnalysisData.analysisId);
          }
        }
      } catch (error) {
        console.error('일기 조회 오류:', error);
        setSelectedEntry(null);
        setAnalysisResult(null);
        setCurrentAnalysisId(null);
      } finally {
        setIsLoading(false);
      }
    } else {
      setSelectedEntry(null);
      setAnalysisResult(null);
      setCurrentAnalysisId(null);
    }
  };

  // AI 분석 실행
  const handleAnalyzeDiary = async () => {
    if (!selectedEntry || !user) return;
    
    setIsAnalyzing(true);
    try {
      const { result, analysisId } = await analyzeJournal(selectedEntry.content, selectedEntry.id, user.id);
      setAnalysisResult(result);
      setCurrentAnalysisId(analysisId || null);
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

  useEffect(() => {
    if (date) {
      handleDateChange(date);
    }
  }, []);
  
  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* 페이지 헤더 */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-mindmirror-primary">캘린더</h1>
          <p className="text-lg text-mindmirror-text-light">
            지난 기록들을 돌아보며 마음의 변화를 느껴보세요
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 캘린더 섹션 */}
          <div className="lg:col-span-1">
            <div className="mindmirror-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-mindmirror-text">날짜 선택</h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDateChange(new Date())}
                  className="mindmirror-btn-secondary"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  오늘
                </Button>
              </div>
              
              <CalendarComponent
                mode="single"
                selected={date}
                onSelect={handleDateChange}
                className="rounded-lg border border-mindmirror-border/30 p-3"
                locale={ko}
              />
            </div>
          </div>
          
          {/* 일기 내용 섹션 */}
          <div className="lg:col-span-2">
            <div className="mindmirror-card space-y-6">
              <div className="border-b border-mindmirror-border/20 pb-4">
                <h3 className="text-xl font-semibold text-mindmirror-text">
                  {date ? format(date, "PPP", { locale: ko }) : "날짜를 선택하세요"}
                </h3>
                <p className="text-mindmirror-text-light mt-1">
                  {isLoading 
                    ? "일기를 불러오는 중..." 
                    : selectedEntry 
                      ? "이 날의 기록" 
                      : "선택한 날짜의 일기가 없습니다"
                  }
                </p>
              </div>
              
              {isLoading ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary"></div>
                </div>
              ) : selectedEntry ? (
                <div className="space-y-6">
                  {/* 일기 내용 */}
                  <div className="bg-mindmirror-secondary/30 rounded-lg p-6 border border-mindmirror-border/20">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-mindmirror-text">{selectedEntry.title}</h4>
                      <span className="text-sm text-mindmirror-text-light">
                        {format(new Date(selectedEntry.created_at), "PPP p", { locale: ko })}
                      </span>
                    </div>
                    <div className="text-mindmirror-text whitespace-pre-wrap leading-relaxed">
                      {selectedEntry.content}
                    </div>
                  </div>
                  
                  {/* AI 분석 결과 */}
                  <div className="bg-mindmirror-secondary/20 rounded-lg p-6 border border-mindmirror-border/20">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-md font-medium text-mindmirror-text">AI 분석</h4>
                      {analysisResult ? (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleViewAnalysis}
                          className="text-green-700 border-green-700 hover:bg-green-700 hover:text-white"
                        >
                          <FileText className="mr-1 h-3 w-3" />
                          분석 보기
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={handleAnalyzeDiary}
                          disabled={isAnalyzing}
                          className="text-mindmirror-navy border-mindmirror-navy hover:bg-mindmirror-navy hover:text-white"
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
                      <div className="space-y-3">
                        {/* 감정 태그들 */}
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.emotions.slice(0, 3).map((emotion, index) => (
                            <span 
                              key={index}
                              className="px-3 py-1 bg-mindmirror-primary/10 text-mindmirror-primary rounded-full text-sm font-medium"
                            >
                              {emotion.name}
                            </span>
                          ))}
                        </div>
                        
                        {/* 요약 미리보기 */}
                        <p className="text-sm text-mindmirror-text-light leading-relaxed">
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
                      <p className="text-sm text-mindmirror-text-light">
                        이 일기에 대한 AI 감정 분석을 받아보세요. 감정 상태와 성찰 질문을 제공합니다.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                  <BookOpen className="h-16 w-16 text-mindmirror-text-light" />
                  <div className="space-y-2">
                    <h4 className="text-xl font-semibold text-mindmirror-text">일기가 없습니다</h4>
                    <p className="text-mindmirror-text-light max-w-md">
                      선택한 날짜에 작성된 일기가 없습니다. 다른 날짜를 선택하거나 새 일기를 작성해보세요.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* AI 분석 결과 모달 */}
      {showAnalysisModal && analysisResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-mindmirror-navy">AI 분석 결과</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAnalysisModal(false)}
                  className="text-gray-500 hover:text-gray-700"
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
