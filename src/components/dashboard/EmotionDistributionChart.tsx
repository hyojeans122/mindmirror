// 감정 분포 파이 차트 컴포넌트
// 전체 기간 동안의 감정 분포를 원형 차트로 시각화하여 감정 패턴 파악 지원
// Difficulty: Mid
// Learning Keywords: Recharts, 파이 차트, 데이터 시각화, 감정 분포

import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmotionDistributionData } from '@/services/emotionAnalytics';

interface EmotionDistributionChartProps {
  data: EmotionDistributionData[];
  height?: number;
}

// 커스텀 툴팁 컴포넌트
// 감정 분포 데이터를 더 이해하기 쉽게 표시
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900 mb-1">
          {data.emotion}
        </p>
        <p className="text-sm text-gray-600">
          <span className="font-medium">{data.count}회</span>
          <span className="ml-2">({data.percentage}%)</span>
        </p>
      </div>
    );
  }
  return null;
};

// 커스텀 레이블 렌더링 함수
// 파이 차트에 표시되는 레이블을 커스터마이징
const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percentage
}: any) => {
  // 5% 미만의 작은 조각은 레이블을 표시하지 않음
  if (percentage < 5) return null;
  
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      fontSize={12}
      fontWeight="bold"
    >
      {`${percentage.toFixed(0)}%`}
    </text>
  );
};

/**
 * 감정 분포 파이 차트 컴포넌트
 * 전체 기간 동안의 감정 분포를 원형 차트로 시각화
 */
const EmotionDistributionChart: React.FC<EmotionDistributionChartProps> = ({ 
  data, 
  height = 400 
}) => {
  // 반응형 차트 크기 계산
  const outerRadius = height < 350 ? 80 : 120;
  
  // 데이터가 없는 경우 처리
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg font-semibold">감정 분포</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-gray-500">
            <p className="text-sm sm:text-base">표시할 감정 데이터가 없습니다.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base sm:text-lg font-semibold">감정 분포</CardTitle>
        <p className="text-xs sm:text-sm text-gray-600">
          전체 {data.reduce((sum, item) => sum + item.count, 0)}개 감정의 분포를 확인해보세요
        </p>
      </CardHeader>
      <CardContent>
        <div style={{ height: `${height}px` }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={outerRadius}
                fill="#8884d8"
                dataKey="count"
              >
                {/* 각 감정별로 색상 지정 */}
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                fontSize={12}
                formatter={(value, entry: any) => (
                  <span style={{ color: entry.color }}>
                    {value} ({entry.payload.percentage}%)
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* 감정 분포 요약 정보 */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <h4 className="font-medium text-gray-700">가장 많은 감정</h4>
            <div className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: data[0]?.color }}
              />
              <span className="font-medium">{data[0]?.emotion}</span>
              <span className="text-gray-500">({data[0]?.percentage}%)</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-gray-700">감정 다양성</h4>
            <div className="text-gray-600">
              총 <span className="font-medium">{data.length}가지</span> 감정
            </div>
          </div>
        </div>
        
        {/* 범례 설명 */}
        <div className="mt-4 text-xs text-gray-500">
          <p>
            💡 차트를 통해 자주 느끼는 감정 패턴을 파악하고, 감정의 다양성을 확인할 수 있습니다.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmotionDistributionChart; 