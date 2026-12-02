import { useEffect, useState } from 'react'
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
import { buildWeeklyVolume, type WeeklyVolumePoint } from '@/utils/weeklyVolume'
import { TabSelector } from '@/components/molecules/tabSelector/TabSelector'
import { RegisterWeightDialog } from '@/components/molecules/registerWeightDialog/RegisterWeightDialog'
import { VolumeChartCard } from '@/components/organisms/volumeChartCard/VolumeChartCard'
import { OneRmChartCard } from '@/components/organisms/oneRmChartCard/OneRmChartCard'
import { MuscleSetsCard } from '@/components/organisms/muscleSetsCard/MuscleSetsCard'
import { BodyWeightCard } from '@/components/organisms/bodyWeightCard/BodyWeightCard'
import { ProfileSection } from '@/components/molecules/profileSection/ProfileSection'

type ProgressProps = {
  onLogout: () => void
}

function LoadingState({ onLogout }: { onLogout: () => void }) {
  return (
    <AppLayout onLogout={onLogout}>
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
  const [weightHistory, setWeightHistory] = useState<WeightHistory[]>([])
  const [weeklyVolume, setWeeklyVolume] = useState<WeeklyVolumePoint[]>([])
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
        const [history, sessions, sets] = await Promise.all([
          getWeightHistory(currentUser.id),
          getWorkoutSessions(currentUser.id),
          getWorkoutSets(),
        ])
        if (!isActive) return

        setWeightHistory(
          [...history].sort(
            (first, second) =>
              new Date(first.created_at).getTime() - new Date(second.created_at).getTime(),
          ),
        )
        setWeeklyVolume(buildWeeklyVolume(sessions, sets, currentUser.id))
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

  if (loading) return <LoadingState onLogout={onLogout} />

  return (
    <AppLayout userEmail={user?.email} onLogout={onLogout}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-accent-light uppercase">
            Tu evolución
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Progreso
          </h1>
        </div>
        {lastUpdate && (
          <span className="w-fit rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            Último registro: {lastUpdate}
          </span>
        )}
      </div>

      <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />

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

      <div className="mt-4 grid items-stretch gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {activeTab === 'Volumen' && <VolumeChartCard data={weeklyVolume} />}
          {activeTab === 'Intensidad %1RM' && <OneRmChartCard />}
          {activeTab === 'Series/Músculo' && <MuscleSetsCard />}
        </div>

        <BodyWeightCard
          latestWeight={latestWeight}
          data={weightHistory}
          onRegister={() => setIsRegisterOpen(true)}
        />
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
