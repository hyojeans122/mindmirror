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
    // URL에서 에러 파라미터 확인
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    const errorCode = searchParams.get('error_code');
    
    if (error) {
      console.error('OAuth 에러:', { error, errorDescription, errorCode });
      
      toast({
        title: "로그인 실패",
        description: errorDescription || "소셜 로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      
      // 에러 발생 시 로그인 페이지로 리디렉션
      navigate('/auth', { replace: true });
      return;
    }

    // 로딩이 완료되고 사용자가 있으면 홈으로 이동
    if (!loading) {
      if (user) {
        console.log('OAuth 로그인 성공:', user.email);
        
        toast({
          title: "로그인 성공",
          description: `${user.email}으로 로그인되었습니다.`,
          variant: "default",
        });
        
        navigate('/', { replace: true });
      } else {
        // 사용자가 없으면 세션 복구 시도
        const attemptSessionRecovery = async () => {
          try {
            const { data: { session }, error } = await supabase.auth.getSession();
            
            if (session && session.user) {
              console.log('세션 복구 성공:', session.user.email);
              // AuthContext가 업데이트되기를 기다림
              setTimeout(() => {
                if (user) {
                  navigate('/', { replace: true });
                } else {
                  navigate('/auth', { replace: true });
                }
              }, 1000);
            } else {
              console.warn('OAuth 콜백에서 사용자 정보 없음');
              navigate('/auth', { replace: true });
            }
          } catch (recoveryError) {
            console.error('세션 복구 중 에러:', recoveryError);
            navigate('/auth', { replace: true });
          }
        };
        
        attemptSessionRecovery();
      }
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