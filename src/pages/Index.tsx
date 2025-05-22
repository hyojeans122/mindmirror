
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JournalEntry from "@/components/JournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import { useAuth } from "@/hooks/useAuth";
import { analyzeAndSaveJournal } from "@/services/journalService";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";

const Index = () => {
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [entryId, setEntryId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // 분석 결과가 있고 로그인한 상태면 자동으로 분석 뷰로 전환
    if (analysisResult && user) {
      setView('analysis');
    }
  }, [analysisResult, user]);

  const handleAnalyzeJournal = async (text: string) => {
    setIsLoading(true);
    
    try {
      if (user) {
        // 로그인한 경우: 일기 저장 후 분석
        const result = await analyzeAndSaveJournal(text, user.id);
        setAnalysisResult(result.analysis);
        setEntryId(result.entryId);
      } else {
        // 로그인하지 않은 경우: 로컬에서만 분석 (저장 안 함)
        const { analyzeJournal } = await import("@/services/aiService");
        const result = await analyzeJournal(text);
        setAnalysisResult(result);
      }
    } catch (error) {
      console.error("Error analyzing journal:", error);
      // 실제 앱에서는 오류 토스트 메시지 표시
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToJournal = () => {
    setView('journal');
  };

  const handleViewAllEntries = () => {
    navigate("/journal");
  };

  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        {!user && view === 'journal' && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-center justify-between">
            <p className="text-sm text-mindmirror-navy">
              로그인하면 일기를 저장하고 나중에 다시 볼 수 있어요.
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
              <LogIn className="mr-2 h-4 w-4" />
              로그인
            </Button>
          </div>
        )}

        {user && view === 'journal' && (
          <div className="mb-6 flex justify-end">
            <Button variant="outline" size="sm" onClick={handleViewAllEntries}>
              내 일기 모두 보기
            </Button>
          </div>
        )}
        
        {view === 'journal' ? (
          <JournalEntry 
            onAnalyze={handleAnalyzeJournal} 
            isLoading={isLoading}
          />
        ) : (
          <>
            <AIAnalysis 
              result={analysisResult} 
              onBack={handleBackToJournal}
              isLoading={isLoading}
            />
            
            {user && entryId && (
              <div className="mt-8 flex justify-center">
                <Button 
                  variant="outline"
                  onClick={() => navigate(`/entry/${entryId}`)}
                >
                  이 일기 페이지로 이동
                </Button>
              </div>
            )}
          </>
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
