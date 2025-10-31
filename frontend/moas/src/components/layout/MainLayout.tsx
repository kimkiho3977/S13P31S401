// src/components/layout/MainLayout.tsx
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* 메인 콘텐츠 영역 */}
      <main className="flex-1">
        <div className="mx-auto py-8 w-[80%]">
          <Outlet /> {/* Router children 렌더링 */}
        </div>
      </main>

      <Footer />
    </div>
  );
}
