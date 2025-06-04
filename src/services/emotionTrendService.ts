import { supabase } from '../lib/supabase';
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { ko } from 'date-fns/locale';

// 감정 트렌드 분석 서비스
// AI 분석 결과에서 감정 데이터를 추출하여 시간별 트렌드를 분석
// Difficulty: Mid
// Learning Keywords: 데이터 집계, 시간 분석, 감정 패턴, 통계 처리

// 감정 데이터 타입 정의
export interface EmotionTrendData {
  date: string;
  emotions: { [emotionName: string]: number };
  totalEntries: number;
}

export interface EmotionSummary {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TrendAnalysis {
  period: string;
  data: EmotionTrendData[];
  topEmotions: EmotionSummary[];
  totalDays: number;
  totalEntries: number;
}

// 감정별 색상 매핑
const EMOTION_COLORS: { [key: string]: string } = {
  '행복': '#10B981', // green-500
  '기쁨': '#34D399', // green-400
  '만족': '#6EE7B7', // green-300
  '감사': '#F59E0B', // amber-500
  '평온': '#3B82F6', // blue-500
  '안정': '#60A5FA', // blue-400
  '호기심': '#8B5CF6', // violet-500
  '성찰': '#A78BFA', // violet-400
  '슬픔': '#6B7280', // gray-500
  '우울': '#4B5563', // gray-600
  '불안': '#EF4444', // red-500
  '걱정': '#F87171', // red-400
  '분노': '#DC2626', // red-600
  '화': '#B91C1C', // red-700
  '혼란': '#F97316', // orange-500
  '복잡': '#FB923C', // orange-400
  '기타': '#9CA3AF', // gray-400
};

/**
 * 지정된 기간의 감정 트렌드 데이터 조회
 * @param userId 사용자 ID
 * @param days 조회할 일수 (기본: 30일)
 * @returns 감정 트렌드 분석 결과
 */
export const getEmotionTrend = async (userId: string, days: number = 30): Promise<TrendAnalysis> => {
  try {
    console.log('📊 감정 트렌드 분석 시작:', { userId, days });

    const endDate = new Date();
    const startDate = subDays(endDate, days - 1);

    // AI 분석 결과와 일기 데이터 조회
    const { data, error } = await supabase
      .from('ai_analyses')
      .select(`
        id,
        emotions,
        created_at,
        diaries!inner(
          entry_date,
          user_id
        )
      `)
      .eq('diaries.user_id', userId)
      .gte('diaries.entry_date', format(startDate, 'yyyy-MM-dd'))
      .lte('diaries.entry_date', format(endDate, 'yyyy-MM-dd'))
      .order('diaries.entry_date', { ascending: true });

    if (error) throw error;

    // 날짜별 감정 데이터 집계
    const emotionMap = new Map<string, { [emotionName: string]: number }>();
    const emotionCounts = new Map<string, number>();
    let totalEntries = 0;

    data.forEach(analysis => {
      const date = (analysis.diaries as any).entry_date;
      const emotions = analysis.emotions as any;
      
      if (!emotionMap.has(date)) {
        emotionMap.set(date, {});
      }
      
      const dayEmotions = emotionMap.get(date)!;
      
      // 주요 감정과 보조 감정 처리
      if (emotions.primary) {
        dayEmotions[emotions.primary] = (dayEmotions[emotions.primary] || 0) + 1;
        emotionCounts.set(emotions.primary, (emotionCounts.get(emotions.primary) || 0) + 1);
      }
      
      if (emotions.secondary && Array.isArray(emotions.secondary)) {
        emotions.secondary.forEach((emotion: string) => {
          dayEmotions[emotion] = (dayEmotions[emotion] || 0) + 0.5; // 보조 감정은 0.5 가중치
          emotionCounts.set(emotion, (emotionCounts.get(emotion) || 0) + 0.5);
        });
      }
      
      // descriptions에서 감정 추출
      if (emotions.descriptions && Array.isArray(emotions.descriptions)) {
        emotions.descriptions.forEach((desc: any) => {
          if (desc.name) {
            dayEmotions[desc.name] = (dayEmotions[desc.name] || 0) + 1;
            emotionCounts.set(desc.name, (emotionCounts.get(desc.name) || 0) + 1);
          }
        });
      }
      
      totalEntries++;
    });

    // 날짜별 데이터 배열 생성
    const trendData: EmotionTrendData[] = [];
    for (let i = 0; i < days; i++) {
      const currentDate = subDays(endDate, days - 1 - i);
      const dateKey = format(currentDate, 'yyyy-MM-dd');
      const emotions = emotionMap.get(dateKey) || {};
      
      trendData.push({
        date: dateKey,
        emotions,
        totalEntries: Object.values(emotions).reduce((sum, count) => sum + count, 0)
      });
    }

    // 상위 감정 요약 생성
    const totalEmotionCount = Array.from(emotionCounts.values()).reduce((sum, count) => sum + count, 0);
    const topEmotions: EmotionSummary[] = Array.from(emotionCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name, count]) => ({
        name,
        count: Math.round(count * 10) / 10, // 소수점 1자리
        percentage: Math.round((count / totalEmotionCount) * 100),
        color: EMOTION_COLORS[name] || EMOTION_COLORS['기타']
      }));

