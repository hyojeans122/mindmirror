## ✅ **공식 개발 규칙: Supabase 인증 & 세션 관리 기준**

### 1. Supabase 클라이언트

* **수동 생성된 단일 클라이언트만 사용한다.**
* 위치: `src/lib/supabase.ts`
* 생성 시 반드시 아래 설정 포함:

```ts
createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
})
```

* ❌ **`src/integrations/supabase/client.ts` 자동 생성된 client는 절대 사용하지 않는다.**
* ESLint `no-restricted-imports`로 차단할 것.

---

### 2. AuthContext 구성

* `useEffect()` 내부에서 `supabase.auth.getSession()`을 직접 호출해 초기 세션 복원
* `onAuthStateChange()`를 함께 설정하여 로그인/로그아웃 이벤트 수신
* 세션 상태를 `session`, `user`, `loading` 으로 나누어 Context에서 관리
* 반드시 `initialized: true` 설정 후만 children을 렌더링 (무한 로딩 방지)

---

### 3. 구조화 원칙

* `lib/`: 클라이언트 설정, 유틸리티 함수
* `contexts/`: 글로벌 상태 (Auth, Theme 등)
* `services/`: 외부 API 호출 또는 DB 접근 로직
* `components/`: UI 컴포넌트
* `__tests__/`: 기능별 단위 테스트 파일

---

### 4. 테스트 규칙 (TDD)

* 모든 서비스 함수는 Jest 기반 단위 테스트 포함
* 커버리지 기준: 80% 이상 (초기엔 60%로 시작 가능)
* 테스트 작성이 어려운 경우 PR 설명에 이유 명시

---

### 5. 스타일 & 자동화

* ESLint(Airbnb) + Prettier 적용
* Husky pre-commit hook으로 `npm run lint` + `npm test` 자동 실행
* GitHub Actions: `lint → test → type-check → build` 순서로 CI 실행
* 실패 시 병합 차단 + Slack 알림 예정

---

### 6. 보안 규칙

* `anon key`만 프론트에 사용
* `service_role key`는 서버 전용으로 절대 공개하지 않음
* 환경 변수는 `.env.example`에 필수 항목 기입

---

### 7. 금지 항목 (🚫)

* `client.ts` 자동 생성 Supabase 인스턴스 사용
* `window.localStorage.getItem(...)`으로 수동 세션 복원
* 세션을 직접 조작하는 임시 코드
* 테스트 없는 기능 PR (단, 예외 사유 명시 시 일부 허용)

---
