// 감정 시계열 차트 컴포넌트
// 사용자의 감정 변화를 시간 순서대로 시각화하여 감정 패턴 파악 지원
// Difficulty: Mid
// Learning Keywords: Recharts, 시계열 차트, 데이터 시각화, 감정 추이

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmotionTimeSeriesData } from '@/services/emotionAnalytics';
import { format, parseISO } from 'date-fns';
import { ko } from 'date-fns/locale';

interface EmotionTimeSeriesChartProps {
  data: EmotionTimeSeriesData[];
  height?: number;
}

// 커스텀 툴팁 컴포넌트
// 날짜와 감정 비율을 더 이해하기 쉽게 표시
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const date = new Date(label);
    const formattedDate = format(date, 'yyyy년 M월 d일 (eee)', { locale: ko });
    
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900 mb-2">{formattedDate}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
            {entry.name}: {entry.value}%
          </p>
        ))}
        
        {/* 주요 감정 표시 */}
        {payload[0]?.payload?.dominantEmotion && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-600">
              주요 감정: <span className="font-medium">{payload[0].payload.dominantEmotion}</span>
            </p>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// X축 날짜 포매터
const formatXAxisDate = (tickItem: string) => {
  try {
    const date = new Date(tickItem);
    return format(date, 'M/d', { locale: ko });
  } catch {
    return tickItem;
  }
};

/**
 * 감정 시계열 차트 컴포넌트
 * 시간에 따른 감정 변화를 선형 차트로 시각화
 */
const EmotionTimeSeriesChart: React.FC<EmotionTimeSeriesChartProps> = ({ 
  data, 
  height = 400 
}) => {
  // 반응형 차트 설정
  const isMobile = height < 350;
  const margin = {
    top: 20,
    right: isMobile ? 15 : 30,
    left: isMobile ? 10 : 20,
    bottom: isMobile ? 50 : 60
  };
  
  // 데이터가 없는 경우 처리
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg font-semibold">감정 변화 추이</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <p className="text-base sm:text-lg font-medium mb-2">데이터가 없습니다</p>
              <p className="text-xs sm:text-sm">일기를 작성하고 AI 분석을 받으면 감정 변화를 확인할 수 있습니다.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base sm:text-lg font-semibold">감정 변화 추이</CardTitle>
        <p className="text-xs sm:text-sm text-muted-foreground">
          시간에 따른 감정 패턴의 변화를 확인해보세요
        </p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={data}
            margin={margin}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatXAxisDate}
              stroke="#666"
              fontSize={isMobile ? 10 : 12}
              tick={{ fontSize: isMobile ? 10 : 12 }}
              angle={-45}
              textAnchor="end"
              height={margin.bottom}
              interval={isMobile ? 'preserveStartEnd' : 0}
            />
            <YAxis 
              stroke="#666"
              fontSize={isMobile ? 10 : 12}
              tick={{ fontSize: isMobile ? 10 : 12 }}
              domain={[0, 100]}
              label={{ 
                value: '비율 (%)', 
                angle: -90, 
                position: 'insideLeft',
                style: { fontSize: isMobile ? 10 : 12 }
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="line"
              wrapperStyle={{ fontSize: isMobile ? '12px' : '14px' }}
            />
            
            {/* 긍정 감정 라인 */}
            <Line 
              type="monotone" 
              dataKey="positive" 
              stroke="#10B981" 
              strokeWidth={isMobile ? 2 : 3}
              dot={{ fill: '#10B981', strokeWidth: 2, r: isMobile ? 3 : 4 }}
              activeDot={{ r: isMobile ? 5 : 6, stroke: '#10B981', strokeWidth: 2, fill: '#fff' }}
              name="긍정 감정"
            />
            
            {/* 중립 감정 라인 */}
            <Line 
              type="monotone" 
              dataKey="neutral" 
              stroke="#6B7280" 
              strokeWidth={isMobile ? 1.5 : 2}
              dot={{ fill: '#6B7280', strokeWidth: 2, r: isMobile ? 2 : 3 }}
              activeDot={{ r: isMobile ? 4 : 5, stroke: '#6B7280', strokeWidth: 2, fill: '#fff' }}
              name="중립 감정"
            />
            
            {/* 부정 감정 라인 */}
            <Line 
              type="monotone" 
              dataKey="negative" 
              stroke="#EF4444" 
              strokeWidth={isMobile ? 2 : 3}
              dot={{ fill: '#EF4444', strokeWidth: 2, r: isMobile ? 3 : 4 }}
              activeDot={{ r: isMobile ? 5 : 6, stroke: '#EF4444', strokeWidth: 2, fill: '#fff' }}
              name="부정 감정"
            />
          </LineChart>
        </ResponsiveContainer>
        
        {/* 차트 하단 요약 정보 */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
              <span className="text-xs sm:text-sm font-medium text-gray-700">긍정</span>
            </div>
            <p className="text-xs text-gray-500">기쁨, 만족, 희망 등</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <div className="w-3 h-3 rounded-full bg-gray-500 mr-2"></div>
              <span className="text-xs sm:text-sm font-medium text-gray-700">중립</span>
            </div>
            <p className="text-xs text-gray-500">평범, 보통 등</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
              <span className="text-xs sm:text-sm font-medium text-gray-700">부정</span>
            </div>
            <p className="text-xs text-gray-500">슬픔, 불안, 스트레스 등</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmotionTimeSeriesChart; 