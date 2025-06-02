import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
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
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="space-y-4">
          <div className="w-8 h-8 mx-auto rounded-full bg-muted animate-pulse"></div>
          <h2 className="text-xl font-medium">AI 분석 중...</h2>
          <p className="text-muted-foreground text-sm">
            잠시만 기다려주세요
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Button 
        variant="ghost" 
        onClick={onBack} 
        className="flex items-center"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        다시 쓰기
      </Button>

      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-medium mb-2">분석 결과</h2>
          <p className="text-muted-foreground text-sm">AI가 분석한 오늘의 감정과 생각</p>
        </div>
        
        {/* 감정 */}
        <div className="space-y-3">
          <h3 className="font-medium">주요 감정</h3>
          <div className="flex flex-wrap gap-2">
            {result.emotions.map((emotion, index) => (
              <span 
                key={index}
                className="px-3 py-1 bg-muted text-sm rounded-full"
              >
                {emotion.name}
              </span>
            ))}
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            {result.emotions.map((emotion, index) => (
              <p key={index}>
                <span className="font-medium text-foreground">{emotion.name}</span>: {emotion.description}
              </p>
            ))}
          </div>
        </div>
        
        {/* 요약 */}
        <div className="space-y-3">
          <h3 className="font-medium">오늘의 요약</h3>
          <p className="text-muted-foreground leading-relaxed">{result.summary}</p>
        </div>
        
        {/* 성찰 질문 */}
        {result.reflectionQuestions && result.reflectionQuestions.length > 0 ? (
          <ReflectionQuestions 
            questions={result.reflectionQuestions} 
            emotions={result.emotions}
            aiAnalysisId={aiAnalysisId}
          />
        ) : (
          <div className="space-y-3">
            <h3 className="font-medium">생각해볼 점</h3>
            <p className="text-muted-foreground leading-relaxed italic">{result.reflection}</p>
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
