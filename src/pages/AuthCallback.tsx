import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";

// OAuth 인증 완료 후 콜백을 처리하는 페이지
// 구글 로그인 등 소셜 로그인 후 리디렉션되는 페이지
// Difficulty: Easy
// Learning Keywords: OAuth Callback, Supabase Auth, React Router, useSearchParams

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    console.log('🔄 [DEBUG] AuthCallback 컴포넌트 시작');
    console.log('🌐 [DEBUG] 현재 URL:', window.location.href);
    console.log('📊 [DEBUG] URL 파라미터들:', Object.fromEntries(searchParams.entries()));
    console.log('👤 [DEBUG] 현재 사용자 상태:', { user: user?.email, loading });
    
    // PC/모바일 환경 및 브라우저 정보 로깅
    console.log('💻 [DEBUG] 환경 정보:', {
      userAgent: navigator.userAgent,
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack
    });
    
    // 브라우저 저장소 상태 확인
    try {
      const localStorageTest = localStorage.getItem('sb-auvlucrqmglxjuvagsvw-auth-token');
      const sessionStorageTest = sessionStorage.getItem('sb-auvlucrqmglxjuvagsvw-auth-token');
      console.log('💾 [DEBUG] 저장소 상태:', {
        localStorage: localStorageTest ? '존재함' : 'null',
        sessionStorage: sessionStorageTest ? '존재함' : 'null',
        localStorageSupported: typeof Storage !== 'undefined',
        thirdPartyCookies: document.cookie ? '허용됨' : '차단됨'
      });
    } catch (e) {
      console.error('💾 [DEBUG] 저장소 접근 실패:', e);
    }
    
    // URL에서 에러 파라미터 확인
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    const errorCode = searchParams.get('error_code');
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    
    console.log('🔍 [DEBUG] OAuth 파라미터 분석:', { 
      hasError: !!error, 
      hasCode: !!code, 
      hasState: !!state,
      error, 
      errorDescription, 
      errorCode 
    });
    
    if (error) {
      console.error('❌ [DEBUG] OAuth 에러 발견:', { error, errorDescription, errorCode });
      console.error('URL 전체:', window.location.href);
      
      toast({
        title: "로그인 실패",
        description: errorDescription || "소셜 로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      
      // 에러 발생 시 로그인 페이지로 리디렉션
      console.log('🔙 [DEBUG] 로그인 페이지로 리디렉션');
      navigate('/auth', { replace: true });
      return;
    }

    console.log('✅ [DEBUG] OAuth 에러 없음, 사용자 상태 확인 중...');

    // 로딩이 완료되고 사용자가 있으면 홈으로 이동
    if (!loading) {
      console.log('⏳ [DEBUG] 로딩 완료, 사용자 확인:', { hasUser: !!user, userEmail: user?.email });
      
      if (user) {
        console.log('✅ [DEBUG] OAuth 로그인 성공! 홈으로 이동:', user.email);
        
        toast({
          title: "로그인 성공",
          description: `${user.email}으로 로그인되었습니다.`,
          variant: "default",
        });
        
        navigate('/', { replace: true });
      } else {
        // 사용자가 없으면 로그인 페이지로 이동
        console.warn('⚠️ [DEBUG] OAuth 콜백에서 사용자 정보 없음, 다시 로그인 페이지로');
        
        // PC에서 세션 복구 시도
        console.log('🔄 [DEBUG] PC 환경에서 세션 복구 시도...');
        const attemptSessionRecovery = async () => {
          try {
            const { data: { session }, error } = await supabase.auth.getSession();
            console.log('🔄 [DEBUG] 세션 복구 결과:', { session: !!session, error });
            
            if (session && session.user) {
              console.log('✅ [DEBUG] 세션 복구 성공:', session.user.email);
              // AuthContext가 업데이트되기를 기다림
              setTimeout(() => {
                if (user) {
                  navigate('/', { replace: true });
                } else {
                  console.warn('⚠️ [DEBUG] 세션 복구 후에도 user 상태 업데이트 안됨');
                  navigate('/auth', { replace: true });
                }
              }, 1000);
            } else {
              console.warn('⚠️ [DEBUG] 세션 복구 실패, 로그인 페이지로');
              navigate('/auth', { replace: true });
            }
          } catch (recoveryError) {
            console.error('💥 [DEBUG] 세션 복구 중 에러:', recoveryError);
            navigate('/auth', { replace: true });
          }
        };
        
        attemptSessionRecovery();
      }
    } else {
      console.log('⏳ [DEBUG] 아직 로딩 중... 대기');
    }
  }, [loading, user, navigate, searchParams, toast]);

  // 로딩 중 표시
  return (
    <Layout maxWidth="md" centerContent>
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary mx-auto"></div>
        <h2 className="text-xl font-semibold text-mindmirror-text">로그인 처리 중...</h2>
        <p className="text-mindmirror-text-light">잠시만 기다려주세요.</p>
      </div>
    </Layout>
  );
};

export default AuthCallback; 