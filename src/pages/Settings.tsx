import React from 'react';
import Layout from '@/components/Layout';
import NotificationSettings from '@/components/NotificationSettings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings as SettingsIcon, Bell, User, Shield } from 'lucide-react';

const Settings: React.FC = () => {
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
        <div className="space-y-8">
          {/* 알림 설정 */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5 text-mindmirror-navy" />
              <h2 className="text-xl font-semibold text-mindmirror-navy">알림 설정</h2>
            </div>
            <NotificationSettings />
          </section>

          {/* 향후 추가될 설정들 */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <User className="h-5 w-5 text-mindmirror-navy" />
              <h2 className="text-xl font-semibold text-mindmirror-navy">계정 설정</h2>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>프로필 설정</CardTitle>
                <CardDescription>
                  개인 정보 및 프로필 설정을 관리하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500 text-center py-8">
                  곧 추가될 예정입니다...
                </p>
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
        </div>
      </div>
    </Layout>
  );
};

export default Settings; 