import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import EmotionTag from "./EmotionTag";
import ReflectionQuestions from "./ReflectionQuestions";
import EncouragementMessage from "./EncouragementMessage";
import { X } from 'lucide-react';

// MindMirror AI 분석 결과 표시 컴포넌트 - 모바일 화면 최적화
// Difficulty: Easy
// Learning Keywords: Mobile Optimization, Responsive Design, AI Analysis Display

export interface AIAnalysisResult {
  emotions: Array<{
    name: string;
    description: string;
  }>;
  summary: string;
  reflection: string;
  reflectionQuestions?: string[]; // 추가: 여러 성찰 질문
  encouragement: string;
}

interface AIAnalysisProps {
  result: AIAnalysisResult | null;
  onBack: () => void;
  isLoading: boolean;
  aiAnalysisId?: string; // AI 분석 ID 추가
  onClose?: () => void;
}

const AIAnalysis = ({ result, onBack, isLoading, aiAnalysisId, onClose }: AIAnalysisProps) => {
  const [showReflectionQuestions, setShowReflectionQuestions] = useState(false);

  const handleMobileClose = () => {
    if (onClose) {
      onClose();
    } else {
      window.history.back();
    }
  };

  if (isLoading) {
    return (
      <div className="w-full text-center py-16 max-md:py-12">
        <div className="space-y-4 max-md:space-y-3">
          <div className="w-8 h-8 mx-auto rounded-full bg-muted animate-pulse max-md:w-6 max-md:h-6"></div>
          <h2 className="text-xl font-medium max-md:text-lg">AI 분석 중...</h2>
          <p className="text-muted-foreground text-sm max-md:text-xs">
            잠시만 기다려주세요
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 space-y-8 max-md:px-3 max-md:space-y-4 max-md:max-w-none max-md:w-screen max-md:h-screen max-md:overflow-y-auto max-md:overflow-x-hidden max-md:fixed max-md:inset-0 max-md:bg-white max-md:z-50 analysis-container" 
         style={{
           '--scrollbar-width': 'thin',
           'scrollbarWidth': 'thin',
           'scrollbarColor': '#cbd5e1 #f1f5f9'
         } as React.CSSProperties}>
      {/* 모바일 전용 닫기 버튼 */}
      <div className="hidden max-md:flex justify-end p-4 pb-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleMobileClose}
          className="h-8 w-8 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-8 max-md:space-y-4 max-md:pb-8 max-md:pt-0">
        <div className="text-center">
          <h2 className="text-2xl font-medium mb-2 max-md:text-lg">분석 결과</h2>
          <p className="text-muted-foreground text-sm max-md:text-xs">AI가 분석한 오늘의 감정과 생각</p>
        </div>
        
        {/* 감정 */}
        <div className="space-y-3 max-md:space-y-2 max-md:overflow-hidden">
          <h3 className="font-medium text-base max-md:text-sm">주요 감정</h3>
          <div className="flex flex-wrap gap-2 max-md:gap-1">
            {result.emotions.map((emotion, index) => (
              <span 
                key={index}
                className="px-3 py-1 bg-muted text-sm rounded-full max-md:px-2 max-md:text-xs emotion-tag"
              >
                {emotion.name}
              </span>
            ))}
          </div>
          <div className="space-y-2 text-sm text-muted-foreground max-md:space-y-1 max-md:text-xs">
            {result.emotions.map((emotion, index) => (
              <p key={index} className="break-words break-text">
                <span className="font-medium text-foreground">{emotion.name}</span>: {emotion.description}
              </p>
            ))}
          </div>
        </div>
        
        {/* 요약 */}
        <div className="space-y-3 max-md:space-y-2 max-md:overflow-hidden">
          <h3 className="font-medium text-base max-md:text-sm">오늘의 요약</h3>
          <p className="text-muted-foreground leading-relaxed text-sm max-md:text-xs break-words break-text">{result.summary}</p>
        </div>
        
        {/* 성찰 질문 */}
        {result.reflectionQuestions && result.reflectionQuestions.length > 0 ? (
          <div className="w-full max-md:overflow-hidden">
            <ReflectionQuestions 
              questions={result.reflectionQuestions} 
              emotions={result.emotions}
              aiAnalysisId={aiAnalysisId}
              className="w-full max-md:w-full"
            />
          </div>
        ) : (
          <div className="space-y-3 max-md:space-y-2 max-md:overflow-hidden">
            <h3 className="font-medium text-base max-md:text-sm">생각해볼 점</h3>
            <p className="text-muted-foreground leading-relaxed italic text-sm max-md:text-xs break-words break-text">{result.reflection}</p>
          </div>
        )}
        
        {/* 격려 메시지 */}
        <div className="w-full max-md:overflow-hidden">
          <EncouragementMessage 
            message={result.encouragement}
            emotions={result.emotions}
          />
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;
