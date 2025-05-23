import React from "react";
import { Link } from "react-router-dom";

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
          
          <div className="flex flex-col items-center md:items-end">
            <p className="text-xs text-muted-foreground mb-2">
              감정을 기록하고 이해하는 새로운 방법
            </p>
            <div className="flex space-x-4 text-xs">
              <Link to="/privacy" className="text-muted-foreground hover:text-foreground hover:underline">
                개인정보 처리방침
              </Link>
              <a href="mailto:support@mindmirror.app" className="text-muted-foreground hover:text-foreground hover:underline">
                문의하기
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
