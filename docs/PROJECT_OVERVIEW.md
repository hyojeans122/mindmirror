# MindMirror - AI 기반 감정 성찰 일기 플랫폼

## 📋 프로젝트 개요

MindMirror는 AI 기술을 활용하여 사용자의 감정 상태를 분석하고 성찰을 돕는 지능형 일기 플랫폼입니다.

### 🎯 핵심 기능
- **AI 감정 분석**: GPT-4를 활용한 일기 내용 감정 분석
- **개인화된 성찰 질문**: 5개 카테고리별 맞춤형 질문 생성
- **실시간 저장**: 자동 저장 및 임시 저장 기능
- **보안 인증**: Supabase 기반 사용자 인증 시스템
- **반응형 UI**: Tailwind CSS + shadcn/ui 컴포넌트

## 🏗️ 기술 스택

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
- **Cursor** - AI 페어 프로그래밍

## 📁 프로젝트 구조

```
soul-script-ai/
├── src/
│   ├── components/          # 재사용 가능한 컴포넌트
│   │   ├── ui/             # shadcn/ui 기반 기본 컴포넌트
│   │   ├── Layout.tsx      # 페이지 레이아웃
│   │   ├── Header.tsx      # 상단 네비게이션
│   │   └── Footer.tsx      # 하단 푸터
│   ├── pages/              # 페이지 컴포넌트
│   │   ├── Index.tsx       # 메인 대시보드
│   │   ├── Login.tsx       # 로그인 페이지
│   │   └── Register.tsx    # 회원가입 페이지
│   ├── services/           # API 서비스 로직
│   │   ├── aiService.ts    # OpenAI API 연동
│   │   └── supabase.ts     # Supabase 클라이언트
│   ├── hooks/              # 커스텀 React 훅
│   ├── types/              # TypeScript 타입 정의
│   └── lib/                # 유틸리티 함수
├── .cursor/                # Cursor 설정 및 규칙
├── scripts/                # 프로젝트 관련 스크립트
├── tasks/                  # Task Master 작업 파일들
└── docs/                   # 프로젝트 문서
```

## 🔄 개발 상태

**진행률: 60% 완료 (9/15 작업)**

### ✅ 완료된 기능
1. 프로젝트 기반 구조
2. 개발 환경 설정
3. Supabase 인증 시스템
4. 기본 UI 레이아웃
5. 일기 작성 인터페이스
6. 데이터베이스 연동
7. AI 감정 분석
8. 성찰 질문 생성
9. 알림 시스템

### 🚧 진행 중인 작업
- 격려 메시지 기능 (Task 9)

### ⏳ 예정된 작업
- 감정 데이터 시각화
- 사용자 테스트
- 성능 최적화
- 문서화 완료
- 프로덕션 배포

## 🚀 시작하기

### 사전 요구사항
- Node.js 18+
- npm 또는 yarn
- Supabase 계정
- OpenAI API 키

### 설치 및 실행

```bash
# 저장소 클론
git clone [repository-url]
cd soul-script-ai

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에 API 키들 설정

# 개발 서버 실행
npm run dev
```

### 환경 변수

```env
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI
VITE_OPENAI_API_KEY=your_openai_api_key
```

## 📚 관련 문서

- [API 문서](./API_REFERENCE.md)
- [컴포넌트 가이드](./COMPONENT_GUIDE.md)
- [개발 워크플로우](./.cursor/rules/dev_workflow.mdc)
- [Task Master 가이드](./.cursor/rules/taskmaster.mdc)

## 🤝 기여하기

1. Task Master를 사용하여 작업 관리
2. 코딩 스탠다드 준수
3. 커밋 메시지 컨벤션 따르기
4. 테스트 코드 작성

## 📄 라이선스

MIT License 