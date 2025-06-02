# MindMirror 🪞

AI 기반 감정 성찰 일기 플랫폼

[![React](https://img.shields.io/badge/React-18.3.1-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.49.8-green)](https://supabase.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-orange)](https://openai.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.11-cyan)](https://tailwindcss.com/)

## 📋 프로젝트 개요

MindMirror는 AI 기술을 활용하여 사용자의 감정 상태를 분석하고 성찰을 돕는 지능형 일기 플랫폼입니다. 일기 작성을 통해 자신의 감정을 이해하고, AI가 생성하는 맞춤형 성찰 질문으로 더 깊은 자아 성찰을 경험할 수 있습니다.

### 🎯 핵심 기능

- **🤖 AI 감정 분석**: GPT-4를 활용한 일기 내용 감정 분석 및 키워드 추출
- **💭 개인화된 성찰 질문**: 5개 카테고리별 맞춤형 질문 생성 (성장, 감정이해, 미래계획, 감사, 관계)
- **💾 실시간 저장**: 자동 저장 및 임시 저장으로 데이터 유실 방지
- **🔐 보안 인증**: Supabase 기반 안전한 사용자 인증 시스템
- **📱 반응형 UI**: 모든 디바이스에서 최적화된 사용자 경험

### 🚀 개발 상태

**진행률: 60% 완료 (9/15 작업)**

✅ **완료된 기능**
- 프로젝트 기반 구조 설정
- Supabase 인증 시스템
- 일기 작성 인터페이스
- AI 감정 분석 & 성찰 질문 생성
- 알림 시스템

🚧 **진행 중**
- 격려 메시지 기능

⏳ **예정**
- 감정 데이터 시각화
- 성능 최적화
- 프로덕션 배포

## 🛠️ 기술 스택

### Frontend
- **React 18** - 컴포넌트 기반 UI 프레임워크
- **TypeScript** - 타입 안전성 보장
- **Vite** - 빠른 개발 서버 및 빌드 도구
- **Tailwind CSS** - 유틸리티 기반 CSS 프레임워크
- **shadcn/ui** - 재사용 가능한 UI 컴포넌트 라이브러리

### Backend & Services
- **Supabase** - 데이터베이스, 인증, 실시간 구독
- **OpenAI GPT-4** - AI 텍스트 분석 및 질문 생성
- **React Query** - 서버 상태 관리

### Development Tools
- **Task Master AI** - AI 기반 작업 관리 시스템
- **ESLint** - 코드 품질 검사
- **Prettier** - 코드 포맷팅
- **Playwright** - E2E 테스트

## 🚀 시작하기

### 사전 요구사항
- Node.js 18 이상
- npm 또는 yarn
- Supabase 계정
- OpenAI API 키

### 설치 및 실행

1. **저장소 클론**
```bash
git clone <repository-url>
cd soul-script-ai
```

2. **의존성 설치**
```bash
npm install
```

3. **환경 변수 설정**
```bash
cp .env.example .env
```

`.env` 파일에 다음 값들을 설정:
```env
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI
VITE_OPENAI_API_KEY=your_openai_api_key
```

4. **개발 서버 실행**
```bash
npm run dev
```

브라우저에서 `http://localhost:8080`으로 접속하여 애플리케이션을 확인할 수 있습니다.

### 빌드

```bash
# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

## 📁 프로젝트 구조

```
soul-script-ai/
├── src/
│   ├── components/          # 재사용 가능한 컴포넌트
│   │   ├── ui/             # shadcn/ui 기반 기본 컴포넌트
│   │   ├── layout/         # 레이아웃 컴포넌트
│   │   ├── auth/           # 인증 관련 컴포넌트
│   │   ├── diary/          # 일기 관련 컴포넌트
│   │   └── analysis/       # AI 분석 컴포넌트
│   ├── pages/              # 페이지 컴포넌트
│   ├── services/           # API 서비스 로직
│   ├── hooks/              # 커스텀 React 훅
│   ├── types/              # TypeScript 타입 정의
│   └── lib/                # 유틸리티 함수
├── .cursor/                # Cursor 설정 및 규칙
├── tasks/                  # Task Master 작업 파일들
├── scripts/                # 프로젝트 관련 스크립트
└── docs/                   # 프로젝트 문서
```

## 🔧 개발 도구 사용법

### Task Master 작업 관리

```bash
# 현재 작업 목록 보기
npx task-master list

# 다음 작업 확인
npx task-master next

# 특정 작업 상세 보기
npx task-master show <task-id>

# 작업 완료 표시
npx task-master set-status --id=<task-id> --status=done
```

### 코드 품질 검사

```bash
# ESLint 실행
npm run lint

# 타입 검사
npx tsc --noEmit
```

### 테스트 실행

```bash
# 단위 테스트
npm test

# E2E 테스트
npx playwright test
```

## 📊 데이터베이스 스키마

### 일기 항목 (`diary_entries`)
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

### AI 분석 결과 (`ai_analyses`)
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

## 🤝 기여하기

1. **Fork** 저장소
2. **Feature branch** 생성 (`git checkout -b feature/amazing-feature`)
3. **변경사항 커밋** (`git commit -m 'Add amazing feature'`)
4. **Branch에 Push** (`git push origin feature/amazing-feature`)
5. **Pull Request** 생성

### 개발 규칙

- Task Master를 사용하여 작업 관리
- TypeScript 엄격 모드 준수
- 커밋 메시지 컨벤션 준수
- 테스트 코드 작성

## 📚 문서

- [프로젝트 개요](./docs/PROJECT_OVERVIEW.md)
- [API 참조](./docs/API_REFERENCE.md)
- [컴포넌트 가이드](./docs/COMPONENT_GUIDE.md)
- [개발 워크플로우](./.cursor/rules/dev_workflow.md)

## ⚠️ 보안 주의사항

- API 키는 환경 변수로만 관리
- 사용자 데이터는 Supabase RLS로 보호
- HTTPS 전용 통신
- 개인정보 보호 최우선

## 🐛 문제 신고

버그나 기능 요청이 있으시면 [Issues](../../issues)를 통해 신고해 주세요.

## 📄 라이선스

MIT License - 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

---

**MindMirror**로 당신의 마음을 들여다보고, AI와 함께 더 깊은 성찰의 여정을 시작해보세요. 🪞✨
