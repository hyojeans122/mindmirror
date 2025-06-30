# MindMirror API 명세서

===========
**난이도: Mid**  
**학습 키워드: API Documentation, Supabase REST API, OpenAI Integration, Authentication, Database Schema**  
===========

## 📋 개요

MindMirror는 **Supabase Backend-as-a-Service**와 **OpenAI API**를 기반으로 구축된 AI 기반 감정 일기 플랫폼입니다.

### **🏗️ 아키텍처**
```
Frontend (React/TypeScript) 
    ↓
Supabase Client SDK
    ↓
Supabase REST API + PostgreSQL + Auth
    ↓
OpenAI API (GPT-3.5-turbo)
```

### **🔗 Base URLs**
- **Supabase API**: `https://auvlucrqmglxjuvagsvw.supabase.co`
- **OpenAI API**: `https://api.openai.com/v1`

---

## 🔐 인증 시스템 (Supabase Auth)

### **인증 방식**
- **JWT 토큰 기반 인증**
- **Row Level Security (RLS)** 적용
- **OAuth 2.0** (Google 로그인 지원)
- **세션 지속성**: localStorage 기반

### **1. 회원가입**
```typescript
// Endpoint: Supabase Auth API
// Method: POST
// URL: /auth/v1/signup

interface SignUpRequest {
  email: string;
  password: string;
  data?: {
    full_name?: string;
    username?: string;
  };
}

interface AuthResponse {
  user: {
    id: string;
    email: string;
    created_at: string;
    user_metadata: object;
  } | null;
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  } | null;
  error: {
    message: string;
    status: number;
  } | null;
}
```

### **2. 로그인**
```typescript
// Endpoint: Supabase Auth API
// Method: POST
// URL: /auth/v1/token?grant_type=password

interface SignInRequest {
  email: string;
  password: string;
}

// Response: AuthResponse (동일)
```

### **3. Google OAuth 로그인**
```typescript
// Endpoint: Supabase Auth API
// Method: GET
// URL: /auth/v1/authorize?provider=google

// Redirect URL: /auth/callback
// Response: URL 리디렉션 후 토큰 전달
```

### **4. 로그아웃**
```typescript
// Endpoint: Supabase Auth API
// Method: POST
// URL: /auth/v1/logout

// Headers: Authorization: Bearer {access_token}
// Response: { error: null }
```

### **5. 세션 갱신**
```typescript
// Endpoint: Supabase Auth API
// Method: POST
// URL: /auth/v1/token?grant_type=refresh_token

interface RefreshRequest {
  refresh_token: string;
}

// Response: AuthResponse (동일)
```

---

## 📊 데이터베이스 스키마 & API

### **🗄️ 테이블 구조**

