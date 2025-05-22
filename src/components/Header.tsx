
import { useEffect, useState } from "react";

const Header = () => {
  const [date, setDate] = useState<string>("");
  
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
            <p className="text-sm text-muted-foreground mt-1">오늘 하루를 다시 돌아볼 수 있게 도와주는 서비스</p>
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
