import { Navigate, Route, Routes } from 'react-router-dom'
<<<<<<< HEAD
import { ExerciseDetail } from '@/pages/exerciseDetail/ExerciseDetail'
import { Login } from '@/pages/login/Login'
import { Register } from '@/pages/register/Register'
=======
import { Catalog } from '@/pages/catalog/Catalog'
import { Login } from '@/pages/login/Login'
>>>>>>> origin/feature/exercise-catalog
import { ProtectedRoute } from './ProtectedRoute'
import { PATHS } from './paths'

type AppRouterProps = {
  isAuthenticated: boolean
  onLoginSuccess: (token: string) => void
}

export function AppRouter({ isAuthenticated, onLoginSuccess }: AppRouterProps) {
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
<<<<<<< HEAD
      <Route
        path={PATHS.REGISTER}
        element={isAuthenticated ? <Navigate to={PATHS.HOME} replace /> : <Register />}
      />
      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route path={PATHS.HOME} element={<Navigate to="/exercise-detail/1" replace />} />
        <Route path={PATHS.EXERCISE_DETAIL} element={<ExerciseDetail />} />
      </Route>
      <Route path="*" element={<Navigate to={entryPath} replace />} />
=======
      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route path={PATHS.CATALOG} element={<Catalog />} />
      </Route>
>>>>>>> origin/feature/exercise-catalog
    </Routes>
  )
}