#### **1. profiles (사용자 프로필)**
```sql
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### **2. diaries (일기)**
```sql
CREATE TABLE diaries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    entry_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    is_analyzed BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, entry_date)
);
```

#### **3. ai_analyses (AI 분석 결과)**
```sql
CREATE TABLE ai_analyses (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    diary_id UUID REFERENCES diaries(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    emotions JSONB NOT NULL,
    behavior_summary TEXT NOT NULL,
    reflection_questions JSONB NOT NULL,
    encouragement_message TEXT NOT NULL,
    ai_model_used TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(diary_id)
);
```

#### **4. notification_preferences (알림 설정)**
```sql
CREATE TABLE notification_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    enabled BOOLEAN DEFAULT TRUE,
    time TIME NOT NULL,
    days INTEGER[] NOT NULL,
    message_type TEXT NOT NULL,
    last_sent TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### **5. reflection_answers (성찰 질문 답변)**
```sql
CREATE TABLE reflection_answers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ai_analysis_id UUID REFERENCES ai_analyses(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    answer_text TEXT,
    category TEXT DEFAULT 'understanding',
    is_answered BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(ai_analysis_id, question_index)
);
```

---

## 📝 일기 관리 API

### **1. 일기 생성**
```typescript
// Endpoint: POST /rest/v1/diaries
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface CreateDiaryRequest {
  title: string;
  content: string;
  entry_date?: string; // YYYY-MM-DD, 기본값: 오늘
}

interface DiaryResponse {
  id: string;
  user_id: string;
  title: string;
  content: string;
  entry_date: string;
  created_at: string;
  updated_at: string;
  is_analyzed: boolean;
}

// 성공 응답: 201 Created
// 오류 응답: 400 Bad Request, 409 Conflict (중복 날짜)
```

### **2. 일기 목록 조회**
```typescript
// Endpoint: GET /rest/v1/diaries
// Headers: Authorization: Bearer {access_token}
// Query Parameters:
//   select=*,ai_analyses!left(id)
//   order=entry_date.desc,created_at.desc
//   limit=10
//   offset=0

interface GetDiariesResponse {
  data: Array<DiaryResponse & {
    ai_analyses: Array<{ id: string }>;
    is_analyzed: boolean; // 클라이언트에서 계산
  }>;
  count?: number;
}

// 성공 응답: 200 OK
// 오류 응답: 401 Unauthorized
```

### **3. 특정 일기 조회**
```typescript
// Endpoint: GET /rest/v1/diaries?id=eq.{diary_id}
// Headers: Authorization: Bearer {access_token}

// Response: DiaryResponse (단일 객체)
```

### **4. 일기 수정**
```typescript
// Endpoint: PATCH /rest/v1/diaries?id=eq.{diary_id}
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface UpdateDiaryRequest {
  title?: string;
  content?: string;
}

// Response: DiaryResponse
// 성공 응답: 200 OK
// 오류 응답: 404 Not Found, 403 Forbidden
```

### **5. 일기 삭제**
```typescript
// Endpoint: DELETE /rest/v1/diaries?id=eq.{diary_id}
// Headers: Authorization: Bearer {access_token}

// 성공 응답: 204 No Content
// 오류 응답: 404 Not Found, 403 Forbidden
```

### **6. 날짜별 일기 조회**
```typescript
// Endpoint: GET /rest/v1/diaries?entry_date=eq.{date}
// Headers: Authorization: Bearer {access_token}
// Parameters: date (YYYY-MM-DD)

// Response: DiaryResponse | null
```

### **7. 날짜 범위별 일기 조회**
```typescript
// Endpoint: GET /rest/v1/diaries
// Query: entry_date=gte.{start_date}&entry_date=lte.{end_date}
// Headers: Authorization: Bearer {access_token}

// Response: DiaryResponse[]
```

---

## 🤖 AI 분석 API

### **1. OpenAI 일기 분석**
```typescript
// Endpoint: POST https://api.openai.com/v1/chat/completions
// Headers:
//   Authorization: Bearer {OPENAI_API_KEY}
//   Content-Type: application/json

interface OpenAIRequest {
  model: "gpt-3.5-turbo";
  messages: Array<{
    role: "system" | "user";
    content: string;
  }>;
  max_tokens: 1000;
  temperature: 0.7;
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string; // JSON 형태의 분석 결과
    };
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// 분석 결과 JSON 구조
interface AIAnalysisResult {
  emotions: string[];
  emotionDescription: string;
  behaviorSummary: string;
  reflectionQuestions: string[];
  encouragementMessage: string;
}
```

### **2. AI 분석 결과 저장**
```typescript
// Endpoint: POST /rest/v1/ai_analyses
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface SaveAIAnalysisRequest {
  diary_id: string;
  emotions: object; // JSON 형태
  behavior_summary: string;
  reflection_questions: object; // JSON 배열
  encouragement_message: string;
  ai_model_used: string; // "gpt-3.5-turbo"
}

interface AIAnalysisResponse {
  id: string;
  diary_id: string;
  user_id: string;
  emotions: object;
  behavior_summary: string;
  reflection_questions: object;
  encouragement_message: string;
  ai_model_used: string;
  created_at: string;
}

// 성공 응답: 201 Created
// 오류 응답: 400 Bad Request, 409 Conflict
```

### **3. AI 분석 결과 조회**
```typescript
// Endpoint: GET /rest/v1/ai_analyses?diary_id=eq.{diary_id}
// Headers: Authorization: Bearer {access_token}

// Response: AIAnalysisResponse | null
```

### **4. 사용자별 AI 분석 목록**
```typescript
// Endpoint: GET /rest/v1/ai_analyses
// Query: user_id=eq.{user_id}&order=created_at.desc
// Headers: Authorization: Bearer {access_token}

// Response: AIAnalysisResponse[]
```

---

## 📊 감정 분석 & 대시보드 API

### **1. 감정 트렌드 데이터**
```typescript
// Endpoint: GET /rest/v1/ai_analyses
// Query: 
//   select=created_at,emotions,behavior_summary
//   user_id=eq.{user_id}
//   created_at=gte.{start_date}
//   created_at=lte.{end_date}
//   order=created_at.desc

interface EmotionTrendResponse {
  data: Array<{
    created_at: string;
    emotions: object;
    behavior_summary: string;
  }>;
}
```

### **2. 주간 감정 요약**
```typescript
// 복합 쿼리: diaries + ai_analyses 조인
// Endpoint: GET /rest/v1/diaries
// Query:
//   select=*,ai_analyses(*)
//   entry_date=gte.{week_start}
//   entry_date=lte.{week_end}
//   order=entry_date.desc

interface WeeklyEmotionSummary {
  date: string;
  diaries: Array<{
    id: string;
    title: string;
    entry_date: string;
    ai_analyses: AIAnalysisResponse[];
  }>;
}
```

### **3. 감정 분포 통계**
```typescript
// 클라이언트 사이드에서 계산
// 데이터 소스: GET /rest/v1/ai_analyses

interface EmotionDistribution {
  [emotion: string]: {
    count: number;
    percentage: number;
    dates: string[];
  };
}
```

---

## 🔔 알림 시스템 API

### **1. 알림 설정 생성**
```typescript
// Endpoint: POST /rest/v1/notification_preferences
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface CreateNotificationRequest {
  enabled: boolean;
  time: string; // "HH:MM" 형식
  days: number[]; // [0,1,2,3,4,5,6] (일-토)
  message_type: "gentle" | "motivational" | "reflective" | "caring";
}

interface NotificationPreferenceResponse {
  id: string;
  user_id: string;
  enabled: boolean;
  time: string;
  days: number[];
  message_type: string;
  last_sent: string | null;
  created_at: string;
  updated_at: string;
}

// 성공 응답: 201 Created
```

### **2. 알림 설정 조회**
```typescript
// Endpoint: GET /rest/v1/notification_preferences
// Headers: Authorization: Bearer {access_token}

// Response: NotificationPreferenceResponse[]
```

### **3. 알림 설정 수정**
```typescript
// Endpoint: PATCH /rest/v1/notification_preferences?id=eq.{pref_id}
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface UpdateNotificationRequest {
  enabled?: boolean;
  time?: string;
  days?: number[];
  message_type?: string;
}

// Response: NotificationPreferenceResponse
```

### **4. 알림 설정 삭제**
```typescript
// Endpoint: DELETE /rest/v1/notification_preferences?id=eq.{pref_id}
// Headers: Authorization: Bearer {access_token}

// 성공 응답: 204 No Content
```

---

## 💭 성찰 질문 답변 API

### **1. 성찰 답변 저장**
```typescript
// Endpoint: POST /rest/v1/reflection_answers
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface CreateReflectionAnswerRequest {
  ai_analysis_id: string;
  question_index: number;
  question_text: string;
  answer_text: string;
  category: "understanding" | "growth" | "future" | "gratitude";
}

interface ReflectionAnswerResponse {
  id: string;
  ai_analysis_id: string;
  user_id: string;
  question_index: number;
  question_text: string;
  answer_text: string | null;
  category: string;
  is_answered: boolean;
  created_at: string;
  updated_at: string;
}
```

### **2. 성찰 답변 조회**
```typescript
// Endpoint: GET /rest/v1/reflection_answers
// Query: ai_analysis_id=eq.{analysis_id}
// Headers: Authorization: Bearer {access_token}

// Response: ReflectionAnswerResponse[]
```

### **3. 성찰 답변 수정**
```typescript
// Endpoint: PATCH /rest/v1/reflection_answers?id=eq.{answer_id}
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface UpdateReflectionAnswerRequest {
  answer_text: string;
  is_answered: boolean;
}

// Response: ReflectionAnswerResponse
```

---

## 👤 사용자 프로필 API

### **1. 프로필 조회**
```typescript
// Endpoint: GET /rest/v1/profiles?id=eq.{user_id}
// Headers: Authorization: Bearer {access_token}

interface ProfileResponse {
  id: string;
  email: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}
```

### **2. 프로필 수정**
```typescript
// Endpoint: PATCH /rest/v1/profiles?id=eq.{user_id}
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface UpdateProfileRequest {
  username?: string;
  full_name?: string;
  avatar_url?: string;
}

// Response: ProfileResponse
```

---

## ⚙️ 사용자 설정 API

### **1. 설정 조회**
```typescript
// Endpoint: GET /rest/v1/user_settings?user_id=eq.{user_id}
// Headers: Authorization: Bearer {access_token}

interface UserSettingsResponse {
  id: string;
  user_id: string;
  notification_enabled: boolean;
  notification_time: string;
  timezone: string;
  language: string;
  theme: string | null;
  created_at: string;
  updated_at: string;
}
```

### **2. 설정 수정**
```typescript
// Endpoint: PATCH /rest/v1/user_settings?user_id=eq.{user_id}
// Headers: 
//   Authorization: Bearer {access_token}
//   Content-Type: application/json

interface UpdateUserSettingsRequest {
  notification_enabled?: boolean;
  notification_time?: string;
  timezone?: string;
  language?: string;
  theme?: string;
}

// Response: UserSettingsResponse
```

---

## 🔒 보안 & 인증

### **Row Level Security (RLS) 정책**

#### **1. 모든 테이블 공통 정책**
```sql
-- 사용자는 자신의 데이터만 접근 가능
CREATE POLICY "Users can access own data" ON {table_name}
    FOR ALL USING (auth.uid() = user_id);
```

#### **2. 프로필 테이블 정책**
```sql
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);
```

#### **3. 일기 테이블 정책**
```sql
CREATE POLICY "Users can manage own diaries" ON diaries
    FOR ALL USING (auth.uid() = user_id);
```

### **API 키 보안**
```typescript
// 환경 변수 설정
VITE_SUPABASE_URL=https://auvlucrqmglxjuvagsvw.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_OPENAI_API_KEY=sk-proj-...

// 보안 헤더 설정
Content-Security-Policy: connect-src 'self' https://auvlucrqmglxjuvagsvw.supabase.co https://api.openai.com
```

---

## 📈 Rate Limits & 제한사항

### **Supabase 제한사항**
- **무료 티어**: 시간당 50,000 요청
- **데이터베이스**: 500MB 저장공간
- **인증**: 월 50,000 MAU

### **OpenAI API 제한사항**
- **개발 환경**: 분당 20 요청
- **프로덕션**: 분당 3,500 요청 (Tier 1)
- **토큰 제한**: 요청당 최대 4,096 토큰

### **클라이언트 제한사항**
```typescript
// API 호출 재시도 로직
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1초

// 토큰 사용량 최적화
const MAX_TOKENS = 1000;
const TEMPERATURE = 0.7;
```

---

## 🚨 오류 처리

### **HTTP 상태 코드**
- **200 OK**: 성공
- **201 Created**: 생성 성공
- **204 No Content**: 삭제 성공
- **400 Bad Request**: 잘못된 요청
- **401 Unauthorized**: 인증 실패
- **403 Forbidden**: 권한 없음
- **404 Not Found**: 리소스 없음
- **409 Conflict**: 중복 데이터
- **429 Too Many Requests**: 요청 제한 초과
- **500 Internal Server Error**: 서버 오류

### **오류 응답 형식**
```typescript
interface ErrorResponse {
  error: {
    message: string;
    details?: string;
    hint?: string;
    code?: string;
  };
}

// 예시
{
  "error": {
    "message": "duplicate key value violates unique constraint",
    "details": "Key (user_id, entry_date)=(uuid, 2024-01-15) already exists.",
    "hint": "하루에 하나의 일기만 작성할 수 있습니다.",
    "code": "23505"
  }
}
```

---

## 🧪 테스트 & 개발

### **API 테스트 도구**
- **Supabase Dashboard**: 데이터베이스 직접 쿼리
- **Postman/Insomnia**: REST API 테스트
- **브라우저 개발자 도구**: 네트워크 탭 모니터링

### **개발 환경 설정**
```bash
# 환경 변수 설정
cp .env.example .env

# 개발 서버 실행
npm run dev

# 타입 체크
npm run type-check

# 빌드 테스트
npm run build
```

### **API 호출 예시 (JavaScript)**
```typescript
// Supabase 클라이언트 초기화
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

// 일기 생성 예시
const createDiary = async (title: string, content: string) => {
  const { data, error } = await supabase
    .from('diaries')
    .insert({
      title,
      content,
      entry_date: new Date().toISOString().split('T')[0]
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// OpenAI API 호출 예시
const analyzeWithOpenAI = async (content: string) => {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.VITE_OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: '당신은 감정 분석 전문가입니다.' },
        { role: 'user', content: `다음 일기를 분석해주세요: ${content}` }
      ],
      max_tokens: 1000,
      temperature: 0.7
    })
  });

  return response.json();
};
```

---

## 📚 참고 자료

- **Supabase 문서**: https://supabase.com/docs
- **OpenAI API 문서**: https://platform.openai.com/docs
- **PostgreSQL 문서**: https://www.postgresql.org/docs/
- **JWT 토큰**: https://jwt.io/
- **Row Level Security**: https://supabase.com/docs/guides/auth/row-level-security

---

---

## 📋 현재 웹 MVP에서 실제 사용 중인 API 요약

### **✅ 구현 완료된 핵심 API**

#### **1. 인증 관련 (100% 구현)**
- ✅ Google OAuth 로그인 (`/auth/v1/authorize?provider=google`)
- ✅ 세션 관리 (`supabase.auth.getSession()`)
- ✅ 로그아웃 (`supabase.auth.signOut()`)
- ✅ 사용자 정보 조회 (`supabase.auth.getUser()`)

#### **2. 일기 관리 (100% 구현)**
- ✅ 일기 생성 (`createDiary()` - `src/services/diary.ts`)
- ✅ 일기 목록 조회 (`getDiaries()` - 정렬 및 AI 분석 상태 포함)
- ✅ 날짜별 일기 조회 (`getDiaryByDate()`)
- ✅ 날짜 범위별 조회 (`getDiariesByDateRange()`)
- ✅ 일기 삭제 (`deleteDiary()`)

#### **3. AI 분석 (100% 구현)**
- ✅ OpenAI GPT-3.5-turbo 분석 (`analyzeJournal()` - `src/services/aiService.ts`)
- ✅ AI 분석 결과 저장 (`saveAIAnalysis()` - `src/services/aiAnalysisService.ts`)
- ✅ AI 분석 결과 조회 (`getAIAnalysisByDiaryId()`)

#### **4. 알림 시스템 (100% 구현)**
- ✅ 알림 설정 CRUD (`NotificationService` - `src/services/notification.ts`)
- ✅ 브라우저 알림 권한 관리
- ✅ 스케줄링 및 메시지 타입별 알림

#### **5. 감정 대시보드 (100% 구현)**
- ✅ 주간 감정 요약 (AI 분석 완료된 일기 기반)
- ✅ 감정 트렌드 차트 (시계열 데이터)
- ✅ 감정 분포 통계

### **🔧 실제 사용 중인 서비스 레이어**

```typescript
// 1. 일기 서비스 (src/services/diary.ts)
export const createDiary = async (diaryData: CreateDiaryData): Promise<DiaryRow>
export const getDiaries = async (limit: number = 10, offset: number = 0)
export const getDiaryByDate = async (date: string): Promise<DiaryRow | null>
export const getDiariesByDateRange = async (startDate: string, endDate: string)
export const deleteDiary = async (id: string): Promise<void>

// 2. AI 분석 서비스 (src/services/aiService.ts)
export const analyzeJournal = async (content: string): Promise<AIAnalysisResult>

// 3. AI 분석 결과 서비스 (src/services/aiAnalysisService.ts)
export const saveAIAnalysis = async (diaryId: string, analysis: AIAnalysisResult)
export const getAIAnalysisByDiaryId = async (diaryId: string)

// 4. 알림 서비스 (src/services/notification.ts)
export class NotificationService {
  public async addPreference(preference: NotificationPreference)
  public async updatePreference(id: string, updates: Partial<NotificationPreference>)
  public async deletePreference(id: string)
  public async getStoredPreferences(): Promise<NotificationPreference[]>
}

// 5. 인증 서비스 (src/services/auth.ts)
export const signInWithGoogle = async (): Promise<AuthResponse>
export const signOut = async (): Promise<void>
export const getCurrentUser = async (): Promise<User | null>
```

### **📊 실제 데이터베이스 사용 현황**

#### **활성 테이블 (5개)**
1. **`diaries`** - 일기 데이터 (제목, 내용, 날짜)
2. **`ai_analyses`** - AI 분석 결과 (감정, 성찰 질문, 격려 메시지)
3. **`notification_preferences`** - 알림 설정
4. **`profiles`** - 사용자 프로필 (Google OAuth 연동)
5. **`reflection_answers`** - 성찰 질문 답변 (구현됨, 사용 중)

#### **핵심 쿼리 패턴**
```sql
-- 1. 일기 목록 조회 (AI 분석 상태 포함)
SELECT *, ai_analyses!left(id) FROM diaries 
WHERE user_id = $1 
ORDER BY entry_date DESC, created_at DESC;

-- 2. 주간 감정 요약
SELECT d.*, a.* FROM diaries d
LEFT JOIN ai_analyses a ON d.id = a.diary_id
WHERE d.entry_date BETWEEN $1 AND $2
AND d.user_id = $3;

-- 3. 알림 설정 조회
SELECT * FROM notification_preferences 
WHERE user_id = $1 AND enabled = true;
```

### **🔑 환경 변수 (실제 사용 중)**
```bash
# Supabase 설정
VITE_SUPABASE_URL=https://auvlucrqmglxjuvagsvw.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# OpenAI 설정
VITE_OPENAI_API_KEY=sk-proj-...

# Google OAuth 설정 (Supabase에서 관리)
# - Client ID: Supabase 대시보드에서 설정
# - Redirect URL: /auth/callback
```

## 📊 현재 웹 MVP 기술 스택 분석

### 1. **상태 관리 라이브러리**
```typescript
// Context API + useState 조합 사용
import { createContext, useContext, useState } from 'react';
```

**현재 사용 중인 상태 관리:**
- ✅ **React Context API** (메인) - 인증, 글로벌 상태
- ✅ **React useState** - 로컬 컴포넌트 상태  
- ✅ **TanStack Query** (@tanstack/react-query v5.56.2) - 서버 상태 관리

**Redux나 Zustand는 사용하지 않음** - 프로젝트 규모에 적합한 선택

### 2. **차트 라이브러리**
```typescript
// Recharts 사용 (v2.12.7)
import { LineChart, BarChart, PieChart, ResponsiveContainer } from 'recharts';
```

**현재 사용 중인 차트:**
- ✅ **Recharts** (v2.12.7) - 감정 분석 시각화
- 📁 차트 컴포넌트들:
  - `EmotionTrendChart.tsx` - 감정 트렌드 차트
  - `EmotionTimeSeriesChart.tsx` - 시계열 차트
  - `EmotionDistributionChart.tsx` - 분포 차트
  - `ui/chart.tsx` - shadcn/ui 차트 시스템

### 3. **CSS 프레임워크**
```typescript
// Tailwind CSS + shadcn/ui 조합
import { cn } from "@/lib/utils"; // clsx + tailwind-merge
```

**현재 사용 중인 CSS:**
- ✅ **Tailwind CSS** (v3.4.11) - 유틸리티 퍼스트
- ✅ **shadcn/ui** - 사전 구축된 컴포넌트 시스템
- ✅ **Tailwind Merge** - 클래스 병합 최적화
- ✅ **Class Variance Authority** - 컴포넌트 변형 관리

**styled-components나 emotion은 사용하지 않음**



### **🚀 React Native 앱 개발 시 호환성**

#### **✅ 호환 완료**
- **Storage 추상화**: `src/utils/storage.ts` (localStorage ↔ AsyncStorage)
- **플랫폼 감지**: 웹/모바일 자동 구분
- **API 호출**: 모든 서비스가 플랫폼 독립적

#### **⚠️ 주의사항**
- **알림 시스템**: 웹 Notification API → Expo Notifications 교체 필요
- **파일 업로드**: 현재 미구현 (프로필 이미지 등)
- **푸시 알림**: 현재 로컬 알림만 지원

---

**마지막 업데이트**: 2024년 1월 27일  
**API 버전**: v1  
**문서 버전**: 1.1.0 (웹 MVP 실제 구현 반영)** 