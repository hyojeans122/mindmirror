// 감정 시각화 대시보드 페이지
// Lovable 스타일의 현대적이고 세련된 디자인 적용
// 그라데이션, 글래스모피즘, 부드러운 그림자 효과 사용
// Difficulty: Mid
// Learning Keywords: React Hook, 데이터 페칭, 대시보드 설계, Lovable 디자인, 글래스모피즘

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ArrowLeft, Sparkles, TrendingUp, Heart, Brain } from 'lucide-react';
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
 * Lovable 스타일의 현대적 디자인으로 사용자의 감정 데이터를 시각화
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
    if (!user) return;
    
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

  // 로딩 상태
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
        <Layout>
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="flex items-center justify-center h-64">
              <div className="text-center space-y-6">
                <div className="relative">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-purple-400 to-blue-500 animate-pulse"></div>
                  <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white" />
                </div>
                <p className="text-slate-600 font-medium">감정 데이터를 분석하고 있습니다...</p>
              </div>
            </div>
          </div>
        </Layout>
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
        <Layout>
          <div className="max-w-7xl mx-auto px-6 py-20">
            <div className="text-center space-y-6">
              <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/20">
                <p className="text-red-500 font-medium mb-4">{error}</p>
                <Button 
                  onClick={loadEmotionData} 
                  className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg"
                >
                  다시 시도
                </Button>
              </div>
            </div>
          </div>
        </Layout>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <Layout>
        <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
          {/* 헤더 영역 */}
          <div className="text-center space-y-8">
            {onBack && (
              <div className="flex justify-start">
                <Button 
                  variant="ghost" 
                  onClick={onBack} 
                  className="text-slate-600 hover:text-slate-800 hover:bg-white/50 backdrop-blur-sm rounded-full"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  뒤로
                </Button>
              </div>
            )}
            
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  감정 분석 대시보드
                </h1>
              </div>
              <p className="text-slate-600 text-lg max-w-2xl mx-auto">
                AI가 분석한 나의 감정 패턴과 변화를 아름다운 차트로 확인해보세요
              </p>
            </div>
            
            {/* 기간 선택 */}
            <div className="flex justify-center">
              <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-2 shadow-xl border border-white/20">
                <div className="flex gap-1">
                  {DATE_RANGES.map((range) => (
                    <Button
                      key={range.days}
                      variant="ghost"
                      size="sm"
                      className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                        selectedRange === range.days 
                          ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg transform scale-105' 
                          : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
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
          {emotionData.length === 0 && (
            <div className="text-center py-20">
              <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-12 shadow-xl border border-white/20 max-w-md mx-auto">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                  <Calendar className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-4">아직 감정 데이터가 없어요</h3>
                <p className="text-slate-600 mb-8 leading-relaxed">
                  일기를 작성하고 AI 분석을 받으면<br />
                  멋진 감정 패턴을 확인할 수 있어요
                </p>
                <Button 
                  onClick={() => window.location.href = '/'}
                  className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-lg px-8 py-3 rounded-xl font-medium"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  일기 쓰러 가기
                </Button>
              </div>
            </div>
          )}

          {emotionData.length > 0 && (
            <>
              {/* 주요 통계 카드들 */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20 text-center hover:transform hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-2xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 mb-2">{emotionData.length}</p>
                  <p className="text-slate-600 font-medium">총 일기 수</p>
                </div>
                
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20 text-center hover:transform hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-emerald-400 to-green-400 rounded-2xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-3xl font-bold text-emerald-600 mb-2">{moodTrend.positiveRatio}%</p>
                  <p className="text-slate-600 font-medium">긍정 감정</p>
                </div>
                
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20 text-center hover:transform hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <p className={`text-3xl font-bold mb-2 ${
                    moodTrend.trend === 'improving' ? 'text-emerald-600' :
                    moodTrend.trend === 'declining' ? 'text-red-500' : 'text-slate-600'
                  }`}>
                    {moodTrend.trend === 'improving' ? '개선' :
                     moodTrend.trend === 'declining' ? '하락' : '안정'}
                  </p>
                  <p className="text-slate-600 font-medium">기분 변화</p>
                </div>
                
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20 text-center hover:transform hover:scale-105 transition-all duration-300">
                  <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-orange-400 to-red-400 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 mb-2">
                    {selectedRange === 0 ? '전체' : `${selectedRange}일`}
                  </p>
                  <p className="text-slate-600 font-medium">분석 기간</p>
                </div>
              </div>

              {/* 인사이트 카드 */}
              <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/20">
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="w-6 h-6 text-purple-500" />
                    <h3 className="text-xl font-bold text-slate-800">AI 인사이트</h3>
                  </div>
                  <p className="text-slate-700 text-lg leading-relaxed max-w-3xl mx-auto">
                    {moodTrend.insight}
                  </p>
                  {moodTrend.changePercent !== 0 && (
                    <div className="flex justify-center gap-8 mt-6">
                      <div className="bg-white/50 rounded-2xl px-6 py-3">
                        <span className="text-slate-600">변화율</span>
                        <span className="ml-2 font-bold text-slate-800">
                          {moodTrend.changePercent > 0 ? '+' : ''}{moodTrend.changePercent}%
                        </span>
                      </div>
                      <div className="bg-white/50 rounded-2xl px-6 py-3">
                        <span className="text-slate-600">평균 기분</span>
                        <span className="ml-2 font-bold text-slate-800">
                          {moodTrend.averageMood > 0 ? '긍정적' : moodTrend.averageMood < 0 ? '부정적' : '중립적'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 차트 영역 */}
              <div className="space-y-8">
                {/* 시계열 차트 */}
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/20">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">감정 변화 추이</h2>
                    <p className="text-slate-600">시간에 따른 감정의 흐름을 확인해보세요</p>
                  </div>
                  <EmotionTimeSeriesChart 
                    data={timeSeriesData}
                    height={chartHeight}
                  />
                </div>

                {/* 하단 그리드 */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* 분포 차트 */}
                  <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/20">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-slate-800 mb-2">감정 분포</h2>
                      <p className="text-slate-600">어떤 감정을 가장 많이 느꼈는지 확인해보세요</p>
                    </div>
                    <EmotionDistributionChart 
                      data={distributionData}
                      height={chartHeight}
                    />
                  </div>

                  {/* 감정 다양성 분석 */}
                  <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-8 shadow-xl border border-white/20">
                    <div className="text-center mb-8">
                      <h2 className="text-2xl font-bold text-slate-800 mb-2">감정 다양성</h2>
                      <p className="text-slate-600">풍부한 감정 경험을 분석해보세요</p>
                    </div>
                    
                    <div className="space-y-8">
                      <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full flex items-center justify-center">
                          <span className="text-2xl font-bold text-white">{distributionData.length}</span>
                        </div>
                        <p className="text-slate-600 font-medium">가지 감정을 경험했어요</p>
                        <p className="text-sm text-slate-500 mt-1">총 {emotionData.length}개 일기에서 분석</p>
                      </div>
                      
                      <div className="space-y-4">
                        <h4 className="text-lg font-bold text-slate-800 text-center">자주 느낀 감정 TOP 3</h4>
                        <div className="space-y-3">
                          {distributionData.slice(0, 3).map((emotion, index) => (
                            <div key={emotion.emotion} className="bg-white/50 rounded-2xl p-4 flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                                  index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
                                  index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                                  'bg-gradient-to-r from-orange-400 to-red-400'
                                }`}>
                                  {index + 1}
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-800">{emotion.emotion}</span>
                                  {emotion.diaryCount && (
                                    <p className="text-xs text-slate-500">
                                      {emotion.diaryCount}개 일기에서 등장 ({emotion.diaryPercentage}%)
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-slate-600 font-medium">
                                  {emotion.percentage}%
                                </span>
                                <p className="text-xs text-slate-500">
                                  {emotion.count}회
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 text-center">
                        <p className="text-slate-600 leading-relaxed">
                          <span className="font-semibold text-slate-800">💡 알고 계셨나요?</span><br />
                          다양한 감정을 경험하는 것은 정상적이며<br />
                          건강한 정신 상태의 신호입니다
                        </p>
                        {emotionData.length > 1 && (
                          <div className="mt-4 pt-4 border-t border-white/50">
                            <p className="text-sm text-slate-500">
                              평균적으로 하루에 <span className="font-semibold text-slate-700">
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
            </>
          )}
        </div>
      </Layout>
    </div>
  );
};

export default EmotionDashboard; 