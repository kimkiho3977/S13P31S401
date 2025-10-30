import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-b-gray-300">
      <div className="mx-auto w-[80%]">
        <div className="flex h-20 items-center justify-between">
          {/* 왼쪽: 로고 + 검색바 그룹 */}
          <div className="flex items-center gap-6">
            <a href="/" className="flex items-center">
              <img src="/src/assets/header/logo.png" alt="Moas Logo" className="h-7 w-auto" />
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

          {/* 오른쪽: 네비게이션 + 로그인/회원가입 */}
          <div className="flex items-center gap-8">
            {/* 네비게이션 */}
            <nav className="flex gap-6">
              <a href="/my-project" className="hover:text-primary font-semibold text-sm">
                프로젝트 찾기
              </a>
              <a href="/help" className="hover:text-primary font-semibold text-sm">
                이용방법
              </a>
            </nav>

            {/* 회원가입 + 로그인 */}
            <nav className="flex gap-6 items-center text-sm">
              <a href="/login" className="hover:text-primary">
                로그인
              </a>
              <a
                href="/sign-up"
                className="bg-moas-main text-white px-3 py-2 rounded-md hover:opacity-90 transition-opacity"
              >
                회원가입
              </a>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
