import type { ExerciseType } from '@/types/catalog'
import type { PersonalBestRecord } from '@/types/exerciseDetail'
import { formatWeightKg } from '@/utils/exerciseDetail'

type PersonalBestDisplayProps = {
  personalBest: PersonalBestRecord | null
  exerciseType: ExerciseType
}

export function PersonalBestDisplay({
  personalBest,
  exerciseType,
}: PersonalBestDisplayProps) {
  if (!personalBest) {
    return (
      <p className="text-sm text-muted">Aún no tienes registros de este ejercicio</p>
    )
  }

  const metricText =
    exerciseType === 'ISOMETRICO'
      ? `${personalBest.durationSecond ?? 0} seg`
      : `${personalBest.reps ?? 0} reps`

  return (
    <div className="flex flex-wrap items-baseline gap-2.5">
      <span className="text-3xl font-bold tracking-tight text-accent">
        {formatWeightKg(personalBest.effectiveWeightKg)} kg
      </span>
      <span className="text-sm text-muted">× {metricText} · mejor marca</span>
    </div>
  )
}
