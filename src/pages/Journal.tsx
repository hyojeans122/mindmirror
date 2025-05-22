
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, ChevronRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface JournalEntry {
  id: string;
  content: string;
  created_at: string;
  has_analysis: boolean;
}

const Journal = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    const fetchEntries = async () => {
      try {
        setLoading(true);
        
        // 일기 항목을 가져옴
        const { data: journalData, error: journalError } = await supabase
          .from("journal_entries")
          .select("id, content, created_at")
          .order("created_at", { ascending: false });

        if (journalError) throw journalError;

        // AI 분석이 있는 일기 항목 확인
        const { data: analysisData, error: analysisError } = await supabase
          .from("ai_analyses")
          .select("entry_id");

        if (analysisError) throw analysisError;

        // 분석 데이터와 일기 데이터를 결합
        const analysisEntryIds = new Set(analysisData.map(item => item.entry_id));
        
        const entriesWithAnalysisFlag = journalData.map(entry => ({
          ...entry,
          has_analysis: analysisEntryIds.has(entry.id)
        }));

        setEntries(entriesWithAnalysisFlag);
      } catch (error) {
        console.error("일기 데이터를 가져오는 중 오류 발생:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, [user, navigate]);

  const handleNewEntry = () => {
    navigate("/");
  };

  const handleViewEntry = (id: string) => {
    navigate(`/entry/${id}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "yyyy년 MM월 dd일 EEEE", { locale: ko });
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

  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-mindmirror-navy">내 일기 목록</h1>
          <Button 
            onClick={handleNewEntry}
            className="bg-mindmirror-blue hover:bg-mindmirror-navy"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            새 일기 작성
          </Button>
        </div>

        {entries.length === 0 ? (
          <Card className="border-dashed border-2 border-gray-300 bg-gray-50">
            <CardContent className="py-10 flex flex-col items-center justify-center">
              <p className="text-center text-muted-foreground mb-4">아직 작성한 일기가 없습니다.</p>
              <Button 
                onClick={handleNewEntry}
                className="bg-mindmirror-blue hover:bg-mindmirror-navy"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                첫 일기 작성하기
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {entries.map((entry) => (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{formatDate(entry.created_at)}</CardTitle>
                  <CardDescription>
                    {entry.has_analysis ? "AI 분석 완료" : "AI 분석 없음"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pb-2">
                  <p className="line-clamp-2 text-sm text-gray-600">
                    {entry.content}
                  </p>
                </CardContent>
                <CardFooter className="flex justify-end pt-0">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-mindmirror-blue hover:text-mindmirror-navy hover:bg-blue-50"
                    onClick={() => handleViewEntry(entry.id)}
                  >
                    보기
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Journal;
