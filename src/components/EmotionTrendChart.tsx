import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { TrendingUp, TrendingDown, Minus, Calendar, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { TrendAnalysis, EmotionSummary } from '../services/emotionTrendService';

// 감정 트렌드 차트 컴포넌트
// 일간/주간 감정 변화를 시각화하고 감정 분포를 분석
// Difficulty: Mid
// Learning Keywords: Recharts, 데이터 시각화, 감정 분석, 차트 인터랙션

interface EmotionTrendChartProps {
  trendData: TrendAnalysis;
  isLoading?: boolean;
  onPeriodChange?: (days: number) => void;
}

const EmotionTrendChart = ({ trendData, isLoading = false, onPeriodChange }: EmotionTrendChartProps) => {
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie'>('line');
  const [selectedPeriod, setSelectedPeriod] = useState(30);

  // 차트용 데이터 변환
  const chartData = trendData.data.map(item => {
    const formattedDate = format(new Date(item.date), 'M/d', { locale: ko });
    const result: any = { date: formattedDate, total: item.totalEntries };
    
    // 각 감정을 개별 데이터 포인트로 추가
    Object.entries(item.emotions).forEach(([emotion, count]) => {
      result[emotion] = count;
    });
    
    return result;
  });

  // 상위 감정들만 차트에 표시 (최대 5개)
  const topEmotionNames = trendData.topEmotions.slice(0, 5).map(e => e.name);

  // 기간 변경 핸들러
  const handlePeriodChange = (days: number) => {
    setSelectedPeriod(days);
    onPeriodChange?.(days);
  };

  // 트렌드 아이콘 반환
  const getTrendIcon = (emotion: EmotionSummary, index: number) => {
    // 간단한 트렌드 계산 (실제로는 더 정교한 로직 필요)
    const isIncreasing = index < 3; // 상위 3개는 증가 트렌드로 가정
    
    if (isIncreasing) return <TrendingUp className="w-4 h-4 text-green-500" />;
    return <TrendingDown className="w-4 h-4 text-red-500" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            감정 트렌드 분석
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 헤더 및 컨트롤 */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-mindmirror-primary" />
                감정 트렌드 분석
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {trendData.period} • 총 {trendData.totalEntries}개 일기
              </p>
            </div>
            
            <div className="flex gap-2">
              {/* 기간 선택 */}
              <div className="flex gap-1">
                {[7, 14, 30, 60].map(days => (
                  <Button
                    key={days}
                    variant={selectedPeriod === days ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePeriodChange(days)}
                    className="text-xs"
                  >
                    {days}일
                  </Button>
                ))}
              </div>
              
              {/* 차트 타입 선택 */}
              <div className="flex gap-1">
                <Button
                  variant={chartType === 'line' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType('line')}
                >
                  <TrendingUp className="w-4 h-4" />
                </Button>
                <Button
                  variant={chartType === 'bar' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType('bar')}
                >
                  <BarChart3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={chartType === 'pie' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartType('pie')}
                >
                  <PieChartIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* 차트 영역 */}
          <div className="h-80 w-full">
            {chartType === 'line' && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend />
                  {topEmotionNames.map((emotion, index) => {
                    const color = trendData.topEmotions.find(e => e.name === emotion)?.color || '#8884d8';
                    return (
                      <Line
                        key={emotion}
                        type="monotone"
                        dataKey={emotion}
                        stroke={color}
                        strokeWidth={2}
                        dot={{ fill: color, strokeWidth: 2, r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            )}
            
            {chartType === 'bar' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend />
                  {topEmotionNames.map((emotion) => {
                    const color = trendData.topEmotions.find(e => e.name === emotion)?.color || '#8884d8';
                    return (
                      <Bar
                        key={emotion}
                        dataKey={emotion}
                        fill={color}
                        radius={[2, 2, 0, 0]}
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            )}
            
            {chartType === 'pie' && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trendData.topEmotions}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {trendData.topEmotions.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any) => [`${value}회`, name]}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 감정 요약 카드 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">주요 감정 분석</CardTitle>
          <p className="text-sm text-muted-foreground">
            이 기간 동안 가장 자주 나타난 감정들입니다
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trendData.topEmotions.slice(0, 8).map((emotion, index) => (
              <div 
                key={emotion.name}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: emotion.color }}
                  />
                  <div>
                    <p className="font-medium text-sm">{emotion.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {emotion.count}회 • {emotion.percentage}%
                    </p>
                  </div>
                </div>
                {getTrendIcon(emotion, index)}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 인사이트 카드 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">💡 감정 인사이트</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {trendData.topEmotions.length > 0 && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm">
                  <span className="font-medium text-blue-800">가장 자주 느낀 감정:</span>{' '}
                  <span className="text-blue-700">
                    "{trendData.topEmotions[0].name}"을(를) {trendData.topEmotions[0].count}회 경험했습니다.
                  </span>
                </p>
              </div>
            )}
            
            {trendData.totalEntries > 0 && (
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm">
                  <span className="font-medium text-green-800">일기 작성 빈도:</span>{' '}
                  <span className="text-green-700">
                    {trendData.totalDays}일 중 {trendData.totalEntries}일 작성 
                    ({Math.round((trendData.totalEntries / trendData.totalDays) * 100)}%)
                  </span>
                </p>
              </div>
            )}
            
            {trendData.topEmotions.length >= 2 && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <p className="text-sm">
                  <span className="font-medium text-purple-800">감정 다양성:</span>{' '}
                  <span className="text-purple-700">
                    총 {trendData.topEmotions.length}가지 감정을 경험하며 풍부한 감정 생활을 하고 계시네요.
                  </span>
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmotionTrendChart; 