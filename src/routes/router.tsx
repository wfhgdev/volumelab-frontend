import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { PATHS } from './paths'

const About = lazy(() =>
  import('@/pages/about/About').then((module) => ({ default: module.About })),
)
const Account = lazy(() =>
  import('@/pages/account/Account').then((module) => ({ default: module.Account })),
)
const ActiveSession = lazy(() =>
  import('@/pages/activeSession/ActiveSession').then((module) => ({
    default: module.ActiveSession,
  })),
)
const Catalog = lazy(() =>
  import('@/pages/catalog/Catalog').then((module) => ({ default: module.Catalog })),
)
const CreateExercise = lazy(() =>
  import('@/pages/createExercise/CreateExercise').then((module) => ({
    default: module.CreateExercise,
  })),
)
const ExerciseDetail = lazy(() =>
  import('@/pages/exerciseDetail/ExerciseDetail').then((module) => ({
    default: module.ExerciseDetail,
  })),
)
const ForgotPassword = lazy(() =>
  import('@/pages/forgotPassword/ForgotPassword').then((module) => ({
    default: module.ForgotPassword,
  })),
)
const Home = lazy(() =>
  import('@/pages/home/Home').then((module) => ({ default: module.Home })),
)
const Login = lazy(() =>
  import('@/pages/login/Login').then((module) => ({ default: module.Login })),
)
const Mesocycles = lazy(() =>
  import('@/pages/mesocycles/Mesocycles').then((module) => ({ default: module.Mesocycles })),
)
const Progress = lazy(() =>
  import('@/pages/progress/Progress').then((module) => ({ default: module.Progress })),
)
const Register = lazy(() =>
  import('@/pages/register/Register').then((module) => ({ default: module.Register })),
)
const Sessions = lazy(() =>
  import('@/pages/sessions/Sessions').then((module) => ({ default: module.Sessions })),
)
const TrainingWeeks = lazy(() =>
  import('@/pages/trainingWeeks/TrainingWeeks').then((module) => ({
    default: module.TrainingWeeks,
  })),
)

type AppRouterProps = {
  isAuthenticated: boolean
  onLoginSuccess: (token: string) => void
  onLogout: () => void
}

function RouteFallback() {
  return (
    <div
      role="status"
      className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center bg-bg px-5 text-sm text-muted"
    >
      Cargando…
    </div>
  )
}

export function AppRouter({ isAuthenticated, onLoginSuccess, onLogout }: AppRouterProps) {
  const entryPath = isAuthenticated ? PATHS.HOME : PATHS.LOGIN

  return (
    <Suspense fallback={<RouteFallback />}>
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
        <Route
          path={PATHS.FORGOT_PASSWORD}
          element={isAuthenticated ? <Navigate to={PATHS.HOME} replace /> : <ForgotPassword />}
        />
        <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
          <Route path={PATHS.HOME} element={<Home onLogout={onLogout} />} />
          <Route path={PATHS.PLANNING} element={<Mesocycles onLogout={onLogout} />} />
          <Route path={PATHS.TRAINING_WEEKS} element={<TrainingWeeks onLogout={onLogout} />} />
          <Route path={PATHS.CATALOG} element={<Catalog onLogout={onLogout} />} />
          <Route path={PATHS.CREATE_EXERCISE} element={<CreateExercise />} />
          <Route path={PATHS.EXERCISE_DETAIL} element={<ExerciseDetail />} />
          <Route path={PATHS.ACTIVE_SESSION} element={<Sessions onLogout={onLogout} />} />
          <Route path={PATHS.SESSION_DETAIL} element={<ActiveSession />} />
          <Route path={PATHS.PROGRESS} element={<Progress onLogout={onLogout} />} />
          <Route path={PATHS.ACCOUNT} element={<Account onLogout={onLogout} />} />
          <Route path={PATHS.ABOUT} element={<About onLogout={onLogout} />} />
        </Route>
        <Route path="*" element={<Navigate to={entryPath} replace />} />
      </Routes>
    </Suspense>
  )
}

