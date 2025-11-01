// src/routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import ProjectPostMain from '@/pages/project-post/ProjectPostMain';
import { MainLayout } from '@/components/layout/MainLayout';
import NotFound from '@/pages/NotFound.tsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: 'project-post', element: <ProjectPostMain /> },
    ],
  },
]);
