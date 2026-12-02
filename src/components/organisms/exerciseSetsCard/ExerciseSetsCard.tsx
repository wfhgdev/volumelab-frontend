import { Badge } from '@/components/atoms/badge/Badge'
import { Button } from '@/components/atoms/button/Button'
import { Card } from '@/components/atoms/card/Card'
import { SetRow } from '@/components/molecules/setRow/SetRow'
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
  cardRef?: (element: HTMLDivElement | null) => void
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
  const weightColumnLabel = workout.is_bodyweight ? 'Lastre' : 'Kg/Lastre'
  const metricColumnLabel = workout.type === 'ISOMETRICO' ? 'Segundos' : 'Reps'

  return (
    <div ref={cardRef}>
      <Card>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="truncate text-base font-bold text-white">{workout.name}</h2>
          <Badge className="shrink-0">{getExerciseTypeLabel(workout.type)}</Badge>
        </div>

        <div className="mb-2 grid grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] items-center gap-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
          <span>Serie</span>
          <span>{weightColumnLabel}</span>
          <span>{metricColumnLabel}</span>
          <span>RIR</span>
          <span className="min-w-9 text-right" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-2.5">
          {sets.map((row, index) => {
            const validation = validateSetRow(row, workout)
            return (
              <SetRow
                key={row.localKey}
                row={row}
                exerciseName={workout.name}
                exerciseType={workout.type}
                isBodyweight={workout.is_bodyweight}
                isSessionClosed={isSessionClosed}
                canDelete={index === sets.length - 1}
                isValidForCheck={validation.isValid}
                validationHint={validation.error}
                onChangeField={(field, value) =>
                  onChangeField(group.exerciseId, row.localKey, field, value)
                }
                onToggleComplete={() => onToggleComplete(group.exerciseId, row.localKey)}
                onDelete={() => onDeleteLastSet(group.exerciseId)}
              />
            )
          })}
        </div>

        {!isSessionClosed && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onAddSet(group.exerciseId)}
            className="mt-4"
          >
            + Añadir serie
          </Button>
        )}
      </Card>
    </div>
  )
}
