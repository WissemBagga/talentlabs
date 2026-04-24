import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/auth'
import { authApi } from '@/api/endpoints'

// Public
import Landing from '@/pages/public/Landing'
import About from '@/pages/public/About'
import Domains from '@/pages/public/Domains'
import DomainDetail from '@/pages/public/DomainDetail'
import Community from '@/pages/public/Community'
import FinancialAid from '@/pages/public/FinancialAid'
import Competitions from '@/pages/public/Competitions'
import Stages from '@/pages/public/Stages'
import StageDetail from '@/pages/public/StageDetail'
import SubmitOffer from '@/pages/public/SubmitOffer'

// Auth
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'

// Subscriber
import SubscriberDashboard from '@/pages/subscriber/Dashboard'
import DomainView from '@/pages/subscriber/DomainView'
import PhaseView from '@/pages/subscriber/PhaseView'
import ProjectView from '@/pages/subscriber/ProjectView'
import ExplanationPageView from '@/pages/subscriber/ExplanationPageView'
import Offers from '@/pages/subscriber/Offers'
import OfferDetail from '@/pages/subscriber/OfferDetail'
import CVPage from '@/pages/subscriber/CVPage'
import ReportsPage from '@/pages/subscriber/ReportsPage'
import Profile from '@/pages/subscriber/Profile'
import Guides from '@/pages/subscriber/Guides'
import GuideCategory from '@/pages/subscriber/GuideCategory'
import GuideDetail from '@/pages/subscriber/GuideDetail'

// Supervisor
import SupervisorDashboard from '@/pages/supervisor/Dashboard'
import CVReview from '@/pages/supervisor/CVReview'

// Admin
import AdminDashboard from '@/pages/admin/Dashboard'
import Users from '@/pages/admin/Users'
import Content from '@/pages/admin/Content'
import AdminOffers from '@/pages/admin/Offers'
import AdminReviews from '@/pages/admin/Reviews'
import ContentDomain from '@/pages/admin/ContentDomain'
import ProjectEdit from '@/pages/admin/ProjectEdit'
import AdminGuides from '@/pages/admin/AdminGuides'

function RequireAuth({ roles, children }: { roles?: string[]; children: JSX.Element }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function RedirectIfAuthed({ children }: { children: JSX.Element }) {
  const { isAuthenticated, user } = useAuthStore()
  if (isAuthenticated() && user) {
    const dest = user.role === 'admin' ? '/admin' : user.role === 'supervisor' ? '/supervisor' : '/dashboard'
    return <Navigate to={dest} replace />
  }
  return children
}

export default function App() {
  const setUser = useAuthStore((s) => s.setUser)
  const token = useAuthStore((s) => s.accessToken)

  // Refresh user on mount
  useEffect(() => {
    if (token) {
      authApi.me().then(setUser).catch(() => {})
    }
  }, [token, setUser])

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<RedirectIfAuthed><Landing /></RedirectIfAuthed>} />
      <Route path="/a-propos" element={<RedirectIfAuthed><About /></RedirectIfAuthed>} />
      <Route path="/domaines" element={<RedirectIfAuthed><Domains /></RedirectIfAuthed>} />
      <Route path="/domaines/:slug" element={<RedirectIfAuthed><DomainDetail /></RedirectIfAuthed>} />
      <Route path="/communaute" element={<RedirectIfAuthed><Community /></RedirectIfAuthed>} />
      <Route path="/aide-financiere" element={<RedirectIfAuthed><FinancialAid /></RedirectIfAuthed>} />
      <Route path="/competitions" element={<RedirectIfAuthed><Competitions /></RedirectIfAuthed>} />
      <Route path="/stages" element={<RedirectIfAuthed><Stages /></RedirectIfAuthed>} />
      <Route path="/stages/soumettre" element={<RedirectIfAuthed><SubmitOffer /></RedirectIfAuthed>} />
      <Route path="/stages/:id" element={<RedirectIfAuthed><StageDetail /></RedirectIfAuthed>} />

      {/* Auth */}
      <Route path="/login" element={<RedirectIfAuthed><Login /></RedirectIfAuthed>} />
      <Route path="/register" element={<RedirectIfAuthed><Register /></RedirectIfAuthed>} />

      {/* Subscriber */}
      <Route path="/dashboard" element={<RequireAuth><SubscriberDashboard /></RequireAuth>} />
      <Route path="/dashboard/domaines/:slug" element={<RequireAuth><DomainView /></RequireAuth>} />
      <Route path="/phases/:id" element={<RequireAuth><PhaseView /></RequireAuth>} />
      <Route path="/projects/:id" element={<RequireAuth><ProjectView /></RequireAuth>} />
      <Route path="/projects/:id/pages/:slug" element={<RequireAuth><ExplanationPageView /></RequireAuth>} />
      <Route path="/dashboard/offers" element={<RequireAuth><Offers /></RequireAuth>} />
      <Route path="/dashboard/offers/:id" element={<RequireAuth><OfferDetail /></RequireAuth>} />
      <Route path="/dashboard/cv" element={<RequireAuth><CVPage /></RequireAuth>} />
      <Route path="/dashboard/rapports" element={<RequireAuth><ReportsPage /></RequireAuth>} />
      <Route path="/dashboard/profile" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="/dashboard/guides" element={<RequireAuth><Guides /></RequireAuth>} />
      <Route path="/dashboard/guides/:category" element={<RequireAuth><GuideCategory /></RequireAuth>} />
      <Route path="/dashboard/guides/:category/:slug" element={<RequireAuth><GuideDetail /></RequireAuth>} />

      {/* Supervisor */}
      <Route path="/supervisor" element={<RequireAuth roles={['admin', 'supervisor']}><SupervisorDashboard /></RequireAuth>} />
      <Route path="/supervisor/cv" element={<RequireAuth roles={['admin', 'supervisor']}><CVReview /></RequireAuth>} />

      {/* Admin */}
      <Route path="/admin" element={<RequireAuth roles={['admin']}><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/users" element={<RequireAuth roles={['admin']}><Users /></RequireAuth>} />
      <Route path="/admin/content" element={<RequireAuth roles={['admin', 'supervisor']}><Content /></RequireAuth>} />
      <Route path="/admin/content/:slug" element={<RequireAuth roles={['admin', 'supervisor']}><ContentDomain /></RequireAuth>} />
      <Route path="/admin/projects/:id/edit" element={<RequireAuth roles={['admin', 'supervisor']}><ProjectEdit /></RequireAuth>} />
      <Route path="/admin/offers" element={<RequireAuth roles={['admin']}><AdminOffers /></RequireAuth>} />
      <Route path="/admin/reviews" element={<RequireAuth roles={['admin']}><AdminReviews /></RequireAuth>} />
      <Route path="/admin/guides" element={<RequireAuth roles={['admin', 'supervisor']}><AdminGuides /></RequireAuth>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
