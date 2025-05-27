import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { getUserProfile } from '@/services/auth';
import { SessionManager, setSecurityHeaders } from '@/utils/security';

// CONTRIBUTING.md 기준에 따른 AuthContext 구성
// - src/lib/supabase.ts 인스턴스만 사용 (client.ts 사용 금지)
// - initialized 상태로 무한 로딩 방지
// - 직접 API 호출로 세션 복원
// - profile 상태 관리 및 refreshProfile 함수 추가
// - 보안 강화: 세션 타임아웃 관리, 보안 헤더 설정
// Difficulty: Mid  
// Learning Keywords: React Context, Supabase Auth, 직접 API 호출, 세션 복원, 무한 로딩 방지, Profile 관리, 보안 강화

interface Profile {
  id: string;
  full_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  email: string;
  username?: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  initialized: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  sessionTimeoutMinutes: number;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  initialized: false,
  signOut: async () => {},
  refreshProfile: async () => {},
  sessionTimeoutMinutes: 0,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [sessionManager, setSessionManager] = useState<SessionManager | null>(null);

  // 프로필 정보 새로고침 함수
  const refreshProfile = async () => {
    try {
      if (!user) {
        setProfile(null);
        return;
      }
      
      console.log('🔄 프로필 정보 새로고침 시작');
      const profileData = await getUserProfile(user.id);
      setProfile(profileData);
      console.log('✅ 프로필 정보 새로고침 완료:', profileData);
    } catch (error) {
      console.error('❌ 프로필 정보 새로고침 실패:', error);
      setProfile(null);
    }
  };

  // 로그아웃 함수 - CONTRIBUTING.md 기준에 따른 직접 API 호출
  const handleSignOut = async () => {
    try {
      console.log('🚪 로그아웃 시작');
      
      // 세션 매니저 정리
      if (sessionManager) {
        sessionManager.destroy();
        setSessionManager(null);
      }
      
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('❌ 로그아웃 에러:', error);
        throw error;
      }
      setUser(null);
      setSession(null);
      setProfile(null);
      console.log('✅ 로그아웃 완료');
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    }
  };

  // 세션 타임아웃 핸들러
  const handleSessionTimeout = async () => {
    console.warn('⏰ 세션 타임아웃으로 인한 자동 로그아웃');
    await handleSignOut();
    
    // 사용자에게 알림 (토스트나 모달로 대체 가능)
    if (window.confirm('세션이 만료되었습니다. 다시 로그인하시겠습니까?')) {
      window.location.href = '/auth';
    }
  };

  // 사용자 정보가 변경될 때마다 프로필 정보 새로고침
  useEffect(() => {
    if (user && initialized) {
      refreshProfile();
    } else if (!user) {
      setProfile(null);
    }
  }, [user, initialized]);

  // 세션 관리 설정
  useEffect(() => {
    if (user && !sessionManager) {
      // 30분 세션 타임아웃 설정
      const newSessionManager = new SessionManager(30, handleSessionTimeout);
      setSessionManager(newSessionManager);
      console.log('🕐 세션 타임아웃 관리 시작 (30분)');
    } else if (!user && sessionManager) {
      sessionManager.destroy();
      setSessionManager(null);
      console.log('🕐 세션 타임아웃 관리 종료');
    }
  }, [user]);

  // 보안 헤더 설정 (앱 시작 시 한 번만)
  useEffect(() => {
    setSecurityHeaders();
    console.log('🔒 보안 헤더 설정 완료');
  }, []);

  useEffect(() => {
    let isMounted = true;

    // CONTRIBUTING.md 기준: supabase.auth.getSession()을 직접 호출해 초기 세션 복원
    const loadSession = async () => {
      try {
        console.log('🔄 getSession() 호출 시작');
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        console.log('📥 getSession() 응답:', { session: currentSession, error });
        
        if (error) {
          console.error('❌ getSession 에러:', error);
          throw error;
        }
        
        if (isMounted) {
          if (currentSession) {
            console.log('✅ 기존 세션 발견:', currentSession.user?.email);
            setSession(currentSession);
            setUser(currentSession.user);
          } else {
            console.log('ℹ️ 기존 세션 없음');
            setSession(null);
            setUser(null);
          }
          setLoading(false);
          setInitialized(true); // CONTRIBUTING.md 기준: 초기화 완료 후 렌더링 허용
        }
      } catch (error) {
        console.error('❌ 세션 로드 실패:', error);
        if (isMounted) {
          setSession(null);
          setUser(null);
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    // CONTRIBUTING.md 기준: onAuthStateChange()를 함께 설정하여 로그인/로그아웃 이벤트 수신
    console.log('👂 Auth state change 리스너 등록');
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      console.log('🔔 Auth 이벤트:', event, newSession ? newSession.user?.email : 'no session');
      
      if (isMounted) {
        setSession(newSession);
        setUser(newSession?.user || null);
        setLoading(false);
        if (!initialized) {
          setInitialized(true);
        }
      }
    });

    loadSession();

    return () => {
      console.log('🧹 AuthProvider cleanup');
      isMounted = false;
      subscription.unsubscribe();
      
      // 세션 매니저 정리
      if (sessionManager) {
        sessionManager.destroy();
      }
    };
  }, [initialized]);

  // CONTRIBUTING.md 기준: initialized: true 설정 후만 children을 렌더링 (무한 로딩 방지)
  if (!initialized) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      profile, 
      loading, 
      initialized, 
      signOut: handleSignOut,
      refreshProfile,
      sessionTimeoutMinutes: sessionManager?.getRemainingMinutes() || 0
    }}>
      {children}
    </AuthContext.Provider>
  );
}; 