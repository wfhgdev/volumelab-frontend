import { useId, useMemo, useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/button/Button'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import type { SelectOption } from '@/components/atoms/selectField/SelectField'
import { FormField } from '@/components/molecules/formField/FormField'
import { Modal } from '@/components/molecules/Modal/Modal'
import { SelectFormField } from '@/components/molecules/selectFormField/SelectFormField'
import type {
  Mesocycle,
  TrainingWeek,
  TrainingWeekCreate,
  TrainingWeekUpdate,
} from '@/types/training'
import { getLocalTodayIsoDate } from '@/utils/activeSession'
import { formatMesocycleGroupLabel, formatShortDateEs } from '@/utils/sessionMetadata'
import {
  getNextWeekOrder,
  isWeekOutsideMesocycle,
  validateTrainingWeekForm,
  type TrainingWeekFormErrors,
} from '@/utils/trainingWeeks'

type TrainingWeekModalProps = {
  open: boolean
  editingWeek: TrainingWeek | null
  defaultMesocycleId: number | null
  mesocycles: ReadonlyArray<Mesocycle>
  weeks: ReadonlyArray<TrainingWeek>
  isSaving: boolean
  onClose: () => void
  onCreate: (payload: TrainingWeekCreate) => Promise<TrainingWeek>
  onUpdate: (weekId: number, payload: TrainingWeekUpdate) => Promise<TrainingWeek>
}

type FormBodyProps = Omit<TrainingWeekModalProps, 'open'> & {
  titleId: string
}

function addDaysIso(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day + days)
  const nextYear = date.getFullYear()
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0')
  const nextDay = String(date.getDate()).padStart(2, '0')
  return `${nextYear}-${nextMonth}-${nextDay}`
}

