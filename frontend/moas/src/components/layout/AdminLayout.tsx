// src/components/layout/AdminLayout.tsx
import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  UserCog,
  FileSignature,
  Wallet,
  ChartAreaIcon,
  MessageCircle,
  Settings,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import favicon from '@/assets/favicon.png';
import { adminApi } from '@/api/admin/auth';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { icon: LayoutGrid, label: '대시보드', path: '/admin/dashboard' },
    { icon: UserCog, label: '사용자 관리', path: '/admin/users' },
    { icon: FileSignature, label: '계약 관리', path: '/admin/contract' },
    { icon: Wallet, label: '정산 관리', path: '/admin/settlement' },
    { icon: ChartAreaIcon, label: '분석', path: '/admin/analytics' },
    { icon: MessageCircle, label: '이용문의', path: '/admin/inquiry' },
    { icon: Settings, label: '설정', path: '/admin/settings' },
  ];

  const handleLogout = async () => {
    if (isLoggingOut) return;

    const confirmLogout = window.confirm('로그아웃 하시겠습니까?');
    if (!confirmLogout) return;

    setIsLoggingOut(true);

    try {
      const accessToken = localStorage.getItem('adminAccessToken');
      const refreshToken = localStorage.getItem('adminRefreshToken');

      if (accessToken && refreshToken) {
        // 로그아웃 API 호출
        await adminApi.logout({ refreshToken }, accessToken);
      }
    } catch (error) {
      console.error('Logout API failed:', error);
      // API 실패해도 로컬 스토리지는 정리
    } finally {
      // 로컬 스토리지에서 토큰 제거
      localStorage.removeItem('adminAccessToken');
      localStorage.removeItem('adminRefreshToken');
      localStorage.removeItem('adminName');
      localStorage.removeItem('adminId');

      setIsLoggingOut(false);
      navigate('/admin/login');
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-pretendard">
      {/* 사이드바 */}
      <aside className="w-64 bg-white shadow-lg flex flex-col">
        {/* 로고 */}
        <div className="h-16 flex items-center gap-4 px-6 border-b border-gray-200">
          <img src={favicon} alt="MOAS logo" className="w-8 h-8 object-contain" />
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">관리자 시스템</h1>
        </div>

        {/* 메뉴 */}
        <nav className="flex-1 overflow-y-auto py-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-6 py-3 text-left transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50',
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 관리자 정보 & 로그아웃 */}
        <div className="border-t border-gray-200">
          {/* 관리자 정보 */}
          <div className="px-6 py-4">
            <p className="text-sm text-gray-600">관리자</p>
            <p className="font-medium text-gray-800">
              {localStorage.getItem('adminName') || '관리자'}
            </p>
          </div>

          {/* 로그아웃 버튼 */}
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="w-full flex items-center gap-3 px-6 py-3 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed justify-end"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">{isLoggingOut ? '로그아웃 중...' : '로그아웃'}</span>
          </button>
        </div>
      </aside>

      {/* 메인 컨텐츠 */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
