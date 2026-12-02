import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppShell from '../components/AppShell'
import ProtectedRoute from '../components/ProtectedRoute'
import RoleRoute from '../components/RoleRoute'
import { useAuth } from '../context/useAuth'
import AuthPage from '../pages/AuthPage'
import BookingsPage from '../pages/BookingsPage'
import CreateSlotPage from '../pages/CreateSlotPage'
import DashboardPage from '../pages/DashboardPage'
import DoctorsPage from '../pages/DoctorsPage'
import MembershipPlansPage from '../pages/MembershipPlansPage'
import MembershipsPage from '../pages/MembershipsPage'
import MyAppointmentsPage from '../pages/MyAppointmentsPage'
import MyMembershipPage from '../pages/MyMembershipPage'
import MySlotsPage from '../pages/MySlotsPage'
import NotFoundPage from '../pages/NotFoundPage'
import OpenSlotsPage from '../pages/OpenSlotsPage'

type LocationState = { from?: { pathname?: string } } | null

function LoginRoute() {
  const { user } = useAuth()
  const location = useLocation()

  if (user) {
    const from = (location.state as LocationState)?.from?.pathname
    return <Navigate to={from && from !== '/login' ? from : '/dashboard'} replace />
  }

  return <AuthPage />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleRoute allowed={['Patient']} />}>
            <Route path="/slots" element={<OpenSlotsPage />} />
            <Route path="/appointments" element={<MyAppointmentsPage />} />
            <Route path="/membership" element={<MyMembershipPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['Doctor']} />}>
            <Route path="/slots/new" element={<CreateSlotPage />} />
            <Route path="/my-slots" element={<MySlotsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['Admin']} />}>
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/membership-plans" element={<MembershipPlansPage />} />
            <Route path="/memberships" element={<MembershipsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes