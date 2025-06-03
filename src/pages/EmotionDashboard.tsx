// 감정 시각화 대시보드 페이지 - 미니멀 디자인 적용
// 내용 중심의 단순하고 명확한 UI
// Difficulty: Mid
// Learning Keywords: React Hook, 데이터 페칭, 대시보드 설계, 미니멀 디자인

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { subDays, format } from 'date-fns';
import { ko } from 'date-fns/locale';
import Layout from '@/components/Layout';

// 감정 시각화 컴포넌트들 import
import EmotionTimeSeriesChart from '@/components/dashboard/EmotionTimeSeriesChart';
import EmotionDistributionChart from '@/components/dashboard/EmotionDistributionChart';
import {
  fetchEmotionData,
  generateTimeSeriesData,
  generateDistributionData,
  analyzeMoodTrend,
  EmotionData
} from '@/services/emotionAnalytics';

interface EmotionDashboardProps {
  onBack?: () => void;
}

// 기간 선택 옵션들
const DATE_RANGES = [
  { label: '7일', days: 7 },
  { label: '30일', days: 30 },
  { label: '90일', days: 90 },
  { label: '전체', days: 0 }
];

/**
 * 감정 시각화 대시보드 컴포넌트
 * 미니멀한 디자인으로 사용자의 감정 데이터를 시각화
 */
