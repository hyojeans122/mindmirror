import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Bell, 
  BellOff, 
  Plus, 
  Trash2, 
  Clock, 
  Calendar,
  Heart,
  Zap,
  Brain,
  Smile,
  TestTube
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  notificationService, 
  NotificationPreference, 
  formatTime, 
  formatDays,
  getDayName,
  type NotificationMessage
} from '@/services/notification';
import { useAuth } from '@/contexts/AuthContext';

const NotificationSettings: React.FC = () => {
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // 새 알림 설정 폼 상태
  const [newPreference, setNewPreference] = useState({
    time: '21:00', // 저녁 9시로 변경 (더 일반적인 일기 작성 시간)
    days: [1, 2, 3, 4, 5], // 평일 기본값
    messageType: 'gentle' as NotificationMessage['type'],
    enabled: true
  });

  // 메시지 타입별 아이콘과 설명
  const messageTypeConfig = {
    gentle: {
      icon: Heart,
      label: '부드러운',
      description: '따뜻하고 부드러운 톤의 메시지',
      color: 'bg-pink-100 text-pink-800'
    },
    motivational: {
      icon: Zap,
      label: '동기부여',
      description: '에너지 넘치는 격려 메시지',
      color: 'bg-orange-100 text-orange-800'
    },
    reflective: {
      icon: Brain,
      label: '성찰적',
      description: '깊이 생각해볼 수 있는 메시지',
      color: 'bg-purple-100 text-purple-800'
    },
    caring: {
      icon: Smile,
      label: '따뜻한',
      description: '위로와 공감의 메시지',
      color: 'bg-green-100 text-green-800'
    }
  };

  // 요일 선택 옵션
  const dayOptions = [
    { value: 0, label: '일' },
    { value: 1, label: '월' },
    { value: 2, label: '화' },
    { value: 3, label: '수' },
    { value: 4, label: '목' },
    { value: 5, label: '금' },
    { value: 6, label: '토' }
  ];

  useEffect(() => {
    loadPreferences();
    checkNotificationPermission();
    // 브라우저 재시작 후 스케줄된 알림 복원
    initializeNotifications();
  }, []);

  // 알림 스케줄 초기화
  const initializeNotifications = async () => {
    try {
      // 권한이 허용된 경우에만 스케줄 복원
      if (Notification.permission === 'granted') {
        notificationService.initializeScheduledNotifications();
        console.log('알림 스케줄이 복원되었습니다.');
      }
    } catch (error) {
      console.error('알림 스케줄 복원 실패:', error);
    }
  };

  // 알림 설정 불러오기
  const loadPreferences = async () => {
    setIsLoading(true);
    try {
      const stored = await notificationService.getStoredPreferences();
      setPreferences(stored);
    } catch (error) {
      console.error('알림 설정 불러오기 실패:', error);
      toast({
        title: '설정 불러오기 실패',
        description: '알림 설정을 불러오는 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 알림 권한 확인
  const checkNotificationPermission = async () => {
    if ('Notification' in window) {
      setPermissionGranted(Notification.permission === 'granted');
    }
  };

  // 알림 권한 요청
  const requestPermission = async () => {
    try {
      const granted = await notificationService.requestPermission();
      setPermissionGranted(granted);
      
      if (granted) {
        toast({
          title: '알림 권한 허용됨! 🔔',
          description: '이제 일기 작성 알림을 받을 수 있습니다.'
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '알림 권한 요청 중 오류가 발생했습니다.';
      
      toast({
        title: '알림 권한 설정 실패',
        description: errorMessage,
        variant: 'destructive'
      });
      
      setPermissionGranted(false);
    }
  };

  // 새 알림 설정 추가
  const handleAddPreference = async () => {
    if (!user) {
      toast({
        title: '로그인 필요',
        description: '알림 설정을 추가하려면 로그인해주세요.',
        variant: 'destructive'
      });
      return;
    }

    if (!permissionGranted) {
      toast({
        title: '알림 권한 필요',
        description: '먼저 알림 권한을 허용해주세요.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const preference = await notificationService.addPreference({
        userId: user.id,
        ...newPreference
      });

      if (preference) {
        setPreferences(prev => [...prev, preference]);
        setShowAddForm(false);
        
        // 폼 초기화
        setNewPreference({
          time: '21:00',
          days: [1, 2, 3, 4, 5],
          messageType: 'gentle',
          enabled: true
        });

        toast({
          title: '알림 설정 추가됨! ✅',
          description: `${formatTime(preference.time)}에 ${formatDays(preference.days)} 알림이 설정되었습니다.`
        });
      }
    } catch (error) {
      console.error('알림 설정 추가 실패:', error);
      toast({
        title: '설정 추가 실패',
        description: '알림 설정을 추가하는 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    }
  };

  // 알림 설정 토글
  const handleTogglePreference = async (id: string, enabled: boolean) => {
    try {
      const updated = await notificationService.updatePreference(id, { enabled });
      if (updated) {
        setPreferences(prev => 
          prev.map(p => p.id === id ? updated : p)
        );

        toast({
          title: enabled ? '알림 활성화됨 🔔' : '알림 비활성화됨 🔕',
          description: enabled ? '설정된 시간에 알림을 받게 됩니다.' : '알림이 중단됩니다.'
        });
      }
    } catch (error) {
      console.error('알림 설정 업데이트 실패:', error);
      toast({
        title: '설정 업데이트 실패',
        description: '알림 설정을 변경하는 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    }
  };

  // 알림 설정 삭제
  const handleDeletePreference = async (id: string) => {
    try {
      const success = await notificationService.deletePreference(id);
      if (success) {
        setPreferences(prev => prev.filter(p => p.id !== id));
        toast({
          title: '알림 설정 삭제됨',
          description: '알림 설정이 성공적으로 삭제되었습니다.'
        });
      }
    } catch (error) {
      console.error('알림 설정 삭제 실패:', error);
      toast({
        title: '설정 삭제 실패',
        description: '알림 설정을 삭제하는 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    }
  };

  // 요일 선택 토글
  const handleDayToggle = (day: number) => {
    setNewPreference(prev => ({
      ...prev,
      days: prev.days.includes(day) 
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day].sort()
    }));
  };

  // 테스트 알림 전송
  const handleTestNotification = async (messageType: NotificationMessage['type']) => {
    if (!permissionGranted) {
      await requestPermission();
      return;
    }

    try {
      await notificationService.testNotification(messageType);
      toast({
        title: '테스트 알림 전송됨! 📱',
        description: '알림이 정상적으로 작동하는지 확인해보세요.'
      });
    } catch (error) {
      console.error('테스트 알림 실패:', error);
      toast({
        title: '테스트 알림 실패',
        description: '알림 전송 중 오류가 발생했습니다.',
        variant: 'destructive'
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            알림 설정
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-mindmirror-navy"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 알림 권한 상태 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {permissionGranted ? (
              <Bell className="h-5 w-5 text-green-600" />
            ) : (
              <BellOff className="h-5 w-5 text-gray-400" />
            )}
            알림 설정
          </CardTitle>
          <CardDescription>
            일기 작성을 위한 개인화된 알림을 설정하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!permissionGranted ? (
            <div className="text-center py-6">
              <div className="h-12 w-12 text-gray-400 mx-auto mb-4 flex items-center justify-center">
                <BellOff className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">알림 권한이 필요합니다</h3>
              <p className="text-gray-600 mb-4">
                일기 작성 알림을 받으려면 브라우저 알림 권한을 허용해주세요.
              </p>
              <Button onClick={requestPermission} className="bg-mindmirror-navy hover:bg-mindmirror-navy/90">
                알림 권한 허용하기
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">알림 권한 허용됨</span>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  활성화
                </Badge>
              </div>
              
              {/* 테스트 알림 버튼들 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {Object.entries(messageTypeConfig).map(([type, config]) => {
                  const IconComponent = config.icon;
                  
                  return (
                    <Button
                      key={type}
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestNotification(type as NotificationMessage['type'])}
                      className="flex items-center gap-1"
                    >
                      <IconComponent className="h-3 w-3" />
                      {config.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 기존 알림 설정 목록 */}
      {permissionGranted && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>내 알림 설정</CardTitle>
                <CardDescription>
                  {preferences.length}개의 알림이 설정되어 있습니다
                </CardDescription>
              </div>
              <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="bg-mindmirror-navy hover:bg-mindmirror-navy/90 max-md:text-xs max-md:px-2"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    <span className="max-md:hidden">새 알림 추가</span>
                    <span className="md:hidden">추가</span>
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {preferences.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 max-md:text-base">설정된 알림이 없습니다</h3>
                <p className="text-gray-600 mb-4 max-md:text-sm">
                  첫 번째 알림을 추가해서 일기 작성 습관을 만들어보세요.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm">
                  <div className="flex items-start gap-2">
                    <div className="text-blue-800 max-md:text-xs">
                      <strong>알림 설정은 브라우저별로 저장됩니다.</strong><br />
                      다른 브라우저나 기기에서는 알림을 다시 설정해야 합니다.
                    </div>
                  </div>
                </div>
                <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Plus className="h-4 w-4 mr-1" />
                      알림 추가하기
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            ) : (
              <div className="space-y-4">
                {preferences.map((preference) => {
                  const config = messageTypeConfig[preference.messageType];
                  const IconComponent = config.icon;
                  
                  return (
                    <div
                      key={preference.id}
                      className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-3 md:gap-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span className="font-medium text-sm md:text-base">{formatTime(preference.time)}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span className="text-xs md:text-sm text-gray-600">
                            {formatDays(preference.days)}
                          </span>
                        </div>
                        
                        <Badge className={`${config.color} text-xs`}>
                          <IconComponent className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between md:justify-end gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600 md:hidden">
                            {preference.enabled ? '활성화' : '비활성화'}
                          </span>
                          <Switch
                            checked={preference.enabled}
                            onCheckedChange={(enabled) => 
                              handleTogglePreference(preference.id, enabled)
                            }
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePreference(preference.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 새 알림 추가 모달 */}
      {permissionGranted && (
        <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
          <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>새 알림 추가</DialogTitle>
              <DialogDescription>
                일기 작성을 위한 새로운 알림을 설정하세요
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
            {/* 시간 설정 */}
            <div className="space-y-2">
              <Label htmlFor="time">알림 시간</Label>
              <div className="flex gap-2">
                <Select
                  value={newPreference.time.split(':')[0]}
                  onValueChange={(hour) => {
                    const minute = newPreference.time.split(':')[1];
                    setNewPreference(prev => ({
                      ...prev,
                      time: `${hour}:${minute}`
                    }));
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue placeholder="시" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 24 }, (_, i) => (
                      <SelectItem key={i} value={i.toString().padStart(2, '0')}>
                        {i.toString().padStart(2, '0')}시
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select
                  value={newPreference.time.split(':')[1]}
                  onValueChange={(minute) => {
                    const hour = newPreference.time.split(':')[0];
                    setNewPreference(prev => ({
                      ...prev,
                      time: `${hour}:${minute}`
                    }));
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue placeholder="분" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => {
                      const minute = (i * 5).toString().padStart(2, '0');
                      return (
                        <SelectItem key={minute} value={minute}>
                          {minute}분
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-gray-500">
                시간과 분을 선택하세요 (5분 단위)
              </p>
            </div>

            {/* 요일 설정 */}
            <div className="space-y-3">
              <Label>알림 요일</Label>
              <div className="flex flex-wrap gap-2">
                {dayOptions.map((day) => (
                  <Button
                    key={day.value}
                    variant={newPreference.days.includes(day.value) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleDayToggle(day.value)}
                    className={newPreference.days.includes(day.value) 
                      ? "bg-mindmirror-navy hover:bg-mindmirror-navy/90" 
                      : ""
                    }
                  >
                    {day.label}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNewPreference(prev => ({
                    ...prev,
                    days: [1, 2, 3, 4, 5]
                  }))}
                >
                  평일
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNewPreference(prev => ({
                    ...prev,
                    days: [0, 6]
                  }))}
                >
                  주말
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setNewPreference(prev => ({
                    ...prev,
                    days: [0, 1, 2, 3, 4, 5, 6]
                  }))}
                >
                  매일
                </Button>
              </div>
            </div>

            {/* 메시지 타입 설정 */}
            <div className="space-y-3">
              <Label>메시지 스타일</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(messageTypeConfig).map(([type, config]) => {
                  const IconComponent = config.icon;
                  const isSelected = newPreference.messageType === type;
                  
                  return (
                    <div
                      key={type}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        isSelected 
                          ? 'border-mindmirror-navy bg-mindmirror-navy/5' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setNewPreference(prev => ({
                        ...prev,
                        messageType: type as NotificationMessage['type']
                      }))}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <IconComponent className="h-4 w-4" />
                        <span className="font-medium">{config.label}</span>
                      </div>
                      <p className="text-sm text-gray-600">{config.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* 버튼들 */}
            <div className="flex gap-2">
              <Button
                onClick={handleAddPreference}
                disabled={newPreference.days.length === 0}
                className="bg-mindmirror-navy hover:bg-mindmirror-navy/90"
              >
                알림 추가
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                취소
              </Button>
            </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default NotificationSettings; 