import { supabase } from "@/integrations/supabase/client";
import type { ProfileInsert, ProfileUpdate } from "@/integrations/supabase/types";

// 인증 서비스 - Supabase Auth 기능들을 관리하는 서비스
// Difficulty: Mid
// Learning Keywords: Supabase Auth, 세션 관리, 인증 플로우, 에러 핸들링

export interface AuthError {
  message: string;
  status?: number;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

// 영어 에러 메시지를 한글로 번역하는 함수
const translateAuthError = (errorMessage: string): string => {
  const errorTranslations: Record<string, string> = {
    "Email not confirmed": "이메일 인증을 완료해주세요. 회원가입 시 발송된 인증 이메일을 확인하시거나, 스팸함을 확인해보세요.",
    "Invalid login credentials": "이메일 또는 비밀번호가 잘못되었습니다.",
    "User not found": "등록되지 않은 이메일입니다.",
    "Password is too weak": "비밀번호가 너무 약합니다. 6자 이상 입력해주세요.",
    "Email already registered": "이미 가입된 이메일입니다.",
    "Unable to validate email address: invalid format": "유효하지 않은 이메일 형식입니다.",
    "Database error saving new user": "사용자 정보 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
    "signup_disabled": "회원가입이 일시적으로 비활성화되었습니다.",
    "too_many_requests": "너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.",
  };

  // 정확한 일치 검색
  if (errorTranslations[errorMessage]) {
    return errorTranslations[errorMessage];
  }

  // 부분 문자열 검색
  for (const [englishError, koreanError] of Object.entries(errorTranslations)) {
    if (errorMessage.toLowerCase().includes(englishError.toLowerCase())) {
      return koreanError;
    }
  }

  // 번역되지 않은 경우 원본 반환
  return errorMessage;
};

// 회원가입 함수
export const signUp = async ({ email, password, fullName }: SignUpData) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      throw error;
    }

    return { user: data.user, session: data.session };
  } catch (error: any) {
    throw {
      message: translateAuthError(error.message) || "회원가입 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 로그인 함수
export const signIn = async ({ email, password }: SignInData) => {
  try {
    console.log('🔐 로그인 시작:', email);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('❌ 로그인 에러:', error);
      throw error;
    }

    console.log('✅ 로그인 성공:', {
      user: data.user?.email,
      session: data.session ? {
        expires_at: data.session.expires_at,
        token_type: data.session.token_type,
        access_token: data.session.access_token ? '존재함' : '없음'
      } : null
    });

    // 세션이 로컬스토리지에 저장되었는지 확인
    setTimeout(() => {
      const storedSession = localStorage.getItem('sb-auvlucrqmglxjuvagsvw-auth-token');
      console.log('💾 로그인 후 로컬스토리지 확인:', storedSession ? '세션 저장됨' : '세션 저장 안됨');
    }, 100);

    return { user: data.user, session: data.session };
  } catch (error: any) {
    console.error('❌ 로그인 실패:', error);
    throw {
      message: translateAuthError(error.message) || "로그인 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 구글 로그인 함수
export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      throw error;
    }

    return data;
  } catch (error: any) {
    throw {
      message: error.message || "구글 로그인 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 로그아웃 함수
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      throw error;
    }
  } catch (error: any) {
    throw {
      message: error.message || "로그아웃 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 현재 사용자 정보 가져오기
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      throw error;
    }

    return user;
  } catch (error: any) {
    throw {
      message: error.message || "사용자 정보를 가져오는 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 세션 정보 가져오기
export const getSession = async () => {
  try {
    console.log('🔍 getSession() 호출 시작');
    const { data: { session }, error } = await supabase.auth.getSession();
    
    console.log('📊 getSession() 응답:', {
      session: session ? {
        user_id: session.user?.id,
        user_email: session.user?.email,
        expires_at: session.expires_at,
        token_type: session.token_type
      } : null,
      error: error?.message || null
    });
    
    if (error) {
      console.error('❌ getSession() 에러:', error);
      throw error;
    }

    return session;
  } catch (error: any) {
    console.error('❌ getSession() 예외:', error);
    throw {
      message: error.message || "세션 정보를 가져오는 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 비밀번호 재설정 이메일 전송
export const resetPassword = async (email: string) => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      throw error;
    }
  } catch (error: any) {
    throw {
      message: error.message || "비밀번호 재설정 이메일 전송 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 프로필 정보 업데이트
export const updateProfile = async (updates: ProfileUpdate) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error("인증되지 않은 사용자입니다.");

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error: any) {
    throw {
      message: error.message || "프로필 업데이트 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 사용자 프로필 가져오기
export const getUserProfile = async (userId?: string) => {
  try {
    const targetUserId = userId || (await getCurrentUser())?.id;
    if (!targetUserId) throw new Error("사용자 ID가 없습니다.");

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error: any) {
    throw {
      message: error.message || "프로필 정보를 가져오는 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 인증 상태 변경 리스너 설정
export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  return supabase.auth.onAuthStateChange(callback);
};

// 이메일 확인 여부 체크
export const isEmailConfirmed = (user: any) => {
  return user?.email_confirmed_at !== null;
}; 