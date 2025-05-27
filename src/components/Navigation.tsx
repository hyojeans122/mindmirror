import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CalendarDays, LogIn, User, Home, BookOpen, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// 네비게이션 컴포넌트 - 페이지 간 이동을 위한 메뉴
// Difficulty: Easy
// Learning Keywords: React Router, Authentication Context, Active Link Styling, Responsive Design

const Navigation = () => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-mindmirror-light-blue/30 py-3 border-b border-mindmirror-light-blue/50">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          {/* 왼쪽 메뉴 - 주요 기능 */}
          <div className="flex flex-wrap gap-2">
            <Link to="/">
              <Button 
                variant={isActive("/") ? "default" : "outline"} 
                size="sm" 
                className={cn(
                  "bg-white",
                  isActive("/") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                )}
              >
                <Home className="mr-2 h-4 w-4" />
                홈
              </Button>
            </Link>
            
            {user && (
              <>
                <Link to="/calendar">
                  <Button 
                    variant={isActive("/calendar") ? "default" : "outline"} 
                    size="sm" 
                    className={cn(
                      "bg-white",
                      isActive("/calendar") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                    )}
                  >
                    <CalendarDays className="mr-2 h-4 w-4" />
                    일기 캘린더
                  </Button>
                </Link>
                
                <Link to="/diary">
                  <Button 
                    variant={isActive("/diary") ? "default" : "outline"} 
                    size="sm" 
                    className={cn(
                      "bg-white",
                      isActive("/diary") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                    )}
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    내 일기
                  </Button>
                </Link>
              </>
            )}
          </div>
          
          {/* 오른쪽 메뉴 - 사용자 관련 */}
          <div className="flex gap-2">
            {user ? (
              <>
                <Link to="/settings">
                  <Button 
                    variant={isActive("/settings") ? "default" : "outline"} 
                    size="sm" 
                    className={cn(
                      "bg-white",
                      isActive("/settings") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                    )}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    설정
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button 
                    variant={isActive("/profile") ? "default" : "outline"} 
                    size="sm" 
                    className={cn(
                      "bg-white",
                      isActive("/profile") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                    )}
                  >
                    <User className="mr-2 h-4 w-4" />
                    마이페이지
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/auth">
                <Button 
                  variant={isActive("/auth") ? "default" : "outline"} 
                  size="sm" 
                  className={cn(
                    "bg-white",
                    isActive("/auth") && "bg-mindmirror-navy text-white hover:bg-mindmirror-navy/90"
                  )}
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  로그인
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 