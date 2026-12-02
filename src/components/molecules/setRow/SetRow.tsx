import { SetCheckButton } from '@/components/atoms/setCheckButton/SetCheckButton'
import { SetNumberInput } from '@/components/atoms/setNumberInput/SetNumberInput'
import type { EditableSetRow, SetEditableField } from '@/types/activeSession'
import type { ExerciseType } from '@/types/catalog'

type SetRowProps = {
  row: EditableSetRow
  exerciseName: string
  exerciseType: ExerciseType
  isBodyweight: boolean
  isSessionClosed: boolean
  canDelete: boolean
  isValidForCheck: boolean
  validationHint: string | null
  onChangeField: (field: SetEditableField, value: string) => void
  onToggleComplete: () => void
  onDelete: () => void
}

export function SetRow({
  row,
  exerciseName,
  exerciseType,
  isBodyweight,
  isSessionClosed,
  canDelete,
  isValidForCheck,
  validationHint,
  onChangeField,
  onToggleComplete,
  onDelete,
}: SetRowProps) {
  const inputsDisabled = row.completed || row.isSaving || isSessionClosed
  const checkDisabled =
    isSessionClosed || row.isSaving || (!row.completed && !isValidForCheck)
  const weightLabel = isBodyweight ? 'Lastre' : 'Peso'
  const metricLabel = exerciseType === 'ISOMETRICO' ? 'Segundos' : 'Repeticiones'

  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-[28px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] items-center gap-2">
        <span className="text-center text-sm font-semibold text-muted">{row.setNumber}</span>

        <SetNumberInput
          inputMode="decimal"
          ariaLabel={`${weightLabel} serie ${row.setNumber} ${exerciseName}`}
          value={row.weightInput}
          disabled={inputsDisabled}
          onChange={(event) => onChangeField('weightInput', event.target.value)}
        />

        <SetNumberInput
          inputMode="numeric"
          ariaLabel={`${metricLabel} serie ${row.setNumber} ${exerciseName}`}
          value={row.metricInput}
          disabled={inputsDisabled}
          onChange={(event) => onChangeField('metricInput', event.target.value)}
        />

        <SetNumberInput
          inputMode="numeric"
          ariaLabel={`RIR serie ${row.setNumber} ${exerciseName}`}
          value={row.rirInput}
          disabled={inputsDisabled}
          onChange={(event) => onChangeField('rirInput', event.target.value)}
        />

        <div className="flex items-center gap-1.5">
          <SetCheckButton
            checked={row.completed}
            disabled={checkDisabled}
            title={!row.completed && validationHint ? validationHint : undefined}
            ariaLabel={
              row.completed
                ? `Desmarcar serie ${row.setNumber} de ${exerciseName}`
                : `Marcar serie ${row.setNumber} como completada`
            }
            onClick={onToggleComplete}
          />
          {canDelete && !isSessionClosed && (
            <button
              type="button"
              aria-label="Eliminar serie"
              disabled={row.isSaving}
              onClick={onDelete}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-40"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {row.error && (
        <p role="alert" className="pl-9 text-xs text-danger">
          {row.error}
        </p>
      )}
    </div>
  )
}
