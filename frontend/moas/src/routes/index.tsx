import RootLayout from '@/components/layout/RootLayout';
import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import { MyAccountPage } from '@/pages/MyAccount';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'my-account', element: <MyAccountPage /> },
      // { path: "project/:id", element: <ProjectDetailPage /> },
      // { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

// // 라우팅 설정을 중앙에서 관리

// import { Routes, Route, Navigate } from 'react-router-dom'
// import { useAuth } from '@/hooks/useAuth'

// // Pages
// import Home from '@/pages/Home'
// import Login from '@/pages/Login'
// import Register from '@/pages/Register'
// import Dashboard from '@/pages/Dashboard'
// import ProjectList from '@/pages/ProjectList'
// import ProjectDetail from '@/pages/ProjectDetail'
// import CreateProject from '@/pages/CreateProject'
// import Profile from '@/pages/Profile'
// import NotFound from '@/pages/NotFound'

// // Layout
// import Layout from '@/components/layout/Layout'

// // 보호된 라우트 (로그인 필요)
// function ProtectedRoute({ children }: { children: React.ReactNode }) {
//   const { isAuthenticated, loading } = useAuth()

//   if (loading) {
//     return <div>Loading...</div>
//   }

//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace />
//   }

//   return <>{children}</>
// }

// // 공개 라우트 (로그인 시 접근 불가)
// function PublicRoute({ children }: { children: React.ReactNode }) {
//   const { isAuthenticated } = useAuth()

//   if (isAuthenticated) {
//     return <Navigate to="/dashboard" replace />
//   }

//   return <>{children}</>
// }

// export default function AppRoutes() {
//   return (
//     <Routes>
//       {/* 공개 페이지 */}
//       <Route path="/" element={<Layout />}>
//         <Route index element={<Home />} />
//         <Route path="projects" element={<ProjectList />} />
//         <Route path="projects/:id" element={<ProjectDetail />} />
//       </Route>

//       {/* 인증 페이지 (로그인 시 접근 불가) */}
//       <Route
//         path="/login"
//         element={
//           <PublicRoute>
//             <Login />
//           </PublicRoute>
//         }
//       />
//       <Route
//         path="/register"
//         element={
//           <PublicRoute>
//             <Register />
//           </PublicRoute>
//         }
//       />

//       {/* 보호된 페이지 (로그인 필요) */}
//       <Route
//         path="/dashboard"
//         element={
//           <ProtectedRoute>
//             <Layout />
//           </ProtectedRoute>
//         }
//       >
//         <Route index element={<Dashboard />} />
//         <Route path="profile" element={<Profile />} />
//         <Route path="projects/create" element={<CreateProject />} />
//       </Route>

//       {/* 404 */}
//       <Route path="*" element={<NotFound />} />
//     </Routes>
//   )
// }
