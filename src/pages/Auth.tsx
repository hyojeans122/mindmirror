import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle, CheckCircle, XCircle, Shield, Mail, Lock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { signUp, signIn, signInWithGoogle } from "@/services/auth";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import { validatePasswordStrength, type PasswordStrengthResult } from "@/utils/security";

// MindMirror 스타일 인증 페이지 - 실제 Supabase Auth를 사용한 회원가입/로그인
// 보안 강화: 비밀번호 강도 검증 UI 추가
// Difficulty: Mid
// Learning Keywords: React Router, 폼 처리, 인증 UI/UX, 에러 핸들링, 비밀번호 보안, MindMirror Design

const Auth = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrengthResult | null>(null);
  const [showEmailVerification, setShowEmailVerification] = useState(false); // 이메일 인증 메시지 표시 상태

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading } = useAuth();

  // 세션 만료 알림 처리
  useEffect(() => {
    const sessionExpired = searchParams.get('session_expired');
    if (sessionExpired === 'true') {
      toast({
        title: "세션 만료",
        description: "보안을 위해 자동으로 로그아웃되었습니다. 다시 로그인해주세요.",
        variant: "destructive",
        duration: 5000,
      });
      
      // URL에서 파라미터 제거
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, [searchParams, toast]);

  // 비밀번호 변경 시 강도 검증 (회원가입 모드에서만)
  useEffect(() => {
    if (isSignUp && password) {
      const strength = validatePasswordStrength(password);
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(null);
    }
  }, [password, isSignUp]);

  // 이미 로그인된 상태라면 홈으로 리디렉션 (loading 완료 후에만)
  useEffect(() => {
    if (!loading && user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      if (isSignUp) {
        // 회원가입 시 이름 검증
        if (!fullName.trim()) {
          setError("이름을 입력해주세요.");
          setIsLoading(false);
          return;
        }
        
        // 비밀번호 일치 검증
        if (password !== confirmPassword) {
          setError("비밀번호가 일치하지 않습니다.");
          setIsLoading(false);
          return;
        }
        
        // 비밀번호 강도 검증
        if (passwordStrength && !passwordStrength.isValid) {
          setError("비밀번호가 보안 요구사항을 충족하지 않습니다.");
          setIsLoading(false);
          return;
        }
        
        // 회원가입
        const { user: newUser } = await signUp({
          email,
          password,
          fullName: fullName.trim(),
        });

        if (newUser) {
          // 이메일 인증 메시지 표시
          setShowEmailVerification(true);
          
          // 성공 토스트 메시지
          toast({
            title: "회원가입 완료",
            description: "이메일로 인증 메일이 발송되었습니다. 메일함을 확인해주세요.",
            variant: "default",
          });
          
          // 즉시 로그인 모드로 전환
          setIsSignUp(false);
          setPassword("");
          setConfirmPassword("");
          setFullName("");
          setError("");
        }
      } else {
        // 로그인
        const { user: loggedInUser, session } = await signIn({
          email,
          password,
        });

        if (loggedInUser && session) {
          // AuthContext가 상태를 업데이트하면 자동으로 리디렉션됨
          // (위의 useEffect에서 user 상태 변경을 감지)
        } else {
          console.warn("⚠️ 로그인 응답이 불완전함:", { user: !!loggedInUser, session: !!session });
        }
      }
    } catch (error: any) {
      console.error("❌ 인증 오류:", error);
      setError(error.message || "오류가 발생했습니다.");
      
      toast({
        title: "오류",
        description: error.message || "오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 구글 로그인 핸들러
  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      toast({
        title: "로그인 실패",
        description: error.message || "구글 로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  // 체험하기 로그인 핸들러 (테스트 계정으로 자동 로그인)
  const handleTestLogin = async () => {
    setIsLoading(true);
    setError("");

    try {
      const { user: loggedInUser, session } = await signIn({
        email: "asd123pz@naver.com",
        password: "l112233",
      });

      if (loggedInUser && session) {
        toast({
          title: "체험 계정 로그인 성공",
          description: "테스트 계정으로 로그인되었습니다. 모든 기능을 체험해보세요!",
          variant: "default",
        });
        // AuthContext가 상태를 업데이트하면 자동으로 리디렉션됨
      }
    } catch (error: any) {
      console.error("❌ 체험 로그인 오류:", error);
      toast({
        title: "체험 로그인 실패",
        description: error.message || "체험 로그인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 비밀번호 강도 표시 컴포넌트
  const PasswordStrengthIndicator = () => {
    if (!passwordStrength || !isSignUp) return null;

    const getScoreColor = (score: number) => {
      if (score < 30) return "text-red-600";
      if (score < 60) return "text-yellow-600";
      if (score < 80) return "text-blue-600";
      return "text-green-600";
    };

    const getScoreText = (score: number) => {
      if (score < 30) return "약함";
      if (score < 60) return "보통";
      if (score < 80) return "강함";
      return "매우 강함";
    };

    return (
      <div className="space-y-2 p-3 bg-mindmirror-secondary/50 rounded-lg border border-mindmirror-border/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield size={16} className={getScoreColor(passwordStrength.score)} />
            <span className="text-sm font-medium text-mindmirror-text">비밀번호 강도</span>
          </div>
          <span className={`text-sm font-bold ${getScoreColor(passwordStrength.score)}`}>
            {getScoreText(passwordStrength.score)} ({passwordStrength.score}/100)
          </span>
        </div>
        
        {/* 진행 바 */}
        <div className="w-full bg-mindmirror-border/30 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              passwordStrength.score < 30 ? 'bg-red-500' :
              passwordStrength.score < 60 ? 'bg-yellow-500' :
              passwordStrength.score < 80 ? 'bg-blue-500' : 'bg-green-500'
            }`}
            style={{ width: `${passwordStrength.score}%` }}
          />
        </div>

        {/* 요구사항 체크리스트 */}
        <div className="space-y-1">
          {Object.entries(passwordStrength.requirements).map(([key, met]) => {
            const labels = {
              minLength: "8자 이상",
              hasUppercase: "대문자 포함 (선택사항)",
              hasLowercase: "소문자 포함", 
              hasNumbers: "숫자 포함",
              hasSpecialChars: "특수문자 포함 (선택사항)",
              noCommonPatterns: "일반적이지 않은 패턴"
            };
            
            return (
              <div key={key} className="flex items-center space-x-2 text-xs">
                {met ? (
                  <CheckCircle size={12} className="text-green-600" />
                ) : (
                  <XCircle size={12} className="text-red-600" />
                )}
                <span className={met ? "text-green-700" : "text-red-700"}>
                  {labels[key as keyof typeof labels]}
                </span>
              </div>
            );
          })}
        </div>

        {/* 피드백 메시지 */}
        {passwordStrength.feedback.length > 0 && (
          <div className="space-y-1">
            {passwordStrength.feedback.map((feedback, index) => (
              <p key={index} className="text-xs text-red-600">
                • {feedback}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Layout maxWidth="md" centerContent>
      <div className="w-full space-y-6">
        {/* 브랜딩 헤더 */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-mindmirror-primary">MindMirror</h1>
          <p className="text-mindmirror-text-light">마음을 들여다보는 시간</p>
        </div>

        {/* 체험하기 섹션 - 상단에 눈에 띄게 배치 */}
        <div className="mindmirror-card bg-gradient-to-r from-mindmirror-primary/5 to-mindmirror-secondary/5 border-mindmirror-primary/20">
          <div className="text-center space-y-4">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-mindmirror-primary">🎯 회원가입 없이 바로 체험하기</h3>
              <p className="text-sm text-mindmirror-text-light">
                테스트 계정으로 로그인해서<br />
                MindMirror의 모든 기능을 체험해보세요<br />
                <span className="text-xs">일기 작성, AI 분석, 감정 트렌드 등 모든 기능 사용 가능</span>
              </p>
            </div>
            
            <Button
              onClick={handleTestLogin}
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-mindmirror-primary to-mindmirror-primary/80 hover:from-mindmirror-primary/90 hover:to-mindmirror-primary/70 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  체험 계정 로그인 중...
                </>
              ) : (
                <>
                  <span className="mr-2">✨</span>
                  지금 바로 체험해보기
                </>
              )}
            </Button>
          </div>
        </div>

        {/* 구분선 */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-mindmirror-border/30" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-4 py-1 text-mindmirror-text-light font-medium rounded-full border border-mindmirror-border/20">
              기존 회원 로그인 진행하기
            </span>
          </div>
        </div>

        {/* 메인 폼 카드 */}
        <div className="mindmirror-card space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold text-mindmirror-text">
              {isSignUp ? "회원가입" : "로그인"}
            </h2>
            <p className="text-mindmirror-text-light">
              {isSignUp ? "계정을 만들어 시작해보세요" : "계정에 로그인하세요"}
            </p>
          </div>

          {error && (
            <div className="flex items-start space-x-3 p-4 text-red-700 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* 이메일 인증 안내 메시지 */}
          {showEmailVerification && (
            <div className="flex items-start space-x-3 p-4 text-green-700 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle size={20} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium leading-relaxed">
                  인증 메일이 발송되었습니다.<br />
                  메일 인증을 완료한 후 로그인해주세요.
                </p>
              </div>
            </div>
          )}

          {/* 구글 로그인 버튼 - 폼 위에 배치 */}
          <div className="space-y-4">
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 font-medium text-gray-700"
              onClick={handleGoogleLogin}
              disabled={isLoading}
            >
              <div className="flex items-center justify-center space-x-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-base">Google로 {isSignUp ? '회원가입' : '로그인'}</span>
              </div>
            </Button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-mindmirror-border/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-3 text-mindmirror-text-light font-medium">
                  또는 이메일로 계속하기
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-mindmirror-text">이름</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mindmirror-text-light w-4 h-4" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="홍길동"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 border-mindmirror-border/50 focus:border-mindmirror-primary"
                    required
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-mindmirror-text">이메일</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mindmirror-text-light w-4 h-4" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 border-mindmirror-border/50 focus:border-mindmirror-primary"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-mindmirror-text">비밀번호</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mindmirror-text-light w-4 h-4" />
                <Input
                  id="password"
                  type="password"
                  placeholder={isSignUp ? "강력한 비밀번호를 입력해주세요" : "비밀번호를 입력해주세요"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 border-mindmirror-border/50 focus:border-mindmirror-primary"
                  required
                  minLength={isSignUp ? 8 : undefined}
                />
              </div>
              
              {/* 비밀번호 강도 표시 */}
              <PasswordStrengthIndicator />
            </div>
            
            {/* 회원가입 시 비밀번호 확인 필드 추가 */}
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-mindmirror-text">비밀번호 확인</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mindmirror-text-light w-4 h-4" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="비밀번호를 다시 입력해주세요"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`pl-10 border-mindmirror-border/50 focus:border-mindmirror-primary ${
                      confirmPassword && password !== confirmPassword 
                        ? 'border-red-500 focus:border-red-500' 
                        : confirmPassword && password === confirmPassword 
                        ? 'border-green-500 focus:border-green-500' 
                        : ''
                    }`}
                    required
                  />
                  {/* 비밀번호 일치 여부 표시 */}
                  {confirmPassword && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {password === confirmPassword ? (
                        <CheckCircle size={16} className="text-green-600" />
                      ) : (
                        <XCircle size={16} className="text-red-600" />
                      )}
                    </div>
                  )}
                </div>
                {/* 비밀번호 일치 상태 메시지 */}
                {confirmPassword && (
                  <p className={`text-xs ${
                    password === confirmPassword ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {password === confirmPassword ? '✓ 비밀번호가 일치합니다' : '✗ 비밀번호가 일치하지 않습니다'}
                  </p>
                )}
              </div>
            )}
            
            <Button
              type="submit"
              className={`w-full mindmirror-btn ${isSignUp ? 'font-bold' : ''}`}
              disabled={isLoading || (isSignUp && (!fullName.trim() || (passwordStrength && !passwordStrength.isValid) || password !== confirmPassword))}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isSignUp ? "가입 중..." : "로그인 중..."}
                </>
              ) : (
                isSignUp ? "회원가입" : "로그인"
              )}
            </Button>
          </form>

          <div className="text-center">
            <button
              type="button"
              className="text-sm text-mindmirror-text-light hover:text-mindmirror-primary transition-colors"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
                setPassword("");
                setConfirmPassword("");
                setFullName("");
                setShowEmailVerification(false); // 모드 전환 시 이메일 인증 메시지 숨김
              }}
              disabled={isLoading}
            >
              {isSignUp ? "계정이 있으신가요? 로그인" : "계정이 없으신가요? 회원가입"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Auth;
