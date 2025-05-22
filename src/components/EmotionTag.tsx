
import React from "react";
import { cn } from "@/lib/utils";

interface EmotionTagProps {
  emotion: string;
  className?: string;
}

const getEmotionColor = (emotion: string): string => {
  // Map of common emotions to color classes
  const emotionColors: Record<string, string> = {
    // Positive emotions
    "행복": "bg-teal-100 text-teal-800 border-teal-200",
    "기쁨": "bg-emerald-100 text-emerald-800 border-emerald-200",
    "감사": "bg-green-100 text-green-800 border-green-200",
    "만족": "bg-lime-100 text-lime-800 border-lime-200",
    "희망": "bg-yellow-100 text-yellow-800 border-yellow-200",
    "자신감": "bg-orange-100 text-orange-800 border-orange-200",
    "평온": "bg-sky-100 text-sky-800 border-sky-200",
    "흥분": "bg-amber-100 text-amber-800 border-amber-200",
    
    // Negative emotions
    "슬픔": "bg-blue-100 text-blue-800 border-blue-200",
    "불안": "bg-indigo-100 text-indigo-800 border-indigo-200",
    "분노": "bg-red-100 text-red-800 border-red-200",
    "두려움": "bg-violet-100 text-violet-800 border-violet-200",
    "실망": "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
    "좌절": "bg-rose-100 text-rose-800 border-rose-200",
    "죄책감": "bg-purple-100 text-purple-800 border-purple-200",
    "후회": "bg-pink-100 text-pink-800 border-pink-200",
    
    // Neutral emotions
    "혼란": "bg-slate-100 text-slate-800 border-slate-200",
    "피곤": "bg-gray-100 text-gray-800 border-gray-200",
    "무기력": "bg-zinc-100 text-zinc-800 border-zinc-200",
    "지루함": "bg-stone-100 text-stone-800 border-stone-200",
    "호기심": "bg-amber-100 text-amber-800 border-amber-200",
    "놀람": "bg-cyan-100 text-cyan-800 border-cyan-200"
  };

  // Default color if emotion not in map
  return emotionColors[emotion] || "bg-mindmirror-light-blue text-mindmirror-navy border-mindmirror-blue";
};

const EmotionTag = ({ emotion, className }: EmotionTagProps) => {
  const colorClass = getEmotionColor(emotion);
  
  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-sm font-medium border", 
      colorClass,
      className
    )}>
      {emotion}
    </span>
  );
};

export default EmotionTag;
