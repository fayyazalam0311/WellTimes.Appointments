import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import type { Role } from '../types/api'

type RoleRouteProps = {
  allowed: Role[]
}

function RoleRoute({ allowed }: RoleRouteProps) {
  const { user } = useAuth()

  if (!user || !allowed.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default RoleRoute