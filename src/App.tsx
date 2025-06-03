import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { notificationService } from "@/services/notification";
import { useEffect } from "react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import TestAuth from "./pages/TestAuth";
import AuthCallback from "./pages/AuthCallback";
import Calendar from "./pages/Calendar";
import Diary from "./pages/Diary";
import Privacy from "./pages/Privacy";
import Settings from "./pages/Settings";
import EmotionDashboard from "./pages/EmotionDashboard";
import EmotionTrend from "./pages/EmotionTrend";

const queryClient = new QueryClient();

const App = () => {
  // 앱 시작 시 알림 스케줄 복원
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        // 브라우저 알림 권한이 허용된 경우에만 스케줄 복원
        if ('Notification' in window && Notification.permission === 'granted') {
          await notificationService.initializeScheduledNotifications();
          console.log('앱 시작 시 알림 스케줄이 복원되었습니다.');
        }
      } catch (error) {
        console.error('알림 스케줄 복원 실패:', error);
      }
    };

    // 약간의 지연 후 초기화 (DOM 로드 완료 후)
    const timer = setTimeout(initializeNotifications, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/test" element={<TestAuth />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/calendar" element={<Calendar />} />
            <Route path="/diary" element={<Diary />} />
          <Route path="/dashboard" element={<EmotionDashboard />} />
            <Route path="/settings" element={<Settings />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/trend" element={<EmotionTrend />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);
};

export default App;