const EmotionDashboard: React.FC<EmotionDashboardProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [selectedRange, setSelectedRange] = useState<number>(30);
  const [emotionData, setEmotionData] = useState<EmotionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartHeight, setChartHeight] = useState(400);
  
  // 반응형 차트 높이 설정
  useEffect(() => {
    const updateChartHeight = () => {
      setChartHeight(window.innerWidth < 768 ? 300 : 400);
    };
    
    updateChartHeight();
    window.addEventListener('resize', updateChartHeight);
    
    return () => window.removeEventListener('resize', updateChartHeight);
  }, []);

  // 날짜 범위 계산 - 미래 일기도 포함하도록 수정
  const today = new Date();
  // "전체" 기간(selectedRange === 0)일 때는 startDate를 null로 설정하여 모든 데이터 조회
  const startDate = selectedRange === 0 ? null : subDays(today, selectedRange);
  // endDate를 충분히 미래로 설정하여 모든 일기를 포함
  const endDate = new Date('2030-12-31'); // 충분히 미래 날짜로 설정

  // 감정 데이터 로딩
  const loadEmotionData = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await fetchEmotionData(user.id, startDate, endDate);
      setEmotionData(data);
    } catch (err) {
      console.error('감정 데이터 로딩 실패:', err);
      setError('감정 데이터를 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // 컴포넌트 마운트 시 및 기간 변경 시 데이터 로딩
  useEffect(() => {
    loadEmotionData();
  }, [user, selectedRange]);

  // 차트용 데이터 생성
  const timeSeriesData = generateTimeSeriesData(emotionData);
  const distributionData = generateDistributionData(emotionData);
  const moodTrend = analyzeMoodTrend(emotionData);

  // 비회원용 빈 상태 컴포넌트
  const GuestEmptyState = () => (
    <div className="text-center py-12">
      <div className="mindmirror-card max-w-md mx-auto p-8">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
          <span className="text-2xl">📊</span>
        </div>
        <h3 className="text-xl font-semibold text-mindmirror-text mb-3">감정 분석 대시보드</h3>
        <p className="text-mindmirror-text-light mb-6 leading-relaxed">
          로그인하고 일기를 작성하면<br />
          AI가 분석한 감정 패턴을 확인할 수 있어요
        </p>
        <Button 
          onClick={() => window.location.href = '/auth'}
          className="mindmirror-btn"
        >
          일기 작성하러 가기
        </Button>
      </div>
    </div>
  );

  // 로딩 상태
  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-3 md:px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center space-y-4">
              <div className="w-8 h-8 mx-auto border-2 border-mindmirror-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-mindmirror-text">감정 데이터를 분석하고 있습니다...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-3 md:px-6 py-8">
          <div className="text-center space-y-4">
            <div className="mindmirror-card p-6">
              <p className="text-red-600 mb-4">{error}</p>
              <Button 
                onClick={loadEmotionData} 
                className="mindmirror-btn"
              >
                다시 시도
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto py-8 space-y-6">
        {/* 헤더 영역 */}
        <div className="space-y-6">
          {onBack && (
            <div className="flex justify-start">
              <Button 
                variant="ghost" 
                onClick={onBack} 
                className="text-mindmirror-text hover:text-mindmirror-primary"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                뒤로
              </Button>
            </div>
          )}
          
          <div className="text-center space-y-3">
            <h1 className="text-2xl md:text-3xl font-bold text-mindmirror-text">
              분석 대시보드
            </h1>
            <p className="text-mindmirror-text-light">
              AI가 분석한 나의 감정 패턴을 확인해보세요
            </p>
          </div>
          
          {/* 기간 선택 */}
          <div className="flex justify-center">
            <div className="mindmirror-card p-1">
              <div className="flex gap-1">
                {DATE_RANGES.map((range) => (
                  <Button
                    key={range.days}
                    variant="ghost"
                    size="sm"
                    className={`px-4 py-2 rounded-md text-sm ${
                      selectedRange === range.days 
                        ? 'bg-mindmirror-primary text-white' 
                        : 'text-mindmirror-text hover:text-mindmirror-primary'
                    }`}
                    onClick={() => setSelectedRange(range.days)}
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 데이터가 없는 경우 */}
        {!user ? (
          <GuestEmptyState />
        ) : emotionData.length === 0 && (
          <GuestEmptyState />
        )}

        {emotionData.length > 0 && (
          <>
            {/* 주요 통계 카드들 - 모바일 최적화 */}
            <div className="grid grid-cols-2 gap-3 md:gap-6">
              <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-4 md:p-6 text-center">
                <p className="text-2xl md:text-3xl font-bold text-mindmirror-text mb-1">{emotionData.length}</p>
                <p className="text-sm text-mindmirror-text-light">총 일기 수</p>
                <p className="text-xs text-mindmirror-text-light/70 mt-1">(AI 분석 완료)</p>
              </div>
              
              <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-4 md:p-6 text-center">
                <p className="text-2xl md:text-3xl font-bold text-mindmirror-text mb-1">
                  {selectedRange === 0 ? '전체' : `${selectedRange}일`}
                </p>
                <p className="text-sm text-mindmirror-text-light">분석 기간</p>
              </div>
            </div>

            {/* 차트 영역 */}
            <div className="space-y-6">
              {/* 감정 변화 추이 - 일단 주석 처리 (4번 요청사항) */}
              {/*
              <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-6">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-semibold text-mindmirror-text mb-2">감정 변화 추이</h2>
                  <p className="text-mindmirror-text-light">시간에 따른 감정의 흐름을 확인해보세요</p>
                </div>
                <EmotionTimeSeriesChart 
                  data={timeSeriesData}
                  height={chartHeight}
                />
              </div>
              */}

              {/* 하단 그리드 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 감정 통계 */}
                <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-6">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold text-mindmirror-text mb-2">감정 통계</h2>
                    <p className="text-mindmirror-text-light">일기에서 가장 많이 나타난 감정들</p>
                  </div>
                  
                  <div className="space-y-4">
                    {distributionData.slice(0, 5).map((emotion, index) => (
                      <div key={emotion.emotion} className="bg-mindmirror-bg rounded-lg p-3 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                            index === 0 ? 'bg-blue-500' :
                            index === 1 ? 'bg-green-500' :
                            index === 2 ? 'bg-yellow-500' :
                            index === 3 ? 'bg-purple-500' :
                            'bg-gray-400'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <span className="font-medium text-mindmirror-text">{emotion.emotion}</span>
                            {emotion.diaryCount && (
                              <p className="text-xs text-mindmirror-text-light">
                                {emotion.diaryCount}개 일기에서 등장
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-mindmirror-text font-medium">
                            {emotion.percentage}%
                          </span>
                          <p className="text-xs text-mindmirror-text-light">
                            {emotion.count}회
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 감정 다양성 분석 */}
                <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-6">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold text-mindmirror-text mb-2">감정 다양성</h2>
                    <p className="text-mindmirror-text-light">얼마나 다양한 감정을 경험했는지</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-3 bg-mindmirror-primary rounded-full flex items-center justify-center">
                        <span className="text-xl font-bold text-white">{distributionData.length}</span>
                      </div>
                      <p className="text-mindmirror-text">가지 감정을 경험했어요</p>
                      <p className="text-sm text-mindmirror-text-light mt-1">총 {emotionData.length}개 일기에서 분석</p>
                    </div>

                    <div className="bg-mindmirror-bg rounded-lg p-4 text-center">
                      <p className="text-mindmirror-text-light text-sm leading-relaxed">
                        <span className="font-medium text-mindmirror-text">💡 알고 계셨나요?</span><br />
                        다양한 감정을 경험하는 것은 정상적이며<br />
                        건강한 정신 상태의 신호입니다
                      </p>
                      {emotionData.length > 1 && (
                        <div className="mt-3 pt-3 border-t border-mindmirror-border/20">
                          <p className="text-xs text-mindmirror-text-light">
                            평균적으로 하루에 <span className="font-medium text-mindmirror-text">
                              {Math.round((distributionData.reduce((sum, e) => sum + e.count, 0) / emotionData.length) * 10) / 10}
                            </span>가지 감정을 느끼고 계세요
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 한주 이벤트 요약 섹션 */}
            <div className="mindmirror-card md:border border-0 rounded-lg md:rounded-lg rounded-none p-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-mindmirror-text mb-2">한주 이벤트 요약</h2>
                <p className="text-mindmirror-text-light">이번 주 기록한 내용을 바탕으로 주요 이벤트를 정리했어요</p>
              </div>
              
              <div className="space-y-4">
                {/* 이번 주 데이터가 있는 경우 */}
                {(() => {
                  const oneWeekAgo = new Date();
                  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                  const thisWeekData = emotionData.filter(item => new Date(item.date) >= oneWeekAgo);
                  
                  if (thisWeekData.length === 0) {
                    return (
                      <div className="text-center py-8">
                        <p className="text-mindmirror-text-light">이번 주에 작성된 일기가 없습니다.</p>
                        <p className="text-sm text-mindmirror-text-light mt-1">일기를 작성하면 주간 이벤트 요약을 확인할 수 있어요!</p>
                      </div>
                    );
                  }
                  
                  return (
                    <>
                      {/* 주요 이벤트 타임라인 */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-medium text-mindmirror-text mb-3">📅 이번 주 주요 순간들</h3>
                        {thisWeekData.slice(0, 5).map((dayData, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-mindmirror-bg rounded-lg">
                            <div className="flex-shrink-0">
                              <div className="text-sm font-medium text-mindmirror-text mb-1">
                                {format(new Date(dayData.date), 'M.d', { locale: ko })}
                              </div>
                              <div className="text-xs text-mindmirror-text-light">
                                {format(new Date(dayData.date), 'EEEE', { locale: ko })}
                              </div>
                              {dayData.emotions && dayData.emotions.length > 0 && (
                                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded mt-1 inline-block">
                                  {dayData.emotions[0]}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-mindmirror-text leading-relaxed font-medium">
                                {/* AI 분석 결과의 오늘의 요약 내용 표시 */}
                                {dayData.analysis?.behaviorSummary || (dayData.emotions && dayData.emotions.length > 0 ? 
                                  `${dayData.emotions[0]}을(를) 느꼈던 하루` :
                                  '감정을 기록한 하루'
                                )}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {thisWeekData.length > 5 && (
                        <div className="text-center pt-3">
                          <p className="text-xs text-mindmirror-text-light">
                            외 {thisWeekData.length - 5}일 더 기록됨
                          </p>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default EmotionDashboard; 