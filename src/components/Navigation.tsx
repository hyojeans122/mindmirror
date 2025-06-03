import { Link, useLocation } from "react-router-dom";
import { CalendarDays, User, Home, BookOpen, Settings, BarChart3, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// MindMirror 스타일 네비게이션 컴포넌트 - 페이지 간 이동을 위한 메뉴
// Difficulty: Easy
// Learning Keywords: React Router, Authentication Context, Active Link Styling, Responsive Design, MindMirror Style

export const SidebarNavigation = ({ onLinkClick }: { onLinkClick?: () => void }) => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: "/", icon: Home, label: "기록하기" },
    { path: "/calendar", icon: CalendarDays, label: "캘린더" },
    { path: "/diary", icon: BookOpen, label: "내 일기" },
    { path: "/dashboard", icon: BarChart3, label: "분석대시보드" },
    { path: "/settings", icon: Settings, label: "설정" },
  ];

  return (
    <div className="space-y-2">
      {navItems.map(({ path, icon: Icon, label }) => (
        <Link 
          key={path}
          to={path}
          onClick={onLinkClick}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
            isActive(path) 
              ? "bg-mindmirror-primary text-white shadow-lg shadow-mindmirror-primary/20" 
              : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50"
          )}
        >
          <Icon className="h-4 w-4" />
          <span>{label}</span>
        </Link>
      ))}
    </div>
  );
};

const Navigation = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="hidden md:block py-4 border-b border-mindmirror-border/30 backdrop-blur-sm bg-white/30 relative z-10">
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
              <span className="hidden sm:inline">기록하기</span>
            </Link>
            
            {user && (
              <>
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
                  <span className="hidden sm:inline">분석대시보드</span>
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
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 