
import { supabase } from "@/integrations/supabase/client";
import { AIAnalysisResult } from "@/components/AIAnalysis";
import { analyzeJournal } from "./aiService";

export async function saveJournalEntry(content: string, userId: string): Promise<{ id: string }> {
  const { data, error } = await supabase
    .from('journal_entries')
    .insert([{ content, user_id: userId }])
    .select('id')
    .single();

  if (error) {
    console.error("Error saving journal entry:", error);
    throw error;
  }

  return { id: data.id };
}

export async function saveAnalysisResult(entryId: string, result: AIAnalysisResult): Promise<void> {
  const { error } = await supabase
    .from('ai_analyses')
    .insert([{
      entry_id: entryId,
      emotions: result.emotions,
      summary: result.summary,
      reflection: result.reflection,
      encouragement: result.encouragement
    }]);

  if (error) {
    console.error("Error saving analysis result:", error);
    throw error;
  }
}

export async function analyzeAndSaveJournal(content: string, userId: string): Promise<{
  entryId: string;
  analysis: AIAnalysisResult;
}> {
  // 1. 일기 저장
  const { id: entryId } = await saveJournalEntry(content, userId);

  // 2. AI 분석 요청
  const analysis = await analyzeJournal(content);

  // 3. 분석 결과 저장
  await saveAnalysisResult(entryId, analysis);

  return {
    entryId,
    analysis
  };
}
