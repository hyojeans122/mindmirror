// 보안 관련 유틸리티 함수들
// 비밀번호 강도 검증, 입력 검증, 로그 마스킹 등의 보안 기능 제공
// Difficulty: Mid
// Learning Keywords: Password Security, Input Validation, XSS Prevention, Rate Limiting, Security Headers

// 비밀번호 강도 검증 결과 인터페이스
export interface PasswordStrengthResult {
  isValid: boolean;
  score: number; // 0-100 점수
  feedback: string[];
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumbers: boolean;
    hasSpecialChars: boolean;
    noCommonPatterns: boolean;
  };
}

// 비밀번호 강도 검증 함수 - 요구사항을 낮춘 버전
export const validatePasswordStrength = (password: string): PasswordStrengthResult => {
  const feedback: string[] = [];
  let score = 0;
  
  // 기본 요구사항 체크 (요구사항 완화)
  const requirements = {
    minLength: password.length >= 8, // 8자 이상 필수
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumbers: /\d/.test(password),
    hasSpecialChars: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    noCommonPatterns: !isCommonPassword(password),
  };

  // 점수 계산 및 피드백 생성 (점수 기준 완화)
  if (requirements.minLength) {
    score += 40; // 점수 증가
  } else {
    feedback.push("비밀번호는 최소 8자 이상이어야 합니다.");
  }

  if (requirements.hasUppercase) {
    score += 15; // 선택사항으로 변경
  }

  if (requirements.hasLowercase) {
    score += 25; // 점수 증가
  } else {
    feedback.push("소문자를 포함해야 합니다.");
  }

  if (requirements.hasNumbers) {
    score += 25; // 점수 증가
  } else {
    feedback.push("숫자를 포함해야 합니다.");
  }

  if (requirements.hasSpecialChars) {
    score += 10; // 특수문자는 선택사항
  }

  if (requirements.noCommonPatterns) {
    score += 5;
  } else {
    feedback.push("너무 일반적인 비밀번호입니다.");
  }

  // 추가 보너스 점수
  if (password.length >= 12) score += 10; // 12자 이상은 추가 보너스

  // 검증 기준 완화: 점수 60 이상이고 필수 조건(길이, 소문자, 숫자) 만족하면 통과
  const isValid = score >= 60 && requirements.minLength && requirements.hasLowercase && requirements.hasNumbers;

  return {
    isValid,
    score: Math.min(score, 100),
    feedback,
    requirements,
  };
};

// 일반적인 비밀번호 패턴 체크
const isCommonPassword = (password: string): boolean => {
  const commonPasswords = [
    'password', '123456', '123456789', 'qwerty', 'abc123',
    'password123', '12345678', 'admin', 'letmein', 'welcome',
    '1234567890', 'password1', 'iloveyou', '123123', 'admin123'
  ];
  
  const lowerPassword = password.toLowerCase();
  
  // 정확한 일치 체크
  if (commonPasswords.includes(lowerPassword)) {
    return true;
  }
  
  // 연속된 숫자나 문자 체크
  if (/(.)\1{3,}/.test(password)) { // 같은 문자 4개 이상 연속
    return true;
  }
  
  if (/123456|abcdef|qwerty/.test(lowerPassword)) {
    return true;
  }
  
  return false;
};

// 이메일 형식 검증
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
};

// XSS 방지를 위한 HTML 이스케이프
export const escapeHtml = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

// 민감한 정보 마스킹 (로그용)
export const maskSensitiveData = (data: any): any => {
  if (typeof data === 'string') {
    // 이메일 마스킹
    if (data.includes('@')) {
      const [username, domain] = data.split('@');
      return `${username.slice(0, 2)}***@${domain}`;
    }
    // 일반 문자열 마스킹
    if (data.length > 4) {
      return `${data.slice(0, 2)}***${data.slice(-2)}`;
    }
    return '***';
  }
  
  if (typeof data === 'object' && data !== null) {
    const masked = { ...data };
    const sensitiveFields = ['password', 'token', 'access_token', 'refresh_token', 'secret', 'key'];
    
    for (const field of sensitiveFields) {
      if (field in masked) {
        masked[field] = '***';
      }
    }
    
    return masked;
  }
  
  return data;
};

// Rate limiting을 위한 간단한 메모리 기반 카운터
class RateLimiter {
  private attempts: Map<string, { count: number; resetTime: number }> = new Map();
  
