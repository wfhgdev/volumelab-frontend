import { ExerciseCard } from '@/components/molecules/ExerciseCard/ExerciseCard'
import type { ExerciseCatalogItem } from '@/types/catalog'

export type ExerciseListProps = {
  exercises: ReadonlyArray<ExerciseCatalogItem>
  isLoading: boolean
  isLoadingMore?: boolean
  hasMore?: boolean
  error: string | null
  onRetry?: () => void
  onLoadMore?: () => void
  onSelectExercise?: (exerciseId: number) => void
  onAddExercise?: (exercise: ExerciseCatalogItem) => void
  className?: string
}

const SKELETON_ITEMS = [0, 1, 2, 3, 4]

export function ExerciseList({
  exercises,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  error,
  onRetry,
  onLoadMore,
  onSelectExercise,
  onAddExercise,
  className = '',
}: ExerciseListProps) {
  if (isLoading && exercises.length === 0) {
    return (
      <div
        role="status"
        aria-label="Cargando ejercicios"
        className={`flex flex-col gap-3 ${className}`.trim()}
      >
        <span className="sr-only">Cargando ejercicios</span>
        {SKELETON_ITEMS.map((item) => (
          <div
            key={item}
            aria-hidden="true"
            className="flex animate-pulse items-center gap-4 rounded-2xl bg-surface p-3.5"
          >
            <div className="h-14 w-14 shrink-0 rounded-xl bg-surface-2" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-3/5 rounded bg-surface-2" />
              <div className="h-3.5 w-2/5 rounded bg-surface-2" />
            </div>
            <div className="h-11 w-11 shrink-0 rounded-full bg-surface-2" />
          </div>
        ))}
      </div>
    )
  }

  if (error && exercises.length === 0) {
    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center gap-4 rounded-2xl bg-surface px-5 py-8 text-center ${className}`.trim()}
      >
        <p className="text-sm text-danger">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-full bg-surface-2 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
          >
            Reintentar
          </button>
        )}
      </div>
    )
  }

  if (!isLoading && !error && exercises.length === 0) {
    return (
      <div
        className={`flex flex-col items-center justify-center px-5 py-12 text-center ${className}`.trim()}
      >
        <p className="text-sm text-muted">No se encontraron ejercicios.</p>
      </div>
    )
  }

  return (
    <div className={`flex flex-col gap-4 ${className}`.trim()}>
      <ul className="flex flex-col gap-3">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <ExerciseCard
              exercise={exercise}
              onSelect={onSelectExercise}
              onAdd={onAddExercise}
            />
          </li>
        ))}
      </ul>

      {error && (
        <div role="alert" className="flex flex-col items-center gap-2 text-center">
          <p className="text-sm text-danger">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-full bg-surface-2 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {hasMore && onLoadMore && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="cursor-pointer rounded-full bg-surface px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoadingMore ? 'Cargando...' : 'Cargar más'}
          </button>
        </div>
      )}
    </div>
  )
}
