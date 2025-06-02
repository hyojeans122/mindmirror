import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, Calendar, TrendingUp, AlertCircle } from 'lucide-react';
import EmotionTrendChart from '../components/EmotionTrendChart';
import { getEmotionTrend, getWeeklyEmotionTrend, TrendAnalysis } from '../services/emotionTrendService';

// 감정 트렌드 분석 페이지
// 사용자의 감정 변화를 시각화하고 패턴을 분석
// Difficulty: Mid
// Learning Keywords: 감정 분석, 데이터 시각화, 트렌드 패턴, 사용자 인사이트

const EmotionTrend = () => {
  const [trendData, setTrendData] = useState<TrendAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState(30);
  const [viewType, setViewType] = useState<'daily' | 'weekly'>('daily');
  const { user } = useAuth();
  const { toast } = useToast();

  // 감정 트렌드 데이터 로드
  const loadTrendData = async (days: number = 30) => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      console.log('📊 감정 트렌드 데이터 로드 시작:', { days, viewType });

      let data: TrendAnalysis;
      if (viewType === 'weekly') {
        const weeks = Math.ceil(days / 7);
        data = await getWeeklyEmotionTrend(user.id, weeks);
      } else {
        data = await getEmotionTrend(user.id, days);
      }

      setTrendData(data);
      console.log('✅ 감정 트렌드 데이터 로드 완료:', data);

    } catch (error) {
      console.error('❌ 감정 트렌드 데이터 로드 실패:', error);
      toast({
        title: "데이터 로드 실패",
        description: "감정 트렌드 데이터를 불러오는데 실패했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 기간 변경 핸들러
  const handlePeriodChange = (days: number) => {
    setSelectedPeriod(days);
    loadTrendData(days);
  };

  // 뷰 타입 변경 핸들러
  const handleViewTypeChange = (type: 'daily' | 'weekly') => {
    setViewType(type);
    // 뷰 타입이 변경되면 데이터를 다시 로드
    setTimeout(() => loadTrendData(selectedPeriod), 100);
  };

  // 컴포넌트 마운트 시 데이터 로드
  useEffect(() => {
    if (user?.id) {
      loadTrendData(selectedPeriod);
    }
  }, [user?.id, viewType]);

  // 로그인하지 않은 경우
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">로그인이 필요합니다</h2>
            <p className="text-muted-foreground text-center">
              감정 트렌드 분석을 보려면 로그인해주세요.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* 페이지 헤더 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-mindmirror-primary" />
            감정 트렌드 분석
          </h1>
          <p className="text-muted-foreground mt-2">
            일기를 통해 분석된 감정 변화를 시각화하고 패턴을 발견해보세요
          </p>
        </div>

        {/* 뷰 타입 선택 */}
        <div className="flex gap-2">
          <Button
            variant={viewType === 'daily' ? "default" : "outline"}
            size="sm"
            onClick={() => handleViewTypeChange('daily')}
            className="flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            일간 분석
          </Button>
          <Button
            variant={viewType === 'weekly' ? "default" : "outline"}
            size="sm"
            onClick={() => handleViewTypeChange('weekly')}
            className="flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            주간 분석
          </Button>
        </div>
      </div>

      {/* 데이터가 없는 경우 */}
      {!isLoading && trendData && trendData.totalEntries === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">분석할 데이터가 없습니다</h2>
            <p className="text-muted-foreground text-center mb-4">
              감정 트렌드를 분석하려면 먼저 일기를 작성하고 AI 분석을 받아보세요.
            </p>
            <Button 
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              일기 작성하러 가기
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 감정 트렌드 차트 */}
      {trendData && trendData.totalEntries > 0 && (
        <EmotionTrendChart
          trendData={trendData}
          isLoading={isLoading}
          onPeriodChange={handlePeriodChange}
        />
      )}

      {/* 로딩 상태 */}
      {isLoading && (
        <Card>
          <CardContent className="flex justify-center items-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary"></div>
              <p className="text-muted-foreground">감정 트렌드를 분석하고 있습니다...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 도움말 카드 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">💡 감정 트렌드 분석 활용법</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">📈 차트 읽는 법</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 선 그래프: 시간에 따른 감정 변화 추이</li>
                <li>• 막대 그래프: 특정 기간의 감정 분포</li>
                <li>• 원형 그래프: 전체 감정 비율 한눈에 보기</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-sm">🎯 활용 팁</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• 주기적으로 확인하여 감정 패턴 파악</li>
                <li>• 특정 감정이 자주 나타나는 시기 분석</li>
                <li>• 긍정적 감정 증가 추세 확인</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmotionTrend; 