import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// 헤더 컴포넌트 - 브랜딩, 날짜 표시, 로그인된 사용자 환영 메시지
// Difficulty: Easy
// Learning Keywords: React State, Date Formatting, Authentication Context, Conditional Rendering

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
    <header className="py-6 md:py-8 px-4 border-b">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-medium text-mindmirror-navy">
              TodayMirror
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {user && profile ? 
                `안녕하세요, ${profile.full_name}님! 오늘 하루는 어떠셨나요?` :
                '오늘 하루를 다시 돌아볼 수 있게 도와주는 서비스'
              }
            </p>
          </div>
          
          <div className="text-right">
            <p className="text-md text-mindmirror-navy font-medium">{date}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
