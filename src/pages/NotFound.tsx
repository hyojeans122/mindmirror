import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

// 404 페이지 - 즉시 메인페이지로 리디렉션
// Difficulty: Easy
// Learning Keywords: React Router, useNavigate, useEffect, 자동 리디렉션

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
    
    // 즉시 메인페이지로 리디렉션
    navigate('/', { replace: true });
  }, [location.pathname, navigate]);

  // 리디렉션 중 로딩 표시
  return (
    <div className="min-h-screen flex items-center justify-center bg-mindmirror-gradient">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-primary mx-auto"></div>
        <p className="text-mindmirror-text-light">메인페이지로 이동 중...</p>
      </div>
    </div>
  );
};

export default NotFound;
