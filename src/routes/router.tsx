import { Navigate, Route, Routes } from 'react-router-dom'
import { ActiveSession } from '@/pages/activeSession/ActiveSession'
import { Catalog } from '@/pages/catalog/Catalog'
import { CreateExercise } from '@/pages/createExercise/CreateExercise'
import { ExerciseDetail } from '@/pages/exerciseDetail/ExerciseDetail'
import { Home } from '@/pages/home/Home'
import { Login } from '@/pages/login/Login'
import { Mesocycles } from '@/pages/mesocycles/Mesocycles'
import { Progress } from '@/pages/progress/Progress'
import { Register } from '@/pages/register/Register'
import { TrainingWeeks } from '@/pages/trainingWeeks/TrainingWeeks'
import { Sessions } from '@/pages/sessions/Sessions'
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
        path={PATHS.REGISTER}
        element={isAuthenticated ? <Navigate to={PATHS.HOME} replace /> : <Register />}
      />
      <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
        <Route path={PATHS.HOME} element={<Home onLogout={onLogout} />} />
        <Route path={PATHS.PLANNING} element={<Mesocycles onLogout={onLogout} />} />
        <Route path={PATHS.TRAINING_WEEKS} element={<TrainingWeeks onLogout={onLogout} />} />
        <Route path={PATHS.CATALOG} element={<Catalog onLogout={onLogout} />} />
        <Route path={PATHS.CREATE_EXERCISE} element={<CreateExercise />} />
        <Route path={PATHS.EXERCISE_DETAIL} element={<ExerciseDetail onLogout={onLogout} />} />
        <Route path={PATHS.ACTIVE_SESSION} element={<Sessions onLogout={onLogout} />} />
        <Route path={PATHS.SESSION_DETAIL} element={<ActiveSession />} />
        <Route path={PATHS.PROGRESS} element={<Progress onLogout={onLogout} />} />
      </Route>
      <Route path="*" element={<Navigate to={entryPath} replace />} />
    </Routes>
  )
}


