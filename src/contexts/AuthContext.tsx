import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

// CONTRIBUTING.md 기준에 따른 AuthContext 구성
// - src/lib/supabase.ts 인스턴스만 사용 (client.ts 사용 금지)
// - initialized 상태로 무한 로딩 방지
// - 직접 API 호출로 세션 복원
// Difficulty: Easy  
// Learning Keywords: React Context, Supabase Auth, 직접 API 호출, 세션 복원, 무한 로딩 방지

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  initialized: false,
  signOut: async () => {},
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
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // 로그아웃 함수 - CONTRIBUTING.md 기준에 따른 직접 API 호출
  const handleSignOut = async () => {
    try {
      console.log('🚪 로그아웃 시작');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('❌ 로그아웃 에러:', error);
        throw error;
      }
      setUser(null);
      setSession(null);
      console.log('✅ 로그아웃 완료');
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    }
  };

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
    };
  }, [initialized]);

  // CONTRIBUTING.md 기준: initialized: true 설정 후만 children을 렌더링 (무한 로딩 방지)
  if (!initialized) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, initialized, signOut: handleSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}; 