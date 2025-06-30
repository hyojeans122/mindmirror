// 알림 스케줄링 및 관리 시스템
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { storage } from '../utils/storage';

// PWA용 Navigator 타입 확장
declare global {
  interface Navigator {
    standalone?: boolean;
  }
}

type NotificationPreferenceRow = Database['public']['Tables']['notification_preferences']['Row'];
type NotificationPreferenceInsert = Database['public']['Tables']['notification_preferences']['Insert'];
type NotificationPreferenceUpdate = Database['public']['Tables']['notification_preferences']['Update'];

export interface NotificationPreference {
  id: string;
  userId: string;
  enabled: boolean;
  time: string; // HH:MM 형식
  days: number[]; // 0-6 (일요일-토요일)
  messageType: 'gentle' | 'motivational' | 'reflective' | 'caring';
  lastSent?: string; // ISO 날짜 문자열
  createdAt: string;
  updatedAt: string;
}

export interface NotificationMessage {
  id: string;
  type: 'gentle' | 'motivational' | 'reflective' | 'caring';
  title: string;
  body: string;
  icon?: string;
}

// 감정 중심 메시지 템플릿
export const NOTIFICATION_MESSAGES: Record<string, NotificationMessage[]> = {
  gentle: [
    {
      id: 'gentle_1',
      type: 'gentle',
      title: '오늘 하루는 어떠셨나요? 💙',
      body: '잠시 시간을 내어 오늘의 감정을 기록해보세요. 작은 순간들도 소중합니다.',
      icon: '/icons/heart.png'
    },
    {
      id: 'gentle_2', 
      type: 'gentle',
      title: '마음의 여유를 가져보세요 🌸',
      body: '오늘 느꼈던 감정들을 천천히 돌아보며 일기를 써보시는 건 어떨까요?',
      icon: '/icons/flower.png'
    },
    {
      id: 'gentle_3',
      type: 'gentle',
      title: '조용한 시간을 가져보세요 🕯️',
      body: '하루의 마무리, 나만의 시간을 가지며 오늘을 기록해보세요.',
      icon: '/icons/candle.png'
    }
  ],
  motivational: [
    {
      id: 'motivational_1',
      type: 'motivational',
      title: '성장하는 당신을 응원합니다! 🌟',
      body: '매일의 기록이 더 나은 내일을 만듭니다. 오늘도 한 걸음 더 나아가세요!',
      icon: '/icons/star.png'
    },
    {
      id: 'motivational_2',
      type: 'motivational', 
      title: '당신의 이야기가 기다리고 있어요! ✨',
      body: '오늘 경험한 모든 순간들이 소중한 성장의 기록이 됩니다.',
      icon: '/icons/sparkle.png'
    },
    {
      id: 'motivational_3',
      type: 'motivational',
      title: '변화는 작은 습관에서 시작됩니다! 🚀',
      body: '일기 쓰기로 자신과 마주하는 용기있는 시간을 가져보세요.',
      icon: '/icons/rocket.png'
    }
  ],
  reflective: [
    {
      id: 'reflective_1',
      type: 'reflective',
      title: '오늘을 돌아보는 시간 🤔',
      body: '어떤 감정을 느꼈고, 무엇을 배웠는지 차근차근 생각해보세요.',
      icon: '/icons/thinking.png'
    },
    {
      id: 'reflective_2',
      type: 'reflective',
      title: '내면의 목소리에 귀 기울여보세요 🧘‍♀️',
      body: '오늘 하루 동안 마음 깊은 곳에서 느꼈던 것들을 기록해보세요.',
      icon: '/icons/meditation.png'
    },
    {
      id: 'reflective_3',
      type: 'reflective',
      title: '성찰의 시간을 가져보세요 📝',
      body: '오늘의 경험들이 나에게 어떤 의미였는지 생각해보며 기록해보세요.',
      icon: '/icons/journal.png'
    }
  ],
  caring: [
    {
      id: 'caring_1',
      type: 'caring',
      title: '오늘도 수고 많으셨어요 🤗',
      body: '힘든 하루였다면 그 마음을 기록해보세요. 당신의 감정은 모두 소중합니다.',
      icon: '/icons/hug.png'
    },
    {
      id: 'caring_2',
      type: 'caring',
      title: '당신의 마음을 돌봐주세요 💚',
      body: '오늘 느꼈던 모든 감정들을 있는 그대로 받아들이며 기록해보세요.',
      icon: '/icons/care.png'
    },
    {
      id: 'caring_3',
      type: 'caring',
      title: '자신에게 따뜻한 말을 건네보세요 🌺',
      body: '오늘 하루도 최선을 다한 자신을 위해 마음을 기록해보세요.',
      icon: '/icons/warm.png'
    }
  ]
};

