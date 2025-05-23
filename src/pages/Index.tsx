import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JournalEntry from "@/components/JournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import { analyzeJournal } from "@/services/aiService";
import { Button } from "@/components/ui/button";
import { CalendarDays, LogIn, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

// 메인 페이지 - 일기 작성 및 AI 분석 기능
// Difficulty: Mid
// Learning Keywords: Component State, Authentication, Conditional Rendering, Navigation

const Index = () => {
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const handleAnalyzeJournal = async (text: string) => {
    setIsLoading(true);
    
    try {
      const result = await analyzeJournal(text);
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

  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      
      <div className="bg-mindmirror-light-blue/30 py-3">
        <div className="max-w-5xl mx-auto px-4 flex justify-end space-x-2">
          <Link to="/calendar">
            <Button variant="outline" size="sm" className="bg-white">
              <CalendarDays className="mr-2 h-4 w-4" />
              일기 캘린더
            </Button>
          </Link>
          
          {user ? (
            <Link to="/profile">
              <Button variant="outline" size="sm" className="bg-white">
                <User className="mr-2 h-4 w-4" />
                마이페이지
              </Button>
            </Link>
          ) : (
            <Link to="/auth">
              <Button variant="outline" size="sm" className="bg-white">
                <LogIn className="mr-2 h-4 w-4" />
                로그인
              </Button>
            </Link>
          )}
        </div>
      </div>
      
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        {view === 'journal' ? (
          <JournalEntry 
            onAnalyze={handleAnalyzeJournal} 
            isLoading={isLoading}
          />
        ) : (
          <AIAnalysis 
            result={analysisResult} 
            onBack={handleBackToJournal}
            isLoading={isLoading}
          />
        )}
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
