import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

// 개인정보 처리방침 페이지 컴포넌트
// Difficulty: Easy
// Learning Keywords: React, TypeScript, 개인정보처리방침, GDPR
export default function Privacy() {
  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="mb-8">
        <Link to="/">
          <Button variant="outline" size="sm">
            &larr; 홈으로 돌아가기
          </Button>
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-6">개인정보 처리방침</h1>
      
      <div className="space-y-6 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold mb-3">1. 개인정보 수집 항목</h2>
          <p>MindMirror는 다음과 같은 개인정보를 수집합니다:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>이메일 주소 (회원가입 및 로그인용)</li>
            <li>사용자가 작성한 일기 내용</li>
            <li>AI 분석 결과 (감정 분석, 요약, 성찰 질문 등)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. 개인정보 수집 목적</h2>
          <p>수집된 개인정보는 다음 목적으로만 사용됩니다:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>서비스 제공 및 계정 관리</li>
            <li>일기 저장 및 AI 분석 서비스 제공</li>
            <li>서비스 개선 및 새로운 기능 개발 (익명화된 데이터 사용)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. 개인정보 보관 기간</h2>
          <p>
            사용자의 개인정보는 서비스 이용 기간 동안 보관되며, 계정 삭제 시 함께 삭제됩니다. 
            단, 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. 제3자 정보 제공</h2>
          <p>
            MindMirror는 사용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다.
            단, 다음의 경우 예외적으로 제공될 수 있습니다:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>법적 요구가 있는 경우</li>
            <li>서비스 제공을 위해 필요한 업무 처리 업체 (AI 분석 서비스 등)</li>
          </ul>
          <p className="mt-2">
            현재 MindMirror는 다음의 제3자 서비스를 이용합니다:
          </p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>Supabase: 사용자 인증 및 데이터 저장</li>
            <li>OpenAI: 일기 내용 분석 및 인사이트 생성</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. 사용자 권리</h2>
          <p>GDPR 및 개인정보보호법에 따라 사용자는 다음과 같은 권리를 가집니다:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>개인정보 열람권</li>
            <li>개인정보 정정 및 삭제권</li>
            <li>개인정보 처리 제한권</li>
            <li>개인정보 이동권</li>
            <li>처리 거부권</li>
          </ul>
          <p className="mt-2">
            위 권리 행사는 이메일(support@mindmirror.app)을 통해 요청하실 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. 개인정보 보호 조치</h2>
          <p>MindMirror는 사용자의 개인정보를 보호하기 위해 다음과 같은 조치를 취하고 있습니다:</p>
          <ul className="list-disc pl-6 mt-2 space-y-1">
            <li>데이터 암호화 저장 및 전송</li>
            <li>Supabase의 Row Level Security(RLS) 적용</li>
            <li>정기적인 보안 점검 및 업데이트</li>
            <li>접근 권한 제한 및 관리</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. 쿠키 정책</h2>
          <p>
            MindMirror는 사용자 인증 및 세션 관리를 위해 필수 쿠키를 사용합니다. 
            이러한 쿠키는 서비스 이용에 필수적이며, 브라우저 설정을 통해 쿠키 사용을 
            제한할 수 있으나 일부 서비스 이용이 제한될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">8. 개인정보 처리방침 변경</h2>
          <p>
            본 개인정보 처리방침은 법률 또는 서비스 변경에 따라 업데이트될 수 있습니다. 
            변경 시 웹사이트를 통해 공지하며, 중요한 변경사항이 있을 경우 이메일로 
            별도 안내해 드립니다.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">9. 문의처</h2>
          <p>
            개인정보 보호 관련 문의사항은 다음 연락처로 문의해 주시기 바랍니다:
          </p>
          <div className="mt-2">
            <p>이메일: support@mindmirror.app</p>
            <p>개인정보 보호책임자: 김민준</p>
          </div>
        </section>

        <div className="text-sm text-gray-500 mt-8">
          <p>최종 업데이트: 2024년 7월 25일</p>
        </div>
      </div>
    </div>
  );
} 