import { useState } from "react";
import Layout from "@/components/Layout";
import EnhancedJournalEntry from "@/components/EnhancedJournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import { analyzeJournal } from "@/services/aiService";

// 메인 페이지 - 일기 작성 및 AI 분석 기능
// Difficulty: Mid
// Learning Keywords: Component State, Authentication, Conditional Rendering, Navigation

const Index = () => {
  const [view, setView] = useState<'journal' | 'analysis'>('journal');
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
    <Layout>
      {view === 'journal' ? (
        <EnhancedJournalEntry 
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
    </Layout>
  );
};

export default Index;
