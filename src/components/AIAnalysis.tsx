
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import EmotionTag from "./EmotionTag";
import ReflectionQuestions from "./ReflectionQuestions";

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
}

const AIAnalysis = ({ result, onBack, isLoading }: AIAnalysisProps) => {
  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto w-full flex flex-col items-center justify-center space-y-6 py-12 animate-fade-in">
        <div className="text-center">
          <div className="inline-block rounded-full bg-mindmirror-light-blue p-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-mindmirror-blue animate-pulse-slow"></div>
          </div>
          <h2 className="text-2xl font-medium text-mindmirror-navy mb-2">일기 분석 중...</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            AI가 당신의 일기를 분석하고 있어요. 당신의 감정과 경험을 깊이 이해하려고 노력하고 있습니다.
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col space-y-6 animate-fade-in">
      <Button 
        variant="ghost" 
        onClick={onBack} 
        className="flex items-center w-fit"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        일기로 돌아가기
      </Button>

      <div>
        <h2 className="text-2xl font-medium text-mindmirror-navy mb-4">AI 분석 결과</h2>
        
        <div className="grid gap-6 mb-8">
          {/* Emotions Card */}
          <Card className="border-mindmirror-light-blue">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">오늘의 주요 감정</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {result.emotions.map((emotion, index) => (
                  <EmotionTag key={index} emotion={emotion.name} />
                ))}
              </div>
              <div className="space-y-2">
                {result.emotions.map((emotion, index) => (
                  <div key={index}>
                    <p className="text-sm">
                      <span className="font-medium text-mindmirror-navy">{emotion.name}: </span> 
                      {emotion.description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          
          {/* Summary Card */}
          <Card className="border-mindmirror-light-blue">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">오늘 한 일 요약</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{result.summary}</p>
            </CardContent>
          </Card>
          
          {/* Reflection Questions */}
          {result.reflectionQuestions && result.reflectionQuestions.length > 0 ? (
            <ReflectionQuestions 
              questions={result.reflectionQuestions} 
              emotions={result.emotions}
            />
          ) : (
            <Card className="border-mindmirror-light-blue bg-mindmirror-light-blue/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">생각해볼 질문</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="italic">{result.reflection}</p>
              </CardContent>
            </Card>
          )}
          
          {/* Encouragement */}
          <Card className="border-mindmirror-light-blue bg-mindmirror-warm-gray/30">
            <CardContent className="pt-6">
              <p className="text-center font-medium text-mindmirror-navy">
                {result.encouragement}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIAnalysis;