function TrainingWeekFormBody({
  titleId,
  editingWeek,
  defaultMesocycleId,
  mesocycles,
  weeks,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
}: FormBodyProps) {
  const initialMesocycleId =
    editingWeek?.mesocycle_id ?? defaultMesocycleId ?? mesocycles[0]?.id ?? null
  const todayIso = getLocalTodayIsoDate()

  const [mesocycleId, setMesocycleId] = useState(
    initialMesocycleId !== null ? String(initialMesocycleId) : '',
  )
  const [weekOrder, setWeekOrder] = useState(
    editingWeek
      ? String(editingWeek.week_order)
      : String(initialMesocycleId !== null ? getNextWeekOrder(weeks, initialMesocycleId) : 1),
  )
  const [startDate, setStartDate] = useState(editingWeek?.start_date ?? todayIso)
  const [endDate, setEndDate] = useState(editingWeek?.end_date ?? addDaysIso(todayIso, 6))
  const [fieldErrors, setFieldErrors] = useState<TrainingWeekFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const mesocycleOptions = useMemo<SelectOption[]>(
    () =>
      mesocycles.map((item) => ({
        value: String(item.id),
        label: formatMesocycleGroupLabel(item),
      })),
    [mesocycles],
  )

  const selectedMesocycle = useMemo(
    () => mesocycles.find((item) => String(item.id) === mesocycleId),
    [mesocycleId, mesocycles],
  )

  const isOutsideRange = isWeekOutsideMesocycle(startDate, endDate, selectedMesocycle)

  function handleMesocycleChange(nextValue: string) {
    setMesocycleId(nextValue)
    setFieldErrors((current) => ({ ...current, mesocycleId: undefined }))
    setSubmitError(null)
    if (!editingWeek) {
      const parsedId = Number(nextValue)
      if (Number.isInteger(parsedId) && parsedId > 0) {
        setWeekOrder(String(getNextWeekOrder(weeks, parsedId)))
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) {
      return
    }

    const validation = validateTrainingWeekForm({
      mesocycleId,
      weekOrder,
      startDate,
      endDate,
    })

    if (
      !validation.isValid ||
      validation.parsedMesocycleId === null ||
      validation.parsedWeekOrder === null
    ) {
      setFieldErrors(validation.errors)
      return
    }

    setFieldErrors({})
    setSubmitError(null)

    try {
      if (editingWeek) {
        await onUpdate(editingWeek.id, {
          mesocycle_id: validation.parsedMesocycleId,
          week_order: validation.parsedWeekOrder,
          start_date: startDate,
          end_date: endDate,
        })
      } else {
        await onCreate({
          mesocycle_id: validation.parsedMesocycleId,
          week_order: validation.parsedWeekOrder,
          start_date: startDate,
          end_date: endDate,
        })
      }
      onClose()
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la semana de entrenamiento.',
      )
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-divider px-5 py-4">
        <h2 id={titleId} className="text-lg font-bold text-white">
          {editingWeek ? 'Editar semana' : 'Nueva semana'}
        </h2>
        <IconButton
          variant="transparent"
          size="sm"
          ariaLabel="Cerrar"
          disabled={isSaving}
          onClick={onClose}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </IconButton>
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5">
        <SelectFormField
          id="training-week-mesocycle"
          label="Mesociclo"
          options={mesocycleOptions}
          placeholder="Selecciona un mesociclo"
          value={mesocycleId}
          onChange={(event) => handleMesocycleChange(event.target.value)}
          error={fieldErrors.mesocycleId}
          showLabel
          requiredMark
        />

        <FormField
          id="training-week-order"
          label="Número de semana"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          value={weekOrder}
          onChange={(event) => {
            setWeekOrder(event.target.value)
            setFieldErrors((current) => ({ ...current, weekOrder: undefined }))
          }}
          error={fieldErrors.weekOrder}
          showLabel
          requiredMark
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            id="training-week-start-date"
            label="Fecha de inicio"
            type="date"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value)
              setFieldErrors((current) => ({ ...current, startDate: undefined, endDate: undefined }))
            }}
            error={fieldErrors.startDate}
            showLabel
            requiredMark
          />

          <FormField
            id="training-week-end-date"
            label="Fecha de fin"
            type="date"
            value={endDate}
            onChange={(event) => {
              setEndDate(event.target.value)
              setFieldErrors((current) => ({ ...current, endDate: undefined }))
            }}
            error={fieldErrors.endDate}
            showLabel
            requiredMark
          />
        </div>

        {isOutsideRange && selectedMesocycle && (
          <p
            role="status"
            className="rounded-xl border border-accent/30 bg-accent-soft px-3.5 py-2.5 text-xs text-accent-light"
          >
            Estas fechas quedan fuera del rango del mesociclo (
            {formatShortDateEs(selectedMesocycle.start_date)} –{' '}
            {formatShortDateEs(selectedMesocycle.end_date)}).
          </p>
        )}

        {submitError && (
          <p role="alert" className="text-sm text-danger">
            {submitError}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-divider px-5 py-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          fullWidth={false}
          disabled={isSaving}
          onClick={onClose}
          className="px-5"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          fullWidth={false}
          disabled={isSaving}
          className="px-6"
        >
          {isSaving ? 'Guardando…' : editingWeek ? 'Guardar cambios' : 'Crear semana'}
        </Button>
      </div>
    </form>
  )
}

export function TrainingWeekModal({
  open,
  editingWeek,
  defaultMesocycleId,
  mesocycles,
  weeks,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
}: TrainingWeekModalProps) {
  const titleId = useId()
  const formKey = editingWeek ? `edit-${editingWeek.id}` : `create-${defaultMesocycleId ?? 'none'}`

  return (
    <Modal open={open} onClose={onClose} titleId={titleId} disableClose={isSaving}>
      <TrainingWeekFormBody
        key={formKey}
        titleId={titleId}
        editingWeek={editingWeek}
        defaultMesocycleId={defaultMesocycleId}
        mesocycles={mesocycles}
        weeks={weeks}
        isSaving={isSaving}
        onClose={onClose}
        onCreate={onCreate}
        onUpdate={onUpdate}
      />
    </Modal>
  )
}
