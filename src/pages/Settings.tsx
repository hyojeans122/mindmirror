import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import Layout from '@/components/Layout';
import NotificationSettings from '@/components/NotificationSettings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings as SettingsIcon, Bell, User, Shield, LogOut, Mail, Calendar, Edit2, Check, X, Phone } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { signOut, updateProfile } from "@/services/auth";

const Settings: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSigningOut, setIsSigningOut] = useState(false);
  
  // 편집 상태 관리
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  
  // 편집 중인 값들
  const [editedName, setEditedName] = useState("");
  const [editedPhone, setEditedPhone] = useState("");
  
  // 업데이트 로딩 상태
  const [isUpdatingName, setIsUpdatingName] = useState(false);
  const [isUpdatingPhone, setIsUpdatingPhone] = useState(false);

  // 편집 모드 시작 시 현재 값들을 편집 필드에 설정
  useEffect(() => {
    if (isEditingName && profile) {
      setEditedName(profile.full_name || "");
    }
  }, [isEditingName, profile]);

  useEffect(() => {
    if (isEditingPhone && profile) {
      setEditedPhone(profile.phone || "");
    }
  }, [isEditingPhone, profile]);

  // 모바일 CSS 클래스 추가/제거
  useEffect(() => {
    document.body.classList.add('settings-mobile');
    return () => {
      document.body.classList.remove('settings-mobile');
    };
  }, []);

  // 전화번호 유효성 검증 함수 (선택적)
  const validatePhone = (phone: string): boolean => {
    if (!phone.trim()) return true; // 빈 값은 허용
    const phoneRegex = /^01[0-9]-?[0-9]{4}-?[0-9]{4}$/;
    return phoneRegex.test(phone.replace(/[^0-9]/g, ''));
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    
    try {
      await signOut();
      
      toast({
        title: "로그아웃 완료",
        description: "안전하게 로그아웃되었습니다.",
      });
      
      navigate("/");
    } catch (error: any) {
      console.error("로그아웃 오류:", error);
      
      toast({
        title: "오류",
        description: error.message || "로그아웃 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  // 이름 편집 관련 함수들
  const handleNameEdit = () => {
    setIsEditingName(true);
  };

  const handleNameCancel = () => {
    setIsEditingName(false);
    setEditedName("");
  };

  const handleNameSave = async () => {
    if (!editedName.trim()) {
      toast({
        title: "오류",
        description: "이름을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (editedName.trim().length < 2) {
      toast({
        title: "오류",
        description: "이름은 2자 이상 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setIsUpdatingName(true);
    
    try {
      await updateProfile({
        full_name: editedName.trim(),
      });

      // 프로필 정보 새로고침
      await refreshProfile();
      
      toast({
        title: "이름 변경 완료",
        description: "이름이 성공적으로 변경되었습니다.",
      });
      
      setIsEditingName(false);
    } catch (error: any) {
      console.error("이름 변경 오류:", error);
      
      toast({
        title: "오류",
        description: error.message || "이름 변경 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingName(false);
    }
  };

  // 전화번호 편집 관련 함수들
  const handlePhoneEdit = () => {
    setIsEditingPhone(true);
  };

  const handlePhoneCancel = () => {
    setIsEditingPhone(false);
    setEditedPhone("");
  };

  const handlePhoneSave = async () => {
    if (editedPhone.trim() && !validatePhone(editedPhone.trim())) {
      toast({
        title: "오류",
        description: "올바른 전화번호 형식을 입력해주세요. (예: 010-1234-5678)",
        variant: "destructive",
      });
      return;
    }

    setIsUpdatingPhone(true);
    
    try {
      await updateProfile({
        phone: editedPhone.trim() || null,
      });

      // 프로필 정보 새로고침
      await refreshProfile();
      
      toast({
        title: "전화번호 변경 완료",
        description: "전화번호가 성공적으로 변경되었습니다.",
      });
      
      setIsEditingPhone(false);
    } catch (error: any) {
      console.error("전화번호 변경 오류:", error);
      
      toast({
        title: "오류",
        description: error.message || "전화번호 변경 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsUpdatingPhone(false);
    }
  };

  // 비회원용 빈 상태 컴포넌트
  const GuestEmptyState = () => (
    <div className="text-center py-12">
      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-blue-100 rounded-full flex items-center justify-center">
        <SettingsIcon className="h-10 w-10 text-gray-400" />
      </div>
      <h3 className="text-2xl font-semibold text-gray-700 mb-4">설정 페이지</h3>
      <p className="text-gray-500 mb-6">
        로그인하면 개인화된 설정을<br />
        관리할 수 있습니다
      </p>
      <Button 
        onClick={() => window.location.href = '/auth'}
        className="bg-mindmirror-navy hover:bg-mindmirror-navy/90"
      >
        로그인하러 가기
      </Button>
    </div>
  );

  return (
    <Layout maxWidth="lg">
      <div className="space-y-6">
        {/* 페이지 헤더 */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-mindmirror-navy mb-2">설정</h1>
          <p className="text-gray-600">
            개인화된 일기 작성 환경을 설정하세요
          </p>
        </div>

        {/* 설정 섹션들 */}
        {!user ? (
          <Card>
            <CardContent className="pt-6">
              <GuestEmptyState />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* 알림 설정 */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="h-5 w-5 text-mindmirror-navy" />
                <h2 className="text-xl font-semibold text-mindmirror-navy">알림 설정</h2>
              </div>
              <NotificationSettings />
            </section>

            {/* 내 정보 섹션 */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <User className="h-5 w-5 text-mindmirror-navy" />
                <h2 className="text-xl font-semibold text-mindmirror-navy">내 정보</h2>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>프로필 관리</CardTitle>
                  <CardDescription>
                    등록된 계정 정보를 확인하고 수정하실 수 있습니다.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 이메일 (읽기 전용) */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <Mail className="h-4 w-4" />
                        이메일
                      </div>
                      <p className="text-sm bg-gray-50 p-2 rounded border">
                        {user?.email}
                      </p>
                    </div>
                    
                    {/* 이름 편집 */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <User className="h-4 w-4" />
                        이름
                      </div>
                      {isEditingName ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={editedName}
                            onChange={(e) => setEditedName(e.target.value)}
                            placeholder="이름을 입력하세요"
                            className="text-sm"
                            disabled={isUpdatingName}
                          />
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              onClick={handleNameSave}
                              disabled={isUpdatingName || !editedName.trim()}
                              className="px-2 h-8"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleNameCancel}
                              disabled={isUpdatingName}
                              className="px-2 h-8"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between bg-gray-50 p-2 rounded border">
                          <span className="text-sm">
                            {profile?.full_name || "설정되지 않음"}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleNameEdit}
                            className="p-1 h-6 w-6"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {/* 전화번호 편집 (선택적) */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <Phone className="h-4 w-4" />
                        전화번호 <span className="text-xs text-gray-400">(선택사항)</span>
                      </div>
                      {isEditingPhone ? (
                        <div className="flex items-center gap-2">
                          <Input
                            value={editedPhone}
                            onChange={(e) => setEditedPhone(e.target.value)}
                            placeholder="010-1234-5678 (선택사항)"
                            className="text-sm"
                            disabled={isUpdatingPhone}
                          />
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              onClick={handlePhoneSave}
                              disabled={isUpdatingPhone}
                              className="px-2 h-8"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handlePhoneCancel}
                              disabled={isUpdatingPhone}
                              className="px-2 h-8"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between bg-gray-50 p-2 rounded border">
                          <span className="text-sm">
                            {profile?.phone || "설정되지 않음"}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handlePhoneEdit}
                            className="p-1 h-6 w-6"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {/* 가입일 (읽기 전용) */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <Calendar className="h-4 w-4" />
                        가입일
                      </div>
                      <p className="text-sm bg-gray-50 p-2 rounded border">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString('ko-KR') : "알 수 없음"}
                      </p>
                    </div>
                    
                    {/* 계정 상태 (읽기 전용) */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                        <SettingsIcon className="h-4 w-4" />
                        계정 상태
                      </div>
                      <p className="text-sm bg-gray-50 p-2 rounded border">
                        {user?.email_confirmed_at ? (
                          <span className="text-green-600">✅ 이메일 인증 완료</span>
                        ) : (
                          <span className="text-orange-600">⏳ 이메일 인증 대기</span>
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 계정 관리 섹션 */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <LogOut className="h-5 w-5 text-mindmirror-navy" />
                <h2 className="text-xl font-semibold text-mindmirror-navy">계정 관리</h2>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>계정 작업</CardTitle>
                  <CardDescription>
                    계정에서 안전하게 로그아웃하거나 일기를 확인하실 수 있습니다.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      variant="destructive"
                      className="flex items-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      {isSigningOut ? "로그아웃 중..." : "로그아웃"}
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => navigate("/calendar")}
                      className="flex items-center gap-2"
                    >
                      <Calendar className="h-4 w-4" />
                      내 일기 보기
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-mindmirror-navy" />
                <h2 className="text-xl font-semibold text-mindmirror-navy">개인정보 보호</h2>
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>데이터 관리</CardTitle>
                  <CardDescription>
                    개인 데이터 및 개인정보 보호 설정을 관리하세요
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500 text-center py-8">
                    곧 추가될 예정입니다...
                  </p>
                </CardContent>
              </Card>
            </section>
            
            {/* 추가 정보 */}
            <div className="text-center text-sm text-gray-500">
              <p>계정과 관련된 문의사항이 있으시면 support@soulscript.com으로 연락해주세요.</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Settings; 