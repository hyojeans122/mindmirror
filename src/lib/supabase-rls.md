# Supabase Row Level Security (RLS) 설정 가이드

Supabase에서 Row Level Security는 데이터베이스 테이블의 행 단위 접근 제어를 제공합니다. 이 문서는 MindMirror 앱에서 필요한 RLS 정책 설정을 안내합니다.

## RLS 정책이 필요한 테이블

1. `profiles` - 사용자 프로필 정보
2. `diaries` - 사용자의 일기 항목
3. `ai_analyses` - AI 분석 결과

## 설정 방법

Supabase 대시보드에서 다음 SQL 쿼리를 실행하여 각 테이블에 RLS 정책을 설정합니다.

### 1. RLS 활성화

각 테이블에 대해 RLS를 활성화합니다:

```sql
-- 모든 테이블에 RLS 활성화
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE diaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analyses ENABLE ROW LEVEL SECURITY;
```

### 2. profiles 테이블 정책

사용자는 자신의 프로필만 읽고 수정할 수 있어야 합니다:

```sql
-- 사용자가 자신의 프로필만 조회 가능
CREATE POLICY "프로필 조회 정책" ON profiles
    FOR SELECT USING (auth.uid() = id);

-- 사용자가 자신의 프로필만 수정 가능
CREATE POLICY "프로필 수정 정책" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- 사용자가 처음 로그인할 때 프로필 생성 가능
CREATE POLICY "프로필 생성 정책" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);
```

### 3. diaries 테이블 정책

사용자는 자신의 일기만 관리할 수 있어야 합니다:

```sql
-- 사용자가 자신의 일기만 조회 가능
CREATE POLICY "일기 조회 정책" ON diaries
    FOR SELECT USING (auth.uid() = user_id);

-- 사용자가 자신의 일기만 추가 가능
CREATE POLICY "일기 생성 정책" ON diaries
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 사용자가 자신의 일기만 수정 가능
CREATE POLICY "일기 수정 정책" ON diaries
    FOR UPDATE USING (auth.uid() = user_id);

-- 사용자가 자신의 일기만 삭제 가능
CREATE POLICY "일기 삭제 정책" ON diaries
    FOR DELETE USING (auth.uid() = user_id);
```

### 4. ai_analyses 테이블 정책

사용자는 자신의 일기에 대한 AI 분석 결과만 관리할 수 있어야 합니다:

```sql
-- 사용자가 자신의 분석 결과만 조회 가능
CREATE POLICY "분석 결과 조회 정책" ON ai_analyses
    FOR SELECT USING (
      auth.uid() IN (
        SELECT user_id FROM diaries WHERE id = ai_analyses.diary_id
      )
    );

-- 사용자가 자신의 분석 결과만 추가 가능
CREATE POLICY "분석 결과 생성 정책" ON ai_analyses
    FOR INSERT WITH CHECK (
      auth.uid() IN (
        SELECT user_id FROM diaries WHERE id = ai_analyses.diary_id
      )
    );

-- 사용자가 자신의 분석 결과만 수정 가능
CREATE POLICY "분석 결과 수정 정책" ON ai_analyses
    FOR UPDATE USING (
      auth.uid() IN (
        SELECT user_id FROM diaries WHERE id = ai_analyses.diary_id
      )
    );

-- 사용자가 자신의 분석 결과만 삭제 가능
CREATE POLICY "분석 결과 삭제 정책" ON ai_analyses
    FOR DELETE USING (
      auth.uid() IN (
        SELECT user_id FROM diaries WHERE id = ai_analyses.diary_id
      )
    );
```

## GDPR 준수를 위한 추가 설정

1. 사용자 데이터 삭제 요청 처리를 위한 함수:

```sql
-- 사용자 계정 삭제 시 모든 관련 데이터를 삭제하는 함수
CREATE OR REPLACE FUNCTION public.handle_user_deletion()
RETURNS TRIGGER AS $$
BEGIN
  -- 사용자의 일기와 관련 AI 분석 결과 삭제
  DELETE FROM public.ai_analyses
  WHERE diary_id IN (SELECT id FROM public.diaries WHERE user_id = OLD.id);
  
  -- 사용자의 일기 삭제
  DELETE FROM public.diaries WHERE user_id = OLD.id;
  
  -- 사용자 프로필 삭제
  DELETE FROM public.profiles WHERE id = OLD.id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 트리거 생성
CREATE TRIGGER on_user_deletion
BEFORE DELETE ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_user_deletion();
```

이 설정은 사용자가 계정을 삭제할 때 모든 관련 데이터가 자동으로 삭제되도록 합니다. GDPR의 '잊혀질 권리'를 준수하는 데 도움이 됩니다.

## 데이터 보관 정책

GDPR 준수를 위해 데이터 보관 기간을 설정할 수 있습니다:

```sql
-- 180일(약 6개월) 이상 된 비활성 계정의 일기를 익명화하는 함수
CREATE OR REPLACE FUNCTION public.anonymize_old_diaries()
RETURNS void AS $$
BEGIN
  -- 180일 이상 접속하지 않은 사용자의 일기 내용 익명화
  UPDATE public.diaries
  SET content = '이 내용은 개인정보 보호 정책에 따라 익명화되었습니다.'
  WHERE user_id IN (
    SELECT id FROM auth.users
    WHERE last_sign_in_at < NOW() - INTERVAL '180 days'
  )
  AND updated_at < NOW() - INTERVAL '180 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## 주의사항

1. 실제 구현 전에 테스트 환경에서 정책을 검증하세요.
2. 정책 변경 시 기존 데이터에 미치는 영향을 고려하세요.
3. 사용자 삭제 처리는 신중하게 테스트해야 합니다.
4. 프로덕션 환경에서 RLS를 비활성화하지 마세요. 