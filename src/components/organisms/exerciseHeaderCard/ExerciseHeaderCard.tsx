import { StarIcon } from '@/components/atoms/starIcon/StarIcon'
import { StarRatingInput } from '@/components/molecules/starRatingInput/StarRatingInput'

type ExerciseHeaderCardProps = {
  name: string
  averageRate: number
  userRate: number
  canRate: boolean
  isRatingSubmitting: boolean
  ratingError: string | null
  onRate: (rate: number) => void
}

export function ExerciseHeaderCard({
  name,
  averageRate,
  userRate,
  canRate,
  isRatingSubmitting,
  ratingError,
  onRate,
}: ExerciseHeaderCardProps) {
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5">
      <h1 className="text-2xl font-bold tracking-tight text-white">{name}</h1>
      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
        <span>Media de la comunidad</span>
        <StarIcon filled size={14} className="text-accent" />
        <span className="font-semibold text-accent-light">{averageRate.toFixed(1)}</span>
      </p>
      <p className="mt-5 mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
        TU VALORACIÓN
      </p>
      <StarRatingInput
        value={userRate}
        disabled={!canRate}
        isSubmitting={isRatingSubmitting}
        onRate={onRate}
      />
      {!canRate && (
        <p className="mt-3 text-xs text-muted">
          Solo se pueden valorar ejercicios públicos y activos.
        </p>
      )}
      {ratingError && (
        <p role="alert" className="mt-3 text-xs text-danger">
          {ratingError}
        </p>
      )}
    </section>
  )
}
