import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, Layout } from './components/shared'
import LoginPage from './_auth/LoginPage'
import {
  DashboardPage,
  ProvisionPage,
  UsersPage,
  CoursesPage,
  FormsPage,
  CommentsPage,
  EnrollmentsPage,
  GradesPage,
  NotificationsAdminPage,
  PostsPage,
  SupportPage,
  SessionsPage,
  NotFoundPage,
} from './_root/pages'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"     element={<DashboardPage />} />
              <Route path="/users"         element={<UsersPage />} />
              <Route path="/provision"     element={<ProvisionPage />} />
              <Route path="/courses"       element={<CoursesPage />} />
              <Route path="/forms"         element={<FormsPage />} />
              <Route path="/comments"      element={<CommentsPage />} />
              <Route path="/enrollments"   element={<EnrollmentsPage />} />
              <Route path="/grades"        element={<GradesPage />} />
              <Route path="/notifications" element={<NotificationsAdminPage />} />
              <Route path="/posts"         element={<PostsPage />} />
              <Route path="/support"       element={<SupportPage />} />
              <Route path="/sessions"      element={<SessionsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
