import { useState } from "react";
import Layout from "@/components/Layout";
import SimpleJournalEntry from "@/components/SimpleJournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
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

  const handleAnalyzeJournal = async (text: string) => {
    setIsLoading(true);
    
    try {
      const { result } = await analyzeJournal(text);
      setAnalysisResult(result);
      setView('analysis');
    } catch (error) {
      console.error("Error analyzing journal:", error);
      // In a real app, you would display an error toast here
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToJournal = () => {
    setView('journal');
  };

  // 비로그인 사용자를 위한 랜딩 페이지
  if (!user) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto text-center space-y-12">
          {/* 메인 헤딩 */}
          <div className="space-y-8">
            <h1 className="text-4xl md:text-5xl font-light text-mindmirror-text leading-tight">
              오늘의 마음을 기록해보세요
            </h1>
            <p className="text-base text-mindmirror-text-light max-w-xl mx-auto leading-relaxed font-light">
              지금 이 순간의 생각과 감정을 자유롭게 써내려가며 내면을 들여다보는 시간을 가져보세요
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
            <p className="text-sm text-mindmirror-text-light font-light">
              무료로 시작하고 언제든 멈출 수 있어요
            </p>
          </div>
          
          {/* 기능 미리보기 */}
          <div className="grid md:grid-cols-2 gap-8 mt-20">
            <div className="mindmirror-card text-center space-y-4">
              <CalendarDays className="w-8 h-8 text-mindmirror-text-light mx-auto" />
              <h3 className="text-lg font-normal text-mindmirror-text">
                날짜별 기록 관리
              </h3>
              <p className="text-sm text-mindmirror-text-light font-light leading-relaxed">
                캘린더를 통해 과거의 기록을 쉽게 찾아보고 감정의 변화를 추적해보세요
              </p>
            </div>
            
            <div className="mindmirror-card text-center space-y-4">
              <BookOpen className="w-8 h-8 text-mindmirror-text-light mx-auto" />
              <h3 className="text-lg font-normal text-mindmirror-text">
                AI 감정 분석
              </h3>
              <p className="text-sm text-mindmirror-text-light font-light leading-relaxed">
                작성한 일기를 바탕으로 감정 상태를 분석하고 개인화된 인사이트를 제공합니다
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
        <div className="text-center mb-16">
          <h1 className="text-3xl font-light text-mindmirror-text mb-6">
            오늘의 마음을 기록해보세요
          </h1>
          <p className="text-base text-mindmirror-text-light font-light max-w-xl mx-auto leading-relaxed">
            지금 이 순간의 생각과 감정을 자유롭게 써내려가며 내면을 들여다보는 시간을 가져보세요
          </p>
        </div>
        
        {view === 'journal' ? (
          <SimpleJournalEntry 
            onAnalyze={handleAnalyzeJournal} 
            isLoading={isLoading}
          />
        ) : (
          <AIAnalysis 
            result={analysisResult} 
            onBack={handleBackToJournal}
            isLoading={isLoading}
            aiAnalysisId={undefined}
          />
        )}
      </div>
    </Layout>
  );
};

export default Index;
