// src/components/layout/RootLayout.tsx
import { Outlet, Link } from 'react-router-dom';

const RootLayout = () => (
  <div className="flex flex-col min-h-screen">
    <header className="bg-gray-100 p-4">
      <nav className="space-x-4">
        <Link to="/">홈</Link>
        <Link to="/portfolio">포트폴리오</Link>
        <Link to="/projects">프로젝트</Link>
        <Link to="/my-account">마이 페이지</Link>
        <Link to="/login">로그인</Link>
      </nav>
    </header>

    <main className="flex-1 p-4">
      <Outlet />
    </main>

    <footer className="bg-gray-100 p-4 text-center">© 2025 MOAS</footer>
  </div>
);

export default RootLayout;
