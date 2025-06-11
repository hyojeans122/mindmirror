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
export const createDiary = async (diaryData: CreateDiaryData): Promise<DiaryRow> => {
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error('createDiary: 사용자 인증 실패');
    throw new Error('사용자 인증이 필요합니다.');
  }

  if (!diaryData.title || !diaryData.content) {
    console.error('createDiary: 필수 데이터 누락', diaryData);
    throw new Error('제목과 내용을 모두 입력해주세요.');
  }

  const insertData: DiaryInsert = {
    user_id: user.id,
    title: diaryData.title,
    content: diaryData.content,
    entry_date: diaryData.entry_date || new Date().toISOString().split('T')[0],
  };

  const { data, error } = await supabase
    .from('diaries')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('createDiary: Supabase 에러 상세:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    });
    throw new Error(`일기 저장에 실패했습니다: ${error.message}`);
  }

  return data;
}

/**
 * 특정 날짜의 일기를 조회합니다 (기존: 단건 조회)
 * @deprecated 하루에 여러 일기 작성을 위해 getDiariesByDate 사용 권장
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
 * 특정 날짜의 모든 일기를 조회합니다 (하루 여러 일기 지원)
 */
export async function getDiariesByDate(date: string): Promise<DiaryRow[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .select('*')
    .eq('user_id', user.id)
    .eq('entry_date', date)
    .order('created_at', { ascending: false }); // 최신순 정렬

  if (error) {
    console.error('일기 조회 오류:', error);
    throw new Error(`일기 조회에 실패했습니다: ${error.message}`);
  }

  return data || [];
}

/**
 * 사용자의 일기 목록을 조회합니다 (AI 분석 상태 포함)
 * @param limit 조회할 개수
 * @param offset 건너뛸 개수
 * @returns 일기 목록
 */
export const getDiaries = async (limit: number = 10, offset: number = 0) => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('로그인이 필요합니다');
  }

  // 복잡한 정렬을 위해 클라이언트 사이드에서 정렬 처리
  // 1차: entry_date 내림차순 (최신 날짜 먼저)  
  // 2차: 같은 날짜 내에서 시간 내림차순 (늦은 시간 먼저: 23시 > 0시)
  const { data, error } = await supabase
    .from('diaries')
    .select(`
      *,
      ai_analyses!left(id)
    `)
    .eq('user_id', user.id)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error('일기 목록 조회 오류:', error);
    throw new Error('일기 목록을 불러오는데 실패했습니다.');
  }

  if (!data) {
    return [];
  }

  // 클라이언트 사이드에서 정교한 시간 정렬 수행
  const sortedData = data.sort((a, b) => {
    // 1차 정렬: entry_date (최신 날짜 먼저)
    const dateCompare = new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime();
    if (dateCompare !== 0) return dateCompare;

    // 2차 정렬: 같은 날짜 내에서 시간 정렬 (최신 시간이 위로)
    const aTime = new Date(a.created_at);
    const bTime = new Date(b.created_at);
    
    // 단순히 created_at 시간 기준으로 내림차순 정렬 (최신이 위로)
    return bTime.getTime() - aTime.getTime();
  });

  // AI 분석 상태를 포함한 확장된 일기 데이터 반환
  return sortedData.map(diary => ({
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
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('날짜 범위 일기 조회 오류:', error);
    throw new Error(`일기 조회에 실패했습니다: ${error.message}`);
  }

  if (!data) {
    return [];
  }

  // 클라이언트 사이드에서 정교한 시간 정렬 수행
  const sortedData = data.sort((a, b) => {
    // 1차 정렬: entry_date (최신 날짜 먼저)
    const dateCompare = new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime();
    if (dateCompare !== 0) return dateCompare;

    // 2차 정렬: 같은 날짜 내에서 시간 정렬 (최신 시간이 위로)
    const aTime = new Date(a.created_at);
    const bTime = new Date(b.created_at);
    
    // 단순히 created_at 시간 기준으로 내림차순 정렬 (최신이 위로)
    return bTime.getTime() - aTime.getTime();
  });

  return sortedData;
}

/**
 * 오늘 날짜 문자열을 반환합니다 (YYYY-MM-DD)
 * 로컬 타임존 기준으로 안전하게 날짜를 생성합니다
 */
export function getTodayDateString(): string {
  const today = new Date();
  // 로컬 타임존 기준으로 안전하게 날짜 처리
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const dateString = `${year}-${month}-${day}`;
  
  return dateString;
}

/**
 * 오늘의 일기가 이미 작성되었는지 확인합니다 (여러 일기 지원)
 */
export async function checkTodayDiaryExists(): Promise<boolean> {
  try {
    const todayDiaries = await getDiariesByDate(getTodayDateString());
    return todayDiaries.length > 0;
  } catch (error) {
    console.error('오늘 일기 확인 오류:', error);
    return false;
  }
}

/**
 * 오늘 작성된 일기의 개수를 조회합니다
 */
export async function getTodayDiariesCount(): Promise<number> {
  try {
    const todayDiaries = await getDiariesByDate(getTodayDateString());
    return todayDiaries.length;
  } catch (error) {
    console.error('오늘 일기 개수 확인 오류:', error);
    return 0;
  }
}

/**
 * 사용자가 일기를 작성한 모든 날짜들을 반환합니다
 * 캘린더에서 일기가 있는 날짜를 표시하기 위해 사용
 */
export async function getDiaryDates(): Promise<string[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    console.error('getDiaryDates: 사용자 인증 실패');
    throw new Error('로그인이 필요합니다');
  }

  const { data, error } = await supabase
    .from('diaries')
    .select('entry_date')
    .eq('user_id', user.id)
    .order('entry_date', { ascending: false });

  if (error) {
    console.error('getDiaryDates: Supabase 에러:', error);
    throw new Error(`일기 날짜 조회에 실패했습니다: ${error.message}`);
  }

  // 중복 제거하여 유니크한 날짜들만 반환
  const uniqueDates = [...new Set(data.map(item => item.entry_date))];
  
  return uniqueDates;
} 