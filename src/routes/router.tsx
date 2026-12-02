import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from '@/pages/login/Login'
import { Progress } from '@/pages/progress/Progress'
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
      <Route
        path={PATHS.PROGRESS}
        element={
          isAuthenticated ? (
            <Progress onLogout={onLogout} />
          ) : (
            <Navigate to={PATHS.LOGIN} replace />
          )
        }
      />
    </Routes>
  )
}