  constructor(
    private maxAttempts: number = 5,
    private windowMs: number = 15 * 60 * 1000 // 15분
  ) {}
  
  // 시도 횟수 체크 및 증가
  checkAndIncrement(identifier: string): { allowed: boolean; remainingAttempts: number; resetTime?: number } {
    const now = Date.now();
    const record = this.attempts.get(identifier);
    
    // 기록이 없거나 시간 윈도우가 지났으면 초기화
    if (!record || now > record.resetTime) {
      this.attempts.set(identifier, { count: 1, resetTime: now + this.windowMs });
      return { allowed: true, remainingAttempts: this.maxAttempts - 1 };
    }
    
    // 최대 시도 횟수 초과 체크
    if (record.count >= this.maxAttempts) {
      return { 
        allowed: false, 
        remainingAttempts: 0, 
        resetTime: record.resetTime 
      };
    }
    
    // 시도 횟수 증가
    record.count++;
    this.attempts.set(identifier, record);
    
    return { 
      allowed: true, 
      remainingAttempts: this.maxAttempts - record.count 
    };
  }
  
  // 특정 식별자의 시도 횟수 초기화
  reset(identifier: string): void {
    this.attempts.delete(identifier);
  }
  
  // 만료된 기록들 정리
  cleanup(): void {
    const now = Date.now();
    for (const [key, record] of this.attempts.entries()) {
      if (now > record.resetTime) {
        this.attempts.delete(key);
      }
    }
  }
}

// 로그인 시도 제한을 위한 전역 인스턴스
export const loginRateLimiter = new RateLimiter(5, 15 * 60 * 1000); // 15분간 5회

// 세션 타임아웃 관리
export class SessionManager {
  private timeoutId: NodeJS.Timeout | null = null;
  private lastActivity: number = Date.now();
  private readonly timeoutMs: number;
  
  constructor(
    timeoutMinutes: number = 30,
    private onTimeout: () => void = () => {}
  ) {
    this.timeoutMs = timeoutMinutes * 60 * 1000;
    this.resetTimeout();
    this.setupActivityListeners();
  }
  
  // 활동 감지 시 타임아웃 리셋
  resetTimeout(): void {
    this.lastActivity = Date.now();
    
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    
    this.timeoutId = setTimeout(() => {
      this.onTimeout();
    }, this.timeoutMs);
  }
  
  // 사용자 활동 리스너 설정
  private setupActivityListeners(): void {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const resetHandler = () => {
      const now = Date.now();
      // 1초 이내의 연속 이벤트는 무시 (성능 최적화)
      if (now - this.lastActivity > 1000) {
        this.resetTimeout();
      }
    };
    
    events.forEach(event => {
      document.addEventListener(event, resetHandler, true);
    });
  }
  
  // 세션 매니저 정리
  destroy(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
  
  // 남은 시간 확인 (분 단위)
  getRemainingMinutes(): number {
    const elapsed = Date.now() - this.lastActivity;
    const remaining = Math.max(0, this.timeoutMs - elapsed);
    return Math.floor(remaining / (60 * 1000));
  }
}

// 보안 헤더 설정 (CSP 등)
export const setSecurityHeaders = (): void => {
  // Content Security Policy 설정 - OpenAI API 도메인 추가
  const meta = document.createElement('meta');
  meta.httpEquiv = 'Content-Security-Policy';
  meta.content = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:; connect-src 'self' https://auvlucrqmglxjuvagsvw.supabase.co wss://auvlucrqmglxjuvagsvw.supabase.co https://api.openai.com;";
  document.head.appendChild(meta);
  
  // X-Frame-Options (클릭재킹 방지)
  const frameOptions = document.createElement('meta');
  frameOptions.httpEquiv = 'X-Frame-Options';
  frameOptions.content = 'DENY';
  document.head.appendChild(frameOptions);
  
  // X-Content-Type-Options (MIME 스니핑 방지)
  const contentType = document.createElement('meta');
  contentType.httpEquiv = 'X-Content-Type-Options';
  contentType.content = 'nosniff';
  document.head.appendChild(contentType);
};

// 입력 검증 유틸리티
export const sanitizeInput = (input: string, maxLength: number = 1000): string => {
  if (typeof input !== 'string') {
    return '';
  }
  
  // 길이 제한
  let sanitized = input.slice(0, maxLength);
  
  // 위험한 문자 제거
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/javascript:/gi, '');
  sanitized = sanitized.replace(/on\w+\s*=/gi, '');
  
  return sanitized.trim();
}; 