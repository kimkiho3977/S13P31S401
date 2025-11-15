// src/components/admin/AdminProtectedRoute.tsx
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { adminApi } from '@/api/admin/auth';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      const accessToken = localStorage.getItem('adminAccessToken');
      const refreshToken = localStorage.getItem('adminRefreshToken');

      // 토큰이 없으면 로그인 페이지로
      if (!accessToken || !refreshToken) {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        // refresh API로 토큰 검증 및 갱신
        const response = await adminApi.refresh({ refreshToken });

        // 새로운 토큰 저장
        localStorage.setItem('adminAccessToken', response.accessToken);
        localStorage.setItem('adminRefreshToken', response.refreshToken);

        setIsAuthenticated(true);
      } catch (error) {
        // 토큰 갱신 실패 시 로그아웃 처리
        console.error('Token verification failed:', error);
        localStorage.removeItem('adminAccessToken');
        localStorage.removeItem('adminRefreshToken');
        localStorage.removeItem('adminName');
        localStorage.removeItem('adminId');
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    verifyToken();
  }, []);

  // 로딩 중
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">인증 확인 중...</p>
        </div>
      </div>
    );
  }

  // 인증 실패 시 로그인 페이지로 리다이렉트
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // 인증 성공 시 자식 컴포넌트 렌더링
  return <>{children}</>;
};

export default AdminProtectedRoute;
