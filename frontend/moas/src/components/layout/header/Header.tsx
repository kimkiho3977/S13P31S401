// Header.tsx
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import logoImage from '@/assets/header/logo.png';
import { HeaderProfile } from './HeaderProfile';
import { HeaderIcon } from './HeaderIcon';
import { useState } from 'react';

export function Header() {
  // TODO: API 연동 시 실제 인증 상태로 교체
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 임시 로그인 처리 (API 연동 전)
  const handleLogin = () => {
    setIsLoggedIn(true);
    // TODO: 실제 로그인 API 호출로 교체
    // try {
    //   const response = await loginApi(credentials);
    //   setIsLoggedIn(true);
    // } catch (error) {
    //   console.error('Login failed:', error);
    // }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-b-gray-300">
      <div className="mx-auto w-[80%]">
        <div className="flex h-20 items-center justify-between">
          {/* 왼쪽: 로고 + 검색바 그룹 */}
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center">
              <img src={logoImage} alt="Moas Logo" className="h-7 w-auto" />
            </a>

            {/* 검색바 */}
            <div className="relative w-72">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="찾고있는 프로젝트가 있으신가요?"
                className="pl-10 placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* 오른쪽: 네비게이션 + 로그인/회원가입 or 프로필 */}
          <div className="flex items-center gap-8">
            {/* 네비게이션 */}
            <nav className="flex gap-6">
              <a href="/my-project" className="hover:text-primary font-semibold text-sm">
                프로젝트 찾기
              </a>
              {/* 로그인된 경우에만 '내 프로젝트' 표시 */}
              {isLoggedIn && (
                <a href="/my-project" className="hover:text-primary font-semibold text-sm">
                  내 프로젝트
                </a>
              )}
              <a href="/help" className="hover:text-primary font-semibold text-sm">
                이용방법
              </a>
            </nav>

            {/* 로그인 여부에 따라 다른 UI 표시 */}
            {isLoggedIn ? (
              // 로그인된 경우: 아이콘 + 프로필
              <div className="flex items-center gap-4">
                <HeaderIcon />
                <HeaderProfile />
              </div>
            ) : (
              // 로그인 안된 경우: 로그인/회원가입 버튼
              <nav className="flex gap-6 items-center text-sm">
                <button onClick={handleLogin} className="hover:text-primary">
                  로그인
                </button>
                <a
                  href="/sign-up"
                  className="bg-moas-main text-white px-3 py-2 rounded-md hover:opacity-90 transition-opacity"
                >
                  회원가입
                </a>
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
