import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import { cn } from "@/lib/utils";

// MindMirror 스타일 레이아웃 컴포넌트 - 모든 페이지에서 일관된 구조 제공
// Difficulty: Easy
// Learning Keywords: Layout Components, Props Interface, Conditional Rendering, CSS Classes, Gradient Background

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  className,
  maxWidth = "xl"
}) => {
  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md", 
    lg: "max-w-lg",
    xl: "max-w-5xl",
    "2xl": "max-w-7xl",
    full: "max-w-full"
  };

  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-gradient relative">
      
      <Header />
      
      <main className={cn(
        "flex-grow w-full mx-auto px-4 py-8 relative",
        maxWidthClasses[maxWidth],
        className
      )}>
        {children}
      </main>
      
      <Footer />
    </div>
  );
};

export default Layout; 