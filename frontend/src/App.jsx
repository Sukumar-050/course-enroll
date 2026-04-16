import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import LoadingScreen from './components/common/LoadingScreen.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import { getDefaultRoute } from './utils/navigation.js';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import UserManagementPage from './pages/admin/UserManagementPage.jsx';
import AuthPage from './pages/auth/AuthPage.jsx';
import LeaderboardPage from './pages/common/LeaderboardPage.jsx';
import NotFoundPage from './pages/common/NotFoundPage.jsx';
import NotificationsPage from './pages/common/NotificationsPage.jsx';
import InstructorDashboardPage from './pages/instructor/InstructorDashboardPage.jsx';
import ManageCoursesPage from './pages/instructor/ManageCoursesPage.jsx';
import CourseCatalogPage from './pages/student/CourseCatalogPage.jsx';
import CourseWorkspacePage from './pages/student/CourseWorkspacePage.jsx';
import MyLearningPage from './pages/student/MyLearningPage.jsx';
import StudentDashboardPage from './pages/student/StudentDashboardPage.jsx';

function ProtectedRoute({ roles }) {
  const { ready, user } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return <Outlet />;
}

function GuestOnlyRoute() {
  const { ready, user } = useAuth();

  if (!ready) {
    return <LoadingScreen />;
  }

  return user ? <Navigate to={getDefaultRoute(user.role)} replace /> : <AuthPage />;
}

function RoleHomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDefaultRoute(user.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnlyRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<RoleHomeRedirect />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />

          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/student/courses" element={<CourseCatalogPage />} />
            <Route path="/student/learning" element={<MyLearningPage />} />
            <Route path="/student/learning/:enrollmentId" element={<CourseWorkspacePage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['instructor']} />}>
            <Route path="/instructor/dashboard" element={<InstructorDashboardPage />} />
            <Route path="/instructor/courses" element={<ManageCoursesPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
