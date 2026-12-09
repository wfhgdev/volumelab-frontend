import { Navigate, Outlet } from 'react-router-dom'
import { LogoutContext } from '@/context/logoutContext'
import { PATHS } from './paths'

type ProtectedRouteProps = {
  isAuthenticated: boolean
  onLogout: () => void
}

export function ProtectedRoute({ isAuthenticated, onLogout }: ProtectedRouteProps) {
  if (!isAuthenticated) return <Navigate to={PATHS.LOGIN} replace />
  return <LogoutContext.Provider value={onLogout}><Outlet /></LogoutContext.Provider>
}
