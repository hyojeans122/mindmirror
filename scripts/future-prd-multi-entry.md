# todayMirror – 일별 다중 엔트리 & 종합 인사이트 PRD

## 📋 문서 정보

* **버전**: v2.0.0
* **작성일**: 2025-05-24
* **작성자**: todayMirror 개발팀
* **범위**: 일기 다중 작성 + 하루 요약 카드 + 드릴다운 UX 전반
* **예상 개발 시작**: MVP (v1.0) 완료 후

## 🎯 목적

사용자가 하루에 여러 번 일기를 작성하더라도 첫 화면은 간결하게 유지하면서, 필요 시 개별 기록과 세부 AI 분석을 확인할 수 있도록 **'하루 카드 + 드릴다운'** 구조를 구현한다.

## 📖 사용자 스토리

| ID   | 스토리                                                                           |
| ---- | ----------------------------------------------------------------------------- |
| US-1 | 사용자는 하루에 여러 번 일기를 작성한다. 각 기록 후 즉시 개별 AI 분석 결과(감정, 키워드)를 확인하고 싶다.              |
| US-2 | 사용자는 메인 타임라인(또는 캘린더)에서 날짜별로 요약된 감정 흐름과 주요 키워드를 한눈에 보고 싶다.                     |
| US-3 | 사용자는 날짜 카드를 탭해 그날의 모든 엔트리와 AI 분석 결과, 종합 인사이트(감정 평균·변동·핵심 키워드 등)를 상세히 확인하고 싶다. |
| US-4 | 사용자는 설정에서 '엔트리 분리 보기 ↔ 하루 카드 보기' 방식을 자유롭게 전환하고 싶다.                            |

## 🎨 핵심 UX 플로우

### 1. 메인 타임라인/캘린더 화면

* **날짜별 카드 리스트** (최신순 정렬)
* **각 카드 요소:**
  * 작성 횟수 배지 (예: ×3)
  * 감정 스윙 미니 그래프 (아침→저녁 감정 변화)
  * 상위 키워드 1-2개 또는 대표 이모티콘
  * 전체 감정 점수 (평균)
* **탭 시** Detail Screen으로 이동

### 2. Detail Screen (드릴다운)

* **상단: 하루 종합 인사이트 섹션**
  * 감정 스윙 그래프 (시간대별 감정 변화)
  * Top Keywords (3개) + 빈도수
  * 감정 변동성 지수 (mood_swing_index)
  * 하루 전체 요약 문장
* **하단: 시간순 엔트리 카드 스택**
  * 엔트리 텍스트 미리보기 (첫 2줄)
  * AI 분석 (감정점수/키워드) 칩
  * 전체 보기 → 모달 팝업으로 상세 내용

### 3. 설정 > 보기 방식 토글

* `compact_mode` (하루 카드) / `split_mode` (엔트리 개별 카드)
* **기본값**: compact_mode
* 즉시 UI 전환 (새로고침 없음)

## ⚙️ 기능 명세

| ID  | 기능               | 설명                                                                              |
| --- | ---------------- | ------------------------------------------------------------------------------- |
| F-1 | 다중 엔트리 저장        | 사용자가 하루에 여러 번 텍스트 입력 → 저장 → 각각 별도 DiaryEntry 생성                                |
| F-2 | 개별 AI 분석         | 저장 직후 백엔드에서 OpenAI 호출 → 감정 점수(-1~1), emotion_label, keywords(최대5개) 반환           |
| F-3 | 하루 요약 실시간 집계     | DiaryEntry 생성/업데이트 시 트리거 → DailySummary 테이블 Upsert (집계 로직 자동 실행)               |
| F-4 | 메인 타임라인 조회       | `/api/summary?range=7d` API로 최근 7일 날짜 카드 리스트 반환                              |
| F-5 | Detail Screen 조회 | `/api/entries?date=YYYY-MM-DD` + `/api/summary?date=` 병렬 호출로 상세 정보 조회          |
| F-6 | 보기 방식 토글         | 사용자 프로필의 `view_mode` 필드 업데이트 → 즉시 UI 반영                                      |
| F-7 | 감정 스윙 시각화       | 시간대별 감정 점수를 라인 차트로 표시                                                         |

## 🗄️ 데이터 모델 확장

### 기존 테이블 수정

```sql
-- diaries 테이블 (이미 다중 엔트리 지원하도록 수정됨)
ALTER TABLE diaries ADD COLUMN entry_time TIME DEFAULT EXTRACT(TIME FROM NOW());
-- UNIQUE 제약 조건은 이미 제거됨
```

