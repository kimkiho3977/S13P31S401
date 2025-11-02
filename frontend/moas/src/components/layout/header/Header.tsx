// src/components/layout/Header.tsx
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import logoImage from '@/assets/header/logo.png';
import { HeaderProfile } from './HeaderProfile';
import { HeaderIcon } from './HeaderIcon';
import { ProfileModal } from './ProfileModal';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const location = useLocation();

  // 프로젝트 찾기 페이지에서는 검색바 숨김
  const hideSearchBar = location.pathname === '/project-post';

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  // 현재 경로와 일치하는지 확인하는 함수
  const isActive = (path: string) => location.pathname === path;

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
              {isLoggedIn && (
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
                className={`hover:text-primary transition-colors ${
                  isActive('/help') ? 'text-moas-primary' : ''
                }`}
              >
                이용방법
              </Link>
            </nav>

            {/* 로그인 여부에 따라 다른 UI 표시 */}
            {isLoggedIn ? (
              <div className="flex items-center gap-6">
                <HeaderIcon />
                <div className="relative">
                  <div onClick={() => setIsProfileModalOpen(!isProfileModalOpen)}>
                    <HeaderProfile />
                  </div>
                  <ProfileModal
                    isOpen={isProfileModalOpen}
                    onClose={() => setIsProfileModalOpen(false)}
                    onLogout={handleLogout}
                  />
                </div>
              </div>
            ) : (
              <nav className="flex gap-6 items-center text-base font-medium">
                <button onClick={handleLogin} className="hover:text-primary">
                  로그인
                </button>
                <Link
                  to="/sign-up"
                  className="bg-moas-main px-3 py-2 rounded-md hover:opacity-90 transition-opacity"
                >
                  회원가입
                </Link>
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
