// src/components/layout/Header.tsx
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import logoImage from '@/assets/header/logo.png';
import { HeaderProfile } from './HeaderProfile';
import { HeaderIcon } from './HeaderIcon';
import { ProfileModal } from './ProfileModal';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWeb3AuthConnect, useWeb3AuthDisconnect, useWeb3AuthUser } from '@web3auth/modal/react';
import web3authLogo from '@/assets/web3auth.png';
import { useAuth } from '@/hooks/useAuth';

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const location = useLocation();

  // Web3Auth hooks
  const { connect, isConnected } = useWeb3AuthConnect();
  const { disconnect } = useWeb3AuthDisconnect();
  const { getUserInfo } = useWeb3AuthUser();

  // Auth hook
  const { handleWeb3AuthLogin, handleLogout, isAuthenticated } = useAuth();

  // 프로젝트 찾기 페이지에서는 검색바 숨김
  const hideSearchBar = location.pathname === '/project-post';

  // 로그인 버튼 클릭 (임시 로그인)
  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  // Web3Auth 로그인 버튼 클릭
  const handleSignUp = async () => {
    await connect();
  };

  // 로그아웃
  const handleLogoutClick = async () => {
    setIsLoggedIn(false);
    if (isConnected) {
      await disconnect();
    }
    handleLogout();
  };

  // 현재 경로와 일치하는지 확인
  const isActive = (path: string) => location.pathname === path;

  // 로그인 상태 통합
  const userLoggedIn = isLoggedIn || isConnected || isAuthenticated;

  // Web3Auth 로그인 후 자동으로 백엔드 로그인 처리
  useEffect(() => {
    if (isConnected) {
      getUserInfo()
        .then(async (info) => {
          console.log('📱 Web3Auth 사용자 정보:', info);

          // idToken이 있으면 백엔드 로그인 시도
          if (info?.idToken) {
            const result = await handleWeb3AuthLogin(info.idToken);

            if (result.success) {
              console.log('🎉 전체 로그인 프로세스 완료!');
              console.log('- Access Token 저장 완료');
              console.log('- 멤버 정보 저장 완료');
            }
          }
        })
        .catch((err) => {
          console.error('❌ 로그인 프로세스 실패:', err);
        });
    }
  }, [isConnected, getUserInfo]);

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b-0 font-pretendard">
      <div className="mx-auto w-[80%]">
        <div className="flex h-20 items-center justify-between">
          {/* 왼쪽: 로고 + 검색바 그룹 */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center">
              <img src={logoImage} alt="Moas Logo" className="h-7 w-auto" />
            </Link>

            {/* 검색바 - 프로젝트 찾기 페이지에서는 숨김 */}
            {!hideSearchBar && (
              <div className="relative w-72">
                <Search className="absolute left-3 top-[8px] h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="찾고있는 프로젝트가 있으신가요?"
                  className="pl-10 placeholder:text-gray-400 font-medium"
                />
              </div>
            )}
          </div>

          {/* 오른쪽: 네비게이션 + 로그인/회원가입 or 프로필 */}
          <div className="flex items-center gap-8">
            {/* 네비게이션 */}
            <nav className="flex gap-6 text-base font-medium">
              <Link
                to="/project-post"
                className={`hover:text-main transition-colors ${
                  isActive('/project-post') ? 'text-moas-main' : ''
                }`}
              >
                프로젝트 찾기
              </Link>
              {userLoggedIn && (
                <Link
                  to="/my-project"
                  className={`hover:text-main transition-colors ${
                    isActive('/my-project') ? 'text-moas-main' : ''
                  }`}
                >
                  내 프로젝트
                </Link>
              )}
              <Link
                to="/help"
                className={`hover:text-moas-main transition-colors ${
                  isActive('/help') ? 'text-moas-main' : ''
                }`}
              >
                이용안내
              </Link>
            </nav>

            {/* 로그인 여부에 따라 다른 UI 표시 */}
            {userLoggedIn ? (
              <div className="flex items-center gap-6">
                <HeaderIcon />
                <div className="relative">
                  <div onClick={() => setIsProfileModalOpen(!isProfileModalOpen)}>
                    <HeaderProfile />
                  </div>
                  <ProfileModal
                    isOpen={isProfileModalOpen}
                    onClose={() => setIsProfileModalOpen(false)}
                    onLogout={handleLogoutClick}
                  />
                </div>
              </div>
            ) : (
              <nav className="flex gap-6 items-center text-base font-medium">
                <button onClick={handleLogin} className="hover:text-primary">
                  임시로그인
                </button>
                <button
                  onClick={handleSignUp}
                  className="bg-moas-main pl-2 pr-2 py-3 flex items-center justify-center gap-1 rounded-md hover:opacity-90 transition-opacity"
                >
                  <img src={web3authLogo} alt="Web3Auth Logo" className="h-3 w-auto" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
