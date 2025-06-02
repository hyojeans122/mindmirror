import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

// MindMirror 스타일 Footer 컴포넌트 - 페이지 하단 정보
// Difficulty: Easy
// Learning Keywords: Footer Component, Links, Copyright, MindMirror Design

const Footer = () => {
  return (
    <footer className="py-6 border-t border-mindmirror-border/20 bg-white relative">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <p className="text-sm text-mindmirror-text-light">
              © {new Date().getFullYear()} MindMirror - 마음을 들여다보는 시간
            </p>
            <p className="text-xs text-mindmirror-text-light mt-1 flex items-center justify-center md:justify-start gap-1">
              Made with <Heart className="w-3 h-3 text-mindmirror-primary" /> for your inner journey
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-3">
            <p className="text-xs text-mindmirror-text-light">
              감정을 기록하고 이해하는 새로운 방법
            </p>
            <div className="flex space-x-6 text-xs">
              <Link 
                to="/privacy" 
                className="text-mindmirror-text-light hover:text-mindmirror-primary transition-colors"
              >
                개인정보 처리방침
              </Link>
              <a 
                href="mailto:support@mindmirror.app" 
                className="text-mindmirror-text-light hover:text-mindmirror-primary transition-colors"
              >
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
