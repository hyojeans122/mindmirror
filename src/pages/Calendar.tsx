
import { useState } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EmotionTag from "@/components/EmotionTag";

const Calendar = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  
  // Mock data for demonstration
  const mockEntries = {
    "2025-05-22": {
      text: "오늘은 정말 바쁜 하루였다. 아침에 일어나서 회의에 참석했고, 점심에는 팀원들과 식사를 했다. 오후에는 프로젝트 마감일이 다가와서 집중해서 작업했다. 저녁에는 친구와 만나 오랜만에 수다를 떨었다.",
      analysis: {
        emotions: [
          { name: "바쁨", description: "일정이 많아 정신없는 하루를 보냈습니다." },
          { name: "만족감", description: "친구와의 만남에서 즐거움을 느꼈습니다." },
          { name: "성취감", description: "프로젝트 진행에 대한 보람을 느꼈습니다." }
        ],
        summary: "회의와 프로젝트 작업으로 바쁜 하루를 보냈고, 저녁에는 친구와 즐거운 시간을 보냈습니다.",
        reflection: "바쁜 일정 속에서도 친구와의 시간을 가진 것이 어떤 의미가 있었나요?",
        encouragement: "바쁜 하루 속에서도 소중한 사람과의 시간을 만든 당신의 균형감각이 멋집니다."
      }
    },
    "2025-05-21": {
      text: "오늘은 비가 많이 왔다. 창밖을 보면서 커피를 마시며 책을 읽었다. 조용한 하루였지만 마음이 편안했다.",
      analysis: {
        emotions: [
          { name: "평온함", description: "비 오는 날의 조용함 속에서 마음의 안정을 찾았습니다." },
          { name: "만족감", description: "독서와 커피를 통해 소소한 행복을 느꼈습니다." }
        ],
        summary: "비 오는 날 실내에서 독서와 커피로 조용하고 평온한 시간을 보냈습니다.",
        reflection: "바쁜 일상에서 벗어나 자신만의 시간을 가지는 것이 어떤 의미가 있나요?",
        encouragement: "때로는 조용히 자신을 돌아보는 시간이 큰 에너지가 됩니다. 오늘의 평온함이 내일의 활력이 되길 바랍니다."
      }
    }
  };
  
  const handleDateChange = (newDate: Date | undefined) => {
    setDate(newDate);
    if (newDate) {
      const dateKey = format(newDate, "yyyy-MM-dd");
      setSelectedEntry(mockEntries[dateKey as keyof typeof mockEntries] || null);
    } else {
      setSelectedEntry(null);
    }
  };
  
  return (
    <div className="flex flex-col min-h-screen bg-mindmirror-beige">
      <Header />
      
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col space-y-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-medium text-mindmirror-navy">일기 캘린더</h2>
            <Button variant="outline" size="sm" onClick={() => setDate(new Date())}>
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
                  {selectedEntry ? "이 날의 일기와 분석 결과" : "선택한 날짜의 일기가 없습니다"}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {selectedEntry ? (
                  <div className="space-y-6">
                    <div className="bg-white rounded-lg p-4 border">
                      <h3 className="text-md font-medium mb-2">일기 내용</h3>
                      <p className="text-sm">{selectedEntry.text}</p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-md font-medium">감정 분석</h3>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedEntry.analysis.emotions.map((emotion: any, index: number) => (
                          <EmotionTag key={index} emotion={emotion.name} />
                        ))}
                      </div>
                      
                      <div className="space-y-4">
                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium mb-2">감정 설명</h4>
                          <div className="space-y-2">
                            {selectedEntry.analysis.emotions.map((emotion: any, index: number) => (
                              <p key={index} className="text-sm">
                                <span className="font-medium">{emotion.name}: </span>
                                {emotion.description}
                              </p>
                            ))}
                          </div>
                        </div>
                        
                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium mb-2">요약</h4>
                          <p className="text-sm">{selectedEntry.analysis.summary}</p>
                        </div>
                        
                        <div className="bg-mindmirror-light-blue/20 rounded-lg p-4 border border-mindmirror-light-blue">
                          <h4 className="text-sm font-medium mb-2">생각해볼 질문</h4>
                          <p className="text-sm italic">{selectedEntry.analysis.reflection}</p>
                        </div>
                        
                        <div className="bg-mindmirror-warm-gray/30 rounded-lg p-4 border">
                          <p className="text-sm text-center font-medium text-mindmirror-navy">
                            {selectedEntry.analysis.encouragement}
                          </p>
                        </div>
                      </div>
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
              
              {selectedEntry && (
                <CardFooter className="flex justify-end">
                  <Button variant="outline" size="sm">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    이전 일기
                  </Button>
                  <Button variant="outline" size="sm" className="ml-2">
                    다음 일기
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Calendar;
