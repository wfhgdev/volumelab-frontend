import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import {
  getWeightHistory,
  getCurrentUser,
  getWorkoutSessions,
  getWorkoutSetsBySession,
  getAllMuscleGroups,
  getAllMuscleWorkouts,
  createWeightEntry,
  deleteUser,
  type AppUser,
  type WeightHistory,
  type WorkoutSession,
  type WorkoutSet,
} from '@/services/progressService'
import { listWorkouts } from '@/services/workoutService'
import type { MuscleGroup, MuscleWorkout, Workout } from '@/types/catalog'
import { buildWeeklyVolume, type WeeklyVolumePoint } from '@/utils/weeklyVolume'
import { buildWeeklyOneRmByExercise, buildDailyOneRmByExercise } from '@/utils/weeklyOneRm'
import { buildSetsByExercise, buildRepsByExercise, buildDurationByExercise, buildMuscleGroupSets, getMusclePeriodRange } from '@/utils/weeklySets'
import { TabSelector } from '@/components/molecules/tabSelector/TabSelector'
import { RegisterWeightDialog } from '@/components/molecules/registerWeightDialog/RegisterWeightDialog'
import { VolumeChartCard } from '@/components/organisms/volumeChartCard/VolumeChartCard'
import { OneRmChartCard } from '@/components/organisms/oneRmChartCard/OneRmChartCard'
import { MuscleSetsCard } from '@/components/organisms/muscleSetsCard/MuscleSetsCard'
import { BodyWeightCard } from '@/components/organisms/bodyWeightCard/BodyWeightCard'
import { ProfileSection } from '@/components/molecules/profileSection/ProfileSection'
import { PATHS } from '@/routes/paths'

type ProgressProps = {
  onLogout: () => void
}

function LoadingState({ header }: { header: ReactNode }) {
  return (
    <AppLayout header={header}>
      <div className="animate-pulse space-y-6">
        <div className="h-24 rounded-2xl bg-surface" />
        <div className="h-12 rounded-full bg-surface" />
        <div className="grid gap-5">
          <div className="h-80 rounded-2xl bg-surface" />
          <div className="h-80 rounded-2xl bg-surface" />
        </div>
      </div>
    </AppLayout>
  )
}

