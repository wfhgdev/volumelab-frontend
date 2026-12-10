import { SET_GRID_CLASSES, SetRow } from '@/components/molecules/SetRow/SetRow'
import type { SessionExerciseGroup, SetEditableField } from '@/types/activeSession'
import { validateSetRow } from '@/utils/activeSession'
import { getExerciseTypeLabel } from '@/utils/exerciseDetail'

type ExerciseSetsCardProps = {
  group: SessionExerciseGroup
  isSessionClosed: boolean
  onChangeField: (
    exerciseId: number,
    localKey: string,
    field: SetEditableField,
    value: string,
  ) => void
  onToggleComplete: (exerciseId: number, localKey: string) => void
  onAddSet: (exerciseId: number) => void
  onDeleteLastSet: (exerciseId: number) => void
  cardRef?: (element: HTMLElement | null) => void
}

export function ExerciseSetsCard({
  group,
  isSessionClosed,
  onChangeField,
  onToggleComplete,
  onAddSet,
  onDeleteLastSet,
  cardRef,
}: ExerciseSetsCardProps) {
  const { workout, sets } = group
  const weightColumnLabel =
    workout.type === 'ISOMETRICO' || workout.is_bodyweight ? 'Lastre' : 'Kg/Lastre'
  const metricColumnLabel = workout.type === 'ISOMETRICO' ? 'Segundos' : 'Reps'
  const lastSet = sets.at(-1)

  return (
    <section
      ref={cardRef}
      className="flex flex-col gap-2 rounded-[20px] bg-surface p-4"
    >
      <div className="flex items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate text-base font-bold text-white">{workout.name}</h2>
        <span className="shrink-0 rounded-[10px] bg-accent-soft px-2 py-[3px] text-[11px] font-semibold text-accent">
          {getExerciseTypeLabel(workout.type)}
        </span>
      </div>

      <div className={`${SET_GRID_CLASSES} h-4 text-[13px] font-normal leading-none text-muted`}>
        <span className="text-left">Serie</span>
        <span className="text-center">{weightColumnLabel}</span>
        <span className="text-center">{metricColumnLabel}</span>
        <span className="text-center">RIR</span>
        <span aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-2">
        {sets.map((row) => {
          const validation = validateSetRow(row, workout)
          return (
            <SetRow
              key={row.localKey}
              row={row}
              exerciseName={workout.name}
              exerciseType={workout.type}
              isBodyweight={workout.is_bodyweight}
              isSessionClosed={isSessionClosed}
              validationHint={validation.error}
              onChangeField={(field, value) =>
                onChangeField(group.exerciseId, row.localKey, field, value)
              }
              onToggleComplete={() => onToggleComplete(group.exerciseId, row.localKey)}
            />
          )
        })}
      </div>

      {!isSessionClosed && (
        <button
          type="button"
          onClick={() => onAddSet(group.exerciseId)}
          className="h-11 w-full cursor-pointer rounded-[14px] border border-dashed border-line bg-transparent text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
        >
          + Añadir serie
        </button>
      )}

      {!isSessionClosed && sets.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Eliminar última serie"
            disabled={Boolean(lastSet?.isSaving)}
            onClick={() => onDeleteLastSet(group.exerciseId)}
            className="cursor-pointer text-xs text-muted transition-colors hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            Eliminar serie
          </button>
        </div>
      )}
    </section>
  )
}
