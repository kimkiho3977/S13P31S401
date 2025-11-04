// src/routes/index.tsx
import { createBrowserRouter } from 'react-router-dom';

import ApplicantListPage from '@/pages/applicant-list/ApplicantListPage';
import Help from '@/pages/help/HelpPage';
import Home from '@/pages/Home';
import LeaderProjectEdit from '@/pages/leader-project-edit/LeaderProjectEdit';
import LeaderProjectList from '@/pages/leader-project-list/LeaderProjectList';
import LeaderProjectPost from '@/pages/leader-project-post/LeaderProjectPost';
import { MainLayout } from '@/components/layout/MainLayout';
import { MyAccountPage } from '@/pages/my-account';
import MyBookmark from '@/pages/project-post/MyBookmark';
import MyPortfolio from '@/pages/portfolio/my-portfolio/MyPortfolio';
import NotFound from '@/pages/NotFound.tsx';
import PortfolioEditor from '@/pages/portfolio/portfolio-editor/PortfolioEditor';
import ProjectPostDetail from '@/pages/project-post-detail/ProjectPostDetail';
import ProjectPostMain from '@/pages/project-post/ProjectPostMain';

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
      { path: 'leader-project-edit/:id', element: <LeaderProjectEdit /> },
      { path: 'leader-project-post', element: <LeaderProjectPost /> },
      { path: 'help', element: <Help /> },
      { path: 'applicant-list', element: <ApplicantListPage />},
    ],
  },
]);