    const result: TrendAnalysis = {
      period: `${format(startDate, 'M월 d일', { locale: ko })} - ${format(endDate, 'M월 d일', { locale: ko })}`,
      data: trendData,
      topEmotions,
      totalDays: days,
      totalEntries
    };

    console.log('✅ 감정 트렌드 분석 완료:', {
      period: result.period,
      dataPoints: result.data.length,
      topEmotions: result.topEmotions.length
    });

    return result;

  } catch (error) {
    console.error('❌ 감정 트렌드 분석 실패:', error);
    throw new Error(`감정 트렌드 분석에 실패했습니다: ${error instanceof Error ? error.message : '알 수 없는 오류'}`);
  }
};

/**
 * 주간 감정 트렌드 조회
 * @param userId 사용자 ID
 * @param weeksBack 몇 주 전까지 조회할지 (기본: 4주)
 */
export const getWeeklyEmotionTrend = async (userId: string, weeksBack: number = 4): Promise<TrendAnalysis> => {
  try {
    console.log('📅 주간 감정 트렌드 분석 시작');

    const endDate = new Date();
    const startDate = subDays(endDate, weeksBack * 7);

    const { data, error } = await supabase
      .from('ai_analyses')
      .select(`
        emotions,
        created_at,
        diaries!inner(
          entry_date,
          user_id
        )
      `)
      .eq('diaries.user_id', userId)
      .gte('diaries.entry_date', format(startDate, 'yyyy-MM-dd'))
      .lte('diaries.entry_date', format(endDate, 'yyyy-MM-dd'))
      .order('diaries.entry_date', { ascending: true });

    if (error) throw error;

    // 주별 데이터 집계
    const weeklyData = new Map<string, { [emotionName: string]: number }>();
    const emotionCounts = new Map<string, number>();
    let totalEntries = 0;

    data.forEach(analysis => {
      const date = new Date((analysis.diaries as any).entry_date);
      const weekStart = startOfWeek(date, { locale: ko });
      const weekKey = format(weekStart, 'yyyy-MM-dd');
      
      if (!weeklyData.has(weekKey)) {
        weeklyData.set(weekKey, {});
      }
      
      const weekEmotions = weeklyData.get(weekKey)!;
      const emotions = analysis.emotions as any;
      
      // 감정 데이터 처리 (일간 트렌드와 동일한 로직)
      if (emotions.descriptions && Array.isArray(emotions.descriptions)) {
        emotions.descriptions.forEach((desc: any) => {
          if (desc.name) {
            weekEmotions[desc.name] = (weekEmotions[desc.name] || 0) + 1;
            emotionCounts.set(desc.name, (emotionCounts.get(desc.name) || 0) + 1);
          }
        });
      }
      
      totalEntries++;
    });

    // 주별 데이터 배열 생성
    const trendData: EmotionTrendData[] = [];
    for (let i = 0; i < weeksBack; i++) {
      const weekStart = startOfWeek(subDays(endDate, i * 7), { locale: ko });
      const weekKey = format(weekStart, 'yyyy-MM-dd');
      const emotions = weeklyData.get(weekKey) || {};
      
      trendData.unshift({
        date: weekKey,
        emotions,
        totalEntries: Object.values(emotions).reduce((sum, count) => sum + count, 0)
      });
    }

    // 상위 감정 요약
    const totalEmotionCount = Array.from(emotionCounts.values()).reduce((sum, count) => sum + count, 0);
    const topEmotions: EmotionSummary[] = Array.from(emotionCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([name, count]) => ({
        name,
        count: Math.round(count * 10) / 10,
        percentage: Math.round((count / totalEmotionCount) * 100),
        color: EMOTION_COLORS[name] || EMOTION_COLORS['기타']
      }));

    return {
      period: `최근 ${weeksBack}주`,
      data: trendData,
      topEmotions,
      totalDays: weeksBack * 7,
      totalEntries
    };

  } catch (error) {
    console.error('❌ 주간 감정 트렌드 분석 실패:', error);
    throw error;
  }
};

/**
 * 감정별 상세 분석
 * @param userId 사용자 ID
 * @param emotionName 분석할 감정명
 * @param days 조회 기간
 */
