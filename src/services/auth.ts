import { supabase } from "@/integrations/supabase/client";
import { 
  validatePasswordStrength, 
  validateEmail, 
  loginRateLimiter, 
  maskSensitiveData,
  sanitizeInput 
} from "@/utils/security";

// 인증 서비스 - Supabase Auth 기능들을 관리하는 서비스
// 보안 강화: 비밀번호 강도 검증, Rate limiting, 로그 마스킹 등 추가
// Difficulty: Mid
// Learning Keywords: Supabase Auth, 세션 관리, 인증 플로우, 에러 핸들링, 보안 강화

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

export interface ProfileUpdate {
  full_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  username?: string | null;
}

// 보안 강화된 로깅 함수
const secureLog = (level: 'info' | 'error' | 'warn', message: string, data?: any) => {
  const maskedData = data ? maskSensitiveData(data) : undefined;
  console[level](`🔐 [AUTH] ${message}`, maskedData);
};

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
    "rate_limit_exceeded": "로그인 시도 횟수를 초과했습니다. 잠시 후 다시 시도해주세요.",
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

// 회원가입 함수 (보안 강화)
export const signUp = async ({ email, password, fullName }: SignUpData) => {
  try {
    // 입력 검증 및 정제
    const sanitizedEmail = sanitizeInput(email, 254).toLowerCase();
    const sanitizedFullName = fullName ? sanitizeInput(fullName, 100) : undefined;
    
    // 이메일 형식 검증
    if (!validateEmail(sanitizedEmail)) {
      throw new Error("유효하지 않은 이메일 형식입니다.");
    }
    
    // 비밀번호 강도 검증
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      throw new Error(`비밀번호가 보안 요구사항을 충족하지 않습니다:\n${passwordValidation.feedback.join('\n')}`);
    }
    
    secureLog('info', '회원가입 시작', { email: sanitizedEmail, fullName: sanitizedFullName });
    
    const { data, error } = await supabase.auth.signUp({
      email: sanitizedEmail,
      password,
      options: {
        data: {
          full_name: sanitizedFullName,
        },
      },
    });

    if (error) {
      secureLog('error', '회원가입 실패', { error: error.message });
      throw error;
    }

    secureLog('info', '회원가입 성공', { userId: data.user?.id });
    return { user: data.user, session: data.session };
  } catch (error: any) {
    throw {
      message: translateAuthError(error.message) || "회원가입 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 로그인 함수 (Rate limiting 추가)
export const signIn = async ({ email, password }: SignInData) => {
  try {
    // 입력 검증 및 정제
    const sanitizedEmail = sanitizeInput(email, 254).toLowerCase();
    
    // 이메일 형식 검증
    if (!validateEmail(sanitizedEmail)) {
      throw new Error("유효하지 않은 이메일 형식입니다.");
    }
    
    // Rate limiting 체크
    const rateLimitResult = loginRateLimiter.checkAndIncrement(sanitizedEmail);
    if (!rateLimitResult.allowed) {
      const resetTime = new Date(rateLimitResult.resetTime!);
      secureLog('warn', 'Rate limit 초과', { email: sanitizedEmail, resetTime });
      throw new Error(`로그인 시도 횟수를 초과했습니다. ${resetTime.toLocaleTimeString()}에 다시 시도해주세요.`);
    }
    
    secureLog('info', '로그인 시작', { email: sanitizedEmail, remainingAttempts: rateLimitResult.remainingAttempts });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizedEmail,
      password,
    });

    if (error) {
      secureLog('error', '로그인 에러', { error: error.message, email: sanitizedEmail });
      throw error;
    }

    // 로그인 성공 시 Rate limit 초기화
    loginRateLimiter.reset(sanitizedEmail);
    
    secureLog('info', '로그인 성공', {
      user: data.user?.email,
      session: data.session ? {
        expires_at: data.session.expires_at,
        token_type: data.session.token_type,
        access_token: '존재함'
      } : null
    });

    // 세션이 로컬스토리지에 저장되었는지 확인
    setTimeout(() => {
      const storedSession = localStorage.getItem('sb-auvlucrqmglxjuvagsvw-auth-token');
      secureLog('info', '로그인 후 로컬스토리지 확인', { sessionStored: !!storedSession });
    }, 100);

    return { user: data.user, session: data.session };
  } catch (error: any) {
    secureLog('error', '로그인 실패', { error: error.message });
    throw {
      message: translateAuthError(error.message) || "로그인 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 구글 로그인 함수 (보안 강화)
export const signInWithGoogle = async () => {
  try {
    console.log('🚀 [DEBUG] 구글 로그인 시작');
    console.log('🌐 [DEBUG] 현재 URL:', window.location.href);
    console.log('🌐 [DEBUG] Origin:', window.location.origin);
    
    secureLog('info', '구글 로그인 시작');
    
    // 배포 환경에 맞는 리디렉션 URL 설정 (OAuth state parameter 문제 해결)
    const redirectUrl = `${window.location.origin}/auth/callback`;
    console.log('🔗 [DEBUG] 리디렉션 URL 설정:', redirectUrl);
    secureLog('info', '구글 로그인 리디렉션 URL', { redirectUrl });
    
    console.log('📱 [DEBUG] Supabase OAuth 요청 시작...');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
        skipBrowserRedirect: false,
      },
    });

    console.log('📱 [DEBUG] Supabase OAuth 응답:', { data, error });

    if (error) {
      console.error('❌ [DEBUG] 구글 로그인 에러:', error);
      secureLog('error', '구글 로그인 실패', { error: error.message });
      throw error;
    }

    console.log('✅ [DEBUG] 구글 로그인 OAuth 요청 성공');
    console.log('🔄 [DEBUG] 브라우저가 Google로 리디렉션됩니다...');
    secureLog('info', '구글 로그인 OAuth 요청 성공');
    
    return { data, error: null };
  } catch (error: any) {
    console.error('💥 [DEBUG] 구글 로그인 예외 발생:', error);
    secureLog('error', '구글 로그인 예외', { error: error.message });
    throw {
      message: translateAuthError(error.message) || "구글 로그인 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 카카오 로그인 함수 (보안 강화)
export const signInWithKakao = async () => {
  try {
    secureLog('info', '카카오 로그인 시작');
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });

    if (error) {
      secureLog('error', '카카오 로그인 실패', { error: error.message });
      throw error;
    }

    secureLog('info', '카카오 로그인 성공');
    return data;
  } catch (error: any) {
    throw {
      message: error.message || "카카오 로그인 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 로그아웃 함수 (보안 강화)
export const signOut = async () => {
  try {
    secureLog('info', '로그아웃 시작');
    
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      secureLog('error', '로그아웃 실패', { error: error.message });
      throw error;
    }
    
    secureLog('info', '로그아웃 성공');
  } catch (error: any) {
    throw {
      message: error.message || "로그아웃 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 현재 사용자 정보 가져오기 (보안 강화)
export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      secureLog('error', '사용자 정보 조회 실패', { error: error.message });
      throw error;
    }

    if (user) {
      secureLog('info', '사용자 정보 조회 성공', { userId: user.id, email: user.email });
    }

    return user;
  } catch (error: any) {
    throw {
      message: error.message || "사용자 정보를 가져오는 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 세션 정보 가져오기 (보안 강화)
export const getSession = async () => {
  try {
    secureLog('info', 'getSession() 호출 시작');
    const { data: { session }, error } = await supabase.auth.getSession();
    
    secureLog('info', 'getSession() 응답', {
      session: session ? {
        user_id: session.user?.id,
        user_email: session.user?.email,
        expires_at: session.expires_at,
        token_type: session.token_type
      } : null,
      error: error?.message || null
    });
    
    if (error) {
      secureLog('error', 'getSession() 에러', { error: error.message });
      throw error;
    }

    return session;
  } catch (error: any) {
    secureLog('error', 'getSession() 예외', { error: error.message });
    throw {
      message: error.message || "세션 정보를 가져오는 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 비밀번호 재설정 이메일 전송 (보안 강화)
export const resetPassword = async (email: string) => {
  try {
    // 입력 검증 및 정제
    const sanitizedEmail = sanitizeInput(email, 254).toLowerCase();
    
    // 이메일 형식 검증
    if (!validateEmail(sanitizedEmail)) {
      throw new Error("유효하지 않은 이메일 형식입니다.");
    }
    
    secureLog('info', '비밀번호 재설정 이메일 전송 시작', { email: sanitizedEmail });
    
    const { error } = await supabase.auth.resetPasswordForEmail(sanitizedEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      secureLog('error', '비밀번호 재설정 이메일 전송 실패', { error: error.message });
      throw error;
    }
    
    secureLog('info', '비밀번호 재설정 이메일 전송 성공', { email: sanitizedEmail });
  } catch (error: any) {
    throw {
      message: error.message || "비밀번호 재설정 이메일 전송 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 프로필 정보 업데이트 (보안 강화)
export const updateProfile = async (updates: ProfileUpdate) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error("인증되지 않은 사용자입니다.");

    // 입력 검증 및 정제
    const sanitizedUpdates: ProfileUpdate = {};
    
    if (updates.full_name !== undefined) {
      sanitizedUpdates.full_name = updates.full_name ? sanitizeInput(updates.full_name, 100) : null;
    }
    
    if (updates.phone !== undefined) {
      sanitizedUpdates.phone = updates.phone ? sanitizeInput(updates.phone, 20) : null;
    }
    
    if (updates.avatar_url !== undefined) {
      sanitizedUpdates.avatar_url = updates.avatar_url ? sanitizeInput(updates.avatar_url, 500) : null;
    }
    
    if (updates.username !== undefined) {
      sanitizedUpdates.username = updates.username ? sanitizeInput(updates.username, 50) : null;
    }

    secureLog('info', '프로필 업데이트 시작', { userId: user.id, fields: Object.keys(sanitizedUpdates) });

    const { data, error } = await supabase
      .from('profiles')
      .update(sanitizedUpdates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      secureLog('error', '프로필 업데이트 실패', { error: error.message, userId: user.id });
      throw error;
    }

    secureLog('info', '프로필 업데이트 성공', { userId: user.id });
    return data;
  } catch (error: any) {
    throw {
      message: error.message || "프로필 업데이트 중 오류가 발생했습니다.",
      status: error.status,
    } as AuthError;
  }
};

// 사용자 프로필 가져오기 (보안 강화)
export const getUserProfile = async (userId?: string) => {
  try {
    const targetUserId = userId || (await getCurrentUser())?.id;
    if (!targetUserId) throw new Error("사용자 ID가 없습니다.");

    secureLog('info', '프로필 정보 조회 시작', { userId: targetUserId });

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetUserId)
      .single();

    if (error) {
      secureLog('error', '프로필 정보 조회 실패', { error: error.message, userId: targetUserId });
      throw error;
    }

    secureLog('info', '프로필 정보 조회 성공', { userId: targetUserId });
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
  return supabase.auth.onAuthStateChange((event, session) => {
    secureLog('info', '인증 상태 변경', { event, userId: session?.user?.id });
    callback(event, session);
  });
};

// 이메일 확인 여부 체크
export const isEmailConfirmed = (user: any) => {
  return user?.email_confirmed_at !== null;
}; 