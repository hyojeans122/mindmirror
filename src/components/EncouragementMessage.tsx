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
    <Card 
      className={`
        relative overflow-hidden transition-all duration-700 ease-out
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
        border-gray-200 bg-gray-50
        hover:shadow-md hover:bg-gray-100 transform transition-all
      `}
    >
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          {/* 격려 아이콘 - 톤다운된 색상 */}
          <div className="flex-shrink-0 p-3 rounded-full bg-white border border-gray-200">
            <IconComponent className="w-6 h-6 text-gray-500" />
          </div>
          
          {/* 격려 메시지 내용 */}
          <div className="flex-1">
            <div className="mb-2">
              <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                오늘을 위한 격려
              </h4>
            </div>
            
            <p className="text-base leading-relaxed font-medium text-gray-700">
              {message}
            </p>
            
            {/* 감정 기반 추가 메시지 */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 italic">
                {emotions.length > 0 
                  ? `${emotions[0].name}을/를 느끼는 당신에게 전하는 마음입니다 💝`
                  : "당신의 하루를 응원합니다 🌟"
                }
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default EncouragementMessage; 