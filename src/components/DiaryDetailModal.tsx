import React, { useState } from 'react';
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { X, Brain, Calendar, Clock, ChevronRight, Trash2, MoreVertical } from "lucide-react";
import { getAIAnalysisByDiaryId } from '@/services/aiAnalysisService';
import { analyzeJournal } from '@/services/aiService';
import { deleteDiary } from '@/services/diary';
import { useToast } from "@/hooks/use-toast";
import { supabase } from '@/integrations/supabase/client';
import AIAnalysis, { AIAnalysisResult } from './AIAnalysis';
import LoadingOverlay from './LoadingOverlay';
import type { Database } from '@/integrations/supabase/types';
import { useNavigate } from 'react-router-dom';

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

// 확장된 일기 타입 (is_analyzed 필드 포함)
interface ExtendedDiaryRow extends Omit<DiaryRow, 'is_analyzed'> {
  is_analyzed?: boolean;
}

interface DiaryDetailModalProps {
  diary: ExtendedDiaryRow;
  isOpen: boolean;
  onClose: () => void;
  // 현재 페이지 위치 추적을 위한 새로운 props
  currentPage?: string; // 'home', 'calendar', 'diary', 'dashboard' 등
  // 일기 작성 직후 분석인지 여부
  isAfterWriting?: boolean;
  // 일기 삭제 후 목록 새로고침을 위한 콜백
  onDiaryDeleted?: () => void;
}

