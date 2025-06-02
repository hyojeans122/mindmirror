import { useState } from "react";
import Layout from "@/components/Layout";
import SimpleJournalEntry from "@/components/SimpleJournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import LoadingOverlay from "@/components/LoadingOverlay";
import { analyzeJournal } from "@/services/aiService";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { CalendarDays, BookOpen, ArrowRight } from "lucide-react";

// MindMirror 스타일 메인 페이지 - 일기 작성 및 AI 분석 기능
// Difficulty: Mid
// Learning Keywords: Component State, Authentication, Conditional Rendering, Navigation, MindMirror Design

const Index = () => {
  const { user } = useAuth();
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentDiaryId, setCurrentDiaryId] = useState<string | undefined>(undefined); // 현재 분석 중인 일기 ID

  const handleAnalyzeJournal = async (text: string, diaryId?: string) => {
    console.log('🤖 handleAnalyzeJournal 시작, text length:', text.length, 'diaryId:', diaryId); // 디버깅용
    setIsLoading(true);
    
    try {
      console.log('🔄 AI 분석 요청 중...'); // 디버깅용
      const result = await analyzeJournal(text, diaryId, user?.id);
      console.log('✅ AI 분석 완료, 결과:', result); // 디버깅용
      setAnalysisResult(result);
      setCurrentDiaryId(diaryId); // 일기 ID 저장
      console.log('📄 view를 analysis로 변경하기 전 - 현재 view:', view); // 디버깅용
      setView('analysis');
      console.log('📄 view를 analysis로 변경 완료'); // 디버깅용
    } catch (error) {
      console.error("❌ AI 분석 에러:", error);
      // In a real app, you would display an error toast here
    } finally {
      setIsLoading(false);
      console.log('🔄 로딩 상태 false로 변경'); // 디버깅용
    }
  };

  const handleBackToJournal = () => {
    setView('journal');
    setCurrentDiaryId(undefined); // 일기 ID 초기화
  };

  const handleDiaryCreated = () => {
    // 일기가 생성되었을 때의 처리 (현재는 로그만 출력)
    console.log('새 일기가 생성되었습니다!');
    // 향후 캘린더 업데이트 등의 로직을 여기에 추가할 수 있음
  };

  // 비로그인 사용자를 위한 랜딩 페이지
  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto text-center space-y-12">
          {/* 메인 헤딩 */}
          <div className="space-y-8">
            <h1 className="text-4xl md:text-5xl font-light text-mindmirror-text leading-tight">
              기록할수록 선명해집니다
            </h1>
            <p className="text-base text-mindmirror-text-light max-w-xl mx-auto leading-relaxed font-light">
              나를 이해하는 시간을 가져보세요
            </p>
          </div>
          
          {/* CTA 버튼 */}
          <div className="space-y-6">
            <Link 
              to="/auth" 
              className="inline-flex items-center gap-2 text-sm font-light px-6 py-3 bg-mindmirror-primary text-white rounded-md hover:bg-mindmirror-accent transition-colors"
            >
              시작하기
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {/* 기능 미리보기 */}
          <div className="grid md:grid-cols-2 gap-8 mt-20">
            <div className="mindmirror-card text-center space-y-4">
              <CalendarDays className="w-8 h-8 text-mindmirror-text-light mx-auto" />
              <h3 className="text-lg font-normal text-mindmirror-text">
                날짜별 기록 관리
              </h3>
              <p className="text-sm text-mindmirror-text-light font-light leading-relaxed">
                캘린더로 감정 기록을 쉽게 찾고 흐름을 추적하세요
              </p>
            </div>
            
            <div className="mindmirror-card text-center space-y-4">
              <BookOpen className="w-8 h-8 text-mindmirror-text-light mx-auto" />
              <h3 className="text-lg font-normal text-mindmirror-text">
                AI 감정 분석
              </h3>
              <p className="text-sm text-mindmirror-text-light font-light leading-relaxed">
                내용을 분석해 감정 상태와 인사이트를 제공합니다
              </p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // 로그인된 사용자를 위한 일기 작성 페이지
  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {view === 'journal' ? (
          <SimpleJournalEntry 
            onAnalyze={handleAnalyzeJournal} 
            isLoading={false}
            onDiaryCreated={handleDiaryCreated}
          />
        ) : (
          <AIAnalysis 
            result={analysisResult} 
            onBack={handleBackToJournal}
            isLoading={false}
            aiAnalysisId={currentDiaryId}
          />
        )}
      </div>
      
      {/* 전역 로딩 오버레이 */}
      <LoadingOverlay isVisible={isLoading} message="AI 분석 중입니다..." />
    </Layout>
  );
};

export default Index;