export const getEmotionDetail = async (
  userId: string, 
  emotionName: string, 
  days: number = 30
): Promise<{
  emotionName: string;
  occurrences: Array<{
    date: string;
    intensity: number;
    context: string;
  }>;
  averageIntensity: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}> => {
  try {
    console.log('🔍 감정 상세 분석:', { emotionName, days });

    const endDate = new Date();
    const startDate = subDays(endDate, days - 1);

    const { data, error } = await supabase
      .from('ai_analyses')
      .select(`
        emotions,
        behavior_summary,
        diaries!inner(
          entry_date,
          user_id,
          title
        )
      `)
      .eq('diaries.user_id', userId)
      .gte('diaries.entry_date', format(startDate, 'yyyy-MM-dd'))
      .lte('diaries.entry_date', format(endDate, 'yyyy-MM-dd'))
      .order('diaries.entry_date', { ascending: true });

    if (error) throw error;

    const occurrences: Array<{
      date: string;
      intensity: number;
      context: string;
    }> = [];

    data.forEach(analysis => {
      const emotions = analysis.emotions as any;
      let hasEmotion = false;
      let intensity = 0;

      // 해당 감정이 포함되어 있는지 확인
      if (emotions.primary === emotionName) {
        hasEmotion = true;
        intensity = 1.0;
      } else if (emotions.secondary && emotions.secondary.includes(emotionName)) {
        hasEmotion = true;
        intensity = 0.7;
      } else if (emotions.descriptions) {
        const found = emotions.descriptions.find((desc: any) => desc.name === emotionName);
        if (found) {
          hasEmotion = true;
          intensity = 0.8;
        }
      }

      if (hasEmotion) {
        occurrences.push({
          date: (analysis.diaries as any).entry_date,
          intensity,
          context: analysis.behavior_summary || (analysis.diaries as any).title
        });
      }
    });

    // 평균 강도 계산
    const averageIntensity = occurrences.length > 0 
      ? occurrences.reduce((sum, occ) => sum + occ.intensity, 0) / occurrences.length 
      : 0;

    // 트렌드 분석 (최근 절반 vs 이전 절반)
    const midPoint = Math.floor(occurrences.length / 2);
    const recentAvg = occurrences.slice(midPoint).reduce((sum, occ) => sum + occ.intensity, 0) / Math.max(1, occurrences.length - midPoint);
    const earlierAvg = occurrences.slice(0, midPoint).reduce((sum, occ) => sum + occ.intensity, 0) / Math.max(1, midPoint);
    
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (recentAvg > earlierAvg * 1.1) trend = 'increasing';
    else if (recentAvg < earlierAvg * 0.9) trend = 'decreasing';

    return {
      emotionName,
      occurrences,
      averageIntensity: Math.round(averageIntensity * 100) / 100,
      trend
    };

  } catch (error) {
    console.error('❌ 감정 상세 분석 실패:', error);
    throw error;
  }
};

export const analyzeEmotionTrend = async (userId: string, days: number = 30): Promise<EmotionTrendData> => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    // 감정 데이터 가져오기
    const emotionData = await getEmotionData(
      userId,
      startDate,
      endDate
    );

    if (!emotionData || emotionData.length === 0) {
      return {
        period: `최근 ${days}일`,
        totalEntries: 0,
        averageMood: 0,
        dominantEmotion: null,
        emotionDistribution: [],
        weeklyTrend: [],
        insights: ['분석할 일기 데이터가 부족합니다. 더 많은 일기를 작성해보세요!'],
        recommendations: ['꾸준히 일기를 작성하여 감정 패턴을 분석해보세요.']
      };
    }

    // 감정 분포 계산
    const emotionCounts: Record<string, number> = {};
    let totalMoodScore = 0;
    let moodEntries = 0;

    emotionData.forEach(data => {
      data.emotions.forEach(emotion => {
        emotionCounts[emotion.name] = (emotionCounts[emotion.name] || 0) + 1;
        
        // 감정별 점수 계산 (긍정: 3, 중립: 2, 부정: 1)
        const score = getEmotionScore(emotion.name);
        totalMoodScore += score;
        moodEntries++;
      });
    });

    // 감정 분포 배열로 변환
    const emotionDistribution = Object.entries(emotionCounts)
      .map(([name, count]) => ({
        emotion: name,
        count,
        percentage: Math.round((count / emotionData.length) * 100)
      }))
      .sort((a, b) => b.count - a.count);

    // 주요 감정 찾기
    const dominantEmotion = emotionDistribution.length > 0 ? emotionDistribution[0] : null;

    // 평균 기분 점수
    const averageMood = moodEntries > 0 ? Math.round((totalMoodScore / moodEntries) * 100) / 100 : 0;

    // 주간 트렌드 분석
    const weeklyTrend = await analyzeWeeklyTrend(emotionData);

    // 인사이트 생성
    const insights = generateInsights(emotionData, dominantEmotion, averageMood, weeklyTrend);

    // 추천사항 생성
    const recommendations = generateRecommendations(dominantEmotion, averageMood, emotionDistribution);

    return {
      period: `최근 ${days}일`,
      totalEntries: emotionData.length,
      averageMood,
      dominantEmotion,
      emotionDistribution,
      weeklyTrend,
      insights,
      recommendations
    };

  } catch (error) {
    console.error('감정 트렌드 분석 오류:', error);
    throw error;
  }
}; 