export function Progress({ onLogout }: ProgressProps) {
  const navigate = useNavigate()
  const [weightHistory, setWeightHistory] = useState<WeightHistory[]>([])
  const [weeklyVolume, setWeeklyVolume] = useState<WeeklyVolumePoint[]>([])
  const [weeklyOneRmByExercise, setWeeklyOneRmByExercise] = useState<Map<number, { key: string; label: string; value: number | null }[]>>(
    new Map(),
  )
  const [dailyOneRmByExercise, setDailyOneRmByExercise] = useState<Map<number, { key: string; label: string; value: number | null }[]>>(
    new Map(),
  )
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([])
  const [muscleWorkouts, setMuscleWorkouts] = useState<MuscleWorkout[]>([])
  const [workoutSets, setWorkoutSets] = useState<WorkoutSet[]>([])
  const [sessions, setSessions] = useState<WorkoutSession[]>([])
  const [user, setUser] = useState<AppUser | null>(null)
  const [activeTab, setActiveTab] = useState('Volumen')
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const latestWeight =
    weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight_kg : null

  const lastUpdate =
    weightHistory.length > 0
      ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(
          new Date(weightHistory[weightHistory.length - 1].created_at),
        )
      : null

  const userId = user?.id ?? 0

  const oneRmExercises = useMemo(
    () => workouts.map((workout) => ({ id: workout.id, name: workout.name })),
    [workouts],
  )

  const muscleExercises = useMemo(
    () => workouts.map((workout) => ({ id: workout.id, name: workout.name, type: workout.type })),
    [workouts],
  )

  const muscleSetsView = useMemo(
    () => ({
      weeklySetsByExercise: buildSetsByExercise(sessions, workoutSets, userId, 'week'),
      dailySetsByExercise: buildSetsByExercise(sessions, workoutSets, userId, 'day'),
      weeklyRepsByExercise: buildRepsByExercise(sessions, workoutSets, userId, 'week'),
      dailyRepsByExercise: buildRepsByExercise(sessions, workoutSets, userId, 'day'),
      weeklyDurationByExercise: buildDurationByExercise(sessions, workoutSets, userId, 'week'),
      dailyDurationByExercise: buildDurationByExercise(sessions, workoutSets, userId, 'day'),
      weeklyMuscleGroupSets: buildMuscleGroupSets(
        sessions,
        workoutSets,
        userId,
        muscleWorkouts,
        muscleGroups,
        'week',
      ),
      dailyMuscleGroupSets: buildMuscleGroupSets(
        sessions,
        workoutSets,
        userId,
        muscleWorkouts,
        muscleGroups,
        'day',
      ),
      muscleWeekRangeLabel: getMusclePeriodRange('week').label,
      muscleDayRangeLabel: getMusclePeriodRange('day').label,
    }),
    [sessions, workoutSets, userId, muscleWorkouts, muscleGroups],
  )

  useEffect(() => {
    let isActive = true

    async function load() {
      try {
        const currentUser = await getCurrentUser()
        const [history, sessionsData, workoutList, groups, mw] = await Promise.all([
          getWeightHistory(currentUser.id),
          getWorkoutSessions(currentUser.id),
          listWorkouts({ limit: 500, state: true }),
          getAllMuscleGroups(),
          getAllMuscleWorkouts(),
        ])
        const mySessionIds = sessionsData.filter((s) => s.user_id === currentUser.id).map((s) => s.id)
        const setsBySession = await Promise.all(mySessionIds.map((id) => getWorkoutSetsBySession(id)))
        const sets = setsBySession.flat()
        if (!isActive) return

        setWeightHistory(
          [...history].sort(
            (first, second) =>
              new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
          ),
        )
        setWeeklyVolume(buildWeeklyVolume(sessionsData, sets, currentUser.id))
        setWeeklyOneRmByExercise(buildWeeklyOneRmByExercise(sessionsData, sets, currentUser.id))
        setDailyOneRmByExercise(buildDailyOneRmByExercise(sessionsData, sets, currentUser.id))
        setWorkouts(workoutList)
        setMuscleGroups(groups)
        setMuscleWorkouts(mw)
        setWorkoutSets(sets)
        setSessions(sessionsData)
        setUser(currentUser)
      } catch (err) {
        console.error('Error cargando progreso:', err)
        if (isActive) setError('No se pudo cargar tu progreso. Inténtalo de nuevo.')
      } finally {
        if (isActive) setLoading(false)
      }
    }

    load()
    return () => {
      isActive = false
    }
  }, [])

  async function handleSaveWeight(weightKg: number) {
    const created = await createWeightEntry(weightKg)
    setWeightHistory((current) =>
      [...current, created].sort(
        (first, second) =>
          new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
      ),
    )
  }

  async function handleDeleteAccount() {
    if (!window.confirm('¿Estás seguro de que quieres eliminar tu cuenta?')) return
    try {
      const userId = user?.id ?? (await getCurrentUser()).id
      await deleteUser(userId)
      onLogout()
    } catch {
      window.alert('No se pudo eliminar la cuenta. Inténtalo de nuevo.')
    }
  }

  function handleSearch() {
    navigate(PATHS.CATALOG)
  }

  const headerContent = (
    <PageHeader
      title="Progreso"
      leftAction={<NavigationMenu onSearch={handleSearch} onLogout={onLogout} />}
      rightAction={
        <IconButton
          variant="surface"
          size="md"
          ariaLabel="Buscar"
          onClick={handleSearch}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
        </IconButton>
      }
    />
  )

  if (loading) return <LoadingState header={headerContent} />

  return (
    <AppLayout header={headerContent}>
      {lastUpdate && (
        <div className="flex justify-end">
          <span className="max-w-full rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            Último registro: {lastUpdate}
          </span>
        </div>
      )}

      <div className={lastUpdate ? 'mt-2' : 'mt-4'}>
        <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full border border-danger px-3 py-1.5 font-medium hover:bg-danger hover:text-on-accent"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="mt-4 grid min-w-0 items-stretch gap-5">
        <div className="min-w-0">
          {activeTab === 'Volumen' && <VolumeChartCard data={weeklyVolume} />}
          {activeTab === 'Intensidad %1RM' && (
            <OneRmChartCard
              exercises={oneRmExercises}
              weeklyDataByExercise={weeklyOneRmByExercise}
              dailyDataByExercise={dailyOneRmByExercise}
            />
          )}
          {activeTab === 'Series/Músculo' && (
            <MuscleSetsCard exercises={muscleExercises} {...muscleSetsView} />
          )}
        </div>

        <div className="min-w-0">
          <BodyWeightCard
            latestWeight={latestWeight}
            data={weightHistory}
            onRegister={() => setIsRegisterOpen(true)}
          />
        </div>
      </div>

      <div className="mt-4">
        <ProfileSection onDelete={handleDeleteAccount} email={user?.email} />
      </div>

      <RegisterWeightDialog
        open={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmit={handleSaveWeight}
      />
    </AppLayout>
  )
}
