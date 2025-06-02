# 컴포넌트 가이드

## 📋 개요

MindMirror의 컴포넌트 구조와 각 컴포넌트의 역할, 사용법을 설명하는 문서입니다.

## 🏗️ 컴포넌트 아키텍처

### 디렉토리 구조
```
src/components/
├── ui/                    # shadcn/ui 기반 기본 UI 컴포넌트
│   ├── button.tsx
│   ├── input.tsx
│   ├── card.tsx
│   └── ...
├── diary/                 # 일기 관련 컴포넌트
│   ├── DiaryEntry.tsx
│   ├── DiaryList.tsx
│   └── DiaryEditor.tsx
├── analysis/              # AI 분석 관련 컴포넌트
│   ├── AIAnalysis.tsx
│   ├── ReflectionQuestions.tsx
│   └── EmotionChart.tsx
├── auth/                  # 인증 관련 컴포넌트
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── ProtectedRoute.tsx
├── layout/                # 레이아웃 컴포넌트
│   ├── Layout.tsx
│   ├── Header.tsx
│   ├── Footer.tsx
│   └── Sidebar.tsx
└── common/                # 공통 컴포넌트
    ├── Loading.tsx
    ├── ErrorBoundary.tsx
    └── Toast.tsx
```

## 🔒 인증 컴포넌트

### LoginForm
사용자 로그인을 처리하는 폼 컴포넌트입니다.

**위치:** `src/components/auth/LoginForm.tsx`

**Props:**
```typescript
interface LoginFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
}
```

**사용법:**
```tsx
import { LoginForm } from '@/components/auth/LoginForm';

function LoginPage() {
  return (
    <LoginForm 
      onSuccess={() => navigate('/dashboard')}
      redirectTo="/dashboard"
    />
  );
}
```

**특징:**
- React Hook Form으로 폼 상태 관리
- Zod를 이용한 입력값 검증
- Supabase Auth 연동
- 에러 처리 및 사용자 피드백

### RegisterForm
사용자 회원가입을 처리하는 폼 컴포넌트입니다.

**위치:** `src/components/auth/RegisterForm.tsx`

**Props:**
```typescript
interface RegisterFormProps {
  onSuccess?: (user: User) => void;
}
```

### ProtectedRoute
인증된 사용자만 접근할 수 있는 라우트를 보호하는 컴포넌트입니다.

**사용법:**
```tsx
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
```

## 📝 일기 컴포넌트

### DiaryEditor
일기 작성 및 편집을 위한 리치 텍스트 에디터 컴포넌트입니다.

**위치:** `src/components/diary/DiaryEditor.tsx`

**Props:**
```typescript
interface DiaryEditorProps {
  entry?: DiaryEntry;
  onSave: (entry: DiaryEntry) => Promise<void>;
  onCancel?: () => void;
  autoSave?: boolean;
}
```

**특징:**
- 자동 저장 기능
- 임시 저장 (localStorage)
- 단어 수 카운터
- 기분 점수 선택
- 태그 관리

**사용법:**
```tsx
import { DiaryEditor } from '@/components/diary/DiaryEditor';

function WritePage() {
  const handleSave = async (entry: DiaryEntry) => {
    await saveDiaryEntry(entry);
  };

  return (
    <DiaryEditor
      onSave={handleSave}
      autoSave={true}
    />
  );
}
```

### DiaryEntry
개별 일기 항목을 표시하는 카드 컴포넌트입니다.

**Props:**
```typescript
interface DiaryEntryProps {
  entry: DiaryEntry;
  onEdit?: (entry: DiaryEntry) => void;
  onDelete?: (id: string) => void;
  showAnalysis?: boolean;
}
```

### DiaryList
일기 목록을 표시하는 컴포넌트입니다.

**특징:**
- 무한 스크롤
- 필터링 (날짜, 기분, 태그)
- 정렬 옵션

## 🤖 AI 분석 컴포넌트

### AIAnalysis
AI 분석 결과를 표시하는 메인 컴포넌트입니다.

**위치:** `src/components/analysis/AIAnalysis.tsx`

**Props:**
```typescript
interface AIAnalysisProps {
  content: string;
  analysis?: AIAnalysisResult;
  onAnalyze?: () => Promise<void>;
  loading?: boolean;
}
```

**특징:**
- 감정 분석 결과 시각화
- 성찰 질문 표시
- 격려 메시지 표시
- 키워드 클라우드

### ReflectionQuestions
성찰 질문을 아코디언 형태로 표시하는 컴포넌트입니다.

**위치:** `src/components/analysis/ReflectionQuestions.tsx`

**Props:**
```typescript
interface ReflectionQuestionsProps {
  questions: ReflectionQuestion[];
  onAnswerChange?: (questionId: string, answered: boolean) => void;
}
```

**특징:**
- 5개 카테고리별 질문 (성장, 감정이해, 미래계획, 감사, 관계)
- 개별 질문 확장/축소
- 답변 상태 추적
- 진행률 표시

**사용법:**
```tsx
import { ReflectionQuestions } from '@/components/analysis/ReflectionQuestions';

function AnalysisPage({ analysis }: { analysis: AIAnalysisResult }) {
  return (
    <div>
      <h2>성찰 질문</h2>
      <ReflectionQuestions 
        questions={analysis.reflectionQuestions}
        onAnswerChange={(id, answered) => {
          // 답변 상태 저장 로직
        }}
      />
    </div>
  );
}
```

### EmotionChart
감정 데이터를 차트로 시각화하는 컴포넌트입니다.

**Props:**
```typescript
interface EmotionChartProps {
  data: EmotionData[];
  type: 'line' | 'bar' | 'pie';
  timeRange: 'week' | 'month' | 'year';
}
```

