import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { createWeightEntry, loadProgress, sortWeightHistory } from '@/services/progressService'
import { buildWeeklyVolume } from '@/utils/weeklyVolume'
import { buildWeeklyOneRmByExercise, buildDailyOneRmByExercise } from '@/utils/weeklyOneRm'
import {
  buildSetsByExercise, buildRepsByExercise, buildDurationByExercise,
  buildMuscleGroupSets, getMusclePeriodRange,
} from '@/utils/weeklySets'
import { TabSelector } from '@/components/molecules/tabSelector/TabSelector'
import { RegisterWeightDialog } from '@/components/molecules/registerWeightDialog/RegisterWeightDialog'
import { VolumeChartCard } from '@/components/organisms/volumeChartCard/VolumeChartCard'
import { OneRmChartCard } from '@/components/organisms/oneRmChartCard/OneRmChartCard'
import { MuscleSetsCard } from '@/components/organisms/muscleSetsCard/MuscleSetsCard'
import { BodyWeightCard } from '@/components/organisms/bodyWeightCard/BodyWeightCard'
import { PATHS } from '@/routes/paths'

type ProgressProps = {
  onLogout: () => void
}

function LoadingState({ header }: { header: ReactNode }) {
  return (
    <AppLayout header={header} mainClassName="gap-4 pt-4 pb-6">
      <div className="animate-pulse space-y-4">
        <div className="h-24 rounded-2xl bg-surface" />
        <div className="h-12 rounded-full bg-surface" />
        <div className="grid gap-4">
          <div className="h-80 rounded-2xl bg-surface" />
          <div className="h-80 rounded-2xl bg-surface" />
        </div>
      </div>
    </AppLayout>
  )
}

type ProgressData = Awaited<ReturnType<typeof loadProgress>>

function TrainingChart({ data, tab }: { data: ProgressData; tab: string }) {
  const { sessions, workoutSets, workouts, userId, muscleWorkouts, muscleGroups } = data
  if (tab === 'Volumen') return <VolumeChartCard data={buildWeeklyVolume(sessions, workoutSets, userId)} />
  if (tab === 'Intensidad %1RM') {
    return (
      <OneRmChartCard
        exercises={workouts}
        weeklyDataByExercise={buildWeeklyOneRmByExercise(sessions, workoutSets, userId)}
        dailyDataByExercise={buildDailyOneRmByExercise(sessions, workoutSets, userId)}
      />
    )
  }
  return (
    <MuscleSetsCard
      exercises={workouts}
      weeklySetsByExercise={buildSetsByExercise(sessions, workoutSets, userId, 'week')}
      dailySetsByExercise={buildSetsByExercise(sessions, workoutSets, userId, 'day')}
      weeklyRepsByExercise={buildRepsByExercise(sessions, workoutSets, userId, 'week')}
      dailyRepsByExercise={buildRepsByExercise(sessions, workoutSets, userId, 'day')}
      weeklyDurationByExercise={buildDurationByExercise(sessions, workoutSets, userId, 'week')}
      dailyDurationByExercise={buildDurationByExercise(sessions, workoutSets, userId, 'day')}
      weeklyMuscleGroupSets={buildMuscleGroupSets(sessions, workoutSets, userId, muscleWorkouts, muscleGroups, 'week')}
      dailyMuscleGroupSets={buildMuscleGroupSets(sessions, workoutSets, userId, muscleWorkouts, muscleGroups, 'day')}
      muscleWeekRangeLabel={getMusclePeriodRange('week').label}
      muscleDayRangeLabel={getMusclePeriodRange('day').label}
    />
  )
}

export function Progress({ onLogout }: ProgressProps) {
  const navigate = useNavigate()
  const { data, isLoading, error, reload, updateData } = useAsyncResource('progress', loadProgress)
  const [activeTab, setActiveTab] = useState('Volumen')
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const latestWeight = data?.weightHistory.at(-1)

  async function handleSaveWeight(weightKg: number) {
    const created = await createWeightEntry(weightKg)
    updateData((current) => ({ ...current, weightHistory: sortWeightHistory([...current.weightHistory, created]) }))
    if (!data) reload()
  }

  function handleSearch() {
    navigate(PATHS.CATALOG)
  }

  const headerContent = (
    <PageHeader
      title="Progreso"
      leftAction={<NavigationMenu onLogout={onLogout} />}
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

  if (isLoading) return <LoadingState header={headerContent} />

  return (
    <AppLayout header={headerContent} mainClassName="gap-4 pt-4 pb-6">
      {latestWeight && (
        <div className="flex justify-center">
          <span className="max-w-full rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted">
            Último registro: {new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(new Date(latestWeight.created_at))}
          </span>
        </div>
      )}
      <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/40 bg-danger/10 p-4 text-sm text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-full border border-danger px-3 py-1.5 font-medium hover:bg-danger hover:text-on-accent"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="grid min-w-0 items-stretch gap-4">
        {data && <div className="min-w-0"><TrainingChart data={data} tab={activeTab} /></div>}
        <div className="min-w-0">
          <BodyWeightCard latestWeight={latestWeight?.weight_kg ?? null} data={data?.weightHistory ?? []} onRegister={() => setIsRegisterOpen(true)} />
        </div>
      </div>
      <RegisterWeightDialog
        open={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onSubmit={handleSaveWeight}
      />
    </AppLayout>
  )
}
