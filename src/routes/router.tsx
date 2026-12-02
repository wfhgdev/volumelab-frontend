import { Navigate, Route, Routes } from 'react-router-dom'
import { ExerciseDetail } from '@/pages/exerciseDetail/ExerciseDetail'
import { Login } from '@/pages/login/Login'
import { Progress } from '@/pages/progress/Progress'
import { Register } from '@/pages/register/Register'
import { Catalog } from '@/pages/catalog/Catalog'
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
        path={PATHS.REGISTER}
        element={isAuthenticated ? <Navigate to={PATHS.HOME} replace /> : <Register />}
      />
      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route path={PATHS.HOME} element={<Navigate to="/exercise-detail/1" replace />} />
        <Route path={PATHS.CATALOG} element={<Catalog />} />
        <Route path={PATHS.EXERCISE_DETAIL} element={<ExerciseDetail />} />
      </Route>
      <Route path="*" element={<Navigate to={entryPath} replace />} />
    </Routes>
  )
}
