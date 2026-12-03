import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import {
  getWeightHistory,
  getCurrentUser,
  getWorkoutSessions,
  getWorkoutSets,
  createWeightEntry,
  deleteUser,
  type AppUser,
  type WeightHistory,
} from '@/services/progressService'
import { listWorkouts } from '@/services/workoutService'
import type { Workout } from '@/types/catalog'
import { buildWeeklyVolume, type WeeklyVolumePoint } from '@/utils/weeklyVolume'
import { buildWeeklyOneRmByExercise, type WeeklyOneRmPoint } from '@/utils/weeklyOneRm'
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

function LoadingState({ header, onLogout }: { header: ReactNode; onLogout: () => void }) {
  return (
    <AppLayout header={header} onLogout={onLogout}>
      <div className="animate-pulse space-y-6">
        <div className="h-24 rounded-2xl bg-surface" />
        <div className="h-12 rounded-full bg-surface" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="h-80 rounded-2xl bg-surface lg:col-span-2" />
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
  const [weeklyOneRmByExercise, setWeeklyOneRmByExercise] = useState<Map<number, WeeklyOneRmPoint[]>>(
    new Map(),
  )
  const [workouts, setWorkouts] = useState<Workout[]>([])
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

  useEffect(() => {
    let isActive = true

    async function load() {
      try {
        const currentUser = await getCurrentUser()
        const [history, sessions, sets, workoutList] = await Promise.all([
          getWeightHistory(currentUser.id),
          getWorkoutSessions(currentUser.id),
          getWorkoutSets(),
          listWorkouts({ limit: 500, state: true }),
        ])
        if (!isActive) return

        setWeightHistory(
          [...history].sort(
            (first, second) =>
              new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
          ),
        )
        setWeeklyVolume(buildWeeklyVolume(sessions, sets, currentUser.id))
        setWeeklyOneRmByExercise(buildWeeklyOneRmByExercise(sessions, sets, currentUser.id))
        setWorkouts(workoutList)
        setUser(currentUser)
      } catch {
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

  if (loading) return <LoadingState header={headerContent} onLogout={onLogout} />

  return (
    <AppLayout header={headerContent} onLogout={onLogout}>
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

      <div className="mt-4 grid min-w-0 items-stretch gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {activeTab === 'Volumen' && <VolumeChartCard data={weeklyVolume} />}
          {activeTab === 'Intensidad %1RM' && (
            <OneRmChartCard
              exercises={workouts.map((workout) => ({ id: workout.id, name: workout.name }))}
              dataByExercise={weeklyOneRmByExercise}
            />
          )}
          {activeTab === 'Series/Músculo' && <MuscleSetsCard />}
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
