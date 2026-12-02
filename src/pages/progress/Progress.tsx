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

  function handleExportCsv() {
    const header = 'date,weight_kg\n'
    const body = weightHistory
      .map((row) => `${row.created_at},${row.weight_kg}\n`)
      .join('')
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'volumelab-progreso.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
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
          {activeTab === 'Volumen' ? (
            <VolumeChartCard data={weeklyVolume} />
          ) : (
            <section className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-line bg-surface p-6 text-center">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
                {activeTab}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Disponible próximamente
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted">
                Esta métrica se mostrará aquí en cuanto tengamos datos registrados.
              </p>
            </section>
          )}
        </div>

        <BodyWeightCard
          latestWeight={latestWeight}
          data={weightHistory}
          onRegister={() => setIsRegisterOpen(true)}
        />
      </div>

      <div className="mt-4">
        <ProfileSection onExport={handleExportCsv} onDelete={handleDeleteAccount} email={user?.email} />
      </div>

      <RegisterWeightDialog
        open={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmit={handleSaveWeight}
      />
    </AppLayout>
  )
}
