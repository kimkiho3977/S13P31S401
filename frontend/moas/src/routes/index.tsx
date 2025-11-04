// src/routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import { MyAccountPage } from '@/pages/my-account';
import ProjectPostMain from '@/pages/project-post/ProjectPostMain';
import ProjectPostDetail from '@/pages/project-post-detail/ProjectPostDetail';
import MyPortfolio from '@/pages/portfolio/my-portfolio/MyPortfolio';
import PortfolioEditor from '@/pages/portfolio/portfolio-editor/PortfolioEditor';
import MyBookmark from '@/pages/project-post/MyBookmark';
import LeaderProjectPost from '@/pages/leader-project-post/LeaderProjectPost'
import LeaderProjectEdit from '@/pages/leader-project-edit/LeaderProjectEdit';
import NotFound from '@/pages/NotFound.tsx';
import { MainLayout } from '@/components/layout/MainLayout';
import LeaderProjectList from '@/pages/leader-project-list/LeaderProjectList';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: 'project-post', element: <ProjectPostMain /> },
      { path: 'project-post/:id', element: <ProjectPostDetail /> },
      { path: 'my-account', element: <MyAccountPage /> },
      { path: 'leader-project-list', element: <LeaderProjectList /> },
      { path: 'my-portfolio', element: <MyPortfolio /> },
      { path: 'write-portfolio', element: <PortfolioEditor /> },
      { path: 'my-bookmark', element: <MyBookmark /> },
      { path: 'leader-project-post', element: <LeaderProjectPost />},
      { path: 'leader-project-edit/:id', element: <LeaderProjectEdit /> }
    ],
  },
]);
