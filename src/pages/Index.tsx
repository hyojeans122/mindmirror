
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JournalEntry from "@/components/JournalEntry";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import { analyzeJournal } from "@/services/aiService";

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
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      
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
