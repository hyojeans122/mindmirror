---
description: 
globs: 
alwaysApply: false
---
---
description: 현실적이고 실용적인 TDD 규칙 (부작용 방지 전략 포함)
globs: src/**/*.ts, src/**/*.tsx
alwaysApply: true
---

# 🎯 **실용적 TDD 규칙 - 품질과 속도의 균형**

## **🎚️ 우선순위별 테스트 전략**

### 🔴 **Level 1: 반드시 테스트 필수 (핵심 비즈니스 로직)**
```typescript
// ✅ 이런 코드는 무조건 테스트 작성
export const analyzeJournal = async (text: string) => {
  // API 호출, 데이터 변환, 비즈니스 로직
};

export const saveJournalEntry = async (entry: JournalEntry) => {
  // 데이터 저장, 인증, 결제 등 핵심 기능
};

// 판단 기준 체크리스트:
// □ 돈/포인트/결제 관련?
// □ 사용자 데이터 저장/수정?
// □ 외부 API 호출?
// □ 복잡한 계산 로직?
// □ 인증/권한 체크?
```

### 🟡 **Level 2: 권장 테스트 (복잡한 로직)**
```typescript
// 🟡 가능하면 테스트 작성, 시간 부족 시 test.skip 허용
export const useJournalForm = () => {
  // 복잡한 UI 로직, 상태 관리
};

export const formatDate = (date: Date) => {
  // 조건문 3개 이상, 배열/객체 조작
};

// 판단 기준:
// □ 조건문 3개 이상?
// □ 배열/객체 조작?
// □ 날짜/시간 처리?
// □ 폼 밸리데이션?
```

### 🟢 **Level 3: 선택적 테스트 (단순 코드)**
```typescript
// 🟢 테스트 없이 커밋 가능
const Button = ({ children, onClick }) => {
  return <button onClick={onClick}>{children}</button>;
};

// 단순 getter/setter, CSS 조작, 텍스트 표시만
// 스타일 변경, 마크업 수정은 테스트 생략
```

---

## **⚡ 개발 속도 최적화**

### **빠른 테스트 작성 템플릿**
```typescript
// ✅ 초안 테스트 (구현은 나중에)
describe('analyzeJournal', () => {
  test.skip('복잡한 케이스', () => {
    // TODO: 나중에 구현
  });
  
  test('기본 에러 케이스', async () => {
    const result = await analyzeJournal('');
    expect(result.error).toBeDefined();
  });
});
```

### **Mock 활용으로 안정성 확보**
```typescript
// ✅ 외부 의존성은 항상 Mock
jest.mock('../services/openai', () => ({
  analyzeJournalEntry: jest.fn().mockResolvedValue({
    emotions: ['행복'],
    summary: 'test summary'
  })
}));
```

---

## **🚨 예외 허용 규칙**

### **즉시 커밋 가능한 케이스**
- `*.css`, `*.scss` 스타일 파일
- `README.md`, 문서 파일  
- 단순 마크업 구조 변경
- 이미지, 아이콘 리소스

### **--no-verify 허용 조건**
```bash
# 긴급 상황에서만 사용
git commit --no-verify -m "hotfix: 긴급 수정

사유: 프로덕션 장애 대응
테스트: 배포 후 수동 검증 예정"
```

---

## **🛡️ 부작용 방지 전략**

### **1. 기술적 강제 장치**
```json
// package.json - 자동 실행
{
  "scripts": {
    "dev": "npm run test:quick && vite",
    "commit": "npm run test && git commit"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["npm run test -- --findRelatedTests --passWithNoTests"]
  }
}
```

### **2. ESLint 규칙으로 품질 관리**
```json
{
  "rules": {
    "jest/expect-expect": "error",
    "jest/no-disabled-tests": "warn",
    "jest/no-focused-tests": "error"
  }
}
```

### **3. 점진적 도입 (저항 최소화)**
- **1단계**: 새 파일만 테스트 필수
- **2단계**: 수정된 기존 파일의 수정 함수만
- **3단계**: 전체 적용 (6개월 후)

---

## **📊 현실적 목표 설정**

### **커버리지 목표 (단계별)**
| 프로젝트 단계 | 목표 커버리지 | 비고 |
|--------------|-------------|------|
| **MVP 개발** | 40% 이상 | 핵심 기능만 |
| **베타 출시** | 60% 이상 | 주요 플로우 |
| **정식 출시** | 80% 이상 | 전체 안정성 |

### **건강도 체크 지표**
```typescript
const healthMetrics = {
  testSkipRatio: "< 30%",        // test.skip 비율
  coreLogicCoverage: "> 80%",    // Level 1 코드 커버리지  
  prTestRatio: "> 70%",          // 테스트 포함 PR 비율
  bugReduction: "월 10% 감소"     // 버그 발생률 개선
};
```

---

## **🎯 AI 개발 가이드**

### **요청 시 사용할 문구**

### **PR 체크리스트 (현실적)**
- [ ] **Level 1** 코드에 테스트 있음
- [ ] 기존 테스트가 깨지지 않음
- [ ] test.skip 사용 시 TODO 주석 포함
- [ ] `--no-verify` 사용 시 **사유** 명시

---

## **⚙️ 도구 및 자동화**

### **테스트 생성 도구**
```bash
# 테스트 템플릿 자동 생성
npm run generate:test src/services/newService.ts
```

### **모니터링 스크립트**
```bash
# test.skip 개수 체크
npm run test:debt

# 핵심 로직 커버리지만 체크
npm run test:coverage-core
```

---

**이 규칙은 개발 속도를 유지하면서도 품질을 점진적으로 향상시키는 현실적 접근법입니다.** 🚀


