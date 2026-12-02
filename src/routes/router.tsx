import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from '@/pages/login/Login'
import { Home } from '@/pages/home/Home'
import { ProtectedRoute } from './ProtectedRoute'
import { PATHS } from './paths'

type AppRouterProps = {
  isAuthenticated: boolean
  onLoginSuccess: (token: string) => void
  onLogout: () => void
}

export function AppRouter({ isAuthenticated, onLoginSuccess, onLogout }: AppRouterProps) {
  const entryPath = isAuthenticated ? PATHS.HOME : PATHS.LOGIN

  return (
    <Routes>
      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route path={PATHS.HOME} element={<Home onLogout={onLogout} />} />
      </Route>
      <Route path={PATHS.ROOT} element={<Navigate to={entryPath} replace />} />
      <Route
        path={PATHS.LOGIN}
        element={
          isAuthenticated ? (
            <Navigate to={PATHS.HOME} replace />
          ) : (
            <Login onLoginSuccess={onLoginSuccess} />
          )
        }
      />
      <Route path="*" element={<Navigate to={entryPath} replace />} />
    </Routes>
  )
}