class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';
  private scheduledNotifications: Map<string, number> = new Map();

  private constructor() {
    this.checkPermission();
  }

  // 싱글톤 패턴으로 인스턴스 관리
  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // 브라우저 알림 권한 확인 및 요청
  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('이 브라우저는 알림을 지원하지 않습니다.');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    // 모바일 환경 감지
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    // iOS Safari에서는 PWA가 아닌 경우 알림 제한
    if (isIOS && !window.navigator.standalone) {
      console.warn('iOS Safari에서는 홈 화면에 추가한 후 알림을 사용할 수 있습니다.');
      throw new Error('iOS Safari에서는 "홈 화면에 추가" 후 알림을 사용할 수 있습니다.');
    }

    try {
      // 모바일에서는 사용자 제스처 필요 - 명시적으로 권한 요청
      const permission = await Notification.requestPermission();
      this.permission = permission;
      
      if (permission === 'granted') {
        return true;
      } else if (permission === 'denied') {
        if (isMobile) {
          throw new Error('알림이 차단되었습니다. 브라우저 설정 > 사이트 설정 > 알림에서 허용해주세요.');
        } else {
          throw new Error('알림이 차단되었습니다. 브라우저 주소창 옆의 자물쇠 아이콘을 클릭해서 알림을 허용해주세요.');
        }
      } else {
        throw new Error('알림 권한이 거부되었습니다.');
      }
    } catch (error) {
      console.error('알림 권한 요청 실패:', error);
      throw error;
    }
  }

  // 현재 권한 상태 확인
  private checkPermission(): void {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  // 즉시 알림 표시
  public async showNotification(message: NotificationMessage): Promise<void> {
    try {
      if (this.permission !== 'granted') {
        console.warn('알림 권한이 허용되지 않았습니다.');
        return;
      }

      // TODO: React Native 앱 개발 시 Expo Notifications로 변경
      // import * as Notifications from 'expo-notifications';
      if ('Notification' in window) {
        new Notification(message.title, { // → Notifications.scheduleNotificationAsync()
          body: message.body,
          icon: message.icon || '/favicon.ico',
          badge: '/favicon.ico',
          tag: message.id,
          requireInteraction: false,
          silent: false
        });
      } else if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        // 서비스 워커를 통한 백그라운드 알림
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          message
        });
      }
    } catch (error) {
      console.error('알림 표시 실패:', error);
    }
  }

  // 랜덤 메시지 선택
  public getRandomMessage(type: NotificationMessage['type']): NotificationMessage {
    const messages = NOTIFICATION_MESSAGES[type];
    const randomIndex = Math.floor(Math.random() * messages.length);
    return messages[randomIndex];
  }

  // 알림 스케줄링 (매일 반복)
  public scheduleNotification(preference: NotificationPreference): void {
    // 기존 스케줄 제거
    this.cancelScheduledNotification(preference.id);

    if (!preference.enabled) return;

    const now = new Date();
    const [hours, minutes] = preference.time.split(':').map(Number);

    // 다음 알림 시간 계산
    const nextNotification = this.getNextNotificationTime(hours, minutes, preference.days);
    
    if (!nextNotification) return;

    const timeUntilNotification = nextNotification.getTime() - now.getTime();

    // setTimeout으로 스케줄링 (최대 24시간)
    const timeoutId = window.setTimeout(() => {
      this.sendScheduledNotification(preference);
      // 다음 날을 위해 다시 스케줄링
      this.scheduleNotification(preference);
    }, Math.min(timeUntilNotification, 24 * 60 * 60 * 1000));

    this.scheduledNotifications.set(preference.id, timeoutId);

    console.log(`✅ 알림 스케줄 완료, 다음 알림: ${nextNotification.toLocaleString()}`);
  }

  // 다음 알림 시간 계산
  private getNextNotificationTime(hours: number, minutes: number, days: number[]): Date | null {
    if (days.length === 0) return null;

    const now = new Date();
    const today = now.getDay(); // 0: 일요일, 6: 토요일
    
    // 오늘 알림 시간이 지났는지 확인
    const todayNotificationTime = new Date();
    todayNotificationTime.setHours(hours, minutes, 0, 0);
    
    // 오늘이 알림 요일이고 아직 시간이 지나지 않았다면 오늘
    if (days.includes(today) && now < todayNotificationTime) {
      return todayNotificationTime;
    }

    // 다음 알림 요일 찾기
    for (let i = 1; i <= 7; i++) {
      const nextDay = (today + i) % 7;
      if (days.includes(nextDay)) {
        const nextNotificationTime = new Date();
        nextNotificationTime.setDate(now.getDate() + i);
        nextNotificationTime.setHours(hours, minutes, 0, 0);
        return nextNotificationTime;
      }
    }

    return null;
  }

  // 스케줄된 알림 전송 (크로스 플랫폼 호환)
  private async sendScheduledNotification(preference: NotificationPreference): Promise<void> {
    // 오늘 이미 일기를 작성했는지 확인
    const today = new Date().toISOString().split('T')[0];
    try {
      const todayDiary = await storage.getItem(`diary_${today}`);
      if (todayDiary) {
        console.log('오늘 일기가 이미 작성되어 알림을 건너뜁니다.');
        return;
      }
    } catch (error) {
      console.error('일기 확인 실패:', error);
    }

    const message = this.getRandomMessage(preference.messageType);
    await this.showNotification(message);

    // 마지막 전송 시간 업데이트
    this.updateLastSentTime(preference.id);
  }

  // 마지막 전송 시간 업데이트
  private async updateLastSentTime(preferenceId: string): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) return;

      const { error } = await supabase
        .from('notification_preferences')
        .update({
          last_sent: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', preferenceId)
        .eq('user_id', userId);

      if (error) {
        console.error('마지막 전송 시간 업데이트 실패:', error);
      }
    } catch (error) {
      console.error('마지막 전송 시간 업데이트 실패:', error);
    }
  }

  // 스케줄된 알림 취소
  public cancelScheduledNotification(preferenceId: string): void {
    const timeoutId = this.scheduledNotifications.get(preferenceId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.scheduledNotifications.delete(preferenceId);
      console.log(`알림 스케줄 취소됨: ${preferenceId}`);
    }
  }

  // 모든 스케줄된 알림 취소
  public cancelAllScheduledNotifications(): void {
    this.scheduledNotifications.forEach((timeoutId) => {
      clearTimeout(timeoutId);
    });
    this.scheduledNotifications.clear();
    console.log('모든 알림 스케줄이 취소되었습니다.');
  }

  // 현재 사용자 ID 가져오기
  private async getCurrentUserId(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  }

  // 데이터베이스에서 설정 불러오기 (비동기)
  public async getStoredPreferences(): Promise<NotificationPreference[]> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        console.warn('사용자가 로그인되지 않았습니다.');
        return [];
      }

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('알림 설정을 불러오는 중 오류 발생:', error);
        return [];
      }

      return data.map(this.mapRowToPreference);
    } catch (error) {
      console.error('알림 설정을 불러오는 중 오류 발생:', error);
      return [];
    }
  }

  // 로컬 스토리지에서 설정 불러오기 (동기, 호환성용)
  public getStoredPreferencesSync(): NotificationPreference[] {
    try {
      // 웹 환경에서만 동기적으로 접근 (React Native에서는 비동기 getStoredPreferences 사용)
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem('notification_preferences');
        return stored ? JSON.parse(stored) : [];
      }
      return [];
    } catch (error) {
      console.error('로컬 알림 설정 불러오기 실패:', error);
      return [];
    }
  }

  // 데이터베이스 행을 NotificationPreference로 변환
  private mapRowToPreference(row: NotificationPreferenceRow): NotificationPreference {
    return {
      id: row.id,
      userId: row.user_id,
      enabled: row.enabled,
      time: row.time,
      days: row.days,
      messageType: row.message_type as NotificationPreference['messageType'],
      lastSent: row.last_sent || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  // 새 알림 설정 추가
  public async addPreference(preference: Omit<NotificationPreference, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationPreference | null> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        console.warn('사용자가 로그인되지 않았습니다.');
        return null;
      }

      const insertData: NotificationPreferenceInsert = {
        user_id: userId,
        enabled: preference.enabled,
        time: preference.time,
        days: preference.days,
        message_type: preference.messageType,
        last_sent: preference.lastSent ? new Date(preference.lastSent).toISOString() : null
      };

      const { data, error } = await supabase
        .from('notification_preferences')
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error('알림 설정을 저장하는 중 오류 발생:', error);
        return null;
      }

      const newPreference = this.mapRowToPreference(data);

      // 스케줄링 시작
      if (newPreference.enabled) {
        this.scheduleNotification(newPreference);
      }

      return newPreference;
    } catch (error) {
      console.error('알림 설정을 저장하는 중 오류 발생:', error);
      return null;
    }
  }

  // 알림 설정 업데이트
  public async updatePreference(id: string, updates: Partial<NotificationPreference>): Promise<NotificationPreference | null> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) return null;

      const updateData: NotificationPreferenceUpdate = {
        updated_at: new Date().toISOString()
      };

      if (updates.enabled !== undefined) updateData.enabled = updates.enabled;
      if (updates.time !== undefined) updateData.time = updates.time;
      if (updates.days !== undefined) updateData.days = updates.days;
      if (updates.messageType !== undefined) updateData.message_type = updates.messageType;
      if (updates.lastSent !== undefined) updateData.last_sent = updates.lastSent ? new Date(updates.lastSent).toISOString() : null;

      const { data, error } = await supabase
        .from('notification_preferences')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('알림 설정 업데이트 실패:', error);
        return null;
      }

      const updatedPreference = this.mapRowToPreference(data);

      // 스케줄 재설정
      this.cancelScheduledNotification(id);
      if (updatedPreference.enabled) {
        this.scheduleNotification(updatedPreference);
      }

      return updatedPreference;
    } catch (error) {
      console.error('알림 설정 업데이트 실패:', error);
      return null;
    }
  }

  // 알림 설정 삭제
  public async deletePreference(id: string): Promise<boolean> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) return false;

      const { error } = await supabase
        .from('notification_preferences')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        console.error('알림 설정 삭제 실패:', error);
        return false;
      }

      this.cancelScheduledNotification(id);
      return true;
    } catch (error) {
      console.error('알림 설정 삭제 실패:', error);
      return false;
    }
  }

  // 모든 저장된 알림 스케줄링 시작
  public async initializeScheduledNotifications(): Promise<void> {
    try {
      const preferences = await this.getStoredPreferences();
      preferences.forEach(preference => {
        if (preference.enabled) {
          this.scheduleNotification(preference);
        }
      });
      console.log(`${preferences.filter(p => p.enabled).length}개의 알림이 스케줄되었습니다.`);
    } catch (error) {
      console.error('알림 스케줄링 초기화 실패:', error);
    }
  }

  // 테스트용 즉시 알림
  public async testNotification(messageType: NotificationMessage['type'] = 'gentle'): Promise<void> {
    const message = this.getRandomMessage(messageType);
    await this.showNotification(message);
  }
}

