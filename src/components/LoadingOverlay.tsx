import React from 'react';

// 전역 로딩 오버레이 컴포넌트 - AI 분석 중 화면 전체를 덮는 로딩 UI
// 화면을 어둡게 하고 중앙에 MindMirror 애니메이션 표시
// Difficulty: Easy
// Learning Keywords: Overlay UI, CSS Animation, Z-index, Portal, Loading State

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ 
  isVisible, 
  message = "AI 분석 중입니다..." 
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="text-center space-y-6">
        {/* MindMirror 로딩 애니메이션 */}
        <div className="mindmirror-loading text-white text-2xl">
          <span>M</span><span>i</span><span>n</span><span>d</span><span>M</span><span>i</span><span>r</span><span>r</span><span>o</span><span>r</span>
        </div>
        
        {/* 메시지 */}
        <p className="text-white text-lg font-light">
          {message}
        </p>
        
        {/* 서브 메시지 */}
        <p className="text-white/70 text-sm">
          잠시만 기다려주세요
        </p>
      </div>
    </div>
  );
};

export default LoadingOverlay; 