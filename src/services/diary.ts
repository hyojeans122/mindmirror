// 일기 관련 서비스 함수들
// Difficulty: Mid
// Learning Keywords: Supabase CRUD, TypeScript, 에러 핸들링, 날짜 처리

import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

type DiaryInsert = Database['public']['Tables']['diaries']['Insert'];
type DiaryUpdate = Database['public']['Tables']['diaries']['Update'];
type DiaryRow = Database['public']['Tables']['diaries']['Row'];

export interface CreateDiaryData {
  title: string;
  content: string;
  entry_date: string; // YYYY-MM-DD 형식
}

export interface UpdateDiaryData {
  title?: string;
  content?: string;
}

/**
 * 새로운 일기를 생성합니다
 */
export async function createDiary(diaryData: CreateDiaryData): Promise<DiaryRow> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const insertData: DiaryInsert = {
    user_id: user.id,
    title: diaryData.title,
    content: diaryData.content,
    entry_date: diaryData.entry_date,
  };

  const { data, error } = await supabase
    .from('diaries')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('일기 생성 오류:', error);
    throw new Error(`일기 저장에 실패했습니다: ${error.message}`);
  }

  return data;
}

/**
 * 특정 날짜의 일기를 조회합니다
 */
export async function getDiaryByDate(date: string): Promise<DiaryRow | null> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .select('*')
    .eq('user_id', user.id)
    .eq('entry_date', date)
    .single();

  if (error) {
    // 데이터가 없는 경우는 에러가 아님
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('일기 조회 오류:', error);
    throw new Error(`일기 조회에 실패했습니다: ${error.message}`);
  }

  return data;
}

/**
 * 사용자의 일기 목록을 조회합니다 (AI 분석 상태 포함)
 * @param limit 조회할 개수
 * @param offset 건너뛸 개수
 * @returns 일기 목록
 */
export const getDiaries = async (limit: number = 10, offset: number = 0) => {
  const { data, error } = await supabase
    .from('diaries')
    .select(`
      *,
      ai_analyses!left(id)
    `)
    .order('entry_date', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error('일기 목록 조회 오류:', error);
    throw new Error('일기 목록을 불러오는데 실패했습니다.');
  }

  // AI 분석 상태를 포함한 확장된 일기 데이터 반환
  return data.map(diary => ({
    ...diary,
    is_analyzed: diary.ai_analyses && diary.ai_analyses.length > 0
  }));
};

/**
 * 특정 ID의 일기를 조회합니다
 */
export async function getDiaryById(id: string): Promise<DiaryRow | null> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('일기 조회 오류:', error);
    throw new Error(`일기 조회에 실패했습니다: ${error.message}`);
  }

  return data;
}

/**
 * 일기를 수정합니다
 */
export async function updateDiary(id: string, updateData: UpdateDiaryData): Promise<DiaryRow> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('일기 수정 오류:', error);
    throw new Error(`일기 수정에 실패했습니다: ${error.message}`);
  }

  return data;
}

/**
 * 일기를 삭제합니다
 */
export async function deleteDiary(id: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { error } = await supabase
    .from('diaries')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    console.error('일기 삭제 오류:', error);
    throw new Error(`일기 삭제에 실패했습니다: ${error.message}`);
  }
}

/**
 * 날짜 범위로 일기를 조회합니다
 */
export async function getDiariesByDateRange(
  startDate: string, 
  endDate: string
): Promise<DiaryRow[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .select('*')
    .eq('user_id', user.id)
    .gte('entry_date', startDate)
    .lte('entry_date', endDate)
    .order('entry_date', { ascending: false });

  if (error) {
    console.error('날짜 범위 일기 조회 오류:', error);
    throw new Error(`일기 조회에 실패했습니다: ${error.message}`);
  }

  return data || [];
}

/**
 * 오늘 날짜 문자열을 반환합니다 (YYYY-MM-DD)
 */
export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 오늘의 일기가 이미 작성되었는지 확인합니다
 */
export async function checkTodayDiaryExists(): Promise<boolean> {
  try {
    const todayDiary = await getDiaryByDate(getTodayDateString());
    return todayDiary !== null;
  } catch (error) {
    console.error('오늘 일기 확인 오류:', error);
    return false;
  }
} 