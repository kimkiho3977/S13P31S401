// src/components/layout/AdminLayout.tsx
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  UserCog,
  ClipboardList,
  FileSignature,
  Briefcase,
  Wallet,
  ChartAreaIcon,
  MessageCircle,
  Settings,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import favicon from '@/assets/favicon.png'; // ✅ favicon 이미지 임포트 (경로는 실제 위치에 맞게 조정)

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutGrid, label: '대시보드', path: '/admin/dashboard' },
    { icon: UserCog, label: '사용자 관리', path: '/admin/users' },
    // { icon: ClipboardList, label: '프로젝트 공고 관리', path: '/admin/project-post' },
    { icon: FileSignature, label: '계약 관리', path: '/admin/contract' },
    // { icon: Briefcase, label: '포트폴리오 관리', path: '/admin/portfolio' },
    { icon: Wallet, label: '정산 관리', path: '/admin/settlement' },
    { icon: ChartAreaIcon, label: '분석', path: '/admin/analytics' },
    { icon: MessageCircle, label: '이용문의', path: '/admin/inquiry' },
    { icon: Settings, label: '설정', path: '/admin/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen bg-gray-100 font-pretendard">
      {/* 사이드바 */}
      <aside className="w-72 bg-white shadow-lg flex flex-col">
        {/* 로고 */}
        <div className="h-16 flex items-center gap-4 px-6 ">
          <img src={favicon} alt="MOAS logo" className="w-8 h-8 object-contain" />
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">MOAS 관리자</h1>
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

        {/* 로그아웃 */}
        <div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-6 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">로그아웃</span>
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
