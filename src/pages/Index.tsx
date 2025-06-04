import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import SimpleJournalEntry from "@/components/SimpleJournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import LoadingOverlay from "@/components/LoadingOverlay";
import { analyzeJournal } from "@/services/aiService";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";

// MindMirror 스타일 메인 페이지 - 일기 작성 및 AI 분석 기능
// 비로그인 사용자는 자동으로 /auth 페이지로 리디렉션
// Difficulty: Mid
// Learning Keywords: Component State, Authentication, Conditional Rendering, Navigation, Auto Redirect

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentDiaryId, setCurrentDiaryId] = useState<string | undefined>(undefined); // 현재 분석 중인 일기 ID

  // 비로그인 사용자를 /auth로 자동 리디렉션
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [user, loading, navigate]);

  const handleAnalyzeJournal = async (text: string, diaryId?: string) => {
    // AI 분석을 위한 사용자 인증 확인
    if (!user) {
      toast({
        title: "로그인이 필요합니다",
        description: "AI 분석을 위해 로그인해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeJournal(text, diaryId, user?.id);
      setAnalysisResult(result);
      setCurrentDiaryId(diaryId); // 일기 ID 저장
      
      // 분석 완료 후 분석 결과 화면으로 전환
      setView('analysis');
    } catch (error) {
      console.error('AI 분석 오류:', error);
      toast({
        title: "AI 분석 실패",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBackToJournal = () => {
    setView('journal');
    setCurrentDiaryId(undefined); // 일기 ID 초기화
  };

  const handleDiaryCreated = () => {
    // 일기가 생성되었을 때의 처리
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
      <LoadingOverlay isVisible={isAnalyzing} message="AI 분석 중입니다..." />
    </Layout>
  );
};

export default Index;