### 새로운 테이블 추가

```sql
-- 일별 요약 집계 테이블
CREATE TABLE daily_summaries (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    entry_count INTEGER DEFAULT 0,
    avg_sentiment DECIMAL(3,2), -- -1.00 ~ 1.00
    max_sentiment DECIMAL(3,2),
    min_sentiment DECIMAL(3,2),
    mood_swing_index DECIMAL(3,2), -- max - min
    top_keywords JSONB DEFAULT '[]'::jsonb,
    summary_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, date)
);

-- 사용자 설정 테이블에 view_mode 추가
ALTER TABLE user_settings ADD COLUMN view_mode TEXT DEFAULT 'compact';
```

### TypeScript 타입 정의

```typescript
interface DailySummary {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  entry_count: number;
  avg_sentiment: number;
  max_sentiment: number;
  min_sentiment: number;
  mood_swing_index: number;
  top_keywords: Array<{ word: string; count: number }>;
  summary_text: string;
  created_at: string;
  updated_at: string;
}

interface EnhancedDiary {
  id: string;
  user_id: string;
  title: string;
  content: string;
  entry_date: string;
  entry_time: string;
  sentiment_score: number; // -1.0 ~ 1.0
  emotion_label: string;
  keywords: string[];
  ai_status: 'PENDING' | 'DONE' | 'ERROR';
  created_at: string;
  updated_at: string;
}
```

## 🔄 AI 분석 파이프라인 확장

### 1. 개별 엔트리 분석
```javascript
// OpenAI 프롬프트 예시
const analysisPrompt = `
다음 일기를 분석해주세요:
"${diaryContent}"

응답 형식 (JSON):
{
  "sentiment_score": -0.5, // -1.0(매우 부정) ~ 1.0(매우 긍정)
  "emotion_label": "혼란", // 주요 감정 1개
  "keywords": ["스트레스", "업무", "피곤"], // 주요 키워드 3-5개
  "summary": "업무로 인한 스트레스와 피로감을 느끼고 있습니다."
}
`;
```

### 2. 하루 요약 집계 로직
```sql
-- 트리거 함수: 일기 생성/수정 시 DailySummary 자동 갱신
CREATE OR REPLACE FUNCTION update_daily_summary()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO daily_summaries (user_id, date, entry_count, avg_sentiment, max_sentiment, min_sentiment, mood_swing_index, top_keywords)
    SELECT 
        NEW.user_id,
        NEW.entry_date,
        COUNT(*),
        AVG(sentiment_score),
        MAX(sentiment_score),
        MIN(sentiment_score),
        MAX(sentiment_score) - MIN(sentiment_score),
        json_agg(keyword) -- 키워드 집계 로직
    FROM diaries 
    WHERE user_id = NEW.user_id AND entry_date = NEW.entry_date
    GROUP BY user_id, entry_date
    ON CONFLICT (user_id, date) 
    DO UPDATE SET
        entry_count = EXCLUDED.entry_count,
        avg_sentiment = EXCLUDED.avg_sentiment,
        max_sentiment = EXCLUDED.max_sentiment,
        min_sentiment = EXCLUDED.min_sentiment,
        mood_swing_index = EXCLUDED.mood_swing_index,
        top_keywords = EXCLUDED.top_keywords,
        updated_at = NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER diary_summary_trigger
    AFTER INSERT OR UPDATE OR DELETE ON diaries
    FOR EACH ROW EXECUTE FUNCTION update_daily_summary();
```

## 🌐 API 엔드포인트 확장

| Method | URL                    | 설명                         | 응답                      |
| ------ | ---------------------- | -------------------------- | ----------------------- |
| POST   | /api/entries           | 새 엔트리 저장                   | 생성된 엔트리 + AI 분석 결과        |
| GET    | /api/entries?date=     | 특정 날짜의 모든 엔트리 조회           | 엔트리 배열 (시간순)            |
| GET    | /api/summary?date=     | 특정 날짜의 하루 요약 조회            | DailySummary 객체          |
| GET    | /api/summary?range=7d  | 최근 N일 날짜 카드 리스트            | DailySummary 배열          |
| PATCH  | /api/user/view-mode    | 보기 방식 토글 (compact/split)    | 업데이트된 사용자 설정            |
| GET    | /api/timeline          | 메인 타임라인용 통합 데이터           | 날짜별 카드 정보 + 엔트리 미리보기    |

