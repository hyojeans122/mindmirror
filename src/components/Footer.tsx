
import React from "react";

const Footer = () => {
  return (
    <footer className="py-6 border-t mt-auto">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} TodayMirror - 오늘 하루를 다시 돌아보는 AI 일기
            </p>
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground">
              감정을 기록하고 이해하는 새로운 방법
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
