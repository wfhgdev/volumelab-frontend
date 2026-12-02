import { ExerciseTypeIcon } from '@/components/atoms/ExerciseTypeIcon/ExerciseTypeIcon'
import type { ExerciseType } from '@/types/catalog'

type ExerciseTypeOption = {
  value: ExerciseType
  label: string
  helper: string
}

const EXERCISE_TYPE_OPTIONS: ReadonlyArray<ExerciseTypeOption> = [
  {
    value: 'DINAMICO',
    label: 'Dinámico',
    helper: 'Por repeticiones',
  },
  {
    value: 'ISOMETRICO',
    label: 'Isométrico',
    helper: 'Por tiempo',
  },
]

type ExerciseTypeSelectorProps = {
  value: ExerciseType
  onChange: (type: ExerciseType) => void
  disabled?: boolean
}

export function ExerciseTypeSelector({
  value,
  onChange,
  disabled = false,
}: ExerciseTypeSelectorProps) {
  return (
    <fieldset disabled={disabled} className="m-0 border-0 p-0">
      <legend className="mb-3 block text-xs font-medium tracking-[0.05em] text-placeholder">
        Tipo de ejercicio
        <span className="ml-1 text-accent-light" aria-hidden="true">
          *
        </span>
      </legend>

      <div className="grid grid-cols-2 gap-3">
        {EXERCISE_TYPE_OPTIONS.map((option) => {
          const isSelected = value === option.value
          const inputId = `exercise-type-${option.value.toLowerCase()}`

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={`relative flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-light ${
                isSelected
                  ? 'border-accent bg-accent-soft text-white'
                  : 'border-divider bg-surface-2/60 text-white hover:border-line'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <input
                id={inputId}
                type="radio"
                name="exercise-type"
                value={option.value}
                checked={isSelected}
                disabled={disabled}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <ExerciseTypeIcon
                type={option.value}
                className={isSelected ? 'text-accent-light' : 'text-muted'}
              />
              <div>
                <span className="block text-sm font-semibold text-white">{option.label}</span>
                <span className="block text-xs text-muted">{option.helper}</span>
              </div>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
