# API 참조 문서

## 📋 개요

MindMirror의 API는 Supabase와 OpenAI 서비스를 통합하여 사용자 인증, 데이터 관리, AI 분석 기능을 제공합니다.

## 🔐 인증 (Authentication)

### Supabase Auth Service

#### `signUp(email: string, password: string, userData?: object)`
새로운 사용자 계정을 생성합니다.

**Parameters:**
- `email`: 사용자 이메일 주소
- `password`: 비밀번호 (최소 8자)
- `userData`: 추가 프로필 정보 (선택사항)

**Returns:**
```typescript
{
  user: User | null,
  error: AuthError | null
}
```

**Example:**
```typescript
const { user, error } = await signUp(
  'user@example.com', 
  'password123',
  { name: '홍길동' }
);
```

#### `signIn(email: string, password: string)`
기존 사용자 로그인을 처리합니다.

**Parameters:**
- `email`: 사용자 이메일
- `password`: 비밀번호

**Returns:**
```typescript
{
  user: User | null,
  error: AuthError | null
}
```

#### `signOut()`
사용자 로그아웃을 처리합니다.

**Returns:**
```typescript
{
  error: AuthError | null
}
```

#### `getCurrentUser()`
현재 로그인된 사용자 정보를 반환합니다.

**Returns:**
```typescript
User | null
```

## 📝 일기 데이터 관리

### Database Schema

#### `diary_entries` 테이블
```sql
CREATE TABLE diary_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  title VARCHAR(255),
  content TEXT NOT NULL,
  mood_score INTEGER CHECK (mood_score >= 1 AND mood_score <= 5),
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `ai_analyses` 테이블
```sql
CREATE TABLE ai_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diary_entry_id UUID REFERENCES diary_entries(id) ON DELETE CASCADE,
  emotions JSONB,
  reflection_questions TEXT[],
  encouragement_message TEXT,
  analysis_date TIMESTAMPTZ DEFAULT NOW()
);
```

### CRUD Operations

#### `createDiaryEntry(entry: DiaryEntry)`
새로운 일기 항목을 생성합니다.

**Parameters:**
```typescript
interface DiaryEntry {
  title: string;
  content: string;
  mood_score?: number;
  tags?: string[];
}
```

**Returns:**
```typescript
{
  data: DiaryEntry | null,
  error: PostgrestError | null
}
```

#### `getDiaryEntries(userId: string, limit?: number)`
사용자의 일기 목록을 조회합니다.

**Parameters:**
- `userId`: 사용자 ID
- `limit`: 조회할 최대 항목 수 (기본값: 50)

**Returns:**
```typescript
{
  data: DiaryEntry[] | null,
  error: PostgrestError | null
}
```

#### `updateDiaryEntry(id: string, updates: Partial<DiaryEntry>)`
기존 일기 항목을 수정합니다.

**Parameters:**
- `id`: 일기 항목 ID
- `updates`: 수정할 필드들

#### `deleteDiaryEntry(id: string)`
일기 항목을 삭제합니다.

**Parameters:**
- `id`: 삭제할 일기 항목 ID

## 🤖 AI 분석 서비스

### OpenAI Service (`aiService.ts`)

#### `analyzeEntry(content: string)`
일기 내용을 분석하여 감정과 성찰 질문을 생성합니다.

**Parameters:**
- `content`: 분석할 일기 내용

**Returns:**
```typescript
interface AIAnalysisResult {
  emotions: {
    primary: string;
    secondary: string[];
    confidence: number;
  };
  reflectionQuestions: {
    category: string;
    question: string;
    icon: string;
  }[];
  encouragementMessage: string;
  keywords: string[];
}
```

**Example:**
```typescript
const analysis = await analyzeEntry("오늘 새로운 프로젝트를 시작했다...");
console.log(analysis.emotions.primary); // "excitement"
console.log(analysis.reflectionQuestions.length); // 5
```

#### `generateEncouragementMessage(entry: string, emotions: object)`
일기 내용과 감정 분석 결과를 바탕으로 격려 메시지를 생성합니다.

**Parameters:**
- `entry`: 일기 내용
- `emotions`: 감정 분석 결과

**Returns:**
```typescript
{
  message: string;
  tone: 'supportive' | 'motivational' | 'empathetic';
}
```

## 📊 데이터 타입 정의

### User Types
```typescript
interface User {
  id: string;
  email: string;
  name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}
```

### Diary Types
```typescript
interface DiaryEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood_score?: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
  ai_analysis?: AIAnalysis;
}

interface AIAnalysis {
  id: string;
  diary_entry_id: string;
  emotions: EmotionAnalysis;
  reflection_questions: ReflectionQuestion[];
  encouragement_message: string;
  analysis_date: string;
}

interface EmotionAnalysis {
  primary: string;
  secondary: string[];
  confidence: number;
  valence: number; // -1 (부정) ~ 1 (긍정)
  arousal: number; // 0 (평온) ~ 1 (흥분)
}

interface ReflectionQuestion {
  category: 'growth' | 'emotion' | 'future' | 'gratitude' | 'relationship';
  question: string;
  icon: string;
  answered?: boolean;
}
```

## ⚠️ 에러 처리

### Common Error Types
```typescript
interface APIError {
  code: string;
  message: string;
  details?: object;
}

// Supabase 에러
interface PostgrestError {
  message: string;
  details: string;
  hint: string;
  code: string;
}

// OpenAI 에러
interface OpenAIError {
  error: {
    message: string;
    type: string;
    code: string;
  };
}
```

### Error Handling Example
```typescript
try {
  const { data, error } = await createDiaryEntry(entry);
  if (error) {
    console.error('Database error:', error.message);
    throw new Error(error.message);
  }
  return data;
} catch (error) {
  console.error('Unexpected error:', error);
  throw error;
}
```

## 🔧 환경 설정

### 필수 환경 변수
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# OpenAI Configuration
VITE_OPENAI_API_KEY=sk-...

# Optional: Custom API URLs
VITE_API_BASE_URL=https://api.mindmirror.app
```

### Rate Limits
- **OpenAI API**: 분당 20요청 (개발 환경)
- **Supabase**: 시간당 50,000요청 (무료 티어)

### Security Notes
- 모든 API 키는 환경 변수로 관리
- Row Level Security (RLS) 정책으로 데이터 보안 보장
- HTTPS 전용 통신
- JWT 토큰 기반 인증

## 📚 추가 리소스

- [Supabase Documentation](https://supabase.com/docs)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [React Query Documentation](https://tanstack.com/query/latest) 