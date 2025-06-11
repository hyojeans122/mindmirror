import { useEffect, useState } from "react";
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
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // URL에서 세션 정보 파싱
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('OAuth 콜백 오류:', error);
          setError('로그인 처리 중 오류가 발생했습니다.');
          return;
        }

        if (data.session?.user) {
          // 로그인 성공
          toast({
            title: "로그인 성공",
            description: `${data.session.user.email}으로 로그인했습니다.`,
          });
          // 더 안정적인 리디렉션을 위해 약간의 지연 후 이동
          setTimeout(() => {
            window.location.href = '/';
          }, 400);
          return;
        }

        // URL 해시에서 직접 파싱 시도
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        
        if (accessToken) {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) {
            console.error('세션 복구 오류:', sessionError);
            setError('세션 복구 중 오류가  발생했습니다.');
            return;
          }
           
          if (sessionData.session?.user) {
            // 세션 복구 성공, 리디렉션
            setTimeout(() => {
              window.location.href = '/';
            }, 500);
            return;
          }
        }

        // 사용자 정보가 없으면 로그인 페이지로 리디렉션
        console.warn('OAuth 콜백에서 사용자 정보 없음');
        navigate('/auth');
        
      } catch (error) {
        console.error('인증 콜백 처리 오류:', error);
        setError('인증 처리 중 예상치 못한 오류가 발생했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    handleAuthCallback();
  }, [navigate]);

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