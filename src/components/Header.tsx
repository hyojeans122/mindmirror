import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { User, Menu, X, Home, CalendarDays, BookOpen, BarChart3, TrendingUp, Settings } from "lucide-react";
import { SidebarNavigation } from "./Navigation";
import { cn } from "@/lib/utils";

// MindMirror 스타일 헤더 컴포넌트 - 브랜딩, 날짜 표시, 사용자 정보, 모바일 사이드바
// Difficulty: Easy
// Learning Keywords: React State, Date Formatting, Authentication Context, Conditional Rendering, MindMirror Design

const Header = () => {
  const [date, setDate] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const { user, profile } = useAuth();
  const location = useLocation();
  
  useEffect(() => {
    const now = new Date();
    
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      weekday: 'long' 
    };
    
    setDate(now.toLocaleDateString('ko-KR', options));
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  // 데스크톱 네비게이션 메뉴 아이템들
  const navItems = [
    { path: "/", icon: Home, label: "홈" },
    { path: "/calendar", icon: CalendarDays, label: "캘린더" },
    { path: "/diary", icon: BookOpen, label: "내 일기" },
    { path: "/dashboard", icon: BarChart3, label: "분석대시보드" },
    { path: "/settings", icon: Settings, label: "설정" },
  ];
  
  return (
    <>
      <header className="py-6 px-6 border-b border-mindmirror-border/20 bg-white relative z-20">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          {/* 로고 */}
          <Link to="/" className="flex items-center">
            <img 
              src="/mindmirror-logo.svg" 
              alt="MindMirror" 
              className="h-8 w-auto"
            />
          </Link>

          {/* 데스크톱 네비게이션 메뉴 */}
          <nav className="hidden md:flex items-center gap-4">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link 
                key={path}
                to={path}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-200",
                  isActive(path) 
                    ? "text-mindmirror-primary font-bold" 
                    : "text-mindmirror-text-light hover:text-mindmirror-primary hover:bg-mindmirror-secondary/50 font-medium"
                )}
              >
                <Icon className="h-4 w-4 lg:hidden" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          
          {/* 날짜 및 사용자 정보 */}
          <div className="flex items-center gap-4">
            {/* 날짜 표시 - 태블릿 이상에서만 */}
            <div className="hidden lg:block text-right">
              <p className="text-sm text-mindmirror-text-light">{date}</p>
            </div>

            {/* 모바일 햄버거 메뉴 */}
            <div className="md:hidden">
              <button
                onClick={toggleSidebar}
                className="p-2 text-mindmirror-text hover:text-mindmirror-primary transition-colors"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 모바일 사이드바 오버레이 */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* 모바일 사이드바 - 오른쪽에서 열리도록 수정 */}
      <div className={`fixed right-0 top-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-40 md:hidden ${
        isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* 사이드바 헤더 */}
        <div className="p-4 border-b border-mindmirror-border/20">
          <div className="flex items-center justify-between">
            <img 
              src="/mindmirror-logo.svg" 
              alt="MindMirror" 
              className="h-8 w-auto"
            />
            <button
              onClick={closeSidebar}
              className="p-2 text-mindmirror-text hover:text-mindmirror-primary transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 사이드바 날짜 */}
        <div className="p-4 border-b border-mindmirror-border/10">
          <p className="text-sm text-mindmirror-text-light">{date}</p>
        </div>

        {/* 모바일 네비게이션 */}
        <nav className="p-4">
          <SidebarNavigation onLinkClick={closeSidebar} />
        </nav>
      </div>
    </>
  );
};

export default Header;