## 🎨 레이아웃 컴포넌트

### Layout
애플리케이션의 기본 레이아웃을 제공하는 컴포넌트입니다.

**위치:** `src/components/layout/Layout.tsx`

**Props:**
```typescript
interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
  title?: string;
}
```

**특징:**
- 헤더, 사이드바, 메인 콘텐츠 영역
- 반응형 디자인
- 다크/라이트 테마 지원
- 브레드크럼 네비게이션

### Header
상단 네비게이션 바 컴포넌트입니다.

**특징:**
- 로고 및 브랜딩
- 네비게이션 메뉴
- 사용자 프로필 드롭다운
- 테마 토글 버튼
- 모바일 메뉴 버거 버튼

### Sidebar
사이드바 네비게이션 컴포넌트입니다.

**특징:**
- 메인 네비게이션 링크
- 최근 일기 목록
- 통계 위젯
- 접기/펼치기 기능

## 🔧 공통 컴포넌트

### Loading
로딩 상태를 표시하는 컴포넌트입니다.

**Props:**
```typescript
interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  overlay?: boolean;
}
```

**사용법:**
```tsx
import { Loading } from '@/components/common/Loading';

function DataComponent() {
  const { data, isLoading } = useQuery('data', fetchData);

  if (isLoading) {
    return <Loading message="데이터를 불러오는 중..." />;
  }

  return <div>{/* 데이터 표시 */}</div>;
}
```

### ErrorBoundary
React 에러 경계를 처리하는 컴포넌트입니다.

**특징:**
- JavaScript 에러 포착
- 사용자 친화적 에러 메시지
- 에러 보고 기능
- 폴백 UI 제공

### Toast
알림 메시지를 표시하는 컴포넌트입니다.

**사용법:**
```tsx
import { toast } from '@/components/common/Toast';

function saveData() {
  try {
    // 데이터 저장 로직
    toast.success('성공적으로 저장되었습니다!');
  } catch (error) {
    toast.error('저장 중 오류가 발생했습니다.');
  }
}
```

## 🎨 UI 컴포넌트 (shadcn/ui)

### 사용 가능한 컴포넌트

**기본 컴포넌트:**
- `Button` - 다양한 스타일의 버튼
- `Input` - 텍스트 입력 필드
- `Textarea` - 멀티라인 텍스트 입력
- `Card` - 콘텐츠 카드 레이아웃
- `Avatar` - 사용자 아바타
- `Badge` - 상태 표시 배지

**네비게이션:**
- `NavigationMenu` - 드롭다운 메뉴
- `Tabs` - 탭 인터페이스
- `Breadcrumb` - 브레드크럼 네비게이션

**피드백:**
- `Alert` - 경고 메시지
- `Toast` - 알림 메시지
- `Dialog` - 모달 다이얼로그
- `Progress` - 진행률 표시

**폼:**
- `Form` - 폼 래퍼
- `Label` - 입력 레이블
- `Select` - 드롭다운 선택
- `Checkbox` - 체크박스
- `RadioGroup` - 라디오 버튼 그룹

### 사용 예시

```tsx
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

function ExampleComponent() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>로그인</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input type="email" placeholder="이메일" />
        <Input type="password" placeholder="비밀번호" />
        <Button className="w-full">로그인</Button>
      </CardContent>
    </Card>
  );
}
```

## 🔄 상태 관리 패턴

### React Query 사용
```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

function DiaryList() {
  const queryClient = useQueryClient();
  
  // 데이터 조회
  const { data: entries, isLoading } = useQuery({
    queryKey: ['diary-entries'],
    queryFn: fetchDiaryEntries,
  });

  // 데이터 변경
  const deleteMutation = useMutation({
    mutationFn: deleteDiaryEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['diary-entries'] });
    },
  });

  return (
    <div>
      {isLoading ? (
        <Loading />
      ) : (
        entries?.map(entry => (
          <DiaryEntry
            key={entry.id}
            entry={entry}
            onDelete={() => deleteMutation.mutate(entry.id)}
          />
        ))
      )}
    </div>
  );
}
```

### 로컬 상태 관리
```tsx
import { useState, useEffect } from 'react';

function DiaryEditor() {
  const [content, setContent] = useState('');
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  // 자동 저장
  useEffect(() => {
    const timer = setTimeout(() => {
      if (content) {
        setAutoSaveStatus('saving');
        saveDraft(content)
          .then(() => setAutoSaveStatus('saved'))
          .catch(() => setAutoSaveStatus('error'));
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [content]);

  return (
    <div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <div>상태: {autoSaveStatus}</div>
    </div>
  );
}
```

## 🎯 모범 사례

### 1. 컴포넌트 설계 원칙
- **단일 책임 원칙**: 각 컴포넌트는 하나의 명확한 역할
- **재사용성**: 범용적으로 사용할 수 있도록 설계
- **조합성**: 작은 컴포넌트들을 조합하여 복잡한 UI 구성

### 2. Props 설계
- TypeScript 인터페이스로 명확한 타입 정의
- 선택적 props에 대한 기본값 제공
- 콜백 함수의 명확한 시그니처

### 3. 에러 처리
- ErrorBoundary로 컴포넌트 레벨 에러 처리
- 사용자 친화적 에러 메시지
- 복구 가능한 에러에 대한 재시도 옵션

### 4. 접근성 (Accessibility)
- 시맨틱 HTML 요소 사용
- ARIA 속성 추가
- 키보드 네비게이션 지원
- 충분한 색상 대비

### 5. 성능 최적화
- React.memo로 불필요한 리렌더링 방지
- useMemo/useCallback으로 값/함수 메모이제이션
- 코드 스플리팅으로 번들 크기 최적화

## 📚 추가 리소스

- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/) 