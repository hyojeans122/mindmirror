import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { User } from "lucide-react";

// MindMirror 스타일 헤더 컴포넌트 - 브랜딩, 날짜 표시, 사용자 정보
// Difficulty: Easy
// Learning Keywords: React State, Date Formatting, Authentication Context, Conditional Rendering, MindMirror Design

const Header = () => {
  const [date, setDate] = useState<string>("");
  const { user, profile } = useAuth();
  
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
  
  return (
    <header className="py-6 px-6 border-b border-mindmirror-border/20 bg-white relative z-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <Link to="/" className="group flex items-center gap-3">
            <div className="w-6 h-6 bg-mindmirror-primary rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-xs">M</span>
            </div>
            <h1 className="text-lg font-normal text-mindmirror-text tracking-normal group-hover:text-mindmirror-accent transition-colors duration-200">
              MindMirror
            </h1>
          </Link>
          
          <div className="flex items-center gap-0">
            {user ? (
              <>
                <Link to="/" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="홈">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9,22 9,12 15,12 15,22"/>
                  </svg>
                </Link>
                <Link to="/calendar" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="캘린더">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </Link>
                <Link to="/diary" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="내 일기">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </Link>
                <Link to="/dashboard" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="감정 분석">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <path d="M3 3v18h18"/>
                    <path d="m19 9-5 5-4-4-3 3"/>
                  </svg>
                </Link>
                <Link to="/profile" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="프로필">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </Link>
                <Link to="/settings" className="p-3 hover:bg-mindmirror-secondary/30 transition-colors duration-200" title="설정">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-mindmirror-text-light">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"/>
                  </svg>
                </Link>
              </>
            ) : (
              <Link 
                to="/auth"
                className="text-sm font-normal text-mindmirror-text-light hover:text-mindmirror-accent transition-colors px-3 py-2"
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
