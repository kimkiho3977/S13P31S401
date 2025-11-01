// src/routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import { MainLayout } from '@/components/layout/MainLayout';
import NotFound from '@/pages/NotFound.tsx'; // 404 페이지

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      // 다른 페이지들도 여기에 추가 가능
      // { path: 'about', element: <About /> },
    ],
  },
]);
