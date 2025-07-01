import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Smartphone, Monitor, ExternalLink } from "lucide-react";

// OAuth 인증 완료 후 콜백을 처리하는 페이지
// 모바일 기기 감지 및 앱 리디렉션 지원
// 구글 로그인 등 소셜 로그인 후 리디렉션되는 페이지

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  // 모바일 기기 감지
  const detectMobileDevice = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    return /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
  };

  const isIOS = () => {
    return /ipad|iphone|ipod/.test(navigator.userAgent.toLowerCase());
  };

  const isAndroid = () => {
    return /android/.test(navigator.userAgent.toLowerCase());
  };

// 앱으로 리디렉션
const redirectToApp = async () => {
  // Expo Go 환경 감지
  const isExpoGo = window.location.search.includes('expo-go') || 
                   document.referrer.includes('expo.dev') ||
                   navigator.userAgent.includes('Expo');

  if (isExpoGo) {
    // Expo Go에서는 커스텀 스키마 미지원
    alert('Expo Go에서는 자동 앱 이동이 지원되지 않습니다.\n\n수동으로 Expo Go 앱으로 돌아가서 로그인 상태를 확인해주세요.');
    return;
  }

  try {
    // 세션에서 토큰 가져오기
    const { data: sessionData, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('세션 가져오기 오류:', error);
      // 토큰 없이 기본 리디렉션
      if (isIOS()) {
        window.location.href = 'mindmirror://auth/success';
      } else if (isAndroid()) {
        window.location.href = 'intent://auth/success#Intent;scheme=mindmirror;package=com.mindmirror.app;end';
      }
      return;
    }

    if (sessionData.session) {
      const accessToken = sessionData.session.access_token;
      const refreshToken = sessionData.session.refresh_token;
      
      if (isIOS()) {
        // iOS 앱 열기 (토큰 포함)
        window.location.href = `mindmirror://auth/success?access_token=${accessToken}&refresh_token=${refreshToken}`;
        // 2초 후 앱이 열리지 않으면 App Store로
        setTimeout(() => {
          if (document.hasFocus()) {
            window.location.href = 'https://apps.apple.com/app/mindmirror';
          }
        }, 2000);
      } else if (isAndroid()) {
        // Android 앱 열기 (토큰 포함)
        window.location.href = `intent://auth/success?access_token=${accessToken}&refresh_token=${refreshToken}#Intent;scheme=mindmirror;package=com.mindmirror.app;end`;
        // 2초 후 앱이 열리지 않으면 Play Store로
        setTimeout(() => {
          if (document.hasFocus()) {
            window.location.href = 'https://play.google.com/store/apps/details?id=com.mindmirror.app';
          }
        }, 2000);
      }
    } else {
      // 세션이 없으면 기본 리디렉션
      console.warn('세션이 없음, 기본 리디렉션 실행');
      if (isIOS()) {
        window.location.href = 'mindmirror://auth/success';
      } else if (isAndroid()) {
        window.location.href = 'intent://auth/success#Intent;scheme=mindmirror;package=com.mindmirror.app;end';
      }
    }
  } catch (error) {
    console.error('리디렉션 오류:', error);
    // 오류 발생 시 기본 리디렉션
    if (isIOS()) {
      window.location.href = 'mindmirror://auth/success';
    } else if (isAndroid()) {
      window.location.href = 'intent://auth/success#Intent;scheme=mindmirror;package=com.mindmirror.app;end';
    }
  }
};

  // 웹에서 계속하기
  const continueOnWeb = () => {
    toast({
      title: "로그인 성공",
      description: "웹에서 MindMirror를 이용해보세요!",
    });
    setTimeout(() => {
      navigate('/');
    }, 500);
  };

  useEffect(() => {
    const deviceCheck = detectMobileDevice();
    setIsMobileDevice(deviceCheck);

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
          console.log('🎉 OAuth 로그인 성공:', data.session.user.email);
          setAuthSuccess(true);
          
          if (deviceCheck) {
            // 모바일 기기: 3초 후 자동으로 앱 열기
            toast({
              title: "로그인 성공!",
              description: "MindMirror 앱으로 이동합니다...",
            });
            setTimeout(() => {
              redirectToApp();
            }, 3000);
          } else {
            // 웹: 바로 홈으로 이동
            toast({
              title: "로그인 성공",
              description: `${data.session.user.email}으로 로그인했습니다.`,
            });
            setTimeout(() => {
              navigate('/');
            }, 1000);
          }
          return;
        }

        // URL 해시에서 직접 파싱 시도
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        
        if (accessToken) {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          
          if (sessionError) {
            console.error('세션 복구 오류:', sessionError);
            setError('세션 복구 중 오류가 발생했습니다.');
            return;
          }
          
          if (sessionData.session?.user) {
            setAuthSuccess(true);
            // 세션 복구 성공
            if (deviceCheck) {
              setTimeout(() => {
                redirectToApp();
              }, 2000);
            } else {
              setTimeout(() => {
                navigate('/');
              }, 1000);
            }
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

  // 에러 표시
  if (error) {
    return (
      <Layout maxWidth="md" centerContent>
        <div className="text-center space-y-4">
          <div className="text-red-500 text-4xl">⚠️</div>
          <h2 className="text-xl font-semibold text-red-600">로그인 오류</h2>
          <p className="text-gray-600">{error}</p>
          <Button onClick={() => navigate('/auth')} variant="outline">
            로그인 페이지로 돌아가기
          </Button>
        </div>
      </Layout>
    );
  }

  // 로딩 중
  if (isLoading) {
    return (
      <Layout maxWidth="md" centerContent>
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary mx-auto"></div>
          <h2 className="text-xl font-semibold text-mindmirror-text">로그인 처리 중...</h2>
          <p className="text-mindmirror-text-light">잠시만 기다려주세요.</p>
        </div>
      </Layout>
    );
  }

  // 인증 성공 - 모바일 기기 선택 화면
  if (authSuccess && isMobileDevice) {
    return (
      <Layout maxWidth="md" centerContent>
        <div className="text-center space-y-6">
          <div className="text-green-500 text-4xl">✅</div>
          <h2 className="text-2xl font-semibold text-mindmirror-text">로그인 성공!</h2>
          <p className="text-mindmirror-text-light">
            MindMirror 앱에서 더 나은 경험을 즐겨보세요
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">
              <strong>3초 후 자동으로 앱이 열립니다</strong>
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={redirectToApp} 
              className="w-full bg-mindmirror-primary hover:bg-mindmirror-primary/90"
              size="lg"
            >
              <Smartphone className="mr-2 h-5 w-5" />
              MindMirror 앱에서 열기
            </Button>
            
            <Button 
              onClick={continueOnWeb} 
              variant="outline" 
              className="w-full"
              size="lg"
            >
              <Monitor className="mr-2 h-5 w-5" />
              웹에서 계속하기
            </Button>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              앱이 설치되지 않았나요? 
              <a 
                href={isIOS() ? "https://apps.apple.com/app/mindmirror" : "https://play.google.com/store/apps/details?id=com.mindmirror.app"}
                className="text-mindmirror-primary ml-1 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="inline h-3 w-3 ml-1" />
                여기서 다운로드
              </a>
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // 기본 로딩 (fallback)
  return (
    <Layout maxWidth="md" centerContent>
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary mx-auto"></div>
        <h2 className="text-xl font-semibold text-mindmirror-text">처리 중...</h2>
      </div>
    </Layout>
  );
};

export default AuthCallback;