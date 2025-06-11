import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar, ChevronRight, Search, Filter, Plus, Sparkles, Brain, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Layout from "@/components/Layout";
import LoadingOverlay from "@/components/LoadingOverlay";
import DiaryDetailModal from "@/components/DiaryDetailModal";
import { getDiaries } from '@/services/diary';
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import type { Database } from '@/integrations/supabase/types';
import { analyzeJournal } from '@/services/aiService';
import AIAnalysis, { AIAnalysisResult } from '@/components/AIAnalysis';
import { getAIAnalysisByDiaryId } from '@/services/aiAnalysisService';

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

// 확장된 일기 타입 (is_analyzed 필드 포함)
interface ExtendedDiaryRow extends Omit<DiaryRow, 'is_analyzed'> {
  is_analyzed?: boolean;
}

const Diary = () => {
  const [diaries, setDiaries] = useState<ExtendedDiaryRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [analyzingDiary, setAnalyzingDiary] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [showAnalysis, setShowAnalysis] = useState<boolean>(false);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  
  // 일기 상세 모달 상태
  const [selectedDiary, setSelectedDiary] = useState<ExtendedDiaryRow | null>(null);
  const [showDiaryModal, setShowDiaryModal] = useState<boolean>(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const ITEMS_PER_PAGE = 10;

  // 일기 목록 로드
  const loadDiaries = async (page: number = 1, reset: boolean = false) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const offset = (page - 1) * ITEMS_PER_PAGE;
      const newDiaries = await getDiaries(ITEMS_PER_PAGE, offset);
      
      // 데이터베이스에서 받은 실제 is_analyzed 값을 사용
      const extendedDiaries: ExtendedDiaryRow[] = newDiaries.map(diary => ({
        ...diary,
        is_analyzed: diary.is_analyzed || false // 실제 DB 값 사용
      }));
      
      if (reset) {
        setDiaries(extendedDiaries);
      } else {
        setDiaries(prev => [...prev, ...extendedDiaries]);
      }
      
      setHasMore(newDiaries.length === ITEMS_PER_PAGE);
      setCurrentPage(page);
    } catch (error) {
      console.error('일기 목록 로드 오류:', error);
      toast({
        title: "일기 목록을 불러올 수 없습니다",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 초기 로드
  useEffect(() => {
    if (user) {
      loadDiaries(1, true);
    }
  }, [user]);

  // 모바일 CSS 클래스 추가/제거
  useEffect(() => {
    document.body.classList.add('diary-list-mobile');
    return () => {
      document.body.classList.remove('diary-list-mobile');
    };
  }, []);

  // 검색 필터링
  const filteredDiaries = diaries.filter(diary => {
    if (!searchTerm) return true;
    return diary.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           diary.content.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // 정렬 - DB에서 이미 최신순으로 정렬되어 오므로 필요한 경우만 재정렬
  const sortedDiaries = [...filteredDiaries].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        // DB에서 이미 최신순 정렬이므로 그대로 사용 (정렬 안함)
        return 0;
      case "oldest":
        return new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime();
      case "title":
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  // 더 보기
  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      loadDiaries(currentPage + 1, false);
    }
  };

  // AI 분석 실행
  const handleAnalyzeDiary = async (diary: ExtendedDiaryRow) => {
    setAnalyzingDiary(diary.id);
    try {
      // analyzeJournal 함수가 이제 분석 결과를 자동으로 저장하므로 단순화
      const result = await analyzeJournal(diary.content, diary.id, user?.id);
      setAnalysisResult(result);
      setCurrentAnalysisId(diary.id); // 일기 ID를 분석 ID로 사용
      setShowAnalysis(true);
      
      // 일기 목록에서 해당 일기의 is_analyzed 상태 업데이트
      setDiaries(prevDiaries => 
        prevDiaries.map(d => 
          d.id === diary.id ? { ...d, is_analyzed: true } : d
        )
      );
      
      // 성공 토스트 제거 - 분석 결과를 바로 확인할 수 있으므로 불필요한 알림
    } catch (error) {
      console.error('AI 분석 오류:', error);
      toast({
        title: "AI 분석 실패",
        description: "분석 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setAnalyzingDiary(null);
    }
  };

  // 저장된 AI 분석 결과 조회
  const handleViewAnalysis = async (diary: ExtendedDiaryRow) => {
    if (!diary.is_analyzed) return;
    
    try {
      const savedAnalysisData = await getAIAnalysisByDiaryId(diary.id);
      if (savedAnalysisData) {
        setAnalysisResult(savedAnalysisData.result);
        setCurrentAnalysisId(savedAnalysisData.analysisId);
        setShowAnalysis(true);
      } else {
        toast({
          title: "분석 결과를 찾을 수 없습니다",
          description: "저장된 AI 분석 결과가 없습니다.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('저장된 AI 분석 조회 오류:', error);
      toast({
        title: "분석 결과 조회 실패",
        description: "저장된 분석 결과를 불러올 수 없습니다.",
        variant: "destructive",
      });
    }
  };

  // 일기 내용 미리보기 (첫 100자)
  const getPreview = (content: string) => {
    return content.length > 100 ? content.substring(0, 100) + "..." : content;
  };

  // 일기 카드 클릭 핸들러
  const handleDiaryClick = async (diary: ExtendedDiaryRow) => {
    // AI 분석 여부 확인 (이미 DB에서 가져온 is_analyzed 값 사용)
    setSelectedDiary(diary);
    setShowDiaryModal(true);
  };

  // 비회원용 빈 상태 컴포넌트
  const GuestEmptyState = () => (
    <div className="text-center py-12 max-md:py-8">
      <BookOpen className="h-20 w-20 text-gray-300 mx-auto mb-6 max-md:h-16 max-md:w-16 max-md:mb-4" />
      <h3 className="text-2xl font-semibold text-gray-700 mb-4 max-md:text-xl max-md:mb-3">아직 작성된 일기가 없습니다</h3>
      <p className="text-gray-500 mb-6 max-md:text-sm max-md:mb-4">
        MindMirror와 함께 첫 번째 일기를 작성해보세요.<br />
        AI가 당신의 감정을 분석하고 성찰 질문을 제공합니다.
      </p>
      <Link to="/auth">
        <Button className="bg-mindmirror-navy hover:bg-mindmirror-navy/90 max-md:text-sm">
          <Plus className="h-4 w-4 mr-2" />
          일기 작성하러 가기
        </Button>
      </Link>
    </div>
  );

  // 로딩 스켈레톤
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <Card key={i}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <Layout maxWidth="lg">
      <div className="space-y-4">
        {/* 헤더 */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div className="text-center w-full">
            <h1 className="text-3xl font-bold text-mindmirror-navy">
              내 일기
            </h1>
            <p className="text-mindmirror-navy/70 mt-1">
              지금까지 작성한 일기들을 확인해보세요
            </p>
          </div>
        </div>

        {/* 검색 및 필터 */}
        {user && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Input
                    placeholder="일기 제목이나 내용으로 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">최신순</SelectItem>
                      <SelectItem value="oldest">오래된순</SelectItem>
                      <SelectItem value="title">제목순</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 일기 목록 */}
        {!user ? (
          <Card>
            <CardContent className="pt-6">
              <GuestEmptyState />
            </CardContent>
          </Card>
        ) : isLoading && diaries.length === 0 ? (
          <LoadingSkeleton />
        ) : sortedDiaries.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  {searchTerm ? "검색 결과가 없습니다" : "아직 작성된 일기가 없습니다"}
                </h3>
                <p className="text-gray-500 mb-6">
                  {searchTerm 
                    ? "다른 검색어로 시도해보세요" 
                    : "홈페이지에서 일기를 작성해보세요!"
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sortedDiaries.map((diary) => (
              <Card 
                key={diary.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleDiaryClick(diary)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg text-mindmirror-navy">
                        {diary.title}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        {format(new Date(diary.entry_date), "yyyy년 M월 d일 (E)", { locale: ko })}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 leading-relaxed">
                    {getPreview(diary.content)}
                  </p>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <span className="text-sm text-gray-500">
                      {format(new Date(diary.created_at), "HH:mm에 작성", { locale: ko })}
                    </span>
                    <div className="flex gap-2">
                      {!diary.is_analyzed ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAnalyzeDiary(diary);
                          }}
                          disabled={analyzingDiary === diary.id}
                          className="text-mindmirror-navy border-mindmirror-navy hover:bg-mindmirror-navy hover:text-white"
                        >
                          {analyzingDiary === diary.id ? (
                            <>
                              분석 중...
                            </>
                          ) : (
                            <>
                              AI 분석
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewAnalysis(diary);
                          }}
                          className="text-green-700 border-green-700 hover:bg-green-700 hover:text-white"
                        >
                          분석 보기
                          <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* 더 보기 버튼 */}
            {hasMore && !searchTerm && (
              <div className="text-center pt-4">
                <Button 
                  variant="outline" 
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  className="min-w-32"
                >
                  {isLoading ? "로딩 중..." : "더 보기"}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* 통계 정보 */}
        {sortedDiaries.length > 0 && (
          <Card className="bg-mindmirror-light-blue/10">
            <CardContent className="pt-6">
              <div className="flex justify-center items-center gap-8 text-center">
                <div>
                  <div className="text-2xl font-bold text-mindmirror-navy">
                    {diaries.length}
                  </div>
                  <div className="text-sm text-mindmirror-navy/70">
                    총 일기 수
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-mindmirror-navy">
                    {diaries.filter(d => d.is_analyzed).length}
                  </div>
                  <div className="text-sm text-mindmirror-navy/70">
                    AI 분석 완료
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-mindmirror-navy">
                    {Math.round((diaries.filter(d => d.is_analyzed).length / diaries.length) * 100) || 0}%
                  </div>
                  <div className="text-sm text-mindmirror-navy/70">
                    분석 완료율
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI 분석 결과 모달 */}
        {showAnalysis && analysisResult && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-mindmirror-navy">AI 분석 결과</h2>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowAnalysis(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </Button>
                </div>
                                 <AIAnalysis 
                   result={analysisResult} 
                   onBack={() => setShowAnalysis(false)}
                   isLoading={false}
                   aiAnalysisId={currentAnalysisId || undefined}
                 />
              </div>
            </div>
          </div>
        )}

        {/* 일기 상세 보기 모달 */}
        {showDiaryModal && selectedDiary && (
          <DiaryDetailModal
            diary={selectedDiary}
            isOpen={showDiaryModal}
            onClose={() => setShowDiaryModal(false)}
            currentPage="diary"
            onDiaryDeleted={() => {
              // 일기 삭제 후 목록 새로고침
              loadDiaries(1, true);
            }}
          />
        )}
      </div>
      
      {/* 전역 로딩 오버레이 */}
      <LoadingOverlay isVisible={!!analyzingDiary} message="AI 분석 중입니다..." />
    </Layout>
  );
};

export default Diary; 