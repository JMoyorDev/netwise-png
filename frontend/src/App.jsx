import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import SessionGuard from './components/SessionGuard'
import { useTheme } from './hooks/useTheme'

// Layouts
import AppLayout from './components/layout/AppLayout'

// Auth pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// User pages
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Modules from './pages/Modules'
import ModuleReader from './pages/ModuleReader'
import QuizPage from './pages/QuizPage'
import Badges from './pages/Badges'
import Progress from './pages/Progress'

import Profile from './pages/Profile'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminModules from './pages/admin/AdminModules'
import AdminQuizzes from './pages/admin/AdminQuizzes'
import AdminUsers from './pages/admin/AdminUsers'

// Route guards
function RequireAuth({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page-loading"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  // Admins who land on user routes get sent to the admin panel,
  // but /profile is shared so we skip the redirect there.
  if (isAdmin && !location.pathname.startsWith('/profile')) {
    return <Navigate to="/admin" replace />
  }
  return children
}

function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="page-loading"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

function RedirectIfAuth({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loading"><div className="spinner" /></div>
  return children
}

function AuthenticatedLayout() {
  const { isAdmin } = useAuth()
  return <AppLayout admin={Boolean(isAdmin)} />
}

export default function App() {
  // Initialise theme at the root so it applies on every page,
  // including auth pages that don't render a Topbar.
  useTheme()

  return (
    <AuthProvider>
      <BrowserRouter>
        {/* SessionGuard monitors idle time on every authenticated page */}
        <SessionGuard />
        <Routes>
          {/* Public auth routes */}
          <Route path="/" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
          <Route path="/login" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
          <Route path="/register" element={<RedirectIfAuth><Register /></RedirectIfAuth>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected user routes */}
          <Route element={<RequireAuth><AuthenticatedLayout /></RequireAuth>}>
            <Route index element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/modules" element={<Modules />} />
            <Route path="/modules/:id" element={<ModuleReader />} />
            <Route path="/quiz/:moduleId" element={<QuizPage />} />
            <Route path="/badges" element={<Badges />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Protected admin routes */}
          <Route path="/admin" element={<RequireAdmin><AppLayout admin /></RequireAdmin>}>
            <Route index element={<AdminDashboard />} />
            <Route path="modules" element={<AdminModules />} />
            <Route path="quizzes" element={<AdminQuizzes />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Catch-all — unknown routes go to login, RequireAuth will redirect to the right place after sign-in */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
