import { useMemo, useState, type FormEvent } from 'react'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import type { SelectOptionGroup } from '@/components/atoms/SelectField/SelectField'
import { FormField } from '@/components/molecules/FormField/FormField'
import { Modal } from '@/components/molecules/Modal/Modal'
import { SelectFormField } from '@/components/molecules/SelectFormField/SelectFormField'
import { useSessionWeekOptions } from '@/hooks/useSessionWeekOptions'
import { useUpdateSessionMetadata } from '@/hooks/useUpdateSessionMetadata'
import type { SessionSubtitleInfo } from '@/types/activeSession'
import type { WorkoutSession, WorkoutSessionUpdate } from '@/types/training'
import {
  buildSessionMetadataPatch,
  buildSubtitleInfoFromWeek,
  formatWeekOptionLabel,
  isDateWithinWeek,
  isValidIsoDate,
} from '@/utils/sessionMetadata'

const NO_WEEK_OPTIONS = [{ value: '', label: 'Sin semana' }] as const

type EditSessionModalProps = {
  open: boolean
  session: WorkoutSession | null
  onClose: () => void
  onSaved: (updatedSession: WorkoutSession, nextSubtitleInfo: SessionSubtitleInfo | null) => void
}

type EditSessionFormBodyProps = {
  session: WorkoutSession
  isSaving: boolean
  submitError: string | null
  clearError: () => void
  saveMetadata: (sessionId: number, payload: WorkoutSessionUpdate) => Promise<WorkoutSession | null>
  onClose: () => void
  onSaved: (updatedSession: WorkoutSession, nextSubtitleInfo: SessionSubtitleInfo | null) => void
}

function EditSessionFormBody({
  session,
  isSaving,
  submitError,
  clearError,
  saveMetadata,
  onClose,
  onSaved,
}: EditSessionFormBodyProps) {
  const [title, setTitle] = useState(session.title ?? '')
  const [sessionDate, setSessionDate] = useState(session.session_date)
  const [weekId, setWeekId] = useState<number | null>(session.week_id)
  const [dateError, setDateError] = useState<string | null>(null)

  const {
    groups: weekGroups,
    weeksById,
    isLoading: isLoadingWeeks,
    error: weeksError,
    reload: reloadWeeks,
  } = useSessionWeekOptions(true, session.user_id, session.week_id)

  const selectGroups = useMemo<SelectOptionGroup[]>(
    () =>
      weekGroups.map((group) => ({
        label: group.label,
        options: group.weeks.map((week) => ({
          value: String(week.id),
          label: formatWeekOptionLabel(week),
        })),
      })),
    [weekGroups],
  )

  const selectedWeekEntry = weekId !== null ? weeksById.get(weekId) : undefined
  const isOutOfWeekRange =
    selectedWeekEntry !== undefined && !isDateWithinWeek(sessionDate, selectedWeekEntry.week)

  function handleWeekChange(rawValue: string) {
    clearError()
    if (!rawValue) {
      setWeekId(null)
      return
    }
    const parsed = Number(rawValue)
    setWeekId(Number.isInteger(parsed) && parsed > 0 ? parsed : null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) {
      return
    }

    if (!sessionDate || !isValidIsoDate(sessionDate)) {
      setDateError('La fecha es obligatoria.')
      return
    }

    setDateError(null)
    clearError()

    const { payload, hasChanges } = buildSessionMetadataPatch(session, {
      title,
      sessionDate,
      weekId,
    })

    if (!hasChanges) {
      onClose()
      return
    }

    const updated = await saveMetadata(session.id, payload)
    if (!updated) {
      return
    }

    const nextWeekEntry = updated.week_id !== null ? weeksById.get(updated.week_id) : undefined
    const nextSubtitleInfo = buildSubtitleInfoFromWeek(nextWeekEntry)
    onSaved(updated, nextSubtitleInfo)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-divider px-5 pb-3 pt-4">
        <h2 id="edit-session-modal-title" className="text-lg font-bold text-white">
          Datos de la sesión
        </h2>
        <IconButton
          variant="surface"
          size="sm"
          ariaLabel="Cerrar modal"
          disabled={isSaving}
          onClick={onClose}
          className="border border-line bg-surface-2 hover:bg-line"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-[18px] w-[18px]"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </IconButton>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
        <FormField
          id="edit-session-title"
          label="Nombre"
          showLabel
          maxLength={200}
          placeholder="Sesión de entrenamiento"
          value={title}
          disabled={isSaving}
          onChange={(event) => {
            clearError()
            setTitle(event.target.value)
          }}
        />

        <FormField
          id="edit-session-date"
          label="Fecha"
          type="date"
          showLabel
          requiredMark
          value={sessionDate}
          error={dateError ?? undefined}
          disabled={isSaving}
          onChange={(event) => {
            setDateError(null)
            clearError()
            setSessionDate(event.target.value)
          }}
        />

        <div>
          <SelectFormField
            id="edit-session-week"
            label="Semana de entrenamiento"
            showLabel
            options={NO_WEEK_OPTIONS}
            groups={selectGroups}
            value={weekId === null ? '' : String(weekId)}
            disabled={isSaving || isLoadingWeeks}
            onChange={(event) => handleWeekChange(event.target.value)}
          />

          {isLoadingWeeks && (
            <p className="mt-2 text-xs text-muted">Cargando semanas de entrenamiento…</p>
          )}

          {weeksError && (
            <div
              role="alert"
              className="mt-2 flex items-center justify-between gap-2 text-xs text-danger"
            >
              <span>{weeksError}</span>
              <button
                type="button"
                disabled={isSaving}
                onClick={reloadWeeks}
                className="shrink-0 cursor-pointer font-semibold underline hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
              >
                Reintentar
              </button>
            </div>
          )}

          {!isLoadingWeeks && !weeksError && weekGroups.length === 0 && (
            <p className="mt-2 text-xs text-muted">Aún no tienes semanas de entrenamiento</p>
          )}
        </div>

        {isOutOfWeekRange && selectedWeekEntry && (
          <div className="rounded-xl border border-divider bg-surface-2 px-3.5 py-2.5 text-xs text-muted">
            <p>La fecha está fuera de la semana seleccionada</p>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setSessionDate(selectedWeekEntry.week.start_date)
                setDateError(null)
              }}
              className="mt-1 cursor-pointer font-semibold text-accent hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:opacity-50"
            >
              Usar el inicio de la semana
            </button>
          </div>
        )}

        {submitError && (
          <p role="alert" className="text-sm text-danger">
            {submitError}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-divider px-5 py-4">
        <button
          type="button"
          disabled={isSaving}
          onClick={onClose}
          className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}

export function EditSessionModal({
  open,
  session,
  onClose,
  onSaved,
}: EditSessionModalProps) {
  const { isSaving, submitError, clearError, saveMetadata } = useUpdateSessionMetadata()

  function handleRequestClose() {
    if (isSaving) {
      return
    }
    clearError()
    onClose()
  }

  return (
    <Modal
      open={open && session !== null}
      onClose={handleRequestClose}
      titleId="edit-session-modal-title"
      placement="sheet"
      disableClose={isSaving}
    >
      {session && (
        <EditSessionFormBody
          session={session}
          isSaving={isSaving}
          submitError={submitError}
          clearError={clearError}
          saveMetadata={saveMetadata}
          onClose={handleRequestClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  )
}
