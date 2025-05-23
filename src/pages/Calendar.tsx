import { useState, useEffect } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EmotionTag from "@/components/EmotionTag";
import { getDiaryByDate } from '@/services/diary';
import type { Database } from '@/integrations/supabase/types';

type DiaryRow = Database['public']['Tables']['diaries']['Row'];

const Calendar = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedEntry, setSelectedEntry] = useState<DiaryRow | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const handleDateChange = async (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      setIsLoading(true);
      try {
        const dateKey = format(newDate, "yyyy-MM-dd");
        const diary = await getDiaryByDate(dateKey);
        setSelectedEntry(diary);
      } catch (error) {
        console.error('일기 조회 오류:', error);
        setSelectedEntry(null);
      } finally {
        setIsLoading(false);
      }
    } else {
      setSelectedEntry(null);
    }
  };

  useEffect(() => {
    if (date) {
      handleDateChange(date);
    }
  }, []);
  
  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col space-y-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-medium text-mindmirror-navy">일기 캘린더</h2>
            <Button variant="outline" size="sm" onClick={() => handleDateChange(new Date())}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              오늘
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 h-fit">
              <CardHeader>
                <CardTitle className="text-lg">날짜 선택</CardTitle>
              </CardHeader>
              <CardContent>
                <CalendarComponent
                  mode="single"
                  selected={date}
                  onSelect={handleDateChange}
                  className="rounded-md border p-3 pointer-events-auto"
                  locale={ko}
                />
              </CardContent>
            </Card>
            
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">
                  {date ? format(date, "PPP", { locale: ko }) : "날짜를 선택하세요"}
                </CardTitle>
                <CardDescription>
                  {isLoading 
                    ? "일기를 불러오는 중..." 
                    : selectedEntry 
                      ? "이 날의 일기" 
                      : "선택한 날짜의 일기가 없습니다"
                  }
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-blue"></div>
                  </div>
                ) : selectedEntry ? (
                  <div className="space-y-6">
                    <div className="bg-white rounded-lg p-4 border">
                      <h3 className="text-md font-medium mb-2">{selectedEntry.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        작성일: {format(new Date(selectedEntry.created_at), "PPP p", { locale: ko })}
                      </p>
                      <div className="text-sm whitespace-pre-wrap leading-relaxed">
                        {selectedEntry.content}
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4 border">
                      <h4 className="text-sm font-medium mb-2">AI 분석</h4>
                      <p className="text-sm text-gray-500">
                        AI 분석 기능은 곧 추가될 예정입니다.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">일기가 없습니다</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      선택한 날짜에 작성된 일기가 없습니다. 다른 날짜를 선택하거나 새 일기를 작성해보세요.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Calendar;
