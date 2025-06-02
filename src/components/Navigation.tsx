import { Link, useLocation } from "react-router-dom";
import { CalendarDays, User, Home, BookOpen, Settings, BarChart3, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// MindMirror 스타일 네비게이션 컴포넌트 - 페이지 간 이동을 위한 메뉴
// Difficulty: Easy
// Learning Keywords: React Router, Authentication Context, Active Link Styling, Responsive Design, MindMirror Style

const Navigation = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  if (!user) return null; // 비로그인 사용자에게는 네비게이션 숨김

  return (
    <nav className="py-4 border-b border-mindmirror-border/30 backdrop-blur-sm bg-white/30 relative z-10">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-center">
          <div className="flex items-center gap-8">
            <Link 
              to="/" 
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">홈</span>
            </Link>
            
            <Link 
              to="/calendar"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/calendar") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <CalendarDays className="h-4 w-4" />
              <span className="hidden sm:inline">캘린더</span>
            </Link>
            
            <Link 
              to="/diary"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/diary") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">내 일기</span>
            </Link>
            
            <Link 
              to="/dashboard"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/dashboard") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">감정 분석</span>
            </Link>
            
            <Link 
              to="/trend"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/trend") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">감정 트렌드</span>
            </Link>
            
            <Link 
              to="/profile"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/profile") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">프로필</span>
            </Link>
            
            <Link 
              to="/settings"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                isActive("/settings") 
                  ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
                  : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
              )}
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">설정</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 