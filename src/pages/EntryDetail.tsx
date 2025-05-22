
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AIAnalysis, { AIAnalysisResult } from "@/components/AIAnalysis";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface JournalEntry {
  id: string;
  content: string;
  created_at: string;
}

const EntryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    const fetchEntryAndAnalysis = async () => {
      try {
        setLoading(true);
        
        // 일기 항목 가져오기
        const { data: entryData, error: entryError } = await supabase
          .from("journal_entries")
          .select("*")
          .eq("id", id)
          .single();

        if (entryError) throw entryError;
        setEntry(entryData);

        // AI 분석 결과 가져오기
        const { data: analysisData, error: analysisError } = await supabase
          .from("ai_analyses")
          .select("*")
          .eq("entry_id", id)
          .single();

        if (analysisError && analysisError.code !== 'PGRST116') {
          // PGRST116는 결과가 없을 때 발생하는 오류이므로 무시
          throw analysisError;
        }

        if (analysisData) {
          // emotions 필드가 JSON 형식으로 저장되어 있으므로 변환이 필요합니다
          const formattedAnalysis: AIAnalysisResult = {
            emotions: Array.isArray(analysisData.emotions) 
              ? analysisData.emotions 
              : [], // 빈 배열로 기본값 설정
            summary: analysisData.summary || "",
            reflection: analysisData.reflection || "",
            encouragement: analysisData.encouragement || ""
          };
          
          setAnalysis(formattedAnalysis);
        }
      } catch (error) {
        console.error("데이터를 가져오는 중 오류 발생:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEntryAndAnalysis();
  }, [id, user, navigate]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "yyyy년 MM월 dd일 EEEE", { locale: ko });
  };

  const handleBack = () => {
    navigate("/journal");
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-mindmirror-beige">
        <Header />
        <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-mindmirror-blue" />
            <p className="mt-4 text-lg text-mindmirror-navy">일기를 불러오는 중...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="flex flex-col min-h-screen bg-mindmirror-beige">
        <Header />
        <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
          <Button variant="ghost" onClick={handleBack} className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            돌아가기
          </Button>
          <div className="text-center py-12">
            <h2 className="text-2xl font-medium text-mindmirror-navy mb-2">일기를 찾을 수 없습니다</h2>
            <p className="text-muted-foreground">요청하신 일기가 존재하지 않거나 접근 권한이 없습니다.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={handleBack} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          목록으로 돌아가기
        </Button>

        {entry && (
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-medium text-mindmirror-navy mb-2">
                {formatDate(entry.created_at)}
              </h2>
              
              <div className="paper min-h-[250px] w-full mb-8">
                <div className="border-none resize-none min-h-[200px] bg-transparent p-6 pl-10 whitespace-pre-wrap">
                  {entry.content}
                </div>
              </div>
            </div>

            {analysis ? (
              <AIAnalysis result={analysis} onBack={() => {}} isLoading={false} />
            ) : (
              <div className="text-center py-8 border rounded-lg bg-gray-50">
                <p className="text-muted-foreground">이 일기에 대한 AI 분석 결과가 아직 없습니다.</p>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EntryDetail;
