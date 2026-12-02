import { ExerciseTypeIcon } from '@/components/atoms/ExerciseTypeIcon/ExerciseTypeIcon'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { Rating } from '@/components/atoms/Rating/Rating'
import type { ExerciseCatalogItem } from '@/types/catalog'
import { formatExerciseCategory } from '@/utils/exerciseFormatters'

export type ExerciseCardProps = {
  exercise: ExerciseCatalogItem
  onSelect?: (exerciseId: number) => void
  onAdd?: (exercise: ExerciseCatalogItem) => void
  className?: string
}

export function ExerciseCard({
  exercise,
  onSelect,
  onAdd,
  className = '',
}: ExerciseCardProps) {
  const categoryLabel = formatExerciseCategory(exercise)
  const hasRating = Boolean(exercise.score && exercise.score.total_rates > 0)

  const content = (
    <>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface-2">
        <ExerciseTypeIcon type={exercise.type} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-semibold text-white">
          {exercise.name}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
          <span>{categoryLabel}</span>
          {hasRating && exercise.score && (
            <>
              <span aria-hidden="true">·</span>
              <Rating value={exercise.score.avg_rate} />
            </>
          )}
        </span>
      </span>
    </>
  )

  return (
    <article
      className={`flex items-center gap-4 rounded-2xl bg-surface p-3.5 ${className}`.trim()}
    >
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(exercise.id)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
        >
          {content}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-4">{content}</div>
      )}

      <IconButton
        variant="surface-accent"
        size="md"
        ariaLabel={`Añadir ${exercise.name}`}
        onClick={() => onAdd?.(exercise)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </IconButton>
    </article>
  )
}
