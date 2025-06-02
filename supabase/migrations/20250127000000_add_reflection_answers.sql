-- 성찰 질문 답변 저장을 위한 테이블 추가
-- Task 8: 열린 질문 기능 구현
-- Difficulty: Mid
-- Learning Keywords: Database Migration, JSONB, Foreign Key Constraints

-- 성찰 질문 답변 테이블
CREATE TABLE reflection_answers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ai_analysis_id UUID REFERENCES ai_analyses(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    question_index INTEGER NOT NULL, -- 질문의 순서 (0부터 시작)
    question_text TEXT NOT NULL, -- 질문 내용
    answer_text TEXT, -- 사용자 답변 (NULL 가능 - 아직 답변하지 않은 경우)
    category TEXT NOT NULL DEFAULT 'understanding', -- 질문 카테고리 (growth, understanding, future, gratitude)
    is_answered BOOLEAN DEFAULT FALSE, -- 답변 완료 여부
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE(ai_analysis_id, question_index) -- 같은 분석 결과의 같은 질문 순서는 유일
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX idx_reflection_answers_ai_analysis_id ON reflection_answers(ai_analysis_id);
CREATE INDEX idx_reflection_answers_user_id ON reflection_answers(user_id);
CREATE INDEX idx_reflection_answers_is_answered ON reflection_answers(is_answered);

-- Row Level Security (RLS) 활성화
ALTER TABLE reflection_answers ENABLE ROW LEVEL SECURITY;

-- RLS 정책 생성
CREATE POLICY "Users can view own reflection answers" ON reflection_answers
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reflection answers" ON reflection_answers
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reflection answers" ON reflection_answers
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reflection answers" ON reflection_answers
    FOR DELETE USING (auth.uid() = user_id);

-- updated_at 자동 업데이트 트리거
CREATE TRIGGER update_reflection_answers_updated_at
    BEFORE UPDATE ON reflection_answers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 