import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import SimpleJournalEntry from "@/components/SimpleJournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import LoadingOverlay from "@/components/LoadingOverlay";
import { analyzeJournal } from "@/services/aiService";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// MindMirror 스타일 메인 페이지 - 일기 작성 및 AI 분석 기능
// 비로그인 사용자는 자동으로 /auth 페이지로 리디렉션
// Difficulty: Mid
// Learning Keywords: Component State, Authentication, Conditional Rendering, Navigation, Auto Redirect

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentDiaryId, setCurrentDiaryId] = useState<string | undefined>(undefined); // 현재 분석 중인 일기 ID

  // 비로그인 사용자를 /auth로 자동 리디렉션
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [user, loading, navigate]);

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

  // 로딩 중이거나 비로그인 상태면 아무것도 렌더링하지 않음 (리디렉션 중)
  if (loading || !user) {
    return null;
  }

  // 로그인된 사용자를 위한 일기 작성 페이지
  return (
    <Layout>
      <div className="mx-auto">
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
