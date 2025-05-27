import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle, CheckCircle, XCircle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { signUp, signIn, signInWithGoogle } from "@/services/auth";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import { testConnection } from "@/utils/debug";
import { validatePasswordStrength, type PasswordStrengthResult } from "@/utils/security";

// 인증 페이지 - 실제 Supabase Auth를 사용한 회원가입/로그인
// 보안 강화: 비밀번호 강도 검증 UI 추가
// Difficulty: Mid
// Learning Keywords: React Router, 폼 처리, 인증 UI/UX, 에러 핸들링, 비밀번호 보안

const Auth = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrengthResult | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading } = useAuth();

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
      console.log("🏠 이미 로그인된 사용자, 홈으로 리디렉션:", user.email);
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
        
        // 비밀번호 강도 검증
        if (passwordStrength && !passwordStrength.isValid) {
          setError("비밀번호가 보안 요구사항을 충족하지 않습니다.");
          setIsLoading(false);
          return;
        }
        
        console.log("🔄 회원가입 시도:", email);
        // 회원가입
        const { user: newUser } = await signUp({
          email,
          password,
          fullName: fullName.trim(),
        });

        if (newUser) {
          console.log("✅ 회원가입 성공:", newUser.email);
          toast({
            title: "회원가입 성공!",
            description: "이메일 확인 후 로그인해주세요.",
          });
          
          // 회원가입 성공 시 로그인 모드로 전환
          setIsSignUp(false);
          setPassword("");
          setFullName("");
        }
      } else {
        console.log("🔄 로그인 시도:", email);
        // 로그인
        const { user: loggedInUser, session } = await signIn({
          email,
          password,
        });

        if (loggedInUser && session) {
          console.log("✅ 로그인 성공:", loggedInUser.email);
          console.log("📝 세션 생성됨:", !!session);
          
          toast({
            title: "로그인 성공!",
            description: "환영합니다.",
          });
          
          // AuthContext가 상태를 업데이트하면 자동으로 리디렉션됨
          // (위의 useEffect에서 user 상태 변경을 감지)
          console.log("🔄 AuthContext 상태 업데이트 대기 중...");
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

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      await signInWithGoogle();
      // OAuth의 경우 리디렉션이 자동으로 처리됨
    } catch (error: any) {
      console.error("구글 로그인 오류:", error);
      setError(error.message || "구글 로그인 중 오류가 발생했습니다.");
      
      toast({
        title: "오류",
        description: error.message || "구글 로그인 중 오류가 발생했습니다.",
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
      <div className="space-y-2 p-3 bg-gray-50 rounded-lg border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield size={16} className={getScoreColor(passwordStrength.score)} />
            <span className="text-sm font-medium">비밀번호 강도</span>
          </div>
          <span className={`text-sm font-bold ${getScoreColor(passwordStrength.score)}`}>
            {getScoreText(passwordStrength.score)} ({passwordStrength.score}/100)
          </span>
        </div>
        
        {/* 진행 바 */}
        <div className="w-full bg-gray-200 rounded-full h-2">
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
              hasUppercase: "대문자 포함",
              hasLowercase: "소문자 포함", 
              hasNumbers: "숫자 포함",
              hasSpecialChars: "특수문자 포함",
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
    <Layout showNavigation={false} className="flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">
              {isSignUp ? "회원가입" : "로그인"}
            </CardTitle>
            <CardDescription>
              {isSignUp ? "새로운 계정을 만들어 하루를 기록하세요" : "기존 계정으로 로그인하세요"}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-start space-x-3 p-4 text-red-700 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="fullName">이름 *</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="홍길동"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={isSignUp ? "강력한 비밀번호를 입력해주세요" : ""}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isSignUp ? 8 : undefined}
                />
                
                {/* 비밀번호 강도 표시 */}
                <PasswordStrengthIndicator />
              </div>
              
              <Button
                type="submit"
                className="w-full bg-mindmirror-blue hover:bg-mindmirror-navy"
                disabled={isLoading || (isSignUp && (!fullName.trim() || (passwordStrength && !passwordStrength.isValid)))}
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
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  또는
                </span>
              </div>
            </div>
            
            <Button
              variant="outline"
              className="w-full relative"
              onClick={handleGoogleSignIn}
              disabled={true}
            >
              <span className="flex items-center justify-center">
                구글로 계속하기
                <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  개발중
                </span>
              </span>
            </Button>
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-3">
            {/* 개발자 디버깅 버튼 - 프로덕션에서는 제거 예정 */}
            {process.env.NODE_ENV === 'development' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => testConnection()}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                🔍 DB 연결 상태 확인 (콘솔 확인)
              </Button>
            )}
            
            <div className="text-center text-sm">
              {isSignUp ? "이미 계정이 있으신가요?" : "계정이 없으신가요?"}{" "}
              <button
                type="button"
                className="underline text-blue-600 hover:text-blue-800"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError("");
                  setPassword("");
                  setFullName("");
                }}
                disabled={isLoading}
              >
                {isSignUp ? "로그인" : "회원가입"}
              </button>
            </div>
          </CardFooter>
        </Card>
    </Layout>
  );
};

export default Auth;
