import { SetCheckButton } from '@/components/atoms/SetCheckButton/SetCheckButton'
import { SetNumberInput } from '@/components/atoms/SetNumberInput/SetNumberInput'
import type { EditableSetRow, SetEditableField } from '@/types/activeSession'
import type { ExerciseType } from '@/types/catalog'

export const SET_GRID_CLASSES =
  'grid grid-cols-[28px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)_40px] gap-x-2 items-center'

type SetRowProps = {
  row: EditableSetRow
  exerciseName: string
  exerciseType: ExerciseType
  isBodyweight: boolean
  isSessionClosed: boolean
  validationHint: string | null
  onChangeField: (field: SetEditableField, value: string) => void
  onToggleComplete: () => void
}

export function SetRow({
  row,
  exerciseName,
  exerciseType,
  isBodyweight,
  isSessionClosed,
  validationHint,
  onChangeField,
  onToggleComplete,
}: SetRowProps) {
  const inputsDisabled = row.completed || row.isSaving || isSessionClosed
  const checkDisabled = isSessionClosed || row.isSaving
  const weightLabel = isBodyweight || exerciseType === 'ISOMETRICO' ? 'Lastre' : 'Kg/Lastre'
  const metricLabel = exerciseType === 'ISOMETRICO' ? 'Segundos' : 'Repeticiones'

  return (
    <>
      <div className={SET_GRID_CLASSES}>
        <span className="text-left text-[13px] font-normal text-muted">{row.setNumber}</span>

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

        <SetCheckButton
          checked={row.completed}
          disabled={checkDisabled}
          title={!row.completed && validationHint ? validationHint : undefined}
          ariaLabel={
            row.completed
              ? `Desmarcar serie ${row.setNumber} de ${exerciseName}`
              : `Marcar serie ${row.setNumber} como completada`
          }
          className="justify-self-center"
          onClick={onToggleComplete}
        />
      </div>

      {row.error && (
        <p role="alert" className="text-xs text-danger">
          {row.error}
        </p>
      )}
    </>
  )
}