## 🔒 보안 & 권한

* **RLS 정책**: 모든 새로운 테이블에 사용자별 접근 제어 적용
* **API 인증**: Supabase JWT 토큰 기반 인증
* **데이터 무결성**: 트리거 함수를 통한 집계 데이터 일관성 보장

## 🎨 UI/UX 컴포넌트

### 새로 개발할 컴포넌트
```typescript
// 메인 타임라인 카드
<DailyCard
  date="2025-05-24"
  entryCount={3}
  avgSentiment={0.2}
  moodSwing={0.8}
  topKeywords={["스트레스", "성취감"]}
  onClick={() => navigate(`/detail/${date}`)}
/>

// 감정 스윙 미니 차트
<MoodSwingChart
  data={[
    { time: "09:00", sentiment: -0.3 },
    { time: "15:00", sentiment: 0.1 },
    { time: "21:00", sentiment: 0.5 }
  ]}
  size="small"
/>

// 드릴다운 상세 화면
<DetailScreen>
  <DailyInsightSection summary={dailySummary} />
  <EntryStackSection entries={entries} />
</DetailScreen>
```

## 📊 성공 지표 (KPI)

* **사용성**: D7 Retention of users with `avg_entries_per_day ≥ 2` ≥ 40%
* **참여도**: 일 평균 Detail Screen 클릭률 ≥ 30%
* **성능**: AI 분석 대기 시간 p95 < 3초
* **만족도**: 하루 카드 보기 vs 개별 보기 선호도 조사

## 🗓️ 개발 일정 (상세)

### Sprint 1: 백엔드 기반 구축 (3주)
- [ ] DailySummary 테이블 및 마이그레이션
- [ ] 집계 트리거 함수 개발
- [ ] AI 분석 파이프라인 확장 (감정점수 + 키워드)
- [ ] 새로운 API 엔드포인트 구현

### Sprint 2: 프론트엔드 Core (3주)
- [ ] DailyCard 컴포넌트 개발
- [ ] 메인 타임라인 UI 구현
- [ ] MoodSwingChart 컴포넌트
- [ ] 기본 드릴다운 화면

### Sprint 3: 고도화 & 테스트 (3주)
- [ ] DetailScreen 완성
- [ ] 보기 방식 토글 구현
- [ ] 성능 최적화 (쿼리, 렌더링)
- [ ] E2E 테스트 & QA

## 🚨 위험 요소 & 완화 방안

| 위험 요소                | 완화 방안                                         |
| ------------------- | --------------------------------------------- |
| 복잡한 집계 로직의 성능 이슈    | 인덱스 최적화, 집계 결과 캐싱, 백그라운드 처리                 |
| AI 분석 비용 급증         | 분석 요청 제한, 배치 처리, 비용 모니터링                    |
| 사용자 혼란 (UI 복잡도)     | 단계별 온보딩, 기본값 최적화, 사용자 테스트                  |
| 데이터 마이그레이션 이슈      | 철저한 테스트 환경 검증, 롤백 계획 수립                    |

## 🔄 마이그레이션 계획

1. **Phase 1**: 새 테이블 생성 (기존 데이터 영향 없음)
2. **Phase 2**: 기존 diary 데이터 기반으로 summary 생성
3. **Phase 3**: 트리거 활성화 및 실시간 업데이트
4. **Phase 4**: 프론트엔드 단계별 배포

## 📋 승인 기준 (Acceptance Criteria)

* [ ] QA 계정으로 하루 3회 일기 작성 시, 메인 화면에 1개의 날짜 카드가 표시됨
* [ ] 날짜 카드 클릭 시 3개 엔트리와 종합 인사이트가 Detail Screen에서 확인됨
* [ ] 보기 방식 토글 후 메인 타임라인이 즉시 새 레이아웃으로 렌더링됨
* [ ] AI 분석 실패 시 재시도 로직이 동작하고 사용자에게 적절한 피드백 제공
* [ ] 감정 스윙 그래프가 시간순으로 정확하게 표시됨

## 🔮 향후 확장 (Out-of-Scope)

* 주/월 단위 감정 리포트 PDF 내보내기
* 교차 사용자 비교 (커뮤니티 기능)
* 자가 질문 템플릿 커스터마이징
* 음성 일기 입력 지원
* 사진/이미지 첨부 기능

---

**이 PRD는 MVP 완료 후 v2.0 개발 시작 시점에 재검토 및 업데이트될 예정입니다.** 