import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import { MainLayout } from '@/components/layout/MainLayout'; // 중괄호로 import

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />, // ✅ 이제 정상 인식됨
    children: [
      { index: true, element: <Home /> },
      // { path: "artist/:id", element: <ArtistPage /> },
      // { path: "project/:id", element: <ProjectDetailPage /> },
      // { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
