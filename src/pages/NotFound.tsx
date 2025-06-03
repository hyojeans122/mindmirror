import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

// 404 페이지 - 5초 후 자동 리디렉션하며 즉시 버튼 표시
// Difficulty: Easy
// Learning Keywords: React Router, useNavigate, useEffect, 자동 리디렉션, 사용자 선택권

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5); // 5초로 변경

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  // 5초 후 자동 리디렉션
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          navigate('/', { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  const handleGoBack = () => {
    window.history.length > 1 ? navigate(-1) : navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mindmirror-gradient">
      <div className="text-center space-y-6 max-w-md mx-auto px-6">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-mindmirror-primary">404</h1>
          <h2 className="text-2xl font-semibold text-mindmirror-text">
            페이지를 찾을 수 없습니다
          </h2>
          <p className="text-mindmirror-text-light">
            요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
          </p>
        </div>

        <div className="mindmirror-card space-y-4 p-6">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-mindmirror-primary"></div>
            <p className="text-sm text-mindmirror-text-light">
              {countdown > 0 ? `${countdown}초 후 자동으로 메인페이지로 이동합니다...` : '메인페이지로 이동 중...'}
            </p>
          </div>
          
          {/* 버튼을 즉시 표시 */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              onClick={handleGoHome}
              className="mindmirror-btn flex items-center gap-2"
            >
              <Home size={16} />
              지금 메인페이지로 이동
            </Button>
            
            <Button 
              onClick={handleGoBack}
              variant="outline"
              className="mindmirror-btn-secondary flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              뒤로 가기
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
