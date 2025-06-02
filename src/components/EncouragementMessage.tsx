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

// 감정에 따른 아이콘과 색상 테마 결정
// 다양한 감정 상태에 맞는 시각적 피드백 제공
const getEncouragementTheme = (emotions: Array<{ name: string }>) => {
  const emotionNames = emotions.map(e => e.name.toLowerCase());
  
  // 긍정적 감정들
  if (emotionNames.some(name => ['행복', '기쁨', '뿌듯', '만족', '감사', '설렘'].includes(name))) {
    return {
      icon: Sun,
      gradient: 'from-yellow-400/20 to-orange-400/20',
      border: 'border-yellow-400/30',
      iconColor: 'text-yellow-500'
    };
  }
  
  // 성찰적/평온한 감정들
  if (emotionNames.some(name => ['평온', '성찰', '안정', '집중'].includes(name))) {
    return {
      icon: Star,
      gradient: 'from-blue-400/20 to-purple-400/20',
      border: 'border-blue-400/30',
      iconColor: 'text-blue-500'
    };
  }
  
  // 희망적/기대감이 있는 감정들
  if (emotionNames.some(name => ['기대', '희망', '용기', '도전'].includes(name))) {
    return {
      icon: Sparkles,
      gradient: 'from-emerald-400/20 to-teal-400/20',
      border: 'border-emerald-400/30',
      iconColor: 'text-emerald-500'
    };
  }
  
  // 기본 테마 (사랑과 격려)
  return {
    icon: Heart,
    gradient: 'from-pink-400/20 to-rose-400/20',
    border: 'border-pink-400/30',
    iconColor: 'text-pink-500'
  };
};

const EncouragementMessage: React.FC<EncouragementMessageProps> = ({ 
  message, 
  emotions 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const theme = getEncouragementTheme(emotions);
  const IconComponent = theme.icon;

  // 컴포넌트 마운트 시 부드러운 애니메이션 효과
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Card 
      className={`
        relative overflow-hidden transition-all duration-700 ease-out
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        ${theme.border} bg-gradient-to-br ${theme.gradient}
        hover:shadow-lg hover:scale-[1.02] transform
      `}
    >
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          {/* 격려 아이콘 */}
          <div className={`
            flex-shrink-0 p-3 rounded-full 
            bg-white/50 backdrop-blur-sm
            ${theme.iconColor}
            animate-pulse
          `}>
            <IconComponent className="w-6 h-6" />
          </div>
          
          {/* 격려 메시지 내용 */}
          <div className="flex-1">
            <div className="mb-2">
              <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                오늘을 위한 격려
              </h4>
            </div>
            
            <p className="text-base leading-relaxed font-medium text-foreground">
              {message}
            </p>
            
            {/* 감정 기반 추가 메시지 */}
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-sm text-muted-foreground italic">
                {emotions.length > 0 
                  ? `${emotions[0].name}을/를 느끼는 당신에게 전하는 마음입니다 💝`
                  : "당신의 하루를 응원합니다 🌟"
                }
              </p>
            </div>
          </div>
        </div>
        
        {/* 배경 장식 효과 */}
        <div className="absolute top-0 right-0 w-20 h-20 rounded-full bg-white/10 -translate-y-10 translate-x-10" />
        <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-white/5 translate-y-8 -translate-x-8" />
      </CardContent>
    </Card>
  );
};

export default EncouragementMessage; 