import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Sparkles, Star, Sun } from 'lucide-react';

interface EncouragementMessageProps {
  message: string;
  emotions: Array<{
    name: string;
    description: string;
  }>;
}

// 감정에 따른 아이콘 결정 (색상은 통일)
const getEncouragementIcon = (emotions: Array<{ name: string }>) => {
  const emotionNames = emotions.map(e => e.name.toLowerCase());
  
  // 긍정적 감정들
  if (emotionNames.some(name => ['행복', '기쁨', '뿌듯', '만족', '감사', '설렘'].includes(name))) {
    return Sun;
  }
  
  // 성찰적/평온한 감정들
  if (emotionNames.some(name => ['평온', '성찰', '안정', '집중'].includes(name))) {
    return Star;
  }
  
  // 희망적/기대감이 있는 감정들
  if (emotionNames.some(name => ['기대', '희망', '용기', '도전'].includes(name))) {
    return Sparkles;
  }
  
  // 기본 아이콘
  return Heart;
};

const EncouragementMessage: React.FC<EncouragementMessageProps> = ({ 
  message, 
  emotions 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const IconComponent = getEncouragementIcon(emotions);

  // 컴포넌트 마운트 시 부드러운 애니메이션 효과
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Card className="border-0 md:border rounded-none md:rounded-lg p-3 md:p-6 mx-0 bg-gradient-to-br from-slate-50 to-blue-50/30">
      <CardContent className="p-0 space-y-3 md:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 md:gap-4">
          {/* 아이콘 섹션 - 모바일에서 중앙 정렬 */}
          <div className="flex-shrink-0 flex justify-center sm:justify-start">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <IconComponent className="w-5 h-5 md:w-6 md:h-6 text-slate-600" />
            </div>
          </div>
          
          {/* 메시지 콘텐츠 - 모바일 완전 최적화 */}
          <div className="flex-1 min-w-0 space-y-2 md:space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
              <h3 className="text-sm md:text-base font-medium text-slate-700 text-center sm:text-left">
                오늘을 위한 격려
              </h3>
              <span className="text-xs text-slate-500 text-center sm:text-right">
                {new Date().toLocaleDateString('ko-KR', { 
                  month: 'long', 
                  day: 'numeric',
                  weekday: 'short'
                })}
              </span>
            </div>
            
            {/* 격려 메시지 - 줄바꿈 최적화 */}
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed break-words text-center sm:text-left">
              {message}
            </p>
            
            {/* 감정 리스트 - 모바일에서 가로 최적화 */}
            {emotions && emotions.length > 0 && (
              <div className="pt-2 md:pt-3 border-t border-slate-200/50">
                <p className="text-xs text-slate-500 mb-2 text-center sm:text-left">
                  오늘 발견된 감정들
                </p>
                <div className="flex flex-wrap gap-1 md:gap-2 justify-center sm:justify-start">
                  {emotions.slice(0, 4).map((emotion, index) => (
                    <span 
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-slate-100 text-slate-600 border border-slate-200/50"
                    >
                      {emotion.name}
                    </span>
                  ))}
                  {emotions.length > 4 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-slate-100 text-slate-500 border border-slate-200/50">
                      +{emotions.length - 4}개 더
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EncouragementMessage; 