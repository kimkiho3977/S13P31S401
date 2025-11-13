import { createBrowserRouter } from 'react-router-dom';

import ApplicantListPage from '@/pages/applicant-list/ApplicantListPage';
import { ChatLayout } from '@/components/layout';
import { ChatPage } from '@/pages/chat';
import ContractDraftPage from '@/pages/contract-draft/ContractDraftPage';
import ContractList from '@/pages/contract-list/ContractList';
import ContractViewPage from '@/pages/contract-view/ContractViewPage';
import Help from '@/pages/help/HelpPage';
import Home from '@/pages/Home';
import LeaderProjectEdit from '@/pages/leader-project-edit/LeaderProjectEdit';
import LeaderProjectList from '@/pages/leader-project-list/LeaderProjectList';
import LeaderProjectPost from '@/pages/leader-project-post/LeaderProjectPost';
import { MainLayout } from '@/components/layout/MainLayout';
import { MyAccountPage } from '@/pages/my-account';
import { AccountSection, MainAccountSection, MyReviewsSection } from '@/pages/my-account/sections';
import MyBookmark from '@/pages/project-post/MyBookmark';
import MyPortfolio from '@/pages/portfolio/my-portfolio/MyPortfolio';
import NotFound from '@/pages/NotFound.tsx';
import PortfolioEditor from '@/pages/portfolio/portfolio-editor/PortfolioEditor';
import ProjectPostDetail from '@/pages/project-post-detail/ProjectPostDetail';
import ProjectPostMain from '@/pages/project-post/ProjectPostMain';
import { ProjectApplyPage } from '@/pages/project-apply/ProjectApplyPage';
import ArtistProjectList from '@/pages/artist-project-list/ArtistProjectList';
import SelectRole from '@/pages/sign-up/SelectRole';
import SetupMyProfile from '@/pages/sign-up/SetupMyProfile';
import PaymentSuccessPage from '@/pages/payment/PaymentSuccessPage';
import PaymentFailPage from '@/pages/payment/PaymentFailPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      { path: 'project-post', element: <ProjectPostMain /> },
      { path: 'project-post/:id', element: <ProjectPostDetail /> },
      { path: 'leader-project-list', element: <LeaderProjectList /> },
      { path: 'artist-project-list', element: <ArtistProjectList /> },
      { path: 'my-portfolio', element: <MyPortfolio /> },
      { path: 'write-portfolio', element: <PortfolioEditor /> },
      { path: 'my-bookmark', element: <MyBookmark /> },
      { path: 'leader-project-edit/:id', element: <LeaderProjectEdit /> },
      { path: 'leader-project-post', element: <LeaderProjectPost /> },
      {
        path: 'my-account',
        element: <MyAccountPage />,
        children: [
          { index: true, element: <MainAccountSection /> }, // default 탭
          { path: 'account', element: <AccountSection /> },
          { path: 'my-portfolio', element: <MyPortfolio /> },
          { path: 'reviews', element: <MyReviewsSection /> },
        ],
      },
      { path: 'help', element: <Help /> },
      { path: 'applicant-list', element: <ApplicantListPage /> },
      { path: 'contract/:contractId', element: <ContractViewPage /> },
      { path: 'contract-draft', element: <ContractDraftPage /> },
      { path: 'contract-list', element: <ContractList /> },
      { path: 'project-apply', element: <ProjectApplyPage /> },
      { path: 'payment-success', element: <PaymentSuccessPage /> },
      { path: 'payment-fail', element: <PaymentFailPage /> },
      { path: 'select-role', element: <SelectRole /> },
      { path: 'setup-profile', element: <SetupMyProfile /> },
      {
        path: '/write-portfolio/:portfolioId',
        element: <PortfolioEditor />,
      },
    ],
  },
  {
    path: '/',
    element: <ChatLayout />,
    children: [{ path: 'chat', element: <ChatPage /> }],
  },
]);
