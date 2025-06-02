import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import EmotionTag from "./EmotionTag";
import ReflectionQuestions from "./ReflectionQuestions";
import EncouragementMessage from "./EncouragementMessage";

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
}

const AIAnalysis = ({ result, onBack, isLoading, aiAnalysisId }: AIAnalysisProps) => {
  if (isLoading) {
    return (
      <div className="w-full text-center py-12 md:py-16">
        <div className="space-y-3 md:space-y-4">
          <div className="w-6 h-6 md:w-8 md:h-8 mx-auto rounded-full bg-muted animate-pulse"></div>
          <h2 className="text-lg md:text-xl font-medium">AI 분석 중...</h2>
          <p className="text-muted-foreground text-xs md:text-sm">
            잠시만 기다려주세요
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="w-full mx-auto px-0 md:px-0 space-y-4 md:space-y-8">
      <div className="space-y-4 md:space-y-8">
        <div className="text-center">
          <h2 className="text-lg md:text-2xl font-medium mb-2">분석 결과</h2>
          <p className="text-muted-foreground text-xs md:text-sm">AI가 분석한 오늘의 감정과 생각</p>
        </div>
        
        {/* 감정 */}
        <div className="space-y-2 md:space-y-3">
          <h3 className="font-medium text-sm md:text-base">주요 감정</h3>
          <div className="flex flex-wrap gap-1 md:gap-2">
            {result.emotions.map((emotion, index) => (
              <span 
                key={index}
                className="px-2 md:px-3 py-1 bg-muted text-xs md:text-sm rounded-full"
              >
                {emotion.name}
              </span>
            ))}
          </div>
          <div className="space-y-1 md:space-y-2 text-xs md:text-sm text-muted-foreground">
            {result.emotions.map((emotion, index) => (
              <p key={index}>
                <span className="font-medium text-foreground">{emotion.name}</span>: {emotion.description}
              </p>
            ))}
          </div>
        </div>
        
        {/* 요약 */}
        <div className="space-y-2 md:space-y-3">
          <h3 className="font-medium text-sm md:text-base">오늘의 요약</h3>
          <p className="text-muted-foreground leading-relaxed text-xs md:text-sm">{result.summary}</p>
        </div>
        
        {/* 성찰 질문 */}
        {result.reflectionQuestions && result.reflectionQuestions.length > 0 ? (
          <ReflectionQuestions 
            questions={result.reflectionQuestions} 
            emotions={result.emotions}
            aiAnalysisId={aiAnalysisId}
            className="w-full"
          />
        ) : (
          <div className="space-y-2 md:space-y-3">
            <h3 className="font-medium text-sm md:text-base">생각해볼 점</h3>
            <p className="text-muted-foreground leading-relaxed italic text-xs md:text-sm">{result.reflection}</p>
          </div>
        )}
        
        {/* 격려 메시지 - 새로운 컴포넌트 사용 */}
        <EncouragementMessage 
          message={result.encouragement}
          emotions={result.emotions}
        />
      </div>
    </div>
  );
};

export default AIAnalysis;