// 일기 상세 보기 모달 컴포넌트 - PC와 모바일에 최적화된 반응형 디자인
const DiaryDetailModal: React.FC<DiaryDetailModalProps> = ({ 
  diary, 
  isOpen, 
  onClose, 
  currentPage = 'home',
  isAfterWriting = false,
  onDiaryDeleted 
}) => {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResult | null>(null);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  // 분석 완료 상태를 컴포넌트 내부에서 관리 - 실시간 UI 업데이트를 위함
  const [isAnalyzed, setIsAnalyzed] = useState(diary.is_analyzed || false);
  // 삭제 확인 다이얼로그 상태
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // 메뉴 드롭다운 상태
  const [showMenu, setShowMenu] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // 분석 모달에서 X 버튼 클릭 시 네비게이션 처리
  const handleAnalysisClose = () => {
    setShowAnalysis(false);
    
    // 일기 작성 직후 분석 보기인 경우 캘린더로 이동
    if (isAfterWriting) {
      onClose(); // 먼저 모달 닫기
      navigate('/calendar');
    }
    // 그 외의 경우는 원래 위치로 돌아가기 (모달만 닫기)
  };

  // 일기 삭제 처리
  const handleDeleteDiary = async () => {
    setIsDeleting(true);
    try {
      await deleteDiary(diary.id);
      
      toast({
        title: "일기가 삭제되었습니다",
        description: "선택한 일기가 성공적으로 삭제되었습니다.",
      });

      // 모달 닫기
      onClose();
      
      // 상위 컴포넌트에 삭제 완료 알림 (목록 새로고침용)
      if (onDiaryDeleted) {
        onDiaryDeleted();
      }
      
      // 삭제 확인 다이얼로그 닫기
      setShowDeleteConfirm(false);
      
    } catch (error) {
      console.error('일기 삭제 오류:', error);
      toast({
        title: "일기 삭제 실패",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // AI 분석 결과 조회
  const handleViewAnalysis = async () => {
    if (!isAnalyzed) return;
    
    setIsLoadingAnalysis(true);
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
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  // AI 분석 실행
  const handleAnalyze = async () => {
    if (diary.content.length < 50) {
      toast({
        title: "내용이 너무 짧습니다",
        description: "AI 분석을 위해 최소 50자 이상 작성해주세요.",
        variant: "destructive",
      });
      return;
    }

    // 사용자 ID 가져오기 - 데이터베이스 업데이트를 위해 필요
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "로그인이 필요합니다",
        description: "AI 분석을 위해 다시 로그인해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingAnalysis(true);
    try {
      // 사용자 ID와 함께 AI 분석 실행 - 데이터베이스 is_analyzed 값 업데이트를 위함
      const result = await analyzeJournal(diary.content, diary.id, user.id);
      setAnalysisResult(result);
      setShowAnalysis(true);
      // 분석 완료 후 상태 업데이트 - 버튼을 "분석 보기"로 변경하기 위함
      setIsAnalyzed(true);
    } catch (error) {
      console.error('AI 분석 오류:', error);
      toast({
        title: "AI 분석 실패",
        description: error instanceof Error ? error.message : "다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  if (!isOpen) return null;

  // AI 분석 결과 표시 중인 경우
  if (showAnalysis && analysisResult) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 max-md:p-0">
        <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto max-md:w-screen max-md:h-screen max-md:rounded-none max-md:max-w-none max-md:max-h-none">
          <div className="p-6 max-md:p-3 max-md:h-full max-md:flex max-md:flex-col">
            <div className="flex justify-between items-center mb-4 max-md:mb-3">
              <h2 className="text-2xl font-bold text-mindmirror-navy max-md:text-lg">AI 분석 결과</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleAnalysisClose}
                className="text-gray-500 hover:text-gray-700 p-3 hover:bg-gray-100"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            <div className="max-md:flex-1 max-md:overflow-y-auto">
              <AIAnalysis 
                result={analysisResult} 
                onBack={handleAnalysisClose}
                isLoading={false}
                aiAnalysisId={currentAnalysisId || undefined}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* AI 분석 로딩 오버레이 - 모달 위에 표시 */}
      <LoadingOverlay 
        isVisible={isLoadingAnalysis} 
        message="AI가 일기를 분석하고 있습니다..."
      />
      
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 
                      max-md:p-0 md:p-4" style={{ marginTop: 0 }}>
        <div className="bg-white relative min-h-[80vh]
                        max-md:w-screen max-md:h-screen max-md:rounded-none max-md:overflow-y-auto
                        md:rounded-lg md:w-full md:max-w-3xl md:max-h-[98vh] md:overflow-hidden">
          
          {/* 헤더 */}
          <div className="sticky top-0 bg-white border-b border-gray-200 z-10 
                          px-6 py-4 max-md:px-4 max-md:py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-mindmirror-navy truncate max-md:text-lg">
                    {diary.title}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1 max-md:text-xs">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 max-md:h-3 max-md:w-3" />
                      <span>{format(new Date(diary.entry_date), 'yyyy년 M월 d일 (E)', { locale: ko })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 max-md:h-3 max-md:w-3" />
                      <span>{format(new Date(diary.created_at), 'HH:mm')}</span>
                    </div>
                  </div>
                </div>
                
                {/* 버튼 그룹 - 분석 + 메뉴 */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* 분석 버튼 */}
                  {isAnalyzed ? (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleViewAnalysis}
                      disabled={isLoadingAnalysis}
                      className="text-gray-700 border-gray-400 hover:bg-gray-100 hover:text-gray-800 max-md:text-xs max-md:px-2"
                    >
                      {isLoadingAnalysis ? "로딩..." : "AI 분석 보기"}
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  ) : (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleAnalyze}
                      disabled={isLoadingAnalysis}
                      className="text-gray-700 border-gray-400 hover:bg-gray-100 hover:text-gray-800 max-md:text-xs max-md:px-2"
                    >
                      {isLoadingAnalysis ? "분석 중..." : "AI 분석하기"}
                    </Button>
                  )}
                  
                  {/* 메뉴 버튼 */}
                  <div className="relative">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowMenu(!showMenu)}
                      disabled={isDeleting || isLoadingAnalysis}
                      className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                    
                    {/* 드롭다운 메뉴 */}
                    {showMenu && (
                      <>
                        {/* 배경 클릭으로 메뉴 닫기 */}
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setShowMenu(false)}
                        />
                        
                        {/* 메뉴 내용 */}
                        <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[120px]">
                          <button
                            onClick={() => {
                              setShowMenu(false);
                              setShowDeleteConfirm(true);
                            }}
                            disabled={isDeleting || isLoadingAnalysis}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150 flex items-center gap-2"
                          >
                            <Trash2 className="w-3 h-3" />
                            삭제
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="sm"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 p-3 ml-2 hover:bg-gray-100"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* 본문 내용 */}
          <div className="p-6 max-md:p-4 md:overflow-y-auto md:max-h-[calc(98vh-120px)]">
            <div className="max-md:mx-0 md:max-w-none">
              <div className="whitespace-pre-wrap leading-relaxed text-gray-700 
                              max-md:text-base max-md:leading-7 
                              md:text-lg md:leading-8">
                {diary.content}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] 
                        max-md:p-4 md:p-4">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 
                          max-md:mx-2 max-md:max-w-sm">
            <div className="p-6 max-md:p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-4 h-4 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 max-md:text-base">
                  일기 삭제
                </h3>
              </div>
              
              <div className="mb-6 max-md:mb-4">
                <p className="text-gray-700 text-sm max-md:text-xs">
                  <strong>"{diary.title}"</strong> 일기를 정말 삭제하시겠습니까?
                </p>
                <p className="text-gray-500 text-xs mt-2 max-md:mt-1">
                  삭제된 일기는 복구할 수 없습니다.
                </p>
              </div>
              
              <div className="flex gap-3 justify-end max-md:gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="max-md:text-xs"
                >
                  취소
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeleteDiary}
                  disabled={isDeleting}
                  className="max-md:text-xs"
                >
                  {isDeleting ? "삭제 중..." : "삭제"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DiaryDetailModal; 