// 싱글톤 인스턴스 내보내기
export const notificationService = NotificationService.getInstance();

// 유틸리티 함수들
export const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? '오후' : '오전';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${ampm} ${displayHour}:${minutes}`;
};

export const getDayName = (dayIndex: number): string => {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return days[dayIndex];
};

export const formatDays = (days: number[]): string => {
  if (days.length === 7) return '매일';
  if (days.length === 5 && days.every(d => d >= 1 && d <= 5)) return '평일';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return '주말';
  
  return days.map(getDayName).join(', ');
};

// 오늘 날짜를 YYYY-MM-DD 형식으로 반환
const getTodayDateString = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// 오늘 일기 작성 여부 확인
const checkTodayDiary = async (userId: string): Promise<boolean> => {
  try {
    const today = getTodayDateString();
    const { data } = await supabase
      .from('diaries')
      .select('id')
      .eq('user_id', userId)
      .eq('entry_date', today)
      .limit(1);
    
    return data && data.length > 0;
  } catch (error) {
    console.error('오늘 일기 확인 오류:', error);
    return false;
  }
};

// 일기 작성 알림 표시
const showDiaryReminder = async (preference: NotificationPreference) => {
  try {
    // 오늘 일기가 이미 작성되었는지 확인
    const userId = preference.userId;
    const hasTodayDiary = await checkTodayDiary(userId);
    
    if (hasTodayDiary) {
      return;
    }

    // 알림 표시
    if (Notification.permission === 'granted') {
      const message = notificationService.getRandomMessage(preference.messageType);
      new Notification(message.title, {
        body: message.body,
        icon: message.icon || '/favicon.ico',
        tag: 'diary-reminder'
      });
    }
  } catch (error) {
    console.error('알림 표시 오류:', error);
  }
}; 