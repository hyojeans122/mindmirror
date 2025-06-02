#!/bin/bash
# MVP 품질 체크 스크립트
# 핵심 로직 커버리지와 테스트 실행 시간을 모니터링
# Difficulty: Easy
# Learning Keywords: Bash 스크립트, 테스트 커버리지, 품질 관리

echo "🧪 MVP 품질 체크 시작..."

# 1. 기본 테스트 실행
echo "📋 기본 테스트 실행 중..."
npm run test
if [ $? -ne 0 ]; then
  echo "❌ 테스트 실패가 있습니다"
  exit 1
fi

# 2. 커버리지 확인
echo "📊 커버리지 확인 중..."
npm run test:coverage > /dev/null 2>&1

# 3. 핵심 로직 커버리지 확인 (auth, payment, api 디렉토리)
echo "🔍 핵심 로직 커버리지 확인 중..."
CORE_TEST_RESULT=$(npm run test:coverage:core 2>&1)
CORE_TEST_EXIT_CODE=$?

if [ $CORE_TEST_EXIT_CODE -ne 0 ]; then
  echo "❌ 핵심 로직 커버리지 부족 (목표: 90%)"
  echo "$CORE_TEST_RESULT"
  exit 1
fi

# 4. 테스트 실행 시간 체크
echo "⏱️  테스트 실행 시간 확인 중..."
TEST_TIME_OUTPUT=$(npm run test:unit 2>&1)
TEST_TIME_EXIT_CODE=$?

if [ $TEST_TIME_EXIT_CODE -ne 0 ]; then
  echo "❌ 단위 테스트 실행 실패"
  echo "$TEST_TIME_OUTPUT"
  exit 1
fi

# 실행 시간 추출 (Jest 출력에서 시간 정보 파싱)
TEST_TIME=$(echo "$TEST_TIME_OUTPUT" | grep -o 'Time:.*s' | grep -o '[0-9]*\.[0-9]*' | head -1)

if [ ! -z "$TEST_TIME" ]; then
  # bc가 없는 환경을 고려하여 간단한 비교
  if (( $(echo "$TEST_TIME > 5" | bc -l 2>/dev/null || echo "0") )); then
    echo "⚠️  단위 테스트 실행 시간 초과: ${TEST_TIME}초 (목표: 5초 이하)"
  else
    echo "✅ 테스트 실행 시간 양호: ${TEST_TIME}초"
  fi
else
  echo "ℹ️  테스트 실행 시간을 측정할 수 없습니다"
fi

# 5. __tests__ 디렉토리 존재 확인
if [ -d "src/__tests__" ]; then
  TEST_FILES_COUNT=$(find src/__tests__ -name "*.test.ts" -o -name "*.test.tsx" | wc -l)
  echo "📁 테스트 파일 개수: ${TEST_FILES_COUNT}개"
else
  echo "⚠️  __tests__ 디렉토리가 없습니다. 테스트 파일을 생성해주세요."
fi

echo "✅ MVP 품질 체크 완료!"
echo ""
echo "🎯 다음 단계:"
echo "   - Level 1 코드 (인증, 결제, API)는 반드시 테스트 작성"
echo "   - 핵심 로직 커버리지 90% 이상 유지"
echo "   - 테스트 실행 시간 5초 이하 유지"
echo "   - 매일 이 스크립트 실행하여 품질 확인" 